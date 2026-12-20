import { NextResponse } from 'next/server';
import { requireAdmin, sanitizeText } from '@/lib/auth';
import { getDb } from '@/lib/db';

const SOURCE_LABELS: Record<string, string> = {
  official: 'Official Brand Website',
  amazon_in: 'Amazon India',
  flipkart_in: 'Flipkart India',
};

export async function GET(request: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const productId = Number(searchParams.get('product_id'));
    const db = getDb();
    const rows = productId
      ? db.prepare('SELECT * FROM product_price_comparisons WHERE product_id = ? ORDER BY id ASC').all(productId)
      : db.prepare('SELECT * FROM product_price_comparisons ORDER BY product_id ASC, id ASC').all();

    return NextResponse.json({
      comparisons: (rows as Record<string, unknown>[]).map((r) => ({ ...r })),
      apiStatus: {
        amazonConfigured: Boolean(process.env.AMAZON_PAAPI_ACCESS_KEY && process.env.AMAZON_PAAPI_SECRET_KEY && process.env.AMAZON_PARTNER_TAG),
        flipkartConfigured: Boolean(process.env.FLIPKART_AFFILIATE_ID && process.env.FLIPKART_AFFILIATE_TOKEN),
      },
    });
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const productId = Number(body.product_id);
    const source = String(body.source || '');
    if (!productId || !SOURCE_LABELS[source]) {
      return NextResponse.json({ error: 'Valid product_id and source (official | amazon_in | flipkart_in) required.' }, { status: 400 });
    }

    const mrp = body.mrp ? Number(body.mrp) : null;
    const sellingPrice = body.selling_price ? Number(body.selling_price) : null;
    const productUrl = sanitizeText(String(body.product_url || ''));
    if (productUrl && !/^https?:\/\//i.test(productUrl)) {
      return NextResponse.json({ error: 'Direct product URL must start with https:// or http://' }, { status: 400 });
    }

    const discountPct =
      mrp && sellingPrice && sellingPrice < mrp ? Math.round(((mrp - sellingPrice) / mrp) * 100) : 0;

    const db = getDb();
    db.prepare(
      `INSERT INTO product_price_comparisons
        (product_id, source, source_name, mrp, selling_price, discount_pct, product_url, is_verified, last_updated)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1, datetime('now'))
       ON CONFLICT(product_id, source) DO UPDATE SET
        mrp = excluded.mrp,
        selling_price = excluded.selling_price,
        discount_pct = excluded.discount_pct,
        product_url = excluded.product_url,
        is_verified = 1,
        last_updated = datetime('now')`
    ).run(productId, source, SOURCE_LABELS[source], mrp, sellingPrice, discountPct, productUrl);

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg === 'FORBIDDEN' || msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    return NextResponse.json({ error: 'Failed to save verified price comparison.' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get('id'));
    const db = getDb();
    db.prepare('DELETE FROM product_price_comparisons WHERE id = ?').run(id);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
}

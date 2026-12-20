import { NextResponse } from 'next/server';
import { requireAdmin, sanitizeText } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { getColorHex } from '@/lib/variant-helper';

function syncProductColors(db: ReturnType<typeof getDb>, productId: number) {
  const rows = db
    .prepare('SELECT color FROM product_variants WHERE product_id = ? ORDER BY id ASC')
    .all(productId) as Array<{ color: string }>;
  if (rows.length > 0) {
    db.prepare("UPDATE products SET colors_json = ?, updated_at = datetime('now') WHERE id = ?").run(
      JSON.stringify(rows.map((r) => r.color)),
      productId
    );
  }
}

export async function GET(request: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const productId = Number(searchParams.get('product_id'));
    const db = getDb();
    const rows = productId
      ? db.prepare('SELECT * FROM product_variants WHERE product_id = ? ORDER BY id ASC').all(productId)
      : db.prepare('SELECT * FROM product_variants ORDER BY product_id ASC, id ASC').all();
    return NextResponse.json({
      variants: (rows as Record<string, unknown>[]).map((r) => ({
        ...r,
        gallery: JSON.parse(String(r.gallery_json || '[]')),
        sizes: JSON.parse(String(r.sizes_json || '[]')),
      })),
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
    const color = sanitizeText(String(body.color || ''));
    if (!productId || !color) {
      return NextResponse.json({ error: 'Product and color name are required.' }, { status: 400 });
    }

    const db = getDb();
    const prod = db.prepare('SELECT sku FROM products WHERE id = ?').get(productId) as { sku: string } | undefined;
    if (!prod) return NextResponse.json({ error: 'Product not found.' }, { status: 404 });

    const colorHex = String(body.color_hex || getColorHex(color));
    const imageUrl = String(body.image_url || '').trim();
    const gallery = Array.isArray(body.gallery) ? body.gallery.filter(Boolean) : [];
    const sizes = Array.isArray(body.sizes)
      ? body.sizes
      : String(body.sizes || 'S,M,L,XL').split(',').map((s: string) => s.trim()).filter(Boolean);
    const stock = Number(body.stock ?? 10);
    const variantSku = sanitizeText(
      String(body.variant_sku || `${prod.sku}-${color.slice(0, 3).toUpperCase()}`)
    );
    const variantPrice = body.variant_price ? Number(body.variant_price) : null;

    const res = db
      .prepare(
        `INSERT INTO product_variants (product_id, color, color_hex, image_url, gallery_json, sizes_json, stock, variant_sku, variant_price)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(product_id, color) DO UPDATE SET
           color_hex = excluded.color_hex,
           image_url = excluded.image_url,
           gallery_json = excluded.gallery_json,
           sizes_json = excluded.sizes_json,
           stock = excluded.stock,
           variant_sku = excluded.variant_sku,
           variant_price = excluded.variant_price`
      )
      .run(
        productId,
        color,
        colorHex,
        imageUrl,
        JSON.stringify(gallery),
        JSON.stringify(sizes),
        stock,
        variantSku,
        variantPrice
      );

    syncProductColors(db, productId);
    return NextResponse.json({ success: true, id: Number(res.lastInsertRowid) }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg === 'FORBIDDEN' || msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    console.error('Variant POST error:', err);
    return NextResponse.json({ error: 'Failed to save variant.' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const id = Number(body.id);
    if (!id) return NextResponse.json({ error: 'Variant ID required' }, { status: 400 });

    const db = getDb();
    const existing = db.prepare('SELECT * FROM product_variants WHERE id = ?').get(id) as
      | Record<string, unknown>
      | undefined;
    if (!existing) return NextResponse.json({ error: 'Variant not found' }, { status: 404 });

    const color = body.color !== undefined ? sanitizeText(String(body.color)) : String(existing.color);
    const colorHex = body.color_hex !== undefined ? String(body.color_hex) : String(existing.color_hex || getColorHex(color));
    const imageUrl = body.image_url !== undefined ? String(body.image_url).trim() : String(existing.image_url || '');
    const galleryJson = Array.isArray(body.gallery) ? JSON.stringify(body.gallery.filter(Boolean)) : String(existing.gallery_json || '[]');
    const sizesJson = body.sizes
      ? JSON.stringify(Array.isArray(body.sizes) ? body.sizes : String(body.sizes).split(',').map((s: string) => s.trim()).filter(Boolean))
      : String(existing.sizes_json || '[]');
    const stock = body.stock !== undefined ? Number(body.stock) : Number(existing.stock);
    const variantSku = body.variant_sku !== undefined ? sanitizeText(String(body.variant_sku)) : String(existing.variant_sku);
    const variantPrice = body.variant_price !== undefined ? (body.variant_price ? Number(body.variant_price) : null) : (existing.variant_price !== null ? Number(existing.variant_price) : null);

    db.prepare(
      `UPDATE product_variants
       SET color = ?, color_hex = ?, image_url = ?, gallery_json = ?, sizes_json = ?, stock = ?, variant_sku = ?, variant_price = ?
       WHERE id = ?`
    ).run(color, colorHex, imageUrl, galleryJson, sizesJson, stock, variantSku, variantPrice, id);

    syncProductColors(db, Number(existing.product_id));
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to update variant.' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get('id'));
    const db = getDb();
    const existing = db.prepare('SELECT product_id FROM product_variants WHERE id = ?').get(id) as
      | { product_id: number }
      | undefined;
    if (existing) {
      db.prepare('DELETE FROM product_variants WHERE id = ?').run(id);
      syncProductColors(db, existing.product_id);
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
}

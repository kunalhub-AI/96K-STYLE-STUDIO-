import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser } from '@/lib/auth';
import { getDb } from '@/lib/db';

const addSchema = z.object({
  product_id: z.number().int().positive(),
  quantity: z.number().int().min(1).max(20).default(1),
  size: z.string().min(1).max(20),
  color: z.string().min(1).max(40),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ items: [] });

  const db = getDb();
  const rows = db
    .prepare(
      `SELECT ci.id, ci.product_id, ci.quantity, ci.size, ci.color,
              p.name, p.slug, p.price, p.discount_price, p.stock,
              COALESCE(
                NULLIF((SELECT pv.image_url FROM product_variants pv WHERE pv.product_id = p.id AND LOWER(pv.color) = LOWER(ci.color) LIMIT 1), ''),
                (SELECT url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.is_primary DESC, pi.display_order ASC LIMIT 1)
              ) as image
       FROM cart_items ci
       JOIN products p ON ci.product_id = p.id
       WHERE ci.user_id = ? AND p.is_active = 1
       ORDER BY ci.created_at DESC`
    )
    .all(user.id);

  return NextResponse.json({ items: rows });
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const parsed = addSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });

    const db = getDb();
    const product = db.prepare('SELECT id, stock FROM products WHERE id = ? AND is_active = 1').get(parsed.data.product_id) as
      | { id: number; stock: number }
      | undefined;
    if (!product) return NextResponse.json({ error: 'Product unavailable' }, { status: 404 });
    if (product.stock < parsed.data.quantity) {
      return NextResponse.json({ error: 'Requested quantity exceeds available stock.' }, { status: 400 });
    }

    const existing = db
      .prepare('SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ? AND size = ? AND color = ?')
      .get(user.id, parsed.data.product_id, parsed.data.size, parsed.data.color) as { id: number; quantity: number } | undefined;

    if (existing) {
      const nextQty = Math.min(product.stock, existing.quantity + parsed.data.quantity);
      db.prepare("UPDATE cart_items SET quantity = ?, updated_at = datetime('now') WHERE id = ?").run(nextQty, existing.id);
    } else {
      db.prepare('INSERT INTO cart_items (user_id, product_id, quantity, size, color) VALUES (?, ?, ?, ?, ?)').run(
        user.id,
        parsed.data.product_id,
        parsed.data.quantity,
        parsed.data.size,
        parsed.data.color
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Cart POST error:', err);
    return NextResponse.json({ error: 'Failed to update cart.' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await request.json();
  const id = Number(body.id);
  const quantity = Number(body.quantity);

  const db = getDb();
  if (quantity <= 0) {
    db.prepare('DELETE FROM cart_items WHERE id = ? AND user_id = ?').run(id, user.id);
  } else {
    db.prepare("UPDATE cart_items SET quantity = ?, updated_at = datetime('now') WHERE id = ? AND user_id = ?").run(
      quantity,
      id,
      user.id
    );
  }
  return NextResponse.json({ success: true });
}

export async function DELETE(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const db = getDb();
  if (id) {
    db.prepare('DELETE FROM cart_items WHERE id = ? AND user_id = ?').run(Number(id), user.id);
  } else {
    db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(user.id);
  }
  return NextResponse.json({ success: true });
}

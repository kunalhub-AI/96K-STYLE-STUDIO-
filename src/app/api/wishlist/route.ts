import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { getProductById } from '@/lib/products';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ items: [] });

  const db = getDb();
  const rows = db
    .prepare('SELECT product_id FROM wishlist_items WHERE user_id = ? ORDER BY created_at DESC')
    .all(user.id) as { product_id: number }[];

  const items = rows.map((r) => getProductById(r.product_id)).filter(Boolean);
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Please sign in to save items to your wishlist.' }, { status: 401 });
  const { product_id } = await request.json();
  const db = getDb();
  db.prepare('INSERT OR IGNORE INTO wishlist_items (user_id, product_id) VALUES (?, ?)').run(user.id, Number(product_id));
  return NextResponse.json({ success: true });
}

export async function DELETE(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const productId = Number(searchParams.get('product_id'));
  const db = getDb();
  db.prepare('DELETE FROM wishlist_items WHERE user_id = ? AND product_id = ?').run(user.id, productId);
  return NextResponse.json({ success: true });
}

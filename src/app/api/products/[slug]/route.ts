import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getProductBySlug, queryProducts } from '@/lib/products';

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await context.params;
    const product = getProductBySlug(slug);
    if (!product) {
      return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
    }

    const db = getDb();
    db.prepare('UPDATE products SET views_count = views_count + 1 WHERE id = ?').run(product.id);

    const reviews = db
      .prepare(
        `SELECT id, product_id, user_id, author_name, rating, title, comment, is_verified_purchase, status, created_at
         FROM reviews
         WHERE product_id = ? AND status = 'approved'
         ORDER BY created_at DESC`
      )
      .all(product.id);

    const related = queryProducts({
      department: product.department,
      category: product.category_slug,
      limit: 6,
    })
      .filter((p) => p.id !== product.id && p.department === product.department)
      .slice(0, 4);

    return NextResponse.json({ product, reviews, related });
  } catch (err) {
    console.error('Product detail error:', err);
    return NextResponse.json({ error: 'Failed to load product.' }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { requireAdmin, sanitizeText } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { listCategories } from '@/lib/products';
import { slugifyText } from '@/lib/catalog-data';

export async function GET() {
  try {
    await requireAdmin();
    return NextResponse.json({ categories: listCategories() });
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const name = sanitizeText(String(body.name || ''));
    if (!name) return NextResponse.json({ error: 'Category name is required.' }, { status: 400 });

    const department = body.department === 'women' ? 'women' : 'men';
    const baseSlug = slugifyText(body.slug || name);
    const slug = department === 'women' && !baseSlug.startsWith('women-') ? `women-${baseSlug}` : baseSlug;
    const defaultImg = department === 'women' ? '/images/women-sarees.jpg' : '/images/cat-shirts.jpg';

    const db = getDb();
    const res = db
      .prepare(
        'INSERT INTO categories (name, slug, department, description, image_url, display_order, is_featured) VALUES (?, ?, ?, ?, ?, ?, ?)'
      )
      .run(
        name,
        slug,
        department,
        sanitizeText(String(body.description || '')),
        String(body.image_url || defaultImg),
        Number(body.display_order || 99),
        body.is_featured === false ? 0 : 1
      );

    return NextResponse.json({ success: true, id: Number(res.lastInsertRowid) }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg === 'FORBIDDEN' || msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    return NextResponse.json({ error: 'Category name or slug already exists.' }, { status: 409 });
  }
}

export async function PATCH(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const id = Number(body.id);
    if (!id) return NextResponse.json({ error: 'Category ID required' }, { status: 400 });

    const department = body.department === 'women' ? 'women' : 'men';
    const db = getDb();
    db.prepare(
      'UPDATE categories SET name = ?, department = ?, description = ?, image_url = ?, display_order = ?, is_featured = ? WHERE id = ?'
    ).run(
      sanitizeText(String(body.name)),
      department,
      sanitizeText(String(body.description || '')),
      String(body.image_url || (department === 'women' ? '/images/women-sarees.jpg' : '/images/cat-shirts.jpg')),
      Number(body.display_order || 0),
      body.is_featured ? 1 : 0,
      id
    );
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to update category' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get('id'));
    const db = getDb();
    const count = (db.prepare('SELECT COUNT(*) as c FROM products WHERE category_id = ?').get(id) as { c: number }).c;
    if (count > 0) {
      return NextResponse.json(
        { error: `Cannot delete category while ${count} products belong to it. Reassign those products first.` },
        { status: 400 }
      );
    }
    db.prepare('DELETE FROM categories WHERE id = ?').run(id);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
}

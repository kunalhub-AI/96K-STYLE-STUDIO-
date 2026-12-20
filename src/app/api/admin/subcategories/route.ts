import { NextResponse } from 'next/server';
import { requireAdmin, sanitizeText } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { slugifyText } from '@/lib/catalog-data';

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const categoryId = Number(body.category_id);
    const name = sanitizeText(String(body.name || ''));
    if (!categoryId || !name) {
      return NextResponse.json({ error: 'Category and subcategory name are required.' }, { status: 400 });
    }

    const db = getDb();
    const slug = slugifyText(name);
    const res = db
      .prepare('INSERT INTO subcategories (category_id, name, slug, display_order) VALUES (?, ?, ?, ?)')
      .run(categoryId, name, slug, Number(body.display_order || 99));

    return NextResponse.json({ success: true, id: Number(res.lastInsertRowid) }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg === 'FORBIDDEN' || msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    return NextResponse.json({ error: 'Subcategory already exists in this category.' }, { status: 409 });
  }
}

export async function DELETE(request: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get('id'));
    const db = getDb();
    db.prepare('DELETE FROM subcategories WHERE id = ?').run(id);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
}

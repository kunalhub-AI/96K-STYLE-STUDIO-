import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function GET() {
  try {
    await requireAdmin();
    const db = getDb();
    const reviews = db
      .prepare(
        `SELECT r.*, p.name as product_name
         FROM reviews r
         LEFT JOIN products p ON r.product_id = p.id
         ORDER BY r.created_at DESC`
      )
      .all();
    return NextResponse.json({ reviews });
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
}

export async function PATCH(request: Request) {
  try {
    await requireAdmin();
    const { id, status } = await request.json();
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }
    const db = getDb();
    db.prepare('UPDATE reviews SET status = ? WHERE id = ?').run(status, Number(id));
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
}

export async function DELETE(request: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const db = getDb();
    db.prepare('DELETE FROM reviews WHERE id = ?').run(Number(searchParams.get('id')));
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
}

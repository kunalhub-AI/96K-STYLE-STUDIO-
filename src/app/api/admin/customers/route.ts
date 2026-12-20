import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function GET() {
  try {
    await requireAdmin();
    const db = getDb();
    const customers = db
      .prepare(
        `SELECT u.id, u.name, u.email, u.phone, u.role, u.created_at,
                (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) as order_count,
                (SELECT COALESCE(SUM(o.total_amount), 0) FROM orders o WHERE o.user_id = u.id AND o.order_status NOT IN ('Cancelled', 'Refunded')) as total_spent
         FROM users u
         WHERE u.role = 'customer'
         ORDER BY u.created_at DESC`
      )
      .all();

    const subscribers = db.prepare('SELECT * FROM newsletter_subscribers ORDER BY created_at DESC').all();
    const messages = db.prepare('SELECT * FROM contact_messages ORDER BY created_at DESC').all();

    return NextResponse.json({ customers, subscribers, messages });
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
}

import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function GET() {
  try {
    await requireAdmin();
    const db = getDb();
    const payments = db
      .prepare(
        `SELECT p.*, o.customer_name, o.customer_email, o.order_status
         FROM payments p
         LEFT JOIN orders o ON p.order_id = o.id
         ORDER BY p.created_at DESC`
      )
      .all();
    return NextResponse.json({ payments });
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
}

export async function PATCH(request: Request) {
  try {
    await requireAdmin();
    const { id, status, verified } = await request.json();
    const db = getDb();

    const payment = db.prepare('SELECT * FROM payments WHERE id = ?').get(Number(id)) as
      | { id: number; order_id: number }
      | undefined;
    if (!payment) return NextResponse.json({ error: 'Payment not found' }, { status: 404 });

    db.prepare("UPDATE payments SET status = ?, verified = ?, updated_at = datetime('now') WHERE id = ?").run(
      String(status),
      verified ? 1 : 0,
      payment.id
    );

    db.prepare(
      `UPDATE orders SET payment_status = ?,
       order_status = CASE WHEN ? = 'paid' AND order_status = 'Pending' THEN 'Confirmed' ELSE order_status END,
       updated_at = datetime('now')
       WHERE id = ?`
    ).run(String(status), String(status), payment.order_id);

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
}

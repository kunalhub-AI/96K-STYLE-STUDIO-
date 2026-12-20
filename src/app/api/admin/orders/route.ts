import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { ORDER_STATUSES } from '@/lib/constants';
import { recordNotification } from '@/lib/email';

export async function GET() {
  try {
    await requireAdmin();
    const db = getDb();
    const rows = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all() as Record<string, unknown>[];
    const orders = rows.map((r) => ({
      ...r,
      shipping_address: JSON.parse(String(r.shipping_address_json || '{}')),
      status_history: JSON.parse(String(r.status_history_json || '[]')),
      items: db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(r.id as number),
    }));
    return NextResponse.json({ orders });
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
}

export async function PATCH(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const id = Number(body.id);
    const orderStatus = String(body.order_status || '');
    const paymentStatus = body.payment_status ? String(body.payment_status) : undefined;
    const trackingNumber = body.tracking_number !== undefined ? String(body.tracking_number) : undefined;

    if (!id) return NextResponse.json({ error: 'Order ID required' }, { status: 400 });
    if (orderStatus && !ORDER_STATUSES.includes(orderStatus as (typeof ORDER_STATUSES)[number])) {
      return NextResponse.json({ error: 'Invalid order status' }, { status: 400 });
    }

    const db = getDb();
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id) as Record<string, unknown> | undefined;
    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });

    const history = JSON.parse(String(order.status_history_json || '[]'));
    if (orderStatus && orderStatus !== order.order_status) {
      history.push({
        status: orderStatus,
        timestamp: new Date().toISOString(),
        note: body.note || `Status updated to ${orderStatus} by 96K STYLE STUDIO`,
      });
    }

    db.prepare(
      `UPDATE orders
       SET order_status = ?, payment_status = ?, tracking_number = ?, status_history_json = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      orderStatus || String(order.order_status),
      paymentStatus || String(order.payment_status),
      trackingNumber !== undefined ? trackingNumber : String(order.tracking_number || ''),
      JSON.stringify(history),
      id
    );

    if (paymentStatus) {
      db.prepare("UPDATE payments SET status = ?, verified = ?, updated_at = datetime('now') WHERE order_id = ?").run(
        paymentStatus,
        paymentStatus === 'paid' ? 1 : 0,
        id
      );
    }

    if (orderStatus && orderStatus !== order.order_status) {
      await recordNotification({
        userId: (order.user_id as number | null) ?? null,
        audience: 'customer',
        type: 'order_status',
        title: `Order ${order.order_number} — ${orderStatus}`,
        message: `Your order status is now: ${orderStatus}.${trackingNumber ? ` Tracking: ${trackingNumber}` : ''}`,
        emailTo: String(order.customer_email),
        emailSubject: `96K STYLE STUDIO — Order ${order.order_number} is now ${orderStatus}`,
        emailHtml: `<p>Your order <strong>${order.order_number}</strong> has been updated to <strong>${orderStatus}</strong>.</p>`,
      });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg === 'FORBIDDEN' || msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    console.error('Admin order PATCH error:', err);
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
  }
}

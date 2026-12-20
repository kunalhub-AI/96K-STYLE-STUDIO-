import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET(_request: Request, context: { params: Promise<{ orderNumber: string }> }) {
  try {
    const { orderNumber } = await context.params;
    const db = getDb();
    const row = db
      .prepare('SELECT * FROM orders WHERE UPPER(order_number) = UPPER(?)')
      .get(orderNumber.trim()) as Record<string, unknown> | undefined;

    if (!row) {
      return NextResponse.json({ error: 'Order not found. Check your Order ID and try again.' }, { status: 404 });
    }

    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(row.id as number);
    return NextResponse.json({
      order: {
        ...row,
        shipping_address: JSON.parse(String(row.shipping_address_json || '{}')),
        status_history: JSON.parse(String(row.status_history_json || '[]')),
        items,
      },
    });
  } catch (err) {
    console.error('Order lookup error:', err);
    return NextResponse.json({ error: 'Failed to fetch order.' }, { status: 500 });
  }
}

export async function PATCH(request: Request, context: { params: Promise<{ orderNumber: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Please sign in to modify your order.' }, { status: 401 });

    const { orderNumber } = await context.params;
    const { action } = await request.json();
    if (action !== 'cancel') {
      return NextResponse.json({ error: 'Unsupported action.' }, { status: 400 });
    }

    const db = getDb();
    const order = db
      .prepare('SELECT * FROM orders WHERE UPPER(order_number) = UPPER(?)')
      .get(orderNumber.trim()) as Record<string, unknown> | undefined;

    if (!order) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    if (user.role !== 'admin' && order.user_id !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const currentStatus = String(order.order_status);
    if (!['Pending', 'Confirmed', 'Processing'].includes(currentStatus)) {
      return NextResponse.json(
        { error: `Order cannot be cancelled once it is ${currentStatus}. Contact support on WhatsApp.` },
        { status: 400 }
      );
    }

    const history = JSON.parse(String(order.status_history_json || '[]'));
    history.push({
      status: 'Cancelled',
      timestamp: new Date().toISOString(),
      note: 'Cancelled by customer',
    });

    db.prepare(
      "UPDATE orders SET order_status = 'Cancelled', status_history_json = ?, updated_at = datetime('now') WHERE id = ?"
    ).run(JSON.stringify(history), order.id as number);

    // Restore stock
    const items = db.prepare('SELECT product_id, quantity FROM order_items WHERE order_id = ?').all(order.id as number) as Array<{
      product_id: number | null;
      quantity: number;
    }>;
    for (const item of items) {
      if (item.product_id) {
        db.prepare('UPDATE products SET stock = stock + ? WHERE id = ?').run(item.quantity, item.product_id);
      }
    }

    return NextResponse.json({ success: true, order_status: 'Cancelled' });
  } catch (err) {
    console.error('Order cancel error:', err);
    return NextResponse.json({ error: 'Unable to cancel order.' }, { status: 500 });
  }
}

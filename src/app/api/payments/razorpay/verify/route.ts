import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb } from '@/lib/db';
import { verifyRazorpaySignature } from '@/lib/razorpay';
import { recordNotification } from '@/lib/email';

const schema = z.object({
  order_number: z.string().min(3),
  razorpay_order_id: z.string().min(3),
  razorpay_payment_id: z.string().min(3),
  razorpay_signature: z.string().min(10),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Missing required payment verification fields.' }, { status: 400 });
    }

    const { order_number, razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;
    const isValid = verifyRazorpaySignature({
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
    });

    const db = getDb();
    const order = db
      .prepare('SELECT * FROM orders WHERE order_number = ?')
      .get(order_number) as Record<string, unknown> | undefined;

    if (!order) {
      return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    }

    if (!isValid) {
      db.prepare("UPDATE orders SET payment_status = 'failed', updated_at = datetime('now') WHERE id = ?").run(
        order.id as number
      );
      db.prepare(
        "UPDATE payments SET status = 'failed', verified = 0, updated_at = datetime('now') WHERE order_id = ?"
      ).run(order.id as number);

      return NextResponse.json(
        { verified: false, error: 'Payment signature verification failed. Payment was NOT confirmed.' },
        { status: 400 }
      );
    }

    const history = JSON.parse(String(order.status_history_json || '[]'));
    history.push({
      status: 'Confirmed',
      timestamp: new Date().toISOString(),
      note: `Razorpay payment verified (${razorpay_payment_id})`,
    });

    db.prepare(
      `UPDATE orders
       SET payment_status = 'paid', order_status = 'Confirmed',
           razorpay_order_id = ?, razorpay_payment_id = ?,
           status_history_json = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(razorpay_order_id, razorpay_payment_id, JSON.stringify(history), order.id as number);

    db.prepare(
      `UPDATE payments
       SET status = 'paid', verified = 1, gateway_order_id = ?, gateway_payment_id = ?, transaction_id = ?, updated_at = datetime('now')
       WHERE order_id = ?`
    ).run(razorpay_order_id, razorpay_payment_id, razorpay_payment_id, order.id as number);

    await recordNotification({
      userId: (order.user_id as number | null) ?? null,
      audience: 'customer',
      type: 'payment_verified',
      title: `Payment Verified for ${order_number}`,
      message: `Your Razorpay payment ${razorpay_payment_id} has been verified.`,
      emailTo: String(order.customer_email),
      emailSubject: `96K STYLE STUDIO — Payment Confirmed (${order_number})`,
      emailHtml: `<p>Your payment (${razorpay_payment_id}) for order <strong>${order_number}</strong> has been verified.</p>`,
    });

    return NextResponse.json({ verified: true, order_number, payment_status: 'paid' });
  } catch (err) {
    console.error('Razorpay verify error:', err);
    return NextResponse.json({ error: 'Payment verification failed.' }, { status: 500 });
  }
}

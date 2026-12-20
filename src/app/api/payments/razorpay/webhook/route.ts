import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { verifyRazorpayWebhookSignature } from '@/lib/razorpay';

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get('x-razorpay-signature') || '';

    if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
      return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 401 });
    }

    const payload = JSON.parse(rawBody);
    const event = payload.event;
    const paymentEntity = payload?.payload?.payment?.entity;

    if (!paymentEntity) {
      return NextResponse.json({ received: true });
    }

    const db = getDb();
    const rzpOrderId = paymentEntity.order_id;
    const rzpPaymentId = paymentEntity.id;

    if (event === 'payment.captured') {
      db.prepare(
        `UPDATE orders SET payment_status = 'paid', order_status = CASE WHEN order_status = 'Pending' THEN 'Confirmed' ELSE order_status END,
         razorpay_payment_id = ?, updated_at = datetime('now')
         WHERE razorpay_order_id = ?`
      ).run(rzpPaymentId, rzpOrderId);

      db.prepare(
        `UPDATE payments SET status = 'paid', verified = 1, gateway_payment_id = ?, transaction_id = ?, raw_payload = ?, updated_at = datetime('now')
         WHERE gateway_order_id = ?`
      ).run(rzpPaymentId, rzpPaymentId, rawBody.slice(0, 4000), rzpOrderId);
    } else if (event === 'payment.failed') {
      db.prepare("UPDATE orders SET payment_status = 'failed', updated_at = datetime('now') WHERE razorpay_order_id = ?").run(
        rzpOrderId
      );
      db.prepare(
        "UPDATE payments SET status = 'failed', verified = 0, raw_payload = ?, updated_at = datetime('now') WHERE gateway_order_id = ?"
      ).run(rawBody.slice(0, 4000), rzpOrderId);
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error('Webhook error:', err);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}

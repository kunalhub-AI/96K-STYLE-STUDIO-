import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb } from '@/lib/db';
import { sanitizeText } from '@/lib/auth';
import { recordNotification } from '@/lib/email';

const schema = z.object({
  order_number: z.string().min(3),
  transaction_id: z
    .string()
    .min(8, 'Enter a valid UPI Transaction ID / 12-digit UTR number')
    .max(40),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const db = getDb();
    const order = db
      .prepare('SELECT * FROM orders WHERE order_number = ?')
      .get(parsed.data.order_number) as Record<string, unknown> | undefined;

    if (!order) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });

    const txId = sanitizeText(parsed.data.transaction_id);
    const history = JSON.parse(String(order.status_history_json || '[]'));
    history.push({
      status: 'Pending',
      timestamp: new Date().toISOString(),
      note: `UPI Transaction ID submitted (${txId}) — awaiting merchant verification`,
    });

    db.prepare(
      `UPDATE orders
       SET payment_status = 'awaiting_verification', upi_transaction_id = ?,
           status_history_json = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(txId, JSON.stringify(history), order.id as number);

    db.prepare(
      `UPDATE payments
       SET transaction_id = ?, status = 'awaiting_verification', verified = 0, updated_at = datetime('now')
       WHERE order_id = ?`
    ).run(txId, order.id as number);

    await recordNotification({
      audience: 'admin',
      type: 'upi_verification_needed',
      title: `Verify UPI Payment for ${parsed.data.order_number}`,
      message: `Customer submitted UPI UTR/Transaction ID: ${txId}. Please verify in your bank/UPI app before approving.`,
    });

    return NextResponse.json({
      success: true,
      payment_status: 'awaiting_verification',
      message:
        'Your UPI Transaction ID has been submitted. Our team will verify the payment against our merchant account before confirming your order.',
    });
  } catch (err) {
    console.error('UPI submit error:', err);
    return NextResponse.json({ error: 'Unable to submit UPI Transaction ID.' }, { status: 500 });
  }
}

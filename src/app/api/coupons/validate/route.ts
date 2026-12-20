import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const { code, subtotal } = await request.json();
    if (!code || typeof code !== 'string') {
      return NextResponse.json({ error: 'Enter a valid coupon code.' }, { status: 400 });
    }

    const db = getDb();
    const coupon = db
      .prepare('SELECT * FROM coupons WHERE UPPER(code) = UPPER(?) AND is_active = 1')
      .get(code.trim()) as
      | {
          id: number;
          code: string;
          description: string;
          discount_type: 'percentage' | 'fixed';
          discount_value: number;
          min_order_amount: number;
          max_discount: number | null;
          usage_limit: number | null;
          used_count: number;
          expires_at: string | null;
        }
      | undefined;

    if (!coupon) {
      return NextResponse.json({ error: 'Invalid or inactive coupon code.' }, { status: 404 });
    }

    if (coupon.expires_at && new Date(coupon.expires_at).getTime() < Date.now()) {
      return NextResponse.json({ error: 'This coupon has expired.' }, { status: 400 });
    }

    if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit) {
      return NextResponse.json({ error: 'This coupon has reached its usage limit.' }, { status: 400 });
    }

    const orderSubtotal = Number(subtotal || 0);
    if (orderSubtotal < coupon.min_order_amount) {
      return NextResponse.json(
        { error: `Minimum order of ₹${coupon.min_order_amount} required for ${coupon.code}.` },
        { status: 400 }
      );
    }

    let discount =
      coupon.discount_type === 'percentage'
        ? Math.round((orderSubtotal * coupon.discount_value) / 100)
        : coupon.discount_value;

    if (coupon.max_discount && discount > coupon.max_discount) {
      discount = coupon.max_discount;
    }
    discount = Math.min(discount, orderSubtotal);

    return NextResponse.json({
      valid: true,
      code: coupon.code,
      description: coupon.description,
      discount,
    });
  } catch (err) {
    console.error('Coupon validate error:', err);
    return NextResponse.json({ error: 'Failed to validate coupon.' }, { status: 500 });
  }
}

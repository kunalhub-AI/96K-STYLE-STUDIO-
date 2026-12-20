import { NextResponse } from 'next/server';
import { z } from 'zod';
import crypto from 'crypto';
import { getCurrentUser, sanitizeText } from '@/lib/auth';
import { getDb, getStoreSettings } from '@/lib/db';
import { createRazorpayClient, isRazorpayConfigured, getRazorpayPublicKey } from '@/lib/razorpay';
import { recordNotification } from '@/lib/email';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

const orderSchema = z.object({
  customer_name: z.string().min(2).max(100),
  customer_email: z.string().email(),
  customer_phone: z.string().min(10).max(15),
  shipping_address: z.object({
    full_name: z.string().min(2).max(100),
    phone: z.string().min(10).max(15),
    address_line1: z.string().min(4).max(200),
    address_line2: z.string().max(200).optional().default(''),
    city: z.string().min(2).max(80),
    state: z.string().min(2).max(80),
    pincode: z.string().min(6).max(10),
  }),
  items: z
    .array(
      z.object({
        product_id: z.number().int().positive(),
        quantity: z.number().int().min(1).max(20),
        size: z.string().min(1).max(20),
        color: z.string().min(1).max(40),
      })
    )
    .min(1, 'Your cart is empty'),
  coupon_code: z.string().optional().nullable(),
  payment_method: z.enum(['razorpay', 'upi', 'phonepe', 'gpay', 'qr_code', 'cod']),
  notes: z.string().max(500).optional().default(''),
});

function hydrateOrder(db: ReturnType<typeof getDb>, row: Record<string, unknown>) {
  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(row.id as number);
  return {
    ...row,
    shipping_address: JSON.parse(String(row.shipping_address_json || '{}')),
    status_history: JSON.parse(String(row.status_history_json || '[]')),
    items,
  };
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC')
    .all(user.id) as Record<string, unknown>[];

  return NextResponse.json({ orders: rows.map((r) => hydrateOrder(db, r)) });
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    if (!checkRateLimit(`order:${ip}`, 15, 60_000).allowed) {
      return NextResponse.json({ error: 'Too many checkout requests. Please wait.' }, { status: 429 });
    }

    const body = await request.json();
    const parsed = orderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const user = await getCurrentUser();
    const db = getDb();
    const settings = getStoreSettings();
    const data = parsed.data;

    // Validate Razorpay configuration if selected
    if (data.payment_method === 'razorpay' && !isRazorpayConfigured()) {
      return NextResponse.json(
        {
          error:
            'Razorpay online gateway is not yet configured (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET missing). Please select Cash on Delivery or configure Razorpay credentials.',
          code: 'GATEWAY_SETUP_REQUIRED',
        },
        { status: 503 }
      );
    }

    if (
      ['upi', 'phonepe', 'gpay', 'qr_code'].includes(data.payment_method) &&
      !settings.merchant_upi_id &&
      !settings.merchant_qr_url
    ) {
      return NextResponse.json(
        {
          error:
            'Merchant UPI ID / official QR code is not yet configured by the store administrator. Please choose Cash on Delivery or contact 96K STYLE STUDIO on WhatsApp.',
          code: 'UPI_SETUP_REQUIRED',
        },
        { status: 503 }
      );
    }

    // Recompute prices server-side from database
    let subtotal = 0;
    const verifiedItems: Array<{
      product_id: number;
      product_name: string;
      product_image: string;
      price: number;
      quantity: number;
      size: string;
      color: string;
    }> = [];

    for (const item of data.items) {
      const prod = db
        .prepare(
          `SELECT p.id, p.name, p.price, p.discount_price, p.stock, p.is_active,
            (SELECT url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.is_primary DESC, pi.display_order ASC LIMIT 1) as image
           FROM products p WHERE p.id = ?`
        )
        .get(item.product_id) as
        | {
            id: number;
            name: string;
            price: number;
            discount_price: number | null;
            stock: number;
            is_active: number;
            image: string | null;
          }
        | undefined;

      if (!prod || !prod.is_active) {
        return NextResponse.json({ error: 'One or more items are no longer available.' }, { status: 400 });
      }
      if (prod.stock < item.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for ${prod.name}. Only ${prod.stock} left.` },
          { status: 400 }
        );
      }

      const unitPrice = prod.discount_price ?? prod.price;
      subtotal += unitPrice * item.quantity;
      verifiedItems.push({
        product_id: prod.id,
        product_name: prod.name,
        product_image: prod.image || '/images/cat-shirts.jpg',
        price: unitPrice,
        quantity: item.quantity,
        size: sanitizeText(item.size),
        color: sanitizeText(item.color),
      });
    }

    // Validate coupon server-side
    let discountAmount = 0;
    let appliedCoupon: string | null = null;
    if (data.coupon_code && data.coupon_code.trim()) {
      const coupon = db
        .prepare('SELECT * FROM coupons WHERE UPPER(code) = UPPER(?) AND is_active = 1')
        .get(data.coupon_code.trim()) as
        | {
            id: number;
            code: string;
            discount_type: 'percentage' | 'fixed';
            discount_value: number;
            min_order_amount: number;
            max_discount: number | null;
            usage_limit: number | null;
            used_count: number;
            expires_at: string | null;
          }
        | undefined;

      if (
        coupon &&
        subtotal >= coupon.min_order_amount &&
        (!coupon.expires_at || new Date(coupon.expires_at).getTime() >= Date.now()) &&
        (!coupon.usage_limit || coupon.used_count < coupon.usage_limit)
      ) {
        discountAmount =
          coupon.discount_type === 'percentage'
            ? Math.round((subtotal * coupon.discount_value) / 100)
            : coupon.discount_value;
        if (coupon.max_discount && discountAmount > coupon.max_discount) {
          discountAmount = coupon.max_discount;
        }
        discountAmount = Math.min(discountAmount, subtotal);
        appliedCoupon = coupon.code;
        db.prepare('UPDATE coupons SET used_count = used_count + 1 WHERE id = ?').run(coupon.id);
      }
    }

    const freeThreshold = Number(settings.free_shipping_threshold || 2999);
    const flatShipping = Number(settings.shipping_flat_rate || 149);
    const shippingCharge = subtotal - discountAmount >= freeThreshold ? 0 : flatShipping;
    const totalAmount = Math.max(0, subtotal - discountAmount + shippingCharge);

    const orderNumber = `96K-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    let razorpayOrderId: string | null = null;
    if (data.payment_method === 'razorpay') {
      const rzp = createRazorpayClient();
      if (!rzp) {
        return NextResponse.json({ error: 'Razorpay client unavailable.' }, { status: 503 });
      }
      const rzpOrder = await rzp.orders.create({
        amount: Math.round(totalAmount * 100),
        currency: 'INR',
        receipt: orderNumber,
        notes: {
          order_number: orderNumber,
          customer_email: data.customer_email,
        },
      });
      razorpayOrderId = rzpOrder.id;
    }

    const initialPaymentStatus = data.payment_method === 'cod' ? 'pending' : 'pending';
    const initialOrderStatus = data.payment_method === 'cod' ? 'Confirmed' : 'Pending';
    const statusHistory = [
      {
        status: initialOrderStatus,
        timestamp: new Date().toISOString(),
        note:
          data.payment_method === 'cod'
            ? 'Order confirmed with Cash on Delivery'
            : `Order created — awaiting ${data.payment_method.toUpperCase()} payment verification`,
      },
    ];

    const insertOrder = db.prepare(`
      INSERT INTO orders (
        order_number, user_id, customer_name, customer_email, customer_phone,
        shipping_address_json, subtotal, discount_amount, shipping_charge, total_amount,
        coupon_code, payment_method, payment_status, order_status, razorpay_order_id,
        notes, status_history_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const orderRes = insertOrder.run(
      orderNumber,
      user?.id ?? null,
      sanitizeText(data.customer_name),
      data.customer_email.toLowerCase().trim(),
      sanitizeText(data.customer_phone),
      JSON.stringify(data.shipping_address),
      subtotal,
      discountAmount,
      shippingCharge,
      totalAmount,
      appliedCoupon,
      data.payment_method,
      initialPaymentStatus,
      initialOrderStatus,
      razorpayOrderId,
      sanitizeText(data.notes),
      JSON.stringify(statusHistory)
    );

    const orderId = Number(orderRes.lastInsertRowid);

    const insertItem = db.prepare(`
      INSERT INTO order_items (order_id, product_id, product_name, product_image, price, quantity, size, color)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const updateStock = db.prepare('UPDATE products SET stock = MAX(0, stock - ?), sales_count = sales_count + ? WHERE id = ?');

    for (const item of verifiedItems) {
      insertItem.run(
        orderId,
        item.product_id,
        item.product_name,
        item.product_image,
        item.price,
        item.quantity,
        item.size,
        item.color
      );
      updateStock.run(item.quantity, item.quantity, item.product_id);
    }

    db.prepare(
      `INSERT INTO payments (order_id, order_number, amount, method, gateway, gateway_order_id, status, verified)
       VALUES (?, ?, ?, ?, ?, ?, ?, 0)`
    ).run(
      orderId,
      orderNumber,
      totalAmount,
      data.payment_method,
      data.payment_method === 'razorpay' ? 'razorpay' : data.payment_method === 'cod' ? 'cod' : 'upi_manual',
      razorpayOrderId,
      'pending'
    );

    // Clear logged-in user's server cart
    if (user) {
      db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(user.id);
    }

    // Record admin & customer notifications (honest SMTP status)
    await recordNotification({
      audience: 'admin',
      type: 'new_order',
      title: `New Order ${orderNumber} (₹${totalAmount})`,
      message: `${sanitizeText(data.customer_name)} placed an order via ${data.payment_method.toUpperCase()}.`,
    });

    const customerEmailResult = await recordNotification({
      userId: user?.id ?? null,
      audience: 'customer',
      type: 'order_created',
      title: `Order ${orderNumber} Received`,
      message: `Your 96K STYLE STUDIO order ${orderNumber} for ₹${totalAmount} has been created.`,
      emailTo: data.customer_email,
      emailSubject: `96K STYLE STUDIO — Order ${orderNumber} Confirmation`,
      emailHtml: `<h2>Thank you for shopping at 96K STYLE STUDIO</h2><p>Order Number: <strong>${orderNumber}</strong></p><p>Total Amount: <strong>₹${totalAmount}</strong></p><p>Status: ${initialOrderStatus}</p>`,
    });

    const createdOrder = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as Record<string, unknown>;

    return NextResponse.json(
      {
        order: hydrateOrder(db, createdOrder),
        razorpay: razorpayOrderId
          ? {
              orderId: razorpayOrderId,
              keyId: getRazorpayPublicKey(),
              amount: Math.round(totalAmount * 100),
              currency: 'INR',
            }
          : null,
        emailNotification: customerEmailResult,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Order POST error:', err);
    return NextResponse.json({ error: 'Failed to place order. Please try again.' }, { status: 500 });
  }
}

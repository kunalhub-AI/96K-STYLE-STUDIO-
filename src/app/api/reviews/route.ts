import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser, sanitizeText } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

const reviewSchema = z.object({
  product_id: z.number().int().positive(),
  rating: z.number().int().min(1).max(5),
  title: z.string().max(120).optional().default(''),
  comment: z.string().min(8, 'Review must be at least 8 characters').max(1200),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const productId = searchParams.get('product_id');
  const db = getDb();

  if (productId) {
    const reviews = db
      .prepare(
        `SELECT id, product_id, user_id, author_name, rating, title, comment, is_verified_purchase, status, created_at
         FROM reviews WHERE product_id = ? AND status = 'approved' ORDER BY created_at DESC`
      )
      .all(Number(productId));
    return NextResponse.json({ reviews });
  }

  const reviews = db
    .prepare(
      `SELECT r.*, p.name as product_name
       FROM reviews r
       JOIN products p ON r.product_id = p.id
       WHERE r.status = 'approved'
       ORDER BY r.created_at DESC
       LIMIT 12`
    )
    .all();
  return NextResponse.json({ reviews });
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    if (!checkRateLimit(`review:${ip}`, 10, 60_000).allowed) {
      return NextResponse.json({ error: 'Too many review submissions.' }, { status: 429 });
    }

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Please sign in to submit a verified review.' }, { status: 401 });
    }

    const body = await request.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const db = getDb();
    const existing = db
      .prepare('SELECT id FROM reviews WHERE product_id = ? AND user_id = ?')
      .get(parsed.data.product_id, user.id);
    if (existing) {
      return NextResponse.json(
        { error: 'You have already submitted a review for this product.' },
        { status: 409 }
      );
    }

    const verifiedPurchase = db
      .prepare(
        `SELECT o.id FROM orders o
         JOIN order_items oi ON oi.order_id = o.id
         WHERE o.user_id = ? AND oi.product_id = ? AND o.order_status IN ('Confirmed', 'Processing', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered')
         LIMIT 1`
      )
      .get(user.id, parsed.data.product_id);

    db.prepare(
      `INSERT INTO reviews (product_id, user_id, author_name, rating, title, comment, is_verified_purchase, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')`
    ).run(
      parsed.data.product_id,
      user.id,
      user.name,
      parsed.data.rating,
      sanitizeText(parsed.data.title),
      sanitizeText(parsed.data.comment),
      verifiedPurchase ? 1 : 0
    );

    return NextResponse.json(
      {
        success: true,
        message: 'Thank you! Your review has been submitted and is awaiting moderation.',
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Review POST error:', err);
    return NextResponse.json({ error: 'Unable to submit review.' }, { status: 500 });
  }
}

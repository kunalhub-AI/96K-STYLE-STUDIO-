import { NextResponse } from 'next/server';
import { requireAdmin, sanitizeText } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function GET() {
  try {
    await requireAdmin();
    const db = getDb();
    const coupons = db.prepare('SELECT * FROM coupons ORDER BY created_at DESC').all();
    return NextResponse.json({ coupons });
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const code = sanitizeText(String(body.code || '')).toUpperCase();
    if (!code) return NextResponse.json({ error: 'Coupon code is required.' }, { status: 400 });

    const db = getDb();
    db.prepare(
      `INSERT INTO coupons (code, description, discount_type, discount_value, min_order_amount, max_discount, usage_limit, is_active, expires_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      code,
      sanitizeText(String(body.description || '')),
      body.discount_type === 'fixed' ? 'fixed' : 'percentage',
      Number(body.discount_value || 10),
      Number(body.min_order_amount || 0),
      body.max_discount ? Number(body.max_discount) : null,
      body.usage_limit ? Number(body.usage_limit) : null,
      body.is_active === false ? 0 : 1,
      body.expires_at || null
    );
    return NextResponse.json({ success: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Coupon code already exists or invalid.' }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const db = getDb();
    db.prepare('UPDATE coupons SET is_active = ? WHERE id = ?').run(body.is_active ? 1 : 0, Number(body.id));
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
}

export async function DELETE(request: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const db = getDb();
    db.prepare('DELETE FROM coupons WHERE id = ?').run(Number(searchParams.get('id')));
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
}

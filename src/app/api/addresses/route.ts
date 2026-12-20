import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser, sanitizeText } from '@/lib/auth';
import { getDb } from '@/lib/db';

const addressSchema = z.object({
  id: z.number().optional(),
  full_name: z.string().min(2).max(100),
  phone: z.string().min(10).max(15),
  address_line1: z.string().min(4).max(200),
  address_line2: z.string().max(200).optional().default(''),
  city: z.string().min(2).max(80),
  state: z.string().min(2).max(80),
  pincode: z.string().min(6).max(10),
  is_default: z.boolean().optional().default(false),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const db = getDb();
  const addresses = db
    .prepare('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC')
    .all(user.id);
  return NextResponse.json({ addresses });
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const body = await request.json();
    const parsed = addressSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });

    const db = getDb();
    if (parsed.data.is_default) {
      db.prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?').run(user.id);
    }

    const res = db
      .prepare(
        `INSERT INTO addresses (user_id, full_name, phone, address_line1, address_line2, city, state, pincode, is_default)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        user.id,
        sanitizeText(parsed.data.full_name),
        sanitizeText(parsed.data.phone),
        sanitizeText(parsed.data.address_line1),
        sanitizeText(parsed.data.address_line2),
        sanitizeText(parsed.data.city),
        sanitizeText(parsed.data.state),
        sanitizeText(parsed.data.pincode),
        parsed.data.is_default ? 1 : 0
      );

    const address = db.prepare('SELECT * FROM addresses WHERE id = ?').get(Number(res.lastInsertRowid));
    return NextResponse.json({ address }, { status: 201 });
  } catch (err) {
    console.error('Address POST error:', err);
    return NextResponse.json({ error: 'Failed to save address' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get('id'));
  if (!id) return NextResponse.json({ error: 'Missing address ID' }, { status: 400 });

  const db = getDb();
  db.prepare('DELETE FROM addresses WHERE id = ? AND user_id = ?').run(id, user.id);
  return NextResponse.json({ success: true });
}

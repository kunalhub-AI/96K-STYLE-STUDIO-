import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser, sanitizeText, hashPassword, verifyPassword } from '@/lib/auth';
import { getDb } from '@/lib/db';

const updateSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  phone: z.string().max(15).optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(8).max(100).optional(),
});

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json({ user });
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const db = getDb();
    const name = parsed.data.name ? sanitizeText(parsed.data.name) : user.name;
    const phone = parsed.data.phone !== undefined ? sanitizeText(parsed.data.phone) : user.phone;

    if (parsed.data.newPassword) {
      if (!parsed.data.currentPassword) {
        return NextResponse.json({ error: 'Current password is required to set a new password.' }, { status: 400 });
      }
      const row = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(user.id) as { password_hash: string };
      if (!verifyPassword(parsed.data.currentPassword, row.password_hash)) {
        return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 400 });
      }
      const newHash = hashPassword(parsed.data.newPassword);
      db.prepare("UPDATE users SET name = ?, phone = ?, password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(
        name,
        phone,
        newHash,
        user.id
      );
    } else {
      db.prepare("UPDATE users SET name = ?, phone = ?, updated_at = datetime('now') WHERE id = ?").run(
        name,
        phone,
        user.id
      );
    }

    return NextResponse.json({ user: { ...user, name, phone } });
  } catch (err) {
    console.error('Profile update error:', err);
    return NextResponse.json({ error: 'Unable to update profile.' }, { status: 500 });
  }
}

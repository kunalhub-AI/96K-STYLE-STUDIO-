import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb } from '@/lib/db';

const schema = z.object({ email: z.string().email('Please enter a valid email address') });

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });

    const db = getDb();
    const email = parsed.data.email.toLowerCase().trim();
    db.prepare('INSERT OR IGNORE INTO newsletter_subscribers (email) VALUES (?)').run(email);
    return NextResponse.json({ success: true, message: 'Welcome to the 96K STYLE STUDIO Private List.' });
  } catch {
    return NextResponse.json({ error: 'Unable to subscribe right now.' }, { status: 500 });
  }
}

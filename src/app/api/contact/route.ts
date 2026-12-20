import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb } from '@/lib/db';
import { sanitizeText } from '@/lib/auth';
import { recordNotification } from '@/lib/email';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

const schema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().max(15).optional().default(''),
  subject: z.string().min(3).max(150),
  message: z.string().min(10).max(2000),
});

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    if (!checkRateLimit(`contact:${ip}`, 8, 60_000).allowed) {
      return NextResponse.json({ error: 'Too many messages sent. Please wait.' }, { status: 429 });
    }

    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });

    const db = getDb();
    db.prepare('INSERT INTO contact_messages (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)').run(
      sanitizeText(parsed.data.name),
      parsed.data.email.toLowerCase().trim(),
      sanitizeText(parsed.data.phone),
      sanitizeText(parsed.data.subject),
      sanitizeText(parsed.data.message)
    );

    await recordNotification({
      audience: 'admin',
      type: 'contact',
      title: `New Enquiry: ${sanitizeText(parsed.data.subject)}`,
      message: `${sanitizeText(parsed.data.name)} (${parsed.data.email}) sent a contact enquiry.`,
    });

    return NextResponse.json({ success: true, message: 'Thank you for contacting 96K STYLE STUDIO. We will respond shortly.' });
  } catch (err) {
    console.error('Contact POST error:', err);
    return NextResponse.json({ error: 'Failed to submit enquiry.' }, { status: 500 });
  }
}

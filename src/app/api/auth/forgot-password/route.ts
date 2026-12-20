import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { z } from 'zod';
import { getDb } from '@/lib/db';
import { sendEmailNotification, isEmailConfigured } from '@/lib/email';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

const schema = z.object({ email: z.string().email() });

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    if (!checkRateLimit(`forgot:${ip}`, 5, 60_000).allowed) {
      return NextResponse.json({ error: 'Too many requests. Try again later.' }, { status: 429 });
    }

    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }

    const db = getDb();
    const email = parsed.data.email.toLowerCase().trim();
    const user = db.prepare('SELECT id, name, email FROM users WHERE email = ?').get(email) as
      | { id: number; name: string; email: string }
      | undefined;

    if (!user) {
      return NextResponse.json({
        success: true,
        emailConfigured: isEmailConfigured(),
        message: 'If an account matches that email, a password reset link has been prepared.',
      });
    }

    const token = crypto.randomBytes(24).toString('hex');
    const expires = new Date(Date.now() + 1000 * 60 * 30).toISOString();
    db.prepare('UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE id = ?').run(
      token,
      expires,
      user.id
    );

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    const resetUrl = `${siteUrl}/forgot-password?token=${token}`;

    const emailRes = await sendEmailNotification({
      to: user.email,
      subject: 'Reset Your 96K STYLE STUDIO Password',
      html: `<p>Hello ${user.name},</p><p>Click the link below to reset your password (valid for 30 minutes):</p><p><a href="${resetUrl}">${resetUrl}</a></p><p>— 96K STYLE STUDIO</p>`,
    });

    if (!emailRes.sent) {
      return NextResponse.json({
        success: true,
        emailConfigured: false,
        emailStatus: emailRes.status,
        message:
          'Password reset token generated, but SMTP email delivery is not configured yet. Configure SMTP environment variables to deliver reset emails automatically.',
      });
    }

    return NextResponse.json({
      success: true,
      emailConfigured: true,
      emailStatus: 'sent',
      message: 'A password reset link has been sent to your registered email address.',
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    return NextResponse.json({ error: 'Failed to process password reset request.' }, { status: 500 });
  }
}

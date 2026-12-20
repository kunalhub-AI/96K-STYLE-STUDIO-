import nodemailer from 'nodemailer';
import { getDb } from './db';

export interface EmailResult {
  sent: boolean;
  status: 'sent' | 'smtp_not_configured' | 'failed';
  error?: string;
}

export function isEmailConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_PORT &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS
  );
}

export async function sendEmailNotification(params: {
  to: string;
  subject: string;
  html: string;
}): Promise<EmailResult> {
  if (!isEmailConfigured()) {
    return {
      sent: false,
      status: 'smtp_not_configured',
      error: 'Email service (SMTP) is not configured in environment variables.',
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: process.env.SMTP_FROM || `"96K STYLE STUDIO" <${process.env.SMTP_USER}>`,
      to: params.to,
      subject: params.subject,
      html: params.html,
    });

    return { sent: true, status: 'sent' };
  } catch (err) {
    return {
      sent: false,
      status: 'failed',
      error: err instanceof Error ? err.message : 'Unknown SMTP error',
    };
  }
}

export async function recordNotification(params: {
  userId?: number | null;
  audience: 'admin' | 'customer';
  type: string;
  title: string;
  message: string;
  emailTo?: string;
  emailSubject?: string;
  emailHtml?: string;
}): Promise<EmailResult> {
  let emailResult: EmailResult = { sent: false, status: 'smtp_not_configured' };

  if (params.emailTo && params.emailSubject && params.emailHtml) {
    emailResult = await sendEmailNotification({
      to: params.emailTo,
      subject: params.emailSubject,
      html: params.emailHtml,
    });
  }

  const db = getDb();
  db.prepare(
    `INSERT INTO notifications (user_id, audience, type, title, message, email_sent, email_status)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    params.userId ?? null,
    params.audience,
    params.type,
    params.title,
    params.message,
    emailResult.sent ? 1 : 0,
    emailResult.status
  );

  return emailResult;
}

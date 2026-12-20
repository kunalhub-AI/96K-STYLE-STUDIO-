import { NextResponse } from 'next/server';
import { getStoreSettings } from '@/lib/db';
import { isRazorpayConfigured, getRazorpayPublicKey } from '@/lib/razorpay';
import { isEmailConfigured } from '@/lib/email';

export async function GET() {
  try {
    const settings = getStoreSettings();
    return NextResponse.json({
      settings,
      integrations: {
        razorpayConfigured: isRazorpayConfigured(),
        razorpayKeyId: getRazorpayPublicKey(),
        emailConfigured: isEmailConfigured(),
        upiConfigured: Boolean(settings.merchant_upi_id),
        qrConfigured: Boolean(settings.merchant_qr_url),
      },
    });
  } catch (err) {
    console.error('Settings GET error:', err);
    return NextResponse.json({ error: 'Failed to load store settings.' }, { status: 500 });
  }
}

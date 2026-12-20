import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getStoreSettings, updateStoreSettings } from '@/lib/db';
import { isRazorpayConfigured } from '@/lib/razorpay';
import { isEmailConfigured } from '@/lib/email';

export async function GET() {
  try {
    await requireAdmin();
    return NextResponse.json({
      settings: getStoreSettings(),
      integrations: {
        razorpayConfigured: isRazorpayConfigured(),
        emailConfigured: isEmailConfigured(),
      },
    });
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
}

export async function PATCH(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid settings payload' }, { status: 400 });
    }
    const clean: Record<string, string> = {};
    for (const [k, v] of Object.entries(body)) {
      clean[k] = String(v ?? '');
    }
    updateStoreSettings(clean);
    return NextResponse.json({ success: true, settings: getStoreSettings() });
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
}

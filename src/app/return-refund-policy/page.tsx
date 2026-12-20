import React from 'react';
import type { Metadata } from 'next';
import { BUSINESS_INFO } from '@/lib/constants';

export const metadata: Metadata = { title: 'Return & Refund Policy' };

export default function ReturnRefundPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
      <h1 className="font-playfair text-4xl font-semibold border-b border-neutral-200 dark:border-neutral-800 pb-5">
        Return &amp; Refund Policy
      </h1>
      <div className="space-y-4 text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
        <p>
          At <strong>96K STYLE STUDIO</strong>, we stand behind the craftsmanship of every garment.
        </p>
        <h2 className="font-playfair text-xl text-obsidian dark:text-white pt-3">1. 7-Day Easy Returns &amp; Exchanges</h2>
        <p>
          Unused, unwashed garments in original condition with all brand tags attached may be returned or exchanged
          within 7 days of delivery.
        </p>
        <h2 className="font-playfair text-xl text-obsidian dark:text-white pt-3">2. Refund Processing</h2>
        <p>
          Approved refunds for prepaid orders are processed to the original payment source within 5–7 business days
          after quality inspection.
        </p>
        <h2 className="font-playfair text-xl text-obsidian dark:text-white pt-3">3. How to Initiate a Return</h2>
        <p>
          Message us on WhatsApp at +91 {BUSINESS_INFO.phone} with your Order ID and reason for return or size exchange.
        </p>
      </div>
    </div>
  );
}

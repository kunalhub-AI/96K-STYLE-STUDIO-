import React from 'react';
import type { Metadata } from 'next';
import { BUSINESS_INFO } from '@/lib/constants';

export const metadata: Metadata = { title: 'Shipping Policy' };

export default function ShippingPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
      <h1 className="font-playfair text-4xl font-semibold border-b border-neutral-200 dark:border-neutral-800 pb-5">
        Shipping Policy
      </h1>
      <div className="space-y-4 text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
        <p>
          Orders placed with <strong>96K STYLE STUDIO</strong> are carefully inspected and dispatched from our
          Narayangaon studio within 24–48 business hours.
        </p>
        <h2 className="font-playfair text-xl text-obsidian dark:text-white pt-3">Shipping Rates</h2>
        <p>
          Complimentary express shipping is offered on orders above ₹2,999. Standard shipping below this threshold is a
          flat ₹149 across India.
        </p>
        <h2 className="font-playfair text-xl text-obsidian dark:text-white pt-3">Delivery Timelines</h2>
        <p>
          Maharashtra: 1–3 business days. Rest of India: 3–6 business days. For urgent wedding or festive delivery
          assistance, call +91 {BUSINESS_INFO.phone}.
        </p>
      </div>
    </div>
  );
}

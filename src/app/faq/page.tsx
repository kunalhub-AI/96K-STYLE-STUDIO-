import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Frequently Asked Questions' };

const FAQS = [
  {
    q: 'Where is the 96K STYLE STUDIO physical store located?',
    a: 'Visit us at Shop No. 6, Shinde Market, Narayangaon, Bajar Peth Road, Narayangaon, Maharashtra 410504, India. You can also call +91 99211 39862.',
  },
  {
    q: 'What payment methods are accepted?',
    a: 'We support Razorpay online payments (Cards, NetBanking, Wallets, UPI), direct UPI / PhonePe / Google Pay, official Merchant QR Code payments (verified via Transaction ID), and Cash on Delivery.',
  },
  {
    q: 'How long does delivery take across Maharashtra and India?',
    a: 'Orders within Pune & Narayangaon typically arrive within 1–3 business days. Pan-India express shipping takes 3–6 business days. Orders above ₹2,999 qualify for complimentary shipping.',
  },
  {
    q: 'What is your return and exchange policy?',
    a: 'Unworn garments with original tags intact may be returned or exchanged within 7 days of delivery. Contact us on WhatsApp at +91 99211 39862 with your Order ID.',
  },
  {
    q: 'How do I track my order?',
    a: 'Visit our Track Order page and enter your unique 96K STYLE STUDIO Order ID (e.g. 96K-2026-XXXXXX) to view real-time status updates.',
  },
];

export default function FaqPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <div className="border-b border-neutral-200 dark:border-neutral-800 pb-6">
        <p className="font-montserrat text-[11px] tracking-[0.3em] uppercase text-gold mb-2">HELP CENTER</p>
        <h1 className="font-playfair text-4xl font-semibold">Frequently Asked Questions</h1>
      </div>
      <div className="space-y-4">
        {FAQS.map((item) => (
          <div key={item.q} className="luxury-card p-6">
            <h2 className="font-playfair text-xl font-semibold mb-2">{item.q}</h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">{item.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

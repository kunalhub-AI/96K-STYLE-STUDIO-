import React from 'react';
import type { Metadata } from 'next';
import { BUSINESS_INFO } from '@/lib/constants';

export const metadata: Metadata = { title: 'Terms & Conditions' };

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
      <h1 className="font-playfair text-4xl font-semibold border-b border-neutral-200 dark:border-neutral-800 pb-5">
        Terms &amp; Conditions
      </h1>
      <div className="space-y-4 text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
        <p>
          Welcome to <strong>96K STYLE STUDIO</strong>. By accessing or purchasing from our website or flagship store at{' '}
          {BUSINESS_INFO.address.full}, you agree to these Terms &amp; Conditions.
        </p>
        <h2 className="font-playfair text-xl text-obsidian dark:text-white pt-3">1. Pricing &amp; Availability</h2>
        <p>
          All prices are listed in Indian Rupees (INR) inclusive of applicable taxes. Inventory is updated in real time;
          if an item becomes unavailable after ordering, we will notify you promptly and issue a full refund if prepaid.
        </p>
        <h2 className="font-playfair text-xl text-obsidian dark:text-white pt-3">2. Order Verification</h2>
        <p>
          Prepaid online orders are confirmed upon payment gateway or merchant UPI transaction verification. Cash on
          Delivery orders may require phone/WhatsApp confirmation prior to dispatch.
        </p>
        <h2 className="font-playfair text-xl text-obsidian dark:text-white pt-3">3. Governing Law</h2>
        <p>These terms are governed by the laws of India, under the jurisdiction of courts in Pune, Maharashtra.</p>
      </div>
    </div>
  );
}

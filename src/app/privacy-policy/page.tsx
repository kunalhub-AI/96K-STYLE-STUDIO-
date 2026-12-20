import React from 'react';
import type { Metadata } from 'next';
import { BUSINESS_INFO } from '@/lib/constants';

export const metadata: Metadata = { title: 'Privacy Policy' };

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
      <h1 className="font-playfair text-4xl font-semibold border-b border-neutral-200 dark:border-neutral-800 pb-5">
        Privacy Policy
      </h1>
      <div className="space-y-4 text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
        <p>
          <strong>96K STYLE STUDIO</strong> ({BUSINESS_INFO.address.full}) is committed to protecting your personal
          information and respecting your privacy.
        </p>
        <h2 className="font-playfair text-xl text-obsidian dark:text-white pt-3">1. Information We Collect</h2>
        <p>
          We collect only the information required to fulfill your orders and provide customer support: name, email
          address, mobile number, delivery address, and order history.
        </p>
        <h2 className="font-playfair text-xl text-obsidian dark:text-white pt-3">2. Payment Security</h2>
        <p>
          We never store sensitive debit/credit card numbers, CVV, or UPI PINs on our servers. Online payments are
          processed strictly via certified payment gateways with server-side cryptographic verification.
        </p>
        <h2 className="font-playfair text-xl text-obsidian dark:text-white pt-3">3. Contact for Privacy Requests</h2>
        <p>
          For data access or deletion requests, contact us at +91 {BUSINESS_INFO.phone} or {BUSINESS_INFO.email}.
        </p>
      </div>
    </div>
  );
}

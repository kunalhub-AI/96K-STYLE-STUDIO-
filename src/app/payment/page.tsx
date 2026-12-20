'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, AlertTriangle, QrCode, CheckCircle2 } from 'lucide-react';
import type { OrderRecord } from '@/lib/types';
import { formatINR } from '@/lib/constants';
import { useStore } from '@/components/StoreProvider';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function PaymentContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { settings, integrations, showToast } = useStore();
  const orderNumber = searchParams.get('order') || '';

  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [utr, setUtr] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!orderNumber) {
      setLoading(false);
      return;
    }
    fetch(`/api/orders/${encodeURIComponent(orderNumber)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.order) setOrder(data.order);
      })
      .finally(() => setLoading(false));
  }, [orderNumber]);

  const launchRazorpay = () => {
    if (!order || !integrations.razorpayConfigured || !integrations.razorpayKeyId) {
      showToast('Razorpay credentials are not configured yet.', 'error');
      return;
    }

    const rzpRaw = sessionStorage.getItem(`rzp_${order.order_number}`);
    const rzpData = rzpRaw ? JSON.parse(rzpRaw) : { orderId: order.razorpay_order_id, keyId: integrations.razorpayKeyId, amount: Math.round(order.total_amount * 100) };

    const openModal = () => {
      if (!window.Razorpay) {
        showToast('Could not load official Razorpay checkout SDK.', 'error');
        return;
      }
      const rzp = new window.Razorpay({
        key: rzpData.keyId,
        amount: rzpData.amount,
        currency: 'INR',
        name: '96K STYLE STUDIO',
        description: `Order ${order.order_number}`,
        order_id: rzpData.orderId,
        prefill: {
          name: order.customer_name,
          email: order.customer_email,
          contact: order.customer_phone,
        },
        theme: { color: '#D4AF37' },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch('/api/payments/razorpay/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              order_number: order.order_number,
              ...response,
            }),
          });
          const verifyData = await verifyRes.json();
          if (verifyRes.ok && verifyData.verified) {
            showToast('Payment cryptographically verified!', 'success');
            router.push(`/order-confirmation?order=${encodeURIComponent(order.order_number)}`);
          } else {
            showToast(verifyData.error || 'Payment verification failed.', 'error');
          }
        },
      });
      rzp.open();
    };

    if (window.Razorpay) {
      openModal();
    } else {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = openModal;
      script.onerror = () => showToast('Failed to load Razorpay SDK.', 'error');
      document.body.appendChild(script);
    }
  };

  const handleUpiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order || !utr.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/payments/upi-submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order_number: order.order_number, transaction_id: utr.trim() }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast('UPI Transaction ID submitted for merchant verification.', 'info');
        router.push(`/order-confirmation?order=${encodeURIComponent(order.order_number)}`);
      } else {
        showToast(data.error || 'Could not submit UTR.', 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="max-w-3xl mx-auto px-4 py-20 text-center text-sm text-neutral-500">Loading payment details...</div>;
  }

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-playfair text-3xl">Payment Session Not Found</h1>
        <p className="text-sm text-neutral-500">Provide a valid order reference to complete payment.</p>
        <Link href="/shop" className="btn-primary">Return to Shop</Link>
      </div>
    );
  }

  const isRazorpay = order.payment_method === 'razorpay';
  const isUpiFlow = ['upi', 'phonepe', 'gpay', 'qr_code'].includes(order.payment_method);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="luxury-card p-8 space-y-6">
        <div className="border-b border-neutral-200 dark:border-neutral-800 pb-5 flex flex-wrap justify-between gap-4">
          <div>
            <p className="font-montserrat text-[11px] tracking-[0.25em] uppercase text-gold mb-1">
              SECURE PAYMENT VERIFICATION
            </p>
            <h1 className="font-playfair text-3xl">Order {order.order_number}</h1>
          </div>
          <div className="text-right">
            <p className="text-xs text-neutral-500 uppercase">Amount Payable</p>
            <p className="text-2xl font-semibold text-gold-dark dark:text-gold">{formatINR(order.total_amount)}</p>
          </div>
        </div>

        {order.payment_status === 'paid' ? (
          <div className="p-6 bg-emerald-500/10 border border-emerald-500/30 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
            <h2 className="font-playfair text-2xl">Payment Already Verified</h2>
            <Link href={`/order-confirmation?order=${order.order_number}`} className="btn-primary">
              View Order Confirmation
            </Link>
          </div>
        ) : isRazorpay ? (
          integrations.razorpayConfigured ? (
            <div className="space-y-4 text-center py-4">
              <ShieldCheck className="w-10 h-10 text-gold mx-auto" />
              <p className="text-sm text-neutral-600 dark:text-neutral-300">
                Click below to open the official Razorpay Checkout modal. Your payment will only be marked confirmed
                after cryptographic server-side signature verification.
              </p>
              <button type="button" onClick={launchRazorpay} className="btn-gold">
                Pay {formatINR(order.total_amount)} via Razorpay
              </button>
            </div>
          ) : (
            <div className="p-6 bg-amber-500/10 border border-amber-500/30 space-y-3">
              <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-semibold">
                <AlertTriangle className="w-5 h-5" />
                Razorpay Setup Required
              </div>
              <p className="text-sm text-neutral-600 dark:text-neutral-300">
                `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` are not configured on the server. Payment has not been
                processed.
              </p>
            </div>
          )
        ) : isUpiFlow ? (
          <div className="space-y-6">
            <div className="p-5 bg-softgrey dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4">
              <h2 className="font-playfair text-xl flex items-center gap-2">
                <QrCode className="w-5 h-5 text-gold" />
                Official 96K STYLE STUDIO Merchant UPI
              </h2>
              {settings.merchant_qr_url ? (
                <div className="text-center">
                  <img
                    src={settings.merchant_qr_url}
                    alt="Official 96K STYLE STUDIO Merchant UPI QR Code"
                    className="w-56 h-56 mx-auto object-contain bg-white p-2 border border-gold/40"
                  />
                </div>
              ) : (
                <p className="text-xs text-amber-600">
                  Official merchant QR image has not been uploaded in Admin &gt; Payment Settings yet.
                </p>
              )}
              {settings.merchant_upi_id && (
                <div className="text-sm flex flex-wrap justify-between items-center p-3 bg-white dark:bg-obsidian border border-neutral-200 dark:border-neutral-700">
                  <span className="text-neutral-500">Merchant UPI ID:</span>
                  <strong className="font-mono text-gold-dark dark:text-gold">{settings.merchant_upi_id}</strong>
                </div>
              )}
              <p className="text-xs text-neutral-500">
                After transferring <strong>{formatINR(order.total_amount)}</strong> via PhonePe, Google Pay, or any UPI
                app, enter your 12-digit UTR / Transaction ID below. Our team will verify it before confirming your
                order.
              </p>
            </div>

            <form onSubmit={handleUpiSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-montserrat uppercase tracking-wider mb-1.5">
                  UPI Transaction ID / 12-Digit UTR Number *
                </label>
                <input
                  required
                  value={utr}
                  onChange={(e) => setUtr(e.target.value)}
                  placeholder="e.g. 421983746512"
                  className="w-full px-4 py-3 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 focus:outline-none focus:border-gold"
                />
              </div>
              <button type="submit" disabled={submitting} className="w-full btn-gold">
                {submitting ? 'Submitting for Verification...' : 'Submit UPI Transaction ID'}
              </button>
            </form>
          </div>
        ) : (
          <div className="text-center space-y-4">
            <p className="text-sm">Cash on Delivery selected.</p>
            <Link href={`/order-confirmation?order=${order.order_number}`} className="btn-primary">
              View Order Confirmation
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function PaymentPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-neutral-500">Loading payment portal...</div>}>
      <PaymentContent />
    </Suspense>
  );
}

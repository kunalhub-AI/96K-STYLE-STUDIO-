'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, Clock, MessageCircle, Package } from 'lucide-react';
import type { OrderRecord } from '@/lib/types';
import { formatINR, buildWhatsAppUrl, BUSINESS_INFO } from '@/lib/constants';
import { playStudioSound } from '@/lib/sound';

function ConfirmationContent() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get('order') || '';
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderNumber) {
      setLoading(false);
      return;
    }
    fetch(`/api/orders/${encodeURIComponent(orderNumber)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.order) {
          setOrder(d.order);
          playStudioSound('order');
        }
      })
      .finally(() => setLoading(false));
  }, [orderNumber]);

  if (loading) {
    return <div className="py-20 text-center text-sm text-neutral-500">Loading order confirmation...</div>;
  }

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-playfair text-3xl">Order Not Found</h1>
        <Link href="/shop" className="btn-primary">Continue Shopping</Link>
      </div>
    );
  }

  const awaitingVerification = order.payment_status === 'awaiting_verification';

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="luxury-card p-8 sm:p-10 space-y-8">
        <div className="text-center space-y-3 border-b border-neutral-200 dark:border-neutral-800 pb-8">
          {awaitingVerification ? (
            <Clock className="w-12 h-12 text-amber-500 mx-auto" />
          ) : (
            <CheckCircle2 className="w-12 h-12 text-gold mx-auto" />
          )}
          <p className="font-montserrat text-[11px] tracking-[0.3em] uppercase text-gold">
            {awaitingVerification ? 'PAYMENT VERIFICATION PENDING' : 'ORDER RECEIVED'}
          </p>
          <h1 className="font-playfair text-3xl sm:text-4xl font-semibold">
            Thank You, {order.customer_name}
          </h1>
          <p className="text-sm text-neutral-500">
            Order Number: <strong className="text-obsidian dark:text-white font-mono">{order.order_number}</strong>
          </p>
          {awaitingVerification && (
            <p className="text-xs bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 p-3 max-w-lg mx-auto">
              Your UPI Transaction ID ({order.upi_transaction_id}) has been recorded. Our team will verify the credit
              before confirming shipment.
            </p>
          )}
        </div>

        {/* Summary */}
        <div className="grid sm:grid-cols-2 gap-6 text-sm">
          <div>
            <h2 className="font-montserrat text-xs uppercase tracking-wider text-gold mb-2">Delivery Address</h2>
            <p className="font-medium">{order.shipping_address.full_name}</p>
            <p className="text-neutral-500">{order.shipping_address.address_line1}</p>
            {order.shipping_address.address_line2 && (
              <p className="text-neutral-500">{order.shipping_address.address_line2}</p>
            )}
            <p className="text-neutral-500">
              {order.shipping_address.city}, {order.shipping_address.state} - {order.shipping_address.pincode}
            </p>
            <p className="text-neutral-500">Phone: {order.shipping_address.phone}</p>
          </div>
          <div className="space-y-1.5">
            <h2 className="font-montserrat text-xs uppercase tracking-wider text-gold mb-2">Payment &amp; Status</h2>
            <p>Method: <strong className="uppercase">{order.payment_method}</strong></p>
            <p>Payment Status: <strong className="uppercase">{order.payment_status.replace('_', ' ')}</strong></p>
            <p>Order Status: <strong>{order.order_status}</strong></p>
            <p className="pt-2 text-base font-semibold">Total: {formatINR(order.total_amount)}</p>
          </div>
        </div>

        {/* Items */}
        <div className="border-t border-neutral-200 dark:border-neutral-800 pt-6 space-y-3">
          <h2 className="font-montserrat text-xs uppercase tracking-wider text-gold">Items Ordered</h2>
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center justify-between text-sm py-2 border-b border-neutral-100 dark:border-neutral-800/70">
              <div>
                <p className="font-medium">{item.product_name}</p>
                <p className="text-xs text-neutral-500">
                  Size: {item.size} • Color: {item.color} • Qty: {item.quantity}
                </p>
              </div>
              <span className="font-semibold">{formatINR(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 justify-center pt-4">
          <Link href={`/track-order?order=${order.order_number}`} className="btn-gold">
            <Package className="w-4 h-4" />
            Track This Order
          </Link>
          <a
            href={buildWhatsAppUrl(
              `Hello 96K STYLE STUDIO, I have a question about my Order ${order.order_number}.`,
              BUSINESS_INFO.whatsappNumber
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp Order Enquiry
          </a>
          <Link href="/shop" className="btn-outline">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function OrderConfirmationPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-neutral-500">Loading confirmation...</div>}>
      <ConfirmationContent />
    </Suspense>
  );
}

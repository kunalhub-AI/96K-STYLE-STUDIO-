'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Package } from 'lucide-react';
import type { OrderRecord } from '@/lib/types';
import { formatINR } from '@/lib/constants';
import { useStore } from '@/components/StoreProvider';

export default function MyOrdersPage() {
  const router = useRouter();
  const { user, authLoading } = useStore();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }
    if (user) {
      fetch('/api/orders')
        .then((r) => (r.ok ? r.json() : { orders: [] }))
        .then((d) => setOrders(d.orders || []))
        .finally(() => setLoading(false));
    }
  }, [user, authLoading, router]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-6 mb-8">
        <div>
          <p className="font-montserrat text-[11px] tracking-[0.3em] uppercase text-gold mb-1">ORDER HISTORY</p>
          <h1 className="font-playfair text-4xl font-semibold">My Orders</h1>
        </div>
        <Link href="/account/profile" className="btn-outline">Back to Account</Link>
      </div>

      {loading ? (
        <p className="text-sm text-neutral-500">Loading your orders...</p>
      ) : orders.length === 0 ? (
        <div className="luxury-card p-14 text-center space-y-4">
          <Package className="w-10 h-10 text-gold mx-auto" />
          <h2 className="font-playfair text-2xl">No orders yet</h2>
          <Link href="/shop" className="btn-primary">Start Shopping</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="luxury-card p-6 space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-3 border-b border-neutral-200 dark:border-neutral-800 pb-4">
                <div>
                  <p className="font-mono font-semibold text-base">{o.order_number}</p>
                  <p className="text-xs text-neutral-500">{new Date(o.created_at).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 bg-obsidian text-gold text-xs font-montserrat uppercase">
                    {o.order_status}
                  </span>
                  <span className="font-semibold">{formatINR(o.total_amount)}</span>
                </div>
              </div>
              <div className="text-sm space-y-1.5">
                {o.items.map((item) => (
                  <div key={item.id} className="flex justify-between">
                    <span>
                      {item.product_name} ({item.size}, {item.color}) × {item.quantity}
                    </span>
                    <span>{formatINR(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <Link href={`/track-order?order=${o.order_number}`} className="btn-outline py-2 px-4">
                  Track Order
                </Link>
                <Link href={`/order-confirmation?order=${o.order_number}`} className="btn-primary py-2 px-4">
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

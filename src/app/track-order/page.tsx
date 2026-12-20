'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, Package, CheckCircle2, Clock } from 'lucide-react';
import type { OrderRecord } from '@/lib/types';
import { formatINR } from '@/lib/constants';
import { useStore } from '@/components/StoreProvider';

const TRACKING_STEPS = ['Pending', 'Confirmed', 'Processing', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'];

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const { showToast } = useStore();
  const [query, setQuery] = useState(searchParams.get('order') || '');
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const lookup = async (orderNum: string) => {
    if (!orderNum.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderNum.trim())}`);
      const data = await res.json();
      if (res.ok && data.order) {
        setOrder(data.order);
      } else {
        setOrder(null);
        setError(data.error || 'Order not found.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initial = searchParams.get('order');
    if (initial) lookup(initial);
  }, [searchParams]);

  const handleCancel = async () => {
    if (!order) return;
    const res = await fetch(`/api/orders/${encodeURIComponent(order.order_number)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'cancel' }),
    });
    const data = await res.json();
    if (res.ok) {
      showToast('Order cancelled and stock restored.', 'info');
      lookup(order.order_number);
    } else {
      showToast(data.error || 'Unable to cancel order.', 'error');
    }
  };

  const currentIdx = order ? TRACKING_STEPS.indexOf(order.order_status) : -1;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="text-center max-w-xl mx-auto mb-10">
        <p className="font-montserrat text-[11px] tracking-[0.3em] uppercase text-gold mb-2">LIVE TRACKING</p>
        <h1 className="font-playfair text-4xl font-semibold">Track Your Order</h1>
        <p className="mt-2 text-sm text-neutral-500">
          Enter your unique 96K STYLE STUDIO Order ID (e.g. 96K-2026-XXXXXX) to view real-time status.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          lookup(query);
        }}
        className="max-w-xl mx-auto flex gap-3 mb-12"
      >
        <input
          required
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter Order ID..."
          className="flex-1 px-4 py-3.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 focus:outline-none focus:border-gold"
        />
        <button type="submit" disabled={loading} className="btn-gold">
          <Search className="w-4 h-4" />
          {loading ? 'Searching...' : 'Track'}
        </button>
      </form>

      {error && (
        <div className="max-w-xl mx-auto p-4 bg-red-500/10 border border-red-500/30 text-sm text-red-600 text-center">
          {error}
        </div>
      )}

      {order && (
        <div className="luxury-card p-6 sm:p-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-6">
            <div>
              <p className="text-xs text-neutral-500 uppercase font-montserrat">Order ID</p>
              <h2 className="font-playfair text-2xl font-semibold">{order.order_number}</h2>
              {order.tracking_number && (
                <p className="text-xs text-gold mt-1">Courier Tracking: {order.tracking_number}</p>
              )}
            </div>
            <div className="text-right">
              <span className="inline-block px-3 py-1 bg-obsidian text-gold text-xs font-montserrat uppercase tracking-wider">
                {order.order_status}
              </span>
              <p className="text-sm font-semibold mt-1">{formatINR(order.total_amount)}</p>
            </div>
          </div>

          {/* Progress Steps */}
          {order.order_status !== 'Cancelled' && order.order_status !== 'Refunded' && (
            <div className="grid grid-cols-2 sm:grid-cols-7 gap-3">
              {TRACKING_STEPS.map((step, idx) => {
                const done = idx <= currentIdx;
                return (
                  <div key={step} className="text-center space-y-1.5">
                    <div
                      className={`w-8 h-8 mx-auto rounded-full flex items-center justify-center border ${
                        done
                          ? 'bg-gold text-obsidian border-gold'
                          : 'border-neutral-300 dark:border-neutral-700 text-neutral-400'
                      }`}
                    >
                      {done ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                    </div>
                    <p className={`text-[10px] font-montserrat uppercase tracking-wider ${done ? 'text-gold-dark dark:text-gold font-semibold' : 'text-neutral-500'}`}>
                      {step}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Timeline */}
          <div className="space-y-3">
            <h3 className="font-montserrat text-xs uppercase tracking-wider text-gold">Status History</h3>
            <div className="space-y-2">
              {order.status_history.map((h, i) => (
                <div key={i} className="flex items-start gap-3 text-xs p-3 bg-softgrey dark:bg-neutral-900">
                  <Package className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">{h.status}</p>
                    {h.note && <p className="text-neutral-500">{h.note}</p>}
                    <p className="text-[10px] text-neutral-400 mt-0.5">{new Date(h.timestamp).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {['Pending', 'Confirmed', 'Processing'].includes(order.order_status) && (
            <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 flex justify-end">
              <button type="button" onClick={handleCancel} className="btn-outline text-red-600 border-red-500/50 hover:bg-red-600 hover:text-white">
                Cancel Order
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-neutral-500">Loading tracker...</div>}>
      <TrackOrderContent />
    </Suspense>
  );
}

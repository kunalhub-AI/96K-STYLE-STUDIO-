'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Trash2, ShoppingBag, Tag, ArrowRight } from 'lucide-react';
import { useStore } from '@/components/StoreProvider';
import { formatINR } from '@/lib/constants';

export default function CartPage() {
  const { cart, cartSubtotal, updateCartQty, removeFromCart, settings, showToast } = useStore();
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number; description: string } | null>(
    null
  );

  const freeThreshold = Number(settings.free_shipping_threshold || 2999);
  const flatShipping = Number(settings.shipping_flat_rate || 149);
  const discount = appliedCoupon ? appliedCoupon.discount : 0;
  const shipping = cart.length === 0 ? 0 : cartSubtotal - discount >= freeThreshold ? 0 : flatShipping;
  const finalTotal = Math.max(0, cartSubtotal - discount + shipping);

  const applyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = await fetch('/api/coupons/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: couponInput.trim(), subtotal: cartSubtotal }),
    });
    const data = await res.json();
    if (res.ok && data.valid) {
      setAppliedCoupon({ code: data.code, discount: data.discount, description: data.description });
      localStorage.setItem('96k_coupon', data.code);
      showToast(`Coupon ${data.code} applied (-${formatINR(data.discount)})`, 'success');
    } else {
      showToast(data.error || 'Invalid coupon code.', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="border-b border-neutral-200 dark:border-neutral-800 pb-6 mb-10">
        <p className="font-montserrat text-[11px] tracking-[0.3em] uppercase text-gold mb-2">SHOPPING BAG</p>
        <h1 className="font-playfair text-4xl font-semibold">Your Cart</h1>
      </div>

      {cart.length === 0 ? (
        <div className="luxury-card p-16 text-center">
          <ShoppingBag className="w-10 h-10 text-gold mx-auto mb-4" />
          <h2 className="font-playfair text-2xl mb-2">Your shopping bag is empty</h2>
          <p className="text-sm text-neutral-500 mb-6">Discover refined menswear tailored for every occasion.</p>
          <Link href="/shop" className="btn-primary">
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-10">
          {/* Items */}
          <div className="lg:col-span-8 space-y-4">
            {cart.map((item) => {
              const unit = item.discount_price ?? item.price;
              return (
                <div
                  key={`${item.product_id}-${item.size}-${item.color}`}
                  className="luxury-card p-4 sm:p-5 flex gap-4 sm:gap-6 items-center"
                >
                  <Link href={`/product/${item.slug}`} className="w-24 h-32 shrink-0 overflow-hidden bg-softgrey">
                    <img src={item.image || '/images/cat-shirts.jpg'} alt={item.name} className="w-full h-full object-cover" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link href={`/product/${item.slug}`} className="font-playfair text-lg hover:text-gold">
                      {item.name}
                    </Link>
                    <p className="text-xs text-neutral-500 mt-1">
                      Size: <strong>{item.size}</strong> • Color: <strong>{item.color}</strong>
                    </p>
                    <p className="mt-2 font-semibold text-base">{formatINR(unit)}</p>

                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex items-center border border-neutral-300 dark:border-neutral-700">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.product_id, item.size, item.color, item.quantity - 1, item.id)}
                          className="px-3 py-1.5 text-sm hover:text-gold"
                        >
                          −
                        </button>
                        <span className="px-3 py-1.5 text-xs font-semibold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.product_id, item.size, item.color, item.quantity + 1, item.id)}
                          className="px-3 py-1.5 text-sm hover:text-gold"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.product_id, item.size, item.color, item.id)}
                        className="text-xs text-neutral-500 hover:text-red-500 inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-4 h-4" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary */}
          <div className="lg:col-span-4">
            <div className="luxury-card p-6 space-y-6 sticky top-28">
              <h2 className="font-playfair text-2xl">Order Summary</h2>

              <form onSubmit={applyCoupon} className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Coupon (e.g. WELCOME10)"
                  className="flex-1 px-3 py-2.5 text-xs uppercase bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 focus:outline-none focus:border-gold"
                />
                <button type="submit" className="btn-outline py-2 px-4">
                  <Tag className="w-3.5 h-3.5" /> Apply
                </button>
              </form>

              {appliedCoupon && (
                <div className="text-xs bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 p-3 flex justify-between">
                  <span>{appliedCoupon.code} applied</span>
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedCoupon(null);
                      localStorage.removeItem('96k_coupon');
                    }}
                    className="underline"
                  >
                    Remove
                  </button>
                </div>
              )}

              <div className="space-y-3 text-sm border-t border-neutral-200 dark:border-neutral-800 pt-4">
                <div className="flex justify-between">
                  <span className="text-neutral-500">Subtotal</span>
                  <span>{formatINR(cartSubtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Coupon Discount</span>
                    <span>-{formatINR(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-neutral-500">Shipping</span>
                  <span>{shipping === 0 ? 'Complimentary' : formatINR(shipping)}</span>
                </div>
                <div className="flex justify-between text-base font-semibold pt-3 border-t border-neutral-200 dark:border-neutral-800">
                  <span>Final Payable</span>
                  <span className="text-gold-dark dark:text-gold">{formatINR(finalTotal)}</span>
                </div>
              </div>

              <Link href="/checkout" className="w-full btn-gold">
                Proceed to Checkout
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

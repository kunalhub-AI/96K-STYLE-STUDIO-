'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, AlertCircle, Lock } from 'lucide-react';
import { useStore } from '@/components/StoreProvider';
import { formatINR, PAYMENT_METHODS, type PaymentMethodId } from '@/lib/constants';
import type { Address } from '@/lib/types';

export default function CheckoutPage() {
  const router = useRouter();
  const { user, cart, cartSubtotal, clearCart, settings, integrations, showToast } = useStore();

  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address1, setAddress1] = useState('');
  const [address2, setAddress2] = useState('');
  const [city, setCity] = useState('Narayangaon');
  const [state, setState] = useState('Maharashtra');
  const [pincode, setPincode] = useState('410504');
  const [notes, setNotes] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('cod');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setName((prev) => prev || user.name);
      setEmail((prev) => prev || user.email);
      setPhone((prev) => prev || user.phone || '');
      fetch('/api/addresses')
        .then((r) => (r.ok ? r.json() : { addresses: [] }))
        .then((data) => {
          const list: Address[] = data.addresses || [];
          setSavedAddresses(list);
          const def = list.find((a) => a.is_default) || list[0];
          if (def) {
            setName(def.full_name);
            setPhone(def.phone);
            setAddress1(def.address_line1);
            setAddress2(def.address_line2 || '');
            setCity(def.city);
            setState(def.state);
            setPincode(def.pincode);
          }
        })
        .catch(() => {});
    }

    const savedCoupon = localStorage.getItem('96k_coupon');
    if (savedCoupon) {
      setCouponCode(savedCoupon);
      fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: savedCoupon, subtotal: cartSubtotal }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.valid) setDiscount(d.discount);
        })
        .catch(() => {});
    }
  }, [user, cartSubtotal]);

  const freeThreshold = Number(settings.free_shipping_threshold || 2999);
  const flatShipping = Number(settings.shipping_flat_rate || 149);
  const shipping = cart.length === 0 ? 0 : cartSubtotal - discount >= freeThreshold ? 0 : flatShipping;
  const total = Math.max(0, cartSubtotal - discount + shipping);

  const applySavedAddress = (addr: Address) => {
    setName(addr.full_name);
    setPhone(addr.phone);
    setAddress1(addr.address_line1);
    setAddress2(addr.address_line2 || '');
    setCity(addr.city);
    setState(addr.state);
    setPincode(addr.pincode);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      showToast('Your shopping bag is empty.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: name,
          customer_email: email,
          customer_phone: phone,
          shipping_address: {
            full_name: name,
            phone,
            address_line1: address1,
            address_line2: address2,
            city,
            state,
            pincode,
          },
          items: cart.map((i) => ({
            product_id: i.product_id,
            quantity: i.quantity,
            size: i.size,
            color: i.color,
          })),
          coupon_code: couponCode || null,
          payment_method: paymentMethod,
          notes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not place order.', 'error');
        return;
      }

      await clearCart();
      localStorage.removeItem('96k_coupon');

      if (paymentMethod === 'cod') {
        router.push(`/order-confirmation?order=${encodeURIComponent(data.order.order_number)}`);
      } else {
        if (data.razorpay) {
          sessionStorage.setItem(`rzp_${data.order.order_number}`, JSON.stringify(data.razorpay));
        }
        router.push(`/payment?order=${encodeURIComponent(data.order.order_number)}`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-playfair text-3xl mb-3">Your bag is empty</h1>
        <p className="text-sm text-neutral-500 mb-6">Add garments to your bag before checking out.</p>
        <Link href="/shop" className="btn-primary">Return to Shop</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="border-b border-neutral-200 dark:border-neutral-800 pb-6 mb-10">
        <p className="font-montserrat text-[11px] tracking-[0.3em] uppercase text-gold mb-2">SECURE CHECKOUT</p>
        <h1 className="font-playfair text-4xl font-semibold">Complete Your Order</h1>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid lg:grid-cols-12 gap-10">
        {/* Left Form */}
        <div className="lg:col-span-7 space-y-8">
          {savedAddresses.length > 0 && (
            <div className="luxury-card p-6">
              <h2 className="font-playfair text-xl mb-4">Saved Delivery Addresses</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {savedAddresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => applySavedAddress(addr)}
                    className="text-left p-3.5 border border-neutral-300 dark:border-neutral-700 hover:border-gold text-xs space-y-1"
                  >
                    <p className="font-semibold">{addr.full_name}</p>
                    <p className="text-neutral-500">{addr.address_line1}, {addr.city} - {addr.pincode}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Customer & Shipping Details */}
          <div className="luxury-card p-6 space-y-4">
            <h2 className="font-playfair text-2xl mb-2">Delivery Information</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-montserrat uppercase tracking-wider mb-1.5">Full Name *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 focus:outline-none focus:border-gold"
                />
              </div>
              <div>
                <label className="block text-xs font-montserrat uppercase tracking-wider mb-1.5">Mobile Number *</label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 focus:outline-none focus:border-gold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-montserrat uppercase tracking-wider mb-1.5">Email Address *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 focus:outline-none focus:border-gold"
              />
            </div>

            <div>
              <label className="block text-xs font-montserrat uppercase tracking-wider mb-1.5">Complete Address *</label>
              <input
                required
                value={address1}
                onChange={(e) => setAddress1(e.target.value)}
                placeholder="House / Flat / Shop No., Street, Landmark"
                className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 focus:outline-none focus:border-gold"
              />
            </div>

            <div>
              <input
                value={address2}
                onChange={(e) => setAddress2(e.target.value)}
                placeholder="Area / Locality (optional)"
                className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 focus:outline-none focus:border-gold"
              />
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-montserrat uppercase tracking-wider mb-1.5">City *</label>
                <input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 focus:outline-none focus:border-gold"
                />
              </div>
              <div>
                <label className="block text-xs font-montserrat uppercase tracking-wider mb-1.5">State *</label>
                <input
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 focus:outline-none focus:border-gold"
                />
              </div>
              <div>
                <label className="block text-xs font-montserrat uppercase tracking-wider mb-1.5">PIN Code *</label>
                <input
                  required
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 focus:outline-none focus:border-gold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-montserrat uppercase tracking-wider mb-1.5">Delivery Notes (Optional)</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any tailoring or delivery instructions..."
                className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 focus:outline-none focus:border-gold"
              />
            </div>
          </div>

          {/* Payment Method Selection */}
          <div className="luxury-card p-6 space-y-4">
            <h2 className="font-playfair text-2xl mb-2">Payment Method</h2>
            <div className="space-y-3">
              {PAYMENT_METHODS.map((pm) => {
                const isRzp = pm.id === 'razorpay';
                const isUpi = ['upi', 'phonepe', 'gpay', 'qr_code'].includes(pm.id);
                const needsSetup =
                  (isRzp && !integrations.razorpayConfigured) ||
                  (isUpi && !integrations.upiConfigured && !integrations.qrConfigured);

                return (
                  <label
                    key={pm.id}
                    className={`flex items-start gap-3 p-4 border cursor-pointer transition-colors ${
                      paymentMethod === pm.id
                        ? 'border-gold bg-gold/5'
                        : 'border-neutral-200 dark:border-neutral-800 hover:border-gold/50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment_method"
                      value={pm.id}
                      checked={paymentMethod === pm.id}
                      onChange={() => setPaymentMethod(pm.id)}
                      className="mt-1 accent-[#D4AF37]"
                    />
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-sm">{pm.label}</span>
                        {needsSetup && (
                          <span className="text-[10px] font-montserrat uppercase tracking-wider px-2 py-0.5 bg-amber-500/15 text-amber-700 dark:text-amber-400">
                            Admin Setup Required
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-neutral-500 mt-0.5">{pm.description}</p>
                    </div>
                  </label>
                );
              })}
            </div>

            {paymentMethod === 'razorpay' && !integrations.razorpayConfigured && (
              <div className="p-4 bg-amber-500/10 border border-amber-500/30 text-xs text-amber-800 dark:text-amber-300 flex gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Razorpay live/test API keys are not configured in `.env.local` yet. We never fake payment completion
                  — please configure `RAZORPAY_KEY_ID` &amp; `RAZORPAY_KEY_SECRET`, or choose Cash on Delivery.
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right Order Summary */}
        <div className="lg:col-span-5">
          <div className="luxury-card p-6 space-y-5 sticky top-28">
            <h2 className="font-playfair text-2xl">Order Summary</h2>
            <div className="divide-y divide-neutral-200 dark:divide-neutral-800 max-h-72 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div key={`${item.product_id}-${item.size}-${item.color}`} className="py-3 flex gap-3 items-center">
                  <img src={item.image || '/images/cat-shirts.jpg'} alt={item.name} className="w-14 h-16 object-cover" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{item.name}</p>
                    <p className="text-xs text-neutral-500">
                      {item.size} / {item.color} × {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-semibold">
                    {formatINR((item.discount_price ?? item.price) * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2.5 text-sm border-t border-neutral-200 dark:border-neutral-800 pt-4">
              <div className="flex justify-between">
                <span className="text-neutral-500">Subtotal</span>
                <span>{formatINR(cartSubtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Discount ({couponCode})</span>
                  <span>-{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-neutral-500">Shipping</span>
                <span>{shipping === 0 ? 'Complimentary' : formatINR(shipping)}</span>
              </div>
              <div className="flex justify-between text-lg font-semibold pt-3 border-t border-neutral-200 dark:border-neutral-800">
                <span>Total Payable</span>
                <span className="text-gold-dark dark:text-gold">{formatINR(total)}</span>
              </div>
            </div>

            <button type="submit" disabled={submitting} className="w-full btn-gold">
              <Lock className="w-4 h-4" />
              {submitting
                ? 'Processing Order...'
                : paymentMethod === 'cod'
                ? `Place COD Order (${formatINR(total)})`
                : `Proceed to Payment (${formatINR(total)})`}
            </button>

            <p className="text-[11px] text-neutral-500 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-gold" />
              Encrypted checkout • No card details stored on our servers
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}

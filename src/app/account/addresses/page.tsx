'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Trash2, Plus } from 'lucide-react';
import type { Address } from '@/lib/types';
import { useStore } from '@/components/StoreProvider';

export default function MyAddressesPage() {
  const router = useRouter();
  const { user, authLoading, showToast } = useStore();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    address_line1: '',
    address_line2: '',
    city: 'Narayangaon',
    state: 'Maharashtra',
    pincode: '410504',
    is_default: true,
  });

  const load = async () => {
    const res = await fetch('/api/addresses');
    if (res.ok) {
      const data = await res.json();
      setAddresses(data.addresses || []);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }
    if (user) load();
  }, [user, authLoading, router]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/addresses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (res.ok) {
      showToast('Delivery address saved.', 'success');
      setForm({ ...form, address_line1: '', address_line2: '' });
      load();
    } else {
      showToast(data.error || 'Could not save address.', 'error');
    }
  };

  const handleDelete = async (id: number) => {
    await fetch(`/api/addresses?id=${id}`, { method: 'DELETE' });
    showToast('Address removed.', 'info');
    load();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-6 mb-8">
        <div>
          <p className="font-montserrat text-[11px] tracking-[0.3em] uppercase text-gold mb-1">SAVED LOCATIONS</p>
          <h1 className="font-playfair text-4xl font-semibold">My Addresses</h1>
        </div>
        <Link href="/account/profile" className="btn-outline">Back to Account</Link>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6 space-y-4">
          {addresses.length === 0 ? (
            <div className="luxury-card p-8 text-sm text-neutral-500">No saved addresses yet.</div>
          ) : (
            addresses.map((a) => (
              <div key={a.id} className="luxury-card p-5 flex justify-between gap-4">
                <div className="text-sm space-y-1">
                  <p className="font-semibold">
                    {a.full_name}{' '}
                    {a.is_default ? <span className="text-[10px] text-gold uppercase ml-2">Default</span> : null}
                  </p>
                  <p className="text-neutral-500">{a.address_line1}</p>
                  {a.address_line2 && <p className="text-neutral-500">{a.address_line2}</p>}
                  <p className="text-neutral-500">
                    {a.city}, {a.state} - {a.pincode}
                  </p>
                  <p className="text-neutral-500">Phone: {a.phone}</p>
                </div>
                <button type="button" onClick={() => handleDelete(a.id)} className="text-neutral-400 hover:text-red-500 h-fit">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleAdd} className="lg:col-span-6 luxury-card p-6 space-y-4">
          <h2 className="font-playfair text-2xl flex items-center gap-2">
            <Plus className="w-5 h-5 text-gold" /> Add New Address
          </h2>
          <input
            required
            placeholder="Full Name"
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700"
          />
          <input
            required
            placeholder="Mobile Number"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700"
          />
          <input
            required
            placeholder="Address Line 1"
            value={form.address_line1}
            onChange={(e) => setForm({ ...form, address_line1: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700"
          />
          <input
            placeholder="Address Line 2 (Optional)"
            value={form.address_line2}
            onChange={(e) => setForm({ ...form, address_line2: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700"
          />
          <div className="grid grid-cols-3 gap-3">
            <input
              required
              placeholder="City"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="px-3 py-2 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700"
            />
            <input
              required
              placeholder="State"
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              className="px-3 py-2 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700"
            />
            <input
              required
              placeholder="PIN Code"
              value={form.pincode}
              onChange={(e) => setForm({ ...form, pincode: e.target.value })}
              className="px-3 py-2 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700"
            />
          </div>
          <button type="submit" className="w-full btn-gold">
            Save Address
          </button>
        </form>
      </div>
    </div>
  );
}

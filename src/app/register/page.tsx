'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStore } from '@/components/StoreProvider';

export default function RegisterPage() {
  const router = useRouter();
  const { refreshUser, showToast } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not register.', 'error');
        return;
      }
      await refreshUser();
      showToast('Welcome to 96K STYLE STUDIO!', 'success');
      router.push('/account/profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="luxury-card p-8 space-y-6">
        <div className="text-center">
          <p className="font-montserrat text-[11px] tracking-[0.3em] uppercase text-gold mb-2">JOIN THE STUDIO</p>
          <h1 className="font-playfair text-3xl font-semibold">Create Account</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-montserrat uppercase tracking-wider mb-1.5">Full Name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 focus:outline-none focus:border-gold"
            />
          </div>
          <div>
            <label className="block text-xs font-montserrat uppercase tracking-wider mb-1.5">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 focus:outline-none focus:border-gold"
            />
          </div>
          <div>
            <label className="block text-xs font-montserrat uppercase tracking-wider mb-1.5">Mobile Number</label>
            <input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="10-digit mobile number"
              className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 focus:outline-none focus:border-gold"
            />
          </div>
          <div>
            <label className="block text-xs font-montserrat uppercase tracking-wider mb-1.5">Password (min 8 chars)</label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 focus:outline-none focus:border-gold"
            />
          </div>
          <button type="submit" disabled={loading} className="w-full btn-gold">
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-xs text-neutral-500 pt-4 border-t border-neutral-200 dark:border-neutral-800">
          Already have an account?{' '}
          <Link href="/login" className="text-gold font-semibold hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}

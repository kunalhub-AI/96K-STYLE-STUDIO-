'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStore } from '@/components/StoreProvider';

export default function LoginPage() {
  const router = useRouter();
  const { refreshUser, showToast } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Invalid credentials.', 'error');
        return;
      }
      await refreshUser();
      showToast(`Welcome back, ${data.user.name}.`, 'success');
      router.push(data.user.role === 'admin' ? '/admin' : '/account/profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="luxury-card p-8 space-y-6">
        <div className="text-center">
          <p className="font-montserrat text-[11px] tracking-[0.3em] uppercase text-gold mb-2">CLIENT ACCESS</p>
          <h1 className="font-playfair text-3xl font-semibold">Sign In</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-montserrat uppercase tracking-wider mb-1.5">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 focus:outline-none focus:border-gold"
            />
          </div>
          <div>
            <label className="block text-xs font-montserrat uppercase tracking-wider mb-1.5">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 focus:outline-none focus:border-gold"
            />
          </div>
          <div className="text-right">
            <Link href="/forgot-password" className="text-xs text-gold hover:underline">
              Forgot password?
            </Link>
          </div>
          <button type="submit" disabled={loading} className="w-full btn-gold">
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="text-center text-xs text-neutral-500 space-y-2 pt-4 border-t border-neutral-200 dark:border-neutral-800">
          <p>
            New to 96K STYLE STUDIO?{' '}
            <Link href="/register" className="text-gold font-semibold hover:underline">
              Create an Account
            </Link>
          </p>
          <p>
            Store Administrator?{' '}
            <Link href="/admin/login" className="underline hover:text-gold">
              Admin Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

'use client';

import React, { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useStore } from '@/components/StoreProvider';

function ForgotPasswordContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { showToast } = useStore();
  const token = searchParams.get('token');

  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      setStatusMsg(data.message || data.error || 'Request processed.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password: newPassword }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast('Password reset successfully.', 'success');
        router.push('/login');
      } else {
        showToast(data.error || 'Failed to reset password.', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="luxury-card p-8 space-y-6">
        <div className="text-center">
          <p className="font-montserrat text-[11px] tracking-[0.3em] uppercase text-gold mb-2">ACCOUNT RECOVERY</p>
          <h1 className="font-playfair text-3xl font-semibold">
            {token ? 'Set New Password' : 'Forgot Password'}
          </h1>
        </div>

        {token ? (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div>
              <label className="block text-xs font-montserrat uppercase tracking-wider mb-1.5">New Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 focus:outline-none focus:border-gold"
              />
            </div>
            <button type="submit" disabled={loading} className="w-full btn-gold">
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRequestReset} className="space-y-4">
            <div>
              <label className="block text-xs font-montserrat uppercase tracking-wider mb-1.5">Registered Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 focus:outline-none focus:border-gold"
              />
            </div>
            <button type="submit" disabled={loading} className="w-full btn-gold">
              {loading ? 'Sending...' : 'Request Reset Link'}
            </button>
          </form>
        )}

        {statusMsg && (
          <div className="p-3.5 bg-softgrey dark:bg-neutral-900 border border-gold/40 text-xs leading-relaxed">
            {statusMsg}
          </div>
        )}

        <p className="text-center text-xs text-neutral-500">
          <Link href="/login" className="text-gold hover:underline">
            Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm">Loading...</div>}>
      <ForgotPasswordContent />
    </Suspense>
  );
}

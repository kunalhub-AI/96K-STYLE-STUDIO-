'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';
import { useStore } from '@/components/StoreProvider';

export default function AdminLoginPage() {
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
        body: JSON.stringify({ email, password, adminOnly: true }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Unauthorized admin credentials.', 'error');
        return;
      }
      await refreshUser();
      showToast('Authenticated as 96K STYLE STUDIO Administrator.', 'success');
      router.push('/admin');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-20">
      <div className="luxury-card p-8 space-y-6 border-gold/40">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto bg-obsidian text-gold flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <p className="font-montserrat text-[11px] tracking-[0.3em] uppercase text-gold">RESTRICTED PORTAL</p>
          <h1 className="font-playfair text-3xl font-semibold">Admin Sign In</h1>
          <p className="text-xs text-neutral-500">Only authorized 96K STYLE STUDIO administrators may access this area.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-montserrat uppercase tracking-wider mb-1.5">Admin Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@96kstylestudio.com"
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
          <button type="submit" disabled={loading} className="w-full btn-gold">
            {loading ? 'Verifying...' : 'Enter Admin Dashboard'}
          </button>
        </form>
      </div>
    </div>
  );
}

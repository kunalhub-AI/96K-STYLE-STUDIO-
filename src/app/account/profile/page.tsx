'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, Package, MapPin, Heart, LogOut, ShieldCheck } from 'lucide-react';
import { useStore } from '@/components/StoreProvider';

export default function ProfilePage() {
  const router = useRouter();
  const { user, authLoading, refreshUser, logout, showToast } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    } else if (user) {
      setName(user.name);
      setPhone(user.phone || '');
    }
  }, [user, authLoading, router]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Record<string, string> = { name, phone };
      if (newPassword) {
        payload.currentPassword = currentPassword;
        payload.newPassword = newPassword;
      }
      const res = await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok) {
        await refreshUser();
        setCurrentPassword('');
        setNewPassword('');
        showToast('Profile updated successfully.', 'success');
      } else {
        showToast(data.error || 'Update failed.', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || !user) {
    return <div className="py-20 text-center text-sm text-neutral-500">Loading your account...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="grid lg:grid-cols-12 gap-8">
        <aside className="lg:col-span-4 space-y-3">
          <div className="luxury-card p-6 space-y-4">
            <div>
              <p className="text-xs font-montserrat uppercase tracking-wider text-gold">Member Account</p>
              <h1 className="font-playfair text-2xl font-semibold mt-1">{user.name}</h1>
              <p className="text-xs text-neutral-500">{user.email}</p>
            </div>
            <nav className="flex flex-col gap-2 pt-3 border-t border-neutral-200 dark:border-neutral-800 text-sm">
              <Link href="/account/profile" className="flex items-center gap-2.5 py-2 text-gold font-semibold">
                <User className="w-4 h-4" /> My Profile
              </Link>
              <Link href="/account/orders" className="flex items-center gap-2.5 py-2 hover:text-gold">
                <Package className="w-4 h-4" /> My Orders
              </Link>
              <Link href="/account/addresses" className="flex items-center gap-2.5 py-2 hover:text-gold">
                <MapPin className="w-4 h-4" /> My Addresses
              </Link>
              <Link href="/wishlist" className="flex items-center gap-2.5 py-2 hover:text-gold">
                <Heart className="w-4 h-4" /> Wishlist
              </Link>
              {user.role === 'admin' && (
                <Link href="/admin" className="flex items-center gap-2.5 py-2 text-gold hover:underline">
                  <ShieldCheck className="w-4 h-4" /> Open Admin Dashboard
                </Link>
              )}
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  router.push('/');
                }}
                className="flex items-center gap-2.5 py-2 text-left text-red-500 hover:underline mt-2"
              >
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </nav>
          </div>
        </aside>

        <div className="lg:col-span-8">
          <form onSubmit={handleSave} className="luxury-card p-8 space-y-6">
            <h2 className="font-playfair text-2xl">Profile Settings</h2>
            <div className="grid sm:grid-cols-2 gap-4">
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
                <label className="block text-xs font-montserrat uppercase tracking-wider mb-1.5">Phone Number</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 focus:outline-none focus:border-gold"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 space-y-4">
              <h3 className="font-playfair text-lg">Change Password (Optional)</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Current password"
                  className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 focus:outline-none focus:border-gold"
                />
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password (min 8 chars)"
                  className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 focus:outline-none focus:border-gold"
                />
              </div>
            </div>

            <button type="submit" disabled={saving} className="btn-gold">
              {saving ? 'Saving Changes...' : 'Save Profile'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

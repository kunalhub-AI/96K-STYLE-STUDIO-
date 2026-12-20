'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Phone, MapPin, Instagram, Star, ArrowRight, Mail } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { BUSINESS_INFO, buildWhatsAppUrl } from '@/lib/constants';
import { useStore } from './StoreProvider';

export function Footer() {
  const { settings, showToast } = useStore();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const instagramUrl = settings.instagram_url || BUSINESS_INFO.defaultInstagramUrl;
  const phone = settings.phone || BUSINESS_INFO.phone;
  const address = settings.address || BUSINESS_INFO.address.full;

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast(data.message || 'Subscribed successfully.', 'success');
        setEmail('');
      } else {
        showToast(data.error || 'Could not subscribe.', 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-obsidian text-neutral-300 border-t border-gold/25">
      {/* Newsletter Banner */}
      <div className="border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div>
            <p className="font-montserrat text-[11px] tracking-[0.3em] uppercase text-gold mb-2">
              THE PRIVATE CLIENT LIST
            </p>
            <h3 className="font-playfair text-2xl sm:text-3xl text-white">
              Early Access to Seasonal Drops & Private Offers
            </h3>
          </div>
          <form onSubmit={handleSubscribe} className="w-full lg:w-auto flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="sm:w-80 bg-neutral-900 border border-neutral-700 px-4 py-3.5 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-gold"
            />
            <button type="submit" disabled={submitting} className="btn-gold">
              {submitting ? 'Joining...' : 'Subscribe'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Main Footer Columns */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
        {/* Brand */}
        <div className="space-y-5">
          <BrandLogo light />
          <p className="text-sm text-neutral-400 leading-relaxed">
            Luxury men&apos;s fashion destination in Narayangaon, Maharashtra. Curated formalwear, tailored casuals,
            traditional bandhgalas, and timeless essentials crafted for modern gentlemen.
          </p>
          <div className="inline-flex items-center gap-2 px-3.5 py-2 bg-neutral-900 border border-gold/30 text-xs">
            <Star className="w-4 h-4 text-gold fill-gold" />
            <span className="text-white font-semibold">{settings.verified_rating || '4.5'}/5</span>
            <span className="text-neutral-400">Verified Business Rating</span>
          </div>
        </div>

        {/* Collections */}
        <div>
          <h4 className="font-montserrat text-xs tracking-[0.25em] uppercase text-gold mb-5">Collections</h4>
          <ul className="space-y-3 text-sm">
            <li><Link href="/shop" className="hover:text-gold transition-colors">All Products</Link></li>
            <li><Link href="/new-arrivals" className="hover:text-gold transition-colors">New Arrivals</Link></li>
            <li><Link href="/best-sellers" className="hover:text-gold transition-colors">Best Sellers</Link></li>
            <li><Link href="/featured" className="hover:text-gold transition-colors">Featured Collection</Link></li>
            <li><Link href="/categories" className="hover:text-gold transition-colors">All Categories</Link></li>
            <li><Link href="/shop?category=traditional-wear" className="hover:text-gold transition-colors">Traditional Wear</Link></li>
          </ul>
        </div>

        {/* Policies & Care */}
        <div>
          <h4 className="font-montserrat text-xs tracking-[0.25em] uppercase text-gold mb-5">Client Care</h4>
          <ul className="space-y-3 text-sm">
            <li><Link href="/track-order" className="hover:text-gold transition-colors">Track Your Order</Link></li>
            <li><Link href="/faq" className="hover:text-gold transition-colors">FAQ</Link></li>
            <li><Link href="/shipping-policy" className="hover:text-gold transition-colors">Shipping Policy</Link></li>
            <li><Link href="/return-refund-policy" className="hover:text-gold transition-colors">Return &amp; Refund Policy</Link></li>
            <li><Link href="/privacy-policy" className="hover:text-gold transition-colors">Privacy Policy</Link></li>
            <li><Link href="/terms-and-conditions" className="hover:text-gold transition-colors">Terms &amp; Conditions</Link></li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 className="font-montserrat text-xs tracking-[0.25em] uppercase text-gold mb-5">Flagship Studio</h4>
          <ul className="space-y-4 text-sm text-neutral-400">
            <li className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-gold shrink-0 mt-1" />
              <span>{address}</span>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-gold shrink-0" />
              <a href={`tel:+91${phone}`} className="hover:text-gold transition-colors">
                +91 {phone}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-gold shrink-0" />
              <a href={`mailto:${settings.email || BUSINESS_INFO.email}`} className="hover:text-gold transition-colors">
                {settings.email || BUSINESS_INFO.email}
              </a>
            </li>
          </ul>

          <div className="mt-6 flex items-center gap-3">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 border border-neutral-700 hover:border-gold text-xs uppercase tracking-wider inline-flex items-center gap-2 hover:text-gold transition-colors"
            >
              <Instagram className="w-4 h-4" />
              Instagram
            </a>
            <a
              href={buildWhatsAppUrl('Hello 96K STYLE STUDIO, I would like assistance with your collection.')}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 border border-gold/50 text-gold hover:bg-gold hover:text-obsidian text-xs uppercase tracking-wider transition-colors"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-neutral-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <p>© {new Date().getFullYear()} 96K STYLE STUDIO. All Rights Reserved.</p>
          <div className="flex items-center gap-5">
            <Link href="/about" className="hover:text-gold">About Us</Link>
            <Link href="/contact" className="hover:text-gold">Contact</Link>
            <Link href="/admin/login" className="hover:text-gold">Admin Dashboard</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

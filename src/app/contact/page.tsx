'use client';

import React, { useState } from 'react';
import { MapPin, Phone, MessageCircle, Instagram, Clock, Send } from 'lucide-react';
import { BUSINESS_INFO, buildWhatsAppUrl } from '@/lib/constants';
import { useStore } from '@/components/StoreProvider';

export default function ContactPage() {
  const { settings, showToast } = useStore();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const phone = settings.phone || BUSINESS_INFO.phone;
  const whatsapp = settings.whatsapp_number || BUSINESS_INFO.whatsappNumber;
  const address = settings.address || BUSINESS_INFO.address.full;
  const instagramUrl = settings.instagram_url || BUSINESS_INFO.defaultInstagramUrl;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        showToast(data.message || 'Message received!', 'success');
        setForm({ name: '', email: '', phone: '', subject: '', message: '' });
      } else {
        showToast(data.error || 'Could not send message.', 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
      <div className="text-center max-w-2xl mx-auto">
        <p className="font-montserrat text-[11px] tracking-[0.3em] uppercase text-gold mb-2">CLIENT CONCIERGE</p>
        <h1 className="font-playfair text-4xl sm:text-5xl font-semibold">Contact 96K STYLE STUDIO</h1>
        <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400">
          Reach our Narayangaon flagship boutique for styling assistance, bulk wedding orders, or delivery support.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-10">
        {/* Info */}
        <div className="lg:col-span-5 space-y-6">
          <div className="luxury-card p-7 space-y-5">
            <h2 className="font-playfair text-2xl">96K STYLE STUDIO</h2>
            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-gold shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Flagship Address</p>
                  <p className="text-neutral-600 dark:text-neutral-400">{address}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-gold shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Call Now</p>
                  <a href={`tel:+91${phone}`} className="text-gold-dark dark:text-gold hover:underline font-medium">
                    +91 {phone}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-gold shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Store Hours</p>
                  <p className="text-neutral-600 dark:text-neutral-400">
                    {settings.store_hours || 'Mon - Sun: 10:00 AM - 9:30 PM IST'}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 flex flex-wrap gap-3">
              <a href={`tel:+91${phone}`} className="btn-primary">
                <Phone className="w-4 h-4" /> Call Now
              </a>
              <a
                href={buildWhatsAppUrl('Hello 96K STYLE STUDIO, I need customer support.', whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold"
              >
                <MessageCircle className="w-4 h-4" /> WhatsApp
              </a>
              <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="btn-outline">
                <Instagram className="w-4 h-4" /> Instagram
              </a>
            </div>
          </div>

          {/* Google Maps */}
          <div className="luxury-card overflow-hidden">
            <iframe
              title="96K STYLE STUDIO Narayangaon Location"
              src="https://maps.google.com/maps?q=Shinde%20Market%20Narayangaon%20Bajar%20Peth%20Road%20Maharashtra%20410504&t=&z=15&ie=UTF8&iwloc=&output=embed"
              className="w-full h-64 border-0"
              loading="lazy"
            />
            <div className="p-4 flex justify-between items-center text-xs">
              <span className="text-neutral-500">Narayangaon, Maharashtra 410504</span>
              <a href={BUSINESS_INFO.mapsUrl} target="_blank" rel="noopener noreferrer" className="text-gold font-semibold hover:underline">
                Open in Google Maps →
              </a>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7">
          <form onSubmit={handleSubmit} className="luxury-card p-8 space-y-5">
            <h2 className="font-playfair text-2xl">Send an Enquiry</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <input
                required
                placeholder="Your Full Name *"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="px-4 py-3 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 focus:outline-none focus:border-gold"
              />
              <input
                type="email"
                required
                placeholder="Email Address *"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="px-4 py-3 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 focus:outline-none focus:border-gold"
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <input
                placeholder="Mobile Number"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="px-4 py-3 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 focus:outline-none focus:border-gold"
              />
              <input
                required
                placeholder="Subject *"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="px-4 py-3 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 focus:outline-none focus:border-gold"
              />
            </div>
            <textarea
              required
              rows={5}
              placeholder="Tell us how we can assist you..."
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full px-4 py-3 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 focus:outline-none focus:border-gold"
            />
            <button type="submit" disabled={submitting} className="btn-gold">
              <Send className="w-4 h-4" />
              {submitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

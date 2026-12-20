'use client';

import React from 'react';
import { Phone, MessageCircle } from 'lucide-react';
import { BUSINESS_INFO, buildWhatsAppUrl } from '@/lib/constants';
import { useStore } from './StoreProvider';

export function FloatingActions() {
  const { settings } = useStore();
  const whatsappNumber = settings.whatsapp_number || BUSINESS_INFO.whatsappNumber;
  const phone = settings.phone || BUSINESS_INFO.phone;

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col gap-3">
      <a
        href={`tel:+91${phone}`}
        aria-label="Call 96K STYLE STUDIO"
        title={`Call +91 ${phone}`}
        className="w-12 h-12 rounded-full bg-obsidian text-gold border border-gold/60 shadow-xl flex items-center justify-center hover:scale-110 hover:bg-gold hover:text-obsidian transition-all duration-300"
      >
        <Phone className="w-5 h-5" />
      </a>
      <a
        href={buildWhatsAppUrl(
          'Hello 96K STYLE STUDIO, I would like to enquire about your men’s fashion collection.',
          whatsappNumber
        )}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp with 96K STYLE STUDIO"
        title="WhatsApp Enquiry"
        className="w-14 h-14 rounded-full bg-[#25D366] text-white shadow-2xl shadow-[#25D366]/30 flex items-center justify-center hover:scale-110 transition-transform duration-300 animate-float"
      >
        <MessageCircle className="w-7 h-7" />
      </a>
    </div>
  );
}

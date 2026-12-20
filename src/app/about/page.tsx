import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { Star, MapPin, Phone, Award } from 'lucide-react';
import { BUSINESS_INFO } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'About Us',
  description: 'Discover the heritage, craftsmanship, and Narayangaon flagship boutique of 96K STYLE STUDIO.',
};

export default function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
      <div className="grid lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <p className="font-montserrat text-[11px] tracking-[0.3em] uppercase text-gold">OUR STORY</p>
          <h1 className="font-playfair text-4xl sm:text-5xl font-semibold leading-tight">
            Redefining Men&apos;s Luxury Fashion in Maharashtra
          </h1>
          <p className="text-neutral-600 dark:text-neutral-300 leading-relaxed">
            <strong>96K STYLE STUDIO</strong> was established with a singular vision: to bring international-grade
            menswear tailoring, refined fabrics, and elevated styling to modern gentlemen both online and at our
            flagship boutique in Narayangaon.
          </p>
          <p className="text-neutral-600 dark:text-neutral-300 leading-relaxed">
            From crisp Egyptian cotton formal shirts and Italian-inspired knit polos to royal Indian bandhgalas and
            structured outerwear, every piece in our collection is curated for silhouette precision and lasting comfort.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <div className="luxury-card px-5 py-3 flex items-center gap-2 text-sm">
              <Star className="w-4 h-4 text-gold fill-gold" />
              <strong>4.5/5</strong> Verified Business Rating
            </div>
            <div className="luxury-card px-5 py-3 flex items-center gap-2 text-sm">
              <Award className="w-4 h-4 text-gold" />
              12 Curated Menswear Departments
            </div>
          </div>
        </div>
        <div className="overflow-hidden border border-gold/30 shadow-2xl">
          <img
            src="/images/store-interior.jpg"
            alt="96K STYLE STUDIO Boutique Interior"
            className="w-full h-[440px] object-cover"
          />
        </div>
      </div>

      {/* Studio Visuals & Atelier Highlights */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="luxury-card overflow-hidden">
          <img src="/images/men-suits.jpg" alt="96K Style Studio Men's Tailoring" className="w-full h-72 object-cover" />
          <div className="p-6">
            <h2 className="font-playfair text-2xl mb-2">Material &amp; Silhouette Curation</h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              Every fabric weight, weave, and palette is evaluated for breathability in Indian climates while
              retaining sharp international drape.
            </p>
          </div>
        </div>
        <div className="luxury-card overflow-hidden">
          <img src="/images/women-sarees.jpg" alt="96K Style Studio Women's Heritage Craft" className="w-full h-72 object-cover" />
          <div className="p-6">
            <h2 className="font-playfair text-2xl mb-2">Responsible Craftsmanship</h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              We partner with trusted textile houses and master tailors to deliver enduring wardrobe investments.
            </p>
          </div>
        </div>
      </div>

      {/* Visit Flagship */}
      <div className="bg-obsidian text-white p-8 sm:p-12 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 border border-gold/30">
        <div className="space-y-3">
          <p className="font-montserrat text-[11px] tracking-[0.3em] uppercase text-gold">FLAGSHIP SHOWROOM</p>
          <h2 className="font-playfair text-3xl">Visit 96K STYLE STUDIO</h2>
          <p className="text-sm text-neutral-300 flex items-start gap-2">
            <MapPin className="w-4 h-4 text-gold shrink-0 mt-1" />
            {BUSINESS_INFO.address.full}
          </p>
          <p className="text-sm text-neutral-300 flex items-center gap-2">
            <Phone className="w-4 h-4 text-gold shrink-0" />
            <a href={BUSINESS_INFO.callHref} className="hover:text-gold">
              {BUSINESS_INFO.phoneDisplay}
            </a>
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/shop" className="btn-gold">Explore Collection</Link>
          <Link href="/contact" className="btn-luxury border border-white/40 text-white hover:border-gold hover:text-gold">
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}

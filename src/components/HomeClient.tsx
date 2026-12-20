'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Star,
  ShieldCheck,
  Truck,
  Sparkles,
  Award,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Instagram,
  MapPin,
  Phone,
} from 'lucide-react';
import type { Category, Product, ReviewRecord } from '@/lib/types';
import { ProductCard } from './ProductCard';
import { BUSINESS_INFO, buildWhatsAppUrl } from '@/lib/constants';
import { useStore } from './StoreProvider';

interface Props {
  categories: Category[];
  newArrivals: Product[];
  bestSellers: Product[];
  featured: Product[];
  approvedReviews: ReviewRecord[];
}

export function HomeClient({ categories, newArrivals, bestSellers, featured, approvedReviews }: Props) {
  const { settings } = useStore();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(true);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play().catch(() => {});
      setPlaying(true);
    } else {
      videoRef.current.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    setMuted(videoRef.current.muted);
  };

  const instagramUrl = settings.instagram_url || BUSINESS_INFO.defaultInstagramUrl;

  return (
    <div className="overflow-x-hidden">
      {/* 1. LUXURY HERO BANNER */}
      <section className="relative min-h-[82vh] flex items-center bg-obsidian text-white overflow-hidden">
        <img
          src="/images/store-interior.jpg"
          alt="96K STYLE STUDIO — Luxury Men's & Women's Fashion Boutique"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-55 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/80 to-transparent" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 w-full">
          <div className="max-w-2xl animate-fade-in-up">
            <p className="font-montserrat text-xs tracking-[0.35em] uppercase text-gold mb-4 flex items-center gap-3">
              <span className="w-8 h-[1px] bg-gold inline-block" />
              NARAYANGAON FLAGSHIP &amp; ONLINE ATELIER
            </p>
            <h1 className="font-playfair text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.06] tracking-tight">
              ELEVATE YOUR <span className="gold-gradient-text">STYLE.</span>
            </h1>
            <p className="mt-6 text-base sm:text-lg text-neutral-200 font-light max-w-xl leading-relaxed">
              Discover Your Perfect Look at <strong className="text-white font-semibold">96K STYLE STUDIO</strong>.
              Precision tailoring, luxurious fabrics, and signature menswear curated for every occasion.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <Link href="/shop" className="btn-gold">
                Shop Now
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/categories"
                className="btn-luxury border border-white/40 text-white hover:border-gold hover:text-gold"
              >
                Explore Collections
              </Link>
            </div>

            <div className="mt-12 pt-8 border-t border-white/15 flex flex-wrap items-center gap-8 text-xs font-montserrat tracking-wider uppercase text-neutral-300">
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-gold fill-gold" />
                <span className="text-white font-semibold">{settings.verified_rating || '4.5'}/5</span> Verified Rating
              </div>
              <div>Pan-India Delivery</div>
              <div>Authentic Menswear Craft</div>
            </div>
          </div>
        </div>
      </section>

      {/* 1.5 TWO MAIN LUXURY DEPARTMENTS: MEN'S & WOMEN'S */}
      <section className="py-16 bg-[#F5F5F5] dark:bg-[#141414] border-b border-neutral-200 dark:border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="font-montserrat font-bold text-[11px] tracking-[0.3em] uppercase text-gold mb-2">
              TWO SIGNATURE DEPARTMENTS
            </p>
            <h2 className="font-playfair text-3xl sm:text-4xl font-semibold">
              Shop Men&apos;s &amp; Women&apos;s Collections
            </h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <Link
              href="/men"
              className="group relative min-h-[360px] overflow-hidden bg-obsidian text-white flex items-end p-8 border border-gold/25"
            >
              <img
                src="/images/men-suits.jpg"
                alt="Men's Collection — 96K STYLE STUDIO"
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover opacity-65 group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/45 to-transparent" />
              <div className="relative z-10 space-y-2">
                <p className="font-montserrat font-bold text-[10px] tracking-[0.3em] uppercase text-gold">
                  20 CATEGORIES • 200+ SUBCATEGORIES
                </p>
                <h3 className="font-playfair text-3xl sm:text-4xl font-semibold">MEN&apos;S COLLECTION</h3>
                <p className="text-xs sm:text-sm text-neutral-200 max-w-md">
                  Shirts, T-Shirts, Suits &amp; Blazers, Sherwanis, Jeans, Footwear, Watches &amp; More.
                </p>
                <span className="inline-flex items-center gap-2 pt-2 font-montserrat font-bold text-xs uppercase tracking-widest text-gold">
                  Explore Men&apos;s <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </Link>

            <Link
              href="/women"
              className="group relative min-h-[360px] overflow-hidden bg-obsidian text-white flex items-end p-8 border border-gold/25"
            >
              <img
                src="/images/women-sarees.jpg"
                alt="Women's & Girls' Collection — 96K STYLE STUDIO"
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover opacity-70 group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/45 to-transparent" />
              <div className="relative z-10 space-y-2">
                <p className="font-montserrat font-bold text-[10px] tracking-[0.3em] uppercase text-gold">
                  20 CATEGORIES • 210+ SUBCATEGORIES
                </p>
                <h3 className="font-playfair text-3xl sm:text-4xl font-semibold">WOMEN&apos;S &amp; GIRLS&apos;</h3>
                <p className="text-xs sm:text-sm text-neutral-200 max-w-md">
                  Banarasi &amp; Paithani Sarees, Salwar Suits, Kurtis, Lehengas, Western Dresses, Gowns &amp; More.
                </p>
                <span className="inline-flex items-center gap-2 pt-2 font-montserrat font-bold text-xs uppercase tracking-widest text-gold">
                  Explore Women&apos;s <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. FASHION CATEGORIES */}
      <section className="py-20 bg-white dark:bg-obsidian">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="font-montserrat text-[11px] tracking-[0.3em] uppercase text-gold mb-2">
                CURATED WARDROBE
              </p>
              <h2 className="font-playfair text-3xl sm:text-4xl font-semibold">Featured Fashion Categories</h2>
            </div>
            <Link
              href="/categories"
              className="font-montserrat text-xs tracking-[0.2em] uppercase text-obsidian dark:text-gold hover:text-gold inline-flex items-center gap-2"
            >
              View All {categories.length} Categories <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.slice(0, 12).map((cat) => (
              <Link
                key={cat.id}
                href={
                  cat.slug === 'new-arrivals'
                    ? '/new-arrivals'
                    : cat.slug === 'best-sellers'
                    ? '/best-sellers'
                    : `/shop?category=${cat.slug}`
                }
                className="group relative aspect-[3/4] overflow-hidden bg-obsidian"
              >
                <img
                  src={cat.image_url || '/images/cat-shirts.jpg'}
                  alt={cat.name}
                  loading="lazy"
                  className="w-full h-full object-cover opacity-80 group-hover:scale-110 group-hover:opacity-65 transition-all duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/20 to-transparent" />
                <div className="absolute inset-x-3 bottom-4">
                  <p className="font-playfair text-white text-base font-medium group-hover:text-gold transition-colors">
                    {cat.name}
                  </p>
                  <span className="font-montserrat text-[10px] tracking-[0.2em] uppercase text-beige">
                    Explore →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. NEW ARRIVALS */}
      <section className="py-20 bg-softgrey dark:bg-[#141414]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="font-montserrat text-[11px] tracking-[0.3em] uppercase text-gold mb-2">
                SEASONAL DROP
              </p>
              <h2 className="font-playfair text-3xl sm:text-4xl font-semibold">New Arrivals</h2>
            </div>
            <Link
              href="/new-arrivals"
              className="font-montserrat text-xs tracking-[0.2em] uppercase hover:text-gold inline-flex items-center gap-2"
            >
              Shop New Arrivals <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newArrivals.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. UPLOADED FASHION VIDEO SHOWCASE & ATELIER STUDIO */}
      <section className="py-24 bg-obsidian text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-6">
              <p className="font-montserrat text-[11px] tracking-[0.3em] uppercase text-gold">
                STUDIO FILM &amp; DESIGN ATELIER
              </p>
              <h2 className="font-playfair text-3xl sm:text-4xl lg:text-5xl leading-tight">
                Crafted Silhouettes. <span className="gold-gradient-text">Modern Precision.</span>
              </h2>
              <p className="text-neutral-300 text-sm sm:text-base leading-relaxed">
                Explore our fabric palette, tailoring standards, and fashion showcase film. Every garment at 96K
                STYLE STUDIO is selected for drape, durability, and understated presence.
              </p>
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="overflow-hidden border border-white/10">
                  <img
                    src="/images/men-suits.jpg"
                    alt="96K Style Studio Tailoring Craft"
                    loading="lazy"
                    className="w-full h-32 object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="overflow-hidden border border-white/10">
                  <img
                    src="/images/women-western-dresses.jpg"
                    alt="96K Style Studio Luxury Women's Craft"
                    loading="lazy"
                    className="w-full h-32 object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </div>
              <div className="pt-2 flex gap-3">
                <Link href="/featured" className="btn-gold">
                  Explore Featured Edit
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="relative overflow-hidden border border-gold/30 shadow-2xl bg-black aspect-video">
                <video
                  ref={videoRef}
                  src="/media/studio-showcase.mp4"
                  autoPlay
                  loop
                  muted={muted}
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-4 right-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={playing ? 'Pause video' : 'Play video'}
                    className="w-10 h-10 bg-obsidian/85 border border-gold/50 text-gold flex items-center justify-center hover:bg-gold hover:text-obsidian transition-colors"
                  >
                    {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={muted ? 'Unmute video' : 'Mute video'}
                    className="w-10 h-10 bg-obsidian/85 border border-gold/50 text-gold flex items-center justify-center hover:bg-gold hover:text-obsidian transition-colors"
                  >
                    {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <p className="mt-3 text-[11px] font-montserrat uppercase tracking-widest text-neutral-400">
                Muted by default for your comfort — click audio control to unmute.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. BEST SELLERS */}
      <section className="py-20 bg-white dark:bg-obsidian">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="font-montserrat text-[11px] tracking-[0.3em] uppercase text-gold mb-2">
                MOST COVETED
              </p>
              <h2 className="font-playfair text-3xl sm:text-4xl font-semibold">Best Selling Products</h2>
            </div>
            <Link
              href="/best-sellers"
              className="font-montserrat text-xs tracking-[0.2em] uppercase hover:text-gold inline-flex items-center gap-2"
            >
              View All Best Sellers <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bestSellers.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 6. PROMOTIONAL BANNERS */}
      <section className="py-12 bg-softgrey dark:bg-[#141414]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-6">
          <div className="relative overflow-hidden min-h-[320px] flex items-end p-8 bg-obsidian text-white group">
            <img
              src="/images/cat-traditional.jpg"
              alt="Royal Traditional Wear"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover opacity-55 group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/40 to-transparent" />
            <div className="relative z-10">
              <p className="font-montserrat text-[10px] tracking-[0.3em] uppercase text-gold mb-2">
                WEDDING &amp; FESTIVE EDIT
              </p>
              <h3 className="font-playfair text-3xl mb-3">Royal Traditional Wear</h3>
              <p className="text-sm text-neutral-300 mb-5 max-w-sm">
                Use code <strong className="text-gold">FESTIVE15</strong> for 15% off on ethnic &amp; formalwear.
              </p>
              <Link href="/shop?category=traditional-wear" className="btn-gold">
                Shop Traditional
              </Link>
            </div>
          </div>

          <div className="relative overflow-hidden min-h-[320px] flex items-end p-8 bg-obsidian text-white group">
            <img
              src="/images/cat-outerwear.jpg"
              alt="Structured Outerwear & Blazers"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover opacity-55 group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/40 to-transparent" />
            <div className="relative z-10">
              <p className="font-montserrat text-[10px] tracking-[0.3em] uppercase text-gold mb-2">
                SIGNATURE TAILORING
              </p>
              <h3 className="font-playfair text-3xl mb-3">Blazers &amp; Jackets</h3>
              <p className="text-sm text-neutral-300 mb-5 max-w-sm">
                Use code <strong className="text-gold">WELCOME10</strong> on your first studio order.
              </p>
              <Link href="/shop?category=jackets" className="btn-gold">
                Shop Outerwear
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FEATURED COLLECTIONS */}
      <section className="py-20 bg-white dark:bg-obsidian">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="font-montserrat text-[11px] tracking-[0.3em] uppercase text-gold mb-2">
              STUDIO SIGNATURES
            </p>
            <h2 className="font-playfair text-3xl sm:text-4xl font-semibold">Featured Collections</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 8. WHY CHOOSE US */}
      <section className="py-20 bg-softgrey dark:bg-[#141414] border-y border-neutral-200/70 dark:border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="font-montserrat text-[11px] tracking-[0.3em] uppercase text-gold mb-2">
              THE 96K STANDARD
            </p>
            <h2 className="font-playfair text-3xl sm:text-4xl font-semibold">Why Choose 96K STYLE STUDIO</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Sparkles,
                title: 'Curated Luxury Fabrics',
                desc: 'Egyptian cotton, European linen, Supima interlock, and fine wool blends.',
              },
              {
                icon: ShieldCheck,
                title: 'Verified Secure Checkout',
                desc: 'Server-verified Razorpay gateway, official merchant UPI, and Cash on Delivery.',
              },
              {
                icon: Truck,
                title: 'Express Dispatch',
                desc: 'Complimentary shipping above ₹2,999 with real-time order tracking.',
              },
              {
                icon: Award,
                title: '4.5/5 Verified Business',
                desc: 'Trusted Narayangaon menswear studio with dedicated WhatsApp styling support.',
              },
            ].map((item) => (
              <div key={item.title} className="luxury-card p-7 text-center">
                <div className="w-12 h-12 mx-auto mb-5 bg-obsidian text-gold flex items-center justify-center">
                  <item.icon className="w-5 h-5" />
                </div>
                <h3 className="font-playfair text-lg font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. VERIFIED RATING & AUTHENTIC CUSTOMER REVIEWS */}
      <section className="py-20 bg-white dark:bg-obsidian">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="luxury-card p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div>
              <p className="font-montserrat text-[11px] tracking-[0.3em] uppercase text-gold mb-2">
                VERIFIED BUSINESS REPUTATION
              </p>
              <h2 className="font-playfair text-3xl sm:text-4xl font-semibold">
                Rated {settings.verified_rating || '4.5'} / 5.0
              </h2>
              <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400 max-w-xl">
                96K STYLE STUDIO displays only our verified business rating and genuine moderated customer reviews —
                never fabricated testimonials.
              </p>
            </div>
            <div className="flex flex-col items-start lg:items-end gap-3">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={`w-6 h-6 ${n <= 4 ? 'text-gold fill-gold' : 'text-gold fill-gold/50'}`}
                  />
                ))}
              </div>
              <Link href="/shop" className="btn-outline">
                Shop &amp; Leave a Verified Review
              </Link>
            </div>
          </div>

          {approvedReviews.length > 0 && (
            <div className="mt-8 grid md:grid-cols-3 gap-6">
              {approvedReviews.slice(0, 3).map((r) => (
                <div key={r.id} className="luxury-card p-6">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex gap-1">
                      {Array.from({ length: r.rating }).map((_, idx) => (
                        <Star key={idx} className="w-4 h-4 text-gold fill-gold" />
                      ))}
                    </div>
                    {r.is_verified_purchase && (
                      <span className="text-[10px] font-montserrat uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                        Verified Purchase
                      </span>
                    )}
                  </div>
                  {r.title && <h4 className="font-playfair text-base font-semibold mb-1">{r.title}</h4>}
                  <p className="text-sm text-neutral-600 dark:text-neutral-400">{r.comment}</p>
                  <p className="mt-4 text-xs font-montserrat uppercase tracking-wider text-neutral-500">
                    — {r.author_name}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 10. FLAGSHIP STORE INTERIOR & INSTAGRAM GALLERY */}
      <section className="py-20 bg-softgrey dark:bg-[#141414]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-10 items-center">
          <div className="overflow-hidden border border-gold/30 shadow-xl">
            <img
              src="/images/store-interior.jpg"
              alt="96K STYLE STUDIO Flagship Boutique Interior"
              loading="lazy"
              className="w-full h-[380px] object-cover hover:scale-105 transition-transform duration-700"
            />
          </div>
          <div className="space-y-5">
            <p className="font-montserrat text-[11px] tracking-[0.3em] uppercase text-gold">
              VISIT OUR FLAGSHIP STUDIO
            </p>
            <h2 className="font-playfair text-3xl sm:text-4xl font-semibold">
              Experience 96K STYLE STUDIO in Person
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
              Visit our Narayangaon showroom for personalized styling, bespoke fit assistance, and exclusive in-store
              collections.
            </p>
            <div className="space-y-2.5 text-sm">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-gold shrink-0 mt-1" />
                <span>{settings.address || BUSINESS_INFO.address.full}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-gold shrink-0" />
                <a href={`tel:+91${settings.phone || BUSINESS_INFO.phone}`} className="hover:text-gold font-medium">
                  +91 {settings.phone || BUSINESS_INFO.phone}
                </a>
              </p>
            </div>
            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href={BUSINESS_INFO.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                Get Directions
              </a>
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline"
              >
                <Instagram className="w-4 h-4" />
                Follow on Instagram
              </a>
              <a
                href={buildWhatsAppUrl('Hello 96K STYLE STUDIO, I would like to book a styling visit.')}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline"
              >
                WhatsApp Concierge
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

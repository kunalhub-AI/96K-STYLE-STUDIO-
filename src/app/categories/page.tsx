import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { listCategories } from '@/lib/products';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "Men's & Women's Fashion Categories",
  description: 'Browse all 40 Men’s, Women’s & Girls’ clothing categories and subcategories at 96K STYLE STUDIO.',
};

export default function CategoriesPage() {
  const menCategories = listCategories('men');
  const womenCategories = listCategories('women');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
      <div className="text-center max-w-2xl mx-auto">
        <p className="font-montserrat font-bold text-[11px] tracking-[0.3em] uppercase text-gold mb-2">
          COMPLETE CATALOGUE DIRECTORY
        </p>
        <h1 className="font-playfair text-4xl sm:text-5xl font-semibold">Men&apos;s &amp; Women&apos;s Departments</h1>
        <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400">
          40 luxury categories and over 400 subcategories tailored for every occasion.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/men" className="btn-primary">Men&apos;s Collection (20)</Link>
          <Link href="/women" className="btn-gold">Women&apos;s &amp; Girls&apos; Collection (20)</Link>
        </div>
      </div>

      {/* MEN'S */}
      <section className="space-y-6">
        <div className="flex items-end justify-between border-b border-neutral-200 dark:border-neutral-800 pb-4">
          <h2 className="font-playfair text-3xl font-semibold">1. Men&apos;s Collection ({menCategories.length})</h2>
          <Link href="/men" className="text-xs font-montserrat font-bold uppercase tracking-wider text-gold hover:underline">
            Open Men&apos;s Hub →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {menCategories.map((cat) => (
            <div key={cat.id} className="luxury-card overflow-hidden flex flex-col">
              <Link href={`/shop?department=men&category=${cat.slug}`} className="group relative aspect-[4/3] bg-obsidian block overflow-hidden">
                <img src={cat.image_url || '/images/cat-shirts.jpg'} alt={cat.name} loading="lazy" className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/25 to-transparent" />
                <h3 className="absolute bottom-3 left-4 right-4 font-montserrat font-bold text-xs uppercase tracking-wider text-white group-hover:text-gold">
                  {cat.name}
                </h3>
              </Link>
              <div className="p-3.5 flex flex-wrap gap-1">
                {(cat.subcategories || []).slice(0, 6).map((s) => (
                  <Link
                    key={s.id}
                    href={`/shop?department=men&category=${cat.slug}&subcategory=${s.slug}`}
                    className="text-[10px] px-2 py-0.5 bg-[#F5F5F5] dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-gold hover:text-gold"
                  >
                    {s.name}
                  </Link>
                ))}
                {(cat.subcategories?.length || 0) > 6 && (
                  <Link href={`/shop?department=men&category=${cat.slug}`} className="text-[10px] px-2 py-0.5 text-gold font-semibold inline-flex items-center gap-0.5">
                    +{(cat.subcategories?.length || 0) - 6} more <ArrowRight className="w-2.5 h-2.5" />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* WOMEN'S */}
      <section className="space-y-6">
        <div className="flex items-end justify-between border-b border-neutral-200 dark:border-neutral-800 pb-4">
          <h2 className="font-playfair text-3xl font-semibold">2. Women&apos;s &amp; Girls&apos; Collection ({womenCategories.length})</h2>
          <Link href="/women" className="text-xs font-montserrat font-bold uppercase tracking-wider text-gold hover:underline">
            Open Women&apos;s Hub →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {womenCategories.map((cat) => (
            <div key={cat.id} className="luxury-card overflow-hidden flex flex-col">
              <Link href={`/shop?department=women&category=${cat.slug}`} className="group relative aspect-[4/3] bg-obsidian block overflow-hidden">
                <img src={cat.image_url || '/images/women-sarees.jpg'} alt={cat.name} loading="lazy" className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/25 to-transparent" />
                <h3 className="absolute bottom-3 left-4 right-4 font-montserrat font-bold text-xs uppercase tracking-wider text-white group-hover:text-gold">
                  {cat.name}
                </h3>
              </Link>
              <div className="p-3.5 flex flex-wrap gap-1">
                {(cat.subcategories || []).slice(0, 6).map((s) => (
                  <Link
                    key={s.id}
                    href={`/shop?department=women&category=${cat.slug}&subcategory=${s.slug}`}
                    className="text-[10px] px-2 py-0.5 bg-[#F5F5F5] dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-gold hover:text-gold"
                  >
                    {s.name}
                  </Link>
                ))}
                {(cat.subcategories?.length || 0) > 6 && (
                  <Link href={`/shop?department=women&category=${cat.slug}`} className="text-[10px] px-2 py-0.5 text-gold font-semibold inline-flex items-center gap-0.5">
                    +{(cat.subcategories?.length || 0) - 6} more <ArrowRight className="w-2.5 h-2.5" />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

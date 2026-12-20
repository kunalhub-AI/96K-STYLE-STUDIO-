import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Category, Product } from '@/lib/types';
import { ProductCard } from './ProductCard';

interface Props {
  department: 'men' | 'women';
  title: string;
  eyebrow: string;
  subtitle: string;
  heroImage: string;
  categories: Category[];
  products: Product[];
}

export function DepartmentShowcase({
  department,
  title,
  eyebrow,
  subtitle,
  heroImage,
  categories,
  products,
}: Props) {
  return (
    <div>
      {/* Department Hero */}
      <section className="relative min-h-[46vh] flex items-center bg-obsidian text-white overflow-hidden">
        <img
          src={heroImage}
          alt={title}
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/80 to-transparent" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
          <p className="font-montserrat text-xs tracking-[0.35em] uppercase text-gold mb-3">{eyebrow}</p>
          <h1 className="font-playfair text-4xl sm:text-6xl font-bold max-w-2xl leading-tight">{title}</h1>
          <p className="mt-4 text-sm sm:text-base text-neutral-200 max-w-xl leading-relaxed">{subtitle}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={`/shop?department=${department}`} className="btn-gold">
              Shop All {department === 'men' ? "Men's" : "Women's & Girls'"} ({products.length}+ Styles)
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href={department === 'men' ? '/women' : '/men'}
              className="btn-luxury border border-white/40 text-white hover:border-gold hover:text-gold"
            >
              Switch to {department === 'men' ? "Women's & Girls'" : "Men's"} Collection
            </Link>
          </div>
        </div>
      </section>

      {/* All 20 Categories + Subcategories Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="font-montserrat font-bold text-[11px] tracking-[0.28em] uppercase text-gold mb-2">
              {categories.length} CURATED CATEGORIES
            </p>
            <h2 className="font-playfair text-3xl sm:text-4xl font-semibold">
              Explore {department === 'men' ? "Men's" : "Women's & Girls'"} Categories &amp; Subcategories
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <div key={cat.id} className="luxury-card flex flex-col overflow-hidden">
              <Link
                href={`/shop?department=${department}&category=${cat.slug}`}
                className="group relative aspect-[4/3] overflow-hidden bg-obsidian block"
              >
                <img
                  src={cat.image_url || heroImage}
                  alt={cat.name}
                  loading="lazy"
                  className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/30 to-transparent" />
                <div className="absolute inset-x-4 bottom-3">
                  <h3 className="font-montserrat font-bold text-sm uppercase tracking-wider text-white group-hover:text-gold transition-colors">
                    {cat.name}
                  </h3>
                </div>
              </Link>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {(cat.subcategories || []).map((sub) => (
                    <Link
                      key={sub.id}
                      href={`/shop?department=${department}&category=${cat.slug}&subcategory=${sub.slug}`}
                      className="text-[10px] font-poppins px-2 py-1 bg-[#F5F5F5] dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-gold hover:text-gold transition-colors"
                    >
                      {sub.name}
                    </Link>
                  ))}
                </div>
                <Link
                  href={`/shop?department=${department}&category=${cat.slug}`}
                  className="text-[11px] font-montserrat font-bold uppercase tracking-wider text-gold-dark dark:text-gold hover:underline inline-flex items-center gap-1 pt-2 border-t border-neutral-100 dark:border-neutral-800"
                >
                  Shop {cat.name} <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3D Product Showcase Grid */}
      <section className="bg-[#F5F5F5] dark:bg-[#141414] py-16 border-t border-neutral-200 dark:border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="font-montserrat font-bold text-[11px] tracking-[0.28em] uppercase text-gold mb-2">
                3D PRODUCT SHOWCASE
              </p>
              <h2 className="font-playfair text-3xl sm:text-4xl font-semibold">
                Featured {department === 'men' ? "Men's" : "Women's & Girls'"} Styles
              </h2>
            </div>
            <Link
              href={`/shop?department=${department}`}
              className="font-montserrat text-xs font-bold uppercase tracking-widest hover:text-gold inline-flex items-center gap-2"
            >
              Filter &amp; View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

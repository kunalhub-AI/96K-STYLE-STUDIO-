'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import { useStore } from '@/components/StoreProvider';
import { ProductCard } from '@/components/ProductCard';
import type { Product } from '@/lib/types';

export default function WishlistPage() {
  const { wishlistIds } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/products')
      .then((r) => (r.ok ? r.json() : { products: [] }))
      .then((data) => {
        const all: Product[] = data.products || [];
        setProducts(all.filter((p) => wishlistIds.includes(p.id)));
      })
      .finally(() => setLoading(false));
  }, [wishlistIds]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="border-b border-neutral-200 dark:border-neutral-800 pb-6 mb-10">
        <p className="font-montserrat text-[11px] tracking-[0.3em] uppercase text-gold mb-2">SAVED FOR LATER</p>
        <h1 className="font-playfair text-4xl font-semibold">My Wishlist ({products.length})</h1>
      </div>

      {loading ? (
        <p className="text-sm text-neutral-500">Loading your wishlist...</p>
      ) : products.length === 0 ? (
        <div className="luxury-card p-16 text-center">
          <Heart className="w-10 h-10 text-gold mx-auto mb-4" />
          <h2 className="font-playfair text-2xl mb-2">Your wishlist is empty</h2>
          <p className="text-sm text-neutral-500 mb-6">
            Save your favorite tailored shirts, blazers, and traditional wear to revisit anytime.
          </p>
          <Link href="/shop" className="btn-primary">
            Explore Collection
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

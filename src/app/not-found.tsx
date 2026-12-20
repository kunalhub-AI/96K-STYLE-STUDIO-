import React from 'react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-[65vh] flex items-center justify-center px-4 py-20 text-center">
      <div className="max-w-lg space-y-6">
        <p className="font-montserrat text-xs tracking-[0.35em] uppercase text-gold">ERROR 404</p>
        <h1 className="font-playfair text-5xl sm:text-6xl font-bold">Page Not Found</h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          The page or garment you are looking for may have moved or sold out. Explore our latest curated collections at
          96K STYLE STUDIO.
        </p>
        <div className="flex flex-wrap justify-center gap-4 pt-2">
          <Link href="/" className="btn-gold">Return Home</Link>
          <Link href="/shop" className="btn-outline">Browse Shop</Link>
        </div>
      </div>
    </div>
  );
}

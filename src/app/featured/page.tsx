import React from 'react';
import type { Metadata } from 'next';
import { listCategories, queryProducts } from '@/lib/products';
import { ShopCatalogClient } from '@/components/ShopCatalogClient';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Featured Collection' };

export default function FeaturedPage() {
  return (
    <ShopCatalogClient
      title="Featured Collection"
      subtitle="Signature menswear pieces handpicked by our head stylists at 96K STYLE STUDIO."
      initialProducts={queryProducts({ featured: true })}
      categories={listCategories()}
      lockedFilter="featured"
    />
  );
}

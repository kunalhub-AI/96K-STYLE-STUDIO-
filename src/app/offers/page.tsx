import React from 'react';
import type { Metadata } from 'next';
import { listCategories, queryProducts } from '@/lib/products';
import { ShopCatalogClient } from '@/components/ShopCatalogClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Offers & Discounts',
  description: 'Explore exclusive offers and discounted fashion pieces at 96K STYLE STUDIO.',
};

export default function OffersPage() {
  return (
    <ShopCatalogClient
      title="Offers & Discounts"
      subtitle="Curated luxury menswear and womenswear with exclusive seasonal savings."
      initialProducts={queryProducts({ minDiscount: 10 })}
      categories={listCategories()}
    />
  );
}

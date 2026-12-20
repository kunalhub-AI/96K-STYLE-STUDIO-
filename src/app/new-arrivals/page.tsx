import React from 'react';
import type { Metadata } from 'next';
import { listCategories, queryProducts } from '@/lib/products';
import { ShopCatalogClient } from '@/components/ShopCatalogClient';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'New Arrivals' };

export default function NewArrivalsPage() {
  return (
    <ShopCatalogClient
      title="New Arrivals"
      subtitle="Freshly tailored seasonal releases from the 96K STYLE STUDIO atelier."
      initialProducts={queryProducts({ newArrivals: true })}
      categories={listCategories()}
      lockedFilter="newArrivals"
    />
  );
}

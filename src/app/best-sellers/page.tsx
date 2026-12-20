import React from 'react';
import type { Metadata } from 'next';
import { listCategories, queryProducts } from '@/lib/products';
import { ShopCatalogClient } from '@/components/ShopCatalogClient';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Best Sellers' };

export default function BestSellersPage() {
  return (
    <ShopCatalogClient
      title="Best Sellers"
      subtitle="Our most-requested shirts, polos, trousers, jackets, and royal ethnicwear."
      initialProducts={queryProducts({ bestSellers: true })}
      categories={listCategories()}
      lockedFilter="bestSellers"
    />
  );
}

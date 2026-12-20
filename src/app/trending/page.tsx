import React from 'react';
import type { Metadata } from 'next';
import { listCategories, queryProducts } from '@/lib/products';
import { ShopCatalogClient } from '@/components/ShopCatalogClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Trending Products',
  description: 'Discover the most popular and trending fashion pieces at 96K STYLE STUDIO.',
};

export default function TrendingPage() {
  return (
    <ShopCatalogClient
      title="Trending Products"
      subtitle="Most-viewed and top-requested Men's and Women's fashion pieces right now."
      initialProducts={queryProducts({ sort: 'popular' })}
      categories={listCategories()}
    />
  );
}

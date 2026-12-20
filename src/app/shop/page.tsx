import React from 'react';
import type { Metadata } from 'next';
import { listCategories, queryProducts } from '@/lib/products';
import { ShopCatalogClient } from '@/components/ShopCatalogClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "Shop Men's & Women's Fashion",
  description:
    'Explore Men’s and Women’s luxury fashion across 40 categories and 400+ subcategories at 96K STYLE STUDIO.',
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ department?: string; category?: string; subcategory?: string; search?: string }>;
}) {
  const sp = await searchParams;
  const dept = sp.department === 'men' || sp.department === 'women' ? sp.department : undefined;
  const categories = listCategories();
  const initialProducts = queryProducts({
    department: dept,
    category: sp.category || undefined,
    subcategory: sp.subcategory || undefined,
    search: sp.search || undefined,
  });

  const heading =
    dept === 'men'
      ? "Men's Collection"
      : dept === 'women'
      ? "Women's & Girls' Collection"
      : 'The Complete Collection';

  return (
    <ShopCatalogClient
      title={heading}
      subtitle="Explore Men's and Women's luxury clothing with 3D product previews, curated fabrics, and precision filtering."
      initialProducts={initialProducts}
      categories={categories}
      defaultDepartment={dept || 'all'}
      defaultCategory={sp.category || 'all'}
      defaultSubcategory={sp.subcategory || ''}
      initialSearch={sp.search || ''}
    />
  );
}

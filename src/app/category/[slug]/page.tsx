import React from 'react';
import type { Metadata } from 'next';
import { listCategories, queryProducts } from '@/lib/products';
import { findCategoryRoute } from '@/lib/category-routes';
import { ShopCatalogClient } from '@/components/ShopCatalogClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cfg = findCategoryRoute(slug);
  const categories = listCategories();
  const dbCat = categories.find((c) => c.slug === slug);
  const title = cfg?.label || dbCat?.name || 'Category Collection';
  return {
    title: `${title} — 96K STYLE STUDIO`,
    description: cfg?.description || dbCat?.description || `Shop ${title} at 96K STYLE STUDIO.`,
  };
}

export default async function CategorySlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cfg = findCategoryRoute(slug);
  const categories = listCategories();
  const dbCat = categories.find((c) => c.slug === slug);

  const department = cfg?.department || dbCat?.department;
  const dbCategorySlug = cfg?.dbCategorySlug || dbCat?.slug || slug;
  const dbSubcategorySlug = cfg?.dbSubcategorySlug || '';

  const initialProducts = queryProducts({
    department,
    category: dbCategorySlug,
    subcategory: dbSubcategorySlug || undefined,
  });

  return (
    <ShopCatalogClient
      title={cfg?.label || dbCat?.name || slug.replace(/-/g, ' ')}
      subtitle={cfg?.description || dbCat?.description || 'Explore curated fashion crafted for modern elegance.'}
      initialProducts={initialProducts}
      categories={categories}
      defaultDepartment={department || 'all'}
      defaultCategory={dbCategorySlug}
      defaultSubcategory={dbSubcategorySlug}
    />
  );
}

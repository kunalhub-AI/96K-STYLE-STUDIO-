import React from 'react';
import type { Metadata } from 'next';
import { listCategories, queryProducts } from '@/lib/products';
import { DepartmentShowcase } from '@/components/DepartmentShowcase';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "Men's Collection — 20 Luxury Departments",
  description:
    'Explore Men’s T-Shirts, Shirts, Jeans, Trousers, Ethnic Wear, Suits & Blazers, Jackets, Hoodies, Activewear, Footwear, Watches & Accessories at 96K STYLE STUDIO.',
};

export default function MensCollectionPage() {
  const categories = listCategories('men');
  const products = queryProducts({ department: 'men' });

  return (
    <DepartmentShowcase
      department="men"
      eyebrow="96K STYLE STUDIO • DEPARTMENT I"
      title="MEN'S COLLECTION"
      subtitle="20 curated menswear departments spanning Egyptian cotton shirts, bespoke-inspired suits, royal sherwanis, selvedge denim, outerwear, footwear, and accessories."
      heroImage="/images/men-suits.jpg"
      categories={categories}
      products={products}
    />
  );
}

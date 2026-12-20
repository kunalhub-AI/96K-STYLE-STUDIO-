import React from 'react';
import type { Metadata } from 'next';
import { listCategories, queryProducts } from '@/lib/products';
import { DepartmentShowcase } from '@/components/DepartmentShowcase';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "Women's & Girls' Collection — 20 Luxury Departments",
  description:
    'Explore Banarasi & Paithani Sarees, Salwar Suits, Kurtis, Bridal Lehengas, Western Dresses, Tops, Jeans, Gowns, Girls’ Clothing & Maternity Wear at 96K STYLE STUDIO.',
};

export default function WomensCollectionPage() {
  const categories = listCategories('women');
  const products = queryProducts({ department: 'women' });

  return (
    <DepartmentShowcase
      department="women"
      eyebrow="96K STYLE STUDIO • DEPARTMENT II"
      title="WOMEN'S & GIRLS' COLLECTION"
      subtitle="20 curated women’s and girls’ fashion departments spanning heirloom Banarasi & Paithani sarees, Anarkalis, bridal lehengas, western dresses, activewear, and festive editions."
      heroImage="/images/women-sarees.jpg"
      categories={categories}
      products={products}
    />
  );
}

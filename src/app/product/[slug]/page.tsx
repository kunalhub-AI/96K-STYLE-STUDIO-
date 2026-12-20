import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getProductBySlug, queryProducts } from '@/lib/products';
import { getDb } from '@/lib/db';
import type { ReviewRecord } from '@/lib/types';
import { ProductDetailClient } from '@/components/ProductDetailClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return { title: 'Product Not Found' };
  return {
    title: product.name,
    description: product.short_description || product.description.slice(0, 155),
    openGraph: {
      title: `${product.name} | 96K STYLE STUDIO`,
      description: product.short_description,
      images: product.images[0]?.url ? [{ url: product.images[0].url }] : [],
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const db = getDb();
  const reviews = (db
    .prepare(
      `SELECT id, product_id, user_id, author_name, rating, title, comment, is_verified_purchase, status, created_at
       FROM reviews WHERE product_id = ? AND status = 'approved' ORDER BY created_at DESC`
    )
    .all(product.id) as unknown as ReviewRecord[]).map((r) => ({ ...r }));

  const related = queryProducts({
    department: product.department,
    category: product.category_slug,
    limit: 6,
  })
    .filter((p) => p.id !== product.id && p.department === product.department)
    .slice(0, 4);

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    sku: product.sku,
    description: product.description,
    image: product.images.map((i) => i.url),
    brand: { '@type': 'Brand', name: '96K STYLE STUDIO' },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: product.discount_price ?? product.price,
      availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <ProductDetailClient product={product} reviews={reviews} related={related} />
    </>
  );
}

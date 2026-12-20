import React from 'react';
import { listCategories, queryProducts } from '@/lib/products';
import { getDb } from '@/lib/db';
import type { ReviewRecord } from '@/lib/types';
import { HomeClient } from '@/components/HomeClient';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const categories = listCategories();
  const newArrivals = queryProducts({ newArrivals: true, limit: 8 });
  const bestSellers = queryProducts({ bestSellers: true, limit: 8 });
  const featured = queryProducts({ featured: true, limit: 8 });

  const db = getDb();
  const approvedReviews = (db
    .prepare(
      `SELECT id, product_id, user_id, author_name, rating, title, comment, is_verified_purchase, status, created_at
       FROM reviews WHERE status = 'approved' ORDER BY created_at DESC LIMIT 6`
    )
    .all() as unknown as ReviewRecord[]).map((r) => ({ ...r }));

  return (
    <HomeClient
      categories={categories}
      newArrivals={newArrivals}
      bestSellers={bestSellers}
      featured={featured}
      approvedReviews={approvedReviews}
    />
  );
}

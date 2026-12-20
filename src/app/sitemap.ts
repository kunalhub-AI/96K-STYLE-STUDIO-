import type { MetadataRoute } from 'next';
import { queryProducts } from '@/lib/products';
import { MEGA_MENU_CATEGORIES } from '@/lib/category-routes';

export const dynamic = 'force-dynamic';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const staticRoutes = [
    '',
    '/men',
    '/women',
    '/shop',
    '/categories',
    '/new-arrivals',
    '/best-sellers',
    '/trending',
    '/offers',
    '/featured',
    '/about',
    '/contact',
    '/faq',
    '/track-order',
    '/privacy-policy',
    '/terms-and-conditions',
    '/return-refund-policy',
    '/shipping-policy',
    ...MEGA_MENU_CATEGORIES.map((c) => c.href),
  ]
    .filter((v, i, a) => a.indexOf(v) === i)
    .map((route) => ({
      url: `${baseUrl}${route}`,
      lastModified: new Date(),
    }));

  const products = queryProducts().map((p) => ({
    url: `${baseUrl}/product/${p.slug}`,
    lastModified: new Date(p.created_at || Date.now()),
  }));

  return [...staticRoutes, ...products];
}

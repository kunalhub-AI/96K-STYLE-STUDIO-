import { getDb } from './db';
import type { Category, PriceComparisonEntry, Product, ProductImage, ProductVariant, Subcategory } from './types';

interface RawProductRow {
  id: number;
  name: string;
  slug: string;
  sku: string;
  category_id: number;
  department: 'men' | 'women';
  category_name: string;
  category_slug: string;
  subcategory_id: number | null;
  subcategory_name: string | null;
  subcategory_slug: string | null;
  description: string;
  short_description: string;
  price: number;
  discount_price: number | null;
  stock: number;
  sizes_json: string;
  colors_json: string;
  is_featured: number;
  is_new_arrival: number;
  is_best_seller: number;
  is_active: number;
  fabric: string;
  occasion: string | null;
  brand: string | null;
  is_demo_sample: number | null;
  care_instructions: string;
  media_source_note: string;
  views_count: number;
  sales_count: number;
  created_at: string;
}

function hydrateProducts(rows: RawProductRow[]): Product[] {
  if (rows.length === 0) return [];
  const db = getDb();
  const ids = rows.map((r) => r.id);
  const placeholders = ids.map(() => '?').join(',');

  const images = db
    .prepare(
      `SELECT id, product_id, url, alt_text, is_primary, display_order
       FROM product_images
       WHERE product_id IN (${placeholders})
       ORDER BY is_primary DESC, display_order ASC, id ASC`
    )
    .all(...ids) as unknown as ProductImage[];

  const reviewStats = db
    .prepare(
      `SELECT product_id, AVG(rating) as avg_rating, COUNT(*) as review_count
       FROM reviews
       WHERE product_id IN (${placeholders}) AND status = 'approved'
       GROUP BY product_id`
    )
    .all(...ids) as unknown as Array<{ product_id: number; avg_rating: number; review_count: number }>;

  const rawVariants = db
    .prepare(
      `SELECT id, product_id, color, color_hex, image_url, gallery_json, sizes_json, stock, variant_sku, variant_price
       FROM product_variants
       WHERE product_id IN (${placeholders})
       ORDER BY id ASC`
    )
    .all(...ids) as unknown as Array<{
    id: number;
    product_id: number;
    color: string;
    color_hex: string;
    image_url: string;
    gallery_json: string;
    sizes_json: string;
    stock: number;
    variant_sku: string;
    variant_price: number | null;
  }>;

  const variantsMap = new Map<number, ProductVariant[]>();
  for (const v of rawVariants) {
    const list = variantsMap.get(v.product_id) || [];
    list.push({
      id: v.id,
      product_id: v.product_id,
      color: v.color,
      color_hex: v.color_hex,
      image_url: v.image_url,
      gallery: safeJsonArray(v.gallery_json),
      sizes: safeJsonArray(v.sizes_json),
      stock: v.stock,
      variant_sku: v.variant_sku,
      variant_price: v.variant_price,
    });
    variantsMap.set(v.product_id, list);
  }

  const rawComparisons = db
    .prepare(
      `SELECT id, product_id, source, source_name, mrp, selling_price, discount_pct, product_url, is_verified, last_updated
       FROM product_price_comparisons
       WHERE product_id IN (${placeholders}) AND is_verified = 1
       ORDER BY id ASC`
    )
    .all(...ids) as unknown as Array<{
    id: number;
    product_id: number;
    source: 'official' | 'amazon_in' | 'flipkart_in';
    source_name: string;
    mrp: number | null;
    selling_price: number | null;
    discount_pct: number | null;
    product_url: string;
    is_verified: number;
    last_updated: string | null;
  }>;

  const compMap = new Map<number, PriceComparisonEntry[]>();
  for (const c of rawComparisons) {
    const list = compMap.get(c.product_id) || [];
    list.push({
      id: c.id,
      product_id: c.product_id,
      source: c.source,
      source_name: c.source_name,
      mrp: c.mrp,
      selling_price: c.selling_price,
      discount_pct: c.discount_pct,
      product_url: c.product_url,
      is_verified: Boolean(c.is_verified),
      last_updated: c.last_updated,
    });
    compMap.set(c.product_id, list);
  }

  const imagesMap = new Map<number, ProductImage[]>();
  for (const img of images) {
    const list = imagesMap.get(img.product_id) || [];
    list.push({ ...img });
    imagesMap.set(img.product_id, list);
  }

  const reviewMap = new Map<number, { avg_rating: number; review_count: number }>();
  for (const stat of reviewStats) {
    reviewMap.set(stat.product_id, { ...stat });
  }

  return rows.map((row) => {
    const stats = reviewMap.get(row.id);
    return {
      id: row.id,
      name: row.name,
      slug: row.slug,
      sku: row.sku,
      category_id: row.category_id,
      department: row.department || 'men',
      category_name: row.category_name,
      category_slug: row.category_slug,
      subcategory_id: row.subcategory_id ?? null,
      subcategory_name: row.subcategory_name ?? null,
      subcategory_slug: row.subcategory_slug ?? null,
      description: row.description,
      short_description: row.short_description,
      price: row.price,
      discount_price: row.discount_price,
      stock: row.stock,
      sizes: safeJsonArray(row.sizes_json),
      colors: safeJsonArray(row.colors_json),
      is_featured: Boolean(row.is_featured),
      is_new_arrival: Boolean(row.is_new_arrival),
      is_best_seller: Boolean(row.is_best_seller),
      is_active: Boolean(row.is_active),
      fabric: row.fabric || 'Premium Fabric',
      occasion: row.occasion || 'Casual',
      brand: row.brand || '96K STYLE STUDIO',
      is_demo_sample: row.is_demo_sample !== 0,
      care_instructions: row.care_instructions,
      media_source_note: row.media_source_note,
      views_count: row.views_count,
      sales_count: row.sales_count,
      images: imagesMap.get(row.id) || [],
      variants: variantsMap.get(row.id) || [],
      price_comparisons: compMap.get(row.id) || [],
      avg_rating: stats ? Number(stats.avg_rating.toFixed(1)) : 0,
      review_count: stats ? stats.review_count : 0,
      created_at: row.created_at,
    };
  });
}

function safeJsonArray(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function listCategories(department?: 'men' | 'women'): Category[] {
  const db = getDb();
  const whereSql = department ? 'WHERE c.department = ?' : '';
  const params = department ? [department] : [];

  const rows = db
    .prepare(
      `SELECT c.*,
        (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.is_active = 1) as product_count
       FROM categories c
       ${whereSql}
       ORDER BY c.department ASC, c.display_order ASC, c.name ASC`
    )
    .all(...params) as unknown as Category[];

  const allSubs = db
    .prepare('SELECT id, category_id, name, slug, display_order FROM subcategories ORDER BY display_order ASC, name ASC')
    .all() as unknown as Subcategory[];

  const subsByCat = new Map<number, Subcategory[]>();
  for (const s of allSubs) {
    const list = subsByCat.get(s.category_id) || [];
    list.push({ ...s });
    subsByCat.set(s.category_id, list);
  }

  return rows.map((row) => ({
    ...row,
    subcategories: subsByCat.get(row.id) || [],
  }));
}

export interface ProductQueryOptions {
  department?: 'men' | 'women';
  category?: string;
  subcategory?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  size?: string;
  color?: string;
  fabric?: string;
  occasion?: string;
  brand?: string;
  minDiscount?: number;
  minRating?: number;
  sort?: string;
  featured?: boolean;
  newArrivals?: boolean;
  bestSellers?: boolean;
  includeInactive?: boolean;
  limit?: number;
}

export function queryProducts(opts: ProductQueryOptions = {}): Product[] {
  const db = getDb();
  const where: string[] = [];
  const params: (string | number)[] = [];

  if (!opts.includeInactive) {
    where.push('p.is_active = 1');
  }

  if (opts.department === 'men' || opts.department === 'women') {
    where.push('p.department = ?');
    params.push(opts.department);
  }

  if (opts.category && opts.category !== 'all') {
    if (opts.category === 'new-arrivals') {
      where.push('p.is_new_arrival = 1');
    } else if (opts.category === 'best-sellers') {
      where.push('p.is_best_seller = 1');
    } else {
      where.push('c.slug = ?');
      params.push(opts.category);
    }
  }

  if (opts.featured) where.push('p.is_featured = 1');
  if (opts.newArrivals) where.push('p.is_new_arrival = 1');
  if (opts.bestSellers) where.push('p.is_best_seller = 1');

  if (opts.search && opts.search.trim()) {
    const term = `%${opts.search.trim().toLowerCase()}%`;
    where.push(
      '(LOWER(p.name) LIKE ? OR LOWER(p.description) LIKE ? OR LOWER(c.name) LIKE ? OR LOWER(COALESCE(sc.name, \'\')) LIKE ? OR LOWER(p.sku) LIKE ? OR LOWER(COALESCE(p.fabric, \'\')) LIKE ?)'
    );
    params.push(term, term, term, term, term, term);
  }

  if (typeof opts.minPrice === 'number' && !Number.isNaN(opts.minPrice)) {
    where.push('COALESCE(p.discount_price, p.price) >= ?');
    params.push(opts.minPrice);
  }

  if (typeof opts.maxPrice === 'number' && !Number.isNaN(opts.maxPrice)) {
    where.push('COALESCE(p.discount_price, p.price) <= ?');
    params.push(opts.maxPrice);
  }

  if (opts.fabric && opts.fabric.trim()) {
    where.push('LOWER(p.fabric) LIKE ?');
    params.push(`%${opts.fabric.trim().toLowerCase()}%`);
  }

  if (opts.occasion && opts.occasion.trim()) {
    where.push('LOWER(COALESCE(p.occasion, \'\')) = ?');
    params.push(opts.occasion.trim().toLowerCase());
  }

  if (opts.brand && opts.brand.trim()) {
    where.push('LOWER(COALESCE(p.brand, \'\')) = ?');
    params.push(opts.brand.trim().toLowerCase());
  }

  let orderBy = 'p.created_at DESC, p.id DESC';
  switch (opts.sort) {
    case 'price_asc':
      orderBy = 'COALESCE(p.discount_price, p.price) ASC';
      break;
    case 'price_desc':
      orderBy = 'COALESCE(p.discount_price, p.price) DESC';
      break;
    case 'popular':
      orderBy = 'p.sales_count DESC, p.views_count DESC';
      break;
    case 'newest':
      orderBy = 'p.created_at DESC, p.id DESC';
      break;
  }

  const baseSelect = `
    SELECT p.*, c.name as category_name, c.slug as category_slug,
           sc.name as subcategory_name, sc.slug as subcategory_slug
    FROM products p
    JOIN categories c ON p.category_id = c.id
    LEFT JOIN subcategories sc ON p.subcategory_id = sc.id
  `;

  let rows: RawProductRow[];

  if (opts.subcategory && opts.subcategory.trim()) {
    const subSlug = opts.subcategory.trim().toLowerCase();
    const strictWhere = [...where, 'LOWER(COALESCE(sc.slug, \'\')) = ?'];
    const strictSql = `WHERE ${strictWhere.join(' AND ')}`;
    rows = db
      .prepare(`${baseSelect} ${strictSql} ORDER BY ${orderBy} ${opts.limit ? `LIMIT ${Number(opts.limit)}` : ''}`)
      .all(...params, subSlug) as unknown as RawProductRow[];

    // If a newly created subcategory has no exclusive SKU yet, show matching parent-category products so pages are never empty
    if (rows.length === 0 && opts.category && opts.category !== 'all') {
      const fallbackSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
      rows = db
        .prepare(`${baseSelect} ${fallbackSql} ORDER BY ${orderBy} ${opts.limit ? `LIMIT ${Number(opts.limit)}` : ''}`)
        .all(...params) as unknown as RawProductRow[];
    }
  } else {
    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
    const limitSql = opts.limit ? `LIMIT ${Number(opts.limit)}` : '';
    rows = db
      .prepare(`${baseSelect} ${whereSql} ORDER BY ${orderBy} ${limitSql}`)
      .all(...params) as unknown as RawProductRow[];
  }

  let hydrated = hydrateProducts(rows);

  if (opts.size) {
    const targetSize = opts.size.toLowerCase();
    hydrated = hydrated.filter((p) => p.sizes.some((s) => s.toLowerCase() === targetSize));
  }

  if (opts.color) {
    const targetColor = opts.color.toLowerCase();
    hydrated = hydrated.filter((p) => p.colors.some((c) => c.toLowerCase().includes(targetColor)));
  }

  if (typeof opts.minDiscount === 'number' && opts.minDiscount > 0) {
    hydrated = hydrated.filter((p) => {
      if (!p.discount_price || p.discount_price >= p.price) return false;
      const pct = Math.round(((p.price - p.discount_price) / p.price) * 100);
      return pct >= opts.minDiscount!;
    });
  }

  if (typeof opts.minRating === 'number' && opts.minRating > 0) {
    hydrated = hydrated.filter((p) => p.avg_rating >= opts.minRating!);
  }

  return hydrated;
}

export function getProductBySlug(slug: string): Product | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT p.*, c.name as category_name, c.slug as category_slug,
              sc.name as subcategory_name, sc.slug as subcategory_slug
       FROM products p
       JOIN categories c ON p.category_id = c.id
       LEFT JOIN subcategories sc ON p.subcategory_id = sc.id
       WHERE p.slug = ?`
    )
    .get(slug) as unknown as RawProductRow | undefined;

  if (!row) return null;
  return hydrateProducts([row])[0];
}

export function getProductById(id: number): Product | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT p.*, c.name as category_name, c.slug as category_slug,
              sc.name as subcategory_name, sc.slug as subcategory_slug
       FROM products p
       JOIN categories c ON p.category_id = c.id
       LEFT JOIN subcategories sc ON p.subcategory_id = sc.id
       WHERE p.id = ?`
    )
    .get(id) as unknown as RawProductRow | undefined;

  if (!row) return null;
  return hydrateProducts([row])[0];
}

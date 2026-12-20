'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { SlidersHorizontal, Search, X } from 'lucide-react';
import type { Category, Product } from '@/lib/types';
import { ProductCard } from './ProductCard';

interface Props {
  title: string;
  subtitle: string;
  initialProducts: Product[];
  categories: Category[];
  defaultDepartment?: 'all' | 'men' | 'women';
  defaultCategory?: string;
  defaultSubcategory?: string;
  lockedFilter?: 'newArrivals' | 'bestSellers' | 'featured';
  initialSearch?: string;
}

const STANDARD_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];
const MENS_NUMERIC_SIZES = ['30', '32', '34', '36', '38', '40', '42', '44', '46'];
const WOMENS_NUMERIC_SIZES = ['26', '28', '30', '32', '34', '36', '38', '40', '42'];
const ALL_COLORS = [
  'Black', 'White', 'Red', 'Blue', 'Pink', 'Green', 'Yellow', 'Maroon', 'Purple', 'Beige', 'Brown',
];
const FABRICS = ['Cotton', 'Silk', 'Linen', 'Denim', 'Wool', 'Satin', 'Georgette', 'Chanderi', 'Suede', 'Modal'];
const OCCASIONS = ['Casual', 'Formal', 'Party Wear', 'Wedding', 'Festive', 'Office Wear', 'Activewear', 'Loungewear'];
const BRANDS = ['96K STYLE STUDIO', '96K ATELIER', '96K ESSENTIALS', '96K ACTIVE', '96K JUNIOR', '96K CARE'];

export function ShopCatalogClient({
  title,
  subtitle,
  initialProducts,
  categories,
  defaultDepartment = 'all',
  defaultCategory = 'all',
  defaultSubcategory = '',
  lockedFilter,
  initialSearch = '',
}: Props) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [loading, setLoading] = useState(false);
  const [department, setDepartment] = useState<'all' | 'men' | 'women'>(defaultDepartment);
  const [category, setCategory] = useState(defaultCategory);
  const [subcategory, setSubcategory] = useState(defaultSubcategory);
  const [search, setSearch] = useState(initialSearch);
  const [size, setSize] = useState('');
  const [color, setColor] = useState('');
  const [fabric, setFabric] = useState('');
  const [occasion, setOccasion] = useState('');
  const [brand, setBrand] = useState('');
  const [minDiscount, setMinDiscount] = useState('');
  const [minRating, setMinRating] = useState('');
  const [onlyNew, setOnlyNew] = useState(lockedFilter === 'newArrivals');
  const [onlyBest, setOnlyBest] = useState(lockedFilter === 'bestSellers');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('newest');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const visibleCategories = useMemo(() => {
    if (department === 'all') return categories;
    return categories.filter((c) => c.department === department);
  }, [categories, department]);

  const activeCategoryObj = useMemo(
    () => categories.find((c) => c.slug === category),
    [categories, category]
  );

  const sizeOptions = useMemo(() => {
    if (department === 'men') return [...STANDARD_SIZES, ...MENS_NUMERIC_SIZES, 'One Size'];
    if (department === 'women') return [...STANDARD_SIZES, ...WOMENS_NUMERIC_SIZES, 'One Size'];
    return [...STANDARD_SIZES, '30', '32', '34', '36', '38', '40', '42', '44', '46', 'One Size'];
  }, [department]);

  const fetchFiltered = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (department !== 'all') params.set('department', department);
      if (category && category !== 'all') params.set('category', category);
      if (subcategory) params.set('subcategory', subcategory);
      if (search.trim()) params.set('search', search.trim());
      if (size) params.set('size', size);
      if (color) params.set('color', color);
      if (fabric) params.set('fabric', fabric);
      if (occasion) params.set('occasion', occasion);
      if (brand) params.set('brand', brand);
      if (minDiscount) params.set('minDiscount', minDiscount);
      if (minRating) params.set('minRating', minRating);
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);
      if (sort) params.set('sort', sort);
      if (lockedFilter === 'newArrivals' || onlyNew) params.set('newArrivals', 'true');
      if (lockedFilter === 'bestSellers' || onlyBest) params.set('bestSellers', 'true');
      if (lockedFilter === 'featured') params.set('featured', 'true');

      const res = await fetch(`/api/products?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || []);
      }
    } finally {
      setLoading(false);
    }
  }, [
    department,
    category,
    subcategory,
    search,
    size,
    color,
    fabric,
    occasion,
    brand,
    minDiscount,
    minRating,
    onlyNew,
    onlyBest,
    minPrice,
    maxPrice,
    sort,
    lockedFilter,
  ]);

  useEffect(() => {
    const t = setTimeout(() => {
      fetchFiltered();
    }, 150);
    return () => clearTimeout(t);
  }, [fetchFiltered]);

  const resetFilters = () => {
    setDepartment(defaultDepartment);
    setCategory('all');
    setSubcategory('');
    setSearch('');
    setSize('');
    setColor('');
    setFabric('');
    setOccasion('');
    setBrand('');
    setMinDiscount('');
    setMinRating('');
    setOnlyNew(lockedFilter === 'newArrivals');
    setOnlyBest(lockedFilter === 'bestSellers');
    setMinPrice('');
    setMaxPrice('');
    setSort('newest');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="border-b border-neutral-200 dark:border-neutral-800 pb-8 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="font-montserrat font-bold text-[11px] tracking-[0.3em] uppercase text-gold mb-2">
            96K STYLE STUDIO • 3D CATALOGUE
          </p>
          <h1 className="font-playfair text-3xl sm:text-5xl font-semibold">{title}</h1>
          <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400 max-w-2xl">{subtitle}</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setFiltersOpen((p) => !p)}
            className="lg:hidden btn-outline py-2.5 px-4"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </button>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort products"
            className="bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 px-4 py-2.5 text-xs font-montserrat uppercase tracking-wider focus:outline-none focus:border-gold"
          >
            <option value="newest">Sort: Newest</option>
            <option value="popular">Sort: Popularity</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Department Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {[
          { id: 'all', label: 'All Departments' },
          { id: 'men', label: "Men's Collection" },
          { id: 'women', label: "Women's & Girls' Collection" },
        ].map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => {
              setDepartment(d.id as 'all' | 'men' | 'women');
              setCategory('all');
              setSubcategory('');
            }}
            className={`px-5 py-2.5 text-xs font-montserrat font-bold uppercase tracking-wider border transition-colors ${
              department === d.id
                ? 'bg-obsidian text-gold border-obsidian dark:bg-gold dark:text-obsidian'
                : 'border-neutral-300 dark:border-neutral-700 hover:border-gold'
            }`}
          >
            {d.label}
          </button>
        ))}
      </div>

      {/* Active Category Subcategory Bar */}
      {activeCategoryObj && (activeCategoryObj.subcategories?.length || 0) > 0 && (
        <div className="mb-6 p-4 bg-[#F5F5F5] dark:bg-neutral-900/70 border border-neutral-200 dark:border-neutral-800">
          <p className="font-montserrat font-bold text-[10px] uppercase tracking-widest text-gold mb-2.5">
            {activeCategoryObj.name} Subcategories
          </p>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSubcategory('')}
              className={`px-3 py-1 text-[11px] border transition-colors ${
                subcategory === ''
                  ? 'bg-obsidian text-gold border-obsidian'
                  : 'bg-white dark:bg-obsidian border-neutral-300 dark:border-neutral-700 hover:border-gold'
              }`}
            >
              All {activeCategoryObj.name}
            </button>
            {activeCategoryObj.subcategories!.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setSubcategory((prev) => (prev === sub.slug ? '' : sub.slug))}
                className={`px-3 py-1 text-[11px] border transition-colors ${
                  subcategory === sub.slug
                    ? 'bg-obsidian text-gold border-obsidian'
                    : 'bg-white dark:bg-obsidian border-neutral-300 dark:border-neutral-700 hover:border-gold'
                }`}
              >
                {sub.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Sidebar Filters */}
        <aside className={`lg:col-span-3 space-y-6 ${filtersOpen ? 'block' : 'hidden lg:block'}`}>
          <div className="luxury-card p-5 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-montserrat text-xs font-bold uppercase tracking-[0.2em]">Filter Products</h2>
              <button
                type="button"
                onClick={resetFilters}
                className="text-[11px] text-gold hover:underline uppercase tracking-wider"
              >
                Reset
              </button>
            </div>

            {/* Search */}
            <div>
              <label className="block text-[11px] font-montserrat font-bold uppercase tracking-wider mb-1.5">Search</label>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-neutral-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Keyword, fabric, SKU..."
                  className="w-full pl-9 pr-3 py-2 text-xs bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 focus:outline-none focus:border-gold"
                />
              </div>
            </div>

            {/* Quick Collection Checkboxes */}
            {!lockedFilter && (
              <div className="flex flex-col gap-2 text-xs">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={onlyNew} onChange={(e) => setOnlyNew(e.target.checked)} className="accent-[#D4AF37]" />
                  New Arrivals Only
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={onlyBest} onChange={(e) => setOnlyBest(e.target.checked)} className="accent-[#D4AF37]" />
                  Best Sellers Only
                </label>
              </div>
            )}

            {/* Category */}
            {!lockedFilter && (
              <div>
                <label className="block text-[11px] font-montserrat font-bold uppercase tracking-wider mb-1.5">
                  Category ({visibleCategories.length})
                </label>
                <div className="space-y-1 max-h-52 overflow-y-auto pr-1">
                  <button
                    type="button"
                    onClick={() => {
                      setCategory('all');
                      setSubcategory('');
                    }}
                    className={`w-full text-left text-xs py-1.5 px-2 transition-colors ${
                      category === 'all' ? 'bg-obsidian text-gold font-semibold' : 'hover:text-gold'
                    }`}
                  >
                    All Categories
                  </button>
                  {visibleCategories.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setCategory(c.slug);
                        setSubcategory('');
                      }}
                      className={`w-full text-left text-xs py-1.5 px-2 flex justify-between transition-colors ${
                        category === c.slug ? 'bg-obsidian text-gold font-semibold' : 'hover:text-gold'
                      }`}
                    >
                      <span className="truncate">{c.name}</span>
                      {typeof c.product_count === 'number' && <span className="opacity-60 ml-2">{c.product_count}</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Price Range */}
            <div>
              <label className="block text-[11px] font-montserrat font-bold uppercase tracking-wider mb-1.5">Price (₹)</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Min ₹"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700"
                />
                <input
                  type="number"
                  placeholder="Max ₹"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700"
                />
              </div>
            </div>

            {/* Size */}
            <div>
              <label className="block text-[11px] font-montserrat font-bold uppercase tracking-wider mb-1.5">Size</label>
              <div className="flex flex-wrap gap-1">
                {sizeOptions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSize((prev) => (prev === s ? '' : s))}
                    className={`px-2 py-1 text-[10px] border transition-colors ${
                      size === s
                        ? 'bg-obsidian text-gold border-obsidian dark:bg-gold dark:text-obsidian'
                        : 'border-neutral-300 dark:border-neutral-700 hover:border-gold'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Color */}
            <div>
              <label className="block text-[11px] font-montserrat font-bold uppercase tracking-wider mb-1.5">Color</label>
              <div className="flex flex-wrap gap-1">
                {ALL_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor((prev) => (prev === c ? '' : c))}
                    className={`px-2 py-1 text-[10px] border transition-colors ${
                      color === c
                        ? 'bg-obsidian text-gold border-obsidian dark:bg-gold dark:text-obsidian'
                        : 'border-neutral-300 dark:border-neutral-700 hover:border-gold'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Fabric */}
            <div>
              <label className="block text-[11px] font-montserrat font-bold uppercase tracking-wider mb-1.5">Fabric</label>
              <select
                value={fabric}
                onChange={(e) => setFabric(e.target.value)}
                className="w-full px-2.5 py-2 text-xs bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700"
              >
                <option value="">All Fabrics</option>
                {FABRICS.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>

            {/* Occasion */}
            <div>
              <label className="block text-[11px] font-montserrat font-bold uppercase tracking-wider mb-1.5">Occasion</label>
              <select
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                className="w-full px-2.5 py-2 text-xs bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700"
              >
                <option value="">All Occasions</option>
                {OCCASIONS.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </div>

            {/* Brand */}
            <div>
              <label className="block text-[11px] font-montserrat font-bold uppercase tracking-wider mb-1.5">Brand</label>
              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full px-2.5 py-2 text-xs bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700"
              >
                <option value="">All Brands</option>
                {BRANDS.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>

            {/* Discount & Rating */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-montserrat font-bold uppercase tracking-wider mb-1">Discount</label>
                <select
                  value={minDiscount}
                  onChange={(e) => setMinDiscount(e.target.value)}
                  className="w-full px-2 py-2 text-xs bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700"
                >
                  <option value="">Any</option>
                  <option value="10">10%+</option>
                  <option value="20">20%+</option>
                  <option value="30">30%+</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-montserrat font-bold uppercase tracking-wider mb-1">Rating</label>
                <select
                  value={minRating}
                  onChange={(e) => setMinRating(e.target.value)}
                  className="w-full px-2 py-2 text-xs bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700"
                >
                  <option value="">Any</option>
                  <option value="4">4★ &amp; Up</option>
                  <option value="3">3★ &amp; Up</option>
                </select>
              </div>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          <div className="flex items-center justify-between mb-6 text-xs text-neutral-500">
            <span>{loading ? 'Updating collection...' : `Showing ${products.length} garments`}</span>
            {(size || color || fabric || occasion || brand || minDiscount || minRating || minPrice || maxPrice || search || subcategory) && (
              <button type="button" onClick={resetFilters} className="inline-flex items-center gap-1 text-gold">
                <X className="w-3.5 h-3.5" /> Clear filters
              </button>
            )}
          </div>

          {products.length === 0 ? (
            <div className="luxury-card p-16 text-center">
              <p className="font-playfair text-2xl mb-2">No garments match your active filters</p>
              <p className="text-sm text-neutral-500 mb-6">Try broadening your size, color, fabric, or price selection.</p>
              <button type="button" onClick={resetFilters} className="btn-primary">
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

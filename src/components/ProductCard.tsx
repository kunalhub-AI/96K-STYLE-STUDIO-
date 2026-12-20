'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Heart, ShoppingBag, Star, ExternalLink } from 'lucide-react';
import type { Product } from '@/lib/types';
import { formatINR } from '@/lib/constants';
import { useStore } from './StoreProvider';

export function ProductCard({ product }: { product: Product }) {
  const router = useRouter();
  const { addToCart, wishlistIds, toggleWishlist } = useStore();
  const cardRef = useRef<HTMLElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, active: false });

  const variants = product.variants && product.variants.length > 0 ? product.variants : [];
  const [selectedColor, setSelectedColor] = useState(variants[0]?.color || product.colors[0] || 'Black');
  const activeVariant = variants.find((v) => v.color === selectedColor) || variants[0];
  const sizes = activeVariant?.sizes?.length ? activeVariant.sizes : product.sizes;
  const [selectedSize, setSelectedSize] = useState(sizes[0] || 'M');

  const isWishlisted = wishlistIds.includes(product.id);
  const effectivePrice = activeVariant?.variant_price ?? product.discount_price ?? product.price;
  const discountPct =
    effectivePrice < product.price
      ? Math.round(((product.price - effectivePrice) / product.price) * 100)
      : 0;

  const fallbackImg =
    product.department === 'women'
      ? '/images/categories/women/women-sarees.jpg'
      : '/images/categories/men/shirts.jpg';

  // Strictly ONE main clothing photograph on product listing cards
  const mainImage = activeVariant?.image_url || product.images[0]?.url || fallbackImg;
  const activeStock = activeVariant ? activeVariant.stock : product.stock;

  const comparisons = product.price_comparisons || [];
  const officialComp = comparisons.find((c) => c.source === 'official' && c.is_verified);
  const amazonComp = comparisons.find((c) => c.source === 'amazon_in' && c.is_verified);
  const flipkartComp = comparisons.find((c) => c.source === 'flipkart_in' && c.is_verified);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return;
    }
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({ rx: (0.5 - py) * 5, ry: (px - 0.5) * 6, active: true });
  };

  const handleBuyNow = async () => {
    if (activeStock <= 0) return;
    await addToCart(product, selectedSize || sizes[0] || 'M', selectedColor, 1);
    router.push('/checkout');
  };

  return (
    <div className="product-3d-stage h-full">
      <article
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTilt({ rx: 0, ry: 0, active: false })}
        style={{
          transform: tilt.active
            ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-3px)`
            : 'rotateX(0deg) rotateY(0deg) translateY(0px)',
        }}
        className="group product-3d-card luxury-card relative flex flex-col h-full overflow-hidden"
      >
        {/* Single Main Clothing Photograph */}
        <div className="relative aspect-[3/4] overflow-hidden bg-[#F7F7F7] dark:bg-neutral-900">
          <Link href={`/product/${product.slug}`} className="block w-full h-full">
            <img
              key={mainImage}
              src={mainImage}
              alt={`${product.name} — ${selectedColor}`}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </Link>

          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {discountPct > 0 && (
              <span className="bg-obsidian text-gold text-[10px] font-montserrat font-bold tracking-widest uppercase px-2.5 py-1">
                {discountPct}% OFF
              </span>
            )}
            {activeStock <= 0 && (
              <span className="bg-red-700 text-white text-[10px] font-montserrat font-semibold tracking-widest uppercase px-2.5 py-1">
                Sold Out
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className={`absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full backdrop-blur-md transition-all ${
              isWishlisted
                ? 'bg-gold text-obsidian'
                : 'bg-white/90 dark:bg-obsidian/80 text-obsidian dark:text-white hover:bg-gold hover:text-obsidian'
            }`}
          >
            <Heart className="w-4 h-4" fill={isWishlisted ? 'currentColor' : 'none'} />
          </button>
        </div>

        {/* Product Info + Honest 3-Source Price Comparison + Inline Size/Colour + CTAs */}
        <div className="p-4 flex-1 flex flex-col justify-between bg-white dark:bg-[#171717] gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <p className="font-montserrat font-bold text-[10px] tracking-[0.16em] uppercase text-gold-dark dark:text-gold truncate">
                {product.brand || '96K STYLE STUDIO'}
              </p>
              {product.review_count > 0 && (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-emerald-700 text-white text-[10px] font-bold shrink-0">
                  {product.avg_rating} <Star className="w-2.5 h-2.5 fill-white" />
                </span>
              )}
            </div>

            <Link href={`/product/${product.slug}`}>
              <h3 className="font-montserrat font-semibold text-sm text-obsidian dark:text-white group-hover:text-gold transition-colors line-clamp-2 leading-snug">
                {product.name}
              </h3>
            </Link>

            {/* Studio Selling Price + MRP */}
            <div className="flex items-baseline gap-2 pt-0.5">
              <span className="font-poppins font-bold text-base text-obsidian dark:text-white">
                {formatINR(effectivePrice)}
              </span>
              {effectivePrice < product.price && (
                <>
                  <span className="font-poppins text-xs text-neutral-400 line-through">
                    {formatINR(product.price)}
                  </span>
                  <span className="text-[11px] font-poppins font-semibold text-emerald-700 dark:text-emerald-400">
                    {discountPct}% off
                  </span>
                </>
              )}
            </div>

            {/* Honest 3-Source Price Comparison (Never Fabricates Prices) */}
            <div className="mt-2 p-2 bg-[#F7F7F7] dark:bg-neutral-900/80 border border-neutral-200/80 dark:border-neutral-800 space-y-1 text-[10px] font-poppins">
              {[
                { label: 'Official Website', data: officialComp },
                { label: 'Amazon India', data: amazonComp },
                { label: 'Flipkart India', data: flipkartComp },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-2">
                  <span className="text-neutral-500 truncate">{row.label}</span>
                  {row.data && row.data.selling_price ? (
                    row.data.product_url ? (
                      <a
                        href={row.data.product_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-obsidian dark:text-gold hover:underline inline-flex items-center gap-0.5"
                      >
                        {formatINR(row.data.selling_price)}
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    ) : (
                      <span className="font-semibold">{formatINR(row.data.selling_price)}</span>
                    )
                  ) : (
                    <span className="text-neutral-400 italic">Price unavailable</span>
                  )}
                </div>
              ))}
            </div>

            {/* Colour Selection */}
            {variants.length > 0 && (
              <div className="flex items-center gap-1.5 pt-1">
                {variants.slice(0, 6).map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    title={v.color}
                    aria-label={`Select colour ${v.color}`}
                    onClick={() => {
                      setSelectedColor(v.color);
                      if (v.sizes.length > 0 && !v.sizes.includes(selectedSize)) {
                        setSelectedSize(v.sizes[0]);
                      }
                    }}
                    className={`w-4 h-4 rounded-full border transition-transform ${
                      selectedColor === v.color
                        ? 'ring-2 ring-gold ring-offset-1 scale-110 border-obsidian dark:border-white'
                        : 'border-neutral-300 dark:border-neutral-600 hover:scale-110'
                    }`}
                    style={{ backgroundColor: v.color_hex }}
                  />
                ))}
              </div>
            )}

            {/* Inline Size Selection */}
            <div className="flex flex-wrap gap-1 pt-1">
              {sizes.slice(0, 5).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSelectedSize(s)}
                  className={`px-1.5 py-0.5 text-[10px] border transition-colors ${
                    selectedSize === s
                      ? 'bg-obsidian text-gold border-obsidian dark:bg-gold dark:text-obsidian font-semibold'
                      : 'border-neutral-300 dark:border-neutral-700 hover:border-gold'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Actions: Add to Cart, Buy Now, View Details */}
          <div className="space-y-1.5 pt-2 border-t border-neutral-100 dark:border-neutral-800">
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                disabled={activeStock <= 0}
                onClick={() => addToCart(product, selectedSize || sizes[0] || 'M', selectedColor, 1)}
                className="bg-obsidian text-white dark:bg-neutral-800 hover:bg-gold hover:text-obsidian disabled:opacity-50 py-2 text-[10px] font-poppins font-semibold tracking-wider uppercase flex items-center justify-center gap-1 transition-colors"
              >
                <ShoppingBag className="w-3 h-3" />
                Add to Cart
              </button>
              <button
                type="button"
                disabled={activeStock <= 0}
                onClick={handleBuyNow}
                className="gold-gradient-bg text-obsidian hover:brightness-110 disabled:opacity-50 py-2 text-[10px] font-poppins font-semibold tracking-wider uppercase transition-all"
              >
                Buy Now
              </button>
            </div>
            <Link
              href={`/product/${product.slug}`}
              className="block w-full text-center border border-neutral-300 dark:border-neutral-700 hover:border-gold hover:text-gold py-1.5 text-[10px] font-montserrat font-semibold tracking-wider uppercase transition-colors"
            >
              View Details
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
}

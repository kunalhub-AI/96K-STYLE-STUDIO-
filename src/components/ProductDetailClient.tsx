'use client';

import React, { useEffect, useState, useRef, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Heart,
  ShoppingBag,
  MessageCircle,
  Share2,
  Star,
  Check,
  ShieldCheck,
  Truck,
  RotateCcw,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  ImageOff,
  Ruler,
} from 'lucide-react';
import type { Product, ReviewRecord } from '@/lib/types';
import { formatINR, buildWhatsAppUrl, BUSINESS_INFO } from '@/lib/constants';
import { useStore } from './StoreProvider';
import { ProductCard } from './ProductCard';

interface Props {
  product: Product;
  reviews: ReviewRecord[];
  related: Product[];
}

const VIEW_LABELS = ['Front View', 'Alternate View', 'Fabric & Craft Detail', 'Close-Up View', 'Additional View'];

export function ProductDetailClient({ product, reviews: initialReviews, related }: Props) {
  const router = useRouter();
  const {
    user,
    addToCart,
    wishlistIds,
    toggleWishlist,
    recentlyViewed,
    trackRecentlyViewed,
    settings,
    showToast,
  } = useStore();

  const variants = useMemo(
    () => (product.variants && product.variants.length > 0 ? product.variants : []),
    [product.variants]
  );

  const stageRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, active: false });
  const [selectedColor, setSelectedColor] = useState(variants[0]?.color || product.colors[0] || '');
  const [activeImg, setActiveImg] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeBottomTab, setActiveBottomTab] = useState<'specs' | 'description' | 'sizeguide'>('specs');
  const [qty, setQty] = useState(1);
  const [reviews] = useState<ReviewRecord[]>(initialReviews);

  const activeVariant = useMemo(
    () => variants.find((v) => v.color.toLowerCase() === selectedColor.toLowerCase()) || null,
    [variants, selectedColor]
  );

  const availableSizes = useMemo(
    () => (activeVariant && activeVariant.sizes.length > 0 ? activeVariant.sizes : product.sizes),
    [activeVariant, product.sizes]
  );

  const [selectedSize, setSelectedSize] = useState(availableSizes[0] || '');

  useEffect(() => {
    setActiveImg(0);
    if (!availableSizes.includes(selectedSize)) {
      setSelectedSize(availableSizes[0] || '');
    }
  }, [selectedColor, availableSizes, selectedSize]);

  // Review form state
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  useEffect(() => {
    trackRecentlyViewed(product);
  }, [product, trackRecentlyViewed]);

  const isWishlisted = wishlistIds.includes(product.id);
  const effectivePrice = activeVariant?.variant_price ?? product.discount_price ?? product.price;
  const discountPct =
    effectivePrice < product.price
      ? Math.round(((product.price - effectivePrice) / product.price) * 100)
      : 0;

  const activeStock = activeVariant ? activeVariant.stock : product.stock;
  const activeSku = activeVariant?.variant_sku || product.sku;

  // Strictly deduplicated gallery for the active colour
  const galleryImages = useMemo(() => {
    const unique: string[] = [];
    if (activeVariant) {
      if (activeVariant.image_url) unique.push(activeVariant.image_url);
      for (const g of activeVariant.gallery || []) {
        if (g && !unique.includes(g)) unique.push(g);
      }
      return unique;
    }
    for (const img of product.images) {
      if (img.url && !unique.includes(img.url)) unique.push(img.url);
    }
    return unique;
  }, [activeVariant, product.images]);

  const currentImageUrl = galleryImages[activeImg] || '';
  const canPurchase =
    activeStock > 0 &&
    Boolean(selectedSize) &&
    availableSizes.includes(selectedSize) &&
    Boolean(selectedColor);

  const nextImage = () => {
    if (galleryImages.length <= 1) return;
    setActiveImg((prev) => (prev + 1) % galleryImages.length);
  };

  const prevImage = () => {
    if (galleryImages.length <= 1) return;
    setActiveImg((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 40) {
      if (dx < 0) nextImage();
      else prevImage();
    }
    touchStartX.current = null;
  };

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return;
    }
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({ rx: (0.5 - py) * 5, ry: (px - 0.5) * 6, active: true });
  };

  const handleBuyNow = async () => {
    if (!canPurchase) return;
    await addToCart(product, selectedSize, selectedColor, qty);
    router.push('/checkout');
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: `${product.name} — 96K STYLE STUDIO`, url });
        return;
      } catch {
        // fallback
      }
    }
    navigator.clipboard?.writeText(url);
    showToast('Product link copied to clipboard.', 'info');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      showToast('Please sign in to submit a review.', 'error');
      router.push('/login');
      return;
    }
    setReviewSubmitting(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_id: product.id,
          rating,
          title: reviewTitle,
          comment: reviewComment,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast(data.message || 'Review submitted for moderation.', 'success');
        setReviewTitle('');
        setReviewComment('');
      } else {
        showToast(data.error || 'Could not submit review.', 'error');
      }
    } finally {
      setReviewSubmitting(false);
    }
  };

  const whatsappUrl = buildWhatsAppUrl(
    `Hello 96K STYLE STUDIO, I am interested in "${product.name}" (SKU: ${activeSku}, Colour: ${selectedColor}, Size: ${selectedSize}, Price: ${formatINR(effectivePrice)}). Is it available?`,
    settings.whatsapp_number || BUSINESS_INFO.whatsappNumber
  );

  const otherRecentlyViewed = recentlyViewed.filter((p) => p.id !== product.id).slice(0, 4);
  const deptHref = product.department === 'women' ? '/women' : '/men';
  const deptLabel = product.department === 'women' ? "Women's Collection" : "Men's Collection";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Breadcrumb */}
      <nav className="text-xs font-montserrat uppercase tracking-wider text-neutral-500 mb-8 flex flex-wrap items-center gap-2">
        <Link href="/" className="hover:text-gold">Home</Link>
        <span>/</span>
        <Link href={deptHref} className="hover:text-gold">{deptLabel}</Link>
        {product.category_name && (
          <>
            <span>/</span>
            <Link href={`/shop?department=${product.department || 'men'}&category=${product.category_slug}`} className="hover:text-gold">
              {product.category_name}
            </Link>
          </>
        )}
        {product.subcategory_name && (
          <>
            <span>/</span>
            <Link
              href={`/shop?department=${product.department || 'men'}&category=${product.category_slug}&subcategory=${product.subcategory_slug}`}
              className="hover:text-gold"
            >
              {product.subcategory_name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-obsidian dark:text-white">{product.name}</span>
      </nav>

      {/* Amazon / Flipkart Inspired 2-Column Layout */}
      <div className="grid lg:grid-cols-12 gap-10">
        {/* LEFT SIDE: Vertical Thumbnail Rail + Large Zoomable Main Photo + Fullscreen + Mobile Swipe */}
        <div className="lg:col-span-6 flex flex-col-reverse sm:flex-row gap-4">
          {galleryImages.length > 1 && (
            <div className="flex sm:flex-col gap-2.5 overflow-x-auto sm:overflow-visible sm:w-20 shrink-0">
              {galleryImages.map((url, idx) => (
                <button
                  key={`${url}-${idx}`}
                  type="button"
                  onClick={() => setActiveImg(idx)}
                  className={`relative w-16 sm:w-20 aspect-[3/4] shrink-0 overflow-hidden border-2 bg-[#F7F7F7] transition-all ${
                    activeImg === idx ? 'border-gold shadow-md' : 'border-neutral-200 dark:border-neutral-800 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={url} alt={`${product.name} ${VIEW_LABELS[idx] || `View ${idx + 1}`}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Main 3D Showcase Image */}
          <div className="flex-1 product-3d-stage">
            <div
              ref={stageRef}
              onMouseMove={handleStageMouseMove}
              onMouseLeave={() => setTilt({ rx: 0, ry: 0, active: false })}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              style={{
                transform: tilt.active
                  ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
                  : 'rotateX(0deg) rotateY(0deg)',
              }}
              className="product-3d-card relative aspect-[3/4] overflow-hidden bg-[#F7F7F7] dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 group"
            >
              {currentImageUrl ? (
                <img
                  key={`${selectedColor}-${currentImageUrl}`}
                  src={currentImageUrl}
                  alt={`${product.name} — ${selectedColor} (${VIEW_LABELS[activeImg] || `View ${activeImg + 1}`})`}
                  onClick={() => setLightboxOpen(true)}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 cursor-zoom-in"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center text-neutral-500 space-y-3">
                  <ImageOff className="w-12 h-12 text-gold/70" />
                  <p className="font-montserrat text-xs font-bold uppercase tracking-widest">
                    Image Unavailable for {selectedColor}
                  </p>
                  <p className="text-xs max-w-xs">
                    An official photograph for the {selectedColor} colour variant has not been uploaded yet.
                  </p>
                </div>
              )}

              {/* Top Left Badges */}
              <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
                {discountPct > 0 && (
                  <span className="bg-obsidian text-gold text-[10px] font-montserrat font-bold tracking-widest uppercase px-2.5 py-1">
                    {discountPct}% OFF
                  </span>
                )}
                <span className="bg-white/90 dark:bg-obsidian/85 text-obsidian dark:text-white text-[10px] font-montserrat font-semibold uppercase tracking-wider px-2.5 py-1 border border-gold/30">
                  {VIEW_LABELS[activeImg] || `View ${activeImg + 1}`}
                </span>
              </div>

              {/* Fullscreen Trigger */}
              {currentImageUrl && (
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label="Open full-screen gallery"
                  className="absolute top-3 right-3 w-9 h-9 bg-white/90 dark:bg-obsidian/85 text-obsidian dark:text-white hover:text-gold flex items-center justify-center border border-neutral-200 dark:border-neutral-700"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              )}

              {/* Left / Right Swipe Arrows */}
              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={prevImage}
                    aria-label="Previous image"
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/85 dark:bg-obsidian/80 text-obsidian dark:text-white hover:text-gold flex items-center justify-center shadow"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={nextImage}
                    aria-label="Next image"
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/85 dark:bg-obsidian/80 text-obsidian dark:text-white hover:text-gold flex items-center justify-center shadow"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT SIDE: Product Purchase Info */}
        <div className="lg:col-span-6 space-y-6 product-detail-reveal">
          <div>
            <p className="font-montserrat font-bold text-xs tracking-[0.2em] uppercase text-gold mb-1.5">
              {product.brand || '96K STYLE STUDIO'} • {product.category_name}
              {product.subcategory_name ? ` • ${product.subcategory_name}` : ''}
            </p>
            <h1 className="font-montserrat font-semibold text-2xl sm:text-3xl leading-snug">{product.name}</h1>

            {product.review_count > 0 && (
              <div className="mt-2.5 flex items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-700 text-white font-bold">
                  {product.avg_rating} <Star className="w-3 h-3 fill-white" />
                </span>
                <span className="text-neutral-500">{product.review_count} verified customer ratings</span>
              </div>
            )}

            <div className="mt-4 pt-4 border-t border-neutral-200 dark:border-neutral-800 flex flex-wrap items-baseline gap-3">
              <span className="font-poppins font-bold text-3xl text-obsidian dark:text-white">
                {formatINR(effectivePrice)}
              </span>
              {effectivePrice < product.price && (
                <>
                  <span className="font-poppins text-base text-neutral-400 line-through">
                    MRP {formatINR(product.price)}
                  </span>
                  <span className="font-poppins font-semibold text-sm text-emerald-700 dark:text-emerald-400">
                    ({discountPct}% OFF)
                  </span>
                </>
              )}
            </div>
            <p className="text-[11px] text-neutral-500 mt-1">Inclusive of all taxes • SKU: {activeSku}</p>
          </div>

          <p className="font-poppins text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
            {product.description}
          </p>

          {/* Colour Selection — Switches Actual Garment Photo */}
          <div>
            <p className="font-montserrat text-xs uppercase tracking-wider font-bold mb-2.5">
              Colour: <span className="text-gold">{selectedColor || 'Unavailable'}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {(variants.length > 0
                ? variants
                : product.colors.map((c, idx) => ({
                    id: idx,
                    color: c,
                    color_hex: '#101010',
                    image_url: '',
                    stock: product.stock,
                  }))
              ).map((v) => {
                const isSelected = selectedColor.toLowerCase() === v.color.toLowerCase();
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedColor(v.color)}
                    className={`px-3.5 py-2 text-xs border transition-all flex items-center gap-2 ${
                      isSelected
                        ? 'bg-obsidian text-gold border-obsidian dark:bg-gold dark:text-obsidian font-semibold shadow'
                        : 'border-neutral-300 dark:border-neutral-700 hover:border-gold'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-neutral-400 shrink-0"
                      style={{ backgroundColor: v.color_hex }}
                    />
                    <span>{v.color}</span>
                    {isSelected && <Check className="w-3.5 h-3.5" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size Selection + Size Guide shortcut */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <p className="font-montserrat text-xs uppercase tracking-wider font-bold">
                Select Size: <span className="text-gold">{selectedSize || 'Unavailable'}</span>
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveBottomTab('sizeguide');
                  document.getElementById('product-info-tabs')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="text-xs text-gold hover:underline inline-flex items-center gap-1"
              >
                <Ruler className="w-3.5 h-3.5" /> Size Guide
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {availableSizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSelectedSize(s)}
                  className={`min-w-[48px] px-3.5 py-2.5 text-xs font-semibold border transition-colors ${
                    selectedSize === s
                      ? 'bg-obsidian text-gold border-obsidian dark:bg-gold dark:text-obsidian'
                      : 'border-neutral-300 dark:border-neutral-700 hover:border-gold'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Stock & Quantity + CTAs */}
          <div className="space-y-3 pt-1">
            <p className={`text-xs font-semibold ${activeStock > 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-600'}`}>
              {activeStock > 0 ? `In Stock (${activeStock} units available in ${selectedColor})` : `Out of Stock in ${selectedColor}`}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center border border-neutral-300 dark:border-neutral-700">
                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-4 py-3 text-sm hover:text-gold">−</button>
                <span className="px-4 py-3 text-sm font-semibold min-w-[44px] text-center">{qty}</span>
                <button type="button" onClick={() => setQty((q) => Math.min(Math.max(1, activeStock), q + 1))} className="px-4 py-3 text-sm hover:text-gold">+</button>
              </div>

              <button
                type="button"
                disabled={!canPurchase}
                onClick={() => addToCart(product, selectedSize, selectedColor, qty)}
                className="flex-1 btn-primary disabled:opacity-50"
              >
                <ShoppingBag className="w-4 h-4" />
                {canPurchase ? 'Add to Cart' : 'Unavailable'}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                className={`p-3.5 border transition-colors ${
                  isWishlisted
                    ? 'bg-gold text-obsidian border-gold'
                    : 'border-neutral-300 dark:border-neutral-700 hover:border-gold'
                }`}
              >
                <Heart className="w-5 h-5" fill={isWishlisted ? 'currentColor' : 'none'} />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <button type="button" disabled={!canPurchase} onClick={handleBuyNow} className="btn-gold disabled:opacity-50">
                Buy Now
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline border-[#25D366] text-[#128C7E] dark:text-[#25D366] hover:bg-[#25D366] hover:text-white"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Enquiry
              </a>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center text-[11px] pt-2">
            <div className="p-3 bg-[#F7F7F7] dark:bg-neutral-900">
              <Truck className="w-4 h-4 text-gold mx-auto mb-1" />
              Express Delivery
            </div>
            <div className="p-3 bg-[#F7F7F7] dark:bg-neutral-900">
              <RotateCcw className="w-4 h-4 text-gold mx-auto mb-1" />
              7-Day Exchange
            </div>
            <div className="p-3 bg-[#F7F7F7] dark:bg-neutral-900">
              <ShieldCheck className="w-4 h-4 text-gold mx-auto mb-1" />
              Verified Quality
            </div>
          </div>

          {/* Verified 3-Source Price Comparison Box */}
          <div className="p-4 bg-[#F7F7F7] dark:bg-neutral-900/70 border border-neutral-200 dark:border-neutral-800 space-y-2.5">
            <p className="font-montserrat text-[11px] font-bold uppercase tracking-widest text-gold">
              Price Comparison (Official • Amazon India • Flipkart India)
            </p>
            {[
              { key: 'official', label: 'Official Brand Website' },
              { key: 'amazon_in', label: 'Amazon India' },
              { key: 'flipkart_in', label: 'Flipkart India' },
            ].map((src) => {
              const entry = (product.price_comparisons || []).find(
                (c) => c.source === src.key && c.is_verified
              );
              return (
                <div
                  key={src.key}
                  className="flex flex-wrap items-center justify-between gap-2 text-xs py-2 border-b last:border-b-0 border-neutral-200 dark:border-neutral-800"
                >
                  <div>
                    <p className="font-semibold">{src.label}</p>
                    {entry?.last_updated && (
                      <p className="text-[10px] text-neutral-500">
                        Updated: {new Date(entry.last_updated).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  {entry && entry.selling_price ? (
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="font-poppins font-bold text-sm">{formatINR(entry.selling_price)}</span>
                        {entry.mrp && entry.mrp > entry.selling_price && (
                          <span className="ml-1.5 text-[11px] text-neutral-400 line-through">
                            {formatINR(entry.mrp)}
                          </span>
                        )}
                        {entry.discount_pct ? (
                          <span className="ml-1.5 text-[10px] text-emerald-600 font-semibold">
                            -{entry.discount_pct}%
                          </span>
                        ) : null}
                      </div>
                      {entry.product_url && (
                        <a
                          href={entry.product_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 bg-obsidian text-gold text-[10px] font-montserrat uppercase tracking-wider hover:bg-gold hover:text-obsidian"
                        >
                          Visit →
                        </a>
                      )}
                    </div>
                  ) : (
                    <span className="text-neutral-400 italic">Price unavailable</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* BELOW THE PRODUCT: Specifications / Description / Size Guide Tabs */}
      <section id="product-info-tabs" className="mt-16 pt-10 border-t border-neutral-200 dark:border-neutral-800">
        <div className="flex flex-wrap gap-2 border-b border-neutral-200 dark:border-neutral-800 mb-6">
          {[
            { id: 'specs', label: 'Product Specifications' },
            { id: 'description', label: 'Product Description' },
            { id: 'sizeguide', label: 'Size Guide' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveBottomTab(tab.id as 'specs' | 'description' | 'sizeguide')}
              className={`px-5 py-3 text-xs font-montserrat font-bold uppercase tracking-wider border-b-2 transition-colors ${
                activeBottomTab === tab.id
                  ? 'border-gold text-gold-dark dark:text-gold'
                  : 'border-transparent text-neutral-500 hover:text-obsidian dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
          <button type="button" onClick={handleShare} className="ml-auto text-xs text-gold hover:underline inline-flex items-center gap-1.5 px-3">
            <Share2 className="w-3.5 h-3.5" /> Share Product
          </button>
        </div>

        {activeBottomTab === 'specs' && (
          <div className="grid sm:grid-cols-2 gap-4 text-sm font-poppins bg-[#F7F7F7] dark:bg-neutral-900/70 p-6 border border-neutral-200 dark:border-neutral-800">
            <div><span className="text-neutral-500">Department:</span> <strong>{deptLabel}</strong></div>
            <div><span className="text-neutral-500">Category:</span> <strong>{product.category_name}</strong></div>
            {product.subcategory_name && <div><span className="text-neutral-500">Subcategory:</span> <strong>{product.subcategory_name}</strong></div>}
            <div><span className="text-neutral-500">Fabric:</span> <strong>{product.fabric}</strong></div>
            <div><span className="text-neutral-500">Occasion:</span> <strong>{product.occasion || 'Casual'}</strong></div>
            <div><span className="text-neutral-500">Brand:</span> <strong>{product.brand || '96K STYLE STUDIO'}</strong></div>
            <div><span className="text-neutral-500">Variant SKU:</span> <strong className="font-mono">{activeSku}</strong></div>
            <div><span className="text-neutral-500">Care Instructions:</span> <strong>{product.care_instructions}</strong></div>
          </div>
        )}

        {activeBottomTab === 'description' && (
          <div className="bg-[#F7F7F7] dark:bg-neutral-900/70 p-6 border border-neutral-200 dark:border-neutral-800 text-sm font-poppins leading-relaxed space-y-3">
            <p>{product.description}</p>
            <p className="text-neutral-500">
              Available in {selectedColor} and {Math.max(1, variants.length)} curated colour options at 96K STYLE STUDIO, Narayangaon.
            </p>
          </div>
        )}

        {activeBottomTab === 'sizeguide' && (
          <div className="bg-[#F7F7F7] dark:bg-neutral-900/70 p-6 border border-neutral-200 dark:border-neutral-800 overflow-x-auto">
            <h3 className="font-playfair text-xl mb-4">
              {product.department === 'women' ? "Women's Size Chart (Inches)" : "Men's Size Chart (Inches)"}
            </h3>
            {product.department === 'women' ? (
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-neutral-300 dark:border-neutral-700 font-montserrat uppercase">
                    <th className="py-2">Size</th><th>Bust (in)</th><th>Waist (in)</th><th>Hip (in)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                  <tr><td className="py-2 font-semibold">XS (32)</td><td>32</td><td>26</td><td>35</td></tr>
                  <tr><td className="py-2 font-semibold">S (34)</td><td>34</td><td>28</td><td>37</td></tr>
                  <tr><td className="py-2 font-semibold">M (36)</td><td>36</td><td>30</td><td>39</td></tr>
                  <tr><td className="py-2 font-semibold">L (38)</td><td>38</td><td>32</td><td>41</td></tr>
                  <tr><td className="py-2 font-semibold">XL (40)</td><td>40</td><td>34</td><td>43</td></tr>
                  <tr><td className="py-2 font-semibold">XXL (42)</td><td>42</td><td>36</td><td>45</td></tr>
                </tbody>
              </table>
            ) : (
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-neutral-300 dark:border-neutral-700 font-montserrat uppercase">
                    <th className="py-2">Size</th><th>Collar / Numeric</th><th>Chest (in)</th><th>Shoulder (in)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                  <tr><td className="py-2 font-semibold">S</td><td>38</td><td>38</td><td>17.0</td></tr>
                  <tr><td className="py-2 font-semibold">M</td><td>40</td><td>40</td><td>17.5</td></tr>
                  <tr><td className="py-2 font-semibold">L</td><td>42</td><td>42</td><td>18.2</td></tr>
                  <tr><td className="py-2 font-semibold">XL</td><td>44</td><td>44</td><td>19.0</td></tr>
                  <tr><td className="py-2 font-semibold">XXL</td><td>46</td><td>46</td><td>19.8</td></tr>
                </tbody>
              </table>
            )}
          </div>
        )}
      </section>

      {/* Customer Reviews */}
      <section className="mt-16 pt-12 border-t border-neutral-200 dark:border-neutral-800">
        <div className="grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7">
            <h2 className="font-playfair text-2xl sm:text-3xl mb-6">Customer Reviews ({reviews.length})</h2>
            {reviews.length === 0 ? (
              <div className="luxury-card p-8 text-sm text-neutral-500">
                No customer reviews have been published for this garment yet. Be the first verified patron to share your feedback.
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((r) => (
                  <div key={r.id} className="luxury-card p-6">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex gap-1">
                        {Array.from({ length: r.rating }).map((_, i) => (
                          <Star key={i} className="w-4 h-4 text-gold fill-gold" />
                        ))}
                      </div>
                      {r.is_verified_purchase && (
                        <span className="text-[10px] font-montserrat uppercase tracking-wider text-emerald-600">
                          Verified Purchase
                        </span>
                      )}
                    </div>
                    {r.title && <h4 className="font-playfair font-semibold mb-1">{r.title}</h4>}
                    <p className="text-sm text-neutral-600 dark:text-neutral-300">{r.comment}</p>
                    <p className="mt-3 text-xs text-neutral-500">— {r.author_name}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="luxury-card p-6">
              <h3 className="font-playfair text-xl mb-4">Write a Review</h3>
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n} stars`}>
                      <Star className={`w-6 h-6 ${n <= rating ? 'text-gold fill-gold' : 'text-neutral-400'}`} />
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="Headline (optional)"
                  className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700"
                />
                <textarea
                  required
                  rows={4}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share fit, fabric quality, and styling notes..."
                  className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700"
                />
                <button type="submit" disabled={reviewSubmitting} className="w-full btn-primary">
                  {reviewSubmitting ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Related Products (Same Department Only) */}
      {related.length > 0 && (
        <section className="mt-16 pt-12 border-t border-neutral-200 dark:border-neutral-800">
          <h2 className="font-playfair text-2xl sm:text-3xl mb-8">Related {deptLabel} Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      {otherRecentlyViewed.length > 0 && (
        <section className="mt-16 pt-12 border-t border-neutral-200 dark:border-neutral-800">
          <h2 className="font-playfair text-2xl sm:text-3xl mb-8">Recently Viewed</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {otherRecentlyViewed.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Full-Screen Gallery Lightbox Modal */}
      {lightboxOpen && currentImageUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close full-screen gallery"
            className="absolute top-5 right-5 w-11 h-11 bg-white/10 text-white hover:bg-gold hover:text-obsidian flex items-center justify-center"
          >
            <X className="w-6 h-6" />
          </button>

          {galleryImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={prevImage}
                aria-label="Previous photo"
                className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 bg-white/10 text-white hover:bg-gold hover:text-obsidian flex items-center justify-center"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={nextImage}
                aria-label="Next photo"
                className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 bg-white/10 text-white hover:bg-gold hover:text-obsidian flex items-center justify-center"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <div className="max-w-3xl max-h-[85vh] flex flex-col items-center gap-4">
            <img
              src={currentImageUrl}
              alt={`${product.name} — ${selectedColor}`}
              className="max-h-[75vh] w-auto object-contain border border-gold/30"
            />
            <p className="text-xs font-montserrat uppercase tracking-widest text-gold">
              {product.name} • {selectedColor} • {VIEW_LABELS[activeImg] || `View ${activeImg + 1}`} ({activeImg + 1}/{galleryImages.length})
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

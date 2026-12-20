'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { CartItem, Product, UserProfile } from '@/lib/types';
import { isSoundEnabled, setSoundEnabled as persistSound, playStudioSound } from '@/lib/sound';
import { BUSINESS_INFO } from '@/lib/constants';

interface ToastMessage {
  id: number;
  text: string;
  type: 'success' | 'error' | 'info';
}

interface StoreIntegrations {
  razorpayConfigured: boolean;
  razorpayKeyId: string | null;
  emailConfigured: boolean;
  upiConfigured: boolean;
  qrConfigured: boolean;
}

interface StoreContextValue {
  user: UserProfile | null;
  authLoading: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  addToCart: (product: Product, size: string, color: string, quantity?: number) => Promise<void>;
  updateCartQty: (productId: number, size: string, color: string, quantity: number, cartItemId?: number) => Promise<void>;
  removeFromCart: (productId: number, size: string, color: string, cartItemId?: number) => Promise<void>;
  clearCart: () => Promise<void>;
  wishlistIds: number[];
  toggleWishlist: (productId: number) => Promise<void>;
  recentlyViewed: Product[];
  trackRecentlyViewed: (product: Product) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  soundEnabled: boolean;
  toggleSound: () => void;
  settings: Record<string, string>;
  integrations: StoreIntegrations;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<number[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>([]);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [soundEnabled, setSoundState] = useState(false);
  const [settings, setSettings] = useState<Record<string, string>>({
    business_name: BUSINESS_INFO.name,
    phone: BUSINESS_INFO.phone,
    whatsapp_number: BUSINESS_INFO.whatsappNumber,
    address: BUSINESS_INFO.address.full,
    instagram_url: BUSINESS_INFO.defaultInstagramUrl,
    verified_rating: String(BUSINESS_INFO.verifiedRating),
    announcement_text:
      'COMPLIMENTARY EXPRESS SHIPPING ON ORDERS ABOVE ₹2,999  •  VISIT OUR NARAYANGAON FLAGSHIP STUDIO',
    shipping_flat_rate: '149',
    free_shipping_threshold: '2999',
  });
  const [integrations, setIntegrations] = useState<StoreIntegrations>({
    razorpayConfigured: false,
    razorpayKeyId: null,
    emailConfigured: false,
    upiConfigured: false,
    qrConfigured: false,
  });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((text: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, text, type }]);
    if (type !== 'error') playStudioSound('notify');
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const loadLocalCart = useCallback(() => {
    try {
      const raw = localStorage.getItem('96k_cart');
      if (raw) setCart(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, []);

  const saveLocalCart = useCallback((items: CartItem[]) => {
    try {
      localStorage.setItem('96k_cart', JSON.stringify(items));
    } catch {
      // ignore
    }
  }, []);

  const refreshServerCartAndWishlist = useCallback(async () => {
    try {
      const [cRes, wRes] = await Promise.all([fetch('/api/cart'), fetch('/api/wishlist')]);
      if (cRes.ok) {
        const cData = await cRes.json();
        setCart(cData.items || []);
      }
      if (wRes.ok) {
        const wData = await wRes.json();
        setWishlistIds((wData.items || []).map((p: Product) => p.id));
      }
    } catch {
      // ignore
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setUser(data.user || null);
        if (data.user) {
          await refreshServerCartAndWishlist();
        } else {
          loadLocalCart();
          try {
            const rawW = localStorage.getItem('96k_wishlist');
            if (rawW) setWishlistIds(JSON.parse(rawW));
          } catch {
            // ignore
          }
        }
      }
    } finally {
      setAuthLoading(false);
    }
  }, [loadLocalCart, refreshServerCartAndWishlist]);

  useEffect(() => {
    // Theme initialization
    const savedTheme = localStorage.getItem('96k_theme') as 'light' | 'dark' | null;
    const initialTheme = savedTheme || 'light';
    setTheme(initialTheme);
    document.documentElement.classList.toggle('dark', initialTheme === 'dark');

    // Sound initialization (OFF by default)
    setSoundState(isSoundEnabled());

    // Recently viewed
    try {
      const rv = localStorage.getItem('96k_recent');
      if (rv) setRecentlyViewed(JSON.parse(rv));
    } catch {
      // ignore
    }

    // Store settings
    fetch('/api/settings')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.settings) setSettings((prev) => ({ ...prev, ...data.settings }));
        if (data?.integrations) setIntegrations(data.integrations);
      })
      .catch(() => {});

    refreshUser();
  }, [refreshUser]);

  const toggleTheme = useCallback(() => {
    playStudioSound('click');
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      localStorage.setItem('96k_theme', next);
      document.documentElement.classList.toggle('dark', next === 'dark');
      return next;
    });
  }, []);

  const toggleSound = useCallback(() => {
    setSoundState((prev) => {
      const next = !prev;
      persistSound(next);
      if (next) playStudioSound('click');
      return next;
    });
  }, []);

  const logout = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setCart([]);
    setWishlistIds([]);
    localStorage.removeItem('96k_cart');
    showToast('Signed out safely.', 'info');
  }, [showToast]);

  const addToCart = useCallback(
    async (product: Product, size: string, color: string, quantity = 1) => {
      playStudioSound('cart');
      if (user) {
        const res = await fetch('/api/cart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ product_id: product.id, quantity, size, color }),
        });
        if (!res.ok) {
          const err = await res.json();
          showToast(err.error || 'Could not add item to cart.', 'error');
          return;
        }
        await refreshServerCartAndWishlist();
      } else {
        setCart((prev) => {
          const idx = prev.findIndex(
            (i) => i.product_id === product.id && i.size === size && i.color === color
          );
          let next: CartItem[];
          const matchedVariant = product.variants?.find(
            (v) => v.color.toLowerCase() === color.toLowerCase()
          );
          const variantImage =
            matchedVariant?.image_url || product.images[0]?.url || '/images/cat-shirts.jpg';
          const variantPrice = matchedVariant?.variant_price ?? product.discount_price;
          const variantStock = matchedVariant?.stock ?? product.stock;
          if (idx >= 0) {
            next = prev.map((item, i) =>
              i === idx ? { ...item, quantity: Math.min(variantStock, item.quantity + quantity) } : item
            );
          } else {
            next = [
              {
                product_id: product.id,
                name: product.name,
                slug: product.slug,
                image: variantImage,
                price: product.price,
                discount_price: variantPrice,
                quantity,
                size,
                color,
                stock: variantStock,
              },
              ...prev,
            ];
          }
          saveLocalCart(next);
          return next;
        });
      }
      showToast(`${product.name} added to your shopping bag.`, 'success');
    },
    [user, refreshServerCartAndWishlist, saveLocalCart, showToast]
  );

  const updateCartQty = useCallback(
    async (productId: number, size: string, color: string, quantity: number, cartItemId?: number) => {
      playStudioSound('click');
      if (user && cartItemId) {
        await fetch('/api/cart', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: cartItemId, quantity }),
        });
        await refreshServerCartAndWishlist();
      } else {
        setCart((prev) => {
          const next =
            quantity <= 0
              ? prev.filter((i) => !(i.product_id === productId && i.size === size && i.color === color))
              : prev.map((i) =>
                  i.product_id === productId && i.size === size && i.color === color
                    ? { ...i, quantity: Math.min(i.stock, quantity) }
                    : i
                );
          saveLocalCart(next);
          return next;
        });
      }
    },
    [user, refreshServerCartAndWishlist, saveLocalCart]
  );

  const removeFromCart = useCallback(
    async (productId: number, size: string, color: string, cartItemId?: number) => {
      playStudioSound('click');
      if (user && cartItemId) {
        await fetch(`/api/cart?id=${cartItemId}`, { method: 'DELETE' });
        await refreshServerCartAndWishlist();
      } else {
        setCart((prev) => {
          const next = prev.filter((i) => !(i.product_id === productId && i.size === size && i.color === color));
          saveLocalCart(next);
          return next;
        });
      }
      showToast('Item removed from bag.', 'info');
    },
    [user, refreshServerCartAndWishlist, saveLocalCart, showToast]
  );

  const clearCart = useCallback(async () => {
    if (user) {
      await fetch('/api/cart', { method: 'DELETE' });
    }
    setCart([]);
    localStorage.removeItem('96k_cart');
  }, [user]);

  const toggleWishlist = useCallback(
    async (productId: number) => {
      playStudioSound('click');
      const exists = wishlistIds.includes(productId);
      if (user) {
        if (exists) {
          await fetch(`/api/wishlist?product_id=${productId}`, { method: 'DELETE' });
        } else {
          await fetch('/api/wishlist', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ product_id: productId }),
          });
        }
        await refreshServerCartAndWishlist();
      } else {
        setWishlistIds((prev) => {
          const next = exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
          localStorage.setItem('96k_wishlist', JSON.stringify(next));
          return next;
        });
      }
      showToast(exists ? 'Removed from wishlist.' : 'Saved to wishlist.', 'info');
    },
    [wishlistIds, user, refreshServerCartAndWishlist, showToast]
  );

  const trackRecentlyViewed = useCallback((product: Product) => {
    setRecentlyViewed((prev) => {
      const next = [product, ...prev.filter((p) => p.id !== product.id)].slice(0, 8);
      try {
        localStorage.setItem('96k_recent', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + (item.discount_price ?? item.price) * item.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        user,
        authLoading,
        refreshUser,
        logout,
        cart,
        cartCount,
        cartSubtotal,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        wishlistIds,
        toggleWishlist,
        recentlyViewed,
        trackRecentlyViewed,
        theme,
        toggleTheme,
        soundEnabled,
        toggleSound,
        settings,
        integrations,
        showToast,
      }}
    >
      {children}
      {/* Animated Toast Stack */}
      <div className="fixed bottom-24 right-5 z-50 flex flex-col gap-2 pointer-events-none max-w-sm">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto animate-fade-in-up px-4 py-3 text-xs font-medium tracking-wide shadow-2xl border ${
              t.type === 'error'
                ? 'bg-red-950 text-red-100 border-red-700'
                : t.type === 'info'
                ? 'bg-obsidian text-white border-gold/40'
                : 'bg-obsidian text-white border-gold'
            }`}
          >
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-gold mr-2 align-middle" />
            {t.text}
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

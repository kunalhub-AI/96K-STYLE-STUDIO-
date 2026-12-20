'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  User,
  Heart,
  ShoppingBag,
  Menu,
  X,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  ShieldCheck,
  ChevronDown,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useStore } from './StoreProvider';
import { formatINR } from '@/lib/constants';
import { MEGA_MENU_CATEGORIES } from '@/lib/category-routes';
import { playStudioSound } from '@/lib/sound';

const MEN_MENU = MEGA_MENU_CATEGORIES.filter((c) => c.group === 'men');
const WOMEN_MENU = MEGA_MENU_CATEGORIES.filter((c) => c.group === 'women');
const MORE_MENU = MEGA_MENU_CATEGORIES.filter((c) => c.group === 'more');

interface Suggestion {
  id: number;
  name: string;
  slug: string;
  department?: string;
  category_name: string;
  price: number;
  image: string;
}

export function Header() {
  const router = useRouter();
  const { user, cartCount, wishlistIds, theme, toggleTheme, soundEnabled, toggleSound, settings } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState<'men' | 'women' | 'more' | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    const onClickOut = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSuggestionsOpen(false);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('mousedown', onClickOut);
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('mousedown', onClickOut);
    };
  }, []);

  useEffect(() => {
    if (!searchQuery.trim() || searchQuery.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products?suggestions=true&search=${encodeURIComponent(searchQuery)}`);
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.suggestions || []);
          setSuggestionsOpen(true);
        }
      } catch {
        // ignore
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    playStudioSound('click');
    setSuggestionsOpen(false);
    router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  const activeMegaItems =
    megaOpen === 'men' ? MEN_MENU : megaOpen === 'women' ? WOMEN_MENU : megaOpen === 'more' ? MORE_MENU : [];

  return (
    <header className="sticky top-0 z-40 w-full" onMouseLeave={() => setMegaOpen(null)}>
      {/* Announcement Bar */}
      <div className="bg-obsidian text-beige text-[10px] sm:text-[11px] font-montserrat tracking-[0.2em] uppercase py-2 px-4 text-center border-b border-gold/25">
        <span className="text-gold mr-2">✦</span>
        {settings.announcement_text ||
          'COMPLIMENTARY EXPRESS SHIPPING ON ORDERS ABOVE ₹2,999  •  VISIT OUR NARAYANGAON FLAGSHIP STUDIO'}
      </div>

      {/* Main Header */}
      <div
        className={`transition-all duration-300 border-b ${
          scrolled
            ? 'bg-white/95 dark:bg-obsidian/95 backdrop-blur-md border-neutral-200 dark:border-neutral-800 shadow-lg shadow-black/5'
            : 'bg-white dark:bg-obsidian border-neutral-200/70 dark:border-neutral-800/80'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3 sm:gap-5">
          <button
            type="button"
            onClick={() => {
              playStudioSound('click');
              setMobileOpen(true);
            }}
            aria-label="Open menu"
            className="lg:hidden p-2 text-obsidian dark:text-white hover:text-gold transition-colors"
          >
            <Menu className="w-6 h-6" />
          </button>

          <Link href="/" onClick={() => playStudioSound('click')} className="shrink-0">
            <BrandLogo compact />
          </Link>

          {/* Persistent Search Bar */}
          <div ref={searchBoxRef} className="hidden md:block flex-1 max-w-2xl relative">
            <form onSubmit={handleSearchSubmit} className="flex w-full">
              <input
                type="text"
                value={searchQuery}
                onFocus={() => suggestions.length > 0 && setSuggestionsOpen(true)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Men's Shirts, Sarees, Kurtis, Jeans, Lehengas, Watches, SKU..."
                className="flex-1 bg-[#F7F7F7] dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 border-r-0 px-4 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-gold"
              />
              <button
                type="submit"
                aria-label="Search products"
                className="px-5 bg-obsidian dark:bg-gold text-gold dark:text-obsidian hover:brightness-110 transition-all flex items-center justify-center"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            {suggestionsOpen && suggestions.length > 0 && (
              <div className="absolute inset-x-0 top-full mt-1 z-50 border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-obsidian divide-y divide-neutral-100 dark:divide-neutral-800 shadow-2xl">
                {suggestions.map((s) => (
                  <Link
                    key={s.id}
                    href={`/product/${s.slug}`}
                    onClick={() => setSuggestionsOpen(false)}
                    className="flex items-center gap-3 p-3 hover:bg-[#F7F7F7] dark:hover:bg-neutral-900 transition-colors"
                  >
                    <img src={s.image} alt={s.name} className="w-10 h-12 object-cover bg-[#F7F7F7]" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-montserrat font-bold uppercase tracking-wider text-gold">
                        {s.department === 'women' ? "Women's" : "Men's"} • {s.category_name}
                      </p>
                      <p className="font-montserrat font-semibold text-xs truncate">{s.name}</p>
                    </div>
                    <span className="font-poppins font-bold text-xs">{formatINR(s.price)}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button type="button" onClick={toggleTheme} aria-label="Toggle theme" className="p-2 text-obsidian dark:text-white hover:text-gold">
              {theme === 'dark' ? <Sun className="w-5 h-5 text-gold" /> : <Moon className="w-5 h-5" />}
            </button>
            <button type="button" onClick={toggleSound} aria-label="Toggle sound" className="hidden sm:inline-flex p-2 text-obsidian dark:text-white hover:text-gold">
              {soundEnabled ? <Volume2 className="w-5 h-5 text-gold" /> : <VolumeX className="w-5 h-5 opacity-60" />}
            </button>
            {user?.role === 'admin' && (
              <Link href="/admin" className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 bg-gold/15 border border-gold/40 text-gold-dark dark:text-gold text-[10px] font-montserrat font-semibold uppercase tracking-wider hover:bg-gold hover:text-obsidian">
                <ShieldCheck className="w-3.5 h-3.5" /> Admin
              </Link>
            )}
            <Link href={user ? '/account/profile' : '/login'} aria-label="Account" className="p-2 text-obsidian dark:text-white hover:text-gold flex items-center gap-1.5">
              <User className="w-5 h-5" />
              <span className="hidden xl:inline text-[11px] font-montserrat uppercase tracking-wider">
                {user ? user.name.split(' ')[0] : 'Sign In'}
              </span>
            </Link>
            <Link href="/wishlist" aria-label="Wishlist" className="relative p-2 text-obsidian dark:text-white hover:text-gold">
              <Heart className="w-5 h-5" />
              {wishlistIds.length > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[17px] h-[17px] rounded-full bg-gold text-obsidian text-[10px] font-bold flex items-center justify-center px-1">
                  {wishlistIds.length}
                </span>
              )}
            </Link>
            <Link href="/cart" aria-label="Shopping Cart" className="relative p-2 text-obsidian dark:text-white hover:text-gold flex items-center gap-1.5">
              <ShoppingBag className="w-5 h-5" />
              <span className="hidden xl:inline text-[11px] font-montserrat uppercase tracking-wider">Bag</span>
              {cartCount > 0 && (
                <span className="absolute top-0.5 right-0.5 xl:static min-w-[18px] h-[18px] rounded-full bg-obsidian dark:bg-gold text-gold dark:text-obsidian text-[10px] font-bold flex items-center justify-center px-1">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="md:hidden px-4 pb-3">
          <form onSubmit={handleSearchSubmit} className="flex w-full">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search shirts, sarees, kurtis, jeans..."
              className="flex-1 bg-[#F7F7F7] dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 border-r-0 px-3 py-2 text-xs focus:outline-none focus:border-gold"
            />
            <button type="submit" aria-label="Search" className="px-4 bg-obsidian text-gold">
              <Search className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Desktop Mega Menu Bar */}
        <nav aria-label="Primary Mega Menu" className="hidden lg:block border-t border-neutral-200/70 dark:border-neutral-800/80 bg-[#F7F7F7] dark:bg-[#141414] relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-11 flex items-center justify-between">
            <div className="flex items-center gap-7">
              <button
                type="button"
                onMouseEnter={() => setMegaOpen('men')}
                onClick={() => setMegaOpen((p) => (p === 'men' ? null : 'men'))}
                className={`font-montserrat text-[11px] font-bold tracking-[0.16em] uppercase flex items-center gap-1 py-2 ${
                  megaOpen === 'men' ? 'text-gold' : 'text-obsidian dark:text-white hover:text-gold'
                }`}
              >
                MEN <ChevronDown className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onMouseEnter={() => setMegaOpen('women')}
                onClick={() => setMegaOpen((p) => (p === 'women' ? null : 'women'))}
                className={`font-montserrat text-[11px] font-bold tracking-[0.16em] uppercase flex items-center gap-1 py-2 ${
                  megaOpen === 'women' ? 'text-gold' : 'text-obsidian dark:text-white hover:text-gold'
                }`}
              >
                WOMEN <ChevronDown className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onMouseEnter={() => setMegaOpen('more')}
                onClick={() => setMegaOpen((p) => (p === 'more' ? null : 'more'))}
                className={`font-montserrat text-[11px] font-bold tracking-[0.16em] uppercase flex items-center gap-1 py-2 ${
                  megaOpen === 'more' ? 'text-gold' : 'text-obsidian dark:text-white hover:text-gold'
                }`}
              >
                MORE <ChevronDown className="w-3.5 h-3.5" />
              </button>

              <Link href="/new-arrivals" className="font-montserrat text-[11px] font-semibold tracking-[0.14em] uppercase hover:text-gold">
                New Arrivals
              </Link>
              <Link href="/offers" className="font-montserrat text-[11px] font-semibold tracking-[0.14em] uppercase text-gold-dark dark:text-gold hover:underline">
                Offers &amp; Discounts
              </Link>
              <Link href="/track-order" className="font-montserrat text-[11px] font-semibold tracking-[0.14em] uppercase hover:text-gold">
                Track Order
              </Link>
              <Link href="/contact" className="font-montserrat text-[11px] font-semibold tracking-[0.14em] uppercase hover:text-gold">
                Contact
              </Link>
            </div>

            <Link href="/categories" className="font-montserrat text-[10px] font-bold tracking-[0.2em] uppercase text-neutral-500 hover:text-gold">
              Full Directory →
            </Link>
          </div>

          {/* Mega Menu Dropdown Panel */}
          {megaOpen && (
            <div className="absolute inset-x-0 top-full z-50 bg-white dark:bg-obsidian border-b border-gold/40 shadow-2xl">
              <div className="max-w-7xl mx-auto px-6 py-7 grid grid-cols-12 gap-6">
                <div className="col-span-9">
                  <p className="font-montserrat font-bold text-[10px] tracking-[0.3em] uppercase text-gold mb-4">
                    {megaOpen === 'men'
                      ? "MEN'S COLLECTION"
                      : megaOpen === 'women'
                      ? "WOMEN'S COLLECTION"
                      : 'COLLECTIONS, ACCESSORIES & OFFERS'}
                  </p>
                  <div className="grid grid-cols-3 gap-x-6 gap-y-2.5">
                    {activeMegaItems.map((item) => (
                      <Link
                        key={item.slug}
                        href={item.href}
                        onClick={() => setMegaOpen(null)}
                        className="group py-1.5 border-b border-neutral-100 dark:border-neutral-800/70 flex items-center justify-between text-xs font-poppins hover:text-gold"
                      >
                        <span className="font-medium">{item.label}</span>
                        <span className="text-[10px] text-neutral-400 group-hover:text-gold">→</span>
                      </Link>
                    ))}
                  </div>
                </div>
                <div className="col-span-3 bg-[#F7F7F7] dark:bg-neutral-900 p-5 flex flex-col justify-between border border-neutral-200 dark:border-neutral-800">
                  <div>
                    <p className="font-montserrat text-[10px] font-bold uppercase tracking-widest text-gold mb-2">
                      Explore Department
                    </p>
                    <h4 className="font-playfair text-xl font-semibold mb-2">
                      {megaOpen === 'men'
                        ? "All Men's Styles"
                        : megaOpen === 'women'
                        ? "All Women's Styles"
                        : 'Complete 96K Catalogue'}
                    </h4>
                    <p className="text-xs text-neutral-500">
                      Filter by size, colour, fabric, brand, and price comparison.
                    </p>
                  </div>
                  <Link
                    href={megaOpen === 'men' ? '/men' : megaOpen === 'women' ? '/women' : '/shop'}
                    onClick={() => setMegaOpen(null)}
                    className="btn-gold mt-4 py-2.5 text-[10px]"
                  >
                    View Department
                  </Link>
                </div>
              </div>
            </div>
          )}
        </nav>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="relative w-80 max-w-[85vw] bg-white dark:bg-obsidian h-full p-6 flex flex-col justify-between overflow-y-auto shadow-2xl">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-neutral-200 dark:border-neutral-800">
                <BrandLogo compact />
                <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close menu">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div>
                <p className="font-montserrat font-bold text-[10px] tracking-[0.25em] uppercase text-gold mb-2">MEN</p>
                <div className="grid grid-cols-2 gap-1.5 text-xs">
                  {MEN_MENU.map((m) => (
                    <Link key={m.slug} href={m.href} onClick={() => setMobileOpen(false)} className="py-1.5 hover:text-gold">
                      {m.label}
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                <p className="font-montserrat font-bold text-[10px] tracking-[0.25em] uppercase text-gold mb-2">WOMEN</p>
                <div className="grid grid-cols-2 gap-1.5 text-xs">
                  {WOMEN_MENU.map((w) => (
                    <Link key={w.slug} href={w.href} onClick={() => setMobileOpen(false)} className="py-1.5 hover:text-gold">
                      {w.label}
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                <p className="font-montserrat font-bold text-[10px] tracking-[0.25em] uppercase text-gold mb-2">MORE</p>
                <div className="grid grid-cols-2 gap-1.5 text-xs">
                  {MORE_MENU.map((x) => (
                    <Link key={x.slug} href={x.href} onClick={() => setMobileOpen(false)} className="py-1.5 hover:text-gold">
                      {x.label}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800 flex flex-col gap-2 text-xs font-montserrat uppercase tracking-wider">
                <Link href={user ? '/account/profile' : '/login'} onClick={() => setMobileOpen(false)} className="text-gold py-1">
                  {user ? `My Account (${user.name})` : 'Sign In / Register'}
                </Link>
                <Link href="/track-order" onClick={() => setMobileOpen(false)} className="py-1">Track Order</Link>
                <Link href="/admin/login" onClick={() => setMobileOpen(false)} className="py-1 text-neutral-500">Admin Portal</Link>
              </div>
            </div>

            <div className="pt-6 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
              <button type="button" onClick={toggleSound} className="text-xs font-montserrat uppercase tracking-wider flex items-center gap-2">
                {soundEnabled ? <Volume2 className="w-4 h-4 text-gold" /> : <VolumeX className="w-4 h-4" />}
                Sound: {soundEnabled ? 'ON' : 'OFF'}
              </button>
              <button type="button" onClick={toggleTheme} className="text-xs font-montserrat uppercase tracking-wider flex items-center gap-2">
                {theme === 'dark' ? <Sun className="w-4 h-4 text-gold" /> : <Moon className="w-4 h-4" />}
                {theme === 'dark' ? 'Light' : 'Dark'}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

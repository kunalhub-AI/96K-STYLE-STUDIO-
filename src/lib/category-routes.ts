export interface CategoryRouteConfig {
  slug: string;
  label: string;
  group: 'men' | 'women' | 'more';
  href: string;
  department?: 'men' | 'women';
  dbCategorySlug?: string;
  dbSubcategorySlug?: string;
  minDiscount?: number;
  sort?: string;
  description: string;
}

export const MEGA_MENU_CATEGORIES: CategoryRouteConfig[] = [
  // MEN (9)
  { slug: 't-shirts', label: 'T-Shirts', group: 'men', href: '/category/t-shirts', department: 'men', dbCategorySlug: 't-shirts', description: 'Heavyweight cotton, oversized, round-neck, and graphic men’s T-shirts.' },
  { slug: 'polo-t-shirts', label: 'Polo T-Shirts', group: 'men', href: '/category/polo-t-shirts', department: 'men', dbCategorySlug: 't-shirts', dbSubcategorySlug: 'polo', description: 'Mercerised knit and pique polo T-shirts with refined collar structure.' },
  { slug: 'formal-shirts', label: 'Formal Shirts', group: 'men', href: '/category/formal-shirts', department: 'men', dbCategorySlug: 'shirts', dbSubcategorySlug: 'formal', description: 'Crisp Egyptian cotton and fine twill formal dress shirts.' },
  { slug: 'casual-shirts', label: 'Casual Shirts', group: 'men', href: '/category/casual-shirts', department: 'men', dbCategorySlug: 'shirts', dbSubcategorySlug: 'linen', description: 'Breathable linen, cotton, checked, and resort casual shirts.' },
  { slug: 'jeans', label: 'Jeans', group: 'men', href: '/category/jeans', department: 'men', dbCategorySlug: 'jeans', description: 'Slim, tapered, straight, relaxed, and selvedge men’s denim.' },
  { slug: 'trousers-and-pants', label: 'Trousers & Pants', group: 'men', href: '/category/trousers-and-pants', department: 'men', dbCategorySlug: 'trousers-and-pants', description: 'Tailored pleated formal trousers, chinos, linen pants, and joggers.' },
  { slug: 'shorts', label: 'Shorts', group: 'men', href: '/category/shorts', department: 'men', dbCategorySlug: 'shorts', description: 'Tailored chino, cotton, cargo, and athletic men’s shorts.' },
  { slug: 'jackets', label: 'Jackets', group: 'men', href: '/category/jackets', department: 'men', dbCategorySlug: 'jackets', description: 'Structured suede bombers, leather, denim, and winter jackets.' },
  { slug: 'ethnic-wear', label: 'Ethnic Wear', group: 'men', href: '/category/ethnic-wear', department: 'men', dbCategorySlug: 'ethnic-and-traditional-wear', description: 'Royal kurtas, Pathani suits, sherwanis, and Nehru jackets.' },

  // WOMEN (10)
  { slug: 'women-t-shirts', label: "Women's T-Shirts", group: 'women', href: '/category/women-t-shirts', department: 'women', dbCategorySlug: 'women-t-shirts', description: 'Soft combed cotton basics, oversized, cropped, and polo women’s T-shirts.' },
  { slug: 'tops-and-tunics', label: 'Tops & Tunics', group: 'women', href: '/category/tops-and-tunics', department: 'women', dbCategorySlug: 'women-tops-tunics', description: 'Tailored peplum tops, satin blouses, and embroidered tunics.' },
  { slug: 'dresses', label: 'Dresses', group: 'women', href: '/category/dresses', department: 'women', dbCategorySlug: 'women-western-dresses', description: 'Evening midi, flowing maxi, wrap, A-line, and party dresses.' },
  { slug: 'kurtis', label: 'Kurtis', group: 'women', href: '/category/kurtis', department: 'women', dbCategorySlug: 'women-kurtis-kurtas', description: 'Embroidered straight, Anarkali, cotton office-wear, and festive kurtis.' },
  { slug: 'sarees', label: 'Sarees', group: 'women', href: '/category/sarees', department: 'women', dbCategorySlug: 'women-sarees', description: 'Banarasi, Paithani, Kanjivaram, organza, chiffon, and designer silk sarees.' },
  { slug: 'women-jeans-denim', label: 'Jeans & Denim', group: 'women', href: '/category/women-jeans-denim', department: 'women', dbCategorySlug: 'women-jeans-denim', description: 'High-waist, wide-leg, mom fit, straight, and flared women’s denim.' },
  { slug: 'palazzo', label: 'Palazzo', group: 'women', href: '/category/palazzo', department: 'women', dbCategorySlug: 'women-bottom-wear', dbSubcategorySlug: 'palazzo', description: 'Fluid wide-leg palazzos, cigarette trousers, and culottes.' },
  { slug: 'salwar-suits', label: 'Salwar Suits', group: 'women', href: '/category/salwar-suits', department: 'women', dbCategorySlug: 'women-salwar-suits', description: 'Anarkali, Punjabi Patiala, sharara, and embroidered salwar suits.' },
  { slug: 'lehenga-and-choli', label: 'Lehenga & Choli', group: 'women', href: '/category/lehenga-and-choli', department: 'women', dbCategorySlug: 'women-lehenga-choli', description: 'Bridal zari silk lehengas, wedding choli sets, and festive ensembles.' },
  { slug: 'western-wear', label: 'Western Wear', group: 'women', href: '/category/western-wear', department: 'women', dbCategorySlug: 'women-western-dresses', description: 'Contemporary western dresses, gowns, blazers, and co-ord sets.' },

  // MORE (8)
  { slug: 'new-arrivals', label: 'New Arrivals', group: 'more', href: '/new-arrivals', description: 'Latest seasonal releases across Men’s and Women’s collections.' },
  { slug: 'best-sellers', label: 'Best Sellers', group: 'more', href: '/best-sellers', description: 'Most-requested garments at 96K STYLE STUDIO.' },
  { slug: 'trending-products', label: 'Trending Products', group: 'more', href: '/trending', sort: 'popular', description: 'Top-trending styles by popularity and customer interest.' },
  { slug: 'accessories', label: 'Accessories', group: 'more', href: '/category/accessories', department: 'men', dbCategorySlug: 'watches-and-accessories', description: 'Full-grain leather belts, cufflinks, wallets, sunglasses, and essentials.' },
  { slug: 'shoes', label: 'Shoes', group: 'more', href: '/category/shoes', department: 'men', dbCategorySlug: 'footwear', description: 'Handcrafted leather loafers, formal dress shoes, sneakers, and boots.' },
  { slug: 'watches', label: 'Watches', group: 'more', href: '/category/watches', department: 'men', dbCategorySlug: 'watches-and-accessories', dbSubcategorySlug: 'watches', description: 'Luxury minimalist watches and curated timepieces.' },
  { slug: 'all-products', label: 'All Products', group: 'more', href: '/shop', description: 'Browse the complete 96K STYLE STUDIO catalogue.' },
  { slug: 'offers-and-discounts', label: 'Offers & Discounts', group: 'more', href: '/offers', minDiscount: 15, description: 'Curated discounts and special seasonal offers.' },
];

export function findCategoryRoute(slug: string): CategoryRouteConfig | undefined {
  return MEGA_MENU_CATEGORIES.find((c) => c.slug === slug);
}

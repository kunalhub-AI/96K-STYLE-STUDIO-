import type { Metadata, Viewport } from 'next';
import './globals.css';
import { StoreProvider } from '@/components/StoreProvider';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { FloatingActions } from '@/components/FloatingActions';
import { BUSINESS_INFO } from '@/lib/constants';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: '96K STYLE STUDIO — Luxury Men’s Fashion & Clothing Store',
    template: '%s | 96K STYLE STUDIO',
  },
  description:
    'Elevate Your Style. Discover tailored shirts, polos, trousers, jackets, and royal traditional menswear at 96K STYLE STUDIO, Narayangaon, Maharashtra.',
  keywords: [
    '96K STYLE STUDIO',
    'Mens Fashion Narayangaon',
    'Luxury Mens Clothing Maharashtra',
    'Formal Shirts',
    'Traditional Bandhgala',
    'Menswear E-Commerce India',
  ],
  manifest: '/manifest.json',
  icons: {
    icon: '/icon.svg',
    apple: '/icon.svg',
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: '96K STYLE STUDIO',
    title: '96K STYLE STUDIO — Elevate Your Style',
    description:
      'Discover luxury men’s fashion at 96K STYLE STUDIO. Shop formal shirts, casual shirts, polos, trousers, jackets, and traditional wear.',
    images: [{ url: '/images/store-interior.jpg', width: 1200, height: 675, alt: '96K STYLE STUDIO' }],
  },
  alternates: {
    canonical: '/',
  },
};

export const viewport: Viewport = {
  themeColor: '#101010',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'ClothingStore',
    name: BUSINESS_INFO.name,
    url: siteUrl,
    telephone: `+91-${BUSINESS_INFO.phone}`,
    image: `${siteUrl}/images/store-interior.jpg`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Shop No. 6, Shinde Market, Narayangaon, Bajar Peth Road',
      addressLocality: 'Narayangaon',
      addressRegion: 'Maharashtra',
      postalCode: '410504',
      addressCountry: 'IN',
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: BUSINESS_INFO.verifiedRating,
      bestRating: 5,
      ratingCount: 1,
    },
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&family=Playfair+Display:wght@400;500;600;700&family=Poppins:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
        />
        <StoreProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <FloatingActions />
        </StoreProvider>
      </body>
    </html>
  );
}

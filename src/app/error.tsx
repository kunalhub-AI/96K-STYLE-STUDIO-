'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';

export default function GlobalAppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('96K STYLE STUDIO App Error:', error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 py-20 text-center">
      <div className="max-w-lg luxury-card p-10 space-y-5">
        <p className="font-montserrat text-xs font-bold tracking-[0.3em] uppercase text-gold">
          96K STYLE STUDIO
        </p>
        <h1 className="font-playfair text-3xl font-semibold">Something went wrong</h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          We encountered a temporary issue while loading this page. Please try again or return to the storefront.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button type="button" onClick={reset} className="btn-gold">
            Try Again
          </button>
          <Link href="/" className="btn-outline">
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}

'use client';

import React from 'react';

export function BrandLogo({ compact = false, light = false }: { compact?: boolean; light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-3 select-none">
      <svg
        width={compact ? 36 : 42}
        height={compact ? 36 : 42}
        viewBox="0 0 128 128"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="128" height="128" rx="20" fill="#101010" />
        <rect x="8" y="8" width="112" height="112" rx="14" stroke="#D4AF37" strokeWidth="3" />
        <text
          x="64"
          y="74"
          textAnchor="middle"
          fontFamily="Georgia, serif"
          fontWeight="700"
          fontSize="44"
          letterSpacing="2"
          fill="#D4AF37"
        >
          96K
        </text>
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`font-playfair font-bold tracking-[0.18em] ${
            compact ? 'text-base' : 'text-lg sm:text-xl'
          } ${light ? 'text-white' : 'text-obsidian dark:text-white'}`}
        >
          96K <span className="gold-gradient-text">STYLE</span>
        </span>
        <span
          className={`font-montserrat text-[9px] tracking-[0.38em] uppercase mt-1 ${
            light ? 'text-beige' : 'text-neutral-500 dark:text-beige'
          }`}
        >
          STUDIO
        </span>
      </span>
    </span>
  );
}

export const COLOR_HEX_MAP: Record<string, string> = {
  black: '#141414',
  'obsidian black': '#101010',
  white: '#F8F8F6',
  'ivory white': '#F6F3EB',
  red: '#B91C1C',
  blue: '#1D4ED8',
  'deep indigo': '#1E3A5F',
  navy: '#172554',
  green: '#15803D',
  pink: '#DB2777',
  yellow: '#CA8A04',
  maroon: '#7F1D1D',
  purple: '#6B21A8',
  beige: '#D8C3A5',
  'champagne beige': '#E5D3B3',
  brown: '#78350F',
  charcoal: '#374151',
};

export function getColorHex(colorName: string): string {
  const key = colorName.toLowerCase().trim();
  if (COLOR_HEX_MAP[key]) return COLOR_HEX_MAP[key];
  for (const [k, v] of Object.entries(COLOR_HEX_MAP)) {
    if (key.includes(k)) return v;
  }
  return '#101010';
}

export function normalizeColorBucket(colorName: string): string {
  const c = colorName.toLowerCase();
  if (c.includes('black') || c.includes('obsidian') || c.includes('charcoal')) return 'black';
  if (c.includes('white') || c.includes('ivory')) return 'white';
  if (c.includes('maroon') || c.includes('burgundy') || c.includes('wine')) return 'maroon';
  if (c.includes('red') || c.includes('crimson')) return 'red';
  if (c.includes('blue') || c.includes('indigo') || c.includes('navy')) return 'blue';
  if (c.includes('green') || c.includes('emerald') || c.includes('olive')) return 'green';
  if (c.includes('pink') || c.includes('rose')) return 'pink';
  if (c.includes('yellow') || c.includes('gold') || c.includes('mustard')) return 'yellow';
  if (c.includes('purple') || c.includes('violet') || c.includes('lavender')) return 'purple';
  if (c.includes('brown') || c.includes('tan') || c.includes('espresso') || c.includes('taupe')) return 'brown';
  if (c.includes('beige') || c.includes('sand') || c.includes('champagne') || c.includes('cream')) return 'beige';
  return 'black';
}

const ETHNIC_WOMEN_SLUGS = new Set([
  'women-sarees',
  'women-salwar-suits',
  'women-kurtis-kurtas',
  'women-lehenga-choli',
  'women-dupattas-stoles',
  'women-traditional-festive',
  'women-blouses',
]);

const BOTTOM_MEN_SLUGS = new Set([
  'jeans',
  'trousers-and-pants',
  'suits-and-blazers',
  'ethnic-and-traditional-wear',
  'wedding-and-party-wear',
  'footwear',
]);

export function resolveVariantImage(department: string, categorySlug: string, colorName: string): string {
  const bucket = normalizeColorBucket(colorName);
  if (department === 'women') {
    const isEthnic = ETHNIC_WOMEN_SLUGS.has(categorySlug);
    if (isEthnic) {
      const allowed = ['maroon', 'red', 'beige', 'white', 'pink', 'green', 'blue', 'purple', 'yellow', 'black'];
      const chosen = allowed.includes(bucket) ? bucket : 'maroon';
      return `/images/variants/women-ethnic-${chosen}.jpg`;
    } else {
      const allowed = ['black', 'white', 'beige', 'pink', 'blue', 'red', 'green', 'maroon', 'purple', 'brown', 'yellow'];
      const chosen = allowed.includes(bucket) ? bucket : 'black';
      return `/images/variants/women-western-${chosen}.jpg`;
    }
  } else {
    const isBottom = BOTTOM_MEN_SLUGS.has(categorySlug);
    if (isBottom) {
      const allowed = ['black', 'blue', 'beige', 'brown', 'maroon', 'white'];
      if (allowed.includes(bucket)) {
        return `/images/variants/men-bottom-${bucket}.jpg`;
      }
    }
    const allowedTop = ['black', 'white', 'blue', 'red', 'green', 'beige', 'brown', 'maroon', 'pink', 'yellow'];
    const chosen = allowedTop.includes(bucket) ? bucket : 'black';
    return `/images/variants/men-top-${chosen}.jpg`;
  }
}

export const MARQUEE_HOVER_PHRASES_POOL = [
  'Shopify Developer',
  'Shopify Store Development',
  'Custom Shopify Themes',
  'Shopify Liquid Expert',
  'E-commerce Development',
  'Shopify App Integration',
  'Headless Shopify',
  'Storefront Optimization',
  'Custom Liquid Sections',
  'Shopify UI/UX Development',
  'Performance Optimization',
  'Conversion-Focused Design',
]

const rotate = (items, offset) => [...items.slice(offset), ...items.slice(0, offset)]

/** Line 1 — RTL */
export const MARQUEE_HOVER_PHRASES = MARQUEE_HOVER_PHRASES_POOL

/** Line 2 — LTR (offset for variety) */
export const MARQUEE_HOVER_PHRASES_LINE_2 = rotate(MARQUEE_HOVER_PHRASES_POOL, 4)

/** Line 3 — RTL (offset for variety) */
export const MARQUEE_HOVER_PHRASES_LINE_3 = rotate(MARQUEE_HOVER_PHRASES_POOL, 8)

export function marqueeHoverLabel(phrases) {
  return phrases.map((p) => p.toUpperCase()).join('   —   ')
}
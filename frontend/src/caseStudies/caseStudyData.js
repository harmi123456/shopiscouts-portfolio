/** Sample case study content — illustrative project write-ups, not verified client metrics. */

export const CASE_STUDY_SLUGS = ['hipromine', 'sawicki-legal', 'mastercard-music']

const CASE_STUDIES = {
  hipromine: {
    slug: 'hipromine',
    title: 'HiProMine',
    tag: 'Shopify · Performance',
    kind: 'Theme direction & homepage system, 2025',
    sampleNote:
      'Sample case study — project narrative is illustrative; names and metrics are not from a verified client engagement.',
    seoTitle: 'HiProMine — Shopify theme & performance (sample case study) · Jay Varmora',
    seoDescription:
      'Sample write-up: custom Shopify homepage sections, image discipline, and editor-friendly theme structure for a supplements brand storefront.',
    heroImage: '/assets/latest-work/hipromine.webp',
    overview:
      'HiProMine needed a storefront that felt credible for a regulated category while staying fast on mobile. The focus was a clear homepage story, product discovery, and a theme the merchant could adjust without developer help.',
    challenge: [
      'Heavy lifestyle imagery slowed first paint on the homepage.',
      'Merchandising blocks were hard to reorder in the editor.',
      'Product cards did not surface key trust details above the fold on mobile.',
    ],
    approach: [
      'Mapped homepage sections to Online Store 2.0 schemas with sensible defaults and inline guidance in the theme editor.',
      'Standardized image widths and lazy-loading rules across hero, collection grids, and featured product rows.',
      'Tightened typography and spacing on PDP-adjacent promo modules so CTAs stayed visible on small screens.',
    ],
    deliverables: [
      'Custom homepage and collection section set',
      'Theme performance pass on fonts, images, and third-party script loading',
      'Handoff notes for the client team on section usage and image specs',
    ],
    category: 'Shopify development',
  },
  'sawicki-legal': {
    slug: 'sawicki-legal',
    title: 'Sawicki Legal',
    tag: 'Redesign · CRO',
    kind: 'Service-site structure & UX, 2025',
    sampleNote:
      'Sample case study — illustrative redesign narrative; not a published client metric report.',
    seoTitle: 'Sawicki Legal — redesign & conversion-focused UX (sample) · Jay Varmora',
    seoDescription:
      'Sample write-up: service page hierarchy, consultation CTAs, and readable content layout for a professional services site.',
    heroImage: '/assets/latest-work/sawicki-legal.webp',
    overview:
      'A law practice site needed clearer service positioning and fewer dead ends for visitors comparing practice areas. The work centered on page structure, scannable copy blocks, and consistent consultation prompts.',
    challenge: [
      'Practice area pages buried the primary contact action.',
      'Long-form content was difficult to scan on mobile.',
      'Navigation did not reflect how prospects actually browse services.',
    ],
    approach: [
      'Restructured top-level navigation around intent-based service groupings.',
      'Introduced repeatable content modules: summary, credentials, FAQs, and a single primary CTA per template.',
      'Adjusted spacing, heading rhythm, and anchor links so mobile readers could jump to the contact block quickly.',
    ],
    deliverables: [
      'Template system for service and team pages',
      'Updated homepage and practice-area layouts',
      'Content placement guidelines for future pages',
    ],
    category: 'Redesign & CRO',
  },
  'mastercard-music': {
    slug: 'mastercard-music',
    title: 'Mastercard Music',
    tag: 'Product design',
    kind: 'Editorial product storytelling, 2025',
    sampleNote:
      'Sample case study — conceptual product narrative work, not a live Shopify storefront engagement.',
    seoTitle: 'Mastercard Music — product storytelling (sample case study) · Jay Varmora',
    seoDescription:
      'Sample write-up: editorial layout, product narrative, and visual hierarchy for a campaign-style product experience.',
    heroImage: '/assets/latest-work/mastercard-music.webp',
    overview:
      'A campaign-led product experience needed a strong editorial rhythm: hero story, feature beats, and media moments that could adapt across breakpoints without losing hierarchy.',
    challenge: [
      'Multiple story beats competed for attention in the first screen.',
      'Media and text blocks were not consistent across breakpoints.',
      'Component spacing did not scale cleanly between desktop and mobile art direction.',
    ],
    approach: [
      'Defined a vertical story flow with one primary message per viewport band.',
      'Built a modular component set for quotes, stats-style callouts, and media frames with shared spacing tokens.',
      'Documented type scale and image aspect ratios so future pages could reuse the same system.',
    ],
    deliverables: [
      'Responsive layout system for editorial product pages',
      'Component library for story sections and media blocks',
      'Sample page compositions for desktop and mobile',
    ],
    category: 'Product design',
  },
}

export function getCaseStudy(slug) {
  if (!slug) return null
  return CASE_STUDIES[slug] ?? null
}

export function isCaseStudySlug(slug) {
  return slug in CASE_STUDIES
}
import { isCaseStudySlug } from '../../caseStudies/caseStudyData.js'

export const LATEST_WORK_INTRO =
  'Selected work across Shopify storefronts, redesigns, and product-focused builds. Three sample case studies are written up in more detail; other cards link to external references.'

export const LATEST_WORK_PROJECTS = [
  {
    slug: 'hipromine',
    title: 'HiProMine',
    tag: 'Shopify · Performance',
    kind: 'Theme direction & homepage system, 2025',
    outcome:
      'Homepage section system with tighter image rules and editor-friendly blocks for a supplements storefront.',
    linkLabel: 'View case study',
    image: '/assets/latest-work/hipromine.webp',
    videoStem: 'hipromine.73532c7e',
    href: 'https://melon.studio/work/hipromine',
    caseStudySlug: 'hipromine',
  },
  {
    slug: 'sawicki-legal',
    title: 'Sawicki Legal',
    tag: 'Redesign · CRO',
    kind: 'Service-site structure & UX, 2025',
    outcome:
      'Practice-area templates with a single consultation path and scannable long-form content on mobile.',
    linkLabel: 'View case study',
    image: '/assets/latest-work/sawicki-legal.webp',
    videoStem: 'sawicki-legal.3a81741e',
    href: 'https://melon.studio/work/sawicki-legal',
    caseStudySlug: 'sawicki-legal',
  },
  {
    slug: 'mastercard-music',
    title: 'Mastercard Music',
    tag: 'Product design',
    kind: 'Editorial product storytelling, 2025',
    outcome:
      'Campaign-style page rhythm with modular story sections and consistent spacing across breakpoints.',
    linkLabel: 'View case study',
    image: '/assets/latest-work/mastercard-music.webp',
    videoStem: 'mastercard-music.74b4874e',
    href: 'https://melon.studio/work/mastercard-music',
    caseStudySlug: 'mastercard-music',
  },
  {
    slug: 'allaces-games',
    title: 'All Aces Games',
    tag: 'Brand · Web',
    kind: 'Brand and website, 2026',
    outcome:
      'Commerce-forward layout with bold merchandising zones and a flexible promo band for seasonal drops.',
    linkLabel: 'View project',
    image: '/assets/latest-work/all-aces-games.webp',
    videoStem: 'allaces-games.798ce7ca',
    href: 'https://melon.studio/work/allaces-games',
    caseStudySlug: null,
  },
  {
    slug: 'onedynamics',
    title: 'oneDynamics',
    tag: 'Company site',
    kind: 'Company website, 2026',
    outcome:
      'Positioning-led homepage with a clear product story and secondary paths for technical readers.',
    linkLabel: 'View project',
    image: '/assets/latest-work/onedynamics.webp',
    videoStem: 'onedynamics.5d1013f1',
    href: 'https://melon.studio/work/onedynamics',
    caseStudySlug: null,
  },
  {
    slug: 'huuuge-games',
    title: 'Huuuge Games',
    tag: 'Games · Web',
    kind: 'Games website, 2024',
    outcome:
      'High-energy landing modules built for campaign swaps without rebuilding the whole page each time.',
    linkLabel: 'View project',
    image: '/assets/latest-work/huuuge-games.webp',
    videoStem: 'huuuge-games.d28103a2',
    href: 'https://melon.studio/work/huuuge-games',
    caseStudySlug: null,
  },
  {
    slug: 'ipg-interact',
    title: 'Interact',
    tag: 'Redesign concept',
    kind: 'Redesign concept, 2025',
    outcome:
      'UX exploration for dense product flows — navigation depth, filters, and progressive disclosure patterns.',
    linkLabel: 'View project',
    image: '/assets/latest-work/interact.webp',
    videoStem: 'ipg-interact.2a67d51b',
    href: 'https://melon.studio/work/ipg-interact',
    caseStudySlug: null,
  },
]

LATEST_WORK_PROJECTS.forEach((project) => {
  if (project.caseStudySlug && !isCaseStudySlug(project.caseStudySlug)) {
    project.caseStudySlug = null
  }
})
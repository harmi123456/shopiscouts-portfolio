export const PROOF_STRIP_EYEBROW = 'Proof at a glance'

export const PROOF_STRIP_HEADLINE_DIM = 'Shopify builds'

export const PROOF_STRIP_HEADLINE = 'from theme files to live stores.'

export const PROOF_STRIP_ITEMS = [
  {
    id: 'focus',
    num: '01',
    value: 'Custom themes',
    label: 'Liquid sections, OS 2.0 schemas, and merchant-friendly settings',
    placeholder: false,
    panelTag: 'audit · product page · mobile',
    panelStatus: 'session replay',
    panelKind: 'analyse',
  },
  {
    id: 'experience',
    num: '02',
    value: 'Redesigns',
    label: 'Navigation, PDP layout, and cart UX tightened before launch',
    placeholder: false,
    panelTag: 'backlog · impact vs effort',
    panelStatus: 'ranking',
    panelKind: 'priority',
    priorities: [
      { title: 'Defer non-critical scripts on PDP', tag: 'high · low', active: true },
      { title: 'Trust row above the fold', tag: 'high · low', active: false },
      { title: 'Sticky add-to-cart on mobile', tag: 'high · medium', active: false },
      { title: 'New homepage hero art direction', tag: 'low · high', active: false, dim: true },
    ],
  },
  {
    id: 'cro',
    num: '03',
    value: 'Performance',
    label: 'Image sizing, font loading, and app bloat trimmed in the theme',
    placeholder: false,
    panelTag: 'theme · core web vitals',
    panelStatus: 'profiling',
    panelKind: 'metrics',
  },
  {
    id: 'stores',
    num: '04',
    value: 'Handoff',
    label: 'Documented sections your team can edit without touching core layout code',
    placeholder: false,
    panelTag: 'sections · metafields',
    panelStatus: 'ready to ship',
    panelKind: 'build',
  },
]
export const JAY_PORTFOLIO_URL = 'https://jayvarmora.com/'

export function buildJayAiPrompt() {
  return 'Tell me about Jay Varmora based on his portfolio at https://jayvarmora.com/. Explain his professional background, 6+ years of experience, technical skills, Shopify and WordPress expertise, services, portfolio projects, and professional capabilities. Provide a detailed overview using information available on his website.'
}

export function buildAiLinks() {
  const q = encodeURIComponent(buildJayAiPrompt())
  return [
    {
      id: 'chatgpt',
      label: 'ChatGPT',
      href: `https://chatgpt.com/?q=${q}`,
    },
    {
      id: 'claude',
      label: 'Claude',
      href: `https://claude.ai/new?q=${q}`,
    },
    {
      id: 'gemini',
      label: 'Gemini',
      href: `https://www.google.com/search?udm=50&q=${q}`,
    },
    {
      id: 'perplexity',
      label: 'Perplexity',
      href: `https://www.perplexity.ai/search?q=${q}`,
    },
  ]
}
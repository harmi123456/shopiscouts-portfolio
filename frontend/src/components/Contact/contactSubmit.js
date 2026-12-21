function resolveContactEndpoint() {
  const base = import.meta.env.VITE_API_URL?.trim().replace(/\/$/, '')
  if (base) return `${base}/api/contact`
  if (import.meta.env.DEV) return '/api/contact'
  throw new Error(
    'VITE_API_URL is not configured. Set it in Vercel environment variables and redeploy.',
  )
}

export async function submitContactForm({ name, email, phone, message }) {
  const endpoint = resolveContactEndpoint()

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ name, email, phone, message }),
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok || data?.success === false) {
    throw new Error(data?.message || 'Request failed')
  }

  return data
}
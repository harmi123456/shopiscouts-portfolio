const DEFAULT_CONTACT_ENDPOINT = '/api/contact'

const ENDPOINT = import.meta.env.VITE_CONTACT_API_URL?.trim() || DEFAULT_CONTACT_ENDPOINT

export async function submitContactForm({ name, email, phone, message }) {
  const response = await fetch(ENDPOINT, {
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
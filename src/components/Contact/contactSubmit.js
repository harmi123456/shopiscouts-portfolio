const ENDPOINT = 'https://formsubmit.co/ajax/jayvarmora16@gmail.com'

export async function submitContactForm({ name, email, message }) {
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      name,
      email,
      message,
      _subject: 'New message from portfolio',
      _template: 'table',
    }),
  })

  if (!response.ok) {
    throw new Error('Request failed')
  }

  const data = await response.json()
  if (data?.success === 'false') {
    throw new Error('Rejected')
  }

  return data
}
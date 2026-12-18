const RESEND_API_URL = 'https://api.resend.com/emails'

export async function sendViaResend({ from, to, replyTo, subject, text, html }) {
  const apiKey = process.env.RESEND_API_KEY?.trim()
  if (!apiKey) {
    const error = new Error('RESEND_API_KEY is not configured.')
    error.code = 'RESEND_NOT_CONFIGURED'
    error.status = 503
    throw error
  }

  const response = await fetch(RESEND_API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: Array.isArray(to) ? to : [to],
      reply_to: replyTo,
      subject,
      text,
      html,
    }),
  })

  const payload = await response.json().catch(() => ({}))

  if (!response.ok) {
    const error = new Error(payload?.message || 'Email provider rejected the request.')
    error.code = 'RESEND_SEND_FAILED'
    error.status = 502
    throw error
  }

  return { id: payload?.id ?? null }
}
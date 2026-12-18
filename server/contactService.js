import { buildContactEmailHtml, buildContactEmailText } from './emailTemplate.js'
import { deliverEmail, resolveFromAddress } from './deliverEmail.js'

export const DEFAULT_RECIPIENT = 'harmipagada4@gmail.com'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^[\d\s+().-]{7,24}$/

export function validateContactPayload(body) {
  const name = typeof body?.name === 'string' ? body.name.trim() : ''
  const email = typeof body?.email === 'string' ? body.email.trim() : ''
  const phone = typeof body?.phone === 'string' ? body.phone.trim() : ''
  const message = typeof body?.message === 'string' ? body.message.trim() : ''

  if (!name || name.length > 200) {
    const error = new Error('Name is required.')
    error.status = 400
    throw error
  }
  if (!email || !EMAIL_RE.test(email) || email.length > 320) {
    const error = new Error('A valid email address is required.')
    error.status = 400
    throw error
  }
  if (!phone || !PHONE_RE.test(phone)) {
    const error = new Error('A valid contact number is required.')
    error.status = 400
    throw error
  }
  if (!message || message.length > 8000) {
    const error = new Error('Message is required.')
    error.status = 400
    throw error
  }

  return { name, email, phone, message }
}

export async function sendContactEmail({ name, email, phone, message }) {
  const to = process.env.CONTACT_TO_EMAIL?.trim() || DEFAULT_RECIPIENT
  const fromAddress = resolveFromAddress()
  const fromName = process.env.CONTACT_FROM_NAME?.trim() || 'Jay Varmora Portfolio'

  if (!fromAddress) {
    const error = new Error('CONTACT_FROM_EMAIL is not configured on the server.')
    error.status = 500
    throw error
  }

  const submittedAt = new Date()
  const subject = 'Jay Varmora — Contact form'

  await deliverEmail({
    fromName,
    fromAddress,
    to,
    replyTo: email,
    subject,
    text: buildContactEmailText({ name, email, phone, message, submittedAt }),
    html: buildContactEmailHtml({ subject, name, email, phone, message, submittedAt }),
  })

  return { success: true, message: 'Mail has been sent.' }
}
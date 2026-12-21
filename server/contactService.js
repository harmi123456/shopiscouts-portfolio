import { getContactMailConfig } from './contactEnv.js'
import { buildContactEmailHtml, buildContactEmailText } from './emailTemplate.js'
import { assertMailDeliveryAvailable, deliverEmail } from './deliverEmail.js'

export { DEFAULT_CONTACT_TO as DEFAULT_RECIPIENT } from './contactEnv.js'

export const CONTACT_SUBJECT = 'New Portfolio Contact Submission'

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
  assertMailDeliveryAvailable()

  const { to, fromName } = getContactMailConfig()
const fromAddress = email
  const submittedAt = new Date()

  await deliverEmail({
    fromName,
    fromAddress,
    to,
    replyTo: email,
    subject: CONTACT_SUBJECT,
    text: buildContactEmailText({
      subject: CONTACT_SUBJECT,
      name,
      email,
      phone,
      message,
      submittedAt,
    }),
    html: buildContactEmailHtml({
      subject: CONTACT_SUBJECT,
      name,
      email,
      phone,
      message,
      submittedAt,
    }),
  })

  return { success: true, message: 'Mail has been sent.' }
}
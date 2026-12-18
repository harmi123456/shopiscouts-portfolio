import nodemailer from 'nodemailer'

export const DEFAULT_RECIPIENT = 'jayvarmora16@gmail.com'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function requireEnv(name) {
  const value = process.env[name]?.trim()
  if (!value) {
    const error = new Error(`${name} is not configured on the server.`)
    error.status = 500
    throw error
  }
  return value
}

function getMailer() {
  const host = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com'
  const port = Number(process.env.SMTP_PORT || 465)
  const secure = process.env.SMTP_SECURE !== 'false'
  const user = requireEnv('SMTP_USER')
  const pass = requireEnv('SMTP_PASS')

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  })
}

export function validateContactPayload(body) {
  const name = typeof body?.name === 'string' ? body.name.trim() : ''
  const email = typeof body?.email === 'string' ? body.email.trim() : ''
  const message = typeof body?.message === 'string' ? body.message.trim() : ''

  if (!name || name.length > 200) {
    const error = new Error('Invalid name.')
    error.status = 400
    throw error
  }
  if (!email || !EMAIL_RE.test(email) || email.length > 320) {
    const error = new Error('Invalid email.')
    error.status = 400
    throw error
  }
  if (!message || message.length > 8000) {
    const error = new Error('Invalid message.')
    error.status = 400
    throw error
  }

  return { name, email, message }
}

export async function sendContactEmail({ name, email, message }) {
  const to = process.env.CONTACT_TO_EMAIL?.trim() || DEFAULT_RECIPIENT
  const from = process.env.CONTACT_FROM_EMAIL?.trim() || process.env.SMTP_USER?.trim()
  if (!from) {
    const error = new Error('SMTP_USER is not configured on the server.')
    error.status = 500
    throw error
  }

  const transporter = getMailer()
  const subject = `New portfolio contact from ${name}`

  const text = [
    'New message from your portfolio contact form',
    '',
    `Name: ${name}`,
    `Email: ${email}`,
    '',
    'Message:',
    message,
  ].join('\n')

  const html = `
    <p><strong>New message from your portfolio contact form</strong></p>
    <p><strong>Name:</strong> ${escapeHtml(name)}</p>
    <p><strong>Email:</strong> <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></p>
    <p><strong>Message:</strong></p>
    <p style="white-space:pre-wrap">${escapeHtml(message)}</p>
  `

  await transporter.sendMail({
    from,
    to,
    replyTo: email,
    subject,
    text,
    html,
  })

  return { success: true }
}

function escapeHtml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}
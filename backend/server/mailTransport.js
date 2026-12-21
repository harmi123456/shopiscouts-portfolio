import nodemailer from 'nodemailer'

export function getSmtpConfig() {
  const host = process.env.SMTP_HOST?.trim()
  const port = Number(process.env.SMTP_PORT || 587)
  const secure = process.env.SMTP_SECURE === 'true'
  const user = process.env.SMTP_USER?.trim()
  const pass = process.env.SMTP_PASS

  return { host, port, secure, user, pass }
}

export function isSmtpConfigured() {
  const { host, user, pass } = getSmtpConfig()
  return Boolean(host && user && pass)
}

export function createSmtpTransport() {
  if (!isSmtpConfigured()) {
    const error = new Error('SMTP is not configured on the server.')
    error.code = 'SMTP_UNAVAILABLE'
    error.status = 503
    throw error
  }

  const { host, port, secure, user, pass } = getSmtpConfig()

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  })
}
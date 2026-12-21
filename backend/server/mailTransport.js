import nodemailer from 'nodemailer'
import { logSmtpError } from './smtpDiagnostics.js'

export function getSmtpConfig() {
  const host = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com'
  const port = Number(process.env.SMTP_PORT || 587)
  const secure = process.env.SMTP_SECURE === 'true'
  const user = process.env.SMTP_USER?.trim() || ''
  const pass = typeof process.env.SMTP_PASS === 'string' ? process.env.SMTP_PASS.trim() : ''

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
  const isGmail = host === 'smtp.gmail.com' || host.endsWith('.gmail.com')

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
    connectionTimeout: 20_000,
    greetingTimeout: 20_000,
    socketTimeout: 30_000,
    ...(isGmail && port === 587 && !secure ? { requireTLS: true } : {}),
  })
}

export async function verifySmtpConnection() {
  if (!isSmtpConfigured()) {
    return { ok: false, reason: 'SMTP is not fully configured (SMTP_HOST, SMTP_USER, SMTP_PASS).' }
  }

  const transporter = createSmtpTransport()
  try {
    await transporter.verify()
    return { ok: true }
  } catch (error) {
    logSmtpError('verify failed', error)
    return {
      ok: false,
      reason: error?.message || 'SMTP verify failed',
      code: error?.code,
      responseCode: error?.responseCode,
    }
  } finally {
    transporter.close()
  }
}
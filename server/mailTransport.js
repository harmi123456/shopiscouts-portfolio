import fs from 'node:fs'
import nodemailer from 'nodemailer'

const DEFAULT_SENDMAIL_PATHS = [
  process.env.SENDMAIL_PATH,
  '/usr/sbin/sendmail',
  '/usr/bin/sendmail',
  '/sbin/sendmail',
].filter(Boolean)

export function resolveSendmailPath() {
  for (const candidate of DEFAULT_SENDMAIL_PATHS) {
    try {
      if (candidate && fs.existsSync(candidate)) return candidate
    } catch {
      // ignore
    }
  }
  return null
}

/** @deprecated Use getEmailDeliveryStatus from deliverEmail.js */
export function getMailTransportStatus() {
  const path = resolveSendmailPath()
  return {
    mode: 'sendmail',
    available: Boolean(path),
    path: path ?? null,
  }
}

export function createSendmailTransport() {
  const path = resolveSendmailPath()
  if (!path) {
    const error = new Error(
      'Sendmail is not available on this server. Configure SENDMAIL_PATH or deploy to hosting with a local MTA (for example cPanel/shared hosting with PHP mail()).',
    )
    error.code = 'SENDMAIL_UNAVAILABLE'
    error.status = 503
    throw error
  }

  return nodemailer.createTransport({
    sendmail: true,
    newline: 'unix',
    path,
  })
}
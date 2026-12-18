import fs from 'node:fs'
import nodemailer from 'nodemailer'

const CANDIDATE_SENDMAIL_PATHS = [
  process.env.SENDMAIL_PATH,
  '/usr/sbin/sendmail',
  '/usr/bin/sendmail',
  '/sbin/sendmail',
].filter(Boolean)

export function resolveSendmailPath() {
  for (const candidate of CANDIDATE_SENDMAIL_PATHS) {
    try {
      if (candidate && fs.existsSync(candidate)) return candidate
    } catch {
      // ignore
    }
  }
  return null
}

export function createSendmailTransport() {
  const path = resolveSendmailPath()
  if (!path) {
    const error = new Error('Sendmail is not available on this server.')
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
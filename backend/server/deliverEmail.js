import { getContactMailConfig } from './contactEnv.js'
import {
  createSmtpTransport,
  isSmtpConfigured,
  verifySmtpConnection,
} from './mailTransport.js'
import { enrichSmtpSendError, logSmtpError } from './smtpDiagnostics.js'

/**
 * Public shape for GET /api/contact-status
 */
export function getMailStatusForApi() {
  if (!isSmtpConfigured()) {
    return {
      available: false,
      transport: 'smtp',
      reason: 'SMTP is not fully configured (SMTP_HOST, SMTP_USER, SMTP_PASS).',
    }
  }

  const { fromAddress } = getContactMailConfig()
  if (!fromAddress) {
    return {
      available: false,
      transport: 'smtp',
      reason: 'CONTACT_FROM_EMAIL or SMTP_USER is not configured on the server.',
    }
  }

  return {
    available: true,
    transport: 'smtp',
    reason: null,
  }
}

export async function getMailStatusForApiVerified() {
  const base = getMailStatusForApi()
  if (!base.available) return base

  const verified = await verifySmtpConnection()
  if (verified.ok) return base

  return {
    available: false,
    transport: 'smtp',
    reason: verified.reason || 'SMTP connection verification failed.',
    verifyCode: verified.code,
    verifyResponseCode: verified.responseCode,
  }
}

export function assertMailDeliveryAvailable() {
  const status = getMailStatusForApi()
  if (status.available) return

  const error = new Error(status.reason || 'Email delivery is unavailable.')
  if (status.reason?.includes('CONTACT_FROM_EMAIL') || status.reason?.includes('SMTP_USER')) {
    error.code = 'CONTACT_FROM_EMAIL_MISSING'
    error.status = 500
    throw error
  }
  error.code = 'SMTP_UNAVAILABLE'
  error.status = 503
  throw error
}

function formatFrom(fromName, fromAddress) {
  const safeName = String(fromName || 'Portfolio Contact').replace(/[\r\n"]/g, '')
  const safeAddress = String(fromAddress || '').trim()

  if (!safeAddress || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(safeAddress)) {
    const error = new Error('Invalid sender email address.')
    error.code = 'INVALID_SENDER_EMAIL'
    error.status = 500
    throw error
  }

  return `"${safeName}" <${safeAddress}>`
}

export async function deliverEmail({ fromName, fromAddress, to, replyTo, subject, text, html }) {
  assertMailDeliveryAvailable()

  if (!fromAddress) {
    const error = new Error('CONTACT_FROM_EMAIL is not configured on the server.')
    error.code = 'CONTACT_FROM_EMAIL_MISSING'
    error.status = 500
    throw error
  }

  const transporter = createSmtpTransport()
  const from = formatFrom(fromName, fromAddress)

  try {
    const result = await transporter.sendMail({
      from,
      to,
      replyTo,
      subject,
      text,
      html,
    })
    return { id: result.messageId ?? null }
  } catch (error) {
    logSmtpError('sendMail failed', error)
    throw enrichSmtpSendError(error)
  } finally {
    transporter.close()
  }
}

export { verifySmtpConnection } from './mailTransport.js'
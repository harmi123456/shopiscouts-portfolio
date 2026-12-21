import { getContactMailConfig } from './contactEnv.js'
import { createSendmailTransport, resolveSendmailPath } from './mailTransport.js'
import { isCpanelRuntime, isLocalWindowsDev, isVercelServerless } from './runtime.js'

const LOCAL_WINDOWS_REASON =
  'Local Windows development does not use sendmail. Deploy the contact API on cPanel to send email.'

/**
 * Public shape for GET /api/contact-status
 */

export function getMailStatusForApi() {
  if (isVercelServerless()) {
    return {
      available: false,
      transport: 'sendmail',
      reason: 'Contact API cannot run on serverless hosting; use cPanel Node.js with sendmail.',
    }
  }

  if (isLocalWindowsDev()) {
    return {
      available: false,
      transport: 'sendmail',
      reason: LOCAL_WINDOWS_REASON,
    }
  }

  const sendmailPath = resolveSendmailPath()

  if (sendmailPath) {
    return {
      available: true,
      transport: 'sendmail',
      reason: null,
    }
  }

  return {
    available: false,
    transport: 'sendmail',
    reason: 'Sendmail executable not found',
  }
}



/** @deprecated Use getMailStatusForApi for HTTP responses */
export function getEmailDeliveryStatus() {
  const api = getMailStatusForApi()
  const sendmailPath = isLocalWindowsDev() ? null : resolveSendmailPath()
  return {
    ...api,
    provider: api.transport,
    runtime: isVercelServerless() ? 'vercel-serverless' : isCpanelRuntime() ? 'cpanel-node' : 'node',
    sendmailPath: sendmailPath ?? null,
    reason: api.reason ?? undefined,
  }
}

export function assertMailDeliveryAvailable() {
  const status = getMailStatusForApi()
  if (status.available) return

  const error = new Error(status.reason || 'Email delivery is unavailable.')
  if (isLocalWindowsDev()) {
    error.code = 'MAIL_UNAVAILABLE_LOCAL'
    error.status = 503
    throw error
  }
  if (isVercelServerless()) {
    error.code = 'MAIL_UNAVAILABLE_VERCEL'
    error.status = 503
    throw error
  }
  if (status.reason?.includes('CONTACT_FROM_EMAIL')) {
    error.code = 'CONTACT_FROM_EMAIL_MISSING'
    error.status = 500
    throw error
  }
  error.code = 'SENDMAIL_UNAVAILABLE'
  error.status = 503
  throw error
}

function formatFrom(fromName, fromAddress) {
  const safeName = String(fromName || 'Portfolio Contact').replace(/[\r\n"]/g, '')
  const safeAddress = String(fromAddress || '').trim()

  if (!safeAddress || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(safeAddress)) {
    const error = new Error('Invalid sender email address.')
    error.code = 'INVALID_SENDER_EMAIL'
    error.status = 400
    throw error
  }

  return `"${safeName}" <${safeAddress}>`
}

export async function deliverEmail({ fromName, fromAddress, to, replyTo, subject, text, html }) {
  assertMailDeliveryAvailable()

  // if (!fromAddress) {
  //   const error = new Error('CONTACT_FROM_EMAIL is not configured on the server.')
  //   error.code = 'CONTACT_FROM_EMAIL_MISSING'
  //   error.status = 500
  //   throw error
  // }

  const transporter = createSendmailTransport()
  const from = formatFrom(fromName, fromAddress)
  const result = await transporter.sendMail({
    from,
    to,
    replyTo,
    subject,
    text,
    html,
  })

  return { id: result.messageId ?? null }
}

export { isCpanelRuntime, isLocalWindowsDev, isVercelServerless } from './runtime.js'
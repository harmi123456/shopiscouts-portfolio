import { getContactMailConfig } from './contactEnv.js'
import { isResendConfigured, getResendClient } from './resendClient.js'
import { enrichResendSendError, logEmailError } from './emailDiagnostics.js'

/**
 * Public shape for GET /api/contact-status
 */
export function getMailStatusForApi() {
  if (!isResendConfigured()) {
    return {
      available: false,
      transport: 'resend',
      reason: 'RESEND_API_KEY is not configured on the server.',
    }
  }

  const { to, fromAddress } = getContactMailConfig()
  if (!to) {
    return {
      available: false,
      transport: 'resend',
      reason: 'CONTACT_TO_EMAIL is not configured on the server.',
    }
  }

  if (!fromAddress) {
    return {
      available: false,
      transport: 'resend',
      reason: 'CONTACT_FROM_EMAIL is not configured on the server.',
    }
  }

  return {
    available: true,
    transport: 'resend',
    reason: null,
  }
}

export function assertMailDeliveryAvailable() {
  const status = getMailStatusForApi()
  if (status.available) return

  const error = new Error(status.reason || 'Email delivery is unavailable.')
  if (status.reason?.includes('CONTACT_FROM_EMAIL')) {
    error.code = 'CONTACT_FROM_EMAIL_MISSING'
    error.status = 500
    throw error
  }
  error.code = 'RESEND_UNAVAILABLE'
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

  return `${safeName} <${safeAddress}>`
}

export async function deliverEmail({ fromName, fromAddress, to, replyTo, subject, text, html }) {
  assertMailDeliveryAvailable()

  if (!fromAddress) {
    const error = new Error('CONTACT_FROM_EMAIL is not configured on the server.')
    error.code = 'CONTACT_FROM_EMAIL_MISSING'
    error.status = 500
    throw error
  }

  const resend = getResendClient()
  const from = formatFrom(fromName, fromAddress)
  const toList = Array.isArray(to) ? to : [to]

  try {
    const { data, error } = await resend.emails.send({
      from,
      to: toList,
      replyTo,
      subject,
      text,
      html,
    })

    if (error) {
      logEmailError('resend.emails.send rejected', error)
      throw enrichResendSendError({ message: error.message, resend: error })
    }

    return { id: data?.id ?? null }
  } catch (error) {
    if (error.code === 'RESEND_SEND_FAILED' || error.code === 'RESEND_AUTH_FAILED') {
      throw error
    }
    logEmailError('resend.emails.send failed', error)
    throw enrichResendSendError(error)
  }
}
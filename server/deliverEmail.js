import { sendViaResend } from './resendProvider.js'
import { resolveSendmailPath } from './mailTransport.js'

export function getEmailDeliveryStatus() {
  if (process.env.RESEND_API_KEY?.trim()) {
    return {
      provider: 'resend',
      available: true,
      vercel: Boolean(process.env.VERCEL),
    }
  }

  const sendmailPath = resolveSendmailPath()
  if (sendmailPath) {
    return {
      provider: 'sendmail',
      available: true,
      path: sendmailPath,
    }
  }

  return {
    provider: 'none',
    available: false,
    hint:
      process.env.VERCEL === '1'
        ? 'Set RESEND_API_KEY in Vercel project settings (Sendmail is not available on Vercel).'
        : 'Set RESEND_API_KEY or configure a local sendmail binary.',
  }
}

function selectProvider() {
  const forced = process.env.EMAIL_PROVIDER?.trim().toLowerCase()

  if (forced === 'resend') {
    return process.env.RESEND_API_KEY?.trim() ? 'resend' : null
  }

  if (forced === 'sendmail') {
    return resolveSendmailPath() ? 'sendmail' : null
  }

  if (process.env.RESEND_API_KEY?.trim()) return 'resend'

  if (process.env.VERCEL === '1') return null

  return resolveSendmailPath() ? 'sendmail' : null
}

function formatFrom(fromName, fromAddress) {
  if (fromAddress.includes('<')) return fromAddress
  return `"${fromName}" <${fromAddress}>`
}

export async function deliverEmail({ fromName, fromAddress, to, replyTo, subject, text, html }) {
  const provider = selectProvider()
  const from = formatFrom(fromName, fromAddress)

  if (provider === 'resend') {
    return sendViaResend({ from, to, replyTo, subject, text, html })
  }

  if (provider === 'sendmail') {
    const { createSendmailTransport } = await import('./mailTransport.js')
    const transporter = createSendmailTransport()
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

  const error = new Error(
    process.env.VERCEL === '1'
      ? 'Email is not configured for Vercel. Add RESEND_API_KEY to your project environment variables.'
      : 'Email delivery is not configured. Set RESEND_API_KEY or enable sendmail on the server.',
  )
  error.code = 'MAIL_NOT_CONFIGURED'
  error.status = 503
  throw error
}

export function resolveFromAddress() {
  const configured = process.env.CONTACT_FROM_EMAIL?.trim()
  if (configured) return configured

  if (process.env.RESEND_API_KEY?.trim()) {
    return 'onboarding@resend.dev'
  }

  return null
}
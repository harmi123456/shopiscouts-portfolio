import { isRateLimited } from './rateLimit.js'
import { sendContactEmail, validateContactPayload } from './contactService.js'

export function getClientIp(req) {
  const forwarded = req.headers?.['x-forwarded-for']
  if (typeof forwarded === 'string' && forwarded.length) {
    return forwarded.split(',')[0].trim()
  }
  return req.socket?.remoteAddress || 'unknown'
}

function normalizeRequestBody(req) {
  const body = req.body
  if (body && typeof body === 'object' && !Buffer.isBuffer(body)) return body
  if (typeof body === 'string' && body.length) {
    try {
      return JSON.parse(body)
    } catch {
      return {}
    }
  }
  return {}
}

export async function handleContactPost(req, res) {
  if (isRateLimited(getClientIp(req))) {
    res.status(429).json({
      success: false,
      message: 'Too many requests. Please wait a few minutes and try again.',
    })
    return
  }

  try {
    const payload = validateContactPayload(normalizeRequestBody(req))
    const result = await sendContactEmail(payload)
    res.status(200).json(result)
  } catch (error) {
    const status =
      error.status ||
      (['SENDMAIL_UNAVAILABLE', 'MAIL_NOT_CONFIGURED', 'RESEND_NOT_CONFIGURED'].includes(error.code)
        ? 503
        : error.code === 'RESEND_SEND_FAILED'
          ? 502
          : 500)

    if (status >= 500) {
      console.error('[contact]', error)
    }

    const publicMessage =
      status === 500
        ? 'Could not send message.'
        : status === 502
          ? 'Email could not be delivered. Check sender domain configuration.'
          : status === 503
            ? error.message || 'Email service is not available.'
            : error.message

    res.status(status).json({
      success: false,
      message: publicMessage,
    })
  }
}
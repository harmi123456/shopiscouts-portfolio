import { isRateLimited } from './rateLimit.js'
import { sendContactEmail, validateContactPayload } from './contactService.js'
import { logEmailError, publicEmailDetail, formatEmailErrorForLog } from './emailDiagnostics.js'

export function getClientIp(req) {
  const forwarded = req.headers?.['x-forwarded-for']
  if (typeof forwarded === 'string' && forwarded.length) {
    return forwarded.split(',')[0].trim()
  }
  return req.ip || req.socket?.remoteAddress || 'unknown'
}

function normalizeRequestBody(req) {
  const body = req.body

  if (body && typeof body === 'object' && !Buffer.isBuffer(body)) {
    return body
  }

  if (typeof body === 'string' && body.length) {
    try {
      return JSON.parse(body)
    } catch {
      return {}
    }
  }

  return {}
}

function publicErrorMessage(error, status) {
  const emailDetail = publicEmailDetail(error)
  if (emailDetail) return emailDetail

  if (error.code === 'RESEND_UNAVAILABLE' || status === 503) {
    return 'Email delivery is temporarily unavailable. Please email jayvarmora16@gmail.com directly.'
  }

  if (error.code === 'RESEND_SEND_FAILED' || error.code === 'RESEND_AUTH_FAILED') {
    return 'Email delivery failed. Please try again later or email jayvarmora16@gmail.com directly.'
  }

  if (error.code === 'CONTACT_FROM_EMAIL_MISSING' || error.code === 'INVALID_SENDER_EMAIL') {
    return 'Could not send message.'
  }

  if (status === 500) {
    return 'Could not send message.'
  }

  if (status === 429) {
    return 'Too many requests. Please wait a few minutes and try again.'
  }

  return error.message || 'Could not send message.'
}

export async function handleContactPost(req, res) {
  if (isRateLimited(getClientIp(req))) {
    return res.status(429).json({
      success: false,
      message: publicErrorMessage({ code: 'RATE_LIMIT' }, 429),
    })
  }

  try {
    const payload = validateContactPayload(normalizeRequestBody(req))
    const result = await sendContactEmail(payload)

    return res.status(200).json(result)
  } catch (error) {
    const status =
      error.status ||
      (error.code === 'RESEND_UNAVAILABLE' || error.code === 'RESEND_AUTH_FAILED'
        ? 503
        : error.code === 'RESEND_SEND_FAILED'
          ? 502
          : 500)

    if (
      error.code === 'RESEND_SEND_FAILED' ||
      error.code === 'RESEND_AUTH_FAILED' ||
      error.resend
    ) {
      logEmailError('POST /api/contact', error.cause || error)
    } else if (status >= 500) {
      console.error('[contact]', error.message || formatEmailErrorForLog(error))
    }

    return res.status(status).json({
      success: false,
      message: publicErrorMessage(error, status),
    })
  }
}
/**
 * Safe email delivery error logging — never logs API keys or credentials.
 */
export function formatEmailErrorForLog(error) {
  if (!error || typeof error !== 'object') {
    return { message: String(error ?? 'unknown') }
  }

  const payload = {
    message: error.message || error.name || 'unknown',
    code: error.code || undefined,
    statusCode: error.statusCode ?? error.status ?? undefined,
    name: error.name || undefined,
  }

  if (error.resend && typeof error.resend === 'object') {
    payload.resend = {
      name: error.resend.name,
      message: error.resend.message,
      statusCode: error.resend.statusCode,
    }
  }

  return Object.fromEntries(Object.entries(payload).filter(([, v]) => v != null && v !== ''))
}

export function logEmailError(context, error) {
  const details = formatEmailErrorForLog(error)
  console.error(`[contact][email] ${context}`, JSON.stringify(details))
}

export function enrichResendSendError(error) {
  const resendErr = error?.resend || error
  const statusCode = resendErr?.statusCode ?? resendErr?.status
  const isAuth =
    statusCode === 401 ||
    statusCode === 403 ||
    resendErr?.name === 'validation_error' && /api key/i.test(resendErr?.message || '')

  const wrapped = new Error(resendErr?.message || error?.message || 'Email send failed.')
  wrapped.code = isAuth ? 'RESEND_AUTH_FAILED' : 'RESEND_SEND_FAILED'
  wrapped.status = isAuth ? 503 : 502
  wrapped.cause = error
  wrapped.resend = formatEmailErrorForLog(resendErr)
  return wrapped
}

export function shouldExposeEmailErrorsToClient() {
  return process.env.RESEND_EXPOSE_ERRORS === '1' || process.env.NODE_ENV !== 'production'
}

export function publicEmailDetail(error) {
  if (!shouldExposeEmailErrorsToClient()) return null
  const detail = error?.resend || formatEmailErrorForLog(error)
  if (!detail?.message && !detail?.code && !detail?.statusCode) return null
  const code = detail.code || detail.name || 'error'
  const sc = detail.statusCode ? ` (${detail.statusCode})` : ''
  return `Email: ${code}${sc} — ${detail.message || 'send failed'}`
}
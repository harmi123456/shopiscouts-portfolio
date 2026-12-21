/**
 * Safe SMTP error logging — never logs passwords or full auth payloads.
 */
export function formatSmtpErrorForLog(error) {
  if (!error || typeof error !== 'object') {
    return { message: String(error) }
  }

  const out = {
    code: error.code,
    command: error.command,
    responseCode: error.responseCode,
    message: error.message,
  }

  if (typeof error.response === 'string') {
    out.response = error.response.replace(/\s+/g, ' ').slice(0, 500)
  }

  return out
}

export function logSmtpError(context, error) {
  const details = formatSmtpErrorForLog(error)
  console.error(`[contact][smtp] ${context}`, JSON.stringify(details))
}

export function enrichSmtpSendError(error) {
  const wrapped = new Error(error?.message || 'SMTP send failed.')
  wrapped.code = error?.code === 'EAUTH' ? 'SMTP_AUTH_FAILED' : 'SMTP_SEND_FAILED'
  wrapped.status = error?.code === 'EAUTH' || error?.responseCode === 535 ? 503 : 502
  wrapped.smtp = formatSmtpErrorForLog(error)
  wrapped.cause = error
  return wrapped
}

export function shouldExposeSmtpErrorsToClient() {
  return process.env.SMTP_EXPOSE_ERRORS === '1' || process.env.NODE_ENV !== 'production'
}

export function publicSmtpDetail(error) {
  if (!shouldExposeSmtpErrorsToClient()) return null
  const smtp = error?.smtp || formatSmtpErrorForLog(error)
  if (!smtp?.message && !smtp?.code) return null
  return `SMTP: ${smtp.code || 'error'}${smtp.responseCode ? ` (${smtp.responseCode})` : ''} — ${smtp.message || 'send failed'}`
}
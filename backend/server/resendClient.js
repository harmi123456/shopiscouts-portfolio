import { Resend } from 'resend'

const DEFAULT_RESEND_FROM = 'onboarding@resend.dev'

export function getDefaultResendFrom() {
  return DEFAULT_RESEND_FROM
}

export function getResendApiKey() {
  const key = process.env.RESEND_API_KEY
  return typeof key === 'string' ? key.trim() : ''
}

export function isResendConfigured() {
  return getResendApiKey().length > 0
}

let clientInstance = null

export function getResendClient() {
  if (!isResendConfigured()) {
    const error = new Error('Resend is not configured (RESEND_API_KEY is missing).')
    error.code = 'RESEND_UNAVAILABLE'
    error.status = 503
    throw error
  }

  if (!clientInstance) {
    clientInstance = new Resend(getResendApiKey())
  }

  return clientInstance
}

export function resetResendClientForTests() {
  clientInstance = null
}
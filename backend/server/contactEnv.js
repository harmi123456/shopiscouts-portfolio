import { getDefaultResendFrom } from './resendClient.js'

export const DEFAULT_CONTACT_TO = 'jayvarmora16@gmail.com'
export const DEFAULT_CONTACT_FROM_NAME = 'Jay Varmora Portfolio'

/**
 * Contact recipient, display name, and Resend "from" address (must be allowed for your Resend account).
 */
export function getContactMailConfig() {
  const to = process.env.CONTACT_TO_EMAIL?.trim() || DEFAULT_CONTACT_TO
  const fromName = process.env.CONTACT_FROM_NAME?.trim() || DEFAULT_CONTACT_FROM_NAME
  const fromAddress = process.env.CONTACT_FROM_EMAIL?.trim() || getDefaultResendFrom()

  return { to, fromAddress, fromName }
}
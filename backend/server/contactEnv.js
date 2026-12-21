export const DEFAULT_CONTACT_TO = 'jayvarmora16@gmail.com'
export const DEFAULT_CONTACT_FROM_NAME = 'Jay Varmora Portfolio'

function normalizeEmail(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : ''
}

/**
 * Gmail (and most SMTP providers) require the envelope From to match the authenticated account.
 */
export function getContactMailConfig() {
  const to = process.env.CONTACT_TO_EMAIL?.trim() || DEFAULT_CONTACT_TO
  const fromName = process.env.CONTACT_FROM_NAME?.trim() || DEFAULT_CONTACT_FROM_NAME

  const smtpUser = process.env.SMTP_USER?.trim() || ''
  let fromAddress = process.env.CONTACT_FROM_EMAIL?.trim() || ''

  if (!fromAddress && smtpUser) {
    fromAddress = smtpUser
  }

  if (smtpUser && fromAddress && normalizeEmail(fromAddress) !== normalizeEmail(smtpUser)) {
    console.warn(
      `[contact] CONTACT_FROM_EMAIL (${fromAddress}) does not match SMTP_USER (${smtpUser}). Using SMTP_USER as From address.`,
    )
    fromAddress = smtpUser
  }

  return { to, fromAddress, fromName, smtpUser }
}
export const DEFAULT_CONTACT_TO = 'jayvarmora16@gmail.com'
export const DEFAULT_CONTACT_FROM_NAME = 'Jay Varmora Portfolio'

export function getContactMailConfig() {
  const to = process.env.CONTACT_TO_EMAIL?.trim() || DEFAULT_CONTACT_TO
  const fromAddress = process.env.CONTACT_FROM_EMAIL?.trim() || ''
  const fromName = process.env.CONTACT_FROM_NAME?.trim() || DEFAULT_CONTACT_FROM_NAME
  return { to, fromAddress, fromName }
}
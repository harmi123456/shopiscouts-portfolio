export function isVercelServerless() {
  return process.env.VERCEL === '1'
}

export function isCpanelRuntime() {
  return (
    typeof process.env.PASSENGER_APP_ENV !== 'undefined' ||
    typeof process.env.PASSENGER_APP_ROOT !== 'undefined' ||
    process.env.CPANEL_NODE === '1'
  )
}

/** Windows dev machines have no sendmail; production sendmail runs on cPanel/Linux. */
export function isLocalWindowsDev() {
  if (process.platform !== 'win32') return false
  if (isVercelServerless()) return false
  if (isCpanelRuntime()) return false
  return true
}
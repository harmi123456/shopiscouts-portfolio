import './loadEnv.js'
import { createContactApp } from './createApp.js'
import { getMailStatusForApi } from './deliverEmail.js'
import { verifySmtpConnection } from './mailTransport.js'
import { logSmtpError } from './smtpDiagnostics.js'
import { isProduction } from './runtime.js'

const app = createContactApp()
const port = Number(process.env.PORT || (isProduction() ? '' : 10000))
if (!Number.isFinite(port) || port <= 0) {
  console.error('[contact] PORT environment variable is required in production (Render sets this automatically).')
  process.exit(1)
}
const host = '0.0.0.0'

app.listen(port, host, () => {
  console.log(`Contact API listening on http://${host}:${port}`)

  const mail = getMailStatusForApi()
  if (!mail.available) {
    console.warn(`[contact] Mail not available. ${mail.reason ?? 'SMTP not ready.'}`)
    return
  }

  console.log(`[contact] SMTP config present (${mail.transport})`)

  verifySmtpConnection()
    .then((result) => {
      if (result.ok) {
        console.log('[contact] SMTP verify OK')
        return
      }
      console.warn(
        `[contact] SMTP verify failed: ${result.reason ?? 'unknown'}${result.code ? ` (${result.code})` : ''}`,
      )
    })
    .catch((error) => {
      logSmtpError('startup verify', error)
    })
})

export default app
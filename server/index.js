import './loadEnv.js'
import { createContactApp } from './createApp.js'
import { getEmailDeliveryStatus, isLocalWindowsDev } from './deliverEmail.js'
import { resolveSendmailPath } from './mailTransport.js'

const app = createContactApp()
const port = Number(process.env.PORT || 3001)

function logStartup() {
  if (isLocalWindowsDev()) {
    console.log(
      '[contact] Local Windows dev — sendmail is not used. Mail sends only on cPanel; POST /api/contact returns a delivery-unavailable response.',
    )
    return
  }

  const mail = getEmailDeliveryStatus()
  if (!mail.available) {
    console.warn(`[contact] Mail not available. ${mail.reason ?? 'No sendmail transport.'}`)
    return
  }
  console.log(`[contact] Sendmail transport: ${resolveSendmailPath()}`)
}

function listen() {
  const usesPassenger =
    typeof process.env.PASSENGER_APP_ENV !== 'undefined' ||
    typeof process.env.PASSENGER_APP_ROOT !== 'undefined'

  if (usesPassenger) {
    app.listen('passenger', () => {
      console.log('[contact] Passenger contact API ready')
      logStartup()
    })
    return
  }

  app.listen(port, () => {
    console.log(`Contact API listening on port ${port}`)
    logStartup()
  })
}

listen()

export default app
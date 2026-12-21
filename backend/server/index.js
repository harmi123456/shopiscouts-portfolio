import './loadEnv.js'
import { createContactApp } from './createApp.js'
import { getMailStatusForApi } from './deliverEmail.js'

const app = createContactApp()
const port = Number(process.env.PORT || 10000)
const host = '0.0.0.0'

app.listen(port, host, () => {
  console.log(`Contact API listening on http://${host}:${port}`)

  const mail = getMailStatusForApi()
  if (!mail.available) {
    console.warn(`[contact] Mail not available. ${mail.reason ?? 'SMTP not ready.'}`)
  } else {
    console.log(`[contact] SMTP transport ready (${mail.transport})`)
  }
})

export default app
import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import { handleContactPost } from './contactHandler.js'
import { getEmailDeliveryStatus } from './deliverEmail.js'

const app = express()
const port = Number(process.env.PORT || 3001)

app.set('trust proxy', 1)

const allowedOrigins = process.env.CORS_ORIGIN?.split(',')
  .map((value) => value.trim())
  .filter(Boolean)

app.use(
  cors(
    allowedOrigins?.length
      ? {
          origin(origin, callback) {
            if (!origin || allowedOrigins.includes(origin)) {
              callback(null, true)
              return
            }
            callback(new Error('Not allowed by CORS'))
          },
        }
      : undefined,
  ),
)

app.use(express.json({ limit: '32kb' }))

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    mail: getEmailDeliveryStatus(),
  })
})

app.post('/api/contact', handleContactPost)

app.listen(port, () => {
  const mail = getEmailDeliveryStatus()
  console.log(`Contact API listening on http://localhost:${port}`)
  if (!mail.available) {
    console.warn(`[contact] Mail not configured. ${mail.hint ?? 'Set RESEND_API_KEY.'}`)
  } else {
    console.log(`[contact] Mail provider: ${mail.provider}`)
  }
})
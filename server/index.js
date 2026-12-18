import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import { sendContactEmail, validateContactPayload } from './contactService.js'

const app = express()
const port = Number(process.env.PORT || 3001)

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
  res.json({ ok: true })
})

app.post('/api/contact', async (req, res) => {
  try {
    const payload = validateContactPayload(req.body)
    const result = await sendContactEmail(payload)
    res.json(result)
  } catch (error) {
    const status = error.status || 500
    res.status(status).json({
      success: false,
      message: status === 500 ? 'Could not send message.' : error.message,
    })
  }
})

app.listen(port, () => {
  console.log(`Contact API listening on http://localhost:${port}`)
})
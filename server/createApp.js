import cors from 'cors'
import express from 'express'
import { handleContactPost } from './contactHandler.js'
import { getMailStatusForApi } from './deliverEmail.js'

export function createContactApp() {
  const app = express()
  app.set('trust proxy', 1)

  const allowedOrigins = process.env.CORS_ORIGIN?.split(',')
    .map((value) => value.trim())
    .filter(Boolean)

  if (allowedOrigins?.length) {
    app.use(
      cors({
        origin(origin, callback) {
          if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true)
            return
          }
          callback(new Error('Not allowed by CORS'))
        },
        methods: ['GET', 'POST', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Accept'],
      }),
    )
  } else {
    app.use(cors())
  }

  app.use(express.json({ limit: '32kb' }))

  app.get('/', (_req, res) => {
    res.json({
      service: 'portfolio-contact-api',
      endpoints: ['GET /api/contact-status', 'POST /api/contact'],
    })
  })

  app.get('/api/contact-status', (_req, res) => {
    const mail = getMailStatusForApi()
    res.status(200).json({
      ok: true,
      mail,
    })
  })

  app.post('/api/contact', handleContactPost)

  return app
}
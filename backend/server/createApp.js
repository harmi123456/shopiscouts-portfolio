import cors from 'cors'
import express from 'express'
import { handleContactPost } from './contactHandler.js'
import { getMailStatusForApi } from './deliverEmail.js'
import { isProduction } from './runtime.js'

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
  } else if (!isProduction()) {
    app.use(cors())
  } else {
    console.warn('[cors] CORS_ORIGIN is empty in production — cross-origin browser requests will be blocked.')
  }

  app.use(express.json({ limit: '32kb' }))

  app.get('/', (_req, res) => {
    res.status(200).json({
      ok: true,
      health: 'ok',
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

  app.use((err, _req, res, next) => {
    if (err?.message === 'Not allowed by CORS') {
      res.status(403).json({ success: false, message: 'Origin not allowed.' })
      return
    }
    next(err)
  })

  return app
}
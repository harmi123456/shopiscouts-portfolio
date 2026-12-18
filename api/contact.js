import 'dotenv/config'
import { sendContactEmail, validateContactPayload } from '../server/contactService.js'

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json')

  if (req.method !== 'POST') {
    res.status(405).json({ success: false, message: 'Method not allowed.' })
    return
  }

  try {
    const payload = validateContactPayload(req.body)
    const result = await sendContactEmail(payload)
    res.status(200).json(result)
  } catch (error) {
    const status = error.status || 500
    res.status(status).json({
      success: false,
      message: status === 500 ? 'Could not send message.' : error.message,
    })
  }
}
import 'dotenv/config'
import { handleContactPost } from '../server/contactHandler.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ success: false, message: 'Method not allowed.' })
    return
  }

  await handleContactPost(req, res)
}
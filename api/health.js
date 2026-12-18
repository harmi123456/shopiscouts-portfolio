import 'dotenv/config'
import { getEmailDeliveryStatus } from '../server/deliverEmail.js'

export default function handler(_req, res) {
  res.status(200).json({
    ok: true,
    mail: getEmailDeliveryStatus(),
  })
}
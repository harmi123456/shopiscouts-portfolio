import 'dotenv/config'
import { getEmailDeliveryStatus } from '../server/deliverEmail.js'
import { sendContactEmail } from '../server/contactService.js'

const status = getEmailDeliveryStatus()
console.log('Mail status:', status)

if (!status.available) {
  console.error('\nCannot test: mail is not configured. Set RESEND_API_KEY in .env')
  process.exit(1)
}

try {
  const result = await sendContactEmail({
    name: 'Portfolio Test',
    email: 'test@example.com',
    phone: '+91 97230 47268',
    message: `Automated contact API test at ${new Date().toISOString()}`,
  })
  console.log('Send result:', result)
  console.log('\nCheck the CONTACT_TO_EMAIL inbox for the message (and Resend dashboard → Logs).')
} catch (error) {
  console.error('Send failed:', error.message)
  process.exit(1)
}
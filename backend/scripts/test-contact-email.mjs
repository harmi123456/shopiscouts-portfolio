import '../server/loadEnv.js'
import { getMailStatusForApi } from '../server/deliverEmail.js'
import { sendContactEmail } from '../server/contactService.js'

const mail = getMailStatusForApi()
console.log('Mail status:', JSON.stringify(mail, null, 2))

if (!mail.available) {
  console.error('\nCannot send: SMTP is not configured or sender email is missing.')
  if (mail.reason) console.error(mail.reason)
  process.exit(1)
}

try {
  const result = await sendContactEmail({
    name: 'Portfolio Test',
    email: 'visitor@example.com',
    phone: '+91 97230 47268',
    message: `Automated SMTP test at ${new Date().toISOString()}`,
  })
  console.log('Send result:', result)
  console.log(`\nCheck ${process.env.CONTACT_TO_EMAIL || 'jayvarmora16@gmail.com'} for delivery.`)
} catch (error) {
  console.error('Send failed:', error.message)
  process.exit(1)
}
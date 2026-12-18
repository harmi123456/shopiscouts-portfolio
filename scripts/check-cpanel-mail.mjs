import '../server/loadEnv.js'
import { execSync } from 'node:child_process'
import { getMailStatusForApi } from '../server/deliverEmail.js'
import { resolveSendmailPath } from '../server/mailTransport.js'

console.log('=== cPanel / server mail diagnostics ===\n')

try {
  console.log('node:', process.version)
} catch {
  /* ignore */
}

for (const cmd of ['which sendmail', 'ls -l /usr/sbin/sendmail 2>/dev/null', 'npm -v']) {
  try {
    const out = execSync(cmd, { encoding: 'utf8', shell: '/bin/bash' }).trim()
    if (out) console.log(`${cmd}:\n${out}\n`)
  } catch {
    console.log(`${cmd}: (not available in this shell — run on cPanel SSH)\n`)
  }
}

console.log('resolveSendmailPath():', resolveSendmailPath())
console.log('getMailStatusForApi():', JSON.stringify(getMailStatusForApi(), null, 2))

console.log('\nRequired env (set in cPanel Node.js app):')
console.log('  CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL, SENDMAIL_PATH, CORS_ORIGIN, PORT')
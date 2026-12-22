/**
 * Local verification (no live Resend send). Exits 0 when checks pass.
 */
import '../server/loadEnv.js'
import { DEFAULT_CONTACT_TO, getContactMailConfig } from '../server/contactEnv.js'
import { getMailStatusForApi } from '../server/deliverEmail.js'
import { validateContactPayload } from '../server/contactService.js'
import { createContactApp } from '../server/createApp.js'
import { isResendConfigured } from '../server/resendClient.js'

const REQUIRED_TO = 'jayvarmora16@gmail.com'
let failed = 0

function ok(label) {
  console.log(`PASS: ${label}`)
}

function fail(label, detail) {
  console.error(`FAIL: ${label}${detail ? ` — ${detail}` : ''}`)
  failed += 1
}

if (DEFAULT_CONTACT_TO !== REQUIRED_TO) {
  fail('DEFAULT_CONTACT_TO', `expected ${REQUIRED_TO}, got ${DEFAULT_CONTACT_TO}`)
} else {
  ok(`DEFAULT_CONTACT_TO is ${REQUIRED_TO}`)
}

const { to } = getContactMailConfig()
if (to !== REQUIRED_TO) {
  fail('getContactMailConfig().to', `expected ${REQUIRED_TO}, got ${to}`)
} else {
  ok(`Recipient resolves to ${REQUIRED_TO}`)
}

try {
  validateContactPayload({
    name: 'A',
    email: 'a@b.co',
    phone: '1234567',
    message: 'Hello',
  })
  ok('validateContactPayload accepts valid body')
} catch (e) {
  fail('validateContactPayload valid body', e.message)
}

for (const [label, body] of [
  ['missing name', { email: 'a@b.co', phone: '1234567', message: 'x' }],
  ['bad email', { name: 'A', email: 'bad', phone: '1234567', message: 'x' }],
  ['missing phone', { name: 'A', email: 'a@b.co', message: 'x' }],
  ['missing message', { name: 'A', email: 'a@b.co', phone: '1234567' }],
]) {
  try {
    validateContactPayload(body)
    fail(`validateContactPayload rejects ${label}`)
  } catch (e) {
    if (e.status === 400) ok(`validateContactPayload rejects ${label}`)
    else fail(`validateContactPayload ${label}`, `status ${e.status}`)
  }
}

const mail = getMailStatusForApi()
if (mail.transport !== 'resend') fail('mail status transport', mail.transport)
else ok('contact-status uses resend transport')

if (typeof mail.available !== 'boolean') fail('mail.available type')
else {
  ok(
    `mail.available is ${mail.available}` +
      (mail.reason ? ` (${mail.reason})` : isResendConfigured() ? ' (ready)' : ''),
  )
}

const app = createContactApp()
if (!app) fail('createContactApp')
else ok('createContactApp() imports cleanly')

console.log(failed ? `\n${failed} check(s) failed.` : '\nAll local checks passed.')
process.exit(failed ? 1 : 0)
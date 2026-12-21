import { escapeHtml } from './escapeHtml.js'

export function buildContactEmailHtml({ subject, name, email, phone, message, submittedAt }) {
  const when = submittedAt.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  })

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(subject)}</title>
  </head>
  <body style="margin:0;padding:0;background:#f4f4f5;font-family:Segoe UI,Helvetica,Arial,sans-serif;color:#111;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e4e4e7;border-radius:12px;overflow:hidden;">
            <tr>
              <td style="padding:24px 28px;background:#0b0b0b;color:#ffffff;font-size:18px;font-weight:600;">
                ${escapeHtml(subject)}
              </td>
            </tr>
            <tr>
              <td style="padding:24px 28px;font-size:15px;line-height:1.55;">
                <p style="margin:0 0 16px;color:#52525b;">New enquiry from your portfolio contact form.</p>
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
                  <tr>
                    <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;width:34%;color:#71717a;font-size:13px;text-transform:uppercase;letter-spacing:0.04em;">Name</td>
                    <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;font-weight:500;">${escapeHtml(name)}</td>
                  </tr>
                  <tr>
                    <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;color:#71717a;font-size:13px;text-transform:uppercase;letter-spacing:0.04em;">Email</td>
                    <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;"><a href="mailto:${escapeHtml(email)}" style="color:#0b0b0b;">${escapeHtml(email)}</a></td>
                  </tr>
                  <tr>
                    <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;color:#71717a;font-size:13px;text-transform:uppercase;letter-spacing:0.04em;">Contact</td>
                    <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;">${escapeHtml(phone)}</td>
                  </tr>
                  <tr>
                    <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;color:#71717a;font-size:13px;text-transform:uppercase;letter-spacing:0.04em;vertical-align:top;">Message</td>
                    <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;white-space:pre-wrap;">${escapeHtml(message)}</td>
                  </tr>
                  <tr>
                    <td style="padding:10px 0;color:#71717a;font-size:13px;text-transform:uppercase;letter-spacing:0.04em;">Submitted</td>
                    <td style="padding:10px 0;">${escapeHtml(when)}</td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`
}

export function buildContactEmailText({ subject, name, email, phone, message, submittedAt }) {
  const when = submittedAt.toISOString()
  return [
    'New portfolio contact form submission',
    '',
    `Subject: ${subject}`,
    `Name: ${name}`,
    `Email: ${email}`,
    `Contact number: ${phone}`,
    '',
    'Message:',
    message,
    '',
    `Submitted at: ${when}`,
  ].join('\n')
}
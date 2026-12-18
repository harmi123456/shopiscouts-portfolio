# Contact form email — handoff (same-server deployment)

**Recipient:** **jayvarmora16@gmail.com** (`CONTACT_TO_EMAIL`)

**Production architecture:** Static portfolio (`dist/` in `public_html`) + Express contact API on the **same cPanel account and domain**. Form posts to **`/api/contact`** (relative URL). Nodemailer **sendmail** → host Exim/MTA. No Gmail SMTP, OAuth, Resend, or third-party mail APIs. **Vercel or a separate API domain is not required.**

---

## Completed by Code

### Backend (Express + Nodemailer sendmail)

| Item | Status |
|------|--------|
| `POST /api/contact` — `name`, `email`, `phone`, `message` | Implemented |
| `GET /api/contact-status` — `mail.available`, `transport`, `reason` | Implemented |
| `CONTACT_TO_EMAIL` default → **jayvarmora16@gmail.com** | Implemented |
| **From** = `CONTACT_FROM_EMAIL` / `CONTACT_FROM_NAME` | Implemented |
| **Reply-To** = visitor email | Implemented |
| Success only after `sendMail()` accepts the message | Implemented |
| `process.env.PORT` + Passenger | Implemented |
| `CORS_ORIGIN` optional (same-origin deploy needs no CORS list) | Implemented |
| cPanel sendmail path via `SENDMAIL_PATH` | Implemented |
| Windows local dev: no sendmail probe; honest 503 | Implemented |
| Deploy guide | `server/DEPLOY-CPANEL.md` |

### Frontend (UI/CSS unchanged)

| Item | Status |
|------|--------|
| Default endpoint **`/api/contact`** in production builds | Implemented |
| Optional override: `VITE_CONTACT_API_URL` at build time | Implemented |
| Dev: Vite proxy `/api` → `localhost:3001` | Implemented |
| Loading / success / error; no fake success on API failure | Implemented |

### Tests run locally (2026-12-18, Windows — **no hosting inbox proof**)

| Command / check | Result |
|-----------------|--------|
| `npm run build` | **Pass** (2026-12-18) — bundle uses `/api/contact` when `VITE_CONTACT_API_URL` unset |
| `node scripts/verify-contact-api.mjs` | **Pass** — recipient **jayvarmora16@gmail.com**, validation, imports |
| `GET /api/contact-status` | 200; `available: false` on Windows (expected) |
| Valid `POST /api/contact` | 503 on Windows (not success) |
| Invalid payloads | 400 |
| Real email in inbox | **Not verified** — needs Sir’s server + sendmail |

---

## Remaining for Sir (requires hosting access)

1. **Upload / clone** the project on cPanel (e.g. `~/portfolio-app`).

2. **Build and publish frontend**
   - `npm ci && npm run build`
   - Copy `dist/*` into **`public_html`** (or your document root).
   - Do not set `VITE_CONTACT_API_URL` unless the API path is not `/api/contact`.

3. **Create / configure Node.js app** (see `DEPLOY-CPANEL.md`)
   - Startup: `server/index.js`
   - `CPANEL_NODE=1`, `NODE_ENV=production`

4. **Wire routing on the same domain**
   - `/api/contact` and `/api/contact-status` → Node (Passenger/proxy).
   - Other URLs → static files + SPA `index.html` fallback.
   - Host-specific `.htaccess` or cPanel “Application URL” — confirm with provider docs.

5. **Environment variables** on the Node app:
   - `CONTACT_TO_EMAIL=jayvarmora16@gmail.com`
   - `CONTACT_FROM_EMAIL=` valid sender on hosted domain
   - `CONTACT_FROM_NAME=` (optional label)
   - `SENDMAIL_PATH=/usr/sbin/sendmail` (or path from `which sendmail`)
   - `CORS_ORIGIN` only if calling API from another origin (optional for same-site)

6. **Confirm sendmail/Exim** (SSH):
   - `which sendmail`, `node scripts/check-cpanel-mail.mjs`
   - `curl -s https://<your-domain>/api/contact-status` → `mail.available: true`

7. **Verify real delivery** (only proof that matters)
   - Submit contact form on live site
   - Check **jayvarmora16@gmail.com** for content + **Reply-To**
   - Optional: `npm run test:contact-email` on server

8. **HTTPS** on the primary domain (AutoSSL / Let’s Encrypt in cPanel).

---

## Final Safety Check

**Changed for contact integration:** `server/*`, `src/components/Contact/contactSubmit.js` (endpoint default only), `.env.example`, docs. **Not changed:** contact drawer UI/CSS, header, footer, nav, other sections, `refrence/` ZIP.

**Regression:** Production build must embed `/api/contact` when `VITE_CONTACT_API_URL` is unset; Sir must proxy `/api` to Node or the form will 404 until routing is configured.

---

## Quick local commands

```bash
npm run dev:full          # Vite + API
npm run dev:api           # API only
node scripts/verify-contact-api.mjs
npm run build
```

Copy `.env.example` → `.env` for local API env (mail still does not send on Windows).
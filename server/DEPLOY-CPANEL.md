# Portfolio + contact API — cPanel (same server, same domain)

**Frontend** (Vite static build) and **Express contact API** (Nodemailer sendmail) both run on Sir’s cPanel hosting under **one domain** (for example `https://www.yourdomain.com`).

The browser posts to **`/api/contact`** (same origin). No separate API subdomain or Vercel deployment is required for production.

Mail is sent through the host MTA via sendmail/Exim (same class as PHP `mail()` / PHPMailer `IsMail()`).

---

## 1. Repository layout on the server

Recommended layout:

| Path | Purpose |
|------|---------|
| `/home/USERNAME/portfolio-app/` | Git clone or upload — full project (build here) |
| `/home/USERNAME/public_html/` | **Production web root** — contents of `dist/` after `npm run build` |

Keep `.env` on the server **outside** `public_html`. Set variables in cPanel **Setup Node.js App** (and/or a private `.env` in `portfolio-app` if your host allows).

---

## 2. Build the frontend

On the server (SSH) or locally, then upload `dist/`:

```bash
cd ~/portfolio-app
npm ci
npm run build
```

Deploy static files:

```bash
rsync -av --delete dist/ ~/public_html/
# or cPanel File Manager: upload dist/* into public_html
```

Do **not** set `VITE_CONTACT_API_URL` unless the API base path is not `/api/contact`. The default production URL is **`/api/contact`** (relative, same domain).

---

## 3. Setup Node.js app (contact API)

cPanel → **Setup Node.js App**

| Setting | Value |
|--------|--------|
| Node.js version | 18.x or 20.x LTS |
| Application mode | Production |
| Application root | `/home/USERNAME/portfolio-app` |
| Application URL | Same site domain (or internal URL your host uses for Passenger) |
| Application startup file | `server/index.js` |
| Passenger | On (typical on cPanel) |

Run **NPM Install**. Start command (if prompted):

```bash
npm start
```

`server/index.js` calls `app.listen('passenger')` when Passenger env vars are present; otherwise it uses `process.env.PORT`.

---

## 4. Route `/api/*` to Node and SPA to `index.html`

Exact steps depend on the host. Goals:

1. **`GET/POST /api/contact`**, **`GET /api/contact-status`** → Node/Express (Passenger).
2. **All other paths** → static files from `public_html`, with SPA fallback to `index.html` (except real files).

### Option A — cPanel “Application URL” on path `/api` (if offered)

Some panels let you mount the Node app at `/api`. Use that when available.

### Option B — Apache `.htaccess` in `public_html`

Work with your host’s Passenger docs. A common pattern (adjust usernames/paths):

```apache
# Proxy API to Passenger Node app (example — confirm with host documentation)
RewriteEngine On
RewriteRule ^api/(.*)$ http://127.0.0.1:PORT/api/$1 [P,L]

# SPA: serve files if they exist, else index.html
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteCond %{REQUEST_URI} !^/api/
RewriteRule ^ index.html [L]
```

Replace `PORT` with the port cPanel assigns to the Node app, or use the Passenger proxy snippet your host provides.

### Option C — Node serves API only; static stays in `public_html`

This project already separates **static** (`dist/`) and **API** (`server/`). Same-domain routing is always done via the web server / Passenger proxy, not inside the Vite bundle.

---

## 5. Environment variables (cPanel Node app UI)

```env
NODE_ENV=production
PORT=3001
CPANEL_NODE=1

CONTACT_TO_EMAIL=jayvarmora16@gmail.com
CONTACT_FROM_EMAIL=you@yourdomain.com
CONTACT_FROM_NAME=Jay Varmora Portfolio

SENDMAIL_PATH=/usr/sbin/sendmail
```

- **CONTACT_TO_EMAIL** — inbox for form submissions: **jayvarmora16@gmail.com**
- **CONTACT_FROM_EMAIL** — sender the host allows (usually an address on **yourdomain.com**)
- **CORS_ORIGIN** — **optional** for same-origin deploy (`/api/contact` on the same site). Set only if you call the API from another origin (comma-separated HTTPS URLs).

Do not commit `.env` to git.

---

## 6. Verify mail transport (SSH)

```bash
cd ~/portfolio-app
node --version
which sendmail
ls -l /usr/sbin/sendmail
node scripts/check-cpanel-mail.mjs
curl -s https://www.yourdomain.com/api/contact-status
```

Expect JSON like:

```json
{"ok":true,"mail":{"available":true,"transport":"sendmail","reason":null}}
```

If `available` is false, fix `CONTACT_FROM_EMAIL`, `SENDMAIL_PATH`, or ask the host to enable sendmail/Exim for the account.

---

## 7. Test send (SSH, after env is set)

```bash
npm run test:contact-email
```

Then submit the **live** contact form once. Confirm delivery in **jayvarmora16@gmail.com** (and **Reply-To** = visitor email). Do not assume success until you see the message in the inbox.

---

## 8. HTTPS

Enable **SSL/TLS** or AutoSSL for the primary domain in cPanel. The site and `/api/*` should be served over **https://** only.

---

## 9. Redeploy after code changes

```bash
cd ~/portfolio-app
git pull   # or upload changed files
npm ci
npm run build
rsync -av --delete dist/ ~/public_html/
```

cPanel → Node.js app → **Restart**.

---

## 10. Local development (Windows / Git Bash)

```bash
npm run dev:full
```

- Vite on `http://localhost:5173`
- API on `http://localhost:3001`
- Vite proxies `/api` → `:3001`

Mail does not send on Windows; the API returns an honest error instead of fake success.

---

## Reference PHP (read-only)

Legacy `api.php` used PHPMailer `IsMail()` with `userName`, `userEmail`, `phone_no`, `content`. The Node API expects JSON: `name`, `email`, `phone`, `message`.
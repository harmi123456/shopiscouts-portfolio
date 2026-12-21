# Jay Varmora — Portfolio (monorepo)

React + Vite frontend (Vercel) and Express contact API (Render) with SMTP email delivery.

```text
portfolio/
├── frontend/     # React app → Vercel
├── backend/      # Express API → Render
├── .gitignore
└── README.md
```

## Local development

### 1. Backend

```bash
cd backend
cp .env.example .env
# Edit .env: SMTP_*, CONTACT_* (optional for API-only tests)
npm install
npm run dev
```

API: `http://localhost:10000`  
Health: `GET /`  
Mail status: `GET /api/contact-status`

### 2. Frontend

```bash
cd frontend
cp .env.example .env
# Optional for dev: VITE_API_URL=http://localhost:10000
# If omitted, Vite proxies /api to http://localhost:10000
npm install
npm run dev
```

Site: `http://localhost:5173`

### 3. Verify backend (no send)

```bash
cd backend
npm run verify
```

## Deploy backend → Render

1. Push this repository to GitHub.
2. [Render](https://render.com) → **New Web Service** → connect the repo.
3. Settings:

| Field | Value |
|--------|--------|
| **Root Directory** | `backend` |
| **Runtime** | Node |
| **Build Command** | `npm install` (not `npm run build` — there is no build script) |
| **Start Command** | `npm start` |

4. Environment variables (from `backend/.env.example`):

| Variable | Notes |
|-----------|--------|
| `NODE_ENV` | `production` |
| `PORT` | Render sets this automatically (e.g. `10000`) |
| `CORS_ORIGIN` | Your Vercel URL, e.g. `https://your-app.vercel.app` (comma-separated for previews) |
| `CONTACT_TO_EMAIL` | Inbox for submissions |
| `CONTACT_FROM_EMAIL` | Verified SMTP sender |
| `CONTACT_FROM_NAME` | Display name in From header |
| `SMTP_HOST` | e.g. `smtp.gmail.com` or your provider |
| `SMTP_PORT` | Usually `587` |
| `SMTP_SECURE` | `false` for STARTTLS on 587 |
| `SMTP_USER` | SMTP username |
| `SMTP_PASS` | SMTP password or app password (never commit) |

5. Deploy and note the public URL, e.g. `https://your-service.onrender.com`.
6. Confirm:

```bash
curl -s https://your-service.onrender.com/
curl -s https://your-service.onrender.com/api/contact-status
```

`mail.available` should be `true` when SMTP and `CONTACT_FROM_EMAIL` are set.

## Deploy frontend → Vercel

1. Import the same GitHub repo in [Vercel](https://vercel.com).
2. Settings:

| Field | Value |
|--------|--------|
| **Root Directory** | `frontend` |
| **Framework Preset** | Vite |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |

3. Environment variable:

```env
VITE_API_URL=https://your-service.onrender.com
```

No trailing slash. Redeploy after adding the variable.

4. `frontend/vercel.json` keeps SPA routing and static `robots.txt`, `llms.txt`, and ARD manifest exclusions.

## Contact form flow

- Browser → `POST {VITE_API_URL}/api/contact` (JSON: `name`, `email`, `phone`, `message`).
- API validates input, rate-limits by IP, sends mail via **SMTP**.
- **From:** `CONTACT_FROM_EMAIL` / `CONTACT_FROM_NAME`.
- **Reply-To:** visitor’s email.
- **To:** `CONTACT_TO_EMAIL` (default `jayvarmora16@gmail.com` if unset).

Success is returned only after Nodemailer accepts the message.

## Manual setup checklist

- [ ] Render web service with `backend` root and env vars
- [ ] SMTP provider credentials and verified sender address
- [ ] Vercel project with `frontend` root and `VITE_API_URL`
- [ ] `CORS_ORIGIN` on Render matches the live Vercel URL(s)
- [ ] Test contact form on production; confirm inbox delivery
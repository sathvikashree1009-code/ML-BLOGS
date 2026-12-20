# ML Blogs — Machine Learning Based Blogging Platform for Developers & Hackers

A full-stack blogging platform for developers, combining a modern blog engine with ML-powered features: recommendations, toxic content detection, semantic search, user skill profiling, vulnerable code detection, an AI chatbot, and more. Built as a microservices architecture (Node.js + Python FastAPI + React).

🔗 **Live:** [ml-blogs-beta.vercel.app](https://ml-blogs-beta.vercel.app/) &nbsp;·&nbsp; **API:** [ml-blogs-1.onrender.com](https://ml-blogs-1.onrender.com)

## ✨ Features

### Core
- JWT authentication (register/login/profile, roles, banned accounts)
- **Email OTP verification** — new accounts stay inactive until a 6-digit code is entered
- **Forgot / reset password** — single-use, time-limited reset links
- Blog CRUD with Markdown + syntax-highlighted code snippets
- Tags system with filtering and pagination
- GitHub repository integration (attach repos to posts, show stars/language/description)
- Comments with replies, likes
- Bookmarks / saved posts
- Follow authors + personalized feed
- Public author profiles with profile completion

### Authentication & account security
- **Registration** (`POST /api/auth/register`): full name, email, username, password + confirmation → creates an **unverified** account and emails a **6-digit OTP**.
- **OTP verification** (`POST /api/auth/verify-otp`): code expires after **5 minutes**, max **5 attempts**, stored only as a SHA-256 hash (with `OTP_PEPPER` / `JWT_SECRET`). A JWT is issued only after verification succeeds.
- **Resend OTP** (`POST /api/auth/resend-otp`): **60-second cooldown** between requests; a new code invalidates the previous one.
- **Login** (`POST /api/auth/login`): accepts **email or username**; unverified accounts are redirected to the OTP screen instead of being logged in.
- **Forgot password** (`POST /api/auth/forgot-password`): always returns the same generic message so account existence is never revealed. Reset tokens are random 32-byte values, stored only as SHA-256 hashes, expire after **15 minutes**, and are **single-use**.
- **Reset password** (`POST /api/auth/reset-password`): validates the hashed token, updates the bcrypt password hash and clears the token.
- Per-route rate limiting on register / login / verify / resend / forgot / reset endpoints.
- Legacy accounts that existed before the OTP flow are grandfathered as verified on server start.

### ML / Intelligence
- Toxic content detection (heuristic NLP, blocks toxic posts)
- Recommendation engine (tag overlap + popularity, cold-start by popularity)
- Semantic search (TF-IDF → sentence-transformers embeddings when installed)
- User skill profiling (beginner/intermediate/advanced from posting behavior)
- Vulnerable code detection (SQLi, XSS, command injection, hardcoded secrets, weak crypto, path traversal, insecure deserialization, SSRF)
- AI chatbot (rule-based + optional Groq LLM)
- AI writing assistant (outline/summary/tags)
- Plagiarism / duplicate detection (Jaccard similarity)

### Content tools
- Image upload (cover images)
- Drafts & scheduled publishing (auto-publish when due)
- Share buttons (X, LinkedIn, copy link)
- Table of contents (auto-generated from headings)
- Search filters (date range, min reading time)
- Reading time estimate
- Related posts

### Analytics & admin
- Per-author analytics dashboard (views, likes, top posts, 14-day chart)
- Admin moderation panel (flagged content, ban users, delete posts)
- RSS feed (`/feed.xml`)
- Email digest (subscribe + send, SMTP optional)

### Polish
- Redesigned UI: **Blush Pink `#F4C2C2`**, **Deep Wine `#722F45`** and **Kelly Green `#4CBB17`** over warm ivory/charcoal neutrals, with Playfair Display headings, Inter body text and JetBrains Mono for code
- Light theme by default, dark mode toggle (preference saved locally)
- Multi-language (EN/ES/HI)
- Code playground (run JS in-browser, Python via backend)
- PWA (installable, offline-capable; service worker is production-only and update-safe)
- Responsive UI with a mobile navigation menu

## 🏗️ Architecture

```
ml-blogs/
├── client/        # React + Vite + Tailwind (frontend)
├── server/        # Node.js + Express + Mongoose (main backend)
└── ml-service/    # Python FastAPI (ML microservice)
```

- **Node.js (main backend):** auth, blogs, GitHub, comments, bookmarks, social, analytics, admin, upload, RSS, digest, AI, code runner, APIs
- **Python FastAPI (ML service):** toxic detection, recommendations, semantic search, vulnerable code scan, chatbot
- **MongoDB:** data store (Atlas or local)
- **React (Vite):** frontend UI

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.10+
- MongoDB (local or Atlas URI)

### 1. Install dependencies
```bash
npm run install:all          # root + client + server
cd ml-service && pip install -r requirements.txt
```

### 2. Configure server environment
```bash
cd server
cp .env.example .env
```
Set at minimum `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, and **one email provider** (see below).
On Windows PowerShell use `Copy-Item .env.example .env` instead of `cp`.

### 3. Run
```bash
# Terminal 1 (root) — backend + frontend
npm run dev

# Terminal 2 — ML service
cd ml-service && uvicorn main:app --reload --port 8000
```

Open http://localhost:5173

## 📧 Email configuration (required for real OTP / reset emails)

OTP verification and password reset need an email provider on the **server**. Configure **one** of these in `server/.env` (local) or in the Render dashboard (production). Never put these secrets in the frontend or commit them to git.

| Provider | Variables | Notes |
| --- | --- | --- |
| **Resend** (recommended, HTTPS) | `RESEND_API_KEY`, `EMAIL_FROM` | Works on Render free tier (outbound SMTP ports are often blocked). Without a verified domain use `EMAIL_FROM=ML Blogs <onboarding@resend.dev>` — Resend then only delivers to your own Resend account email. Add a domain to send to any address. |
| **Brevo** (HTTPS) | `BREVO_API_KEY`, `EMAIL_FROM` | Sender must be a verified sender/domain in Brevo. |
| **SMTP** (nodemailer) | `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | e.g. Gmail app password, Brevo SMTP relay, Mailtrap. Use port `465` with `SMTP_SECURE=true`, or `587` / `2525` with `false`. |

Resolution order: **Resend → Brevo → SMTP**. If none is configured:
- `DEV_EMAIL_FALLBACK=false` (default, production): registration returns `503 EMAIL_NOT_CONFIGURED`; forgot-password returns the generic message and logs the reset URL only on the server.
- `DEV_EMAIL_FALLBACK=true` (**local testing only**): the OTP / reset link is included in the API response and logged to the console so the flow can be tested without an inbox.

Other auth/security variables:
- `OTP_PEPPER` — optional server secret mixed into OTP hashes (falls back to `JWT_SECRET`). Set it in production and keep it stable.
- `CLIENT_URL` — public URL of the frontend used for CORS and reset links. May be a comma-separated list, e.g. `https://ml-blogs-beta.vercel.app,http://localhost:5173`. `http://localhost:5173` and `http://127.0.0.1:5173` are always allowed for local development.
- `JWT_SECRET`, `JWT_EXPIRES_IN` — token signing secret and lifetime.

### Optional upgrades
- True semantic search: `pip install sentence-transformers` in ml-service, restart
- Real LLM chatbot/assistant: set `GROQ_API_KEY` in server/.env
- Admin role: `node promote.js <email>`

## ☁️ Deployment (free tier)

| Service | Platform | Notes |
| --- | --- | --- |
| Frontend (`client/`) | **Vercel** | Build command `npm run build`, output `dist`. Set `VITE_API_URL=https://<your-render-backend>.onrender.com/api`. |
| Backend (`server/`) | **Render** (Web Service) | Build `npm install`, start `npm start`. Set `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL=https://ml-blogs-beta.vercel.app`, and email provider variables (`RESEND_API_KEY` + `EMAIL_FROM`, or `BREVO_API_KEY` + `EMAIL_FROM`, or `SMTP_*`), plus `OTP_PEPPER`. Do **not** set `DEV_EMAIL_FALLBACK=true` in production. |
| ML service (`ml-service/`) | **Render** (Web Service) | Build `pip install -r requirements.txt`, start `uvicorn main:app --host 0.0.0.0 --port $PORT`. Set `ML_SERVICE_URL` on the backend to this service's URL. |
| Database | **MongoDB Atlas** | Use the Atlas connection string as `MONGO_URI`. |

`render.yaml` documents the Render services and environment variables. Any change to server environment variables requires a manual redeploy on Render.

## 📁 Project Structure

```
client/src/
  components/   Navbar, BlogCard, Chatbot, CommentSection,
                AuthShell, PasswordInput
  pages/        Home, Login, Register, VerifyOtp, ForgotPassword, ResetPassword,
                CreateBlog, BlogDetail, Profile, Saved, UserProfile, Analytics,
                Admin, Playground
  context/      AuthContext, LanguageContext
  api.js        Axios instance + token helpers
  utils.js

server/src/
  controllers/  auth, blog, github, recommendation, search, skill, vuln, chat,
                comment, bookmark, social, analytics, rss, digest, ai, run, upload
  models/       User, Blog, Comment, Subscriber
  routes/       authRoutes (register, verify-otp, resend-otp, login, me,
                forgot-password, reset-password)
  services/     mlService, githubService
  utils/        email.js (Resend / Brevo / SMTP)
  middleware/   auth, errorHandler, rateLimit

ml-service/
  main.py       FastAPI: toxic-check, recommend, semantic-search, vuln-scan, chat
```

## 📄 License
MIT

# Restaurant Management System

A full-stack restaurant platform: customer ordering and table booking, a waiter/kitchen/cashier workflow, inventory with recipes, billing with partial payments and approved refunds, reports, and role-based administration. Interface in **English and አማርኛ (Amharic)**.

- **Backend:** Node.js 18+, Express, MySQL 8 (`backend/`)
- **Frontend:** React 18, Vite, Tailwind (`frontend/`)
- **Roles:** Admin, Manager, Cashier, Waiter, Kitchen, Customer

## Quick start (Docker)

```bash
cp .env.example .env        # fill in every empty value; see comments inside
docker compose up -d --build
# open http://localhost:8080
```

The compose file refuses to start without strong secrets. The API refuses to boot in production with a `JWT_SECRET` shorter than 32 characters or with `SEED_DEMO=true`.

Create the first administrator (works in production; demo seeding does not):

```bash
docker compose exec \
  -e ADMIN_EMAIL=owner@example.com -e ADMIN_PASSWORD='Choose-A-Str0ng-One' -e ADMIN_NAME='Your Name' \
  backend npm run create-admin
```

Never enable `SEED_DEMO` in production: it creates accounts with a known password.

## Local development

```bash
# Backend (needs a running MySQL 8)
cd backend && cp .env.example .env     # set DB_* and JWT_SECRET, SEED_DEMO=true for demo data
npm ci && npm run dev                  # http://localhost:5000

# Frontend
cd frontend && npm ci && npm run dev   # http://localhost:5173 (set VITE_API_URL=http://localhost:5000/api)
```

Demo accounts (only when `SEED_DEMO=true`): `admin@resto.com`, `manager@resto.com`, `waiter@resto.com`, `cashier@resto.com`, `kitchen@resto.com`, `customer@resto.com`. The demo password is printed by the seeder at startup and must never be used outside development.

## Configuration (backend/.env)

| Variable | Purpose |
|---|---|
| `JWT_SECRET` | Required. 32+ random characters in production. |
| `DB_HOST` `DB_PORT` `DB_USER` `DB_PASSWORD` `DB_NAME` | MySQL connection. Use a dedicated least-privilege user, not `root`. |
| `CLIENT_URL` | Comma-separated browser origins allowed by CORS. |
| `APP_TIMEZONE` | Business timezone for "today" and report boundaries. Default `Africa/Addis_Ababa`. |
| `TRUST_PROXY` | Number of reverse proxies in front of the API (`1` behind nginx/compose). Needed for correct per-IP rate limiting. |
| `SMTP_*`, `MAIL_FROM` | Password-reset email. |

## Database

The base schema is created on first start. Every later change is a numbered file in `backend/migrations/` (`NNN_name.sql`), applied once, in order, and recorded in `schema_migrations`. To change the schema, add a new migration file; never edit an applied one.

## Testing

```bash
cd backend  && npm test            # unit + API tests (needs MySQL, see .env)
cd backend  && npm run test:e2e    # behavioural audit (70+ checks) against a running API on :5055
cd frontend && npm run lint && npm test && npm run build
```

The end-to-end audit exercises authorization, price tampering, inventory, payments, refunds, concurrency (simultaneous payments, double refund approval, single-use promo), idempotent ordering, IDOR and rate limiting. CI (`.github/workflows/ci.yml`) runs everything against a MySQL service.

## Security design

- Prices are always computed on the server; client-supplied amounts are ignored.
- Sessions are server-side and revocable: logout, password change and account deactivation invalidate tokens immediately.
- Passwords: minimum 8 characters with a letter and a number; common passwords rejected; bcrypt hashing; reset tokens stored hashed.
- Rate limits per IP+email and per IP on login, plus limits on registration and password reset.
- Money-moving code locks the affected rows, so simultaneous payments or refund approvals cannot double-apply.
- An order cannot be completed until its invoice is paid (managers/admins may override, e.g. for a comped meal). Cancelling restores stock and frees the table; an order with payments must be refunded first.
- Refunds keep the original billed amount (`originalTotal`) and the cumulative `refundedTotal` on the invoice.
- `POST /orders` accepts an `Idempotency-Key` header so retries and double-clicks never create duplicate orders. The web app sends it automatically.
- The nginx image sends a strict Content-Security-Policy and standard security headers.

## Known limitations

- **Mobile-money payments are recorded, not verified.** Telebirr / CBE Birr references are format-checked and de-duplicated but not confirmed with the provider; that needs an integration with the provider's API.
- **The session token is stored in the browser's `localStorage`.** There are no XSS sinks in the code and the CSP limits scripts to this site, but moving to `HttpOnly` cookies would be stronger.
- **Rate-limit counters live in process memory.** Running several API instances needs a shared store (e.g. Redis).
- **Amharic coverage is partial.** Navigation, the sign-in page and common actions are translated; other pages fall back to English and can be translated by adding entries to `frontend/src/i18n/am.js`.
- `/reports/sales` period breakdowns do not yet subtract refunds per period (the summary totals do).

## አጭር መግለጫ (Amharic summary)

ይህ የሬስቶራንት አስተዳደር ሥርዓት ነው፤ ትዕዛዝ፣ ጠረጴዛ ማስያዣ፣ ወጥ ቤት፣ ክምችት፣ ክፍያና ገንዘብ ተመላሽ፣ እንዲሁም ሪፖርቶችን ያስተዳድራል። በ Docker ለማስጀመር `.env.example`ን ወደ `.env` ገልብጠው ሁሉንም ባዶ እሴት ይሙሉ፤ ከዚያ `docker compose up -d --build` ያሂዱ። ሚስጥራዊ ቁልፍ (`JWT_SECRET`) ቢያንስ 32 ቁምፊ መሆን አለበት። የማሳያ መለያዎችን (`SEED_DEMO`) በእውነተኛ ሥራ ላይ በጭራሽ አያብሩ። ቋንቋ ከላይኛው ምናሌ ወደ አማርኛ ይቀየራል።

# Changelog (hardening release)

## Fixed
- **Admins and managers could not add menu categories.** The UI never called the (working) category API: the item form only showed a plain dropdown once any category existed, and the manager page had no way to add one at all, so with zero categories a dish could not be created either. Added a **Categories** manager (add, rename, hide/show, delete with confirmation) on both Menu pages, plus a "+ New category" shortcut inside the item form that selects the new category automatically.
- **API failed to start**: duplicate `verifyToken` declaration in `backend/routes/authRoutes.js`.
- Orders could be completed with no payment; reports then counted them as sales.
- Cancelling an order left stock consumed and the table occupied; paid orders could be cancelled without a refund.
- Kitchen staff could change stock levels without approval.
- Concurrent orders could fail with an InnoDB deadlock surfaced as HTTP 500; transactions now retry.
- Reports "sales" ignored refunds and disagreed with the dashboard; it is now net of refunds (`grossSales` added).
- `package-lock.json` was out of sync (`npm ci` failed); unused `express-validator` removed.
- Frontend `npm run lint` had no configuration and failed; ESLint configured (0 errors).

## Security
- Real credentials were shipped in `backend/.env`; removed. **Rotate the JWT secret, DB password and SMTP password that were in that file.**
- Per-IP login throttling (password spraying); stronger password policy; payment reference format validation.
- Production start-up refuses weak `JWT_SECRET` or `SEED_DEMO=true`.
- Strict CSP and security headers in the nginx image.

## Data integrity & performance
- `Idempotency-Key` support on order creation (and sent automatically by the web app).
- Refunds preserve `originalTotal` and `refundedTotal` on invoices.
- Date filters rewritten as index-friendly ranges; new indexes (payments query: 50,000 rows scanned -> 4,173).
- Explicit business timezone (`Africa/Addis_Ababa`) shared by Node and MySQL.
- Migration system (`backend/migrations`, `schema_migrations`).

## Frontend
- Removed 45 unused files, a stale 188-file duplicate project folder and the committed `dist/`.
- One HTTP client (axios removed), 20 s request timeout.
- `xlsx` (CDN tarball) replaced by `exceljs`; PDF/Excel libraries load only on export.
- Amharic interface option, Ethiopic font stack, visible keyboard focus, reduced-motion support.

## Added
- Dockerfiles, `docker-compose.yml`, nginx config, GitHub Actions CI, README, 70-check end-to-end audit, frontend tests.

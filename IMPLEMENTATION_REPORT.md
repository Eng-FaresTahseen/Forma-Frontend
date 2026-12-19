# Implementation Report

## Completed
- Public landing page at `/` (hero, features, app showcase with replaceable screenshots, how it works, download from runtime config, static FAQ, footer; no admin links).
- Admin shell and login, with backend `/api/admin/me` ADMIN verification, guards, access-denied page.
- Admin modules: Dashboard, Analytics, Users (list, detail, subscription actions), Subscriptions (list, audit detail), Subscription Requests (approve/reject), Redemption Codes (one-time code dialog with Copy, revoke), Support (list, detail, public messages vs. internal notes), FAQ, AI Spending (read-only), App Releases (sync form).
- Auth: in-memory access token, session-scoped refresh token, shared single refresh on concurrent 401s, retry once, no refresh on 403.
- Runtime config (`public/runtime-config.json`), `vercel.json` (SPA fallback, noindex header for `/admin`), `robots.txt` disallowing `/admin`.

## Tests and build: NOT executed
This environment has no network access, so `npm install`, `ng build` and `ng test` were never run. Nothing in this project has been compiled. A spec file for the API services was written (`src/app/core/services/admin-services.spec.ts`) but not run. Expect to fix a few compile errors on the first build.

## Known gaps
- No specs yet for: AuthService login/logout/refresh, guards, interceptor concurrency, support note separation, public page.
- Admin routes get noindex only through the Vercel header, not a meta tag.
- `runtime-config.json` still contains placeholder URLs.

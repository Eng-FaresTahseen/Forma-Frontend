# Implementation Report

## Completed — public website (`/`)
Hero, features, app showcase (replaceable screenshots in `public/assets/app-screenshots/`), how it works, download (URL from runtime config, graceful fallback when empty), static FAQ, footer. No admin links. No anonymous call to `/api/faq`.

## Completed — admin (`/admin`)
Login, ADMIN verification via `GET /api/admin/me`, access-denied page, guards, shell (sidebar, topbar, breadcrumbs), and these modules: Dashboard, Analytics, Users (list, detail, usage, subscription actions), Subscriptions (list, audit detail), Subscription Requests (approve/reject), Redemption Codes (one-time code dialog with Copy, revoke), Support (public messages vs. internal notes, status, assignee, read), FAQ, AI Spending (read-only), App Releases (sync form).

## Authentication
In-memory access token, session-scoped refresh token, functional interceptor, single shared refresh for concurrent 401s, one retry per request, no refresh on 403, logout on refresh failure, session restore on reload. Backend remains the final authority.

## Runtime configuration
`public/runtime-config.json` (`apiBaseUrl`, `androidDownloadUrl`), loaded before app init, served `no-store`. The template ships with placeholders: set real values before deploying.

## Tests and build (as reported by the project owner)
Run on the owner's machine (not in the environment that produced this report, which has no network access):
- `npm install` — OK
- `ng build` — clean, no errors
- `ng test` — 32 tests, 0 failures

Spec files: `auth.service.spec.ts`, `auth.interceptor.spec.ts`, `guards.spec.ts`, `admin-services.spec.ts`, `redemption-codes.component.spec.ts`, `ticket-detail.component.spec.ts`, `home.component.spec.ts`.

## Noindex / robots
`robots.txt` disallows `/admin`; admin pages set `<meta name="robots" content="noindex, nofollow">`; `vercel.json` adds `X-Robots-Tag` for `/admin/*`.

## Known limitations (backend has no endpoint)
Role changes, user deletion/suspension, AI budget editing, release list/edit/delete, support text search, authenticated-free public FAQ. These are intentionally not simulated.

## Deployment
Vercel, framework preset "Other". `vercel.json` provides the build command, output directory `dist/forma-web/browser`, SPA fallback (refresh on `/admin/users` does not 404), and headers. Backend must set `CORS_ALLOWED_ORIGINS` to the exact Vercel origin (no trailing slash, no wildcard).

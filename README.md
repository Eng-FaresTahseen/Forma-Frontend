# Forma Angular Web — work in progress

## Status

All planned steps are complete: scaffold, core auth, public site, admin shell + login, all admin modules, build and tests (see `IMPLEMENTATION_REPORT.md`).

## Run it

```bash
npm install
ng serve      # dev
ng build      # production build
ng test       # unit tests
```

Edit `public/runtime-config.json` with your real values before deploying:

```json
{
  "apiBaseUrl": "https://your-forma-backend-domain",
  "androidDownloadUrl": "https://your-apk-url"
}
```

Log in at `/admin/login` with an existing ADMIN account from the Spring Boot backend.

## Replacing placeholder screenshots

The App Showcase section on the home page uses CSS fallback placeholders.
Drop real screenshots into `public/assets/app-screenshots/` and set each
slide's `screenshot` field in `home.component.ts` to that file's path
(e.g. `'assets/app-screenshots/home.png'`) to swap them in.

## Vercel deployment

- Framework preset: Other. `vercel.json` sets the build command, the output directory (`dist/forma-web/browser`), the SPA fallback (so refreshing `/admin/users` does not 404), `X-Robots-Tag: noindex` for `/admin/*`, and `no-store` for `runtime-config.json`.
- Edit `public/runtime-config.json` before deploying: set `apiBaseUrl` (your Spring Boot backend) and `androidDownloadUrl` (the public APK URL).
- On the backend set `CORS_ALLOWED_ORIGINS` to the exact deployed origin (for example `https://forma-egy.vercel.app`). A browser "Failed to fetch" almost always means a wrong `apiBaseUrl` or a missing CORS origin.

# Deployment — Vercel project setup for `web/`

Goal: every push to `main` on GitHub deploys `web/` to Vercel production; other branches get preview URLs.
Status (2026-12-12): the UI still uses mock auth/data (see `KNOWN_ISSUES.md`), so a deploy shows the demo app with demo logins. Not production-ready until the backend is wired.

## One-time setup (Vercel dashboard)
1. Push the repo to GitHub (`git push origin main`; remote `https://github.com/solatmehmood/skolgrid.git`).
2. Vercel -> Add New -> Project -> import the GitHub repo (authorize the Vercel GitHub app for it).
3. **Root Directory = `web`** (the Next.js app is not at the repo root). Framework preset: Next.js (auto-detected).
4. Build settings (defaults): install `npm install`, build `next build`, output default. Node.js 22.x or newer.
5. Environment Variables (Production + Preview), names from `web/.env.example`:
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (public)
   - `SUPABASE_SERVICE_ROLE_KEY` (secret, server only, never `NEXT_PUBLIC_`)
   - `NEXT_PUBLIC_APP_URL` (the production URL / custom domain)
   - `RESEND_API_KEY` or `BREVO_API_KEY`, `EMAIL_FROM`
   - `GEMINI_API_KEY`
   Without the Supabase keys the app runs in mock/preview mode (`isSupabaseConfigured()` false; middleware passes through).
6. Settings -> Git: Production Branch = `main`.
7. Deploy. Later: Settings -> Domains to attach a custom domain.

## Separate projects
`landing/` (Next.js) and `marketing/` (static HTML) are not part of the `web` project. Create one Vercel project each with Root Directory `landing` or `marketing`.

## Before relying on a production deploy
- Run locally from `web/`: `npm run typecheck`, `npm run lint:tokens`, `NODE_ENV=production npx next build` (stop the dev server first; build and dev share `web/.next`).
- Apply `supabase/migrations/*.sql` to the Supabase project before enabling real auth.
- `web/.next`, `*.tsbuildinfo`, `.env*` are git-ignored; never commit secrets.

## CLI alternative
`npm i -g vercel`, then in `web/`: `vercel link`, `vercel env pull` (sync env), `vercel --prod` (manual deploy), `vercel git connect` (link repo).

## Troubleshooting
- 404 / "no Next.js detected": Root Directory is not `web`.
- Build fails on types: run `npm run typecheck` locally first.
- Login redirect loops after adding Supabase keys: `middleware.ts` becomes active (role-prefix checks); confirm profiles exist and migrations are applied.
- Console `favicon.ico` 404 is a known open item.

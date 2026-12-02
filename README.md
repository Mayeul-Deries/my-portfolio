# my-portfolio

Personal portfolio of Mayeul Deries: French at `/`, English at `/en`.

## Stack

- Next.js 16 (App Router), React 19, Tailwind CSS 4, TypeScript
- Supabase: Postgres (content), Storage (images, CV), Auth (admin magic link)
- Zod (form validation), Vitest (tests), ESLint
- Hosted on Vercel

The public pages are prerendered at build time. Every write in the admin revalidates them, so content changes go live without a redeploy.

## Environment variables

Put them in `.env.local` for development and in the Vercel project settings (Production and Preview):

| Variable | Use |
|---|---|
| `SUPABASE_URL` | `https://<project-ref>.supabase.co` |
| `SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_…`, auth only, server-side |
| `SUPABASE_SECRET_KEY` | `sb_secret_…`, data and storage, server-side only |
| `ADMIN_EMAIL` | the only email allowed into `/admin` |
| `CRON_SECRET` | random string (32+ chars) protecting `/api/keepalive` |

None of them is exposed to the browser.

## Development

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

## Admin

Go to `/admin`, enter the admin email and open the magic link **in the same browser** (PKCE). Projects, experiences and the profile are edited there; each save is live immediately.

One-time Supabase setup:

1. Auth → URL Configuration: add `http://localhost:3000/admin/auth/callback` and `https://<production domain>/admin/auth/callback` to the redirect URLs.
2. Auth → Users: create (or invite) the user whose email is `ADMIN_EMAIL`. Sign-ups are never created from the login form.

## Database

The schema lives in `supabase/migrations/0001_init.sql`: tables `projects`, `experiences` and `profile` (single row), plus the public `media` bucket. Apply it to a new project with the Supabase SQL editor or the Supabase CLI.

Row Level Security is enabled with no policies on purpose: the Supabase Data API exposes nothing, and the server reads and writes with the secret key. The security advisor's "RLS enabled, no policy" notices are expected.

A daily Vercel cron (`vercel.json`) calls `/api/keepalive` so the free-plan project is not paused for inactivity.

Decisions and their reasons are logged in [`docs/decisions.md`](docs/decisions.md).

## Roadmap

Phase 2: visual redesign, accessibility fixes, and display of the new fields (project role, context, result and image; CV; availability).

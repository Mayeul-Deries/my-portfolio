# my-portfolio

Personal portfolio of Mayeul Deries: French at `/`, English at `/en`.

## Stack

- Next.js 16 (App Router), React 19, Tailwind CSS 4, TypeScript
- Supabase: Postgres (content), Storage (images), Auth (admin email + password)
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
| `RESEND_API_KEY` | optional: emails each contact request to `ADMIN_EMAIL` through Resend. Without it the form still stores requests and sends nothing. Redeploy after setting it, the privacy page mentions Resend at build time |
| `CONTACT_FROM` | optional sender, e.g. `Mayeul Deries <contact@your-domain>`, on a domain verified in Resend. Default: `onboarding@resend.dev`, which Resend only delivers to your own account address |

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

Go to `/admin` and sign in with the admin email and password. Projects (case studies), experiences, services, testimonials, the FAQ and the profile are edited there; each save is live immediately. Contact requests are listed under Demandes, where they can only be read and deleted.

One-time Supabase setup:

1. Auth → Users: create the user whose email is `ADMIN_EMAIL`, with a password. The login form never creates accounts.
2. Auth → Sign In / Providers: turn off "Allow new users to sign up". Other accounts are refused anyway, but there is no reason to let them exist.

## Database

The schema lives in `supabase/migrations/`:

- `0001_init.sql`: tables `projects`, `experiences` and `profile` (single row), plus the public `media` bucket;
- `0002_freelance.sql`: tables `services`, `testimonials`, `faqs` and `leads`, and the case-study columns.

Apply them in order with the Supabase SQL editor or the Supabase CLI, **before** deploying the code that reads them: the build fails on a missing table.

Row Level Security is enabled with no policies on purpose: the Supabase Data API exposes nothing, and the server reads and writes with the secret key. The security advisor's "RLS enabled, no policy" notices are expected.

A daily Vercel cron (`vercel.json`) calls `/api/keepalive` so the free-plan project is not paused for inactivity.

Decisions and their reasons are logged in [`docs/decisions.md`](docs/decisions.md).

## Roadmap

Phase 2: visual redesign, accessibility fixes, and display of the new fields (project role, context, result and image; availability).

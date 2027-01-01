# Decisions

One entry per decision, newest at the bottom. Reopen a decision by adding a new entry that supersedes it.

## Existing decisions (recorded 2026-12-02)

### 2026-12-02 — French at `/`, English at `/en`
French is served at `/` (rewritten to `/fr`, and `/fr` redirects to `/`) because it is the best URL for ranking on the name. English lives at `/en`.

### 2026-12-02 — WhatsApp number never in clear in the HTML
The number is sent reversed and rebuilt on click, so scrapers reading the HTML never see it as-is.

### 2026-12-02 — System theme until the user picks one
The theme follows `prefers-color-scheme` until the user toggles it; the choice is then saved in `localStorage`. An inline script applies it before paint to avoid a flash.

### 2026-12-02 — Keep the SEO surface
Canonical URLs, hreflang alternates, the sitemap, Open Graph images and JSON-LD stay in place through every refactor.

## Portfolio v2, phase 1 (2026-12-02)

### 2026-12-02 — Content in Supabase instead of Keystatic
Content moves from `content/*.json` (Keystatic, GitHub storage, one commit and redeploy per save) to Supabase (Postgres + Storage + Auth, free plan). The public site stays static and the database is only read at build time, on revalidation and in the admin, so cold starts do not matter. Rejected: Neon + Drizzle, which never pauses but needs an ORM, Auth.js and Vercel Blob (four pieces instead of one). The free-plan pause is handled by a daily keep-alive cron.

### 2026-12-02 — Admin auth by Supabase magic link
`signInWithOtp` with `shouldCreateUser: false` (the admin user is created once in the dashboard) plus an `ADMIN_EMAIL` allowlist, checked in three places: the proxy (optimistic redirect), `requireAdmin()` at the top of every admin page, and every Server Action. No GitHub OAuth app to configure. Limit: the link must be opened in the browser that requested it (PKCE).

### 2026-12-02 — Data access server-side only, with the secret key
RLS is enabled on every table with no policies, so the Supabase Data API exposes nothing, even with the publishable key. The WhatsApp number is therefore only readable by the server. The publishable key is used for auth only, server-side; there is no `NEXT_PUBLIC_*` variable. The Supabase security advisor therefore reports `rls_enabled_no_policy` (INFO) on the three tables: this is intended, not a finding to fix.

### 2026-12-02 — Localized fields as `jsonb` `{ fr, en }`
Same shape as the existing `Localized<T>`, so components barely change. The shape is enforced by Zod at write time (the admin is the single write path).

### 2026-12-02 — Revalidation by path
Every write calls `revalidatePath("/[lang]", "layout")`. The site has two pages, so cache tags would add nothing. No `cacheComponents`.

### 2026-12-02 — No ORM, no generated types
`@supabase/supabase-js` plus hand-written row types next to the Zod schemas.

### 2026-12-02 — Images and CV in Supabase Storage
Public bucket `media`. Uploads go through Server Actions with type and size validation; `serverActions.bodySizeLimit` is raised to `5mb`.

### 2026-12-02 — No git history rewrite for the WhatsApp number
The repo is public, the number may already have been collected, and a force-push breaks PR refs. If that is a problem, change the number. The number leaves the repo when `content/` is deleted.

### 2026-12-02 — Two phases
Phase 1: data + admin with the current design, plus tooling and security headers (they protect the CRUD code). Phase 2: visual redesign, accessibility fixes (menu `inert`/Escape/focus, `MotionConfig reducedMotion="user"`, H1 and bio visible without JS) and display of the new fields (role, context, result, image, CV, availability). Accessibility fixes wait for phase 2 because those components will be rewritten; fixing them twice is wasted work.

### 2026-12-02 — Security headers without a strict CSP
Every response gets `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY` and a `Permissions-Policy` that disables camera, microphone and geolocation. No strict Content-Security-Policy: the inline JSON-LD and `ThemeScript` would need per-request nonces, which force dynamic rendering and break the static site. HSTS is already sent by Vercel.

### 2026-12-03 — Admin auth by email and password (supersedes the magic link)
`signInWithPassword` on the single Supabase account whose email is `ADMIN_EMAIL`. The form rejects any other email before calling Supabase, and `requireAdmin()` still checks the email on every page and Server Action. Chosen over the magic link for convenience: no email round trip and no same-browser constraint. Trade-off: a password that can leak or be guessed (Supabase rate-limits attempts); someone with access to the mailbox can reset it either way. The `/admin/auth/callback` route is removed. Public sign-ups should be disabled in the Supabase dashboard.

### 2026-12-30 — 4 projects on the home, the rest on an index page
The home shows at most 4 case studies, featured first, and links to `/realisations` (`/en/work`), which lists them all, so the home stays short when projects are added from the admin. Supersedes the 6-card limit and the temporary redirects of the index URLs to the home anchor. Offers are grouped as websites / automation and tools, so prices ascend inside each group.

### 2026-12-30 — Call requests on the site instead of Cal.com
The contact section offers a small calendar (Monday to Friday, every half hour from 9:00 to 17:30, from the next day). It stores a request in `leads` and emails it; the owner confirms by hand, so two people can ask for the same slot. Rejected: Cal.com, one more account and third party for very few calls. `profile.booking_url` stays in the database, unused.

### 2026-12-30 — One page per trade, in French only
`src/lib/trades.ts` holds one page per line of business, linked from the footer, to answer searches such as "création site internet artisan Grenoble". Each page needs its own problems, examples and questions: near-identical pages fall under Google's doorway rule. `/mayeul-deries` targets searches for the name.

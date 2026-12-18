# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Visitors (primary):** shopkeepers, craftspeople, independents and small businesses (TPE/PME) around Grenoble looking for a website, plus businesses anywhere in France wanting to automate repetitive tasks. B2B only. Mostly non-technical; they judge trust, clarity and price, often on a phone.
- **Admin (Mayeul himself):** edits every piece of site content (offers, case studies, FAQ, testimonials, profile, availability, leads) without touching code or redeploying, on desktop **and phone**; phone use must be genuinely comfortable, not just functional.

## Product Purpose

The freelance site of Mayeul Deries, software engineer (work-study / alternance) based in Grenoble. It turns a visitor into a free discovery call or a contact request. Success = qualified leads from local businesses, and a site Mayeul can keep up to date in minutes.

## Positioning

Local proximity in the Grenoble area, a developer who actually ships production code daily, and sites the client edits themselves from an admin, without redeploying (the portfolio's own admin is the living proof). Takes few projects at a time: the client talks directly to the person who builds.

## Operating Context

- Entry point: free 20-minute discovery call (Cal.com link, optional) or contact form / WhatsApp / email; reply within 48 business hours.
- Fixed-price quotes after the call; one month of follow-up included, maintenance and hosting discussed in the quote (no recurring price shown).
- Bilingual FR (default, `/`) and EN (`/en`).

## Capabilities and Constraints

- Next.js App Router on Vercel, Supabase (Postgres + auth, server-only access), Tailwind v4 tokens, shadcn. Content lives in the DB and goes live immediately via the admin.
- Offers (floor prices, "À partir de"): Site vitrine 990 €, Site vitrine + admin 1 790 € (highlighted by style only), Automatisation & IA 600 € (on quote if complex), Application sur mesure 2 500 €.
- VAT franchise: never write "HT"; show "TVA non applicable, art. 293 B du CGI".
- Undecided: micro-entreprise not created yet (SIRET/address pending, legal fields are placeholders); the site does not go live on `main` before that.
- Preview deployments share the production database: schema changes must be additive only.

## Brand Commitments

- Name: Mayeul Deries. Existing "Mandarine" palette, logo and animated mascot (`C:\Users\mayeu\Desktop\mes-projets\brand\`).
- User feedback (binding): the current public design reads as generic "AI slop"; the big mascot in the hero must go, and the logo must not be repeated everywhere.
- Voice: direct, plain French, no jargon, no hype. Work-study status assumed openly ("je prends peu de projets à la fois"), never "étudiant" as a title.

## Evidence on Hand

- Real projects in the DB (to be re-saved as case studies), one real personal automation (n8n: YouTube playlist → AI summary → Notion page → move video).
- No client testimonials, no client logos, no metrics yet. Never fabricate testimonials, logos, ratings, client counts or figures; labels on case studies are honest (client / personal / school).

## Product Principles

1. Trust before persuasion: every claim on the site is true and checkable.
2. A non-technical business owner understands the offer and the next step in one scroll.
3. The admin is a product, not an afterthought: fast to edit, safe on a phone.
4. Local and human over corporate: one person, one city, direct contact.

## Accessibility & Inclusion

WCAG 2.2 AA: text contrast ≥ 4.5:1, UI ≥ 3:1, full keyboard use, `prefers-reduced-motion` respected, animations ≤ 5 s, usable at 320 px.

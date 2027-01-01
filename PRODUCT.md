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

- Entry point: free 20-minute discovery call (request form with a small calendar on the site, confirmed by hand) or contact form / WhatsApp / email; reply within 48 business hours.
- Fixed-price quotes after the call; one month of follow-up included, maintenance and hosting discussed in the quote (no recurring price shown).
- Bilingual FR (default, `/`) and EN (`/en`).

## Capabilities and Constraints

- Next.js App Router on Vercel, Supabase (Postgres + auth, server-only access), Tailwind v4 tokens, shadcn. Content lives in the DB and goes live immediately via the admin.
- Offers (floor prices, "À partir de"): Site vitrine 990 €, Site vitrine complet 1 790 € (slug `site-vitrine-admin`; self-editing is one deliverable among others) (highlighted by style only), Automatisation & IA 600 € (on quote if complex), Application sur mesure 2 500 €.
- VAT franchise: never write "HT"; show "TVA non applicable, art. 293 B du CGI", once the SIRET is filled in.
- Undecided: micro-entreprise not created yet (SIRET/address pending, legal fields are placeholders); the site does not go live on `main` before that.
- Preview deployments share the production database: schema changes must be additive only.

## Brand Commitments

- Name: Mayeul Deries. Logo (MD ligature) and fonts (Bricolage Grotesque, IBM Plex Sans) kept from `C:\Users\mayeu\Desktop\mes-projets\brand\`; the "Mandarine" orange is retired (see below). Animated mascot kept only for the 404 and the form success state.
- User feedback (binding): the current public design reads as generic "AI slop"; the big mascot in the hero must go, and the logo appears once per screen (small, in the header), never repeated.
- User feedback (binding, Dec 2026): the editorial "devis d'artisan" direction (invoice layout, dotted price leaders, stamps, paper feel) was rejected as old-fashioned. The site must look **modern and efficient, in the spirit of teovillet.fr** (light, crisp, clear CTAs, prices easy to find) without copying it, and without becoming a generic SaaS template (no purple gradients, glass card grids, fake metrics).
- User feedback (binding): **no metaphor or theme** (no invoice, departure board, tram line…). Personality comes from typography, layout, spacing and precise details.
- User feedback (binding): muted orange/terracotta reads as "Claude" (Anthropic). Stay clear of Teo's blue/violet too.
- Accent (decided Dec 2026): **light green `#94EDB6`**, flat fields with ink text, between the previous portfolio's `green-300` and a pastel. Text and small marks use `#125C35` on light, the accent itself on dark. Primary button is ink on light, accent on dark. Rejected: Chartreuse `#C6F135` (reads as gabrielhalus.com), vivid oranges (too aggressive), muted orange/terracotta.
- User feedback (binding): the hero headline keeps a highlight on the lower part of the text only, and it must look hand-drawn (irregular marker stroke, e.g. an SVG path with uneven edges), not a flat CSS band.
- User feedback (binding): **no admin demo on the home page**, it is not a strong enough selling point. Above the fold sells the client outcome (a site that brings contacts, time saved). Self-editing is only mentioned in the matching offer and the FAQ; a demo may live on a secondary page (case study) or be shown during the call.
- User feedback (binding): offers appear **once**, in a single, more detailed section lower on the page; no price teaser in the hero.
- Direction chosen: the **card layout** (structured, clean), inspired by gabrielhalus.com with the finish of teovillet.fr. Inspire, never copy, and never pair the cards with a colour close to Gabriel's.
- No lead time shown per offer for now, so no DB field.
- User feedback (binding): never restrict the pitch to the Grenoble area; clients may come from anywhere, including abroad. Grenoble is where Mayeul is based, shown as a fact (photo card, footer, SEO), not as the target market.
- User feedback (binding): project cards always lead to a real detail page (problem, what was built, result), never to an anchor.
- Standing preference: convention executed at full fidelity, with teovillet.fr as the craft bar. Reference mock: `plans/design-v6-mock/`. The "Tableau de suivi de stocks" case study in `plans/design-classic-mock/` is invented and must never ship.
- Voice: direct, plain French, no jargon, no hype. Work-study status assumed openly ("je prends peu de projets à la fois"), never "étudiant" as a title.

## Evidence on Hand

- Real projects in the DB (to be re-saved as case studies), one real personal automation (n8n: YouTube playlist → AI summary → Notion page → move video).
- No client testimonials, no client logos, no metrics yet. Never fabricate testimonials, logos, ratings, client counts or figures; labels on case studies are honest.
- Pharmadesk: back-office tool for a real independent pharmacy, team of 4, deployment under way. Presented by its client, without the school context (owner's choice); never call it a solo or paid commission. Built: documents, doctor call log, knowledge base, internal notes, team schedule, roles. Do not claim: vaccines, AI, health-system connectors, hours saved or any figure from the business-plan exercise. The pharmacy is not named without its agreement.

## Product Principles

1. Trust before persuasion: every claim on the site is true and checkable.
2. A non-technical business owner understands the offer and the next step in one scroll.
3. The admin is a product, not an afterthought: fast to edit, safe on a phone.
4. Local and human over corporate: one person, one city, direct contact.

## Accessibility & Inclusion

WCAG 2.2 AA: text contrast ≥ 4.5:1, UI ≥ 3:1, full keyboard use, `prefers-reduced-motion` respected, animations ≤ 5 s, usable at 320 px.

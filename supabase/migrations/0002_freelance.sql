-- Additive only: production and previews share this database, so the live site must keep working once this is applied.

create table services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title jsonb not null,                 -- { fr, en }
  summary jsonb not null,               -- { fr, en }
  deliverables jsonb not null default '{"fr":[],"en":[]}',
  price_from integer check (price_from >= 0),  -- euros, excl. VAT; null = on quote
  price_unit text not null default 'project' check (price_unit in ('project', 'day')),
  icon text not null default 'globe',   -- keys of serviceIcons in src/lib/schemas.ts
  sort_order integer not null,
  published boolean not null default false
);

create table testimonials (
  id uuid primary key default gen_random_uuid(),
  author text not null,
  author_role jsonb,                    -- { fr, en } | null
  company text,
  quote jsonb not null,                 -- { fr, en }
  avatar_path text,                     -- path inside the "media" bucket
  project_id uuid references projects (id) on delete set null,
  sort_order integer not null,
  published boolean not null default false
);

create table faqs (
  id uuid primary key default gen_random_uuid(),
  question jsonb not null,              -- { fr, en }
  answer jsonb not null,                -- { fr, en }
  sort_order integer not null,
  published boolean not null default false
);

create table leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  company text,
  project_type text,
  budget text,
  message text not null,
  locale text not null check (locale in ('fr', 'en')),
  source text,                          -- page or CTA the visitor came from
  ip_hash text                          -- rate limiting, never the raw IP
);

-- RLS on, no policies, like 0001: only the server (secret key) can read or write.
alter table services enable row level security;
alter table testimonials enable row level security;
alter table faqs enable row level security;
alter table leads enable row level security;

-- Supabase no longer grants new tables automatically; without this the secret key gets "permission denied".
grant select, insert, update, delete on table services, testimonials, faqs, leads to service_role;

-- Case studies. "context" and "result" (0001) hold the problem and the outcome.
alter table projects
  add column slug text unique,
  add column kind text check (kind in ('client', 'personal', 'school', 'work')),
  add column client text,
  add column year smallint,
  add column solution jsonb,                       -- { fr, en } | null
  add column metrics jsonb not null default '[]',  -- [{ value, label: { fr, en } }]
  add column featured boolean not null default false;

alter table profile
  add column headline jsonb,                       -- { fr, en } | null
  add column availability_status text not null default 'available' check (availability_status in ('available', 'unavailable')),
  add column booking_url text;

-- Additive only: production and previews share this database.

-- Legal notice, editable from the admin (replaces src/lib/business.ts).
alter table profile
  add column legal_name text,
  add column legal_status text,                                   -- e.g. 'EI'
  add column siret text check (siret is null or siret ~ '^[0-9]{14}$'),
  add column address text,
  add column publication_director text,
  add column vat_note jsonb,                                      -- { fr, en } | null = dictionary default
  add column host_name text,
  add column host_address text,
  add column host_url text,
  add column updated_at timestamptz;

-- Featured offer from the admin instead of the hard-coded slug.
alter table services
  add column featured boolean not null default false,
  add column updated_at timestamptz;
create unique index services_single_featured on services (featured) where featured;  -- at most one
update services set featured = true where slug = 'site-vitrine-admin';

-- "Recent changes" on the dashboard; written by saveRow.
alter table projects     add column updated_at timestamptz;
alter table experiences  add column updated_at timestamptz;
alter table testimonials add column updated_at timestamptz;
alter table faqs         add column updated_at timestamptz;

-- Inbox read state.
alter table leads add column read_at timestamptz;

create table projects (
  id uuid primary key default gen_random_uuid(),
  title jsonb not null,                 -- { fr, en }
  description jsonb not null,           -- { fr, en }
  role jsonb,                           -- { fr, en } | null
  context jsonb,
  result jsonb,
  features jsonb not null default '{"fr":[],"en":[]}',
  tags text[] not null default '{}',
  stack text[] not null default '{}',
  icon text not null default 'folder',  -- keys of the icon map in Projects.tsx
  github_url text,
  demo_url text,
  image_path text,                      -- path inside the "media" bucket
  sort_order integer not null,
  published boolean not null default false
);

create table experiences (
  id uuid primary key default gen_random_uuid(),
  organization text not null,
  kind text not null check (kind in ('work', 'education')),
  role jsonb not null,
  description jsonb not null,
  achievements jsonb not null default '{"fr":[],"en":[]}',
  start_date date not null,             -- always the 1st of the month
  end_date date,                        -- null = ongoing
  published boolean not null default false,
  check (end_date is null or end_date >= start_date)
);

create table profile (
  id smallint primary key default 1 check (id = 1),  -- single row
  bio jsonb not null,
  roles jsonb not null,                 -- { fr: string[], en: string[] }
  skills text[] not null default '{}',
  location jsonb not null,
  availability jsonb,                   -- { fr, en } | null
  email text not null,
  whatsapp text not null,
  linkedin_url text not null,
  github_url text not null,
  cv_path text
);

-- RLS on, no policies: the Data API exposes nothing; the server uses the secret key.
alter table projects enable row level security;
alter table experiences enable row level security;
alter table profile enable row level security;

insert into storage.buckets (id, name, public) values ('media', 'media', true);

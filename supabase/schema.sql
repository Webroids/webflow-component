-- Run this in the Supabase SQL editor.

create extension if not exists pgcrypto;

create table if not exists components (
  id           uuid primary key default gen_random_uuid(),
  slug         text unique not null,
  name         text not null,
  description  text default '',          -- markdown
  tags         text[] default '{}',
  webflow_json text not null,            -- raw Webflow clipboard string, stored verbatim
  custom_css   text default '',
  custom_js    text default '',
  dependencies text default '',          -- CDN <script>/<link> tags
  preview_path text,                     -- object path inside the `previews` bucket
  status       text not null default 'draft' check (status in ('draft','published')),
  deleted_at   timestamptz,
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

-- RLS on with zero policies: the anon key can read nothing.
-- Every query in the app runs server-side with the service_role key.
alter table components enable row level security;

create index if not exists components_tags_idx on components using gin (tags);
create index if not exists components_updated_idx on components (updated_at desc);

-- Storage: create a PUBLIC bucket named `previews` in the Supabase dashboard
-- (Storage -> New bucket -> name: previews, Public: on).

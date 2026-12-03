-- Inquiry storage for the Pegasus website.
-- The app creates this automatically on first use (src/lib/inquiries.ts);
-- it is kept here for reference and for manual setup.
create table if not exists inquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new', 'replied', 'closed')),
  request_type text not null check (request_type in ('quote', 'inquiry')),
  name text not null,
  email text not null,
  organization text not null default '',
  org_size text not null default '',
  interest text not null,
  message text not null
);
create index if not exists inquiries_created_at_idx on inquiries (created_at desc);

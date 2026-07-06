-- Server-side free-scan counting, keyed by anonymous device id.
-- No PII: device_id is a random UUID generated on the phone.
create table if not exists public.device_scans (
  device_id uuid primary key,
  scans_used integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- RLS on with NO policies: the table is invisible to anon/authenticated
-- clients. Only the edge function (service-role key) reads or writes it.
alter table public.device_scans enable row level security;

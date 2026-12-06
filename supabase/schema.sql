-- Lead Management System — Supabase schema
-- Run this once in Supabase → SQL Editor. Safe to re-run.

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------
do $$ begin
  create type public.lead_status as enum ('new', 'contacted', 'follow_up', 'converted', 'lost');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.lead_source as enum (
    'website', 'referral', 'social_media', 'email_campaign', 'cold_call', 'trade_show', 'other'
  );
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- Table
-- ---------------------------------------------------------------------------
create table if not exists public.leads (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  full_name       text not null check (char_length(full_name) between 2 and 120),
  email           text not null check (char_length(email) <= 254),
  phone           text not null check (char_length(phone) between 7 and 20),
  company         text check (company is null or char_length(company) <= 120),
  source          public.lead_source not null default 'website',
  status          public.lead_status not null default 'new',
  follow_up_date  date,
  remarks         text check (remarks is null or char_length(remarks) <= 1000),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),

  -- a lead marked "Follow-up" must have a date to follow up on
  constraint follow_up_needs_date check (status <> 'follow_up' or follow_up_date is not null)
);

comment on table public.leads is 'Customer enquiries and sales leads, owned by the user who created them.';

-- List page: filter by owner, sort by created date
create index if not exists leads_user_created_idx on public.leads (user_id, created_at desc);
-- Status filter + dashboard counts
create index if not exists leads_user_status_idx on public.leads (user_id, status);
-- Upcoming follow-ups on the dashboard
create index if not exists leads_user_follow_up_idx on public.leads (user_id, follow_up_date)
  where follow_up_date is not null;

-- ---------------------------------------------------------------------------
-- updated_at trigger
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists leads_set_updated_at on public.leads;
create trigger leads_set_updated_at
  before update on public.leads
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security: each user only sees and changes their own leads
-- ---------------------------------------------------------------------------
alter table public.leads enable row level security;

drop policy if exists "leads_select_own" on public.leads;
create policy "leads_select_own" on public.leads
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "leads_insert_own" on public.leads;
create policy "leads_insert_own" on public.leads
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "leads_update_own" on public.leads;
create policy "leads_update_own" on public.leads
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "leads_delete_own" on public.leads;
create policy "leads_delete_own" on public.leads
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- Dashboard stats in one round trip.
-- security invoker => runs as the caller, so RLS above still applies.
-- ---------------------------------------------------------------------------
create or replace function public.lead_stats()
returns table (
  total      bigint,
  new_leads  bigint,
  contacted  bigint,
  follow_up  bigint,
  converted  bigint,
  lost       bigint
)
language sql
stable
security invoker
set search_path = public
as $$
  select
    count(*)                                         as total,
    count(*) filter (where status = 'new')           as new_leads,
    count(*) filter (where status = 'contacted')     as contacted,
    count(*) filter (where status = 'follow_up')     as follow_up,
    count(*) filter (where status = 'converted')     as converted,
    count(*) filter (where status = 'lost')          as lost
  from public.leads;
$$;

grant execute on function public.lead_stats() to authenticated;

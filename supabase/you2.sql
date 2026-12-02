-- You2's database, in the same Supabase project as Circle (every table starts with you2_,
-- so nothing touches Circle's). Paste all of this into Supabase → SQL Editor → New query, Run.
-- Safe to run again.

-- One row per person, holding all of their You2 data. Same pattern as circle_data.
create table if not exists public.you2_data (
  user_id    uuid primary key references auth.users (id) on delete cascade default auth.uid(),
  data       jsonb       not null,
  revision   bigint      not null default 1,
  updated_at timestamptz not null default now()
);
alter table public.you2_data enable row level security;
drop policy if exists "Read own data" on public.you2_data;
create policy "Read own data" on public.you2_data for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Create own data" on public.you2_data;
create policy "Create own data" on public.you2_data for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Update own data" on public.you2_data;
create policy "Update own data" on public.you2_data for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
grant select, insert, update on public.you2_data to authenticated;
revoke all on public.you2_data from anon;

-- Safety net: before the first change each day, keep a copy of the previous version.
create table if not exists public.you2_backups (
  id         bigint generated always as identity primary key,
  user_id    uuid        not null references auth.users (id) on delete cascade,
  data       jsonb       not null,
  revision   bigint,
  created_at timestamptz not null default now()
);
alter table public.you2_backups enable row level security;
drop policy if exists "Read own backups" on public.you2_backups;
create policy "Read own backups" on public.you2_backups for select to authenticated using ((select auth.uid()) = user_id);
grant select on public.you2_backups to authenticated;
revoke all on public.you2_backups from anon;

create or replace function public.you2_daily_backup() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (
    select 1 from public.you2_backups where user_id = old.user_id and created_at > now() - interval '1 day'
  ) then
    insert into public.you2_backups (user_id, data, revision) values (old.user_id, old.data, old.revision);
  end if;
  return new;
end $$;
drop trigger if exists you2_daily_backup on public.you2_data;
create trigger you2_daily_backup before update on public.you2_data
  for each row execute function public.you2_daily_backup();

-- Notification times (local "HH:MM") and the last day each one went out.
create table if not exists public.you2_settings (
  user_id         uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  time_zone       text    not null default 'America/Chicago',
  morning_time    text    not null default '05:00',
  pivot_time      text    not null default '17:30',
  checkin_time    text    not null default '20:30',
  morning_on      boolean not null default true,
  pivot_on        boolean not null default true,
  checkin_on      boolean not null default true,
  last_morning    date,
  last_pivot      date,
  last_checkin    date,
  updated_at      timestamptz not null default now()
);
alter table public.you2_settings enable row level security;
drop policy if exists "Read own settings" on public.you2_settings;
create policy "Read own settings" on public.you2_settings for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Create own settings" on public.you2_settings;
create policy "Create own settings" on public.you2_settings for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Update own settings" on public.you2_settings;
create policy "Update own settings" on public.you2_settings for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
grant select, insert, update on public.you2_settings to authenticated;
revoke all on public.you2_settings from anon;

-- Devices that turned You2's notifications on. Separate from Circle's, because each
-- app's service worker holds its own subscription.
create table if not exists public.you2_push_subscriptions (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  endpoint   text not null unique,
  p256dh     text not null,
  auth       text not null,
  user_agent text,
  created_at timestamptz not null default now()
);
alter table public.you2_push_subscriptions enable row level security;
drop policy if exists "Read own devices" on public.you2_push_subscriptions;
create policy "Read own devices" on public.you2_push_subscriptions for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Add own devices" on public.you2_push_subscriptions;
create policy "Add own devices" on public.you2_push_subscriptions for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Remove own devices" on public.you2_push_subscriptions;
create policy "Remove own devices" on public.you2_push_subscriptions for delete to authenticated using ((select auth.uid()) = user_id);
grant select, insert, delete on public.you2_push_subscriptions to authenticated;
revoke all on public.you2_push_subscriptions from anon;

-- Meds reminder (also in meds.sql, for a database set up before it existed).
alter table public.you2_settings add column if not exists meds_time text not null default '09:00';
alter table public.you2_settings add column if not exists meds_on boolean not null default false;
alter table public.you2_settings add column if not exists last_meds date;

-- Every 5 minutes, run the you2-notify function. It uses the same CRON_SECRET as
-- Circle's schedule. Replace <CRON_SECRET> with that value (it isn't in this repository),
-- then run these lines on their own:
--   select cron.schedule('you2-notify', '*/5 * * * *', $$
--     select net.http_post(
--       url := 'https://qiabotcewbolzzxxqyjc.supabase.co/functions/v1/you2-notify',
--       headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', '<CRON_SECRET>'),
--       body := '{}'::jsonb, timeout_milliseconds := 30000);
--   $$);

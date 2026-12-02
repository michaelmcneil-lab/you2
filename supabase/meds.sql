-- Meds reminder (run once in Supabase → SQL Editor). Safe to run again.
-- The reminder goes out at meds_time only if a med isn't ticked yet. Med names stay in
-- your you2_data row; the notification never shows them.
alter table public.you2_settings add column if not exists meds_time text not null default '09:00';
alter table public.you2_settings add column if not exists meds_on boolean not null default false;
alter table public.you2_settings add column if not exists last_meds date;

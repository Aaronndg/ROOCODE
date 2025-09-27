-- Ejecutar en Supabase (SQL Editor)
create extension if not exists pgcrypto; -- para gen_random_uuid

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  date date not null,
  time text not null check (time ~ '^[0-2][0-9]:[0-5][0-9]$'),
  service_type text
);

create unique index if not exists appointments_unique_date_time on public.appointments(date, time);

-- RLS (Row Level Security) policies for demo: allow anon read/write/delete
alter table public.appointments enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'appointments' and policyname = 'Allow read'
  ) then
    create policy "Allow read" on public.appointments for select using (true);
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'appointments' and policyname = 'Allow insert'
  ) then
    create policy "Allow insert" on public.appointments for insert with check (true);
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'appointments' and policyname = 'Allow delete'
  ) then
    create policy "Allow delete" on public.appointments for delete using (true);
  end if;
end$$;

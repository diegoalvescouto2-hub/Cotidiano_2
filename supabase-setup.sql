-- Cole tudo no SQL Editor do Supabase e clique em Run (uma vez só).
create table if not exists public.sync(
  id text primary key,
  kind text not null,
  body jsonb not null,
  user_id uuid not null default auth.uid(),
  at timestamptz not null default now());
create index if not exists sync_user_kind_at on public.sync(user_id,kind,at);
create or replace function public.sync_at() returns trigger language plpgsql as $$ begin new.at:=now(); return new; end $$;
drop trigger if exists sync_at on public.sync;
create trigger sync_at before insert or update on public.sync for each row execute function public.sync_at();
alter table public.sync enable row level security;
drop policy if exists familia on public.sync;
create policy familia on public.sync for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());

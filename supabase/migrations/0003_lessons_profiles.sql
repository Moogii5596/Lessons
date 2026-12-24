-- Lessons: нэг бүртгэлд олон хэрэглэгч (хүүхэд эсвэл өөрөө), тус бүр өөрийн ахицтай.
create table public.lessons_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('child', 'self')),
  name text not null check (char_length(btrim(name)) between 1 and 30),
  avatar text not null default 'cat' check (avatar ~ '^[a-z]{2,12}$'),
  age smallint not null default 1 check (age between 0 and 3),
  data jsonb not null default '{}' check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 32768),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index lessons_profiles_user_idx on public.lessons_profiles (user_id, created_at);
comment on table public.lessons_profiles is 'Lessons: learners under one account (first name or nickname only) with their progress';

alter table public.lessons_profiles enable row level security;
revoke all on public.lessons_profiles from public, anon, authenticated;
grant select, insert, update, delete on public.lessons_profiles to authenticated;
create policy lessons_profiles_select on public.lessons_profiles for select to authenticated using ((select auth.uid()) = user_id);
create policy lessons_profiles_insert on public.lessons_profiles for insert to authenticated with check ((select auth.uid()) = user_id);
create policy lessons_profiles_update on public.lessons_profiles for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy lessons_profiles_delete on public.lessons_profiles for delete to authenticated using ((select auth.uid()) = user_id);

-- Нэг бүртгэлд дээд тал нь 8
create function public.lessons_profiles_limit() returns trigger language plpgsql set search_path = '' as $$
begin
  if (select count(*) from public.lessons_profiles where user_id = new.user_id) >= 8 then
    raise exception 'lessons_profiles_limit' using errcode = 'P0001';
  end if;
  return new;
end $$;
revoke all on function public.lessons_profiles_limit() from public, anon, authenticated;
create trigger lessons_profiles_limit before insert on public.lessons_profiles for each row execute function public.lessons_profiles_limit();

create view ubzamch_api.lessons_profiles with (security_invoker = true) as
  select id, user_id, kind, name, avatar, age, data, created_at, updated_at from public.lessons_profiles;
comment on view ubzamch_api.lessons_profiles is 'Lessons: API view of public.lessons_profiles, own rows only via RLS';
revoke all on ubzamch_api.lessons_profiles from public, anon, authenticated;
grant select, insert, update, delete on ubzamch_api.lessons_profiles to authenticated;
notify pgrst, 'reload schema';

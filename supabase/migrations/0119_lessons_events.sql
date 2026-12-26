-- Lessons: хэрэглээний тоо. Зөвхөн usage зөвшөөрөлтэй бүртгэлээс; нэр, имэйл, чөлөөт бичвэр орохгүй.
create table public.lessons_events (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  profile_id uuid not null references public.lessons_profiles (id) on delete cascade,
  kind text not null check (kind in ('start', 'resume', 'done', 'skim', 'skip', 'quit', 'exam', 'error')),
  lesson text check (lesson ~ '^[0-9]{1,2}-[0-6]$'),
  step text check (step ~ '^[a-z]{1,12}$'),
  n smallint check (n between 0 and 200),
  total smallint check (total between 0 and 200),
  detail text check (detail ~ '^[A-Za-z]{1,40} [a-z/._-]{1,40}:[0-9]{1,6}:[0-9]{1,6}$'),
  at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index lessons_events_user_idx on public.lessons_events (user_id, created_at);
create index lessons_events_at_idx on public.lessons_events (at);
create index lessons_events_profile_idx on public.lessons_events (profile_id);
comment on table public.lessons_events is 'Lessons: usage events from accounts with usage consent; no names or free text; kept 180 days';
alter table public.lessons_events enable row level security;
revoke all on public.lessons_events from public, anon, authenticated;
grant select, delete, insert (id, profile_id, kind, lesson, step, n, total, detail, at) on public.lessons_events to authenticated;
-- Өөрийнх нь мөр; админ бүгдийг уншина, 180 хоног хэтэрснийг цэвэрлэнэ
create policy lessons_events_select on public.lessons_events for select to authenticated using ((select auth.uid()) = user_id or exists (select 1 from public.lessons_admins a where a.user_id = (select auth.uid())));
create policy lessons_events_delete on public.lessons_events for delete to authenticated using ((select auth.uid()) = user_id or (at < now() - interval '180 days' and exists (select 1 from public.lessons_admins a where a.user_id = (select auth.uid()))));
create policy lessons_events_insert on public.lessons_events for insert to authenticated with check (
  (select auth.uid()) = user_id
  and exists (select 1 from public.lessons_profiles p where p.id = profile_id and p.user_id = (select auth.uid()))
  and coalesce((select c.usage from public.lessons_consents c where c.user_id = (select auth.uid()) order by c.id desc limit 1), false)
);

-- Нэг бүртгэлээс өдөрт 500 хүртэл: илүүг чимээгүй алгасна, хичээлд саад болохгүй
create function public.lessons_events_limit() returns trigger language plpgsql set search_path = '' as $$
begin
  if (select count(*) from public.lessons_events where user_id = new.user_id and created_at > now() - interval '1 day') >= 500 then
    return null;
  end if;
  new.at := least(new.at, now());
  return new;
end $$;
revoke all on function public.lessons_events_limit() from public, anon, authenticated;
create trigger lessons_events_limit before insert on public.lessons_events for each row execute function public.lessons_events_limit();

create view ubzamch_api.lessons_events with (security_invoker = true) as
  select id, profile_id, kind, lesson, step, n, total, detail, at from public.lessons_events;
comment on view ubzamch_api.lessons_events is 'Lessons: API view of public.lessons_events; own rows, admins read all via RLS';
revoke all on ubzamch_api.lessons_events from public, anon, authenticated;
grant select, delete, insert (id, profile_id, kind, lesson, step, n, total, detail, at) on ubzamch_api.lessons_events to authenticated;
notify pgrst, 'reload schema';

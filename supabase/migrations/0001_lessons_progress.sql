-- Lessons: нэвтэрсэн хэрэглэгч бүрд нэг мөр ахиц (хуваалцсан s-project-prod; зөвхөн lessons_ угтвар)
create table if not exists public.lessons_progress (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data jsonb not null check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 32768),
  updated_at timestamptz not null default now()
);
comment on table public.lessons_progress is 'Lessons (lessons.gobiverse.com): one progress row per signed-in user';

alter table public.lessons_progress enable row level security;
revoke all on public.lessons_progress from anon, authenticated;
grant select, insert, update, delete on public.lessons_progress to authenticated;

create policy lessons_progress_select on public.lessons_progress for select to authenticated using ((select auth.uid()) = user_id);
create policy lessons_progress_insert on public.lessons_progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy lessons_progress_update on public.lessons_progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy lessons_progress_delete on public.lessons_progress for delete to authenticated using ((select auth.uid()) = user_id);

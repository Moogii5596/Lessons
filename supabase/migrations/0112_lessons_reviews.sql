-- Lessons: админ хуудас. Дуудлагын шалгалт (зөв, буруу); зөвхөн lessons_admins-д байгаа хүн уншиж, бичнэ.
-- Админ нэмэх нь зөвхөн серверээс (клиентэд insert эрх алга).
create table public.lessons_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
comment on table public.lessons_admins is 'Lessons: accounts allowed to use admin.html; rows are added on the server only';
alter table public.lessons_admins enable row level security;
revoke all on public.lessons_admins from public, anon, authenticated;
grant select on public.lessons_admins to authenticated;
create policy lessons_admins_select on public.lessons_admins for select to authenticated using ((select auth.uid()) = user_id);

create table public.lessons_reviews (
  key text primary key check (key ~ '^[a-z]+(-[a-z]+)*$' and char_length(key) <= 80),
  status text not null check (status in ('ok', 'bad', 'fixed')),
  note text not null default '' check (char_length(note) <= 300),
  updated_at timestamptz not null default now()
);
comment on table public.lessons_reviews is 'Lessons: human check of audio/<key>.mp3; fixed = re-recorded, listen again';
alter table public.lessons_reviews enable row level security;
revoke all on public.lessons_reviews from public, anon, authenticated;
grant select, insert, update on public.lessons_reviews to authenticated;
create policy lessons_reviews_select on public.lessons_reviews for select to authenticated using (exists (select 1 from public.lessons_admins a where a.user_id = (select auth.uid())));
create policy lessons_reviews_insert on public.lessons_reviews for insert to authenticated with check (exists (select 1 from public.lessons_admins a where a.user_id = (select auth.uid())));
create policy lessons_reviews_update on public.lessons_reviews for update to authenticated using (exists (select 1 from public.lessons_admins a where a.user_id = (select auth.uid()))) with check (exists (select 1 from public.lessons_admins a where a.user_id = (select auth.uid())));

create view ubzamch_api.lessons_admins with (security_invoker = true) as select user_id from public.lessons_admins;
comment on view ubzamch_api.lessons_admins is 'Lessons: own admin row only via RLS';
revoke all on ubzamch_api.lessons_admins from public, anon, authenticated;
grant select on ubzamch_api.lessons_admins to authenticated;
create view ubzamch_api.lessons_reviews with (security_invoker = true) as select key, status, note, updated_at from public.lessons_reviews;
comment on view ubzamch_api.lessons_reviews is 'Lessons: API view of public.lessons_reviews, admins only via RLS';
revoke all on ubzamch_api.lessons_reviews from public, anon, authenticated;
grant select, insert, update on ubzamch_api.lessons_reviews to authenticated;
notify pgrst, 'reload schema';

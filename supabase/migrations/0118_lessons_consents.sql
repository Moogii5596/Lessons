-- Lessons: эцэг эх, асран хамгаалагчийн зөвшөөрөл. Мөр нэмэгдэнэ, засагдахгүй: хамгийн сүүлийнх нь хүчинтэй.
-- storage: хүүхдийн нэр, нас, ахицыг Сингапур дахь серверт хадгалах; usage: хэрэглээний тоо хүлээж авах. storage = false нь цуцалсан.
create table public.lessons_consents (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  version smallint not null check (version between 1 and 1000),
  storage boolean not null,
  usage boolean not null check (storage or not usage),
  created_at timestamptz not null default now()
);
create index lessons_consents_user_idx on public.lessons_consents (user_id, id desc);
comment on table public.lessons_consents is 'Lessons: append-only guardian consent log; latest row per user is in force';
alter table public.lessons_consents enable row level security;
revoke all on public.lessons_consents from public, anon, authenticated;
grant select, insert (version, storage, usage) on public.lessons_consents to authenticated;
create policy lessons_consents_select on public.lessons_consents for select to authenticated using ((select auth.uid()) = user_id);
create policy lessons_consents_insert on public.lessons_consents for insert to authenticated with check ((select auth.uid()) = user_id);

create view ubzamch_api.lessons_consents with (security_invoker = true) as
  select id, version, storage, usage, created_at from public.lessons_consents;
comment on view ubzamch_api.lessons_consents is 'Lessons: API view of public.lessons_consents, own rows only via RLS';
revoke all on ubzamch_api.lessons_consents from public, anon, authenticated;
grant select, insert (version, storage, usage) on ubzamch_api.lessons_consents to authenticated;
notify pgrst, 'reload schema';

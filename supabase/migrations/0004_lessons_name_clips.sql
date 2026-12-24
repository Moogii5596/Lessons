-- Lessons: хүүхдийн нэрийн бичлэг. ElevenLabs-аас нэг удаа авч бүгдэд дахин ашиглана. Зөвхөн сервер (edge function) хандана.
create table public.lessons_name_clips (
  key text primary key check (char_length(key) between 1 and 30),
  audio text not null check (char_length(audio) between 100 and 200000),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create index lessons_name_clips_day_idx on public.lessons_name_clips (created_at);
comment on table public.lessons_name_clips is 'Lessons: spoken first names (base64 mp3), shared cache; service role only';
alter table public.lessons_name_clips enable row level security;
revoke all on public.lessons_name_clips from public, anon, authenticated;
grant select, insert on public.lessons_name_clips to service_role;
create view ubzamch_api.lessons_name_clips with (security_invoker = true) as
  select key, audio, created_by, created_at from public.lessons_name_clips;
comment on view ubzamch_api.lessons_name_clips is 'Lessons: API view for the lessons_name_voice edge function; service role only';
revoke all on ubzamch_api.lessons_name_clips from public, anon, authenticated;
grant select, insert on ubzamch_api.lessons_name_clips to service_role;
-- Серверийн түлхүүр энэ схемд хүрэх эрхгүй байсан
grant usage on schema ubzamch_api to service_role;
notify pgrst, 'reload schema';

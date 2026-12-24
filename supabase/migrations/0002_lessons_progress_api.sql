-- Lessons: public схем API-д хаалттай тул ахицыг нээлттэй ubzamch_api схемээр гаргана.
-- security_invoker: эх хүснэгтийн RLS (өөрийн мөр) хэвээр үйлчилнэ. anon эрхгүй.
create view ubzamch_api.lessons_progress with (security_invoker = true) as
  select user_id, data, updated_at from public.lessons_progress;
comment on view ubzamch_api.lessons_progress is 'Lessons (lessons.gobiverse.com): API view of public.lessons_progress, own row only via RLS';
revoke all on ubzamch_api.lessons_progress from public, anon, authenticated;
grant select, insert, update, delete on ubzamch_api.lessons_progress to authenticated;
notify pgrst, 'reload schema';

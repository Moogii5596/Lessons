# Lessons

Ажлын дүрэм зөвхөн Gobiverse порталд: эхлээд MCP `gobiverse_brief`. Порталтай холбогдохгүй бол ажлаа зогсооно. Төлөвлөгөө: gobiverse-studio төслийн `research/lessons-platform`, ажил T-207.

## Техникийн мэдээлэл
- Статик сайт, build алхамгүй. Ахиц `localStorage` (`english-kid-1`) дотор, нэвтэрсэн бол `lessons_progress` (s-project-prod, RLS) хүснэгтэд ч; түлхүүр, бүтцийг солиход хуучин ахиц нээгдэх ёстой.
- `index.html` дэлгэц ба загвар · `app.js` логик · `lessons/*.js` агуулга · `sw.js` интернэтгүй горим.
- Шинэ үг: `lessons/english.js`-ийн `S`, `img/<үг>.png`, `sw.js`-ийн `WORDS`. Файл өөрчилбөл `sw.js`-ийн `CACHE` дугаарыг нэмнэ.
- CSP `vercel.json`-д: inline script, гадны хаяг ажиллахгүй.
- Нэвтрэлт: `account.js` (Supabase Auth, Google, PKCE), нэгтгэх дүрэм `merge.js`, хаяг `config.js`. service_role ашиглахгүй. `vendor/supabase.js` = supabase-js 2.120.0 UMD.
- Migration: `supabase/migrations/`, зөвхөн `lessons_` угтвар.
- Шалгалт: `npm run check`.
- Фонт Andika (OFL, `fonts/OFL.txt`), зураг Noto Emoji.

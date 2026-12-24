# Lessons

Ажлын дүрэм зөвхөн Gobiverse порталд: эхлээд MCP `gobiverse_brief`. Порталтай холбогдохгүй бол ажлаа зогсооно. Төлөвлөгөө: gobiverse-studio төслийн `research/lessons-platform`, ажил T-207.

## Техникийн мэдээлэл
- Статик сайт, build алхамгүй. Ахиц `localStorage` (`english-kid-1`) дотор, нэвтэрсэн бол `lessons_profiles` (s-project-prod, RLS) хүснэгтэд ч; түлхүүр, бүтцийг солиход хуучин ахиц нээгдэх ёстой.
- `index.html` дэлгэц ба загвар · `app.js` хичээлийн урсгал · `writer.js` бичих талбар · `trace.js` зурлага шалгах цэвэр логик · `lessons/*.js` агуулга · `sw.js` интернэтгүй горим.
- Хичээл: 9 нэгж × 3 (`UNITS`): шинэ үсэг → үсгээр үг унших → үг, өгүүлбэр бичих. Нэгжийн үг зөвхөн үзсэн үсгээс бүрдэнэ (тест шалгана). Бичих: үзүүлэх → сумны дагуу 2 → цээжээр 1 (үгэнд 1 + 1). `P.K`-д үсэг, `P.V`-д үг: давталтыг `due()`, `dueWords()` (1, 3, 7, 14, 30 хоног) сонгоно.
- 27 хичээл бүгд Бүлэг 1; `UNITS`-ийн нэгж бүр түүний «хэсэг» = 3 хичээл + жижиг шалгалт, 9 хэсгийн дараа бүлгийн шалгалт (`u = UNITS.length`, `P.E[9]`). Дүрэм `exam.js` (80%, `nextStep`, `openUnit`), дүн `P.E[хэсэг]` `{s: 1 давсан, -1 давталт хүлээж буй, 0, t, w алдсан}`, нэгтгэхэд `t` шинэ нь үлдэнэ (`merge.js`). `runLesson(u, 3)` шалгалт, `(u, 4)` хялбар давталт (`mode`). `E`-гүй хуучин ахицад `oldExams` цааш явсан хэсгийг давсанд тооцно. Хэсгийг бүхэлд нь үзсэн болговол шалгалт алгасна.
- Дундаа яваа хичээл `P.I`-д алхмаараа хадгалагдана; алхам бүр `STEP`-д нэртэй, утга нь JSON болдог байх ёстой.
- Дуу: `audio/` (ElevenLabs v4, Amy Cartwright хоолой `n3Vun1rdyiQUF5EqCtmC`). Файлын нэрийг `slug()` гаргана; шинэ үг, өгүүлбэр нэмбэл mp3 болон `sw.js`-ийн жагсаалтыг хамт нэмнэ (тест шалгана).
- Монгол заавар: `voice/` (Tuya хоолой `q033Jq6im3NeA1e3Eccj`, eleven_v4), `tell()`, `hint()`; гарчиг→бичлэг `GUIDE`. Нэрс `voice.js` (дарааллыг өөрчлөхгүй). Бэлэн биш нэр: edge function `lessons_name_voice` → `lessons_name_clips` (нууц `LESSONS_ELEVENLABS_KEY`).
- Бичих дараалал: `lessons/strokes.js`. Засвал `npm run check` чиглэл, дараалал, 52 үсгийн ялгааг шалгана.
- Шинэ үг: `lessons/english.js`-ийн `WORDS` (`UNITS` эсвэл `EXTRA`-д нэмнэ), `img/<үг>.png`, `sw.js`-ийн `WORDS`. Файл өөрчилбөл `sw.js`-ийн `CACHE` дугаарыг нэмнэ.
- CSP `vercel.json`-д: inline script, гадны хаяг ажиллахгүй.
- Нэвтрэлт, танилцуулга, хэрэглэгч сонгох: `account.js` (Supabase Auth, Google, PKCE), нэгтгэх дүрэм `merge.js`, хаяг `config.js`. Нэг бүртгэлд 8 хүртэл хэрэглэгч (`lessons_profiles`), ахиц нь `localStorage`-д `lessons-p-<id>`; `english-kid-1` нь зочных. `lessons_progress` нь хуучин нэг мөрийн ахиц, эхний хэрэглэгчид шилжинэ. Насны загвар: `index.html`-ийн `[data-age]`. service_role ашиглахгүй. `vendor/supabase.js` = supabase-js 2.120.0 UMD.
- Migration: `supabase/migrations/`, зөвхөн `lessons_` угтвар. `public` схем API-д хаалттай: клиент `ubzamch_api.lessons_progress` view-ээр (security_invoker) ханддаг.
- Төхөөрөмж: `device.js` (`Device.kind()`, `html[data-device]`); гараар сонгосон нь `lessons-device`. Үзэг: `pen.js` (даралт, алга тоохгүй), бичих талбар бүр `Pen.bind`-ээр холбогдоно.
- «Миний дэвтэр» (зөвхөн таблет): `notebook.js`, зураас IndexedDB `lessons-notebook`, түлхүүр `<ахицын түлхүүр>|<үсэг, үг>`; серверт илгээхгүй. Хадгалсан хуудас `<ахицын түлхүүр>|#000001`, дугаар нь хадгалсан дарааллаар, засагдахгүй. Хэрэглэгч устгахад `Notes.forget`.
- «Үгийн карт» (`cards`): зөвхөн `UNITS`-ийн үзсэн үг, цээжилсэн нь `P.B` (1, буцаасан 0).
- «Заавар дахин сонсох» (`#replay`, `guideBtn`): одоогийн дасгалын бичлэг; дуу хаалттай ч дарахад хэлнэ.
- Танилцуулга хуудасны дуу: `voice/welcome.mp3`, `welcome()`; хөтөч хориглосон бол анхны хүрэлтээр эхэлнэ, `sessionStorage lessons-intro`.
- Видёо `video/yaria.mp4` (танилцуулга хуудас, `#film`): өөрөө эхлэхгүй, `preload=none`, `sw.js` хадгалахгүй.
- Дуу нээх, хаах: `#sound` (бүх дэлгэцэд тогтмол), `lessons-sound`; `add()` дуу хаалттай үед юу ч тоглуулахгүй.
- Нэр хэлэх: мэндлэх, хичээл дуусахад үргэлж, бусад үед 5 минутад нэгээс олонгүй (`named`). Түр зөвхөн `CALLED` (`voice.js`), 3 хувилбар `n<i>`, `-2`, `-3`, сонголт `P.C.call` (0 дуудахгүй); `FETCH_NAMES=false` үед серверээс нэр авахгүй.
- Шалгалт: `npm run check`.
- Фонт Andika (OFL, `fonts/OFL.txt`), зураг Noto Emoji.

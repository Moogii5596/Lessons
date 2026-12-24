# Lessons

Ажлын дүрэм зөвхөн Gobiverse порталд: эхлээд MCP `gobiverse_brief`. Порталтай холбогдохгүй бол ажлаа зогсооно. Төлөвлөгөө: gobiverse-studio төслийн `research/lessons-platform`, ажил T-207.

## Техникийн мэдээлэл
- Статик сайт, build алхамгүй, сервергүй, гадны хамааралгүй. Ахиц зөвхөн `localStorage` (`english-kid-1`) дотор; түлхүүр, бүтцийг солиход хуучин ахиц нээгдэх ёстой.
- `index.html` дэлгэц ба загвар · `app.js` логик · `lessons/*.js` агуулга · `sw.js` интернэтгүй горим.
- Шинэ үг: `lessons/english.js`-ийн `S`, `img/<үг>.png`, `sw.js`-ийн `WORDS`. Файл өөрчилбөл `sw.js`-ийн `CACHE` дугаарыг нэмнэ.
- CSP `vercel.json`-д: inline script, гадны хаяг ажиллахгүй.
- Шалгалт: `npm run check`.
- Фонт Andika (OFL, `fonts/OFL.txt`), зураг Noto Emoji.

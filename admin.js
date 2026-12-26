/* Админ: хэрэглээний тоо, бичлэг шалгах. Эрхийг датабаазын RLS хамгаална (lessons_admins), энэ хуудас зөвхөн дэлгэц. */
/* Шалгах зүйлс: key нь audio/<key>.mp3 (app.js-ийн slug-тай ижил дүрэм) */
const reviewItems = () => {
  const key = (t) => t.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, ''), seen = new Set(), out = [];
  const put = (group, k, text, note, img) => { if (!seen.has(k)) { seen.add(k); out.push({ group, key: k, text, note, img }); } };
  const word = (g, w) => put(g, key(w), w, `${WORDS[w][1]} · «${WORDS[w][0]}»`, w), line = (g, [en, mn, w]) => put(g, key(en), en, mn, w);
  for (const [id, ex] of Object.entries(SOUND_EX)) {
    const graphs = new Set(Object.keys(WORDS).flatMap((w) => WORDS[w][2].split(' ').filter((_, i) => soundOf(w, i) === id).map((x) => x.split(':')[0])));
    const cyr = WORDS[ex][2].split(' ').find((_, i) => soundOf(ex, i) === id).split(':')[1];
    put('Авиа', `sound-${id}`, [...graphs].join(', '), `«${ex}» дахь «${cyr}» авиа`, ex);
  }
  for (const [g, us] of [['Бүлэг 2', UNITS2], ['Бүлэг 1', UNITS]]) { for (const u of us) { u.w.forEach((w) => word(g, w)); u.s.forEach((s) => line(g, s)); } }
  for (const [c, x] of Object.entries(L)) put('Үсэг', `letter-${c.toLowerCase()}`, `${c}${c.toLowerCase()}`, `үсгийн нэр «${x[0]}»`, x[2]);
  for (const w of Object.keys(WORDS)) word('Нэмэлт үг', w);
  for (const x of Object.values(L)) put('Нэмэлт үг', key(x[2]), x[2], x[3], x[2]);
  return out;
};
/* Хичээлийн түлхүүр «хэсэг-алхам» → нэр (exam.js-ийн CHAPTERS-ийн дугаараар) */
const lessonName = (k) => {
  const [u, p] = k.split('-').map(Number), i = CHAPTERS.findIndex((c) => u >= c.from && u <= c.final), c = CHAPTERS[i];
  if (!c) return k;
  const base = CHAPTERS.slice(0, i).reduce((n, x) => n + x.count, 0) + u - c.from;
  if (p < 3) return `Хичээл ${base * 3 + p + 1}`;
  return `${u === c.final ? `Бүлэг ${i + 1}-ийн` : `Бүлэг ${i + 1}, ${u - c.from + 1}-р хэсгийн`} ${p === 3 ? 'шалгалт' : `давтлага ${p - 3}`}`;
};
const STEPS = { plan: 'Давтлагын төлөвлөгөө', meet: 'Шинэ үсэг', write: 'Бичих', find: 'Үсгээ олох', pair: 'Том, жижиг хос', hear: 'Аль үсэг вэ', read: 'Үг унших', spell: 'Үг эвлүүлэх', gap: 'Дутуу үсэг', listen: 'Сонсоод олох', intro: 'Шинэ үгс', match: 'Үг, зураг холбох', trap: 'Андуурдаг үсэг', grasp: 'Өгүүлбэр ойлгох', sentence: 'Өгүүлбэр эвлүүлэх', pick: 'Зургийг нь олох', duo: 'Шинэ хос үсэг', spot: 'Хос үсгээ олох', sound: 'Авиаг нь сонгох', blank: 'Хос үсгээр нөхөх' };
/* Мөрүүдийг нэгтгэнэ. Өдөр нь Улаанбаатарын цагаар */
const usageStats = (rows, now) => {
  const DAY = 864e5, day = (t) => Math.floor((Date.parse(t) + 8 * 36e5) / DAY), today = day(new Date(now).toISOString()), use = rows.filter((x) => x.kind !== 'error');
  const by = (xs, f) => { const m = new Map(); for (const x of xs) { const k = f(x); m.has(k) ? m.get(k).push(x) : m.set(k, [x]); } return m; }, kids = (xs) => new Set(xs.map((x) => x.profile_id)).size;
  const people = [...by(use, (x) => x.profile_id)].map(([id, xs]) => {
    const days = [...new Set(xs.map((x) => day(x.at)))].sort((a, b) => a - b), first = days[0], done = new Set(xs.filter((x) => x.kind === 'done' && x.lesson && +x.lesson.split('-')[1] < 3).map((x) => x.lesson)), end = xs.reduce((a, b) => (a.at > b.at ? a : b));
    return { id, first, last: days.at(-1), days: days.length, done: done.size, at: end.lesson, week2: today - first >= 7, back: days.some((d) => d - first >= 7 && d - first < 14) };
  }).sort((a, b) => a.first - b.first || (a.id < b.id ? -1 : 1));
  const order = (k) => { const [u, p] = k.split('-').map(Number); return u * 10 + p; };
  const lessons = [...by(use.filter((x) => x.lesson), (x) => x.lesson)].map(([k, xs]) => {
    const is = (...a) => xs.filter((x) => a.includes(x.kind)), good = xs.filter((x) => x.kind === 'exam' && x.n >= need(x.total)), exam = k.endsWith('-3');
    return { k, exam, began: kids(xs), done: kids(exam ? good : is('done')), quit: is('quit').length, skip: is('skip').length };
  }).sort((a, b) => order(a.k) - order(b.k));
  const stuck = [...by(use.filter((x) => x.step && ['skip', 'quit'].includes(x.kind)), (x) => x.step)].map(([step, xs]) => ({ step, skip: xs.filter((x) => x.kind === 'skip').length, quit: xs.filter((x) => x.kind === 'quit').length, kids: kids(xs) })).sort((a, b) => b.skip + b.quit - a.skip - a.quit);
  const errors = [...by(rows.filter((x) => x.kind === 'error'), (x) => x.detail)].map(([detail, xs]) => ({ detail, n: xs.length, kids: kids(xs), at: xs.map((x) => x.at).sort().at(-1) })).sort((a, b) => b.n - a.n);
  return { people, lessons, stuck, errors, active7: people.filter((p) => today - p.last < 7).length, week2: people.filter((p) => p.week2).length, back: people.filter((p) => p.back).length };
};
if (typeof document !== 'undefined') {
  const $ = (i) => document.getElementById(i), el = (t, p = {}, ...c) => { const e = Object.assign(document.createElement(t), p); e.append(...c); return e; };
  const say = (t, bad) => { $('msg').textContent = t; $('msg').className = bad ? 'bad' : ''; };
  const items = reviewItems(), marks = {}, heard = new Set(), player = new Audio();
  const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { db: { schema: 'ubzamch_api' }, auth: { flowType: 'pkce', storageKey: 'lessons-auth', detectSessionInUrl: false } });
  const judged = (k) => ['ok', 'bad'].includes(marks[k]?.status);
  const count = () => { const xs = items.filter((x) => x.group === $('group').value); $('count').textContent = `Шалгасан: ${xs.filter((x) => judged(x.key)).length} / ${xs.length}. Буруу: ${xs.filter((x) => marks[x.key]?.status === 'bad').length}`; };
  /* Нэг мөрийг дараалуулж хадгална: хурдан хоёр дарахад сүүлийнх нь үлдэнэ */
  let chain = Promise.resolve();
  const save = (k, m, undo) => {
    say('Хадгалж байна…');
    chain = chain.then(async () => {
      const { error } = await db.from('lessons_reviews').upsert({ key: k, ...m, updated_at: new Date().toISOString() }, { onConflict: 'key' });
      if (error) throw error;
      say('Хадгалсан.');
    }).catch(() => { undo(); say('Хадгалж чадсангүй. Интернэтээ шалгаад дахин дарна уу.', true); });
  };
  const row = (x) => {
    const hear = el('button', { className: 'hear', textContent: 'Сонсох' }), ok = el('button', { className: 'ok', textContent: 'Зөв' }), no = el('button', { className: 'no', textContent: 'Буруу' });
    const note = el('input', { className: 'note', maxLength: 300, placeholder: 'Юу нь буруу вэ? (заавал биш)' }), info = el('small');
    note.setAttribute('aria-label', `${x.text}: юу нь буруу вэ`); for (const [b, t] of [[hear, 'сонсох'], [ok, 'зөв'], [no, 'буруу']]) b.setAttribute('aria-label', `${x.text}: ${t}`);
    const paint = () => {
      const m = marks[x.key], open = heard.has(x.key) || judged(x.key);
      ok.disabled = no.disabled = !open; ok.setAttribute('aria-pressed', m?.status === 'ok'); no.setAttribute('aria-pressed', m?.status === 'bad');
      note.hidden = m?.status !== 'bad'; if (document.activeElement !== note) note.value = m?.note || '';
      info.textContent = x.note + (m?.status === 'fixed' ? ' · Зассан, дахин сонсоно уу' : ''); count();
    };
    const mark = (status, text = '') => { const was = marks[x.key], now = { status, note: text }; marks[x.key] = now; paint(); save(x.key, now, () => { if (marks[x.key] === now) { if (was) marks[x.key] = was; else delete marks[x.key]; paint(); } }); };
    hear.onclick = async () => { player.src = `audio/${x.key}.mp3`; try { await player.play(); heard.add(x.key); paint(); } catch (e) { if (e.name !== 'AbortError') say('Дуу тоглуулж чадсангүй.', true); } };
    ok.onclick = () => mark('ok'); no.onclick = () => mark('bad', marks[x.key]?.note || ''); note.onchange = () => mark('bad', note.value.trim());
    const li = el('li', {}, el('img', { src: `img/${x.img}.png`, alt: '', loading: 'lazy' }), el('div', {}, el('b', { textContent: x.text, lang: 'en' }), info), el('div', { className: 'acts' }, hear, ok, no), note);
    paint(); return li;
  };
  const draw = () => {
    const f = $('show').value, xs = items.filter((x) => x.group === $('group').value && (f === 'all' || (f === 'bad' ? marks[x.key]?.status === 'bad' : !judged(x.key))));
    $('list').replaceChildren(...(xs.length ? xs.map(row) : [el('li', { textContent: 'Энд юу ч алга.' })])); count();
  };
  $('group').append(...[...new Set(items.map((x) => x.group))].map((g) => el('option', { textContent: g, value: g }))); $('group').onchange = $('show').onchange = draw;
  /* ── Хэрэглээ: сүүлийн 60 хоног ── */
  const date = (d) => new Date(d * 864e5).toISOString().slice(0, 10), KEEP = 180 * 864e5, SPAN = 60 * 864e5;
  const grid = (head, rows, none) => (rows.length ? el('div', { className: 'scroll' }, el('table', {}, el('thead', {}, el('tr', {}, ...head.map((h) => el('th', { textContent: h, scope: 'col' })))), el('tbody', {}, ...rows.map((r) => el('tr', {}, ...r.map((c) => el('td', { textContent: c }))))))) : el('p', { textContent: none }));
  const usage = async () => {
    say('Ачаалж байна…'); const rows = [], since = new Date(Date.now() - SPAN).toISOString(), page = 1000;
    for (let i = 0; i < 30; i++) { const { data, error } = await db.from('lessons_events').select('id,profile_id,kind,lesson,step,n,total,detail,at').gte('at', since).order('at', { ascending: false }).order('id').range(i * page, i * page + page - 1); if (error) throw error; rows.push(...data); if (data.length < page) break; }
    const s = usageStats(rows, Date.now()), tile = (n, t) => el('div', {}, el('b', { textContent: n }), el('span', { textContent: t }));
    $('tiles').replaceChildren(tile(s.people.length, 'Суралцагч'), tile(s.active7, 'Сүүлийн 7 хоногт хичээллэсэн'), tile(s.week2 ? `${s.back} / ${s.week2}` : '–', '2 дахь долоо хоногт буцаж ирсэн'), tile(s.errors.reduce((n, x) => n + x.n, 0), 'Аппын алдаа'));
    $('people').replaceChildren(grid(['Суралцагч', 'Эхэлсэн', 'Сүүлд', 'Өдөр', 'Дуусгасан хичээл', 'Сүүлд хийсэн'], s.people.map((p, i) => [`${i + 1}`, date(p.first), date(p.last), p.days, p.done, p.at ? lessonName(p.at) : '']), 'Зөвшөөрсөн бүртгэлээс мэдээлэл хараахан ирээгүй.'));
    $('stuck').replaceChildren(grid(['Дасгал', 'Алгассан', 'Дундаас нь гарсан', 'Суралцагч'], s.stuck.slice(0, 10).map((x) => [STEPS[x.step] || x.step, x.skip, x.quit, x.kids]), 'Гацсан дасгал алга.'));
    $('lessons').replaceChildren(grid(['Хичээл', 'Эхэлсэн', 'Дуусгасан, давсан', 'Орхисон', 'Алгассан дасгал'], s.lessons.map((x) => [lessonName(x.k), x.began, x.done, x.quit, x.skip]), 'Хичээл эхлээгүй.'));
    $('errors').replaceChildren(grid(['Алдаа', 'Удаа', 'Суралцагч', 'Сүүлд'], s.errors.slice(0, 20).map((x) => [x.detail, x.n, x.kids, x.at.slice(0, 10)]), 'Алдаа алга.'));
    say(''); db.from('lessons_events').delete().lt('at', new Date(Date.now() - KEEP).toISOString()).then(() => {}, () => {});
  };
  const tab = (id) => { for (const t of ['use', 'app']) { $(t).hidden = t !== id; $(`t-${t}`).setAttribute('aria-pressed', t === id); } if (id === 'use') { player.pause(); usage().catch(() => say('Хэрэглээг ачаалж чадсангүй. Дахин оролдоно уу.', true)); } };
  $('t-use').onclick = () => tab('use'); $('t-app').onclick = () => { say(''); tab('app'); };
  (async () => {
    const { data: { session } } = await db.auth.getSession();
    if (!session) { say(''); $('msg').append('Эхлээд ', el('a', { href: '/', textContent: 'нүүр хуудсаар нэвтэрнэ үү' }), '.'); return; }
    const me = await db.from('lessons_admins').select('user_id').maybeSingle(); if (me.error) throw me.error;
    if (!me.data) return say('Энэ бүртгэл админ эрхгүй байна.', true);
    const { data, error } = await db.from('lessons_reviews').select('key,status,note'); if (error) throw error;
    for (const { key, ...m } of data) marks[key] = m;
    draw(); $('tabs').hidden = false; tab('use');
  })().catch(() => say('Ачаалж чадсангүй. Интернэтээ шалгаад хуудсаа дахин нээнэ үү.', true));
}

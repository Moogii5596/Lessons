/* Админ: бичлэгийг сонсож шалгана. Эрхийг датабаазын RLS хамгаална (lessons_admins), энэ хуудас зөвхөн дэлгэц. */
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
  (async () => {
    const { data: { session } } = await db.auth.getSession();
    if (!session) { say(''); $('msg').append('Эхлээд ', el('a', { href: '/', textContent: 'нүүр хуудсаар нэвтэрнэ үү' }), '.'); return; }
    const me = await db.from('lessons_admins').select('user_id').maybeSingle(); if (me.error) throw me.error;
    if (!me.data) return say('Энэ бүртгэл админ эрхгүй байна.', true);
    const { data, error } = await db.from('lessons_reviews').select('key,status,note'); if (error) throw error;
    for (const { key, ...m } of data) marks[key] = m;
    say(''); $('app').hidden = false; draw();
  })().catch(() => say('Ачаалж чадсангүй. Интернэтээ шалгаад хуудсаа дахин нээнэ үү.', true));
}

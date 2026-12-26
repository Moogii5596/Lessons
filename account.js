/* Нэвтрэлт, танилцуулга, нэг бүртгэл доторх хэрэглэгчид. Нэвтрээгүй бол сан ачаалахгүй. */
{
  const $ = (i) => document.getElementById(i), all = (q) => document.querySelectorAll(q);
  const SESSION = 'lessons-auth', OWNER = 'lessons-owner', LIST = 'lessons-profiles', GUEST = 'english-kid-1', HERE = 'lessons-here', PACT = 'lessons-consent', EVENTS = 'lessons-events';
  const VERSION = 1; /* зөвшөөрлийн бичвэрийн утга өөрчлөгдвөл нэмнэ: бүгдээс дахин асууна */
  const KEEP = 180 * 864e5; /* хэрэглээний мөрийг хадгалах хугацаа */
  const FACES = { cat: 'муур', lion: 'арслан', giraffe: 'анааш', horse: 'морь', panda: 'панда', fox: 'үнэг', owl: 'шар шувуу', tiger: 'бар', monkey: 'сармагчин', frog: 'мэлхий' };
  const box = (s) => ({ get: (k) => { try { return s().getItem(k); } catch { return null; } }, set: (k, v) => { try { v === null ? s().removeItem(k) : s().setItem(k, v); } catch {} } });
  const ls = box(() => localStorage), ss = box(() => sessionStorage);
  const json = (t) => { try { return JSON.parse(t); } catch { return null; } };
  const keyOf = (id) => `lessons-p-${id}`;
  /* Сан түлхүүрийн дарааллыг өөрчилдөг тул эрэмбэлж харьцуулна */
  const canon = (v) => JSON.stringify(v, (_, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1))) : x));
  const some = (p) => !!p && ['L', 'W', 'Q', 'D'].some((k) => Object.keys(p[k] || {}).length);
  /* Зочин эхэлсэн үү: ахицтай, эсвэл эхний хичээлийнхээ дунд яваа */
  const begun = (p) => some(p) || !!p?.I;
  let client = null, user = null, list = [], active = null, timer = 0, running = null, old = null, managing = false;
  const dirty = new Set();
  /* Зөвшөөрөл {u хэнийх, v хувилбар, usage, at}. Үүнгүйгээр серверт юу ч илгээхгүй */
  let pact = json(ls.get(PACT));
  const agreed = () => !!user && pact?.u === user.id && pact.v === VERSION;
  const setPact = (row) => { pact = row?.storage ? { u: user.id, v: row.version, usage: row.usage, at: row.created_at } : null; ls.set(PACT, pact && JSON.stringify(pact)); if (!agreed() || !pact.usage) ls.set(EVENTS, null); };

  const say = (t, bad) => all('[data-msg]').forEach((e) => { e.textContent = t; e.className = bad ? 'bad c' : 'c'; });
  const show = (id) => window.Lessons.show(id);
  const face = (p) => { const i = document.createElement('img'); i.src = `img/${FACES[p.avatar] ? p.avatar : 'cat'}.png`; i.alt = ''; return i; };
  const keep = () => ls.set(LIST, JSON.stringify(list));
  let loading = null;
  const load = () => (loading ||= new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = 'vendor/supabase.js';
    s.onload = () => { client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { db: { schema: 'ubzamch_api' }, auth: { flowType: 'pkce', storageKey: SESSION, detectSessionInUrl: true } }); ok(client); };
    s.onerror = () => { s.remove(); loading = null; no(new Error('load')); };
    document.head.append(s);
  }));
  const table = () => client.from('lessons_profiles');

  /* Бэлэн биш нэрийг серверээс авна (ElevenLabs, нэг удаа). Болохгүй бол нэргүйгээр ярина */
  const voice = async (name) => {
    if (!FETCH_NAMES || !user || window.Lessons.voiced(name)) return;
    try { await load(); const { data } = await client.functions.invoke('lessons_name_voice', { body: { name } }); if (data?.audio) window.Lessons.addVoice(name, data.audio); } catch {}
  };
  const within = (p, ms) => Promise.race([p, new Promise((ok) => setTimeout(ok, ms))]);

  /* ── Танилцуулга ── */
  let pad = null;
  const land = (msg, bad) => {
    active = null; ss.set(HERE, null); document.documentElement.dataset.age = 1; show('land'); window.Lessons.quiet(); window.Lessons.welcome(); say(msg || '', bad);
    const c = $('lpad'), put = (t, k = '') => { $('lsay').textContent = t; $('lsay').className = `say ${k}`; }, word = 'atcogb'; let i = 0;
    if (!pad) pad = Writer(c, put, () => { i = (i + 1) % word.length; pad.set(word[i], 'guide', true); });
    document.fonts.load('100px Andika').catch(() => {}).then(() => { if (!$('land').hidden) pad.set(word[i], 'guide', true); });
    all('[data-guest]').forEach((b) => (b.textContent = begun(json(ls.get(GUEST))) ? 'Нэвтрэхгүй үргэлжлүүлэх' : 'Нэвтрэхгүй турших'));
  };
  const guest = (age) => { active = null; ss.set(HERE, 'guest'); window.Lessons.open(null, '', age); bar(); };
  /* Шинэ зочноос насыг нь нэг удаа асууна. Ахицтай, эсвэл насаа сонгосон (C.picked, 7–8-аас өөр) бол асуухгүй. Энэ дэлгэцийн бичлэг байхгүй тул дуугүй */
  const tryGuest = () => { const g = json(ls.get(GUEST)); if (begun(g) || g?.C?.picked || (g?.C?.age ?? 1) !== 1) return guest(); show('age'); window.Lessons.quiet(); };
  const pickAge = (age) => {
    const d = json(ls.get(GUEST)) || window.Lessons.blank(); if (d.C?.age !== age) d.N = 0; d.C = { ...d.C, age, picked: 1 }; ls.set(GUEST, JSON.stringify(d)); guest(age);
  };
  const login = async (b) => {
    b.disabled = true; say('Google руу шилжиж байна…');
    try {
      const c = await load();
      const { error } = await c.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + '/', queryParams: { prompt: 'select_account' } } });
      if (error) throw error;
    } catch { say('Нэвтэрч чадсангүй. Интернэтээ шалгаад дахин оролдоорой.', true); b.disabled = false; }
  };

  /* ── Зөвшөөрөл ──
     manage: «Бүртгэл, эцэг эхэд»-ээс нээсэн. Төхөөрөмж дээр хэрэглэгч байвал «Дараа» гэж хичээлээ үргэлжлүүлнэ, ахиц зөвхөн энд хадгалагдана */
  const consent = (manage = false) => {
    show('consent'); window.Lessons.quiet(); say(''); if (!manage) { active = null; document.documentElement.dataset.age = 1; }
    const [who1, store, use] = ['cwho', 'cstore', 'cuse'].map($), go = $('cgo'), no = $('cno'), off = $('coff');
    who1.checked = store.checked = manage; who1.disabled = store.disabled = manage; use.checked = manage && pact.usage;
    $('cwhen').hidden = !manage; if (manage) $('cwhen').textContent = `Зөвшөөрсөн: ${new Date(pact.at).toLocaleDateString('sv')}`;
    const paint = () => { go.disabled = !(who1.checked && store.checked); }; who1.onchange = store.onchange = paint; paint();
    go.textContent = manage ? 'Хадгалах' : 'Зөвшөөрч, үргэлжлүүлэх';
    go.onclick = async () => {
      go.disabled = true; say('Хадгалж байна…');
      try {
        await load(); const row = { version: VERSION, storage: true, usage: use.checked }, { error } = await client.from('lessons_consents').insert(row); if (error) throw error;
        setPact({ ...row, created_at: new Date().toISOString() });
        if (!row.usage) { const { error: e } = await wipeEvents(); if (e) throw e; }
        if (manage) { show('home'); return say(''); }
      } catch { paint(); return say('Хадгалж чадсангүй. Интернэтээ шалгаад дахин оролдоорой.', true); }
      say('Түр хүлээнэ үү…'); fetchAll().catch(() => { if (list.length) begin(); else retry(); });
    };
    no.textContent = manage ? 'Буцах' : list.length ? 'Дараа' : 'Зөвшөөрөхгүй, гарах';
    no.onclick = () => { if (manage) show('home'); else if (list.length) begin(); else leave('Бүртгэлээс гарлаа. Нэвтрэхгүйгээр үргэлжлүүлж болно.'); };
    off.hidden = !manage; off.textContent = 'Зөвшөөрлөө цуцлах';
    off.onclick = twice(off, 'Бүх хэрэглэгч, ахиц серверээс, эндээс устана. Дахин дарна уу', () => wipe(true));
  };
  /* Хоёр удаа дарж баталгаажуулах товч */
  const twice = (b, ask, go) => { let sure = 0; const t = b.textContent; return () => { if (sure) { clearTimeout(sure); sure = 0; b.textContent = t; return go(); } b.textContent = ask; sure = setTimeout(() => { sure = 0; b.textContent = t; }, 5000); }; };

  /* ── Хэрэглээний тоо: зөвшөөрсөн бол дараалалд хийж, интернэттэй үед багцаар илгээнэ ── */
  let sending = false, later = 0, purged = false; const told = new Set();
  const queue = () => json(ls.get(EVENTS)) || [], setQueue = (q) => ls.set(EVENTS, q.length ? JSON.stringify(q) : null);
  const wipeEvents = () => client.from('lessons_events').delete().gte('at', '1970-01-01');
  const flush = async () => {
    if (sending || !agreed() || !pact.usage || !queue().length) return;
    sending = true;
    try {
      await load();
      for (let q; (q = queue().slice(0, 50)).length && agreed() && pact.usage;) {
        const { error } = await client.from('lessons_events').upsert(q, { onConflict: 'id', ignoreDuplicates: true });
        if (error && !/^(2[23]|42501)/.test(error.code || '')) throw error; /* сервер татгалзсаныг дахин илгээхгүй */
        const sent = new Set(q.map((x) => x.id)); setQueue(queue().filter((x) => !sent.has(x.id)));
      }
      if (!purged && agreed()) { purged = true; await client.from('lessons_events').delete().lt('at', new Date(Date.now() - KEEP).toISOString()); }
    } catch {} finally { sending = false; }
  };
  window.onUsage = (kind, d) => { if (!active || !agreed() || !pact.usage) return; setQueue([...queue(), usageRow(kind, d, active, Date.now(), crypto.randomUUID())].slice(-200)); clearTimeout(later); later = setTimeout(flush, 4000); };
  const crash = (detail) => { if (detail && !told.has(detail)) { told.add(detail); window.onUsage('error', { detail }); } };
  addEventListener('error', (e) => crash(errorAt(e.error, e.filename, e.lineno, e.colno))); addEventListener('unhandledrejection', (e) => crash(errorAt(e.reason)));

  /* ── Хэрэглэгчид ── */
  const bar = () => {
    const p = list.find((x) => x.id === active), b = $('switch');
    b.replaceChildren(...(p ? [face(p), 'Солих'] : ['Нэвтрэх'])); b.onclick = () => (p ? who() : land());
    $('ain').hidden = !!user; $('aout').hidden = !user; if (!user) $('adm').hidden = true; if (user) $('awho').textContent = user.email || 'Google бүртгэл';
  };
  const enter = (id) => {
    const p = list.find((x) => x.id === id); if (!p) return who();
    active = id; ss.set(HERE, id); say(''); window.Lessons.open(keyOf(id), p.name); bar(); sync(id);
  };
  const who = (edit = false) => {
    managing = edit; active = null; ss.set(HERE, null); show('who'); document.documentElement.dataset.age = 1; window.Lessons.quiet(); if (!edit) window.Lessons.ask(); $('wedit').textContent = edit ? 'Болсон' : 'Засах';
    const card = (inner, text, go) => { const b = document.createElement('button'), f = document.createElement('span'), t = document.createElement('span'); f.className = 'face'; if (typeof inner === 'string') { f.classList.add('plus'); f.textContent = inner; } else f.append(inner); t.textContent = text; b.append(f, t); b.onclick = go; return b; };
    $('faces').replaceChildren(...list.map((p) => card(face(p), edit ? `${p.name}: засах` : p.name, () => (edit ? make(p) : enter(p.id)))), ...(list.length < 8 && !edit ? [card('+', 'Нэмэх', () => make())] : []));
  };
  /* Шинээр нэмэх эсвэл засах */
  const make = (p) => {
    let kind = p?.kind || '', age = p ? p.age : -1, avatar = p?.avatar || Object.keys(FACES).find((f) => !list.some((x) => x.avatar === f)) || 'cat', sure = 0;
    const first = !list.length; show('make'); say('');
    $('mtitle').textContent = p ? p.name : first ? 'Эхлэхэд бэлэн боллоо' : 'Шинэ хэрэглэгч';
    $('mname').value = p?.name || ''; $('msave').textContent = p ? 'Хадгалах' : 'Хичээлээ эхлэх'; $('msave').disabled = false;
    $('mback').textContent = first ? 'Бүртгэлээс гарах' : 'Буцах'; $('mback').onclick = () => (first ? out() : who(!!p));
    $('mold').hidden = !!p || !some(old);
    if (some(old)) $('moldt').textContent = `Өмнө хийсэн ахицыг энд оруулах: ${Object.keys(old.L || {}).filter((c) => c === c.toUpperCase() && old.L[c.toLowerCase()]).length} үсэг, ${Object.keys(old.W || {}).length} үг`;
    $('mdel').hidden = !p; $('mdel').textContent = 'Энэ хэрэглэгчийг устгах';
    const paint = () => {
      $('mrest').hidden = !kind; $('mkind').hidden = !!p; $('mlabel').textContent = kind === 'self' ? 'Таны нэр' : 'Хүүхдийн нэр';
      all('[data-kind]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.kind === kind)); all('[data-age-pick]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.agePick === age));
      [...$('mface').children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.f === avatar));
      document.documentElement.dataset.age = age < 0 ? 1 : age;
    };
    $('mface').replaceChildren(...Object.keys(FACES).map((f) => { const b = document.createElement('button'); b.dataset.f = f; b.setAttribute('aria-label', FACES[f]); b.append(face({ avatar: f })); b.onclick = () => { avatar = f; paint(); }; return b; }));
    all('[data-kind]').forEach((b) => (b.onclick = () => { kind = b.dataset.kind; if (age < 0 && kind === 'self') age = 3; else if (age === 3 && kind === 'child') age = -1; paint(); $('mname').focus(); }));
    all('[data-age-pick]').forEach((b) => (b.onclick = () => { age = +b.dataset.agePick; paint(); }));
    $('mname').onkeydown = (e) => { if (e.key === 'Enter') $('mname').blur(); };
    $('msave').onclick = async () => {
      const name = $('mname').value.trim();
      if (!name) { say('Нэрээ бичнэ үү.', true); $('mname').focus(); return; }
      if (age < 0) return say('Насыг нь сонгоно уу.', true);
      if (!agreed()) return consent();
      $('msave').disabled = true; say('Хадгалж байна…');
      try {
        await load(); const now = new Date().toISOString();
        if (p) {
          const { error } = await table().update({ name, avatar, age, updated_at: now }).eq('id', p.id); if (error) throw error;
          Object.assign(p, { name, avatar, age }); keep(); voice(name);
          const d = json(ls.get(keyOf(p.id))); if (d) { d.C = { ...d.C, age }; d.U = Date.now(); ls.set(keyOf(p.id), JSON.stringify(d)); sync(p.id); }
          return who();
        }
        const take = some(old) && $('mtake').checked, base = take ? old : window.Lessons.blank();
        const data = { ...base, C: { ...base.C, age }, U: Date.now() }, row = { id: crypto.randomUUID(), kind, name, avatar, age };
        const { error } = await table().insert({ ...row, data }); if (error) throw error;
        list.push(row); keep(); ls.set(keyOf(row.id), JSON.stringify(data));
        if (take) { await Notes.move(GUEST, keyOf(row.id)); ls.set(GUEST, null); old = null; client.from('lessons_progress').update({ data: { moved: row.id } }).eq('user_id', user.id).then(() => {}, () => {}); }
        if (FETCH_NAMES && !window.Lessons.voiced(name)) { say('Нэрийг нь хэлж сурч байна…'); await within(voice(name), 9000); }
        enter(row.id);
      } catch (e) { $('msave').disabled = false; say(/limit/.test(e?.message || '') ? 'Нэг бүртгэлд 8 хүртэл хэрэглэгч нээнэ.' : 'Хадгалж чадсангүй. Интернэтээ шалгаад дахин оролдоорой.', true); }
    };
    $('mdel').onclick = async () => {
      if (!sure) { sure = 1; $('mdel').textContent = 'Ахиц нь бүрмөсөн устана. Дахин дарна уу'; setTimeout(() => { sure = 0; $('mdel').textContent = 'Энэ хэрэглэгчийг устгах'; }, 5000); return; }
      try { await load(); const { error } = await table().delete().eq('id', p.id); if (error) throw error; forget(p.id); list.length ? who() : make(); }
      catch { say('Устгаж чадсангүй. Интернэтээ шалгаад дахин оролдоорой.', true); }
    };
    paint();
  };
  const forget = (id) => { list = list.filter((x) => x.id !== id); keep(); ls.set(keyOf(id), null); Notes.forget(keyOf(id)); dirty.delete(id); setQueue(queue().filter((x) => x.profile_id !== id)); };

  /* ── Ахиц: татах → нэгтгэх → илгээх. Зэрэг дуудвал дараалуулна ── */
  const once = async (id) => {
    const me = user.id, { data: row, error } = await table().select('data').eq('id', id).maybeSingle();
    if (error) throw error;
    if (!user || user.id !== me) return;
    if (!row) { forget(id); if (active === id) who(); return; } /* өөр төхөөрөмжөөс устгасан */
    const mine = json(ls.get(keyOf(id))), next = mergeProgress(mine, some(row.data) || row.data.U ? row.data : null) || window.Lessons.blank();
    if (canon(next) !== canon(mine)) { if (active === id) window.Lessons.set(next); else ls.set(keyOf(id), JSON.stringify(next)); }
    const p = list.find((x) => x.id === id), age = next.C?.age ?? p.age;
    if (canon(next) === canon(row.data) && age === p.age) return;
    const { error: e2 } = await table().update({ data: next, age, updated_at: new Date().toISOString() }).eq('id', id);
    if (e2) throw e2;
    if (age !== p.age) { p.age = age; keep(); }
  };
  const sync = (id = active) => {
    if (!user) return Promise.resolve(false);
    if (id) dirty.add(id);
    if (!agreed()) { say('Эцэг эхийн зөвшөөрөл өгөөгүй тул ахиц зөвхөн энэ төхөөрөмж дээр хадгалагдаж байна.', true); return Promise.resolve(false); }
    if (running) return running;
    running = (async () => {
      try { await load(); while (dirty.size && user) { const x = [...dirty][0]; dirty.delete(x); try { await once(x); } catch (e) { dirty.add(x); throw e; } } say('Ахиц бүртгэлд хадгалагдсан.'); return true; }
      catch { say('Одоогоор хадгалж чадсангүй. Ахиц энэ төхөөрөмж дээр байгаа, дараа дахин илгээнэ.', true); return false; }
      finally { running = null; }
    })();
    return running;
  };
  window.onProgress = () => { if (user && active) { dirty.add(active); clearTimeout(timer); timer = setTimeout(sync, 1500); } };
  addEventListener('online', () => { sync(); flush(); });
  document.addEventListener('visibilitychange', () => { if (user) { sync(); flush(); } });

  /* Нэвтэрсний дараа: эхлээд зөвшөөрөл. Дараа нь хэрэглэгчдийг татаж, төхөөрөмж дээрхтэй нэгтгэнэ */
  const start = async () => {
    const c = await load(), { data, error } = await c.auth.getSession();
    if (!data.session) { if (error && ls.get(SESSION)) throw error; user = null; return land('Нэвтрэлт дууссангүй. Дахин оролдоорой.', true); }
    user = data.session.user;
    c.auth.onAuthStateChange((ev, s) => { if (s) user = s.user; });
    const owner = ls.get(OWNER); if (owner && owner !== user.id) clean();
    const { data: row, error: e0 } = await c.from('lessons_consents').select('version,storage,usage,created_at').order('id', { ascending: false }).limit(1).maybeSingle(); if (e0) throw e0;
    setPact(row);
    /* Хүлээж чадалгүй хичээлээ эхэлсэн бол таслахгүй: дараагийн удаа асууна, тэр хүртэл юу ч илгээхгүй */
    if (!agreed()) { bar(); return active ? sync() : consent(); }
    await fetchAll();
  };
  const fetchAll = async () => {
    const c = client, owner = ls.get(OWNER);
    const { data: rows, error: e1 } = await table().select('id,kind,name,avatar,age,data').order('created_at'); if (e1) throw e1;
    for (const x of list) if (!rows.some((r) => r.id === x.id)) { ls.set(keyOf(x.id), null); Notes.forget(keyOf(x.id)); }
    for (const r of rows) {
      const mine = json(ls.get(keyOf(r.id))), next = mergeProgress(mine, some(r.data) || r.data.U ? r.data : null);
      if (next && r.id !== active) ls.set(keyOf(r.id), JSON.stringify(next));
      if (next && canon(next) !== canon(r.data)) dirty.add(r.id);
    }
    list = rows.map(({ data: _, ...r }) => r); keep();
    /* Өмнөх хувилбарын ахиц: төхөөрөмж дээрх (өөр хүнийх биш бол) ба серверийн нэг мөр */
    const local = !owner || owner === user.id ? json(ls.get(GUEST)) : null; let cloud = null;
    if (!rows.length) { const { data: o, error: e2 } = await c.from('lessons_progress').select('data').eq('user_id', user.id).maybeSingle(); if (e2) throw e2; if (o && !o.data.moved) cloud = o.data; }
    old = mergeProgress(some(local) ? local : null, cloud); ls.set(OWNER, user.id);
    if (!list.length) make(); else if (!$('wait').hidden || !$('consent').hidden) begin(); else if (active && !list.some((x) => x.id === active)) who(); else if (!$('who').hidden) who(managing);
    bar(); if (dirty.size || active) sync(); flush();
    c.from('lessons_admins').select('user_id').maybeSingle().then(({ data }) => { $('adm').hidden = !user || !data; }, () => {});
    (async () => { for (const x of [...list]) await voice(x.name); })();
  };
  const begin = () => { const here = ss.get(HERE); if (list.some((x) => x.id === here)) enter(here); else if (list.length === 1) enter(list[0].id); else who(); };

  /* ── Гарах, устгах ── */
  const clean = () => { for (const x of json(ls.get(LIST)) || []) { ls.set(keyOf(x.id), null); ls.set(`lessons-n-${x.name.toLowerCase().replace(/[^\p{L}\p{M}]/gu, '')}`, null); } ls.set(LIST, null); ls.set(OWNER, null); ls.set(PACT, null); setQueue([]); pact = null; list = []; dirty.clear(); };
  const leave = async (msg) => { clearTimeout(timer); user = null; await client.auth.signOut({ scope: 'local' }); clean(); old = null; land(msg); };
  let lose = 0;
  const out = async () => {
    /* Зөвшөөрөлгүй үеийн ахицыг илгээхгүй тул гарвал алдагдана: хоёр дахь дарснаар л гарна */
    if (!agreed()) { if (list.length && !lose) { lose = setTimeout(() => { lose = 0; }, 5000); return say('Зөвшөөрөл өгөөгүй тул шинэ ахиц хадгалагдаагүй. Гарвал энэ төхөөрөмжөөс устана. Гарах бол дахин дарна уу.', true); } clearTimeout(lose); lose = 0; return leave('Гарлаа.'); }
    say('Хадгалж байна…');
    if (await sync()) await leave('Гарлаа. Дахин нэвтрэхэд ахиц тань буцаж ирнэ.');
    else say('Ахиц хадгалагдаагүй тул гарсангүй. Интернэттэй үед дахин оролдоорой.', true);
  };
  /* Серверийн бүх мөрийг устгана. revoke: зөвшөөрлийг ч цуцална */
  const wipe = async (revoke) => {
    clearTimeout(timer); if (running) await running; say('Устгаж байна…');
    try {
      await load(); const { error: e } = await wipeEvents(); if (e) throw e;
      for (const t of ['lessons_profiles', 'lessons_progress']) { const { error } = await client.from(t).delete().eq('user_id', user.id); if (error) throw error; }
      if (revoke) { const { error } = await client.from('lessons_consents').insert({ version: VERSION, storage: false, usage: false }); if (error) throw error; }
    } catch { return say('Устгаж чадсангүй. Дахин оролдоорой.', true); }
    for (const x of list) Notes.forget(keyOf(x.id)); Notes.forget(GUEST); ls.set(GUEST, null); await leave(revoke ? 'Зөвшөөрлийг цуцалж, бүх хэрэглэгч, ахицыг устгалаа.' : 'Бүх хэрэглэгч, ахицыг устгаж, бүртгэлээс гарлаа.');
  };
  $('gwipe').onclick = twice($('gwipe'), 'Бүх ахиц бүрмөсөн устана. Дахин дарна уу', () => wipe(false)); $('gpact').onclick = () => consent(agreed());
  $('glogout').onclick = out; $('wout').onclick = out; $('wedit').onclick = () => who(!managing);
  all('[data-login]').forEach((b) => (b.onclick = () => login(b))); all('[data-guest]').forEach((b) => (b.onclick = tryGuest));
  all('[data-gage]').forEach((b) => (b.onclick = () => pickAge(+b.dataset.gage))); $('gback').onclick = () => land();

  /* ── Эхлэл ── */
  const q = new URLSearchParams(location.search);
  if (q.has('error')) { history.replaceState(null, '', location.pathname); land('Нэвтрэлт дууссангүй. Дахин оролдоорой.', true); }
  else if (q.has('code')) { bar(); start().catch(() => (ls.get(SESSION) ? retry() : land('Нэвтэрч чадсангүй. Интернэтээ шалгаад дахин оролдоорой.', true))); }
  else if ((user = json(ls.get(SESSION))?.user || null)) { list = json(ls.get(LIST)) || []; if (list.length && (agreed() || !navigator.onLine)) begin(); else if (list.length) setTimeout(() => { if (!$('wait').hidden) begin(); }, 3000); bar(); start().catch(() => { if (!list.length) return retry(); if (!$('wait').hidden) begin(); say('Интернэтгүй байна. Ахиц энэ төхөөрөмж дээр хадгалагдаж байгаа.', true); }); }
  /* Ахицтай зочин шинэ таб дээр ч шууд нүүрээ нээнэ; танилцуулга «Нэвтрэх» товчны цаана */
  else if (ss.get(HERE) === 'guest' || begun(json(ls.get(GUEST)))) guest(); else land();
  bar();
  /* Нэвтэрсэн боловч хэрэглэгчдээ татаж чадаагүй */
  function retry() { land('Интернэтэд холбогдож чадсангүй. Холбогдоод хуудсаа дахин нээнэ үү.', true); }
}

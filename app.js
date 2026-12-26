{
const $ = (i) => document.getElementById(i);
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const low = (c) => c.toLowerCase(), up = (c) => c.toUpperCase();

/* ── Ахиц ──
   L бичиж сурсан үсэг (том, жижиг тусдаа) · K үсгийн ой: {g зөв, b буруу, t хэзээ} · Q хичээл ("0-1"): 1 хийсэн, 2 мэддэг гэж үзсэн болгосон, 0 болиулсан · W цээжилсэн үг · V үгийн давталт: {s шат, t хэзээ} · M алдсан үг · B үгийн картаар цээжилсэн үг: 1, буцаасан бол 0 · D хичээллэсэн өдөр · T, N тоглоом, тоо · I дундаа яваа хичээл: {k аль, i алхам, s алхмууд, b, m эхлэх үеийн алдаа, r шалгалтын дүн [зүйл, зөв эсэх], left шалгалтын үлдсэн секунд, p бичих алхмын дундах явц (Trace.resume)} · E хэсэг, бүлгийн шалгалт (exam.js) */
const C0 = { age: 1, lvl: 0, say: 1, call: 1 };
const blank = () => ({ L: {}, K: {}, Q: {}, W: {}, V: {}, M: {}, B: {}, T: 0, N: 0, D: {}, I: null, E: {}, C: { ...C0 } });
const GUEST = 'english-kid-1'; /* нэвтрээгүй үеийн ахиц; хэрэглэгч бүрийнх lessons-p-<id> */
let P = blank(), KEY = GUEST;
const fill = (s) => ({ ...blank(), ...s, C: { ...C0, ...(s && s.C) }, E: s ? s.E || oldExams(s.Q || {}) : {} });
const put = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch {} };
const save = () => { P.U = Date.now(); put(); window.onProgress?.(); };
const mark = () => { P.D[today()] = 1; save(); };
const know = (c, ok) => { c = low(c); const k = P.K[c] || { g: 0, b: 0 }; P.K[c] = { g: k.g + (ok ? 1 : 0), b: k.b + (ok ? 0 : 1), t: Date.now() }; };

/* Хэрэглээний тоо: зөвшөөрөл, илгээхийг account.js шийднэ */
const usage = (kind, d) => { try { window.onUsage?.(kind, d); } catch {} };

/* Үгийг сунгасан зайтай давтана: 1, 3, 7, 14, 30 хоног */
const GAP = [0, 1, 3, 7, 14, 30], DAY = 864e5;
const word = (w, ok) => { const v = P.V[w] || { s: 0 }; P.V[w] = { s: ok ? Math.min(v.s + 1, GAP.length - 1) : 0, t: Date.now() }; };
const dueWords = (n) => Object.keys(P.V).filter((w) => WORDS[w] && Date.now() - P.V[w].t >= GAP[P.V[w].s] * DAY - DAY / 3).sort((a, b) => P.V[a].t - P.V[b].t).slice(0, n);

/* ── Дуу ── */
/* Бэлэн бичлэг (audio/): үсэг, үг, өгүүлбэр. Нээгдэхгүй бол төхөөрөмжийн хоолойгоор уншина */
const slug = (t) => (/^[a-z]$/i.test(t) ? `letter-${low(t)}` : low(t).replace(/[^a-z]+/g, '-').replace(/^-|-$/g, ''));
const clips = {}, player = new Audio(); let turn = 0, queue = [], toldAt = 0, NAME = '', said = new Set();
const clip = (k) => (clips[k] ||= fetch(`${k}.mp3`).then((r) => { if (!r.ok) throw new Error('audio'); return r.blob(); }).then((b) => (clips[k].url = URL.createObjectURL(b))).catch((e) => { delete clips[k]; throw e; }));
const quiet = () => { turn++; queue = []; player.pause(); introUi(false); try { window.speechSynthesis?.cancel(); } catch {} };
/* Дарааллыг нэг нэгээр нь тоглуулна: заавар дуусаад англи дуудлага */
const run = () => {
  const me = turn, x = queue[0]; if (!x) return;
  const after = () => { if (me === turn) { queue.shift(); run(); } };
  const play = (url) => { if (me !== turn) return; player.src = url; player.onended = after; $('mute').hidden = true; return player.play(); };
  const fail = (e) => { if (me !== turn) return; if (/NotAllowed|Abort/.test(e.name)) { queue = []; return; } if (x.t) robot(x.t); after(); };
  if (clips[x.k]?.url) { play(clips[x.k].url)?.catch(fail); return; } /* товч дарсан агшинд нь шууд тоглуулна (iOS) */
  clip(x.k).then(play).catch(fail);
};
/* Заавар дөнгөж эхэлсэн бол араас нь залгана, эс бөгөөс өмнөхийг таслана */
/* Дуу хаалттай эсэх: зөвхөн энэ төхөөрөмж дээр, англи, монгол бүх дуунд үйлчилнэ */
let off = false; try { off = localStorage.getItem('lessons-sound') === '0'; } catch {}
const sound = () => {
  const b = $('sound'); b.className = off ? 'off' : ''; b.setAttribute('aria-label', off ? 'Дуу нээх' : 'Дуу хаах'); b.title = off ? 'Дуу нээх' : 'Дуу хаах';
  b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4z" fill="currentColor"/>${off ? '<path d="M16 9.500l5 5M21 9.500l-5 5"/>' : '<path d="M15.500 9.500a3.500 3.500 0 010 5M18 7a7 7 0 010 10"/>'}</svg>`;
};
$('sound').onclick = () => { off = !off; try { localStorage.setItem('lessons-sound', off ? '0' : '1'); } catch {} if (off) quiet(); $('film').muted = off; sound(); guideBtn(); };
sound();
const add = (xs, force) => { if (off && !force) return; const join = queue.length && performance.now() - toldAt < 500; if (!join) quiet(); queue.push(...xs); if (!join) run(); };
const speak = (t) => add([{ k: `audio/${slug(t)}`, t }]);
/* Монгол заавар (voice/). 'NAME' нь хүүхдийн нэр; бичлэггүй нэрийг алгасна */
const bare = (n) => (n || '').toLowerCase().replace(/[^\p{L}\p{M}]/gu, '');
const nameKey = (n) => {
  if (!FETCH_NAMES && !CALLED.some((y) => bare(y) === bare(n))) return '';
  const k = bare(n); if (!k) return '';
  const i = NAMES.findIndex((y) => bare(y) === k); if (i >= 0) return `voice/n${i}${CALLED.includes(NAMES[i]) && P.C.call > 1 ? `-${P.C.call}` : ''}`;
  let b = null; try { b = localStorage.getItem(`lessons-n-${k}`); } catch {} if (!b) return ''; /* ElevenLabs-аас авсан нэр */
  if (!clips[`name/${k}`]) { const url = URL.createObjectURL(new Blob([Uint8Array.from(atob(b), (c) => c.charCodeAt(0))], { type: 'audio/mpeg' })); clips[`name/${k}`] = Object.assign(Promise.resolve(url), { url }); }
  return `name/${k}`;
};
/* Нэрийг мэндлэх, хичээл дуусахад үргэлж, бусад үед 5 минутад нэгээс олонгүй хэлнэ */
let calledAt = -1e9;
const named = (k) => { const now = performance.now(); const key = P.C.call ? nameKey(NAME) : ''; if (!key || !(k === 'hi' || k === 'finish' || k.startsWith('done-') || now - calledAt > 3e5)) return ''; calledAt = now; return key; };
const tell = (...ks) => { if (!P.C.say) return; const xs = ks.map((k) => (k === 'NAME' ? named(ks[0]) : `voice/${k}`)).filter(Boolean).map((k) => ({ k })); if (xs.length) { add(xs); toldAt = performance.now(); } };
const hint = (...ks) => { if (said.has(ks[0])) return; ks.forEach((k) => said.add(k)); tell(...ks); };
/* Танилцуулга хуудасны дуут тайлбар. Орох агшинд өөрөө эхэлнэ; хөтөч хориглосон бол дэлгэцэд анх хүрэхэд. Нэг орохдоо нэг л удаа */
const INTRO = 'voice/welcome'; let talking = false;
function introUi(on) { talking = on; $('intro').lastElementChild.textContent = on ? 'Зогсоох' : 'Танилцуулга сонсох'; $('intro').setAttribute('aria-pressed', on); }
const introPlay = () => {
  $('film').pause(); quiet(); const me = turn;
  const play = (url) => { if (me !== turn) return; player.src = url; player.onended = () => introUi(false); return player.play().then(() => { if (me !== turn) return; introUi(true); try { sessionStorage.setItem('lessons-intro', '1'); } catch {} return true; }); };
  return (clips[INTRO]?.url ? play(clips[INTRO].url) : clip(INTRO).then(play)).catch(() => false);
};
const heard = () => { try { return !!sessionStorage.getItem('lessons-intro'); } catch { return false; } };
const introFirst = (e) => {
  if (heard() || $('land').hidden) return introWait(false);
  if (off || e.target.closest?.('#sound,#intro,#film,[data-login],[data-guest],a')) return;
  introPlay().then((ok) => { if (ok) introWait(false); });
};
const introWait = (on) => { for (const t of ['pointerup', 'keydown']) (on ? addEventListener : removeEventListener)(t, introFirst); };
const welcome = () => { if (heard()) return; if (off) return introWait(true); introPlay().then((ok) => { if (!ok && !$('land').hidden) introWait(true); }); };
/* Видёо: эхлэхэд дуут тайлбар зогсоно, дуу хаалттай бол дуугүй (хадмалтай) */
$('film').onplay = () => { quiet(); introWait(false); try { sessionStorage.setItem('lessons-intro', '1'); } catch {} $('film').muted = off; };
$('intro').onclick = () => { if (talking) return quiet(); introWait(false); introPlay(); };
/* «Заавар дахин сонсох»: одоогийн дасгалын заавар. Дуу хаалттай ч дарсан үед нь хэлнэ */
let guideOf = null;
const guideBtn = (k = guideOf) => { guideOf = k; const b = $('replay'); b.hidden = !k; b.lastElementChild.textContent = off || !P.C.say ? 'Заавар сонсох' : 'Заавар дахин сонсох'; };
$('replay').onclick = () => { quiet(); add([{ k: `voice/${guideOf}` }], true); };
const praise = () => { if (Math.random() < .4) tell('good', 'NAME'); };
const robot = (t) => {
  const y = window.speechSynthesis; if (!y || !window.SpeechSynthesisUtterance) { $('mute').hidden = false; return; }
  try {
    y.cancel(); const u = new SpeechSynthesisUtterance(t), v = y.getVoices().filter((x) => /^en/i.test(x.lang));
    u.lang = 'en-GB'; const p = v.find((x) => /GB/i.test(x.lang)) || v[0]; if (p) { u.voice = p; u.lang = p.lang; } u.rate = .8;
    let on = false; u.onstart = () => { on = true; $('mute').hidden = true; }; y.speak(u); setTimeout(() => { if (!on && !y.speaking) $('mute').hidden = false; }, 2500);
  } catch { $('mute').hidden = false; }
};
try { window.speechSynthesis?.getVoices(); } catch {}

/* ── Дэлгэц ── */
let writer = null, back = null;
/* mode: '' энгийн, 'exam' шалгалт, 'review' давтлага хичээл. score нь шалгалтын хариуг бүртгэнэ */
let mode = '', score = () => {};
/* Хичээлд буруу хариулсныг тэмдэглэнэ (алгассаныг P.I.x тоолно). Чөлөөт дасгалд юу ч хийхгүй */
let flaw = () => {};
/* Бичих алхмын дундах явцыг P.I.p-д уншина (аргументгүй), хадгална. Чөлөөт дасгал, шалгалтад юу ч хийхгүй */
let part = () => null;
const drop = () => { if (writer) { writer.stop(); writer = null; } };
/* Шалгалтын цаг. Дэлгэцээс гарах, хуудас далдлахад зогсоно */
let clock = 0;
const noClock = () => { clearInterval(clock); $('exam').hidden = true; };
/* Нэг дасгал дахь буруу оролдлогын хязгаар; шалгалтад эхний хариу л тооцогдоно */
const TRIES = 3, tries = () => (mode === 'exam' ? 1 : TRIES);
const leftTry = (n) => `${tries() - n} оролдлого үлдлээ`;
/* Алхмыг ажиллуулна: «Алгасах» товч бүх дасгалд. lost: алгасахад юу тэмдэглэх. next(true): алгассан (onclick-ийн Event-ээс ялгана) */
let lost = null;
const ready = () => { $('n').hidden = false; $('skip').hidden = true; };
const step = (fn, next) => {
  let done = false; const on = (skip) => { if (done) return; done = true; next(skip === true); };
  lost = null; fn(on); $('skip').hidden = false;
  $('skip').onclick = () => { if (done) return; quiet(); lost?.(); drop(); on(true); };
};
const show = (id) => { drop(); if (id !== 'stage') noClock(); for (const s of document.querySelectorAll('main > section')) s.hidden = s.id !== id; if (id !== 'land') $('film').pause(); if (id === 'home') { mode = ''; home(); } scrollTo(0, 0); };
/* Дэлгэцийн гарчгаар зааврыг нь хэлнэ, нэг хичээлд нэг удаа */
const GUIDE = { 'Шинэ үсэг': 'meet', 'Үсгээ олоорой': 'find', 'Хосыг нь олоорой': 'pair', 'Аль үсэг вэ?': 'hear', 'Шинэ үгс': 'intro', 'Үг уншъя': 'read', 'Сонсоод олоорой': 'listen', 'Дутуу үсэг': 'gap', 'Цээжээр бичье': 'spell', 'Хосыг нь холбоорой': 'match', 'Өгүүлбэр уншъя': 'grasp', 'Өгүүлбэр бичье': 'sentence', 'Андуурдаг үсэг': 'trap', 'Тоо бодох': 'math', 'Миний дэвтэр': 'book', 'Үгийн карт': 'card', 'Энэ ямар үг вэ?': 'read2', 'Хос үсэг': 'duo', 'Хос үсгээ олоорой': 'spot', 'Аль хос үсэг вэ?': 'sound', 'Дутуу хос үсэг': 'blank' };
const stage = (title, html, onBack) => { drop(); if ($('stage').hidden) show('stage'); $('skip').hidden = true; $('title').textContent = title; $('body').innerHTML = html; back = onBack || (() => show('home')); scrollTo(0, 0); guideBtn(GUIDE[title] || null); if (GUIDE[title]) hint(GUIDE[title]); };
const bar = (n, i) => { $('fbar').hidden = !n; if (n) { $('fbar').firstElementChild.style.width = `${i / n * 100}%`; $('fbar').setAttribute('aria-valuenow', i); $('fbar').setAttribute('aria-valuemax', n); } };
$('back').onclick = () => { quiet(); bar(0); back(); };
document.querySelectorAll('[data-home]').forEach((b) => (b.onclick = () => show('home')));
const pic = (w, s) => `<img src="img/${w}.png" alt="${WORDS[w] ? WORDS[w][1] : ''}" style="width:${s}px;height:${s}px">`;
const say = (id) => (t, c = '') => { const e = $(id); if (e) { e.textContent = t; e.className = `say ${c}`; } };
const today = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const card = (h) => `<div class="card grid">${h}</div>`;

/* ── Хичээлийн алхмууд ── алхам бүр (next) хүлээж авна */
/* Бүлгүүд (дугаар нь exam.js-ийн CHAPTERS), бүх хэсэг: u дугаар, n бүлэг доторх дугаар */
const BOOKS = [
  { name: 'Бүлэг 1', head: 'Бүлэг 1', of: 'Бүлэг 1-ийн', won: 'Бүлэг 1-ээ дуусгалаа!', units: UNITS, parts: PARTS },
  { name: 'Бүлэг 2', head: 'Бүлэг 2: Хос үсэг', of: 'Бүлэг 2-ын', won: 'Бүлэг 2-оо дуусгалаа!', units: UNITS2, parts: ['Шинэ хос үсэг', 'Хос үсгээр үг уншъя', 'Үг, өгүүлбэр бичье'] },
].map((b, i) => ({ ...b, ...CHAPTERS[i], i }));
const HSG = BOOKS.flatMap((b) => b.units.map((x, j) => ({ ...x, u: b.from + j, n: j + 1, book: b })));
const unitAt = (u) => HSG.find((x) => x.u === u);
const bookAt = (u) => BOOKS.find((b) => u >= b.from && u <= b.final);
/* u хүртэл (өөрийг нь оролцуулаад) заасан үг, хос үсэг */
const wordsTo = (u) => HSG.filter((x) => x.u <= u).flatMap((x) => x.w);
const pairsTo = (u) => HSG.filter((x) => x.d && x.u <= u).map((x) => x.d);
const unitOfWord = (w) => HSG.find((x) => x.w.includes(w)).u;
const unitOfPair = (d) => HSG.find((x) => x.d === d);
const where = (u) => { const x = unitAt(u); return `${x.book.i ? `${x.book.name}, ` : ''}${x.n}-р хэсэг`; };
const tag = (c) => (c.length > 1 ? c : `${up(c)}${c}`); /* үсэг «Aa», хос үсэг «sh» */
const oneOf = (a) => shuffle(a)[0];
const before = (u) => HSG.filter((x) => x.u < u).map((x) => x.l || '').join('');
/* Алдсан, алгассан зүйл: үгийг алдсанд, үсгийг ойд тэмдэглэж, дараа давтуулна */
const missed = (x) => { if (WORDS[x]) { word(x, false); P.M[x] = (P.M[x] || 0) + 1; } else know(x, false); save(); };
const options = (right, pool, n) => shuffle([right, ...shuffle([...new Set(pool)].filter((x) => x !== right)).slice(0, n - 1)]);

/* Үсэгтэй танилцах */
const meet = (c) => (next) => {
  const d = L[c], k = d[2].indexOf(low(c));
  stage('Шинэ үсэг', card(`<div class="row mid"><div class="huge">${c}${low(c)}</div>${pic(d[2], 120)}</div>
   <p class="c">Нэр нь <b>«${d[0]}»</b>, авиа нь <b>«${d[1].split(',')[0]}»</b></p>
   <p class="c word">${d[2].slice(0, k)}<em>${d[2][k]}</em>${d[2].slice(k + 1)} <small>${d[3]}</small></p>
   <p class="note">${d[4]}</p><div class="row"><button class="soft" id="h1">Үсгийн нэр сонсох</button><button class="soft" id="h2">Үг сонсох</button></div><button class="go" id="n">Одоо бичье</button>`), back);
  $('h1').onclick = () => speak(c); $('h2').onclick = () => speak(d[2]); $('n').onclick = next; speak(c);
};

/* Бичих: хараад → сумны дагуу → цээжээр. Алдвал буцаж харуулна */
const reps = () => [['guide', 'guide', 'memory'], ['guide', 'guide', 'memory'], ['guide', 'memory']][P.C.lvl];
const write = (text, modes, title) => (next) => {
  /* Шалгалтад үсгийг хэзээ ч харуулахгүй */
  /* Хос үсэгт WORDS, L-ээс хайхгүй: авиа, жишээ үг нь PAIRS-д */
  const one = text.length === 1, [sound_, ex] = PAIRS[text] || [], single = one || !!ex, plan = [...modes], test = mode === 'exam', item = one ? up(text) : text, voice = ex || text; let i = 0, wrong = 0, slips = 0;
  const saved = part(), at = saved && Trace.resume(saved, modes); if (at) { plan.splice(0, plan.length, ...at.plan); i = at.n; wrong = at.wrong; }
  const stay = () => part({ plan: [...plan], n: i, wrong });
  stage(test ? 'Санаж бичье' : title || (one ? `${text === up(text) ? 'Том' : 'Жижиг'} ${text} бичье` : `«${text}» гэж бичье`), card(`<div class="dots" id="dots"></div><div class="cue" id="cue" hidden></div>
   <canvas id="pad" aria-label="${test ? '' : `${text} `}бичих талбар"></canvas><p class="say" id="ws" role="status"></p>
   <div class="row"><button class="soft" id="demo" ${test ? 'hidden' : ''}>Үзүүлээч</button><button class="soft" id="clr">Арилгах</button></div>`), back);
  const NAME = { guide: 'Сумны дагуу', memory: 'Цээжээр' };
  const dots = () => { $('dots').innerHTML = plan.map((m, j) => `<span class="${j < i ? 'on' : j === i ? 'now' : ''}">${NAME[m]}</span>`).join(''); };
  /* Цээжээр бичих даалгавар: юу бичихийг харуулна, бичиж эхлэхэд далдална */
  /* Хос үсгийн жишээ үг нь хариугаа агуулдаг: шалгалтад бичихгүй, бичиж эхлэхэд далдална. «th»-ийн авиаг шалгалтад мөн нууна */
  const about = (open) => ex ? `${pic(ex, 56)}<span>хос үсэг${test && sound_.includes(text) ? '' : ` <b>«${sound_}»</b>`}${open && !test ? `, ${ex}` : ''}</span>` : one ? `<span>${text === up(text) ? 'Том' : 'Жижиг'} <b>«${L[up(text)][0]}»</b> үсэг${test ? `, авиа нь <b>«${L[up(text)][1].split(',')[0]}»</b>` : ''}</span>` : `${pic(text, 56)}<span>${WORDS[text][1]}</span>`;
  const cue = (open) => { const e = $('cue'); e.hidden = plan[i] !== 'memory'; if (e.hidden) return; const old = !open && e.querySelector('.what'), wide = old ? old.getBoundingClientRect().width : 0; e.innerHTML = `<b class="what">${open && !test ? text : '?'}</b>${about(open)}<button class="soft" id="hear">Сонсох</button>`; if (wide) e.querySelector('.what').style.minWidth = `${wide}px`; $('hear').onclick = () => speak(voice); };
  const go = (demo) => { dots(); cue(true); guideBtn(test ? null : plan[i]); W.set(text, plan[i], demo); if (test) { say('ws')(wrong ? 'Дахиад нэг оролдоорой' : 'Цээжээрээ бичээрэй'); speak(voice); } else if (plan[i] === 'memory') { hint('memory'); speak(voice); } else if (demo) hint('demo', 'guide'); };
  const W = writer = Writer($('pad'), (t, c) => { say('ws')(t, c); if (t === 'Зөв!') $('skip').hidden = true; if (c === 'bad') { if (/^Зураасаас/.test(t)) hint('cont'); else if (/^Ногоон/.test(t)) hint('start'); } }, (ok, why) => {
    slips += W.errors(); if (!ok) flaw(); /* зураас бага зэрэг хазайсныг алдаанд тооцохгүй */
    if (single && plan[i] === 'memory') know(text, ok);
    if (ok) { i++; if (i >= plan.length) { score(item, true); if (single) { P.L[text] = 1; save(); } drop(); praise(); return next(); } stay(); $('skip').hidden = false; return go(false); }
    /* шалгалтад хоёр оролдоно: таних нь андуурч болно */
    if (test) { save(); if (++wrong === 1) { tell('oops', 'NAME'); return go(false); } score(item, false); drop(); return next(); }
    if (why === 'limit') { if (single) know(text, false); save(); drop(); return next(); }
    wrong++; save(); tell('oops', 'NAME', why === 'order' ? 'order' : 'again');
    /* цээжээр болоогүй: эхлээд дагаж бичээд, нэг удаа дахин оролдоно */
    if (wrong === 1) plan.splice(i, 0, 'guide'); else plan.splice(i, 1, 'guide');
    stay(); go(true);
  });
  $('demo').onclick = () => { cue(true); W.demo(); }; $('clr').onclick = () => { cue(true); W.clear(); };
  $('pad').addEventListener('pointerdown', () => { if (plan[i] === 'memory' && $('cue').querySelector('.what').textContent !== '?') cue(false); });
  lost = () => { if (single) know(text, false); else if (WORDS[text]) P.M[text] = (P.M[text] || 0) + 1; score(item, false); save(); };
  /* Намхан дэлгэцэд бичих талбарыг бүтэн харагдуулна */
  if ($('pad').getBoundingClientRect().bottom > innerHeight && innerHeight < 500) $('pad').scrollIntoView({ block: 'center' });
  document.fonts.load('100px Andika').catch(() => {}).then(() => { if (writer === W) go(plan[i] !== 'memory'); });
};

/* Олон үсэг дундаас олох */
const find = (c, u) => (next) => {
  const near = [...(ALIKE[low(c)] || '')], more = [...low(before(u) + UNITS[u].l)].filter((x) => x !== low(c)), all = 'abcdefghjkmnopqrstuvwxyz';
  const other = [...new Set([...near, ...shuffle(more), ...shuffle([...all])])].filter((x) => x !== low(c)).slice(0, 5);
  const tiles = shuffle([c, low(c), low(c), c, ...other]); let left = 4, slip = 0; const bs = () => [...$('body').querySelectorAll('.find button')];
  said.delete('find'); /* үсэг олох бүрд заавраа дахин хэлнэ */
  stage('Үсгээ олоорой', card(`<p class="c">Бүх <b class="big2">${c}</b> ба <b class="big2">${low(c)}</b> үсгийг олоорой. Нийт 4 бий.</p><div class="find">${tiles.map((t) => `<button>${t}</button>`).join('')}</div><p class="say" id="s" role="status"></p><button class="go" id="n" hidden>Дараах</button>`), back);
  const S = say('s'); speak(c); /* зааврын араас залгана (add) */
  [...$('body').querySelectorAll('.find button')].forEach((b, i) => (b.onclick = () => {
    if (up(tiles[i]) === c) { b.className = 'yes'; b.disabled = true; left--; if (left) S(`Зөв! ${left} үлдлээ`, 'good'); else { S('Бүгдийг оллоо!', 'good'); ready(); speak(c); } }
    else if (flaw(), ++slip >= tries()) { bs().forEach((x, j) => { x.disabled = true; x.className = up(tiles[j]) === c ? 'yes' : ''; }); b.className = 'no'; missed(c); S('Зөв нь ногоон болсон. Дараа дахин давтана', 'bad'); ready(); tell('wrong'); }
    else { b.className = 'no'; setTimeout(() => { if (!b.disabled) b.className = ''; }, 700); S(`Энэ бол ${tiles[i]}. ${leftTry(slip)}`, 'bad'); speak(tiles[i]); }
  }));
  lost = () => missed(c); $('n').onclick = next;
};

/* Нэг асуулт, дөрвөн хариулт */
const ask = (title, head, right, opts, o) => (next) => {
  stage(title, card(`${head}<div class="opts ${o.wide ? 'pics' : ''}">${opts.map((x) => `<button>${o.draw ? o.draw(x) : x}</button>`).join('')}</div><p class="say" id="s" role="status"></p><button class="go" id="n" hidden>Дараах</button>`), back);
  const bs = [...$('body').querySelectorAll('.opts button')]; if (o.start) o.start();
  bs.forEach((b, i) => (b.onclick = () => {
    const ok = opts[i] === right; bs.forEach((x, j) => { x.disabled = true; if (opts[j] === right) x.classList.add('yes'); else if (j === i) x.classList.add('no'); });
    say('s')((ok ? 'Зөв! ' : 'Арай биш. Зөв нь ногоон. ') + (o.why || ''), ok ? 'good' : 'bad'); if (ok) praise(); else { flaw(); tell('wrong'); } if (o.x) score(o.x, ok); if (o.end) o.end(ok); ready(); $('n').focus({ preventScroll: true });
  }));
  lost = () => { if (o.x) { score(o.x, false); missed(o.x); } }; $('n').onclick = next;
};
/* Том, жижиг хос */
const pair = (c, u) => { const big = Math.random() < .5, r = big ? low(c) : c, pool = [...(ALIKE[low(c)] || ''), ...low(before(u) + UNITS[u].l)].map((x) => (big ? x : up(x)));
  return ask('Хосыг нь олоорой', `<p class="c">Энэ үсгийн ${big ? 'жижиг' : 'том'} нь аль вэ?</p><div class="huge c">${big ? c : low(c)}</div>`, r, options(r, pool, 4), { x: c, end: (ok) => { know(c, ok); save(); } }); };
/* Сонсоод эсвэл нэрээр нь таних */
const hear = (c, u) => { const pool = [...(before(u) + UNITS[u].l), ...up(ALIKE[low(c)] || '')], mix = (x) => `${x}${low(x)}`;
  return ask('Аль үсэг вэ?', `<p class="c">Нэр нь <b>«${L[c][0]}»</b>, авиа нь <b>«${L[c][1].split(',')[0]}»</b></p><button class="soft" id="h">Сонсох</button>`, c, options(c, pool, 4), { x: c, draw: mix, start: () => { $('h').onclick = () => speak(c); speak(c); }, end: (ok) => { know(c, ok); save(); } }); };
/* Авиагаар нь нийлүүлж унших, дараа нь зургийг нь сонгох */
const read = (w, u) => (next) => {
  const parts = WORDS[w][2].split(' ').map((x) => x.split(':')), pool = wordsTo(u).concat(['sun', 'pig', 'ball', 'fox', 'bus']);
  let seen = 0;
  const snd = parts.map((x, i) => `audio/sound-${soundOf(w, i)}`); snd.forEach((k) => clip(k).catch(() => {})); /* дармагц шууд сонсогдохоор урьдчилан татна */
  stage('Үг уншъя', card(`<p class="c">Үсэг бүр дээр дарж авиаг нь сонсоод, нийлүүлж уншаарай.</p><div class="parts" style="--n:${parts.length}">${parts.map((x) => `<button><b>${x[0]}</b><span>?</span></button>`).join('')}</div><p class="say" id="s" role="status"></p><div id="q" class="grid" hidden></div>`), back);
  [...$('body').querySelectorAll('.parts button')].forEach((b, i) => (b.onclick = () => {
    const s = b.querySelector('span'); if (s.textContent === '?') seen++; s.textContent = parts[i][1]; b.className = 'yes';
    quiet(); add([{ k: snd[i] }]); /* өмнөхийг таслана; роботын хоолойгоор орлохгүй тул t алга */
    if (seen === parts.length && $('q').hidden) {
      const o = options(w, pool.filter((x) => x !== w), 3); $('q').hidden = false; guideBtn('read2'); toldAt = performance.now(); hint('read2'); /* сүүлийн авиаг таслахгүй, араас нь залгана */
      $('q').innerHTML = `<p class="c"><b>Энэ ямар үг вэ? Зургийг нь олоорой.</b></p><div class="opts pics">${o.map((x) => `<button>${pic(x, 84)}</button>`).join('')}</div><button class="go" id="n" hidden>Дараах</button>`;
      const bs = [...$('q').querySelectorAll('.opts button')];
      bs.forEach((x, j) => (x.onclick = () => { const ok = o[j] === w; bs.forEach((y, m) => { y.disabled = true; if (o[m] === w) y.classList.add('yes'); else if (m === j) y.classList.add('no'); });
        say('s')(`${ok ? 'Зөв! ' : 'Арай биш. Зөв нь ногоон. '}${w} [${WORDS[w][0]}] гэдэг нь «${WORDS[w][1]}».`, ok ? 'good' : 'bad'); if (!ok) { flaw(); P.M[w] = (P.M[w] || 0) + 1; save(); } speak(w); ready(); $('n').onclick = next; }));
      $('n').scrollIntoView?.({ block: 'nearest' });
    }
  }));
  lost = () => missed(w);
};
/* Үсгээр эвлүүлж цээжээр бичих. end(ok) — шууд зөв эсэх */
const spell = (w, end) => (next) => {
  const extra = shuffle([...'abdeghiklmnoprstu'].filter((c) => !w.includes(c))).slice(0, [0, 2, 4, 4][P.C.age]), tiles = shuffle([...w, ...extra]), none = Array(w.length).fill(-1); let f = none;
  let mark = false, ok = false, erred = false, slips = 0;
  stage('Цээжээр бичье', card(`<div class="c">${pic(w, 130)}</div><p class="c word">${WORDS[w][1]}</p><div class="slots" id="slots"></div><p class="say" id="s" role="status">Үсгүүдийг дарааллаар нь дараарай</p><div class="tiles" id="tiles"></div><div class="row"><button class="soft" id="h">Сонсох</button><button class="go" id="n" hidden>Дараах</button></div>`), back);
  const paint = () => {
    $('slots').innerHTML = f.map((t, i) => `<button class="${mark ? (tiles[t] === w[i] ? 'yes' : 'no') : ''}" aria-label="${t < 0 ? 'хоосон' : tiles[t]}">${t < 0 ? '' : tiles[t]}</button>`).join('');
    $('tiles').innerHTML = tiles.map((c, i) => `<button ${f.includes(i) || ok ? 'disabled' : ''}>${c}</button>`).join('');
    [...$('slots').children].forEach((b, i) => (b.onclick = () => { if (!ok && f[i] >= 0) { f[i] = -1; mark = false; paint(); } }));
    [...$('tiles').children].forEach((b, i) => (b.onclick = () => { const k = f.indexOf(-1); if (k < 0 || ok) return; f[k] = i; mark = false; if (!f.includes(-1)) judge(); paint(); }));
  };
  const judge = () => {
    mark = true;
    if (f.every((t, i) => tiles[t] === w[i])) { ok = true; say('s')(erred ? 'Одоо зөв боллоо!' : 'Зөв! Сайн байна!', 'good'); if (!erred) { P.W[w] = 1; if (P.M[w]) P.M[w]--; } score(w, !erred); word(w, !erred); save(); speak(w); ready(); if (end) end(!erred); }
    else { flaw(); if (!erred) { erred = true; score(w, false); P.M[w] = (P.M[w] || 0) + 1; save(); }
      /* хязгаар: зөв хариуг нь тавьж харуулаад цааш */
      if (++slips >= tries()) { const used = new Set(); f = [...w].map((c) => { const j = tiles.findIndex((x, n) => x === c && !used.has(n)); used.add(j); return j; }); ok = true; word(w, false); save(); say('s')(`Зөв нь: ${w}. Дараа дахин давтана`, 'bad'); speak(w); ready(); if (end) end(false); }
      else say('s')(`Улаан үсгээ дарж буцаагаад дахин сонгоорой. ${leftTry(slips)}`, 'bad'); }
  };
  $('h').onclick = () => speak(w); lost = () => { if (!erred) { score(w, false); missed(w); } else { word(w, false); save(); } if (end) end(false); }; $('n').onclick = next; paint();
};
/* Шинэ үгийн утга, дуудлагыг эхлээд таниулна */
const intro = (ws) => (next) => {
  const seen = new Set();
  stage('Шинэ үгс', card(`<p class="c">Зураг бүр дээр дарж сонсоод, чангаар давтаж хэлээрэй.</p><div class="study">${ws.map((w) => `<button>${pic(w, 96)}<b>${w}</b><i>[${WORDS[w][0]}]</i><br>${WORDS[w][1]}</button>`).join('')}</div><button class="go" id="n" hidden>Дараах</button>`), back);
  [...$('body').querySelectorAll('.study button')].forEach((b, i) => (b.onclick = () => { speak(ws[i]); b.className = 'yes'; seen.add(i); if (seen.size === ws.length) ready(); }));
  $('n').onclick = next;
};
const others = (w, pool, n) => shuffle([w, ...shuffle([...new Set([...pool, 'sun', 'pig', 'ball', 'fox', 'bus'])].filter((x) => x !== w)).slice(0, n - 1)]);
const drill = (w) => (ok) => { word(w, ok); if (!ok) P.M[w] = (P.M[w] || 0) + 1; save(); speak(w); };
const told = (w) => `${w} [${WORDS[w][0]}] гэдэг нь «${WORDS[w][1]}».`;
/* Сонсоод зургийг нь олох (бичгээр нь зөвхөн дуудлага) */
const listen = (w, pool) => ask('Сонсоод олоорой', `<p class="c">Аль зураг вэ?</p><div class="huge c" style="font-size:44px">[${WORDS[w][0]}]</div><button class="soft" id="h">Дахин сонсох</button>`, w, others(w, pool, 3), { x: w, wide: true, draw: (x) => pic(x, 84), why: told(w), start: () => { $('h').onclick = () => speak(w); speak(w); }, end: drill(w) });
/* Бичсэн үгийг уншаад зургийг нь олох: хариулахаас өмнө дуу, дуудлагагүй */
const pick = (w) => { const pool = wordsTo(unitOfWord(w));
  return ask('Энэ ямар үг вэ?', `<div class="huge c">${w}</div>`, w, others(w, pool, 3), { x: w, wide: true, draw: (x) => pic(x, 84), why: told(w), end: drill(w) }); };
/* Дутуу үсгийг олох */
const gap = (w) => {
  const i = Math.floor(Math.random() * w.length), c = w[i], near = [...(ALIKE[c] || ''), ...'aeioumst'].filter((x) => x !== c && !WORDS[w.slice(0, i) + x + w.slice(i + 1)]);
  return ask('Дутуу үсэг', `<div class="c">${pic(w, 110)}</div><div class="huge c">${w.slice(0, i)}<em>_</em>${w.slice(i + 1)}</div>`, c, options(c, near, 4), { x: w, why: told(w), end: drill(w) });
};
/* Зураг, үгийг холбох */
const match = (ws) => (next) => {
  const a = shuffle(ws), b = shuffle(ws); let got = null, left = ws.length, slip = 0;
  stage('Хосыг нь холбоорой', card(`<p class="c">Зураг дээр дараад, дараа нь үгийг нь дараарай.</p><div class="match"><div>${a.map((w) => `<button>${pic(w, 72)}</button>`).join('')}</div><div>${b.map((w) => `<button>${w}</button>`).join('')}</div></div><p class="say" id="s" role="status"></p><button class="go" id="n" hidden>Дараах</button>`), back);
  const [A, B] = [...$('body').querySelectorAll('.match > div')].map((x) => [...x.children]);
  A.forEach((x, i) => (x.onclick = () => { A.forEach((y) => y.classList.remove('pick')); x.classList.add('pick'); got = i; speak(a[i]); }));
  B.forEach((x, i) => (x.onclick = () => {
    if (got === null) return say('s')('Эхлээд зураг дээр дараарай');
    if (a[got] === b[i]) { for (const y of [x, A[got]]) { y.classList.remove('pick'); y.classList.add('yes'); y.disabled = true; } got = null; left--; say('s')(left ? told(b[i]) : 'Бүгдийг холболоо!', 'good'); if (!left) ready(); }
    else if (flaw(), ++slip >= tries()) { for (const y of [...A, ...B]) { y.disabled = true; y.classList.remove('pick'); } A.forEach((y, j) => { y.classList.add('yes'); y.parentNode.append(y); B[b.indexOf(a[j])].parentNode.append(B[b.indexOf(a[j])]); B[b.indexOf(a[j])].classList.add('yes'); }); missed(a[got]); say('s')('Хосуудыг зэрэгцүүлж харууллаа. Дараа дахин давтана', 'bad'); ready(); }
    else { x.classList.add('no'); setTimeout(() => x.classList.remove('no'), 700); say('s')(`Энэ бол ${b[i]}. ${leftTry(slip)}`, 'bad'); }
  }));
  $('n').onclick = next;
};
/* Өгүүлбэрийг уншиж ойлгох */
const grasp = ([en, mn, w, no]) => ask('Өгүүлбэр уншъя', `<p class="c">Өгүүлбэрийг уншаад, тохирох зургийг нь олоорой.</p><p class="c word"><b>${en}</b></p><button class="soft" id="h">Сонсох</button>`, w, shuffle([w, ...no.split(' ')]), { x: w, wide: true, draw: (x) => pic(x, 84), why: `«${mn}»`, start: () => { $('h').onclick = () => speak(en); }, end: () => speak(en) });
/* Өгүүлбэр эвлүүлэх */
const sentence = ([en, mn]) => (next) => {
  const ws = en.split(' '), t = shuffle(ws.map((x, i) => i)); let got = [], slip = 0;
  stage('Өгүүлбэр бичье', card(`<p class="c word">${mn}</p><div class="line" id="ln"></div><p class="say" id="s" role="status">Үгсийг дарааллаар нь дараарай</p><div class="tiles wide" id="tiles"></div><div class="row"><button class="soft" id="h">Сонсох</button><button class="go" id="n" hidden>Дараах</button></div>`), back);
  const paint = () => {
    $('ln').textContent = got.map((i) => ws[i]).join(' ') || '…';
    $('tiles').innerHTML = t.map((i) => `<button ${got.includes(i) ? 'disabled' : ''}>${ws[i]}</button>`).join('');
    [...$('tiles').children].forEach((b, k) => (b.onclick = () => {
      if (ws[t[k]] !== ws[got.length]) flaw();
      if (ws[t[k]] !== ws[got.length] && ++slip >= tries()) { got = ws.map((x, i) => i); say('s')('Зөв өгүүлбэр нь энэ. Чангаар уншаарай', 'bad'); speak(en); ready(); return paint(); }
      if (ws[t[k]] !== ws[got.length]) { say('s')(`${got.length ? 'Энэ үг арай биш.' : 'Өгүүлбэр том үсгээр эхэлнэ.'} ${leftTry(slip)}`, 'bad'); return; }
      got.push(t[k]); if (got.length === ws.length) { say('s')('Зөв! Одоо чангаар уншаарай', 'good'); speak(en); ready(); } else say('s')('Сайн!', 'good'); paint();
    }));
  };
  $('h').onclick = () => speak(en); $('n').onclick = next; paint();
};
/* Кирилл үсэгтэй андуурах эсэх */
const trap = ([w, c, yes, no, mn], end) => { const k = w.indexOf(c); return ask('Андуурдаг үсэг', `<p class="c">Үүнийг яаж унших вэ?</p><div class="huge c">${w.slice(0, k)}<em>${c}</em>${w.slice(k + 1)}</div>`, yes, shuffle([yes, no]), { why: `${WHY[c]} ${w} гэдэг нь «${mn}».`, end: (ok) => { speak(w); if (end) end(ok); } }); };

/* ── Хос үсгийн алхмууд (Бүлэг 2) ── */
const lit = (w, d, as = d) => { const k = w.indexOf(d); return `${w.slice(0, k)}<em>${as}</em>${w.slice(k + d.length)}`; };
const duo = (d) => (next) => {
  const [s, w, note] = PAIRS[d];
  stage('Хос үсэг', card(`<div class="row mid"><div class="huge">${d}</div>${pic(w, 120)}</div><p class="c">Хоёр үсэг, нэг авиа: <b>«${s}»</b></p>
   <p class="c word">${lit(w, d)} <small>${WORDS[w][1]}</small></p><p class="note">${note}</p><button class="soft" id="h">Үг сонсох</button><button class="go" id="n">Одоо бичье</button>`), back);
  $('h').onclick = () => speak(w); $('n').onclick = next; speak(w);
};
/* 6 үгээс хос үсэгтэй 3-ыг нь олох */
const spot = (d, u) => (next) => {
  const pool = [...new Set(wordsTo(u))], tiles = shuffle([...shuffle(pool.filter((w) => w.includes(d))).slice(0, 3), ...shuffle(pool.filter((w) => !w.includes(d))).slice(0, 3)]);
  let left = tiles.filter((w) => w.includes(d)).length, slip = 0;
  stage('Хос үсгээ олоорой', card(`<p class="c"><b class="big2">${d}</b> орсон ${left} үгийг олоорой.</p><div class="opts">${tiles.map((w) => `<button>${w}</button>`).join('')}</div><p class="say" id="s" role="status"></p><button class="go" id="n" hidden>Дараах</button>`), back);
  const S = say('s');
  [...$('body').querySelectorAll('.opts button')].forEach((b, i) => (b.onclick = () => {
    const w = tiles[i];
    if (w.includes(d)) { b.className = 'yes'; b.disabled = true; b.innerHTML = `<span class="word">${lit(w, d)}</span>`; speak(w); left--; if (left) S(`Зөв! ${left} үлдлээ`, 'good'); else { S('Бүгдийг оллоо!', 'good'); ready(); } }
    else if (flaw(), ++slip >= tries()) { [...$('body').querySelectorAll('.opts button')].forEach((x, j) => { x.disabled = true; x.className = tiles[j].includes(d) ? 'yes' : ''; }); b.className = 'no'; missed(d); S('Зөв нь ногоон болсон. Дараа дахин давтана', 'bad'); ready(); }
    else { b.className = 'no'; setTimeout(() => { if (!b.disabled) b.className = ''; }, 700); S(`${w} дотор ${d} алга. ${leftTry(slip)}`, 'bad'); }
  }));
  lost = () => missed(d);
  $('n').onclick = next;
};
/* Сонголт: заасан хос үсгээс эхэлж, дутвал бусдаас. Ижил авиатайг өгөхгүй */
const rivals = (d, u, fit) => {
  const ok = (x) => x !== d && PAIRS[x][0] !== PAIRS[d][0] && fit(x), near = shuffle(pairsTo(u).filter(ok));
  return shuffle([d, ...near, ...shuffle(Object.keys(PAIRS).filter((x) => ok(x) && !near.includes(x)))].slice(0, 4));
};
/* Үгийг сонсоод, бичлэгийг нь харахгүйгээр хос үсгийг нь олох */
const which = (w, u) => { const d = unitAt(u).d;
  return ask('Аль хос үсэг вэ?', `<div class="c">${pic(w, 130)}</div><button class="soft" id="h">Сонсох</button>`, d, rivals(d, u, (x) => !w.includes(x)), { x: d, why: told(w), start: () => { $('h').onclick = () => speak(w); speak(w); }, end: (ok) => { know(d, ok); save(); speak(w); } }); };
/* Дутуу хос үсэг: өөр үг үүсгэх сонголт өгөхгүй */
const hole = (w, d) => ask('Дутуу хос үсэг', `<div class="c">${pic(w, 110)}</div><div class="huge c">${lit(w, d, '__')}</div>`, d, rivals(d, unitOfPair(d).u, (x) => !WORDS[w.replace(d, x)]), { x: d, why: told(w), end: (ok) => { know(d, ok); save(); speak(w); } });

/* ── Хичээлийг угсрах ── */
/* Давтах үсэг: алдсан, удаан хараагүйгээс нь эхэлнэ */
const due = (pool, n) => [...pool].map((c) => { const k = P.K[low(c)] || { g: 0, b: 1, t: 0 }; return [c, (k.b + 1) / (k.g + 1) + (Date.now() - k.t) / 864e5 * .25 + Math.random() * .1]; }).sort((a, b) => b[1] - a[1]).slice(0, n).map((x) => x[0]);
/* Алхмыг [нэр, ...утга] хэлбэрээр хадгална: завсарлаад яг тэр газраасаа үргэлжилнэ */
/* Давтлага хичээлийн эхлэл: юуг давтахыг хэлнэ */
const plan = (xs) => (next) => {
  stage('Давтлага хичээл', card(`<div class="c">${pic('owl', 110)}</div><p class="c">Энэ удаа эдгээрийг бататгана:</p><p class="c word"><b>${xs.map((x) => (L[x] ? x + low(x) : x)).join(', ')}</b></p><p class="c">Эхлээд дахин үзээд, дараа нь дасгал хийж, төгсгөлд нь цээжээр шалгана.</p><button class="go" id="n">Эхэлье</button>`), back);
  $('n').onclick = next;
};
const STEP = { plan, meet, write, find, pair, hear, read, spell, gap, listen, intro, match, trap, grasp, sentence, pick, duo, spot, sound: which, blank: hole };
const D = Object.fromEntries(Object.keys(STEP).map((n) => [n, (...a) => [n, ...a]]));
const recall = (c) => D.write(Math.random() < .65 ? low(c) : c, ['memory'], 'Санаж бичье');
/* Сурчихсан үсгийг дахин эхнээс нь заахгүй, цээжээр шалгана */
const learn = (c, u) => P.L[c] && P.L[low(c)] ? [D.write(c, ['memory'], 'Санаж бичье'), D.write(low(c), ['memory'], 'Санаж бичье'), D.find(c, u)] : [D.meet(c), D.write(c, reps()), D.write(low(c), reps()), D.find(c, u)];
const two = ['guide', 'guide', 'memory'];
const unitOf = (c) => UNITS.findIndex((x) => x.l.includes(c));
/* Шалгалтад унасны дараах 3 давтлага хичээл (part 0–2): дахин үзэх, дасгал, цээжээр. Алдаа бүрээс шинээр үүснэ.
   cs үсэг, хос үсэг, ws үг; bad шалгалтад алдсан нь. Алдсан нь эхэнд, дахин заах нь зөвхөн алдсанд */
const REVIEW = ['Дахин үзье', 'Дасгал хийе', 'Цээжээр бичье'];
const again = (part, cs, ws, ss, bad, u) => {
  const pair2 = (c) => !!PAIRS[c], at = (c) => (pair2(c) ? unitOfPair(c).u : unitOf(c)), first = (xs) => [...xs].sort((a, b) => bad.includes(b) - bad.includes(a));
  const C = first(cs), W = first(shuffle(ws)).slice(0, 5), lostC = C.filter((c) => bad.includes(c)), lostW = W.filter((w) => bad.includes(w)), weak = lostW.length ? lostW : W.slice(0, 1);
  const mem = (c) => D.write(pair2(c) ? c : either(c), ['memory'], 'Санаж бичье');
  const teach = (c) => (pair2(c) ? [D.duo(c), D.write(c, two), D.spot(c, u)] : [D.meet(c), D.write(c, two), D.write(low(c), two), D.find(c, at(c))]);
  const drillC = (c) => (pair2(c) ? D.sound(oneOf(unitOfPair(c).w), at(c)) : D.hear(c, at(c)));
  if (part === 0) return [D.plan([...lostC, ...lostW].length ? [...lostC, ...lostW] : [...C, ...W]),
    ...C.flatMap((c) => (lostC.includes(c) ? teach(c) : [mem(c)])), D.intro(W.slice(0, 4)), ...weak.map((w) => D.read(w, u))];
  if (part === 1) return [...shuffle([...C.map(drillC), ...C.map((c) => (pair2(c) ? D.blank(oneOf(unitOfPair(c).w), c) : D.pair(c, at(c))))]),
    ...shuffle(W.slice(0, 4).flatMap((w) => [D.listen(w, wordsTo(u)), D.gap(w)])), ...(W.length > 2 ? [D.match(W.slice(0, 4))] : []), ...shuffle(ss).slice(0, 1).map((x) => D.grasp(x))];
  return [...shuffle([...C, ...lostC]).map(mem), ...W.map((w) => D.spell(w)), ...weak.map((w) => D.pick(w)), ...shuffle(ss).slice(0, 1).map((x) => D.sentence(x))];
};
const either = (c) => (Math.random() < .5 ? c : low(c));
const alternate = (ws) => ws.map((w, i) => (i % 2 ? D.pick(w) : D.spell(w)));
/* Өмнөх үгсээс: алдсан, хугацаа нь болсон. Үг бүрийг өөр төрлийн дасгалаар давтана */
const warmup = (old, all) => shuffle([...new Set([...old.filter((w) => P.M[w] > 0), ...dueWords(4)])]).slice(0, 2).map((w, i) => (i % 2 ? D.gap(w) : D.listen(w, all)));
/* Бүлгийн шалгалт: бүх хэсгээс 5 үсэг эсвэл хос үсэг (хэцүүг нь түлхүү), 5 үг (алдсанаас эхэлнэ), 2 өгүүлбэр */
const final = (b, p) => {
  const own = HSG.filter((x) => x.book === b);
  if (p > 3) {
    /* Алдсан дээр нь хэцүү байгаа үсэг, үгээр нөхнө */
    const miss = P.E[b.final]?.w || [], fillUp = (xs, more, n) => [...new Set([...xs, ...more])].slice(0, Math.max(n, xs.length));
    const cs = fillUp(miss.filter((c) => !WORDS[c]), due(own[0].d ? own.map((x) => x.d) : own.map((x) => x.l).join(''), 4), 4);
    const ws = fillUp(miss.filter((w) => WORDS[w]), shuffle([...new Set(own.flatMap((x) => x.w))]).sort((a, c) => (P.M[c] || 0) - (P.M[a] || 0)), 4);
    return again(p - 4, cs, ws, own.flatMap((x) => x.s), miss, b.final - 1);
  }
  let head;
  if (own[0].d) {
    const xs = due(own.map((x) => x.d), 5).map((d, i) => { const x = unitOfPair(d), w = oneOf(x.w); return i % 3 === 0 ? D.write(d, ['memory']) : i % 3 === 1 ? D.sound(w, x.u) : D.blank(w, d); });
    head = [...shuffle(xs.filter((s) => s[0] === 'write')), ...shuffle(xs.filter((s) => s[0] !== 'write'))]; /* бичихийг эхэнд: сонголтоос харж хуулахгүй */
  } else head = shuffle(due(own.map((x) => x.l).join(''), 5).map((c, i) => (i % 2 ? (i === 1 ? D.hear : D.pair)(c, unitOf(c)) : D.write(either(c), ['memory']))));
  const words = alternate(shuffle([...new Set(own.flatMap((x) => x.w))]).sort((a, c) => (P.M[c] > 0) - (P.M[a] > 0)).slice(0, 5));
  return [...head, ...shuffle([...words, ...shuffle(own.flatMap((x) => x.s)).slice(0, 2).map((x) => D.grasp(x))])];
};
/* Хос үсгийн хэсэг */
const digraph = (u, p) => {
  const { d, w: W, s: S } = unitAt(u), old = wordsTo(u - 1), all = wordsTo(u), mix = () => D.match([...shuffle(W).slice(0, 2), ...shuffle(old).slice(0, 2)]);
  if (p === 3) {
    const [a, b] = shuffle(W);
    return [D.write(d, ['memory']), ...shuffle([D.sound(a, u), D.blank(b, d)]), ...shuffle([...alternate(shuffle(W)), ...shuffle(S).slice(0, 1).map((x) => D.grasp(x))])];
  }
  if (p > 3) return again(p - 4, [d], W, S, P.E[u]?.w || [], u);
  const warm = warmup(old, all);
  if (p === 0) {
    const prev = due(pairsTo(u - 1), 1);
    return [...due(before(u), 2 - prev.length).map(recall), ...prev.map((x) => D.write(x, ['memory'], 'Санаж бичье')), ...warm,
      D.duo(d), D.write(d, reps()), D.spot(d, u), D.intro(W), ...shuffle(W).slice(0, 2).map((w) => D.listen(w, all)), D.sound(oneOf(W), u)];
  }
  if (p === 1) return [D.write(d, ['memory']), ...shuffle(W).slice(0, 2).map((w) => D.sound(w, u)), ...shuffle(W).map((w) => D.read(w, u)), ...shuffle(W).slice(0, 2).map((w) => D.blank(w, d)), D.listen(oneOf(W), all), mix()];
  return [...warm, ...shuffle(W).sort((a, b) => a.length - b.length).slice(0, 2).map((w) => D.write(w, ['guide', 'memory'])), ...shuffle(W).map((w) => D.spell(w)), D.blank(oneOf(W), d), mix(), ...S.map((x) => D.grasp(x)), ...S.map((x) => D.sentence(x))];
};
const build = (u, p) => {
  const b = bookAt(u);
  if (u === b.final) return final(b, p);
  if (unitAt(u).d) return digraph(u, p);
  const X = [...unitAt(u).l], old = before(u), { w: W, s: S } = unitAt(u), oldW = wordsTo(u - 1), all = [...oldW, ...W];
  if (p === 3) {
    const letters = X.flatMap((c, i) => [D.write(either(c), ['memory']), i % 2 ? D.pair(c, u) : D.hear(c, u)]);
    const words = W.length <= 2 ? W.flatMap((w) => [D.pick(w), D.spell(w)]) : shuffle(W).slice(0, 4).map((w, i) => (i % 2 ? D.pick(w) : D.spell(w)));
    return [...shuffle(letters), ...shuffle([...words, ...shuffle(S).slice(0, 1).map((x) => D.grasp(x))])];
  }
  if (p > 3) return again(p - 4, X, W, S, P.E[u]?.w || [], u);
  /* Эхлэл: үсэг санаж бичих, хугацаа нь болсон үг */
  const warm = warmup(oldW, all);
  if (p === 0) return [...due(old, 2).map(recall), ...warm, ...X.slice(0, 2).flatMap((c) => learn(c, u)), ...shuffle(X.slice(0, 2)).map((c) => D.pair(c, u)), ...due(old, 1).map((c) => D.hear(c, u)), ...(oldW.length > 2 ? [D.match(shuffle(oldW).slice(0, 4))] : [])];
  if (p === 1) return [...X.slice(0, 2).map(recall), ...X.slice(2).flatMap((c) => learn(c, u)), ...shuffle(X).map((c) => D.hear(c, u)), D.intro(W), ...shuffle(W).map((w) => D.read(w, u)), ...shuffle(W).slice(0, 2).map((w) => D.listen(w, all)), ...warm.slice(0, 1)];
  const X2 = shuffle(W).sort((a, b) => (a.length > 4) - (b.length > 4)), /* урт үг утсан дээр жижиг болдог тул богиныг нь бичнэ */ traps = shuffle(T.filter((t) => X.includes(up(t[1])))).slice(0, 2);
  return [...due(old + X.join(''), 2).map(recall), ...warm, D.write(X2[0], ['guide', 'memory']), ...X2.slice(1, 2).map((w) => D.write(w, ['guide', 'memory'])), ...shuffle(W).map((w) => D.spell(w)), ...shuffle(W).slice(0, 2).map((w) => D.gap(w)), ...traps.map((t) => D.trap(t)),
    ...(all.length > 2 ? [D.match([...W, ...shuffle(oldW)].slice(0, 4))] : []), ...S.map((x) => D.grasp(x)), ...shuffle(S).slice(0, 1).map((x) => D.sentence(x))];
};
const nextLesson = () => nextStep(P);
const number = (u, p) => HSG.indexOf(unitAt(u)) * 3 + p + 1;
const title = (u, p) => (p < 3 ? `Хичээл ${number(u, p)}` : `${u === bookAt(u).final ? bookAt(u).of : `${unitAt(u).n}-р хэсгийн`} ${p === 3 ? 'шалгалт' : `давтлага ${p - 3}`}`);
const onward = (n) => (n[1] === 3 ? `${n[0] === bookAt(n[0]).final ? 'Бүлгийн' : 'Жижиг'} шалгалт өгөх` : n[1] > 3 ? `Давтлага ${n[1] - 3} эхлэх` : 'Дараагийн хичээл');
/* start-N, done-N бичлэг зөвхөн эхний 27 хичээлд бий */
const VOICED = 27;
const resumable = (k) => P.I && P.I.k === k && (P.I.i > 0 || P.I.r?.length > 0 || P.I.p) && P.I.i < P.I.s?.length && P.I.s.every((x) => STEP[x[0]]);
const runLesson = (u, p) => {
  if (p === 3 && redo(P, u)) p = atReview(P, u); /* давтлагаа дуусгаж байж шалгалтаа өгнө */
  const k = `${u}-${p}`, fresh = !resumable(k);
  noClock(); mode = p === 3 ? 'exam' : p > 3 ? 'review' : '';
  if (fresh) { P.I = { k, i: 0, x: 0, s: build(u, p), b: Object.fromEntries(Object.keys(P.K).map((c) => [c, P.K[c].b])), m: { ...P.M } }; save(); }
  const { s: steps, b: B0, m: M0 } = P.I, res = P.I.r || []; let i = P.I.i, x = P.I.x || 0; said = new Set(); /* x: алгассан алхам */
  /* Шалгалт: нийт хугацаа, алдах эрх */
  const total = steps.length, wrongs = () => res.filter((x) => x && !x[1]).length; let left = P.I.left > 0 ? P.I.left : Math.round(examTime(total - i, P.C.age));
  const meter = () => { const t = Math.ceil(left), n = Math.max(0, spare(total) - wrongs()); $('etime').textContent = `Цаг: ${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; $('etime').className = t <= 60 ? 'low' : ''; $('eleft').textContent = n ? `Алдах эрх: ${n}` : 'Дахиад алдвал дуусна'; $('eleft').className = n ? '' : 'low'; };
  const tick = () => {
    let at = performance.now(), n = 0; noClock(); $('exam').hidden = false; meter();
    clock = setInterval(() => {
      const now = performance.now(), d = (now - at) / 1000; at = now; if (document.hidden) return;
      left -= Math.min(d, 2); if (P.I?.k === k) { P.I.left = Math.max(1, Math.ceil(left)); if (++n % 5 === 0) put(); } meter();
      if (left <= 0) { quiet(); end('time'); }
    }, 1000);
  };
  /* Алхам бүрийн эхний хариу л тоологдоно: дахин хийхэд өөрчлөгдөхгүй */
  score = (x, ok) => { if (mode !== 'exam' || res[i]) return; res[i] = [x, ok]; if (P.I?.k === k) P.I.r = res; meter(); save(); };
  const at = () => ({ lesson: k, step: steps[i]?.[0], n: i, total: steps.length });
  usage(fresh ? 'start' : 'resume', at());
  back = () => { if (P.I?.k === k) usage('quit', at()); show('home'); };
  let err = P.I.err; flaw = () => { if (!err && P.I?.k === k) { err = P.I.err = 1; save(); } };
  part = (v) => {
    if (mode === 'exam' || P.I?.k !== k) return null;
    if (!v) return P.I.p?.i === i ? P.I.p : null;
    P.I.p = { i, ...v }; save();
  };
  if (p === 3 && fresh) { quiet(); tell('exam'); }
  const go = () => { bar(steps.length, i); if (i >= steps.length) return end(); if (p === 3 && wrongs() > spare(total)) return end('limit'); const keep = back; const [n, ...a] = steps[i]; step(STEP[n](...a), (skip) => { if (skip) usage('skip', at()); i++; if (skip) x++; if (P.I?.k === k) { P.I.i = i; P.I.x = x; delete P.I.p; } if ((i - x) * 2 >= steps.length) P.D[today()] = 1; save(); go(); }); back = keep; };
  const end = (why) => {
    noClock(); bar(0); const skim = skimmed(x, i); if (!skim) P.D[today()] = 1; P.I = null; /* хугацаанаас өмнө дууссан шалгалтад хүрсэн алхмаар (i) */
    if (p === 3) return marked(u, res, steps.length, why);
    usage(skim ? 'skim' : 'done', { lesson: k, n: x, total: steps.length }); /* n: алгассан алхам */
    if (skim) {
      save(); mode = '';
      stage('Дахиад нэг үзье', card(`<div class="c">${pic('owl', 110)}</div><h2 class="c">Ихэнхийг нь алгаслаа</h2><p class="c">Энэ хичээл дуусаагүй байна. Дахиад нэг оролдоорой.</p><button class="go" id="b">Дахин эхлэх</button><button class="soft" id="a">Нүүр хуудас</button>`));
      quiet(); tell('again'); $('b').onclick = () => runLesson(u, p); $('a').onclick = () => show('home'); return;
    }
    if (p > 3) return reviewed(u, p - 4);
    P.Q[k] ||= 1; save();
    const weak = Object.keys(P.K).filter((c) => P.K[c].b > (B0[c] || 0)).map(tag), bad = Object.keys(P.M).filter((w) => P.M[w] > (M0[w] || 0)), n = nextLesson();
    stage('Хичээл дууслаа', card(`<div class="c">${pic('lion', 130)}</div><h2 class="c">Хичээл ${number(u, p)} дууслаа!</h2>${stars()}
      ${weak.length || bad.length ? `<p class="c">Дараа дахин давтах: <b>${[...weak, ...bad].join(', ')}</b></p>` : x || err ? '<p class="c">Хичээлээ дуусгалаа. Алдсан, алгассанаа дахин хийвэл сайн тогтоно.</p>' : '<p class="c">Бүгдийг нь зөв хийлээ. Маш сайн!</p>'}
      <button class="go" id="a">Нүүр хуудас</button>${n ? `<button class="soft" id="b">${onward(n)}</button>` : ''}<p class="c">Өнөөдөр энд зогсоод, маргааш үргэлжлүүлбэл илүү сайн тогтоно.</p>`));
    quiet(); if (number(u, p) <= VOICED) tell(`done-${number(u, p)}`, 'NAME'); else tell('finish', 'NAME');
    $('a').onclick = () => show('home'); if (n) $('b').onclick = () => runLesson(...n);
  };
  if (p !== 3) return go();
  if (!fresh) { tick(); return go(); }
  const min = left / 60, n = spare(total);
  stage(title(u, p), card(`<div class="c">${pic('owl', 110)}</div><p class="c word"><b>${total}</b> асуулт, <b>${Math.floor(min)}${min % 1 ? ` минут ${left % 60} секунд` : ' минут'}</b></p><p class="c">${n} хүртэл алдаж болно. Түүнээс олон алдвал шалгалт дуусна. Алгасвал алдсанд тооцно.</p><button class="go" id="n">Эхлэх</button>`), back);
  $('n').onclick = () => { tick(); go(); };
};
/* Шалгалтын дүн. Давсан шалгалтыг дахин өгөөд унавал давсан хэвээр */
const marked = (u, res, total, why) => {
  const done = res.filter(Boolean), right = done.filter((x) => x[1]).length, miss = [...new Set(done.filter((x) => !x[1]).map((x) => x[0]))];
  const ok = right >= need(total), was = passed(P, u), b = bookAt(u), whole = u === b.final, then = BOOKS[b.i + 1];
  if (ok) P.E[u] = { s: 1, t: Date.now(), w: [] }; else if (!was) P.E[u] = { s: -1, t: Date.now(), w: miss, d: 0 };
  save(); mode = ''; usage('exam', { lesson: `${u}-3`, n: right, total });
  const n = nextLesson(), home = '<button class="soft" id="a">Нүүр хуудас</button>', sum = `Зөв: ${right} / ${total}`;
  /* Давсан үед: дараагийн бүлэг нээгдсэн, бүлгийн шалгалт үлдсэн, эсвэл хэсэг нээгдсэн гэдгийг хэлнэ */
  const opens = whole && !was && !!then && !!n && bookAt(n[0]) === then;
  const what = whole ? (opens ? `${then.name} нээгдлээ.` : '') : n?.[0] === b.final ? `Одоо ${b.of} шалгалт үлдлээ.` : u < b.final - 1 ? `${unitAt(u).n + 1}-р хэсэг нээлттэй боллоо.` : '';
  stage('Шалгалт', card(ok ? `<div class="c">${pic('lion', 130)}</div><h2 class="c">${whole ? b.won : 'Шалгалтаа давлаа!'}</h2><p class="c">${sum}</p>${stars()}${what ? `<p class="c">${what}</p>` : ''}<button class="go" id="a">Нүүр хуудас</button>${n ? `<button class="soft" id="b">${opens ? `${then.name}-ыг эхлэх` : n[1] < 3 ? 'Дараагийн хичээл' : onward(n)}</button>` : ''}`
    : `<div class="c">${pic('owl', 110)}</div><h2 class="c">${why === 'time' ? 'Цаг дууслаа' : why === 'limit' ? 'Жаахан давтаад дахин үзье' : sum}</h2>${why ? `<p class="c">${sum}</p>` : ''}${miss.length ? `<p class="c">Давтах зүйл: <b>${miss.map((x) => (L[x] ? x + low(x) : x)).join(', ')}</b></p>` : ''}${was ? '' : '<p class="c">3 давтлага хичээл нээгдлээ. Бүгдийг дуусгавал шалгалтаа дахин өгнө.</p><button class="go" id="b">Давтлага 1 эхлэх</button>'}${home}`));
  quiet(); /* 'pass' бичлэг «дараагийн хичээл нээгдлээ» гэдэг тул бүлгийн сүүлийн хэсэгт 'good' */
  if (!ok) { if (!was) tell('fail', 'NAME'); }
  else if (!whole) tell(u === b.final - 1 ? 'good' : 'pass', 'NAME');
  else if (!then) tell('alldone');
  else if (opens) tell('chapter', 'NAME');
  else tell('good', 'NAME');
  $('a').onclick = () => show('home'); if ($('b')) $('b').onclick = () => runLesson(...(ok ? n : [u, 4]));
};
const reviewed = (u, i) => {
  if (redo(P, u)) P.E[u] = afterReview(P.E[u], i, Date.now());
  save(); mode = '';
  const more = redo(P, u), n = more ? atReview(P, u) : 3;
  stage('Давтлага дууслаа', card(`<div class="c">${pic('lion', 130)}</div><h2 class="c">Давтлага ${i + 1} дууслаа!</h2>${stars()}<p class="c">${more ? `Шалгалт нээгдэхэд ${REVIEWS - P.E[u].d} давтлага үлдлээ.` : 'Бүх давтлагаа хийлээ. Шалгалт нээгдлээ.'}</p><button class="go" id="b">${more ? `Давтлага ${n - 3} эхлэх` : 'Шалгалтаа өгөх'}</button><button class="soft" id="a">Нүүр хуудас</button>`));
  quiet(); if (more) tell('good', 'NAME'); else tell('redo', 'NAME');
  $('a').onclick = () => show('home'); $('b').onclick = () => runLesson(u, n);
};

/* ── Нүүр ── */
const star = (on) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 7 7 .6-5.4 4.7 1.7 7.2L12 17.6 5.7 21.500l1.700-7.200L2 9.600 9 9z" fill="${on ? '#f2a900' : '#fff'}" stroke="#1d2b53" stroke-width="1.500" stroke-linejoin="round"/></svg>`;
/* Од: хичээллэсэн өдөр бүрд нэг, үзсэн болгосон хичээл бүрд нэг. Эгнээ 8, илүү бол нийтийг нь бичнэ */
const stars = () => { const n = Object.keys(P.D).length + Object.values(P.Q).filter((v) => v === 2).length, k = n ? (n - 1) % 8 + 1 : 0; return `<div class="stars" role="img" aria-label="Нийт ${n} од">${Array.from({ length: 8 }, (_, i) => star(i < k)).join('')}</div>${n > 8 ? `<p class="c">Нийт <b>${n}</b> од</p>` : ''}`; };
const LOCK = '<svg class="lk" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.500" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>';
/* Удаан дарах (0.6 сек): хичээлийг үзсэн болгох, эсвэл болиулах. Q-д 0 гэж үлдээдэг нь өөр төхөөрөмжөөс буцаж орохоос сэргийлнэ */
const hold = (b, tap, long) => {
  let t = 0, held = false, x = 0, y = 0; const stop = () => { clearTimeout(t); b.classList.remove('hold'); };
  b.onpointerdown = (e) => { if (e.button) return; held = false; x = e.clientX; y = e.clientY; b.classList.add('hold'); clearTimeout(t); t = setTimeout(() => { held = true; stop(); navigator.vibrate?.(30); long(); }, 600); };
  b.onpointermove = (e) => { if (Math.hypot(e.clientX - x, e.clientY - y) > 12) stop(); };
  b.onpointerup = b.onpointercancel = b.onpointerleave = stop;
  b.oncontextmenu = (e) => e.preventDefault();
  b.onclick = () => { if (held) { held = false; return; } tap(); };
};
const seen = (u, ps, redraw) => {
  const whole = ps.length > 1, turnOn = () => !(ps.every((p) => P.Q[`${u}-${p}`]) && (!whole || passed(P, u))), what = whole ? where(u) : `Хичээл ${number(u, ps[0])}`;
  /* Тэмдэглэлийн мөр: нүүрт бүлгийнх нь доор, хэсгийн дэлгэцэд жагсаалтын доор */
  const note = (h) => { const e = $('stage').hidden ? $('pnote') : $('unote'); if (e.id === 'pnote') $(`book${bookAt(u).i}`).after(e); e.innerHTML = h; e.hidden = false; return e; };
  const apply = () => {
    const was = JSON.stringify([P.Q, P.V, P.I, P.E]), on = turnOn();
    for (const p of ps) { const k = `${u}-${p}`; P.Q[k] = on ? P.Q[k] || 2 : 0; if (on && P.I?.k === k) P.I = null; }
    if (on && ps.includes(2)) for (const w of unitAt(u).w) P.V[w] ||= { s: 0, t: Date.now() }; /* үгийг нь маргаашаас давтуулна */
    /* Хэсгийг бүхэлд нь тэмдэглэвэл шалгалтыг алгасна */
    if (whole) { P.E[u] = { s: on ? 1 : 0, t: Date.now(), w: [] }; if (P.I?.k === `${u}-3` || [4, 5, 6].some((p) => P.I?.k === `${u}-${p}`)) P.I = null; }
    save(); redraw();
    const e = note(`<span><b>${what}</b> ${on ? 'үзсэн боллоо.' : 'үзээгүй боллоо.'}</span><button>Буцаах</button>`);
    e.querySelector('button').onclick = () => { [P.Q, P.V, P.I, P.E] = JSON.parse(was); for (const p of ps) P.Q[`${u}-${p}`] ??= 0; if (whole) P.E[u] = { s: 0, w: [], ...P.E[u], t: Date.now() }; save(); redraw(); };
  };
  /* Эхлээд асууна: санамсаргүй удаан дарахад ахиц өөрчлөгдөхгүй */
  const e = note(`<span><b>${what}</b> ${turnOn() ? 'үзсэн' : 'үзээгүй'} болгох уу? Үүнийг эцэг эх шийднэ.</span><button>Болгох</button><button>Болих</button>`), [yes, no] = e.querySelectorAll('button');
  yes.onclick = apply; no.onclick = () => (e.hidden = true); e.scrollIntoView({ block: 'nearest' });
};
/* Давтлага хичээлийн товчнууд: дарааллаар нээгдэнэ. Хийснийг дахин хийж болно */
const reviews = (u) => (redo(P, u) ? REVIEW.map((t, i) => { const d = P.E[u].d || 0; return { t, p: i + 4, did: i < d, now: i === d }; }) : []);
/* Бүлгийн зам: одоогийн бүлэг дэлгэмэл, бусад нь хумигдана. Түгжээтэй хэсэг дарахад юу дутууг хэлнэ, удаан дарвал эцэг эх нээнэ */
const path = (b, n, current, keep) => {
  const box = $(`book${b.i}`), was = keep && box.querySelector('details')?.open, own = HSG.filter((x) => x.book === b), prev = BOOKS[b.i - 1], shut = !!prev && !passed(P, prev.final);
  const tiles = own.map((x) => { const d = [0, 1, 2].map((p) => !!P.Q[`${x.u}-${p}`]), lock = !openUnit(P, x.u), ok = passed(P, x.u), t = x.d || [...x.l].join(' '); return `<button class="${lock ? 'lock' : n && n[0] === x.u ? 'now' : ''}" aria-label="${where(x.u)}, ${t}, 3-аас ${d.filter(Boolean).length} хичээл хийсэн, шалгалт ${ok ? 'давсан' : 'давоогүй'}${lock ? ', түгжээтэй' : ''}">${lock ? LOCK : ''}<b>${t}</b><span>${d.map((v) => `<i class="${v ? 'on' : ''}"></i>`).join('')}<i class="ex ${ok ? 'on' : ''}"></i></span></button>`; }).join('');
  const top = openFinal(P, b.final), won = passed(P, b.final);
  const again = [...own.map((x) => x.u), b.final].filter((u) => redo(P, u));
  const revs = again.map((u) => `<div class="rev"><p class="c"><b>${u === b.final ? `${b.of} шалгалтын` : `${unitAt(u).n}-р хэсгийн`} давтлага</b></p><div>${reviews(u).map((r) => `<button data-u="${u}" data-p="${r.p}" class="${r.did ? 'did' : r.now ? 'now' : 'lock'}" ${r.did || r.now ? '' : 'disabled'} aria-label="Давтлага ${r.p - 3}, ${r.t}, ${r.did ? 'хийсэн' : r.now ? 'одоо хийх' : 'түгжээтэй'}">${r.did || r.now ? '' : LOCK}<b>${r.p - 3}</b><small>${r.t}</small></button>`).join('')}</div></div>`).join('');
  const grid = `<div class="path">${revs}${tiles}<button class="final ${!top ? 'lock' : n && n[0] === b.final ? 'now' : ''}" aria-label="${b.of} шалгалт, ${won ? 'давсан' : 'давоогүй'}${top ? '' : ', түгжээтэй'}">${top ? '' : LOCK}<b>${b.of} шалгалт</b><span><i class="ex ${won ? 'on' : ''}"></i></span></button></div>`;
  box.innerHTML = current ? `<h2>${b.head}</h2>${grid}` : `<details class="${shut ? 'lock' : ''}" ${was ? 'open' : ''}><summary>${shut ? LOCK : ''}<span>${b.head}</span><small>${shut ? 'түгжээтэй' : `${own.filter((x) => passed(P, x.u)).length} / ${b.count}`}</small></summary>${grid}</details>`;
  box.querySelectorAll('.rev button').forEach((r) => (r.onclick = () => runLesson(+r.dataset.u, +r.dataset.p)));
  const locked = (t) => { const e = $('pnote'); box.after(e); e.innerHTML = `<span>${t}</span>`; e.hidden = false; };
  const first = () => { if (shut) return `Эхлээд ${prev.of} шалгалтаа давна.`; const x = own.find((y) => !passed(P, y.u)); return `Эхлээд ${b.i ? `${b.name}, ` : ''}${x.n}-р хэсгийн шалгалтаа давна.`; };
  const bs = [...box.querySelectorAll('.path > button')];
  own.forEach((x, i) => hold(bs[i], () => (openUnit(P, x.u) ? unit(x.u) : locked(first())), () => seen(x.u, [0, 1, 2], () => home(true))));
  bs[own.length].onclick = () => (top ? (redo(P, b.final) ? unit(b.final) : runLesson(b.final, 3)) : locked(shut ? first() : 'Эхлээд 9 хэсгээ давна.'));
};
/* keep: дахин зурахад дэлгэсэн бүлэг хэвээр үлдэнэ */
function home(keep) {
  $('pnote').hidden = true;
  bar(0); const n = nextLesson(), half = n && resumable(n.join('-')), done = Object.values(P.Q).filter(Boolean).length;
  const about = () => {
    const [u, p] = n, b = bookAt(u), x = unitAt(u), pairs = b.i > 0;
    if (p > 3) return `<b>${REVIEW[p - 4]}.</b> 3 давтлагаа дуусгавал шалгалт нээгдэнэ.`;
    if (p === 3) return u === b.final ? `${b.of} ${pairs ? 'хос үсэг' : 'үсэг'}, үгээ өөрөө хийж шалгана. 12 асуулт, цагтай.` : `Энэ хэсгийн ${pairs ? 'хос үсэг' : 'үсэг'}, үгээ өөрөө хийж шалгана. ${pairs ? '8' : '10 орчим'} асуулт, цагтай.`;
    return `<b>${b.parts[p]}:</b> ${p === 2 ? x.w.join(', ') : x.d || [...x.l].slice(0, p ? 3 : 2).map((c) => c + low(c)).join(' ')}. 10–15 минут.`;
  };
  const cur = bookAt(n ? n[0] : BOOKS[BOOKS.length - 1].final);
  $('day').innerHTML = `${stars()}${n ? `<button class="go" id="sd">${title(...n)}${half ? ' үргэлжлүүлэх' : ''}</button>${half ? `<p>${P.I.s.length} алхмаас ${P.I.i}-г хийсэн байна.</p>` : ''}<p>${about()}</p>` : `<p><b>${cur.won}</b> Доороос хүссэнээ давтаарай.</p>`}${P.D[today()] ? '<p>Өнөөдөр хичээллэчихсэн байна. Сайн байна!</p>' : ''}`;
  if (n) $('sd').onclick = () => runLesson(...n);
  for (const b of BOOKS) path(b, n, b === cur, keep);
  $(`book${cur.i}`).after($('pnote'));
  const l = Object.keys(L).filter((c) => P.L[c] && P.L[low(c)]).length, all = Object.keys(WORDS), w = all.filter((x) => P.W[x]).length;
  const row = (id, t, h, s, v) => `<button id="${id}"><b>${t}</b><span>${h}<small>${s}</small><span class="mini"><i style="width:${v * 100}%"></i></span></span></button>`;
  $('menu').innerHTML = row('m1', 'Aa', 'Үсэг бичих', `Сурсан: ${l} / 26`, l / 26) + row('m2', 'cat', 'Үг цээжлэх', `Цээжилсэн: ${w} / ${all.length}`, w / all.length) + row('m3', 'B?', 'Андуурдаг үсэг', P.T ? `Хамгийн өндөр оноо: ${P.T} / 8` : '«в» үү, «б» үү?', P.T / 8) + row('m4', '7+5', 'Тоо бодох', P.N ? `Түвшин: ${P.N} / ${MK.length}` : 'Насанд нь тохирсон бодлогууд', P.N / MK.length);
  if (Device.kind() === 'tablet') { const x = learned(), w = x.filter((y) => y.length > 1).length; $('menu').insertAdjacentHTML('afterbegin', `<button id="m0"><b>${PENCIL}</b><span>Миний дэвтэр<small>${x.length ? (w ? `${x.length - w} үсэг, ${w} үгээ давтаж бичнэ` : `${x.length} үсгээ давтаж бичнэ`) : 'Эхний үсгээ сурсны дараа нээгдэнэ'}</small></span></button>`); $('m0').disabled = !x.length; $('m0').onclick = notebook; }
  { const x = taught(), y = x.filter((v) => P.B[v]).length; $('m1').insertAdjacentHTML('beforebegin', row('m5', '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="12" height="14" rx="2"/><path d="M8 3h11a2 2 0 012 2v12"/></svg>', 'Үгийн карт', x.length ? `Цээжлэх: ${x.length - y}, цээжилсэн: ${y}` : 'Эхний үгсээ үзсэний дараа нээгдэнэ', x.length ? y / x.length : 0)); $('m5').disabled = !x.length; $('m5').onclick = () => { said = new Set(); cards(0); }; }
  /* «Программчлал»: зөвхөн 9–12, 13+ насанд */
  if (P.C.age > 1) { $('menu').insertAdjacentHTML('beforeend', '<button id="m6"><b>&lt;/&gt;</b><span>Программчлал<small>Гараараа ойлгох тайлбар</small></span></button>'); $('m6').onclick = () => { location.href = '/programming'; }; }
  $('m1').onclick = letters; $('m2').onclick = sets; $('m3').onclick = traps; $('m4').onclick = () => math();
  const bad = Object.keys(P.M).filter((x) => P.M[x] > 0), weak = Object.keys(P.K).filter((c) => P.K[c].b > P.K[c].g).map((c) => (c.length > 1 ? c : up(c)));
  $('report').textContent = `Дууссан хичээл: ${done} / ${HSG.length * 3}. Давсан жижиг шалгалт: ${HSG.filter((x) => passed(P, x.u)).length} / ${HSG.length}. ${BOOKS.map((b) => `${b.of} шалгалт: ${passed(P, b.final) ? 'давсан' : 'давоогүй'}.`).join(' ')} ` + (bad.length || weak.length ? `Одоогоор хэцүү байгаа: ${[...weak, ...bad].slice(0, 10).join(', ')}. Хичээл эдгээрийг өөрөө буцааж давтуулна.` : 'Одоогоор хүндрэлтэй үсэг, үг алга.');
}
function unit(u) {
  /* Давтлага хичээл бусад хичээлийн адил жагсаалтад; дуустал шалгалт түгжээтэй */
  const rs = reviews(u), rows = rs.map((r) => `<button class="rv" data-p="${r.p}" ${r.did || r.now ? '' : 'disabled'}><b class="num ${r.did ? 'on' : ''}">${r.p - 3}</b><span>Давтлага: ${r.t}<small>${r.did ? 'Хийсэн' : r.now ? 'Одоо хийнэ' : 'Өмнөх давтлагаа дуусгана'}</small></span></button>`).join('');
  const wire = () => $('body').querySelectorAll('.rv').forEach((b) => (b.onclick = () => runLesson(u, +b.dataset.p)));
  if (u === bookAt(u).final) { stage(`${bookAt(u).of} шалгалт`, `<div class="list">${rows}<button id="ex" disabled><b class="num">◆</b><span>Бүлгийн шалгалт<small>3 давтлагын дараа нээгдэнэ</small></span></button></div>`); return wire(); }
  const x = unitAt(u), done = [0, 1, 2].every((p) => P.Q[`${u}-${p}`]), ok = passed(P, u), wait = rs.length > 0;
  const exam = ok ? 'Давсан' : wait ? '3 давтлагын дараа нээгдэнэ' : done ? 'Бэлэн' : 'Эхлээд 3 хичээлээ дуусгана';
  const sub = (p) => (p === 2 || (p && !x.d) ? x.w.join(', ') : x.d || [...x.l].slice(0, 2).map((c) => c + low(c)).join(' '));
  stage(`${where(u)}: ${x.d || [...x.l].join(' ')}`, `<div class="list">${x.book.parts.map((t, p) => `<button><b class="num ${P.Q[`${u}-${p}`] ? 'on' : ''}">${number(u, p)}</b><span>${t}<small>${sub(p)}</small></span></button>`).join('')}${rows}<button id="ex" ${!wait && (ok || done) ? '' : 'disabled'}><b class="num ${ok ? 'on' : ''}">◆</b><span>Жижиг шалгалт<small>${exam}</small></span></button></div><p class="undo" id="unote" role="status" hidden></p><button class="soft" id="all">${done && ok ? 'Энэ хэсгийг үзээгүй болгох' : 'Энэ хэсгийг үзсэн болгох'}</button><p class="c">Нэг хичээлийг үзсэн болгох бол дээр нь удаан дараарай.</p>`);
  [...$('body').querySelectorAll('.list button')].slice(0, 3).forEach((b, p) => hold(b, () => runLesson(u, p), () => seen(u, [p], () => unit(u))));
  $('ex').onclick = () => runLesson(u, 3); wire();
  $('all').onclick = () => seen(u, [0, 1, 2], () => unit(u));
}

/* ── Миний дэвтэр (таблет) ── */
const PENCIL = '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-5L16 4l4 4L9 19zM13.500 6.500l4 4"/></svg>';
/* Сурсан үсэг (том, жижиг хоёулаа), үг: бичиж, цээжилсэн, эсвэл үзсэн болгосон */
const learned = () => {
  const ok = (u, p) => !!P.Q[`${u}-${p}`];
  return [...UNITS.flatMap((x, u) => [...x.l].filter((c, i) => (P.L[c] && P.L[low(c)]) || ok(u, i < 2 ? 0 : 1))), ...Object.keys(WORDS).filter((w) => P.W[w] || P.V[w] || HSG.some((x) => x.w.includes(w) && ok(x.u, 2)))];
};
const shaky = (x) => (x.length === 1 ? (P.K[low(x)]?.b || 0) > (P.K[low(x)]?.g || 0) : P.M[x] > 0 || dueWords(99).includes(x));
let hidden = false;
function notebook(from) {
  const items = learned(), who = KEY; if (!items.length) return show('home');
  if (typeof from !== 'string') said = new Set();
  stage('Миний дэвтэр', `<div class="nb"><div class="nbl" id="nl">${items.map((x) => `<button data-x="${x}" class="${shaky(x) ? 'due' : ''}">${x.length === 1 ? x + low(x) : x}</button>`).join('')}</div>
   <div class="nbp"><div class="cue" id="nc"></div><canvas id="note" aria-label="Дэвтрийн хуудас"></canvas>
   <div class="row"><button class="soft" id="nh"></button><button class="soft" id="nu">Нэг зураас арилгах</button><button class="soft" id="nx">Бүгдийг арилгах</button><button class="go" id="nk">Хадгалах</button></div><p class="say" id="ns" role="status"></p></div></div>`);
  $('title').insertAdjacentHTML('beforeend', items.some(shaky) ? '<small class="key">Улаан цэгтэйг нь давтаарай</small>' : '');
  let now = '', saved = [];
  const N = writer = Notebook($('note'), async (s) => { tools(); const x = now, ok = await Notes.put(who, x, s); if (writer === N) say('ns')(ok ? '' : 'Энэ хөтөч дээр хадгалагдахгүй байна. Хуудсаа хаавал арилна', ok ? '' : 'bad'); });
  const tools = () => { const s = N.state(); $('nu').disabled = !s.back; $('nx').disabled = $('nk').disabled = !s.some; $('nh').textContent = hidden ? 'Загвар харах' : 'Цээжээр бичих'; };
  /* Загварыг нуухад үгийн зураг, утга л үлдэнэ */
  const cue = () => { const one = now.length === 1; $('nc').innerHTML = `${one ? '' : pic(now, 56)}<b class="what">${hidden ? '?' : one ? now + low(now) : now}</b><span>${one ? `<b>«${L[now][0]}»</b> үсэг` : WORDS[now][1]}</span><button class="soft" id="nv">Сонсох</button>${saved.length ? `<button class="soft" id="np">Хадгалсан хуудас: ${saved.length}</button>` : ''}`; $('nv').onclick = () => speak(now); if (saved.length) $('np').onclick = () => pages(now); };
  const open = async (x) => {
    now = x; [...$('nl').children].forEach((b) => { const on = b.dataset.x === x; b.setAttribute('aria-pressed', on); if (on) { const l = $('nl'); l.scrollTo({ left: b.offsetLeft - l.clientWidth / 2 + b.clientWidth / 2, top: b.offsetTop - l.clientHeight / 2 + b.clientHeight / 2 }); } });
    cue(); N.open('', []); const s = await Notes.get(who, x); if (now !== x || writer !== N) return;
    N.model(!hidden); N.open(pageText(x), s); tools();
  };
  [...$('nl').children].forEach((b) => (b.onclick = () => { if (b.dataset.x !== now) { open(b.dataset.x); speak(b.dataset.x); } }));
  $('nh').onclick = () => { hidden = !hidden; N.model(!hidden); cue(); tools(); }; $('nu').onclick = () => { N.undo(); }; $('nx').onclick = () => { N.clear(); };
  /* Хадгалсны дараа энэ үсэг, үгийн шинэ цэвэр хуудас нээгдэнэ */
  $('nk').onclick = async () => {
    const x = now; $('nk').disabled = true; const n = await Notes.keep(who, x, N.ink(), !hidden); if (writer !== N) return;
    if (!n) { tools(); return say('ns')('Энэ хөтөч дээр хадгалж чадсангүй', 'bad'); }
    saved = await Notes.pages(who); if (writer !== N) return; if (now === x) { N.open(pageText(x), []); tools(); } cue(); say('ns')(`${n}-р хуудас болж хадгалагдлаа. Шинэ хуудас нээлээ`, 'good'); setTimeout(() => { if (writer === N && $('ns').classList.contains('good')) say('ns')(''); }, 3500); tell('good', 'NAME');
  };
  document.fonts.load('100px Andika').catch(() => {}).then(() => Notes.pages(who)).then((p) => { if (writer !== N) return; saved = p; open(items.includes(from) ? from : items.find(shaky) || items[0]); });
}
/* Хадгалсан хуудсууд: дугаарын дарааллаар, зөвхөн үзнэ */
const label = (x) => (x.length === 1 ? x + low(x) : x);
async function pages(x, only) {
  const all = await Notes.pages(KEY), list = only ? all.filter((p) => p.x === x) : all, mine = all.filter((p) => p.x === x).length;
  stage('Хадгалсан хуудас', `${mine && mine < all.length ? `<div class="row pf"><button aria-pressed="${!only}">Бүгд: ${all.length}</button><button aria-pressed="${!!only}">Зөвхөн ${label(x)}: ${mine}</button></div>` : ''}<div class="pgs">${list.map((p) => `<button aria-label="${p.n}-р хуудас, ${label(p.x)}"><canvas></canvas><span><b>${p.n}</b>${label(p.x)}</span></button>`).join('')}</div>`, () => notebook(x));
  $('body').querySelectorAll('.pf button').forEach((b, i) => (b.onclick = () => pages(x, !!i)));
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); const p = list[+e.target.dataset.i]; drawPage(e.target, pageText(p.x), p.m, p.s); } }));
  [...$('body').querySelectorAll('.pgs button')].forEach((b, i) => { b.firstElementChild.dataset.i = i; io.observe(b.firstElementChild); b.onclick = () => page(list, i, () => pages(x, only)); });
}
function page(list, i, out) {
  const p = list[i], d = new Date(p.t);
  stage(`${p.n}-р хуудас`, `<div class="nbp"><div class="cue">${p.x.length === 1 ? '' : pic(p.x, 56)}<b class="what">${label(p.x)}</b><span>${d.getFullYear()} оны ${d.getMonth() + 1} сарын ${d.getDate()}</span><button class="soft" id="nv">Сонсох</button></div>
   <canvas id="note" class="ro" aria-label="${p.n}-р хуудас, засахгүй"></canvas><div class="row"><button class="soft" id="pa">Өмнөх</button><button class="soft" id="pb">Дараах</button></div></div>`, out);
  const c = $('note'), ro = new ResizeObserver(() => drawPage(c, pageText(p.x), p.m, p.s)); ro.observe(c); writer = { stop: () => ro.disconnect() };
  $('nv').onclick = () => speak(p.x); $('pa').disabled = !i; $('pb').disabled = i === list.length - 1; $('pa').onclick = () => page(list, i - 1, out); $('pb').onclick = () => page(list, i + 1, out);
}

/* ── Үгийн карт ── хичээлээр заасан үг. Хажуу тийш: дараагийнх, дээш: цээжилсэн */
const taught = () => [...new Set(HSG.flatMap((x) => x.w.filter((w) => P.V[w] || P.W[w] || P.Q[`${x.u}-1`] || P.Q[`${x.u}-2`])))];
function cards(tab) {
  const all = taught(), todo = all.filter((w) => !P.B[w]), done = all.filter((w) => P.B[w]);
  const tabs = `<div class="row pf"><button aria-pressed="${!tab}">Цээжлэх: ${todo.length}</button><button aria-pressed="${!!tab}">Цээжилсэн: ${done.length}</button></div>`;
  const wire = () => $('body').querySelectorAll('.pf button').forEach((b, i) => (b.onclick = () => { quiet(); cards(i); }));
  const keep = (w, v) => { P.B[w] = v; save(); };
  if (tab) {
    stage('Үгийн карт', tabs + (done.length ? `<div class="study">${done.map((w) => `<div><button>${pic(w, 84)}<b>${w}</b><i>[${WORDS[w][0]}]</i><br>${WORDS[w][1]}</button><button class="again">Дахин цээжлэх</button></div>`).join('')}</div>` : card('<p class="c">Одоогоор цээжилсэн үг алга. Картыг дээш шударвал энд орж ирнэ.</p>')));
    [...$('body').querySelectorAll('.study > div')].forEach((d, i) => { d.children[0].onclick = () => speak(done[i]); d.children[1].onclick = () => { keep(done[i], 0); cards(1); }; });
    return wire();
  }
  if (!todo.length) { stage('Үгийн карт', tabs + card(`<div class="c">${pic('lion', 120)}</div><h2 class="c">Бүх картаа цээжиллээ!</h2><p class="c">Дараагийн хичээлээр шинэ үг нэмэгдэнэ.</p>`)); return wire(); }
  stage('Үгийн карт', `${tabs}<div class="deck" id="dk"></div><p class="undo" id="cu" role="status" hidden></p><div class="row trio"><button id="ch">Сонсох</button><button id="cn">Дараах</button><button class="go" id="cy">Цээжилсэн</button></div><p class="c">Карт дээр дарвал утга нь гарна. Хажуу тийш шударвал дараагийнх, дээш шударвал цээжилсэн болно.</p>`);
  wire();
  let deck = shuffle(todo), i = 0, busy = false;
  const front = () => {
    const w = deck[i], e = document.createElement('div'); let open = false, from = null, dx = 0, dy = 0;
    e.className = 'fc'; e.tabIndex = 0; e.setAttribute('role', 'button');
    const face = () => { e.innerHTML = open ? `${pic(w, 150)}<b>${w}</b><i>[${WORDS[w][0]}]</i><span>${WORDS[w][1]}</span>` : `<b class="big">${w}</b>`; };
    const move = (t) => { e.style.transition = t ? 'transform .2s' : 'none'; e.style.transform = `translate(${dx}px,${dy}px) rotate(${dx / 30}deg)`; e.classList.toggle('up', dy < -70 && -dy > Math.abs(dx)); };
    e.onpointerdown = (ev) => { if (busy || from || ev.button > 0) return; from = [ev.clientX, ev.clientY, ev.pointerId]; try { e.setPointerCapture(ev.pointerId); } catch {} };
    e.onpointermove = (ev) => { if (!from || ev.pointerId !== from[2]) return; dx = ev.clientX - from[0]; dy = Math.min(40, ev.clientY - from[1]); move(); };
    e.onpointerup = (ev) => {
      if (!from || ev.pointerId !== from[2]) return; from = null;
      if (Math.hypot(dx, dy) < 10) { dx = dy = 0; move(1); open = !open; face(); return; }
      if (dy < -70 && -dy > Math.abs(dx)) return go(0, -1); if (Math.abs(dx) > 60) return go(Math.sign(dx), 0);
      dx = dy = 0; move(1);
    };
    e.onpointercancel = () => { from = null; dx = dy = 0; move(1); };
    e.flip = () => { open = !open; face(); }; e.fly = (x, y) => { dx = x * innerWidth; dy = y * innerHeight; move(1); };
    face(); $('dk').replaceChildren(e); speak(w);
  };
  const go = (x, y) => {
    if (busy) return; busy = true; const w = deck[i]; $('dk').firstChild.fly(x, y); $('cu').hidden = true;
    if (y) keep(w, 1);
    setTimeout(() => {
      if (!$('dk') || $('stage').hidden) return; busy = false;
      if (y) {
        deck.splice(i, 1); const b = $('body').querySelectorAll('.pf button'), n = all.filter((v) => P.B[v]).length; b[0].textContent = `Цээжлэх: ${all.length - n}`; b[1].textContent = `Цээжилсэн: ${n}`;
        if (!deck.length) { quiet(); tell('good', 'NAME'); return cards(0); }
        $('cu').innerHTML = `<span><b>${w}</b> цээжилсэн боллоо.</span><button>Буцаах</button>`; $('cu').hidden = false; $('cu').querySelector('button').onclick = () => { keep(w, 0); cards(0); };
      } else i++;
      /* Дуусвал дахин холино, сүүлийн карт дараалж давтагдахгүй */
      if (i >= deck.length) { deck = shuffle(deck); if (deck.length > 1 && deck[0] === w) deck.push(deck.shift()); i = 0; }
      front();
    }, 200);
  };
  $('ch').onclick = () => speak(deck[i]); $('cn').onclick = () => go(-1, 0); $('cy').onclick = () => go(0, -1);
  const key = (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') go(e.key === 'ArrowLeft' ? -1 : 1, 0); else if (e.key === 'ArrowUp') { e.preventDefault(); go(0, -1); } else if ((e.key === ' ' || e.key === 'Enter') && e.target.className === 'fc') { e.preventDefault(); e.target.flip(); } };
  addEventListener('keydown', key); writer = { stop: () => removeEventListener('keydown', key) };
  front();
}

/* ── Чөлөөт дасгал ── */
const chain = (steps, end) => { flaw = () => {}; part = () => null; said = new Set(); let i = 0, x = 0; const keep = back; const go = () => { if (i >= steps.length) { bar(0); if (!skimmed(x, steps.length)) mark(); return end(); } bar(steps.length, i); step(steps[i], (skip) => { i++; if (skip) x++; go(); }); back = keep; }; go(); };
function letters() {
  stage('Үсэг бичих', `<p>Бичих үсгээ сонгоорой. Том, жижиг тус бүрийг ${reps().length} удаа бичнэ.</p><div class="az">${UNITS.flatMap((x) => [...x.l]).map((c) => `<button class="${P.L[c] && P.L[low(c)] ? 'done' : ''}" data-c="${c}">${c}${low(c)}</button>`).join('')}</div>`);
  $('body').querySelectorAll('.az button').forEach((b) => (b.onclick = () => { back = letters; const c = b.dataset.c; chain([meet(c), write(c, reps()), write(low(c), reps())], letters); }));
}
function sets() {
  /* Эхний хоёр хэсэг үг цөөн тул нэг дор */
  const all = [['Бүлэг 1, 1–2-р хэсэг', HSG.slice(0, 2).flatMap((x) => x.w)], ...HSG.slice(2).filter((x) => x.w.length > 1).map((x) => [`${x.book.name}, ${x.n}-р хэсэг`, x.w]), ...EXTRA];
  stage('Үг цээжлэх', `<div class="list">${all.map(([t, w]) => `<button><span>${t}<small>Цээжилсэн: ${w.filter((x) => P.W[x]).length} / ${w.length}</small></span>${w.slice(0, 3).map((x) => pic(x, 44)).join('')}</button>`).join('')}</div>`);
  [...$('body').querySelectorAll('.list button')].forEach((b, i) => (b.onclick = () => study(...all[i])));
}
function study(t, ws) {
  stage(t, `<p>Зураг дээр дарж сонсоод, чангаар давтаж хэлээрэй.</p><div class="study">${ws.map((w) => `<button>${pic(w, 84)}<b>${w}</b><i>[${WORDS[w][0]}]</i><br>${WORDS[w][1]}</button>`).join('')}</div><button class="go" id="n">Цээжээрээ бичье</button>`, sets);
  $('body').querySelectorAll('.study button').forEach((b, i) => (b.onclick = () => speak(ws[i])));
  $('n').onclick = () => quiz(t, ws, ws);
}
function quiz(t, ws, now) {
  const miss = []; back = () => study(t, ws);
  chain(shuffle(now).map((w) => spell(w, (ok) => { if (!ok) miss.push(w); })), () => {
    stage(t, card(`<h2 class="c">Шууд зөв бичсэн: ${now.length - miss.length} / ${now.length}</h2>${miss.length ? `<div class="row mid">${miss.map((w) => `<span class="c">${pic(w, 72)}<br><b>${w}</b></span>`).join('')}</div><button class="go" id="a">Алдсанаа давтъя</button>` : '<p class="c">Бүгдийг нь зөв бичлээ. Маш сайн!</p>'}<button class="soft" id="b">Өөр үгс сонгох</button>`), sets);
    if (miss.length) $('a').onclick = () => quiz(t, ws, miss); $('b').onclick = sets;
  });
}
function traps() {
  let n = 0; back = () => show('home'); show('stage');
  chain(shuffle(T).slice(0, 8).map((t) => trap(t, (ok) => { if (ok) n++; })), () => {
    const best = n > P.T; if (best) { P.T = n; save(); }
    stage('Андуурдаг үсэг', card(`<h2 class="c">Зөв: ${n} / 8</h2><p class="c">${n === 8 ? 'Чамайг кирилл үсэг хуурч чадсангүй!' : best ? 'Энэ бол чиний хамгийн өндөр оноо!' : 'Дахиад нэг оролдоод үзээрэй.'}</p><button class="go" id="a">Дахин тоглох</button>`)); $('a').onclick = traps;
  });
}
/* Тоо бодох: 3 дараалан зөв бол хүндэрч, 2 дараалан буруу бол хөнгөрнө */
function math() {
  let up3 = 0, dn = 0, n = 0; if (!P.N) P.N = [1, 3, 5, 5][P.C.age]; back = () => show('home'); show('stage');
  const one = (next) => {
    const [q, a] = MK[P.N - 1](), o = new Set([a]); while (o.size < 4) { const d = a + rnd(-6, 6); if (d >= 0) o.add(d); }
    ask('Тоо бодох', `<div class="huge c">${q}</div>`, a, shuffle([...o]), { end: (ok) => {
      let t = ''; if (ok) { n++; dn = 0; if (++up3 === 3) { up3 = 0; if (P.N < MK.length) { P.N++; t = ' Бодлого арай хүндэрлээ.'; } } } else { up3 = 0; if (++dn === 2) { dn = 0; if (P.N > 1) { P.N--; t = ' Арай хялбарыг бодъё.'; } } }
      save(); say('s')((ok ? 'Зөв!' : `Зөв хариу нь ${a}.`) + t, ok ? 'good' : 'bad'); } })(next);
  };
  chain(Array(10).fill(one), () => { stage('Тоо бодох', card(`<h2 class="c">Зөв: ${n} / 10</h2><p class="c">Одоогийн түвшин: ${P.N} / ${MK.length}</p><button class="go" id="a">Дахин бодох</button>`)); $('a').onclick = math; });
}

/* ── Тохиргоо ── */
const F = [['age', 'Нас', ['5–6', '7–8', '9–12', '13+'], 'Өнгө, загвар, бичих нарийвчлал, үг бичих дасгалын нэмэлт үсэг, тооны хүндийг тохируулна.'], ['lvl', 'Англи үсгээ мэдэх үү?', ['Мэдэхгүй', 'Зарим', 'Бүгдийг'], 'Үсэг бүрийг хэдэн удаа бичихийг тохируулна.'], ['say', 'Монгол дуут заавар', ['Унтраах', 'Асаах'], 'Хийх зүйлийг монголоор хэлж өгнө. Англи дуудлага хэвээр.'], ['call', 'Нэрээр нь дуудах', ['Дуудахгүй', 'Намуухан', 'Дулаан', 'Сэргэлэн'], 'Дарж сонсоод аятайхныг нь сонгоорой.']];
function prof() {
  $('pform').innerHTML = F.filter((f) => f[0] !== 'call' || (P.C.say && nameKey(NAME))).map((f) => `<fieldset><legend>${f[1]}</legend><div class="row${f[0] === 'call' ? ' two' : ''}">${f[2].map((o, i) => `<button aria-pressed="${P.C[f[0]] === i}" data-k="${f[0]}" data-i="${i}">${o}</button>`).join('')}</div><small>${f[3]}</small></fieldset>`).join('') + `<fieldset><legend>Төхөөрөмж</legend><div class="row two">${[['', `Өөрөө таних (${Device.KINDS[Device.auto()].toLowerCase()})`], ...Object.entries(Device.KINDS)].map(([v, t]) => `<button aria-pressed="${Device.chosen() === v}" data-dev="${v}">${t}</button>`).join('')}</div><small>«Миний дэвтэр» зөвхөн таблетад гарна. Буруу танисан бол эндээс сонгоорой.</small></fieldset>`;
  $('pform').querySelectorAll('[data-dev]').forEach((b) => (b.onclick = () => { Device.choose(b.dataset.dev); prof(); }));
  $('pform').querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => { if (b.dataset.k === 'age') { if (P.C.age !== +b.dataset.i) P.N = 0; P.C.picked = 1; } P.C[b.dataset.k] = +b.dataset.i; save(); theme(); prof(); if (b.dataset.k === 'call') { quiet(); if (P.C.call) tell('hi', 'NAME'); } }));
}
$('toprof').onclick = () => { prof(); show('prof'); };
let sure = 0;
$('reset').onclick = (e) => { if (!sure) { sure = 1; e.target.textContent = 'Үнэхээр арилгах уу? Дахин дарна уу'; setTimeout(() => { sure = 0; e.target.textContent = 'Ахицыг арилгах'; }, 4000); return; } sure = 0; P = { ...blank(), C: P.C, R: Date.now() }; Notes.forget(KEY); save(); home(); e.target.textContent = 'Арилгалаа'; };
/* Насны бүлгээр загвар солигдоно (index.html-ийн [data-age]) */
const theme = () => { document.documentElement.dataset.age = P.C.age; document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(); };
/* Дууг ар талд урьдчилж ачаална */
let warmed = false;
const warm = async () => { if (warmed) return; warmed = true; if (nameKey(NAME)) await clip(nameKey(NAME)).catch(() => {}); for (const k of [...Object.values(GUIDE), 'read2', 'demo', 'guide', 'memory', 'start', 'cont', 'oops', 'again', 'order', 'wrong', 'good', 'exam', 'pass', 'fail', 'redo', 'next', 'finish', 'chapter']) await clip(`voice/${k}`).catch(() => {}); for (const id of Object.keys(SOUND_EX)) await clip(`audio/sound-${id}`).catch(() => {}); for (const t of [...Object.keys(L), ...Object.keys(WORDS), 'yo-yo', ...HSG.flatMap((x) => x.s.map((y) => y[0]))]) await clip(`audio/${slug(t)}`).catch(() => {}); };
/* Хэрэглэгчийн ахицыг нээнэ. key байхгүй бол зочин */
const open = (key, name, age) => {
  KEY = key || GUEST; let s = null; try { s = JSON.parse(localStorage.getItem(KEY)); } catch {}
  P = fill(s); if (age !== undefined) P.C.age = age;
  /* Хуучин хувилбарт од нь хадгалагдаагүй өдрүүдийг дасгалын цагаас нь сэргээнэ */
  if (s && !('I' in s) && !Object.keys(P.D).length) { for (const x of [...Object.values(P.K), ...Object.values(P.V)]) if (x.t) P.D[today(x.t)] = 1; if (P.U && Object.keys(P.L).length) P.D[today(P.U)] = 1; }
  put(); $('hello').textContent = name ? `Сайн уу, ${name}!` : 'Миний хичээл'; theme(); NAME = name || ''; show('home');
  const n = nextLesson(); quiet(); tell('hi', 'NAME', ...(!n ? ['alldone'] : resumable(n.join('-')) ? ['resume'] : n[1] < 3 ? [number(...n) <= VOICED ? `start-${number(...n)}` : 'next'] : []));
  if (nameKey(NAME) && warmed) clip(nameKey(NAME)).catch(() => {}); warm();
  try { navigator.storage?.persist?.().catch(() => {}); } catch {}
};
window.Lessons = { welcome, voiced: (n) => !!nameKey(n), addVoice: (n, b64) => { try { localStorage.setItem(`lessons-n-${bare(n)}`, b64); } catch {} }, quiet, ask: () => tell('who'), get: () => P, blank, show, open, set: (p) => { P = fill(p); put(); theme(); if (!$('home').hidden) home(true); } };
}

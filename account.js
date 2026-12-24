/* Google-ээр нэвтрэх ба ахицаа бүртгэлдээ хадгалах. Нэвтрээгүй бол сан ачаалахгүй, апп хэвээр ажиллана. */
{
  const $ = (i) => document.getElementById(i);
  const SESSION = 'lessons-auth', OWNER = 'lessons-owner';
  const ls = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} } };
  let client = null, user = null, timer = 0, running = null, again = false;

  const say = (t, bad) => { $('amsg').textContent = t; $('amsg').className = bad ? 'bad' : ''; };
  const paint = () => {
    $('ain').hidden = !!user; $('aout').hidden = !user;
    if (user) $('awho').textContent = user.email || 'Google бүртгэл';
  };
  const load = () => new Promise((ok, no) => {
    if (client) return ok(client);
    const s = document.createElement('script');
    s.src = 'vendor/supabase.js';
    s.onload = () => {
      client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { db: { schema: 'ubzamch_api' }, auth: { flowType: 'pkce', storageKey: SESSION, detectSessionInUrl: true } });
      ok(client);
    };
    s.onerror = () => { s.remove(); no(new Error('load')); };
    document.head.append(s);
  });

  /* Татах → нэгтгэх → илгээх. Зэрэг дуудвал дараалуулна. */
  const once = async () => {
    const id = user.id, owner = ls.get(OWNER);
    const { data: row, error } = await client.from('lessons_progress').select('data').eq('user_id', id).maybeSingle();
    if (error) throw error;
    if (!user || user.id !== id) return;
    /* Энэ төхөөрөмж дээр өөр хүний ахиц үлдсэн бол нэгтгэхгүй */
    const mine = owner && owner !== id ? null : window.Lessons.get();
    const next = mergeProgress(mine, row && row.data) || window.Lessons.blank();
    window.Lessons.set(next); ls.set(OWNER, id);
    if (JSON.stringify(next) === JSON.stringify(row && row.data)) return;
    const { error: e2 } = await client.from('lessons_progress').upsert({ user_id: id, data: next, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
    if (e2) throw e2;
  };
  const sync = () => {
    if (!user) return Promise.resolve(false);
    if (running) { again = true; return running; }
    running = (async () => {
      try { do { again = false; await once(); } while (again && user); say('Ахиц бүртгэлд хадгалагдсан.'); return true; }
      catch { say('Одоогоор хадгалж чадсангүй. Ахиц энэ төхөөрөмж дээр байгаа, дараа дахин илгээнэ.', true); return false; }
      finally { running = null; }
    })();
    return running;
  };
  window.onProgress = () => { if (user) { clearTimeout(timer); timer = setTimeout(sync, 1500); } };
  addEventListener('online', sync);
  document.addEventListener('visibilitychange', () => { if (user) sync(); });

  const start = async () => {
    const c = await load();
    const { data } = await c.auth.getSession();
    user = data.session ? data.session.user : null;
    c.auth.onAuthStateChange((ev, s) => { if (ev === 'SIGNED_OUT') { user = null; paint(); } else if (s) user = s.user; });
    paint();
    if (user) await sync();
  };

  $('glogin').onclick = async () => {
    $('glogin').disabled = true; say('Google руу шилжиж байна…');
    try {
      const c = await load();
      const { error } = await c.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + '/', queryParams: { prompt: 'select_account' } } });
      if (error) throw error;
    } catch { say('Нэвтэрч чадсангүй. Интернэтээ шалгаад дахин оролдоорой.', true); $('glogin').disabled = false; }
  };
  const leave = async () => {
    clearTimeout(timer); user = null;
    await client.auth.signOut({ scope: 'local' });
    ls.set(OWNER, null); window.Lessons.set(window.Lessons.blank()); paint();
  };
  $('glogout').onclick = async () => {
    say('Хадгалж байна…');
    if (await sync()) { await leave(); say('Гарлаа. Дахин нэвтрэхэд ахиц тань буцаж ирнэ.'); }
    else say('Ахиц хадгалагдаагүй тул гарсангүй. Интернэттэй үед дахин оролдоорой.', true);
  };
  let sure = 0;
  $('gwipe').onclick = async (e) => {
    const b = e.currentTarget;
    if (!sure) { sure = 1; b.textContent = 'Үнэхээр устгах уу? Дахин дарна уу'; setTimeout(() => { sure = 0; b.textContent = 'Хадгалсан ахицыг устгах'; }, 4000); return; }
    clearTimeout(timer); if (running) await running;
    const { error } = await client.from('lessons_progress').delete().eq('user_id', user.id);
    if (error) return say('Устгаж чадсангүй. Дахин оролдоорой.', true);
    await leave(); say('Серверт хадгалсан ахицыг устгаж, бүртгэлээс гарлаа.');
  };

  const q = new URLSearchParams(location.search);
  if (q.has('error')) { say('Нэвтрэлт дууссангүй. Дахин оролдоорой.', true); history.replaceState(null, '', location.pathname); }
  paint();
  if (q.has('code') || ls.get(SESSION)) start().catch(() => say('Интернэтгүй байна. Ахиц энэ төхөөрөмж дээр хадгалагдаж байгаа.', true));
}

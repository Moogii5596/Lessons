// Хүүхдийн нэрийг дуудах бичлэг: хадгалсан бол шууд, үгүй бол ElevenLabs-аас нэг удаа авч хадгална.
// Нууц: LESSONS_ELEVENLABS_KEY (Supabase → Edge Functions → Secrets). Нэвтэрсэн хэрэглэгч л дуудна.
const ORIGIN = 'https://lessons.gobiverse.com', VOICE = 'q033Jq6im3NeA1e3Eccj', PER_USER = 15, PER_DAY = 300;
const URL_ = Deno.env.get('SUPABASE_URL')!;
const secret = () => {
  try { const k = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}').default; if (k) return k as string; } catch { /* хуучин түлхүүр */ }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
};
const cors = { 'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS', Vary: 'Origin' };
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const db = (query: string, init: RequestInit = {}) => {
  const k = secret(), h: Record<string, string> = { apikey: k, 'Accept-Profile': 'ubzamch_api', 'Content-Profile': 'ubzamch_api', 'Content-Type': 'application/json', ...(init.headers as Record<string, string>) };
  if (k.startsWith('eyJ')) h.Authorization = `Bearer ${k}`;
  return fetch(`${URL_}/rest/v1/lessons_name_clips?${query}`, { ...init, headers: h });
};
const count = async (query: string) => {
  const r = await db(`select=key&limit=1&${query}`, { headers: { Prefer: 'count=exact' } });
  if (!r.ok) throw new Error(`count ${r.status}`);
  return Number(r.headers.get('content-range')?.split('/')[1]);
};
const base64 = (b: Uint8Array) => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
  if (req.method !== 'POST') return reply({ error: 'method' }, 405);
  try {
    const auth = req.headers.get('Authorization') || '', apikey = req.headers.get('apikey') || '';
    const who = await fetch(`${URL_}/auth/v1/user`, { headers: { Authorization: auth, apikey } });
    if (!who.ok) return reply({ error: 'auth' }, 401);
    const user = (await who.json()).id as string;
    const name = String((await req.json().catch(() => ({})))?.name ?? '').trim().replace(/\s+/g, ' ');
    if (!/^[\p{L}][\p{L}\p{M} -]{0,29}$/u.test(name)) return reply({ error: 'name' }, 400);
    const key = name.toLowerCase().replace(/[ -]/g, '');
    const have = await db(`select=audio&key=eq.${encodeURIComponent(key)}`);
    if (!have.ok) throw new Error(`get ${have.status}`);
    const row = (await have.json())[0]; if (row) return reply({ audio: row.audio });

    const el = Deno.env.get('LESSONS_ELEVENLABS_KEY'); if (!el) return reply({ error: 'setup' }, 503);
    const since = encodeURIComponent(new Date(Date.now() - 864e5).toISOString());
    if (await count(`created_at=gte.${since}&created_by=eq.${user}`) >= PER_USER || await count(`created_at=gte.${since}`) >= PER_DAY) return reply({ error: 'limit' }, 429);
    const tts = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE}?output_format=mp3_44100_64`, {
      method: 'POST', headers: { 'xi-api-key': el, 'Content-Type': 'application/json' }, body: JSON.stringify({ text: `[softly, calm] ${name}.`, model_id: 'eleven_v4' }),
    });
    if (!tts.ok) { console.error('tts', tts.status); return reply({ error: 'voice' }, 502); }
    const audio = base64(new Uint8Array(await tts.arrayBuffer()));
    const put = await db('on_conflict=key', { method: 'POST', headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' }, body: JSON.stringify({ key, audio, created_by: user }) });
    if (!put.ok) console.error('put', put.status);
    return reply({ audio });
  } catch (e) { console.error(e instanceof Error ? e.message : 'error'); return reply({ error: 'server' }, 500); }
});

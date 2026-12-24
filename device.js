/* Төхөөрөмж таних: 'tablet' | 'phone' | 'desktop'. Гараар сонгосон бол тэр нь давамгайлна (зөвхөн энэ төхөөрөмж дээр). */
const Device = (() => {
  const KEY = 'lessons-device', KINDS = { tablet: 'Таблет', phone: 'Утас', desktop: 'Компьютер' };
  /* side: дэлгэцийн богино тал, coarse: үндсэн заагч нь хуруу эсэх */
  const guess = ({ ua, touch, side, coarse }) => {
    if (/iPad/.test(ua) || (/Macintosh/.test(ua) && touch > 1)) return 'tablet'; /* iPad өөрийгөө Mac гэж танилцуулдаг */
    if (/iPhone|iPod/.test(ua)) return 'phone';
    if (/Android/.test(ua)) return /Mobile/.test(ua) && side < 600 ? 'phone' : 'tablet';
    /* «Компьютерын хувилбар»-аар нээсэн Android таблет, дэлгэцээр нь ашиглаж буй Windows таблет */
    if (touch > 0 && coarse) return side < 600 ? 'phone' : 'tablet';
    return 'desktop';
  };
  if (typeof window === 'undefined') return { guess };
  const auto = () => guess({ ua: navigator.userAgent, touch: navigator.maxTouchPoints || 0, side: Math.min(screen.width, screen.height), coarse: matchMedia('(pointer: coarse)').matches });
  const chosen = () => { try { const v = localStorage.getItem(KEY); return KINDS[v] ? v : ''; } catch { return ''; } };
  const kind = () => chosen() || auto();
  const apply = () => { document.documentElement.dataset.device = kind(); };
  apply();
  return { guess, auto, chosen, kind, KINDS, choose(v) { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY); } catch {} apply(); } };
})();
if (typeof module !== 'undefined') module.exports = Device;

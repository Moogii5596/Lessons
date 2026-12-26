if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
{
  const SITE = 'https://lessons.gobiverse.com/';
  const notes = document.querySelectorAll('[data-pwa]');
  const say = (t) => notes.forEach((n) => { n.textContent = t; n.hidden = false; });
  const shareBtns = document.querySelectorAll('[data-share]');
  const installBtns = document.querySelectorAll('[data-install]');
  const showInstall = (on) => installBtns.forEach((b) => { b.hidden = !on; });
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const steps = 'Safari-гийн «Хуваалцах» (Share) товчийг дараад «Нүүр дэлгэцэнд нэмэх» (Add to Home Screen)-ийг сонгоно уу.';
  let deferred = null;

  const share = async () => {
    const data = { title: 'Миний хичээл', text: 'Монголоор тайлбарладаг англи хэлний хичээл', url: SITE };
    if (navigator.share) {
      try { await navigator.share(data); return; }
      catch (e) { if (e && e.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(SITE); say('Холбоосыг хуулсан. Чатдаа тавиад илгээгээрэй.'); }
    catch (e) { say(SITE); }
  };
  shareBtns.forEach((b) => b.addEventListener('click', share));

  if (!standalone && ios) showInstall(true);
  window.addEventListener('beforeinstallprompt', (e) => {
    if (standalone) return;
    e.preventDefault();
    deferred = e;
    showInstall(true);
  });
  installBtns.forEach((b) => b.addEventListener('click', () => {
    if (deferred) {
      const e = deferred;
      deferred = null;
      showInstall(ios);
      e.prompt();
      return;
    }
    say(ios ? steps : 'Браузерийн цэснээс «Нүүр дэлгэцэнд нэмэх» (Install app)-ийг сонгоно уу.');
  }));
  window.addEventListener('appinstalled', () => {
    deferred = null;
    showInstall(false);
    notes.forEach((n) => { n.hidden = true; });
  });
  if (standalone) showInstall(false);
}

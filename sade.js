'use strict';
/* SATÜRN 51.3 — SADE GÖRÜNÜM (varsayılan): ekranda yalnız ikili yıldız sistemi (tam ekran, ortada, büyük) + TEK komut düğmesi.
 * Var olanlar yeniden yazılmadı: komut paleti (hud.js: tüm yetenekler, paneller, modlar, acil dur + serbest metinle SATÜRN'e sorma),
 * “focus” sınıfı (plus.js), uyandırma kelimesiyle kendiliğinden dinleme (app.js wake), ses odağı (odak.js).
 * Gizlenen: başlık/saat/şeritler, durum yazıları, mod düğmeleri, kısayol çipleri, cevap yazısı, yazı alanı, mikrofon/CANLI düğmeleri, alt panel şeridi,
 * bilgi şeridi, merkez halka yazıları, yüzen rozetler. Kalan: onay soruları (güvenlik), açılan paneller/pencereler, uyarılar.
 * Durum yazı yerine gezegenin renginden okunur: amber = dinliyor, mor = düşünüyor, camgöbeği = konuşuyor, kırmızı = hata. */
(() => {
  const S = { get: (k, d) => store.get('sade.' + k, null) ?? d, set: (k, v) => store.set('sade.' + k, v) };
  const B = document.body, guest = () => !!window.jarvisUltra?.guest?.();
  const css = document.createElement('style'); css.id = 'sadeCss';
  css.textContent = `
body.sade header.top, body.sade .middle > .left, body.sade .middle > .right, body.sade .center > :not(.confirmbar), body.sade .dock > :not(.composer),
body.sade .composer, body.sade #hud2d, body.sade .frame, body.sade .scan, body.sade .grid-bg, body.sade .edge, body.sade .fps, body.sade .ticker,
body.sade #ultronPulse, body.sade #satBolt, body.sade #stagePip, body.sade #devPill, body.sade #focusPill, body.sade .livebtn, body.sade #estop, body.sade #palBtn { display: none !important; }
body.sade .hud > *, body.sade .hud .middle > *, body.sade .center { pointer-events: none !important; }
body.sade .confirmbar, body.sade.yazim .composer, body.sade.yazim .caption { pointer-events: auto !important; }
body.sade::after { background: radial-gradient(130% 100% at 50% 50%, transparent 62%, rgb(0 0 0 / .45)); }
body.sade.yazim .composer { display: grid !important; position: fixed; left: 12px; right: 12px; bottom: calc(12px + env(safe-area-inset-bottom, 0px)); width: auto; height: auto; max-height: 40vh; z-index: 6; grid-template-columns: auto minmax(0, 1fr) auto; }
body.sade.yazim .composer #mic { display: none !important; }
body.sade.yazim .center > .caption:not(:empty) { display: block !important; position: fixed; left: 12px; right: 12px; bottom: calc(92px + env(safe-area-inset-bottom, 0px)); max-height: 34vh; max-width: none; z-index: 6; }
body.sade.yazim .composer .livebtn { display: none !important; }
#sadeBtn { position: fixed; z-index: 30; left: 50%; bottom: calc(18px + env(safe-area-inset-bottom, 0px)); transform: translateX(-50%); width: 54px; height: 54px; border-radius: 50%;
  border: 1px solid rgb(255 255 255 / .22); background: radial-gradient(circle at 50% 40%, rgb(255 255 255 / .10), rgb(0 0 0 / .25)); color: rgb(255 255 255 / .78);
  display: none; place-items: center; backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); box-shadow: 0 0 18px rgb(120 200 255 / .18); padding: 0; }
#sadeBtn svg { width: 22px; height: 22px; }
body.sade #sadeBtn { display: grid; }
body.sade.yazim #sadeBtn { bottom: auto; left: auto; right: 12px; transform: none; top: calc(12px + env(safe-area-inset-top, 0px)); width: 40px; height: 40px; }
body.sade .palette { padding-top: max(10vh, env(safe-area-inset-top)); }
body.sade .pal-box ul { max-height: 62vh; }
`;
  document.head.append(css);
  const btn = el('button', { type: 'button', id: 'sadeBtn', 'aria-label': 'Komutlar', title: 'Komutlar' });
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><ellipse cx="12" cy="12" rx="9.5" ry="3.6" transform="rotate(-18 12 12)"/></svg>';
  btn.onclick = () => { window.jarvisUnlock?.(); const P = window.jarvisPalette; if (P) (P.isOpen() ? P.close() : P.open()); };
  B.append(btn);

  function apply() { const on = S.get('on', true) && !guest(); B.classList.toggle('sade', on); if (!on) B.classList.remove('yazim'); }
  function setOn(v) { S.set('on', !!v); apply(); }
  function yazim(v) {
    const on = v ?? !B.classList.contains('yazim'); B.classList.toggle('yazim', on);
    if (on) setTimeout(() => { try { document.getElementById('prompt')?.focus(); } catch {} }, 60);
    else try { document.activeElement?.blur?.(); } catch {}
    return on;
  }
  // kendiliğinden dinleme: “Jarvis” uyandırma dinlemesi kapalıysa aç (mikrofon düğmesi gizli olduğundan elle açma yolu kalmasın diye)
  function autoListen() { try { const a = document.getElementById('autoListen'); if (a && a.value !== '1') { a.value = '1'; a.dispatchEvent(new Event('change')); } } catch {} }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && B.classList.contains('yazim')) yazim(false); });
  // EKRANA DOKUN = KONUŞ: gizlenen mikrofon düğmesinin işi (ayara göre CANLI ya da klasik dinleme). iPhone'da uyandırma kelimesi tarayıcıda çalışmadığı
  // için (ses kaydı modu) sesli konuşmanın tek yolu budur; dokunuşun içinde başlatılır → iPhone ses/mikrofon kuralı korunur.
  const SKIP = 'button,a,input,textarea,select,label,.palette,.drawer,.composer,.confirmbar,.caption,.sheet,.camera,.gate,.boot,[role="dialog"],[role="alertdialog"],video,.anatHost,.gokov,#stage,.app28';
  let busyAtDown = false;
  document.addEventListener('pointerdown', e => { busyAtDown = !!(window.jarvisPalette?.isOpen?.() || document.querySelector('.drawer.open') || B.classList.contains('yazim') || e.target?.closest?.(SKIP)); }, true);
  document.addEventListener('click', e => {
    if (!B.classList.contains('sade') || busyAtDown || e.target?.closest?.(SKIP)) return;
    const t = e.target; if (!(t === document.body || t === document.documentElement || t.id === 'orb' || t.closest?.('.hud'))) return;
    try {
      const live = window.jarvisLive?.active?.(), talking = (typeof voiceSession !== 'undefined' && voiceSession.active) || (typeof recorder !== 'undefined' && recorder.active);
      if (live || talking) return; // zaten dinliyor/konuşuyor: dokunuş kapatmaz (bitirmek için “dur” ya da komut listesi)
      try { window.speechSynthesis?.cancel(); } catch {}
      window.jarvisUnlock?.(); document.getElementById('mic')?.click(); stat.tap++;
    } catch (err) { console.warn('sade dokun-konuş', err); }
  });
  const stat = { tap: 0 };
  apply(); if (B.classList.contains('sade')) autoListen();

  const F = s => String(s || '').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
  const _lc = localCommand;
  localCommand = t0 => {
    const f = F(t0).replace(/^(jarvis|saturn)\s+/, '');
    if (/^(yazim modu|yazim moduna gec|yazim modunu ac|klavyeyi ac|klavye ac|yazarak konusacagim|yazmak istiyorum)$/.test(f)) { setTimeout(() => yazim(true), 30); return '⌨ Yazım modu açık. Kapatmak için: “yazım modunu kapat” ya da Esc.'; }
    if (/^(yazim modunu kapat|klavyeyi kapat|yazim modundan cik)$/.test(f)) { yazim(false); return 'Yazım modu kapalı.'; }
    if (/^(sade gorunum|sade gorunumu ac|sade ekran|ekrani sadelestir)$/.test(f)) { setOn(true); autoListen(); return 'Sade görünüm açık: ekranda yalnız gezegen sistemi ve tek komut düğmesi.'; }
    if (/^(tam gorunum|sade gorunumu kapat|panelleri goster|tum paneller)$/.test(f)) { setOn(false); return 'Tam görünüm: bütün paneller ve yazılar geri geldi.'; }
    if (/^(sade gorunum testi)$/.test(f)) { setTimeout(async () => { try { bubble('ai', (await selfTest()).text); } catch (e) { bubble('ai', '⚠ ' + e.message); } }, 20); return '🧪 Sınanıyor…'; }
    if (/^(komutlar|komut menusu|komutlari goster|menuyu ac)$/.test(f)) { setTimeout(() => window.jarvisPalette?.open(), 30); return 'Komutlar açıldı.'; }
    return _lc(t0);
  };

  async function selfTest() {
    const R = [], T = (ad, ok, k = '') => R.push({ ad, ok: !!ok, k });
    const vis = sel => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 && r.height > 0; };
    const was = B.classList.contains('sade'), wy = B.classList.contains('yazim'); B.classList.add('sade'); B.classList.remove('yazim');
    const hidden = ['header.top', '.composer', '.dockbar', '#caption', '#hud2d', '.ticker'].filter(s => vis(s)); T('yazılar ve paneller gizli', !hidden.length, hidden.join(', '));
    T('tek komut düğmesi görünür', vis('#sadeBtn') === true);
    T('komut paleti tüm komutları listeliyor', (() => { window.jarvisPalette?.open(); const n = document.querySelectorAll('#palList li').length; window.jarvisPalette?.close(); return n >= 20; })());
    yazim(true); T('yazım modunda yazı alanı açılıyor', vis('.composer') === true); yazim(false); T('yazım modu kapanınca gizleniyor', vis('.composer') === false);
    B.classList.toggle('sade', was); B.classList.toggle('yazim', wy);
    const ok = R.filter(x => x.ok).length; return { R, ok, n: R.length, text: `🪐 SADE GÖRÜNÜM TESTİ ${ok}/${R.length}\n` + R.map(x => `${x.ok ? '✓' : '✗'} ${x.ad}${x.k ? ' — ' + x.k : ''}`).join('\n') };
  }
  window.jarvisSade = { stat: () => stat, on: () => B.classList.contains('sade'), set: setOn, toggle: () => setOn(!B.classList.contains('sade')), yazim, selfTest };
})();

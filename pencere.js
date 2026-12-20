'use strict';
/* SATÜRN · PANEL YÖNETİCİSİ (bakım 2026-12-20)
 * Ölçüldü (390×844): 15 tam ekran modül panelinin hiçbiri “kapat” ile kapanmıyordu; yeni modül açılınca eskisi altta açık kalıyordu
 * (gökyüzü + dünya haritası + anatomi üst üste); dünya haritası panelinde 9 öğe ekran dışındaydı, 3'ü üstten kesikti, kaydırılamıyordu.
 * Çözüm tek yerde, modüllere dokunmadan:
 *  1 TEK PANEL: yeni bir tam ekran panel açılınca öncekiler KENDİ kapat düğmesiyle kapatılır (kamera/mikrofon/döngü modülün kendi kapanışıyla durur).
 *  2 KAPAT: “kapat / bunu kapat / paneli kapat / çık / geri” ve Esc en üstteki paneli kapatır; “hepsini kapat” hepsini. Panel yoksa komut eskisi gibi akar.
 *  3 TAŞMA: panel içeriği ekrana sığmıyorsa panel kaydırılabilir yapılır; ortalanmış içerik üstten kesiliyorsa başa hizalanır; ekrandan taşan öğe genişliğe sığdırılır.
 * Panel = body'nin doğrudan çocuğu, fixed/absolute, görünür, ekranın ≥%40'ını kaplayan öğe. data-pencere="sabit" olanlar hariç. */
(() => {
  const HARIC = new Set(['denemeIzi', 'teklif']);
  const gorunur = e => { if (!e.isConnected || e.hidden) return false; const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05) return false; const r = e.getBoundingClientRect(); return r.width * r.height >= innerWidth * innerHeight * 0.4; };
  const panelMi = e => { if (!(e instanceof HTMLElement) || e.parentElement !== document.body || HARIC.has(e.id) || e.dataset.pencere === 'sabit') return false; const s = getComputedStyle(e); return /fixed|absolute/.test(s.position) && s.pointerEvents !== 'none' && (+s.zIndex || 0) >= 40 && gorunur(e); }; /* arka plan katmanları (yıldızlar, küre, HUD) z<40 ya da dokunulmaz → panel değil */
  const acik = () => [...document.body.children].filter(panelMi);
  const STATIK = new Set([...document.body.children]); /* index.html'den gelen öğeler */
  const KART = ['stage', 'palette', 'satPal']; /* tam ekran değil ama “kapat” ile kapanması beklenen kartlar (yalnız komutla, otomatik değil) */
  const kartlar = () => KART.map(i => document.getElementById(i)).filter(e => e && !e.hidden && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden');
  const sira = new Map(); let n = 0; /* panel → açılış sırası */
  const KAPAT_YAZI = /^(✕|×|x|✖|⨯|kapat|kapat ✕|✕ kapat|close|bitir|çık)$/i;
  const dugme = e => [...e.querySelectorAll('button,[role=button],a')].find(b => KAPAT_YAZI.test(b.textContent.trim()) || /kapat|close/i.test((b.getAttribute('aria-label') || '') + ' ' + (b.title || '')));
  const stat = { kapatilan: 0, otomatik: 0, tasmaDuzeltme: 0, zorla: 0 };
  function kapat(e) {
    if (!e?.isConnected) return true;
    const b = dugme(e); if (b) { try { b.click(); } catch {} }
    if (!gorunur(e)) { sira.delete(e); stat.kapatilan++; return true; }
    /* düğmesi yok / işe yaramadı: içindeki kamera/mikrofon akışlarını durdur, paneli kaldır */
    try { e.querySelectorAll('video,audio').forEach(v => { try { v.srcObject?.getTracks?.().forEach(t => t.stop()); v.pause?.(); } catch {} }); } catch {}
    if (STATIK.has(e)) { e.hidden = true; e.style.display = 'none'; } else e.remove(); /* sayfanın kendi öğesi silinmez, gizlenir */
    sira.delete(e); stat.kapatilan++; stat.zorla++; return true;
  }
  function tasma(e) {
    if (!e?.isConnected) return; const vw = innerWidth, vh = innerHeight, s = getComputedStyle(e); let d = false;
    let ust = false, alt = false; for (const c of e.querySelectorAll('*')) { const p = getComputedStyle(c).position; if (p === 'fixed' || p === 'absolute') continue; const r = c.getBoundingClientRect(); if (!r.width || !r.height) continue; if (r.top < -2) ust = true; if (r.bottom > vh + 2) alt = true; if (r.right > vw + 2 && r.width > vw * 0.5 && !c.dataset.pnSig) { c.style.maxWidth = '100%'; c.dataset.pnSig = '1'; d = true; } }
    if ((ust || alt || e.scrollHeight > e.clientHeight + 2) && !/auto|scroll/.test(s.overflowY)) { e.style.overflowY = 'auto'; e.style.overscrollBehavior = 'contain'; e.style.webkitOverflowScrolling = 'touch'; d = true; }
    if (ust) { if (s.display === 'grid') e.style.alignContent = 'start'; else if (s.display === 'flex' && s.flexDirection.startsWith('column')) e.style.justifyContent = 'flex-start'; else if (s.display === 'flex') e.style.alignItems = 'flex-start'; d = true; }
    if (d) stat.tasmaDuzeltme++;
  }
  let bekle = 0;
  function tara() {
    const A = acik(); for (const e of A) if (!sira.has(e)) sira.set(e, ++n);
    for (const e of [...sira.keys()]) if (!A.includes(e)) sira.delete(e);
    const S = [...sira.entries()].sort((a, b) => a[1] - b[1]).map(x => x[0]);
    if (S.length > 1) for (const e of S.slice(0, -1)) { stat.otomatik++; kapat(e); } /* en yenisi kalır */
    const son = S.at(-1); if (son) { tasma(son); setTimeout(() => tasma(son), 600); }
  }
  const zamanla = () => { clearTimeout(bekle); bekle = setTimeout(tara, 80); };
  new MutationObserver(zamanla).observe(document.body, { childList: true, attributes: true, attributeFilter: ['style', 'class', 'hidden'], subtree: false });
  /* gövdenin çocuklarının içi değişince (panel içerik yükledi) taşmayı yeniden ölç */
  new MutationObserver(() => { const son = [...sira.entries()].sort((a, b) => a[1] - b[1]).at(-1)?.[0]; if (son) { clearTimeout(tasma.t); tasma.t = setTimeout(() => tasma(son), 300); } }).observe(document.body, { childList: true, subtree: true });
  addEventListener('resize', () => { const son = [...sira.keys()].at(-1); if (son) tasma(son); });
  addEventListener('keydown', e => { if (e.key !== 'Escape' || e.defaultPrevented) return; const S = [...sira.entries()].sort((a, b) => a[1] - b[1]); if (S.length) { kapat(S.at(-1)[0]); e.preventDefault(); } });
  const fold = s => String(s || '').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const _lc = localCommand;
  localCommand = t0 => {
    const f = fold(String(t0 || '').replace(/^(jarvis|satürn|saturn)\s*[,:!–-]?\s+/i, ''));
    if (/^(kapat|bunu kapat|onu kapat|kapat bunu|paneli kapat|pencereyi kapat|ekrani kapat|modulu kapat|sayfayi kapat|cik|cikis|geri|geri don|geri git|hepsini kapat|tum pencereleri kapat|tum panelleri kapat|her seyi kapat|acik panelleri kapat)$/.test(f)) {
      tara(); const S = [...sira.entries()].sort((a, b) => a[1] - b[1]).map(x => x[0]);
      if (!S.length) S.push(...kartlar());
      if (S.length) { const hepsi = /hepsini|tum |her seyi|acik panel/.test(f), L = hepsi ? S : [S.at(-1)]; const ad = L.map(e => e.getAttribute('aria-label') || e.id || String(e.className).split(' ').pop() || 'panel'); L.reverse().forEach(kapat); return `✕ Kapatıldı: ${ad.join(', ')}.`; }
    }
    return _lc(t0);
  };
  window.jarvisPencere = { acik: () => [...sira.keys()].filter(e => e.isConnected), kapat, tara, tasma, stat };
})();

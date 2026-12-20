'use strict';
/* SATÜRN 50.3 — PYTHON KUM HAVUZU + KOD AJANI (OpenHands/OpenSandbox’ın tarayıcıdaki en kısa yolu: sunucu/Docker yok, Pyodide WebAssembly).
 *  “python: print(2**10)” → yalıtılmış işçide çalışır (ağ kapalı, ana sayfa verisi yok, 90 sn sınır).
 *  “python ile çöz: …” → yapay zekâ Python yazar → çalıştırılır → hata verirse hata metniyle BİR kez düzeltir (OpenHands “CodeAct” döngüsü) → kod + gerçek çıktı. */
(() => {
  const S = { get: (k, d) => store.get('piton.' + k, null) ?? d, set: (k, v) => store.set('piton.' + k, v) };
  const fold = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/[çğıöşü]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' }[c])).replace(/['’]/g, '').replace(/\s+/g, ' ').trim();
  const guest = () => !!window.jarvisUltra?.guest?.();
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', String(t)); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 20); return msg; };
  function run(code, ms = 90000) {
    return new Promise((res, rej) => {
      let w; try { w = new Worker('py-isci.js'); } catch (e) { return rej(Error('İşçi açılamadı: ' + e.message)); }
      const to = setTimeout(() => { w.terminate(); rej(Error(`Python ${ms / 1000} sn içinde bitmedi — durduruldu (sonsuz döngü ya da ilk yüklemede yavaş internet).`)); }, ms);
      w.onmessage = e => { clearTimeout(to); w.terminate(); const L = S.get('log', []); L.push({ t: Date.now(), ok: e.data.ok, ms: Math.round(e.data.tRun || 0) }); S.set('log', L.slice(-50)); res(e.data); };
      w.onerror = e => { clearTimeout(to); w.terminate(); rej(Error('İşçi hatası: ' + (e.message || 'bilinmiyor'))); };
      w.postMessage({ code });
    });
  }
  function show(code, r, title = '🐍 PYTHON') {
    const head = `${title} ${r.ok ? '✓' : '✗'}${r.ver ? ` · Pyodide ${r.ver}` : ''}${r.tRun != null ? ` · çalışma ${Math.round(r.tRun)} ms` : ''}${r.tLoad ? ` · motor yükleme ${(r.tLoad / 1000).toFixed(1)} sn` : ''}`;
    const txt = `${head}\n— kod —\n${code.slice(0, 3000)}\n— çıktı —\n${(r.out || '').slice(-3500) || '(boş)'}${r.res ? '\n= ' + r.res : ''}${r.ok ? '' : '\nHATA: ' + r.err}`;
    if (r.img) setTimeout(() => { try { const b = [...document.querySelectorAll('#feed .msg.ai')].at(-1); if (b) b.append(el('img', { class: 'shot', src: 'data:image/png;base64,' + r.img, alt: 'Python grafiği' })); } catch {} }, 60);
    return txt;
  }
  const codeOf = t => { const m = String(t).match(/```(?:python|py)?\s*\n([\s\S]*?)```/i); return (m ? m[1] : String(t)).trim(); };
  async function solve(task) {
    const SYS = 'Sen bir Python kod ajanısın. Görevi çözen TEK bir Python 3 programı yaz; sonucu print ile Türkçe açıkla. İnternet, dosya sistemi ve input() YOK. Kullanılabilir: standart kütüphane, numpy, pandas, scipy, matplotlib (grafik için plt kullan, show çağırma). Yalnız ```python``` bloğu döndür.';
    let code = codeOf(await window.jarvisOmega.llm(SYS, task, { tier: 'complex', ms: 90000 })); let r = await run(code), fixed = false;
    if (!r.ok) { code = codeOf(await window.jarvisOmega.llm(SYS, `GÖREV: ${task}\nYAZDIĞIN KOD:\n${code}\nHATA:\n${r.err}\nHatayı düzelt, tüm kodu yeniden ver.`, { tier: 'complex', ms: 90000 })); r = await run(code); fixed = true; }
    return show(code, r, `🐍 KOD AJANI${fixed ? ' (1 düzeltme turu)' : ''}`);
  }
  const _lc = localCommand;
  localCommand = t0 => {
    if (guest()) return _lc(t0);
    const raw = String(t0 || '').trim().replace(/^(jarvis|satürn|saturn)\s*[,:!–-]?\s+/i, ''), f = fold(raw); let m;
    if ((m = raw.match(/^(?:python|py|pyton)\s*:\s*([\s\S]{1,20000})$/i))) { const code = codeOf(m[1]); return later(async () => show(code, await run(code)), '🐍 Python yalıtılmış işçide çalışıyor…'); }
    if ((m = raw.match(/^(?:python ile (?:çöz|coz|hesapla|analiz et|yap)|kod ajanı|kod ajani)\s*:\s*(.{4,2000})$/i))) return later(() => solve(m[1].trim()), '🐍 Kod ajanı Python yazıyor ve çalıştıracak…');
    if (/^(python testi|piton testi|python durumu)$/.test(f)) return later(async () => (await selfTest()).text, '🐍 Sınanıyor…');
    return _lc(t0);
  };
  async function selfTest() {
    const R = [], T = async (ad, fn) => { try { const r = await fn(); R.push({ ad, ok: !!r.ok, k: r.k || '' }); } catch (e) { R.push({ ad, ok: false, k: e.message }); } };
    await T('kod bloğu ayıklama', () => ({ ok: codeOf('Al:\n```python\nprint(1)\n```\nbitti') === 'print(1)', k: 'print(1)' }));
    await T('işçi dosyası yayında', async () => { const r = await fetch('py-isci.js', { method: 'GET' }); const t = await r.text(); return { ok: r.ok && /loadPyodide/.test(t) && /Object\.defineProperty\(self, k/.test(t), k: r.status + ' · ağ kilidi var' }; });
    const L = S.get('log', []); R.push({ ad: 'son çalıştırmalar', ok: true, k: L.length ? `${L.filter(x => x.ok).length}/${L.length} başarılı` : 'henüz yok' });
    const ok = R.filter(r => r.ok).length;
    return { R, ok, n: R.length, text: `🐍 PYTHON KUM HAVUZU TESTİ ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.ad} — ${r.k}`).join('\n') + '\nGerçek çalıştırma: “python: import numpy as np; print(np.mean([1,2,3]))”.' };
  }
  window.jarvisPiton = { run, solve, codeOf, selfTest };
})();

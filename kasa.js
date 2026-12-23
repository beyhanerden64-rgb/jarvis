'use strict';
/* SATÜRN 42.4 — ŞİFRELİ ANAHTAR KASASI (madde 114). Tüm betiklerden ÖNCE yüklenir.
 * API anahtarları/erişim belirteçleri yerel depoda artık AES-256-GCM ile ŞİFRELİ durur (“enc1:…”).
 * Şifre anahtarı bu cihaza bağlı, DIŞA AKTARILAMAZ (non-extractable) bir WebCrypto anahtarıdır ve IndexedDB’de saklanır:
 * yerel depo kopyalansa/yedeklense bile anahtarlar okunamaz. Çözülmüş değerler yalnız BELLEKTE tutulur.
 * Uygulamanın geri kalanı hiçbir değişiklik görmez (localStorage.getItem/setItem şeffaf çalışır).
 * Kripto ya da IndexedDB yoksa eski davranışa (şifresiz, yalnız bu cihazda) döner ve bunu dürüstçe raporlar. */
(() => {
  const RE = /^jarvisapp\.(?:key|set\.(?:ghToken|syncPass|elevenKey|haToken|pcToken|igToken|tgToken|tgBot|groqKey|orKey|freellmKey|vsKey|waToken)|yetenek\.haToken)$/; /* 55.1: Home Assistant anahtarı da şifreli (bridgeKey bilerek dışarıda: erken okunursa yenisi üretilip PC eşleşmesi bozulur; yedeğe zaten girmiyor) */
  const P = 'enc1:';
  const SP = Storage.prototype, gI = SP.getItem, sI = SP.setItem, rI = SP.removeItem;
  const mem = new Map(), st = { mode: 'hazırlanıyor', n: 0, fail: [], migrated: 0, t: 0 };
  let ok = !!(window.crypto?.subtle && window.indexedDB), K = null, ready = false;
  const isLS = s => { try { return s === window.localStorage; } catch { return false; } };
  const b64 = u => { let s = ''; for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); };
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const timeout = (p, ms) => Promise.race([p, new Promise((_, j) => setTimeout(() => j(Error('zaman aşımı')), ms))]);

  function idb() { return new Promise((res, rej) => { const r = indexedDB.open('saturn-kasa', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error || Error('IndexedDB açılamadı')); }); }
  function tx(db, mode, fn) { return new Promise((res, rej) => { const t = db.transaction('k', mode), q = fn(t.objectStore('k')); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error || Error('iptal')); }); }
  async function deviceKey() {
    const db = await idb(); let k = await tx(db, 'readonly', s => s.get('aes'));
    if (!k) { k = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); await tx(db, 'readwrite', s => s.put(k, 'aes')); }
    return k;
  }
  async function enc(plain) { const iv = crypto.getRandomValues(new Uint8Array(12)), ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, K, new TextEncoder().encode(plain))); const u = new Uint8Array(12 + ct.length); u.set(iv); u.set(ct, 12); return P + b64(u); }
  async function dec(sealed) { const u = unb64(sealed.slice(P.length)); return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, K, u.slice(12))); }

  const pending = new Map();
  function seal(k, v) {
    const job = (async () => {
      try { await kp; if (!ok || !K) throw Error('kasa yok'); const s = await enc(v); if (mem.get(k) === v) sI.call(localStorage, k, s); }
      catch { try { if (mem.get(k) === v) sI.call(localStorage, k, v); } catch {} } // şifrelenemezse anahtar KAYBOLMASIN
    })();
    pending.set(k, job); return job;
  }

  SP.getItem = function (k) {
    if (isLS(this) && RE.test(k)) { if (mem.has(k)) return mem.get(k); const v = gI.call(this, k); return v != null && v.startsWith(P) ? null : v; }
    return gI.call(this, k);
  };
  SP.setItem = function (k, v) {
    if (isLS(this) && RE.test(k) && ok) { v = String(v); mem.set(k, v); seal(k, v); return; }
    return sI.call(this, k, v);
  };
  SP.removeItem = function (k) { if (isLS(this) && RE.test(k)) mem.delete(k); return rI.call(this, k); };

  const kp = ok ? timeout(deviceKey(), 5000).then(k => { K = k; }).catch(e => { ok = false; st.mode = 'şifresiz (' + (e.message || 'kasa açılamadı') + ')'; }) : Promise.resolve().then(() => { st.mode = 'şifresiz (tarayıcı WebCrypto/IndexedDB vermiyor)'; });

  function fill() { // ayar kutuları kasa hazır olmadan boş doldurulduysa çözülmüş değeri yaz
    for (const [k, v] of mem) { const id = k.replace(/^jarvisapp\.(?:set\.)?/, ''); const el = document.getElementById(id); let pv = ''; try { pv = JSON.parse(v); } catch { pv = v; } if (el && 'value' in el && !el.value && pv) el.value = pv; }
  }
  window.jarvisKasaReady = (async () => {
    await kp;
    if (!ok) { for (const [k, v] of mem) try { sI.call(localStorage, k, v); } catch {} return; }
    const keys = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (RE.test(k)) keys.push(k); }
    for (const k of keys) {
      if (mem.has(k)) continue; const v = gI.call(localStorage, k); if (v == null) continue;
      if (v.startsWith(P)) { try { mem.set(k, await dec(v)); } catch { st.fail.push(k.replace('jarvisapp.', '')); } }
      else { mem.set(k, v); await seal(k, v); st.migrated++; } // eski şifresiz anahtar → şifrele
    }
    ready = true; st.mode = 'şifreli (AES-256-GCM, cihaza bağlı anahtar)'; st.n = mem.size; st.t = Date.now();
    try { fill(); } catch {} addEventListener('load', () => { try { fill(); } catch {} });
    setTimeout(() => { try { fill(); } catch {} }, 1500);
  })().catch(() => {});

  window.jarvisKasa = {
    status: () => ({ ...st, ready, ok, sealed: (() => { let n = 0; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (RE.test(k) && (gI.call(localStorage, k) || '').startsWith(P)) n++; } return n; })(), plain: (() => { let n = 0; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (RE.test(k) && !(gI.call(localStorage, k) || '').startsWith(P)) n++; } return n; })() }),
    raw: k => gI.call(localStorage, k), flush: () => Promise.all([...pending.values()]), RE, values: () => [...mem.entries()].map(([k, v]) => { try { return [k, JSON.parse(v)]; } catch { return [k, v]; } }).filter(([, v]) => v && String(v).length >= 8)
  };
})();

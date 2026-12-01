'use strict';
/* SATÜRN 45.9 — DİJİTAL İKİZ ÖNYÜKLEYİCİ. Yalnız gizli “ikiz” çerçevesinde (?ikiz=1) çalışır; normal uygulamada hiçbir şey yapmaz.
 * İkiz, gerçek Satürn’ün verilerinin BELLEKTEKİ kopyasıyla açılır: depolama, IndexedDB ve dışarıya yazan ağ istekleri gerçeğe dokunamaz.
 * Böylece bir komut ya da değişiklik gerçek sisteme dokunmadan denenir; çerçeve kapanınca her şey silinir. */
(() => {
  let parent = null; try { parent = window.parent !== window && window.parent.location.origin === location.origin ? window.parent : null; } catch {}
  if (!/[?&]ikiz=1\b/.test(location.search) || !parent) return;
  const mem = new Map(), keys = new Set();
  try { const src = parent.localStorage; for (let i = 0; i < src.length; i++) { const k = src.key(i); mem.set(k, src.getItem(k)); } } catch {}
  const mk = (M, track) => ({ getItem: k => (M.has(String(k)) ? M.get(String(k)) : null), setItem: (k, v) => { M.set(String(k), String(v)); if (track) keys.add(String(k)); }, removeItem: k => { M.delete(String(k)); if (track) keys.add(String(k)); }, clear: () => M.clear(), key: i => [...M.keys()][i] ?? null, get length() { return M.size; } });
  const ses = new Map([['jarvis.booted', '1']]);
  try { Object.defineProperty(window, 'localStorage', { value: mk(mem, true), configurable: true }); } catch {}
  try { Object.defineProperty(window, 'sessionStorage', { value: mk(ses, false), configurable: true }); } catch {}
  try { Object.defineProperty(window, 'indexedDB', { value: undefined, configurable: true }); } catch {}
  const f0 = window.fetch.bind(window);
  window.fetch = (u, o = {}) => { const m = String(o.method || (u && u.method) || 'GET').toUpperCase(); if (m !== 'GET' && m !== 'HEAD' && !/generativelanguage|groq|openrouter|r\.jina\.ai/.test(String(u && u.url || u))) return Promise.reject(Error('DİJİTAL İKİZ: dışarıya yazan istek engellendi (gerçek sisteme dokunulmaz)')); return f0(u, o); };
  window.open = () => null;
  const synth = { speaking: false, pending: false, paused: false, speak() {}, cancel() {}, pause() {}, resume() {}, getVoices: () => [], addEventListener() {}, removeEventListener() {} };
  try { Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true }); } catch {}
  try { navigator.vibrate = () => false; } catch {}
  try { if (navigator.serviceWorker) Object.defineProperty(navigator.serviceWorker, 'register', { value: () => Promise.reject(Error('ikiz')), configurable: true }); } catch {}
  window.confirm = () => false; window.alert = () => {}; window.prompt = () => null;
  window.__IKIZ = { keys, mem, changed: () => [...keys].filter(k => { let v0 = null; try { v0 = parent.localStorage.getItem(k); } catch {} return v0 !== mem.get(k); }) };
})();

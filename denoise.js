'use strict';
/* SATÜRN 52.43 — SİNİRSEL GÜRÜLTÜ TEMİZLEYİCİ (RNNoise, Xiph — BSD-3; WebAssembly derlemesi jitsi/rnnoise-wasm — Apache-2.0; 110 KB, cihazda)
 * Ses kaydı Gemini'ye yazıya çevrilmek üzere gitmeden önce klima/vantilatör/uğultu/trafik gibi gürültüler temizlenir → kliniğin gürültüsünde
 * daha doğru anlama. Konuşmanın kendisine dokunmaz; yüklenemezse kayıt olduğu gibi gönderilir.
 * Komutlar: “gürültü temizleyici durum / kapat / aç”. */
(() => {
  const V = (document.querySelector('script[src*="denoise.js"]')?.getAttribute('src') || '').match(/v=([\d.]+)/)?.[1] || '1';
  const S = { get: (k, d) => store.get('denoise.' + k, null) ?? d, set: (k, v) => store.set('denoise.' + k, v) };
  let E = null, mem = null, st = 0, ptr = 0, err = '', loading = null;
  async function load() {
    if (E || loading || !S.get('acik', true) || typeof WebAssembly === 'undefined') return loading;
    loading = (async () => {
      try {
        const bytes = await (await fetch('vad/rnnoise.wasm?v=' + V)).arrayBuffer();
        const imp = { a: { a: n => { try { mem.grow(Math.ceil((n - mem.buffer.byteLength) / 65536)); return 1; } catch { return 0; } }, b: (d, s, n) => new Uint8Array(mem.buffer).copyWithin(d, s, s + n) } };
        const { instance } = await WebAssembly.instantiate(bytes, imp); E = instance.exports; mem = E.c; E.d(); ptr = E.g(480 * 4);
      } catch (e) { err = e.message; E = null; } finally { loading = null; }
    })(); return loading;
  }
  const resample = (x, from, to) => { if (from === to) return x; const r = from / to, n = Math.floor(x.length / r), y = new Float32Array(n); for (let i = 0; i < n; i++) { const p = i * r, j = Math.floor(p), f = p - j; y[i] = x[j] * (1 - f) + (x[j + 1] ?? x[j]) * f; } return y; };
  /* bütün kaydı temizler (çevrimdışı; 10 sn ses ≈ 40 ms) — parçalar birleştirilip tek parça döner */
  function clean(chunks, rate) {
    if (!E || !S.get('acik', true)) return chunks;
    try {
      const n = chunks.reduce((s, c) => s + c.length, 0), all = new Float32Array(n); let o = 0; for (const c of chunks) { all.set(c, o); o += c.length; }
      const x = resample(all, rate, 48000), y = new Float32Array(x.length);
      if (st) E.h(st); st = E.f(0);
      for (let i = 0; i + 480 <= x.length; i += 480) { const H = new Float32Array(mem.buffer, ptr, 480); for (let k = 0; k < 480; k++) H[k] = x[i + k] * 32768; E.j(st, ptr, ptr); const H2 = new Float32Array(mem.buffer, ptr, 480); for (let k = 0; k < 480; k++) y[i + k] = H2[k] / 32768; }
      const out = resample(y, 48000, rate); return [out];
    } catch (e) { err = e.message; return chunks; }
  }
  window.jarvisDenoise = { get ready() { return !!E && S.get('acik', true); }, get err() { return err; }, load, clean };
  setTimeout(load, 3000);
  const _lc = localCommand;
  localCommand = t0 => {
    const f = fold(String(t0 || '')).replace(/[?!.]+$/, '').replace(/^(saturn|jarvis)[, ]+/, '').trim();
    if (/^gurultu temizleyici(si)? (durum|durumu)$/.test(f)) return `🔇 Sinirsel gürültü temizleyici (RNNoise, açık kaynak): ${!S.get('acik', true) ? 'KAPALI' : E ? 'HAZIR — ses kaydı yazıya çevrilmeden önce klima/uğultu/trafik gürültüsü temizlenir' : err ? 'yüklenemedi (' + err + ')' : 'yükleniyor'}.`;
    if (/^gurultu temizleyici(si)?(ni)? (kapat|kapali)$/.test(f)) { S.set('acik', false); return 'Gürültü temizleyici kapalı; kayıt olduğu gibi gönderilecek.'; }
    if (/^gurultu temizleyici(si)?(ni)? (ac|acik)$/.test(f)) { S.set('acik', true); load(); return 'Gürültü temizleyici açılıyor.'; }
    return _lc(t0);
  };
})();

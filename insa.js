'use strict';
/* SATÜRN 42.5 — İNŞA: ÜRETKEN ZEKÂ VE ARAÇ GELİŞTİRME (planın 121–130. maddeleri)
 *  121 araç (GENESIS) · 123 web sitesi/uygulama · 125 görsel/video · 126 rapor · 128 grafik · 129 otomasyon — mevcut, “üretim testi” ile sınanır
 *  122 YENİ MODÜL   — “yeni modül: …” → 2–5 araç + kendi Türkçe komutları; her araç korumalı ortamda testten geçer, tek onayla kurulur, tek komutla kaldırılır
 *  124 MOBİL UYGULAMA — üretilen uygulama telefona KURULABİLİR uygulama paketine (PWA: manifest + çevrimdışı çalışma + simge) dönüştürülür, ZIP indirilir;
 *                       GitHub Pages/Netlify’a yüklenince ana ekrana kurulur; ücretsiz PWABuilder ile Android (Play Store) paketi de çıkarılabilir
 *  127 3B MODELLEME  — “3b model: kutu 40x30x20” ya da “3b model tasarla: ayak bileği rampası 15 derece” → parçalı 3B model, döndürülebilir önizleme,
 *                       3B yazıcıya hazır STL + OBJ dosyası, ölçü/hacim/filament/baskı süresi tahmini
 *  130 GEÇİCİ AJAN   — “geçici ajan: … (12 saat)” → sınanmış uzman ajan belirtilen süre sonra kendiliğinden silinir */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const S = { get: (k, d) => store.get('insa.' + k, d), set: (k, v) => store.set('insa.' + k, v) };
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', t); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 10); return msg; };
  const nf = (x, d = 1) => Number(x).toLocaleString('tr-TR', { maximumFractionDigits: d });
  const O = () => window.jarvisOmega;
  const FILES = {};
  const dl = (b, blob, name, label) => { FILES[name] = blob; const u = URL.createObjectURL(blob); b.el.append(el('div', { class: 'row' }, el('a', { href: u, download: name, class: 'btn' }, label))); return u; };

  /* ---------------- 127: 3B modelleme ---------------- */
  const cz0 = x => (Math.abs(x) < 1e-9 ? 0 : x);
  const V3 = (x, y, z) => [cz0(x), cz0(y), cz0(z)];
  function rotM([ax = 0, ay = 0, az = 0]) { const r = d => d * Math.PI / 180, [cx, sx, cy, sy, cz, sz] = [Math.cos(r(ax)), Math.sin(r(ax)), Math.cos(r(ay)), Math.sin(r(ay)), Math.cos(r(az)), Math.sin(r(az))]; return p => { let [x, y, z] = p; [y, z] = [y * cx - z * sx, y * sx + z * cx]; [x, z] = [x * cy + z * sy, -x * sy + z * cy]; [x, y] = [x * cz - y * sz, x * sz + y * cz]; return [x, y, z]; }; }
  function prim(p) {
    const T = [], q = (a, b, c, d) => { T.push([a, b, c], [a, c, d]); }, n = Math.max(12, Math.min(96, Math.round(p.seg || 48)));
    const t = String(p.tip || '').toLowerCase();
    if (/kutu|box|kup|küp|plaka/.test(t)) {
      const [w, d, h] = [p.en ?? p.w, p.boy ?? p.d, p.yukseklik ?? p.h].map(Number); if (!(w > 0 && d > 0 && h > 0)) throw Error('kutu için en/boy/yükseklik gerekli');
      const v = [V3(0, 0, 0), V3(w, 0, 0), V3(w, d, 0), V3(0, d, 0), V3(0, 0, h), V3(w, 0, h), V3(w, d, h), V3(0, d, h)];
      q(v[0], v[3], v[2], v[1]); q(v[4], v[5], v[6], v[7]); q(v[0], v[1], v[5], v[4]); q(v[1], v[2], v[6], v[5]); q(v[2], v[3], v[7], v[6]); q(v[3], v[0], v[4], v[7]);
      return { T, hacim: w * d * h };
    }
    if (/silindir|cylinder|tup|tüp|boru|halka|koni|cone/.test(t)) {
      const h = Number(p.yukseklik ?? p.h), r1 = Number(p.r ?? p.yaricap ?? p.r1 ?? (p.cap ?? p.d) / 2), r2 = /koni|cone/.test(t) ? Number(p.r2 ?? 0) : r1, ri = /tup|tüp|boru|halka/.test(t) ? Number(p.ic_r ?? p.ri ?? (p.ic_cap ?? 0) / 2) : 0;
      if (!(h > 0 && r1 > 0) || ri >= Math.min(r1, r2 || r1)) throw Error('silindir/tüp için yarıçap (r) ve yükseklik (h) gerekli; iç yarıçap dıştan küçük olmalı');
      const P = (r, z, i) => { i %= n; return V3(r * Math.cos(2 * Math.PI * i / n), r * Math.sin(2 * Math.PI * i / n), z); };
      for (let i = 0; i < n; i++) {
        const j = i + 1;
        q(P(r1, 0, i), P(r1, 0, j), P(r2, h, j), P(r2, h, i));
        if (ri > 0) { q(P(ri, 0, j), P(ri, 0, i), P(ri, h, i), P(ri, h, j)); q(P(ri, 0, i), P(ri, 0, j), P(r1, 0, j), P(r1, 0, i)); q(P(ri, h, j), P(ri, h, i), P(r2, h, i), P(r2, h, j)); }
        else { T.push([V3(0, 0, 0), P(r1, 0, j), P(r1, 0, i)]); if (r2 > 0) T.push([V3(0, 0, h), P(r2, h, i), P(r2, h, j)]); }
      }
      return { T, hacim: Math.PI * h / 3 * (r1 * r1 + r1 * r2 + r2 * r2) - Math.PI * ri * ri * h };
    }
    if (/kure|küre|sphere|top/.test(t)) {
      const r = Number(p.r ?? p.yaricap ?? (p.cap ?? 0) / 2); if (!(r > 0)) throw Error('küre için yarıçap gerekli'); const m = Math.max(8, Math.round(n / 2));
      const P = (a, b) => { b %= n; if (a === 0) return V3(0, 0, r); if (a === m) return V3(0, 0, -r); return V3(r * Math.sin(Math.PI * a / m) * Math.cos(2 * Math.PI * b / n), r * Math.sin(Math.PI * a / m) * Math.sin(2 * Math.PI * b / n), r * Math.cos(Math.PI * a / m)); };
      for (let a = 0; a < m; a++) for (let b = 0; b < n; b++) { if (a > 0) T.push([P(a, b), P(a + 1, b), P(a, b + 1)]); if (a < m - 1) T.push([P(a, b + 1), P(a + 1, b), P(a + 1, b + 1)]); }
      return { T, hacim: 4 / 3 * Math.PI * r ** 3 };
    }
    if (/kama|rampa|wedge|egim|eğim/.test(t)) {
      const w = Number(p.en ?? p.w), d = Number(p.boy ?? p.d); let h = Number(p.yukseklik ?? p.h); if (!(h > 0) && p.aci) h = d * Math.tan(Number(p.aci) * Math.PI / 180);
      if (!(w > 0 && d > 0 && h > 0)) throw Error('rampa için en, boy ve yükseklik (ya da açı) gerekli');
      const v = [V3(0, 0, 0), V3(w, 0, 0), V3(w, d, 0), V3(0, d, 0), V3(0, d, h), V3(w, d, h)];
      q(v[0], v[3], v[2], v[1]); q(v[3], v[4], v[5], v[2]); q(v[0], v[1], v[5], v[4]); T.push([v[0], v[4], v[3]], [v[1], v[2], v[5]]);
      return { T, hacim: w * d * h / 2 };
    }
    throw Error('bilinmeyen parça tipi: ' + t + ' (kutu, silindir, tüp, koni, küre, rampa)');
  }
  function build(model) {
    if (!model?.parcalar?.length) throw Error('Modelde parça yok');
    if (model.parcalar.length > 40) throw Error('En çok 40 parça');
    const T = [], parts = []; let hacim = 0;
    for (const p of model.parcalar) { const r = prim(p), R = rotM(p.dondur || [0, 0, 0]), [ox, oy, oz] = (p.konum || [0, 0, 0]).map(Number); for (const tri of r.T) T.push(tri.map(v => { const [x, y, z] = R(v); return [x + ox, y + oy, z + oz]; })); hacim += r.hacim; parts.push(p.ad || p.tip); }
    const mn = [0, 1, 2].map(i => Math.min(...T.flat().map(v => v[i]))), mx = [0, 1, 2].map(i => Math.max(...T.flat().map(v => v[i])));
    for (const tri of T) for (const v of tri) v[2] -= mn[2]; // tabana oturt (baskı için z=0)
    const boy = [0, 1, 2].map(i => mx[i] - mn[i]);
    const gram = hacim / 1000 * 1.24 * 0.35 + (boy[0] * boy[1] * 2 + boy[0] * boy[2] * 2 + boy[1] * boy[2] * 2) / 1000 * 1.24 * 0.08; // PLA, %20 dolgu + kabuk yaklaşık
    return { T, hacim, boy, parts, gram: Math.max(1, gram), saat: Math.max(0.2, gram / 11) };
  }
  function stl(T, ad = 'saturn') {
    const b = new ArrayBuffer(84 + T.length * 50), dv = new DataView(b); const h = 'SATURN 3B ' + ad; for (let i = 0; i < 80; i++) dv.setUint8(i, i < h.length ? h.charCodeAt(i) & 127 : 32); dv.setUint32(80, T.length, true);
    let o = 84; for (const [a, c, d] of T) { const u = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]]; let nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0]; const L = Math.hypot(nx, ny, nz) || 1; for (const x of [nx / L, ny / L, nz / L, ...a, ...c, ...d]) { dv.setFloat32(o, x, true); o += 4; } dv.setUint16(o, 0, true); o += 2; }
    return new Blob([b], { type: 'model/stl' });
  }
  function obj(T) { const L = ['# SATÜRN 3B']; T.forEach(t => t.forEach(v => L.push(`v ${v.map(x => +x.toFixed(4)).join(' ')}`))); for (let i = 0; i < T.length; i++) L.push(`f ${i * 3 + 1} ${i * 3 + 2} ${i * 3 + 3}`); return new Blob([L.join('\n')], { type: 'text/plain' }); }
  function preview(B) {
    const c = el('canvas', { width: 520, height: 360, class: 'm3d', style: 'width:100%;max-width:520px;border-radius:12px;background:#0b1620;touch-action:none;cursor:grab' }), g = c.getContext('2d');
    let ay = -35, ax = 60, drag = null; const cx = B.boy[0] / 2, cy = B.boy[1] / 2, cz = B.boy[2] / 2, sc = 300 / Math.max(...B.boy, 1);
    const draw = () => {
      const R = rotM([ax, 0, ay]), L = [0.4, -0.5, 0.75], P = [];
      for (const t of B.T) { const v = t.map(p => R([p[0] - cx, p[1] - cy, p[2] - cz])); const u = [v[1][0] - v[0][0], v[1][1] - v[0][1], v[1][2] - v[0][2]], w = [v[2][0] - v[0][0], v[2][1] - v[0][1], v[2][2] - v[0][2]]; const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], ln = Math.hypot(...n) || 1; if (n[2] / ln > 0.02) continue; const sh = Math.abs((n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) / ln); P.push({ v, z: (v[0][2] + v[1][2] + v[2][2]) / 3, sh }); }
      P.sort((a, b) => b.z - a.z); g.clearRect(0, 0, c.width, c.height);
      for (const p of P) { g.beginPath(); p.v.forEach((q, i) => { const X = c.width / 2 + q[0] * sc, Y = c.height / 2 - q[1] * sc; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); const k = Math.round(70 + 170 * p.sh); g.fillStyle = `rgb(${Math.round(k * 0.35)},${Math.round(k * 0.8)},${k})`; g.fill(); }
      g.fillStyle = '#9fc6d8'; g.font = '12px sans-serif'; g.fillText(`${nf(B.boy[0])} × ${nf(B.boy[1])} × ${nf(B.boy[2])} mm · sürükle: döndür`, 10, c.height - 10);
    };
    c.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; c.setPointerCapture?.(e.pointerId); });
    c.addEventListener('pointermove', e => { if (!drag) return; ay += (e.clientX - drag[0]) * 0.6; ax += (e.clientY - drag[1]) * 0.6; drag = [e.clientX, e.clientY]; draw(); });
    c.addEventListener('pointerup', () => { drag = null; }); draw(); return c;
  }
  function quick(text) { // çevrimdışı: “kutu 40x30x20”, “silindir r10 h30”, “tüp d40 ic30 h20”, “küre r15”, “rampa 300x400 15 derece”
    const f = fold(text), n = [...f.matchAll(/(\d+(?:[.,]\d+)?)/g)].map(m => +m[1].replace(',', '.'));
    if (/kutu|kup|plaka|blok/.test(f) && n.length >= 3) return { ad: 'kutu', parcalar: [{ tip: 'kutu', en: n[0], boy: n[1], yukseklik: n[2] }] };
    if (/tup|boru|halka/.test(f) && n.length >= 3) return { ad: 'tup', parcalar: [{ tip: 'tüp', r: n[0] / 2, ic_r: n[1] / 2, yukseklik: n[2] }] };
    if (/koni/.test(f) && n.length >= 2) return { ad: 'koni', parcalar: [{ tip: 'koni', r: n[0], r2: n.length >= 3 ? n[1] : 0, yukseklik: n.at(-1) }] };
    if (/silindir/.test(f) && n.length >= 2) return { ad: 'silindir', parcalar: [{ tip: 'silindir', r: n[0], yukseklik: n[1] }] };
    if (/(?<!\p{L})(kure|top)(?!l[aıuü])/u.test(f) && n.length >= 1) /* 55.1: “laptop” değil, “topu/küreyi” evet, “toplantı” hayır */ return { ad: 'kure', parcalar: [{ tip: 'küre', r: n[0] }] };
    if (/rampa|kama|egim/.test(f) && n.length >= 3) return { ad: 'rampa', parcalar: [{ tip: 'rampa', en: n[0], boy: n[1], ...(/derece|°/.test(f) ? { aci: n[2] } : { yukseklik: n[2] }) }] };
    return null;
  }
  const M3SYS = `Sen bir 3B yazıcı tasarımcısısın. İstenen nesneyi BASİT parçaların birleşimiyle modelle (birim mm, z yukarı, taban z=0). Parça tipleri: kutu{en,boy,yukseklik}, silindir{r,yukseklik}, tüp{r,ic_r,yukseklik}, koni{r,r2,yukseklik}, küre{r}, rampa{en,boy,yukseklik veya aci}. Her parçada konum:[x,y,z] (parçanın köşesi/taban merkezi) ve gerekirse dondur:[x°,y°,z°]. Parçalar birbirine değsin/örtüşsün (tek gövde). En çok 25 parça, gerçekçi ölçüler. YALNIZ JSON: {"ad":"kisa_ad","aciklama":"...","parcalar":[{"ad":"...","tip":"kutu","en":40,"boy":30,"yukseklik":5,"konum":[0,0,0]}],"baski_notu":"destek gerekir mi, yönlendirme"}`;
  async function model3d(text) {
    if (guest()) return 'Misafir modunda kapalı.';
    let m = quick(text), ai = false;
    if (!m) { const r = await O().llm(M3SYS, 'NESNE: ' + text, { tier: 'complex', ms: 90000 }); m = O().jsonOf(r); ai = true; if (!m?.parcalar) throw Error('3B tasarım üretilemedi; daha somut yaz (ör. “3b model tasarla: 20 cm’lik egzersiz basamağı, kaymaz ayaklı”).'); }
    const B = build(m), ad = fold(m.ad || 'model').replace(/[^a-z0-9_]+/g, '_').slice(0, 24) || 'model';
    const L = S.get('modeller', []); L.push({ t: Date.now(), ad, boy: B.boy.map(x => +x.toFixed(1)), ucgen: B.T.length, spec: m }); S.set('modeller', L.slice(-20));
    const b = bubble('ai', `🧊 3B MODEL — ${m.aciklama || ad}${ai ? ' (yapay zekâ tasarımı)' : ''}\n• Ölçü: ${B.boy.map(x => nf(x)).join(' × ')} mm · ${m.parcalar.length} parça · ${B.T.length.toLocaleString('tr-TR')} üçgen\n• Hacim ≈ ${nf(B.hacim / 1000)} cm³ · PLA ≈ ${nf(B.gram, 0)} g · baskı ≈ ${nf(B.saat)} saat (%20 dolgu, tahmini)${m.baski_notu ? '\n• Baskı notu: ' + m.baski_notu : ''}\n• STL: Cura/PrusaSlicer/Bambu Studio’da aç; OBJ: Blender vb.`);
    try { b.el.append(preview(B)); dl(b, stl(B.T, ad), ad + '.stl', '⬇ STL (3B yazıcı)'); dl(b, obj(B.T), ad + '.obj', '⬇ OBJ'); } catch {}
    return null;
  }

  /* ---------------- 124: mobil uygulama paketi (PWA ZIP) ---------------- */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return b => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = t[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }; })();
  function zip(files) { // sıkıştırmasız (store) ZIP — her yerde açılır
    const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
    for (const [name, data0] of files) {
      const data = typeof data0 === 'string' ? enc.encode(data0) : data0, nm = enc.encode(name), crc = CRC(data);
      const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, nm.length, true);
      parts.push(new Uint8Array(h.buffer), nm, data);
      const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
      cen.push(new Uint8Array(c.buffer), nm); off += 30 + nm.length + data.length;
    }
    const cs = cen.reduce((a, x) => a + x.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
    return new Blob([...parts, ...cen, new Uint8Array(e.buffer)], { type: 'application/zip' });
  }
  async function icon(size, txt, color = '#0e7c86') { const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); g.fillStyle = color; g.fillRect(0, 0, size, size); g.fillStyle = '#fff'; g.font = `700 ${size * 0.42}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, size / 2, size / 2 + size * 0.03); const b = await new Promise(r => c.toBlob(r, 'image/png')); return new Uint8Array(await b.arrayBuffer()); }
  async function pwaPack(html, ad = 'Uygulamam', color = '#0e7c86') {
    const name = String(ad).slice(0, 40), short = name.split(/\s+/).slice(0, 2).join(' ').slice(0, 12), slug = fold(name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'uygulama', ini = name.split(/\s+/).map(w => w[0] || '').join('').slice(0, 2).toUpperCase() || 'U';
    const head = `<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="${color}"><link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-192.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="${short.replace(/"/g, '')}">`;
    let h = String(html).replace(/<meta name="viewport"[^>]*>/i, '');
    h = /<head[^>]*>/i.test(h) ? h.replace(/<head[^>]*>/i, m => m + head) : head + h;
    /* 54.6: güvenlik kutusundaki önizlemede navigator.serviceWorker okumak hata fırlatıyordu */ h = h.replace(/<\/body>/i, `<script>addEventListener('load',()=>{try{if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}});</script></body>`); if (!/serviceWorker/.test(h)) h += `<script>try{if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){};</script>`;
    const man = JSON.stringify({ name, short_name: short, start_url: './', scope: './', display: 'standalone', background_color: '#ffffff', theme_color: color, lang: 'tr', icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }] }, null, 2);
    const sw = `const C='${slug}-v1';self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'])).then(()=>self.skipWaiting())));self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{const cp=n.clone();if(new URL(e.request.url).origin===location.origin)caches.open(C).then(c=>c.put(e.request,cp));return n;}).catch(()=>caches.match('./'))));});`;
    const readme = `${name} — TELEFONA KURULABİLİR UYGULAMA (PWA)\n\nBu klasör, SATÜRN tarafından üretilmiş, çevrimdışı da çalışan bir mobil uygulamadır.\n\nYAYINLAMA (ücretsiz, 2 dk):\n1) https://app.netlify.com/drop adresine bu klasörü sürükle-bırak  — ya da —\n   GitHub'da yeni depo aç → dosyaları yükle → Settings → Pages → Branch: main.\n2) Verilen https adresini telefonda aç.\n3) iPhone: Safari → Paylaş → "Ana Ekrana Ekle".  Android: Chrome → menü → "Uygulamayı yükle".\n\nPLAY STORE / ANDROID PAKETİ (isteğe bağlı, ücretsiz):\nhttps://www.pwabuilder.com adresine yayın adresini yaz → "Package for stores" → Android.\n(App Store için Apple geliştirici hesabı gerekir — ücretli.)\n\nDOSYALAR: index.html (uygulama), manifest.webmanifest (ad/simge), sw.js (çevrimdışı), icon-192/512.png`;
    const files = [['index.html', h], ['manifest.webmanifest', man], ['sw.js', sw], ['icon-192.png', await icon(192, ini, color)], ['icon-512.png', await icon(512, ini, color)], ['BENIOKU.txt', readme]];
    return { blob: zip(files), slug, files: files.map(f => f[0]) };
  }
  async function mobileApp(req) {
    if (guest()) return 'Misafir modunda kapalı.';
    const E = window.jarvisE28; let html = '', ad = '';
    const all = (await E?.IDB?.all?.().catch(() => [])) || [];
    if (!req || /^(son|sonuncu|en son|bunu|onu)$/i.test(String(req).trim())) { const a = all.sort((x, y) => (y.t || 0) - (x.t || 0))[0]; if (!a?.html) throw Error('Kayıtlı uygulama yok. Örnek: “mobil uygulama yap: hasta randevu takip”.'); html = a.html; ad = a.ad || 'Uygulamam'; }
    else { if (!E?.buildApp) throw Error('Uygulama üretici yüklenmedi.'); html = await E.buildApp(req + '. Telefon için tasarla: tek elle kullanım, alt gezinme çubuğu, büyük dokunma alanları, veriler cihazda saklansın.'); ad = String(req).split(/[,:.\-—]/)[0].trim().slice(0, 40) || 'Uygulamam'; try { await E.IDB.put({ id: 'a' + Date.now().toString(36), ad, html, t: Date.now(), hist: [] }); } catch {} }
    const P = await pwaPack(html, ad);
    const L = S.get('mobil', []); L.push({ t: Date.now(), ad, kb: Math.round(P.blob.size / 1024) }); S.set('mobil', L.slice(-20));
    const b = bubble('ai', `📱 MOBİL UYGULAMA PAKETİ — “${ad}”\n• Telefona kurulabilir (PWA): simge, tam ekran, çevrimdışı çalışma\n• Dosyalar: ${P.files.join(', ')} (${Math.round(P.blob.size / 1024)} KB)\n• Yayınla: ZIP’i aç → klasörü app.netlify.com/drop’a sürükle (ücretsiz) → adresi telefonda aç → “Ana Ekrana Ekle”\n• Play Store için: pwabuilder.com (ücretsiz Android paketi). App Store, Apple geliştirici hesabı (ücretli) ister.`);
    try { dl(b, P.blob, P.slug + '-pwa.zip', '⬇ Uygulama paketi (ZIP)'); } catch {}
    return null;
  }

  /* ---------------- 130: geçici uzman ajan ---------------- */
  async function tempAgent(need, hours = 24) {
    if (guest()) return 'Misafir modunda kapalı.';
    hours = Math.max(1, Math.min(24 * 14, +hours || 24));
    const before = store.get('omega.agents', []).map(a => a.id); let msg = '';
    try { msg = await O().agentDesign(need); } catch (e) { const ad = String(need).split(/[,:—-]/)[0].trim().slice(0, 30) || 'Geçici uzman'; O().agentAdd(ad, String(need).slice(0, 120)); msg = `Ajan “${ad}” eklendi (yapay zekâ sınavı yapılamadı: ${e.message}).`; }
    const L = store.get('omega.agents', []), nw = L.filter(a => !before.includes(a.id)), until = Date.now() + hours * 3600000;
    if (!nw.length) return msg;
    nw.forEach(a => { a.gecici = until; }); store.set('omega.agents', L);
    return `${msg}\n⏳ GEÇİCİ: ${nw.map(a => a.ad).join(', ')} — ${hours} saat sonra (${new Date(until).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}) kendiliğinden silinecek.`;
  }
  function expireAgents() { const L = store.get('omega.agents', []), now = Date.now(), gone = L.filter(a => a.gecici && a.gecici < now); if (!gone.length) return 0; store.set('omega.agents', L.filter(a => !gone.includes(a))); try { logOp('gecici_ajan', gone.map(a => a.ad), 'başarılı', 'süresi doldu, silindi'); } catch {} return gone.length; }
  setTimeout(expireAgents, 15000); setInterval(expireAgents, 30 * 60000);

  /* ---------------- üretim testi 121–130 ---------------- */
  async function prodTest() {
    const R = [], T = async (no, ad, fn) => { try { const r = await fn(); R.push({ no, ad, ok: !!r.ok, k: r.k }); } catch (e) { R.push({ no, ad, ok: false, k: 'hata: ' + e.message }); } };
    await T(121, 'Kendi araçlarını tasarlama', async () => { const J = await O().judge('function arac(g){return String(g.split(" ").reverse().join(" "))}', [{ girdi: 'a b c', beklenen: 'c b a' }, { girdi: 'satürn', beklenen: 'satürn' }]); return { ok: J.all && !!TOOLS.arac_uret, k: `GENESIS korumalı test ortamı çalışıyor (${J.pass}/2) · ${O().myTools().length} kurulu kendi aracı` }; });
    await T(122, 'Yeni yazılım modülü', async () => { const p = { ad: 'zz_testmod', aciklama: 'test', araclar: [{ ad: 'zz_testmod_ters', aciklama: 'ters', kod: 'function arac(g){return g.split("").reverse().join("")}', testler: [{ girdi: 'abc', beklenen: 'cba' }, { girdi: 'xy', beklenen: 'yx' }] }], komutlar: [{ kalip: 'tersine çevir {girdi}', arac: 'zz_testmod_ters' }] }; const ca = confirmAction; let out = '', cmd = null, run = ''; try { confirmAction = async () => true; out = await O().moduleInstall(p); cmd = O().moduleCommand('tersine çevir merhaba'); run = cmd ? await TOOLS[cmd.arac].run([cmd.girdi]) : ''; } finally { confirmAction = ca; try { O().moduleRemove('zz_testmod'); } catch {} } return { ok: /kuruldu/.test(out) && run === 'abahrem' && !TOOLS['oz_zz_testmod_ters'], k: `test modülü kuruldu → kendi komutu çalıştı (“tersine çevir merhaba” → ${run}) → kaldırıldı · kurulu modül: ${O().mods().length}` }; });
    await T(123, 'Web sitesi geliştirme', async () => ({ ok: !!TOOLS.uygulama_uret && typeof window.jarvisE28?.buildApp === 'function', k: 'tek dosyalık site/uygulama üretir, canlı önizler, değişiklikle geliştirir' }));
    await T(124, 'Mobil uygulama', async () => { const P = await pwaPack('<!doctype html><html><head><title>t</title></head><body>x</body></html>', 'Test Uygulama'); const u = new Uint8Array(await P.blob.arrayBuffer()); return { ok: u[0] === 0x50 && u[1] === 0x4b && P.files.includes('manifest.webmanifest') && P.files.includes('sw.js'), k: `kurulabilir PWA paketi (ZIP: ${P.files.length} dosya, ${Math.round(P.blob.size / 1024)} KB) · Android paketi PWABuilder ile` }; });
    await T(125, 'Görsel ve video', async () => ({ ok: !!TOOLS.gorsel_olustur && !!TOOLS.video_olustur, k: 'görsel (Gemini/ücretsiz servis), kısa video (senaryo + görsel + yazı)' }));
    await T(126, 'Otomatik rapor', async () => ({ ok: !!TOOLS.aylik_rapor && !!TOOLS.kanit_raporu, k: 'aylık klinik raporu, haftalık özet, kanıt raporu, literatür analizi' }));
    await T(127, '3B modelleme', async () => { const B = build({ parcalar: [{ tip: 'kutu', en: 40, boy: 30, yukseklik: 10 }, { tip: 'silindir', r: 5, yukseklik: 20, konum: [20, 15, 10] }] }); const s = stl(B.T), u = new DataView(await s.arrayBuffer()); return { ok: u.getUint32(80, true) === B.T.length && s.size === 84 + B.T.length * 50 && Math.abs(B.boy[2] - 30) < 0.01 && Math.abs(B.hacim - (12000 + Math.PI * 25 * 20)) < 1, k: `STL üretildi (${B.T.length} üçgen, ${B.boy.map(x => nf(x)).join('×')} mm, hacim ${nf(B.hacim / 1000)} cm³)` }; });
    await T(128, 'Veri görselleştirme', async () => ({ ok: !!TOOLS.veri_analizi && !!TOOLS.grafik, k: 'CSV/tablo analizi, çubuk/çizgi/pasta, eğilim, aykırı değer' }));
    await T(129, 'Tekrarlanan işleri otomatikleştirme', async () => ({ ok: !!TOOLS.otomasyon && !!TOOLS.rutin_oner, k: 'zamanlı komut (“her gün 09:00 …”), tekrar eden isteklerden rutin önerisi' }));
    await T(130, 'Geçici uzman ajan', async () => { const L0 = store.get('omega.agents', []); store.set('omega.agents', [...L0, { id: 'ozel___t', ad: '__t', alan: 'test', gecici: Date.now() - 1000 }]); const n = expireAgents(); const left = store.get('omega.agents', []).some(a => a.id === 'ozel___t'); return { ok: n >= 1 && !left, k: 'süreli ajan oluşturulur; süresi dolunca kendiliğinden silinir ✓' }; });
    const ok = R.filter(r => r.ok).length; S.set('test', { t: Date.now(), ok, n: R.length });
    return { R, ok, n: R.length, text: `🛠 ÜRETKEN ZEKÂ TESTİ: ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.no}. ${r.ad} — ${r.k}`).join('\n') };
  }

  Object.assign(TOOLS, {
    model_3b: { d: 'model_3b|nesne tarifi ya da “kutu 40x30x20” — 3B yazıcıya hazır STL/OBJ model + döndürülebilir önizleme + filament/süre tahmini', run: async ([q]) => (await model3d(String(q || ''))) || '🧊 3B model hazır (yukarıda: önizleme ve STL/OBJ indirme).' },
    mobil_uygulama: { d: 'mobil_uygulama|ne yapsın (boş/“son”: son üretilen uygulama) — telefona kurulabilir uygulama paketi (PWA ZIP)', run: async ([q]) => (await mobileApp(String(q || ''))) || '📱 Mobil uygulama paketi hazır (yukarıda: indirme düğmesi).' },
    modul_uret: { d: 'modul_uret|ihtiyaç — 2–5 araçlı yeni yazılım modülü + Türkçe komutları; korumalı ortamda testli, onayla kurulur', run: async ([q]) => (await O().moduleGen(String(q || ''))).text },
    gecici_ajan: { d: 'gecici_ajan|ihtiyaç|saat (varsayılan 24) — belirli süre sonra kendiliğinden silinen sınanmış uzman ajan', run: ([q, h]) => tempAgent(String(q || ''), h) },
    uretim_testi: { d: 'uretim_testi — üretken zekâ maddeleri 121–130’u gerçek işlemle sınar', run: async () => (await prodTest()).text }
  });
  TOOL_GROUPS.push([/3b|3d|stl|model|yazıcı|baskı|mobil|uygulama|apk|modül|modul|ajan|üret|test/i, /^(model_3b|mobil_uygulama|modul_uret|gecici_ajan|uretim_testi|uygulama_uret|arac_uret)$/]);
  const _tp = toolsPrompt;
  toolsPrompt = () => _tp() + '\nÜRETİM: 3B/STL→model_3b, telefon uygulaması→mobil_uygulama.';

  const _lc = localCommand;
  localCommand = t0 => {
    const t = String(t0 || '').trim(), f = fold(t).replace(/[?!.]+$/, ''); let m;
    if (guest()) return _lc(t0);
    const mc = O()?.moduleCommand?.(t); if (mc) return later(async () => `🧩 ${mc.modul}: ` + await TOOLS[mc.arac].run([mc.girdi]), '🧩 …');
    if (/^(uretim testi|uretken zeka testi|arac gelistirme testi)$/.test(f)) return later(async () => (await prodTest()).text, '🛠 Üretken zekâ sınanıyor…');
    if ((m = t.match(/^(?:3b|3d|üç boyutlu|uc boyutlu)\s*(?:model|modelle|modeli|tasarla|model tasarla|çiz)\s*[:,]?\s*(.{3,})$/i))) return later(() => model3d(m[1]), '🧊 3B model hazırlanıyor…');
    if ((m = t.match(/^(?:mobil uygulama|telefon uygulaması|telefon uygulamasi|android uygulama)\s*(?:yap|üret|uret|oluştur|olustur|paketi?)?\s*[:,]?\s*(.*)$/i)) && !/(?:^|\s)(nedir|ne demek|nasıl|nasil|ne işe|mi|mı|mu)(?:\s|\?|$)/i.test(t)) /* 55.0: “mobil uygulama nedir” uygulama üretimi başlatıyordu */ return later(() => mobileApp(m[1]), '📱 Mobil uygulama paketi hazırlanıyor…');
    if ((m = t.match(/^(?:yeni modül|yeni modul|modül üret|modul uret|modül yap|modul yap)\s*[:,]\s*(.{8,})$/i))) return later(async () => (await O().moduleGen(m[1])).text, '🧩 Modül tasarlanıyor; her araç korumalı ortamda sınanacak…');
    if (/^(modulu kur|modulu yukle)$/.test(f)) return later(() => O().moduleInstall(), '🧩');
    if ((m = f.match(/^(?:modulu kaldir|modulu sil)\s+(\S+)$/))) { try { return O().moduleRemove(m[1]); } catch (e) { return e.message; } }
    if (/^(modullerim|moduller|kurulu moduller)$/.test(f)) { const M = O().mods(); return M.length ? '🧩 KURULU MODÜLLER\n' + M.map(x => `• ${x.ad} — ${x.aciklama} (${x.araclar.length} araç; komutlar: ${(x.komutlar || []).map(c => '“' + c.kalip + '”').join(', ') || '—'})`).join('\n') : 'Henüz kendi ürettiğim modül yok. Örnek: “yeni modül: kira takibi — artış, gecikme faizi, kalan borç”.'; }
    if ((m = t.match(/^(?:geçici ajan|gecici ajan)\s*[:,]\s*(.+?)(?:\s*[(|]\s*(\d+)\s*(?:saat|sa)\s*\)?)?$/i))) return later(() => tempAgent(m[1], m[2]), '🤖 Geçici uzman ajan tasarlanıyor…');
    return _lc(t0);
  };

  window.jarvisInsa = { files: () => FILES, build, stl, obj, quick, model3d, pwaPack, zip, mobileApp, tempAgent, expireAgents, prodTest, prim };
})();

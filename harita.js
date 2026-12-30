'use strict';
/* SATÜRN 48.4 — HARİTA + ADIM ADIM SESLİ NAVİGASYON (Google Haritalar benzeri, tamamen ücretsiz kaynaklar)
 * Önceden VAR olanlar korunur: rota özeti + yakıt (ek28: “Mardin’e ne kadar sürer”), konum/adres (“neredeyim”), konuma varınca hatırlatma,
 * park yeri (“arabam nerede”). Burada EKSİK olanlar:
 *  • Uygulama içi HARİTA — kendi yazdığımız hafif harita (dış kütüphane yok): OpenStreetMap karoları, sürükle/yakınlaştır/iki parmak
 *  • ADIM ADIM NAVİGASYON — rota çizgisi, Türkçe dönüş talimatları, canlı konum takibi, SESLİ uyarı (1,5 km / 500 m / 150 m / şimdi),
 *    rotadan çıkınca otomatik YENİDEN ROTA, kalan mesafe + varış saati, varışta haber, ekran açık kalır
 *  • Araç / yürüyüş / bisiklet, alternatif rotalar
 *  • YAKINDAKİ YERLER — eczane, hastane, benzinlik, ATM, market, otopark, cami, şarj istasyonu… (OpenStreetMap / Overpass)
 *  • KAYITLI YERLER — “ev adresim: …”, “bu konumu kaydet: klinik” → “eve götür”, “kliniğe götür”
 *  • KONUM / VARIŞ SAATİ PAYLAŞMA — WhatsApp taslağı (gönderi senin dokunuşunla)
 * Rota: OSRM (araç: router.project-osrm.org · yaya/bisiklet: routing.openstreetmap.de) · adres: Nominatim · yerler: Overpass.
 * Trafik verisi YOK (ücretsiz kaynak yok) → süreler trafiksiz tahmindir, bu açıkça yazılır. */
(() => {
  const S = { get: (k, d) => store.get('harita.' + k, d ?? null), set: (k, v) => store.set('harita.' + k, v) };
  const NOW = () => Date.now(), R_E = 6371000, rad = d => d * Math.PI / 180;
  const guest = () => !!window.jarvisUltra?.guest?.();
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', String(t)); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 20); return msg; };
  const inc = (k, n = 1) => { const m = S.get('olcum', {}); m[k] = (m[k] || 0) + n; S.set('olcum', m); };
  const tmo = (p, ms, msg) => Promise.race([p, new Promise((_, j) => setTimeout(() => j(Error(msg)), ms))]);
  const getJ = async (u, ms = 12000, msg = 'servis geç yanıt verdi') => { const r = await tmo(fetch(u), ms, msg); if (!r.ok) throw Error(msg + ' (' + r.status + ')'); return r.json(); };

  /* ================= coğrafi matematik (saf) ================= */
  const hav = (a, b) => { const dLa = rad(b[0] - a[0]), dLo = rad(b[1] - a[1]), x = Math.sin(dLa / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLo / 2) ** 2; return 2 * R_E * Math.asin(Math.min(1, Math.sqrt(x))); };
  const bearing = (a, b) => { const y = Math.sin(rad(b[1] - a[1])) * Math.cos(rad(b[0])), x = Math.cos(rad(a[0])) * Math.sin(rad(b[0])) - Math.sin(rad(a[0])) * Math.cos(rad(b[0])) * Math.cos(rad(b[1] - a[1])); return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360; };
  function nearestOnSeg(p, a, b) { /* yerel düzlem (eşdikdörtgen) — kısa parçalarda metre doğruluğu */ const k = Math.cos(rad(p[0])), ax = (a[1] - p[1]) * k, ay = a[0] - p[0], bx = (b[1] - p[1]) * k, by = b[0] - p[0], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / L)) : 0, x = ax + t * dx, y = ay + t * dy; return { t, d: Math.sqrt(x * x + y * y) * rad(1) * R_E }; }
  const wpx = (lat, lon, z) => { const s = 256 * 2 ** z, la = Math.max(-85.0511, Math.min(85.0511, lat)); return [(lon + 180) / 360 * s, (1 - Math.log(Math.tan(rad(la)) + 1 / Math.cos(rad(la))) / Math.PI) / 2 * s]; };
  const unpx = (x, y, z) => { const s = 256 * 2 ** z, lon = x / s * 360 - 180, n = Math.PI - 2 * Math.PI * y / s; return [180 / Math.PI * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n))), lon]; };
  const fmtD = m => m >= 1000 ? (m / 1000).toLocaleString('tr-TR', { maximumFractionDigits: m >= 10000 ? 0 : 1 }) + ' km' : Math.max(10, Math.round(m / 10) * 10) + ' m';
  const fmtDsay = m => m >= 1000 ? (m / 1000).toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' kilometre' : Math.max(10, Math.round(m / 10) * 10) + ' metre';
  const fmtT = s => { const m = Math.round(s / 60); return m >= 60 ? `${Math.floor(m / 60)} sa ${m % 60} dk` : `${Math.max(1, m)} dk`; };
  const clock = t => new Date(t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

  /* ================= Türkçe talimat (OSRM manevraları) ================= */
  const MOD = { right: 'sağa', left: 'sola', 'slight right': 'hafif sağa', 'slight left': 'hafif sola', 'sharp right': 'keskin sağa', 'sharp left': 'keskin sola', straight: 'düz', uturn: 'U' };
  const ARW = { right: '↱', left: '↰', 'slight right': '↗', 'slight left': '↖', 'sharp right': '↱', 'sharp left': '↰', straight: '⬆', uturn: '⮌' };
  const yon = n => n ? `, ${n} yönüne` : '';
  function instr(st) {
    const m = st.maneuver || {}, t = m.type, mod = m.modifier, md = MOD[mod] || '', n = st.name || st.ref || '';
    if (t === 'depart') return { ok: '🚩', tx: n ? `${n} üzerinde yola çıkın` : 'Yola çıkın' };
    if (t === 'arrive') return { ok: '🏁', tx: `Varış noktasına ulaştınız${mod === 'right' ? ' — hedef sağ tarafta' : mod === 'left' ? ' — hedef sol tarafta' : ''}` };
    if (t === 'roundabout' || t === 'rotary' || t === 'exit roundabout' || t === 'exit rotary') return { ok: '⟳', tx: `Göbekte ${m.exit || 1}. çıkıştan çıkın${yon(n)}` };
    if (mod === 'uturn') return { ok: '⮌', tx: `U dönüşü yapın${yon(n)}` };
    if (t === 'fork') return { ok: ARW[mod] || '⑂', tx: `Yol ayrımında ${/left/.test(mod) ? 'sol' : /right/.test(mod) ? 'sağ' : 'orta'} şeritten devam edin${yon(n)}` };
    if (t === 'end of road') return { ok: ARW[mod] || '⬆', tx: `Yolun sonunda ${md || 'devam'} dönün${yon(n)}` };
    if (t === 'merge') return { ok: ARW[mod] || '⬆', tx: `${n || 'Ana yola'} katılın` };
    if (t === 'on ramp') return { ok: ARW[mod] || '↗', tx: `Bağlantı yoluna ${md ? md + ' ' : ''}girin${yon(n)}` };
    if (t === 'off ramp') return { ok: ARW[mod] || '↘', tx: `Çıkıştan ${md ? md + ' ' : ''}ayrılın${yon(n)}` };
    if (t === 'continue' || t === 'new name' || t === 'notification' || !mod || mod === 'straight') return { ok: '⬆', tx: n ? `${n} boyunca devam edin` : 'Düz devam edin' };
    return { ok: ARW[mod] || '⬆', tx: `${md.charAt(0).toUpperCase() + md.slice(1)} dönün${yon(n)}` };
  }

  /* ================= rota servisleri ================= */
  const PROF = { arac: ['https://router.project-osrm.org/route/v1/driving/', '🚗', 'araçla'], yaya: ['https://routing.openstreetmap.de/routed-foot/route/v1/driving/', '🚶', 'yürüyerek'], bisiklet: ['https://routing.openstreetmap.de/routed-bike/route/v1/driving/', '🚲', 'bisikletle'], ekonomik: ['https://valhalla1.openstreetmap.de/route?json=', '💰', 'ekonomik'] };
  const CAR = p => p === 'arac' || p === 'ekonomik';
  async function geocode(q, dunya = false) {
    const f = fold(q).trim(), fav = (S.get('yerler', []) || []).find(y => fold(y.ad) === f || fold(y.ad) === f.replace(/['’]/g, ''));
    if (fav) return { lat: fav.lat, lon: fav.lon, ad: fav.ad };
    if (/^(burasi|buradan|konumum|bulundugum yer|bulundugum konum)$/.test(f)) return await here();
    const m = String(q).match(/^\s*(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)\s*$/); if (m) return { lat: +m[1], lon: +m[2], ad: q.trim() };
    const near = S.get('son', null), vb = near ? `&viewbox=${near.lon - 1},${near.lat + 1},${near.lon + 1},${near.lat - 1}` : '';
    const d = await getJ('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=tr' + (dunya ? '' : '&countrycodes=tr,iq,sy' + vb) + '&q=' + encodeURIComponent(q), 10000, 'adres servisi geç yanıt verdi');
    if (!d[0]) throw Error(`“${q}” haritada bulunamadı — daha açık yaz (ör. “Cizre Devlet Hastanesi”).`);
    return { lat: +d[0].lat, lon: +d[0].lon, ad: d[0].display_name.split(',').slice(0, 2).join(',').trim(), kutu: (d[0].boundingbox || []).map(Number) };
  }
  const here = () => new Promise((res, rej) => { if (!navigator.geolocation) return rej(Error('Bu cihazda konum yok.')); navigator.geolocation.getCurrentPosition(p => { const r = { lat: p.coords.latitude, lon: p.coords.longitude, ad: 'Konumun', acc: p.coords.accuracy }; S.set('son', { lat: r.lat, lon: r.lon, t: NOW() }); res(r); }, e => rej(Error(e.code === 1 ? 'Konum izni verilmedi (tarayıcı/telefon ayarlarından SATÜRN’e konum izni ver).' : 'Konum alınamadı — açık alana çık ya da GPS’i aç.')), { enableHighAccuracy: true, timeout: 12000, maximumAge: 15000 }); });
  function buildRoute(r, prof) {
    const coords = r.geometry.coordinates.map(([lo, la]) => [la, lo]), cum = [0]; for (let i = 1; i < coords.length; i++) cum.push(cum[i - 1] + hav(coords[i - 1], coords[i]));
    const steps = []; for (const lg of r.legs) for (const st of lg.steps) { const loc = [st.maneuver.location[1], st.maneuver.location[0]]; let bi = 0, bd = Infinity; for (let i = 0; i < coords.length; i++) { const d = hav(coords[i], loc); if (d < bd) { bd = d; bi = i; } } const I = instr(st); steps.push({ d: cum[bi], loc, ok: I.ok, tx: I.tx, type: st.maneuver.type, len: st.distance, name: st.name || '' }); }
    steps.sort((a, b) => a.d - b.d);
    return { prof, coords, cum, steps, dist: r.distance, dur: r.duration, toplam: cum.at(-1) };
  }
  function poly6(str) { const out = []; let i = 0, lat = 0, lon = 0; while (i < str.length) { for (const k of [0, 1]) { let r = 0, sh = 0, b; do { b = str.charCodeAt(i++) - 63; r |= (b & 31) << sh; sh += 5; } while (b >= 32); const d = r & 1 ? ~(r >> 1) : r >> 1; if (k) lon += d; else lat += d; } out.push([lat / 1e6, lon / 1e6]); } return out; }
  const VT = { 1: '🚩', 2: '🚩', 3: '🚩', 4: '🏁', 5: '🏁', 6: '🏁', 8: '⬆', 9: '↗', 10: '↱', 11: '↱', 12: '⮌', 13: '⮌', 14: '↰', 15: '↰', 16: '↖', 17: '⬆', 18: '↗', 19: '↖', 20: '↘', 21: '↙', 22: '⬆', 23: '↗', 24: '↖', 25: '⬆', 26: '⟳', 27: '⟳' };
  function buildValhalla(j) { /* Valhalla (FOSSGIS): Türkçe talimatlar sunucudan gelir */ const lg = j.trip.legs[0], coords = poly6(lg.shape), cum = [0]; for (let i = 1; i < coords.length; i++) cum.push(cum[i - 1] + hav(coords[i - 1], coords[i])); const steps = lg.maneuvers.map(m => ({ d: cum[Math.min(m.begin_shape_index, cum.length - 1)], loc: coords[Math.min(m.begin_shape_index, coords.length - 1)], ok: VT[m.type] || '⬆', tx: String(m.instruction || '').replace(/\.$/, ''), type: [1, 2, 3].includes(m.type) ? 'depart' : [4, 5, 6].includes(m.type) ? 'arrive' : 'turn', len: (m.length || 0) * 1000, name: (m.street_names || [])[0] || '' })); return { prof: 'ekonomik', coords, cum, steps, dist: j.trip.summary.length * 1000, dur: j.trip.summary.time, toplam: cum.at(-1), gise: j.trip.summary.has_toll, otoyol: j.trip.summary.has_highway }; }
  async function routeFetch(A, B, prof = 'arac') {
    if (prof === 'ekonomik') { const q = { locations: [{ lat: A.lat, lon: A.lon }, { lat: B.lat, lon: B.lon }], costing: 'auto', costing_options: { auto: { use_tolls: 0, use_highways: 0.2, shortest: true } }, directions_options: { language: 'tr-TR', units: 'kilometers' } }; const j = await getJ(PROF.ekonomik[0] + encodeURIComponent(JSON.stringify(q)), 15000, 'ekonomik rota servisi geç yanıt verdi'); if (!j.trip?.legs?.length) throw Error('Ekonomik rota bulunamadı.'); inc('rota'); return [buildValhalla(j)]; }
    const u = `${PROF[prof][0]}${A.lon},${A.lat};${B.lon},${B.lat}?overview=full&geometries=geojson&steps=true&alternatives=true`;
    const d = await getJ(u, 15000, 'rota servisi geç yanıt verdi'); if (d.code !== 'Ok' || !d.routes?.length) throw Error('Bu iki nokta arasında rota bulunamadı.');
    inc('rota'); return d.routes.slice(0, 3).map(r => buildRoute(r, prof));
  }

  /* ================= NAVİGASYON MOTORU (saf, test edilebilir) ================= */
  class Nav {
    constructor(route) { this.r = route; this.said = new Set(); this.off = 0; this.prog = 0; this.done = false; this.th = CAR(route.prof) ? [1500, 500, 150] : [200, 50]; this.now = CAR(route.prof) ? 40 : 15; }
    update(lat, lon, acc = 10, t = NOW()) {
      const p = [lat, lon], C = this.r.coords; let best = { d: Infinity, s: 0, t: 0 };
      for (let i = 0; i < C.length - 1; i++) { const n = nearestOnSeg(p, C[i], C[i + 1]); if (n.d < best.d) best = { d: n.d, s: i, t: n.t }; }
      const prog = this.r.cum[best.s] + best.t * (this.r.cum[best.s + 1] - this.r.cum[best.s]); this.prog = Math.max(this.prog - 30, prog); /* GPS sıçramasında geri gitme */
      const offLim = Math.max(35, Math.min(acc || 10, 60) * 1.2); this.off = best.d > offLim ? this.off + 1 : 0;
      const rem = Math.max(0, this.r.toplam - this.prog), next = this.r.steps.find(s => s.d > this.prog + 5 && s.type !== 'depart') || this.r.steps.at(-1), toNext = Math.max(0, next.d - this.prog);
      const eta = t + this.r.dur * 1000 * (rem / (this.r.toplam || 1)); let say = null;
      const k = this.r.steps.indexOf(next), fut = s => s.type === 'arrive' ? 'varış noktası' + (/sağ/.test(s.tx) ? ', sağ tarafta' : /sol/.test(s.tx) ? ', sol tarafta' : '') : s.tx.charAt(0).toLowerCase() + s.tx.slice(1), mark = () => { for (const h of this.th) if (h >= toNext * 0.9) this.said.add(k + ':' + h); };
      if (!this.said.has('bas')) { this.said.add('bas'); mark(); say = `${this.r.steps[0].tx}. ${fmtDsay(toNext)} sonra ${fut(next)}.`; }
      else if (rem < 25 || (next.type === 'arrive' && toNext < 20)) { if (!this.done) { this.done = true; say = next.tx + '.'; } }
      else if (toNext <= this.now && next.type !== 'arrive') { if (!this.said.has(k + ':0')) { this.said.add(k + ':0'); for (const h of this.th) this.said.add(k + ':' + h); say = next.tx.charAt(0).toUpperCase() + next.tx.slice(1) + '.'; } }
      else for (const h of this.th) if (toNext <= h && !this.said.has(k + ':' + h)) { mark(); this.said.add(k + ':' + h); say = `${fmtDsay(toNext)} sonra ${fut(next)}.`; break; }
      return { off: best.d, offRoute: this.off >= 3, rem, next, toNext, eta, arrived: this.done, say, prog: this.prog };
    }
  }

  /* ================= HAFİF HARİTA (kütüphanesiz: OSM karoları + SVG katman) ================= */
  class MiniMap {
    constructor(el) {
      this.el = el; this.z = 15; this.c = [37.33, 42.19]; this.tiles = new Map(); this.follow = true; this.layers = { route: [], alt: [], marks: [] };
      el.style.cssText += ';position:relative;overflow:hidden;touch-action:none;background:#e8e4da';
      this.tl = document.createElement('div'); this.tl.style.cssText = 'position:absolute;inset:0'; this.sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); this.sv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
      const at = document.createElement('div'); at.textContent = '© OpenStreetMap katkıda bulunanlar'; at.style.cssText = 'position:absolute;right:4px;bottom:2px;font:10px sans-serif;background:rgb(255 255 255 / .75);color:#333;padding:0 4px;border-radius:3px';
      el.append(this.tl, this.sv, at); this.ptr = new Map();
      el.addEventListener('pointerdown', e => { if (e.target.closest?.('button')) return; el.setPointerCapture(e.pointerId); this.ptr.set(e.pointerId, [e.clientX, e.clientY]); this.down = [e.clientX, e.clientY, this.ptr.size]; if (this.ptr.size === 2) this.pinch = this.spread(); });
      el.addEventListener('pointermove', e => { if (!this.ptr.has(e.pointerId)) return; const o = this.ptr.get(e.pointerId); this.ptr.set(e.pointerId, [e.clientX, e.clientY]); if (this.ptr.size === 1) { this.follow = false; const [cx, cy] = wpx(this.c[0], this.c[1], this.z); this.c = unpx(cx - (e.clientX - o[0]), cy - (e.clientY - o[1]), this.z); this.draw(); } else if (this.ptr.size === 2 && this.pinch) { const s = this.spread(); if (s / this.pinch > 1.6) { this.zoom(1); this.pinch = s; } else if (this.pinch / s > 1.6) { this.zoom(-1); this.pinch = s; } } });
      const up = e => { if (this.down && this.down[2] === 1 && e.type === 'pointerup' && Math.hypot(e.clientX - this.down[0], e.clientY - this.down[1]) < 7) { const r = el.getBoundingClientRect(); this.tap(e.clientX - r.left, e.clientY - r.top); } this.ptr.delete(e.pointerId); if (this.ptr.size < 2) this.pinch = 0; }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      el.addEventListener('wheel', e => { e.preventDefault(); this.zoom(e.deltaY < 0 ? 1 : -1); }, { passive: false });
    }
    tap(x, y) { let best = null, bd = 22; for (const m of this.layers.marks) { if (!m.click) continue; const [mx, my] = this.xy(m.lat, m.lon), d = Math.hypot(mx - x, my - (m.pin ? y + 14 : y)); if (d < bd) { bd = d; best = m; } } if (best) best.click(best); else this.onTap?.(...unpx(...(() => { const W = this.el.clientWidth || 360, H = this.el.clientHeight || 480, [cx, cy] = wpx(this.c[0], this.c[1], this.z); return [cx - W / 2 + x, cy - H / 2 + y]; })(), this.z)); }
    spread() { const [a, b] = [...this.ptr.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; }
    zoom(d) { this.z = Math.max(this.minZ ?? 4, Math.min(this.base?.max ?? 19, this.z + d)); this.draw(); }
    view(lat, lon, z) { this.c = [lat, lon]; if (z) this.z = z; this.draw(); }
    fit(pts) { if (!pts.length) return; const la = pts.map(p => p[0]), lo = pts.map(p => p[1]), W = this.el.clientWidth || 360, H = this.el.clientHeight || 480; let z = 17; for (; z > 4; z--) { const a = wpx(Math.max(...la), Math.min(...lo), z), b = wpx(Math.min(...la), Math.max(...lo), z); if (b[0] - a[0] < W * 0.85 && b[1] - a[1] < H * 0.7) break; } this.view((Math.max(...la) + Math.min(...la)) / 2, (Math.max(...lo) + Math.min(...lo)) / 2, z); }
    xy(lat, lon) { const W = this.el.clientWidth || 360, H = this.el.clientHeight || 480, [cx, cy] = wpx(this.c[0], this.c[1], this.z), [x, y] = wpx(lat, lon, this.z); return [x - cx + W / 2, y - cy + H / 2]; }
    draw() {
      const W = this.el.clientWidth || 360, H = this.el.clientHeight || 480, z = this.z, [cx, cy] = wpx(this.c[0], this.c[1], z), n = 2 ** z, x0 = Math.floor((cx - W / 2) / 256), x1 = Math.floor((cx + W / 2) / 256), y0 = Math.floor((cy - H / 2) / 256), y1 = Math.floor((cy + H / 2) / 256), keep = new Set();
      const L = [this.base || { u: (z, x, y) => `https://tile.openstreetmap.org/${z}/${x}/${y}.png`, id: 'osm' }, ...(this.over || [])];
      L.forEach((lay, li) => { if (lay.max && z > lay.max) return; for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) { if (y < 0 || y >= n) continue; const xx = ((x % n) + n) % n, k = `${lay.id || li}|${z}/${xx}/${y}`; keep.add(k); let im = this.tiles.get(k); if (!im) { im = new Image(256, 256); im.alt = ''; im.draggable = false; im.style.cssText = `position:absolute;width:256px;height:256px;user-select:none;z-index:${li};opacity:${lay.op ?? 1}`; im.onerror = () => { im.style.visibility = 'hidden'; lay.err = (lay.err || 0) + 1; }; im.onload = () => { lay.ok = (lay.ok || 0) + 1; }; im.src = lay.u(z, xx, y); this.tiles.set(k, im); this.tl.append(im); } im.style.left = (x * 256 - cx + W / 2) + 'px'; im.style.top = (y * 256 - cy + H / 2) + 'px'; } });
      for (const [k, im] of this.tiles) if (!keep.has(k)) { im.remove(); this.tiles.delete(k); }
      const path = (pts, col, w, op = 1) => pts.length > 1 ? `<polyline points="${pts.map(p => this.xy(p[0], p[1]).map(v => v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>` : '';
      let h = this.layers.alt.map(a => path(a, '#7a8ca3', 6, 0.7)).join('') + path(this.layers.route, '#1a73e8', 7);
      for (const m of this.layers.marks) { const [x, y] = this.xy(m.lat, m.lon); if (x < -40 || y < -40 || x > W + 40 || y > H + 40) continue; if (m.dot) { h += `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><circle r="${m.r || 6}" fill="${m.col || '#e8710a'}" fill-opacity="${m.op ?? 0.75}" stroke="${m.ring || '#fff'}" stroke-width="${m.sw ?? 1.2}"/>${m.t ? `<text y="${(m.r || 6) * 0.35 + 3}" text-anchor="middle" font-size="${m.fs || 10}" fill="#fff" font-weight="700">${m.t}</text>` : ''}${m.hd != null ? `<path d="M0,-${(m.r || 6) + 7} L4,-${(m.r || 6) + 1} L-4,-${(m.r || 6) + 1} Z" fill="${m.col}" transform="rotate(${m.hd})"/>` : ''}</g>`; continue; } h += m.me ? `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><circle r="${Math.max(9, Math.min(60, (m.acc || 0) / (156543 * Math.cos(rad(m.lat)) / 2 ** z)))}" fill="#1a73e8" opacity=".15"/>${m.hd != null ? `<path d="M0,-15 L6,-4 L-6,-4 Z" fill="#1a73e8" transform="rotate(${m.hd})"/>` : ''}<circle r="8" fill="#1a73e8" stroke="#fff" stroke-width="3"/></g>` : `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><path d="M0,0 C-9,-12 -9,-24 0,-28 C9,-24 9,-12 0,0Z" fill="${m.col || '#d93025'}" stroke="#fff" stroke-width="1.5"/><text y="-15" text-anchor="middle" font-size="11" fill="#fff">${m.t || ''}</text></g>`; }
      this.sv.innerHTML = h;
    }
  }

  /* ================= PANEL (yalnız istenince açılır; mevcut arayüz değişmez) ================= */
  const P = { el: null, map: null, nav: null, routes: [], sel: 0, watch: null, wake: null, dest: null, prof: 'arac', places: [], me: null, lastFix: null, reroute: 0, onSay: null };
  const speak = t => { try { P.onSay?.(t); } catch {} S.set('sonSoz', t); if (S.get('sessiz', false)) return; try { if (typeof voiceSession !== 'undefined' && voiceSession.read) voiceSession.read(t); else { const u = new SpeechSynthesisUtterance(t); u.lang = 'tr-TR'; speechSynthesis.speak(u); } } catch {} };
  function panel() {
    if (P.el && document.body.contains(P.el)) return P.el;
    const d = document.createElement('div'); d.id = 'navPanel'; d.style.cssText = 'position:fixed;inset:0;z-index:46;display:flex;flex-direction:column;background:#0b0f14;color:#eef;font:14px system-ui,sans-serif';
    d.innerHTML = `<div id="navTop" style="display:none;padding:10px 12px calc(10px);padding-top:calc(10px + env(safe-area-inset-top,0px));background:#0d5c2e;color:#fff;gap:10px;align-items:center"><div id="navArw" style="font-size:34px;line-height:1;min-width:38px;text-align:center"></div><div><div id="navDist" style="font-size:22px;font-weight:700"></div><div id="navTx" style="font-size:15px"></div></div></div>
      <div id="navMap" style="flex:1;min-height:200px"></div>
      <div style="position:absolute;right:10px;top:calc(90px + env(safe-area-inset-top,0px));display:flex;flex-direction:column;gap:6px;z-index:2">${['＋', '－', '◎'].map((s, i) => `<button type="button" data-z="${i}" style="width:40px;height:40px;border-radius:20px;border:0;background:#fff;color:#1a73e8;font-size:20px;box-shadow:0 1px 4px #0006">${s}</button>`).join('')}</div>
      <div id="navBot" style="padding:10px 12px;padding-bottom:calc(10px + env(safe-area-inset-bottom,0px));background:#11161d;border-top:1px solid #2a3340;max-height:46vh;overflow:auto">
        <div id="navSum" style="font-size:16px;font-weight:600;margin-bottom:6px">Harita</div><div id="navSub" style="opacity:.75;font-size:12px;margin-bottom:8px"></div>
        <div id="navAlt" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px"></div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${Object.entries(PROF).map(([k, v]) => `<button type="button" data-p="${k}" style="flex:1;min-width:64px;padding:8px;border-radius:10px;border:1px solid #2a3340;background:#18202a;color:#eef">${v[1]} ${v[2].replace(/la$|le$|rek$/, '')}</button>`).join('')}</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"><button type="button" id="navGo" style="flex:2;padding:10px;border-radius:10px;border:0;background:#1a73e8;color:#fff;font-weight:700">▶ Başlat</button><button type="button" id="navMic" title="Sesli komut" style="flex:0 0 46px;padding:10px;border-radius:10px;border:1px solid #2a3340;background:#18202a;color:#eef">🎙</button><button type="button" id="navSteps" style="flex:1;padding:10px;border-radius:10px;border:1px solid #2a3340;background:#18202a;color:#eef">Adımlar</button><button type="button" id="navMute" style="flex:1;padding:10px;border-radius:10px;border:1px solid #2a3340;background:#18202a;color:#eef">🔊</button><button type="button" id="navG" style="flex:1;padding:10px;border-radius:10px;border:1px solid #2a3340;background:#18202a;color:#eef">Google</button><button type="button" id="navX" style="flex:1;padding:10px;border-radius:10px;border:1px solid #2a3340;background:#18202a;color:#eef">✕ Kapat</button></div>
        <ol id="navList" style="display:none;margin:10px 0 0;padding-left:22px;line-height:1.5"></ol></div>`;
    document.body.append(d); P.el = d; P.map = new MiniMap(d.querySelector('#navMap'));
    d.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { const i = +b.dataset.z; if (i === 0) P.map.zoom(1); else if (i === 1) P.map.zoom(-1); else { P.map.follow = true; if (P.me) P.map.view(P.me.lat, P.me.lon, Math.max(P.map.z, 16)); } });
    d.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { if (P.dest) planTo(P.dest, b.dataset.p).catch(e => sub('⚠ ' + e.message)); });
    d.querySelector('#navGo').onclick = () => P.watch != null ? stopNav() : startNav().then(t=>{if(t)sub(t)}).catch(e=>sub('⚠ '+e.message));
    d.querySelector('#navSteps').onclick = () => { const l = d.querySelector('#navList'); l.style.display = l.style.display === 'none' ? 'block' : 'none'; };
    d.querySelector('#navMute').onclick = e => { S.set('sessiz', !S.get('sessiz', false)); e.target.textContent = S.get('sessiz', false) ? '🔇' : '🔊'; };
    d.querySelector('#navG').onclick = () => { const B = P.dest, m = { arac: 'driving', yaya: 'walking', bisiklet: 'bicycling' }[P.prof]; window.open(B ? `https://www.google.com/maps/dir/?api=1&destination=${B.lat},${B.lon}&travelmode=${m}` : `https://www.google.com/maps/@${P.map.c[0]},${P.map.c[1]},${P.map.z}z`, '_blank', 'noopener'); };
    d.querySelector('#navX').onclick = closePanel;
    d.querySelector('#navMic').onclick = () => { try { document.getElementById('mic')?.click(); } catch {} }; /* harita açıkken de sesli komut */
    d.querySelector('#navMute').textContent = S.get('sessiz', false) ? '🔇' : '🔊';
    new ResizeObserver(() => P.map.draw()).observe(d.querySelector('#navMap'));
    return d;
  }
  const $p = s => P.el?.querySelector(s), sub = t => { const e = $p('#navSub'); if (e) e.textContent = t; };
  let navId=0, requestId=0;
  function clearPlan() {
    ++requestId;
    stopNav();
    P.dest=null; P.from=null; P.routes=[]; P.sel=0;
    if(P.map){P.map.layers.route=[];P.map.layers.alt=[];}
  }
  function closePanel() { clearPlan(); P.el?.remove(); P.el=null; }
  function marks() { P.map.layers.marks = [...P.places.map((x, i) => ({ lat: x.lat, lon: x.lon, t: String(i + 1), col: '#c5221f' })), ...(P.dest ? [{ lat: P.dest.lat, lon: P.dest.lon, t: '', col: '#d93025' }] : []), ...(P.me ? [{ lat: P.me.lat, lon: P.me.lon, me: true, acc: P.me.acc, hd: P.me.hd }] : [])]; P.map.draw(); }
  function showRoutes() {
    const r = P.routes[P.sel]; P.map.layers.route = r.coords; P.map.layers.alt = P.routes.filter((_, i) => i !== P.sel).map(x => x.coords); marks();
    $p('#navSum').textContent = `${PROF[r.prof][1]} ${fmtT(r.dur)} · ${fmtD(r.dist)} · varış ≈ ${clock(NOW() + r.dur * 1000)}`;
    sub(`${P.from?.ad || 'Konumun'} → ${P.dest.ad} · trafiksiz tahmin${CAR(r.prof) ? ' (trafik verisi yok)' : ''}${r.prof === 'ekonomik' ? ` · ${r.gise ? 'gişeli yol VAR' : 'gişesiz'}${r.otoyol ? ', otoyol kısmen' : ', otoyolsuz'} (Valhalla)` : ''}`);
    $p('#navAlt').innerHTML = P.routes.length > 1 ? P.routes.map((x, i) => `<button type="button" data-a="${i}" style="padding:6px 10px;border-radius:14px;border:1px solid ${i === P.sel ? '#1a73e8' : '#2a3340'};background:${i === P.sel ? '#1a73e8' : '#18202a'};color:#fff">${i ? 'Alternatif ' + i : 'En hızlı'}: ${fmtT(x.dur)} · ${fmtD(x.dist)}</button>`).join('') : '';
    $p('#navAlt').querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const i=+b.dataset.a; if(P.routes[i]){stopNav(); P.sel=i; showRoutes();} });
    const E = window.jarvisSafe?.esc || (x => String(x).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])));
    $p('#navList').innerHTML = r.steps.map(s => `<li>${E(s.ok)} ${E(s.tx)}${s.len > 0 ? ` <span style="opacity:.6">· ${fmtD(s.len)}</span>` : ''}</li>`).join('');
    P.el.querySelectorAll('[data-p]').forEach(b => { b.style.background = b.dataset.p === r.prof ? '#1a73e8' : '#18202a'; });
    P.map.follow = false; P.map.fit(r.coords);
  }
  async function planTo(B, prof = P.prof, from = null) {
    panel(); clearPlan(); const id=navId; P.dest = B; P.prof = prof; P.places = []; sub('Rota hesaplanıyor…');
    const A = from || await here(); if(id!==navId)return null; P.from = from || null; if (!from) P.me = { lat: A.lat, lon: A.lon, acc: A.acc };
    const routes=await routeFetch(A,B,prof); if(id!==navId)return null; P.routes=routes; P.sel = 0; showRoutes(); const r = P.routes[0];
    S.set('sonRota', { dest: B, prof, t: NOW() });
    return `${PROF[prof][1]} ${B.ad} — ${fmtT(r.dur)} · ${fmtD(r.dist)} · varış ≈ ${clock(NOW() + r.dur * 1000)}${P.routes.length > 1 ? ` · ${P.routes.length - 1} alternatif` : ''}\nİlk adım: ${r.steps[0]?.tx}${r.steps[1] ? ` → ${r.steps[1].tx}` : ''}\nHaritada “▶ Başlat”a dokun ya da “navigasyonu başlat” de: adım adım SESLİ yönlendiririm. (Trafiksiz tahmin.)`;
  }
  const navAllowed=()=>!guest()&&!window.SaturnCore?.restricted?.()&&window.document?.getElementById('lock')?.hidden!==false;
  const waiting='🗺 Haritada navigasyon için konum bekleniyor.';
  async function startNav() {
    if (!navAllowed()) throw Error('Harita erişimi kapalı.');
    if (!P.el || !P.dest || !P.routes[P.sel]) throw Error('Önce bir hedef söyle.');
    if (P.watch!=null) return P.nav?'🗺 Haritada navigasyon zaten açık.':waiting;
    if (P.from && !(await planTo(P.dest,P.prof))) return null;
    if (!navAllowed()) throw Error('Harita erişimi kapalı.');
    const geo=navigator.geolocation;
    if (!geo?.watchPosition || !geo.clearWatch) throw Error('Bu cihazda konum takibi kullanılamıyor.');
    const id=++navId, r=P.routes[P.sel];
    const current=()=>id===navId && !!P.el;
    const failed=e=>{
      if(!current())return;
      stopNav();
      const msg=e?.code===1?'Konum izni yok. Navigasyon kapalı.':'Konum alınamadı. Navigasyon kapalı.';
      sub(msg); try{bubble('ai','🗺 '+msg);}catch{}
    };
    const fix=p=>{
      if(!current())return;
      if(!navAllowed()){stopNav();return;}
      const c=p?.coords;
      if(!Number.isFinite(c?.latitude)||Math.abs(c.latitude)>90||!Number.isFinite(c.longitude)||Math.abs(c.longitude)>180){failed();return;}
      if(!P.nav){
        P.nav=new Nav(r); P.reroute=0; inc('navigasyon');
        $p('#navTop').style.display='flex'; P.map.follow=true;
        P.map.view(c.latitude,c.longitude,CAR(P.prof)?17:18);
        sub('Navigasyon başladı.');
        Promise.resolve().then(()=>current()?navigator.wakeLock?.request('screen'):null).then(w=>{
          if(!w)return;
          if(current())P.wake=w;else return w.release();
        }).catch(()=>{});
      }
      onFix(c).catch(failed);
    };
    try {
      const watch=geo.watchPosition(p=>Promise.resolve().then(()=>fix(p)).catch(failed),e=>Promise.resolve().then(()=>failed(e)),{enableHighAccuracy:true,maximumAge:1000,timeout:20000});
      if(!Number.isInteger(watch)||watch<0)throw Error('Konum takibi başlatılamadı.');
      P.watch=watch; $p('#navGo').textContent='■ Durdur'; sub(waiting);
      return waiting;
    } catch(e) { stopNav(); throw Error('Konum takibi başlatılamadı.'); }
  }
  function stopNav() {
    ++navId;
    if(P.watch!=null)try{navigator.geolocation.clearWatch(P.watch);}catch{}
    P.watch=null; P.nav=null; P.lastFix=null;
    try{P.wake?.release?.().catch?.(()=>{});}catch{} P.wake=null;
    if(P.el){$p('#navTop').style.display='none';$p('#navGo').textContent='▶ Başlat';sub('Navigasyon kapalı.');}
  }
  let rerouting = false;
  async function onFix(c) {
    const id=navId;
    const hd = c.heading != null && !isNaN(c.heading) && c.speed > 0.8 ? c.heading : (P.lastFix && hav(P.lastFix, [c.latitude, c.longitude]) > 4 ? bearing(P.lastFix, [c.latitude, c.longitude]) : P.me?.hd);
    P.lastFix = [c.latitude, c.longitude]; P.me = { lat: c.latitude, lon: c.longitude, acc: c.accuracy, hd }; S.set('son', { lat: c.latitude, lon: c.longitude, t: NOW() });
    if (!P.nav) return; const u = P.nav.update(c.latitude, c.longitude, c.accuracy);
    if (u.offRoute && !rerouting && NOW() - P.reroute > 8000) { rerouting = true; P.reroute = NOW(); inc('yenidenRota'); speak('Rotadan çıktınız, yeni rota hesaplanıyor.'); try { const routes=await routeFetch({ lat: c.latitude, lon: c.longitude }, P.dest, P.prof); if(id!==navId)return; P.routes=routes; P.sel = 0; P.map.layers.route = P.routes[0].coords; P.map.layers.alt = []; P.nav = new Nav(P.routes[0]); P.nav.said.add('bas'); } catch (e) { if(id===navId)sub('⚠ Yeni rota: ' + e.message); } finally { rerouting=false; } return; }
    $p('#navArw').textContent = u.arrived ? '🏁' : u.next.ok; $p('#navDist').textContent = u.arrived ? 'Vardınız' : fmtD(u.toNext); $p('#navTx').textContent = u.next.tx;
    $p('#navSum').textContent = `${fmtT(u.rem / P.nav.r.toplam * P.nav.r.dur)} · ${fmtD(u.rem)} · varış ${clock(u.eta)}`; S.set('eta', { t: u.eta, dest: P.dest.ad, rem: u.rem });
    if (P.map.follow) P.map.c = [c.latitude, c.longitude]; marks();
    if (u.say) speak(u.say);
    if (u.arrived) { inc('varis'); setTimeout(() => { if(id!==navId)return; stopNav(); try { bubble('ai', `🏁 ${P.dest.ad} — vardın.`); } catch {} }, 1500); }
  }

  /* ================= YAKINDAKİ YERLER (Overpass) ================= */
  const CAT = [[/eczane/, '["amenity"="pharmacy"]', 'eczane', 'amenity:pharmacy'], [/hastane|acil/, '["amenity"="hospital"]', 'hastane', 'amenity:hospital'], [/saglik ocagi|aile hekimi|poliklinik|klinik/, '["amenity"~"clinic|doctors"]', 'sağlık kuruluşu', 'amenity:clinic'], [/benzin|akaryakit|petrol/, '["amenity"="fuel"]', 'benzinlik', 'amenity:fuel'], [/atm|bankamatik/, '["amenity"="atm"]', 'ATM', 'amenity:atm'], [/banka/, '["amenity"="bank"]', 'banka', 'amenity:bank'], [/market|bakkal/, '["shop"~"supermarket|convenience"]', 'market', 'shop:supermarket'], [/otopark|park yeri/, '["amenity"="parking"]', 'otopark', 'amenity:parking'], [/cami|mescit/, '["amenity"="place_of_worship"]["religion"="muslim"]', 'cami', 'amenity:place_of_worship'], [/sarj/, '["amenity"="charging_station"]', 'şarj istasyonu', 'amenity:charging_station'], [/kafe|kahve/, '["amenity"="cafe"]', 'kafe', 'amenity:cafe'], [/restoran|lokanta|yemek/, '["amenity"~"restaurant|fast_food"]', 'restoran', 'amenity:restaurant'], [/firin|pastane/, '["shop"~"bakery|pastry"]', 'fırın', 'shop:bakery'], [/polis|karakol/, '["amenity"="police"]', 'polis', 'amenity:police'], [/otel/, '["tourism"="hotel"]', 'otel', 'tourism:hotel'], [/tuvalet|wc/, '["amenity"="toilets"]', 'tuvalet', 'amenity:toilets'], [/veteriner/, '["amenity"="veterinary"]', 'veteriner', 'amenity:veterinary'], [/okul/, '["amenity"="school"]', 'okul', 'amenity:school'], [/postane|ptt/, '["amenity"="post_office"]', 'PTT', 'amenity:post_office']];
  function parsePlaces(d, me) { return (d.elements || []).map(e => { const lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon; if (lat == null) return null; const t = e.tags || {}; return { lat, lon, ad: t.name || t.brand || t.operator || 'adsız', saat: t.opening_hours || '', tel: t.phone || t['contact:phone'] || '', d: hav([me.lat, me.lon], [lat, lon]) }; }).filter(Boolean).sort((a, b) => a.d - b.d); }
  async function nearby(q) {
    const f = fold(q), C = CAT.find(([re]) => re.test(f)); if (!C) throw Error('Hangi tür yer? (ör. eczane, hastane, benzinlik, ATM, market, otopark, cami, şarj istasyonu)');
    const me = await here(), rad0 = /yurume|yakin/.test(f) ? 1500 : 4000;
    const ql = `[out:json][timeout:20];(node${C[1]}(around:${rad0},${me.lat},${me.lon});way${C[1]}(around:${rad0},${me.lat},${me.lon}););out center 40;`;
    const ck = `${C[2]}|${me.lat.toFixed(2)}|${me.lon.toFixed(2)}|${rad0}`, cache = S.get('yerOnbellek', {}) || {}; let d = cache[ck] && NOW() - cache[ck].t < 864e5 ? cache[ck].d : null, kaynak = d ? 'OpenStreetMap/Overpass · bugün alınmış kayıt' : 'OpenStreetMap/Overpass';
    /* 7 Ara gerçek sınama: Cizre’de 39 eczane kayıtlı ama Overpass ~32 sn sürüyor → bekleme süresi uzun + günlük önbellek */ if (!d) for (const [host, ms] of [['https://overpass-api.de/api/interpreter', 45000], ['https://overpass.private.coffee/api/interpreter', 20000]]) { try { d = await getJ(host + '?data=' + encodeURIComponent(ql), ms, 'yer servisi geç yanıt verdi'); const c2 = Object.fromEntries(Object.entries(cache).filter(([, v]) => NOW() - v.t < 864e5).slice(-20)); c2[ck] = { t: NOW(), d }; S.set('yerOnbellek', c2); break; } catch {} }
    if (!d) { /* 7 Ara gerçek sınama: Overpass 35 sn’ye kadar gecikti → hızlı yedek: Photon (komoot, OSM verisi; saat/telefon bilgisi yok) */ try { const [k, v] = C[3].split(':'), j = await getJ(`https://photon.komoot.io/api/?q=${encodeURIComponent(v.replace(/_/g, ' '))}&lat=${me.lat}&lon=${me.lon}&osm_tag=${k}:${v}&limit=20&lang=default`, 12000, 'yedek yer servisi geç yanıt verdi'); d = { elements: (j.features || []).filter(f => f.geometry?.coordinates).map(f => ({ lat: f.geometry.coordinates[1], lon: f.geometry.coordinates[0], tags: { name: f.properties.name } })).filter(e => hav([me.lat, me.lon], [e.lat, e.lon]) <= rad0 * 2.5) }; kaynak = 'OpenStreetMap/Photon (yedek)'; } catch {} }
    if (!d) throw Error('Yer servisleri (Overpass ve Photon) şu an yanıt vermiyor — biraz sonra tekrar dene.'); inc('yakin');
    const L = parsePlaces(d, me).slice(0, 8); if (!L.length) return `📍 ${rad0 / 1000} km içinde kayıtlı ${C[2]} bulunamadı (OpenStreetMap verisi eksik olabilir).`;
    panel(); clearPlan(); P.places = L; P.me = { lat: me.lat, lon: me.lon, acc: me.acc }; P.map.layers.route = []; P.map.layers.alt = []; marks(); P.map.fit([[me.lat, me.lon], ...L.map(x => [x.lat, x.lon])]);
    $p('#navSum').textContent = `📍 Yakındaki ${C[2]} (${L.length})`; sub('Bir yere dokun → yol tarifi');
    $p('#navAlt').innerHTML = ''; const ol = $p('#navList'); ol.style.display = 'block'; ol.innerHTML = L.map((x, i) => `<li><button type="button" data-i="${i}" style="background:none;border:0;color:#8ab4f8;text-align:left;padding:2px 0;font:inherit">${x.ad}</button> · ${fmtD(x.d)}${x.saat ? ` · ${x.saat}` : ''}</li>`).join('');
    ol.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const x = L[+b.dataset.i]; planTo({ lat: x.lat, lon: x.lon, ad: x.ad }, /yaya/.test(P.prof) ? 'yaya' : (x.d < 1200 ? 'yaya' : 'arac')).catch(e => sub('⚠ ' + e.message)); });
    return `📍 YAKINDAKİ ${C[2].toUpperCase()} (${fmtD(rad0)} içinde, en yakından · ${kaynak})\n${L.map((x, i) => `${i + 1}. ${x.ad} — ${fmtD(x.d)}${x.saat ? ` · saat: ${x.saat}` : ''}${x.tel ? ` · ${x.tel}` : ''}`).join('\n')}\nHaritada birine dokun → yol tarifi.${C[2] === 'eczane' ? '\n⚠ Nöbetçi eczane bilgisi OpenStreetMap’te yok — gece/tatil için eczacılar odasının nöbetçi listesine bak.' : ''}`;
  }

  /* ================= kayıtlı yerler + paylaşım ================= */
  function savePlace(ad, p) { const L = (S.get('yerler', []) || []).filter(y => fold(y.ad) !== fold(ad)); L.push({ ad, lat: p.lat, lon: p.lon, t: NOW() }); S.set('yerler', L.slice(-40)); return L; }
  const ALIAS = { eve: 'ev', ev: 'ev', evime: 'ev', evim: 'ev', isyerine: 'is', isyeri: 'is', ise: 'is', is: 'is', klinige: 'klinik', klinig: 'klinik', klinik: 'klinik', klinigime: 'klinik', klinigim: 'klinik', fizyovitaya: 'klinik', fizyovita: 'klinik' };
  function shareLink(p) { return `https://maps.google.com/?q=${p.lat.toFixed(6)},${p.lon.toFixed(6)}`; }
  async function shareLoc(etaToo) {
    const me = await here(), e = S.get('eta', null), etaOk = etaToo && e && e.t > NOW() && P.nav;
    const msg = etaOk ? `${e.dest} yolundayım, tahmini varış ${clock(e.t)} (${fmtD(e.rem)} kaldı). Konumum: ${shareLink(me)}` : `Konumum: ${shareLink(me)}`;
    if (navigator.share) { try { await navigator.share({ text: msg }); return '📤 Paylaşım penceresi açıldı (gönderiyi sen seçersin).'; } catch {} }
    window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    return `📤 WhatsApp taslağı açıldı — kişiyi seç ve gönder’e bas:\n“${msg}”`;
  }

  /* ================= var olan rota kartlarına “SATÜRN’de yol göster” düğmesi ================= */
  try { new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) { if (!(n instanceof Element)) continue; const box = n.closest?.('.msg.ai') || (n.matches?.('.tool') ? n.parentElement : null); if (!box || box.dataset.navBtn) continue; const txt = box.textContent; if (!/^SATÜRN🚗 .+ → .+/s.test(txt) || !/Harita/.test(txt)) continue; const mm = txt.match(/🚗 (.+?) → ([^\n•]+?)\s*(?:•|\n|Mesafe)/); if (!mm) continue; box.dataset.navBtn = '1'; const tool = box.querySelector('.tool') || box; const b = document.createElement('button'); b.type = 'button'; b.textContent = '🧭 SATÜRN’de yol göster'; b.onclick = () => geocode(mm[2].trim()).then(B => planTo(B, 'arac', /bulunduğun yer|Konumun/.test(mm[1]) ? null : undefined)).catch(e => bubble('ai', '⚠ ' + e.message)); tool.append(b); } }).observe(document.getElementById('feed'), { childList: true, subtree: true }); } catch {}

  /* ================= öz-test (gerçek hesap, ağsız) ================= */
  function synthRoute(prof = 'arac') { /* kuzeye 600 m, sonra doğuya 400 m (sağa dönüş), varış */ const a = [37.3300, 42.1900], b = [a[0] + 600 / 111320, a[1]], cpt = [b[0], b[1] + 400 / (111320 * Math.cos(rad(b[0])))], pts = [a]; for (let i = 1; i <= 12; i++) pts.push([a[0] + (b[0] - a[0]) * i / 12, a[1]]); for (let i = 1; i <= 8; i++) pts.push([b[0], b[1] + (cpt[1] - b[1]) * i / 8]); const r = { distance: 1000, duration: prof === 'arac' ? 120 : 720, geometry: { coordinates: pts.map(p => [p[1], p[0]]) }, legs: [{ steps: [{ maneuver: { type: 'depart', location: [a[1], a[0]] }, name: 'Nusaybin Caddesi', distance: 600 }, { maneuver: { type: 'turn', modifier: 'right', location: [b[1], b[0]] }, name: 'Cudi Caddesi', distance: 400 }, { maneuver: { type: 'arrive', modifier: 'left', location: [cpt[1], cpt[0]] }, name: '', distance: 0 }] }] }; return { raw: r, pts, a, b, c: cpt }; }
  async function selfTest() {
    const R = [], T = async (ad, fn) => { try { const r = await fn(); R.push({ ad, ok: !!r.ok, k: r.k }); } catch (e) { R.push({ ad, ok: false, k: 'hata: ' + e.message }); } };
    await T('mesafe (haversine): Cizre–Mardin kuş uçuşu ≈ 129 km', () => { const d = hav([37.3253, 42.1903], [37.3129, 40.7339]) / 1000; return { ok: d > 125 && d < 132, k: d.toFixed(1) + ' km' }; });
    await T('harita izdüşümü: piksel ↔ koordinat gidiş-dönüş', () => { const [x, y] = wpx(37.33, 42.19, 15), [la, lo] = unpx(x, y, 15); return { ok: Math.abs(la - 37.33) < 1e-9 && Math.abs(lo - 42.19) < 1e-9, k: `${la.toFixed(6)}, ${lo.toFixed(6)}` }; });
    await T('Türkçe talimatlar', () => { const t = [instr({ maneuver: { type: 'turn', modifier: 'right' }, name: 'Cudi Caddesi' }).tx, instr({ maneuver: { type: 'roundabout', exit: 2 }, name: '' }).tx, instr({ maneuver: { type: 'fork', modifier: 'slight left' } }).tx, instr({ maneuver: { type: 'arrive', modifier: 'left' } }).tx, instr({ maneuver: { type: 'turn', modifier: 'uturn' } }).tx]; return { ok: t[0] === 'Sağa dönün, Cudi Caddesi yönüne' && t[1] === 'Göbekte 2. çıkıştan çıkın' && /sol şeritten/.test(t[2]) && /sol tarafta/.test(t[3]) && /U dönüşü/.test(t[4]), k: t.join(' | ') }; });
    await T('navigasyon: ilerleme, sesli uyarı sırası, dönüş, varış', () => { const s = synthRoute(), r = buildRoute(s.raw, 'arac'), N = new Nav(r), said = []; let last; for (let m = 0; m <= 1000; m += 10) { const p = m <= 600 ? [s.a[0] + m / 111320, s.a[1]] : [s.b[0], s.b[1] + (m - 600) / (111320 * Math.cos(rad(s.b[0])))]; last = N.update(p[0], p[1], 8); if (last.say) said.push(Math.round(last.prog) + ':' + last.say); } const ix = re => said.findIndex(x => re.test(x)); const o = [ix(/yola çıkın\. 600 metre sonra sağa dönün/), ix(/^\d+:500 metre sonra sağa dönün/), ix(/^\d+:150 metre sonra sağa/), ix(/^5[5-9]\d:Sağa dönün, Cudi Caddesi/), ix(/metre sonra varış noktası, sol tarafta/), ix(/Varış noktasına ulaştınız — hedef sol tarafta/)]; return { ok: o.every((v, i) => v >= 0 && (!i || v > o[i - 1])) && last.arrived && !said.some(x => /1,5 kilometre/.test(x)) && o[5] === said.length - 1, k: said.join(' ‖ ') }; });
    await T('navigasyon: yaya eşikleri (200/50 m) ve kalan süre orantılı', () => { const s = synthRoute('yaya'), r = buildRoute(s.raw, 'yaya'), N = new Nav(r), said = []; let mid; for (let m = 0; m <= 600; m += 10) { const u = N.update(s.a[0] + m / 111320, s.a[1], 5, 0); if (u.say) said.push(u.say); if (m === 300) mid = u; } return { ok: said.some(x => /^200 metre sonra sağa/.test(x)) && said.some(x => /^50 metre sonra/.test(x)) && Math.abs(mid.eta - 720 * 1000 * 0.7) < 15000 && Math.abs(mid.rem - 700) < 15, k: said.join(' ‖ ') + ` · kalan ${Math.round(mid.rem)} m` }; });
    await T('rotadan çıkış: 3 ardışık sapmada yeniden rota, tek sapmada değil', () => { const s = synthRoute(), r = buildRoute(s.raw, 'arac'), N = new Nav(r); N.update(s.a[0], s.a[1], 8); const off = [s.a[0] + 200 / 111320, s.a[1] + 120 / (111320 * Math.cos(rad(s.a[0])))]; const u1 = N.update(...off, 8), u2 = N.update(...off, 8), u3 = N.update(...off, 8); const N2 = new Nav(r); N2.update(s.a[0], s.a[1], 8); const v1 = N2.update(...off, 8), v2 = N2.update(s.a[0] + 210 / 111320, s.a[1], 8); return { ok: !u1.offRoute && !u2.offRoute && u3.offRoute && Math.abs(u3.off - 120) < 8 && !v2.offRoute, k: `sapma ${Math.round(u3.off)} m` }; });
    await T('GPS sıçraması geri sardırmaz (30 m tolerans)', () => { const s = synthRoute(), r = buildRoute(s.raw, 'arac'), N = new Nav(r); N.update(s.a[0] + 400 / 111320, s.a[1], 8); const u = N.update(s.a[0] + 100 / 111320, s.a[1], 8); return { ok: u.prog >= 369, k: Math.round(u.prog) + ' m' }; });
    await T('yakındaki yerler: mesafeye göre sıralama, adsız ve merkez noktalı yollar', () => { const me = { lat: 37.33, lon: 42.19 }, L = parsePlaces({ elements: [{ lat: 37.34, lon: 42.19, tags: { name: 'Uzak Eczane' } }, { type: 'way', center: { lat: 37.331, lon: 42.19 }, tags: { name: 'Yakın Eczane', opening_hours: 'Mo-Sa 08:30-19:00' } }, { lat: 37.335, lon: 42.19, tags: {} }] }, me); return { ok: L[0].ad === 'Yakın Eczane' && L[1].ad === 'adsız' && L[2].ad === 'Uzak Eczane' && Math.abs(L[0].d - 111) < 3, k: L.map(x => x.ad + ' ' + Math.round(x.d)).join(', ') }; });
    await T('kayıtlı yer: “eve götür” ev kaydını kullanır', async () => { const keep = localStorage.getItem('jarvisapp.harita.yerler'); try { savePlace('ev', { lat: 37.32, lon: 42.2 }); const g = await geocode('ev'); return { ok: g.lat === 37.32 && ALIAS.eve === 'ev', k: g.ad }; } finally { keep === null ? localStorage.removeItem('jarvisapp.harita.yerler') : localStorage.setItem('jarvisapp.harita.yerler', keep); } });
    await T('ekonomik rota (Valhalla): gerçek yanıt çözümü, Türkçe talimat', () => { const j = { trip: { summary: { length: 157.25, time: 7023.4, has_toll: false, has_highway: false }, legs: [{ shape: 'o{cefAk}anoAJvAeB|OkA|J_CdGW`B}@~F{B~]XfE`QxT~@tBvJhHlJpG`I~JrLdJnIdG`DbAfGjBtLrGjGhB|UpCjPbDl[lDz_@xL', maneuvers: [{ type: 1, instruction: 'Şen Caddesi üzerinde batı yönüne doğru sürün.', street_names: ['Şen Caddesi'], length: 0.559, begin_shape_index: 0 }, { type: 10, instruction: 'Mir Abdal Caddesi yönüne sağa dönün.', length: 1.2, begin_shape_index: 5 }, { type: 4, instruction: 'Varış noktanıza ulaştınız.', length: 0, begin_shape_index: 23 }] }] } }; const r = buildValhalla(j); return { ok: Math.abs(r.coords[0][0] - 37.325) < 0.01 && Math.abs(r.coords[0][1] - 42.193) < 0.01 && r.steps[1].ok === '↱' && r.steps[1].tx === 'Mir Abdal Caddesi yönüne sağa dönün' && r.steps.at(-1).type === 'arrive' && r.dist === 157250 && r.prof === 'ekonomik', k: `${r.coords.length} nokta · ${r.coords[0].map(v => v.toFixed(4)).join(',')} · ${r.steps[1].tx}` }; });
    const ok = R.filter(r => r.ok).length;
    return { R, ok, n: R.length, text: `🗺 HARİTA/NAVİGASYON TESTİ: ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.ad} — ${r.k}`).join('\n') };
  }

  /* ================= komutlar ================= */
  TOOLS.navigasyon = { d: 'navigasyon|hedef adres/yer|arac/yaya/bisiklet — uygulama içi haritada rota çizer, adım adım sesli yol tarifi hazırlar', run: async ([q, p]) => planTo(await geocode(q), /yaya|yuru/.test(fold(p || '')) ? 'yaya' : /bisik/.test(fold(p || '')) ? 'bisiklet' : 'arac') };
  TOOLS.yakindaki = { d: 'yakindaki|yer türü (eczane, hastane, benzinlik, ATM, market, otopark, cami, şarj…) — yakındaki yerleri mesafeye göre listeler, haritada gösterir', run: async ([q]) => nearby(q || '') };
  TOOL_GROUPS.push([/harita|yol|rota|götür|gotur|navigasyon|yakın|yakin|eczane|hastane|benzin|atm|nerede/i, /^(navigasyon|yakindaki)$/]);
  const _lc = localCommand;
  localCommand = t0 => {
    if (guest()) return _lc(t0);
    const raw = String(t0 || '').trim().replace(/^(jarvis|satürn|saturn)\s*[,:!–-]?\s+/i, '').replace(/[?!.]+$/, ''), f = fold(raw).replace(/['’]/g, '').trim(); let m;
    try {
      let prof = 'arac', r2 = raw; const pm = r2.match(/^(yürüyerek|yuruyerek|yaya|bisikletle|arabayla|araçla|aracla|gişesiz yoldan|gisesiz yoldan|gişesiz|gisesiz|ekonomik yoldan|ekonomik rota(?:yla)?|en kısa yoldan|en kisa yoldan|otoyolsuz|ücretsiz yoldan|ucretsiz yoldan)\s*[,:]?\s+/i); if (pm) { prof = /yür|yur|yaya/i.test(pm[1]) ? 'yaya' : /bisik/i.test(pm[1]) ? 'bisiklet' : /gi[sş]e|ekonomik|k[ıi]sa|otoyol|[uü]cretsiz/i.test(pm[1]) ? 'ekonomik' : 'arac'; r2 = r2.slice(pm[0].length); }
      const f2 = fold(r2).replace(/['’]/g, '').trim();
      if (/^(harita|haritayi ac|haritami ac|haritada beni goster|haritada neredeyim|harita ac)$/.test(f2)) return later(async () => { const me = await here(); panel(); clearPlan(); P.places = []; P.me = { lat: me.lat, lon: me.lon, acc: me.acc }; P.map.layers.route = []; P.map.layers.alt = []; P.map.view(me.lat, me.lon, 16); marks(); $p('#navSum').textContent = '📍 Konumun'; sub(`±${Math.round(me.acc || 0)} m doğruluk · hedef söyle: “X’e götür”`); return `🗺 Harita açıldı — konumun ±${Math.round(me.acc || 0)} m.`; }, '🗺 Konumun alınıyor…');
      if ((m = r2.match(/^(.{2,40}?)(?:['’](?:n[ıiuü]n|[ıiuü]n))?\s+haritas[ıi](?:n[ıi])?\s+(?:aç|göster|getir)$/i)) && !/\b(?:dunya|gokyuzu|yildiz|deprem|afet|sicaklik|hava|yagis|radar|ucus|uydu|zihin|kavram|risk|trafik|yetenek|bilgi|agri|dermatom|miyotom|beyin|kas|sinir|site|isi|ses|konum|el|kure|ruzgar|yangin|nufus|goc|tarih|eski|fiziki|siyasi)(?:n?in|lari|larin|larinin|si)?$/.test(fold(m[1]))) { const yer = m[1].trim(); return later(async () => { const g = await geocode(yer, true).catch(() => geocode(yer)); /* şehir adı önce dünyada aranır: “Berlin” Mersin’de bir sokağı açıyordu */ try { window.jarvisStage?.close?.(); } catch {} panel(); clearPlan(); P.places = [{ lat: g.lat, lon: g.lon, ad: yer }]; P.map.layers.route = []; P.map.layers.alt = []; P.map.view(g.lat, g.lon, 13); if (g.kutu?.length === 4 && g.kutu.every(isFinite) && Math.max(g.kutu[1] - g.kutu[0], g.kutu[3] - g.kutu[2]) > 0.25) P.map.fit([[g.kutu[0], g.kutu[2]], [g.kutu[1], g.kutu[3]]]); /* il/ülke: tamamı görünsün */ marks(); $p('#navSum').textContent = '📍 ' + yer; sub(String(g.ad || yer).slice(0, 90)); return `🗺 ${yer} haritada açık. “${yer} yol tarifi” dersen rotayı çizerim.`; }, `🗺 ${yer} haritası açılıyor…`); }
      if (/^(navigasyonu baslat|yonlendirmeyi baslat|basla|navigasyon baslat|yola cik)$/.test(f2) && P.routes.length) {
        const id=navId;
        if(P.watch!=null)return P.nav?'🗺 Haritada navigasyon zaten açık.':waiting;
        return later(()=>id===navId?startNav():null,'🗺 Haritada navigasyon için konum kontrol ediliyor…');
      }
      if (/^(navigasyonu durdur|navigasyonu bitir|yonlendirmeyi durdur|haritayi kapat)$/.test(f2)) { if (!P.el) {++requestId;return f2 === 'haritayi kapat' ? '🗺 Şu an açık harita yok.' : '🧭 Şu an açık bir navigasyon yok.';} closePanel(); return f2 === 'haritayi kapat' ? '🗺 Harita kapatıldı.' : '🧭 Navigasyon kapatıldı.'; }
      if (/^(ne kadar kaldi|varisa ne kadar var|kac km kaldi|ne zaman varirim)$/.test(f2) && P.nav) { const e = S.get('eta', null); return e ? `🧭 ${e.dest}: ${fmtD(e.rem)} kaldı · varış ≈ ${clock(e.t)}` : null; }
      if (/^(sonraki donus|sonraki talimat|simdi ne yapacagim|tekrar soyle)$/.test(f2) && P.nav) { const t = S.get('sonSoz', ''); if (t) speak(t); return '🧭 ' + (t || 'Henüz talimat yok.'); }
      if (/^(konumumu paylas|konum paylas|nerede oldugumu paylas)$/.test(f2)) return later(() => shareLoc(false), '📤 Konum alınıyor…');
      if (/^(varis saatimi paylas|varis zamanimi paylas|eta paylas)$/.test(f2)) return later(() => shareLoc(true), '📤 Hazırlanıyor…');
      if ((m = raw.match(/^(.{2,30}?)\s+adresim\s*[:=]\s*(.+)$/i))) { const ad = fold(m[1]).trim(), adr = m[2].trim(); return later(async () => { const g = await geocode(adr); savePlace(ad, g); return `📌 “${ad}” kaydedildi: ${g.ad}\nArtık “${ad === 'ev' ? 'eve' : ad === 'klinik' ? 'kliniğe' : ad + '’e'} götür” diyebilirsin.`; }, '📌 Adres bulunuyor…'); }
      if ((m = raw.match(/^(?:bu konumu|buray[ıi]|konumumu)\s+kaydet\s*[:,]?\s*(.{1,30})$/i))) { const ad = fold(m[1]).trim(); return later(async () => { const g = await here(); savePlace(ad, g); return `📌 Bulunduğun yer “${ad}” olarak kaydedildi (±${Math.round(g.acc || 0)} m).`; }, '📌 Konum alınıyor…'); }
      if (/^(kayitli yerlerim|kayitli yerler|yerlerim)$/.test(f2)) { const L = S.get('yerler', []) || []; return L.length ? `📌 KAYITLI YERLER\n${L.map(y => `• ${y.ad}`).join('\n')}\n“${L[0].ad} götür” → yol tarifi · “kayıtlı yeri sil: ad”` : '📌 Kayıtlı yer yok. “ev adresim: …” ya da “bu konumu kaydet: klinik” de.'; }
      if ((m = f2.match(/^kayitli yeri sil\s*:\s*(.+)$/))) { const L = (S.get('yerler', []) || []).filter(y => fold(y.ad) !== m[1].trim()); S.set('yerler', L); return '🗑 Silindi.'; }
      if ((m = f2.match(/^(?:en yakin|yakindaki|yakinimdaki|yakinda|civardaki|yakindaki acik)\s+(.+?)(?:\s+nerede|\s+var mi|lar|ler)?$/)) || (m = f2.match(/^(.+?)\s+(?:nerede|var mi) yakinda$/)) || (m = f2.match(/^(?:bana )?(?:en yakin|yakin) (.+?)(?:yi|yu|i|u|a|e|ye|ya)? (?:bul|goster)$/))) { if (CAT.some(([re]) => re.test(m[1]))) return later(() => nearby(m[1]), `📍 Yakındaki ${m[1]} aranıyor… (OpenStreetMap yer servisi yavaş olabilir, ~30 sn)`); }
      /* hedef: “navigasyon: X”, “X'e götür”, “X'e yol tarifi”, “A'dan B'ye yol tarifi”, “eve götür” */
      let dest = null, from = null;
      if ((m = r2.match(/^(?:navigasyon|yol göster|yol goster|rota çiz|rota ciz|beni götür|beni gotur|yol tarifi|haritada yol tarifi|götür|gotur)\s*[:,]\s*(.{2,80})$/i))) dest = m[1];
      else if ((m = r2.match(/^(.{2,60}?)['’]?(?:dan|den|tan|ten)\s+(.{2,60}?)['’]?(?:ya|ye|a|e|na|ne)\s+(?:yol tarifi|nasıl giderim|nasil giderim|rota|götür|gotur)$/i))) { from = m[1]; dest = m[2]; }
      else if ((m = r2.match(/^(?:beni\s+)?(.{2,60})\s+(?:götür|gotur|beni götür|beni gotur|yol tarifi|yol tarifi ver|nasıl giderim|nasil giderim|yol göster|yol goster|navigasyon|navigasyonu başlat|navigasyonu baslat)$/i)) && /(ya|ye|a|e)$/i.test(m[1]) && !/^(bana|sana|ona|bize|size|onlara|kendime|hayata|doğruya|dogruya|başa|basa)$/i.test(m[1].trim())) { const w = m[1]; dest = /['’]/.test(w) ? [w.slice(0, w.search(/['’][^'’]*$/))] : [w.replace(/(ya|ye|a|e)$/i, ''), w.replace(/(na|ne|ya|ye)$/i, ''), w.replace(/(nına|nine|sına|sine)$/i, 'sı')].filter((x, i, A) => x.length > 1 && A.indexOf(x) === i); }
            if (dest) { const request=++requestId; const C0 = (Array.isArray(dest) ? dest : [dest]).map(x => ALIAS[fold(x).replace(/['’]/g, '').trim()] || x), d0 = C0[0]; const autoStart = /baslat|götür|gotur/i.test(raw); return later(async () => { let B = null, err; for (const c of C0) { if(request!==requestId)return null; try { B = await geocode(c); break; } catch (e) { err = e; } } if(request!==requestId)return null; if (!B) throw err; const A = from ? await geocode(from) : null; if(request!==requestId||!navAllowed())return null; const t = await planTo(B, prof, A); if(!t)return null; if (autoStart && !A) { const status=await startNav(); return status?t.replace(/\nHaritada “▶ Başlat”a dokun.*$/s,'\n'+status):null; } return t; }, `${PROF[prof][1]} ${d0} için rota hesaplanıyor…`); }
      if (/^(harita testi|navigasyon testi)$/.test(f2)) return later(async () => (await selfTest()).text, '🗺 Sınanıyor…');
    } catch (e) { return '⚠ ' + e.message; }
    return _lc(t0);
  };
  window.jarvisHarita = { poly6, buildValhalla, PROF, CAR, here, fmtD, fmtT, clock, hav, bearing, wpx, unpx, nearestOnSeg, instr, buildRoute, routeFetch, geocode, Nav, MiniMap, planTo, startNav, stopNav, closePanel, nearby, parsePlaces, savePlace, shareLoc, selfTest, synthRoute, P, onFix };
})();

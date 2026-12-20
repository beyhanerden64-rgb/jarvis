'use strict';
/* SATÜRN 52.46 — TANRININ GÖZÜ (Küresel Görüş’ün ÜSTÜNE; harita, deprem, afet, radar, uçuş katmanlarını tekrar yazmaz, yenilerini ekler)
 *  📷 KAMERALAR — OpenStreetMap’te işaretli (1) HERKESE AÇIK canlı web kameraları (webcam / contact:webcam bağlantısı olanlar) ve
 *     (2) güvenlik kameralarının (MOBESE/CCTV, man_made=surveillance) YALNIZ KONUMU. Overpass API, ücretsiz, anahtarsız.
 *     MOBESE ve özel kameraların GÖRÜNTÜSÜ kamuya açık değildir; SATÜRN bunlara erişmez, şifre denemez, açık kamera taraması yapmaz.
 *     Her yer için “YouTube’da canlı yayın ara” bağlantısı verilir (yayıncıların kendi açtığı yayınlar).
 *  🛰 UYDULAR — CelesTrak’ın en parlak ~150 uydusu + ISS + Tiangong + Hubble: TLE + SGP4 (satellite.js, MIT) ile 5 sn’de bir HESAPLANAN konum.
 *  🌃 GECE IŞIKLARI — NASA GIBS VIIRS Black Marble (gece uydu görüntüsü; ARŞİV 2016 — canlı gösterilmez).
 *  👁 “tanrının gözü” — paneli açar; deprem + afet + uydular + kameralar birlikte, sesli özet.
 *  Kişileri izleme/kimlik bulma YOK: kamera konumu ve kamuya açık yayın bağlantısı dışında hiçbir şey toplanmaz. */
(() => {
  const S = { get: (k, d) => store.get('gozcu.' + k, null) ?? d, set: (k, v) => store.set('gozcu.' + k, v) };
  const KU = () => window.jarvisKure, NOW = () => Date.now(), R2D = 180 / Math.PI;
  const F = s => (typeof fold === 'function' ? fold(String(s || '')) : String(s || '').toLowerCase()).replace(/[?!.]+$/, '').replace(/^(saturn|jarvis)[, ]+/, '').trim();
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', String(t)); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 20); return msg; };
  const G = { on: new Set(), cam: [], sat: [], satT: 0, recs: null, err: {} };
  const info = h => { const e = KU()?.K?.el?.querySelector('#kInfo'); if (e) e.innerHTML = String(h).replace(/\n/g, '<br>'); };
  const safeUrl = u => /^https?:\/\//i.test(String(u || '').trim()) ? String(u).trim() : null;

  /* ---------- 📷 kameralar (OSM Overpass) ---------- */
  const OVER = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
  function parseCams(j) {
    return (j.elements || []).map(e => { const t = e.tags || {}, lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon; if (lat == null) return null;
      const url = safeUrl(t['contact:webcam'] || t.webcam || t['camera:url'] || (t['webcam'] && t.website));
      const surv = t.man_made === 'surveillance';
      return { id: e.type + e.id, lat, lon, ad: t.name || t.description || (surv ? 'Güvenlik kamerası' : 'Web kamerası'), tur: url ? 'acik' : surv ? 'guvenlik' : 'diger',
        sahip: t.operator || '', tip: t['surveillance:type'] || t['camera:type'] || '', alan: t.surveillance || '', url };
    }).filter(Boolean);
  }
  async function loadCams(lat, lon, km) {
    const r = Math.round(Math.min(60, Math.max(2, km)) * 1000);
    const q = `[out:json][timeout:25];(node(around:${r},${lat},${lon})["contact:webcam"];node(around:${r},${lat},${lon})["webcam"];way(around:${r},${lat},${lon})["contact:webcam"];node(around:${r},${lat},${lon})["man_made"="surveillance"];);out center 400;`;
    /* 52.47: aynalar AYNI ANDA denenir, ilk geçerli cevap alınır (ücretsiz sunucular sık meşgul) */
    const errs = [], one = async u => { const host = u.split('/')[2]; try { const res = await Promise.race([fetch(u + '?data=' + encodeURIComponent(q)), new Promise((_, x) => setTimeout(() => x(Error('zaman aşımı')), 40000))]);
      const txt = await res.text(); if (!res.ok) throw Error('HTTP ' + res.status); if (!/^\s*\{/.test(txt)) throw Error('meşgul (' + (txt.match(/<p><strong[^>]*>[^<]*<\/strong>:?\s*([^<]{0,80})/)?.[1] || txt.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 60)).trim() + ')');
      const L = parseCams(JSON.parse(txt)); G.camSrc = host; return L; } catch (e) { errs.push(host + ': ' + e.message); throw e; } };
    try { const L = await Promise.any(OVER.map(one)); G.camAt = NOW(); G.err.cam = ''; return L; } catch {}
    const last = { message: errs.join(' · ') };
    G.err.cam = last?.message || 'erişilemedi'; throw Error('Kamera haritası (OpenStreetMap Overpass) şu an yanıt vermiyor: ' + G.err.cam);
  }
  const ytLive = place => `https://www.youtube.com/results?search_query=${encodeURIComponent(place + ' canlı kamera')}&sp=EgJAAQ%253D%253D`;
  function camText(L, place) {
    const a = L.filter(c => c.tur === 'acik'), g = L.filter(c => c.tur === 'guvenlik');
    return `📷 KAMERALAR — ${esc(place)} çevresi (OpenStreetMap, ${new Date(G.camAt).toLocaleTimeString('tr-TR')})\n` +
      `• Herkese açık canlı web kamerası: <b>${a.length}</b>${a.length ? ' — ' + a.slice(0, 6).map(c => `<a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">${esc(c.ad)}</a>`).join(' · ') : ''}\n` +
      `• Haritada işaretli güvenlik kamerası konumu (MOBESE/CCTV): <b>${g.length}</b> — yalnız konum; görüntüleri kamuya açık değil, erişilmez.\n` +
      `• <a href="${ytLive(place)}" target="_blank" rel="noopener noreferrer">YouTube’da “${esc(place)} canlı kamera” yayınları</a>\n` +
      `Not: OSM gönüllü verisidir; eksik olabilir. Yeşil = açık yayın, gri = yalnız konum.`;
  }

  /* ---------- 🛰 uydular (CelesTrak + SGP4) ---------- */
  let SAT = null; const satlib = async () => SAT || (SAT = await import('https://cdn.jsdelivr.net/npm/satellite.js@5.0.0/+esm'));
  const parseTLE = txt => { const L = String(txt).trim().split(/\r?\n/).map(s => s.trim()).filter(Boolean), out = []; for (let i = 0; i + 2 < L.length + 0; i += 3) if (/^1 /.test(L[i + 1]) && /^2 /.test(L[i + 2])) out.push({ ad: L[i], l1: L[i + 1], l2: L[i + 2] }); return out; };
  async function loadSats() {
    const c = S.get('tle', null); let T;
    if (c && NOW() - c.t < 12 * 3600e3) T = c.L;
    else { const get = async u => { const r = await fetch(u); if (!r.ok) throw Error('CelesTrak HTTP ' + r.status); return parseTLE(await r.text()); };
      /* CelesTrak aynı yerden sık istekleri geri çevirebiliyor → sırayla, sonra yedek kaynak (TLE API, tle.ivanstanojevic.me) */
      T = []; const why = [];
      for (const u of ['https://celestrak.org/NORAD/elements/gp.php?GROUP=visual&FORMAT=TLE', 'https://celestrak.org/NORAD/elements/gp.php?GROUP=stations&FORMAT=TLE']) { try { T.push(...await get(u)); } catch (e) { why.push('CelesTrak ' + e.message); } }
      if (!T.some(t => t.l1.startsWith('1 25544'))) for (const n of [25544, 48274, 20580]) { try { const r = await fetch('https://tle.ivanstanojevic.me/api/tle/' + n); if (!r.ok) throw Error('HTTP ' + r.status); const j = await r.json(); if (j.line1) T.push({ ad: j.name, l1: j.line1, l2: j.line2 }); } catch (e) { why.push('TLE API ' + e.message); } }
      if (!T.length) { if (c?.L?.length) T = c.L; else throw Error('Uydu yörünge verisi alınamadı (' + why.join(' · ') + ').'); }
      const seen = new Set(); T = T.filter(t => { const id = t.l1.slice(2, 7); if (seen.has(id)) return false; seen.add(id); return true; }); S.set('tle', { t: NOW(), L: T }); }
    const sat = await satlib(); G.recs = T.map(t => ({ ...t, rec: sat.twoline2satrec(t.l1, t.l2), no: +t.l1.slice(2, 7) })); G.tleAt = (S.get('tle', null) || {}).t || NOW(); return G.recs.length;
  }
  async function satPositions(d = new Date()) {
    if (!G.recs) await loadSats(); const sat = await satlib(), gm = sat.gstime(d);
    G.sat = G.recs.map(s => { try { const pv = sat.propagate(s.rec, d); if (!pv?.position) return null; const g = sat.eciToGeodetic(pv.position, gm); const v = pv.velocity ? Math.hypot(pv.velocity.x, pv.velocity.y, pv.velocity.z) : 0;
      return { ad: s.ad, no: s.no, lat: g.latitude * R2D, lon: ((g.longitude * R2D + 540) % 360) - 180, km: g.height, v, ozel: [25544, 48274, 20580].includes(s.no) }; } catch { return null; } }).filter(x => x && isFinite(x.lat));
    return G.sat;
  }
  const satName = s => s.no === 25544 ? 'ISS (Uluslararası Uzay İstasyonu)' : s.no === 48274 ? 'Tiangong (Çin uzay istasyonu)' : s.no === 20580 ? 'Hubble Uzay Teleskobu' : s.ad;

  /* ---------- harita bağlama ---------- */
  function hook() {
    const K = KU()?.K; if (!K?.el || !K.map) return null; const map = K.map;
    if (!map.__gz) { map.__gz = true; const d0 = map.draw.bind(map);
      map.draw = (...a) => { const base = (map.layers.marks || []).filter(m => !m.gz); map.layers.marks = [...base, ...marks()]; if (G.on.has('gece')) { if (map.base?.id !== 'gece') { G.prevBase = map.base; map.base = { id: 'gece', u: (z, x, y) => `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_Black_Marble/default/2016-01-01/GoogleMapsCompatible_Level8/${z}/${y}/${x}.png`, max: 8 }; if (map.z > 8) map.z = 8; for (const [, im] of map.tiles) im.remove(); map.tiles.clear(); } } else if (map.base?.id === 'gece' && G.prevBase) { map.base = G.prevBase; for (const [, im] of map.tiles) im.remove(); map.tiles.clear(); } return d0(...a); };
      const bar = K.el.firstElementChild, mk = (id, t) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.gz = id; b.textContent = t; b.style.cssText = 'padding:7px 10px;border-radius:14px;border:1px solid #2a3340;background:#18202a;color:#eef;font-size:13px'; b.onclick = () => toggle(id).then(t2 => t2 && info(t2)).catch(e => info('⚠ ' + esc(e.message))); return b; };
      bar?.append(mk('kamera', '📷 Kameralar'), mk('uydu', '🛰 Uydular'), mk('gece', '🌃 Gece'));
    }
    return K;
  }
  function marks() {
    const M = [];
    if (G.on.has('kamera')) for (const c of G.cam) M.push({ gz: 1, dot: 1, lat: c.lat, lon: c.lon, r: c.tur === 'acik' ? 7 : 4, col: c.tur === 'acik' ? '#34a853' : '#9e9e9e', t: c.tur === 'acik' ? '📷' : '', fs: 9,
      click: () => info(c.tur === 'acik' ? `📷 <b>${esc(c.ad)}</b>${c.sahip ? ' · ' + esc(c.sahip) : ''}<br><a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">Canlı yayını aç ↗</a> (sahibinin kamuya açık sayfası)` : `📍 ${esc(c.ad)}${c.sahip ? ' · işleten: ' + esc(c.sahip) : ''}${c.tip ? ' · ' + esc(c.tip) : ''}${c.alan ? ' · ' + esc(c.alan) : ''}<br>Yalnız konum (OpenStreetMap). Görüntüsü kamuya açık değil; SATÜRN erişmez.`) });
    if (G.on.has('uydu')) for (const s of G.sat) M.push({ gz: 1, dot: 1, lat: s.lat, lon: s.lon, r: s.ozel ? 8 : 3, col: s.ozel ? '#ffb300' : '#80deea', t: s.ozel ? '🛰' : '', fs: 10,
      click: () => info(`🛰 <b>${esc(satName(s))}</b> · ${s.lat.toFixed(2)}°, ${s.lon.toFixed(2)}° · yükseklik ${Math.round(s.km)} km · hız ${s.v.toFixed(1)} km/sn<br>Konum HESAPLANDI (CelesTrak TLE ${new Date(G.tleAt).toLocaleString('tr-TR')} + SGP4; birkaç km sapabilir).`) });
    return M;
  }
  const redraw = () => { try { KU()?.K?.map?.draw(); } catch {} };
  async function placeName(lat, lon) { try { const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&accept-language=tr&zoom=10&lat=${lat}&lon=${lon}`); const j = await r.json(); return (j.address?.town || j.address?.city || j.address?.county || j.address?.state || j.display_name || '').split(',')[0] || `${lat.toFixed(2)}, ${lon.toFixed(2)}`; } catch { return `${lat.toFixed(2)}, ${lon.toFixed(2)}`; } }
  async function toggle(k, force) {
    KU().panel(); const K = hook(); if (!K) throw Error('Küresel Görüş paneli açılamadı.');
    if (G.on.has(k) && !force) { G.on.delete(k); if (k === 'uydu') clearInterval(G.satT); btns(); redraw(); return `${k} katmanı kapandı.`; }
    if (k === 'kamera') { const [la, lo] = K.map.c, km = Math.max(3, 40075 * Math.cos(la / R2D) / 2 ** K.map.z * 2); info('📷 Kameralar aranıyor…'); G.cam = await loadCams(la, lo, km); G.on.add(k); btns(); redraw(); return camText(G.cam, await placeName(la, lo)); }
    if (k === 'uydu') { info('🛰 Yörüngeler hesaplanıyor…'); await satPositions(); G.on.add(k); clearInterval(G.satT); G.satT = setInterval(() => { if (!KU()?.K?.el || !G.on.has('uydu')) { clearInterval(G.satT); return; } satPositions().then(redraw).catch(() => {}); }, 5000); btns(); redraw(); return satText(); }
    if (k === 'gece') { G.on.add(k); btns(); redraw(); return '🌃 Gece ışıkları: NASA VIIRS Black Marble (2016 — ARŞİV görüntü, canlı değil). Kapatmak için tekrar dokun.'; }
    throw Error('Bilinmeyen katman: ' + k);
  }
  const btns = () => KU()?.K?.el?.querySelectorAll('[data-gz]').forEach(b => { b.style.background = G.on.has(b.dataset.gz) ? '#1a73e8' : '#18202a'; });
  function satText() {
    const o = G.sat.filter(s => s.ozel).map(s => `${satName(s)}: ${s.lat.toFixed(1)}°, ${s.lon.toFixed(1)}° · ${Math.round(s.km)} km`);
    return `🛰 UYDULAR — ${G.sat.length} uydu haritada, 5 sn’de bir güncellenir (CelesTrak TLE + SGP4 ile HESAPLANAN konum)\n${o.join('\n')}`;
  }
  async function godsEye() {
    const K = KU(); K.panel(); hook(); const out = [];
    for (const k of ['deprem', 'afet']) { try { if (!K.K.layers.has(k)) await K.toggle(k); out.push(k === 'deprem' ? `〰 ${K.K.data.deprem?.length ?? 0} deprem (24 sa)` : `🔥 ${K.K.data.eonet?.length ?? 0} doğal olay`); } catch (e) { out.push(`⚠ ${k}: ${e.message}`); } }
    try { await toggle('uydu', true); out.push(`🛰 ${G.sat.length} uydu`); } catch (e) { out.push('⚠ uydular: ' + e.message); }
    try { await toggle('kamera', true); out.push(`📷 ${G.cam.filter(c => c.tur === 'acik').length} açık kamera, ${G.cam.filter(c => c.tur === 'guvenlik').length} güvenlik kamerası konumu`); } catch (e) { out.push('⚠ kameralar: ' + e.message); }
    const t = '👁 TANRININ GÖZÜ açık — ' + out.join(' · ') + '.\nKatmanlar: 〰 deprem · 🔥 afet · 🌧 radar · ✈ uçuş · 🛰 uydular · 📷 kameralar · 🌃 gece. Haritayı kaydırıp “kameraları yenile” diyebilirsin.\nGizlilik: kişi izleme/kimlik bulma yok; özel ve MOBESE görüntülerine erişilmez.';
    info(t); try { if (typeof voiceSession !== 'undefined' && voiceSession.read) voiceSession.read(t.split('\n')[0].replace(/[👁〰🔥🛰📷]/gu, '')); } catch {}
    return t;
  }

  /* ---------- komutlar ---------- */
  const _lc = localCommand;
  localCommand = t0 => {
    const f = F(t0);
    if (/^(tanrinin gozu|tanri gozu|gods eye|god s eye|her seyi gor|dunyayi izle|dunyayi goster)$/.test(f)) return later(godsEye, '👁 Tanrının Gözü açılıyor…');
    if (/^(kameralar|canli kameralar|kameralari goster|mobese|mobese kameralari|mobeseler|guvenlik kameralari|sehir kameralari|trafik kameralari|yakindaki kameralar|kameralari yenile)$/.test(f)) return later(async () => (await toggle('kamera', true)).replace(/<[^>]+>/g, ''), '📷 Kameralar aranıyor (OpenStreetMap)…');
    if (/^(uydular|uydular haritada|uydulari goster|uzaydaki uydular|uzay istasyonu haritada|iss haritada)$/.test(f)) return later(() => toggle('uydu', true), '🛰 Yörüngeler hesaplanıyor…');
    if (/^(gece isiklari|dunya gece|geceden dunya|gece haritasi)$/.test(f)) return later(() => toggle('gece', true), '🌃');
    if (/^(gozcu testi|tanrinin gozu testi)$/.test(f)) return later(async () => (await selfTest()).text, '👁 Sınanıyor…');
    return _lc(t0);
  };
  async function selfTest() {
    const R = [], T = (ad, ok, k = '') => R.push({ ad, ok: !!ok, k });
    const c = parseCams({ elements: [{ type: 'node', id: 1, lat: 41, lon: 29, tags: { 'contact:webcam': 'https://ornek.tr/cam', name: 'Sahil' } }, { type: 'node', id: 2, lat: 41.1, lon: 29.1, tags: { man_made: 'surveillance', operator: 'Emniyet' } }, { type: 'node', id: 3, lat: 41, lon: 29, tags: { webcam: 'javascript:alert(1)' } }] });
    T('kamera ayrıştırma + zararlı bağlantı süzgeci', c[0].tur === 'acik' && c[1].tur === 'guvenlik' && c[1].url === null && c[2].url === null);
    T('TLE ayrıştırma', parseTLE('ISS (ZARYA)\n1 25544U 98067A   26348.5 .0001 00000-0 10000-3 0  9990\n2 25544  51.6400 100.0000 0005000  90.0000 270.0000 15.50000000 10000').length === 1);
    try { const n = await loadSats(); const P = await satPositions(); const iss = P.find(s => s.no === 25544); T('uydu konumları hesaplandı (gerçek TLE)', n > 20 && iss && Math.abs(iss.lat) <= 52 && iss.km > 300 && iss.km < 500, `${n} uydu · ISS ${iss ? iss.lat.toFixed(1) + '°, ' + Math.round(iss.km) + ' km' : 'yok'}`); } catch (e) { T('uydu konumları hesaplandı (gerçek TLE)', false, e.message); }
    try { const L = await loadCams(41.0082, 28.9784, 8); T('kamera haritası (gerçek Overpass, İstanbul)', L.length > 0, `${L.filter(x => x.tur === 'acik').length} açık · ${L.filter(x => x.tur === 'guvenlik').length} güvenlik konumu`); } catch (e) { T('kamera haritası (gerçek Overpass, İstanbul)', false, e.message); }
    const ok = R.filter(x => x.ok).length; return { R, ok, n: R.length, text: `🧪 TANRININ GÖZÜ TESTİ ${ok}/${R.length}\n` + R.map(x => `${x.ok ? '✓' : '✗'} ${x.ad}${x.k ? ' — ' + x.k : ''}`).join('\n') };
  }
  window.jarvisGozcu = { parseCams, parseTLE, loadCams, loadSats, satPositions, toggle, godsEye, selfTest, G };
})();

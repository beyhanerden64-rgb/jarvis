'use strict';
/* SATÜRN 48.5 — KÜRESEL GÖRÜŞ (OSIRIS benzeri dünya haritası; OSIRIS: simplifaisoul/osiris, MIT — veri kaynağı yaklaşımı örnek alındı, kod kopyalanmadı;
 * OSIRIS’teki port/zafiyet tarama gibi keşif-saldırı araçları BİLEREK alınmadı).
 * Kaynaklar 7 Aralık 2026’da GitHub Actions üzerinden GERÇEK istekle sınandı (bg/kure.mjs) — tarayıcıdan erişim (CORS) dahil:
 *   ✓ tarayıcıdan: USGS deprem · EMSC deprem (+ canlı WebSocket akışı; AFAD/KOERI bildirimleri EMSC’de “auth” alanında) · NASA EONET doğal olaylar
 *     · GDACS afet uyarıları · RainViewer yağış radarı · NASA GIBS günlük uydu · EOX Sentinel-2 bulutsuz mozaik · Open-Meteo · Vikipedi konum
 *     · Valhalla rota · Nominatim · MapLibre GL (3B küre)
 *   ⚠ tarayıcı ENGELLİ (CORS yok): adsb.lol uçuşlar, AFAD API → yalnız bilgisayar yardımcısı (web_al) üzerinden · OpenSky (yalnız kendi sitesine izin)
 *   ✗ çalışmıyor: GDELT coğrafi haber API’si (kapalı/429) · airplanes.live (403) · ücretsiz canlı trafik · ücretsiz AIS gemi verisi (anahtar gerekir)
 * Her katman: kaynak, çekim saati, verinin yaşı, gecikme → “CANLI / GECİKMELİ / ARŞİV” etiketiyle gösterilir; canlı olmayan veri canlı gösterilmez. */
(() => {
  const S = { get: (k, d) => store.get('kure.' + k, d ?? null), set: (k, v) => store.set('kure.' + k, v) };
  const H = () => window.jarvisHarita, NOW = () => Date.now();
  const guest = () => !!window.jarvisUltra?.guest?.();
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', String(t)); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 20); return msg; };
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ago = t => { const s = Math.max(0, (NOW() - t) / 1000); return s < 90 ? Math.round(s) + ' sn' : s < 5400 ? Math.round(s / 60) + ' dk' : s < 172800 ? Math.round(s / 3600) + ' sa' : Math.round(s / 86400) + ' gün'; };
  const pcOK = () => typeof pcLocal !== 'undefined' && !!pcLocal && typeof pcCall === 'function';
  const SRC = {}; /* veri bütünlüğü: kaynak → {t: çekim, ms: gecikme, n, yeni: en yeni verinin zamanı, ok, hata, sinif} */
  const verified = () => S.get('dogrulandi', {}) || {};
  async function getJ(ad, url, opt = {}) {
    const t0 = performance.now(); try {
      let j; try { const r = await Promise.race([fetch(url), new Promise((_, x) => setTimeout(() => x(Error('zaman aşımı')), opt.ms || 15000))]); if (!r.ok) throw Error('HTTP ' + r.status); j = await r.json(); }
      catch (e) { if (opt.gecit && !pcOK()) { try { j = await window.jarvisSrc.jinaJ(opt.gecit, 15000); opt.viaG = true; } catch { throw Error('uçuş kaynağına şu an ulaşılamadı — canlı harita: https://www.flightradar24.com/' + (opt.yer || '')); } } else if (!opt.pc || !pcOK()) throw opt.pc && !pcOK() ? Error('tarayıcıdan erişilemiyor (CORS) — bilgisayar yardımcısı açıkken çalışır') : e; else { j = JSON.parse((await pcCall('web_al', [url], false)).text); opt.viaPC = true; } }
      SRC[ad] = { ...(SRC[ad] || {}), t: NOW(), ms: Math.round(performance.now() - t0), ok: true, hata: '', yol: opt.viaPC ? 'bilgisayar yardımcısı' : opt.viaG ? 'okuma geçidi' : 'doğrudan' }; const v = verified(); v[ad] = NOW(); S.set('dogrulandi', v); return j;
    } catch (e) { SRC[ad] = { ...(SRC[ad] || {}), t: NOW(), ms: Math.round(performance.now() - t0), ok: false, hata: e.message }; throw e; }
  }
  const mark = (ad, n, yeni, sinif) => { SRC[ad] = { ...(SRC[ad] || {}), n, yeni, sinif }; };
  const liveTag = (yeni, canliSn) => !yeni ? '' : (NOW() - yeni) / 1000 <= canliSn ? 'CANLI' : (NOW() - yeni) / 1000 <= canliSn * 12 ? 'GECİKMELİ' : 'ARŞİV';

  /* ================= veri katmanları (saf ayrıştırıcılar: gerçek yanıt biçimleriyle sınanır) ================= */
  const parseUSGS = j => (j.features || []).map(f => ({ src: 'USGS', id: f.id, t: f.properties.time, m: f.properties.mag, lat: f.geometry.coordinates[1], lon: f.geometry.coordinates[0], der: f.geometry.coordinates[2], yer: f.properties.place, url: f.properties.url, tsu: !!f.properties.tsunami })).filter(x => x.m != null);
  const parseEMSC = j => (j.features || []).map(f => { const p = f.properties || {}; return { src: 'EMSC', id: p.unid || f.id, t: Date.parse(p.time), m: p.mag, lat: p.lat, lon: p.lon, der: p.depth, yer: p.flynn_region, ajans: p.auth, url: `https://www.seismicportal.eu/eventdetails.html?unid=${p.unid || f.id}` }; }).filter(x => x.m != null && isFinite(x.t));
  function mergeQuakes(A, B) { /* bağımsız iki katalog: ±90 sn ve 100 km içinde = aynı deprem → “2 kaynak doğruladı” */ const ev = []; for (const x of [...A, ...B]) { const y = ev.find(z => Math.abs(z.t - x.t) < 90e3 && H().hav([z.lat, z.lon], [x.lat, x.lon]) < 100e3); if (y) { y.kaynak.add(x.src); y.m = Math.max(y.m, x.m); y.ajans = y.ajans || x.ajans; y.fark = Math.abs((y.m0 ?? y.m) - x.m); } else ev.push({ ...x, m0: x.m, kaynak: new Set([x.src]) }); } return ev.sort((a, b) => b.t - a.t); }
  const CAT = { wildfires: ['🔥', 'Orman yangını', '#d93025'], severeStorms: ['🌀', 'Fırtına/kasırga', '#7b1fa2'], volcanoes: ['🌋', 'Yanardağ', '#b71c1c'], floods: ['🌊', 'Sel', '#1565c0'], earthquakes: ['〰', 'Deprem', '#e8710a'], drought: ['☀', 'Kuraklık', '#a1887f'], dustHaze: ['🌫', 'Toz/pus', '#8d6e63'], landslides: ['⛰', 'Heyelan', '#6d4c41'], seaLakeIce: ['🧊', 'Deniz buzu', '#4fc3f7'], snow: ['❄', 'Kar', '#90caf9'], tempExtremes: ['🌡', 'Aşırı sıcaklık', '#ef6c00'], manmade: ['🏭', 'İnsan kaynaklı', '#616161'], waterColor: ['💧', 'Su rengi', '#26a69a'] };
  const parseEONET = j => (j.events || []).map(e => { const g = (e.geometry || []).at(-1) || {}, c = g.type === 'Point' ? g.coordinates : Array.isArray(g.coordinates?.[0]?.[0]) ? g.coordinates[0][0] : null, k = e.categories?.[0]?.id; return c ? { src: 'EONET', id: e.id, ad: e.title, kat: k, lat: c[1], lon: c[0], t: Date.parse(g.date), deger: g.magnitudeValue != null ? `${g.magnitudeValue} ${g.magnitudeUnit || ''}`.trim() : '', url: e.sources?.[0]?.url || e.link } : null; }).filter(Boolean);
  const GD = { EQ: ['〰', 'Deprem'], TC: ['🌀', 'Tropik fırtına'], FL: ['🌊', 'Sel'], VO: ['🌋', 'Yanardağ'], DR: ['☀', 'Kuraklık'], WF: ['🔥', 'Orman yangını'] }, GC = { Green: '#34a853', Orange: '#fb8c00', Red: '#d93025' };
  const parseGDACS = j => (j.features || []).map(f => { const p = f.properties || {}, c = f.geometry?.coordinates; return c ? { src: 'GDACS', id: p.eventtype + p.eventid, tur: p.eventtype, ad: p.name || p.description, seviye: p.alertlevel, lat: c[1], lon: c[0], t: Date.parse(p.fromdate || p.datemodified || '') || null, ulke: p.country || '', url: p.url?.report || '' } : null; }).filter(Boolean);
  const parseADSB = j => (j.ac || []).filter(a => a.lat != null).map(a => ({ src: 'adsb.lol', id: a.hex, cs: String(a.flight || a.r || a.hex).trim(), tip: a.t || '', irt: a.alt_baro === 'ground' ? 0 : Math.round((+a.alt_baro || 0) * 0.3048), hiz: Math.round((+a.gs || 0) * 1.852), yon: a.track ?? a.true_heading ?? 0, lat: a.lat, lon: a.lon, yas: a.seen_pos ?? a.seen ?? 0 }));
  const parseRV = j => ({ host: j.host, frames: (j.radar?.past || []).map(f => ({ t: f.time * 1000, path: f.path })), gen: (j.generated || 0) * 1000 });
  const parseWiki = j => (j.query?.geosearch || []).map(g => ({ ad: g.title, d: g.dist, lat: g.lat, lon: g.lon, url: `https://tr.wikipedia.org/?curid=${g.pageid}` }));

  /* ================= panel (yalnız istenince; mevcut arayüz değişmez) ================= */
  const K = { el: null, map: null, layers: new Set(), data: {}, base: 'osm', rv: null, rvI: 0, rvT: 0, ws: null, wsN: 0, flT: 0, sel: null };
  const BASE = {
    osm: { ad: 'Sokak (OpenStreetMap)', u: (z, x, y) => `https://tile.openstreetmap.org/${z}/${x}/${y}.png`, max: 19, at: '© OpenStreetMap katkıda bulunanlar', sinif: 'harita' },
    s2: { ad: 'Uydu (Sentinel-2 bulutsuz mozaik 2023)', u: (z, x, y) => `https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2023_3857/default/g/${z}/${y}/${x}.jpg`, max: 15, at: 'Sentinel-2 cloudless 2023 © EOX IT Services GmbH (Copernicus Sentinel verisi 2023, ticari olmayan kullanım)', sinif: 'ARŞİV (2023 yıllık mozaik)' },
    gibs: { ad: 'Uydu (NASA günlük, MODIS Terra)', u: (z, x, y) => `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Terra_CorrectedReflectance_TrueColor/default/default/GoogleMapsCompatible_Level9/${z}/${y}/${x}.jpg`, max: 9, at: 'NASA GIBS / Worldview (MODIS Terra)', sinif: 'GECİKMELİ (en son günlük görüntü, ~1 gün)' },
  };
  const LAYER = { deprem: '〰 Deprem', afet: '🔥 Afetler', radar: '🌧 Radar', ucus: '✈ Uçuş' };
  function panel() {
    if (K.el && document.body.contains(K.el)) return K.el;
    const d = document.createElement('div'); d.id = 'kurePanel'; d.style.cssText = 'position:fixed;inset:0;z-index:46;display:flex;flex-direction:column;background:#0b0f14;color:#eef;font:14px system-ui,sans-serif';
    const btn = (id, t, x = '') => `<button type="button" ${id} style="padding:7px 10px;border-radius:14px;border:1px solid #2a3340;background:#18202a;color:#eef;font-size:13px;${x}">${t}</button>`;
    d.innerHTML = `<div style="padding:8px 10px;padding-top:calc(8px + env(safe-area-inset-top,0px));display:flex;gap:6px;flex-wrap:wrap;align-items:center;background:#11161d;border-bottom:1px solid #2a3340"><b style="margin-right:4px">🌍 Küresel Görüş</b>${Object.entries(LAYER).map(([k, v]) => btn(`data-l="${k}"`, v)).join('')}${btn('data-b="1"', '🗺 Altlık')}${btn('id="kAra"', '📍 Burayı araştır')}${btn('id="k3d"', '🌐 3B')}${btn('id="kApp"', '↗ Uygulamalar')}${btn('id="kMic"', '🎙')}${btn('id="kX"', '✕', 'margin-left:auto')}</div>
      <div id="kMap" style="flex:1;min-height:200px;position:relative"></div>
      <div id="kInfo" style="padding:8px 12px;padding-bottom:calc(8px + env(safe-area-inset-bottom,0px));background:#11161d;border-top:1px solid #2a3340;max-height:38vh;overflow:auto;font-size:13px;line-height:1.45"></div>`;
    document.body.append(d); K.el = d; K.map = new (H().MiniMap)(d.querySelector('#kMap')); K.atEl = K.map.el.lastElementChild; K.map.minZ = 2; K.map.view(37.3, 38, 4); setBase(S.get('altlik', 'osm'));
    K.map.onTap = (lat, lon) => { K.sel = [lat, lon]; info(`📍 Seçilen nokta ${lat.toFixed(3)}, ${lon.toFixed(3)} — “📍 Burayı araştır”a dokun.`); };
    d.querySelectorAll('[data-l]').forEach(b => b.onclick = () => toggle(b.dataset.l).catch(e => info('⚠ ' + e.message)));
    d.querySelector('[data-b]').onclick = () => { const ks = Object.keys(BASE); setBase(ks[(ks.indexOf(K.base) + 1) % ks.length]); };
    d.querySelector('#kAra').onclick = () => { const [la, lo] = K.sel || K.map.c; area(la, lo).then(t => info(t)).catch(e => info('⚠ ' + e.message)); };
    d.querySelector('#k3d').onclick = () => globe3d().then(t => info(t)).catch(e => info('⚠ 3B küre: ' + e.message));
    d.querySelector('#kApp').onclick = () => info(apps(K.map.c[0], K.map.c[1], K.map.z, true));
    d.querySelector('#kMic').onclick = () => { try { document.getElementById('mic')?.click(); } catch {} };
    d.querySelector('#kX').onclick = close;
    new ResizeObserver(() => K.map.draw()).observe(d.querySelector('#kMap'));
    return d;
  }
  function close() { clearInterval(K.rvT); clearInterval(K.flT); try { K.ws?.close(); } catch {} K.ws = null; K.layers.clear(); K.el?.remove(); K.el = null; K.g3?.remove?.(); K.g3 = null; }
  const info = h => { const e = K.el?.querySelector('#kInfo'); if (e) e.innerHTML = String(h).replace(/\n/g, '<br>'); };
  function setBase(k) { K.base = BASE[k] ? k : 'osm'; S.set('altlik', K.base); const b = BASE[K.base]; K.map.base = { id: K.base, u: b.u, max: b.max }; if (K.map.z > b.max) K.map.z = b.max; for (const [kk, im] of K.map.tiles) { im.remove(); K.map.tiles.delete(kk); } if (K.atEl) K.atEl.textContent = b.at; K.map.draw(); refreshBtns(); info(`🗺 Altlık: ${b.ad} · ${b.sinif}`); }
  function refreshBtns() { K.el?.querySelectorAll('[data-l]').forEach(b => { b.style.background = K.layers.has(b.dataset.l) ? '#1a73e8' : '#18202a'; }); }
  function redraw() {
    const M = [];
    if (K.layers.has('deprem')) for (const q of (K.data.deprem || [])) M.push({ dot: 1, lat: q.lat, lon: q.lon, r: Math.max(4, Math.min(22, (q.m - 2) * 4)), col: q.m >= 6 ? '#b71c1c' : q.m >= 5 ? '#d93025' : q.m >= 4 ? '#f57c00' : '#fbc02d', ring: q.kaynak?.size >= 2 ? '#fff' : '#555', t: q.m >= 4.5 ? q.m.toFixed(1) : '', fs: 9, click: () => info(qText(q)), op: NOW() - q.t < 3600e3 ? 0.95 : 0.6 });
    if (K.layers.has('afet')) { for (const e of (K.data.eonet || [])) M.push({ dot: 1, lat: e.lat, lon: e.lon, r: 9, col: (CAT[e.kat] || [, , '#795548'])[2], t: (CAT[e.kat] || ['•'])[0], fs: 10, click: () => info(`${(CAT[e.kat] || ['•', 'Olay'])[0]} <b>${esc(e.ad)}</b> — ${(CAT[e.kat] || [, 'doğal olay'])[1]}${e.deger ? ' · ' + esc(e.deger) : ''} · son gözlem ${e.t ? ago(e.t) + ' önce' : '?'}<br>Kaynak: NASA EONET · <a href="${esc(e.url)}" target="_blank" rel="noopener">ayrıntı</a>`) }); for (const g of (K.data.gdacs || [])) M.push({ dot: 1, lat: g.lat, lon: g.lon, r: g.seviye === 'Red' ? 13 : g.seviye === 'Orange' ? 11 : 8, col: GC[g.seviye] || '#34a853', t: (GD[g.tur] || ['!'])[0], fs: 10, click: () => info(`${(GD[g.tur] || ['!'])[0]} <b>${esc(g.ad)}</b> — GDACS ${g.seviye === 'Red' ? 'KIRMIZI' : g.seviye === 'Orange' ? 'TURUNCU' : 'yeşil'} uyarı${g.ulke ? ' · ' + esc(g.ulke) : ''}${g.t ? ' · ' + ago(g.t) + ' önce' : ''}<br><a href="${esc(g.url)}" target="_blank" rel="noopener">GDACS raporu</a>`) }); }
    if (K.layers.has('ucus')) for (const a of (K.data.ucus || [])) M.push({ dot: 1, lat: a.lat, lon: a.lon, r: 5, col: a.irt > 0 ? '#00acc1' : '#9e9e9e', hd: a.yon, click: () => info(`✈ <b>${esc(a.cs)}</b> ${esc(a.tip)} · ${a.irt.toLocaleString('tr-TR')} m · ${a.hiz} km/sa · yön ${Math.round(a.yon)}° · konum ${Math.round(a.yas)} sn önce<br>Kaynak: adsb.lol (ODbL)`) });
    K.map.over = K.layers.has('radar') && K.rv?.frames?.length ? [{ id: 'rv' + K.rvI, u: (z, x, y) => `${K.rv.host}${K.rv.frames[K.rvI].path}/256/${z}/${x}/${y}/2/1_1.png`, op: 0.65, max: 12 }] : [];
    K.map.layers.marks = M; K.map.draw();
  }
  const qText = q => `〰 <b>M${q.m.toFixed(1)}</b> — ${esc(q.yer)} · ${new Date(q.t).toLocaleString('tr-TR')} (${ago(q.t)} önce) · derinlik ${Math.round(q.der ?? 0)} km${q.ajans ? ' · ölçen: ' + esc(q.ajans) : ''}<br>${q.kaynak.size >= 2 ? `✓ ${[...q.kaynak].join(' + ')} bağımsız olarak doğruladı${q.fark ? ` (büyüklük farkı ${q.fark.toFixed(1)})` : ''}` : `◐ tek kaynak (${[...q.kaynak][0]}) — henüz ikinci katalogda yok`}${q.canli ? ' · ⚡ canlı akıştan' : ''}${q.tsu ? ' · ⚠ tsunami bayrağı' : ''} · <a href="${esc(q.url)}" target="_blank" rel="noopener">ayrıntı</a>`;

  /* ================= katman yükleyiciler ================= */
  async function loadQuakes() {
    const [u, e] = await Promise.allSettled([getJ('USGS deprem', 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson'), getJ('EMSC deprem', 'https://www.seismicportal.eu/fdsnws/event/1/query?format=json&limit=300&minmag=2.5&start=' + new Date(NOW() - 864e5).toISOString().slice(0, 19))]);
    const A = u.status === 'fulfilled' ? parseUSGS(u.value) : [], B = e.status === 'fulfilled' ? parseEMSC(e.value) : []; if (!A.length && !B.length) throw Error('Deprem kaynaklarına ulaşılamadı (USGS, EMSC).');
    mark('USGS deprem', A.length, A[0] ? Math.max(...A.map(x => x.t)) : null, 'deprem'); mark('EMSC deprem', B.length, B[0] ? Math.max(...B.map(x => x.t)) : null, 'deprem');
    K.data.deprem = mergeQuakes(A, B); return K.data.deprem;
  }
  function liveQuakes() { /* EMSC canlı akış: yeni deprem saniyeler içinde gelir (WebSocket) */
    if (K.ws || typeof WebSocket === 'undefined') return; try { const ws = new WebSocket('wss://www.seismicportal.eu/standing_order/websocket'); K.ws = ws;
      ws.onopen = () => { SRC['EMSC canlı akış'] = { t: NOW(), ok: true, n: 0, sinif: 'akış', hata: '' }; const v = verified(); v['EMSC canlı akış'] = NOW(); S.set('dogrulandi', v); };
      ws.onmessage = m => { try { const d = JSON.parse(m.data), f = d.data; if (!f?.properties) return; const [q] = parseEMSC({ features: [f] }); if (!q) return; q.canli = true; K.wsN++; SRC['EMSC canlı akış'] = { ...SRC['EMSC canlı akış'], n: K.wsN, yeni: NOW() }; const L = K.data.deprem || (K.data.deprem = []); let y = L.find(z => z.id === q.id) || L.find(z => Math.abs(z.t - q.t) < 90e3 && H().hav([z.lat, z.lon], [q.lat, q.lon]) < 100e3); if (y) { y.kaynak.add('EMSC'); y.m = Math.max(y.m, q.m); y.canli = true; } else { y = { ...q, m0: q.m, kaynak: new Set(['EMSC']) }; L.unshift(y); } redraw(); if (q.m >= 4) info('⚡ CANLI: ' + qText(y)); } catch {} };
      ws.onerror = () => { SRC['EMSC canlı akış'] = { ...(SRC['EMSC canlı akış'] || {}), ok: false, hata: 'tarayıcıdan bağlantı reddedildi → 60 sn’de bir yoklama' }; poll(); }; ws.onclose = () => { K.ws = null; };
    } catch {} }
  function poll() { /* canlı akış yoksa: deprem katmanı açıkken EMSC dakikada bir yoklanır (yarı canlı) */ if (K.pollT) return; K.pollT = setInterval(async () => { if (!K.layers.has('deprem') || !K.el) { clearInterval(K.pollT); K.pollT = 0; return; } try { const B = parseEMSC(await getJ('EMSC deprem', 'https://www.seismicportal.eu/fdsnws/event/1/query?format=json&limit=50&minmag=2.5&start=' + new Date(NOW() - 3600e3).toISOString().slice(0, 19))); let yeni = 0; for (const q of B) { const L = K.data.deprem; if (L.some(z => z.id === q.id || (Math.abs(z.t - q.t) < 90e3 && H().hav([z.lat, z.lon], [q.lat, q.lon]) < 100e3))) continue; L.unshift({ ...q, m0: q.m, kaynak: new Set(['EMSC']) }); yeni++; } if (yeni) redraw(); } catch {} }, 60000); }
  async function loadHazards() {
    const [e, g] = await Promise.allSettled([getJ('NASA EONET', 'https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=300'), getJ('GDACS', 'https://www.gdacs.org/gdacsapi/api/events/geteventlist/EVENTS4APP')]);
    K.data.eonet = e.status === 'fulfilled' ? parseEONET(e.value).filter(x => x.kat !== 'seaLakeIce') : []; K.data.gdacs = g.status === 'fulfilled' ? parseGDACS(g.value) : [];
    mark('NASA EONET', K.data.eonet.length, K.data.eonet.length ? Math.max(...K.data.eonet.map(x => x.t || 0)) : null, 'afet'); mark('GDACS', K.data.gdacs.length, K.data.gdacs.length ? Math.max(...K.data.gdacs.map(x => x.t || 0)) : null, 'afet');
    if (!K.data.eonet.length && !K.data.gdacs.length) throw Error('Afet kaynaklarına ulaşılamadı (NASA EONET, GDACS).');
  }
  async function loadRadar() { K.rv = parseRV(await getJ('RainViewer radar', 'https://api.rainviewer.com/public/weather-maps.json')); if (!K.rv.frames.length) throw Error('Radar karesi yok.'); K.rvI = K.rv.frames.length - 1; mark('RainViewer radar', K.rv.frames.length, K.rv.frames.at(-1).t, 'radar'); }
  async function loadFlights() { const [la, lo] = K.map?.c || [37.33, 42.19]; const j = await getJ('adsb.lol uçuşlar', `https://api.adsb.lol/v2/point/${la.toFixed(3)}/${lo.toFixed(3)}/250`, { pc: true, yer: `${la.toFixed(2)},${lo.toFixed(2)}/8`, gecit: `https://api.adsb.lol/v2/point/${la.toFixed(3)}/${lo.toFixed(3)}/250` }); K.data.ucus = parseADSB(j); mark('adsb.lol uçuşlar', K.data.ucus.length, j.now || NOW(), 'uçuş'); }
  async function toggle(k) {
    panel(); if (K.layers.has(k)) { K.layers.delete(k); if (k === 'radar') clearInterval(K.rvT); if (k === 'ucus') clearInterval(K.flT); if (k === 'deprem') { try { K.ws?.close(); } catch {} clearInterval(K.pollT); K.pollT = 0; } refreshBtns(); redraw(); return; }
    info(`${LAYER[k]} yükleniyor…`);
    if (k === 'deprem') { await loadQuakes(); liveQuakes(); K.layers.add(k); redraw(); const Q = K.data.deprem, v2 = Q.filter(q => q.kaynak.size >= 2).length, big = Q.filter(q => q.m >= 4.5).slice(0, 5); info(`〰 Son 24 saat M2.5+: <b>${Q.length}</b> deprem · ${v2}’i iki bağımsız katalogda doğrulandı · ⚡ canlı akış: ${K.ws ? 'EMSC WebSocket deneniyor (olmazsa dakikada bir yenilenir)' : 'dakikada bir yenilenir'}<br>${big.map(q => `M${q.m.toFixed(1)} ${esc(q.yer)} (${ago(q.t)} önce${q.kaynak.size >= 2 ? ', ✓2' : ''})`).join('<br>')}<br><span style="opacity:.7">USGS + EMSC (AFAD/Kandilli bildirimleri EMSC üzerinden) · ${status1('USGS deprem')}</span>`); }
    if (k === 'afet') { await loadHazards(); K.layers.add(k); redraw(); const R = K.data.gdacs.filter(g => g.seviye !== 'Green'); info(`🔥 Açık doğal olaylar: NASA EONET ${K.data.eonet.length} · GDACS ${K.data.gdacs.length} uyarı (${R.length} turuncu/kırmızı)<br>${R.slice(0, 5).map(g => `${(GD[g.tur] || ['!'])[0]} ${esc(g.ad)} — ${g.seviye === 'Red' ? 'KIRMIZI' : 'TURUNCU'}`).join('<br>')}`); }
    if (k === 'radar') { await loadRadar(); K.layers.add(k); clearInterval(K.rvT); K.rvT = setInterval(() => { if (!K.layers.has('radar')) return; K.rvI = (K.rvI + 1) % K.rv.frames.length; redraw(); const e = K.el?.querySelector('#kInfo'); if (e && /Radar/.test(e.textContent)) e.firstChild && (e.innerHTML = radarText()); }, 900); redraw(); info(radarText()); }
    if (k === 'ucus') { await loadFlights(); K.layers.add(k); clearInterval(K.flT); K.flT = setInterval(() => loadFlights().then(redraw).catch(() => {}), SRC['adsb.lol uçuşlar']?.yol === 'okuma geçidi' ? 90000 : 20000); redraw(); info(`✈ ${K.data.ucus.length} uçak (250 deniz mili içinde) · ${SRC['adsb.lol uçuşlar'].yol} · ${SRC['adsb.lol uçuşlar'].yol === 'okuma geçidi' ? '90' : '20'} sn’de bir yenilenir · kaynak adsb.lol`); }
    refreshBtns();
  }
  const radarText = () => { const f = K.rv.frames[K.rvI]; return `🌧 Radar (hareketli, son ${Math.round((K.rv.frames.at(-1).t - K.rv.frames[0].t) / 60000)} dk) — kare ${new Date(f.t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })} · son kare ${ago(K.rv.frames.at(-1).t)} önce (${liveTag(K.rv.frames.at(-1).t, 900)}) · RainViewer`; };
  const status1 = ad => { const s = SRC[ad]; return s ? `${s.ok ? '✓' : '✗'} ${s.ms == null ? 'bağlı' : s.ms + ' ms'}${s.yeni ? ` · en yeni veri ${ago(s.yeni)} önce` : ''}` : 'çekilmedi'; };

  /* ================= bölge araştırması (haritadan seçilen nokta) ================= */
  async function area(lat, lon) {
    const [rev, wiki, hava, q] = await Promise.allSettled([
      getJ('Nominatim', `https://nominatim.openstreetmap.org/reverse?format=jsonv2&accept-language=tr&zoom=10&lat=${lat}&lon=${lon}`),
      getJ('Vikipedi', `https://tr.wikipedia.org/w/api.php?action=query&list=geosearch&gscoord=${lat}|${lon}&gsradius=10000&gslimit=6&format=json&origin=*`),
      getJ('Open-Meteo', `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,precipitation,wind_speed_10m,wind_gusts_10m&hourly=precipitation_probability,wind_gusts_10m&forecast_days=1&timezone=auto`),
      getJ('USGS bölge', `https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&latitude=${lat}&longitude=${lon}&maxradiuskm=300&minmagnitude=3&starttime=${new Date(NOW() - 30 * 864e5).toISOString().slice(0, 10)}&orderby=magnitude&limit=5`)]);
    const ad = rev.status === 'fulfilled' ? (rev.value.display_name || '').split(',').slice(0, 3).join(',') : `${lat.toFixed(3)}, ${lon.toFixed(3)}`;
    const W = wiki.status === 'fulfilled' ? parseWiki(wiki.value) : [], Q = q.status === 'fulfilled' ? parseUSGS(q.value) : [];
    let hv = '—'; if (hava.status === 'fulfilled') { const c = hava.value.current || {}, hh = hava.value.hourly || {}, now = Date.now(), off = (hava.value.utc_offset_seconds || 0) * 1000, idx = (hh.time || []).map((t, i) => [Date.parse(t + 'Z') - off, i]) /* Open-Meteo yerel saat verir: UTC’ye çevir */.filter(([t]) => t >= now - 3600e3).slice(0, 6).map(x => x[1]), pp = Math.max(0, ...idx.map(i => hh.precipitation_probability?.[i] ?? 0)), gg = Math.max(0, ...idx.map(i => hh.wind_gusts_10m?.[i] ?? 0)); hv = `${c.temperature_2m ?? '—'} °C · yağış ${c.precipitation ?? '—'} mm · rüzgâr ${c.wind_speed_10m ?? '—'} km/sa (hamle ${c.wind_gusts_10m ?? '—'})<br>Önümüzdeki 6 saat: yağış olasılığı en çok %${pp} · en güçlü hamle ${gg} km/sa${gg >= 60 ? ' ⚠ kuvvetli rüzgâr riski' : ''}${pp >= 70 ? ' ⚠ yağış bekleniyor' : ''} (Open-Meteo modeli, olasılıksal)`; }
    return `📍 <b>${esc(ad)}</b><br>🌡 ${hv}<br>〰 Son 30 gün, 300 km, M3+: ${Q.length ? Q.map(x => `M${x.m.toFixed(1)} ${esc(x.yer)} (${ago(x.t)} önce)`).join(' · ') : 'kayıt yok'}<br>📚 Yakındaki yerler (Vikipedi): ${W.length ? W.map(w => `<a href="${esc(w.url)}" target="_blank" rel="noopener">${esc(w.ad)}</a> (${H().fmtD(w.d)})`).join(' · ') : 'yok'}<br><span style="opacity:.7">Kaynaklar: Nominatim · Open-Meteo · USGS · Vikipedi — çekim ${new Date().toLocaleTimeString('tr-TR')}</span>`;
  }

  /* ================= 3B küre (MapLibre GL, GPU/WebGL) — ilk başarılı açılışta “doğrulandı” ================= */
  async function globe3d() {
    if (!window.maplibregl) { let last; for (const cdn of ['https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.1/dist/']) /* güvenlik politikası (CSP) yalnız bu adrese izin verir */ { try { await new Promise((res, rej) => { const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = cdn + 'maplibre-gl.css'; document.head.append(css); const s = document.createElement('script'); s.src = cdn + 'maplibre-gl.js'; s.crossOrigin = 'anonymous'; s.onload = () => window.maplibregl ? res() : rej(Error('kütüphane yüklenmedi')); s.onerror = () => { s.remove(); rej(Error(new URL(cdn).hostname + ' erişilemedi')); }; document.head.append(s); setTimeout(() => rej(Error('zaman aşımı')), 30000); }); break; } catch (e) { last = e; } } if (!window.maplibregl) throw Error('MapLibre GL indirilemedi (' + (last?.message || '?') + ') — internet gerekli, ~1 MB'); }
    const box = document.createElement('div'); box.id = 'kGlobe'; box.style.cssText = 'position:absolute;inset:0;z-index:3;background:#000'; const x = document.createElement('button'); x.textContent = '✕ 2B'; x.style.cssText = 'position:absolute;z-index:5;right:10px;top:10px;padding:6px 10px;border-radius:12px;border:0;background:#fff;color:#111'; K.el.querySelector('#kMap').append(box, x); K.g3 = box; x.onclick = () => { box.remove(); x.remove(); K.g3 = null; };
    const map = new window.maplibregl.Map({ container: box, center: [K.map.c[1], K.map.c[0]], zoom: 1.6, style: { version: 8, projection: { type: 'globe' }, sources: { s2: { type: 'raster', tiles: ['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2023_3857/default/g/{z}/{y}/{x}.jpg'], tileSize: 256, maxzoom: 14, attribution: BASE.s2.at } }, layers: [{ id: 's2', type: 'raster', source: 's2' }] } });
    await new Promise((res, rej) => { map.on('load', res); map.on('error', e => rej(Error(e?.error?.message || 'harita hatası'))); setTimeout(() => rej(Error('3B küre açılmadı (WebGL destekleniyor mu?)')), 25000); });
    const Q = K.data.deprem || []; map.addSource('dq', { type: 'geojson', data: { type: 'FeatureCollection', features: Q.map(q => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [q.lon, q.lat] }, properties: { m: q.m } })) } });
    map.addLayer({ id: 'dq', type: 'circle', source: 'dq', paint: { 'circle-radius': ['interpolate', ['linear'], ['get', 'm'], 2.5, 2, 7, 14], 'circle-color': ['step', ['get', 'm'], '#fbc02d', 4, '#f57c00', 5, '#d93025'], 'circle-opacity': 0.8 } });
    const v = verified(); v['3B küre (MapLibre GL)'] = NOW(); S.set('dogrulandi', v);
    return `🌐 3B küre açıldı (MapLibre GL, WebGL ile GPU’da) · Sentinel-2 uydu mozaiği${Q.length ? ` · ${Q.length} deprem noktası` : ''} · sürükle/çevir, iki parmakla yakınlaştır.`;
  }

  /* ================= dış uygulamalar (derin bağlantı) ================= */
  function apps(lat, lon, z, html) {
    const d = new Date(NOW() - 864e5).toISOString().slice(0, 10), L = [['Google Haritalar', `https://www.google.com/maps/@${lat},${lon},${Math.max(3, z)}z`], ['Google Earth', `https://earth.google.com/web/@${lat},${lon},1000a,${Math.round(40000000 / 2 ** z)}d,35y,0h,0t,0r`], ['NASA Worldview (uydu)', `https://worldview.earthdata.nasa.gov/?v=${lon - 8},${lat - 6},${lon + 8},${lat + 6}&t=${d}`], ['Copernicus Browser (Sentinel)', `https://browser.dataspace.copernicus.eu/?zoom=${Math.min(14, z + 2)}&lat=${lat}&lng=${lon}`], ['Windy (hava)', `https://www.windy.com/?${lat},${lon},${Math.min(11, z)}`], ['Zoom Earth (uydu+fırtına)', `https://zoom.earth/maps/satellite/#view=${lat},${lon},${Math.min(10, z)}z`], ['Flightradar24 (uçuş)', `https://www.flightradar24.com/${lat.toFixed(2)},${lon.toFixed(2)}/${Math.min(10, z)}`], ['MarineTraffic (gemi)', `https://www.marinetraffic.com/en/ais/home/centerx:${lon.toFixed(1)}/centery:${lat.toFixed(1)}/zoom:${Math.min(10, z)}`], ['EMSC deprem', 'https://www.emsc-csem.org/'], ['AFAD son depremler', 'https://deprem.afad.gov.tr/last-earthquakes']];
    return html ? `↗ Bu konumu başka uygulamada aç:<br>${L.map(([a, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${a}</a>`).join(' · ')}` : L;
  }

  /* ================= otomatik bölgesel uyarı (uygulama açık + boştayken; bulutta 7/24 deprem bekçisi ayrıca çalışır) ================= */
  let lastAct = NOW(); ['pointerdown', 'keydown'].forEach(e => addEventListener(e, () => { lastAct = NOW(); }, { passive: true }));
  async function geoAlert() {
    if (guest() || !S.get('uyari', true) || document.hidden || NOW() - lastAct < 120e3) return; const me = store.get('harita.son', null) || { lat: 37.3253, lon: 42.1903 }; const seen = new Set(S.get('goruldu', [])); const out = [];
    try { const g = parseGDACS(await getJ('GDACS', 'https://www.gdacs.org/gdacsapi/api/events/geteventlist/EVENTS4APP')); for (const x of g) if (x.seviye !== 'Green' && H().hav([me.lat, me.lon], [x.lat, x.lon]) < 800e3 && !seen.has(x.id)) { seen.add(x.id); out.push(`${(GD[x.tur] || ['!'])[0]} GDACS ${x.seviye === 'Red' ? 'KIRMIZI' : 'TURUNCU'}: ${x.ad} (${Math.round(H().hav([me.lat, me.lon], [x.lat, x.lon]) / 1000)} km)`); } } catch {}
    try { const e = parseEONET(await getJ('NASA EONET', 'https://eonet.gsfc.nasa.gov/api/v3/events?status=open&days=3&limit=200')); for (const x of e) if (['wildfires', 'volcanoes', 'floods', 'severeStorms'].includes(x.kat) && H().hav([me.lat, me.lon], [x.lat, x.lon]) < 150e3 && !seen.has(x.id)) { seen.add(x.id); out.push(`${(CAT[x.kat] || ['•'])[0]} ${x.ad} — ${Math.round(H().hav([me.lat, me.lon], [x.lat, x.lon]) / 1000)} km yakınında (NASA EONET)`); } } catch {}
    S.set('goruldu', [...seen].slice(-300)); S.set('sonTarama', NOW()); if (out.length) { try { note('🌍 Bölgesel uyarı: ' + out.join(' · ')); } catch {} }
  }
  setInterval(() => { if (NOW() - (S.get('sonTarama', 0) || 0) > 30 * 60e3) geoAlert().catch(() => {}); }, 5 * 60e3);

  /* ================= kaynak durumu + 30 maddelik dürüst harita ================= */
  function sourcesText() {
    const V = verified(), names = ['USGS deprem', 'EMSC deprem', 'EMSC canlı akış', 'NASA EONET', 'GDACS', 'RainViewer radar', 'adsb.lol uçuşlar', 'Open-Meteo', 'Vikipedi', 'Nominatim', '3B küre (MapLibre GL)'];
    return `📡 KÜRESEL VERİ KAYNAKLARI — bu cihazdan gerçek durum\n${names.map(n => { const s = SRC[n]; const tag = s?.yeni ? liveTag(s.yeni, n === 'RainViewer radar' ? 900 : n.includes('uçuş') ? 60 : /EONET|GDACS/.test(n) ? 21600 : 1800) : ''; return `${s ? (s.ok ? '✓' : '✗') : V[n] ? '○' : '·'} ${n}: ${s ? (s.ok ? `${s.ms == null ? 'bağlı' : s.ms + ' ms'} · ${s.n ?? '?'} kayıt${s.yeni ? ` · en yeni veri ${ago(s.yeni)} önce (${tag})` : ''}${s.yol && s.yol !== 'doğrudan' ? ' · ' + s.yol : ''}` : 'HATA: ' + s.hata) : V[n] ? `bu oturumda çekilmedi · son başarılı ${ago(V[n])} önce` : 'henüz hiç çekilmedi'}`; }).join('\n')}\nUydu altlıkları: Sentinel-2 = 2023 yıllık mozaik (ARŞİV) · NASA GIBS = en son günlük görüntü (~1 gün GECİKMELİ). Canlı olmayan veri canlı gösterilmez.`;
  }
  const MAP30 = [
    ['OSIRIS entegrasyonu', 'k', 'veri kaynağı yaklaşımı örnek alındı (MIT); Next.js sunucusu kurulmadı (SATÜRN sunucusuz çalışır), keşif/port tarama araçları bilerek ALINMADI'],
    ['Evrensel coğrafi motor', 'k', '2B harita ✓ (kendi motorumuz) · 3B küre: MapLibre GL, ilk açılışta doğrulanır · CesiumJS yok (ağır, gereksiz)', '3B küre (MapLibre GL)'],
    ['Canlı GPS navigasyonu', 'v', 'adım adım sesli navigasyon (“X’e götür”)'],
    ['Akıllı rota (OSRM + Valhalla)', 'y', 'en hızlı (OSRM) · yaya/bisiklet · EKONOMİK: gişesiz/otoyolsuz en kısa (Valhalla, Türkçe talimat) — “gişesiz yoldan X’e götür”'],
    ['Canlı trafik', 'x', 'ücretsiz canlı trafik/kaza kaynağı yok (TomTom/HERE ücretli anahtar ister) → süreler trafiksiz tahmin'],
    ['Sesle haritada göster', 'y', '“haritada göster: Japonya”'],
    ['Uydu görüntüsü', 'y', 'NASA GIBS günlük (Worldview) + Sentinel-2 bulutsuz mozaik (Copernicus/EOX) altlık; Worldview/Copernicus Browser’a derin bağlantı'],
    ['Canlı dünya olayları', 'y', 'NASA EONET (yangın, fırtına, yanardağ, sel) + GDACS uyarı seviyeleri', 'NASA EONET'],
    ['Deprem radarı', 'y', 'USGS + EMSC (AFAD/Kandilli bildirimleri EMSC’de) + EMSC CANLI akış; AFAD API tarayıcıya kapalı', 'USGS deprem'],
    ['Küresel uçuşlar', 'k', 'adsb.lol — tarayıcı engelli (CORS) → yalnız bilgisayar yardımcısı açıkken; telefonda Flightradar24 bağlantısı', 'adsb.lol uçuşlar'],
    ['Deniz trafiği (AIS)', 'x', 'ücretsiz anahtarsız AIS kaynağı yok → MarineTraffic bağlantısı'],
    ['Kamuya açık kameralar', 'x', 'Türkiye’de açık API ile yasal kamera akışı yok; yabancı akışlar eklenmedi'],
    ['Hava katmanları', 'y', 'hareketli yağış radarı (RainViewer, son 2 saat) + noktasal sıcaklık/rüzgâr/yağış olasılığı (Open-Meteo)', 'RainViewer radar'],
    ['Haberlerin haritalanması', 'k', 'afet haberleri haritada (GDACS raporları); GDELT coğrafi haber API’si sınamada çalışmadı (429/kapalı)'],
    ['Ekonomik coğrafya', 'k', 'piyasa istihbaratı ayrı modülde (“piyasa istihbaratı”); haritaya bağlanmadı'],
    ['Yakındaki keşif', 'v', '“en yakın eczane/hastane/otel…”'],
    ['Evrensel uygulama geçidi', 'y', 'Google Haritalar/Earth, Worldview, Copernicus, Windy, Zoom Earth, Flightradar24, MarineTraffic, EMSC, AFAD derin bağlantıları · MCP tarayıcıda yok'],
    ['Otonom kaynak keşfi', 'x', 'yeni kaynakları kendiliğinden eklemez (güvenlik/lisans) — mevcut kaynakları sürekli sınar'],
    ['Gerçek zamanlı akış', 'k', 'EMSC WebSocket (bulutta bağlandı; tarayıcıda reddedilirse dakikada bir yoklama — 7 Ara sınamasında tarayıcıdan reddedildi)', 'EMSC canlı akış'],
    ['Dinamik görsel', 'k', 'veriler otomatik haritaya + listeye dönüşür; grafik/tablo üretimi yok'],
    ['Haritadan bölge araştırma', 'y', 'haritada noktaya dokun → “Burayı araştır”: adres, hava + olasılık, 30 günlük depremler, Vikipedi'],
    ['Coğrafi veritabanı', 'x', 'PostGIS/H3 sunucu ister; tarayıcıda GeoJSON + mesafe hesabı'],
    ['Öngörülü coğrafi zekâ', 'k', 'hava: yağış olasılığı + rüzgâr hamlesi (Open-Meteo); deprem tahmini YAPILMAZ (bilimsel olarak mümkün değil); trafik tahmini yok'],
    ['Çevrimdışı navigasyon', 'k', 'rota bir kez alınınca GPS ile yönlendirme çevrimdışı sürer; harita karoları önceden indirilmez (OpenStreetMap kuralı)'],
    ['Artırılmış gerçeklik navigasyonu', 'x', 'yapılmadı (kamera + pusula hassasiyeti doğrulanamadı)'],
    ['Otonom coğrafi uyarılar', 'y', 'uygulama açıkken: yakın GDACS turuncu/kırmızı + 150 km içi yangın/sel/fırtına · BULUTTA 7/24: Cizre 300 km M4+ deprem, USGS+EMSC doğrulamalı bildirim'],
    ['Çok kaynaklı doğrulama', 'y', 'her deprem USGS ↔ EMSC eşleştirilir (±90 sn, 100 km): “✓2 kaynak” / “tek kaynak”'],
    ['Canlı veri bütünlüğü', 'y', 'her katmanda kaynak, çekim saati, verinin yaşı, gecikme: CANLI/GECİKMELİ/ARŞİV — “kaynak durumu”'],
    ['GPU hızlandırmalı görselleştirme', 'k', '3B kürede WebGL (MapLibre); 2B harita SVG (yüzlerce nokta için yeterli)', '3B küre (MapLibre GL)'],
    ['7/24 küresel gözlem', 'k', 'bulut bekçisi (GitHub Actions, 10 dk’da bir ama GitHub zamanlaması düzensiz) + kaynak sınaması (“kure” modu)'],
  ];
  function mapText() { const V = verified(); const SYM = { v: '✓', y: '★', k: '◐', x: '✗' }; const c = k => MAP30.filter(x => x[1] === k).length; return `🌍 KÜRESEL GÖRÜŞ & NAVİGASYON — 30 sistem\n✓ var ${c('v')} · ★ yeni ${c('y')} · ◐ kısmi ${c('k')} · ✗ yapılamaz ${c('x')}\n${MAP30.map(([a, k, n, src], i) => `${SYM[k]} ${i + 1}. ${a} — ${n}${src ? (V[src] ? ` · bu cihazda doğrulandı (${ago(V[src])} önce)` : ' · bu cihazda henüz doğrulanmadı') : ''}`).join('\n')}\nKaynaklar 7 Ara 2026’da bulut sunucusundan gerçek istekle sınandı; canlı durum: “kaynak durumu”.`; }

  /* ================= öz-test: GERÇEK yanıt örnekleriyle (7 Ara 2026, bulut sınamasından) ================= */
  async function selfTest() {
    const R = [], T = async (ad, fn) => { try { const r = await fn(); R.push({ ad, ok: !!r.ok, k: r.k }); } catch (e) { R.push({ ad, ok: false, k: 'hata: ' + e.message }); } };
    const usgs = { features: [{ type: 'Feature', properties: { mag: 4.4, place: '25 km SE of Cizre, Turkey', time: 1796621193850, url: 'https://earthquake.usgs.gov/earthquakes/eventpage/us7000x', tsunami: 0 }, geometry: { type: 'Point', coordinates: [42.35, 37.2, 10] }, id: 'us7000x' }, { type: 'Feature', properties: { mag: 3.3, place: '69 km ESE of Yakutat, Alaska', time: 1796618371229, url: 'u' }, geometry: { type: 'Point', coordinates: [-139, 59.3, 5] }, id: 'ak1' }] };
    const emsc = { features: [{ type: 'Feature', geometry: { type: 'Point', coordinates: [42.33, 37.21, -9] }, id: '20261207_0000090', properties: { time: new Date(1796621193850 + 20e3).toISOString(), flynn_region: 'TURKEY-IRAQ BORDER REGION', lat: 37.21, lon: 42.33, depth: 9, auth: 'AFAD', mag: 4.3, unid: '20261207_0000090' } }, { type: 'Feature', geometry: { type: 'Point', coordinates: [145.2, 43.4, -90] }, id: '20261207_0000082', properties: { time: '2026-12-07T05:57:30.0Z', flynn_region: 'HOKKAIDO, JAPAN REGION', lat: 43.4, lon: 145.2, depth: 90, auth: 'JMA', mag: 4.1, unid: '20261207_0000082' } }] };
    await T('deprem: USGS + EMSC ayrıştırma ve çapraz doğrulama', () => { const M = mergeQuakes(parseUSGS(usgs), parseEMSC(emsc)), cz = M.find(q => /Cizre/.test(q.yer)); return { ok: M.length === 3 && cz.kaynak.size === 2 && cz.ajans === 'AFAD' && Math.abs(cz.fark - 0.1) < 1e-9 && M.filter(q => q.kaynak.size === 1).length === 2, k: `${M.length} olay · Cizre: ${[...cz.kaynak].join('+')} (ölçen ${cz.ajans})` }; });
    await T('afet: EONET + GDACS gerçek biçim', () => { const e = parseEONET({ events: [{ id: 'EONET_26868', title: 'Tropical Cyclone Xavier', categories: [{ id: 'severeStorms' }], sources: [{ url: 'https://www.metoc.navy.mil/jtwc/products/sh0627.tcw' }], geometry: [{ magnitudeValue: 35, magnitudeUnit: 'kts', date: '2026-12-03T12:00:00Z', type: 'Point', coordinates: [175.6, -9.9] }, { magnitudeValue: 45, magnitudeUnit: 'kts', date: '2026-12-04T00:00:00Z', type: 'Point', coordinates: [174.1, -10.7] }] }] }), g = parseGDACS({ features: [{ geometry: { type: 'Point', coordinates: [103.925, -4.5702] }, properties: { eventtype: 'FL', eventid: 1104310, name: 'Flood in Indonesia', alertlevel: 'Green', fromdate: '2026-12-07T01:00:00', url: { report: 'https://www.gdacs.org/report.aspx?eventid=1104310' } } }] }); return { ok: e[0].lat === -10.7 && e[0].deger === '45 kts' && e[0].kat === 'severeStorms' && g[0].tur === 'FL' && g[0].seviye === 'Green' && g[0].lat === -4.5702, k: `${e[0].ad} son konum ${e[0].lat},${e[0].lon} · ${g[0].ad}` }; });
    await T('radar + uçuş + Vikipedi gerçek biçim', () => { const rv = parseRV({ host: 'https://tilecache.rainviewer.com', generated: 1796624122, radar: { past: [{ time: 1796616600, path: '/v2/radar/29f8531a17be' }, { time: 1796623800, path: '/v2/radar/13ea72c233af' }] } }), ac = parseADSB({ now: 1796624226001, ac: [{ hex: '010250', flight: 'LMU668  ', t: 'A321', alt_baro: 33000, gs: 454.7, track: 161.41, lat: 35.958481, lon: 37.668686, seen_pos: 10.9 }, { hex: 'x', alt_baro: 'ground', lat: 37, lon: 42 }] }), w = parseWiki({ query: { geosearch: [{ pageid: 813204, title: 'Kırmızı Medrese', lat: 37.325, lon: 42.188, dist: 173.9 }] } }); return { ok: rv.frames.length === 2 && rv.frames[1].t === 1796623800000 && ac[0].cs === 'LMU668' && ac[0].irt === 10058 && ac[0].hiz === 842 && ac[1].irt === 0 && w[0].ad === 'Kırmızı Medrese', k: `${ac[0].cs} ${ac[0].irt} m ${ac[0].hiz} km/sa · ${w[0].ad}` }; });
    await T('canlılık etiketi: canlı / gecikmeli / arşiv', () => ({ ok: liveTag(NOW() - 60e3, 900) === 'CANLI' && liveTag(NOW() - 3600e3, 900) === 'GECİKMELİ' && liveTag(NOW() - 864e5 * 2, 900) === 'ARŞİV', k: 'radar: 1 dk CANLI · 1 sa GECİKMELİ · 2 gün ARŞİV' }));
    await T('uçuş: tarayıcıya kapalı kaynakta dürüst hata', async () => { if (pcOK()) return { ok: true, k: 'bilgisayar yardımcısı bağlı' }; let m = ''; try { await getJ('__t', 'https://127.0.0.1:1/x', { pc: true, ms: 1500 }); } catch (e) { m = e.message; } delete SRC.__t; return { ok: /bilgisayar yardımcısı açıkken/.test(m), k: m }; });
    await T('30 maddelik harita: kategoriler toplamı 30', () => { const n = ['v', 'y', 'k', 'x'].reduce((a, k) => a + MAP30.filter(x => x[1] === k).length, 0); return { ok: n === 30 && MAP30.length === 30, k: `${n}` }; });
    const ok = R.filter(r => r.ok).length;
    return { R, ok, n: R.length, text: `🌍 KÜRESEL GÖRÜŞ TESTİ: ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.ad} — ${r.k}`).join('\n') };
  }

  /* ================= komutlar ================= */
  async function showPlace(q) { const j = await getJ('Nominatim', 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=tr&q=' + encodeURIComponent(q)); if (!j[0]) throw Error(`“${q}” haritada bulunamadı.`); panel(); const b = j[0].boundingbox?.map(Number); if (b?.length === 4) K.map.fit([[b[0], b[2]], [b[1], b[3]]]); else K.map.view(+j[0].lat, +j[0].lon, 12); K.map.layers.marks = [...(K.map.layers.marks || []).filter(m => !m.yer), { lat: +j[0].lat, lon: +j[0].lon, t: '', col: '#d93025', yer: 1 }]; K.map.draw(); info(`📍 ${esc(j[0].display_name)}`); return `🌍 Haritada: ${j[0].display_name}`; }
  TOOLS.kuresel_harita = { d: 'kuresel_harita|katman (deprem, afet, radar, ucus, uydu) veya yer adı — dünya haritasında deprem/afet/yağış radarı/uçuş/uydu katmanı ya da bir yeri gösterir', run: async ([a]) => { const f = fold(a || ''); if (/deprem/.test(f)) { await toggle('deprem'); return `〰 ${K.data.deprem.length} deprem haritada`; } if (/afet|yangin|firtina|sel/.test(f)) { await toggle('afet'); return 'Afet katmanı açıldı'; } if (/radar|yagis/.test(f)) { await toggle('radar'); return 'Radar açıldı'; } if (/ucus|ucak/.test(f)) { await toggle('ucus'); return `${K.data.ucus.length} uçak`; } if (/uydu/.test(f)) { panel(); setBase('s2'); return 'Uydu altlığı'; } return showPlace(a); } };
  TOOL_GROUPS.push([/harita|deprem|afet|yangın|yangin|radar|uydu|uçuş|ucus|uçak|ucak|dünya|dunya/i, /^kuresel_harita$/]);
  const _lc = localCommand;
  localCommand = t0 => {
    if (guest()) return _lc(t0);
    const raw = String(t0 || '').trim().replace(/^(jarvis|satürn|saturn)\s*[,:!–-]?\s+/i, '').replace(/[?!.]+$/, ''), f = fold(raw).replace(/['’]/g, '').trim(); let m;
    try {
      if (/^(dunya haritasi|kuresel gorus|kuresel harita|dunya haritasini ac|kure)$/.test(f)) { panel(); return '🌍 Küresel görüş açıldı — katman seç: deprem, afetler, radar, uçuş · “🗺 Altlık” ile uydu.'; }
      if (/^(deprem radari|depremler haritada|son depremler haritada|deprem haritasi|canli depremler)$/.test(f)) return later(async () => { await toggle('deprem'); const Q = K.data.deprem; return `〰 Haritada son 24 saatin ${Q.length} depremi (M2.5+) · ${Q.filter(q => q.kaynak.size >= 2).length} tanesi USGS + EMSC ile doğrulandı · yeni depremler EMSC canlı akışıyla (bağlanamazsa dakikada bir yoklamayla) eklenir.`; }, '〰 Deprem verisi çekiliyor (USGS + EMSC)…');
      if (/^(afet haritasi|dogal afetler|yanginlar haritada|dunyadaki afetler|afetler)$/.test(f)) return later(async () => { await toggle('afet'); return `🔥 NASA EONET ${K.data.eonet.length} açık olay · GDACS ${K.data.gdacs.length} uyarı haritada.`; }, '🔥 Afet verileri çekiliyor…');
      if (/^(yagis radari|hava radari|radar|yagmur radari|radari ac)$/.test(f)) return later(async () => { await toggle('radar'); return radarText().replace(/<[^>]+>/g, ''); }, '🌧 Radar çekiliyor…');
      if (/^(ucuslar|ucuslari goster|ustumdeki ucaklar|yakindaki ucaklar|ucus haritasi)$/.test(f)) return later(async () => { await toggle('ucus'); return `✈ ${K.data.ucus.length} uçak haritada (250 deniz mili) · ${SRC['adsb.lol uçuşlar'].yol}.`; }, '✈ Uçuş verisi çekiliyor…');
      if (/^(uydu goruntusu|uydudan goster|uydu haritasi|uydu)$/.test(f)) { panel(); setBase('s2'); return '🛰 Uydu altlığı: Sentinel-2 bulutsuz mozaik (2023 — ARŞİV, canlı değil). “🗺 Altlık”a tekrar dokun: NASA günlük uydu (~1 gün gecikmeli).'; }
      if (/^(3b dunya|3d dunya|3b kure|uc boyutlu dunya)$/.test(f)) return later(async () => { panel(); return (await globe3d()).replace(/<[^>]+>/g, ''); }, '🌐 3B küre yükleniyor (MapLibre GL)…');
      if (/\bharita/.test(f) && !/yol haritasi/.test(f) && !/^haritada goster\s*:/.test(f) && !/kapat|gizle|kaldir|katman/.test(f)) { /* “yakınlarda deprem olmuş mu, haritada göster” bir yer adı değil, katman isteği */
        const L = /deprem|sarsinti/.test(f) ? 'deprem radarı' : /afet|yangin|sel\b|firtina|kasirga|volkan/.test(f) ? 'afetler' : /yagis|yagmur|radar/.test(f) ? 'yağış radarı' : /ucus|ucak/.test(f) ? 'uçuşlar' : null;
        if (L && fold(L) !== f) return localCommand(L);
      }
      if ((m = raw.match(/^haritada göster\s*:\s*(.{2,80})$/i)) || (m = raw.match(/^haritada goster\s*:\s*(.{2,80})$/i)) || (m = raw.match(/^(.{2,60}?)['’]?(?:yı|yi|yu|yü|ı|i|u|ü|nı|ni|nu|nü)\s+haritada göster$/i)) || (m = raw.match(/^(.{2,60}?)\s+haritada göster$/i))) return later(() => showPlace(m[1].trim()), `🌍 “${m[1].trim()}” bulunuyor…`);
      if (/^(burayi arastir|bu bolgeyi arastir|bolge raporu)$/.test(f) && K.el) return later(async () => { const [la, lo] = K.sel || K.map.c; const t = await area(la, lo); info(t); return t.replace(/<br>/g, '\n').replace(/<[^>]+>/g, ''); }, '📍 Bölge araştırılıyor…');
      if (/^(kaynak durumu|veri kaynaklari|kuresel kaynaklar|kaynaklarin durumu)$/.test(f)) return sourcesText();
      if (/^(kuresel gorus durumu|global vision|kuresel gorus ve navigasyon|global vision durumu)$/.test(f)) return mapText();
      if (/^(kuresel gorus testi|kure testi)$/.test(f)) return later(async () => (await selfTest()).text, '🌍 Sınanıyor…');
      if (/^(harita uygulamalari|baska uygulamada ac|worldviewda ac|uygulamada ac)$/.test(f)) { const [la, lo] = K.map?.c || [37.33, 42.19]; return '↗ ' + apps(la, lo, K.map?.z || 8, false).map(([a, u]) => `${a}: ${u}`).join('\n'); }
      if (/^(bolgesel uyarilari kapat|cografi uyarilari kapat)$/.test(f)) { S.set('uyari', false); return '🌍 Otomatik bölgesel uyarılar kapalı.'; }
      if (/^(bolgesel uyarilari ac|cografi uyarilari ac)$/.test(f)) { S.set('uyari', true); return '🌍 Otomatik bölgesel uyarılar açık (uygulama açıkken, 30 dk’da bir; depremler bulutta 7/24).'; }
    } catch (e) { return '⚠ ' + e.message; }
    return _lc(t0);
  };
  window.jarvisKure = { parseUSGS, parseEMSC, parseEONET, parseGDACS, parseADSB, parseRV, parseWiki, mergeQuakes, liveTag, toggle, panel, close, area, apps, showPlace, globe3d, sourcesText, mapText, selfTest, geoAlert, K, SRC, MAP30 };
})();

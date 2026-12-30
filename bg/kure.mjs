// SATÜRN KÜRESEL GÖRÜŞ — bulut tarafı (GitHub Actions, gerçek internet).
//  KURE_TEST=1 : bütün açık veri kaynaklarını GERÇEK istekle sınar → durum, gecikme, kayıt sayısı, CORS (tarayıcıdan erişilebilir mi), örnek kayıt.
//  normal      : 7/24 bölgesel deprem bekçisi — Cizre çevresi (varsayılan 300 km) M≥4: USGS + EMSC iki kaynakla doğrulanır, telefona bildirilir.
const ORIGIN = 'https://beyhanerden64-rgb.github.io';
const LAT = +(process.env.GEO_LAT || 37.3253), LON = +(process.env.GEO_LON || 42.1903), KM = +(process.env.GEO_KM || 300), MINM = +(process.env.GEO_MAG || 4);
const day = (d = 0) => new Date(Date.now() - d * 864e5).toISOString().slice(0, 10);
const hav = (a, b, c, d) => { const r = x => x * Math.PI / 180, x = Math.sin(r(c - a) / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(r(d - b) / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); };
async function probe(ad, url, pick, opt = {}) {
  const t0 = Date.now(); try {
    const r = await fetch(url, { headers: { Origin: ORIGIN, 'User-Agent': 'SATURN-kisisel-asistan/1.0 (github.com/beyhanerden64-rgb/jarvis)', ...(opt.h || {}) }, signal: AbortSignal.timeout(40000) });
    const ms = Date.now() - t0, cors = r.headers.get('access-control-allow-origin'), ct = r.headers.get('content-type') || '';
    let n = null, ornek = null; if (r.ok && pick) { const body = ct.includes('json') || opt.json ? await r.json() : await r.text(); [n, ornek] = pick(body); }
    return { ad, ok: r.ok, durum: r.status, ms, cors: cors || 'YOK', n, ornek };
  } catch (e) { return { ad, ok: false, hata: e.message, ms: Date.now() - t0 }; }
}
async function test() {
  const P = process.env.KURE_ONLY === 'yer' ? [
    ['Overpass eczane Cizre 4 km', 'https://overpass-api.de/api/interpreter?data=' + encodeURIComponent(`[out:json][timeout:25];(node["amenity"="pharmacy"](around:4000,${LAT},${LON});way["amenity"="pharmacy"](around:4000,${LAT},${LON}););out center 40;`), j => [j.elements?.length, (j.elements || []).slice(0, 3).map(e => e.tags?.name)], { json: true }],
    ['Photon eczane', `https://photon.komoot.io/api/?q=pharmacy&lat=${LAT}&lon=${LON}&osm_tag=amenity:pharmacy&limit=20&lang=default`, j => [j.features?.length, (j.features || []).slice(0, 5).map(f => [f.properties.name, f.properties.city, f.geometry.coordinates.join(',')])]],
    ['Photon eczane (q=eczane)', `https://photon.komoot.io/api/?q=eczane&lat=${LAT}&lon=${LON}&limit=20`, j => [j.features?.length, (j.features || []).slice(0, 5).map(f => [f.properties.name, f.properties.city, f.properties.osm_value])]],
    ['Overpass hastane Cizre 4 km', 'https://overpass-api.de/api/interpreter?data=' + encodeURIComponent(`[out:json][timeout:25];(node["amenity"="hospital"](around:4000,${LAT},${LON});way["amenity"="hospital"](around:4000,${LAT},${LON}););out center 40;`), j => [j.elements?.length, (j.elements || []).slice(0, 3).map(e => e.tags?.name)], { json: true }],
  ] : process.env.KURE_ONLY ? [
    ['EONET ham', 'https://eonet.gsfc.nasa.gov/api/v3/events?status=open&days=20&limit=300', j => [Object.keys(j).join(','), JSON.stringify(j).slice(0, 1500)], { json: true }],
    ['EONET kategori', 'https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=50', j => [j.events?.length, (j.events || []).slice(0, 2)], { json: true }],
    ['GIBS d2 Terra', `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Terra_CorrectedReflectance_TrueColor/default/${day(2)}/GoogleMapsCompatible_Level9/3/3/4.jpg`, b => [String(b).length, null]],
    ['GIBS d1 VIIRS', `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_SNPP_CorrectedReflectance_TrueColor/default/${day(1)}/GoogleMapsCompatible_Level9/3/3/4.jpg`, b => [String(b).length, null]],
    ['GIBS d1 Terra 4/6/9', `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Terra_CorrectedReflectance_TrueColor/default/${day(1)}/GoogleMapsCompatible_Level9/4/6/9.jpg`, b => [String(b).length, null]],
    ['GIBS default', `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Terra_CorrectedReflectance_TrueColor/default/default/GoogleMapsCompatible_Level9/3/3/4.jpg`, b => [String(b).length, null]],
    ['GDELT DOC tr', 'https://api.gdeltproject.org/api/v2/doc/doc?query=deprem%20sourcelang:turkish&mode=artlist&maxrecords=5&format=json&timespan=48h', j => [j.articles?.length, (j.articles || []).slice(0, 2)], { json: true }],
    ['GDELT DOC en', 'https://api.gdeltproject.org/api/v2/doc/doc?query=turkey&mode=artlist&maxrecords=5&format=json&timespan=24h', j => [j.articles?.length, (j.articles || []).slice(0, 2)], { json: true }],
    ['EMSC Türkiye', 'https://www.seismicportal.eu/fdsnws/event/1/query?format=json&limit=5&minlat=35&maxlat=43&minlon=25&maxlon=45', j => [j.features.length, j.features.slice(0, 3).map(f => f.properties)]],
  ] : [
    ['USGS deprem (24 sa)', 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson', j => [j.features.length, { metadata: { generated: j.metadata.generated }, features: j.features.slice(0, 2) }]],
    ['EMSC deprem', 'https://www.seismicportal.eu/fdsnws/event/1/query?format=json&limit=30&minmag=3', j => [j.features.length, { features: j.features.slice(0, 2) }]],
    ['AFAD deprem', `https://deprem.afad.gov.tr/apiv2/event/filter?start=${day(2)}T00:00:00&end=${day(-1)}T00:00:00&minmag=3&format=json`, j => [j.length, j.slice(0, 2)]],
    ['NASA EONET afetler', 'https://eonet.gsfc.nasa.gov/api/v3/events?status=open&days=20&limit=300', j => [j.events.length, { events: j.events.slice(0, 2) }]],
    ['GDACS afet uyarıları', 'https://www.gdacs.org/gdacsapi/api/events/geteventlist/EVENTS4APP', j => [j.features?.length, { features: (j.features || []).slice(0, 1) }], { json: true }],
    ['RainViewer yağış radarı', 'https://api.rainviewer.com/public/weather-maps.json', j => [j.radar?.past?.length, j]],
    ['NASA GIBS uydu karosu', `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Terra_CorrectedReflectance_TrueColor/default/${day(1)}/GoogleMapsCompatible_Level9/3/3/4.jpg`, b => [String(b).length, null]],
    ['EOX Sentinel-2 bulutsuz karo', 'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2023_3857/default/g/3/3/4.jpg', b => [String(b).length, null]],
    ['adsb.lol uçuşlar', `https://api.adsb.lol/v2/point/${LAT}/${LON}/250`, j => [j.ac?.length, { now: j.now, ac: (j.ac || []).slice(0, 2) }]],
    ['airplanes.live uçuşlar', `https://api.airplanes.live/v2/point/${LAT}/${LON}/250`, j => [j.ac?.length, { now: j.now, ac: (j.ac || []).slice(0, 2) }]],
    ['OpenSky uçuşlar', `https://opensky-network.org/api/states/all?lamin=${LAT - 3}&lomin=${LON - 4}&lamax=${LAT + 3}&lomax=${LON + 4}`, j => [j.states?.length ?? 0, { time: j.time, states: (j.states || []).slice(0, 2) }]],
    ['GDELT haber haritası', 'https://api.gdeltproject.org/api/v2/geo/geo?query=deprem&format=GeoJSON&timespan=24h&maxpoints=50', j => [j.features?.length, { features: (j.features || []).slice(0, 2) }], { json: true }],
    ['GDELT haber (DOC)', 'https://api.gdeltproject.org/api/v2/doc/doc?query=earthquake%20sourcecountry:turkey&mode=artlist&maxrecords=5&format=json&timespan=24h', j => [j.articles?.length, { articles: (j.articles || []).slice(0, 2) }], { json: true }],
    ['Valhalla rota (gişesiz)', 'https://valhalla1.openstreetmap.de/route?json=' + encodeURIComponent(JSON.stringify({ locations: [{ lat: 37.3253, lon: 42.1903 }, { lat: 37.3212, lon: 40.7245 }], costing: 'auto', costing_options: { auto: { use_tolls: 0, use_highways: 0.3 } }, directions_options: { language: 'tr-TR', units: 'kilometers' } })), j => [j.trip?.legs?.[0]?.maneuvers?.length, { trip: { summary: j.trip.summary, legs: [{ shape: j.trip.legs[0].shape.slice(0, 120), maneuvers: j.trip.legs[0].maneuvers.slice(0, 3) }] } }]],
    ['Vikipedi konum araması', `https://tr.wikipedia.org/w/api.php?action=query&list=geosearch&gscoord=${LAT}|${LON}&gsradius=10000&gslimit=10&format=json&origin=*`, j => [j.query?.geosearch?.length, j.query?.geosearch?.slice(0, 2)]],
    ['Open-Meteo olasılıklı hava', `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=temperature_2m,precipitation,wind_speed_10m,wind_gusts_10m&hourly=precipitation_probability,wind_gusts_10m&forecast_days=1&timezone=auto`, j => [j.hourly?.time?.length, { current: j.current }]],
    ['MapLibre GL (3B harita kütüphanesi)', 'https://unpkg.com/maplibre-gl@5.24.1/dist/maplibre-gl.js', b => [String(b).length, null]],
    ['Nominatim adres', 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=Japonya', j => [j.length, j.slice(0, 1)]],
  ];
  const out = []; for (const [a, u, f, o] of P) { const r = await probe(a, u, f, o); out.push(r); console.log(`${r.ok ? 'OK ' : 'ERR'} | ${a} | ${r.durum || r.hata} | ${r.ms} ms | CORS=${r.cors} | n=${r.n}`); }
  /* EMSC canlı akış: WebSocket */
  await new Promise(res => { const t0 = Date.now(); let got = 0; try { const ws = new WebSocket('wss://www.seismicportal.eu/standing_order/websocket'); const done = m => { try { ws.close(); } catch {} console.log(`${m} | EMSC canlı akış (WebSocket) | ${Date.now() - t0} ms | mesaj=${got}`); res(); }; ws.onopen = () => setTimeout(() => done('OK '), 25000); ws.onmessage = () => got++; ws.onerror = e => done('ERR'); } catch (e) { console.log('ERR | EMSC WebSocket | ' + e.message); res(); } });
  console.log('\n===ORNEKLER===\n' + JSON.stringify(Object.fromEntries(out.filter(r => r.ornek).map(r => [r.ad, r.ornek]))));
}
async function watchQuakes() {
  const topic = process.env.SATURN_NTFY; if (!topic) { console.log('::warning::Kişisel bildirim kanalı tanımlı değil — deprem bekçisi yalnız günlüğe yazar'); }
  const since = new Date(Date.now() - 3 * 3600e3).toISOString();
  const [u, e] = await Promise.all([
    fetch(`https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&latitude=${LAT}&longitude=${LON}&maxradiuskm=${KM}&minmagnitude=${MINM - 0.3}&starttime=${since}`).then(r => r.json()).catch(() => null),
    fetch(`https://www.seismicportal.eu/fdsnws/event/1/query?format=json&lat=${LAT}&lon=${LON}&maxradius=${KM / 111}&minmag=${MINM - 0.3}&start=${since}`).then(r => r.json()).catch(() => null)]);
  const A = (u?.features || []).map(f => ({ src: 'USGS', t: f.properties.time, m: f.properties.mag, lat: f.geometry.coordinates[1], lon: f.geometry.coordinates[0], yer: f.properties.place })), B = (e?.features || []).map(f => ({ src: 'EMSC', t: Date.parse(f.properties.time), m: f.properties.mag, lat: f.properties.lat, lon: f.properties.lon, yer: f.properties.flynn_region }));
  const ev = []; for (const x of [...A, ...B]) { const y = ev.find(z => Math.abs(z.t - x.t) < 90e3 && hav(z.lat, z.lon, x.lat, x.lon) < 100); if (y) { y.src.add(x.src); y.m = Math.max(y.m, x.m); } else ev.push({ ...x, src: new Set([x.src]) }); }
  const hits = ev.filter(x => x.m >= MINM); console.log(`deprem bekçisi: USGS ${A.length} · EMSC ${B.length} · eşik üstü ${hits.length}`);
  if (!topic || !hits.length) return;
  let seen = ''; try { seen = await (await fetch(`https://ntfy.sh/${topic}/json?poll=1&since=6h`)).text(); } catch {}
  for (const x of hits) { const key = 'dq' + Math.round(x.t / 1000); if (seen.includes(key)) continue; const km = Math.round(hav(LAT, LON, x.lat, x.lon));
    const r=await fetch('https://ntfy.sh/' + topic, { method: 'POST', headers: { Title: `Deprem M${x.m.toFixed(1)} — ${km} km uzakta`, Tags: 'deprem,' + key, Priority: x.m >= 5 ? '4' : '3' }, body: `${x.yer} · ${new Date(x.t).toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul' })} · ${x.src.size >= 2 ? 'USGS + EMSC doğruladı' : 'tek kaynak (' + [...x.src][0] + '), doğrulanmadı'}` });
    if(!r.ok||!(await r.json()).id)throw Error('Bildirim kabul edilmedi.'); }
}
(process.env.KURE_TEST === '1' ? test() : watchQuakes()).catch(e => { console.error('::error::Küresel veri veya bildirim doğrulanamadı.'); process.exitCode = 1; });

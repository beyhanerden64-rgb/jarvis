// BAĞIMLILIK ZEKÂSI (40 madde #33): SATÜRN’ün kullandığı dış kütüphaneleri npm’deki en son sürümle ve OSV.dev güvenlik açığı veritabanıyla karşılaştırır.
const DEPS = [['@mediapipe/tasks-vision', '0.10.35'], ['@mediapipe/tasks-audio', '0.10.35'], ['maplibre-gl', '5.24.1'], ['pdfjs-dist', '6.5.438'], ['@vladmandic/face-api', '1.7.15'], ['three', '0.187.0'], ['pyodide', '314.0.8']];
const out = [];
for (const [n, v] of DEPS) {
  let latest = '?', vers = [], vulns = [];
  try { const j = await (await fetch('https://registry.npmjs.org/' + n.replace('/', '%2F'))).json(); latest = j['dist-tags']?.latest; vers = Object.keys(j.versions || {}); } catch (e) { latest = 'hata ' + e.message; }
  try { const j = await (await fetch('https://api.osv.dev/v1/query', { method: 'POST', body: JSON.stringify({ package: { name: n, ecosystem: 'npm' }, version: v }) })).json(); vulns = (j.vulns || []).map(x => `${x.id}${x.aliases?.length ? ' (' + x.aliases.join(',') + ')' : ''}: ${x.summary || ''} · düzeltildi: ${(x.affected || []).flatMap(a => (a.ranges || []).flatMap(r => (r.events || []).filter(e => e.fixed).map(e => e.fixed))).join(', ') || '?'}`); } catch (e) { vulns = ['OSV hatası ' + e.message]; }
  const mm = n.includes('mediapipe') ? vers.filter(x => /^0\.10\.\d+$/.test(x)).slice(-6).join(' ') : n === 'pdfjs-dist' ? vers.filter(x => /^[456]\.\d+\.\d+$/.test(x)).slice(-4).join(' ') : n === 'maplibre-gl' ? vers.filter(x => /^5\.\d+\.\d+$/.test(x)).slice(-2).join(' ') : '';
  out.push({ n, v, latest, mm, vulns });
  console.log(`DEP ${n} kullanılan ${v} · en son ${latest}${mm ? ' · son sürümler: ' + mm : ''}`); for (const x of vulns) console.log(`  AÇIK ${x}`);
}
// CORS: tarayıcıdan bu servisler çağrılabilir mi?
for (const u of ['https://data.jsdelivr.com/v1/packages/npm/three', 'https://registry.npmjs.org/three', 'https://api.osv.dev/v1/query']) {
  try { const r = await fetch(u, { method: u.includes('osv') ? 'OPTIONS' : 'GET', headers: { Origin: 'https://beyhanerden64-rgb.github.io', 'Access-Control-Request-Method': 'POST' } }); console.log('CORS', u, r.status, r.headers.get('access-control-allow-origin')); } catch (e) { console.log('CORS', u, 'hata', e.message); }
}
// aday yeni sürümlerin CDN’de gerçekten bulunup bulunmadığı
for (const u of ['https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/build/pdf.min.mjs', 'https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/build/pdf.worker.min.mjs', 'https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.1/dist/maplibre-gl.js', 'https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.1/dist/maplibre-gl.css', 'https://cdn.jsdelivr.net/npm/maplibre-gl@6.21.0/dist/maplibre-gl.js', 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/vision_bundle.mjs', 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/wasm/vision_wasm_internal.wasm', 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/vision_bundle.mjs', 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-audio@0.10.35/audio_bundle.mjs', 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide.js', 'https://cdn.jsdelivr.net/pyodide/v0.29.3/full/pyodide.js']) {
  try { const r = await fetch(u, { method: 'HEAD' }); console.log('CDN', r.status, u); } catch (e) { console.log('CDN hata', u, e.message); }
}

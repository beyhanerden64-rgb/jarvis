// 7/24 GÖKYÜZÜ BEKÇİSİ (GitHub Actions; zamanlayıcı ‘10 dk’ ister ama GitHub ücretsiz katmanda günde birkaç kez çalıştırabiliyor — ISS uyarıları bu yüzden ntfy’de önceden zamanlanır): uygulama kapalıyken de çalışır, kişisel ntfy kanalına ÖNEM ODAKLI bildirir.
//  • ISS önümüzdeki 10–40 dk içinde Cizre’den GÖRÜNÜR geçecekse (gözlemci karanlıkta, istasyon güneş ışığında, en yüksek ≥ 25°)
//  • Jeomanyetik fırtına Kp ≥ 6 (G2+) · Güneş’te X sınıfı patlama
// Aynı olay ikinci kez bildirilmez (ntfy kanalındaki son 12 saatin anahtarlarına bakılır). Uydurma yok: veri yoksa sessiz kalır, günlüğe yazar.
import * as satm from 'satellite.js';
const sat = satm.twoline2satrec ? satm : satm.default;
const LAT = 37.33, LON = 42.19, topic = process.env.SATURN_NTFY;
const D2R = Math.PI / 180, R2D = 180 / Math.PI;
function sunVec(d) { const n = d.getTime() / 864e5 + 2440587.5 - 2451545, L = (280.46 + 0.9856474 * n) % 360, g = (357.528 + 0.9856003 * n) * D2R, lam = (L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * D2R, eps = 23.439 * D2R; return [Math.cos(lam), Math.cos(eps) * Math.sin(lam), Math.sin(eps) * Math.sin(lam)]; }
function sunAlt(d) { const s = sunVec(d), ra = Math.atan2(s[1], s[0]), dec = Math.asin(s[2]), gm = sat.gstime(d), H = gm + LON * D2R - ra; return Math.asin(Math.sin(LAT * D2R) * Math.sin(dec) + Math.cos(LAT * D2R) * Math.cos(dec) * Math.cos(H)) * R2D; }
async function seenKeys() { if (!topic) return ''; try { return await (await fetch(`https://ntfy.sh/${topic}/json?poll=1&since=24h&sched=1`)).text(); } catch { return ''; } }
async function push(title, body, key, pr = 3, tags = 'satellite', at = 0) { if (!topic) return; const h = { Title: title, Tags: tags + ',' + key, Priority: String(pr) }; if (at) h.At = String(at); const r = await fetch('https://ntfy.sh/' + topic, { method: 'POST', headers: h, body }); if(!r.ok||!(await r.json()).id)throw Error('Bildirim kabul edilmedi.');
  console.log('Bildirim servisi kabul etti. Cihaz teslimi ölçülmedi.'); }
if(!topic)console.warn('::warning::Gökyüzü bildirim kanalı eksik. Gönderim yapılamaz.');
const out = []; const seen = await seenKeys();
// ISS
try {
  const L = (await (await fetch('https://celestrak.org/NORAD/elements/gp.php?CATNR=25544&FORMAT=TLE')).text()).trim().split(/\r?\n/).map(s => s.trim());
  const rec = sat.twoline2satrec(L[1], L[2]), obs = { latitude: LAT * D2R, longitude: LON * D2R, height: 0.4 }; let cur = null; const passes = [];
  for (let t = Date.now(); t < Date.now() + 14 * 3600e3; t += 15e3) { const d = new Date(t), pv = sat.propagate(rec, d); if (!pv.position) continue; const la = sat.ecfToLookAngles(obs, sat.eciToEcf(pv.position, sat.gstime(d))), el = la.elevation * R2D; const s = sunVec(d), p = pv.position, dot = p.x * s[0] + p.y * s[1] + p.z * s[2], perp = Math.hypot(p.x - dot * s[0], p.y - dot * s[1], p.z - dot * s[2]), lit = dot > 0 || perp > 6371, vis = sunAlt(d) < -6 && lit;
    if (el > 10) { if (!cur) cur = { start: d, max: el, az: la.azimuth * R2D, vis }; else { cur.max = Math.max(cur.max, el); cur.vis ||= vis; } cur.end = d; } else if (cur) { passes.push(cur); cur = null; } }
  const P = passes.filter(p => p.vis && p.max >= 25); out.push(`ISS: 14 saatte ${passes.length} geçiş, ${P.length} parlak görünür`);
  // GitHub zamanlayıcısı günde yalnız birkaç kez çalışabiliyor → bildirim, ntfy’nin ücretsiz zamanlanmış teslimiyle geçişten 15 dk önce gelecek şekilde ŞİMDİDEN kuyruğa alınır
  for (const p of P) { const dt = (p.start - Date.now()) / 60e3; if (dt < 5) continue; const key = 'iss' + Math.round(p.start / 60e3); if (seen.includes(key)) continue; const at = dt > 16 ? Math.round(p.start / 1000) - 900 : 0; const yon = ['K', 'KD', 'D', 'GD', 'G', 'GB', 'B', 'KB'][Math.round(p.az / 45) % 8]; await push(`ISS ${at ? 15 : Math.round(dt)} dk sonra görünür`, `${p.start.toLocaleTimeString('tr-TR', { timeZone: 'Europe/Istanbul', hour: '2-digit', minute: '2-digit' })}’te ${yon} ufkundan doğacak, en yüksek ${p.max.toFixed(0)}°. Çıplak gözle hareket eden parlak yıldız gibi görünür. (SGP4 tahmini, ±1 dk)`, key, 3, 'satellite', at); }
} catch (e) { out.push('ISS hatası: ' + e.message); }
// Kp
try { const j = await (await fetch('https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json')).json(); const rows = Array.isArray(j[0]) ? j.slice(1).map(r => [r[0], +r[1]]) : j.map(r => [r.time_tag, +r.Kp]); const [t, kp] = rows.at(-1); out.push(`Kp ${kp} (${t})`); if (kp >= 6) { const key = 'kp' + String(t).replace(/\D/g, '').slice(0, 10); if (!seen.includes(key)) await push(`Jeomanyetik fırtına Kp ${kp}`, `NOAA: G${Math.min(5, Math.floor(kp) - 4)} seviyesi. GPS/telsiz bozulabilir; kuzeyde kutup ışığı olasılığı.`, key, 3, 'zap'); } } catch (e) { out.push('Kp hatası: ' + e.message); }
// X sınıfı patlama
try { const fl = await (await fetch('https://services.swpc.noaa.gov/json/goes/primary/xray-flares-7-day.json')).json(); const x = fl.filter(f => /^X/.test(f.max_class || '') && Date.now() - Date.parse(f.max_time || f.begin_time) < 3 * 3600e3); out.push(`son 3 saatte X patlaması: ${x.length}`); for (const f of x) { const key = 'xf' + String(f.max_time).replace(/\D/g, '').slice(0, 12); if (!seen.includes(key)) await push(`Güneş’te ${f.max_class} patlaması`, `NOAA GOES: ${f.max_class} sınıfı patlama (${String(f.max_time).replace('T', ' ').slice(0, 16)} UTC). Kısa dalga radyo kesintisi olabilir.`, key, 3, 'sunny'); } } catch (e) { out.push('patlama hatası: ' + e.message); }
console.log('gökyüzü bekçisi: ' + out.join(' · '));

if(out.some(x=>x.includes('hatası'))){console.error('::error::Gökyüzü kontrolü eksik.');process.exitCode=1;}

// SATÜRN 7/24 BULUT GÖREVLERİ — GitHub Actions'ta zamanlayıcı tetiklediğinde, telefon ve bilgisayar KAPALIYKEN de.
// Görev listesi uygulamada eşitleme şifresiyle AES-GCM ŞİFRELİ olarak gizli gist'e yazılır (bulut-gorev.enc).
// Burada yalnız depo sırları ile açılır: SATURN_SYNC_PASS, SATURN_GIST_ID, SATURN_NTFY. Eksik yapılandırma başarısız sayılır.
// Yapabildikleri YALNIZ okuma + bildirim: hatırlatma, hava, kur, site değişikliği. Mesaj göndermez, para/silme yapmaz.
import { webcrypto as crypto, createHash } from 'node:crypto';

const NTFY = 'https://ntfy.sh';
const TZ_OFF = 3 * 3600e3; // Türkiye: UTC+3 (yaz saati yok)
const WINDOW = 12 * 60e3;   // cron 10 dk; kaçırmamak için 12 dk pencere (tekrar, bildirim etiketleriyle engellenir)

export async function decryptPayload(b64, pass) {
  const enc = new TextEncoder(), base = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: enc.encode('jarvis-beyhan-v1'), iterations: 150000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt', 'encrypt']);
  const all = Uint8Array.from(Buffer.from(b64, 'base64'));
  const p = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: all.slice(0, 12) }, key, all.slice(12));
  return JSON.parse(new TextDecoder().decode(p));
}
export async function encryptPayload(obj, pass) { // test ve uyumluluk için (uygulamanın sync.encrypt'i ile aynı biçim)
  const enc = new TextEncoder(), base = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: enc.encode('jarvis-beyhan-v1'), iterations: 150000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt', 'encrypt']);
  const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(obj))));
  const all = new Uint8Array(12 + c.length); all.set(iv); all.set(c, 12); return Buffer.from(all).toString('base64');
}

// Görevin bu çalıştırmada zamanı geldi mi? Döner: null ya da {stamp} (tekrar engeli için)
export function due(g, now = Date.now()) {
  const z = g.zaman || {};
  if (z.tip === 'surekli') { const slot = Math.floor(now / (30 * 60e3)); return { stamp: 's' + slot }; } // site izleme: 30 dk'da bir
  if (!/^\d{2}:\d{2}$/.test(z.saat || '')) return null;
  const local = new Date(now + TZ_OFF), day = local.toISOString().slice(0, 10), dow = local.getUTCDay();
  const cands = [day, new Date(now + TZ_OFF - 864e5).toISOString().slice(0, 10)]; // gece yarısını aşan pencere
  for (const d of cands) {
    if (z.tip === 'tek' && d !== z.tarih) continue;
    const dw = new Date(d + 'T00:00:00Z').getUTCDay();
    if (z.tip === 'hafta_ici' && (dw === 0 || dw === 6)) continue;
    if (z.tip === 'hafta_sonu' && !(dw === 0 || dw === 6)) continue;
    const at = Date.parse(`${d}T${z.saat}:00Z`) - TZ_OFF;
    if (at <= now && now - at < WINDOW) return { stamp: d.replace(/-/g, '') + z.saat.replace(':', '') };
  }
  void dow; return null;
}

export async function recentTags(f, topic, hours = 48) {
  const m = new Set();
  const r=await f(NTFY+'/'+topic+'/json?poll=1&since='+hours+'h');
  if(!r.ok)throw Error('Bildirim geçmişi okunamadı.');
  for(const line of (await r.text()).split('\n')){
    if(!line.trim())continue;
    const data=JSON.parse(line);
    if(!data.id||data.event!=='message'||(data.tags&&!Array.isArray(data.tags)))throw Error('Bildirim geçmişi doğrulanamadı.');
    for(const tag of data.tags||[])m.add(tag);
  }
  return m;
}

const WMO = { 0: 'açık', 1: 'az bulutlu', 2: 'parçalı bulutlu', 3: 'kapalı', 45: 'sisli', 48: 'kırağılı sis', 51: 'çisenti', 53: 'çisenti', 55: 'yoğun çisenti', 61: 'hafif yağmur', 63: 'yağmur', 65: 'kuvvetli yağmur', 71: 'hafif kar', 73: 'kar', 75: 'yoğun kar', 80: 'sağanak', 81: 'sağanak', 82: 'kuvvetli sağanak', 95: 'gök gürültülü fırtına', 96: 'dolu', 99: 'dolu' };
const CITY = { cizre: [37.33, 42.19], sirnak: [37.52, 42.46], mardin: [37.31, 40.74], diyarbakir: [37.91, 40.22], istanbul: [41.01, 28.98], ankara: [39.93, 32.86], izmir: [38.42, 27.14], batman: [37.88, 41.13], silopi: [37.25, 42.47], midyat: [37.42, 41.37] };
async function weather(f, city = 'cizre') {
  const [la, lo] = CITY[city] || CITY.cizre;
  const j = await (await f(`https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Europe%2FIstanbul&forecast_days=1`)).json();
  const d = j.daily; return `${city[0].toUpperCase() + city.slice(1)} bugün: ${WMO[d.weather_code[0]] || 'değişken'}, ${Math.round(d.temperature_2m_min[0])}–${Math.round(d.temperature_2m_max[0])}°C, yağış olasılığı %${d.precipitation_probability_max[0] ?? 0}`;
}
async function rates(f) {
  const J = async u => (await f(u)).json();
  const [usd, eur, paxg, btc] = await Promise.all([J('https://data-api.binance.vision/api/v3/ticker/price?symbol=USDTTRY'), J('https://api.frankfurter.app/latest?from=EUR&to=TRY').catch(() => null), J('https://data-api.binance.vision/api/v3/ticker/price?symbol=PAXGUSDT'), J('https://data-api.binance.vision/api/v3/ticker/price?symbol=BTCUSDT')]);
  const u = +usd.price, g = +paxg.price * u / 31.1034768, nf = (v, d = 2) => Number(v).toLocaleString('tr-TR', { maximumFractionDigits: d });
  return `Dolar ${nf(u, 3)} TL${eur?.rates?.TRY ? ` · Euro ${nf(eur.rates.TRY, 3)} TL` : ''} · Gram altın ~${nf(g, 0)} TL · Bitcoin ${nf(+btc.price, 0)} $`;
}
async function siteHash(f, url) { const r = await f(url, { headers: { 'User-Agent': 'Mozilla/5.0 SATURN-bulut' } }); if (!r.ok) throw Error('HTTP ' + r.status); const t = (await r.text()).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>|\s+/g, ' ').trim(); return createHash('sha256').update(t).digest('hex').slice(0, 12); }

export async function runTasks({ f = fetch, pass, gist, topic, now = Date.now(), log = console.log, dry = false } = {}) {
  if(![pass,gist,topic].every(x=>typeof x==='string'&&x.trim())){
    log('::error::Bulut görevleri çalışmadı. Eşitleme veya bildirim yapılandırması eksik.');
    return {sent:[],skipped:'eksik yapılandırma'};
  }
  if(!/^[a-f0-9]{5,64}$/i.test(gist)||!/^[a-z0-9_-]{1,64}$/i.test(topic))throw Error('Yapılandırma geçersiz.');
  const res=await f('https://api.github.com/gists/'+gist,{headers:{Accept:'application/vnd.github+json',...(process.env.GH_TOKEN?{Authorization:'Bearer '+process.env.GH_TOKEN}:{})}});
  if(!res.ok)throw Error('Görev listesi okunamadı.');
  const file=(await res.json()).files?.['bulut-gorev.enc'];
  if(!file)throw Error('Şifreli görev dosyası eksik.');
  let raw=file.content;
  if(file.truncated){
    const url=new URL(file.raw_url);
    if(url.origin!=='https://gist.githubusercontent.com')throw Error('Adres geçersiz.');
    const r=await f(url);if(!r.ok)throw Error('Görev listesi tamamlanamadı.');raw=await r.text();
  }
  const G=(await decryptPayload(raw.trim(),pass)).gorevler;
  if(!Array.isArray(G)||G.some(g=>!g?.id||!['site','hatirlat','kur','hava'].includes(g.tur)||!['gunluk','hafta_ici','hafta_sonu','tek','surekli'].includes(g.zaman?.tip)||
     (g.zaman.tip!=='surekli'&&!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(g.zaman.saat))))throw Error('Görev biçimi geçersiz.');
  const tags=G.length?await recentTags(f,topic):new Set(),sent=[],preview=[];
  let failed=0;
  for (const g of G) {
    const d = due(g, now); if (!d) continue;
    const k = `k_${g.id}_${d.stamp}`; if (tags.has(k)) continue;
    let title = 'SATÜRN', msg = '', extra = [];
    try {
      if (g.tur === 'hava') { title = '🌤 Hava'; msg = await weather(f, g.sehir); }
      else if (g.tur === 'kur') { title = '💱 Piyasa'; msg = await rates(f); }
      else if (g.tur === 'site') { const h = await siteHash(f, g.url), prev = [...tags].find(t => t.startsWith(`h_${g.id}_`)); extra.push(`h_${g.id}_${h}`); if (prev === `h_${g.id}_${h}`) continue; title = '🔎 Site izleme'; msg = prev ? `Sayfa değişti: ${g.url}` : `İzleme başladı: ${g.url}`; }
      else { title = '⏰ Hatırlatma'; msg = g.metin || 'Hatırlatma'; }
      if(dry){preview.push(g.id);continue;}
      const r=await f(NTFY+'/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({topic,title,message:msg,tags:[k,...extra,'cloud'],click:'https://beyhanerden64-rgb.github.io/jarvis/'})});
      if(!r.ok)throw Error();
      const receipt=await r.json();
      if(!receipt?.id||receipt.event!=='message'||receipt.topic!==topic||!Array.isArray(receipt.tags)||!receipt.tags.includes(k))throw Error();
      tags.add(k);sent.push({id:g.id,title,msg});
    }catch{failed++;log('::error::Görev verisi veya bildirim kabulü doğrulanamadı.');}
  }
  log('Görev sayısı '+G.length+' · servis kabulü '+sent.length+' · başarısız '+failed+' · cihaz teslimi ölçülmedi.');
  return {sent,preview,failed,n:G.length};
}

import { pathToFileURL } from 'node:url';
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  runTasks({pass:process.env.SATURN_SYNC_PASS,gist:process.env.SATURN_GIST_ID,topic:process.env.SATURN_NTFY})
    .then(r=>{if(r.skipped||r.failed)process.exitCode=1;})
    .catch(()=>{console.error('::error::Bulut görevleri doğrulanamadı. Eşitlemeyi, dosyayı ve bildirim kanalını kontrol edin.');process.exitCode=1;});
}

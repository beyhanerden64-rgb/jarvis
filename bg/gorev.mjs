// SATÜRN 7/24 BULUT GÖREVLERİ — GitHub Actions'ta zamanlayıcı tetiklediğinde, telefon ve bilgisayar KAPALIYKEN de.
// Görev listesi uygulamada eşitleme şifresiyle AES-GCM ŞİFRELİ olarak gizli gist'e yazılır (bulut-gorev.enc).
// Burada yalnız depo sırları ile açılır: SATURN_SYNC_PASS, SATURN_GIST_ID, SATURN_NTFY. Eksik yapılandırma başarısız sayılır.
// Yapabildikleri YALNIZ okuma + bildirim: hatırlatma, hava, kur, site değişikliği. Mesaj göndermez, para/silme yapmaz.
import { webcrypto as crypto, createHash } from 'node:crypto';
import { isIP } from 'node:net';

const NTFY = 'https://ntfy.sh';
const TZ_OFF = 3 * 3600e3; // Türkiye: UTC+3 (yaz saati yok)
const WINDOW = 12 * 60e3;
const RECOVERY = 6 * 3600e3; // Önbellek temelli, sınırlı gecikme telafisi. Kesintisizlik garantisi değil.
const TYPES = ['site','hatirlat','kur','hava'];
const PERIODS = ['gunluk','hafta_ici','hafta_sonu','tek','surekli'];
const clock = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const date = x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x+'T00:00:00Z'))&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x;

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
  const z = g?.zaman || {};
  if (!Number.isFinite(now) || !PERIODS.includes(z.tip)) return null;
  const created = Number.isSafeInteger(g.t) && g.t > 0 ? g.t : null;
  if (created !== null && created > now) return null;
  if (z.tip === 'surekli') {
    if (g.tur !== 'site') return null;
    return { stamp: 's' + Math.floor(now / (30*60e3)), at: now, delayed: false };
  }
  if (!clock.test(z.saat || '') || (z.tip === 'tek' && !date(z.tarih))) return null;
  // Only tasks with a creation time may recover a missed occurrence. Never replay one older than the task itself.
  const window = created === null ? WINDOW : RECOVERY;
  const local = new Date(now + TZ_OFF), day = local.toISOString().slice(0,10);
  const cands = [day, new Date(now + TZ_OFF - 864e5).toISOString().slice(0,10)];
  for (const d of cands) {
    if (z.tip === 'tek' && d !== z.tarih) continue;
    const dw = new Date(d+'T00:00:00Z').getUTCDay();
    if (z.tip === 'hafta_ici' && (dw === 0 || dw === 6)) continue;
    if (z.tip === 'hafta_sonu' && !(dw === 0 || dw === 6)) continue;
    const at = Date.parse(d+'T'+z.saat+':00Z')-TZ_OFF;
    if (at<=now && now-at<window && (created===null || at>=Math.floor(created/60000)*60000))
      return {stamp:d.replace(/-/g,'')+z.saat.replace(':',''),at,delayed:now-at>=WINDOW};
  }
  return null;
}

// Keep all receipt tags for deduplication, but retain only the newest baseline for site-change comparisons.
export async function recentTags(f, topic, hours = 12) {
  const tags=new Set(), latest=new Map();
  const r=await f(NTFY+'/'+topic+'/json?poll=1&since='+hours+'h');
  if(!r.ok)throw Error('Bildirim geçmişi okunamadı.');
  for(const line of (await r.text()).split('\n')){
    if(!line.trim())continue;
    const data=JSON.parse(line);
    if(['open','keepalive'].includes(data.event))continue;
    if(typeof data.id!=='string'||!data.id||data.event!=='message'||data.topic!==topic||!Number.isSafeInteger(data.time)||data.time<=0||(data.tags!==undefined&&!Array.isArray(data.tags)))throw Error('Bildirim geçmişi doğrulanamadı.');
    for(const tag of data.tags||[]){
      if(typeof tag!=='string')throw Error('Bildirim etiketi geçersiz.');
      tags.add(tag);
      const m=/^h_([a-z0-9-]{1,64})_([a-f0-9]{12})$/i.exec(tag);
      if(!m)continue;
      const prior=latest.get(m[1]);
      if(!prior||prior.time<data.time)latest.set(m[1],{tag,time:data.time});
      else if(prior.time===data.time&&prior.tag!==tag)latest.set(m[1],{tag:null,time:data.time});
    }
  }
  return {tags,latest};
}


const WMO = { 0: 'açık', 1: 'az bulutlu', 2: 'parçalı bulutlu', 3: 'kapalı', 45: 'sisli', 48: 'kırağılı sis', 51: 'çisenti', 53: 'çisenti', 55: 'yoğun çisenti', 61: 'hafif yağmur', 63: 'yağmur', 65: 'kuvvetli yağmur', 71: 'hafif kar', 73: 'kar', 75: 'yoğun kar', 80: 'sağanak', 81: 'sağanak', 82: 'kuvvetli sağanak', 95: 'gök gürültülü fırtına', 96: 'dolu', 99: 'dolu' };
const CITY = { cizre: [37.33, 42.19], sirnak: [37.52, 42.46], mardin: [37.31, 40.74], diyarbakir: [37.91, 40.22], istanbul: [41.01, 28.98], ankara: [39.93, 32.86], izmir: [38.42, 27.14], batman: [37.88, 41.13], silopi: [37.25, 42.47], midyat: [37.42, 41.37] };
async function weather(f, city = 'cizre', now=Date.now()) {
  if(!Object.hasOwn(CITY,city))throw Error('Şehir doğrulanamadı');
  const [la,lo]=CITY[city];
  const r=await f(`https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Europe%2FIstanbul&forecast_days=1`);
  if(!r.ok)throw Error('Hava kaynağı erişilemedi');
  const d=(await r.json()).daily, day=new Date(now+TZ_OFF).toISOString().slice(0,10);
  const [code,low,high,rain]=[d?.weather_code?.[0],d?.temperature_2m_min?.[0],d?.temperature_2m_max?.[0],d?.precipitation_probability_max?.[0]];
  if(d?.time?.[0]!==day||!Object.hasOwn(WMO,code)||![low,high,rain].every(Number.isFinite)||low>high||rain<0||rain>100)throw Error('Hava verisi güncel değil veya eksik');
  return `${city[0].toUpperCase()+city.slice(1)} bugün: ${WMO[code]}, ${Math.round(low)}–${Math.round(high)}°C, yağış olasılığı %${rain}`;
}

async function rates(f) {
  const J=async u=>{const r=await f(u);if(!r.ok)throw Error('Piyasa HTTP hatası');return r.json()};
  const [usd,eur,paxg,btc]=await Promise.all([J('https://data-api.binance.vision/api/v3/ticker/price?symbol=USDTTRY'),J('https://api.frankfurter.app/latest?from=EUR&to=TRY').catch(()=>null),J('https://data-api.binance.vision/api/v3/ticker/price?symbol=PAXGUSDT'),J('https://data-api.binance.vision/api/v3/ticker/price?symbol=BTCUSDT')]);
  const price=(obj,symbol)=>{const value=Number(obj?.price);if(obj?.symbol!==symbol||!Number.isFinite(value)||value<=0)throw Error('Piyasa değeri doğrulanamadı');return value};
  const u=price(usd,'USDTTRY'),g=price(paxg,'PAXGUSDT')*u/31.1034768,b=price(btc,'BTCUSDT');
  const e=eur?.rates?.TRY,nf=(v,d=2)=>Number(v).toLocaleString('tr-TR',{maximumFractionDigits:d});
  const euro=Number.isFinite(e)&&e>0&&date(eur.date)?` · Euro (veri tarihi ${eur.date}) ${nf(e,3)} TL`:'';
  return `USDT/TRY ${nf(u,3)} TL${euro} · Gram altın yaklaşık (PAXG) ${nf(g,0)} TL · BTC ${nf(b,0)} USDT`;
}
function publicSite(raw){
  const url=new URL(raw);
  if(!['http:','https:'].includes(url.protocol)||url.username||url.password||url.port||url.hostname.length>253)throw Error('Site adresi geçersiz');
  const host=url.hostname.toLowerCase().replace(/\.$/,'');
  if(!host.includes('.')||isIP(host)||/\.(?:local|localhost|internal|test|invalid|onion|home|lan)$/.test(host))throw Error('Herkese açık alan adı gerekli');
  return url;
}
async function siteHash(f, raw){
  let url=publicSite(raw);
  for(let n=0;n<4;n++){
    const r=await f(url,{redirect:'manual',headers:{'User-Agent':'Mozilla/5.0 SATURN-bulut','Accept':'text/html,application/xhtml+xml'}});
    if([301,302,303,307,308].includes(r.status)){
      const location=r.headers.get('location');if(!location)throw Error('Yönlendirme eksik');
      const next=publicSite(new URL(location,url));if(url.protocol==='https:'&&next.protocol!=='https:')throw Error('Güvensiz yönlendirme');
      url=next;continue;
    }
    if(!r.ok||!/^text\/html|^application\/xhtml\+xml/i.test(r.headers.get('content-type')||''))throw Error('HTML içeriği okunamadı');
    const reader=r.body?.getReader();if(!reader)throw Error('Site boş');
    let size=0,decoder=new TextDecoder(),t='';
    try{for(;;){const part=await reader.read();if(part.done)break;size+=part.value.byteLength;if(size>2000000)throw Error('Site içeriği çok büyük');t+=decoder.decode(part.value,{stream:true})}t+=decoder.decode();}
    finally{await reader.cancel().catch(()=>{});}
    t=t.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>|\s+/gi,' ').trim();
    if(!t)throw Error('Site metni boş');
    return createHash('sha256').update(t).digest('hex').slice(0,12);
  }
  throw Error('Çok fazla yönlendirme');
}

export async function runTasks({ f: request = fetch, pass, gist, topic, now = Date.now(), log = console.log, dry = false } = {}) {
  if(![pass,gist,topic].every(x=>typeof x==='string'&&x.trim())){
    const missing=Object.entries({SATURN_SYNC_PASS:pass,SATURN_GIST_ID:gist,SATURN_NTFY:topic})
      .filter(([,v])=>typeof v!=='string'||!v.trim()).map(([key])=>key);
    log('::error::Bulut görevleri çalışmadı. Eksik GitHub Actions ayarları — '+missing.join(', '));
    return {sent:[],skipped:'eksik yapılandırma'};
  }
  if(!/^[a-f0-9]{5,64}$/i.test(gist)||!/^[a-z0-9_-]{1,64}$/i.test(topic))throw Error('Yapılandırma geçersiz.');
  const f=(url,options={})=>request(url,{redirect:'error',...options,signal:AbortSignal.timeout(12000)});
  const res=await f('https://api.github.com/gists/'+gist,{headers:{Accept:'application/vnd.github+json',...(process.env.GH_TOKEN?{Authorization:'Bearer '+process.env.GH_TOKEN}:{})}});
  if(!res.ok)throw Error('Görev listesi okunamadı.');
  const file=(await res.json()).files?.['bulut-gorev.enc'];
  if(!file)throw Error('Şifreli görev dosyası eksik.');
  let raw=file.content;
  if(file.truncated){
    const url=new URL(file.raw_url);
    if(url.origin!=='https://gist.githubusercontent.com'||!url.pathname.toLowerCase().split('/').includes(gist.toLowerCase()))throw Error('Adres geçersiz.');
    const r=await f(url);if(!r.ok)throw Error('Görev listesi tamamlanamadı.');raw=await r.text();
  }
  const G=(await decryptPayload(raw.trim(),pass)).gorevler;
  if(!Array.isArray(G)||G.length>40||G.some(g=>!g||typeof g.id!=='string'||!/^[a-z0-9-]{1,64}$/i.test(g.id)||!TYPES.includes(g.tur)||!PERIODS.includes(g.zaman?.tip)||
     (g.zaman.tip==='surekli'?g.tur!=='site':!clock.test(g.zaman.saat||''))||
     (g.zaman.tip==='tek'&&!date(g.zaman.tarih))||
     (g.t!==undefined&&(!Number.isSafeInteger(g.t)||g.t<=0||g.t>now+60000))||
     (g.metin!==undefined&&(typeof g.metin!=='string'||g.metin.length>2000))))throw Error('Görev biçimi geçersiz.');
  if(new Set(G.map(g=>g.id)).size!==G.length)throw Error('Yinelenen görev kimliği');
  const history=G.length?await recentTags(f,topic):{tags:new Set(),latest:new Map()};
  const {tags,latest}=history,sent=[],preview=[];
  let failed=0,delayed=0,already=0,unchanged=0;
  for (const g of G) {
    const d = due(g, now); if (!d) continue;
    const k = `k_${g.id}_${d.stamp}`; if(tags.has(k)){already++;continue;}
    let title = 'SATÜRN', msg = '', extra = [];
    try {
      if (g.tur === 'hava') { title = '🌤 Hava'; msg = await weather(f,g.sehir,now); }
      else if (g.tur === 'kur') { title = '💱 Piyasa'; msg = await rates(f); }
      else if (g.tur === 'site') { const h=await siteHash(f,g.url),prev=latest.get(g.id);extra.push(`h_${g.id}_${h}`);if(prev&&!prev.tag)throw Error('Site geçmişi belirsiz');if(prev?.tag===extra[0]){unchanged++;continue}title='🔎 Site izleme';const domain=publicSite(g.url).hostname;msg=prev?`Sayfa değişti: ${domain}`:`İzleme başladı: ${domain}`; }
      else { title = '⏰ Hatırlatma'; msg = g.metin || 'Hatırlatma'; }
      if(d.delayed){
        const planned=new Date(d.at+TZ_OFF).toISOString().slice(0,16).replace('T',' ');
        title='Gecikmiş · '+title;msg=`Planlanan: ${planned} TSİ. Zamanında çalışmadı. ${msg}`;
        if(g.tur==='hatirlat')msg+=' Geciken görevi uygulamadan önce geçerliliğini kontrol et.';
      }
      if(dry){preview.push(g.id);continue;}
      const r=await f(NTFY+'/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({topic,title,message:msg,tags:[k,...extra,'cloud'],click:'https://beyhanerden64-rgb.github.io/jarvis/'})});
      if(!r.ok)throw Error();
      const receipt=await r.json();
      if(!receipt?.id||receipt.event!=='message'||receipt.topic!==topic||!Array.isArray(receipt.tags)||!receipt.tags.includes(k))throw Error();
      tags.add(k);if(d.delayed)delayed++;sent.push({id:g.id,title,msg});
    }catch{failed++;log('::error::Görev verisi veya bildirim kabulü doğrulanamadı.');}
  }
  log('Görev sayısı '+G.length+' · servis kabulü '+sent.length+' · gecikmiş '+delayed+' · tekrarı engellenen '+already+' · değişmeyen site '+unchanged+' · başarısız '+failed+' · cihaz teslimi ölçülmedi.');
  return {sent,preview,failed,delayed,already,unchanged,n:G.length};
}

import { pathToFileURL } from 'node:url';
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  runTasks({pass:process.env.SATURN_SYNC_PASS,gist:process.env.SATURN_GIST_ID,topic:process.env.SATURN_NTFY})
    .then(r=>{if(r.skipped||r.failed)process.exitCode=1;})
    .catch(()=>{console.error('::error::Bulut görevleri doğrulanamadı. Eşitlemeyi, dosyayı ve bildirim kanalını kontrol edin.');process.exitCode=1;});
}


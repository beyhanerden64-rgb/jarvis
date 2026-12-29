// 57.6.3 – katalogdaki her satır için sentetik giriş, yalnızca sınıflar ve sayıların kaydı.
//   karar (yerel KOMUT / yapay zekâya düştü) · çağrılan modül · dönen metin · ANA EKRANDA gerçekten görünen panel/balon · hata/izin/anahtar engeli.
// TAKLİT ortam: dış ağ KAPALI (yalnız sahte Gemini), onay pencereleri otomatik REDDEDİLİR, window.open/paylaş yalnız kaydedilir. Gerçek cihaz testi DEĞİLDİR.
// Kullanım: node bg/komut-haritasi.cjs [başla] [bitir] [çıktı.json]   (SATURN_URL, varsayılan http://localhost:8000/)
const { open } = require('./ortak.cjs'); const fs = require('fs');
const BAS = +process.argv[2] || 0, BIT = +process.argv[3] || 1e9, OUT = process.argv[4] || 'sonuc-'+BAS+'.json', PARTI = 40;
const GUVENLI_DEGIL = /\b(sil|sifirla|temizle|kaldir|gonder|ara\b|odeme|harca|satin|yayinla|paylas|acil|panik|kapat bilgisayar|yeniden baslat|guncelle|kur\b)/; // yine de çalışır: onaylar reddedilir, dış ağ kapalı
async function sayfa() {
  return open({ctxOpts:{acceptDownloads:false}, reply: () => 'Sohbet cevabı.', setup: async ctx => {
    await ctx.routeWebSocket(/.*/,()=>{}); await ctx.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin==='http://localhost:8000'||u.origin==='https://generativelanguage.googleapis.com')return r.fallback();return r.fulfill({status:503,body:'offline'});});
    await ctx.addInitScript(() => { window.__dis = []; const rec = (k, x) => window.__dis.push(k + ':' + String(x).slice(0, 80));
      const W0 = window.WebSocket; window.WebSocket = function (u, ...x) { if (/^wss?:\/\/(localhost|127\.0\.0\.1)/.test(String(u))) return new W0(u, ...x); rec('ws', String(u).replace(/\?.*/, '')); const f = new EventTarget(); f.readyState = 3; f.send = () => {}; f.close = () => {}; setTimeout(() => { try { f.onerror?.(new Event('error')); f.onclose?.({ code: 1006, reason: 'taklit: dış ağ kapalı' }); } catch {} }, 20); return f; }; Object.assign(window.WebSocket, { CONNECTING: 0, OPEN: 1, CLOSING: 2, CLOSED: 3 });
      window.open = (u) => { rec('open', u); return null; }; try { navigator.share = async d => rec('share', d?.url || d?.title || ''); } catch {}
      window.confirm = m => { rec('confirm', m); return false; }; window.alert = m => rec('alert', m); window.prompt = m => { rec('prompt', m); return null; };
      setTimeout(() => { try { window.confirmAction = async m => { rec('onay', m); return false; }; } catch {} }, 2000); });
  } });
}

(async()=>{
 for (const q of ['bakim testi','dayaniklilik testi','otonomi testi','cekirdek durumu','bilissel cekirdek raporu','hiper otonom raporu','7 dakika sayaç kurma']){
 const H=await sayfa();
 try{
 await H.wait(3500);
 const result=await H.p.evaluate(async q=>{
 const ids=new Set(opLog.map(x=>x.id));
 const events=[];
 const save=updateOp;
 updateOp=function(e,status,...rest){
  const out=save.call(this,e,status,...rest);
  if(e&&typeof e.tool==='string')events.push([e.tool,status]);
  return out;
 };
 const clean=v=>/^[a-zA-Z0-9_]{1,45}$/.test(v)?v:'other';
 const read=()=>opLog.filter(e=>!ids.has(e.id)).map(e=>[clean(e.tool),e.status]);
 const snaps=[];const n=performance.now();
 typedTurn(q,false).catch(()=>{});
 for(const ms of [1600,5000,14000]){
 await new Promise(ok=>setTimeout(ok,Math.max(0,ms-(performance.now()-n))));
 snaps.push(read().slice(-6));
 }
 updateOp=save;
 return [snaps,events.filter(e=>e[1]==='başarısız').slice(-6).map(e=>clean(e[0]))];
 },q);
 console.log('ISLEM63 '+JSON.stringify([q,result]));
 }finally{await H.b.close()}
 }
 process.exit(0);
})().catch(e=>{console.error(e.name);process.exit(1)});

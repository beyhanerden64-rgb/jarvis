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
 const h=await sayfa();
 try{
 await h.wait(3500);
 const out=await h.p.evaluate(async()=>{
   const check=()=>usageOps().filter(x=>x.status==='başarısız').map(x=>x.id);
   const before=new Set(check());
   const seen=new Set(opLog.map(x=>x.id));
   const probes=[];
   const original=updateOp;
   updateOp=function(e,status,...args){
    const val=original.call(this,e,status,...args);
    if(e.tool==='__tatbikat_ag'&&status==='başarısız')probes.push([opLog.includes(e),check().includes(e.id)]);
    return val;
   };
   try{
    typedTurn('bilissel cekirdek raporu',false).catch(()=>{});
    for(let i=0;i<90 && !probes.length;i++)await new Promise(r=>setTimeout(r,400));
    const failures=opLog.filter(x=>!seen.has(x.id)&&x.tool==='__tatbikat_ag'&&x.status==='başarısız');
    const e=logOp('web_ara',[],'başarısız','Failed to fetch');
    return {probes,visible:check().includes(e.id)&&!before.has(e.id),count:failures.length};
   }finally{updateOp=original}
 });
 console.log('OPCHECK',JSON.stringify(out));
 require('node:assert/strict')(out.visible && out.probes.length && out.probes.every(t=>t[0]&&!t[1]));
 }finally{await h.b.close()}
 process.exit(0);
})().catch(e=>{console.error(e.name,e.message.slice(0,100));process.exit(1)});

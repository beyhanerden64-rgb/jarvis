'use strict';
// Tarihsel "yalnız yükleniyor" kayıtlarını yeniden gözlemler. Ağ kapalı ve kullanıcı verisi yok.
const {open}=require('./ortak.cjs'),a=require('node:assert/strict');
const rows=require('../komut-kaydi.json').komutlar.filter(x=>x.durum==='yalniz_yukleniyor_goruldu');
const summary={};
async function probe(row,h){
 const p=h.p;
 const before=h.errs.length;
 const result=await p.evaluate(async phrase=>{
  const messages=()=>Array.from(document.querySelectorAll('#feed .msg.ai')).map(n=>(n.querySelector('span:not(.who)')||n).textContent.trim());
  const old=new Set(messages());
  let caught=false,done=false;
  Promise.resolve().then(()=>typedTurn(phrase,false)).then(()=>done=true,()=>caught=true);
  await new Promise(r=>setTimeout(r,2700));
  const news=messages().filter(t=>!old.has(t));
  if(caught)return 'istisna';
  if(!news.length)return 'yanitYok';
  const last=news.at(-1);
  if(/(?:…|\.{3})\s*$/.test(last))return 'bekliyor';
  if(/deneme sağlayıcısı|taklit yanıt/i.test(last))return 'taklit';
  if(/erişilemedi|eksik|bağlan|bulunamadı|hata|gerek|kapalı|yok|izin|başarısız|ulaşılam|olmadı|alınamadı|çevrimdışı/iu.test(last))return 'engel';
  return done?'metinDöndü':'işlemSürüyor';
 },row.ph);
 return h.errs.length!==before?'sayfaHatası':result;
}
(async()=>{
 a.equal(rows.length,75);
 for(let i=0;i<rows.length;i+=5){
  const h=await open({reply:()=> 'Taklit yanıt',extra:{'set.speakOn':'0','set.autoListen':'0','set.continuous':false,'set.dryRun':'1'},ctxOpts:{serviceWorkers:'block'},setup:async ctx=>{
   await ctx.routeWebSocket(/.*/,()=>{});
   await ctx.route('**/*',r=>/^http:\/\/localhost:8000\/|^https:\/\/generativelanguage\.googleapis\.com\//.test(r.request().url())?r.fallback():r.abort());
   await ctx.addInitScript(()=>{window.open=()=>null;window.confirm=()=>false;window.prompt=()=>null;window.alert=()=>{}});
  }});
  try{
   for(const row of rows.slice(i,i+5)){
    await h.p.evaluate(()=>{window.confirmAction=async()=>false});
    const s=await probe(row,h);
    console.log('OBS',rows.indexOf(row)+1,row.mod,s);
    summary[s]=(summary[s]||0)+1;
    await h.p.evaluate(()=>window.SaturnCore.stop());
   }
  }finally{await h.b.close()}
 }
 console.log('SUMMARY75',JSON.stringify(summary));
 a.equal(Object.values(summary).reduce((x,y)=>x+y,0),75);
 a.ok(!summary.istisna&&!summary.sayfaHatası);
})().catch(e=>{console.error('FAIL',e.message.slice(0,150));process.exit(1)});

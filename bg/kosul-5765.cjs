'use strict';
// İki tarayıcı, iki komut yolu. Yalnız deneme profili ve yapay saat.
// Kullanıcı dosyaları, cihaz izinleri ve gerçek yardımcıya erişim yok.
const assert=require('node:assert/strict'),{open,BR}=require('./ortak.cjs');
async function check(){
 const H=await open({extra:{'set.autoListen':'0','set.speakOn':'0','teklif.kapali':true},setup:async c=>{
   await c.route(/^https?:\/\/(?!localhost:8000\/)/,r=>r.abort());
   await c.routeWebSocket(/.*/,()=>{});
 }});
 try{
  const results=await H.p.evaluate(async()=>{
   const list=[],Old=Date,oldPC=pcLocal,oldTools=window.jarvisRunTools,oldConfirm=confirmAction;
   const run=(q,voice)=>{const a=voice?jarvisMerkez.canli(q):jarvisYerelCoz(q).local;return String(a?.text||a)};
   try{
    for(const voice of [false,true]){
     for(const hh of [12,20]){
      const t=Old.parse('2026-12-29T'+hh+':00:00+03:00');
      window.Date=class extends Old {constructor(...args){super(...(args.length?args:[t]))}static now(){return t}};
      items.splice(0);store.set('jobs',[]);
      const a=run('akşama ekmek almayı unutturma',voice);
      const due=items.map(x=>[x.due,x.text]);
      list.push({voice,hh,a,due,ok:hh===12?due.length===1&&due[0][0]==='2026-12-29T19:00'&&/ekmek/.test(due[0][1]):!due.length&&/O saat geçti/.test(a)});
      window.Date=Old;
     }
     for(const [online,allow] of [[false,false],[true,false],[true,true]]){
      let prompts=0;const calls=[];
      pcLocal=online?{version:'test'}:null;
      confirmAction=async()=>{prompts++;return allow};
      window.jarvisRunTools=async c=>{calls.push(...c);return {text:'Deneme'}};
      const a=run('indirilenler klasörünü aç',voice);
      await new Promise(r=>setTimeout(r,180));
      const ok=online?/İndirilenler klasörü için onay bekleniyor/.test(a)&&prompts===1&&(allow?calls.length===1&&calls[0]==='pc|klasor_listele|~/Downloads':!calls.length):/yardımcısı bağlı değil.*İndirilenler klasörü okunmadı/.test(a)&&!calls.length&&!prompts;
      list.push({voice,online,allow,a,calls,prompts,ok});
     }
    }
   }finally{window.Date=Old;pcLocal=oldPC;window.jarvisRunTools=oldTools;confirmAction=oldConfirm}
   return list;
  });
  results.forEach(x=>console.log('CASE',BR,JSON.stringify(x)));
  assert.equal(results.length,10);assert.ok(results.every(x=>x.ok));assert.deepEqual(H.errs,[]);
  console.log('PASS',BR,'10/10');
 }finally{await H.b.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1});

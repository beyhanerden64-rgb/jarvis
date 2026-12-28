'use strict';
// Gerçek tarayıcı ve DOM. Sahte oturum. Dış API, mikrofon, e-posta veya eşleşmiş cihaz kullanılmaz.
const {open,BR}=require('./ortak.cjs');
const assert=require('node:assert/strict');
async function main(){
 const h=await open({extra:{'set.speakOn':'0','set.autoListen':'0'},setup:async ctx=>{
   await ctx.routeWebSocket(/.*/,()=>{});
   await ctx.route(/^https?:\/\/(?!localhost:8000\/|127\.0\.0\.1:18571\/)/,r=>r.abort());
 }});
 const p=h.p;
 const ok=(label,v)=>{assert.ok(v,label);console.log('PASS Pusula '+BR+' · '+label)};
 try{
  await p.waitForFunction(()=>window.SaturnCore&&window.jarvisMerkez,null,{timeout:15000});
  ok('22 araç kaydı',await p.evaluate(()=>SaturnCore.roles.length===22));
  await p.evaluate(()=>openDrawer('system'));
  const panel=p.locator('#corePanel');
  try{await panel.locator('summary').first().click({timeout:6000})}
  catch(e){
    const state=await panel.evaluate(el=>{
      const q=el.querySelector('summary'),r=q.getBoundingClientRect();
      return {x:r.x,y:r.y,w:r.width,h:r.height,hidden:document.hidden,ancestors:[el,el.parentElement,el.parentElement.parentElement].map(a=>[a.id,getComputedStyle(a).display]),elements:document.elementsFromPoint(r.x+5,r.y+6).slice(0,5).map(a=>a.id||a.tagName)}
    });
    console.log('LAYOUT',JSON.stringify(state));throw e;
  }
  ok('sistem denetimi açıldı',await p.locator('#coreRun').isVisible());
  await p.locator('#coreRun').click({timeout:6000});
  await p.waitForFunction(()=>!document.getElementById('coreRun').disabled,null,{timeout:16000});
  const output=await p.locator('#coreResult').innerText();
  ok('beş denetim döndü', ['Sistem sağlığı','Tarayıcı','Hata analizi','İzin denetimi','Ses girişi'].every(s=>output.includes(s)));
  ok('panel genişliği',await panel.evaluate(x=>x.scrollWidth<=x.clientWidth+2));
  const result=await p.evaluate(async()=>{
    const ctx={}; const words=['Bugün dışarı çıkılır mı?','Yarın Cizre’de yağış var mı?','Satürn, Şırnak’ta bugün hava nasıl?'];
    ctx.locations=words.map(t=>SaturnCore.intent(t)?.city).join(',');
    ctx.privacy=false;
    try{await SaturnCore.run('research',{q:'hasta 11111111111'})}catch{ctx.privacy=true}
    ctx.local=/Yüklenen bileşen/.test(jarvisYerelCoz('Sistem sağlığı raporu').local||'');
    ctx.voice=/Yüklenen bileşen/.test(jarvisMerkez.canli('Sistem sağlığı raporu')||'');
    const a=SaturnCore.run('orchestrator');SaturnCore.stop();
    try{await a;ctx.cancel=false}catch(e){ctx.cancel=e.name==='AbortError'}
    ctx.bounded=store.get('core.log',[]).length<=80;
    return ctx
  });
  ok('şehir ayrımı',result.locations==='Cizre,Cizre,Şırnak');
  for(const k of ['privacy','local','voice','cancel','bounded'])ok(k,result[k]);
  await p.locator('#coreLite').check({timeout:6000});
  ok('hareket azaltma',await p.evaluate(()=>document.documentElement.classList.contains('saturn-lite')));
  await p.reload();await p.waitForFunction(()=>window.SaturnCore,null,{timeout:15000});
  ok('yeniden açılışta tercih',await p.evaluate(()=>document.getElementById('coreLite').checked));
  ok('tarayıcı hatası yok',!h.errs.length);
 }catch(e){console.error('Pusula hataları',h.errs.slice(0,4));throw e}
 finally{await h.b.close()}
}
main().catch(e=>{console.error('FAIL Pusula',e.stack);process.exitCode=1});

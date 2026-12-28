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
  await p.evaluate(()=>{
    window.__frames=[];window.__draw=0;
    const g=document.getElementById('orb').getContext('2d');
    const fill=g.fillRect.bind(g);
    g.fillRect=(...a)=>{if(a[0]===0&&a[1]===0&&a[2]>100&&a[3]>100)window.__draw++;return fill(...a)};
  });
  await p.waitForFunction(()=>window.__draw>0,null,{timeout:6000});
  await p.evaluate(()=>{
    window.__draw=0;
    const sample=t=>{
      const a=document.querySelector('#corePanel summary'),b=a.getBoundingClientRect();
      const pane=document.querySelector('#p-system'),drawer=document.querySelector('#drawer');
      window.__frames.push([Math.round(t),Math.round(b.x),Math.round(b.y),Math.round(b.width),pane.hidden,drawer.className,document.visibilityState]);
      if(window.__frames.length<240)requestAnimationFrame(sample);
    };
    openDrawer('system');sample(performance.now());
  });
  const panel=p.locator('#corePanel');
  try{await panel.locator('summary').first().click({timeout:6000})}
  finally{console.log('POSITION',JSON.stringify(await p.evaluate(()=>({n:__frames.length,draw:__draw,first:__frames.slice(0,2),last:__frames.slice(-3),tab:document.querySelector('.tabs button[aria-selected=true]')?.dataset.p}))))}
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
  console.log('DRAW',await p.evaluate(()=>__draw));
  if(await p.evaluate(()=>innerWidth<=420)){
    ok('arka plan çizimi panel açıkken durdu',await p.evaluate(()=>__draw===0));
    await p.locator('#drawerClose').click({timeout:6000});
    await p.waitForFunction(()=>window.__draw>0,null,{timeout:6000});
    ok('panel kapanınca çizim yeniden başladı',await p.evaluate(()=>!document.querySelector('#drawer.open')));
  }
  await p.reload();await p.waitForFunction(()=>window.SaturnCore,null,{timeout:15000});
  ok('yeniden açılışta tercih',await p.evaluate(()=>document.getElementById('coreLite').checked));
  ok('tarayıcı hatası yok',!h.errs.length);
 }catch(e){console.error('Pusula hataları',h.errs.slice(0,4));throw e}
 finally{await h.b.close()}
}
main().catch(e=>{console.error('FAIL Pusula',e.stack);process.exitCode=1});

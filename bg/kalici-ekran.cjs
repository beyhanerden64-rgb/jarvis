// 57.1.0. Her iş yeni bir tarayıcı oturumu. Bu kayıt tek bir 24/72 saatlik oturum iddiası değildir.
'use strict';
const {open,BR}=require('./ortak.cjs'),assert=require('node:assert/strict');
const segment=Number(process.env.PHASE);
assert(Number.isInteger(segment)&&segment>=1&&segment<=18);
assert(['chromium','webkit'].includes(BR));
const quick=process.argv.includes('--smoke'),minutes=quick?1:240,mode=BR==='webkit'?24:72;
const sleep=n=>new Promise(done=>setTimeout(done,n));
async function main(){
  const h=await open({args:['--enable-precise-memory-info'],extra:{'set.speakOn':'0','set.autoListen':'0','set.continuous':false},ctxOpts:{serviceWorkers:'block'},setup:async ctx=>{
    await ctx.routeWebSocket(/.*/,()=>{});
    await ctx.route(/^https?:\/\/(?!localhost:8000\/)/,r=>r.abort());
  }});
  try{
    const p=h.p;
    await p.waitForFunction(()=>window.SaturnCore&&window.jarvisMerkez,null,{timeout:20000});
    const stamp=await p.evaluate(()=>performance.timeOrigin);
    const start=performance.now(),wall=Date.now();
    let prev=start,peak=0,maxGap=0,maxNodes=0;
    console.log('BEGIN',BR,mode,segment,new Date(wall).toISOString());
    for(let i=0;i<=minutes;i++){
      const target=start+60000*i;
      while(performance.now()<target)await sleep(Math.ceil(target-performance.now()));
      const t=performance.now(),gap=t-prev;prev=t;
      assert(gap<105000,'Örnek aralığı aşıldı');
      assert(Math.abs(Date.now()-wall-(t-start))<30000,'Saat değişti');
      const row=await p.evaluate(async i=>{
        if(APP_V!=='57.1.0')throw Error('Sürüm değişti');
        if(SaturnCore.roles.length!==22)throw Error('Araç kaybı');
        if(SaturnCore.intent('Yarın Cizre’de yağış var mı?')?.city!=='Cizre')throw Error('Komut hatası');
        if(!SaturnCore.silentOnly('Bana sesli yanıt verme.'))throw Error('Ses tercihi');
        if(SaturnCore.route('Raporu paylaşma. Paylaşmam istendi mi? EVET veya HAYIR.')!=='HAYIR')throw Error('İptal kontrolü');
        if(i%15===0){
          if(SaturnCore.intent('Yerel hafızada ara bilgisayar')?.id!=='memory')throw Error('Arama yönlendirmesi');
          if(document.querySelectorAll('#kontrolKomutlar option').length>0)throw Error('Gereksiz liste');
          const proof=await jarvisBelge.selfTest();
          if(proof.n!==5||proof.ok!==5)throw Error('Dosya deposu hatası');
        }
        if(i%5===0){
          const req=SaturnCore.run('orchestrator');SaturnCore.stop();
          try{await req;throw Error('İptal edilmedi')}catch(e){if(e.name!=='AbortError')throw e}
        }
        const text=await SaturnCore.diagnose();
        if(!text.includes('Yüklenen bileşen 9/9')||!text.includes('Okunamayan kayıt grubu 0')||!text.includes('Ses girişi'))throw Error('Sistem tanısı eksik');
        if(store.get('core.resume',null))throw Error('Tanı sonlanmadı');
        return {t:performance.timeOrigin,n:document.querySelectorAll('*').length,mem:performance.memory?.usedJSHeapSize||null,log:store.get('core.log',[]).length};
      },i);
      assert(performance.now()-t<105000,'Yanıt süresi aşıldı');assert.equal(row.t,stamp,'Sayfa yeniden açıldı');assert(row.log>0&&row.log<=80);assert.equal(h.errs.length,0,'Tarayıcı hatası');
      peak=Math.max(peak,row.mem||0);maxGap=Math.max(maxGap,gap);maxNodes=Math.max(maxNodes,row.n);
      console.log('SAMPLE',JSON.stringify({segment,BR,mode,i,ms:Math.round(t-start),gap:Math.round(gap),cost:Math.round(performance.now()-t),...row}));
    }
    assert(performance.now()-start>=minutes*60000);
    console.log(quick?'PASS SMOKE':'PASS BLOCK',JSON.stringify({BR,mode,segment,minutes,samples:minutes+1,peak:peak||null,maxNodes,maxGap}));
  }finally{await h.b.close()}
}
main().catch(e=>{console.error('FAIL BLOCK',BR,segment,e);process.exit(1)});

'use strict';
const {open}=require('./ortak.cjs'),assert=require('node:assert/strict');
const permitted=new Set(['tr.wikipedia.org','en.wikipedia.org','images-api.nasa.gov','api.crossref.org','www.ebi.ac.uk']);
(async()=>{
 const h=await open({extra:{'set.autoListen':'0','set.speakOn':'0'},ctxOpts:{serviceWorkers:'block'},setup:async ctx=>{
   await ctx.routeWebSocket(/.*/,()=>{});
   await ctx.route(/^https?:\/\/(?!localhost:8000\/)/,r=>{
     const u=new URL(r.request().url());
     if(u.protocol==='https:'&&permitted.has(u.hostname)&&r.request().method()==='GET'&&/Mars/i.test(u.search))return r.continue();
     return r.abort()
   });
 }});
 try{
  const p=h.p;
  const m=await p.evaluate(async()=>{
    const t=performance.now(),dur=[];
    for(let i=0;i<200;i++){
     let s=performance.now();
     if(!(await SaturnCore.diagnose()).includes('Yüklenen bileşen'))throw Error('Denetim eksik');
     dur.push(performance.now()-s)
    }
    return {runs:dur.length,p95:Math.round(dur.sort((a,b)=>a-b)[189]),ms:Math.round(performance.now()-t),count:store.get('core.log',[]).length,finished:!store.get('core.resume',null)}
  });
  assert(m.count===80&&m.finished&&m.runs===200);console.log('PASS LIVE tekrarlı denetim',JSON.stringify(m));
  p.on('response',r=>{const u=new URL(r.url());if(permitted.has(u.hostname))console.log(u.hostname,r.status())});
  const read=await p.evaluate(async()=>{
    const out=await SaturnCore.run('research',{q:'Mars'});
    const hosts=[...new Set(out.split('\n').filter(x=>x.startsWith('https://')).map(x=>new URL(x).hostname))];
    return {hosts,success:out.startsWith('En az iki metin parçası okundu.'),len:out.length};
  });
  console.log('Kaynak ölçümü',JSON.stringify(read));assert(read.success&&read.hosts.length>=2);
  assert.equal(h.errs.length,0);console.log('PASS LIVE Chromium çoklu kaynak okuması');
 }finally{await h.b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

'use strict';
const {open,BR}=require('./ortak.cjs'),assert=require('node:assert/strict');
const allowed=u=>u.startsWith('https://www.ebi.ac.uk/europepmc/webservices/rest/search?')||u.startsWith('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/');
(async()=>{
 const status={},h=await open({extra:{'set.speakOn':'0','set.autoListen':'0','set.continuous':false},ctxOpts:{serviceWorkers:'block'},setup:async (ctx,p)=>{
  await ctx.routeWebSocket(/.*/,()=>{});
  await ctx.route(/^https?:\/\/(?!localhost:8000\/)/,r=>allowed(r.request().url())&&r.request().method()==='GET'?r.continue():r.abort());
  p.on('response',r=>{if(allowed(r.url())){const k=new URL(r.url()).hostname+' '+r.status();status[k]=(status[k]||0)+1}});
 }});
 try{
  const r=await h.p.evaluate(async()=>{
   const k=window.jarvisKesif;
   const live=await k.scienceTest(true);
   return {ok:live.ok,n:live.n,failed:live.R.filter(x=>!x.ok).map(x=>[x.no,x.ad,String(x.k).slice(0,100)])};
  });
  console.log('SCIENCE',BR,JSON.stringify({r,status}));
  assert.equal(r.ok,10);assert.equal(r.n,10);
  assert(Object.keys(status).some(k=>k.endsWith(' 200')));
 }finally{await h.b.close()}
})().catch(e=>{console.error(e);process.exit(1)});

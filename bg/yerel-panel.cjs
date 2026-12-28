'use strict';
const {open,BR}=require('./ortak.cjs'),assert=require('node:assert/strict');
(async()=>{
 const h=await open({extra:{'set.speakOn':'0','set.autoListen':'0','set.continuous':false},ctxOpts:{serviceWorkers:'block'},setup:async ctx=>{
  await ctx.routeWebSocket(/.*/,()=>{});
  await ctx.route(/^https?:\/\/(?!localhost:8000\/)/,r=>r.abort());
 }});
 try{
  const p=h.p;
  const values=await p.evaluate(async()=>{
   const el=id=>document.getElementById('core'+id),choose=v=>{el('Role').value=v;el('Role').dispatchEvent(new Event('change'))};
   choose('local');
   const show=el('Query').placeholder.includes('Plan');
   choose('memory');
   const hidden=el('Query').placeholder.includes('Yerel');
   items.push({kind:'note',text:'Dizüstü bağlantı kesintisi',created:Date.now()});
   archive.push({q:'Bilgisayar gizli',t:Date.now(),private:true});
   el('Query').value='Yerel hafızada ara pc';await el('Run').onclick();
   const search=el('Result').textContent;
   el('Query').value='Yerel bağlantılar bilgisayar';await el('Run').onclick();
   const graph=el('Result').textContent;
   el('Memory').checked=false;el('Memory').onchange();
   const cleared=!el('Query').value&&!el('Result').textContent;
   return {show,hidden,search,graph,cleared,count:SaturnCore.roles.length};
  });
  console.log('PANEL',BR,JSON.stringify(values));
  assert(values.show&&values.hidden&&values.cleared&&values.count===22);
  assert.match(values.search,/Dizüstü/);assert.doesNotMatch(values.search,/gizli/);assert.match(values.graph,/kesinti/);
  assert.deepEqual(h.errs,[]);
 }finally{await h.b.close()}
})().catch(e=>{console.error(e);process.exit(1)});

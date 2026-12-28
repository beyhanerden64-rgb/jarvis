'use strict';
const {open,BR}=require('./ortak.cjs'),assert=require('node:assert/strict');
async function main(){
  const h=await open({extra:{'set.speakOn':'0','set.autoListen':'0','set.continuous':false},ctxOpts:{serviceWorkers:'block'},setup:async ctx=>{
    await ctx.routeWebSocket(/.*/,()=>{});
    await ctx.route(/^https?:\/\/(?!localhost:8000\/)/,r=>r.abort());
  }});
  try{
    const p=h.p;
    await p.waitForFunction(()=>window.jarvisUstun&&window.jarvisTarama&&window.SaturnCore);
    const rows=await p.evaluate(async()=>{
      const tar=window.jarvisTarama,orig=tar.PACKS,rows=[],count=()=>document.querySelectorAll('*').length;
      const largest=()=>Array.from(document.querySelectorAll('[id]'),x=>[x.id,x.querySelectorAll('*').length]).filter(x=>x[1]>100).sort((a,b)=>b[1]-a[1]).slice(0,12);
      await SaturnCore.diagnose();
      try{
        for(let i=1;i<=2;i++){
          const growth=[],before=count(),start=largest();
          tar.PACKS=orig.map(([name,fn])=>[name,async()=>{
            const initial=count();
            try{return await fn()}finally{const delta=count()-initial;if(Math.abs(delta)>25)growth.push([name,delta])}
          }]);
          const report=await jarvisUstun.baseline(true,true);
          await new Promise(r=>setTimeout(r,3000));
          rows.push({i,before,after:count(),start,end:largest(),growth,ran:Object.keys(report.p).length,partial:Object.entries(report.p).filter(([,x])=>x.ok!==x.n).slice(0,12)});
        }
      }finally{tar.PACKS=orig}
      return rows;
    });
    for(const r of rows)console.log('MEASURE',BR,JSON.stringify(r));
    console.log('PAGE ERRORS',h.errs.length);
    assert(rows.every(x=>x.ran>0));assert.equal(h.errs.length,0);
    assert(rows[1].after-rows[1].before<250,'İkinci taramada büyüme sürüyor');
  }finally{await h.b.close()}
}
main().catch(e=>{console.error(e);process.exit(1)});

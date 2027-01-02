'use strict';
// Yalnız bellekteki yapay zamanlar. Gerçek cihaz süresi olarak kaydedilmez.
const a=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/../desk.js','utf8');
const make=vm.runInNewContext(src.slice(src.indexOf('function continuity()'),src.indexOf('const duration=continuity()'))+';continuity');
const wall=Date.UTC(2026,1,1),steps=8640;
function series(step=30000,offset=()=>0,n=steps){
 const c=make();
 for(let i=0;i<=n;i++)c.sample(i*step,wall+i*step+offset(i),true);
 return c;
}
const end=steps*30000,read=(c,t=end,shift=0)=>c.evidence(t,wall+t+shift);
const ok=read(series());
a.equal(ok.reached72h,true);a.equal(ok.seconds,259200);a.equal(ok.rows.length,8641);a.match(ok.release,/^[a-f0-9]{64}$/);
if(process.argv[2]==='--test-json'){process.stdout.write(JSON.stringify({version:'58.0.18',...ok}));process.exitCode=0}
else{
 a.equal(read(series(30000,()=>0,steps-1),end-30000).reached72h,false);
 a.equal(read(series(60000,()=>0,4320)).reached72h,true);
 a.equal(read(series(90000,()=>0,2880)).reached72h,false);
 for(const sign of [-1,1]){
   const off=i=>sign*2000*Math.min(i,3);
   const early=read(series(30000,off,steps+2),end+60000,sign*6000);
   a.equal(early.reached72h,false);a.equal(early.gapsBeforeSegment,1);
   const e=read(series(30000,off,steps+3),end+90000,sign*6000);
   a.equal(e.reached72h,true);a.equal(e.gapsBeforeSegment,1);a.equal(e.seconds,259200);
 }
 const c=series();a.equal(read(c,end+90001).current,false);
 c.sample(end+30000,wall+end+30000,false);a.equal(read(c,end+30000).reached72h,false);
 c.sample(end+60000,wall+end+60000,true);a.equal(read(c,end+60000).seconds,0);
 const jump=series();jump.sample(end+90001,wall+end+90001,true);
 a.equal(read(jump,end+90001).gapsBeforeSegment,1);
 const edge=series(10000,()=>0,32500),ev=read(edge,325000000);
 a.equal(ev.rows.length,28000);a.equal(ev.reached72h,true);
 const near=make();near.sample(0,wall,true);near.sample(9000,wall+9000,true);near.sample(99000,wall+99000,true);
 a.equal(read(near,99000).gapsBeforeSegment,1);
 console.log('SEKME tam, eksik, seyrek, saat ileri/geri, görünürlük, kesinti ve tampon sınırı geçti. Yalnız yapay süre.');
}

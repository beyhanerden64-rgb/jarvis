'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),a=require('node:assert/strict');
function part(name,start,end){
 const src=fs.readFileSync(path.join(__dirname,'..',name),'utf8'),i=src.indexOf(start),j=src.indexOf(end,i+1);
 a(i>=0&&j>i);return src.slice(i,j);
}
(async()=>{
 const health=vm.runInNewContext(part('sentinel.js','  function healthSnapshot','  const _rt')+'healthSnapshot');
 const agents=[{id:'a'},{id:'b'}],states={a:{durum:'ok',son:100},b:{durum:'atla',son:300}};
 let r=health(agents,states,null,500);
 a.equal(r.eksik,1);a.equal(r.dogrulanan,1);a.equal(r.pc,false);a.match(r.ozet,/PC doğrulanmadı/);
 const pc={ajan:3,sorun:1,ajanlar:[{son:1,durum:'ok'},{son:0,durum:'bekliyor'},{son:1,durum:'sorun'}]};
 r=health(agents,states,pc,500);
 a.equal(r.ajan,5);a.equal(r.dogrulanan,2);a.equal(r.eksik,2);a.equal(r.sorun,1);
 a.equal(health(agents,states,pc,90000).eksik,3);
 console.log('PASS eksik görev, eski örnek, çevrimdışı PC ve açık sorun ayrı');
 const duration=vm.runInNewContext(part('desk.js','  function continuity()', '  const duration=continuity();')+'continuity()');
 for(let i=0;i<=8640;i++)duration.sample(i*30000,6000+i*30000,true);
 const full=duration.evidence(259200000,259206000);
 a.equal(full.reached72h,true);a.equal(full.rows.length,8641);
 a.equal(duration.evidence(260000000,260006000).rows.length,0);
 duration.stop();duration.sample(1,3,true);
 a.equal(duration.evidence(1,3).reached72h,false);a.equal(duration.evidence(1,3).rows.length,1);
 for(let i=1;i<=8640;i++)duration.sample(i*30000,3+i*30002,true);
 a.equal(duration.evidence(259200000,3+8640*30002).reached72h,false);
 console.log('PASS görünür süre, kesinti, eski ölçüm ve birikimli saat sapması');
 const env={window:{},navigator:{onLine:true},getKey:()=>true,opt:()=>'',store:{get:(_,v)=>v},DAY:86400000,docs:()=>[],emb:{},logOp:()=>{}};
 const doctor=vm.runInNewContext(part('ultra.js','  async function doctor()','  async function showDoctor()')+'doctor',env);
 const d=await doctor();
 for(const label of ['Mikrofon izni','Öz-test','Depolama','Yapay zekâ modelleri','Bilgisayar yardımcısı','Nöbetçiler'])a.ok(d.pending.some(x=>x.k===label),label);
 a.ok(!d.text.includes('her şey yolunda'));
 env.window.jarvisNobet={...r,at:Date.now()};
 env.navigator.permissions={query:async()=>({state:'denied'})};
 const next=await doctor();a.ok(next.bad.some(x=>x.k==='Mikrofon izni'));a.ok(next.bad.some(x=>x.k==='Nöbetçiler'));
 console.log('PASS teşhis erişilemeyen kanıtı başarılı göstermiyor');
})().catch(e=>{console.error('FAIL',e);process.exitCode=1});

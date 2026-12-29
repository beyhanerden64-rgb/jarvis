const fs=require('node:fs'),vm=require('node:vm'),a=require('node:assert/strict');
const src=fs.readFileSync(require('node:path').join(__dirname,'../kurtarma.js'),'utf8');
function simulate(bad=[]){
 let now=9000,n=0,timers=[],history=[],counts={typed:0,think:0,cmd:0,stop:0};
 const win={__base:{localCommand(){counts.cmd++;return 'temel'},async think(){counts.think++;return 'yanıt'},async typedTurn(){counts.typed++;return 'döndü'}}};
 const ctx={window:win,location:{search:''},URLSearchParams,navigator:{userAgent:'Test'},document:{hidden:true,querySelectorAll:()=>Array(n),querySelector:()=>null,addEventListener(){}},Date:class extends Date{static now(){return now}},addEventListener(){},localCommand(){throw Error('yerel')},think:async()=>{throw Error('Cannot read property')},typedTurn:async()=>{throw Error('kapalı')},store:{get:(k,d)=>{if(k!=="kurtar.hatalar")return d;if(bad instanceof Error)throw bad;return bad},set:(k,v)=>{history.push(v)}},setTimeout:(f,t)=>{timers.push({f,t});return timers.length},clearTimeout:i=>{timers[i-1]=null},setInterval:(f,t)=>timers.push({f,t}),stopAll(){counts.stop++}};
 vm.runInNewContext(src,ctx);
 return {ctx,counts,history,api:win.jarvisKurtarma,advance:dt=>now+=dt,visible:()=>n++,call:ms=>timers.find(o=>o?.t===ms).f()};
}
(async()=>{
 for(const n of [0,15,25]){
  const x=simulate();
  for(let i=0;i<n;i++)x.api.rec('kayıt '+i);
  const snapshot=()=>JSON.stringify([x.history,x.api.errs,x.api.stat,x.api.errorReport()]);
  const prev=snapshot(),old=x.api.inner.lc;
  const running=x.api.selfTest();
  await new Promise(r=>setImmediate(r));x.call(400);
  const report=await running;
  a.equal(report.ok,report.n,report.text);a.equal(x.api.inner.lc,old);
  a.equal(snapshot(),prev,'Öz sınama geçmişe yazdı');
  console.log('PASS',n,'kayıt, öz sınama',report.ok,report.n,'günlük ve sayaç korunuyor');
 }
})().catch(e=>{console.error(e);process.exitCode=1});

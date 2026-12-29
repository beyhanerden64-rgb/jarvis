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
 const rows=JSON.parse(fs.readFileSync(require('node:path').join(__dirname,'../komut-kaydi.json'),'utf8')).komutlar;
 const x=simulate(),{api,ctx,counts}=x;let started=0,done=null,tries=0;
 api.inner.tt=()=>{started++; return new Promise(resolve=>done=resolve)};
 ctx.bubble=()=>{};
 for(const {ph} of rows)for(const voice of [false,true]){
   const current=ctx.typedTurn(ph,voice);tries++;
   x.call(9000);done();await current;
   a.equal(started,tries);a.equal(counts.typed,0);
 }
 a.equal(tries,5400);a.equal(api.stat.takilma,tries);
 a.ok(x.history.every(batch=>batch.every(line=>line.m==='komut 9 sn yanıtsız kaldı')));
 console.log('PASS',tries,'yapay gecikme, tekrar',counts.typed,'yazılı ve sesli bayrak. Komut etkileri ve gerçek ses sınanmadı.');
})().catch(e=>{console.error(e);process.exitCode=1})

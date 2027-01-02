'use strict';
/* Yürütme motoru kaynak izolasyonu: dış cihaz/izin/servis kullanılmaz. */
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),{test}=require('node:test');
const path=require('node:path');const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const pro=read('pro.js'),ultra=read('ultra.js');
function segment(src,a,b){const i=src.indexOf(a),j=src.indexOf(b,i);assert(i>=0&&j>i);return src.slice(i,j);}
function scheduler(){
 let now=Date.parse('2027-01-01T12:00:00+03:00'),dispatch=0,release,logs=[],saved=[],locked=false;
 class Clock extends Date{static now(){return now;}}
 const window={};const ctx=vm.createContext({window,Date:Clock,store:{get:()=>[],set:(k,v)=>{saved=structuredClone(v);}},renderJobs(){},uid:()=>String(Math.random()),logOp:(tool,args,status,result)=>{const o={status,result};logs.push(o);return o;},updateOp:(o,status,result)=>Object.assign(o,{status,result}),opt:()=>0,setting:()=>0,quiet:()=>false,document:{hidden:false,querySelector:()=>null,getElementById:()=>({hidden:!locked})},answering:false,phase:'idle',sleep:()=>Promise.resolve(),typedTurn:()=>{dispatch++;return new Promise(r=>release=r);},note(){},bubble(){},beep(){},setTimeout(){},dateTR:t=>String(t)});
 vm.runInContext(segment(pro,'  const MIN =','  setInterval(jobTick')+'; globalThis.api={parseJob,nextRun,addJob,jobTick,jobs:()=>jobs,remove:()=>{jobs=[]}};',ctx);
 return {api:ctx.api,logs,dispatch:()=>dispatch,release:v=>release(v),advance:ms=>now+=ms,now:()=>now,lock:v=>locked=v,saved:()=>saved};
}
test('weekday commands skip weekend in TSİ, invalid hour/minute rejected',()=>{
 const h=scheduler();for(const s of ['hafta içi 11:00 raporu hazırla','her hafta içi 11:00 raporu hazırla']){const j=h.api.parseJob(s);assert.equal(j.kind,'weekdays');assert.equal(j.hm,'11:00');assert.equal(h.api.nextRun(j),Date.parse('2027-01-04T11:00:00+03:00'));}
 for(const s of ['hafta içi 25:00 raporu hazırla','her gün 11:76 raporu hazırla','her pazartesi 24:00 raporu hazırla'])assert.equal(h.api.parseJob(s),null);
});
test('deferred execution is not a success and overlapping tick never redispatches',async()=>{
 const h=scheduler(),j=h.api.addJob({kind:'once',at:h.now(),cmd:'sentetik raporu hazırla'});const tick=h.api.jobTick();await Promise.resolve();await Promise.resolve();assert.equal(h.dispatch(),1);assert.equal(h.logs.at(-1).status,'beklemede');assert.equal(h.api.jobs().length,1);await h.api.jobTick();assert.equal(h.dispatch(),1);h.release('yanıt');await tick;assert.equal(h.logs.at(-1).status,'beklemede');assert.match(h.logs.at(-1).result,/doğrulanmadı/);assert.equal(h.api.jobs().length,0);assert.equal(h.saved().length,0);
});
test('locked browser cannot dispatch; cancelled waiting job not restored',async()=>{
 const h=scheduler();h.api.addJob({kind:'once',at:h.now(),cmd:'sentetik raporu hazırla'});h.lock(true);await h.api.jobTick();assert.equal(h.dispatch(),0);assert.equal(h.api.jobs().length,1);h.lock(false);const t=h.api.jobTick();h.api.remove();await t;assert.equal(h.dispatch(),0);assert.equal(h.api.jobs().length,0);
});
test('both PC wrappers forward cancellation guard, even after permission wait',async()=>{
 let calls=0,seen,cancelled=false,approve;const guard={check(){if(cancelled)throw Error('cancelled');},sending(){}};
 const ctx=vm.createContext({pcCall:async(s,a,o,g)=>{calls++;seen=g;g?.check();},store:{get:()=>({'pc:yaz':'sor'})},window:{},short:s=>s,confirmAction:()=>new Promise(r=>approve=r),document:{body:{classList:{contains:()=>false}}},cleanFill:s=>s});
 vm.runInContext(segment(pro,'  let policy =','  /* ================= 5)')+'\n'+segment(ultra,'  const _pc = pcCall;','\n',),ctx); // next wrapper line is separate below
 const line=ultra.split('\n').find(x=>x.includes('pcCall = (sub, args, onay, guard)'));assert(line);vm.runInContext(line,ctx);
 await ctx.pcCall('ac',[],false,guard);assert.equal(seen,guard);assert.equal(calls,1);
 const waiting=ctx.pcCall('yaz',['sentetik'],false,guard);cancelled=true;approve(true);await assert.rejects(waiting,/cancelled/);assert.equal(calls,1);
});

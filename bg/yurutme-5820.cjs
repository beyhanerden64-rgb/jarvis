'use strict';
/* Yürütme motoru kaynak izolasyonu: dış cihaz/izin/servis kullanılmaz. */
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),{test}=require('node:test');
const path=require('node:path');const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const pro=read('pro.js'),ultra=read('ultra.js');
function segment(src,a,b){const i=src.indexOf(a),j=src.indexOf(b,i);assert(i>=0&&j>i);return src.slice(i,j);}
function scheduler(shared={jobs:[],busy:false},opts={}){
 let now=Date.parse('2027-01-01T12:00:00+03:00'),dispatch=[],release,logs=[],locked=false,dictating=false,fail=false;
 class Clock extends Date{static now(){return now;}}
 const window={jarvisMerkez:{D:{}},jarvisExecOutcome:t=>/^⚠/.test(t)?'failure':'pending'};
 const navigator=opts.noLock?{}:{locks:{async request(name,o,fn){assert.equal(name,'saturn-otomasyon-v1');if(shared.busy)return fn(null);shared.busy=true;try{return await fn({name});}finally{shared.busy=false;}}}};
 const ctx=vm.createContext({window,navigator,Date:Clock,store:{get:(key,d)=>structuredClone(key==='jobs'?shared.jobs:key==='items'?(shared.items||[]):d),set:(k,v)=>{if(fail)return false;shared.jobs=structuredClone(v);return true;}},renderJobs(){},uid:()=>String(Math.random()),logOp:(tool,args,status,result)=>{const o={status,result};logs.push(o);return o;},updateOp:(o,status,result)=>Object.assign(o,{status,result}),opt:()=>0,setting:()=>0,quiet:()=>false,document:{hidden:false,querySelector:()=>null,body:{classList:{contains:()=>dictating}},getElementById:()=>({hidden:!locked})},answering:false,phase:'idle',sleep:()=>Promise.resolve(),typedTurn:(...a)=>{dispatch.push(a);return new Promise(r=>release=r);},note(){},bubble(){},beep(){},setTimeout,clearTimeout,dateTR:t=>String(t)});
 vm.runInContext(segment(pro,'  const MIN =','  setInterval(jobTick')+'; globalThis.api={parseJob,nextRun,addJob,jobTick,jobs:()=>refreshJobs(),remove:()=>removeJobs(()=>true),cancelExecution};',ctx);
 return {api:ctx.api,logs,dispatch:()=>dispatch.length,args:()=>dispatch,release:v=>release(v),advance:ms=>now+=ms,now:()=>now,lock:v=>locked=v,dict:v=>dictating=v,fail:v=>fail=v,pending:()=>window.jarvisMerkez.D.bekle={t:now},saved:()=>shared.jobs,shared};
}
const once=h=>h.api.addJob({kind:'once',at:h.now()+1000,cmd:'sentetik raporu hazırla'});
const flush=()=>new Promise(r=>setImmediate(r));
test('weekday and weekend commands skip the correct days in TSİ; invalid time rejected',()=>{
 const h=scheduler();for(const s of ['hafta içi 11:00 raporu hazırla','her hafta içi 11:00 raporu hazırla']){const j=h.api.parseJob(s);assert.equal(j.kind,'weekdays');assert.equal(j.hm,'11:00');assert.equal(h.api.nextRun(j),Date.parse('2027-01-04T11:00:00+03:00'));}
 const w=h.api.parseJob('hafta sonu 09:30 raporu hazırla');assert.equal(w.kind,'weekends');assert.equal(h.api.nextRun(w),Date.parse('2027-01-02T09:30:00+03:00'));
 for(const s of ['hafta içi 25:00 raporu hazırla','her gün 11:76 raporu hazırla','her pazartesi 24:00 raporu hazırla'])assert.equal(h.api.parseJob(s),null);
});
test('unknown one-off retained; overlapping tick and second tab never redispatch',async()=>{
 const a=scheduler(),b=scheduler(a.shared);once(a);a.advance(2000);b.advance(2000);const tick=a.api.jobTick();await flush();assert.equal(a.dispatch(),1);assert.equal(a.logs.at(-1).status,'beklemede');assert.equal(a.saved()[0].attempt.state,'running');await Promise.all([a.api.jobTick(),b.api.jobTick()]);assert.equal(b.dispatch(),0);assert.equal(a.args()[0][1],false);a.release('yanıt');await tick;assert.equal(a.logs.at(-1).status,'beklemede');assert.match(a.saved()[0].hold,/belirsiz/);await b.api.jobTick();assert.equal(b.dispatch(),0);
});
test('failed storage never dispatches or claims successfully recorded',()=>{const h=scheduler();h.fail(true);assert.throws(()=>once(h),/doğrulanamadı/);assert.equal(h.saved().length,0);assert.equal(h.logs.length,0);});
test('lock, dictation, clarification or absent safe tab lock cannot dispatch',async()=>{
 for(const type of ['lock','dict','pending','noLock']){const h=scheduler(undefined,{noLock:type==='noLock'});once(h);h.advance(2000);if(type!=='noLock')h[type](true);await h.api.jobTick();assert.equal(h.dispatch(),0);assert.equal(h.saved().length,1);}
});
test('deleted running job is not resurrected; failed and missed one-offs stay visible',async()=>{
 const h=scheduler();once(h);h.advance(2000);let t=h.api.jobTick();await flush();h.api.remove();h.release('yanıt');await t;assert.equal(h.saved().length,0);
 once(h);h.advance(2000);t=h.api.jobTick();await flush();h.release('⚠ Deneme hatası');await t;assert.match(h.saved()[0].hold,/Başarısız/);
 h.api.remove();once(h);h.advance(3*3600000);await h.api.jobTick();assert.match(h.saved()[0].hold,/kaçırıldı/);
});
test('crash marker recovers as unknown without sending again',async()=>{const h=scheduler();const j=once(h);h.shared.jobs[0].attempt={id:'stopped',due:j.next,state:'running'};h.advance(2000);await h.api.jobTick();assert.equal(h.dispatch(),0);assert.match(h.saved()[0].hold,/belirsiz/);});
test('case and punctuation preserved and no silent time or frequency substitution',()=>{
 const h=scheduler();const j=h.api.parseJob('her gün 13:00 not al: ABC hatırlatma.');assert.equal(j.cmd,'not al: ABC hatırlatma.');assert.equal(h.api.addJob(j).tur,'komut');
 assert.throws(()=>h.api.parseJob('her 3 dakikada bir raporu hazırla'),/15 dakika/);
 assert.throws(()=>h.api.parseJob('bugün saat 08:00 raporu hazırla'),/saat geçti/);
 assert.equal(h.api.parseJob('her 3 dakikada bir su iç').every,180000);
});
test('late repeat keeps original frequency anchor',async()=>{const h=scheduler();const j=h.api.addJob({kind:'every',every:900000,cmd:'raporu hazırla'});h.advance(1020000);const t=h.api.jobTick();await flush();h.release('⚠ Hata');await t;assert.equal(h.saved()[0].next,j.next+900000);assert.equal(h.saved()[0].lastOutcome,'failed');});
test('verified local time completes once, no synthetic external success',async()=>{const h=scheduler();once(h);h.advance(2000);const t=h.api.jobTick();await flush();h.release('🕐 Saat 12:00.');await t;assert.equal(h.saved().length,0);assert.equal(h.logs.at(-1).status,'başarılı');});
test('macro stops on failed step or unavailable idle state',async()=>{
 for(const idle of [false,true]){let calls=0,op;const ctx=vm.createContext({macros:{test:['a','b']},macroBusy:false,jobBlocked:()=>false,executionEpoch:0,logOp:()=>op={},updateOp:(o,status)=>o.status=status,waitIdle:async()=>idle,bounded:fn=>fn(),typedTurn:async()=>{calls++;return '⚠ Hata';},turnResult:()=> 'failed',recordSnapshot:()=>new Set(),note(){}});vm.runInContext(segment(pro,'  async function runMacro','  function macroCmd')+';globalThis.run=runMacro',ctx);await ctx.run('test');assert.equal(calls,idle?1:0);assert.equal(op.status,idle?'başarısız':'beklemede');}
});
test('explicit note only completes with matching newly stored record',async()=>{const h=scheduler();h.api.addJob({kind:'once',at:h.now()+1000,cmd:'not al: ABC hatırlatma.'});h.advance(2000);const t=h.api.jobTick();await flush();h.shared.items=[{id:'note1',kind:'note',text:'ABC hatırlatma.'}];h.release('Not aldım: ABC hatırlatma.');await t;assert.equal(h.saved().length,0);assert.equal(h.logs.at(-1).status,'başarılı');});
test('both PC wrappers forward cancellation guard, even after permission wait',async()=>{
 let calls=0,seen,cancelled=false,approve;const guard={check(){if(cancelled)throw Error('cancelled');},sending(){}};
 const ctx=vm.createContext({pcCall:async(s,a,o,g)=>{calls++;seen=g;g?.check();},store:{get:()=>({'pc:yaz':'sor'})},window:{},short:s=>s,confirmAction:()=>new Promise(r=>approve=r),document:{body:{classList:{contains:()=>false}}},cleanFill:s=>s});
 vm.runInContext(segment(pro,'  let policy =','  /* ================= 5)')+'\n'+segment(ultra,'  const _pc = pcCall;','\n',),ctx); // next wrapper line is separate below
 const line=ultra.split('\n').find(x=>x.includes('pcCall = (sub, args, onay, guard)'));assert(line);vm.runInContext(line,ctx);
 await ctx.pcCall('ac',[],false,guard);assert.equal(seen,guard);assert.equal(calls,1);
 const waiting=ctx.pcCall('yaz',['sentetik'],false,guard);cancelled=true;approve(true);await assert.rejects(waiting,/cancelled/);assert.equal(calls,1);
});

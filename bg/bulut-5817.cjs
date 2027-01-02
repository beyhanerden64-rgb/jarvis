'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/../platform.js','utf8');
const task=id=>({id,metin:'deneme',zaman:{tip:'gunluk',saat:'08:00'},tur:'hatirlat'});
function lab(items=[],opts={}){
 const state={bulut:[task('a')]},counts={read:0,write:0},config={ghToken:'test-token',syncPass:'test-pass'};
 let raw=JSON.stringify({gorevler:items});
 const sync={gistId:'abcde',readFile:async()=>{counts.read++;if(opts.change===counts.read)raw='changed';if(opts.configChange===counts.read)config.syncPass='new-test-pass';return raw},
 writeFile:async(_,s)=>{counts.write++;raw=s},decrypt:async s=>JSON.parse(s),encrypt:async x=>JSON.stringify(x)};
 const calls=[];const ctx={sync,short:s=>s,opt:key=>config[key],syncOn:()=>!opts.off,S:{get:(k,d)=>state[k]??d,set:(k,v)=>{state[k]=v}},
 fetch:async u=>({ok:true,json:async()=>u.endsWith('/jobs')?{jobs:[{name:'watch',run_id:8,steps:[{name:'Bulut görevleri (test)',conclusion:opts.step}]}]}:
 {workflow_runs:[{id:8,event:'schedule',head_branch:'jarvis-gemini',path:'.github/workflows/saturn-watch.yml',status:'completed',updated_at:'2026-12-31T11:00:00Z',conclusion:'success'}]}}),
 AbortSignal,fold:t=>t,isoLocal:d=>d.toISOString(),TOOLS:{otomasyon:true},window:{jarvisRunTools(c){calls.push(...c);return {text:'BAŞARILI'}}}};
 vm.runInNewContext(src.slice(src.indexOf('  const TIME ='),src.indexOf('  async function cloudText'))+src.slice(src.indexOf('  async function schedule('),src.indexOf('  /* ================= 1, 2, 4:')),ctx);
 return {ctx,...ctx,items:()=>JSON.parse(raw).gorevler,counts,state,calls};
}
test('other device preserved, serialized additions, retry idempotent',async()=>{
 const h=lab([task('other')]);assert.deepEqual(await Promise.all(['a','b','a'].map(k=>h.pushCloud(task(k)))),[true,true,true]);
 assert.deepEqual(h.items().map(x=>x.id),['other','a','b']);assert.equal(h.counts.write,2);
});
test('remove only matching item',async()=>{const h=lab([task('a'),task('b')]);await h.removeCloud(task('a'));assert.deepEqual(h.items(),[task('b')]);assert.equal(h.state.bulut.length,0)});
test('conflict protects local deletion',async()=>{const h=lab([{...task('a'),metin:'different'}]);await h.removeCloud(task('a'));assert.equal(h.state.bulut.length,1);assert.equal(h.counts.write,0)});
test('remote change before write aborts',async()=>{const h=lab([],{change:2});assert.equal(await h.pushCloud(task('a')),false);assert.equal(h.counts.write,0)});
test('read-back mismatch does not claim success',async()=>{const h=lab([],{change:3});assert.equal(await h.pushCloud(task('a')),false);assert.equal(h.state.bulutT,undefined)});
test('full remote cannot be overwritten',async()=>{const h=lab(Array.from({length:40},(_,i)=>task('b'+i)));assert.equal(await h.pushCloud(task('a')),false);assert.equal(h.counts.write,0)});
test('malformed record is preserved',async()=>{const h=lab(null);assert.equal(await h.pushCloud(task('a')),false);assert.equal(h.counts.write,0)});
test('one-off and weekend never become daily',async()=>{const h=lab([],{off:true});assert.match(await h.schedule('yarin 12:10 hatirlat'),/çevrilmedi/);assert.match(await h.schedule('hafta sonu 09:30 hatirlat'),/hafta sonu/);assert.deepEqual(h.calls,['otomasyon|ekle|hafta sonu 09:30 hatirlat'])});
test('URL takes priority over currency, partial words ignored',()=>{const h=lab();assert.equal(h.kindOf('https://kur.example'),'site');assert.equal(h.kindOf('kurul toplantisi'),null);assert.equal(h.kindOf('kurul toplantisini hatirlat'),'hatirlat');assert.equal(h.kindOf('raporu hazirla'),null);assert.equal(h.kindOf('dolar kurunu soyle'),'kur')});
for(const [step,expected] of [['skipped',/atlandı/],['failure',/başarısız/],['success',/adımı tamamlandı/],[null,/doğrulanamadı/]])
 test('check actual step '+step,async()=>{const h=lab([],{step});assert.match((await h.cloudStatus()).state,expected)});

test('incomplete schedule metadata still reports workflow separately from cloud',async()=>{
 const h=lab();
 h.ctx.fetch=async()=>({ok:true,json:async()=>({workflow_runs:[{path:'.github/workflows/saturn-watch.yml',event:'schedule',status:'completed',updated_at:new Date().toISOString(),conclusion:'success'}]})});
 assert.match((await h.cloudStatus()).state,/iş akışı tamamlandı, bulut adımı doğrulanamadı/);
});

test('password change during cloud edit aborts before write',async()=>{
 const h=lab([],{configChange:2});assert.equal(await h.pushCloud(task('a')),false);assert.equal(h.counts.write,0);
});
test('offline deletion keeps retryable local record',async()=>{
 const h=lab([task('a')],{off:true});assert.match(await h.removeCloud(task('a')),/korundu/);assert.equal(h.state.bulut.length,1);assert.equal(h.counts.write,0);
});
function runsLab(conclusions) {
 const h=lab(),at=Date.now()-7200000,runs=conclusions.map((_,i)=>({id:i+100,event:'schedule',head_branch:'jarvis-gemini',path:'.github/workflows/saturn-watch.yml',updated_at:new Date(at-i*600000).toISOString(),status:'completed',conclusion:'success'}));
 const visits=[];
 h.ctx.fetch=async u=>{
  const m=u.match(/runs\/(\d+)\/jobs$/);
  if(!m)return Response.json({workflow_runs:runs});
  const id=Number(m[1]);visits.push(id);
  const step=conclusions[id-100];
  if(step==='network')return new Response('',{status:503});
  return Response.json({jobs:[{name:'watch',run_id:id,steps:[{name:'Bulut görevleri (test)',conclusion:step}]}]});
 };
 return {h,visits};
}
test('skipped market run cannot mask last actual cloud failure',async()=>{
 const {h,visits}=runsLab(['skipped','failure','success']);const st=await h.cloudStatus();assert.match(st.state,/atlandı.*başarısız/);assert.deepEqual(visits,[100,101]);assert.match(st.state,/1 saatten eski/);
});
test('last actual success is historic when newer runs skipped',async()=>{
 const {h}=runsLab(['skipped','skipped','success']);const st=await h.cloudStatus();assert.match(st.state,/son 2 çalışmada.*son bulut denemesi.*adımı tamamlandı.*1 saatten eski/);
});
test('unreadable intervening attempt prevents older success claim',async()=>{
 const {h,visits}=runsLab(['skipped','network','success']);const st=await h.cloudStatus();assert.match(st.state,/atlandı.*bulut adımı doğrulanamadı/);assert.doesNotMatch(st.state,/bulut adımı tamamlandı/);assert.deepEqual(visits,[100,101]);
});
test('all skipped never green',async()=>{
 const {h}=runsLab(['skipped','skipped']);assert.match((await h.cloudStatus()).state,/yakın bulut denemesi doğrulanamadı/);
});
test('phone audit uses isolated synthetic contacts and links',()=>{
 const actual=[{ad:'Beyhan',tel:'05550000000'}],pendingLinks=[{url:'https://example.org'}],ctx={pendingLinks,fold:v=>v.toLowerCase(),stripSuffix:v=>v,S:{get:()=>actual,set:()=>assert.fail('real contact write')},patients:[],plat:()=>({ios:false}),navigator:{},window:{}};
 vm.runInNewContext(src.slice(src.indexOf('  function contacts()'),src.indexOf('  /* ================= 7:')),ctx);
 const links=[];ctx.call('Ahmet',[{ad:'Ahmet Yılmaz',tel:'0532 111 22 33',kaynak:'deneme'}],links);
 assert.equal(links[0].url,'tel:+905321112233');assert.deepEqual(pendingLinks,[{url:'https://example.org'}]);assert.equal(actual.length,1);
 const audit=src.slice(src.indexOf("await C(11, 'Telefon aramaları'"),src.indexOf('await C(12,'));
 assert.ok(audit.includes('call(\'Ahmet\',['));assert.doesNotMatch(audit,/S\.set|pendingLinks/);
});
test('invalid helper payload is not connected',()=>{
 const check=vm.runInNewContext(src.slice(src.indexOf('  function validHelper'),src.indexOf('  async function helperInfo'))+';validHelper');
 for(const v of [null,{},true,{ok:false,pc:'PC',version:'9.1'},{ok:true,pc:'PC',version:''}])assert.equal(check(v),false);
 assert.equal(check({ok:true,pc:'PC',version:'9.1'}),true);
});

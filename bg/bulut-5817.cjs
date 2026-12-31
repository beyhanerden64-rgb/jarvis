'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/../platform.js','utf8');
const task=id=>({id,metin:'deneme',zaman:{tip:'gunluk',saat:'08:00'},tur:'hatirlat'});
function lab(items=[],opts={}){
 const state={bulut:[task('a')]},counts={read:0,write:0};
 let raw=JSON.stringify({gorevler:items});
 const sync={gistId:'abcde',readFile:async()=>{counts.read++;if(opts.change===counts.read)raw='changed';return raw},
 writeFile:async(_,s)=>{counts.write++;raw=s},decrypt:async s=>JSON.parse(s),encrypt:async x=>JSON.stringify(x)};
 const ctx={sync,syncOn:()=>!opts.off,S:{get:(k,d)=>state[k]??d,set:(k,v)=>{state[k]=v}},
 fetch:async u=>({ok:true,json:async()=>u.endsWith('/jobs')?{jobs:[{name:'watch',run_id:8,steps:[{name:'Bulut görevleri (test)',conclusion:opts.step}]}]}:
 {workflow_runs:[{id:8,event:'schedule',head_branch:'jarvis-gemini',path:'.github/workflows/saturn-watch.yml',status:'completed',updated_at:'2026-12-31T11:00:00Z',conclusion:'success'}]}}),
 AbortSignal,fold:t=>t,isoLocal:d=>d.toISOString(),TOOLS:{otomasyon:true},window:{jarvisRunTools(){throw Error('daily fallback')}}};
 vm.runInNewContext(src.slice(src.indexOf('  const TIME ='),src.indexOf('  async function cloudText'))+src.slice(src.indexOf('  async function schedule('),src.indexOf('  /* ================= 1, 2, 4:')),ctx);
 return {ctx,...ctx,items:()=>JSON.parse(raw).gorevler,counts,state};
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
test('one-off and weekend never become daily',async()=>{const h=lab([],{off:true});for(const t of ['yarin 12:10 hatirlat','hafta sonu 09:30 hatirlat'])assert.match(await h.schedule(t),/çevrilmedi/)});
test('URL takes priority over currency, partial words ignored',()=>{const h=lab();assert.equal(h.kindOf('https://kur.example'),'site');assert.equal(h.kindOf('kurul toplantisi'),'hatirlat');assert.equal(h.kindOf('dolar kurunu soyle'),'kur')});
for(const [step,expected] of [['skipped',/atlandı/],['failure',/başarısız/],['success',/adımı tamamlandı/],[null,/doğrulanamadı/]])
 test('check actual step '+step,async()=>{const h=lab([],{step});assert.match((await h.cloudStatus()).state,expected)});

test('incomplete schedule metadata still reports workflow separately from cloud',async()=>{
 const h=lab();
 h.ctx.fetch=async()=>({ok:true,json:async()=>({workflow_runs:[{path:'.github/workflows/saturn-watch.yml',event:'schedule',status:'completed',updated_at:new Date().toISOString(),conclusion:'success'}]})});
 assert.match((await h.cloudStatus()).state,/iş akışı tamamlandı, bulut adımı doğrulanamadı/);
});

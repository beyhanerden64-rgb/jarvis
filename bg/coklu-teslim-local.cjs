'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),test=require('node:test');
const file=process.env.SATURN_COKLU_SOURCE||require('node:path').join(__dirname,'..','yasam.js');
const source=fs.readFileSync(file,'utf8');
const block=source.slice(source.indexOf('  function splitJobs(s)'),source.indexOf('\n  /* ================= 2 + 13'));
assert(block);
function setup(local,ai=()=>null){
 const history=[],calls=[];
 const ctx=vm.createContext({
  localCommand:j=>{calls.push('local:'+j);return local(j)},think:j=>{calls.push('ai:'+j);return ai(j)},
  S:{get:()=>history.slice(),set:(key,value)=>{assert.equal(key,'coklu');history.splice(0,history.length,...value)}},
  short:(s,n)=>String(s).slice(0,n),
 });
 vm.runInContext(block+'\nthis.run=multi;',ctx);
 return {run:ctx.run,history,calls};
}
const texts=r=>Array.from(r.R,x=>x.durum);
test('no response cannot become a completion',async()=>{
 const h=setup(()=>null);const r=await h.run('ilk iş; ikinci iş');
 assert.deepEqual(texts(r),['yanit_yok','yanit_yok']);assert.equal(h.history[0].ok,0);assert.match(r.text,/2 yanıtsız/);
});
test('start and progress, even after a promise, stay pending',async()=>{
 const h=setup(j=>Promise.resolve(j==='ilk iş'?'📺 Kanal verisi alınıyor…':'Hazırlanıyor'));
 const r=await h.run('ilk iş; ikinci iş');assert.deepEqual(texts(r),['bekliyor','bekliyor']);assert.match(r.text,/2 bekliyor/);
});
test('blocked action and approval remain distinct',async()=>{
 const h=setup(j=>j==='ilk iş'?'Bilgisayar yardımcısı bağlı değil.':'Onay gerekiyor.');
 const r=await h.run('ilk iş; ikinci iş');assert.deepEqual(texts(r),['engel','onay']);assert.match(r.text,/1 onay · 0 açıklama · 1 engel/);
});
test('valid returned information is a reply, not delivery evidence',async()=>{
 const h=setup(j=>j==='ilk iş'?'Hata sayısı: 0':'Not kaydedildi.');
 const r=await h.run('ilk iş; ikinci iş');assert.deepEqual(texts(r),['yanit','yanit']);assert(r.R.every(x=>x.teslim===false&&!x.ok));assert.equal(h.history[0].teslim,0);assert.match(r.text,/dış işlemin tamamlandığını kanıtlamaz/);
});
test('exception and AI fallback are separately classified and ordered',async()=>{
 const h=setup(j=>{if(j==='ilk iş')throw Error('denetim');return null},()=> 'İkinci adımın yanıtı');
 const r=await h.run('ilk iş; ikinci iş');assert.deepEqual(texts(r),['engel','yanit']);assert.deepEqual(h.calls,['local:ilk iş','local:ikinci iş','ai:ikinci iş']);assert.equal(r.R[1].yol,'yeniden yönlendirme');
});
test('invalid object, whitespace and missing reply never count as delivery',async()=>{
 const h=setup(j=>j==='ilk iş'?{fake:true}:'  ');
 const r=await h.run('ilk iş; ikinci iş');assert.deepEqual(texts(r),['yanit_yok','yanit_yok']);assert.equal(h.history[0].teslim,0);
});

test('clarification is distinct from explicit approval',async()=>{const h=setup(j=>j==='ilk iş'?'🎬 Hangi videoyu açayım?':'Onay gerekiyor.');const r=await h.run('ilk iş; ikinci iş');assert.deepEqual(texts(r),['girdi','onay']);assert.match(r.text,/1 onay · 1 açıklama/);});

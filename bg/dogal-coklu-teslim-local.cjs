'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),test=require('node:test'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const source=fs.readFileSync(process.env.SATURN_DOGAL_COKLU_SOURCE||path.join(root,'elsiz.js'),'utf8');
const yasam=fs.readFileSync(path.join(root,'yasam.js'),'utf8');
const block=source.slice(source.indexOf('  const VERB ='),source.indexOf('\n  /* ================= 24 maddelik'));
const classifier=yasam.slice(yasam.indexOf('  function multiDurum(value)'),yasam.indexOf('  async function multi(s)'));
assert(block&&classifier);
function setup(local,ai=()=>null,withClassifier=true){
 const state=new Map(),calls=[],metrics={};
 const ctx=vm.createContext({window:{jarvisYasam:{}},S:{get:(k,d)=>state.get(k)??d,set:(k,v)=>state.set(k,v)},NOW:()=>12345,inc:(k,n=1)=>{metrics[k]=(metrics[k]||0)+n},
  fold:s=>String(s).toLocaleLowerCase('tr-TR').normalize('NFD').replace(/\p{M}/gu,'').replace(/[ı]/g,'i').replace(/[ş]/g,'s').replace(/[ç]/g,'c'),
  think:j=>{calls.push('redirect:'+j);return ai(j)},short:(s,n)=>String(s).slice(0,n)});
 if(withClassifier)vm.runInContext(classifier+'\nwindow.jarvisYasam.multiDurum=multiDurum;',ctx);
 vm.runInContext(block+'\nthis.run=runJobs;',ctx);
 return {run:J=>ctx.run(J,j=>{calls.push('local:'+j);return local(j)}),state,calls,metrics};
}
const row=h=>h.state.get('isler').at(-1);
test('ambiguous video asks clarification without executing that subtask',async()=>{
 const h=setup(()=> '📅 Takvim açık');const r=await h.run(['youtube bir video aç','takvimi aç']);
 assert.match(r,/\[AÇIKLAMA GEREKİYOR\] 1\. youtube bir video aç/);
 assert.match(r,/\[YANIT\] 2\. takvimi aç/);
 assert.deepEqual(h.calls,['local:takvimi aç']);assert.equal(h.state.get('bekleyenVideo'),12345);
 assert.equal(row(h).ok,0);assert.equal(row(h).teslim,0);assert.equal(row(h).girdi,1);
});
test('pending and absent replies remain distinct',async()=>{
 const h=setup(j=>j==='ilk iş'?Promise.resolve('Kanal verisi alınıyor…'):null,()=>null);
 const r=await h.run(['ilk iş','ikinci iş']);assert.match(r,/1 bekliyor/);assert.match(r,/1 yanıtsız/);assert.match(r,/\[YANIT YOK\] 2\. ikinci iş/);
 assert.equal(row(h).bekliyor,1);assert.equal(row(h).yanit_yok,1);assert.equal(row(h).ok,0);
});
test('blocked and approval messages are distinct, no completion proof',async()=>{
 const h=setup(j=>j==='ilk iş'?'Bilgisayar yardımcısı bağlı değil.':'Onay gerekiyor.');
 const r=await h.run(['ilk iş','ikinci iş']);assert.match(r,/\[ENGEL\/HATA\] 1\./);assert.match(r,/\[ONAY GEREKİYOR\] 2\./);
 assert.equal(row(h).engel,1);assert.equal(row(h).onay,1);assert.equal(row(h).teslim,0);
});
test('fallback entries keep subtask order without assuming model use',async()=>{
 const h=setup(j=>j==='b'?null:'Yanıt: '+j,j=>'Yanıt: '+j);
 const r=await h.run(['a','b','c']);assert.match(r,/1\. a[\s\S]*2\. b \[yeniden yönlendirildi\][\s\S]*3\. c/);
 assert.deepEqual(h.calls,['local:a','local:b','local:c','redirect:b']);assert.equal(row(h).yanit,3);assert.equal(h.metrics.altGorev,3);assert.equal(row(h).teslim,0);
});
test('unavailable status classifier never converts a reply into delivery',async()=>{
 const h=setup(j=>j==='a'?{fake:true}:'Yanıt',undefined,false);const r=await h.run(['a','b']);
 assert.match(r,/\[YANIT YOK\] 1\./);assert.match(r,/\[YANIT\] 2\./);assert.equal(row(h).ok,0);assert.match(r,/dış işlemin tamamlandığını kanıtlamaz/);
});

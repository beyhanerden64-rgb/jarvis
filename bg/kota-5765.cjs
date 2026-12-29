'use strict';
const fs=require('node:fs'),vm=require('node:vm'),a=require('node:assert/strict');
const read=p=>fs.readFileSync(require('node:path').join(__dirname,'..',p),'utf8');
const app=read('app.js'),f=read('features.js');
function part(s,start,end){let i=s.indexOf(start),j=s.indexOf(end,i);a.ok(i>=0&&j>i);return s.slice(i,j)}
const code=part(app,'const store = {','const TZ =')+
 part(f,'  let ledger = store.get','  const kasaForm =')+
 'globalThis.state=()=>JSON.stringify([ledger,stock]);';
const writes=new Map(),ui={},messages=[];
let mode='',n=0;
const storage={getItem(k){if(mode==='read')throw Error('access');return writes.get(k)??null},
 setItem(k,v){n++;
 if(mode==='quota'||mode==='retry'&&n===1)throw Object.assign(Error('quota'),{name:'QuotaExceededError'});
 if(mode==='perm')throw Error('access');
 if(mode==='silent')return;
 writes.set(k,v);
 if(mode==='race')writes.set(k,'[]');
}};
const ctx={localStorage:storage,window:{},console:{warn(){}},TOOLS:{},day:()=> '2026-12-30',fold:s=>s,uid:()=>String(n),setTimeout(){},note:t=>messages.push(t),
 $:k=>ui[k]??={replaceChildren(...v){this.rows=v}},el:(tag,opts,...children)=>({tag,opts,children})};
vm.runInNewContext(code,ctx);
const cash=v=>ctx.TOOLS.kasa.run(['gelir',v,'deneme']),stock=v=>ctx.TOOLS.envanter.run(['bez',v,'2']);
const state=()=>ctx.state(),disk=()=>JSON.stringify([JSON.parse(storage.getItem('jarvisapp.ledger')||'[]'),JSON.parse(storage.getItem('jarvisapp.stock')||'[]')]);
a.match(cash('75'),/Kaydedildi/);stock('5');a.equal(state(),disk());
let count=0;
for(const m of ['quota','perm','silent','read','restore']){
 const before=state();mode=m;ctx.window.__yedekYuklendi=m==='restore';
 for(const op of [()=>cash('500'),()=>stock('+4'),()=>ctx.TOOLS.envanter.run(['eldiven','8','1'])]){
   a.throws(op,/KAYDEDİLEMEDİ/);a.equal(state(),before);count++;
 }
 for(const id of ['kasaList','stockList']){
  const i=messages.length;
  ui[id].rows[0].children.at(-1).opts.onclick();
  a.equal(messages.length,i+1);a.match(messages.at(-1),/KAYDEDİLEMEDİ/);a.equal(state(),before);count++;
 }
 mode='';ctx.window.__yedekYuklendi=false;a.equal(state(),disk());
}
a.equal(count,25);
a.ok(!ctx.TOOLS.kasa_ozet.run([]).includes('500'));
mode='retry';n=0;a.match(cash('20'),/Kaydedildi/);a.equal(n,2);a.equal(state(),disk());a.equal(JSON.parse(state())[0].length,2);
mode='';stock('+1');a.equal(JSON.parse(state())[1][0].q,6);
for(const id of ['kasaList','stockList'])ui[id].rows[0].children.at(-1).opts.onclick();
a.equal(state(),disk());a.equal(JSON.parse(state())[0].length,1);a.equal(JSON.parse(state())[1][0].q,5);
mode='race';a.throws(()=>cash('500'),/doğrulanamadı/);a.equal(state(),disk());
mode='';writes.set('jarvisapp.ledger','[{"id":"diger"}]');a.throws(()=>cash('9'),/Kayıt değişti/);a.equal(writes.get('jarvisapp.ledger'),'[{"id":"diger"}]');
const cmd=vm.runInNewContext('('+part(app,'function localCommand(text)','/** One streamed model call.')+')',{window:{},katFold:t=>t,sayacRet:()=>false,parseTimer:()=>null,saveItem:()=>null});
const msg=cmd('not al süt al');a.match(msg,/KAYDEDİLEMEDİ/);a.doesNotMatch(msg,/kaydedildi|Not aldım/i);
const format=vm.runInNewContext('('+part(app,'function bubble(kind, text, opts = {}) {',"  if (kind !== 'me'")+'return text;})',{window:{__storeFull:Date.now()}});
a.doesNotMatch(format('ai','Kaydedildi.'),/kaydedildi/i);
a.equal(format('ai',msg),msg);a.equal(format('ai','Not aldım: test'),'Not aldım: test');
console.log('PASS',count,'kasa ve stok hatası, başarılı yazma, iptal, kota sonrası tek kayıt, eşzamanlı değişim ve not yanıtı');

// Tekrar üretim: ilk okumada hatalı liste, yedek dolu, sessiz yazma ve iki sekme.
function brokenList(key,raw,fail='') {
 const name='jarvisapp.'+key, backup='jarvisapp.bozuk.'+key;
 const map=new Map([[name,raw]]);
 if(fail==='existing')map.set(backup,'ilk kopya');
 const c={...ctx,window:{},TOOLS:{},localStorage:{getItem:k=>map.get(k)??null,setItem(k,v){
   if(k===backup&&fail==='quota')throw Error('quota');
   if(k===backup&&fail==='silent')return;
   if(k===name&&fail==='ignore')return;
   map.set(k,v);
   if(k===backup&&fail==='race')map.set(name,'[{"id":"diger"}]');
 }}};
 vm.runInNewContext(code,c);
 const add=()=>key==='ledger'?c.TOOLS.kasa.run(['gelir','17','test']):c.TOOLS.envanter.run(['test','2','1']);
 return {map,add,name,backup};
}
for(const key of ['ledger','stock']){
 for(const raw of ['null','{}','"bozuk"','[null]','{eksik','[null,null]']){
  const {map,add,name,backup}=brokenList(key,raw);
  add();a.equal(map.get(backup),raw);a.equal(JSON.parse(map.get(name)).length,1);
 }
 for(const fail of ['existing','quota','silent','ignore','race']){
  const {map,add,name,backup}=brokenList(key,'null',fail);
  a.throws(add,/KAYDEDİLEMEDİ/);
  a.equal(map.get(name),fail==='race'?'[{"id":"diger"}]':'null');
  if(fail==='existing')a.equal(map.get(backup),'ilk kopya');
 }
 const stale=brokenList(key,'null');stale.map.set(stale.name,'{}');
 a.throws(stale.add,/Kayıt değişti/);a.equal(stale.map.get(stale.name),'{}');
}
console.log('PASS 24 bozuk liste, tam kopya, kota ve çakışma senaryosu');

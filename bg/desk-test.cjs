'use strict';
process.chdir(require('node:path').join(__dirname,'..'));
const fs=require('node:fs'),vm=require('node:vm'),a=require('node:assert/strict');
const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
let locked=false,count=0;
const window={SaturnCore:{roles:[{id:"health",label:"Sağlık"}],restricted:()=>locked,denied:t=>t.includes('yapma'),run:async(id,_,s)=>{
 count++;await new Promise(r=>setTimeout(r,8));s.throwIfAborted();return id==='news'?'Yükleniyor…':'Kontrol edildi'
}}};
const env={window,document:{getElementById:()=>null},performance,AbortController,DOMException,navigator:{onLine:true},
 store:{get:(k,d)=>data.has(k)?data.get(k):d,set:(k,v)=>data.set(k,v)},fold:s=>s.toLocaleLowerCase('tr').replace(/ı/g,'i').replace(/ğ/g,'g').replace(/ü/g,'u').replace(/ş/g,'s').replace(/ö/g,'o')};
vm.runInNewContext(fs.readFileSync('desk.js','utf8'),env);
const d=window.SaturnDesk;
(async()=>{
 for(const t of ['telefonu aç ve para gönder','__proto__','sistem sağlığı ve izinler yapma','sistem sağlığı ve izinler\n','izinler ve izinler ve izinler ve izinler ve izinler ve izinler'])a.equal(d.plan(t),null);
 const key=d.learn('pusula','yerel hata ozeti');
 a.equal(d.plan('Kontrolüm pusula').length,3);
 a.throws(()=>d.learn('pusula','piyasa veri kontrolu'));
 a.throws(()=>d.learn('Örnek','yerel_model'));a.throws(()=>d.learn('Sil','sabah kontrol listesi'));
 data.set('core.memory',false);a.equal(d.plan('Kontrolüm pusula'),null);data.set('core.memory',true);
 d.forget(key);a.equal(d.plan('Kontrolüm pusula'),null);
 const now=Date.now(),s0={id:'health',ms:15,t:now,state:'sonuç alındı'};
 data.set('core.log',[s0,{...s0,t:now-86400000},...[1,2,3].map(()=>({...s0,state:'eksik'}))]);
 a.match(d.timeline(),/2 gün/);a.match(d.audit(),/üç kez/);a.match(d.daily(),/3 sorun/);
 const doc={schema:'saturn.literature.1',topic:'ses',sources:{Crossref:Math.floor(now/1000)},rows:[{title:'Test',date:new Date(now).toISOString().slice(0,10),doi:'10.1234/test',sources:['Crossref'],conflicts:[]}]};
 a.match(d.literature(doc),/1 yayın/);a.throws(()=>d.literature({...doc,sources:{Crossref:1}}));
 a.throws(()=>d.literature({...doc,rows:[...doc.rows,...doc.rows]}));
 const list=d.plan('Hey Satürn, önce sistem sağlığı ve sonra son haberler ve son haberler!');
 a.equal(list.length,2);
 for(const bad of [[{id:'local'}],[{id:'news',q:'foo'}],[{id:'hava',city:'test'}],[{id:'health',day:1}]])await a.rejects(d.execute(bad,()=>{}));
 const results=[];await Promise.all([1,2].map(()=>d.execute(list,t=>results.push(t))));
 a.equal(count,2);a.equal(results.length,1);a.match(results[0],/^1\/2/);a.equal(d.pending()[0].id,'news');
 data.get('desk.remaining').at-=1800001;a.equal(d.pending(),null);
 const p=d.execute(list,()=>a.fail());d.cancel();await a.rejects(p,{name:'AbortError'});a.equal(d.pending(),null);
 locked=true;await a.rejects(d.execute(list,()=>a.fail()));a.equal(d.route('sabah kontrol listesi'),null);
 const test={jarvis:'yedek',veri:{'jarvisapp.x':'1','jarvisapp.y':'2'}};
 a.throws(()=>d.validateBackup({...test,veri:{'other':'y'}}));a.throws(()=>d.validateBackup({...test,veri:{'jarvisapp.x':1}}));
 data.set('jarvisapp.x','old');
 a.throws(()=>d.applyBackup(test,{...storage,setItem(k,v){if(k.endsWith('.y'))throw Error('quota');storage.setItem(k,v)}}),/geri alındı/);
 a.equal(data.get('jarvisapp.x'),'old');d.applyBackup(test,storage);a.equal(data.get('jarvisapp.y'),'2');
 d.meter(Float32Array.from({length:2048},(_,i)=>.1*Math.sin(2*Math.PI*480*i/16000)),16000);
 a.ok(d.spectrum()[1]>.48&&d.spectrum()[1]>d.spectrum()[3]*2);
 vm.runInNewContext(fs.readFileSync('sahneler.js','utf8'),env);
 const ids=window.jarvisSahneler.liste.map(s=>s.id);
 a.equal(new Set(ids).size,31);a.equal(ids.length,31);
 console.log('PASS sınır, çift işlem, kısmi sonuç, devam, iptal, kilit, kota, geri yükleme, frekans ve sahneler');
})().catch(e=>{console.error(e);process.exitCode=1});

'use strict';
// Browser adaptation of Satürn 58.0.12 r2 DURUM.cjs. No file or network access.
globalThis.readSaturnEvidence=(()=>{
 const assert=(valid,reason)=>{if(!valid)throw Error(reason||'Kanıt eksik veya tutarsız')};
 assert.equal=(a,b,reason)=>assert(a===b,reason);
const SHA='959fff55b04327b67f7d1a12af7faa0e6086a565';
const RELEASE='63b08d9807d59e50c88a9bc6bf1d7637c03effcb9a7f64bd14265972f802eca2';
const ID='[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}';
const namePattern=new RegExp('^core-(24|72)-('+ID+')\\.jsonl$');

const DAY=86400000,MAX=105000;
const finite=(x,min,max)=>typeof x==='number'&&Number.isFinite(x)&&x>=min&&x<max;
const time=x=>{assert(typeof x.at==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(x.at),'UTC biçimi');const t=Date.parse(x.at);assert(Number.isFinite(t)&&new Date(t).toISOString()===x.at,'Geçersiz saat');return t};
function readEvidence(file,raw,now=Date.now()){
 const m=file.match(namePattern);assert(m,'Gerçek ölçüm dosya adı gerekli');
 const hours=Number(m[1]),session=m[2];
 assert(raw.length>0&&raw.length<=10000000,'Dosya boyutu geçersiz');
 // A writer may be in the middle of appending. A partial line cannot establish a pass.
 if(!raw.endsWith('\n'))return {state:'ERİŞİM / EKSİK SATIR',session,hours};
 const lines=raw.slice(0,-1).split(/\r?\n/).map(line=>{
   // Recorder events contain flat objects only. Reject ambiguous keys and extra fields.
   assert(line.length<4096,'Uzun satır');
   const event=JSON.parse(line);
   assert(event&&typeof event==='object'&&!Array.isArray(event));
   assert(Object.values(event).every(v=>v===null||typeof v!=='object'));
   const tokens=line.match(/"(?:[^"\\]|\\.)*"\s*:/g)||[];
   assert(tokens.length===Object.keys(event).length,'Yinelenen alan');
   return event;
 });
 assert(lines.every(x=>x&&typeof x==='object'&&!Array.isArray(x)),'Kayıt nesnesi eksik');
 const first=lines[0];assert.equal(first.status,'START','Başlangıç kaydı yok');
 assert.equal(first.session,session,'Dosya ve oturum uyuşmuyor');
 assert.equal(first.hours,hours);assert.equal(first.sha,SHA);assert.equal(first.sourceSha,SHA);assert.equal(first.release,RELEASE);
 assert.equal(first.files,236);assert.equal(first.prova,false);
 assert(['Core, mock DOM and devices','Linux core, mock DOM and devices'].includes(first.scope),'Kapsam farklı');
 assert(!first.host||['linux','darwin','win32','freebsd','openbsd','aix','sunos','android'].includes(first.host));
 assert(first.auditRevision===undefined||first.auditRevision===2,'Bilinmeyen denetçi sürümü');
 const begin=time(first);assert(begin<=now,'Başlangıç gelecekte');
 let n=0,last,start,maximum=0,day=false,done=false,error=null,largestMono=0,eventTime=begin;
 function measured(){return Math.min(time(last)-time(start),last.elapsed-start.elapsed)}
 function marker(x,threshold){
   assert(last&&n>=threshold/60000+1&&measured()>=threshold,'Örnek/süre eksik');
   assert(x.samples===n&&finite(x.elapsed,0,1e10)&&Math.abs(x.elapsed-last.elapsed)<=1,'Bitiş sayacı tutarsız');
   assert(finite(x.largest,0,MAX)&&x.largest+1>=largestMono,'En uzun aralık tutarsız');
   assert(time(x)-time(last)>=0&&time(x)-time(last)<5000,'Geç işaret');
 }
 for(const x of lines.slice(1)){
   assert(!done&&!error,'Terminal kayıttan sonra veri');
   assert.equal(x.session,session);assert.equal(x.hours,hours);
   const at=time(x);assert(at>=eventTime&&at<=now,'Saat sıçraması / gelecek kayıt');eventTime=at;
   if(x.status==='SAMPLE'){
     assert.equal(x.n,n,'Ardışık örnek eksik');
     assert(finite(x.elapsed,0,1e10)&&finite(x.gap,0,MAX)&&finite(x.ms,0,MAX),'Ölçüm sayısı geçersiz');
     assert(Number.isInteger(x.count)&&x.count>0&&x.count<=80,'Çekirdek sayaç hatası');
     assert(finite(x.heap,0,1e13)&&finite(x.rss,1,1e13),'Kaynak ölçümü eksik');
     if(n===0){start=x;assert(x.elapsed<10000&&at-begin<10000,'İlk örnek gecikti');}
     else{
       const delta=at-time(last),mono=x.elapsed-last.elapsed;
       assert(delta>=30000&&delta<MAX&&mono>=30000&&mono<MAX,'Ölçüm aralığı kesilmiş veya sıkışmış');
       assert(Math.abs(delta-mono)<5000&&Math.abs(x.gap-mono)<5,'Saat tutarsızlığı');
       assert(Math.abs(at-time(start)-(x.elapsed-start.elapsed))<5000,'Birikimli saat farkı');
       assert(Math.abs(x.elapsed-n*60000)<45000,'Dakikalık sıra bozuk');
       maximum=Math.max(maximum,delta,mono,x.gap);
     }
     largestMono=Math.max(largestMono,x.gap);n++;last=x;
   }else if(x.status==='CHECKPOINT 24H'){
     assert(!day,'Yinelenen 24 saat işareti');marker(x,DAY);day=true;
   }else if(x.status==='PASS CONTINUOUS CORE'){
     assert(day,'24 saat işareti eksik');marker(x,hours*3600000);done=true;
   }else if(x.status==='ERROR'){
     error={at:x.at,signal:['SIGTERM','SIGINT','SIGHUP'].includes(x.signal)?x.signal:'ölçüm hatası'};
   }else throw Error('Beklenmeyen olay');
 }
 const age=last?(now-time(last))/1000:null;
 const seconds=last?Math.floor(measured()/1000):0;
 return {session,hours,host:first.host||'belirtilmemiş',samples:n,seconds,maxGap:maximum/1000,age,lastAt:last?.at??null,
   after35:!!last&&measured()>2100000,after8h:!!last&&measured()>28800000,day,done,error,state:error?'KESİNTİ (ERROR)':done?'PASS CONTINUOUS CORE':!last||age>=105?'KESİNTİ / ERİŞİM YOK':'GÜNCEL SON KANIT (SÜREÇ DOĞRULANMADI)'};
}
return readEvidence;
})();

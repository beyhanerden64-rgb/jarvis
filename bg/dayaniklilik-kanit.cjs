'use strict';
// İşletim sistemi/tarayıcı yeniden başlaması ayrı bir oturumdur; bloklar toplanmaz.
const fs=require('node:fs');
function inspect(rows,{hours,sha,maxGap=105000}={}){
 const issues=[],bad=m=>{if(!issues.includes(m))issues.push(m)};
 if(!Array.isArray(rows)||rows.length===0)return {pass:false,reason:['kayıt yok'],samples:0};
 const isRecord=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&typeof x.at==='string';
 if(!isRecord(rows[0])||!Number.isFinite(maxGap)||maxGap<=0)return {pass:false,reason:['başlangıç veya aralık geçersiz'],samples:0};
 const start=rows[0],h=hours??start.hours,expected=sha??start.sha;
 if(start.status!=='START'||start.error||(start.ok!==undefined&&start.ok!==true)||![24,72].includes(h)||start.hours!==h||!/^[0-9a-f]{40}$/.test(expected??'')||start.sha!==expected||typeof start.session!=='string'||!start.session.trim()||!Number.isFinite(Date.parse(start.at)))bad('başlangıç/aday kimliği doğrulanamadı');
 const target=[24,72].includes(h)?h*3600000:Infinity;let wallElapsed=0;let samples=0,firstIndex=null,elapsed=0,previous=Date.parse(start.at),maxObservedGap=0,end=false;
 for(let i=1;i<rows.length;i++){
   if(!isRecord(rows[i])){bad('bozuk kayıt');continue}
   const row=rows[i],at=Date.parse(row.at),gap=at-previous;
   if(row.sha!==undefined&&row.sha!==expected)bad('aday kimliği değişti');
   if(row.session!==start.session||row.hours!==h)bad('farklı oturum veya hedef');
   if(!Number.isFinite(gap)||gap<0)bad('zaman damgası geçersiz');
   if(row.status==='SAMPLE'){
     if(firstIndex===null)firstIndex=[0,1].includes(row.n)?row.n:NaN;
     samples++; if(end||row.n!==firstIndex+samples-1)bad('ölçüm sırası bozuk');
     if(gap>maxGap||row.gap>maxGap||row.elapsed-elapsed>maxGap)bad('ölçüm kesintisi');
     if(!Number.isFinite(row.elapsed)||row.elapsed<elapsed||Math.abs(row.elapsed-(at-Date.parse(start.at)))>5000)bad('gerçek süre ve sayaç uyuşmuyor');
     if(!Number.isFinite(row.gap)||row.gap<0||Math.abs(row.gap-gap)>5000||Math.abs(row.gap-(row.elapsed-elapsed))>5000)bad('ölçüm aralığı uyuşmuyor');
     if(row.error||row.ok!==true)bad('örnek başarısı doğrulanmadı');
     if((samples>1 && gap<45000) || (samples===1 && firstIndex===1 && gap<45000))bad('örnek aralığı gerçek dakikalık ölçüme uygun değil');
     for(const k of ['heap','nodes','log','ms']) if(row[k]!==undefined && !(k==='heap' && row[k]===null) && (!Number.isFinite(row[k])||row[k]<0))bad('ölçüm değeri geçersiz: '+k);
     wallElapsed=at-Date.parse(start.at);elapsed=row.elapsed;maxObservedGap=Math.max(maxObservedGap,gap,row.gap||0);
   }else if(row.status==='END'){
     if(i!==rows.length-1||end||row.sha!==expected||row.samples!==samples||row.elapsed!==elapsed||row.result!=='PASS'||(row.ok!==undefined&&row.ok!==true)||row.error||gap>maxGap||Math.abs(row.elapsed-(at-Date.parse(start.at)))>5000)bad('bitiş kanıtı geçersiz');
     end=true;
   }else bad('başarısız veya bilinmeyen kayıt');
   previous=at;
 }
 if(!end)bad('bitiş kanıtı yok');
 if(!Number.isFinite(elapsed)||elapsed<target||!Number.isFinite(wallElapsed)||wallElapsed<target)bad('hedef süre tamamlanmadı');
 // 60 saniyelik hedef aralık, üst sınırdan yararlanarak seyrek örnekleme yapılamaz.
 if(samples<Math.floor(target/60000)+(firstIndex===0?1:0))bad('örnek sayısı yetersiz');
 return {pass:issues.length===0,reason:issues,samples,elapsedMs:elapsed,wallMs:wallElapsed,maxGapMs:maxObservedGap,sha:start.sha,session:start.session};
}
module.exports={inspect};
if(require.main===module){
 try{
   const [file,sha,h]=process.argv.slice(2);
   if(!file||!sha||![24,72].includes(+h))throw Error('Kullanım: node bg/dayaniklilik-kanit.cjs <jsonl> <test edilen tam commit SHA> <24|72>');
   const rows=fs.readFileSync(file,'utf8').trim().split(/\r?\n/).map(JSON.parse);
   const r=inspect(rows,{hours:+h,sha});console.log(JSON.stringify(r,null,2));process.exitCode=r.pass?0:1;
 }catch(e){console.error('FAIL '+e.message);process.exitCode=1}
}


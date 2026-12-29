'use strict';
// İşletim sistemi/tarayıcı yeniden başlaması ayrı bir oturumdur; bloklar toplanmaz.
const fs=require('node:fs');
function inspect(rows,{hours,sha,maxGap=105000}={}){
 const issues=[],bad=m=>{if(!issues.includes(m))issues.push(m)};
 if(!Array.isArray(rows)||rows.length===0)return {pass:false,reason:['kayıt yok'],samples:0};
 if(!rows.every(r=>r&&typeof r==='object'&&!Array.isArray(r)))return {pass:false,reason:['kayıt biçimi geçersiz'],samples:0};
 if(!Number.isFinite(maxGap)||maxGap<=0||maxGap>105000)bad('kesinti eşiği geçersiz');
 const start=rows[0],h=hours??start.hours,expected=sha??start.sha;
 if(start.status!=='START'||start.error||start.ok===false||typeof start.at!=='string'||typeof start.sha!=='string'||![24,72].includes(h)||start.hours!==h||!/^[0-9a-f]{40}$/.test(expected??'')||start.sha!==expected||typeof start.session!=='string'||!start.session.trim()||!Number.isFinite(Date.parse(start.at)))bad('başlangıç/aday kimliği doğrulanamadı');
 const target=h*3600000;let lastSample=NaN,samples=0,firstIndex=null,elapsed=0,previous=Date.parse(start.at),maxObservedGap=0,end=false;
 for(let i=1;i<rows.length;i++){
   const row=rows[i],at=Date.parse(row.at),gap=at-previous;
   if(Object.hasOwn(row,'sha')&&row.sha!==expected)bad('örnekte farklı sürüm');
   if(typeof row.at!=='string')bad('zaman damgası geçersiz');
   if(row.session!==start.session||row.hours!==h)bad('farklı oturum veya hedef');
   if(!Number.isFinite(gap)||gap<0)bad('zaman damgası geçersiz');
   if(row.status==='SAMPLE'){
     if(firstIndex===null)firstIndex=[0,1].includes(row.n)?row.n:NaN;
     samples++; if(end||row.n!==firstIndex+samples-1)bad('ölçüm sırası bozuk');
     if(gap>maxGap||row.gap>maxGap)bad('ölçüm kesintisi');
     if(!Number.isFinite(row.elapsed)||row.elapsed<elapsed||Math.abs(row.elapsed-(at-Date.parse(start.at)))>5000)bad('gerçek süre ve sayaç uyuşmuyor');
     if(!Number.isFinite(row.gap)||row.gap<0||Math.abs(row.gap-gap)>5000)bad('ölçüm aralığı uyuşmuyor');
     if(row.error||row.ok!==true)bad('örnek başarısı doğrulanmadı');
     if((samples>1 && gap<45000) || (samples===1 && firstIndex===1 && gap<45000))bad('örnek aralığı gerçek dakikalık ölçüme uygun değil');
     for(const k of ['heap','nodes','log','ms']) if(row[k]!==undefined && !(k==='heap' && row[k]===null) && (!Number.isFinite(row[k])||row[k]<0))bad('ölçüm değeri geçersiz: '+k);
     lastSample=at;elapsed=row.elapsed;maxObservedGap=Math.max(maxObservedGap,gap,row.gap||0);
   }else if(row.status==='END'){
     if(i!==rows.length-1||end||row.ok===false||row.sha!==expected||row.samples!==samples||row.elapsed!==elapsed||row.result!=='PASS'||row.error||gap>maxGap||Math.abs(row.elapsed-(at-Date.parse(start.at)))>5000)bad('bitiş kanıtı geçersiz');
     end=true;
   }else bad('başarısız veya bilinmeyen kayıt');
   previous=at;
 }
 if(!end)bad('bitiş kanıtı yok');
 if(!Number.isFinite(lastSample)||lastSample-Date.parse(start.at)<target||!Number.isFinite(elapsed)||elapsed<target)bad('hedef süre tamamlanmadı');
 // 60 saniyelik hedef aralık, üst sınırdan yararlanarak seyrek örnekleme yapılamaz.
 if(samples<Math.floor(target/60000))bad('örnek sayısı yetersiz');
 return {pass:issues.length===0,scope:'Kayıt biçimi ve süre. Fiziksel cihaz veya kesintisiz ses kanıtı değildir.',reason:issues,samples,elapsedMs:elapsed,maxGapMs:maxObservedGap,sha:start.sha,session:start.session};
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


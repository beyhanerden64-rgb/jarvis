'use strict';
(()=>{
const get=id=>document.getElementById(id);
const strings=new Intl.NumberFormat('tr-TR',{maximumFractionDigits:3});
const date=new Intl.DateTimeFormat('tr-TR',{dateStyle:'short',timeStyle:'medium',timeZone:'Europe/Istanbul'});
const message=(node,text,state='')=>{node.textContent=text;node.dataset.state=state};
const report=get('report'),input=get('file');
let fileId=0,timer;
function clear(){
 fileId++;clearInterval(timer);report.hidden=true;report.replaceChildren();get('clear').hidden=true;input.value='';
}
get('clear').onclick=clear;
function render(r){
 const age=r.lastAt?(Date.now()-Date.parse(r.lastAt))/1000:null;
 const bad=!!r.error||!r.samples||age<0||(!r.done&&age>=105);
 const title=r.error?'Ölçüm hata kaydıyla kesilmiş.':!r.samples?'Örnek bulunamadı.':age<0?'Cihaz saatini kontrol et.':
   r.done?r.hours+' saatlik çekirdek kaydı doğrulandı.':bad?'Kesinti veya erişim eksikliği. Bitiş kaydı yok.':
   'Son örnek güncel. Ölçümün sürdüğü henüz doğrulanmadı.';
 const heading=document.createElement('strong');message(heading,title,bad?'bad':r.done?'ok':'wait');
 const data=document.createElement('dl');
 const rows=[['Hedef',r.hours+' saat'],['Geçerli örnek',strings.format(r.samples)],['Ölçülen süre',strings.format(r.seconds)+' sn'],['En uzun aralık',strings.format(r.maxGap)+' sn'],['Son örnek (TSİ)',r.lastAt?date.format(new Date(r.lastAt)):'Yok'],['35 dakika sonrası',r.after35?'Örnek var':'Kanıt yok'],['8 saat sonrası',r.after8h?'Örnek var':'Kanıt yok'],['24 saat',r.day?'Doğrulandı':'Kanıt yok'],['72 saat',r.hours===24?'Kapsam dışı':r.done?'Doğrulandı':'Kanıt yok']];
 for(const [name,value] of rows){
  const part=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
  dt.textContent=name;dd.textContent=value;part.append(dt,dd);data.append(part);
 }
 const note=document.createElement('p');note.textContent='Benzetimli çekirdek · '+(r.host||'Ortam bilinmiyor')+' · '+r.session.slice(0,8)+'. Bu sonuç seçtiğin kopyaya aittir.';
 report.replaceChildren(heading,data,note);
 return bad;
}
input.onchange=async()=>{
 const file=input.files[0];if(!file)return;
 clear();const id=fileId;report.hidden=false;get('clear').hidden=false;
 message(report,'Dosya inceleniyor…');
 try{
  if(!file.size||file.size>10000000)throw Error();
  const raw=await file.text();if(id!==fileId)return;
  const r=readSaturnEvidence(file.name,raw);
  if(r.samples===undefined){message(report,'Son satır eksik. Kaydın tamamlanmış bir kopyasını seç.','bad');return}
  if(!render(r)&&!r.done)timer=setInterval(()=>{if(Date.now()-Date.parse(r.lastAt)>=105000){render(r);clearInterval(timer)}},1000);
 }catch{if(id===fileId)message(report,'Kayıt doğrulanamadı. Özgün dosya adını, sürümü, saatleri ve örnek sırasını kontrol et.','bad')}
};
async function bytes(url){
 const res=await fetch(url,{cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(60000)});
 if(!res.ok)throw Error('Erişim eksik');
 return res.arrayBuffer();
}
async function digest(raw){
 const buffer=await crypto.subtle.digest('SHA-256',raw);
 return Array.from(new Uint8Array(buffer),n=>n.toString(16).padStart(2,'0')).join('');
}
const zip=get('zip'),delivery=get('delivery'),save=get('save');
zip.onclick=async()=>{
 zip.disabled=true;let count=0;
 try{
  message(delivery,'Paket alınıyor…');
  const parts=await Promise.allSettled([0,1,2,3].map(async i=>{
   const a=await bytes('r2/paket-0'+i+'.bin');
   if(a.byteLength!==(i===3?3314898:4200000))throw Error();
   message(delivery,'Paket alınıyor · '+(++count)+'/4');return a;
  }));
  if(parts.some(part=>part.status==='rejected'))throw Error();
  const blob=new Blob(parts.map(part=>part.value),{type:'application/zip'});
  if(await digest(await blob.arrayBuffer())!=='530b8be466fb679883d218da7d7f08eff36677a6533f5feebda291f4ea3bed0f')throw Error();
  save.href=URL.createObjectURL(blob);save.download='Saturn-58.0.12-Denetim-Onarim-r2.zip';
  save.hidden=false;zip.hidden=true;
  message(delivery,'Dosya özeti eşleşti. İndirme başlamazsa aşağıdaki düğmeyi kullan.','ok');
  save.click();
 }catch{zip.disabled=false;message(delivery,'Paket alınamadı veya bütünlüğü doğrulanamadı. İndirmeyi tekrar dene.','bad')}
};
const verify=get('verify'),progress=get('progress'),result=get('result'),issues=get('issues');
verify.onclick=async()=>{
 verify.disabled=true;progress.value=0;progress.hidden=false;issues.hidden=true;issues.querySelector('ul').replaceChildren();
 message(result,'Dosya listesi doğrulanıyor…');
 try{
  const raw=await bytes('../paket.json');
  if(await digest(raw)!=='0022146d9d7b2299fbe5777b13a0c304a4848dc07b3ed52ec1280f4c9486db84')throw Error();
  const files=Object.entries(JSON.parse(new TextDecoder().decode(raw)));
  if(files.length!==236)throw Error();
  let cursor=0,checked=0;const errors=[];
  async function worker(){
   while(cursor<files.length){
    const [name,expected]=files[cursor++];
    try{
     if(await digest(await bytes('../'+name))!==expected)errors.push([name,'içerik farklı']);
    }catch{errors.push([name,'okunamadı'])}
    progress.value=++checked;message(result,checked+' / 236 dosya incelendi.');
   }
  }
  await Promise.all(Array.from({length:5},worker));
  if(errors.length){
   message(result,(236-errors.length)+' / 236 eşleşti. '+errors.length+' dosya doğrulanamadı.','bad');
   for(const [name,why] of errors){const li=document.createElement('li');li.textContent=name+' · '+why;issues.querySelector('ul').append(li)}
   issues.hidden=false;
  }else message(result,'236 dosyanın tamamı 58.0.12 ile eşleşti.','ok');
 }catch{message(result,'58.0.12 dosya listesi doğrulanamadı. Bağlantıyı ve sürümü kontrol et.','bad')}
 finally{verify.disabled=false;progress.hidden=true}
};
})();

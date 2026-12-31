'use strict';
(()=>{const api=globalThis.saturnDeviceEvidence,el=id=>document.getElementById(id);
const date=new Intl.DateTimeFormat('tr-TR',{dateStyle:'medium',timeStyle:'medium',timeZone:'Europe/Istanbul'});
const num=new Intl.NumberFormat('tr-TR',{maximumFractionDigits:3});
const results={win:null,tab:null},tokens={win:0,tab:0};
function status(node,text,state){node.replaceChildren();const title=document.createElement('strong');title.textContent=text;title.dataset.state=state;node.append(title);}
function showOverlap(){
 const overlap=api.overlap(results.win,results.tab);
 el('overlap').textContent=overlap===null?'İki farklı türde geçerli kayıt gerekli. Süreler toplanmaz.':
  'Zaman damgalarının örtüştüğü aralık: '+num.format(overlap)+' sn. Bu değer sürelerin toplamı veya eşzamanlı fiziksel çalışma kanıtı değildir.';
}
function render(node,r){
 if(r.partialLine){status(node,'Son satır eksik. Tamamlanmış dosya kopyası gerekli.','bad');return;}
 const headline=r.interrupted?'Kesinti kayıtlı':r.done?'72 saatlik kayıt koşulları sağlandı':r.day?'24 saatlik kayıt koşulları sağlandı; 72 saat eksik':'Süre kanıtı henüz eksik';
 // Even a complete Windows record can contain resource alerts. Display them independently.
 status(node,headline,r.interrupted||r.alerts>0?'bad':r.done?'ok':'wait');
 const dl=document.createElement('dl');
 const fields=[['Ölçülen süre',num.format(r.seconds)+' sn'],['Örnek',num.format(r.samples)],['En uzun aralık',num.format(r.maxGap)+' sn'],['24 saat',r.day?'Kayıt koşulu sağlandı':'Kanıt yok'],['72 saat',r.done?'Kayıt koşulu sağlandı':'Kanıt yok'],
  ['Başlangıç (TSİ)',date.format(new Date(r.startMs))],['Son örnek (TSİ)',date.format(new Date(r.endMs))]];
 if(r.kind==='windows')fields.push(['Yerel sohbet turu',num.format(r.chatTurns)],['Kaynak uyarılı örnek',num.format(r.alerts)],['En yüksek RAM',num.format(r.peak)+'%']);
 else fields.push(['Bu kesitten önce kesinti',num.format(r.gapsBefore)]);
 for(const [label,value] of fields){const div=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=value;div.append(dt,dd);dl.append(div);}
 const note=document.createElement('p');note.textContent=api.freshness(r)+' · Fiziksel cihaz kimliği doğrulanmadı.';node.append(dl,note);
}
for(const [id,check,max] of [['win',api.windows,5000000],['tab',api.visible,3000000]]){
 const input=el(id+'File'),clear=el(id+'Clear'),out=el(id+'Result');
 clear.onclick=()=>{tokens[id]++;input.value='';clear.hidden=true;results[id]=null;status(out,'Dosya seçilmedi. Kanıt yok.','wait');showOverlap();};
 input.onchange=async()=>{
  const file=input.files[0];if(!file)return;const token=++tokens[id];clear.hidden=false;results[id]=null;showOverlap();
  status(out,'Kayıt inceleniyor…','wait');
  try{
   if(!file.size||file.size>max)throw Error('Boyut sınırı');
   const raw=await file.text();if(token!==tokens[id])return;
   const result=check(file.name,raw);
   if(!result.partialLine)results[id]=result;
   render(out,result);showOverlap();
  }catch{if(token===tokens[id])status(out,'Kayıt doğrulanamadı. Özgün dosyayı, sürümü, örnekleri ve saatleri kontrol et.','bad');}
 };
}
})();

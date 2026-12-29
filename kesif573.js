'use strict';
// Satürn 57.3: sabit konulu, kişisel girdisiz okuma. Kod ve komut çalıştırmaz.
(()=>{
 const DAY=86400000,HOUR=3600000;
 const slot=(origin,now,minutes=10)=>Math.max(0,Math.floor((now-origin)/(minutes*60000)));
 const quality=(q,fps)=>fps<16?Math.max(.5,q-.25):fps>=27?Math.min(1,q+.25):q;
 const dates=t=>{const d=new Date(t);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
 const names=['Europe PMC','Crossref'];
 function parse(i,d,now){
   const list=i?d?.message?.items:d?.resultList?.result;
   if(!Array.isArray(list))throw Error('Katalog yanıtı eksik');
   const rows=[];
   for(const a of list.slice(0,24)){
     const title=String(i?a?.title?.[0]||'':a?.title||'').replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim().slice(0,250);
     const id=String(i?a?.DOI:a?.doi).trim().toLowerCase();
     const parts=a?.published?.['date-parts']?.[0];
     const date=i&&Array.isArray(parts)?parts.map(n=>String(n).padStart(2,'0')).join('-'):a?.firstPublicationDate;
     if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||dates(new Date(date+'T12:00:00'))!==date||date>dates(now)||date<dates(now-365*DAY))continue;
     if(!/^10\.\d{4,9}\/[-a-z0-9._;()/+:]{2,160}$/.test(id)||id.includes('/../')||title.length<8||/retract(ed|ion)|withdrawn|expression of concern/i.test(title)||a?.isRetracted==='Y')continue;
     rows.push({id,title,date,sources:[names[i]]});
   }
   return rows;
 }
 function merge(batches){
   const items=new Map();
   for(const row of batches.flat()){
     const old=items.get(row.id);
     if(old){old.sources=[...new Set([...old.sources,...row.sources])];if(row.date<old.date)old.date=row.date}
     else items.set(row.id,{...row});
   }
   return [...items.values()].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,10);
 }
 if(typeof window==='undefined'){module.exports={slot,quality,parse,merge};return}
 window.Saturn573=Object.freeze({slot,quality});
 addEventListener('DOMContentLoaded',()=>{
 const panel=document.getElementById('p-research');if(!panel)return;
 const choices=[['Ses tanıma','speech recognition'],['Yapay zekâ','artificial intelligence'],['Yürüyüş','gait rehabilitation'],['Egzersiz','exercise physiotherapy'],['Astronomi','stellar spectroscopy']];
 const key='saturn.discovery.v1',el=document.createElement('details');
 el.id='satDiscovery';
 el.innerHTML='<summary>Yayın radarı</summary><div class="drBody"><p>Son 12 ay · Europe PMC ve Crossref. Yalnızca seçilen hazır konu gönderilir. Başlıklar bilimsel onay anlamına gelmez.</p><label>Konu <select></select></label><label><input type="checkbox"> Saatlik otomatik tarama</label><div class="row"><button class="btn" type="button">Şimdi tara</button><button class="btn" type="button">Durdur</button></div><output aria-live="polite"></output><ol></ol><button type="button" class="btn">Radarı ve öğrenilen çizim kalitesini sıfırla</button></div>';
 panel.prepend(el);
 window.jarvisRota.ekle({id:'kesif.radar',grup:'Araştırma',ornek:['yayın radarını aç'],kalip:/^yayin radarini ac$/,is:()=>{
   if(!allowed())return 'Yayın radarı için önce kilidi aç.';
   openDrawer('research');el.open=true;
   el.scrollIntoView({block:'nearest'});return 'Yayın radarı açıldı.';
 }});
 const select=el.querySelector('select'),auto=el.querySelector('input'),[run,stop,reset]=el.querySelectorAll('button'),msg=el.querySelector('output'),results=el.querySelector('ol');
 choices.forEach(([name],i)=>select.add(new Option(name,String(i))));
 const allowed=()=>!document.hidden&&document.getElementById('gate')?.hidden===true&&window.SaturnCore?.restricted()===false;
 const persist=()=>allowed()&&!window.SaturnCore.privateOff();
 let op=null,timer,lastManual=0,topic=0,enabled=false,cache=new Map(),weight=[],due=[],paused=false;
 const clean=v=>Number.isInteger(v)&&v>=0&&v<choices.length?v:0;
 function read(){
   if(!persist())return;
   try{
     const d=JSON.parse(localStorage.getItem(key)||'{}');
     topic=clean(d.topic);enabled=d.auto===true;
     weight=names.map((_,i)=>[0,1,2,3,4].includes(d.weight?.[i])?d.weight[i]:0);
     due=names.map((_,i)=>Number.isFinite(d.due?.[i])?Math.min(Date.now()+HOUR,d.due[i]):0);
   }catch{}
 }
 function save(){if(persist())try{localStorage.setItem(key,JSON.stringify({topic,auto:enabled,weight,due}))}catch{msg.textContent+=' Tercih yalnız bu sekmede geçerli.'}}
 function abort(){clearTimeout(timer);op?.abort();op=null;run.disabled=false;stop.disabled=!enabled}
 function schedule(){
   clearTimeout(timer);
   if(enabled&&allowed()&&!paused&&navigator.onLine&&!navigator.connection?.saveData){
     timer=setTimeout(()=>scan(false),Math.max(2000,Math.min(...names.map((_,i)=>due[i]||0))-Date.now()));
   }
 }
 function show(note){
   results.replaceChildren();msg.textContent=note;
   if(!allowed())return;
   const rows=cache.get(topic)||[];
   for(const r of merge(rows.filter(Boolean).map(a=>a.items))){
     const li=document.createElement('li'),link=document.createElement('a'),info=document.createElement('small');
     link.href='https://doi.org/'+r.id;link.textContent=r.title;link.target='_blank';link.rel='noopener noreferrer';
     info.textContent=r.date+' · '+r.sources.join(' + ');
     li.append(link,info);results.append(li);
   }
 }
 async function lookup(i,word,now,signal){
   const from=dates(now-365*DAY),to=dates(now);
   const url=i?'https://api.crossref.org/works?'+new URLSearchParams({'query.title':word,rows:12,filter:'from-pub-date:'+from+',until-pub-date:'+to+',type:journal-article',select:'DOI,title,published',sort:'published',order:'desc'}):
     'https://www.ebi.ac.uk/europepmc/webservices/rest/search?'+new URLSearchParams({query:'TITLE_ABS:"'+word+'" AND FIRST_PDATE:['+from+' TO '+to+'] AND HAS_DOI:Y',format:'json',pageSize:12,resultType:'lite',sort:'FIRST_PDATE_D desc'});
   const r=await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store'});
   if(!r.ok||+r.headers.get('Content-Length')>1000000)throw Error('Yanıt alınamadı');
   const s=await r.text();if(s.length>1000000)throw Error('Yanıt büyük');
   return parse(i,JSON.parse(s),now);
 }
 async function scan(manual){
   if(!allowed()||op)return;
   if(!navigator.onLine||(!manual&&navigator.connection?.saveData)){show('Ağ uygun değil. Varsa önceki sonuçlar gösteriliyor.');return}
   const now=Date.now();
   if(manual&&now-lastManual<30000){show('Tekrar taramak için 30 saniye bekle.');return}
   if(manual)lastManual=now;
   const work=[0,1].filter(i=>manual||!(due[i]>now)).sort((a,b)=>(weight[a]||0)-(weight[b]||0));
   if(!work.length){schedule();return}
   const index=topic,c=op=new AbortController(),rows=cache.get(index)||[],status=[];
   run.disabled=true;stop.disabled=false;show('Yayın dizinleri taranıyor…');
   for(const i of work){
     if(op!==c||!allowed())break;
     const request=new AbortController(),deadline=setTimeout(()=>request.abort(),9000);
     const cancel=()=>request.abort();c.signal.addEventListener('abort',cancel,{once:true});
     try{
       const items=await lookup(i,choices[index][1],now,request.signal);
       if(op!==c||!allowed())break;
       rows[i]={items,at:now};weight[i]=0;due[i]=now+HOUR;
       status.push(names[i]+': '+items.length+' kayıt');
     }catch{
       if(op!==c||!allowed())break;
       weight[i]=Math.min(4,(weight[i]||0)+1);
       const delay=[0,5,15,30,60][weight[i]];due[i]=now+delay*60000;
       status.push(names[i]+': erişilemedi'+(enabled?' · '+delay+' dk sonra tekrar':''));
     }finally{clearTimeout(deadline);c.signal.removeEventListener('abort',cancel)}
   }
   if(op!==c)return;
   op=null;run.disabled=false;stop.disabled=!enabled;
   if(!allowed()){suspend();return}
   cache.set(index,rows);
   const time=t=>new Date(t).toLocaleString('tr-TR',{dateStyle:'short',timeStyle:'short'});
   const last=rows.map((r,i)=>r&&names[i]+' '+time(r.at)).filter(Boolean);
   show(status.join(' · ')+(last.length?'\nSon başarılı tarama: '+last.join(' · '):'')+(enabled?'\nOtomatik tarama açık.':''));
   save();schedule();
 }
 function suspend(){abort();msg.textContent='';results.replaceChildren();if(!document.hidden&&!allowed()){enabled=false;cache.clear();select.value='0';auto.checked=false}}
 function resume(){
   if(!allowed()){suspend();return}
   if(!op){read();select.value=String(topic);auto.checked=enabled;stop.disabled=!enabled;
   if(!msg.textContent)show((enabled?'Otomatik tarama açık. ':'Elle tarama. ')+(cache.has(topic)?'Önceki oturum içi sonuçlar.':''));
   if(enabled&&!cache.has(topic)&&due.length===names.length&&due.every(x=>x>Date.now()))msg.textContent+=' Sonuçlar bu sekmede saklanır. Yeni tarama için Şimdi tara.';
   schedule()}
 }
 function disable(){enabled=false;auto.checked=false;paused=true;abort();save();show('Otomatik tarama durdu.')}
 auto.onchange=()=>{if(!allowed())return;if(!auto.checked){disable();return}enabled=true;paused=false;save();stop.disabled=false;show('Saatlik tarama açık.');schedule()};
 select.onchange=()=>{if(!allowed())return;abort();topic=clean(+select.value);due=[];save();show('Konu: '+choices[topic][0]);schedule()};
 run.onclick=()=>scan(true);
 stop.onclick=disable;
 reset.onclick=()=>{if(!allowed())return;disable();cache.clear();weight=[];due=[];select.value='0';topic=0;try{localStorage.removeItem('saturn.draw.v1');localStorage.removeItem(key)}catch{}show('Tercihler ve sonuçlar sıfırlandı.')};
 document.getElementById('estop')?.addEventListener('click',()=>{if(allowed())disable();else suspend()});
 for(const e of ['online','pageshow'])addEventListener(e,resume);
 navigator.connection?.addEventListener?.('change',resume);
 addEventListener('offline',()=>{abort();show('Çevrimdışı · Önceki sonuçlar')});
 addEventListener('pagehide',suspend);
 document.addEventListener('visibilitychange',resume);
 addEventListener('storage',e=>{if(e.key===key||e.key===null){abort();paused=false;msg.textContent='';resume()}});
 const guard=new MutationObserver(resume);
 for(const id of ['lock','gate']){const node=document.getElementById(id);if(node)guard.observe(node,{attributes:true,attributeFilter:['hidden']})}
 resume();
 });
})();

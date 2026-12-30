'use strict';
// 58.0 · Sadece görünür, kilidi açık sekmede. Alan seçmek bir komut çalıştırmaz.
(()=>{
 const W=window,D=document,C=W.SaturnCore,B=W.SaturnDesk,get=id=>D.getElementById(id);
 if(!C||!B||!get('p-system')||!W.HTMLDialogElement)return;
 const areas=['Kişisel','Fizyovita','YouTube','Kripto Radar','Bilgisayar','Araştırma','Sistem'];
 const allowed=()=>!C.restricted()&&!D.hidden&&!W.jarvisOmega?.stopped?.();
 const node=(tag,text,attrs={})=>Object.assign(D.createElement(tag),{textContent:text,...attrs});
 const btn=(label,action)=>node('button',label,{type:'button',onclick:()=>{if(allowed())action()}});
 const input=(label,maxLength=120)=>{
   const e=node('input','',{placeholder:label,maxLength,autocomplete:'off'});
   e.setAttribute('aria-label',label);return e;
 };
 const launcher=btn('Yönetim merkezi · 58',()=>open());
 launcher.id='hubLaunch';launcher.className='btn';
 get('p-system').prepend(launcher);
 const dlg=node('dialog','',{id:'hub58'});
 dlg.setAttribute('aria-label','Satürn yönetim merkezi');
 dlg.innerHTML='<header><strong>SATÜRN　/　58.0</strong><button type="button">Kapat</button></header><nav aria-label="Çalışma alanları"></nav><main></main>';
 D.head.append(node('style',
 '#hub58{box-sizing:border-box;position:fixed;inset:0;margin:auto;width:min(760px,96vw);max-width:96vw;max-height:91vh;max-height:91dvh;padding:0;background:#091825;color:#e4effb;border:1px solid #415870;border-radius:22px;overflow:auto;overscroll-behavior:contain;color-scheme:dark;font:16px/1.48 system-ui;text-align:left;overflow-wrap:anywhere}'+
 '#hub58::backdrop{background:#010916d9}#hub58 header,#hub58 nav,#hub58 section{display:flex;align-items:center;gap:8px;flex-wrap:wrap}#hub58 header{justify-content:space-between;position:sticky;top:0;background:#0e2235;z-index:2;padding:9px 16px;color:#9feeda;letter-spacing:.12em}'+
 '#hub58 nav,#hub58 main{padding:12px 16px}#hub58 nav{border-bottom:1px solid #324355}#hub58 main{display:grid;grid-template-columns:minmax(0,1fr);gap:12px}#hub58 :is(h2,h3,p){margin:0}#hub58 h2{color:#a3f1dd;font:600 23px system-ui}#hub58 h3{font:600 17px system-ui}'+
 '#hub58 article{display:grid;grid-template-columns:minmax(0,1fr);gap:9px;background:#102537;border-radius:15px;padding:14px}#hub58 :is(input,select,button,textarea){box-sizing:border-box;font:inherit;letter-spacing:normal;text-transform:none;max-width:100%;min-width:0;border:1px solid #47627d;color:inherit;background:#0d2030;border-radius:11px;padding:8px 11px;min-height:44px}'+
 '#hub58 :is(input,textarea){width:100%;background:#071520}#hub58 button{cursor:pointer}#hub58 button:hover{border-color:#acffef}#hub58 button[aria-pressed=true],#hub58 .primary{background:#9aefdc;color:#09212e;font-weight:600}#hub58 :focus-visible{outline:2px solid #9af2fd}#hub58 small{color:#b4cce2;font-size:14px}#hub58 output,#hub58 .literal{display:block;white-space:pre-wrap;unicode-bidi:plaintext}#hub58 a{color:#9ddcff}#hub58 canvas{max-width:100%;border:1px solid #577896;touch-action:none;cursor:crosshair}#hub58 button:disabled{opacity:.55}'));
 D.body.append(dlg);
 const [head,nav,main]=dlg.children;
 const group=(...children)=>{const row=node('section','');row.append(...children);return row};
 const card=(title,...children)=>{const a=node('article','');a.append(node('h3',title),...children);main.append(a);return a};
 let cycle,area=0,seq=0;
 const cleanup=()=>{seq++;cycle?.abort();main.replaceChildren()};
 const close=()=>{cleanup();if(dlg.open)dlg.close()};
 const alive=(n)=>n===seq&&allowed()&&dlg.open;
 
 function open(i=0){
   if(!allowed()||!Number.isInteger(i)||!areas[i])return false;
   if(!dlg.open)dlg.showModal();
   show(i);return true;
 }
 head.querySelector('button').onclick=close;
 dlg.oncancel=e=>{e.preventDefault();close()};
 dlg.onclose=()=>{if(!dlg.open)cleanup()};
 W.addEventListener('saturn-stop',close);W.addEventListener('pagehide',close);
 const guard=()=>{if(dlg.open&&!allowed())close()};
 D.addEventListener('visibilitychange',guard);
 const watch=new MutationObserver(guard);
 for(const e of [get('gate'),get('lock'),D.body])if(e)watch.observe(e,{attributes:true,attributeFilter:['class','hidden']});
 areas.forEach((name,i)=>nav.append(btn(name,()=>show(i))));
 function show(i){
   cleanup();area=i;cycle=new AbortController();
   [...nav.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
   main.append(node('h2',areas[i]));
   if(i===0){tasks();localVoice();memory()}
   if(i===1){tasks();papers();picture()}
   if(i===2){tasks();videos()}
   if(i===3){checks([['radar','Son Radar kaydı']]);tasks()}
   if(i===4){checks([['computer','Windows kaynakları'],['browser','Tarayıcı']]);picture();tasks()}
   if(i===5){papers();compare();memory();tasks()}
   if(i===6){monitor();checks([['health','Sağlık'],['debug','Hatalar'],['security','İzinler'],['voice','Ses']]);localVoice();tasks()}
   dlg.scrollTop=0;
 }
 const visible=i=>i&&!i.private&&!i.deleted&&!i.silindi&&!i.archived&&!i.arsiv&&!i.hidden&&!i.incognito;
 function tasks(){
   const n=seq,tag='['+areas[area]+'] ',field=input('Yeni görev',260),list=node('div',''),note=node('output','');
   const add=btn('Ekle',()=>{
     if(!alive(n)||C.privateOff())return;
     const t=field.value.trim();if(!t)return;
     if(!saveItem({kind:'task',text:tag+t})){note.textContent='Kayıt başarısız. Taslağın korundu.';return}
     field.value='';render();note.textContent='Görevler listesine eklendi.';
   });
   const box=card(area?'Alan görevleri':'Bekleyen işler ve aktarımlar');
   if(C.privateOff()){box.append(node('small','Yerel hafıza kapalı.'));return}
   box.append(node('small','Normal görev listesi kullanılır. Eşitleme açıksa diğer cihazlara da gider. Hasta veya hesap bilgisi girme.'),field,add,note,list);
   let limit=6;
   function render(){
     list.replaceChildren();
     if(!alive(n)||C.privateOff())return;
     const incoming=new Set(W.jarvisOrkestra?.incoming?.()||[]);
     const rows=items.filter(i=>visible(i)&&i.kind==='task'&&!i.done&&(!area||String(i.text).startsWith(tag)))
       .sort((a,b)=>Number(incoming.has(b))-Number(incoming.has(a))||(b.mt||b.created)-(a.mt||a.created));
     list.append(node('small',rows.length+' açık görev'));
     for(const r of rows.slice(0,limit)){
       const original=r.text,mt=r.mt,remote=incoming.has(r),text=remote?original.replace(/^\[AKTARIM:[^\]]+\]\s*/,''):original;
       const current=()=>alive(n)&&!C.privateOff()&&items.some(x=>visible(x)&&x.id===r.id&&x.kind==='task'&&!x.done&&x.text===original&&x.mt===mt);
       const line=node('article',''),buttons=group(),msg=node('output','');
       if(remote){
         line.append(node('small','Diğer cihaz · Taslağı kontrol edip kendin gönder.'));
         buttons.append(btn('Taslağa al',()=>{
           if(!current()||!W.jarvisOrkestra.incoming().some(x=>x.id===r.id)){render();return}
           const p=get('prompt');
           if(!p||p.value||pendingImage||answering){msg.textContent='Mevcut taslağı, görseli veya konuşmayı önce bitir.';return}
           if(!text.trim()||/[\u202a-\u202e\u2066-\u2069]/.test(text)){msg.textContent='Metin güvenli bir şekilde gösterilemiyor.';return}
           close();get('drawerClose')?.click();p.value=text;autosize();p.focus();
         }));
       }
       buttons.append(btn('Tamamla',()=>{
         if(!current()){render();return}
         buttons.replaceChildren(btn('Sonucu doğruladım',()=>{
           if(!current()){render();return}
           const now=Date.now();
           if(!persist(items.map(x=>x.id===r.id?{...x,done:true,mt:now,doneAt:now}:x))){
             msg.textContent='Kaydedilemedi. Görev açık.';return;
           }
           render();note.replaceChildren('Tamamlandı. ',btn('Geri al',()=>{
             if(!alive(n)||C.privateOff())return;
             const found=items.find(x=>x.id===r.id&&x.done&&x.mt===now&&x.text===original&&visible(x));
             if(!found){note.textContent='Kayıt değişti. Geri alınmadı.';return}
             if(persist(items.map(x=>x===found?{...x,done:false,doneAt:0,mt:Date.now()}:x))){
               note.textContent='Görev yeniden açıldı.';render();
             }else note.textContent='Geri alma kaydedilemedi.';
           }));
         }),btn('Vazgeç',render));
       }));
       line.append(node('p',String(text),{className:'literal'}),buttons,msg);list.append(line);
     }
     if(rows.length>limit)list.append(btn('Daha fazla göster',()=>{limit+=12;render()}));
   }
   render();
 }
 function checks(pairs){
   const n=seq,out=node('output',''),controls=group();
   let token=0;
   for(const [id,label] of pairs)controls.append(btn(label,async()=>{
     const t=++token;out.textContent='Kontrol ediliyor…';
     try{const answer=await C.run(id,{},cycle.signal);if(t===token&&alive(n))out.textContent=answer}
     catch(e){if(t===token&&alive(n))out.textContent=label+' doğrulanamadı. '+String(e.message||'').slice(0,150)}
   }));
   card('Salt okunur kontroller',controls,out);
 }
 function memory(){
   const n=seq,q=input('Bir konu yaz',64),out=node('output','');
   card('İlgili notlar ve eski konuşmalar',q,btn('Bağlantıları bul',async()=>{
     if(C.privateOff()){out.textContent='Yerel hafıza kapalı.';return}
     if(!q.value.trim())return;
     try{const t=await C.run('memory',{q:'yerel bağlantılar '+q.value.trim()},cycle.signal);if(alive(n)&&!C.privateOff())out.textContent=t}
     catch{out.textContent='Arama yapılamadı.'}
   }),out);
 }
 function monitor(){
   const n=seq,out=node('output','');
   const report=()=>{
     if(!alive(n))return;
     const modules={'Görevler':W.jarvisOrkestra?.incoming,'Ses':W.speechSynthesis?.speak,'Çalışma masası':B.plan,'Yerel komutlar':W.jarvisYerelCoz,'Denetim':C.run};
     const heap=performance.memory?.usedJSHeapSize;
     out.textContent=[new Date().toLocaleTimeString('tr-TR')+' · '+(navigator.onLine?'Ağ sinyali var':'Çevrimdışı'),
       ...Object.entries(modules).map(([k,v])=>k+' · '+(typeof v==='function'?'yüklü':'bulunamadı')),
       heap?'Sekme JS belleği ≈ '+Math.round(heap/1048576)+' MB':'Sekme belleği bildirilmiyor',B.audit()].filter(Boolean).join('\n');
   };
   card('Canlı bileşen denetimi',node('small','Yükleme durumu iki saniyede bir yenilenir. İşlev için aşağıdaki kontrolleri çalıştır.'),out,
     btn('Süre ve yedekleme araçları',()=>{close();B.route('çalışma masasını aç')}));
   report();const timer=setInterval(report,2000);cycle.signal.addEventListener('abort',()=>clearInterval(timer));
 }
 function download(blob,name){
   if(!allowed()||!blob)return;
   const url=URL.createObjectURL(blob),a=node('a','',{href:url,download:name});
   D.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
 }
 function papers(){
   const n=seq,select=node('select',''),out=node('output',''),list=node('div','');
   select.setAttribute('aria-label','Yayın konusu');
   const topics=[['Yürüyüş rehabilitasyonu','gait rehabilitation'],['Egzersiz','exercise physiotherapy'],['Skolyoz','scoliosis exercise'],['İnme','stroke rehabilitation'],['Konuşma tanıma','speech recognition'],['Yapay zekâ','artificial intelligence'],['Astronomi','stellar spectroscopy']];
   for(const [label] of topics)select.append(node('option',label));
   const info='Son 365 gün · Başlık ve tarih karşılaştırması. Dizin sayısı bilimsel doğruluk ölçüsü değildir.';
   select.onchange=()=>{list.replaceChildren();out.textContent=''};
   const search=btn('İki dizinde ara',async()=>{
     if(search.disabled||!alive(n))return;
     const [label,q]=topics[select.selectedIndex],signal=cycle.signal;
     const date=t=>isoLocal(new Date(t)).slice(0,10),today=date(Date.now()),start=date(Date.now()-365*86400000);
     const urls=['https://www.ebi.ac.uk/europepmc/webservices/rest/search?'+new URLSearchParams({query:'TITLE_ABS:"'+q+'" AND FIRST_PDATE:['+start+' TO '+today+'] AND HAS_DOI:Y',format:'json',pageSize:'12',sort:'FIRST_PDATE_D desc'}),
       'https://api.crossref.org/works?'+new URLSearchParams({'query.bibliographic':q,filter:'from-pub-date:'+start+',until-pub-date:'+today+',type:journal-article',rows:'12',select:'DOI,title,published',sort:'relevance'})];
     const names=['Europe PMC','Crossref'];
     const ctrl=new AbortController(),stop=()=>ctrl.abort();
     signal.addEventListener('abort',stop,{once:true});
     const timer=setTimeout(stop,12000);
     search.disabled=select.disabled=true;list.replaceChildren();out.textContent='İki dizin sorgulanıyor…';
     const results=await Promise.allSettled(urls.map(async(url,i)=>{
       const resp=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:ctrl.signal,redirect:'error'});
       if(!resp.ok)throw Error();
       const json=await resp.json(),rows=i?json.message?.items:json.resultList?.result;
       if(!Array.isArray(rows))throw Error();
       return rows.slice(0,12).map(x=>{
         const doi=String(x?.doi||x?.DOI||'').trim().toLowerCase();
         const title=String((i?x?.title?.[0]:x?.title)||'').replace(/<[^>]*>|[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim().slice(0,320);
         const parts=x?.published?.['date-parts']?.[0];
         const day=i&&Array.isArray(parts)?parts.map(v=>String(v).padStart(2,'0')).join('-'):x?.firstPublicationDate;
         if(!title||!/^10\.\d{4,9}\/[-a-z0-9._;()/+:]{1,190}$/.test(doi)||doi.split('/').some(p=>!p||p==='.'||p==='..')||
           !/^\d{4}-\d\d-\d\d$/.test(day)||day<start||day>today||!Number.isFinite(Date.parse(day))||date(Date.parse(day))!==day)return null;
         return {title,doi,day,source:names[i]};
       }).filter(Boolean);
     }));
     clearTimeout(timer);signal.removeEventListener('abort',stop);
     if(!alive(n))return;
     search.disabled=select.disabled=false;
     const byId=new Map();
     results.forEach(r=>r.value?.forEach(x=>{
       const row=byId.get(x.doi)||[];
       if(!row.some(y=>y.source===x.source))row.push(x);
       byId.set(x.doi,row);
     }));
     out.textContent=label+' · '+byId.size+' tekil yayın\n'+results.map((r,i)=>names[i]+' · '+(r.status==='fulfilled'?r.value.length+' uygun kayıt':'erişilemedi')).join('\n');
     const report=[out.textContent,today+' · '+info];
     for(const [doi,rows] of [...byId].sort((a,b)=>b[1].length-a[1].length||b[1][0].day.localeCompare(a[1][0].day))){
       const url='https://doi.org/'+doi,detail=rows.map(x=>x.day+' · '+x.source+'\n'+x.title).join('\n');
       const k=rows.length===1?'Tek dizin':rows[0].day===rows[1].day&&rows[0].title.toLowerCase()===rows[1].title.toLowerCase()?'İki künye eşleşiyor':'Künye farkı · başlığı ve tarihi incele';
       const box=node('article','');
       box.append(node('strong',k),node('output',detail),node('a',doi,{href:url,target:'_blank',rel:'noopener noreferrer'}));list.append(box);
       report.push(k+'\n'+detail+'\n'+url);
     }
     if(byId.size)list.prepend(btn('Kaynaklı raporu indir',()=>download(new Blob([report.join('\n\n')],{type:'text/plain;charset=utf-8'}),'Saturn-Yayinlar-'+today+'.txt')));
   });
   card('Bilimsel yayınlar',node('small',info+' Yalnız seçtiğin genel konu Europe PMC ve Crossref’e gönderilir.'),group(select,search),out,list);
 }
 function compare(){
   const inputs=['İlk yanıt','İkinci yanıt'].map(t=>{const x=node('textarea','',{placeholder:t,maxLength:5000,rows:3});x.setAttribute('aria-label',t);return x});
   const out=node('output','');
   card('İki yanıtı karşılaştır',node('small','Yerel metin karşılaştırması. Sayı farkı tek başına çelişkiyi kanıtlamaz.'),...inputs,btn('Sayı farklarını göster',()=>{
     const numbers=s=>new Set((s.match(/-?%?\d+(?:[.,]\d+)?%?/g)||[]).map(v=>v.replace(',','.')));
     if(inputs.some(x=>!x.value.trim())){out.textContent='İki metni de doldur.';return}
     const [a,b]=inputs.map(x=>numbers(x.value)),diff=(a,b)=>[...a].filter(v=>!b.has(v)).join(' · ')||'yok';
     out.textContent='Yalnız ilkinde → '+diff(a,b)+'\nYalnız ikincide → '+diff(b,a);
   }),out);
 }
 function videos(){
   const field=node('textarea','',{rows:4,placeholder:'Video başlığı    İzlenme',maxLength:30000});
   field.setAttribute('aria-label','Başlık ve izlenme sütunları');
   const out=node('output','');
   card('Video performansı',node('small','Tablodan başlık ve izlenme sütunlarını kopyala. Arada sekme veya noktalı virgül, izlenmede yalnız rakam kullan. Analiz bu sekmede kalır.'),field,
     btn('İzlenmeye göre sırala',()=>{
       const rows=field.value.trim().split(/\r?\n/).filter(Boolean);
       const data=rows.map(x=>x.match(/^(.+?)[\t;]\s*(\d{1,12})\s*$/)).filter(Boolean).map(x=>({title:x[1],views:Number(x[2])})).sort((a,b)=>b.views-a.views);
       const total=data.reduce((s,x)=>s+x.views,0);
       out.textContent=data.length+' video · '+total.toLocaleString('tr-TR')+' izlenme · '+(rows.length-data.length)+' satır atlandı\n'+data.slice(0,10).map((x,i)=>(i+1)+'. '+x.title+' · '+x.views+' (%'+(total?100*x.views/total:0).toFixed(1)+')').join('\n');
     }),out);
 }
 function localVoice(){
   const n=seq,out=node('output',''),tts=W.speechSynthesis;
   let rec=null,utter=null,timeout;
   const stop=()=>{
     clearTimeout(timeout);listen.disabled=false;const old=rec;rec=null;try{old?.abort()}catch{}
     if(utter){utter=null;tts?.cancel()}
   };
   cycle.signal.addEventListener('abort',stop);
   const listen=btn('Cihazda dinle',async()=>{
     if(rec||listen.disabled||!alive(n))return;
     const SR=W.SpeechRecognition||W.webkitSpeechRecognition;
     const nope='Cihazda Türkçe tanıma hazır değil. Bulut tanıma başlatılmadı.';
     if(!SR?.available||phase!=='idle'||answering){out.textContent=phase!=='idle'?'Önce konuşmayı bitir.':nope;return}
     stop();listen.disabled=true;
     let r;try{
       r=rec=new SR();
       timeout=setTimeout(()=>{if(rec===r){stop();out.textContent='Dinleme süresi doldu. Tekrar dene.'}},15000);
       if(!('processLocally' in r))throw Error();
       r.processLocally=true;r.lang='tr-TR';r.continuous=false;r.interimResults=false;
       if(r.processLocally!==true||await SR.available({langs:['tr-TR'],processLocally:true})!=='available')throw Error();
       if(!alive(n)||r!==rec)return;
       r.onresult=e=>{
         if(!alive(n)||r!==rec)return;
         const t=fold(String(e.results[0][0].transcript)).trim().replace(/[.!?]+$/,'');
         const i=areas.findIndex(name=>fold(name)===t);
         if(i>=0)show(i);else out.textContent='Alan adı anlaşılmadı. Örneğin “Araştırma” de.';
       };
       r.onend=()=>{if(rec===r){rec=null;if(out.textContent==='Dinliyorum…')out.textContent='Dinleme bitti.'}};
       r.onerror=()=>{if(rec===r){rec=null;out.textContent='Dinleme kesildi. Yeniden deneyebilirsin.'}};
       out.textContent='Dinliyorum…';r.start();
     }catch{if(!r||rec===r){stop();out.textContent=nope}}finally{if(!rec||rec===r)listen.disabled=false}
   });
   card('Yerel Türkçe ses',node('small','Yedi alan adından birini söyle. Yalnız cihazda kurulu Türkçe dil desteğini kullanır.'),
    group(listen,btn('Alanları oku',()=>{
      const v=tts?.getVoices?.().find(x=>x.localService&&/^tr(-|$)/i.test(x.lang));
      if(!v||!W.SpeechSynthesisUtterance||tts.speaking||tts.pending){out.textContent='Yerel Türkçe ses bulunamadı veya ses meşgul.';return}
      stop();const u=utter=new SpeechSynthesisUtterance(areas.join('. '));u.voice=v;u.lang=v.lang;
      u.onend=u.onerror=()=>{if(utter===u)utter=null};tts.speak(u);
    }),btn('Sesi durdur',()=>{stop();out.textContent='Durduruldu.'})),out);
 }
 function picture(){
   const n=seq,file=node('input','',{type:'file',accept:'image/png,image/jpeg,image/webp'}),out=node('output','');
   file.setAttribute('aria-label','Ekran görüntüsü seç');
   const canvas=node('canvas','',{hidden:true}),ctx=canvas.getContext('2d');
   let version=0,origin=null,rect=null,base=null;
   function draw(){
     ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(base,0,0);
     if(rect){ctx.strokeStyle='#03e9ff';ctx.lineWidth=3;ctx.strokeRect(...rect)}
   }
   function reset(){
     version++;origin=rect=base=null;canvas.width=canvas.height=1;canvas.hidden=true;
   }
   cycle.signal.addEventListener('abort',reset);
   file.onchange=async()=>{
     reset();const v=version,f=file.files[0];file.value='';
     if(!f||!/^image\/(png|jpeg|webp)$/.test(f.type)||f.size>10000000){out.textContent='En fazla 10 MB PNG, JPEG veya WebP seç.';return}
     const url=URL.createObjectURL(f);
     try{
       const img=new Image();img.src=url;await img.decode();
       if(!alive(n)||v!==version)return;
       const scale=Math.min(1,2048/Math.max(img.naturalWidth,img.naturalHeight));
       base=node('canvas','');
       base.width=canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));base.height=canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
       base.getContext('2d').drawImage(img,0,0,base.width,base.height);
       canvas.hidden=false;draw();out.textContent='Parmağınla veya fareyle alan seç.';
     }catch{if(v===version)out.textContent='Görsel okunamadı.'}finally{URL.revokeObjectURL(url)}
   };
   function point(e){
     const r=canvas.getBoundingClientRect();
     return [['clientX','left','width'],['clientY','top','height']].map(([k,start,size])=>Math.round(Math.min(1,Math.max(0,(e[k]-r[start])/r[size]))*canvas[size]));
   }
   canvas.onpointerdown=e=>{
     if(!base||origin)return;
     canvas.setPointerCapture(e.pointerId);origin=[...point(e),e.pointerId];rect=null;draw();
   };
   canvas.onpointermove=e=>{
     if(origin?.[2]!==e.pointerId)return;
     const [x,y]=point(e),[a,b]=origin;
     rect=[Math.min(a,x),Math.min(b,y),Math.abs(a-x),Math.abs(b-y)];draw();
   };
   canvas.onpointerup=e=>{if(origin?.[2]===e.pointerId){canvas.onpointermove(e);origin=null;out.textContent='Seçim henüz uygulanmadı.'}};
   canvas.onpointercancel=()=>{origin=rect=null;if(base)draw()};
   function apply(mask){
     if(!rect||origin||!rect[2]||!rect[3]){out.textContent='Önce bir alan seç.';return}
     const [x,y,w,h]=rect;
     if(mask){
       const b=base.getContext('2d');b.fillStyle='#000';b.fillRect(x,y,w,h);
     }else{
       const next=node('canvas','',{width:w,height:h});next.getContext('2d').drawImage(base,x,y,w,h,0,0,w,h);
       base=next;canvas.width=w;canvas.height=h;
     }
     version++;rect=null;draw();out.textContent=mask?'Seçim karartıldı.':'Seçim kırpıldı.';
   }
   card('Ekran görüntüsünü hazırla',node('small','Bu araç resmi yüklemez. Önce alanı seç, sonra karart veya kırp. İndirmeden önce kontrol et. En uzun kenar 2048 piksel.'),file,canvas,
     group(btn('Karart',()=>apply(true)),btn('Kırp',()=>apply(false)),btn('PNG indir',()=>{
       if(!base||rect||origin){out.textContent='Önce görseli seç ve bekleyen seçimi uygula.';return}
       const v=version;base.toBlob(b=>{if(alive(n)&&version===v&&b)download(b,'Saturn-Gorsel.png')},'image/png');
     }),btn('Temizle',()=>{reset();out.textContent='Temizlendi.'})),out);
 }
 W.SaturnHub=Object.freeze({open,close});
})();

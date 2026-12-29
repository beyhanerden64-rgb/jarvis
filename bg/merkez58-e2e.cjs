'use strict';
// Örnek veriler. Gerçek ses tanıma, uzak dizin erişimi veya cihaz sonucu sayılmaz.
const {open,BR}=require('./ortak.cjs'),assert=require('node:assert/strict');
(async()=>{
 const day=new Date(Date.now()-3*86400000).toISOString().slice(0,10);
 const h=await open({viewport:{width:375,height:740},extra:{'set.speakOn':'0','set.autoListen':'0','core.memory':true},setup:async ctx=>{
   await ctx.routeWebSocket(/.*/,()=>{});
   await ctx.route(/^https?:\/\/(?!localhost:8000\/)/,r=>{
     const host=new URL(r.request().url()).hostname;
     if(host==='www.ebi.ac.uk')return r.fulfill({json:{resultList:{result:[{doi:'10.1234/test',title:'Bir',firstPublicationDate:day},{doi:'javascript:yanlis',title:'X',firstPublicationDate:day}]}}});
     if(host==='api.crossref.org')return r.fulfill({json:{message:{items:[{DOI:'10.1234/TEST',title:['İki'],published:{'date-parts':[day.split('-').map(Number)]}}]}}});
     return r.abort();
   });
 }});
 const p=h.p;
 try{
   await p.waitForFunction(()=>window.SaturnHub&&window.jarvisOrkestra,null,{timeout:10000});
   const state=await p.evaluate(()=>{
     const id=saveItem({kind:'task',text:'[AKTARIM:diger] Pencereyi incele'});
     if(!id)throw Error('Görev kaydedilemedi');
     window.sample58=id;
     saveItem({kind:'task',text:'[AKTARIM:diger] OZEL_VERI',private:true});
     store.set('orkestra.alindi',[id]);
     const text=SaturnCore.route('Yönetim merkezini aç');
     const panel=document.getElementById('hub58');
     return [text,panel.open,panel.querySelectorAll('nav button').length,panel.textContent.includes('OZEL_VERI'),panel.scrollWidth<=panel.clientWidth+2];
   });
   assert.deepEqual(state,['Yönetim merkezi açıldı.',true,7,false,true]);
   const hit=label=>p.evaluate(label=>{
     const b=[...document.querySelectorAll('#hub58 button')].find(x=>x.textContent===label);
     if(!b)throw Error('Düğme bulunamadı '+label);
     b.click();
   },label);
   const done=()=>p.evaluate(()=>items.find(x=>x.id===window.sample58).done);
   await p.evaluate(()=>document.getElementById('prompt').value='Taslak');
   await hit('Taslağa al');
   assert.equal(await p.evaluate(()=>document.getElementById('prompt').value),'Taslak');
   await p.evaluate(()=>document.getElementById('prompt').value='');
   await hit('Taslağa al');
   assert.equal(await p.evaluate(()=>document.getElementById('prompt').value),'Pencereyi incele');
   assert.equal(await done(),false);
   await p.evaluate(()=>SaturnHub.open());
   await hit('Tamamla');await hit('Vazgeç');assert.equal(await done(),false);
   await hit('Tamamla');await hit('Sonucu doğruladım');assert.equal(await done(),true);
   await hit('Geri al');assert.equal(await done(),false);
   await hit('YouTube');
   await p.locator('#hub58 textarea').evaluate(x=>x.value='B;40\nA;60\ngeçersiz');
   await hit('İzlenmeye göre sırala');
   assert.match(await p.textContent('#hub58'),/100 izlenme · 1 satır atlandı/);
   await hit('Araştırma');await hit('İki dizinde ara');
   await p.waitForFunction(()=>document.getElementById('hub58').textContent.includes('Künye farkı'),null,{timeout:10000});
   assert.equal(await p.locator('#hub58 a').count(),1);
   assert.equal(await p.locator('#hub58 a').getAttribute('href'),'https://doi.org/10.1234/test');
   await hit('Bilgisayar');
   await p.evaluate(async()=>{
     const c=document.createElement('canvas');c.width=c.height=64;
     const ctx=c.getContext('2d');ctx.fillStyle='red';ctx.fillRect(0,0,64,64);
     const dt=new DataTransfer();dt.items.add(new File([await new Promise(r=>c.toBlob(r))],'test.png',{type:'image/png'}));
     const file=document.querySelector('#hub58 input[type=file]');file.files=dt.files;file.dispatchEvent(new Event('change'));
   });
   await p.waitForFunction(()=>document.querySelector('#hub58 canvas')?.hidden===false,null,{timeout:5000});
   await p.evaluate(()=>{
     const c=document.querySelector('#hub58 canvas'),r=c.getBoundingClientRect();
     c.setPointerCapture=()=>{};
     c.onpointerdown({pointerId:1,clientX:r.left,clientY:r.top});
     c.onpointerup({pointerId:1,clientX:r.right,clientY:r.bottom});
   });
   await hit('Karart');
   assert.deepEqual(await p.evaluate(()=>[...document.querySelector('#hub58 canvas').getContext('2d').getImageData(8,8,1,1).data]),[0,0,0,255]);
   await hit('Sistem');await hit('Kişisel');
   await p.evaluate(()=>jarvisUltra.setGuest(true));
   assert.deepEqual(await p.evaluate(()=>[document.getElementById('hub58').open,SaturnHub.open(),document.getElementById('hub58').textContent.includes('Pencereyi incele')]),[false,false,false]);
   console.log('PASS '+BR+' · 58.0 görev aktarımı, taslak koruma, geri alma, 7 alan, tablo, DOI farkı, maske, misafir');
 }finally{await h.b.close()}
})().catch(e=>{console.error('FAIL merkez 58',e);process.exitCode=1});


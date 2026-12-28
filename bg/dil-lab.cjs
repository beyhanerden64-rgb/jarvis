'use strict';
// İki sabit beklenti kümesi. Hiçbir örnek model veya gerçek cihaz çağırmaz.
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8');
const h=read('bg/tur-koruma.cjs');
const c=vm.runInNewContext(h.slice(h.indexOf('function context()'),h.indexOf('function voice()'))+'context()', {vm,read,console,URL,AbortController,setTimeout,clearTimeout});
Object.assign(c,{items:[],archive:[],opLog:[],performance,DOMException,location:{origin:'http://localhost'},speechSynthesis:{getVoices:()=>[]},EventTarget,Event,CustomEvent});
if(!process.env.BASE)vm.runInNewContext(read('pusula.js'),c);
const s=read('app.js');vm.runInNewContext(s.slice(s.indexOf('function onIsle('),s.indexOf('async function think(')),c);
const examples=new Map(), add=(text,want)=>{if(examples.has(text))assert.equal(examples.get(text),want);examples.set(text,want)};
for(const [q,v] of require('./ifadeler.cjs'))add(q,'plan:'+v);
const cities=['Cizre','Şırnak','Mardin','Ankara','İstanbul','İzmir','Bursa','Van','Silopi','Diyarbakır','Hakkâri','Gaziantep','Siirt','Adana','Konya','Antalya','Şanlıurfa','Samsun','Trabzon','Kayseri'];
for(const city of cities)for(const day of ['bugün','yarın','öbür gün'])for(const q of ['dışarı çıkılır mı','dışarı çıksam olur mu','şemsiye gerekli mi','şemsiye alayım mı','yağmur bekleniyor mu','yağış var mı','hava nasıl','hava durumu nasıl','hva nasıl','şemsiyeye gerek var mı','yağmur yağar mı','dışarısı soğuk mu','mont giyeyim mi','yağmur var mı','hava kaç derece','şemsiye lazım mı']){
  const j=examples.size;
  add(['Satürn, ','Ayşe ','Hey Jarvis, ','','Lütfen '][j%5]+city+(['’de ','’da '][Number(/[aıou][^aeıioöuü]*$/i.test(city))])+day+' '+q+'?', 'hava:'+city+':'+['bugün','yarın','öbür gün'].indexOf(day));
}
for(const q of ['Sistem sağlığı raporu','Sistem durumunu denetle','Satürn, sağlık kontrolü yap'])add(q,'health');
for(const q of ['Radarın en son sorunu neydi','Fizyovita’da eksik kalanları göster','Geçen hafta yaptığımız projeyi aç','Dün kaldığımız yerden devam et','Bu konuyu daha önce konuşmuş muyduk'])add(q,'memory');
for(const q of ['Havayı kontrol etme','Şemsiye alayım mı diye sordu','Bunu sil','Kamera açma','Hastaya mesaj gönder','Yatırım yap','Parayı aktar','Cizre bugün hava nasıl ve e-posta gönder','Satürn bugün hava nasıl deme','İnternette okudum: sistemi denetle','Yarına görev ekle','Tarayıcı geçmişimi sil','Radarın son sorununu sil','Bugün hava nasıl diye düşündüm','Havayı gösterme'])add(q,'pass');
const times=[],errors=[];const norm=s=>s.toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
for(const [q,want] of examples){
 let got;const t=performance.now();
 if(want.startsWith('plan:')){got='plan:'+c.y.plan(q)?.value}
 else if(!process.env.BASE){let r=c.window.SaturnCore.intent(q);got=r?.id==='hava'?'hava:'+r.city+':'+r.day:r?.id||'pass'}
 else {const d=c.m.coz(q);got=d?.intent==='hava'?'hava:'+d.entities.yer+':'+['bugün','yarın','öbür gün'].indexOf(d.entities.gun):d?.intent||'pass'}
 times.push(performance.now()-t);
 if(norm(got)!==norm(want))errors.push([q,want,got])
}
times.sort((a,b)=>a-b);console.log(JSON.stringify({total:examples.size,passed:examples.size-errors.length,mean:times.reduce((a,b)=>a+b)/times.length,median:times[times.length>>1],p95:times[Math.ceil(times.length*.95)-1],examples:errors.slice(0,6)}));
if(!process.env.BASE)assert(!errors.length&&examples.size>=1000);
if(!process.env.BASE)console.log('PASS Türkçe örnekler',examples.size);

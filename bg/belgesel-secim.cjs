// Yerel sinema komutları, sahte arama kartları. Ağ ve medya erişimi yok.
'use strict';
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const read=file=>fs.readFileSync(require('node:path').resolve(__dirname,'..',file),'utf8');
const W=[], played=[], tasks=[], replies=[];
let q='',front=null;
const M={W,cur:()=>front,focus:w=>{front=w},maximize:w=>{w.on=true},
  ytHome:t=>{q=t;const w={type:'yth',lastQ:t,res:[],closed:false};W.push(w);return w},
  playYT:async(v,{w})=>{played.push(v.title);return {ok:false,w}}};
const c={window:{jarvisMedya:M},localCommand:()=>null,document:{addEventListener(){}},
  setInterval(){},setTimeout:fn=>tasks.push(fn),navigator:{},store:{get:(k,d)=>d,set(){}},console,
  addEventListener(){},bubble:(_,s)=>replies.push(s),fold:t=>t.toLocaleLowerCase('tr-TR').replace(/ı/g,'i').normalize('NFD').replace(/\p{M}/gu,'')};
vm.runInNewContext(read('cumle.js').slice(read('cumle.js').indexOf('window.jarvisAd =')),c);
vm.runInNewContext(read('sinema.js'),c);
const command=c.window.jarvisSinema.komut;
(async()=>{
 for(const s of ['bana bir uzay belgeseli bul.', 'Ayşe, güzel bir uzay belgeseli bul', 'Satürn, uzay hakkında bir belgesel ara']){
   q='';command(s);assert.equal(q,'uzay belgeseli');assert(front.on);
 }
 assert.equal(played.length,0);
 const w=front;assert.match(command('İkincisini aç'),/bekle|sürüyor/i);
 w.res=[{title:'bir'},{title:'iki'}];w.verified=true;
 assert(c.window.jarvisSinema.belgeselMi('2’yi aç'));
 assert.match(command('Üçüncüsünü aç'),/yok|bulunmuyor/);
 command('İkincisini aç');while(tasks.length)await tasks.shift()();
 assert.deepEqual(played,['iki']);assert(!replies.some(r=>/oynatılıyor/.test(r)));
 w.on=false;command('Nerede ekran oğlum? Yansıt ön ekrana.');assert(w.on);
 w.closed=true;front=null;
 assert(!c.window.jarvisSinema.belgeselMi('İkincisini aç'));
 assert(!c.window.jarvisSinema.belgeselMi('uzay belgeseli açma'));
 assert(!c.window.jarvisSinema.belgeselMi('uzay belgeseli nasıl yapılır?'));
 assert(!c.window.jarvisSinema.belgeselMi('hastamın telefonunu araştır sonra belgesel bul'));
 console.log('PASS Belgesel arama, sonuç sırası, ön ekran ve olumsuz ifadeler');
})().catch(e=>{console.error(e);process.exitCode=1});

// Geç kalan film aramasını yeni listenin yayımlanmasından sonra bitir.
(async()=>{
  const film=read('sinema.js'), news=read('news.js');
  const extract=(s,start,end)=>{const i=s.indexOf(start),j=s.indexOf(end,i+1);assert(i>=0&&j>i);return s.slice(i,j)};
  const data=new Map(), empty=async()=>[];
  let finish;
  const x={nesil:0,listeNo:0,calisan:null,ytBul:empty,neredeIzlenir:empty,jf:()=>false,pc:async()=>false,
    dongu:async()=>({D:[]}),S:{get:(k,d)=>data.get(k)??d,set:(k,v)=>data.set(k,v)},F:s=>s,
    benzer:()=>new Promise(r=>{finish=r}),turListe:empty};
  vm.runInNewContext(extract(film,'async function bul(q,','\n  }')+'\n  }\n'+
    extract(film,'const SABIT =','async function benzer(')+
    extract(film,'const onerMetin =','async function nerede('),x);
  const old=x.bul('eski',{kimlik:{tur:'dizi',ad:'eski',commons:[],arsiv:[]}});
  await new Promise(r=>setImmediate(r));
  assert.match(x.oneriListesi(['bilim kurgu']),/2\. The Last Man on Earth/);
  finish([{ad:'geç gelen öneri'}]);assert.equal(await old,null);
  assert.equal(data.get('oneri').L[1].ad,'The Last Man on Earth');
  let ticks=0,alerts=0;
  const n={store:{get:()=>[],set(){}},opt:()=> '1',translate:async x=>x,window:{},
    short:s=>s,fmt:()=>'',bubble:()=>{alerts++;return {}},addLinks(){},setTimeout(f){ticks++; f()},
    document:{querySelector:()=>ticks<2?{getClientRects:()=>[1]}:null}};
  vm.runInNewContext(extract(news,'async function alertCheck(items)','let first = true;'),n);
  await n.alertCheck([{url:'test',breaking:true}]);assert.equal(ticks,2);assert.equal(alerts,1);
  console.log('PASS Geç gelen film önerileri ve konu sorusu sırasında haber');
})().catch(e=>{console.error(e);process.exitCode=1});

// İkinci sıra, izleme geçmişi veya önbellekteki sıralama değişse bile ekranda görünen filmdir.
{
  const data=new Map();
  const sandbox={...c,window:{jarvisMedya:{cur:()=>null}},localCommand:()=>null,
    setTimeout(){},store:{get:(k,d)=>data.get(k)??d,set:(k,v)=>data.set(k,v)}};
  vm.runInNewContext(read('sinema.js'),sandbox);
  const komut=sandbox.window.jarvisSinema.komut, filmler=['Metropolis','The Last Man on Earth','Plan 9 from Outer Space'];
  for(const izlenen of ['',...filmler]) for(let s=0;s<3;s++){
    data.clear();
    if(izlenen)data.set('sinema.gecmis',[{ad:izlenen}]);
    if(s)data.set('sinema.turler',{'bilim kurgu':{at:Date.now(),L:filmler.slice(s).concat(filmler.slice(0,s)).map(ad=>({ad}))}});
    const ekran=komut('bilim kurgu filmi öner'), ac=komut('2’yi aç');
    const ad=ekran.split('\n').find(x=>x.startsWith('2. ')).slice(3).split(' (')[0].split(' —')[0];
    assert.equal(ac,'🎬 '+ad+' açılıyor…');
  }
  console.log('PASS 12 farklı geçmiş ve sıralamada ikinci film');
}

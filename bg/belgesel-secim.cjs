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

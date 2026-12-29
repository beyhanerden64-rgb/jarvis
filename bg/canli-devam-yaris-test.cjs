'use strict';
const vm=require('node:vm'), fs=require('node:fs'), assert=require('node:assert/strict');
const source=fs.readFileSync(process.argv[2]||require('node:path').join(__dirname,'../live.js'),'utf8');
// Test-only access in a separate VM; never part of the application bundle.
const marker='  window.jarvisLive = {';
assert.equal(source.split(marker).length,2);
const instrumented=source.replace(marker,'  window.__test={ set:s=>S=s, get:()=>S, flush:flushUser, stopPlayback };\n'+marker);
function harness(){
 const sends=[],timers=[],starts=[],stops=[],bubbles=[],noop=()=>{},win={};
 const el=()=>({children:[],append:noop,after:noop,closest:el,setAttribute:noop,dataset:{},classList:{add:noop,remove:noop}});
 const audio={currentTime:10,destination:{},createBufferSource(){return {connect:noop,start(at,off){starts.push({source:this,at,off})},stop(){stops.push(this)}}}};
 const s={out:audio,ready:true,ws:{send:m=>sends.push(m)},sources:new Set(),playAt:0,userText:'',aiText:'',turnTamam:false,duraklat:{parts:[{buf:{duration:1},off:0.25},{buf:{duration:1},off:0}],metin:'Yarım kalan cümle',tam:false,t:Date.now()}};
 const env={window:win,document:{addEventListener:noop,querySelectorAll:()=>[],createElement:el,head:el()},navigator:{userAgent:'Test'},localStorage:{getItem:()=>null,removeItem:noop},store:{get:(_,d)=>d,set:noop},phase:'listening',setPhase:noop,addEventListener:noop,setInterval:noop,setTimeout:(f,ms)=>{timers.push({f,ms});return timers.length},clearTimeout:noop,logOp:noop,el,localCommand:noop,Option:class{},bubble:(kind,msg)=>{bubbles.push([kind,msg]);return {el:{}}},$:el};
 vm.runInNewContext(instrumented,env);win.__test.set(s);
 win.jarvisOtoCekirdek={kontrolMu:t=>/^(devam et|dur)$/.test(t),yakala:t=>/^(devam et|dur)$/.test(t)};
 win.jarvisMerkez={canli:t=>{if(t==='devam et'){win.jarvisLive.devamEt();return '▶ Sürdürüyorum…'}if(t==='dur'){win.jarvisLive.duraklat();return '⏸ Bekliyorum'}if(t==='yerel komut')return 'Yerel sonuç';return null}};
 const flush=t=>{s.userText=t;win.__test.flush()};
 return {win,s,audio,sends,timers,starts,stops,bubbles,flush};
}
const tests=[
 ['40 konumda iki kez dur ve devam',()=>{for(let i=0;i<40;i++){
   const h=harness();h.flush('devam et');h.audio.currentTime+=.06+i*.025;
   h.flush('dur');const k=h.s.duraklat;assert.ok(k.parts.length);
   h.flush('dur');assert.equal(h.s.duraklat,k);
   const n=h.starts.length;h.flush('devam et');
   assert.equal(h.starts.length-n,k.parts.length);assert.equal(h.starts[n].off,k.parts[0].off);
 }}],
 ['yeni soru ve yerel komut 40 konumda eski kesintiyi geri getirmez',()=>{
   for(const cmd of ['yeni soru','yerel komut'])for(let i=0;i<40;i++){
    const h=harness();h.flush('devam et');h.audio.currentTime+=.06+i*.025;
    h.win.__test.stopPlayback();h.flush(cmd);h.flush('dur');
    const n=h.starts.length;h.flush('devam et');assert.equal(h.starts.length,n);assert.equal(h.s.sources.size,0);
   }
 }],
 ['sunucu sözü kestiğinde dur komutu kalan sesi saklar',()=>{
   const h=harness();h.flush('devam et');h.audio.currentTime+=.25;
   h.win.__test.stopPlayback();h.flush('dur');h.flush('devam et');assert.equal(h.s.sources.size,2);
 }],
 ['durakladığında yeni soru bekleyen yanıtı bırakır',()=>{
   const h=harness();h.flush('yeni soru');assert.equal(h.win.jarvisLive.devamEt(),false);assert.equal(h.starts.length,0);
 }],
 ['devam komutu yeni ses kuyruğunu durdurmaz',()=>{const h=harness();h.flush('devam et');assert.equal(h.starts.length,2);assert.equal(h.stops.length,0);assert.equal(h.s.sources.size,2);assert.equal(h.starts[0].off,.25);assert.ok(h.starts[1].at>=h.starts[0].at+.75)}],
 ['yarım cevap yalnız bir kez tamamlanır',()=>{const h=harness();h.flush('devam et');const t=h.timers[0];t.f();t.f();assert.equal(h.sends.filter(x=>x.includes('BAŞTAN BAŞLAMA')).length,1)}],
 ['yeni soru eski tamamlama isteğini iptal eder',()=>{const h=harness();h.win.jarvisLive.devamEt();const t=h.timers[0];h.flush('yeni soru');t.f();assert.equal(h.sends.length,0)}],
 ['ikinci dur ve devam eski zamanlayıcıyı geçersiz kılar',()=>{const h=harness();h.win.jarvisLive.devamEt();const t=h.timers[0];h.audio.currentTime+=.2;h.win.jarvisLive.duraklat();h.win.jarvisLive.devamEt();t.f();assert.equal(h.sends.length,0);h.timers.at(-1).f();assert.equal(h.sends.length,1)}],
 ['normal yerel komut eski ses kuyruğunu keser',()=>{const h=harness();h.win.jarvisLive.devamEt();h.flush('yerel komut');assert.equal(h.stops.length,2);assert.equal(h.s.sources.size,0);h.timers[0].f();assert.equal(h.sends.length,0)}],
 ['oturum değişince eski zamanlayıcı hiçbir istek göndermiyor',()=>{const h=harness();h.win.jarvisLive.devamEt();h.win.__test.set(null);h.timers[0].f();assert.equal(h.sends.length,0)}],
 ['tam yanıt için modele ek istek gönderilmiyor',()=>{const h=harness();h.s.duraklat.tam=true;h.win.jarvisLive.devamEt();assert.equal(h.timers.length,0);assert.equal(h.starts.length,2)}],
 ['ikinci duraklatmada eski ses konumu geriye gitmiyor',()=>{const h=harness();h.win.jarvisLive.devamEt();h.win.jarvisLive.duraklat();h.win.jarvisLive.devamEt();assert.equal(h.starts[2].off,.25)}]
];
let failures=0;
for(const [label,test]of tests){try{test();console.log('PASS '+label)}catch(e){failures++;console.error('FAIL '+label+' : '+e.message)}}
console.log((tests.length-failures)+'/'+tests.length+' VM regresyonu (donanım/gerçek model testi değil)');process.exitCode=failures?1:0;

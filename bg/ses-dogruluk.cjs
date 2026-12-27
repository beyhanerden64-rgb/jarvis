// Yalnızca yerel işlevler. Sahte cihaz ve ağ, gerçek mikrofon veya kota kullanılmaz.
'use strict';
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
process.chdir(require('node:path').resolve(__dirname,'..'));
function parca(file, start, end) {
  const s = fs.readFileSync(file + '.js','utf8'), a = s.indexOf(start), b = s.indexOf(end,a+start.length);
  assert(a>=0 && b>a,file+' test sınırı değişti');
  return s.slice(a,b);
}
const kontrol = (ok,ad) => { console.log((ok?'PASS ':'FAIL ')+ad); if (!ok) process.exitCode=1; };
(async()=>{
 const v = vm.runInNewContext(parca('asistan','function sesDurumu(', 'function voiceRec(')+';sesDurumu');
 for(const [msg,expected] of [['','bos'],['Komut bulunamadı','hata'],['Böyle bir komut yok','hata'],['Anlamadım','hata'],['Tamam.','yanit'],['Açılıyor…','yanit']])
   kontrol(v(msg)===expected, 'Yanıt sınıfı '+(msg||'boş'));
 const rows=[], ui={chat:{messages:[{role:'user',content:'önceki'}]},$:()=>({querySelectorAll:()=>[]}),bubble:()=>rows.push(ui.window.jarvisGecmisBasiliyor),window:{}};
 vm.runInNewContext(parca('app','function renderChat()', '\n}')+'\n}\nrenderChat()',ui);
 kontrol(rows[0]===true&&!ui.window.jarvisGecmisBasiliyor,'Geçmiş tekrar çizilince yeni tur sayılmaz');
 const ctx={window:{},navigator:{mediaDevices:{getUserMedia(){}}},Error,DOMException};
 const hub=vm.runInNewContext('({'+parca('audiohub','async mic()', '// PCM yakalama')+'})',ctx);
 let requests=0,stopped=0,resolve;
 const stream=()=>{const track={readyState:'live',stop(){stopped++}};return {getTracks:()=>[track],getAudioTracks:()=>[track]}};
 hub.iste=()=>{requests++;return new Promise(res=>{resolve=res})};
 const a=hub.mic(),b=hub.mic(),first=stream();resolve(first);
 kontrol(await a===first&&await b===first&&requests===1,'İki talep tek mikrofon açar');
 hub.releaseMic();const next=hub.mic();hub.releaseMic();resolve(stream());
 await assert.rejects(next);kontrol(stopped===2&&!hub.stream,'İptalden sonra gelen mikrofon serbest');
 const third=hub.mic(),current=stream();resolve(current);await third;
 first.getAudioTracks()[0].onended();kontrol(hub.stream===current,'Eski track yeni kaydı kapatmaz');
 const retry=vm.runInNewContext(parca('direct','function sesBekle(', 'async function geminiTts(')+';sesBekle');
 kontrol(retry('75')===75 && retry(null)===900 && retry(new Date(Date.now()+120000).toUTCString())>=118,'Ses kotası saniye ve tarih');
 const w={window:{jarvisSorun:{yaz:()=>{}}},setPhase:()=>{},server:{stt:true},Date, tanimaKapali:0, Recognition:class{start(){} abort(){}},JarvisWakeGate:class{},setting:k=>k==='autoListen'?'1':'auto',$:()=>({hidden:true}),voiceSession:{active:false},recorder:{active:false},answering:false,document:{hidden:false},player:{speaking:false},setTimeout:()=>{}};
 const wake=vm.runInNewContext(parca('app','const wake = {','// Resume listening')+';wake',w);
 wake.start();wake.rec.onerror({error:'audio-capture'});
 kontrol(!wake.rec&&!wake.enabled()&&w.tanimaKapali>Date.now(),'Yakalama hatası otomatik dinleme döngüsünü durdurur');
})().catch(e=>{console.error(e);process.exitCode=1});

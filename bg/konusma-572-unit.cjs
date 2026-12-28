// Ürün live.js fonksiyonlarını sahte, deterministik AudioContext saatiyle çalıştırır.
// Bu test fiziksel cihaz/gerçek Gemini kanıtı değildir.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), assert = require('node:assert/strict');
const code = fs.readFileSync(path.join(__dirname, '..', 'live.js'), 'utf8');
const part = (a,b) => code.slice(code.indexOf(a), code.indexOf(b, code.indexOf(a)));
const starts = [], stops = [], messages = [], timers = new Map(); let timer = 0;
const audio = { currentTime: 10, state: 'running', destination: {}, createBufferSource(){return {connect(){},start(at,off=0){starts.push({m:this.buffer.m,at,off});},stop(at){stops.push({m:this.buffer.m,at});}};} };
const sandbox = { window: {}, setTimeout(fn){timers.set(++timer,fn); return timer;},clearTimeout(id){timers.delete(id);},setPhase(){},context(text){messages.push(text);}, S:null };
vm.createContext(sandbox);
vm.runInContext(part('  const kalanAl =', '\n\n  /* ---------- 52.11') + '\n' + part('  function duraklat()', '  window.jarvisLive ='),sandbox);
// Yeni sürümdeki yardımcıyı, varsa aynı üretim kodundan bağla.
if(code.includes('  const iptalDevam =')) vm.runInContext(part('  const iptalDevam =', '  const kalanAl ='),sandbox);
const call = fn => vm.runInContext(fn+'()', sandbox);
const flushTimers = () => {const pending=[...timers.values()]; timers.clear(); for(const f of pending)f();};
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8, a+' != '+b);
const seed=()=>{audio.currentTime=10.388; audio.state='running'; timers.clear();starts.length=stops.length=messages.length=0; sandbox.S={out:audio,sources:new Set([1,2,3].map((m)=>({buffer:{m,duration:.5},__at:10+(m-1)*.5,stop(at){stops.push({m,at});}}))),aiText:'Yemen’den sonra',turnTamam:false,ready:true,playAt:11.5};};
const test=(name,fn)=>{fn();console.log('PASS '+name);};
test('ilk parça 0,388 saniyede kesilirse baştan başlamaz; tüm sonraki parçalar sıfırdan',()=>{seed();const r=call('duraklat');near(r.saniye,1.112);assert.equal(stops.length,3);stops.forEach(x=>near(x.at,10.388));call('devamEt');assert.equal(starts[0].m,1);near(starts[0].off,.388);assert.deepEqual(starts.slice(1).map(x=>[x.m,x.off]),[[2,0],[3,0]]);});
test('iki ardışık dur komutu kayıtlı konumu silmez',()=>{seed();const r=call('duraklat');near(call('duraklat').saniye,r.saniye);call('devamEt');near(starts[0].off,.388);});
test('ileri ses saati oynatılmış parçaları atlar',()=>{seed();audio.currentTime=10.8;call('duraklat');call('devamEt');assert.equal(starts[0].m,2);near(starts[0].off,.3);});
test('ses saati askıdayken duvar zamanlayıcısı modele devam isteği göndermez',()=>{seed();call('duraklat');call('devamEt');audio.state='suspended';flushTimers();assert.equal(messages.length,0);assert.equal(timers.size,1);audio.state='running';audio.currentTime=12;flushTimers();assert.equal(messages.length,1);assert.match(messages[0],/Yemen/);});
test('yeniden dur/devam: eski zamanlayıcı iptal, ilk konum ve asıl yarım metin korunur',()=>{seed();call('duraklat');call('devamEt');const first=starts[0];sandbox.S.aiText='Peki';sandbox.S.turnTamam=true;audio.currentTime=first.at-.01;call('duraklat');assert.equal(timers.size,0);call('devamEt');near(starts[3].off,.388);audio.currentTime=15;flushTimers();assert.equal(messages.length,1);assert.match(messages[0],/Yemen/);assert.doesNotMatch(messages[0],/Peki/);});
test('yeni kesinti eski zamanlayıcıyı kaldırır; eski cevap kendiliğinden dönmez',()=>{seed();call('duraklat');call('devamEt');call('stopPlayback');audio.currentTime=16;flushTimers();assert.equal(messages.length,0);assert.equal(timers.size,0);});
console.log('6/6 deterministik ses saati kontrolü geçti');

// Cihaz ya da ağa erişmeden gerçek komut yönlendiricisini denetler.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),test=require('node:test');
const source=fs.readFileSync(__dirname+'/../eylem.js','utf8');
const plus=fs.readFileSync(__dirname+'/../plus.js','utf8');
const reason=vm.runInNewContext('('+plus.slice(plus.indexOf('function opReason('),plus.indexOf('function opReport('))+')');
const tick=()=>new Promise(r=>setImmediate(r));
function deferred(){let resolve,reject;let p=new Promise((a,b)=>{resolve=a;reject=b});return {p,resolve,reject}}
function stream(empty=false){
  const track={readyState:'live',stop(){this.readyState='ended'},getSettings(){return {facingMode:'user'}}};
  return {track,getVideoTracks:()=>empty?[]:[track],getTracks:()=>[track]};
}
function setup(opts={}){
  const s=stream(), calls=[], videos=[], notes=[], tools={};
  const env={window:{},TOOLS:tools,localCommand:()=>null,document:{body:{append(e){e.isConnected=true}}},
    navigator:{mediaDevices:{getUserMedia:async req=>{calls.push(req);return opts.get?opts.get():s},enumerateDevices:async()=>opts.list?opts.list():[]}},
    setTimeout:(fn,n)=>{if(n===900 && opts.wait)return opts.wait(fn);setImmediate(fn)},
    bubble:(who,v)=>notes.push(v),
    el(tag){const e={style:{},isConnected:false,remove(){this.isConnected=false}};
      if(tag==='video'){Object.assign(e,{videoWidth:640,videoHeight:480,readyState:2},opts.video);videos.push(e)}return e}};
  vm.runInNewContext(source,env);
  return {api:env.window.jarvisEylem,cmd:env.localCommand,s,calls,videos,notes,tools};
}
test('ön kamera yalnız geçerli kareyle hazır',async()=>{
 const {api,s,calls,cmd}=setup();assert.match(await api.camOpen({facing:'user'}),/640×480/);assert(api.isOpen());assert.equal(calls[0].audio,false);
 assert.match(cmd('Kamerayı kapat'),/kapatıldı/);assert(!api.isOpen());assert.equal(s.track.readyState,'ended');
});
for(const video of [{videoWidth:0},{videoHeight:0},{readyState:1}])test('eksik kare '+JSON.stringify(video),async()=>{
 const {api,s}=setup({video});await assert.rejects(api.camOpen(),/görüntüsü gelmedi/);assert(!api.isOpen());assert.equal(s.track.readyState,'ended');
 assert.equal(api.stat().son.length,1);assert.equal(api.stat().son[0].ok,false);assert.equal(api.stat().son[0].d,'FrameTimeout');
});
test('izsiz akışta temizle',async()=>{
 const s=stream(true),{api}=setup({get:()=>s});await assert.rejects(api.camOpen(),/başlamadı/);assert.equal(s.track.readyState,'ended');assert.equal(api.stat().son[0].d,'NoVideoTrack');
});
test('açılış başlamadan kapat',async()=>{
 const {cmd,calls}=setup();cmd('kamera aç');assert.match(cmd('kamerayı durdur'),/kapatıldı/);await tick();assert.equal(calls.length,0);
});
test('izin beklerken kapat ve geç akışı durdur',async()=>{
 const d=deferred(),{cmd,api,s}=setup({get:()=>d.p});const p=api.camOpen();assert.match(cmd('kamera kapat'),/kapatıldı/);d.resolve(s);
 assert.equal(await p,'');assert.equal(s.track.readyState,'ended');assert(!api.isOpen());assert.equal(api.stat().son.length,0);
});
test('iptal sonrası geç ret hata sayılmaz',async()=>{
 const d=deferred(),{api}=setup({get:()=>d.p});const p=api.camOpen();api.camClose();d.reject({name:'NotAllowedError'});assert.equal(await p,'');assert.equal(api.stat().son.length,0);
});
test('izin reddinde neden kaydedilir',async()=>{
 const {api}=setup({get:()=>Promise.reject({name:'NotAllowedError'})});await assert.rejects(api.camOpen(),/izni verilmedi/);assert.equal(api.stat().son[0].d,'NotAllowedError');
});
test('geciken ilk izin ikinci kamerayı değiştirmez',async()=>{
 const d=deferred(),old=stream(),next=stream();let n=0;const {api}=setup({get:()=>n++?next:d.p});const first=api.camOpen();await api.camOpen();d.resolve(old);assert.equal(await first,'');assert.equal(old.track.readyState,'ended');assert.equal(next.track.readyState,'live');assert(api.isOpen());assert.equal(api.stat().son.length,1);
});
test('çekim sırasında kapatma başka kameraya geçmez',async()=>{
 let resume;const {tools,api}=setup({wait:f=>resume=f});let p=tools.fotograf_cek.run([]);await tick();assert(resume);api.camClose();resume();assert.match(await p,/iptal/);assert.equal(api.stat().foto,0);
});
test('kamera değiştirirken kapatma',async()=>{
 const d=deferred(),{api,calls}=setup({list:()=>d.p});const p=api.switchCam();api.camClose();d.resolve([]);assert.equal(await p,'');assert.equal(calls.length,0);
});
test('yanlış hata nedeni ve gizli ayrıntı gösterilmez',()=>{
 for(const [result,pat] of [['FrameTimeout',/gelmedi/],['NotAllowedError',/engellendi/],['NotFoundError',/bulunamadı/],['NotReadableError',/okunamadı/],['TrackEnded',/akışı yok/]]){
   const row={tool:'eylem:kamera',result};assert.match(reason(row),pat);assert.match(reason({...row,kapali:true}),/gizli/);
 }
});

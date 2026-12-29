'use strict';
// Production scripts are executed unchanged in Node VM; browser APIs, camera and permissions are fakes.
const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..'),read=f=>readFileSync(path.join(root,f),'utf8');
const tick=()=>new Promise(r=>setImmediate(r)),state=new Map(),notes=[],calls=[],listeners=new Map(),observers=new Set();
class Element {
 constructor(tag,props={},...kids){this.tagName=tag;Object.assign(this,props);this.children=[];this.append(...kids)}
 append(...kids){for(const k of kids){if(k instanceof Element)k.parent=this;this.children.push(k)}}
 remove(){if(this.parent){this.parent.children=this.parent.children.filter(x=>x!==this);this.parent=null;for(const fn of observers)queueMicrotask(fn)}}
 get isConnected(){return this===body||!!this.parent?.isConnected}
 addEventListener(k,fn){this['on'+k]=fn}
 get textContent(){return this._text??this.children.map(x=>typeof x==='string'?x:x.textContent).join('')}
 set textContent(t){this._text=t;this.children=[]}
 querySelector(s){return search(this,x=>s[0]==='#'?x.id===s.slice(1):s[0]==='.'?String(x.class??'').split(' ').includes(s.slice(1)):x.tagName===s)}
 play(){return Promise.resolve()}
}
function search(n,p){if(n instanceof Element){if(p(n))return n;for(const k of n.children){const x=search(k,p);if(x)return x}}return null}
const body=new Element('body'),drawer=new Element('aside'),log=new Element('div');body.append(drawer);drawer.append(log);log.hidden=true;
const bubble=(kind,t)=>{const el=new Element('div',{},new Element('span',{},t));notes.push({kind,t,el});log.append(el);return {el,body:el.children[0]}};
const sandbox={console,Date,performance,setTimeout,clearTimeout,setImmediate,document:{body,hidden:false,createElement:t=>new Element(t),querySelector:s=>body.querySelector(s),getElementById:s=>body.querySelector('#'+s)},screen:{orientation:{type:'portrait-primary'}},navigator:{onLine:true,mediaDevices:{}},store:{get:(k,d)=>state.has(k)?state.get(k):d,set:(k,v)=>state.set(k,v)},TOOLS:{},TOOL_GROUPS:[],toolsPrompt:()=>'',localCommand:()=>null,bubble,note:t=>bubble('note',t),openDrawer:p=>{calls.push('drawer:'+p);log.hidden=false},fold:s=>s.toLocaleLowerCase('tr-TR').replace(/[çğıöşü]/g,c=>({ç:'c',ğ:'g',ı:'i',ö:'o',ş:'s',ü:'u'})[c]),el:(...args)=>new Element(...args),Option:class extends Element{constructor(t,v){super('option',{value:v},t)}},addEventListener:(k,f)=>{if(!listeners.has(k))listeners.set(k,new Set());listeners.get(k).add(f)},removeEventListener:(k,f)=>listeners.get(k)?.delete(f),requestAnimationFrame:()=>{},MutationObserver:class{constructor(fn){this.fn=fn}observe(){observers.add(this.fn)}disconnect(){observers.delete(this.fn)}},DOMException};
sandbox.window=sandbox;const c=vm.createContext(sandbox);
for(const f of ['algi.js','beden.js','beden2.js'])vm.runInContext(read(f),c,{filename:f});
let ok=0;async function test(t,fn){await fn();ok++;console.log('PASS '+t)}
const permission=(o,m)=>{for(const [k,s]of [['DeviceOrientationEvent',o],['DeviceMotionEvent',m]]){if(s==='missing'){sandbox[k]=undefined;continue}const C=()=>{};if(s!=='no_prompt')C.requestPermission=()=>{calls.push(k);return s==='interaction'?Promise.reject(new DOMException('Gesture','NotAllowedError')):Promise.resolve(s)};sandbox[k]=C}};
const cmd=async q=>{sandbox.localCommand(q);await tick();return notes.at(-1).t};
const event=(k,e)=>{for(const f of listeners.get(k)||[])f(e)};
const A=sandbox.jarvisAlgi,B=sandbox.jarvisBeden2;
(async()=>{
 await test('nesne: kapanıştan sonra kamera açılmaz',async()=>{
  let done,count=0;sandbox.navigator.mediaDevices.getUserMedia=()=>new Promise(r=>{done=r});
  const p=A.view('nesne');A.closeView();done({getTracks:()=>[{stop:()=>count++}]});
  await p;assert.equal(count,1);delete sandbox.navigator.mediaDevices.getUserMedia;
 });
 assert.equal(typeof B._examClose,'function','Panel açılmadan da kapatma işlemi tanımlı olmalı');
 B._examClose();
 await test('reddedilen hareket izni ayrı',async()=>{calls.length=0;permission('granted','denied');assert.match(await cmd('hareket izni'),/Hareket: izin reddedildi/);assert.deepEqual(calls,['DeviceMotionEvent'])});
 await test('pusula ve hareket sonuçları farklı',async()=>{calls.length=0;permission('denied','granted');assert.match(await cmd('sensör izni'),/Pusula: izin reddedildi.*Hareket: izin verildi/);assert.deepEqual(calls,['DeviceOrientationEvent','DeviceMotionEvent'])});
 await test('izin verilmesi ölçüm kanıtı değil',async()=>{permission('granted','granted');assert.match(await cmd('pusula izni'),/izin verildi; veri henüz ölçülmedi/)});
 await test('destek yok ve izin arayüzü yok ayrımı',async()=>{permission('no_prompt','missing');assert.match(await cmd('sensör izni'),/ayrı izin isteme arayüzü yok.*desteklenmiyor/)});
 await test('etkileşim gerektiğinde panel açılır ve yeniden izin alınır',async()=>{calls.length=0;permission('granted','interaction');assert.match(await cmd('hareket izni'),/doğrudan düğmeye dokunmak gerekiyor/);assert.equal(log.hidden,false);assert(calls.includes('drawer:log'));const btn=search(notes.at(-1).el,n=>n.tagName==='button'&&n.textContent==='Sensör iznini iste');assert(btn);sandbox.DeviceMotionEvent.requestPermission=()=>Promise.resolve('granted');btn.onclick();await tick();assert.match(notes.at(-1).t,/Hareket: izin verildi/);assert.equal(btn.disabled,false)});
 await test('geçersiz pusula ve ivme verileri reddedilir',async()=>{A.setHeading(null);event('deviceorientation',{webkitCompassHeading:-1,absolute:false,alpha:null});assert.equal(A.headingNow(),null);event('deviceorientation',{webkitCompassHeading:90});assert.equal(A.headingNow(),90);const r=A.sensors(25);for(let i=0;i<6;i++)event('devicemotion',{accelerationIncludingGravity:{x:1,y:undefined,z:NaN}});const text=await r;assert.match(text,/Hareket algılayıcısı: veri yok/);assert.doesNotMatch(text,/NaN|Infinity/);assert.equal(listeners.get('devicemotion')?.size,0)});
 await test('geçerli ölçüm ve zaman aşımında dinleyici temizliği',async()=>{sandbox.navigator.getBattery=()=>new Promise(()=>{});const r=A.sensors(25);for(let i=0;i<6;i++)event('devicemotion',{accelerationIncludingGravity:{x:0,y:0,z:9.8}});assert.match(await r,/Hareket: sarsıntı 0\.00 m\/s² · eğim 0°/);assert.equal(listeners.get('devicemotion')?.size,0)});
 const start=box=>box.querySelector('#bd2Start').onclick(),close=box=>search(box,n=>n.tagName==='button'&&n.textContent==='Kapat').onclick();
 await test('postür: kamera ve eğim izni reddi',async()=>{permission('granted','denied');sandbox.navigator.mediaDevices.getUserMedia=()=>Promise.reject(new DOMException('Test','NotAllowedError'));const box=B.examPanel();await start(box);assert.match(box.querySelector('#bd2Out').textContent,/Kamera açılamadı/);assert.equal(B.lvl.on,false);assert.equal(B.lvl.t,0);close(box)});
 const reqs=[],stopped=[];permission('granted','granted');sandbox.navigator.mediaDevices.getUserMedia=()=>new Promise(r=>{const n=reqs.length;reqs.push(()=>r({getTracks:()=>[{stop:()=>stopped.push(n)}]}))});
 await test('postür: kapanan panelin geç kamera oturumu temizlenir',async()=>{const box=B.examPanel(),pending=start(box);await tick();close(box);reqs[0]();await pending;assert.deepEqual(stopped,[0]);assert.equal(B.lvl.on,false);B._examClose();assert.deepEqual(stopped,[0])});
 await test('postür: yeni panel eski kamera iznini iptal eder',async()=>{const a=B.examPanel(),p=start(a);await tick();const b=B.examPanel(),q=start(b);await tick();reqs[1]();await p;assert.equal(a.isConnected,false);assert.equal(b.isConnected,true);assert.deepEqual(stopped,[0,1]);close(b);reqs[2]();await q;assert.deepEqual(stopped,[0,1,2])});
 await test('postür: geç verilen sensör izni kapalı oturumu yeniden açmaz',async()=>{let resolve;sandbox.DeviceMotionEvent.requestPermission=()=>new Promise(r=>{resolve=r});const box=B.examPanel(),p=start(box);await tick();close(box);resolve('granted');reqs[3]();await p;await tick();event('devicemotion',{accelerationIncludingGravity:{x:0,y:9.8,z:0}});assert.equal(B.lvl.on,false);assert.equal(B.lvl.t,0);assert.deepEqual(stopped,[0,1,2,3]);assert.equal(listeners.get('devicemotion')?.size,0)});
 await test('postür: dışarıdan panel kaldırılınca aktif kamera temizlenir',async()=>{permission('granted','granted');let modelResolve;sandbox.jarvisBeden.engine=()=>new Promise(r=>{modelResolve=r});const box=B.examPanel(),pending=start(box);await tick();reqs[4]();await tick();assert.equal(B._exam.stream!==null,true);box.remove();await tick();assert.deepEqual(stopped,[0,1,2,3,4]);assert.equal(B.lvl.on,false);assert.equal(B._exam.closed,true);modelResolve(null);await pending});
 await test('postür: sayfa kapanışı geç kamera isteğini temizler',async()=>{const box=B.examPanel(),pending=start(box);await tick();event('pagehide',{});reqs[5]();await pending;assert.equal(box.isConnected,false);assert.equal(B.lvl.on,false);assert.deepEqual(stopped,[0,1,2,3,4,5])});
 await test('mevcut geometri ve yürüyüş öz-sınaması',async()=>{const r=await B.selfTest();assert.equal(r.ok,r.n,JSON.stringify(r.R.filter(x=>!x.ok)));console.log('  '+r.ok+'/'+r.n+' alt senaryo')});
 console.log('SONUÇ: '+ok+'/15; Node VM, denetimli taklitler; fiziksel veya tarayıcı E2E kanıtı değil.');
})().catch(e=>{console.error('FAIL',e.stack);process.exitCode=1});

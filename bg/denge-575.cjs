'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
process.chdir(require('node:path').join(__dirname,'..'));
const read=f=>fs.readFileSync(f,'utf8');
function cut(f,a,b){const s=read(f),i=s.indexOf(a),j=s.indexOf(b,i+1);assert(i>=0&&j>i,a);return s.slice(i,j)}
const cases=[];
function test(name,f){cases.push([name,f])}
test('Algoritma yaz: geç açılan site başlığı konu olmaz',()=>{
 const k=read('komuta.js');
 const src=cut('komuta.js','  const KENDI','  function target');
 const entry={closed:false,el:{classList:{contains:()=>false}},type:'web',mode:'merkez',title:'⚙ sahibinden.com — işlem merkezi',url:'https://sahibinden.com'};
 const env={M:()=>({W:[entry]}),lastAi:()=>'',lastUser:()=>''};
 const ctx=vm.runInNewContext(src+'ctx',env);
 assert.equal(ctx().sayfa,null);
 entry.mode='reader';assert.equal(ctx().sayfa.ad,entry.title);
 const all=cut('komuta.js','  const KONU =','  /* 56.0.1');
 const pick=vm.runInNewContext(all+cut('komuta.js','    const go =','    const modeBtn')+'go',{inp:{value:'',focus(){}},sor:{replaceChildren(x){this.x=x}},calistir:()=>assert.fail(),w:{body:{}},short:s=>s,ctx,el:(tag,attrs,...kids)=>{if(tag==='button')assert(!kids.join('').includes('sahibinden'));return {tag,attrs,kids}}});
 pick('Algoritma yaz','algoritma yaz');
});
test('Türkçe ses: eski motorun bitişi yeni sesi kesmez',()=>{
 const src=cut('voice-engine.js','class JarvisSpeechPlayer','if (typeof module');
 const Player=vm.runInNewContext(src+'JarvisSpeechPlayer',{navigator:{onLine:false}});
 const played=[],voices=[{lang:'tr-TR',name:'Online',voiceURI:'o',localService:false},{lang:'tr-TR',name:'Cihaz',voiceURI:'c',localService:true},{lang:'tr-TR',name:'Yerel',voiceURI:'y',localService:true}];
 const synth={speak:u=>played.push(u),getVoices:()=>voices};
 const p=Object.assign(Object.create(Player.prototype),{synth,status(){},timers:{setTimeout:()=>1,clearTimeout(){}},startKeepAlive(){},stopKeepAlive(){},UtteranceClass:class{constructor(text){this.text=text}}});
 let n=0;const u={lang:'tr-TR',text:'deneme',onend:()=>n++};
 p.browserSpeak(u);assert.equal(u.voice.localService,true);
 const ended=u.onend;
 u.onerror({error:'synthesis-failed'});assert.equal(played.length,2);
 ended();assert.equal(n,0);
 played[1].onstart();played[1].onend();assert.equal(n,1);
});
test('eşitlemede uzak pencerenin dışındaki yerel konuşmalar korunur',()=>{
 const src=cut('plus.js','const CRDT_KEY','/* ================= kilit:');
 const {crdtMerge,crdtBase}=vm.runInNewContext(src+'({crdtMerge,crdtBase})',{fold:x=>x});
 const L={archive:Array.from({length:2000},(_,t)=>({t,q:'örnek '+t}))};
 const base=crdtBase(L),R={archive:L.archive.slice(-400),archiveFloor:1600};
 R.archive.splice(20,1);
 const m=crdtMerge(base,L,R,true);
 assert.equal(m.archive.length,1999);assert.equal(m.archive[0].t,0);
 assert.ok(!m.archive.some(x=>x.t===1620));
});
test('kaynak çeşitliliği: aynı metin veya alan iki teyit değildir',()=>{
 const src=cut('internet.js','  function evidence','  async function karsilastir');
 const check=vm.runInNewContext(src+'evidence',{fold:t=>t.toLowerCase(),URL});
 const a={u:'https://www.example.org/1',s:'Güneş sistemi hakkında birinci metin. '+ 'Farklı sözcükler '.repeat(5),read:true};
 const b={u:'https://example.org/2',s:'Diğer bir kaynak bu konuyu başka sözcükler kullanarak farklı bir yönden ele alıyor.',read:true};
 assert.equal(check([a,b]).ok,false);
 b.u='https://other.org/2';assert.equal(check([a,b]).ok,true);
 b.s=a.s;assert.equal(check([a,b]).ok,false);
 b.s='İlgili araştırmada süre 25 dakika olarak ölçülmüş ve ilgili çalışma sonlandırılmıştır.';
 a.s='İlgili araştırmada süre 12 dakika olarak ölçülmüş ve ilgili çalışma sonlandırılmıştır.';
 assert.equal(check([a,b]).warnings.length,1);
});
test('kamera: tek karede yanlış nesne kalıcı olmaz',()=>{
 const src=cut('algi.js','  function steadyObjects','  let VIEW');
 const stable=vm.runInNewContext(src+'steadyObjects');
 const sample={skor:.8,en:'chair',box:[0,0,100,100]},v={};
 assert.equal(stable(v,[sample]).length,0);
 assert.equal(stable(v,[sample]).length,1);
 assert.equal(stable(v,[]).length,0);
 assert.equal(stable(v,[{...sample,box:[240,0,100,100]}]).length,0);
});
(async()=>{for(const [name,fn] of cases)try{await fn();console.log('PASS',name)}catch(e){console.error('FAIL',name,e.message.slice(0,150));process.exitCode=1}})();
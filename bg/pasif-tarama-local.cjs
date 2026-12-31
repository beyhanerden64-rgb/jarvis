'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),test=require('node:test'),a=require('node:assert/strict');
const source=fs.readFileSync(process.env.SATURN_TARAMA_SOURCE||path.join(__dirname,'..','tamtarama.js'),'utf8');
const block=source.slice(source.indexOf('  function safeScan() {'),source.indexOf('\n  function activate()'));
function setup(o={}){
 const calls=[],state=new Map(),settings=new Map([['finans.oto','0']]),now=Date.now(),window={module1:{},jarvisCurText:'Önceki komut korunmalı',...o.window};
 if(!o.noGuardian)window.jarvisGuardian={errors:()=>o.errors||[]};
 let tCalls=0;
 const ctx=vm.createContext({window,MODS:[['M','module1']],CENSUS:['module1'],ROUTES:[['piyasa istihbaratını aç',/AÇIK/],['görünmeyeni keşfet',/KEŞFETME/],['sistemi aktif et',null]],FLAGS:[['set.learn','kalıcı öğrenme','1'],['other','belirsiz']],BG:[['geçmiş',()=>now-10000],['gelecek',()=>now+86400000]],TOOLS:{a:{}},PACKS:o.packs||[],DAY:86400000,
  S:{get:(k,d)=>state.get(k)??d,set:(k,v)=>state.set(k,v)},store:{get:(k,d)=>settings.get(k)??d,set:(k,v)=>settings.set(k,v)},
  scripts:()=>{if(o.badScripts)throw Error('yok');return {n:2,bad:o.httpError?['x.js']:[]}},dormant:()=>[],
  localCommand:q=>{calls.push(q);if(q.includes('piyasa'))settings.set('finans.oto','1');return 'AÇIK'},instructions:()=>{calls.push('prompt');return 'x'},
  short:(s,n)=>String(s).slice(0,n),ago:t=>t?'önce':'hiç',localStorage:{length:1,key:()=> 'a',getItem:()=> 'value'},Date,
  setTimeout:(fn,ms)=>{tCalls++;return setTimeout(fn,o.fast?5:ms)},clearTimeout});
 vm.runInContext(block+'\nthis.scan=safeScan;this.text=safeText;this.full=fullScan;this.pack=typeof packResult===\'function\'?packResult:null;',ctx);
 return {ctx,window,calls,state,settings,scan:ctx.scan,text:ctx.text,full:ctx.full,pack:ctx.pack,tCalls:()=>tCalls};
}
test('passive scan never executes real commands or modifies current prompt and market flag',()=>{let h=setup(),r=h.scan();a.equal(h.calls.length,0);a.equal(h.settings.get('finans.oto'),'0');a.equal(h.window.jarvisCurText,'Önceki komut korunmalı');a.equal(r.routeChecked,0);a.equal(r.routePending,2);a.equal(h.state.get('son').scope,'pasif-envanter')});
test('passive report never equates loaded module and past timestamp with a success',()=>{let h=setup(),r=h.scan(),t=h.text(r);a.match(t,/0\/2 çalıştırıldı/);a.match(t,/başarı kanıtı değil/);a.match(t,/Varsayılanı bilinmeyen ayarlar: belirsiz/);a.doesNotMatch(t,/SORUN YOK ✓|hepsi aktif ✓/);a.equal(r.bg[1].t,0)});
test('failed read and HTTP failure not reported as clean',()=>{for(const o of [{noGuardian:true},{badScripts:true},{httpError:true}]){let h=setup(o),r=h.scan();a.equal(r.ok,false);a.match(h.text(r),/DİKKAT/)}});
test('empty, malformed or contradictory test result is a failure, not 0/0 pass',()=>{let h=setup();for(const x of [{ok:0,n:0},{ok:4,n:2},{ok:NaN,n:1},{ok:2,n:2,R:[{ok:false,ad:'bad'}]},{ok:1,n:2,R:{}}]){let p=h.pack('x',x);a.equal(p.ok,0);a.equal(p.n,1);a.equal(p.bad.length,1)}});
test('unverified device/installation rows are separate from actual failures',()=>{let h=setup(),p=h.pack('cihaz',{ok:1,n:4,R:[{ok:true,durum:'okuma'},{ok:false,durum:'hazir'},{ok:false,durum:'kurulum'},{ok:false,durum:'hata',ad:'hata'}]});a.equal(p.ok,1);a.equal(p.pending,2);a.equal(p.bad.length,1)});
test('partial test with missing failure details never silently passes',()=>{let h=setup(),p=h.pack('partial',{ok:1,n:4,R:[{ok:false,ad:'hata'}]});a.equal(p.ok,1);a.equal(p.bad.length,2);a.match(p.bad[1],/2 başarısız ölçüt/)});
test('full scan reports independently verified pack counts and no blanket zero error claim',async()=>{let h=setup({packs:[['hazir',async()=>({ok:0,n:1,R:[{ok:false,durum:'hazir'}]})],['ok',()=>({ok:1,n:1,R:[{ok:true}]})]]}),r=await h.full();a.equal(r.R.okc,1);a.equal(r.R.pending,1);a.equal(r.R.notRun,0);a.equal(h.window.__sinama,0);a.match(r.text,/1 doğrulanmamış ölçüt/);a.match(r.text,/Paket öz-testleri gerçek cihaz/);a.doesNotMatch(r.text,/Gerçek \(kod\) hatası: YOK/)});
test('timeout does not start next test or clear marker until outstanding task settles',async()=>{let resolve,second=0;const pending=new Promise(r=>resolve=r);let h=setup({fast:true,packs:[['slow',()=>pending],['never',()=>{second++;return {ok:1,n:1}}]]});let r=await h.full();a.equal(r.R.timeout,true);a.equal(r.R.notRun,1);a.equal(second,0);a.equal(h.window.__sinama,1);await a.rejects(h.full(),/önceki paket/);resolve({ok:1,n:1});await new Promise(r=>setImmediate(r));a.equal(h.window.__sinama,0);a.equal(second,0)});

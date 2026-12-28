'use strict';
const fs=require('node:fs'),a=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../kesin.js'),'utf8');
const start=source.indexOf('if ((m = f.match(/^(?:bilgisayarim(?:daki|da)?');
const end=source.indexOf('\n      }',start+10);
a.ok(start>0 && end>start);
const calls=[],ctx={window:{jarvisBelge:{},SaturnCore:{restricted:()=>false},jarvisUltra:{guest:()=>false}},navigator:{userAgent:'Windows'},_lc:s=>{calls.push(s);return 'test'},TOOLS:{},pcLocal:false};
const run=vm.runInNewContext('(f)=>{let m;'+source.slice(start,end)+';return null}',ctx);
run('belgelerimi goster');
a.equal(calls.join(','),'dosya merkezi');
a.equal(run('belgelerimi sil'),null);
a.equal(run('belgelerimi gosterme'),null);
for(const k of ['bilgisayarimdaki belgelerimi goster','masaustunu listele','indirilenleri ac']){
 a.match(run(k),/yardımcı/i);
}
a.equal(calls.length,1);
console.log('PASS belgeler, klasörler, olumsuz emir ve bağlantı yokken dürüst sonuç');
(async()=>{
 const seen=[];
 Object.assign(ctx,{pcLocal:true,setTimeout:fn=>Promise.resolve().then(fn),confirmAction:async()=>true,note:()=>{}});
 ctx.window.jarvisRunTools=async ([call])=>{seen.push(call);return {text:'fixture'}};
 for(const t of ['bilgisayarimdaki belgelerimi goster','masaustunu listele','indirilenleri ac'])run(t);
 await new Promise(r=>setImmediate(r));
 a.deepEqual(seen,['pc|klasor_listele|~/Documents','pc|klasor_listele|~/Desktop','pc|klasor_listele|~/Downloads']);
 ctx.confirmAction=async()=>false;run('masaustunu listele');
 await new Promise(r=>setImmediate(r));
 ctx.window.SaturnCore.restricted=()=>true;
 a.match(run('belgelerimi goster'),/kapalı/);
 a.equal(seen.length,3);a.equal(calls.length,1);
 console.log('PASS klasör seçimi, kilit ve iptal');
})().catch(e=>{console.error(e);process.exitCode=1})

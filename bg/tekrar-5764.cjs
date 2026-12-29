const fs=require('node:fs'),vm=require('node:vm'),a=require('node:assert/strict');
const src=fs.readFileSync(require('node:path').join(__dirname,'../kurtarma.js'),'utf8');
function simulate(bad=[]){
 let now=9000,n=0,timers=[],history=[],counts={typed:0,think:0,cmd:0,stop:0};
 const win={__base:{localCommand(){counts.cmd++;return 'temel'},async think(){counts.think++;return 'yanıt'},async typedTurn(){counts.typed++;return 'döndü'}}};
 const ctx={window:win,location:{search:''},URLSearchParams,navigator:{userAgent:'Test'},document:{hidden:true,querySelectorAll:()=>Array(n),querySelector:()=>null,addEventListener(){}},Date:class extends Date{static now(){return now}},addEventListener(){},localCommand(){throw Error('yerel')},think:async()=>{throw Error('Cannot read property')},typedTurn:async()=>{throw Error('kapalı')},store:{get:(k,d)=>{if(k!=="kurtar.hatalar")return d;if(bad instanceof Error)throw bad;return bad},set:(k,v)=>{history.push(v)}},setTimeout:(f,t)=>{timers.push({f,t});return timers.length},clearTimeout:i=>{timers[i-1]=null},setInterval:(f,t)=>timers.push({f,t}),stopAll(){counts.stop++}};
 vm.runInNewContext(src,ctx);
 return {ctx,counts,history,api:win.jarvisKurtarma,advance:dt=>now+=dt,visible:()=>n++,call:ms=>timers.find(o=>o?.t===ms).f()};
}

const app=fs.readFileSync(require('node:path').join(__dirname,'../app.js'),'utf8');
const original=app.slice(app.indexOf('function localCommand(text)'),app.indexOf('/** One streamed model call.'));
a.ok(original.includes('saveItem('));
(async()=>{
 const results=[];
 for(const path of ['local','think','typed','wait','supersede','stop'])for(const voice of [false,true])for(const type of ['not','sayaç']){
   const x=simulate(),{api,ctx}=x;
   const text=type==='not'?'not al yapay-kayit':'iki dakika sayaç kur';
   const records=[],notices=[];
   ctx.bubble=(who,msg)=>notices.push(msg);
   ctx.note=msg=>notices.push(msg);
   const base=vm.runInNewContext('('+original+')',{window:ctx.window,sayacRet:()=>false,katFold:t=>t,parseTimer:t=>t.includes('sayaç')?{ms:120000,label:'iki dakika'}:null,
        saveItem:v=>records.push(v.text),startTimer:(ms,label)=>records.push(ms)});
   Object.assign(ctx.window.__base,{localCommand:base,think:async t=>base(t),typedTurn:async t=>base(t)});
   if(path==='local'){
     api.inner.lc=t=>{base(t);throw Error('örnek')};
     ctx.localCommand(text);
   }else if(path==='think'){
     api.inner.th=async t=>{base(t);throw Error('Cannot read property')};
     try{await ctx.think(text)}catch{}
   }else if(path==='typed'){
     api.inner.tt=async t=>{base(t);throw Error('örnek')};
     await ctx.typedTurn(text,voice);
   }else{
     let end;
     api.inner.tt=async t=>{base(t);return new Promise(resolve=>end=resolve)};
     const old=ctx.typedTurn(text,voice);
     if(path==='supersede'){api.inner.tt=async()=>{};await ctx.typedTurn('saat kaç',voice)}
     if(path==='stop'){
       const stop=app.match(/^function stopAll\(\) .*$/m)[0];
       vm.runInNewContext(stop+';stopAll()', {window:ctx.window,controller:null,answering:true,voiceSession:{stop(){}},recorder:{stop(){}}});
     }
     x.call(9000);end();await old;
   }
   results.push([path,type,voice,records.length,JSON.stringify(x.history).includes(text),notices.length]);
 }
 console.log('SONUÇ',results.length,'tekrar',results.filter(x=>x[3]>1).length,'komut metni',results.filter(x=>x[4]).length);
 for(const p of ['local','think','typed','wait','supersede','stop'])console.log(p,JSON.stringify(results.filter(x=>x[0]===p).map(r=>r.slice(3))));
 a.ok(results.every(r=>r[3]===1&&!r[4]));
 a.ok(results.filter(r=>r[0]==='wait').every(r=>r[5]===1));
 a.ok(results.filter(r=>['stop','supersede'].includes(r[0])).every(r=>r[5]===0));
})().catch(e=>{console.error(e.message);process.exitCode=1})

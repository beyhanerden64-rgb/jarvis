const fs=require('node:fs'),vm=require('node:vm'),a=require('node:assert/strict');
const src=fs.readFileSync(require('node:path').join(__dirname,'../kurtarma.js'),'utf8');
function simulate(bad=[]){
 let now=9000,n=0,timers=[],history=[],counts={typed:0,think:0,cmd:0,stop:0};
 const win={__base:{localCommand(){counts.cmd++;return 'temel'},async think(){counts.think++;return 'yanıt'},async typedTurn(){counts.typed++;return 'döndü'}}};
 const ctx={window:win,location:{search:''},URLSearchParams,navigator:{userAgent:'Test'},document:{hidden:true,querySelectorAll:()=>Array(n),querySelector:()=>null,addEventListener(){}},Date:class extends Date{static now(){return now}},addEventListener(){},localCommand(){throw Error('yerel')},think:async()=>{throw Error('Cannot read property')},typedTurn:async()=>{throw Error('kapalı')},store:{get:(k,d)=>{if(k!=="kurtar.hatalar")return d;if(bad instanceof Error)throw bad;return bad},set:(k,v)=>{history.push(v)}},setTimeout:(f,t)=>{timers.push({f,t});return timers.length},clearTimeout:i=>{timers[i-1]=null},setInterval:(f,t)=>timers.push({f,t}),stopAll(){counts.stop++}};
 vm.runInNewContext(src,ctx);
 return {ctx,counts,history,api:win.jarvisKurtarma,advance:dt=>now+=dt,visible:()=>n++,call:ms=>timers.find(o=>o?.t===ms).f()};
}
(async()=>{
 for(const path of ['tt','th','lc']){
   const z=simulate();
   z.api.inner[path]=()=>{throw Object.assign(Error('iptal'),{name:'AbortError'})};
   if(path==='th')await a.rejects(z.ctx.think('örnek'),{name:'AbortError'});
   else if(path==='tt')await z.ctx.typedTurn('örnek');
   else a.match(z.ctx.localCommand('örnek'),/İptal/);
   a.deepEqual(z.counts,{typed:0,think:0,cmd:0,stop:0});
   a.equal(z.api.errs.length,0);
 }
 for(const bad of [{},'eski kayıt',1,[null],new Error('depo kapalı'),[{m:'x',t:1e20}], [{m:45,t:1}]]){
   const z=simulate(bad);
   a.equal(z.api.errs.length,0);a.equal(z.history.length,0);
   z.api.rec('deneme');a.match(z.ctx.localCommand('son hatalar'),/deneme/);
 }
 const mixed=simulate([{t:1234,m:'sağlam',src:'a.js'},null,{t:2,m:'son kayıt',src:5}]);
 a.equal(mixed.api.errs.length,2);
 a.match(mixed.ctx.localCommand('son hatalar'),/sağlam/);
 a.equal(mixed.history.length,0);
 console.log('PASS 3 iptal, 7 hatalı günlük ve karışık geçmiş');
 const g=simulate();
 a.equal(g.ctx.localCommand('hesapla'),'temel');a.equal(g.counts.cmd,1);
 a.equal(await g.ctx.think('saat kaç'),'yanıt');a.equal(g.counts.think,1);
 a.equal(await g.ctx.typedTurn('bugün günlerden ne'),'döndü');a.equal(g.counts.typed,1);
 a.match(g.ctx.localCommand('son hatalar'),/yerel komut zinciri/);
 for(const e of [Object.assign(Error('iptal'),{name:'AbortError'}),Object.assign(Error('Cannot read'),{status:429}),Error('internet')]){
   g.api.inner.th=async()=>{throw e};await a.rejects(g.ctx.think('saat kaç'));a.equal(g.counts.think,1);
 }
 g.api.inner.th=async()=>{g.visible();throw Error('Cannot read')};
 await a.rejects(g.ctx.think('saat kaç'));a.equal(g.counts.think,1);
 g.ctx.answering=true;g.call(5000);g.advance(240000);g.call(5000);a.equal(g.counts.stop,0);g.advance(5000);g.call(5000);a.equal(g.counts.stop,1);
 for(let i=0;i<50;i++)g.api.rec('örnek '+i);
 a.equal(g.api.errs.length,25);a.equal(g.history.at(-1).length,15);
 for(let condition of ['normal','busy','visible','panel']){
    let x=simulate();let end;
    x.api.inner.tt=async()=>new Promise(r=>end=r);
    const p=x.ctx.typedTurn('örnek');
    if(condition==='visible')x.visible();
    if(condition==='busy')x.ctx.answering=true;
    if(condition==='panel')x.ctx.document.querySelector=()=>({});
    x.call(9000);end();await p;a.equal(x.counts.typed,0);a.equal(x.api.stat.takilma,condition==='normal'?1:0);
 }
 for(const kind of ['tanıtım','arka plan','eski yanıt','komut yanıtı']){
   const x=simulate();let end,shown=0,notes=0;
   x.ctx.document.querySelectorAll=selector=>{
     if(selector==='#feed .msg')return Array(shown);
     a.ok(selector.includes('data-tur="1"') && selector.includes(':not(.krsTanitim)') && selector.includes(':not(.gec)'));
     return Array(kind==='komut yanıtı'?shown:0);
   };
   x.ctx.bubble=()=>{notes++};
   x.api.inner.tt=async()=>new Promise(r=>end=r);
   const p=x.ctx.typedTurn('örnek');shown=1;x.call(9000);end();await p;
   a.equal(notes,kind==='komut yanıtı'?0:1);a.equal(x.counts.typed,0);
 }
 console.log('PASS dört kart ve yanıt ayrımı');
 console.log('PASS temel yollar, hata kaydı, durdurma ve 4 bekleme durumu');
})().catch(e=>{console.error(e);process.exitCode=1})

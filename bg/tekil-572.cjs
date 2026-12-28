'use strict';
// Her söyleyiş için ayrı, boş tarayıcı profili ve ayrı DOM. Hesap ve eylem izni yok.
const {open}=require('./ortak.cjs'),a=require('node:assert/strict');
const rows=require('../komut-kaydi.json').komutlar.filter(x=>x.durum==='yalniz_yukleniyor_goruldu');
const live=new Set(['kapalicarsi','resmi tatiller','dolar kuru','eth fiyati','btc fiyati','sol fiyati','usdt fiyati','toz var mi']);
const sources=/^https:\/\/(?:finans\.truncgil\.com\/v4\/today\.json|date\.nager\.at\/api\/v3\/publicholidays\/\d{4}\/TR|data-api\.binance\.vision\/api\/v3\/(?:ticker\/(?:price|24hr)|klines)|api\.frankfurter\.(?:app|dev)\/(?:v1\/)?latest|(?:air-quality-)?api\.open-meteo\.com\/v1\/(?:forecast|air-quality)|api\.exchange\.coinbase\.com\/products\/[A-Z]+-USD\/ticker)(?:\?|$)/i;
async function probe(i){
 const row=rows[i],remote=live.has(row.ph);
 const hits=[];let armed=false,requests=0;
 const h=await open({reply:()=> 'Taklit yanıt',extra:{'set.speakOn':'0','set.autoListen':'0','set.continuous':false,'set.dryRun':'1'},ctxOpts:{serviceWorkers:'block'},setup:async (ctx,p)=>{
   await ctx.routeWebSocket(/.*/,()=>{});
   p.on('response',r=>{if(armed&&sources.test(r.url()))hits.push(new URL(r.url()).hostname+'='+r.status())});
   await ctx.route('**/*',r=>{
    const req=r.request(),u=req.url();
    if(/^http:\/\/localhost:8000\/|^https:\/\/generativelanguage\.googleapis\.com\//.test(u))return r.fallback();
    if(armed&&remote&&sources.test(u)&&req.method()==='GET'&&++requests<=8)return r.continue();
    return r.abort();
   });
   await ctx.addInitScript(()=>{window.open=()=>null;window.confirm=()=>false;window.prompt=()=>null;window.alert=()=>{}});
 }});
 try{
  const p=h.p;
  const before=h.errs.length;
  armed=true;
  const r=await p.evaluate(async([phrase,wait])=>{
   const messages=()=>Array.from(document.querySelectorAll('#feed .msg.ai,#feed .msg.note'));
   const old=new Set(messages());
   let file=false,display=false,caught=false,done=false;
   window.confirmAction=async()=>false;
   document.addEventListener('click',e=>{if(e.target.matches?.('input[type=file]')){file=true;e.preventDefault()}},true);
   if(navigator.mediaDevices)Object.defineProperty(navigator.mediaDevices,'getDisplayMedia',{configurable:true,value:async()=>{display=true;throw new DOMException('Test','NotAllowedError')}});
   const start=performance.now();
   Promise.resolve().then(()=>typedTurn(phrase,false)).then(()=>done=true,()=>caught=true);
   let list=[];
   const pending=t=>/(?:…|\.\.\.)\s*$/.test(t);
   while(performance.now()-start<wait){
    await new Promise(r=>setTimeout(r,250));
    list=messages().filter(n=>!old.has(n)).map(n=>({kind:n.classList.contains('note')?'note':'ai',t:(n.querySelector('span:not(.who)')||n).textContent.trim()})).filter(x=>x.t);
    if(caught||file||display||list.some(x=>!pending(x.t))&&list.length>=2&&performance.now()-start>1200)break;
   }
   const results=list.filter(x=>!pending(x.t)),item=results.at(-1),last=item?.t||'';
   const status=caught?'exception':file?'file':display?'display':!list.length?'none':!item?'waiting':/taklit yanıt/i.test(last)?'mock':
      /^(?:⚠|❌)|bağlanamad|başarısız|ulaşılam|verisi alınamadı|çevrimdışı|reddedildi|yüklenemedi|açılamadı|izin verilmedi|erişilemedi|iptal edildi|failed to fetch/iu.test(last)?'blocked':
      item.kind==='note'?'notice':done?'text':'running';
   return {status,n:list.length,ms:Math.round(performance.now()-start),hasNumbers:/\d/.test(last),notice:list.some(x=>x.kind==='note')};
  },[row.ph,remote?20000:12000]);
  console.log('SINGLE',JSON.stringify({i:i+1,...r,remote,hits,errors:h.errs.length-before}));
  return r.status!=='exception'&&h.errs.length===before;
 }finally{await h.b.close()}
}
(async()=>{
 a.equal(rows.length,75);
 let passed=true;
 for(let i=Number(process.env.GROUP);i<75;i+=6)if(!await probe(i))passed=false;
 a.ok(passed);
})().catch(e=>{console.error('FAIL',String(e).slice(0,160));process.exit(1)});

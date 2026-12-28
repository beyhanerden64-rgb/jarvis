'use strict';
const {open}=require('./ortak.cjs'),assert=require('node:assert/strict');
const rows=require('../komut-kaydi.json').komutlar.filter(x=>x.durum==='yalniz_yukleniyor_goruldu');
const selected=rows.filter(x=>/^(?:kapalicarsi|kapali carsi|altin fiyatlari|altin tablosu|doviz tablosu|kapalicarsi fiyatlari|resmi tatil(?:ler)?|toz (?:var mi|tasinimi var mi)|dolar kuru|(?:usdt|btc|bitcoin|eth|ethereum|sol) (?:fiyati|kac|ne kadar|kac tl|kac dolar))$/.test(x.ph));
const sources=/^https:\/\/(?:finans\.truncgil\.com\/v4\/today\.json|date\.nager\.at\/api\/v3\/publicholidays\/\d{4}\/TR|data-api\.binance\.vision\/api\/v3\/(?:ticker\/(?:price|24hr)|klines)|api\.frankfurter\.(?:app|dev)\/(?:v1\/)?latest|(?:air-quality-)?api\.open-meteo\.com\/v1\/(?:forecast|air-quality)|api\.exchange\.coinbase\.com\/products\/[A-Z]+-USD\/ticker)(?:\?|$)/i;
function valid(q,t){
 if(/^(kapali|altin|doviz)/.test(q))return /KAPALIÇARŞI/i.test(t)&&/\d[\d.,]*\s*TL/i.test(t)&&/ALTIN|DÖVİZ/.test(t);
 if(/^resmi/.test(q))return /RESM[İI] TAT[İI]LLER|bayram/i.test(t)&&/\d/.test(t)&&!/bakıyorum|alınıyor/i.test(t);
 if(/^toz/.test(q))return /CİZRE|Cizre/.test(t)&&/Toz \d+.*PM10 \d+/i.test(t)&&!/doğrulanamadı/.test(t);
 if(q==='dolar kuru')return /(?:USD\/TRY|Dolar\/TL|Dolar|USD)/i.test(t)&&/\d[\d.,]*/.test(t)&&!/alınıyor|alınamadı|ulaşılamıyor/.test(t);
 const symbol=q.split(' ')[0].replace('bitcoin','btc').replace('ethereum','eth');
 return new RegExp('\\b'+symbol+'\\b[^\\n]*\\d[\\d.,]*\\s*(?:TL|\\$|USD|USDT)','i').test(t)&&!/alınıyor|alınamadı|ulaşılamıyor|NaN|Infinity/.test(t);
}
async function one(q){
 let armed=false,count=0;const hits=[];
 const h=await open({reply:()=> 'TAKLİT',extra:{'set.speakOn':'0','set.autoListen':'0','set.continuous':false,'set.dryRun':'1'},ctxOpts:{serviceWorkers:'block'},setup:async (ctx,p)=>{
   await ctx.routeWebSocket(/.*/,()=>{});
   p.on('response',r=>{if(armed&&sources.test(r.url()))hits.push(new URL(r.url()).hostname+'='+r.status())});
   await ctx.route('**/*',r=>{
    const req=r.request(),u=req.url();
    if(/^http:\/\/localhost:8000\/|^https:\/\/generativelanguage\.googleapis\.com\//.test(u))return r.fallback();
    if(armed&&sources.test(u)&&req.method()==='GET'&&++count<=10)return r.continue();
    return r.abort();
   });
   await ctx.addInitScript(()=>{window.open=()=>null;window.confirm=()=>false;window.prompt=()=>null});
 }});
 try{
  const answer=h.p.locator('#feed > .msg.ai > span:not(.who),#feed > .msg.note > span:not(.who)');
  const start=Date.now(),old=await answer.count();
  armed=true;await h.p.evaluate(q=>{void typedTurn(q,false)},q);
  let t='',pass=false;
  while(Date.now()-start<22000){
   const msgs=await answer.allTextContents();
   const fresh=msgs.slice(old).filter(x=>!/(?:…|\.\.\.)\s*$/.test(x.trim()));t=fresh.join('\n');
   if(fresh.some(x=>valid(q,x)&&(!/kac tl$/.test(q)||/\d[\d.,]*\s*TL/.test(x))&&(!/kac dolar$/.test(q)||/\d[\d.,]*\s*(?:\$|USD|USDT)/.test(x)))&&hits.some(x=>x.endsWith('=200'))){pass=true;break}
   await h.wait(400)
  }
  if(h.errs.length)pass=false;
  console.log('ALIAS',JSON.stringify({q,pass,ms:Date.now()-start,hits:[...new Set(hits)],errors:h.errs.length,answer:t.slice(0,550),unavailable:/doğrulanamadı|alınamadı|ulaşılamıyor/i.test(t)}));
  return pass;
 }finally{await h.b.close()}
}
(async()=>{assert.equal(selected.length,33);const group=Number(process.env.GROUP||0);let n=0,pass=0;for(let i=group;i<selected.length;i+=4){n++;if(await one(selected[i].ph))pass++}console.log('ALIAS RESULT',pass+'/'+n);assert.equal(pass,n)})().catch(e=>{console.error(e);process.exitCode=1});

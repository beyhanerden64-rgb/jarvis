// Ücretsiz ve herkese açık salt okunur istekler. Kullanıcı oturumu, anahtar veya gerçek kişi bilgisi kullanılmaz.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8');
const slice=(file,s,e)=>{const t=read(file),i=t.indexOf(s),j=t.indexOf(e,i);if(i<0||j<=i)throw Error('Sınama girişi bulunamadı');return t.slice(i,j)};
const c={window:{},document:{},navigator:{onLine:true},store:{get:(k,d)=>d,set(){}},setTimeout,clearTimeout,URL,AbortController,CustomEvent,EventTarget,DOMException,performance,console,
 fetch:async (url,opts={})=>{const r=await fetch(url,{...opts,signal:opts.signal||AbortSignal.timeout(15000),headers:{'User-Agent':'Saturn-Integration-Tests/57.1 (https://github.com/beyhanerden64-rgb/jarvis)'}});if(!r.ok)console.log('HTTP',new URL(url).hostname,r.status,'remaining',r.headers.get('x-ratelimit-remaining'),'retry',r.headers.get('retry-after'));return r},
 withTimeout:async(a,n)=>{let timer;try{return await Promise.race([a,new Promise((_,rej)=>{timer=setTimeout(()=>rej(Error('timeout')),n)})])}finally{clearTimeout(timer)}},
 isoLocal:d=>new Date(+d+10800000).toISOString()
};
vm.runInNewContext(slice('plus.js','const trLower =','const short =')+slice('forecast.js','const WMO =','Object.assign(TOOLS,')+';window.jarvisForecast={weather};'+read('pusula.js'),c);
async function probe(label,fn){
 const t=Date.now();try{await fn();console.log('PASS LIVE',label,Date.now()-t,'ms')}
 catch(e){console.error('FAIL LIVE',label,e.name,String(e.message).slice(0,120));process.exitCode=1}
}
(async()=>{
 const run=c.window.SaturnCore.run;
 await probe('Cizre sıcaklık',()=>run('hava',{city:'Cizre',day:0}));
 await probe('Güncel kur',()=>run('finance'));
 await probe('Sürüm etiketi',()=>run('innovation'));
 await probe('İki dilde ansiklopedi bağlantısı',()=>run('research',{q:'Mars'}));
 await probe('Fizyovita HTML',async()=>{
   const url=read('pusula.js').match(/pubSites=\{fizyovita:'([^']+)'/)[1];const r=await c.fetch(url);
   if(!r.ok||!/fizyovita/i.test(await r.text()))throw Error('Fizyovita HTML doğrulanamadı '+r.status);
 });
 await probe('PubMed dizini',async()=>{
   const r=await c.fetch('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&retmode=json&retmax=1&term=physiotherapy');
   if(!r.ok||!(await r.json()).esearchresult?.idlist.length)throw Error('PubMed doğrulanamadı '+r.status);
 });
})().catch(e=>{console.error(e);process.exitCode=1});

// Haber akışı için yalnız yapay veriler. Başarılı başlık, toplu hata ve iyileşme.
const {open}=require('./ortak.cjs'),assert=require('node:assert/strict');
(async()=>{
 const sources=new Set(["https://feeds.bbci.co.uk/turkce/rss.xml", "https://rss.dw.com/rdf/rss-tur-all", "https://www.aa.com.tr/tr/rss/default?cat=guncel", "https://www.trthaber.com/sondakika.rss", "https://feeds.bbci.co.uk/news/world/rss.xml", "https://www.aljazeera.com/xml/rss/all.xml", "https://www.theguardian.com/world/rss"]);
 let phase='ikinci', direct=0,alt=0,gdelt=0;
 const H=await open({extra:{'set.newsLive':'0','set.newsTr':'0'},setup:async c=>{
  const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'};
  await c.route(/^https:\/\/(feeds\.bbci\.co\.uk|rss\.dw\.com|www\.aa\.com\.tr|www\.trthaber\.com|www\.aljazeera\.com|www\.theguardian\.com|api\.gdeltproject\.org|api\.rss2json\.com|r\.jina\.ai)\//,async r=>{
   const u=new URL(r.request().url());
   if(r.request().method()==='OPTIONS')return r.fulfill({headers,status:204});
   if(u.hostname==='api.gdeltproject.org'){gdelt++;return r.fulfill({headers,json:{articles:[]}})}
   const proxy=/^(api\.rss2json\.com|r\.jina\.ai)$/.test(u.hostname);
   const feed=u.hostname==='r.jina.ai'?u.href.slice(u.origin.length+1):proxy?u.searchParams.get('rss_url'):u.href;
   if(!sources.has(feed)){
     console.log('OTHER',u.hostname);
     return r.fulfill({headers,status:503,body:''});
   }
   console.log('FEED',phase,u.hostname,new URL(feed).hostname);
   if(proxy)alt++;else direct++;
   await new Promise(res=>setTimeout(res,120));
   if(phase==='kapalı'||phase==='ikinci'&&!proxy)return r.fulfill({status:503,headers,body:''});
   return r.fulfill({headers,json:{items:[{title:'Yapay başlık ile ölçülen '+phase+' akışı',pubDate:new Date().toISOString(),link:'https://example.invalid/haber'}]}});
  });
 }});
 try{
  const p=H.p;
  p.on('requestfailed',r=>console.log('FAILNET',new URL(r.url()).hostname,String(r.failure()?.errorText).slice(0,70)));
  await p.evaluate(()=>{window.__gdeltGap=0;window.jarvisResearch.ask=async()=>{throw Error('yapay deneme')};});
  for(const mode of ['ikinci','kapalı','dönüş']){
   phase=mode;direct=alt=gdelt=0;
   const result=await p.evaluate(async()=>{
    for(const k of ['newsGate','newsBreaking','gdeltDown'])localStorage.removeItem('jarvisapp.'+k);
    const rows=await Promise.all(Array.from({length:6},()=>jarvisNews.breaking({translate:false})));
    return rows.map(a=>Array.isArray(a)?a.map(x=>x.title):null)
   });
   console.log('NEWS',mode,direct,alt,gdelt,JSON.stringify(result));
   assert.equal(gdelt,1);assert.equal(direct,7);
   assert.equal(alt,mode==='kapalı'?14:mode==='ikinci'?7:0);
   assert.deepEqual(result,Array.from({length:6},()=>mode==='kapalı'?[]:['Yapay başlık ile ölçülen '+mode+' akışı']));
  }
  assert.deepEqual(H.errs,[]);
  console.log('PASS Tek istek grubu, eşzamanlı altı sonuç, yedek, kesinti ve geri dönüş');
 }finally{await H.b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

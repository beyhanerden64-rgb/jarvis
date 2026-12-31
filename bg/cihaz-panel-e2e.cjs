'use strict';
// Isolated browser test with synthetic records. No real files, account, helper, or device.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const RELEASE='63b08d9807d59e50c88a9bc6bf1d7637c03effcb9a7f64bd14265972f802eca2';
const SHA='024ed621c0a3e59c2040a7dc0da230ac8650ca70924ea14a81f610afe8bbba16';
const DIGEST='076b7ac8c728e5ca6c9b4bd650533e73d2f581b31ef5f1af9962d1bf1098c9ea';
const base=(process.env.SATURN_URL||'http://localhost:8000/').replace(/\/$/,'');
const epoch=Date.parse('2026-12-20T10:00:00Z'),sid='0123456789abcdef0123456789abcdef',utc=t=>new Date(t).toISOString().replace('Z','+00:00');
const c={sha:SHA,release:RELEASE,digest:DIGEST,chat_digest:SHA,session:sid};
const first=[1000,epoch/1000,500];
const win=[{...c,event:'BEGIN',utc:utc(epoch),trial:false,models:false,os:'Windows',clocks:first},...Array.from({length:3},(_,i)=>{
 const seconds=i*60+.25,clocks=first.map(x=>x+seconds);
 return {...c,event:'SAMPLE',utc:utc(clocks[1]*1000),clocks,seconds,n:i,samples:i+1,gaps:0,chat_turns:3,counts:{ok:3,sorun:0,atla:0,bekliyor:0},resources:{ram_percent:40,cpu_percent:10,disk_percent:30},review:{state:'yeni ölçüm bekleniyor',models:0}};
})].map(r=>JSON.stringify(r)).join('\n')+'\n';
const tab={scope:'Yalnız görünür sekme. Ses, cihaz kimliği ve arka plan doğrulanmaz.',current:true,gapsBeforeSegment:1,seconds:120,consistent:true,reached24h:false,reached72h:false,columns:['monotonicMs','epochMs'],rows:[[1000,epoch],[61000,epoch+60000],[121000,epoch+120000]],version:'58.0.12',release:RELEASE};
(async()=>{
 const browser=await chromium.launch();
 try{
  const ctx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
  const external=[],errors=[];
  await ctx.route('**/*',r=>{if(new URL(r.request().url()).origin===new URL(base).origin)return r.continue();external.push('unexpected');return r.abort();});
  const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/denetim/r2/cihaz.html');
  assert.equal(await page.title(),'Satürn • Cihaz ve görünür sekme kanıtı');
  assert.match(await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content'),/connect-src 'none'/);
  assert.equal(await page.locator('#winResult').innerText(),'Dosya seçilmedi. Kanıt yok.');
  assert.equal(await page.locator('#tabResult').innerText(),'Dosya seçilmedi. Kanıt yok.');
  console.log('PASS cihaz sayfası: kanıt yok, dış bağlantı yok');
  const put=(name,id,value)=>page.locator(id).setInputFiles({name,mimeType:'application/json',buffer:Buffer.from(value)});
  await put('olcum-'+sid+'.jsonl','#winFile',win);
  await page.waitForFunction(()=>document.querySelector('#winResult').textContent.includes('Yerel sohbet turu'));
  assert.match(await page.locator('#winResult').innerText(),/Fiziksel cihaz kimliği doğrulanmadı/);
  assert.match(await page.locator('#winResult').innerText(),/Kesinti veya erişim/);
  assert.match(await page.locator('#winResult').innerText(),/Süre kanıtı henüz eksik/);
  console.log('PASS Windows kısa sentetik kayıt, güncel fiziksel kanıt değil');
  await put('Saturn-Sure-synthetic.json','#tabFile',JSON.stringify(tab));
  await page.waitForFunction(()=>document.querySelector('#tabResult').textContent.includes('Bu kesitten önce kesinti'));
  assert.match(await page.locator('#overlap').innerText(),/sürelerin toplamı/);
  assert.match(await page.locator('#tabResult').innerText(),/Fiziksel cihaz kimliği doğrulanmadı/);
  console.log('PASS görünür sekme ve Windows bağımsız, örtüşme ayrı');
  await put('Saturn-Sure-synthetic.json','#tabFile',JSON.stringify({...tab,release:'wrong'}));
  await page.waitForFunction(()=>document.querySelector('#tabResult').textContent.includes('Kayıt doğrulanamadı'));
  assert.match(await page.locator('#overlap').innerText(),/İki farklı türde geçerli kayıt gerekli/);
  console.log('PASS farklı sürüm önceki olumlu veriyi kaldırır');
  await page.locator('#winClear').click();
  assert.match(await page.locator('#winResult').innerText(),/Kanıt yok/);
  assert(await page.locator('#winClear').isHidden());
  console.log('PASS sonucu temizleme yerel');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log('PASS 390 px taşma yok, sayfa hatası ve dış ağ isteği yok');
 }finally{await browser.close();}
})().catch(e=>{console.error('FAIL cihaz paneli',e.stack);process.exitCode=1;});

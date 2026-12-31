// Only fabricated tasks, provider responses and receipts. No network or secrets required.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {due,encryptPayload,decryptPayload,runTasks,recentTags} from './gorev.mjs';
const now=Date.parse('2026-12-31T12:30:00+03:00'), local=s=>Date.parse(s+'+03:00');
const pass='test-only-secret',gist='abcdef1234567890',topic='saturn-test-example';
const g=(props={})=>({id:'test1',tur:'hatirlat',zaman:{tip:'gunluk',saat:'12:25'},metin:'Örnek görev',t:now-86400000,...props});
const json=v=>Response.json(v);
const history=(rows=[])=>new Response(rows.map(x=>JSON.stringify(x)).join('\n')+'\n');
const message=(tags,time=Math.floor(now/1000)-30,other={})=>({id:'receipt-old',topic,event:'message',time,tags,...other});
const key=t=>'k_'+t.id+'_'+due(t,now).stamp;
const hash=s=>createHash('sha256').update(s).digest('hex').slice(0,12);
function makeDue(name,task,at,want){
 test(name,()=>{const d=due(task,at);if(want===null)assert.equal(d,null);else assert.deepEqual([d.stamp,d.delayed],want)});
}
makeDue('normal hatırlatma',g(),now,['202612311225',false]);
makeDue('gecikmiş 5 saat',g({zaman:{tip:'gunluk',saat:'07:30'}}),now,['202612310730',true]);
makeDue('6 saat sınırı',g({zaman:{tip:'gunluk',saat:'06:30'}}),now,null);
makeDue('gelecek saat',g({zaman:{tip:'gunluk',saat:'12:31'}}),now,null);
makeDue('oluşturulmadan önceki görev',g({t:now-60000}),now,null);
makeDue('aynı dakikada yeni kayıt',g({t:local('2026-12-31T12:25:25')}),now,['202612311225',false]);
makeDue('eski kayıtta uzun telafi yapılmaz',g({t:undefined,zaman:{tip:'gunluk',saat:'12:00'}}),now,null);
makeDue('eski kaydın normal penceresi korunur',g({t:undefined}),now,['202612311225',false]);
makeDue('gece yarısından önce tek sefer',g({t:local('2026-12-30T00:00:00'),zaman:{tip:'tek',tarih:'2026-12-30',saat:'23:59'}}),local('2026-12-31T00:08:00'),['202612302359',false]);
makeDue('pazar günü hafta içi çalışmaz',g({t:local('2027-01-01T00:00:00'),zaman:{tip:'hafta_ici',saat:'12:25'}}),local('2027-01-03T12:30:00'),null);
makeDue('pazar günü hafta sonu çalışır',g({t:local('2027-01-01T00:00:00'),zaman:{tip:'hafta_sonu',saat:'12:25'}}),local('2027-01-03T12:30:00'),['202701031225',false]);
makeDue('tek sefer yanlış tarih',g({zaman:{tip:'tek',tarih:'2026-12-30',saat:'12:25'}}),now,null);
makeDue('geçersiz saat',g({zaman:{tip:'gunluk',saat:'24:25'}}),now,null);
makeDue('geçersiz tarih',g({zaman:{tip:'tek',tarih:'2026-02-30',saat:'12:25'}}),now,null);
makeDue('sürekli hatırlatma yasak',g({zaman:{tip:'surekli'}}),now,null);
test('sürekli site için 30 dakikalık anahtar',()=>{const task=g({tur:'site',zaman:{tip:'surekli'}});assert.equal(due(task,now).stamp,due(task,now+5*60000).stamp);assert.notEqual(due(task,now).stamp,due(task,now+30*60000).stamp);});
async function fixture(tasks,{rows=[],provider,receipt,raw,truncated=false,historyFailure=false,dry=false}={}){
 const encrypted=await encryptPayload({gorevler:tasks},pass),calls=[],posts=[],notes=[];
 const f=async(u,o={})=>{
  u=String(u);calls.push(u);assert(o.signal instanceof AbortSignal);
  if(u==='https://api.github.com/gists/'+gist)return json({files:{'bulut-gorev.enc':{content:encrypted,truncated,raw_url:raw}}});
  if(u.startsWith('https://gist.githubusercontent.com/'))return new Response(encrypted);
  if(u==='https://ntfy.sh/'+topic+'/json?poll=1&since=12h')return historyFailure?new Response('',{status:503}):history(rows);
  if(u==='https://ntfy.sh/'&&o.method==='POST'){
   const b=JSON.parse(o.body);posts.push(b);assert.equal(b.topic,topic);
   return receipt?receipt(b):json({id:'demo',event:'message',topic,tags:b.tags});
  }
  if(provider)return provider(u,o);
  throw Error('unexpected synthetic request');
 };
 return {calls,posts,notes,run:()=>runTasks({f,pass,gist,topic,now,log:t=>notes.push(t),dry})};
}
test('şifre uyumluluğu ve yanlış anahtar',async()=>{const b=await encryptPayload({test:1},pass);assert.deepEqual(await decryptPayload(b,pass),{test:1});await assert.rejects(()=>decryptPayload(b,'wrong'));});
test('eksik kurulumda hiç istek yok',async()=>{const r=await runTasks({f:()=>assert.fail('network'),pass:'',gist,topic,log:()=>{}});assert.ok(r.skipped)});
test('görev yoksa bildirim servisi çağrılmaz',async()=>{const f=await fixture([]);const r=await f.run();assert.equal(f.calls.length,1);assert.equal(r.n,0)});
test('normal görev ve hizmet kabulü',async()=>{const f=await fixture([g()]);const r=await f.run();assert.equal(r.sent.length,1);assert.equal(r.failed,0);assert.equal(f.posts[0].tags[0],key(g()));assert.match(f.notes.at(-1),/cihaz teslimi ölçülmedi/);assert(!f.notes.join('').includes(g().metin))});
test('telafi edilen görevde uyarı ve doğru eski saat',async()=>{const task=g({zaman:{tip:'gunluk',saat:'08:00'}}),f=await fixture([task]);const r=await f.run();assert.equal(r.delayed,1);assert.match(f.posts[0].message,/2026-12-31 08:00 TSİ/);assert.match(f.posts[0].title,/Gecikmiş/);assert.match(f.posts[0].message,/geçerliliğini kontrol et/)});
test('gecikmiş görevin ikinci gönderimi önlenir',async()=>{const task=g({zaman:{tip:'gunluk',saat:'08:00'}}),f=await fixture([task],{rows:[message([key(task)])]});const r=await f.run();assert.equal(r.already,1);assert.equal(f.posts.length,0)});
test('open ve keepalive olayları mesaj sayılmaz',async()=>{const f=await fixture([g()],{rows:[{event:'open'},{event:'keepalive'}]});assert.equal((await f.run()).sent.length,1)});
test('geçmiş erişimi olmazsa yayın yok',async()=>{const f=await fixture([g()],{historyFailure:true});await assert.rejects(f.run);assert.equal(f.posts.length,0)});
test('başka kanalın geçmişi kabul edilmez',async()=>{const f=await fixture([g()],{rows:[message([key(g())],undefined,{topic:'different'})]});await assert.rejects(f.run);assert.equal(f.posts.length,0)});
test('geçersiz tarih görevi listeyi durdurur',async()=>{const f=await fixture([g({zaman:{tip:'tek',tarih:'2026-02-30',saat:'12:25'}})]);await assert.rejects(f.run);assert.equal(f.posts.length,0)});
test('yinelenen kimlik gönderimden önce reddedilir',async()=>{const f=await fixture([g(),g()]);await assert.rejects(f.run);assert.equal(f.posts.length,0)});
test('başarısız bildirimde aynı çağrı tekrar edilmez',async()=>{const f=await fixture([g()],{receipt:()=>new Response('',{status:503})});const r=await f.run();assert.equal(r.failed,1);assert.equal(r.sent.length,0);assert.equal(f.posts.length,1)});
test('yanlış servis kabulünü reddet',async()=>{const f=await fixture([g()],{receipt:()=>json({id:'fake',event:'message',topic,tags:['different']})});assert.equal((await f.run()).failed,1);assert.equal(f.posts.length,1)});
test('dry run yayınlamaz',async()=>{const f=await fixture([g()],{dry:true});assert.equal((await f.run()).preview.length,1);assert.equal(f.posts.length,0)});
test('kesik gist doğru adresten tamamlanır',async()=>{const f=await fixture([g()],{truncated:true,raw:'https://gist.githubusercontent.com/owner/'+gist+'/raw/rev/file'});assert.equal((await f.run()).sent.length,1)});
test('kesik gist başka kaynağa yönlendirilmez',async()=>{const f=await fixture([g()],{truncated:true,raw:'https://gist.githubusercontent.com/owner/different/raw'});await assert.rejects(f.run);assert.equal(f.calls.length,1)});
const site=g({tur:'site',url:'https://example.org/secret?token=test-secret',zaman:{tip:'surekli'}});
const html=(t)=>new Response('<html><body>'+t+'</body></html>',{headers:{'content-type':'text/html'}});
test('site en yeni hash ile kıyaslanır',async()=>{const f=await fixture([site],{rows:[message(['h_test1_'+hash('new')],200),message(['h_test1_'+hash('old')],100)],provider:()=>html('new')});const r=await f.run();assert.equal(r.unchanged,1);assert.equal(f.posts.length,0)});
test('site değişikliği ve gizli sorgu gönderilmez',async()=>{const f=await fixture([site],{rows:[message(['h_test1_'+hash('old')])],provider:()=>html('new')});const r=await f.run();assert.equal(r.sent.length,1);assert.equal(f.posts[0].message,'Sayfa değişti: example.org');assert(!JSON.stringify(f.posts).includes('test-secret'))});
test('özel IP yönlendirmesi reddedilir',async()=>{const f=await fixture([site],{provider:()=>new Response(null,{status:302,headers:{location:'http://127.0.0.1/'}})});assert.equal((await f.run()).failed,1);assert(!f.calls.some(x=>x.includes('127.0.0.1')))});
test('HTML yerine hata formu gönderilmez',async()=>{const f=await fixture([site],{provider:()=>json({error:'unavailable'})});assert.equal((await f.run()).failed,1);assert.equal(f.posts.length,0)});
test('hava yanlış şehir için Cizre uydurmaz',async()=>{const f=await fixture([g({tur:'hava',sehir:'unknown'})]);assert.equal((await f.run()).failed,1);assert.equal(f.posts.length,0)});
const forecast={time:['2026-12-31'],weather_code:[0],temperature_2m_min:[4],temperature_2m_max:[10],precipitation_probability_max:[30]};
test('hava geçerli gün ve değer',async()=>{const f=await fixture([g({tur:'hava',sehir:'cizre'})],{provider:()=>json({daily:forecast})});assert.equal((await f.run()).sent.length,1);assert.match(f.posts[0].message,/4–10°C/)});
test('hava dünkü veri reddi',async()=>{const f=await fixture([g({tur:'hava',sehir:'cizre'})],{provider:()=>json({daily:{...forecast,time:['2026-12-30']}})});assert.equal((await f.run()).failed,1)});
test('piyasa geçersiz fiyat reddi',async()=>{const f=await fixture([g({tur:'kur'})],{provider:u=>{const sym=new URL(u).searchParams.get('symbol');return json({symbol:sym,price:sym==='PAXGUSDT'?'NaN':'100'})}});assert.equal((await f.run()).failed,1);assert.equal(f.posts.length,0)});
test('piyasa birimlerini doğru ayır',async()=>{const f=await fixture([g({tur:'kur'})],{provider:u=>{const sym=new URL(u).searchParams.get('symbol');return json(sym?{symbol:sym,price:'100'}:{date:'2026-12-30',rates:{TRY:60}})}});assert.equal((await f.run()).sent.length,1);assert.match(f.posts[0].message,/USDT\/TRY/);assert.match(f.posts[0].message,/BTC.*USDT/)});

test('eksik ayarlar adlarıyla bildirilir, değerler yazılmaz',async()=>{
 const output=[];
 const result=await runTasks({pass,gist:' ',topic:'',log:s=>output.push(s),f:()=>assert.fail('network')});
 assert.ok(result.skipped);
 assert.match(output.join(''),/SATURN_GIST_ID, SATURN_NTFY/);
 assert.ok(!output.join('').includes(pass));
});

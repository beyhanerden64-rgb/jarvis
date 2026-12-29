const fs=require('node:fs'),vm=require('node:vm'),test=require('node:test'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
const part=(f,a,b)=>{const s=read(f),i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i);return s.slice(i,j)};
const good='GELEN KUTUSU (son 1, ● okunmamış):\n• ○ 01.01 10:30 | Örnek | Merhaba';
const amb='GELEN KUTUSU boş ya da Outlook’ta hesap yok.';
function rig(){
 const ops=[],store={get:(k,d)=>d,set(){}};
 const env={DOMException,window:{},store,ops,TOOLS:{pc:{d:'test'}},Date,fold:s=>s.toLowerCase(),opt:()=>'',uid:()=>ops.length,renderOps(){},short:(s,n)=>String(s).slice(0,n),PC_RISKY:new Set(),pcCall:async()=>({text:good})};
 vm.createContext(env);
 const main=part('plus.js','let pcLocal = false','async function pcLocalCall(')+'\npcLocal=true;let opLog=[];'+part('plus.js','function logOp(','const activeAgents')+part('plus.js','const WRITE_TOOLS =','/* =================')+part('zaman.js','  async function mailRead','  async function selfTest');
 vm.runInContext(main,env);
 env.TOOLS.eposta_oku={d:'mail',run:()=>env.mailRead()};
 env.run=async raw=>(await env.window.jarvisRunTools([raw],{})).text;
 env.ready=()=>env.window.saturnMailReady();env.rows=()=>vm.runInContext('opLog',env);return env;
}
test('doğrulanmış gelen kutusu, özel içerik işlem kaydına yazılmaz',async()=>{
 const c=rig();assert.match(await c.run('eposta_oku'),/BAŞARILI/);assert(c.ready());assert.equal(c.rows().length,2);
 for(const op of c.rows()){assert(op.kapali);assert(!op.result);assert(!op.args)}
});
test('bağlantı koptuğunda iki katmanda da yanlış başarı yok',async()=>{
 const c=rig();await c.run('eposta_oku');c.pcCall=async()=>{throw Error('Yardımcı bağlı değil')};
 const r=await c.run('eposta_oku');assert(!c.ready());assert.doesNotMatch(r,/BAŞARILI/);assert.deepEqual(Array.from(c.rows().slice(-2),x=>x.status),['başarısız','başarısız']);
});
test('boş veya hesapsız yanıt okundu sayılmaz',async()=>{
 const c=rig();await c.run('eposta_oku');c.pcCall=async()=>({text:amb});
 assert.doesNotMatch(await c.run('eposta_oku'),/BAŞARILI/);assert(!c.ready());assert(c.rows().slice(-2).every(x=>x.status!=='başarılı'));
});
test('ileti içeriğindeki hata kelimesi geçerli başlığı bozmaz',async()=>{
 const c=rig();c.pcCall=async()=>({text:good+' hesap yok ve okunamadı'});
 await c.run('eposta_oku');assert(c.ready());
});
test('eski yanıt, daha yeni hata kaydından sonra hazır yapmaz',async()=>{
 const c=rig();let release;c.pcCall=async()=>new Promise(res=>release=res);
 const first=c.run('pc|posta_oku|1');c.pcCall=async()=>{throw Error('bağlantı kesildi')};
 await c.run('pc|posta_oku|2');release({text:good});await first;assert(!c.ready());
});
test('geri giden saat, hazır bilgisini geçerli yapmaz',async()=>{
 const c=rig();await c.run('eposta_oku');vm.runInContext('lastInbox=Date.now()+60000',c);assert(!c.ready());
});
for(const k of ['kamera_ac','fotograf_cek','kamera_analiz']){
 test(k+' iptali başarılı işlem sayılmaz',async()=>{
  const c=rig();c.TOOLS[k]={run:async()=>k==='kamera_ac'?'':'Çekim iptal edildi.'};const r=await c.run(k);
  assert.match(r,/İPTAL/);assert.equal(c.rows().at(-1).status,'iptal');
 });
}
test('boş veya hatalı posta başlığında kayıt doğrulanmaz',async()=>{
 for(const body of ['GELEN KUTUSU (son 1, ● okunmamış):','OUTLOOK hazır','GELEN KUTUSU (son 0, ● okunmamış):\n• X','']) {
  const c=rig();c.pcCall=async()=>({text:body});const r=await c.run('eposta_oku');assert(!c.ready());assert.match(r,/BAŞARISIZ/);
 }
});
test('posta iptali üst çağrıda da iptal olarak korunur',async()=>{
 const c=rig();const fn=c.window.jarvisRunTools;c.window.jarvisRunTools=async calls=>calls[0].startsWith('pc|')?{text:'pc: İPTAL — durdu'}:fn(calls,{});
 assert.match(await c.run('eposta_oku'),/İPTAL/);assert.equal(c.rows().at(-1).status,'iptal');
});

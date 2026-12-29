'use strict';
// Gerçek uygulama işlevleri, bellek içi depo ve geciktirilen yapay özet yanıtları.
const vm=require('node:vm'),fs=require('node:fs'),test=require('node:test'),assert=require('node:assert/strict');
const source=f=>fs.readFileSync(require('node:path').join(__dirname,'..',f+'.js'),'utf8');
function part(f,x,y){const s=source(f),i=s.indexOf(x),j=s.indexOf(y,i);assert(i>=0&&j>i);return s.slice(i,j)}
function rig(n=28){
 const calls=[],notes=[],nodes={},mem=new Map(),archive=[],chat={summary:'ilk',messages:Array.from({length:n},(_,i)=>({role:i%2?'assistant':'user',content:'m'+i}))};
 for(const [k,x] of Object.entries({history:chat.messages,summary:'ilk',items:[],updated:7}))mem.set('jarvisapp.'+k,JSON.stringify(x));
 const c={chat,items:[],updated:7,window:{jarvisArchive:(...a)=>archive.push(a)},calls,notes,archive,mem,read:k=>JSON.parse(mem.get('jarvisapp.'+k)),nodes,block:null,localStorage:{getItem:k=>mem.get(k)??null,setItem(k,v){if(k==='jarvisapp.'+c.block)throw Error('denied');mem.set(k,v)},removeItem:k=>mem.delete(k)},renderItems(){},renderChat(){},note:s=>notes.push(s),scheduleSync(){},sysInfo(){},setTimeout(){},clearTimeout(){},scheduleReminders(){},$:k=>nodes[k]??={},api:()=>new Promise(resolve=>calls.push((text,ok=true)=>resolve({ok,text:async()=>text})))};
 vm.runInNewContext(part('app','const store =','const TZ =')+part('app','function commitRecords(','function removeItem(')+part('control','const _persist = persist;', '\n')+'\n'+part('app','/* long-term memory:', '/* ================= voice:')+part('app',"$('clearChat').onclick",'\n'),c);
 return c;
}
for(const key of ['items','history','summary','updated']){
 test('Temizleme yazılamazsa geçmiş ve ekran korunur '+key,()=>{
 const c=rig();c.block=key;c.nodes.clearChat.onclick();assert.equal(c.chat.messages.length,28);assert.equal(c.read('history').length,28);assert(!c.notes.some(v=>v.includes('Sohbet temizlendi')));assert.equal(c.updated,7);
 });
 test('Yeni tur yazılamazsa arşiv ile bellek ayrışmaz '+key,async()=>{
 const c=rig(2);c.block=key;await c.remember('S','Y');assert.equal(c.chat.messages.length,2);assert.equal(c.read('history').length,2);assert.equal(c.archive.length,0);
 });
}
test('Özet beklerken yeni yanıt kalıcı ve eşitlenebilir',async()=>{
 const c=rig(),r=c.remember('A','a');assert.equal(c.read('history').at(-1).content,'a');assert.equal(c.archive.length,1);c.calls[0]('yeni');await r;
 assert.equal(c.chat.messages.length,18);assert.equal(c.read('summary'),'yeni');assert.equal(c.chat.messages[0].content,'m12');
});
test('Temizleme ve yeni turdan sonra eski özet uygulanmaz',async()=>{
 const c=rig(),r=c.remember('A','a');c.nodes.clearChat.onclick();await c.remember('B','b');const stamp=c.updated;c.calls[0]('geç');await r;
 assert.equal(c.chat.summary,'ilk');assert.equal(c.read('summary'),'ilk');assert.equal(c.updated,stamp);assert.equal(c.read('history').at(-1).content,'b');assert.equal(c.chat.messages.length,2);
});
test('Yeni cihazdan gelen sohbeti eski özet değiştirmez',async()=>{
 const c=rig(),r=c.remember('A','a');c.chat.messages=structuredClone(c.chat.messages);c.chat.summary='başka';c.calls[0]('geç');await r;
 assert.equal(c.chat.summary,'başka');assert.equal(c.chat.messages.length,28);
});
test('Eşzamanlı iki tur tek özet ister ve son iki tur kalır',async()=>{
 const c=rig(),r=c.remember('A','a'),s=c.remember('B','b');assert.equal(c.calls.length,1);c.calls[0]('özet');await Promise.all([r,s]);
 assert.equal(c.chat.messages.length,20);assert.deepEqual(c.read('history').slice(-4).map(x=>x.content),['A','a','B','b']);assert.equal(c.archive.length,2);
});
test('Bozuk ya da kısmi özet son 28 mesajı korur',async()=>{
 for(const [t,ok] of [['hata',false],['',true],['yarım\u0000ERR:ağ',true]]){
 const c=rig(),r=c.remember('A','a');c.calls[0](t,ok);await r;assert.equal(c.chat.summary,'ilk');assert.equal(c.chat.messages.length,28);assert.equal(c.read('history').at(-1).content,'a');
 }
});
test('Özetin yazımı engellenirse metin ve kayıt korunur',async()=>{
 const c=rig(),r=c.remember('A','a');c.block='summary';c.calls[0]('geç');await r;assert.equal(c.chat.summary,'ilk');assert.equal(c.chat.messages.length,28);assert.equal(c.read('history').at(-1).content,'a');
});
function withArchive(){
 const c=rig(0);
 c.short=(s,n)=>s.slice(0,n);c.guest=()=>c.guestOn===true;
 vm.runInNewContext(part('plus','function archiveTurn(','function searchArchive(')+part('ultra','const _arch = archiveTurn;', '\n'),c);
 return c;
}
test('Arşiv reddedilirse eski arşiv durur, sohbet kalır ve uyarı görünür',async()=>{
 const c=withArchive();await c.remember('örnek','bir');c.block='archive';await c.remember('örnek','iki');
 assert.equal(c.archive.length,1);assert.equal(c.read('archive').length,1);assert.equal(c.read('history').at(-1).content,'iki');
 assert(c.notes.some(t=>t.includes('Arşiv güncellenemedi')));
});
test('Misafir ve kapatılmış arşiv için ek kayıt oluşmaz',()=>{
 const c=withArchive();c.guestOn=true;c.window.jarvisArchive('örnek','bir');c.guestOn=false;c.mem.set('jarvisapp.core.memory','false');
 c.window.jarvisArchive('örnek','iki');assert.equal(c.archive.length,0);assert(!c.mem.has('jarvisapp.archive'));
});
test('Kaydı reddedilen tur otomatik öğrenme sayacını ilerletmez',async()=>{
 const c=rig(0);let triggers=0;c.guest=()=>false;c.opt=()=>1;c.setTimeout=(f,t)=>{if(t===4000)triggers++};
 vm.runInNewContext(part('zihin','let turns = 0;', '  async function learnFromChat('),c);
 c.block='items';for(let i=0;i<6;i++)await c.remember('örnek','bir');assert.equal(triggers,0);
 c.block=null;for(let i=0;i<6;i++)await c.remember('örnek','iki');assert.equal(triggers,1);
});

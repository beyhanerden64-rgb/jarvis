'use strict';
// Sahte uzak depo, yalnız örnek kayıtlar. Ağ ve cihaz bağlantısı yok.
const fs=require('node:fs'),vm=require('node:vm'),test=require('node:test'),assert=require('node:assert/strict');
function cut(file,from,to){
 const s=fs.readFileSync(__dirname+'/../'+file+'.js','utf8'),i=s.indexOf(from),j=s.indexOf(to,i);
 assert(i>=0&&j>i,from);return s.slice(i,j);
}
function rig(remote={updated:1}){
 const data=new Map(),nodes={},notes=[],ops=[],chips=[],writes=[],noop=()=>{};
 const store={get:(k,d)=>data.has(k)?data.get(k):d,set:(k,v)=>{data.set(k,v);return true}};
 const c={data,nodes,notes,ops,chips,writes,store,S:store,window:{},items:[],patients:[],archive:[],opLog:[],chat:{summary:'ilk',messages:[]},updated:1,answering:false,syncing:false,server:{sync:false},
 $:k=>nodes[k]??=( {textContent:''} ),sync:{ready:()=>true,setup:async()=>{},readFile:async()=>1,decrypt:async()=>remote,encrypt:async x=>x,writeFile:async(k,x)=>writes.push(x)},
 note:t=>notes.push(t),logOp:(k,a,s)=>ops.push(s),chip:(k,t,on)=>chips.push(on),guest:()=>false,once:(k,f)=>f(),fold:x=>x,short:x=>x,validLog:x=>x,renderItems:noop,renderProjects:noop,renderChat:noop,renderOps:noop,renderPatients:noop,sysInfo:noop,pcPing:noop,scheduleSync:noop,DAY:86400000,saveItem:()=>1,DEV:'test',opt:()=>''};
 vm.createContext(c);
 vm.runInContext([cut('plus','const snapshot = () => ({ items','/* ================= kilit:'),cut('app','async function pushSync()', "document.addEventListener('visibilitychange'"),cut('cihaz','  async function syncText','  /* ---------------- cihaz testi'),cut('orkestra','  async function transfer','  function incoming'),cut('klinik2','  async function backupGuard','  function lockHint'),cut('plus',"  $('syncSetup').onclick","  // HUD cards")].join('\n'),c);
 c.s=c.window.jarvisSync;return c;
}
test('elle eşitleme hatada aynı zamanda başarı bildirmez',async()=>{
 const c=rig();c.s.pull=async()=>{throw Error('kesildi')};
 const msg=await c.syncText(true);assert.doesNotMatch(msg,/Şimdi eşitlendi/);assert.match(msg,/HATA|BAŞARISIZ/);assert(!c.data.has('lastSync'));
});
test('elle eşitleme güncel kuyruk boşalmadan zamanı ilerletmez',async()=>{
 const c=rig();c.data.set('lastSync',7);c.s.push=async()=>false;
 const msg=await c.syncText(true);assert.doesNotMatch(msg,/Şimdi eşitlendi/);assert.match(msg,/bekliyor/i);assert.equal(c.data.get('lastSync'),7);
});
test('kurulumda okunamayan depo açık görünmez',async()=>{
 const c=rig();c.sync.decrypt=async()=>{throw Error('okunamadı')};await c.nodes.syncSetup.onclick();
 assert.notEqual(c.nodes.syncState.textContent,'açık');assert(!c.chips.includes(true));
});
test('kurulumda bekleyen gönderim yeşile dönmez',async()=>{
 const c=rig();c.data.set('sync.pending',3);await c.nodes.syncSetup.onclick();assert(!c.chips.includes(true));
});
test('günlük yedek beklerken tarih ve başarı kaydı yok',async()=>{
 const c=rig();c.s.push=async()=>false;await c.backupGuard();assert(!c.data.has('k2.lastCloud'));assert(!c.ops.includes('başarılı'));
});
test('aktarım beklerken diğer cihaza teslim bildirimi yok',async()=>{
 const c=rig();c.s.push=async()=>false;const msg=await c.transfer('telefon','test');assert.doesNotMatch(msg,/gönderildi|kartı çıkar/);assert.match(msg,/bekliyor/);
});
test('başarılı eşitleme zamanı, yedek ve kurulum görünür',async()=>{
 const c=rig();await c.nodes.syncSetup.onclick();assert.equal(c.nodes.syncState.textContent,'açık');assert.equal(c.chips.at(-1),true);
 assert.match(await c.syncText(true),/Şimdi eşitlendi/);assert(c.data.get('lastSync'));await c.backupGuard();assert(c.data.get('k2.lastCloud'));assert.deepEqual(c.ops,['başarılı']);
});
test('boş dosya yazımla değiştirilemez',async()=>{
 const c=rig();c.sync.readFile=async()=>'';c.data.set('sync.pending',8);await assert.rejects(c.s.push());assert.equal(c.writes.length,0);assert.equal(c.data.get('sync.pending'),8);
});
for(const [name,d] of Object.entries({zaman:{updated:'3'},negatif:{updated:-1},liste:{updated:3,items:null},satır:{updated:3,items:[null]},kesir:{updated:1.1},tür:{updated:3,stock:'eski'}})){
 test('geçersiz uzak kayıt reddedilir • '+name,async()=>{
 const c=rig(d);await assert.rejects(c.s.push());assert.equal(c.writes.length,0);assert.equal(c.updated,1);assert(!c.data.has('syncBase'));
 });
}
test('eksik liste açık silme olamaz',async()=>{
 const c=rig({updated:2,chat:{summary:'ikinci'}});c.items=[{id:'A'}];c.data.set('syncBase',{items:['A']});await c.s.pull();assert.equal(c.items.length,1);assert.equal(c.chat.summary,'ikinci');
});
test('açıkça boş liste bilinen öğeyi siler',async()=>{
 const c=rig({updated:2,items:[]});c.items=[{id:'A'}];c.data.set('syncBase',{items:['A']});await c.s.pull();assert.equal(c.items.length,0);
});
for(const key of ['updated','pending']){
 test('okuma sırasında yeni sohbeti korur • '+key,async()=>{
 const c=rig();c.sync.decrypt=async()=>{c.chat.summary='yeni';if(key==='updated')c.updated++;else c.data.set('sync.pending',7);return {updated:5,chat:{summary:'uzak'}}};
 await c.pullSync();assert.equal(c.chat.summary,'yeni');assert.equal(c.chips.at(-1),false);assert.equal(c.writes.length,0);
 });
}
test('geciken okuma sırasında yeni gönderim silinmez',async()=>{
 const c=rig();c.data.set('sync.pending',10);c.sync.readFile=async()=>{c.data.set('sync.pending',11);return 1};
 assert.equal(await c.s.push(),false);assert.equal(c.writes.length,0);assert.equal(c.data.get('sync.pending'),11);
});
test('reddedilen aktarım geçmişi başarıya dönüştürmez',async()=>{
 const c=rig();c.s.push=async()=>{throw Error('ağ')};const msg=await c.transfer('telefon','test');assert.doesNotMatch(msg,/gönderildi|kartı çıkar/);
});
test('yalnız sohbet değişmişse ilk eşitlemede uzak kopya oluşur',async()=>{
 const c=rig({updated:0});await c.nodes.syncSetup.onclick();assert.equal(c.writes.length,1);assert.equal(c.writes[0].chat.summary,'ilk');
});
test('yalnız etkin proje değişmişse karşıya gider',async()=>{
 const c=rig({updated:0,chat:{summary:'ilk',messages:[]}});c.data.set('activeProject','test');await c.s.pull();assert.equal(c.writes[0]?.activeProject,'test');
});
test('aynı içerik her okumada tekrar yazılmaz',async()=>{
 const c=rig({updated:0,chat:{summary:'ilk',messages:[]}});await c.s.pull();assert.equal(c.writes.length,0);
});
for(const key of ['summary','updated','items','ledger']){
 test('yerel yazım reddi eski sohbeti ve tekrar denemeyi korur • '+key,async()=>{
 const c=rig({updated:3,chat:{summary:'ikinci',messages:[]},items:[{id:'B'}]});
 c.data.set('summary','ilk');c.data.set('items',[]);c.data.set('updated',1);
 const write=c.store.set;c.store.set=(k,v)=>k===key?false:write(k,v);
 await c.pullSync();assert.equal(c.chips.at(-1),false);assert.equal(c.updated,1);assert.equal(c.chat.summary,'ilk');assert.equal(c.data.get('summary'),'ilk');assert.equal(c.data.get('items').length,0);assert.equal(c.data.get('updated'),1);assert.equal(c.writes.length,0);
 c.store.set=write;await c.pullSync();assert.equal(c.chat.summary,'ikinci');assert.equal(c.chips.at(-1),true);
 });
}
for (const hasKnown of [false,true]) {
  for (const transport of ['push','pull']) {
    test('yanıt gelmeden başarısız olan yazımı yeniden dene • '+transport+' known='+hasKnown,async()=>{
      const remote={updated:2,items:[{id:'uzak'}]};
      if (hasKnown)remote.known={items:['uzak']};
      const c=rig(remote);c.items=[{id:'yerel'}];c.data.set('sync.pending',10);
      const save=c.sync.writeFile;
      c.sync.writeFile=async()=>{throw Error('Yapay kesinti')};
      await assert.rejects(c.s[transport]());
      assert.equal(c.writes.length,0);
      assert.deepEqual(c.items.map(it=>it.id).sort().join(','),'uzak,yerel');
      c.sync.writeFile=save;
      await c.s[transport]();
      assert.equal(c.items.map(it=>it.id).sort().join(','),'uzak,yerel');
      assert.equal(c.writes.at(-1)?.items.map(it=>it.id).sort().join(','),'uzak,yerel');
    });
  }
}
for (const key of ['syncKnown','syncBase','updated']) {
  test('eşitleme bilgisi yazılamazsa başarı gösterilmez • '+key,async()=>{
    const c=rig({updated:0,items:[]});
    c.items=[{id:'yerel'}];c.data.set('sync.pending',11);
    const set=c.store.set;c.store.set=(k,v)=>k===key?false:set(k,v);
    await assert.rejects(c.s.push());assert.equal(c.data.get('sync.pending'),11);
    assert.equal(c.writes.length,key==='syncBase'?1:0);
    assert(!c.data.get('syncBase'));
    c.store.set=set;assert.equal(await c.s.push(),true);
    assert.equal(c.writes.at(-1).items[0].id,'yerel');
  });
}
for (const key of ['syncKnown','syncBase']){
  test('salt okumada kalıcılık hatası gizlenmez • '+key,async()=>{
    const c=rig({updated:1,items:[],chat:{summary:'ilk',messages:[]}});
    const save=c.store.set;c.store.set=(k,v)=>k===key?false:save(k,v);
    await assert.rejects(c.s.pull());assert.equal(c.writes.length,0);
  });
}
for(const phase of ['encrypt','writeFile']){
  test('kesintide eski ortak tabanı koru ve yalnız başarılı aktarımdan sonra yenile • '+phase,async()=>{
    const remote={updated:2,items:[{id:'B'}]};
    const c=rig(remote);c.items=[{id:'A'},{id:'L'}];c.data.set('syncBase',{items:['A']});
    c.data.set('sync.pending',8);
    const prev=c.sync[phase];c.sync[phase]=async()=>{throw Error('Yapay kesinti')};
    await assert.rejects(c.s.push());
    assert.equal(c.data.get('syncBase').items.join(','),'A');
    assert.equal(c.items.map(t=>t.id).sort().join(','),'B,L');
    c.sync[phase]=prev;assert(await c.s.push());
    assert.equal(c.data.get('syncBase').items.slice().sort().join(','),'B,L');
    assert.equal(c.writes.length,1);
  });
}
test('uzak saat ilerideyse birleşim zamanı geri gitmez',async()=>{
  const stamp=Date.now()+86400000;
  const c=rig({updated:stamp,items:[{id:'uzak'}]});c.items=[{id:'yerel'}];
  await c.s.push();assert(c.writes[0].updated>=stamp);
});

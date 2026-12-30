'use strict';
// Gerçek kayıt yordamları ve yalnız bellekte tutulan örnekler. Harici hizmet yok.
const test=require('node:test'),a=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
function part(f,x,y){
 const s=fs.readFileSync(path.join(__dirname,'..',f+'.js'),'utf8'),i=s.indexOf(x),j=s.indexOf(y,i);
 a.ok(i>=0&&j>i,x);return s.slice(i,j)
}
function rig(raw){
 const records=new Map(),calls=[],notes=[],base=[{ad:'Örnek Kayıt',id:'a',seanslar:[]}];
 records.set('jarvisapp.patients',JSON.stringify(base));
 if(raw!==undefined)for(const key of ['updated','patients','history','items','summary'])records.set('jarvisapp.'+key,raw);
 const c={window:{},base,records,notes,calls,items:[],chat:{messages:[],summary:''},updated:0,
   localStorage:{getItem:k=>records.get(k)??null,setItem(k,v){
      if('jarvisapp.'+c.block===k)throw Error('kapalı');
      if('jarvisapp.'+c.silent===k)return;
      records.set(k,v)
   },removeItem:k=>records.delete(k)},console:{warn(){}},setTimeout(){},renderItems(){},renderPatients(){},sysInfo(){},scheduleSync(){calls.push(1)},
   note:(s,u)=>notes.push({s,u}),fold:t=>t.toLocaleLowerCase('tr-TR'),short:s=>s,guest:()=>false,
   S:{set(){},get:(k,d)=>d},IT:()=>c.items,log(){},ymd:()=>'',mem:()=>c.items.filter(x=>x.kind==='memory'),jac:(x,y)=>x===y?1:0,
   get:k=>JSON.parse(records.get('jarvisapp.'+k)??'null')};
 vm.createContext(c);
 vm.runInContext(part('app','const store = {','const TZ =')+part('app','function commitRecords(','function removeItem(')+part('plus','let patients = store.get','function patientSummary(')+
   part('desk','  function validateBackup(','  function applyBackup(')+
   part('zihin','  function consolidate()', '  setTimeout(')+part('zihin','  function pin(q)', '\n  /*')+
   ';window.SaturnDesk={validateBackup}; this.add=()=>{patients[0].seanslar.push({t:10,vas:4});return savePatients()};this.list=()=>patients;this.pick=findPatient;',c);
 if(raw!==undefined)vm.runInContext("updated=store.get('updated',0);items=store.get('items',[]);chat={messages:store.get('history',[]),summary:store.get('summary','')};this.insert=()=>{patients.push({ad:'Kişi',id:'b',seanslar:[]});return savePatients()}",c);
 return c;
}
for(const mode of ['block','silent'])for(const field of ['patients','updated']){
 test(mode+' '+field+' başarısızsa kayıt ve bellek tutarlı kalır',()=>{
   const c=rig();c[mode]=field;
   a.throws(()=>c.add());a.equal(c.calls.length,0);
   a.deepEqual(c.get('patients'),c.base);a.equal(c.list()[0].seanslar.length,0);a.equal(c.updated,0);
   c[mode]='';c.add();a.equal(c.get('patients')[0].seanslar.length,1);a.equal(c.calls.length,1)
 })
}
test('eş adlı kişiyi seçmez',()=>{const c=rig();c.list().push({ad:'Örnek Kayıt',id:'b'});a.equal(c.pick('Örnek Kayıt'),undefined)});
test('başka sekmenin güncel hasta kaydına dokunmaz',()=>{
 const c=rig();c.records.set('jarvisapp.patients','[]');a.throws(()=>c.add());a.deepEqual(c.get('patients'),[])
});
test('başka sekmenin zaman damgasını korur',()=>{
 const c=rig();c.records.set('jarvisapp.updated','456');a.throws(()=>c.add());a.equal(c.get('updated'),456);a.deepEqual(c.get('patients'),c.base)
});
test('sabitlenmiş ve arşivlenmiş bilgiyi düzenlemek bayraklarını silmez',()=>{
 const c=rig();c.saveItem({kind:'memory',text:'deneme',pin:true,arsiv:true,arsivNeden:'örnek'});
 c.saveItem({...c.items[0],text:'düzeltildi'});a.equal(c.items[0].pin,true);a.equal(c.items[0].arsiv,true);a.equal(c.items[0].arsivNeden,'örnek')
});
test('depo doluysa sabitleme başarı bildirmez',()=>{
 const c=rig();c.saveItem({kind:'memory',text:'ilk kayıt'});c.block='items';
 a.doesNotMatch(c.pin('ilk'),/Sabitlendi/);a.ok(!c.items[0].pin)
});
test('kopya arşivleme başarısızsa bellek değişmez',()=>{
 const c=rig();for(let i=0;i<2;i++)c.saveItem({kind:'memory',text:'aynı sözcükler'});
 c.block='items';c.consolidate();a.ok(c.items.every(x=>!x.arsiv))
});
test('özel ve sabit bilgiyi otomatik arşivlemez',()=>{
 const c=rig();for(const opts of [{private:true},{pin:true},{}])c.saveItem({kind:'memory',text:'aynı sözcükler',...opts});
 c.consolidate();a.ok(c.items.every(x=>!x.arsiv))
});
const bad={patients:[{},null,[null],[{id:'x',ad:'Deneme',seanslar:[null]}],[{id:'x',ad:'A'},{id:'x',ad:'B'}]],
 ledger:['x',[{d:'2024-02-30',amt:1,type:'gelir'}],[{d:'2024-02-29',amt:'10',type:'gelir'}]],
 stock:[{},[null],[{n:'bant',q:'abc'}],[{n:'Bant',q:2},{n:'bant',q:3}]],
 items:[[{kind:'task',id:'a',text:'x',due:'2026-02-31T12:00'}],[{kind:'task',id:'a',text:'x',done:'false'}]]};
for(const [name,rows] of Object.entries(bad))rows.forEach((x,i)=>test('geçersiz yedek '+name+' '+i,()=>{
 const c=rig();a.throws(()=>c.validateBackup({jarvis:'yedek',veri:{['jarvisapp.'+name]:JSON.stringify(x)}}))
}));
test('önceki biçim ve geçerli artık gün kabul edilir',()=>{
 const c=rig();a.equal(c.validateBackup({jarvis:'yedek',veri:{'jarvisapp.patients':JSON.stringify(c.base),'jarvisapp.stock':'[{"n":"bant","q":2}]','jarvisapp.ledger':'[{"d":"2024-02-29","amt":1,"type":"gelir"}]'}}),3)
});
test('gün ve saat taşmaları ile artık gün',()=>{
 const c=rig(),ok=c.window.jarvisValidDue;
 a.equal(ok('2024-02-29T23:59'),true);
 for(const x of ['2025-02-29T11:00','2026-12-31T24:00','2026-04-31T14:45','2026-01-01T12:60','2026-10-10T10:12x'])a.equal(ok(x),false)
});
test('özel, sabit, benzer metin korunur, birebir tekrar arşivlenir',()=>{
 const c=rig();for(const text of ['Bugün 10 seans','Bugün 11 seans','Bugün 10 seans'])c.saveItem({kind:'memory',text});
 a.equal(c.consolidate(),1);a.equal(c.consolidate(),0);
 a.equal(c.get('items').filter(x=>x.arsiv).length,1);
});
test('eski görev kartı yeni düzenlemeyi geri alamaz',()=>{
 const c=rig();
 vm.runInContext(part('dogruis','  const gorevler =','  function sec(')+';this.finish=bitir',c);
 c.saveItem({kind:'task',text:'İlk'});const orig=c.items[0];
 c.block='items';a.doesNotMatch(c.finish(orig),/✅/);a.ok(!c.items[0].done);
 c.block=null;a.match(c.finish(orig),/✅/);const undo=c.notes.at(-1).u;
 c.saveItem({...c.items[0],text:'İkinci'});a.equal(undo(),false);a.equal(c.items[0].text,'İkinci')
});
test('not geri alma başarısızlıkta yeniden denenebilir',()=>{
 const c=rig();let changed=0;
 c.bubble=()=>({body:{textContent:''},el:{append(b){c.button=b}}});c.document={createElement:()=>({remove(){}})};
 vm.runInContext(part('app','function note(text, undo)','function answerTools('),c);
 c.note('Deneme',()=>++changed===2);const g=c.window.__sonGeri;
 a.equal(g.fn(),false);a.equal(c.window.__sonGeri,g);a.equal(g.fn(),true);a.equal(c.window.__sonGeri,null);a.equal(g.fn(),false);a.equal(changed,2);
});
test('makbuzda kuruşu ve başarısız kasa kaydını doğru gösterir',()=>{
 const c=rig();c.TOOLS={kasa:{run(){throw Error('kota')}}};c.show=text=>c.text=text;
 vm.runInContext(part('yeni','  const tl =','  const getJ =')+part('yeni','  function receipt(','  /* ================= 7)'),c);
 const response=c.receipt('Örnek','750,50','deneme',true);
 a.match(response,/750,50 TL/);a.match(c.text,/elli kuruş/);a.match(response,/doğrulanamadı/);a.doesNotMatch(response,/işlendi/);
 c.block='makbuzNo';a.throws(()=>c.receipt('Örnek','50','deneme',true),/numarası/);
 a.throws(()=>c.receipt('Örnek','-100','deneme',true),/geçersiz/);
});
test('bozuk tutar ve boş stok istemi yazılmaz',()=>{
 const c=rig();c.TOOLS={};c.day=()=> '2026-12-30';c.uid=()=> 'n';c.$=()=>({replaceChildren(){}});c.el=()=>({});
 vm.runInContext(part('features','  let ledger = store.get','  const kasaForm ='),c);
 for(const x of ['-50','10e2','1,2,3','10 + 2','2.3.4','NaN',''])a.throws(()=>c.TOOLS.kasa.run(['gelir',x]));
 a.throws(()=>c.TOOLS.envanter.run(['bant','']));a.equal(c.get('stock'),null);a.equal(c.get('ledger'),null);
 c.TOOLS.kasa.run(['gelir','1.234,50 TL']);a.equal(c.get('ledger')[0].amt,1234.5)
});
for(const [field,rows] of [
 ['archive',[null]],['archive',[{t:200,q:23,a:'y'}]],
 ['oplog',[{t:1}]],['oplog',[{t:-1,status:'tamam',tool:'oku'}]],
 ['items',[{id:'z',text:'a',kind:'task',due:'2026-12-20T24:00'}]],
 ['items',[{id:'z',text:'a',kind:'task',due:'2026-12-20T00:00+20:75'}]]
])test('Yedek ve aktarım engeli '+field+': '+JSON.stringify(rows),()=>{
 const c=rig();vm.runInContext('const CRDT_KEY={};'+part('plus','function validateSyncRecord(','function syncContent('),c);
 a.throws(()=>c.validateBackup({jarvis:'yedek',veri:{['jarvisapp.'+field]:JSON.stringify(rows)}}));
 a.throws(()=>c.validateSyncRecord({updated:1,[field]:rows}));
});
test('geçerli eski günlük, arşiv ve zaman biçimleri',()=>{
 const c=rig();vm.runInContext('const CRDT_KEY={};'+part('plus','function validateSyncRecord(','function syncContent('),c);
 c.validateSyncRecord({updated:1,archive:[{q:'a',a:'b',t:1}],oplog:[{t:1,tool:'oku',status:'tamam'}],
 items:['2028-02-29','2028-02-29T23:59','2028-02-29T23:59:00.000Z','2028-02-29T23:59:00+03:00'].map((due,i)=>({id:String(i),kind:'task',text:'a',due}))});
});
test('bozuk görev saati elle kayıt sırasında da reddedilir',()=>{
 const c=rig();for(const due of ['2026-02-29','2026-12-30T24:00','2026-12-20T07:66'])a.equal(c.saveItem({kind:'task',text:'a',due}),null);
 a.equal(c.items.length,0);a.ok(c.saveItem({kind:'task',text:'a',due:'2028-02-29'}))
});
for(const raw of ['null','{}','"bozuk"','[null]','[]','{hatalı'])test('bozuk başlangıçtan sonra hasta ve görev kaydedilir '+raw,()=>{
 const c=rig(raw);
 a.equal(c.records.get('jarvisapp.patients'),raw);c.insert();a.equal(c.get('patients').length,1);a.ok(Number.isSafeInteger(c.get('updated')));
 a.ok(c.saveItem({kind:'task',text:'deneme',due:'2028-01-03T09:00'}));a.equal(c.get('items').length,1);
 for(const key of ['patients','updated','items','history'])if(raw!=='[]'||key==='updated')a.equal(c.records.get('jarvisapp.bozuk.'+key),raw);
});
test('bozuk verinin kopyası alınamıyorsa eski kaydı değiştirme',()=>{
 const c=rig('{}');c.silent='bozuk.patients';a.throws(()=>c.insert());a.equal(c.records.get('jarvisapp.patients'),'{}');a.equal(c.list().length,0)
});
test('bozuk kayıt yerine başka sekmede yeni hasta geldiğinde ezme',()=>{
 const c=rig('[null]');c.records.set('jarvisapp.patients',JSON.stringify(c.base));a.throws(()=>c.insert());a.deepEqual(c.get('patients'),c.base)
});
test('önceki kurtarma kopyası da korunur',()=>{
 const c=rig('{}');c.records.set('jarvisapp.bozuk.patients','önceki');c.insert();a.equal(c.records.get('jarvisapp.bozuk.patients'),'önceki');a.equal(c.records.get('jarvisapp.bozuk.patients.1'),'{}')
});

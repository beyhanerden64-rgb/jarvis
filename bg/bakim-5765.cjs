'use strict';
const fs=require('node:fs'),vm=require('node:vm'),a=require('node:assert/strict'),path=require('node:path');
const src=f=>fs.readFileSync(path.join(__dirname,'..',f+'.js'),'utf8');
function part(f,x,y){let s=src(f);const i=s.indexOf(x),j=s.indexOf(y,i);a.ok(i>=0&&j>i,x);return s.slice(i,j)}
const api=vm.runInNewContext(part('desk','  function validateBackup(','  const panels=')+';({validateBackup,applyBackup})');
const item={kind:'task',id:'1',text:'eski'},valid={jarvis:'yedek',veri:{'jarvisapp.items':JSON.stringify([item])}};
for(const [key,value] of [['items','[bozuk'],['items','{}'],['items',JSON.stringify([item,item])],['history','"bozuk"'],['history','[null]'],['updated','false'],['summary','[]']]){
 a.throws(()=>api.validateBackup({jarvis:'yedek',veri:{['jarvisapp.'+key]:value}}));
}
a.equal(api.validateBackup(valid),1);
for(const kind of ['task','memory','note','lesson','doc','decision','project'])a.equal(api.validateBackup({jarvis:'yedek',veri:{'jarvisapp.items':JSON.stringify([{...item,kind}])}}),1);
console.log('PASS yedek alanları ve kayıt türleri');
const storeCode=part('app','const store =','const TZ =');
const commit=part('app','function commitRecords(','function removeItem(');
const wrap=part('control','const _persist = persist;', '\n');
function scene(block){
 const mem=new Map(Object.entries(valid.veri)),el={},warnings=[];
 mem.set('jarvisapp.updated','7');
 const context={items:[item],chat:{messages:[],summary:''},updated:7,window:{SaturnDesk:api},renderItems(){},renderChat(){},sysInfo(){},trigger:0,
  note:v=>warnings.push(v),scheduleSync:()=>context.trigger++,setTimeout:()=>0,clearTimeout(){},scheduleReminders(){},$:k=>el[k]??=( {} ),
  localStorage:{getItem:k=>mem.get(k)??null,setItem(k,v){if(k==='jarvisapp.'+block)throw Error('denied');mem.set(k,v)},removeItem:k=>mem.delete(k)}};
 vm.runInNewContext(storeCode+commit+wrap+'\n'+part('app',"$('backupFile').onchange",'/* ================= status'),context);
 return {mem,context,el,warnings};
}
(async()=>{
for(const block of ['items','history','summary','updated',null]){
 const {context:c,mem}=scene(block);
 const result=c.saveItem({...item,text:'yeni'});
 a.equal(c.items[0].text,block?'eski':'yeni');a.equal(c.trigger,block?0:1);
 a.equal(JSON.parse(mem.get('jarvisapp.items'))[0].text,block?'eski':'yeni');
 a.equal(result,block?null:'1');
 if(block){a.equal(mem.size,2);a.equal(mem.get('jarvisapp.updated'),'7');a.equal(c.updated,7)}
}
for(const block of ['updated',null]){
 const {context:c,el}=scene(block);
 const legacy=async messages=>{el.backupFile.files=[{size:250,text:async()=>JSON.stringify({app:'jarvis',items:[{...item,text:'aktarıldı'}],chat:{messages}})}];await el.backupFile.onchange()};
 await legacy('bozuk');a.equal(c.items[0].text,'eski');a.equal(c.trigger,0);
 await legacy([{role:'user',content:'geçerli'}]);a.equal(c.items[0].text,block?'eski':'aktarıldı');a.equal(c.trigger,block?0:1);
}
console.log('PASS görevler, 4 ayrı yazma kesintisi, geri alma, eski yedek');
const add=vm.runInNewContext(part('plus','const trLower =','const short =')+'\nconst '+src('pusula').split('S=store, ')[1].split('\n')[0]+'\n'+part('pusula',' function briefPrompt(',' const reviewModes=')+';({guardReview,briefAnswer,knownSum})');
for(const r of ['100 MB','100 MiB','100 megabayt','yüz megabayt','Test başarıyla geçti.','Yedekleme başarıyla tamamlandı.','Denetim geçti.'])a.match(add.guardReview('Yedek denetimi',r,'plan'),/kanıtı yok/);
for(const q of ['Tek kısa yanıt ver. İki ile üçün toplamını rakamla yaz.','Yalnız rakam. İki ile üçün toplamını rakamla yaz.']){
 a.equal(add.knownSum(q),'5');a.equal(add.briefAnswer(q,'{"answer":"6"}'),'5');
}
console.log('PASS yerel toplam ve kanıtsız öneri denetimi');
for(const zone of ['UTC','Europe/Berlin','Europe/Istanbul']){
 process.env.TZ=zone;
 const c=vm.runInNewContext(part('app','function dueInstant(','function renderItems(')+';({dueText,isLate})',{TZ:{timeZone:'Europe/Istanbul'},now:()=>new Date('2026-12-29T19:01:00+03:00')});
 a.match(c.dueText('2026-12-29T19:00'),/19:00/);a.equal(c.isLate({kind:'task',due:'2026-12-29T19:00'}),true);
}
const c=vm.runInNewContext(part('desk','  function continuity()', '  const duration=continuity();')+'continuity()');
for(let i=0;i<=1500;i++)c.sample(i*60000,i*60000+1,true);
c.stop();c.sample(99999000,99999001,true);a.equal(c.completed().reached24h,true);a.equal(c.completed().reached72h,false);
a.equal(c.evidence(99999000,99999001).reached24h,false);
const shell=vm.runInNewContext(src('sw').split('\n')[3]+';SHELL');
for(const file of ['three-r187.core.min.js','three-r187.module.min.js','anatomi.bin','anatomi.json'])a.ok(shell.includes('anatomi/'+file));
const secret=vm.runInNewContext(part('ultra','  const SECRET =','  function backup(')+';SECRET');
a.ok(secret.test('jarvisapp.set.ntfyTopic'));a.ok(secret.test('jarvisapp.ntfyTopic'));a.ok(!secret.test('jarvisapp.items'));
console.log('PASS üç saat dilimi, ayrı süreler ve çevrimdışı 3B dosyaları');
})().catch(e=>{console.error(e);process.exitCode=1});
{
  const mem = new Map();
  let blocked = false;
  const env = {localStorage:{getItem(key){const k=key.slice('jarvisapp.'.length);return mem.has(k)?JSON.stringify(mem.get(k)):null}},window:{}, TOOLS:{}, day:()=> '2026-12-29', uid:()=> 'test', fold:s=>s.toLowerCase(),
    renderKasa(){}, renderStock(){}, store:{get:(k,d)=>mem.get(k)??d,set(k,v){if(blocked)return false;mem.set(k,v);return true}}};
  vm.runInNewContext(part('features','  let ledger =','  function renderKasa()'), env);
  const {kasa,kasa_ozet,envanter}=env.TOOLS;
  kasa.run(['gelir','20']); envanter.run(['bant','5']);
  blocked=true;
  a.throws(()=>kasa.run(['gelir','500']),/KAYDEDİLEMEDİ/);
  a.throws(()=>envanter.run(['bant','+2']),/KAYDEDİLEMEDİ/);
  a.throws(()=>envanter.run(['yeni','4']),/KAYDEDİLEMEDİ/);
  a.match(kasa_ozet.run([]),/gelir 20 TL/);a.equal(envanter.run([]),'bant: 5');
  blocked=false;
  kasa.run(['gelir','2']);envanter.run(['bant','+1']);
  a.deepEqual(Array.from(mem.get('ledger'),row=>row.amt),[20,2]);
  a.equal(mem.get('stock').length,1);a.equal(mem.get('stock')[0].q,6);
  console.log('PASS başarısız kasa ve stok yazmaları özete veya sonraki kayda sızmadı');
}

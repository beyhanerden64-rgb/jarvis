const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict');
const root=process.argv[2]||path.join(__dirname,'..');
const app=fs.readFileSync(path.join(root,'app.js'),'utf8');
const part=(a,b)=>app.slice(app.indexOf(a),app.indexOf(b,app.indexOf(a)+1));
const shared=new Map(),warnings=[];
function tab(){
 const g={window:{},setTimeout(){},clearTimeout(){},renderItems(){},sysInfo(){},scheduleSync(){},note:s=>warnings.push(s),
 localStorage:{getItem:k=>shared.get(k)??null,setItem:(k,v)=>shared.set(k,v),removeItem:k=>shared.delete(k)}};
 vm.runInNewContext(part('const store = {','/* ================= auth & network')+'\n'+part('function commitRecords(','function removeItem(')+'\n'+part('/* long-term memory:', '/* ================= voice:'),g);
 return g;
}
const data=k=>JSON.parse(shared.get('jarvisapp.'+k)||'[]');
const add=(c,id)=>c.saveItem({kind:'note',id,text:'örnek '+id});
(async()=>{
 const left=tab(),right=tab();
 a.equal(add(left,'1'),'1');
 const result=add(right,'2');
 console.log('İkinci sekme',result,'disk',data('items').map(x=>x.id));
 a.equal(result,null);a.deepEqual(data('items').map(x=>x.id),['1']);
 a.equal(await right.remember('ikinci','yanıt'),false);
 const reload=tab();a.equal(add(reload,'2'),'2');a.deepEqual(data('items').map(x=>x.id),['1','2']);
 a.equal(await left.remember('eski','yanıt'),false);
 a.equal(await reload.remember('yeni','yanıt'),true);
 a.equal(add(left,'3'),null);a.deepEqual(data('history').map(x=>x.content),['yeni','yanıt']);
 a.deepEqual(data('items').map(x=>x.id),['1','2']);
 a.ok(warnings.length>=3);
 const before=tab();
 shared.clear();
 a.equal(add(before,'4'),null);
 a.equal(shared.size,0);
 const fresh=tab();a.equal(add(fresh,'5'),'5');
 const changed=tab(),old=changed.localStorage.setItem;
 changed.localStorage.setItem=(k,v)=>{
   old(k,v);
   if(k==='jarvisapp.history')shared.set('jarvisapp.items',JSON.stringify([{id:'external',kind:'note'}]));
 };
 a.equal(add(changed,'6'),null);
 a.deepEqual(data('items').map(x=>x.id),['external']);
 a.ok(warnings.some(t=>t.includes('Geri alma tamamlanamadı')));
 console.log('PASS temizlenmiş depo ve yazım arasında değişen başka kayıt korundu.');
 console.log('PASS eski iki görünüm yeni notu ve sohbeti değiştirmedi, güncel görünüm yazabildi.');
})().catch(e=>{console.error(e.message);process.exitCode=1});

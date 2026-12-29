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
(async()=>{
 const results=[];
 const copy=x=>structuredClone(x);
 for(const kind of ['items','patients','ledger','stock','archive','oplog'])
 for(const format of ['old','known'])
 for(const method of ['push','pull'])
 for(const step of ['encrypt','writeFile','lost-reply'])
 for(const prior of [false,true])
 for(const repeats of [1,3]){
   const field=kind==='oplog'?'opLog':kind;
   const row=(id,t)=>({id,t,n:id,q:id,mt:t,status:'başarılı',kind:'task',text:id});
   const left=row('left',12),right=row('right',13),gone=row('gone',10);
   const remote={updated:5,[kind]:[right]};
   let c=rig(remote);
   if(format==='known')remote.known=c.s.base({[kind]:prior?[gone,right]:[right]});
   const seed=prior?[gone,left]:[left];
   c.data.set('syncBase',c.s.base({[kind]:prior?[gone]:[]}));
   c.data.set('sync.pending',7);c.data.set(kind,copy(seed));
   if(kind!=='ledger'&&kind!=='stock')c[field]=copy(seed);
   let fail=0,cleanReads=0;const ids=it=>it.map(x=>x.id).sort().join(',');
   for(let i=0;i<repeats;i++){
     const old=c.sync;
     c.sync={...old,[step==='encrypt'?step:'writeFile']:async(k,v)=>{
        if(step==='lost-reply')Object.assign(remote,copy(v));
        throw Error('beklenen');
     }};
     try{
       const result=await c.s[method]();
       // Yanıt kaybolduğunda uzak kopya önceden güncellenmiştir.
       // Sonraki okuma yalnız iki tarafta aynı kayıtlar varsa yazmadan bitebilir.
       if(i>0 && step==='lost-reply' && method==='pull' && result===undefined &&
            ids(remote[kind])==='left,right' && ids(c.data.get(kind))==='left,right' &&
            c.writes.length===0)cleanReads++;
     }catch(e){if(e.message==='beklenen')fail++;else throw e;}
     // Yeniden açılışta yalnız kalıcı veriyi taşı.
     const next=rig(remote);
     for(const [k,v] of c.data)next.data.set(k,copy(v));
     next.updated=next.data.get('updated')||1;
     if(kind!=='ledger'&&kind!=='stock')next[field]=copy(next.data.get(kind));
     c=next;
   }
   const done=await c.s.push();
   const saved=ids(c.writes.at(-1)?.[kind]||[]),local=ids(c.data.get(kind)||[]);
   results.push({kind,format,method,step,prior,repeats,fail,cleanReads,saved,local,ok:!!done&&local==='left,right'&&saved==='left,right'&&fail>=1&&fail+cleanReads===repeats});
 }
 for (const name of [...new Set(results.map(r=>r.kind))]){
    const rows=results.filter(x=>x.kind===name);
    console.log('RETRY',name,rows.filter(x=>x.ok).length,rows.length);
 }
 assert.equal(results.length,288);
 assert.equal(results.filter(x=>x.ok).length,288);
 console.log('total',results.length,'pass',results.filter(x=>x.ok).length,'fail',results.filter(x=>!x.ok).length);
})().catch(e=>{console.error(e);process.exit(1)});

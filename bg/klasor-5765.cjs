'use strict';
// Yalnız taklit yardımcı ve dosya adları. Bilgisayara, dosya sistemindeki klasörlere veya ağa istek yok.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),a=require('node:assert/strict');
const read=k=>fs.readFileSync(path.join(__dirname,'..',k+'.js'),'utf8');
const plus=read('plus'),src=read('kesin');
const start=src.indexOf('if ((m = f.match(/^(?:bilgisayarim(?:daki|da)?'),end=src.indexOf('\n      }',start);
const core=plus.slice(plus.indexOf('const WRITE_TOOLS ='),plus.indexOf('/* ================= şifreli eşitleme'));
const fold=src.split('\n').find(x=>x.startsWith('  const fold ='));
a.ok(start>0&&end>start&&core.length>3000&&fold);
let count=0;
async function probe(q,config={}){
 count++;
 const calls=[],prompts=[],notes=[],ops=[],pending=[];
 let epoch=1,lock=!!config.lock;
 const window={jarvisGec:{ep:()=>epoch},jarvisUltra:{guest:()=>!!config.guest},SaturnCore:{restricted:()=>lock}};
 const ctx={window,pcLocal:!config.off,sync:{ready:()=>false},setTimeout:f=>pending.push(f),_lc:t=>'iç '+t,
  confirmAction:async t=>{prompts.push(t);if(config.cancel==='turn'||config.cancel==='late'&&prompts.length===2)epoch++;
   if(config.cancel==='lock')lock=true;
   return config.cancel!=='deny'&&!(config.cancel==='second'&&prompts.length===2)},
  note:s=>notes.push(s),logOp:()=>1,updateOp:(_,v)=>ops.push(v),pcCall:async (name,args)=>{
   calls.push([name,args.join('|')]);
   if(config.cancel==='after')epoch++;
   if(config.error)throw Error('bağlantı gecikmesi');
   return {text:config.receipt??(name==='klasor_ac'?'Klasör açıldı: C:\\Users\\deneme\\'+args[0].slice(2):'yapay liste')};
  },TOOLS:{pc:{}},PC_RISKY:new Set(),opt:k=>k==='dryRun'?(config.dry?'1':'0'):k==='autonomy'&&config.manual?'0':'1',
  short:s=>s,DOMException};
 const run=vm.runInNewContext(fold+'\n'+core+'\n(t)=>{const f=fold(t);let m;'+src.slice(start,end)+';return null}',ctx);
 const reply=run(q);
 for(const cb of pending)await cb();
 return {reply,calls,prompts,notes,ops};
}
(async()=>{
 const q='İndirilenler klasörünü aç';
 for(const [name,dir] of [['İndirilenler','Downloads'],['Masaüstü','Desktop'],['Belgeler','Documents']]){
   for(const action of ['aç','göster','listele']){
    const offline=await probe(name+' klasörünü '+action,{off:true});
    a.ok(offline.reply.includes(name+' klasörü '+(action==='aç'?'açılamadı':'listelenemedi')));
    a.match(offline.reply,/bağlı değil.*Bağlantı/);
    a.equal(offline.prompts.length+offline.calls.length+offline.ops.length,0);
    const x=await probe(name+' klasörünü '+action);
    a.equal(x.prompts.length,1);a.equal(x.calls.length,1,JSON.stringify(x));
    a.deepEqual(x.calls,[[action==='aç'?'klasor_ac':'klasor_listele','~/'+dir]]);
    if(action==='aç'){
     a.match(x.prompts[0],/bilgisayarda aç/);
     a.deepEqual(x.ops,['beklemede']);a.match(x.notes[0],/doğrulanamadı/);a.doesNotMatch(x.notes[0],/Klasör açıldı|C:|Users/);
    }else{a.match(x.prompts[0],/50 adı/);a.match(x.notes[0],/yapay liste/)}
   }
 }
 const off=await probe(q,{off:true});a.match(off.reply,/bağlı değil/);a.equal(off.prompts.length+off.calls.length,0);
 for(const c of [{lock:true},{guest:true},{dry:true},{cancel:'deny'},{cancel:'turn'},{cancel:'lock'},{manual:true,cancel:'second'},{manual:true,cancel:'late'}])a.equal((await probe(q,c)).calls.length,0);
 for(const v of ['İndirilenler klasörünü açma','Belgelerimi sil','Bu klasörü aç','C:/test klasörünü aç','Belgelerimi göster'])a.equal((await probe(v)).calls.length,0);
 for(const c of [{error:true},{receipt:''},{receipt:'Klasör açıldı: C:\\Users\\deneme\\Documents'},{receipt:'Tamam'}]){
  const x=await probe(q,c);a.equal(x.calls.length,1,JSON.stringify(x));a.deepEqual(x.ops,['başarısız']);a.doesNotMatch(x.notes.join(''),/Klasör açıldı|C:|Users|iletildi/);
 }
 const stale=await probe(q,{cancel:'after'});a.equal(stale.calls.length,1);a.equal(stale.notes.length,0);
 console.log('PASS',count,'taklit klasör komutu, onay, iptal ve çıktı denetimi. Gerçek ekran kontrolü yapılmadı.');
})().catch(e=>{console.error(e);process.exitCode=1});

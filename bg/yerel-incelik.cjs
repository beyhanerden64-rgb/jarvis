'use strict';
// Aynı VM düzeneği, sabit ve hayali kayıtlar.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const file=path.join(__dirname,'core-test.cjs');
const setup=fs.readFileSync(file,'utf8').split('let bad=0;async function test')[0];
const {core,browser,state,calls,ui}=new Function('require','__dirname',setup+';return {core,browser,state,calls,ui}')(require('node:module').createRequire(file),__dirname);
(async()=>{
 const t=Date.now()-100;
 browser.items.push({text:'Dizüstü internet kesintisi',kind:'task',created:t-200},
 {text:'Bilgisayar toplantı dosya fotoğraf araç rehber proje not',kind:'project',created:t-5});
 browser.archive.push({q:'PC mikrofonu çalışmıyor',t});
 for(const flag of ['private','arsiv','archived','done','deleted','silindi','incognito','hidden']){
  browser.archive.push({q:'Bilgisayar gizli '+flag,t,[flag]:true});
  browser.items.push({text:'Bilgisayar gizli '+flag,kind:'note',created:t,[flag]:true});
 }
 browser.archive.push({q:'PC gizli ek',a:'şifre 123',t},{q:'PC parola 1234',t},{q:'Bilgisayar gelecek',t:t+99999});
 const q='Yerel hafızada ara bilgisayar internet kesinti';
 const r=core.route(q);
 assert.match(r.split('\n')[0],/Dizüstü/);assert.match(r,/mikrofon/);
 assert.doesNotMatch(r,/gizli|parola|gelecek/);
 const links=core.route('Yerel bağlantılar bilgisayar');
 for(const name of ['ses','bağlantı','kesinti','toplantı'])assert(links.includes(name+' · 1 kayıt'),links);
 assert.match(core.route('Yerel hafızada ara'),/konuyu yaz/);
 assert.match(core.route('Yerel hafızada ara şifre'),/Kişisel/);
 assert.match(await core.run('memory',{q:'bilgisayar'}),/toplantı/);
 assert.doesNotMatch(await core.run('memory',{q:'bilgisayar'}),/gizli|gelecek/);
 state.set('core.memory',false);assert.match(core.route(q),/kapalı/);
 state.set('core.memory',true);ui.lock={hidden:false};assert.equal(core.route(q),null);ui.lock.hidden=true;
 assert.equal(calls.length,0);console.log('PASS local search, ranking, co-occurrence, private flags, lock, offline');
 const sent=[];
 browser.pcLocalCall=async(name,args,grant)=>{
   assert.equal(grant,false);assert.equal(name,'yerel_model');sent.push(args[0]);
   return {ok:true,text:'örnek yanıt',data:{model:'test'}};
 };
 const topic='Bir dosya yedeği oluşturmak';
 await Promise.all(['plan','check','risk'].map(review=>core.run('local',{q:topic,review})));
 assert.equal(new Set(sent).size,3);
 for(const s of sent){assert(s.endsWith(topic));assert.doesNotMatch(s,/gizli|mikrofon|Dizüstü/)}
 await assert.rejects(core.run('local',{q:'şifre',review:'plan'}));
 await assert.rejects(core.run('local',{q:topic,review:'invalid'}));
 await core.run('local',{q:topic});assert.equal(sent.at(-1),topic);assert.equal(sent.length,4);
 ui.coreRole.value='local';ui.coreQuery.value='Risk: '+topic;await ui.coreRun.onclick();
 assert.equal(sent.at(-1),sent[2]);assert.equal(sent.length,5);
 assert.equal(calls.length,0);
 console.log('PASS separate role prompts, input filtering, unchanged ordinary call');
 if(process.argv.includes('--prompts'))process.stdout.write('CASES '+JSON.stringify(sent.slice(0,3))+'\n');
})().catch(e=>{console.error(e);process.exit(1)});

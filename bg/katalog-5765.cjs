'use strict';
const fs=require('node:fs'),vm=require('node:vm'),a=require('node:assert/strict');
const read=f=>fs.readFileSync(require('node:path').join(__dirname,'..',f),'utf8');
const c={window:{},store:{get:(k,d)=>d,set(){}},localCommand:()=>null,TOOLS:{},TOOL_GROUPS:[],toolsPrompt:()=>''};
vm.runInNewContext(read('komutlar.js'),c);
const api=c.window.jarvisKomutlar,rows=JSON.parse(read('komut-kaydi.json')).komutlar;
const pairs=rows.map(r=>JSON.stringify([r.ph,r.mod])).sort();
a.deepEqual(Array.from(api.KAT,r=>JSON.stringify(r)).sort(),pairs);
a.equal(new Set(pairs).size,pairs.length);
const stats=api.stats();
a.equal(stats.n,2700);a.equal(stats.distinct,2696);
a.equal(stats.distinct,new Set(rows.map(r=>r.ph)).size);
a.equal(stats.mod,new Set(rows.map(r=>r.mod)).size);
for(const t of ['Kaç komutun var?', 'Komut bilgisi', 'Tüm komutlar', 'Komut kataloğu']){
 const answer=c.localCommand(t);
 a.match(answer,/2700 kayıt.*2696 farklı ifade/);
 a.doesNotMatch(answer,/hazır komut/);
}
a.match(c.toolsPrompt(),/2700 kayıt.*2696 farklı ifade/);
console.log('PASS katalog eşleştirmesi',stats.n,stats.distinct,stats.mod,'modül. Kayıt kontrolü, yürütme değil.');
api.selfTest().then(t=>{a.equal(t.ok,t.n,t.text);console.log('PASS katalog öz sınaması',t.ok,t.n)}).catch(e=>{console.error(e);process.exitCode=1});

'use strict';
const assert=require('node:assert/strict'),{inspect}=require('./dayaniklilik-kanit.cjs');
const t=Date.parse('2026-12-29T00:00:00Z'),sha='1234567890abcdef1234567890abcdef12345678',session='test',hours=24;
const mk=(hours=24)=>{const rows=[{at:new Date(t).toISOString(),hours,sha,session,status:'START'}];
for(let n=1;n<=hours*60;n++)rows.push({at:new Date(t+n*60000).toISOString(),session,hours,status:'SAMPLE',n,elapsed:n*60000,gap:60000,ok:true});
rows.push({at:rows.at(-1).at,session,hours,sha,status:'END',samples:hours*60,elapsed:hours*3600000,result:'PASS'});return rows};
const tests=[
 ['bozuk başlangıç',x=>{x[0]=null;return x},false],
 ['bozuk ara satır',x=>{x[3]=null;return x},false],
 ['ara kayıtta aday değişikliği',x=>{x[400].sha='e'.repeat(40);return x},false],
 ['hatalı başlangıç',x=>{x[0].error='başlatılamadı';return x},false],
 ['başarısız başlangıç',x=>{x[0].ok=false;return x},false],
 ['başarısız bitiş',x=>{x.at(-1).ok=false;return x},false],
 ['duvar saati hedefe bir saniye eksik',x=>{x.at(-2).at=x.at(-1).at=new Date(t+86400000-1000).toISOString();return x},false],
 ['ara sayaç aralığı tutarsız',x=>{x[400].elapsed-=4200;x[401].elapsed+=4200;return x},false],
 ['örnek başarı göstergesi yok',x=>{delete x[600].ok;return x},false],
 ['geçersiz kısa aday kimliği',x=>{x[0].sha='fake';x.at(-1).sha='fake';return x},false],
 ['sahte yinelenen zaman damgası',x=>{const a=x[599];x[600].at=a.at;x[600].elapsed=a.elapsed;x[600].gap=0;x[601].gap=105000;return x},false],
 ['ölçüm negatif bellek değeri',x=>{x[600].heap=-24;return x},false],
 ['bitiş hatası PASS ile saklanamaz',x=>{x.at(-1).error='cihaz kesildi';return x},false],
 ['bitiş saati sayaçla uyuşmuyor',x=>{x.at(-1).at=new Date(t+86400000+60000).toISOString();return x},false],
 ['tam sentetik kanıt biçimi',x=>x,true],
 ['bitişi olmayan 35 dakika',x=>x.slice(0,36),false],
 ['sahte bitiş',x=>[...x.slice(0,36),x.at(-1)],false],
 ['farklı SHA',x=>{x.at(-1).sha='wrong';return x},false],
 ['başka oturum örneği',x=>{x[600].session='new';return x},false],
 ['atlanan örnek',x=>{x.splice(600,1);return x},false],
 ['bozuk aralık',x=>{x[600].gap=180000;return x},false],
 ['saat sıçraması',x=>{x[600].at=new Date(t+600*60000+3600000).toISOString();return x},false],
 ['hatalı örnek',x=>{x[600].ok=false;return x},false],
 ['eksik örnek ve hedef',x=>{x.at(-1).elapsed=1;return x},false]
];
for(const [label,mut,want]of tests){assert.equal(inspect(mut(mk()),{hours,sha}).pass,want,label);console.log('PASS '+label)}
const long=mk(72);
assert.equal(inspect(long,{hours:72,sha}).pass,true);
assert.equal(inspect(long,{hours:72,sha,maxGap:NaN}).pass,false);
long[4100].session='yeniden';
assert.equal(inspect(long,{hours:72,sha}).pass,false);
console.log('KANIT '+(tests.length+3)+'/'+(tests.length+3)+' (sentetik biçim, gerçek süre değildir)');


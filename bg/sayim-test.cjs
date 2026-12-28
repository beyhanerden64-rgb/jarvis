'use strict';
const fs=require('node:fs'),check=require('node:assert/strict');
process.chdir(require('node:path').join(__dirname,'..'));
const read=f=>fs.readFileSync(f,'utf8'),db=JSON.parse(read('komut-kaydi.json'));
const groups=[db.toplam,JSON.parse(read('komut-kaydi-ozet.json')).toplam];
for(const g of groups){
  check.equal(g.komut,db.komutlar.length,'Toplam');
  for(const [k,n] of Object.entries(g))if(k!=='komut')check.equal(n,db.komutlar.filter(c=>c.durum===k).length,k);
}
check.equal(new Set(db.komutlar.map(x=>x.ph+'|'+x.mod)).size,db.komutlar.length);
check.equal(db.moduller.reduce((a,m)=>a+m.n,0),db.komutlar.length);
check.ok(read('KOMUT-KAYDI.md').includes('Toplam '+db.komutlar.length+' kayıtlı'));
check.ok(!read('eylem.js').includes("['WhatsApp aç + mesaj hazırla', true,"));
console.log('PASS katalog, ayrıntı, modüller, özet, belge ve cihaz önkoşulları');

const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const s=fs.readFileSync('pusula.js','utf8'),m=s.indexOf(' function briefPrompt('),end=s.indexOf(' const reviewModes=',m);
assert(m>0&&end>m);
const fold=t=>String(t).toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
const normalize=t=>fold(t).replace(/['’]/g,' ').replace(/[?!.:,]+/g,' ').replace(/\s+/g,' ').trim();
const {briefPrompt,briefAnswer,guardReview}=vm.runInNewContext(s.slice(m,end)+';({briefPrompt,briefAnswer,guardReview})',{normalize,fold});
const req=JSON.parse(fs.readFileSync(0,'utf8'));
let out;
if(req.type==='prompt')out=briefPrompt(req.q);
else if(req.type==='decode')out=guardReview(req.q,briefAnswer(req.q,req.raw));
else{
 assert.equal(briefPrompt('Günümü planla'),'Günümü planla');
 assert.equal(briefAnswer('Normal yanıt','Uzun metin'),'Uzun metin');
 assert.equal(briefAnswer('Tek kısa yanıt ver','{"answer":"örnek","other":1}'),'');
 for(const unit of ['MB','MiB','GB','GiB']){
   assert.match(guardReview('Yedek boyutu bilinmiyor','100 '+unit),/kanıtı yok/);
   assert.equal(guardReview('Yedek boyutu 16 '+unit,'16 '+unit),'16 '+unit);
 }
 out='PASS kısa yanıt ve miktar koruması'
}
process.stdout.write(out);

'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {readTurnProof}=require('./turn-proof.cjs');
const node=(classes,text)=>({classList:{contains:x=>classes.split(' ').includes(x)},cloneNode:()=>({querySelectorAll:()=>[],innerText:text}),textContent:text});
function proof(rows,old){
  global.document={getElementById:()=>({children:rows})};
  global.window={__niyetProofBefore:new Set(old),jarvisSesAgi:{T:{ev:[{k:'prior'},{k:'karar',d:'KOMUT'}]}}};
  try{return readTurnProof({ev:1})}finally{delete global.window;delete global.document;}
}
const prior=node('msg ai','Eski rapor'),oldMe=node('msg me','Eski komut'),me=node('msg me','onu aç'),reply=node('msg ai','Hangisini açayım?');
const late=node('msg ai gec','⏱ (önceki komutun sonucu) YALITILMIŞ ESKİ İŞİN SONUCU');
test('normal tur',()=>assert.deepEqual(proof([oldMe,prior,me,reply],[oldMe,prior]).ai,['Hangisini açayım?']));
test('geç sonuç önceki turda: yeni yanıt tek başına',()=>{let r=proof([oldMe,late,prior,me,reply],[oldMe,prior]);assert.deepEqual(r.ai,['Hangisini açayım?']);assert.equal(r.oldProof,true);});
test('sabit sayıya dayanan eski ölçüm yanlışı tekrarlanabilir',()=>{const rows=[oldMe,prior,late,me,reply];assert.match(rows.filter(x=>x.classList.contains('ai')).slice(1)[0].textContent,/önceki komutun sonucu/);assert.deepEqual(proof(rows,[oldMe,prior]).ai,['Hangisini açayım?']);});
test('geç sonuç yeni turdan sonra ise hata',()=>assert.throws(()=>proof([oldMe,prior,me,late,reply],[oldMe,prior]),/geç sonucu/));
test('yeni kullanıcı balonu yoksa hata',()=>assert.throws(()=>proof([oldMe,prior,reply],[oldMe,prior]),/Tek yeni kullanıcı/));
test('iki yeni kullanıcı balonu varsa hata',()=>assert.throws(()=>proof([oldMe,prior,me,node('msg me','başka'),reply],[oldMe,prior]),/Tek yeni kullanıcı/));
test('yanıt yoksa başarı üretilmez',()=>assert.deepEqual(proof([oldMe,prior,me],[oldMe,prior]).ai,[]));
test('karar kapsamı korunur',()=>assert.equal(proof([oldMe,prior,me,reply],[oldMe,prior]).k[0].d,'KOMUT'));

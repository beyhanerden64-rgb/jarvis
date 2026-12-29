'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f));
const ort=require(root+'/zerre/ort/ort.wasm.min.js');
ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths=require('node:url').pathToFileURL(root+'/zerre/ort/').href;
ort.env.wasm.wasmBinary=read('zerre/ort/ort-wasm-simd-threaded.wasm');
require(root+'/zerre/phonemize-tr.js');
(async()=>{
 const tts=await ort.InferenceSession.create(read('zerre/model.onnx'),{executionProviders:['wasm']});
 const lex=JSON.parse(read('zerre/lexicon-tr.json')),config=JSON.parse(read('zerre/model.json'));
 const source=read('zerre/worker.js').toString(),local=read('yerelses.js').toString();
 const normalize=vm.runInThisContext('(function(){'+local.slice(local.indexOf('const B ='),local.indexOf('/* ---------- model'))+';return normalize})()');
 let events=[];
 const speak=vm.runInThisContext('(function(ort,session,config,lexicon,symbols,postMessage){'+source.slice(source.indexOf('const PEAK'),source.indexOf('onmessage = async'))+';return speak})')(ort,tts,config,lex,lex.symbols,e=>events.push(e));
 const sentences=['Merhaba, bugün hava nasıl?', 'Tamam, sayaç başlatmıyorum.', 'Sayaç 1,5 dakika sonra dolacak.', 'Saat 14:05.', 'Sonuç 3.14 ve 3,14.', 'Borç 12.50 TL.', 'Sıcaklık -5°C.', 'Başarı oranı %75.', 'İnternet bağlantısı kurulamadı. Lütfen yeniden dene.', 'Evet.', 'Başlangıç. '+('Sabah yürüyüşünde kuşların seslerini dinledim ve yeşil ağacın altında dinlendim '.repeat(9).trim())+'. Bitti.'];
 let rows=[];
 for(const [i,raw] of sentences.entries())for(let voice=0;voice<2;++voice){
  let text=normalize(raw);events=[];let t=performance.now();
  await speak({id:i,text,voice,speed:1});
  let dur=Math.round(performance.now()-t),end=events.at(-1), audio=end.audio||[],peak=0;
  for(let v of audio)peak=Math.max(peak,Math.abs(v));
  let parts=events.filter(e=>e.type==='sentence'),tot=parts[0]?.total||0,miss=tot-parts.length;
  let entry=[i,voice,normalize(raw).slice(0,64),dur,Math.round(audio.length/config.sample_rate*1000),+peak.toFixed(4),parts.length,tot,miss,end.type];
  console.log(entry.join(' / '));rows.push(entry)
 }
 const a=require('node:assert/strict');
 a.equal(rows.length,22);
 for(const row of rows){
   a.equal(row[9],'done');a(row[5]>0.005&&row[5]<=1);a.equal(row[8],0);
   if(row[0]===10){a(row[4]>10000);a(row[6]>=4)}
 }
 a.equal(normalize('3.14'),'üç virgül on dört');
 a.equal(normalize('3,14'),'üç virgül on dört');
 a.equal(normalize('Saat 14.05'),'Saat on dört sıfır beş');
 a.equal(normalize('14:05'),'on dört sıfır beş');
 a.equal(normalize('12.50 TL'),'on iki virgül elli lira');
 events=[];
 await speak({id:11,voice:0,speed:1,text:'Başlangıç. '+'deneme'.repeat(280)+'. Son.'});
 a.deepEqual(events.map(e=>e.type),['error']);
 await tts.release();
 console.log('PASS 22 ses üretimi, 5 sayı biçimi, tek parça sınır aşımı');
})().catch(e=>{console.error(e);process.exitCode=1})

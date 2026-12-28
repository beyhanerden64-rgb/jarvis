'use strict';
// Mikrofon ve dış bağlantı olmadan paketlenmiş gerçek modelleri çalıştır.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),a=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f));
const ort=require('../zerre/ort/ort.wasm.min.js');
const ortDir=require('node:url').pathToFileURL(path.join(root,'zerre/ort')+path.sep).href;
ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths=ortDir;
ort.env.wasm.wasmBinary=read('zerre/ort/ort-wasm-simd-threaded.wasm');
require('../zerre/phonemize-tr.js');
(async()=>{
 const opts={executionProviders:['wasm']};
 const tts=await ort.InferenceSession.create(read('zerre/model.onnx'),opts);
 const lex=JSON.parse(read('zerre/lexicon-tr.json'));
 const phones=zerre.phonemize('Merhaba, bugün hava nasıl?',lex,lex.symbols);
 const source=read('zerre/worker.js').toString();
 const start=source.indexOf('async function synthesize('),end=source.indexOf('async function speak(');
 a.ok(start>=0&&end>start);
 const synth=vm.runInThisContext('(function(ort,session){'+source.slice(start,end)+';return synthesize})')(ort,tts);
 for(const voice of [0,1]){
  const audio=await synth(phones,voice,1);a.ok(audio.length>1000&&audio.every(Number.isFinite)&&audio.some(n=>Math.abs(n)>.005));
  console.log('PASS yerel Türkçe sentez',voice,audio.length);
 }
 await tts.release();
 const vad=await ort.InferenceSession.create(read('vad/silero_vad.onnx'),opts);
 const result=await vad.run({input:new ort.Tensor('float32',new Float32Array(576),[1,576]),sr:new ort.Tensor('int64',BigInt64Array.of(16000n),[]),state:new ort.Tensor('float32',new Float32Array(256),[2,1,128])});
 const p=result.output.data[0];a.ok(p>=0&&p<.5);console.log('PASS VAD sıfır ses',p);
 await vad.release();
 a.ok(WebAssembly.validate(read('vad/rnnoise.wasm')));
 const env={window:{},store:{get:(k,d)=>d},document:{querySelector:()=>null},setTimeout(){},localCommand(){},fetch:async()=>({arrayBuffer:async()=>Uint8Array.from(read('vad/rnnoise.wasm')).buffer})};
 vm.runInNewContext(read('denoise.js').toString(),env);
 const filter=env.window.jarvisDenoise;await filter.load();a.ok(filter.ready,filter.err);
 const input=Float32Array.from({length:4800},(_,i)=>.05*Math.sin(i*.2)),out=filter.clean([input],48000)[0];
 a.notEqual(out,input);a.ok(out.length===input.length&&out.every(Number.isFinite));
 console.log('PASS RNNoise',out.length);
})().catch(e=>{console.error('FAIL',String(e).slice(0,460));process.exitCode=1})

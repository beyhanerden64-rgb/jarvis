'use strict';
// Gerçek kayıt kararını dene. Zaman ve örnekler sentetiktir. Mikrofon ve uzak istek yok.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const app=fs.readFileSync(path.join(process.argv[2]||path.join(__dirname,'..'),'app.js'),'utf8');
const a=app.indexOf('const recorder = {'),b=app.indexOf('  finish() {',a);
assert(a>0&&b>a);
const program=new vm.Script(app.slice(a,b)+'finish(){if(!this.active)return;this.active=false;ended(Date.now())}}; recorder');
async function run(cold,onset,delay,smart,track,pause=1000,prob=null){
 let t=100000,frame,done,firstEnd;
 const vad={ready:false,push(){},reset(){},state:{frames:0,lastSpeechAt:0,speechMs:0},turnReady:smart,turn:async()=>prob};
 const ctx={window:{jarvisVAD:vad},AudioHub:{prime(){},mic:async()=>({getAudioTracks:()=>[]}),capture:(s,f)=>{frame=f;return{}}},wake:{stop(){}},server:{stt:true},micOn:false,setPhase(){},setInterval(){},clearInterval(){},continuous:false,setting:()=>pause,JarvisLiveDictation:{endPause:n=>n},Date:{now:()=>t},ended:now=>{done=now-100000}};
 const recorder=program.runInNewContext(ctx);await recorder.start();assert(frame);
 const speech=new Float32Array(1600).fill(.12),silence=new Float32Array(1600);
 for(let i=0;i<55;i++){
   t=100000+i*100;
   const speaking=i>=onset&&i<onset+16;
   if(i>=cold){vad.ready=true;vad.state.frames+=5}
   if(vad.ready&&speaking&&track&&i>=cold+delay){vad.state.lastSpeechAt=t;vad.state.speechMs+=100}
   frame(speaking?speech:silence,16000);
   await Promise.resolve();await Promise.resolve();
   if(done!==undefined)break;
 }
 firstEnd=(onset+15)*100;
 return {early:done===undefined||done<firstEnd,done,firstEnd};
}
(async()=>{
 let count=0,early=0,fails=0;
 for(const smart of [false,true])for(const onset of [0,1,3])for(const when of [2,4,8,12,15])for(const track of [false,true])for(const delay of [0,2]){
   const r=await run(onset+when,onset,delay,smart,track);
   count++;if(r.early)early++;if(r.early||r.done>r.firstEnd+2000||r.done<r.firstEnd+250)fails++;
 }
 console.log('GEC SES',count,'erken',early,'süre hatası',fails);
 assert.equal(fails,0);
 for(const smart of [true,false])for(const onset of [0,1,3]){
  const r=await run(0,onset,0,smart,true);assert(!r.early&&r.done<=r.firstEnd+2000);
  const fallback=await run(99,onset,0,smart,false);assert.equal(fallback.done,fallback.firstEnd+1100);
 }
 console.log('PASS 12 hazır veya yüklenemeyen algılayıcı');
 let n=0;
 for(const pause of [1400,2100])for(const score of [null,0.1,0.4,0.95])for(const when of [0,6,99])for(const smart of [true,false]){
   const r=await run(when,0,0,smart,true,pause,score);
   assert.equal(r.done,r.firstEnd+pause+100);
   n++;
 }
 console.log('PASS bekleme seçimi',n);
})().catch(e=>{console.error(e);process.exitCode=1});

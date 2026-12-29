'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(require('node:path').join(__dirname,'..','sekil.js'),'utf8');
const helper=src.slice(src.indexOf('  function gorevSonu('),src.indexOf('  function gorevCiz()'));
for(const mode of ['idle','new-task','new-scene','confirm','speaking','new-time','active','prompt']){
 const timers=[];let now=0,closed=0,bar=false;
 const G={acik:false,goster:true};
 const env={gorev:G,hedef:{ad:'gorev'},onay:false,sabit:0,document:{querySelector:()=>bar},phase:'idle',
 performance:{now:()=>now},setTimeout:(f,ms)=>timers.push({f,ms}),kapat:()=>closed++};
 const finish=vm.runInNewContext(helper+'gorevSonu',env);
 finish(G);assert.equal(timers[0].ms,2200);
 now=2199;timers.shift().f();assert.equal(closed,0);assert.equal(timers[0].ms,1);
 if(mode==='new-task')env.gorev={acik:true};
 if(mode==='new-scene')env.hedef={ad:'soru'};
 if(mode==='confirm')env.onay=true;
 if(mode==='speaking')env.phase='speaking';
 if(mode==='new-time')env.sabit=3500;
 if(mode==='active')G.acik=true;
 if(mode==='prompt')bar=true;
 now=2200;timers.shift().f();assert.equal(closed,mode==='idle'?1:0,mode);
 console.log('PASS halka',mode);
}

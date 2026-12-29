'use strict';
const fs=require('node:fs'),vm=require('node:vm'),a=require('node:assert/strict');
const s=fs.readFileSync(__dirname+'/../desk.js','utf8');
const create=vm.runInNewContext(s.slice(s.indexOf('function continuity()'),s.indexOf('const duration=continuity()'))+';continuity');
const origin=Date.UTC(2026,0,1),c=create();
function add(start,interval,count){
 for(let i=0;i<=count;i++)c.sample(start+i*interval,origin+start+i*interval,true);
 c.stop();
}
add(0,60000,4320);
const full=c.completed();a.ok(full.reached72h);a.equal(full.seconds,259200);
add(260000000,80000,3285);
const after=c.completed();
console.log('Önce',full.seconds,full.reached72h,'sonra',after.seconds,after.reached72h);
a.ok(after.reached72h);a.equal(after.seconds,259200);
add(550000000,60000,4380);
a.equal(c.completed().seconds,262800);a.ok(c.completed().reached72h);
const d=create();
d.sample(0,origin,true);d.sample(30000,origin+26500,true);
a.equal(d.read(30000,origin+26500).seconds,d.evidence(30000,origin+26500).seconds);
a.equal(d.read(60000,origin+53500).current,false);
console.log('PASS geçerli 72 saat korunur, eşit düzeyde uzun dönem ve iki saatin kısa süresi seçilir');

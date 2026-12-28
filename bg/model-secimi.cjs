// Hesap ya da dış ağ kullanmaz. Model listesini, seçimi ve başarısız bağlantıdan dönüşü sınar.
'use strict';
const vm=require('node:vm'),fs=require('fs'),assert=require('node:assert/strict');
const src=fs.readFileSync(require('node:path').resolve(__dirname,'..','direct.js'),'utf8');
const items=new Map([['jarvisapp.key',JSON.stringify('x'.repeat(38))]]);
const dom={akilTara:{},akilTercih:{value:'',options:[],add(o){this.options.push(o)},replaceChildren(o){this.value=o.value;this.options=[o]}},akilBilgi:{}};
const sel=dom.akilTercih;
let hits=[],codes=[200];const pro='gemini-3-pro-preview';
const ctx={performance,console,window:{},URL,Response,DOMException,AbortController,clearTimeout,setTimeout:(f,t)=>{if(t!==4000)return setTimeout(f,t)},localStorage:{getItem:k=>items.get(k)||null,setItem:(k,v)=>items.set(k,v),removeItem:k=>items.delete(k)},document:{getElementById:k=>dom[k]},addEventListener(){},Option:class{constructor(n,v){this.value=v}},
 fetch:async (url,opts)=>{hits.push(url);if(url.includes('pageSize'))return Response.json({models:[{name:'models/'+pro,supportedGenerationMethods:['generateContent']},{name:'models/gemini-3-image',supportedGenerationMethods:['generateContent']},{name:'models/gemini-3-flash',supportedGenerationMethods:['generateContent']},{name:'models/gemini-3-pro',supportedGenerationMethods:['embedContent']}]});return new Response('ok',{status:codes.shift()||200})}};
vm.runInNewContext(src.slice(src.indexOf('const getKey'),src.indexOf('  async function eleven('))+src.slice(src.indexOf('  function geminiBody'),src.indexOf('  /* 52.64: akış'))+'\nglobalThis.order=geminiOrder;globalThis.chat=gemini;',ctx);
(async()=>{
 const arr=()=>ctx.order('complex');const old=arr()[0];assert.notEqual(old,pro);
 await dom.akilTara.onclick();assert.equal(sel.options.length,3);assert.equal(sel.value,'');assert.equal(hits.length,1);
 sel.value=pro;sel.onchange();assert.equal(arr()[0],pro);assert(!ctx.order('quick').includes(pro));assert(!ctx.order('default').includes(pro));
 const body={messages:[{role:'user',content:'deneme'}],tier:'complex'};
 await ctx.chat(body);assert(hits.at(-1).includes(pro));assert(!items.has('jarvisapp.geminiModelC'));
 for(let code of [403,404,429,500,503]){sel.value=pro;codes=[code,200];await ctx.chat(body);assert(hits.at(-2).includes(pro));assert(!hits.at(-1).includes(pro));assert.equal(sel.value,'');}
 sel.value=pro;items.set('jarvisapp.key',JSON.stringify('y'.repeat(38)));assert(!arr().includes(pro));
 const n=hits.length;items.set('jarvisapp.key',JSON.stringify('sk-ant-'+'a'.repeat(40)));await dom.akilTara.onclick();await vm.runInNewContext('discover()',ctx);assert.equal(hits.length,n);
 console.log('PASS model listesi, oturum ayrımı, seçim, kısa/dengeli görevler, anahtar değişimi, sağlayıcı ayrımı, 403/404/429/500/503 yedeği')
})().catch(e=>{console.error(e);process.exitCode=1});

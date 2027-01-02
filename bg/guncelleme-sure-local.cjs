'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),test=require('node:test'),path=require('node:path');
const root=path.resolve(__dirname,'..'), app=fs.readFileSync(path.join(root,'app.js'),'utf8'), sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
function setupUpdate(active,busy=false){
 const nav=[],notes=[],updates=[],buttons=[];
 const ctx=vm.createContext({APP_V:'58.0.19',answering:busy,window:{SaturnDesk:{durationActive:()=>active}},
  sessionStorage:{getItem:()=>null,setItem(){}},fetch:async()=>({ok:true,text:async()=>"const CACHE = 'jarvis-app-58.0.20';"}),
  navigator:{serviceWorker:{getRegistration:async()=>({update:async()=>updates.push('updated')})}},
  location:{pathname:'/jarvis/',replace:url=>nav.push(url)},note:t=>notes.push(t),bubble:(k,t)=>{notes.push(t);return {el:{append:b=>buttons.push(b)}}},el:(tag,props,text)=>({tag,props,text})});
 vm.runInContext(app.slice(app.indexOf('async function checkUpdate('),app.indexOf('setTimeout(() => checkUpdate(false)')),ctx);
 return {ctx,nav,notes,updates,buttons};
}
test('active visible-duration measurement blocks automatic navigation',async()=>{const h=setupUpdate(true);assert.equal(await h.ctx.checkUpdate(false),true);assert.deepEqual(h.nav,[]);assert.deepEqual(h.updates,[]);assert.match(h.notes[0],/süre kaydı korunuyor/);assert.equal(h.buttons.length,1)});
test('explicit manual update still works and an idle page can update',async()=>{const h=setupUpdate(true);assert.equal(await h.ctx.checkUpdate(true),true);assert.equal(h.nav.length,1);assert.equal(h.updates.length,1);const idle=setupUpdate(false);await idle.ctx.checkUpdate(false);assert.equal(idle.nav.length,1)});
test('busy non-measuring page still offers the update without navigation',async()=>{const h=setupUpdate(false,true);await h.ctx.checkUpdate(false);assert.equal(h.buttons.length,1);assert.equal(h.nav.length,0)});
function setupWorker(cached){
 const handlers={},access=[],network=[];
 const ctx=vm.createContext({self:{registration:{scope:'https://example.org/jarvis/'},addEventListener:(k,f)=>handlers[k]=f},location:{origin:'https://example.org'},URL,Response,Request,
  caches:{match:async(req,opts)=>{access.push([req.url,opts.cacheName]);return cached?new Response('old bytes'):undefined}},fetch:async(req)=>{network.push(req.url);return new Response('NEW WRONG BYTES')}});
 vm.runInContext(sw,ctx);return {ctx,access,network,go:async url=>{let out;handlers.fetch({request:{url,method:'GET',mode:'cors'},respondWith:p=>out=p});return await out}};
}
test('previous page requests exact prior shell script from its own cache',async()=>{const h=setupWorker(true),r=await h.go('https://example.org/jarvis/app.js?v=58.0.18');assert.equal(await r.text(),'old bytes');assert.deepEqual(h.access,[['https://example.org/jarvis/app.js?v=58.0.18','jarvis-app-58.0.18']]);assert.deepEqual(h.network,[])});
test('missing old script fails closed instead of returning new network bytes',async()=>{const h=setupWorker(false),r=await h.go('https://example.org/jarvis/elsiz.js?v=58.0.18');assert.equal(r.status,409);assert.match(await r.text(),/sürümler karıştırılmadı/);assert.deepEqual(h.network,[])});
test('current, future, unversioned, non-script and unrelated paths are not old shell requests',()=>{const h=setupWorker(false);for(const u of ['app.js?v=58.0.19','app.js?v=58.0.20','app.js','app.js?v=58.0.18&v=58.0.19','abc.json?v=58.0.18','../other/app.js?v=58.0.18'])assert.equal(h.ctx.oldScriptCache(new URL(u,'https://example.org/jarvis/'),'/jarvis/'),null,u)});

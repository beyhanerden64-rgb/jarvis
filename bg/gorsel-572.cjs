'use strict';
// Önizlemeler yalnızca yeni GLSL çizimlerinin tuvalinden üretilir. Ekran veya kişisel profil alınmaz.
const {open}=require('./ortak.cjs'),assert=require('node:assert/strict');
(async()=>{
 const h=await open({extra:{'set.speakOn':'0','set.autoListen':'0','set.continuous':false},ctxOpts:{serviceWorkers:'block'},setup:async ctx=>{
  await ctx.routeWebSocket(/.*/,()=>{});
  await ctx.route(/^https?:\/\/(?!localhost:8000\/)/,r=>r.abort());
 }});
 const p=h.p;
 try{
  const images=await p.evaluate(async()=>{
   const lib=await jarvisArka.yukle();
   const output=[],canvas=document.createElement('canvas');
   canvas.width=600;canvas.height=360;
   const gl=canvas.getContext('webgl',{preserveDrawingBuffer:true,alpha:false});
   if(!gl)throw Error('WebGL kapalı');
   const shader=(type,source)=>{
    const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    return s;
   };
   const vertex=shader(gl.VERTEX_SHADER,'attribute vec2 p; void main(){gl_Position=vec4(p,0.,1.);}');
   const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
   for(const id of ['yuzuk','akinti','dugum','spektral']){
    const scene=lib.liste.find(s=>s.id===id),prog=gl.createProgram();
    const frag=shader(gl.FRAGMENT_SHADER,lib.kaynak(scene));
    gl.attachShader(prog,vertex);gl.attachShader(prog,frag);gl.linkProgram(prog);
    if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    const u=k=>gl.getUniformLocation(prog,k),loc=gl.getAttribLocation(prog,'p');
    gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
    gl.viewport(0,0,600,360);gl.uniform2f(u('R'),600,360);gl.uniform1f(u('K'),1);
    gl.uniform1f(u('T'),5.8);gl.uniform1f(u('S'),.24);
    const band=u('BANDS');
    if(band)gl.uniform4f(band,.5,.2,.65,.19);
    gl.drawArrays(gl.TRIANGLES,0,3);
    if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL');
    output.push([id,canvas.toDataURL('image/webp',.84).split(',')[1]]);
    gl.deleteProgram(prog);gl.deleteShader(frag);
   }
   return output;
  });
  assert.equal(images.length,4);
  for(const [id,b64] of images){
   const buf=Buffer.from(b64,'base64');
   assert.equal(buf.toString('ascii',8,12),'WEBP');assert(buf.length>1500);
   console.log('FRAME',id,buf.length,require('node:crypto').createHash('sha256').update(buf).digest('hex'));
   for(let i=0;i<b64.length;i+=1800)console.log('WEBP',id,i,b64.slice(i,i+1800));
  }
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.evaluate(async()=>{await jarvisArka.sec('spektral')});
  await p.waitForTimeout(1600);
  const n=await p.evaluate(()=>jarvisArka.durum().kare);
  await p.waitForTimeout(1200);
  assert(n>0);assert.equal(await p.evaluate(()=>jarvisArka.durum().kare),n);
  console.log('PASS hareket azaltma');
  await p.emulateMedia({reducedMotion:'no-preference'});
  await p.waitForTimeout(1200);
  assert((await p.evaluate(()=>jarvisArka.durum().kare))>n);
  console.log('PASS hareket devam ediyor');
  await p.evaluate(()=>SaturnDesk.route('çalışma masasını aç'));
  await p.context().setOffline(true);
  const offline=await p.evaluate(async()=>SaturnDesk.execute(SaturnDesk.plan('Sistem sağlığı ve dolar kuru'),()=>{}));
  assert.match(offline,/^1\/2/);
  assert.deepEqual(await p.evaluate(()=>SaturnDesk.pending()),[{id:'finance'}]);
  await p.reload({waitUntil:'domcontentloaded'}).catch(()=>{});
  await p.context().setOffline(false);await p.goto('http://localhost:8000/');
  await p.waitForFunction(()=>window.SaturnDesk);
  assert.deepEqual(await p.evaluate(()=>SaturnDesk.pending()),[{id:'finance'}]);
  await p.evaluate(()=>SaturnCore.stop());assert.equal(await p.evaluate(()=>SaturnDesk.pending()),null);
  console.log('PASS ağ kaybı, sayfa yenileme, sadece eksik işlemin korunması ve durdurma');
 }finally{await h.b.close()}
})().catch(e=>{console.error('FAIL',e.stack.slice(0,600));process.exitCode=1});

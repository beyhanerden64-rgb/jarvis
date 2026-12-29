const {open,BR}=require('./ortak.cjs'),assert=require('node:assert/strict');
(async()=>{
 let frames=0;
 const {p,b,errs}=await open({extra:{'set.speakOn':'0','set.autoListen':'0'},reply:(text,body)=>{
   if(body?.contents?.at(-1)?.parts?.some(x=>x.inlineData?.mimeType==='image/jpeg' && x.inlineData?.data?.length>40))frames++;
   return 'Deneme karesinde mavi bir dikdörtgen görünüyor.';
 },ctxOpts:{serviceWorkers:'block'},setup:async ctx=>{
   await ctx.route('**/*',r=>new URL(r.request().url()).origin==='http://localhost:8000'?r.continue():new URL(r.request().url()).origin==='https://generativelanguage.googleapis.com'?r.fallback():r.abort());
   await ctx.addInitScript(()=>{
     const fake={enumerateDevices:async()=>[],getUserMedia:async opt=>{
       if(opt.audio!==false) throw new Error('Ses beklenmiyor');
       window.requests++;
       if(window.mode==='deny') throw new DOMException('Test','NotAllowedError');
       const track={readyState:'live',getSettings:()=>({facingMode:'user'}),stop(){this.readyState='ended'}};
       window.lastTrack=track;
       if(window.mode==='slow')await new Promise(r=>window.releaseCam=r);
       return {simulation:true,getTracks:()=>[track],getVideoTracks:()=>[track]};
     }};
     Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:fake});
     window.requests=0;
     Object.defineProperty(HTMLVideoElement.prototype,'srcObject',{configurable:true,set(stream){
       if(!stream?.simulation)return;
       Object.defineProperties(this,{videoWidth:{value:320},videoHeight:{value:240},readyState:{value:window.mode==='empty'?1:2}});
     }});
   });
 }});
 try{
  const report=await p.evaluate(async()=>{
   const api=window.jarvisEylem,run=q=>window.jarvisYerelCoz(q),wait=ms=>new Promise(r=>setTimeout(r,ms));
   const out=[];
   window.mode='slow';run('ön kamerayı aç');
   for(let i=0;i<100 && !window.releaseCam;i++)await wait(20);
   if(!window.releaseCam)throw Error('İzin bekleyen komut gözlenmedi');
   run('kamerayı kapat');window.releaseCam();await wait(150);
   out.push(lastTrack.readyState==='ended'&&!api.isOpen()&&!document.querySelector('#eylemCam'));
   window.mode='empty';const empty=await api.camOpen().catch(e=>e.message);
   out.push(/görüntüsü gelmedi/.test(empty)&&lastTrack.readyState==='ended'&&!api.isOpen()&&!document.querySelector('#eylemCam'));
   window.mode='deny';out.push(/izni verilmedi/.test(await api.camOpen().catch(e=>e.message))&&!api.isOpen());
   window.mode='ok';run('ön kamerayı aç');
   for(let i=0;i<100 && !api.isOpen();i++)await wait(20);
   out.push(api.isOpen()&&!!document.querySelector('#eylemCam video'));
   run('kamerayı durdur');await wait(100);
   out.push(!api.isOpen()&&lastTrack.readyState==='ended'&&!document.querySelector('#eylemCam'));
   const draw=CanvasRenderingContext2D.prototype.drawImage;
   CanvasRenderingContext2D.prototype.drawImage=function(input,...args){
    if(input instanceof HTMLVideoElement){this.fillStyle='#0000ff';this.fillRect(0,0,320,240);return}
    return draw.call(this,input,...args);
   };
   try {
    await api.camOpen();await api.analyze('Görseldeki baskın rengi belirt.');
    out.push(api.stat().analiz===1 && api.stat().son.at(-1).d==='ModelReply');
    out.push(!api.isOpen()&&lastTrack.readyState==='ended'&&!pendingImage);
   } finally {CanvasRenderingContext2D.prototype.drawImage=draw}
   return out;
  });
  console.log(BR,report,errs,'JPEG',frames);assert.deepEqual(report,[true,true,true,true,true,true,true]);if(BR==='chromium')assert.equal(frames,1);assert.deepEqual(errs,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});

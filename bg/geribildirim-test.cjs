'use strict'; process.chdir(require('node:path').join(__dirname, '..'));
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(f+'.js','utf8');
const plus=read('plus'),media=read('medya'),si=read('sinema');
async function main(){
 const c={URL,window:{},store:{get:(k,d)=>d,set(){}},pcLocal:false,document:{addEventListener(){}},navigator:{},setTimeout(){},setInterval(){},addEventListener(){},localCommand(){},fold:s=>s.toLowerCase(), console};
 vm.runInNewContext(si,c);
 assert.equal(c.window.jarvisSinema.neden('ücretsiz kaynak bulunamadı').tur,'bulunamadi');
 assert.equal(c.window.jarvisSinema.neden('NotAllowedError: permission denied').tur,'izin');
 const teklif=(name,url)=>c.window.jarvisSinema.teklifOku('<script type="application/ld+json">'+JSON.stringify({'@type':'Movie',name:'Film',potentialAction:{target:{urlTemplate:url},expectsAcceptanceOf:{offeredBy:{name}}}})+'</script>');
 assert.equal(teklif('Netflix','https://netflix.com.example.org/watch/1').length,0);
 assert.equal(teklif('Netflix','https://www.netflix.com/watch/1').length,1);
 assert.equal(teklif('Netflix','https://www.youtube.com/watch/1').length,0);
 const sabit={kind:'subtitles',language:'tr',get mode(){return 'disabled'},set mode(v){}};
 const t=await c.window.jarvisSinema.altyazi('tr',{video:{textTracks:[sabit]}},true);assert.equal(t,'');
 const x={P:()=>({ios:false}),players:()=>[x.w],acikVideo:()=>[],v:0};x.w={yt:{getPlayerState:()=>1,getVolume:()=>x.v,setVolume:v=>x.v=v}};
 vm.runInNewContext(media.slice(media.indexOf('let ducked ='),media.indexOf('try { const _st = voiceSession')),x);
 x.duck(true);assert.equal(x.v,0);x.duck(false);
 x.v=80;x.duck(true);assert.equal(x.v,16);x.duck(false);assert.equal(x.v,80);
 x.duck(true);x.v=42;x.duck(false);assert.equal(x.v,42);
 const clip=plus.slice(plus.indexOf('function logOp('),plus.indexOf('const activeAgents'));
 const a={uid:()=>1,short:s=>s,opLog:[],store:{set(){}},renderOps(){}};vm.runInNewContext(clip,a);
 a.logOp('pc · yaz',['password=sampleSecret'],'başarılı','Bearer sampleSecret');assert(!JSON.stringify(a.opLog).includes('sampleSecret'));
 const rows=[],q={window:{},navigator:{},uid:()=>String(rows.length+1),sleep:async()=>{},sync:{ready:()=>true,sign:async()=>'x',writeFile:async(_,d)=>rows.push(JSON.parse(d).komutlar[0].id),readFile:async()=>JSON.stringify({[rows.at(-1)]:{ok:true}})}};
 vm.runInNewContext(plus.slice(plus.indexOf('async function pcRemoteCall('),plus.indexOf('async function pcCall(')),q);
 await Promise.all([q.pcRemoteCall('oynatici',['durdur'],false),q.pcRemoteCall('oynatici',['oynat'],false)]);assert.deepEqual(rows,['1','2']);
 console.log('PASS Hata sınıfı, sıfır ses, elle değişen seviye, kayıt gizliliği ve iki telefon komutu');
}
main().catch(e=>{console.error(e);process.exitCode=1});

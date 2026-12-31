'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),test=require('node:test'),a=require('node:assert/strict');
const s=fs.readFileSync(process.env.SATURN_ELSIZ_DURUM_SOURCE||path.join(__dirname,'..','elsiz.js'),'utf8');
const block=s.slice(s.indexOf('  function status() {'),s.indexOf('\n  /* ================= ÖZ-TEST:'));
const now=1760000000000;
function read(o={}){
 const cx=vm.createContext({verified:()=>o.events||{},M:()=>o.metrics||{},profile:()=>o.profile||null,window:{jarvisSync:{enabled:()=>!!o.sync}},pcLocal:!!o.pc,gs:{on:!!o.gesture},st:{mic:!!o.mic,noise:.001,det:null},isIOS:!!o.ios,S:{get:(k,d)=>o.settings?.[k]??d},NOW:()=>now});
 vm.runInContext(block+'\nthis.report=status;this.metric=metrics;',cx);return {report:cx.report(),metric:cx.metric()};
}
test('all 24 rows exist and lack blanket green verification',()=>{const r=read().report;a.equal(r.split('\n').filter(x=>/^\d+\. /u.test(x)).length,24);a.doesNotMatch(r,/✓/);a.match(r,/24\/72 saatlik gerçek kesintisiz çalışma bu raporda doğrulanmadı/);a.match(r,/dış işlem teslim kanıtı değildir/)});
test('configured PC, sync, listener, profile and old event not real delivery',()=>{const r=read({pc:true,sync:true,gesture:true,mic:true,profile:{ok:true},settings:{alkis:true,kilit:true},events:{alkis:now-1000,hareket:now-1000,kilit:now-1000}}).report;a.match(r,/şifreli eşitleme ayarı açık; aktarım ve diğer cihazda teslim doğrulanmadı/);a.match(r,/geçmiş olay kaydı:/);a.match(r,/bağlantı bayrağı açık/);a.doesNotMatch(r,/✓|gerçek komutta doğrulandı/)});
test('future and corrupt event timestamps are not claimed',()=>{let r=read({settings:{alkis:true},events:{alkis:now+1,hareket:'yesterday'}}).report;a.doesNotMatch(r,/geçmiş olay kaydı:/);a.match(r,/geçmiş olay kaydı yok/)});
test('iPhone background limitation is explicit, no actual microphone claim',()=>{let r=read({ios:true}).report;a.match(r,/iPhone web uygulaması arka plana geçtiğinde mikrofon sürekliliği garanti değil/);a.match(r,/gerçek cihazda çift yönlü ses ve süreklilik doğrulanmadı/)});
test('activation metric is count ratio not identity or accuracy',()=>{let r=read({metrics:{aktivasyon:4,dogruAktivasyon:2}}).metric;a.match(r,/kayıt oranı %50/);a.doesNotMatch(r,/isabet|gerçekten konuştuğun/);a.match(r,/doğruluk oranı.*kanıtı değildir/)});
test('invalid or mismatched counters cannot show inflated accuracy',()=>{let r=read({metrics:{aktivasyon:1,dogruAktivasyon:2,alkis:-4,altGorev:'6'}}).metric;a.match(r,/sayaçlar tutarsız; oran yok/);a.match(r,/Duyulan alkış: 0/);a.doesNotMatch(r,/%200/);a.match(r,/0 alt iş/)});
test('algorithm self-test label explicitly synthetic',()=>{a.match(s,/ELLER SERBEST TESTİ \(SENTETİK\)/);a.match(s,/Yapay ses ve hareket girdileriyle algoritma sınanır/);a.doesNotMatch(s,/Gerçek sinyal işleme sınanır/)});

'use strict';
// Synthetic fixtures, kept in memory. Never write or label these as device evidence.
const test=require('node:test'),assert=require('node:assert/strict');
const {windows,visible,overlap,freshness}=require('../denetim/r2/cihaz-kanit.js');
const SHA='024ed621c0a3e59c2040a7dc0da230ac8650ca70924ea14a81f610afe8bbba16',DIGEST='076b7ac8c728e5ca6c9b4bd650533e73d2f581b31ef5f1af9962d1bf1098c9ea';
const RELEASE='63b08d9807d59e50c88a9bc6bf1d7637c03effcb9a7f64bd14265972f802eca2',session='0123456789abcdef0123456789abcdef';
const epoch=Date.parse('2026-12-20T10:00:00Z'),now=epoch+300000000;
const utc=t=>new Date(t).toISOString().replace('Z','+00:00');
const common={sha:SHA,digest:DIGEST,chat_digest:SHA,release:RELEASE,session};
function win(n=4,end=false,opts={}){
 const start=[1000,epoch/1000,500],rows=[{...common,event:'BEGIN',utc:utc(epoch),clocks:start,os:'Windows',trial:false,models:false}];
 for(let i=0;i<n;i++){
  const seconds=i*60+.25,clocks=start.map(x=>x+seconds),alert=opts.alert&&i===1;
  rows.push({...common,event:'SAMPLE',utc:utc(clocks[1]*1000),clocks,n:i,seconds,chat_turns:3,samples:i+1,gaps:0,
   counts:{ok:alert?2:3,sorun:alert?1:0,atla:0,bekliyor:0},resources:{ram_percent:alert?95:40,cpu_percent:20,disk_percent:60},review:{state:'yeni ölçüm bekleniyor',models:0}});
 }
 if(end)rows.push({...common,event:end===true?'END':'INTERRUPTED',utc:utc(rows.at(-1).clocks[1]*1000+200),n,...(end===true?{}:{reason:'SyntheticInterruption'})});
 return rows;
}
const lines=r=>r.map(x=>JSON.stringify(x)).join('\n')+'\n';
const filename='olcum-'+session+'.jsonl';
const w=(r,at=now)=>windows(filename,lines(r),at);
function tab(n=4,start=epoch,period=60000){
 const seconds=Math.floor((n-1)*period/1000);return {scope:'Yalnız görünür sekme. Ses, cihaz kimliği ve arka plan doğrulanmaz.',release:RELEASE,version:'58.0.12',
  current:true,consistent:true,gapsBeforeSegment:0,seconds,reached24h:seconds>=86400&&n>=1441,reached72h:seconds>=259200&&n>=4321,columns:['monotonicMs','epochMs'],rows:Array.from({length:n},(_,i)=>[5000+i*period,start+i*period])};
}
const v=(x,at=now)=>visible('Saturn-Sure-58.0.12-synthetic.json',JSON.stringify(x),at);
test('Windows partial record valid, stale not active',()=>{let r=w(win());assert.equal(r.done,false);assert.equal(r.samples,4);assert.match(freshness(r,now),/Kesinti veya erişim/);});
test('Python microsecond timestamps normalized',()=>{let rows=win();for(const r of rows)r.utc=r.utc.replace('+00:00','123+00:00');assert.equal(w(rows).samples,4);});
test('Windows 24h record independent of 72h',()=>{let r=w(win(1441));assert.equal(r.day,true);assert.equal(r.done,false);assert.equal(r.seconds,86400);});
test('Windows synthetic 72h record + terminal count',()=>{let r=w(win(4321,true));assert.equal(r.done,true);assert.equal(r.samples,4321);assert.equal(r.seconds,259200);assert.equal(r.chatTurns,12963);});
test('Windows 72h without END does not pass',()=>{let r=w(win(4321));assert.equal(r.day,true);assert.equal(r.done,false);});
test('Windows terminal after incomplete sample sequence rejected',()=>assert.throws(()=>w(win(20,true)),/72 saat/));
test('Windows missing sample rejected',()=>{let r=win();r.splice(2,1);assert.throws(()=>w(r),/Ardışık/);});
test('Windows clock split rejected',()=>{let r=win();r[2].clocks[2]+=5;assert.throws(()=>w(r),/Aralık/);});
test('Windows gap >=90 rejected',()=>{let r=win();r[2].clocks=r[2].clocks.map(x=>x+31);r[2].utc=utc(r[2].clocks[1]*1000);assert.throws(()=>w(r),/Aralık/);});
test('Windows wrong release rejected',()=>{let r=win();r[1].release='x';assert.throws(()=>w(r),/Sürüm/);});
test('Windows mixed session rejected',()=>{let r=win();r[2].session='a'.repeat(32);assert.throws(()=>w(r),/oturum/);});
test('Windows filename and session must agree',()=>assert.throws(()=>windows('olcum-'+'a'.repeat(32)+'.jsonl',lines(win()),now),/oturum/));
test('Windows Linux and trial rejected',()=>{let r=win();r[0].os='Linux';assert.throws(()=>w(r),/Windows/);r[0].os='Windows';r[0].trial=true;assert.throws(()=>w(r),/Windows/);});
test('Windows missing local chat turn rejected',()=>{let r=win();r[1].chat_turns=2;assert.throws(()=>w(r),/Sohbet/);});
test('Windows source warning retained separately',()=>{let r=w(win(4,false,{alert:true}));assert.equal(r.alerts,1);assert.equal(r.peak,95);});
test('Windows source warning count must match actual value',()=>{let r=win();r[1].resources.ram_percent=95;assert.throws(()=>w(r),/Kaynak değerleri/);});
test('Windows duplicate nested keys rejected, including escaped equivalents',()=>{let raw=lines(win()).replace('"ok":3','"ok":3,"\\u006fk":3');assert.throws(()=>windows(filename,raw,now),/Yinelenen/);});
test('Windows partial final line never counts',()=>assert.equal(windows(filename,lines(win()).trimEnd(),now).partialLine,true));
test('Windows interruption explicit, no success',()=>{let r=w(win(4,'interrupted'));assert.equal(r.interrupted,true);assert.equal(r.done,false);assert.match(freshness(r,now),/Kesinti kaydı/);});
test('Windows data after terminal rejected',()=>{let r=win(4,'interrupted');r.push(r[2]);assert.throws(()=>w(r),/bitiş/);});
test('Windows no secret/free text extra field accepted',()=>{let r=win();r[1].extra='synthetic';assert.throws(()=>w(r),/alan biçimi/);});
test('visible 24 hours separate',()=>{let r=v(tab(1441));assert.equal(r.day,true);assert.equal(r.done,false);assert.equal(r.seconds,86400);});
test('visible synthetic 72 hours',()=>{let r=v(tab(4321));assert.equal(r.day,true);assert.equal(r.done,true);});
test('visible 90 seconds permitted, above 90 rejected',()=>{assert.equal(v(tab(3,epoch,90000)).maxGap,90);assert.throws(()=>v(tab(3,epoch,90001)),/Aralık/);});
test('visible bad release, wrong scope rejected',()=>{let x=tab();x.release='x';assert.throws(()=>v(x),/sürüm/);x=tab();x.scope='iphone physical';assert.throws(()=>v(x),/kapsam/);});
test('visible hidden or inconsistent rejected',()=>{let x=tab();x.current=false;assert.throws(()=>v(x),/görünür/);x=tab();x.consistent=false;assert.throws(()=>v(x),/görünür/);});
test('visible wrong claim cannot become pass',()=>{let x=tab();x.reached72h=true;assert.throws(()=>v(x),/Bitiş/);});
test('visible accumulated clock skew rejected',()=>{let x=tab();x.rows[1][1]+=1000;x.rows[2][1]+=4000;x.rows[3][1]+=6000;assert.throws(()=>v(x),/Birikimli/);});
test('visible previous gaps retained, not aggregated',()=>{let x=tab();x.gapsBeforeSegment=3;let r=v(x);assert.equal(r.gapsBefore,3);assert.equal(r.seconds,180);assert.equal(r.done,false);});
test('visible duplicate key rejected',()=>{let raw=JSON.stringify(tab()).replace('"current":true','"current":false,"current":true');assert.throws(()=>visible('visible.json',raw,now),/Yinelenen/);});
test('overlap is intersection not sum',()=>{let a=w(win(4)),b=v(tab(4,epoch+60000));assert.equal(overlap(a,b),120);});
test('overlap unavailable without distinct record types or version',()=>{let a=w(win(4)),b=v(tab());assert.equal(overlap(a,null),null);assert.equal(overlap(a,a),null);assert.equal(overlap(a,{...b,release:'x'}),null);});
test('freshness does not assert a running process',()=>{let r=v(tab());assert.match(freshness(r,r.endMs+10),/çalışıyor sayılmaz/);assert.match(freshness(r,r.endMs+90000),/Kesinti veya erişim/);assert.match(freshness(r,r.endMs-10),/saati farklı/);});

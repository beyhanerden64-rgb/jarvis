'use strict';
// Satürn 58.0.12, read-only adaptation of pc/alan5764/izle.py and sure_kontrol.py.
// Record consistency is NOT evidence of a physical device's identity.
(function(root){
const RELEASE='63b08d9807d59e50c88a9bc6bf1d7637c03effcb9a7f64bd14265972f802eca2';
const SHA='024ed621c0a3e59c2040a7dc0da230ac8650ca70924ea14a81f610afe8bbba16';
const DIGEST='076b7ac8c728e5ca6c9b4bd650533e73d2f581b31ef5f1af9962d1bf1098c9ea';
const DAY=86400,GOAL=259200,COMMON=['sha','release','digest','chat_digest','session','event','utc'];
const FIELDS={BEGIN:['trial','os','clocks','models'],SAMPLE:['resources','chat_turns','n','clocks','seconds','samples','gaps','counts','review'],END:['n'],INTERRUPTED:['n','reason']};
const req=(ok,msg)=>{if(!ok)throw Error(msg||'Kayıt tutarsız');};
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const exact=(x,keys)=>obj(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const num=(x,min,max)=>typeof x==='number'&&Number.isFinite(x)&&x>=min&&x<=max;
const integer=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const clocks=x=>Array.isArray(x)&&x.length===3&&x.every(v=>num(v,0,1e12-1));
// JSON.parse validates the grammar, then the scanner checks each object separately
// (including escaped key equivalents). A duplicate must never be silently overwritten.
function parseUnique(raw,limit){
 req(typeof raw==='string'&&raw.length>0&&raw.length<=limit,'Dosya boyutu');
 const data=JSON.parse(raw),stack=[];
 for(let i=0;i<raw.length;i++){
  const c=raw[i];
  if(c==='"'){
   const begin=i;
   for(i++;i<raw.length;i++){if(raw[i]==='\\'){i++;continue}if(raw[i]==='"')break;}
   let j=i+1;while(j<raw.length&&/\s/.test(raw[j]))j++;
   if(raw[j]===':'){
    const top=stack.at(-1),key=JSON.parse(raw.slice(begin,i+1));
    req(top?.kind==='{'&&!top.keys.has(key),'Yinelenen alan');top.keys.add(key);
   }
  }else if(c==='{'||c==='['){stack.push({kind:c,keys:new Set()});req(stack.length<=16,'Kayıt derinliği');}
  else if(c==='}'||c===']')stack.pop();
 }
 return data;
}
const delta=(a,b)=>a.map((v,i)=>v-b[i]);
const spread=v=>Math.max(...v)-Math.min(...v);
function utc(x,now){
 req(typeof x==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,6})?\+00:00$/.test(x),'UTC biçimi');
 // Python emits up to six fractional digits; normalize to ISO millisecond
 // precision before Date.parse for all browser engines.
 const iso=x.replace(/\.(\d{1,6})(?=\+00:00$)/,(_,f)=>'.'+f.padEnd(3,'0').slice(0,3));
 const ts=Date.parse(iso);
 req(Number.isFinite(ts)&&new Date(ts).toISOString().slice(0,19)===x.slice(0,19)&&ts<=now+90000,'Geçersiz veya gelecek UTC');
 return ts/1000;
}
function windows(name,raw,now=Date.now()){
 const match=/^olcum-([0-9a-f]{32})\.jsonl$/.exec(name);
 req(match,'Özgün olcum-…jsonl dosyası gerekli; prova kabul edilmez');
 req(num(now,0,1e15)&&typeof raw==='string'&&raw.length>0&&raw.length<=5000000,'Dosya boyutu veya saat yanlış');
 if(!raw.endsWith('\n'))return {kind:'windows',partialLine:true};
 const lines=raw.slice(0,-1).split(/\r?\n/);
 req(lines.length<=10000,'Fazla kayıt');
 let start=null,prev=null,stamp=null,sid=match[1],count=0,sec=0,largest=0,alerts=0,peak=0,end=false,interrupted=false;
 for(const line of lines){
  const r=parseUnique(line,8191);
  req(obj(r)&&Object.hasOwn(FIELDS,r.event)&&exact(r,[...COMMON,...FIELDS[r.event]]),'Olay veya alan biçimi');
  req(!end&&!interrupted&&r.session===sid&&r.release===RELEASE&&r.sha===SHA&&r.chat_digest===SHA&&r.digest===DIGEST,'Sürüm, oturum veya bitiş farklı');
  const current=utc(r.utc,now);req(stamp===null||current>=stamp,'UTC sıra hatası');
  if(r.event==='BEGIN'||r.event==='SAMPLE'){
   req(clocks(r.clocks)&&current-r.clocks[1]>=-.05&&current-r.clocks[1]<2,'Örnek ve UTC uyuşmuyor');
  }else req(stamp!==null&&(r.event==='INTERRUPTED'||current-stamp<90),'Geç kapanış');
  stamp=current;
  if(!start){
   req(r.event==='BEGIN'&&r.os==='Windows'&&r.trial===false&&r.models===false,'Windows başlangıç kaydı gerekli');
   start=prev=r.clocks;continue;
  }
  req(integer(r.n,0,10000)&&r.n===count,'Ardışık örnek eksik');
  if(r.event==='SAMPLE'){
   const d=delta(r.clocks,prev),all=delta(r.clocks,start);
   req(Math.min(...d)>=(count?30:0)&&Math.max(...d)<90&&spread(d)<2&&spread(all)<5,'Aralık, uyku veya saat kesintisi');
   sec=Math.min(...all);largest=Math.max(largest,...d);
   req(num(r.seconds,0,1e9)&&Math.abs(sec-r.seconds)<.01&&(count||sec<10)&&Math.abs(sec-count*60)<45,'Dakikalık süre tutarsız');
   req(r.chat_turns===3&&r.samples===count+1&&r.gaps===0,'Sohbet veya nöbetçi örneği eksik');
   req(exact(r.counts,['ok','sorun','atla','bekliyor'])&&Object.values(r.counts).every(v=>integer(v,0,3))&&
     r.counts.ok+r.counts.sorun===3&&r.counts.atla===0&&r.counts.bekliyor===0,'Kaynak sayaçları eksik');
   req(exact(r.resources,['ram_percent','cpu_percent','disk_percent']),'Kaynak alanları eksik');
   const vals=['ram_percent','cpu_percent','disk_percent'].map(k=>r.resources[k]);
   req(vals.every(v=>num(v,0,100))&&vals.filter((v,i)=>v>=[92,95,95][i]).length===r.counts.sorun,'Kaynak değerleri tutarsız');
   req(exact(r.review,['state','models'])&&r.review.state==='yeni ölçüm bekleniyor'&&r.review.models===0,'Çevrimdışı kayıt tutarsız');
   if(r.counts.sorun)alerts++;peak=Math.max(peak,vals[0]);prev=r.clocks;count++;
  }else if(r.event==='END'){
   req(count>=4321&&sec>=GOAL,'72 saat veya örnek eksik');end=true;
  }else if(r.event==='INTERRUPTED'){
   req(count>0&&typeof r.reason==='string'&&r.reason.length>0&&r.reason.length<=128,'Kesinti kaydı geçersiz');interrupted=true;
  }else throw Error('Yinelenen başlangıç');
 }
 req(start&&count>0,'Ölçüm örneği yok');
 return {kind:'windows',session:sid,release:RELEASE,seconds:Math.floor(sec),samples:count,maxGap:largest,alerts,peak,chatTurns:count*3,
   startMs:start[1]*1000,endMs:prev[1]*1000,day:sec>=DAY&&count>=1441,done:end,interrupted,partialLine:false};
}
function visible(name,raw,now=Date.now()){
 req(typeof name==='string'&&/\.json$/i.test(name),'Görünür sekme JSON dosyası gerekli');
 const d=parseUnique(raw.replace(/^\uFEFF/,''),3000000);
 req(exact(d,['scope','current','gapsBeforeSegment','seconds','consistent','reached24h','reached72h','columns','rows','version','release']),'Kayıt biçimi farklı');
 req(d.release===RELEASE&&d.version==='58.0.12'&&d.scope==='Yalnız görünür sekme. Ses, cihaz kimliği ve arka plan doğrulanmaz.','Farklı sürüm veya kapsam');
 req(Array.isArray(d.columns)&&d.columns.length===2&&d.columns[0]==='monotonicMs'&&d.columns[1]==='epochMs','Sütun biçimi');
 req(d.current===true&&d.consistent===true&&integer(d.gapsBeforeSegment,0,Number.MAX_SAFE_INTEGER),'Tutarlı görünür kesit gerekli');
 const rows=d.rows;req(Array.isArray(rows)&&rows.length>=1&&rows.length<=28001,'Örnek sayısı');
 let largest=0;
 for(let i=0;i<rows.length;i++){
  const r=rows[i];req(Array.isArray(r)&&r.length===2&&r.every(v=>num(v,0,1e15-1)),'Saat biçimi');
  if(!i)continue;
  const m=r[0]-rows[i-1][0],w=r[1]-rows[i-1][1];
  req((i===rows.length-1||m>=10000)&&m>0&&w>0&&m<=90000&&w<=90000&&Math.abs(m-w)<=5000,'Aralık veya zaman sıçraması');
  req(Math.abs(r[0]-rows[0][0]-(r[1]-rows[0][1]))<=5000,'Birikimli saat farkı');
  largest=Math.max(largest,m,w);
 }
 const first=rows[0],last=rows.at(-1);
 req(num(now,0,1e15)&&last[1]<=now+90000,'Gelecekte biten kayıt');
 const sec=Math.floor(Math.min(last[0]-first[0],last[1]-first[1])/1000);
 req(integer(d.seconds,0,1e12)&&d.seconds===sec,'Süre tutarsız');
 const day=sec>=DAY&&rows.length>=1441,done=sec>=GOAL&&rows.length>=4321;
 req(d.reached24h===day&&d.reached72h===done,'Bitiş bilgisi tutarsız');
 return {kind:'visible',release:RELEASE,seconds:sec,samples:rows.length,maxGap:largest/1000,startMs:first[1],endMs:last[1],
   day,done,gapsBefore:d.gapsBeforeSegment};
}
function overlap(a,b){
 if(a?.kind!=='windows'||b?.kind!=='visible'||a.release!==RELEASE||b.release!==RELEASE)return null;
 return Math.max(0,Math.min(a.seconds,b.seconds,Math.floor((Math.min(a.endMs,b.endMs)-Math.max(a.startMs,b.startMs))/1000)));
}
function freshness(r,now=Date.now()){
 if(!r||!Number.isFinite(r.endMs))return 'Kanıt yok';
 if(r.interrupted)return 'Kesinti kaydı var';
 if(r.done)return 'Tamamlanmış kayıt; güncel çalışma kanıtı değil';
 const age=now-r.endMs;
 if(age<0)return 'Cihaz saati farklı; güncel çalışma doğrulanmadı';
 if(age>=90000)return 'Kesinti veya erişim eksikliği; güncel çalışma doğrulanmadı';
 return 'Son kopya güncel; süreç hâlâ çalışıyor sayılmaz';
}
const api={windows,visible,overlap,freshness};
if(typeof module==='object'&&module.exports)module.exports=api;
else root.saturnDeviceEvidence=api;
})(globalThis);

'use strict';
// 57.2 · Salt okuma planları. Ses, klavye ve panel aynı izin ve sonuç yolunu kullanır.
(() => {
  const W=window, core=W.SaturnCore, $id=id=>document.getElementById(id);
  if(!core)return;
  const normalize=t=>fold(String(t||'')).replace(/['’]/g,' ').replace(/[.,!?:;]+/g,' ').replace(/\s+/g,' ').trim()
    .replace(/^(?:hey )?(?:saturn|ayse|jarvis) /,'').replace(/^(?:bana |lutfen )+/,'').replace(/ lutfen$/,'');
  const historyRows=()=>{const a=core.historyRows?.()??store.get('core.log',[]);return Array.isArray(a)?a.filter(r=>r&&typeof r.id==='string'&&Number.isSafeInteger(r.t)):[]};
  const memoryEnabled=()=>[true,1,'1','true'].includes(store.get('core.memory',true));
  const role=id=>core.roles.find(r=>r.id===id);
  const name=id=>role(id)?.label||'İşlem';
  const controls={
    'sistem sagligi':'health','sistem durumum':'health','hatalari incele':'debug','hata analizi':'debug','izinler':'security',
    'baglantilari kontrol et':'browser','ses kontrolu':'voice','mikrofonu kontrol et':'voice','bilgisayar durumu':'computer',
    'piyasa kaydi':'radar','son haberler':'news','bugunku gorevler':'personal','yarinki gorevler':'personal',
    'dolar kuru':'finance','dolar ne kadar':'finance','doviz kuru':'finance','kaynaklari dogrula':'verification'
  };
  const packs={'cihaz hazirlik raporu':['health','browser','voice','security','debug'],
    'sabah kontrol listesi':['personal','hava','news','finance'],
    'yerel hata ozeti':['health','debug','security'],
    'piyasa veri kontrolu':['finance','radar','news']};
  const preset=k=>packs[k]?.map(id=>({id,...(id==='hava'?{city:'Cizre',day:0}:{})}));
  // Kullanıcı seçerse yalnız dört sabit salt-okunur liste için ad öğrenilir.
  const keys=Object.keys(packs);
  const aliases=()=>{const a=store.get('desk.shortcuts',[]);return Array.isArray(a)?a.filter(r=>r&&validName(r.key)&&keys.includes(r.pack)).slice(0,12):[]};
  const validName=k=>typeof k==='string'&&/^[a-z]{3,14}( [a-z]{3,14})?$/.test(k)&&!/hasta|sifre|parola|mesaj|pin|token|acil|durdur|sil|iptal|yapma|gonder|paylas|kaydet|kapat/.test(k);
  function learn(text,pack){
    const key=normalize(text);
    if(core.restricted()||!validName(key)||!keys.includes(pack)||!memoryEnabled())throw Error('Kısa, kişisel bilgi içermeyen bir ad seç. Yerel hafıza açık olmalı.');
    const previous=aliases();
    if(previous.some(x=>x.key===key))throw Error('Bu ad zaten var. Önce eski kaydı kaldır.');
    if(previous.length>=12)throw Error('Önce kullanılmayan bir adı kaldır.');
    if(store.set('desk.shortcuts',[...previous,{key,pack}])===false)throw Error('Kayıt başarısız.');
    return key;
  }
  function forget(key){
    if(core.restricted())return;
    const next=aliases().filter(r=>r.key!==key);
    if(store.set('desk.shortcuts',next)===false)throw Error('Silinemedi.');
  }
  function alias(f){
    const m=f.match(/^kontrolum (.+)$/);
    if(!m||core.restricted()||!memoryEnabled())return null;
    const a=aliases().find(r=>r.key===m[1]);
    return a?preset(a.pack):null;
  }
  function patterns(){
    const hour=t=>new Date(t).getHours();
    const n=hour(date());
    const bucket=h=>h<6?'gece':h<12?'sabah':h<18?'öğleden sonra':'akşam';
    const logs=historyRows();
    const freq=new Map();
    for(const rec of logs){
      if(!rec||rec.auto||!role(rec.id)||rec.state!=='sonuç alındı'||rec.t>date()||rec.t<date()-7*86400000||bucket(hour(rec.t))!==bucket(n))continue;
      if(!freq.has(rec.id))freq.set(rec.id,new Set());
      freq.get(rec.id).add(new Date(rec.t).toDateString());
    }
    const common=[...freq].sort((a,b)=>b[1].size-a[1].size).filter(x=>x[1].size>=2).slice(0,3);
    return {common,period:bucket(n)};
  }
  function usage(){
    if(core.restricted()||!memoryEnabled())return 'Kullanım önerileri kapalı.';
    const {common,period}=patterns();
    return common.length?'Bu saat diliminde en az iki ayrı gün kullandığın araçlar · '+period+'\n'+common.map(([id,days])=>name(id)+' · '+days.size+' gün').join('\n'):'Öneri için iki ayrı günde aynı saat diliminde sonuç gerekli.';
  }
  // İki ayrı günde, son başarılı adımdan sonra kullanılan sabit, yerel araçlar.
  function nextLocal(){
    const safe=new Set(['health','browser','debug','security','voice']);
    const rows=historyRows().filter(x=>x.t<=date()&&x.t>date()-7*86400000&&x.state!=='çalışıyor'&&!x.auto).sort((a,b)=>a.t-b.t);
    const last=rows.at(-1),ok=x=>x?.state==='sonuç alındı'&&safe.has(x.id)&&role(x.id);
    if(!ok(last)||date()-last.t>600000)return null;
    const scores=new Map();
    for(let i=1;i<rows.length-1;i++){
      const a=rows[i-1],b=rows[i];
      if(!ok(a)||!ok(b)||a.id!==last.id||b.id===last.id||b.t-a.t>600000||b.t===a.t)continue;
      if(!scores.has(b.id))scores.set(b.id,new Set());
      scores.get(b.id).add(new Date(b.t).toDateString());
    }
    const [best,second]=[...scores].sort((a,b)=>b[1].size-a[1].size);
    if(!best||best[1].size<2||best[1].size===second?.[1].size)return null;
    return {kind:'sequence',steps:[{id:best[0]}],why:name(last.id)+' sonrasında '+best[1].size+' ayrı gün kullandın.'};
  }
  function suggest(){
    if(core.restricted())return null;
    const steps=pending();
    if(steps)return {kind:'pending',steps,why:'Son 30 dakikada yarım kalan kontroller'};
    if(!memoryEnabled())return null;
    const problem=audit();
    if(problem)return {kind:'audit',steps:preset('yerel hata ozeti'),why:problem};
    const next=nextLocal();if(next)return next;
    if(navigator.onLine===false&&role('browser'))return {kind:'offline',steps:[{id:'browser'},{id:'health'}],why:'Ağ yok. Bu iki denetim cihazda çalışır.'};
    const {common,period}=patterns();
    const recent=common.filter(([id])=>['health','debug','browser','voice','security','finance','news'].includes(id));
    if(!recent.length)return null;
    return {kind:'routine',why:'Son 7 günde en az iki ayrı gün · '+period,steps:recent.map(([id])=>({id}))};
  }
  function timeline(){
    if(core.restricted()||!memoryEnabled())return '';
    const rows=historyRows().filter(r=>r&&role(r.id)&&r.t>0&&r.t<=date()&&Number.isFinite(r.ms)&&['sonuç alındı','iptal','zaman aşımı','veri alınamadı','eksik'].includes(r.state)).slice(-15).reverse();
    const lines=rows.map(r=>new Date(r.t).toLocaleString('tr-TR')+' · '+name(r.id)+' · '+r.state+' · '+r.ms+' ms');
    return [usage(),'Son işlemler',...lines].join('\n');
  }
  function audit(){
    if(core.restricted())return '';
    const samples=historyRows().filter(r=>r&&role(r.id)&&r.t<=date()&&r.t>date()-900000&&r.state!=='çalışıyor'&&r.state!=='iptal');
    const alerts=[];
    for(const id of new Set(samples.map(x=>x.id))){
      const last=samples.filter(x=>x.id===id).slice(-3);
      if(last.length===3&&last.every(r=>['zaman aşımı','veri alınamadı','eksik'].includes(r.state)))alerts.push(name(id));
    }
    return alerts.length?alerts.join(', ')+' art arda üç kez sonuç vermedi. Bağlantı ve izinleri kontrol et.':'';
  }

  function daily(){
    if(core.restricted())return '';
    const log=historyRows();
    const selected=Array.isArray(log)?log.filter(r=>r&&role(r.id)&&r.t<=date()&&r.t>date()-86400000&&Number.isFinite(r.ms)&&r.ms>=0&&r.state!=='çalışıyor'):[];
    const done=selected.filter(r=>r.state==='sonuç alındı');
    const cancelled=selected.filter(r=>r.state==='iptal');
    const errors=selected.filter(r=>!done.includes(r)&&!cancelled.includes(r));
    const groups=new Map();
    for(const r of errors)groups.set(r.id,(groups.get(r.id)||0)+1);
    const ms=done.map(r=>r.ms).sort((a,b)=>a-b);
    return ['Son 24 saat · en çok 80 günlük satırı',selected.length+' biten adım. '+done.length+' sonuç, '+errors.length+' sorun, '+cancelled.length+' iptal.',
      ms.length?'Sonuç verenlerin %95’i '+ms[Math.ceil(ms.length*.95)-1]+' ms içinde.':'Yeterli süre ölçümü yok.',
      ...[...groups].map(([id,n])=>name(id)+' · '+n+' sorun'),
      'Sayılar yalnız bu tarayıcıdaki çekirdek adımlarına aittir.',...(typeof opAllowed==='function'&&opAllowed()?['İşlem defteri · son 24 saat · '+opReport(usageOps().filter(o=>o.t>date()-86400000))]:[])].join('\n');
  }
  function literature(data){
    if(core.restricted()||data?.schema!=='saturn.literature.1'||!['yuruyus','egzersiz','ses','astronomi','zeka'].includes(data.topic)||!Array.isArray(data.rows)||data.rows.length>24)throw Error('Biçim');
    const sources=['Europe PMC','Crossref'];
    const usable=s=>sources.includes(s)&&Number.isSafeInteger(data.sources?.[s])&&data.sources[s]*1000<=date()&&date()-data.sources[s]*1000<86400000;
    const seen=new Set();
    const rows=data.rows.map(r=>{
      if(!Array.isArray(r.sources)||!r.sources.length||!r.sources.every(usable)||!Array.isArray(r.conflicts)||typeof r.title!=='string'||r.title.length>320||typeof r.doi!=='string'||!/^10\.\d{4,9}\/[-a-z0-9._;()/+:]{1,190}$/.test(r.doi)||r.doi.split('/').some(x=>!x||x==='.'||x==='..')||seen.has(r.doi)||!/^\d{4}-\d\d-\d\d$/.test(r.date)||!(Date.parse(r.date)<=date())||new Date(r.date).getUTCDate()!==Number(r.date.slice(-2))||date()-Date.parse(r.date)>367*86400000)throw Error('Kayıt');
      seen.add(r.doi);
      const count=new Set(r.sources).size;
      return r.date+' · '+count+' dizin'+(r.conflicts.length?' · künye uyuşmuyor':'')+'\n'+r.title.replace(/[\u0000-\u001F\u202a-\u202e\u2066-\u2069]/g,' ')+'\nDOI '+r.doi;
    });
    return [sources.filter(usable).length+'/2 son 24 saatte sorgulanan dizin · '+rows.length+' yayın','Yerel dosyanın beyanıdır. Tam metin ve bilimsel sonuç doğrulanmadı.',...rows].join('\n\n');
  }
  const eligible=steps=>valid(steps)&&steps.every(s=>['health','debug','browser','voice','security','finance','hava','news'].includes(s.id));
  function claimRetry(){
    if(!navigator.onLine||active||core.restricted()||!memoryEnabled()||!opt('recover',false))return null;
    const m=store.get(pendingKey,null);
    if(m?.offline!==true||!eligible(m.steps)||JSON.stringify(m.steps)!==JSON.stringify(pending())||store.get('desk.prefs',{}).recover!==true||store.set(pendingKey,{...m,offline:false})===false)return null;
    return m.steps;
  }
  const recheck=()=>{
    if(document.hidden||active||core.restricted()||!visible()||!navigator.onLine||!opt('recover',false))return;
    const resume=()=>{if(visible()){const steps=claimRetry();if(steps)return launch(steps,true)}};
    if(navigator.locks?.request)navigator.locks.request('saturn.desk.retry',{ifAvailable:true},lock=>lock?resume():null).catch(()=>{});
    else resume();
  };

  function plan(text){
    if(typeof text!=='string'||text.length>220||/[\n\r]/.test(text))return null;
    const f=normalize(text);
    if(Object.hasOwn(packs,f))return preset(f);
    if(/^(?:cihazimi kontrol et|mikrofon ve izinleri kontrol et)$/.test(f))return preset('cihaz hazirlik raporu');
    if(/^(?:hatalari ve izinleri kontrol et|sistem hatalarini ara)$/.test(f))return preset('yerel hata ozeti');
    if(core.denied(text))return null;
    if(f.startsWith('kontrolum '))return alias(f);
    const parts=f.split(/ (?:ve sonra|ardindan|sonra|ve) /).map(s=>s.replace(/^once /,'').trim());
    if(parts.length<2||parts.length>5)return null;
    const out=[];
    for(const phrase of parts){
      if(!Object.hasOwn(controls,phrase))return null;
      const id=controls[phrase],step={id,...(id==='personal'?{day:phrase.startsWith('yarin')?1:0}:{})};
      if(!out.some(r=>r.id===id&&r.day===step.day))out.push(step);
    }
    return out;
  }
  const accept=new Set([...Object.values(controls),'hava']);
  const pendingKey='desk.remaining', date=()=>Date.now();
  const valid=a=>Array.isArray(a)&&a.length>0&&a.length<=5&&a.every(r=>r&&accept.has(r.id)&&Object.keys(r).every(k=>['id','day','city'].includes(k))
    &&(r.day===undefined||(['personal','hava'].includes(r.id)&&(r.day===0||r.day===1)))&&(r.id==='hava'?r.city==='Cizre':r.city===undefined));
  let generation=0, active=null, timer=0, refresh=()=>{}, view=()=>{}, captured=null;
  const pending=()=>{if(core.restricted())return null;const m=store.get(pendingKey,null);return m&&Number.isSafeInteger(m.at)&&m.at<=date()&&m.at>date()-1800000&&valid(m.steps)?m.steps:null};
  function cancel(keep=false){
    generation++;
    if(active)active.controller.abort();
    active=null;if(!keep)store.set(pendingKey,null);
    refresh();
  }
  function remember(steps){store.set(pendingKey,steps.length?{at:date(),steps}:null)}
  async function execute(steps,write,recovery=false){
    if(!valid(steps)||core.restricted()||typeof write!=='function')throw Error('Plan izni veya girdisi uygun değil');
    steps=steps.map(s=>({...s}));
    const signature=JSON.stringify(steps);
    if(active?.signature===signature)return active.task;
    cancel();
    const op=active={signature,controller:new AbortController(),steps,idx:0},signal=op.controller.signal;
    const lines=[],retry=[];
    let lostNetwork=false;
    const check=()=>{signal.throwIfAborted();if(core.restricted()||op!==active)throw new DOMException('Durduruldu','AbortError')};
    const action=async()=>{
      const begin=performance.now();
      try{
        for(const [i,{id,...args}] of steps.entries()){
          check();op.idx=i;remember([...retry,...steps.slice(i)]);refresh();
          try{
            const v=await core.run(id,args,signal);
            check();
            if(typeof v!=='string'||!v.trim()||/^(?:⚠|hata\b|başarısız|veri yok)|(?:…|\.{3})$/i.test(v.trim()))throw Error('Sonuç yok');
            lines.push('✓ '+name(id)+'\n'+v.slice(0,800));
          }catch(err){
            check();
            const msg=err.name==='TimeoutError'?'Süre doldu':navigator.onLine===false?'Çevrimdışı':id==='computer'?'Bilgisayar yardımcısını kontrol et':id==='news'?'Gündem akışını yenile':id==='radar'?'Güncel Radar kaydı gerekli':'Sonuç doğrulanamadı';
            if(!recovery&&navigator.onLine===false&&opt('recover',false))lostNetwork=true;
            lines.push('○ '+name(id)+' · '+msg);retry.push(steps[i]);
          }
          check();remember([...retry,...steps.slice(i+1)]);
        }
        check();
        const out=(steps.length-retry.length)+'/'+steps.length+' adım sonuç verdi · '+Math.round(performance.now()-begin)+' ms\n'+lines.join('\n\n');
        if(lostNetwork&&memoryEnabled()&&eligible(retry))store.set(pendingKey,{at:date(),steps:retry,offline:true});
        write(out);return out;
      }finally{if(active===op)active=null;refresh();if(lostNetwork&&navigator.onLine)queueMicrotask(recheck)}
    };
    op.task=action();return op.task;
  }
  function route(t){
    if(core.restricted()||typeof t!=='string'||t.length>220)return null;
    const f=normalize(t);
    if(/^(?:yonetim merkezini ac|yonetim merkezi|aktarimlari goster|yarim kalan islerimi goster)$/.test(f)||/^saturn 58$/.test(fold(t).trim())){
      return W.SaturnHub?.open()?'Yönetim merkezi açıldı.':'Yönetim merkezi açılamadı.';
    }
    if(/^(?:calisma masasini ac|denetim panelini ac|canli denetimi ac)$/.test(f)){
      const section=$id(f.startsWith('calisma')?'deskPane':'corePanel');
      if(!section||typeof openDrawer!=='function')return 'Panel henüz yüklenmedi.';
      openDrawer('system');
      if($id('p-system')?.hidden!==false||!$id('drawer')?.classList.contains('open'))return 'Sistem paneli açılamadı.';
      section.open=true;
      section.querySelector('summary')?.focus({preventScroll:true});
      section.scrollIntoView({block:'start',behavior:'instant'});
      return section.id==='deskPane'?'Çalışma masası açıldı.':'Canlı denetim açıldı.';
    }
    if(/^(?:son islem hatasi|son islem hatasini goster|eski islem hatasini bul|son hatayi goster)$/.test(f))return typeof opAllowed==='function'&&opAllowed()?opReport():'İşlem özeti için oturumu aç.';
    if(/^(?:son 24 saati ozetle|gunluk sistem raporu|gunluk hata raporu)$/.test(f))return daily();
    if(/^(?:bekleyen kontrolleri goster|hangi kontroller kaldi)$/.test(f))return pending()?.map(s=>name(s.id)).join(' → ')||'Bekleyen kontrol yok.';
    if(/^(?:son islem sureleri|performans ozetini goster)$/.test(f))return core.stats();
    if(f==='kontrol listesini iptal et'){cancel();return 'Kontrol listesi iptal edildi.'}
    const resume=f==='yarim kalan kontrolleri surdur';
    const steps=resume?pending():plan(t);
    if(!steps&&f.startsWith('kontrolum '))return 'Bu adla açık bir kontrol listesi yok.';
    if(!steps)return resume?'Son yarım saatte bekleyen kontrol yok.':null;
    const turn=W.jarvisGec?.al?.();
    const emit=value=>{
      if(document.hidden||core.restricted()||(turn&&turn.ep!==W.jarvisGec?.ep?.()))return;
      W.jarvisGec?.bas?.(turn);bubble('ai',value);
    };
    execute(steps,emit).catch(e=>{if(e.name!=='AbortError')emit('Kontrol başlatılamadı.')});
    return steps.map(s=>name(s.id)).join(' → ')+' kontrol ediliyor…';
  }
  // Yalnız zaten açık olan girişin ses enerjisi. Bellekte ham ses veya metin tutulmaz.
  let bands=[0,0,0,0],stamp=-Infinity;
  function meter(samples,rate){
    if(!samples?.length||!Number.isFinite(rate)||rate<8000)return;
    const now=performance.now();if(now-stamp<55)return;stamp=now;
    const n=Math.min(2048,samples.length);
    bands=[180,480,1150,2600].map((hz,i)=>{
      let a=0,b=0;const c=2*Math.cos(2*Math.PI*hz/rate);
      for(let j=0;j<n;j++){const t=samples[j]+c*a-b;b=a;a=t}
      const amp=Math.sqrt(Math.max(0,a*a+b*b-c*a*b))/n;
      return .38*bands[i]+.62*Math.min(1,Math.sqrt(amp*16));
    });
  }
  const spectrum=()=>performance.now()-stamp<280?bands.slice():[0,0,0,0];
  let settings=store.get('desk.prefs',{})||{};
  const prefs=()=>settings;
  const opt=(k,d)=>typeof d==='boolean'?(prefs()[k]===true):prefs()[k]??d;
  const save=(k,v)=>{const next={...settings,[k]:v};if(store.set('desk.prefs',next)===false){show('Tercih kaydedilemedi.');return}settings=next};
  function style(){
    const hr=new Date().getHours(),night=hr>=20||hr<7;
    const ph=typeof phase==='string'?phase:'idle';
    let palette=0;
    if(opt('clock',false))palette=night?7:2;
    if(opt('automatic',false)){
      const job=active?.steps[active.idx]?.id;
      palette=({finance:2,radar:4,news:6,hava:5})[job]||({listening:5,thinking:7,speaking:10,error:1})[ph]||palette;
    }
    return {spectrum:spectrum(),palette,eco:opt('eco',false),still:document.documentElement.classList.contains('saturn-lite')||opt('audio',false),ph};
  }
  function validateBackup(j){
    if(!j||j.jarvis!=='yedek'||!j.veri||Array.isArray(j.veri)||typeof j.veri!=='object')throw Error('Saturn yedeği gerekli');
    const pairs=Object.entries(j.veri);
    if(!pairs.length||pairs.some(([k,v])=>!k.startsWith('jarvisapp.')||typeof v!=='string'))throw Error('Eksik veya hatalı kayıt');
    // Bu alanlar yerel depoda JSON olarak tutulur. Dış zarf tek başına yeterli olmaz.
    for(const [key,raw] of pairs){
      const name=key.slice('jarvisapp.'.length);
      if(!['items','history','summary','updated','patients','ledger','stock','archive','oplog'].includes(name))continue;
      const v=JSON.parse(raw);
      const day=s=>{
        const m=typeof s==='string'&&s.match(/^(\d{4})-(\d\d)-(\d\d)$/);
        return !!m&&Number.isFinite(Date.parse(s))&&new Date(s).getUTCDate()===Number(m[3]);
      };
      if(['patients','ledger','stock'].includes(name)){
        if(!Array.isArray(v))throw Error('Liste okunamadı.');
        const unique=new Set(),text=x=>typeof x==='string'&&x.trim().length>0;
        for(const r of v){
          if(!r||typeof r!=='object'||Array.isArray(r))throw Error('Hatalı liste satırı.');
          const key=name==='stock'&&text(r.n)?r.n.trim().toLocaleLowerCase('tr-TR').normalize('NFC'):r.id;
          if((name!=='ledger'||key!=null)&&(!text(key)||unique.has(key)))throw Error('Eksik veya tekrarlanan satır kimliği.');
          unique.add(key);
          if(name==='patients'){
            if(!text(r.ad))throw Error('Hasta adı eksik.');
            for(const k of ['seanslar','olcumler','belgeler'])if(k in r&&(!Array.isArray(r[k])||r[k].some(x=>!x||typeof x!=='object'||Array.isArray(x))))throw Error('Dosya alt listesi bozuk.');
          }
          if(name==='ledger'&&(!day(r.d)||!['gelir','gider'].includes(r.type)||!Number.isFinite(r.amt)))throw Error('Kasa satırı bozuk.');
          if(name==='stock'&&(!text(r.n)||!Number.isFinite(r.q)||r.min!=null&&!Number.isFinite(r.min)))throw Error('Stok satırı bozuk.');
        }
      }
      if(name==='archive'||name==='oplog'){
        if(!Array.isArray(v))throw Error('Günlük veya arşiv okunamadı.');
        for(const r of v){
          if(!r||!Number.isSafeInteger(r.t)||r.t<=0||r.t>=8640000000000000)throw Error('Geçersiz günlük zamanı.');
          if(name==='archive'&&(typeof r.q!=='string'||typeof r.a!=='string'))throw Error('Geçersiz arşiv satırı.');
          if(name==='oplog'&&(typeof r.tool!=='string'||typeof r.status!=='string'))throw Error('Geçersiz işlem kaydı.');
        }
      }
      if(name==='items'){
        const ids=new Set();
        if(!Array.isArray(v))throw Error('Görev listesi bozuk');
        for(const item of v){
          if(!item || typeof item.id!=='string'||!item.id.trim()||ids.has(item.id)||
             typeof item.kind!=='string'||!item.kind.trim()||typeof item.text!=='string'||
             (item.done!=null&&typeof item.done!=='boolean')||
             (item.mt!=null&&(!Number.isSafeInteger(item.mt)||item.mt<0))||
             (item.due!=null&&item.due!==''&&(typeof item.due!=='string'||!day(item.due.slice(0,10))||
               !/^\d{4}-\d\d-\d\d(?:[T ](?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-](?:[01]\d|2[0-3]):?[0-5]\d)?)?$/.test(item.due)||
               !Number.isFinite(Date.parse(item.due)))))throw Error('Geçersiz veya yinelenen kayıt');
          ids.add(item.id);
        }
      }
      if(name==='history'&&(!Array.isArray(v)||v.some(m=>!m||typeof m.content!=='string'||!['user','assistant','model','system'].includes(m.role))))throw Error('Sohbet geçmişi bozuk');
      if(name==='summary'&&typeof v!=='string')throw Error('Özet bozuk');
      if(name==='updated'&&(!Number.isSafeInteger(v)||v<0))throw Error('Kayıt zamanı bozuk');
    }
    const trial=new Map(pairs);
    if(trial.size!==pairs.length||!pairs.every(([k,v])=>trial.get(k)===v))throw Error('Yedek karşılaştırması başarısız');
    return pairs.length;
  }
  function applyBackup(j,storage){
    validateBackup(j);
    const old=new Map(Object.keys(j.veri).map(k=>[k,storage.getItem(k)]));
    const touched=[];
    try{
      for(const [k,v] of Object.entries(j.veri)){
        if(storage.getItem(k)!==old.get(k))throw Error('Kayıt değişti');
        storage.setItem(k,v);touched.push(k);
        if(storage.getItem(k)!==v)throw Error('Yazma hatası');
      }
    }catch(e){
      let failed=false;
      for(const k of touched.reverse())try{
        if(storage.getItem(k)!==j.veri[k]){failed=true;continue}
        if(old.get(k)===null)storage.removeItem(k);else storage.setItem(k,old.get(k));
        if(storage.getItem(k)!==old.get(k))failed=true;
      }catch{failed=true}
      throw Error(failed?'Geri dönüş eksik. Yedeği koru ve kayıtlara bak.':'İçe aktarma durdu. Yazılan kayıtlar geri alındı.');
    }
  }
  const panels=['Görev','Hafıza','Proje','Araştırma','Bağlantı','İşlem'];
  const flags=['clock','automatic','eco','audio'];
  function decode(v){
    if(core.restricted()||!memoryEnabled()||v?.schema!=='saturn.view.1'||Object.keys(v).length!==6||
       !Array.isArray(v.pins)||v.pins.length!==6||!panels.every(p=>v.pins.includes(p))||
       !flags.every(k=>Object.hasOwn(v,k)&&typeof v[k]==='boolean'))throw Error('Görünüm geçersiz');
    return {pins:v.pins.slice(),...Object.fromEntries(flags.map(k=>[k,v[k]]))};
  }
  function portable(){
    const p=opt('pins',[]);
    const pins=[...new Set([...(Array.isArray(p)?p:[]),...panels])].filter(x=>panels.includes(x));
    const v={schema:'saturn.view.1',pins,...Object.fromEntries(flags.map(k=>[k,opt(k,false)]))};
    decode(v);return v;
  }
  // Aktif sayfa yaşam süresi. Cihazları veya ayrı oturumları birleştirme.
  function continuity(){
    let first=null,firstWall=null,last=null,wall=null,samples=0,gaps=0,best=0,points=[],head=0;
    let completed=null;
    function stop(){
      if(first!==null&&last-first>=86400000){
        const prior=evidence(last,wall);
        // Daha uzun fakat seyrek bir dönem, doğrulanmış 72 saati düşürmemeli.
        if(prior.reached24h&&(!completed||(prior.reached72h&&!completed.reached72h)||
           (prior.reached72h===completed.reached72h&&prior.seconds>completed.seconds)))completed=prior;
      }
      if(first!==null)gaps++;
      first=firstWall=last=wall=null;samples=0;points=[];head=0;
    }
    function sample(now,utc,active){
      if(!active||!Number.isFinite(now)||!Number.isFinite(utc)){stop();return}
      if(last!==null&&(now<last||utc<wall||now-last>90000||utc-wall>90000||Math.abs((now-last)-(utc-wall))>5000||
          Math.abs((now-first)-(utc-firstWall))>5000))stop();
      const prev=points[points.length-1];
      if(prev&&(now-prev[0]>90000||utc-prev[1]>90000||Math.abs((now-prev[0])-(utc-prev[1]))>5000))stop();
      if(first===null){first=now;firstWall=utc}
      if(!points.length||now-points[points.length-1][0]>=10000){
        points.push([now,utc]);
        if(points.length-head>28000){head++;[first,firstWall]=points[head]}
        if(head>=4096){points=points.slice(head);head=0}
      }
      last=now;wall=utc;samples++;best=Math.max(best,Math.min(last-first,wall-firstWall));
    }
    function read(now,utc){
      const current=last!==null&&now>=last&&utc>=wall&&now-last<=90000&&utc-wall<=90000&&Math.abs((now-last)-(utc-wall))<=5000&&
        Math.abs((now-first)-(utc-firstWall))<=5000;
      return {seconds:current?Math.floor(Math.min(last-first,wall-firstWall)/1000):0,samples:current?samples:0,gaps,best:Math.floor(best/1000),current};
    }
    function evidence(now,utc){
      const status=read(now,utc);
      const rows=status.current?points.slice(head):[];
      if(rows.length&&last>rows[rows.length-1][0])rows.push([last,wall]);
      const a=rows[0],z=rows[rows.length-1];
      const span=a?Math.floor(Math.min(z[0]-a[0],z[1]-a[1])/1000):0;
      let valid=rows.length>0;
      for(let i=1;i<rows.length;i++){
        const [m,w]=rows[i],prev=rows[i-1];
        if(m<=prev[0]||w<=prev[1]||m-prev[0]>90000||w-prev[1]>90000||Math.abs((w-prev[1])-(m-prev[0]))>5000||Math.abs((w-a[1])-(m-a[0]))>5000)valid=false;
      }
      return {release:'0fc191ab62571393e096da59b9bf99d8329e8b96aee857b4e889e04ef2ef6764',scope:'Yalnız görünür sekme. Ses, cihaz kimliği ve arka plan doğrulanmaz.',
        current:status.current,gapsBeforeSegment:gaps,seconds:span,consistent:valid,
        reached24h:valid&&span>=86400&&rows.length>=1441,
        reached72h:valid&&span>=259200&&rows.length>=4321,
        columns:['monotonicMs','epochMs'],rows};
    }
    return {sample,read,stop,evidence,completed:()=>completed};
  }
  const duration=continuity();
  async function deviceReport(){
    if(core.restricted()||document.hidden)throw Error('Kapalı');
    const t=duration.read(performance.now(),date());
    const lines=['Bu cihaz · '+new Date().toLocaleString('tr-TR')+' · sürüm '+APP_V,
      'Görünür sayfa · '+t.seconds+' sn · '+t.samples+' örnek · '+t.gaps+' kesinti · en uzun '+t.best+' sn',
      'Bu sekme yenilendiğinde sayaç sıfırlanır. Süre, mikrofonun veya kameranın çalıştığını kanıtlamaz.'];
    let api=false;
    try { api=!!navigator.serviceWorker?.controller; } catch { lines.push('Tarayıcı çevrimdışı hizmete erişimi kısıtladı.'); }
    lines.push('Sayfanın çevrimdışı hizmeti: '+(api?'denetimde':'bağlı değil'));
    try{
      const cacheName='jarvis-app-'+APP_V;
      const urls=[new URL('./',location.href).href,...Array.from(document.scripts).map(s=>s.src).filter(s=>s&&new URL(s).origin===location.origin)];
      const required=[...new Set(urls)];
      const present=await Promise.all(required.map(async u=>(await caches.match(u,{cacheName}))?.ok===true));
      lines.push('Bu sürümün önbelleğinde ana sayfa ve yerel betikler: '+present.filter(Boolean).length+'/'+required.length);
      if(present.includes(false))lines.push('Eksik: '+required.filter((u,i)=>!present[i]).map(u=>new URL(u).pathname.split('/').pop()||'ana sayfa').slice(0,5).join(', '));
    }catch{lines.push('Önbellek doğrulanamadı.')}
    for(const name of ['microphone','camera']){
      let state;
      try{state=(await navigator.permissions.query({name})).state}catch{}
      lines.push((name==='camera'?'Kamera':'Mikrofon')+' izni: '+({granted:'verilmiş',denied:'kapalı',prompt:'sorulacak'}[state]||'okunamadı'));
    }
    const voices=W.speechSynthesis?.getVoices?.()||[];
    lines.push('Cihazda listelenen yerel Türkçe ses: '+voices.filter(v=>v.localService&&/^tr(?:-|$)/i.test(v.lang)).length);
    lines.push('Ses ve görüntü kaydı yapılmadı. Tam çevrimdışı kullanım için bağlantıyı kapatıp yeniden açılışı da dene.');
    return lines.join('\n');
  }
  W.SaturnDesk=Object.freeze({route,plan,execute,cancel,pending,suggest,claimRetry,portable,decode,style,meter,spectrum,validateBackup,applyBackup,learn,forget,daily,literature,usage,timeline,audit,durationActive:()=>!document.hidden&&duration.read(performance.now(),date()).current});
  if(!$id('p-system'))return;
  const measure=()=>duration.sample(performance.now(),date(),!document.hidden&&!core.restricted()&&!W.jarvisOmega?.stopped?.());
  measure();
  setInterval(measure,30000);
  document.addEventListener('visibilitychange',measure);
  W.addEventListener('pagehide',duration.stop);
  document.addEventListener('freeze',duration.stop);
  document.addEventListener('resume',measure);
  W.addEventListener('pageshow',measure);
  W.addEventListener('saturn-stop',duration.stop);
  const pane=document.createElement('details');
  pane.id='deskPane';
  pane.innerHTML=`
  <style>
  @media (max-width:760px){#drawer{transition:none}#drawer .pane{grid-template-columns:minmax(0,1fr)}#drawer .tabs button{min-height:44px;padding-inline:9px}#drawer #corePanel summary{min-height:44px;display:list-item;box-sizing:border-box}}
  #deskPane{font-size:var(--saturn-text,16px);line-height:1.45;margin:12px 0;color:#e7f4ff;border:1px solid #38536b;border-radius:18px;background:#091622;overflow:hidden;color-scheme:dark;max-width:100%}
  #deskPane summary{cursor:pointer;list-style:revert;padding:14px;font-weight:650;color:#a5efe5;letter-spacing:.02em}
  #deskPane .deck{display:grid;gap:10px;padding:0 12px 14px;grid-template-columns:minmax(0,1fr)}
  #deskPane :is(button,select,input){font:inherit;min-width:0;max-width:100%;min-height:44px;border-radius:10px;background:#142b3d;border:1px solid #33506a;color:inherit;padding:9px;cursor:pointer}
  #deskPane :focus-visible{outline:2px solid #6fefde;outline-offset:1px}
  #deskPane button:hover{background:#23455e}
  #deskPane button:disabled{opacity:.45;cursor:default}
  #deskPane .solid{background:#92efda;border-color:transparent;color:#102432;font-weight:bold}
  #deskPane .chip{font-size:12px;letter-spacing:.08em;color:#9eb7cc}
  #deskPane .twins{display:grid;grid-template-columns:1fr 1fr;gap:7px;min-width:0}
  #deskPane .twins>*{min-width:0;overflow-wrap:anywhere}
  #deskPane .node{margin:0;border-top:1px solid #234058;padding-top:8px}
  #deskPane label{display:flex;align-items:center;gap:8px;cursor:pointer}
  #deskPane input[type=checkbox]{accent-color:#71e0ca;width:18px;min-height:18px}
  #deskPane .hero{background:radial-gradient(ellipse at 100% 0,#2e3d63,transparent 69%),linear-gradient(150deg,#13304a,#081423);border-radius:12px;padding:10px}
  #deskPane output{display:block;white-space:pre-wrap;overflow-wrap:anywhere;max-height:40vh;overflow-y:auto;color:#cfe1f3}
  #deskPane canvas{display:block;width:100%;height:auto}
  #deskPane .unit{display:flex;gap:6px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:6px 0}
  #deskPane .unit b{font-variant-numeric:tabular-nums;color:#9df7da}
  #deskPane .unit span{font-size:12px;color:#a3bed3}
  #deskPane .unit button{padding:5px 10px;min-height:32px}
  #deskPane summary+div{color:inherit}
  #deskDurationNote{margin:0 0 4px;letter-spacing:normal}
  #deskDuration{scroll-margin-block:80px}
  @media(max-width:760px){
    body:has(#drawer.open #p-system:not([hidden]) #deskPane[open]) #ultronPulse{display:none!important}
    #drawer #deskPane{overflow:visible}
    #drawer #deskPane[open]{scroll-margin-block-start:12px}
    #drawer #deskDuration{min-height:48px;width:100%;touch-action:manipulation}
  }
  #deskPane [hidden]{display:none}
  @media(min-width:790px){#deskPane[open]{resize:vertical;overflow:auto;min-height:240px;max-height:76vh}}
  @media(max-width:480px){#deskPane .twins button{min-height:46px}#deskPane .deck{padding-inline:9px}}
  body.sat-audio #orb,body.sat-audio #arkaCv,body.sat-audio .left,body.sat-audio .right{visibility:hidden!important}
  </style>
  <summary>Çalışma masası · 58.0.13</summary>
  <div class="deck">
   <button id="deskDuration" aria-describedby="deskDurationNote" type="button">Görünür süre kaydını indir</button>
   <p class="chip" id="deskDurationNote">Yalnız açık sekmedeki son kesintisiz dönem ve zaman damgaları. Cihaz kilitlenir, sekme gizlenir veya yenilenirse süre baştan başlar. Ses, mesaj veya konum eklenmez.</p>

   <div class="hero"><div class="chip">SATURN　/　CANLI DURUM</div>
    <div class="unit"><b id="deskStatus"></b><span id="deskPC"></span></div>
    <canvas id="deskGraph" width="660" height="210" aria-label="Son adımlar ve mikrofonun dört frekans aralığı"></canvas>
    <output id="deskWarn" role="alert"></output>
    <output id="deskProgress" aria-live="polite"></output>
    <div id="deskTiming" class="chip"></div>
   </div>
   <details id="deskTrack" class="node"><summary>Komut takibi ve önizleme</summary>
    <p>Bu bölümde araştırma, sayfa açma, belgesel ve Windows’a gönderilen ses, site ve ekran isteklerini takip edebilirsin.</p>
    <output id="deskCurrent"></output>
    <button type="button" id="deskCancelOne" disabled>Bekleyen komutu iptal et</button>
    <p>Gönderim başladıysa yalnızca takibi durdurabilirim. Komutu yeniden vermeden önce cihazı kontrol et.</p>
    <label for="deskPhrase">Komutu çalıştırmadan incele</label>
    <input id="deskPhrase" autocomplete="off" spellcheck="false" maxlength="240" placeholder="Bilgisayarda sesi yüzde 30 yap">
    <div class="twins"><button id="deskPreview" class="solid" type="button">Önizle</button><button id="deskErase" type="button">Temizle</button></div>
    <output id="deskPlanText" aria-live="polite"></output>
    <p>“Komutu önizle, yarın 09:15 toplantıyı hatırlat” diyerek tarihi ve saati kontrol edebilirsin. Tek seferlik hatırlatmalar, sayaçlar ve medya komutları da önizlenebilir.</p>
   </details>
   <details class="node"><summary>Hangi komutları kullanabilirim?</summary>
    <p>Şu ifadeleri yazabilir veya dinleme açıkken söyleyebilirsin.</p>
    <ul>
     <li>Bugünkü planımı oku</li><li>Yarınki görevlerimi listele</li>
     <li>Günlük hata raporu</li><li>Son işlem hatasını göster</li><li>Performans özetini göster</li>
     <li>Mikrofon ve izinleri kontrol et</li><li>Hangi kontroller kaldı?</li>
     <li>Yarım kalan kontrolleri sürdür</li><li>Son işlemi iptal et</li>
    </ul>
    <p>“Akıllı söz sonu aç” ek bir model indirir. “Akıllı söz sonu kapat” ile devre dışı bırakabilirsin.</p>
   </details>
   <div class="twins"><button id="deskSuggest">Sıradaki kontrolü öner</button><button id="deskDevice">Cihazı ve önbelleği denetle</button></div>
   <label><input type="checkbox" data-pref="adaptive">Bağlama göre öner · art arda 3 hatada yalnızca bu cihazda kontrol et</label>
   <label><input type="checkbox" data-pref="autoLocal">Öğrendiğim sıradaki sistem veya tarayıcı kontrolünü kendim yapayım. Öneriler ve açık panel gerekir.</label>
   <label><input type="checkbox" data-pref="longMemory">Yerel arşivi 600 yerine 2.000 konuşmaya kadar genişlet. Kapatmak eskileri silmez.</label>
   <output id="deskPrefs"></output>
   <label>CANLI boşta bekleme <select id="deskIdle"><option value="120000">2 dakika</option><option value="300000">5 dakika</option><option value="600000">10 dakika</option></select></label>
   <label>CANLI arka plan sınırı <select id="deskHidden"><option value="45000">45 saniye</option><option value="90000">90 saniye</option><option value="180000">3 dakika</option></select></label>
   <p>Uzun oturum daha fazla kota kullanabilir. Cihaz arka planda ses akışını askıya alabilir.</p>
   <button id="deskPrevious">Önceki tamamlanmış süreyi indir</button>
   <p>Bu sekme açıkken önce geçerli 72 saatlik dönem, yoksa 24 saatlik dönem saklanır. Aynı düzeyde daha uzun kayıt seçilir. Oturumlar toplanmaz.</p>
   <button id="deskObserver">Windows nöbetçisinin son ölçümünü göster</button>
   <output id="deskObservation" aria-live="polite"></output>
   <output id="deskAuto" aria-live="polite"></output>
   <div class="twins"><button id="deskUse" hidden>Öneriyi incele</button><button id="deskLater" hidden>1 saat ertele</button></div>
   <output id="deskAdvice" aria-live="polite"></output>
   <button id="deskApply" hidden>Önerilen kontrolleri çalıştır</button>
   <details class="node"><summary>Yerel model · Plan, sınama ve risk</summary>
    <p>Windows yardımcısında uygun Ollama modelleri varsa farklı modeller seçilir. Sınama ve risk adımları ilk taslağı da inceler. Kişisel bilgi yazma. Yanıtlar komut olarak çalıştırılmaz.</p>
    <input id="deskSubject" aria-label="İnceleme konusu" type="text" autocomplete="off" maxlength="160" placeholder="Örnek: Yedekleri sınama">
    <div class="twins"><button id="deskReview">Üç açıdan incele</button><button id="deskEnd" disabled>İncelemeyi durdur</button></div>
    <output id="deskViews" aria-live="polite"></output>
   </details>
   <label for="deskPlan">Kontrol listesi</label>
   <select id="deskPlan"><option value="cihaz hazirlik raporu">Cihaz ve ses</option><option value="sabah kontrol listesi">Sabah · plan, hava, haber, döviz</option><option value="yerel hata ozeti">Hatalar ve izinler</option><option value="piyasa veri kontrolu">Piyasa ve veri güncelliği</option></select>
   <div class="twins"><button class="solid" id="deskStart">Çalıştır</button><button id="deskStop">İptal et</button><button id="deskResume">Kalanı sürdür</button><button id="deskReady">15 ön koşulu gör</button></div>
   <output id="deskOutput" aria-live="polite"></output>
   <label><input type="checkbox" data-pref="recover">Ağ geri gelince açık panelde kalan uygun adımları bir kez dene</label>
   <details class="node"><summary>Görünümü başka cihaza taşı</summary>
    <p>Sadece panel sırası, renk, güç ve ses odağı tercihleri taşınır. Konuşma, hesap ve bağlantı bilgileri dahil değildir.</p>
    <button id="deskExport">Görünüm dosyasını indir</button>
    <input type="file" aria-label="Görünüm dosyasını seç" accept=".json,application/json" id="deskImport">
    <output id="deskTransfer" aria-live="polite"></output>
    <button id="deskSetView" hidden>Bu görünümü uygula</button>
   </details>
   <details class="node"><summary>Kendi sesli kısayollarım</summary>
    <p>Yukarıdaki listeye kişisel bilgi içermeyen bir ad ver. Örneğin “Kontrolüm pusula”. Bu cihazda kalır. Adım ekleme veya dış işlem yapma yetkisi vermez.</p>
    <input id="deskKey" type="text" autocomplete="off" maxlength="29" aria-label="Kısayol adı" placeholder="pusula">
    <button id="deskLearn">Seçili listeye ad ver</button>
    <div id="deskAliases"></div><output id="deskAliasState"></output>
   </details>
   <details class="node"><summary>Günlük durum ve yayınlar</summary>
    <button id="deskDay">Son 24 saati özetle</button>
    <output id="deskReport"></output>
    <button id="deskRecent">Zaman çizelgesi ve kullanım önerileri</button><output id="deskHistory"></output>
    <p>Masaüstü araştırma aracının son bir gün içinde ürettiği JSON dosyasını seç. Dosya sunucuya yüklenmez.</p>
    <input type="file" aria-label="Araştırma JSON" id="deskLiterature" accept=".json,application/json">
    <output id="deskArticles"></output>
   </details>
   <details class="node"><summary>Görevler ve süreler</summary>
     <p>Son 80 adım. Bir sonuç dönmesi, dış işlemin gerçekleştiğini tek başına göstermez.</p>
     <div id="deskRoles"></div>
   </details>
   <details class="node"><summary>Hızlı erişim ve görünüm</summary>
    <div class="twins" id="deskPins"></div>
    <div id="deskOrder"></div>
    <label><input type="checkbox" data-pref="clock">Gündüz altın, gece mor</label>
    <label><input type="checkbox" data-pref="automatic">İşleme göre sahne rengi</label>
    <label><input type="checkbox" data-pref="eco">Düşük güç · daha az kare</label>
    <label><input type="checkbox" data-pref="audio">Ses odağı · görselleri gizle</label>
    <div class="twins"><button id="deskGallery">Sahne galerisi</button><button id="deskCinema">Sinema görünümü</button></div>
   </details>
   <details class="node"><summary>Yedeği yerelde denetle</summary>
    <p>Dosya bu cihazda açılır. Yapı ve kayıt sayısı kontrol edilir. Mevcut bilgiler değiştirilmez.</p>
    <input type="file" aria-label="Yedek JSON" id="deskBackup" accept=".json,application/json">
    <output id="deskCheck" role="status"></output>
   </details>
  </div>`;
  for(const b of pane.querySelectorAll('button'))b.type='button';
  $id('corePanel').after(pane);
  const ui=id=>$id('desk'+id);
  function eraseDraft(){ui('Phrase').value='';ui('PlanText').textContent=''}
  function showTrack(){
    const btn=ui('CancelOne'),out=ui('Current');
    if(core.restricted()||document.hidden||!ui('Track').open||!pane.open){
      eraseDraft();btn.disabled=true;out.textContent='';return;
    }
    const d=W.jarvisYurut?.durum?.();
    btn.disabled=!d?.active;
    const text=d?.text||'Komut takibi kullanılamıyor.';
    if(out.textContent!==text)out.textContent=text;
  }
  function preview(){
    if(core.restricted()||document.hidden)return eraseDraft();
    ui('PlanText').textContent=W.jarvisYurut?.onizle?.(ui('Phrase').value.trim())||'Önizleme kullanılamıyor.';
  }
  ui('Phrase').addEventListener('keydown',e=>{
    e.stopPropagation();
    if(e.key==='Enter'&&!e.isComposing){e.preventDefault();preview()}
    if(e.key==='Escape')eraseDraft();
  });
  ui('Phrase').addEventListener('input',()=>{ui('PlanText').textContent=''});
  ui('Preview').onclick=preview;
  ui('Erase').onclick=eraseDraft;
  ui('CancelOne').onclick=()=>{
    if(core.restricted()||document.hidden)return;
    ui('PlanText').textContent=W.jarvisYurut?.kumanda?.('bekleyen komutu iptal et')||'';
    showTrack();
  };
  ui('Track').addEventListener('toggle',showTrack);
  document.addEventListener('visibilitychange',showTrack);
  const tabs=document.querySelector('.tabs');
  tabs?.addEventListener('click',event=>{
    const tab=event.target.closest('button[data-p]');
    if(!tab)return;
    const x=tab.offsetLeft-(tabs.clientWidth-tab.offsetWidth)/2;
    tabs.scrollLeft=Math.max(0,x);
  });
  const show=t=>ui('Output').textContent=core.restricted()?'Kilitli':document.hidden?'':t;
  const launch=(steps,recovery=false)=>execute(steps,show,recovery).catch(e=>{if(e.name!=='AbortError')show('Liste doğrulanamadı.')});
  let proposal=null,team=null,deviceRun=0;
  const endTeam=()=>{
    team?.abort();team=null;ui('Review').disabled=false;ui('End').disabled=true;
    ui('Views').textContent='';ui('Subject').value='';
  };
  function clearAdvice(){
    deviceRun++;proposal=null;ui('Advice').textContent='';ui('Apply').hidden=true;
  }
  for(const [key,field,def] of [['live.bosKapanma','Idle',120000],['live.gizliKapanma','Hidden',45000]]){
    const select=ui(field);
    select.value=String(store.get(key,def));
    if(!select.value)select.value=String(def);
    select.onchange=()=>{
      if(core.restricted()||!store.set(key,Number(select.value)))select.value=String(store.get(key,def));
    };
  }
  ui('Duration').onclick=()=>downloadDuration(false);
  ui('Previous').onclick=()=>downloadDuration(true);
  function downloadDuration(previous){
    if(core.restricted()||!visible()||document.hidden||W.jarvisOmega?.stopped?.())return;
    const data=previous?duration.completed():duration.evidence(performance.now(),date());
    if(!data){ui('Observation').textContent='Bu sekmede bitmiş 24 saatlik ayrı bir ölçüm yok.';return}
    if(!data.current){ui('Observation').textContent='Güncel ölçüm yok. Bir sonraki örneği bekle.';return}
    const file=new Blob([JSON.stringify({version:APP_V,...data})],{type:'application/json'});
    const url=URL.createObjectURL(file),a=document.createElement('a');
    a.href=url;a.download=(previous?'Saturn-Sure-Onceki-':'Saturn-Sure-')+APP_V+'-'+date()+'.json';
    a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
    ui('Observation').textContent=(previous?'Önceki dönem · ':'Güncel dönem · ')+data.seconds+' sn · '+data.rows.length+' kayıt · '+'görünür sekme · 24 saat '+(data.reached24h?'ölçüldü':'bekliyor')+' · 72 saat '+(data.reached72h?'ölçüldü':'henüz doğrulanmadı');
  };
  let pollId=0;
  ui('Observer').onclick=async()=>{
    if(core.restricted()||!visible())return;
    const token=++pollId, out=ui('Observation');
    if(typeof pcLocal==='undefined'||!pcLocal){out.textContent='Önce bu bilgisayardaki Windows yardımcısını bağla.';return}
    out.textContent='Son ölçüm alınıyor…';
    try{
      const r=await pcLocalCall('yerel_gozlem',[],false);
      if(token!==pollId||core.restricted()||!visible())return;
      const d=r.data;
      if(!r.ok||!d||![d.seconds,d.samples,d.gaps,d.review?.models].every(n=>Number.isSafeInteger(n)&&n>=0))throw Error();
      out.textContent=['Yardımcı '+d.version+' · '+(d.fresh===true?'ölçüm güncel':'ölçüm yok veya eski'),
        Math.floor(d.seconds/3600)+' sa '+Math.floor(d.seconds/60)%60+' dk · '+d.samples+' örnek · '+d.gaps+' kesinti',
        'Süre yalnız bu yardımcı oturumunu kapsar. Telefonu ve kesintisiz ses kalitesini ölçmez.',
        d.enabled?'Yerel sayaç kontrolü · '+d.review.state+' · '+d.review.models+' model':'Yerel model incelemesi kapalı.'].join('\n');
    }catch{if(token===pollId&&visible()&&!core.restricted())out.textContent='Ölçüm alınamadı. Yardımcı 9.8.4 veya üstü gerekli.'}
  };
  ui('Suggest').onclick=()=>{
    clearAdvice();if(core.restricted())return;
    proposal=suggest();
    ui('Advice').textContent=proposal?proposal.why+'\n'+proposal.steps.map(s=>name(s.id)).join(' → '):'Öneri için yeterli yerel geçmiş yok. Cihaz ve ses listesiyle başlayabilirsin.';
    ui('Apply').hidden=!proposal;
  };
  ui('Apply').onclick=()=>{
    if(core.restricted()||active||!proposal)return;
    if(JSON.stringify(suggest())!==JSON.stringify(proposal)){ui('Suggest').click();return}
    const steps=proposal.steps;clearAdvice();launch(steps);
  };
  ui('Device').onclick=async()=>{
    clearAdvice();const token=deviceRun;
    let text;
    try{text=await deviceReport()}catch{text='Cihaz bilgisi okunamadı.'}
    if(token===deviceRun&&!core.restricted()&&!document.hidden)ui('Advice').textContent=text;
  };
  ui('Review').onclick=async()=>{
    if(team||core.restricted()||document.hidden)return;
    const c=team=new AbortController();
    ui('Review').disabled=true;ui('End').disabled=false;ui('Views').textContent='İnceleniyor…';
    let text;
    try{text=(await core.reviewTeam(ui('Subject').value,c.signal)).text}
    catch(err){text=err.name==='AbortError'?'Durduruldu.':'Kişisel bilgi içermeyen kısa bir konu yaz.'}
    if(team!==c)return;
    endTeam();if(!core.restricted()&&!document.hidden)ui('Views').textContent=text;
  };
  ui('End').onclick=endTeam;
  ui('Start').onclick=()=>launch(preset(ui('Plan').value));
  ui('Stop').onclick=()=>{cancel();show('İptal edildi.')};
  ui('Resume').onclick=()=>launch(pending());
  ui('Ready').onclick=async()=>{
    if(core.restricted())return;
    const seq=++generation;
    try{const status=await W.jarvisEylem.actionTest();if(seq===generation)show(status)}
    catch{if(seq===generation)show('İzin bilgisi okunamadı.')}
  };
  ui('Backup').onchange=async e=>{
    if(core.restricted())return;
    const file=e.target.files?.[0];if(!file)return;
    let text='Yedek okunamadı.';
    try{
      if(file.size>16*1024*1024){text='Yedek dosyası 16 MiB sınırını aşıyor.';throw Error('boyut')}
      const n=validateBackup(JSON.parse(await file.text()));
      text=n+' kayıt, yapı uygun. Geri yükleme yapılmadı.';
    }catch{}
    e.target.value='';ui('Check').textContent=core.restricted()?'':text;
  };
  function renderAliases(){
    const list=ui('Aliases');list.replaceChildren();
    if(core.restricted()||!memoryEnabled())return;
    for(const {key,pack} of aliases()){
      const row=document.createElement('div');row.className='unit';
      const label=document.createElement('span');label.textContent='Kontrolüm '+key+' → '+pack;
      const b=document.createElement('button');b.type='button';b.textContent='Kaldır';
      b.onclick=()=>{try{forget(key);renderAliases();ui('AliasState').textContent=''}catch{ui('AliasState').textContent='Kaldırılamadı.'}};
      row.append(label,b);list.append(row);
    }
  }
  ui('Learn').onclick=()=>{
    if(core.restricted())return;
    try{const key=learn(ui('Key').value,ui('Plan').value);ui('Key').value='';ui('AliasState').textContent='Kontrolüm '+key;renderAliases()}
    catch(e){ui('AliasState').textContent=e.message}
  };
  ui('Recent').onclick=()=>ui('History').textContent=timeline();
  ui('Day').onclick=()=>ui('Report').textContent=daily();
  ui('Literature').onchange=async e=>{
    const f=e.target.files?.[0];e.target.value='';ui('Articles').textContent='';
    if(core.restricted()||!f)return;
    try{
      if(f.size>120000)throw Error('Boyut');
      ui('Articles').textContent=literature(JSON.parse(await f.text()))
    }catch{ui('Articles').textContent=core.restricted()?'':'Dosya eski, eksik veya biçim uygun değil.'}
  };
  $id('coreMemory')?.addEventListener('change',()=>{ui('AliasState').textContent='';ui('History').textContent='';renderAliases()});
  pane.addEventListener('toggle',renderAliases);
  let transfer=null,reading=0;
  function hideTransfer(){
    reading++;transfer=null;ui('SetView').hidden=true;ui('Transfer').textContent='';
  }
  ui('Export').onclick=()=>{
    hideTransfer();
    try{
      const a=document.createElement('a');
      const url=URL.createObjectURL(new Blob([JSON.stringify(portable())],{type:'application/json'}));
      a.href=url;a.download='Saturn-Gorunum.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),15000);
    }catch{ui('Transfer').textContent='Aktarım için yerel hafıza ve dosya indirme açık olmalı.'}
  };
  ui('Import').onchange=async e=>{
    const f=e.target.files?.[0];e.target.value='';hideTransfer();
    if(!f||core.restricted())return;
    const id=reading;
    try{
      if(f.size>2048)throw Error();
      const view=decode(JSON.parse(await f.text()));
      if(id!==reading||document.hidden)return;
      transfer=view;
      const labels=['Saat rengi','Uyarlanan renk','Düşük güç','Ses odağı'];
      ui('Transfer').textContent=view.pins.join(' → ')+'\n'+flags.map((k,i)=>labels[i]+': '+(view[k]?'açık':'kapalı')).join(' · ');
      ui('SetView').hidden=false;
    }catch{if(id===reading)ui('Transfer').textContent='Dosya uygun değil veya yerel hafıza kapalı.'}
  };
  ui('SetView').onclick=()=>{
    if(core.restricted()||!memoryEnabled()||!transfer)return;
    const next={...settings,...transfer};
    if(store.set('desk.prefs',next)===false){ui('Transfer').textContent='Kaydedilemedi.';return}
    settings=next;hideTransfer();order();visual();
    for(const cb of pane.querySelectorAll('[data-pref]'))cb.checked=opt(cb.dataset.pref,false);
    ui('Transfer').textContent='Görünüm uygulandı.';
  };
  const pins=()=>{const p=opt('pins',[]);return [...new Set([...(Array.isArray(p)?p:[]),...panels])].filter(x=>panels.includes(x))};
  function order(){
    ui('Pins').replaceChildren();ui('Order').replaceChildren();
    for(const [i,label] of pins().entries()){
      const b=document.createElement('button');b.type='button';b.textContent=label;
      b.draggable=true;
      b.ondragstart=e=>{captured=label;e.dataTransfer.setData('text/plain',label)};
      b.ondragover=e=>e.preventDefault();
      b.ondragend=()=>{captured=null};
      b.ondrop=e=>{e.preventDefault();if(!captured)return;const p=pins().filter(n=>n!==captured);p.splice(i,0,captured);captured=null;save('pins',p);order()};
      b.onclick=()=>{
        if(core.restricted())return;
        const target=[...document.querySelectorAll('.tabs [data-p]')].find(el=>normalize(el.textContent.replace(/\d+\s*$/,''))===normalize(label));
        if(target)openDrawer(target.dataset.p);else show(label+' paneli yüklenemedi.');
      };
      ui('Pins').append(b);
    }
    const move=document.createElement('button');move.type='button';move.textContent='İlk kısayolu sona taşı';
    move.onclick=()=>{const p=pins();p.push(p.shift());save('pins',p);order()};ui('Order').append(move);
  }
  order();
  function visual(){
    document.body.classList.toggle('sat-audio',opt('audio',false));
    W.jarvisArka?.refresh?.();
  }
  for(const cb of pane.querySelectorAll('[data-pref]')){
    cb.checked=opt(cb.dataset.pref,false);
    cb.onchange=()=>{
      save(cb.dataset.pref,cb.checked);
      cb.checked=opt(cb.dataset.pref,false);
      if(cb.dataset.pref==='autoLocal')resetAdaptive();
      if(cb.dataset.pref==='recover'&&!cb.checked&&pending())remember(pending());
      if(cb.dataset.pref==='adaptive'){
        cb.checked=opt('adaptive',false);
        if(cb.checked&&visible())adapt();else scheduleAdvice();
      }
      visual();
    };
  }
  W.addEventListener('storage',e=>{
    if(e.key!==null&&e.key!=='jarvisapp.desk.prefs')return;
    settings=store.get('desk.prefs',{})||{};
    for(const cb of pane.querySelectorAll('[data-pref]'))cb.checked=opt(cb.dataset.pref,false);
    order();visual()
  });
  visual();
  ui('Gallery').onclick=()=>W.jarvisArka.galeri().catch(()=>show('Sahne görüntülenemedi.'));
  ui('Cinema').onclick=()=>{if(!core.restricted()){$id('drawerClose')?.click();$id('fullBtn')?.click()}};
  const canvas=ui('Graph'),g=canvas.getContext('2d');
  function draw(){
    if(!g)return;
    g.clearRect(0,0,660,210);
    if(core.restricted())return;
    const recent=historyRows().slice(-7);
    const quiet=style().still||matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hue=active?'#fbc57a':'#85e6dc',t=quiet?0:performance.now()/2900;
    const sample=spectrum();
    g.font='20px system-ui';g.textAlign='left';
    g.fillStyle='#abc8dd';g.fillText('Son adımlar',245,44);
    for(let i=0;i<7;i++){
      const x=254+i*57,r=recent[i];
      g.beginPath();g.arc(x,79,10,0,Math.PI*2);g.fillStyle=!r?'#33516a':r.state==='sonuç alındı'?'#66ecd0':r.state==='çalışıyor'?'#ffd37b':'#fd937d';g.fill();
      if(i!==6){g.strokeStyle='#42617a';g.beginPath();g.moveTo(x+15,79);g.lineTo(x+43,79);g.stroke()}
    }
    g.fillStyle='#abc8dd';g.fillText(stamp>performance.now()-300?'Mikrofon · 180 Hz – 2,6 kHz':'Aktif ses örneği yok',245,141);
    for(let i=0;i<4;i++){g.fillStyle='#264359';g.fillRect(245+i*97,163,88,9);g.fillStyle=hue;g.fillRect(245+i*97,163,88*sample[i],9)}
    g.save();g.translate(102,103);g.rotate(-.32);
    const sphere=g.createRadialGradient(-25,-21,4,0,0,58);
    sphere.addColorStop(0,'#fff4bd');sphere.addColorStop(.44,'#da9863');sphere.addColorStop(1,'#3e2343');
    const orbit=front=>{for(let i=0;i<8;i++){
      g.beginPath();g.ellipse(0,0,70+4*i,16+1.2*i,0,front?0:Math.PI,front?Math.PI:Math.PI*2);
      g.strokeStyle=i===5?'#125372':hue;g.globalAlpha=.37+.3*Math.sin(i+t);g.lineWidth=2;g.stroke()
    }g.globalAlpha=1};
    orbit(false);g.fillStyle=sphere;g.beginPath();g.arc(0,0,52,0,Math.PI*2);g.fill();orbit(true);
    recent.forEach((r,i)=>{g.fillStyle=r.state==='sonuç alındı'?hue:'#ffad92';g.beginPath();g.arc(92*Math.cos(i+t),42*Math.sin(i+t),4,0,7);g.fill()});g.restore();
  }
  const visible=()=>pane.open&&!document.hidden&&!$id('p-system').hidden&&$id('drawer')?.classList.contains('open');
  let autoTask=null,reminder=0,autoKey='',lastAudit=0;
  const quiet=()=>!document.hidden&&!W.jarvisOmega?.stopped?.()&&
    (visible()||((typeof phase==='undefined'||phase==='idle')&&(typeof answering==='undefined'||!answering)));
  const maySuggest=()=>opt('adaptive',false)&&memoryEnabled()&&quiet()&&!core.restricted()&&!active&&!team&&
    !(Number(store.get('desk.snooze',0))>date());
  const allowed=()=>maySuggest()&&visible();
  const hint=document.createElement('button');
  hint.type='button';hint.hidden=true;hint.className='btn ghost';
  hint.style.cssText='min-height:44px;max-width:100%;font-size:13px;pointer-events:auto';
  hint.onclick=()=>{if(!maySuggest())return;route('çalışma masasını aç');scheduleAdvice()};
  $id('status')?.after(hint);
  function previewHint(){
    hint.hidden=true;
    if(!maySuggest()||$id('drawer')?.classList.contains('open'))return;
    const item=suggest();
    if(!item)return;
    hint.textContent=({pending:'Yarım kalan kontroller',sequence:'Sırada: '+name(item.steps[0].id),audit:'Tekrarlayan hata',offline:'Çevrimdışı kontroller',routine:'Bu saat için öneri'})[item.kind]+' ›';
    hint.hidden=false;
  }
  function resetAdaptive(){
    clearTimeout(reminder);reminder=0;hint.hidden=true;
    autoTask?.abort();autoTask=null;autoKey='';
    ui('Auto').textContent='';ui('Later').hidden=ui('Use').hidden=true;
  }
  let lastSequence='';
  async function adapt(){
    clearTimeout(reminder);reminder=0;
    if(!allowed()){resetAdaptive();return}
    const offer=suggest();
    if(!offer){resetAdaptive();return}
    const windows=(W.jarvisMedya?.W||[]).filter(x=>!x.closed&&!x.el?.classList?.contains('min'));
    const screen=windows.length?' · '+windows.length+' açık pencere':'';
    const key=JSON.stringify(offer)+screen;
    if(autoKey===key||autoTask)return;
    autoKey=key;
    ui('Auto').textContent=offer.why+screen+'\n'+offer.steps.map(x=>name(x.id)).join(' → ');
    ui('Later').hidden=ui('Use').hidden=false;
    const seq=offer.kind==='sequence'&&opt('autoLocal',false)&&offer.steps.length===1&&['health','browser'].includes(offer.steps[0].id);
    const ids=seq?[offer.steps[0].id]:['health','browser'];
    if(seq){
      const prev=historyRows().filter(r=>!r.auto&&r.state!=='çalışıyor').at(-1);
      if(!prev||prev.state!=='sonuç alındı')return;
      const marker=prev.t+'-'+prev.id+'-'+ids[0];
      if(marker===lastSequence||store.get('desk.lastSequence','')===marker)return;
      if(store.set('desk.lastSequence',marker)===false)return;
      lastSequence=marker;
    }else{
      if(offer.kind!=='audit'||date()-lastAudit<900000)return;
      lastAudit=date();
    }
    const controller=autoTask=new AbortController();
    const results=[];
    try{
      for(const id of ids){
        if(!allowed()||controller.signal.aborted)return;
        try{results.push(await core.run(id,{},controller.signal,true))}catch{}
      }
      if(allowed()&&!controller.signal.aborted)ui('Auto').textContent+='\n'+results.length+'/'+ids.length+' yerel kontrol tamamlandı.\n'+results.join('\n');
    }finally{if(autoTask===controller)autoTask=null}
  }
  function scheduleAdvice(){
    if(!maySuggest()){clearTimeout(reminder);reminder=0;resetAdaptive();return}
    if(!visible()&&autoKey)resetAdaptive();
    if(reminder)return;
    reminder=setTimeout(()=>{reminder=0;if(visible())adapt();else previewHint()},450);
  }
  ui('Later').onclick=()=>{store.set('desk.snooze',date()+3600000);resetAdaptive()};
  ui('Use').onclick=()=>{resetAdaptive();ui('Suggest').click()};
  const rows=new Map();
  for(const r of core.roles){
    const line=document.createElement('div');line.className='unit';
    const b=document.createElement('b'),s=document.createElement('span');
    b.textContent=r.label;line.append(b,s);rows.set(r.id,s);ui('Roles').append(line);
  }
  refresh=()=>{
    clearTimeout(timer);
    const locked=core.restricted();
    if(locked)duration.stop();
    if(locked||!visible()){eraseDraft();ui('Current').textContent='';ui('CancelOne').disabled=true}
    else if(ui('Track').open)showTrack();
    if(locked||!visible()){pollId++;ui('Observation').textContent='';ui('Prefs').textContent=''}
    if(!allowed()){if(autoKey)resetAdaptive()}
    else if(date()-tickAdvice>=30000){tickAdvice=date();scheduleAdvice()}
    if(locked){
      generation++;endTeam();clearAdvice();hideTransfer();
      ui('Articles').textContent='';ui('Report').textContent='';ui('Warn').textContent='';ui('History').textContent='';ui('Key').value='';ui('AliasState').textContent='';ui('Aliases').replaceChildren();
      show('');ui('Check').textContent='';ui('Progress').textContent='';ui('Timing').textContent='';ui('PC').textContent='';ui('Status').textContent='';
      rows.forEach(el=>el.textContent='');if(g)g.clearRect(0,0,660,210);return;
    }
    if(!visible())return;
    ui('Status').textContent=navigator.onLine?'Ağ sinyali var':'Çevrimdışı';
    ui('PC').textContent=typeof pcLocal!=='undefined'&&pcLocal?'Windows · son kontrolde bağlı':'Yerel bağlantı yok';
    ui('Timing').textContent=core.stats();
    ui('Prefs').textContent='Bu cihaz · '+APP_V+' · Öneriler '+(!opt('adaptive',false)?'kapalı':!memoryEnabled()?'için hafıza gerekli':'açık')+
      ' · Arşiv sınırı '+(opt('longMemory',false)?'2.000':'600')+' · Otomatik sıra '+(opt('autoLocal',false)&&opt('adaptive',false)&&memoryEnabled()?'açık':'kapalı');
    const warning=audit();if(ui('Warn').textContent!==warning)ui('Warn').textContent=warning;
    ui('Progress').textContent=active?(active.idx+1)+' / '+active.steps.length+' · '+name(active.steps[active.idx].id):pending()?'Yarım kalan kontroller var.':'Yeni bir liste seçebilirsin.';
    ui('Start').disabled=!!active;ui('Stop').disabled=!active&&!pending();ui('Resume').disabled=!!active||!pending();
    const logs=historyRows();
    for(const r of core.roles){
      const a=logs.filter(l=>l.id===r.id&&l.state!=='çalışıyor');
      const last=a.at(-1);
      rows.get(r.id).textContent=r.scope+' · '+(last?a.filter(l=>l.state==='sonuç alındı').length+'/'+a.length+' · '+last.state+' · '+last.ms+' ms':'ölçülmedi');
    }
    draw();
    timer=setTimeout(refresh,style().eco||style().still?1600:320);
  };
  pane.addEventListener('toggle',()=>{refresh();recheck()});
  const observer=new MutationObserver(()=>{if(core.restricted()&&active)cancel();refresh();recheck();scheduleAdvice()});
  for(const id of ['drawer','p-system','lock'])if($id(id))observer.observe($id(id),{attributes:true,attributeFilter:['class','hidden']});
  core.onStep(()=>{if(visible())refresh();if(!autoTask)scheduleAdvice()});
  pane.addEventListener('toggle',scheduleAdvice);
  pane.addEventListener('change',scheduleAdvice);
  W.addEventListener('online',scheduleAdvice);
  W.addEventListener('offline',scheduleAdvice);
  document.addEventListener('visibilitychange',scheduleAdvice);
  W.addEventListener('pagehide',resetAdaptive);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){pollId++;ui('Observation').textContent=''}else refresh()});
  W.addEventListener('storage',e=>{if(!e.key||/^jarvisapp\.(?:desk\.|core\.|omega\.estop)/.test(e.key))scheduleAdvice()});
  $id('coreMemory')?.addEventListener('change',scheduleAdvice);
  $id('estop')?.addEventListener('click',()=>{clearTimeout(reminder);resetAdaptive()});
  let tickAdvice=0;
  if($id('phase'))new MutationObserver(scheduleAdvice).observe($id('phase'),{childList:true,characterData:true,subtree:true});
  W.addEventListener('saturn-stop',()=>{clearTimeout(reminder);resetAdaptive()});
  setInterval(()=>{if(!document.hidden&&!visible()&&(opt('adaptive',false)||!hint.hidden))previewHint()},30000);
  scheduleAdvice();
  $id('coreMemory')?.addEventListener('change',()=>{if(!memoryEnabled()){clearAdvice();hideTransfer();cancel()}});
  W.addEventListener('online',()=>{refresh();recheck()});W.addEventListener('offline',refresh);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){endTeam();clearAdvice();hideTransfer();cancel(true);for(const id of ['Output','History','Report','Articles','Check'])ui(id).textContent=''}
    refresh();recheck()
  });
  W.addEventListener('pagehide',()=>{endTeam();clearAdvice();if(active)cancel(true);clearTimeout(timer)});
  W.addEventListener('pageshow',()=>{refresh();recheck()});
  $id('estop')?.addEventListener('click',()=>{endTeam();clearAdvice();cancel();show('Durduruldu.')});
})();

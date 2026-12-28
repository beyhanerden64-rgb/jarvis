'use strict';
// 57.2 · Salt okuma planları. Ses, klavye ve panel aynı izin ve sonuç yolunu kullanır.
(() => {
  const W=window, core=W.SaturnCore, $id=id=>document.getElementById(id);
  if(!core)return;
  const normalize=t=>fold(String(t||'')).replace(/['’]/g,' ').replace(/[.,!?:;]+/g,' ').replace(/\s+/g,' ').trim()
    .replace(/^(?:hey )?(?:saturn|ayse|jarvis) /,'').replace(/^(?:bana |lutfen )+/,'').replace(/ lutfen$/,'');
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
  function plan(text){
    if(typeof text!=='string'||text.length>220||/[\n\r]/.test(text))return null;
    const f=normalize(text);
    if(Object.hasOwn(packs,f))return preset(f);
    if(core.denied(text))return null;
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
  let active=null, timer=0, refresh=()=>{}, view=()=>{}, captured=null;
  const pending=()=>{const m=store.get(pendingKey,null);return m&&m.at<=date()&&m.at>date()-1800000&&valid(m.steps)?m.steps:null};
  function cancel(keep=false){
    if(active)active.controller.abort();
    active=null;if(!keep)store.set(pendingKey,null);
    refresh();
  }
  function remember(steps){store.set(pendingKey,steps.length?{at:date(),steps}:null)}
  async function execute(steps,write){
    if(!valid(steps)||core.restricted())throw Error('Plan izni veya girdisi uygun değil');
    steps=steps.map(s=>({...s}));
    const signature=JSON.stringify(steps);
    if(active?.signature===signature)return active.task;
    cancel();
    const op=active={signature,controller:new AbortController(),steps,idx:0},signal=op.controller.signal;
    const lines=[],retry=[];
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
            lines.push('○ '+name(id)+' · '+msg);retry.push(steps[i]);
          }
          check();remember([...retry,...steps.slice(i+1)]);
        }
        check();
        const out=(steps.length-retry.length)+'/'+steps.length+' adım sonuç verdi · '+Math.round(performance.now()-begin)+' ms\n'+lines.join('\n\n');
        write(out);return out;
      }finally{if(active===op)active=null;refresh()}
    };
    op.task=action();return op.task;
  }
  function route(t){
    if(core.restricted()||typeof t!=='string'||t.length>220)return null;
    const f=normalize(t);
    if(f==='calisma masasini ac'){openDrawer('system');$id('deskPane').open=true;$id('deskPane').scrollIntoView({block:'nearest'});return 'Çalışma masası açıldı.'}
    if(f==='kontrol listesini iptal et'){cancel();return 'Kontrol listesi iptal edildi.'}
    const resume=f==='yarim kalan kontrolleri surdur';
    const steps=resume?pending():plan(t);
    if(!steps)return resume?'Son yarım saatte bekleyen kontrol yok.':null;
    const turn=W.jarvisGec?.al?.();
    const emit=value=>{
      if(core.restricted()||(turn&&turn.ep!==W.jarvisGec?.ep?.()))return;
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
  const opt=(k,d)=>prefs()[k]??d;
  const save=(k,v)=>{settings={...settings,[k]:v};store.set('desk.prefs',settings)};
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
  W.SaturnDesk=Object.freeze({route,plan,execute,cancel,pending,style,meter,spectrum,validateBackup,applyBackup});
  if(!$id('p-system'))return;
  const pane=document.createElement('details');
  pane.id='deskPane';
  pane.innerHTML=`
  <style>
  #deskPane{font-size:14px;line-height:1.45;margin:12px 0;color:#e7f4ff;border:1px solid #38536b;border-radius:18px;background:#091622;overflow:hidden;color-scheme:dark;max-width:100%}
  #deskPane summary{cursor:pointer;list-style:revert;padding:14px;font-weight:650;color:#a5efe5;letter-spacing:.02em}
  #deskPane .deck{display:grid;gap:10px;padding:0 12px 14px;grid-template-columns:minmax(0,1fr)}
  #deskPane :is(button,select,input){font:inherit;min-width:0;max-width:100%;min-height:42px;border-radius:10px;background:#142b3d;border:1px solid #33506a;color:inherit;padding:9px;cursor:pointer}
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
  #deskPane [hidden]{display:none}
  @media(min-width:790px){#deskPane[open]{resize:vertical;overflow:auto;min-height:240px;max-height:76vh}}
  @media(max-width:480px){#deskPane .twins button{min-height:46px}#deskPane .deck{padding-inline:9px}}
  body.sat-audio #orb,body.sat-audio #arkaCv,body.sat-audio .left,body.sat-audio .right{visibility:hidden!important}
  </style>
  <summary>Çalışma masası · 57.2</summary>
  <div class="deck">
   <div class="hero"><div class="chip">SATURN　/　CANLI DURUM</div>
    <div class="unit"><b id="deskStatus"></b><span id="deskPC"></span></div>
    <canvas id="deskGraph" width="660" height="210" aria-label="Son adımlar ve mikrofonun dört frekans aralığı"></canvas>
    <output id="deskProgress" aria-live="polite"></output>
    <div id="deskTiming" class="chip"></div>
   </div>
   <label for="deskPlan">Kontrol listesi</label>
   <select id="deskPlan"><option value="cihaz hazirlik raporu">Cihaz ve ses</option><option value="sabah kontrol listesi">Sabah · plan, hava, haber, döviz</option><option value="yerel hata ozeti">Hatalar ve izinler</option><option value="piyasa veri kontrolu">Piyasa ve veri güncelliği</option></select>
   <div class="twins"><button class="solid" id="deskStart">Çalıştır</button><button id="deskStop">İptal et</button><button id="deskResume">Kalanı sürdür</button><button id="deskReady">15 ön koşulu gör</button></div>
   <output id="deskOutput" aria-live="polite"></output>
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
  const show=t=>ui('Output').textContent=core.restricted()?'Kilitli':t;
  const launch=steps=>execute(steps,show).catch(e=>{if(e.name!=='AbortError')show('Liste doğrulanamadı.')});
  ui('Start').onclick=()=>launch(preset(ui('Plan').value));
  ui('Stop').onclick=()=>{cancel();show('İptal edildi.')};
  ui('Resume').onclick=()=>launch(pending());
  ui('Ready').onclick=async()=>{
    if(core.restricted())return;
    try{show(await W.jarvisEylem.actionTest())}catch{show('İzin bilgisi okunamadı.')}
  };
  ui('Backup').onchange=async e=>{
    if(core.restricted())return;
    const file=e.target.files?.[0];if(!file)return;
    let text='Yedek okunamadı.';
    try{
      if(file.size>16*1024*1024)throw Error('boyut');
      const n=validateBackup(JSON.parse(await file.text()));
      text=n+' kayıt, yapı uygun. Geri yükleme yapılmadı.';
    }catch{}
    e.target.value='';ui('Check').textContent=core.restricted()?'':text;
  };
  const panels=['Görev','Hafıza','Proje','Araştırma','Bağlantı','İşlem'];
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
        const target=[...document.querySelectorAll('.tabs [data-p]')].find(el=>normalize(el.textContent)===normalize(label));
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
    cb.onchange=()=>{save(cb.dataset.pref,cb.checked);visual()};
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
    const recent=store.get('core.log',[]).slice(-7);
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
  const rows=new Map();
  for(const r of core.roles){
    const line=document.createElement('div');line.className='unit';
    const b=document.createElement('b'),s=document.createElement('span');
    b.textContent=r.label;line.append(b,s);rows.set(r.id,s);ui('Roles').append(line);
  }
  refresh=()=>{
    clearTimeout(timer);
    const locked=core.restricted();
    if(locked){
      show('');ui('Check').textContent='';ui('Progress').textContent='';ui('Timing').textContent='';ui('PC').textContent='';ui('Status').textContent='';
      rows.forEach(el=>el.textContent='');if(g)g.clearRect(0,0,660,210);return;
    }
    if(!visible())return;
    ui('Status').textContent=navigator.onLine?'Ağ sinyali var':'Çevrimdışı';
    ui('PC').textContent=typeof pcLocal!=='undefined'&&pcLocal?'Windows bağlı':'Yerel bağlantı yok';
    ui('Timing').textContent=core.stats();
    ui('Progress').textContent=active?(active.idx+1)+' / '+active.steps.length+' · '+name(active.steps[active.idx].id):pending()?'Yarım kalan kontroller var.':'Yeni bir liste seçebilirsin.';
    ui('Start').disabled=!!active;ui('Stop').disabled=!active&&!pending();ui('Resume').disabled=!!active||!pending();
    const logs=store.get('core.log',[]);
    for(const r of core.roles){
      const a=logs.filter(l=>l.id===r.id&&l.state!=='çalışıyor');
      const last=a.at(-1);
      rows.get(r.id).textContent=r.scope+' · '+(last?a.filter(l=>l.state==='sonuç alındı').length+'/'+a.length+' · '+last.state+' · '+last.ms+' ms':'ölçülmedi');
    }
    draw();
    timer=setTimeout(refresh,style().eco||style().still?1600:320);
  };
  pane.addEventListener('toggle',refresh);
  const observer=new MutationObserver(()=>{if(core.restricted()&&active)cancel();refresh()});
  for(const id of ['drawer','p-system','lock'])if($id(id))observer.observe($id(id),{attributes:true,attributeFilter:['class','hidden']});
  core.onStep(()=>{if(visible())refresh()});
  for(const event of ['online','offline','visibilitychange'])document.addEventListener(event,refresh);
  W.addEventListener('pagehide',()=>{if(active)cancel(true);clearTimeout(timer)});
  W.addEventListener('pageshow',refresh);
  $id('estop')?.addEventListener('click',()=>{cancel();show('Durduruldu.')});
})();

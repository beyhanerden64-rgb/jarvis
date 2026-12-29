'use strict';
/* SATÜRN 53 — ARKA PLAN YÖNETİCİSİ. “Hey Satürn, arka planını değiştir” → sıradaki sahne. 37 özgün 3B/gölgelendirici sahne (sahneler.js) + iki eski görünüm.
 * Mimari: yönetici (bu dosya, küçük) ↔ sahne tanımları (sahneler.js, ilk kullanımda yüklenir) ↔ tek WebGL tuvali. Seçim cihazda saklanır (set.bgMode = "sahne:<id>").
 * Pil: 30 kare/sn sınırı, ölçüme göre çözünürlük ayarı, sayfa gizliyken/tasarrufta durma, “hareketi azalt” açıksa tek kare. Ölçülen kare hızı durum() ile okunur. */
(() => {
  const KEY = 'jarvisapp.set.bgMode', oku = () => { try { return JSON.parse(localStorage.getItem(KEY) || '"ikili"') || 'ikili'; } catch { return 'ikili'; } }, yaz = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {} };
  const SAHNE = /^sahne:/, azalt = matchMedia('(prefers-reduced-motion: reduce)');
  const fold = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/[çğıöşüâîû]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' }[c])).replace(/['’]/g, '').replace(/[?!.,;:]+/g, ' ').replace(/\s+/g, ' ').trim();
  const ESKI = [{ id: 'ikili', ad: 'İkili Yıldız', soz: 'ikili yildiz|yildiz sistemi' }, { id: 'ultron', ad: 'Ultron Küresi', soz: 'ultron|ultron kuresi' }];
  let S = null, yuk = null, cv = null, gl = null, tampon = null, prog = null, U = {}, aktif = null, raf = 0, olcek = 0.75, son = 0, zaman = 12, kare = 0, kareT = 0, fps = 0, duzey = 0, imlec = [0, 0], im2 = [0, 0], hata = '', yavas = 0, parlak = 0.85;
  try { parlak = Math.min(1, Math.max(0.3, +JSON.parse(localStorage.getItem('jarvisapp.set.bgParlak') || '0.85') || 0.85)); } catch {}

  const paletler = ['Özgün', 'Kızıl', 'Altın', 'Limon', 'Zümrüt', 'Turkuaz', 'Mavi', 'Mor', 'Pembe','Platin','Neon'];
  const renkler = ['linear-gradient(115deg,#4ceaf7,#9850fe,#ff8970)', '#ff6759','#ffc14b','#b8ec46','#21e69d','#3ae7f1','#4888ff','#a473ff','#ff65bd','#c6dbf7','linear-gradient(115deg,#16ffe8,#ff25b0)'];
  let palet=0, hiz=1, yenile=true;
  const hizlar = [0, .5, 1, 1.5];
  try {
    const a=JSON.parse(localStorage.getItem('jarvisapp.set.sahneStil') || '{}');
    if(Number.isInteger(a.palet) && paletler[a.palet]) palet=a.palet;
    if(hizlar.includes(a.hiz)) hiz=a.hiz;
  } catch {}
  function stil(p,h) {
    if(!Number.isInteger(p)||!paletler[p]||!hizlar.includes(h))return;
    palet=p;hiz=h;yenile=true;
    try{localStorage.setItem('jarvisapp.set.sahneStil', JSON.stringify({palet,hiz}));}catch{}
  }
  addEventListener('resize',()=>{yenile=true;},{passive:true});
  azalt.addEventListener?.('change',()=>{yenile=true;});
  function yukle() { if (window.jarvisSahneler) return Promise.resolve(S = window.jarvisSahneler); return yuk ||= new Promise((ok, no) => { const s = document.createElement('script'), v = (document.querySelector('script[src*="arkaplan.js"]')?.src.split('?')[1]) || ''; s.src = 'sahneler.js' + (v ? '?' + v : ''); s.onload = () => (S = window.jarvisSahneler) ? ok(S) : no(Error('sahne dosyası boş')); s.onerror = () => { yuk = null; no(Error('sahne dosyası yüklenemedi (bağlantı)')); }; document.head.append(s); }); }
  function derle(g, sah) { const mk = (t, x) => { const h = g.createShader(t); g.shaderSource(h, x); g.compileShader(h); return h; }; const v = mk(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'), f = mk(g.FRAGMENT_SHADER, S.kaynak(sah)), P = g.createProgram(); g.attachShader(P, v); g.attachShader(P, f); g.bindAttribLocation(P, 0, 'a'); g.linkProgram(P); const ok = g.getProgramParameter(P, g.LINK_STATUS), log = ok ? '' : (g.getShaderInfoLog(f) || g.getProgramInfoLog(P) || 'bağlanamadı'); g.deleteShader(v); g.deleteShader(f); if (!ok) { g.deleteProgram(P); throw Error(`“${sah.ad}” bu ekran kartında çizilemedi${log ? ' (' + String(log).slice(0, 80) + ')' : ''}`); } return P; }
  function hazirla(g) { const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); return b; }
  const yerler = (g, P) => Object.fromEntries(['R', 'M', 'T', 'S', 'K', 'PICK','BANDS'].map(n => [n, g.getUniformLocation(P, n)]));
  function ciz(g, u, w, h, t, s, m, k, renk=0, bands=[0,0,0,0]) { g.viewport(0, 0, w, h); g.uniform2f(u.R, w, h); g.uniform2f(u.M, m[0], m[1]); g.uniform1f(u.T, t); g.uniform1f(u.S, s); g.uniform1f(u.K, k); g.uniform1f(u.PICK, renk); if(u.BANDS)g.uniform4fv(u.BANDS,bands); g.drawArrays(g.TRIANGLES, 0, 3); }

  function tuval() {
    if (cv) return cv; cv = document.createElement('canvas'); cv.id = 'arkaCv'; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100%;z-index:0;pointer-events:none;opacity:0;transition:opacity .7s ease';
    gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' }); if (!gl) { cv = null; throw Error('Bu cihazda WebGL yok; canlı arka plan çizilemez.'); }
    const orb = document.getElementById('orb'); (orb?.parentNode || document.body).insertBefore(cv, orb ? orb.nextSibling : document.body.firstChild); tampon = hazirla(gl);
    cv.addEventListener('webglcontextlost',e=>{
      e.preventDefault();prog=null;
      if(!raf)return;
      cv.style.opacity='0';document.body.classList.remove('arkaSahne');
      hata='Grafik bağlantısı bekleniyor';describe();
    });
    cv.addEventListener('webglcontextrestored',()=>{
      try{
        tampon=hazirla(gl);
        if(!raf||!aktif||aktif.id!==simdiki())return;
        kur(aktif);yenile=true;kareT=0;hata='';
        document.body.classList.add('arkaSahne');cv.style.opacity='1';describe();
        tick();
      }catch(e){hata=e.message;durdur();yaz('ikili');describe()}
    });
    return cv;
  }
  function boy() { if (!cv) return; const d = Math.min(devicePixelRatio || 1, 1.5) * olcek, k = Math.min(1, 1500 / Math.max(innerWidth * d, innerHeight * d)); const w = Math.max(2, Math.round(innerWidth * d * k)), h = Math.max(2, Math.round(innerHeight * d * k)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } }
  function kur(sah) { const P = derle(gl, sah); if (prog) gl.deleteProgram(prog); prog = P; gl.useProgram(P); U = yerler(gl, P);
    if(sah.matrix&&!aktif?.matrix){
      const mem=read(profile,null);
      olcek=mem&&[.5,.75,1].includes(mem.v)&&Date.now()-mem.ts<86400000&&Date.now()>=mem.ts&&!window.SaturnCore?.privateOff()&&!window.SaturnCore?.restricted()?mem.v:.75;
    }else if(!sah.matrix&&aktif?.matrix)olcek=.75;
    aktif = sah; }

  function dongu(now) {
    raf = requestAnimationFrame(dongu);
    if (!SAHNE.test(oku())) { durdur(); return; } /* başka görünüm seçildi */
    if (document.hidden || (innerWidth <= 420 && document.querySelector("#drawer.open")) || !prog || gal || document.querySelector('.mw.max:not(.min)') || (innerWidth <= 760 && document.querySelector('.mw:not(.min)'))) { kareT = 0; return; }
    const ux=window.SaturnDesk?.style?.();
    const ara = window.jarvisEco || ux?.eco ? 100 : 32; const sabit=azalt.matches || hiz===0 || ux?.still;
    if(!yenile && (sabit || now-son<ara))return;
    yenile=false;
    const dt = Math.min(0.1, (now - son) / 1000); son = now;
    if(!sabit) zaman += dt*hiz;
    const ph = (typeof phase === 'string' ? phase : 'idle'), T = zaman, hedef = ph === 'speaking' ? 0.55 + 0.45 * Math.abs(Math.sin(T * 7.3) * Math.sin(T * 3.1)) : ph === 'thinking' ? 0.6 : ph === 'listening' ? 0.4 : 0;
    duzey += (hedef - duzey) * Math.min(1, dt * 5); im2[0] += (imlec[0] - im2[0]) * 0.06; im2[1] += (imlec[1] - im2[1]) * 0.06;
    boy(); ciz(gl, U, cv.width, cv.height, T, sabit ? 0 : Math.max(duzey,...(ux?.spectrum||[0])), sabit ? [0,0] : im2, parlak, ux?.palette||palet,sabit?undefined:ux?.spectrum); kare++;
    if(sabit){fps=0;kareT=0;return;}
    if (!kareT) { kareT = now; kareN = 0; } else if (++kareN && now - kareT > 3000) { fps = kareN / ((now - kareT) / 1000); kareT = now; kareN = 0; if(aktif?.matrix)adapt(now,ux);else if (!window.jarvisEco) { if (fps < 20 && olcek > 0.3) { olcek = Math.max(0.3, olcek * 0.75); } else if (fps > 28 && olcek < 0.75 && ++yavas > 6) { olcek = Math.min(0.75, olcek * 1.15); yavas = 0; } } } /* yavaş cihazda çözünürlük kendiliğinden düşer */
  }
  let kareN = 0;
  const profile='saturn.draw.v1';
  function adapt(now,ux){
    if(!aktif?.matrix||ux?.eco||window.jarvisEco||window.SaturnCore?.restricted()||window.SaturnCore?.privateOff()||!document.getElementById('gate')?.hidden)return;
    const q=Saturn573.quality(olcek,fps);
    if(q<olcek||q>olcek&&++yavas>5){
      olcek=q;yavas=0;put(profile,{v:q,ts:Date.now()});
    }else if(q===olcek)yavas=0;
  }
  function durdur() { cancelAnimationFrame(raf); raf = 0; if (cv) cv.style.opacity = '0'; document.body.classList.remove('arkaSahne'); }
  async function ac(id,owner=null) {
    await yukle(); const sah = S.liste.find(x => x.id === id); if (!sah) throw Error('Böyle bir arka plan yok.'); tuval(); boy(); cv.style.opacity = '0'; await new Promise(r => setTimeout(r, aktif && raf && !azalt.matches && hiz ? 260 : 0)); if(owner&&(!running()||owner!==cycle)){cv.style.opacity=raf?'1':'0';return;}try { kur(sah); } catch(e){cv.style.opacity=raf?'1':'0';throw e;} hata = ''; kare = 0; son = 0; yenile=true;kareT=0;fps=0; yaz('sahne:' + id); document.body.classList.add('arkaSahne'); cv.style.opacity = '1'; if (!raf) raf = requestAnimationFrame(dongu); describe();return sah;
  }
  const eski = id => { manual();yaz(id);describe(); if (raf) durdur(); try { window.jarvisUltron3d?.setMode?.(id === 'ultron' ? 'ultron' : 'ikili'); } catch {} return ESKI.find(x => x.id === id); };
  const simdiki = () => { const m = oku(); return SAHNE.test(m) ? m.slice(6) : m; };
  const hepsi = () => [...(S?.liste || []), ...ESKI];
  let sira = Promise.resolve();
  const gec = fn => (sira = sira.catch(() => {}).then(fn)); /* art arda “değiştir” denirse sırayla işlenir */
  async function degistir(yon = 1) { manual();return gec(async () => { await yukle(); const L = S.liste, i = L.findIndex(x => x.id === simdiki()); for (let n = 1; n <= L.length; n++) { const x = L[((i < 0 ? (yon > 0 ? -1 : 0) : i) + yon * n + L.length * 2) % L.length]; try { return await ac(x.id); } catch (e) { hata = e.message; if (/WebGL|yüklenemedi/.test(e.message)) throw e; } } throw Error(hata || 'Arka plan değiştirilemedi.'); }); }
  const rastgele = () => (manual(),gec(async () => { await yukle(); const L = S.liste.filter(x => x.id !== simdiki()); return ac(L[Math.floor(Math.random() * L.length)].id); }));
  const bul = q => hepsi().find(x => fold(x.ad) === q || x.soz.split('|').includes(q)) || hepsi().find(x => x.soz.split('|').some(w => q.includes(w) && w.length > 3));

  /* ---- galeri ---- */
  const kucuk = {}; let gal = null;
  const galKapat = () => { gal?.remove(); gal = null; };
  async function galeri() {
    await yukle(); galKapat(); const el0 = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
    if (!document.getElementById('arkaStil')) {
      const st=el0('style');st.id='arkaStil';
      st.textContent=`
      #arkaGal{position:fixed;inset:0;z-index:10001;background:radial-gradient(ellipse at 12% 0%,#11233ccc,transparent 55%),#050a13f5;color:#edfbff;overflow:auto;overscroll-behavior:contain;box-sizing:border-box;padding:0 max(12px,env(safe-area-inset-left)) max(26px,env(safe-area-inset-bottom));font:14px system-ui}
      #arkaGal *{box-sizing:border-box}
      #arkaGal .studio{display:flex;align-items:center;gap:8px;margin:auto;padding:max(12px,env(safe-area-inset-top)) 0 13px;position:sticky;top:0;background:#07101ef5;z-index:1}
      #arkaGal h2{margin:0;flex:1;font:650 clamp(15px,3vw,23px) system-ui;letter-spacing:-.02em}
      #arkaGal>div{max-width:1120px;margin:auto}
      #arkaGal .ag{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,186px),1fr));gap:13px;padding:4px}
      #arkaGal button,#arkaGal select{color:#edfbff;background:#101c2e;border:1px solid #ffffff29;border-radius:12px;cursor:pointer;padding:8px 13px;font:600 13px system-ui;min-height:44px;min-width:0}
      #arkaGal .ak{padding:0;display:flex;flex-direction:column;overflow:hidden;text-align:left;width:100%;transition:border-color .18s}
      #arkaGal .ak span{padding:10px 12px}
      #arkaGal .ak i{display:block;width:100%;aspect-ratio:1.7;background:#070f1e center/cover}
      #arkaGal .ak:hover{border-color:#76cff0}
      #arkaGal [aria-pressed=true],#arkaGal :focus-visible{outline:2px solid #7ce8ff;outline-offset:1px}
      #arkaGal .agTools{padding:13px 4px 17px;display:flex;gap:12px 22px;flex-wrap:wrap;align-items:center}
      #arkaGal label{display:flex;flex-direction:column;gap:5px;flex:1;min-width:100px;color:#b5c7e3;font-size:13px}
      #arkaGal .tints{display:flex;flex-wrap:wrap;gap:3px;flex:2 1 365px}
      #arkaGal .tints button{flex:1;padding:4px;background:transparent;border:0;min-width:27px}
      #arkaGal .tints i{display:block;width:100%;height:25px;border-radius:7px}
      #arkaGal .help{width:100%;color:#b5c7e3;font-size:13px}
      #arkaGal .help b{color:#80ecff}
      #arkaGal input{min-width:0;accent-color:#80ecff;width:100%;height:42px}
      @media(max-width:480px){#arkaGal .ag{grid-template-columns:1fr 1fr;gap:10px}#arkaGal button{padding:6px 8px}#arkaGal .ak span{padding:9px 7px}#arkaGal .agTools{gap:9px 14px}#arkaGal .ak{font-size:12px}}
      @media(prefers-reduced-motion:reduce){#arkaCv,#arkaGal .ak{transition:none!important}}`;
      document.head.append(st);
    }
    const panel=gal=el0('div'); panel.id='arkaGal';panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Arka planlar');
    const btn=(t,c='')=>{const b=el0('button',c,t);b.type='button';return b;};
    const hd=el0('div','studio'),r=btn('Rastgele'),x=btn('Kapat');
    hd.append(el0('h2','','Arka planlar · '+hepsi().length),r,x);
    const g=el0('div','ag'),tools=el0('div','agTools'),tints=el0('div','tints'),help=el0('div','help');
    help.setAttribute('aria-live','polite');tints.setAttribute('role','group');tints.setAttribute('aria-label','Sahne rengi');
    const hs=el0('select'),br=el0('input'),speed=el0('label','','Hareket'),bright=el0('label','','Parlaklık');
    for(const [i,h] of hizlar.entries()){const o=el0('option','',['Sabit','Yavaş','Normal','Hızlı'][i]);o.value=h;hs.append(o);}
    hs.value=String(hiz);hs.disabled=azalt.matches;
    br.type='range';br.min=30;br.max=100;br.value=Math.round(parlak*100);br.oninput=()=>parla(+br.value/100-parlak);
    speed.append(hs);bright.append(br);tools.append(tints,speed,bright,help);
    panel.append(hd,tools,g);document.body.append(panel);
    function isaret(){
      if(gal!==panel)return;
      const id=simdiki(),s=hepsi().find(x=>x.id===id);
      g.querySelectorAll('.ak').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===id)));
      [...tints.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===palet)));
      help.replaceChildren(el0('b','',s?.ad||'Sahne seç'),document.createTextNode('  ·  '+paletler[palet]+(azalt.matches?'  ·  Hareket azaltma açık':'')+(ESKI.includes(s)?'  ·  Ayarlar animasyonlu sahnelere uygulanır.':'')));
    }
    for(const [i,ad] of paletler.entries()){
      const b=btn(''),sw=el0('i');b.setAttribute('aria-label',ad);b.title=ad;sw.style.background=renkler[i];b.append(sw);
      b.onclick=()=>{stil(i,hiz);isaret();};tints.append(b);
    }
    hs.onchange=()=>{stil(palet,+hs.value);isaret();};
    const hataGoster=e=>{if(gal===panel)help.textContent=e.message;};
    x.onclick=galKapat;r.onclick=()=>rastgele().then(isaret).catch(hataGoster);
    const sirali=[...S.liste.slice(31),...S.liste.slice(17,31),...S.liste.slice(0,17),...ESKI];
    for (const s of sirali) {
      const b=btn('','ak');b.dataset.id=s.id;const i=el0('i');
      if(ESKI.includes(s))i.style.backgroundImage=s.id==='ultron'?'radial-gradient(circle,#c7e6ff,#2458c8 20%,#050a18 48%)':'radial-gradient(circle at 25% 55%,#dff0ff,#3f8cff 9%,transparent 27%),radial-gradient(circle at 72% 45%,#fff3d6,#ffab3d 12%,transparent 32%),linear-gradient(#070a16,#0b0d1c)';
      else if(kucuk[s.id])i.style.backgroundImage='url('+kucuk[s.id]+')';
      b.append(i,el0('span','',s.ad));b.onclick=()=>{manual();return gec(()=>ESKI.includes(s)?eski(s.id):ac(s.id)).then(()=>{if(gal===panel)galKapat();}).catch(hataGoster);};
      g.append(b);
    }
    isaret();x.focus();
    if(S.liste.every(s=>kucuk[s.id]))return;
    const c=document.createElement('canvas');c.width=320;c.height=188;
    const k=c.getContext('webgl',{preserveDrawingBuffer:true,antialias:false,depth:false});
    if(!k){help.textContent='WebGL kullanılamıyor. İkili Yıldız veya Ultron Küresi seçeneklerini kullanabilirsin.';return;}
    hazirla(k);
    try{
      for(const s of sirali){
        if(gal!==panel)break;
        if(ESKI.includes(s)||kucuk[s.id])continue;
        let program;
        try{
          program=derle(k,s);k.useProgram(program);ciz(k,yerler(k,program),320,188,20,.1,[0,0],1);
          kucuk[s.id]=c.toDataURL('image/jpeg',.87);
          panel.querySelector('[data-id="'+s.id+'"] i').style.backgroundImage='url('+kucuk[s.id]+')';
        }catch(e){hataGoster(e);}finally{if(program)k.deleteProgram(program);}
        await new Promise(res=>setTimeout(res,36));
      }
    } finally {k.getExtension('WEBGL_lose_context')?.loseContext();}
  }
  addEventListener('keydown', e => { if (e.key === 'Escape' && gal) galKapat(); });
  addEventListener('pointermove', e => { imlec = [(e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2]; }, { passive: true });

  // Zamanlayıcı, uyku sonrası yalnızca bulunduğu zaman dilimini uygular.
  const autoKey='jarvisapp.set.bgOto',cycleKey='saturn.matrix.v1';
  const read=(key,def)=>{try{return JSON.parse(localStorage.getItem(key)??'null')??def}catch{return def}};
  const put=(key,val)=>{try{localStorage.setItem(key,JSON.stringify(val))}catch{}};
  let oto=0,cycle=null,busy=false,refreshTimer=0;
  const allIds=['matrisyesil','matrismavi','matrisviole','matrisaltin','matrisbuz','matriskizil'];
  const choice=document.getElementById('matrixCycle'),notice=document.getElementById('matrixInfo');
  const running=()=>!document.hidden&&!gal&&!window.jarvisEco&&!azalt.matches&&hiz&&!window.SaturnDesk?.style?.().still&&!window.SaturnDesk?.style?.().eco&&!document.querySelector('video:not([hidden]).playing,.mw.max:not(.min),.bd2ov')&&simdiki()!=='ultron';
  const clock=()=>Date.now();
  function describe(){
    if(choice){
      choice.value=cycle?.type||'off';
      choice.options[1].textContent='Tüm sahneler · '+(cycle?.type==='all'?cycle.dk:10)+' dk';
    }
    if(notice)notice.textContent=(hepsi().find(x=>x.id===simdiki())?.ad||'Seçili sahne')+' · '+(cycle?(cycle.type==='matrix'?'Matrix':'Tüm sahneler')+' / '+cycle.dk+' dk':'Sabit seçim')+(hata?' · '+hata:'');
  }
  function restore(){
    const c=read(cycleKey,{}),dk=read(autoKey,null);
    cycle=null;
    if(dk===null){
      if(oku()==='ikili'&&read(KEY,null)===null)cycle={type:'matrix',dk:10,start:clock(),last:-1,base:0};
    }else if(Number.isInteger(dk)&&dk>0&&dk<=999){
      cycle={type:'all',dk,start:clock(),last:0,base:0};
      if(c?.dk===dk&&['all','matrix'].includes(c.type)&&Number.isSafeInteger(c.start)&&c.start>0&&Number.isSafeInteger(c.last)&&c.last>=-1&&Number.isInteger(c.base)&&c.base>=0&&c.base<100)cycle=c;
    }
    if(cycle&&dk===null){put(autoKey,cycle.dk);put(cycleKey,cycle)}
    describe();
  }
  function plan(){
    clearTimeout(oto);oto=0;
    if(!cycle||document.hidden)return;
    const next=cycle.start+(cycle.last+1)*cycle.dk*60000;
    oto=setTimeout(tick,Math.max(500,Math.min(next>clock()?next-clock():15000,cycle.dk*60000)));
  }
  async function tick(){
    const c=cycle;if(!c||busy||!running()){plan();return}
    const now=clock();
    if(c.start>now||c.last>Saturn573.slot(c.start,now,c.dk)){c.start=now;c.last=0;put(cycleKey,c)}
    const n=Saturn573.slot(c.start,now,c.dk);
    if(c.last===n){plan();return}
    busy=true;
    try{
      await gec(async()=>{
        await yukle();
        const ids=c.type==='matrix'?allIds:S.liste.map(x=>x.id);
        for(let i=0;i<ids.length;i++){
          if(cycle!==c||!running())return;
          const id=ids[(c.base+n+i)%ids.length];
          if(id===simdiki()&&raf&&n>0&&i===0&&c.last===n-1)continue;
          try{
            if(id!==simdiki()||!raf)await ac(id,c);
            if(cycle===c){c.last=n;put(cycleKey,c)}
            return;
          }catch(e){if(!gl||gl.isContextLost())throw e}
        }
        throw Error('Sahne çizilemedi.');
      });
    }catch(e){hata=e.message;if(cycle===c){c.last=n;put(cycleKey,c)}}
    finally{busy=false;describe();plan()}
  }
  function otoKur(dk,type='all'){
    clearTimeout(oto);oto=0;
    cycle=dk?{type,dk,start:clock(),last:type==='matrix'?-1:0,base:type==='matrix'?0:Math.max(0,S?.liste.findIndex(x=>x.id===simdiki())||0)}:null;
    put(autoKey,dk);put(cycleKey,cycle);describe();
    if(cycle)tick();
  }
  function manual(){if(cycle)otoKur(0)}
  if(choice)choice.onchange=()=>{
    if(choice.value!=='off'&&simdiki()==='ultron')eski('ikili');
    otoKur(choice.value==='off'?0:10,choice.value);
  };
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){yenile=true;tick()}else clearTimeout(oto)});
  addEventListener('pageshow',e=>{if(cycle&&e.persisted)tick()});
  addEventListener('storage',e=>{
    if(![autoKey,cycleKey,KEY].includes(e.key))return;
    clearTimeout(refreshTimer);refreshTimer=setTimeout(()=>{
      restore();plan();
      if(SAHNE.test(oku())&&aktif?.id!==simdiki())gec(()=>ac(simdiki())).catch(e=>{hata=e.message});
      else if(!SAHNE.test(oku()))durdur();
    },120);
  });
  azalt.addEventListener?.('change',()=>tick());
  const parla = d => { yenile=true; parlak = Math.min(1, Math.max(0.3, Math.round((parlak + d) * 100) / 100)); try { localStorage.setItem('jarvisapp.set.bgParlak', JSON.stringify(parlak)); } catch {} return parlak; };

  const sonra = (p, bas) => { p.then(x => bubble('ai', `🌌 Arka plan: ${x.ad}. Sıradaki için “arka planını değiştir”, hepsi için “arka planlar”.`)).catch(e => bubble('ai', '⚠ ' + e.message)); return bas; };
  const R = window.jarvisRota, A = 'arka ?plan(?:i|in|ini|inin|imi|larini|lari)?';
  R.ekle({ id: 'arka.degistir', grup: 'Arka plan', ornek: ['arka planını değiştir', 'başka arka plan aç'], kalip: [new RegExp(`^(?:su |bu |hemen )?${A} (?:degistir|yenile|baska yap|degissin|degistirir misin)$`), /^(baska|yeni|farkli|siradaki|sonraki) (bir )?arka ?plan(i)?( ac| yap| koy| olsun| goster)?$/], is: () => sonra(degistir(1), '🌌 Arka plan değişiyor…') });
  R.ekle({ id: 'arka.onceki', grup: 'Arka plan', ornek: ['önceki arka plan'], kalip: /^(onceki|bir onceki) arka ?plan(a don|i ac| yap)?$/, is: () => sonra(degistir(-1), '🌌 Arka plan değişiyor…') });
  R.ekle({ id: 'arka.rastgele', grup: 'Arka plan', ornek: ['rastgele arka plan'], kalip: /^(rastgele|rasgele|surpriz) (bir )?arka ?plan(i)?( ac| yap| sec| koy)?$/, is: () => sonra(rastgele(), '🎲 Arka plan seçiliyor…') });
  R.ekle({ id: 'arka.galeri', grup: 'Arka plan', ornek: ['arka planlar', 'arka plan galerisi'], kalip: /^(arka ?planlar(i|im|imi)?( goster| listele| neler| ac)?|arka ?plan (galerisi|listesi|sec|secenekleri)(ni)?( ac| goster)?)$/, is: () => { galeri().catch(e => bubble('ai', '⚠ ' + e.message)); return '🖼 Arka plan galerisi ekranda; dokunduğun hemen uygulanır.'; } });
  R.ekle({ id: 'arka.parlak', grup: 'Arka plan', ornek: ['arka planı karart', 'arka planı aydınlat'], kalip: new RegExp(`^${A} (?:biraz |daha )?(karart|koyulastir|kis|aydinlat|parlat|ac artik)$`), is: m => { const v = parla(/karart|koyu|kis/.test(m[1]) ? -0.2 : 0.2); return `🔆 Arka plan parlaklığı %${Math.round(v * 100)}.${SAHNE.test(oku()) ? '' : ' (Yeni sahnelerde geçerli.)'}`; } });
  R.ekle({ id: 'arka.oto', grup: 'Arka plan', ornek: ['arka plan 5 dakikada bir değişsin', 'arka plan otomatik değişmesin'], kalip: [new RegExp(`^${A} (?:her )?(\\d{1,3}) (?:dk|dakika)(?:da bir)? (?:degissin|degistir)$`), new RegExp(`^${A} (otomatik|kendiliginden) (degissin|degismesin)$`)], is: m => { const kapa = m[2] === 'degismesin', dk = kapa ? 0 : /^\d/.test(m[1]) ? Math.max(1, +m[1]) : 10; otoKur(dk); return dk ? `🔁 Arka plan ${dk} dakikada bir değişecek. Durdurmak: “arka plan otomatik değişmesin”.` : '🔁 Arka plan artık kendiliğinden değişmeyecek.'; } });
  R.ekle({ id: 'arka.eski', grup: 'Arka plan', ornek: ['arka planı eski haline getir', 'arka planı kapat'], kalip: new RegExp(`^${A} (?:eski haline (?:getir|dondur)|eski hali|varsayilan(?: yap)?|sifirla|normale? (?:yap|don|dondur)|kapat|kaldir)$`), is: () => { eski('ikili'); return '🌌 Arka plan: İkili Yıldız (ilk görünüm).'; } });
  R.ekle({id:'arka.stil',grup:'Arka plan',ornek:['arka plan rengini mor yap','arka plan hareketini durdur'],
    kalip:[/^arka ?plan rengini (ozgun|kizil|altin|limon|zumrut|turkuaz|mavi|mor|pembe|platin|neon)(?: yap| sec)?$/, /^arka ?plan hareketini (durdur|yavaslat|hizlandir|baslat)$/],
    is:m=>{const i=paletler.findIndex(x=>fold(x)===m[1]);
      stil(i<0?palet:i,i<0?({durdur:0,yavaslat:.5,hizlandir:1.5,baslat:1})[m[1]]:hiz);
      if(!SAHNE.test(oku()))return 'Ayar kaydedildi. Uygulamak için “arka planlar” deyip hareketli bir sahne seç.';
      return 'Sahne rengi '+paletler[palet]+(azalt.matches?' · Cihazda hareket azaltma açık.':hiz?' · Hız '+hiz+'×.':' · Hareket durdu.');}
  });
  R.ekle({id:'arka.matrix',grup:'Arka plan',ornek:['matrix modunu aç','matrix modunu kapat'],
    kalip:/^(?:matrix|matris|matriks)(?: modu(?:nu)?| dongusu(?:nu)?)? (ac|baslat|kapat|durdur)$/,
    is:m=>{const on=/^(ac|baslat)$/.test(m[1]);if(on&&simdiki()==='ultron')eski('ikili');
      otoKur(on?10:0,'matrix');return on?'Matrix döngüsü açıldı · 10 dk. Hareket azaltma ve güç tasarrufunda bekler.':'Matrix döngüsü durdu. Seçili sahne sabit kaldı.'}});
  const kisayol=document.getElementById('sahneAc');
  if(kisayol)kisayol.onclick=()=>galeri().catch(e=>bubble('ai',e.message));
  R.ekle({ id: 'arka.sec', grup: 'Arka plan', ornek: ['arka planı kara delik yap', 'arka plan kuzey ışıkları', 'neon şehir arka planı'], kalip: [new RegExp(`^${A} (?:olarak )?(.{3,30}?)(?: (?:yap|olsun|ac|koy|sec|sahnesi yap))?$`), /^(.{3,30}?) arka ?plan(?:i|ini)?(?: (?:yap|ac|koy|sec|olsun))?$/], kosul: m => !!bulOn(m[1]), is: m => { manual();const q = m[1]; return sonra(gec(async () => { await yukle(); const x = bul(q); if (!x) throw Error('Bu adda arka plan bulamadım; “arka planlar” de.'); return S.liste.includes(x) ? ac(x.id) : eski(x.id); }), '🌌 Arka plan hazırlanıyor…'); } });
  /* sahne dosyası yüklenmeden de adı tanıyabilmek için söz listesi (testte sahneler.js ile eşleştiği denetlenir) */
  const SOZ = 'kara delik|olay ufku|kuzey isiklari|aurora|kutup isiklari|bulutsu|nebula|isik hizi|hiper uzay|yildiz gecidi|warp|neon sehir|siber sehir|siberpunk|cyberpunk|gelecek sehri|retro|neon gun batimi|synthwave|neon izgara|halkali dev|halkali gezegen|saturn|dev gezegen|dna|dna sarmali|genom|noral ag|sinir agi|yapay zeka agi|beyin agi|petek|hologram petek|altigen|hexagon|reaktor|enerji reaktoru|enerji cekirdegi|hud|zaman tuneli|solucan deligi|tunel|dijital yagmur|kod yagmuru|matris|matrix|derin okyanus|okyanus|deniz alti|biyoluminesans|kristal|kristal evren|kaleydoskop|fraktal|gunes|gunes firtinasi|yildiz yuzeyi|kuantum|kuantum alani|parcacik denizi|ikili yildiz|yildiz sistemi|ultron|ultron kuresi|mavi tutulma|tutulma|sivi krom|krom|akiskan metal|kizil atlas|kizil harita|topografya|foton ipegi|foton|isik lifleri|plazma simidi|plazma|manyetik halka|altin devre|altin cip|devre karti|mor gecit|prizma gecidi|neon koridor|zumrut vadi|zumrut|sayisal vadi|yildiz pusulasi|pusula|yorunge saati|kutupsal dalga|ses halkalari|spektrum|kehribar saturn|kehribar gezegen|prizma akintisi|neon akinti|veri kuresi|islem kuresi|ses taci|ses spektrumu|zumrut sifre|yesil matris|sifir gecidi|mavi matris|iyon ufku|mor matris|kehribar yorunge|altin matris|buz kristali|buz matrisi|kizil ag|kizil matris'.split('|');
  const bulOn = q => SOZ.includes(q);

  window.jarvisArka = { refresh:()=>{yenile=true}, degistir, rastgele, sec: id => {manual();return gec(async () => { await yukle(); return ESKI.some(x => x.id === id) ? eski(id) : ac(id); });}, galeri, galKapat, yukle, SOZ, durum: () => ({ secili: simdiki(), calisiyor: !!raf, kare, fps: Math.round(fps * 10) / 10, olcek, cozunurluk: cv ? [cv.width, cv.height] : null, parlak, palet:paletler[palet], hiz, sabit:azalt.matches||!hiz, oto: !!cycle, dongu:cycle?.type||"off", dakika:cycle?.dk||0, hata }) };
  /* telefon: ⚡ düğmesi yazının üstüne biniyordu → düğme sırasına alınır */
  const simsek = () => { const b = document.getElementById('satBolt'), c = document.getElementById('composer'); if (!b || !c) return; const dar = innerWidth <= 760; if (dar && b.parentElement !== c) { b.type = 'button'; c.insertBefore(b, document.getElementById('send')); } else if (!dar && b.parentElement === c) document.body.append(b); }; setTimeout(simsek, 1500); addEventListener('resize', simsek);
  restore();
  const initial=cycle;
  const bootMode=oku();
  setTimeout(async()=>{
    if(initial!==cycle||bootMode!==oku())return;
    if(cycle&&running()&&cycle.last!==Saturn573.slot(cycle.start,clock(),cycle.dk)){await tick();return}
    if(SAHNE.test(oku())&&!raf)await gec(()=>ac(simdiki())).catch(e=>{hata=e.message;yaz('ikili')});
    describe();plan();
  },550);
})();

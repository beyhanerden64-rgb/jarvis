# Yalnızca test kopyasına uygula. Paket veya üretim dalı güncellemez.
from pathlib import Path
import hashlib,json
m=json.loads(Path('paket.json').read_text())
def replace(path,edits):
 p=Path(path)
 assert hashlib.sha256(p.read_bytes()).hexdigest()==m[path]
 s=p.read_text()
 for a,b in edits:
  assert s.count(a)==1,a
  s=s.replace(a,b)
 p.write_text(s)
replace('plus.js',[("      if (!yanit && !tool.pending)",r"""      if (name === 'hesapla' && (/^⚠/u.test(yanit) || /=\s*(?:[-+]?∞|tanımsız)(?:\s|$)/iu.test(yanit))) {
        const reason='Sonlu bir sayısal sonuç alınamadı. ' + yanit.slice(0,160);
        updateOp(op,'başarısız',reason);
        return {text:name0+': GEÇERSİZ GİRDİ — '+reason+' İfadeyi düzeltmeden tekrar deneme.'};
      }
      if (!yanit && !tool.pending)""")])
replace('app.js',[
("  const fast = window.SaturnCore?.route?.(t);",r"""  const z = katFold(t).trim().replace(/[!?.,]+$/g, '').trim();
  if (/(?:^|\s)(?:sayac|alarm|zamanlayici)(?:i|yi)?\s+(?:kurma|baslatma|ayarlama)(?:yin|yiniz)?(?:\s|$)/.test(z))
    return {text:t,local:'Tamam, sayaç başlatmıyorum.'};
  const frac = z.match(/^(\d{1,4}[.,]\d{1,3})\s+(saniye|dakika|saat)\s+(sayac|alarm|zamanlayici)\s+(kur|baslat|ayarla)$/);
  if (frac) {
    const ms=Math.round(Number(frac[1].replace(',','.'))*{saniye:1000,dakika:60000,saat:3600000}[frac[2]]);
    if(ms<1000||ms>86400000||ms%1000) return {text:t,local:'Süreyi 1 ile 86400 arasında tam saniye olarak belirt.'};
    t=(ms%3600000===0 ? ms/3600000+' saat' : ms%60000===0 ? ms/60000+' dakika' : ms/1000+' saniye')+' sayaç kur';
  }
  const fast = window.SaturnCore?.route?.(t);"""),
("  cancelTimer(tm.id, true); const gec =", "  const gec ="),
("  bubble('alarm', '⏰ ' + tm.label + ek); beep();", """  bubble('alarm', '⏰ ' + tm.label + ek);
  try { sessionStorage.setItem('saturn.timer.recent',JSON.stringify({t:Date.now(),id:tm.id,end:tm.end})); } catch {}
  cancelTimer(tm.id, true); beep();"""),
("setTimeout(() => { for (const k of store.get('sayaclar', []))", """setTimeout(() => {
  try {
    const key='saturn.timer.recent', m=JSON.parse(sessionStorage.getItem(key)||'null');
    sessionStorage.removeItem(key);
    if(m && Date.now()>=m.t && Date.now()-m.t<15000 && m.end<=m.t && !store.get('sayaclar',[]).some(k=>k.id===m.id))
      bubble('alarm','⏰ Yeniden açılıştan hemen önce bir sayaç doldu.');
  } catch {}
},1450);
setTimeout(() => { for (const k of store.get('sayaclar', []))""")])

replace('bilim35.js',[("run: wrapT(([e]) => B.hesapla(e))",r'''run: wrapT(([e]) => {
      const pct=String(e).match(/^\s*([+-]?\d+(?:[.,]\d+)?)\s*%\s*[*×]\s*([+-]?\d+(?:[.,]\d+)?)\s*$/u);
      return B.hesapla(pct ? '('+pct[1]+'/100)*('+pct[2]+')' : e);
    })''')])

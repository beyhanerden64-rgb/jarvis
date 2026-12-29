"""Mevcut uçtan uca denetimin ölçümlü kopyasını oluşturur. Uygulama kodu değişmez."""
from pathlib import Path
root=Path(__file__).resolve().parent
s=(root/'komuta-e2e.cjs').read_text('utf-8')
def change(old,new):
 global s
 assert s.count(old)==1,old
 s=s.replace(old,new)
change('(async () => {\n  const H', '''(async () => {
  const start=performance.now(), measure=process.env.PACE||'fixed';
  const H''')
change('open({ reply:',"""open({ctxOpts:{serviceWorkers:'block'},setup:async ctx=>{
    await ctx.routeWebSocket(/.*/,()=>{});
    await ctx.route('**/*',r=>{
      const u=new URL(r.request().url());
      return u.origin===new URL(process.env.SATURN_URL).origin||u.hostname==='generativelanguage.googleapis.com'?r.fallback():r.fulfill({status:503,body:'test'});
    });
  },reply:""")
change("  for (let k = 0; k < L.length; k++) {","""  console.log('BEGIN',measure,Math.round(performance.now()-start));
  for (let k = 0; k < L.length; k++) {
    const startCase=performance.now();""")
change('async ([k, ms]) => {','''async ([k, ms, measure]) => {
      const t=()=>performance.now(),since=t();let asked=0,timer=0,seen=null,slow=[],command;
      const perf=new PerformanceObserver(records=>slow.push(...records.getEntries().map(x=>x.duration)));
      perf.observe({type:'longtask'});''')
change('t => new Promise(r => setTimeout(r, t))','''async delay=>{const before=t();asked+=delay;await new Promise(r=>setTimeout(r,delay));timer+=t()-before}''')
change('await bekle(150);','const ready=t();await bekle(150);')
change("b.click(); await bekle(120);","""command=t();
      function proof(){
        const fresh=[...f.children].filter(x=>!eski.has(x)&&x.classList.contains('ai'));
        const output=w.body.querySelector('.ksSonuc');
        const copy=output?.textContent||'';
        const match=fresh.some(a=>{const txt=(a.querySelector('span:not(.who)')||a).textContent.trim();
          return txt.length>0&&!/^(?:⏳\\s*)?Çalışıyor|…$/.test(txt)&&copy.includes(txt.slice(0,40))});
        return (match&&gor(output))||jarvisMedya.W.some(x=>!x.closed&&x!==w&&gor(x.el));
      }
      let changes=0,queued=false;
      function sample(){if(seen===null&&proof())seen=t()-command;}
      const observer=new MutationObserver(()=>{changes++;if(!queued&&seen===null){
        queued=true;requestAnimationFrame(()=>{queued=false;sample()});
      }});
      observer.observe(w.body,{childList:true,subtree:true,characterData:true});
      b.click(); await bekle(120);""")
change("s.querySelector('button').click();","command=t();seen=null;s.querySelector('button').click();")
change("      await bekle(ms); for (let z", """      if(measure==='event'){
        let stable=null;
        while(t()-command<ms+4000){
          sample();
          if(proof()){if(stable===null)stable=t();if(t()-stable>=300&&!answering)break}
          else stable=null;
          await bekle(80);
        }
      }else await bekle(ms); for (let z""")
change("      return { kutu:", """      observer.disconnect();perf.disconnect();sample();
      const strong=proof(),m=[k+1,Math.round(t()-since),Math.round(ready-since),asked,Math.round(timer),seen===null?null:Math.round(seen),changes,slow.length,Math.round(slow.reduce((a,b)=>a+b,0)),strong,document.querySelectorAll('*').length];
      return { m,kutu:""")
change('}, [k, ms]);',"""}, [k, ms, measure]);
    console.log('BUTTON',JSON.stringify([...r.m,Math.round(performance.now()-startCase)]));
    if(!r.m[9]) {F++;console.log('FAIL boş, bekleyen veya örtülü çıktı',k+1)}""")
change('  const kur = await',"""  const end=performance.now();console.log('BUTTONS_END',Math.round(end-start));
  const kur = await""")
change("  ok('sayfa hatası yok'", """  console.log('TAIL',Math.round(performance.now()-end),'TOTAL',Math.round(performance.now()-start));
  ok('sayfa hatası yok'""")
(root/'komuta-sure-5764.cjs').write_text(s,encoding='utf-8')

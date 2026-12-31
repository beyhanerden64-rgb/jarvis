// Public run metadata only. Never reads logs, credentials, or personal task contents.
'use strict';
(function(root){
const API='https://api.github.com/repos/beyhanerden64-rgb/jarvis';
const RUN='https://github.com/beyhanerden64-rgb/jarvis/actions/runs/';
const PERIOD=20*60000;
function analyze(run,jobs,now){
 if(!run||!Number.isSafeInteger(run.id)||run.event!=='schedule'||run.head_branch!=='jarvis-gemini')throw Error('Çalışma kimliği geçersiz');
 const at=Date.parse(run.created_at);
 if(!Number.isFinite(at)||at>now+60000)throw Error('Zaman damgası geçersiz');
 if(!Array.isArray(jobs))throw Error('İş listesi eksik');
 const named=jobs.filter(x=>x.name==='Kişisel bulut görevleri');
 const legacy=jobs.filter(x=>x.name==='watch').flatMap(x=>x.steps||[]).filter(x=>x.name?.startsWith('Bulut görevleri ('));
 const cloud=named.length===1?named[0]:named.length===0&&legacy.length===1?legacy[0]:null;
 const state=!cloud?'kanıt yok':cloud.status!=='completed'?'bekliyor':cloud.conclusion==='success'?'iş tamamlandı':cloud.conclusion==='skipped'?'atlanmış':cloud.conclusion==='failure'?'başarısız':'kanıt yok';
 return {id:run.id,at,sha:/^[0-9a-f]{40}$/.test(run.head_sha||'')?run.head_sha.slice(0,8):'?',activity:run.status==='completed'?(run.conclusion==='success'?'tamamlandı':'başarı doğrulanamadı'):'bekliyor',state,stale:now-at>PERIOD};
}
function summarize(rows,now){
 const ordered=[...rows].sort((a,b)=>b.at-a.at);
 const maxGap=ordered.length>1?Math.max(...ordered.slice(1).map((r,i)=>ordered[i].at-r.at)):null;
 const success=ordered.find(x=>x.state==='iş tamamlandı');
 return {latest:ordered[0]||null,success:success||null,maxGap,age:ordered.length?now-ordered[0].at:null};
}
if(typeof module==='object'&&module.exports)module.exports={analyze,summarize};
if(typeof document==='undefined')return;
const el=id=>document.getElementById(id),refresh=el('refresh'),status=el('status'),stats=el('stats'),runs=el('runs'),summary=el('summary');
const date=new Intl.DateTimeFormat('tr-TR',{dateStyle:'medium',timeStyle:'medium',timeZone:'Europe/Istanbul'});
const mins=v=>v===null?'Kanıt yok':Math.max(0,Math.floor(v/60000))+' dk';
function add(label,value){const div=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=value;div.append(dt,dd);stats.append(div)}
async function get(path){
 const r=await fetch(API+path,{credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(15000)});
 if(!r.ok)throw Error('HTTP '+r.status);
 return r.json();
}
refresh.onclick=async()=>{
 refresh.disabled=true;runs.replaceChildren();stats.replaceChildren();summary.hidden=true;runs.hidden=true;status.textContent='Kayıtlar okunuyor…';status.dataset.state='wait';
 try{
  const now=Date.now();
  const data=await get('/actions/workflows/saturn-watch.yml/runs?event=schedule&branch=jarvis-gemini&per_page=8');
  if(!Array.isArray(data.workflow_runs)||!data.workflow_runs.length)throw Error('Çalışma listesi yok');
  const selected=data.workflow_runs.filter(x=>x.event==='schedule'&&x.head_branch==='jarvis-gemini').slice(0,8);
  const out=await Promise.allSettled(selected.map(async r=>{
   if(!Number.isSafeInteger(r.id))throw Error('Kimlik');
   const j=await get('/actions/runs/'+r.id+'/jobs?per_page=100');
   return analyze(r,j.jobs,now);
  }));
  const rows=out.filter(x=>x.status==='fulfilled').map(x=>x.value);
  const errors=out.length-rows.length;if(!rows.length)throw Error('İş veya adım kanıtı yok');
  const s=summarize(rows,now);const latest=s.latest;
  status.textContent=errors?'Bazı kayıtlar okunamadı. Sonuç kısmi.':latest.stale?'Son zamanlama 20 dakikadan eski. Kesintisiz çalışma kanıtı yok.':latest.state==='iş tamamlandı'?'Son kişisel görev işi tamamlandı. Cihaz teslimi doğrulanmadı.':'Son kişisel görev işi '+latest.state+'.';
  status.dataset.state=errors||latest.stale||latest.state!=='iş tamamlandı'?'bad':'wait';
  add('Son zamanlama (TSİ)',date.format(new Date(latest.at)));
  add('Son kaydın yaşı',mins(s.age));add('Kişisel görev işi',latest.state);
  add('En uzun görülen aralık',errors?'Kısmi · '+mins(s.maxGap):mins(s.maxGap));add('Son başarılı kişisel iş',s.success?date.format(new Date(s.success.at)):'İncelenen kayıtlarda yok');add('Telefon teslimi','Doğrulanmadı');
  summary.hidden=false;
  for(const r of rows.sort((a,b)=>b.at-a.at)){
   const card=document.createElement('section'),h=document.createElement('h2'),p=document.createElement('p'),a=document.createElement('a');
   h.textContent=date.format(new Date(r.at));p.textContent='Genel iş: '+r.activity+' · Kişisel görev: '+r.state+' · '+r.sha;
   p.dataset.state=r.state==='iş tamamlandı'?'wait':'bad';a.href=RUN+r.id;a.className='button';a.textContent='GitHub kanıtı';card.append(h,p,a);runs.append(card);
  }
  runs.hidden=false;
 }catch{status.textContent='GitHub çalışma kaydı doğrulanamadı. Başarı veya çalışıyor bilgisi verilmedi.';status.dataset.state='bad'}
 finally{refresh.disabled=false}
};
})(typeof globalThis==='undefined'?null:globalThis);

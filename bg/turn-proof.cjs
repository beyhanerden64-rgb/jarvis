'use strict';
// Runs in the isolated test page. Keep it self-contained for page.evaluate().
// Opening a user turn is an identity/order boundary; a row count is not.
function readTurnProof({ev}) {
  const before=window.__niyetProofBefore;
  if(!(before instanceof Set))throw Error('Tur başlangıcı kaydedilmedi');
  const rows=Array.from(document.getElementById('feed').children);
  const fresh=x=>!before.has(x);
  const user=rows.filter(x=>fresh(x)&&x.classList.contains('me'));
  if(user.length!==1)throw Error('Tek yeni kullanıcı turu doğrulanamadı: '+user.length);
  const anchor=rows.indexOf(user[0]);
  const after=rows.slice(anchor+1).filter(x=>fresh(x)&&x.classList.contains('ai'));
  // Fail, do not filter away, if any tagged late reply is incorrectly placed
  // after the current user's question.
  if(after.some(x=>x.classList.contains('gec')))throw Error('Önceki komutun geç sonucu yeni kullanıcı turundan sonra yerleştirildi');
  const text=b=>{const c=b.cloneNode(true);c.querySelectorAll('.who, button').forEach(x=>x.remove());
    return (c.innerText||c.textContent||'').replace(/(Kopyala|Not olarak kaydet).*$/s,'').trim();};
  const oldProof=rows.slice(0,anchor).some(x=>fresh(x)&&x.classList.contains('ai')&&x.classList.contains('gec')&&
    text(x).includes('YALITILMIŞ ESKİ İŞİN SONUCU')&&text(x).includes('önceki komutun sonucu'));
  return {ai:after.map(text),k:window.jarvisSesAgi.T.ev.slice(ev).filter(e=>e.k==='karar'),oldProof};
}
module.exports={readTurnProof};

'use strict';
// SATÜRN 56.1 · Yazı, klasik ses ve canlı ses aynı niyet seçicisini kullanır.
// Yerel çağrılar izin ve onay denetimlerini içeren eski yönlendiriciye devredilir.
(() => {
  const eski=localCommand;
  const F=s=>fold(String(s)).replace(/[’']/g,'').replace(/[^a-z0-9%+ ]/g,' ').replace(/\s+/g,' ').trim();
  const ortak=/^(?:com|org|gov|edu|co|net|ac|bel|gen|biz|info)$/;
  function publicUrl(raw) {
    try {
      const u=new URL(raw), h=u.hostname.toLowerCase().replace(/\.$/,'');
      if(u.protocol!=='https:' || u.username || u.password || u.port || !h.includes('.') ||
        /(^|\.)(localhost|local|internal|home|lan|invalid|test|onion|arpa)$|:|^\d+(?:\.\d+){3}$/.test(h) ||
        /(?:^|[?&#/])(?:access_token|api[_-]?key|token|sig|session|auth|code|password|key)=/i.test(u.search+u.hash+u.pathname))return null;
      return u.href;
    } catch {return null}
  }
  const domain=u=>{const parts=new URL(u).hostname.split('.');return parts.slice(parts.at(-1).length===2&&ortak.test(parts.at(-2))?-3:-2).join('.')};
  const unique=L=>{const hosts=new Set(), seen=new Set();
    return L.filter(x=>{const u=publicUrl(x.u);if(!u)return false;
      const h=domain(u),title=F(x.t).slice(0,80);if(!title||hosts.has(h)||seen.has(title))return false;
      hosts.add(h);seen.add(title);return true;});
  };
  const hassas=s=>/\b(?:hasta\w*|kimlik\w*|parola\w*|sifre\w*|token|api anahtar\w*|iban|hesabim\w*|gizli|telefon numara\w*)\b|\d{9,}/.test(F(s))||/@/.test(s);
  function sayi(f) {
    const n=f.match(/(?:^|[ %])(\d{1,4})(?:\b|[ayue])/);if(n)return +n[1];
    const w=f.split(' '), on=['','on','yirmi','otuz','kirk','elli','altmis','yetmis','seksen','doksan','yuz'],bir=['sifir','bir','iki','uc','dort','bes','alti','yedi','sekiz','dokuz'];
    const deger=(a,s)=>a.findIndex(x=>x&&(x===s||s===x+'ye'||s===x+'e'||s===x+'a'||s===x+'ya'));
    for(let i=0;i<w.length;i++){
      const t=deger(on,w[i]),b=deger(bir,w[i]);if(t>0)return 10*t+Math.max(0,deger(bir,w[i+1]));if(b>=0)return b;
    }return null;
  }
  function medya(f){
    const hedef=/\b(?:film\w*|izledigim|video\w*|oynatici\w*|oynatmaya|dizi\w*|ekran\w*|bolum\w*|altyazi\w*|dublaj\w*|monitore)\b/.test(f);
    if(/^(?:su |bu )?(?:film\w* |video\w* |oynatici\w* )?(?:tam ekrana (?:al|gecir|getir)|ekrani kaplayacak sekilde buyut|tum ekrani kapla)$/.test(f))return 'tam ekran yap';
    if(hedef && /^(?:(?:izledigim|su|bu|acik|oynatilan|biraz|filmi|oynaticiyi|videoyu|diziyi) )+(?:durdur|duraklat|beklemeye al|beklet|duraklatir misin|durdurur musun)$/.test(f))return 'filmi durdur';
    if(/^(?:(?:filme|videoya|videoyu|oynatmaya|oynaticiya|filmime) )?(?:devam eder misin|devam et|surdur|devam ettir)$/.test(f)&&hedef)return 'filme devam et';
    if(/^(?:izlemeye )?kaldigim (?:noktadan|dakikadan|yerden) (?:surdur|devam|baslat)$/.test(f))return 'kaldığım yerden devam et';
    if(/^(?:dunku filme geri don|dun izledigim filmi surdur|dunku filmi devam ettir)$/.test(f))return 'dün izlediğim filme devam et';
    if(/^(?:(?:film\w*|video\w*|oynatma\w*) )?(?:[a-z0-9]+ ){1,2}(?:dakika|dk|saniye|sn|saat) (?:ileriye?|ileri|geri(?:ye)?|atla|one)(?: al| sar| don| git| atla)?$/.test(f)){
      const n=sayi(f); if(n>0 && n<=999) return n+' '+(/saniye|\bsn\b/.test(f)?'saniye':/saat/.test(f)?'saat':'dakika')+(/geri/.test(f)?' geri sar':' ileri al');
    }
    if(/^(?:(?:film\w*|video\w*|oynatici\w*) )?ses(?:ini|i)? (?:yuzde |%|% )?(?:[a-z0-9]+ ){1,2}(?:getir|yap|ayarla|indir|cikar)$/.test(f)){
      const n=/yariya|yarisina/.test(f)?50:sayi(f);if(n!==null&&n<=100)return 'sesi '+n+' yap';
    }
    if(/^(?:filmin |videonun )?(?:turkce (?:seslendirme\w*|sesi|dublaji) (?:sec|etkinlestir|ac)|ses dilini turkce yap)$/.test(f))return 'Türkçe dublaj aç';
    if(/^(?:turkce (?:yazilari|alt yaziyi|altyaziyi) (?:ac|sec)|altyaziyi turkce yap)$/.test(f))return 'Türkçe altyazı aç';
    if(/^(?:bir )?sonraki alt ?yaziya gec$|^alt yaziyi degistir$/.test(f))return 'altyazıyı değiştir';
    if(/^(?:(?:filmi|videoyu|bunu|ekrani) )?(?:tvye|televizyona|televizyonuma|akilli tvye) (?:aktar|yansit|gonder|tasi|ver)$/.test(f))return 'filmi televizyona yansıt';
    if(/^(?:bir )?sonraki bolume (?:gec|atla|devam et)$/.test(f))return 'sonraki bölümü aç';
    if(/^(?:bunu |bu filmi |filmi )?(?:farkli|baska|diger) (?:bir )?(?:saglayici|platform|kaynak|servis)(?:da|ta|tan|dan) (?:ara|bul|dene|oynat)$/.test(f))return 'başka bir platformda bul';
    if(/^(?:oynaticiyi|izledigim filmi|film penceresini) (?:kapat|bitir)$/.test(f))return 'bu filmi kapat';
    if(hedef && /^(?:filmi|videoyu|oynaticiyi|film penceresini) (?:one|on plana|on ekrana) (?:cikar|getir|al|yansit)$/.test(f))return 'filmi öne getir';
    if(/^(?:oynaticiyi|filmi|videoyu) (?:ikinci|diger) (?:monitore|ekrana) (?:tasi|gonder|al)$/.test(f))return 'filmi ikinci ekrana taşı';
  }
  function plan(raw) {
    const ctl=izleme(raw);if(ctl)return ctl;
    if(typeof raw!=='string'||!raw.trim()||raw.length>240||window.jarvisUltra?.guest?.())return null;
    let t=String(window.jarvisAd?.(raw)??raw).trim().replace(/^(?:hey\s+)?(?:ayşe|ayse|sat[uü]rn(?!\s+(?:gezegen|halka|uydu|hakkında|yörünge|belgesel|fotoğraf|resmi|videosu|ile ilgili))|jarvis)[,!.:\s]+/iu,'')
      .replace(/^(?:(?:bir zahmet|rica etsem|hemen|hadi|şimdi|lütfen)[, ]+)+/iu,'').replace(/(?:\s+lütfen)?[.!?]*$/iu,'').trim();
    let f=F(t);
    if (/^(?:(?:bilgisayar\w*|pcde|windows\w*) )?(?:(?:film\w*|video\w*|oynatici\w*) )?(?:ses(?:i|ini)? .* (?:yapma|ayarlama|getirme)(?:ni|nizi)?|.+ (?:ileri|geri) (?:alma|sarma)(?:ni|nizi)?)(?: istemiyorum| lutfen)?$/.test(f))
      return {kind:'invalid',value:'Medya ayarını değiştirmedim.'};
    if(/\b(?:sonra|iptal|sakin|istemiyorum|acma|yapma|kapatma|sil|gonderme|durdurma|arama|oynatma|vazgectim)\b/.test(f))return null;
    const local=value=>({kind:'local',value});
    const pc=/^(?:bilgisayar(?:im)?da(?:ki)?|pcde|windows(?:ta|da)) /.test(f);
    if(pc){f=f.replace(/^\S+ /,'');t=t.replace(/^\S+\s+/,'');}
    let m=t.match(/^(https:\/\/[^\s]+|(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,12}(?:\/\S*)?)\s+(?:adresini |sitesini )?(?:ön ekranda |ön ekrana )?(?:aç|göster|getir|yansıt)$/iu);
    if(m){const u=publicUrl(/^https:/i.test(m[1])?m[1]:'https://'+m[1]);if(!u)return {kind:'private'};
      // Kısa alan adı + aç isteğinde yer imleri ve mevcut doğrudan açma işleyicisi korunur.
      if(!pc&&!/^https:/i.test(m[1])&&!/on ekran/.test(f)&&/ ac$/.test(f))return null;
      return {kind:pc?'pcurl':'site',value:u};}
    // İşaret ve kesir, noktalama temizliğinde kaybolmadan önce doğrulanır.
    const ham=fold(t).replace(/[’']/g,'').replace(/\s+/g,' ').trim();
    if (/^(?:(?:film\w*|video\w*|oynatici\w*|bilgisayar\w*) )?ses(?:ini|i)? .*(?:getir|yap|ayarla|indir|cikar)$/.test(ham) || (pc && /^ses(?:ini|i)? .* olsun$/.test(ham))) {
      const istek=ham.match(/^(?:(?:film\w*|video\w*|oynatici\w*|bilgisayar\w*) )?ses(?:ini|i)? (?:yuzde |% *)?(.+?) (?:getir|yap|ayarla|indir|cikar|olsun)$/);
      if(istek){
        const deger=istek[1], bir='(?:bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz)';
        const tam=new RegExp('^(?:[0-9]{1,3}|sifir|yuz|'+bir+'|(?:on|yirmi|otuz|kirk|elli|altmis|yetmis|seksen|doksan)(?: '+bir+')?)(?:ye|ya|e|a)?$');
        if((/\d|\byuzde\b|%|\b(?:sifir|bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz|on|yirmi|otuz|kirk|elli|altmis|yetmis|seksen|doksan|yuz)\b/.test(ham)) &&
            !tam.test(deger) && !/^(?:yariya|yarisina)$/.test(deger))
          return {kind:'invalid',value:'Ses düzeyini değiştirmedim. Tek bir tam sayı söyle.'};
      }
      const sayilar=ham.match(/\d+/g)||[];
      if (/(?:[-−+]|(?:^| )(?:eksi|virgul|bucuk|arti)(?: |$)|\d[.,]\d)/.test(ham) ||
          sayilar.length>1 || (sayilar.length && Number(sayilar[0])>100) ||
          /\byuz (?:bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz|on|yirmi|otuz|kirk|elli|altmis|yetmis|seksen|doksan)\w*\b/.test(ham))
        return {kind:'invalid',value:'Ses düzeyini değiştirmedim. 0 ile 100 arasında bir tam sayı söyle.'};
    }
    const seek=ham.match(/^(?:(?:film\w*|video\w*|oynatma\w*) )?(.+?) (saat|dakika|dk|saniye|sn) (ileri(?:ye)?|geri(?:ye)?|atla|one)(?: al| sar| don| git| atla)?$/);
    if(seek && window.jarvisSaniyeOku && !/^(?:biraz|az)$/.test(seek[1])){
      const value=t.replace(/\s+/gu,' ').replace(/^(?:film\p{L}*|video\p{L}*|oynatma\p{L}*) /iu,'');
      const m=value.match(/^(.+ (?:saat|dakika|dk|saniye|sn)) /iu);
      const sn=m && window.jarvisSaniyeOku(m[1]);
      if(!sn)return {kind:'invalid',value:'Oynatma konumunu değiştirmedim. Tek bir süre belirt.'};
      // Basit ifadelerin birimini koru. Birleşik veya kesirli süre tek adımda iletilir.
      const multiple=/(?:^| )(?:saat|dakika|dk|saniye|sn) /.test(seek[1]+' ');
      const unit=({saat:3600,dakika:60,dk:60,saniye:1,sn:1})[seek[2]];
      const plain=!multiple&&sn%unit===0 && !/[.,]|bucuk|yarim/.test(seek[1]);
      const amount=plain ? sn/unit+' '+(unit===3600?'saat':unit===60?'dakika':'saniye') : sn+' saniye';
      return local((pc?'bilgisayarda ':'')+amount+(seek[3].startsWith('geri')?' geri sar':' ileri al'));
    }
    if(seek && /[.,]|(?:^| )(?:yarim|bucuk|eksi|virgul)(?: |$)|[-−+]/.test(seek[1])){
      const raw=seek[1], half=raw.match(/^(\d+|[a-z]+(?: [a-z]+)?) bucuk$/);
      const num=raw==='yarim'?0.5:/^\d+[.,]\d+$/.test(raw)?Number(raw.replace(',','.')):
        half && !/eksi|virgul/.test(raw) ? (sayi(half[1])??NaN)+0.5 : NaN;
      const sec=num*({saat:3600,dakika:60,dk:60,saniye:1,sn:1}[seek[2]]);
      if(!Number.isInteger(sec)||sec<=0||sec>86400)
        return {kind:'invalid',value:'Oynatma konumunu değiştirmedim. Süreyi tam saniye olarak söyle.'};
      return local((pc?'bilgisayarda ':'')+sec+' saniye '+(seek[3].startsWith('geri')?'geri sar':'ileri al'));
    }
    const kontrol=medya(f);
    if(pc&&kontrol?.startsWith('sesi '))return {kind:'pcvolume',value:Number(kontrol.split(' ')[1])};
    if(kontrol)return local((pc?'bilgisayarda ':'')+kontrol);
    if(pc){
      if(/^(?:filmi durdur|tam ekran yap|filme devam et|sonraki bolumu ac)$/.test(f))return local('bilgisayarda '+t);
      if(/^(?:miracast|kablosuz ekran) (?:ac|listesini ac)$/.test(f))return {kind:'miracast'};
      return null;
    }
    if(/^(?:arastirmayi surdur|arastirmaya devam et|sonraki kaynaklari getir|diger kaynaklari da goster)$/.test(f))return {kind:'resume'};
    // Açık araştırma isteğini aynı iptal edilebilir kaynak taramasına yönlendir.
    const soru=t.replace(/(?:araştırır|araştırabilir|arar|arayabilir|bulur|bulabilir)\s+(?:m[ıi]s[ıi]n(?:[ıi]z)?|musun(?:uz)?)$/iu,'araştır')
      .replace(/^(?:bana )?(.+?)\s+([iİ]nternetten|[iİ]nternette|web['’]?de)\s+(araştır|ara|bul)$/iu,'$2 $1 $3');
    m=soru.match(/^(?:bana )?(?:[iİ]nternetten|[iİ]nternette|[wW]eb['’]?de|google['’]?da|bing['’]?de)\s+(.{2,154}?)\s+(?:araştır|ara|bul|araştırıp|bulup)(?:\s+(?:ve )?(?:kaynakları karşılaştır|karşılaştır|önüme koy|ön ekrana (?:getir|yansıt)|ön ekranda göster|kaynaklarıyla göster|özetle))?$/iu);
    if(m && !/\b(?:film\w*|dizi\w*|belgesel\w*|muzik|sarki|video\w*|gorsel\w*|fotograf\w*|resim\w*)\b/.test(f))return hassas(m[1])?{kind:'private'}:{kind:'web',value:m[1]};
    m=t.match(/^(?:bana )?youtube['’]?da (?:bir )?([\p{L}0-9 -]{2,52}?) belgesel(?:i|ini)? (?:aç|izlet|oynat|başlat)$/iu);
    if(m&&!hassas(m[1]))return {kind:'youtube',value:m[1]+' belgeseli'};
    if(/\b(?:filmini|dizisini|bilim kurgu filmi) (?:bul ve )?(?:ac|oynat|izlet)$/.test(f)&&!hassas(t))return local(t);
    if(/^(?:filmi durdur|altyaziyi degistir|turkce dublaj ac|tam ekran yap|kaldigim yerden devam et|sonraki bolumu ac|bu filmi kapat|dun izledigim filme devam et)$/.test(f))return local(t);
    if(/^(?:islem denetimi|gorev denetimi|uygulama raporu)$/.test(f))return {kind:'report'};
    return null;
  }
  const disArac=calls=>calls.some(a=>/^(?:web|ara[sş]t[iı]r|makale|intern[e]t|haber|sayfa|link|google|bing|posta|eposta|viki|w[iı]ki|youtube|ekran|dosya_oku|tarayici|site|piyasa|bilimsel|pc\|(?:ekran|oku|tarayici))/.test(String(a).trim().toLowerCase()));
  const izinliOkuma=calls=>calls.every(x=>/^(?:web_ara|internet_ara|arastir|haberler|vikipedi|hesapla|bilimsel_ara|makale_ara|saat|hava|doviz|piyasa)\s*(?:\||$)/i.test(x.trim()));
  const disIcerik=messages=>messages.slice(-2).some(m=>/ARAÇ SONUÇLARI|GÜNCEL VERİ/.test(m.content||'')&&/https?:\/\/|\b(?:web|ara|google|internet|sayfa|site|haber|makale|viki|arastir|posta|ekran)\w*\s*:/i.test(m.content));
  const anahtar='s61.islem';
  const adlar={web:'Araştırma',resume:'Kaynak taraması',site:'Sayfa',youtube:'Belgesel',pcvolume:'Windows sesi',pcurl:'Windows tarayıcısı',miracast:'Kablosuz ekran'};
  const pcIs=x=>['pcvolume','pcurl','miracast'].includes(x.kind);
  const kilit=()=>!!(window.jarvisUltra?.guest?.()||window.SaturnCore?.restricted?.());
  const engel=()=>kilit() || !!window.jarvisOmega?.stopped?.() || window.jarvisPolicy?.('pc')==='engelle' ||
    (typeof opt==='function' && (opt('dryRun')==='1'||opt('autonomy')==='0'));
  const oku=()=>{
    const a=store.get(anahtar,[]);
    return Array.isArray(a)?a.filter(x=>x && Number.isFinite(x.t)&&typeof x.is==='string'&&typeof x.durum==='string').slice(-80):[];
  };
  let aktif=null,bellek=null,sonucBellek=null;
  function kayit(is,durum,neden=''){
    const row={t:Date.now(),is,durum,neden};
    sonucBellek=row;
    try{store.set(anahtar,[...oku().slice(-79),row])}catch{}
  }
  const satir=a=>new Date(a.t).toLocaleTimeString('tr-TR')+' · '+a.is+' · '+a.durum+(a.neden?' · '+a.neden:'');
  function rapor(){
    if(kilit())return 'Komut takibi kilitli.';
    const l=oku().slice(-12);
    return l.length?'Son işlemler\n'+l.map(satir).join('\n'):'Henüz doğrulanmış veya sonuçlanmış görev kaydı yok.';
  }
  function durum(){
    if(kilit())return {text:'Komut takibi kilitli.',active:false};
    const saved=oku().at(-1);
    const son=sonucBellek&&(!saved||saved.t<=sonucBellek.t)?sonucBellek:saved;
    const suan=aktif?aktif.ad+' · '+aktif.evre+' · '+Math.max(0,Math.floor((Date.now()-aktif.t)/1000))+' sn':'Bu bölümde bekleyen komut yok.';
    return {text:suan+(son?'\nSon sonuç · '+satir(son):''),active:!!aktif};
  }
  function birak(j){
    if(!j || aktif!==j)return 'Bu bölümde bekleyen komut yok.';
    aktif=null;j.ctl.abort();
    if(j.w&&!j.w.closed)window.jarvisMedya?.closeWin?.(j.w);
    kayit(j.ad,j.sent?'doğrulanamadı':'iptal',j.sent?'gönderim başladı, takip bırakıldı':'');
    return j.sent?'Takibi durdurdum. Gönderim başlamıştı. Cihazda sonucu kontrol et.':'Bekleyen komutu iptal ettim.';
  }
  function stop(){
    if(typeof pcRemoteCall==='function')pcRemoteCall.cancelQueued?.();
    window.jarvisSinema?.iptal?.();
    return birak(aktif);
  }
  const gecerli=j=>j===aktif&&!j.ctl.signal.aborted&&!j.w?.closed&&!kilit();
  function izleme(raw){
    const t=String(raw||'').trim().replace(/^(?:(?:hey )?(?:ayşe|ayse|satürn|saturn|jarvis)[,!.:\s]+)?(?:lütfen\s+)?/iu,'');
    const m=t.match(/^(?:komutu\s+ön\s*izle|komut\s+önizleme|komutu\s+on\s*izle)(?:[\s,:]+([\s\S]*))?[.!?]*$/iu);
    if(m)return {kind:'preview',value:m[1]||''};
    const f=F(t);
    if(/^(?:komut takibi|komut durumunu goster|bekleyen komutu goster|son komutun sonucu|son komutun sonucu ne)$/.test(f))return {kind:'status'};
    if(/^(?:bekleyen komutu iptal et|bu komutun takibini durdur)$/.test(f))return {kind:'cancelOne'};
    return null;
  }
  function onizle(s){
    if(kilit())return 'Komut önizlemesi kilitli.';
    const yaz=t=>'Önizleme · '+t+' İşlem başlatmadım.';
    if(!s||s.length>240||izleme(s))return yaz('Tek bir komutu en fazla 240 karakterle yaz.');
    if(hassas(s)||window.jarvisNet?.hastaVar?.(s))return yaz('Özel bilgi içerebilir. Ayrıntıları göstermiyorum.');
    const sayac=window.jarvisSayacSuresi?.(s);
    if(sayac?.hata)return yaz(sayac.hata);
    if(sayac)return yaz('Zamanlayıcı süresi '+sayac.sn+' saniye.');
    // Yalnız tek seferlik, açık hatırlatma emirlerini aynı tarih çözücüsüyle incele.
    const f=F(s);
    if (/(?:^| )hatirlat(?:ir misin)?$/.test(f)||/^hatirlat /.test(f)) {
      if(/(?:^| )(?:her|tekrarla|sil|iptal|kaldir|vazgec|istemiyorum|sakin)(?: |$)/.test(f))
        return yaz('Yalnızca tek seferlik yeni hatırlatmaları önizleyebilirim.');
      const z=window.jarvisGunSaat?.(s);
      if(z?.hata)return yaz('Tarih veya saat uygun değil. İleri bir gün ve geçerli bir saat belirt.');
      if(!z?.at||!Number.isFinite(z.at.getTime()))return yaz('Hatırlatma için gün ve saati netleştir.');
      if(!z.metin)return yaz('Hatırlatılacak konu eksik.');
      const d=z.at,iki=x=>String(x).padStart(2,'0');
      return yaz('Hatırlatma · '+iki(d.getDate())+'.'+iki(d.getMonth()+1)+'.'+d.getFullYear()+' '+iki(d.getHours())+':'+iki(d.getMinutes())+' (bu cihazın saati).');
    }
    const x=plan(s);
    if(!x)return yaz('Bu ifade için kesin bir işlem belirleyemedim.');
    if(x.kind==='private')return yaz('Özel adres veya kişisel bilgi içeren istek engellenir.');
    if(x.kind==='invalid')return yaz(x.value);
    if(pcIs(x)){
      const hedef=x.kind==='pcvolume'?'Windows ses hedefi %'+x.value:x.kind==='pcurl'?'Windows tarayıcısında '+new URL(x.value).hostname:'Windows kablosuz ekran seçicisi';
      return yaz(hedef+'. '+(engel()?'Mevcut ayarlar gönderimi engelliyor.':window.jarvisPolicy?.('pc')==='sor'?'Göndermeden önce onay gerekir.':'Yardımcı bağlantısı işlem sırasında kontrol edilir.'));
    }
    if(x.kind==='web')return yaz('İnternetten kaynak araması. Sorgu dış hizmetlerle paylaşılır.');
    if(x.kind==='site')return yaz('Ön ekranda '+new URL(x.value).hostname+' açılır.');
    if(x.kind==='youtube')return yaz('YouTube’da belgesel aranır ve uygun sonuç oynatılmaya çalışılır.');
    if(x.kind==='local')return yaz('Medya komutu · '+x.value.slice(0,100)+'.');
    return yaz(x.kind==='resume'?'Son araştırmaya devam edilir.':'Yerel işlem raporu açılır.');
  }
  function kumanda(raw){
    const x=izleme(raw);if(!x)return null;
    if(kilit())return 'Komut takibi kilitli.';
    if(x.kind==='preview')return onizle(x.value);
    if(x.kind==='cancelOne')return birak(aktif);
    return durum().text;
  }
  function panel(j,ad){
    const m=window.jarvisMedya;
    if(!m?.openWin)return;
    const w=j.w=m.openWin({type:'web',title:ad});
    m.focus(w);m.maximize(w,true);
    return w;
  }
  function yaz(j,t,L=[]){
    if(!gecerli(j)||!j.w)return;
    const d=document.createElement('div');d.className='mw-r';d.style.whiteSpace='pre-wrap';d.textContent=t;
    j.w.body.replaceChildren(d);addLinks(d,L);
  }
  function sonuc(j,text,durum,links=[],neden=''){
    if(!gecerli(j))return;
    aktif=null;kayit(j.ad,durum,neden);
    window.jarvisGec?.bas?.(j.gk);
    const b=bubble('ai',text);if(links.length)addLinks(b.el,links);
  }
  async function calis(x,j){
    if(!gecerli(j))return;
    const m=window.jarvisMedya,q=x.value;
    if(!pcIs(x))j.evre=({web:'kaynaklar aranıyor',resume:'yeni kaynaklar aranıyor',site:'sayfa kontrol ediliyor',youtube:'belgesel aranıyor'})[x.kind]||j.evre;
    if(x.kind==='web'||x.kind==='resume'){
      const prev=x.kind==='resume'?bellek:null;
      const kon=prev?.q||q;
      const n=window.jarvisNet;
      if(!n?.karsilastir)throw Error('Arama bağlantısı kurulu değil');
      if(n.hastaVar(kon)||hassas(kon))return sonuc(j,'Kişisel bilgi içeren sorguyu dışarı göndermedim.','engellendi');
      panel(j,'Araştırma · '+kon.slice(0,52));yaz(j,'Kaynakları inceliyorum…');
      const r=await n.karsilastir(kon,j.ctl.signal,prev?.seen||[]);
      if(!gecerli(j))return;
      if(!r.rows.length) {
        const msg=prev?'Önceki kaynakların dışında yeni ve uygun bir sonuç bulamadım.':'Okunabilir kaynak bulamadım. Aramayı bağlantıdan sürdürebilirsin.';
        yaz(j,msg,r.links);return sonuc(j,msg,'doğrulanamadı',r.links,'kaynak yok');
      }
      bellek={q:kon,seen:[...(prev?.seen||[]),...r.rows.map(x=>x.u)].slice(-40),t:Date.now()};
      yaz(j,r.text,r.links);
      return sonuc(j,j.w?r.ozet:r.text,r.ok?'kaynaklar okundu':'kısmi',r.links);
    }
    if(x.kind==='site'){
      const w=panel(j,new URL(q).hostname);if(!w)throw Error('Tarayıcı bağlantısı kurulu değil');
      const L=[{url:q,title:'Sitenin kendisini aç'}];
      try{await m.gorunum(w,q,false);}catch{}
      if(!gecerli(j))return;
      if(w.verified&&w.text?.trim())return sonuc(j,'Sayfa ön ekranda. '+w.title,'doğrulandı',L);
      if(!w.sayfa) yaz(j,'Site, uygulama içinde okunamadı. Kendi sekmesinde açabilirsin.',L);
      return sonuc(j,'Sayfanın yüklenmesini doğrulayamadım. Doğrudan bağlantı hazır.','kısmi',L);
    }
    if(x.kind==='youtube'){
      let rows;
      try {rows=await m.ytSearch(q,{anahtarsiz:true});}
      catch {return sonuc(j,'YouTube araması yanıt vermedi. Arama bağlantısı hazır.','başarısız',[{url:'https://www.youtube.com/results?search_query='+encodeURIComponent(q),title:'YouTube’da ara'}],'arama bağlantısı');}
      if(!gecerli(j))return;
      const keys=F(q).split(' ').filter(t=>t.length>2&&!t.startsWith('belgesel'));
      const list=rows.filter(v=>/^[\w-]{11}$/.test(v.id)&&!/(fragman|teaser|shorts|trailer)/.test(F(v.title))&&(!v.sec||v.sec>240)&&keys.every(t=>F(v.title).includes(t)));
      if(!list.length){
        const w=m.ytHome(q);if(w){w.belgesel=true;m.focus(w);m.maximize(w,true);}
        return sonuc(j,'Yeterince yakın bir eşleşme bulamadım. Sonuç listesinden seçebilirsin.','kısmi');
      }
      const w=panel(j,'YouTube · '+q);if(!w)throw Error('Oynatıcı kurulu değil');
      w.belgesel=true;
      for(const v of list.slice(0,3)){
        const r=await m.playYT(v,{w,list,q});if(!gecerli(j))return;
        if(r?.ok&&w.vid===v.id){await m.fullscreen(w,true);return sonuc(j,'▶ '+v.title+' oynatılıyor.','doğrulandı');}
        if(r?.blocked||r?.plain)break;
      }
      return sonuc(j,'Oynatma doğrulanamadı. Oynatıcıya dokunabilir veya YouTube’da açabilirsin.','kısmi',list.slice(0,3).map(v=>({url:'https://www.youtube.com/watch?v='+v.id,title:v.title})));
    }
    if(x.kind==='pcurl'||x.kind==='miracast'||x.kind==='pcvolume'){
      if(typeof pcCall!=='function')throw Error('Bilgisayar yardımcısı kurulu değil');
      const blocked=()=>sonuc(j,'Bilgisayar komutu mevcut otomasyon ayarında gönderilmedi.','engellendi');
      if(engel())return blocked();
      const izin=window.jarvisPolicy?.('pc')==='sor';
      if(izin){
        j.evre='onay bekleniyor';
        const hedef=x.kind==='pcvolume'?'ses %'+q:x.kind==='pcurl'?new URL(q).hostname:j.ad;
        if(!(await confirmAction('Bilgisayara '+hedef+' komutu gönderilsin mi?')))return sonuc(j,'İptal edildi.','iptal');
      }
      if(!gecerli(j))return;
      if(engel())return blocked();
      j.evre='bağlantı bekleniyor';
      const guard={
        check(){if(!gecerli(j)||engel()||(!izin&&window.jarvisPolicy?.('pc')==='sor'))throw Error('Gönderim engellendi.');},
        sending(){guard.check();j.sent=true;j.evre='cihaz yanıtı bekleniyor';}
      };
      if(x.kind==='pcvolume'){
        const r=await pcCall('ses_ayarla',[String(q)],false,guard);
        if(r?.ok!==true||r.data?.ok===false)throw Error('Bilgisayar yanıt vermedi');
        return sonuc(j,'Windows’a %'+q+' için ses komutu gönderildi. Son seviye doğrulanamadı.','kısmi');
      }
      const r=await (x.kind==='pcurl'?pcCall('url',[q],false,guard):pcCall('kisayol',['win+k'],false,guard));
      if(r?.ok!==true||r.data?.ok===false)throw Error('Bilgisayar yanıt vermedi');
      const ok=x.kind==='pcurl'&&r.on===true;
      return sonuc(j,ok?'Windows tarayıcısı ön planda. Sayfanın içeriği ayrıca doğrulanmadı.':x.kind==='miracast'?'Kablosuz ekran seçimi istendi. Televizyon bağlantısı doğrulanmadı.':'Adres gönderildi, pencerenin ön planda olduğu doğrulanmadı.',ok?'ön planda':'kısmi');
    }
  }
  function basla(x){
    if(x.kind==='invalid')return x.value;
    if(x.kind==='private')return 'Beyhan, kişisel bilgi veya özel ağ adresi içeren isteği dışarı göndermedim.';
    if(x.kind==='report')return rapor();
    if(x.kind==='resume'&&(!bellek||Date.now()-bellek.t>1800000))return eski('araştırmaya devam et')||'Hangi araştırmayı sürdüreyim?';
    if(x.kind==='local'){
      if(aktif && /film|dizi|video|oynat/.test(F(x.value)))stop();
      return eski(x.value);
    }
    if(aktif && aktif.kind===x.kind && aktif.value===x.value && gecerli(aktif))
      return aktif.ad+' zaten devam ediyor. Tekrar başlatmadım.';
    if(aktif)stop();
    if(x.kind==='youtube'){window.jarvisMerkez?.videoIptal?.();window.jarvisSinema?.iptal?.();}
    const ad=adlar[x.kind];
    const j=aktif={ad,kind:x.kind,value:x.value,evre:'hazırlanıyor',t:Date.now(),sent:false,ctl:new AbortController(),gk:window.jarvisGec?.al?.()};
    Promise.resolve().then(()=>calis(x,j)).catch(e=>{
      if(!gecerli(j))return;
      if(j.sent)return sonuc(j,'Cihazda sonuç doğrulanamadı. Tekrar göndermeden önce cihazı kontrol et.','doğrulanamadı');
      if(pcIs(x)&&e.message==='Gönderim engellendi.')return sonuc(j,'Komut gönderilmedi. İzin veya oturum değişti.','engellendi');
      const tur=window.jarvisSinema?.neden?.(e.message)?.ad||'Teknik hata';
      const msg=ad+' tamamlanamadı. '+tur+'.';yaz(j,msg);sonuc(j,msg,'başarısız',[],tur);
    }).finally(()=>{if(aktif===j){aktif=null;kayit(j.ad,j.sent?'doğrulanamadı':'iptal');}});
    return x.kind==='web'?'Araştırma için kaynak arıyorum…':x.kind==='youtube'?'Video bulunuyor…':ad+' hazırlanıyor…';
  }
  localCommand=t=>{
    const ctrl=kumanda(t);if(ctrl)return ctrl;
    if(typeof t!=='string'||window.jarvisUltra?.guest?.())return eski(t);
    if(/^(?:(?:ayse|saturn|jarvis) )?(?:dur|iptal|iptal et|vazgectim)$/.test(F(t))){
      if(typeof pcRemoteCall==='function')pcRemoteCall.cancelQueued?.();
      if(aktif)return stop();
    }
    const x=plan(t); if(!x)return eski(t);
    return basla(x);
  };
  // Kilit açıldıktan sonra eski cihaz işi yeniden geçerli hâle gelmesin.
  if(typeof MutationObserver==='function' && typeof document!=='undefined' && document.body){
    const kontrol=()=>{if(kilit()){bellek=null;sonucBellek=null;if(aktif)birak(aktif)}};
    const izleyici=new MutationObserver(kontrol);
    for(const el of [document.body,document.getElementById('lock'),document.getElementById('gate')])
      if(el)izleyici.observe(el,{attributes:true,attributeFilter:el===document.body?['class']:['hidden','class']});
  }
  window.jarvisYurut={kumanda,onizle,durum,plan,hassas,publicUrl,unique,domain,stop,disArac,disIcerik,izinliOkuma};
})();

'use strict';
// Klasik ses, yazı ve CANLI için aynı salt-okunur niyet seçimi. Dış metin komut olarak çalıştırılmaz.
(() => {
  const onceki = localCommand;
  const F = s => fold(String(s)).replace(/['’]/g,'').replace(/[?!.,:]+/g,' ').replace(/\s+/g,' ').trim();
  const ozel = s => /\b(?:hasta\w*|tckn|kimlik\w*|parola\w*|sifre\w*|anahtarim\w*|api anahtar\w*|telefon numara\w*|rehberim\w*|adresim\w*|iban|token|kredi kart\w*)\b|\d{9,}|@/.test(F(s));
  function baslik(t,ad) {
    const i=t.toLocaleLowerCase('tr-TR').indexOf(ad);
    return i<0?ad:t.slice(i,i+ad.length);
  }
  function sec(t0) {
    if (!t0 || window.jarvisUltra?.guest?.()) return null;
    const t=String(window.jarvisAd?.(t0) ?? t0).trim().replace(/^İ/,'i').replace(/^(?:hey\s+)?(?:satürn|saturn|satün|satun|jarvis)[!,:.\s]+/iu,'')
      .replace(/^(?:(?:hadi|lütfen|hemen|bana|bize|şimdi)\s+)+/iu,'').replace(/[.!?]+$/,'').trim();
    const f=F(t);
    if (!f || t.length>220) return null;
    if (/^(?:duyuyor musun beni|sesim geliyor mu|beni duyabiliyor musun)$/.test(f)) return {is:'duy'};
    if (/^(?:tamam )?sorun gun(?:unu|lugunu|lugu) (?:cikar|ac|goster|getir)$/.test(f)) return {is:'yerel',q:'sorun günlüğü'};
    if (/^(?:merhaba|selam)(?: saturn| satun| jarvis)?$/.test(f) && /sat[uü]r?n|jarvis/i.test(t0)) return {is:'selam'};
    if (/^(?:cihazlarima|telefonuma|bilgisayarima|telefonuma ve bilgisayarima|iphoneuma|windows bilgisayarima) baglan$|^(?:cihaz|telefon|bilgisayar) baglantilarini (?:ac|goster|ayarla)$/.test(f)) return {is:'bag'};
    if (/^(?:bagli cihazlarimi|cihaz baglantilarimi|telefon ve bilgisayar baglantilarini|telefonumu ve bilgisayarimi) (?:kontrol et|test et|sina)$/.test(f)) return {is:'yerel',q:'cihaz testi'};
    if (/^(?:bilgisayarimda|windows bilgisayarimda|pcde) .+ (?:ara|arat)$/.test(f) && !ozel(t))
      return {is:'yerel',q:t.replace(/^(?:bilgisayarımda|windows bilgisayarımda|pc['’]?de)\s+/iu,'bilgisayarda ')};
    if (/\b(?:aram[aı]|istemiyorum|oynatma|acma|gosterme|yapma|sakin|iptal|sil|gonder|paylas|satin al|sonra|kaydet|yayinla)\b/.test(f)) return null;
    // Mevcut oynatıcı arşiv ve film motorunu sırayla dener.
    if (/^(?:bir )?film (?:ac|oynat|izlet)$/.test(f)) return {is:'yerel',q:'bir film aç'};
    if (/^(?:bir |bir tane |herhangi bir )?(?:ucretsiz |bedava )?(?:yabanci )?film (?:ac|oynat|izlet|aciver|acar misin|sec ve oynat)$/.test(f)) return {is:'film'};
    if (/\b(?:full hd|1080p?|turkce dublaj|turkce alt ?yazi\w*|on ekrana yansit|ucretsiz bir platformdan)\b/.test(f)
      && !/netflix|jellyfin|youtube|amazon|disney|fragman|bilgisayar|site\w*|\.com|aboneli/.test(f) && !ozel(t)) {
      const ad=t.toLocaleLowerCase('tr-TR')
        .replace(/(?:^|\s)(?:(?:herhangi |ücretsiz |ücretli olmayan )?bir platformdan|ücretsiz|bedava|internetten|direkt|full hd|1080p?|(?:türkçe )?(?:dublaj(?:lı|ını)?|alt ?yazı(?:lı|sını)?)|ya da|yada|veya|olarak|ön ekranda|ön ekrana|hemen)(?=\s|$)/gu,' ')
        .replace(/\s+/g,' ').trim().replace(/\s+(?:bulup |bul ve |bul )?(?:oynat|aç|izlet|yansıt|başlat|göster)(?: ve yansıt)?$/u,'');
      if (/\b(?:ac|oynat|izlet|yansit|baslat|goster)(?: ve yansit)?$/.test(f)) {
        if (/^(?:(?:bir|yabancı|herhangi) )*film$/.test(ad)) return {is:'film'};
        const m=/^([\p{L}\p{N}][\p{L}\p{N} ’'&:.-]{1,68}?) (?:filmini|filmi|film)$/u.exec(ad);
        if (m && !/^(?:bu|o|şu|son|bir|başka|kendi|yarım)\b/u.test(m[1])) return {is:'ad',q:baslik(t,m[1]),dub:f.includes('dublaj'),alt:/altyazi/.test(f)&&!f.includes('dublaj')};
      }
    }
    let m=t.match(/^(?:[iİ]nternetten|[iİ]nternette|webde|web['’]de|google['’]?da)\s+(.{2,160}?)\s+(?:araştır|ara|bul|bulup|araştırıp|araştır ve|bul ve)(?:\s+(?:(?:önüme|ön ekrana|ekrana|ön ekranda) )?(?:koy|getir|yansıt|göster|çıkar))?$/iu);
    if (m && !/\b(?:film\w*|belgesel\w*|dizi\w*|muzik|sarki|video\w*|gorsel\w*|fotograf\w*|resim\w*)\b/.test(f)) return ozel(m[1]) ? {is:'ozel'} : {is:'web',q:m[1]};
    m=t.match(/^(?:tasarım zekânı kullan(?:arak)?[, ]+|tasarım zekanı kullan(?:arak)?[, ]+)?(.{2,118}?)\s+(?:için\s+)?(?:bir )?(logo|afiş|poster|infografik|instagram gönderisi|sunum kapağı|youtube kapağı|kartvizit)(?:i|ı|sı)?\s+(?:tasarla|hazırla|oluştur|yap)(?: ve (?:ön )?ekrana yansıt)?$/iu);
    if(m) return ozel(m[1]) ? {is:'ozel'} : {is:'tasarim',q:m[2]+' tasarla. Konu: '+m[1]};
    return null;
  }
  let arama, cizim;
  function bildir(text, links) {
    const b=bubble('ai',text);
    if (links?.length) addLinks(b.el,links);
  }
  function ara(q) {
    if (!window.jarvisNet?.cevapla) return 'Arama modülü yüklenemedi. Sayfayı yenile.';
    const m=window.jarvisMedya;
    if (arama?.w && !arama.w.closed) m?.closeWin?.(arama.w);
    const w=m?.openWin?.({type:'web',title:'Araştırma · '+q.slice(0,58)});
    const k=arama={w};
    const yaz=(s,links=[])=>{
      if (!w) return;
      const d=document.createElement('div');d.className='mw-r';d.style.whiteSpace='pre-wrap';
      d.textContent=s;w.body.replaceChildren(d);addLinks(d,links);
    };
    if(w){m.focus(w);m.maximize(w,true);yaz('Kaynaklar aranıyor…');}
    Promise.resolve().then(()=>window.jarvisNet.cevapla(q)).then(r=>{
      if(k!==arama || w?.closed || window.jarvisUltra?.guest?.()) return;
      const links=(r?.links||[]).filter(l=>/^https:\/\//i.test(l.url)).slice(0,6);
      if(!r?.text || !links.length) throw Error('sonuç yok');
      yaz(r.text,links);bildir(w ? links.length+' kaynak ön ekranda. '+r.text.slice(0,170) : r.text,links);
    }).catch(()=>{
      if(k!==arama || w?.closed || window.jarvisUltra?.guest?.()) return;
      const s='Kaynaklı sonuç alamadım. Arama bağlantısını veya sorguyu kontrol et.';
      yaz(s);bildir(s);
    }).finally(()=>{if(k===arama) arama=null;});
    return '🔎 “'+q+'” için kaynak arıyorum.';
  }
  function calistir(x) {
    if(x.is==='duy') return 'Evet, mesajın bana ulaştı.';
    if(x.is==='selam') return 'Merhaba, buradayım. Ne yapalım?';
    if(x.is==='ozel') return 'Özel bilgi içerebilecek metni göndermedim. Kişisel bilgileri çıkarıp tekrar deneyebilirsin.';
    if(x.is==='yerel') return onceki(x.q);
    if(x.is==='bag'){
      if(!document.querySelector('[data-p="link"]')) return 'Bağlantı paneli yüklenmedi. Sayfayı yenile.';
      openDrawer('link');return 'Bağlantı paneli açık. Windows için Bilgisayar yardımcısını, iPhone için Kestirmeler’i kullan. Durumu görmek için “cihaz testi” de.';
    }
    if(x.is==='film') return window.jarvisSinema.serbestFilm();
    if(x.is==='ad') return window.jarvisSinema.komut(x.q+' filmini ücretsiz '+(x.alt?'Türkçe altyazılı ':x.dub?'Türkçe dublaj ':'')+'aç');
    if(x.is==='web') return ara(x.q);
    if(x.is==='tasarim'){
      const st=window.jarvisStage;
      if(!st?.design || !st?.showDesign) return 'Tasarım modülü yüklenemedi. Sayfayı yenile.';
      const k=cizim={};
      Promise.resolve().then(()=>st.design(x.q)).then(d=>{
        if(k!==cizim || window.jarvisUltra?.guest?.()) return;
        if(!d) throw Error('boş');
        st.showDesign(d);
      }).catch(()=>{if(k===cizim&&!window.jarvisUltra?.guest?.()) bildir('Tasarımı oluşturamadım. Bağlantıyı ve model kotasını kontrol et.');})
        .finally(()=>{if(k===cizim)cizim=null;});
      return '🎨 Tasarım hazırlanıyor…';
    }
  }
  localCommand=t=>{
    if ((arama || cizim) && /^(?:saturn )?(?:dur|iptal|iptal et|vazgectim)$/.test(F(window.jarvisAd?.(t)??t))) {
      const w=arama?.w;arama=cizim=null;if(w&&!w.closed)window.jarvisMedya?.closeWin(w);
      return onceki(t) || 'Bekleyen sonucu göstermeyeceğim.';
    }
    const x=sec(t);if(!x)return onceki(t);
    try {return calistir(x) ?? onceki(t);} catch {return 'İşlemi başlatamadım. “Sistem tanısı” ile bağlantıyı kontrol edebilirsin.';}
  };
  window.jarvisIstek={sec};
})();

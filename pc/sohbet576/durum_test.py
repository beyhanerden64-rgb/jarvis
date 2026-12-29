"""Sınırlı senaryolarda hesap, belirsizlik, konu geçişi ve geçmiş temizleme."""
from pathlib import Path
import sys
from datetime import datetime,timedelta
sys.path.insert(0,str(Path(__file__).resolve().parent))
from durum import scenario
from sohbet import Chat,tr
class Offline:
    def dialogue(self,*args):raise AssertionError(args[-1])
count=reject=0
def check(*pairs):
    global count
    c=Chat(Offline())
    for q,a in pairs:
        rows,r=c.respond(q)
        assert not rows and r and tr(r[0])==tr(str(a)),(q,r,a)
        count+=1
    c.clear()
    assert not c.history and not c.review_history
def decline(*lines):
    global reject
    assert scenario(lines) is None,lines
    reject+=1
for h in range(24):
    for m in [0,17,59]:
        for d in [1,37,96,719]:
            start=datetime(2026,1,4,h,m)
            end=start+timedelta(minutes=d)
            check((f"Ders saat {h}:{m:02d} başlayıp {d} dakika sürüyor. Kaçta biter?",end.strftime('%H:%M')),
                  ("Başlangıcı on dakika öne aldılar. Bitiş saati kaç?",(end-timedelta(minutes=10)).strftime('%H:%M')),
                  ("Bitişten 5 dakika sonra saat kaç olur?",(end-timedelta(minutes=5)).strftime('%H:%M')))
for a in range(2,15):
    for u in range(2,11):
        check((f"{a} kutu var, her kutuda {u} silgi var. Kaç silgi var?",a*u),
              ("Bir kutuyu verdim. Kaç silgi kaldı?",(a-1)*u),
              ("İki silgi ayırdım. Kaç silgi kaldı?",(a-1)*u-2))
for k in range(1,41):
    check((f"F salonu 40, G salonu 25 ve P salonu 5 kişilik. {k} kişiye uygun en küçük salon hangisi?",'P' if k<=5 else 'G' if k<=25 else 'F'))
for i in range(4):
    for op,decision in [('iki anahtar da',i==3),('en az bir anahtar',i!=0)]:
        s=['kapalı','açık']
        check((f"Işık {op} açıksa yanıyor. Z {s[i//2]}, H {s[i%2]}. Işık yanıyor mu?",'evet' if decision else 'hayır'),
              ("Her iki anahtarı kapattım. Işık yanıyor mu?",'hayır'))
check(("Listede sırasıyla ipek, ışık, çay, gül, ördek, gaz ve cam var. Listeyi alfabetik sırala. İkinci kelimeyi yaz.",'çay'),
      ("Beşinci kelimeyi yaz.",'ışık'),("Altıncı kelimeyi yaz.",'ipek'))
check(("Sırasıyla ödül, göz, gül ve ğa yazılı. Kelimeleri alfabetik sırala. Üçüncü kelimeyi yaz.",'ğa'))
check(("Efe Cem'den sonra geldi. Can Efe'den sonra geldi. Sonuncu kim?",'can'),
      ("Birinci kim?",'cem'))
check(("Önce yeşil, ardından gri kartı dizdim. Son kart hangi renk?",'gri'),
      ("Son kartı aldım. Alınan kart hangi renk?",'gri'),
      ("Aldığım kartı sıranın başına koydum. İlk kart hangi renk?",'gri'))
check(("Dünkü dersin başlığı Gezi, bugünkü Oyun. Dünkü başlık ne?",'gezi'),
      ("Bugünkü başlık Bahar oldu. Bugünkü başlık ne?",'bahar'),
      ("Film 23:55'te başlayıp on dakika sürer. Bitiş saati ne?",'00:05'))
base="Tur 08:30'da başlayıp 60 dakika sürer. Bitiş saati ne?"
for bad in ['Başlangıcı ertelemedim. Kaçta biter?','Hava nasıl?','Bitiş saati ne? Saat kaç?',
            'Bitişten 1441 dakika sonra saat kaç?', 'Bitişten 5 dakika önce saat kaç? Bilgisayarı aç.',
            'Başlangıcı üç dakika erteledim, galiba. Kaçta biter?', 'x'*241]:
    decline(base,bad)
for bad in ["Salon 10:30 başlayıp 60 dakika sürer. Kaçta biter?", "Tur 24:30 başlayıp 10 dakika sürer. Kaçta biter?",
            "Ders 01:60 başlayıp 20 dakika sürer. Kaçta biter?", "Ders 01:55 başlayıp 0 dakika sürer. Kaçta biter?",
            "Cem Efe'den önce geldi. Efe Cem'den önce geldi. Birinci kim?",
            "Cem Efe'den önce geldi. Naz Efe'den önce geldi. Birinci kim?",
            "Z salonu 10, G salonu 10 kişilik. 10 kişiye yeten en küçük salon hangisi?",
            "Z salonu 10, Z salonu 12 kişilik. 10 kişiye yeten en küçük salon hangisi?",
            "Z salonu 10, G salonu 9 kişilik. 11 kişiye yeten en küçük salon hangisi?",
            "Sırasıyla kış ve yaz var. Ortadaki kelimeyi yaz.",
            "İki koli var, her kolide üç top var. Yedi top verdim. Kaç top kaldı?",
            "İki koli var, her kutuda üç top var. Kaç top kaldı?",
            "Lamba iki anahtar da açıksa yanıyor. A açık, A kapalı. Lamba yanıyor mu?",
            "Önce sarı, sonra yeşil kartı koydum. Üçüncü kart hangi renk?"]:
    decline(bad)
decline(base,'Başka bir konuya geçelim.','Kaçta biter?')
decline('Kaçta biter?')
print('DURUM',count,'yanıt,',reject,'çekimser')
newstart=count
rejectstart=reject
for compass,cycle in [('kuzeye','kuzey doğu güney batı'),('doğuya','doğu güney batı kuzey'),('batıya','batı kuzey doğu güney'),('güneye','güney batı kuzey doğu')]:
    for k in range(1,9):
        values=cycle.split()
        check((f"Başlangıçta {compass} dönüğüm. Sağa {90*k} derece döndüm. Yönüm ne?",values[k%4]),
              ('Sola çeyrek tur döndüm. Hangi yöne dönüğüm?',values[(k-1)%4]),
              ('Saat yönünün tersine yarım tur döndüm. Yönüm nedir?',values[(k+1)%4]))
for n in range(1,141):
    vals=['zemin','yaprak','toprak','fidan']
    check((f"Dizide sırayla zemin, yaprak, toprak ve fidan desenleri tekrar ediyor. {n}. desen ne?",vals[(n-1)%4]),
          (f"İlk 3 deseni sildim. Kalan kısmın {n}. deseni nedir?",vals[(n+2)%4]))
for a in range(1,11):
    for b in range(2,9):
        check((f"Giriş öğrenciler için {a}, öğretmenler için {b} TL. {b} öğretmen ile {a} öğrenci için kaç TL tutar?",b*b+a*a),
              ('Gruptan iki öğretmen ayrıldı. Yeni tutar kaç TL?',(b-2)*b+a*a),
              ('Gruba bir öğretmen eklendi. Toplam kaç lira oldu?',(b-1)*b+a*a))
for owner in ('Bora','Mina','Arda','Aras','Işıl'):
    for item,poss,acc in [('top','topunu','topu'),('kamera','kamerasını','kamerayı'),('kalem','kalemini','kalemi'),('kitap','kitabını','kitabı')]:
        # Sesliyle biten isimlerde ilk ve sonraki nesne çekimi farklı.
        check((f"{owner} {poss} Efe’ye emanet verdi. {item} kimde?",'efe'),
              (f"Efe {acc} Tuna'ya teslim etti. {item} kime ait?",owner),
              (f"Tuna {acc} sahibine iade etti. {item} şimdi kimde?",owner))
for bad in ['Batıya bakıyorum. Çeyrek tur döndüm. Yönüm ne?',
            'Doğuya dönüğüm. Sola 91 derece döndüm. Yönüm ne?',
            'Doğuya dönüğüm. Sağa 90 derece dönmedim. Yönüm ne?',
            'Sağa çeyrek tur döndüm. Yönüm ne?',
            'Şeritte ay ve gün desenleri tekrarlanıyor. 0. desen ne?',
            'Şeritte ay ve gün desenleri tekrarlanıyor. İlk desen taş. 3. desen ne?',
            'Şeritte ay ve gün desenleri tekrarlanıyor. 4. renk ne?',
            'Şeritte ay ve gün desenleri tekrarlanıyor. Son desen ne?',
            'Cem topunu Cem’e ödünç verdi. Top kimde?',
            'Cem topunu Can’a ödünç verdi. Efe topu Asya’ya teslim etti. Top kimde?',
            'Cem topunu Can’a ödünç verdi. Can topu Asya’ya iade etti. Top kimde?',
            'Cem topunu Can’a ödünç verdi. Kitap kimde?',
            'Giriş çocuklar için 7, çocuklar için 5 lira. İki çocuk ve üç öğrenci için kaç lira?']:
    decline(bad)
ticket='Biletler öğrenciler için 2, yetişkinler için 3 TL. 1 öğrenci ve 2 yetişkin için kaç TL?'
decline(ticket,'Üç yetişkin ayrıldı. Toplam kaç lira?')
decline(ticket,'Toplam 9 lira indirim yapıldı. Son tutar kaç TL?')
decline(ticket,'Toplam 2 lira indirim yapıldı. İki öğrenci ayrıldı. Son tutar kaç TL?')
print('DONUS',count-newstart,'yanıt,',reject-rejectstart,'çekimser')
check(("Doruk saatini Cem’e emanet verdi. Saat kimin?",'doruk'),
      ("Cem saati Pınar’a teslim etti. Saat şimdi kimde?",'pınar'),
      ("Pınar saati sahibine geri verdi. Saat kimde?",'doruk'))
decline("Doruk saatini Cem’e verdi. Saat kimin?")
decline("Doruk saatini Cem’e ödünç verdi. Saç kimde?")
class Partial:
    def __init__(self,broken,error):self.broken=broken;self.error=error;self.calls=[]
    def dialogue(self,role,memory,q):
        self.calls.append((role,list(memory)))
        if role in self.broken:raise self.error('kesinti')
        return dict(text=role+' yanıtı',data=dict(model=role,digest=role*8))
for error in (ValueError,TimeoutError,OSError,RuntimeError):
    for bad in ['plan','check']:
        good='check' if bad=='plan' else 'plan'
        pc=Partial([bad],error)
        c=Chat(pc)
        q='Başlıktaki sözcük deniz olsun.'
        rows,r=c.respond(q,True)
        assert not r and len(rows)==1 and rows[0][0]==good
        assert [x[0] for x in pc.calls]==['plan','check']
        pc.broken=[]
        rows,r=c.respond('Sözcük neydi?',True)
        assert len(rows)==2
        assert dict(pc.calls[2:])=={bad:[(q,None)],good:[(q,good+' yanıtı')]}
        c.clear()
        pc.broken=[bad]
        rows,r=c.respond('Batıya bakıyorum. Sağa 90 derece döndüm. Yönüm ne?',True)
        assert len(rows)==1 and rows[0][0]==good and r[0]=='kuzey'
        pc.broken=['plan','check']
        c.clear()
        try:c.respond(q,True)
        except ValueError:pass
        else:raise AssertionError('Eksik yanıt onaylandı')
        assert not c.history and not c.review_history
        pc.calls=[]
        try:c.respond(q)
        except error:pass
        else:raise AssertionError('Tekil istek ikinci modele gönderildi')
        assert len(pc.calls)==1
print('PASS 8 tekil arıza senaryosu, ayrı geçmişler, yerel sonuç, iki hata, yalnız tek model ve ekli sözcükler')
# Yeni değişkenlerle çözümleme. Cevap hiçbir modele gönderilmemeli.
from sohbet import answer_key
from mantik import days,rank
from durum import scenario
class NoCall:
    def dialogue(self,*args):raise AssertionError('Beklenmeyen model isteği '+str(args[-1]))
def flow(*steps):
    global context_count
    c=Chat(NoCall())
    for ask,expected in steps:
        rows,rule=c.respond(ask)
        assert not rows and rule and answer_key(rule[0])==answer_key(str(expected)),(ask,expected,rule)
        context_count+=1
context_count=0
for start in range(7):
    for days_ahead in [1,2,3,5,6,7,11,17,29,35,43]:
        flow((f"Dün {days[start]} ise öbür gün hangi gün?",days[(start+3)%7]),
             (f"O günden {days_ahead} gün önce hangi gündü?",days[(start+3-days_ahead)%7]),
             ("Bugünden iki gün sonrası hangi gün?",days[(start+3)%7]))
for m in [1,5,11,25,41,77,110]:
    for t in range(0,1440,59):
        def clock_minutes(v):return (datetime(2025,1,1)+timedelta(minutes=v)).strftime('%H:%M')
        flow((f"Vapur her {m} dakikada bir kalkar. İlk sefer {clock_minutes(t)}. İkinci sefer saat kaçta?",clock_minutes(t+m)),
             ("Üçüncü sefer iptal edildi. İkinci seferden sonraki kalkış saati ne?",clock_minutes(t+3*m)),
             ("İlk seferle bu sefer arasında kaç dakika geçer?",3*m))
for i in range(1,55):
    flow((f"İpek {i} yaşında. Aras İpek’ten {i} yaş büyük. Aras kaç yaşında?",2*i),
         ("Üç yıl sonra yaşları toplamı kaç olur?",3*i+6),
         ("O zaman yaş farkı kaç olur?",i))
for left in [0,1,2,3,5,8,12,16,22]:
    for right in [2,7,14,25,34]:
        flow((f"Bir dolapta D bölümünde {left} kutu var, M bölümünde {right} kutu var. Toplam kaç kutu var?",left+right),
             (f"M bölümünden D bölümüne {right//2} kutu geçirdim. D bölümünde kaç kutu kaldı?",left+right//2),
             ("M bölümünden bir kutu alındı. İki bölümde toplam kaç kutu kaldı?",left+right-1))
negative=[
 ["Efe 8 yaşında. Cem Efe’den 9 yaş küçük. Cem kaç yaşında?"],
 ["Efe 8 yaşında. Cem Efe’den beş yaş büyük. 9 yıl önce yaş farkı kaçtı?"],
 ["Emel 15 yaşında. Ece Emel’den 3 yaş büyük. O tarihte yaşları toplamı kaç?"],
 ["Emel 15 yaşında. Ece Emel’den 3 yaş büyük. İsmail kaç yaşında?"],
 ["Emel 15 yaşında. Ece Emel’den 3 yaş büyük. Ece Emel’den 6 yaş büyük. Ece kaç yaşında?"],
 ["Servis her 15 dakikada bir kalkıyor. İlk sefer 24:10. İkinci kalkış saat kaçta?"],
 ["Otobüs her 0 dakikada bir kalkar. İlk kalkış 07:00. Üçüncü sefer saat kaçta?"],
 ["Tren her 5 dakikada bir kalkıyor. İlk kalkış 08:45. İlk tren iptal edildi. İkinci sefer saat kaçta?"],
 ["Tren her 5 dakikada bir kalkıyor. İlk kalkış 08:45. Üçüncü otobüs kaçta kalkar?"],
 ["Tren her 5 dakikada bir kalkıyor. İlk kalkış 08:45. İkinci sefer iptal edilmedi. İkinci sefer saat kaçta?"],
 ["Dün pazar ise bugün hangi gün?","Sohbeti değiştirelim.","Hangi gün?"],
 ["Yarın cuma değilse dün hangi gündü?"],
 ["Dün çarşamba ise bugün hangi gün? Yarın ne?"],
 ["A bölümü boş, B bölümünde 3 top var. B bölümünden A bölümüne 4 top koydum. Toplam kaç top var?"],
 ["A bölümü boş, B bölümünde 3 top var. B bölümünden A bölümüne 2 kutu koydum. Toplam kaç top var?"],
 ["A bölümü boş, B bölümünde 3 top var. B bölümünden B bölümüne 2 top koydum. Toplam kaç top var?"],
 ["A bölümü boş, A bölümünde 2 kalem var. Toplam kaç kalem var?"],
 ["A bölümü boş, B bölümünde 3 top var. D bölümünde kaç top kaldı?"],
 ["A bölümü boş, B bölümünde 3 top var. A kaç top fazla içeriyor?"]]
for lines in negative:assert not scenario(lines),lines
print('SUREC',context_count,'yanıt ve',len(negative),'çekimser')
old_count=context_count
for n in range(2,30):
    flow((f"Ayla {2*n} yaşında ve Mete ondan {n} yaş küçük. Mete kaç yaşında?",n),
         (f"{n-1} sene geriye gidersek yaşları toplamı kaç eder?",n+2),
         ("Peki o zaman aralarında kaç yaş vardı?",n))
    flow((f"R sepetinde {n}, T sepetinde {n+2} elmam var. Hepsi kaç elma?",2*n+2),
         ("T’den R’ye bir tane taşıdım. Artık ikisinde eşit sayıda elma mı var?","evet"),
         (f"R’den {n} tane aldım. R’de kaç elma kaldı?",1))
    flow((f"İlk tren 23.55’te kalkıyor, sonra {n} dakikada bir tren var. İkincisi kaçta?",clock_minutes(1435+n)),
         ("Üçüncüyü iptal etmişler. İkinciyi kaçırırsam en erken kaçta binebilirim?",clock_minutes(1435+3*n)),
         ("İlk trenden beri kaç dakika geçmiş olur?",3*n))
    flow((f"Bugünün {days[n%7]} olduğunu varsay. Dün günlerden neydi?",days[(n-1)%7]),
         (f"Buna {n} gün eklersek hangi güne geliriz?",days[(2*n-1)%7]),
         (f"Bugünden {n} gün geriye gidersem hangi gün çıkar?",days[0]))
bad=[
 "Ayla 8 yaşında ve Mete ondan dokuz yaş küçük. Mete kaç yaşında?",
 "Ayla 13 yaşında ve Ayla ondan üç yaş küçük. Ayla kaç yaşında?",
 "Ayla 13 yaşında ve Mete ondan üç yaş küçük değil. Mete kaç yaşında?",
 "İlk tren 23:55'te kalkıyor, sonra 5 dakikada bir vapur var. İkincisi kaçta?",
 "İlk tren 23:55'te kalkıyor, sonra 0 dakikada bir tren var. İkincisi kaçta?",
 "İlk tren 23:55'te kalkıyor, sonra 5 dakikada bir tren var. İkinciyi iptal etmediler. İkincisi kaçta?",
 "Bugünün cuma olduğunu varsay. Buna iki gün eklersek hangi güne geliriz?",
 "Bugünün cuma olmadığını varsay. Dün günlerden neydi?",
 "A kutusunda 3, B kutusunda 2 kalemim var. A’dan B’ye beş tane koydum. Hepsi kaç kalem?",
 "A kutusunda 3, B kutusunda 2 kalemim var. A’dan A’ya bir tane koydum. Hepsi kaç kalem?",
 "A kutusunda 3, B kutusunda 2 kalemim var. B’den bir elma aldım. B’de kaç kalem kaldı?",
 "A kutusunda 3, B kutusunda 2 kalemim var. C’den bir tane aldım. B’de kaç kalem kaldı?"]
for q in bad:assert scenario([q]) is None,q
print('GUNLUK',context_count-old_count,'yanıt ve',len(bad),'çekimser')
extra_start=context_count
for n in range(1,21):
    flow((f"Kuzenim benden {n} yaş daha küçük, ben {n+25} yaşındayım. Kuzenim kaç yaşında?",25),
         (f"{n} yıl evvel ikimizin yaşlarının toplamı kaçtı?",50-n),
         ("Şu andan beş sene sonra aramızdaki yaş farkı kaç olur?",n))
    anchor=days[n%7]
    ending='den' if anchor in ('pazartesi','perşembe') else 'dan'
    flow((f"Yarın {days[n%7]} diyelim. Dün günlerden neydi?",days[(n-2)%7]),
         (f"Dünden itibaren {n} gün geçsin. Hangi gündeyiz?",days[(n-2+n)%7]),
         (f"Başlangıçtaki {anchor}{ending} iki gün gerisi hangi gün?",days[(n-2)%7]))
    flow((f"Akşam altıdan itibaren her {n} dakikada bir tren var. 18:30’dan sonraki ilk tren saat kaçta?",clock_minutes(18*60+((30//n)+1)*n)),
         ("O tren iptal oldu. Sonrakine binersem kaçta giderim?",clock_minutes(18*60+((30//n)+2)*n)),
         ("İlk trenle bu sefer arasında kaç dakika geçer?",((30//n)+2)*n))
    flow((f"Kutuda {3*n} kitap vardı, sepette de {n}. Toplam kaç kitabım var?",4*n),
         (f"Kutudan {n} kitabı sepete taşıdım. Sayıları eşit mi?",'evet'),
         ("Sepettekilerin yarısını verdim. Kutuyla sepette toplam kaç kitap kaldı?",3*n))
bad=[
 'Ablam benden 5 yaş küçük, ben 20 yaşındayım. Ablam kaç yaşında?',
 'Kardeşim benden 7 yaş küçük, ben 6 yaşındayım. Kardeşim kaç yaşında?',
 'Kuzenim benden iki yaş büyük, ben dokuz yaşındayım. On yıl evvel ikimizin yaşlarının toplamı kaçtı?',
 'Sabah yirmiden itibaren her üç dakikada bir servis var. 21:06’dan sonraki ilk servis kaçta?',
 'Sabah yediden itibaren her sıfır dakikada bir servis var. 09:11’den sonraki ilk servis kaçta?',
 'Sekizden itibaren her beş dakikada bir tren geçiyor. 07:10’dan sonraki ilk tren kaçta?',
 'Sabah yediden itibaren her iki dakikada bir tren var. 08:25’ten sonraki ilk otobüs kaçta?',
 'Dün pazardı diyelim. Başlangıçtaki cumadan iki gün gerisi hangi gün?',
 'Dün perşembe değildi diyelim. Yarın günlerden ne?',
 'Kutuda 3 bilye, sepette de 4 var. Toplam kaç bilye var?',
 'Kutuda 5 kalem var, sepette de 4. Kutudakilerin yarısını verdim. Toplam kaç kalem kaldı?',
 'Kutuda 5 kalem var, sepette de 4. Kutudan 7 kalem sepete bıraktım. Sayıları eşit mi?',
 'Kutuda 5 kalem var, sepette de 4. Kutudan 2 silgi sepete taşıdım. Sayıları eşit mi?',
 'Kutuda 5 kalem var, sepette de 4. Kutudan 2 kalem masaya taşıdım. Sayıları eşit mi?']
for q in bad:assert scenario([q]) is None,q
print('BUGUN',context_count-extra_start,'yanıt ve',len(bad),'çekimser')

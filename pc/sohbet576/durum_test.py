"""Sınırlı senaryolarda hesap, belirsizlik, konu geçişi ve geçmiş temizleme."""
from pathlib import Path
import sys
from datetime import datetime,timedelta
sys.path.insert(0,str(Path(__file__).resolve().parent))
from durum import scenario
from sohbet import Chat,tr
class Offline:
    def dialogue(self,*args):raise AssertionError('Model çağrıldı')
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

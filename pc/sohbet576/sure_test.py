"""Kesirli süre dönüşümleri. Tarayıcı, model, ağ veya cihaz komutu kullanılmaz."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from sohbet import Chat,sure
from fractions import Fraction
class Null:
    def local_model(self,*args,**kw):
        raise AssertionError('Hesap için modele gidildi')
cases=[('2 saatin yarısı kaç dakika eder?','60 dakika'),('İki saatin yarısı kaç dakika?','60 dakika'),
       ('On iki günün dörtte biri kaç saat?','72 saat'),('90 dakikanın üçte ikisi kaç saniye?','3600 saniye'),
       ('Bir buçuk saatin yarısı kaç dakika?','45 dakika'),('1,5 saatin yarısı kaç dakika?','45 dakika'),
       ('İki buçuk günün beşte ikisi kaç saat?','24 saat'),('Yirmi beş dakikanın beşte biri kaç saniye?','300 saniye'),
       ('Kırk beş dakika kaç saniye?','2700 saniye'),('Yirmi üç saat kırk beş dakika kaç dakika?','1425 dakika'),
       ('Doksan dokuz saniyenin üçte biri kaç saniye?','33 saniye'),('On dört gün kaç saat?','336 saat'),
       ('Üç günün yarısı kaç gün?','3/2 gün'),('Bir günün yarısı kaç dakika?','720 dakika')]
c=Chat(Null())
for q,result in cases:
    assert c.answer(q)[0][1]==result,q
for q in ['İki saat sonra hatırlat','yirmi on dakika kaç saniye','iki bir saat kaç dakika','on sıfır saat kaç gün',
          'buçuk saatin yarısı kaç dakika','yarım buçuk saatin yarısı kaç dakika','saat kaç dakika',
          '2 saat 5 saat kaç dakika','üç gün sonra alarm kur','1,2,3 saatin yarısı kaç dakika']:
    assert sure(q) is None,q
n=0
for label,base in [('saniyenin',1),('dakikanın',60),('saatin',3600),('günün',86400)]:
 for part,value in [('yarısı',Fraction(1,2)),('çeyreği',Fraction(1,4)),('üçte ikisi',Fraction(2,3)),('beşte dördü',Fraction(4,5))]:
    for i in (0,1,2,9,59,60,79,90,999999):
        s=f'{i} {label} {part} kaç dakika?'
        assert sure(s)==f'{i*base*value/60} dakika',s
        n+=1
print('PASS',len(cases),'sözlü ve sayısal örnek, 10 alakasız ya da hatalı girdi ve',n,'hesap karşılaştırması')

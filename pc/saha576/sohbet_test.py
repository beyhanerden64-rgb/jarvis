import sys,time
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from sohbet import Chat,sure,tr,isolated
with isolated() as pc:
 c=Chat(pc)
 tests=[('Bir günün dörtte biri kaç saat?','6 saat'),('Saatin üçte ikisi kaç dakika?','40 dakika'),('Bir saat otuz dakika kaç dakika eder?','90 dakika'),('İki buçuk dakika kaç saniyedir?','150 saniye'),('Bir saatin dörtte üçü kaç dakika?','45 dakika'),('Saat 10.40 ile 11.55 arasında kaç dakika var?','75 dakika'),('Gece 23.50 ile sonraki gün 00.20 arasında kaç dakika geçer?','30 dakika'),('İki gün kaç saattir?','48 saat'),('09.30 ile 11.15 arasındaki süre kaç dakika?','105 dakika'),('2 saat 15 dakika kaç dakika?','135 dakika'),('0,5 saat kaç saniye?','1800 saniye'),('7 dakika kaç saniye?','420 saniye'),('1 gün 5 saat 2 dakika kaç dakika?','1742 dakika'),('23:59 ile sonraki gün 00:01 arasında kaç dakika?','2 dakika')]
 for q,expect in tests:
    assert c.answer(q)[0][1]==expect,(q,c.answer(q))
 assert len(c.history)==3
 assert sure('Saat 24.80 ile 11.35 arasında kaç dakika var?')=='Saat veya dakika geçersiz.'
 assert sure('Saat 23.50 ile 00.20 arasında kaç dakika var?').endswith('?')
 assert sure('5 dakika sonra hatırlatma') is None
 print('PASS time 14 + 3 boundaries')
 if '--models' in sys.argv:
    c.history.clear()
    for i,(q,want) in enumerate([('İki kutum var. Biri mavi, diğeri sarı. Mavi olanı seçtim. Seçtiğim renk ne? Tek sözcük yaz.','mavi'),('İlk seçimim hangi renkti? Sadece rengi yaz.','mavi'),('Şimdi sarı olanı seçiyorum. Son seçimim hangi renk? Tek sözcük yaz.','sari')]):
        start=time.monotonic();r=c.answer(q,True)
        assert len(r)==2 and r[0][2] and r[1][2] and r[0][2]!=r[1][2]
        print('DIALOG',i+1,[v[0] for v in r],[tr(v[1])==want for v in r],round(time.monotonic()-start,2),flush=True)
    assert len(c.history)==3
    c.history.clear()
    assert not c.history
    print('PASS two separate models, 3 turns, 6 replies, context cleared')

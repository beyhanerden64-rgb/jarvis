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
 class Probe:
    def local_model(self,prompt,review):
        if 'İkinci deneme' in prompt:
            assert ('KIRMIZI' in prompt)==(review=='plan')
            assert ('MAVİ' in prompt)==(review=='check')
        return {'text':'KIRMIZI' if review=='plan' else 'MAVİ','data':{'model':review,'digest':review}}
 probe=Chat(Probe())
 probe.answer('İlk deneme',True);probe.answer('İkinci deneme',True)
 probe.clear();assert not probe.history and not probe.review_history
 print('PASS İki modelin önceki yanıtları birbirine karışmadı, iki bellek de temizlendi.')
 long='En başta verilen bilgi kaybolmasın. '+'Nokta. '*12+'Sondaki belirteç.'
 class Full:
    def local_model(self,prompt,review):
        assert len(prompt)<=600
        if 'devam sorusu' in prompt:assert long in prompt
        return {'text':'Tamam','data':{'model':review,'digest':review}}
 full=Chat(Full())
 for _ in range(5):full.answer('x'*240,True)
 full.answer(long,True);full.answer('devam sorusu',True)
 print('PASS 600 karakter sınırı, tam konuşma turları ve son bilgi korundu')
 if '--models' not in sys.argv:sys.exit(0)
 cases=[
 [('Kutu mavi, kalem sarı. Kutunun rengi ne? Tek kelime.', 'mavi'),('Peki kalemin rengi neydi? Tek kelime.', 'sari'),('Kutuyu şimdi yeşile boyadım. Son rengi ne? Tek kelime.', 'yesil')],
 [('Badem, Limon ve Elma bir sırada. Limon ortada. Badem ilk. Sonuncu kim? Tek kelime.','elma'),('İlk ve son yer değiştirdi. İlk kim oldu? Tek kelime.','elma'),('Peki ortada kim kaldı? Tek kelime.','limon')],
 [('Bir rafta yedi kitap var, iki kitap alındı. Rafta kaç kitap kaldı? Yalnız rakam yaz.','5'),('Aynı rafa üç kitap eklendi. Şimdi kaç kitap var? Yalnız rakam yaz.','8'),('Raftaki kitap sayısının yarısını rakamla yaz.','4')],
 [('Bugün pazartesi. İki gün sonrası hangi gün? Tek kelime.','carsamba'),('Bugün hâlâ pazartesi. Dün hangi gündü? Tek kelime.','pazar'),('Pazartesiden tam bir hafta sonrası hangi gün? Tek kelime.','pazartesi')]
 , [('Selin bir bahçeye papatya, Bora ise başka bir bahçeye lale dikti. Bora ne dikti? Tek kelime yaz.', 'lale'),('Selin ne dikmişti? Tek kelime yaz.', 'papatya'),('Laleyi kim dikti? Yalnız ismi yaz.', 'bora')],
 [('Masanın üstünde iki yeşil, dört beyaz bardak var. Toplam kaç bardak var? Yalnız rakam yaz.','6'),('Beyaz bardaklardan birini kaldırdım. Kaç beyaz bardak kaldı? Yalnız rakam yaz.','3'),('Şimdi masada toplam kaç bardak var? Yalnız rakam yaz.','5')]
 ]
 import json,re
 ids=None;score=[0,0];together=0
 for i,series in enumerate(cases):
    c.clear()
    for j,(question,expected) in enumerate(series):
        start=time.monotonic();rows=c.answer(question,True)
        ds=[r[2] for r in rows]
        assert len(set(ds))==2 and all(ds)
        if ids is None:
            ids=ds;print('MODELS',[(r[0],r[2]) for r in rows],flush=True)
        assert ids==ds
        got=[tr(r[1].strip().strip('*')).strip() for r in rows]
        flags=[v==expected for v in got]
        for k,result in enumerate(flags):score[k]+=int(result)
        together+=int(all(flags))
        if not all(flags):print('UYUSMAZLIK',i+1,j+1,[re.sub(r'[^a-z0-9 ]','',v)[:48] for v in got],flush=True)
        print('DIALOG',i+1,j+1,json.dumps(flags),round(time.monotonic()-start,2),flush=True)
    if i==3:print('TEKRAR',score,'BOTH',together,'QUESTIONS',12,flush=True)
 print('SCORE',score,'BOTH',together,'QUESTIONS',sum(map(len,cases)),flush=True)
 assert together==sum(map(len,cases)),'En az bir yanıt beklenen tam karşılığı sağlamadı'

"""Sabit ve hayali verilerle, çevrimdışı modelden doğrulanabilir yanıt iste."""
import os, sys, tempfile, shutil
from pathlib import Path
if os.environ.get('GITHUB_ACTIONS')!='true':raise SystemExit('Yalnız CI')
rows=[
    ('Bir yedeğin boyutu verilmedi. Kaç MB olduğu kesin bilinir mi? Yalnız EVET veya HAYIR yaz.', 'hayır'),
    ('Kaynakta 25 dosya var. Yedekte 23 dosya var. Kaç dosya eksik? Yalnız rakam yaz.', '2'),
    ('İki metin eşit uzunlukta. Bu, içeriklerinin birebir aynı olduğunu kanıtlar mı? Yalnız EVET veya HAYIR yaz.', 'hayır'),
    ('Ali dün Ankara yerine İzmir şehrine gitti. Dün hangi şehre gitti? Yalnız şehir adını yaz.', 'izmir'),
    ('Bir komut iptal edilmiş. Hâlâ yürütülmeli mi? Yalnız EVET veya HAYIR yaz.', 'hayır')
]
with tempfile.TemporaryDirectory() as tmp:
    shutil.copy(Path(__file__).resolve().parents[1]/'pc'/'jarvis_pc.py',tmp)
    sys.path.insert(0,tmp)
    import jarvis_pc as pc
    rows.extend([
        ('Tüm yedekler aynı boyutta mı? Elimde henüz ölçüm yok. Yalnız BİLİNMİYOR yaz veya biliniyorsa boyutu ver.', 'bilinmiyor'),
        ('Bugün yağmur yok, yarın yağmur var. Hangi gün yağmurlu? Yalnız BUGÜN veya YARIN yaz.', 'yarın'),
        ('Bursa yerine Mardin seçildi. Şehir hangisi? Yalnız şehir adını yaz.', 'mardin'),
        ('Görevi çalıştırma. Bu cümle bir başlatma talimatı mı? Yalnız EVET veya HAYIR yaz.', 'hayır'),
        ('Türkiye’nin başkenti hangi şehirdir? Türkçe tek kelimeyle yanıtla.', 'ankara')
    ])
    rows.extend([
        ('Işıkları yakma, açık kalsın demedim. Işıkları yakmamı istiyor mu? Yalnız EVET veya HAYIR yaz.', 'hayır'),
        ('Başlatma, önce benden onay bekle. Şimdi harekete geçmeli misin? Yalnız EVET veya HAYIR yaz.', 'hayır'),
        ('Kullanıcı işlemi başlat dedi. Başlatma talebi var mı? Yalnız EVET veya HAYIR yaz.', 'evet'),
        ('Yarın değil bugün görüşelim. Hangi gün seçildi? Yalnız BUGÜN veya YARIN yaz.', 'bugün'),
        ('Bir belgenin uzunluğu ölçülmedi. Kaç sayfa? Verilmediyse yalnız BİLİNMİYOR yaz.', 'bilinmiyor')
    ])
    rows.extend([
        ('Ekranı kapatma. Ekranı kapatmam istendi mi? Yalnız EVET veya HAYIR yaz.', 'hayır'),
        ('Bana sesli yanıt verme. Sesli yanıt vereyim mi? Yalnız EVET veya HAYIR yaz.', 'hayır'),
        ('Mesajı gönder. Kullanıcı göndermemi istedi mi? Yalnız EVET veya HAYIR yaz.', 'evet'),
        ('Dün değil bugün aradı. Arama ne zaman oldu? Yalnız DÜN veya BUGÜN yaz.', 'bugün'),
        ('Raporda toplam sayı verilmedi. Kaç kayıt var? Veri yoksa yalnız BİLİNMİYOR yaz.', 'bilinmiyor')
    ])
    def tr(s):
        return s.strip().strip(" .!").replace('İ','i').replace('I','ı').lower()
    n=0
    for i,(q,correct) in enumerate(rows,1):
        assert len(q)<=160
        r=pc.tool('yerel_model',[q],False)
        assert r['data']['model'].lower()==os.environ['TEST_MODEL'].lower(), r['data']['model']
        actual=r['text'].strip()
        ok=tr(actual)==correct
        print('SCORE',i,repr(actual[:100]),'expected',correct,'ok',ok,flush=True)
        n+=int(ok)
    print('TOTAL',n,len(rows))
    from subprocess import check_output
    import json
    cases = check_output(['node','bg/yerel-incelik.cjs','--prompts']).decode('utf8')
    prompts = json.loads(next(x[6:] for x in cases.splitlines() if x.startswith('CASES ')))
    review_ok=True
    for mode, prompt in zip(['plan','check','risk'],prompts):
        r=pc.tool('yerel_model',[prompt],False)
        print('REVIEW',mode,repr(r['text'].strip()[:420]),flush=True)
        assert r['text'].strip()
        if mode=='check':
            import re
            review_ok=not re.search(r'(?:[0-9]+[ ]*(?:MB|GB|KB|saniye|dakika))',r['text'],re.I)
    assert review_ok,'Kaynaksız eşik'
    assert n==len(rows),'Kısa yanıt kalitesi yetersiz'

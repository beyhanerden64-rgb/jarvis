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
    def tr(s):
        return s.strip(" .!\\n").replace('İ','i').replace('I','ı').lower()
    n=0
    for i,(q,correct) in enumerate(rows,1):
        assert len(q)<=160
        r=pc.tool('yerel_model',[q],False)
        assert r['data']['model']=='qwen2.5:7b'
        actual=r['text'].strip()
        ok=tr(actual)==correct
        print('SCORE',i,repr(actual[:100]),'expected',correct,'ok',ok,flush=True)
        n+=int(ok)
    print('TOTAL',n,len(rows))
    assert n==len(rows),'Kısa yanıt kalitesi yetersiz'

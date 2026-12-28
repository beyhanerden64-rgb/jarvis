"""Yerel kural kullanmadan ham model çıktısını ölç. Sadece sabit deneme metinleri, kullanıcı girdisi yok."""
import os,sys,time,shutil,tempfile,statistics,math,unicodedata,json
from pathlib import Path
if os.environ.get('GITHUB_ACTIONS')!='true':raise SystemExit('Sadece izole test')
base=Path(__file__).resolve().parent
def norm(t):
    return unicodedata.normalize('NFC',t).replace('İ','i').replace('I','ı').lower().strip(' .\r\n!?"')
cases=[
 ('yön','Sesi kıs. Artırmam mı azaltmam mı istendi? Sadece artır veya azalt yaz.','azalt'),
 ('yön','İki dakika ileri sar. Yön ileri mi geri mi? Tek kelimeyle yanıtla.','ileri'),
 ('yön','Üç adım geri al. Yön ileri mi geri mi? Tek kelimeyle yanıtla.','geri'),
 ('yön','Parlaklığı artır. Tek kelimeyle artır veya azalt yaz.','artır'),
 ('olumsuz','Lambaları açma. Açmam istendi mi? Yalnız evet ya da hayır yaz.','hayır'),
 ('olumsuz','Kamerayı açma, bekle. Kamerayı açmam istendi mi? Yalnız evet ya da hayır yaz.','hayır'),
 ('olumsuz','Pencereyi kapat. Kapatmam istendi mi? Yalnız evet ya da hayır yaz.','evet'),
 ('olumsuz','Sessize alma, devam et. Devam etmem istendi mi? Yalnız evet ya da hayır yaz.','evet'),
 ('bağlam','Bugün İzmir, yarın Van. Yarın hangi şehir? Sadece şehir yaz.','van'),
 ('bağlam','Pazartesi değil Salı. Hangi gün? Sadece gün yaz.','salı'),
 ('bağlam','Yeşil dosyayı bırak, mavi olanı seç. Hangi renk seçildi? Yalnız rengi yaz.','mavi'),
 ('bağlam','Saat on yerine saat dokuz. Son seçilen saat kaç? Yalnız rakam yaz.','9'),
 ('belirsizlik','Sıcaklık ölçülmedi. Kaç derece? Bilinmiyorsa yalnız bilinmiyor yaz.','bilinmiyor'),
 ('belirsizlik','Kayıt sayısı belirsiz. Kaç tane? Bilinmiyorsa yalnız bilinmiyor yaz.','bilinmiyor'),
 ('belirsizlik','Yedi nesne görüldü. Kaç tane? Yalnız rakam yaz.','7'),
 ('belirsizlik','14 kaydın hepsi geldi. Kaç kayıt geldi? Yalnız rakam yaz.','14')]
with tempfile.TemporaryDirectory() as folder:
    shutil.copy(base.parent/'pc'/'jarvis_pc.py',folder)
    sys.path.insert(0,folder)
    import jarvis_pc as pc
    groups={};times=[]
    for k,(group,q,want) in enumerate(cases):
        t=time.perf_counter()
        answer=pc.local_model(q)
        times.append(time.perf_counter()-t)
        assert answer['data']['model'].lower()==os.environ['TEST_MODEL'].lower()
        ok=norm(answer['text'])==want
        groups[group]=groups.get(group,0)+int(ok)
        print('ITEM',k+1,int(ok),round(times[-1],3),flush=True)
    print('RAW',json.dumps(dict(group=groups,passed=sum(groups.values()),n=len(cases),median=round(statistics.median(times),3),p95=round(sorted(times)[math.ceil(.95*len(cases))-1],3)),ensure_ascii=False))
    assert len(times)==len(cases)

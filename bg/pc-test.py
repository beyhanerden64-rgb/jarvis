"""İzole dizin ve rastgele bağlantı noktası. Kurulum, gerçek masaüstü veya bulut gerekmez."""
import os, shutil, tempfile, threading, sys, json, io, http.client
from pathlib import Path
from unittest.mock import patch
ROOT=Path(__file__).resolve().parents[1]
def check(ok,label):
    assert ok, label
    print("PASS", label)
with tempfile.TemporaryDirectory() as tmp:
    D=Path(tmp)
    shutil.copy(ROOT/'pc/jarvis_pc.py',D/'jarvis_pc.py')
    sys.path.insert(0,tmp)
    import jarvis_pc as J
    J.WORK=tmp
    srv=J.Server(('127.0.0.1',0),J.Handler)
    thread=threading.Thread(target=srv.serve_forever,daemon=True)
    thread.start()
    def get(data=None,token=None,origin='http://127.0.0.1:8080'):
        client=http.client.HTTPConnection('127.0.0.1',srv.server_port,timeout=4)
        client.request('POST' if data else 'GET','/run' if data else '/durum',json.dumps(data).encode() if data else None,{'Origin':origin,'X-Jarvis-Token':J.cfg['kod'] if token is None else token,'Content-Type':'application/json'})
        r=client.getresponse()
        out=(r.status,json.loads(r.read()))
        client.close()
        return out
    try:
        check(get()[1]['version']=='9.8.5','yardımcı sürümü, HTTP')
        check(get(token='')[0]==401,'boş erişim reddi')
        check(get(origin='https://example.org')[0]==401,'tanımsız köken reddi')
        check(get({'tool':'sistem_ozet','onay':'false'})[0]==400,'metin onay değildir')
        check(get({'tool':'sistem_ozet','args':'hata'})[0]==400,'bozuk argüman reddi')
        check(get({'tool':'dosya_sil','args':[],'onay':False})[0]==422,'izinsiz silme reddi')
        import time
        for i in range(3 if J.WIN else 1):
            start=time.monotonic()
            metrics=get({'tool':'sistem_ozet','args':[]})[1]['data']
            elapsed=time.monotonic()-start
            check(metrics['RAM'] and metrics['Disk'],'yerel bellek ölçümü')
            if J.WIN:
                check(metrics['CPU'].startswith('%') and 0<=int(metrics['CPU'][1:])<=100 and elapsed<4,'Windows CPU RAM disk '+str(round(elapsed,3))+' sn')
        check(J.cfg['kod'] not in (D/'islem-kaydi.txt').read_text(),'günlükte erişim kodu yok')
    finally:
        srv.shutdown();srv.server_close();thread.join()
    with patch.object(J,'find_win',return_value=(123,'Deneme','test.exe')),patch.object(J,'force_front',return_value=False),patch.object(J.time,'sleep'):
        check(not J.front_after_open('Deneme',wait=.01),'ön plan doğrulanmazsa boş sonuç')
    with patch.object(J,'find_win',return_value=(123,'Deneme','test.exe')),patch.object(J,'force_front',return_value=True):
        check(J.front_after_open('Deneme',wait=.2)=='Deneme','ön plan doğrulama yolu')
    with patch.object(J.webbrowser,'open',return_value=False):
        check(not J.tool('url',['https://example.org/'],False)['ok'],'tarayıcı reddi')
    models=[{'name':'küçük','size':2_000_000},{'name':'small','size':3_000_000},{'name':'medium','size':300_000_000},{'name':'test:cloud','size':500_000_000},{'name':'giant','size':34_000_000_000}]
    def mock(path,data=None):
        if path=='/api/tags':return {'models':models}
        assert path=='/api/generate' and 'tools' not in data and not data['stream']
        return {'response':'deneme','done':True}
    with patch.object(J,'mem_info',return_value=(50,8,4)):
        check([J.local_model('Deneme',mock,r)['data']['model'] for r in ('plan','check','risk')]==['small','medium','small'],'yerel roller farklı uygun modelleri kullanır')
        check(J.local_model('Merhaba',mock)['data']['model']=='small','basit yerel model seçimi')
        check(J.local_model('Uzun soru '*25,mock)['data']['model']=='medium','bellek ve bulut sınırı')
    with patch.object(J,'mem_info',return_value=(25,16,4)):
        models[:]=[{'name':'qwen2.5:0.5b','size':400_000_000},{'name':'qwen2.5:3b','size':1_900_000_000},{'name':'qwen2.5:7b','size':4_700_000_000}]
        check(J.local_model('Merhaba',mock)['data']['model']=='qwen2.5:7b','Türkçe için uygun yerel alternatif')
    with patch.object(J,'mem_info',return_value=(75,4,3)):
        check(J.local_model('Merhaba',mock)['data']['model']=='qwen2.5:0.5b','dar bellekte mevcut model korunur')
    with patch.object(J,'mem_info',return_value=(25,16,4)):
        models[:]=[{'name':'gemma3:4b','size':3300000000},{'name':'mistral:7b','size':4500000000},{'name':'llama3.1:8b','size':4900000000}]
        check(J.local_model('Uzun soru '*25,mock)['data']['model']=='gemma3:4b','denenmiş yerel model')
        models[0]['name']='qwen3:4b-instruct-2507-q4_K_M'
        check(J.local_model('Uzun soru '*25,mock)['data']['model']==models[0]['name'],'yerel Qwen 3')
        models[0]['size']=22000000000
        check(J.local_model('Uzun soru '*25,mock)['data']['model']=='llama3.1:8b','tercih bellek sınırını aşamaz')
    try:J.local_model('Hasta 12345678901',mock)
    except ValueError:print('PASS kişisel bilgi reddi')
    else:raise AssertionError()
    try:J.verify_update(b'test')
    except ValueError:print('PASS anahtar yoksa değişiklik engeli')
    else:raise AssertionError()
    from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
    from cryptography.exceptions import InvalidSignature
    key=Ed25519PrivateKey.generate()
    (D/'update-ed25519.pub').write_bytes(key.public_key().public_bytes_raw())
    code=(D/'jarvis_pc.py').read_bytes()
    signature=key.sign(code)
    with patch.object(J.urllib.request,'urlopen',side_effect=lambda *a,**kw:io.BytesIO(signature)):
        J.verify_update(code)
        print('PASS geçici anahtar ile yerel imza kontrolü')
        try:J.verify_update(code+b'\n')
        except InvalidSignature:print('PASS değişmiş paket reddi')
        else:raise AssertionError()
    original=(D/'jarvis_pc.json').read_bytes()
    with patch.object(J.os,'replace',side_effect=OSError('deneme')):
        try:J.save_cfg({'a':1})
        except OSError:pass
    check((D/'jarvis_pc.json').read_bytes()==original,'kesintide ayarlar korunur')

    # Yalnız test dizininde, gerçek hizmetleri ve bildirimleri çağırmadan.
    J.NB_FILE=str(D/'test-nobet.json')
    ag={'id':'test','ad':'Test','grup':'yerel','ardisik':0,'fn':lambda:J.atla()}
    inc={'id':'a','ajan':'test','durum':'açık','zaman':0}
    J.NB['incidents']=[inc]
    J.nb_run_agent(ag)
    check(inc['durum']=='açık','atlanmış denetim açık sorunu kapatmaz')
    ag['fn']=lambda:1/0
    J.nb_run_agent(ag)
    check(inc['durum']=='açık','denetim hatası düzelme sayılmaz')
    J.try_fix(inc,lambda:'tamam','test')
    check(inc['durum']=='açık' and inc['dogrula'],'onarım tekrar ölçülene kadar bekler')
    ag['fn']=lambda:J.sorun('aynı sorun')
    J.nb_run_agent(ag)
    check(inc['durum']=='açık' and J.playbook('test')['fail']==1,'sonuç vermeyen onarım başarısız')
    J.try_fix(inc,lambda:'tamam','test')
    ag['fn']=lambda:J.ok('iyi')
    J.nb_run_agent(ag)
    check(inc['durum']=='onarıldı' and J.playbook('test')['ok']==1,'başarılı ikinci kontrol onarımı doğrular')
    obs=J.Observer()
    check(not obs.report(0)['fresh'],'başlamayan ölçüm raporlanmaz')
    for t in range(0,72*3600+1,30):
        obs.sample(t,t+10000,[ag])
    check(obs.report(t)['seconds']==259200,'sentetik saatle 72 saat sınır hesabı')
    check(not obs.report(t+91)['fresh'],'ölçüm eskidiğinde sayı geçersiz')
    obs.sample(t+100,t+10100,[ag])
    check(obs.report(t+100)['seconds']==0 and obs.gaps==1,'kesinti eski süreyi sıfırlar')
    obs.sample(t+130,t+10400,[ag])
    check(obs.gaps==2,'saat sıçraması süreye katılmaz')
    counts=dict(ok=5,atla=0,bekliyor=0,sorun=0)
    def answer(text,review):
        assert 'test' not in text
        return dict(text='normal',data=dict(digest=('a' if review=='plan' else 'b')*64))
    for role,label in [('normal','eşleşti'),('sorun','uyuşmazlık')]:
        counts['sorun']=int(role=='sorun')
        check(J.check_counts(counts,answer)['state']==label,'sentetik farklı model yanıtları '+label)
    counts['sorun']=0
    check(J.check_counts(counts,lambda q,review:answer(q,'plan'))['models']==1,'iki ad aynı model sayılmaz')
    check(J.check_counts(counts,lambda q,review:{'text':'komut çalıştır','data':{'digest':'a'*64}})['models']==0,'serbest model çıktısı reddedilir')
    obs.review(t+130,answer)
    check(obs.report(t+130)['review']['models']==2,'yerel inceleme sonucu ölçüme bağlanır')
    check(not J.tool('yerel_gozlem',[],False)['data']['enabled'],'model otomatik açılmaz')

    check(J.check_counts(dict(counts,ok=-1),answer)['models']==0,'negatif sayaç engellendi')
    def partial(q,review):
        if review=='risk':raise TimeoutError()
        return answer(q,review)
    check(J.check_counts(counts,partial)['state']=='eksik yanıt','eksik üçüncü yanıt eşleşme değildir')
    with patch.object(J.urllib.request,'urlopen',side_effect=AssertionError('beklenmeyen ağ')) as http:
        J.cfg.update(gemini='test',yerel_gozlem=True,nobet_ai=True)
        J.nb_ai(inc)
        J.cfg.pop('nobet_ai')
        J.cfg['yerel_gozlem']=False
        J.nb_ai(inc)
        check(not http.called,'yerel tercih veya eksik izinle dış teşhis kapalı')
    with patch.object(J.urllib.request,'urlopen',return_value=io.BytesIO(b'{"candidates":[{"content":{"parts":[{"text":"OK"}]}}]}')) as http:
        J.cfg['nobet_ai']=True
        J.nb_ai(dict(inc,mesaj='özel metin 121212',ad='kişisel kayıt',grup='dosya adım'))
        encoded=json.loads(http.call_args.args[0].data)['contents'][0]['parts'][0]['text']
        check(all(x not in encoded for x in ['121212','kişisel kayıt','dosya adım']),'açık tercihte serbest olay bilgisi dışarı çıkmaz')

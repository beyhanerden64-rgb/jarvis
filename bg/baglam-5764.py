"""Tamamen kurgusal örnekler. Kullanıcı içeriği, dosya ve anahtar alınmaz."""
from pathlib import Path
from zipfile import ZipFile
import hashlib,sys,runpy,json,tempfile,time,re
blocks=[
 [('Çantada dört mavi bilye ve bir turuncu bilye var. Turuncuyu aldım. Hangi renk kaldı?', 'mavi'),
  ('İki mavi bilyeyi çıkarınca çantada kaç bilye kaldı?', '2'),
  ('Turuncuyu geri koydum. Şimdi kaç farklı renk var?', '2')],
 [('Kartların üzerinde soldan sağa daire, çiçek, çiçek ve üçgen var. Kaç farklı şekil var?', '3'),
  ('İkinci kartla son kartı yer değiştirdim. İkinci kartın şekli ne?', 'üçgen'),
  ('En sağdaki kartı çıkardım. Sağdan sola üç şekli yaz.', 'çiçek, üçgen, daire')],
 [('Masada iki yeşil ve üç kırmızı mandal var. Kaç mandal var?', '5'),
  ('İki yeşil mandalı çıkardım. Yeşil mandal kaldı mı?', 'hayır'),
  ('Bir yeşil mandalı geri koydum. Kaç mandal oldu?', '4')],
 [('Dört karttan ilki ay, ikincisi güneş, üçüncüsü yıldız, dördüncüsü kalp. Son kartta hangi şekil var?', 'kalp'),
  ('En soldaki kartı aldım. Ortada hangi şekil var?', 'yıldız'),
  ('Aldığım kartı sıranın sonuna ekledim. Soldan sağa dört şekli yaz.', 'güneş, yıldız, kalp, ay')],
 [('Ders 23:48 başlayıp otuz beş dakika sürüyor. Kaçta biter?', '00:23'),
  ('Dersi dokuz dakika öne aldım. Kaçta biter?', '00:14'),
  ('Bitişten yirmi dakika önce saat kaç olur?', '23:54')],
 [('Altı paket var, her pakette sekiz silgi var. Toplam kaç silgi var?', '48'),
  ('İki paketi hiç açmadan verdim. Kaç silgi kaldı?', '32'),
  ('Kalanlardan dokuz silgi ayırdım. Kaç silgi kaldı?', '23')],
 [('Gezi için önce gölü sonra şelaleyi seçtik. Kararımız en son hangi yerdi?', 'şelale'),
  ('Şelaleye giden yol kapalı. Onun yerine müzeye gitmeye karar verdik. Şimdi nereye gidiyoruz?', 'müze'),
  ('En başta düşündüğümüz yer hangisiydi?', 'göl')],
 [('Bir çekmecede yalnız anahtar ve kaşık var. Kaşığı çıkardım. İçeride ne kaldı?', 'anahtar'),
  ('Çekmecede kalanın rengini kesin biliyor musun?', 'hayır'),
  ('Anahtarı da aldım. Çekmecede kaç nesne var?', '0')]]
assert len(blocks)==8 and len({q for b in blocks for q,a in b})==24
def run():
    mode=sys.argv[2]
    assert mode in ('son-1','son-2')
    with ZipFile(sys.argv[1]) as z:blob=z.read('Saturn.pyz')
    digest=hashlib.sha256(blob).hexdigest()
    assert digest=='332f794b91abd795859dbfcfabb776925c497e5c21f4bf13b826426089b7d3df'
    with tempfile.TemporaryDirectory() as d:
        app=Path(d)/'Saturn.pyz';app.write_bytes(blob);sys.path.insert(0,str(app))
        from sohbet import Chat,isolated,answer_key
        from yerel import exchange,dialogue
        assert str(app) in sys.modules['sohbet'].__file__
        ids={};seen=[]
        with isolated() as pc:
            c=Chat(pc)
            def query(role,memory,q):
                def send(route,payload=None):
                    if route=='/api/chat':
                        body=payload['messages'];assert body[-1]['role']=='user'
                        assert len('\n'.join(x['content'] for x in body))<=600
                        assert body[0]['content'].startswith('Türkçe ve kısa yanıt ver.')
                        user='\n'.join(x['content'] for x in body if x['role']=='user')
                        cover[role]=[len(memory),sum(k in user for k,_ in memory)]
                    r=exchange(route,payload)
                    if route=='/api/chat':stops[role]=r.get('done_reason','?')
                    return r
                result=dialogue(pc,role,memory,q,send)
                identifier=[result['data']['model'],result['data']['digest']]
                assert ids.setdefault(role,identifier)==identifier
                answers[role]=result['text']
                return result
            pc.dialogue=query
            for i,block in enumerate(blocks):
                if i%2!=int(mode[-1])-1:continue
                c.clear()
                for j,(q,key) in enumerate(block):
                    answers={};stops={};cover={};t=time.monotonic()
                    try:rows,proof=c.respond(q,True)
                    except (ValueError,RuntimeError,OSError):rows=[];proof=None
                    def show(role):
                        # Yalnız bu betikteki yapay metinlere ait cevaplar. Denetim karakterlerini kodla.
                        answer=answers.get(role,'')
                        if re.search(r'https?://|@|[0-9]{9,}',answer):answer='[filtrelendi]'
                        return [answer,stops.get(role),cover.get(role),answer_key(answer)==answer_key(key)]
                    rec=[i*3+j+1,show('plan'),show('check'),round(time.monotonic()-t,2),bool(proof)]
                    seen.append(rec);print('DIALOG',json.dumps(rec,ensure_ascii=True),flush=True)
            # Kayıt listesinde tek gerçek modeli görünür tut. Üretim servisi gerçek.
            cache=exchange('/api/tags')
            choices=[m for m in cache['models'] if m['name']==ids['plan'][0]]
            assert len(choices)==1
            sent=[]
            def single(path,payload=None):
                if path=='/api/tags':return {'models':choices}
                sent.append(payload['model'])
                return exchange(path,payload)
            pc.dialogue=lambda role,h,q:dialogue(pc,role,h,q,single)
            c.clear()
            rows,_=c.respond('Selam. Bana tek bir meyve adı söyle.',True)
            assert len(rows)==len(sent)==1 and len(c.warnings)==1 and 'İkinci bir model' in c.warnings[0]
            print('SINGLE',len(sent),'yerel üretim, ikinci model bulunamadığı belirtilmiş')
            print('IDS',json.dumps(ids))
            print('ARCHIVE',digest)
            assert len(seen)==12 and len({v[1] for v in ids.values()})==2
            print('COLLECTED',len(seen),'Ölçüm tamamlandı. Anlamsal doğruluk ayrıca incelenir.')
if __name__=='__main__':run()

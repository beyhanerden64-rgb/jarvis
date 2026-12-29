"""Tamamen kurgusal örnekler. Kullanıcı içeriği, dosya ve anahtar alınmaz."""
from pathlib import Path
from zipfile import ZipFile
import hashlib,sys,runpy,json,tempfile,time,re
blocks=[
 [('Arkadaşım benden dokuz yaş büyük, ben 19 yaşındayım. Arkadaşım kaç yaşında?', '28'),
  ('Altı sene evvel ikimizin yaşları toplamı kaçtı?', '35'),
  ('Bugünden on dört yıl sonra ikimizin yaş farkı kaç olacak?', '9')],
 [('Bugün çarşamba diyelim. Öbür gün günlerden ne olacak?', 'cuma'),
  ('Dünden itibaren dört gün daha geçsin. Günlerden ne?', 'cumartesi'),
  ('Başlangıçtaki çarşambadan on gün öncesi hangi gün?', 'pazar')],
 [('Akşam dokuzdan itibaren her on yedi dakikada bir minibüs kalkıyor. 21:51’den sonraki ilk minibüs kaçta?', '22:08'),
  ('Bu minibüs iptal edildi. Bir sonrakine binersem kaçta hareket ederim?', '22:25'),
  ('İlk minibüsle bu sefer arasında kaç dakika geçer?', '85')],
 [('Çantada on altı top var ve sepette sekiz. Toplam kaç topum var?', '24'),
  ('Çantadan dört topu sepete koydum. Sayıları eşit mi?', 'evet'),
  ('Çantadakilerin yarısını birine verdim. Çantayla sepette toplam kaç top kaldı?', '18')],
 [('Bir kediye önce Fıstık adını verdik. Sonra adını Duman yaptık. Son adı ne?', 'Duman'),
  ('İlk adı neydi?', 'Fıstık'),
  ('Tüylerinin rengini kesin olarak biliyor musun?', 'hayır')],
 [('Kutuda iki sarı düğme ve bir mor düğme var. Moru çıkardım. Geriye kaç düğme kaldı?', '2'),
  ('Bir sarı düğmeyi de çıkarınca kutuda hangi renk kaldı?', 'sarı'),
  ('Mor düğmeyi geri koydum. Şimdi kutuda kaç farklı renk var?', '2')],
 [('Üç karttan ilki kare, ikincisi yıldız, üçüncüsü ay. Ortadaki kartın şekli ne?', 'yıldız'),
  ('İlk kartla son kartı yer değiştirdim. Ortada hangi şekil var?', 'yıldız'),
  ('En soldaki kartı aldım. Soldan sağa kalan iki şekli sırayla söyler misin?', 'yıldız, kare')],
 [('Toplantı için çay veya kahve seçebilirim. Kahve kalmadı. Bu iki içecekten hangisini alabilirim?', 'çay'),
  ('Çay da bitti. Bu iki seçenekten kalan var mı?', 'hayır'),
  ('Yeni kahve geldi, çay hâlâ yok. Hangi seçeneğim var?', 'kahve')]]
assert len(blocks)==8 and len({q for b in blocks for q,a in b})==24
def run():
    mode=sys.argv[2]
    assert mode in ('son-1','son-2')
    with ZipFile(sys.argv[1]) as z:blob=z.read('Saturn.pyz')
    digest=hashlib.sha256(blob).hexdigest()
    assert digest=='c5a133eeeb1d866b8b71ec828496cb9aaf731c1decc9e118c9240fcc0d79fa5d'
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

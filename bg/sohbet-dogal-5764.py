"""Tamamen kurgusal örnekler. Kullanıcı içeriği, dosya ve anahtar alınmaz."""
from pathlib import Path
from zipfile import ZipFile
import hashlib,sys,runpy,json,tempfile,time,re
samples=runpy.run_path(str(Path(__file__).with_name('eslesme-5764.py')))['testset']
# 12 gündelik ifade, 12 önceki desteklenmeyen görev, 12 yeni konuşma.
blocks=[samples[i] for i in [79,81,83,85,90,91,92,93]]
blocks+=[
 [('Piknik için önce göleti, sonra ormanı seçtim. Son kararım neresi?', 'orman'),
  ('Hava bozdu. Ormana gitmekten vazgeçtim, evde kalacağım. Şimdi plan ne?', 'evde kalmak'),
  ('En başta düşündüğüm yer neresiydi?', 'gölet')],
 [('Kırmızı düğme lambayı yakıyor, beyaz söndürüyor. Lamba şu an sönük. Beyaza bastım. Lamba yanıyor mu?', 'hayır'),
  ('İki kez kırmızıya bastım. Şimdi lamba ne durumda?', 'yanıyor'),
  ('Lambayı söndürmek için hangi düğmeye basmalıyım?', 'beyaz')],
 [('Bir oyuncak arabanın kayıp tekerleği var. Başta kaç tekerleği olduğunu söylemedim. Şu anda kaç tane olduğunu kesin bilebilir misin?', 'hayır'),
  ('Başta altı tekerleği vardı, yalnız biri kayıp. Şu anda kaç tekerleği var?', '5'),
  ('Kayıp tekerleği yerine taktım. Şimdi toplam kaç oldu?', '6')],
 [('Kutuda sadece çatal ve kaşık var. Birini rastgele seçtim. Bakmadan çatal mı kaşık mı olduğunu kesin söyleyebilir misin?', 'hayır'),
  ('Seçtiğimin kaşık olmadığını öğrendim. Ne seçmişim?', 'çatal'),
  ('Seçtiğim nesnenin rengini de kesin biliyor musun?', 'hayır')]]
assert len(blocks)==12 and len({q for b in blocks for q,a in b})==36
instruction='Türkçe yanıtla. Önceki bilgilerdeki düzeltmeleri ve son soruyu dikkate al. İstenen biçime uy. Biçim yoksa tek kısa cümle kur. Bilgi yetmiyorsa tahmin etme. Araç kullanma.'
def run():
    mode=sys.argv[2]
    assert mode in ('ilk-1','ilk-2','kisa-1','kisa-2')
    with ZipFile(sys.argv[1]) as z:blob=z.read('Saturn.pyz')
    digest=hashlib.sha256(blob).hexdigest()
    assert digest=='f09e403e9e8d9db8b0f3b371e611f261bcc42f7976300dc80dcad26dfdec7940'
    with tempfile.TemporaryDirectory() as d:
        app=Path(d)/'Saturn.pyz';app.write_bytes(blob);sys.path.insert(0,str(app))
        from sohbet import Chat,isolated,answer_key
        from yerel import exchange,dialogue
        assert str(app) in sys.modules['sohbet'].__file__
        if mode.startswith('kisa'):
            # Yalnız deneme sürecindeki sistem talimatını değiştir. Diskteki ZIP'e yazma.
            code=dialogue.__code__
            constants=tuple(instruction if isinstance(x,str) and x.startswith('Türkçe ve kısa yanıt ver.') else x for x in code.co_consts)
            assert constants.count(instruction)==1
            dialogue.__code__=code.replace(co_consts=constants)
        ids={};seen=[]
        with isolated() as pc:
            c=Chat(pc)
            def query(role,memory,q):
                def send(route,payload=None):
                    if route=='/api/chat':
                        body=payload['messages'];assert body[-1]['role']=='user'
                        assert len('\n'.join(x['content'] for x in body))<=600
                        assert (body[0]['content']==instruction)==mode.startswith('kisa')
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
            print('IDS',json.dumps(ids))
            print('ARCHIVE',digest)
            assert len(seen)==18 and len({v[1] for v in ids.values()})==2
            print('COLLECTED',len(seen),'Ölçüm tamamlandı. Anlamsal doğruluk ayrıca incelenir.')
if __name__=='__main__':run()

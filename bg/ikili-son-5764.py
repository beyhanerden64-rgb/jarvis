"""İlk otuz soruya on yeni konuşma ekler. Sorular ve cevap anahtarı paket dışında kalır."""
import ast,json,hashlib,sys,time
from pathlib import Path
from zipfile import ZipFile
ROOT=Path(__file__).resolve().parents[1]
series=ROOT/'pc/sohbet576'
def literal(name,key):
    src=ast.parse((series/name).read_text(encoding='utf8'))
    return ast.literal_eval(next(n.value for n in ast.walk(src) if isinstance(n,ast.Assign) and isinstance(n.targets[0],ast.Name) and n.targets[0].id==key))
old=literal('olc.py','cases')+literal('capraz.py','extra')
new=[
 [('Bugün perşembe. 17 gün sonrası hangi gün? Tek kelime.','pazar'),('Evvelsi gün hangi gündü? Tek kelime.','salı'),('Cumartesiden 9 gün önce hangi gün? Tek kelime.','perşembe')],
 [('Masada sekiz turuncu ve yedi mor bilye var. Toplam kaç bilye var? Yalnız rakam yaz.','15'),('Turuncu bilyelerden üçünü aldım. Kaç turuncu bilye kaldı? Yalnız rakam yaz.','5'),('Masaya iki mor bilye eklendi. Toplam kaç bilye var? Yalnız rakam yaz.','14')],
 [('Bir defter ofiste, bir rozet salonda. Rozet nerede? Tek kelime.','salonda'),('Defteri ofisten alıp rafa koydum. Defter şimdi nerede? Tek kelime.','rafta'),('Rozeti salondan alıp kasaya bıraktım. Defter nerede kaldı? Tek kelime.','rafta')],
 [('Melis, Bora, Nur ve Onur sıraya girdi. Nur dördüncü. Melis üçüncü. Bora ilk. İkinci kim? Tek kelime.','onur'),('İlk ile üçüncü yer değiştirdi. Birinci kim? Tek kelime.','melis'),('Sonuncu ile ikinci yer değiştirdi. İkinci sırada kim? Tek kelime.','nur')],
 [('Saat 08:47 ile 10:12 arasında kaç dakika var?','85 dakika'),('23:42 ile sonraki gün 00:19 arasında kaç dakika var?','37 dakika'),('Yedi buçuk saatin beşte ikisi kaç dakika?','180 dakika')],
 [('Kartın simgesi ay, zarfın simgesi yıldız. Zarfın simgesi ne? Tek kelime.','yıldız'),('Kartın simgesini güneş yaptım. Kartın simgesi ne? Tek kelime.','güneş'),('Zarfı değiştirmedim. Zarfın simgesi neydi? Tek kelime.','yıldız')],
 [('Lale, Mert’ten uzun. Mert, Oya’dan uzun. En kısa kim? Tek kelime.','oya'),('Oya ile Mert arasında uzun olan kim? Tek kelime.','mert'),('Üç kişiden en uzun olan kim? Tek kelime.','lale')],
 [('Kırmızı kutu boş. Mavi kutuda tek bir zil var. Zil hangi renk kutuda? Tek kelime.','mavi'),('Zili mavi kutudan çıkartıp kırmızı kutuya bıraktım. Hangi kutu boş? Tek kelime.','mavi'),('Zili iki kutudan da uzaktaki bir rafa bıraktım. Kutularda toplam kaç zil kaldı? Yalnız rakam yaz.','0')],
 [('Bir atölye sadece salı ve cuma açık. Perşembe açık mı? Evet veya hayır yaz.','hayır'),('Cuma günleri de kapanacak. Açık kaldığı tek gün hangisi? Tek kelime.','salı'),('Yeni düzende cuma açık mı? Evet veya hayır yaz.','hayır')],
 [('Banu müzik, Ömer resim ve Nil dans kursuna gitti. Resim kursuna kim gitti? Tek kelime.','ömer'),('Banu ve Nil kurslarını değiştokuş etti. Banu artık hangi kursta? Tek kelime.','dans'),('Ömer aynı kursta kaldı. Müzik kursuna artık kim gidiyor? Tek kelime.','nil')]
]
assert len(new)==len(old)==10 and all(len(s)==3 for s in old+new)
assert len({q for b in old+new for q,w in b})==60
if __name__=='__main__' and '--check' in sys.argv:
    print('PASS 60 ayrı soru, 20 konuşma')
    sys.exit()
def main():
    pack=Path(sys.argv[1])
    with ZipFile(pack) as z:pyz=z.read('Saturn.pyz')
    print('ZIP',hashlib.sha256(pack.read_bytes()).hexdigest(),'PYZ',hashlib.sha256(pyz).hexdigest(),flush=True)
    import tempfile
    with tempfile.TemporaryDirectory() as d:
        archive=Path(d)/'Saturn.pyz';archive.write_bytes(pyz)
        sys.path.insert(0,str(archive))
        from sohbet import Chat,isolated,tr
        assert str(archive) in sys.modules['sohbet'].__file__
        def norm(w):return tr(w.strip().strip('*')).strip()
        scores=[];ids=None
        with isolated() as pc:
            c=Chat(pc)
            received={}
            def diagnose(path,body=None):
                from yerel import exchange
                result=exchange(path,body)
                if path=='/api/chat':
                    print('STOP',i,j,result.get('done_reason'),result.get('eval_count'),flush=True)
                return result
            def measured(role,h,q):
                from yerel import dialogue
                result=dialogue(pc,role,h,q,send=diagnose)
                received[role]=result
                return result
            pc.dialogue=measured
            for i,block in enumerate((old+new)[14:],15):
                c.clear()
                for j,(question,want) in enumerate(block,1):
                    t=time.monotonic()
                    received.clear()
                    try:rows,proof=c.respond(question,True)
                    except (ValueError,TimeoutError,OSError,RuntimeError) as exc:
                        print('ERROR',i,j,type(exc).__name__,flush=True)
                        rows,proof=[],None
                    if len(rows)!=2:
                        flags=[role in received and norm(received[role]['text'])==norm(want) for role in ('plan','check')]
                        print('MISSING',i,j,list(received),flush=True)
                        record=[i,j,*flags,False,bool(proof),bool(proof and norm(proof[0])==norm(want)),round(time.monotonic()-t,3),'kural' if proof else 'eksik',False]
                        print('CHECK',json.dumps(record,ensure_ascii=False),flush=True)
                        scores.append(record)
                        continue
                    elapsed=round(time.monotonic()-t,3)
                    digests=[r[2] for r in rows]
                    assert len(rows)==len(set(digests))==2 and all(digests) and all(r[1] for r in rows)
                    if ids is None:
                        ids=digests
                        print('MODELS',json.dumps([(r[0],r[2]) for r in rows]),flush=True)
                    assert ids==digests
                    raw=[norm(r[1]) for r in rows]
                    flags=[a==norm(want) for a in raw]
                    source='kural' if proof else 'uyum' if raw[0]==raw[1] else 'farklı'
                    final=norm(proof[0]) if proof else raw[0] if raw[0]==raw[1] else None
                    record=[i,j,*flags,all(flags),bool(proof),final==norm(want),elapsed,source,raw[0]==raw[1]]
                    print('CHECK',json.dumps(record,ensure_ascii=False),flush=True)
                    scores.append(record)
            for label,section in [('LAST',scores)]:
                print(label,len(section),[sum(r[k] for r in section) for k in range(2,7)],flush=True)
            assert len(scores)==18
            c.clear()
            single,_=c.respond('Sergi için seçilen sözcük mercan. Tek kelimeyle tekrarla.')
            pair,proof=c.respond('Sergi için seçilen sözcük neydi? Tek kelime.',True)
            assert len(single)==1 and [x[2] for x in pair]==ids and not proof
            control=[norm(x[1])=='mercan' for x in single+pair]
            print('SWITCH',json.dumps(control),flush=True)
            assert all(control) and all(r[4] and r[6] for r in scores),'Tüm ham yanıtlar ve sonuçlar birlikte doğrulanmadı.'
if __name__=='__main__':main()

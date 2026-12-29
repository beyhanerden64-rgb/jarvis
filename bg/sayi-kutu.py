"""İlk otuz soruya on yeni konuşma ekler. Sorular ve cevap anahtarı paket dışında kalır."""
import ast,json,hashlib,sys,time
from pathlib import Path
from zipfile import ZipFile
ROOT=Path(__file__).resolve().parents[1]
series=ROOT/'pc/sohbet576'
import runpy
base=runpy.run_path(str(ROOT/'bg/ikili-5764.py'))
old=base['old']+base['new']
new=[
 [('Işıl, Sevgi’den genç. Naz, Işıl’dan genç. En yaşlı kim? Tek kelime.','sevgi'),
  ('Işıl ve Naz arasında genç olan kim? Tek kelime.','naz'),('Üç kişiden en genç kim? Tek kelime.','naz')],
 [('Zeynep keman, Kaan tenis ve Damla piyano kursuna katıldı. Damla hangi kursta? Tek kelime.','piyano'),
  ('Damla ile Kaan kurslarını takas etti. Kaan hangi kursta? Tek kelime.','piyano'),
  ('Kaan ve Zeynep kurslarını değiş tokuş etti. Piyano kursuna kim gidiyor? Tek kelime.','zeynep')],
 [('Lacivert kutu boş. Gri kutuda bir düğme var. Düğme hangi renk kutuda? Tek kelime.','gri'),
  ('Düğmeyi gri kutudan alıp lacivert kutuya koydum. Hangi kutu boş? Tek kelime.','gri'),
  ('Düğmeyi kutuların dışına taşıdım. Kutularda kaç düğme kaldı? Yalnız rakam yaz.','0')],
 [('Saat 13:35 ile 14:09 arasında kaç dakika var?','34 dakika'),
  ('Bir buçuk gün kaç saat?','36 saat'),('Dokuz dakikanın üçte ikisi kaç saniye?','360 saniye')]
]
assert len(old)==20 and len(new)==4 and len({q for b in old+new for q,a in b})==72
if __name__=='__main__' and '--check' in sys.argv:
    print('PASS 72 ayrı soru, 24 konuşma')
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
            for i,block in enumerate(old+new,1):
                if i not in (18,23):continue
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
            for label,section in [('BOX',scores)]:
                print(label,len(section),[sum(r[k] for r in section) for k in range(2,7)],flush=True)
            assert len(scores)==6 and all(r[5] and r[6] for r in scores)
            c.clear()
            single,_=c.respond('Sergi için seçilen sözcük mercan. Tek kelimeyle tekrarla.')
            pair,proof=c.respond('Sergi için seçilen sözcük neydi? Tek kelime.',True)
            assert len(single)==1 and [x[2] for x in pair]==ids and not proof
            control=[norm(x[1])=='mercan' for x in single+pair]
            print('SWITCH',json.dumps(control),flush=True)
            assert all(control) and all(r[4] and r[6] for r in scores),'Tüm ham yanıtlar ve sonuçlar birlikte doğrulanmadı.'
if __name__=='__main__':main()

"""Aynı 168 soruda çevrimdışı geri dönüş ve sınırlı model denemesi. Kişisel veri yok."""
from pathlib import Path
import tempfile,hashlib,runpy,json,sys,time
from zipfile import ZipFile
root=Path(__file__).resolve().parents[1]
suite=runpy.run_path(str(root/'bg/yeni-donus-5764.py'))
prev=suite['base']
allblocks=prev['first']['old']+prev['first']['new']+prev['old']+suite['old']
assert len(allblocks)==56
if sys.argv[1]=='--offline':
    sys.path.insert(0,str(root/'pc/sohbet576'))
    from sohbet import Chat,tr
    class Fake:
        def dialogue(self,role,m,q):return dict(text='sentetik',data=dict(model=role,digest=role))
    c=Chat(Fake());total=proofs=0
    for group in allblocks:
        c.clear()
        for q,key in group:
            rows,r=c.respond(q,True)
            assert len(rows)==2
            total+=1
            if r:
                assert tr(r[0])==tr(key),q
                proofs+=1
    print('OFFLINE',total,proofs,'local',total-proofs,'model needed')
    assert total==168 and proofs==144
    sys.exit()
with tempfile.TemporaryDirectory() as d:
    archive=Path(d)/'Saturn.pyz'
    archive.write_bytes(ZipFile(sys.argv[1]).read(archive.name))
    sys.path.insert(0,str(archive))
    from sohbet import Chat,isolated,tr
    from yerel import exchange,dialogue
    print('ARCHIVE',hashlib.sha256(archive.read_bytes()).hexdigest(),flush=True)
    with isolated() as pc:
        seen=[]
        def broken(path,body=None):
            if path=='/api/tags':return exchange(path,body)
            # Yalnız testte, eksik plan yanıtını benzet. İkinci model gerçektir.
            return dict(model=body['model'],done=True,done_reason='length',message=dict(role='assistant',content='yarım içerik'))
        def measure(role,m,q):
            seen.append(role)
            return dialogue(pc,role,m,q,broken if role=='plan' else exchange)
        pc.dialogue=measure
        c=Chat(pc)
        r,proof=c.respond('Renk turuncu. Rengi yaz. Tek kelime.',True)
        assert seen==['plan','check'] and len(r)==1 and r[0][2] and 'yarım içerik' not in str(r)
        assert c.history[-1][1] is None and c.review_history[-1][1]==r[0][1]
        print('RECOVER',r[0][0],r[0][2],'only second response, no false agreement',flush=True)
        pc.dialogue=lambda role,m,q:dialogue(pc,role,m,q)
        groups=[suite['old'][1],suite['old'][7],[
          ("Oya saatini Sinan’a ödünç verdi. Saat şimdi kimde? Yalnız adı yaz.",'Sinan'),
          ("Sinan saati İlke’ye teslim etti. Saat kime ait? Tek kelime.",'Oya'),
          ("İlke saati sahibine geri verdi. Saat şu an kimde? Tek kelime.",'Oya')],[
          ("Dizide 18, 52 ve 90 sayıları tekrar ediyor. 400. sayı ne? Sadece sayı.",'18'),
          ("İlk 10 sayıyı attım. Kalan kısmın 15. sayısı nedir? Sadece sayı.",'18'),
          ("Baştan 7 sayıyı sildim. Yeni dizinin 3. sayısı ne? Yalnız rakamla.",'52')]]
        known=set(prev['allq']+suite['qs'])
        assert len({q for g in groups[2:] for q,a in g}-known)==6
        ids=set();results=[]
        for i,group in enumerate(groups):
            c.clear()
            for j,(q,key) in enumerate(group):
                rows,proof=c.respond(q,True)
                assert proof and tr(proof[0])==tr(key)
                pair=len(rows)==2 and all(row[2] for row in rows) and len({row[2] for row in rows})==2
                for row in rows:ids.add((row[0],row[2]))
                votes=sum(tr(row[1].strip('*'))==tr(key) for row in rows)
                results.append((pair,votes))
                print('RETEST',i+1,j+1,'rule correct','models',len(rows),'correct',votes,flush=True)
        print('MODELS',json.dumps(sorted(ids)))
        print('TOTAL',len(results),sum(r[0] for r in results),sum(r[0] and r[1]==2 for r in results),flush=True)
        assert len(ids)==2 and all(r[0] and r[1]==2 for r in results),'İki ham yanıtın tamamı doğrulanmadı.'

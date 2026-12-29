"""Yalnız yapay örneklerde, model bağlamını sadeleştirme deneyi. Kaynak ürüne dokunmaz."""
import runpy,sys,json,tempfile
from pathlib import Path
from zipfile import ZipFile
sets=runpy.run_path(str(Path(__file__).with_name('yeni-5764.py')))['cases']
with tempfile.TemporaryDirectory() as d:
 p=Path(d)/'Saturn.pyz';p.write_bytes(ZipFile(sys.argv[1]).read('Saturn.pyz'))
 sys.path.insert(0,str(p))
 from sohbet import isolated,Chat,tr
 from yerel import exchange,dialogue
 def send(path,payload=None):
    if path=='/api/chat':
        rows=payload['messages']
        # Her iki model yalnız kullanıcı öncüllerini görür. Önceki yanlış model cevabı taşınmaz.
        body='\n'.join(f'{i+1}. {m["content"]}' for i,m in enumerate(x for x in rows if x['role']=='user'))
        payload['messages']=[{'role':'system','content':'Türkçe yanıtla. İletileri sırayla işle. Yalnız son isteği yanıtla. Verileri güncelle, sonucu kontrol et. İstenen biçime uy. Açıklama ekleme. Araç kullanma.'},{'role':'user','content':body}]
    return exchange(path,payload)
 with isolated() as pc:
    c=Chat(pc);pc.dialogue=lambda role,h,q:dialogue(pc,role,h,q,send)
    log=[]
    for i,(_,items) in enumerate(sets,1):
        c.clear()
        for j,(q,expected) in enumerate(items,1):
            rows,rule=c.respond(q,True)
            assert not rule and len(rows)==2 and len(set(x[2] for x in rows))==2
            if i==j==1:print('MODELS',json.dumps([[x[0],x[2]] for x in rows]))
            raw=[tr(x[1].strip('*')) for x in rows]
            good=[x==tr(expected) for x in raw]
            item=[i,j,*good,all(good),raw[0]==raw[1]]
            print('TEST',json.dumps(item),flush=True);log.append(item)
    print('TRIAL',len(log),[sum(r[k] for r in log) for k in [2,3,4,5]],flush=True)
    assert len(log)==24 and all(r[4] for r in log),'Bütün ham yanıtlar doğrulanmadı'

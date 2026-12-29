import json,sys,os,tempfile
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
import izle as h
def reject(fn):
    try:fn()
    except (KeyError,TypeError,ValueError):return
    raise AssertionError('Geçersiz kayıt kabul edildi')
def run():
    h.verify_code()
    with tempfile.TemporaryDirectory() as d:
        d=Path(d)
        path=d/'valid.txt'
        def line(event,**data):return json.dumps(dict(event=event,sha=h.SHA,digest=h.DIGEST,session='S',**data))+'\n'
        rows=[line('BEGIN',trial=False,os='Windows',clocks=[0,0,0])]
        for i in range(4321):
            rows.append(line('SAMPLE',n=i,samples=i+1,gaps=0,clocks=[i*60]*3,seconds=i*60,counts={'ok':3,'sorun':0,'atla':0,'bekliyor':0},review={'state':'bekliyor','models':0}))
        rows.append(line('END',n=4321))
        path.write_text(''.join(rows),'utf8')
        assert h.check(path)['seconds']==259200
        for i,k,v in [(0,'trial',True),(1,'gaps',1),(3,'sha','other'),(4,'n',0),(5,'samples',0),(6,'clocks',[300,300,220]),(8,'session','new'),(-1,'event','TRIAL_OK')]:
            items=list(rows)
            items[i]=json.dumps(dict(json.loads(rows[i]),**{k:v}))+'\n'
            path.write_text(''.join(items),'utf8')
            reject(lambda:h.check(path))
        path.write_text(''.join(rows[:-1]),'utf8')
        reject(lambda:h.check(path))
        assert not h.check(path,partial=True)['complete']
        items=list(rows); t=json.loads(items[4]);t.update(clocks=[120]*3,seconds=120);items[4]=json.dumps(t)+'\n'
        path.write_text(''.join(items),'utf8')
        reject(lambda:h.check(path))
        print('PASS partial does not certify completion, duplicate timestamp rejected')
        print('PASS synthetic only: duration + nine invalid logs')
    log=h.run(True,False)
    reject(lambda:h.check(log))
    print('PASS trial is not acceptance')
if __name__=='__main__':run()

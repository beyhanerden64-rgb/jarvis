"""Deterministic acceptance checks. Artificial times never go in the device log."""
import sys, tempfile, json
from datetime import datetime,timezone,timedelta
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
import monitor as m
def test():
    t0=datetime(2026,1,1,tzinfo=timezone.utc)
    def rec(event,t,**kwargs):
        return dict(event=event,sha=m.SHA,utc=(t0+timedelta(seconds=t)).isoformat(),**kwargs)
    rows=[rec('START',0,origin=1,lane='chromium',goal=259200,trial=False)]
    for i in range(4321):
        rows.append(rec('SAMPLE',60*i+0.5,origin=1,seq=i,gap=60 if i else 0,elapsed=60*i,cost=.5,history=3,dom=50))
    rows.append(rec('PASS',259200.6,samples=4321,seconds=259200))
    with tempfile.TemporaryDirectory() as d:
        f=Path(d)/'validation.txt'
        def evaluate(r,fail=False):
            f.write_text(''.join(json.dumps(x)+'\n' for x in r),'utf8')
            try: m.audit(f,'chromium')
            except (ValueError,KeyError):
                if fail: return
                raise
            if fail: raise AssertionError('must reject')
        evaluate(rows)
        evaluate(rows[:-1],True)
        for i,k,v in [(0,'trial',True),(4,'sha','older'),(10,'origin',2),(34,'elapsed',13),(70,'gap',90),(3,'gap',1),(90,'seq',3),(3,'utc',rows[1]['utc']),(-1,'event','TRIAL_OK'),(100,'history',90)]:
            r=list(rows)
            r[i]=dict(r[i],**{k:v})
            evaluate(r,True)
        print('PASS synthetic boundary, 11 invalid sequences rejected')
if __name__=='__main__':test()

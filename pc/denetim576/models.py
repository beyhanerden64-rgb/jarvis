"""Check the actual helper with two locally installed models. No cloud or PC actions."""
import json, os, sys, time, tempfile, shutil
from pathlib import Path
from monitor import verify
def run():
    code=verify()['pc/jarvis_pc.py']
    with tempfile.TemporaryDirectory() as tmp:
        path=Path(tmp)/'jarvis_pc.py'
        path.write_bytes(code)
        sys.path.insert(0,tmp)
        import jarvis_pc as pc
        pc.WORK=tmp
        pairs=set()
        good=True
        for label, values in [('normal',(5,0,0,0)),('sorun',(5,1,1,0)),('eksik',(5,0,1,0)),
                              ('eksik',(0,0,0,0)),('eksik',(2,0,0,1)),('sorun',(0,1,0,1)),
                              ('normal',(37,0,0,0)),('eksik',(0,0,3,2)),('sorun',(11,2,7,4)),
                              ('sorun',(0,4,0,0)),('eksik',(0,0,0,12)),('normal',(1,0,0,0))]:
            counts=dict(zip(('ok','sorun','atla','bekliyor'),values))
            results=[]
            def ask(q,review):
                t=time.monotonic()
                try:
                    r=pc.local_model(q,review=review)
                except Exception as exc:
                    print('Model unavailable',type(exc).__name__,flush=True)
                    raise
                val=r['text'].casefold().strip().rstrip('.')
                results.append((r['data']['digest'],val))
                print(review,r['data']['model'],r['data']['digest'][:16],round(time.monotonic()-t,2),val if val in {'normal','sorun','eksik'} else 'INVALID',flush=True)
                return r
            result=pc.check_counts(counts,ask)
            print('CASE',values,label,result,flush=True)
            passed=(result['state']=='eşleşti' and result['models']>=2 and len(results)==3 and all(v==label for _,v in results))
            good=good and passed
            pairs.update(k for k,v in results)
        if not good or len(pairs)<2: raise SystemExit('Cross-check failed')
        print('PASS 12 cases, 36 model calls, distinct models',len(pairs))
if __name__=='__main__': run()

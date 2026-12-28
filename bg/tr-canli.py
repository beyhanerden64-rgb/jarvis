"""Yalnızca sabit, kişisel veri içermeyen örneklerle çevrimdışı ölçüm."""
import json, os, shutil, subprocess, sys, tempfile, time, re
from pathlib import Path
if os.environ.get("GITHUB_ACTIONS")!="true":
    raise SystemExit('Sadece test ortamı')
here=Path(__file__).resolve().parent
rows=json.loads((here/'tr-olcum.json').read_text(encoding='utf8'))
assert len(rows)==20
def tr(s):
    return s.strip().strip(' .!').replace('İ','i').replace('I','ı').lower()
with tempfile.TemporaryDirectory() as tmp:
    shutil.copy(here.parent/'pc'/'jarvis_pc.py',tmp)
    sys.path.insert(0,tmp)
    import jarvis_pc as pc

    with subprocess.Popen(['node','bg/tr-koruma.cjs','--live'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,bufsize=1,text=True) as p:
        for line in p.stdout:
            if not line.startswith('QUERY '):
                print(line.strip(),flush=True)
                continue
            q=json.loads(line[6:])
            t=time.monotonic()
            r=pc.tool('yerel_model',[q],False)
            assert r['data']['model'].lower()==os.environ['TEST_MODEL'].lower()
            print('MODEL',repr(r['text'][:200]),round(time.monotonic()-t,2),flush=True)
            print(json.dumps(dict(r,ok=r.get('ok') is not False and r['data'].get('ok') is not False)),file=p.stdin,flush=True)
        assert p.wait()==0

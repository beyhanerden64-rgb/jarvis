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
    def ask(q):
        r=pc.tool('yerel_model',[q],False)
        assert r['data']['model'].lower()==os.environ['TEST_MODEL'].lower()
        return r['text'].strip()
    results=[]
    for i,(q,correct) in enumerate(rows,1):
        t=time.monotonic()
        actual=ask(q)
        ok=tr(actual)==correct
        print('SCORE',i,repr(actual[:100]),'ok',ok,round(time.monotonic()-t,2),flush=True)
        results.append(ok)
    print('TOTAL',sum(results),len(rows),flush=True)
    txt=subprocess.check_output(['node','bg/yerel-incelik.cjs','--prompts']).decode('utf8')
    prompts=json.loads(next(x[6:] for x in txt.splitlines() if x.startswith('CASES ')))
    assert len(prompts)==3
    review=True
    for mode,q in zip(['plan','check','risk'],prompts):
        s=ask(q)
        print('REVIEW',mode,repr(s[:400]),flush=True)
        if re.search(r'\b\d+([,.]\d+)?\s*(?:mb|gb|kb|sn|saniye|dakika|saat|%)|%\s*\d+',s,re.I):
            review=False
    assert all(results) and review, 'Eksik doğruluk veya kaynaksız ölçü'


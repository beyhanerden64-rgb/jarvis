"""Gerçek yerel modelle sabit sentetik görevler. Yalnız izole CI ortamı."""
from pathlib import Path
import json, os, shutil, subprocess, sys, tempfile, time
if os.environ.get('GITHUB_ACTIONS') != 'true':
    raise SystemExit('Yalnız CI')
cases = subprocess.check_output(['node','bg/yerel-incelik.cjs','--prompts']).decode('utf8')
prompts = json.loads(next(x[6:] for x in cases.splitlines() if x.startswith('CASES ')))
assert len(set(prompts))==3
with tempfile.TemporaryDirectory() as tmp:
    shutil.copy(Path(__file__).resolve().parents[1]/'pc'/'jarvis_pc.py',tmp)
    sys.path.insert(0,tmp)
    import jarvis_pc as pc
    answers=set()
    for mode, prompt in zip(['plan','check','risk'],prompts):
        t=time.monotonic()
        answer=pc.tool('yerel_model',[prompt],False)
        assert 'qwen2.5:7b'==answer['data']['model']
        text=answer['text'].strip()
        print('REVIEW',mode,round(time.monotonic()-t,2),repr(text[:440]),flush=True)
        assert len(text)>10 and text not in answers
        answers.add(text)
    print('PASS 3 independent requests, different outputs. Manual quality review required.')

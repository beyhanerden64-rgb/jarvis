"""Yalnızca geçici CI ortamında dosya, kaynaklar ve Windows envanteri."""
import os, sys, tempfile, re, subprocess
from pathlib import Path
if os.environ.get('GITHUB_ACTIONS')!='true' or os.name!='nt':raise SystemExit('Windows CI gerekir')
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'pc'))
import jarvis_pc as j
with tempfile.TemporaryDirectory(dir=j.HOME) as tmp:
    j.WORK=tmp
    s='Satürn I İ Ş ğ Ç – yaz ve oku'
    name='Denetim.txt'
    j.tool('dosya_olustur',[name,s],True)
    assert (Path(tmp)/name).read_text(encoding='utf-8')==s
    assert j.tool('dosya_oku',[str(Path(tmp)/name)],True)['text']==s
    print('PASS LIVE Windows Türkçe dosya yazma ve okuma')
assert not Path(tmp).exists()
print('PASS LIVE Windows geçici dosya temizliği')
d=j.tool('sistem_ozet',[],False)['data']
assert d['CPU'].startswith('%') and 'GB' in d['RAM'] and d['Disk'] and d['Disk']!='?',repr(d)
print('PASS LIVE CPU RAM disk')
assert re.search(r'\d+x\d+',j.tool('monitor',[],False)['text'])
print('PASS LIVE monitör çözünürlüğü')
n=int(subprocess.check_output(['powershell','-NoProfile','-Command',"@(Get-Printer -ErrorAction Stop).Count"],text=True).strip())
p=j.tool('yazici',[],False)['text']
assert (p=='Yazıcı yok' if n==0 else len(p.splitlines())==n)
print('PASS LIVE yazıcı listesi',n)

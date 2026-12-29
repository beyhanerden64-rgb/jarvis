"""Eski ve yeni terminali karşılaştırır. Dış bağlantı veya yapay zekâ kullanmaz."""
from pathlib import Path
import json,runpy,sys
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'pc/sohbet576'))
from sohbet import Chat,tr
cases=runpy.run_path(str(root/'bg/iliski-5764.py'))
class Record:
    def __init__(self):self.pack=[]
    def dialogue(self,role,h,q):
        self.pack.append([role,list(h),q])
        return dict(text='ölçüm '+role,data=dict(model=role,digest=role))
pc=Record()
c=Chat(pc)
answers=[]
for i,b in enumerate(cases['old']+cases['new'],1):
    c.clear()
    for j,(q,expected) in enumerate(b,1):
        rows,rule=c.respond(q,True)
        assert len(rows)==2
        if rule:assert tr(rule[0])==tr(expected),(i,j)
        answers.append([i,j,rule[0] if rule else None])
assert len(pc.pack)==144
print('Kural denetimi',sum(x[-1] is not None for x in answers))
if len(sys.argv)==2:
    Path(sys.argv[1]).write_text(json.dumps([pc.pack,answers]),'utf-8')

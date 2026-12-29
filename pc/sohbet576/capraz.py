"""Geçmişteki 18 örnek ve farklı verili 12 yeni soru. Ölçüm, yanıt üretimine sonuç göndermez."""
from pathlib import Path
import sys,ast,json,time
sys.path.insert(0,str(Path(__file__).resolve().parent))
from sohbet import Chat,isolated,tr
tree=ast.parse(Path(__file__).with_name('olc.py').read_text('utf8'))
baseline=ast.literal_eval(next(n.value for n in ast.walk(tree) if isinstance(n,ast.Assign) and isinstance(n.targets[0],ast.Name) and n.targets[0].id=='cases'))
assert len(baseline)==6 and all(len(b)==3 for b in baseline)
extra=[
 [('Selma, Irmak, Tuna ve Baran sıraya girdi. Selma ikinci. Baran son. Tuna ilk. Üçüncü kim? Tek kelime.', 'ırmak'),
 ('İkinci ile üçüncü yer değiştirdi. İkinci kim oldu? Tek kelime.', 'ırmak'),('Birinci ve son yer değiştirdi. Son kim? Tek kelime.', 'tuna')],
 [('Sepette 14 elma var, 5 elma alındı. Kaç elma kaldı? Yalnız rakam yaz.', '9'),
 ('Sepete 12 elma eklendi. Kaç elma oldu? Yalnız rakam yaz.', '21'),('Üç elma çıkarıldı. Kaç elma kaldı? Yalnız rakam yaz.', '18')],
 [('Bugün cuma. 10 gün sonrası hangi gün? Tek kelime.', 'pazartesi'),
 ('Bugün hâlâ cuma. Üç gün öncesi hangi gün? Tek kelime.', 'salı'),('Salıdan iki hafta sonrası hangi gün? Tek kelime.', 'salı')],
 [('Bir anahtar çekmecede, bir yüzük dolapta. Yüzük nerede? Tek kelime.', 'dolapta'),
 ('Anahtarı çekmeceden alıp masaya koydum. Anahtar şimdi nerede? Tek kelime.', 'masada'),
 ('Yüzüğe dokunmadım. Yüzük nerede? Tek kelime.', 'dolapta')]
]
def normalize(w):return tr(w.strip().strip('*')).strip()
def main():
    ids=None
    marks=[]
    with isolated() as pc:
        c=Chat(pc)
        for i,block in enumerate(baseline+extra):
            c.clear()
            for j,(q,want) in enumerate(block):
                t=time.monotonic()
                rows,proof=c.respond(q,True)
                elapsed=round(time.monotonic()-t,2)
                ds=[r[2] for r in rows]
                if not (len(rows)==2 and len(set(ds))==2 and all(ds)):
                    raise ValueError('İki gerçek model yanıtı yok')
                if ids is None:
                    ids=ds;print('MODELS',[(r[0],r[2]) for r in rows],flush=True)
                assert ids==ds
                got=[normalize(r[1]) for r in rows]
                # Model sonuçları ayrı tutulur. Kural yokken çelişki doğrulanmış sayılmaz.
                final=normalize(proof[0]) if proof else got[0] if got[0]==got[1] else None
                flags=[v==normalize(want) for v in got]
                assert rows[0][1] and rows[1][1]
                row=[i+1,j+1,*flags,all(flags),bool(proof),final==normalize(want),elapsed,
                     'kural' if proof else 'uyum' if final is not None else 'farklı']
                print('CHECK',json.dumps(row,ensure_ascii=False),flush=True)
                marks.append(row)
    for tag,part in [('BASE',marks[:18]),('NEW',marks[18:]),('ALL',marks)]:
        print(tag,len(part),[sum(t[k] for t in part) for k in range(2,7)],flush=True)
    assert len(marks)==30
    if not all(r[4] for r in marks):
        raise AssertionError('İki model her soruda beklenen tam yanıtı vermedi.')
if __name__=='__main__':main()

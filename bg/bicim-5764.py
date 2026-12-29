"""Ürün ve ilk 72 sorudan bağımsız yeni Türkçe örnekler. Yalnız test için yapay veriler."""
from pathlib import Path
from zipfile import ZipFile
import re, json, tempfile, hashlib, sys, time, runpy
cases=[
 ('plan',[
 ('Bir müze turu 13.40’ta başlayıp 45 dakika sürecek. Bitiş saatini yalnız SS:DD biçiminde yaz.','14:25'),
 ('Başlangıcı 20 dakika ertelediler. Yeni bitiş saati ne? Yalnız SS:DD yaz.','14:45'),
 ('Son plana göre bitişten 15 dakika önce ayrılırsam saat kaç olur? Yalnız SS:DD yaz.','14:30')]),
 ('düzeltme',[
 ('Bugünkü sunumun başlığı Deniz, yarınınki Orman. Bugünkü başlığı tek kelime yaz.','Deniz'),
 ('Düzeltme, bugünkü başlık Okyanus oldu. Yarınki başlığı tek kelime yaz.','Orman'),
 ('İlk söylediğim değil, güncel bugünkü başlığı tek kelime yaz.','Okyanus')]),
 ('belirsizlik',[
 ('Bir yarışta Pelin, Arda’dan önce bitirdi. Suna da Arda’dan önce bitirdi. Bu üçünden sonuncu kim? Yalnız adı yaz.','Arda'),
 ('Şu an birinci kesin olarak belli mi? Yalnız evet veya hayır yaz.','Hayır'),
 ('Suna, Pelin’den sonra bitirdi. Birinci kim? Yalnız adı yaz.','Pelin')]),
 ('stok',[
 ('Dört paket var, her pakette altı kart var. Toplam kart sayısını yalnız rakamla yaz.','24'),
 ('Bir paketi hiç açmadan verdim. Elimde kalan kart sayısını yalnız rakamla yaz.','18'),
 ('Kalanlardan beş kartı ayırdım. Ayırmadığım kart sayısını yalnız rakamla yaz.','13')]),
 ('koşul',[
 ('Lamba sadece iki anahtar da açıksa yanıyor. A açık, B kapalı. Lamba yanıyor mu? Sadece evet veya hayır.','Hayır'),
 ('B anahtarını açtım. Lamba yanıyor mu? Yalnız evet veya hayır.','Evet'),
 ('Her iki anahtarı kapattım, sonra sadece B’yi açtım. Lamba yanıyor mu? Sadece evet veya hayır.','Hayır')]),
 ('sıralama',[
 ('Bir metinde sırasıyla kedi, ağaç ve elma yazıyor. Ortadaki kelimeyi tek başına yaz.','ağaç'),
 ('Bu üç kelimeyi Türkçe alfabetik sıraya koy. Yalnız ilk kelimeyi yaz.','ağaç'),
 ('Alfabetik sıradaki son kelimeyi tek başına yaz.','kedi')]),
 ('öncelik',[
 ('Önce mavi, sonra sarı, en son mor kartı masaya koydum. İlk koyduğum kartın rengini tek kelime yaz.','mavi'),
 ('Ortadaki kartı kaldırdım. Kaldırılan kartın rengini tek kelime yaz.','sarı'),
 ('Kaldırdığım kartı sıranın sonuna ekledim. Artık ikinci kart hangi renk? Tek kelime.','mor')]),
 ('kısıt',[
 ('A salonu 8, B salonu 12, C salonu 20 kişilik. On kişiye yeten en küçük salonun yalnız harfini yaz.','B'),
 ('Gruba dört kişi daha katıldı. Şimdi herkese yeten en küçük salonun yalnız harfini yaz.','C'),
 ('Son gruptan altı kişi ayrıldı. Artık yeterli olan en küçük salonun yalnız harfini yaz.','A')])]
def run(pack):
    first=runpy.run_path(str(Path(__file__).with_name('iliski-5764.py')))
    old={q for b in first['old']+first['new'] for q,_ in b}
    questions={q for _,s in cases for q,_ in s}
    assert len(questions)==24 and not old&questions and len(old)==72
    with ZipFile(pack) as z: blob=z.read('Saturn.pyz')
    sha=hashlib.sha256(blob).hexdigest()
    assert sha=='f0d273fccdede57207252601e7bccb09c22dae2a46c8f233ea9629c36c9443e0'
    print('PYZ',sha)
    with tempfile.TemporaryDirectory() as td:
        path=Path(td)/'Saturn.pyz';path.write_bytes(blob)
        sys.path.insert(0,str(path))
        from sohbet import Chat,isolated,tr
        assert str(path) in sys.modules['sohbet'].__file__
        norm=lambda s:tr(s.strip().strip('*')).strip()
        ids=None
        with isolated() as pc:
            results=[]
            c=Chat(pc)
            for i,(topic,qs) in enumerate(cases,1):
                c.clear()
                for j,(q,a) in enumerate(qs,1):
                    start=time.monotonic()
                    rows,proof=c.respond(q,True)
                    assert len(rows)==2 and len(set(x[2] for x in rows))==2 and all(x[2] and x[1] for x in rows)
                    if ids is None:
                        ids=[(x[0],x[2]) for x in rows]
                        print('MODELS',json.dumps(ids),flush=True)
                    assert ids==[(x[0],x[2]) for x in rows]
                    raw=[norm(x[1]) for x in rows]
                    match=[x==norm(a) for x in raw]
                    # Yalnız örnek yanıt sınıfları. Bilinmeyen serbest metni kayda yazma.
                    def view(t):
                        tokens=re.findall(r"\d{1,2}[:.]\d{2}|\d+|[a-z]+",t)
                        valid=['hayir','evet','deniz','okyanus','orman','pelin','arda','suna','kedi','elma','agac','sari','mor','mavi','a','b','c','alti','on','uc','sekiz','yirmi','dort']
                        if i==1:keep=[x for x in tokens if re.fullmatch(r'\d{1,2}[:.]\d{2}',x)]
                        elif i==4:keep=[x for x in tokens if x.isdigit() or x in valid[-6:]]
                        elif i==8:keep=[x for x in tokens if x in ['a','b','c']]
                        else:keep=[x for x in tokens if x in valid[:-9]]
                        exact=len(tokens)==len(keep)==1 and keep[0].replace('.',':')==norm(a)
                        return [keep[:10],len(tokens),exact]
                    print('FORM',json.dumps([i,j,*[view(x) for x in raw]]),flush=True)
                    source='kural' if proof else 'uyum' if raw[0]==raw[1] else 'farklı'
                    final=norm(proof[0]) if proof else raw[0] if raw[0]==raw[1] else None
                    row=[i,j,*match,all(match),bool(proof),final==norm(a),round(time.monotonic()-start,3),source,raw[0]==raw[1]]
                    print('CHECK',json.dumps(row,ensure_ascii=False),flush=True)
                    results.append(row)
            print('NEW24',len(results),[sum(r[k] for r in results) for k in range(2,7)],flush=True)
            assert len(results)==24 and all(r[4] and r[6] for r in results),'Yeni konuşmalarda bütün yanıtlar doğrulanamadı.'
if __name__=='__main__':run(Path(sys.argv[1]))

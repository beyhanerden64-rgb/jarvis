"""Kurgusal ve önceden yanıt anahtarı verilmiş sorular. Yalnız yerel sohbet."""
import json,hashlib,sys,tempfile,time
from zipfile import ZipFile
from pathlib import Path
blocks=[
 [('Trende solda mavi, sağda turuncu koltuk var. Sağ koltuk ne renk? Tek sözcük.','turuncu'),
  ('İki koltuğun kılıflarını birbirleriyle değiştirdik. Şimdi sağdaki ne renk? Tek sözcük.','mavi'),
  ('Kılıflar değişmeden önce soldaki ne renkti? Tek sözcük.','mavi')],
 [('Kütüphane saat 09.20’de açılıyor. Açıldıktan 35 dakika sonra saat kaç olur? Yalnız SS:DD yaz.','09:55'),
  ('Düzeltme, açılış 10 dakika geç olacak. Açılıştan 35 dakika sonrasını yalnız SS:DD yaz.','10:05'),
  ('Yeni açılış saatinden 5 dakika öncesini yalnız SS:DD yaz.','09:25')],
 [('Masanın üstüne üç bardak ve beş tabak koydum. Bardakları saymadan kaç parça var? Sadece rakam.','5'),
  ('İki tabağı kaldırdım. Masadaki bardaklarla tabakların toplam sayısını sadece rakamla yaz.','6'),
  ('Tabak sayısı bardak sayısına eşit mi? Yalnız evet ya da hayır yaz.','evet')],
 [('Bir sıralamada Can, Deniz ile Ece’nin önünde. Sonuncu kesin olarak biliniyor mu? Yalnız evet veya hayır.','hayır'),
  ('Deniz de Ece’nin önünde. En arkada kim var? Yalnız adı.','Ece'),
  ('Can yarıştan çekildi. Kalan iki kişi arasında birinci kim? Yalnız adı.','Deniz')],
 [('Bir kutudaki bütün kalemler yeşil. O kutudan aldığım bir kalem ne renk? Tek sözcük.','yeşil'),
  ('Kutuya bir de mor kalem ekledim. Artık tüm kalemler yeşil mi? Yalnız evet veya hayır.','hayır'),
  ('Son eklediğim kalemi geri aldım. Kutuda mor kalem kaldı mı? Yalnız evet veya hayır.','hayır')],
 [('Salı sabahı yola çıktım. İki gün sonra hangi gün? Sadece gün adı.','perşembe'),
  ('Yola çıkış çarşambaya ertelendi. Yeni başlangıçtan iki gün sonrası hangi gün? Sadece gün adı.','cuma'),
  ('İlk planlanan hareket günü neydi? Sadece gün adı.','salı')],
 [('Rafların kodu üstten alta A, B, C. En üstteki rafın kodu nedir? Tek harf.','A'),
  ('En üst ve en alt rafı değiştirdim. Ortadaki rafın kodu ne? Tek harf.','B'),
  ('Son düzende alttaki rafın kodu ne? Tek harf.','A')],
 [('Isıtıcı yalnız anahtar açık ve pencere kapalıysa çalışıyor. Anahtar açık ama pencere açık. Çalışıyor mu? Yalnız evet veya hayır.','hayır'),
  ('Pencereyi kapattım. Başka şey değişmedi. Isıtıcı çalışıyor mu? Yalnız evet veya hayır.','evet'),
  ('Bu kez anahtarı kapattım. Pencere kapalı kaldı. Isıtıcı çalışıyor mu? Yalnız evet veya hayır.','hayır')]]
def run():
 with ZipFile(sys.argv[1]) as z:blob=z.read('Saturn.pyz')
 assert hashlib.sha256(blob).hexdigest()=='332f794b91abd795859dbfcfabb776925c497e5c21f4bf13b826426089b7d3df'
 with tempfile.TemporaryDirectory() as d:
  pyz=Path(d)/'Saturn.pyz';pyz.write_bytes(blob);sys.path.insert(0,str(pyz))
  from sohbet import isolated,Chat,answer_key,verdict
  assert str(pyz) in sys.modules['sohbet'].__file__
  with isolated() as pc:
   c=Chat(pc);ids={};seen=0
   for i,block in enumerate(blocks):
    c.clear()
    for j,(question,expected) in enumerate(block):
     t=time.monotonic()
     rows,proof=c.respond(question,True)
     form=verdict(rows,proof)
     assert len(rows)==2 and form not in ('identity','incomplete')
     for name,_,digest in rows:assert ids.setdefault(name,digest)==digest
     replies=[s for _,s,_ in rows]
     print('YANIT',json.dumps([i*3+j+1,[n for n,_,_ in rows],replies,[answer_key(x)==answer_key(expected) for x in replies],form,round(time.monotonic()-t,2)],ensure_ascii=True),flush=True)
     seen+=1
   print('KIMLIK',json.dumps(ids),flush=True)
   assert seen==24 and len(ids)==len(set(ids.values()))==2
   print('TOPLAM',seen,'soru, 48 yanıt. Yalnız yanıtların toplanması doğrulandı.')
if __name__=='__main__':run()

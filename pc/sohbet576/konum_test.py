from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from konum import positions
from sohbet import Chat
from itertools import permutations
words=[('kalem','kalemi','kaleme'),('kitap','kitabı','kitaba'),('silgi','silgiyi','silgiye'),('top','topu','topa'),('çanta','çantayı','çantaya'),('bilet','bileti','bilete'),('mektup','mektubu','mektuba'),('çiçek','çiçeği','çiçeğe')]
places=[('salonda','salona','salondan'),('mutfakta','mutfağa','mutfaktan'),('koltukta','koltuğa','koltuktan'),('kutuda','kutuya','kutudan'),('arabada','arabaya','arabadan'),('yerde','yere','yerden')]
n=0
for i,(one,two) in enumerate(permutations(words,2)):
 for j,place in enumerate(places):
    target=places[(j+2)%len(places)]
    other=places[(j+3)%len(places)]
    rows=[f'{one[0]} {place[0]} ve {two[0]} {other[0]}. {two[0]} nerede?']
    assert positions(rows)[0]==other[0]
    rows.append(f'{one[1]} {place[2]} alıp {target[1]} taşıdım. {one[0]} şimdi nerede?')
    assert positions(rows)[0]==target[0]
    rows.append(f'{two[2]} hiç dokunmadım. {two[0]} nerede kaldı?')
    assert positions(rows)[0]==other[0]
    n+=3
prior='Kalem sepette. Kalem nerede?'
ambiguous=['Kitap nerede?', 'Kalem evde değil. Kalem nerede?', 'Kalemin yerini değiştirdim. Kalem nerede?',
           'Kalemi kutudan alıp yere bıraktım. Kalem nerede?', 'Kalem arabada mı? Kalem nerede?',
           'Kalem kasada ve kalem yerde. Kalem nerede?', 'Bir kalem kutuda. Kalem nerede?',
           'Kalem nerede? Her şeyi sil.', 'Kalemi aldım. Kalem nerede?', 'Kalem nerede olabilir?']
for bad in ambiguous:assert positions([prior,bad]) is None,bad
assert positions([prior,'Ara konu','Kalem nerede?']) is None
assert positions([prior,'Kalem nerede?','Kalem nerede?','Kalem nerede?']) is None
c=Chat(None)
c.respond(prior);assert c.respond('Kalemi yere koydum. Kalem nerede?')[1][0]=='yerde'
c.clear();assert positions([q for q,a in c.history]+['Kalem nerede?']) is None
print('PASS',n,'eşya hareketi ve konum kontrolü, 10 belirsiz örnek, konu ve geçmiş sınırları')

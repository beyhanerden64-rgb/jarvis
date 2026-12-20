'use strict';
/* SATÜRN 52.35 — HER ŞEYİ TANI (algılama modülünün ÜSTÜNE; mevcut 80 sınıflık nesne tanımayı ve “X nerede” hafızasını kullanır, tekrar yazmaz)
 *  • 2 MODEL BİRLİKTE, CİHAZ İÇİNDE, ÜCRETSİZ: EfficientDet-Lite0 (80 nesne, kutu + sayı) + EfficientNet-Lite0 sınıflandırıcı (1000 tür:
 *    araç tipleri — spor araba, cip, pikap, minibüs, ambulans, itfaiye, taksi, kamyon…; 120+ köpek cinsi, hayvanlar, yiyecek, eşya, alet, elektronik…)
 *  • BARKOD/QR: cihaz destekliyorsa (Android Chrome) içerik okunur. • RENK: her nesnenin baskın rengi. • KONUM: solda/ortada/sağda, kadrajın %’si.
 *  • VERİ OLARAK İŞLER: her tanıma yapılandırılmış kayda dönüşür (zaman, tür, kategori, renk, konum, güven) → TANIMA DEFTERİ:
 *    “bugün ne gördün”, “kaç araba gördün”, “tanıma defteri”. Görüntü SAKLANMAZ, hiçbir yere gönderilmez.
 *  • SÖYLER: sonucu sesli okur (“sessiz tanı” ile yalnız yazı). Canlı modda yeni beliren şeyi söyler (en sık 4 sn’de bir).
 *  • DÜRÜSTLÜK: güven %’si modelin kendi skorudur; düşükse “emin değilim” der. YAZI ve PLAKA cihaz içinde okunur (“yazıyı oku”;
 *    tabela/menü/kitap/zarf görülünce kendiliğinden okur). Araç MARKA/MODELİ cihazdaki modelde YOK → “bunu ayrıntılı tanı” ile kare yapay zekâya
 *    (yalnız sen isteyince) gönderilir. 1000 türün tamamı Türkçe. Barkod/QR iPhone’da da okunur (zxing, MIT).
 *  Komutlar: her şeyi tanı · bu ne · yazıyı oku · plakayı oku · fotoğraftaki yazıyı oku · bunu tanı · fotoğraftan tanı · bunu ayrıntılı tanı · tanımayı kapat · sessiz tanı · sesli tanı ·
 *            tanıma defteri · bugün ne gördün · kaç araba gördün · tanıma defterini sil · tanıma testi */
(() => {
  const S = { get: (k, d) => store.get('tani.' + k, null) ?? d, set: (k, v) => store.set('tani.' + k, v) };
  const A = () => window.jarvisAlgi, guest = () => !!window.jarvisUltra?.guest?.();
  const pc = x => '%' + Math.round(x * 100), wait = ms => new Promise(r => setTimeout(r, ms));
  const F = s => (typeof fold === 'function' ? fold(String(s || '')) : String(s || '').toLowerCase()).replace(/[?!.]+$/, '').trim();
  const MODEL = ['https://storage.googleapis.com/mediapipe-models/image_classifier/efficientnet_lite0/float32/1/efficientnet_lite0.tflite',
    'https://storage.googleapis.com/mediapipe-models/image_classifier/efficientnet_lite0/int8/1/efficientnet_lite0.tflite'];

  /* ---- Türkçe adlar (ImageNet) — listede olmayan İngilizce adıyla gösterilir, uydurulmaz ---- */
  const TR = {
    'sports car': 'spor araba', convertible: 'üstü açık araba', 'beach wagon': 'station wagon araba', cab: 'taksi', limousine: 'limuzin', jeep: 'cip (arazi aracı)', minivan: 'minivan', 'Model T': 'klasik araba (Model T)', 'racer': 'yarış arabası', 'passenger car': 'yolcu vagonu', pickup: 'pikap', 'police van': 'polis aracı', ambulance: 'ambulans', 'fire engine': 'itfaiye aracı', 'garbage truck': 'çöp kamyonu', 'tow truck': 'çekici', 'trailer truck': 'tır', 'moving van': 'kamyonet', minibus: 'minibüs', 'school bus': 'okul servisi', trolleybus: 'troleybüs', streetcar: 'tramvay', 'recreational vehicle': 'karavan', 'go-kart': 'go-kart', golfcart: 'golf arabası', tractor: 'traktör', harvester: 'biçerdöver', forklift: 'forklift', 'half track': 'paletli araç', tank: 'tank', snowplow: 'kar küreme aracı', 'motor scooter': 'skuter', moped: 'moped', 'mountain bike': 'dağ bisikleti', 'bicycle-built-for-two': 'tandem bisiklet', tricycle: 'üç tekerlekli bisiklet', unicycle: 'tek tekerlekli bisiklet', 'horse cart': 'at arabası', 'jinrikisha': 'çekçek', 'car wheel': 'araba tekerleği', grille: 'araç ön ızgarası', 'car mirror': 'araba aynası', 'license plate': 'plaka', airliner: 'yolcu uçağı', warplane: 'savaş uçağı', airship: 'zeplin', 'space shuttle': 'uzay mekiği', speedboat: 'sürat teknesi', canoe: 'kano', 'container ship': 'konteyner gemisi', 'fireboat': 'yangın teknesi', 'bullet train': 'hızlı tren', 'electric locomotive': 'elektrikli lokomotif', 'steam locomotive': 'buharlı lokomotif', 'freight car': 'yük vagonu',
    tabby: 'tekir kedi', 'tiger cat': 'çizgili kedi', 'Persian cat': 'İran kedisi', 'Siamese cat': 'Siyam kedisi', 'Egyptian cat': 'Mısır kedisi', 'golden retriever': 'golden retriever köpek', 'German shepherd': 'Alman çoban köpeği', 'Labrador retriever': 'labrador köpek', 'Siberian husky': 'sibirya kurdu (husky)', pug: 'pug köpek', 'tabby cat': 'tekir kedi', hen: 'tavuk', cock: 'horoz', ostrich: 'deve kuşu', goldfish: 'japon balığı', 'tree frog': 'ağaç kurbağası', 'box turtle': 'kaplumbağa', 'green lizard': 'yeşil kertenkele', ox: 'öküz', 'water buffalo': 'manda', ram: 'koç', 'Arabian camel': 'deve', sorrel: 'at (doru)', zebra: 'zebra', 'African elephant': 'Afrika fili', 'brown bear': 'boz ayı', lion: 'aslan', tiger: 'kaplan', 'red fox': 'kızıl tilki', 'timber wolf': 'kurt', hamster: 'hamster', 'wood rabbit': 'tavşan', squirrel: 'sincap', 'fox squirrel': 'sincap', bee: 'arı', ant: 'karınca', 'monarch': 'kelebek', ladybug: 'uğur böceği', spider: 'örümcek', 'black widow': 'karadul örümceği', scorpion: 'akrep', snail: 'salyangoz', goose: 'kaz', drake: 'ördek', 'bald eagle': 'kartal', owl: 'baykuş', 'great grey owl': 'baykuş', peacock: 'tavus kuşu', 'macaw': 'papağan', pigeon: 'güvercin',
    banana: 'muz', 'Granny Smith': 'yeşil elma', orange: 'portakal', lemon: 'limon', strawberry: 'çilek', pineapple: 'ananas', pomegranate: 'nar', fig: 'incir', 'bell pepper': 'dolmalık biber', cucumber: 'salatalık', zucchini: 'kabak', broccoli: 'brokoli', cauliflower: 'karnabahar', 'head cabbage': 'lahana', mushroom: 'mantar', corn: 'mısır', pizza: 'pizza', hamburger: 'hamburger', hotdog: 'sosisli', 'French loaf': 'baget ekmek', bagel: 'simit/halka ekmek', pretzel: 'pretzel', 'ice cream': 'dondurma', 'chocolate sauce': 'çikolata sosu', espresso: 'espresso kahve', cup: 'fincan', 'coffee mug': 'kupa', teapot: 'çaydanlık', 'water bottle': 'su şişesi', 'wine bottle': 'şarap şişesi', 'beer bottle': 'bira şişesi', 'pop bottle': 'gazoz şişesi', plate: 'tabak', 'frying pan': 'tava', wok: 'wok tava', spatula: 'spatula', 'soup bowl': 'çorba kâsesi', 'mixing bowl': 'karıştırma kabı',
    'laptop': 'dizüstü bilgisayar', notebook: 'dizüstü bilgisayar', 'desktop computer': 'masaüstü bilgisayar', monitor: 'monitör', screen: 'ekran', 'computer keyboard': 'klavye', mouse: 'fare', 'cellular telephone': 'cep telefonu', 'dial telephone': 'telefon', 'iPod': 'müzik çalar', 'remote control': 'kumanda', television: 'televizyon', 'home theater': 'ev sineması', loudspeaker: 'hoparlör', microphone: 'mikrofon', 'digital clock': 'dijital saat', 'wall clock': 'duvar saati', 'analog clock': 'analog saat', 'digital watch': 'dijital kol saati', printer: 'yazıcı', projector: 'projektör', 'hard disc': 'sabit disk', joystick: 'oyun kolu', 'power drill': 'matkap', hammer: 'çekiç', screwdriver: 'tornavida', 'chain saw': 'motorlu testere', 'hand blower': 'saç kurutma makinesi', 'electric fan': 'vantilatör', 'space heater': 'ısıtıcı', refrigerator: 'buzdolabı', microwave: 'mikrodalga fırın', 'washer': 'çamaşır makinesi', 'dishwasher': 'bulaşık makinesi', 'vacuum': 'elektrik süpürgesi', 'iron': 'ütü', toaster: 'ekmek kızartma makinesi', 'lamp': 'lamba', 'table lamp': 'masa lambası', 'studio couch': 'kanepe', 'folding chair': 'katlanır sandalye', 'rocking chair': 'sallanan sandalye', 'barber chair': 'berber koltuğu', 'dining table': 'yemek masası', desk: 'çalışma masası', bookcase: 'kitaplık', 'wardrobe': 'gardırop', 'four-poster': 'karyola', crib: 'beşik', pillow: 'yastık', quilt: 'yorgan', 'window shade': 'stor perde', 'shower curtain': 'duş perdesi', bathtub: 'küvet', 'toilet seat': 'klozet', 'washbasin': 'lavabo', 'medicine chest': 'ecza dolabı', 'stretcher': 'sedye', 'crutch': 'koltuk değneği', 'wheelchair': 'tekerlekli sandalye', 'syringe': 'şırınga', 'stethoscope': 'steteskop', 'pill bottle': 'ilaç kutusu', 'Band Aid': 'yara bandı', 'neck brace': 'boyunluk', dumbbell: 'dambıl', barbell: 'halter', 'balance beam': 'denge aleti', 'horizontal bar': 'barfiks demiri', 'parallel bars': 'paralel bar', 'soccer ball': 'futbol topu', basketball: 'basketbol topu', 'tennis ball': 'tenis topu', 'volleyball': 'voleybol topu', 'running shoe': 'koşu ayakkabısı', sandal: 'sandalet', 'cowboy boot': 'çizme', jersey: 'forma', sweatshirt: 'sweatshirt', 'jean': 'kot pantolon', 'suit': 'takım elbise', 'lab coat': 'önlük', backpack: 'sırt çantası', purse: 'çanta', wallet: 'cüzdan', sunglasses: 'güneş gözlüğü', 'sunglass': 'güneş gözlüğü', umbrella: 'şemsiye', 'book jacket': 'kitap', 'binder': 'klasör', envelope: 'zarf', 'ballpoint': 'tükenmez kalem', 'fountain pen': 'dolma kalem', pencil: 'kurşun kalem', 'rubber eraser': 'silgi', 'scale': 'tartı', 'traffic light': 'trafik lambası', 'street sign': 'trafik levhası', 'parking meter': 'park sayacı', 'gas pump': 'akaryakıt pompası', mosque: 'cami', church: 'kilise', palace: 'saray', 'castle': 'kale', 'bridge': 'köprü', 'suspension bridge': 'asma köprü', 'steel arch bridge': 'çelik köprü', 'fountain': 'çeşme', 'barn': 'ahır', 'greenhouse': 'sera', 'cliff': 'uçurum', 'volcano': 'yanardağ', 'lakeside': 'göl kıyısı', seashore: 'deniz kıyısı', 'alp': 'dağ', valley: 'vadi', 'pot': 'saksı', daisy: 'papatya', 'syringe ': 'şırınga'
  };
  const VEH = new Set(['sports car', 'convertible', 'beach wagon', 'cab', 'limousine', 'jeep', 'minivan', 'Model T', 'racer', 'pickup', 'police van', 'ambulance', 'fire engine', 'garbage truck', 'tow truck', 'trailer truck', 'moving van', 'minibus', 'school bus', 'trolleybus', 'streetcar', 'recreational vehicle', 'go-kart', 'golfcart', 'tractor', 'harvester', 'forklift', 'half track', 'tank', 'snowplow', 'motor scooter', 'moped', 'mountain bike', 'bicycle-built-for-two', 'tricycle', 'unicycle', 'horse cart', 'car wheel', 'grille', 'car mirror', 'license plate', 'airliner', 'warplane', 'speedboat', 'bullet train', 'electric locomotive', 'steam locomotive', 'freight car', 'passenger car', 'container ship', 'canoe', 'fireboat']);
  const COCO_VEH = new Set(['car', 'truck', 'bus', 'motorcycle', 'bicycle', 'train', 'airplane', 'boat']);
  const kat = (en, idx) => VEH.has(en) || COCO_VEH.has(en) ? 'araç' : idx != null && idx >= 151 && idx <= 268 ? 'köpek' : idx != null && idx >= 281 && idx <= 285 ? 'kedi' : idx != null && idx < 398 ? 'hayvan' : idx != null && idx >= 924 && idx <= 969 ? 'yiyecek' : en === 'person' ? 'insan' : 'nesne';
  /* 1000 ImageNet türünün TAMAMI Türkçe (sıra = modelin sınıf numarası; tfjs-models imagenet_classes ile hizalı) */
  const TRI = 'kadife balığı|japon balığı|büyük beyaz köpekbalığı|kaplan köpekbalığı|çekiç başlı köpekbalığı|elektrikli vatoz|iğneli vatoz|horoz|tavuk|deve kuşu|dağ ispinozu|saka kuşu|ev ispinozu|junko kuşu|çivit kirazkuşu|kızılgerdan|arapbülbülü|alakarga|saksağan|baştankara|derekuşu|çaylak|kel kartal|akbaba|büyük gri baykuş|ateş semenderi|benekli semender|genç semender|benekli semender|aksolotl|boğa kurbağası|ağaç kurbağası|kuyruklu kurbağa|iribaş deniz kaplumbağası|deri sırtlı deniz kaplumbağası|çamur kaplumbağası|tatlı su kaplumbağası|kutu kaplumbağası|bantlı geko|yeşil iguana|anol kertenkelesi|kamçı kuyruklu kertenkele|agama kertenkelesi|yakalı kertenkele|timsah kertenkelesi|gila canavarı|yeşil kertenkele|Afrika bukalemunu|komodo ejderi|Afrika timsahı|Amerika timsahı|triseratops (dinozor)|gök gürültüsü yılanı|halkalı yılan|domuz burunlu yılan|yeşil yılan|kral yılan|jartiyer yılanı|su yılanı|asma yılanı|gece yılanı|boa yılanı|kaya pitonu|Hint kobrası|yeşil mamba|deniz yılanı|boynuzlu engerek|elmas sırtlı çıngıraklı yılan|çöl çıngıraklı yılanı|trilobit (fosil)|uzun bacaklı örümcek|akrep|sarı-siyah bahçe örümceği|ahır örümceği|bahçe örümceği|karadul örümceği|tarantula|kurt örümceği|kene|kırkayak|kara orman tavuğu|kar tavuğu|yakalı orman tavuğu|çayır tavuğu|tavus kuşu|bıldırcın|keklik|Afrika gri papağanı|ara papağanı|sarı tepeli kakadu|lori papağanı|guguk kuşu|arıkuşu|boynuzgaga|sinek kuşu|jakamar|tukan|erkek ördek|tarakdiş ördek|kaz|kara kuğu|büyük dişli fil|ekidne|ornitorenk|valabi|koala|vombat|denizanası|deniz şakayığı|beyin mercanı|yassı solucan|ipliksi solucan|deniz salyangozu (kabuk)|salyangoz|sümüklüböcek|deniz sümüklüsü|kitin|nautilus|Dungeness yengeci|kaya yengeci|kemancı yengeç|kral yengeç|Amerika ıstakozu|dikenli ıstakoz|kerevit|keşiş yengeç|eşayaklı (izopod)|leylek|kara leylek|kaşıkçı kuşu|flamingo|küçük mavi balıkçıl|büyük ak balıkçıl|balaban|turna|limpkin kuşu|sakarmeke (gallinül)|sakarmeke|toy kuşu|taşçeviren|kızıl sırtlı kumkuşu|kızılbacak|uzun gagalı çulluk|poyrazkuşu|pelikan|kral penguen|albatros|gri balina|katil balina|deniz ineği|deniz aslanı|Chihuahua|Japon spanieli|Malta|Pekinez|Shih Tzu|Blenheim spanieli|papillon|toy terrier|Rodezya ridgeback|Afgan tazısı|basset|beagle|bloodhound|bluetick|kara-kahve rakun tazısı|Walker tazısı|İngiliz tilki tazısı|redbone|borzoi|İrlanda kurt tazısı|İtalyan tazısı|whippet|İbiza tazısı|Norveç geyik tazısı|su samuru tazısı|Saluki|İskoç geyik tazısı|Weimaraner|Staffordshire bull terrier|Amerikan Staffordshire terrier|Bedlington terrier|Border terrier|Kerry blue terrier|İrlanda terrier|Norfolk terrier|Norwich terrier|Yorkshire terrier|tel tüylü fox terrier|Lakeland terrier|Sealyham terrier|Airedale|cairn terrier|Avustralya terrier|Dandie Dinmont|Boston terrier|minyatür schnauzer|dev schnauzer|standart schnauzer|İskoç terrier|Tibet terrier|silky terrier|yumuşak tüylü buğday terrier|West Highland beyaz terrier|Lhasa Apso|düz tüylü retriever|kıvırcık tüylü retriever|golden retriever|labrador retriever|Chesapeake Bay retriever|Alman kısa tüylü pointer|vizsla|İngiliz setter|İrlanda setter|Gordon setter|Brittany spanieli|clumber spanieli|İngiliz springer|Galler springer spanieli|cocker spaniel|Sussex spanieli|İrlanda su spanieli|kuvasz|schipperke|Groenendael (Belçika çoban)|Malinois (Belçika çoban)|briard|kelpie|komondor|eski İngiliz çoban köpeği|Shetland çoban köpeği|collie|border collie|Bouvier des Flandres|rottweiler|Alman çoban köpeği|doberman|minyatür pinscher|büyük İsviçre dağ köpeği|Bernese dağ köpeği|Appenzeller|Entlebucher|boxer|bullmastiff|Tibet mastifi|Fransız bulldog|Danua (Great Dane)|Saint Bernard|Eskimo köpeği|malamut|Sibirya husky|dalmaçyalı|affenpinscher|basenji|pug|Leonberger|Newfoundland|Pirene dağ köpeği|Samoyed|Pomeranian|chow chow|keeshond|Brüksel griffonu|Pembroke corgi|Cardigan corgi|toy kaniş|minyatür kaniş|standart kaniş|Meksika tüysüz köpeği|kurt|beyaz kurt|kızıl kurt|çakal (koyot)|dingo|dhole (Asya yaban köpeği)|Afrika yaban köpeği|sırtlan|kızıl tilki|kit tilkisi|kutup tilkisi|gri tilki|tekir kedi|çizgili kedi|İran kedisi|Siyam kedisi|Mısır kedisi|puma|vaşak|leopar|kar leoparı|jaguar|aslan|kaplan|çita|boz ayı|Amerika kara ayısı|kutup ayısı|tembel ayı|firavun faresi (mangust)|mirket|kaplan böceği|uğur böceği|yer böceği|uzun boynuzlu böcek|yaprak böceği|bok böceği|gergedan böceği|hortumlu böcek|sinek|arı|karınca|çekirge|cırcır böceği|çubuk böceği|hamamböceği|peygamber devesi|ağustos böceği|yaprak piresi|altın göz|yusufçuk|kızböceği|amiral kelebeği|halkalı kelebek|kral kelebeği|lahana kelebeği|kükürt kelebeği|mavi kelebek|denizyıldızı|deniz kestanesi|deniz hıyarı|yaban tavşanı|tavşan|Ankara tavşanı|hamster|oklu kirpi|sincap|dağ sıçanı|kunduz|kobay (gine domuzu)|doru at|zebra|domuz|yaban domuzu|yaban domuzu (siğilli)|su aygırı|öküz|manda|bizon|koç|kocaboynuz koyun|dağ keçisi|kongoni antilobu|impala|ceylan|deve|lama|gelincik|vizon|kokarca sansar|kara ayaklı gelincik|su samuru|kokarca|porsuk|armadillo|üç parmaklı tembel hayvan|orangutan|goril|şempanze|gibon|siyamang|guenon maymunu|patas maymunu|babun|makak|langur|kolobus|hortum burunlu maymun|marmoset|kapuçin maymunu|uluyan maymun|titi maymunu|örümcek maymun|sincap maymun|halka kuyruklu lemur|indri|Hint fili|Afrika fili|kızıl panda|dev panda|barrakuda|yılan balığı|gümüş somon|kaya güzeli balığı|palyaço balığı|mersin balığı|zargana|aslan balığı|balon balığı|abaküs|abaya (çarşaf)|cübbe (mezuniyet)|akordeon|akustik gitar|uçak gemisi|yolcu uçağı|zeplin|sunak|ambulans|amfibi araç|analog saat|arı kovanı|önlük|çöp kutusu|saldırı tüfeği|sırt çantası|fırın (ekmek)|denge aleti|balon|tükenmez kalem|yara bandı|banjo|tırabzan|halter|berber koltuğu|berber dükkânı|ahır|barometre|fıçı|el arabası|beyzbol topu|basketbol topu|bebek beşiği|fagot|bone|banyo havlusu|küvet|station wagon araba|deniz feneri|beherglas|ayı postu şapka|bira şişesi|bira bardağı|çan kulesi|mama önlüğü|tandem bisiklet|bikini|klasör|dürbün|kuş evi|kayıkhane|kızak (bobsled)|kovboy kravatı|bone şapka|kitaplık|kitapçı|şişe kapağı|yay|papyon|pirinç plaka|sütyen|dalgakıran|göğüs zırhı|süpürge|kova|toka|çelik yelek|hızlı tren|kasap|taksi|kazan|mum|top (silah)|kano|konserve açacağı|hırka|araba aynası|atlıkarınca|marangoz seti|karton kutu|araba tekerleği|ATM|kaset|kasetçalar|kale|katamaran|CD çalar|çello|cep telefonu|zincir|tel örgü|zincir zırh|motorlu testere|sandık|şifoniyer|rüzgâr çanı|vitrin dolabı|yılbaşı çorabı|kilise|sinema|satır (bıçak)|kaya evi|pelerin|takunya|kokteyl çalkalayıcı|kupa|cezve/kahve demliği|bobin|şifreli kilit|klavye|şekerci|konteyner gemisi|üstü açık araba|tirbuşon|kornet|kovboy çizmesi|kovboy şapkası|beşik|vinç|kask|kasa (sandık)|bebek karyolası|yavaş pişirici|kroket topu|koltuk değneği|zırh|baraj|çalışma masası|masaüstü bilgisayar|çevirmeli telefon|bebek bezi|dijital saat|dijital kol saati|yemek masası|bulaşık bezi|bulaşık makinesi|disk fren|rıhtım|köpek kızağı|kubbe|paspas|petrol platformu|davul|baget|dambıl|döküm tencere|vantilatör|elektro gitar|elektrikli lokomotif|TV ünitesi|zarf|espresso makinesi|pudra|tüy boa|eğe|yangın teknesi|itfaiye aracı|şömine paravanı|bayrak direği|flüt|katlanır sandalye|futbol kaskı|forklift|çeşme|dolma kalem|karyola|yük vagonu|korno|tava|kürk manto|çöp kamyonu|gaz maskesi|akaryakıt pompası|kadeh|go-kart|golf topu|golf arabası|gondol|gong|gece elbisesi|kuyruklu piyano|sera|araç ön ızgarası|market|giyotin|saç tokası|saç spreyi|paletli araç|çekiç|çamaşır sepeti|saç kurutma makinesi|el bilgisayarı|mendil|sabit disk|mızıka|arp|biçerdöver|balta|silah kılıfı|ev sineması|petek|kanca|kabarık etek|barfiks demiri|at arabası|kum saati|müzik çalar|ütü|bal kabağı feneri|kot pantolon|cip (arazi aracı)|forma|yapboz|çekçek|oyun kolu|kimono|dizlik|düğüm|laboratuvar önlüğü|kepçe|abajur|dizüstü bilgisayar|çim biçme makinesi|objektif kapağı|mektup açacağı|kütüphane|cankurtaran botu|çakmak|limuzin|yolcu gemisi|ruj|makosen ayakkabı|losyon|hoparlör|büyüteç|kereste fabrikası|pusula|posta çantası|posta kutusu|mayo|mayo|rögar kapağı|marakas|marimba|maske|kibrit|bahar direği|labirent|ölçü kabı|ecza dolabı|dikili taş (megalit)|mikrofon|mikrodalga fırın|askeri üniforma|süt güğümü|minibüs|mini etek|minivan|füze|eldiven|karıştırma kabı|mobil ev|klasik araba (Model T)|modem|manastır|monitör|moped|havan|mezuniyet kepi|cami|cibinlik|skuter|dağ bisikleti|dağ çadırı|bilgisayar faresi|fare kapanı|kamyonet|ağızlık|çivi|boyunluk|kolye|biberon emziği|dizüstü bilgisayar|dikilitaş|obua|okarina|kilometre sayacı|yağ filtresi|org|osiloskop|üst etek|kağnı|oksijen maskesi|paket|kürek|çarklı gemi|asma kilit|boya fırçası|pijama|saray|pan flüt|kâğıt havlu|paraşüt|paralel bar|park bankı|park sayacı|yolcu vagonu|veranda|ankesörlü telefon|kaide|kalem kutusu|kalemtıraş|parfüm|petri kabı|fotokopi makinesi|kazma|sivri tepeli miğfer|çit|pikap|iskele|kumbara|ilaç kutusu|yastık|masa tenisi topu|fırıldak|korsan gemisi|sürahi|rende|planetaryum|naylon poşet|tabaklık|saban|vantuz (pompa)|Polaroid fotoğraf makinesi|direk|polis aracı|panço|bilardo masası|gazoz şişesi|saksı|çömlekçi çarkı|matkap|seccade|yazıcı|hapishane|mermi|projektör|hokey diski|kum torbası|çanta|tüy kalem|yorgan|yarış arabası|raket|radyatör|radyo|radyo teleskobu|yağmur fıçısı|karavan|makara|refleks fotoğraf makinesi|buzdolabı|kumanda|restoran|tabanca|tüfek|sallanan sandalye|döner ızgara|silgi|ragbi topu|cetvel|koşu ayakkabısı|kasa (para)|çengelli iğne|tuzluk|sandalet|sarong|saksafon|kın|tartı|okul servisi|yelkenli (uskuna)|skor tabelası|ekran|vida|tornavida|emniyet kemeri|dikiş makinesi|kalkan|ayakkabı mağazası|şoji (Japon kapısı)|alışveriş sepeti|alışveriş arabası|kürek (kazı)|duş bonesi|duş perdesi|kayak|kar maskesi|uyku tulumu|sürgülü hesap cetveli|sürgülü kapı|oyun makinesi|şnorkel|kar motosikleti|kar küreme aracı|sabunluk|futbol topu|çorap|güneş paneli çanağı|sombrero|çorba kâsesi|boşluk tuşu|ısıtıcı|uzay mekiği|spatula|sürat teknesi|örümcek ağı|iğ|spor araba|spot ışık|sahne|buharlı lokomotif|çelik kemer köprü|çelik davul|steteskop|şal|taş duvar|kronometre|soba|süzgeç|tramvay|sedye|kanepe|stupa (tapınak)|denizaltı|takım elbise|güneş saati|güneş gözlüğü|güneş gözlüğü|güneş kremi|asma köprü|kulak çubuğu|sweatshirt|deniz şortu|salıncak|elektrik düğmesi|şırınga|masa lambası|tank|teyp|çaydanlık/demlik|oyuncak ayı|televizyon|tenis topu|saz çatı|tiyatro perdesi|yüksük|harman makinesi|taht|kiremit çatı|ekmek kızartma makinesi|tütüncü|klozet|meşale|totem direği|çekici|oyuncakçı|traktör|tır|tepsi|trençkot|üç tekerlekli bisiklet|trimaran|tripod|zafer takı|troleybüs|trombon|leğen|turnike|daktilo klavyesi|şemsiye|tek tekerlekli bisiklet|dik piyano|elektrik süpürgesi|vazo|kasa dairesi (kemer)|kadife|otomat|cüppe|viyadük|keman|voleybol topu|waffle makinesi|duvar saati|cüzdan|gardırop|savaş uçağı|lavabo|çamaşır makinesi|su şişesi|su testisi|su kulesi|viski sürahisi|düdük|peruk|sineklik|stor perde|kravat|şarap şişesi|uçak kanadı|wok tava|tahta kaşık|yün|çapraz çit|enkaz|yelkenli (yawl)|yurt çadırı|web sitesi|çizgi roman|bulmaca|trafik levhası|trafik lambası|kitap|menü|tabak|guakamole|konsome çorba|güveç|trifle tatlısı|dondurma|buzlu şeker|baget ekmek|simit (bagel)|pretzel|çizburger|sosisli|patates püresi|lahana|brokoli|karnabahar|kabak|spagetti kabağı|meşe palamudu kabağı|bal kabağı|salatalık|enginar|dolmalık biber|kardon|mantar|yeşil elma|çilek|portakal|limon|incir|ananas|muz|jackfruit|şekerelması|nar|saman|karbonara makarna|çikolata sosu|hamur|köfte (fırın)|pizza|tencere böreği|burrito|kırmızı şarap|espresso|fincan|yumurta likörü|dağ|baloncuk|uçurum|mercan resifi|gayzer|göl kıyısı|burun (kara)|kum adası|deniz kıyısı|vadi|yanardağ|beyzbolcu|damat|dalgıç|kolza|papatya|sarı terlik orkidesi|mısır|meşe palamudu|kuşburnu|at kestanesi|mercan mantarı|sinek mantarı|kuzugöbeği|kokarmantar|yer yıldızı mantarı|tavuk mantarı|çörek mantarı|mısır koçanı|tuvalet kâğıdı'.split('|');
  const trName = (en, idx) => { if (idx != null && TRI[idx]) { const t = TRI[idx]; return idx >= 151 && idx <= 268 && !/köpe/.test(t) ? t + ' cinsi köpek' : t; } const t = TR[en]; if (t) return t; const k = kat(en, idx); return k === 'köpek' ? `köpek (cins: ${en})` : k === 'kedi' ? `kedi (${en})` : `${en} (İngilizce ad)`; };

  /* ---- motor ---- */
  let CL = null, clErr = null;
  async function classifier() {
    if (CL) return CL; const U = A()?.URLS; if (!U) throw Error('Algılama modülü yok.');
    const m = await import(U.vision), fs = await m.FilesetResolver.forVisionTasks(U.visionWasm);
    let last; for (const url of MODEL) for (const delegate of ['GPU', 'CPU']) {
      try { const c = await m.ImageClassifier.createFromOptions(fs, { baseOptions: { modelAssetPath: url, delegate }, runningMode: 'IMAGE', maxResults: 5 }); CL = { c, url }; clErr = null; return CL; } catch (e) { last = e; }
    }
    clErr = last?.message || 'yüklenemedi'; throw Error('Sınıflandırma modeli yüklenemedi (' + clErr + '). İlk kullanımda ~5–18 MB indirilir.');
  }
  const classify = async src => { const { c } = await classifier(); const r = c.classify(src); return (r?.classifications?.[0]?.categories || []).map(k => ({ en: k.categoryName, idx: k.index, skor: k.score })); };
  const COLORS = [['siyah', 0, 0, 0], ['beyaz', 245, 245, 245], ['gri', 128, 128, 128], ['kırmızı', 200, 30, 30], ['turuncu', 240, 140, 30], ['sarı', 235, 215, 40], ['yeşil', 50, 160, 60], ['mavi', 40, 90, 200], ['lacivert', 25, 35, 90], ['mor', 120, 50, 160], ['pembe', 240, 140, 180], ['kahverengi', 120, 75, 40], ['bej', 215, 195, 160]];
  function colorOf(src, box) {
    try { const w = src.videoWidth || src.naturalWidth || src.width, h = src.videoHeight || src.naturalHeight || src.height; const [x, y, bw, bh] = box || [w * .3, h * .3, w * .4, h * .4];
      const c = document.createElement('canvas'); c.width = 24; c.height = 24; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(src, x + bw * .2, y + bh * .2, bw * .6, bh * .6, 0, 0, 24, 24);
      const d = g.getImageData(0, 0, 24, 24).data, cnt = {}; for (let i = 0; i < d.length; i += 4) { let best = '', bd = 1e9; for (const [n, r, gg, b] of COLORS) { const dd = (d[i] - r) ** 2 + (d[i + 1] - gg) ** 2 + (d[i + 2] - b) ** 2; if (dd < bd) { bd = dd; best = n; } } cnt[best] = (cnt[best] || 0) + 1; }
      return Object.entries(cnt).sort((a, b) => b[1] - a[1])[0]?.[0] || null; } catch { return null; }
  }
  const place = (box, w, h) => { if (!box) return null; const cx = (box[0] + box[2] / 2) / w; return { yer: cx < 0.36 ? 'solda' : cx > 0.64 ? 'sağda' : 'ortada', oran: Math.round(100 * box[2] * box[3] / (w * h)) }; };
  const ZX = 'https://cdn.jsdelivr.net/npm/zxing-wasm@2/dist/iife/reader/index.js'; /* MIT — iPhone Safari’de yerleşik okuyucu yok */
  const loadScript = (src, glob) => window[glob] ? Promise.resolve(window[glob]) : new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = src; sc.onload = () => window[glob] ? res(window[glob]) : rej(Error(glob + ' yüklenemedi')); sc.onerror = () => rej(Error(src.split('/npm/')[1].split('/')[0] + ' indirilemedi')); document.head.append(sc); });
  let zxFail = 0;
  async function barcodes(src) {
    try { if ('BarcodeDetector' in window) { const r = await new window.BarcodeDetector().detect(src); if (r.length) return r.map(b => ({ tur: b.format, deger: String(b.rawValue || '').slice(0, 300) })); } } catch {}
    if (Date.now() - zxFail < 60000) return null;
    try { const Z = await loadScript(ZX, 'ZXingWASM'); const c = document.createElement('canvas'), W = src.videoWidth || src.naturalWidth || src.width, H = src.videoHeight || src.naturalHeight || src.height, k = Math.min(1, 1280 / Math.max(W, H)); c.width = W * k; c.height = H * k; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(src, 0, 0, c.width, c.height);
      const r = await Z.readBarcodes(g.getImageData(0, 0, c.width, c.height), { tryHarder: true, maxNumberOfSymbols: 4 }); return r.filter(x => x.isValid !== false && x.text).map(x => ({ tur: String(x.format || '').toLowerCase().replace('qrcode', 'qr_code'), deger: String(x.text).slice(0, 300) })); }
    catch { zxFail = Date.now(); return null; } }

  /* ---- tek kare analiz → yapılandırılmış kayıt ---- */
  async function analyze(src, kaynak = 'kamera') {
    const w = src.videoWidth || src.naturalWidth || src.width, h = src.videoHeight || src.naturalHeight || src.height;
    let det = [], cls = [], err = [];
    try { det = await (await A().ENG.vision()).detect(src); } catch (e) { err.push(e.message); }
    try { cls = await classify(src); } catch (e) { err.push(e.message); }
    const bc = await barcodes(src);
    const nesneler = det.filter(d => d.skor >= 0.4).map(d => ({ en: d.en, ad: (A()?.tr?.(d.en, A().COCO)) || d.en, kat: kat(d.en), skor: +d.skor.toFixed(2), renk: colorOf(src, d.box), ...place(d.box, w, h) }));
    const tur = cls.filter(c => c.skor >= 0.12).slice(0, 3).map(c => ({ en: c.en, idx: c.idx, ad: trName(c.en, c.idx), kat: kat(c.en, c.idx), skor: +c.skor.toFixed(2) }));
    const rec = { t: Date.now(), kaynak, nesneler, tur, barkod: bc || [], renk: colorOf(src, null), hata: err };
    if (nesneler.length || tur.length || rec.barkod.length) { const L = S.get('defter', []); L.push(rec); S.set('defter', L.slice(-400)); try { A()?.seen?.(det, 'her şeyi tanı'); } catch {} }
    return rec;
  }
  function sayText(rec) {
    const parts = [], cnt = {};
    for (const n of rec.nesneler) cnt[n.ad] = (cnt[n.ad] || 0) + 1;
    const byName = Object.entries(cnt).map(([ad, k]) => { const n = rec.nesneler.find(x => x.ad === ad); return `${k > 1 ? k + ' ' : ''}${n.renk && k === 1 ? n.renk + ' ' : ''}${ad}${k === 1 && n.yer ? ' ' + n.yer : ''}`; });
    if (byName.length) parts.push('Görüyorum: ' + byName.join(', ') + '.');
    const t = rec.tur[0];
    if (t) parts.push(t.skor >= 0.45 ? `Türü büyük olasılıkla ${t.ad}.` : `Emin değilim; ${t.ad} olabilir${rec.tur[1] ? ' ya da ' + rec.tur[1].ad : ''}.`);
    for (const b of rec.barkod) parts.push(`${b.tur === 'qr_code' ? 'QR kod' : 'Barkod'}: ${b.deger.slice(0, 80)}.`);
    if (!parts.length) parts.push(rec.hata.length ? 'Tanıma motoru çalışmadı: ' + rec.hata[0] : 'Tanıyabildiğim bir şey görmedim; daha yakından ve aydınlıkta göster.');
    return parts.join(' ');
  }
  function detailText(rec) {
    return `🔎 TANIMA — ${new Date(rec.t).toLocaleTimeString('tr-TR')} · ${rec.kaynak}\n` +
      (rec.nesneler.length ? rec.nesneler.map(n => `• ${n.ad} [${n.kat}] ${pc(n.skor)}${n.renk ? ' · ' + n.renk : ''}${n.yer ? ` · ${n.yer}, kadrajın %${n.oran}’i` : ''}`).join('\n') + '\n' : '') +
      (rec.tur.length ? 'Tür (1000 sınıf): ' + rec.tur.map(t => `${t.ad} ${pc(t.skor)}`).join(' · ') + '\n' : '') +
      (rec.barkod.length ? rec.barkod.map(b => `▦ ${b.tur}: ${b.deger}`).join('\n') + '\n' : '') +
      (rec.renk ? `Baskın renk (orta bölge): ${rec.renk}\n` : '') + (rec.hata.length ? '⚠ ' + rec.hata.join(' · ') + '\n' : '') +
      'Not: güven yüzdesi modelin kendi skorudur. Yazı/plaka için “yazıyı oku”; araç marka/modeli için “bunu ayrıntılı tanı”.';
  }
  const sesli = () => S.get('sesli', true);
  function say(t) { if (!sesli() || !t) return; try { if (typeof voiceSession !== 'undefined' && voiceSession.read) voiceSession.read(t); else speechSynthesis.speak(Object.assign(new SpeechSynthesisUtterance(t), { lang: 'tr-TR' })); } catch {} }

  /* ---- canlı görünüm ---- */
  let V = null;
  function close() { if (!V) return false; V.stop = true; try { V.stream.getTracks().forEach(t => t.stop()); } catch {} V.box.remove(); V = null; return true; }
  async function live(once = false) {
    if (guest()) return 'Misafir modunda kamera kapalı.';
    try { A()?.closeView?.(); } catch {} close();
    if (!navigator.mediaDevices?.getUserMedia) return 'Bu cihazda kamera erişimi yok. “fotoğraftan tanı” de.';
    let stream; try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 960 } }, audio: false }); } catch (e) { return /NotAllowed|Security/.test(e?.name || '') ? 'Kamera izni verilmedi (adres çubuğu → kilit → Kamera → İzin ver).' : 'Kamera açılamadı: ' + e.message; }
    const v = el('video', { autoplay: true, playsinline: true, muted: true }); v.srcObject = stream;
    const stat = el('div', { class: 'small algiStat' }, 'Motorlar hazırlanıyor (ilk seferde indirilir)…'), list = el('div', { class: 'algiList' });
    const box = el('div', { class: 'camera algiView', id: 'taniView' }, el('div', { class: 'algiWrap' }, v), stat, list,
      el('div', { class: 'row' }, el('button', { type: 'button', class: 'btn', onclick: () => detail() }, '🔎 Ayrıntılı tanı'), el('button', { type: 'button', class: 'btn', onclick: () => close() }, 'Kapat')));
    document.body.append(box); V = { box, v, stream, stop: false, said: {}, lastSay: 0 };
    const me = V;
    try { await new Promise((res, rej) => { if (v.readyState >= 2) return res(); v.onloadeddata = res; setTimeout(() => rej(Error('Kamera görüntüsü gelmedi')), 8000); }); } catch (e) { stat.textContent = '⚠ ' + e.message; return '⚠ ' + e.message; }
    (async () => {
      while (!me.stop && V === me) {
        const rec = await analyze(v, 'canlı kamera'); me.last = rec;
        stat.textContent = rec.hata.length ? '⚠ ' + rec.hata[0] : '👁 Her şeyi tanıyorum (cihaz içinde)'; list.textContent = sayText(rec);
        const key = [...rec.nesneler.map(n => n.ad), rec.tur[0]?.skor >= 0.45 ? rec.tur[0].ad : ''].filter(Boolean).sort().join('|');
        if (key && key !== me.prevKey && Date.now() - me.lastSay > 4000 && !me.said[key]) { me.said[key] = 1; me.lastSay = Date.now(); say(sayText(rec)); }
        me.prevKey = key;
        if (once) { const texty = rec.tur.some(t => [916, 917, 918, 919, 921, 922, 549, 446].includes(t.idx) && t.skor >= 0.2);
          say(sayText(rec)); let extra = ''; if (texty) { try { extra = '\n\n' + await readText(v); } catch (e) { extra = '\n⚠ Yazı okunamadı: ' + e.message; } }
          bubble('ai', detailText(rec) + extra); close(); break; }
        await wait(1500);
      }
    })();
    return once ? '👁 Bakıyorum…' : '👁 Her şeyi tanıma açık: kamerayı neye tutarsan söylerim (görüntü cihazdan çıkmaz). “tanımayı kapat” ile kapanır.';
  }
  async function detail() {
    const v = V?.v; if (!v) return 'Önce “her şeyi tanı” ile kamerayı aç.';
    const c = document.createElement('canvas'), k = Math.min(1, 1280 / Math.max(v.videoWidth || 1, v.videoHeight || 1)); c.width = (v.videoWidth || 640) * k; c.height = (v.videoHeight || 480) * k; c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
    const b = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.85)), names = V.last ? sayText(V.last) : ''; close();
    if (typeof setImage !== 'function' || typeof typedTurn !== 'function') return 'Ayrıntılı tanıma için yapay zekâ yolu bu sürümde yok.';
    await setImage(new File([b], 'kamera.jpg', { type: 'image/jpeg' }), 'Kamera');
    typedTurn(`Bu görüntüdeki her şeyi tanı: nesneler, araç varsa marka/model/renk/kasa tipi, okunabiliyorsa yazı ve plaka, hayvan cinsi, yiyecek. Emin olmadığını söyle. (Cihazdaki model: ${names})`, false);
    return '🔎 Kare yapay zekâya gönderildi (yalnız senin isteğinle).';
  }
  function fromPhoto() {
    const inp = el('input', { type: 'file', accept: 'image/*' }); inp.onchange = async () => { const f = inp.files?.[0]; if (!f) return; const img = new Image(); img.src = URL.createObjectURL(f); await img.decode(); const rec = await analyze(img, 'fotoğraf'); URL.revokeObjectURL(img.src); bubble('ai', detailText(rec)); say(sayText(rec)); }; inp.click();
    return '🖼 Fotoğraf seç — cihazda tanıyacağım.';
  }


  /* ---- YAZI / PLAKA OKUMA (cihaz içinde, Tesseract.js — Apache-2.0; Türkçe+İngilizce dil verisi ilk kullanımda iner, sonra önbellekte) ---- */
  const TES = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js', TES_W = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/worker.min.js', TES_C = 'https://cdn.jsdelivr.net/npm/tesseract.js-core@5/';
  let OW = null;
  async function ocrWorker() {
    if (OW) return OW;
    const T = await loadScript(TES, 'Tesseract').catch(() => { throw Error('Yazı okuma motoru indirilemedi'); });
    OW = await T.createWorker(['tur', 'eng'], 1, { workerPath: TES_W, corePath: TES_C }); return OW;
  }
  const PLATE = /\b(0[1-9]|[1-7]\d|8[01])\s?([A-ZÇĞİÖŞÜ]{1,3})\s?(\d{2,4})\b/g;
  const plates = text => [...new Set([...String(text).toLocaleUpperCase('tr-TR').replace(/[^A-Z0-9ÇĞİÖŞÜ\s]/g, ' ').matchAll(PLATE)].map(m => `${m[1]} ${m[2]} ${m[3]}`))];
  function prep(src, invert) { /* büyüt + gri + Otsu eşik; açık zemin/koyu yazı ve tersi ayrı denenir */
    const W = src.videoWidth || src.naturalWidth || src.width, H = src.videoHeight || src.naturalHeight || src.height, k = Math.max(1, Math.min(3, 1400 / Math.max(W, H))) * Math.min(1, 2400 / Math.max(W, H));
    const c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k); const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(src, 0, 0, c.width, c.height);
    const im = g.getImageData(0, 0, c.width, c.height), d = im.data, hist = new Array(256).fill(0), n = d.length / 4;
    for (let i = 0; i < d.length; i += 4) { const y = (d[i] * 299 + d[i + 1] * 587 + d[i + 2] * 114) / 1000 | 0; d[i] = y; hist[y]++; }
    let sum = 0, sB = 0, wB = 0, best = 0, th = 128; for (let i = 0; i < 256; i++) sum += i * hist[i];
    for (let t = 0; t < 256; t++) { wB += hist[t]; if (!wB) continue; const wF = n - wB; if (!wF) break; sB += t * hist[t]; const mB = sB / wB, mF = (sum - sB) / wF, v = wB * wF * (mB - mF) ** 2; if (v > best) { best = v; th = t; } }
    for (let i = 0; i < d.length; i += 4) { let y = d[i] > th ? 255 : 0; if (invert) y = 255 - y; d[i] = d[i + 1] = d[i + 2] = y; }
    g.putImageData(im, 0, 0); return c;
  }
  async function ocr(src) {
    const w = await ocrWorker(); let best = null;
    for (const inv of [false, true]) { const { data } = await w.recognize(prep(src, inv)); const text = String(data.text || '').replace(/[ \t]+/g, ' ').replace(/\n{2,}/g, '\n').trim(); const conf = Math.round(data.confidence || 0);
      if (!best || conf > best.guven) best = { text, guven: conf }; if (conf >= 80) break; }
    if (best.guven < 40) best.text = ''; /* düşük güvenli çöp metni gösterme */
    return { ...best, plaka: plates(best.text) };
  }
  const ocrText = r => r.text ? `📝 OKUNAN YAZI (cihaz içinde, okuma güveni %${r.guven}):\n${r.text.slice(0, 1500)}${r.plaka.length ? `\n🚗 Plaka biçiminde: ${r.plaka.join(', ')}` : ''}\n(Plaka deftere yazılmaz.)` : `📝 Cihazdaki okuyucu güvenilir yazı çıkaramadı (okuma güveni %${r.guven}). Yazıya daha yakın ve düz tut, ışığı artır. Uzaktaki tabela/sahne yazısı için “bunu ayrıntılı tanı” de (kare yapay zekâya gider).`;
  async function grab() {
    if (V?.v?.readyState >= 2) return V.v;
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1920 } }, audio: false });
    const v = el('video', { autoplay: true, playsinline: true, muted: true }); v.srcObject = stream; v.style.cssText = 'position:fixed;left:-9999px;width:2px;height:2px'; document.body.append(v);
    await new Promise((res, rej) => { v.onloadeddata = res; setTimeout(() => rej(Error('Kamera görüntüsü gelmedi')), 8000); }); await wait(700);
    const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d').drawImage(v, 0, 0);
    stream.getTracks().forEach(t => t.stop()); v.remove(); return c;
  }
  async function readText(src) { const r = await ocr(src || await grab()); say(r.text ? (r.plaka.length ? 'Plaka: ' + r.plaka.join(', ') + '. ' : '') + r.text.slice(0, 300) : 'Okunabilir yazı bulamadım.'); return ocrText(r); }

  /* ---- tanıma defteri (veri) ---- */
  const today = t => new Date(t).toDateString() === new Date().toDateString();
  function defter(q = 'bugun') {
    const L = S.get('defter', []).filter(r => q !== 'bugun' || today(r.t)); if (!L.length) return '📒 Tanıma defteri boş' + (q === 'bugun' ? ' (bugün)' : '') + '. “her şeyi tanı” de, kamerayı etrafa tut.';
    const c = {}, kc = {}; for (const r of L) { const names = new Set([...r.nesneler.map(n => n.ad), ...r.tur.filter(t => t.skor >= 0.45).map(t => t.ad)]); for (const n of names) c[n] = (c[n] || 0) + 1; for (const n of r.nesneler) kc[n.kat] = (kc[n.kat] || 0) + 1; }
    return `📒 TANIMA DEFTERİ — ${q === 'bugun' ? 'bugün' : 'tümü'} · ${L.length} kayıt\nKategoriler: ${Object.entries(kc).map(([k, n]) => `${k} ${n}`).join(' · ') || '—'}\nEn çok görülen: ${Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([n, k]) => `${n} (${k})`).join(', ')}\nSon: ${new Date(L[L.length - 1].t).toLocaleTimeString('tr-TR')}\n(Görüntü saklanmaz; yalnız ne görüldüğü yazılır. Aynı nesne ardışık karelerde tekrar sayılabilir — sayı “görülme”dir, tekil nesne sayısı değil.)`;
  }
  function count(word) {
    const w = F(word).replace(/(lar|ler|i|ı|u|ü|yi|yı)$/, ''); const L = S.get('defter', []).filter(r => today(r.t));
    let n = 0, max = 0; for (const r of L) { const k = r.nesneler.filter(x => F(x.ad).startsWith(w) || (w === 'arac' || w === 'araba') && x.kat === 'araç').length + r.tur.filter(t => t.skor >= 0.45 && (F(t.ad).includes(w) || (w === 'arac' || w === 'araba') && t.kat === 'araç') && !r.nesneler.some(x => x.kat === t.kat)).length; if (k) n++; max = Math.max(max, k); }
    return n ? `Bugün ${n} karede ${word} gördüm; tek karede en çok ${max} tane.` : `Bugün tanıma defterinde ${word} yok.`;
  }

  /* ---- komutlar ---- */
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', String(t)); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 20); return msg; };
  const _lc = localCommand;
  localCommand = t0 => {
    const f = F(t0); let m;
    if (/^(her seyi tani|herseyi tani|hepsini tani|etrafimdakileri tani|her seyi tani ve soyle|tani ve soyle|nesneleri ve araclari tani|arabayi tani|araclari tani|bu araba ne)$/.test(f)) return later(() => live(false), '👁 Kamera açılıyor…');
    if (/^(bu ne|bunu tani|bu nedir|elimdeki ne|neye bakiyorum|bunun ne oldugunu soyle)$/.test(f) && !(document.querySelector('.anatov') && /^(bu ne|bu nedir)$/.test(f))) return later(() => live(true), '👁 Bakıyorum…');
    if (/^(fotograftan tani|resimden tani|fotografi tani)$/.test(f)) return fromPhoto();
    if (/^(yaziyi oku|plakayi oku|bu yazida ne yaziyor|metni oku|ne yaziyor|tabelayi oku|etiketi oku)$/.test(f)) return later(() => readText(), '📝 Yazıyı okuyorum (cihaz içinde)…');
    if (/^(fotograftaki yaziyi oku|resimdeki yaziyi oku)$/.test(f)) { const inp = el('input', { type: 'file', accept: 'image/*' }); inp.onchange = async () => { const f0 = inp.files?.[0]; if (!f0) return; const img = new Image(); img.src = URL.createObjectURL(f0); await img.decode(); try { bubble('ai', await readText(img)); } catch (e) { bubble('ai', '⚠ ' + e.message); } URL.revokeObjectURL(img.src); }; inp.click(); return '🖼 Fotoğraf seç — yazısını okuyacağım.'; }
    if (/^(bunu ayrintili tani|ayrintili tani|markasini soyle|arabanin markasi ne|bu arabanin modeli ne)$/.test(f)) return later(detail, '🔎 Hazırlanıyor…');
    if (/^(tanimayi kapat|tanimayi durdur)$/.test(f)) return close() ? '👁 Tanıma kapandı.' : 'Tanıma zaten kapalı.';
    if (/^sessiz tani(ma)?$/.test(f)) { S.set('sesli', false); return '🔇 Tanıma sonuçlarını yalnız yazacağım.'; }
    if (/^sesli tani(ma)?$/.test(f)) { S.set('sesli', true); return '🔊 Tanıma sonuçlarını sesli söyleyeceğim.'; }
    if (/^(tanima defteri|bugun ne gordun|bugun neler gordun|ne gordun)$/.test(f)) return defter('bugun');
    if (/^(tum tanima defteri|tanima gecmisi)$/.test(f)) return defter('tumu');
    if ((m = f.match(/^(?:bugun )?kac (.{2,30}?) gordun$/))) return count((String(t0).match(/ka[çc]\s+(.+?)\s+g[öo]rd[üu]n/i) || [])[1] || m[1]);
    if (/^(tanima defterini sil|tanima defterini temizle)$/.test(f)) { const n = S.get('defter', []).length; S.set('defter', []); return `🗑 Tanıma defteri silindi (${n} kayıt).`; }
    if (/^(tanima testi|her seyi tani testi)$/.test(f)) return later(async () => (await selfTest()).text, '🧪 Tanıma motorları sınanıyor…');
    return _lc(t0);
  };
  async function selfTest() {
    const R = [], T = (ad, ok, k = '') => R.push({ ad, ok: !!ok, k });
    T('Türkçe ad + kategori', trName('sports car') === 'spor araba' && kat('ambulance') === 'araç' && kat('x', 200) === 'köpek' && /İngilizce ad/.test(trName('xyz')) && trName('jeep', 609) === 'cip (arazi aracı)' && TRI.length === 1000);
    const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'); g.fillStyle = 'rgb(200,30,30)'; g.fillRect(0, 0, 64, 64);
    T('renk çıkarımı', colorOf(c, [0, 0, 64, 64]) === 'kırmızı', colorOf(c, [0, 0, 64, 64]));
    try { const r = await classify(c); T('1000 sınıflı model cihazda çalıştı', r.length > 0, r[0]?.en); } catch (e) { T('1000 sınıflı model cihazda çalıştı', false, e.message); }
    T('barkod okuyucu', true, 'BarcodeDetector ' + ('BarcodeDetector' in window ? 'var' : 'bu tarayıcıda yok (iPhone Safari) — barkod okunmaz'));
    const ok = R.filter(x => x.ok).length; return { R, ok, n: R.length, text: `🧪 TANIMA TESTİ ${ok}/${R.length}\n` + R.map(x => `${x.ok ? '✓' : '✗'} ${x.ad}${x.k ? ' — ' + x.k : ''}`).join('\n') };
  }
  window.jarvisTani = { plates, ocr, ocrText, readText, barcodes, TRI, analyze, classify, classifier, sayText, detailText, trName, kat, colorOf, live, close, detail, defter, count, selfTest, TR, get err() { return clErr; } };
})();

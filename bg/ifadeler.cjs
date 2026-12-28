const cases=[
 ['filmi biraz duraklat','filmi durdur'],['izlediğim videoyu beklemeye al','filmi durdur'],['filmi duraklatır mısın','filmi durdur'],
 ['oynatmaya devam eder misin','filme devam et'],['kaldığım noktadan sürdür','kaldığım yerden devam et'],
 ['on dakika ileriye sar','10 dakika ileri al'],['beş dakika geriye dön','5 dakika geri sar'],['iki dakika atla','2 dakika ileri al'],
 ['sesi yüzde elliye getir','sesi 50 yap'],['filmin sesini yarıya indir','sesi 50 yap'],
 ['şu filmi tam ekrana al','tam ekran yap'],['oynatıcıyı ekranı kaplayacak şekilde büyüt','tam ekran yap'],
 ['Türkçe seslendirmeyi seç','Türkçe dublaj aç'],['Türkçe yazıları aç','Türkçe altyazı aç'],['bir sonraki altyazıya geç','altyazıyı değiştir'],
 ['filmi televizyona aktar','filmi televizyona yansıt'],['videoyu TV’ye gönder','filmi televizyona yansıt'],
 ['bir sonraki bölüme geç','sonraki bölümü aç'],['farklı bir sağlayıcıda ara','başka bir platformda bul'],
 ['oynatıcıyı kapat','bu filmi kapat'],['dünkü filme geri dön','dün izlediğim filme devam et'],
 ['filmi ön plana çıkar','filmi öne getir'],['oynatıcıyı ikinci monitöre gönder','filmi ikinci ekrana taşı'],
 ['PC’de videoyu duraklat','bilgisayarda filmi durdur'],['Windows’ta beş dakika geriye sar','bilgisayarda 5 dakika geri sar'],
 ['bilgisayarımdaki videoya devam et','bilgisayarda filme devam et']
];
module.exports=cases.flatMap(([q,s])=>[q,'Ayşe, '+q,'Satürn '+q+' lütfen','Jarvis, hemen '+q+'!','Bir zahmet '+q+'.'].map(t=>[t,s]));

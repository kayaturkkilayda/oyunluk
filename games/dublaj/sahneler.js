/* Dublaj Stüdyosu — sahneler. Zamanlar filmin başından saniyedir; tools/dublaj/kes.py kesitleri bu listeden üretir.
 * satir: [kim, başlangıç, bitiş, film repliği (Türkçe), komik replik]. sessiz: true = filmde bu anda replik yok, biz ekledik.
 * diger: seslendirilmeyen ama kes.py'nin konuşma sayması gereken aralıklar.
 * FILM.konusmasiz: filmde konuşma yok, bütün replikler bizim. Sahnenin bütün replikleri sessiz ise -fon dosyası üretilmez.
 * FILM.boyut: görüntü ölçüsü (yoksa 854x364). FILM.kirp: kes.py için ffmpeg kırpma süzgeci. */
(function () {
  'use strict';
  const BY4 = 'https://creativecommons.org/licenses/by/4.0/deed.tr', BY3 = 'https://creativecommons.org/licenses/by/3.0/deed.tr';
  const FILM = {
    wing: { ad: 'Wing It!', yil: 2023, yapan: 'Blender Foundation', site: 'studio.blender.org', adres: 'https://studio.blender.org/projects/wing-it/pages/licensing/', lisans: 'CC BY 4.0', lisansAdres: BY4, konusmasiz: true, boyut: [854, 480] },
    sprite: { ad: 'Sprite Fright', yil: 2021, yapan: 'Blender Foundation', site: 'studio.blender.org', adres: 'https://studio.blender.org/films/sprite-fright', lisans: 'CC BY', lisansAdres: 'https://studio.blender.org/projects/sprite-fright/pages/about/', boyut: [854, 358] },
    bbb: { ad: 'Big Buck Bunny', yil: 2008, yapan: 'Blender Foundation', site: 'www.bigbuckbunny.org', adres: 'https://peach.blender.org/about/', lisans: 'CC BY 3.0', lisansAdres: 'https://creativecommons.org/licenses/by/3.0/deed.tr', konusmasiz: true, kirp: 'crop=854:364:0:10' },
    cam2: { ad: 'Caminandes 2: Gran Dillama', yil: 2013, yapan: 'Blender Foundation', site: 'studio.blender.org', adres: 'https://studio.blender.org/films/', lisans: 'CC BY 3.0', lisansAdres: BY3, konusmasiz: true, boyut: [854, 480] },
    cam3: { ad: 'Caminandes 3: Llamigos', yil: 2016, yapan: 'Blender Foundation', site: 'studio.blender.org', adres: 'https://archive.org/details/CaminandesLlamigos', lisans: 'CC BY 3.0', lisansAdres: BY3, konusmasiz: true, boyut: [854, 480] },
    sintel: { ad: 'Sintel', yil: 2010, yapan: 'Blender Foundation', site: 'durian.blender.org', adres: 'https://durian.blender.org/', lisans: 'CC BY 3.0', lisansAdres: 'https://creativecommons.org/licenses/by/3.0/deed.tr' },
  };
  const KIM = {
    kedi: { ad: 'Kedi', renk: '#7fd6e0' }, kopek: { ad: 'Köpek', renk: '#ff9a5c' },
    ellie: { ad: 'Ellie', renk: '#f58fc0' }, rex: { ad: 'Rex', renk: '#8fc1f5' }, vic: { ad: 'Vic', renk: '#ffb03b' }, phil: { ad: 'Phil', renk: '#e08a6a' },
    mantar: { ad: 'Bilge Mantar', renk: '#8fd694' }, salyangoz: { ad: 'Salyangoz', renk: '#f2d94e' },
    lama: { ad: 'Lama', renk: '#f0a35e' }, penguen: { ad: 'Penguen', renk: '#b7c4d8' },
    tavsan: { ad: 'Tavşan', renk: '#9fd0ff' },
    sincap: { ad: 'Sincap', renk: '#f0a35e' },
    kizil: { ad: 'Kızıl', renk: '#ff7f73' },
    kus: { ad: 'Kuş', renk: '#c9a8f0' },
    sintel: { ad: 'Sintel', renk: '#ff8f6b' },
    saman: { ad: 'Şaman', renk: '#f2c14e' },
    pul: { ad: 'Pul', renk: '#8fd694' },
    dev: { ad: 'Dev Ejderha', renk: '#b9a5f5' },
  };
  const s = (kim, bas, son, orj, komik, sessiz) => ({ kim, bas, son, orj, komik, sessiz: !!sessiz });
  const SAHNELER = [
    { id: 'kapi', ad: 'Davetsiz misafir', film: 'wing', poster: 38, kes: [31.8, 46.2], satir: [
      s('kedi', 33.7, 35.7, 'Kim var orada?', 'Kim o? Aidatı ödedim!'),
      s('kopek', 37, 39.2, 'Merhaba! Ben geldim!', 'Kargonuz var! Bir de ben varım!', true),
      s('kedi', 39.4, 41, 'Git başımdan.', 'Yanlış adres, güle güle.', true),
      s('kopek', 42.4, 44, 'Vay canına!', 'Ev değil, saray!', true)] },
    { id: 'dugme', ad: 'Kırmızı düğme', film: 'wing', poster: 67.2, kes: [62.4, 82], satir: [
      s('kopek', 63.8, 65.8, 'Bu ne işe yarıyor?', 'Burada oyun var mı?', true),
      s('kopek', 66.2, 68.6, 'Kırmızı düğme! Basacağım!', 'Basmak bedava mı? Bastım!', true),
      s('kedi', 69.4, 71.2, 'Hayır! Sakın!', 'Dokunma! Garantisi bitti!'),
      s('kopek', 71.8, 73.7, 'Özür dilerim...', 'Ama çok kırmızıydı...', true),
      s('kedi', 74.2, 77, 'Çabuk çık dışarı!', 'Doğru odana! Telefon da yok!', true),
      s('kedi', 78.2, 81.2, 'Nerede kalmıştık?', 'Sakinim. Çok sakinim. Yogaya başladım.', true)] },
    { id: 'kanat', ad: 'Uçuyor muyuz?', film: 'wing', poster: 154, kes: [142, 159], satir: [
      s('kedi', 142.7, 144.9, 'Düşüyoruz!', 'Durun! Ben ineceğim!'),
      s('kedi', 145.3, 148.2, 'Bir dakika, o bir kanat mı?', 'Bir dakika, kanat ekstra ücretli mi?', true),
      s('kopek', 149, 152.7, 'Merak etme, uçuyoruz işte!', 'Ehliyetim yok ama özgüvenim tam!', true),
      s('kedi', 153.6, 157.8, 'Aslında hiç fena değilsin.', 'Sen bunu İstanbul trafiğinde mi öğrendin?', true)] },
    { id: 'inis', ad: 'Yumuşak iniş', film: 'wing', poster: 170.5, kes: [166.6, 176.4], satir: [
      s('kopek', 167.7, 170, 'Harika bir inişti!', 'Kaptanınız konuşuyor, indik sayılır!', true),
      s('kopek', 170.2, 172.6, 'Listeyi de bitirdik!', 'Beş yıldız verirseniz sevinirim.', true),
      s('kedi', 173, 175.4, 'Gemim! Güzel gemim!', 'Kaskosu yoktu bunun!', true)] },
    { id: 'salyangoz', ad: 'Salyangoz Bey', film: 'sprite', poster: 21, kes: [12.6, 27], satir: [
      s('ellie', 17.3, 19.4, 'Merhaba Salyangoz Bey!', 'Merhaba, ev kiralık mı?'),
      s('ellie', 19.5, 22.3, 'Ne kadar tatlı bir salyangozsun sen!', 'Kaç metrekare burası? Kombili mi?'),
      s('ellie', 22.4, 25.1, 'Latince adını da bildim!', 'Yazdım, depozito üç marul!'),
      s('salyangoz', 25.3, 26.8, 'Görüşürüz!', 'Satılık değil!', true)] },
    { id: 'cadir', ad: 'Çadırı kim kuracak?', film: 'sprite', poster: 106, kes: [99.6, 113], diger: [[112.6, 116.8]], satir: [
      s('rex', 100.6, 104.6, 'Hey, mantar manyağı! Bir işe yara da çadırı kur!', 'Ellie! Burada internet çekmiyor, çadırı modeme çevir!'),
      s('ellie', 104.7, 108.8, 'Ah, dostça bir kamp şakası. Ne hoş.', 'Hani serpme kahvaltı vardı? Beni kandırdınız.'),
      s('rex', 109.8, 112.6, 'Tek başına bu ormanda beş dakika dayanamaz.', 'Bunun şarjı beş dakikaya biter.')] },
    { id: 'mantarlar', ad: 'Mantarları görünce', film: 'sprite', poster: 186.5, kes: [179.2, 196], satir: [
      s('rex', 179.5, 182, 'Evet, çok sevimliler.', 'Çok tatlılar. Kilosu kaça?'),
      s('rex', 182.1, 185.5, 'Bir tanesini yakalarsak servet kazanırız.', 'Bunlardan birini yakalarsak köşeyi döndük!'),
      s('vic', 185.6, 188.2, 'Ünlü oluruz! Televizyona çıkarız!', 'Keşfete düşeriz! Sponsor gelir!'),
      s('phil', 188.3, 189.9, 'Tadı nasıldır acaba?', 'Omlete koysak mı?'),
      s('ellie', 190, 192.5, 'Onları rahatsız etmemeliyiz.', 'Ayıp, bunlar bizim komşumuz!'),
      s('rex', 192.6, 195.8, 'Tamam, tamam. Tabii ki.', 'Tamam. Haklısın. Menemen yapalım.')] },
    { id: 'bilge', ad: 'Bilge mantar', film: 'sprite', poster: 212, kes: [194.2, 214.6], satir: [
      s('mantar', 195.9, 199, 'Selamlar! Hoş geldiniz dostlar.', 'Buyurun, kime bakmıştınız?'),
      s('mantar', 199.1, 201.3, 'Hemen aşağı iniyorum.', 'Asansör bozuk, bekleyin!'),
      s('mantar', 206.1, 208.7, 'Nane çayı içer misiniz?', 'Ayakkabıları kapıda çıkaralım.'),
      s('rex', 208.8, 210.6, 'Siz nesiniz böyle?', 'Misafir terliği var mı?'),
      s('mantar', 210.7, 214.4, 'Biz ormanın dengesini koruyan perileriz.', 'Ben site yöneticisiyim, aidatlar gecikmiş!')] },
    { id: 'gunaydin', ad: 'Tavşan uyanıyor', film: 'bbb', poster: 47, kes: [43, 64.2], satir: [
      s('tavsan', 44.2, 46.9, 'Aa, sabah mı oldu?', 'Beş dakika daha anne...', true),
      s('tavsan', 49, 52, 'Oh, ne güzel bir gün!', 'Belim tutuldu, bu yatak değişecek!', true),
      s('tavsan', 57.6, 60.6, 'Mis gibi orman havası.', 'Bu koku ne? Biri mangal mı yakıyor?', true),
      s('tavsan', 61.1, 63.8, 'Bugün harika geçecek.', 'Yakıyor ama beni çağırmıyor.', true)] },
    { id: 'kus', ad: 'Ağaçtaki tanık', film: 'bbb', poster: 385, kes: [377.8, 398], satir: [
      s('sincap', 378.5, 380.8, 'Nerede bu tavşan?', 'Konum attı, kimse yok!', true),
      s('sincap', 382, 385.6, 'Şşş! Beni görmedin, tamam mı?', 'Şşş! Sorarlarsa taksi bekliyor dersin.', true),
      s('kus', 386.1, 389.4, 'Ben hiçbir şey görmedim.', 'Abi ben burada kiracıyım, karışmam.', true),
      s('sincap', 395, 397.7, 'İşte orada!', 'Buldum! Wifi burada çekiyor!', true)] },
    { id: 'cete', ad: 'Sincap çetesi', film: 'bbb', poster: 163.3, kes: [149, 169.8], satir: [
      s('sincap', 152.4, 155.7, 'Şu tavşana bir oyun oynayalım.', 'Kanka, şu tavşanı gruptan atalım.', true),
      s('tavsan', 156.4, 160.7, 'Kim var orada? Sizi duyabiliyorum.', 'Kulaklarım bu kadar büyük, sizi duymayacak mıyım?', true),
      s('kizil', 162.9, 165.7, 'Eyvah, bizi duydu!', 'Eyvah, ekran görüntüsü almış!', true),
      s('tavsan', 166, 167.9, 'Çok ayıp.', 'Hepsini okudum.', true)] },
    { id: 'elma', ad: 'Düşen elma', film: 'bbb', poster: 94.2, kes: [79.8, 97.4], satir: [
      s('tavsan', 82.6, 85.9, 'Şey, arkadaş olalım mı?', 'Şey, hesabı ortak ödesek olur mu?', true),
      s('tavsan', 87.6, 90, 'Aa, bir elma düştü.', 'Ben bunu sipariş etmedim.', true),
      s('tavsan', 92.8, 95.9, 'Bana afiyet olsun!', 'Diyete pazartesi başlıyorum, söz!', true)] },
    { id: 'kelebek', ad: 'Kelebeği rahat bırak', film: 'bbb', poster: 193.4, kes: [186.2, 200], satir: [
      s('sincap', 187, 189, 'Vay, kelebeğe bak.', 'Bu bana görüldü attı.', true),
      s('sincap', 192, 194.8, 'Şimdi görürsün!', 'O zaman takipten çıkıyorum!', true),
      s('tavsan', 196.8, 199.6, 'Hayır! Yapma!', 'Dur! Bir çay koyalım, konuşuruz!', true)] },
    { id: 'plan', ad: 'Tavşanın planı', film: 'bbb', poster: 283, kes: [265.8, 285], satir: [
      s('tavsan', 266.8, 269.8, 'Tamam, bir planım var.', 'Videosunu izledim, çok kolaymış.', true),
      s('tavsan', 270.2, 272.8, 'Bu ip işimi görür.', 'Bel ölçüm hiç değişmemiş!', true),
      s('tavsan', 281, 284.6, 'Artık hazırım.', 'Makyajım da tamam. Şimdi korkun!', true)] },
    { id: 'yakala', ad: 'Yakalandın', film: 'bbb', poster: 458.3, kes: [446, 460.9], satir: [
      s('sincap', 446.9, 449.8, 'İmdat! Düşüyorum!', 'Anne! Benim sigortam yok!', true),
      s('sincap', 453, 456, 'Oh, kurtuldum.', 'Oh, neyse ki kimse görmedi.', true),
      s('tavsan', 456.4, 458.8, 'Yakaladım seni.', 'Nakit mi, kart mı?', true),
      s('sincap', 459.1, 460.7, 'Özür dilerim!', 'Taksit var mı?', true)] },
    { id: 'cit', ad: 'Karşıdaki çalı', film: 'cam2', poster: 30.5, kes: [27.6, 47], satir: [
      s('lama', 28.3, 30.8, 'Mmm, fena değil.', 'Bu organikmiş, hiç tadı yok.', true),
      s('lama', 31.3, 33.6, 'Aa, o da ne öyle?', 'Karşı masa ne söylemiş?', true),
      s('lama', 36.9, 39.8, 'İşte aradığım çalı!', 'Aynısından bana da lütfen!', true),
      s('lama', 43.2, 46.4, 'Karşıya geçmem lazım.', 'Çit dediğin nedir ki, atlar geçerim!', true)] },
    { id: 'elektrik', ad: 'Elektrikli çit', film: 'cam2', poster: 55.3, kes: [53.4, 74.2], satir: [
      s('lama', 54, 57.4, 'Bunun bir yolu olmalı.', 'Merhaba, giriş ücretli mi acaba?', true),
      s('lama', 58.2, 60.4, 'Geri çekilin, geliyorum!', 'VIP geliyor, açılın!', true),
      s('lama', 66.6, 69.6, 'Ah, her yerim titriyor.', 'Bu ay elektrik faturası çok geldi.', true),
      s('lama', 70.2, 73.4, 'Pes etmek yok.', 'Ama şarjım yüzde yüz oldu.', true)] },
    { id: 'meyve', ad: 'Meyve hırsızı', film: 'cam3', poster: 24.2, kes: [20.4, 36.2], satir: [
      s('penguen', 21.8, 24.8, 'Bu meyve artık benim!', 'Bulan alır, kural bu!', true),
      s('lama', 25.4, 27.6, 'Meyvemi aldı!', 'Onu ben sepete eklemiştim!', true),
      s('lama', 28.1, 30.6, 'Bunun hesabını soracağım.', 'Müşteri hizmetlerini arıyorum.', true),
      s('lama', 33.8, 36, 'Eyvah, tren geliyor!', 'Eyvah, kargom trende kaldı!', true)] },
    { id: 'tren', ad: 'Arkana bak!', film: 'cam3', poster: 39.2, kes: [36.6, 51], satir: [
      s('penguen', 37.8, 39.8, 'Ne güzel bir meyve.', 'Ne sakin bir mahalle.', true),
      s('lama', 40, 42.8, 'Kaç! Arkana bak!', 'Marmaray geliyor! Kaç!', true),
      s('penguen', 47.6, 50.4, 'Ne oldu ki?', 'Biraz esti, mont alsaydım keşke.', true)] },
    { id: 'dost', ad: 'Sürpriz misafirler', film: 'cam3', poster: 120.4, kes: [113.8, 126.6], satir: [
      s('lama', 114.9, 117.8, 'Yine yapayalnız kaldım.', 'Kimse yeni yıl mesajı atmadı.', true),
      s('penguen', 118.9, 121, 'Bunlar senin için!', 'Sürpriz! Altın günü sende!', true),
      s('lama', 122, 125, 'Hepsi benim mi?', 'Hepsi bana mı? Diyetteydim ben!', true)] },
    { id: 'cati', ad: 'Çatıdaki ejderha', film: 'sintel', poster: 281, kes: [263.6, 284], satir: [
      s('sintel', 264.8, 266.6, 'Pul?', 'Pul? Neredesin?'),
      s('sintel', 275, 278.4, 'Uçtun mu sen? Aferin sana!', 'İn oradan, komşular bakıyor!', true),
      s('pul', 279.2, 283.2, 'Baksana, ben de onlar gibi uçabilirim!', 'İnmem! Buranın manzarası var, kirası yok!', true)] },
    { id: 'kargo', ad: 'Dev ejderha geliyor', film: 'sintel', poster: 321.6, kes: [316.4, 331], satir: [
      s('sintel', 317.1, 318.9, 'O da ne öyle?', 'Bu benim siparişim mi?', true),
      s('dev', 320.4, 322.8, 'Çekil yolumdan!', 'Kargo geldi, evde misiniz?', true),
      s('sintel', 325.8, 327.1, 'Pul! Dayan!', 'Yanlış paket!', true),
      s('pul', 327.4, 329.8, 'İmdat! Bırakma beni!', 'İade kodum yok, kurtar beni!', true)] },
    { id: 'yara', ad: 'Kıpırdama Pul', film: 'sintel', poster: 215.6, kes: [204.4, 218.7], satir: [
      s('sintel', 207, 209.4, 'Az kaldı, bitiyor. Şşş.', 'Dur, story çekiyorum. Şşş.'),
      s('sintel', 209.7, 212.2, 'Hey, kıpırdama bakayım.', 'Hey, filtre yüzünü bulamıyor!'),
      s('pul', 214.8, 217.9, 'Hırrr... Mırrr... Tamam, uslu dururum.', 'Sol profilim daha iyi, oradan çek.', true)] },
    { id: 'kovala', ad: 'Pazarda kovalamaca', film: 'sintel', poster: 261.6, kes: [248.2, 262], satir: [
      s('sintel', 250, 253.4, 'Yakala onu Pul! Hadi! Koş!', 'Metrobüs kalkıyor! Koş Pul, koş!'),
      s('sintel', 256.9, 259, 'Hayır! Çekilin!', 'Pardon! İnecek var!')] },
    { id: 'kilic', ad: 'Karanlık geçmiş', film: 'sintel', poster: 110, kes: [105.4, 126.2], satir: [
      s('saman', 106.6, 109.4, 'Bu kılıcın karanlık bir geçmişi var.', 'Bu kılıcı indirimden aldım.'),
      s('saman', 111, 114.2, 'Çok masum kanı döktü.', 'Ama kargo parası kılıcı geçti.'),
      s('saman', 117.4, 121.05, 'Tek başına, hazırlıksız yola çıkman aptallık.', 'Bu havada montsuz çıkılır mı evladım?'),
      s('saman', 121.15, 124, 'Hâlâ yaşadığın için şanslısın.', 'Al şu çorbayı iç, üşüteceksin.'),
      s('sintel', 124.8, 126, 'Teşekkür ederim.', 'Limon var mı?')] },
    { id: 'yolcu', ad: 'Kimi arıyorsun?', film: 'sintel', poster: 139, kes: [126.2, 145.6], satir: [
      s('saman', 127, 132.4, 'Eee... Seni bekçilerin diyarına getiren nedir?', 'Eee... Anlat bakalım, okul nasıl gidiyor, evlilik ne zaman?'),
      s('sintel', 134.8, 136.6, 'Birini arıyorum.', 'Amca, kapatalım mı?'),
      s('saman', 137.4, 141.3, 'Çok değerli birini mi? Bir can yoldaşı mı?', 'Biri mi var yoksa? Ne iş yapıyor, evi var mı?'),
      s('sintel', 142, 143.6, 'Bir ejderha.', 'Kendisi ejderha.')] },
    { id: 'ucus', ad: 'Uçuyor!', film: 'sintel', poster: 306.8, kes: [298.4, 311], satir: [
      s('sintel', 300.6, 302.7, 'Yuhuuu!', 'Annee! Terliğim uçtu!'),
      s('sintel', 304, 307.8, 'Evet! İşte bu! Hadi!', 'Maşallah! Nazar değmesin! Çok yükselme!')] },
    { id: 'veda', ad: 'Pul gidiyor', film: 'sintel', poster: 337.6, kes: [332.4, 344.4], satir: [
      s('sintel', 338.1, 341.4, 'Puuul!', 'Şarjım yoook! Ara beniii!')] },
    { id: 'diyar', ad: 'Ejderhaların diyarı', film: 'sintel', kes: [443.4, 465], satir: [
      s('sintel', 445.4, 447, 'Başaramadım.', 'Sınavdan kaldım.'),
      s('saman', 452.4, 455, 'Yalnızca göremedin.', 'Çan eğrisi vardır kızım.'),
      s('saman', 457.2, 460, 'Burası ejderhaların diyarı, Sintel.', 'Ben üç kere kaldım, bak şaman oldum.'),
      s('saman', 460.2, 463, 'Sandığından daha yakınsın.', 'Bütünlemeye kadar vaktin var.')] },
  ];
  window.Dublaj = { FILM, KIM, SAHNELER };
  if (typeof module !== 'undefined') module.exports = window.Dublaj;
})();

/* Dublaj Stüdyosu — sahneler. Zamanlar filmin başından saniyedir; tools/dublaj/kes.py kesitleri bu listeden üretir.
 * satir: [kim, başlangıç, bitiş, film repliği (Türkçe), komik replik]. sessiz: true = filmde bu anda replik yok, biz ekledik.
 * FILM.konusmasiz: filmde hiç konuşma yok, repliksiz ses dosyası (-fon) üretilmez. FILM.kirp: kes.py için ffmpeg kırpma süzgeci. */
(function () {
  'use strict';
  const FILM = {
    bbb: { ad: 'Big Buck Bunny', yil: 2008, yapan: 'Blender Foundation', site: 'www.bigbuckbunny.org', adres: 'https://peach.blender.org/about/', lisans: 'CC BY 3.0', lisansAdres: 'https://creativecommons.org/licenses/by/3.0/deed.tr', konusmasiz: true, kirp: 'crop=854:364:0:10' },
    sintel: { ad: 'Sintel', yil: 2010, yapan: 'Blender Foundation', site: 'durian.blender.org', adres: 'https://durian.blender.org/', lisans: 'CC BY 3.0', lisansAdres: 'https://creativecommons.org/licenses/by/3.0/deed.tr' },
  };
  const KIM = {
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

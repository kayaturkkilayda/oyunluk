/* Ters Ses kelime desteleri. Kelime ekleyince: node tools/ters-ses/denetle.js (eksik sesleri söyler),
 * sonra python3 tools/ters-ses/seslendir.py ile sesini üret. Ünlülerin yalnızca adları kullanılır, kendi sesleri değil. */
(function (root) {
  'use strict';
  const DESTELER = [
    { id: 'unlu', ad: 'Ünlüler', emoji: '🌟',
      kolay: ['Tarkan', 'Hadise', 'Edis', 'Gülşen', 'Shakira', 'Rihanna', 'Messi', 'Ronaldo'],
      orta: ['Sezen Aksu', 'Barış Manço', 'Ajda Pekkan', 'Arda Güler', 'Kemal Sunal', 'Adile Naşit', 'Cem Yılmaz', 'Ebru Gündeş'],
      zor: ['Kıvanç Tatlıtuğ', 'Serenay Sarıkaya', 'Müslüm Gürses', 'Kenan İmirzalıoğlu', 'Haluk Bilginer', 'Tuba Büyüküstün', 'İbrahim Tatlıses', 'Leonardo DiCaprio'] },
    { id: 'yemek', ad: 'Yemekler', emoji: '🍕',
      kolay: ['Elma', 'Simit', 'Döner', 'Limon', 'Pide', 'Ayran', 'Karpuz', 'Pizza'],
      orta: ['Mantı', 'Baklava', 'Lahmacun', 'Menemen', 'Çikolata', 'Dondurma', 'Hamburger', 'Çiğ köfte'],
      zor: ['İskender kebap', 'Patlıcan musakka', 'Mercimek çorbası', 'Zeytinyağlı sarma', 'Cevizli sucuk', 'Fırında makarna', 'Peynirli börek', 'Türk kahvesi'] },
    { id: 'hayvan', ad: 'Hayvanlar', emoji: '🐧',
      kolay: ['Kedi', 'Köpek', 'Aslan', 'Balık', 'Tavşan', 'Kuzu', 'Maymun', 'Kirpi'],
      orta: ['Penguen', 'Zürafa', 'Kaplumbağa', 'Timsah', 'Kelebek', 'Papağan', 'Ahtapot', 'Deve kuşu'],
      zor: ['Kutup ayısı', 'Ateş böceği', 'Deniz yıldızı', 'Uğur böceği', 'Van kedisi', 'Hamam böceği', 'Kangal köpeği', 'Gergedan yavrusu'] },
    { id: 'film', ad: 'Film ve dizi', emoji: '🎬',
      kolay: ['Titanik', 'Shrek', 'Avatar', 'Matrix', 'Joker', 'Batman', 'Moana', 'Barbie'],
      orta: ['Hababam Sınıfı', 'Harry Potter', 'Aslan Kral', 'Avrupa Yakası', 'Aşk-ı Memnu', 'Kurtlar Vadisi', 'Örümcek Adam', 'Buz Devri'],
      zor: ['Leyla ile Mecnun', 'Muhteşem Yüzyıl', 'Yüzüklerin Efendisi', 'Karayip Korsanları', 'Diriliş Ertuğrul', 'Selvi Boylum Al Yazmalım', 'Bir Zamanlar Çukurova', 'Çocuklar Duymasın'] },
    { id: 'sehir', ad: 'Şehirler', emoji: '🏙️',
      kolay: ['İzmir', 'Ankara', 'Bursa', 'Paris', 'Mardin'],
      orta: ['İstanbul', 'Trabzon', 'Eskişehir', 'Barselona', 'Gaziantep'],
      zor: ['Kahramanmaraş', 'Afyonkarahisar', 'Çanakkale Boğazı', 'Kapadokya', 'Safranbolu evleri'] },
    { id: 'meslek', ad: 'Meslekler', emoji: '👩‍🚒',
      kolay: ['Pilot', 'Doktor', 'Berber', 'Garson', 'Ressam'],
      orta: ['Öğretmen', 'İtfaiyeci', 'Astronot', 'Fırıncı', 'Kuaför'],
      zor: ['Bilgisayar mühendisi', 'Diş hekimi', 'Haber spikeri', 'Orkestra şefi', 'Taksi şoförü'] },
    { id: 'spor', ad: 'Spor', emoji: '⚽',
      kolay: ['Futbol', 'Tenis', 'Yüzme', 'Kaleci', 'Hakem'],
      orta: ['Basketbol', 'Voleybol', 'Penaltı', 'Jimnastik', 'Okçuluk'],
      zor: ['Dünya Kupası', 'Olimpiyat meşalesi', 'Yağlı güreş', 'Artistik patinaj', 'Filenin Sultanları'] },
    { id: 'ev', ad: 'Evdeki eşyalar', emoji: '🛋️',
      kolay: ['Lamba', 'Yastık', 'Koltuk', 'Kaşık', 'Terlik'],
      orta: ['Buzdolabı', 'Televizyon', 'Süpürge', 'Battaniye', 'Çaydanlık'],
      zor: ['Çamaşır makinesi', 'Saç kurutma makinesi', 'Uzaktan kumanda', 'Mutfak robotu', 'Duvar saati'] },
    { id: 'muzik', ad: 'Müzik', emoji: '🎸',
      kolay: ['Gitar', 'Davul', 'Piyano', 'Keman', 'Zurna'],
      orta: ['Bağlama', 'Klarnet', 'Mikrofon', 'Darbuka', 'Akordeon'],
      zor: ['Ağız armonikası', 'Yan flüt', 'Elektro gitar', 'Halk türküsü', 'Müzik kutusu'] },
    { id: 'yilbasi', ad: 'Yılbaşı', emoji: '🎄', yb: true,
      kolay: ['Hediye', 'Kestane', 'Kızak', 'Geyik', 'Eldiven'],
      orta: ['Tombala', 'Noel Baba', 'Kardan adam', 'Kar tanesi', 'Geri sayım'],
      zor: ['Mutlu yıllar', 'Yılbaşı ağacı', 'Yeni yıl hediyesi', 'Kırmızı atkı', 'Kar topu savaşı'] },
  ];
  const TR = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
  /** Karşılaştırma ve dosya adı için sade hali: "Aşk-ı Memnu" -> "askimemnu" */
  const sade = s => s.toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, c => TR[c]).replace(/[^a-z0-9]/g, '');
  const TersSes = { DESTELER, SEVIYELER: ['kolay', 'orta', 'zor'], sade, dosya: s => 'games/ters-ses/ses/' + sade(s) + '.mp3' };
  if (typeof module !== 'undefined' && module.exports) module.exports = TersSes; else root.TersSes = TersSes;
})(typeof window !== 'undefined' ? window : globalThis);

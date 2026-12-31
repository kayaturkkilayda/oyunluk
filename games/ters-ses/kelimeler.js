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
  /* 50 destelik ek paket. Satır: id | ad | emoji | kolay | orta | zor */
  const EK = `
    meyve | Meyveler | 🍓 | Armut, Kiraz, Çilek, Üzüm, Muz | Mandalina, Böğürtlen, Ahududu, Greyfurt, Nektarin | Ejder meyvesi, Trabzon hurması, Kırmızı erik, Kuru kayısı, Hindistan cevizi
    sebze | Sebzeler | 🥦 | Havuç, Soğan, Ispanak, Kabak, Biber | Patlıcan, Domates, Salatalık, Karnabahar, Maydanoz | Yer elması, Taze fasulye, Brüksel lahanası, Kuru soğan, Közlenmiş biber
    tatli | Tatlılar | 🍰 | Lokum, Helva, Kurabiye, Pasta, Sütlaç | Künefe, Kazandibi, Tulumba, Profiterol, Muhallebi | Fırın sütlaç, Tavuk göğsü, Ekmek kadayıfı, Şekerpare tatlısı, Balkabağı tatlısı
    icecek | İçecekler | 🥤 | Çay, Kahve, Şalgam, Boza, Salep | Limonata, Portakal suyu, Meyve suyu, Komposto, Ihlamur | Nar ekşisi, Sıcak çikolata, Demirhindi şerbeti, Soğuk çay, Maden suyu
    kahvalti | Kahvaltı | 🍳 | Zeytin, Peynir, Reçel, Yumurta, Tereyağı | Kaymak, Sucuk, Pastırma, Kızarmış ekmek, Çilek reçeli | Sahanda yumurta, Petek balı, Acılı ezme, Sigara böreği, Tahin pekmez
    sokak | Sokak lezzetleri | 🌮 | Kokoreç, Gözleme, Kumpir, Tost, Balık ekmek | Midye dolma, Islak hamburger, Nohut dürüm, Pamuk şeker, Mısır patlağı | Közde mısır, Tantuni dürüm, Tavuklu pilav, Boyoz ve yumurta, Kestane kebap
    ciftlik | Çiftlik | 🐄 | İnek, Koyun, Tavuk, Ördek, Horoz | Eşek, Traktör, Samanlık, Buzağı, Değirmen | Süt sağma makinesi, Çoban köpeği, Ayçiçeği tarlası, Tavuk kümesi, At arabası
    orman | Orman | 🌲 | Ayı, Tilki, Kurt, Sincap, Mantar | Geyik boynuzu, Yaban domuzu, Çam kozalağı, Ağaçkakan, Baykuş | Orman yangını, Çürümüş kütük, Yaban mersini, Sarmaşık dalı, Kamp ateşi
    okyanus | Okyanus | 🌊 | Yunus, Balina, Yengeç, Mercan, İnci | Köpek balığı, Denizanası, Denizatı, Istakoz, Midye kabuğu | Kılıç balığı, Mavi balina, Batık gemi, Deniz kaplumbağası, Okyanus çukuru
    kus | Kuşlar | 🦜 | Serçe, Kartal, Leylek, Karga, Martı | Güvercin, Kırlangıç, Flamingo, Bülbül, Muhabbet kuşu | Tavus kuşu, Altın kartal, İbibik kuşu, Şahin yavrusu, Posta güvercini
    safari | Safari | 🦁 | Fil, Zebra, Kaplan, Çita, Suaygırı | Gergedan, Antilop, Sırtlan, Akbaba, Goril | Afrika fili, Siyah panter, Orangutan ailesi, Bukalemun dili, Vahşi doğa belgeseli
    bocek | Böcekler | 🐞 | Arı, Karınca, Sinek, Örümcek, Akrep | Çekirge, Yusufçuk, Kırkayak, Sivrisinek, Tırtıl | Peygamber devesi, Ağustos böceği, Kraliçe arı, Karınca yuvası, İpek böceği
    dinozor | Dinozorlar | 🦖 | Dinozor, Fosil, Mamut, Volkan, Pençe | Tireks, Müze, Meteor, Kaya resmi, Buzul çağı | Uçan sürüngen, Dinozor yumurtası, Mağara adamı, Taş balta, Kılıç dişli kaplan
    hava | Hava durumu | ⛅ | Yağmur, Güneş, Rüzgar, Bulut, Dolu | Gökkuşağı, Fırtına, Şimşek, Sağanak, Sis bulutu | Kuvvetli rüzgar, Parçalı bulutlu, Kar fırtınası, Çığ tehlikesi, Gök gürültüsü
    uzay | Uzay | 🚀 | Ay, Dünya, Roket, Yıldız, Satürn | Jüpiter, Uydu, Galaksi, Teleskop, Kuyruklu yıldız | Samanyolu, Kara delik, Uzay istasyonu, Güneş tutulması, Yerçekimsiz ortam
    ulasim | Ulaşım | 🚌 | Otobüs, Tren, Vapur, Uçak, Metro | Helikopter, Bisiklet, Kamyonet, Motosiklet, Tramvay | Yolcu gemisi, Hızlı tren, Elektrikli scooter, Deniz otobüsü, Yük treni
    araba | Trafik | 🚗 | Direksiyon, Fren, Vites, Korna, Kask | Emniyet kemeri, Trafik ışığı, Dikiz aynası, Benzinlik, Otopark | Yaya geçidi, Yedek lastik, Ehliyet sınavı, Köprü trafiği, Park cezası
    okul | Okul | 🎒 | Kalem, Defter, Silgi, Tahta, Sınıf | Teneffüs, Karne, Öğrenci, Kalemtıraş, Sözlük | Okul servisi, Beden eğitimi, Matematik sınavı, Çarpım tablosu, Öğretmenler odası
    ofis | Ofis | 💼 | Toplantı, Masa, Dosya, Patron, Yazıcı | Bilgisayar, Mesai, Klavye, Stajyer, Öğle arası | Kahve molası, Yıllık izin, Zam görüşmesi, Şirket yemeği, Performans değerlendirmesi
    mutfak | Mutfak | 🍲 | Tencere, Tabak, Bıçak, Çatal, Tava | Rende, Merdane, Kepçe, Süzgeç, Oklava | Düdüklü tencere, Ekmek kızartma makinesi, Kesme tahtası, Bulaşık süngeri, Tahta kaşık
    banyo | Banyo | 🛁 | Sabun, Havlu, Ayna, Tarak, Şampuan | Diş fırçası, Küvet, Çamaşır sepeti, Bornoz, Duş başlığı | Diş macunu, Yüz temizleme jeli, Tıraş köpüğü, Tuvalet kağıdı, Banyo paspası
    giysi | Giysiler | 👗 | Ceket, Kazak, Çorap, Etek, Gömlek | Pantolon, Pijama, Mont, Eşofman, Atkı | Kot pantolon, Boğazlı kazak, Yün çorap, Gece elbisesi, Topuklu ayakkabı
    aksesuar | Takı ve aksesuar | 💍 | Yüzük, Kolye, Küpe, Şapka, Kemer | Bileklik, Gözlük, Çanta, Kravat, Papyon | Güneş gözlüğü, Kol saati, Nazar boncuğu, Pırlanta yüzük, Sırt çantası
    oyuncak | Oyuncaklar | 🧸 | Topaç, Bebek, Yapboz, Misket, Lego | Uçurtma, Oyuncak ayı, Kukla, Tahterevalli, Salıncak | Uzaktan kumandalı araba, Sabun köpüğü, Oyun hamuru, Bez bebek, Kurmalı robot
    cocuk | Çocuk oyunları | 🪁 | Saklambaç, Seksek, Körebe, Yakar top, Evcilik | İstop, Birdirbir, Mendil kapmaca, İp atlama, Sessiz sinema | Yağ satarım bal satarım, Kutu kutu pense, Sandalye kapmaca, Uzun eşek, Ortada sıçan
    masa | Masa oyunları | 🎲 | Tavla, Satranç, Okey, Dama, Zar | Domino, Monopoly, İskambil, Batak, Pişti | Kızma birader, Kelime oyunu, Şah mat, Adam asmaca, Amiral battı
    dijital | Dijital dünya | 📱 | Telefon, İnternet, Tablet, Ekran, Şifre | Kulaklık, Bildirim, Uygulama, Selfie, Hoparlör | Şarj aleti, Yapay zeka, Görüntülü arama, Sosyal medya, Kablosuz ağ
    bilim | Bilim | 🔬 | Atom, Deney, Mıknatıs, Hücre, Robot | Mikroskop, Laboratuvar, Yerçekimi, Elektrik, Molekül | Periyodik tablo, Bilim insanı, Işık hızı, Kimyasal tepkime, Deney tüpü
    vucut | Vücudumuz | 🫀 | Burun, Kulak, Dirsek, Kalp, Göz | Parmak, Omuz, Mide, Topuk, Kirpik | Serçe parmağı, Köprücük kemiği, Kan dolaşımı, Diz kapağı, Yirmilik diş
    saglik | Hastane | 🏥 | Hemşire, İlaç, Aşı, Serum, Alçı | Ambulans, Eczane, Ameliyat, Reçete, Termometre | Acil servis, Kan tahlili, Öksürük şurubu, Tansiyon aleti, Yara bandı
    duygu | Duygular | 😊 | Sevinç, Korku, Öfke, Aşk, Merak | Heyecan, Şaşkınlık, Kıskançlık, Özlem, Mutluluk | Hayal kırıklığı, İlk görüşte aşk, Sahne korkusu, Vicdan azabı, Gözyaşı seli
    renk | Renkler | 🎨 | Mavi, Kırmızı, Yeşil, Turuncu, Siyah | Lacivert, Turkuaz, Eflatun, Bordo, Pembe | Fıstık yeşili, Gece mavisi, Vişne çürüğü, Limon sarısı, Gökkuşağı renkleri
    sanat | Sanat | 🖼️ | Resim, Heykel, Fırça, Tuval, Boya | Suluboya, Ressamlık, Seramik, Sergi, Müzayede | Ebru sanatı, Yağlı boya, Kara kalem, Cam üfleme, Duvar resmi
    konser | Sahne ve konser | 🎤 | Konser, Sahne, Şarkı, Dans, Bilet | Orkestra, Hayran, Alkış, Solist, Karaoke | Açık hava konseri, Ses kontrol, Rock festivali, Sahne ışıkları, Bis yapmak
    tur | Müzik türleri | 🎶 | Pop, Rap, Caz, Türkü, Arabesk | Klasik müzik, Halay, Opera, Tango, Zeybek | Türk sanat müziği, Anadolu rock, Elektronik müzik, Yavaş şarkı, Kına havası
    masal | Masal | 🧚 | Prenses, Ejderha, Cadı, Peri, Şato | Keloğlan, Pinokyo, Kül kedisi, Pamuk Prenses, Sihirli ayna | Kırmızı Başlıklı Kız, Uyuyan Güzel, Çizmeli Kedi, Alaaddin'in lambası, Yedi cüceler
    efsane | Efsaneler | 🐉 | Zümrüt, Denizkızı, Vampir, Hayalet, Zombi | Şahmeran, Tek boynuzlu at, Kurt adam, Medusa, Hazine | Anka kuşu, Kaf Dağı, Atlantis efsanesi, Dede Korkut, Van Gölü canavarı
    korsan | Korsanlar | 🏴‍☠️ | Korsan, Hazine sandığı, Pusula, Kılıç, Çapa | Kaptan, Tahta bacak, Define haritası, Yelkenli, Kaçak yolcu | Issız ada, Göz bandı, Hayalet gemi, Altın sikke, Top atışı
    kale | Şövalye çağı | 🏰 | Kral, Kraliçe, Kale, Taç, Kalkan | Şövalye, Mancınık, Zindan, Okçu, Hançer | Kale kuşatması, Asma köprü, Taht odası, Kraliyet balosu, Demir zırh
    suc | Dedektif | 🕵️ | Dedektif, Hırsız, Polis, İpucu, Tanık | Parmak izi, Şüpheli, Kelepçe, Büyüteç, Sorgu | Olay yeri, Gizli geçit, Banka soygunu, Suç ortağı, Kusursuz cinayet
    plaj | Plaj | 🏖️ | Deniz, Kum, Şezlong, Mayo, Dalga | Kumdan kale, Şnorkel, Can simidi, Güneş kremi, Bikini | Plaj voleybolu, Rüzgar sörfü, Deniz kabuğu, Şişme yatak, Güneş yanığı
    kamp | Kamp | 🏕️ | Çadır, Fener, Ateş, Kibrit, Matara | Uyku tulumu, Kamp sandalyesi, Hamak, Düdük, Karavan | Dağ yürüyüşü, Yıldız kaymak, Marşmelov kızartmak, Sinek ilacı, Olta takımı
    tatil | Tatil | 🧳 | Otel, Bavul, Pasaport, Harita, Bilet gişesi | Havalimanı, Resepsiyon, Turist, Hediyelik eşya, Tatil köyü | Uçak bileti, Açık büfe, Buzdolabı magneti, Kayıp bavul, Erken rezervasyon
    ulke | Ülkeler | 🌍 | Türkiye, Japonya, İtalya, Mısır, Brezilya | Almanya, Azerbaycan, Meksika, Avustralya, Portekiz | Güney Kore, Birleşik Krallık, Yeni Zelanda, Güney Afrika, Suudi Arabistan
    gezi | Türkiye'yi gez | 🕌 | Efes, Pamukkale, Nemrut, Bodrum, Uludağ | Galata Kulesi, Ayasofya, Kız Kulesi, Göbeklitepe, Ölüdeniz | Kapalı Çarşı, Sümela Manastırı, Topkapı Sarayı, Peri bacaları, Yerebatan Sarnıcı
    dogumgunu | Doğum günü | 🎂 | Mum, Balon, Dilek, Sürpriz, Davet | Parti şapkası, Konfeti, Hediye paketi, Yaş pasta, Palyaço | İyi ki doğdun, Mumları üflemek, Sürpriz parti, Doğum günü pastası, Nice senelere
    bayram | Bayram ve düğün | 💒 | Bayram, Gelin, Damat, Harçlık, Şeker | Gelinlik, Davetiye, Nikah şahidi, Kolonya, Kına gecesi | El öpmek, Takı töreni, Bayram şekeri, Düğün salonu, Nişan yüzüğü
    mizah | Komik sesler | 🤪 | Hapşırık, Horlama, Gıdıklama, Kahkaha, Islık | Hıçkırık, Esneme, Fısıltı, Çığlık, Gargara | Horoz ötüşü, Kapı gıcırtısı, Karın gurultusu, Motor sesi, Bebek ağlaması
    deyim | Deyimler | 💬 | Göz atmak, Kulak misafiri, Dil dökmek, Baş ağrısı, El emeği | Pabucu dama atılmak, Etekleri zil çalmak, Kafayı yemek, Balık hafızası, Göz boyamak | Ağzı kulaklarına varmak, Pireyi deve yapmak, Damdan düşer gibi, Armut piş ağzıma düş, Saman altından su yürütmek
    tekerleme | Dil dönmez | 👅 | Şemsiye, Fıstık, Şişe, Çimen, Üzgün | Şemsipaşa, Kırk küp, Şiş köfte, Çatlak çanak, Kartal kalkar | Dal sarkar kartal kalkar, Bir berber bir berbere, Şu köşe yaz köşesi, Kırk kırık küp, Sarımsaklasak da mı saklasak`;
  DESTELER.splice(DESTELER.findIndex(d => d.yb), 0, ...EK.trim().split('\n').map(satir => {
    const [id, ad, emoji, ...s] = satir.split('|').map(x => x.trim()), [kolay, orta, zor] = s.map(x => x.split(', '));
    return { id, ad, emoji, kolay, orta, zor };
  }));
  /* Sesi henüz üretilmemiş desteler oyunda görünmez: denetle.js --bekleyen bu listeyi yeniler. */
  const BEKLEYEN = ['araba', 'okul', 'mutfak', 'banyo', 'giysi', 'aksesuar', 'oyuncak', 'cocuk', 'masa', 'dijital', 'bilim', 'vucut', 'saglik', 'duygu', 'renk', 'sanat', 'konser', 'tur', 'masal', 'efsane', 'korsan', 'kale', 'suc', 'plaj', 'kamp', 'tatil', 'ulke', 'gezi', 'dogumgunu', 'bayram', 'mizah', 'deyim', 'tekerleme'];
  const HEPSI = DESTELER.slice();
  DESTELER.splice(0, DESTELER.length, ...DESTELER.filter(d => !BEKLEYEN.includes(d.id)));
  const TR = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
  /** Karşılaştırma ve dosya adı için sade hali: "Aşk-ı Memnu" -> "askimemnu" */
  const sade = s => s.toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, c => TR[c]).replace(/[^a-z0-9]/g, '');
  const TersSes = { DESTELER, HEPSI, SEVIYELER: ['kolay', 'orta', 'zor'], sade, dosya: s => 'games/ters-ses/ses/' + sade(s) + '.mp3' };
  if (typeof module !== 'undefined' && module.exports) module.exports = TersSes; else root.TersSes = TersSes;
})(typeof window !== 'undefined' ? window : globalThis);

/*
 * İngilizce Çengel Bulmaca — bölüm verisi.
 * Her kelime: [CEVAP (İngilizce, yalnız A–Z), Türkçe ipucu, İngilizce ipucu].
 * Kelimelerin ızgaradaki yerleri tools/cengel-build.js ile üretilip games/cengel/layouts.js dosyasına yazılır.
 * Kelime ekledikten ya da değiştirdikten sonra:
 *   node tools/cengel-build.js     (yerleşimi yeniden üretir)
 *   node tools/check-cengel.js     (ızgaraları ve ipuçlarını denetler)
 */
(function (root) {
  'use strict';

  const DIFFS = [
    { id: 'yilbasi', name: '🎄 Yılbaşı', yb: true, info: 'Yılbaşı özel: kış, parti ve süs kelimeleri. Hepsi baştan açık.' },
    { id: 'kolay', name: 'Kolay', info: 'Kısa ve günlük kelimeler: hayvanlar, renkler, yiyecekler...' },
    { id: 'orta', name: 'Orta', info: 'Biraz daha uzun kelimeler: okul, hava durumu, meslekler...' },
    { id: 'zor', name: 'Zor', info: 'Uzun kelimeler, fiiller ve sıfatlar. Harfleri kesişmelerden yakala.' },
  ];

  const LEVELS = [
    // ---------------------------------------------------------------- eğitim
    {
      id: 'egitim', diff: 'egitim', title: 'Nasıl oynanır?', emoji: '🎓', tut: true, target: 99 * 60,
      words: [
        ['CAT', 'Kedi 🐱', 'A small pet that says "meow"'],
        ['CAR', 'Araba 🚗', 'It has four wheels and you drive it'],
        ['RAT', 'Sıçan 🐀', 'An animal like a big mouse'],
        ['TEA', 'Çay 🍵', 'A hot drink; we drink it in small glasses'],
      ],
    },

    // ---------------------------------------------------------------- yılbaşı
    {
      id: 'yb-kis', diff: 'yilbasi', title: 'Kış Günü', emoji: '⛄', target: 7 * 60,
      words: [
        ['SNOWMAN', 'Kardan adam ⛄', 'A man made of snow with a carrot nose'],
        ['GLOVES', 'Eldiven 🧤', 'You wear them on your hands when it is cold'],
        ['SCARF', 'Atkı 🧣', 'A long piece of cloth you wear around your neck'],
        ['ICE', 'Buz 🧊', 'Frozen water'],
        ['SLED', 'Kızak 🛷', 'You sit on it and slide down a snowy hill'],
        ['WINTER', 'Kış ❄️', 'The coldest season of the year'],
        ['BOOTS', 'Bot, çizme 🥾', 'Strong shoes that cover your ankles'],
        ['COAT', 'Mont, palto 🧥', 'A warm jacket you wear outside'],
        ['COCOA', 'Kakao ☕', 'A hot chocolate drink'],
      ],
    },
    {
      id: 'yb-parti', diff: 'yilbasi', title: 'Yeni Yıl Partisi', emoji: '🎆', target: 8 * 60,
      words: [
        ['PARTY', 'Parti 🎉', 'Friends meet to eat, dance and have fun'],
        ['GIFT', 'Hediye 🎁', 'Something you give to someone; a present'],
        ['CANDLE', 'Mum 🕯️', 'It gives light when you burn it'],
        ['MIDNIGHT', 'Gece yarısı 🕛', 'Twelve o\'clock at night'],
        ['FIREWORKS', 'Havai fişek 🎆', 'Colourful explosions in the night sky'],
        ['CALENDAR', 'Takvim 📅', 'It shows all the days and months of the year'],
        ['WISH', 'Dilek 🌠', 'Something you hope will happen'],
        ['DANCE', 'Dans etmek 💃', 'To move your body to music'],
        ['CLOCK', 'Saat (duvar saati) 🕰️', 'It shows the time on the wall'],
        ['CELEBRATE', 'Kutlamak 🥳', 'To do something fun on a special day'],
      ],
    },
    {
      id: 'yb-sus', diff: 'yilbasi', title: 'Çam Ağacı Süsleri', emoji: '🎄', target: 9 * 60,
      words: [
        ['STAR', 'Yıldız ⭐', 'It shines in the night sky; we put one on top of the tree'],
        ['BELL', 'Çan 🔔', 'It rings: ding-dong!'],
        ['PINE', 'Çam 🌲', 'A tree with needles that stays green in winter'],
        ['RIBBON', 'Kurdele 🎀', 'A thin, pretty band you tie on a gift'],
        ['ORNAMENT', 'Süs 🪅', 'A pretty thing you hang on a tree'],
        ['LIGHTS', 'Işıklar 💡', 'Small lamps that blink on the tree'],
        ['ANGEL', 'Melek 👼', 'A figure with wings and a halo'],
        ['REINDEER', 'Ren geyiği 🦌', 'An animal with big antlers that lives in cold places'],
        ['COOKIE', 'Kurabiye 🍪', 'A small, sweet baked snack'],
        ['GLITTER', 'Sim 💫', 'Tiny shiny pieces that sparkle'],
      ],
    },

    // ---------------------------------------------------------------- kolay
    {
      id: 'k-hayvan', diff: 'kolay', title: 'Hayvanlar', emoji: '🐾', target: 4 * 60,
      words: [
        ['CAT', 'Kedi 🐱', 'A small pet that says "meow"'],
        ['DOG', 'Köpek 🐶', 'A pet that barks: "woof!"'],
        ['SHEEP', 'Koyun 🐑', 'A farm animal with soft wool'],
        ['FISH', 'Balık 🐟', 'It lives and swims in water'],
        ['BIRD', 'Kuş 🐦', 'An animal with wings and feathers'],
        ['DUCK', 'Ördek 🦆', 'A water bird that says "quack"'],
        ['HORSE', 'At 🐴', 'A big animal you can ride'],
        ['RABBIT', 'Tavşan 🐰', 'It has long ears and loves carrots'],
      ],
    },
    {
      id: 'k-renk', diff: 'kolay', title: 'Renkler', emoji: '🎨', target: 4 * 60,
      words: [
        ['RED', 'Kırmızı 🟥', 'The colour of strawberries'],
        ['BLUE', 'Mavi 🟦', 'The colour of the sky on a sunny day'],
        ['GREEN', 'Yeşil 🟩', 'The colour of grass'],
        ['BLACK', 'Siyah ⬛', 'The colour of the night'],
        ['WHITE', 'Beyaz ⬜', 'The colour of snow'],
        ['PINK', 'Pembe 🩷', 'A light red colour'],
        ['BROWN', 'Kahverengi 🟫', 'The colour of chocolate'],
        ['ORANGE', 'Turuncu 🟧', 'A colour and also a fruit'],
      ],
    },
    {
      id: 'k-yemek', diff: 'kolay', title: 'Yiyecekler', emoji: '🍎', target: 5 * 60,
      words: [
        ['APPLE', 'Elma 🍎', 'A round red or green fruit'],
        ['BREAD', 'Ekmek 🍞', 'You buy it from a bakery and make sandwiches with it'],
        ['EGG', 'Yumurta 🥚', 'A hen lays it'],
        ['MILK', 'Süt 🥛', 'A white drink from cows'],
        ['CAKE', 'Pasta, kek 🎂', 'A sweet food for birthdays'],
        ['RICE', 'Pirinç 🍚', 'Small white grains; we make pilaf with it'],
        ['SOUP', 'Çorba 🍲', 'A hot liquid food you eat with a spoon'],
        ['CHEESE', 'Peynir 🧀', 'A food made from milk; mice love it'],
      ],
    },
    {
      id: 'k-ev', diff: 'kolay', title: 'Evimiz', emoji: '🏠', target: 5 * 60,
      words: [
        ['DOOR', 'Kapı 🚪', 'You open it to go into a room'],
        ['BED', 'Yatak 🛏️', 'You sleep in it'],
        ['TABLE', 'Masa', 'You put plates on it when you eat'],
        ['CHAIR', 'Sandalye 🪑', 'You sit on it'],
        ['LAMP', 'Lamba 💡', 'It gives light in a room'],
        ['SOFA', 'Kanepe 🛋️', 'A long soft seat for two or three people'],
        ['WINDOW', 'Pencere 🪟', 'You look outside through it'],
        ['KEY', 'Anahtar 🔑', 'You use it to open a lock'],
        ['CARPET', 'Halı', 'A soft cover for the floor'],
      ],
    },
    {
      id: 'k-vucut', diff: 'kolay', title: 'Vücudumuz', emoji: '🖐️', target: 5 * 60,
      words: [
        ['HAND', 'El ✋', 'It has five fingers'],
        ['HEAD', 'Baş, kafa', 'The top part of your body; your hair grows on it'],
        ['EYE', 'Göz 👁️', 'You see with it'],
        ['NOSE', 'Burun 👃', 'You smell with it'],
        ['EAR', 'Kulak 👂', 'You hear with it'],
        ['ARM', 'Kol 💪', 'It is between your shoulder and your hand'],
        ['LEG', 'Bacak 🦵', 'You walk with two of them'],
        ['MOUTH', 'Ağız 👄', 'You eat and talk with it'],
        ['FOOT', 'Ayak 🦶', 'You wear a shoe on it'],
      ],
    },
    {
      id: 'k-sayi', diff: 'kolay', title: 'Sayılar', emoji: '🔢', target: 5 * 60,
      words: [
        ['ONE', 'Bir (1)', 'The first number'],
        ['TWO', 'İki (2)', 'One plus one'],
        ['THREE', 'Üç (3)', 'A triangle has this many sides'],
        ['FOUR', 'Dört (4)', 'A cat has this many legs'],
        ['FIVE', 'Beş (5)', 'The number of fingers on one hand'],
        ['SIX', 'Altı (6)', 'Three plus three'],
        ['SEVEN', 'Yedi (7)', 'The number of days in a week'],
        ['TEN', 'On (10)', 'Five plus five'],
      ],
    },

    // ---------------------------------------------------------------- orta
    {
      id: 'o-okul', diff: 'orta', title: 'Okul', emoji: '🏫', target: 7 * 60,
      words: [
        ['SCHOOL', 'Okul 🏫', 'Children go there to learn'],
        ['PENCIL', 'Kurşun kalem ✏️', 'You write with it and can rub it out'],
        ['BOOK', 'Kitap 📖', 'It has many pages to read'],
        ['TEACHER', 'Öğretmen 👩‍🏫', 'The person who teaches a class'],
        ['LESSON', 'Ders', 'A time when you learn a subject'],
        ['ERASER', 'Silgi', 'You use it to remove pencil marks'],
        ['CLASS', 'Sınıf', 'A group of students who learn together'],
        ['HOMEWORK', 'Ödev 📝', 'School work you do at home'],
        ['RULER', 'Cetvel 📏', 'You draw straight lines with it'],
        ['NOTEBOOK', 'Defter 📓', 'You write your notes in it'],
      ],
    },
    {
      id: 'o-hava', diff: 'orta', title: 'Hava Durumu', emoji: '🌦️', target: 7 * 60,
      words: [
        ['RAIN', 'Yağmur 🌧️', 'Water that falls from clouds'],
        ['SNOW', 'Kar 🌨️', 'Soft, white and cold; it falls in winter'],
        ['CLOUD', 'Bulut ☁️', 'A white or grey shape in the sky'],
        ['WIND', 'Rüzgâr 🌬️', 'Moving air'],
        ['STORM', 'Fırtına ⛈️', 'Very bad weather with strong wind and rain'],
        ['SUNNY', 'Güneşli 🌞', 'Bright weather with no clouds'],
        ['COLD', 'Soğuk 🥶', 'The opposite of hot'],
        ['HOT', 'Sıcak 🥵', 'The opposite of cold'],
        ['RAINBOW', 'Gökkuşağı 🌈', 'Seven colours in the sky after rain'],
        ['FOG', 'Sis 🌫️', 'A thick cloud near the ground; it is hard to see'],
      ],
    },
    {
      id: 'o-meslek', diff: 'orta', title: 'Meslekler', emoji: '👩‍⚕️', target: 7 * 60,
      words: [
        ['DOCTOR', 'Doktor 🩺', 'This person helps you when you are ill'],
        ['NURSE', 'Hemşire', 'This person works in a hospital and helps doctors'],
        ['PILOT', 'Pilot ✈️', 'This person flies a plane'],
        ['FARMER', 'Çiftçi 🧑‍🌾', 'This person grows food and keeps animals'],
        ['COOK', 'Aşçı 🧑‍🍳', 'This person makes food in a kitchen'],
        ['DRIVER', 'Şoför 🚕', 'This person drives a bus or a taxi'],
        ['DENTIST', 'Diş hekimi 🦷', 'This person looks after your teeth'],
        ['SINGER', 'Şarkıcı 🎤', 'This person sings songs'],
        ['BAKER', 'Fırıncı 🥖', 'This person makes bread'],
        ['POLICE', 'Polis 👮', 'They keep people safe and catch thieves'],
      ],
    },
    {
      id: 'o-sehir', diff: 'orta', title: 'Şehir ve Ulaşım', emoji: '🚆', target: 8 * 60,
      words: [
        ['TRAIN', 'Tren 🚆', 'It moves on rails'],
        ['PLANE', 'Uçak ✈️', 'It flies in the sky and carries people'],
        ['SHIP', 'Gemi 🚢', 'A very big boat'],
        ['BRIDGE', 'Köprü 🌉', 'You walk or drive over a river on it'],
        ['STREET', 'Sokak', 'A road in a town with houses on it'],
        ['BUS', 'Otobüs 🚌', 'A big vehicle that carries many people in a city'],
        ['TICKET', 'Bilet 🎫', 'You need it to get on a train or to see a film'],
        ['AIRPORT', 'Havalimanı 🛫', 'Planes take off and land here'],
        ['BICYCLE', 'Bisiklet 🚲', 'It has two wheels and pedals'],
        ['STATION', 'İstasyon', 'You wait for a train here'],
      ],
    },
    {
      id: 'o-duygu', diff: 'orta', title: 'Duygular', emoji: '😊', target: 8 * 60,
      words: [
        ['HAPPY', 'Mutlu 😊', 'How you feel when you smile'],
        ['SAD', 'Üzgün 😢', 'How you feel when you cry'],
        ['ANGRY', 'Kızgın 😠', 'How you feel when someone breaks your toy'],
        ['TIRED', 'Yorgun 😴', 'How you feel when you need to sleep'],
        ['HUNGRY', 'Aç 🍽️', 'How you feel when you want to eat'],
        ['AFRAID', 'Korkmuş 😨', 'How you feel in the dark or near a big dog'],
        ['BORED', 'Sıkılmış 🥱', 'How you feel when there is nothing to do'],
        ['PROUD', 'Gururlu', 'How you feel when you do something well'],
        ['CALM', 'Sakin 😌', 'Quiet and relaxed; not worried'],
        ['SURPRISED', 'Şaşırmış 😮', 'How you feel when something happens that you did not expect'],
      ],
    },
    {
      id: 'o-doga', diff: 'orta', title: 'Doğa', emoji: '🏞️', target: 8 * 60,
      words: [
        ['RIVER', 'Nehir', 'Water that flows to the sea'],
        ['MOUNTAIN', 'Dağ ⛰️', 'A very high hill'],
        ['FOREST', 'Orman 🌳', 'A place with lots of trees'],
        ['LAKE', 'Göl', 'A big area of water with land all around it'],
        ['FLOWER', 'Çiçek 🌸', 'The pretty, colourful part of a plant'],
        ['TREE', 'Ağaç 🌳', 'A tall plant with a trunk and leaves'],
        ['SEA', 'Deniz 🌊', 'Salty water; you swim in it in summer'],
        ['ISLAND', 'Ada 🏝️', 'Land with water all around it'],
        ['DESERT', 'Çöl 🏜️', 'A hot, dry place with a lot of sand'],
        ['STONE', 'Taş 🪨', 'A small piece of rock'],
      ],
    },

    // ---------------------------------------------------------------- zor
    {
      id: 'z-fiil', diff: 'zor', title: 'Fiiller', emoji: '🏃', target: 10 * 60,
      words: [
        ['REMEMBER', 'Hatırlamak', 'To keep something in your mind; not to forget'],
        ['FORGET', 'Unutmak', 'Not to remember'],
        ['BELIEVE', 'İnanmak', 'To think that something is true'],
        ['CHOOSE', 'Seçmek', 'To pick one thing from many'],
        ['BORROW', 'Ödünç almak', 'To take something and give it back later'],
        ['EXPLAIN', 'Açıklamak', 'To make something clear and easy to understand'],
        ['IMPROVE', 'Geliştirmek, iyileştirmek', 'To make something better'],
        ['WHISPER', 'Fısıldamak 🤫', 'To speak very quietly'],
        ['ARRIVE', 'Varmak, ulaşmak', 'To get to a place'],
        ['DISAPPEAR', 'Gözden kaybolmak', 'To go away so that no one can see you'],
        ['AGREE', 'Aynı fikirde olmak', 'To have the same idea as someone'],
      ],
    },
    {
      id: 'z-sifat', diff: 'zor', title: 'Sıfatlar', emoji: '✨', target: 10 * 60,
      words: [
        ['BRAVE', 'Cesur 🦸', 'Not afraid of danger'],
        ['HONEST', 'Dürüst', 'Always telling the truth'],
        ['CAREFUL', 'Dikkatli', 'Thinking about what you do so you do not make mistakes'],
        ['NARROW', 'Dar', 'Not wide'],
        ['ANCIENT', 'Antik, çok eski 🏛️', 'From a very long time ago'],
        ['EMPTY', 'Boş', 'With nothing inside'],
        ['HEAVY', 'Ağır 🏋️', 'Difficult to lift'],
        ['POLITE', 'Kibar', 'Saying "please" and "thank you"'],
        ['CURIOUS', 'Meraklı 🧐', 'Wanting to know or learn about things'],
        ['DANGEROUS', 'Tehlikeli ⚠️', 'Something that can hurt you'],
        ['QUIET', 'Sessiz 🤫', 'Making very little noise'],
        ['FAMOUS', 'Ünlü 🌟', 'Known by many people'],
      ],
    },
    {
      id: 'z-uzay', diff: 'zor', title: 'Bilim ve Uzay', emoji: '🚀', target: 11 * 60,
      words: [
        ['PLANET', 'Gezegen 🪐', 'Earth and Mars are each one of these'],
        ['ROCKET', 'Roket 🚀', 'It flies into space'],
        ['GRAVITY', 'Yerçekimi', 'The force that pulls things down to the ground'],
        ['OXYGEN', 'Oksijen', 'The gas in the air that we need to breathe'],
        ['MAGNET', 'Mıknatıs 🧲', 'It pulls iron objects towards it'],
        ['ENERGY', 'Enerji ⚡', 'The power that makes things move or work'],
        ['MOON', 'Ay 🌙', 'It goes around the Earth and shines at night'],
        ['STAR', 'Yıldız ⭐', 'The Sun is one of these'],
        ['GALAXY', 'Galaksi 🌌', 'A huge group of millions of stars'],
        ['EXPERIMENT', 'Deney 🧪', 'A test scientists do to learn something'],
        ['TELESCOPE', 'Teleskop 🔭', 'You use it to look at faraway stars'],
        ['ASTRONAUT', 'Astronot 👩‍🚀', 'A person who travels into space'],
      ],
    },
    {
      id: 'z-saglik', diff: 'zor', title: 'Sağlık', emoji: '🩺', target: 11 * 60,
      words: [
        ['MEDICINE', 'İlaç 💊', 'You take it when you are ill to feel better'],
        ['HOSPITAL', 'Hastane 🏥', 'Doctors and nurses work in this building'],
        ['FEVER', 'Ateş (hastalıkta) 🤒', 'When your body is too hot because you are ill'],
        ['COUGH', 'Öksürük', 'A loud noise from your throat when you have a cold'],
        ['HEART', 'Kalp ❤️', 'It pumps blood around your body'],
        ['STOMACH', 'Mide', 'Food goes here after you eat it'],
        ['BONE', 'Kemik 🦴', 'A hard, white part inside your body'],
        ['BLOOD', 'Kan 🩸', 'The red liquid inside your body'],
        ['HEALTHY', 'Sağlıklı 🥗', 'Not ill; strong and well'],
        ['SNEEZE', 'Hapşırmak 🤧', 'To push air out of your nose suddenly: "achoo!"'],
        ['KNEE', 'Diz', 'The middle part of your leg that bends'],
        ['THROAT', 'Boğaz', 'The inside of your neck; it hurts when you are ill'],
      ],
    },
    {
      id: 'z-seyahat', diff: 'zor', title: 'Seyahat', emoji: '🧳', target: 12 * 60,
      words: [
        ['PASSPORT', 'Pasaport 🛂', 'You need it to travel to another country'],
        ['LUGGAGE', 'Bagaj, bavullar 🧳', 'The bags you take on a trip'],
        ['JOURNEY', 'Yolculuk', 'A long trip from one place to another'],
        ['ABROAD', 'Yurt dışında', 'In or to another country'],
        ['MAP', 'Harita 🗺️', 'A drawing that shows roads, cities and countries'],
        ['HOTEL', 'Otel 🏨', 'You pay to sleep there on holiday'],
        ['LANGUAGE', 'Dil (lisan) 🗣️', 'English and Turkish are each one of these'],
        ['SOUVENIR', 'Hediyelik eşya', 'Something you buy on holiday to remember the place'],
        ['BORDER', 'Sınır', 'The line between two countries'],
        ['TOURIST', 'Turist 📸', 'A person who visits a place on holiday'],
        ['DELAY', 'Gecikme, rötar', 'When something happens later than planned'],
        ['GUIDE', 'Rehber', 'A person who shows tourists around a place'],
      ],
    },
  ];

  root.CengelData = { DIFFS, LEVELS };
})(typeof window !== 'undefined' ? window : globalThis);

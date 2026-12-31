/*
 * İngilizce Çengel Bulmaca — 50 bölümlük ek paket. levels.js'ten sonra yüklenir.
 * Bölüm: "# id|zorluk|başlık|emoji|dakika" satırı, altında "CEVAP|Türkçe ipucu|İngilizce ipucu" satırları.
 * Kelime değişince: node tools/cengel-build.js, sonra node tools/check-cengel.js
 */
(function (root) {
  'use strict';
  const METIN = `
# k-ciftlik|kolay|Çiftlikte|🐄|6
COW|İnek 🐄|It gives us milk
HORSE|At 🐴|You can ride this big animal
SHEEP|Koyun 🐑|We get wool from it
GOAT|Keçi 🐐|It has horns and a little beard
DUCK|Ördek 🦆|A bird that swims and says "quack"
HEN|Tavuk 🐔|It lays eggs
FARMER|Çiftçi 👨‍🌾|He grows food and looks after animals
TRACTOR|Traktör 🚜|A strong machine that pulls things in the field
BARN|Ahır, ambar|A big building for animals and hay
# k-meyve|kolay|Meyveler|🍓|6
APPLE|Elma 🍎|A red or green fruit
BANANA|Muz 🍌|A long yellow fruit
ORANGE|Portakal 🍊|A fruit and also a colour
GRAPE|Üzüm 🍇|A small round fruit that grows in bunches
LEMON|Limon 🍋|A yellow and very sour fruit
CHERRY|Kiraz 🍒|A small red fruit with a stone inside
PEACH|Şeftali 🍑|A soft fruit with a fuzzy skin
MELON|Kavun 🍈|A big, sweet summer fruit
PEAR|Armut 🍐|A green fruit that is wide at the bottom
# k-sebze|kolay|Sebzeler|🥕|6
CARROT|Havuç 🥕|An orange vegetable that rabbits love
POTATO|Patates 🥔|We make chips from it
TOMATO|Domates 🍅|Red and round, good in salads
ONION|Soğan 🧅|It makes you cry when you cut it
PEPPER|Biber 🌶️|It can be red, green or very hot
CORN|Mısır 🌽|Yellow seeds that become popcorn
GARLIC|Sarımsak 🧄|Vampires hate it
PEA|Bezelye 🫛|A very small, round and green vegetable
SPINACH|Ispanak 🥬|Popeye eats this green leaf
# k-oyuncak|kolay|Oyuncaklar|🧸|6
DOLL|Oyuncak bebek 🪆|A toy that looks like a person
BALL|Top ⚽|You kick it or throw it
KITE|Uçurtma 🪁|It flies in the wind on a string
TEDDY|Oyuncak ayı 🧸|A soft toy bear
PUZZLE|Yapboz 🧩|You put its pieces together
ROBOT|Robot 🤖|A toy machine that can walk and talk
BLOCKS|Küpler, bloklar 🧱|You build a tower with them
SWING|Salıncak|You sit on it and go back and forth
YOYO|Yoyo 🪀|It goes up and down on a string
# k-banyo|kolay|Banyoda|🛁|6
SOAP|Sabun 🧼|You wash your hands with it
TOWEL|Havlu|You dry yourself with it
SHOWER|Duş 🚿|You stand under it to get clean
MIRROR|Ayna 🪞|You see your face in it
BRUSH|Fırça 🪥|You use it for your teeth or hair
COMB|Tarak|A flat thing with thin teeth for your hair
SHAMPOO|Şampuan 🧴|You wash your hair with it
SINK|Lavabo 🚰|You wash your hands over it
BATH|Banyo, küvet 🛁|You lie in warm water here
# k-gunler|kolay|Günler|📅|6
MONDAY|Pazartesi|The first day of the school week
TUESDAY|Salı|The day after Monday
WEDNESDAY|Çarşamba|The middle of the week
FRIDAY|Cuma|The last school day of the week
SATURDAY|Cumartesi|The first day of the weekend
SUNDAY|Pazar|The day before Monday
TODAY|Bugün|This day
WEEK|Hafta|Seven days
MONTH|Ay (takvimde)|About thirty days
# k-sahil|kolay|Sahilde|🏖️|6
SEA|Deniz 🌊|Blue, salty water
SAND|Kum|You build castles with it on the beach
SHELL|Deniz kabuğu 🐚|You find it on the beach; a sea animal lived in it
WAVE|Dalga 🌊|Water that goes up and down
SWIM|Yüzmek 🏊|To move in the water
CRAB|Yengeç 🦀|It walks sideways
BOAT|Tekne 🚤|It carries people on water
SUN|Güneş ☀️|It is hot and bright in the sky
BUCKET|Kova 🪣|You carry sand or water in it
# k-kahvalti|kolay|Kahvaltı|🍳|6
BREAD|Ekmek 🍞|You make toast from it
BUTTER|Tereyağı 🧈|Yellow and soft; you spread it
HONEY|Bal 🍯|Bees make it
CHEESE|Peynir 🧀|Mice love it
MILK|Süt 🥛|A white drink
OLIVE|Zeytin 🫒|A small green or black fruit; it gives oil
JAM|Reçel|Sweet fruit in a jar
EGG|Yumurta 🥚|It comes from a hen
JUICE|Meyve suyu 🧃|A drink made from fruit
# k-bocek|kolay|Böcekler|🐞|6
BEE|Arı 🐝|It makes honey
ANT|Karınca 🐜|A tiny insect that works very hard
SPIDER|Örümcek 🕷️|It has eight legs and makes a web
FLY|Sinek 🪰|An annoying insect with two wings
BUTTERFLY|Kelebek 🦋|A caterpillar becomes this
LADYBIRD|Uğur böceği 🐞|A red insect with black spots
SNAIL|Salyangoz 🐌|It is slow and carries its house
WORM|Solucan 🪱|Long and soft; it lives under the ground
MOTH|Güve|It flies around the lamp at night
# k-sekil|kolay|Şekiller|🔺|6
CIRCLE|Daire ⚪|A perfectly round shape
SQUARE|Kare 🟥|It has four equal sides
TRIANGLE|Üçgen 🔺|It has three sides
STAR|Yıldız ⭐|It shines in the night sky
HEART|Kalp ❤️|The shape of love
LINE|Çizgi|You draw it with a ruler
OVAL|Oval 🥚|The shape of an egg
CUBE|Küp 🧊|A box with six equal faces
CROSS|Çarpı, haç ❌|Two lines that meet in the middle
# k-park|kolay|Parkta|🌳|6
TREE|Ağaç 🌳|It has leaves and branches
FLOWER|Çiçek 🌸|It is colourful and smells nice
GRASS|Çimen|It is green and covers the ground
BENCH|Bank|A long seat in the park
SLIDE|Kaydırak 🛝|Children climb up and go down on it
POND|Gölet|A small lake where ducks swim
BIRD|Kuş 🐦|It has wings and sings
PICNIC|Piknik 🧺|A meal outside on the grass
LEAF|Yaprak 🍃|It falls from a tree in autumn
# k-evcil|kolay|Evcil Hayvanlar|🐶|6
DOG|Köpek 🐶|It says "woof"
RABBIT|Tavşan 🐰|It has long ears and hops
PARROT|Papağan 🦜|A colourful bird that can talk
FISH|Balık 🐟|It lives in water
HAMSTER|Hamster 🐹|A small pet that runs in a wheel
TURTLE|Kaplumbağa 🐢|It has a hard shell and walks slowly
KITTEN|Yavru kedi 🐱|A baby cat
PUPPY|Yavru köpek|A baby dog
CAGE|Kafes|A bird lives in it at home
# k-masal|kolay|Masal Diyarı|🏰|6
KING|Kral 🤴|A man who wears a crown
QUEEN|Kraliçe 👸|The wife of the king
CASTLE|Kale, şato 🏰|A big stone building with towers
DRAGON|Ejderha 🐉|It has wings and breathes fire
WITCH|Cadı 🧙‍♀️|She flies on a broom
FAIRY|Peri 🧚|A tiny magic girl with wings
GIANT|Dev|A very, very big man
CROWN|Taç 👑|It is gold and sits on a head
MAGIC|Sihir, büyü ✨|Tricks and spells
# k-tatli|kolay|Tatlılar|🍰|6
CAKE|Pasta 🎂|You eat it on your birthday
COOKIE|Kurabiye 🍪|A small, round and sweet biscuit
CANDY|Şeker 🍬|Sweet and bad for your teeth
CHOCOLATE|Çikolata 🍫|It is brown, sweet and made from cocoa
SUGAR|Toz şeker|White and sweet; you put it in tea
PIE|Turta 🥧|Fruit baked inside pastry
CREAM|Krema|It is white and thick, on top of cakes
DONUT|Donut 🍩|A ring-shaped sweet
WAFFLE|Waffle 🧇|It has little squares; you eat it with syrup
# k-oda|kolay|Odamda|🛏️|6
BED|Yatak 🛏️|You sleep in it
PILLOW|Yastık|You put your head on it
BLANKET|Battaniye|It keeps you warm at night
LAMP|Lamba 💡|It gives light
DESK|Çalışma masası|You study at it
CLOCK|Saat (duvar) 🕰️|It shows the time
CARPET|Halı|It covers the floor
WINDOW|Pencere 🪟|You look outside through it
POSTER|Poster|A big picture on the wall
# k-eylem|kolay|Kolay Fiiller|🏃|7
RUN|Koşmak 🏃|To go faster than walking
JUMP|Zıplamak|To push yourself into the air
SLEEP|Uyumak 😴|To close your eyes at night and rest
READ|Okumak 📖|You do this with a book
WRITE|Yazmak ✍️|You do this with a pen
SING|Şarkı söylemek 🎤|To make music with your voice
DANCE|Dans etmek 💃|To move to music
DRINK|İçmek 🥤|You do this with water
OPEN|Açmak|The opposite of close
LAUGH|Gülmek 😂|You do this when something is funny
# k-karsit|kolay|Karşıtlar|↔️|7
BIG|Büyük 🐘|The opposite of small
HOT|Sıcak 🔥|The opposite of cold
FAST|Hızlı 🏎️|The opposite of slow
NEW|Yeni|The opposite of old
HAPPY|Mutlu 😊|The opposite of sad
FULL|Dolu|The opposite of empty
CLEAN|Temiz|The opposite of dirty
LIGHT|Hafif; ışık|The opposite of heavy
LONG|Uzun|The opposite of short
EARLY|Erken|The opposite of late
# o-restoran|orta|Restoranda|🍽️|9
MENU|Menü|A list of the food you can order
WAITER|Garson 🤵|He brings your food
SOUP|Çorba 🍲|You eat this hot liquid with a spoon
SALAD|Salata 🥗|Cold vegetables in a bowl
DESSERT|Tatlı 🍮|The sweet part at the end of a meal
BILL|Hesap 🧾|The paper that shows what you must pay
TABLE|Masa|You sit around it to eat
NAPKIN|Peçete|You clean your mouth with it
ORDER|Sipariş vermek|To ask for food in a restaurant
TIP|Bahşiş|Extra money for good service
DELICIOUS|Çok lezzetli 😋|Very, very tasty
# o-muzik|orta|Müzik|🎸|9
GUITAR|Gitar 🎸|It has six strings
PIANO|Piyano 🎹|It has black and white keys
DRUM|Davul 🥁|You hit it with sticks
VIOLIN|Keman 🎻|You play it under your chin with a bow
SONG|Şarkı 🎵|Music with words
SINGER|Şarkıcı 🎤|This person performs with their voice
CONCERT|Konser|A live show by a band
FLUTE|Flüt|You blow into this thin instrument
TRUMPET|Trompet 🎺|A loud, shiny brass instrument
DANCER|Dansçı 💃|This person moves to the music
ORCHESTRA|Orkestra|A large group of musicians
# o-alisveris|orta|Alışveriş|🛍️|9
MARKET|Pazar, market 🛒|A place to buy fresh fruit and vegetables
MONEY|Para 💵|Coins and notes
CHEAP|Ucuz|The opposite of expensive
EXPENSIVE|Pahalı 💎|It costs a lot
PRICE|Fiyat 🏷️|How much something costs
BASKET|Sepet 🧺|You carry your shopping in it
WALLET|Cüzdan 👛|You keep your cards and cash in it
CASHIER|Kasiyer|The person who takes your payment
RECEIPT|Fiş 🧾|The paper you get after you pay
SALE|İndirim|A time when shops lower their prices
QUEUE|Kuyruk, sıra|A line of waiting people
# o-orman|orta|Orman Hayvanları|🦊|9
BEAR|Ayı 🐻|It sleeps all winter
WOLF|Kurt 🐺|It howls at the moon
FOX|Tilki 🦊|A clever orange animal
DEER|Geyik 🦌|The male has big antlers
SQUIRREL|Sincap 🐿️|It hides nuts for winter
HEDGEHOG|Kirpi 🦔|It has spines and rolls into a ball
OWL|Baykuş 🦉|A bird that is awake at night
SNAKE|Yılan 🐍|A long animal with no legs
FROG|Kurbağa 🐸|It is green and jumps near ponds
BEAVER|Kunduz 🦫|It builds dams with wood
EAGLE|Kartal 🦅|A large bird that hunts from the sky
# o-safari|orta|Safari|🦁|9
LION|Aslan 🦁|The king of the jungle
TIGER|Kaplan 🐅|A big orange cat with black stripes
ELEPHANT|Fil 🐘|It has a trunk and big ears
GIRAFFE|Zürafa 🦒|It has a very long neck
ZEBRA|Zebra 🦓|It looks like a horse in striped pyjamas
MONKEY|Maymun 🐒|It climbs trees and loves bananas
CROCODILE|Timsah 🐊|A river animal with a huge mouth
CAMEL|Deve 🐪|It lives in the desert and has a hump
HIPPO|Su aygırı 🦛|A very heavy animal that loves mud and rivers
DESERT|Çöl 🏜️|A very dry place full of sand
OSTRICH|Deve kuşu|The biggest bird; it cannot fly
# o-hobi|orta|Hobiler|🎨|9
PAINTING|Resim yapma 🎨|Making pictures with a brush and colours
FISHING|Balık tutma 🎣|Waiting by the water with a rod
COOKING|Yemek yapma 🍳|Making meals in the kitchen
CAMPING|Kamp yapma 🏕️|Sleeping in a tent
CHESS|Satranç ♟️|A board game with a king and pawns
KNITTING|Örgü örme 🧶|Making a scarf with wool and needles
CYCLING|Bisiklete binme 🚴|Riding a bike
PHOTO|Fotoğraf 📷|You take it with a camera
GARDEN|Bahçe 🌷|You grow flowers and plants there
COLLECT|Biriktirmek|To gather things like stamps or coins
# o-ulke|orta|Ülkeler|🌍|9
TURKEY|Türkiye 🇹🇷|Its capital is Ankara
FRANCE|Fransa 🇫🇷|The Eiffel Tower is there
ITALY|İtalya 🇮🇹|The country of pizza; it looks like a boot
SPAIN|İspanya 🇪🇸|Madrid is its capital
GERMANY|Almanya 🇩🇪|Berlin is its capital
JAPAN|Japonya 🇯🇵|The country of sushi and Mount Fuji
EGYPT|Mısır (ülke) 🇪🇬|The pyramids are there
BRAZIL|Brezilya 🇧🇷|The largest country in South America
CANADA|Kanada 🇨🇦|It has a maple leaf on its flag
INDIA|Hindistan 🇮🇳|The Taj Mahal is there
GREECE|Yunanistan 🇬🇷|Athens is its capital
# o-park2|orta|Lunapark|🎡|9
TICKET|Bilet 🎟️|You buy it to get in
CLOWN|Palyaço 🤡|A funny man with a red nose
BALLOON|Balon 🎈|You fill it with air
POPCORN|Patlamış mısır 🍿|A salty snack for the cinema
WHEEL|Tekerlek; dönme dolap 🎡|A car has four of these
SCARED|Korkmuş 😱|How you feel on a high ride
PRIZE|Ödül 🏆|You win it in a game
SCREAM|Çığlık atmak|To shout loudly in fear
TRAIN|Tren 🚂|It runs on rails
CROWD|Kalabalık|Many people in one place
GHOST|Hayalet 👻|It is white and lives in a haunted house
# o-kirtasiye|orta|Kırtasiye|✏️|9
PENCIL|Kurşun kalem ✏️|You can rub out what you write with it
ERASER|Silgi|It removes your mistakes
RULER|Cetvel 📏|You measure and draw straight lines with it
SCISSORS|Makas ✂️|You cut paper with them
NOTEBOOK|Defter 📓|You write your lessons in it
PAPER|Kâğıt 📄|It is made from trees
GLUE|Yapıştırıcı|It sticks things together
CRAYON|Mum boya 🖍️|Children colour with this wax stick
STAPLER|Zımba|It joins pages with small metal pieces
FOLDER|Dosya, klasör 📁|You keep your documents in it
ENVELOPE|Zarf ✉️|You put a letter in it
# o-arac|orta|Araçlar|🚁|9
BUS|Otobüs 🚌|It carries many people in the city
PLANE|Uçak ✈️|It flies from airport to airport
SHIP|Gemi 🚢|It is very large and crosses oceans
BICYCLE|Bisiklet 🚲|It has two wheels and pedals
AMBULANCE|Ambulans 🚑|It takes sick people to hospital
ROCKET|Roket 🚀|It goes to space
TRUCK|Kamyon 🚚|It carries heavy loads on the road
FERRY|Vapur, feribot ⛴️|It takes cars and people across the Bosphorus
SCOOTER|Scooter 🛴|You stand on it and push with one foot
HELICOPTER|Helikopter 🚁|It flies with a big propeller on top
TAXI|Taksi 🚕|You pay the driver of this yellow car
# o-kutlama|orta|Kutlama|🎉|9
BIRTHDAY|Doğum günü 🎂|You get one year older on this day
PRESENT|Hediye 🎁|Something nice in a box with a ribbon
CANDLE|Mum 🕯️|You blow it out on a cake
WEDDING|Düğün 💒|Two people get married at this event
INVITE|Davet etmek 💌|To ask someone to come to your party
GUEST|Misafir|A person who visits your home
SURPRISE|Sürpriz 😲|Something you did not expect
FIREWORK|Havai fişek 🎆|It explodes in the sky with colours
BRIDE|Gelin 👰|The woman in the white dress
FRIEND|Arkadaş 👫|A person you like and trust
# o-deniz|orta|Deniz Altı|🐙|9
SHARK|Köpek balığı 🦈|A big fish with many sharp teeth
WHALE|Balina 🐋|The largest animal in the world
DOLPHIN|Yunus 🐬|A very clever sea animal that jumps and plays
OCTOPUS|Ahtapot 🐙|It has eight arms
JELLYFISH|Denizanası|It is see-through and can sting you
SEAL|Fok 🦭|It claps with its flippers
LOBSTER|Istakoz 🦞|It has two big claws and turns red when cooked
CORAL|Mercan 🪸|Colourful reefs are made of it
DIVER|Dalgıç 🤿|This person swims deep with a tank
PEARL|İnci|A white jewel found in an oyster
SHRIMP|Karides 🦐|A small pink seafood
# o-ev2|orta|Ev İşleri|🧹|9
BROOM|Süpürge 🧹|You sweep the floor with it
DUST|Toz|Grey powder on old furniture
IRON|Ütü; demir|You make shirts smooth with it
LAUNDRY|Çamaşır 🧺|Clothes that need washing
VACUUM|Elektrikli süpürge|A noisy machine that cleans carpets
DISHES|Bulaşıklar 🍽️|You wash them after dinner
SPONGE|Sünger 🧽|It is soft and full of holes; it holds water
TRASH|Çöp 🗑️|Things you throw away
TIDY|Düzenli, derli toplu|Everything is in its place
FRIDGE|Buzdolabı|It keeps food cold
OVEN|Fırın|You bake bread in it
# o-sinema|orta|Sinema|🎬|9
MOVIE|Film 🎬|You watch it on a big screen
ACTOR|Aktör 🎭|A man who plays a role
DIRECTOR|Yönetmen|The person who says "Action!"
COMEDY|Komedi 😂|It makes you laugh
HORROR|Korku filmi 🧟|It is full of monsters and fear
HERO|Kahraman 🦸|The brave person who saves the day
SCENE|Sahne|One part of a film or play
SEAT|Koltuk 💺|You sit in it
AWARD|Ödül 🏆|An Oscar is one
CARTOON|Çizgi film|Tom and Jerry is one
VILLAIN|Kötü karakter 🦹|The bad guy in the story
# o-zaman|orta|Zaman|⏰|9
YESTERDAY|Dün|The day before today
TOMORROW|Yarın|The day after today
MORNING|Sabah 🌅|You have breakfast at this time
EVENING|Akşam 🌆|The time between afternoon and night
MINUTE|Dakika|Sixty seconds
HOUR|Saat (süre) ⌛|Sixty minutes
SECOND|Saniye; ikinci|After first
CENTURY|Yüzyıl|One hundred years
YEAR|Yıl|Twelve months
ALWAYS|Her zaman|The opposite of never
MIDNIGHT|Gece yarısı 🌙|Twelve o'clock when it is dark
# o-ay|orta|Aylar ve Mevsimler|🍂|9
JANUARY|Ocak|The first month of the year
MARCH|Mart|The month after February
APRIL|Nisan|The month of jokes on the first day
JUNE|Haziran|Summer starts in this month
AUGUST|Ağustos|The hot month after July
OCTOBER|Ekim|Halloween is in this month
SPRING|İlkbahar 🌷|Flowers open in this season
SUMMER|Yaz ☀️|The hottest season
AUTUMN|Sonbahar 🍂|Leaves fall in this season
WINTER|Kış ❄️|The coldest season
SEASON|Mevsim|There are four of these in a year
# o-karakter|orta|Kişilik|🙂|9
KIND|Nazik, iyi kalpli|Always ready to help others
BRAVE|Cesur 🦸|Not afraid of danger
LAZY|Tembel 🦥|Someone who does not like to work
SHY|Utangaç 😳|Nervous when meeting new people
FUNNY|Komik 😄|Someone who makes you laugh
CLEVER|Zeki 🧠|Quick to learn and understand
POLITE|Kibar|Always says "please" and "thank you"
HONEST|Dürüst|Never tells lies
SELFISH|Bencil|Thinks only about himself
PATIENT|Sabırlı; hasta|Can wait calmly
STUBBORN|İnatçı 🐐|Never changes his mind
# z-ofis|zor|İş Hayatı|💼|11
MEETING|Toplantı|People sit together and talk about work
SALARY|Maaş 💰|The money you earn every month
MANAGER|Müdür, yönetici|The person who leads a team
INTERVIEW|Mülakat|You answer questions to get a job
COLLEAGUE|İş arkadaşı|Someone who works with you
DEADLINE|Son teslim tarihi ⏰|The last day to finish a project
EMPLOYEE|Çalışan|A person who works for a company
HIRE|İşe almak|To give someone a job
RETIRE|Emekli olmak|To stop working when you are old
CAREER|Kariyer|Your working life
OFFICE|Ofis 🏢|A room with desks and computers
# z-suc|zor|Dedektif|🕵️|11
DETECTIVE|Dedektif 🕵️|Sherlock Holmes is one
CRIME|Suç|Something that is against the law
CLUE|İpucu 🔎|It helps you solve a mystery
THIEF|Hırsız|A person who steals
WITNESS|Tanık|Someone who saw what happened
SUSPECT|Şüpheli|A person who may be guilty
EVIDENCE|Kanıt|Things that prove who did it
ARREST|Tutuklamak 🚓|What the police do to a criminal
PRISON|Hapishane|A building with cells and bars
GUILTY|Suçlu|The opposite of innocent
FINGERPRINT|Parmak izi|The mark your hand leaves on a glass
JUDGE|Yargıç 🧑‍⚖️|The person who decides in court
# z-cevre|zor|Çevre|♻️|11
RECYCLE|Geri dönüştürmek ♻️|To use old bottles and paper again
POLLUTION|Kirlilik 🏭|Dirty air and water
ENERGY|Enerji ⚡|We get it from the sun, wind or oil
CLIMATE|İklim|The usual weather of a place
FOREST|Orman 🌲|A large area full of trees
WASTE|Atık; israf etmek|To use more than you need
PLANET|Gezegen 🌍|Earth is one
PROTECT|Korumak 🛡️|To keep something safe
SOLAR|Güneşle ilgili ☀️|About the sun; a kind of panel
EXTINCT|Soyu tükenmiş 🦕|Like the dinosaurs
FLOOD|Sel|Too much water covers the streets
OCEAN|Okyanus 🌊|The Pacific is the largest one
# z-ev-tamir|zor|Tamirhane|🔧|11
HAMMER|Çekiç 🔨|You hit nails with it
SCREW|Vida 🔩|You turn it into the wood
LADDER|Merdiven (taşınır) 🪜|You climb it to reach the roof
DRILL|Matkap|A noisy tool that makes holes
REPAIR|Tamir etmek 🔧|To make a broken thing work again
BROKEN|Kırık, bozuk|It does not work any more
SAW|Testere 🪚|A tool with teeth for cutting wood
NAIL|Çivi; tırnak|A small metal pin, or a part of your finger
PAINT|Boya 🎨|You put this colour on walls
PLUMBER|Tesisatçı 🚰|This person fixes water pipes
WRENCH|İngiliz anahtarı|A tool for turning nuts and bolts
BUILD|İnşa etmek 🏗️|To make a house
# z-tarih|zor|Tarih|🏛️|11
EMPIRE|İmparatorluk|Many countries under one ruler
SOLDIER|Asker 💂|A person in an army
BATTLE|Savaş, muharebe ⚔️|A fight between two armies
TEMPLE|Tapınak 🏛️|An old religious building
PYRAMID|Piramit|An ancient tomb in Egypt
ANCIENT|Çok eski, antik|Very, very old
SWORD|Kılıç ⚔️|A knight fights with it
TREASURE|Hazine 💰|Gold hidden by pirates
MUSEUM|Müze|You see old things there
STATUE|Heykel 🗿|A person made of stone or metal
VICTORY|Zafer ✌️|What the winner gets
KNIGHT|Şövalye|A man in armour on a horse
# z-edebiyat|zor|Kitap Kurdu|📚|11
AUTHOR|Yazar ✍️|The person who writes a book
NOVEL|Roman 📖|A long story in a book
POEM|Şiir|Short lines that often rhyme
CHAPTER|Bölüm|One part of a book
LIBRARY|Kütüphane 📚|You borrow books there for free
CHARACTER|Karakter|A person in a story
COVER|Kapak; örtmek|The outside of a book
LEGEND|Efsane|An old story about heroes
DIARY|Günlük 📔|You write your secrets in it every day
SENTENCE|Cümle|It starts with a capital letter and ends with a full stop
TRANSLATE|Çevirmek|To change words into another language
PUBLISH|Yayımlamak|To print a book and sell it
# z-duygu2|zor|Derin Duygular|💭|11
PROUD|Gururlu|How you feel when you win a medal
LONELY|Yalnız|Sad because you have no company
JEALOUS|Kıskanç|You want what another person has
NERVOUS|Gergin 😬|How you feel before an exam
CONFUSED|Kafası karışmış 😕|You do not understand anything
GRATEFUL|Minnettar 🙏|You want to say thank you
CURIOUS|Meraklı 🧐|You want to know everything
ASHAMED|Utanmış|You feel bad about what you did
BORED|Sıkılmış 🥱|You have nothing to do
HOPE|Umut|The feeling that good things will happen
TRUST|Güvenmek 🤝|To believe in someone
ANXIOUS|Kaygılı|Worried about the future
# z-gazete|zor|Haberler|📰|11
HEADLINE|Manşet 📰|The big title in a newspaper
REPORTER|Muhabir 🎤|This person brings the news
ELECTION|Seçim 🗳️|People vote on this day
STRIKE|Grev|Workers stop working to protest
WEATHER|Hava durumu 🌦️|Rain, snow or sunshine
ECONOMY|Ekonomi 📈|Money and trade in a country
ACCIDENT|Kaza|Two cars hit each other
RESCUE|Kurtarmak 🚒|To save someone from danger
LAW|Yasa, kanun ⚖️|A rule that everybody must follow
PEACE|Barış 🕊️|The opposite of war
VOTE|Oy vermek|To choose a president or a party
MAYOR|Belediye başkanı|The leader of a city
# z-mutfak2|zor|Şefin Mutfağı|👨‍🍳|11
RECIPE|Yemek tarifi|It tells you how to cook something
BOIL|Kaynatmak ♨️|To heat water to one hundred degrees
FRY|Kızartmak 🍟|To cook in hot oil
INGREDIENT|Malzeme (yemek)|Flour is one in a cake
SLICE|Dilim 🍕|One thin piece of bread or pizza
SPICY|Acı, baharatlı 🌶️|It burns your tongue
FLOUR|Un|White powder for making bread
STIR|Karıştırmak 🥄|To move a spoon around in a pot
BITTER|Acı (kahve gibi)|The taste of dark coffee
FRESH|Taze 🥬|Not old or frozen
VINEGAR|Sirke|A sour liquid for salads
PEEL|Soymak; kabuk 🍌|To take the skin off a fruit
# z-cografya|zor|Coğrafya|🗺️|11
MOUNTAIN|Dağ ⛰️|Everest is one
VOLCANO|Yanardağ 🌋|Hot lava comes out of it
ISLAND|Ada 🏝️|Land with water all around it
RIVER|Nehir|Long water that flows to the sea
VALLEY|Vadi|Low land between two hills
BORDER|Sınır|The line between two countries
CAPITAL|Başkent|The most important city of a country
CONTINENT|Kıta 🌍|Asia is the largest one
EARTHQUAKE|Deprem|The ground shakes
WATERFALL|Şelale|A river that drops from a high place
CAVE|Mağara|A dark hole in a hill; bats live there
COAST|Kıyı|Where the land meets the sea
# z-doga2|zor|Zıt Sıfatlar|⚖️|11
ANGRY|Kızgın 😡|The opposite of calm
DANGEROUS|Tehlikeli ⚠️|The opposite of safe
DIFFICULT|Zor|The opposite of easy
NARROW|Dar|The opposite of wide
SHALLOW|Sığ|The opposite of deep
STRONG|Güçlü 💪|The opposite of weak
QUIET|Sessiz 🤫|The opposite of loud
WEALTHY|Varlıklı 🤑|The opposite of poor
ROUGH|Pürüzlü, sert|The opposite of smooth
MODERN|Modern|The opposite of traditional
THICK|Kalın|The opposite of thin
SHARP|Keskin 🔪|The opposite of blunt
# z-iliski|zor|İletişim|💬|11
PROMISE|Söz vermek 🤙|To say that you will surely do something
APOLOGIZE|Özür dilemek|To say you are sorry
ARGUE|Tartışmak|To talk angrily with someone
AGREE|Aynı fikirde olmak 👍|To say "yes, you are right"
WHISPER|Fısıldamak 🤫|To speak very softly
GOSSIP|Dedikodu|Talk about other people's private lives
SECRET|Sır 🤐|Something you must not tell
EXPLAIN|Açıklamak|To make something clear
IGNORE|Görmezden gelmek|To pay no attention to someone
ANSWER|Cevap|It comes after a question
FORGIVE|Affetmek|To stop being angry with someone
# z-okul2|zor|Üniversite|🎓|11
STUDENT|Öğrenci 🎓|A person who learns at a school
LECTURE|Ders (üniversite)|A professor's long talk
DEGREE|Diploma; derece|You get it when you finish university
EXAM|Sınav 📝|You study hard to pass it
SCIENCE|Bilim 🔬|Physics and biology are parts of it
RESEARCH|Araştırma 🔎|To study a subject in order to find new facts
HOMEWORK|Ödev|A teacher gives it; you do it after school
KNOWLEDGE|Bilgi 🧠|Everything that you have learned
SUBJECT|Ders, konu|Maths or history, for example
FAIL|Başarısız olmak|The opposite of pass
DORMITORY|Yurt|Students sleep in this building
# z-doktor|zor|Doktorda|🩺|11
MEDICINE|İlaç 💊|You take it when you are ill
FEVER|Ateş (hastalık) 🤒|Your body is too hot
COUGH|Öksürük 😷|A noise from a sore throat
SURGEON|Cerrah|This doctor does operations
BANDAGE|Sargı bezi 🩹|You wrap it around a wound
ALLERGY|Alerji 🤧|Flowers or cats can make you sneeze because of it
BLOOD|Kan 🩸|The red liquid in your body
INJURY|Yaralanma|A footballer cannot play because of it
HEALTHY|Sağlıklı 🥦|Fit and well
DENTIST|Diş hekimi 🦷|This doctor looks after your teeth
HEADACHE|Baş ağrısı 🤕|A pain above your eyes
VIRUS|Virüs 🦠|A tiny thing that causes the flu
# z-uzay2|zor|Yıldızlararası|🌌|11
GALAXY|Galaksi 🌌|The Milky Way is one
ASTRONAUT|Astronot 👨‍🚀|A person who works in space
GRAVITY|Yer çekimi|It pulls everything down to Earth
TELESCOPE|Teleskop 🔭|You look at the stars through it
ORBIT|Yörünge|The path of a planet around the sun
COMET|Kuyruklu yıldız ☄️|A ball of ice with a long bright tail
ALIEN|Uzaylı 👽|A creature from another world
ECLIPSE|Tutulma 🌘|The moon hides the sun
SATELLITE|Uydu 🛰️|It goes around Earth and sends TV signals
MARS|Mars 🔴|The red planet
UNIVERSE|Evren|Everything that exists: all stars and all space
LAUNCH|Fırlatmak 🚀|To send a rocket up
`;
  const L = root.CengelData.LEVELS;
  METIN.trim().split('\n').forEach((s, i) => {
    if (s[0] === '#') { const [id, diff, title, emoji, dk] = s.slice(2).split('|'); L.push(Object.assign({ id, diff, title, emoji, target: dk * 60, words: [] }, /^(k-ciftlik|o-restoran|z-ofis)$/.test(id) ? { ac: true } : null)); }
    else L[L.length - 1].words.push(s.split('|'));
  });
})(typeof window !== 'undefined' ? window : globalThis);

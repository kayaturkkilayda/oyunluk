# Oyunluk — oyun sitesi

Tarayıcıda, indirmeden oynanan oyunlar: **Ada Dedektifi** (ada temalı saklı nesne oyunu, 87 bölüm, 3300+ eşya), **Farkı Bul** (iki resim, 7 fark, 82 bölüm), **Sudoku** (485 bulmaca), **Düzenle** (69 bölüm) ve diğerleri.

Sade HTML + CSS + JavaScript. Derleme aracı, framework veya sunucu kodu yok.

## Klasörler
- `index.html` — sitenin iskeleti (üst menü, arama, içerik alanı).
- `css/site.css` — sitenin tasarımı (açık/koyu tema renkleri en üstte).
- `js/portal.js` — ana sayfa, kategoriler, arama, oyun sayfası ve oyun kayıt sistemi.
- `games/<oyun>/` — her oyun kendi klasöründe (`game.js`, isterse `game.css`).
- `games/yakinda.js` — henüz yapılmamış oyunların "Yakında" kartları.

## Yeni oyun eklemek
1. `games/yeni-oyun/game.js` oluştur:
```js
Portal.register({
  slug: 'yeni-oyun',            // adres: #oyun-yeni-oyun
  title: 'Yeni Oyun',
  category: 'bulmaca',          // portal.js içindeki CATEGORIES listesinden
  short: 'Kısa alt başlık',
  tags: ['etiket1', 'etiket2'],
  description: 'Oyun sayfasındaki açıklama',
  howTo: ['Adım 1', 'Adım 2'],
  controls: [['Tıklama', 'Seç']],
  cover: { bg: 'linear-gradient(135deg,#7bd389,#2e9e5b)', emoji: '🧩' }, // ya da drawCover(canvas)
  mount(element, api) {
    // oyunu element içine kur. api.store.get/set ile ilerleme sakla (anahtar: api.gameStoreKey)
    return { destroy() { /* olay dinleyicilerini temizle */ } };
  },
});
```
2. `index.html` içine `<script src="games/yeni-oyun/game.js"></script>` satırını `Portal.init()` satırından önce ekle.
3. Oyun `yakinda.js` içinde yer tutucu olarak duruyorsa oradan sil.

## Ada Dedektifi'ne bölüm eklemek
`games/ada-dedektifi/game.js` içinde `LEVELS` dizisine yeni kayıt (ad, zorluk, boyut, aranacak eşyalar, şaşırtmaca eşyalar) ve `PAINTERS` içine sahneyi çizen bir fonksiyon ekle.
- `taze: true` olan bölümler "🆕 Son eklenen bölümler" zincirindedir (ilki baştan açık).
- `yeni: true` olan bölümler haritada "✨ Yeni bölümler" başlığı altında kendi zincirini kurar: ilki baştan açık, diğerleri sırayla açılır.
- `keepOut: [[x0, y0, x1, y1], ...]` sahneye çizilen karakterlerin üstüne eşya konmasını engeller.
- `say: { '🪳': [[0, 'replik'], ...], start: [...], done: [...] }` bulununca konuşan karakterler (0 = Atletli Abi, 1 = Diva). Replik `games/bocek-diva/ses.js` içinde varsa o ses dosyası çalar.
- `gundem: true` bölümler "🔥 Gündem bölümleri" zincirinde (ilki baştan açık). `cast: [CAST.lara, ...]` kurgusal karakterleri (`Kiz` çizimi), `actors: [{ who, x, y, s, bubble, bx, by, dir }]` sahnedeki yerlerini ve balonlarını verir; eşyalar bu alanlara konmaz, kamera onlarla açılır, `say` içindeki numara `cast` sırasıdır.

## Sonradan eklenen bölümler hemen oynansın
Farkı Bul, Düzenle, Dedektif Defteri, Kim Nerede? ve Çengel'de bölüm kaydına `ac: true` yazılırsa o bölüm baştan açıktır. Yeni eklenen grubun ilk bölümüne koyun; sonrakiler sırayla açılır. Sudoku'da 13. bulmacalar aynı şekilde açıktır.

## 50'lik ek paketler
Her oyunun 50 ek bölümü ayrı dosyadadır; oyunun kendi dosyasıyla aynı listeye eklenir:
- Ada Dedektifi `bolumler-50.js` (`kesif: true`, "🗺️ Büyük keşif" zinciri), Farkı Bul `sahneler-50.js` (satır satır metin: ad | fon | nesneler | emojiler), Düzenle `yeni50.js` (kutuyu kendisi yerleştirir), Çengel `levels-50.js`. Bunlar elle düzenlenir.
- Kim Nerede? `levels-50.js`, Dedektif Defteri `cases-50.js` ve Böcek-Diva `levels-50.js` üretilmiş dosyalardır: konuları `tools/uret/*-konular.js` içinde değiştirip `node tools/uret/kn-uret.js`, `dd-uret.js` ya da `bd-uret.js` çalıştırın.
- Böcek-Diva haritalarını oyunun kendi fiziğiyle baştan sona oynayan bot: `node tools/uret/bd-uret.js /tmp/bot.json && node tools/uret/bd-bot.js /tmp/bot.json` (depo 8123 portunda sunuluyor olmalı).
- Denetimler: `node tools/check-puzzles.js`, `check-cengel.js`, `check-sudoku.js`, `check-duzenle.js`, `check-bocek-diva.js`, `ters-ses/denetle.js`.
- Haritadaki küçük resimler `Portal.tembel(öğe, çiz, geçerliMi)` ile yalnızca ekrana yaklaşınca çizilir.

## Farkı Bul'a bölüm eklemek
`games/farki-bul/game.js` içinde `SCENES` nesnesine sahneyi kuran bir fonksiyon (arka plan + nesne listesi) ve `LEVELS` dizisine bir kayıt (ad, zorluk, sahne, seed, en küçük fark boyutu, 3 yıldız süresi) ekleyin. 7 fark sahnedeki nesnelerden otomatik seçilir; `seed` değiştirmek farklı farklar üretir.

## Sudoku'ya bulmaca eklemek
`games/sudoku/game.js` içinde `DIFFS` listesindeki bir zorluğun `count` değerini artırın (`size: 6` olanlar 6×6 tahtadır; yeni zorlukları listenin sonuna ekleyin ki eski bulmacalar değişmesin). Bulmacalar sabit tohumdan tarayıcıda üretilir ve her birinin tek çözümü vardır; `clues` o zorluktaki hedef ipucu rakam sayısıdır.

## Düzenle'ye bölüm eklemek
`games/duzenle/art.js` içinde:
- Yeni eşya: `ITEMS` içine `{ w, h, draw(v) }` ekleyin. `draw`, eşyayı kendi merkezine (0,0) göre çizen bir SVG parçası döndürür; `v` renk/çeşit bilgisidir. Yuvarlak eşyalara `round: true` ekleyin (oval bölmeye girer).
- Sonradan eklenen eşya ve bölümler `games/duzenle/yeni.js` içindedir (art.js'ten sonra, yilbasi.js'ten önce yüklenir).
- Yeni bölüm: `LEVELS` dizisine `{ id, name, short, W, H, target, table, slotColor, container, slots }` ekleyin. `slots` içindeki her kayıt `{ k: eşya türü, v: çeşit, x, y, r }` hem bölmeyi hem eşyayı oluşturur.
- Birden çok çekmece için `container/slots` yerine `drawers: [{ name, container, slots, slotColor? }, ...]` yazın.
- Bölmeler eşyanın boyutundadır; benzer boyuttaki eşyalar birbirinin bölmesine girebilir, oyuncu yanlış yerleştirdiğini çıkarıp düzeltebilir.

## Dedektif Defteri'ne vaka eklemek
`games/dedektif-defteri/cases.js` içindeki `CASES` listesine yeni bir vaka ekleyin: `cats` (ilki şüpheliler), `clues` (`t` metni ve doğruluğunu sınayan `f`), `crime` (cinayetin yeri ya da silahı) ve `sol`. Sonra `node tools/check-puzzles.js` ile tek çözümü olduğunu doğrulayın.

## Kim Nerede?'ye bölüm eklemek
`games/kim-nerede/levels.js` içindeki `LEVELS` listesine ekleyin: `grid` (oda harfleri), `objs` (eşyalar, `OBJ` tablosuna bakın), `people` (sonuncusu kurban), `sol` ve `clues` (`['room', kişi, 'S']`, `['side', kişi, 'B']` gibi). Katil, kurbanla aynı odadaki tek kişi olmalı. `node tools/check-puzzles.js` tek çözümü doğrular.

## İngilizce Çengel Bulmaca'ya bulmaca eklemek
`games/cengel/levels.js` içindeki `LEVELS` listesine `{ id, diff, title, emoji, target, words }` ekleyin; her kelime `['CEVAP', 'Türkçe ipucu', 'English clue']`. Sonra `node tools/cengel-build.js` ızgarayı üretir (`games/cengel/layouts.js`), `node tools/check-cengel.js` her ızgarayı denetler (kesişen harfler, istenmeyen kelime, bağlılık, iki dilde ipucu). Bir kelime yerleşmiyorsa başka kelimelerle daha çok harf paylaşan bir kelimeyle değiştirin.

## Ters Ses

`games/ters-ses/`: ters çalan kelimeyi dinle, taklit et, taklidinin düzünden doğrusunu bul. `kelimeler.js` desteler, `ses.js` kayıt ve ters çevirme (tarayıcıda, kayıt hiçbir yere gitmez), `game.js` oyun.
- Kelime eklemek: `kelimeler.js` içinde destenin `kolay`/`orta`/`zor` listesine yazın, `GEMINI_API_KEY=... python3 tools/ters-ses/seslendir.py` ile sesini üretin, `node tools/ters-ses/denetle.js --bekleyen` ile sesi tamamlanan desteleri oyuna açın, `node tools/ters-ses/denetle.js` ile denetleyin. Ünlülerin yalnızca adları kullanılır, kendi sesleri değil.
- "Kendi kelimeni sor": aynı cihazda 2-8 kişi ya da `oda.js` ile çevrimiçi 2-12 kişi (6 harfli kod ya da `?oda=KOD#oyun-ters-ses` bağlantısı). Çevrimiçi mesajlar oda kodundan türetilen anahtarla şifrelenip herkese açık MQTT aktarıcılarından geçer; kuranın sayfası sunucudur ve odayı `depo.js` ile (IndexedDB, 1 gün) yedekler. İki mod var: "Sırayla" ve "Ofis Ortamı" (herkes 5 kelimeye kadar söyler, hepsi karışır, ard arda tahmin edilir). Artifact sayfasında çevrimiçi çalışmaz. Test için `window.TS_BROKERS` ve `window.TS_MQTT_URL` değiştirilebilir. Yazılan tahmin, soranın yazdığı kelimeyle `yakinlik()` ile karşılaştırılır; doğru 2, kimse bilemezse en yakın 1 puan.
- Mikrofon yalnızca `https` ya da `localhost` adreslerinde açılır. Artifact sayfasında `capabilities: {microphone: {}}` gerekir.

## Dublaj Stüdyosu

`games/dublaj/`: animasyon sahnesindeki repliği oyuncu söyler, sesi filme yerleşir. `sahneler.js` sahneler ve replikler, `motor.js` eşzamanlı oynatma, kayıt, efekt ve video yazma, `game.js` oyun, `film/` kesitler.
- Yalnızca açık lisanslı filmler kullanılır, `FILM` kaydındaki künye menüde ve indirilen videoda görünür. Şu anki filmler, hepsi © Blender Foundation: Wing It! (2023, CC BY 4.0), Sprite Fright (2021, CC BY), Caminandes 2 ve 3 (2013 ve 2016, CC BY 3.0), Big Buck Bunny (2008, www.bigbuckbunny.org, CC BY 3.0) ve Sintel (2010, CC BY 3.0). ND (değiştirilemez) lisanslı filmler kullanılamaz. Kesitler kısaltılıp kırpıldı, repliksiz ses üretildi, Türkçe replikler uyarlamadır.
- "Kendi klibini seslendir" (`klip.js`): oyuncu cihazındaki videoyu seçer, konuşmaları basılı tutarak işaretler; konuşma tarayıcıda klibin sesinden ayrılır. Dosya hiçbir yere gönderilmez, telifli film kesitleri depoya eklenmez.
- Sahne eklemek: `sahneler.js` içine zamanları (filmin başından saniye) ve replikleri yazın, sonra `python3 tools/dublaj/kes.py <film> <video> <ses> <sahne id>` ile `film/` dosyalarını üretin. Filmde konuşma olmayan bir ana eklenen replikte son değer `true` olur.

## Yerelde çalıştırma
```
python3 -m http.server 8000
```
Sonra tarayıcıda http://localhost:8000 adresini aç.

## Yayınlama (GitHub Pages)
Depo ayarlarında Settings → Pages → Branch: `main` / `(root)` seçin. Site birkaç dakika içinde `https://<kullanıcı>.github.io/oyunluk/` adresinde açılır.

## Yılbaşı teması

`css/yilbasi.css` + `js/yilbasi.js`. Üst menüdeki ❄️ **Yılbaşı** düğmesi temayı açar/kapatır (varsayılan açık, tercih cihazda saklanır). Açıkken `<html>` etiketinde `yilbasi` sınıfı olur: kar yağar, ışık zinciri ve kırmızı-yeşil renkler gelir.
Tuval kullanan oyunlar sahneyi çizerken `Portal.xmas.on` ise `Portal.xmas.paint(ctx, W, H, seed)` çağırır (kar, girland); değişikliği `Portal.xmas.onChange(fn)` ile dinler. Yeni oyunlarda CSS için `.yilbasi .<oyun>-root { ... }` kullanın.

### Yılbaşı bölümleri

Bölüm kaydında `yb: true` olan bölümler baştan açıktır ve haritada en üstte "🎄 Yılbaşı" başlığı altında görünür (Ada Dedektifi: `winter` sahnesi, Farkı Bul: `ybsalon`/`ybmeydan`, Sudoku: `yilbasi` zorluğu, Düzenle: `games/duzenle/yilbasi.js`, art.js'e dokunmadan bölüm ekler).

## Hamam Böceği ile Diva

`games/bocek-diva/`: iki kişilik ortak bulmaca-platform oyunu. `levels.js` bölümler (32×18 karakter haritası, harf açıklamaları dosyanın başında), `net.js` çevrimiçi bağlantı, `game.js` oyun.

- Modlar: **Aynı cihazda** (Böcek WASD, Diva ok tuşları; telefonda iki taraflı ekran tuşları) ve oda koduyla **çevrimiçi**.
- Çevrimiçi: odayı kuran 4 harfli kod alır, öbürü kodu yazıp katılır. Claude artifact sayfasında platformun `room` yeteneği kullanılır (sayfa `capabilities: {room: {}}` ile yayınlanmalı, arkadaşın sayfaya erişimi olmalı). Başka yerlerde (GitHub Pages) PeerJS ile tarayıcıdan tarayıcıya WebRTC bağlantısı kurulur; kod herkese açık PeerJS sunucusunda ev sahibinin kimliği olur.
- Odayı kuran taraf dünyanın sahibidir (düğmeler, kapılar, camlar, toplananlar, ölüm/bitiş); katılan sadece kendi karakterini yürütüp olayları yollar.
- Yeni bölümden sonra `node tools/check-bocek-diva.js` ile haritayı denetleyin. Test için adrese `?bddebug` eklenirse durum `window.__bd` olarak açılır.

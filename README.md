# Oyunluk — oyun sitesi

Tarayıcıda, indirmeden oynanan oyunlar: **Ada Dedektifi** (ada temalı saklı nesne oyunu, 20 bölüm, 780+ eşya) **Farkı Bul** (iki resim, 7 fark, 10 bölüm) ve **Sudoku** (4 zorluk, 48 bulmaca).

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

## Farkı Bul'a bölüm eklemek
`games/farki-bul/game.js` içinde `SCENES` nesnesine sahneyi kuran bir fonksiyon (arka plan + nesne listesi) ve `LEVELS` dizisine bir kayıt (ad, zorluk, sahne, seed, en küçük fark boyutu, 3 yıldız süresi) ekleyin. 7 fark sahnedeki nesnelerden otomatik seçilir; `seed` değiştirmek farklı farklar üretir.

## Sudoku'ya bulmaca eklemek
`games/sudoku/game.js` içinde `DIFFS` listesindeki bir zorluğun `count` değerini artırın. Bulmacalar sabit tohumdan tarayıcıda üretilir ve her birinin tek çözümü vardır; `clues` o zorluktaki hedef ipucu rakam sayısıdır.

## Düzenle'ye bölüm eklemek
`games/duzenle/art.js` içinde:
- Yeni eşya: `ITEMS` içine `{ w, h, draw(v) }` ekleyin. `draw`, eşyayı kendi merkezine (0,0) göre çizen bir SVG parçası döndürür; `v` renk/çeşit bilgisidir. Yuvarlak eşyalara `round: true` ekleyin (oval bölmeye girer).
- Yeni bölüm: `LEVELS` dizisine `{ id, name, short, W, H, target, table, slotColor, container, slots }` ekleyin. `slots` içindeki her kayıt `{ k: eşya türü, v: çeşit, x, y, r }` hem bölmeyi hem eşyayı oluşturur.
- Birden çok çekmece için `container/slots` yerine `drawers: [{ name, container, slots, slotColor? }, ...]` yazın.
- Bölmeler eşyanın boyutundadır; benzer boyuttaki eşyalar birbirinin bölmesine girebilir, oyuncu yanlış yerleştirdiğini çıkarıp düzeltebilir.

## Dedektif Defteri'ne vaka eklemek
`games/dedektif-defteri/cases.js` içindeki `CASES` listesine yeni bir vaka ekleyin: `cats` (ilki şüpheliler), `clues` (`t` metni ve doğruluğunu sınayan `f`), `crime` (cinayetin yeri ya da silahı) ve `sol`. Sonra `node tools/check-puzzles.js` ile tek çözümü olduğunu doğrulayın.

## Kim Nerede?'ye bölüm eklemek
`games/kim-nerede/levels.js` içindeki `LEVELS` listesine ekleyin: `grid` (oda harfleri), `objs` (eşyalar, `OBJ` tablosuna bakın), `people` (sonuncusu kurban), `sol` ve `clues` (`['room', kişi, 'S']`, `['side', kişi, 'B']` gibi). Katil, kurbanla aynı odadaki tek kişi olmalı. `node tools/check-puzzles.js` tek çözümü doğrular.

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

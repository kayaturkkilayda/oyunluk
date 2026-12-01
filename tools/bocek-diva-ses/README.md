# Hamam Böceği ile Diva — seslendirme üretici

Repliklerin ses dosyaları (`games/bocek-diva/ses/*.mp3`) çevrimdışı üretilir, böylece her cihazda aynı iki farklı ses duyulur.

- Model: Coqui TTS `tts_models/tr/common-voice/glow-tts` + `vocoder_models/tr/common-voice/hifigan` (Mozilla Common Voice Türkçe verisiyle eğitilmiş, tek erkek ses).
- Abi: aynı ses biraz daha kalın (~90 Hz). Diva: formantı ve perdesi yükseltilmiş (~190–240 Hz).
- Ünlemli parçalar bağırarak (daha tiz, hızlı, yüksek), uzatılmış harfler (Aaaa, Duktuuur) çığlık gibi, sorular yükselerek, "..." yavaş okunur.

Yeni replik ekleyince:

```
node tools/bocek-diva-ses/dump.js . > lines.json
python tools/bocek-diva-ses/gen.py lines.json out   # coqui-tts, torch, ffmpeg (rubberband) gerekir
```

Sonra `out/*.mp3` dosyalarını `games/bocek-diva/ses/` içine kopyalayıp `out/manifest.json` içeriğini `games/bocek-diva/ses.js` dosyasına yazın. Ses dosyası olmayan replikler tarayıcının kendi sesiyle okunur.

## Gemini TTS (tercih edilen)

Akımdaki sesler Gemini TTS hazır sesleri: Abi = `Algenib` (kalın, hırıltılı erkek), Diva = `Sulafat` (dramatik kadın). `gemini.py` her replik için ayrı ton notu (bağırma, fısıldama, çığlık…) verir; `STYLE` sözlüğüne yeni replik ekleyin.

```
node tools/bocek-diva-ses/dump.js $PWD > lines.json
GEMINI_API_KEY=... python3 tools/bocek-diva-ses/gemini.py lines.json out
```

Ücretsiz katmanda her TTS modeli günde ~10 istek verir; betik kota dolunca sıradaki modele geçer, hepsi dolunca durur. Aynı komutu ertesi gün çalıştırınca biten replikleri atlar. Dosya adları anahtarın md5'i olduğundan `ses.js` değişmez; sadece `out/*.mp3` dosyalarını `games/bocek-diva/ses/` içine kopyalayın. `-lite` TTS modeli bazen yönerge metnini de okuyor, kullanmayın.

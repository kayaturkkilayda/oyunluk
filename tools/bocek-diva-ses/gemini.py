"""Gemini TTS ile tüm replikleri seslendirir.
Kullanım: GEMINI_API_KEY=... python3 gemini.py lines.json out [model]
lines.json = node dump.js . çıktısı. out/manifest.json -> ses.js"""
import json, os, re, sys, base64, hashlib, subprocess, time, urllib.request, urllib.error

KEY = os.environ['GEMINI_API_KEY']
OUT = sys.argv[2]
MODELS = (sys.argv[3] if len(sys.argv) > 3 else 'gemini-3.8-flash-tts,gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts').split(',')
class DayQuota(Exception): pass
os.makedirs(OUT, exist_ok=True)
VOICE = {0: 'Algenib', 1: 'Sulafat'}
PERSONA = {
 0: "Sen 'Atletli Abi' adında, atlet giymiş, mahalleli, kalın ve hırıltılı sesli komik bir hamam böceğisin. "
    "İstanbul sokak ağzıyla, 'abi', 'kanka' diyerek, çizgi film seslendirmesi gibi abartılı ve enerjik konuşursun. Robot gibi değil, gerçek bir komedyen gibi.",
 1: "Sen 'Diva' adında, kendini opera yıldızı sanan, çok kibirli ve dramatik bir dişi hamam böceğisin. "
    "Teatral, şımarık, uzatarak ve vurgulu konuşursun; çizgi film seslendirmesi gibi abartılı. Robot gibi değil, gerçek bir aktris gibi.",
}
# Repliğe özel ton (yoksa otomatik seçilir)
STYLE = {
 "1|Laaaaaa! ♪": "Opera sanatçısı gibi yüksek, uzun ve titreşimli bir 'Laaaaaa' notası ŞARKI SÖYLE.",
 "1|Ben divayım! ♪": "Şarkı söyler gibi, melodik ve gururla.",
 "1|Cam mı? Hangi cam?": "Şaşkın, umursamaz ve biraz kafası karışık.",
 "0|Ha iyi şey diva!": "Alaycı ama sevimli, gülerek.",
 "0|Tutuyorum abi, geç!": "Zorlanarak, ıkınarak, nefes nefese bağırarak.",
 "1|Bir diva beklemez ama tamam, geç.": "Bıkkın, iç çekerek, burnu havada.",
 "0|Gözüm, şuraları bir aydınlat hele!": "Seslenir gibi, yüksek sesle, mahalle ağzıyla.",
 "1|Kolu da ben çevirdim, divayım ben.": "Kendini övüyor, kibirli ve keyifli.",
 "1|Anons! Diva geldi, yol açın!": "Megafonla anons yapar gibi, çok yüksek sesle ve dramatik.",
 "0|Aaaaa! İlaç abi, ilaç! İyiyim kanka... değilim.": "Önce panikle çığlık atarak 'Aaaaa!' diye BAĞIR, 'İlaç abi, ilaç!' kısmını panikle haykır, sonra 'İyiyim kanka...' kısmını zayıf, titrek, ölüyormuş gibi fısılda, 'değilim' kısmını ağlamaklı söyle.",
 "1|Aaaaa! Elbisem!! Daha yeni aldım!": "Tiz bir çığlıkla 'Aaaaa!' diye BAĞIR, sonra dehşet içinde ve ağlamaklı, dramatik.",
 "0|Aaaaa! Yandım abi!": "Acıyla, avazı çıktığı kadar BAĞIRARAK çığlık at.",
 "1|Aaaaa! Fönüm bozuldu!": "Tiz bir çığlıkla BAĞIR, dünyanın sonu gelmiş gibi dramatik.",
 "0|Kırıntı! Oh be.": "Önce sevinçle haykır, sonra rahatlamış, keyifli bir iç çekiş.",
 "1|Bu nota bana yakışır.": "Kendine hayran, yumuşak ve tatlı tatlı.",
 "0|Makarayız abi!": "Neşeyle, coşkuyla bağırarak, gülerek.",
 "1|Divalar her zaman kazanır 💅": "Zafer kazanmış, kibirli, tırnaklarına bakarak, yavaş ve vurgulu.",
 "0|Böceğiz abi, makarayız di mi abi?": "Samimi, gülerek, onay bekler gibi.",
 "0|Kirası üç ekmek kırıntısı, depozito ayrı.": "Pazarlık yapan uyanık emlakçı gibi, ciddi ama komik.",
 "0|İyiyim kanka, sen?": "Rahat, umursamaz, sakin.",
 "0|Diva, yol ver abi!": "Sabırsız, yüksek sesle seslenerek.",
 "1|Ben divayım!": "Çok gururlu, burnu havada, vurgulu.",
 "1|Bana terlik atan daha doğmadı.": "Tehditkâr, meydan okuyan, sert ve kibirli.",
 "1|Kirpiklerim takma değil abi.": "Alınmış, sinirli, savunmacı.",
 "1|Duktuuur! Duktur yok mu?! Tırnağım kırıldı!": "Panik içinde, tiz sesle BAĞIRARAK, 'Duktuuur' kelimesini uzatarak haykır, ağlamaklı ve aşırı dramatik.",
 "0|Abiii! Bekle beni abi!": "Uzaktan, koşarken nefes nefese, yüksek sesle BAĞIRARAK seslen.",
 "1|Makarayız da konserime geç kalmayalım. Ben divayım!": "Telaşlı ama kibirli, son kısmı gururla.",
 "0|Diva, yol ver abi! Bakkal kapanmadan kırıntıları kapalım.": "Aceleci, heyecanlı, hızlı.",
 "1|Divaya yol verilir, divadan yol istenmez.": "Ağır, yavaş, bilge bir kraliçe gibi kibirle.",
 "0|Aaaaa! Duktuuur! Duktur yok mu?! Duktuuur!": "Avazı çıktığı kadar panikle BAĞIRARAK haykır, 'Duktuuur' kelimelerini uzatarak çığlık gibi söyle.",
 "1|Bağırma, migrenim tuttu. Anonsu ben yaparım, ben divayım.": "Başı ağrıyor, sinirli ve bıkkın, alçak sesle başla, sonra kibirli.",
 "0|Şoför bey, müsait bir yerde inecek var!": "Dolmuşun arkasından şoföre bağırır gibi, yüksek sesle.",
 "1|Ben ayakta gitmem abi, divayım ben.": "Şımarık, nazlı, kollarını kavuşturmuş gibi.",
 "0|Gözüm, şuraları bir aydınlat hele! Buhardan bir şey görünmüyor.": "Yüksek sesle seslenir gibi, sonra söylenerek, homurdanarak.",
 "1|Saçım kabardı abi, bu hamam bana göre değil.": "Sızlanarak, şikâyet ederek, dramatik.",
 "0|Yılbaşı galası abi, makarayız!": "Coşkulu, heyecanlı, bağırarak kutlar gibi.",
 "1|Kırmızı halı benim için serildi tabii.": "Kendini beğenmiş, fısıldar gibi yavaş ve havalı.",
 "1|Sesim açıldı, ben divayım!": "Sevinçle, coşkuyla, gururla.",
 "1|Uuuuu! Divaaa geldi, yeah! ♪": "R&B pop divası gibi ŞARKI SÖYLE: güçlü, uzun, süslemeli (melizmalı) notalar; konuşma değil, şarkı.",
 "1|Ben bir yıldızııım, ışıl ışııl! ♪": "Pop divası gibi ŞARKI SÖYLE: yükselen melodi, uzatılan ünlüler, kendinden emin.",
 "1|Cam da benim, sahne de benim, oh yeah! ♪": "Konser finalindeki diva gibi ŞARKI SÖYLE: güçlü, ritmik, sonunda uzun yüksek nota.",
 "0|Tezgâhta börek kırıntısı var abi, kokusu buraya kadar geliyor!": "Heyecanlı, burnunu çekerek, iştahla.",
 "1|Bu mutfağın akustiği tam bana göre.": "Kendini beğenmiş, sesini dener gibi.",
 "0|Kurna taşmış abi, her yer ilaçlı su!": "Panikle, yüksek sesle, yankılı.",
 "1|Benim köpük banyom nerede, ben divayım.": "Şımarık, nazlı, şikâyetçi.",
 "0|Son otobüs abi, kaçırırsak sabaha kadar duraktayız!": "Telaşlı, koşarken nefes nefese.",
 "1|Gece otobüsünde bile ışıldarım ben.": "Havalı, yavaş, kibirli.",
}
# Replik oyunda hangi anda geçiyor: model sahneyi bilince oyunculuk sahneye uyar.
SCENE = {
 "0|Çamaşır makinesi sıkmaya geçti abi, başım döndü!": "Dönen bir çamaşır makinesinin içinde, her şey sallanıyor.",
 "1|Kirpiklerim yıkamaya dayanmaz, yukarı çıkıyorum.": "Dönen bir çamaşır makinesinin içinde, her şey sallanıyor.",
 "0|Domatesin kilosu kaç abi, kırıntı veriyorum!": "Kalabalık, gürültülü semt pazarında tezgâhların arasında.",
 "1|Bana en tazesinden, ben divayım.": "Kalabalık, gürültülü semt pazarında tezgâhların arasında.",
 "0|Asansör bozuk abi, merdivenler de ilaçlı!": "Hastanede bozuk asansörün önünde, koridor yankılı.",
 "1|Divalar merdiven çıkmaz, asansör beklerim.": "Hastanede bozuk asansörün önünde, koridor yankılı.",
 "0|Burası sauna mı hamam mı abi, kavrulduk!": "Buharla dolu sıcak bir hamam odasında, ızgaralardan buhar fışkırıyor.",
 "1|Buhar cildime iyi gelir ama saçıma değil.": "Buharla dolu sıcak bir hamam odasında, ızgaralardan buhar fışkırıyor.",
 "0|Flaşlar patlıyor abi, gözüm kamaştı!": "Yılbaşı galasında kırmızı halıda, flaşlar patlıyor.",
 "1|Kırmızı halıda yürümek benim işim.": "Yılbaşı galasında kırmızı halıda, flaşlar patlıyor.",
 "0|Dolmuş kaçıyor abi, koş koş!": "Dolmuş durağında, dolmuş kalkmak üzere, korna sesleri.",
 "1|Önden ben binerim, divaya öncelik.": "Dolmuş durağında, dolmuş kalkmak üzere, korna sesleri.",
 "0|Ameliyathaneye girdik abi, sakin ol, nefes al!": "Sessiz, steril bir ameliyathanede.",
 "1|Burası çok steril, bana göre değil.": "Sessiz, steril bir ameliyathanede.",
 "0|Borudan aşağı mı ineceğiz abi, kaydırak gibi!": "Lavabo borusunun içinde, aşağı kaymak üzereler.",
 "1|Ben yere iner miyim? Sahne aşağıdaysa inerim.": "Lavabo borusunun içinde, aşağı kaymak üzereler.",
 "0|Depoda ilaç dökülmüş abi, yerler mor mor!": "Bakkalın deposunda, yerlere mor böcek ilacı dökülmüş, raflar tavana kadar.",
 "1|Ben ilaçtan korkmam, en tepeye çıkıyorum.": "Bakkalın deposunda, yerlere mor böcek ilacı dökülmüş, raflar tavana kadar.",
 "0|Gala finali abi, bütün mahalle bizi izliyor!": "Büyük gala finali, bütün mahalle izliyor, sahne ışıkları yanıyor.",
 "1|Bu gece benim gecem, ışıklar bana!": "Büyük gala finali, bütün mahalle izliyor, sahne ışıkları yanıyor.",
 "1|Uuuuu! Divaaa geldi, yeah! ♪": "Diva güçlü bir şarkıyla önündeki cam duvarı tuzla buz ediyor.",
 "1|Ben bir yıldızııım, ışıl ışııl! ♪": "Diva şarkı söylerken cam çatlayıp kırılıyor.",
 "1|Cam da benim, sahne de benim, oh yeah! ♪": "Diva'nın son yüksek notasında cam patlıyor.",
 "0|Tezgâhta börek kırıntısı var abi, kokusu buraya kadar geliyor!": "Mutfak tezgâhının altında, Abi börek kokusunu aldı.",
 "1|Bu mutfağın akustiği tam bana göre.": "Fayanslı mutfakta Diva sesinin yankısını beğeniyor.",
 "0|Kurna taşmış abi, her yer ilaçlı su!": "Hamamda kurna taşmış, yerler ilaçlı su; Abi panikte.",
 "1|Benim köpük banyom nerede, ben divayım.": "Hamamda Diva kendine köpük banyosu bekliyor.",
 "0|Son otobüs abi, kaçırırsak sabaha kadar duraktayız!": "Gece yarısı, son otobüse yetişmeye çalışıyorlar.",
 "1|Gece otobüsünde bile ışıldarım ben.": "Bomboş gece otobüsünde Diva poz veriyor.",
 "1|Laaaaaa! ♪": "Diva yüksek bir opera notasıyla önündeki camı tuzla buz ediyor.",
 "1|Ben divayım! ♪": "Diva şarkı söyleyerek camı kırdı, kendine hayran.",
 "1|Cam mı? Hangi cam?": "Diva az önce camı kırdı ama masum numarası yapıyor.",
 "0|Ha iyi şey diva!": "Abi, Diva'nın camı kırmasına gülüyor.",
 "0|Tutuyorum abi, geç!": "Abi ağır bir basınç düğmesinin üstünde duruyor, kapı açık kalsın diye kasılıyor.",
 "1|Bir diva beklemez ama tamam, geç.": "Diva, Abi düğmeyi tutarken kapıdan geçiyor.",
 "0|Gözüm, şuraları bir aydınlat hele!": "Abi karanlıkta kolu çekiyor, Diva'ya sesleniyor.",
 "1|Kolu da ben çevirdim, divayım ben.": "Diva bir kolu çekti, hava atıyor.",
 "1|Anons! Diva geldi, yol açın!": "Diva hastanenin anons mikrofonuna konuşuyor, sesi koridorlarda yankılanıyor.",
 "0|Aaaaa! İlaç abi, ilaç! İyiyim kanka... değilim.": "Abi mor böcek ilacı gölüne düştü, zehirleniyor; önce panik, sonra yere yığılıyor.",
 "1|Aaaaa! Elbisem!! Daha yeni aldım!": "Diva çamura düştü, pahalı elbisesi çamur oldu.",
 "0|Aaaaa! Yandım abi!": "Abi kızgın buhar ızgarasından haşlandı.",
 "1|Aaaaa! Fönüm bozuldu!": "Diva'nın üstüne kızgın buhar püskürdü, saçları dağıldı.",
 "0|Kırıntı! Oh be.": "Abi yerde ekmek kırıntısı buldu, aç karnına sevinç.",
 "1|Bu nota bana yakışır.": "Diva havada süzülen bir müzik notası topladı.",
 "0|Makarayız abi!": "Bölümü bitirdiler, Abi zafer kutluyor.",
 "1|Divalar her zaman kazanır 💅": "Bölümü bitirdiler, Diva alkış bekliyor.",
 "0|Kirası üç ekmek kırıntısı, depozito ayrı.": "Abi beklerken lavabo altındaki deliği kiraya veriyormuş gibi şaka yapıyor.",
 "1|Bana terlik atan daha doğmadı.": "Diva beklerken terlikle ezilmekten korkmadığını söylüyor.",
 "1|Duktuuur! Duktur yok mu?! Tırnağım kırıldı!": "Diva'nın tırnağı kırıldı, hastanede doktor arıyor gibi abartıyor.",
 "0|Abiii! Bekle beni abi!": "Abi geride kaldı, uzaktaki Diva'ya koşarak sesleniyor.",
 "0|Böceğiz abi, makarayız di mi abi?": "Lavabo altında, yolculuğun başında Abi neşeli.",
 "1|Makarayız da konserime geç kalmayalım. Ben divayım!": "Lavabo altında, Diva konserine yetişmek istiyor.",
 "0|Diva, yol ver abi! Bakkal kapanmadan kırıntıları kapalım.": "Gece, mahalle bakkalının önünde, kepenk inmek üzere.",
 "1|Divaya yol verilir, divadan yol istenmez.": "Bakkal önünde Diva yolu kapatmış, kibirle cevap veriyor.",
 "0|Aaaaa! Duktuuur! Duktur yok mu?! Duktuuur!": "Hastane koridorunda Abi panikle doktor diye bağırıyor, ses koridorda yankılanıyor.",
 "1|Bağırma, migrenim tuttu. Anonsu ben yaparım, ben divayım.": "Hastanede Diva, bağıran Abi'yi susturuyor, başı ağrıyor.",
 "0|Şoför bey, müsait bir yerde inecek var!": "Kalabalık, sarsılan bir şehir otobüsünün arkasından Abi şoföre bağırıyor.",
 "1|Ben ayakta gitmem abi, divayım ben.": "Tıklım tıklım otobüste Diva oturacak yer istiyor.",
 "0|Gözüm, şuraları bir aydınlat hele! Buhardan bir şey görünmüyor.": "Buharlı, yankılı mahalle hamamında Abi önünü göremiyor.",
 "1|Saçım kabardı abi, bu hamam bana göre değil.": "Hamamın buharında Diva'nın saçları kabardı.",
 "0|Yılbaşı galası abi, makarayız!": "Işıl ışıl yılbaşı galası, kalabalık, Abi çok heyecanlı.",
 "1|Kırmızı halı benim için serildi tabii.": "Yılbaşı galasında kırmızı halıda flaşlar patlarken Diva poz veriyor.",
 "1|Sesim açıldı, ben divayım!": "Oyuncu sesi açtı, Diva sahneye çıkmış gibi seviniyor.",
}
def auto(t):
    if re.search(r'(\w)\1\1', t): return "BAĞIRARAK, çığlık atar gibi, panikle."
    if '!' in t: return "Yüksek sesle, enerjik, bağırarak."
    if '?' in t: return "Merakla, soru sorar gibi."
    return "Doğal, ifadeli ve komik."
def clean(t): return re.sub(r'[♪💅]', '', t).strip()
def call(model, prompt, ch):
    body = {"contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"responseModalities": ["AUDIO"],
              "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": VOICE[ch]}}}}}
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={KEY}"
    for a in range(6):
        try:
            r = urllib.request.urlopen(urllib.request.Request(url, json.dumps(body).encode(), {'Content-Type': 'application/json'}), timeout=120)
            d = json.load(r)
            return base64.b64decode(d['candidates'][0]['content']['parts'][0]['inlineData']['data'])
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors='ignore')
            if e.code == 429 and ('per day' in msg or 'limit: 0' in msg): raise DayQuota(model)
            print('  retry', model, a, e.code, msg[:160].replace('\n', ' '), flush=True); time.sleep(min(60, 10 * (a + 1)))
        except Exception as e:
            print('  retry', model, a, e, flush=True); time.sleep(10)
    raise DayQuota(model)
def tts(ch, text, style, scene):
    prompt = (f"# AUDIO PROFILE\n{PERSONA[ch]}\n\n## SAHNE\n{scene}\n\n### DIRECTOR'S NOTES\nTon: {style}\n"
              "Dil: Türkçe, doğal İstanbul aksanı. Sadece aşağıdaki TRANSCRIPT metnini seslendir; başlıkları ve notları OKUMA.\n\n"
              f"#### TRANSCRIPT\n{clean(text)}")
    while MODELS:
        try: return call(MODELS[0], prompt, ch), MODELS[0]
        except DayQuota as q: print('  günlük kota doldu:', q, flush=True); MODELS.pop(0)
    return None, None
only = sys.argv[4:] 
manifest = {}
mf = OUT + '/manifest.json'
if os.path.exists(mf): manifest = json.load(open(mf))
models = json.load(open(OUT + '/models.json')) if os.path.exists(OUT + '/models.json') else {}
for it in json.load(open(sys.argv[1])):
    ch, text = it['ch'], it['text']; key = f"{ch}|{text}"
    if only and key not in only: continue
    if not only and key in manifest: continue
    h = hashlib.md5(key.encode()).hexdigest()[:10]
    out = f"{OUT}/{'abi' if ch == 0 else 'diva'}-{h}.mp3"
    pcm, model = tts(ch, text, STYLE.get(key, auto(text)), SCENE.get(key, 'Oyun sırasında, beklerken laf atıyor.'))
    if pcm is None: sys.exit('Tüm modellerin günlük kotası doldu; yarın tekrar çalıştırın (biten replikler atlanır).')
    fmt = ['-f', 'wav'] if pcm[:4] == b'RIFF' else ['-f', 's16le', '-ar', '24000', '-ac', '1']
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *fmt, '-i', '-',
                    '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,loudnorm=I=-16:TP=-1.5,areverse,afade=t=in:d=0.12,areverse,afade=t=in:d=0.02,apad=pad_dur=0.2',
                    '-ar', '24000', '-ac', '1', '-b:a', '64k', out], input=pcm, check=True)
    manifest[key] = os.path.basename(out); print(key, '->', out, model, flush=True)
    models[key] = model; json.dump(models, open(OUT + '/models.json', 'w'), ensure_ascii=False, indent=1)
    json.dump(manifest, open(mf, 'w'), ensure_ascii=False, indent=1)
    time.sleep(7)

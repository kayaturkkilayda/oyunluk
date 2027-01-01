"""Ters Ses kelimelerini Gemini TTS ile seslendirir.
Ücretsiz kota günde ~10 istek olduğu için kelimeler 12'şerli (GRUP=8 gibi değiştirilebilir) tek istekte, aralarında
sessizlikle okutulur ve sessizlikten bölünür. Parça sayısı ya da yazıya dökümü tutmayan
kelimeler atlanır; betik yeniden çalıştırılınca yalnızca eksikleri üretir.
Kullanım (depo kökünde): GEMINI_API_KEY=... python3 tools/ters-ses/seslendir.py [en fazla istek]"""
import base64, difflib, io, json, os, re, subprocess, sys, time, urllib.error, urllib.request, wave
import numpy as np

KEY = os.environ['GEMINI_API_KEY']
MODELS = os.environ.get('MODEL', '').split() or ['gemini-3.8-flash-tts', 'gemini-3.1-flash-tts-preview', 'gemini-2.5-flash-preview-tts']
STT = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3.5-flash']  # biri dolunca sıradaki
RATE, BATCH = 24000, int(os.environ.get('GRUP', 12))
LIMIT = int(sys.argv[1]) if len(sys.argv) > 1 else 99

def post(model, body):
    req = urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent',
                                 json.dumps(body).encode(), {'Content-Type': 'application/json', 'x-goog-api-key': KEY})
    return json.load(urllib.request.urlopen(req, timeout=180))['candidates'][0]['content']['parts'][0]

def speak(words):
    prompt = ('Aşağıdaki kelimeleri Türkçe, net, canlı ve doğal bir sunucu sesiyle oku. Her satırı tek nefeste, orta hızda söyle; '
              'satırlar arasında tam 2 saniye sus. Başka hiçbir şey söyleme.\n\n' + '\n\n[2 saniye sessizlik]\n\n'.join(w + '.' for w in words))
    body = {'contents': [{'parts': [{'text': prompt}]}], 'generationConfig': {'responseModalities': ['AUDIO'],
            'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': 'Puck'}}}}}
    bos = 0
    while MODELS:
        try:
            raw = base64.b64decode(post(MODELS[0], body)['inlineData']['data'])
            if raw[:4] == b'RIFF': raw = wave.open(io.BytesIO(raw)).readframes(10**9)
            if os.environ.get('HAM'): open(os.path.join(os.environ['HAM'], f'{time.time():.0f}.raw'), 'wb').write(raw)
            return np.frombuffer(raw[:len(raw) // 2 * 2], '<i2')
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors='ignore'); print('  ', MODELS[0], e.code, re.sub(r'\s+', ' ', msg)[:200], flush=True)
            if e.code == 429 and re.search(r'retry in ([\d.]+)s', msg) and not re.search('PerDay|per day|limit: 0', msg): time.sleep(45)
            elif e.code >= 500: time.sleep(15); MODELS.append(MODELS.pop(0))
            else: MODELS.pop(0)
        except Exception as e: # boş yanıt: iki kez üst üste olursa modeli bırak
            print('  ', MODELS[0], repr(e)[:150], flush=True); bos += 1
            if bos > 2: MODELS.pop(0); bos = 0
    sys.exit('Günlük kota doldu; yarın yeniden çalıştırın.')

def split(x, n):
    """Sessizlikten böl; sayısı n'ye en yakın çıkan bölmeyi al (kelimeler sonra yazıya dökümle eşleştirilir)."""
    w = RATE // 100; e = np.sqrt((x[:len(x) // w * w].reshape(-1, w).astype(float) ** 2).mean(1)); en = None
    for esik, gap in [(k, g) for k in (.02, .035, .06, .012) for g in (60, 80, 45, 100, 35, 130)]:
        on = np.flatnonzero(e > max(120, e.max() * esik))
        cuts = np.flatnonzero(np.diff(on) > gap)
        a = np.r_[on[0], on[cuts + 1]]; b = np.r_[on[cuts], on[-1]]
        keep = ((b - a) > 12) & ((b - a) < 320); f = abs(int(keep.sum()) - n)
        if en is None or f < en[0]: en = (f, [x[max(0, s - 4) * w:(t + 10) * w] for s, t in zip(a[keep], b[keep])])
        if f == 0: break
    return en[1]

def kirp(x):
    """Baştaki ve sondaki nefesi / hışırtıyı at."""
    w = RATE // 100; e = np.sqrt((x[:len(x) // w * w].reshape(-1, w).astype(float) ** 2).mean(1)); on = np.flatnonzero(e > e.max() * .04)
    return x[max(0, on[0] - 6) * w:(on[-1] + 12) * w]

def mp3(x, out=None):
    p = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(RATE), '-ac', '1', '-i', '-',
                        '-ar', str(RATE), '-b:a', '56k', '-f', 'mp3', out or '-'], input=x.tobytes(), capture_output=True, check=True)
    return p.stdout

def norm(s): return re.sub(r'[^a-z0-9]', '', s.replace('İ', 'i').replace('I', 'ı').lower().translate(str.maketrans('çğıöşüâîû', 'cgiosuaiu')))

def hear(segs, grup=8):
    """Her parçayı ayrı ses olarak gönderip yazıya döktürür (sekizerli; döküm sayısı tutmazsa tek tek dener)."""
    if len(segs) > grup:
        out = []
        for i in range(0, len(segs), grup): out += hear(segs[i:i + grup])
        return out
    got = hear_one(segs)
    if isinstance(got, list) and len(got) == len(segs): return got
    return [''] if len(segs) == 1 else hear(segs, 1)

def hear_one(segs):
    parts = [{'text': f'{len(segs)} kısa Türkçe ses kaydı var. Her birinde duyduğunu sırayla yaz. Yalnızca JSON metin dizisi döndür.'}]
    parts += [{'inlineData': {'mimeType': 'audio/mp3', 'data': base64.b64encode(mp3(s)).decode()}} for s in segs]
    for a in range(6):
        try: return json.loads(post(STT[0], {'contents': [{'parts': parts}], 'generationConfig': {'responseMimeType': 'application/json'}})['text'])
        except Exception as e:
            print('   döküm', STT[0], repr(e)[:80], re.sub(r'\s+', ' ', e.read().decode(errors='ignore'))[-420:] if isinstance(e, urllib.error.HTTPError) else '', flush=True); STT.append(STT.pop(0)); time.sleep(3 if a < 2 else 20)
    return None

def oku(f): return np.frombuffer(open(f, 'rb').read()[44 if open(f, 'rb').read(4) == b'RIFF' else 0:][:os.path.getsize(f) // 2 * 2 - 44], '<i2')

todo = json.loads(subprocess.check_output(['node', os.path.join(os.path.dirname(__file__), 'denetle.js'), '--eksik']))
if os.environ.get('ESKI'): isler = [(todo, oku(f)) for f in os.environ['ESKI'].split()]  # HAM ile saklanan kayıtları yeni istek harcamadan yeniden böl
else: isler = [(todo[i:i + BATCH], None) for i in range(0, min(len(todo), LIMIT * BATCH), BATCH)]
for chunk, x in isler:
    # model bazen yönergeyi de okuyor: başa boş bir kelime konur, parçalar dökümle eşleştirilir
    segs = split(speak(['Başlıyoruz'] + [w for w, _ in chunk]) if x is None else x, (BATCH if x is not None else len(chunk)) + 1)
    if x is None and len(segs) < len(chunk) // 2: print('sessizlikler bulunamadı:', chunk[0][0], '…', flush=True); continue
    got, bas = hear(segs), 0
    for word, path in chunk:
        # sırayı bozmadan en çok benzeyen parçayı bul
        puan = [(difflib.SequenceMatcher(None, norm(word), norm(str(g))).ratio(), -j) for j, g in enumerate(got) if j >= bas or x is not None]
        r, j = max(puan, default=(0, 0)); j = -j
        if r < (.75 if x is None else .97):
            if x is None: print(f'  ATLANDI {word!r}', flush=True)
            continue
        bas, seg = j + 1, kirp(segs[j])
        if not .25 < len(seg) / RATE < 3.2: print(f'  ATLANDI {word!r}: {len(seg) / RATE:.1f}s', flush=True); continue
        e = np.abs(seg[:len(seg) // 240 * 240].astype(float)).reshape(-1, 240).max(1)
        if np.diff(np.flatnonzero(e > e.max() * .06)).max(initial=0) > 28: print(f'  ATLANDI {word!r}: içinde boşluk var', flush=True); continue
        y = seg.astype(float); y *= min(26000 / np.abs(y).max(), 3500 / np.sqrt((y ** 2).mean()))
        mp3(y.astype('<i2'), path)
        print(f'  {word} ({len(seg) / RATE:.1f}s) duyulan: {got[j]}', flush=True)

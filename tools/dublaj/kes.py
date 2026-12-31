"""Dublaj Stüdyosu kesitlerini üretir: <id>.mp4 (sessiz görüntü), <id>.jpg, <id>-orj.mp3 (film sesi), <id>-fon.mp3 (repliksiz ses).
Replik anlarında her frekans, çevredeki repliksiz anların düzeyine indirilir; geriye ortam sesi kalır.
Kullanım: python3 tools/dublaj/kes.py <film: sahneler.js içindeki FILM anahtarı> <video> <ses> [sahne id...]   (numpy, scipy ve ffmpeg gerekir)"""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from scipy.signal import stft, istft
from scipy.ndimage import uniform_filter1d

KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')
CIK = os.path.join(KOK, 'games/dublaj/film')
FILM, VIDEO, SES, SADECE = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]
HZ, N, H = 48000, 2048, 512
veri = json.loads(subprocess.check_output(['node', '-e', 'global.window={};const d=require(process.argv[1]);console.log(JSON.stringify(d.SAHNELER.map(s=>({...s,f:d.FILM[s.film]}))))', os.path.join(KOK, 'games/dublaj/sahneler.js')]))

def ff(*a, **k): return subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *map(str, a)], check=True, capture_output=True, **k).stdout

def fon(x, bas, pencere):
    y = np.empty_like(x); m, d = x.mean(1), (x[:, 0] - x[:, 1]) / 2; cikti = []
    for k in (m, d):
        _, t, S = stft(k, HZ, nperseg=N, noverlap=N - H); A = np.abs(S)
        ic = np.zeros(len(t), bool); T = t + bas
        for a, b in pencere: ic |= (T > a - .12) & (T < b + .12)
        kaz = np.ones_like(A)
        for i in np.flatnonzero(ic):
            dis = np.flatnonzero(~ic); yakin = dis[np.argsort(np.abs(dis - i))[:160]]
            kaz[:, i] = np.minimum(1, np.median(A[:, yakin], 1) * 1.1 / (A[:, i] + 1e-9))
        kaz = np.minimum(kaz, uniform_filter1d(kaz, 5, axis=1))
        _, r = istft(S * kaz, HZ, nperseg=N, noverlap=N - H); cikti.append(r[:len(x)])
    y[:, 0], y[:, 1] = cikti[0] + cikti[1], cikti[0] - cikti[1]
    return y

def uret(s):
    a, b = s['kes']; yol = os.path.join(CIK, s['id']); kirp = s['f'].get('kirp', 'null')
    ff('-ss', a, '-t', b - a, '-i', VIDEO, '-an', '-vf', kirp + ',scale=%d:%d' % tuple(s['f'].get('boyut', (854, 364))), '-c:v', 'libx264', '-preset', 'slow', '-crf', 27, '-pix_fmt', 'yuv420p', '-g', 24, '-movflags', '+faststart', yol + '.mp4')
    ilk = s['satir'][0]
    ff('-ss', s.get('poster', (ilk['bas'] + ilk['son']) / 2), '-i', VIDEO, '-frames:v', 1, '-vf', kirp + ',scale=640:-2', '-q:v', 5, yol + '.jpg')
    # sessizlik örneği bol olsun diye kesitin çevresinden de 3 sn alınır
    p = 3; ham = ff('-ss', a - p, '-t', b - a + 2 * p, '-i', SES, '-f', 'f32le', '-ac', 2, '-ar', HZ, '-')
    x = np.frombuffer(ham, '<f4').reshape(-1, 2).astype(float)
    f = fon(x, a - p, [(r['bas'], r['son']) for q in veri if q['film'] == FILM for r in q['satir'] if not r['sessiz']] + [tuple(r) for r in s.get('diger', [])])
    dil = slice(int(p * HZ), int((p + b - a) * HZ)); x, f = x[dil], f[dil]
    kaz = min(8, .9 / np.abs(x).max())
    for ad, z in [('orj', x), ('fon', f)][:1 if all(r['sessiz'] for r in s['satir']) else 2]:
        ff('-f', 'f32le', '-ar', HZ, '-ac', 2, '-i', '-', '-b:a', '96k', f'{yol}-{ad}.mp3', input=(z * kaz).astype('<f4').tobytes())
    return s['id']

with ThreadPoolExecutor(3) as h:
    for i in h.map(uret, [s for s in veri if s['film'] == FILM and (not SADECE or s['id'] in SADECE)]): print(i, flush=True)

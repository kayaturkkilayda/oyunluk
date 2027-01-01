"""Ses dosyalarında kelime içi uzun sessizlik (iki kelime birleşmiş olabilir) arar: python3 tools/ters-ses/bosluk.py"""
import glob, subprocess, sys
import numpy as np
for f in sorted(glob.glob('games/ters-ses/ses/*.mp3')):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-f', 's16le', '-ac', '1', '-ar', '24000', '-'], capture_output=True).stdout, '<i2').astype(float)
    e = np.sqrt((x[:len(x) // 240 * 240].reshape(-1, 240) ** 2).mean(1)); on = np.flatnonzero(e > e.max() * .04)
    g = np.diff(on).max() / 100
    if g > .28: print(f'{g:.2f}s boşluk, {len(x) / 24000:.1f}s: {f}')

import json, re, os, sys, subprocess, hashlib, random
from TTS.utils.synthesizer import Synthesizer
M='m/tts_models--tr--common-voice--glow-tts'; V='m/vocoder_models--tr--common-voice--hifigan'
syn=Synthesizer(tts_checkpoint=M+'/model_file.pth', tts_config_path=M+'/config.json', vocoder_checkpoint=V+'/model_file.pth', vocoder_config=V+'/config.json')
OUT=sys.argv[2]; os.makedirs(OUT, exist_ok=True); os.makedirs('work', exist_ok=True)
VOC=set("abcdefghijklmnoprstuvyzçöüğış")
def norm(t):
    t=t.replace('İ','i').replace('I','ı').lower().replace('â','a').replace('î','i').replace('û','u').replace('’',"'")
    t=''.join(ch if (ch in VOC or ch in " !',-.?") else ' ' for ch in t)
    return re.sub(r'\s+',' ',t).strip()
def run(args): subprocess.run(args, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
def chunks(text):
    parts=re.findall(r"[^.!?,…]+[.!?,…]*", text)
    return [p.strip() for p in parts if norm(p).strip(" !',-.?")]
manifest={}
random.seed(7)
for item in json.load(open(sys.argv[1])):
    ch, text = item['ch'], item['text']
    key=f"{ch}|{text}"; h=hashlib.md5(key.encode()).hexdigest()[:10]
    segs=[]
    for i,c in enumerate(chunks(text)):
        n=norm(c)
        if not n.strip(" !',-.?"): continue
        raw=f'work/{h}_{i}.wav'; syn.save_wav(syn.tts(n), raw)
        scream=bool(re.search(r'(\w)\1\1', c, re.U)); shout=('!' in c) or scream; ask='?' in c; sigh=('...' in c) or ('…' in c)
        p=1+random.uniform(-.05,.05); tempo=1.0; vol=1.0
        if shout: p*=1.22; tempo*=1.1; vol=2.0
        if scream: p*=1.25; vol=2.4
        if ask: p*=1.08
        if sigh: tempo*=0.85; p*=0.95
        fx=f'rubberband=pitch={p:.3f}:tempo={tempo:.3f}:formant=preserved,volume={vol}'
        if shout: fx+=',acrusher=bits=12:mix=0.15'
        seg=f'work/{h}_{i}_fx.wav'; run(['ffmpeg','-y','-i',raw,'-af',fx+',apad=pad_dur=0.12','-ar','22050','-ac','1',seg]); segs.append(seg)
    if not segs: continue
    lst=f'work/{h}.txt'; open(lst,'w').write(''.join(f"file '{os.path.basename(s)}'\n" for s in segs))
    cat=f'work/{h}_cat.wav'; run(['ffmpeg','-y','-f','concat','-safe','0','-i',lst,'-c','copy',cat])
    if ch==0: char='rubberband=pitch=0.86:formant=preserved,equalizer=f=120:t=q:w=1:g=5,alimiter=limit=0.95'
    else: char='asetrate=22050*1.12,aresample=22050,rubberband=pitch=1.62:formant=preserved,equalizer=f=3500:t=q:w=1:g=3,alimiter=limit=0.95'
    out=f'{OUT}/{"abi" if ch==0 else "diva"}-{h}.mp3'
    run(['ffmpeg','-y','-i',cat,'-af',char,'-ar','22050','-ac','1','-b:a','48k',out])
    manifest[key]=os.path.basename(out)
    print(key, '->', out, flush=True)
json.dump(manifest, open(OUT+'/manifest.json','w'), ensure_ascii=False, indent=1)

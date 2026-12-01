/*
 * Hamam Böceği ile Diva — iki kişilik ortak bulmaca-platform oyunu.
 * Atletli Abi dar çatlaklardan geçer ve duvara tırmanır; Diva yüksek notasıyla camları kırar ve mikrofonları açar.
 * İkisi birlikte düğmelere basıp kolları çevirerek kendi çıkışlarına ulaşmalı.
 * Modlar: aynı cihazda iki kişi, ya da oda koduyla çevrimiçi (net.js).
 * Çevrimiçi oyunda odayı kuran taraf dünyanın (kapılar, düğmeler, toplananlar) sahibidir;
 * katılan taraf yalnızca kendi karakterini yürütür ve olayları bildirir.
 */
(function () {
  'use strict';
  const D = window.BocekDivaData;
  const NET = window.BocekDivaNet;
  if (!D) return;
  const { LEVELS } = D;
  const GW = D.W, GH = D.H, T = 24, WW = GW * T, WH = GH * T;

  // ---------------------------------------------------------------- sabitler
  const G = 1500, MAXFALL = 700, STEP = 1 / 120;
  const CH = [
    { key: 'bocek', name: 'Atletli Abi', short: 'Abi', w: 18, h: 11, speed: 190, jump: 430, climb: 150, safe: 'm', item: 'k', emoji: '🪳' },
    { key: 'diva', name: 'Diva', short: 'Diva', w: 16, h: 42, speed: 175, jump: 580, safe: 'p', item: 'n', emoji: '💅' },
  ];
  const TRIG_COL = { a: '#e5484d', b: '#3e8ed0', c: '#2fa86b', e: '#f08c2e', f: '#9b59d0' };
  const GATE_SPEED = 2.6, LIFT_TILES_S = 2.2, BRIDGE_SPEED = 5;
  const GLASS_R = 3.2 * T, MIC_R = 7.5 * T;
  const STEAM_P = 3, STEAM_WARN = 1.3, STEAM_ON = 1.95;
  const DEATH = { p: 'Abi böcek ilacına bulaştı! 🤢', m: 'Diva\'nın elbisesi çamur oldu! 😱', s: 'Buhar çok sıcak! ♨️' };

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = s => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const starsHTML = n => '<b>★</b>'.repeat(n) + '★'.repeat(3 - n);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const approach = (v, t, d) => v < t ? Math.min(t, v + d) : Math.max(t, v - d);
  const xmasOn = () => !!(window.Portal && Portal.xmas && Portal.xmas.on);
  const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

  // ---------------------------------------------------------------- bölümü çözümle
  function parse(L) {
    const map = L.map.map(r => r.split(''));
    const lv = { L, grid: [], glassId: [], glass: [], trig: [], gates: [], items: [], vents: [], spawn: [], exit: {}, signs: L.signs || [] };
    const gateCells = {};
    for (let r = 0; r < GH; r++) {
      lv.grid.push([]); lv.glassId.push(new Array(GW).fill(-1));
      for (let c = 0; c < GW; c++) {
        let ch = map[r][c], g = '.';
        if ('#-pmsG'.includes(ch)) g = ch;
        else if (ch === '1' || ch === '2') lv.spawn[+ch - 1] = { c, r };
        else if (ch === 'R' || ch === 'D') lv.exit[ch] = { c, r };
        else if (ch === 'k' || ch === 'n') lv.items.push({ c, r, t: ch, x: c * T + T / 2, y: r * T + T / 2 });
        else if (/[a-f]/.test(ch)) {
          let tr = lv.trig.find(t => t.id === ch);
          if (!tr) { tr = { id: ch, type: (L.trig || {})[ch] || 'plate', cells: [], on: false }; lv.trig.push(tr); }
          tr.cells.push({ c, r });
        } else if (/[A-F]/.test(ch)) (gateCells[ch] = gateCells[ch] || []).push({ c, r });
        if (g === 's') lv.vents.push({ c, r, ph: (c * 0.53 + r * 0.31) % STEAM_P });
        lv.grid[r].push(g);
      }
    }
    lv.trig.sort((a, b) => a.id < b.id ? -1 : 1);
    // camları bağlı gruplara ayır (bir nota tüm paneli kırar)
    for (let r = 0; r < GH; r++) for (let c = 0; c < GW; c++) {
      if (lv.grid[r][c] !== 'G' || lv.glassId[r][c] >= 0) continue;
      const id = lv.glass.length, cells = [], st = [[c, r]];
      lv.glassId[r][c] = id;
      while (st.length) {
        const [x, y] = st.pop(); cells.push({ c: x, r: y });
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
          const X = x + dx, Y = y + dy;
          if (X >= 0 && Y >= 0 && X < GW && Y < GH && lv.grid[Y][X] === 'G' && lv.glassId[Y][X] < 0) { lv.glassId[Y][X] = id; st.push([X, Y]); }
        });
      }
      lv.glass.push({ cells, broken: false });
    }
    // kapılar: aynı harfin bitişik hücreleri tek dikdörtgen
    Object.keys(gateCells).sort().forEach(letter => {
      const cells = gateCells[letter], seen = new Set();
      cells.forEach(cell => {
        const k = cell.c + ',' + cell.r;
        if (seen.has(k)) return;
        const comp = [], st = [cell]; seen.add(k);
        while (st.length) {
          const q = st.pop(); comp.push(q);
          cells.forEach(o => { const ok = o.c + ',' + o.r; if (!seen.has(ok) && Math.abs(o.c - q.c) + Math.abs(o.r - q.r) === 1) { seen.add(ok); st.push(o); } });
        }
        const c0 = Math.min(...comp.map(o => o.c)), c1 = Math.max(...comp.map(o => o.c));
        const r0 = Math.min(...comp.map(o => o.r)), r1 = Math.max(...comp.map(o => o.r));
        const lift = (L.lift || {})[letter], inv = (L.inv || []).includes(letter);
        lv.gates.push({
          letter, trig: letter.toLowerCase(), kind: lift ? 'lift' : inv ? 'bridge' : 'gate',
          x: c0 * T, y: r0 * T, w: (c1 - c0 + 1) * T, h: (r1 - r0 + 1) * T, dy: (lift || 0) * T, o: 0, view: 0,
        });
      });
    });
    return lv;
  }

  // gate'in o anki katı dikdörtgeni (yoksa null)
  function gateRect(g, o) {
    if (o === undefined) o = g.o;
    if (g.kind === 'gate') { const h = Math.round(g.h * (1 - o)); return h > 0 ? { x: g.x, y: g.y, w: g.w, h } : null; }
    if (g.kind === 'lift') return { x: g.x, y: Math.round(g.y + g.dy * o), w: g.w, h: g.h };
    return o > 0.5 ? { x: g.x, y: g.y, w: g.w, h: g.h } : null;
  }

  // ---------------------------------------------------------------- ses
  function makeAudio() {
    let ctx = null;
    const ensure = () => { if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) ctx = new AC(); } if (ctx && ctx.state === 'suspended') ctx.resume(); return ctx; };
    function tone(f, dur, type = 'sine', vol = 0.1, delay = 0, slide) {
      const a = ensure(); if (!a) return;
      const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
    }
    function noise(dur, vol = 0.12) {
      const a = ensure(); if (!a) return;
      const n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
      const s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter();
      f.type = 'highpass'; f.frequency.value = 2400;
      s.buffer = buf; g.gain.value = vol; s.connect(f).connect(g).connect(a.destination); s.start();
    }
    return {
      unlock: ensure,
      get ctx() { return ensure(); },
      jump(ch) { tone(ch ? 420 : 640, 0.12, 'triangle', 0.06, 0, ch ? 620 : 900); },
      sing() { [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.22, 'sine', 0.07, i * 0.07)); },
      glass() { noise(0.35, 0.16); [2400, 3100, 2700].forEach((f, i) => tone(f, 0.08, 'triangle', 0.04, i * 0.04)); },
      click() { tone(300, 0.06, 'square', 0.05); },
      lever() { tone(220, 0.08, 'square', 0.05); tone(330, 0.08, 'square', 0.05, 0.07); },
      item(ch) { tone(ch ? 1047 : 880, 0.1, 'sine', 0.08); tone(ch ? 1319 : 1175, 0.12, 'sine', 0.07, 0.06); },
      die() { [330, 247, 185].forEach((f, i) => tone(f, 0.18, 'sawtooth', 0.05, i * 0.1)); },
      win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.28, 'triangle', 0.1, i * 0.1)); },
      join() { [660, 880].forEach((f, i) => tone(f, 0.12, 'sine', 0.08, i * 0.08)); },
    };
  }

  // ---------------------------------------------------------------- fon müziği (özgün, hicaz makamında darbukalı döngü)
  // Kullanım hakkı olan bir ses dosyası eklenirse MUSIC_FILE'a yolunu yazın (ör. 'games/bocek-diva/muzik.mp3'); yoksa özgün darbukalı parça çalar.
  const MUSIC_FILE = null;
  function withFileMusic(synth) {
    const url = window.BD_MUSIC_URL || MUSIC_FILE;
    let el = null, want = false;
    if (url) { el = new Audio(url); el.loop = true; el.volume = 0.45; el.addEventListener('error', () => { el = null; if (want) synth.start(); }); }
    return {
      start() { want = true; if (el) el.play().catch(() => {}); else synth.start(); },
      stop() { want = false; if (el) el.pause(); synth.stop(); },
    };
  }
  function makeMusic(audio) {
    const N = { D2: 73.42, A1: 55, G2: 98, D4: 293.66, Eb4: 311.13, Fs4: 369.99, G4: 392, A4: 440, Bb4: 466.16, C5: 523.25, D5: 587.33 };
    const MEL = [
      'A4 - Bb4 A4 G4 - Fs4 - G4 - A4 - - - . .',
      'A4 - Bb4 A4 G4 - Fs4 - Eb4 - D4 - - - . .',
      'D4 . Fs4 G4 A4 - A4 . Bb4 - A4 G4 A4 - - .',
      'G4 - Fs4 Eb4 D4 - - - Fs4 - G4 - A4 - - -',
      'D5 - C5 Bb4 A4 - Bb4 - A4 - G4 - Fs4 - - .',
      'G4 - A4 Bb4 A4 - G4 - Fs4 - Eb4 - Fs4 - - .',
      'A4 - Bb4 A4 G4 - Fs4 - G4 A4 Bb4 C5 D5 - - .',
      'C5 Bb4 A4 G4 Fs4 - Eb4 - D4 - - - . . . .',
    ].map(b => b.split(' '));
    const DRUM = { 0: 'D', 2: 't', 4: 'T', 6: 'k', 8: 'D', 10: 't', 12: 'T', 14: 'k', 15: 'k' };
    const S16 = 60 / 118 / 4;
    let timer = 0, step = 0, nextT = 0, master = null;
    function voice(a, t, f, dur, type, vol) {
      const o = a.createOscillator(), g = a.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.03);
    }
    function hit(a, t, kind) {
      if (kind === 'D') {
        const o = a.createOscillator(), g = a.createGain();
        o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(55, t + 0.18);
        g.gain.setValueAtTime(0.32, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
        o.connect(g).connect(master); o.start(t); o.stop(t + 0.25);
        return;
      }
      const n = Math.floor(a.sampleRate * 0.06), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
      const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      f.type = 'bandpass'; f.frequency.value = kind === 'T' ? 2600 : 3800; f.Q.value = 1.2;
      g.gain.value = kind === 'T' ? 0.32 : kind === 't' ? 0.16 : 0.08;
      s.buffer = buf; s.connect(f).connect(g).connect(master); s.start(t);
    }
    function schedule() {
      const a = audio.ctx; if (!a) return;
      while (nextT < a.currentTime + 0.18) {
        const bar = Math.floor(step / 16) % MEL.length, i = step % 16, tok = MEL[bar][i];
        if (tok !== '.' && tok !== '-' && N[tok]) {
          let len = 1; while (i + len < 16 && MEL[bar][i + len] === '-') len++;
          voice(a, nextT, N[tok], S16 * len * 0.95, 'square', 0.035);
          voice(a, nextT, N[tok] * 2, S16 * len * 0.6, 'triangle', 0.02);
        }
        if (DRUM[i]) hit(a, nextT, DRUM[i]);
        if (i === 0 || i === 8) voice(a, nextT, bar % 4 === 3 && i === 8 ? N.A1 : N.D2, S16 * 3, 'triangle', 0.12);
        nextT += S16; step++;
      }
    }
    return {
      start() {
        const a = audio.ctx; if (!a || timer) return;
        master = a.createGain(); master.gain.value = 0.55; master.connect(a.destination);
        step = 0; nextT = a.currentTime + 0.1;
        timer = setInterval(schedule, 40); schedule();
      },
      stop() {
        if (!timer) return;
        clearInterval(timer); timer = 0;
        if (master) { const a = audio.ctx, m = master; try { m.gain.setTargetAtTime(0, a.currentTime, 0.05); } catch (e) { /* yok */ } setTimeout(() => m.disconnect(), 300); master = null; }
      },
      get on() { return !!timer; },
    };
  }

  // ---------------------------------------------------------------- replikler
  const LINES = {
    glass: [[1, 'Laaaaaa! ♪'], [1, 'Ben divayım! ♪'], [1, 'Cam mı? Hangi cam?'], [1, 'Uuuuu! Divaaa geldi, yeah! ♪'], [1, 'Ben bir yıldızııım, ışıl ışııl! ♪'], [1, 'Cam da benim, sahne de benim, oh yeah! ♪']],
    glassReply: [0, 'Ha iyi şey diva!'],
    plate: [[0, 'Tutuyorum abi, geç!'], [1, 'Bir diva beklemez ama tamam, geç.']],
    lever: [[0, 'Gözüm, şuraları bir aydınlat hele!'], [1, 'Kolu da ben çevirdim, divayım ben.']],
    mic: [1, 'Anons! Diva geldi, yol açın!'],
    die: { p: [0, 'Aaaaa! İlaç abi, ilaç! İyiyim kanka... değilim.'], m: [1, 'Aaaaa! Elbisem!! Daha yeni aldım!'], s0: [0, 'Aaaaa! Yandım abi!'], s1: [1, 'Aaaaa! Fönüm bozuldu!'] },
    item: [[0, 'Kırıntı! Oh be.'], [1, 'Bu nota bana yakışır.']],
    win: [[0, 'Makarayız abi!'], [1, 'Divalar her zaman kazanır 💅']],
    idle: [
      [0, 'Böceğiz abi, makarayız di mi abi?'], [0, 'Kirası üç ekmek kırıntısı, depozito ayrı.'], [0, 'İyiyim kanka, sen?'], [0, 'Diva, yol ver abi!'],
      [1, 'Ben divayım!'], [1, 'Bana terlik atan daha doğmadı.'], [1, 'Kirpiklerim takma değil abi.'], [1, 'Duktuuur! Duktur yok mu?! Tırnağım kırıldı!'], [0, 'Abiii! Bekle beni abi!'],
    ],
  };
  const pick = a => a[Math.floor(Math.random() * a.length)];

  // Seslendirme: cihazdaki Türkçe seslerden Diva'ya kadın, Abi'ye erkek sesi seçer.
  // Cihazda tek Türkçe ses varsa ikisini perdeyle ayırır (Diva ince, Abi kalın).
  // Sahne akustiği: replik, geçtiği yerin sesiyle çalar (hamamda yankı, otobüste motor uğultusu,
  // anonsta megafon, böcek ilacına/çamura düşünce boğulur gibi kısılır).
  const SCENE_FX = {
    lavabo: { rev: 0.35, wet: 0.22, echo: 0.07, fb: 0.3, lp: 9000 },
    bakkal: { rev: 0.6, wet: 0.14, lp: 11000, bed: 'street' },
    hastane: { rev: 1.1, wet: 0.3, lp: 9000, bed: 'hum' },
    otobus: { rev: 0.3, wet: 0.16, lp: 7000, bed: 'engine' },
    hamam: { rev: 2.6, wet: 0.55, echo: 0.18, fb: 0.28, lp: 6000, bed: 'drip' },
    gala: { rev: 1.8, wet: 0.32, lp: 12000, bed: 'crowd' },
  };
  function makeSceneVoice(audio) {
    const bufs = {}, irs = {};
    let scene = 'hamam', srcs = [];
    const ir = (a, sec) => {
      const k = sec.toFixed(2); if (irs[k]) return irs[k];
      const n = Math.floor(a.sampleRate * sec), b = a.createBuffer(2, n, a.sampleRate);
      for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); }
      return (irs[k] = b);
    };
    const noiseBuf = (a, sec, brown) => {
      const n = Math.floor(a.sampleRate * sec), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); let last = 0;
      for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; last = brown ? (last + 0.02 * w) / 1.02 : w; d[i] = brown ? last * 3.5 : w; }
      return b;
    };
    function bed(a, kind, t0, dur, out) {
      if (!kind) return;
      const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      s.buffer = noiseBuf(a, dur + 0.6, kind === 'engine' || kind === 'hum' || kind === 'crowd');
      if (kind === 'engine') { f.type = 'lowpass'; f.frequency.value = 160; g.gain.value = 0.5; const lfo = a.createOscillator(), lg = a.createGain(); lfo.frequency.value = 7; lg.gain.value = 0.18; lfo.connect(lg).connect(g.gain); lfo.start(t0); lfo.stop(t0 + dur + 0.6); }
      else if (kind === 'hum') { f.type = 'bandpass'; f.frequency.value = 120; f.Q.value = 4; g.gain.value = 0.12; }
      else if (kind === 'crowd') { f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = 0.6; g.gain.value = 0.1; }
      else if (kind === 'street') { f.type = 'lowpass'; f.frequency.value = 500; g.gain.value = 0.05; }
      else { f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 8; g.gain.value = 0.03; }
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(g.gain.value || 0.05, t0 + 0.25);
      g.gain.setValueAtTime(g.gain.value || 0.05, t0 + dur); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur + 0.55);
      s.connect(f).connect(g).connect(out); s.start(t0); s.stop(t0 + dur + 0.6); srcs.push(s);
      if (kind === 'drip') for (let i = 0; i < 3; i++) { const o = a.createOscillator(), og = a.createGain(), t = t0 + 0.2 + Math.random() * dur; o.frequency.setValueAtTime(1400 + Math.random() * 600, t); o.frequency.exponentialRampToValueAtTime(500, t + 0.08); og.gain.setValueAtTime(0.05, t); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.1); o.connect(og).connect(out); o.start(t); o.stop(t + 0.12); }
    }
    function play(a, buf, opt) {
      const fx = SCENE_FX[scene] || SCENE_FX.hamam, t0 = a.currentTime + 0.02;
      const src = a.createBufferSource(); src.buffer = buf;
      const out = a.createGain(); out.gain.value = 0.95; out.connect(a.destination);
      let node = src;
      if (opt.mic) {
        const hp = a.createBiquadFilter(), lp = a.createBiquadFilter(), ws = a.createWaveShaper(), cv = new Float32Array(256);
        for (let i = 0; i < 256; i++) { const x = i / 128 - 1; cv[i] = Math.tanh(x * 3.5); }
        hp.type = 'highpass'; hp.frequency.value = 550; lp.type = 'lowpass'; lp.frequency.value = 3400; ws.curve = cv;
        node.connect(hp); hp.connect(ws); ws.connect(lp); node = lp;
      }
      const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = fx.lp; node.connect(lp); node = lp;
      if (opt.sink) { lp.frequency.setValueAtTime(fx.lp, t0 + buf.duration * 0.45); lp.frequency.exponentialRampToValueAtTime(500, t0 + buf.duration); }
      const dry = a.createGain(); dry.gain.value = 1 - fx.wet * 0.5; node.connect(dry).connect(out);
      const cvr = a.createConvolver(), wet = a.createGain(); cvr.buffer = ir(a, fx.rev); wet.gain.value = fx.wet * (opt.mic ? 1.4 : 1); node.connect(cvr); cvr.connect(wet).connect(out);
      if (fx.echo) { const d = a.createDelay(1), fb = a.createGain(), eg = a.createGain(); d.delayTime.value = fx.echo; fb.gain.value = fx.fb; eg.gain.value = 0.35; node.connect(d); d.connect(fb).connect(d); d.connect(eg).connect(out); }
      bed(a, fx.bed, t0, buf.duration, out);
      src.start(t0); srcs.push(src);
    }
    return {
      set scene(v) { scene = v; },
      stop() { srcs.forEach(s => { try { s.stop(); } catch (e) { /* bitti */ } }); srcs = []; },
      // false dönerse çağıran düz <audio> ile çalar.
      speak(url, opt) {
        const a = audio && audio.ctx; if (!a || !window.fetch) return false;
        this.stop();
        const go = b => { try { play(a, b, opt); } catch (e) { /* ses yok */ } };
        if (bufs[url] && bufs[url].duration) { go(bufs[url]); return true; }
        if (bufs[url]) { bufs[url].then(go, () => { const el = new Audio(url); el.play().catch(() => {}); }); return true; }
        bufs[url] = fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
          .then(ab => new Promise((ok, no) => a.decodeAudioData(ab, ok, no))).then(b => (bufs[url] = b));
        bufs[url].then(go, () => { delete bufs[url]; const el = new Audio(url); el.play().catch(() => {}); });
        return true;
      },
    };
  }
  function makeVoice(save, audio) {
    const scenic = makeSceneVoice(audio);
    const FEM = /yelda|filiz|seda|emel|zeynep|ayşe|ayse|elif|female|kad[ıi]n|google/i, MALE = /tolga|cem|ahmet|mehmet|emre|male|erkek/i;
    let pick = null;
    const find = () => {
      if (!window.speechSynthesis) return null;
      if (pick) return pick;
      const all = speechSynthesis.getVoices().filter(v => /^tr/i.test(v.lang));
      if (!all.length) return null;
      const fem = all.find(v => FEM.test(v.name) && !/\bmale\b/i.test(v.name)) || null;
      const male = all.find(v => MALE.test(v.name) && v !== fem) || null;
      pick = {
        diva: fem || all[0], divaPitch: fem ? 1.25 : 1.75,
        abi: male || (fem ? all.find(v => v !== fem) : null) || all[0], abiPitch: male ? 0.6 : 0.3,
      };
      if (pick.abi === pick.diva) { pick.abiPitch = 0.25; pick.divaPitch = fem ? 1.3 : 1.7; }
      return pick;
    };
    if (window.speechSynthesis) { find(); try { speechSynthesis.addEventListener('voiceschanged', () => { pick = null; find(); }); } catch (e) { /* eski tarayıcı */ } }
    // Replik cümle parçalarına bölünür; her parça kendi tonuyla okunur: ünlemde bağırır (hızlı, tiz, yüksek),
    // soruda sesi yükselir, "..." da yavaşlar, uzatılmış harflerde (Aaaa, dukturrr) çığlık atar.
    let queued = 0;
    function chunks(text) {
      const out = [], re = /[^.!?,…]+[.!?,…]*/g; let m;
      while ((m = re.exec(text))) { const t = m[0].trim(); if (t) out.push(t); }
      return out.length ? out : [text];
    }
    function style(t, ch, base) {
      const shout = /!/.test(t) || /(\p{L})\1\1/u.test(t) || (t.length > 2 && t === t.toLocaleUpperCase('tr') && /\p{L}/u.test(t));
      const ask = /\?/.test(t), sigh = /\.\.\.|…/.test(t);
      let pitch = base.pitch + (Math.random() - 0.5) * 0.16, rate = base.rate + (Math.random() - 0.5) * 0.1, volume = 0.9;
      if (shout) { pitch += ch ? 0.3 : 0.25; rate += 0.3; volume = 1; }
      if (ask) pitch += 0.2;
      if (sigh) { rate -= 0.25; pitch -= 0.1; }
      return { pitch: Math.max(0.1, Math.min(2, pitch)), rate: Math.max(0.6, Math.min(1.8, rate)), volume };
    }
    // Hazır ses dosyası varsa onu çal: Abi kalın erkek, Diva ince kadın sesi; ünlemlerde bağırırlar.
    const FILES = window.BocekDivaSes || {}, BASE = 'games/bocek-diva/ses/';
    let cur = null;
    return {
      set scene(v) { scenic.scene = v; },
      speak(text, ch, opt) {
        if (!save.voice) return;
        const f = FILES[ch + '|' + text];
        if (f) {
          try { if (cur && !cur.ended) cur.pause(); } catch (e) { /* yok */ }
          cur = new Audio(BASE + f); cur.volume = 1;
          cur.play().catch(() => {});
          return;
        }
        // Hazır sesi olmayan replik sadece balonda yazı olarak görünür (robot ses yok).
        if (Object.keys(FILES).length || !window.speechSynthesis) return;
        const clean = text.replace(/[^\p{L}\p{N}\s.,!?'’…-]/gu, '').replace(/(\p{L})\1{3,}/gu, '$1$1$1').trim();
        if (!clean || queued > 4) return;
        const pk = find();
        const base = { pitch: pk ? (ch ? pk.divaPitch : pk.abiPitch) : (ch ? 1.7 : 0.35), rate: ch ? 1.05 : 0.92 };
        chunks(clean).forEach(t => {
          const u = new SpeechSynthesisUtterance(t), st = style(t, ch, base);
          u.lang = 'tr-TR'; if (pk) u.voice = ch ? pk.diva : pk.abi;
          u.pitch = st.pitch; u.rate = st.rate; u.volume = st.volume;
          queued++; u.onend = u.onerror = () => { queued = Math.max(0, queued - 1); };
          try { speechSynthesis.speak(u); } catch (e) { queued = Math.max(0, queued - 1); }
        });
      },
      stop() { queued = 0; scenic.stop(); try { if (cur) cur.pause(); window.speechSynthesis && speechSynthesis.cancel(); } catch (e) { /* yok */ } },
    };
  }

  // ---------------------------------------------------------------- çizim: karakterler
  // Akımdaki gibi: parlak kızıl-kahve gövde, kehribar kenarlı sırt kalkanı, katlanmış kanatlar,
  // dikenli bacaklar, uzun antenler; iki arka ayak üstünde insan gibi duran böcekler.
  function spikyLeg(c, pts, w, col) {
    c.strokeStyle = col || '#2b1206'; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.stroke();
    c.lineWidth = Math.max(0.5, w * 0.45);
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
      for (let k = 1; k <= 2; k++) { const u = k / 3, x = x0 + dx * u, y = y0 + dy * u; c.beginPath(); c.moveTo(x, y); c.lineTo(x - dy / L * 1.6 + dx / L * 0.8, y + dx / L * 1.6 + dy / L * 0.8); c.stroke(); }
    }
  }
  function glossBody(c, x, y, rx, ry, light, dark) {
    const g = c.createRadialGradient(x - rx * 0.35, y - ry * 0.4, 0.5, x, y, Math.max(rx, ry) * 1.15);
    g.addColorStop(0, light); g.addColorStop(0.55, dark); g.addColorStop(1, '#1e0b03');
    c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill();
  }
  function shine(c, x, y, rx, ry, rot, a) { c.fillStyle = `rgba(255,236,210,${a || 0.55})`; c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); c.fill(); }
  function antennae(c, x, y, t, len, sp) {
    const w1 = Math.sin(t * 5) * 2.2, w2 = Math.sin(t * 4.3 + 1) * 2.2;
    c.strokeStyle = '#3a1a08'; c.lineWidth = 0.9; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 3, y - len * 0.5, x - sp + w1, y - len * 0.8, x - sp * 1.6 + w1, y - len * 0.55); c.stroke();
    c.beginPath(); c.moveTo(x + 2, y); c.bezierCurveTo(x + 6, y - len * 0.5, x + sp + w2, y - len, x + sp * 1.8 + w2, y - len * 0.75); c.stroke();
  }
  function wings(c, x, y, h) {
    const g = c.createLinearGradient(x - 5, y - h, x + 3, y + h);
    g.addColorStop(0, '#c97a3a'); g.addColorStop(0.5, '#7a3a14'); g.addColorStop(1, '#3a1606');
    c.fillStyle = g; c.beginPath(); c.ellipse(x, y, 5, h, -0.08, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(40,15,4,.55)'; c.lineWidth = 0.5;
    c.beginPath(); c.moveTo(x + 1, y - h + 2); c.quadraticCurveTo(x - 1, y, x + 0.5, y + h - 1); c.stroke();
    shine(c, x - 1.6, y - h * 0.45, 1.2, h * 0.35, -0.08, 0.35);
  }
  function pronotum(c, x, y, rx, ry) {
    c.fillStyle = '#d99a4a'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill();
    glossBody(c, x + 0.4, y + 0.3, rx - 1.3, ry - 1.1, '#8a4a1e', '#3a1806');
    shine(c, x - rx * 0.35, y - ry * 0.35, rx * 0.3, ry * 0.25, -0.3, 0.5);
  }

  // Akımdaki çizgi film tarzı kafa: yassı oval kafa, kocaman parlak gözler, gülen ağız, minik çeneler.
  function cartoonHead(c, x, y, r, o, t) {
    const rx = r * 1.18, ry = r * 0.92;
    antennae(c, x - 1, y - ry + 0.5, t, r * 2.6, r * 1.1);
    const g = c.createRadialGradient(x - rx * 0.35, y - ry * 0.45, 0.4, x, y, rx * 1.2);
    g.addColorStop(0, o.light); g.addColorStop(0.6, o.dark); g.addColorStop(1, '#1e0b03');
    c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill();
    shine(c, x - rx * 0.4, y - ry * 0.55, rx * 0.35, ry * 0.18, -0.25, 0.5);
    // gözler (biri öne bakan yüze göre hafif sağda: karakter yürüdüğü yöne bakar)
    const er = r * 0.46, ey = y - ry * 0.12, ex = [x - er * 0.55, x + er * 1.45];
    ex.forEach((exx, k) => {
      const rr = er * (k ? 0.92 : 1);
      c.fillStyle = '#fff'; c.beginPath(); c.arc(exx, ey, rr, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(40,15,4,.55)'; c.lineWidth = 0.35; c.stroke();
      const ig = c.createRadialGradient(exx + rr * 0.3, ey, 0.1, exx + rr * 0.25, ey + rr * 0.05, rr * 0.62);
      ig.addColorStop(0, o.iris2 || '#ffcf6a'); ig.addColorStop(1, o.iris);
      c.fillStyle = ig; c.beginPath(); c.arc(exx + rr * 0.25, ey + rr * 0.05, rr * 0.6, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#120802'; c.beginPath(); c.arc(exx + rr * 0.3, ey + rr * 0.05, rr * 0.32, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(exx + rr * 0.05, ey - rr * 0.3, rr * 0.2, 0, Math.PI * 2); c.fill();
      if (o.lids) { c.fillStyle = o.dark; c.beginPath(); c.ellipse(exx, ey - rr * 0.35, rr * 1.05, rr * 0.75, 0, Math.PI, 0); c.fill(); }
      if (o.lashes) { c.strokeStyle = '#111'; c.lineWidth = 0.45; for (let q = 0; q < 3; q++) { const a = -Math.PI * (0.62 - q * 0.15); c.beginPath(); c.moveTo(exx + Math.cos(a) * rr, ey + Math.sin(a) * rr); c.lineTo(exx + Math.cos(a) * rr * 1.45, ey + Math.sin(a) * rr * 1.45); c.stroke(); } }
      if (o.glasses) { c.strokeStyle = '#d9a63a'; c.lineWidth = 0.45; c.beginPath(); c.arc(exx + rr * 0.1, ey + rr * 0.35, rr * 0.75, 0, Math.PI * 2); c.stroke(); }
    });
    // kaşlar
    if (o.brow) { c.strokeStyle = '#140802'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(ex[0] - er * 0.8, ey - er * 1.25 + o.brow); c.lineTo(ex[0] + er * 0.6, ey - er * 1.1); c.moveTo(ex[1] - er * 0.5, ey - er * 1.05); c.lineTo(ex[1] + er * 0.9, ey - er * 1.2 + o.brow); c.stroke(); }
    // ağız ve minik çeneler
    const mx = x + r * 0.35, my = y + ry * 0.5, mw = r * 0.55;
    const open = o.talk || 0;
    c.fillStyle = '#4a0f0f';
    c.beginPath(); c.moveTo(mx - mw, my - 0.3); c.quadraticCurveTo(mx, my + 1.2 + open * r * 0.45, mx + mw, my - 0.3); c.quadraticCurveTo(mx, my + 0.4, mx - mw, my - 0.3); c.fill();
    if (o.lips) { c.strokeStyle = o.lips; c.lineWidth = 0.8; c.beginPath(); c.moveTo(mx - mw, my - 0.3); c.quadraticCurveTo(mx, my + 1.2 + open * r * 0.45, mx + mw, my - 0.3); c.stroke(); }
    c.fillStyle = '#f3e3c8';
    c.beginPath(); c.moveTo(mx - mw * 0.75, my); c.lineTo(mx - mw * 0.55, my + 1.3); c.lineTo(mx - mw * 0.35, my + 0.1); c.fill();
    c.beginPath(); c.moveTo(mx + mw * 0.35, my + 0.1); c.lineTo(mx + mw * 0.55, my + 1.3); c.lineTo(mx + mw * 0.75, my); c.fill();
    if (o.mustache) { c.fillStyle = '#120603'; c.beginPath(); c.moveTo(mx - mw * 1.2, my - 0.2); c.quadraticCurveTo(mx, my - 2.2, mx + mw * 1.2, my - 0.2); c.quadraticCurveTo(mx + mw * 1.3, my + 0.8, mx + mw * 0.6, my + 0.2); c.quadraticCurveTo(mx, my - 0.8, mx - mw * 0.6, my + 0.2); c.quadraticCurveTo(mx - mw * 1.3, my + 0.8, mx - mw * 1.2, my - 0.2); c.fill(); }
  }
  function slippers(c, step, col, fluffy) {
    [-1, 1].forEach(sd => {
      const x = sd * (3.4 + step * 2.6 * sd);
      c.fillStyle = col; c.beginPath(); c.ellipse(x + 1, -1.2, 3.4, 1.7, 0, 0, Math.PI * 2); c.fill();
      if (fluffy) { c.fillStyle = 'rgba(255,255,255,.35)'; for (let q = 0; q < 4; q++) { c.beginPath(); c.arc(x - 1.5 + q * 1.4, -2.4 + (q % 2) * 0.4, 0.8, 0, Math.PI * 2); c.fill(); } }
    });
  }

  // Atletli Abi: dik duran böcek, beyaz kaşkorse atlet, altın zincir, kalın bıyık, el kol hareketi.
  // Tavan alçaksa (çatlaklar) ya da duvara tırmanırken dört ayak üstüne iner.
  function drawRoach(c, p, t, xm) {
    if (p.climb || p.low) return drawRoachCrawl(c, p, t, xm);
    const cx = p.x + p.w / 2, base = p.y + p.h, f = p.face || 1;
    const moving = Math.abs(p.vx) > 10;
    const step = moving ? Math.sin(t * 16) : 0;
    const bob = moving ? Math.abs(step) * 1 : Math.sin(t * 2) * 0.3;
    const talk = p.talk ? Math.abs(Math.sin(t * 18)) : 0;
    c.save();
    c.translate(cx, base - bob);
    c.scale(f, 1);
    // gölge
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(0, bob + 0.5, 8, 1.6, 0, 0, Math.PI * 2); c.fill();
    // katlanmış kanatlar (arkada)
    wings(c, -4.2, -13, 10);
    // arka bacaklar
    spikyLeg(c, [[-2.5, -8], [-5 - step * 2, -4], [-3.5 - step * 3, -1]], 1.6);
    spikyLeg(c, [[2.5, -8], [5 + step * 2, -4], [3.5 + step * 3, -1]], 1.6);
    slippers(c, step, '#8d8f93', true);
    // karın (segmentli)
    glossBody(c, 0, -11, 6.5, 7.5, '#c06a2e', '#5e2a0e');
    c.strokeStyle = 'rgba(255,200,150,.35)'; c.lineWidth = 0.6;
    for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(0, -8 + k * 2.4, 5.5 - k * 0.8, 1.6, 0, 0.15, Math.PI - 0.15); c.stroke(); }
    // orta bacaklar
    spikyLeg(c, [[-5, -12], [-9, -9], [-10, -5]], 1.2);
    spikyLeg(c, [[5, -12], [9, -9], [10.5, -5.5]], 1.2);
    // beyaz atlet
    c.save();
    c.beginPath(); c.ellipse(0, -13.5, 6.4, 8, 0, 0, Math.PI * 2); c.clip();
    c.fillStyle = '#f8f8f3'; c.fillRect(-7, -22, 14, 13);
    c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 0.5;
    for (let x = -6; x < 7; x += 1.6) { c.beginPath(); c.moveTo(x, -22); c.lineTo(x, -9); c.stroke(); }
    c.fillStyle = '#7a3a14'; c.beginPath(); c.arc(-5.6, -19.5, 2.4, 0, Math.PI * 2); c.arc(5.6, -19.5, 2.4, 0, Math.PI * 2); c.fill(); // kol oyukları
    c.fillStyle = 'rgba(0,0,0,.06)'; c.fillRect(-7, -10.5, 14, 2); // atlet altı gölge
    c.restore();
    // sırt kalkanı (kehribar kenarlı)
    pronotum(c, 0.5, -21.5, 6, 3.4);
    // altın zincir
    c.strokeStyle = '#e8b020'; c.lineWidth = 1.1;
    c.beginPath(); c.arc(0.8, -21, 4.2, Math.PI * 0.15, Math.PI * 0.85); c.stroke();
    c.fillStyle = '#ffdc5e'; c.beginPath(); c.arc(0.8, -16.6, 1.1, 0, Math.PI * 2); c.fill();
    // kollar: biri belde, biri konuşurken/dururken el sallar
    spikyLeg(c, [[-4.5, -20], [-8, -16], [-5.5, -12.5]], 1.3);
    const wave = Math.sin(t * (p.talk ? 9 : 2.5)) * (p.talk ? 4 : 1.2);
    spikyLeg(c, [[4.5, -20], [8.5, -18], [11, -22 - wave]], 1.3);
    // baş: kocaman parlak gözler, kalın bıyık, gülen ağız
    cartoonHead(c, 2, -27.5, 5.6, { light: '#8a4a1e', dark: '#3a1806', iris: '#9a5a12', iris2: '#ffcf6a', mustache: true, brow: -0.6, talk }, t);
    if (xm) {
      c.fillStyle = '#d62f3a'; c.beginPath(); c.moveTo(-3, -31.5); c.lineTo(7.5, -32.5); c.lineTo(-4, -40); c.closePath(); c.fill();
      c.fillStyle = '#fff'; c.fillRect(-3.5, -33, 11.5, 2.2); c.beginPath(); c.arc(-4, -40, 1.6, 0, Math.PI * 2); c.fill();
    }
    c.restore();
  }

  function drawRoachCrawl(c, p, t, xm) {
    const cx = p.x + p.w / 2, base = p.y + p.h, f = p.face || 1;
    c.save();
    c.translate(cx, base - 6);
    if (p.climb) c.rotate(-Math.PI / 2 * f);
    c.scale(f, 1);
    const moving = Math.abs(p.vx) > 10 || p.climb;
    const ph = t * 22;
    // bacaklar
    c.strokeStyle = '#2a1408'; c.lineWidth = 1.6; c.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const lx = -6 + i * 6, sw = moving ? Math.sin(ph + i * 2.1) * 3 : 0;
      c.beginPath(); c.moveTo(lx, 2); c.lineTo(lx - 3 + sw, 6); c.stroke();
      c.beginPath(); c.moveTo(lx + 1, 2); c.lineTo(lx + 3 - sw, 6); c.stroke();
    }
    // gövde
    const gr = c.createLinearGradient(0, -7, 0, 5);
    gr.addColorStop(0, '#a65a2a'); gr.addColorStop(1, '#4a230e');
    c.fillStyle = gr; c.beginPath(); c.ellipse(-2, -1, 11, 6.5, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(255,220,180,.35)'; c.beginPath(); c.ellipse(-9, -3.5, 3, 1.4, -0.2, 0, Math.PI * 2); c.fill();
    // beyaz atlet (göğüs kısmı)
    c.save();
    c.beginPath(); c.ellipse(-2, -1, 11, 6.5, 0, 0, Math.PI * 2); c.clip();
    c.fillStyle = '#f7f7f2'; c.fillRect(-5, -8, 11, 14);
    c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 0.6;
    for (let x = -4; x < 6; x += 2) { c.beginPath(); c.moveTo(x, -8); c.lineTo(x, 6); c.stroke(); }
    c.fillStyle = gr; c.beginPath(); c.arc(0.5, -8.5, 3.2, 0, Math.PI * 2); c.fill(); // atlet kol oyuğu
    c.restore();
    // altın zincir
    c.strokeStyle = '#f2c230'; c.lineWidth = 1.3;
    c.beginPath(); c.arc(5.5, -2.5, 3.5, Math.PI * 0.55, Math.PI * 1.45); c.stroke();
    c.fillStyle = '#ffdc5e'; c.beginPath(); c.arc(2.4, -1.4, 1.2, 0, Math.PI * 2); c.fill();
    // baş
    c.fillStyle = '#3b1d0c'; c.beginPath(); c.arc(9, -2, 5, 0, Math.PI * 2); c.fill();
    // antenler
    const wig = Math.sin(t * 6) * 2;
    c.strokeStyle = '#2a1408'; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(11, -6); c.quadraticCurveTo(15, -14 + wig, 22, -12 + wig); c.stroke();
    c.beginPath(); c.moveTo(9, -6.5); c.quadraticCurveTo(10, -16 - wig, 16, -17 - wig); c.stroke();
    // gözler (yarı kapalı, rahat bakış)
    c.fillStyle = '#fff';
    c.beginPath(); c.arc(9.5, -3.5, 2.6, 0, Math.PI * 2); c.arc(13, -3, 2.3, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#111';
    c.beginPath(); c.arc(10.4, -3.1, 1.2, 0, Math.PI * 2); c.arc(13.8, -2.6, 1.1, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#3b1d0c'; c.fillRect(7, -6.3, 8.6, 2); // göz kapağı
    // bıyık
    c.strokeStyle = '#120804'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(10, 0.6); c.quadraticCurveTo(12.5, -0.6, 15.5, 1.2); c.stroke();
    if (xm) {
      c.fillStyle = '#d62f3a'; c.beginPath(); c.moveTo(5, -6); c.lineTo(13, -6.5); c.lineTo(6, -13); c.closePath(); c.fill();
      c.fillStyle = '#fff'; c.fillRect(4.5, -7, 9, 2); c.beginPath(); c.arc(6, -13, 1.6, 0, Math.PI * 2); c.fill();
    }
    c.restore();
  }

  // Diva: topuklular üstünde salınan şık böcek; elbise, inci kolye, kirpik, ruj, el çantası, sahnede mikrofon
  function drawDiva(c, p, t, xm) {
    const cx = p.x + p.w / 2, base = p.y + p.h, f = p.face || 1;
    const moving = Math.abs(p.vx) > 10 && p.ground;
    const step = moving ? Math.sin(t * 14) : 0;
    const bob = moving ? Math.abs(step) * 1.2 : 0;
    const singing = p.sing > 0;
    const talk = (p.talk || singing) ? Math.abs(Math.sin(t * 16)) : 0;
    const sway = moving ? step * 0.05 : Math.sin(t * 1.8) * 0.025;
    const dress = xm ? '#d62f3a' : '#ff4fb0', dress2 = xm ? '#8f1630' : '#c4157a';
    c.save();
    c.translate(cx, base - bob);
    c.scale(f, 1);
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(0, bob + 0.5, 9, 1.8, 0, 0, Math.PI * 2); c.fill();
    c.rotate(sway);
    // kanatlar (arkada, elbisenin üstünden taşar)
    wings(c, -5.5, -24, 14);
    // arka ayaklar ve topuklular
    spikyLeg(c, [[-2.5, -9], [-3.5 - step * 2, -5], [-3 - step * 2.5, -1.5]], 1.8);
    spikyLeg(c, [[2.5, -9], [3.5 + step * 2, -5], [3 + step * 2.5, -1.5]], 1.8);
    slippers(c, step, '#ff8fc4', true);
    // gövde
    glossBody(c, 0, -21, 7.5, 14, '#c06a2e', '#5e2a0e');
    // elbise
    const dg = c.createLinearGradient(-8, -30, 8, -7);
    dg.addColorStop(0, dress); dg.addColorStop(1, dress2);
    c.fillStyle = dg;
    c.beginPath(); c.moveTo(-6.5, -29); c.quadraticCurveTo(0, -31, 6.5, -29); c.lineTo(11 + step, -7); c.quadraticCurveTo(0, -4, -11 + step, -7); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.moveTo(-3, -28); c.quadraticCurveTo(-6, -18, -7 + step, -8); c.lineTo(-4.5 + step, -8); c.quadraticCurveTo(-3.5, -18, -1.5, -28); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < 6; i++) { const tw = (Math.sin(t * 5 + i * 1.7) + 1) / 2; if (tw > 0.55) { c.beginPath(); c.arc(-6 + (i * 37 % 12), -25 + (i * 23 % 16), 0.9, 0, Math.PI * 2); c.fill(); } }
    if (xm) { c.fillStyle = '#fff'; c.fillRect(-7, -30, 14, 2.5); }
    // orta ayaklar
    spikyLeg(c, [[-6, -21], [-10, -18], [-11, -14]], 1.2);
    spikyLeg(c, [[6, -21], [10, -18], [11, -14]], 1.2);
    // sırt kalkanı ve inci kolye
    pronotum(c, 0.5, -32.5, 6.3, 3.4);
    c.fillStyle = '#fff';
    for (let i = 0; i < 7; i++) { const a = Math.PI * (0.2 + i * 0.1); c.beginPath(); c.arc(0.8 + Math.cos(a) * 4.6, -32 + Math.sin(a) * 3.4, 0.85, 0, Math.PI * 2); c.fill(); }
    // kollar: biri çantayı tutar, biri şarkıda mikrofonu kaldırır
    spikyLeg(c, [[-5, -31], [-9, -25], [-9, -21]], 1.4);
    c.fillStyle = '#ff9fd0'; c.strokeStyle = '#c99a2e'; c.lineWidth = 1;
    c.beginPath(); c.roundRect ? c.roundRect(-13, -21, 8, 6, 1.5) : c.rect(-13, -21, 8, 6); c.fill();
    c.beginPath(); c.arc(-9, -21, 2.6, Math.PI, 0); c.stroke();
    if (singing) {
      spikyLeg(c, [[5, -31], [9, -37], [7.5, -41]], 1.4);
      c.fillStyle = '#333'; c.fillRect(6.7, -41, 1.6, 4);
      c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(7.5, -42, 2.2, 0, Math.PI * 2); c.fill();
    } else {
      const w = p.talk ? Math.sin(t * 8) * 3 : 0;
      spikyLeg(c, [[5, -31], [9, -27 - w], [7, -23 - w * 1.5]], 1.4);
    }
    // baş: kocaman parlak gözler, uzun kirpikler, rujlu gülüş, fiyonk
    cartoonHead(c, 1.5, -40.5, 6.4, { light: '#c0662c', dark: '#5e2a0e', iris: '#6b4a1a', iris2: '#d9b36a', lashes: true, lips: '#e0245e', talk }, t);
    c.fillStyle = xm ? '#2fa86b' : '#ff4fb0';
    c.beginPath(); c.moveTo(-3, -46); c.lineTo(-7, -49); c.lineTo(-7, -43); c.closePath(); c.moveTo(-3, -46); c.lineTo(1, -49); c.lineTo(1, -43); c.closePath(); c.fill();
    if (xm) {
      c.fillStyle = '#d62f3a'; c.beginPath(); c.moveTo(-5.5, -45.5); c.lineTo(8, -47.5); c.lineTo(-8, -57); c.closePath(); c.fill();
      c.fillStyle = '#fff'; c.fillRect(-6.5, -47.5, 15, 2.6); c.beginPath(); c.arc(-8, -57, 2, 0, Math.PI * 2); c.fill();
    }
    c.restore();
  }

  // ---------------------------------------------------------------- mekânlar (akımdaki sahneler)
  const THEMES = {
    lavabo: { wall: '#e9eef2', inner: '#9fb3bf', grout: 'rgba(80,110,130,.35)', cap: '#ffffff', motif: '#5aa7d6', dot: '#d9e6ee' },
    bakkal: { wall: '#a8703f', inner: '#6e4524', grout: 'rgba(60,30,10,.4)', cap: '#d9a46a', motif: '#f2c230', dot: '#c48a4f' },
    hastane: { wall: '#b9d6c9', inner: '#6f9a88', grout: 'rgba(40,80,60,.3)', cap: '#eef6f2', motif: '#e5484d', dot: '#d5e8df' },
    otobus: { wall: '#5d6772', inner: '#363d45', grout: 'rgba(0,0,0,.3)', cap: '#9aa5b1', motif: '#f2c230', dot: '#7c8792' },
    hamam: { wall: '#1f6f86', inner: '#17485a', grout: 'rgba(255,255,255,.22)', cap: '#efe6d6', motif: '#9fe0ea', dot: '#e8a33d' },
    gala: { wall: '#7a1730', inner: '#4a0d1d', grout: 'rgba(255,210,90,.3)', cap: '#f2c230', motif: '#ffd23f', dot: '#ffd23f' },
  };
  function star(c, x, y, r1, r2) { c.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, rr = k % 2 ? r2 : r1; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.fill(); }
  function paintBackdrop(c, theme, xm) {
    const grad = (a, b) => { const g = c.createLinearGradient(0, 0, 0, WH); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
    if (theme === 'lavabo') {
      // mutfak dolabının içi: beyaz-mavi fayans, borular, deterjan şişeleri
      c.fillStyle = grad('#eef5fa', '#cfe0ea'); c.fillRect(0, 0, WW, WH);
      c.strokeStyle = 'rgba(90,140,170,.18)'; c.lineWidth = 1;
      for (let x = 0; x <= WW; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, WH); c.stroke(); }
      for (let y = 0; y <= WH; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(WW, y); c.stroke(); }
      c.fillStyle = 'rgba(90,167,214,.18)';
      for (let x = 0; x < WW; x += 64) for (let y = 0; y < WH; y += 64) c.fillRect(x + 12, y + 12, 8, 8);
      // sifon borusu
      c.strokeStyle = '#a9b4bc'; c.lineWidth = 16; c.lineCap = 'round';
      c.beginPath(); c.moveTo(250, -10); c.lineTo(250, 120); c.quadraticCurveTo(250, 160, 290, 160); c.quadraticCurveTo(330, 160, 330, 120); c.lineTo(330, 100); c.lineTo(560, 100); c.stroke();
      c.strokeStyle = '#d3dbe0'; c.lineWidth = 5; c.stroke();
      c.strokeStyle = '#a9b4bc'; c.lineWidth = 12; c.beginPath(); c.moveTo(620, -10); c.lineTo(620, 70); c.lineTo(760, 70); c.stroke();
      c.fillStyle = 'rgba(120,190,230,.6)'; c.beginPath(); c.ellipse(560, 112, 3, 5, 0, 0, Math.PI * 2); c.fill();
      // şişeler ve sünger
      [[70, '#2fa86b', 'SIVI'], [410, '#e5484d', 'ÇAMAŞIR'], [690, '#3e8ed0', 'TEMİZ']].forEach(([x, col, txt], i) => {
        c.globalAlpha = 0.28; c.fillStyle = col;
        c.beginPath(); c.roundRect ? c.roundRect(x, 260 - i * 20, 46, 90, 10) : c.rect(x, 260 - i * 20, 46, 90); c.fill();
        c.fillRect(x + 15, 242 - i * 20, 16, 20);
        c.globalAlpha = 0.45; c.fillStyle = '#fff'; c.font = 'bold 9px Nunito, sans-serif'; c.textAlign = 'center'; c.fillText(txt, x + 23, 300 - i * 20);
        c.globalAlpha = 1;
      });
    } else if (theme === 'bakkal') {
      // mahalle bakkalı: raflar, renkli paketler, tabela
      c.fillStyle = grad('#fbe7c6', '#e9c999'); c.fillRect(0, 0, WW, WH);
      const cols = ['#e5484d', '#3e8ed0', '#2fa86b', '#f2c230', '#ff7ad9', '#f08c2e'];
      for (let sy = 70; sy < WH; sy += 92) {
        c.fillStyle = 'rgba(122,79,40,.35)'; c.fillRect(0, sy, WW, 6);
        for (let x = 6, i = 0; x < WW; i++) {
          const w = 12 + (i * 7 % 14), h = 22 + (i * 13 % 26);
          c.globalAlpha = 0.33; c.fillStyle = cols[i % cols.length]; c.fillRect(x, sy - h, w, h);
          c.globalAlpha = 0.25; c.fillStyle = '#fff'; c.fillRect(x + 2, sy - h + 4, w - 4, 3);
          c.globalAlpha = 1; x += w + 3;
        }
      }
      c.fillStyle = 'rgba(46,158,91,.35)'; c.fillRect(WW / 2 - 90, 6, 180, 30);
      c.fillStyle = 'rgba(255,255,255,.8)'; c.font = 'bold 20px Fredoka, sans-serif'; c.textAlign = 'center'; c.fillText('BAKKAL', WW / 2, 29);
      c.fillStyle = 'rgba(122,79,40,.3)'; c.font = 'bold 11px Nunito, sans-serif'; c.fillText('VERESİYE DEFTERİ KAPANMIŞTIR', WW / 2, 52);
    } else if (theme === 'hastane') {
      // devlet hastanesi koridoru: yeşil yağlı boya, acil tabelası, sedye, serum askısı
      c.fillStyle = grad('#eef6f1', '#dbece3'); c.fillRect(0, 0, WW, WH);
      c.fillStyle = 'rgba(111,170,140,.35)'; c.fillRect(0, WH * 0.55, WW, WH * 0.45);
      c.fillStyle = 'rgba(60,120,90,.35)'; c.fillRect(0, WH * 0.55 - 4, WW, 4);
      c.fillStyle = 'rgba(229,72,77,.55)'; c.fillRect(60, 40, 90, 30);
      c.fillStyle = '#fff'; c.font = 'bold 18px Fredoka, sans-serif'; c.textAlign = 'center'; c.fillText('ACİL', 105, 62);
      c.fillStyle = 'rgba(229,72,77,.45)'; c.fillRect(WW - 120, 36, 10, 30); c.fillRect(WW - 130, 46, 30, 10);
      c.fillStyle = 'rgba(60,90,80,.35)'; c.font = 'bold 12px Nunito, sans-serif'; c.fillText('POLİKLİNİK  →', WW / 2, 60);
      c.fillText('DUKTUR ODASI (BOŞ)', WW / 2 + 160, 90);
      // sedye ve serum
      c.globalAlpha = 0.25; c.fillStyle = '#5b6f66';
      c.fillRect(470, 330, 120, 10); c.fillRect(480, 340, 4, 24); c.fillRect(578, 340, 4, 24);
      c.fillStyle = '#fff'; c.fillRect(472, 322, 116, 8);
      c.fillStyle = '#5b6f66'; c.fillRect(640, 250, 3, 110); c.fillRect(628, 250, 28, 3);
      c.fillStyle = '#9fd3ff'; c.fillRect(644, 254, 12, 18);
      c.globalAlpha = 1;
    } else if (theme === 'otobus') {
      // belediye otobüsü içi: büyük camlar, akan şehir, tutunma kolları, koltuklar
      c.fillStyle = grad('#dfe6ec', '#c5cfd8'); c.fillRect(0, 0, WW, WH);
      for (let x = 30; x < WW; x += 190) {
        const sky = c.createLinearGradient(0, 60, 0, 200); sky.addColorStop(0, '#9fd3ff'); sky.addColorStop(1, '#e8f6ff');
        c.fillStyle = sky; c.fillRect(x, 60, 150, 130);
        c.fillStyle = 'rgba(80,100,130,.35)';
        for (let b = 0; b < 5; b++) c.fillRect(x + 6 + b * 30, 190 - (40 + (b * 37 + x) % 60), 22, 40 + (b * 37 + x) % 60);
        c.strokeStyle = '#8a96a3'; c.lineWidth = 6; c.strokeRect(x, 60, 150, 130);
      }
      c.strokeStyle = 'rgba(120,130,140,.6)'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 40); c.lineTo(WW, 40); c.stroke();
      c.lineWidth = 2;
      for (let x = 50; x < WW; x += 70) { c.beginPath(); c.moveTo(x, 40); c.lineTo(x, 62); c.stroke(); c.beginPath(); c.arc(x, 68, 6, 0, Math.PI * 2); c.stroke(); }
      c.globalAlpha = 0.3; c.fillStyle = '#3e6ed0';
      for (let x = 20; x < WW; x += 120) { c.fillRect(x, 300, 60, 40); c.fillRect(x, 260, 14, 80); }
      c.globalAlpha = 1;
      c.fillStyle = 'rgba(229,72,77,.6)'; c.fillRect(WW - 150, 8, 120, 22);
      c.fillStyle = '#fff'; c.font = 'bold 12px Nunito, sans-serif'; c.textAlign = 'center'; c.fillText('DURAK: ÇARŞI', WW - 90, 24);
    } else if (theme === 'gala') {
      // yılbaşı galası: kadife perde, spot ışıkları
      c.fillStyle = grad('#3a0c1c', '#1a0610'); c.fillRect(0, 0, WW, WH);
      for (let i = 0; i < 4; i++) {
        const x = 120 + i * 180, g = c.createRadialGradient(x, 0, 10, x, WH * 0.6, 260);
        g.addColorStop(0, 'rgba(255,240,180,.35)'); g.addColorStop(1, 'rgba(255,240,180,0)');
        c.fillStyle = g; c.beginPath(); c.moveTo(x - 20, 0); c.lineTo(x + 20, 0); c.lineTo(x + 140, WH); c.lineTo(x - 140, WH); c.fill();
      }
      ['left', 'right'].forEach(side => {
        for (let k = 0; k < 4; k++) {
          const x = side === 'left' ? k * 18 : WW - 72 + k * 18;
          c.fillStyle = k % 2 ? '#a3122e' : '#c41a3a'; c.fillRect(x, 0, 18, WH);
        }
      });
      c.fillStyle = 'rgba(255,210,63,.8)';
      for (let i = 0; i < 22; i++) star(c, (i * 131) % WW, 30 + (i * 53) % 200, 4, 1.8);
    } else {
      // hamam: sıcak mermer, kemerler, kubbe ışıkları
      c.fillStyle = grad(xm ? '#e7eef8' : '#f6ead6', xm ? '#cfdcec' : '#e9d3b4'); c.fillRect(0, 0, WW, WH);
      c.strokeStyle = xm ? 'rgba(90,120,170,.18)' : 'rgba(150,100,60,.16)'; c.lineWidth = 3;
      for (let x = 0; x < WW; x += 96) { c.beginPath(); c.moveTo(x + 10, WH); c.lineTo(x + 10, WH * 0.45); c.arc(x + 48, WH * 0.45, 38, Math.PI, 0); c.lineTo(x + 86, WH); c.stroke(); }
      c.fillStyle = xm ? 'rgba(255,255,255,.55)' : 'rgba(255,248,215,.75)';
      for (let i = 0; i < 18; i++) star(c, (i * 157) % WW + 20, 40 + (i * 71) % 120, 7, 3.2);
    }
    const haze = c.createLinearGradient(0, 0, 0, WH);
    haze.addColorStop(0, 'rgba(255,255,255,.25)'); haze.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = haze; c.fillRect(0, 0, WW, WH);
  }

  // ---------------------------------------------------------------- çizim: sabit katman (arka plan + duvarlar)
  function buildStatic(lv, S, xm) {
    const cv = document.createElement('canvas');
    cv.width = WW * S; cv.height = WH * S;
    const c = cv.getContext('2d');
    c.scale(S, S);
    const solid = (cc, r) => r < 0 || r >= GH || cc < 0 || cc >= GW || '#pms'.includes(lv.grid[r][cc]);
    const th = THEMES[lv.L.theme] || THEMES.hamam;
    paintBackdrop(c, lv.L.theme || 'hamam', xm);

    // duvar karoları
    for (let r = 0; r < GH; r++) for (let cc = 0; cc < GW; cc++) {
      const g = lv.grid[r][cc];
      const x = cc * T, y = r * T;
      if (g === '#') {
        const exposed = !solid(cc, r - 1) || !solid(cc, r + 1) || !solid(cc - 1, r) || !solid(cc + 1, r);
        c.fillStyle = exposed ? th.wall : th.inner; c.fillRect(x, y, T, T);
        c.strokeStyle = exposed ? th.grout : 'rgba(0,0,0,.18)'; c.lineWidth = 1; c.strokeRect(x + 0.5, y + 0.5, T - 1, T - 1);
        if (exposed) {
          c.fillStyle = th.motif;
          if (lv.L.theme === 'bakkal') { c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x, y + 11, T, 1.5); c.fillStyle = th.dot; c.fillRect(x + 3, y + 4, 2, 2); c.fillRect(x + 18, y + 16, 2, 2); }
          else if (lv.L.theme === 'otobus') { c.fillStyle = th.dot; [[4, 4], [20, 4], [4, 20], [20, 20]].forEach(([dx, dy]) => { c.beginPath(); c.arc(x + dx, y + dy, 1.6, 0, Math.PI * 2); c.fill(); }); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x + 2, y + 9, 20, 2); }
          else if (lv.L.theme === 'lavabo' || lv.L.theme === 'hastane') { c.fillStyle = th.dot; c.fillRect(x + 2, y + 2, 9, 9); c.fillRect(x + 13, y + 13, 9, 9); if (lv.L.theme === 'hastane' && (cc * 7 + r * 3) % 11 === 0) { c.fillStyle = th.motif; c.fillRect(x + 10, y + 6, 4, 12); c.fillRect(x + 6, y + 10, 12, 4); } }
          else if (lv.L.theme === 'gala') { c.fillStyle = th.motif; c.globalAlpha = .55; star(c, x + 12, y + 12, 4, 1.8); c.globalAlpha = 1; }
          else {
            c.fillStyle = '#9fe0ea';
            c.beginPath(); c.arc(x + 12, y + 12, 2.2, 0, Math.PI * 2); c.fill();
            c.fillStyle = 'rgba(159,224,234,.75)';
            [[0, -6], [6, 0], [0, 6], [-6, 0]].forEach(([dx, dy]) => { c.beginPath(); c.ellipse(x + 12 + dx, y + 12 + dy, dx ? 3.2 : 1.6, dy ? 3.2 : 1.6, 0, 0, Math.PI * 2); c.fill(); });
            c.fillStyle = th.dot; [[3, 3], [21, 3], [3, 21], [21, 21]].forEach(([dx, dy]) => c.fillRect(x + dx - 1, y + dy - 1, 2, 2));
          }
        }
        if (!solid(cc, r - 1) && r > 0) {
          c.fillStyle = th.cap; c.fillRect(x, y, T, 5);
          c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(x, y + 5, T, 1);
          if (xm) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x, y + 2); c.quadraticCurveTo(x + 6, y - 5, x + 12, y - 1); c.quadraticCurveTo(x + 18, y - 6, x + T, y + 2); c.lineTo(x + T, y + 4); c.lineTo(x, y + 4); c.fill(); }
        }
      } else if (g === '-') {
        c.fillStyle = '#b07a45'; c.fillRect(x, y, T, 6);
        c.fillStyle = '#d9a46a'; c.fillRect(x, y, T, 2);
        c.fillStyle = '#7a4f28'; c.fillRect(x + 3, y + 6, 2, 4); c.fillRect(x + T - 5, y + 6, 2, 4);
        if (xm) { c.fillStyle = '#fff'; c.fillRect(x, y - 2, T, 3); }
      } else if (g === 's') {
        c.fillStyle = th.inner; c.fillRect(x, y, T, T);
        c.fillStyle = '#8d6a3c'; c.fillRect(x + 1, y, T - 2, 7);
        c.fillStyle = '#3b2a16'; for (let i = 0; i < 4; i++) c.fillRect(x + 4 + i * 5, y + 1, 2, 5);
      } else if (g === 'p' || g === 'm') {
        c.fillStyle = th.inner; c.fillRect(x, y + 10, T, T - 10);
      }
    }
    // tabelalar
    lv.signs.forEach(([sc, sr]) => {
      const x = sc * T + T / 2, y = (sr + 1) * T;
      c.fillStyle = '#7a4f28'; c.fillRect(x - 1.5, y - 22, 3, 22);
      c.fillStyle = '#f2d39b'; c.strokeStyle = '#7a4f28'; c.lineWidth = 2;
      c.beginPath(); c.roundRect ? c.roundRect(x - 9, y - 32, 18, 14, 3) : c.rect(x - 9, y - 32, 18, 14); c.fill(); c.stroke();
      c.fillStyle = '#7a4f28'; c.font = 'bold 11px Fredoka, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', x, y - 24.5);
    });
    if (xm && window.Portal && Portal.xmas) { c.setTransform(1, 0, 0, 1, 0, 0); Portal.xmas.paint(c, cv.width, cv.height, LEVELS.indexOf(lv.L) + 3); }
    return cv;
  }

  // ---------------------------------------------------------------- kapak
  function drawCover(canvas) {
    const c = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
    const bg = c.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#2a7f96'); bg.addColorStop(1, '#123b4a');
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,248,215,.8)';
    for (let i = 0; i < 9; i++) {
      const x = (i * 97) % W + 20, y = 20 + (i * 53) % 70;
      c.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, rr = (k % 2 ? 3 : 7) * W / 360; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.fill();
    }
    const s = H / 240;
    c.fillStyle = '#efe6d6'; c.fillRect(0, H * 0.78, W, H * 0.22);
    c.fillStyle = '#1f6f86'; c.fillRect(0, H * 0.8, W, H * 0.2);
    // sahne ışığı
    const sp = c.createRadialGradient(W * 0.5, H * 0.7, 10, W * 0.5, H * 0.7, H * 0.6);
    sp.addColorStop(0, 'rgba(255,240,180,.55)'); sp.addColorStop(1, 'rgba(255,240,180,0)');
    c.fillStyle = sp; c.fillRect(0, 0, W, H);
    c.save(); c.translate(W * 0.62, H * 0.78); c.scale(3.2 * s, 3.2 * s);
    drawDiva(c, { x: -8, y: -42, w: 16, h: 42, face: -1, vx: 0, sing: 1, ground: true }, 1.3, false);
    c.restore();
    c.save(); c.translate(W * 0.32, H * 0.78); c.scale(3.6 * s, 3.6 * s);
    drawRoach(c, { x: -9, y: -11, w: 18, h: 11, face: 1, vx: 0 }, 0.4, false);
    c.restore();
    c.fillStyle = '#fff'; c.font = `bold ${22 * s}px serif`; c.textAlign = 'center';
    c.fillText('♪', W * 0.78, H * 0.28); c.fillText('♫', W * 0.86, H * 0.42);
  }

  // ---------------------------------------------------------------- oyun
  function mount(host, api) {
    const KEY = api.gameStoreKey;
    const save = Object.assign({ v: 1, sound: true, music: true, voice: true, levels: {}, tutSeen: false }, api.store.get(KEY, {}));
    const persist = () => api.store.set(KEY, save);
    const rec = L => save.levels[L.id] || {};
    const normal = LEVELS.filter(L => !L.yb && !L.tut);
    const unlocked = L => L.yb || L.tut || L.free || normal.indexOf(L) === 0 || !!rec(normal[normal.indexOf(L) - 1]).cleared;
    const audio = makeAudio();
    const sfx = (n, a) => { if (save.sound) try { audio[n](a); } catch (e) { /* ses yok */ } };
    const music = withFileMusic(makeMusic(audio));
    const voice = makeVoice(save, audio);
    const touchDev = window.matchMedia && matchMedia('(pointer: coarse)').matches;

    const root = document.createElement('div');
    root.className = 'bd-root';
    host.appendChild(root);
    const cleanups = [];
    const on = (el, ev, fn, opt) => { el.addEventListener(ev, fn, opt); cleanups.push(() => el.removeEventListener(ev, fn, opt)); };

    // çevrimiçi durum
    let mode = 'local';          // 'local' | 'host' | 'guest'
    let net = null, code = '', myCh = 0, peerId = null, peerLast = 0, lastIn = null;
    let sendTimer = 0, lobbyPh = 'lobby';
    let game = null;             // açık bölüm
    let screen = 'menu';

    function modal(html, bind) {
      let m = root.querySelector('.bd-modal');
      if (!m) { m = document.createElement('div'); m.className = 'bd-modal'; root.appendChild(m); }
      m.innerHTML = `<div class="bd-card">${html}</div>`;
      m.hidden = false;
      if (bind) bind(m);
      return m;
    }
    const closeModal = () => { const m = root.querySelector('.bd-modal'); if (m) m.hidden = true; };

    // ================================================================ menüler
    function showMenu() {
      stopGame(); closeNet(); screen = 'menu'; mode = 'local';
      root.innerHTML = `
        <div class="bd-scroll"><div class="bd-menu">
          <div class="bd-hero">
            <canvas width="360" height="240" aria-hidden="true"></canvas>
            <div>
              <h2 class="bd-display">Hamam Böceği ile Diva</h2>
              <p>Böceğiz abi, makarayız! Atletli Abi dar çatlaklardan geçip duvarlara tırmanır, çantalı Diva yüksek notasıyla camları kırar. Lavabo altından bakkala, hastaneden otobüse, birbirinize kapı açarak çıkışa ulaşın.</p>
            </div>
          </div>
          <h3 class="bd-group bd-display">Nasıl oynamak istersin?</h3>
          <div class="bd-modes">
            <button class="bd-mode" data-mode="local"><span class="bd-mode-ico">🎮</span><b class="bd-display">Aynı cihazda</b><small>İki kişi tek klavye ya da tek ekran</small></button>
            <button class="bd-mode" data-mode="host"><span class="bd-mode-ico">🔗</span><b class="bd-display">Oda kur</b><small>Kodu arkadaşına söyle, o da katılsın</small></button>
            <button class="bd-mode" data-mode="join"><span class="bd-mode-ico">🔑</span><b class="bd-display">Koda katıl</b><small>Arkadaşının verdiği 4 harfli kod</small></button>
          </div>
          <p class="bd-note">Çevrimiçi oyun aynı ağda da, farklı yerlerde de çalışır: odayı kuran kodu paylaşır, öbürü kodu yazıp katılır.</p>
        </div></div>`;
      drawCover(root.querySelector('.bd-hero canvas'));
      root.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => {
        audio.unlock();
        const m = b.dataset.mode;
        if (m === 'local') { mode = 'local'; showLevels(); }
        else if (m === 'host') showHostSetup();
        else showJoin();
      }));
    }

    function levelListHTML(readOnly) {
      const total = LEVELS.reduce((s, L) => s + (rec(L).stars || 0), 0);
      const list = LEVELS.filter(L => !L.tut);
      const ordered = [...list].sort((a, b) => (b.yb ? 1 : 0) - (a.yb ? 1 : 0));
      let html = '', lastYb = null;
      ordered.forEach(L => {
        if (lastYb !== !!L.yb) { html += `${lastYb === null ? '' : '</div>'}<h3 class="bd-group bd-display">${L.yb ? '🎄 Yılbaşı bölümü <small>Baştan açık, ama en zoru!</small>' : 'Bölümler'}</h3><div class="bd-levels">`; lastYb = !!L.yb; }
        const r = rec(L), open = unlocked(L), n = normal.indexOf(L) + 1;
        html += `<button class="bd-level${L.yb ? ' yb' : ''}" data-go="${L.id}" ${open && !readOnly ? '' : 'disabled'}>
          <span class="bd-level-num bd-display">${open ? (L.yb ? '🎄' : n) : '🔒'}</span>
          <span class="bd-level-body"><b class="bd-display">${esc(L.title)}</b><small>${esc(L.diff)}</small></span>
          <span class="bd-level-side"><span class="bd-stars">${starsHTML(r.stars || 0)}</span><small>${r.best ? '⏱ ' + fmt(r.best) : open ? 'Yeni' : ''}</small></span>
        </button>`;
      });
      html += '</div>';
      const tut = LEVELS.find(L => L.tut);
      return `
        <div class="bd-total"><b>★</b> ${total} / ${list.length * 3}</div>
        <button class="bd-tutcard${save.tutSeen ? '' : ' fresh'}" data-go="${tut.id}" ${readOnly ? 'disabled' : ''}><span class="bd-tutico">🎓</span><span><b class="bd-display">Nasıl oynanır?</b><small>${save.tutSeen ? 'Eğitim bölümü · tamamlandı ✓' : 'İlk kez mi oynuyorsunuz? Buradan başlayın!'}</small></span><span class="bd-tutgo">▶</span></button>
        ${html}`;
    }

    function controlsHTML() {
      if (mode === 'local') return touchDev
        ? '<p class="bd-keys">Telefonu yan çevirin. Sol taraftaki tuşlar 🪳 Abi\'yi, sağ taraftakiler 💅 Diva\'yı yönetir.</p>'
        : '<p class="bd-keys">🪳 Abi: <kbd>A</kbd> <kbd>D</kbd> yürü, <kbd>W</kbd> zıpla, <kbd>S</kbd> eylem · 💅 Diva: <kbd>←</kbd> <kbd>→</kbd> yürü, <kbd>↑</kbd> zıpla, <kbd>↓</kbd> şarkı / eylem</p>';
      return touchDev ? '' : '<p class="bd-keys">Ok tuşları ya da <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> ile yürü ve zıpla. <kbd>↓</kbd>, <kbd>S</kbd> ya da <kbd>E</kbd>: eylem (Diva için şarkı).</p>';
    }

    function showLevels() {
      stopGame(); screen = 'levels';
      const online = mode !== 'local';
      root.innerHTML = `
        <div class="bd-scroll"><div class="bd-menu">
          <div class="bd-bar">
            <button class="bd-back" data-act="back">‹ ${online ? 'Odadan çık' : 'Geri'}</button>
            ${online ? `<span class="bd-pill">🟢 Oda <b>${esc(code)}</b> · Sen: ${CH[myCh].emoji} ${CH[myCh].short}</span>` : ''}
          </div>
          <h2 class="bd-display bd-h">${mode === 'local' ? 'Aynı cihazda' : 'Bölüm seç'}</h2>
          ${controlsHTML()}
          ${levelListHTML(false)}
          <div class="bd-foot"><button class="bd-link" data-act="reset">İlerlemeyi sıfırla</button></div>
        </div></div>`;
      root.querySelector('[data-act="back"]').addEventListener('click', showMenu);
      root.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => startLevel(LEVELS.find(L => L.id === b.dataset.go))));
      root.querySelector('[data-act="reset"]').addEventListener('click', () => modal(`<h3 class="bd-display">Sıfırlansın mı?</h3><p>Tüm yıldızlar ve süreler silinir.</p>
        <div class="bd-actions"><button class="bd-btn alt" data-m="no">Vazgeç</button><button class="bd-btn" data-m="yes">Sıfırla</button></div>`, m => {
        m.querySelector('[data-m="no"]').onclick = closeModal;
        m.querySelector('[data-m="yes"]').onclick = () => { save.levels = {}; save.tutSeen = false; persist(); closeModal(); showLevels(); };
      }));
      if (mode === 'host') lobbyPh = 'lobby';
    }

    // ---------------- oda kur
    function showHostSetup() {
      screen = 'hostsetup';
      root.innerHTML = `
        <div class="bd-scroll"><div class="bd-menu bd-narrow">
          <div class="bd-bar"><button class="bd-back" data-act="back">‹ Geri</button></div>
          <h2 class="bd-display bd-h">Oda kur</h2>
          <p>Önce karakterini seç. Arkadaşın öbür karakterle oynayacak.</p>
          <div class="bd-pick">
            <button class="bd-chr" data-ch="0"><canvas width="160" height="110"></canvas><b class="bd-display">Atletli Abi</b><small>Dar çatlaklardan geçer, duvarlara tırmanır. Çamur umurunda değil, böcek ilacından korkar.</small></button>
            <button class="bd-chr" data-ch="1"><canvas width="160" height="110"></canvas><b class="bd-display">Diva</b><small>Yüksek zıplar, notasıyla cam kırar, mikrofonları açar. "Bana ilaç işlemez, ben divayım" der ama çamura basamaz.</small></button>
          </div>
        </div></div>`;
      paintPick();
      root.querySelector('[data-act="back"]').addEventListener('click', showMenu);
      root.querySelectorAll('[data-ch]').forEach(b => b.addEventListener('click', () => { myCh = +b.dataset.ch; openHost(); }));
    }
    function paintPick() {
      root.querySelectorAll('.bd-chr canvas').forEach((cv, i) => {
        const c = cv.getContext('2d');
        const g = c.createLinearGradient(0, 0, 0, cv.height); g.addColorStop(0, '#f6ead6'); g.addColorStop(1, '#e2c9a4');
        c.fillStyle = g; c.fillRect(0, 0, cv.width, cv.height);
        c.fillStyle = '#1f6f86'; c.fillRect(0, cv.height - 16, cv.width, 16);
        c.save(); c.translate(cv.width / 2, cv.height - 16);
        if (i === 0) { c.scale(2.6, 2.6); drawRoach(c, { x: -9, y: -11, w: 18, h: 11, face: 1, vx: 0 }, 0.5, xmasOn()); }
        else { c.scale(1.6, 1.6); drawDiva(c, { x: -8, y: -42, w: 16, h: 42, face: 1, vx: 0, sing: 0, ground: true }, 0.5, xmasOn()); }
        c.restore();
      });
    }

    async function openHost() {
      screen = 'hostwait';
      root.innerHTML = `
        <div class="bd-scroll"><div class="bd-menu bd-narrow">
          <div class="bd-bar"><button class="bd-back" data-act="back">‹ Vazgeç</button></div>
          <h2 class="bd-display bd-h">Oda kuruluyor…</h2>
          <div class="bd-code" aria-live="polite"><span class="bd-spin"></span></div>
          <p class="bd-wait">Bir saniye.</p>
        </div></div>`;
      root.querySelector('[data-act="back"]').addEventListener('click', showMenu);
      try {
        const r = await NET.host();
        if (screen !== 'hostwait') { r.net.close(); return; }
        net = r.net; code = r.code; mode = 'host'; peerId = null;
        bindNet();
        root.querySelector('.bd-h').textContent = 'Oda hazır!';
        root.querySelector('.bd-code').innerHTML = code.split('').map(ch => `<span>${ch}</span>`).join('');
        root.querySelector('.bd-wait').innerHTML = `Arkadaşın <b>Koda katıl</b> deyip bu kodu yazsın. Sen ${CH[myCh].emoji} <b>${CH[myCh].name}</b>, o ${CH[1 - myCh].emoji} <b>${CH[1 - myCh].name}</b> olacak.<br><span class="bd-dots">Arkadaşın bekleniyor</span>${net.kind === 'room' ? '<br><small>Arkadaşının bu sayfayı açabilmesi için sayfanın onunla paylaşılmış olması gerekir.</small>' : ''}`;
      } catch (e) {
        if (screen !== 'hostwait') return;
        root.querySelector('.bd-h').textContent = 'Oda kurulamadı';
        root.querySelector('.bd-code').innerHTML = '😕';
        root.querySelector('.bd-wait').innerHTML = `${esc(e.message || 'Bağlantı kurulamadı.')}<br><small>Aynı cihazda iki kişi oynamayı deneyebilirsin.</small>`;
      }
    }

    // ---------------- koda katıl
    function showJoin(err) {
      screen = 'join';
      root.innerHTML = `
        <div class="bd-scroll"><div class="bd-menu bd-narrow">
          <div class="bd-bar"><button class="bd-back" data-act="back">‹ Geri</button></div>
          <h2 class="bd-display bd-h">Koda katıl</h2>
          <p>Arkadaşının ekranındaki 4 harfli kodu yaz.</p>
          <form class="bd-join"><input maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="KOD" aria-label="Oda kodu" inputmode="text"><button class="bd-btn" type="submit">Katıl</button></form>
          <p class="bd-err" ${err ? '' : 'hidden'}>${esc(err || '')}</p>
        </div></div>`;
      const inp = root.querySelector('input');
      inp.addEventListener('input', () => { inp.value = NET.cleanCode(inp.value); });
      setTimeout(() => inp.focus(), 50);
      root.querySelector('[data-act="back"]').addEventListener('click', showMenu);
      root.querySelector('form').addEventListener('submit', e => { e.preventDefault(); if (inp.value.length === 4) doJoin(inp.value); });
    }
    async function doJoin(c) {
      screen = 'joining';
      const btn = root.querySelector('.bd-join button'); btn.disabled = true; btn.textContent = 'Bağlanıyor…';
      root.querySelector('.bd-err').hidden = true;
      try {
        const r = await NET.join(c);
        if (screen !== 'joining') { r.net.close(); return; }
        net = r.net; code = r.code; mode = 'guest'; peerId = null;
        bindNet();
        sendState();
        // ev sahibini bekle
        const t0 = Date.now();
        while (!peerId && Date.now() - t0 < 9000 && screen === 'joining') { sendState(); await new Promise(r => setTimeout(r, 250)); }
        if (screen !== 'joining') return;
        if (!peerId) { closeNet(); showJoin('Bu kodla açık bir oda bulunamadı. Kodu kontrol et.'); return; }
        showGuestLobby();
      } catch (e) {
        closeNet();
        if (screen === 'joining') showJoin(e.message || 'Bağlantı kurulamadı.');
      }
    }
    function showGuestLobby() {
      stopGame(); screen = 'guestlobby';
      root.innerHTML = `
        <div class="bd-scroll"><div class="bd-menu">
          <div class="bd-bar"><button class="bd-back" data-act="back">‹ Odadan çık</button><span class="bd-pill">🟢 Oda <b>${esc(code)}</b> · Sen: ${CH[myCh].emoji} ${CH[myCh].short}</span></div>
          <h2 class="bd-display bd-h">Bağlandın! 🎉</h2>
          <p class="bd-wait"><span class="bd-dots">Arkadaşın bölüm seçiyor</span></p>
          ${controlsHTML()}
          ${levelListHTML(true)}
        </div></div>`;
      root.querySelector('[data-act="back"]').addEventListener('click', showMenu);
    }

    // ================================================================ ağ
    function closeNet() {
      if (net) { try { net.close(); } catch (e) { /* yok */ } }
      net = null; peerId = null; lastIn = null;
    }
    function bindNet() {
      const myNet = net;
      net.onMsg((o, from) => {
        if (net !== myNet || !o || o.v !== 1) return;
        if (o.full && mode === 'guest') { closeNet(); showJoin('Bu oda dolu. Başka bir kod dene.'); return; }
        if (mode === 'host') {
          if (o.r !== 'g') return;
          if (peerId && from !== peerId) return; // fazladan katılan
          if (!peerId) { peerId = from; sfx('join'); onPartner(); }
          lastIn = o; peerLast = performance.now();
          onGuestMsg(o);
        } else if (mode === 'guest') {
          if (o.r !== 'h') return;
          if (peerId && from !== peerId) return;
          if (!peerId) { peerId = from; myCh = 1 - (o.hc | 0); sfx('join'); }
          lastIn = o; peerLast = performance.now();
          onHostMsg(o);
        }
      });
      net.onLeave(from => {
        if (net !== myNet || from !== peerId) return;
        partnerLeft();
      });
    }
    function partnerLeft() {
      if (mode === 'host') {
        peerId = null; lastIn = null;
        stopGame();
        modal(`<h3 class="bd-display">Arkadaşın ayrıldı 😢</h3><p>Oda <b>${esc(code)}</b> hâlâ açık. Tekrar katılabilir.</p><div class="bd-actions"><button class="bd-btn alt" data-m="menu">Ana menü</button><button class="bd-btn" data-m="wait">Bekle</button></div>`, m => {
          m.querySelector('[data-m="menu"]').onclick = () => { closeModal(); showMenu(); };
          m.querySelector('[data-m="wait"]').onclick = () => { closeModal(); showHostWaiting(); };
        });
      } else if (mode === 'guest') {
        stopGame(); closeNet();
        modal(`<h3 class="bd-display">Bağlantı koptu</h3><p>Arkadaşın odadan ayrıldı ya da bağlantı kesildi.</p><div class="bd-actions"><button class="bd-btn" data-m="menu">Ana menü</button></div>`, m => {
          m.querySelector('[data-m="menu"]').onclick = () => { closeModal(); showMenu(); };
        });
      }
    }
    function showHostWaiting() {
      screen = 'hostwait';
      root.innerHTML = `
        <div class="bd-scroll"><div class="bd-menu bd-narrow">
          <div class="bd-bar"><button class="bd-back" data-act="back">‹ Odayı kapat</button></div>
          <h2 class="bd-display bd-h">Oda açık</h2>
          <div class="bd-code">${code.split('').map(ch => `<span>${ch}</span>`).join('')}</div>
          <p class="bd-wait"><span class="bd-dots">Arkadaşın bekleniyor</span></p>
        </div></div>`;
      root.querySelector('[data-act="back"]').addEventListener('click', showMenu);
    }
    function onPartner() {
      if (screen === 'hostwait') showLevels();
    }

    // durumu yolla (saniyede ~20)
    function sendState() {
      if (!net) return;
      const o = { v: 1, r: mode === 'host' ? 'h' : 'g' };
      if (mode === 'host') {
        o.hc = myCh;
        o.ph = game ? (game.won ? 'win' : 'play') : 'lobby';
        o.un = LEVELS.filter(unlocked).map(L => L.id);
        if (game) o.w = worldSnapshot();
      }
      if (game) {
        const p = game.pl[myCh];
        o.p = [Math.round(p.x), Math.round(p.y), Math.round(p.vx), Math.round(p.vy), p.face, p.climb ? 1 : 0, p.ground ? 1 : 0, p.sing > 0 ? 1 : 0];
        o.run = game.run; o.id = game.L.id;
        if (mode === 'guest') {
          o.a = game.acts; o.cl = game.myItems.join(','); o.dd = game.deaths; o.dr = game.dr || '';
        }
      }
      net.send(o);
    }

    function worldSnapshot() {
      const g = game, lv = g.lv;
      return {
        id: g.L.id, run: g.run, t: Math.round(g.t * 100) / 100,
        tr: lv.trig.map(t => t.on ? 1 : 0).join(''),
        go: lv.gates.map(x => Math.round(x.o * 100)),
        gl: lv.glass.map(x => x.broken ? 1 : 0).join(''),
        it: lv.items.map(x => x.got ? 1 : 0).join(''),
        msg: g.msgSeq ? [g.msgSeq, g.msgText] : 0,
        st: g.won ? g.won : 0,
      };
    }

    // ev sahibi: misafirden gelen
    function onGuestMsg(o) {
      if (!game || o.id !== game.L.id || o.run !== game.run || !o.p) return;
      const rp = game.pl[1 - myCh];
      applyRemote(rp, o.p);
      // eylemler
      if ((o.a | 0) > game.seenActs) { game.seenActs = o.a | 0; doAction(rp); }
      // toplananlar
      if (o.cl) String(o.cl).split(',').forEach(s => { const it = game.lv.items[+s]; if (it && !it.got && it.t === CH[rp.ch].item) collect(it, rp, true); });
      if ((o.dd | 0) > game.seenDeaths) { game.seenDeaths = o.dd | 0; die(rp, o.dr || 'x'); }
    }
    // misafir: ev sahibinden gelen
    function onHostMsg(o) {
      myCh = 1 - (o.hc | 0);
      if (o.ph === 'lobby' || !o.w) {
        if (game) { stopGame(); showGuestLobby(); }
        else if (screen !== 'guestlobby') showGuestLobby();
        return;
      }
      const w = o.w;
      const L = LEVELS.find(x => x.id === w.id);
      if (!L) return;
      if (!game || game.L.id !== w.id) startLevel(L, true);
      if (w.run !== game.run) { game.run = w.run; resetRun(true); }
      // dünya
      const lv = game.lv;
      game.tNet = w.t; game.tNetAt = performance.now();
      lv.trig.forEach((t, i) => { t.on = w.tr[i] === '1'; });
      lv.gates.forEach((g, i) => { g.target = (w.go[i] || 0) / 100; });
      lv.glass.forEach((g, i) => { const b = w.gl[i] === '1'; if (b && !g.broken) breakGlass(g, true); });
      lv.items.forEach((it, i) => { const got = w.it[i] === '1'; if (got && !it.got) { it.got = true; burst(it.x, it.y, it.t === 'k' ? '#e8a33d' : '#ff6ad5', 8); if (it.t === CH[myCh].item) sfx('item', myCh); } });
      if (w.msg && w.msg[0] !== game.msgSeen) { game.msgSeen = w.msg[0]; toast(w.msg[1]); }
      const rp = game.pl[1 - myCh];
      if (o.p && o.run === game.run) applyRemote(rp, o.p);
      if (w.st && !game.won) { game.won = w.st; showWin(); }
      if (!w.st && game.won) { game.won = null; closeModal(); }
    }
    function applyRemote(p, a) {
      p.tx = a[0]; p.ty = a[1]; p.vx = a[2]; p.vy = a[3]; p.face = a[4] || 1; p.climb = !!a[5]; p.ground = !!a[6];
      if (a[7] && !(p.sing > 0)) { p.sing = 0.6; singFx(p); }
      if (p.x === undefined || Math.hypot(p.tx - p.x, p.ty - p.y) > 120) { p.x = p.tx; p.y = p.ty; }
    }

    // ================================================================ bölüm
    function newPlayer(ch, sp) {
      const d = CH[ch];
      return { ch, w: d.w, h: d.h, x: sp.c * T + (T - d.w) / 2, y: (sp.r + 1) * T - d.h, vx: 0, vy: 0, face: 1, ground: false, climb: false, coyote: 0, jbuf: 0, sing: 0, singCd: 0, alive: true, atExit: false, remote: false };
    }

    function startLevel(L, fromNet) {
      if (mode === 'guest' && !fromNet) return;
      stopGame(); closeModal();
      screen = 'play';
      const lv = parse(L);
      const xm = xmasOn() || !!L.yb;
      game = {
        L, lv, xm, run: 0, t: 0, won: null, dead: 0, deadMsg: '', acts: 0, seenActs: 0, deaths: 0, seenDeaths: 0,
        myItems: [], msgSeq: 0, msgText: '', msgSeen: 0, tNet: 0, tNetAt: 0, parts: [], notes: [], raf: 0, last: 0, acc: 0,
        pl: [newPlayer(0, lv.spawn[0]), newPlayer(1, lv.spawn[1])],
        input: [blankIn(), blankIn()], signShown: -1, tipUntil: 0,
        static: null, cam: { x: WW / 2, y: WH / 2 },
      };
      if (mode !== 'local') game.pl[1 - myCh].remote = true;
      lv.gates.forEach(g => { g.target = 0; });
      buildPlayUI();
      game.static = buildStatic(lv, 2, xm);
      if (L.tip) { showSign('💡 ' + L.tip); game.tipUntil = performance.now() + 7000; }
      game.bub = [null, null]; game.sayQ = []; game.sayCd = [0, 0]; game.idleAt = performance.now() + 18000; game.prev = null;
      (L.say || []).forEach(([ch, text], i) => game.sayQ.push({ at: performance.now() + 900 + i * 3000, ch, text }));
      if (save.music && save.sound) music.start();
      game.raf = requestAnimationFrame(frame);
    }

    function resetRun(fromNet) {
      const g = game, lv = g.lv;
      const L = g.L;
      const fresh = parse(L);
      lv.trig.forEach((t, i) => { t.on = false; });
      lv.gates.forEach((x, i) => { x.o = 0; x.view = 0; x.target = 0; });
      lv.glass.forEach(x => { x.broken = false; });
      lv.items.forEach(x => { x.got = false; });
      g.pl = [newPlayer(0, fresh.spawn[0]), newPlayer(1, fresh.spawn[1])];
      if (mode !== 'local') g.pl[1 - myCh].remote = true;
      g.t = 0; g.dead = 0; g.won = null; g.myItems = []; g.parts = [];
      if (!fromNet) g.run++;
      if (mode === 'host') { g.seenActs = lastIn && lastIn.a ? lastIn.a | 0 : g.seenActs; g.seenDeaths = lastIn && lastIn.dd ? lastIn.dd | 0 : g.seenDeaths; }
      closeModal();
    }

    function stopGame() {
      music.stop(); voice.stop();
      if (game) { cancelAnimationFrame(game.raf); game = null; }
    }

    const blankIn = () => ({ l: 0, r: 0, j: 0, a: 0, jp: 0, ap: 0 });

    // ---------------- oyun ekranı
    function buildPlayUI() {
      const L = game.L;
      const items = { k: game.lv.items.filter(i => i.t === 'k').length, n: game.lv.items.filter(i => i.t === 'n').length };
      game.itemTotal = items;
      const online = mode !== 'local';
      const pads = mode === 'local'
        ? `<div class="bd-pad left" data-p="0"><div class="bd-padrow"><button data-k="l">◀</button><button data-k="r">▶</button></div><div class="bd-padrow"><button data-k="j">⤒</button><button data-k="a">✋</button></div><span class="bd-padtag">🪳</span></div>
           <div class="bd-pad right" data-p="1"><div class="bd-padrow"><button data-k="l">◀</button><button data-k="r">▶</button></div><div class="bd-padrow"><button data-k="j">⤒</button><button data-k="a">🎤</button></div><span class="bd-padtag">💅</span></div>`
        : `<div class="bd-pad left" data-p="${myCh}"><div class="bd-padrow"><button data-k="l">◀</button><button data-k="r">▶</button></div></div>
           <div class="bd-pad right" data-p="${myCh}"><div class="bd-padrow"><button data-k="a">${myCh ? '🎤' : '✋'}</button><button data-k="j">⤒</button></div></div>`;
      root.innerHTML = `
        <div class="bd-play${touchDev ? ' touch' : ''}${mode === 'local' ? ' local' : ''}">
          <canvas class="bd-cv"></canvas>
          <div class="bd-hud">
            <button class="bd-ib" data-act="menu" title="Bölümler" aria-label="Bölümler">☰</button>
            <span class="bd-title bd-display">${esc(L.title)}</span>
            <span class="bd-stat" data-s="time">0:00</span>
            <span class="bd-stat" data-s="k">🍞 0/${items.k}</span>
            <span class="bd-stat" data-s="n">🎵 0/${items.n}</span>
            ${online ? `<span class="bd-stat bd-net" data-s="net" title="Oda ${esc(code)}">🟢 ${esc(code)}</span>` : ''}
            <button class="bd-ib" data-act="restart" title="Baştan başla" aria-label="Baştan başla" ${mode === 'guest' ? 'hidden' : ''}>⟲</button>
            <button class="bd-ib" data-act="music" title="Müzik" aria-label="Müzik" aria-pressed="${save.music}">${save.music ? '🎶' : '🔇'}</button>
            <button class="bd-ib" data-act="voice" title="Replikleri sesli oku" aria-label="Replikleri sesli oku" aria-pressed="${save.voice}">${save.voice ? '🗣️' : '🤐'}</button>
            <button class="bd-ib" data-act="sound" title="Ses efektleri" aria-label="Ses efektleri">${save.sound ? '🔊' : '🔈'}</button>
          </div>
          <div class="bd-sign" hidden></div>
          <div class="bd-toast" hidden></div>
          <div class="bd-touchpads">${pads}</div>
          <div class="bd-rotate">📱↻ Telefonu yan çevirirsen daha rahat oynarsın</div>
        </div>`;
      const cv = root.querySelector('.bd-cv');
      game.cv = cv; game.ctx = cv.getContext('2d');
      game.hud = { time: root.querySelector('[data-s="time"]'), k: root.querySelector('[data-s="k"]'), n: root.querySelector('[data-s="n"]'), net: root.querySelector('[data-s="net"]') };
      root.querySelector('[data-act="menu"]').addEventListener('click', () => {
        if (mode === 'guest') { modal(`<h3 class="bd-display">Odadan çıkılsın mı?</h3><p>Arkadaşının oyunu da durur.</p><div class="bd-actions"><button class="bd-btn alt" data-m="no">Vazgeç</button><button class="bd-btn" data-m="yes">Çık</button></div>`, m => { m.querySelector('[data-m="no"]').onclick = closeModal; m.querySelector('[data-m="yes"]').onclick = () => { closeModal(); showMenu(); }; }); return; }
        showLevels();
      });
      root.querySelector('[data-act="restart"]').addEventListener('click', () => { if (mode !== 'guest') { resetRun(); flashMsg('Baştan başladınız'); } });
      root.querySelector('[data-act="sound"]').addEventListener('click', e => { save.sound = !save.sound; persist(); e.currentTarget.textContent = save.sound ? '🔊' : '🔈'; if (!save.sound) music.stop(); else if (save.music) music.start(); });
      root.querySelector('[data-act="music"]').addEventListener('click', e => { audio.unlock(); save.music = !save.music; persist(); e.currentTarget.textContent = save.music ? '🎶' : '🔇'; e.currentTarget.setAttribute('aria-pressed', save.music); if (save.music && save.sound) music.start(); else music.stop(); });
      root.querySelector('[data-act="voice"]').addEventListener('click', e => { save.voice = !save.voice; persist(); e.currentTarget.textContent = save.voice ? '🗣️' : '🤐'; e.currentTarget.setAttribute('aria-pressed', save.voice); if (!save.voice) voice.stop(); else say(1, 'Sesim açıldı, ben divayım!', true); });
      // dokunmatik tuşlar
      root.querySelectorAll('.bd-pad button').forEach(b => {
        const pi = +b.closest('.bd-pad').dataset.p, k = b.dataset.k;
        const down = e => { e.preventDefault(); audio.unlock(); if (!game) return; const I = game.input[pi]; if (!I[k]) { if (k === 'j') I.jp = 1; if (k === 'a') I.ap = 1; } I[k] = 1; b.classList.add('on'); };
        const up = e => { e.preventDefault(); if (!game) return; game.input[pi][k] = 0; b.classList.remove('on'); };
        b.addEventListener('pointerdown', down); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up);
        b.addEventListener('contextmenu', e => e.preventDefault());
      });
    }

    function showSign(text) {
      const el = root.querySelector('.bd-sign'); if (!el) return;
      if (!text) { el.hidden = true; return; }
      el.textContent = text; el.hidden = false;
    }
    let toastT = 0;
    function toast(text) {
      const el = root.querySelector('.bd-toast'); if (!el) return;
      el.textContent = text; el.hidden = false; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
      clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 1800);
    }
    function flashMsg(text) { toast(text); if (mode === 'host' && game) { game.msgSeq++; game.msgText = text; } }

    // ---------------- klavye
    const KEYS_LOCAL = {
      KeyA: [0, 'l'], KeyD: [0, 'r'], KeyW: [0, 'j'], KeyS: [0, 'a'], KeyE: [0, 'a'], KeyF: [0, 'a'],
      ArrowLeft: [1, 'l'], ArrowRight: [1, 'r'], ArrowUp: [1, 'j'], ArrowDown: [1, 'a'], Enter: [1, 'a'], ShiftRight: [1, 'a'],
    };
    const KEYS_NET = {
      KeyA: 'l', KeyD: 'r', KeyW: 'j', KeyS: 'a', KeyE: 'a', ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'j', ArrowDown: 'a', Space: 'j', Enter: 'a', KeyX: 'a',
    };
    function keyMap(code) {
      if (mode === 'local') return KEYS_LOCAL[code] || null;
      const k = KEYS_NET[code]; return k ? [myCh, k] : null;
    }
    on(window, 'keydown', e => {
      if (!game || screen !== 'play') return;
      if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
      const m = keyMap(e.code); if (!m) { if (e.code === 'KeyR' && mode !== 'guest' && !game.won) { resetRun(); flashMsg('Baştan başladınız'); } return; }
      e.preventDefault();
      audio.unlock();
      const I = game.input[m[0]];
      if (!I[m[1]] && !e.repeat) { if (m[1] === 'j') I.jp = 1; if (m[1] === 'a') I.ap = 1; }
      I[m[1]] = 1;
    });
    on(window, 'keyup', e => {
      if (!game) return;
      const m = keyMap(e.code); if (!m) return;
      game.input[m[0]][m[1]] = 0;
    });
    on(window, 'blur', () => { if (game) game.input = [blankIn(), blankIn()]; });

    // ================================================================ fizik
    function tileSolid(c, r) {
      if (c < 0 || c >= GW || r < 0 || r >= GH) return true;
      const g = game.lv.grid[r][c];
      if (g === '#' || g === 'p' || g === 'm' || g === 's') return true;
      if (g === 'G') return !game.lv.glass[game.lv.glassId[r][c]].broken;
      return false;
    }
    function hitsSolid(x, y, w, h) {
      const c0 = Math.floor(x / T), c1 = Math.floor((x + w - 1) / T), r0 = Math.floor(y / T), r1 = Math.floor((y + h - 1) / T);
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (tileSolid(c, r)) return true;
      const box = { x, y, w, h };
      for (const g of game.lv.gates) { const R = g.rect; if (R && overlap(box, R)) return true; }
      return false;
    }
    // aşağı inerken ince raf ya da köprü üstüne denk gelme
    function landsOnPlatform(x, y, w, h) {
      const bottom = y + h - 1;
      if (bottom % T !== 0) return false;
      const r = bottom / T, c0 = Math.floor(x / T), c1 = Math.floor((x + w - 1) / T);
      if (r < 0 || r >= GH) return false;
      for (let c = c0; c <= c1; c++) if (game.lv.grid[r][c] === '-') return true;
      return false;
    }
    function updateGateRects() { game.lv.gates.forEach(g => { g.rect = gateRect(g, g.o); }); }

    function moveX(p, dx) {
      const s = Math.sign(dx); let n = Math.abs(dx), hit = false;
      p.fx = (p.fx || 0) + n - Math.floor(n); n = Math.floor(n); if (p.fx >= 1) { n++; p.fx -= 1; }
      while (n-- > 0) { if (hitsSolid(p.x + s, p.y, p.w, p.h)) { hit = true; break; } p.x += s; }
      return hit;
    }
    function moveY(p, dy) {
      const s = Math.sign(dy); let n = Math.abs(dy), hit = false;
      p.fy = (p.fy || 0) + n - Math.floor(n); n = Math.floor(n); if (p.fy >= 1) { n++; p.fy -= 1; }
      while (n-- > 0) {
        if (hitsSolid(p.x, p.y + s, p.w, p.h) || (s > 0 && landsOnPlatform(p.x, p.y + s, p.w, p.h))) { hit = true; break; }
        p.y += s;
      }
      return hit;
    }
    const onSolidBelow = p => hitsSolid(p.x, p.y + 1, p.w, p.h) || landsOnPlatform(p.x, p.y + 1, p.w, p.h);

    function stepPlayer(p, I, dt) {
      const d = CH[p.ch];
      const dir = (I.r ? 1 : 0) - (I.l ? 1 : 0);
      if (dir) p.face = dir;
      p.vx = approach(p.vx, dir * d.speed, (p.ground ? 2600 : 1700) * dt);
      if (I.jp) { p.jbuf = 0.12; I.jp = 0; }
      p.jbuf = Math.max(0, p.jbuf - dt);
      // Böcek: duvara doğru basınca tırman
      const wasClimb = p.climb;
      p.climb = false;
      if (p.ch === 0 && dir && hitsSolid(p.x + dir, p.y + 2, p.w, p.h - 4)) {
        p.climb = true; p.vy = -d.climb; p.coyote = 0.1;
      }
      if (wasClimb && !p.climb && dir && !p.ground) p.vy = Math.min(p.vy, -240); // kenardan üste atla
      if (!p.climb) p.vy = Math.min(MAXFALL, p.vy + G * dt);
      if (p.ground) p.coyote = 0.09; else p.coyote = Math.max(0, p.coyote - dt);
      if (p.jbuf > 0 && (p.coyote > 0 || p.climb)) {
        p.vy = -d.jump; p.jbuf = 0; p.coyote = 0; p.ground = false;
        if (p.climb) { p.vx = -dir * d.speed; p.climb = false; }
        sfx('jump', p.ch);
      }
      if (!I.j && p.vy < -220 && !p.climb) p.vy += G * dt * 1.4; // kısa zıplama
      if (moveX(p, p.vx * dt)) p.vx = 0;
      const hitY = moveY(p, p.vy * dt);
      if (hitY) { if (p.vy > 0) p.ground = true; p.vy = 0; }
      else p.ground = onSolidBelow(p) && p.vy >= 0;
      if (p.ground && p.vy > 0) p.vy = 0;
      // eylem
      if (I.ap) { I.ap = 0; actionPressed(p); }
      p.sing = Math.max(0, p.sing - dt); p.singCd = Math.max(0, p.singCd - dt);
    }

    // bir kapı/asansör hareket edince üstündekileri taşı, içine girenleri it
    function moveGates(dt, smooth) {
      const lv = game.lv;
      for (const g of lv.gates) {
        const prevRect = gateRect(g, g.o);
        let target = smooth ? g.target : (lv.trig.find(t => t.id === g.trig) || {}).on ? 1 : 0;
        const sp = g.kind === 'lift' ? LIFT_TILES_S * T / Math.abs(g.dy || T) : g.kind === 'bridge' ? BRIDGE_SPEED : GATE_SPEED;
        let no = approach(g.o, target, sp * dt * (smooth ? 1.15 : 1));
        if (smooth && Math.abs(no - target) > 0.35) no = target;
        if (no === g.o) { g.rect = prevRect; continue; }
        const newRect = gateRect(g, no);
        const players = game.pl.filter(p => p.alive && p.x !== undefined);
        if (g.kind === 'lift') {
          const dy = newRect.y - prevRect.y;
          // üstünde duranları taşı
          const riders = players.filter(p => !p.remote && p.x < prevRect.x + prevRect.w && p.x + p.w > prevRect.x && Math.abs(p.y + p.h - prevRect.y) <= 1);
          g.o = no; g.rect = newRect;
          riders.forEach(p => { if (dy < 0) { g.rect = null; moveY(p, dy); g.rect = newRect; } else moveY(p, dy); p.ground = true; });
          // içine girenleri yukarı it
          players.forEach(p => {
            if (p.remote || !overlap(p, newRect)) return;
            const ny = newRect.y - p.h;
            g.rect = null;
            if (!hitsSolid(p.x, ny, p.w, p.h)) p.y = ny;
            g.rect = newRect;
          });
          if (!smooth && players.some(p => !p.remote && overlap(p, newRect))) { g.o = approach(no, g.o, 1); g.rect = prevRect; }
        } else {
          // kapı/köprü bir oyuncunun içine kapanmaz
          if (newRect && players.some(p => overlap(p, newRect)) && (!prevRect || newRect.h > prevRect.h || g.kind === 'bridge')) { g.rect = prevRect; continue; }
          g.o = no; g.rect = newRect;
        }
      }
    }

    // ---------------- tetikleyiciler, eylemler
    const cellRect = (c, r, pad = 0) => ({ x: c * T - pad, y: r * T - pad, w: T + pad * 2, h: T + pad * 2 });
    function actionPressed(p) {
      if (mode === 'guest' && !p.remote) {
        game.acts++;
        // görsel geri bildirim hemen
        if (p.ch === 1 && !nearLever(p) && p.singCd <= 0) { p.sing = 0.6; p.singCd = 0.5; singFx(p); }
        return;
      }
      doAction(p);
    }
    const nearLever = p => game.lv.trig.find(t => t.type === 'lever' && t.cells.some(c => overlap(p, cellRect(c.c, c.r, 6))));
    function doAction(p) {
      const lv = game.lv;
      const lev = nearLever(p);
      if (lev) { lev.on = !lev.on; sfx('lever'); return; }
      if (p.ch !== 1) return;
      if (p.singCd > 0 && !p.remote) return;
      p.sing = 0.6; p.singCd = 0.5;
      if (!p.remote) singFx(p);
      const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
      lv.glass.forEach(g => { if (!g.broken && g.cells.some(c => Math.hypot(c.c * T + T / 2 - cx, c.r * T + T / 2 - cy) <= GLASS_R)) breakGlass(g); });
      lv.trig.forEach(t => { if (t.type === 'mic' && t.cells.some(c => Math.hypot(c.c * T + T / 2 - cx, c.r * T + T / 2 - cy) <= MIC_R)) { if (t.on) return; t.on = true; sfx('click'); burst(t.cells[0].c * T + 12, t.cells[0].r * T + 8, TRIG_COL[t.id], 10); } });
    }
    function singFx(p) {
      sfx('sing');
      const cx = p.x + p.w / 2, cy = p.y + 6;
      game.notes.push({ x: cx, y: cy, r: 4, life: 0.7 });
      for (let i = 0; i < 4; i++) game.parts.push({ x: cx, y: cy, vx: (Math.random() - 0.5) * 120, vy: -60 - Math.random() * 60, life: 1, max: 1, txt: Math.random() < 0.5 ? '♪' : '♫', col: '#b05cff' });
    }
    function breakGlass(g, quiet) {
      g.broken = true;
      sfx('glass');
      g.cells.forEach(c => { for (let i = 0; i < 4; i++) game.parts.push({ x: c.c * T + Math.random() * T, y: c.r * T + Math.random() * T, vx: (Math.random() - 0.5) * 200, vy: -Math.random() * 180, g: 1, life: 0.9, max: 0.9, sq: 3 + Math.random() * 4, col: 'rgba(190,240,255,.9)' }); });
    }
    function collect(it, p, viaNet) {
      it.got = true;
      sfx('item', p.ch);
      burst(it.x, it.y, it.t === 'k' ? '#e8a33d' : '#ff6ad5', 10);
    }
    function burst(x, y, col, n) {
      for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = 40 + Math.random() * 90; game.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.6, max: 0.6, r: 2 + Math.random() * 2, col }); }
    }

    function steamOn(v, t) { const k = (t + v.ph) % STEAM_P; return k >= STEAM_ON ? 2 : k >= STEAM_WARN ? 1 : 0; }
    function hazardFor(p, t) {
      const ch = CH[p.ch];
      const box = { x: p.x + 5, y: p.y, w: p.w - 10, h: p.h + 1 };
      const c0 = Math.floor(box.x / T), c1 = Math.floor((box.x + box.w - 1) / T), r0 = Math.floor(box.y / T), r1 = Math.floor((box.y + box.h - 1) / T);
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
        if (r < 0 || r >= GH || c < 0 || c >= GW) continue;
        const g = game.lv.grid[r][c];
        if ((g === 'p' || g === 'm') && g !== ch.safe && overlap(box, { x: c * T, y: r * T, w: T, h: T })) return g;
      }
      for (const v of game.lv.vents) if (steamOn(v, t) === 2 && overlap(p, { x: v.c * T + 4, y: (v.r - 3) * T, w: T - 8, h: 3 * T })) return 's';
      return null;
    }

    // Kolaylık: ölen karakter son güvenli yerinde yeniden doğar; kapılar, kollar ve toplananlar korunur.
    function markSafe(p) {
      if (!p.ground || p.climb) return;
      const lv = game.lv, r = Math.floor((p.y + p.h + 1) / T);
      if (r >= GH) return;
      const c0 = Math.floor((p.x - T) / T), c1 = Math.floor((p.x + p.w + T) / T);
      for (let c = c0; c <= c1; c++) { const gc = (lv.grid[r] || [])[c]; if (gc !== '#' && gc !== '-') return; }
      const feet = { x: p.x - 2, y: p.y, w: p.w + 4, h: p.h + 2 };
      if (lv.gates.some(g => g.rect && overlap(feet, g.rect))) return;
      if (lv.vents.some(v => Math.abs(v.c * T + T / 2 - (p.x + p.w / 2)) < T * 1.6 && Math.abs(v.r * T - (p.y + p.h)) < T * 4)) return;
      p.safe = { x: p.x, y: p.y };
    }
    function softRespawn() {
      const g = game, sp = g.lv.spawn;
      g.pl.forEach(p => {
        if (p.alive) return;
        p.alive = true;
        if (p.remote) return;
        const at = p.safe || { x: sp[p.ch].c * T + (T - p.w) / 2, y: (sp[p.ch].r + 1) * T - p.h };
        p.x = at.x; p.y = at.y; p.vx = 0; p.vy = 0; p.climb = false; p.ground = false; p.atExit = false;
        burst(p.x + p.w / 2, p.y + p.h / 2, '#ffffff', 10);
      });
    }
    function die(p, why) {
      if (game.dead > 0 || game.won) return;
      game.dead = 0.7; game.deadWho = p.ch;
      const dl = why === 's' ? LINES.die['s' + p.ch] : LINES.die[why]; if (dl) say(dl[0], dl[1], true, { sink: why === 'p' || why === 'm' });
      p.alive = false;
      sfx('die');
      burst(p.x + p.w / 2, p.y + p.h / 2, p.ch ? '#ff3ea5' : '#8a4b22', 16);
      const msg = DEATH[why] || 'Ah! Bir daha deneyin.';
      if (mode === 'local' || mode === 'host') flashMsg(msg); else toast(msg);
    }

    // ---------------- bir adım
    function tick(dt) {
      const g = game, lv = g.lv;
      if (g.won) return;
      const auth = mode !== 'guest';
      if (g.dead > 0) {
        g.dead -= dt;
        if (g.dead <= 0) { g.dead = 0; softRespawn(); }
        return;
      }
      if (auth) g.t += dt; else g.t = g.tNet + (performance.now() - g.tNetAt) / 1000;
      const t = g.t;
      // kapılar
      moveGates(dt, !auth);
      // oyuncular
      for (const p of g.pl) {
        if (p.remote) {
          if (p.tx !== undefined) { p.x += (p.tx - p.x) * Math.min(1, dt * 18); p.y += (p.ty - p.y) * Math.min(1, dt * 18); }
          p.sing = Math.max(0, p.sing - dt);
          continue;
        }
        stepPlayer(p, g.input[p.ch], dt);
      }
      // toplama, tehlike
      for (const p of g.pl) {
        if (p.remote || !p.alive) continue;
        lv.items.forEach((it, i) => {
          if (it.got || it.t !== CH[p.ch].item) return;
          const nx = clamp(it.x, p.x, p.x + p.w), ny = clamp(it.y, p.y, p.y + p.h);
          if (Math.hypot(nx - it.x, ny - it.y) <= 9) {
            if (auth) collect(it, p); else { it.got = true; sfx('item', p.ch); burst(it.x, it.y, it.t === 'k' ? '#e8a33d' : '#ff6ad5', 10); g.myItems.push(i); }
          }
        });
        const hz = hazardFor(p, t);
        if (!hz) markSafe(p);
        if (hz) {
          if (auth) die(p, hz);
          else { g.deaths++; g.dr = hz; die(p, hz); }
          return;
        }
      }
      if (!auth) return;
      // düğmeler
      lv.trig.forEach(tr => {
        if (tr.type !== 'plate') return;
        const was = tr.on;
        tr.on = tr.cells.some(c => g.pl.some(p => p.alive && overlap(p, { x: c.c * T + 2, y: c.r * T + T - 6, w: T - 4, h: 6 })));
        if (tr.on !== was) sfx('click');
      });
      // çıkış
      const rp = g.pl[0], dp = g.pl[1];
      rp.atExit = overlap(rp, cellRect(lv.exit.R.c, lv.exit.R.r));
      dp.atExit = overlap(dp, { x: lv.exit.D.c * T, y: (lv.exit.D.r - 1) * T, w: T, h: 2 * T });
      if (rp.atExit && dp.atExit && rp.ground && dp.ground) winLevel();
    }

    function winLevel() {
      const g = game, L = g.L;
      const allItems = g.lv.items.every(i => i.got);
      const fast = g.t <= (L.target || 180);
      const stars = 1 + (allItems ? 1 : 0) + (fast ? 1 : 0);
      g.won = { t: Math.round(g.t), stars, all: allItems ? 1 : 0, fast: fast ? 1 : 0 };
      recordWin();
      showWin();
    }
    function recordWin() {
      const g = game, L = g.L, w = g.won;
      const r = save.levels[L.id] || {};
      r.cleared = true; r.stars = Math.max(r.stars || 0, w.stars); r.best = r.best ? Math.min(r.best, w.t) : w.t;
      save.levels[L.id] = r; if (L.tut) save.tutSeen = true;
      persist();
    }
    function showWin() {
      const g = game, L = g.L, w = g.won;
      if (mode === 'guest') recordWin();
      sfx('win');
      const next = nextLevel(L);
      const ctrl = mode !== 'guest';
      modal(`
        <div class="bd-winart">🪳💅</div>
        <h3 class="bd-display">${L.tut ? 'Eğitim tamam!' : 'Sahneye yetiştiniz!'}</h3>
        <div class="bd-bigstars">${starsHTML(w.stars)}</div>
        <ul class="bd-why">
          <li>✓ Bölümü bitirdiniz</li>
          <li>${w.all ? '✓' : '✗'} Tüm 🍞 ve 🎵 toplandı</li>
          <li>${w.fast ? '✓' : '✗'} ${fmt(L.target || 180)} içinde (⏱ ${fmt(w.t)})</li>
        </ul>
        ${ctrl ? `<div class="bd-actions">
          <button class="bd-btn alt" data-m="list">Bölümler</button>
          <button class="bd-btn alt" data-m="again">Tekrar</button>
          ${next ? '<button class="bd-btn" data-m="next">Sonraki ›</button>' : ''}
        </div>` : '<p class="bd-wait"><span class="bd-dots">Arkadaşın sonraki adımı seçiyor</span></p>'}`, m => {
        if (!ctrl) return;
        m.querySelector('[data-m="list"]').onclick = () => { closeModal(); showLevels(); };
        m.querySelector('[data-m="again"]').onclick = () => { closeModal(); resetRun(); };
        const nb = m.querySelector('[data-m="next"]'); if (nb) nb.onclick = () => { closeModal(); startLevel(next); };
      });
    }
    function nextLevel(L) {
      if (L.tut) return normal[0];
      const i = normal.indexOf(L);
      return i >= 0 && i + 1 < normal.length ? normal[i + 1] : null;
    }

    // ================================================================ döngü
    function frame(now) {
      if (!game) return;
      game.raf = requestAnimationFrame(frame);
      update(now);
    }
    // sekme arka plandayken tarayıcı çizimi durdurur; çevrimiçi oyunda dünya yine de ilerlesin
    const hiddenTimer = setInterval(() => { if (game && net && performance.now() - (game.last || 0) > 250) update(performance.now()); }, 100);
    cleanups.push(() => clearInterval(hiddenTimer));
    function update(now) {
      const g = game;
      const dt = Math.min(net ? 1 : 0.1, (now - (g.last || now)) / 1000); g.last = now;
      g.acc += dt;
      updateGateRects();
      if (window.__bd && window.__bd.paused) g.acc = 0;
      while (g.acc >= STEP) { tick(STEP); g.acc -= STEP; if (!game) return; }
      // parçacıklar
      g.parts = g.parts.filter(q => (q.life -= dt) > 0);
      g.parts.forEach(q => { q.x += q.vx * dt; q.y += q.vy * dt; if (q.g) q.vy += 700 * dt; else q.vy *= 0.98; });
      g.notes = g.notes.filter(n => (n.life -= dt) > 0);
      g.notes.forEach(n => { n.r += dt * 180; });
      // ağ
      if (net) {
        sendTimer -= dt;
        if (sendTimer <= 0) { sendTimer = 0.05; sendState(); }
        if (peerId && performance.now() - peerLast > 10000) partnerLeft();
        if (g.hud.net) { const stale = peerId ? performance.now() - peerLast > 2500 : true; g.hud.net.textContent = (stale ? '🟠 ' : '🟢 ') + code; }
      }
      // tabela / ipucu
      updateSign();
      watchEvents();
      // HUD
      const tk = g.lv.items.filter(i => i.t === 'k' && i.got).length, tn = g.lv.items.filter(i => i.t === 'n' && i.got).length;
      g.hud.time.textContent = '⏱ ' + fmt(g.t);
      g.hud.k.textContent = `🍞 ${tk}/${g.itemTotal.k}`;
      g.hud.n.textContent = `🎵 ${tn}/${g.itemTotal.n}`;
      if (!document.hidden) render(now / 1000);
    }

    // ---------------- konuşma balonları
    function say(ch, text, force, opt) {
      const g = game; if (!g || !g.bub) return;
      const now = performance.now();
      if (!force && now < g.sayCd[ch]) return;
      g.bub[ch] = { text, until: now + 1200 + text.length * 70 };
      g.sayCd[ch] = now + 3500;
      voice.scene = g.lv.L.theme || 'hamam';
      voice.speak(text, ch, opt);
    }
    function sayLater(ch, text, ms) { if (game && game.sayQ) game.sayQ.push({ at: performance.now() + ms, ch, text }); }
    function watchEvents() {
      const g = game, lv = g.lv, now = performance.now();
      g.sayQ = g.sayQ.filter(q => { if (now >= q.at) { say(q.ch, q.text, true); return false; } return true; });
      const cur = {
        glass: lv.glass.filter(x => x.broken).length, items: lv.items.filter(x => x.got).length,
        trig: lv.trig.map(t => t.on), won: !!g.won, run: g.run,
      };
      const pv = g.prev; g.prev = cur;
      if (!pv || pv.run !== cur.run) return;
      if (cur.glass > pv.glass) { const l = pick(LINES.glass); say(l[0], l[1], true); if (Math.random() < 0.7) sayLater(LINES.glassReply[0], LINES.glassReply[1], 1300); }
      lv.trig.forEach((t, i) => {
        if (cur.trig[i] === pv.trig[i]) return;
        if (t.type === 'mic') { say(LINES.mic[0], LINES.mic[1], false, { mic: true }); return; }
        if (!cur.trig[i] && t.type === 'plate') return;
        const c0 = t.cells[0], cx = c0.c * T + T / 2, cy = c0.r * T + T / 2;
        const near = g.pl.slice().sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy))[0];
        const set = t.type === 'plate' ? LINES.plate : LINES.lever;
        const l = set[near ? near.ch : 0]; say(l[0], l[1]);
      });
      if (cur.items > pv.items && Math.random() < 0.35) { const l = pick(LINES.item); say(l[0], l[1]); }
      if (cur.won && !pv.won) { say(LINES.win[0][0], LINES.win[0][1], true); sayLater(LINES.win[1][0], LINES.win[1][1], 1400); }
      if (now > g.idleAt) { g.idleAt = now + 16000 + Math.random() * 8000; if (!g.won && g.dead <= 0) { const l = pick(LINES.idle); say(l[0], l[1]); } }
    }
    function drawBubbles(c, ox, oy, sc, cw, ch) {
      const g = game, now = performance.now();
      c.font = '700 13px Nunito, system-ui, sans-serif';
      g.pl.forEach((p, i) => {
        const b = g.bub[i];
        if (!b || now > b.until || p.x === undefined) { if (b && now > b.until) g.bub[i] = null; return; }
        const words = b.text.split(' '), lines = []; let line = '';
        words.forEach(w => { const tt = line ? line + ' ' + w : w; if (c.measureText(tt).width > 170 && line) { lines.push(line); line = w; } else line = tt; });
        if (line) lines.push(line);
        const PR = 46; // yakın plan portre (videolardaki gibi konuşan surat)
        const w = Math.max(...lines.map(l => c.measureText(l).width)) + 18 + PR + 6, h = Math.max(PR + 8, lines.length * 16 + 12);
        const px = ox + (p.x + p.w / 2) * sc, py = oy + (p.y + p.h - (p.ch ? 70 : (p.low ? 24 : 50))) * sc;
        let bx = clamp(px - w / 2, 6, cw - w - 6), by = clamp(py - h - 10, 50, ch - h - 6);
        c.fillStyle = p.ch ? '#fff0f8' : '#fffdf5'; c.strokeStyle = p.ch ? '#ff4fb0' : '#8a4b22'; c.lineWidth = 2;
        c.beginPath(); c.roundRect ? c.roundRect(bx, by, w, h, 10) : c.rect(bx, by, w, h); c.fill(); c.stroke();
        const tx = clamp(px, bx + 12, bx + w - 12);
        c.beginPath(); c.moveTo(tx - 6, by + h - 1); c.lineTo(tx, Math.min(by + h + 9, py)); c.lineTo(tx + 6, by + h - 1); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(tx - 6, by + h); c.lineTo(tx, Math.min(by + h + 9, py)); c.lineTo(tx + 6, by + h); c.stroke();
        // portre
        const pcx = bx + 4 + PR / 2, pcy = by + h / 2;
        c.save();
        c.beginPath(); c.arc(pcx, pcy, PR / 2, 0, Math.PI * 2); c.clip();
        const bgp = c.createRadialGradient(pcx, pcy - 6, 2, pcx, pcy, PR / 2);
        bgp.addColorStop(0, p.ch ? '#ffd6ec' : '#f3e2c4'); bgp.addColorStop(1, p.ch ? '#e889bd' : '#b98a55');
        c.fillStyle = bgp; c.fillRect(pcx - PR / 2, pcy - PR / 2, PR, PR);
        const fp = { x: -8, y: 0, w: 16, h: 0, face: 1, vx: 0, sing: 0, ground: true, talk: true };
        if (p.ch) { c.translate(pcx - 3 * 2.0, pcy + 39.5 * 2.0); c.scale(2.0, 2.0); fp.y = -42; fp.h = 42; drawDiva(c, fp, now / 1000, g.xm); }
        else { c.translate(pcx - 3.5 * 2.2, pcy + 26.5 * 2.2); c.scale(2.2, 2.2); fp.x = -9; fp.y = -11; fp.w = 18; fp.h = 11; drawRoach(c, fp, now / 1000, g.xm); }
        c.restore();
        c.strokeStyle = p.ch ? '#ff4fb0' : '#8a4b22'; c.lineWidth = 2; c.beginPath(); c.arc(pcx, pcy, PR / 2, 0, Math.PI * 2); c.stroke();
        c.fillStyle = '#2a2230'; c.textAlign = 'left'; c.textBaseline = 'top';
        const ty = by + (h - lines.length * 16) / 2 + 1;
        lines.forEach((l, k) => c.fillText(l, bx + PR + 12, ty + k * 16));
      });
    }

    function updateSign() {
      const g = game;
      let best = -1, bd = 1e9;
      g.lv.signs.forEach(([c, r], i) => {
        g.pl.forEach(p => {
          if (p.x === undefined) return;
          const dx = Math.abs(p.x + p.w / 2 - (c * T + T / 2)), dy = Math.abs(p.y + p.h - (r + 1) * T);
          if (dx < 2.2 * T && dy < 2 * T && dx < bd) { bd = dx; best = i; }
        });
      });
      if (best >= 0) { if (g.signShown !== best) { g.signShown = best; showSign('💡 ' + g.lv.signs[best][2]); } }
      else if (g.signShown >= 0 && performance.now() > g.tipUntil) { g.signShown = -1; showSign(null); }
      else if (g.signShown === -1 && g.tipUntil && performance.now() > g.tipUntil) { g.tipUntil = 0; showSign(null); }
      // açılış ipucu: oyuncular yürümeye başlayınca 2,5 sn sonra çekilir, sahneyi kapatmasın
      if (g.signShown === -1 && g.tipUntil && g.pl.some(q => Math.abs(q.vx || 0) > 1) && performance.now() > g.tipUntil - 4500) { g.tipUntil = 0; showSign(null); }
    }

    // ================================================================ çizim
    function render(time) {
      const g = game, cv = g.cv, c = g.ctx, lv = g.lv;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = cv.clientWidth, ch = cv.clientHeight;
      if (!cw || !ch) return;
      if (cv.width !== Math.round(cw * dpr) || cv.height !== Math.round(ch * dpr)) { cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); }
      const fit = Math.min(cw / WW, ch / WH);
      let sc = fit;
      const minTile = mode === 'local' ? 0 : 17;
      if (fit * T < minTile) sc = minTile / T;
      // kamera
      let fx = WW / 2, fy = WH / 2;
      if (sc > fit + 1e-6) {
        const me = g.pl[myCh];
        fx = me.x + me.w / 2; fy = me.y + me.h / 2;
        g.cam.x += (fx - g.cam.x) * 0.12; g.cam.y += (fy - g.cam.y) * 0.12;
        fx = clamp(g.cam.x, cw / sc / 2, WW - cw / sc / 2); fy = clamp(g.cam.y, ch / sc / 2, WH - ch / sc / 2);
        if (WW * sc < cw) fx = WW / 2; if (WH * sc < ch) fy = WH / 2;
      } else { g.cam.x = WW / 2; g.cam.y = WH / 2; }
      const ox = cw / 2 - fx * sc, oy = ch / 2 - fy * sc;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.fillStyle = g.xm ? '#0f2c3d' : '#123b4a'; c.fillRect(0, 0, cw, ch);
      c.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * ox, dpr * oy);
      c.imageSmoothingEnabled = true;
      c.drawImage(g.static, 0, 0, WW, WH);
      const t = g.t;

      // sıvılar
      for (let r = 0; r < GH; r++) for (let cc = 0; cc < GW; cc++) {
        const k = lv.grid[r][cc];
        if (k !== 'p' && k !== 'm') continue;
        const x = cc * T, y = r * T;
        const top = k === 'p' ? '#b05cff' : '#8a5a2b', deep = k === 'p' ? '#5d1d9e' : '#4e2f12';
        const gr = c.createLinearGradient(0, y + 4, 0, y + T); gr.addColorStop(0, top); gr.addColorStop(1, deep);
        c.fillStyle = gr;
        c.beginPath(); c.moveTo(x, y + T);
        for (let i = 0; i <= 4; i++) c.lineTo(x + i * 6, y + 5 + Math.sin(time * 3 + (cc * 4 + i) * 0.9) * 1.5);
        c.lineTo(x + T, y + T); c.closePath(); c.fill();
        c.fillStyle = k === 'p' ? 'rgba(230,200,255,.8)' : 'rgba(190,140,90,.8)';
        const b = (time * (k === 'p' ? 1.3 : 0.6) + cc * 0.37) % 1;
        c.beginPath(); c.arc(x + 6 + (cc * 7 % 12), y + 10 - b * 6, k === 'p' ? 1.6 * (1 - b) + 0.5 : 1.2, 0, Math.PI * 2); c.fill();
      }

      // cam
      lv.glass.forEach(gl => {
        if (gl.broken) return;
        gl.cells.forEach(({ c: cc, r }) => {
          const x = cc * T, y = r * T;
          c.fillStyle = 'rgba(170,230,250,.55)'; c.fillRect(x + 2, y, T - 4, T);
          c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.5;
          c.beginPath(); c.moveTo(x + 6, y + 18); c.lineTo(x + 14, y + 6); c.moveTo(x + 10, y + 21); c.lineTo(x + 18, y + 9); c.stroke();
          c.strokeStyle = 'rgba(80,150,180,.9)'; c.lineWidth = 1; c.strokeRect(x + 2.5, y + 0.5, T - 5, T - 1);
        });
      });

      // kapılar, asansörler, köprüler
      lv.gates.forEach(gt => {
        const col = TRIG_COL[gt.trig] || '#c9a227';
        if (gt.kind === 'gate') {
          const R = gateRect(gt, gt.o);
          c.strokeStyle = 'rgba(0,0,0,.18)'; c.setLineDash([3, 3]); c.strokeRect(gt.x + 0.5, gt.y + 0.5, gt.w - 1, gt.h - 1); c.setLineDash([]);
          if (!R) return;
          c.fillStyle = 'rgba(40,30,20,.35)'; c.fillRect(R.x, R.y, R.w, R.h);
          const vertical = gt.h >= gt.w;
          c.fillStyle = '#d4a93c';
          if (vertical) for (let x = R.x + 3; x < R.x + R.w - 2; x += 6) c.fillRect(x, R.y, 3, R.h);
          else for (let y = R.y + 3; y < R.y + R.h - 2; y += 6) c.fillRect(R.x, y, R.w, 3);
          c.fillStyle = col; c.fillRect(R.x, R.y + R.h - 4, R.w, 4); c.fillRect(R.x, R.y, R.w, 3);
        } else if (gt.kind === 'lift') {
          const R = gateRect(gt, gt.o);
          c.strokeStyle = 'rgba(60,40,20,.5)'; c.lineWidth = 1.5;
          c.beginPath(); c.moveTo(R.x + 4, R.y); c.lineTo(R.x + 4, Math.min(gt.y, gt.y + gt.dy) - 4); c.moveTo(R.x + R.w - 4, R.y); c.lineTo(R.x + R.w - 4, Math.min(gt.y, gt.y + gt.dy) - 4); c.stroke();
          c.fillStyle = '#9b6a3a'; c.fillRect(R.x, R.y, R.w, R.h);
          c.fillStyle = '#c48a4f'; c.fillRect(R.x, R.y, R.w, 4);
          c.fillStyle = col; c.fillRect(R.x + 2, R.y + R.h - 6, R.w - 4, 3);
          c.fillStyle = 'rgba(0,0,0,.2)'; for (let x = R.x + 8; x < R.x + R.w; x += 12) c.fillRect(x, R.y + 4, 1, R.h - 4);
        } else {
          const solid = gt.o > 0.5;
          if (solid) {
            c.fillStyle = '#c48a4f'; c.fillRect(gt.x, gt.y, gt.w, 7);
            c.fillStyle = 'rgba(0,0,0,.2)'; for (let x = gt.x + 6; x < gt.x + gt.w; x += 8) c.fillRect(x, gt.y, 1, 7);
            c.fillStyle = col; c.fillRect(gt.x, gt.y + 7, gt.w, 2);
          } else {
            c.strokeStyle = col; c.globalAlpha = 0.55; c.setLineDash([4, 4]); c.lineWidth = 1.5; c.strokeRect(gt.x + 1, gt.y + 1, gt.w - 2, 6); c.setLineDash([]); c.globalAlpha = 1;
          }
        }
      });

      // tetikleyiciler
      lv.trig.forEach(tr => {
        const col = TRIG_COL[tr.id] || '#c9a227';
        tr.cells.forEach(({ c: cc, r }) => {
          const x = cc * T, y = r * T;
          if (tr.type === 'plate') {
            c.fillStyle = '#5b4a3a'; c.fillRect(x + 1, y + T - 4, T - 2, 4);
            c.fillStyle = col; c.fillRect(x + 4, y + T - (tr.on ? 6 : 9), T - 8, tr.on ? 2 : 5);
          } else if (tr.type === 'lever') {
            c.fillStyle = '#5b4a3a'; c.fillRect(x + 6, y + T - 5, 12, 5);
            const a = tr.on ? 0.6 : -0.6;
            c.strokeStyle = '#3b2a1a'; c.lineWidth = 2.5;
            c.beginPath(); c.moveTo(x + 12, y + T - 4); c.lineTo(x + 12 + Math.sin(a) * 14, y + T - 4 - Math.cos(a) * 14); c.stroke();
            c.fillStyle = col; c.beginPath(); c.arc(x + 12 + Math.sin(a) * 14, y + T - 4 - Math.cos(a) * 14, 3.5, 0, Math.PI * 2); c.fill();
          } else {
            if (tr.on) { const gl = c.createRadialGradient(x + 12, y + 6, 1, x + 12, y + 6, 18); gl.addColorStop(0, 'rgba(255,240,150,.8)'); gl.addColorStop(1, 'rgba(255,240,150,0)'); c.fillStyle = gl; c.fillRect(x - 8, y - 14, 40, 40); }
            c.strokeStyle = '#333'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 12, y + 10); c.lineTo(x + 12, y + T); c.moveTo(x + 6, y + T - 1); c.lineTo(x + 18, y + T - 1); c.stroke();
            c.fillStyle = '#777'; c.beginPath(); c.ellipse(x + 12, y + 6, 4, 5.5, 0, 0, Math.PI * 2); c.fill();
            c.strokeStyle = col; c.lineWidth = 2; c.stroke();
            c.fillStyle = tr.on ? '#7dff9a' : '#552'; c.beginPath(); c.arc(x + 12, y + 14, 1.8, 0, Math.PI * 2); c.fill();
          }
        });
      });

      // buhar
      lv.vents.forEach(v => {
        const st = steamOn(v, t), x = v.c * T + T / 2, y = v.r * T;
        if (!st) return;
        const n = st === 2 ? 9 : 3, hgt = st === 2 ? 3 * T : 18;
        for (let i = 0; i < n; i++) {
          const k = ((time * (st === 2 ? 1.6 : 0.8) + i / n) % 1);
          c.fillStyle = `rgba(255,255,255,${(st === 2 ? 0.75 : 0.45) * (1 - k)})`;
          c.beginPath(); c.arc(x + Math.sin(i * 2.3 + time * 3) * 4 * k, y - k * hgt, (st === 2 ? 6 : 3) + k * 6, 0, Math.PI * 2); c.fill();
        }
      });

      // çıkışlar
      const pr = g.pl[0], pd = g.pl[1];
      { // Böcek deliği
        const { c: cc, r } = lv.exit.R, x = cc * T, y = r * T;
        if (pr.atExit) { c.fillStyle = 'rgba(255,220,120,.45)'; c.beginPath(); c.arc(x + 12, y + 18, 16, 0, Math.PI * 2); c.fill(); }
        c.fillStyle = '#8a5a2b'; c.beginPath(); c.moveTo(x + 1, y + T); c.lineTo(x + 1, y + 12); c.arc(x + 12, y + 12, 11, Math.PI, 0); c.lineTo(x + 23, y + T); c.fill();
        c.fillStyle = '#1a0f08'; c.beginPath(); c.moveTo(x + 5, y + T); c.lineTo(x + 5, y + 13); c.arc(x + 12, y + 13, 7, Math.PI, 0); c.lineTo(x + 19, y + T); c.fill();
        c.font = '10px serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText('🪳', x + 12, y - 1);
      }
      { // Diva kapısı
        const { c: cc, r } = lv.exit.D, x = cc * T - 3, y = (r - 1) * T, w = T + 6, h = 2 * T;
        if (pd.atExit) { c.fillStyle = 'rgba(255,220,120,.45)'; c.fillRect(x - 5, y - 5, w + 10, h + 5); }
        c.fillStyle = '#d4a93c'; c.fillRect(x, y, w, h);
        c.fillStyle = '#ff6ab3'; c.fillRect(x + 3, y + 3, w - 6, h - 3);
        c.fillStyle = '#ffd23f';
        c.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, rr = k % 2 ? 2.6 : 6; c.lineTo(x + w / 2 + Math.cos(a) * rr, y + 13 + Math.sin(a) * rr); } c.fill();
        c.fillStyle = '#8a1f5b'; c.beginPath(); c.arc(x + w - 7, y + h * 0.6, 1.8, 0, Math.PI * 2); c.fill();
        for (let k = 0; k < 6; k++) { const on2 = (Math.floor(time * 4) + k) % 2; c.fillStyle = on2 ? '#fff6b0' : '#e0b84a'; c.beginPath(); c.arc(x + 1 + (k % 2) * (w - 2), y + 6 + Math.floor(k / 2) * 16, 1.6, 0, Math.PI * 2); c.fill(); }
      }

      // yol gösterici: yapılmamış işlerin üstünde zıplayan ok ve kısa yazı
      if (save.guide !== false) {
        const tag = (x, y, txt, col) => {
          const b = Math.sin(time * 4 + x * 0.05) * 3, yy = y - 8 + b;
          c.font = 'bold 9px Nunito, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
          const w = c.measureText(txt).width + 10;
          c.fillStyle = 'rgba(255,255,255,.93)'; c.strokeStyle = col; c.lineWidth = 1.5;
          c.beginPath(); if (c.roundRect) c.roundRect(x - w / 2, yy - 20, w, 13, 6); else c.rect(x - w / 2, yy - 20, w, 13); c.fill(); c.stroke();
          c.fillStyle = '#2a1a10'; c.fillText(txt, x, yy - 13.5);
          c.fillStyle = col; c.beginPath(); c.moveTo(x - 5, yy - 6); c.lineTo(x + 5, yy - 6); c.lineTo(x, yy); c.fill();
        };
        lv.trig.forEach(tr => {
          if (tr.on) return;
          const cc = tr.cells[0], x = cc.c * T + T / 2, y = cc.r * T + 4, col = TRIG_COL[tr.id] || '#c9a227';
          tag(x, y, tr.type === 'mic' ? '💅 Şarkı söyle' : tr.type === 'plate' ? 'Üstünde dur' : 'Kolu çek', col);
        });
        lv.glass.forEach(gl => { if (gl.broken) return; const cc = gl.cells[Math.floor(gl.cells.length / 2)]; tag(cc.c * T + T / 2, cc.r * T + 18, '💅 Şarkıyla kır', '#5fb8e8'); });
        if (!pr.atExit) tag(lv.exit.R.c * T + 12, lv.exit.R.r * T - 2, '🪳 Abi çıkışı', '#8a5a2b');
        if (!pd.atExit) tag(lv.exit.D.c * T + 12, (lv.exit.D.r - 1) * T - 2, '💅 Diva kapısı', '#ff6ab3');
      }

      // toplanacaklar
      lv.items.forEach(it => {
        if (it.got) return;
        const bob = Math.sin(time * 3 + it.c) * 2;
        c.font = it.t === 'k' ? '14px serif' : '15px serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(it.x, it.y + bob, 8, 0, Math.PI * 2); c.fill();
        c.fillStyle = it.t === 'k' ? '#000' : '#b0179b';
        c.fillText(it.t === 'k' ? '🍞' : '🎵', it.x, it.y + bob + 1);
      });

      // şarkı halkaları
      g.notes.forEach(n => { c.strokeStyle = `rgba(176,92,255,${n.life})`; c.lineWidth = 2; c.beginPath(); c.arc(n.x, n.y, n.r, 0, Math.PI * 2); c.stroke(); });

      // oyuncular (kendin en üstte)
      const order = mode === 'local' ? [0, 1] : [1 - myCh, myCh];
      order.forEach(i => {
        const p = g.pl[i];
        if (!p.alive || p.x === undefined) return;
        const bb = g.bub[i]; p.talk = !!(bb && performance.now() < bb.until);
        if (p.ch === 0) {
          // tavan alçaksa (çatlak) dört ayak üstüne iner
          const rTop = Math.floor((p.y + p.h - 30) / T), c0 = Math.floor(p.x / T), c1 = Math.floor((p.x + p.w - 1) / T);
          p.low = false;
          for (let r = rTop; r < Math.floor((p.y + p.h - 1) / T); r++) for (let cc = c0; cc <= c1; cc++) { const row = lv.grid[r]; if (!row) continue; const ch2 = row[cc]; if (ch2 === '#' || ch2 === '-' || (ch2 === 'G' && !(lv.glass[lv.glassId[r][cc]] || {}).broken)) p.low = true; }
          // çizim hitbox'tan iri: karakterler sahnede seçilsin
          const k = p.low || p.climb ? 1.15 : 1.35, fx = p.x + p.w / 2, fy = p.y + p.h;
          c.save(); c.translate(fx, fy); c.scale(k, k); c.translate(-fx, -fy); drawRoach(c, p, time, g.xm); c.restore();
        } else { const fx = p.x + p.w / 2, fy = p.y + p.h; c.save(); c.translate(fx, fy); c.scale(1.2, 1.2); c.translate(-fx, -fy); drawDiva(c, p, time, g.xm); c.restore(); }
        if (mode !== 'local' && i === myCh) {
          c.fillStyle = 'rgba(255,255,255,.9)'; c.font = 'bold 9px Nunito, sans-serif'; c.textAlign = 'center';
          c.fillText('SEN', p.x + p.w / 2, p.y + p.h - (p.ch ? 76 : (p.low ? 28 : 56)));
        }
      });

      // parçacıklar
      g.parts.forEach(q => {
        c.globalAlpha = clamp(q.life / q.max, 0, 1);
        if (q.txt) { c.fillStyle = q.col; c.font = 'bold 12px serif'; c.textAlign = 'center'; c.fillText(q.txt, q.x, q.y); }
        else if (q.sq) { c.fillStyle = q.col; c.fillRect(q.x, q.y, q.sq, q.sq * 0.6); }
        else { c.fillStyle = q.col; c.beginPath(); c.arc(q.x, q.y, q.r, 0, Math.PI * 2); c.fill(); }
      });
      c.globalAlpha = 1;

      // konuşma balonları (ekran ölçeğinde, telefonda da okunur)
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawBubbles(c, ox, oy, sc, cw, ch);
      // ölüm karartması
      if (g.dead > 0) { c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = `rgba(20,10,30,${0.5 * (1 - g.dead / 0.9)})`; c.fillRect(0, 0, cw, ch); }
    }

    // ================================================================ başlat
    showMenu();
    // menülerdeyken de bağlantı canlı kalsın
    const lobbyTimer = setInterval(() => {
      if (!net || game) return;
      sendState();
      if (peerId && performance.now() - peerLast > 10000) partnerLeft();
    }, 100);
    cleanups.push(() => clearInterval(lobbyTimer));
    // test için: adres çubuğunda ?bddebug varsa durum dışarı açılır
    if (/bddebug/.test(location.search)) window.__bd = { get game() { return game; }, get mode() { return mode; }, get screen() { return screen; }, start: id => { mode = 'local'; startLevel(LEVELS.find(L => L.id === id)); }, paused: false, tick: n => { for (let i = 0; i < n && game; i++) tick(STEP); }, STEP };
    const onX = window.Portal && Portal.xmas ? Portal.xmas.onChange(() => { if (game) { game.xm = xmasOn() || !!game.L.yb; game.static = buildStatic(game.lv, 2, game.xm); } }) : null;

    return {
      destroy() {
        stopGame(); closeNet();
        cleanups.forEach(f => f());
        if (onX) onX();
        root.remove();
      },
    };
  }

  window.Portal && Portal.register({
    slug: 'bocek-ve-diva',
    title: 'Hamam Böceği ile Diva',
    category: 'aksiyon',
    short: '2 kişilik ortak macera',
    tags: ['2 kişilik', 'ortak', 'çevrimiçi', 'oda kodu', 'platform', 'bulmaca'],
    description: 'Sosyal medyanın konuşan hamam böcekleri oyunda! Atletli Abi ile çantalı Diva lavabo altından bakkala, "Duktur yok mu?" hastanesinden otobüse yol alıyor. Abi dar çatlaklardan geçer ve duvarlara tırmanır, Diva yüksek notasıyla camları kırar, mikrofonları açar. Düğmelere basıp kolları çevirerek birbirinize yol açın. Aynı cihazda iki kişi ya da oda koduyla çevrimiçi oynanır.',
    howTo: [
      'Aynı cihazda oynayacaksanız "Aynı cihazda"yı seçin. Ayrı cihazlardaysanız biriniz "Oda kur" deyip kodu söylesin, öbürü "Koda katıl" ile kodu yazsın.',
      'Atletli Abi dar yerlerden geçer, duvara doğru basılı tutunca tırmanır. Mor böcek ilacına dokunmamalı.',
      'Diva yüksek zıplar, eylem tuşuyla şarkı söyleyip camları kırar ve 🎤 mikrofonları açar. Kahverengi çamura basmamalı.',
      'Düğmeler biri üstünde durdukça, kollar eylem tuşuyla çevrilince kapıları ve asansörleri çalıştırır. Buhar ızgaralarından ikiniz de uzak durun.',
      'Abi 🕳️ deliğe, Diva ⭐ kapısına ulaşınca bölüm biter. Tüm 🍞 ve 🎵 toplanır ve süre yetişirse 3 yıldız!',
    ],
    controls: [
      ['<kbd>A</kbd> <kbd>D</kbd> / <kbd>W</kbd> / <kbd>S</kbd>', 'Abi: yürü / zıpla / eylem (aynı cihazda)'],
      ['<kbd>←</kbd> <kbd>→</kbd> / <kbd>↑</kbd> / <kbd>↓</kbd>', 'Diva: yürü / zıpla / şarkı ve eylem (aynı cihazda)'],
      ['Ok tuşları ya da WASD', 'Çevrimiçi oyunda kendi karakterin'],
      ['<kbd>R</kbd>', 'Bölümü baştan başlat'],
      ['Ekrandaki tuşlar', 'Telefonda ◀ ▶ yürü, ⤒ zıpla, ✋/🎤 eylem'],
    ],
    drawCover,
    isNew: true,
    mount,
  });
})();

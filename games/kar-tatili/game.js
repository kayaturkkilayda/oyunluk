/*
 * Kar Tatili — "Yarın okullar tatil mi?" gecesi.
 * Oyuncu küçük bir kar bulutu: şehrin üstünde gezip kar yağdırır. Sabah 07.00'ye kadar
 * kar ölçer hedefe ulaşırsa okullar tatil olur. Tuz kamyonları karı eritir (dokununca kayarlar),
 * ılık lodos bulutu yağmura çevirir, ❄️ tipi bonusu karı çoğaltır.
 */
(function () {
  'use strict';
  const Portal = window.Portal;
  const TAU = Math.PI * 2;
  const COLS = 14;

  const LEVELS = [
    { id: 'ogren', name: 'Nasıl oynanır?', tut: true, target: 35, time: 70, trucks: 0, gust: 0, bonus: 1, melt: .004, seed: 3,
      intro: 'İlk gece! Bulutu sürükle, her yere kar yağdır.' },
    { id: 'mahalle', name: 'Bizim mahalle', target: 40, time: 60, trucks: 1, truckSpeed: .7, gust: 0, bonus: 1, melt: .006, seed: 11,
      intro: 'Tuz kamyonu çıktı! Üstüne dokun, kayıp dursun.' },
    { id: 'yokus', name: 'Yokuşlu sokak', target: 45, time: 60, trucks: 1, truckSpeed: .9, gust: 1, bonus: 2, melt: .007, seed: 21,
      intro: 'Ilık lodos geliyor. Kırmızı bulutlara değme, yağmura döner!' },
    { id: 'sahil', name: 'Sahil kasabası', target: 36, time: 60, trucks: 1, truckSpeed: .8, gust: 2, bonus: 2, melt: .011, seed: 31,
      intro: 'Deniz kenarı ılıktır: kar çabuk erir, lodos sık eser.' },
    { id: 'sehir', name: 'Büyükşehir', target: 50, time: 65, trucks: 2, truckSpeed: 1, gust: 1, bonus: 2, melt: .007, seed: 41,
      intro: 'Belediyenin iki kamyonu var. Hızlı ol!' },
    { id: 'koy', name: 'Dağ köyü', target: 65, time: 60, trucks: 1, truckSpeed: .6, gust: 1, bonus: 3, melt: .003, seed: 51,
      intro: 'Dağda kar tutar ama köylüler yüksek hedef koymuş: %65!' },
    { id: 'sinav', name: 'Sınav haftası', target: 48, time: 60, trucks: 2, truckSpeed: 1.1, gust: 2, bonus: 2, melt: .007, seed: 61,
      intro: 'Yarın matematik sınavı var. Bütün sınıf sana güveniyor!' },
    { id: 'buyuk', name: 'Büyük kar gecesi', target: 50, time: 70, trucks: 3, truckSpeed: 1.1, gust: 2, bonus: 3, melt: .007, seed: 71,
      intro: 'Efsane gece! Üç kamyon, lodos ve upuzun bir gece.' },
    { id: 'yb', name: 'Beyaz yılbaşı', yb: true, target: 55, time: 60, trucks: 1, truckSpeed: .8, gust: 1, bonus: 3, melt: .005, seed: 81,
      intro: 'Yılbaşı tatili kar altında geçsin! Şehri bembeyaz yap.' },
  ];

  const NOTES = [
    ['👩 Annem', 'Kar yağsa da yağmasa da yarın okula gidiyorsun.'],
    ['👵 Teyze', 'Valilik tatil demiş!!! 🙏🙏 (Bir dakika, bu geçen yılın mesajı)'],
    ['🧑‍🎓 Sınıf grubu', 'Sizde yağıyor mu? Bizde lapa lapa ❄️❄️'],
    ['👨 Babam', 'Ben senin yaşındayken dizime kadar kar vardı, yine okula giderdik.'],
    ['🧑‍🎓 Sınıf grubu', 'Biri pencereden baksın, kaç santim oldu?'],
    ['📺 Hava durumu', 'Gece boyunca yer yer kar bekleniyor. Yer yer!'],
    ['🐈 Kedi', 'Miyav. (Çeviri: pencerenin önü buz gibi, haberin olsun.)'],
    ['🧑‍🎓 Sınıf grubu', 'Ödevi yapmadım, tatil olmak ZORUNDA.'],
    ['👩 Annem', 'Bereyi hazırladım. Tatil olursa da dışarı çıkınca giyeceksin.'],
    ['🧒 Kardeşim', 'Kardan adamın havucunu ben seçeceğim!'],
  ];

  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // ---------- ses ----------
  function makeAudio() {
    let ac = null, muted = false;
    const ctx = () => { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } if (ac.state === 'suspended') ac.resume(); return ac; };
    const tone = (f, d, type = 'sine', v = .12, f2) => {
      const a = !muted && ctx(); if (!a) return; const t = a.currentTime, o = a.createOscillator(), g = a.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + .02);
    };
    return {
      get muted() { return muted; }, set muted(v) { muted = v; },
      skid() { tone(520, .35, 'sawtooth', .06, 140); setTimeout(() => tone(300, .2, 'square', .04, 120), 120); },
      bonus() { [880, 1175, 1568].forEach((f, i) => setTimeout(() => tone(f, .25, 'triangle', .1), i * 70)); },
      rain() { tone(220, .5, 'sine', .08, 110); },
      ping() { tone(1320, .12, 'sine', .06); },
      win() { [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => tone(f, .3, 'triangle', .12), i * 110)); },
      lose() { [392, 349, 311, 262].forEach((f, i) => setTimeout(() => tone(f, .35, 'sine', .1), i * 160)); },
    };
  }

  // ---------- çizim yardımcıları ----------
  function drawCloud(c, x, y, s, mood, t, rainy) {
    c.save(); c.translate(x, y);
    const body = rainy ? '#9fb2c8' : '#ffffff', shade = rainy ? '#7d93ad' : '#dfe9f7';
    const puffs = [[-.55, .1, .38], [-.2, -.18, .46], [.25, -.12, .42], [.58, .12, .34], [0, .15, .45]];
    c.fillStyle = shade; puffs.forEach(([px, py, r]) => { c.beginPath(); c.arc(px * s, py * s + s * .06, r * s, 0, TAU); c.fill(); });
    c.fillStyle = body; puffs.forEach(([px, py, r]) => { c.beginPath(); c.arc(px * s, py * s, r * s, 0, TAU); c.fill(); });
    // yüz
    const blink = (t % 3.2) < .12;
    c.fillStyle = '#2b2f4a';
    if (blink) { c.fillRect(-.24 * s, .02 * s, .14 * s, .03 * s); c.fillRect(.1 * s, .02 * s, .14 * s, .03 * s); }
    else { c.beginPath(); c.arc(-.17 * s, .03 * s, .06 * s, 0, TAU); c.arc(.17 * s, .03 * s, .06 * s, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-.15 * s, .01 * s, .02 * s, 0, TAU); c.arc(.19 * s, .01 * s, .02 * s, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(255,130,160,.55)'; c.beginPath(); c.arc(-.32 * s, .15 * s, .06 * s, 0, TAU); c.arc(.32 * s, .15 * s, .06 * s, 0, TAU); c.fill();
    c.strokeStyle = '#2b2f4a'; c.lineWidth = Math.max(2, s * .03); c.lineCap = 'round'; c.beginPath();
    if (mood === 'sad' || rainy) c.arc(0, .26 * s, .08 * s, Math.PI * 1.15, Math.PI * 1.85); else c.arc(0, .13 * s, .09 * s, Math.PI * .15, Math.PI * .85);
    c.stroke();
    if (rainy) { c.fillStyle = '#7fc4ff'; c.beginPath(); c.ellipse(.28 * s, .14 * s, .025 * s, .045 * s, 0, 0, TAU); c.fill(); }
    c.restore();
  }
  function drawTruck(c, x, y, s, dir, skid, t) {
    c.save(); c.translate(x, y); c.scale(dir, 1);
    if (skid > 0) c.rotate(Math.sin(t * 18) * .12);
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, s * .02, s * .9, s * .08, 0, 0, TAU); c.fill();
    c.fillStyle = '#ff8c1a'; c.fillRect(-s * .85, -s * .55, s * 1.05, s * .45); // kasa
    c.fillStyle = '#e06f00'; for (let i = 0; i < 4; i++) c.fillRect(-s * .8 + i * s * .26, -s * .5, s * .04, s * .35);
    c.fillStyle = '#ffd34d'; c.fillRect(-s * .85, -s * .62, s * 1.05, s * .07);
    c.fillStyle = '#ff9f2e'; c.beginPath(); c.moveTo(s * .22, -s * .1); c.lineTo(s * .22, -s * .5); c.lineTo(s * .55, -s * .5); c.lineTo(s * .75, -s * .28); c.lineTo(s * .75, -s * .1); c.closePath(); c.fill();
    c.fillStyle = '#bfe3ff'; c.beginPath(); c.moveTo(s * .3, -s * .3); c.lineTo(s * .3, -s * .45); c.lineTo(s * .52, -s * .45); c.lineTo(s * .66, -s * .3); c.closePath(); c.fill();
    c.fillStyle = skid > 0 ? '#ff3b3b' : (Math.floor(t * 4) % 2 ? '#ffe14d' : '#ff9f2e'); c.beginPath(); c.arc(s * .4, -s * .55, s * .05, 0, TAU); c.fill();
    c.fillStyle = '#2b2b33'; [-.6, -.15, .5].forEach(wx => { c.beginPath(); c.arc(wx * s, -s * .08, s * .11, 0, TAU); c.fill(); });
    c.fillStyle = '#9aa3b5'; [-.6, -.15, .5].forEach(wx => { c.beginPath(); c.arc(wx * s, -s * .08, s * .05, 0, TAU); c.fill(); });
    c.restore();
  }
  function drawFlake(c, x, y, r) {
    c.beginPath(); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; c.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.stroke();
  }

  function makeCity(seed, W) {
    const R = rng(seed), b = [];
    let x = -10;
    while (x < W + 10) { const w = 40 + R() * 70, h = .2 + R() * .35; b.push({ x, w, h, win: R(), roof: R() < .3 ? 'tri' : 'flat', col: R() }); x += w + 4 + R() * 10; }
    return b;
  }

  function drawScene(c, W, H, g, t) {
    const yb = Portal.xmas && Portal.xmas.on;
    const ground = g.groundY;
    const sky = c.createLinearGradient(0, 0, 0, ground);
    const dawn = Math.max(0, (g.clock - .82) / .18);
    sky.addColorStop(0, `rgb(${16 + dawn * 70},${22 + dawn * 60},${54 + dawn * 80})`);
    sky.addColorStop(1, `rgb(${46 + dawn * 150},${58 + dawn * 110},${110 + dawn * 70})`);
    c.fillStyle = sky; c.fillRect(0, 0, W, H);
    // ay ve yıldızlar
    c.fillStyle = 'rgba(255,255,255,.7)'; g.stars.forEach(s => { c.globalAlpha = .4 + .4 * Math.sin(t * 2 + s[2] * 9); c.fillRect(s[0] * W, s[1] * ground * .6, 2, 2); }); c.globalAlpha = 1;
    c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(W * .85, ground * .16, Math.min(W, H) * .045, 0, TAU); c.fill();
    c.fillStyle = sky; c.beginPath(); c.arc(W * .85 + Math.min(W, H) * .02, ground * .15, Math.min(W, H) * .04, 0, TAU); c.fill();
    // binalar
    const avg = g.avg;
    g.city.forEach((bd, i) => {
      const bh = bd.h * ground * .8, by = ground - bh;
      c.fillStyle = `hsl(225,${22 + bd.col * 12}%,${18 + bd.col * 8}%)`;
      c.fillRect(bd.x, by, bd.w, bh);
      if (bd.roof === 'tri') { c.beginPath(); c.moveTo(bd.x - 4, by); c.lineTo(bd.x + bd.w / 2, by - bd.w * .35); c.lineTo(bd.x + bd.w + 4, by); c.closePath(); c.fill(); }
      // pencereler
      const R = rng(i * 99 + 7);
      for (let wy = by + 10; wy < ground - 14; wy += 18) for (let wx = bd.x + 7; wx < bd.x + bd.w - 10; wx += 14) {
        const lit = R() < .45 + bd.win * .2;
        c.fillStyle = lit ? (R() < .15 ? '#9fd0ff' : '#ffd77a') : 'rgba(0,0,0,.25)'; c.fillRect(wx, wy, 7, 9);
      }
      // çatıda kar
      if (avg > .05) { c.fillStyle = '#f4f8ff'; const sh = 2 + avg * 10; if (bd.roof === 'tri') { c.beginPath(); c.moveTo(bd.x - 4, by); c.lineTo(bd.x + bd.w / 2, by - bd.w * .35); c.lineTo(bd.x + bd.w + 4, by); c.lineTo(bd.x + bd.w + 4, by + sh * .3); c.lineTo(bd.x + bd.w / 2, by - bd.w * .35 + sh); c.lineTo(bd.x - 4, by + sh * .3); c.fill(); } else { c.beginPath(); c.roundRect ? c.roundRect(bd.x - 2, by - sh, bd.w + 4, sh + 2, sh / 2) : c.rect(bd.x - 2, by - sh, bd.w + 4, sh + 2); c.fill(); } }
      // yılbaşı ışıkları
      if (yb && i % 2 === 0) {
        const cols = ['#ff4d4d', '#ffd23f', '#3ddc84', '#4da3ff'];
        for (let k = 0; k <= 6; k++) { const lx = bd.x + bd.w * k / 6, ly = by + 6 + Math.sin(k / 6 * Math.PI) * 8; c.fillStyle = cols[(k + i + Math.floor(t * 2)) % 4]; c.beginPath(); c.arc(lx, ly, 2.6, 0, TAU); c.fill(); }
      }
    });
    // okul
    const sx = W / 2, sw = Math.min(W * .3, 220), sh = ground * .26;
    c.fillStyle = '#b8574a'; c.fillRect(sx - sw / 2, ground - sh, sw, sh);
    c.fillStyle = '#8f3f35'; c.beginPath(); c.moveTo(sx - sw / 2 - 8, ground - sh); c.lineTo(sx, ground - sh - sw * .22); c.lineTo(sx + sw / 2 + 8, ground - sh); c.closePath(); c.fill();
    c.fillStyle = '#fff'; c.font = `700 ${Math.max(11, sw * .09)}px Fredoka, sans-serif`; c.textAlign = 'center'; c.fillText('OKUL', sx, ground - sh + sw * .1);
    c.fillStyle = '#ffe9a8'; for (let k = -2; k <= 2; k++) if (k) c.fillRect(sx + k * sw * .18 - 8, ground - sh * .62, 16, 18);
    c.fillStyle = '#5b2b24'; c.fillRect(sx - 12, ground - sh * .42, 24, sh * .42);
    if (avg > .05) { c.fillStyle = '#f4f8ff'; c.beginPath(); c.moveTo(sx - sw / 2 - 8, ground - sh); c.lineTo(sx, ground - sh - sw * .22); c.lineTo(sx + sw / 2 + 8, ground - sh); c.lineTo(sx, ground - sh - sw * .22 + 4 + avg * 12); c.fill(); }
    if (yb) { // okulun önünde ağaç
      const tx = sx + sw / 2 + 28, ty = ground; c.fillStyle = '#1f6b3a';
      for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(tx - 22 + k * 5, ty - 10 - k * 18); c.lineTo(tx, ty - 40 - k * 18); c.lineTo(tx + 22 - k * 5, ty - 10 - k * 18); c.fill(); }
      c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(tx, ty - 78, 4, 0, TAU); c.fill();
    }
    // zemin (yol)
    c.fillStyle = '#3a3f4f'; c.fillRect(0, ground, W, H - ground);
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.setLineDash([18, 16]); c.lineWidth = 3; c.beginPath(); c.moveTo(0, ground + (H - ground) * .55); c.lineTo(W, ground + (H - ground) * .55); c.stroke(); c.setLineDash([]);
  }

  function drawSnowLayer(c, W, H, g) {
    const ground = g.groundY, cw = W / COLS, maxH = (H - ground) * .9 + 18;
    c.beginPath(); c.moveTo(0, H);
    const ys = g.depth.map(d => ground + 8 - d * maxH);
    c.lineTo(0, ys[0]);
    for (let i = 0; i < COLS; i++) { const x = (i + .5) * cw, nx = (i + 1.5) * cw, ny = ys[Math.min(COLS - 1, i + 1)]; c.quadraticCurveTo(x, ys[i], (x + Math.min(W, nx)) / 2, (ys[i] + ny) / 2); }
    c.lineTo(W, ys[COLS - 1]); c.lineTo(W, H); c.closePath();
    const gr = c.createLinearGradient(0, ground - maxH, 0, H); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#cfe0f5');
    c.fillStyle = gr; c.fill();
    c.strokeStyle = 'rgba(160,190,230,.8)'; c.lineWidth = 2; c.stroke();
  }

  function drawCover(cv) {
    const c = cv.getContext('2d'), W = cv.width, H = cv.height;
    const g = { groundY: H * .74, clock: .3, avg: .5, stars: Array.from({ length: 40 }, (_, i) => [((i * 37) % 100) / 100, ((i * 53) % 100) / 100, i / 40]), city: makeCity(5, W), depth: Array.from({ length: COLS }, (_, i) => .35 + .2 * Math.sin(i * .9)) };
    drawScene(c, W, H, g, 0); drawSnowLayer(c, W, H, g);
    c.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { c.beginPath(); c.arc((i * 71) % W, (i * 43) % (H * .7), 1.5 + (i % 3), 0, TAU); c.fill(); }
    drawCloud(c, W * .3, H * .2, 70, 'happy', 1, false);
    drawTruck(c, W * .75, H * .93, 46, -1, 0, 0);
  }

  // ---------- oyun ----------
  function mount(el, api) {
    const KEY = api.gameStoreKey;
    const save = Object.assign({ stars: {}, best: {} }, api.store.get(KEY, {}));
    const persist = () => api.store.set(KEY, save);
    const snd = makeAudio();
    const root = document.createElement('div'); root.className = 'kt-root'; el.appendChild(root);
    let raf = 0, cleanup = [];
    const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    const unlocked = i => LEVELS[i].yb || i <= 1 || LEVELS.slice(0, i).filter(l => !l.yb).every(l => save.stars[l.id]);
    function stop() { cancelAnimationFrame(raf); cleanup.forEach(f => f()); cleanup = []; }

    function showMenu() {
      stop();
      const total = LEVELS.reduce((s, l) => s + (save.stars[l.id] || 0), 0);
      const card = (l, i) => {
        const open = unlocked(i), st = save.stars[l.id] || 0;
        return `<button class="kt-level${open ? '' : ' locked'}" data-i="${i}" ${open ? '' : 'disabled'}>
          <span class="kt-lv-ic">${open ? (l.yb ? '🎄' : l.tut ? '🎓' : '❄️') : '🔒'}</span>
          <span class="kt-lv-name kt-display">${esc(l.name)}</span>
          <span class="kt-lv-sub">Hedef %${l.target}${l.trucks ? ` · ${l.trucks} kamyon` : ''}${save.best[l.id] ? ` · En iyi %${save.best[l.id]}` : ''}</span>
          <span class="kt-stars">${'<b>★</b>'.repeat(st)}${'★'.repeat(3 - st)}</span></button>`;
      };
      const yb = LEVELS.map((l, i) => [l, i]).filter(([l]) => l.yb), rest = LEVELS.map((l, i) => [l, i]).filter(([l]) => !l.yb);
      root.innerHTML = `<div class="kt-menu">
        <div class="kt-menu-head"><div><h2 class="kt-display">Kar Tatili</h2><p>Yarın okullar tatil mi? Bu gece karar senin elinde.</p></div><span class="kt-total">${total} / ${LEVELS.length * 3} <b>★</b></span></div>
        <h3 class="kt-sec">🎄 Yılbaşı</h3><div class="kt-levels">${yb.map(([l, i]) => card(l, i)).join('')}</div>
        <h3 class="kt-sec">Geceler</h3><div class="kt-levels">${rest.map(([l, i]) => card(l, i)).join('')}</div></div>`;
      root.querySelectorAll('.kt-level').forEach(b => b.addEventListener('click', () => play(+b.dataset.i)));
    }

    function play(li) {
      stop();
      const L = LEVELS[li];
      const R = rng(L.seed * 7919);
      root.innerHTML = `<div class="kt-play">
        <canvas class="kt-cv"></canvas>
        <div class="kt-hud">
          <button class="kt-ib" data-a="back" aria-label="Gecelere dön">←</button>
          <div class="kt-clock kt-display" aria-label="Saat">22:00</div>
          <div class="kt-meter"><span class="kt-mlabel">Kar <b data-pct>%0</b></span><span class="kt-mbar"><i data-bar></i><em style="left:${L.target}%"></em></span></div>
          <button class="kt-ib" data-a="help" aria-label="Nasıl oynanır?">?</button>
          <button class="kt-ib" data-a="mute" aria-label="Sesi aç/kapat">${snd.muted ? '🔇' : '🔊'}</button>
        </div>
        <div class="kt-notes"></div>
        <div class="kt-coach" hidden></div>
        <div class="kt-modal" hidden></div>
      </div>`;
      const $ = q => root.querySelector(q);
      const cv = $('.kt-cv'), c = cv.getContext('2d');
      let W = 0, H = 0, dpr = 1;
      const g = {
        L, clock: 0, time: 0, depth: new Array(COLS).fill(0), avg: 0, groundY: 0, city: [], stars: Array.from({ length: 60 }, () => [R(), R(), R()]),
        cloud: { x: 0, y: 0, tx: 0, ty: 0, rain: 0, tipi: 0, s: 60 }, flakes: [], trucks: [], gusts: [], bonuses: [], fx: [],
        state: 'intro', paused: false, noteT: 4, noteI: Math.floor(R() * NOTES.length), skids: 0, tutStep: 0,
      };
      for (let i = 0; i < L.trucks; i++) g.trucks.push({ x: 0, dir: i % 2 ? -1 : 1, wait: 3 + i * 5 + R() * 2, active: false, skid: 0, speed: L.truckSpeed });

      function resize() {
        const r = root.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1);
        const first = !W; W = r.width; H = r.height;
        cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
        g.groundY = H * .78; g.city = makeCity(L.seed, W);
        g.cloud.s = Math.max(42, Math.min(70, W * .09));
        if (first) { g.cloud.x = g.cloud.tx = W * .3; g.cloud.y = g.cloud.ty = H * .25; }
      }
      const cw = () => W / COLS;
      const truckY = () => g.groundY + (H - g.groundY) * .62;
      const truckS = () => Math.max(34, Math.min(56, W * .07));

      // ----- giriş -----
      let keys = {};
      function local(e) { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
      let dragging = false;
      function onDown(e) {
        if (g.state !== 'run' || g.paused) return;
        const [x, y] = local(e);
        // kamyona dokunma
        const ts = truckS();
        for (const tr of g.trucks) if (tr.active && Math.abs(x - tr.x) < ts * .95 && Math.abs(y - (truckY() - ts * .3)) < ts * .8) {
          if (tr.skid <= 0) { tr.skid = 3.2; g.skids++; snd.skid(); g.fx.push({ x: tr.x, y: truckY() - ts, text: 'Kaydı! 🛞', t: 1.2 }); }
          return;
        }
        dragging = true; cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
        setTarget(x, y);
      }
      function setTarget(x, y) { g.cloud.tx = x; g.cloud.ty = Math.max(H * .12, Math.min(g.groundY * .62, y - g.cloud.s * .4)); }
      function onMove(e) { if (dragging) { const [x, y] = local(e); setTarget(x, y); } }
      function onUp() { dragging = false; }
      cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove);
      cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp); cv.style.touchAction = 'none';
      const kd = e => { if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) { keys[e.key] = true; e.preventDefault(); } if (e.key === 'p' || e.key === 'Escape') togglePause(); };
      const ku = e => { keys[e.key] = false; };
      window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
      cleanup.push(() => { window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); });

      root.querySelector('.kt-hud').addEventListener('click', e => {
        const b = e.target.closest('[data-a]'); if (!b) return;
        if (b.dataset.a === 'back') showMenu();
        if (b.dataset.a === 'help') help();
        if (b.dataset.a === 'mute') { snd.muted = !snd.muted; b.textContent = snd.muted ? '🔇' : '🔊'; }
      });
      function togglePause() { if (g.state === 'run') { g.paused = !g.paused; } }

      function modal(html) { const m = $('.kt-modal'); m.innerHTML = `<div class="kt-card">${html}</div>`; m.hidden = false; return m; }
      function help() {
        const was = g.paused; g.paused = true;
        const m = modal(`<h3 class="kt-display">Nasıl oynanır?</h3><ol>
          <li>Sen küçük bir kar bulutusun. Ekranda parmağını (ya da fareyi) sürükle, bulut peşinden gelsin. Klavyede ok tuşları da olur.</li>
          <li>Bulutun altına kar yağar ve yere birikir. Bir yer en fazla belli bir yüksekliğe kadar dolar, o yüzden <b>her yere yağdır</b>.</li>
          <li>Sağ üstteki kar ölçer sabah 07.00'de çizgiyi geçerse <b>okullar tatil</b>!</li>
          <li>🚚 Turuncu tuz kamyonu karı eritir. <b>Üstüne dokun</b>, kayıp bir süre dursun.</li>
          <li>🔥 Kırmızımsı ılık lodos bulutlarına değme: bir süre kar yerine yağmur yağdırırsın, kar erir.</li>
          <li>❄️ Büyük kar tanesini yakala: tipi başlar, daha geniş ve daha çok yağarsın.</li></ol>
          <button class="kt-btn kt-display" data-close>${g.state === 'intro' ? 'Başla' : 'Devam'}</button>`);
        m.querySelector('[data-close]').onclick = () => { m.hidden = true; g.paused = was; if (g.state === 'intro') begin(); };
      }
      function intro() {
        const m = modal(`<div class="kt-big">${L.yb ? '🎄' : '🌙'}</div><h3 class="kt-display">${esc(L.name)}</h3><p>${esc(L.intro)}</p>
          <p class="kt-goal">Hedef: sabaha kadar kar ölçer <b>%${L.target}</b></p>
          <div class="kt-row"><button class="kt-btn ghost" data-h>Nasıl oynanır?</button><button class="kt-btn kt-display" data-go>Gece başlasın ❄️</button></div>`);
        m.querySelector('[data-go]').onclick = () => { m.hidden = true; begin(); };
        m.querySelector('[data-h]').onclick = help;
      }
      function begin() { g.state = 'run'; g.paused = false; if (L.tut) coach('👆 Bulutu sürükle ve şehrin üstünde gezdir. Kar yere birikiyor!'); }
      function coach(msg) { const b = $('.kt-coach'); if (!msg) { b.hidden = true; return; } b.innerHTML = msg; b.hidden = false; }
      function note() {
        const [who, txt] = NOTES[g.noteI++ % NOTES.length];
        const box = $('.kt-notes'), n = document.createElement('div'); n.className = 'kt-note';
        n.innerHTML = `<b>${esc(who)}</b><span>${esc(txt)}</span>`; box.appendChild(n); snd.ping();
        while (box.children.length > 2) box.firstChild.remove();
        setTimeout(() => n.classList.add('out'), 3800); setTimeout(() => n.remove(), 4300);
      }

      function finish() {
        g.state = 'end';
        const pct = Math.round(g.avg * 100), ok = pct >= L.target;
        const stars = !ok ? 0 : pct >= L.target + 20 ? 3 : pct >= L.target + 10 ? 2 : 1;
        if (stars > (save.stars[L.id] || 0)) save.stars[L.id] = stars;
        if (pct > (save.best[L.id] || 0)) save.best[L.id] = pct;
        persist();
        ok ? snd.win() : snd.lose();
        const next = LEVELS.findIndex((l, i) => i > li && !l.yb && unlocked(i));
        const winLines = ['Okullar tatil! Kızaklar hazır, kardan adam yarışı başlasın! ⛄', 'Tatil! Sınıf grubu çıldırdı, bildirimler susmuyor 🎉', 'Tatil! Annen bile sevindi, sıcak salep yapıyor ☕'];
        const loseLines = ['Okul var. Kar biraz cılız kaldı, çantanı hazırla 🎒', 'Okul var! Sınıf grubunda yas ilan edildi 😭', 'Valilik: "Yollar açık." Hadi bakalım, servis kapıda 🚌'];
        const m = modal(`<div class="kt-big">${ok ? '🛷' : '🎒'}</div>
          <div class="kt-ann"><span>📢 Valilik duyurusu</span><b class="kt-display">${ok ? 'Okullar yarın TATİL!' : 'Eğitime ara verilmemiştir.'}</b></div>
          <p>${esc((ok ? winLines : loseLines)[Math.floor(Math.random() * 3)])}</p>
          ${ok ? `<div class="kt-res-stars">${'<b>★</b>'.repeat(stars)}${'<span>★</span>'.repeat(3 - stars)}</div>` : ''}
          <p class="kt-goal">Kar ölçer: <b>%${pct}</b> (hedef %${L.target})${g.skids ? ` · ${g.skids} kamyon kaydı` : ''}</p>
          <div class="kt-row"><button class="kt-btn ghost" data-r="again">↻ Tekrar</button>${ok && next >= 0 ? '<button class="kt-btn" data-r="next">Sonraki gece →</button>' : '<button class="kt-btn" data-r="menu">Geceler</button>'}</div>`);
        m.querySelector('[data-r="again"]').onclick = () => play(li);
        const n = m.querySelector('[data-r="next"]'); if (n) n.onclick = () => play(next);
        const me = m.querySelector('[data-r="menu"]'); if (me) me.onclick = showMenu;
      }

      // ----- güncelle -----
      function step(dt) {
        const cl = g.cloud;
        if (keys.ArrowLeft) cl.tx -= 420 * dt; if (keys.ArrowRight) cl.tx += 420 * dt;
        if (keys.ArrowUp) cl.ty -= 300 * dt; if (keys.ArrowDown) cl.ty += 300 * dt;
        cl.tx = Math.max(cl.s * .6, Math.min(W - cl.s * .6, cl.tx)); cl.ty = Math.max(H * .12, Math.min(g.groundY * .62, cl.ty));
        cl.x += (cl.tx - cl.x) * Math.min(1, dt * 7); cl.y += (cl.ty - cl.y) * Math.min(1, dt * 7);
        g.time += dt; g.clock = Math.min(1, g.time / L.time);
        cl.rain = Math.max(0, cl.rain - dt); cl.tipi = Math.max(0, cl.tipi - dt);

        // yağış
        const rate = cl.tipi > 0 ? 110 : 55, spread = cl.s * (cl.tipi > 0 ? 1.5 : .85);
        let n = rate * dt; while (n > 0) { if (n >= 1 || Math.random() < n) g.flakes.push({ x: cl.x + (Math.random() * 2 - 1) * spread, y: cl.y + cl.s * .25, vx: (Math.random() - .5) * 20, vy: cl.rain > 0 ? 420 : 110 + Math.random() * 60, rain: cl.rain > 0, r: 1.5 + Math.random() * 2.5, ph: Math.random() * TAU }); n--; }
        const maxH = (H - g.groundY) * .9 + 18;
        for (let i = g.flakes.length - 1; i >= 0; i--) {
          const f = g.flakes[i]; f.x += (f.vx + (f.rain ? 0 : Math.sin(g.time * 3 + f.ph) * 18)) * dt; f.y += f.vy * dt;
          const col = Math.max(0, Math.min(COLS - 1, Math.floor(f.x / cw())));
          const surf = g.groundY + 8 - g.depth[col] * maxH;
          if (f.y >= surf) {
            if (f.rain) g.depth[col] = Math.max(0, g.depth[col] - .006);
            else if (f.x >= 0 && f.x <= W) g.depth[col] = Math.min(1, g.depth[col] + (cl.tipi > 0 ? .0045 : .0042) * (1 - g.depth[col] * .3));
            g.flakes.splice(i, 1);
          }
        }
        for (let i = 0; i < COLS; i++) g.depth[i] = Math.max(0, g.depth[i] - L.melt * dt * (g.depth[i] > .05 ? 1 : .3));

        // kamyonlar
        const ts = truckS();
        for (const tr of g.trucks) {
          if (!tr.active) { tr.wait -= dt; if (tr.wait <= 0) { tr.active = true; tr.x = tr.dir > 0 ? -ts : W + ts; } continue; }
          if (tr.skid > 0) { tr.skid -= dt; tr.x += tr.dir * 25 * dt * Math.max(0, tr.skid - 2.4); continue; }
          tr.x += tr.dir * W * .085 * tr.speed * dt;
          const col = Math.floor(tr.x / cw());
          for (const cc of [col, col - tr.dir]) if (cc >= 0 && cc < COLS) g.depth[cc] = Math.max(0, g.depth[cc] - .34 * dt);
          if (Math.random() < dt * 30) g.fx.push({ salt: true, x: tr.x - tr.dir * ts * .8, y: truckY() - ts * .3, vx: -tr.dir * (40 + Math.random() * 60), vy: -40 - Math.random() * 40, t: .6 });
          if ((tr.dir > 0 && tr.x > W + ts) || (tr.dir < 0 && tr.x < -ts)) { tr.active = false; tr.dir *= -1; tr.wait = 2.5 + Math.random() * 3; }
        }
        // lodos
        if (L.gust && g.time > 6 && Math.random() < dt * .09 * L.gust && g.gusts.length < L.gust + 1) {
          const dir = Math.random() < .5 ? 1 : -1;
          g.gusts.push({ x: dir > 0 ? -60 : W + 60, y: H * .12 + Math.random() * (g.groundY * .5), dir, sp: W * (.16 + Math.random() * .1), r: 30 + Math.random() * 14 });
        }
        for (let i = g.gusts.length - 1; i >= 0; i--) {
          const gu = g.gusts[i]; gu.x += gu.dir * gu.sp * dt;
          if (Math.hypot(gu.x - cl.x, gu.y - cl.y) < gu.r + cl.s * .5 && cl.rain <= 0) { cl.rain = 3; snd.rain(); g.fx.push({ x: cl.x, y: cl.y - cl.s * .6, text: 'Lodos! Yağmur 🌧️', t: 1.4 }); if (L.tut) coach(null); }
          if (gu.x < -100 || gu.x > W + 100) g.gusts.splice(i, 1);
        }
        // bonus
        if (g.bonuses.length < 1 && Math.random() < dt * .045 * L.bonus) g.bonuses.push({ x: W * (.1 + Math.random() * .8), y: -20, vy: 40, ph: Math.random() * 9 });
        if (L.tut && g.time > 12 && g.time < 13 && !g.bonuses.length) g.bonuses.push({ x: W * .7, y: -20, vy: 40, ph: 0 });
        for (let i = g.bonuses.length - 1; i >= 0; i--) {
          const b = g.bonuses[i]; b.y += b.vy * dt; b.x += Math.sin(g.time * 2 + b.ph) * 30 * dt;
          if (Math.hypot(b.x - cl.x, b.y - cl.y) < cl.s * .8) { cl.tipi = 6; snd.bonus(); g.fx.push({ x: cl.x, y: cl.y - cl.s * .6, text: 'TİPİ! ❄️❄️', t: 1.4 }); g.bonuses.splice(i, 1); if (L.tut) coach(null); continue; }
          if (b.y > g.groundY * .7) g.bonuses.splice(i, 1);
        }
        for (let i = g.fx.length - 1; i >= 0; i--) { const f = g.fx[i]; f.t -= dt; if (f.salt) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 300 * dt; } else f.y -= 24 * dt; if (f.t <= 0) g.fx.splice(i, 1); }

        g.avg = g.depth.reduce((a, b) => a + b, 0) / COLS;
        g.noteT -= dt; if (g.noteT <= 0) { g.noteT = 9 + Math.random() * 5; note(); }
        if (L.tut) {
          if (g.time > 8 && g.time < 8.1) coach('Kar her yerde aynı yükseklikte birikmez. <b>Boş kalan yerlere</b> de git!');
          if (g.time > 12.5 && g.time < 12.6) coach('❄️ Büyük kar tanesi düşüyor! Bulutla <b>yakala</b>, tipi başlasın.');
          if (g.time > 22 && g.time < 22.1) coach('Sağ üstteki çubuk sabah 07.00\'de <b>çizgiyi geçerse</b> okullar tatil!');
          if (g.time > 30 && g.time < 30.1) coach(null);
        }
        if (g.clock >= 1) finish();
      }

      function render(t) {
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        drawScene(c, W, H, g, t);
        drawSnowLayer(c, W, H, g);
        // kamyonlar
        const ts = truckS();
        g.trucks.forEach(tr => { if (tr.active) drawTruck(c, tr.x, truckY(), ts, tr.dir, tr.skid, t); });
        // kar
        c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 1.2; c.fillStyle = '#fff';
        for (const f of g.flakes) {
          if (f.rain) { c.strokeStyle = 'rgba(140,190,255,.8)'; c.beginPath(); c.moveTo(f.x, f.y); c.lineTo(f.x, f.y + 8); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.95)'; }
          else if (f.r > 3.3) drawFlake(c, f.x, f.y, f.r * 1.3); else { c.beginPath(); c.arc(f.x, f.y, f.r, 0, TAU); c.fill(); }
        }
        // lodos
        for (const gu of g.gusts) {
          const gr = c.createRadialGradient(gu.x, gu.y, 4, gu.x, gu.y, gu.r * 1.3); gr.addColorStop(0, 'rgba(255,150,90,.9)'); gr.addColorStop(1, 'rgba(255,120,80,0)');
          c.fillStyle = gr; c.beginPath(); c.arc(gu.x, gu.y, gu.r * 1.3, 0, TAU); c.fill();
          c.strokeStyle = 'rgba(255,220,180,.8)'; c.lineWidth = 2.5; c.lineCap = 'round';
          for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(gu.x - gu.dir * gu.r * 1.6, gu.y + k * 9); c.quadraticCurveTo(gu.x - gu.dir * gu.r * .6, gu.y + k * 9 - 8, gu.x + gu.dir * gu.r * .3, gu.y + k * 9); c.stroke(); }
          c.font = `${gu.r}px serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🥵', gu.x, gu.y);
        }
        for (const b of g.bonuses) { c.save(); c.translate(b.x, b.y); c.rotate(t); c.strokeStyle = '#bfe6ff'; c.lineWidth = 4; c.lineCap = 'round'; drawFlake(c, 0, 0, 18); c.strokeStyle = '#fff'; c.lineWidth = 2; drawFlake(c, 0, 0, 18); c.restore(); c.fillStyle = 'rgba(190,230,255,.25)'; c.beginPath(); c.arc(b.x, b.y, 26 + Math.sin(t * 5) * 3, 0, TAU); c.fill(); }
        const cl = g.cloud;
        drawCloud(c, cl.x, cl.y, cl.s, g.avg * 100 >= L.target ? 'happy' : 'ok', t, cl.rain > 0);
        if (cl.tipi > 0) { c.strokeStyle = `rgba(190,230,255,${.5 + .3 * Math.sin(t * 10)})`; c.lineWidth = 3; c.beginPath(); c.ellipse(cl.x, cl.y, cl.s * 1.1, cl.s * .7, 0, 0, TAU); c.stroke(); }
        for (const f of g.fx) {
          if (f.salt) { c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(f.x, f.y, 2.5, 2.5); continue; }
          c.globalAlpha = Math.min(1, f.t * 2); c.font = '700 16px Fredoka, sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = 'rgba(20,30,60,.7)'; c.strokeText(f.text, f.x, f.y); c.fillStyle = '#fff'; c.fillText(f.text, f.x, f.y); c.globalAlpha = 1;
        }
        if (g.paused && g.state === 'run' && $('.kt-modal').hidden) { c.fillStyle = 'rgba(10,15,40,.5)'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; c.font = '700 26px Fredoka, sans-serif'; c.textAlign = 'center'; c.fillText('Durdu (P)', W / 2, H / 2); }
        // HUD
        const mins = Math.floor(g.clock * 9 * 60), hh = (22 + Math.floor(mins / 60)) % 24, mm = Math.floor(mins % 60 / 10) * 10;
        $('.kt-clock').textContent = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
        const pct = Math.round(g.avg * 100);
        $('[data-pct]').textContent = '%' + pct; const bar = $('[data-bar]'); bar.style.width = Math.min(100, pct) + '%'; bar.classList.toggle('ok', pct >= L.target);
      }

      let last = performance.now();
      function frame(now) {
        const dt = Math.min(.05, (now - last) / 1000); last = now;
        if (g.state === 'run' && !g.paused) step(dt);
        render(now / 1000);
        raf = requestAnimationFrame(frame);
      }
      const ro = new ResizeObserver(resize); ro.observe(root); cleanup.push(() => ro.disconnect());
      const vis = () => { if (document.hidden && g.state === 'run') g.paused = true; };
      document.addEventListener('visibilitychange', vis); cleanup.push(() => document.removeEventListener('visibilitychange', vis));
      resize(); intro();
      raf = requestAnimationFrame(frame);
      window.__kar = { g, step, finish };
    }

    showMenu();
    return { destroy() { stop(); root.remove(); } };
  }

  Portal.register({
    slug: 'kar-tatili',
    title: 'Kar Tatili',
    category: 'aksiyon',
    isNew: true,
    short: 'Okullar tatil olsun!',
    tags: ['kar', 'kış', 'okul', 'tatil', 'beceri', 'mobil', 'yılbaşı'],
    heroFacts: [`${LEVELS.length} gece`, 'Tuz kamyonları', 'Sınıf grubu mesajları', 'Mobilde de oynanır'],
    description: 'Herkes aynı soruyu soruyor: "Yarın okullar tatil mi?" Bu gece cevabı sen belirliyorsun! Küçük bir kar bulutu olarak şehrin üstünde gez, her yere kar yağdır. Tuz kamyonları karı eritmeye çalışacak; üstlerine dokun, kayıp dursunlar. Ilık lodosa yakalanırsan yağmur yağdırırsın. Sabah 07.00\'de kar yeterince birikmişse okullar tatil!',
    howTo: [
      'Bir gece seç. İlk gece adım adım öğretir.',
      'Ekranda parmağını ya da fareyi sürükle: bulut peşinden gelir ve altına kar yağdırır.',
      'Kar bir yerde ancak belli bir yüksekliğe kadar birikir, o yüzden şehrin her yerine yağdır.',
      'Turuncu tuz kamyonuna dokun, kayıp bir süre dursun. Kırmızımsı lodos bulutlarından kaç.',
      'Büyük kar tanesini yakalarsan tipi başlar.',
      'Sabah 07.00\'de kar ölçer çizgiyi geçerse okullar tatil olur. Ne kadar fazla kar, o kadar yıldız.',
    ],
    controls: [
      ['Sürükle', 'Bulutu taşı'],
      ['Kamyona dokun', 'Tuz kamyonunu kaydır'],
      ['← → ↑ ↓', 'Bulutu klavyeyle taşı'],
      ['P', 'Duraklat'],
    ],
    drawCover,
    mount,
  });
})();

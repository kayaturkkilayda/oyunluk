/*
 * Slime Atölyesi — müşterilerin siparişine göre slime hazırla.
 * Taban seç, renk damlat, süs ekle, sonra parmağınla çekip ezip yoğur.
 * Slime yumuşak bir gövde: kenarında yaylarla bağlı noktalar var, dokunuşa göre esner ve titrer.
 */
(function () {
  'use strict';
  const Portal = window.Portal;
  const TAU = Math.PI * 2;

  // ---------- veriler ----------
  const BASES = {
    bulut: { name: 'Bulut', icon: '☁️', k: 34, damp: .9, alpha: 1, desc: 'Kabarık, mat, yumuşacık' },
    seffaf: { name: 'Şeffaf', icon: '💧', k: 70, damp: .94, alpha: .62, desc: 'Cam gibi, jöle gibi titrer' },
    tereyagi: { name: 'Tereyağı', icon: '🧈', k: 48, damp: .91, alpha: 1, desc: 'Pürüzsüz, saten parlak' },
  };
  const COLORS = [
    ['kirmizi', 'Kırmızı', '#e8394a'], ['pembe', 'Pembe', '#ff7eb6'], ['turuncu', 'Turuncu', '#ff9a2e'],
    ['sari', 'Sarı', '#ffd83b'], ['yesil', 'Yeşil', '#3ec46d'], ['turkuaz', 'Turkuaz', '#2fd0c9'],
    ['mavi', 'Mavi', '#3a7bf0'], ['mor', 'Mor', '#9b5de5'], ['beyaz', 'Beyaz', '#ffffff'], ['siyah', 'Siyah', '#2b2b33'],
  ];
  const COLOR = Object.fromEntries(COLORS.map(([id, name, hex]) => [id, { name, hex }]));
  const ADDINS = {
    gumus: { name: 'Gümüş sim', icon: '✨' }, altin: { name: 'Altın sim', icon: '🌟' }, gokkusagi: { name: 'Gökkuşağı simi', icon: '🌈' },
    kopuk: { name: 'Köpük topu', icon: '⚪' }, yildiz: { name: 'Yıldız pul', icon: '⭐' }, kalp: { name: 'Kalp pul', icon: '💗' },
    boncuk: { name: 'Kırmızı boncuk', icon: '🔴' }, kar: { name: 'Kar tanesi pul', icon: '❄️' },
  };

  // Siparişler. color: damla tarifi (oran önemli, sayı değil)
  const LEVELS = [
    { id: 'ilk', who: 'Atölye ustası', face: '🧑‍🍳', tut: true, base: 'bulut', color: { pembe: 1 }, add: [],
      say: 'Hoş geldin çırak! İlk iş: pembe, bulut gibi kabarık bir slime. Süs yok, sade olsun.' },
    { id: 'elif', who: 'Komşu kızı Elif', face: '👧', base: 'bulut', color: { mor: 1, beyaz: 1 }, add: ['gumus'],
      say: 'Pastel mor istiyorum, bulut gibi olsun, bir de gümüş simli! Okulda herkes kıskanacak.' },
    { id: 'berk', who: 'Kuzen Berk', face: '👦', base: 'seffaf', color: { yesil: 1, sari: 1 }, add: ['kopuk'],
      say: 'Fıstık yeşili, şeffaf, içinde köpük topları. Uzaylı sümüğü gibi dursun, ablamı korkutacağım.' },
    { id: 'yonetici', who: 'Apartman yöneticisi Nezihe Hanım', face: '👵', base: 'tereyagi', color: { beyaz: 1, siyah: 1 }, add: [],
      say: 'Gri olsun, aidat makbuzu gibi. Tereyağı kıvamında, süssüz. Toplantıda stres atmak için. Ciddi bir slime.' },
    { id: 'kedi', who: 'Kedi Paşa', face: '🐱', base: 'tereyagi', color: { turuncu: 1 }, add: ['yildiz'],
      say: 'Miyav. (Çeviri: turuncu, tereyağı gibi, içinde parlak pullar. Balık pulu yoksa yıldız da olur.)' },
    { id: 'ogretmen', who: 'Sınıf öğretmeni', face: '🧑‍🏫', base: 'seffaf', color: { mavi: 1 }, add: ['altin'],
      say: 'Masmavi, şeffaf, altın simli. Teneffüste oynanacak, derste görürsem toplarım, söyleyeyim!' },
    { id: 'siber', who: 'Siber Pazartesi müşterisi', face: '🛒', base: 'bulut', color: { turkuaz: 1 }, add: ['gokkusagi', 'kalp'],
      say: 'İndirimde yedi tane aldım, hiçbiri gökkuşağı simli değildi! Turkuaz bulut, gökkuşağı simi ve kalpler. Kargo beklemem.' },
    { id: 'kardes', who: 'Minik kardeş', face: '👶', base: 'tereyagi', color: { sari: 1, beyaz: 1 }, add: [],
      say: 'Sarıııı! (Annesi: açık sarı, tereyağı kıvamı lütfen. Süs koymayın, ağzına atıyor.)' },
    { id: 'dede', who: 'Mahallenin dedesi', face: '👴', base: 'tereyagi', color: { beyaz: 1 }, add: ['boncuk'],
      say: 'Bizim zamanımızda slime yoktu evladım, hamur vardı. Bembeyaz yap, içine de kırmızı boncuk at, nar gibi olsun.' },
    { id: 'asmr', who: 'ASMR kanalı açan abla', face: '🎧', base: 'seffaf', color: { kirmizi: 1 }, add: ['altin', 'kopuk', 'yildiz'],
      say: 'Kırmızı, şeffaf; altın sim, köpük topu ve yıldız. Çıtır çıtır sesi olsun, mikrofonu yakına koyacağım.' },
    { id: 'gece', who: 'Gece kuşu ev arkadaşı', face: '🦉', base: 'seffaf', color: { mor: 2, mavi: 1, siyah: 1 }, add: ['gumus', 'yildiz'],
      say: 'Gece gökyüzü gibi olsun: koyu mor-lacivert, şeffaf, gümüş sim ve yıldızlar. Uyuyamayınca sıkacağım.' },
    { id: 'kardanadam', who: 'Kardan adam', face: '⛄', yb: true, base: 'bulut', color: { beyaz: 1 }, add: ['kar', 'gumus'],
      say: 'Erimeden bir slime isterim: bembeyaz bulut, kar taneleri ve gümüş sim. Sıcak çikolatayı yaklaştırma!' },
    { id: 'agac', who: 'Yılbaşı ağacı', face: '🎄', yb: true, base: 'seffaf', color: { yesil: 1 }, add: ['boncuk', 'altin'],
      say: 'Ben de süslenmek isterim! Yeşil, şeffaf, kırmızı boncuklu ve altın simli. Tepeye yıldız takmayı unutma.' },
  ];

  // ---------- renk yardımcıları ----------
  const hex2rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const lin = c => { c /= 255; return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); };
  const delin = c => Math.round(255 * (c <= .0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - .055));
  function mix(recipe) {
    let n = 0; const acc = [0, 0, 0];
    for (const id in recipe) { const w = recipe[id]; if (!w) continue; const rgb = hex2rgb(COLOR[id].hex); for (let i = 0; i < 3; i++) acc[i] += lin(rgb[i]) * w; n += w; }
    if (!n) return null;
    return acc.map(v => delin(v / n));
  }
  function lab(rgb) {
    const [r, g, b] = rgb.map(lin);
    let x = (r * .4124 + g * .3576 + b * .1805) / .95047, y = r * .2126 + g * .7152 + b * .0722, z = (r * .0193 + g * .1192 + b * .9505) / 1.08883;
    const f = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
    x = f(x); y = f(y); z = f(z);
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  }
  function colorMatch(a, b) {
    if (!a || !b) return 0;
    const A = lab(a), B = lab(b);
    const d = Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]);
    return Math.max(0, Math.min(1, 1 - (d - 3) / 45));
  }
  const css = (rgb, a = 1) => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`;
  const shade = (rgb, t) => rgb.map(v => Math.round(t > 0 ? v + (255 - v) * t : v * (1 + t)));
  const baseTint = { bulut: [250, 248, 252], seffaf: [222, 238, 246], tereyagi: [255, 241, 196] };

  // ---------- ses ----------
  function makeAudio() {
    let ac = null, muted = false;
    const ctx = () => { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); decodeAll(ac); } catch (e) { return null; } } if (ac.state === 'suspended') ac.resume(); return ac; };
    let noise = null;
    // Gerçek slime kayıtları (Freesound, CC0): bkz. ses/KAYNAKLAR.md
    const FILES = { ezme1: 1, ezme2: 1.9, cekme: 2.4, sapla: 1.6 }; // ad: ses düzeyi düzeltmesi
    const raw = {}, bufs = {};
    Object.keys(FILES).forEach(n => {
      try { raw[n] = fetch('games/slime-atolyesi/ses/' + n + '.mp3').then(r => r.ok ? r.arrayBuffer() : null).catch(() => null); } catch (e) { raw[n] = Promise.resolve(null); }
    });
    let decoding = false;
    function decodeAll(a) {
      if (decoding) return; decoding = true;
      Object.keys(raw).forEach(n => raw[n].then(ab => ab && a.decodeAudioData(ab, b => { bufs[n] = b; }, () => {})));
    }
    function sample(a, name, rate, vol, lowpass, maxDur) {
      decodeAll(a);
      const b = bufs[name]; if (!b) return false;
      const t = a.currentTime, s = a.createBufferSource(), g = a.createGain();
      s.buffer = b; s.playbackRate.value = rate; g.gain.value = Math.min(1.5, vol * FILES[name] * .55);
      let node = s;
      if (lowpass) { const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lowpass; s.connect(f); node = f; }
      node.connect(g); g.connect(a.destination);
      s.start(t); if (maxDur) { g.gain.setValueAtTime(g.gain.value, t + maxDur * .7); g.gain.linearRampToValueAtTime(0, t + maxDur); s.stop(t + maxDur + .01); }
      return true;
    }
    function noiseBuf(a) { if (noise) return noise; noise = a.createBuffer(1, a.sampleRate * .5, a.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return noise; }
    return {
      get muted() { return muted; }, set muted(v) { muted = v; },
      squish(amount, base) {
        const a = !muted && ctx(); if (!a) return;
        // gerçek kayıt: taban türüne göre hız/ton değişir (bulut tok, şeffaf ıslak ve parlak)
        const r = Math.random(), pick = amount > .6 && r < .5 ? 'cekme' : r < .75 ? 'ezme1' : 'ezme2';
        const rate = (base === 'bulut' ? .78 : base === 'seffaf' ? 1.18 : .96) * (.9 + Math.random() * .2);
        if (sample(a, pick, rate, .35 + amount * .65, base === 'bulut' ? 2200 : base === 'tereyagi' ? 4200 : 0)) return;
        const t = a.currentTime, s = a.createBufferSource(); s.buffer = noiseBuf(a);
        const f = a.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = base === 'seffaf' ? 6 : 2.5;
        const f0 = (base === 'bulut' ? 500 : base === 'seffaf' ? 1300 : 800) * (0.7 + Math.random() * .6);
        f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f0 * (.4 + amount * .4), t + .16);
        const g = a.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.18 * Math.min(1, .3 + amount), t + .02); g.gain.exponentialRampToValueAtTime(.001, t + .2);
        s.connect(f); f.connect(g); g.connect(a.destination); s.start(t, Math.random() * .3); s.stop(t + .22);
      },
      pop() {
        const a = !muted && ctx(); if (!a) return;
        if (sample(a, 'sapla', 1 + Math.random() * .25, .9, 0)) return;
        const t = a.currentTime, o = a.createOscillator(), g = a.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(380 + Math.random() * 200, t); o.frequency.exponentialRampToValueAtTime(90, t + .09);
        g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.001, t + .11);
        o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + .12);
      },
      crackle() {
        const a = !muted && ctx(); if (!a) return;
        if (bufs.ezme1) { // kabarcık patlaması: kısa, hızlı çalınmış ıslak tıkırtılar
          for (let i = 0; i < 4; i++) setTimeout(() => sample(a, i % 2 ? 'ezme1' : 'sapla', 1.7 + Math.random() * .6, .45, 0, .09), i * 45 + Math.random() * 30);
          return;
        }
        for (let i = 0; i < 4; i++) setTimeout(() => this.pop(), i * 35 + Math.random() * 30);
      },
      ding(n = 0) {
        const a = !muted && ctx(); if (!a) return;
        const t = a.currentTime, o = a.createOscillator(), g = a.createGain();
        o.type = 'triangle'; o.frequency.value = [660, 784, 988, 1318][n % 4];
        g.gain.setValueAtTime(.14, t); g.gain.exponentialRampToValueAtTime(.001, t + .35);
        o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + .36);
      },
      drop() {
        const a = !muted && ctx(); if (!a) return;
        const t = a.currentTime, o = a.createOscillator(), g = a.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(900, t); o.frequency.exponentialRampToValueAtTime(1800, t + .07);
        g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .12);
        o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + .13);
      },
    };
  }

  // ---------- slime gövdesi ----------
  function makeBlob(N) {
    const pts = [];
    for (let i = 0; i < N; i++) pts.push({ x: 0, y: 0, vx: 0, vy: 0 });
    return { N, pts, cx: 0, cy: 0, R: 100, inited: false };
  }
  function restOf(b, i, t) {
    const a = i / b.N * TAU;
    const wob = 1 + .025 * Math.sin(t * 1.6 + a * 3);
    return [b.cx + Math.cos(a) * b.R * 1.18 * wob, b.cy + Math.sin(a) * b.R * .78 * wob + (Math.sin(a) > 0 ? b.R * .06 * Math.sin(a) : 0)];
  }
  function placeBlob(b, cx, cy, R) {
    b.cx = cx; b.cy = cy; b.R = R;
    if (!b.inited) { b.pts.forEach((p, i) => { const r = restOf(b, i, 0); p.x = r[0]; p.y = r[1]; }); b.inited = true; }
  }
  function blobPath(c, pts) {
    const n = pts.length;
    c.beginPath();
    const m = (a, b) => [(a.x + b.x) / 2, (a.y + b.y) / 2];
    let s = m(pts[n - 1], pts[0]); c.moveTo(s[0], s[1]);
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n], e = m(p, q); c.quadraticCurveTo(p.x, p.y, e[0], e[1]); }
    c.closePath();
  }
  function centroid(pts) { let x = 0, y = 0; pts.forEach(p => { x += p.x; y += p.y; }); return [x / pts.length, y / pts.length]; }
  function edgeAt(pts, a) {
    const n = pts.length, f = ((a % TAU) + TAU) % TAU / TAU * n, i = Math.floor(f) % n, j = (i + 1) % n, t = f - Math.floor(f);
    return [pts[i].x + (pts[j].x - pts[i].x) * t, pts[i].y + (pts[j].y - pts[i].y) * t];
  }

  // süs parçacıkları
  function makeBits(type, rnd) {
    const n = { gumus: 70, altin: 70, gokkusagi: 80, kopuk: 16, yildiz: 14, kalp: 12, boncuk: 14, kar: 12 }[type];
    const out = [];
    for (let i = 0; i < n; i++) out.push({ type, a: rnd() * TAU, f: Math.sqrt(rnd()) * .86, rot: rnd() * TAU, s: .6 + rnd() * .7, hue: rnd() * 360, tw: rnd() * TAU });
    return out;
  }
  function drawStar(c, x, y, r, rot) {
    c.beginPath();
    for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    c.closePath();
  }
  function drawHeart(c, x, y, r, rot) {
    c.save(); c.translate(x, y); c.rotate(rot); c.beginPath();
    c.moveTo(0, r * .35); c.bezierCurveTo(-r * 1.1, -r * .35, -r * .45, -r * 1.05, 0, -r * .4); c.bezierCurveTo(r * .45, -r * 1.05, r * 1.1, -r * .35, 0, r * .35);
    c.restore();
  }
  function drawFlake(c, x, y, r, rot) {
    c.save(); c.translate(x, y); c.rotate(rot); c.beginPath();
    for (let i = 0; i < 6; i++) { c.moveTo(0, 0); c.lineTo(0, -r); c.moveTo(0, -r * .55); c.lineTo(r * .25, -r * .78); c.moveTo(0, -r * .55); c.lineTo(-r * .25, -r * .78); c.rotate(Math.PI / 3); }
    c.restore();
  }
  function drawBits(c, bits, pts, cen, R, t) {
    for (const b of bits) {
      const e = edgeAt(pts, b.a), x = cen[0] + (e[0] - cen[0]) * b.f, y = cen[1] + (e[1] - cen[1]) * b.f;
      const tw = .55 + .45 * Math.sin(t * 4 + b.tw);
      switch (b.type) {
        case 'gumus': case 'altin': case 'gokkusagi': {
          const col = b.type === 'gumus' ? `rgba(235,240,255,${tw})` : b.type === 'altin' ? `rgba(255,205,70,${.6 + tw * .4})` : `hsla(${b.hue},95%,65%,${.6 + tw * .4})`;
          c.fillStyle = col; const r = R * .018 * b.s;
          c.save(); c.translate(x, y); c.rotate(b.rot); c.fillRect(-r, -r * .5, r * 2, r); c.restore();
          if (tw > .92) { c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x - r * 3, y); c.lineTo(x + r * 3, y); c.moveTo(x, y - r * 3); c.lineTo(x, y + r * 3); c.stroke(); }
          break;
        }
        case 'kopuk': {
          const r = R * .06 * b.s, g = c.createRadialGradient(x - r * .35, y - r * .35, r * .1, x, y, r);
          g.addColorStop(0, '#fff'); g.addColorStop(1, '#e6e6ee'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
          break;
        }
        case 'boncuk': {
          const r = R * .05 * b.s, g = c.createRadialGradient(x - r * .35, y - r * .35, r * .1, x, y, r);
          g.addColorStop(0, '#ff8a8a'); g.addColorStop(1, '#c4121f'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
          break;
        }
        case 'yildiz': drawStar(c, x, y, R * .06 * b.s, b.rot); c.fillStyle = '#ffd23f'; c.fill(); c.strokeStyle = '#e0a400'; c.lineWidth = 1; c.stroke(); break;
        case 'kalp': drawHeart(c, x, y, R * .065 * b.s, b.rot * .3); c.fillStyle = '#ff5c9a'; c.fill(); break;
        case 'kar': drawFlake(c, x, y, R * .07 * b.s, b.rot); c.strokeStyle = '#ffffff'; c.lineWidth = Math.max(1.5, R * .012); c.lineCap = 'round'; c.stroke(); c.strokeStyle = 'rgba(120,170,230,.6)'; c.lineWidth = 1; c.stroke(); break;
      }
    }
  }

  function drawSlime(c, st, t) {
    const { blob, base } = st, pts = blob.pts, R = blob.R;
    const rgb = st.rgb || baseTint[base || 'bulut'];
    const B = BASES[base || 'bulut'];
    const cen = centroid(pts);
    // gölge
    c.save(); c.fillStyle = 'rgba(60,30,60,.16)'; c.beginPath(); c.ellipse(cen[0], blob.cy + R * .82, R * 1.3, R * .16, 0, 0, TAU); c.fill(); c.restore();
    c.save();
    blobPath(c, pts);
    const g = c.createRadialGradient(cen[0] - R * .35, cen[1] - R * .4, R * .1, cen[0], cen[1], R * 1.4);
    g.addColorStop(0, css(shade(rgb, .35), B.alpha)); g.addColorStop(.55, css(rgb, B.alpha)); g.addColorStop(1, css(shade(rgb, -.22), B.alpha));
    c.fillStyle = g; c.fill();
    c.clip();
    if (base === 'bulut') { // mat köpük dokusu
      c.fillStyle = 'rgba(255,255,255,.18)';
      for (const d of st.fluff) { const e = edgeAt(pts, d.a); c.beginPath(); c.arc(cen[0] + (e[0] - cen[0]) * d.f, cen[1] + (e[1] - cen[1]) * d.f, R * .05 * d.s, 0, TAU); c.fill(); }
    }
    if (base === 'seffaf') { // hava kabarcıkları
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.2;
      for (const d of st.bubbles) { const e = edgeAt(pts, d.a); c.beginPath(); c.arc(cen[0] + (e[0] - cen[0]) * d.f, cen[1] + (e[1] - cen[1]) * d.f, R * .02 * d.s, 0, TAU); c.stroke(); }
    }
    for (const id in st.bits) drawBits(c, st.bits[id], pts, cen, R, t);
    // parlama
    const top = edgeAt(pts, Math.PI * 1.32), top2 = edgeAt(pts, Math.PI * 1.6);
    c.fillStyle = `rgba(255,255,255,${base === 'bulut' ? .25 : .55})`;
    c.beginPath(); c.ellipse((top[0] + top2[0]) / 2 + R * .12, (top[1] + top2[1]) / 2 + R * .2, R * .32, R * .1, -.25, 0, TAU); c.fill();
    c.fillStyle = `rgba(255,255,255,${base === 'bulut' ? .2 : .7})`;
    c.beginPath(); c.arc(top2[0] + R * .25, top2[1] + R * .2, R * .05, 0, TAU); c.fill();
    if (base === 'tereyagi') { c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = R * .05; c.beginPath(); c.ellipse(cen[0], cen[1] + R * .1, R * .75, R * .4, 0, Math.PI * .1, Math.PI * .9); c.stroke(); }
    c.restore();
    blobPath(c, pts); c.strokeStyle = css(shade(rgb, -.35), .35); c.lineWidth = 2; c.stroke();
  }

  // ---------- kapak ----------
  function drawCover(cv) {
    const c = cv.getContext('2d'), W = cv.width, H = cv.height;
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#ffd6ec'); g.addColorStop(1, '#c9b8ff');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,.35)';
    for (let i = 0; i < 14; i++) { c.beginPath(); c.arc((i * 97) % W, (i * 53) % H, 6 + (i % 4) * 4, 0, TAU); c.fill(); }
    const st = { blob: makeBlob(40), base: 'seffaf', rgb: [160, 95, 240], bits: {}, fluff: [], bubbles: [] };
    placeBlob(st.blob, W * .5, H * .55, Math.min(W, H) * .3);
    st.blob.pts.forEach((p, i) => { const a = i / 40 * TAU; p.x += Math.cos(a * 2) * 6 + (Math.cos(a) > .6 ? W * .08 * Math.cos(a) : 0); });
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    st.bits.gumus = makeBits('gumus', rnd); st.bits.yildiz = makeBits('yildiz', rnd);
    drawSlime(c, st, 1);
    if (window.Portal && Portal.xmas && Portal.xmas.on) Portal.xmas.paint(c, W, H, 41);
  }

  // ---------- oyun ----------
  function mount(el, api) {
    const KEY = api.gameStoreKey;
    const save = Object.assign({ stars: {}, seenHelp: false }, api.store.get(KEY, {}));
    const persist = () => api.store.set(KEY, save);
    const snd = makeAudio();
    const root = document.createElement('div');
    root.className = 'sl-root';
    el.appendChild(root);
    let raf = 0, view = null, cleanup = [];
    const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    const unlocked = i => LEVELS[i].yb || LEVELS[i].tut || i <= 1 || LEVELS.slice(0, i).filter(l => !l.yb).every(l => save.stars[l.id]);

    function stop() { cancelAnimationFrame(raf); cleanup.forEach(f => f()); cleanup = []; }

    // ----- bölüm listesi -----
    function showMenu() {
      stop(); view = 'menu';
      const total = LEVELS.reduce((s, l) => s + (save.stars[l.id] || 0), 0);
      const card = (l, i) => {
        const open = unlocked(i), st = save.stars[l.id] || 0;
        const sw = css(mix(l.color));
        return `<button class="sl-level${open ? '' : ' locked'}" data-i="${i}" ${open ? '' : 'disabled'}>
          <span class="sl-face" style="--sw:${sw}">${open ? l.face : '🔒'}</span>
          <span class="sl-lv-name sl-display">${esc(l.tut ? 'Nasıl oynanır?' : l.who)}</span>
          <span class="sl-lv-sub">${esc(BASES[l.base].name)} · ${Object.keys(l.color).map(k => COLOR[k].name).join(' + ')}</span>
          <span class="sl-stars">${'<b>★</b>'.repeat(st)}${'★'.repeat(3 - st)}</span>
        </button>`;
      };
      const yb = LEVELS.map((l, i) => [l, i]).filter(([l]) => l.yb), rest = LEVELS.map((l, i) => [l, i]).filter(([l]) => !l.yb);
      root.innerHTML = `<div class="sl-menu">
        <div class="sl-menu-head"><div><h2 class="sl-display">Slime Atölyesi</h2><p>Siparişleri dinle, slime'ı hazırla, yoğur ve teslim et.</p></div>
          <span class="sl-total">${total} / ${LEVELS.length * 3} <b>★</b></span></div>
        <button class="sl-free" data-free="1"><span>🫧</span><span><b class="sl-display">Serbest atölye</b><small>Sipariş yok, sadece çek, ez, keyfine bak.</small></span></button>
        <h3 class="sl-sec">🎄 Yılbaşı siparişleri</h3><div class="sl-levels">${yb.map(([l, i]) => card(l, i)).join('')}</div>
        <h3 class="sl-sec">Siparişler</h3>
        <div class="sl-levels">${rest.map(([l, i]) => card(l, i)).join('')}</div>
      </div>`;
      root.querySelectorAll('.sl-level').forEach(b => b.addEventListener('click', () => play(+b.dataset.i)));
      root.querySelector('.sl-free').addEventListener('click', () => play(-1));
    }

    // ----- atölye -----
    function play(li) {
      stop(); view = 'play';
      const L = li >= 0 ? LEVELS[li] : null;
      let s = 1234 + li * 77; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      const st = {
        blob: makeBlob(56), base: L ? null : 'bulut', drops: {}, rgb: null, bits: {}, knead: 0,
        fluff: Array.from({ length: 40 }, () => ({ a: rnd() * TAU, f: Math.sqrt(rnd()) * .9, s: .5 + rnd() })),
        bubbles: Array.from({ length: 26 }, () => ({ a: rnd() * TAU, f: Math.sqrt(rnd()) * .85, s: .5 + rnd() })),
      };
      const target = L ? mix(L.color) : null;
      root.innerHTML = `<div class="sl-play">
        <canvas class="sl-bg"></canvas><canvas class="sl-cv"></canvas>
        <div class="sl-top">
          <button class="sl-ib" data-a="back" aria-label="Siparişlere dön">←</button>
          ${L ? `<div class="sl-order"><span class="sl-who-face">${L.face}</span><div><b class="sl-display">${esc(L.who)}</b><p>${esc(L.say)}</p>
            <div class="sl-want"><span class="sl-chip">${BASES[L.base].icon} ${BASES[L.base].name}</span><span class="sl-chip"><i style="background:${css(target)}"></i>Bu renk</span>${L.add.map(a => `<span class="sl-chip">${ADDINS[a].icon} ${ADDINS[a].name}</span>`).join('') || '<span class="sl-chip">Süs yok</span>'}</div></div></div>`
            : `<div class="sl-order"><span class="sl-who-face">🫧</span><div><b class="sl-display">Serbest atölye</b><p>Ne istersen dene. Çek, ez, dokun.</p></div></div>`}
          <div class="sl-topbtns"><button class="sl-ib" data-a="help" aria-label="Nasıl oynanır?">?</button><button class="sl-ib" data-a="mute" aria-label="Sesi aç/kapat">🔊</button></div>
        </div>
        <div class="sl-meters">
          ${L ? '<div class="sl-meter"><span>Renk</span><span class="sl-mbar"><i data-m="color"></i></span></div>' : ''}
          <div class="sl-meter"><span>Kıvam</span><span class="sl-mbar"><i data-m="knead"></i></span></div>
        </div>
        <div class="sl-coach" hidden></div>
        <div class="sl-tray">
          <div class="sl-tabs"><button data-tab="taban" aria-pressed="true">1 · Taban</button><button data-tab="renk">2 · Renk</button><button data-tab="sus">3 · Süs</button>
            <button class="sl-deliver sl-display" data-a="deliver" ${L ? '' : 'hidden'} disabled>Teslim et ✓</button></div>
          <div class="sl-opts"></div>
        </div>
        <div class="sl-modal" hidden></div>
      </div>`;
      const $ = q => root.querySelector(q);
      const bg = $('.sl-bg'), cv = $('.sl-cv'), c = cv.getContext('2d');
      let W = 0, H = 0, dpr = 1, tab = 'taban';

      function resize() {
        const r = root.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1);
        W = r.width; H = r.height;
        [bg, cv].forEach(k => { k.width = W * dpr; k.height = H * dpr; k.style.width = W + 'px'; k.style.height = H + 'px'; });
        $('.sl-meters').style.top = $('.sl-top').offsetHeight + 'px';
        const topH = $('.sl-top').offsetHeight + $('.sl-meters').offsetHeight, trayH = $('.sl-tray').offsetHeight;
        $('.sl-coach').style.bottom = (trayH + 8) + 'px';
        root.style.setProperty('--sl-coach-top', (topH + 6) + 'px');
        const avail = H - topH - trayH;
        const R = Math.max(40, Math.min(W * .3, avail * .42));
        const dx = W / 2 - st.blob.cx, dy = topH + avail / 2 + R * .05 - st.blob.cy;
        if (st.blob.inited) st.blob.pts.forEach(p => { p.x += dx; p.y += dy; });
        placeBlob(st.blob, W / 2, topH + avail / 2 + R * .05, R);
        paintBg();
      }
      function paintBg() {
        const b = bg.getContext('2d'); b.setTransform(dpr, 0, 0, dpr, 0, 0);
        const yb = Portal.xmas && Portal.xmas.on;
        const g = b.createLinearGradient(0, 0, 0, H); g.addColorStop(0, yb ? '#e4eefc' : '#ffeef6'); g.addColorStop(1, yb ? '#c9dbf3' : '#eadcff');
        b.fillStyle = g; b.fillRect(0, 0, W, H);
        // kesim matı
        const R = st.blob.R, mx = st.blob.cx, my = st.blob.cy + R * .2;
        b.fillStyle = yb ? '#2f8f6a' : '#7fd3c2'; roundRect(b, mx - R * 1.9, my - R * 1.25, R * 3.8, R * 2.4, 18); b.fill();
        b.strokeStyle = 'rgba(255,255,255,.35)'; b.lineWidth = 1;
        for (let x = mx - R * 1.9 + 20; x < mx + R * 1.9; x += 20) { b.beginPath(); b.moveTo(x, my - R * 1.25); b.lineTo(x, my + R * 1.15); b.stroke(); }
        for (let y = my - R * 1.25 + 20; y < my + R * 1.15; y += 20) { b.beginPath(); b.moveTo(mx - R * 1.9, y); b.lineTo(mx + R * 1.9, y); b.stroke(); }
        if (yb) Portal.xmas.paint(b, W, H, 17 + li);
      }
      function roundRect(k, x, y, w, h, r) { k.beginPath(); k.moveTo(x + r, y); k.arcTo(x + w, y, x + w, y + h, r); k.arcTo(x + w, y + h, x, y + h, r); k.arcTo(x, y + h, x, y, r); k.arcTo(x, y, x + w, y, r); k.closePath(); }

      // ----- seçenekler -----
      function renderOpts() {
        root.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === tab));
        const o = $('.sl-opts');
        if (tab === 'taban') o.innerHTML = Object.entries(BASES).map(([id, b]) => `<button class="sl-opt${st.base === id ? ' on' : ''}" data-base="${id}"><span class="sl-oi">${b.icon}</span><span><b>${b.name}</b><small>${b.desc}</small></span></button>`).join('');
        else if (tab === 'renk') o.innerHTML = COLORS.map(([id, name, hex]) => `<button class="sl-drop" data-col="${id}" aria-label="${name} damla"><i style="background:${hex}"></i><small>${name}${st.drops[id] ? ` ×${st.drops[id]}` : ''}</small></button>`).join('') + `<button class="sl-drop sl-reset" data-col="-"><i>↺</i><small>Sıfırla</small></button>`;
        else o.innerHTML = Object.entries(ADDINS).filter(([id]) => id !== 'kar' || (L && L.yb) || !L || (Portal.xmas && Portal.xmas.on)).map(([id, a]) => `<button class="sl-opt sm${st.bits[id] ? ' on' : ''}" data-add="${id}"><span class="sl-oi">${a.icon}</span><b>${a.name}</b></button>`).join('');
      }
      root.querySelector('.sl-tabs').addEventListener('click', e => {
        const b = e.target.closest('[data-tab]'); if (b) { tab = b.dataset.tab; renderOpts(); coach(); }
      });
      $('.sl-opts').addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.base) { st.base = b.dataset.base; snd.squish(.6, st.base); jiggle(1); }
        if (b.dataset.col) {
          if (b.dataset.col === '-') { st.drops = {}; snd.pop(); }
          else { st.drops[b.dataset.col] = (st.drops[b.dataset.col] || 0) + 1; snd.drop(); }
          st.rgb = mix(st.drops); jiggle(.5);
        }
        if (b.dataset.add) {
          const id = b.dataset.add;
          if (st.bits[id]) delete st.bits[id]; else { st.bits[id] = makeBits(id, rnd); snd.ding(Object.keys(st.bits).length); }
          jiggle(.6);
        }
        renderOpts(); update(); coach();
      });
      function jiggle(a) { st.blob.pts.forEach((p, i) => { p.vy -= Math.sin(i / st.blob.N * TAU * 2) * 120 * a; p.vx += (Math.random() - .5) * 60 * a; }); }

      root.querySelector('.sl-play').addEventListener('click', e => {
        const b = e.target.closest('[data-a]'); if (!b) return;
        const a = b.dataset.a;
        if (a === 'back') showMenu();
        if (a === 'help') help();
        if (a === 'mute') { snd.muted = !snd.muted; b.textContent = snd.muted ? '🔇' : '🔊'; }
        if (a === 'deliver') deliver();
      });

      function score() {
        if (!L) return null;
        const base = st.base === L.base ? 1 : 0;
        const cm = colorMatch(st.rgb, target);
        const want = new Set(L.add), have = Object.keys(st.bits);
        const hit = have.filter(h => want.has(h)).length, extra = have.length - hit, miss = want.size - hit;
        const adds = Math.max(0, 1 - (extra + miss) / Math.max(2, want.size + 1));
        const total = Math.round(base * 25 + cm * 40 + adds * 25 + Math.min(1, st.knead) * 10);
        return { base, cm, adds, miss, extra, total };
      }
      function update() {
        const sc = score();
        const cm = $('[data-m="color"]'); if (cm && sc) { cm.style.width = Math.round(sc.cm * 100) + '%'; cm.classList.toggle('ok', sc.cm >= .92); }
        const kn = $('[data-m="knead"]'); kn.style.width = Math.round(Math.min(1, st.knead) * 100) + '%'; kn.classList.toggle('ok', st.knead >= 1);
        const d = $('.sl-deliver'); if (d) d.disabled = !(st.base && st.knead >= 1);
      }

      // ----- öğretici -----
      function coach() {
        const box = $('.sl-coach');
        if (!L || !L.tut) { box.hidden = true; return; }
        let msg;
        if (!st.base) msg = tab === 'taban' ? '👇 Önce bir taban seç: siparişte <b>Bulut</b> istiyor.' : '👇 <b>1 · Taban</b> sekmesine dokun ve <b>Bulut</b> seç.';
        else if (st.base !== 'bulut') msg = 'Hmm, sipariş <b>Bulut</b> taban istiyor. Değiştirmek istersen dokun.';
        else if (!st.rgb) msg = tab === 'renk' ? '👇 <b>Pembe</b> damlaya dokun. Renk çubuğu siparişe ne kadar uyduğunu gösterir.' : '👇 Şimdi <b>2 · Renk</b> sekmesine geç.';
        else if (colorMatch(st.rgb, target) < .92) msg = 'Renk tutmadı. <b>↺ Sıfırla</b> deyip sadece <b>Pembe</b> damlat.';
        else if (st.knead < 1) msg = '👆 Harika! Şimdi slime\'ı parmağınla <b>tut, çek, ez</b>. Kıvam çubuğu dolana kadar yoğur. Dokunarak da patlatabilirsin!';
        else msg = '✅ Kıvamı tam! Sağ alttaki <b>Teslim et</b> düğmesine bas.';
        box.innerHTML = msg; box.hidden = false;
        box.classList.toggle('up', !!st.rgb && colorMatch(st.rgb, target) >= .92 && st.base === 'bulut');
      }

      function help() {
        const m = $('.sl-modal');
        m.innerHTML = `<div class="sl-card"><h3 class="sl-display">Nasıl oynanır?</h3>
          <ol><li>Üstteki siparişi oku: hangi taban, hangi renk, hangi süsler isteniyor.</li>
          <li><b>1 · Taban</b>: Bulut, Şeffaf ya da Tereyağı seç.</li>
          <li><b>2 · Renk</b>: Damlalara dokun. Renkler karışır; örneğin mor + beyaz = pastel mor. <b>Renk</b> çubuğu dolup yeşile dönünce renk tamam.</li>
          <li><b>3 · Süs</b>: Siparişteki süsleri ekle. Fazlası da eksiği de puan kırar.</li>
          <li>Slime'ı parmağınla ya da fareyle tutup çek, ez, dokunarak patlat. <b>Kıvam</b> çubuğu dolunca <b>Teslim et</b>.</li></ol>
          <p>Her şey tam uyarsa 3 yıldız! İki parmakla aynı anda da çekebilirsin.</p>
          <button class="sl-btn sl-display" data-close>Anladım</button></div>`;
        m.hidden = false;
        m.querySelector('[data-close]').onclick = () => { m.hidden = true; save.seenHelp = true; persist(); };
      }

      function deliver() {
        const sc = score(); if (!sc) return;
        const stars = sc.total >= 95 ? 3 : sc.total >= 75 ? 2 : 1;
        if (stars > (save.stars[L.id] || 0)) { save.stars[L.id] = stars; persist(); }
        const fb = [];
        if (!sc.base) fb.push(`Taban ${BASES[L.base].name} olmalıydı.`);
        if (sc.cm < .92) fb.push('Renk biraz farklı oldu.');
        if (sc.miss) fb.push(`${sc.miss} süs eksik.`);
        if (sc.extra) fb.push(`${sc.extra} fazladan süs var.`);
        const lines = {
          3: ['Bayıldım! Tam istediğim gibi! 😍', 'Mükemmel! Beş yıldız versem az!', 'Ellerine sağlık, efsane oldu!'],
          2: ['Fena değil, ama tam da değil 🙂', 'Güzel olmuş, bir tık farklı sanki.'],
          1: ['Bu... ilginç olmuş 😅', 'Ben başka bir şey istemiştim galiba.'],
        }[stars];
        const line = lines[Math.floor(Math.random() * lines.length)];
        stars === 3 ? [0, 1, 2, 3].forEach(i => setTimeout(() => snd.ding(i), i * 110)) : snd.ding(0);
        const next = LEVELS.findIndex((l, i) => i > li && !l.yb && unlocked(i) && !save.stars[l.id]);
        const m = $('.sl-modal');
        m.innerHTML = `<div class="sl-card sl-result"><div class="sl-big">${L.face}</div><h3 class="sl-display">${esc(line)}</h3>
          <div class="sl-res-stars">${'<b>★</b>'.repeat(stars)}${'<span>★</span>'.repeat(3 - stars)}</div>
          <p class="sl-score">Puan: <b>${sc.total}</b> / 100</p>${fb.length ? `<p class="sl-fb">${fb.join(' ')}</p>` : ''}
          <div class="sl-row"><button class="sl-btn ghost" data-r="again">↻ Tekrar</button>${next >= 0 ? '<button class="sl-btn" data-r="next">Sıradaki sipariş →</button>' : '<button class="sl-btn" data-r="menu">Siparişler</button>'}</div></div>`;
        m.hidden = false;
        m.querySelector('[data-r="again"]').onclick = () => play(li);
        const n = m.querySelector('[data-r="next"]'); if (n) n.onclick = () => play(next);
        const me = m.querySelector('[data-r="menu"]'); if (me) me.onclick = showMenu;
      }

      // ----- dokunma -----
      const grabs = new Map();
      let lastSquish = 0;
      function local(e) { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
      function inside(x, y) {
        const cen = centroid(st.blob.pts), a = Math.atan2(y - cen[1], x - cen[0]), e = edgeAt(st.blob.pts, a);
        return Math.hypot(x - cen[0], y - cen[1]) <= Math.hypot(e[0] - cen[0], e[1] - cen[1]) * 1.12;
      }
      function onDown(e) {
        const [x, y] = local(e);
        if (!inside(x, y)) return;
        e.preventDefault();
        cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
        const R = st.blob.R;
        const w = st.blob.pts.map(p => Math.exp(-Math.pow(Math.hypot(p.x - x, p.y - y) / (R * .75), 2)));
        grabs.set(e.pointerId, { sx: x, sy: y, x, y, lx: x, ly: y, w, anchors: st.blob.pts.map(p => [p.x, p.y]), t: performance.now(), moved: 0 });
        snd.squish(.3, st.base || 'bulut');
      }
      function onMove(e) {
        const g = grabs.get(e.pointerId); if (!g) return;
        e.preventDefault();
        const [x, y] = local(e);
        const d = Math.hypot(x - g.lx, y - g.ly);
        g.moved += d; g.lx = g.x = x; g.ly = g.y = y;
        st.knead += d / (st.blob.R * 22);
        const now = performance.now();
        if (d > 3 && now - lastSquish > 110) { lastSquish = now; snd.squish(Math.min(1, d / 30), st.base || 'bulut'); }
        // kneading karıştırır
        for (const id in st.bits) for (const b of st.bits[id]) { b.a += (Math.random() - .5) * d * .002; b.f = Math.max(.05, Math.min(.88, b.f + (Math.random() - .5) * d * .003)); }
        update(); if (L && L.tut && st.knead >= 1) coach();
      }
      function onUp(e) {
        const g = grabs.get(e.pointerId); if (!g) return;
        grabs.delete(e.pointerId);
        const stretch = Math.hypot(g.x - g.sx, g.y - g.sy);
        if (g.moved < 8 && performance.now() - g.t < 350) { // dokunma: çukur aç, patlat
          const R = st.blob.R, cen = centroid(st.blob.pts);
          st.blob.pts.forEach(p => {
            const k = Math.exp(-Math.pow(Math.hypot(p.x - g.sx, p.y - g.sy) / (R * .6), 2));
            p.vx += (cen[0] - p.x) * k * 6; p.vy += (cen[1] - p.y) * k * 6;
          });
          st.knead += .045; st.base === 'seffaf' || Object.keys(st.bits).length ? snd.crackle() : snd.pop();
        } else snd.squish(Math.min(1, stretch / st.blob.R), st.base || 'bulut');
        update(); coach();
      }
      cv.addEventListener('pointerdown', onDown);
      cv.addEventListener('pointermove', onMove);
      cv.addEventListener('pointerup', onUp);
      cv.addEventListener('pointercancel', onUp);
      cv.style.touchAction = 'none';

      // ----- döngü -----
      let last = performance.now();
      function frame(now) {
        const dt = Math.min(.033, (now - last) / 1000); last = now;
        const t = now / 1000, b = st.blob, B = BASES[st.base || 'bulut'];
        const steps = 2, h = dt / steps;
        for (let s = 0; s < steps; s++) {
          for (let i = 0; i < b.N; i++) {
            const p = b.pts[i], r = restOf(b, i, t), pr = b.pts[(i - 1 + b.N) % b.N], nx = b.pts[(i + 1) % b.N];
            let fx = (r[0] - p.x) * B.k + ((pr.x + nx.x) / 2 - p.x) * 260;
            let fy = (r[1] - p.y) * B.k + ((pr.y + nx.y) / 2 - p.y) * 260;
            p.vx = (p.vx + fx * h) * Math.pow(B.damp, h * 60); p.vy = (p.vy + fy * h) * Math.pow(B.damp, h * 60);
            p.x += p.vx * h; p.y += p.vy * h;
          }
          for (const g of grabs.values()) {
            const dx = g.x - g.sx, dy = g.y - g.sy;
            // çekildikçe ip gibi uzar; çok uzarsa tutuş gevşer
            const len = Math.hypot(dx, dy), lim = b.R * 1.6, sc = len > lim ? lim / len : 1;
            for (let i = 0; i < b.N; i++) {
              const w = g.w[i]; if (w < .02) continue;
              const p = b.pts[i], tx = g.anchors[i][0] + dx * sc * w, ty = g.anchors[i][1] + dy * sc * w;
              p.x += (tx - p.x) * .35 * w; p.y += (ty - p.y) * .35 * w; p.vx *= 1 - .3 * w; p.vy *= 1 - .3 * w;
            }
          }
        }
        c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
        drawSlime(c, st, t);
        // parmak izi
        for (const g of grabs.values()) { c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(g.x, g.y, 14, 0, TAU); c.fill(); }
        raf = requestAnimationFrame(frame);
      }

      const ro = new ResizeObserver(resize); ro.observe(root);
      const offX = Portal.xmas ? Portal.xmas.onChange(() => { paintBg(); renderOpts(); }) : null;
      cleanup.push(() => ro.disconnect(), () => offX && offX());
      resize(); renderOpts(); update(); coach();
      raf = requestAnimationFrame(frame);
      if (!save.seenHelp && L && !L.tut) help();
      window.__slime = { st, score, deliver, LEVELS };
    }

    showMenu();
    return { destroy() { stop(); root.remove(); } };
  }

  Portal.register({
    slug: 'slime-atolyesi',
    title: 'Slime Atölyesi',
    category: 'beceri',
    isNew: true,
    short: 'Sipariş üzerine slime yap',
    tags: ['slime', 'rahatlatıcı', 'asmr', 'renk karıştırma', 'yaratıcı', 'mobil', 'yılbaşı'],
    heroFacts: [`${LEVELS.length} sipariş`, '3 taban, 10 renk', 'Serbest atölye', 'Mobilde de oynanır'],
    description: 'Slime çılgınlığı atölyeye geldi! Komşu kızından apartman yöneticisine, kedi Paşa\'dan ASMR kanalı açan ablaya kadar herkesin bir siparişi var. Tabanı seç, renkleri damlatıp karıştır, simi ve pulları ekle, sonra slime\'ı parmağınla çekip ezerek yoğur. Esner, titrer, çıtırdar. Siparişe ne kadar uyarsa o kadar yıldız!',
    howTo: [
      'Bir sipariş seç. İlk bölüm adım adım öğretir.',
      'Üstte müşterinin ne istediği yazar: taban, renk ve süsler.',
      'Alttaki sekmelerden önce tabanı seç, sonra renk damlalarına dokun. Renkler karışır: mor + beyaz pastel mor yapar. Renk çubuğu yeşile dönünce renk tamam.',
      'Süs sekmesinden siparişteki simleri ve pulları ekle; fazlası da eksiği de puan kırar.',
      'Slime\'ı tutup çek, ez, dokunarak patlat. Kıvam çubuğu dolunca Teslim et düğmesine bas.',
      'Serbest atölyede sipariş yok, istediğin gibi oyna.',
    ],
    controls: [
      ['Sürükle', 'Slime\'ı çek, esnet, yoğur'],
      ['Dokun', 'Slime\'ı patlat, çukur aç'],
      ['İki parmak', 'Aynı anda iki yerden çek'],
      ['Alt sekmeler', 'Taban, renk ve süs seç'],
    ],
    drawCover,
    mount,
  });
})();

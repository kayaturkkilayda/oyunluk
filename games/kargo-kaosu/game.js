/*
 * Kargo Kaosu — Siber Pazartesi indirimleri bitti, kargolar depoya akıyor!
 * Banttan gelen kolileri tutup doğru şehrin oluğuna sürükle. Kırılacak eşyayı yavaş bırak,
 * İADE kolilerini iade kutusuna at, kolinin içinde uyuyan kediyi dokunarak kaldır.
 */
(function () {
  'use strict';
  const Portal = window.Portal;
  const TAU = Math.PI * 2;

  const CITIES = {
    ist: { name: 'İstanbul', code: 'İST', col: '#e8475f' },
    ank: { name: 'Ankara', code: 'ANK', col: '#3d6fe0' },
    izm: { name: 'İzmir', code: 'İZM', col: '#25a96b' },
    ant: { name: 'Antalya', code: 'ANT', col: '#f29a1f' },
    iade: { name: 'İade', code: 'İADE', col: '#8c5ad8' },
  };
  const LEVELS = [
    { id: 'egitim', name: 'Nasıl oynanır?', tut: true, bins: ['ist', 'ank'], count: 8, speed: .55, gap: 2.6, fragile: 0, ret: 0, cat: 0, lives: 99 },
    { id: 'pazartesi', name: 'Pazartesi sabahı', bins: ['ist', 'ank', 'izm'], count: 14, speed: .6, gap: 2.2, fragile: 0, ret: 0, cat: 0, lives: 3,
      intro: 'İndirim siparişleri gelmeye başladı. Isınma turu!' },
    { id: 'kirilir', name: 'Kırılacak eşya', bins: ['ist', 'ank', 'izm'], count: 16, speed: .62, gap: 2.1, fragile: .3, ret: 0, cat: 0, lives: 3,
      intro: '🥚 KIRILIR yazan koliyi oluğun üstünde bekletip yavaşça bırak. Fırlatırsan kırılır!' },
    { id: 'iade', name: 'İade günü', bins: ['ist', 'ank', 'izm', 'iade'], count: 18, speed: .65, gap: 2, fragile: .15, ret: .25, cat: 0, lives: 3,
      intro: 'Beğenilmeyenler geri dönüyor. Mor İADE etiketli koliler İade kutusuna!' },
    { id: 'kedi', name: 'Depo kedisi', bins: ['ist', 'ank', 'izm'], count: 18, speed: .65, gap: 2, fragile: .15, ret: 0, cat: .22, lives: 3,
      intro: 'Depo kedisi Pamuk boş kolilere girip uyuyor. Koliye dokun, kedi insin, sonra gönder!' },
    { id: 'siber', name: 'Siber Pazartesi', bins: ['ist', 'ank', 'izm', 'ant'], count: 26, speed: .75, gap: 1.6, fragile: .15, ret: 0, cat: .1, lives: 3,
      intro: 'Büyük gün! Dört şehir, hızlı bant, sonsuz sepet.' },
    { id: 'gece', name: 'Gece vardiyası', bins: ['ist', 'ank', 'izm', 'ant', 'iade'], count: 30, speed: .82, gap: 1.45, fragile: .15, ret: .15, cat: .1, lives: 3,
      intro: 'Herkes uyuyor, kargolar uyumuyor. Her şey bir arada!' },
    { id: 'hediye', name: 'Yılbaşı hediyeleri', yb: true, gift: true, bins: ['ist', 'ank', 'izm'], count: 18, speed: .62, gap: 2, fragile: .2, ret: 0, cat: .12, lives: 3,
      intro: 'Yılbaşı hediyeleri yolda! Paketler süslü ama kurallar aynı.' },
  ];
  const STUFF = [
    'Üçüncü airfryer', 'Telefon kılıfının kılıfı', 'Tek çorap (eşi ayrı kargoda)', 'Dev peluş kapibara', 'Robot süpürgeye minik halı',
    'Annemin görmemesi gereken 12. mont', 'Akıllı tuzluk (Wi-Fi\'lı)', 'Slime seti, 6 renk', 'Kar botu (yarın tatil olabilir!)', 'LED\'li terlik',
    'Yedek şarj aletinin yedeği', '400 kahve kapsülü', 'Masaj tabancası, %70 indirim', 'Kedi için 4 katlı saray', 'Kasımda alınmış yılbaşı ağacı',
    'Tavaya tava', 'Uzaktan kumandalı perde', 'Kulaklık için kulaklık çantası', 'Çay demliği, kırmızı', 'Bisiklet zili (bisiklet yok)',
    'Matematik ödevi için hesap makinesi', 'Kuru fasulye tenceresi, 12 litre', 'Babaanneye tablet', 'Saksı, saksının altlığı ve saksı',
  ];
  const GIFTS = ['Kırmızı kazak', 'Kar küresi', 'Masa oyunu', 'Peluş penguen', 'Sıcak çikolata seti', 'Yılbaşı çorabı', 'Boyama seti', 'Kızak (minik)'];

  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function makeAudio() {
    let ac = null, muted = false;
    const ctx = () => { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } if (ac.state === 'suspended') ac.resume(); return ac; };
    const tone = (f, d, type = 'sine', v = .12, f2) => {
      const a = !muted && ctx(); if (!a) return; const t = a.currentTime, o = a.createOscillator(), g = a.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + .02);
    };
    const noise = (d, v, f) => {
      const a = !muted && ctx(); if (!a) return; const t = a.currentTime, b = a.createBuffer(1, a.sampleRate * d, a.sampleRate), ch = b.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length);
      const s = a.createBufferSource(); s.buffer = b; const fl = a.createBiquadFilter(); fl.type = 'highpass'; fl.frequency.value = f; const g = a.createGain(); g.gain.value = v;
      s.connect(fl); fl.connect(g); g.connect(a.destination); s.start(t);
    };
    return {
      get muted() { return muted; }, set muted(v) { muted = v; },
      ok(combo) { tone(660 + Math.min(combo, 8) * 60, .12, 'triangle', .12); },
      bad() { tone(200, .3, 'sawtooth', .07, 120); },
      crash() { noise(.35, .25, 1500); tone(900, .1, 'square', .04, 400); },
      meow() { tone(700, .35, 'sine', .1, 450); setTimeout(() => tone(500, .2, 'sine', .07, 650), 120); },
      pick() { tone(440, .06, 'sine', .07); },
      win() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, .3, 'triangle', .12), i * 110)); },
      lose() { [392, 330, 262].forEach((f, i) => setTimeout(() => tone(f, .35, 'sine', .1), i * 170)); },
    };
  }

  // ---------- çizim ----------
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function drawBox(c, p, s, t, gift) {
    c.save(); c.translate(p.x, p.y); c.rotate(p.rot || 0);
    const w = s * p.w, h = s * p.h;
    if (p.fragile && !p.held) c.rotate(Math.sin(t * 9 + p.id) * .03);
    c.fillStyle = 'rgba(0,0,0,.18)'; rr(c, -w / 2 + 3, -h / 2 + 5, w, h, 5); c.fill();
    c.fillStyle = gift ? '#d93a4b' : '#c99a62'; rr(c, -w / 2, -h / 2, w, h, 5); c.fill();
    c.fillStyle = gift ? '#b8283a' : '#b5844d'; c.fillRect(-w / 2, -h / 2, w, h * .18);
    if (gift) { c.fillStyle = '#ffd23f'; c.fillRect(-w * .07, -h / 2, w * .14, h); c.fillRect(-w / 2, -h * .07, w, h * .14); c.beginPath(); c.ellipse(-w * .12, -h / 2, w * .13, h * .09, -.5, 0, TAU); c.ellipse(w * .12, -h / 2, w * .13, h * .09, .5, 0, TAU); c.fill(); }
    else { c.fillStyle = 'rgba(230,210,160,.75)'; c.fillRect(-w * .08, -h / 2, w * .16, h); }
    // etiket
    const C = CITIES[p.dest];
    const lw = w * .66, lh = h * .4;
    c.fillStyle = '#fff'; rr(c, -lw / 2, -lh / 2 + h * .06, lw, lh, 4); c.fill();
    c.fillStyle = C.col; rr(c, -lw / 2, -lh / 2 + h * .06, lw * .26, lh, 4); c.fill();
    c.fillStyle = '#222'; c.font = `800 ${Math.max(9, lh * .5)}px Nunito, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(C.code, lw * .12, h * .06 + 1);
    if (p.dest === 'iade') { c.fillStyle = '#fff'; c.fillText('↩', -lw / 2 + lw * .13, h * .06 + 1); }
    if (p.fragile) {
      c.fillStyle = '#e8475f'; rr(c, -w * .46, h * .28, w * .92, h * .19, 3); c.fill();
      c.fillStyle = '#fff'; c.font = `900 ${Math.max(8, h * .14)}px Nunito, sans-serif`; c.fillText('🥚 KIRILIR', 0, h * .375);
    }
    if (p.cat) {
      const cy = -h / 2 - s * .08, cr = s * .2;
      c.fillStyle = '#f4f4f4'; c.beginPath(); c.arc(0, cy, cr, Math.PI, 0); c.fill();
      c.beginPath(); c.moveTo(-cr * .9, cy - cr * .2); c.lineTo(-cr * .65, cy - cr * 1.2); c.lineTo(-cr * .2, cy - cr * .8); c.fill();
      c.beginPath(); c.moveTo(cr * .9, cy - cr * .2); c.lineTo(cr * .65, cy - cr * 1.2); c.lineTo(cr * .2, cy - cr * .8); c.fill();
      c.fillStyle = '#ffb3c6'; c.beginPath(); c.arc(0, cy - cr * .3, cr * .1, 0, TAU); c.fill();
      c.strokeStyle = '#333'; c.lineWidth = 1.6; c.beginPath(); c.arc(-cr * .38, cy - cr * .5, cr * .14, Math.PI * .15, Math.PI * .85); c.moveTo(cr * .52, cy - cr * .5); c.arc(cr * .38, cy - cr * .5, cr * .14, Math.PI * .15, Math.PI * .85); c.stroke();
      c.fillStyle = '#333'; c.font = `700 ${cr * .7}px Fredoka, sans-serif`; c.fillText('z', cr * 1.2, cy - cr * 1.1 - Math.sin(t * 2) * 3); c.font = `700 ${cr * .5}px Fredoka, sans-serif`; c.fillText('z', cr * 1.6, cy - cr * 1.6 - Math.sin(t * 2 + 1) * 3);
    }
    c.restore();
  }
  function drawCatFace(c, x, y, r) {
    c.fillStyle = '#f4f4f4'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(x - r * .9, y - r * .3); c.lineTo(x - r * .65, y - r * 1.25); c.lineTo(x - r * .15, y - r * .85); c.fill();
    c.beginPath(); c.moveTo(x + r * .9, y - r * .3); c.lineTo(x + r * .65, y - r * 1.25); c.lineTo(x + r * .15, y - r * .85); c.fill();
    c.fillStyle = '#333'; c.beginPath(); c.arc(x - r * .35, y - r * .1, r * .12, 0, TAU); c.arc(x + r * .35, y - r * .1, r * .12, 0, TAU); c.fill();
    c.fillStyle = '#ffb3c6'; c.beginPath(); c.arc(x, y + r * .15, r * .1, 0, TAU); c.fill();
  }

  function drawCover(cv) {
    const c = cv.getContext('2d'), W = cv.width, H = cv.height;
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffe7c2'); g.addColorStop(1, '#f6c27a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#3a3f4f'; c.fillRect(0, H * .42, W, H * .16); c.fillStyle = '#596075'; for (let x = 0; x < W; x += 24) c.fillRect(x, H * .42, 3, H * .16);
    const s = 70; [['ist', .18, 0], ['ank', .45, 1], ['izm', .72, 0]].forEach(([d, x, f], i) => drawBox(c, { x: W * x, y: H * .38, w: 1, h: .8, dest: d, fragile: !!f, cat: i === 2, id: i, rot: (i - 1) * .06 }, s, 0, false));
    ['ist', 'ank', 'izm', 'ant'].forEach((d, i) => { const bw = W / 4; c.fillStyle = CITIES[d].col; rr(c, i * bw + 6, H * .74, bw - 12, H * .26, 10); c.fill(); c.fillStyle = '#fff'; c.font = '800 18px Nunito, sans-serif'; c.textAlign = 'center'; c.fillText(CITIES[d].code, i * bw + bw / 2, H * .88); });
    if (window.Portal && Portal.xmas && Portal.xmas.on) Portal.xmas.paint(c, W, H, 23);
  }

  // ---------- oyun ----------
  function mount(el, api) {
    const KEY = api.gameStoreKey;
    const save = Object.assign({ stars: {}, best: {} }, api.store.get(KEY, {}));
    const persist = () => api.store.set(KEY, save);
    const snd = makeAudio();
    const root = document.createElement('div'); root.className = 'kk-root'; el.appendChild(root);
    let raf = 0, cleanup = [];
    const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    const unlocked = i => LEVELS[i].yb || i <= 1 || LEVELS.slice(0, i).filter(l => !l.yb).every(l => save.stars[l.id]);
    function stop() { cancelAnimationFrame(raf); cleanup.forEach(f => f()); cleanup = []; }

    function showMenu() {
      stop();
      const total = LEVELS.reduce((s, l) => s + (save.stars[l.id] || 0), 0);
      const card = (l, i) => {
        const open = unlocked(i), st = save.stars[l.id] || 0;
        const feats = [l.fragile && '🥚', l.ret && '↩️', l.cat && '🐈'].filter(Boolean).join(' ');
        return `<button class="kk-level${open ? '' : ' locked'}" data-i="${i}" ${open ? '' : 'disabled'}>
          <span class="kk-lv-ic">${open ? (l.yb ? '🎁' : l.tut ? '🎓' : '📦') : '🔒'}</span>
          <span class="kk-lv-name kk-display">${esc(l.name)}</span>
          <span class="kk-lv-sub">${l.count} koli · ${l.bins.length} oluk ${feats}</span>
          <span class="kk-stars">${'<b>★</b>'.repeat(st)}${'★'.repeat(3 - st)}</span></button>`;
      };
      const yb = LEVELS.map((l, i) => [l, i]).filter(([l]) => l.yb), rest = LEVELS.map((l, i) => [l, i]).filter(([l]) => !l.yb);
      root.innerHTML = `<div class="kk-menu">
        <div class="kk-menu-head"><div><h2 class="kk-display">Kargo Kaosu</h2><p>İndirimler bitti, koliler depoya aktı. Hepsini doğru şehre yolla!</p></div><span class="kk-total">${total} / ${LEVELS.length * 3} <b>★</b></span></div>
        <h3 class="kk-sec">🎄 Yılbaşı</h3><div class="kk-levels">${yb.map(([l, i]) => card(l, i)).join('')}</div>
        <h3 class="kk-sec">Vardiyalar</h3><div class="kk-levels">${rest.map(([l, i]) => card(l, i)).join('')}</div></div>`;
      root.querySelectorAll('.kk-level').forEach(b => b.addEventListener('click', () => play(+b.dataset.i)));
    }

    function play(li) {
      stop();
      const L = LEVELS[li], R = rng(li * 1013 + 7);
      root.innerHTML = `<div class="kk-play">
        <canvas class="kk-cv"></canvas>
        <div class="kk-hud">
          <button class="kk-ib" data-a="back" aria-label="Vardiyalara dön">←</button>
          <div class="kk-pill kk-display"><span>📦</span><b data-left></b></div>
          <div class="kk-pill" data-lives></div>
          <div class="kk-pill kk-combo" data-combo hidden></div>
          <span class="kk-sp"></span>
          <button class="kk-ib" data-a="help" aria-label="Nasıl oynanır?">?</button>
          <button class="kk-ib" data-a="mute" aria-label="Sesi aç/kapat">${snd.muted ? '🔇' : '🔊'}</button>
        </div>
        <div class="kk-ticker" aria-live="polite"></div>
        <div class="kk-coach" hidden></div>
        <div class="kk-modal" hidden></div>
      </div>`;
      const $ = q => root.querySelector(q);
      const cv = $('.kk-cv'), c = cv.getContext('2d');
      let W = 0, H = 0, dpr = 1;
      const g = {
        L, boxes: [], spawned: 0, done: 0, ok: 0, lives: L.lives, combo: 0, best: 0, spawnT: 1, state: 'intro', paused: false, fx: [], cats: [], time: 0,
        held: null, tut: 0, idc: 0,
      };
      // kuyruk: seviyeye göre koli listesi
      const queue = [];
      for (let i = 0; i < L.count; i++) {
        const cities = L.bins.filter(b => b !== 'iade');
        let p = { dest: cities[Math.floor(R() * cities.length)], fragile: false, cat: false };
        if (L.tut) p = [{ dest: 'ist' }, { dest: 'ank' }, { dest: 'ank' }, { dest: 'ist' }, { dest: 'ist' }, { dest: 'ank' }, { dest: 'ist' }, { dest: 'ank' }][i];
        else {
          const r = R();
          if (r < L.ret) p.dest = 'iade';
          else if (r < L.ret + L.fragile) p.fragile = true;
          else if (r < L.ret + L.fragile + L.cat) p.cat = true;
          if (i < 2) { p.fragile = false; p.cat = false; if (p.dest === 'iade' && i === 0) p.dest = cities[0]; }
        }
        p.stuff = L.gift ? GIFTS[Math.floor(R() * GIFTS.length)] : STUFF[Math.floor(R() * STUFF.length)];
        p.w = .9 + R() * .25; p.h = .72 + R() * .18;
        queue.push(p);
      }
      // öğreticide kırılır/kedi/iade tanıtımı ilk örnekte
      if (L.id === 'kirilir') queue[2].fragile = true;
      if (L.id === 'iade') queue[2].dest = 'iade';
      if (L.id === 'kedi') queue[2].cat = true;

      const geo = {};
      function resize() {
        const r = root.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1);
        W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
        geo.s = Math.max(56, Math.min(88, W / 5.6, H / 7));
        geo.beltY = H * (H > W * 1.4 ? .45 : .4); geo.beltH = geo.s * 1.15;
        const n = L.bins.length, pad = Math.max(6, W * .015);
        geo.binH = Math.min(H * .3, 170); geo.binY = H - geo.binH - 8;
        geo.bins = L.bins.map((d, i) => { const bw = (W - pad * (n + 1)) / n; return { d, x: pad + i * (bw + pad), y: geo.binY, w: bw, h: geo.binH }; });
        g.boxes.forEach(b => { if (!b.held && !b.fall) b.y = geo.beltY; });
      }
      const beltSpeed = () => W * .11 * L.speed * (1 + Math.min(.35, g.done * .012));

      function local(e) { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
      function hit(b, x, y) { const s = geo.s; return Math.abs(x - b.x) < s * b.w * .6 && y > b.y - s * b.h * .5 - (b.cat ? s * .45 : 0) && y < b.y + s * b.h * .6; }
      const vel = { x: 0, y: 0, lx: 0, ly: 0, lt: 0 };
      function onDown(e) {
        if (g.state !== 'run' || g.paused) return;
        const [x, y] = local(e);
        for (let i = g.boxes.length - 1; i >= 0; i--) {
          const b = g.boxes[i]; if (b.fall || !hit(b, x, y)) continue;
          if (b.cat) { // kediyi uyandır
            b.cat = false; snd.meow();
            g.cats.push({ x: b.x, y: b.y - geo.s * .5, vx: (R() < .5 ? -1 : 1) * 160, vy: -340, t: 1.6 });
            g.fx.push({ x: b.x, y: b.y - geo.s, text: ['Miyav!', 'Pıııs!', 'Uykumu böldün!'][Math.floor(R() * 3)], t: 1.1 });
            if (L.id === 'kedi' && g.tut < 2) { g.tut = 2; coach('Aferin! Şimdi koliyi normal gönderebilirsin.'); }
            return;
          }
          e.preventDefault(); cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
          g.held = { b, ox: b.x - x, oy: b.y - y, pid: e.pointerId }; b.held = true; snd.pick();
          vel.x = vel.y = 0; vel.lx = x; vel.ly = y; vel.lt = performance.now();
          g.boxes.splice(i, 1); g.boxes.push(b);
          return;
        }
      }
      function onMove(e) {
        const h = g.held; if (!h || h.pid !== e.pointerId) return;
        const [x, y] = local(e), now = performance.now(), dt = Math.max(1, now - vel.lt) / 1000;
        const vx = (x - vel.lx) / dt, vy = (y - vel.ly) / dt;
        vel.x = vel.x * .6 + vx * .4; vel.y = vel.y * .6 + vy * .4; vel.lx = x; vel.ly = y; vel.lt = now;
        h.b.x = x + h.ox; h.b.y = y + h.oy; h.b.rot = Math.max(-.3, Math.min(.3, vel.x / 3000));
      }
      function onUp(e) {
        const h = g.held; if (!h || h.pid !== e.pointerId) return;
        g.held = null; const b = h.b; b.held = false; b.rot = 0;
        // son hareketten beri geçen süre hız tahminini söndürür
        const idle = (performance.now() - vel.lt) / 1000, speed = Math.hypot(vel.x, vel.y) * Math.max(0, 1 - idle * 6);
        const bin = geo.bins.find(k => b.x > k.x && b.x < k.x + k.w && b.y > k.y - geo.s * .4);
        if (bin) deliver(b, bin, speed);
        else { b.y = geo.beltY; b.x = Math.max(geo.s * .5, Math.min(W - geo.s * .2, b.x)); }
      }
      cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove);
      cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp); cv.style.touchAction = 'none';

      function complain(b, text) {
        g.lives--; g.combo = 0; snd.bad();
        g.fx.push({ x: b.x, y: b.y - geo.s * .6, text, t: 1.6, bad: true });
        if (L.tut) g.lives = 99;
      }
      function deliver(b, bin, speed) {
        g.boxes.splice(g.boxes.indexOf(b), 1); g.done++;
        b.fall = { bin, t: .35 };
        g.fx.push({ box: b, t: .35, bin });
        if (b.fragile && speed > 1100) { snd.crash(); complain(b, 'Kırıldı! 💥 Yavaş bırak'); g.fx.push({ shards: true, x: b.x, y: b.y, t: .8 }); return; }
        if (b.cat) { complain(b, 'Kedi kargolandı! 🐈'); return; }
        if (bin.d !== b.dest) { complain(b, `Yanlış! Bu ${CITIES[b.dest].name} kolisiydi`); return; }
        g.ok++; g.combo++; g.best = Math.max(g.best, g.combo); snd.ok(g.combo);
        ticker(`✅ “${b.stuff}” → ${CITIES[b.dest].name}`);
        if (g.combo >= 3) g.fx.push({ x: bin.x + bin.w / 2, y: bin.y - 10, text: `${g.combo}x seri!`, t: 1 });
        if (L.tut && g.tut < 3) { g.tut = 3; coach('Süper! Gelen her koliyi etiketindeki renge ve şehre göre ilgili oluğa at.'); setTimeout(() => coach(null), 4000); }
        if (L.id === 'kirilir' && b.fragile && g.tut < 5) { g.tut = 5; coach(null); }
      }
      function ticker(t) { const k = $('.kk-ticker'); k.textContent = t; k.classList.remove('pop'); void k.offsetWidth; k.classList.add('pop'); }

      root.querySelector('.kk-hud').addEventListener('click', e => {
        const b = e.target.closest('[data-a]'); if (!b) return;
        if (b.dataset.a === 'back') showMenu();
        if (b.dataset.a === 'help') help();
        if (b.dataset.a === 'mute') { snd.muted = !snd.muted; b.textContent = snd.muted ? '🔇' : '🔊'; }
      });
      function modal(html) { const m = $('.kk-modal'); m.innerHTML = `<div class="kk-card">${html}</div>`; m.hidden = false; return m; }
      function coach(msg) { const b = $('.kk-coach'); if (!msg) { b.hidden = true; return; } b.innerHTML = msg; b.hidden = false; }
      function help() {
        const was = g.paused; g.paused = true;
        const m = modal(`<h3 class="kk-display">Nasıl oynanır?</h3><ol>
          <li>Koliler soldan sağa bantta akar. Bir koliyi parmağınla (ya da fareyle) <b>tut</b>.</li>
          <li>Etiketteki şehre bak (renk ve kısaltma) ve aşağıdaki <b>aynı renkli oluğa sürükleyip bırak</b>.</li>
          <li>Banttan düşen ya da yanlış oluğa giden koli için müşteri şikâyet eder. ❤️ biterse vardiya biter.</li>
          <li>🥚 <b>KIRILIR</b> yazan koliyi oluğun üstünde bir an durdurup <b>yavaşça</b> bırak. Fırlatırsan kırılır.</li>
          <li>Mor <b>İADE</b> etiketli koliler İade kutusuna gider.</li>
          <li>🐈 Kolide uyuyan kedi varsa önce koliye <b>dokun</b>, kedi insin. Sonra gönder.</li></ol>
          <button class="kk-btn kk-display" data-close>${g.state === 'intro' ? 'Vardiyaya başla' : 'Devam'}</button>`);
        m.querySelector('[data-close]').onclick = () => { m.hidden = true; g.paused = was; if (g.state === 'intro') begin(); };
      }
      function intro() {
        if (L.tut) { help(); return; }
        const m = modal(`<div class="kk-big">${L.yb ? '🎁' : '🚚'}</div><h3 class="kk-display">${esc(L.name)}</h3><p>${esc(L.intro)}</p>
          <p class="kk-goal">${L.count} koli · ${L.lives} ❤️</p>
          <div class="kk-row"><button class="kk-btn ghost" data-h>Nasıl oynanır?</button><button class="kk-btn kk-display" data-go>Bant çalışsın ▶</button></div>`);
        m.querySelector('[data-go]').onclick = () => { m.hidden = true; begin(); };
        m.querySelector('[data-h]').onclick = help;
      }
      function begin() { g.state = 'run'; g.paused = false; if (L.tut) coach('👆 Bantta gelen koliyi <b>tut</b> ve etiketindeki şehrin oluğuna <b>sürükle</b>.'); }

      function finish(win) {
        g.state = 'end';
        const lost = L.lives - g.lives;
        const stars = !win ? 0 : L.tut ? 3 : lost === 0 ? 3 : lost === 1 ? 2 : 1;
        if (stars > (save.stars[L.id] || 0)) save.stars[L.id] = stars; persist();
        win ? snd.win() : snd.lose();
        const next = LEVELS.findIndex((l, i) => i > li && !l.yb && unlocked(i));
        const m = modal(`<div class="kk-big">${win ? '🏆' : '😵'}</div><h3 class="kk-display">${win ? 'Vardiya bitti!' : 'Şikâyetler patladı!'}</h3>
          <p>${win ? (stars === 3 ? 'Tek şikâyet yok! Müdür seni ayın elemanı ilan etti. 🎖️' : 'Koliler yolda. Birkaç müşteri biraz söylendi ama olsun.') : 'Müşteri hizmetleri telefonları susmuyor. Bir daha dene!'}</p>
          ${win ? `<div class="kk-res-stars">${'<b>★</b>'.repeat(stars)}${'<span>★</span>'.repeat(3 - stars)}</div>` : ''}
          <p class="kk-goal">Doğru gönderilen: <b>${g.ok}</b> / ${L.count} · En uzun seri: <b>${g.best}</b></p>
          <div class="kk-row"><button class="kk-btn ghost" data-r="again">↻ Tekrar</button>${win && next >= 0 ? '<button class="kk-btn" data-r="next">Sonraki vardiya →</button>' : '<button class="kk-btn" data-r="menu">Vardiyalar</button>'}</div>`);
        m.querySelector('[data-r="again"]').onclick = () => play(li);
        const n = m.querySelector('[data-r="next"]'); if (n) n.onclick = () => play(next);
        const me = m.querySelector('[data-r="menu"]'); if (me) me.onclick = showMenu;
      }

      function step(dt) {
        g.time += dt;
        g.spawnT -= dt;
        const tutHold = L.tut && g.done < 1 && g.boxes.length >= 1;
        const blocked = g.boxes.some(b => !b.held && b.x < geo.s * 1.4);
        if (g.spawnT <= 0 && blocked) g.spawnT = .2;
        else if (g.spawnT <= 0 && g.spawned < L.count && !tutHold) {
          const p = queue[g.spawned];
          g.spawned++;
          g.boxes.push(Object.assign({ id: ++g.idc, x: -geo.s * .6, y: geo.beltY }, p)); g.spawnT = L.gap * (1 - Math.min(.3, g.done * .01));
          if (L.id === 'kirilir' && p.fragile && g.tut < 4) { g.tut = 4; coach('🥚 Kırılır koli! Oluğa götür, <b>bir an bekle</b>, sonra parmağını kaldır.'); }
          if (L.id === 'iade' && p.dest === 'iade' && g.tut < 4) { g.tut = 4; coach('↩️ Mor İADE etiketi: bu koli en sağdaki <b>İade</b> kutusuna.'); setTimeout(() => coach(null), 4500); }
          if (L.id === 'kedi' && p.cat && g.tut < 1) { g.tut = 1; coach('🐈 Kolide kedi uyuyor! Göndermeden önce koliye <b>dokun</b>.'); }
        }
        const sp = beltSpeed() * (L.tut && g.done < 1 ? .6 : 1);
        for (let i = g.boxes.length - 1; i >= 0; i--) {
          const b = g.boxes[i]; if (b.held) continue;
          // önündeki koliye çarpmasın
          b.x += sp * dt;
          if (b.x > W + geo.s * .3) {
            g.boxes.splice(i, 1); g.done++;
            if (b.cat) g.cats.push({ x: W - 20, y: b.y - geo.s * .5, vx: -150, vy: -300, t: 1.5 });
            complain({ x: W - geo.s, y: b.y }, 'Kargo kayboldu! 📭');
          }
        }
        for (let i = g.fx.length - 1; i >= 0; i--) { const f = g.fx[i]; f.t -= dt; if (!f.box && !f.shards) f.y -= 30 * dt; if (f.t <= 0) g.fx.splice(i, 1); }
        for (let i = g.cats.length - 1; i >= 0; i--) { const k = g.cats[i]; k.x += k.vx * dt; k.y += k.vy * dt; k.vy += 900 * dt; k.t -= dt; if (k.t <= 0) g.cats.splice(i, 1); }
        if (g.lives <= 0) finish(false);
        else if (g.done >= L.count && !g.held) finish(true);
      }

      function render(t) {
        const yb = Portal.xmas && Portal.xmas.on;
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        const bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, yb ? '#e6f0fb' : '#fff1dc'); bg.addColorStop(1, yb ? '#cfe0f2' : '#f5d3a1');
        c.fillStyle = bg; c.fillRect(0, 0, W, H);
        // depo rafları
        c.fillStyle = yb ? 'rgba(40,80,120,.08)' : 'rgba(120,70,20,.08)';
        for (let x = 20; x < W; x += 130) { c.fillRect(x, H * .08, 100, 6); c.fillRect(x, H * .2, 100, 6); for (let k = 0; k < 3; k++) { rr(c, x + 8 + k * 30, H * .2 - 22, 24, 22, 3); c.fill(); } }
        if (yb) Portal.xmas.paint(c, W, geo.beltY - geo.s * .9, 31 + li);
        // bant
        const by = geo.beltY + geo.s * .32, bh = geo.beltH;
        c.fillStyle = '#2f3443'; rr(c, -10, by - bh * .1, W + 20, bh * .7, 10); c.fill();
        c.fillStyle = '#4a5166'; const off = (t * beltSpeed()) % 28;
        for (let x = -28 + off; x < W; x += 28) c.fillRect(x, by - bh * .05, 4, bh * .55);
        c.fillStyle = '#5a6278'; c.fillRect(0, by + bh * .55, W, 6);
        c.fillStyle = '#e8475f'; c.fillRect(W - 8, by - bh * .3, 8, bh); // bant sonu
        // oluklar
        for (const k of geo.bins) {
          const C = CITIES[k.d];
          c.fillStyle = 'rgba(0,0,0,.15)'; rr(c, k.x + 3, k.y + 5, k.w, k.h, 14); c.fill();
          c.fillStyle = C.col; rr(c, k.x, k.y, k.w, k.h, 14); c.fill();
          c.fillStyle = 'rgba(0,0,0,.18)'; rr(c, k.x + 8, k.y + 8, k.w - 16, k.h * .42, 10); c.fill();
          const hov = g.held && g.held.b.x > k.x && g.held.b.x < k.x + k.w && g.held.b.y > k.y - geo.s * .4;
          if (hov) { c.strokeStyle = '#fff'; c.lineWidth = 4; rr(c, k.x + 2, k.y + 2, k.w - 4, k.h - 4, 12); c.stroke(); }
          c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.font = `800 ${Math.min(22, k.w * .2)}px Fredoka, sans-serif`; c.fillText(C.code, k.x + k.w / 2, k.y + k.h * .64);
          c.font = `700 ${Math.min(13, k.w * .12)}px Nunito, sans-serif`; c.fillText(k.d === 'iade' ? '↩️ İade' : C.name, k.x + k.w / 2, k.y + k.h * .84);
        }
        // koliler
        for (const b of g.boxes) if (!b.held) drawBox(c, b, geo.s, t, L.gift);
        for (const f of g.fx) if (f.box) { const k = f.t / .35, b = f.box; c.save(); c.globalAlpha = k; const tx = f.bin.x + f.bin.w / 2, ty = f.bin.y + f.bin.h * .3; drawBox(c, Object.assign({}, b, { x: tx + (b.x - tx) * k, y: ty + (b.y - ty) * k, rot: (1 - k) * .5 }), geo.s * (.6 + .4 * k), t, L.gift); c.restore(); }
        for (const f of g.fx) if (f.shards) { c.fillStyle = '#c99a62'; for (let k = 0; k < 10; k++) { const a = k / 10 * TAU, d = (1 - f.t / .8) * 70; c.fillRect(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d + (1 - f.t / .8) * 40, 8, 6); } }
        if (g.held) drawBox(c, g.held.b, geo.s * 1.08, t, L.gift);
        for (const k of g.cats) drawCatFace(c, k.x, k.y, geo.s * .22);
        for (const f of g.fx) if (f.text) {
          c.globalAlpha = Math.min(1, f.t * 2); c.font = '800 16px Fredoka, sans-serif'; c.textAlign = 'center';
          c.lineWidth = 4; c.strokeStyle = f.bad ? '#7a1020' : '#1d4a2f'; c.strokeText(f.text, Math.max(80, Math.min(W - 80, f.x)), f.y); c.fillStyle = '#fff'; c.fillText(f.text, Math.max(80, Math.min(W - 80, f.x)), f.y); c.globalAlpha = 1;
        }
        // HUD
        $('[data-left]').textContent = `${g.ok} / ${L.count}`;
        $('[data-lives]').textContent = L.tut ? '❤️ ∞' : '❤️'.repeat(Math.max(0, g.lives)) + '🖤'.repeat(Math.max(0, L.lives - Math.max(0, g.lives)));
        const cb = $('[data-combo]'); cb.hidden = g.combo < 3; cb.textContent = `🔥 ${g.combo}x`;
      }

      let last = performance.now();
      function frame(now) {
        const dt = Math.min(.05, (now - last) / 1000); last = now;
        if (g.state === 'run' && !g.paused) step(dt);
        render(now / 1000);
        raf = requestAnimationFrame(frame);
      }
      const ro = new ResizeObserver(resize); ro.observe(root); cleanup.push(() => ro.disconnect());
      const vis = () => { if (document.hidden && g.state === 'run') g.paused = true; else if (!document.hidden && g.state === 'run' && $('.kk-modal').hidden) g.paused = false; };
      document.addEventListener('visibilitychange', vis); cleanup.push(() => document.removeEventListener('visibilitychange', vis));
      resize(); intro();
      raf = requestAnimationFrame(frame);
      window.__kargo = { g, geo, step, deliver };
    }

    showMenu();
    return { destroy() { stop(); root.remove(); } };
  }

  Portal.register({
    slug: 'kargo-kaosu',
    title: 'Kargo Kaosu',
    category: 'beceri',
    isNew: true,
    short: 'İndirim kolilerini ayır',
    tags: ['kargo', 'siber pazartesi', 'indirim', 'sürükle bırak', 'hız', 'mobil', 'yılbaşı'],
    heroFacts: [`${LEVELS.length} vardiya`, 'Kırılacak eşyalar', 'Koliye giren kedi', 'Mobilde de oynanır'],
    description: 'Siber Pazartesi indirimleri bitti, şimdi sıra kargoda! Banttan akan kolileri tutup doğru şehrin oluğuna sürükle. Üçüncü airfryer İzmir\'e, telefon kılıfının kılıfı Ankara\'ya... Kırılacak eşyaları yavaş bırak, İADE kolilerini ayır, kolinin içinde uyuyan depo kedisini nazikçe uyandır. Şikâyetler birikirse vardiya biter!',
    howTo: [
      'Bir vardiya seç. İlk vardiya adım adım öğretir ve canın bitmez.',
      'Bantta gelen koliyi tut ve etiketindeki şehrin aynı renkli oluğuna sürükleyip bırak.',
      'Banttan düşen ya da yanlış oluğa giden her koli bir ❤️ götürür.',
      'KIRILIR yazan koliyi oluğun üstünde bir an bekletip yavaşça bırak.',
      'Mor İADE etiketli koliler İade kutusuna gider. Kolide kedi varsa önce dokun, kedi insin.',
      'Hiç can kaybetmeden bitirirsen 3 yıldız!',
    ],
    controls: [
      ['Sürükle bırak', 'Koliyi oluğa taşı'],
      ['Kedili koliye dokun', 'Kediyi uyandır'],
      ['Yavaş bırak', 'Kırılacak eşyayı sağlam gönder'],
    ],
    drawCover,
    mount,
  });
})();

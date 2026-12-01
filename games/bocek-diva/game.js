/*
 * Hamam Böceği ile Diva — iki kişilik ortak bulmaca-platform oyunu.
 * Böcek dar çatlaklardan geçer ve duvara tırmanır; Diva yüksek notasıyla camları kırar ve mikrofonları açar.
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
    { key: 'bocek', name: 'Hamam Böceği', short: 'Böcek', w: 18, h: 11, speed: 190, jump: 430, climb: 150, safe: 'm', item: 'k', emoji: '🪳' },
    { key: 'diva', name: 'Diva', short: 'Diva', w: 16, h: 42, speed: 175, jump: 580, safe: 'p', item: 'n', emoji: '💃' },
  ];
  const TRIG_COL = { a: '#e5484d', b: '#3e8ed0', c: '#2fa86b', e: '#f08c2e', f: '#9b59d0' };
  const GATE_SPEED = 2.6, LIFT_TILES_S = 2.2, BRIDGE_SPEED = 5;
  const GLASS_R = 3.2 * T, MIC_R = 6 * T;
  const STEAM_P = 3, STEAM_WARN = 1.15, STEAM_ON = 1.7;
  const DEATH = { p: 'Böcek ilaca bulaştı! 🤢', m: 'Diva\'nın elbisesi çamura battı! 😱', s: 'Buhar çok sıcak! ♨️' };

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

  // ---------------------------------------------------------------- çizim: karakterler
  function drawRoach(c, p, t, xm) {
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
    c.strokeStyle = 'rgba(40,15,5,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-12, -1); c.quadraticCurveTo(-3, -2, 6, -1); c.stroke();
    c.fillStyle = 'rgba(255,220,180,.35)'; c.beginPath(); c.ellipse(-4, -4, 5, 1.8, -0.15, 0, Math.PI * 2); c.fill();
    // baş
    c.fillStyle = '#3b1d0c'; c.beginPath(); c.arc(9, -2, 5, 0, Math.PI * 2); c.fill();
    // antenler
    const wig = Math.sin(t * 6) * 2;
    c.strokeStyle = '#2a1408'; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(11, -6); c.quadraticCurveTo(15, -14 + wig, 22, -12 + wig); c.stroke();
    c.beginPath(); c.moveTo(9, -6.5); c.quadraticCurveTo(10, -16 - wig, 16, -17 - wig); c.stroke();
    // gözler
    c.fillStyle = '#fff';
    c.beginPath(); c.arc(9.5, -3.5, 2.6, 0, Math.PI * 2); c.arc(13, -3, 2.3, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#111';
    c.beginPath(); c.arc(10.4, -3.3, 1.2, 0, Math.PI * 2); c.arc(13.8, -2.8, 1.1, 0, Math.PI * 2); c.fill();
    // papyon ya da atkı
    if (xm) {
      c.fillStyle = '#d62f3a'; c.fillRect(4, -2, 4, 6); c.fillStyle = '#fff'; c.fillRect(4, 1, 4, 1.4); c.fillRect(4, 3.4, 4, 1);
      c.fillStyle = '#d62f3a'; c.beginPath(); c.moveTo(5, -6); c.lineTo(13, -10); c.lineTo(12, -5); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(13.5, -10, 1.6, 0, Math.PI * 2); c.fill();
    } else {
      c.fillStyle = '#e5484d';
      c.beginPath(); c.moveTo(6, 1); c.lineTo(3, -1.5); c.lineTo(3, 3.5); c.closePath(); c.moveTo(6, 1); c.lineTo(9, -1.5); c.lineTo(9, 3.5); c.closePath(); c.fill();
    }
    c.restore();
  }

  function drawDiva(c, p, t, xm) {
    const cx = p.x + p.w / 2, base = p.y + p.h, f = p.face || 1;
    const moving = Math.abs(p.vx) > 10 && p.ground;
    const step = moving ? Math.sin(t * 14) : 0;
    const bob = moving ? Math.abs(step) * 1.2 : 0;
    const singing = p.sing > 0;
    c.save();
    c.translate(cx, base - bob);
    c.scale(f, 1);
    // bacaklar ve ayakkabılar
    c.strokeStyle = '#3a2340'; c.lineWidth = 2.4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-2, -8); c.lineTo(-2 - step * 2.5, -1.5); c.stroke();
    c.beginPath(); c.moveTo(2, -8); c.lineTo(2 + step * 2.5, -1.5); c.stroke();
    c.fillStyle = '#ff2f8f';
    c.fillRect(-4.5 - step * 2.5, -2, 5, 2); c.fillRect(0.5 + step * 2.5, -2, 5, 2);
    // elbise
    const gr = c.createLinearGradient(0, -30, 0, -6);
    gr.addColorStop(0, xm ? '#d62f3a' : '#ff3ea5'); gr.addColorStop(1, xm ? '#8f1630' : '#8b2cf5');
    c.fillStyle = gr;
    c.beginPath(); c.moveTo(-4.5, -30); c.lineTo(4.5, -30); c.lineTo(11 + step, -6); c.quadraticCurveTo(0, -3, -11 + step, -6); c.closePath(); c.fill();
    if (xm) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(11 + step, -6); c.quadraticCurveTo(0, -3, -11 + step, -6); c.lineTo(-11.5 + step, -8.5); c.quadraticCurveTo(0, -5.5, 11.5 + step, -8.5); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.9)';
    for (let i = 0; i < 6; i++) { const tw = (Math.sin(t * 5 + i * 1.7) + 1) / 2; if (tw > 0.55) { c.beginPath(); c.arc(-6 + (i * 37 % 12), -26 + (i * 23 % 18), 0.9, 0, Math.PI * 2); c.fill(); } }
    // gövde ve kollar
    c.fillStyle = xm ? '#d62f3a' : '#ff3ea5'; c.fillRect(-4, -36, 8, 7);
    c.fillStyle = '#e8b07a';
    c.fillRect(-1.5, -38.5, 3, 3);
    c.strokeStyle = '#e8b07a'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-4, -34); c.lineTo(-7, -26); c.stroke();
    if (singing) { c.beginPath(); c.moveTo(4, -34); c.lineTo(8, -38); c.lineTo(7, -41); c.stroke(); }
    else { c.beginPath(); c.moveTo(4, -34); c.lineTo(7, -27); c.stroke(); }
    // mikrofon
    const mx = singing ? 7 : 7.5, my = singing ? -42 : -27;
    c.fillStyle = '#333'; c.fillRect(mx - 0.8, my, 1.6, 4);
    c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(mx, my, 2.2, 0, Math.PI * 2); c.fill();
    // baş
    c.fillStyle = '#f1c27d'; c.beginPath(); c.arc(0.5, -43, 5.5, 0, Math.PI * 2); c.fill();
    // saç: kocaman kabarık
    const hb = Math.sin(t * 3) * 0.6;
    c.fillStyle = '#7b2ff7';
    c.beginPath(); c.arc(-3, -48 + hb, 6.5, 0, Math.PI * 2); c.arc(2.5, -50 + hb, 6.5, 0, Math.PI * 2); c.arc(-6, -42, 4.8, 0, Math.PI * 2); c.arc(-5, -37, 3.6, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#b05cff';
    c.beginPath(); c.arc(1, -52 + hb, 3, 0, Math.PI * 2); c.arc(-4.5, -50 + hb, 2.4, 0, Math.PI * 2); c.fill();
    // gözlük
    c.fillStyle = '#1b1030';
    c.beginPath(); c.ellipse(2, -43.5, 2.2, 1.6, 0, 0, Math.PI * 2); c.ellipse(6, -43.5, 1.8, 1.5, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#ff6ad5'; c.lineWidth = 0.8; c.stroke();
    // dudak
    c.fillStyle = '#d6245e';
    if (singing) { c.beginPath(); c.ellipse(4.5, -39.6, 1.3, 1.5, 0, 0, Math.PI * 2); c.fill(); }
    else c.fillRect(3.2, -40, 2.6, 1);
    // Noel şapkası
    if (xm) {
      c.fillStyle = '#d62f3a'; c.beginPath(); c.moveTo(-7, -53 + hb); c.lineTo(7, -55 + hb); c.lineTo(-9, -65 + hb); c.closePath(); c.fill();
      c.fillStyle = '#fff'; c.fillRect(-8, -55 + hb, 16, 3); c.beginPath(); c.arc(-9, -65 + hb, 2.2, 0, Math.PI * 2); c.fill();
    }
    c.restore();
  }

  // ---------------------------------------------------------------- çizim: sabit katman (arka plan + duvarlar)
  function buildStatic(lv, S, xm) {
    const cv = document.createElement('canvas');
    cv.width = WW * S; cv.height = WH * S;
    const c = cv.getContext('2d');
    c.scale(S, S);
    const solid = (cc, r) => r < 0 || r >= GH || cc < 0 || cc >= GW || '#pms'.includes(lv.grid[r][cc]);
    // hamam duvarı: sıcak mermer, kemerler ve kubbe ışıkları
    const bg = c.createLinearGradient(0, 0, 0, WH);
    bg.addColorStop(0, xm ? '#e7eef8' : '#f6ead6'); bg.addColorStop(1, xm ? '#cfdcec' : '#e9d3b4');
    c.fillStyle = bg; c.fillRect(0, 0, WW, WH);
    c.strokeStyle = xm ? 'rgba(90,120,170,.18)' : 'rgba(150,100,60,.16)'; c.lineWidth = 3;
    for (let x = 0; x < WW; x += 96) {
      c.beginPath(); c.moveTo(x + 10, WH); c.lineTo(x + 10, WH * 0.45); c.arc(x + 48, WH * 0.45, 38, Math.PI, 0); c.lineTo(x + 86, WH); c.stroke();
    }
    for (let i = 0; i < 18; i++) {
      const x = (i * 157) % WW + 20, y = 40 + (i * 71) % 120;
      c.fillStyle = xm ? 'rgba(255,255,255,.55)' : 'rgba(255,248,215,.75)';
      c.beginPath();
      for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, rr = k % 2 ? 3.2 : 7; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
      c.fill();
    }
    const haze = c.createLinearGradient(0, 0, 0, WH);
    haze.addColorStop(0, 'rgba(255,255,255,.35)'); haze.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = haze; c.fillRect(0, 0, WW, WH);

    // duvar karoları
    for (let r = 0; r < GH; r++) for (let cc = 0; cc < GW; cc++) {
      const g = lv.grid[r][cc];
      const x = cc * T, y = r * T;
      if (g === '#') {
        const exposed = !solid(cc, r - 1) || !solid(cc, r + 1) || !solid(cc - 1, r) || !solid(cc + 1, r);
        c.fillStyle = exposed ? '#1f6f86' : '#17485a'; c.fillRect(x, y, T, T);
        c.strokeStyle = exposed ? 'rgba(255,255,255,.22)' : 'rgba(0,0,0,.18)'; c.lineWidth = 1; c.strokeRect(x + 0.5, y + 0.5, T - 1, T - 1);
        if (exposed) {
          c.fillStyle = '#9fe0ea';
          c.beginPath(); c.arc(x + 12, y + 12, 2.2, 0, Math.PI * 2); c.fill();
          c.fillStyle = 'rgba(159,224,234,.75)';
          [[0, -6], [6, 0], [0, 6], [-6, 0]].forEach(([dx, dy]) => { c.beginPath(); c.ellipse(x + 12 + dx, y + 12 + dy, dx ? 3.2 : 1.6, dy ? 3.2 : 1.6, 0, 0, Math.PI * 2); c.fill(); });
          c.fillStyle = '#e8a33d'; [[3, 3], [21, 3], [3, 21], [21, 21]].forEach(([dx, dy]) => c.fillRect(x + dx - 1, y + dy - 1, 2, 2));
        }
        if (!solid(cc, r - 1) && r > 0) {
          c.fillStyle = '#efe6d6'; c.fillRect(x, y, T, 5);
          c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(x, y + 5, T, 1);
          if (xm) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x, y + 2); c.quadraticCurveTo(x + 6, y - 5, x + 12, y - 1); c.quadraticCurveTo(x + 18, y - 6, x + T, y + 2); c.lineTo(x + T, y + 4); c.lineTo(x, y + 4); c.fill(); }
        }
      } else if (g === '-') {
        c.fillStyle = '#b07a45'; c.fillRect(x, y, T, 6);
        c.fillStyle = '#d9a46a'; c.fillRect(x, y, T, 2);
        c.fillStyle = '#7a4f28'; c.fillRect(x + 3, y + 6, 2, 4); c.fillRect(x + T - 5, y + 6, 2, 4);
        if (xm) { c.fillStyle = '#fff'; c.fillRect(x, y - 2, T, 3); }
      } else if (g === 's') {
        c.fillStyle = '#17485a'; c.fillRect(x, y, T, T);
        c.fillStyle = '#8d6a3c'; c.fillRect(x + 1, y, T - 2, 7);
        c.fillStyle = '#3b2a16'; for (let i = 0; i < 4; i++) c.fillRect(x + 4 + i * 5, y + 1, 2, 5);
      } else if (g === 'p' || g === 'm') {
        c.fillStyle = '#17485a'; c.fillRect(x, y + 10, T, T - 10);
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
    const save = Object.assign({ v: 1, sound: true, levels: {}, tutSeen: false }, api.store.get(KEY, {}));
    const persist = () => api.store.set(KEY, save);
    const rec = L => save.levels[L.id] || {};
    const normal = LEVELS.filter(L => !L.yb && !L.tut);
    const unlocked = L => L.yb || L.tut || normal.indexOf(L) === 0 || !!rec(normal[normal.indexOf(L) - 1]).cleared;
    const audio = makeAudio();
    const sfx = (n, a) => { if (save.sound) try { audio[n](a); } catch (e) { /* ses yok */ } };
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
              <p>Diva'nın konseri tarihi hamamda! Hamam Böceği dar çatlaklardan geçip duvarlara tırmanır, Diva yüksek notasıyla camları kırar. Birbirinize kapı açarak ikiniz de çıkışa ulaşın.</p>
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
        ? '<p class="bd-keys">Telefonu yan çevirin. Sol taraftaki tuşlar 🪳 Böcek\'i, sağ taraftakiler 💃 Diva\'yı yönetir.</p>'
        : '<p class="bd-keys">🪳 Böcek: <kbd>A</kbd> <kbd>D</kbd> yürü, <kbd>W</kbd> zıpla, <kbd>S</kbd> eylem · 💃 Diva: <kbd>←</kbd> <kbd>→</kbd> yürü, <kbd>↑</kbd> zıpla, <kbd>↓</kbd> şarkı / eylem</p>';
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
            <button class="bd-chr" data-ch="0"><canvas width="160" height="110"></canvas><b class="bd-display">Hamam Böceği</b><small>Dar çatlaklardan geçer, duvarlara tırmanır. Çamurdan korkmaz, ilaçtan korkar.</small></button>
            <button class="bd-chr" data-ch="1"><canvas width="160" height="110"></canvas><b class="bd-display">Diva</b><small>Yüksek zıplar, notasıyla cam kırar, mikrofonları açar. İlaçtan korkmaz, çamurdan korkar.</small></button>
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
        if (i === 0) { c.scale(3, 3); drawRoach(c, { x: -9, y: -11, w: 18, h: 11, face: 1, vx: 0 }, 0.5, xmasOn()); }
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
           <div class="bd-pad right" data-p="1"><div class="bd-padrow"><button data-k="l">◀</button><button data-k="r">▶</button></div><div class="bd-padrow"><button data-k="j">⤒</button><button data-k="a">🎤</button></div><span class="bd-padtag">💃</span></div>`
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
            <button class="bd-ib" data-act="sound" title="Ses" aria-label="Ses">${save.sound ? '🔊' : '🔈'}</button>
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
      root.querySelector('[data-act="sound"]').addEventListener('click', e => { save.sound = !save.sound; persist(); e.currentTarget.textContent = save.sound ? '🔊' : '🔈'; });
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
      lv.trig.forEach(t => { if (t.type === 'mic' && t.cells.some(c => Math.hypot(c.c * T + T / 2 - cx, c.r * T + T / 2 - cy) <= MIC_R)) { t.on = !t.on; sfx('click'); burst(t.cells[0].c * T + 12, t.cells[0].r * T + 8, TRIG_COL[t.id], 10); } });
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
      const box = { x: p.x + 2, y: p.y, w: p.w - 4, h: p.h + 1 };
      const c0 = Math.floor(box.x / T), c1 = Math.floor((box.x + box.w - 1) / T), r0 = Math.floor(box.y / T), r1 = Math.floor((box.y + box.h - 1) / T);
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
        if (r < 0 || r >= GH || c < 0 || c >= GW) continue;
        const g = game.lv.grid[r][c];
        if ((g === 'p' || g === 'm') && g !== ch.safe && overlap(box, { x: c * T, y: r * T, w: T, h: T })) return g;
      }
      for (const v of game.lv.vents) if (steamOn(v, t) === 2 && overlap(p, { x: v.c * T + 4, y: (v.r - 3) * T, w: T - 8, h: 3 * T })) return 's';
      return null;
    }

    function die(p, why) {
      if (game.dead > 0 || game.won) return;
      game.dead = 0.9; game.deadWho = p.ch;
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
        if (g.dead <= 0) { if (auth) resetRun(); else g.dead = 0.01; }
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
        <div class="bd-winart">🪳💃</div>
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
      // HUD
      const tk = g.lv.items.filter(i => i.t === 'k' && i.got).length, tn = g.lv.items.filter(i => i.t === 'n' && i.got).length;
      g.hud.time.textContent = '⏱ ' + fmt(g.t);
      g.hud.k.textContent = `🍞 ${tk}/${g.itemTotal.k}`;
      g.hud.n.textContent = `🎵 ${tn}/${g.itemTotal.n}`;
      if (!document.hidden) render(now / 1000);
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
        if (p.ch === 0) drawRoach(c, p, time, g.xm); else drawDiva(c, p, time, g.xm);
        if (mode !== 'local' && i === myCh) {
          c.fillStyle = 'rgba(255,255,255,.9)'; c.font = 'bold 9px Nunito, sans-serif'; c.textAlign = 'center';
          c.fillText('SEN', p.x + p.w / 2, p.y - (p.ch ? 26 : 22));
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
    if (/bddebug/.test(location.search)) window.__bd = { get game() { return game; }, get mode() { return mode; }, get screen() { return screen; }, start: id => { mode = 'local'; startLevel(LEVELS.find(L => L.id === id)); } };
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
    description: 'Diva\'nın konseri tarihi hamamda ve sahneye yetişmek için Hamam Böceği\'yle el ele vermesi gerek! Böcek dar çatlaklardan geçer ve duvarlara tırmanır, Diva yüksek notasıyla camları kırar, mikrofonları açar. Düğmelere basıp kolları çevirerek birbirinize yol açın. Aynı cihazda iki kişi ya da oda koduyla çevrimiçi oynanır.',
    howTo: [
      'Aynı cihazda oynayacaksanız "Aynı cihazda"yı seçin. Ayrı cihazlardaysanız biriniz "Oda kur" deyip kodu söylesin, öbürü "Koda katıl" ile kodu yazsın.',
      'Hamam Böceği dar yerlerden geçer, duvara doğru basılı tutunca tırmanır. Mor böcek ilacına dokunmamalı.',
      'Diva yüksek zıplar, eylem tuşuyla şarkı söyleyip camları kırar ve 🎤 mikrofonları açar. Kahverengi çamura basmamalı.',
      'Düğmeler biri üstünde durdukça, kollar eylem tuşuyla çevrilince kapıları ve asansörleri çalıştırır. Buhar ızgaralarından ikiniz de uzak durun.',
      'Böcek 🕳️ deliğe, Diva ⭐ kapısına ulaşınca bölüm biter. Tüm 🍞 ve 🎵 toplanır ve süre yetişirse 3 yıldız!',
    ],
    controls: [
      ['<kbd>A</kbd> <kbd>D</kbd> / <kbd>W</kbd> / <kbd>S</kbd>', 'Böcek: yürü / zıpla / eylem (aynı cihazda)'],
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

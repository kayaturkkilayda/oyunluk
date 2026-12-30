/*
 * Kim Nerede? — kat planında kişileri yerleştirip katili bulma oyunu (10 bölüm).
 * Bölümler levels.js içinde (window.KimNeredeData); her bölümün tek bir çözümü vardır.
 * Kurallar: her satırda ve her sütunda tam bir kişi; engel eşyaların üstünde durulmaz;
 * katil, kurbanla aynı odadaki tek kişidir.
 */
(function () {
  'use strict';
  const D = window.KimNeredeData;
  if (!D) return;
  const { LEVELS, OBJ } = D;

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = s => { s = Math.floor(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const starsHTML = n => '<b>★</b>'.repeat(n) + '★'.repeat(3 - n);

  // ---------------------------------------------------------------- eğitim bölümü (adım adım)
  const TUT = {
    id: 'egitim', title: 'Nasıl oynanır?', diff: 'Eğitim', target: 99 * 60, tut: true,
    story: 'Küçük bir evde Bay Gölge yere yığıldı. Evde iki kişi daha vardı. Bu kısa eğitimde kişileri kat planına nasıl yerleştireceğini adım adım göreceksin.',
    rooms: { S: ['Salon', 'salonda', '#ffe6c7'], M: ['Mutfak', 'mutfakta', '#d8f0dc'] },
    grid: ['SSM', 'SMM', 'SMM'],
    objs: ['c..', '..T', '.B.'],
    people: [
      { name: 'Ayşe', emoji: '👩‍🦰', gen: "Ayşe'nin" },
      { name: 'Can', emoji: '🧑‍🍳', gen: "Can'ın" },
      { name: 'Bay Gölge', emoji: '🕴️', gen: "Bay Gölge'nin" },
    ],
    sol: [[0, 0], [1, 1], [2, 2]],
    clues: [['on', 0, 'c'], ['col', 2, 2]],
    steps: [
      { t: 'Hoş geldin dedektif! Bu bir <b>kat planı</b>. Renkli bölgeler odalardır, kalın çizgiler duvar. Görevin herkesi doğru kareye koymak.', next: 1 },
      { t: 'İki temel kural var: <b>her satırda ve her sütunda tam bir kişi</b> bulunur. Ve kimse masa ya da bitki gibi eşyaların <b>üstünde duramaz</b> (çizgili kareler). Sandalyeye, koltuğa, yatağa oturulabilir.', next: 1 },
      { t: '1. ifade: <i>Ayşe bir sandalyede oturuyordu.</i> Planda tek bir sandalye var. Üstten <b>Ayşe</b>’yi seç, sonra parlayan sandalyeye dokun.', target: 0, want: p => p[0] === 0 },
      { t: 'Harika! Ayşe’nin satırı ve sütunu hafif gri oldu: oralara artık kimse giremez. Bu kural bulmacanın en büyük yardımcısı.', next: 1 },
      { t: '2. ifade: <i>Bay Gölge en sağdaki sütundaydı.</i> Sağ sütunda üst kare Ayşe’nin satırında, ortadaki karede masa var. Geriye tek kare kalıyor. <b>Bay Gölge</b>’yi oraya koy.', target: 8, want: p => p[2] === 8 },
      { t: 'Can hakkında hiçbir ifade yok ama gerek de yok! Boş kalan tek satır ve tek sütunun kesiştiği yere <b>Can</b>’ı koy.', target: 4, want: p => p[1] === 4 },
      { t: 'Herkes yerinde. Son kural: <b>katil, kurbanla aynı odada bulunan tek kişidir.</b> Bay Gölge mutfakta, yanında kim var? <b>Suçla!</b> düğmesine basıp katili seç.', win: 1 },
    ],
  };

  // ---------------------------------------------------------------- kapak
  function drawCover(canvas) {
    const c = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
    c.fillStyle = '#163f6b'; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 1;
    for (let x = 0; x < W; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
    for (let y = 0; y < H; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    const L = LEVELS[0], n = L.grid.length, S = H * 0.8, cs = S / n, x0 = W * 0.42, y0 = (H - S) / 2;
    c.save(); c.translate(x0 + S / 2, y0 + S / 2); c.rotate(0.05); c.translate(-(x0 + S / 2), -(y0 + S / 2));
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x0 + 6, y0 + 8, S, S);
    for (let r = 0; r < n; r++) for (let q = 0; q < n; q++) {
      c.fillStyle = L.rooms[L.grid[r][q]][2]; c.fillRect(x0 + q * cs, y0 + r * cs, cs, cs);
      c.strokeStyle = 'rgba(0,0,0,.12)'; c.strokeRect(x0 + q * cs, y0 + r * cs, cs, cs);
    }
    c.strokeStyle = '#1b2a3a'; c.lineWidth = 4;
    for (let r = 0; r < n; r++) for (let q = 0; q < n; q++) {
      const x = x0 + q * cs, y = y0 + r * cs, R = L.grid[r][q];
      if (q < n - 1 && L.grid[r][q + 1] !== R) { c.beginPath(); c.moveTo(x + cs, y); c.lineTo(x + cs, y + cs); c.stroke(); }
      if (r < n - 1 && L.grid[r + 1][q] !== R) { c.beginPath(); c.moveTo(x, y + cs); c.lineTo(x + cs, y + cs); c.stroke(); }
    }
    c.strokeRect(x0, y0, S, S);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${cs * 0.55}px serif`;
    for (let r = 0; r < n; r++) for (let q = 0; q < n; q++) { const o = L.objs[r][q]; if (o !== '.' && OBJ[o].emoji) c.fillText(OBJ[o].emoji, x0 + (q + 0.5) * cs, y0 + (r + 0.5) * cs); }
    L.sol.forEach(([r, q], i) => { if (i < 3) c.fillText(L.people[i].emoji, x0 + (q + 0.5) * cs, y0 + (r + 0.5) * cs); });
    c.restore();
    c.font = `${H * 0.3}px serif`; c.fillText('❓', W * 0.2, H * 0.5);
  }

  // ---------------------------------------------------------------- ses
  function makeAudio() {
    let ctx = null;
    const ensure = () => { if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) ctx = new AC(); } if (ctx && ctx.state === 'suspended') ctx.resume(); return ctx; };
    function tone(f, dur, type = 'sine', vol = 0.1, delay = 0) {
      const a = ensure(); if (!a) return;
      const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
    }
    return {
      place() { tone(620, 0.08, 'triangle', 0.1); },
      mark() { tone(300, 0.05, 'triangle', 0.05); },
      no() { tone(160, 0.15, 'square', 0.05); },
      miss() { [220, 165].forEach((f, i) => tone(f, 0.2, 'square', 0.05, i * 0.12)); },
      check() { [880, 1175].forEach((f, i) => tone(f, 0.12, 'sine', 0.07, i * 0.06)); },
      done() { [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, i * 0.11)); },
    };
  }

  // ---------------------------------------------------------------- oyun
  function mount(host, api) {
    const KEY = api.gameStoreKey;
    const save = Object.assign({ v: 1, sound: true, levels: {}, prog: {}, tutSeen: false }, api.store.get(KEY, {}));
    const persist = () => api.store.set(KEY, save);
    if ((save.v || 1) < 2) { save.prog = {}; save.v = 2; } // ipuçları değişti: eski yarım yerleşimleri at
    const rec = L => save.levels[L.id] || {};
    const normal = LEVELS.filter(L => !L.yb);
    const unlocked = L => L.yb || L.ac || normal.indexOf(L) === 0 || !!rec(normal[normal.indexOf(L) - 1]).cleared;
    const audio = makeAudio();
    const sfx = n => { if (save.sound) try { audio[n](); } catch (e) { /* ses yok */ } };

    const root = document.createElement('div');
    root.className = 'kn-root';
    host.appendChild(root);
    const cleanups = [];
    const on = (el, ev, fn, opt) => { el.addEventListener(ev, fn, opt); cleanups.push(() => el.removeEventListener(ev, fn, opt)); };
    let play = null;

    // ---------------- bölüm listesi
    function showMap() {
      stopPlay();
      root.classList.remove('kn-yb');
      const total = LEVELS.reduce((s, L) => s + (rec(L).stars || 0), 0);
      const ordered = [...LEVELS].sort((a, b) => (b.yb ? 1 : 0) - (a.yb ? 1 : 0));
      let html = '', lastYb = null;
      ordered.forEach(L => {
        if (lastYb !== !!L.yb) { html += `${lastYb === null ? '' : '</div>'}<h3 class="kn-group kn-display">${L.yb ? '🎄 Yılbaşı bölümü <small>Baştan açık, ama en zoru!</small>' : 'Bölümler'}</h3><div class="kn-levels">`; lastYb = !!L.yb; }
        const r = rec(L), open = unlocked(L), n = normal.indexOf(L) + 1, N = L.grid.length;
        html += `<button class="kn-level${L.yb ? ' yb' : ''}" data-go="${L.id}" ${open ? '' : 'disabled'}>
          <span class="kn-level-num kn-display">${open ? (L.yb ? '🎄' : n) : '🔒'}</span>
          <span class="kn-level-body"><b class="kn-display">${esc(L.title)}</b><small>${esc(L.diff)} · ${N}×${N} kat planı · ${N - 1} şüpheli</small></span>
          <span class="kn-level-side"><span class="kn-stars">${starsHTML(r.stars || 0)}</span><small>${r.bestTime ? '⏱ ' + fmt(r.bestTime) : save.prog[L.id] && !r.cleared ? 'Devam' : open ? 'Yeni' : ''}</small></span>
        </button>`;
      });
      html += '</div>';
      root.innerHTML = `
        <div class="kn-map">
          <div class="kn-map-head">
            <div><h2 class="kn-display">Kim Nerede?</h2><p>Herkesi kat planına yerleştir. Her satırda ve sütunda bir kişi olur. Kurbanla aynı odada yalnız kalan kişi katildir.</p></div>
            <div class="kn-total"><b>★</b> ${total} / ${LEVELS.length * 3}</div>
          </div>
          <button class="kn-tutcard" data-act="tut"><span class="kn-tutico">🎓</span><span><b class="kn-display">Nasıl oynanır?</b><small>2 dakikalık adım adım eğitim bölümü${save.tutSeen ? ' · tamamlandı ✓' : ''}</small></span><span class="kn-tutgo">▶</span></button>
          ${html}
          <div class="kn-map-foot"><button class="kn-link" data-act="reset">İlerlemeyi sıfırla</button></div>
        </div>`;
      root.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => startLevel(LEVELS.find(L => L.id === b.dataset.go))));
      root.querySelector('[data-act="tut"]').addEventListener('click', () => startLevel(TUT));
      root.querySelector('[data-act="reset"]').addEventListener('click', () => modal(`<h3 class="kn-display">Sıfırlansın mı?</h3><p>Tüm yıldızlar, süreler ve yarım kalan yerleşimler silinir.</p>
        <div class="kn-actions"><button class="kn-btn alt" data-m="no">Vazgeç</button><button class="kn-btn" data-m="yes">Sıfırla</button></div>`,
        { yes() { save.levels = {}; save.prog = {}; persist(); showMap(); }, no: closeModal }));
    }

    function modal(html, handlers) {
      closeModal();
      const m = document.createElement('div');
      m.className = 'kn-modal';
      m.innerHTML = `<div class="kn-card" role="dialog">${html}</div>`;
      m.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b && handlers[b.dataset.m]) handlers[b.dataset.m](b); });
      root.appendChild(m);
      const f = m.querySelector('.kn-btn:not(.alt)') || m.querySelector('.kn-btn'); if (f) f.focus();
    }
    function closeModal() { root.querySelectorAll('.kn-modal').forEach(m => m.remove()); }
    function toast(msg, bad) {
      const t = document.createElement('div'); t.className = 'kn-toast' + (bad ? ' bad' : ''); t.textContent = msg;
      root.appendChild(t); setTimeout(() => t.remove(), 2400);
    }

    // ---------------- oyun ekranı
    function startLevel(L) {
      if (!L || (!L.tut && !unlocked(L))) return;
      stopPlay();
      root.classList.toggle('kn-yb', !!L.yb);
      const p0 = L.tut ? {} : save.prog[L.id] || {};
      const n = L.grid.length;
      play = {
        L, n,
        pos: p0.pos ? p0.pos.slice() : new Array(n).fill(null), // kişi -> hücre no
        marks: new Set(p0.marks || []), struck: p0.struck || [],
        wrong: p0.wrong || 0, checks: p0.checks || 0, time: p0.time || 0,
        sel: null, undo: [], last: performance.now(), timer: 0, over: false, step: L.tut ? 0 : -1,
      };
      buildPlay();
      play.timer = setInterval(tick, 500);
    }
    function stopPlay() { if (play) { clearInterval(play.timer); saveProg(); } play = null; }
    function saveProg() {
      if (!play || play.over || play.L.tut) return;
      const p = play; save.prog[p.L.id] = { pos: p.pos, marks: [...p.marks], struck: p.struck, wrong: p.wrong, checks: p.checks, time: Math.floor(p.time) }; persist();
    }
    function tick() {
      const p = play; if (!p) return;
      const now = performance.now();
      if (document.visibilityState === 'visible' && !root.querySelector('.kn-modal')) p.time += (now - p.last) / 1000;
      p.last = now;
      const t = root.querySelector('[data-stat="time"]'); if (t) t.textContent = fmt(p.time);
      if (Math.floor(p.time) % 10 === 0) saveProg();
    }

    function buildPlay() {
      const { L, n } = play;
      const V = n - 1;
      // oda etiketleri: her odanın okuma sırasındaki ilk hücresi
      const labelAt = {};
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const R = L.grid[r][c]; if (!(R in labelAt)) labelAt[R] = r * n + c; }
      let cells = '';
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        const R = L.grid[r][c], o = L.objs[r][c] === '.' ? null : L.objs[r][c];
        const b = [r === 0 || L.grid[r - 1][c] !== R ? 't' : '', c === n - 1 || L.grid[r][c + 1] !== R ? 'r' : '', r === n - 1 || L.grid[r + 1][c] !== R ? 'b' : '', c === 0 || L.grid[r][c - 1] !== R ? 'l' : ''].join('');
        const cls = ['kn-cell', ...b.split('').map(x => 'w' + x), o ? 'o-' + o : '', o && !OBJ[o].stand ? 'block' : ''].filter(Boolean).join(' ');
        cells += `<div class="${cls}" data-i="${r * n + c}" style="--room:${L.rooms[R][2]}" title="${esc(L.rooms[R][0])}${o ? ' · ' + OBJ[o].name : ''}">
          ${labelAt[R] === r * n + c ? `<span class="kn-roomlab">${esc(L.rooms[R][0])}</span>` : ''}
          ${o ? `<span class="kn-obj">${OBJ[o].emoji}</span>` : ''}<span class="kn-mark"></span><span class="kn-who"></span></div>`;
      }
      const usedObjs = [...new Set(L.objs.join('').replace(/\./g, ''))];
      root.innerHTML = `
        <div class="kn-play">
          <div class="kn-top">
            <button class="kn-iconbtn" data-act="back" aria-label="Bölümlere dön">←</button>
            <span class="kn-title kn-display">${L.yb ? '🎄 ' : ''}${esc(L.title)}</span>
            <div class="kn-stats">
              <span class="kn-stat">⏱ <span data-stat="time">${fmt(play.time)}</span></span>
              <button class="kn-iconbtn" data-act="undo" aria-label="Geri al" title="Geri al">↶</button>
              <button class="kn-iconbtn" data-act="check" aria-label="Yerleşimi kontrol et" title="Yerleşimi kontrol et">🔍</button>
              <button class="kn-iconbtn" data-act="sound" aria-label="Ses">${save.sound ? '🔊' : '🔇'}</button>
            </div>
          </div>
          <div class="kn-body">
            ${L.tut ? '<div class="kn-tut" data-tut></div>' : ''}
            <div class="kn-boardcol">
              <div class="kn-tray" role="group" aria-label="Kişiler">
                ${L.people.map((pp, i) => `<button class="kn-chip${i === V ? ' victim' : ''}" data-p="${i}" aria-pressed="false"><span class="kn-chip-emo">${pp.emoji}</span><span class="kn-chip-name">${esc(pp.name)}${i === V ? ' <small>kurban</small>' : ''}</span></button>`).join('')}
              </div>
              <div class="kn-boardwrap"><div class="kn-board" style="--n:${n}">${cells}</div></div>
              <p class="kn-help" data-help></p>
              <div class="kn-legend">${usedObjs.map(o => `<span class="kn-leg"><span class="kn-legsw o-${o}${OBJ[o].stand ? '' : ' block'}">${OBJ[o].emoji}</span>${esc(OBJ[o].name)}${OBJ[o].stand ? '' : ' <small>(üstünde durulmaz)</small>'}</span>`).join('')}</div>
            </div>
            <div class="kn-side">
              <section class="kn-paper kn-story">
                <h3 class="kn-display">Olay</h3>
                <p>${esc(L.story)}</p>
              </section>
              <section class="kn-paper kn-cluebox">
                <h3 class="kn-display">İfadeler <small>dokununca üstü çizilir</small></h3>
                <ol class="kn-clues">${L.clues.map((cl, i) => `<li data-clue="${i}" class="${play.struck.includes(i) ? 'done' : ''}">${esc(D.text(L, cl))}</li>`).join('')}</ol>
                <p class="kn-rule">⚖️ Katil, kurbanla aynı odada bulunan tek kişidir. “Yanında” sağı, solu, üstü ya da altı demektir, çapraz sayılmaz.</p>
              </section>
              <button class="kn-btn kn-accbtn" data-act="accuse">⚖️ Suçla!</button>
              <p class="kn-wrong">${play.wrong ? `Yanlış deneme: ${play.wrong}` : ''}</p>
            </div>
          </div>
        </div>`;
      render();
      if (L.tut) renderTut();
      root.querySelector('[data-act="back"]').addEventListener('click', showMap);
      root.querySelector('[data-act="undo"]').addEventListener('click', undo);
      root.querySelector('[data-act="check"]').addEventListener('click', confirmCheck);
      root.querySelector('[data-act="accuse"]').addEventListener('click', accuse);
      root.querySelector('[data-act="sound"]').addEventListener('click', e => { save.sound = !save.sound; persist(); e.currentTarget.textContent = save.sound ? '🔊' : '🔇'; });
      root.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => { const i = +b.dataset.p; play.sel = play.sel === i ? null : i; render(); }));
      root.querySelector('.kn-board').addEventListener('click', e => { const c = e.target.closest('[data-i]'); if (c) tap(+c.dataset.i); });
      root.querySelectorAll('[data-clue]').forEach(li => li.addEventListener('click', () => {
        const i = +li.dataset.clue, s = play.struck;
        if (s.includes(i)) s.splice(s.indexOf(i), 1); else s.push(i);
        li.classList.toggle('done'); saveProg();
      }));
    }

    function snapshot() { const p = play; p.undo.push({ pos: p.pos.slice(), marks: [...p.marks] }); if (p.undo.length > 200) p.undo.shift(); }
    function tap(i) {
      const p = play; if (!p || p.over) return;
      const { L, n } = p, r = Math.floor(i / n), c = i % n;
      const occupant = p.pos.indexOf(i);
      if (p.sel != null) {
        if (!D.canStand(L, r, c)) { sfx('no'); toast(`${OBJ[L.objs[r][c]].name[0].toLocaleUpperCase('tr') + OBJ[L.objs[r][c]].name.slice(1)} üstünde durulamaz.`, true); return; }
        snapshot();
        if (occupant >= 0 && occupant !== p.sel) p.pos[occupant] = null;
        p.pos[p.sel] = occupant === p.sel ? null : i;
        p.marks.delete(i);
        sfx('place');
        p.sel = null;
      } else if (occupant >= 0) {
        snapshot(); p.pos[occupant] = null; p.sel = occupant; sfx('mark');
      } else {
        if (!D.canStand(L, r, c)) return;
        snapshot();
        if (p.marks.has(i)) p.marks.delete(i); else p.marks.add(i);
        sfx('mark');
      }
      render(); saveProg(); tutCheck();
    }
    // ---------------- eğitim
    function renderTut() {
      const p = play, st = p.L.steps[p.step], box = root.querySelector('[data-tut]');
      if (!st || !box) return;
      box.innerHTML = `<span class="kn-tutnum">${p.step + 1}/${p.L.steps.length}</span><p>${st.t}</p>
        <div class="kn-tutbtns"><button class="kn-link dark" data-tutskip>Eğitimi atla</button>${st.next ? '<button class="kn-btn small" data-tutnext>İleri →</button>' : ''}</div>`;
      box.querySelector('[data-tutskip]').addEventListener('click', () => { save.tutSeen = true; persist(); showMap(); });
      const nx = box.querySelector('[data-tutnext]'); if (nx) nx.addEventListener('click', () => { p.step++; renderTut(); });
      root.querySelectorAll('.kn-cell.tut-target').forEach(el => el.classList.remove('tut-target'));
      if (st.target != null) { const el = root.querySelector(`.kn-cell[data-i="${st.target}"]`); if (el) { el.classList.add('tut-target'); setTimeout(() => el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 50); } }
    }
    function tutCheck() {
      const p = play; if (!p || !p.L.tut) return;
      const st = p.L.steps[p.step];
      if (st && st.want && st.want(p.pos)) { p.step++; renderTut(); }
    }
    function undo() { const p = play; if (!p || !p.undo.length) return; const u = p.undo.pop(); p.pos = u.pos; p.marks = new Set(u.marks); render(); saveProg(); }

    function render(bad) {
      const p = play, { L, n } = p;
      const rowCount = new Array(n).fill(0), colCount = new Array(n).fill(0);
      p.pos.forEach(i => { if (i != null) { rowCount[Math.floor(i / n)]++; colCount[i % n]++; } });
      root.querySelectorAll('.kn-cell').forEach(el => {
        const i = +el.dataset.i, r = Math.floor(i / n), c = i % n, who = p.pos.indexOf(i);
        el.querySelector('.kn-who').textContent = who >= 0 ? L.people[who].emoji : '';
        el.querySelector('.kn-mark').textContent = who < 0 && p.marks.has(i) ? '✗' : '';
        el.classList.toggle('has', who >= 0);
        el.classList.toggle('victim', who === n - 1);
        el.classList.toggle('clash', who >= 0 && (rowCount[r] > 1 || colCount[c] > 1));
        el.classList.toggle('dim', who < 0 && (rowCount[r] > 0 || colCount[c] > 0));
        el.classList.toggle('bad', !!(bad && bad.has(i)));
      });
      root.querySelectorAll('[data-p]').forEach(b => {
        const i = +b.dataset.p;
        b.setAttribute('aria-pressed', String(p.sel === i));
        b.classList.toggle('placed', p.pos[i] != null);
      });
      const help = root.querySelector('[data-help]');
      const left = p.pos.filter(x => x == null).length;
      help.textContent = p.sel != null ? `${L.people[p.sel].name} için bir kareye dokun.` : left ? 'Bir kişi seç, sonra kareye dokun. Kişi seçili değilken boş kareye dokunursan ✗ koyarsın.' : 'Herkes yerinde! Doğru olduğundan eminsen “Suçla!” düğmesine bas.';
    }

    function confirmCheck() {
      modal(`<h3 class="kn-display">Yerleşimi kontrol et?</h3><p>Yanlış yere koyduğun kişiler kısa süre kırmızı yanar. Kontrol kullanırsan bu bölümde 3. yıldızı alamazsın.</p>
        <div class="kn-actions"><button class="kn-btn alt" data-m="no">Vazgeç</button><button class="kn-btn" data-m="yes">Kontrol et</button></div>`,
      { no: closeModal, yes() {
        closeModal();
        const p = play, { L, n } = p, bad = new Set();
        p.pos.forEach((i, k) => { if (i != null && (Math.floor(i / n) !== L.sol[k][0] || i % n !== L.sol[k][1])) bad.add(i); });
        p.checks++; saveProg(); sfx('check');
        render(bad);
        const placed = p.pos.filter(x => x != null).length;
        toast(bad.size ? `${bad.size} kişi yanlış yerde.` : placed ? 'Yerleştirdiğin herkes doğru yerde! 👍' : 'Henüz kimseyi yerleştirmedin.', bad.size > 0);
        setTimeout(() => { if (play === p) render(); }, 2400);
      } });
    }

    function accuse() {
      const p = play; if (!p || p.over) return;
      const { L, n } = p;
      if (p.pos.some(x => x == null)) { toast('Önce herkesi kat planına yerleştir.', true); sfx('no'); return; }
      const correct = p.pos.every((i, k) => Math.floor(i / n) === L.sol[k][0] && i % n === L.sol[k][1]);
      if (!correct) {
        p.wrong++; saveProg(); sfx('miss');
        root.querySelector('.kn-wrong').textContent = `Yanlış deneme: ${p.wrong}`;
        toast('Bu yerleşim ifadelerle uyuşmuyor. Bir şeyler yanlış.', true);
        return;
      }
      const sus = L.people.slice(0, n - 1);
      modal(`<h3 class="kn-display">Katil kim?</h3><p>Yerleşim doğru! Şimdi kurbanla aynı odada yalnız kalan kişiyi seç.</p>
        <div class="kn-suspects">${sus.map((pp, i) => `<button class="kn-sus" data-m="pick" data-k="${i}"><span>${pp.emoji}</span>${esc(pp.name)}</button>`).join('')}</div>`,
      { pick(b) {
        const k = +b.dataset.k;
        if (k !== D.murderer(L, L.sol)) { p.wrong++; saveProg(); sfx('miss'); b.classList.add('nope'); b.disabled = true; root.querySelector('.kn-wrong').textContent = `Yanlış deneme: ${p.wrong}`; return; }
        win();
      } });
    }

    function win() {
      const p = play, { L, n } = p; p.over = true; clearInterval(p.timer);
      if (L.tut) {
        save.tutSeen = true; persist(); sfx('done');
        modal(`<h3 class="kn-display">Eğitim tamam! 🎓</h3><p>Katil Can’dı: Bay Gölge ile mutfakta yalnız kalan tek kişi oydu. Gerçek bölümlerde plan büyür ve ifadeler çoğalır. Şunları unutma:</p>
          <ul class="kn-tips"><li>Önce kesin ifadelerle başla (bir odadaydı, bir sandalyede oturuyordu).</li><li>Birini yerleştirince satırı ve sütunu başkasına kapanır.</li><li>Kişi seçili değilken boş kareye dokunup ✗ koyarak olmayan yerleri işaretle.</li><li>“Yanında” sağı, solu, üstü ya da altı demek; çapraz sayılmaz.</li></ul>
          <div class="kn-actions"><button class="kn-btn" data-m="go">İlk bölüme başla →</button></div>`,
        { go() { startLevel(normal[0]); } });
        return;
      }
      const stars = 1 + (p.wrong === 0 ? 1 : 0) + (p.checks === 0 && p.time <= L.target ? 1 : 0);
      const r = rec(L), t = Math.floor(p.time);
      save.levels[L.id] = { cleared: true, stars: Math.max(r.stars || 0, stars), bestTime: r.bestTime ? Math.min(r.bestTime, t) : t };
      delete save.prog[L.id]; persist(); sfx('done');
      const k = D.murderer(L, L.sol), v = L.sol[n - 1], room = L.rooms[L.grid[v[0]][v[1]]];
      const next = normal[normal.indexOf(L) + 1];
      root.querySelectorAll('.kn-cell').forEach(el => { const i = +el.dataset.i; if (L.grid[Math.floor(i / n)][i % n] === L.grid[v[0]][v[1]]) el.classList.add('crime'); });
      modal(`<h3 class="kn-display">Vaka çözüldü!</h3>
        <div class="kn-bigstars">${starsHTML(stars)}</div>
        <p class="kn-reveal"><span class="kn-bigemo">${L.people[k].emoji}</span> Katil <b>${esc(L.people[k].name)}</b>!</p>
        <p>${esc(L.people[n - 1].name)} ile ${esc(room[1])} yalnız kalan tek kişi oydu.</p>
        <p class="kn-small">⏱ ${fmt(t)} · ${p.wrong ? p.wrong + ' yanlış deneme' : 'hatasız'}${p.checks ? ' · kontrol kullanıldı' : ''}</p>
        <div class="kn-actions"><button class="kn-btn alt" data-m="map">Bölümler</button>${next && !L.yb ? `<button class="kn-btn" data-m="next">Sıradaki bölüm →</button>` : ''}</div>`,
      { map: showMap, next() { startLevel(next); } });
    }

    on(document, 'visibilitychange', () => { if (document.visibilityState === 'hidden') saveProg(); });
    on(document, 'keydown', e => {
      if (!play) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); return; }
      if (/^[1-9]$/.test(e.key) && +e.key <= play.n && !root.querySelector('.kn-modal')) { const i = +e.key - 1; play.sel = play.sel === i ? null : i; render(); }
      if (e.key === 'Escape' && play.sel != null) { play.sel = null; render(); }
    });
    if (!save.tutSeen && !Object.keys(save.levels).length) startLevel(TUT); else showMap();
    return { destroy() { stopPlay(); cleanups.forEach(f => f()); root.remove(); } };
  }

  Portal.register({
    slug: 'kim-nerede',
    title: 'Kim Nerede?',
    category: 'zeka',
    isNew: true,
    short: 'Kat planında katili bul',
    tags: ['dedektif', 'mantık', 'cinayet', 'gizem', 'bulmaca', 'zeka', 'kat planı', 'yılbaşı'],
    heroFacts: [`${LEVELS.length} bölüm`, '4×4’ten 6×6’ya kat planları', 'Her bölümün tek çözümü var', 'Yılbaşı partisi bölümü'],
    description: 'Bir evde, kitapçıda, pastanede ya da konakta bir cinayet işlendi. Elinde kat planı ve herkesin ifadesi var. Herkesi doğru kareye yerleştir: her satırda ve her sütunda tam bir kişi olur, kimse masanın ya da bitkinin üstünde duramaz. Herkes yerine oturunca kurbanla aynı odada yalnız kalan kişi katildir. 5 bölümün her birinin tek bir çözümü vardır.',
    howTo: [
      'Bir bölüm seç, olayı ve ifadeleri oku.',
      'Üstteki listeden bir kişi seç, sonra kat planında bir kareye dokun. Yanlış koyduysan tekrar dokunup kaldırabilirsin.',
      'Her satırda ve her sütunda tam bir kişi bulunur. Bir satıra ya da sütuna iki kişi koyarsan kırmızı yanar.',
      'Masa, bitki, kitaplık gibi eşyaların üstünde durulamaz. Sandalye, koltuk, yatak ve halının üstünde durulabilir.',
      '“Yanında” sağında, solunda, üstünde ya da altında demektir. Çapraz sayılmaz.',
      'Kişi seçili değilken boş bir kareye dokunursan ✗ koyarsın: “burada kimse yok” notu.',
      'Herkes yerleşince “Suçla!” düğmesine bas ve kurbanla aynı odada yalnız kalan katili seç.',
      'Çözmek 1 yıldız, yanlış deneme yapmamak 1 yıldız, kontrol kullanmadan süre hedefinde çözmek 1 yıldız daha kazandırır.',
    ],
    controls: [
      ['Dokunma / tıklama', 'Kişi seç, kareye koy'],
      ['<kbd>1</kbd>–<kbd>6</kbd>', 'Kişi seç'],
      ['<kbd>Esc</kbd>', 'Seçimi bırak'],
      ['<kbd>Ctrl</kbd> + <kbd>Z</kbd>', 'Geri al'],
      ['🔍', 'Yerleşimi kontrol et'],
    ],
    drawCover,
    mount,
  });
})();

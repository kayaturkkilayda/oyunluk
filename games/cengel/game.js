/*
 * İngilizce Çengel Bulmaca — cevapları İngilizce kelimeler olan çengel bulmacalar.
 * İpuçları Türkçe, İngilizce ya da ikisi birden gösterilir (oyuncu seçer).
 * Bölüm verisi: games/cengel/levels.js, ızgara yerleşimleri: games/cengel/layouts.js (tools/cengel-build.js üretir).
 * Denetim: node tools/check-cengel.js
 */
(function () {
  'use strict';

  const { DIFFS, LEVELS } = window.CengelData;
  const LAY = window.CengelLayouts || {};
  const TUT = LEVELS.find(L => L.tut);
  const KEYS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
  const LANGS = [
    { id: 'both', name: 'TR + EN', long: 'Türkçe ve İngilizce' },
    { id: 'tr', name: 'TR', long: 'Yalnız Türkçe' },
    { id: 'en', name: 'EN', long: 'Yalnız İngilizce' },
  ];

  // ---------------------------------------------------------------- bulmaca kurulumu
  const cache = {};
  function build(L) {
    if (cache[L.id]) return cache[L.id];
    const at = LAY[L.id].at;
    let R = 0, C = 0;
    L.words.forEach(([a], k) => { const [r, c, d] = at[k]; R = Math.max(R, d === 'd' ? r + a.length : r + 1); C = Math.max(C, d === 'a' ? c + a.length : c + 1); });
    const sol = new Array(R * C).fill(null);
    const words = L.words.map(([ans, tr, en], k) => {
      const [r, c, d] = at[k], cells = [];
      for (let i = 0; i < ans.length; i++) { const idx = (d === 'd' ? r + i : r) * C + (d === 'a' ? c + i : c); cells.push(idx); sol[idx] = ans[i]; }
      return { k, ans, tr, en, r, c, d, cells, num: 0 };
    });
    // numaralandırma: soldan sağa, yukarıdan aşağı
    const nums = new Array(R * C).fill(0);
    let n = 0;
    for (let i = 0; i < R * C; i++) {
      const starts = words.filter(w => w.r * C + w.c === i);
      if (starts.length) { n++; nums[i] = n; starts.forEach(w => { w.num = n; }); }
    }
    words.sort((a, b) => (a.d === b.d ? a.num - b.num : a.d === 'a' ? -1 : 1));
    const byCell = [...Array(R * C)].map(() => ({}));
    words.forEach(w => w.cells.forEach(i => { byCell[i][w.d] = w; }));
    return (cache[L.id] = { R, C, sol, words, nums, byCell });
  }

  // ---------------------------------------------------------------- kapak
  function drawCover(canvas) {
    const c = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
    const bg = c.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#3b4cc0'); bg.addColorStop(1, '#1b1f5e');
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    // küçük bir çengel
    const grid = ['..C....', 'WINTER.', '..T..E.', '.HAPPY.', '.....D.'];
    const cs = 30, x0 = W / 2 - (7 * cs) / 2 + 20, y0 = H / 2 - (5 * cs) / 2;
    c.save(); c.translate(W / 2, H / 2); c.rotate(-0.05); c.translate(-W / 2, -H / 2);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    grid.forEach((row, r) => [...row].forEach((ch, k) => {
      if (ch === '.') return;
      const x = x0 + k * cs, y = y0 + r * cs;
      c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x + 3, y + 4, cs, cs);
      c.fillStyle = r === 1 ? '#ffe27a' : '#fffaf0'; c.fillRect(x, y, cs, cs);
      c.strokeStyle = '#1b1f5e'; c.lineWidth = 2; c.strokeRect(x, y, cs, cs);
      c.fillStyle = '#1b1f5e'; c.font = `700 ${cs * 0.58}px Fredoka, sans-serif`; c.fillText(ch, x + cs / 2, y + cs / 2 + 1);
    }));
    c.restore();
    c.font = `700 ${H * 0.1}px Fredoka, sans-serif`; c.textAlign = 'left'; c.fillStyle = '#fff';
    c.fillText('ABC', W * 0.06, H * 0.16);
    c.font = `${H * 0.17}px serif`; c.fillText('🇬🇧', W * 0.8, H * 0.84);
  }

  // ---------------------------------------------------------------- ses
  function makeAudio() {
    let ctx = null;
    function ensure() { if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) ctx = new AC(); } if (ctx && ctx.state === 'suspended') ctx.resume(); return ctx; }
    function tone(f, dur, type = 'sine', vol = 0.12, delay = 0) {
      const a = ensure(); if (!a) return;
      const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
    }
    return {
      type() { tone(520 + Math.random() * 80, 0.05, 'triangle', 0.06); },
      word() { [659, 880, 1175].forEach((f, i) => tone(f, 0.14, 'triangle', 0.1, i * 0.06)); },
      wrong() { tone(196, 0.18, 'square', 0.04); },
      hint() { [880, 1175, 1568].forEach((f, i) => tone(f, 0.16, 'sine', 0.07, i * 0.06)); },
      done() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.3, 'triangle', 0.13, i * 0.11)); },
    };
  }

  const fmt = s => { s = Math.floor(s); const m = Math.floor(s / 60); return m + ':' + String(s % 60).padStart(2, '0'); };
  const starsHTML = n => '<b>★</b>'.repeat(n) + '★'.repeat(3 - n);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const dirName = d => (d === 'a' ? 'Soldan sağa' : 'Yukarıdan aşağı');
  const dirArrow = d => (d === 'a' ? '→' : '↓');

  // Eğitim adımları: koşul (done) sağlanınca sonraki adıma geçilir
  const TUT_STEPS = [
    { text: 'Bu bir çengel bulmaca: <b>cevapların hepsi İngilizce</b>. Her kelimenin ipucu hem Türkçe hem İngilizce yazar. İpucu dilini üstteki <b>TR + EN</b> düğmesiyle değiştirebilirsin.', btn: 'Başlayalım' },
    { word: 'CAR', text: 'Sarı kare seçili kare, mavi kareler de seçili kelime. İpucu: <b>Araba 🚗</b>. Alttaki klavyeden <b>C, A, R</b> harflerine dokun.', done: p => solved(p, 'CAR') },
    { word: 'RAT', text: 'Süper! Kelimeler harf paylaşır: <b>R</b> zaten yerinde. Bu kelime yukarıdan aşağı gidiyor. Kalan harfleri yaz: <b>Sıçan 🐀</b>.', done: p => solved(p, 'RAT') },
    { word: 'TEA', text: 'Bir kareye dokununca o kareden geçen kelime seçilir. Aynı kareye <b>bir daha dokunursan yön değişir</b> (→ ↓). Şimdi <b>Çay 🍵</b> kelimesini bilmiyormuş gibi yap ve <b>💡 Harf aç</b> düğmesine dokun.', done: p => p.reveals > 0 || solved(p, 'TEA') },
    { word: 'TEA', text: 'İşte böyle! Harf açınca o bölümde 2. yıldızı kaybedersin, ama takılınca çok işe yarar. Şimdi kelimeyi bitir: <b>Çay 🍵</b>.', done: p => solved(p, 'TEA') },
    { word: 'CAT', text: 'Son kelime: <b>Kedi 🐱</b>. Yanlış yazdığından şüphelenirsen <b>✔ Kontrol</b> düğmesi yanlış harfleri kırmızı gösterir.', done: p => solved(p, 'CAT') },
  ];
  function solved(p, ans) { const w = p.B.words.find(x => x.ans === ans); return w && w.cells.every(i => p.grid[i] === p.B.sol[i]); }

  // ---------------------------------------------------------------- oyun
  function mount(host, api) {
    const KEY = api.gameStoreKey;
    const save = Object.assign({ v: 1, sound: true, lang: 'both', tab: null, levels: {}, prog: {}, tutSeen: false }, api.store.get(KEY, {}));
    if (!LANGS.some(l => l.id === save.lang)) save.lang = 'both';
    const persist = () => api.store.set(KEY, save);
    const rec = L => save.levels[L.id] || {};
    const inDiff = d => LEVELS.filter(L => L.diff === d && LAY[L.id]);
    const unlocked = L => {
      if (L.tut) return true;
      const d = DIFFS.find(x => x.id === L.diff);
      if (d && d.yb) return true;
      const list = inDiff(L.diff), i = list.indexOf(L);
      return i <= 0 || !!rec(list[i - 1]).cleared;
    };
    const audio = makeAudio();
    const sfx = name => { if (save.sound) try { audio[name](); } catch (e) { /* ses kapalı */ } };

    const root = document.createElement('div');
    root.className = 'cb-root';
    host.appendChild(root);
    const cleanups = [];
    const on = (el, ev, fn, opt) => { el.addEventListener(ev, fn, opt); cleanups.push(() => el.removeEventListener(ev, fn, opt)); };
    let play = null;

    // ---------------- bölüm listesi
    function showMap() {
      stopPlay();
      root.classList.remove('cb-yb');
      const tabs = DIFFS.filter(d => inDiff(d.id).length);
      const d = tabs.find(x => x.id === save.tab) || tabs.find(x => !x.yb) || tabs[0];
      const playable = LEVELS.filter(L => !L.tut && LAY[L.id]);
      const totalStars = playable.reduce((s, L) => s + (rec(L).stars || 0), 0);
      root.innerHTML = `
        <div class="cb-map">
          <div class="cb-map-head">
            <div><h2 class="cb-display">İngilizce Çengel Bulmaca</h2><p>Cevaplar İngilizce, ipuçları Türkçe ve İngilizce. Kesişen harfler sana yardım eder!</p></div>
            <div class="cb-total"><b>★</b> ${totalStars} / ${playable.length * 3}</div>
          </div>
          <button class="cb-tutcard" data-go="${TUT.id}"><span class="cb-tutico">🎓</span><span><b class="cb-display">Nasıl oynanır?</b><small>1 dakikalık adım adım eğitim bölümü${save.tutSeen ? ' · tamamlandı ✓' : ''}</small></span><span class="cb-tutgo">▶</span></button>
          <div class="cb-lang" role="group" aria-label="İpucu dili"><span>İpucu dili:</span>${LANGS.map(l => `<button data-lang="${l.id}" aria-pressed="${save.lang === l.id}" title="${l.long}">${l.name}</button>`).join('')}</div>
          ${[['Konulara göre', tabs.filter(x => !x.group)], ['Seviyeye göre (karışık)', tabs.filter(x => x.group === 'cefr')]].filter(g => g[1].length).map(([label, list]) => `
          <div class="cb-tabs" role="group" aria-label="${label}"><span class="cb-tabs-label">${label}</span>
            ${list.map(x => { const ls = inDiff(x.id), done = ls.filter(L => rec(L).cleared).length; return `<button class="cb-tab${x.yb ? ' yb' : ''}${x.group ? ' cefr' : ''}" data-tab="${x.id}" aria-pressed="${x === d}">${x.name} <small>${done}/${ls.length}</small></button>`; }).join('')}
          </div>`).join('')}
          <p class="cb-diff-info">${d.info}</p>
          <div class="cb-levels">
            ${inDiff(d.id).map((L, i) => {
              const r = rec(L), open = unlocked(L), prog = save.prog[L.id];
              return `<button class="cb-level${d.yb ? ' yb' : ''}${prog && !r.cleared ? ' cur' : ''}" data-go="${L.id}" ${open ? '' : 'disabled'} aria-label="${esc(L.title)}${open ? '' : ', kilitli'}">
                <span class="cb-level-emoji">${open ? L.emoji : '🔒'}</span>
                <span class="cb-level-title cb-display">${d.group ? esc(d.name) + ' · ' + esc(L.title) : (i + 1) + '. ' + esc(L.title)}</span>
                <span class="cb-stars">${starsHTML(r.stars || 0)}</span>
                <span class="cb-level-sub">${L.words.length} kelime${r.bestTime ? ' · ⏱ ' + fmt(r.bestTime) : ''}</span>
              </button>`;
            }).join('')}
          </div>
          <div class="cb-map-foot"><button class="cb-link" data-act="reset">İlerlemeyi sıfırla</button></div>
        </div>`;
      root.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => { save.tab = b.dataset.tab; persist(); showMap(); }));
      root.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => { save.lang = b.dataset.lang; persist(); showMap(); }));
      root.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => startLevel(LEVELS.find(L => L.id === b.dataset.go))));
      root.querySelector('[data-act="reset"]').addEventListener('click', () => modal(
        `<h3 class="cb-display">Sıfırlansın mı?</h3><p>Tüm yıldızlar, süreler ve yarım kalan bulmacalar silinir.</p>
        <div class="cb-actions"><button class="cb-btn alt" data-m="no">Vazgeç</button><button class="cb-btn" data-m="yes">Sıfırla</button></div>`,
        { yes() { save.levels = {}; save.prog = {}; save.tutSeen = false; persist(); showMap(); }, no: closeModal }));
    }

    // ---------------- pencere yardımcıları
    function modal(html, handlers) {
      closeModal();
      const m = document.createElement('div');
      m.className = 'cb-modal';
      m.innerHTML = `<div class="cb-card" role="dialog">${html}</div>`;
      m.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b && handlers[b.dataset.m]) handlers[b.dataset.m](); });
      root.appendChild(m);
      const first = m.querySelector('.cb-btn:not(.alt)') || m.querySelector('.cb-btn');
      if (first) first.focus();
    }
    function closeModal() { root.querySelectorAll('.cb-modal').forEach(m => m.remove()); }

    // ---------------- oyun ekranı
    function startLevel(L, fresh) {
      if (!L || !LAY[L.id] || !unlocked(L)) return;
      stopPlay();
      const B = build(L);
      const d = DIFFS.find(x => x.id === L.diff);
      root.classList.toggle('cb-yb', !!(d && d.yb));
      const pr = !fresh && !L.tut && save.prog[L.id];
      const first = B.words[0];
      play = {
        L, B, d,
        grid: pr && pr.grid && pr.grid.length === B.sol.length ? pr.grid.slice() : B.sol.map(ch => (ch ? '' : null)),
        revealed: new Set(pr ? pr.revealed || [] : []),
        reveals: pr ? pr.reveals || 0 : 0,
        time: pr ? pr.time || 0 : 0,
        wrong: new Set(),
        sel: first.cells[0], dir: first.d,
        paused: false, over: false, last: performance.now(), timer: 0,
        step: L.tut ? 0 : -1, solvedWords: new Set(),
      };
      play.B.words.forEach(w => { if (w.cells.every(i => play.grid[i] === B.sol[i])) play.solvedWords.add(w); });
      if (L.tut) { const w = B.words.find(x => x.ans === 'CAR'); play.sel = w.cells[0]; play.dir = w.d; }
      buildPlayDOM();
      render();
      play.timer = setInterval(tick, 250);
    }

    function stopPlay() { if (play) { clearInterval(play.timer); if (play.ro) play.ro.disconnect(); } play = null; }

    function saveProg() {
      const p = play; if (!p || p.over || p.L.tut) return;
      save.prog[p.L.id] = { grid: p.grid, revealed: [...p.revealed], reveals: p.reveals, time: Math.floor(p.time) };
      persist();
    }

    function tick() {
      const p = play; if (!p) return;
      const now = performance.now();
      if (!p.paused && !p.over && !root.querySelector('.cb-modal') && document.visibilityState === 'visible') p.time += (now - p.last) / 1000;
      p.last = now;
      const t = root.querySelector('[data-hud="time"]'); if (t) t.textContent = fmt(p.time);
      if (Math.floor(p.time) % 5 === 0) saveProg();
    }

    function langBtn() { return LANGS.find(l => l.id === save.lang).name; }

    function buildPlayDOM() {
      const p = play, B = p.B;
      let cells = '';
      for (let i = 0; i < B.R * B.C; i++) {
        if (!B.sol[i]) { cells += '<span class="cb-void"></span>'; continue; }
        cells += `<button class="cb-cell" data-i="${i}">${B.nums[i] ? `<small>${B.nums[i]}</small>` : ''}<b></b></button>`;
      }
      const clueList = d => B.words.filter(w => w.d === d).map(w => `<li><button class="cb-clue" data-w="${w.k}"><span class="cb-clue-n">${w.num}</span><span class="cb-clue-t"></span></button></li>`).join('');
      root.innerHTML = `
        <div class="cb-play">
          <div class="cb-top">
            <button class="cb-iconbtn" data-act="map" aria-label="Bölüm listesi">☰</button>
            <span class="cb-title cb-display">${p.L.tut ? '🎓 ' : esc(p.L.emoji) + ' '}${esc(p.L.title)}</span>
            <div class="cb-stats">
              <span class="cb-stat" title="Doğru kelimeler" data-hud="count"></span>
              <span class="cb-stat cb-hide-xs" title="Süre">⏱ <span data-hud="time">0:00</span></span>
              <button class="cb-pill" data-act="lang" aria-label="İpucu dili" title="İpucu dilini değiştir">${langBtn()}</button>
              <button class="cb-iconbtn cb-hide-xs" data-act="sound" aria-label="Sesi aç/kapat"></button>
            </div>
          </div>
          <div class="cb-main">
            <div class="cb-left">
              <div class="cb-boardwrap"><div class="cb-board" style="--cb-cols:${B.C};--cb-rows:${B.R}" role="grid" aria-label="Çengel bulmaca">${cells}</div></div>
              ${p.L.tut ? '<div class="cb-tut" data-tut></div>' : ''}
              <div class="cb-cluebar">
                <button class="cb-arrow" data-act="prev" aria-label="Önceki ipucu">‹</button>
                <button class="cb-cur" data-act="flip" aria-live="polite"></button>
                <button class="cb-arrow" data-act="next" aria-label="Sonraki ipucu">›</button>
                <div class="cb-toast" role="status" aria-live="polite"></div>
              </div>
              <div class="cb-tools">
                <button class="cb-tool" data-act="flip" title="Yön değiştir (Boşluk)">⇄ Yön</button>
                <button class="cb-tool" data-act="check" title="Yanlış harfleri göster">✔ Kontrol</button>
                <button class="cb-tool" data-act="reveal" title="Seçili kareyi aç">💡 Harf aç</button>
              </div>
              <div class="cb-kbd" aria-label="Klavye">
                ${KEYS.map((row, ri) => `<div class="cb-krow">${[...row].map(ch => `<button class="cb-key" data-k="${ch}">${ch}</button>`).join('')}${ri === 2 ? '<button class="cb-key wide" data-k="BS" aria-label="Sil">⌫</button>' : ''}</div>`).join('')}
              </div>
            </div>
            <div class="cb-side">
              <h3 class="cb-display">→ Soldan sağa</h3><ol class="cb-list">${clueList('a')}</ol>
              <h3 class="cb-display">↓ Yukarıdan aşağı</h3><ol class="cb-list">${clueList('d')}</ol>
            </div>
          </div>
        </div>`;
      root.querySelector('.cb-board').addEventListener('click', e => {
        const c = e.target.closest('.cb-cell'); if (!c || p.paused || p.over) return;
        const i = +c.dataset.i;
        if (i === p.sel) toggleDir();
        else { p.sel = i; if (!B.byCell[i][p.dir]) p.dir = p.dir === 'a' ? 'd' : 'a'; }
        render();
      });
      root.querySelector('.cb-kbd').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; if (b.dataset.k === 'BS') backspace(); else typeLetter(b.dataset.k); });
      root.querySelector('.cb-side').addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (b) selectWord(B.words.find(w => w.k === +b.dataset.w)); });
      root.querySelector('.cb-play').addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) act(b.dataset.act); });
      // ızgara kare boyu: alan, klavye ve ipucu çubuğundan kalan yere sığsın
      const main = root.querySelector('.cb-main'), wrap = root.querySelector('.cb-boardwrap');
      const layout = () => {
        const wide = main.clientWidth >= 760;
        main.classList.toggle('wide', wide);
        const w = wrap.clientWidth - 8, h = wrap.clientHeight - 8;
        if (w <= 0 || h <= 0) return;
        const cell = Math.max(18, Math.floor(Math.min(w / B.C, h / B.R, 48)));
        root.style.setProperty('--cb-cell', cell + 'px');
      };
      p.ro = new ResizeObserver(layout); p.ro.observe(main); p.ro.observe(wrap); layout();
    }

    function curWord() { const p = play; return p.B.byCell[p.sel][p.dir] || p.B.byCell[p.sel].a || p.B.byCell[p.sel].d; }
    function toggleDir() { const p = play, o = p.dir === 'a' ? 'd' : 'a'; if (p.B.byCell[p.sel][o]) p.dir = o; }
    function selectWord(w) {
      const p = play; if (!w || p.over) return;
      p.dir = w.d;
      p.sel = w.cells.find(i => !p.grid[i]) ?? w.cells[0];
      render();
    }
    function stepWord(delta) {
      const p = play, ws = p.B.words, cur = curWord();
      let k = ws.indexOf(cur);
      for (let n = 0; n < ws.length; n++) { k = (k + delta + ws.length) % ws.length; if (!p.solvedWords.has(ws[k]) || n === ws.length - 1) break; }
      selectWord(ws[k]);
    }

    function act(a) {
      const p = play; if (!p) return;
      if (a === 'map') { saveProg(); showMap(); return; }
      if (a === 'sound') { save.sound = !save.sound; persist(); render(); return; }
      if (a === 'lang') { const i = LANGS.findIndex(l => l.id === save.lang); save.lang = LANGS[(i + 1) % LANGS.length].id; persist(); root.querySelector('[data-act="lang"]').textContent = langBtn(); flashToast('İpucu dili: ' + LANGS.find(l => l.id === save.lang).long); render(); return; }
      if (a === 'tutnext') { p.step++; render(); return; }
      if (p.over) return;
      if (a === 'flip') { toggleDir(); render(); }
      else if (a === 'prev') stepWord(-1);
      else if (a === 'next') stepWord(1);
      else if (a === 'check') check();
      else if (a === 'reveal') reveal();
    }

    function typeLetter(ch) {
      const p = play; if (!p || p.over || p.paused) return;
      const w = curWord(); if (!w) return;
      const i = p.sel;
      if (!p.revealed.has(i) && !lockedCell(i)) { p.grid[i] = ch; p.wrong.delete(i); }
      sfx('type');
      // sonraki boş kareye ilerle (dolu kareleri atla, kelime sonunda dur)
      const pos = w.cells.indexOf(i);
      let nxt = w.cells.slice(pos + 1).find(j => !p.grid[j]);
      if (nxt == null) nxt = w.cells[Math.min(pos + 1, w.cells.length - 1)];
      p.sel = nxt;
      afterChange([i]);
    }
    function backspace() {
      const p = play; if (!p || p.over || p.paused) return;
      const w = curWord(); if (!w) return;
      const i = p.sel, pos = w.cells.indexOf(i);
      if (p.grid[i] && !p.revealed.has(i) && !lockedCell(i)) { p.grid[i] = ''; p.wrong.delete(i); }
      else if (pos > 0) { const j = w.cells[pos - 1]; p.sel = j; if (!p.revealed.has(j) && !lockedCell(j)) { p.grid[j] = ''; p.wrong.delete(j); } }
      render(); saveProg();
    }
    // doğru çözülmüş kelimelerin harfleri kilitlenir
    function lockedCell(i) { const p = play, bc = p.B.byCell[i]; return (bc.a && p.solvedWords.has(bc.a)) || (bc.d && p.solvedWords.has(bc.d)); }

    function afterChange(changed) {
      const p = play, B = p.B;
      const newly = [];
      for (const w of B.words) {
        if (p.solvedWords.has(w) || !w.cells.some(i => changed.includes(i))) continue;
        if (w.cells.every(i => p.grid[i] === B.sol[i])) { p.solvedWords.add(w); newly.push(w); }
        else if (w.cells.every(i => p.grid[i])) shake(w);
      }
      render();
      newly.forEach(w => celebrate(w));
      if (newly.length) {
        sfx('word');
        flashToast('✓ ' + newly.map(w => w.ans).join(', '));
        // seçili kelime bittiyse sıradaki çözülmemiş kelimeye geç
        if (newly.includes(curWord()) && p.solvedWords.size < B.words.length) stepWord(1);
      }
      checkWin();
      saveProg();
    }

    function shake(w) {
      sfx('wrong');
      w.cells.forEach(i => { const c = root.querySelector(`.cb-cell[data-i="${i}"]`); if (c) { c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); } });
    }
    function celebrate(w) {
      w.cells.forEach((i, k) => { const c = root.querySelector(`.cb-cell[data-i="${i}"]`); if (c) { c.style.animationDelay = k * 45 + 'ms'; c.classList.remove('wave'); void c.offsetWidth; c.classList.add('wave'); } });
    }

    function check() {
      const p = play, B = p.B;
      let bad = 0, filled = 0;
      B.sol.forEach((ch, i) => { if (!ch || !p.grid[i]) return; filled++; if (p.grid[i] !== ch) { p.wrong.add(i); bad++; } });
      render();
      if (!filled) flashToast('Önce birkaç harf yaz');
      else if (bad) { sfx('wrong'); flashToast(bad + ' yanlış harf kırmızı gösterildi'); }
      else flashToast('Şu ana kadar yazdıkların doğru 👍');
    }

    function reveal() {
      const p = play, B = p.B, w = curWord();
      let i = p.sel;
      if (p.grid[i] === B.sol[i]) i = w.cells.find(j => p.grid[j] !== B.sol[j]);
      if (i == null) { flashToast('Bu kelime zaten doğru'); return; }
      p.grid[i] = B.sol[i]; p.revealed.add(i); p.wrong.delete(i); p.reveals++;
      sfx('hint');
      p.sel = i;
      const pos = w.cells.indexOf(i), nxt = w.cells.slice(pos + 1).find(j => !p.grid[j]);
      if (nxt != null) p.sel = nxt;
      afterChange([i]);
    }

    function checkWin() {
      const p = play, B = p.B;
      if (p.over || !B.sol.every((ch, i) => !ch || p.grid[i] === ch)) return;
      p.over = true;
      delete save.prog[p.L.id];
      if (p.L.tut) save.tutSeen = true;
      persist();
      sfx('done');
      root.querySelectorAll('.cb-cell').forEach(c => { const i = +c.dataset.i; c.style.animationDelay = ((Math.floor(i / B.C) + i % B.C) * 40) + 'ms'; c.classList.remove('wave'); void c.offsetWidth; c.classList.add('wave'); });
      setTimeout(showWin, 1000);
    }

    function showWin() {
      const p = play; if (!p) return;
      if (p.L.tut) {
        modal(`<h3 class="cb-display">Eğitim tamam! 🎓</h3><p>Artık hazırsın. Kolay bölümlerden başlayabilir ya da 🎄 yılbaşı bulmacalarını deneyebilirsin.</p>
          <div class="cb-actions"><button class="cb-btn alt" data-m="map">Bölümler</button><button class="cb-btn" data-m="go">İlk bulmaca ▶</button></div>`,
        { map: showMap, go() { save.tab = 'kolay'; persist(); startLevel(inDiff('kolay')[0], true); } });
        return;
      }
      const t = Math.floor(p.time), L = p.L;
      const goals = [
        { ok: true, text: 'Bulmacayı çöz' },
        { ok: p.reveals === 0, text: 'Hiç harf açma' },
        { ok: t <= L.target, text: `${Math.round(L.target / 60)} dakikanın altında bitir` },
      ];
      const stars = goals.filter(g => g.ok).length;
      const r = rec(L);
      save.levels[L.id] = { cleared: true, stars: Math.max(stars, r.stars || 0), bestTime: r.bestTime ? Math.min(r.bestTime, t) : t };
      persist();
      const list = inDiff(L.diff), next = list[list.indexOf(L) + 1];
      const vocab = p.B.words.slice().sort((a, b) => a.ans.localeCompare(b.ans)).map(w => `<li><b>${w.ans.toLowerCase()}</b> ${esc(w.tr)}</li>`).join('');
      modal(`<h3 class="cb-display">Bulmaca çözüldü!</h3>
        <div class="cb-bigstars" aria-label="${stars} yıldız">${starsHTML(stars)}</div>
        <ul class="cb-goals">${goals.map(g => `<li class="${g.ok ? 'ok' : ''}">${g.ok ? '✔' : '○'} ${g.text}</li>`).join('')}</ul>
        <div class="cb-results"><div>Süre<b>${fmt(t)}</b></div><div>Açılan harf<b>${p.reveals}</b></div></div>
        <details class="cb-vocab"><summary>Bu bulmacadaki kelimeler (${p.B.words.length})</summary><ul>${vocab}</ul></details>
        <div class="cb-actions">
          <button class="cb-btn alt" data-m="map">Bölümler</button>
          <button class="cb-btn alt" data-m="again">Tekrar</button>
          ${next ? '<button class="cb-btn" data-m="next">Sonraki ▶</button>' : ''}
        </div>`,
      { map: showMap, again() { startLevel(L, true); }, next() { startLevel(next, true); } });
    }

    let toastT = 0;
    function flashToast(msg) {
      const t = root.querySelector('.cb-toast'); if (!t) return;
      t.textContent = msg; t.classList.add('show');
      clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 1600);
    }

    function clueHTML(w) {
      const tr = `<span class="cb-tr">${esc(w.tr)}</span>`, en = `<span class="cb-en">${esc(w.en)}</span>`;
      return save.lang === 'tr' ? tr : save.lang === 'en' ? en : tr + en;
    }

    // ---------------- çizim
    function render() {
      const p = play; if (!p) return;
      const B = p.B, w = curWord();
      if (w && !w.cells.includes(p.sel)) p.sel = w.cells[0];
      if (w) p.dir = w.d;
      const inWord = new Set(w ? w.cells : []);
      const solvedCells = new Set(); p.solvedWords.forEach(x => x.cells.forEach(i => solvedCells.add(i)));
      root.querySelectorAll('.cb-cell').forEach(c => {
        const i = +c.dataset.i;
        c.classList.toggle('sel', i === p.sel);
        c.classList.toggle('word', inWord.has(i) && i !== p.sel);
        c.classList.toggle('ok', solvedCells.has(i));
        c.classList.toggle('bad', p.wrong.has(i));
        c.classList.toggle('rev', p.revealed.has(i));
        c.querySelector('b').textContent = p.grid[i] || '';
        c.setAttribute('aria-label', `${B.nums[i] ? B.nums[i] + ', ' : ''}${p.grid[i] || 'boş'}`);
      });
      const cur = root.querySelector('.cb-cur');
      if (w) cur.innerHTML = `<span class="cb-cur-n">${w.num} ${dirArrow(w.d)}</span><span class="cb-cur-t">${clueHTML(w)}<em>${dirName(w.d)} · ${w.ans.length} harf</em></span>`;
      root.querySelectorAll('.cb-clue').forEach(b => {
        const x = B.words.find(v => v.k === +b.dataset.w);
        b.querySelector('.cb-clue-t').innerHTML = clueHTML(x) + ` <em>(${x.ans.length})</em>`;
        b.classList.toggle('cur', x === w);
        b.classList.toggle('done', p.solvedWords.has(x));
      });
      const curLi = root.querySelector('.cb-clue.cur');
      if (curLi && root.querySelector('.cb-main.wide')) curLi.scrollIntoView({ block: 'nearest' });
      root.querySelector('[data-hud="count"]').textContent = `✓ ${p.solvedWords.size}/${B.words.length}`;
      const snd = root.querySelector('[data-act="sound"]'); if (snd) snd.textContent = save.sound ? '🔊' : '🔇';
      const t = root.querySelector('[data-hud="time"]'); if (t) t.textContent = fmt(p.time);
      if (p.L.tut) renderTut();
    }

    function renderTut() {
      const p = play, box = root.querySelector('[data-tut]'); if (!box) return;
      while (p.step > 0 && p.step < TUT_STEPS.length && TUT_STEPS[p.step].done && TUT_STEPS[p.step].done(p)) p.step++;
      const st = TUT_STEPS[p.step];
      root.querySelectorAll('.cb-tool, .cb-key').forEach(b => b.classList.remove('tut-target'));
      if (!st) { box.hidden = true; return; }
      box.hidden = false;
      box.innerHTML = `<span class="cb-tut-step">${p.step + 1}/${TUT_STEPS.length}</span><p>${st.text}</p>${st.btn ? `<button class="cb-btn" data-act="tutnext">${st.btn} ▶</button>` : ''}`;
      if (st.word) {
        const w = p.B.words.find(x => x.ans === st.word), cw = curWord();
        if (cw !== w && !p.solvedWords.has(w)) { p.dir = w.d; p.sel = w.cells.find(i => !p.grid[i]) ?? w.cells[0]; setTimeout(render, 0); return; }
        if (p.step === 3) root.querySelector('[data-act="reveal"].cb-tool').classList.add('tut-target');
        else { const i = w.cells.find(j => p.grid[j] !== p.B.sol[j]); if (i != null && p.sel === i) { const k = root.querySelector(`.cb-key[data-k="${p.B.sol[i]}"]`); if (k) k.classList.add('tut-target'); } }
      }
    }

    // ---------------- fiziksel klavye
    on(document, 'keydown', e => {
      const p = play;
      if (!p || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || e.target.isContentEditable) return;
      if (root.querySelector('.cb-modal')) return;
      let k = e.key;
      if (k === 'ı' || k === 'i' || k === 'İ') k = 'I';
      let handled = true;
      if (/^[a-zA-Z]$/.test(k)) typeLetter(k.toUpperCase());
      else if (/^[çğöşüÇĞÖŞÜ]$/.test(k)) flashToast('Yalnız İngilizce harfler (A–Z)');
      else if (k === 'Backspace' || k === 'Delete') backspace();
      else if (k === ' ') { act('flip'); }
      else if (k === 'Enter' || k === 'Tab') stepWord(e.shiftKey ? -1 : 1);
      else if (k.startsWith('Arrow')) {
        const dr = k === 'ArrowUp' ? -1 : k === 'ArrowDown' ? 1 : 0, dc = k === 'ArrowLeft' ? -1 : k === 'ArrowRight' ? 1 : 0;
        const want = dr ? 'd' : 'a';
        if (p.dir !== want && p.B.byCell[p.sel][want]) p.dir = want;
        else {
          let r = Math.floor(p.sel / p.B.C) + dr, c = p.sel % p.B.C + dc;
          while (r >= 0 && c >= 0 && r < p.B.R && c < p.B.C && !p.B.sol[r * p.B.C + c]) { r += dr; c += dc; }
          if (r >= 0 && c >= 0 && r < p.B.R && c < p.B.C) { p.sel = r * p.B.C + c; if (!p.B.byCell[p.sel][p.dir]) p.dir = p.dir === 'a' ? 'd' : 'a'; }
        }
        render();
      }
      else handled = false;
      if (handled) e.preventDefault();
    });
    on(document, 'visibilitychange', () => { if (document.visibilityState === 'hidden') saveProg(); });

    showMap();
    return { destroy() { saveProg(); stopPlay(); cleanups.forEach(f => f()); root.remove(); } };
  }

  // ---------------------------------------------------------------- kayıt
  const COUNT = LEVELS.filter(L => !L.tut).length;
  const WORDS = new Set(LEVELS.flatMap(L => L.words.map(w => w[0]))).size;
  Portal.register({
    slug: 'ingilizce-cengel',
    title: 'İngilizce Çengel Bulmaca',
    category: 'bulmaca',
    isNew: true,
    short: `${COUNT} bulmaca, ${WORDS}+ kelime`,
    tags: ['çengel bulmaca', 'crossword', 'ingilizce', 'a1', 'a2', 'b1', 'b2', 'english', 'kelime', 'dil öğren', 'bulmaca', 'mobil'],
    heroFacts: [`${COUNT} bulmaca`, `${WORDS}+ İngilizce kelime`, 'A1–B2 seviyelerinde karışık bölümler', 'Türkçe ve İngilizce ipuçları', 'Nasıl oynanır? eğitimi', 'Mobilde ekran klavyesi'],
    description: `Cevapları İngilizce kelimeler olan çengel bulmacalar. Her kelimenin ipucu Türkçe ve İngilizce yazılır; istersen yalnız Türkçe ya da yalnız İngilizce ipucuyla oynayıp kendini zorlayabilirsin. Hayvanlar, renkler, okul, meslekler, uzay ve daha birçok konuda ${COUNT} bulmaca ve ${WORDS}'den fazla kelime var: Konulara göre Kolay, Orta ve Zor bölümler, seviyene göre A1, A2, B1 ve B2 karışık kelime bölümleri ve 🎄 yılbaşı bulmacaları seni bekliyor. Kesişen kelimeler harf paylaşır, böylece bilmediğin kelimeyi bile çözebilirsin. Her bulmacanın sonunda kelime listesini görüp tekrar edebilirsin.`,
    howTo: [
      'İlk kez oynuyorsan "Nasıl oynanır?" eğitim bölümüyle başla.',
      'Bir kareye dokun: o kareden geçen kelime mavi olur ve ipucu klavyenin üstünde görünür.',
      'Aynı kareye tekrar dokunursan ya da ⇄ Yön düğmesine basarsan kelimenin yönü değişir.',
      'Harfleri ekrandaki klavyeyle ya da bilgisayar klavyesiyle yaz. Cevaplar İngilizce, yalnız A–Z harfleri kullanılır.',
      'Doğru kelime yeşile döner. Yanlış harflerden şüphelenirsen ✔ Kontrol düğmesine bas.',
      'Takılırsan 💡 Harf aç ile seçili kareyi açabilirsin.',
      'Çözmek 1 yıldız, hiç harf açmamak 1 yıldız, süre hedefinin altında bitirmek 1 yıldız daha kazandırır. Bir bulmacayı çözmek o zorluktaki sıradakini açar.',
    ],
    controls: [
      ['Dokunma / tıklama', 'Kare seç, aynı kareye tekrar dokun: yön değiştir'],
      ['<kbd>A</kbd>–<kbd>Z</kbd>', 'Harf yaz'],
      ['<kbd>Sil</kbd>', 'Harfi sil'],
      ['<kbd>←</kbd> <kbd>↑</kbd> <kbd>→</kbd> <kbd>↓</kbd>', 'Kareler arasında gez'],
      ['<kbd>Boşluk</kbd>', 'Yön değiştir'],
      ['<kbd>Enter</kbd> / <kbd>Tab</kbd>', 'Sonraki ipucu'],
    ],
    drawCover,
    mount,
  });
  window.__cengel = { LEVELS, build };
})();

/*
 * Dedektif Defteri — mantık tablosuyla cinayet çözme oyunu (5 vaka).
 * Vakalar cases.js içinde (window.DedektifData). Her vakanın tek bir çözümü vardır.
 * Oyuncu ipuçlarını okuyup tabloya ✗ / ✓ koyar, sonunda katili, silahı ve yeri (5. vakada sebebi de) seçip suçlar.
 */
(function () {
  'use strict';
  const D = window.DedektifData;
  if (!D) return;
  const CASES = D.CASES;

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = s => { s = Math.floor(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const starsHTML = n => '<b>★</b>'.repeat(n) + '★'.repeat(3 - n);
  const CAT_ICON = { s: '🕵️', w: '🔪', l: '📍', m: '💭' };

  // tablo düzeni: sütunlar = kategoriler[1..], satırlar = şüpheliler, sonra kalan kategoriler tersten
  function layout(C) {
    const k = C.cats.length;
    const cols = C.cats.slice(1);
    const rows = [C.cats[0], ...C.cats.slice(2).reverse()];
    const blocks = rows.map((r, ri) => cols.slice(0, k - 1 - ri));
    return { cols, rows, blocks };
  }
  // gerçek eşleşme: iki öğe aynı şüpheliye mi ait?
  function truth(C, a, b) { const X = D.helper(C, C.sol); return X.g(a, 's') === X.g(b, 's'); }
  const itemById = (C, id) => { for (const k of C.cats) for (const i of k.items) if (i.id === id) return Object.assign({ cat: k.id }, i); return null; };

  // ---------------------------------------------------------------- kapak
  function drawCover(canvas) {
    const c = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
    const bg = c.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#3a2a4a'); bg.addColorStop(1, '#16121f');
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    // defter
    c.save(); c.translate(W * 0.53, H * 0.52); c.rotate(-0.07);
    const w = W * 0.62, h = H * 0.78;
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-w / 2 + 8, -h / 2 + 10, w, h);
    c.fillStyle = '#fbf6e9'; c.fillRect(-w / 2, -h / 2, w, h);
    c.fillStyle = '#7a2e3b'; c.fillRect(-w / 2, -h / 2, w * 0.06, h);
    const gx = -w / 2 + w * 0.3, gy = -h / 2 + h * 0.26, cs = Math.min(w, h) * 0.12;
    c.font = `${cs * 0.7}px serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    ['👩‍🦰', '👨‍✈️', '👩‍🏫'].forEach((e, i) => c.fillText(e, gx - cs * 0.7, gy + cs * (i + 0.5)));
    ['✂️', '🏺', '🍋', '🌹', '⛱️', '🏡'].forEach((e, i) => c.fillText(e, gx + cs * (i + 0.5), gy - cs * 0.6));
    const marks = ['✗', '✓', '✗', '✓', '✗', '✗', '✗', '✗', '✓', '✗', '✓', '✗', '✓', '✗', '✗', '✗', '✗', '✓'];
    for (let r = 0; r < 3; r++) for (let q = 0; q < 6; q++) {
      const x = gx + q * cs, y = gy + r * cs;
      c.strokeStyle = q === 3 ? '#3a2a4a' : '#c9bfa8'; c.lineWidth = q === 3 ? 2.5 : 1; c.strokeRect(x, y, cs, cs);
      const m = marks[r * 6 + q];
      c.fillStyle = m === '✓' ? '#2e8b57' : '#b8434f'; c.font = `700 ${cs * 0.62}px Fredoka, sans-serif`; c.fillText(m, x + cs / 2, y + cs / 2 + 1);
    }
    c.restore();
    c.font = `${H * 0.26}px serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('🔎', W * 0.17, H * 0.72);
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
      x() { tone(300, 0.06, 'triangle', 0.06); },
      ok() { tone(720, 0.08, 'triangle', 0.09); },
      miss() { [220, 165].forEach((f, i) => tone(f, 0.2, 'square', 0.05, i * 0.12)); },
      check() { [880, 1175].forEach((f, i) => tone(f, 0.12, 'sine', 0.07, i * 0.06)); },
      done() { [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, i * 0.11)); },
    };
  }

  // ---------------------------------------------------------------- oyun
  function mount(host, api) {
    const KEY = api.gameStoreKey;
    const save = Object.assign({ v: 1, sound: true, auto: true, levels: {}, prog: {} }, api.store.get(KEY, {}));
    const persist = () => api.store.set(KEY, save);
    const rec = C => save.levels[C.id] || {};
    const normal = CASES.filter(C => !C.yb);
    const unlocked = C => C.yb || normal.indexOf(C) === 0 || !!rec(normal[normal.indexOf(C) - 1]).cleared;
    const audio = makeAudio();
    const sfx = n => { if (save.sound) try { audio[n](); } catch (e) { /* ses yok */ } };

    const root = document.createElement('div');
    root.className = 'dd-root';
    host.appendChild(root);
    const cleanups = [];
    const on = (el, ev, fn, opt) => { el.addEventListener(ev, fn, opt); cleanups.push(() => el.removeEventListener(ev, fn, opt)); };
    let play = null;

    // ---------------- vaka listesi
    function showMap() {
      stopPlay();
      root.classList.remove('dd-yb');
      const total = CASES.reduce((s, C) => s + (rec(C).stars || 0), 0);
      const ordered = [...CASES].sort((a, b) => (b.yb ? 1 : 0) - (a.yb ? 1 : 0));
      let html = '', lastYb = null;
      ordered.forEach(C => {
        if (lastYb !== !!C.yb) { html += `${lastYb === null ? '' : '</div>'}<h3 class="dd-group dd-display">${C.yb ? '🎄 Yılbaşı vakası <small>Baştan açık, ama en zoru!</small>' : 'Vakalar'}</h3><div class="dd-cases">`; lastYb = !!C.yb; }
        const r = rec(C), open = unlocked(C), n = normal.indexOf(C) + 1, started = save.prog[C.id] && !r.cleared;
        html += `<button class="dd-case${C.yb ? ' yb' : ''}" data-go="${C.id}" ${open ? '' : 'disabled'}>
          <span class="dd-case-num dd-display">${open ? (C.yb ? '🎄' : n) : '🔒'}</span>
          <span class="dd-case-body"><b class="dd-display">${esc(C.title)}</b><small>${esc(C.diff)} · ${C.cats[0].items.length} şüpheli${C.cats.length > 3 ? ' · sebep de var' : ''}</small></span>
          <span class="dd-case-side"><span class="dd-stars">${starsHTML(r.stars || 0)}</span><small>${r.bestTime ? '⏱ ' + fmt(r.bestTime) : started ? 'Devam' : open ? 'Yeni' : ''}</small></span>
        </button>`;
      });
      html += '</div>';
      root.innerHTML = `
        <div class="dd-map">
          <div class="dd-map-head">
            <div><h2 class="dd-display">Dedektif Defteri</h2><p>İpuçlarını oku, tabloya ✗ ve ✓ koy, katili; silahı ve yeriyle birlikte bul.</p></div>
            <div class="dd-total"><b>★</b> ${total} / ${CASES.length * 3}</div>
          </div>
          ${html}
          <div class="dd-map-foot"><button class="dd-link" data-act="reset">İlerlemeyi sıfırla</button></div>
        </div>`;
      root.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => startCase(CASES.find(C => C.id === b.dataset.go))));
      root.querySelector('[data-act="reset"]').addEventListener('click', () => modal(`<h3 class="dd-display">Sıfırlansın mı?</h3><p>Tüm yıldızlar, süreler ve defterdeki notlar silinir.</p>
        <div class="dd-actions"><button class="dd-btn alt" data-m="no">Vazgeç</button><button class="dd-btn" data-m="yes">Sıfırla</button></div>`,
        { yes() { save.levels = {}; save.prog = {}; persist(); showMap(); }, no: closeModal }));
    }

    function modal(html, handlers) {
      closeModal();
      const m = document.createElement('div');
      m.className = 'dd-modal';
      m.innerHTML = `<div class="dd-card" role="dialog">${html}</div>`;
      m.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b && handlers[b.dataset.m]) handlers[b.dataset.m](b); });
      root.appendChild(m);
      const f = m.querySelector('.dd-btn:not(.alt)') || m.querySelector('.dd-btn'); if (f) f.focus();
      return m;
    }
    function closeModal() { root.querySelectorAll('.dd-modal').forEach(m => m.remove()); }
    function toast(msg, bad) {
      const t = document.createElement('div'); t.className = 'dd-toast' + (bad ? ' bad' : ''); t.textContent = msg;
      root.appendChild(t); setTimeout(() => t.remove(), 2200);
    }

    // ---------------- oyun ekranı
    function startCase(C) {
      if (!C || !unlocked(C)) return;
      stopPlay();
      root.classList.toggle('dd-yb', !!C.yb);
      const p0 = save.prog[C.id] || {};
      play = {
        C, lay: layout(C),
        marks: Object.assign({}, p0.marks || {}), struck: p0.struck || [],
        wrong: p0.wrong || 0, checks: p0.checks || 0, time: p0.time || 0,
        pick: {}, undo: [], last: performance.now(), timer: 0, over: false,
      };
      buildPlay();
      play.timer = setInterval(tick, 500);
    }
    function stopPlay() { if (play) { clearInterval(play.timer); saveProg(); } play = null; }
    function saveProg() {
      if (!play || play.over) return;
      const p = play; save.prog[p.C.id] = { marks: p.marks, struck: p.struck, wrong: p.wrong, checks: p.checks, time: Math.floor(p.time) }; persist();
    }
    function tick() {
      const p = play; if (!p) return;
      const now = performance.now();
      if (document.visibilityState === 'visible' && !root.querySelector('.dd-modal')) p.time += (now - p.last) / 1000;
      p.last = now;
      const t = root.querySelector('[data-stat="time"]'); if (t) t.textContent = fmt(p.time);
      if (Math.floor(p.time) % 10 === 0) saveProg();
    }

    function buildPlay() {
      const { C, lay } = play;
      const itemCard = (it, k) => `<div class="dd-item"><span class="dd-emo">${it.emoji}</span><span><b>${esc(it.name)}</b><small>${esc(it.info || '')}</small></span></div>`;
      root.innerHTML = `
        <div class="dd-play">
          <div class="dd-top">
            <button class="dd-iconbtn" data-act="back" aria-label="Vakalara dön">←</button>
            <span class="dd-title dd-display">${C.yb ? '🎄 ' : ''}${esc(C.title)}</span>
            <div class="dd-stats">
              <span class="dd-stat">⏱ <span data-stat="time">${fmt(play.time)}</span></span>
              <button class="dd-iconbtn" data-act="undo" aria-label="Geri al" title="Geri al">↶</button>
              <button class="dd-iconbtn" data-act="check" aria-label="Defteri kontrol et" title="Defteri kontrol et">🔍</button>
              <button class="dd-iconbtn" data-act="sound" aria-label="Ses">${save.sound ? '🔊' : '🔇'}</button>
            </div>
          </div>
          <div class="dd-body">
            <div class="dd-col dd-left">
              <section class="dd-paper dd-story">
                <h3 class="dd-display">Vaka dosyası</h3>
                <p>${esc(C.story)}</p>
              </section>
              <section class="dd-paper">
                <h3 class="dd-display">İpuçları <small>dokununca üstü çizilir</small></h3>
                <ol class="dd-clues">${C.clues.map((cl, i) => `<li data-clue="${i}" class="${play.struck.includes(i) ? 'done' : ''}">${esc(cl.t)}</li>`).join('')}</ol>
                <p class="dd-crime">🩸 ${esc(C.crime.t)}</p>
              </section>
              <section class="dd-paper dd-cast">
                ${C.cats.map(k => `<div class="dd-catblock"><h4>${CAT_ICON[k.id] || ''} ${esc(k.name)}</h4><div class="dd-items">${k.items.map(it => itemCard(it, k)).join('')}</div></div>`).join('')}
              </section>
            </div>
            <div class="dd-col dd-right">
              <section class="dd-paper dd-gridwrap">
                <div class="dd-gridhead"><h3 class="dd-display">Defter</h3>
                  <label class="dd-toggle"><input type="checkbox" data-act="auto" ${save.auto ? 'checked' : ''}> ✓ koyunca satırı ✗ ile doldur</label></div>
                <div class="dd-gridscroll">${gridHTML()}</div>
                <p class="dd-hint">Bir kareye bir kez dokun: ✗ (olamaz). İki kez: ✓ (kesin). Üçüncüde silinir.</p>
              </section>
              <section class="dd-paper dd-accuse">
                <h3 class="dd-display">Suçlama</h3>
                ${C.cats.map(k => `<div class="dd-pickrow"><span class="dd-picklab">${esc(k.id === 's' ? 'Katil' : k.name)}</span><div class="dd-picks" data-pk="${k.id}">${k.items.map(it => `<button class="dd-pick" data-pick="${k.id}:${it.id}" title="${esc(it.name)}" aria-pressed="false"><span>${it.emoji}</span><small>${esc(it.name)}</small></button>`).join('')}</div></div>`).join('')}
                <button class="dd-btn dd-accbtn" data-act="accuse" disabled>⚖️ Suçla!</button>
                <p class="dd-wrong">${play.wrong ? `Yanlış suçlama: ${play.wrong}` : ''}</p>
              </section>
            </div>
          </div>
        </div>`;
      renderMarks();
      root.querySelector('[data-act="back"]').addEventListener('click', showMap);
      root.querySelector('[data-act="undo"]').addEventListener('click', undo);
      root.querySelector('[data-act="check"]').addEventListener('click', confirmCheck);
      root.querySelector('[data-act="sound"]').addEventListener('click', e => { save.sound = !save.sound; persist(); e.currentTarget.textContent = save.sound ? '🔊' : '🔇'; });
      root.querySelector('[data-act="auto"]').addEventListener('change', e => { save.auto = e.target.checked; persist(); });
      root.querySelector('[data-act="accuse"]').addEventListener('click', accuse);
      root.querySelectorAll('[data-clue]').forEach(li => li.addEventListener('click', () => {
        const i = +li.dataset.clue, s = play.struck;
        if (s.includes(i)) s.splice(s.indexOf(i), 1); else s.push(i);
        li.classList.toggle('done'); saveProg();
      }));
      root.querySelectorAll('[data-pick]').forEach(b => b.addEventListener('click', () => {
        const [k, id] = b.dataset.pick.split(':');
        play.pick[k] = play.pick[k] === id ? undefined : id;
        root.querySelectorAll(`[data-pk="${k}"] .dd-pick`).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.pick === k + ':' + play.pick[k])));
        root.querySelector('[data-act="accuse"]').disabled = !C.cats.every(c => play.pick[c.id]);
      }));
      root.querySelector('.dd-grid').addEventListener('click', e => {
        const td = e.target.closest('[data-a]'); if (!td) return;
        cycle(td.dataset.a, td.dataset.b);
      });
    }

    function gridHTML() {
      const { lay } = play;
      let h = '<table class="dd-grid"><thead><tr><th class="dd-corner"></th>';
      lay.cols.forEach((k, ci) => k.items.forEach((it, ii) => { h += `<th class="dd-ch${ii === 0 && ci ? ' sep' : ''}" title="${esc(it.name)}"><span>${it.emoji}</span></th>`; }));
      h += '</tr></thead><tbody>';
      lay.rows.forEach((rk, ri) => rk.items.forEach((rit, rii) => {
        h += `<tr class="${rii === 0 && ri ? 'sep' : ''}"><th class="dd-rh" title="${esc(rit.name)}"><span>${rit.emoji}</span><small>${esc(rit.name)}</small></th>`;
        lay.cols.forEach((ck, ci) => ck.items.forEach((cit, cii) => {
          const inBlock = lay.blocks[ri].includes(ck);
          const cls = (cii === 0 && ci ? 'sep ' : '');
          h += inBlock ? `<td class="${cls}dd-cell" data-a="${rit.id}" data-b="${cit.id}" role="button" aria-label="${esc(rit.name)} – ${esc(cit.name)}"></td>` : `<td class="${cls}dd-void"></td>`;
        }));
        h += '</tr>';
      }));
      return h + '</tbody></table>';
    }
    const key = (a, b) => a + '|' + b;
    function renderMarks(flash) {
      root.querySelectorAll('.dd-cell').forEach(td => {
        const v = play.marks[key(td.dataset.a, td.dataset.b)] || 0;
        td.textContent = v === 1 ? '✗' : v === 2 ? '✓' : '';
        td.className = td.className.replace(/\b(x|ok|bad)\b/g, '').trim() + (v === 1 ? ' x' : v === 2 ? ' ok' : '');
        if (flash && flash.has(key(td.dataset.a, td.dataset.b))) td.classList.add('bad');
      });
    }
    // aynı bloktaki satır ve sütun hücreleri
    function blockPeers(a, b) {
      const C = play.C, ia = itemById(C, a), ib = itemById(C, b);
      const ka = C.cats.find(k => k.id === ia.cat), kb = C.cats.find(k => k.id === ib.cat);
      const out = [];
      kb.items.forEach(it => { if (it.id !== b) out.push([a, it.id]); });
      ka.items.forEach(it => { if (it.id !== a) out.push([it.id, b]); });
      return out;
    }
    function cycle(a, b) {
      const p = play; if (!p || p.over) return;
      p.undo.push(Object.assign({}, p.marks)); if (p.undo.length > 200) p.undo.shift();
      const k = key(a, b), v = ((p.marks[k] || 0) + 1) % 3;
      if (v) p.marks[k] = v; else delete p.marks[k];
      if (v === 2 && save.auto) blockPeers(a, b).forEach(([x, y]) => { if (!p.marks[key(x, y)]) p.marks[key(x, y)] = 1; });
      sfx(v === 2 ? 'ok' : 'x');
      renderMarks(); saveProg();
    }
    function undo() { const p = play; if (!p || !p.undo.length) return; p.marks = p.undo.pop(); renderMarks(); saveProg(); }

    function confirmCheck() {
      modal(`<h3 class="dd-display">Defteri kontrol et?</h3><p>Yanlış koyduğun ✗ ve ✓ işaretleri kısa süre kırmızı yanar. Kontrol kullanırsan bu vakada 3. yıldızı alamazsın.</p>
        <div class="dd-actions"><button class="dd-btn alt" data-m="no">Vazgeç</button><button class="dd-btn" data-m="yes">Kontrol et</button></div>`,
      { no: closeModal, yes() {
        closeModal();
        const p = play, C = p.C, bad = new Set();
        Object.entries(p.marks).forEach(([k, v]) => { const [a, b] = k.split('|'); const t = truth(C, a, b); if ((v === 2 && !t) || (v === 1 && t)) bad.add(k); });
        p.checks++; saveProg(); sfx('check');
        renderMarks(bad);
        toast(bad.size ? `${bad.size} işaret yanlış görünüyor.` : Object.keys(p.marks).length ? 'Şu ana kadar her şey doğru! 👍' : 'Defter henüz boş.', bad.size > 0);
        setTimeout(() => { if (play === p) renderMarks(); }, 2400);
      } });
    }

    function accuse() {
      const p = play, C = p.C; if (!p || p.over) return;
      const X = D.helper(C, C.sol), killer = D.culprit(C);
      const right = p.pick.s === killer && C.cats.slice(1).every(k => p.pick[k.id] === X.g(killer, k.id));
      if (!right) {
        p.wrong++; saveProg(); sfx('miss');
        root.querySelector('.dd-wrong').textContent = `Yanlış suçlama: ${p.wrong}`;
        toast('Bu suçlama tutmadı. Bir şeyler eksik ya da yanlış.', true);
        root.querySelector('.dd-accuse').classList.remove('shake'); void root.querySelector('.dd-accuse').offsetWidth; root.querySelector('.dd-accuse').classList.add('shake');
        return;
      }
      win();
    }

    function win() {
      const p = play, C = p.C; p.over = true; clearInterval(p.timer);
      const X = D.helper(C, C.sol), killer = D.culprit(C);
      const stars = 1 + (p.wrong === 0 ? 1 : 0) + (p.checks === 0 && p.time <= C.target ? 1 : 0);
      const r = rec(C), t = Math.floor(p.time);
      save.levels[C.id] = { cleared: true, stars: Math.max(r.stars || 0, stars), bestTime: r.bestTime ? Math.min(r.bestTime, t) : t };
      delete save.prog[C.id]; persist(); sfx('done');
      const it = id => itemById(C, id);
      const k = it(killer);
      const parts = C.cats.slice(1).map(c => { const x = it(X.g(killer, c.id)); return `<li>${CAT_ICON[c.id]} <b>${esc(c.name)}:</b> ${x.emoji} ${esc(x.name)}</li>`; }).join('');
      const table = `<table class="dd-sol"><tbody>${C.cats[0].items.map(s => `<tr><td>${s.emoji} ${esc(s.name)}</td>${C.cats.slice(1).map(c => `<td>${it(X.g(s.id, c.id)).emoji}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
      const nextC = normal[normal.indexOf(C) + 1];
      modal(`<h3 class="dd-display">Vaka çözüldü!</h3>
        <div class="dd-bigstars">${starsHTML(stars)}</div>
        <p class="dd-reveal"><span class="dd-bigemo">${k.emoji}</span> Katil <b>${esc(k.name)}</b>!</p>
        <ul class="dd-revlist">${parts}</ul>
        ${table}
        <p class="dd-small">⏱ ${fmt(t)} · ${p.wrong ? p.wrong + ' yanlış suçlama' : 'hatasız'}${p.checks ? ' · kontrol kullanıldı' : ''}</p>
        <div class="dd-actions"><button class="dd-btn alt" data-m="map">Vakalar</button>${nextC && !C.yb ? `<button class="dd-btn" data-m="next">Sıradaki vaka →</button>` : ''}</div>`,
      { map: showMap, next() { startCase(nextC); } });
    }

    on(document, 'visibilitychange', () => { if (document.visibilityState === 'hidden') saveProg(); });
    on(document, 'keydown', e => { if (play && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); } });
    showMap();
    return { destroy() { stopPlay(); cleanups.forEach(f => f()); root.remove(); } };
  }

  Portal.register({
    slug: 'dedektif-defteri',
    title: 'Dedektif Defteri',
    category: 'zeka',
    isNew: true,
    short: '5 cinayet vakası, mantık tablosu',
    tags: ['dedektif', 'mantık', 'cinayet', 'gizem', 'bulmaca', 'zeka', 'mantık tablosu', 'yılbaşı'],
    heroFacts: ['5 vaka', 'Mantık tablosu', 'Her vakanın tek çözümü var', 'Yılbaşı vakası'],
    description: 'Bir cinayet işlendi ve şüpheliler belli. Her şüphelinin elinde tek bir silah var ve her biri tek bir yerde. İpuçlarını dikkatle oku, defterdeki mantık tablosuna ✗ ve ✓ koyarak kim, nerede, neyle sorusunu çöz. Bahçe partisinden gece trenine 5 vaka var. Yılbaşı vakasında katilin sebebini de bulman gerekiyor. Her vakanın tek bir doğru cevabı vardır, tahmine gerek yok.',
    howTo: [
      'Bir vaka seç ve vaka dosyasını oku.',
      'İpuçlarını tek tek düşün. Bir eşleşme olamazsa tablodaki kareye bir kez dokun (✗). Kesinse iki kez dokun (✓).',
      'Her şüphelinin her kategoriden tam bir eşi vardır: bir satırda ✓ bulunca o satırın ve sütunun geri kalanı ✗ olur.',
      'Şüphelilerin boyu, gözü gibi bilgileri ve eşyaların özellikleri listede yazar; ipuçları bunlara gönderme yapar.',
      'Kırmızı satırdaki kanıt, cinayetin yerini ya da silahını söyler. Böylece katili bulursun.',
      'Katili, silahı ve yeri seçip “Suçla!” düğmesine bas. Yılbaşı vakasında sebebi de seç.',
      'Çözmek 1 yıldız, yanlış suçlama yapmamak 1 yıldız, kontrol kullanmadan süre hedefinde çözmek 1 yıldız daha kazandırır.',
    ],
    controls: [
      ['Dokunma / tıklama', 'Kareye ✗ / ✓ koy'],
      ['İpucuna dokunma', 'Üstünü çiz'],
      ['<kbd>Ctrl</kbd> + <kbd>Z</kbd>', 'Geri al'],
      ['🔍', 'Defteri kontrol et'],
    ],
    drawCover,
    mount,
  });
})();

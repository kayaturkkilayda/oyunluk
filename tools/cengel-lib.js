/*
 * İngilizce Çengel Bulmaca: yerleşim üretici ve denetleyici ortak kodu (Node).
 * place = [satır, sütun, yön]  yön: 'a' soldan sağa, 'd' yukarıdan aşağı
 */
'use strict';

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// Izgarayı kurar ve her türlü tutarsızlığı listeler.
function analyze(words, layout) {
  const errors = [];
  if (!Array.isArray(layout) || layout.length !== words.length) return { errors: ['yerleşim sayısı kelime sayısıyla uyuşmuyor'] };
  const cells = new Map(); // "r,c" -> harf
  let R = 0, C = 0;
  words.forEach((w, k) => {
    const [ans, tr, en] = w;
    if (!/^[A-Z]{2,}$/.test(ans)) errors.push(`${ans}: cevap yalnız A–Z harflerinden oluşmalı`);
    if (!tr || !String(tr).trim()) errors.push(`${ans}: Türkçe ipucu boş`);
    if (!en || !String(en).trim()) errors.push(`${ans}: İngilizce ipucu boş`);
    if (en && new RegExp('\\b' + ans + '\\b', 'i').test(en)) errors.push(`${ans}: İngilizce ipucu cevabı içeriyor`);
    const [r, c, d] = layout[k];
    if (r < 0 || c < 0 || (d !== 'a' && d !== 'd')) errors.push(`${ans}: geçersiz yer`);
    for (let i = 0; i < ans.length; i++) {
      const rr = d === 'd' ? r + i : r, cc = d === 'a' ? c + i : c, key = rr + ',' + cc;
      if (cells.has(key) && cells.get(key) !== ans[i]) errors.push(`${ans}: (${rr},${cc}) karesinde ${cells.get(key)} ile çakışıyor`);
      cells.set(key, ans[i]);
      R = Math.max(R, rr + 1); C = Math.max(C, cc + 1);
    }
  });
  const grid = [...Array(R)].map((_, r) => [...Array(C)].map((_, c) => cells.get(r + ',' + c) || null));
  // ızgaradaki her 2+ harflik dizi tam olarak bir kelimeye karşılık gelmeli (istenmeyen kelime oluşmasın)
  const starts = new Map(); words.forEach((w, k) => starts.set(layout[k].join(','), w[0]));
  const at = (r, c) => (r >= 0 && c >= 0 && r < R && c < C ? grid[r][c] : null);
  let runs = 0;
  for (const d of ['a', 'd']) {
    const dr = d === 'd' ? 1 : 0, dc = d === 'a' ? 1 : 0;
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      if (!at(r, c) || at(r - dr, c - dc)) continue;
      let s = '', rr = r, cc = c;
      while (at(rr, cc)) { s += at(rr, cc); rr += dr; cc += dc; }
      if (s.length < 2) continue;
      runs++;
      const want = starts.get([r, c, d].join(','));
      if (want !== s) errors.push(`(${r},${c}) ${d === 'a' ? 'yatay' : 'dikey'} "${s}" listede yok${want ? ` (beklenen ${want})` : ''}`);
    }
  }
  if (runs !== words.length) errors.push(`ızgarada ${runs} kelime var, listede ${words.length}`);
  // bütün kelimeler birbirine bağlı olmalı
  const keys = [...cells.keys()];
  if (keys.length) {
    const seen = new Set([keys[0]]), q = [keys[0]];
    while (q.length) { const [r, c] = q.pop().split(',').map(Number); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k2 = (r + a) + ',' + (c + b); if (cells.has(k2) && !seen.has(k2)) { seen.add(k2); q.push(k2); } } }
    if (seen.size !== keys.length) errors.push('kelimelerin hepsi birbirine bağlı değil');
  }
  const dupes = words.map(w => w[0]).filter((a, i, arr) => arr.indexOf(a) !== i);
  if (dupes.length) errors.push('aynı kelime iki kez: ' + dupes.join(', '));
  return { errors, grid, R, C };
}

// Rastgele açgözlü yerleşim; en iyi sonucu döndürür.
function generate(words, { seed = 1, tries = 600, maxW = 12, maxH = 13 } = {}) {
  const r = rng(seed);
  let best = null, bestScore = -Infinity;
  for (let t = 0; t < tries; t++) {
    const order = words.map((w, i) => i);
    order.sort((a, b) => words[b][0].length - words[a][0].length + (r() - 0.5) * 6);
    const res = attempt(words, order, r, maxW, maxH, t % 2);
    if (!res) continue;
    const { layout, cross, W, H } = res;
    const score = cross * 12 - W * H * 0.6 - Math.abs(W - H) * 2 + r();
    if (score > bestScore) { bestScore = score; best = layout; }
  }
  return best;
}

function attempt(words, order, r, maxW, maxH, byOrder) {
  const cells = new Map(); // key -> {ch, a:bool, d:bool}
  const layout = new Array(words.length);
  let minR = 0, maxR = 0, minC = 0, maxC = 0, cross = 0;
  const get = (rr, cc) => cells.get(rr + ',' + cc);
  function fits(w, rr, cc, d) {
    const dr = d === 'd' ? 1 : 0, dc = d === 'a' ? 1 : 0, n = w.length;
    if (get(rr - dr, cc - dc) || get(rr + dr * n, cc + dc * n)) return -1;
    let x = 0;
    for (let i = 0; i < n; i++) {
      const y = rr + dr * i, z = cc + dc * i, cell = get(y, z);
      if (cell) { if (cell.ch !== w[i] || cell[d]) return -1; x++; }
      else if (get(y + dc, z + dr) || get(y - dc, z - dr)) return -1;
    }
    if (x === n) return -1;
    const nr0 = Math.min(minR, rr), nr1 = Math.max(maxR, rr + dr * (n - 1)), nc0 = Math.min(minC, cc), nc1 = Math.max(maxC, cc + dc * (n - 1));
    if (nr1 - nr0 + 1 > maxH || nc1 - nc0 + 1 > maxW) return -1;
    return x;
  }
  function put(k, rr, cc, d) {
    const w = words[k][0], dr = d === 'd' ? 1 : 0, dc = d === 'a' ? 1 : 0;
    for (let i = 0; i < w.length; i++) { const key = (rr + dr * i) + ',' + (cc + dc * i); const cell = cells.get(key) || { ch: w[i] }; cell[d] = true; cells.set(key, cell); }
    layout[k] = [rr, cc, d];
    minR = Math.min(minR, rr); maxR = Math.max(maxR, rr + dr * (w.length - 1)); minC = Math.min(minC, cc); maxC = Math.max(maxC, cc + dc * (w.length - 1));
  }
  function unput(k, saved) {
    const w = words[k][0], [rr, cc, d] = layout[k], dr = d === 'd' ? 1 : 0, dc = d === 'a' ? 1 : 0;
    for (let i = 0; i < w.length; i++) { const key = (rr + dr * i) + ',' + (cc + dc * i); const cell = cells.get(key); delete cell[d]; if (!cell.a && !cell.d) cells.delete(key); }
    layout[k] = undefined; [minR, maxR, minC, maxC] = saved;
  }
  function options(k) {
    const w = words[k][0], opts = [];
    for (const [key, cell] of cells) {
      const [y, z] = key.split(',').map(Number);
      for (let i = 0; i < w.length; i++) if (w[i] === cell.ch) for (const d of ['a', 'd']) {
        if (cell[d]) continue;
        const rr = d === 'd' ? y - i : y, cc = d === 'a' ? z - i : z;
        const x = fits(w, rr, cc, d);
        if (x > 0) {
          const H = Math.max(maxR, rr + (d === 'd' ? w.length - 1 : 0)) - Math.min(minR, rr) + 1, W = Math.max(maxC, cc + (d === 'a' ? w.length - 1 : 0)) - Math.min(minC, cc) + 1;
          opts.push({ rr, cc, d, x, s: x * 10 - W * H * 0.15 - Math.abs(W - H) * 0.5 + r() * 4 });
        }
      }
    }
    return opts.sort((a, b) => b.s - a.s);
  }
  // geri izlemeli yerleştirme: sırada en az seçeneği olan kelimeyi yerleştir
  let budget = 1500;
  const left = new Set(order.slice(1)); // byOrder: sıradaki ilk uygun kelime; değilse en az seçenekli
  function dfs() {
    if (!left.size) return true;
    if (--budget < 0) return false;
    let pick = -1, popts = null;
    for (const k of left) { const o = options(k); if (!o.length) continue; if (byOrder) { pick = k; popts = o; break; } if (!popts || o.length < popts.length || (o.length === popts.length && words[k][0].length > words[pick][0].length)) { pick = k; popts = o; } }
    if (!popts) return false;
    for (const o of popts.slice(0, 5)) {
      const saved = [minR, maxR, minC, maxC];
      put(pick, o.rr, o.cc, o.d); left.delete(pick); cross += o.x;
      if (dfs()) return true;
      cross -= o.x; left.add(pick); unput(pick, saved);
    }
    return false;
  }
  put(order[0], 0, 0, r() < 0.5 ? 'a' : 'd');
  if (!dfs()) return null;
  // sol üst köşe (0,0) olsun
  layout.forEach(p => { p[0] -= minR; p[1] -= minC; });
  return { layout, cross, W: maxC - minC + 1, H: maxR - minR + 1 };
}

module.exports = { analyze, generate };

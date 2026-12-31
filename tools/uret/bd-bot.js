/*
 * Hamam Böceği ile Diva ek bölümlerini oyunun kendi fiziğiyle baştan sona oynar (sunucu 8123'te açık olmalı).
 * node tools/uret/bd-uret.js /tmp/bot.json && node tools/uret/bd-bot.js /tmp/bot.json /tmp/sure.json [id,id]
 */
const { chromium } = require('playwright'), fs = require('fs');
const B = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), sec = (process.argv[4] || '').split(',').filter(Boolean);
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), hata = []; p.on('pageerror', e => hata.push(e.message));
  await p.route(/googleapis|gstatic/, r => r.abort());
  await p.goto(`http://localhost:${process.env.PORT || 8123}/?bddebug#oyun-bocek-ve-diva`); await p.waitForFunction(() => window.__bd);
  const sure = {}; let kotu = 0;
  for (const l of B) {
    if (sec.length && !sec.includes(l.id)) continue;
    const r = await p.evaluate(l => {
      const T = 24; __bd.start(l.id); __bd.paused = true; const g = __bd.game, lv = g.lv, I = g.input; let olum = 0;
      const bos = () => I.forEach(i => Object.keys(i).forEach(k => { i[k] = 0; }));
      const adim = () => { const d = g.dead; __bd.tick(1); if (g.dead > 0 && !d) olum++; };
      const kati = (c, r) => { const x = (lv.grid[r] || [])[c]; if (x === undefined || '#pms'.includes(x)) return true; if (x === 'G') return !lv.glass[lv.glassId[r][c]].broken; return lv.gates.some(q => q.rect && q.rect.x < c * T + T && q.rect.x + q.rect.w > c * T && q.rect.y < r * T + T && q.rect.y + q.rect.h > r * T); };
      const durum = s => `${s} | Abi ${(g.pl[0].x / T).toFixed(1)},${(g.pl[0].y / T).toFixed(1)} Diva ${(g.pl[1].x / T).toFixed(1)},${(g.pl[1].y / T).toFixed(1)} t${g.t.toFixed(0)}`;
      const orta = c => g.pl[c].x + g.pl[c].w / 2;
      const git = (c, kol, serbest) => {
        const P = g.pl[c], hedef = kol * T + T / 2;
        for (let n = 0; n < 120 * 14; n++) {
          bos(); const fark = hedef - orta(c);
          if (Math.abs(fark) < 5 && (P.ground || serbest)) { bos(); for (let k = 0; k < 14; k++) adim(); return true; }
          const d = Math.sign(fark), i = I[c]; let yuru = Math.abs(fark) > 3;
          const on = d > 0 ? P.x + P.w : P.x, ayak = Math.round((P.y + P.h) / T);
          if (P.ground) {
            const c1 = Math.floor((on + d * 7) / T), z = c ? 'm' : 'p';
            const tehlike = (lv.grid[ayak] || [])[c1] === z && !kati(c1, ayak - 1);
            const duvar = c === 1 && (kati(c1, ayak - 1) || kati(c1, ayak - 2)) && Math.abs(fark) > 12;
            if (tehlike || duvar) { i.jp = 1; }
            // buhar: önümüzdeki ızgara sönmeden girme
            for (const v of lv.vents) { const u = (v.c * T + 12 - orta(c)) * d; if (v.r === ayak && u > 0 && u < 46) { const k = (g.t + v.ph) % 3; if (!(k < 1.35)) yuru = u > 40 ? yuru : false; } }
          }
          i.j = 1; i[d > 0 ? 'r' : 'l'] = yuru ? 1 : 0; adim();
        }
        return false;
      };
      for (const s of l.bot) {
        let ok = true; const [k, c] = s;
        if (k === 'go') ok = git(c, s[2], s[3]);
        else if (k === 'act') { bos(); I[c].ap = 1; adim(); for (let n = 0; n < 40; n++) { bos(); adim(); } }
        else if (k === 'bek') { bos(); const G = lv.gates.filter(q => q.trig === c); let n = 0; const hazir = () => G.every(q => q.o >= 1); for (; n < 600 && !hazir(); n++) adim(); ok = hazir(); }
        else if (k === 'zip') { const P = g.pl[c]; bos(); I[c].jp = 1; for (let n = 0; n < 130; n++) { I[c].j = 1; adim(); } ok = P.ground && Math.round((P.y + P.h) / T) === s[2]; bos(); }
        else if (k === 'raf') { // Abi: duvara tırman, rafa bırak
          const P = g.pl[c]; for (let n = 0; n < 700 && P.y + P.h > s[4] * T - 5; n++) { bos(); I[c][s[3] > 0 ? 'r' : 'l'] = 1; adim(); } bos(); ok = git(c, s[5]); ok = ok && Math.round((P.y + P.h) / T) === s[4];
        } else if (k === 'tir') { const P = g.pl[c]; for (let n = 0; n < 1200 && P.y + P.h > s[3] * T - 14; n++) { bos(); I[c][s[4] > 0 ? 'r' : 'l'] = 1; adim(); } bos(); I[c].jp = 1; I[c].j = 1; I[c][s[4] > 0 ? 'l' : 'r'] = 1; adim(); ok = P.y + P.h <= s[3] * T; }
        else if (k === 'asan') { bos(); const G = lv.gates.find(q => q.trig === c); for (let n = 0; n < 900 && G.o < 1; n++) adim(); ok = G.o >= 1; for (let n = 0; n < 20; n++) adim(); }
        else if (k === 'in') { bos(); const P = g.pl[c]; let n = 0; for (; n < 400 && !(P.ground && Math.round((P.y + P.h) / T) >= s[2]); n++) adim(); ok = n < 400; }
        if (g.won) break;
        if (!ok) return { hata: durum(JSON.stringify(s)) };
        if (olum > 6) return { hata: durum('çok ölüm ' + JSON.stringify(s)) };
      }
      bos(); for (let n = 0; n < 60; n++) adim();
      return g.won ? { t: g.t, olum, eksik: lv.items.filter(i => !i.got).map(i => `${i.t}${i.c},${i.r}`) } : { hata: durum('bitmedi') };
    }, l);
    if (r.hata) { kotu++; console.log('✗', l.id, r.hata); } else { sure[l.id] = r.t; console.log('✓', l.id, r.t.toFixed(0) + ' sn', r.olum ? 'ölüm ' + r.olum : '', r.eksik.length ? 'toplanmadı ' + r.eksik.join(' ') : ''); }
  }
  if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(sure));
  console.log(kotu ? kotu + ' bölüm bitirilemedi' : 'hepsi bitirildi', hata.join() || 'sayfa hatası yok'); await b.close();
})();

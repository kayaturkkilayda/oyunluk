/* Düzenle: bölmeler birbirine binmesin, kabın dışına taşmasın, eşya türleri var olsun. Kullanım: node tools/check-duzenle.js */
'use strict';
const path = require('path'); global.window = {};
for (const f of ['art', 'yeni', 'yilbasi', 'yeni50']) require(path.join(__dirname, '../games/duzenle', f + '.js'));
const { LEVELS, ITEMS } = window.DuzenleData, ids = new Set(); let bad = 0;
for (const L of LEVELS) {
  const er = []; if (ids.has(L.id)) er.push('aynı id'); ids.add(L.id);
  for (const D of L.drawers || [L]) {
    const b = D.slots.map(s => { const i = ITEMS[s.k]; if (!i) { er.push('eşya yok ' + s.k); return [0, 0, 0, 0]; } let w = i.w / 2 + 5, h = i.h / 2 + 5; if (s.r === 90) [w, h] = [h, w]; return [s.x - w, s.y - h, s.x + w, s.y + h, s.k, s.r]; });
    if (!/^y-/.test(L.id)) continue; // eski bölümler elle yerleştirildi (eğik ve özel kaplı)
    b.forEach((p, i) => { if (p[0] < 30 || p[1] < 30 || p[2] > L.W - 30 || p[3] > L.H - (L.H === 520 && L.W === 700 ? 100 : 30)) er.push(`${p[4]} taşıyor`); b.slice(i + 1).forEach(q => { if (p[0] < q[2] - 1 && p[2] > q[0] + 1 && p[1] < q[3] - 1 && p[3] > q[1] + 1) er.push(`${p[4]}/${q[4]} çakışıyor`); }); });
  }
  if (er.length) bad++;
  console.log(`${er.length ? '✗' : '✓'} ${L.name}: ${(L.drawers || [L]).reduce((t, d) => t + d.slots.length, 0)} eşya ${er.slice(0, 4).join('; ')}`);
}
process.exit(bad ? 1 : 0);

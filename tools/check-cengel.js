/*
 * İngilizce Çengel Bulmaca: her ızgaranın tutarlı olduğunu denetler (kesişen harfler aynı, istenmeyen
 * kelime yok, hepsi bağlı, her kelimenin Türkçe ve İngilizce ipucu var). Kullanım: node tools/check-cengel.js
 */
'use strict';
const path = require('path');
const { analyze } = require('./cengel-lib.js');
require(path.join(__dirname, '../games/cengel/levels.js'));
require(path.join(__dirname, '../games/cengel/levels-50.js'));
require(path.join(__dirname, '../games/cengel/layouts.js'));
const { LEVELS, DIFFS } = globalThis.CengelData, LAY = globalThis.CengelLayouts;
let fail = 0;
const ids = new Set();
for (const L of LEVELS) {
  const lay = LAY[L.id];
  const errs = [];
  if (ids.has(L.id)) errs.push('aynı id iki kez'); ids.add(L.id);
  if (!L.tut && !DIFFS.some(d => d.id === L.diff)) errs.push('bilinmeyen zorluk ' + L.diff);
  let a = { errors: [] };
  if (!lay) errs.push('yerleşim yok (node tools/cengel-build.js)');
  else {
    if (lay.sig !== L.words.map(w => w[0]).join(' ')) errs.push('yerleşim eski (node tools/cengel-build.js)');
    a = analyze(L.words, lay.at);
  }
  errs.push(...a.errors);
  if (errs.length) fail++;
  console.log(`${errs.length ? '✗' : '✓'} ${L.title}: ${L.words.length} kelime${a.grid ? `, ${a.C}×${a.R}` : ''}${errs.length ? '\n    ' + errs.join('\n    ') : ''}`);
  if (process.argv.includes('-v') && a.grid) console.log(a.grid.map(r => '    ' + r.map(x => x || '·').join(' ')).join('\n'));
}
process.exit(fail ? 1 : 0);

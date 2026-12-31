/*
 * İngilizce Çengel Bulmaca yerleşimlerini üretir ve games/cengel/layouts.js dosyasına yazar.
 * Var olan yerleşimler (kelimeleri değişmediyse) korunur; yenilemek için: node tools/cengel-build.js --all
 */
'use strict';
const fs = require('fs'), path = require('path');
const { analyze, generate } = require('./cengel-lib.js');
require(path.join(__dirname, '../games/cengel/levels.js'));
require(path.join(__dirname, '../games/cengel/levels-50.js'));
const OUT = path.join(__dirname, '../games/cengel/layouts.js');
let old = {};
try { require(OUT); old = globalThis.CengelLayouts || {}; } catch (e) { /* ilk kez */ }
const all = process.argv.includes('--all');
const out = {};
let fail = 0;
for (const L of globalThis.CengelData.LEVELS) {
  const sig = L.words.map(w => w[0]).join(' ');
  const prev = old[L.id];
  if (!all && prev && prev.sig === sig && !analyze(L.words, prev.at).errors.length) { out[L.id] = prev; continue; }
  // küçük ızgaradan başlar, sığmazsa büyütür
  const boy = L.tut ? [{ maxW: 7, maxH: 7, tries: 3000 }] : [...(L.diff === 'kolay' ? [{ maxW: 10, maxH: 10 }, { maxW: 11, maxH: 12 }] : []), { maxW: 12, maxH: 13 }, { maxW: 13, maxH: 14 }];
  let at = null;
  for (const o of boy) for (let s = 1; s <= 3 && !at; s++) at = generate(L.words, { seed: s * 7919 + L.id.length, tries: 100, ...o });
  if (!at) { console.log('✗ ' + L.id + ': yerleştirilemedi'); fail++; continue; }
  const a = analyze(L.words, at);
  if (a.errors.length) { console.log('✗ ' + L.id, a.errors); fail++; continue; }
  out[L.id] = { sig, at };
  console.log(`✓ ${L.id}: ${a.C}×${a.R}`);
}
const body = Object.entries(out).map(([id, v]) => `  ${JSON.stringify(id)}: { sig: ${JSON.stringify(v.sig)}, at: ${JSON.stringify(v.at)} },`).join('\n');
fs.writeFileSync(OUT, `/* tools/cengel-build.js tarafından üretildi; elle düzenlemeyin. at[k] = [satır, sütun, yön] (a: yatay, d: dikey) */\n(function (root) {\n  root.CengelLayouts = {\n${body}\n  };\n})(typeof window !== 'undefined' ? window : globalThis);\n`);
process.exit(fail ? 1 : 0);

// Hamam Böceği ile Diva haritalarını denetler: satır uzunlukları, karakterler, başlangıç/çıkış, tetikleyici-kapı eşleşmeleri.
global.window = {};
require('../games/bocek-diva/levels.js');
require('../games/bocek-diva/levels-50.js');
const { LEVELS, W, H } = window.BocekDivaData;
let bad = 0;
const err = (L, m) => { bad++; console.log(`✗ ${L.id}: ${m}`); };
for (const L of LEVELS) {
  if (L.map.length !== H) err(L, `satır sayısı ${L.map.length}`);
  const count = {};
  L.map.forEach((row, r) => {
    if (row.length !== W) err(L, `satır ${r} uzunluğu ${row.length}`);
    for (const ch of row) { if (!/[#.\-pmsGa-fA-F12RDkn]/.test(ch)) err(L, `bilinmeyen karakter ${ch} (satır ${r})`); count[ch] = (count[ch] || 0) + 1; }
    if (row[0] !== '#' || row[W - 1] !== '#') err(L, `satır ${r} kenarı duvar değil`);
  });
  for (const ch of '12RD') if (count[ch] !== 1) err(L, `${ch} sayısı ${count[ch] || 0}`);
  for (const t of Object.keys(L.trig || {})) if (!count[t.toUpperCase()]) err(L, `${t} tetikleyicisinin kapısı yok`);
  for (const ch of 'ABCDEF'.replace('D', '')) if (count[ch] && !(L.trig || {})[ch.toLowerCase()]) err(L, `${ch} kapısının tetikleyicisi yok`);
  for (const [c, r] of L.signs || []) if (L.map[r][c] === '#') err(L, `tabela duvarda ${c},${r}`);
  console.log(`✓ ${L.id}: ${count.k || 0} kırıntı, ${count.n || 0} nota`);
}
process.exit(bad ? 1 : 0);

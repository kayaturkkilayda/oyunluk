/*
 * Dedektif Defteri ve Kim Nerede? bulmacalarının her birinin tek çözümü olduğunu doğrular.
 * Kullanım: node tools/check-puzzles.js
 */
const path = require('path');
require(path.join(__dirname, '../games/dedektif-defteri/cases.js'));
require(path.join(__dirname, '../games/dedektif-defteri/cases-50.js'));
require(path.join(__dirname, '../games/kim-nerede/levels.js'));
require(path.join(__dirname, '../games/kim-nerede/levels-50.js'));
const DD = globalThis.DedektifData, KN = globalThis.KimNeredeData;
const { human } = require('./kn-human.js');
let fail = 0;
console.log('Dedektif Defteri');
for (const C of DD.CASES) {
  const s = DD.solve(C, 3);
  const ok = s.length === 1 && JSON.stringify(s[0]) === JSON.stringify(C.sol);
  if (!ok) fail++;
  console.log(`  ${ok ? '✓' : '✗'} ${C.title}: ${s.length} çözüm, katil ${DD.culprit(C)}`);
}
console.log('Kim Nerede?');
for (const L of KN.LEVELS) {
  const s = KN.solve(L, L.clues, 3);
  const ok = s.length === 1 && JSON.stringify(s[0]) === JSON.stringify(L.sol) && KN.murderer(L, L.sol) >= 0 && human(L, L.clues).solved;
  if (!ok) fail++;
  console.log(`  ${ok ? '✓' : '✗'} ${L.title}: ${s.length} çözüm, tahminsiz çözülüyor: ${human(L, L.clues).solved ? 'evet' : 'HAYIR'}, katil ${L.people[KN.murderer(L, L.sol)].name}`);
}
process.exit(fail ? 1 : 0);

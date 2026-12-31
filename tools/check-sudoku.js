/* Sudoku: üretilen her bulmacanın tek çözümü olduğunu ve hiçbirinin tekrarlanmadığını denetler. Kullanım: node tools/check-sudoku.js [parça/toplam] */
'use strict';
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '../games/sudoku/game.js'), 'utf8');
const body = src.slice(src.indexOf("'use strict'"), src.indexOf('  // ---------------------------------------------------------------- kapak'));
const S = new Function(body + '; return { LEVELS, buildLevel, countSolutions, geo };')();
const [k, n] = (process.argv[2] || '0/1').split('/').map(Number);
let bad = 0, say = 0; const gor = new Set();
S.LEVELS.forEach((L, i) => { if (i % n !== k) return; const b = S.buildLevel(L), key = b.puzzle.join(''); say++; if (S.countSolutions(b.puzzle, 2, S.geo(L.diff.size)) !== 1 || gor.has(key)) { bad++; console.log('✗ ' + L.id); } gor.add(key); });
console.log(`${bad ? '✗' : '✓'} ${say} bulmaca, ${bad} hatalı`);
process.exit(bad ? 1 : 0);

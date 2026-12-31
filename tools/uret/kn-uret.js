/* Kim Nerede? bölümlerini konulardan üretir: node tools/uret/kn-uret.js  ->  games/kim-nerede/levels-50.js
 * Her bölüm tek çözümlüdür ve tahminsiz çözülür (tools/kn-human.js). */
'use strict';
const fs = require('fs'), path = require('path');
const { rng, shuffle, pick, de, in_ } = require('./ortak.js');
const { human } = require('../kn-human.js');
const D = globalThis.KimNeredeData;
const KON = require('./kn-konular.js');
const KISI = 'Selin👩‍🎨 Kerem🧑‍🔧 Nevin👵 Burak👨‍💼 Ceren👩‍🔬 Deniz🧑‍🎤 Ece👧 Fırat👨‍🌾 Gonca👩‍🍳 Hakan👨‍⚕️ Irmak👩‍💻 İpek👩‍🎤 Kaan🧑‍🚒 Leyla💃 Murat👨‍🏫 Nazan👩‍🏫 Onur🤵 Pelin👩‍⚕️ Rüya👩‍🚀 Serkan👨‍✈️ Şirin👱‍♀️ Tamer🧔 Ufuk👨‍🎨 Vildan👩‍💼 Yasin👨‍🍳 Zeynep👩‍🌾 Aylin👩‍🦰 Baran👨‍🦱 Cansu👩‍🦱 Doruk👦 Elif🧕 Ferit🎩 Gizem🧙‍♀️ Hüseyin👴 İrem👩‍⚖️ Koray👨‍🔬 Lara👸 Mert🧑‍💻 Nil🧜‍♀️ Orçun🥷 Reyhan👩‍🔧 Sinan👷 Tuna🧑‍🍳 Umut🧑‍🎨 Volkan💂 Yonca👩‍🚒 Arda⛷️ Beste👩‍✈️ Çınar👨‍🚀 Defne🧝‍♀️'.split(' ').map(x => { const m = x.match(/^[\p{L}]+/u)[0]; return [m, x.slice(m.length)]; });
const RENK = ['#ffe6c7', '#d8f0dc', '#d6ecfa', '#f2dcf0', '#fff3b8', '#e3e0f7', '#e8e2d4'];
const DIS = /bahçe|avlu|teras|iskele|çardak|bağ$|veranda|peron|göl|çadır|ateş|podyum|pist|tribün/i;
const esya = ad => /yata|süit|karavan|kompart/i.test(ad) ? 'ykhBc' : /kütüph|arşiv/i.test(ad) ? 'DDcTk' : /mutfak|kantin|restoran|kafe|büfe|bar$|jüri/i.test(ad) ? 'TTcccB' : /hamam|sauna|havuz/i.test(ad) ? 'KKchB' : /konser|sahne|stüdyo|balo/i.test(ad) ? 'Pcchk' : DIS.test(ad) ? 'BBBccT' : /depo|kiler|ambar|ahır|zindan|mahzen|yük/i.test(ad) ? 'TTcDh' : /salon|lobi|fuaye|han$|kubbe|kule/i.test(ad) ? 'SkkhcB' : 'cTDkBh';
const slug = s => s.toLocaleLowerCase('tr').replace(/[çğıöşüâ]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a' }[c])).replace(/[^a-z0-9]+/g, '-');

function plan(n, k, r, adlar) {
  for (;;) {
    const g = [...Array(n)].map(() => Array(n).fill(-1)), sz = Array(k).fill(1);
    shuffle([...Array(n * n).keys()], r).slice(0, k).forEach((c, i) => { g[Math.floor(c / n)][c % n] = i; });
    let bos = n * n - k;
    while (bos) {
      const es = []; // büyümeye açık kareler, küçük odalara öncelik
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (g[y][x] < 0) for (const [a, b] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const t = (g[y + a] || [])[x + b]; if (t >= 0) es.push([y, x, t]); }
      es.sort((p, q) => sz[p[2]] - sz[q[2]] + (r() - .5) * 5); const [y, x, t] = es[0]; g[y][x] = t; sz[t]++; bos--;
    }
    if (Math.min(...sz) < 3 || Math.max(...sz) > n * n / k * 2) continue;
    // uzun oda adı ilk karede sığsın: sağındaki kare de aynı oda olsun
    let iyi = true;
    for (let i = 0; i < k; i++) { let f = null; for (let y = 0; y < n && !f; y++) for (let x = 0; x < n; x++) if (g[y][x] === i) { f = [y, x]; break; } if (adlar[i].length > 6 && g[f[0]][f[1] + 1] !== i) iyi = false; }
    if (iyi) return g;
  }
}
const SEV = i => i < 10 ? { diff: 'Kolay', n: 4, dk: 5, nc: [4, 6] } : i < 26 ? { diff: 'Orta', n: 5, dk: 8, nc: [5, 8] } : i < 45 ? { diff: i < 36 ? 'Zor' : 'Uzman', n: 6, dk: i < 36 ? 12 : 15, nc: [6, 10] } : { diff: 'Uzman', n: 7, dk: 18, nc: [7, 12] };
function uret(K, i) {
  const S = SEV(i), n = S.n, r = rng(9001 + i * 131), harf = 'ABCDEFG';
  const people = shuffle(KISI, r).slice(0, n - 1).map(([name, emoji]) => ({ name, emoji, gen: in_(name) })).concat({ name: K.v, emoji: K.emoji, gen: in_(K.v) });
  const rooms = {}; K.rooms.forEach((o, k) => { rooms[harf[k]] = [o, de(o), RENK[k]]; });
  for (let d = 0; d < 400; d++) {
    const g = plan(n, K.rooms.length, r, K.rooms);
    const objs = g.map(row => row.map(t => r() < .42 ? pick(esya(K.rooms[t]), r) : '.').join(''));
    if ((objs.join('').match(/[TBDPSK]/g) || []).length > n * n * .27 || (objs.join('').match(/P/g) || []).length > 1 || (objs.join('').match(/S/g) || []).length > 1) continue;
    const L = { id: 'y-' + slug(K.title), title: K.title, diff: S.diff, target: S.dk * 60, story: K.story, rooms, grid: g.map(x => x.map(t => harf[t]).join('')), objs, people };
    let best = null;
    for (let k = 0; k < 260; k++) {
      const a = shuffle([...Array(n).keys()], r), b = shuffle([...Array(n).keys()], r), sol = a.map((x, j) => [x, b[j]]);
      if (!sol.every(([x, y]) => D.canStand(L, x, y))) continue;
      const mu = D.murderer(L, sol); if (mu < 0) continue;
      let pool = []; const os = [...new Set(objs.join('').replace(/\./g, ''))], P = n;
      for (let p = 0; p < P; p++) {
        for (const o of os) { if (D.OBJ[o].on) pool.push(['on', p, o]); pool.push(['side', p, o]); }
        pool.push(['room', p, D.roomAt(L, ...sol[p])], ['alone', p]); for (const R in rooms) pool.push(['notRoom', p, R]);
        for (let q = 0; q < P; q++) if (p !== q) { pool.push(['above', p, q], ['left', p, q]); if (p < q) pool.push(['same', p, q], ['diff', p, q]); }
      }
      for (const R in rooms) pool.push(['emptyRoom', R]);
      pool = pool.filter(c => c[0] === 'on' ? D.objAt(L, ...sol[c[1]]) === c[2] : D.test(L, sol, c)).filter(c => !(c[0] === 'same' && c[2] === P - 1));
      pool = shuffle(pool, r); if (i > 25) pool.sort((x, y) => (y[0] === 'room') - (x[0] === 'room')); // zorlarda doğrudan oda ipucu önce elenir
      if (!human(L, pool).solved) continue;
      let cl = pool; for (const c of pool) { const t = cl.filter(x => x !== c); if (human(L, t).solved) cl = t; }
      if (cl.length < S.nc[0] || cl.length > S.nc[1]) continue;
      const per = people.map((_, p) => cl.filter(c => c[0] !== 'emptyRoom' && c[1] === p).length), kinds = new Set(cl.map(c => c[0])).size;
      const say = t => cl.filter(c => t.includes(c[0])).length;
      const sc = kinds * 2 - Math.max(...per) * 1.5 - per.filter(x => !x).length * 2 - Math.max(0, say(['room']) - 2) * 2 - say(['notRoom', 'diff']);
      if (!best || sc > best.sc) best = { sc, sol, cl };
    }
    if (!best || best.sc < 0) continue;
    best.cl.sort((a, b) => (a[0] === 'emptyRoom') - (b[0] === 'emptyRoom') || (a[0] === 'emptyRoom' ? 0 : a[1] - b[1]));
    L.sol = best.sol; L.clues = best.cl; if (i === 0) L.ac = true;
    if (D.solve(L, L.clues, 2).length !== 1) continue;
    return L;
  }
  throw new Error('üretilemedi: ' + K.title);
}
const [bas, son] = (process.argv[2] || '0-50').split('-').map(Number);
const out = KON.slice(bas, son).map((K, j) => uret(K, bas + j));
if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(out));
else yaz(out);
function yaz(L) { fs.writeFileSync(path.join(__dirname, '../../games/kim-nerede/levels-50.js'), '/* tools/uret/kn-uret.js üretir, elle değiştirmeyin. */\n(function (root) {\n  root.KimNeredeData.LEVELS.push(\n' + L.map(x => '    ' + JSON.stringify(x)).join(',\n') + '\n  );\n})(typeof window !== \'undefined\' ? window : globalThis);\n'); }

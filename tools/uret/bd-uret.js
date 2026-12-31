/*
 * Hamam Böceği ile Diva ek bölümlerini üretir: node tools/uret/bd-uret.js [bot-adımları.json]
 * Bölüm = koridorlar (yılan gibi yukarı / aşağı, iki yüksek salon, iki ayrı yol) + koridorlara dizilen parçalar (PARCA).
 * Her parça hem haritayı çizer hem de botun onu nasıl çözeceğini söyler; tools/uret/bd-bot.js haritaları oyunun kendi fiziğiyle baştan sona oynar.
 */
const fs = require('fs'), path = require('path');
const { rng, shuffle, pick } = require('./ortak.js');
const KONU = require('./bd-konular.js');
const W = 32, H = 18, HARF = 'abcef';

function uret(tohum, sev, sekil, ayna) {
  const R = rng(tohum), m = Array.from({ length: H }, () => Array(W).fill('#'));
  const bot = [], trig = {}, lift = {}, inv = []; let nT = 0; const kullanilan = [];
  const maxT = [2, 3, 5][sev];
  const tet = tip => { const h = HARF[nT++]; trig[h] = tip; return h; };
  // alçak koridorda çamurun üstündeki tavan bir kare oyulur ki Diva rahat zıplasın (üst koridorun zemini 2 kare kalın)
  const oy = (f, xs) => xs.forEach(x => { if (f - 5 > 0 && m[f - 5][x] === '#') m[f - 5][x] = '.'; });
  const oda = (x0, x1, y0, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) m[y][x] = '.'; };

  /* parça: w genişlik; ciz(P, h, cift, tekil): P(x, o, ch) → o: 0 zemin, 1 ayak hizası, -1 zemin altı. go/act/bek bot adımları (0 Abi, 1 Diva) */
  const PARCA = {
    ilac: { w: 6, ciz(P, S) { const n = sev && R() < .5 ? 3 : 2; for (let i = 0; i < n; i++) P(2 + i, 0, 'p'); P(2, 1, 'n'); S(1, 5); S(0, 5); } },
    camur: { w: 6, tavan: 1, ciz(P, S, h) { const n = h > 5 && sev && R() < .5 ? 3 : 2; if (h < 5) [0, 1, 2, 3, 4].forEach(x => P(x, 5, '^')); for (let i = 0; i < n; i++) P(2 + i, 0, 'm'); P(2, 1, 'k'); S(0, 5); S(1, 5); } },
    ikili: { w: 10, tavan: 1, ciz(P, S, h) { const t = R() < .5; if (h < 5) [0, 1, 2, 3, 4].forEach(x => P(x + (t ? 4 : 0), 5, '^')); [2, 3].forEach(x => P(x, 0, t ? 'p' : 'm')); [6, 7].forEach(x => P(x, 0, t ? 'm' : 'p')); P(t ? 2 : 6, 1, 'n'); P(t ? 6 : 2, 1, 'k'); S(0, 9); S(1, 9); } },
    buhar: { w: 7, ciz(P, S) { P(3, 0, 's'); S(0, 6); S(1, 6); } },
    buharlar: { w: 11, zor: 1, ciz(P, S) { P(3, 0, 's'); P(7, 0, 's'); P(5, 1, R() < .5 ? 'k' : 'n'); S(0, 10); S(1, 10); } },
    cam: { w: 6, ciz(P, S, h) { for (let o = 1; o <= h; o++) P(3, o, 'G'); P(4, 1, 'n'); S(1, 1); S(1, '!'); S(1, 5); S(0, 5); } },
    camilac: { w: 7, zor: 1, ciz(P, S, h) { [2, 3, 4].forEach(x => P(x, 0, 'p')); for (let o = 1; o <= h; o++) P(3, o, 'G'); S(1, 1); S(1, '!'); S(1, 6); S(0, 6); } },
    basamak: { w: 7, ciz(P, S) { P(2, 1, '#'); P(3, 1, '#'); P(3, 2, '#'); P(4, 1, '#'); P(3, 3, R() < .5 ? 'n' : 'k'); S(0, 6); S(1, 6); } },
    teknecamur: { w: 8, yuksek: 1, ciz(P, S) { for (let x = 2; x < 6; x++) P(x, 1, '#'); P(3, 1, 'm'); P(4, 1, 'm'); P(3, 2, 'k'); S(0, 7); S(1, 7); } },
    mikrofon: { w: 7, t: 1, ciz(P, S, h) { const a = tet('mic'); kapi(P, 4, 1, h, a); P(2, 4, a); S(1, 1); S(1, '!'); S(1, a); S(1, 6); S(0, 6); } },
    alttan: { w: 7, t: 1, ciz(P, S, h) { const a = tet('lever'); kapi(P, 3, 2, h, a); P(5, 1, a); S(0, 5); S(0, '!'); S(1, a); S(1, 6); S(0, 6); } },
    usttan: { w: 7, t: 1, ciz(P, S, h) { const a = tet(R() < .5 ? 'lever' : 'plate'); for (let o = 1; o <= 3; o++) P(3, o, a.toUpperCase()); for (let o = 5; o <= h; o++) P(3, o, '#'); P(5, 1, a); S(0, 5); if (trig[a] === 'lever') S(0, '!'); S(1, a); S(1, 6); S(0, 6); } },
    ciftplaka: { w: 9, t: 1, ciz(P, S, h) { const a = tet('plate'); kapi(P, 4, 1, h, a); P(1, 1, a); P(7, 1, a); const x = R() < .5 ? 1 : 0; S(x, 1); S(1 - x, a); S(1 - x, 7); S(x, a); S(x, 6); S(1 - x, 8); S(x, 8); } },
    koprudiva: { w: 12, t: 1, cift: 1, ciz(P, S) { const a = tet('lever'); inv.push(a.toUpperCase()); for (let x = 3; x < 9; x++) { P(x, 0, a.toUpperCase()); P(x, -1, 'p'); } P(5, 0, a.toUpperCase()); P(10, 1, a); P(6, 1, 'k'); S(1, 10); S(1, '!'); S(0, a); S(0, 11); S(1, 11); } },
    koprabi: { w: 12, t: 1, cift: 1, ciz(P, S) { const a = tet('lever'); inv.push(a.toUpperCase()); for (let x = 3; x < 9; x++) { P(x, 0, a.toUpperCase()); P(x, -1, 'm'); } P(10, 1, a); P(6, 1, 'n'); S(0, 10); S(0, '!'); S(1, a); S(1, 11); S(0, 11); } },
    koprucift: { w: 13, t: 1, cift: 1, zor: 1, ciz(P, S) { const a = tet('plate'); inv.push(a.toUpperCase()); for (let x = 3; x < 10; x++) { P(x, 0, a.toUpperCase()); P(x, -1, x % 2 ? 'p' : 'm'); } P(1, 1, a); P(11, 1, a); S(0, 1); S(1, a); S(1, 11); S(0, a); S(0, 10); S(0, 12); S(1, 12); } },
    raf: { w: 6, yuksek: 1, ciz(P, S) { for (let x = 1; x < 5; x++) P(x, 3, '-'); P(2, 4, 'n'); P(3, 4, 'n'); S(1, 2.5); S(1, '^'); S(1, 3); S(1, 2); S(1, 5.4); S(0, 5); } },
    kule: { w: 7, yuksek: 1, ciz(P, S) { for (let o = 1; o <= 3; o++) { P(3, o, '#'); if (o < 3) P(4, o, '#'); } P(3, 4, 'k'); S(0, 6); S(1, 6); } },
  };
  const kapi = (P, x, o0, h, a) => { for (let o = o0; o <= h; o++) P(x, o, o <= 4 ? a.toUpperCase() : '#'); };

  // koridora parça diz: xa..xb arası, yön d, zemin satırı f, hava yüksekliği h
  const diz = (xa, xb, d, f, h, cift, izin) => {
    let kalan = xb - xa + 1, x = d > 0 ? xa : xb;
    for (;;) {
      let ad = Object.keys(PARCA).filter(k => { const p = PARCA[k]; return p.w <= kalan && (!p.t || nT < maxT) && (!p.cift || cift) && (!p.yuksek || h > 5) && (!p.tavan || h > 5 || f > 5) && (!p.zor || sev) && (!izin || izin(k, p)); });
      if (!ad.length) break;
      const say = k => kullanilan.filter(u => u === k).length, az = Math.min(...ad.map(say)); ad = ad.filter(k => say(k) === az);
      const t = ad.filter(k => PARCA[k].t); if (t.length && R() < .55) ad = t;
      const k = pick(ad, R), p = PARCA[k], x0 = x; kullanilan.push(k);
      const X = q => x0 + d * q;
      p.ciz((q, o, ch) => { if (ch === '^') oy(f, [X(q)]); else m[f - o][X(q)] = ch; }, (c, v) => bot.push(typeof v === 'number' ? ['go', c, X(v)] : v === '!' ? ['act', c] : v === '^' ? ['zip', c, f - 3] : ['bek', v]), h);
      x += d * p.w; kalan -= p.w;
      if (kalan > 6 && R() < .5) { x += d; kalan--; }
    }
  };
  // yan boşluk: yön yukarı. sag: 27..30 ya da 1..4
  const yukari = (sag, fAlt, fUst) => {
    const s = sag ? x => 27 + x : x => 4 - x, d = sag ? 1 : -1;
    if (nT < maxT && fAlt - fUst === 6 && R() < .5) { // asansör: Abi duvardan tırmanıp düğmede bekler
      const a = tet('plate'); for (let x = 1; x < 4; x++) { m[fAlt][s(x)] = a.toUpperCase(); for (let y = fUst; y < fAlt; y++) m[y][s(x)] = '.'; }
      lift[a.toUpperCase()] = fUst - fAlt; m[fUst - 1][s(-1)] = a;
      bot.push(['tir', 0, s(3), fUst, d], ['go', 0, s(-1)], ['go', 1, s(2), 1], ['asan', a, 1], ['go', 1, s(-1)]); kullanilan.push('asansor'); return;
    }
    for (let y = fUst; y < fAlt; y++) for (let x = 0; x < 4; x++) m[y][s(x)] = '.';
    for (let y = fAlt - 3; y > fUst; y -= 3) { const kay = ((fAlt - y) / 3) % 2; for (let x = 1; x < 4; x++) m[y][s(x)] = '-'; m[y - 1][s(2)] = kay ? 'n' : 'k'; }
    for (let x = 0; x < 4; x++) m[fUst][s(x)] = '-';
    bot.push(['go', 1, s(2)]); for (let y = fAlt - 3; y >= fUst; y -= 3) bot.push(['zip', 1, y]);
    bot.push(['go', 1, s(0)], ['go', 0, s(2)], ...(fAlt - fUst > 6 ? [['raf', 0, s(3), d, fAlt - 3, s(2)], ['raf', 0, s(3), d, fAlt - 6, s(2)]] : [['raf', 0, s(3), d, fAlt - 3, s(2)]]), ['tir', 0, s(3), fUst, d], ['go', 0, s(0)]);
  };
  const asagi = (sag, fUst, fAlt, kim = [0, 1]) => {
    const s = sag ? x => 27 + x : x => 4 - x;
    for (let y = fUst; y < fAlt; y++) for (let x = 0; x < 4; x++) m[y][s(x)] = '.';
    m[fAlt - 3][s(2)] = m[fAlt - 3][s(3)] = '-';
    kim.forEach(c => bot.push(['go', c, s(.5), 1], ['in', c, fAlt]));
  };
  const cik = (f, sag) => { const s = sag ? x => 27 + x : x => 4 - x; m[f - 1][s(1)] = 'R'; m[f - 1][s(3)] = 'D'; bot.push(['go', 1, s(3)], ['go', 0, s(1)]); };

  if (sekil === 'yukari') {
    oda(1, 30, 1, 4); oda(1, 30, 7, 10); oda(1, 30, 13, 16); m[16][1] = '1'; m[16][3] = '2';
    diz(5, 26, 1, 17, 4, 0); yukari(1, 17, 11); diz(5, 25, -1, 11, 4, 1); yukari(0, 11, 5); diz(6, 26, 1, 5, 4, 1); cik(5, 1);
  } else if (sekil === 'asagi') {
    oda(1, 30, 1, 4); oda(1, 30, 7, 10); oda(1, 30, 13, 16); m[4][1] = '1'; m[4][3] = '2';
    diz(5, 26, 1, 5, 4, 1); asagi(1, 5, 11); diz(5, 26, -1, 11, 4, 1); asagi(0, 11, 17); diz(5, 26, 1, 17, 4, 0); cik(17, 1);
  } else if (sekil === 'salon') {
    oda(1, 30, 1, 7); oda(1, 30, 10, 16); m[16][1] = '1'; m[16][3] = '2';
    diz(5, 26, 1, 17, 7, 0); yukari(1, 17, 8); diz(5, 26, -1, 8, 7, 1); cik(8, 0);
  } else if (sekil === 'salonasagi') {
    oda(1, 30, 1, 7); oda(1, 30, 10, 16); m[7][1] = '1'; m[7][3] = '2';
    diz(5, 26, 1, 8, 7, 1); asagi(1, 8, 17); diz(5, 26, -1, 17, 7, 0); cik(17, 0);
  } else { // ayrı yollar: üstte biri, altta öbürü; her birinin kolu öbürünün kapısını açar
    oda(1, 30, 1, 4); oda(1, 30, 7, 10); oda(1, 30, 13, 16);
    const ust = R() < .5 ? 0 : 1, alt = 1 - ust, fU = 5, fA = 11; kullanilan.push('ayri');
    m[fU - 1][2] = String(ust + 1); m[fA - 1][2] = String(alt + 1);
    const F = [ust === 0 ? fU : fA, ust === 1 ? fU : fA];
    let kim = R() < .5 ? 0 : 1, xs = [5, 5];
    const engel = (c, x) => { // kendine zararlı kısa çukur + toplanacak
      const z = c ? 'm' : 'p', f = F[c]; m[f][x] = z; m[f][x + 1] = z; if (sev > 1 && !c) m[f][x + 2] = z; if (c) oy(f, [x - 2, x - 1, x, x + 1, x + 2]); };
    const n = sev ? 3 : 2;
    for (let i = 0; i < n; i++) {
      const o = 1 - kim, a = tet(kim && R() < .5 ? 'mic' : 'lever');
      if (R() < .7 && xs[kim] < 20 && !(kim && F[1] === fU)) { engel(kim, xs[kim] + 1); xs[kim] += 5; }
      m[F[kim] - (trig[a] === 'mic' ? 3 : 1)][xs[kim] + 1] = a; bot.push(['go', kim, xs[kim] + 1], ['act', kim], ['bek', a]);
      m[F[kim] - 1][xs[kim]] = kim ? 'n' : 'k'; xs[kim] += 3;
      for (let y = 1; y <= 4; y++) m[F[o] - y][xs[o] + 1] = a.toUpperCase();
      bot.push(['go', o, xs[o] + 3]); xs[o] += 3; kim = o;
    }
    bot.push(['go', 0, 26], ['go', 1, 26]);
    asagi(1, 5, 11, [ust]); asagi(1, 11, 17, [0, 1]);
    diz(5, 26, -1, 17, 4, 0); cik(17, 0);
  }
  let map = m.map(r => r.join(''));
  if (ayna) { map = map.map(r => [...r].reverse().join('')); bot.forEach(b => { if (b[0] === 'go') b[2] = 31 - b[2]; if (b[0] === 'tir' || b[0] === 'raf') { b[2] = 31 - b[2]; if (b[0] === 'tir') b[4] = -b[4]; else { b[3] = -b[3]; b[5] = 31 - b[5]; } } }); }
  return { map, trig, lift, inv, bot, kullanilan };
}

const IPUCU = {
  ayri: 'Bu bölümde ayrı yollardan başlıyorsunuz: her kol ya da mikrofon öbürünün kapısını açar.', asansor: 'Abi duvara tırmanıp yukarıdaki düğmede beklesin, Diva asansörle çıksın.',
  koprucift: 'Biriniz düğmede beklerken köprü belirir. Karşıya geçen de öbür düğmeye bassın!', koprudiva: 'Diva mor ilacın içinden yürüyebilir. Karşıdaki kolu çevirince Abi için köprü belirir.', koprabi: 'Abi çamurun içinden yürüyebilir. Karşıdaki kolu çevirince Diva için köprü belirir.',
  usttan: 'Kapının üstünde boşluk var: Abi tırmanıp üstünden atlayabilir.', alttan: 'Abi kapının altındaki aralıktan geçip kolu çevirsin.', ciftplaka: 'Kapının iki yanında da düğme var: sırayla birbirinize kapıyı tutun.',
  camilac: 'Cam ilacın ortasında: önce Diva kırsın, sonra Abi tek zıplayışta geçsin.', mikrofon: 'Diva mikrofonun yakınında şarkı söylesin, kapı açık kalır.',
};
const SEKIL = ['yukari', 'ayri', 'salon', 'asagi', 'yukari', 'salonasagi', 'ayri', 'asagi', 'salon'];
const KULLAN = JSON.parse(process.env.TOHUM || '{}'); // bot takılırsa: {"sıra": ek tohum}
const bolumler = KONU.map((k, i) => {
  const sev = i < 15 ? 0 : i < 32 ? 1 : 2, u = uret(9100 + i * 17 + (KULLAN[i] || 0) * 1000, sev, SEKIL[i % 9], (i * 7) % 5 < 2);
  const id = 'e-' + k.title.toLocaleLowerCase('tr').replace(/[çğıöşüâ]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a' }[c])).replace(/[^a-z0-9]+/g, '-');
  const L = { id, title: k.title, diff: ['Kolay', 'Orta', 'Zor'][sev], free: true, target: 180, theme: k.theme };
  const ip = Object.keys(IPUCU).filter(x => u.kullanilan.includes(x)); if (ip.length) L.tip = IPUCU[ip[i % Math.min(ip.length, 2)]];
  L.say = [[0, k.a], [1, k.d]]; L.map = u.map; if (Object.keys(u.trig).length) L.trig = u.trig; if (Object.keys(u.lift).length) L.lift = u.lift; if (u.inv.length) L.inv = u.inv;
  return { L, bot: u.bot };
});
module.exports = { bolumler, uret };
if (require.main === module) {
  let sure = {}; try { sure = JSON.parse(fs.readFileSync(process.argv[3] || '/dev/null', 'utf8')); } catch (e) { /* ilk üretim */ }
  bolumler.forEach(b => { if (sure[b.L.id]) b.L.target = Math.max(120, Math.ceil(sure[b.L.id] * 1.8 / 30) * 30); });
  if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(bolumler.map(b => ({ id: b.L.id, bot: b.bot }))));
  const ek = JSON.parse(fs.readFileSync(path.join(__dirname, 'bd-elle.json'), 'utf8'));
  // elle yapılmış 5 bölümü kolay bölümlerin arasına serpiştir
  const hepsi = bolumler.map(b => b.L); ek.forEach((L, i) => hepsi.splice(4 + i * 6, 0, L));
  const yaz = L => '    {\n' + Object.entries(L).map(([k, v]) => k === 'map' ? '      map: [\n' + v.map(r => `        '${r}',`).join('\n') + '\n      ],' : `      ${k}: ${JSON.stringify(v)},`).join('\n') + '\n    },';
  fs.writeFileSync(path.join(__dirname, '../../games/bocek-diva/levels-50.js'), `/* Hamam Böceği ile Diva: 50 ek bölüm. tools/uret/bd-uret.js üretir; elle değiştirmeyin. Harita karakterleri levels.js'in başında. */\n(function () {\n  'use strict';\n  const { LEVELS } = window.BocekDivaData;\n  const yil = LEVELS.findIndex(L => L.yb);\n  LEVELS.splice(yil < 0 ? LEVELS.length : yil, 0, ...[\n${hepsi.map(yaz).join('\n')}\n  ]);\n})();\n`);
}

/* Dedektif Defteri vakalarını konulardan üretir: node tools/uret/dd-uret.js  ->  games/dedektif-defteri/cases-50.js
 * Her ipucu "x, şu kümedeki biriyle eşleşir" biçimindedir; vaka yalnız tablo mantığıyla (tahminsiz) çözülür. */
'use strict';
const fs = require('fs'), path = require('path');
const { rng, shuffle, alt, altIlk, de, in_, ydi } = require('./ortak.js');
const { VAKA, SEBEP } = require('./dd-konular.js');
const OZEL = { 'Eski köprü': 'eski köprüde', 'Arka kapı': 'arka kapıda', 'VIP locası': 'VIP locasında', 'VIP balkonu': 'VIP balkonunda', Dışarısı: 'dışarıda', İçerisi: 'içeride' };
const yer = ad => OZEL[ad] || (!ad.includes(' ') && /[dt][ae]$/.test(ad) ? alt(ad) : de(ad));
const buyuk = s => s[0].toLocaleUpperCase('tr') + s.slice(1);
const IDI = { 'uzun boylu': 'uzun boyluydu', 'kısa boylu': 'kısa boyluydu', gözlüklü: 'gözlüklüydü', gözlüksüz: 'gözlüksüzdü', sağlak: 'sağlaktı', solak: 'solaktı' };
const AGIR = { A: 'Ağır', H: 'Hafif', O: 'Orta ağırlıkta' };
const slug = s => alt(s).replace(/[çğıöşüâ]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a' }[c])).replace(/[^a-z0-9]+/g, '-');

// tablo mantığı: yalnız eleme, satırda tek kalan ve geçişlilik
function coz(cats, clues) {
  const n = cats[0].items.length, K = cats.length, at = {}; cats.forEach((c, k) => c.items.forEach((i, j) => { at[i.id] = [k, j]; }));
  const M = {}; for (let a = 0; a < K; a++) for (let b = 0; b < K; b++) if (a !== b) M[a + '' + b] = [...Array(n)].map(() => Array(n).fill(true));
  let deg = true, tur = 0; const sil = (a, i, b, j) => { if (M[a + '' + b][i][j]) { M[a + '' + b][i][j] = M[b + '' + a][j][i] = false; deg = true; } };
  for (const { r: [id, kat, ids] } of clues) { const [a, i] = at[id], b = cats.findIndex(c => c.id === kat); cats[b].items.forEach((x, j) => { if (!ids.includes(x.id)) sil(a, i, b, j); }); }
  while (deg) { deg = false; tur++;
    for (let a = 0; a < K; a++) for (let b = 0; b < K; b++) if (a !== b) for (let i = 0; i < n; i++) {
      const ac = [...Array(n).keys()].filter(j => M[a + '' + b][i][j]);
      if (!ac.length) return null;
      if (ac.length === 1) for (let q = 0; q < n; q++) if (q !== i) sil(a, q, b, ac[0]);
      for (const j of ac) for (let c = 0; c < K; c++) if (c !== a && c !== b && !M[a + '' + c][i].some((v, k) => v && M[b + '' + c][j][k])) sil(a, i, b, j);
    } }
  return { tur, tamam: Object.values(M).every(m => m.every(s => s.filter(Boolean).length === 1)) };
}
const SEV = i => i < 12 ? { diff: 'Kolay', dk: 4, nc: [3, 5], poz: 2 } : i < 26 ? { diff: 'Orta', dk: 8, nc: [6, 8], poz: 2 } : i < 38 ? { diff: 'Zor', dk: 11, nc: [6, 9], poz: 1 } : { diff: 'Uzman', dk: 15, nc: [8, 12], poz: 1, sebep: true };
function uret(V, i) {
  const S = SEV(i), r = rng(4242 + i * 97), n = V.s.length;
  const iki = shuffle([['Uzun boylu', 'Kısa boylu'], ['gözlüklü', 'gözlüksüz'], ['sağlak', 'solak']], r).slice(0, 2).sort((a, b) => /boy/.test(b[0]) - /boy/.test(a[0]));
  const say = n >> 1, oz = [0, 1].map(k => { const h = shuffle([...Array(n).keys()], r).slice(0, say); return j => iki[k][h.includes(j) ? 0 : 1]; });
  const cats = [
    { id: 's', name: 'Şüpheli', items: V.s.map(([name, emoji], j) => ({ id: 's' + j, name, emoji, info: buyuk(oz[0](j)) + ' · ' + alt(oz[1](j)) })) },
    { id: 'w', name: 'Silah', items: V.w.map(([name, emoji, a, m], j) => ({ id: 'w' + j, name, emoji, info: AGIR[a] + ' · ' + m })) },
    { id: 'l', name: 'Yer', items: V.l.map(([name, emoji, g], j) => ({ id: 'l' + j, name, emoji, info: g })) }];
  if (S.sebep) cats.push({ id: 'm', name: 'Sebep', items: shuffle(SEBEP, r).slice(0, n).map((x, j) => { const [name, emoji, info] = x.split('~'); return { id: 'm' + j, name, emoji, info }; }) });
  const N = (c, j) => cats.find(x => x.id === c).items[j].name, kat = Object.fromEntries(cats.map(c => [c.id, c]));
  const idler = (c, f) => kat[c].items.filter((x, j) => f(j)).map(x => x.id);
  let best = null;
  for (let d = 0, iyi = 0; d < 400 && iyi < 8; d++) {
    const sol = {}; cats.slice(1).forEach(c => { sol[c.id] = shuffle(c.items.map(x => x.id), r); });
    const kim = id => id[0] === 's' ? +id[1] : sol[id[0]].indexOf(id), es = (id, k) => k === 's' ? 's' + kim(id) : sol[k][kim(id)];
    const pool = []; const ekle = (tur, id, k, ids, t) => { if (ids.length && ids.length < n && ids.includes(es(id, k))) pool.push({ tur, t, r: [id, k, ids] }); };
    // özne kalıpları: şüpheli, silah, sebep
    const ozne = []; V.s.forEach(([ad], j) => ozne.push(['s' + j, ad, ad])); V.w.forEach(([ad], j) => ozne.push(['w' + j, ad])); (kat.m ? kat.m.items : []).forEach(x => ozne.push([x.id, `Sebebi ${altIlk(x.name)} olan kişi`]));
    for (const [id, ad] of ozne) {
      V.l.forEach(([l], j) => { ekle('+', id, 'l', ['l' + j], `${ad} ${ydi(yer(l))}.`); ekle('-', id, 'l', idler('l', k => k !== j), `${ad} ${yer(l)} değildi.`); if (id[0] === 's') for (let k = j + 1; k < n; k++) ekle('ya', id, 'l', ['l' + j, 'l' + k], `${ad} ya ${yer(l)} ya da ${ydi(yer(V.l[k][0]))}.`); });
      for (const g of new Set(V.l.map(x => x[2]))) ekle('g', id, 'l', idler('l', k => V.l[k][2] === g), `${ad} ${ydi(yer(g))}.`);
      if (id[0] !== 'w') {
        V.w.forEach(([w], j) => { ekle('+', id, 'w', ['w' + j], `${ad} yanında ${altIlk(w)} taşıyordu.`); ekle('-', id, 'w', idler('w', k => k !== j), `${ad} yanında ${altIlk(w)} taşımıyordu.`); });
        for (const a of 'AH') ekle('g', id, 'w', idler('w', k => V.w[k][2] === a), `${ad} yanında ${alt(AGIR[a])} bir eşya taşıyordu.`);
      }
      if (id[0] !== 's') for (const q of [0, 1]) for (const v of iki[q]) ekle('g', id, 's', idler('s', k => oz[q](k) === v), id[0] === 'w' ? `${ad} ${alt(v)} birindeydi.` : `${ad} ${IDI[alt(v)]}.`);
    }
    V.l.forEach(([l], j) => { for (const q of [0, 1]) for (const v of iki[q]) ekle('g', 'l' + j, 's', idler('s', k => oz[q](k) === v), `${buyuk(yer(l))} ${alt(v)} biri vardı.`); for (const a of 'AH') ekle('g', 'l' + j, 'w', idler('w', k => V.w[k][2] === a), `${buyuk(yer(l))} ${alt(AGIR[a])} bir eşya vardı.`); });
    if (kat.m) V.s.forEach(([ad], j) => kat.m.items.forEach((m, k) => { ekle('+', 's' + j, 'm', [m.id], `${in_(ad)} sebebi: ${altIlk(m.name)}.`); ekle('-', 's' + j, 'm', idler('m', q => q !== k), `${m.name}, ${in_(ad)} sebebi değildi.`); }));
    let cl = shuffle(pool, r); const poz = shuffle(cl.filter(c => c.tur === '+'), r).slice(0, S.poz); cl = [...cl.filter(c => c.tur !== '+'), ...poz];
    if (!coz(cats, cl)?.tamam) continue;
    for (const c of shuffle(cl, r).sort((a, b) => (b.tur === '-') - (a.tur === '-') || (b.tur === 'ya') - (a.tur === 'ya'))) { const t = cl.filter(x => x !== c); if (coz(cats, t)?.tamam) cl = t; }
    if (cl.length < S.nc[0] || cl.length > S.nc[1]) continue;
    iyi++; const c0 = coz(cats, cl), kalip = new Set(cl.map(c => c.tur + c.r[0][0] + c.r[1])).size, ozneler = {}; cl.forEach(c => { ozneler[c.r[0]] = (ozneler[c.r[0]] || 0) + 1; });
    const sc = kalip * 2 - Math.max(...Object.values(ozneler)) * 2 - cl.filter(c => c.tur === '-').length + (i < 12 ? -c0.tur : Math.min(c0.tur, 6));
    if (!best || sc > best.sc) best = { sc, cl, sol };
  }
  if (!best) throw new Error('üretilemedi: ' + V.title);
  const suc = r() < .3 ? 'w' : 'l', su = Math.floor(r() * n), id = best.sol[suc][su], j = +id[1];
  // ipuçları tek başına suçluyu söylemesin
  const crime = suc === 'l' ? { t: `${V.victim} ${yer(V.l[j][0])} bulundu.`, id } : { t: `${V.victim} için kullanılan silah: ${altIlk(V.w[j][0])}.`, id };
  return { id: 'y-' + slug(V.title), title: V.title, diff: S.diff, target: S.dk * 60, ...(i ? {} : { ac: true }), victim: V.victim, victimEmoji: V.emoji, story: V.story, cats, clues: best.cl.map(({ t, r }) => ({ t, r })), crime, sol: best.sol };
}
const out = VAKA.map((V, i) => { const t = Date.now(), o = uret(V, i); if (Date.now() - t > 4000) console.error(i, V.title, Date.now() - t); return o; });
fs.writeFileSync(path.join(__dirname, '../../games/dedektif-defteri/cases-50.js'), `/* tools/uret/dd-uret.js üretir, elle değiştirmeyin. İpucu r: [kimlik, kategori, [olası eşler]] */
(function (root) {
  const V = [
${out.map(x => '    ' + JSON.stringify(x)).join(',\n')}
  ];
  V.forEach(C => C.clues.forEach(c => { const [id, k, s] = c.r; c.f = X => s.includes(X.g(id, k)); }));
  root.DedektifData.CASES.push(...V);
})(typeof window !== 'undefined' ? window : globalThis);
`);
for (const k of [0, 5, 14, 30, 40, 49]) console.log(`\n${out[k].title} (${out[k].diff})\n  ` + out[k].clues.map(c => c.t).join('\n  ') + '\n  ** ' + out[k].crime.t);

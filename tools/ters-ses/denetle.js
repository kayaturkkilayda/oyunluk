/* Kelime destelerini denetler: tekrar eden kelime, eksik ya da fazla ses dosyası.
 * --bekleyen: sesi eksik desteleri kelimeler.js'teki BEKLEYEN listesine yazar (sesi tamamlananları çıkarır).
 * --eksik: sesi olmayan kelimeleri JSON olarak yazar (seslendir.py bunu kullanır). */
const fs = require('fs'), path = require('path');
const T = require('../../games/ters-ses/kelimeler.js');
const root = path.join(__dirname, '../..');
const topla = L => L.flatMap(d => T.SEVIYELER.flatMap(s => d[s]));
const all = topla(T.HEPSI);
const eksik = all.filter(w => !fs.existsSync(path.join(root, T.dosya(w))));
if (process.argv.includes('--eksik')) { console.log(JSON.stringify(eksik.map(w => [w, T.dosya(w)]))); process.exit(0); }
if (process.argv.includes('--bekleyen')) {
  const f = path.join(root, 'games/ters-ses/kelimeler.js'), b = T.HEPSI.filter(d => topla([d]).some(w => eksik.includes(w))).map(d => d.id);
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/const BEKLEYEN = \[.*\];/, `const BEKLEYEN = [${b.map(x => `'${x}'`).join(', ')}];`));
  console.log(b.length + ' deste ses bekliyor'); process.exit(0);
}
const hata = [], oyunda = new Set(topla(T.DESTELER));
const say = {};
all.forEach(w => { const k = T.sade(w); if (say[k]) hata.push('Tekrar: ' + w); say[k] = 1; });
T.HEPSI.forEach(d => T.SEVIYELER.forEach(s => { if (d[s].length < 5) hata.push(`${d.ad}/${s}: en az 5 kelime olmalı`); }));
eksik.filter(w => oyunda.has(w)).forEach(w => hata.push('Sesi yok: ' + w));
fs.readdirSync(path.join(root, 'games/ters-ses/ses')).filter(f => f.endsWith('.mp3') && !say[f.slice(0, -4)]).forEach(f => hata.push('Kullanılmayan ses: ' + f));
if (hata.length) { console.error(hata.join('\n')); process.exit(1); }
console.log(`${oyunda.size} kelime tamam, hepsinin sesi var.${T.HEPSI.length > T.DESTELER.length ? ` ${T.HEPSI.length - T.DESTELER.length} deste ses bekliyor.` : ''}`);

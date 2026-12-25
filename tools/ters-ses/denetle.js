/* Kelime destelerini denetler: tekrar eden kelime, eksik ya da fazla ses dosyası.
 * --eksik: sesi olmayan kelimeleri JSON olarak yazar (seslendir.py bunu kullanır). */
const fs = require('fs'), path = require('path');
const T = require('../../games/ters-ses/kelimeler.js');
const root = path.join(__dirname, '../..');
const all = T.DESTELER.flatMap(d => T.SEVIYELER.flatMap(s => d[s]));
const eksik = all.filter(w => !fs.existsSync(path.join(root, T.dosya(w))));
if (process.argv.includes('--eksik')) { console.log(JSON.stringify(eksik.map(w => [w, T.dosya(w)]))); process.exit(0); }
const hata = [];
const say = {};
all.forEach(w => { const k = T.sade(w); if (say[k]) hata.push('Tekrar: ' + w); say[k] = 1; });
T.DESTELER.forEach(d => T.SEVIYELER.forEach(s => { if (d[s].length < 5) hata.push(`${d.ad}/${s}: en az 5 kelime olmalı`); }));
eksik.forEach(w => hata.push('Sesi yok: ' + w));
fs.readdirSync(path.join(root, 'games/ters-ses/ses')).filter(f => f.endsWith('.mp3') && !say[f.slice(0, -4)]).forEach(f => hata.push('Kullanılmayan ses: ' + f));
if (hata.length) { console.error(hata.join('\n')); process.exit(1); }
console.log(`${all.length} kelime tamam, hepsinin sesi var.`);

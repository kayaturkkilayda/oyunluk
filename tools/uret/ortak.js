/* Üreticilerin ortak kodu: tohumlu rastgelelik ve Türkçe ekler. */
'use strict';
const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, r) => a[Math.floor(r() * a.length)];
const alt = s => s.toLocaleLowerCase('tr');
const altIlk = s => alt(s[0]) + s.slice(1);
const sonUnlu = s => [...alt(s)].reverse().find(c => 'aeıioöuüâîû'.includes(c));
const kalin = s => 'aıouâû'.includes(sonUnlu(s));
const unluMu = c => 'aeıioöuüâîû'.includes(alt(c));
// bulunma hâli: "Yatak odası" -> "yatak odasında", "Mutfak" -> "mutfakta". Birden çok kelimeli ve ı/i/u/ü ile bitenler tamlama sayılır.
function de(ad) {
  const s = alt(ad), son = s[s.length - 1], a = kalin(s) ? 'a' : 'e';
  if (s.includes(' ') && 'ıiuü'.includes(son)) return s + 'nd' + a;
  return s + ('fstkçşhp'.includes(son) ? 't' : 'd') + a;
}
// tamlayan: "Selin" -> "Selin'in"
function in_(ad) {
  const u = sonUnlu(ad), e = { a: 'ı', ı: 'ı', â: 'ı', e: 'i', i: 'i', î: 'i', o: 'u', u: 'u', û: 'u', ö: 'ü', ü: 'ü' }[u];
  return ad + "'" + (unluMu(ad[ad.length - 1]) ? 'n' : '') + e + 'n';
}
const ydi = s => s + (kalin(s) ? 'ydı' : 'ydi'); // bulunma hâlinden sonra
module.exports = { rng, shuffle, pick, alt, altIlk, de, in_, ydi };

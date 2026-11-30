/*
 * Düzenle — yılbaşı bölümü: süs kutusu.
 * art.js'ten sonra, game.js'ten önce yüklenir. Kendi eşyalarını ve bölümünü DuzenleData'ya ekler,
 * böylece art.js'e dokunmadan yılbaşı bölümü gelir. Bölüm haritada en üstte ve baştan açık (yb: true).
 */
(function () {
  'use strict';
  const DZ = window.DuzenleData;
  if (!DZ) return;

  const R = (x, y, w, h, r, fill, ex = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${ex}/>`;
  const C = (cx, cy, r, fill, ex = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${ex}/>`;
  const E = (cx, cy, rx, ry, fill, ex = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${ex}/>`;
  const P = (d, fill, ex = '') => `<path d="${d}" fill="${fill}" ${ex}/>`;
  const L = (d, stroke, w, ex = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${ex}/>`;
  const EDGE = 'stroke="#4a2c3f" stroke-opacity=".22" stroke-width="1.5"';
  const GLOSS = 'url(#dz-gloss)', DOME = 'url(#dz-dome)', GOLD = 'url(#dz-gold)', TOP = 'url(#dz-topshine)', CYL = 'url(#dz-cyl)';

  const star = (r1, r2, cy = 0) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? r2 : r1; d += (i ? 'L' : 'M') + (Math.cos(a) * r).toFixed(1) + ' ' + (cy + Math.sin(a) * r).toFixed(1); } return d + 'Z'; };

  Object.assign(DZ.ITEMS, {
    bauble: { // yılbaşı topu
      round: true, w: 58, h: 70,
      draw: v => `
        ${R(-8, -35, 16, 10, 3, GOLD, EDGE)}${L('M-4 -35 Q0 -42 4 -35', '#b3842b', 2)}
        ${C(0, 6, 28, v.color, EDGE)}
        ${L('M-26 0 Q0 12 26 0', v.band, 5, 'stroke-opacity=".9"')}${L('M-22 18 Q0 28 22 18', v.band, 3, 'stroke-opacity=".7"')}
        ${C(0, 6, 28, GLOSS)}${C(0, 6, 28, DOME)}`,
    },
    xstar: { // yıldız süs
      round: true, w: 66, h: 66,
      draw: v => `${P(star(32, 14, 2), v.color, EDGE)}${P(star(32, 14, 2), GLOSS)}${P(star(14, 6, 2), '#fff', 'fill-opacity=".35"')}`,
    },
    candycane: { // baston şeker
      w: 36, h: 104,
      draw: v => `
        ${L('M4 48 V-26 A12 12 0 0 0 -20 -26 V-18', '#fff', 13)}
        ${L('M4 48 V-26 A12 12 0 0 0 -20 -26 V-18', v.color, 13, 'stroke-dasharray="7 9"')}
        ${L('M4 48 V-26 A12 12 0 0 0 -20 -26 V-18', '#4a2c3f', 13, 'stroke-opacity=".08"')}
        ${L('M1 44 V-26', '#fff', 3, 'stroke-opacity=".55"')}`,
    },
    bell: { // çan
      w: 56, h: 62,
      draw: v => `
        ${P('M-24 18 C-24 -2 -18 -22 0 -22 C18 -22 24 -2 24 18 L28 22 H-28 Z', GOLD, EDGE)}
        ${P('M-24 18 C-24 -2 -18 -22 0 -22 C18 -22 24 -2 24 18 L28 22 H-28 Z', CYL)}
        ${C(0, 25, 6, '#b3842b')}
        ${E(-9, -30, 10, 6, v.bow, 'transform="rotate(-25 -9 -30)"')}${E(9, -30, 10, 6, v.bow, 'transform="rotate(25 9 -30)"')}${C(0, -28, 4.5, v.bow)}`,
    },
    gingerbread: { // zencefilli kurabiye adam
      w: 62, h: 76,
      draw: () => `
        ${P('M0 -36 C10 -36 14 -28 13 -20 C24 -20 30 -16 29 -9 C28 -3 20 -3 14 -4 L16 14 L24 30 C27 36 18 40 14 34 L0 18 L-14 34 C-18 40 -27 36 -24 30 L-16 14 L-14 -4 C-20 -3 -28 -3 -29 -9 C-30 -16 -24 -20 -13 -20 C-14 -28 -10 -36 0 -36 Z', '#d9955b', EDGE)}
        ${L('M-22 -12 Q-20 -8 -18 -12 M18 -12 Q20 -8 22 -12 M-17 28 Q-15 32 -13 28 M13 28 Q15 32 17 28', '#fff', 2.2)}
        ${C(-4, -27, 2, '#4a2c3f')}${C(4, -27, 2, '#4a2c3f')}${L('M-4 -22 Q0 -19 4 -22', '#4a2c3f', 1.8)}
        ${C(0, -8, 3, '#ec6a7d')}${C(0, 2, 3, '#8fd6b4')}${C(0, 12, 3, '#ffd66b')}`,
    },
    minigift: { // küçük hediye
      w: 58, h: 60,
      draw: v => `
        ${R(-24, -10, 48, 36, 5, v.color, EDGE)}${R(-27, -20, 54, 13, 4, v.color, EDGE)}${R(-27, -20, 54, 6, 3, TOP)}
        ${R(-5, -20, 10, 46, 0, v.ribbon)}
        ${E(-10, -25, 10, 6, v.ribbon, 'transform="rotate(-20 -10 -25)"')}${E(10, -25, 10, 6, v.ribbon, 'transform="rotate(20 10 -25)"')}${C(0, -23, 4, v.ribbon)}`,
    },
    snowflake: { // kar tanesi süsü
      round: true, w: 62, h: 62,
      draw: v => `
        ${C(0, 0, 29, '#fff', 'fill-opacity=".001"')}
        ${[0, 60, 120].map(a => `<g transform="rotate(${a})">${L('M0 -27 V27', v.color, 5)}${L('M-8 -20 L0 -13 L8 -20 M-8 20 L0 13 L8 20', v.color, 4)}</g>`).join('')}
        ${C(0, 0, 6, '#fff', EDGE)}`,
    },
    pinecone: { // çam kozalağı
      round: true, w: 40, h: 60,
      draw: () => `
        ${E(0, 4, 17, 25, '#a8714a', EDGE)}
        ${[-14, -6, 2, 10, 18].map((y, i) => [-8, 0, 8].map(x => E(x + (i % 2 ? 4 : 0) - 2, y, 6, 4.5, '#c98c5e', 'stroke="#7d4f31" stroke-opacity=".4"')).join('')).join('')}
        ${E(0, 4, 17, 25, DOME)}${P('M-6 -22 L-12 -30 M6 -22 L12 -30', 'none', 'stroke="#5f9e7c" stroke-width="4" stroke-linecap="round"')}`,
    },
    xlight: { // ışık ampulü
      w: 26, h: 46,
      draw: v => `${R(-6, -21, 12, 11, 2, '#8a8f99', EDGE)}${P('M-9 -10 C-12 4 -10 22 0 22 C10 22 12 4 9 -10 Z', v.color, EDGE)}${P('M-9 -10 C-12 4 -10 22 0 22 C10 22 12 4 9 -10 Z', GLOSS)}`,
    },
  });

  // süs kutusu: kırmızı kadife iç, altın kenarlı karton kutu (üstten görünüm)
  function ornamentBox(W, H) {
    return `
      ${R(18, 24, W - 36, H - 30, 30, '#3b2340', 'fill-opacity=".25" filter="url(#dz-cont)"')}
      ${R(10, 0, W - 20, H - 40, 30, '#f7c6cf', EDGE)}
      ${R(10, 0, W - 20, 60, 30, TOP)}
      ${R(32, 22, W - 64, H - 84, 18, '#e46d7f')}
      ${R(40, 32, W - 80, H - 100, 14, '#f9dce1')}
      ${R(40, 32, W - 80, H - 100, 14, 'url(#dz-dots)')}
      ${R(40, 32, W - 80, 16, 8, '#000', 'fill-opacity=".07"')}
      ${R(0, H - 62, W, 62, 18, '#f39aaa', EDGE)}
      ${R(0, H - 62, W, 24, 12, TOP)}
      ${[60, 160, 260, 360, 460, 560, 640].map((x, i) => `<g transform="translate(${x} ${H - 31})">${P(star(9, 4), i % 2 ? '#fff' : '#ffd66b')}</g>`).join('')}
      ${R(W / 2 - 54, H - 44, 108, 22, 11, '#fff', EDGE)}
      <text x="${W / 2}" y="${H - 28}" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="14" fill="#c9455a">Mutlu Yıllar</text>`;
  }

  const B = ['#f48ca0', '#9fc2ea', '#ffd66b', '#8fd6b4', '#c8a8ef'];
  DZ.LEVELS.push({
    id: 'yb-sus-kutusu', name: 'Yılbaşı Süs Kutusu', short: 'Toplar, yıldızlar, şekerler', yb: true,
    W: 700, H: 520, target: 160,
    table: { a: '#e3eefa', b: '#d8e6f6', line: '#c6d8ee', grain: '#cbdcf0' },
    slotColor: '#f2b6c1',
    container: () => ornamentBox(700, 520),
    slots: [
      { k: 'bauble', v: { color: B[0], band: '#fff' }, x: 92, y: 88 },
      { k: 'bauble', v: { color: B[1], band: '#fff' }, x: 166, y: 88 },
      { k: 'bauble', v: { color: B[2], band: '#fff' }, x: 240, y: 88 },
      { k: 'bauble', v: { color: B[3], band: '#fff' }, x: 314, y: 88 },
      { k: 'bauble', v: { color: B[4], band: '#fff' }, x: 388, y: 88 },
      { k: 'xstar', v: { color: '#ffd66b' }, x: 480, y: 86 },
      { k: 'xstar', v: { color: '#fbe7a6' }, x: 562, y: 86 },
      { k: 'pinecone', v: {}, x: 628, y: 92 },
      { k: 'candycane', v: { color: '#e5485f' }, x: 82, y: 224 },
      { k: 'candycane', v: { color: '#5fb98d' }, x: 128, y: 224 },
      { k: 'candycane', v: { color: '#e5485f' }, x: 174, y: 224 },
      { k: 'bell', v: { bow: '#e5485f' }, x: 246, y: 214 },
      { k: 'bell', v: { bow: '#5fb98d' }, x: 316, y: 214 },
      { k: 'gingerbread', v: {}, x: 394, y: 218 },
      { k: 'gingerbread', v: {}, x: 468, y: 218 },
      { k: 'snowflake', v: { color: '#9fc2ea' }, x: 548, y: 214 },
      { k: 'snowflake', v: { color: '#c8a8ef' }, x: 622, y: 214 },
      { k: 'minigift', v: { color: '#f48ca0', ribbon: '#fff3c4' }, x: 92, y: 376 },
      { k: 'minigift', v: { color: '#9fc2ea', ribbon: '#ec6a7d' }, x: 166, y: 376 },
      { k: 'minigift', v: { color: '#c8a8ef', ribbon: '#ffd66b' }, x: 240, y: 376 },
      { k: 'xlight', v: { color: '#f48ca0' }, x: 300, y: 380 },
      { k: 'xlight', v: { color: '#ffd66b' }, x: 336, y: 380 },
      { k: 'xlight', v: { color: '#8fd6b4' }, x: 372, y: 380 },
      { k: 'xlight', v: { color: '#9fc2ea' }, x: 408, y: 380 },
      { k: 'pinecone', v: {}, x: 462, y: 380 },
      { k: 'bauble', v: { color: '#e5485f', band: '#ffd66b' }, x: 524, y: 380 },
      { k: 'bauble', v: { color: '#5fb98d', band: '#ffd66b' }, x: 596, y: 380 },
    ],
  });
})();

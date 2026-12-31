/*
 * Düzenle — 50 bölümlük ek paket. yeni.js ve yilbasi.js'ten sonra, game.js'ten önce yüklenir (yılbaşı eşyalarını da kullanır).
 * Bölümler BOLUM metninden kurulur: "başlık | kısa açıklama | kap | renk | eşyalar" ; ikinci çekmece için "// ad: eşyalar".
 * Eşyalar "tür*adet" diye yazılır; yerleri yerlestir() hesaplar (satır satır, boyuna göre). Denetim: node tools/check-duzenle.js
 */
(function () {
  'use strict';
  const DZ = window.DuzenleData;
  if (!DZ || !DZ.kit) return;
  const { R, C, E, P, L, S, RS, heart, box, drawer, crateBox, EDGE, GLOSS, DOME, GOLD, SILVER, TOP } = DZ.kit;
  const yildiz = (x, y, r, f, ex = '') => P('M' + [...Array(10)].map((_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .45 : r; return (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1); }).join(' L') + ' Z', f, ex);
  const goz = (x, y, r = 2.6) => C(x, y, r, '#4a2c3f') + C(x - r * .3, y - r * .3, r * .35, '#fff');

  Object.assign(DZ.ITEMS, {
    // --- müzik
    guitar: { w: 76, h: 196, draw: v => `${RS(-6, -92, 12, 100, 3, '#c99a6a')}${RS(-11, -97, 22, 26, 6, '#a87850')}${[-90, -80].map(y => C(-13, y, 3, SILVER) + C(13, y, 3, SILVER)).join('')}${S('M0 -8 C22 -14 30 8 22 24 C44 40 38 94 0 95 C-38 94 -44 40 -22 24 C-30 8 -22 -14 0 -8 Z', v.color)}${C(0, 38, 12, '#6d4a3a')}${R(-14, 68, 28, 6, 3, '#6d4a3a')}${[-3, 0, 3].map(x => R(x - .4, -74, .9, 144, 0, '#fffaf5')).join('')}` },
    drum: { w: 96, h: 78, draw: v => `${S('M-46 -22 V22 C-46 42 46 42 46 22 V-22 Z', v.color)}${L('M-44 -10 L-24 28 L-4 -8 L16 32 L36 -10 L44 20', '#fff', 3, 'stroke-opacity=".8"')}${E(0, -22, 46, 15, '#fffaf5', EDGE)}${E(0, -22, 38, 11, '#f7ead6')}` },
    trumpet: { w: 146, h: 58, draw: () => `${L('M-66 -8 H36', '#e6b84c', 8)}${R(-34, -8, 58, 28, 13, 'none', 'stroke="#e6b84c" stroke-width="7"')}${S('M30 -12 C46 -12 58 -20 70 -27 V12 C58 4 46 -4 30 -4 Z', GOLD, TOP)}${[-18, -4, 10].map(x => R(x - 4, -24, 8, 40, 3, GOLD, EDGE) + C(x, -25, 4, '#fffaf5', EDGE)).join('')}${R(-72, -13, 9, 11, 3, SILVER, EDGE)}` },
    xylophone: { w: 128, h: 74, draw: () => `${P('M-62 -20 L62 -10 V-4 L-62 -14 Z M-62 20 L62 10 V4 L-62 14 Z', '#c99a6a')}${['#f58aa6', '#ffb36b', '#ffe08a', '#8fd6a6', '#7fc8ee', '#c3a6ee'].map((c, i) => R(-60 + i * 21, -36 + i * 3, 16, 72 - i * 6, 6, c, EDGE) + C(-52 + i * 21, -25 + i * 2.4, 2, '#fff') + C(-52 + i * 21, 25 - i * 2.4, 2, '#fff')).join('')}` },
    maracas: { w: 46, h: 122, draw: v => `${RS(-5, -10, 10, 70, 5, '#e8bd8a')}${E(0, -32, 21, 28, v.color, EDGE)}${L('M-19 -38 L-8 -30 L2 -38 L12 -30 L20 -36', '#fff', 3)}${E(0, -32, 21, 28, GLOSS)}` },
    // --- deniz
    shell: { w: 66, h: 60, draw: v => `${S('M0 28 C-10 28 -12 22 -16 18 C-38 6 -34 -26 0 -29 C34 -26 38 6 16 18 C12 22 10 28 0 28 Z', v.color, TOP)}${[-20, -10, 0, 10, 20].map(x => L(`M0 20 Q${x * .8} 0 ${x} ${-24 + Math.abs(x) * .3}`, '#fff', 2.5, 'stroke-opacity=".7"')).join('')}` },
    starfish: { w: 74, h: 72, round: true, draw: v => `${yildiz(0, 2, 36, v.color, `stroke="${v.color}" stroke-width="8" stroke-linejoin="round"`)}${[0, 1, 2, 3, 4].map(i => { const a = i * 1.2566 - 1.5708; return C(Math.cos(a) * 14, 2 + Math.sin(a) * 14, 2.4, '#fff') + C(Math.cos(a) * 24, 2 + Math.sin(a) * 24, 1.8, '#fff'); }).join('')}${goz(-5, 0)}${goz(5, 0)}` },
    fish: { w: 98, h: 56, draw: v => `${S('M22 0 L46 -22 C42 -6 42 6 46 22 Z', v.b, TOP)}${S('M-46 0 C-34 -30 8 -32 28 0 C8 32 -34 30 -46 0 Z', v.a, TOP)}${[-6, 6].map(x => L(`M${x} -14 Q${x + 8} 0 ${x} 14`, '#fff', 3, 'stroke-opacity=".7"')).join('')}${goz(-28, -4, 3.6)}` },
    bucket: { w: 84, h: 86, draw: v => `${L('M-34 -22 C-34 -52 34 -52 34 -22', '#fffaf5', 5)}${S('M-38 -22 H38 L28 40 H-28 Z', v.color)}${R(-41, -28, 82, 14, 6, v.color, EDGE)}${yildiz(0, 14, 14, '#fff')}` },
    shovel: { w: 46, h: 138, draw: v => `${RS(-5, -46, 10, 66, 4, v.color)}${R(-16, -66, 32, 24, 11, 'none', `stroke="${v.color}" stroke-width="7"`)}${S('M-20 14 H20 V44 C20 62 0 67 0 67 C0 67 -20 62 -20 44 Z', v.color)}` },
    // --- mutfak
    pot: { w: 128, h: 84, draw: v => `${R(-62, -8, 124, 13, 6, '#6d5a78')}${RS(-46, -20, 92, 58, 14, v.color)}${E(0, -20, 48, 9, v.color, EDGE)}${E(0, -24, 42, 7, '#fff', 'fill-opacity=".4"')}${C(0, -34, 6, '#6d5a78')}${heart(0, 12, 1.2, '#fff')}` },
    pan: { w: 168, h: 88, draw: v => `${RS(30, -8, 52, 16, 8, v.color)}${C(-40, 0, 42, v.color, EDGE)}${C(-40, 0, 34, '#5b4a62')}${C(-40, 0, 34, GLOSS)}${C(74, 0, 3, '#fff')}` },
    honeyjar: { w: 64, h: 82, draw: () => `${RS(-28, -24, 56, 63, 16, '#ffc04d')}${RS(-24, -39, 48, 18, 6, '#fffaf5')}${R(-22, -6, 44, 28, 6, '#fffaf5')}${E(0, 8, 9, 7, '#ffd36b')}${R(-3, 1.5, 3, 13, 1, '#6d4a3a')}${R(3, 2, 3, 12, 1, '#6d4a3a')}${E(-3, 0, 5, 3, '#cfe8f7')}` },
    mitten: { w: 84, h: 104, draw: v => `${S('M-22 24 V-22 C-22 -56 24 -56 24 -22 V-6 C30 -18 44 -10 38 2 L24 24 Z', v.color)}${RS(-26, 22, 54, 26, 7, '#fffaf5')}${heart(0, -10, 1.3, '#fff')}` },
    // --- spor
    tennisball: { w: 50, h: 50, round: true, draw: () => `${C(0, 0, 24, '#dcec6a', EDGE)}${L('M-17 -16 Q-4 0 -17 16 M17 -16 Q4 0 17 16', '#fff', 3)}${C(0, 0, 24, DOME)}` },
    basketball: { w: 82, h: 82, round: true, draw: () => `${C(0, 0, 40, '#f2a15c', EDGE)}${L('M-40 0 H40 M0 -40 V40 M-28 -28 Q-8 0 -28 28 M28 -28 Q8 0 28 28', '#7a4a34', 2.6)}${C(0, 0, 40, DOME)}` },
    racket: { w: 84, h: 186, draw: v => `${RS(-7, 22, 14, 70, 6, v.color)}${E(0, -34, 36, 54, '#fffaf5', `fill-opacity=".45" stroke="${v.color}" stroke-width="8"`)}${[-20, -10, 0, 10, 20].map(x => R(x - .6, -78 + Math.abs(x), 1.2, 88 - Math.abs(x) * 2, 0, '#b8a8b8')).join('')}${[-62, -48, -34, -20, -6].map(y => R(-28 + Math.abs(y + 34) * .3, y, 56 - Math.abs(y + 34) * .6, 1.2, 0, '#b8a8b8')).join('')}` },
    dumbbell: { w: 116, h: 54, draw: v => `${R(-34, -6, 68, 12, 4, SILVER, EDGE)}${[-1, 1].map(k => RS(k < 0 ? -56 : 40, -18, 16, 36, 6, v.color) + RS(k < 0 ? -44 : 26, -25, 18, 50, 7, v.color)).join('')}` },
    medal: { w: 58, h: 104, draw: v => `${P('M-24 -50 H-6 L10 2 H-6 Z', v.color, EDGE)}${P('M24 -50 H6 L-10 2 H6 Z', v.color, EDGE)}${C(0, 24, 26, GOLD, EDGE)}${C(0, 24, 19, '#ffe48f')}${yildiz(0, 24, 13, '#e6a93c')}` },
    trophy: { w: 92, h: 104, draw: () => `${L('M-26 -38 C-50 -38 -44 -4 -20 -4 M26 -38 C50 -38 44 -4 20 -4', '#e6b84c', 7)}${S('M-28 -48 H28 C28 -12 16 6 0 8 C-16 6 -28 -12 -28 -48 Z', GOLD, TOP)}${R(-5, 6, 10, 18, 2, GOLD, EDGE)}${RS(-24, 24, 48, 25, 5, '#a87850')}${yildiz(0, -24, 12, '#fffaf5')}` },
    whistle: { w: 74, h: 52, draw: v => `${S('M-34 -22 H34 V-4 H12 C14 14 2 24 -12 24 C-30 24 -36 8 -34 -4 Z', v.color)}${C(-12, 4, 11, '#fffaf5', EDGE)}${C(-12, 4, 5, v.color)}` },
    // --- şeker
    candy: { w: 72, h: 38, draw: v => `${P('M-16 0 L-35 -16 L-31 0 L-35 16 Z M16 0 L35 -16 L31 0 L35 16 Z', v.color, EDGE)}${E(0, 0, 21, 17, v.color, EDGE)}${L('M-8 -13 Q2 0 -8 13 M6 -14 Q15 0 6 14', '#fff', 4)}${E(0, 0, 21, 17, GLOSS)}` },
    lollipop: { w: 56, h: 134, draw: v => `${R(-3, -14, 6, 80, 3, '#fffaf5', EDGE)}${C(0, -38, 27, v.color, EDGE)}${L('M0 -38 C6 -46 14 -36 6 -28 C-6 -20 -20 -34 -12 -48 C-2 -62 22 -54 20 -34', '#fff', 5)}${C(0, -38, 27, GLOSS)}` },
    macaron: { w: 60, h: 46, draw: v => `${S('M-28 -4 C-28 -30 28 -30 28 -4 Z', v.color, TOP)}${R(-26, -5, 52, 10, 4, '#fffaf5')}${S('M-28 5 H28 C28 26 -28 26 -28 5 Z', v.color, TOP)}` },
    icecream: { w: 62, h: 122, draw: v => `${S('M-22 -6 H22 L0 60 Z', '#e8b878')}${L('M-14 0 L6 36 M0 -4 L12 18 M14 0 L-6 36 M0 -4 L-12 18', '#c8925a', 1.8)}${C(0, -28, 27, v.a, EDGE)}${P('M-28 -20 C-24 2 -14 -8 -8 -2 C0 6 6 -8 14 -2 C22 4 28 -8 28 -20 Z', v.a)}${C(0, -52, 7, '#ef5a6a')}${C(0, -28, 27, GLOSS)}` },
    cookie: { w: 64, h: 64, round: true, draw: () => `${C(0, 0, 31, '#e0ac72', EDGE)}${[[-12, -12], [8, -16], [16, 4], [-2, 2], [-16, 10], [6, 18]].map(([x, y]) => C(x, y, 4.6, '#7a4a34')).join('')}${C(0, 0, 31, GLOSS)}` },
    // --- sihir ve masal
    potion: { w: 66, h: 98, draw: v => `${RS(-9, -48, 18, 14, 4, '#c99a6a')}${S('M-9 -34 H9 V-16 C40 -4 38 46 0 47 C-38 46 -40 -4 -9 -16 Z', '#eef7fb')}${P('M-29 12 Q-14 4 0 12 T29 12 C30 34 18 44 0 44 C-18 44 -30 34 -29 12 Z', v.color)}${C(-8, 26, 4, '#fff', 'fill-opacity=".7"')}${C(9, 32, 3, '#fff', 'fill-opacity=".7"')}${C(4, 20, 2.4, '#fff', 'fill-opacity=".7"')}` },
    wand: { w: 48, h: 164, draw: v => `${RS(-5, -40, 10, 120, 5, v.color)}${R(-5, 60, 10, 20, 5, '#fffaf5')}${yildiz(0, -56, 24, '#ffd36b', EDGE)}${yildiz(0, -56, 24, TOP)}` },
    key: { w: 48, h: 116, draw: v => `${R(-5, -14, 10, 68, 3, v.metal, EDGE)}${P('M4 28 H20 V38 H4 Z M4 44 H16 V54 H4 Z', v.metal, EDGE)}${C(0, -34, 17, 'none', `stroke="${v.ring}" stroke-width="10"`)}` },
    candle: { w: 44, h: 106, draw: v => `${P('M0 -52 C10 -38 8 -28 0 -28 C-8 -28 -10 -38 0 -52 Z', '#ffc04d')}${P('M0 -42 C5 -35 4 -30 0 -30 C-4 -30 -5 -35 0 -42 Z', '#fff3c4')}${L('M0 -28 V-20', '#4a2c3f', 2)}${RS(-15, -20, 30, 62, 5, v.color)}${E(0, 44, 21, 7, GOLD, EDGE)}` },
    crystal: { w: 86, h: 98, draw: () => `${S('M-28 30 H28 L36 48 H-36 Z', '#a87850')}${C(0, -8, 40, '#d9c6f7', EDGE)}${P('M-26 2 Q-8 -14 4 2 T28 -2 C24 18 10 28 0 28 C-12 28 -24 18 -26 2 Z', '#b79bea')}${yildiz(-8, -22, 7, '#fff')}${yildiz(14, -14, 5, '#fff')}${C(0, -8, 40, GLOSS)}` },
    crown: { w: 100, h: 66, draw: v => `${S('M-46 -22 L-24 0 L0 -30 L24 0 L46 -22 L38 30 H-38 Z', GOLD, TOP)}${[-46, 0, 46].map((x, i) => C(x, i === 1 ? -30 : -22, 4.5, v.gem, EDGE)).join('')}${[-20, 0, 20].map(x => C(x, 18, 5, v.gem, EDGE)).join('')}` },
    // --- teknoloji ve oyun
    gamepad: { w: 118, h: 76, draw: v => `${S('M-36 -32 H36 C58 -32 62 34 46 36 C34 38 28 18 18 18 H-18 C-28 18 -34 38 -46 36 C-62 34 -58 -32 -36 -32 Z', v.color)}${R(-38, -13, 22, 7, 2, '#fffaf5')}${R(-30.5, -20.5, 7, 22, 2, '#fffaf5')}${C(24, -16, 5, '#f58aa6')}${C(36, -8, 5, '#7fc8ee')}${C(24, 0, 5, '#8fd6a6')}${C(12, -8, 5, '#ffd36b')}` },
    cassette: { w: 100, h: 66, draw: v => `${RS(-48, -31, 96, 62, 8, v.color)}${R(-38, -23, 76, 34, 5, '#fffaf5')}${R(-24, -9, 48, 16, 8, '#6d5a78')}${[-14, 14].map(x => C(x, -1, 6, '#fffaf5')).join('')}${R(-28, -19, 56, 4, 2, v.color)}${P('M-24 31 L-18 18 H18 L24 31 Z', '#fff', 'fill-opacity=".5"')}` },
    dice: { w: 44, h: 44, draw: v => `${RS(-21, -21, 42, 42, 9, v.color)}${[[-10, -10], [10, 10], [0, 0], [10, -10], [-10, 10]].map(([x, y]) => C(x, y, 3.8, '#fff')).join('')}` },
    // --- evcil hayvan
    petbowl: { w: 100, h: 48, draw: v => `${E(0, -10, 34, 12, '#c99a6a')}${S('M-40 -12 H40 L48 20 H-48 Z', v.color)}${heart(0, 6, 1, '#fff')}` },
    bone: { w: 84, h: 38, draw: () => S('M-24 -7 C-26 -22 -44 -16 -38 -2 C-46 12 -28 22 -24 7 H24 C28 22 46 12 38 -2 C44 -16 26 -22 24 -7 Z', '#fff6ea') },
    mouse: { w: 78, h: 44, draw: v => `${L('M22 6 C36 14 30 -12 37 -10', '#f58aa6', 4)}${S('M-37 10 C-30 -20 20 -28 26 6 C26 20 -30 20 -37 10 Z', v.color)}${C(-10, -13, 8, '#ffd9e3', EDGE)}${goz(-24, 2)}` },
    collar: { w: 88, h: 88, round: true, draw: v => `<circle cx="0" cy="-2" r="34" fill="none" stroke="${v.color}" stroke-width="12"/>${[0, 1, 2, 3, 4, 5].map(i => C(Math.cos(i * 1.05 + .5) * 34, -2 + Math.sin(i * 1.05 + .5) * 34, 2.6, '#fff')).join('')}${C(0, 34, 9, GOLD, EDGE)}` },
    // --- uzay
    rocket: { w: 70, h: 124, draw: v => `${P('M-10 40 L0 61 L10 40 Z', '#ffb36b')}${S('M-16 14 L-33 42 L-14 36 Z M16 14 L33 42 L14 36 Z', v.color, TOP)}${S('M0 -61 C24 -38 22 12 14 40 H-14 C-22 12 -24 -38 0 -61 Z', '#fffaf5')}${P('M0 -61 C10 -51 15 -40 17 -30 H-17 C-15 -40 -10 -51 0 -61 Z', v.color)}${C(0, -8, 9, '#7fc8ee', EDGE)}` },
    planet: { w: 104, h: 68, draw: v => `${C(0, 0, 30, v.color, EDGE)}${P('M-28 -8 Q0 2 28 -10 V0 Q0 12 -29 4 Z', '#fff', 'fill-opacity=".45"')}${C(0, 0, 30, DOME)}<ellipse cx="0" cy="2" rx="49" ry="13" fill="none" stroke="${v.ring}" stroke-width="6" transform="rotate(-12)" stroke-dasharray="104 62" stroke-dashoffset="-2"/>` },
    // --- posta
    envelope: { w: 98, h: 66, draw: v => `${RS(-47, -31, 94, 62, 5, v.color)}${L('M-44 -27 L0 6 L44 -27', '#fff', 3.5)}${heart(0, 4, 1.1, '#f27a9b')}` },
    stamp: { w: 52, h: 60, draw: v => `${R(-24, -28, 48, 56, 2, '#fffaf5', 'stroke="#d8c8cc" stroke-width="3" stroke-dasharray="3 3"')}${R(-18, -22, 36, 44, 2, v.color)}${C(0, -2, 10, '#fff', 'fill-opacity=".75"')}${heart(0, -2, .8, v.color)}` },
    leaf: { w: 56, h: 78, draw: v => `${S('M0 -37 C30 -18 28 18 0 28 C-28 18 -30 -18 0 -37 Z', v.color, TOP)}${L('M0 -26 V37 M0 -6 L13 -16 M0 -6 L-13 -16 M0 12 L14 2 M0 12 L-14 2', '#fff', 2.4, 'stroke-opacity=".8"')}` },
    umbrella: { w: 48, h: 188, draw: v => `${L('M0 60 V80 C0 94 18 94 18 80', '#a87850', 7)}${S('M0 -92 C6 -60 22 10 16 62 H-16 C-22 10 -6 -60 0 -92 Z', v.color)}${L('M0 -80 C2 -40 6 20 5 60 M0 -80 C-2 -40 -6 20 -5 60', '#fff', 2.4, 'stroke-opacity=".7"')}${R(-18, 26, 36, 9, 4, '#fffaf5')}` },
  });

  // ---------------------------------------------------------------- renk çeşitleri
  const PAL = ['#f58aa6', '#7fc8ee', '#8fd6a6', '#ffb36b', '#c3a6ee', '#ffd36b', '#9fdcc8', '#f7a1b4', '#9ec9f5', '#f7a77a'];
  const YENI = {
    fish: i => ({ a: PAL[(i * 3) % 10], b: PAL[(i * 3 + 4) % 10] }), icecream: i => ({ a: ['#ffd9e3', '#fff3d6', '#cfeee4', '#c9a58a', '#e6dcfb'][i % 5] }),
    key: i => (i % 2 ? { metal: SILVER, ring: '#b8c4ce' } : { metal: GOLD, ring: '#e6b84c' }), crown: i => ({ gem: PAL[i % 10] }), planet: i => ({ color: PAL[(i * 3 + 3) % 10], ring: PAL[(i * 3 + 5) % 10] }),
    macaron: i => ({ color: ['#f7c0cf', '#cfeee4', '#e6dcfb', '#ffe9b0', '#f3c9a6', '#c9e3f7'][i % 6] }), potion: i => ({ color: PAL[(i * 3) % 10] }), leaf: i => ({ color: ['#e8a05c', '#8fc88a', '#e0705c', '#f2c45c'][i % 4] }), mouse: i => ({ color: ['#c9b8d8', '#e8d2b8', '#b8c8d8'][i % 3] }),
  };
  const cesit = {}; // önceki bölümlerde kullanılan çeşitler
  DZ.LEVELS.forEach(l => (l.drawers || [l]).forEach(d => d.slots.forEach(s => { const a = cesit[s.k] = cesit[s.k] || []; if (!a.some(x => JSON.stringify(x) === JSON.stringify(s.v))) a.push(s.v); })));
  const v_ = (k, i) => YENI[k] ? YENI[k](i) : cesit[k] ? cesit[k][i % cesit[k].length] : { color: PAL[(i * 3) % 10] };

  // ---------------------------------------------------------------- otomatik yerleşim
  const ARA = 14; // bölmeler arası (bölme = eşya + 10)
  function yerlestir(liste, X, Y, W, H) {
    const it = []; const say = {};
    liste.trim().split(/\s+/).forEach(p => { const [k, n] = p.split('*'); if (!DZ.ITEMS[k]) throw new Error('eşya yok: ' + k); for (let i = 0; i < (+n || 1); i++) { say[k] = (say[k] || 0) + 1; it.push({ k, v: v_(k, say[k] - 1), w: DZ.ITEMS[k].w, h: DZ.ITEMS[k].h, r: 0 }); } });
    let best = null;
    // uzun eşyaları yatırarak da dener; en az yer kaplayan düzeni seçer
    for (const yat of [999, 170, 140, 110]) for (const oran of [1, .92, .84]) for (const kume of [0, 1]) {
      const a = it.map(o => (o.h > yat && o.h > o.w && !DZ.ITEMS[o.k].round ? { ...o, w: o.h, h: o.w, r: 90 } : { ...o }));
      const enk = {}; a.forEach(o => { enk[o.k] = Math.max(enk[o.k] || 0, o.h); });
      a.sort((p, q) => q.h - p.h || (p.k < q.k ? -1 : p.k > q.k ? 1 : 0));
      const sat = [];
      // raf: ilk eşya rafın boyunu belirler; aynı türden kısa eşyalar sütun olarak üst üste konur
      const kul = new Set();
      for (let i = 0; i < a.length; i++) {
        if (kul.has(i)) continue;
        const raf = { h: a[i].h + 10, w: 0, sut: [] };
        for (let j = i; j < a.length; j++) {
          if (kul.has(j)) continue;
          if (raf.w + a[j].w + 10 + (raf.sut.length ? ARA : 0) > W * oran) continue;
          const sutun = [a[j]]; kul.add(j); let hh = a[j].h + 10, ww = a[j].w;
          for (let m = j + 1; m < a.length; m++) if (!kul.has(m) && (kume ? a[m].k === a[j].k : a[m].w <= ww) && a[m].w <= ww && hh + ARA + a[m].h + 10 <= raf.h) { sutun.push(a[m]); kul.add(m); hh += ARA + a[m].h + 10; }
          raf.w += ww + 10 + (raf.sut.length ? ARA : 0); raf.sut.push({ w: ww + 10, h: hh, e: sutun });
        }
        sat.push(raf);
      }
      const top = sat.reduce((s, r) => s + r.h, 0) + ARA * (sat.length - 1);
      if (top > H) continue;
      const bos = sat.reduce((s, r) => s + (W - r.w), 0) + (yat < 999 ? 60 : 0) + (kume ? 0 : 40);
      if (!best || bos < best.bos) best = { bos, sat, top };
    }
    if (!best) { console.error('Düzenle: sığmadı: ' + liste); return []; }
    const out = [], ay = Math.min(26, (H - best.top) / Math.max(1, best.sat.length - 1)); // boşluğu satırlara dağıt
    let y = Y + (H - best.top - ay * (best.sat.length - 1)) / 2;
    for (const r of best.sat) {
      const ax = Math.min(34, (W - r.w) / Math.max(1, r.sut.length - 1)); let x = X + (W - r.w - ax * (r.sut.length - 1)) / 2;
      for (const s of r.sut) {
        const ek = (r.h - s.h) / (s.e.length + 1); let yy = y + ek;
        for (const o of s.e) { out.push(Object.assign({ k: o.k, v: o.v, x: Math.round(x + s.w / 2), y: Math.round(yy + o.h / 2 + 5) }, o.r ? { r: 90 } : null)); yy += o.h + 10 + ARA + ek; if (s.e.length > 1) yy -= 0; }
        x += s.w + ARA + ax;
      }
      y += r.h + ARA + ay;
    }
    return out;
  }

  // ---------------------------------------------------------------- kaplar ve renkler
  function tepsi(W, H, c) {
    return `${R(18, 26, W - 36, H - 30, 60, '#3b2340', 'fill-opacity=".25" filter="url(#dz-cont)"')}
      ${[14, W - 14].map(x => R(x - 22, H / 2 - 62, 44, 124, 20, c.handle, EDGE) + R(x - 9, H / 2 - 40, 18, 80, 9, '#3b2340', 'fill-opacity=".2"')).join('')}
      ${R(0, 0, W, H, 58, c.shell, EDGE)}${R(0, 0, W, 90, 58, TOP)}${R(18, 18, W - 36, H - 36, 44, c.wall)}${R(26, 28, W - 52, H - 54, 38, c.foam)}${R(26, 28, W - 52, H - 54, 38, 'url(#dz-dots)')}`;
  }
  function sepet(W, H, c) {
    return `${R(18, 26, W - 36, H - 30, 46, '#3b2340', 'fill-opacity=".25" filter="url(#dz-cont)"')}
      ${R(0, 0, W, H, 44, '#dcb07c', EDGE)}${R(0, 0, W, H, 44, 'url(#dz-weave)')}${[...Array(Math.floor(W / 34))].map((_, i) => R(12 + i * 34, 4, 17, 18, 6, '#c9965e', 'fill-opacity=".7"') + R(12 + i * 34, H - 22, 17, 18, 6, '#c9965e', 'fill-opacity=".7"')).join('')}
      ${R(24, 24, W - 48, H - 48, 30, c.wall)}${R(31, 33, W - 62, H - 64, 24, c.foam)}${R(31, 33, W - 62, H - 64, 24, 'url(#dz-dots)')}${R(W / 2 - 70, -14, 140, 30, 15, c.shell, EDGE)}`;
  }
  const RENK = { // shell, wall, foam, masa a/b/çizgi, bölme
    pembe: ['#fbc8d6', '#ec9fb5', '#fff1f5', '#fdf0f3', '#f8e2e8', '#eccfd8', '#f5ccd8'], mavi: ['#b4d6f3', '#86b6dd', '#edf6fd', '#eaf1f7', '#dde7f0', '#c9d6e2', '#c0dbf0'],
    yesil: ['#bfe5cc', '#8cc7a2', '#eefaf2', '#edf6ee', '#e0eee2', '#cbdfcf', '#c0e4cd'], lila: ['#d8c9f5', '#b29ce0', '#f6f1fe', '#f3eff8', '#e8e1f1', '#d6cce3', '#dccff3'],
    sari: ['#ffe3a0', '#eec266', '#fffaea', '#fdf6e4', '#f8ecd0', '#ecdbb4', '#f8e0a6'], seftali: ['#ffd2b5', '#eeaa83', '#fff5ee', '#fdf2ea', '#f8e5d8', '#ebd0bf', '#f8d3bc'],
    nane: ['#b8e6e0', '#83c6bd', '#eefaf8', '#eaf6f4', '#dceeeb', '#c5deda', '#bce3dc'], gece: ['#8f9bd0', '#6a76b0', '#e8ebfa', '#e6e8f4', '#d9dcec', '#c3c8de', '#c5cbec'],
  };
  const KAP = {
    cekmece: { W: 700, H: 520, ic: [46, 44, 608, 366], ciz: c => drawer(700, 520, { frame: c[0], wall: c[1], foam: c[2], front: c[0] }) },
    canta: { W: 760, H: 520, ic: [38, 42, 684, 436], ciz: c => box(760, 520, { handle: c[1], shell: c[0], wall: c[1], foam: c[2] }) },
    kasa: { W: 760, H: 520, ic: [42, 44, 676, 432], ciz: () => crateBox(760, 520) },
    tepsi: { W: 760, H: 500, ic: [48, 40, 664, 420], ciz: c => tepsi(760, 500, { handle: c[1], shell: c[0], wall: c[1], foam: c[2] }) },
    sepet: { W: 760, H: 520, ic: [42, 44, 676, 432], ciz: c => sepet(760, 520, { shell: c[0], wall: c[1], foam: c[2] }) },
  };

  const BOLUM = `
Plaj Çantası|Kova, kürek, deniz kabuğu|sepet|sari|bucket*2 shovel*2 shell*4 starfish*3 sunscreen*2 sunglasses flipL flipR
Oyun Gecesi|Zarlar, oyun kolları|canta|lila|gamepad*3 dice*8 cassette*3 headphones water*2 cookie*3
Kedi Köşesi|Mama kabı, fare, yumak|tepsi|seftali|petbowl*2 mouse*4 yarn*4 collar*2 fish*3 ball*2
Şekerci Tezgâhı|Lolipop, bonbon, makaron|tepsi|pembe|lollipop*5 candy*8 macaron*8 cookie*3
Müzik Kutusu|Davul, trompet, marakas|canta|mavi|drum*2 trumpet*2 xylophone*2 maracas*4 whistle*3 cassette*2
Posta Masası|Zarflar, pullar, kalemler|cekmece|sari|envelope*5 stamp*6 pen*3 glue scissors tape*2
Spor Dolabı|Raket, top, dambıl|canta|yesil|racket*2 tennisball*6 basketball*2 dumbbell*3 medal*3 whistle*2
Dondurma Arabası|Külahlar ve reçeller|tepsi|nane|icecream*6 strawberry*6 sprinkles*4 cookie*4 jam*3
Sonbahar Sepeti|Yapraklar, kozalaklar|sepet|seftali|leaf*7 pinecone*6 candle*3 apple*4 mug*2 socks*2
Astronot Çantası|Roketler ve gezegenler|canta|gece|rocket*4 planet*5 xstar*5 water*2 watch glove*2
Çay Saati|Demlik, kurabiye, reçel|tepsi|pembe|teapot mug*4 cookie*5 honeyjar*2 macaron*5 teaspoon*3 lemon*3
Tuval ve Boyalar|Fırçalar, boya kalemleri|cekmece|lila|brush*4 crayon*8 palette pencil*4 eraser*2 sharpener*2
Büyücü Sandığı|İksir, asa, kristal küre|canta|lila|potion*5 wand*3 crystal key*4 candle*3 xstar*3
Yoga Çantası|Havlu, matara, müzik|canta|nane|towel*2 towelRoll*3 water*3 headphones phone dumbbell*2 socks*3 apple*2
Köpek Parkı|Kemik, tasma, top|sepet|mavi|bone*6 collar*3 petbowl*2 tennisball*5 ball*2 brush*2
Hafta Sonu Pikniği|Sandviç, meyve, meyve suyu|sepet|yesil|sandwich*2 juice*3 grapes*2 apple*4 cheese*2 strawberry*5 plates*2 fork*2
Makarna Günü|Tencere, tava, baharat|cekmece|seftali|pot pan spice*5 pasta*2 ladle ketchup*2 egg*4
Kış Çantası|Eldiven, termos, çorap|canta|mavi|mitten*3 socks*4 glove*2 booties*2 thermos*2 snowflake*5 cream*2
Bahçıvan Rafı|Saksı, tohum, çapa|kasa|yesil|flowerpot*3 seeds*5 trowel*2 handfork*2 glove*2 sprout*4 leaf*2
Terzi Çantası|Makara, düğme, mezura|canta|pembe|spool*8 button*10 scissors*2 tape*3 pincushion thimble*4 measure*2
Doktor Çantası|Bandaj, ilaç, termometre|canta|nane|stethoscope bandage*3 pills*4 syrup*3 thermometer*3 plaster*4 tweezers*2
Karne Hediyesi|Kupa, madalya, kitap|tepsi|sari|trophy*2 medal*5 book*5 envelope*3 minigift*4 pen*3
Akvaryum Bakımı|Balıklar ve kabuklar|kasa|mavi|fish*6 shell*5 starfish*4 bucket sponge*3
Prenses Masası|Taç, yüzük, ayna|cekmece|pembe|crown*2 ring*5 mirror perfume*2 bracelet*2 lipstick*4 hoop*3
Kamp Sandığı|Termos, lamba, anahtar|kasa|seftali|thermos*3 lamp*2 mug*3 sandwich*2 towelRoll*3 bandage*2 key*3 honeyjar*2
Fırın Tezgâhı|Merdane, yumurta, kalıplar|tepsi|sari|rollingPin*2 cutterHeart*3 cutterStar*3 egg*5 butter*2 measurecup whisk*2 mitten*2
Banyo Rafı|Şampuan, sabun, sünger|cekmece|nane|shampoo*3 pump*2 soap*3 sponge*2 toothbrush*3 toothpaste*2 cream*3
Okul Çantası|Defter, kalem, matara|canta|sari|notes*3 book*4 pencil*5 marker*4 ruler eraser*3 sharpener*2 water*2 apple*2
Bebek Partisi|Biberon, zıbın, çıngırak|tepsi|mavi|babybottle*3 pacifier*4 rattle*3 bib*2 booties*2 duck*4 onesie
Film Gecesi|Atıştırmalık ve oyun kolu|tepsi|gece|gamepad cookie*4 candy*6 juice*4 mug*2 slippers*2 donut*3
Yaz Dolabı|Şapka, şort, gözlük|cekmece|sari|sunhat shorts*2 tshirt*2 sunglasses*2 flipL flipR//Alt çekmece: towel*3 sunscreen*2 cap*2 shell*4 starfish*2 water*2
Müzisyenin Odası|Gitar, kaset, kulaklık|cekmece|lila|guitar*3 maracas*3 cassette*3 whistle*2//Alt çekmece: drum*2 xylophone*2 trumpet*2 headphones cassette*2 notes*2
Kahvaltı Çekmecesi|Çatal, bıçak, reçel|cekmece|seftali|fork*3 knife*3 spoon*3 teaspoon*4 jam*4//Alt çekmece: plates*3 mug*4 honeyjar*2 egg*4 butter*2 cheese*2
Hediye Paketi|Kutu, zarf, bant|canta|pembe|minigift*8 envelope*4 scissors tape*3 candy*4 candle*3 stamp*3
Kaptanın Kamarası|Anahtar, saat, kamera|cekmece|gece|key*5 watch*2 camera candle*2 novel*2//Alt çekmece: shell*4 starfish*3 fish*3 potion*3 envelope*2
Şövalye Sandığı|Taç, anahtar, kupa|kasa|sari|crown*2 key*4 trophy*2 candle*4 ring*4 bangle*2 potion*2
Çiçekçi Dükkânı|Saksılar ve kurdeleler|kasa|pembe|flowerpot*4 wateringcan sprout*5 seeds*4 scissors*2 leaf*4
Gece Çantası|Terlik, diş fırçası, kitap|canta|gece|slippers*2 toothbrush*2 toothpaste novel*2 socks*3 clock teddy cream*2
Dağ Evi|Kupa, çorap, yumak|cekmece|seftali|mug*5 socks*4 candle*3 honeyjar*2 book*4//Alt çekmece: mitten*3 booties*2 yarn*4 pinecone*4 thermos*2
Sihirli Mutfak|İksirler ve kurabiyeler|tepsi|lila|potion*6 cookie*5 crystal wand*2 spice*4 whisk donut*2
Veteriner Çantası|Tasma, ilaç, kemik|canta|yesil|collar*2 bone*4 syrup*2 pills*3 thermometer*2 bandage*3 brush*2 mouse*2
Olimpiyat Çantası|Madalyalar, toplar|canta|mavi|medal*6 basketball*2 tennisball*4 whistle*3 water*3 dumbbell*2 towelRoll*2
Sahil Büfesi|Meyve suyu, dondurma|tepsi|sari|juice*5 icecream*4 lemon*5 donut*3 ketchup*2 strawberry*4
Sanat Dolabı|Boya, makas, yapıştırıcı|cekmece|mavi|crayon*8 marker*5 highlighter*3 glue*2 scissors*2//Alt çekmece: paintbrush*3 palette tape*3 notes*4 ruler clip*5
Uzay İstasyonu Dolabı|Roket, gezegen, tornavida|cekmece|gece|rocket*4 planet*4 screwdriver*3//Alt çekmece: gamepad*2 cassette*2 wrench*2 bolt*8 headphones measure
Pazar Dönüşü|Sebze, meyve, süt|sepet|yesil|carrot*4 broccoli*2 apple*5 lemon*4 egg*6 milk*2 cheese*2 grapes
Butik Vitrini|Gözlük, şapka, takı|cekmece|lila|sunglasses*3 cap*3 watch*2 brooch*4 hairclip*3//Alt çekmece: necklace bracelet*2 ring*5 hoop*3 perfume*2 stud*6
Yağmurlu Gün|Şemsiye, çorap, kitap|canta|mavi|umbrella*4 socks*4 novel*2 mug*3 cookie*4 sneakers
Doğum Günü Kutusu|Mum, kek, hediye|tepsi|pembe|candle*6 cupcake*5 minigift*4 lollipop*3 candy*5 sprinkles*2
Hazine Odası|Her şeyin en parlağı|cekmece|sari|crown*3 key*5 ring*6 potion*3 bangle*2//Alt çekmece: trophy*2 medal*4 crystal wand*2 necklace xstar*4`.trim().split('\n');

  const slug = s => s.toLocaleLowerCase('tr').replace(/[çğıöşüâ]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a' }[c])).replace(/[^a-z0-9]+/g, '-');
  BOLUM.forEach((s, i) => {
    const [name, short, kap, renk, es] = s.split('|'), K = KAP[kap], c = RENK[renk];
    const cek = es.split('//').map((x, n) => { const m = x.match(/^([^:*]+): (.*)$/); return { name: n ? m[1] : 'Üst çekmece', slots: yerlestir(n ? m[2] : x, ...K.ic) }; });
    const c2 = Object.values(RENK)[(i * 3 + 1) % 8], top = cek.reduce((t, d) => t + d.slots.length, 0);
    const Lv = { id: 'y-' + slug(name), name, short, W: K.W, H: K.H, target: 60 + top * 4, table: { a: c[3], b: c[4], line: c[5], grain: c[5] }, slotColor: kap === 'kasa' ? '#bfe0b4' : c[6] };
    if (!i) Lv.ac = true;
    if (cek.length > 1) Lv.drawers = cek.map((d, n) => ({ name: d.name, slotColor: n ? c2[6] : c[6], container: () => K.ciz(n ? c2 : c), slots: d.slots }));
    else Object.assign(Lv, { container: () => K.ciz(c), slots: cek[0].slots });
    DZ.LEVELS.push(Lv);
  });
  DZ.LEVELS.sort((a, b) => !!a.yb - !!b.yb); // yılbaşı bölümü en sonda kalsın (numaralar ve "sonraki" için)
})();

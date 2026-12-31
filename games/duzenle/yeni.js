/*
 * Düzenle — sonradan eklenen 5 bölüm: alet çantası, bahçe sepeti, bebek çekmecesi, ilk yardım çantası, pastacı çekmecesi.
 * art.js'ten sonra, yilbasi.js ve game.js'ten önce yüklenir. Kendi eşyalarını ve bölümlerini DuzenleData'ya ekler.
 * `ac: true` olan bölüm baştan açıktır (sonradan eklenenlerin ilki).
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
  const GLOSS = 'url(#dz-gloss)', DOME = 'url(#dz-dome)', GOLD = 'url(#dz-gold)', SILVER = 'url(#dz-silver)', TOP = 'url(#dz-topshine)', CYL = 'url(#dz-cyl)', CYLV = 'url(#dz-cylv)';
  // aynı şekli önce renkle, sonra parlaklıkla boyar
  const S = (d, fill, sh = CYL) => P(d, fill, EDGE) + P(d, sh);
  const RS = (x, y, w, h, r, fill, sh = CYL) => R(x, y, w, h, r, fill, EDGE) + R(x, y, w, h, r, sh);
  const heart = (x, y, k, fill) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 9 C-12 0 -10 -9 -5 -9 C-2 -9 0 -6 0 -5 C0 -6 2 -9 5 -9 C10 -9 12 0 0 9 Z" fill="${fill}"/>`;

  Object.assign(DZ.ITEMS, {
    // --- alet çantası
    hammer: { w: 92, h: 176, draw: v => `
      ${RS(-9, -50, 18, 136, 8, '#e8bd8a')}${RS(-11, 20, 22, 66, 10, v.color)}${[34, 48, 62].map(y => R(-8, y, 16, 4, 2, '#fff', 'fill-opacity=".5"')).join('')}
      ${S('M-22 -82 H18 V-50 H-22 Z', SILVER, TOP)}${RS(16, -86, 26, 40, 6, SILVER, TOP)}${S('M-20 -82 C-34 -82 -42 -72 -44 -52 C-34 -62 -28 -60 -20 -54 Z', SILVER, TOP)}` },
    screwdriver: { w: 32, h: 158, draw: v => `
      ${R(-4, -78, 8, 80, 2, SILVER, EDGE)}${P('M-6 -78 H6 L4 -66 H-4 Z', SILVER, EDGE)}
      ${RS(-14, -4, 28, 80, 12, v.color)}${[-7, 0, 7].map(x => R(x - 1.5, 10, 3, 52, 1.5, '#fff', 'fill-opacity=".45"')).join('')}${R(-10, -8, 20, 12, 4, '#fffaf5', EDGE)}` },
    wrench: { w: 52, h: 166, draw: v => `
      ${S('M-9 -42 L-24 -56 V-74 L-12 -82 V-62 L0 -54 L12 -62 V-82 L24 -74 V-56 L9 -42 V44 C22 50 22 78 0 81 C-22 78 -22 50 -9 44 Z', v.color || SILVER)}
      ${C(0, 62, 9, '#6d5a78', 'fill-opacity=".55"')}${R(-4, -26, 8, 58, 4, '#fff', 'fill-opacity=".35"')}` },
    pliers: { w: 76, h: 158, draw: v => `
      ${S('M-6 -20 C-24 0 -34 30 -30 74 C-28 80 -18 80 -17 73 C-18 38 -10 14 6 -8 Z', v.color)}${S('M6 -20 C24 0 34 30 30 74 C28 80 18 80 17 73 C18 38 10 14 -6 -8 Z', v.color)}
      ${S('M-3 -14 L-20 -34 L-14 -70 L-3 -78 Z', SILVER, TOP)}${S('M3 -14 L20 -34 L14 -70 L3 -78 Z', SILVER, TOP)}${C(0, -16, 10, SILVER, EDGE)}${C(0, -16, 3.5, '#6d5a78', 'fill-opacity=".5"')}` },
    measure: { w: 92, h: 78, draw: v => `
      ${R(24, 18, 22, 13, 2, '#ffe48f', EDGE)}${R(42, 14, 4, 21, 1, SILVER, EDGE)}${[28, 33, 38].map(x => R(x, 18, 1.4, 6, 0, '#8a6a3a')).join('')}
      ${R(-44, -37, 72, 74, 18, v.color, EDGE)}${R(-44, -37, 72, 74, 18, TOP)}${C(-8, 0, 23, '#fffaf5', EDGE)}${C(-8, 0, 15, v.color)}${C(-8, 0, 23, GLOSS)}` },
    level: { w: 236, h: 46, draw: v => `
      ${RS(-116, -21, 232, 42, 8, v.color, CYLV)}${R(-26, -12, 52, 24, 10, '#dff6b8', EDGE)}${E(3, -1, 9, 6, '#fff', EDGE)}${R(-14, -12, 2, 24, 0, '#6a8a3a')}${R(16, -12, 2, 24, 0, '#6a8a3a')}
      ${[-82, 82].map(x => C(x, 0, 12, '#fffaf5', EDGE) + C(x, 0, 6, '#c8e89a')).join('')}` },
    bolt: { w: 40, h: 40, round: true, draw: () => `
      ${P('M-18 0 L-9 -16 H9 L18 0 L9 16 H-9 Z', SILVER, EDGE)}${P('M-18 0 L-9 -16 H9 L18 0 L9 16 H-9 Z', TOP)}${C(0, 0, 7, '#6d5a78', 'fill-opacity=".45"')}` },
    paintbrush: { w: 58, h: 158, draw: v => `
      ${S('M-8 -4 H8 L11 66 C11 82 -11 82 -11 66 Z', '#e8bd8a')}${C(0, 64, 4, '#fff', 'fill-opacity=".8"')}${RS(-26, -30, 52, 30, 4, SILVER)}
      ${S('M-24 -30 C-26 -50 -24 -66 -20 -78 L-10 -70 L0 -79 L10 -70 L20 -78 C24 -66 26 -50 24 -30 Z', '#f7ead6')}${P('M-23 -56 L-20 -78 L-10 -70 L0 -79 L10 -70 L20 -78 L23 -56 C10 -48 -8 -62 -23 -56 Z', v.color)}` },

    // --- bahçe
    wateringcan: { w: 156, h: 112, draw: v => `
      ${L('M-28 -28 C-24 -58 34 -58 38 -28', v.color, 9)}${L('M40 -14 C74 -22 74 34 40 28', v.color, 9)}
      ${S('M-32 10 L-68 -30 L-58 -38 L-26 -14 Z', v.color, TOP)}${P('M-76 -26 L-54 -46 L-50 -38 L-68 -20 Z', '#fffaf5', EDGE)}
      ${RS(-36, -30, 80, 84, 14, v.color)}${E(4, -28, 36, 7, '#4a2c3f', 'fill-opacity=".2"')}${heart(4, 14, 1.7, '#fff')}` },
    trowel: { w: 56, h: 164, draw: v => `
      ${R(-4, -18, 8, 40, 3, SILVER, EDGE)}${S('M-24 -26 C-28 -52 -14 -74 0 -81 C14 -74 28 -52 24 -26 C18 -14 -18 -14 -24 -26 Z', SILVER)}${L('M0 -66 V-28', '#7a8794', 2.5, 'stroke-opacity=".5"')}
      ${RS(-11, 16, 22, 64, 11, v.color)}${C(0, 70, 3.5, '#fff', 'fill-opacity=".8"')}` },
    handfork: { w: 62, h: 164, draw: v => `
      ${L('M-24 -76 V-44 Q-24 -26 0 -26 Q24 -26 24 -44 V-76 M0 -78 V-10', '#9fadb9', 9)}${L('M-24 -74 V-44 M0 -74 V-12 M24 -74 V-44', '#fff', 2.5, 'stroke-opacity=".7"')}${R(-4, -18, 8, 40, 3, SILVER, EDGE)}
      ${RS(-11, 16, 22, 64, 11, v.color)}${C(0, 70, 3.5, '#fff', 'fill-opacity=".8"')}` },
    seeds: { w: 68, h: 90, draw: v => `
      ${R(-32, -43, 64, 86, 5, '#fffaf5', EDGE)}${R(-32, -43, 64, 20, 5, v.color)}${R(-20, -36, 40, 5, 2.5, '#fff', 'fill-opacity=".8"')}
      ${L('M0 34 V8', '#7cbf8a', 4)}${E(-9, 22, 8, 4, '#8fd6a6', 'transform="rotate(25 -9 22)"')}${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-9" rx="6" ry="9" transform="translate(0 2) rotate(${a})" fill="${v.color}"/>`).join('')}${C(0, 2, 5.5, '#ffd36b')}` },
    flowerpot: { w: 80, h: 76, draw: v => `
      ${S('M-32 -18 H32 L24 36 H-24 Z', v.color)}${RS(-38, -36, 76, 22, 6, v.color)}${[-18, 0, 18].map(x => C(x, 10, 4, '#fff', 'fill-opacity=".65"')).join('')}` },
    glove: { w: 80, h: 108, draw: v => `
      ${S('M-24 20 V-30 C-24 -40 -12 -40 -12 -30 V-42 C-12 -53 1 -53 1 -42 V-38 C1 -48 14 -48 14 -38 V-28 C14 -36 25 -36 25 -26 V4 L32 -4 C38 -8 42 0 37 8 L22 30 Z', v.color)}
      ${RS(-28, 24, 54, 28, 8, v.cuff)}${[-10, 2, 13].map(x => C(x, -6, 3, '#fff', 'fill-opacity=".6"')).join('')}${[-14, 0, 14].map(x => R(x - 2, 28, 3, 20, 1.5, '#fff', 'fill-opacity=".5"')).join('')}` },
    sprout: { w: 64, h: 84, draw: v => `
      ${L('M0 8 V-18', '#7cbf8a', 5)}${S('M0 -14 C-8 -40 -28 -40 -30 -34 C-30 -18 -14 -10 0 -14 Z', '#8fd6a6', TOP)}${S('M0 -16 C6 -40 26 -42 30 -36 C30 -20 14 -12 0 -16 Z', '#a8e0b0', TOP)}
      ${S('M-24 6 H24 L19 40 H-19 Z', v.color)}${R(-27, 2, 54, 11, 4, v.color, EDGE)}` },

    // --- bebek
    babybottle: { w: 54, h: 134, draw: v => `
      ${S('M-6 -50 C-8 -66 8 -66 6 -50 L14 -38 H-14 Z', '#f8d9b8', TOP)}${RS(-20, -40, 40, 18, 5, v.color)}
      ${R(-24, -22, 48, 86, 15, '#eef7fb', EDGE)}${P('M-23 8 H23 V50 Q23 63 10 63 H-10 Q-23 63 -23 50 Z', '#fffdf6')}${[-8, 6, 20, 34].map(y => R(6, y, 12, 2.5, 1, v.color)).join('')}${heart(-8, 34, 0.9, v.color)}${R(-24, -22, 48, 86, 15, CYL)}` },
    pacifier: { w: 70, h: 70, round: true, draw: v => `
      <circle cx="0" cy="16" r="14" fill="none" stroke="${v.ring}" stroke-width="7"/>${E(0, -4, 32, 23, v.color, EDGE)}${E(0, -4, 32, 23, GLOSS)}${C(0, -4, 12, '#fffaf5', EDGE)}${heart(0, -4, 0.8, v.color)}${[-22, 22].map(x => C(x, -4, 3, '#4a2c3f', 'fill-opacity=".2"')).join('')}` },
    bib: { w: 92, h: 102, draw: v => `
      ${L('M-24 -14 C-34 -50 -8 -52 -6 -44 M24 -14 C34 -50 8 -52 6 -44', v.trim, 9)}${P('M-26 -22 C-14 2 14 2 26 -22 C42 -18 46 6 42 24 C36 46 16 50 0 50 C-16 50 -36 46 -42 24 C-46 6 -42 -18 -26 -22 Z', v.color, `stroke="${v.trim}" stroke-width="5"`)}
      ${C(-10, 20, 13, '#fffaf5', EDGE)}${C(-19, 9, 5, '#fffaf5', EDGE)}${C(-1, 9, 5, '#fffaf5', EDGE)}${C(-14, 18, 1.8, '#4a2c3f')}${C(-6, 18, 1.8, '#4a2c3f')}${E(-10, 24, 3, 2, '#f58aa6')}${heart(22, 24, 0.9, v.trim)}` },
    rattle: { w: 58, h: 128, draw: v => `
      ${RS(-6, -10, 12, 52, 5, '#fffaf5')}<circle cx="0" cy="48" r="11" fill="none" stroke="${v.b}" stroke-width="7"/>
      ${C(0, -34, 27, v.a, EDGE)}${P('M-26 -38 Q0 -24 26 -38 L25 -26 Q0 -12 -25 -26 Z', v.b)}${C(0, -34, 27, GLOSS)}${C(0, -34, 27, DOME)}` },
    onesie: { w: 122, h: 122, draw: v => `
      ${S('M-22 -56 Q0 -40 22 -56 L56 -38 L48 -12 L32 -20 V30 L18 58 H8 L0 42 L-8 58 H-18 L-32 30 V-20 L-48 -12 L-56 -38 Z', v.color, TOP)}${L('M-22 -56 Q0 -40 22 -56', v.trim, 5)}${L('M-14 50 L0 34 L14 50', v.trim, 4)}${heart(0, -4, 1.8, v.trim)}` },
    booties: { w: 104, h: 62, draw: v => `
      ${[-26, 26].map(x => `<g transform="translate(${x} 0)">${S('M-20 -10 H4 C6 6 22 4 22 16 C22 28 -20 28 -20 24 Z', v.color)}${R(-22, -27, 28, 18, 7, '#fffaf5', EDGE)}${C(8, 6, 4.5, v.pom)}</g>`).join('')}` },

    // --- ilk yardım
    bandage: { w: 72, h: 72, round: true, draw: () => `
      ${C(0, 0, 34, '#fff6ea', EDGE)}${[27, 20, 13].map(r => `<circle cx="0" cy="0" r="${r}" fill="none" stroke="#e5cfb6" stroke-width="2.5"/>`).join('')}${C(0, 0, 7, '#d9b999')}${C(0, 0, 34, GLOSS)}` },
    plaster: { w: 104, h: 36, draw: v => `
      ${RS(-50, -16, 100, 32, 16, v.color, TOP)}${R(-17, -16, 34, 32, 3, '#fffaf5', 'fill-opacity=".75"')}${[-38, -28, 28, 38].map(x => C(x, -5, 2, '#fff', 'fill-opacity=".8"') + C(x, 6, 2, '#fff', 'fill-opacity=".8"')).join('')}${heart(0, 0, 0.9, '#f58aa6')}` },
    pills: { w: 56, h: 94, draw: v => `
      ${RS(-20, -45, 40, 22, 5, '#fffaf5')}${[-12, -4, 4, 12].map(x => R(x - 1, -42, 2, 16, 1, '#c8b8c8')).join('')}${RS(-26, -24, 52, 69, 11, v.color)}${R(-26, -6, 52, 34, 0, '#fffaf5')}${R(-4, 0, 8, 22, 2, '#f58aa6')}${R(-11, 7, 22, 8, 2, '#f58aa6')}` },
    thermometer: { w: 28, h: 150, draw: v => `
      ${RS(-11, -73, 22, 116, 11, '#fffaf5')}${R(-6, -58, 12, 40, 4, '#cfeede', EDGE)}${R(-3, -50, 6, 3, 1, '#4a7a6a')}${R(-3, -42, 6, 3, 1, '#4a7a6a')}${R(-3, -34, 6, 3, 1, '#4a7a6a')}${C(0, -4, 5, v.color)}${S('M-8 40 H8 L4 70 Q0 75 -4 70 Z', SILVER)}` },
    stethoscope: { w: 142, h: 146, draw: v => `
      ${L('M-34 -62 C-38 -20 -22 2 0 6 C22 2 38 -20 34 -62', v.color, 9)}${L('M0 6 C0 60 44 62 48 26', v.color, 9)}${L('M-34 -52 V-64 L-44 -68 M34 -52 V-64 L44 -68', '#9fadb9', 6)}
      ${C(48, 16, 20, SILVER, EDGE)}${C(48, 16, 12, '#fffaf5', EDGE)}${L('M-32 -40 C-30 -16 -18 -2 0 0', '#fff', 2.5, 'stroke-opacity=".5"')}` },
    syrup: { w: 62, h: 122, draw: v => `
      ${RS(-15, -59, 30, 22, 4, '#fffaf5')}${S('M-13 -38 H13 V-28 C26 -22 28 -12 28 0 V48 Q28 59 17 59 H-17 Q-28 59 -28 48 V0 C-28 -12 -26 -22 -13 -28 Z', v.color)}${R(-28, -2, 56, 42, 0, '#fffaf5')}${C(0, 14, 9, v.color)}${R(-3, 26, 6, 9, 2, '#7cbf8a')}` },
    tweezers: { w: 36, h: 122, draw: v => `
      ${S('M-4 58 C-16 20 -16 -20 -12 -56 L-6 -58 C-6 -20 -4 10 0 36 C4 10 6 -20 6 -58 L12 -56 C16 -20 16 20 4 58 Z', v.color)}` },

    // --- pastacı
    pipingbag: { w: 88, h: 156, draw: v => `
      ${S('M-38 -60 Q0 -48 38 -60 L10 48 H-10 Z', v.color)}${S('M-38 -60 C-30 -78 -14 -68 0 -76 C14 -68 30 -78 38 -60 Q0 -48 -38 -60 Z', '#fffaf5', TOP)}${S('M-10 46 H10 L5 76 H-5 Z', SILVER)}${[-14, 4, 20].map((y, i) => C(i % 2 ? 6 : -7, y, 4, '#fff', 'fill-opacity=".65"')).join('')}` },
    cutterHeart: { w: 76, h: 72, draw: v => `
      ${P('M0 32 C-44 4 -36 -32 -16 -32 C-6 -32 0 -24 0 -19 C0 -24 6 -32 16 -32 C36 -32 44 4 0 32 Z', '#fff', `fill-opacity=".35" stroke="${v.color}" stroke-width="7" stroke-linejoin="round"`)}${L('M-26 -18 Q-22 -26 -15 -27', '#fff', 3)}` },
    cutterStar: { w: 76, h: 76, round: true, draw: v => `
      ${P('M0 -33 L9.5 -12 L32 -10 L15 5 L20 27 L0 16 L-20 27 L-15 5 L-32 -10 L-9.5 -12 Z', '#fff', `fill-opacity=".35" stroke="${v.color}" stroke-width="7" stroke-linejoin="round"`)}` },
    measurecup: { w: 116, h: 86, draw: v => `
      ${R(24, -34, 32, 15, 7, v.color, EDGE)}${S('M-54 -40 H32 L26 28 Q24 41 10 41 H-32 Q-46 41 -48 28 Z', v.color)}${[-20, -4, 12].map((y, i) => R(-40, y, 22 - i * 4, 3.5, 1.5, '#fff', 'fill-opacity=".85"')).join('')}` },
    donut: { w: 78, h: 78, round: true, draw: v => `
      ${C(0, 0, 37, '#e6b478', EDGE)}${P('M0 -33 C20 -34 34 -18 32 0 C34 16 20 24 14 32 C2 28 -8 36 -18 28 C-34 22 -32 6 -33 -2 C-32 -20 -18 -34 0 -33 Z', v.color)}${C(0, 0, 11, '#e8c9a4', EDGE)}
      ${[[-18, -14, 30], [2, -24, 80], [20, -10, -30], [22, 10, 50], [4, 22, 10], [-18, 14, -50], [-25, 0, 70]].map(([x, y, a], i) => R(-5, -1.7, 10, 3.4, 1.7, ['#7fc8ee', '#ffd36b', '#fff', '#8fd6a6'][i % 4], `transform="translate(${x} ${y}) rotate(${a})"`)).join('')}${C(0, 0, 37, GLOSS)}` },
    sprinkles: { w: 52, h: 94, draw: v => `
      ${RS(-19, -45, 38, 22, 7, v.lid)}${R(-24, -24, 48, 69, 10, '#fffaf5', EDGE)}${Array.from({ length: 24 }, (_, i) => R(-4, -1.6, 8, 3.2, 1.6, ['#f58aa6', '#7fc8ee', '#ffd36b', '#8fd6a6', '#c3a6ee'][i % 5], `transform="translate(${-16 + (i % 4) * 10.6} ${-12 + Math.floor(i / 4) * 10}) rotate(${i * 47})"`)).join('')}${R(-24, -24, 48, 69, 10, CYL)}` },
  });

  // ---------------------------------------------------------------- kaplar (üstten görünüm)
  function box(W, H, c) {
    return `
      ${R(18, 26, W - 36, H - 30, 38, '#3b2340', 'fill-opacity=".25" filter="url(#dz-cont)"')}
      ${R(W / 2 - 84, -26, 168, 46, 20, c.handle, EDGE)}${R(W / 2 - 58, -12, 116, 22, 10, '#fff', 'fill-opacity=".55"')}
      ${R(0, 0, W, H, 38, c.shell, EDGE)}${R(0, 0, W, 70, 38, TOP)}
      ${R(20, 20, W - 40, H - 40, 26, c.wall)}${R(28, 30, W - 56, H - 58, 20, c.foam)}${R(28, 30, W - 56, H - 58, 20, 'url(#dz-dots)')}${R(28, 30, W - 56, 14, 7, '#000', 'fill-opacity=".06"')}
      ${[90, W - 90].map(x => R(x - 22, H - 16, 44, 24, 6, SILVER, EDGE)).join('')}${c.mark || ''}`;
  }
  function drawer(W, H, c) {
    return `
      ${R(18, 24, W - 36, H - 30, 30, '#3b2340', 'fill-opacity=".25" filter="url(#dz-cont)"')}
      ${R(10, 0, W - 20, H - 40, 30, c.frame, EDGE)}${R(10, 0, W - 20, 60, 30, TOP)}
      ${R(32, 22, W - 64, H - 84, 18, c.wall)}${R(40, 32, W - 80, H - 100, 14, c.foam)}${R(40, 32, W - 80, H - 100, 14, 'url(#dz-dots)')}${R(40, 32, W - 80, 16, 8, '#000', 'fill-opacity=".07"')}
      ${R(0, H - 62, W, 62, 18, c.front, EDGE)}${R(0, H - 62, W, 24, 12, TOP)}${R(W / 2 - 50, H - 40, 100, 16, 8, GOLD, EDGE)}`;
  }
  function crateBox(W, H) { // ahşap bahçe kasası
    return `
      ${R(18, 26, W - 36, H - 30, 22, '#3b2340', 'fill-opacity=".25" filter="url(#dz-cont)"')}
      ${R(0, 0, W, H, 20, '#e3bd90', EDGE)}${[0, 1, 2, 3].map(i => R(6, 6 + i * (H - 12) / 4, W - 12, (H - 12) / 4 - 5, 8, i % 2 ? '#edcba2' : '#e8c496')).join('')}
      ${R(24, 24, W - 48, H - 48, 14, '#c99a6a')}${R(32, 34, W - 64, H - 66, 10, '#e4f3dc')}${R(32, 34, W - 64, H - 66, 10, 'url(#dz-dots)')}${R(32, 34, W - 64, 14, 6, '#000', 'fill-opacity=".07"')}
      ${[[13, 13], [W - 13, 13], [13, H - 13], [W - 13, H - 13]].map(([x, y]) => C(x, y, 5, SILVER, EDGE)).join('')}`;
  }

  DZ.kit = { R, C, E, P, L, S, RS, heart, box, drawer, crateBox, EDGE, GLOSS, DOME, GOLD, SILVER, TOP, CYL, CYLV }; // yeni50.js de kullanır

  const row = (k, vs, x, y, dx, r) => vs.map((v, i) => Object.assign({ k, v, x: x + i * dx, y }, r ? { r } : null));
  DZ.LEVELS.push(
    {
      id: 'alet-cantasi', name: 'Alet Çantası', short: 'Çekiç, tornavida, anahtar', ac: true,
      W: 760, H: 520, target: 120,
      table: { a: '#e6eef5', b: '#dae5ee', line: '#c8d7e3', grain: '#c2d2df' }, slotColor: '#bcd6ea',
      container: () => box(760, 520, { handle: '#7fb6e0', shell: '#a5cdee', wall: '#7fb2da', foam: '#e6f2fb' }),
      slots: [
        { k: 'hammer', v: { color: '#f58aa6' }, x: 96, y: 144 },
        ...row('screwdriver', [{ color: '#f7a77a' }, { color: '#8fd6a6' }, { color: '#c3a6ee' }], 182, 136, 48),
        { k: 'wrench', v: {}, x: 344, y: 140 }, { k: 'wrench', v: { color: '#f3c6d2' }, x: 412, y: 140 },
        { k: 'pliers', v: { color: '#ffcf5c' }, x: 494, y: 136 },
        { k: 'measure', v: { color: '#ffcf5c' }, x: 652, y: 92 }, { k: 'measure', v: { color: '#9fdcc8' }, x: 652, y: 188 },
        { k: 'level', v: { color: '#ffb99a' }, x: 170, y: 284 },
        ...row('bolt', [{}, {}, {}, {}], 74, 356, 54), ...row('bolt', [{}, {}, {}, {}], 74, 416, 54),
        { k: 'paintbrush', v: { color: '#7fc8ee' }, x: 340, y: 356 }, { k: 'paintbrush', v: { color: '#f58aa6' }, x: 416, y: 356 },
        { k: 'pliers', v: { color: '#f7a1b4' }, x: 508, y: 356 },
        { k: 'tape', v: {}, x: 622, y: 306 }, { k: 'tape', v: {}, x: 622, y: 396 },
      ],
    },
    {
      id: 'bahce-kasasi', name: 'Bahçe Kasası', short: 'Tohumlar, saksılar, sulama kabı',
      W: 760, H: 520, target: 115,
      table: { a: '#e9f4e1', b: '#deedd4', line: '#cbdfbf', grain: '#c5dab8' }, slotColor: '#bfe0b4',
      container: () => crateBox(760, 520),
      slots: [
        { k: 'wateringcan', v: { color: '#9ec9f5' }, x: 124, y: 114 },
        ...row('seeds', [{ color: '#f58aa6' }, { color: '#ffb36b' }, { color: '#c3a6ee' }, { color: '#7fc8ee' }], 260, 102, 82),
        { k: 'glove', v: { color: '#ffd9e3', cuff: '#f58aa6' }, x: 590, y: 112 }, { k: 'glove', v: { color: '#d9f0e4', cuff: '#7ccab2' }, x: 681, y: 112 },
        { k: 'flowerpot', v: { color: '#f2a98a' }, x: 88, y: 238 }, { k: 'flowerpot', v: { color: '#f7c0cf' }, x: 184, y: 238 }, { k: 'flowerpot', v: { color: '#cdb8f0' }, x: 280, y: 238 },
        ...row('sprout', [{ color: '#f2a98a' }, { color: '#ffd36b' }, { color: '#9fdcc8' }], 80, 368, 82),
        { k: 'trowel', v: { color: '#f58aa6' }, x: 378, y: 288 }, { k: 'handfork', v: { color: '#f58aa6' }, x: 452, y: 288 },
        { k: 'trowel', v: { color: '#7fc8ee' }, x: 526, y: 288 }, { k: 'handfork', v: { color: '#7fc8ee' }, x: 600, y: 288 },
        { k: 'yarn', v: { color: '#d9b48a' }, x: 684, y: 232 }, { k: 'yarn', v: { color: '#8fd6a6' }, x: 684, y: 320 },
        ...row('strawberry', [{}, {}, {}, {}], 354, 432, 58),
      ],
    },
    {
      id: 'bebek-odasi', name: 'Bebek Çekmecesi', short: 'Biberon, emzik, patik',
      W: 700, H: 520, target: 150,
      table: { a: '#fdf0f3', b: '#f9e5ea', line: '#efd2da', grain: '#ebcad4' }, slotColor: '#f5ccd8',
      drawers: [
        {
          name: 'Üst çekmece', container: () => drawer(700, 520, { frame: '#fbd3de', wall: '#efb1c2', foam: '#fff1f5', front: '#fde0e8' }),
          slots: [
            ...row('babybottle', [{ color: '#f7a1b4' }, { color: '#9ec9f5' }, { color: '#9fdcc8' }], 88, 122, 70),
            ...row('pacifier', [{ color: '#f7a1b4', ring: '#ffd36b' }, { color: '#9ec9f5', ring: '#f7a1b4' }], 320, 92, 88),
            ...row('pacifier', [{ color: '#c3a6ee', ring: '#9fdcc8' }, { color: '#ffcf8a', ring: '#9ec9f5' }], 320, 178, 88),
            { k: 'bib', v: { color: '#fff3d6', trim: '#ffb99a' }, x: 500, y: 122 }, { k: 'bib', v: { color: '#e3f4f3', trim: '#7ccab2' }, x: 603, y: 122 },
            ...row('rattle', [{ a: '#ffd36b', b: '#f58aa6' }, { a: '#9fdcc8', b: '#c3a6ee' }, { a: '#9ec9f5', b: '#ffb36b' }], 88, 330, 74),
            { k: 'duck', v: { color: '#ffd84d' }, x: 326, y: 296 }, { k: 'duck', v: { color: '#ffd84d' }, x: 326, y: 372 },
            { k: 'cream', v: { color: '#c3a6ee' }, x: 416, y: 296 }, { k: 'cream', v: { color: '#9fdcc8' }, x: 416, y: 368 },
            { k: 'cotton', v: { lid: '#f7a1b4' }, x: 506, y: 332 },
            { k: 'shampoo', v: { color: '#9ec9f5', cap: '#fffaf5' }, x: 602, y: 332 },
          ],
        },
        {
          name: 'Alt çekmece', slotColor: '#c4dff2', container: () => drawer(700, 520, { frame: '#bfdcf5', wall: '#97c0e4', foam: '#eef6fd', front: '#d2e7f9' }),
          slots: [
            { k: 'onesie', v: { color: '#ffe3ea', trim: '#f58aa6' }, x: 118, y: 124 }, { k: 'onesie', v: { color: '#e4f5ec', trim: '#7ccab2' }, x: 258, y: 124 }, { k: 'onesie', v: { color: '#fff1cf', trim: '#ffb36b' }, x: 398, y: 124 },
            { k: 'booties', v: { color: '#f7a1b4', pom: '#fff' }, x: 554, y: 88 }, { k: 'booties', v: { color: '#9ec9f5', pom: '#fff' }, x: 554, y: 164 },
            { k: 'socks', v: { color: '#f7a1b4', stripe: '#fff' }, x: 90, y: 268 }, { k: 'socks', v: { color: '#9fdcc8', stripe: '#fff' }, x: 90, y: 328 }, { k: 'socks', v: { color: '#c3a6ee', stripe: '#fff' }, x: 90, y: 388 },
            { k: 'teddy', v: { color: '#e0b48c', bow: '#f27a9b' }, x: 198, y: 332 },
            ...row('block', [{ color: '#f58aa6', icon: 'heart' }, { color: '#7fc8ee', icon: 'star' }], 292, 300, 56), ...row('block', [{ color: '#ffc04d', icon: 'dot' }, { color: '#8fd6a6', icon: 'heart' }], 292, 360, 56),
            { k: 'stacker', v: {}, x: 432, y: 332 }, { k: 'towel', v: { color: '#fff1cf', stripe: '#f7a1b4' }, x: 566, y: 332 },
          ],
        },
      ],
    },
    {
      id: 'ilk-yardim', name: 'İlk Yardım Çantası', short: 'Bandaj, şurup, stetoskop',
      W: 760, H: 520, target: 125,
      table: { a: '#fbeeee', b: '#f6e3e3', line: '#ebcfcf', grain: '#e7c7c7' }, slotColor: '#f3c4c8',
      container: () => box(760, 520, { handle: '#f08a96', shell: '#f7a9b2', wall: '#ea8b98', foam: '#fff2f2', mark: R(368, 494, 24, 8, 2, '#fff') + R(376, 486, 8, 24, 2, '#fff') }),
      slots: [
        { k: 'stethoscope', v: { color: '#7fb6e0' }, x: 116, y: 122 },
        ...row('syrup', [{ color: '#e88aa0' }, { color: '#f2b27a' }], 240, 114, 80),
        ...row('pills', [{ color: '#ffcf8a' }, { color: '#b7dcf5' }, { color: '#c9ebcf' }], 402, 102, 72),
        { k: 'thermometer', v: { color: '#f58aa6' }, x: 622, y: 128 }, { k: 'thermometer', v: { color: '#7fc8ee' }, x: 672, y: 128 },
        ...row('bandage', [{}, {}, {}], 84, 254, 84), ...row('bandage', [{}, {}, {}], 84, 340, 84),
        { k: 'plaster', v: { color: '#f8cfa8' }, x: 98, y: 424 }, { k: 'plaster', v: { color: '#b7dcf5' }, x: 216, y: 424 },
        { k: 'plaster', v: { color: '#c9ebcf' }, x: 380, y: 204 }, { k: 'plaster', v: { color: '#f7c0cf' }, x: 502, y: 204 },
        { k: 'scissors', v: { color: '#7fc8ee' }, x: 348, y: 336 },
        { k: 'tweezers', v: { color: '#c3a6ee' }, x: 424, y: 318 }, { k: 'tweezers', v: { color: '#9fdcc8' }, x: 474, y: 318 },
        { k: 'cotton', v: { lid: '#9ec9f5' }, x: 552, y: 300 },
        { k: 'cream', v: { color: '#9fdcc8' }, x: 662, y: 268 }, { k: 'cream', v: { color: '#ffd36b' }, x: 662, y: 334 },
        { k: 'soap', v: { color: '#ffc2d4' }, x: 552, y: 400 }, { k: 'soap', v: { color: '#c9e9a6' }, x: 654, y: 400 },
      ],
    },
    {
      id: 'pastaci', name: 'Pastacı Çekmecesi', short: 'Krema torbası, kalıplar, donutlar',
      W: 700, H: 520, target: 155,
      table: { a: '#fdf3e2', b: '#f9e9d0', line: '#efd8b3', grain: '#ebd0a6' }, slotColor: '#f6d5b4',
      drawers: [
        {
          name: 'Gereçler', container: () => drawer(700, 520, { frame: '#ffd9b0', wall: '#eebb88', foam: '#fff6e9', front: '#ffe5c8' }),
          slots: [
            { k: 'spatula', v: { head: '#f58aa6' }, x: 88, y: 156 }, { k: 'whisk', v: { handle: '#7fc8ee' }, x: 162, y: 156 },
            { k: 'pipingbag', v: { color: '#f7c0cf' }, x: 252, y: 126 }, { k: 'pipingbag', v: { color: '#c9e3f7' }, x: 354, y: 126 },
            { k: 'measurecup', v: { color: '#9fdcc8' }, x: 486, y: 92 }, { k: 'measurecup', v: { color: '#c3a6ee' }, x: 486, y: 190 },
            { k: 'cutterHeart', v: { color: '#f58aa6' }, x: 604, y: 88 }, { k: 'cutterHeart', v: { color: '#ffb36b' }, x: 604, y: 170 },
            { k: 'rollingPin', v: { handle: '#f7a1b4' }, x: 164, y: 312 }, { k: 'rollingPin', v: { handle: '#9fdcc8' }, x: 164, y: 376 },
            { k: 'cutterStar', v: { color: '#7fc8ee' }, x: 326, y: 342 }, { k: 'cutterStar', v: { color: '#8fd6a6' }, x: 416, y: 342 }, { k: 'cutterStar', v: { color: '#ffc94d' }, x: 506, y: 342 },
            { k: 'teaspoon', v: { handle: '#f7a1b4' }, x: 580, y: 328 }, { k: 'teaspoon', v: { handle: '#9ec9f5' }, x: 624, y: 328 },
          ],
        },
        {
          name: 'Tatlılar', slotColor: '#f4c6d2', container: () => drawer(700, 520, { frame: '#f9c6d3', wall: '#ea9fb3', foam: '#fff0f4', front: '#fcd8e1' }),
          slots: [
            ...row('donut', [{ color: '#f7a1b4' }, { color: '#fff3e0' }, { color: '#c3a6ee' }], 98, 96, 96), ...row('donut', [{ color: '#a06a4a' }, { color: '#9fdcc8' }, { color: '#ffd36b' }], 98, 192, 96),
            ...row('cupcake', [{ cup: '#9fdcc8', frost: '#ffd9e3' }, { cup: '#c3a6ee', frost: '#fff3d6' }, { cup: '#f7a1b4', frost: '#e3f4ff' }], 394, 92, 82),
            ...row('strawberry', [{}, {}, {}, {}], 386, 184, 60),
            ...row('sprinkles', [{ lid: '#f58aa6' }, { lid: '#7fc8ee' }, { lid: '#8fd6a6' }], 84, 336, 66),
            { k: 'butter', v: { color: '#d8eef7' }, x: 322, y: 306 }, { k: 'butter', v: { color: '#fde6b8' }, x: 322, y: 376 },
            ...row('egg', [{}, {}, {}, {}, {}], 414, 300, 50),
            ...row('lemon', [{}, {}, {}, {}], 424, 370, 64),
          ],
        },
      ],
    },
  );
})();

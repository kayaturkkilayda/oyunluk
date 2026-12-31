/*
 * Farkı Bul — 50 bölümlük ek paket. game.js'ten önce yüklenir; game.js FarkiBulEk'i çağırır.
 * Satır: ad | fon:renkler | hazır nesneler (tür*adet) | büyük emojiler | orta emojiler | küçük emojiler
 * Fonlar FON'da: çizer ve nesnelerin duracağı yerleri verir (gok: gökyüzü/duvar, yer: zemin, raf: rafların y'si).
 */
window.FarkiBulEk = function ({ SCENES, LEVELS, SWAP, PAL, W, H, builder, em, pick, between, skyGrad, hill, dots, poly, circ, rrect, ell }) {
  const cizgi = (c, x1, y1, x2, y2, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
  const FON = {
    cayir: { h: 300, ciz(c, r, a = '#8fd3ff', b = '#eefaff', g = '#8fd07a', t = '#7cbf66') { skyGrad(c, a, b, 320); hill(c, 160, 320, 330, 100, t); hill(c, 520, 330, 300, 80, g); hill(c, 820, 320, 300, 120, t); c.fillStyle = g; c.fillRect(0, 316, W, H); dots(c, r, 260, [0, 320, W, H], [t, '#ffffff44'], 1, 3.5); } },
    yollu: { h: 290, ciz(c, r, a = '#a6dcff', b = '#fff6e0', g = '#a4d67c', y = '#ead6a6') { skyGrad(c, a, b, 310); hill(c, 250, 320, 420, 70, g); c.fillStyle = g; c.fillRect(0, 300, W, H); c.fillStyle = y; c.beginPath(); c.moveTo(400, 300); c.bezierCurveTo(330, 400, 660, 440, 420, H); c.lineTo(640, H); c.bezierCurveTo(800, 440, 420, 400, 450, 300); c.fill(); dots(c, r, 200, [0, 306, W, H], ['#ffffff55', '#5f9a4455'], 1, 3); } },
    dag: { h: 330, ciz(c, r, a = '#9ad0f5', b = '#f2f9ff', m = '#8a9ab8', g = '#8cc47a') { skyGrad(c, a, b, 350); [[120, 90, 230], [390, 50, 270], [680, 110, 240], [860, 70, 210]].forEach(([x, y, w], i) => { poly(c, [[x - w, 350], [x, y], [x + w, 350]], i % 2 ? m : m + 'dd'); poly(c, [[x - w * .24, y + (350 - y) * .24], [x, y], [x + w * .24, y + (350 - y) * .24], [x + w * .1, y + 74], [x, y + 50], [x - w * .12, y + 78]], '#ffffff'); }); c.fillStyle = g; c.fillRect(0, 344, W, H); dots(c, r, 220, [0, 350, W, H], ['#ffffff44', '#4a7a4444'], 1, 3); } },
    orman: { h: 250, ciz(c, r, a = '#5fa06a', b = '#cfeec0', g = '#7ab864') { skyGrad(c, b, a, 300); for (let i = 0; i < 13; i++) { const x = i * 74 + between(r, -14, 14), w = between(r, 18, 34); c.fillStyle = i % 2 ? '#7a5a3c' : '#8a6a48'; c.fillRect(x, 0, w, 300); } for (let i = 0; i < 46; i++) circ(c, r() * W, between(r, -20, 70), between(r, 34, 66), pick(r, [a, '#6fb074', '#558f5c'])); c.fillStyle = g; c.fillRect(0, 276, W, H); dots(c, r, 300, [0, 280, W, H], ['#5d9a4a', '#a4d88a', '#ffffff33'], 1, 4); } },
    deniz: { h: 220, ciz(c, r, a = '#8ad4ff', b = '#fff4dc', s = '#3fa8d4', k = '#f3dba2') { skyGrad(c, a, b, 230); c.fillStyle = s; c.fillRect(0, 226, W, 170); for (let i = 0; i < 34; i++) { const x = r() * W, y = between(r, 236, 380); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x, y, between(r, 20, 60), 3); } c.fillStyle = '#ffffffaa'; c.beginPath(); c.moveTo(0, 384); for (let x = 0; x <= W; x += 60) c.quadraticCurveTo(x + 30, x % 120 ? 366 : 400, x + 60, 384); c.lineTo(W, 410); c.lineTo(0, 410); c.fill(); c.fillStyle = k; c.fillRect(0, 394, W, H); dots(c, r, 200, [0, 400, W, H], ['#d9b878', '#fff3d2'], 1, 3); }, yer: 400 },
    sualti: { h: 430, ciz(c, r, a = '#5cc4e4', b = '#1d5f9a', k = '#e0c890') { skyGrad(c, a, b, H); for (let i = 0; i < 5; i++) poly(c, [[80 + i * 190, 0], [150 + i * 190, 0], [90 + i * 190, H], [-40 + i * 190, H]], 'rgba(255,255,255,.07)'); dots(c, r, 70, [0, 0, W, 460], ['rgba(255,255,255,.35)'], 2, 6); c.fillStyle = k; c.beginPath(); c.moveTo(0, 500); c.bezierCurveTo(250, 450, 600, 530, W, 480); c.lineTo(W, H); c.lineTo(0, H); c.fill(); }, yer: 480 },
    uzay: { h: 480, ciz(c, r, a = '#120f3a', b = '#43296e', z = '#8f8aa8') { skyGrad(c, a, b, H); dots(c, r, 170, [0, 0, W, 500], ['#ffffff', '#ffe9a8', '#a8d8ff'], .6, 2); ell(c, 250, 170, 260, 90, 'rgba(200,120,250,.1)', .4); ell(c, 650, 300, 280, 100, 'rgba(80,170,250,.1)', -.3); c.fillStyle = z; c.beginPath(); c.moveTo(0, 520); c.quadraticCurveTo(450, 460, W, 520); c.lineTo(W, H); c.lineTo(0, H); c.fill(); [[120, 556, 50], [430, 540, 70], [740, 560, 56]].forEach(([x, y, q]) => ell(c, x, y, q, q * .28, 'rgba(0,0,0,.16)')); }, yer: 500 },
    sehir: { h: 380, ciz(c, r, a = '#ffb58a', b = '#ffe9c4', s = '#a8708a', y = '#6d7684') { skyGrad(c, a, b, 400); for (let x = -10; x < W; x += 62) { const h = between(r, 90, 250); c.fillStyle = s; c.fillRect(x, 400 - h, 56, h); c.fillStyle = 'rgba(255,240,190,.55)'; for (let q = 400 - h + 14; q < 380; q += 24) for (let k = 0; k < 3; k++) if (r() < .6) c.fillRect(x + 9 + k * 15, q, 8, 11); } c.fillStyle = '#d8d3cc'; c.fillRect(0, 396, W, 50); c.fillStyle = y; c.fillRect(0, 446, W, H); c.fillStyle = '#fff'; for (let x = 20; x < W; x += 100) c.fillRect(x, 516, 56, 7); }, yer: 410 },
    kasaba: { h: 330, ciz(c, r, a = '#a8dcff', b = '#fff8ea', t = '#d9c4a4') { skyGrad(c, a, b, 370); ['#f2a48a', '#f7d08a', '#a8d4c0', '#c0b4e4', '#f5b8c8', '#a8c8ec'].forEach((f, i) => { const x = i * 152 - 6, h = 170 + (i * 47) % 70; c.fillStyle = f; c.fillRect(x, 370 - h, 146, h); poly(c, [[x - 6, 370 - h], [x + 73, 370 - h - 54], [x + 152, 370 - h]], '#a8584a'); c.fillStyle = '#fff8ec'; [[24, 34], [88, 34], [24, 94], [88, 94]].forEach(([p, q]) => { if (q < h - 60) { c.fillRect(x + p, 370 - h + q, 34, 40); c.fillStyle = '#8ab8d8'; c.fillRect(x + p + 4, 370 - h + q + 4, 26, 32); c.fillStyle = '#fff8ec'; } }); c.fillStyle = '#7a5038'; c.fillRect(x + 56, 318, 34, 52); }); c.fillStyle = t; c.fillRect(0, 370, W, H); for (let y = 0; y < 8; y++) for (let x = 0; x < 16; x++) rrect(c, x * 60 + (y % 2) * 30 - 30, 376 + y * 29, 54, 23, 6, 'rgba(120,90,60,.12)'); }, yer: 384 },
    oda: { h: 360, ciz(c, r, a = '#fde8d8', b = '#f7d5bf', z = '#c98f5e', k = '#e8605a') { c.fillStyle = a; c.fillRect(0, 0, W, 384); c.fillStyle = b; for (let x = 0; x < W; x += 60) c.fillRect(x, 0, 28, 384); c.fillStyle = z; c.fillRect(0, 384, W, H); c.fillStyle = '#fffaf2'; c.fillRect(0, 372, W, 14); for (let y = 418; y < H; y += 34) cizgi(c, 0, y, W, y, 'rgba(70,40,20,.18)', 2); ell(c, 450, 506, 320, 62, k); ell(c, 450, 506, 276, 48, 'rgba(255,255,255,.25)'); }, yer: 400 },
    karo: { h: 340, ciz(c, r, a = '#e4f4f2', b = '#ffffff', z = '#f7e0c4', k = '#e8b48a') { c.fillStyle = b; c.fillRect(0, 0, W, 370); for (let y = 0; y < 8; y++) for (let x = 0; x < 19; x++) rrect(c, x * 49 + 2, y * 47 + 2, 45, 43, 4, (x + y) % 5 ? a : a + '88'); for (let y = 0; y < 5; y++) for (let x = 0; x < 13; x++) { c.fillStyle = (x + y) % 2 ? z : k; c.fillRect(x * 72, 370 + y * 50, 72, 50); } c.fillStyle = 'rgba(80,50,30,.25)'; c.fillRect(0, 366, W, 7); }, yer: 390 },
    raf: { h: 90, raf: [156, 292, 428], ciz(c, r, a = '#f3dcc4', b = '#a8703f', z = '#8a5a34') { c.fillStyle = a; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,255,255,.25)'; for (let x = 0; x < W; x += 90) c.fillRect(x, 0, 44, 500); [40, 190, 326, 462].forEach((y, i) => { if (!i) return; c.fillStyle = 'rgba(60,30,10,.18)'; c.fillRect(30, y + 14, W - 60, 12); c.fillStyle = b; c.fillRect(24, y, W - 48, 15); }); [30, W - 44].forEach(x => { c.fillStyle = b; c.fillRect(x - 6, 20, 20, 450); }); c.fillStyle = z; c.fillRect(0, 500, W, H); for (let y = 526; y < H; y += 26) cizgi(c, 0, y, W, y, 'rgba(255,255,255,.12)', 2); }, yer: 506 },
    sahne: { h: 380, ciz(c, r, a = '#3a2457', k = '#c9384a', z = '#b87a48') { c.fillStyle = a; c.fillRect(0, 0, W, 420); for (let i = 0; i < 4; i++) { const x = 180 + i * 180; poly(c, [[x - 12, 40], [x + 12, 40], [x + 120, 430], [x - 120, 430]], 'rgba(255,240,180,.12)'); circ(c, x, 44, 15, '#fff0b0'); } c.fillStyle = z; c.fillRect(0, 410, W, H); for (let x = 0; x < W; x += 60) cizgi(c, 450 + (x - 450) * .8, 410, x * 1.3 - 135, H, 'rgba(60,30,10,.2)', 2); for (const s of [0, 1]) for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? k : k + 'cc'; c.fillRect(s ? W - 26 - i * 26 : i * 26, 0, 26, 420 - i * 8); } c.fillStyle = k; c.fillRect(0, 0, W, 30); for (let i = 0; i < 16; i++) circ(c, 28 + i * 56, 30, 28, k); }, yer: 420, kenar: 110 },
    col: { h: 330, ciz(c, r, a = '#ffcf8a', b = '#fff2d4', k = '#ecc07a', p = 1) { skyGrad(c, a, b, 350); if (+p) { poly(c, [[120, 350], [270, 150], [420, 350]], '#d9a860'); poly(c, [[270, 150], [420, 350], [320, 350]], '#c08c48'); poly(c, [[380, 350], [480, 220], [580, 350]], '#d9a860'); poly(c, [[480, 220], [580, 350], [515, 350]], '#c08c48'); } c.fillStyle = k; c.beginPath(); c.moveTo(0, 360); c.quadraticCurveTo(220, 300, 460, 350); c.quadraticCurveTo(700, 390, W, 330); c.lineTo(W, H); c.lineTo(0, H); c.fill(); for (let i = 0; i < 8; i++) { c.strokeStyle = 'rgba(160,100,40,.25)'; c.lineWidth = 3; c.beginPath(); c.moveTo(i * 120, 400 + (i * 53) % 170); c.quadraticCurveTo(i * 120 + 70, 384 + (i * 53) % 170, i * 120 + 150, 400 + (i * 53) % 170); c.stroke(); } }, yer: 372 },
    kar: { h: 320, ciz(c, r, a = '#a8c8ec', b = '#f0f6ff', k = '#ffffff', t = '#dce9f6') { skyGrad(c, a, b, 340); hill(c, 200, 350, 360, 110, t); hill(c, 700, 350, 380, 130, t); c.fillStyle = k; c.beginPath(); c.moveTo(0, 340); c.quadraticCurveTo(300, 300, 520, 345); c.quadraticCurveTo(720, 380, W, 325); c.lineTo(W, H); c.lineTo(0, H); c.fill(); dots(c, r, 130, [0, 0, W, 330], ['#ffffff'], 1.4, 4); for (let i = 0; i < 14; i++) ell(c, r() * W, between(r, 390, 580), between(r, 50, 110), 9, t); }, yer: 360 },
    magara: { h: 300, ciz(c, r, a = '#4a3f5c', b = '#2c2440', k = '#6a5a70') { skyGrad(c, b, a, H); for (let i = 0; i < 17; i++) { const x = i * 56, h = between(r, 40, 130); poly(c, [[x, 0], [x + 60, 0], [x + 30, h]], '#231b34'); } ell(c, 450, 300, 300, 130, 'rgba(255,200,110,.09)'); c.fillStyle = k; c.beginPath(); c.moveTo(0, 410); c.quadraticCurveTo(240, 370, 460, 405); c.quadraticCurveTo(700, 440, W, 395); c.lineTo(W, H); c.lineTo(0, H); c.fill(); dots(c, r, 120, [0, 430, W, H], ['#ffffff22', '#00000033'], 2, 7); [[90, 60, '#7ae0e8'], [820, 80, '#e08af0'], [600, 30, '#f0d06a']].forEach(([x, d, f]) => { for (let i = -2; i < 3; i++) poly(c, [[x + i * 15 - 8, 404 + d * .1], [x + i * 15 + i * 7, 404 - d + Math.abs(i) * 14], [x + i * 15 + 8, 404 + d * .1]], i % 2 ? f : f + 'bb'); }); }, yer: 416 },
    kale: { h: 330, ciz(c, r, a = '#c8b4f0', b = '#ffe4ee', s = '#a8a4c0', g = '#98cf86') { skyGrad(c, a, b, 360); const kule = (x, w, y) => { c.fillStyle = s; c.fillRect(x, y, w, 370 - y); for (let i = 0; i < 4; i++) c.fillRect(x + i * w / 3.5, y - 14, w / 7, 16); c.fillStyle = 'rgba(50,40,90,.45)'; rrect(c, x + w / 2 - 8, y + 36, 16, 30, 8, 'rgba(50,40,90,.45)'); }; kule(270, 360, 230); kule(230, 84, 140); kule(590, 84, 140); kule(396, 110, 110); [[272, 140, 60], [632, 140, 60], [451, 110, 74]].forEach(([x, y, w], i) => poly(c, [[x - w, y - 12], [x, y - 92], [x + w, y - 12]], ['#e8708a', '#7a8ae0', '#e8a04a'][i])); rrect(c, 416, 286, 70, 90, 35, '#6a4a3a'); c.fillStyle = g; c.fillRect(0, 364, W, H); poly(c, [[416, 366], [486, 366], [580, H], [320, H]], '#e8d6b0'); dots(c, r, 170, [0, 370, W, H], ['#ffffff44', '#5a9a5a55'], 1, 3); }, yer: 380 },
    gol: { h: 270, ciz(c, r, a = '#ffc4a8', b = '#fff0d8', s = '#6ab4d0', g = '#7fbf70') { skyGrad(c, a, b, 290); hill(c, 150, 300, 260, 80, '#7a9a9a'); hill(c, 500, 300, 330, 110, '#8aaaa4'); hill(c, 820, 300, 240, 70, '#7a9a9a'); c.fillStyle = s; c.fillRect(0, 284, W, 160); for (let i = 0; i < 26; i++) { c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(r() * W, between(r, 296, 420), between(r, 24, 80), 3); } c.fillStyle = g; c.beginPath(); c.moveTo(0, 436); c.quadraticCurveTo(300, 400, 560, 440); c.quadraticCurveTo(760, 466, W, 420); c.lineTo(W, H); c.lineTo(0, H); c.fill(); dots(c, r, 160, [0, 450, W, H], ['#ffffff44', '#4a8a4455'], 1, 3); }, yer: 446 },
    guverte: { h: 260, ciz(c, r, a = '#8fd8f8', b = '#eefaff', s = '#3f9acb', t = '#c99a66') { skyGrad(c, a, b, 230); c.fillStyle = s; c.fillRect(0, 226, W, 90); for (let i = 0; i < 20; i++) { c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(r() * W, between(r, 234, 300), 40, 3); } c.fillStyle = t; c.fillRect(0, 370, W, H); for (let y = 370; y < H; y += 30) cizgi(c, 0, y, W, y, 'rgba(70,40,10,.28)', 3); for (let x = 20; x < W; x += 72) { c.fillStyle = '#9a6a3c'; c.fillRect(x, 292, 14, 84); } c.fillStyle = '#b07a46'; c.fillRect(0, 280, W, 18); }, yer: 384 },
  };

  // hazır nesneler (game.js içindeki K türleri): [bölge, nesne]
  const NESNE = {
    gunes: R => ['tek', { k: 'sun', x: 800, y: 74, s: 104, col: '#ffc845', n: 12, face: R() < .6 }], ay: R => ['tek', { k: 'moon', x: 96, y: 76, s: 84 }],
    bulut: R => ['gok', { k: 'cloud', s: between(R, 100, 140) }], yildiz: R => ['gok', { k: 'star', s: between(R, 34, 46), col: pick(R, PAL.star) }],
    balon: R => ['gok', { k: 'balloon', s: between(R, 72, 90), col: pick(R, PAL.main) }], ucurtma: R => ['gok', { k: 'kite', s: between(R, 76, 92), col: pick(R, PAL.main), col2: pick(R, PAL.main) }],
    sicakbalon: R => ['gok', { k: 'airballoon', s: between(R, 110, 140), col: pick(R, PAL.main), col2: pick(R, PAL.main), n: 3 }], gezegen: R => ['gok', { k: 'planet', s: between(R, 72, 108), col: pick(R, PAL.planet), col2: pick(R, PAL.star), ring: R() < .5 }],
    ev: R => ['ufuk', { k: 'house', s: between(R, 130, 160), col: pick(R, PAL.main), col2: pick(R, PAL.roof), dc: pick(R, PAL.main), chim: R() < .5, win1: R() < .8, win2: R() < .8 }],
    agac: R => ['ufuk', { k: 'tree', s: between(R, 110, 145), col: pick(R, ['#3c9a45', '#3c9a45', '#e88b2a']), apples: R() < .5 }], cam: R => ['ufuk', { k: 'pine', s: between(R, 105, 140), snow: false }], karlicam: R => ['ufuk', { k: 'pine', s: between(R, 105, 140), snow: true }],
    bank: R => ['yer', { k: 'bench', s: between(R, 96, 116), col: pick(R, PAL.main) }], cali: R => ['yer', { k: 'bush', s: between(R, 84, 108), col: '#3c9a45', berries: R() < .5 }], cicek: R => ['yer', { k: 'flower', s: between(R, 46, 60), col: pick(R, PAL.petal) }],
    cit: R => ['yer', { k: 'fence', s: 54, n: 5 + Math.floor(R() * 3), col: pick(R, PAL.fence) }], araba: R => ['yer', { k: 'car', s: between(R, 92, 114), col: pick(R, PAL.main), flip: R() < .5 }], cadir: R => ['ufuk', { k: 'tent', s: between(R, 116, 145), col: pick(R, PAL.main), flag: R() < .6, door: true, flip: R() < .5 }],
    semsiye: R => ['yer', { k: 'umbrella', s: between(R, 90, 114), col: pick(R, PAL.main), flip: R() < .5 }], lamba: R => ['ufuk', { k: 'lamp', s: between(R, 116, 140), lit: R() < .7 }], kaktus: R => ['ufuk', { k: 'cactus', s: between(R, 92, 126), armL: R() < .7, armR: R() < .7, bloom: R() < .5 }],
    kardanadam: R => ['yer', { k: 'snowman', s: between(R, 108, 130), col: pick(R, PAL.main), hat: R() < .6, n: 3 }], iglo: R => ['yer', { k: 'igloo', s: between(R, 140, 165), door: true, flip: R() < .5 }], hediye: R => ['yer', { k: 'gift', s: between(R, 52, 72), col: pick(R, PAL.main), col2: pick(R, PAL.star), bow: R() < .8 }],
    balik: R => ['gok', { k: 'fish', s: between(R, 72, 104), col: pick(R, PAL.fish), stripe: R() < .5, flip: R() < .5 }], yosun: R => ['yer', { k: 'weed', s: between(R, 84, 112), col: pick(R, PAL.weed), ph: R() * 6 }], tekne: R => ['su', { k: 'boat', s: between(R, 88, 112), col: pick(R, PAL.main), col2: pick(R, PAL.sail), flag: R() < .5, flip: R() < .5 }],
    pencere: R => ['duvar', { k: 'window', s: 158, col: pick(R, PAL.main), pot: R() < .6 }], cerceve: R => ['duvar', { k: 'frame', s: between(R, 96, 122), col: pick(R, PAL.pastel), sun: R() < .6 }], saat: R => ['duvar', { k: 'clock', s: between(R, 78, 94), col: pick(R, PAL.main), h: Math.floor(R() * 8) * .785, m: -Math.PI / 2 }],
    donmedolap: R => ['tek', { k: 'wheel', x: 690, y: 206, s: 290, col: pick(R, PAL.main), n: 8 }], tahta: () => ['tek', { k: 'board', x: 450, y: 170, s: 340, sum: true, sun: true, star: true }],
  };

  const BOLUM = `
Kuzu Bayırı|cayir|gunes bulut*3 cit*2 cicek*5|🐑 🐄 🐐|🐕 🐇 🐓 🦋 🌷|🐝 🐞 🍀 🌼 🐛
Balon Yarışı|cayir:#ffd0a8,#fff4e0,#a8d488,#92c274|sicakbalon*5 bulut*2 agac*2|🚙 🎪|🚩 🧺 🎈 🎺 🧢|📷 🧃 🍎 🌼 🎫
Çiçekli Yol|yollu|gunes bulut*2 ev*2 agac*3 cicek*8|🚲 🛵|🐈 🐕 🦋 🧺 🌻|🐝 🐞 🌷 🍄 🐌
Yaz Sahili|deniz|gunes bulut*2 tekne*3 semsiye*3|🐬 🏄|🦀 🐚 🏐 🩴 🐢|⭐ 🍦 🥥 🕶️ 🥤
Sevimli Oda|oda:#fde4ec,#f9d2de,#d9a878,#a88ae0|pencere cerceve*2 saat balon|🧸 🛋️ 🎸|🐈 🪴 🎈 🎮 📚|🧦 🎀 🍪 🧩 ✏️
Dağ Evi|dag|bulut*2 ev*2 cam*4 cit|🦌 🐻|🐿️ 🦊 🎒 🪵 🦅|🌲 🍄 🌼 🥾 🧭
Manav Dükkânı|raf:#fdf0d0,#8fb060,#7a9a50||🍉 🍍|🍎 🍐 🍊 🍇 🍌 🥕 🌽 🍅 🍆 🥦|🍓 🍒 🍋 🧅 🥔 🥑
Kasaba Meydanı|kasaba|gunes bulut*2 bank*2 lamba*2|🚲 🐕 🛵|🐈 ⛲ 🌷 🎻 🐦|🥐 📰 🎈 🌹 ☕
Kardan Adam Şenliği|kar|bulut*2 karlicam*4 kardanadam*3|🛷 🦌|🎿 ⛸️ 🧣 🐧 🧤|❄️ ☕ 🥕 🐦 ⭐
Kurbağa Gölü|gol|gunes bulut*2 cicek*4 cali*2|🦢 🦆 🛶|🐸 🐢 🦆 🌾 🦋|🐌 🐞 🍄 🌼 🐛
Mutlu Mutfak|karo|pencere saat cerceve|🍲 🍳 👨‍🍳|🫖 🧁 🍞 🥧 🧀 🍯|🥚 🍅 🧂 🥄 🍋 🧅
Kitapçı|raf:#efe0f5,#7a5a8a,#5a4468||📚 🦉|📕 📗 📘 📙 🕯️ 🌍 🪴 📖 ☕|✏️ 🔖 👓 🗝️ ⏳
Roket Üssü|uzay|yildiz*3 gezegen*4|🚀 🛸|🛰️ 👽 🤖 ☄️ 👩‍🚀|🔭 🔋 🌟 📡 🔧
Kale Şenliği|kale|bulut*2 balon*3 cicek*4|🐉 🐎 🦄|👑 🛡️ ⚔️ 🏹 🎺|🗝️ 🌹 🍗 💎 🔔
Orman Okulu|orman|cicek*4 cali*2 bank|🦌 🐻 🦊|🦉 🐿️ 🦔 🐇 🎒|🍄 🌰 🐛 ✏️ 📖
Tiyatro Gecesi|sahne||🎭 🎹 👸|🎩 🎻 💐 👑 🎺 🪑|🌹 🎵 🎫 ⭐ 🎀
Karavan Tatili|dag:#ffc9a0,#fff3dc,#9a8aa8,#b9c87a|gunes cadir*2 cam*3 cit|🚐 🏕️|🔥 🎸 🐕 🚲 🪑|☕ 🧭 🌭 🎒 🌼
Tersane|deniz:#a8c8e0,#f0f4f8,#4a88a8,#b8a890|bulut*3 tekne*4|🚢 🏗️|⚓ 🧰 📦 🐈 🔨|🔧 🔩 🐟 🪣 🧤
Oyuncak Dükkânı|raf:#ffe4ee,#e88aa8,#c97a9a||🧸 🦖 🤖|🚂 🚗 🎲 🪀 🥁 🪁 ⚽ 🎮 🦄|🧩 🎈 🎁 ⭐ 🍭
Piramit Keşfi|col|gunes bulut kaktus*3|🐪 🐫 🛖|🏺 🧭 🦂 🐍 🎒|💀 🗝️ 📜 💎 🪔
Gece Şehri|sehir:#1c1f4a,#5a3f7a,#2f2f5a,#3c3f4c|ay yildiz*4 lamba*3 araba*3|🚌 🚕|🐈 🛵 🌭 🎷 🚲|🦉 📱 ☕ 🎈 🌹
Kovboy Kasabası|col:#ffb87a,#ffe9c8,#d9a870,0|gunes kaktus*4 ev*2 cit|🐎 🐂|🤠 🪕 🌵 🛢️ 🐍|💰 ⭐ 👢 🥃 🔔
Balık Pazarı|kasaba:#b8d8e8,#f4f8fa,#a8b8c0|bulut*2 semsiye*3|🐟 🐈 ⚖️|🦞 🐙 🦑 🦀 📦 🧊|🐠 🦐 🍋 🔔 🪣
Doğum Günü Partisi|oda:#fff3c4,#ffe89a,#c9a0d8,#7fc8ee|balon*5 cerceve hediye*4|🎂 🤡|🎁 🧁 🎈 🍕 🧸 🪅|🎉 🍭 🍬 🥤 🎀
Penguen Kolonisi|kar:#88b4dc,#e4f0fc,#f4faff,#c8dcf0|iglo*2 bulut*2|🐧 🦭 🐻‍❄️|🐟 🎿 🧊 🐧 🛷|❄️ ⭐ 🥚 🧣 🐠
Derin Deniz|sualti|balik*5 yosun*4|🐋 🦈 🐙|🐢 🐡 🦑 🐬 ⚓|🐚 💎 ⭐ 🦐 🗝️
Korsan Güvertesi|guverte|bulut*3 tekne*1|🦜 🏴‍☠️ ⚓|🗺️ 🧭 🪝 📦 💰 🔭 🐒|🗝️ 💎 🍌 🪙 🐟
Kristal Mağara|magara||🐉 🦇 🧙|💎 🕯️ 🔮 🦇 ⛏️ 🗝️|🍄 🕷️ 💀 🪙 📜 🐀
Sonbahar Ormanı|orman:#c9803a,#ffe8b8,#c8a050|cali*2 bank*2|🦌 🐻 🦊|🐿️ 🦔 🎃 🦉 🧺|🍂 🍁 🌰 🍄 🍎
Müzik Mağazası|raf:#dff0f4,#4a7a9a,#3a5a7a||🎸 🎷 🎹|🎺 🎻 🥁 🎧 🎤 📻 🪕 🪗|🎵 🎶 🔔 💿 ⭐
Pastane Mutfağı|karo:#fde8f0,#fffafc,#fff0d8,#f7c8d4|pencere saat|🎂 👩‍🍳 🍰|🧁 🍩 🥧 🍪 🥐 🍞|🍓 🍒 🥚 🍫 🥛 🍯
Lunapark Akşamı|cayir:#6a4a9a,#f7a8b8,#5a9a6a,#4a8a5e|donmedolap yildiz*3 balon*3|🎠 🎪 🎢|🍿 🧸 🎯 🍦 🎡|🍭 🎟️ 🍬 🌭 ⭐
Balerin Provası|sahne:#4a5a8a,#e88aa8,#d9b08a||🩰 💃 🎹|💐 🎻 👗 🪑 🪞 🎀|🌹 ⭐ 🎵 👑 🥤
Hayvan Barınağı|kasaba:#c8ecd8,#fffbe8,#c4d8a8|gunes cit*2 bulut|🐕 🐈 🐩|🐇 🦜 🐢 🐹 🏠|🦴 🧶 🐟 🥕 🎾
Kış Pazarı|kar:#4a5a8a,#c8b8e0,#f0f4ff,#ccd8f0|ay karlicam*4 lamba*2|🛷 ⛄ 🎄|🧣 🧤 🕯️ 🎁 🔔|☕ 🍪 🍬 ❄️ ⭐
Fırtınalı Liman|deniz:#6a7a9a,#b8c4d4,#3a6a8a,#a89a88|bulut*5 tekne*4|⚓ 🐋 🚢|☂️ 🦑 📦 🐙 🔦|⚡ 🐟 🥾 🔔 🧭
Sihir Akademisi|kale:#3a3a7a,#b88ad0,#6a6a90,#6aa078|ay yildiz*3|🧙 🦄 🐉|🦉 🔮 🎩 📖 🐈‍⬛ 🧹|⭐ 🗝️ 🕯️ 🧪 🍄
Tavşan Bahçesi|cayir:#c8ecff,#fffbea,#b4dc8c,#9cca78|ev cit*3 cicek*6 bulut*2|🐇 🐰 🐓|🥕 🥬 🧺 🦋 🐿️|🐞 🌷 🍓 🐝 🥚
Eczane Dolabı|raf:#e4f6ee,#5aa88a,#3f8a70||🧑‍⚕️ 🩺 ⚖️|💊 🧴 🧪 🌡️ 🩹 🍯 🌿 🧼|💉 🦷 🔬 👓 🍋
Uzay Pazarı|uzay:#0f2a4a,#2f6a7a,#a88a9a|gezegen*3 yildiz*4|🛸 👾 🚀|👽 🤖 🍕 🪐 🛰️ 🌮|🔋 💿 🍩 🔩 ⭐
Tropik Lagün|deniz:#7ae0e8,#fffbe0,#2fc4b8,#f8e4b0|gunes tekne*2 bulut|🏝️ 🦩 🐢|🦜 🍍 🥥 🐠 🐒 🌺|🐚 🍹 🦀 🍌 ⭐
Robot Atölyesi|karo:#d8dee8,#eef2f8,#aab4c4,#98a4b8|saat*2 cerceve|🤖 🦾 🖥️|⚙️ 🔧 🔨 🧲 🔋 💡|🔩 🔌 📎 🪛 💾
Eski Garaj|oda:#d8d0c4,#c8beb0,#9a948c,#6a6a72|cerceve*2 saat araba*2|🏍️ 🚗 🛵|🧰 🛢️ 🔧 📻 🚲 🪜|🔩 🔑 🧤 🥤 🐀
Peri Ormanı|orman:#6a5aa8,#f4d8f8,#8ac49a|cicek*6 yildiz*2|🧚 🦄 🦌|🦋 🦉 🍄 🔮 🕯️|⭐ 🐞 🌸 🐌 💎
Tapınak Kalıntıları|dag:#f7c890,#fff0d4,#a8987a,#c8b880|gunes kaktus agac*2|🗿 🏛️ 🐒|🏺 🐍 🦜 🗡️ 🧭|💀 🗝️ 📜 🪙 🦎
Çatıda Yıldız Partisi|sehir:#141a4a,#7a4a8a,#3a3468,#8a6a5a|ay yildiz*5 bank*2|🔭 🎸 🐈|🪴 🕯️ 🍕 🎧 🎈 🪑|🍿 🥤 🌹 📱 ⭐
Vahşi Batı Treni|yollu:#ffc890,#fff0d8,#d8bc78,#a89078|gunes kaktus*3 bulut*2 cit|🚂 🐎 🐂|🚃 🤠 🪕 🧳 🌵|💰 🔔 👢 🐍 ⭐
Buz Mağarası|magara:#5a8ab8,#24406a,#a8cce4||🐻‍❄️ 🐧 🦣|💎 🧊 🐟 🔦 🛷 🦇|❄️ ⭐ 🥚 🧤 🦴
Kabus Köşkü|oda:#5a4a6a,#4e3f5e,#6a4a3a,#8a2f4a|pencere cerceve*2 saat|👻 🧛 🐈‍⬛|🕯️ 🎃 🪞 🦇 🕰️ 🔮|🕷️ 💀 🗝️ 🌹 🐀
Büyük Kutlama|kasaba:#3a2f6a,#f7a08a,#b8a0a8|yildiz*3 balon*4 lamba*2|🎆 🎪 🥁|🎉 🎺 💃 🎈 🎂 🐕|🥂 🎁 ⭐ 🎀 🍬`.trim().split('\n');

  const slug = s => s.toLocaleLowerCase('tr').replace(/[çğıöşüâ]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a' }[c])).replace(/[^a-z0-9]+/g, '-');
  const SEV = i => i < 10 ? { diff: 'Kolay', minS: 42, par: 70 } : i < 24 ? { diff: 'Orta', minS: 34, par: 95 } : i < 38 ? { diff: 'Zor', minS: 30, par: 115 } : { diff: 'Uzman', minS: 26, par: 140 };
  const yeni = BOLUM.map((satir, i) => {
    const [name, fon, nes, buyuk, orta, kucuk] = satir.split('|').map(x => x.trim()), id = 'y-' + slug(name);
    const [ft, fr] = fon.split(':'), F = FON[ft], renk = fr ? fr.split(',') : [], S = SEV(i);
    const gr = [buyuk, orta, kucuk].map(x => x.split(/\s+/).filter(Boolean));
    gr.forEach(g => { const y = [...new Set(g)].filter(e => !SWAP.some(s => s.includes(e))); if (y.length > 1) SWAP.push(y); });
    SCENES[id] = R => {
      const B = builder(R), yer = F.yer || F.h + 24, k = F.kenar || 24;
      const BOLGE = { gok: [k, 34, W - k, F.h - 40], duvar: [90, 80, W - 90, F.h - 90], ufuk: [k + 20, yer - 70, W - k - 20, yer + 14], yer: [k, yer + 20, W - k, H - 22], su: [40, 230, W - 40, 340] };
      const koy = nes.split(/\s+/).filter(Boolean).flatMap(p => { const [t, n] = p.split('*'); return Array.from({ length: +n || 1 }, () => NESNE[t](R)); });
      koy.sort((a, b) => (b[0] === 'tek') - (a[0] === 'tek') || (b[0] === 'ufuk') - (a[0] === 'ufuk'));
      koy.forEach(([z, o]) => (z === 'tek' ? B.add(o) : B.put(o, BOLGE[z], 5)));
      const sirayla = (list, n, a, b, z, pad) => { for (let q = 0; q < n; q++) B.put({ k: 'emoji', e: list[q % list.length], s: between(R, a, b) }, z, pad); };
      if (F.raf) {
        F.raf.forEach((y, q) => { sirayla(gr[1].slice(q * 3).concat(gr[1]), 7, 58, 70, [70, y - 2, W - 70, y + 2], 8); sirayla(gr[2].slice(q * 2).concat(gr[2]), 4, 40, 48, [66, y + 10, W - 66, y + 12], 5); });
        sirayla(gr[0], 3, 74, 88, [60, 536, W - 60, 548], 8); sirayla(gr[2], 8, 38, 46, [30, 530, W - 30, 574], 5);
      } else {
        sirayla(gr[0], 4, 76, 92, [k + 20, yer + 6, W - k - 20, H - 54], 7);
        if (ft === 'sualti' || ft === 'uzay') { sirayla(gr[0], 3, 80, 96, BOLGE.gok, 8); sirayla(gr[1], 9, 50, 64, BOLGE.gok, 6); sirayla(gr[2], 9, 36, 46, BOLGE.yer, 4); sirayla(gr[2], 5, 34, 44, BOLGE.gok, 5); }
        else { sirayla(gr[1], 9, 50, 62, BOLGE.yer, 5); sirayla(gr[2], 12, 36, 46, BOLGE.yer, 4); if (ft === 'oda' || ft === 'karo' || ft === 'sahne' || ft === 'magara') sirayla(gr[2], 5, 38, 48, BOLGE.gok, 6); }
      }
      return { bg: (c, r) => F.ciz(c, r, ...renk), objs: B.objs };
    };
    return Object.assign({ id, name, scene: id, seed: 7001 + i * 53 }, S, i ? null : { ac: true });
  });
  LEVELS.splice(LEVELS.findIndex(L => L.yb), 0, ...yeni);
};

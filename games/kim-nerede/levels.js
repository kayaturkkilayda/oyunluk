/*
 * Kim Nerede? — bölüm verisi ve ipucu değerlendirici.
 * Her bölüm: N×N kat planı (rooms: oda harfleri, objs: eşyalar), N kişi (sonuncusu kurban),
 * çözüm (sol: her kişinin [satır, sütun] yeri) ve ipuçları (clues: [tür, ...]).
 * Kurallar: her satırda ve her sütunda tam bir kişi vardır; kimse engel eşyanın (masa, bitki, dolap...)
 * üstünde duramaz; katil, kurbanla aynı odada bulunan tek kişidir.
 * `ac: true` bölüm baştan açıktır (sonradan eklenenlerin ilki).
 * Her bölümün tek çözümü olduğunu doğrulamak için: node tools/check-puzzles.js
 */
(function (root) {
  'use strict';

  // eşyalar: stand = üstünde durulabilir mi
  const OBJ = {
    c: { name: 'sandalye', emoji: '🪑', stand: true, on: 'bir sandalyede oturuyordu', side: 'bir sandalyenin yanındaydı' },
    k: { name: 'koltuk', emoji: '🛋️', stand: true, on: 'bir koltukta oturuyordu', side: 'bir koltuğun yanındaydı' },
    y: { name: 'yatak', emoji: '🛏️', stand: true, on: 'bir yatağın üstündeydi', side: 'bir yatağın yanındaydı' },
    h: { name: 'halı', emoji: '', stand: true, on: 'bir halının üstünde duruyordu', side: 'bir halının yanındaydı' },
    T: { name: 'masa', emoji: '', stand: false, side: 'bir masanın yanındaydı' },
    B: { name: 'bitki', emoji: '🪴', stand: false, side: 'bir saksı bitkisinin yanındaydı' },
    D: { name: 'kitaplık', emoji: '📚', stand: false, side: 'bir kitaplığın yanındaydı' },
    P: { name: 'piyano', emoji: '🎹', stand: false, side: 'piyanonun yanındaydı' },
    S: { name: 'şömine', emoji: '🔥', stand: false, side: 'şöminenin yanındaydı' },
    A: { name: 'çam ağacı', emoji: '🎄', stand: false, side: 'çam ağacının yanındaydı' },
    K: { name: 'küvet', emoji: '🛁', stand: false, side: 'küvetin yanındaydı' },
    H: { name: 'hediye', emoji: '🎁', stand: false, side: 'bir hediye paketinin yanındaydı' },
  };

  const LEVELS = [
    {
      id: 'sahil-evi', title: 'Sahil Evi', diff: 'Kolay', target: 4 * 60,
      story: 'Fırtınalı bir gece, sahildeki küçük evde ışıklar bir anlığına söndü. Işıklar geri geldiğinde ev sahibi Bay Rüzgâr yerde yatıyordu. Evde başka üç kişi vardı.',
      rooms: { S: ['Salon', 'salonda', '#ffe6c7'], M: ['Mutfak', 'mutfakta', '#d8f0dc'], T: ['Teras', 'terasta', '#d6ecfa'], Y: ['Yatak odası', 'yatak odasında', '#f2dcf0'] },
      grid: [
        'SSMM',
        'SSMM',
        'TTYY',
        'TTYY'],
      objs: [
        '.c.T',
        'B..c',
        '..y.',
        'c..B'],
      people: [
        { name: 'Selin', emoji: '👩‍🎨', gen: "Selin'in" },
        { name: 'Kerem', emoji: '🧑‍🔧', gen: "Kerem'in" },
        { name: 'Nevin', emoji: '👵', gen: "Nevin'in" },
        { name: 'Bay Rüzgâr', emoji: '🧔', gen: "Bay Rüzgâr'ın" },
      ],
      sol: [[0, 2], [2, 1], [1, 3], [3, 0]],
      clues: [
        ['above', 0, 2],
        ['room', 1, 'T'],
        ['side', 1, 'y'],
        ['above', 2, 1],
        ['on', 3, 'c'],
      ],
    },
    {
      id: 'kitapci', title: 'Eski Kitapçı', diff: 'Kolay', target: 6 * 60,
      story: 'Şehrin en eski kitapçısında kapanış saatinden sonra bir çığlık duyuldu. Dükkânın sahibi Bayan Sayfa yerde bulundu. İçeride dört müşteri kalmıştı.',
      rooms: { V: ['Vitrin', 'vitrinde', '#ffe6c7'], O: ['Okuma köşesi', 'okuma köşesinde', '#d8f0dc'], K: ['Kasa', 'kasada', '#fff3b8'], D: ['Depo', 'depoda', '#e3e0f7'], A: ['Arka oda', 'arka odada', '#f9dcd8'] },
      grid: [
        'VVVKK',
        'VVVKK',
        'OODDK',
        'OODDA',
        'OODAA'],
      objs: [
        'B.c.T',
        '.D..c',
        'k.D..',
        '.h..c',
        'c..Dy'],
      people: [
        { name: 'Ozan', emoji: '🧑‍🎓', gen: "Ozan'ın" },
        { name: 'Melek', emoji: '👩‍💼', gen: "Melek'in" },
        { name: 'Tarık', emoji: '👨‍🍳', gen: "Tarık'ın" },
        { name: 'Defne', emoji: '👩‍🔬', gen: "Defne'nin" },
        { name: 'Bayan Sayfa', emoji: '👩‍🦳', gen: "Bayan Sayfa'nın" },
      ],
      sol: [[1, 0], [2, 1], [4, 4], [3, 3], [0, 2]],
      clues: [
        ['room', 0, 'V'],
        ['side', 1, 'k'],
        ['side', 2, 'D'],
        ['room', 3, 'D'],
        ['room', 4, 'V'],
        ['on', 4, 'c'],
      ],
    },
    {
      id: 'pastane', title: 'Gece Pastanesi', diff: 'Orta', target: 9 * 60,
      story: 'Gece yarısı açık olan pastanede yeni tarifin sahibi Usta Şeker hareketsiz bulundu. Tarif defteri ortada yoktu.',
      rooms: { S: ['Satış salonu', 'satış salonunda', '#ffe0ea'], F: ['Fırın odası', 'fırın odasında', '#ffe6c7'], K: ['Kiler', 'kilerde', '#e8e2d4'], O: ['Ofis', 'ofiste', '#dcecfa'], B: ['Bahçe', 'bahçede', '#d8f0dc'] },
      grid: [
        'SSSFF',
        'SSSFF',
        'BBKKF',
        'BBKOO',
        'BBKOO'],
      objs: [
        'cTc.T',
        '.c...',
        'B..D.',
        '.c..c',
        'c.BT.'],
      people: [
        { name: 'Ahu', emoji: '👩‍🍳', gen: "Ahu'nun" },
        { name: 'Bora', emoji: '🧑‍💼', gen: "Bora'nın" },
        { name: 'Cemre', emoji: '👩‍🎤', gen: "Cemre'nin" },
        { name: 'Doruk', emoji: '🧑‍🚀', gen: "Doruk'un" },
        { name: 'Usta Şeker', emoji: '👨‍🍳', gen: "Usta Şeker'in" },
      ],
      sol: [[1, 2], [2, 1], [3, 4], [0, 3], [4, 0]],
      clues: [
        ['side', 0, 'c'],
        ['above', 1, 2],
        ['room', 1, 'B'],
        ['on', 2, 'c'],
        ['notRoom', 2, 'B'],
        ['above', 3, 4],
        ['room', 3, 'F'],
      ],
    },
    {
      id: 'konak', title: 'Tepedeki Konak', diff: 'Zor', target: 13 * 60,
      story: 'Tepedeki konakta vasiyet okunacaktı. Ama avukat gelmeden konağın sahibi Bay Mürekkep yere yığıldı. Konakta beş mirasçı vardı.',
      rooms: { G: ['Giriş holü', 'giriş holünde', '#ffe6c7'], C: ['Çalışma odası', 'çalışma odasında', '#e3e0f7'], S: ['Salon', 'salonda', '#ffe0ea'], Y: ['Yemek odası', 'yemek odasında', '#fff3b8'], K: ['Kış bahçesi', 'kış bahçesinde', '#d8f0dc'], M: ['Müzik odası', 'müzik odasında', '#dcecfa'] },
      grid: [
        'CCCGGK',
        'CCSGKK',
        'SSSGKK',
        'SSYYMM',
        'YYYYMM',
        'YYYMMM'],
      objs: [
        'D.c.hB',
        'cT..c.',
        '.k.h.B',
        'S.c.P.',
        '.TT.cc',
        'c...k.'],
      people: [
        { name: 'Kâmil', emoji: '🧓', gen: "Kâmil'in" },
        { name: 'Lale', emoji: '👩‍⚕️', gen: "Lale'nin" },
        { name: 'Murat', emoji: '🕵️‍♂️', gen: "Murat'ın" },
        { name: 'Nehir', emoji: '👩‍🏫', gen: "Nehir'in" },
        { name: 'Oya', emoji: '👩‍🌾', gen: "Oya'nın" },
        { name: 'Bay Mürekkep', emoji: '🎩', gen: "Bay Mürekkep'in" },
      ],
      sol: [[1, 0], [0, 2], [3, 1], [5, 5], [2, 3], [4, 4]],
      clues: [
        ['side', 0, 'D'],
        ['left', 0, 4],
        ['on', 1, 'c'],
        ['above', 1, 0],
        ['side', 2, 'k'],
        ['diff', 2, 3],
        ['side', 3, 'k'],
        ['left', 5, 3],
        ['side', 5, 'k'],
      ],
    },
    {
      id: 'yilbasi-partisi', title: 'Yılbaşı Partisi', diff: 'Uzman', target: 16 * 60,
      story: 'Yılbaşı gecesi geri sayım başladığında herkes bir yerdeydi. On, dokuz, sekiz... "Sıfır!" diye bağırdıklarında partiyi veren Bayan Işıltı yere yığıldı.',
      rooms: { S: ['Büyük salon', 'büyük salonda', '#ffe0ea'], M: ['Mutfak', 'mutfakta', '#d8f0dc'], B: ['Balkon', 'balkonda', '#dcecfa'], H: ['Hediye odası', 'hediye odasında', '#fff3b8'], K: ['Koridor', 'koridorda', '#e8e2d4'], Y: ['Yatak odası', 'yatak odasında', '#f2dcf0'] },
      grid: [
        'BBSSSM',
        'BBSSSM',
        'KKKSMM',
        'HHKKYY',
        'HHKYYY',
        'HHKYYY'],
      objs: [
        'c.A.cT',
        '.B.k..',
        '.h..c.',
        'H.c..y',
        '.c.B..',
        'H..k.c'],
      people: [
        { name: 'Ece', emoji: '👩‍🎤', gen: "Ece'nin" },
        { name: 'Furkan', emoji: '🧑‍🎄', gen: "Furkan'ın" },
        { name: 'Gizem', emoji: '🧝‍♀️', gen: "Gizem'in" },
        { name: 'Hakan', emoji: '⛄', gen: "Hakan'ın" },
        { name: 'İpek', emoji: '👸', gen: "İpek'in" },
        { name: 'Bayan Işıltı', emoji: '🤶', gen: "Bayan Işıltı'nın" },
      ],
      yb: true,
      sol: [[0, 1], [2, 3], [5, 4], [1, 0], [3, 2], [4, 5]],
      clues: [
        ['same', 0, 3],
        ['left', 1, 5],
        ['side', 2, 'k'],
        ['room', 2, 'Y'],
        ['side', 3, 'B'],
        ['above', 3, 4],
        ['left', 3, 0],
        ['on', 4, 'c'],
        ['emptyRoom', 'H'],
      ],
    },
    {
      id: 'cicek-serasi', title: 'Çiçek Serası', diff: 'Kolay', target: 4 * 60, ac: true,
      story: 'Nadir orkideler bu sabah açacaktı. Seranın sahibi Bayan Orkide onları göremeden yere yığıldı. İçeride üç kişi daha vardı.',
      rooms: { S: ['Sera', 'serada', '#d8f0dc'], D: ['Depo', 'depoda', '#e8e2d4'], K: ['Kasa', 'kasada', '#fff3b8'], A: ['Avlu', 'avluda', '#d6ecfa'] },
      grid: [
        'SSSK',
        'SSKK',
        'DAAA',
        'DDAA'],
      objs: [
        'B..c',
        '.cT.',
        '.h.B',
        'c..k'],
      people: [
        { name: 'Toprak', emoji: '👨‍🌾', gen: "Toprak'ın" },
        { name: 'Lale', emoji: '👩‍🔬', gen: "Lale'nin" },
        { name: 'Yusuf', emoji: '🧑‍🔧', gen: "Yusuf'un" },
        { name: 'Bayan Orkide', emoji: '👩‍🦳', gen: "Bayan Orkide'nin" },
      ],
      sol: [[2, 0], [0, 2], [1, 3], [3, 1]],
      clues: [
        ['above', 0, 3],
        ['left', 0, 1],
        ['notRoom', 1, 'A'],
        ['room', 2, 'K'],
        ['side', 3, 'c'],
      ],
    },
    {
      id: 'dag-oteli', title: 'Dağ Oteli', diff: 'Kolay', target: 6 * 60,
      story: 'Kar yolu kapatınca dağ otelinde beş kişi kaldı. Akşam yemeği zili çaldığında otel sahibi Bay Çığ masaya gelmedi.',
      rooms: { L: ['Lobi', 'lobide', '#ffe6c7'], R: ['Restoran', 'restoranda', '#ffe0ea'], O: ['Oda 101', '101 numaralı odada', '#e3e0f7'], T: ['Teras', 'terasta', '#d6ecfa'], M: ['Mutfak', 'mutfakta', '#d8f0dc'] },
      grid: [
        'LLLTT',
        'LLRTT',
        'ORRRM',
        'OORMM',
        'OOMMM'],
      objs: [
        'S.k.B',
        '.h..c',
        'yTc..',
        '..c.T',
        'B.c..'],
      people: [
        { name: 'Gökhan', emoji: '⛷️', gen: "Gökhan'ın" },
        { name: 'Sevda', emoji: '👩‍🍳', gen: "Sevda'nın" },
        { name: 'Emre', emoji: '🧑‍💻', gen: "Emre'nin" },
        { name: 'Handan', emoji: '👩‍⚕️', gen: "Handan'ın" },
        { name: 'Bay Çığ', emoji: '🧔', gen: "Bay Çığ'ın" },
      ],
      sol: [[0, 3], [2, 4], [1, 2], [4, 1], [3, 0]],
      clues: [
        ['above', 0, 2],
        ['above', 1, 3],
        ['side', 2, 'k'],
        ['left', 3, 1],
        ['left', 4, 3],
        ['emptyRoom', 'L'],
      ],
    },
    {
      id: 'kedi-kafe', title: 'Kedi Kafe', diff: 'Orta', target: 9 * 60,
      story: 'Kedi kafede on iki kedi ve beş insan vardı. Kediler bir anda sustu: kafenin sahibi Bayan Mırnav yerde yatıyordu.',
      rooms: { K: ['Kafe', 'kafede', '#ffe0ea'], O: ['Oyun odası', 'oyun odasında', '#fff3b8'], M: ['Mama odası', 'mama odasında', '#e8e2d4'], V: ['Veranda', 'verandada', '#d6ecfa'], B: ['Büro', 'büroda', '#e3e0f7'] },
      grid: [
        'KKKOO',
        'KKKOO',
        'VVKOM',
        'VBBMM',
        'VBBMM'],
      objs: [
        'c.T.h',
        '.kc..',
        'B..cD',
        '..T.c',
        'k.c.B'],
      people: [
        { name: 'Pınar', emoji: '👩‍🎨', gen: "Pınar'ın" },
        { name: 'Tolga', emoji: '🧑‍🎤', gen: "Tolga'nın" },
        { name: 'Asya', emoji: '👧', gen: "Asya'nın" },
        { name: 'Rıfat', emoji: '👴', gen: "Rıfat'ın" },
        { name: 'Bayan Mırnav', emoji: '👩‍🦰', gen: "Bayan Mırnav'ın" },
      ],
      sol: [[4, 2], [2, 3], [0, 0], [1, 4], [3, 1]],
      clues: [
        ['on', 0, 'c'],
        ['same', 1, 3],
        ['left', 2, 0],
        ['side', 3, 'h'],
        ['notRoom', 4, 'K'],
        ['emptyRoom', 'V'],
      ],
    },
    {
      id: 'yayla-evi', title: 'Yayla Evi', diff: 'Zor', target: 13 * 60,
      story: 'Yaylada elektrikler kesildi, dışarıda sis vardı. Gaz lambası yakıldığında evin büyüğü Bay Duman yerde yatıyordu. Evde beş akraba vardı.',
      rooms: { S: ['Salon', 'salonda', '#ffe6c7'], M: ['Mutfak', 'mutfakta', '#d8f0dc'], A: ['Ahır', 'ahırda', '#e8e2d4'], B: ['Balkon', 'balkonda', '#d6ecfa'], Y: ['Yatak odası', 'yatak odasında', '#f2dcf0'], K: ['Kiler', 'kilerde', '#fff3b8'] },
      grid: [
        'BBBSSS',
        'BMMSSS',
        'MMMSYY',
        'KKSSYY',
        'KKAAYY',
        'KAAAAY'],
      objs: [
        'c.B..S',
        '.T.k..',
        '..c.y.',
        'D..h.T',
        '.c...k',
        '..B.c.'],
      people: [
        { name: 'Temel', emoji: '🧔‍♂️', gen: "Temel'in" },
        { name: 'Fadime', emoji: '🧕', gen: "Fadime'nin" },
        { name: 'Cemil', emoji: '👨‍🌾', gen: "Cemil'in" },
        { name: 'Zehra', emoji: '👩‍🏫', gen: "Zehra'nın" },
        { name: 'Osman', emoji: '👴', gen: "Osman'ın" },
        { name: 'Bay Duman', emoji: '🎩', gen: "Bay Duman'ın" },
      ],
      sol: [[1, 5], [4, 2], [5, 0], [0, 3], [2, 4], [3, 1]],
      clues: [
        ['same', 0, 3],
        ['alone', 1],
        ['left', 2, 5],
        ['side', 3, 'k'],
        ['side', 3, 'B'],
        ['on', 4, 'y'],
        ['room', 5, 'K'],
      ],
    },
    {
      id: 'eski-tiyatro', title: 'Eski Tiyatro', diff: 'Uzman', target: 15 * 60,
      story: 'Yıllardır kapalı duran tiyatro yeniden açılacaktı. Son provada bir gölge düştü, bir çığlık yükseldi: yönetmen Bayan Replik bir daha "kestik" diyemedi.',
      rooms: { S: ['Sahne', 'sahnede', '#ffe0ea'], K: ['Kulis', 'kuliste', '#e3e0f7'], G: ['Giyinme', 'giyinme odasında', '#f2dcf0'], F: ['Fuaye', 'fuayede', '#fff3b8'], L: ['Loca', 'locada', '#ffe6c7'], D: ['Dekor deposu', 'dekor deposunda', '#e8e2d4'] },
      grid: [
        'KSSSSG',
        'KSSSGG',
        'KKSSGG',
        'DDFFFL',
        'DDFFLL',
        'DDDFLL'],
      objs: [
        '.P..c.',
        'c..k.D',
        '.B..h.',
        'c.T..k',
        '..c.c.',
        'D..k.B'],
      people: [
        { name: 'Aras', emoji: '🧑‍🎤', gen: "Aras'ın" },
        { name: 'Beren', emoji: '💃', gen: "Beren'in" },
        { name: 'Cihan', emoji: '🧑‍🔧', gen: "Cihan'ın" },
        { name: 'Derya', emoji: '👩‍🎨', gen: "Derya'nın" },
        { name: 'Engin', emoji: '🤵', gen: "Engin'in" },
        { name: 'Bayan Replik', emoji: '👩‍💼', gen: "Bayan Replik'in" },
      ],
      sol: [[2, 0], [5, 2], [0, 4], [4, 5], [1, 3], [3, 1]],
      clues: [
        ['room', 0, 'K'],
        ['diff', 1, 3],
        ['left', 1, 3],
        ['same', 2, 4],
        ['side', 3, 'c'],
        ['side', 3, 'B'],
        ['above', 3, 1],
        ['on', 4, 'k'],
        ['notRoom', 5, 'F'],
      ],
    },
  ];

  // ------------------------------------------------------------------ ipucu mantığı
  const N4 = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const ord = n => ['birinci', 'ikinci', 'üçüncü', 'dördüncü', 'beşinci', 'altıncı'][n];
  function roomAt(L, r, c) { return L.grid[r][c]; }
  function objAt(L, r, c) { const ch = L.objs[r][c]; return ch === '.' ? null : ch; }
  function canStand(L, r, c) { const o = objAt(L, r, c); return !o || OBJ[o].stand; }

  // pos: her kişinin [r, c] yeri (tam yerleşim). Bir ipucu doğru mu?
  function test(L, pos, cl) {
    const [t, a, b] = cl, P = pos[a], Q = b != null ? pos[b] : null;
    switch (t) {
      case 'room': return roomAt(L, P[0], P[1]) === b;
      case 'notRoom': return roomAt(L, P[0], P[1]) !== b;
      case 'on': return objAt(L, P[0], P[1]) === b;
      case 'side': return N4.some(([dr, dc]) => { const r = P[0] + dr, c = P[1] + dc; return r >= 0 && c >= 0 && r < L.grid.length && c < L.grid.length && objAt(L, r, c) === b; });
      case 'row': return P[0] === b;
      case 'col': return P[1] === b;
      case 'above': return P[0] < Q[0];
      case 'left': return P[1] < Q[1];
      case 'same': return roomAt(L, P[0], P[1]) === roomAt(L, Q[0], Q[1]);
      case 'diff': return roomAt(L, P[0], P[1]) !== roomAt(L, Q[0], Q[1]);
      case 'alone': return pos.every((X, i) => i === a || roomAt(L, X[0], X[1]) !== roomAt(L, P[0], P[1]));
      case 'emptyRoom': return pos.every(X => roomAt(L, X[0], X[1]) !== a);
    }
    throw new Error('bilinmeyen ipucu ' + t);
  }
  // kurban sonuncu kişidir; katil kurbanla aynı odadaki tek kişi olmalı
  function murderer(L, pos) {
    const v = pos.length - 1, R = roomAt(L, pos[v][0], pos[v][1]);
    const with_ = pos.map((X, i) => i).filter(i => i !== v && roomAt(L, pos[i][0], pos[i][1]) === R);
    return with_.length === 1 ? with_[0] : -1;
  }

  function text(L, cl) {
    const [t, a, b] = cl, p = L.people[a] && L.people[a].name, q = b != null && L.people[b] ? L.people[b] : null;
    const room = id => L.rooms[id];
    switch (t) {
      case 'room': return `${p} ${room(b)[1]}${room(b)[1].endsWith('e') ? 'ydi' : 'ydı'}.`;
      case 'notRoom': return `${p} ${room(b)[1]} değildi.`;
      case 'on': return `${p} ${OBJ[b].on}.`;
      case 'side': return `${p} ${OBJ[b].side}.`;
      case 'row': return b === 0 ? `${p} en üst sıradaydı.` : b === L.grid.length - 1 ? `${p} en alt sıradaydı.` : `${p} yukarıdan ${ord(b)} sıradaydı.`;
      case 'col': return b === 0 ? `${p} en soldaki sütundaydı.` : b === L.grid.length - 1 ? `${p} en sağdaki sütundaydı.` : `${p} soldan ${ord(b)} sütundaydı.`;
      case 'above': return `${p}, ${q.gen} üstünde kalan sıralardan birindeydi.`;
      case 'left': return `${p}, ${q.gen} solunda kalan sütunlardan birindeydi.`;
      case 'same': return `${p} ile ${q.name} aynı odadaydı.`;
      case 'diff': return `${p} ile ${q.name} farklı odalardaydı.`;
      case 'alone': return `${p} odada tek başınaydı.`;
      case 'emptyRoom': return `O sırada ${room(a)[1]} kimse yoktu.`;
    }
    return '';
  }

  // tüm çözümleri say (limit kadar)
  function solve(L, clues, limit) {
    const n = L.grid.length, out = [];
    const perm = (arr) => arr.length <= 1 ? [arr] : arr.flatMap((x, i) => perm([...arr.slice(0, i), ...arr.slice(i + 1)]).map(p => [x, ...p]));
    const ps = perm([...Array(n).keys()]);
    // kişi i -> satır rowOf[i], sütun colOf[i]
    for (const rowOf of ps) for (const colOf of ps) {
      const pos = rowOf.map((r, i) => [r, colOf[i]]);
      if (!pos.every(([r, c]) => canStand(L, r, c))) continue;
      if (murderer(L, pos) < 0) continue;
      if (clues.every(cl => test(L, pos, cl))) { out.push(pos); if (out.length >= limit) return out; }
    }
    return out;
  }

  root.KimNeredeData = { OBJ, LEVELS, test, text, solve, murderer, canStand, roomAt, objAt };
})(typeof window !== 'undefined' ? window : globalThis);

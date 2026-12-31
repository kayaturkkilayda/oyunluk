/*
 * Ada Dedektifi — ada temalı saklı nesne oyunu (Oyunluk için özgün yapım).
 * Sahneler kodla çizilir; eşyalar sistem emojileriyle gösterilir.
 * Yeni bölüm eklemek: LEVELS dizisine bir kayıt ve PAINTERS içine bir çizim fonksiyonu ekleyin.
 */
(function () {
  'use strict';

  // ---------------------------------------------------------------- gündem bölümlerinin kurgusal karakterleri (Kiz çizimiyle)
  const CAST = {
    lara: { name: 'Lara · Pırıltı', skin: '#f3c7a3', hair: '#3a2216', style: 'long', top: '#ff4fb0', bottom: '#c4157a', skirt: true, shoes: '#fff', star: true, acc: 'mic', lips: '#e0245e', col: '#c4157a' },
    mira: { name: 'Mira · Pırıltı', skin: '#f8d8bd', hair: '#f0c35a', style: 'bun', top: '#7a5cff', bottom: '#3b2a8f', skirt: true, shoes: '#ffd23f', star: true, acc: 'wave', lips: '#c2185b', col: '#5b3fd6' },
    selin: { name: 'Selin · Pırıltı', skin: '#f1c19a', hair: '#a3322a', style: 'wavy', top: '#2ec4b6', bottom: '#14786e', skirt: true, shoes: '#fff', star: true, acc: 'mic', micCol: '#2ec4b6' },
    nil: { name: 'Nil · Pırıltı', skin: '#d9a77c', hair: '#1a1a1a', style: 'space', top: '#ffd23f', bottom: '#222', shoes: '#ff4fb0', star: true, acc: 'wave' },
    duru: { name: 'Duru · Pırıltı', skin: '#f6cfae', hair: '#6b3e26', style: 'bob', top: '#ff7a3d', bottom: '#b8401a', skirt: true, shoes: '#222', star: true, acc: 'mic' },
    defne: { name: 'Defne', skin: '#f5c9a6', hair: '#5a3420', style: 'pony', top: '#8fc9ff', bottom: '#4a5a8a', shoes: '#fff', acc: 'phone', screen: '#ffe28a', col: '#2a6fb0' },
    ece: { name: 'Ece', skin: '#c98e62', hair: '#2a1a10', style: 'curly', top: '#ffb3c7', bottom: '#6b4a8a', skirt: true, shoes: '#6b4a8a', glasses: '#7a3a14', acc: 'none', col: '#c2185b' },
    zeynep: { name: 'Zeynep · hayran', skin: '#f3c7a3', hair: '#1f140c', style: 'long', top: '#b48cff', bottom: '#33335a', shoes: '#fff', acc: 'light', lightCol: '#ff7ad1', col: '#6a3fc4' },
    kemal: { name: 'Çaycı Kemal Abi', skin: '#e8b48a', hair: '#3a3a3a', man: true, mustache: true, top: '#f4f4f0', bottom: '#4a3a2a', apron: '#7a3a14', shoes: '#3a2a1a', acc: 'tea', col: '#8a4a1e' },
    su: { name: 'Fenomen Su', skin: '#f8d8bd', hair: '#ff8fc4', style: 'bun', top: '#fff2a8', bottom: '#ff8fc4', skirt: true, shoes: '#fff', acc: 'phone', screen: '#ff9fd0', lips: '#e0245e', col: '#d63a8a' },
    can: { name: 'Barista Can', skin: '#d9a77c', hair: '#2a1a10', man: true, top: '#f4f4f0', bottom: '#2a2a2a', apron: '#2e7d4f', shoes: '#2a2a2a', acc: 'cup', glasses: '#2a2a2a', col: '#2e7d4f' },
  };

  // ---------------------------------------------------------------- veriler
  const LEVELS = [
    {
      id: 'kumsal', name: 'Güneşli Kumsal', diff: 'Kolay', W: 1600, H: 1067, paint: 'beach', seed: 11,
      size: [34, 46], decoys: 170,
      targets: [['🐚', 6], ['🦀', 5], ['🕶️', 4], ['🍉', 4], ['🏐', 3], ['🐠', 4], ['🌺', 4]],
      pool: ['🥥', '🍹', '⛱️', '🧴', '👙', '🍦', '🦩', '🐢', '🧃', '📻', '🎈', '⛵', '🦜', '🍍', '🥭', '🌸', '🪁', '🩱', '🍋', '🥤', '🧢', '🎏'],
    },
    {
      id: 'iskele', name: 'Balıkçı İskelesi', diff: 'Kolay', W: 1800, H: 1200, paint: 'pier', seed: 23,
      size: [32, 44], decoys: 200,
      targets: [['🐟', 6], ['⚓', 4], ['🦞', 4], ['🦐', 5], ['🧭', 3], ['🐙', 3], ['🎣', 4], ['🦑', 3], ['🔔', 3]],
      pool: ['🧺', '📦', '🛶', '🐬', '🐳', '🧤', '🥾', '🧰', '🔧', '🧊', '🐡', '🦈', '🧵', '🔦', '🎒', '🪑', '🕯️', '⛵', '🥫', '🧂', '🍞'],
    },
    {
      id: 'pazar', name: 'Tropik Pazar', diff: 'Orta', W: 2000, H: 1333, paint: 'market', seed: 37,
      size: [30, 42], decoys: 260,
      targets: [['🍍', 6], ['🥭', 5], ['🍌', 5], ['🌶️', 5], ['🍋', 4], ['🧺', 4], ['🧿', 4], ['🪔', 4], ['🥥', 4]],
      pool: ['🍎', '🍐', '🍇', '🍓', '🍒', '🥝', '🍅', '🥑', '🥕', '🌽', '🧄', '🧅', '🥜', '🍯', '🧂', '🍞', '🧀', '🥚', '🍆', '🥬', '🍑', '🍈', '🥔', '🍠'],
    },
    {
      id: 'kamp', name: 'Orman Kampı', diff: 'Orta', W: 2200, H: 1467, paint: 'forest', seed: 41,
      size: [28, 40], decoys: 330,
      targets: [['🔦', 5], ['🍄', 6], ['🦎', 4], ['🐸', 5], ['🦋', 5], ['🐞', 5], ['🎒', 3], ['🪓', 3], ['🌰', 5], ['🦉', 3]],
      pool: ['🍂', '🍁', '🌿', '☘️', '🐿️', '🦔', '🐛', '🐌', '🐝', '🌼', '🌻', '🥾', '🧤', '⛺', '🔥', '🌾', '🐇', '🦊', '🐾', '🌲', '🥫', '🧭'],
    },
    {
      id: 'fener', name: 'Deniz Feneri Koyu', diff: 'Zor', W: 2400, H: 1600, paint: 'cove', seed: 59,
      size: [26, 38], decoys: 420,
      targets: [['🔭', 4], ['🗝️', 5], ['💎', 6], ['📜', 5], ['💰', 4], ['🕯️', 4], ['🦜', 4], ['🏺', 4], ['🔮', 4]],
      pool: ['🗺️', '⚓', '🐚', '🦀', '🐙', '🦑', '🐠', '🐟', '⛵', '🛶', '🐢', '🐬', '🌴', '⚔️', '🛡️', '🏹', '🐦', '🕊️', '🦢', '📦', '🧭', '⏳', '🎩', '🪑'],
    },
    {
      id: 'resif', name: 'Mercan Resifi', diff: 'Orta', W: 2200, H: 1467, paint: 'reef', seed: 67,
      size: [28, 40], decoys: 320,
      targets: [['🐠', 5], ['🐡', 4], ['🐙', 4], ['🦑', 3], ['🐚', 5], ['🐢', 3], ['🦈', 3], ['🐬', 3], ['⚓', 3]],
      pool: ['🐟', '🦞', '🦐', '🦪', '🌿', '💧', '🔱', '💎', '🗝️', '🧭', '🐋', '⭐', '🍀', '🎣', '🐊', '🌀', '🏺', '🔮'],
    },
    {
      id: 'magara', name: 'Gizli Mağara', diff: 'Orta', W: 2200, H: 1467, paint: 'cave', seed: 71,
      size: [28, 40], decoys: 330,
      targets: [['🕯️', 4], ['💎', 5], ['🦇', 5], ['🗝️', 4], ['🔦', 4], ['💰', 4], ['🕷️', 4], ['⛏️', 3], ['🦴', 4]],
      pool: ['🔮', '📜', '🏺', '🧭', '🪔', '🕸️', '🐍', '🐀', '⚱️', '🧲', '⚙️', '🔩', '🧪', '🍄', '🐌', '🦂', '🔔', '📿', '⏳', '🎒'],
    },
    {
      id: 'selale', name: 'Şelale Vadisi', diff: 'Orta', W: 2400, H: 1600, paint: 'waterfall', seed: 83,
      size: [27, 38], decoys: 380,
      targets: [['🦜', 5], ['🐒', 4], ['🍌', 5], ['🦋', 5], ['🌺', 5], ['🐸', 4], ['🦎', 4], ['🍍', 4], ['🥥', 4]],
      pool: ['🌴', '🌿', '🍃', '🌸', '🌼', '🐝', '🐞', '🐛', '🐌', '🍄', '🦚', '🦩', '🐍', '🐊', '🍋', '🥭', '🍇', '🌰', '🦔', '🐿️', '💧', '🌈'],
    },
    {
      id: 'kasaba', name: 'Liman Kasabası', diff: 'Zor', W: 2400, H: 1600, paint: 'town', seed: 97,
      size: [26, 37], decoys: 420,
      targets: [['⛵', 4], ['🚲', 4], ['🐈', 5], ['🎈', 5], ['☂️', 4], ['🧺', 4], ['🍦', 4], ['📮', 3], ['🔔', 4], ['🎨', 3]],
      pool: ['🚗', '🛵', '🌷', '🌻', '🐕', '🐦', '🕊️', '🧳', '📦', '🥖', '🍞', '🧀', '🎒', '👒', '🧢', '🕶️', '📚', '🖼️', '🪑', '🛒', '🎸', '🧸'],
    },
    {
      id: 'festival', name: 'Gece Festivali', diff: 'Zor', W: 2600, H: 1733, paint: 'festival', seed: 113,
      size: [25, 36], decoys: 480,
      targets: [['🏮', 5], ['🎇', 4], ['🎁', 4], ['🎭', 4], ['🥁', 4], ['🎺', 4], ['🍭', 5], ['🎪', 3], ['🌙', 3], ['🎐', 4]],
      pool: ['🎈', '🎉', '🎊', '🍬', '🍫', '🍿', '🧁', '🍩', '🍡', '🍢', '🎀', '🎶', '🎵', '🔥', '⭐', '🌟', '🕯️', '🎸', '🎻', '🎤', '🧃', '🍹', '🌺', '🥥', '🍉', '🎏'],
    },
    {
      id: 'gunbatimi', name: 'Gün Batımı Kumsalı', diff: 'Zor', W: 2400, H: 1600, paint: 'beach', seed: 131, tint: 'rgba(255,150,90,.42)',
      size: [25, 36], decoys: 440,
      targets: [['🦩', 5], ['🍹', 4], ['🥥', 4], ['🐢', 4], ['🪁', 4], ['🧴', 4], ['🍦', 4], ['⛱️', 4], ['🎈', 4]],
      pool: ['🐚', '🦀', '🕶️', '🍉', '🏐', '🐠', '🌺', '👙', '🧃', '📻', '⛵', '🦜', '🍍', '🥭', '🌸', '🩱', '🍋', '🥤', '🧢', '🎏', '🐬', '⭐'],
    },
    {
      id: 'volkan', name: 'Volkan Eteği', diff: 'Zor', W: 2400, H: 1600, paint: 'volcano', seed: 137,
      size: [25, 36], decoys: 450,
      targets: [['🔥', 5], ['💎', 4], ['🦕', 4], ['🦖', 4], ['🥚', 5], ['⛏️', 4], ['🧪', 4], ['🌡️', 4], ['🦂', 4]],
      pool: ['🍄', '🐍', '🦎', '🌵', '🦴', '🔮', '📜', '🗝️', '🧭', '⚙️', '🔩', '🧲', '🕯️', '🐀', '🦇', '☄️', '⭐', '🪓', '🎒', '🔦', '💰'],
    },
    {
      id: 'firtina', name: 'Fırtınalı İskele', diff: 'Uzman', W: 2600, H: 1733, paint: 'pier', seed: 149, tint: 'rgba(80,100,140,.5)',
      size: [24, 35], decoys: 500,
      targets: [['🌂', 4], ['⚡', 4], ['🐟', 5], ['🦞', 4], ['⚓', 4], ['🔦', 4], ['🥾', 4], ['🐙', 4], ['🧭', 4]],
      pool: ['🧤', '🧰', '🔧', '🧊', '🐡', '🦈', '🧵', '🎒', '🪑', '🕯️', '⛵', '🥫', '🧂', '🍞', '🦐', '🦑', '🔔', '🎣', '📦', '🛶', '🐬', '🐳'],
    },
    {
      id: 'agacev', name: 'Ağaç Ev Köyü', diff: 'Uzman', W: 2600, H: 1733, paint: 'treehouse', seed: 157,
      size: [24, 35], decoys: 500,
      targets: [['🧸', 4], ['🏹', 4], ['🪀', 4], ['🐿️', 5], ['🦉', 4], ['🍯', 4], ['🔭', 4], ['🧶', 4], ['🐝', 5]],
      pool: ['🍂', '🍁', '🌿', '🍄', '🐛', '🐌', '🐞', '🦋', '🌰', '🍎', '🍐', '🧺', '🪓', '🔦', '🧤', '🥾', '🎣', '🪑', '🕯️', '📚', '🎨', '🪁', '🦔', '🐦'],
    },
    {
      id: 'ayresif', name: 'Ay Işığında Resif', diff: 'Uzman', W: 2800, H: 1867, paint: 'reef', seed: 163, tint: 'rgba(70,50,150,.5)',
      size: [23, 34], decoys: 580,
      targets: [['🦑', 4], ['🐙', 4], ['🐚', 5], ['🦐', 5], ['🦞', 4], ['🐡', 4], ['🔱', 4], ['🏺', 4], ['💎', 4], ['🗝️', 4]],
      pool: ['🐠', '🐟', '🐢', '🦈', '🐬', '🐋', '🐳', '⚓', '🦪', '🌿', '💧', '🧭', '⭐', '🌟', '🌙', '🔮', '🎣', '🌀', '🍀', '🐊', '📜', '💰'],
    },
    {
      id: 'sisliorman', name: 'Sisli Orman', diff: 'Uzman', W: 2800, H: 1867, paint: 'forest', seed: 173, tint: 'rgba(170,190,190,.5)',
      size: [23, 34], decoys: 560,
      targets: [['🦊', 4], ['🦔', 4], ['🐌', 5], ['🍁', 5], ['🕯️', 4], ['🧤', 4], ['🎒', 4], ['🐇', 4], ['🦉', 4], ['🔦', 4]],
      pool: ['🍂', '🌿', '☘️', '🐿️', '🐛', '🐝', '🌼', '🌻', '🥾', '⛺', '🔥', '🌾', '🐾', '🌲', '🥫', '🧭', '🍄', '🦎', '🐸', '🦋', '🐞', '🌰'],
    },
    {
      id: 'safakpazar', name: 'Şafakta Pazar', diff: 'Uzman', W: 2800, H: 1867, paint: 'market', seed: 179, tint: 'rgba(255,185,205,.38)',
      size: [23, 34], decoys: 580,
      targets: [['🍓', 5], ['🍇', 4], ['🥑', 4], ['🌽', 4], ['🧄', 4], ['🍯', 4], ['🧀', 4], ['🥚', 5], ['🍆', 4], ['🥕', 4]],
      pool: ['🍍', '🥭', '🍌', '🌶️', '🍋', '🧺', '🧿', '🪔', '🥥', '🍎', '🍐', '🍒', '🥝', '🍅', '🧅', '🥜', '🧂', '🍞', '🥬', '🍑', '🍈', '🥔', '🍠'],
    },
    {
      id: 'altinsaat', name: 'Altın Saat Kasabası', diff: 'Uzman', W: 2800, H: 1867, paint: 'town', seed: 181, tint: 'rgba(255,195,110,.4)',
      size: [22, 33], decoys: 600,
      targets: [['🐕', 4], ['🛵', 4], ['🌷', 5], ['🧳', 4], ['🥖', 4], ['👒', 4], ['📚', 4], ['🖼️', 4], ['🎸', 4], ['🧸', 4]],
      pool: ['⛵', '🚲', '🐈', '🎈', '☂️', '🧺', '🍦', '📮', '🔔', '🎨', '🚗', '🌻', '🐦', '🕊️', '📦', '🍞', '🧀', '🎒', '🧢', '🕶️', '🪑', '🛒'],
    },
    {
      id: 'lavgecesi', name: 'Kızıl Lav Gecesi', diff: 'Uzman', W: 2800, H: 1867, paint: 'volcano', seed: 191, tint: 'rgba(130,70,110,.45)',
      size: [22, 33], decoys: 620,
      targets: [['🦇', 5], ['🌙', 4], ['🔮', 4], ['🦴', 4], ['📜', 4], ['🗝️', 4], ['🐍', 4], ['🦎', 4], ['☄️', 4], ['💰', 4]],
      pool: ['🔥', '💎', '🦕', '🦖', '🥚', '⛏️', '🧪', '🌡️', '🦂', '🍄', '🌵', '🧭', '⚙️', '🔩', '🧲', '🕯️', '🐀', '⭐', '🪓', '🎒', '🔦'],
    },
    {
      id: 'firtinafener', name: 'Fırtına Feneri', diff: 'Uzman', W: 3000, H: 2000, paint: 'cove', seed: 199, tint: 'rgba(80,90,135,.5)',
      size: [22, 32], decoys: 680,
      targets: [['⚓', 4], ['🔭', 4], ['🗺️', 4], ['🕯️', 4], ['⛵', 4], ['🐦', 4], ['🦀', 5], ['🪑', 4], ['⏳', 4], ['🎩', 4], ['🛡️', 4]],
      pool: ['🗝️', '💎', '📜', '💰', '🦜', '🏺', '🔮', '🐚', '🐙', '🦑', '🐠', '🐟', '🛶', '🐢', '🐬', '🌴', '⚔️', '🏹', '🕊️', '🦢', '📦', '🧭'],
    },
    // ---- yeni bölümler (kendi zinciri: ilki her zaman açık, haritada ayrı başlık) ----
    {
      id: 'hamam', name: 'Böcekli Hamam', diff: 'Orta', W: 2200, H: 1467, paint: 'hamam', seed: 211, yeni: true,
      size: [30, 42], decoys: 300,
      intro: 'Hamamı hamam böcekleri basmış! Atletli Abi göbek taşında keyif yapıyor, Diva ise tırnağı kırıldı diye duktur arıyor. Böcekleri ve kaybolan eşyaları bul.',
      keepOut: [[870, 560, 1160, 930], [1715, 495, 1940, 905], [960, 455, 1450, 600], [1600, 350, 1970, 500]],
      targets: [['🪳', 8], ['🩴', 4], ['🧼', 4], ['🧽', 4], ['🪣', 3], ['💊', 3], ['💅', 3], ['👜', 3], ['👠', 3], ['🎽', 3]],
      pool: ['🧴', '🛁', '🚿', '🪥', '🧻', '🪒', '💄', '👗', '💍', '🕶️', '🍞', '🥖', '🧀', '☕', '🍋', '🌹', '💧', '🪞', '🎀', '🧺', '🍪', '🌸', '🧦', '👑', '🎤', '🥿', '💐'],
      // bulununca konuşan karakterler: [0 = Atletli Abi, 1 = Diva, replik]; sesler Hamam Böceği ile Diva oyunundan
      say: {
        '🪳': [[0, 'Kırıntı! Oh be.'], [1, 'Ben divayım! ♪'], [0, 'Abiii! Bekle beni abi!'], [1, 'Bir diva beklemez ama tamam, geç.'], [0, 'Diva, yol ver abi!'], [1, 'Divaya yol verilir, divadan yol istenmez.'], [0, 'Tutuyorum abi, geç!'], [1, 'Bağırma, migrenim tuttu. Anonsu ben yaparım, ben divayım.']],
        '🩴': [[0, 'Aaaaa! Duktuuur! Duktur yok mu?! Duktuuur!'], [1, 'Bana terlik atan daha doğmadı.']],
        '💊': [[0, 'Aaaaa! İlaç abi, ilaç! İyiyim kanka... değilim.']],
        '💅': [[1, 'Duktuuur! Duktur yok mu?! Tırnağım kırıldı!']],
        '👜': [[1, 'Ben ayakta gitmem abi, divayım ben.']],
        '👠': [[1, 'Laaaaaa! ♪']],
        '🎽': [[0, 'Ha iyi şey diva!']],
        '🧼': [[1, 'Aaaaa! Fönüm bozuldu!']],
        '🪣': [[0, 'Aaaaa! Yandım abi!']],
        '🧽': [[0, 'Gözüm, şuraları bir aydınlat hele!']],
        start: [[0, 'Gözüm, şuraları bir aydınlat hele!']],
        done: [[1, 'Sesim açıldı, ben divayım!']],
      },
    },
    {
      id: 'batik', name: 'Batık Gemi', diff: 'Orta', W: 2200, H: 1467, paint: 'wreck', seed: 223, yeni: true,
      size: [28, 40], decoys: 330,
      targets: [['💰', 4], ['🗝️', 4], ['⚓', 4], ['🏺', 4], ['🐙', 4], ['🦀', 5], ['🪙', 5], ['🔱', 3], ['🧭', 3], ['🐚', 5]],
      pool: ['🐠', '🐟', '🐡', '🦈', '🐬', '🐢', '🦑', '🦞', '🦐', '🦪', '🌿', '💎', '📜', '⚔️', '🛡️', '🍾', '🕰️', '🔔', '🪝', '⛓️', '🦴', '🐋', '⭐', '🔮', '🎩'],
    },
    {
      id: 'caybahcesi', name: 'Tepedeki Çay Bahçesi', diff: 'Zor', W: 2400, H: 1600, paint: 'teagarden', seed: 229, yeni: true,
      size: [26, 37], decoys: 420,
      targets: [['🍵', 5], ['🥯', 5], ['🐈', 4], ['🍋', 4], ['🎲', 4], ['🍬', 4], ['🌷', 4], ['📰', 3], ['🧁', 4], ['🍯', 3]],
      pool: ['☕', '🥛', '🍪', '🥐', '🧀', '🍅', '🥒', '🍉', '🍇', '🍒', '🌹', '🌼', '🐦', '🕊️', '🐕', '📻', '🪑', '🧺', '🎈', '🕶️', '👒', '📚', '🥨', '🍰'],
    },
    {
      id: 'kale', name: 'Korsan Kalesi', diff: 'Zor', W: 2400, H: 1600, paint: 'fort', seed: 233, yeni: true,
      size: [26, 37], decoys: 430,
      targets: [['💣', 4], ['🗡️', 4], ['👑', 3], ['🦜', 4], ['🛡️', 4], ['🔑', 5], ['🍗', 4], ['🎯', 3], ['🪝', 4], ['🥁', 3]],
      pool: ['⚔️', '🏹', '🪓', '🔨', '⛓️', '🧱', '🕯️', '🗺️', '📜', '🍖', '🍎', '🧀', '🍞', '🐀', '🐈', '🐓', '🦉', '🔔', '🏺', '📦', '🎩', '🪶', '🧭', '⏳', '🥾', '🎒'],
    },
    {
      id: 'bambu', name: 'Bambu Ormanı', diff: 'Uzman', W: 2800, H: 1867, paint: 'bamboo', seed: 241, yeni: true,
      size: [23, 34], decoys: 580,
      targets: [['🐼', 5], ['🎋', 4], ['🏮', 4], ['🐸', 4], ['🦗', 4], ['🍙', 4], ['🥢', 4], ['🐢', 4], ['🌸', 5], ['🪁', 4], ['🦋', 4]],
      pool: ['🍃', '🌿', '🍂', '🍄', '🐌', '🐛', '🐞', '🐝', '🐍', '🦎', '🐿️', '🦔', '🐦', '🦆', '🐟', '💧', '🪨', '🌾', '🍵', '🍡', '🎐', '🔔', '🍚', '🥟', '🌼'],
    },
    // ---- gündem bölümleri (kendi zinciri: ilki her zaman açık). Kurgusal kız grubu "Pırıltı", crush dertleri, konser kuyruğu, viral tatlılar.
    // cast: konuşan/çizilen karakterler (Kiz çizimi); actors: sahnedeki yerleri ve balonları (eşyalar bu alanlara konmaz).
    {
      id: 'kulis', name: 'Pırıltı Kulisi', diff: 'Orta', W: 2200, H: 1467, paint: 'kulis', seed: 307, gundem: true,
      size: [30, 42], decoys: 300,
      intro: 'Kız grubu Pırıltı konsere 10 dakika kala kulisi dağıttı! Lara mikrofonunu, Mira kirpiğini arıyor. Kayıp eşyaları bul, gösteri başlasın.',
      cast: [CAST.lara, CAST.mira],
      actors: [{ who: 0, x: 900, y: 1010, s: 3.1, bubble: 'Mikrofonum nerede?!', bx: 900, by: 560, dir: -1 }, { who: 1, x: 1420, y: 1060, s: 3.1, bubble: 'Kirpiğim düştü!', bx: 1460, by: 610, dir: -1 }],
      targets: [['🎤', 4], ['💄', 4], ['👠', 4], ['🎧', 4], ['💅', 3], ['🎀', 4], ['🍕', 3], ['📸', 3], ['💍', 3], ['🌟', 4]],
      pool: ['👗', '👚', '🧥', '🕶️', '👒', '🧴', '🪞', '💐', '🌹', '🍩', '🧃', '🥤', '🍫', '🎸', '🎹', '🥁', '🔌', '🔋', '📱', '🎫', '🧦', '🧸', '🎈', '💌', '📝', '⏰', '🧣', '👛'],
      say: {
        start: [[0, 'Sahneye 10 dakika var, mikrofonum yok!']],
        '🎤': [[0, 'Buldum! Ses kontrol: bir, iki, üç... crush\'ım geldi mi?'], [0, 'Bu benim değil, bu Mira\'nın. Onunki pembe!'], [0, 'Mikrofonu olmayan şarkıcı, tuzu olmayan simit gibi.'], [0, 'Tamam, artık sesimi herkes duyacak!']],
        '💄': [[1, 'Bu ruj değil, bu bir yaşam tarzı.'], [1, 'Kırmızı mı, pembe mi? İkisini birden sürüyorum!']],
        '👠': [[1, 'Topuksuz sahneye çıkmam, koreografi ne derse desin!'], [0, 'Teki burada, öbür teki kim bilir nerede...']],
        '🎧': [[0, 'Kulak monitörü! Yoksa kendi sesimi duyamam.'], [1, 'Kulaklıkta hâlâ dünkü şarkı çalıyor, ezberledik artık!']],
        '💅': [[1, 'Tırnağım kırılmadan bulduk, şükür!']],
        '🎀': [[1, 'Fiyonksuz Pırıltı olur mu? Olmaz!']],
        '🍕': [[0, 'Diyetteyiz ama... bu dilim sayılmaz.'], [1, 'Koreografiden önce pizza, efsane bir fikir değil Lara.']],
        '📸': [[1, 'Kulis fotoğrafı lazım, hayranlar bekliyor!']],
        '💍': [[0, 'Bu yüzük şans getirir, onsuz nota tutturamam.']],
        '🌟': [[1, 'Pırıltı! Pırıl pırıl!'], [0, 'Yıldız tozu her yere bulaşmış, temizlikçi abla bize küsecek.']],
        done: [[0, 'Hazırız! Işıklar, kamera, koreografi!']],
      },
    },
    {
      id: 'crush', name: 'Crush Krizi', diff: 'Orta', W: 2200, H: 1467, paint: 'crushroom', seed: 311, gundem: true,
      size: [29, 41], decoys: 320,
      intro: 'Defne\'nin crush\'ı story\'sini gördü ama beğenmedi. Kriz masası kuruldu! Ece ile odadaki ipuçlarını topla.',
      cast: [CAST.defne, CAST.ece],
      actors: [{ who: 0, x: 1180, y: 1080, s: 3, bubble: 'Görüldü attı!!', bx: 1150, by: 640, dir: 1 }, { who: 1, x: 1560, y: 1110, s: 3, bubble: 'Sakin ol kızım.', bx: 1640, by: 680, dir: -1 }],
      targets: [['📱', 4], ['💌', 4], ['🧸', 3], ['🍫', 4], ['🌹', 3], ['💬', 4], ['🕯️', 3], ['🔮', 3], ['📔', 3], ['🍿', 3], ['💔', 3]],
      pool: ['🎧', '💄', '👟', '🧦', '👕', '👗', '🎒', '📚', '✏️', '🖍️', '🎀', '💐', '🌸', '🪴', '🍪', '🥤', '🧃', '🍩', '☕', '🐱', '🎈', '⭐', '💤', '🛏️', '🖼️', '⏰', '🎮', '💿'],
      say: {
        start: [[0, 'Crush\'ım story\'mi gördü ama beğenmedi. Bu ne demek Ece?!']],
        '📱': [[0, 'Yazıyor... yazıyor... sustu! Neden sustu?!'], [1, 'Telefonu bırak, ekran yanacak.'], [0, 'Çevrimiçi ama bana yazmıyor. Ben de çevrimiçiyim!'], [1, 'Sesli mesaj atma sakın, beş dakikalık olur.']],
        '💌': [[0, 'Mektup mu yazsam? Çok nostaljik olur!'], [1, 'Güvercinle gönder bari, tam olsun.'], [0, 'Sevgili crush, ödevi sen yaptın mı? Yok, çok resmi.'], [1, 'Bu mektubu ben saklıyorum, sonra okuyup güleriz.']],
        '🕯️': [[0, 'Mum yaktım, defterime üç kere yazdım. Manifest ediyorum!'], [1, 'Evren meşgul, sonra tekrar ara.']],
        '🔮': [[1, 'Kristal küre diyor ki: önce sen yaz.'], [0, 'Küre bulanık gösteriyor... bu kötüye işaret!']],
        '🍫': [[1, 'Çikolata ye, kalbin iyileşsin.'], [0, 'Bir tane daha... sadece bir tane... sonuncu!']],
        '🧸': [[0, 'Bu ayıcığı bana o vermedi ama hayal ediyorum.']],
        '💬': [[1, '"Hahaha" yazmış, üç tane a. Bu ciddi ilgi!'], [0, 'Sadece "ok" yazmış. "Tamam" bile değil, "ok"!'], [1, 'Kalp emoji değil, alev emoji. Bu daha iyi!'], [0, 'Mesajı 3 dakikada cevapladı, ben 3 saniyede!']],
        '🌹': [[0, 'Seviyor, sevmiyor, seviyor... yaprak bitti!'], [1, 'Gülün suçu yok Defne.']],
        '📔': [[0, 'Günlüğüm! Sayfa 47: Bugün bana "selam" dedi.']],
        '🍿': [[1, 'Romantik film açalım, kriz bitene kadar.']],
        '💔': [[0, 'Kalbim kırık ama makyajım yerinde.'], [1, 'Kırık kalp yapıştırılır, merak etme.']],
        done: [[0, 'Yazdı! "Ödev neydi?" diye sordu. Evleniyoruz!'], [1, 'Hayırlı olsun... sanırım.']],
      },
    },
    {
      id: 'kuyruk', name: 'Bilet Kuyruğu', diff: 'Zor', W: 2400, H: 1600, paint: 'queue', seed: 313, gundem: true,
      size: [27, 38], decoys: 420,
      intro: 'Pırıltı konserinin biletleri bu gece satışta! Hayranlar salonun önünde çadır kurdu, bilet sitesi yine çöktü. Çaycı Kemal Abi ile kuyrukta kaybolanları bul.',
      cast: [CAST.zeynep, CAST.kemal],
      actors: [{ who: 0, x: 1050, y: 1180, s: 2.9, bubble: 'Sıram 48.213!', bx: 1010, by: 760, dir: 1 }, { who: 1, x: 1490, y: 1200, s: 2.9, bubble: 'Çaaay! Taze çay!', bx: 1560, by: 790, dir: -1 }],
      targets: [['🎫', 5], ['🔋', 4], ['☕', 4], ['🥯', 4], ['⛺', 3], ['📣', 3], ['🧣', 4], ['🧤', 4], ['🔦', 4], ['🌭', 3], ['💤', 3]],
      pool: ['🎒', '👟', '🥾', '🧢', '🧥', '🕶️', '📱', '💻', '🎧', '🍪', '🍫', '🌰', '🍊', '🥤', '🧃', '🍜', '🌯', '🌟', '💖', '🎈', '🪧', '📸', '🚗', '🚕', '🐈', '🐕', '🕯️', '⏰'],
      say: {
        start: [[0, 'Sabah 5\'ten beri sıradayım. Önümde sadece 48 bin kişi var!']],
        '🎫': [[0, 'Bilet! Bilet! Ay sayfa yenilendi... gitti.'], [1, 'Bilet bulana çay benden!'], [0, 'Ön sıra mı bu? Yok, "kısıtlı görüş". Kolon arkası!'], [1, 'Benim zamanımda bilet gişede satılırdı, ne güzeldi.'], [0, 'Bileti aldım, şimdi elbise krizi başlıyor.']],
        '🔋': [[0, 'Şarjım yüzde 3! Sıram düşerse yaşamam!'], [1, 'Benim çay ocağında priz var, tak kızım.']],
        '☕': [[1, 'Çaaay! Konser kuyruğu çayı, taze demledim!'], [0, 'Kemal Abi, açık olsun, bu gece uyumayacağım.']],
        '🥯': [[1, 'Simit de var, sıcak sıcak!'], [0, 'Simit yemeden konsere girilmez, kural bu.']],
        '⛺': [[0, 'Burada çadır kurdum, adresim artık burası.']],
        '📣': [[0, 'Herkes söylesin: Pı-rıl-tı! Pı-rıl-tı!']],
        '🧣': [[1, 'Üşüme kızım, atkını tak.'], [0, 'Atkıda grubun logosu var, annem ördü!']],
        '🧤': [[1, 'Eldivensiz telefona dokunamazsın, donarsın.']],
        '🔦': [[0, 'Işıklı çubuğum! Konserde bununla dalgalanacağım.'], [0, 'Bunu sallarken Lara bana bakacak, hissediyorum.']],
        '🌭': [[1, 'Sosisli yok bizde, çay ocağıyız ama al bakalım.']],
        '💤': [[1, 'Uyuyan uyusun, ben sıranızı tutarım.'], [0, 'Gözlerim kapandı ama kulağım bilet sayfasında.']],
        done: [[0, 'Aldım! Ön sıra! Annemi arayın!'], [1, 'Hayırlı olsun, çaylar benden!']],
      },
    },
    {
      id: 'trendkafe', name: 'Viral Tatlı Kafe', diff: 'Zor', W: 2400, H: 1600, paint: 'trendcafe', seed: 317, gundem: true,
      size: [27, 38], decoys: 430,
      intro: 'Şehrin en viral kafesinde kimse tatlı yemiyor, herkes video çekiyor! Fenomen Su ve barista Can ile ortalıkta kaybolan tatlıları bul.',
      cast: [CAST.su, CAST.can],
      actors: [{ who: 0, x: 960, y: 1170, s: 2.9, bubble: 'Önce fotoğraf!', bx: 930, by: 760, dir: 1 }, { who: 1, x: 1460, y: 1190, s: 2.9, bubble: 'Tatlı eriyor...', bx: 1520, by: 780, dir: -1 }],
      targets: [['🍵', 5], ['🍫', 4], ['🧋', 4], ['🍓', 4], ['🥐', 4], ['🍩', 4], ['🧁', 4], ['🤳', 3], ['💸', 3], ['🍦', 4]],
      pool: ['☕', '🥤', '🧃', '🍰', '🎂', '🍪', '🥞', '🧇', '🍮', '🍯', '🍒', '🍑', '🍋', '🥝', '🍌', '🌸', '🪴', '💡', '📸', '📱', '💳', '🧾', '🎀', '🧸', '🕶️', '👜', '⭐', '💖'],
      say: {
        start: [[0, 'Kimse dokunmasın! Önce fotoğraf, sonra yemek!']],
        '🍫': [[0, 'Fıstıklı kadayıflı çikolata! Kırarken çıtırtısını çekin!'], [1, 'Bir tanesi bir maaş, dikkatli kırın.'], [0, 'Çıtırtı sesi gelmedi, baştan çekiyoruz!'], [1, 'Bu çikolata Dubai\'yi görmedi ama çok emin konuşuyor.']],
        '🍵': [[1, 'Matcha latte. Tadı çim gibi ama trend.'], [0, 'Yeşil olsun da ne olursa olsun!'], [1, 'Bir matcha, yulaf sütlü, buzlu, şekersiz, sevgisiz.'], [0, 'Matcha bıyığı yaptım, bu kare çok tutar!'], [1, 'Matcha bitti, ıspanak koyayım mı?']],
        '🧋': [[0, 'İnci inci baloncuklar, story\'lik!'], [1, 'Pipetle çekerken boğulma, bir de onu çekersin.']],
        '🍓': [[1, 'Şekerli çilek çubuğu. Dişçiler çok sevindi.'], [0, 'Isırırken çatırdasın, ses önemli!']],
        '🥐': [[1, 'Kruvasan değil bu, kurabiyeli kruvasan. Yeni moda!']],
        '🍩': [[0, 'Bu halkadan kameraya bakacağım, çok yaratıcı!']],
        '🧁': [[1, 'Üstünde 3 kat krema var, kalorisi video kadar uzun.']],
        '🤳': [[0, 'Bir daha çekelim, ışık olmadı.'], [1, 'Bu 47. çekim Su, kahven buz gibi oldu.'], [0, 'Halka ışığı aç, yüzüm parlasın!']],
        '💸': [[1, 'Hesap geldi... kahve 340 lira mı?!'], [0, 'Reklam derim, belki bedava olur.'], [1, 'Bahşiş yerine takip edin diyorlar, ne yapayım!']],
        '🍦': [[0, 'Dondurma eriyor, hızlı hızlı çek!'], [1, 'Yılbaşında dondurma, tam bir fenomen işi.']],
        done: [[0, 'Video 1 milyon izlendi! Tatlılar soğudu ama olsun.'], [1, 'Ben artık sadece çay satıyorum.']],
      },
    },
    {
      id: 'sahne', name: 'Büyük Konser Gecesi', diff: 'Uzman', W: 2800, H: 1867, paint: 'concert', seed: 331, gundem: true,
      size: [24, 35], decoys: 580,
      intro: 'Pırıltı sahnede, stadyum dolu! Lara şarkı söylüyor, Zeynep ön sırada ışıklı çubuğunu sallıyor. Konfetilerin arasına karışan eşyaları bul.',
      cast: [CAST.lara, CAST.zeynep, CAST.mira, CAST.selin, CAST.nil, CAST.duru],
      actors: [
        { who: 0, x: 1400, y: 640, s: 2.6, bubble: 'İstanbul! Sesinizi duyamıyorum!', bx: 1400, by: 245, dir: -1 },
        { who: 2, x: 980, y: 600, s: 2.1 }, { who: 3, x: 1820, y: 600, s: 2.1 }, { who: 4, x: 640, y: 560, s: 1.9 }, { who: 5, x: 2160, y: 560, s: 1.9 },
        { who: 1, x: 1330, y: 1640, s: 2.8, bubble: 'Bana el salladı!!', bx: 1700, by: 1250, dir: -1 },
      ],
      targets: [['🎤', 4], ['🌟', 5], ['🎉', 5], ['💖', 5], ['📸', 4], ['🎶', 4], ['🎸', 3], ['👑', 3], ['🔦', 4], ['🎈', 4], ['🎆', 4]],
      pool: ['🎊', '✨', '⭐', '💫', '🎵', '🎧', '🥁', '🎹', '🎺', '🎻', '📱', '🎫', '🧢', '👓', '🕶️', '🌹', '💐', '💌', '🥤', '🍿', '🌭', '🧣', '🎀', '💜', '💛', '💙', '🦄', '🐻', '🔋', '🪧'],
      say: {
        start: [[0, 'İstanbul! Sesinizi duyamıyorum!']],
        '💖': [[1, 'Lara bana el salladı! Bana! Kesin bana!'], [1, 'Kalp yaptım, ekranda çıktım mı?!'], [0, 'Sizi seviyoruz! Hepinizi, tek tek!'], [1, 'Annem televizyonda görmüş beni, ağlıyormuş.'], [1, 'Lara\'nın baktığı yöne sevgi gönderiyorum.']],
        '🎤': [[0, 'Şimdi hep beraber! Nakarat sizde!'], [0, 'Mikrofonu seyirciye uzatıyorum... aaa, çok güzel!'], [1, 'Ben de söylüyorum! Sözleri bilmiyorum ama söylüyorum!'], [0, 'Bu şarkıyı crush\'ı olan herkese!']],
        '🌟': [[0, 'Pırıl pırıl bir gece!'], [1, 'Yıldızlar yerde, Pırıltı sahnede!']],
        '🎉': [[1, 'Konfeti saçıma yapıştı, sonsuza kadar saklayacağım!'], [0, 'Konfeti topları ateş! Bum!']],
        '📸': [[1, 'Telefondan izliyorum ama orada gibiyim.'], [1, '5 bin fotoğraf çektim, hepsi bulanık.']],
        '🎶': [[0, '♪ Pırıl pırıl, gece bizim! ♪'], [1, '♪ Pırıl pırıl, kalbim senin! ♪']],
        '🎸': [[0, 'Gitarist abi, solo zamanı!']],
        '👑': [[1, 'Kraliçeler burada!'], [0, 'Bu taç size ait, hayranlarımız!']],
        '🔦': [[1, 'Işıklı çubuklar havaya!'], [0, 'Stadyum yıldız gibi parlıyor, bakın!']],
        '🎈': [[1, 'Balonlar uçuşuyor, biri de benim kafama düştü.']],
        '🎆': [[0, 'Havai fişekler! Yılbaşı erken geldi!']],
        done: [[0, 'Teşekkürler İstanbul! Yılbaşında yine buradayız!'], [1, 'Sesim gitti ama hayatımın en güzel gecesi!']],
      },
    },
    // ---- yılsonu bölümleri (kendi zinciri: ilki her zaman açık, haritada "Son eklenenler" başlığı) ----
    {
      id: 'kutuphane', name: 'Büyülü Kütüphane', diff: 'Orta', W: 2200, H: 1467, paint: 'library', seed: 401, taze: true,
      size: [29, 41], decoys: 320,
      intro: 'Gece olunca kitaplar raflardan iniyor, mumlar kendi kendine yanıyor. Kütüphaneci sabaha kadar her şeyi yerine koymanı istiyor.',
      targets: [['📖', 5], ['🕯️', 4], ['🔮', 4], ['🪶', 4], ['🦉', 4], ['🗝️', 4], ['👓', 4], ['⏳', 3], ['🐈‍⬛', 3], ['🧹', 3]],
      pool: ['📜', '✉️', '🖋️', '📐', '🔍', '🧭', '🌙', '⭐', '🍵', '🍪', '🧣', '🎩', '🧪', '🪴', '🔔', '🖼️', '🌍', '🎻', '🧶', '🍎', '🐁', '🕰️', '🎲', '🧦', '💌'],
    },
    {
      id: 'uzayussu', name: 'Uzay İstasyonu', diff: 'Orta', W: 2200, H: 1467, paint: 'station', seed: 409, taze: true,
      size: [28, 40], decoys: 330,
      intro: 'Yerçekimi beş dakikalığına kapandı ve her şey havada uçuştu! Mürettebatın eşyalarını topla.',
      targets: [['🚀', 4], ['👽', 4], ['🛰️', 4], ['🔭', 3], ['🤖', 4], ['🪐', 4], ['🔋', 4], ['🧑‍🚀', 3], ['☄️', 4], ['🍕', 4]],
      pool: ['⭐', '🌟', '🌙', '🌍', '🛸', '🔧', '🔩', '⚙️', '💡', '🔌', '📡', '🧪', '🧲', '💾', '📟', '🎧', '🥤', '🍎', '🥫', '🧤', '🧦', '📷', '🎮', '🧃', '🪥', '🌱', '⏰'],
    },
    {
      id: 'kapadokya', name: 'Balonlu Vadi', diff: 'Zor', W: 2400, H: 1600, paint: 'valley', seed: 419, taze: true,
      size: [26, 37], decoys: 420,
      intro: 'Güneş doğarken balonlar peribacalarının üstünde yükseliyor. Vadiye dağılan eşyaları bul.',
      targets: [['🏺', 5], ['🐎', 4], ['🍇', 5], ['🧿', 4], ['🐪', 4], ['📷', 4], ['🧺', 4], ['🕊️', 4], ['🔥', 4], ['🌄', 3]],
      pool: ['🪨', '🌵', '🌾', '🌼', '🍑', '🍎', '🥖', '🍵', '🧭', '🎒', '🥾', '🧢', '🕶️', '🐇', '🦎', '🐢', '🐐', '🐑', '🪕', '🧣', '🗺️', '🔭', '🦅', '🐈', '🐕', '🪶'],
    },
    {
      id: 'carsi', name: 'Renkli Kapalı Çarşı', diff: 'Zor', W: 2400, H: 1600, paint: 'bazaar', seed: 421, taze: true,
      size: [26, 37], decoys: 430,
      intro: 'Çarşı kapanmak üzere, esnaf telaşta: fenerler, halılar, altınlar birbirine karıştı. Siparişleri bul.',
      targets: [['🪔', 5], ['💍', 4], ['🫖', 4], ['👜', 4], ['🧿', 5], ['🥿', 4], ['📿', 4], ['🪙', 5], ['🧣', 4], ['🪕', 3]],
      pool: ['🏺', '🍬', '🌶️', '🧂', '🍯', '🥜', '🌰', '☕', '🍵', '🧵', '🧶', '👘', '👑', '💎', '🔔', '🕯️', '🪞', '🗝️', '🐈', '🧺', '📦', '🎁', '🌹', '🧼', '🥮', '🎩', '🪭'],
    },
    {
      id: 'oyuncakci', name: 'Oyuncakçı Dükkânı', diff: 'Uzman', W: 2800, H: 1867, paint: 'toyshop', seed: 431, taze: true,
      size: [23, 34], decoys: 580,
      intro: 'Kapı kilitlenince oyuncaklar canlandı ve dükkânı alt üst etti. Sabah müşteriler gelmeden hepsini bul!',
      targets: [['🧸', 5], ['🪀', 4], ['🤖', 4], ['🚂', 4], ['🪁', 4], ['🦖', 4], ['🎲', 5], ['🥁', 4], ['🛹', 4], ['🦄', 4], ['🪆', 4]],
      pool: ['🧩', '🎈', '🎨', '🖍️', '⚽', '🏀', '🎾', '🎳', '🎯', '🚗', '🚕', '🚁', '✈️', '⛵', '🚀', '🎸', '🎺', '🪗', '🎮', '🃏', '🐻', '🐰', '🐸', '🦆', '🎀', '🎁', '⭐', '🍭', '🔋', '🪄'],
    },
    // ---- yılbaşı özel bölümleri (baştan açık, haritada en üstte) ----
    {
      id: 'yb-koy', name: 'Karlı Yılbaşı Köyü', diff: 'Orta', W: 2200, H: 1467, paint: 'winter', seed: 1225, yb: true,
      size: [30, 42], decoys: 300,
      targets: [['🎁', 5], ['⛄', 4], ['🔔', 4], ['🧦', 4], ['🍪', 5], ['🕯️', 3], ['🦌', 3], ['⭐', 4], ['🎅', 3]],
      pool: ['🎄', '🧣', '🧤', '🎀', '❄️', '🛷', '🍭', '🍬', '🥛', '☕', '🎶', '🧸', '🪵', '🔥', '🌟', '🍫', '🎿', '⛸️', '🐧', '🦉', '🧁', '🌰'],
    },
    {
      id: 'yb-pazar', name: 'Yılbaşı Gecesi Pazarı', diff: 'Zor', W: 2600, H: 1733, paint: 'winter', seed: 1231, yb: true, night: true,
      size: [26, 37], decoys: 460,
      targets: [['🎄', 4], ['🦌', 4], ['🛷', 3], ['⛸️', 4], ['🧣', 4], ['🧤', 4], ['🍭', 5], ['🎀', 4], ['☕', 4], ['🌟', 4]],
      pool: ['🎁', '⛄', '🔔', '🧦', '🍪', '🕯️', '⭐', '🎅', '🍬', '🥛', '🎶', '🧸', '🪵', '🔥', '🍫', '🎿', '🐧', '🦉', '🧁', '🍩', '🥨', '🌰', '🎻', '🎺', '🏮'],
    },
  ];
  const PAR_PER_ITEM = { Kolay: 12, Orta: 14, Zor: 16, Uzman: 18 };
  const HINT_MAX = 3, HINT_RECHARGE = 45000, COMBO_WINDOW = 5000;
  const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji","Twemoji Mozilla",sans-serif';

  // ---------------------------------------------------------------- yardımcılar
  function rng(seed) { // mulberry32
    let a = seed >>> 0;
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pick = (R, arr) => arr[Math.floor(R() * arr.length)];
  const between = (R, a, b) => a + R() * (b - a);
  const fmtTime = s => { s = Math.floor(s); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };

  const spriteCache = new Map();
  function sprite(emoji) {
    if (spriteCache.has(emoji)) return spriteCache.get(emoji);
    const S = 96, cv = document.createElement('canvas');
    cv.width = cv.height = S;
    const c = cv.getContext('2d');
    c.font = `${S * 0.78}px ${EMOJI_FONT}`;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(emoji, S / 2, S / 2 + S * 0.04);
    spriteCache.set(emoji, cv);
    return cv;
  }

  // ---------------------------------------------------------------- sahne çizimleri
  function speckle(c, W, H, R, n, colors, rmax = 3) {
    for (let i = 0; i < n; i++) { c.fillStyle = pick(R, colors); c.beginPath(); c.arc(R() * W, R() * H, 0.6 + R() * rmax, 0, 6.283); c.fill(); }
  }
  function blob(c, x, y, r, R, fill, stroke) {
    c.beginPath();
    const n = 9;
    for (let i = 0; i <= n; i++) { const a = i / n * 6.283, rr = r * (0.75 + R() * 0.35); const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * 0.8; i ? c.lineTo(px, py) : c.moveTo(px, py); }
    c.closePath(); c.fillStyle = fill; c.fill();
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = 3; c.stroke(); }
  }
  function waves(c, W, y0, y1, R, color, n) {
    c.strokeStyle = color; c.lineWidth = 3; c.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const x = R() * W, y = between(R, y0, y1), w = between(R, 30, 70);
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 4, y - 7, x + w / 2, y); c.quadraticCurveTo(x + w * 3 / 4, y + 7, x + w, y); c.stroke();
    }
  }
  function palm(c, x, y, r, R) {
    c.fillStyle = 'rgba(40,60,20,.18)'; c.beginPath(); c.ellipse(x + r * 0.35, y + r * 0.3, r, r * 0.7, 0, 0, 6.283); c.fill();
    const n = 7 + Math.floor(R() * 3), base = R() * 6.283;
    for (let i = 0; i < n; i++) {
      const a = base + i / n * 6.283 + between(R, -0.15, 0.15);
      c.save(); c.translate(x, y); c.rotate(a);
      c.fillStyle = i % 2 ? '#2f8a3c' : '#3fa34a';
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(r * 0.5, -r * 0.28, r, 0); c.quadraticCurveTo(r * 0.5, r * 0.28, 0, 0); c.fill();
      c.strokeStyle = '#26702f'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(r * 0.95, 0); c.stroke();
      c.restore();
    }
    c.fillStyle = '#7a4b22';
    for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x + Math.cos(i * 2.1) * r * 0.1, y + Math.sin(i * 2.1) * r * 0.1, r * 0.09, 0, 6.283); c.fill(); }
  }
  function umbrella(c, x, y, r, colors, R) {
    c.fillStyle = 'rgba(80,50,10,.18)'; c.beginPath(); c.ellipse(x + r * 0.3, y + r * 0.35, r, r * 0.8, 0, 0, 6.283); c.fill();
    const n = 8, rot = R() * 6.283;
    for (let i = 0; i < n; i++) {
      c.fillStyle = colors[i % colors.length];
      c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, rot + i / n * 6.283, rot + (i + 1) / n * 6.283); c.closePath(); c.fill();
    }
    c.strokeStyle = 'rgba(0,0,0,.15)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r * 0.1, 0, 6.283); c.fill();
  }
  function towel(c, x, y, w, h, a, colors) {
    c.save(); c.translate(x, y); c.rotate(a);
    c.fillStyle = 'rgba(80,50,10,.15)'; c.fillRect(-w / 2 + 5, -h / 2 + 6, w, h);
    const sw = w / colors.length;
    colors.forEach((col, i) => { c.fillStyle = col; c.fillRect(-w / 2 + i * sw, -h / 2, sw + 0.5, h); });
    c.restore();
  }
  function planks(c, x, y, w, h, vertical, R, base) {
    c.fillStyle = base; c.fillRect(x, y, w, h);
    const step = 22;
    if (vertical) {
      for (let yy = y; yy < y + h; yy += step) { c.fillStyle = `rgba(${R() < .5 ? '255,255,255' : '60,30,10'},${between(R, .04, .12)})`; c.fillRect(x, yy, w, step - 3); c.fillStyle = 'rgba(60,30,10,.35)'; c.fillRect(x, yy + step - 3, w, 3); }
    } else {
      for (let xx = x; xx < x + w; xx += step) { c.fillStyle = `rgba(${R() < .5 ? '255,255,255' : '60,30,10'},${between(R, .04, .12)})`; c.fillRect(xx, y, step - 3, h); c.fillStyle = 'rgba(60,30,10,.35)'; c.fillRect(xx + step - 3, y, 3, h); }
    }
  }
  function crate(c, x, y, s, a) {
    c.save(); c.translate(x, y); c.rotate(a);
    c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(-s / 2 + 5, -s / 2 + 5, s, s);
    c.fillStyle = '#c8924f'; c.fillRect(-s / 2, -s / 2, s, s);
    c.strokeStyle = '#8a5a26'; c.lineWidth = 4; c.strokeRect(-s / 2 + 2, -s / 2 + 2, s - 4, s - 4);
    c.beginPath(); c.moveTo(-s / 2 + 4, -s / 2 + 4); c.lineTo(s / 2 - 4, s / 2 - 4); c.moveTo(s / 2 - 4, -s / 2 + 4); c.lineTo(-s / 2 + 4, s / 2 - 4); c.stroke();
    c.restore();
  }
  function barrel(c, x, y, r) {
    c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.arc(x + 4, y + 5, r, 0, 6.283); c.fill();
    c.fillStyle = '#9b6233'; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill();
    c.strokeStyle = '#4a4a4a'; c.lineWidth = 3;
    [0.95, 0.62].forEach(k => { c.beginPath(); c.arc(x, y, r * k, 0, 6.283); c.stroke(); });
  }
  function tree(c, x, y, r, R, greens) {
    c.fillStyle = 'rgba(20,40,10,.25)'; c.beginPath(); c.arc(x + r * 0.25, y + r * 0.25, r, 0, 6.283); c.fill();
    for (let i = 0; i < 6; i++) { c.fillStyle = greens[i % greens.length]; c.beginPath(); c.arc(x + between(R, -r * .45, r * .45), y + between(R, -r * .45, r * .45), r * between(R, .45, .7), 0, 6.283); c.fill(); }
    c.fillStyle = 'rgba(255,255,220,.18)'; c.beginPath(); c.arc(x - r * .3, y - r * .3, r * .35, 0, 6.283); c.fill();
  }

  // ---------------------------------------------------------------- hamam böceği karakterleri
  // "Hamam Böceği ile Diva" oyunundaki Atletli Abi ve Diva çizimlerinin (games/bocek-diva/game.js) sabit pozlu kopyası.
  const Bocek = (function () {
    function spikyLeg(c, pts, w, col) {
      c.strokeStyle = col || '#2b1206'; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.stroke();
      c.lineWidth = Math.max(0.5, w * 0.45);
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
        for (let k = 1; k <= 2; k++) { const u = k / 3, x = x0 + dx * u, y = y0 + dy * u; c.beginPath(); c.moveTo(x, y); c.lineTo(x - dy / L * 1.6 + dx / L * 0.8, y + dx / L * 1.6 + dy / L * 0.8); c.stroke(); }
      }
    }
    function glossBody(c, x, y, rx, ry, light, dark) {
      const g = c.createRadialGradient(x - rx * 0.35, y - ry * 0.4, 0.5, x, y, Math.max(rx, ry) * 1.15);
      g.addColorStop(0, light); g.addColorStop(0.55, dark); g.addColorStop(1, '#1e0b03');
      c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill();
    }
    function shine(c, x, y, rx, ry, rot, a) { c.fillStyle = `rgba(255,236,210,${a || 0.55})`; c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); c.fill(); }
    function antennae(c, x, y, t, len, sp) {
      const w1 = Math.sin(t * 5) * 2.2, w2 = Math.sin(t * 4.3 + 1) * 2.2;
      c.strokeStyle = '#3a1a08'; c.lineWidth = 0.9; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 3, y - len * 0.5, x - sp + w1, y - len * 0.8, x - sp * 1.6 + w1, y - len * 0.55); c.stroke();
      c.beginPath(); c.moveTo(x + 2, y); c.bezierCurveTo(x + 6, y - len * 0.5, x + sp + w2, y - len, x + sp * 1.8 + w2, y - len * 0.75); c.stroke();
    }
    function wings(c, x, y, h) {
      const g = c.createLinearGradient(x - 5, y - h, x + 3, y + h);
      g.addColorStop(0, '#c97a3a'); g.addColorStop(0.5, '#7a3a14'); g.addColorStop(1, '#3a1606');
      c.fillStyle = g; c.beginPath(); c.ellipse(x, y, 5, h, -0.08, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(40,15,4,.55)'; c.lineWidth = 0.5;
      c.beginPath(); c.moveTo(x + 1, y - h + 2); c.quadraticCurveTo(x - 1, y, x + 0.5, y + h - 1); c.stroke();
      shine(c, x - 1.6, y - h * 0.45, 1.2, h * 0.35, -0.08, 0.35);
    }
    function pronotum(c, x, y, rx, ry) {
      c.fillStyle = '#d99a4a'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill();
      glossBody(c, x + 0.4, y + 0.3, rx - 1.3, ry - 1.1, '#8a4a1e', '#3a1806');
      shine(c, x - rx * 0.35, y - ry * 0.35, rx * 0.3, ry * 0.25, -0.3, 0.5);
    }
  
    // Akımdaki çizgi film tarzı kafa: yassı oval kafa, kocaman parlak gözler, gülen ağız, minik çeneler.
    function cartoonHead(c, x, y, r, o, t) {
      const rx = r * 1.18, ry = r * 0.92;
      antennae(c, x - 1, y - ry + 0.5, t, r * 2.6, r * 1.1);
      const g = c.createRadialGradient(x - rx * 0.35, y - ry * 0.45, 0.4, x, y, rx * 1.2);
      g.addColorStop(0, o.light); g.addColorStop(0.6, o.dark); g.addColorStop(1, '#1e0b03');
      c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill();
      shine(c, x - rx * 0.4, y - ry * 0.55, rx * 0.35, ry * 0.18, -0.25, 0.5);
      // gözler (biri öne bakan yüze göre hafif sağda: karakter yürüdüğü yöne bakar)
      const er = r * 0.46, ey = y - ry * 0.12, ex = [x - er * 0.55, x + er * 1.45];
      ex.forEach((exx, k) => {
        const rr = er * (k ? 0.92 : 1);
        c.fillStyle = '#fff'; c.beginPath(); c.arc(exx, ey, rr, 0, Math.PI * 2); c.fill();
        c.strokeStyle = 'rgba(40,15,4,.55)'; c.lineWidth = 0.35; c.stroke();
        const ig = c.createRadialGradient(exx + rr * 0.3, ey, 0.1, exx + rr * 0.25, ey + rr * 0.05, rr * 0.62);
        ig.addColorStop(0, o.iris2 || '#ffcf6a'); ig.addColorStop(1, o.iris);
        c.fillStyle = ig; c.beginPath(); c.arc(exx + rr * 0.25, ey + rr * 0.05, rr * 0.6, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#120802'; c.beginPath(); c.arc(exx + rr * 0.3, ey + rr * 0.05, rr * 0.32, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(exx + rr * 0.05, ey - rr * 0.3, rr * 0.2, 0, Math.PI * 2); c.fill();
        if (o.lids) { c.fillStyle = o.dark; c.beginPath(); c.ellipse(exx, ey - rr * 0.35, rr * 1.05, rr * 0.75, 0, Math.PI, 0); c.fill(); }
        if (o.lashes) { c.strokeStyle = '#111'; c.lineWidth = 0.45; for (let q = 0; q < 3; q++) { const a = -Math.PI * (0.62 - q * 0.15); c.beginPath(); c.moveTo(exx + Math.cos(a) * rr, ey + Math.sin(a) * rr); c.lineTo(exx + Math.cos(a) * rr * 1.45, ey + Math.sin(a) * rr * 1.45); c.stroke(); } }
        if (o.glasses) { c.strokeStyle = '#d9a63a'; c.lineWidth = 0.45; c.beginPath(); c.arc(exx + rr * 0.1, ey + rr * 0.35, rr * 0.75, 0, Math.PI * 2); c.stroke(); }
      });
      // kaşlar
      if (o.brow) { c.strokeStyle = '#140802'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(ex[0] - er * 0.8, ey - er * 1.25 + o.brow); c.lineTo(ex[0] + er * 0.6, ey - er * 1.1); c.moveTo(ex[1] - er * 0.5, ey - er * 1.05); c.lineTo(ex[1] + er * 0.9, ey - er * 1.2 + o.brow); c.stroke(); }
      // ağız ve minik çeneler
      const mx = x + r * 0.35, my = y + ry * 0.5, mw = r * 0.55;
      const open = o.talk || 0;
      c.fillStyle = '#4a0f0f';
      c.beginPath(); c.moveTo(mx - mw, my - 0.3); c.quadraticCurveTo(mx, my + 1.2 + open * r * 0.45, mx + mw, my - 0.3); c.quadraticCurveTo(mx, my + 0.4, mx - mw, my - 0.3); c.fill();
      if (o.lips) { c.strokeStyle = o.lips; c.lineWidth = 0.8; c.beginPath(); c.moveTo(mx - mw, my - 0.3); c.quadraticCurveTo(mx, my + 1.2 + open * r * 0.45, mx + mw, my - 0.3); c.stroke(); }
      c.fillStyle = '#f3e3c8';
      c.beginPath(); c.moveTo(mx - mw * 0.75, my); c.lineTo(mx - mw * 0.55, my + 1.3); c.lineTo(mx - mw * 0.35, my + 0.1); c.fill();
      c.beginPath(); c.moveTo(mx + mw * 0.35, my + 0.1); c.lineTo(mx + mw * 0.55, my + 1.3); c.lineTo(mx + mw * 0.75, my); c.fill();
      if (o.mustache) { c.fillStyle = '#120603'; c.beginPath(); c.moveTo(mx - mw * 1.2, my - 0.2); c.quadraticCurveTo(mx, my - 2.2, mx + mw * 1.2, my - 0.2); c.quadraticCurveTo(mx + mw * 1.3, my + 0.8, mx + mw * 0.6, my + 0.2); c.quadraticCurveTo(mx, my - 0.8, mx - mw * 0.6, my + 0.2); c.quadraticCurveTo(mx - mw * 1.3, my + 0.8, mx - mw * 1.2, my - 0.2); c.fill(); }
    }
    function slippers(c, step, col, fluffy) {
      [-1, 1].forEach(sd => {
        const x = sd * (3.4 + step * 2.6 * sd);
        c.fillStyle = col; c.beginPath(); c.ellipse(x + 1, -1.2, 3.4, 1.7, 0, 0, Math.PI * 2); c.fill();
        if (fluffy) { c.fillStyle = 'rgba(255,255,255,.35)'; for (let q = 0; q < 4; q++) { c.beginPath(); c.arc(x - 1.5 + q * 1.4, -2.4 + (q % 2) * 0.4, 0.8, 0, Math.PI * 2); c.fill(); } }
      });
    }
  
    // Atletli Abi: dik duran böcek, beyaz kaşkorse atlet, altın zincir, kalın bıyık, el kol hareketi.
    // Tavan alçaksa (çatlaklar) ya da duvara tırmanırken dört ayak üstüne iner.
    function drawRoach(c, p, t, xm) {
      const cx = p.x + p.w / 2, base = p.y + p.h, f = p.face || 1;
      const moving = Math.abs(p.vx) > 10;
      const step = moving ? Math.sin(t * 16) : 0;
      const bob = moving ? Math.abs(step) * 1 : Math.sin(t * 2) * 0.3;
      const talk = p.talk ? Math.abs(Math.sin(t * 18)) : 0;
      c.save();
      c.translate(cx, base - bob);
      c.scale(f, 1);
      // gölge
      c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(0, bob + 0.5, 8, 1.6, 0, 0, Math.PI * 2); c.fill();
      // katlanmış kanatlar (arkada)
      wings(c, -4.2, -13, 10);
      // arka bacaklar
      spikyLeg(c, [[-2.5, -8], [-5 - step * 2, -4], [-3.5 - step * 3, -1]], 1.6);
      spikyLeg(c, [[2.5, -8], [5 + step * 2, -4], [3.5 + step * 3, -1]], 1.6);
      slippers(c, step, '#8d8f93', true);
      // karın (segmentli)
      glossBody(c, 0, -11, 6.5, 7.5, '#c06a2e', '#5e2a0e');
      c.strokeStyle = 'rgba(255,200,150,.35)'; c.lineWidth = 0.6;
      for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(0, -8 + k * 2.4, 5.5 - k * 0.8, 1.6, 0, 0.15, Math.PI - 0.15); c.stroke(); }
      // orta bacaklar
      spikyLeg(c, [[-5, -12], [-9, -9], [-10, -5]], 1.2);
      spikyLeg(c, [[5, -12], [9, -9], [10.5, -5.5]], 1.2);
      // beyaz atlet
      c.save();
      c.beginPath(); c.ellipse(0, -13.5, 6.4, 8, 0, 0, Math.PI * 2); c.clip();
      c.fillStyle = '#f8f8f3'; c.fillRect(-7, -22, 14, 13);
      c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 0.5;
      for (let x = -6; x < 7; x += 1.6) { c.beginPath(); c.moveTo(x, -22); c.lineTo(x, -9); c.stroke(); }
      c.fillStyle = '#7a3a14'; c.beginPath(); c.arc(-5.6, -19.5, 2.4, 0, Math.PI * 2); c.arc(5.6, -19.5, 2.4, 0, Math.PI * 2); c.fill(); // kol oyukları
      c.fillStyle = 'rgba(0,0,0,.06)'; c.fillRect(-7, -10.5, 14, 2); // atlet altı gölge
      c.restore();
      // sırt kalkanı (kehribar kenarlı)
      pronotum(c, 0.5, -21.5, 6, 3.4);
      // altın zincir
      c.strokeStyle = '#e8b020'; c.lineWidth = 1.1;
      c.beginPath(); c.arc(0.8, -21, 4.2, Math.PI * 0.15, Math.PI * 0.85); c.stroke();
      c.fillStyle = '#ffdc5e'; c.beginPath(); c.arc(0.8, -16.6, 1.1, 0, Math.PI * 2); c.fill();
      // kollar: biri belde, biri konuşurken/dururken el sallar
      spikyLeg(c, [[-4.5, -20], [-8, -16], [-5.5, -12.5]], 1.3);
      const wave = Math.sin(t * (p.talk ? 9 : 2.5)) * (p.talk ? 4 : 1.2);
      spikyLeg(c, [[4.5, -20], [8.5, -18], [11, -22 - wave]], 1.3);
      // baş: kocaman parlak gözler, kalın bıyık, gülen ağız
      cartoonHead(c, 2, -27.5, 5.6, { light: '#8a4a1e', dark: '#3a1806', iris: '#9a5a12', iris2: '#ffcf6a', mustache: true, brow: -0.6, talk }, t);
      if (xm) {
        c.fillStyle = '#d62f3a'; c.beginPath(); c.moveTo(-3, -31.5); c.lineTo(7.5, -32.5); c.lineTo(-4, -40); c.closePath(); c.fill();
        c.fillStyle = '#fff'; c.fillRect(-3.5, -33, 11.5, 2.2); c.beginPath(); c.arc(-4, -40, 1.6, 0, Math.PI * 2); c.fill();
      }
      c.restore();
    }
  
  
    // Diva: topuklular üstünde salınan şık böcek; elbise, inci kolye, kirpik, ruj, el çantası, sahnede mikrofon
    function drawDiva(c, p, t, xm) {
      const cx = p.x + p.w / 2, base = p.y + p.h, f = p.face || 1;
      const moving = Math.abs(p.vx) > 10 && p.ground;
      const step = moving ? Math.sin(t * 14) : 0;
      const bob = moving ? Math.abs(step) * 1.2 : 0;
      const singing = p.sing > 0;
      const talk = (p.talk || singing) ? Math.abs(Math.sin(t * 16)) : 0;
      const sway = moving ? step * 0.05 : Math.sin(t * 1.8) * 0.025;
      const dress = xm ? '#d62f3a' : '#ff4fb0', dress2 = xm ? '#8f1630' : '#c4157a';
      c.save();
      c.translate(cx, base - bob);
      c.scale(f, 1);
      c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(0, bob + 0.5, 9, 1.8, 0, 0, Math.PI * 2); c.fill();
      c.rotate(sway);
      // kanatlar (arkada, elbisenin üstünden taşar)
      wings(c, -5.5, -24, 14);
      // arka ayaklar ve topuklular
      spikyLeg(c, [[-2.5, -9], [-3.5 - step * 2, -5], [-3 - step * 2.5, -1.5]], 1.8);
      spikyLeg(c, [[2.5, -9], [3.5 + step * 2, -5], [3 + step * 2.5, -1.5]], 1.8);
      slippers(c, step, '#ff8fc4', true);
      // gövde
      glossBody(c, 0, -21, 7.5, 14, '#c06a2e', '#5e2a0e');
      // elbise
      const dg = c.createLinearGradient(-8, -30, 8, -7);
      dg.addColorStop(0, dress); dg.addColorStop(1, dress2);
      c.fillStyle = dg;
      c.beginPath(); c.moveTo(-6.5, -29); c.quadraticCurveTo(0, -31, 6.5, -29); c.lineTo(11 + step, -7); c.quadraticCurveTo(0, -4, -11 + step, -7); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.moveTo(-3, -28); c.quadraticCurveTo(-6, -18, -7 + step, -8); c.lineTo(-4.5 + step, -8); c.quadraticCurveTo(-3.5, -18, -1.5, -28); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,.85)';
      for (let i = 0; i < 6; i++) { const tw = (Math.sin(t * 5 + i * 1.7) + 1) / 2; if (tw > 0.55) { c.beginPath(); c.arc(-6 + (i * 37 % 12), -25 + (i * 23 % 16), 0.9, 0, Math.PI * 2); c.fill(); } }
      if (xm) { c.fillStyle = '#fff'; c.fillRect(-7, -30, 14, 2.5); }
      // orta ayaklar
      spikyLeg(c, [[-6, -21], [-10, -18], [-11, -14]], 1.2);
      spikyLeg(c, [[6, -21], [10, -18], [11, -14]], 1.2);
      // sırt kalkanı ve inci kolye
      pronotum(c, 0.5, -32.5, 6.3, 3.4);
      c.fillStyle = '#fff';
      for (let i = 0; i < 7; i++) { const a = Math.PI * (0.2 + i * 0.1); c.beginPath(); c.arc(0.8 + Math.cos(a) * 4.6, -32 + Math.sin(a) * 3.4, 0.85, 0, Math.PI * 2); c.fill(); }
      // kollar: biri çantayı tutar, biri şarkıda mikrofonu kaldırır
      spikyLeg(c, [[-5, -31], [-9, -25], [-9, -21]], 1.4);
      c.fillStyle = '#ff9fd0'; c.strokeStyle = '#c99a2e'; c.lineWidth = 1;
      c.beginPath(); c.roundRect ? c.roundRect(-13, -21, 8, 6, 1.5) : c.rect(-13, -21, 8, 6); c.fill();
      c.beginPath(); c.arc(-9, -21, 2.6, Math.PI, 0); c.stroke();
      if (singing) {
        spikyLeg(c, [[5, -31], [9, -37], [7.5, -41]], 1.4);
        c.fillStyle = '#333'; c.fillRect(6.7, -41, 1.6, 4);
        c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(7.5, -42, 2.2, 0, Math.PI * 2); c.fill();
      } else {
        const w = p.talk ? Math.sin(t * 8) * 3 : 0;
        spikyLeg(c, [[5, -31], [9, -27 - w], [7, -23 - w * 1.5]], 1.4);
      }
      // baş: kocaman parlak gözler, uzun kirpikler, rujlu gülüş, fiyonk
      cartoonHead(c, 1.5, -40.5, 6.4, { light: '#c0662c', dark: '#5e2a0e', iris: '#6b4a1a', iris2: '#d9b36a', lashes: true, lips: '#e0245e', talk }, t);
      c.fillStyle = xm ? '#2fa86b' : '#ff4fb0';
      c.beginPath(); c.moveTo(-3, -46); c.lineTo(-7, -49); c.lineTo(-7, -43); c.closePath(); c.moveTo(-3, -46); c.lineTo(1, -49); c.lineTo(1, -43); c.closePath(); c.fill();
      if (xm) {
        c.fillStyle = '#d62f3a'; c.beginPath(); c.moveTo(-5.5, -45.5); c.lineTo(8, -47.5); c.lineTo(-8, -57); c.closePath(); c.fill();
        c.fillStyle = '#fff'; c.fillRect(-6.5, -47.5, 15, 2.6); c.beginPath(); c.arc(-8, -57, 2, 0, Math.PI * 2); c.fill();
      }
      c.restore();
    }
    return { roach: drawRoach, diva: drawDiva };
  })();

  // ---------------------------------------------------------------- gündem bölümlerinin karakterleri
  // Sevimli, büyük kafalı kurgusal karakterler (Pırıltı kız grubu, hayranlar, çaycı, barista...).
  // Ayakları (0, 0) noktasında, boyu ~100 birim. o: { skin, hair, style, top, bottom, skirt, shoes, acc, talk, man, mustache, glasses, star }
  const Kiz = (function () {
    function rr(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
    function hairBack(c, o) {
      c.fillStyle = o.hair;
      if (o.style === 'long') { rr(c, -21, -92, 42, 50, 14); c.fill(); }
      else if (o.style === 'wavy') { c.beginPath(); c.moveTo(-21, -84); for (let k = 0; k <= 6; k++) c.lineTo(-23 + (k % 2) * 4, -84 + k * 8); c.lineTo(23, -36); for (let k = 6; k >= 0; k--) c.lineTo(23 - (k % 2) * 4, -84 + k * 8); c.fill(); }
      else if (o.style === 'bob') { rr(c, -21, -92, 42, 30, 12); c.fill(); }
      else if (o.style === 'pony') { c.beginPath(); c.ellipse(20, -78, 7, 18, -0.5, 0, 6.283); c.fill(); }
      else if (o.style === 'curly') { for (let k = 0; k < 11; k++) { const a = Math.PI * (0.9 + k * 0.12); c.beginPath(); c.arc(Math.cos(a) * 20, -78 + Math.sin(a) * 20 + 4, 8, 0, 6.283); c.fill(); } }
    }
    function hairFront(c, o) {
      c.fillStyle = o.hair;
      if (o.style === 'short' || o.man) {
        c.beginPath(); c.arc(0, -80, 19, Math.PI * 1.02, Math.PI * 1.98); c.lineTo(17, -82); c.quadraticCurveTo(0, -90, -17, -82); c.fill();
        return;
      }
      c.beginPath(); c.arc(0, -79, 19.5, Math.PI * 1.05, Math.PI * 1.95); c.quadraticCurveTo(10, -88, 2, -86); c.quadraticCurveTo(-8, -84, -18.5, -80); c.fill(); // kâkül
      if (o.style === 'bun') { c.beginPath(); c.arc(0, -101, 9, 0, 6.283); c.fill(); }
      if (o.style === 'space') { c.beginPath(); c.arc(-15, -96, 8, 0, 6.283); c.arc(15, -96, 8, 0, 6.283); c.fill(); }
      if (o.style === 'pony') { c.fillStyle = o.top; c.beginPath(); c.arc(15, -90, 3.5, 0, 6.283); c.fill(); }
      c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.ellipse(-8, -92, 7, 2.5, -0.3, 0, 6.283); c.fill();
    }
    function draw(c, o, xm) {
      const skin = o.skin || '#f6cfae', top = o.top || '#ff4fb0', bottom = o.bottom || '#3b3f6b', shoes = o.shoes || '#222';
      c.save();
      c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(0, 1, 22, 4.5, 0, 0, 6.283); c.fill();
      hairBack(c, o);
      // bacaklar ve ayakkabılar
      c.fillStyle = o.skirt ? skin : bottom;
      rr(c, -10, -32, 8, 30, 3); c.fill(); rr(c, 2, -32, 8, 30, 3); c.fill();
      c.fillStyle = shoes; c.beginPath(); c.ellipse(-6.5, -2, 6.5, 3.5, 0, 0, 6.283); c.ellipse(6.5, -2, 6.5, 3.5, 0, 0, 6.283); c.fill();
      // gövde (etek ya da tişört+pantolon)
      if (o.skirt) {
        c.fillStyle = bottom; c.beginPath(); c.moveTo(-12, -42); c.lineTo(12, -42); c.lineTo(19, -24); c.quadraticCurveTo(0, -20, -19, -24); c.closePath(); c.fill();
      } else { c.fillStyle = bottom; rr(c, -12, -42, 24, 14, 3); c.fill(); }
      c.fillStyle = top; c.beginPath(); c.moveTo(-10, -62); c.quadraticCurveTo(0, -64, 10, -62); c.lineTo(14, -38); c.quadraticCurveTo(0, -35, -14, -38); c.closePath(); c.fill();
      if (o.star) { // sahne kıyafeti pulları
        c.fillStyle = 'rgba(255,255,255,.75)';
        for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-9 + (i * 7 % 18), -58 + (i * 11 % 20), 1.2, 0, 6.283); c.fill(); }
      }
      if (o.apron) { c.fillStyle = o.apron; rr(c, -9, -54, 18, 26, 3); c.fill(); }
      // kollar
      c.strokeStyle = skin; c.lineWidth = 6; c.lineCap = 'round';
      const acc = o.acc, w = o.talk ? 1 : 0;
      c.beginPath(); c.moveTo(-11, -58); c.lineTo(-18, -46); c.lineTo(-17 - w * 3, -36); c.stroke();
      const up = acc === 'mic' || acc === 'light' || acc === 'wave';
      c.beginPath(); c.moveTo(11, -58);
      if (up) { c.lineTo(20, -66); c.lineTo(16, -76); } else { c.lineTo(18, -48); c.lineTo(12, -44); }
      c.stroke();
      // aksesuar
      if (acc === 'mic') {
        c.fillStyle = '#333'; c.save(); c.translate(15, -78); c.rotate(-0.5); rr(c, -2, 0, 4, 12, 1.5); c.fill();
        c.fillStyle = o.micCol || '#c9c9d6'; c.beginPath(); c.arc(0, -2, 4.5, 0, 6.283); c.fill(); c.restore();
      } else if (acc === 'light') {
        c.save(); c.translate(16, -78); c.rotate(-0.25);
        const g = c.createRadialGradient(0, -12, 0, 0, -12, 16); g.addColorStop(0, 'rgba(255,240,140,.9)'); g.addColorStop(1, 'rgba(255,240,140,0)');
        c.fillStyle = g; c.beginPath(); c.arc(0, -12, 16, 0, 6.283); c.fill();
        c.fillStyle = '#333'; rr(c, -1.8, -2, 3.6, 10, 1); c.fill();
        c.fillStyle = o.lightCol || '#ff7ad1'; c.beginPath(); c.arc(0, -8, 5.5, 0, 6.283); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(-1.5, -9.5, 1.6, 0, 6.283); c.fill();
        c.restore();
      } else if (acc === 'phone') {
        c.fillStyle = '#222'; rr(c, 7, -54, 10, 16, 2); c.fill();
        c.fillStyle = o.screen || '#8fd3ff'; rr(c, 8.3, -52.5, 7.4, 12.5, 1); c.fill();
      } else if (acc === 'tea') {
        c.fillStyle = '#c0c0c0'; rr(c, 4, -46, 20, 2.5, 1); c.fill();
        c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.moveTo(9, -56); c.quadraticCurveTo(7, -51, 10, -46); c.lineTo(15, -46); c.quadraticCurveTo(18, -51, 16, -56); c.fill();
        c.fillStyle = '#b5381c'; c.beginPath(); c.moveTo(9.3, -53); c.quadraticCurveTo(8, -50, 10.5, -46.5); c.lineTo(14.5, -46.5); c.quadraticCurveTo(17, -50, 15.7, -53); c.fill();
      } else if (acc === 'cup') {
        c.fillStyle = '#fff'; c.beginPath(); c.moveTo(8, -56); c.lineTo(17, -56); c.lineTo(15.5, -42); c.lineTo(9.5, -42); c.closePath(); c.fill();
        c.fillStyle = '#8bc34a'; c.fillRect(9, -52, 7, 5);
      }
      // boyun ve kafa
      c.fillStyle = skin; rr(c, -4, -66, 8, 6, 2); c.fill();
      c.beginPath(); c.arc(0, -79, 18, 0, 6.283); c.fill();
      c.beginPath(); c.arc(-18, -78, 3.5, 0, 6.283); c.arc(18, -78, 3.5, 0, 6.283); c.fill(); // kulaklar
      if (!o.man && (o.style === 'long' || o.style === 'wavy')) { c.fillStyle = o.hair; rr(c, -21, -80, 6, 30, 3); c.fill(); rr(c, 15, -80, 6, 30, 3); c.fill(); }
      hairFront(c, o);
      // gözler
      [-7, 7].forEach(ex => {
        c.fillStyle = '#2a1a12'; c.beginPath(); c.ellipse(ex, -77, 3.6, o.talk ? 4.6 : 4.2, 0, 0, 6.283); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + 1.2, -78.6, 1.4, 0, 6.283); c.fill();
        c.beginPath(); c.arc(ex - 1.1, -75.6, 0.7, 0, 6.283); c.fill();
        if (!o.man) { c.strokeStyle = '#2a1a12'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(ex + (ex > 0 ? 3 : -3), -80.5); c.lineTo(ex + (ex > 0 ? 5.5 : -5.5), -82.5); c.stroke(); }
      });
      if (o.glasses) { c.strokeStyle = o.glasses; c.lineWidth = 1.3; c.beginPath(); c.arc(-7, -77, 6, 0, 6.283); c.moveTo(13, -77); c.arc(7, -77, 6, 0, 6.283); c.moveTo(-1, -77); c.lineTo(1, -77); c.stroke(); }
      c.fillStyle = 'rgba(255,110,140,.35)'; c.beginPath(); c.ellipse(-11, -71, 3.5, 2, 0, 0, 6.283); c.ellipse(11, -71, 3.5, 2, 0, 0, 6.283); c.fill();
      if (o.mustache) { c.fillStyle = o.hair; c.beginPath(); c.moveTo(-7, -68.5); c.quadraticCurveTo(0, -72, 7, -68.5); c.quadraticCurveTo(0, -69.5, -7, -68.5); c.fill(); c.fillRect(-6, -70.5, 12, 2.2); }
      // ağız
      if (o.talk) { c.fillStyle = '#7a1f2b'; c.beginPath(); c.ellipse(0, -67.5, 3.4, 2.8, 0, 0, 6.283); c.fill(); c.fillStyle = '#ff8fa3'; c.beginPath(); c.ellipse(0, -66.4, 2, 1.1, 0, 0, 6.283); c.fill(); }
      else { c.strokeStyle = '#7a1f2b'; c.lineWidth = 1.3; c.beginPath(); c.arc(0, -69.5, 3.4, 0.2, Math.PI - 0.2); c.stroke(); }
      if (o.lips) { c.strokeStyle = o.lips; c.lineWidth = 1; c.beginPath(); c.ellipse(0, -67.5, 3.6, 2.9, 0, 0, 6.283); c.stroke(); }
      // yılbaşı şapkası / taç
      if (xm) {
        c.fillStyle = '#d62f3a'; c.beginPath(); c.moveTo(-18, -92); c.quadraticCurveTo(0, -104, 18, -92); c.lineTo(26, -112); c.closePath(); c.fill();
        c.fillStyle = '#fff'; rr(c, -20, -95, 40, 7, 3.5); c.fill(); c.beginPath(); c.arc(26, -112, 4, 0, 6.283); c.fill();
      } else if (o.crown) {
        c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(-9, -96); c.lineTo(-9, -104); c.lineTo(-4.5, -99); c.lineTo(0, -106); c.lineTo(4.5, -99); c.lineTo(9, -104); c.lineTo(9, -96); c.closePath(); c.fill();
      }
      c.restore();
    }
    // portre: kafa ortada
    function portrait(c, o, xm, size) { c.save(); const s = size / 46; c.translate(size / 2, size / 2 + 82 * s); c.scale(s, s); draw(c, Object.assign({}, o, { talk: 1 }), xm); c.restore(); }
    return { draw, portrait };
  })();

  // sahneye kurgusal karakter çiz (x, y = ayak hizası, s = ölçek)
  function kiz(c, x, y, s, o, xm) { c.save(); c.translate(x, y); c.scale(s, s); Kiz.draw(c, o, xm); c.restore(); }

  // gündem bölümlerinin karakterleri ve konuşma balonları; actorBoxes aynı alanları eşya yerleşiminden çıkarır
  function drawActors(c, L) {
    const xm = xmasOn();
    (L.actors || []).forEach(a => {
      kiz(c, a.x, a.y, a.s, L.cast[a.who], xm);
      if (a.bubble) speech(c, a.bx, a.by, a.bubble, a.dir || 1);
    });
  }
  function actorBoxes(L) {
    const out = [];
    (L.actors || []).forEach(a => {
      out.push([a.x - 30 * a.s, a.y - 116 * a.s, a.x + 30 * a.s, a.y + 6]);
      if (a.bubble) { const w = a.bubble.length * 20 + 56; out.push([a.bx - w / 2, a.by - 34, a.bx + w / 2, a.by + 78]); }
    });
    return out;
  }

  // sahneye çizilen konuşma balonu (dir: kuyruk sola -1 / sağa 1)
  function speech(c, x, y, text, dir) {
    c.save();
    c.font = '900 34px "Nunito", "Segoe UI", sans-serif';
    const w = c.measureText(text).width + 48, h = 64;
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.roundRect ? c.roundRect(x - w / 2 + 6, y - h / 2 + 7, w, h, 30) : c.rect(x - w / 2 + 6, y - h / 2 + 7, w, h); c.fill();
    c.fillStyle = '#fff'; c.strokeStyle = '#3a1806'; c.lineWidth = 5;
    c.beginPath(); c.roundRect ? c.roundRect(x - w / 2, y - h / 2, w, h, 30) : c.rect(x - w / 2, y - h / 2, w, h); c.fill(); c.stroke();
    const tx = x + dir * w * 0.22;
    c.beginPath(); c.moveTo(tx - 18, y + h / 2 - 3); c.lineTo(tx + dir * 34, y + h / 2 + 46); c.lineTo(tx + 18, y + h / 2 - 3); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(tx - 18, y + h / 2); c.lineTo(tx + dir * 34, y + h / 2 + 46); c.lineTo(tx + 18, y + h / 2); c.stroke();
    c.fillStyle = '#3a1806'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, y + 2);
    c.restore();
  }

  function pine(c, x, y, h, snow) { // kuşbakışı/yan karışık sevimli çam
    const w = h * 0.62;
    c.fillStyle = 'rgba(40,60,90,.22)'; c.beginPath(); c.ellipse(x + h * 0.12, y + h * 0.05, w * 0.6, h * 0.14, 0, 0, 6.283); c.fill();
    c.fillStyle = '#6b4a2e'; c.fillRect(x - h * 0.06, y - h * 0.16, h * 0.12, h * 0.18);
    [['#1f6b3a', 1, 0], ['#2a8048', 0.78, 0.26], ['#37965a', 0.56, 0.5]].forEach(([col, k, o]) => {
      const by = y - h * 0.12 - o * h, tw = w * k;
      c.fillStyle = col; c.beginPath(); c.moveTo(x - tw / 2, by); c.lineTo(x, by - h * 0.46); c.lineTo(x + tw / 2, by); c.closePath(); c.fill();
      if (snow) { c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.moveTo(x - tw * 0.18, by - h * 0.32); c.lineTo(x, by - h * 0.46); c.lineTo(x + tw * 0.18, by - h * 0.32); c.quadraticCurveTo(x, by - h * 0.28, x - tw * 0.18, by - h * 0.32); c.fill(); }
    });
  }

  const PAINTERS = {
    winter(c, W, H, R, L) { // karlı yılbaşı köyü; L.night ise gece pazarı
      const night = L && L.night;
      c.fillStyle = night ? '#c9d6ec' : '#f2f6fc'; c.fillRect(0, 0, W, H);
      speckle(c, W, H, R, 3400, night ? ['#b7c6e2', '#d6e0f2', '#aebedc'] : ['#e3ebf7', '#ffffff', '#d9e4f3'], 4);
      // donmuş göl
      const lx = W * 0.22, ly = H * 0.68;
      c.fillStyle = '#9fb7d6'; c.beginPath(); c.ellipse(lx, ly, W * 0.17, H * 0.17, -0.2, 0, 6.283); c.fill();
      const ig = c.createLinearGradient(lx - W * 0.15, ly - H * 0.15, lx + W * 0.15, ly + H * 0.15); ig.addColorStop(0, '#d9ecfb'); ig.addColorStop(1, '#a9cdee');
      c.fillStyle = ig; c.beginPath(); c.ellipse(lx, ly, W * 0.155, H * 0.15, -0.2, 0, 6.283); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3;
      for (let i = 0; i < 26; i++) { const a = R() * 6.283, r = R() * W * 0.11; c.beginPath(); c.arc(lx + Math.cos(a) * r, ly + Math.sin(a) * r * 0.9, between(R, 30, 90), a, a + between(R, .6, 1.6)); c.stroke(); }
      // yollar
      c.strokeStyle = night ? '#a8b4c8' : '#d8d2c8'; c.lineWidth = 70; c.lineCap = 'round';
      c.beginPath(); c.moveTo(0, H * 0.42); c.bezierCurveTo(W * 0.3, H * 0.36, W * 0.55, H * 0.52, W, H * 0.46); c.stroke();
      c.beginPath(); c.moveTo(W * 0.56, 0); c.bezierCurveTo(W * 0.52, H * 0.3, W * 0.62, H * 0.7, W * 0.58, H); c.stroke();
      // meydan ve büyük çam
      const sx = W * 0.57, sy = H * 0.47;
      c.fillStyle = night ? '#b3bfd3' : '#e6e1d8'; c.beginPath(); c.arc(sx, sy, 230, 0, 6.283); c.fill();
      for (let i = 0; i < 30; i++) { c.strokeStyle = 'rgba(120,110,100,.18)'; c.lineWidth = 3; c.beginPath(); c.arc(sx, sy, 60 + i * 6, 0, 6.283); c.stroke(); }
      const glow = (x, y, r, col) => { const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); };
      if (night) glow(sx, sy - 80, 420, 'rgba(255,214,120,.45)');
      pine(c, sx, sy + 120, 360, true);
      for (let i = 0; i < 46; i++) { const t = R(), yy = sy + 90 - t * 300, half = (1 - t) * 105 + 8; const xx = sx + between(R, -half, half); c.fillStyle = pick(R, ['#ff4d4d', '#ffd23f', '#4da3ff', '#ff7ad9', '#ffffff']); c.beginPath(); c.arc(xx, yy, 7, 0, 6.283); c.fill(); }
      c.fillStyle = '#ffd23f'; c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 14 : 34; c.lineTo(sx + Math.cos(a) * r, sy - 240 + Math.sin(a) * r); } c.closePath(); c.fill();
      // evler (karlı çatılar)
      for (let i = 0; i < 14; i++) {
        const x = between(R, 80, W - 300), y = between(R, 60, H - 260);
        if (Math.hypot(x + 110 - sx, y + 80 - sy) < 380 || Math.hypot(x + 110 - lx, y + 80 - ly) < W * 0.2) continue;
        const w = between(R, 180, 260), h = between(R, 130, 170), wall = pick(R, ['#c9554a', '#e7b46a', '#7aa4c9', '#9bc29a', '#d98aa0']);
        c.fillStyle = 'rgba(40,60,100,.22)'; c.fillRect(x + 16, y + 18, w, h);
        c.fillStyle = wall; c.fillRect(x, y + h * 0.55, w, h * 0.45);
        c.fillStyle = '#fbfdff'; c.fillRect(x - 8, y, w + 16, h * 0.58);
        c.fillStyle = 'rgba(160,185,220,.55)'; c.fillRect(x - 8, y + h * 0.29, w + 16, 4);
        for (let k = 0; k < 4; k++) { c.fillStyle = '#fbfdff'; c.beginPath(); c.arc(x - 8 + (k + 0.5) * (w + 16) / 4, y + h * 0.58, (w + 16) / 8, 0, Math.PI); c.fill(); }
        c.fillStyle = night ? '#ffd877' : '#ffe9a6'; c.fillRect(x + w * 0.18, y + h * 0.7, 26, 22); c.fillRect(x + w * 0.66, y + h * 0.7, 26, 22);
        if (night) { glow(x + w * 0.18 + 13, y + h * 0.7 + 11, 60, 'rgba(255,210,110,.45)'); glow(x + w * 0.66 + 13, y + h * 0.7 + 11, 60, 'rgba(255,210,110,.45)'); }
        c.fillStyle = '#8a8f99'; c.fillRect(x + w * 0.75, y + 10, 22, 30);
      }
      // pazar tezgâhları
      for (let i = 0; i < 7; i++) {
        const a = i / 7 * 6.283 + 0.3, x = sx + Math.cos(a) * 330 - 90, y = sy + Math.sin(a) * 300 - 40;
        c.fillStyle = 'rgba(40,60,100,.22)'; c.fillRect(x + 10, y + 12, 180, 90);
        c.fillStyle = '#8b5a33'; c.fillRect(x, y + 30, 180, 70);
        for (let k = 0; k < 9; k++) { c.fillStyle = k % 2 ? '#ffffff' : pick(R, ['#d62f3a', '#1f7a4d']); c.fillRect(x + k * 20, y, 20, 40); }
        c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(x - 4, y - 6, 188, 10);
        if (night) glow(x + 90, y + 60, 150, 'rgba(255,200,110,.35)');
      }
      if (night) { // gece: sahneyi karart, pencereler ve ışıklar parlasın
        c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(95,110,175,.5)'; c.fillRect(0, 0, W, H); c.restore();
        c.save(); c.globalCompositeOperation = 'lighter'; glow(sx, sy - 80, 380, 'rgba(255,190,90,.35)'); c.restore();
      }
      // ışık zincirleri
      for (let n = 0; n < (night ? 7 : 4); n++) {
        const y0 = between(R, 80, H - 80), y1 = between(R, 80, H - 80), sag = between(R, 60, 140);
        c.strokeStyle = 'rgba(30,50,40,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, y0); c.quadraticCurveTo(W / 2, (y0 + y1) / 2 + sag, W, y1); c.stroke();
        for (let t = 0.02; t < 1; t += 0.03) {
          const x = W * t, y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * ((y0 + y1) / 2 + sag) + t * t * y1, col = pick(R, ['255,77,77', '255,210,63', '77,163,255', '61,220,132']);
          if (night) glow(x, y + 6, 24, `rgba(${col},.6)`); c.fillStyle = `rgb(${col})`; c.beginPath(); c.arc(x, y + 6, 6, 0, 6.283); c.fill();
        }
      }
      // çam ağaçları, kardan adamlar, kızak izleri
      for (let i = 0; i < 40; i++) { const x = R() * W, y = R() * H; if (Math.hypot(x - sx, y - sy) < 300 || Math.hypot(x - lx, y - ly) < W * 0.17) continue; pine(c, x, y, between(R, 70, 130), true); }
      c.strokeStyle = 'rgba(150,170,200,.5)'; c.lineWidth = 3;
      for (let i = 0; i < 6; i++) { const x = R() * W, y = R() * H, a = R() * 6.283; for (const o of [-8, 8]) { c.beginPath(); c.moveTo(x + o, y); c.quadraticCurveTo(x + Math.cos(a) * 200 + o, y + Math.sin(a) * 120, x + Math.cos(a) * 400 + o, y + Math.sin(a) * 260); c.stroke(); } }
      // kar taneleri
      for (let i = 0; i < 900; i++) { c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(R() * W, R() * H, between(R, 1.5, 4.5), 0, 6.283); c.fill(); }
    },
    beach(c, W, H, R) {
      c.fillStyle = '#f3d9a4'; c.fillRect(0, 0, W, H);
      speckle(c, W, H, R, 2600, ['#e8c88b', '#f8e6bf', '#e2bf7e', '#fff1d0']);
      const sea = H * 0.27, edge = x => sea + Math.sin(x / 90) * 16 + Math.sin(x / 37) * 6;
      c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0);
      for (let x = W; x >= 0; x -= 16) c.lineTo(x, edge(x));
      c.closePath();
      const g = c.createLinearGradient(0, 0, 0, sea); g.addColorStop(0, '#138fa8'); g.addColorStop(1, '#5fd0d3');
      c.fillStyle = g; c.fill();
      waves(c, W, 10, sea - 30, R, 'rgba(255,255,255,.45)', 70);
      c.strokeStyle = 'rgba(160,120,60,.25)'; c.lineWidth = 34; c.beginPath();
      for (let x = 0; x <= W; x += 16) { const y = edge(x) + 22; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 9; c.beginPath();
      for (let x = 0; x <= W; x += 16) { const y = edge(x); x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
      planks(c, W * 0.47, H * 0.5, 90, H * 0.5, true, R, '#b98252');
      for (let i = 0; i < 9; i++) towel(c, between(R, 80, W - 80), between(R, sea + 90, H - 70), 120, 62, between(R, -.5, .5), pick(R, [['#ff6b4a', '#fff', '#ff6b4a', '#fff'], ['#2f9ad6', '#ffd166', '#2f9ad6'], ['#7bd389', '#fff', '#7bd389', '#fff', '#7bd389'], ['#c86bfa', '#ffe0f7', '#c86bfa']]));
      for (let i = 0; i < 6; i++) blob(c, between(R, 0, W), between(R, sea - 40, sea + 30), between(R, 18, 34), R, '#9aa3a0', '#7c8582');
      for (let i = 0; i < 7; i++) umbrella(c, between(R, 90, W - 90), between(R, sea + 110, H - 90), between(R, 55, 75), pick(R, [['#ff6b4a', '#fff'], ['#ffc845', '#0f8b8d'], ['#2f9ad6', '#fff'], ['#ff8fab', '#fff3f6']]), R);
      for (let i = 0; i < 4; i++) palm(c, i < 2 ? between(R, 20, 160) : between(R, W - 160, W - 20), between(R, sea + 120, H - 60), between(R, 80, 110), R);
      c.fillStyle = 'rgba(150,110,60,.35)';
      for (let i = 0; i < 26; i++) { const x = W * 0.25 + i * 26 + Math.sin(i) * 10, y = H * 0.85 - i * 14; c.beginPath(); c.ellipse(x + (i % 2) * 12, y, 5, 8, -0.6, 0, 6.283); c.fill(); }
    },
    pier(c, W, H, R) {
      const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#1592ad'); g.addColorStop(1, '#0e6f86');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      waves(c, W, 0, H, R, 'rgba(255,255,255,.28)', 160);
      const dy = H * 0.4, dh = H * 0.22;
      planks(c, 0, dy, W, dh, false, R, '#b98252');
      planks(c, W * 0.26, dy + dh, W * 0.13, H - dy - dh, true, R, '#ad7747');
      planks(c, W * 0.68, 0, W * 0.13, dy, true, R, '#ad7747');
      c.fillStyle = '#5b3a1e';
      for (let x = 10; x < W; x += 90) { [dy - 6, dy + dh + 6].forEach(y => { c.beginPath(); c.arc(x, y, 9, 0, 6.283); c.fill(); }); }
      for (let i = 0; i < 6; i++) {
        let x, y; do { x = between(R, 80, W - 80); y = between(R, 60, H - 60); } while (y > dy - 90 && y < dy + dh + 90);
        const a = between(R, -.6, .6), col = pick(R, ['#ff6b4a', '#ffc845', '#f4f1ea', '#2f9ad6', '#7bd389']);
        c.save(); c.translate(x, y); c.rotate(a);
        c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(8, 10, 130, 44, 0, 0, 6.283); c.fill();
        c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 130, 44, 0, 0, 6.283); c.fill();
        c.fillStyle = '#8a5a26'; c.beginPath(); c.ellipse(0, 0, 112, 32, 0, 0, 6.283); c.fill();
        c.fillStyle = '#c8924f'; [-50, 0, 50].forEach(px => c.fillRect(px - 7, -32, 14, 64));
        c.restore();
      }
      for (let i = 0; i < 9; i++) crate(c, between(R, 40, W - 40), between(R, dy + 25, dy + dh - 25), between(R, 46, 64), between(R, -.3, .3));
      for (let i = 0; i < 8; i++) barrel(c, between(R, 30, W - 30), between(R, dy + 25, dy + dh - 25), between(R, 20, 28));
      c.strokeStyle = 'rgba(240,230,200,.55)'; c.lineWidth = 2;
      for (let n = 0; n < 4; n++) {
        const x0 = between(R, 50, W - 250), y0 = between(R, dy + 10, dy + dh - 110);
        for (let k = 0; k <= 10; k++) { c.beginPath(); c.moveTo(x0 + k * 20, y0); c.lineTo(x0 + k * 20 - 40, y0 + 100); c.stroke(); c.beginPath(); c.moveTo(x0 - 40, y0 + k * 10); c.lineTo(x0 + 200, y0 + k * 10); c.stroke(); }
      }
    },
    market(c, W, H, R) {
      const T = 64;
      for (let y = 0; y < H; y += T) for (let x = 0; x < W; x += T) { c.fillStyle = pick(R, ['#e9b98a', '#e3ad7a', '#efc79c', '#dda26f']); c.fillRect(x, y, T - 3, T - 3); }
      c.fillStyle = 'rgba(120,70,30,.25)';
      for (let y = 0; y < H; y += T) c.fillRect(0, y + T - 3, W, 3);
      for (let x = 0; x < W; x += T) c.fillRect(x + T - 3, 0, 3, H);
      const cols = 4, rows = 3, cw = W / cols, rh = H / rows;
      for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
        const x = k * cw + cw * 0.12, y = r * rh + rh * 0.18, w = cw * 0.76, h = rh * 0.56;
        c.fillStyle = 'rgba(60,30,10,.22)'; c.fillRect(x + 8, y + 10, w, h);
        c.fillStyle = '#9b6233'; c.fillRect(x, y, w, h);
        c.fillStyle = '#b97a45'; c.fillRect(x + 8, y + 8, w - 16, h - 16);
        const aw = pick(R, [['#ff6b4a', '#fff4dc'], ['#0f8b8d', '#fff4dc'], ['#ffc845', '#ff6b4a'], ['#7bd389', '#fff'], ['#c86bfa', '#fff']]);
        const ah = h * 0.32, sw = w / 10;
        for (let s = 0; s < 10; s++) { c.fillStyle = aw[s % 2]; c.fillRect(x + s * sw, y - ah * 0.5, sw + 0.5, ah); c.beginPath(); c.arc(x + s * sw + sw / 2, y + ah * 0.5, sw / 2, 0, Math.PI); c.fill(); }
      }
      for (let i = 0; i < 7; i++) {
        const x = between(R, 40, W - 200), y = between(R, 40, H - 120), w = between(R, 120, 180), h = between(R, 70, 100);
        c.fillStyle = pick(R, ['#b23a48', '#3d5a80', '#2a9d8f', '#e76f51']); c.fillRect(x, y, w, h);
        c.strokeStyle = '#ffd166'; c.lineWidth = 4; c.strokeRect(x + 8, y + 8, w - 16, h - 16);
        c.fillStyle = '#ffd166'; c.beginPath(); c.moveTo(x + w / 2, y + 18); c.lineTo(x + w / 2 + 16, y + h / 2); c.lineTo(x + w / 2, y + h - 18); c.lineTo(x + w / 2 - 16, y + h / 2); c.fill();
      }
      for (let i = 0; i < 4; i++) {
        const y0 = between(R, 30, H - 30);
        c.strokeStyle = 'rgba(60,40,20,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, y0); c.quadraticCurveTo(W / 2, y0 + 80, W, y0 - 20); c.stroke();
        for (let t = 0.03; t < 1; t += 0.05) { const x = W * t, y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + 80) + t * t * (y0 - 20); c.fillStyle = pick(R, ['#ff6b4a', '#ffc845', '#7bd389', '#2f9ad6']); c.beginPath(); c.arc(x, y + 8, 8, 0, 6.283); c.fill(); }
      }
    },
    forest(c, W, H, R) {
      c.fillStyle = '#74b857'; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 40; i++) blob(c, R() * W, R() * H, between(R, 60, 140), R, pick(R, ['#68ad4c', '#80c262', '#6aa94f']));
      speckle(c, W, H, R, 2600, ['#5e9e44', '#8fcc6e', '#6aa94f'], 2.5);
      c.lineCap = 'round';
      const river = t => [t * W, H * 0.62 + Math.sin(t * 5) * H * 0.12];
      [[120, '#3f8fb5'], [96, '#5fb3d6'], [30, 'rgba(255,255,255,.25)']].forEach(([w, col]) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let t = 0; t <= 1.001; t += 0.02) { const [x, y] = river(t); t ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); });
      c.strokeStyle = '#c9a36b'; c.lineWidth = 46; c.beginPath(); c.moveTo(W * 0.15, 0); c.bezierCurveTo(W * 0.3, H * 0.4, W * 0.55, H * 0.2, W * 0.6, H); c.stroke();
      c.fillStyle = '#7d5a35'; c.fillRect(W * 0.555, H * 0.5, 110, 150);
      for (let i = 0; i < 4; i++) {
        const x = between(R, 150, W - 150), y = between(R, 120, H * 0.45), s = between(R, 70, 95), a = between(R, -.4, .4);
        c.save(); c.translate(x, y); c.rotate(a);
        c.fillStyle = 'rgba(20,40,10,.25)'; c.beginPath(); c.moveTo(10, -s + 10); c.lineTo(s * 0.9 + 10, 10); c.lineTo(10, s + 10); c.lineTo(-s * 0.9 + 10, 10); c.fill();
        const col = pick(R, [['#ff8c42', '#e5702a'], ['#2f9ad6', '#1f78ad'], ['#ffc845', '#e0a92a']]);
        c.fillStyle = col[0]; c.beginPath(); c.moveTo(0, -s); c.lineTo(s * 0.9, 0); c.lineTo(0, s); c.fill();
        c.fillStyle = col[1]; c.beginPath(); c.moveTo(0, -s); c.lineTo(-s * 0.9, 0); c.lineTo(0, s); c.fill();
        c.restore();
      }
      const fx = W * 0.42, fy = H * 0.36;
      for (let i = 0; i < 10; i++) { c.fillStyle = '#8d8d8d'; c.beginPath(); c.arc(fx + Math.cos(i / 10 * 6.283) * 42, fy + Math.sin(i / 10 * 6.283) * 42, 12, 0, 6.283); c.fill(); }
      c.fillStyle = '#ff8c42'; c.beginPath(); c.arc(fx, fy, 26, 0, 6.283); c.fill(); c.fillStyle = '#ffd166'; c.beginPath(); c.arc(fx, fy, 14, 0, 6.283); c.fill();
      for (let i = 0; i < 5; i++) { c.save(); c.translate(between(R, 60, W - 60), between(R, 60, H - 60)); c.rotate(R() * 3); c.fillStyle = '#8a5a2b'; c.fillRect(-60, -14, 120, 28); c.fillStyle = '#c8924f'; c.beginPath(); c.arc(60, 0, 14, 0, 6.283); c.fill(); c.restore(); }
      for (let i = 0; i < 46; i++) { const x = R() * W, y = R() * H; const [, ry] = river(x / W); if (Math.abs(y - ry) < 90) continue; tree(c, x, y, between(R, 50, 90), R, ['#2e7d32', '#388e3c', '#43a047', '#1b5e20']); }
    },
    cove(c, W, H, R) {
      c.fillStyle = '#7cc26a'; c.fillRect(0, 0, W, H);
      speckle(c, W, H, R, 2000, ['#6eb35c', '#8dd07b'], 2.5);
      const shore = x => H * 0.42 + x * 0.32 + Math.sin(x / 120) * 30;
      c.beginPath(); c.moveTo(0, H); c.lineTo(0, shore(0) - 40);
      for (let x = 0; x <= W; x += 20) c.lineTo(x, shore(x) - 40); c.lineTo(W, H); c.closePath(); c.fillStyle = '#f1d49b'; c.fill();
      c.beginPath(); c.moveTo(0, H); c.lineTo(0, shore(0) + 60);
      for (let x = 0; x <= W; x += 20) c.lineTo(x, shore(x) + 60); c.lineTo(W, H); c.closePath();
      const g = c.createLinearGradient(0, H * 0.4, 0, H); g.addColorStop(0, '#4fc4cf'); g.addColorStop(1, '#0e6f86'); c.fillStyle = g; c.fill();
      waves(c, W, H * 0.62, H, R, 'rgba(255,255,255,.35)', 120);
      for (let i = 0; i < 24; i++) { const x = R() * W; blob(c, x, shore(x) + between(R, 30, 110), between(R, 22, 50), R, pick(R, ['#8e9795', '#a3aaa8', '#7a8381']), '#6b7371'); }
      for (let i = 0; i < 14; i++) blob(c, between(R, 0, W * 0.4), between(R, 0, H * 0.3), between(R, 40, 90), R, pick(R, ['#9aa09e', '#868d8b']), '#6b7371');
      const lx = W * 0.8, ly = H * 0.2;
      c.fillStyle = 'rgba(255,240,150,.25)'; c.beginPath(); c.arc(lx, ly, 200, 0, 6.283); c.fill();
      c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.arc(lx + 14, ly + 16, 95, 0, 6.283); c.fill();
      [[95, '#f4f1ea'], [80, '#d6453d'], [64, '#f4f1ea'], [48, '#d6453d'], [30, '#2b2b2b'], [20, '#ffd166']].forEach(([r, col]) => { c.fillStyle = col; c.beginPath(); c.arc(lx, ly, r, 0, 6.283); c.fill(); });
      c.strokeStyle = '#c8a46a'; c.lineWidth = 34; c.lineCap = 'round'; c.beginPath(); c.moveTo(lx - 80, ly + 70); c.bezierCurveTo(W * 0.6, H * 0.4, W * 0.4, H * 0.25, W * 0.25, H * 0.55); c.stroke();
      c.save(); c.translate(W * 0.22, H * 0.86); c.rotate(-0.4);
      c.fillStyle = '#5b3a1e'; c.beginPath(); c.ellipse(0, 0, 200, 70, 0, 0, 6.283); c.fill();
      c.fillStyle = '#7d5230'; c.beginPath(); c.ellipse(0, 0, 175, 52, 0, 0, 6.283); c.fill();
      c.strokeStyle = '#4a2e16'; c.lineWidth = 6; for (let k = -150; k <= 150; k += 50) { c.beginPath(); c.moveTo(k, -50); c.lineTo(k, 50); c.stroke(); }
      c.restore();
      for (let i = 0; i < 8; i++) crate(c, between(R, 60, W - 60), between(R, 60, H * 0.7), between(R, 44, 60), between(R, -.4, .4));
      for (let i = 0; i < 12; i++) tree(c, between(R, W * 0.35, W - 40), between(R, 20, H * 0.45), between(R, 40, 70), R, ['#2e7d32', '#388e3c', '#43a047']);
    },
    reef(c, W, H, R) {
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2bb5c8'); g.addColorStop(1, '#0b5f86');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(255,255,255,.07)';
      for (let i = 0; i < 9; i++) { const x = between(R, -200, W); c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 120, 0); c.lineTo(x + 420, H); c.lineTo(x + 260, H); c.fill(); }
      for (let i = 0; i < 18; i++) blob(c, R() * W, between(R, H * 0.3, H), between(R, 80, 180), R, pick(R, ['#e9d29a', '#dcc38a', '#f0dcaa']));
      speckle(c, W, H, R, 1500, ['rgba(255,255,255,.18)', 'rgba(0,40,60,.15)'], 2);
      c.lineCap = 'round';
      for (let i = 0; i < 26; i++) {
        const x = R() * W, y = R() * H, col = pick(R, ['#ff6b6b', '#ff9f68', '#f78fb3', '#c56cf0', '#ffd166']);
        c.strokeStyle = col;
        const br = (x0, y0, a, len, w, d) => { if (d === 0 || len < 8) return; const x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); br(x1, y1, a - between(R, .3, .7), len * .7, w * .75, d - 1); br(x1, y1, a + between(R, .3, .7), len * .7, w * .75, d - 1); };
        br(x, y, between(R, 0, 6.283), between(R, 30, 50), 14, 4);
      }
      for (let i = 0; i < 14; i++) {
        const x = R() * W, y = R() * H, r = between(R, 30, 55);
        c.fillStyle = pick(R, ['#a3c95a', '#e6a157', '#d98cb3']); c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill();
        c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 3;
        for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(x, y, r * (0.25 + k * 0.2), between(R, 0, 3), between(R, 3.5, 6.2)); c.stroke(); }
      }
      for (let i = 0; i < 30; i++) {
        const x = R() * W, y = R() * H, h = between(R, 80, 160);
        c.strokeStyle = pick(R, ['#2e9e5b', '#48b36b', '#237a45']); c.lineWidth = 9;
        c.beginPath(); c.moveTo(x, y); for (let t = 0; t <= 1; t += 0.1) c.lineTo(x + Math.sin(t * 9 + i) * 12, y - t * h); c.stroke();
      }
      c.save(); c.translate(W * 0.7, H * 0.72); c.rotate(0.5);
      c.fillStyle = '#4a3523'; c.beginPath(); c.ellipse(0, 0, 230, 80, 0, 0, 6.283); c.fill();
      c.fillStyle = '#5e4630'; c.beginPath(); c.ellipse(0, 0, 200, 60, 0, 0, 6.283); c.fill();
      c.strokeStyle = '#3a2817'; c.lineWidth = 7; for (let k = -170; k <= 170; k += 56) { c.beginPath(); c.moveTo(k, -56); c.lineTo(k, 56); c.stroke(); }
      c.restore();
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2.5;
      for (let i = 0; i < 90; i++) { c.beginPath(); c.arc(R() * W, R() * H, between(R, 4, 12), 0, 6.283); c.stroke(); }
    },
    cave(c, W, H, R) {
      c.fillStyle = '#7a6656'; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 40; i++) blob(c, R() * W, R() * H, between(R, 60, 150), R, pick(R, ['#71604f', '#85705f', '#6b5949']));
      speckle(c, W, H, R, 2600, ['#5e4f42', '#94806e', '#6b5949'], 2.5);
      for (let i = 0; i < 34; i++) { const edge = R() < .5; const x = edge ? (R() < .5 ? between(R, -40, 140) : between(R, W - 140, W + 40)) : R() * W; const y = edge ? R() * H : (R() < .5 ? between(R, -40, 120) : between(R, H - 120, H + 40)); blob(c, x, y, between(R, 70, 150), R, '#3f342c', '#2e2620'); }
      c.fillStyle = '#2f7ea3'; blob(c, W * 0.55, H * 0.6, 190, R, '#2f7ea3', '#1f5d7a');
      c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(W * 0.53, H * 0.57, 90, 30, -0.3, 0, 6.283); c.fill();
      for (let i = 0; i < 7; i++) { const x = between(R, 150, W - 150), y = between(R, 150, H - 150); const gr = c.createRadialGradient(x, y, 0, x, y, 220); gr.addColorStop(0, 'rgba(255,200,110,.45)'); gr.addColorStop(1, 'rgba(255,200,110,0)'); c.fillStyle = gr; c.fillRect(x - 220, y - 220, 440, 440); c.fillStyle = '#ffb347'; c.beginPath(); c.arc(x, y, 10, 0, 6.283); c.fill(); }
      for (let i = 0; i < 12; i++) {
        const x = R() * W, y = R() * H, col = pick(R, [['#b388ff', '#7c4dff'], ['#64ffda', '#1de9b6'], ['#ff80ab', '#f50057']]);
        for (let k = 0; k < 5; k++) { c.save(); c.translate(x + between(R, -25, 25), y + between(R, -20, 20)); c.rotate(between(R, -0.8, 0.8)); c.fillStyle = col[k % 2]; c.beginPath(); c.moveTo(0, -34); c.lineTo(10, -8); c.lineTo(8, 14); c.lineTo(-8, 14); c.lineTo(-10, -8); c.closePath(); c.fill(); c.restore(); }
      }
      for (let i = 0; i < 22; i++) { const x = R() * W, y = R() * H, r = between(R, 16, 30); [[1, '#5a4a3d'], [0.7, '#8d7966'], [0.4, '#b3a08b']].forEach(([k, col]) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r * k, 0, 6.283); c.fill(); }); }
      c.strokeStyle = '#4a3a22'; c.lineWidth = 8; c.beginPath(); c.moveTo(0, H * 0.3); c.lineTo(W, H * 0.42); c.stroke();
      c.lineWidth = 4; for (let x = 20; x < W; x += 50) { const y = H * 0.3 + x / W * H * 0.12; c.beginPath(); c.moveTo(x, y - 14); c.lineTo(x, y + 14); c.stroke(); }
    },
    waterfall(c, W, H, R) {
      c.fillStyle = '#6cb851'; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 40; i++) blob(c, R() * W, R() * H, between(R, 60, 140), R, pick(R, ['#5fa947', '#7cc761', '#68b34e']));
      speckle(c, W, H, R, 2600, ['#58a141', '#8fd174'], 2.5);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0);
      for (let x = W; x >= 0; x -= 20) c.lineTo(x, H * 0.22 + Math.sin(x / 70) * 20 + Math.sin(x / 23) * 8);
      c.closePath(); c.fillStyle = '#8b9290'; c.fill();
      for (let i = 0; i < 30; i++) blob(c, R() * W, between(R, 0, H * 0.2), between(R, 30, 70), R, pick(R, ['#7b8280', '#9aa19f', '#6d7472']), '#5d6462');
      const fx = W * 0.45, fw = 220;
      const fg = c.createLinearGradient(fx, 0, fx + fw, 0); fg.addColorStop(0, '#bfe9f5'); fg.addColorStop(.5, '#ffffff'); fg.addColorStop(1, '#bfe9f5');
      c.fillStyle = fg; c.fillRect(fx, 0, fw, H * 0.3);
      c.strokeStyle = 'rgba(70,160,200,.4)'; c.lineWidth = 4; for (let x = fx + 10; x < fx + fw; x += 22) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 4, H * 0.3); c.stroke(); }
      blob(c, fx + fw / 2, H * 0.36, 260, R, '#3fa0c8', '#2b80a6');
      c.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(fx + fw / 2 + between(R, -150, 150), H * 0.3 + between(R, -10, 50), between(R, 6, 16), 0, 6.283); c.fill(); }
      c.lineCap = 'round';
      const rv = t => [fx + fw / 2 + Math.sin(t * 4) * 260 + t * 300, H * 0.36 + t * H * 0.7];
      [[110, '#2b80a6'], [86, '#3fa0c8'], [24, 'rgba(255,255,255,.25)']].forEach(([w, col]) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let t = 0; t <= 1.001; t += 0.02) { const [x, y] = rv(t); t ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); });
      const [bx, by] = rv(0.55);
      planks(c, bx - 160, by - 28, 320, 56, false, R, '#a8743f');
      c.strokeStyle = '#6b4a2a'; c.lineWidth = 4; c.beginPath(); c.moveTo(bx - 160, by - 30); c.lineTo(bx + 160, by - 30); c.moveTo(bx - 160, by + 30); c.lineTo(bx + 160, by + 30); c.stroke();
      for (let i = 0; i < 40; i++) { const x = R() * W, y = between(R, H * 0.22, H); tree(c, x, y, between(R, 45, 80), R, ['#1b5e20', '#2e7d32', '#388e3c', '#43a047']); }
      for (let i = 0; i < 8; i++) palm(c, R() * W, between(R, H * 0.3, H), between(R, 70, 100), R);
      for (let i = 0; i < 160; i++) { c.fillStyle = pick(R, ['#ff6b8b', '#ffd166', '#ffffff', '#c86bfa']); c.beginPath(); c.arc(R() * W, between(R, H * 0.22, H), between(R, 3, 6), 0, 6.283); c.fill(); }
    },
    town(c, W, H, R) {
      c.fillStyle = '#cfc4b4'; c.fillRect(0, 0, W, H);
      for (let y = 0; y < H; y += 26) for (let x = (y / 26 % 2) * 18; x < W; x += 36) { c.fillStyle = pick(R, ['#c4b8a6', '#d8cebf', '#bdb19f']); c.beginPath(); c.ellipse(x, y, 16, 11, 0, 0, 6.283); c.fill(); }
      const harbor = H * 0.8;
      const hg = c.createLinearGradient(0, harbor, 0, H); hg.addColorStop(0, '#2aa3b8'); hg.addColorStop(1, '#0e6f86');
      c.fillStyle = hg; c.fillRect(0, harbor, W, H - harbor);
      c.fillStyle = '#8a7f72'; c.fillRect(0, harbor - 14, W, 18);
      waves(c, W, harbor + 30, H, R, 'rgba(255,255,255,.3)', 50);
      for (let i = 0; i < 5; i++) {
        const x = between(R, 120, W - 120), y = between(R, harbor + 70, H - 60), col = pick(R, ['#ff6b4a', '#f4f1ea', '#2f9ad6', '#ffc845']);
        c.save(); c.translate(x, y); c.rotate(between(R, -.3, .3));
        c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 110, 36, 0, 0, 6.283); c.fill();
        c.fillStyle = '#8a5a26'; c.beginPath(); c.ellipse(0, 0, 92, 24, 0, 0, 6.283); c.fill();
        c.restore();
      }
      const cols = 6, rows = 3, cw = W / cols, rh = harbor / rows;
      for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
        if (r === 1 && (k === 2 || k === 3)) continue;
        const x = k * cw + cw * 0.12, y = r * rh + rh * 0.14, w = cw * 0.76, h = rh * 0.62;
        c.fillStyle = 'rgba(40,30,20,.25)'; c.fillRect(x + 12, y + 14, w, h);
        const roof = pick(R, [['#c8553d', '#a8432f'], ['#d9734e', '#b85c3a'], ['#4f7cac', '#3d6489'], ['#7a9e7e', '#5f8263']]);
        c.fillStyle = roof[0]; c.fillRect(x, y, w, h / 2);
        c.fillStyle = roof[1]; c.fillRect(x, y + h / 2, w, h / 2);
        c.strokeStyle = 'rgba(0,0,0,.15)'; c.lineWidth = 2;
        for (let yy = y + 12; yy < y + h; yy += 14) { c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke(); }
        c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y + h / 2); c.lineTo(x + w, y + h / 2); c.stroke();
        if (R() < .6) { c.fillStyle = '#8a7f72'; c.fillRect(x + w * between(R, .15, .75), y + h * .15, 22, 22); }
      }
      const px = W / 2, py = rh * 1.5;
      c.fillStyle = '#e8dfd0'; c.beginPath(); c.arc(px, py, 120, 0, 6.283); c.fill();
      c.fillStyle = '#9a9184'; c.beginPath(); c.arc(px, py, 80, 0, 6.283); c.fill();
      c.fillStyle = '#4fc4cf'; c.beginPath(); c.arc(px, py, 64, 0, 6.283); c.fill();
      c.fillStyle = '#e8dfd0'; c.beginPath(); c.arc(px, py, 18, 0, 6.283); c.fill();
      for (let i = 0; i < 8; i++) { const x = between(R, 60, W - 200), y = between(R, 40, harbor - 80); const sw = 14; for (let s = 0; s < 9; s++) { c.fillStyle = s % 2 ? '#fff' : pick(R, ['#ff6b4a', '#0f8b8d', '#ffc845']); c.fillRect(x + s * sw, y, sw, 30); } }
      for (let i = 0; i < 24; i++) tree(c, R() * W, between(R, 0, harbor - 30), between(R, 22, 36), R, ['#2e7d32', '#43a047', '#66bb6a']);
    },
    festival(c, W, H, R) {
      c.fillStyle = '#4b4376'; c.fillRect(0, 0, W, H);
      speckle(c, W, H, R, 2600, ['#57508a', '#3f3866', '#625a96'], 2.5);
      const sea = H * 0.2;
      c.fillStyle = '#1b2556'; c.fillRect(0, 0, W, sea);
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, sea); for (let x = 0; x <= W; x += 20) c.lineTo(x, sea + Math.sin(x / 60) * 8); c.stroke();
      c.fillStyle = 'rgba(255,240,180,.35)'; for (let i = 0; i < 18; i++) c.fillRect(W * 0.7 - i * 3 + between(R, -30, 30), 20 + i * (sea - 30) / 18, 60 + i * 4, 5);
      waves(c, W, 10, sea - 20, R, 'rgba(160,180,255,.25)', 40);
      const glow = (x, y, r, col) => { const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); };
      const fx = W * 0.5, fy = H * 0.55;
      glow(fx, fy, 380, 'rgba(255,170,80,.55)');
      for (let i = 0; i < 12; i++) { c.fillStyle = '#6b6b7a'; c.beginPath(); c.arc(fx + Math.cos(i / 12 * 6.283) * 56, fy + Math.sin(i / 12 * 6.283) * 56, 14, 0, 6.283); c.fill(); }
      c.fillStyle = '#ff7b39'; c.beginPath(); c.arc(fx, fy, 38, 0, 6.283); c.fill(); c.fillStyle = '#ffd166'; c.beginPath(); c.arc(fx, fy, 20, 0, 6.283); c.fill();
      c.fillStyle = '#5a3d2b'; c.fillRect(W * 0.08, H * 0.3, 360, 220); c.fillStyle = '#7a5640'; c.fillRect(W * 0.08 + 12, H * 0.3 + 12, 336, 196);
      glow(W * 0.08 + 180, H * 0.3 + 110, 260, 'rgba(200,120,255,.35)');
      for (let i = 0; i < 6; i++) {
        const x = between(R, 100, W - 300), y = between(R, sea + 80, H - 160), w = 200;
        c.fillStyle = '#5b4a3a'; c.fillRect(x, y, w, 110);
        for (let s = 0; s < 10; s++) { c.fillStyle = s % 2 ? '#f0e6ff' : pick(R, ['#ff5d8f', '#4cc9f0', '#ffd166']); c.fillRect(x + s * 20, y - 16, 20, 36); }
        glow(x + w / 2, y + 50, 160, 'rgba(255,220,120,.3)');
      }
      for (let n = 0; n < 6; n++) {
        const y0 = between(R, sea + 40, H - 40), y1 = between(R, sea + 40, H - 40), sag = between(R, 60, 140);
        c.strokeStyle = 'rgba(20,15,40,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, y0); c.quadraticCurveTo(W / 2, (y0 + y1) / 2 + sag, W, y1); c.stroke();
        for (let t = 0.02; t < 1; t += 0.03) {
          const x = W * t, y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * ((y0 + y1) / 2 + sag) + t * t * y1, col = pick(R, ['255,209,102', '255,93,143', '76,201,240', '144,238,144']);
          glow(x, y + 6, 26, `rgba(${col},.6)`); c.fillStyle = `rgb(${col})`; c.beginPath(); c.arc(x, y + 6, 6, 0, 6.283); c.fill();
        }
      }
      for (let i = 0; i < 400; i++) { c.fillStyle = pick(R, ['#ff5d8f', '#ffd166', '#4cc9f0', '#90ee90', '#ffffff']); c.fillRect(R() * W, between(R, sea, H), 5, 3); }
    },
    volcano(c, W, H, R) {
      c.fillStyle = '#5a4f4f'; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 46; i++) blob(c, R() * W, R() * H, between(R, 60, 150), R, pick(R, ['#524848', '#665a59', '#4a4141']));
      speckle(c, W, H, R, 2800, ['#3f3737', '#7a6d6b', '#5f5453'], 2.5);
      c.fillStyle = '#5f9e46'; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 30) c.lineTo(x, H * 0.82 + Math.sin(x / 110) * 40); c.lineTo(W, H); c.fill();
      for (let i = 0; i < 22; i++) tree(c, R() * W, between(R, H * 0.86, H), between(R, 40, 70), R, ['#2e7d32', '#388e3c', '#43a047']);
      const vx = W * 0.55, vy = H * 0.3;
      [[420, '#6e5a4e'], [330, '#5b4a40'], [240, '#4b3c34'], [150, '#3b2e28']].forEach(([r, col]) => blob(c, vx, vy, r, R, col));
      const gl = c.createRadialGradient(vx, vy, 0, vx, vy, 200); gl.addColorStop(0, 'rgba(255,190,80,.9)'); gl.addColorStop(.5, 'rgba(255,90,40,.6)'); gl.addColorStop(1, 'rgba(255,60,20,0)');
      c.fillStyle = gl; c.beginPath(); c.arc(vx, vy, 200, 0, 6.283); c.fill();
      c.fillStyle = '#ff5a1f'; c.beginPath(); c.arc(vx, vy, 80, 0, 6.283); c.fill(); c.fillStyle = '#ffb347'; c.beginPath(); c.arc(vx, vy, 44, 0, 6.283); c.fill();
      c.lineCap = 'round';
      for (let n = 0; n < 4; n++) {
        const a = -0.6 + n * 0.9 + between(R, -.2, .2), pts = [];
        for (let t = 0; t <= 1.001; t += 0.05) pts.push([vx + Math.cos(a) * t * W * 0.55 + Math.sin(t * 8 + n) * 40, vy + Math.sin(a + 0.9) * t * H * 0.7 + t * 100]);
        [[70, 'rgba(255,90,30,.25)'], [34, '#e84a1a'], [14, '#ffb347']].forEach(([w, col]) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); });
      }
      for (let i = 0; i < 26; i++) blob(c, R() * W, R() * H, between(R, 24, 55), R, pick(R, ['#2e2828', '#3a3232']), '#221d1d');
      c.fillStyle = 'rgba(255,255,255,.18)';
      for (let i = 0; i < 30; i++) { c.beginPath(); c.arc(vx + between(R, -260, 260), vy + between(R, -260, 120), between(R, 30, 70), 0, 6.283); c.fill(); }
    },
    treehouse(c, W, H, R) {
      c.fillStyle = '#7a9a4f'; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 46; i++) blob(c, R() * W, R() * H, between(R, 60, 150), R, pick(R, ['#6f8f45', '#86a85a', '#8a7a4f']));
      speckle(c, W, H, R, 2600, ['#5f7d3a', '#9cbc6c', '#7d6a43'], 2.5);
      c.strokeStyle = '#b89463'; c.lineWidth = 40; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, H * 0.7); c.bezierCurveTo(W * 0.3, H * 0.5, W * 0.6, H * 0.95, W, H * 0.6); c.stroke();
      for (let i = 0; i < 40; i++) tree(c, R() * W, R() * H, between(R, 70, 120), R, ['#1b5e20', '#2e7d32', '#388e3c', '#43a047']);
      const huts = [];
      for (let i = 0; i < 9; i++) huts.push({ x: between(R, 200, W - 200), y: between(R, 180, H - 180), s: between(R, 120, 160), a: between(R, -.4, .4) });
      c.lineWidth = 4;
      for (let i = 0; i < huts.length - 1; i++) {
        const A = huts[i], B = huts[i + 1], len = Math.hypot(B.x - A.x, B.y - A.y), ang = Math.atan2(B.y - A.y, B.x - A.x);
        c.save(); c.translate(A.x, A.y); c.rotate(ang);
        c.fillStyle = '#c8a06a'; for (let d = 0; d < len; d += 18) c.fillRect(d, -12, 10, 24);
        c.strokeStyle = '#6b4a2a'; c.beginPath(); c.moveTo(0, -14); c.lineTo(len, -14); c.moveTo(0, 14); c.lineTo(len, 14); c.stroke();
        c.restore();
      }
      huts.forEach(h => {
        c.save(); c.translate(h.x, h.y); c.rotate(h.a);
        c.fillStyle = 'rgba(20,30,10,.3)'; c.fillRect(-h.s / 2 + 12, -h.s / 2 + 14, h.s, h.s);
        planks(c, -h.s / 2, -h.s / 2, h.s, h.s, true, R, '#a8743f');
        const r = h.s * 0.32, col = pick(R, [['#c8553d', '#a8432f'], ['#d9a441', '#b8862c'], ['#7a9e7e', '#5f8263']]);
        c.fillStyle = col[0]; c.beginPath(); c.moveTo(-r, -r); c.lineTo(r, -r); c.lineTo(0, 0); c.fill();
        c.fillStyle = col[1]; c.beginPath(); c.moveTo(r, -r); c.lineTo(r, r); c.lineTo(0, 0); c.fill();
        c.fillStyle = col[0]; c.beginPath(); c.moveTo(r, r); c.lineTo(-r, r); c.lineTo(0, 0); c.fill();
        c.fillStyle = col[1]; c.beginPath(); c.moveTo(-r, r); c.lineTo(-r, -r); c.lineTo(0, 0); c.fill();
        c.restore();
      });
      for (let i = 0; i < 140; i++) { c.fillStyle = pick(R, ['#ff6b8b', '#ffd166', '#ffffff']); c.beginPath(); c.arc(R() * W, R() * H, between(R, 3, 6), 0, 6.283); c.fill(); }
    },
    hamam(c, W, H, R, L) { // böcekli hamam: mermer zemin, göbek taşı, kurnalar, buhar; Atletli Abi ile Diva
      const xm = xmasOn();
      c.fillStyle = '#e8e0d0'; c.fillRect(0, 0, W, H);
      const S = 170; // mermer levhalar
      for (let y = 0; y < H; y += S) for (let x = 0; x < W; x += S) {
        c.fillStyle = pick(R, ['#efe8db', '#e6ddcc', '#f3eee4', '#e1d7c4']); c.fillRect(x + 2, y + 2, S - 4, S - 4);
        c.strokeStyle = 'rgba(150,135,110,.35)'; c.lineWidth = 2;
        for (let v = 0; v < 2; v++) { c.beginPath(); let px = x + R() * S, py = y; c.moveTo(px, py); for (let k = 0; k < 5; k++) { px += between(R, -30, 30); py += S / 5; c.lineTo(px, py); } c.stroke(); }
      }
      // çini kenarlık
      const B = 110;
      c.fillStyle = '#1f6f86'; c.fillRect(0, 0, W, B); c.fillRect(0, H - B, W, B); c.fillRect(0, 0, B, H); c.fillRect(W - B, 0, B, H);
      const tile = (x, y, s) => {
        c.fillStyle = '#f4f0e6'; c.fillRect(x + 3, y + 3, s - 6, s - 6);
        c.fillStyle = '#2a7fa0'; c.beginPath(); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, r = k % 2 ? s * 0.18 : s * 0.4; c.lineTo(x + s / 2 + Math.cos(a) * r, y + s / 2 + Math.sin(a) * r); } c.fill();
        c.fillStyle = '#d64a3a'; c.beginPath(); c.arc(x + s / 2, y + s / 2, s * 0.12, 0, 6.283); c.fill();
        c.fillStyle = '#3aa1b8'; [[0, 0], [s, 0], [0, s], [s, s]].forEach(([dx, dy]) => { c.beginPath(); c.arc(x + dx, y + dy, s * 0.16, 0, 6.283); c.fill(); });
      };
      const ts = 55;
      for (let x = 0; x < W; x += ts) { tile(x, 0, ts); tile(x, ts, ts); tile(x, H - ts, ts); tile(x, H - 2 * ts, ts); }
      for (let y = 2 * ts; y < H - 2 * ts; y += ts) { tile(0, y, ts); tile(ts, y, ts); tile(W - ts, y, ts); tile(W - 2 * ts, y, ts); }
      // kurnalar (üst ve alt duvar dibinde)
      const kurna = (x, y, flip) => {
        c.save(); c.translate(x, y); if (flip) c.scale(1, -1);
        c.fillStyle = 'rgba(60,50,40,.18)'; c.beginPath(); c.ellipse(6, 36, 78, 50, 0, 0, 6.283); c.fill();
        c.fillStyle = '#f7f3ea'; c.beginPath(); c.ellipse(0, 28, 76, 48, 0, 0, Math.PI); c.lineTo(-76, 0); c.lineTo(76, 0); c.fill();
        c.strokeStyle = '#cfc4ae'; c.lineWidth = 4; c.stroke();
        const g = c.createRadialGradient(-10, 26, 4, 0, 30, 60); g.addColorStop(0, '#bfe9f2'); g.addColorStop(1, '#5fb6c9');
        c.fillStyle = g; c.beginPath(); c.ellipse(0, 26, 58, 34, 0, 0, Math.PI); c.lineTo(-58, 8); c.lineTo(58, 8); c.fill();
        c.fillStyle = '#c99a3a'; c.fillRect(-28, -6, 14, 20); c.fillRect(14, -6, 14, 20); c.fillStyle = '#e8bd55'; c.fillRect(-6, -4, 12, 26);
        c.restore();
      };
      for (let x = 260; x < W - 200; x += 420) { kurna(x, B - 6, false); kurna(x + 210, H - B + 6, true); }
      // göbek taşı (sekizgen)
      const gx = W * 0.47, gy = H * 0.52, gr = 300;
      c.fillStyle = 'rgba(60,50,40,.2)'; c.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8; c.lineTo(gx + 14 + Math.cos(a) * gr, gy + 18 + Math.sin(a) * gr); } c.fill();
      [[gr, '#d9cfbc'], [gr - 26, '#f6f2ea'], [gr - 120, '#ece4d5']].forEach(([r, col]) => { c.fillStyle = col; c.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8; c.lineTo(gx + Math.cos(a) * r, gy + Math.sin(a) * r); } c.fill(); });
      c.strokeStyle = 'rgba(120,100,70,.3)'; c.lineWidth = 3;
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8; c.beginPath(); c.moveTo(gx + Math.cos(a) * (gr - 120), gy + Math.sin(a) * (gr - 120)); c.lineTo(gx + Math.cos(a) * (gr - 26), gy + Math.sin(a) * (gr - 26)); c.stroke(); }
      // peştamallar, bakır taslar, nalınlar
      for (let i = 0; i < 9; i++) towel(c, between(R, 200, W - 200), between(R, 200, H - 200), between(R, 120, 170), between(R, 60, 80), between(R, -.6, .6), pick(R, [['#c8323a', '#f2ece0', '#c8323a', '#f2ece0', '#c8323a'], ['#2a7fa0', '#f2ece0', '#2a7fa0', '#f2ece0'], ['#7a3f9a', '#f2ece0', '#7a3f9a']]));
      for (let i = 0; i < 16; i++) {
        const x = between(R, 180, W - 180), y = between(R, 180, H - 180), r = between(R, 22, 32);
        c.fillStyle = 'rgba(60,40,20,.2)'; c.beginPath(); c.arc(x + 4, y + 5, r, 0, 6.283); c.fill();
        const g = c.createRadialGradient(x - r * .3, y - r * .3, 2, x, y, r); g.addColorStop(0, '#ffe08a'); g.addColorStop(.6, '#d99a35'); g.addColorStop(1, '#9a5f18');
        c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill();
        c.strokeStyle = '#8a5414'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r * .62, 0, 6.283); c.stroke();
      }
      // su birikintileri
      for (let i = 0; i < 18; i++) { c.fillStyle = 'rgba(140,200,220,.35)'; blob(c, R() * W, R() * H, between(R, 20, 55), R, 'rgba(140,200,220,.3)'); }
      // kubbe ışıkları (fil gözü)
      for (let i = 0; i < 14; i++) {
        const x = R() * W, y = R() * H, r = between(R, 50, 90);
        const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,250,220,.55)'); g.addColorStop(1, 'rgba(255,250,220,0)');
        c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill();
      }
      // buhar
      for (let i = 0; i < 40; i++) { const x = R() * W, y = R() * H, r = between(R, 60, 140); const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); }
      // karakterler ve konuşma balonları (eşyalar bu alanlara konmaz: L.keepOut)
      c.save(); c.translate(gx - 20, gy + 140); c.scale(7.5, 7.5);
      Bocek.roach(c, { x: -9, y: -11, w: 18, h: 11, face: 1, vx: 0, talk: 1 }, 0.35, xm);
      c.restore();
      c.save(); c.translate(W * 0.83, H * 0.6); c.scale(6.2, 6.2);
      Bocek.diva(c, { x: -8, y: -42, w: 16, h: 42, face: -1, vx: 0, talk: 1, ground: true }, 1.1, xm);
      c.restore();
      speech(c, gx + 170, gy - 250, xm ? 'Yılbaşı galası abi, makarayız!' : 'Böceğiz abi, makarayız!', -1);
      speech(c, W * 0.83 - 40, H * 0.6 - 470, 'Duktur yok mu?!', 1);
    },
    wreck(c, W, H, R) { // batık gemi: deniz dibi, ışık huzmeleri, kırık gövde
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1478a0'); g.addColorStop(1, '#0a3552');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 26; i++) blob(c, R() * W, R() * H, between(R, 90, 200), R, pick(R, ['#d9c08a', '#cdb47c', '#e2cc98']));
      speckle(c, W, H, R, 2400, ['#b99d64', '#efe0b5', '#8fa9a0'], 2.5);
      c.strokeStyle = 'rgba(255,240,200,.35)'; c.lineWidth = 3;
      for (let i = 0; i < 160; i++) { const x = R() * W, y = R() * H, w = between(R, 40, 90); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 8, x + w, y); c.stroke(); }
      // gemi gövdesi
      c.save(); c.translate(W * 0.5, H * 0.5); c.rotate(-0.32);
      const hl = W * 0.36, hw = H * 0.2;
      c.fillStyle = 'rgba(0,20,30,.3)'; c.beginPath(); c.ellipse(30, 40, hl, hw, 0, 0, 6.283); c.fill();
      c.beginPath(); c.moveTo(-hl, 0); c.quadraticCurveTo(-hl * 0.6, -hw * 1.1, hl * 0.4, -hw); c.quadraticCurveTo(hl * 1.05, -hw * 0.5, hl, 0); c.quadraticCurveTo(hl * 1.05, hw * 0.5, hl * 0.4, hw); c.quadraticCurveTo(-hl * 0.6, hw * 1.1, -hl, 0); c.closePath();
      c.save(); c.clip(); planks(c, -hl, -hw * 1.2, hl * 2.1, hw * 2.4, true, R, '#7a5232'); c.restore();
      c.strokeStyle = '#4a2e18'; c.lineWidth = 14; c.stroke();
      c.fillStyle = '#1c2a33'; [[-hl * 0.2, -hw * 0.25, 110, 60], [hl * 0.45, hw * 0.3, 80, 50]].forEach(([x, y, rx, ry]) => { c.beginPath(); for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283, rr = 1 - (k % 2) * 0.35; c.lineTo(x + Math.cos(a) * rx * rr, y + Math.sin(a) * ry * rr); } c.fill(); });
      c.fillStyle = '#5a3a20'; c.fillRect(-hl * 0.9, -12, hl * 1.3, 24); // devrilmiş direk
      c.fillStyle = 'rgba(240,230,200,.75)'; c.beginPath(); c.moveTo(-hl * 0.6, 12); c.lineTo(-hl * 0.1, 12); c.lineTo(-hl * 0.3, hw * 0.95); c.closePath(); c.fill(); // yırtık yelken
      c.restore();
      // mercanlar ve kayalar
      for (let i = 0; i < 30; i++) blob(c, R() * W, R() * H, between(R, 25, 60), R, pick(R, ['#556b75', '#47606b', '#6a7f86']), '#33474f');
      for (let i = 0; i < 60; i++) { const x = R() * W, y = R() * H; for (let k = 0; k < 5; k++) blob(c, x + between(R, -20, 20), y + between(R, -20, 20), between(R, 10, 20), R, pick(R, ['#ff7f6e', '#ffb35c', '#e85a9a', '#b07ae0'])); }
      // yosunlar
      c.lineCap = 'round';
      for (let i = 0; i < 90; i++) { const x = R() * W, y = R() * H, h = between(R, 50, 120); c.strokeStyle = pick(R, ['#2f8a4c', '#3fa060', '#1f6e3c']); c.lineWidth = between(R, 5, 9); c.beginPath(); c.moveTo(x, y); for (let t = 1; t <= 6; t++) c.lineTo(x + Math.sin(t * 1.3 + i) * 12, y - h * t / 6); c.stroke(); }
      // ışık huzmeleri ve kabarcıklar
      for (let i = 0; i < 7; i++) { const x = between(R, 0, W); c.fillStyle = 'rgba(200,240,255,.08)'; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 140, 0); c.lineTo(x + 520, H); c.lineTo(x + 260, H); c.fill(); }
      c.strokeStyle = 'rgba(220,250,255,.55)'; c.lineWidth = 2;
      for (let i = 0; i < 220; i++) { c.beginPath(); c.arc(R() * W, R() * H, between(R, 3, 10), 0, 6.283); c.stroke(); }
    },
    teagarden(c, W, H, R) { // tepedeki çay bahçesi: deniz manzarası, masalar, şemsiyeler, ışık zinciri
      c.fillStyle = '#7fb85a'; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 40; i++) blob(c, R() * W, R() * H, between(R, 60, 150), R, pick(R, ['#76ad52', '#8cc264', '#6fa24b']));
      speckle(c, W, H, R, 2600, ['#5f9640', '#a3d17a', '#ffffff', '#ffd75a'], 2.5);
      // deniz manzarası (üstte)
      const sg = c.createLinearGradient(0, 0, 0, H * 0.16); sg.addColorStop(0, '#2b8fc4'); sg.addColorStop(1, '#5ec0e0');
      c.fillStyle = sg; c.fillRect(0, 0, W, H * 0.16);
      waves(c, W, 10, H * 0.14, R, 'rgba(255,255,255,.6)', 60);
      c.fillStyle = '#c9a36a'; c.beginPath(); c.moveTo(0, H * 0.16); for (let x = 0; x <= W; x += 40) c.lineTo(x, H * 0.16 + Math.sin(x / 90) * 10); c.lineTo(W, H * 0.19); c.lineTo(0, H * 0.19); c.fill();
      // taş yol
      c.lineCap = 'round'; c.strokeStyle = '#d9c9a6'; c.lineWidth = 110;
      c.beginPath(); c.moveTo(W * 0.1, H); c.bezierCurveTo(W * 0.3, H * 0.55, W * 0.7, H * 0.85, W * 0.85, H * 0.2); c.stroke();
      for (let i = 0; i < 260; i++) { const t = R(), x = (1 - t) ** 3 * W * 0.1 + 3 * (1 - t) ** 2 * t * W * 0.3 + 3 * (1 - t) * t * t * W * 0.7 + t ** 3 * W * 0.85, y = (1 - t) ** 3 * H + 3 * (1 - t) ** 2 * t * H * 0.55 + 3 * (1 - t) * t * t * H * 0.85 + t ** 3 * H * 0.2; blob(c, x + between(R, -45, 45), y + between(R, -45, 45), between(R, 10, 18), R, pick(R, ['#c4b08a', '#e5d7b8', '#b9a47c'])); }
      // ağaçlar ve çiçek tarhları
      for (let i = 0; i < 18; i++) tree(c, R() * W, between(R, H * 0.22, H), between(R, 55, 90), R, ['#2e7d32', '#3c8f3c', '#4caf50']);
      for (let i = 0; i < 14; i++) { const x = R() * W, y = between(R, H * 0.22, H); for (let k = 0; k < 14; k++) { c.fillStyle = pick(R, ['#ff5c7a', '#ffd23f', '#ffffff', '#c86bfa']); c.beginPath(); c.arc(x + between(R, -40, 40), y + between(R, -25, 25), between(R, 5, 9), 0, 6.283); c.fill(); } }
      // masalar
      const tables = [];
      for (let i = 0; i < 26; i++) tables.push({ x: between(R, 120, W - 120), y: between(R, H * 0.25, H - 100), r: between(R, 52, 66) });
      tables.forEach(t => {
        for (let k = 0; k < 4; k++) { const a = k * 1.571 + 0.4; c.fillStyle = '#9a6a3a'; c.beginPath(); c.arc(t.x + Math.cos(a) * t.r * 1.35, t.y + Math.sin(a) * t.r * 1.35, t.r * 0.3, 0, 6.283); c.fill(); c.strokeStyle = '#6b4520'; c.lineWidth = 3; c.stroke(); }
        c.fillStyle = 'rgba(40,60,20,.22)'; c.beginPath(); c.arc(t.x + 6, t.y + 8, t.r, 0, 6.283); c.fill();
        c.save(); c.beginPath(); c.arc(t.x, t.y, t.r, 0, 6.283); c.clip();
        const col = pick(R, ['#d63a3a', '#2a7fa0', '#2e9e5b']);
        for (let yy = -t.r; yy < t.r; yy += 16) for (let xx = -t.r; xx < t.r; xx += 16) { c.fillStyle = ((xx + yy) / 16 & 1) ? col : '#fbf6ec'; c.fillRect(t.x + xx, t.y + yy, 16, 16); }
        c.restore();
      });
      for (let i = 0; i < 8; i++) { const t = tables[i * 3]; umbrella(c, t.x + 10, t.y - 10, t.r * 1.6, pick(R, [['#e8453c', '#fff'], ['#ffb400', '#fff'], ['#2a9d8f', '#fff']]), R); }
      // ışık zincirleri
      for (let n = 0; n < 5; n++) {
        const x0 = between(R, 0, W * 0.5), x1 = x0 + between(R, W * 0.3, W * 0.5), y0 = between(R, H * 0.25, H * 0.9), sag = between(R, 50, 110);
        c.strokeStyle = '#3a3a3a'; c.lineWidth = 2; c.beginPath();
        for (let t = 0; t <= 1.001; t += 0.05) { const x = x0 + (x1 - x0) * t, y = y0 + Math.sin(t * Math.PI) * sag; t ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
        for (let t = 0.05; t < 1; t += 0.07) { const x = x0 + (x1 - x0) * t, y = y0 + Math.sin(t * Math.PI) * sag; c.fillStyle = pick(R, ['#ffd23f', '#ff6b6b', '#6bd3ff', '#9cff7a']); c.beginPath(); c.arc(x, y + 6, 7, 0, 6.283); c.fill(); }
      }
    },
    fort(c, W, H, R) { // korsan kalesi avlusu: arnavut kaldırımı, surlar, kuleler, toplar
      c.fillStyle = '#a89a80'; c.fillRect(0, 0, W, H);
      for (let y = 0; y < H; y += 34) for (let x = (y / 34 % 2) * 20; x < W; x += 40) { c.fillStyle = pick(R, ['#bcae93', '#b2a387', '#c6b99f', '#a99a7d']); c.beginPath(); c.ellipse(x + between(R, -3, 3), y + between(R, -3, 3), 18, 14, between(R, -.3, .3), 0, 6.283); c.fill(); }
      for (let i = 0; i < 20; i++) blob(c, R() * W, R() * H, between(R, 50, 110), R, 'rgba(110,140,60,.25)'); // yosun
      // surlar
      const B = 130;
      const wall = (x, y, w, h) => { c.fillStyle = '#7d7466'; c.fillRect(x, y, w, h); for (let yy = y; yy < y + h; yy += 30) for (let xx = x + ((yy - y) / 30 % 2) * 30; xx < x + w; xx += 60) { c.fillStyle = pick(R, ['#8c8373', '#958c7b', '#80776a']); c.fillRect(xx + 2, yy + 2, Math.min(56, x + w - xx - 2), 26); } };
      wall(0, 0, W, B); wall(0, H - B, W, B); wall(0, 0, B, H); wall(W - B, 0, B, H);
      c.fillStyle = '#5f5749';
      for (let x = 0; x < W; x += 70) { c.fillRect(x, B - 26, 40, 26); c.fillRect(x, H - B, 40, 26); }
      for (let y = 0; y < H; y += 70) { c.fillRect(B - 26, y, 26, 40); c.fillRect(W - B, y, 26, 40); }
      [[B, B], [W - B, B], [B, H - B], [W - B, H - B]].forEach(([x, y]) => {
        c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.arc(x + 10, y + 12, 150, 0, 6.283); c.fill();
        c.fillStyle = '#857c6d'; c.beginPath(); c.arc(x, y, 150, 0, 6.283); c.fill();
        c.fillStyle = '#6d6557'; c.beginPath(); c.arc(x, y, 110, 0, 6.283); c.fill();
        c.fillStyle = '#a0603a'; c.beginPath(); c.moveTo(x, y - 100); c.lineTo(x + 87, y + 50); c.lineTo(x - 87, y + 50); c.fill();
        c.strokeStyle = '#5a3a22'; c.lineWidth = 6; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 170); c.stroke();
        c.fillStyle = '#222'; c.beginPath(); c.moveTo(x, y - 170); c.lineTo(x + 70, y - 150); c.lineTo(x, y - 130); c.fill();
      });
      // kuyu
      const wx = W * 0.5, wy = H * 0.5;
      c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.arc(wx + 8, wy + 10, 110, 0, 6.283); c.fill();
      c.fillStyle = '#8f8676'; c.beginPath(); c.arc(wx, wy, 110, 0, 6.283); c.fill();
      c.fillStyle = '#1f3d4f'; c.beginPath(); c.arc(wx, wy, 72, 0, 6.283); c.fill();
      c.fillStyle = '#6b4520'; c.fillRect(wx - 120, wy - 10, 240, 20);
      // toplar, gülle yığınları, fıçılar, sandıklar, saman
      for (let i = 0; i < 10; i++) {
        const x = between(R, 220, W - 220), y = between(R, 220, H - 220), a = R() * 6.283;
        c.save(); c.translate(x, y); c.rotate(a);
        c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-60, -18, 140, 44);
        c.fillStyle = '#7a4b22'; c.fillRect(-55, -30, 70, 60);
        c.fillStyle = '#3a3a3a'; c.beginPath(); c.arc(-45, -30, 14, 0, 6.283); c.arc(-45, 30, 14, 0, 6.283); c.fill();
        const gg = c.createLinearGradient(0, -20, 0, 20); gg.addColorStop(0, '#555'); gg.addColorStop(.4, '#888'); gg.addColorStop(1, '#2a2a2a');
        c.fillStyle = gg; c.fillRect(-40, -16, 130, 32); c.fillStyle = '#222'; c.beginPath(); c.arc(90, 0, 16, 0, 6.283); c.fill();
        c.restore();
        for (let k = 0; k < 6; k++) { c.fillStyle = '#2f2f2f'; c.beginPath(); c.arc(x + 90 + (k % 3) * 20 + (k > 2 ? 10 : 0), y + 70 - (k > 2 ? 16 : 0), 11, 0, 6.283); c.fill(); }
      }
      for (let i = 0; i < 26; i++) barrel(c, between(R, 180, W - 180), between(R, 180, H - 180), between(R, 26, 38));
      for (let i = 0; i < 20; i++) crate(c, between(R, 180, W - 180), between(R, 180, H - 180), between(R, 50, 80), between(R, -.5, .5));
      for (let i = 0; i < 12; i++) { const x = R() * W, y = R() * H; c.strokeStyle = '#e2c46a'; c.lineWidth = 2; for (let k = 0; k < 40; k++) { const a = R() * 6.283, l = between(R, 10, 40); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); } }
      // meşaleler
      for (let i = 0; i < 12; i++) { const x = between(R, 150, W - 150), y = pick(R, [B + 20, H - B - 20]); const g = c.createRadialGradient(x, y, 0, x, y, 70); g.addColorStop(0, 'rgba(255,190,80,.7)'); g.addColorStop(1, 'rgba(255,150,40,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 70, 0, 6.283); c.fill(); c.fillStyle = '#ff9a2a'; c.beginPath(); c.arc(x, y, 10, 0, 6.283); c.fill(); }
    },
    bamboo(c, W, H, R) { // bambu ormanı: dere, basamak taşları, köprü, fenerler
      c.fillStyle = '#4f7f3a'; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 50; i++) blob(c, R() * W, R() * H, between(R, 60, 160), R, pick(R, ['#467536', '#5a8c42', '#3f6a30']));
      speckle(c, W, H, R, 3000, ['#3b6229', '#6fa04f', '#8fbf5f'], 2.5);
      // dere
      const pts = []; for (let t = 0; t <= 1.001; t += 0.02) pts.push([W * t, H * 0.5 + Math.sin(t * 7) * H * 0.18 + Math.sin(t * 17) * 30]);
      c.lineCap = 'round'; c.lineJoin = 'round';
      [[200, '#8a7a5a'], [170, '#3f8fb0'], [120, '#5fb2d0'], [40, 'rgba(255,255,255,.25)']].forEach(([w, col]) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); });
      for (let i = 0; i < 12; i++) { const [x, y] = pts[4 + i * 4]; blob(c, x, y + between(R, -50, 50), 26, R, '#9a9a92', '#6f6f68'); }
      // köprü
      const [bx, by] = pts[30];
      c.save(); c.translate(bx, by); c.rotate(1.35); planks(c, -150, -45, 300, 90, false, R, '#b5703a'); c.fillStyle = '#c0392b'; c.fillRect(-160, -55, 320, 12); c.fillRect(-160, 43, 320, 12); c.restore();
      // kayalar ve eğrelti otları
      for (let i = 0; i < 30; i++) blob(c, R() * W, R() * H, between(R, 25, 55), R, pick(R, ['#8d8d85', '#7a7a72']), '#5c5c55');
      for (let i = 0; i < 70; i++) { const x = R() * W, y = R() * H; c.strokeStyle = pick(R, ['#2f6b2a', '#3d8a34']); c.lineWidth = 4; for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.35; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * 30, y + Math.sin(a) * 30 - 10, x + Math.cos(a) * 55, y + Math.sin(a) * 55); c.stroke(); } }
      // bambu kümeleri
      for (let n = 0; n < 34; n++) {
        const cx = R() * W, cy = R() * H;
        for (let k = 0; k < 7; k++) {
          const x = cx + between(R, -60, 60), y = cy + between(R, -40, 40), h = between(R, 120, 220), w = between(R, 12, 18);
          c.fillStyle = 'rgba(20,40,10,.25)'; c.fillRect(x + 6, y - h + 8, w, h);
          const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#9bd36a'); g.addColorStop(.5, '#6fae45'); g.addColorStop(1, '#3f7a2a');
          c.fillStyle = g; c.fillRect(x, y - h, w, h);
          c.fillStyle = '#3a6a24'; for (let yy = y - h + 30; yy < y; yy += between(R, 34, 46)) c.fillRect(x - 2, yy, w + 4, 4);
          c.fillStyle = '#5fa040';
          for (let l = 0; l < 3; l++) { const ly = y - h + between(R, 0, h * 0.6), sd = R() < .5 ? -1 : 1; c.beginPath(); c.moveTo(x + w / 2, ly); c.quadraticCurveTo(x + w / 2 + sd * 30, ly - 14, x + w / 2 + sd * 60, ly + 4); c.quadraticCurveTo(x + w / 2 + sd * 30, ly + 4, x + w / 2, ly); c.fill(); }
        }
      }
      // fenerler
      for (let i = 0; i < 14; i++) { const x = R() * W, y = R() * H; const g = c.createRadialGradient(x, y, 0, x, y, 60); g.addColorStop(0, 'rgba(255,200,120,.6)'); g.addColorStop(1, 'rgba(255,160,80,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 60, 0, 6.283); c.fill(); c.fillStyle = '#d6453d'; c.beginPath(); c.ellipse(x, y, 14, 18, 0, 0, 6.283); c.fill(); c.fillStyle = '#3a2a1a'; c.fillRect(x - 8, y - 22, 16, 5); c.fillRect(x - 8, y + 17, 16, 5); }
    },
    // ---------------- gündem bölümleri
    kulis(c, W, H, R, L) { // kız grubu kulisi: ahşap zemin, ampullü aynalar, kostüm askıları, kanepe, kablolar
      planks(c, 0, 0, W, H, false, R, '#6b4a33');
      for (let i = 0; i < 6; i++) blob(c, R() * W, between(R, 300, H), between(R, 120, 220), R, 'rgba(0,0,0,.08)');
      // üst duvar: ampullü makyaj aynaları
      c.fillStyle = '#3a2a4a'; c.fillRect(0, 0, W, 250);
      c.fillStyle = '#2a1e36'; c.fillRect(0, 230, W, 30);
      for (let x = 70; x < W - 200; x += 330) {
        c.fillStyle = '#f2e6d0'; c.fillRect(x, 26, 230, 180);
        const g = c.createLinearGradient(x, 40, x + 200, 190); g.addColorStop(0, '#cfe6f2'); g.addColorStop(1, '#8fb3c9');
        c.fillStyle = g; c.fillRect(x + 22, 46, 186, 140);
        c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.moveTo(x + 40, 46); c.lineTo(x + 90, 46); c.lineTo(x + 40, 120); c.fill();
        for (let k = 0; k < 7; k++) [[x + 12 + k * 34, 18], [x + 12 + k * 34, 214]].forEach(([bx, by]) => { const bg = c.createRadialGradient(bx, by, 0, bx, by, 20); bg.addColorStop(0, 'rgba(255,240,180,1)'); bg.addColorStop(.4, 'rgba(255,230,150,.6)'); bg.addColorStop(1, 'rgba(255,230,150,0)'); c.fillStyle = bg; c.beginPath(); c.arc(bx, by, 20, 0, 6.283); c.fill(); });
      }
      // kapıdaki yıldız
      c.fillStyle = '#7a3a8a'; c.fillRect(W - 190, 20, 150, 230);
      c.fillStyle = '#ffd23f'; c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 22 : 52; c.lineTo(W - 115 + Math.cos(a) * r, 110 + Math.sin(a) * r); } c.fill();
      c.fillStyle = '#fff'; c.font = '900 26px "Nunito", sans-serif'; c.textAlign = 'center'; c.fillText('PIRILTI', W - 115, 210);
      // halı
      c.save(); c.translate(W * 0.53, H * 0.66); c.rotate(-0.05);
      c.fillStyle = '#b8325a'; c.beginPath(); c.ellipse(0, 0, 620, 300, 0, 0, 6.283); c.fill();
      c.strokeStyle = '#ffd23f'; c.lineWidth = 10; c.beginPath(); c.ellipse(0, 0, 570, 260, 0, 0, 6.283); c.stroke();
      c.fillStyle = '#d4497a'; c.beginPath(); c.ellipse(0, 0, 480, 200, 0, 0, 6.283); c.fill();
      c.restore();
      // kostüm askıları
      const rack = (x, y) => {
        c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x - 10, y + 160, 300, 18);
        c.strokeStyle = '#c0c0c8'; c.lineWidth = 8; c.beginPath(); c.moveTo(x, y + 170); c.lineTo(x, y); c.lineTo(x + 280, y); c.lineTo(x + 280, y + 170); c.stroke();
        for (let k = 0; k < 8; k++) {
          const cx = x + 22 + k * 34, col = pick(R, ['#ff4fb0', '#7a5cff', '#2ec4b6', '#ffd23f', '#ff7a3d', '#ffffff', '#111']);
          c.fillStyle = col; c.beginPath(); c.moveTo(cx - 14, y + 12); c.lineTo(cx + 14, y + 12); c.lineTo(cx + 20, y + between(R, 110, 150)); c.lineTo(cx - 20, y + 140); c.closePath(); c.fill();
          c.fillStyle = 'rgba(255,255,255,.7)'; for (let q = 0; q < 6; q++) { c.beginPath(); c.arc(cx + between(R, -12, 12), y + between(R, 25, 125), 2.5, 0, 6.283); c.fill(); }
        }
      };
      rack(120, 330); rack(1700, 340); rack(130, 1050); rack(1780, 1060);
      // kanepe
      c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(560, 345, 560, 170);
      c.fillStyle = '#7a5cff'; c.beginPath(); c.roundRect ? c.roundRect(540, 320, 560, 170, 40) : c.rect(540, 320, 560, 170); c.fill();
      c.fillStyle = '#9b84ff'; [560, 740, 920].forEach(x => { c.beginPath(); c.roundRect ? c.roundRect(x, 360, 165, 110, 26) : c.rect(x, 360, 165, 110); c.fill(); });
      // sahne sandıkları
      for (let i = 0; i < 9; i++) {
        const x = between(R, 120, W - 260), y = between(R, 300, H - 160), w = between(R, 120, 190), h = between(R, 80, 120);
        c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x + 8, y + 10, w, h);
        c.fillStyle = '#2a2a30'; c.fillRect(x, y, w, h);
        c.fillStyle = '#b8b8c4'; [[x, y], [x + w - 18, y], [x, y + h - 18], [x + w - 18, y + h - 18]].forEach(([a, b]) => c.fillRect(a, b, 18, 18));
        c.fillStyle = '#fff'; c.font = '800 18px "Nunito", sans-serif'; c.textAlign = 'center'; c.fillText(pick(R, ['SES', 'IŞIK', 'KOSTÜM', 'PIRILTI', 'KIRILIR!']), x + w / 2, y + h / 2 + 6);
      }
      // kablolar
      c.lineCap = 'round';
      for (let i = 0; i < 14; i++) { c.strokeStyle = pick(R, ['#111', '#222', '#c62828', '#1565c0']); c.lineWidth = between(R, 5, 9); c.beginPath(); let x = R() * W, y = between(R, 280, H); c.moveTo(x, y); for (let k = 0; k < 4; k++) { const nx = x + between(R, -400, 400), ny = y + between(R, -250, 250); c.quadraticCurveTo((x + nx) / 2 + between(R, -150, 150), (y + ny) / 2 + between(R, -150, 150), nx, ny); x = nx; y = ny; } c.stroke(); }
      // pizza kutuları ve setlist kâğıtları
      for (let i = 0; i < 6; i++) { const x = between(R, 150, W - 150), y = between(R, 300, H - 100); c.save(); c.translate(x, y); c.rotate(between(R, -.5, .5)); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(-56, -50, 120, 112); c.fillStyle = '#e8d2a8'; c.fillRect(-60, -56, 120, 112); c.strokeStyle = '#b89a6a'; c.lineWidth = 3; c.strokeRect(-50, -46, 100, 92); c.restore(); }
      for (let i = 0; i < 10; i++) { const x = between(R, 120, W - 120), y = between(R, 300, H - 80); c.save(); c.translate(x, y); c.rotate(between(R, -.6, .6)); c.fillStyle = '#fbfbf6'; c.fillRect(-35, -45, 70, 90); c.fillStyle = '#9aa0b8'; for (let k = 0; k < 6; k++) c.fillRect(-26, -34 + k * 12, between(R, 30, 52), 4); c.restore(); }
      // yıldız tozu
      for (let i = 0; i < 260; i++) { c.fillStyle = pick(R, ['#ffd23f', '#ff9fd0', '#ffffff', '#b9a6ff']); c.beginPath(); c.arc(R() * W, between(R, 260, H), between(R, 2, 5), 0, 6.283); c.fill(); }
      drawActors(c, L);
    },
    crushroom(c, W, H, R, L) { // genç kız odası: pastel halı, yatak, masa, posterler, peri ışıkları, devasa telefon
      c.fillStyle = '#f6e9f2'; c.fillRect(0, 0, W, H);
      planks(c, 0, 230, W, H - 230, false, R, '#e7cfae');
      // duvar ve posterler
      c.fillStyle = '#d9c4f2'; c.fillRect(0, 0, W, 240);
      for (let x = 0; x < W; x += 60) { c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x, 0, 24, 240); }
      const poster = (x, y, w, h, bg, txt) => {
        c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(x + 6, y + 8, w, h);
        c.fillStyle = bg; c.fillRect(x, y, w, h);
        for (let k = 0; k < 5; k++) { c.fillStyle = pick(R, ['#3a2216', '#f0c35a', '#a3322a', '#1a1a1a', '#6b3e26']); c.beginPath(); c.arc(x + w * (0.14 + k * 0.18), y + h * 0.45, w * 0.07, 0, 6.283); c.fill(); c.fillStyle = '#f3c7a3'; c.beginPath(); c.arc(x + w * (0.14 + k * 0.18), y + h * 0.48, w * 0.05, 0, 6.283); c.fill(); }
        c.fillStyle = '#fff'; c.font = `900 ${Math.round(h * 0.16)}px "Nunito", sans-serif`; c.textAlign = 'center'; c.fillText(txt, x + w / 2, y + h * 0.85);
      };
      poster(80, 30, 300, 190, '#ff4fb0', 'PIRILTI'); poster(1700, 24, 260, 200, '#7a5cff', 'PIRILTI ♥'); poster(1010, 40, 200, 170, '#2ec4b6', 'TUR 2026');
      // peri ışıkları
      c.strokeStyle = '#6a5a4a'; c.lineWidth = 2; c.beginPath(); for (let x = 0; x <= W; x += 20) { const y = 245 + Math.abs(Math.sin(x / 260 * Math.PI)) * 50; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
      for (let x = 30; x < W; x += 70) { const y = 245 + Math.abs(Math.sin(x / 260 * Math.PI)) * 50, g = c.createRadialGradient(x, y + 8, 0, x, y + 8, 24); g.addColorStop(0, 'rgba(255,230,140,1)'); g.addColorStop(1, 'rgba(255,230,140,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y + 8, 24, 0, 6.283); c.fill(); }
      // tüylü halı
      c.fillStyle = '#ffd1e3'; c.beginPath(); c.ellipse(W * 0.58, H * 0.7, 560, 300, 0, 0, 6.283); c.fill();
      for (let i = 0; i < 900; i++) { const a = R() * 6.283, r = Math.sqrt(R()); c.fillStyle = pick(R, ['#ffc0d8', '#ffe0ec', '#ffb3cf']); c.beginPath(); c.arc(W * 0.58 + Math.cos(a) * 540 * r, H * 0.7 + Math.sin(a) * 285 * r, between(R, 3, 7), 0, 6.283); c.fill(); }
      // yatak
      c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(110, 360, 560, 700);
      c.fillStyle = '#c99a6a'; c.fillRect(90, 330, 560, 700);
      c.fillStyle = '#ff9fc6'; c.fillRect(110, 470, 520, 540);
      for (let y = 490; y < 1000; y += 60) for (let x = 130; x < 620; x += 60) { c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(x + 15, y + 15, 9, 0, 6.283); c.fill(); }
      c.fillStyle = '#fff'; [[130, 350], [380, 350]].forEach(([x, y]) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, 230, 100, 30) : c.rect(x, y, 230, 100); c.fill(); });
      // yatağın üstünde dev telefon: görüldü ekranı
      c.save(); c.translate(380, 760); c.rotate(-0.12);
      c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-120, -190, 250, 400);
      c.fillStyle = '#1b1b22'; c.beginPath(); c.roundRect ? c.roundRect(-130, -200, 250, 400, 34) : c.rect(-130, -200, 250, 400); c.fill();
      c.fillStyle = '#eef3ff'; c.beginPath(); c.roundRect ? c.roundRect(-116, -180, 222, 360, 22) : c.rect(-116, -180, 222, 360); c.fill();
      c.fillStyle = '#c7d6f5'; c.fillRect(-116, -180, 222, 46);
      c.fillStyle = '#334'; c.font = '800 20px "Nunito", sans-serif'; c.textAlign = 'left'; c.fillText('crush 💫', -90, -150);
      const bub = (y, txt, me) => { c.font = '700 18px "Nunito", sans-serif'; const w = c.measureText(txt).width + 24; const x = me ? 96 - w : -104; c.fillStyle = me ? '#ff7ab8' : '#fff'; c.beginPath(); c.roundRect ? c.roundRect(x, y, w, 34, 14) : c.rect(x, y, w, 34); c.fill(); c.fillStyle = me ? '#fff' : '#223'; c.fillText(txt, x + 12, y + 23); };
      bub(-118, 'selam :)', true); bub(-74, 'story güzelmiş', true); bub(-30, 'hahaha', false); bub(14, 'ödev neydi?', true);
      c.fillStyle = '#8890a8'; c.font = '700 15px "Nunito", sans-serif'; c.fillText('Görüldü ✓✓', 10, 70); c.fillStyle = '#a0a0b8'; c.fillText('yazıyor...', -104, 140);
      c.restore();
      // çalışma masası
      c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(1650, 340, 460, 240);
      c.fillStyle = '#fff4e6'; c.fillRect(1630, 320, 460, 240);
      c.fillStyle = '#c0c4d0'; c.fillRect(1700, 350, 200, 130); c.fillStyle = '#6aa8ff'; c.fillRect(1710, 360, 180, 110);
      c.fillStyle = '#ff9fd0'; c.beginPath(); c.arc(1990, 430, 46, 0, 6.283); c.fill();
      // puf ve kıyafet yığınları
      [[1950, 1200, '#ffd23f'], [250, 1250, '#8fc9ff']].forEach(([x, y, col]) => { c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.arc(x + 10, y + 12, 130, 0, 6.283); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(x, y, 130, 0, 6.283); c.fill(); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.arc(x - 40, y - 40, 50, 0, 6.283); c.fill(); });
      for (let i = 0; i < 8; i++) towel(c, between(R, 200, W - 200), between(R, 400, H - 150), between(R, 110, 160), between(R, 60, 90), between(R, -.8, .8), pick(R, [['#8fc9ff', '#fff'], ['#ff9fc6', '#ffe0ec'], ['#b48cff', '#e9ddff'], ['#ffd23f', '#fff6c2']]));
      // saksılar
      for (let i = 0; i < 5; i++) { const x = between(R, 150, W - 150), y = between(R, 380, H - 120); c.fillStyle = '#c96a3a'; c.beginPath(); c.arc(x, y, 34, 0, 6.283); c.fill(); for (let k = 0; k < 7; k++) blob(c, x + between(R, -40, 40), y + between(R, -40, 40), between(R, 18, 26), R, pick(R, ['#3c9a50', '#4cb060', '#2e7d40'])); }
      // kalpler ve yıldız çıkartmaları
      for (let i = 0; i < 160; i++) { const x = R() * W, y = between(R, 300, H), s = between(R, 6, 12); c.fillStyle = pick(R, ['#ff7ab8', '#ffb3d1', '#ffffff', '#c7a6ff']); c.beginPath(); c.moveTo(x, y + s * .9); c.bezierCurveTo(x - s * 1.4, y - s * .2, x - s * .5, y - s * 1.2, x, y - s * .4); c.bezierCurveTo(x + s * .5, y - s * 1.2, x + s * 1.4, y - s * .2, x, y + s * .9); c.fill(); }
      drawActors(c, L);
    },
    queue(c, W, H, R, L) { // gece konser salonu önü: bilet ekranı, çadırlar, uyku tulumları, bariyerler, çay ocağı
      c.fillStyle = '#3c4458'; c.fillRect(0, 0, W, H);
      speckle(c, W, H, R, 3000, ['#353c4e', '#47506a', '#2f3546'], 4);
      // kaldırım
      c.fillStyle = '#6a7088'; c.fillRect(0, 300, W, 460);
      for (let y = 300; y < 760; y += 70) for (let x = (y / 70 % 2) * 50; x < W; x += 100) { c.strokeStyle = 'rgba(30,34,48,.4)'; c.lineWidth = 3; c.strokeRect(x, y, 100, 70); }
      // salon cephesi ve dev ekran
      c.fillStyle = '#20243a'; c.fillRect(0, 0, W, 300);
      c.fillStyle = '#111'; c.fillRect(W * 0.28, 24, W * 0.44, 250);
      const sg = c.createLinearGradient(W * 0.28, 30, W * 0.72, 270); sg.addColorStop(0, '#ff4fb0'); sg.addColorStop(1, '#7a5cff');
      c.fillStyle = sg; c.fillRect(W * 0.28 + 14, 38, W * 0.44 - 28, 222);
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '900 58px "Nunito", sans-serif'; c.fillText('PIRILTI KONSERİ', W / 2, 110);
      c.font = '800 36px "Nunito", sans-serif'; c.fillText('Sıranız: 48.213 · Lütfen sayfayı yenilemeyin!', W / 2, 170);
      c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(W * 0.34, 205, W * 0.32, 26); c.fillStyle = '#ffd23f'; c.fillRect(W * 0.34, 205, W * 0.32 * 0.07, 26);
      for (let x = 40; x < W; x += 260) if (x < W * 0.27 || x > W * 0.73) { c.fillStyle = '#ffd88a'; c.fillRect(x, 70, 140, 170); c.fillStyle = '#2a2f48'; c.fillRect(x + 66, 70, 8, 170); }
      // sokak lambaları
      for (let x = 200; x < W; x += 600) { const g = c.createRadialGradient(x, 780, 0, x, 780, 260); g.addColorStop(0, 'rgba(255,220,140,.4)'); g.addColorStop(1, 'rgba(255,220,140,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, 780, 260, 0, 6.283); c.fill(); c.fillStyle = '#222'; c.beginPath(); c.arc(x, 780, 16, 0, 6.283); c.fill(); }
      // bariyerler
      c.strokeStyle = '#c8ccd8'; c.lineWidth = 7;
      for (let x = 60; x < W - 60; x += 180) { c.beginPath(); c.moveTo(x, 330); c.lineTo(x + 160, 330); c.moveTo(x, 360); c.lineTo(x + 160, 360); for (let k = 0; k <= 160; k += 32) { c.moveTo(x + k, 320); c.lineTo(x + k, 370); } c.stroke(); }
      // çadırlar (kuşbakışı üçgen/dörtgen)
      const tent = (x, y, s, col) => {
        c.save(); c.translate(x, y); c.rotate(between(R, -.4, .4));
        c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-s + 10, -s * .7 + 12, s * 2, s * 1.4);
        c.fillStyle = col; c.beginPath(); c.moveTo(-s, -s * .7); c.lineTo(s, -s * .7); c.lineTo(s, s * .7); c.lineTo(-s, s * .7); c.closePath(); c.fill();
        c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.moveTo(-s, -s * .7); c.lineTo(s, -s * .7); c.lineTo(0, 0); c.fill(); c.beginPath(); c.moveTo(-s, s * .7); c.lineTo(s, s * .7); c.lineTo(0, 0); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-s, 0); c.lineTo(s, 0); c.stroke();
        c.restore();
      };
      for (let i = 0; i < 22; i++) tent(between(R, 120, W - 120), between(R, 420, H - 120), between(R, 80, 120), pick(R, ['#ff4fb0', '#2ec4b6', '#ffd23f', '#7a5cff', '#ff7a3d', '#4caf50']));
      // uyku tulumları
      for (let i = 0; i < 20; i++) { const x = between(R, 100, W - 100), y = between(R, 400, H - 80); c.save(); c.translate(x, y); c.rotate(R() * 6.283); const col = pick(R, ['#3f7fe0', '#e04f3f', '#8a5cff', '#2f9e7a']); c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.roundRect ? c.roundRect(-82, -26, 170, 62, 30) : c.rect(-82, -26, 170, 62); c.fill(); c.fillStyle = col; c.beginPath(); c.roundRect ? c.roundRect(-86, -32, 170, 62, 30) : c.rect(-86, -32, 170, 62); c.fill(); c.fillStyle = 'rgba(255,255,255,.25)'; for (let k = -60; k < 80; k += 28) c.fillRect(k, -32, 4, 62); c.restore(); }
      // pankartlar
      ['PIRILTI ♥', 'LARA EVLEN BENİMLE', '3 GÜNDÜR BURADAYIM', 'BİLET YOKSA ŞARKI DA YOK'].forEach(t => { const x = between(R, 250, W - 250), y = between(R, 450, H - 120); c.save(); c.translate(x, y); c.rotate(between(R, -.3, .3)); c.font = '900 28px "Nunito", sans-serif'; const w = c.measureText(t).width + 40; c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-w / 2 + 6, -30, w, 64); c.fillStyle = '#fff'; c.fillRect(-w / 2, -36, w, 64); c.fillStyle = '#d63a8a'; c.textAlign = 'center'; c.fillText(t, 0, 7); c.restore(); });
      // çay ocağı
      c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(1950, 1260, 340, 200);
      c.fillStyle = '#8a5a2a'; c.fillRect(1930, 1240, 340, 200);
      c.fillStyle = '#d0d0d8'; c.beginPath(); c.arc(2020, 1320, 50, 0, 6.283); c.fill(); c.fillStyle = '#a8a8b4'; c.beginPath(); c.arc(2020, 1320, 26, 0, 6.283); c.fill();
      for (let k = 0; k < 8; k++) { c.fillStyle = '#b5381c'; c.beginPath(); c.arc(2110 + (k % 4) * 40, 1300 + Math.floor(k / 4) * 50, 13, 0, 6.283); c.fill(); }
      // kar tanesi gibi ışık parıltıları
      for (let i = 0; i < 220; i++) { c.fillStyle = pick(R, ['rgba(255,255,255,.6)', 'rgba(255,122,209,.7)', 'rgba(255,210,63,.7)']); c.beginPath(); c.arc(R() * W, between(R, 300, H), between(R, 2, 5), 0, 6.283); c.fill(); }
      drawActors(c, L);
    },
    trendcafe(c, W, H, R, L) { // viral tatlı kafesi: pastel dama zemin, vitrin, neon tabela, halka ışıklar, masalar
      const S = 100;
      for (let y = 0; y < H; y += S) for (let x = 0; x < W; x += S) { c.fillStyle = ((x + y) / S) % 2 ? '#fde4ec' : '#fff8f2'; c.fillRect(x, y, S, S); }
      // tezgâh ve vitrin
      c.fillStyle = '#f2b8cc'; c.fillRect(0, 0, W, 300);
      c.fillStyle = '#d98aa8'; c.fillRect(0, 270, W, 40);
      c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(260, 40, W - 520, 210);
      for (let k = 0; k < 18; k++) { const x = 300 + k * ((W - 600) / 18); const kind = k % 4; c.fillStyle = ['#6b3a1e', '#9bd36b', '#ff6b8b', '#f5d08a'][kind]; c.beginPath(); c.arc(x + 30, 120, 30, 0, 6.283); c.fill(); if (kind === 0) { c.fillStyle = '#7fc34a'; c.fillRect(x + 6, 116, 48, 8); } c.fillStyle = ['#ffd6e4', '#fff', '#fff', '#c96a3a'][kind]; c.beginPath(); c.arc(x + 30, 200, 26, 0, 6.283); c.fill(); }
      // neon tabela
      c.save(); c.shadowColor = '#ff4fb0'; c.shadowBlur = 30; c.fillStyle = '#ff4fb0'; c.font = '900 64px "Nunito", sans-serif'; c.textAlign = 'center'; c.fillText('VİRAL TATLI ✨', W / 2, 365); c.restore();
      // masalar ve tatlı tabakları
      const tables = [];
      for (let i = 0; i < 18; i++) tables.push({ x: between(R, 150, W - 150), y: between(R, 470, H - 120), r: between(R, 70, 95) });
      tables.forEach(t => {
        for (let k = 0; k < 3; k++) { const a = k * 2.094 + R(); c.fillStyle = pick(R, ['#ffd23f', '#8fd3c4', '#ff9fc6']); c.beginPath(); c.arc(t.x + Math.cos(a) * t.r * 1.35, t.y + Math.sin(a) * t.r * 1.35, t.r * 0.32, 0, 6.283); c.fill(); }
        c.fillStyle = 'rgba(80,40,50,.2)'; c.beginPath(); c.arc(t.x + 7, t.y + 9, t.r, 0, 6.283); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(t.x, t.y, t.r, 0, 6.283); c.fill(); c.strokeStyle = '#e9c3cf'; c.lineWidth = 4; c.stroke();
        c.fillStyle = '#f6f0ea'; c.beginPath(); c.arc(t.x - t.r * .3, t.y, t.r * .32, 0, 6.283); c.fill();
        c.fillStyle = pick(R, ['#6b3a1e', '#9bd36b', '#ff6b8b']); c.beginPath(); c.arc(t.x - t.r * .3, t.y, t.r * .2, 0, 6.283); c.fill();
        c.fillStyle = '#9bd36b'; c.beginPath(); c.arc(t.x + t.r * .38, t.y - t.r * .2, t.r * .17, 0, 6.283); c.fill();
      });
      // halka ışıklar (tripod)
      for (let i = 0; i < 7; i++) { const x = between(R, 150, W - 150), y = between(R, 480, H - 120); c.strokeStyle = '#333'; c.lineWidth = 6; c.beginPath(); for (let k = 0; k < 3; k++) { const a = k * 2.094 + .5; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 70, y + Math.sin(a) * 70); } c.stroke(); const g = c.createRadialGradient(x, y, 30, x, y, 120); g.addColorStop(0, 'rgba(255,255,240,.5)'); g.addColorStop(1, 'rgba(255,255,240,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 120, 0, 6.283); c.fill(); c.strokeStyle = '#fffbe8'; c.lineWidth = 14; c.beginPath(); c.arc(x, y, 46, 0, 6.283); c.stroke(); }
      // saksı bitkileri
      for (let i = 0; i < 6; i++) { const x = between(R, 100, W - 100), y = between(R, 450, H - 80); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 40, 0, 6.283); c.fill(); for (let k = 0; k < 9; k++) blob(c, x + between(R, -50, 50), y + between(R, -50, 50), between(R, 16, 24), R, pick(R, ['#5bb36b', '#3f9a55', '#7fcf7a'])); }
      // fıstık kırıntıları ve şeker serpintisi
      for (let i = 0; i < 400; i++) { c.fillStyle = pick(R, ['#8bc34a', '#ff7ab8', '#ffd23f', '#6b3a1e', '#7fdbff']); c.save(); c.translate(R() * W, between(R, 400, H)); c.rotate(R() * 3); c.fillRect(-4, -1.5, 8, 3); c.restore(); }
      drawActors(c, L);
    },
    library(c, W, H, R) { // büyülü kütüphane: ahşap zemin, sıra sıra raflar, halılar, okuma masaları, uçuşan ışıltılar
      planks(c, 0, 0, W, H, true, R, '#8a5a38');
      const books = ['#b8433a', '#2f6d8c', '#3f8a5a', '#c99a3a', '#7a4a9a', '#d07a4a', '#34507a', '#a83a6a', '#e2cfa6'];
      const shelf = (x, y, w) => {
        c.fillStyle = 'rgba(30,12,4,.3)'; c.fillRect(x + 10, y + 12, w, 118);
        c.fillStyle = '#5a351c'; c.fillRect(x, y, w, 118); c.fillStyle = '#3a2010'; c.fillRect(x + 8, y + 8, w - 16, 102);
        for (let k = 0; k < 2; k++) { let bx = x + 12; while (bx < x + w - 26) { const bw = between(R, 10, 20), bh = between(R, 34, 45); c.fillStyle = pick(R, books); c.fillRect(bx, y + 54 + k * 51 - bh, bw, bh); c.fillStyle = 'rgba(255,235,180,.55)'; c.fillRect(bx + 2, y + 54 + k * 51 - bh + 7, bw - 4, 3); bx += bw + 1.5; } c.fillStyle = '#6d4425'; c.fillRect(x + 4, y + 54 + k * 51, w - 8, 7); }
      };
      // halılar
      [[W * .25, H * .5, 560, 300, '#9a2f3a', '#e2b95a'], [W * .72, H * .56, 620, 330, '#2f4f7a', '#e8d6a0'], [W * .47, H * .84, 520, 190, '#3f6a4a', '#e2b95a']].forEach(([x, y, w, h, a, b]) => {
        c.fillStyle = 'rgba(30,12,4,.25)'; c.fillRect(x - w / 2 + 6, y - h / 2 + 8, w, h);
        c.fillStyle = a; c.fillRect(x - w / 2, y - h / 2, w, h); c.strokeStyle = b; c.lineWidth = 8; c.strokeRect(x - w / 2 + 16, y - h / 2 + 16, w - 32, h - 32); c.lineWidth = 3; c.strokeRect(x - w / 2 + 32, y - h / 2 + 32, w - 64, h - 64);
        for (let k = 0; k < 7; k++) { const px = x - w / 2 + 70 + k * (w - 140) / 6; c.fillStyle = b; c.beginPath(); c.moveTo(px, y - 34); c.lineTo(px + 22, y); c.lineTo(px, y + 34); c.lineTo(px - 22, y); c.fill(); }
      });
      for (let x = 30; x < W - 300; x += 430) { shelf(x, 20, 390); shelf(x + 20, H - 140, 370); }
      for (let i = 0; i < 6; i++) shelf(90 + (i % 3) * (W / 3), i < 3 ? H * .24 : H * .68, 330);
      // okuma masaları ve yeşil lambalar
      for (let i = 0; i < 9; i++) {
        const x = 200 + (i % 3) * (W - 400) / 2 + between(R, -60, 60), y = H * .4 + Math.floor(i / 3) * H * .17 + between(R, -20, 20);
        c.fillStyle = 'rgba(30,12,4,.3)'; c.fillRect(x - 84, y - 40, 180, 96); c.fillStyle = '#a86b3c'; c.fillRect(x - 90, y - 48, 180, 96); c.strokeStyle = '#6b3f1e'; c.lineWidth = 5; c.strokeRect(x - 90, y - 48, 180, 96);
        c.fillStyle = '#fbf3df'; c.save(); c.translate(x - 25, y + 4); c.rotate(between(R, -.3, .3)); c.fillRect(-34, -22, 33, 44); c.fillRect(1, -22, 33, 44); c.fillStyle = 'rgba(80,60,40,.35)'; for (let k = 0; k < 5; k++) { c.fillRect(-29, -15 + k * 7, 23, 2); c.fillRect(6, -15 + k * 7, 23, 2); } c.restore();
        const g = c.createRadialGradient(x + 55, y, 0, x + 55, y, 120); g.addColorStop(0, 'rgba(255,220,130,.55)'); g.addColorStop(1, 'rgba(255,220,130,0)'); c.fillStyle = g; c.beginPath(); c.arc(x + 55, y, 120, 0, 6.283); c.fill();
        c.fillStyle = '#2f8a5a'; c.beginPath(); c.arc(x + 55, y, 22, 0, 6.283); c.fill(); c.fillStyle = '#e8c45a'; c.beginPath(); c.arc(x + 55, y, 6, 0, 6.283); c.fill();
      }
      // yerde kitap yığınları
      for (let i = 0; i < 40; i++) { const x = R() * W, y = between(R, 170, H - 170); for (let k = 0; k < 3; k++) { c.save(); c.translate(x, y - k * 5); c.rotate(between(R, -.7, .7)); c.fillStyle = pick(R, books); c.fillRect(-24, -17, 48, 34); c.fillStyle = '#f4ead0'; c.fillRect(20, -15, 4, 30); c.restore(); } }
      // büyü ışıltısı
      for (let i = 0; i < 150; i++) { const x = R() * W, y = R() * H, r = between(R, 3, 8); c.fillStyle = pick(R, ['rgba(255,230,140,.8)', 'rgba(190,150,255,.75)', 'rgba(150,230,255,.7)']); c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r * .3, y - r * .3); c.lineTo(x + r, y); c.lineTo(x + r * .3, y + r * .3); c.lineTo(x, y + r); c.lineTo(x - r * .3, y + r * .3); c.lineTo(x - r, y); c.lineTo(x - r * .3, y - r * .3); c.fill(); }
    },
    station(c, W, H, R) { // uzay istasyonu: metal paneller, yıldızlı pencereler, konsollar, borular
      c.fillStyle = '#aebccb'; c.fillRect(0, 0, W, H);
      const S = 160;
      for (let y = 0; y < H; y += S) for (let x = 0; x < W; x += S) {
        c.fillStyle = pick(R, ['#b9c6d4', '#a9b8c8', '#c3cfdb', '#b1c0cf']); c.fillRect(x + 3, y + 3, S - 6, S - 6); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + 3, y + 3, S - 6, 5);
        c.fillStyle = '#7f8fa1'; [[16, 16], [S - 16, 16], [16, S - 16], [S - 16, S - 16]].forEach(([a, b]) => { c.beginPath(); c.arc(x + a, y + b, 5, 0, 6.283); c.fill(); });
        if (R() < .22) { c.fillStyle = '#6f8093'; for (let k = 0; k < 5; k++) c.fillRect(x + 36, y + 44 + k * 17, S - 72, 8); }
      }
      // uyarı şeritli koridor
      [[0, H * .46, W, 34], [0, H * .6, W, 34]].forEach(([x, y, w, h]) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = '#ffc93c'; c.fillRect(x, y, w, h); c.fillStyle = '#39424e'; for (let k = -40; k < w; k += 64) { c.beginPath(); c.moveTo(k, y + h); c.lineTo(k + 32, y + h); c.lineTo(k + 66, y); c.lineTo(k + 34, y); c.fill(); } c.restore(); });
      // lombozlar
      const port = (x, y, r) => {
        c.fillStyle = '#5b6a7b'; c.beginPath(); c.arc(x, y, r + 24, 0, 6.283); c.fill(); c.fillStyle = '#8a9aac'; c.beginPath(); c.arc(x, y, r + 14, 0, 6.283); c.fill();
        c.save(); c.beginPath(); c.arc(x, y, r, 0, 6.283); c.clip();
        const g = c.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, '#15123f'); g.addColorStop(1, '#3a1f66'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
        for (let k = 0; k < 70; k++) { c.fillStyle = pick(R, ['#fff', '#ffe9a8', '#a8d8ff']); c.beginPath(); c.arc(x + between(R, -r, r), y + between(R, -r, r), between(R, 1, 3), 0, 6.283); c.fill(); }
        const px = x + between(R, -r * .4, r * .4), py = y + between(R, -r * .2, r * .4), pr = r * between(R, .3, .45); c.fillStyle = pick(R, ['#e88a5a', '#5ab0e0', '#9bd36b', '#d98ae0']); c.beginPath(); c.arc(px, py, pr, 0, 6.283); c.fill(); c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.arc(px + pr * .3, py + pr * .25, pr * .85, 0, 6.283); c.fill();
        c.strokeStyle = 'rgba(255,240,200,.8)'; c.lineWidth = 7; c.beginPath(); c.ellipse(px, py, pr * 1.6, pr * .35, -.3, 0, 6.283); c.stroke();
        c.restore(); c.fillStyle = '#3f4c5b'; for (let k = 0; k < 8; k++) { c.beginPath(); c.arc(x + Math.cos(k * .785) * (r + 17), y + Math.sin(k * .785) * (r + 17), 5, 0, 6.283); c.fill(); }
      };
      [[.13, .22, 150], [.38, .2, 125], [.63, .23, 160], [.88, .2, 125], [.2, .82, 135], [.5, .8, 160], [.8, .82, 140]].forEach(([x, y, r]) => port(W * x, H * y, r));
      // borular
      c.lineCap = 'round'; c.lineJoin = 'round';
      for (let i = 0; i < 8; i++) { let x = R() * W, y = R() < .5 ? H * .42 : H * .67; const pts = [[x, y]]; for (let k = 0; k < 4; k++) { if (k % 2) y += between(R, -80, 80); else x += between(R, -260, 260); pts.push([x, y]); } [['#4c5a6a', 26], [pick(R, ['#e8734a', '#4fb0a8', '#e6b84a']), 18], ['rgba(255,255,255,.4)', 4]].forEach(([col, w]) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach(([a, b], k) => k ? c.lineTo(a, b) : c.moveTo(a, b)); c.stroke(); }); }
      // kumanda konsolları
      for (let i = 0; i < 10; i++) {
        const x = 130 + i * (W - 260) / 9, y = i % 2 ? H * .53 : H * .41;
        c.fillStyle = 'rgba(20,30,40,.25)'; c.fillRect(x - 74, y - 36, 160, 88); c.fillStyle = '#4a5868'; c.fillRect(x - 80, y - 44, 160, 88); c.fillStyle = '#10243a'; c.fillRect(x - 70, y - 34, 82, 48);
        c.strokeStyle = pick(R, ['#5dffb0', '#6bd3ff', '#ffd23f']); c.lineWidth = 3; c.beginPath(); for (let k = 0; k < 9; k++) { const yy = y - 10 + between(R, -14, 14); k ? c.lineTo(x - 66 + k * 9, yy) : c.moveTo(x - 66, yy); } c.stroke();
        for (let k = 0; k < 12; k++) { c.fillStyle = pick(R, ['#ff5c5c', '#ffd23f', '#5dffb0', '#6bd3ff', '#fff']); c.beginPath(); c.arc(x + 28 + (k % 3) * 17, y - 26 + Math.floor(k / 3) * 15, 5, 0, 6.283); c.fill(); }
        c.fillStyle = '#7d8c9c'; c.fillRect(x - 70, y + 22, 140, 12);
      }
      for (let i = 0; i < 18; i++) crate(c, R() * W, R() < .5 ? between(R, H * .36, H * .66) : between(R, 0, H), between(R, 44, 66), between(R, -.6, .6));
      // havada uçuşan su damlaları
      for (let i = 0; i < 90; i++) { const x = R() * W, y = R() * H, r = between(R, 4, 13); c.fillStyle = 'rgba(140,215,255,.6)'; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(x - r * .3, y - r * .3, r * .28, 0, 6.283); c.fill(); }
    },
    valley(c, W, H, R) { // balonlu vadi: gün doğumu, peribacaları, bağlar, sıcak hava balonları
      const sky = c.createLinearGradient(0, 0, 0, H * .36); sky.addColorStop(0, '#7fb4e6'); sky.addColorStop(.6, '#ffc9a0'); sky.addColorStop(1, '#ffe3b0'); c.fillStyle = sky; c.fillRect(0, 0, W, H * .36);
      const sun = c.createRadialGradient(W * .7, H * .3, 10, W * .7, H * .3, 420); sun.addColorStop(0, 'rgba(255,245,190,1)'); sun.addColorStop(.15, 'rgba(255,225,140,.8)'); sun.addColorStop(1, 'rgba(255,210,140,0)'); c.fillStyle = sun; c.fillRect(0, 0, W, H * .4);
      c.fillStyle = '#d9a77c'; c.beginPath(); c.moveTo(0, H * .33); for (let x = 0; x <= W; x += 60) c.lineTo(x, H * .31 + Math.sin(x / 170) * 24 + Math.sin(x / 61) * 9); c.lineTo(W, H); c.lineTo(0, H); c.fill();
      for (let i = 0; i < 9; i++) { const y = H * (.38 + i * .07); c.fillStyle = ['#e2b88c', '#d8a87a', '#e8c49a', '#cf9c70'][i % 4]; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= W; x += 50) c.lineTo(x, y + Math.sin(x / 150 + i * 1.7) * 26); c.lineTo(W, H); c.lineTo(0, H); c.fill(); }
      speckle(c, W, H * .6, R, 10, ['rgba(255,255,255,.4)'], 2);
      // bağlar
      for (let n = 0; n < 7; n++) { const x0 = between(R, 40, W - 420), y0 = between(R, H * .48, H - 200); for (let r = 0; r < 4; r++) for (let k = 0; k < 8; k++) { blob(c, x0 + k * 42 + r * 12, y0 + r * 40, 19, R, pick(R, ['#6f9a3f', '#86ad4e', '#5d8636'])); if (R() < .5) { c.fillStyle = '#7a3f8a'; c.beginPath(); c.arc(x0 + k * 42 + r * 12, y0 + r * 40 + 6, 5, 0, 6.283); c.fill(); } } }
      // toprak yol
      c.strokeStyle = '#f0d9b0'; c.lineWidth = 74; c.lineCap = 'round'; c.beginPath(); c.moveTo(-40, H * .92); c.bezierCurveTo(W * .3, H * .6, W * .55, H * 1.02, W + 40, H * .55); c.stroke();
      // peribacaları (uzaktan yakına)
      const ch = []; for (let i = 0; i < 38; i++) ch.push([R() * W, between(R, H * .4, H + 20), between(R, .8, 1.25)]);
      ch.sort((a, b) => a[1] - b[1]).forEach(([x, y, k]) => {
        const s = k * (70 + (y / H) * 80), h = s * between(R, 1.5, 2.1);
        c.fillStyle = 'rgba(110,60,30,.2)'; c.beginPath(); c.ellipse(x + s * .35, y, s * .8, s * .2, 0, 0, 6.283); c.fill();
        const g = c.createLinearGradient(x - s * .5, 0, x + s * .5, 0); g.addColorStop(0, '#f6e0bf'); g.addColorStop(.6, '#e3bd90'); g.addColorStop(1, '#bb8a60'); c.fillStyle = g;
        c.beginPath(); c.moveTo(x - s * .55, y); c.quadraticCurveTo(x - s * .32, y - h * .5, x - s * .16, y - h * .86); c.lineTo(x + s * .16, y - h * .86); c.quadraticCurveTo(x + s * .32, y - h * .5, x + s * .55, y); c.closePath(); c.fill();
        c.fillStyle = '#8a6248'; c.beginPath(); c.moveTo(x - s * .3, y - h * .82); c.quadraticCurveTo(x - s * .1, y - h * 1.12, x, y - h * 1.14); c.quadraticCurveTo(x + s * .14, y - h * 1.1, x + s * .3, y - h * .82); c.quadraticCurveTo(x, y - h * .76, x - s * .3, y - h * .82); c.fill();
        c.fillStyle = '#5a3826'; [[0, .12, .13], [-.12, .42, .07], [.12, .5, .07]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(x + dx * s, y - dy * h - r * s, r * s, Math.PI, 0); c.lineTo(x + (dx + r) * s, y - dy * h + r * s * .3); c.lineTo(x + (dx - r) * s, y - dy * h + r * s * .3); c.fill(); });
      });
      // balonlar
      for (let i = 0; i < 17; i++) {
        const x = between(R, 60, W - 60), y = i < 11 ? between(R, 70, H * .3) : between(R, H * .34, H * .85), s = between(R, 48, 88), cols = pick(R, [['#e8453c', '#ffd23f'], ['#2f7fd6', '#fff'], ['#9b59d0', '#ffb3d9'], ['#2ea56a', '#fff3b0'], ['#ff8c2a', '#7a2f8a']]);
        c.save(); c.beginPath(); c.moveTo(x - s * .3, y + s * .75); c.bezierCurveTo(x - s * 1.25, y, x - s * .9, y - s, x, y - s); c.bezierCurveTo(x + s * .9, y - s, x + s * 1.25, y, x + s * .3, y + s * .75); c.closePath(); c.clip();
        for (let k = 0; k < 8; k++) { c.fillStyle = cols[k % 2]; c.fillRect(x - s + k * s / 4, y - s, s / 4 + 1, s * 1.8); } c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(x - s * .35, y - s * .35, s * .2, s * .45, .3, 0, 6.283); c.fill(); c.restore();
        c.strokeStyle = '#6b4a2a'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - s * .28, y + s * .75); c.lineTo(x - s * .14, y + s * 1.12); c.moveTo(x + s * .28, y + s * .75); c.lineTo(x + s * .14, y + s * 1.12); c.stroke(); c.fillStyle = '#9a6536'; c.fillRect(x - s * .17, y + s * 1.1, s * .34, s * .24);
      }
    },
    bazaar(c, W, H, R) { // kapalı çarşı: taş zemin, kemerli dükkânlar, halılar, baharat çuvalları, renkli fenerler
      c.fillStyle = '#cdb692'; c.fillRect(0, 0, W, H);
      for (let y = 0, r = 0; y < H; y += 62, r++) for (let x = -(r % 2) * 50; x < W; x += 100) { c.fillStyle = pick(R, ['#d8c3a0', '#cbb38c', '#e0cdac', '#c4aa82']); c.fillRect(x + 2, y + 2, 96, 58); }
      const stall = (x, y, w, flip, col) => {
        c.save(); c.translate(x, y); if (flip) c.scale(1, -1);
        c.fillStyle = '#7a3f2a'; c.fillRect(0, 0, w, 210); c.fillStyle = '#4a2418'; c.beginPath(); c.moveTo(22, 210); c.lineTo(22, 100); c.quadraticCurveTo(w / 2, -20, w - 22, 100); c.lineTo(w - 22, 210); c.fill();
        for (let k = 0; k < 9; k++) { c.fillStyle = k % 2 ? '#f6ecd6' : col; c.fillRect(k * w / 9, 188, w / 9 + 1, 46); c.beginPath(); c.arc(k * w / 9 + w / 18, 234, w / 18, 0, Math.PI); c.fill(); }
        for (let k = 0; k < 4; k++) { c.fillStyle = pick(R, ['#d9a035', '#2a7fa0', '#b8323a', '#3f8a5a', '#8a4a9a']); c.fillRect(44 + k * (w - 88) / 4, 118, (w - 88) / 4 - 10, 62); c.fillStyle = 'rgba(255,240,200,.6)'; c.fillRect(50 + k * (w - 88) / 4, 144, (w - 88) / 4 - 22, 8); }
        c.fillStyle = '#e2b95a'; c.fillRect(0, 0, w, 12); c.restore();
      };
      const cols = ['#b8323a', '#2a7fa0', '#3f8a5a', '#d9822a', '#7a3f9a'];
      for (let k = 0; k < 6; k++) { stall(k * W / 6 + 8, 0, W / 6 - 16, false, cols[k % 5]); stall(k * W / 6 + 8, H, W / 6 - 16, true, cols[(k + 2) % 5]); }
      // yere serilmiş halılar
      for (let i = 0; i < 13; i++) {
        c.save(); c.translate(170 + (i % 5) * (W - 340) / 4 + between(R, -40, 40), H * .29 + Math.floor(i / 5) * H * .21 + between(R, -20, 20)); c.rotate(between(R, -.25, .25)); const a = pick(R, ['#9a2430', '#23486e', '#7a3f20', '#2f6b52']), b = pick(R, ['#f0d28a', '#f4e6cc', '#e89a4a']);
        c.fillStyle = 'rgba(60,30,10,.25)'; c.fillRect(-124, -74, 260, 160); c.fillStyle = a; c.fillRect(-130, -80, 260, 160); c.strokeStyle = b; c.lineWidth = 6; c.strokeRect(-116, -66, 232, 132);
        [1, .66, .34].forEach((k, n) => { c.fillStyle = n % 2 ? a : b; c.beginPath(); c.moveTo(0, -54 * k); c.lineTo(84 * k, 0); c.lineTo(0, 54 * k); c.lineTo(-84 * k, 0); c.fill(); });
        c.strokeStyle = '#f4e6cc'; c.lineWidth = 3; for (let k = -76; k <= 76; k += 9) { c.beginPath(); c.moveTo(-130, k); c.lineTo(-144, k); c.moveTo(130, k); c.lineTo(144, k); c.stroke(); } c.restore();
      }
      // baharat çuvalları
      for (let i = 0; i < 40; i++) { const x = R() * W, y = between(R, 270, H - 270), r = between(R, 28, 42); c.fillStyle = 'rgba(60,30,10,.25)'; c.beginPath(); c.arc(x + 5, y + 7, r, 0, 6.283); c.fill(); c.fillStyle = '#d9c49a'; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); c.fillStyle = pick(R, ['#c8321f', '#e8a51f', '#7a8a2a', '#8a4a1e', '#e8c84a', '#a8324a']); c.beginPath(); c.arc(x, y, r * .74, 0, 6.283); c.fill(); c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.arc(x - r * .2, y - r * .2, r * .34, 0, 6.283); c.fill(); }
      // bakır tepsiler
      for (let i = 0; i < 14; i++) { const x = R() * W, y = between(R, 270, H - 270), r = between(R, 34, 50); const g = c.createRadialGradient(x - r * .3, y - r * .3, 2, x, y, r); g.addColorStop(0, '#ffd9a0'); g.addColorStop(.6, '#cf7f3a'); g.addColorStop(1, '#8a4a1e'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); c.strokeStyle = '#7a3f18'; c.lineWidth = 2; [.8, .5].forEach(k => { c.beginPath(); c.arc(x, y, r * k, 0, 6.283); c.stroke(); }); }
      // asılı mozaik fenerler
      for (let i = 0; i < 34; i++) { const x = (i + .5) * W / 34, y = 268 + (i % 3) * 34, yy = i % 2 ? y : H - y, r = between(R, 17, 25), col = pick(R, ['255,90,90', '90,190,255', '255,200,70', '120,220,130', '210,120,255']); const g = c.createRadialGradient(x, yy, 0, x, yy, r * 3.4); g.addColorStop(0, `rgba(${col},.6)`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, yy, r * 3.4, 0, 6.283); c.fill(); c.fillStyle = `rgb(${col})`; c.beginPath(); c.arc(x, yy, r, 0, 6.283); c.fill(); c.strokeStyle = '#7a5a1e'; c.lineWidth = 2; for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(x, yy, r * Math.abs(Math.cos(k * .8)), r, 0, 0, 6.283); c.stroke(); } }
    },
    toyshop(c, W, H, R) { // oyuncakçı: pastel dama zemin, tren rayı, küp kuleleri, top havuzu, raflar
      const S = 140;
      for (let y = 0; y < H; y += S) for (let x = 0; x < W; x += S) { c.fillStyle = ((x + y) / S) % 2 ? '#fff3d9' : '#d5efe9'; c.fillRect(x, y, S, S); }
      const cols = ['#ff7b7b', '#ffc94d', '#6fcf97', '#6bb8f0', '#b78cf0', '#ff9fc6'];
      // duvar rafları
      [0, H - 170].forEach(y => { c.fillStyle = '#f2a65a'; c.fillRect(0, y, W, 170); c.fillStyle = '#c97a34'; c.fillRect(0, y ? y : 158, W, 12); for (let k = 0; k < 40; k++) { const x = k * W / 40 + 8, w = W / 40 - 16, h = between(R, 60, 110), by = y + 140; c.fillStyle = pick(R, cols); c.fillRect(x, by - h, w, h); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(x + 7, by - h + 10, w - 14, h * .45); c.fillStyle = pick(R, cols); c.beginPath(); c.arc(x + w / 2, by - h + 10 + h * .22, h * .15, 0, 6.283); c.fill(); } c.fillStyle = '#b5682a'; c.fillRect(0, y + 140, W, 10); });
      // yuvarlak halılar
      [[.18, .42, 230], [.82, .4, 250], [.3, .72, 220]].forEach(([fx, fy, r]) => cols.slice(0, 5).forEach((col, k) => { c.fillStyle = col; c.beginPath(); c.arc(W * fx, H * fy, r * (1 - k * .19), 0, 6.283); c.fill(); }));
      // top havuzu
      const px = W * .76, py = H * .72, pr = 270; c.fillStyle = '#4f9fd8'; c.beginPath(); c.arc(px, py, pr + 26, 0, 6.283); c.fill(); c.fillStyle = '#bfe3f7'; c.beginPath(); c.arc(px, py, pr, 0, 6.283); c.fill();
      for (let i = 0; i < 330; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * (pr - 20), x = px + Math.cos(a) * d, y = py + Math.sin(a) * d; c.fillStyle = pick(R, cols); c.beginPath(); c.arc(x, y, 19, 0, 6.283); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(x - 6, y - 6, 5, 0, 6.283); c.fill(); }
      // tren rayı (oval)
      const tx = W * .5, ty = H * .5, rx = W * .4, ry = H * .3;
      for (let i = 0; i < 120; i++) { const a = i / 120 * 6.283; c.save(); c.translate(tx + Math.cos(a) * rx, ty + Math.sin(a) * ry); c.rotate(Math.atan2(Math.cos(a) * ry, -Math.sin(a) * rx)); c.fillStyle = '#b98352'; c.fillRect(-6, -30, 12, 60); c.restore(); }
      c.strokeStyle = '#7d8794'; c.lineWidth = 6; [-15, 15].forEach(d => { c.beginPath(); c.ellipse(tx, ty, rx + d, ry + d, 0, 0, 6.283); c.stroke(); });
      for (let i = 0; i < 6; i++) { const a = 3.7 + i * .085; c.save(); c.translate(tx + Math.cos(a) * rx, ty + Math.sin(a) * ry); c.rotate(Math.atan2(Math.cos(a) * ry, -Math.sin(a) * rx)); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(-40, -24, 84, 58); c.fillStyle = cols[i]; c.fillRect(-42, -29, 84, 58); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-32, -19, 64, 38); if (i === 5) { c.fillStyle = '#39424e'; c.beginPath(); c.arc(22, 0, 14, 0, 6.283); c.fill(); } c.restore(); }
      // harfli küpler
      for (let i = 0; i < 60; i++) { const x = between(R, 60, W - 60), y = between(R, 220, H - 220), s = between(R, 38, 54); c.save(); c.translate(x, y); c.rotate(between(R, -.5, .5)); c.fillStyle = 'rgba(60,40,20,.2)'; c.fillRect(-s / 2 + 5, -s / 2 + 6, s, s); c.fillStyle = '#fbe3bd'; c.fillRect(-s / 2, -s / 2, s, s); c.strokeStyle = pick(R, cols); c.lineWidth = 6; c.strokeRect(-s / 2 + 4, -s / 2 + 4, s - 8, s - 8); c.fillStyle = c.strokeStyle; c.font = `800 ${s * .56}px "Nunito", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ABCÇDEGHKMNOÖSŞTUÜYZ'[Math.floor(R() * 20)], 0, 2); c.restore(); }
      // konfeti
      for (let i = 0; i < 500; i++) { c.save(); c.translate(R() * W, between(R, 180, H - 180)); c.rotate(R() * 3); c.fillStyle = pick(R, cols); c.fillRect(-6, -2.5, 12, 5); c.restore(); }
    },
    concert(c, W, H, R, L) { // stadyum konseri: sahne, ışık huzmeleri, kalabalık, ışıklı çubuklar, konfeti
      c.fillStyle = '#140f2a'; c.fillRect(0, 0, W, H);
      // sahne
      const sy = 720;
      c.fillStyle = '#241a44'; c.fillRect(0, 0, W, sy);
      c.fillStyle = '#2f2a4a'; c.beginPath(); c.moveTo(200, sy); c.lineTo(W - 200, sy); c.lineTo(W - 340, 180); c.lineTo(340, 180); c.closePath(); c.fill();
      for (let x = 360; x < W - 360; x += 120) { c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 180); c.lineTo(x + (x - W / 2) * 0.12, sy); c.stroke(); }
      c.fillStyle = '#0d0a1c'; c.fillRect(0, 0, W, 120);
      // dev ekranlar
      [[60, 140], [W - 340, 140]].forEach(([x, y]) => { c.fillStyle = '#000'; c.fillRect(x, y, 280, 420); const g = c.createLinearGradient(x, y, x, y + 420); g.addColorStop(0, '#ff4fb0'); g.addColorStop(1, '#7a5cff'); c.fillStyle = g; c.fillRect(x + 10, y + 10, 260, 400); c.fillStyle = '#fff'; c.font = '900 44px "Nunito", sans-serif'; c.textAlign = 'center'; c.fillText('PIRILTI', x + 140, y + 220); c.font = '800 24px "Nunito", sans-serif'; c.fillText('Dünya Turu', x + 140, y + 260); });
      // ışık huzmeleri
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 10; i++) { const x = 300 + i * (W - 600) / 9, col = ['rgba(255,79,176,.13)', 'rgba(122,92,255,.13)', 'rgba(46,196,182,.12)', 'rgba(255,210,63,.12)'][i % 4]; c.fillStyle = col; c.beginPath(); c.moveTo(x - 20, 100); c.lineTo(x + 20, 100); c.lineTo(x + between(R, -200, 500), H); c.lineTo(x + between(R, -500, 200), H); c.closePath(); c.fill(); }
      c.restore();
      // sahne önü ışıkları
      for (let x = 220; x < W - 200; x += 70) { const g = c.createRadialGradient(x, sy, 0, x, sy, 34); g.addColorStop(0, 'rgba(255,240,200,.9)'); g.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, sy, 34, 0, 6.283); c.fill(); }
      c.fillStyle = '#c8ccd8'; c.fillRect(0, sy + 40, W, 12);
      // kalabalık: kafalar ve ışıklı çubuklar
      for (let i = 0; i < 1500; i++) {
        const x = R() * W, y = between(R, sy + 70, H), s = 0.7 + (y - sy) / (H - sy) * 0.6;
        c.fillStyle = pick(R, ['#2a1a10', '#1a1a1a', '#5a3420', '#a3322a', '#d9b36a', '#3a2216']); c.beginPath(); c.arc(x, y, 17 * s, 0, 6.283); c.fill();
        if (R() < 0.35) { const col = pick(R, ['#ff7ad1', '#b48cff', '#7fe3ff', '#ffd23f']); const g = c.createRadialGradient(x + 14 * s, y - 30 * s, 0, x + 14 * s, y - 30 * s, 20 * s); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(x + 14 * s, y - 30 * s, 20 * s, 0, 6.283); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 14 * s, y - 30 * s, 4 * s, 0, 6.283); c.fill(); }
      }
      // pankartlar
      ["CRUSH'IM SENSİN LARA", 'PIRILTI ♥ İSTANBUL', 'MİRA BANA BAK!', 'ANNEMDEN İZİN ALDIM', 'NİL KRALİÇE 👑'].forEach(t => { const x = between(R, 300, W - 300), y = between(R, sy + 160, H - 80); c.save(); c.translate(x, y); c.rotate(between(R, -.2, .2)); c.font = '900 30px "Nunito", sans-serif'; const w = c.measureText(t).width + 40; c.fillStyle = pick(R, ['#fff', '#ffe28a', '#ffd1e3']); c.fillRect(-w / 2, -34, w, 64); c.fillStyle = '#7a1f5a'; c.textAlign = 'center'; c.fillText(t, 0, 10); c.restore(); });
      // konfeti
      for (let i = 0; i < 700; i++) { c.fillStyle = pick(R, ['#ff4fb0', '#ffd23f', '#2ec4b6', '#7a5cff', '#ffffff', '#ff7a3d']); c.save(); c.translate(R() * W, R() * H); c.rotate(R() * 3); c.fillRect(-6, -3, 12, 6); c.restore(); }
      drawActors(c, L);
    },
  };

  // ek bölümler: bolumler-50.js
  if (window.AdaEk) window.AdaEk({ LEVELS, PAINTERS, pick, between, speckle, blob, waves, palm, umbrella, planks, crate, barrel, tree, pine });

  // ---------------------------------------------------------------- bölüm düzeni
  const layoutCache = new Map();
  function buildLayout(L) {
    if (layoutCache.has(L.id)) return layoutCache.get(L.id);
    const R = rng(L.seed * 7919 + 3);
    const items = [];
    L.targets.forEach(([e, n]) => { for (let i = 0; i < n; i++) items.push({ e, target: true }); });
    const pool = L.pool.filter(e => !L.targets.some(t => t[0] === e));
    for (let i = 0; i < L.decoys; i++) items.push({ e: pick(R, pool), target: false });
    for (let i = items.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [items[i], items[j]] = [items[j], items[i]]; }
    const placed = [], M = 40, keepOut = (L.keepOut || []).concat(actorBoxes(L));
    items.forEach(it => {
      const size = between(R, L.size[0], L.size[1]);
      let best = null;
      for (let tries = 0; tries < 80; tries++) {
        const x = between(R, M, L.W - M), y = between(R, M, L.H - M);
        if (keepOut.some(([a, b, c2, d]) => x > a - size / 2 && x < c2 + size / 2 && y > b - size / 2 && y < d + size / 2)) continue; // karakterlerin üstüne eşya koyma
        let ok = true;
        for (const p of placed) { const d = Math.hypot(p.x - x, p.y - y); if (d < (p.size + size) * 0.55) { ok = false; break; } }
        if (ok) { best = { x, y }; break; }
        if (!best) best = { x, y };
      }
      if (!best) best = { x: M + R() * 60, y: M + R() * 60 }; // (yalnızca yasak alanlı sahnelerde olabilir)
      placed.push({ e: it.e, target: it.target, x: best.x, y: best.y, size, rot: between(R, -0.45, 0.45) });
    });
    placed.forEach((p, i) => { p.i = i; });
    const res = { objs: placed, total: placed.filter(p => p.target).length };
    layoutCache.set(L.id, res);
    return res;
  }

  const adet = L => L.targets.reduce((s, t) => s + t[1], 0); // aranacak eşya sayısı (yerleşimi kurmadan)

  const bgCache = new Map();
  const xmasOn = () => !!(window.Portal && Portal.xmas && Portal.xmas.on);
  function background(L) {
    const key = L.id + (xmasOn() ? ':yb' : '');
    if (bgCache.has(key)) return bgCache.get(key);
    const k = Math.min(1.5, 3000 / Math.max(L.W, L.H));
    const cv = document.createElement('canvas');
    cv.width = Math.round(L.W * k); cv.height = Math.round(L.H * k);
    const c = cv.getContext('2d');
    c.scale(k, k);
    paintScene(c, L);
    const res = { cv, k };
    bgCache.set(key, res);
    return res;
  }

  function paintScene(c, L) {
    PAINTERS[L.paint](c, L.W, L.H, rng(L.seed), L);
    if (L.tint) {
      c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = L.tint; c.fillRect(0, 0, L.W, L.H); c.restore();
    }
    if (xmasOn() && !L.yb) Portal.xmas.paint(c, L.W, L.H, L.seed); // yılbaşı: kar ve süsler (eşyaların altında kalır)
  }

  function drawThumb(L, canvas) {
    const c = canvas.getContext('2d');
    const s = Math.max(canvas.width / L.W, canvas.height / L.H);
    c.save(); c.scale(s, s);
    paintScene(c, L);
    buildLayout(L).objs.forEach(o => { c.save(); c.translate(o.x, o.y); c.rotate(o.rot); c.drawImage(sprite(o.e), -o.size / 2, -o.size / 2, o.size, o.size); c.restore(); });
    c.restore();
  }

  // ---------------------------------------------------------------- ses
  function makeAudio() {
    let ctx = null;
    function ensure() { if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) ctx = new AC(); } if (ctx && ctx.state === 'suspended') ctx.resume(); return ctx; }
    function tone(f, dur, type = 'sine', vol = 0.15, delay = 0) {
      const a = ensure(); if (!a) return;
      const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
    }
    return {
      unlock: ensure,
      found(combo) { const b = 520 + Math.min(combo, 5) * 40; tone(b, .12, 'triangle', .18); tone(b * 1.5, .16, 'triangle', .14, .07); },
      miss() { tone(150, .18, 'square', .06); },
      hint() { [880, 1175, 1568].forEach((f, i) => tone(f, .18, 'sine', .08, i * .06)); },
      done() { [523, 659, 784, 1046].forEach((f, i) => tone(f, .3, 'triangle', .16, i * .12)); },
      typeDone() { tone(784, .12, 'triangle', .14); tone(1046, .2, 'triangle', .14, .1); },
    };
  }

  // ---------------------------------------------------------------- oyun
  function mount(host, api) {
    const KEY = api.gameStoreKey;
    const save = Object.assign({ v: 1, sound: true, hints: { n: HINT_MAX, clock: Date.now() }, levels: {} }, api.store.get(KEY, {}));
    const persist = () => api.store.set(KEY, save);
    const lvlSave = L => (save.levels[L.id] = save.levels[L.id] || { found: [], time: 0, score: 0, hintsUsed: 0, misses: 0, done: false, stars: 0 });
    const cleared = L => { const s = save.levels[L.id] || {}; return !!(s.cleared || s.done); };
    const chain = L => L.yb ? 'yb' : L.kesif ? 'k' : L.taze ? 't' : L.gundem ? 'g' : L.yeni ? 'y' : 'a'; // her zincirin ilk bölümü baştan açık
    const unlocked = i => i === 0 || LEVELS[i].yb || chain(LEVELS[i]) !== chain(LEVELS[i - 1]) || cleared(LEVELS[i - 1]);
    const audio = makeAudio();
    const sfx = (name, arg) => { if (save.sound) try { audio[name](arg); } catch (e) { /* ses kapalı */ } };

    const root = document.createElement('div');
    root.className = 'ad-root';
    root.tabIndex = 0;
    host.appendChild(root);

    let play = null; // aktif bölüm durumu
    let raf = 0;
    const cleanups = [];
    const on = (el, ev, fn, opt) => { el.addEventListener(ev, fn, opt); cleanups.push(() => el.removeEventListener(ev, fn, opt)); };

    // ---------------- harita
    const grp = L => L.yb ? 0 : L.kesif ? 1 : L.taze ? 2 : L.gundem ? 3 : L.yeni ? 4 : 5;
    const GROUP_HEADS = [
      `<h3 class="ad-group ad-display">🎄 Yılbaşı bölümleri <small>Hepsi açık, kar yağıyor!</small></h3>`,
      `<h3 class="ad-group ad-display">🗺️ Büyük keşif <small>50 yepyeni sahne, kolaydan uzmana. İlki hemen açık!</small></h3>`,
      `<h3 class="ad-group ad-display">🆕 Son eklenen bölümler <small>Kütüphaneden uzaya 5 yeni sahne. İlki hemen açık!</small></h3>`,
      `<h3 class="ad-group ad-display">🔥 Gündem bölümleri <small>Kız grubu Pırıltı, crush krizleri ve viral tatlılar. İlki hemen açık!</small></h3>`,
      `<h3 class="ad-group ad-display">✨ Yeni bölümler <small>İlki hemen açık, hamam böcekleri seni bekliyor!</small></h3>`,
      `<h3 class="ad-group ad-display">🏝️ Ada bölümleri</h3>`,
    ];
    function showMap() {
      stopPlay();
      const totalAll = LEVELS.reduce((s, L) => s + adet(L), 0);
      const foundAll = LEVELS.reduce((s, L) => s + (cleared(L) ? adet(L) : ((save.levels[L.id] || {}).found || []).length), 0);
      root.innerHTML = `
        <div class="ad-map">
          <div class="ad-map-head">
            <div><h2 class="ad-display">Ada Dedektifi</h2><p>Adayı keşfet, kalabalık sahnelerde saklanan eşyaları bul.</p></div>
            <div class="ad-total"><span>${foundAll} / ${totalAll} eşya</span><span class="ad-bar"><i style="width:${(foundAll / totalAll * 100).toFixed(1)}%"></i></span></div>
          </div>
          <div>
            ${LEVELS.map((L, i) => ({ L, i })).sort((a, b) => grp(a.L) - grp(b.L)).map(({ L, i }, n, arr) => {
              const s = save.levels[L.id] || {}, tot = adet(L), f = (s.found || []).length, open = unlocked(i);
              const stars = s.stars || 0;
              const split = n === 0 || grp(arr[n - 1].L) !== grp(L) ? `${n ? '</div>' : ''}${GROUP_HEADS[grp(L)]}<div class="ad-levels">` : '';
              return `${split}<button class="ad-level${L.yb ? ' yb' : ''}" data-i="${i}" ${open ? '' : 'disabled'} aria-label="${L.name}${open ? '' : ' (kilitli)'}">
                <span class="ad-thumb"><canvas width="330" height="220"></canvas>${open ? '' : '<span class="ad-lock">🔒</span>'}</span>
                <span class="ad-level-body">
                  <span class="ad-level-title ad-display">${L.yb ? '🎄' : (i + 1) + '.'} ${L.name}</span>
                  <span class="ad-level-meta"><span class="ad-diff ${L.diff.toLowerCase()}">${L.diff}</span><span>${open ? `${f} / ${tot}` : 'Önceki bölümü bitir'}</span></span>
                  <span class="ad-mini-bar"><i style="width:${(f / tot * 100).toFixed(1)}%"></i></span>
                  <span class="ad-level-meta"><span class="ad-stars">${'<b>★</b>'.repeat(stars)}${'★'.repeat(3 - stars)}</span><span>${s.done ? 'Tamamlandı · tekrar oyna' : (f ? 'Devam et' : (s.cleared ? 'Tekrar oyna' : (open ? 'Başla' : '')))}</span></span>
                </span>
              </button>`;
            }).join('')}
          </div>
          <div class="ad-map-foot"><button class="ad-link" data-reset>İlerlemeyi sıfırla</button></div>
        </div>`;
      root.querySelectorAll('.ad-level').forEach(b => {
        Portal.tembel(b, () => drawThumb(LEVELS[+b.dataset.i], b.querySelector('canvas')), () => !play && b.isConnected);
        b.addEventListener('click', () => { audio.unlock(); startLevel(+b.dataset.i); });
      });
      const rb = root.querySelector('[data-reset]');
      let armed = 0;
      rb.addEventListener('click', () => {
        if (!armed) { rb.textContent = 'Emin misin? Tüm bölümler sıfırlanır. Onaylamak için tekrar tıkla'; armed = setTimeout(() => { armed = 0; rb.textContent = 'İlerlemeyi sıfırla'; }, 4000); return; }
        clearTimeout(armed); save.levels = {}; persist(); showMap();
      });
    }

    // ---------------- bölüm
    function startLevel(i) {
      stopPlay();
      const L = LEVELS[i];
      const lay = buildLayout(L);
      const st = lvlSave(L);
      if (st.done) { Object.assign(st, { found: [], time: 0, score: 0, hintsUsed: 0, misses: 0, done: false }); persist(); }
      const foundSet = new Set(st.found);
      const objs = lay.objs.map(o => Object.assign({}, o, { found: foundSet.has(o.i), foundAt: 0 }));
      const types = L.targets.map(([e, n]) => ({ e, n, left: n - objs.filter(o => o.target && o.e === e && o.found).length }));

      root.innerHTML = `
        <div class="ad-play">
          <div class="ad-top">
            <button class="ad-iconbtn" data-act="map" aria-label="Bölüm haritasına dön" title="Harita">←</button>
            <span class="ad-title ad-display">${L.name}</span>
            <div class="ad-stats">
              <span class="ad-stat" title="Bulunan"><small>Bulunan</small><span data-v="found"></span></span>
              <span class="ad-stat ad-hide-sm" title="Süre">⏱ <span data-v="time"></span></span>
              <span class="ad-stat" title="Puan">★ <span data-v="score"></span><span class="ad-combo" data-v="combo"></span></span>
              <button class="ad-iconbtn" data-act="sound" aria-label="Sesi aç/kapat"></button>
            </div>
          </div>
          <div class="ad-stage">
            <canvas aria-label="${L.name} sahnesi"></canvas>
            <div class="ad-zoom"><button data-act="zin" aria-label="Yakınlaştır">+</button><button data-act="zout" aria-label="Uzaklaştır">−</button></div>
            <button class="ad-hint" data-act="hint" aria-label="İpucu">💡<span class="ad-hint-count" data-v="hints"></span>
              <svg viewBox="0 0 76 76"><circle cx="38" cy="38" r="35" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="4"></circle><circle data-v="ring" cx="38" cy="38" r="35" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-dasharray="220" stroke-dashoffset="0"></circle></svg>
            </button>
            <div class="ad-toast" data-v="toast"></div>
          </div>
          <div class="ad-tray" role="list" aria-label="Bulunacak eşyalar">
            ${types.map((t, k) => `<button class="ad-item${t.left ? '' : ' done'}" role="listitem" data-k="${k}" aria-label="${t.e} ${t.left} kaldı">${t.e}<span class="ad-n">${t.left || '✓'}</span></button>`).join('')}
          </div>
        </div>`;

      const stage = root.querySelector('.ad-stage');
      const canvas = stage.querySelector('canvas');
      const ctx = canvas.getContext('2d');
      const V = sel => root.querySelector(`[data-v="${sel}"]`);
      const trayEls = [...root.querySelectorAll('.ad-item')];
      const bg = background(L);

      play = {
        L, st, objs, types, stage, canvas, ctx, bg,
        cam: { x: 0, y: 0, s: 1 }, vw: 0, vh: 0, dpr: 1, minS: 1, maxS: 3,
        tween: null, ring: null, marks: [], missTimes: [], lockUntil: 0,
        combo: 0, lastFind: 0, sel: -1, dirty: true, last: performance.now(), modal: false, total: lay.total,
      };
      const P = play;
      root._adPlay = P; // test ve hata ayıklama için

      function resize() {
        const r = stage.getBoundingClientRect();
        P.vw = Math.max(1, r.width); P.vh = Math.max(1, r.height);
        P.dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(P.vw * P.dpr); canvas.height = Math.round(P.vh * P.dpr);
        const first = !P.inited; P.inited = true;
        P.minS = Math.max(P.vw / L.W, P.vh / L.H);
        P.maxS = Math.max(P.minS * 4.5, 1.8);
        if (first) {
          P.cam.s = P.minS;
          if (L.actors) { // karakterli sahnelerde kamera karakterlerle açılsın
            const fx = L.actors.reduce((s, a) => s + a.x, 0) / L.actors.length, fy = L.actors.reduce((s, a) => s + a.y - 70 * a.s, 0) / L.actors.length;
            P.cam.x = fx - P.vw / P.cam.s / 2; P.cam.y = fy - P.vh / P.cam.s / 2;
          }
        }
        clampCam(); P.dirty = true;
      }
      function clampCam() {
        const c = P.cam;
        c.s = clamp(c.s, P.minS, P.maxS);
        c.x = clamp(c.x, 0, Math.max(0, L.W - P.vw / c.s));
        c.y = clamp(c.y, 0, Math.max(0, L.H - P.vh / c.s));
      }
      function zoomAt(sx, sy, ns) {
        const c = P.cam, wx = c.x + sx / c.s, wy = c.y + sy / c.s;
        c.s = clamp(ns, P.minS, P.maxS); c.x = wx - sx / c.s; c.y = wy - sy / c.s;
        clampCam(); P.dirty = true;
      }
      function flyTo(wx, wy, s, ms = 600) {
        const c = P.cam, ts = clamp(s, P.minS, P.maxS);
        const to = { s: ts, x: wx - P.vw / ts / 2, y: wy - P.vh / ts / 2 };
        to.x = clamp(to.x, 0, Math.max(0, L.W - P.vw / ts)); to.y = clamp(to.y, 0, Math.max(0, L.H - P.vh / ts));
        P.tween = { from: { ...c }, to, t0: performance.now(), ms };
      }
      const ro = new ResizeObserver(resize);
      ro.observe(stage);
      cleanups.push(() => ro.disconnect());
      resize();

      // ---- arayüz güncelleme
      function updHud() {
        const f = P.objs.filter(o => o.target && o.found).length;
        V('found').textContent = `${f}/${P.total}`;
        V('time').textContent = fmtTime(st.time);
        V('score').textContent = st.score.toLocaleString('tr-TR');
        V('combo').textContent = P.combo > 1 && performance.now() - P.lastFind < COMBO_WINDOW ? ` x${P.combo}` : '';
        root.querySelector('[data-act="sound"]').textContent = save.sound ? '🔊' : '🔇';
        updHint();
      }
      function updHint() {
        const h = save.hints, btn = root.querySelector('.ad-hint');
        if (!btn) return;
        V('hints').textContent = h.n;
        btn.disabled = h.n <= 0;
        const prog = h.n >= HINT_MAX ? 1 : clamp((Date.now() - h.clock) / HINT_RECHARGE, 0, 1);
        V('ring').setAttribute('stroke-dashoffset', String(220 * (1 - prog)));
      }
      // ---- konuşan karakterler (L.say): balon + Hamam Böceği ile Diva oyununun hazır ses dosyaları
      let sayAt = 0, sayAudio = null, sayT = 0;
      cleanups.push(() => { clearTimeout(sayT); if (sayAudio) sayAudio.pause(); });
      function say(list) {
        if (!list || !list.length) return;
        const now = performance.now();
        if (now - sayAt < 1500) return;
        sayAt = now;
        const li = list.next || 0; list.next = (li + 1) % list.length;
        const [who, text] = list[li];
        let el = stage.querySelector('.ad-say');
        if (!el) { el = document.createElement('div'); el.className = 'ad-say'; el.innerHTML = '<canvas width="120" height="120"></canvas><p><b></b><span></span></p>'; stage.appendChild(el); }
        const pc = el.querySelector('canvas'), c = pc.getContext('2d');
        c.clearRect(0, 0, 120, 120); c.save();
        if (L.cast) Kiz.portrait(c, L.cast[who], xmasOn(), 120);
        else if (who) { c.translate(60, 205); c.scale(3.4, 3.4); Bocek.diva(c, { x: -8, y: -42, w: 16, h: 42, face: 1, vx: 0, talk: 1, ground: true }, 1.1, xmasOn()); }
        else { c.translate(56, 152); c.scale(3.9, 3.9); Bocek.roach(c, { x: -9, y: -11, w: 18, h: 11, face: 1, vx: 0, talk: 1 }, 0.35, xmasOn()); }
        c.restore();
        const ch = L.cast && L.cast[who];
        el.querySelector('b').textContent = ch ? ch.name : (who ? 'Diva' : 'Atletli Abi');
        el.querySelector('b').style.color = ch ? ch.col || '' : '';
        el.querySelector('span').textContent = text;
        el.classList.toggle('diva', !ch && !!who);
        el.classList.toggle('kiz', !!ch);
        if (ch) pc.style.background = `radial-gradient(circle at 40% 35%, #fff, ${ch.col || '#c4157a'})`; else pc.style.background = '';
        el.classList.add('show');
        clearTimeout(sayT); sayT = setTimeout(() => el.classList.remove('show'), 2800);
        const f = !L.cast && save.sound && (window.BocekDivaSes || {})[who + '|' + text];
        if (f) {
          try {
            if (sayAudio) sayAudio.pause();
            sayAudio = new Audio('games/bocek-diva/ses/' + f); sayAudio.volume = 0.9;
            const pr = sayAudio.play(); if (pr && pr.catch) pr.catch(() => {});
          } catch (e) { /* ses çalınamadı */ }
        }
      }

      let toastT = 0;
      function toast(msg, ms = 1600) {
        const el = V('toast'); el.textContent = msg; el.classList.add('show');
        clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), ms);
      }
      function selectType(k) {
        P.sel = P.sel === k ? -1 : k;
        trayEls.forEach((el, j) => el.classList.toggle('sel', j === P.sel));
        if (P.sel >= 0) toast(`${P.types[k].e} seçildi: ipucu bu eşyayı gösterir`);
      }

      // ---- bulma / ıskalama
      function worldFromScreen(sx, sy) { return { x: P.cam.x + sx / P.cam.s, y: P.cam.y + sy / P.cam.s }; }
      function tap(sx, sy) {
        if (P.modal) return;
        const now = performance.now();
        if (now < P.lockUntil) return;
        const w = worldFromScreen(sx, sy);
        let best = null, bestScore = 1;
        for (const o of P.objs) {
          if (o.found) continue;
          const r = Math.max(o.size * 0.55, 16 / P.cam.s);
          const d = Math.hypot(o.x - w.x, o.y - w.y) / r;
          if (d < bestScore) { bestScore = d; best = o; }
        }
        if (best && best.target) found(best, sx, sy); else miss(w);
      }
      function found(o, sx, sy) {
        const now = performance.now();
        o.found = true; o.foundAt = now;
        st.found.push(o.i);
        P.combo = now - P.lastFind < COMBO_WINDOW ? Math.min(P.combo + 1, 5) : 1;
        P.lastFind = now;
        st.score += 100 * P.combo;
        if (P.ring && P.ring.o === o) P.ring = null;
        const k = P.types.findIndex(t => t.e === o.e), t = P.types[k];
        t.left--;
        const el = trayEls[k];
        flyToTray(o.e, sx, sy, el, () => {
          el.querySelector('.ad-n').textContent = t.left || '✓';
          el.setAttribute('aria-label', `${t.e} ${t.left} kaldı`);
          el.classList.toggle('done', !t.left);
          if (!t.left) el.parentElement.scrollTo({ left: 0, behavior: 'smooth' });
          el.classList.add('bump'); setTimeout(() => el.classList.remove('bump'), 180);
        });
        if (!t.left) { sfx('typeDone'); toast(`Tüm ${t.e} bulundu!`); if (P.sel === k) selectType(k); } else sfx('found', P.combo);
        if (L.say && st.found.length < P.total) say(L.say[o.e]);
        persist(); P.dirty = true; updHud();
        if (st.found.length >= P.total) setTimeout(complete, 750);
      }
      function miss(w) {
        const now = performance.now();
        st.misses++;
        P.combo = 0; P.lastFind = 0;
        P.marks.push({ x: w.x, y: w.y, t: now });
        P.missTimes = P.missTimes.filter(t => now - t < 2500); P.missTimes.push(now);
        sfx('miss');
        if (P.missTimes.length >= 4) {
          P.lockUntil = now + 3000; P.missTimes = [];
          const lk = document.createElement('div'); lk.className = 'ad-lockout'; lk.innerHTML = '<span>Çok hızlı tıkladın. 3 saniye bekle</span>';
          stage.appendChild(lk); setTimeout(() => lk.remove(), 3000);
        }
        persist(); P.dirty = true; updHud();
      }
      function flyToTray(emoji, sx, sy, el, done) {
        const rr = root.getBoundingClientRect(), sr = stage.getBoundingClientRect();
        el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
        const er = el.getBoundingClientRect();
        const f = document.createElement('span'); f.className = 'ad-fly'; f.textContent = emoji;
        f.style.left = (sr.left - rr.left + sx - 20) + 'px'; f.style.top = (sr.top - rr.top + sy - 22) + 'px';
        root.appendChild(f);
        const dx = er.left + er.width / 2 - (sr.left + sx), dy = er.top + er.height / 2 - (sr.top + sy);
        requestAnimationFrame(() => { f.style.transform = `translate(${dx}px,${dy}px) scale(.7)`; });
        setTimeout(() => { f.remove(); done(); }, 620);
      }
      function useHint() {
        if (P.modal) return;
        const h = save.hints;
        if (h.n <= 0) { toast('İpucu dolmak üzere, biraz bekle'); return; }
        let cand = P.objs.filter(o => o.target && !o.found && (P.sel < 0 || o.e === P.types[P.sel].e));
        if (!cand.length) cand = P.objs.filter(o => o.target && !o.found);
        if (!cand.length) return;
        const o = cand[Math.floor(Math.random() * cand.length)];
        if (h.n >= HINT_MAX) h.clock = Date.now();
        h.n--; st.hintsUsed++;
        P.ring = { o, t: performance.now() };
        flyTo(o.x, o.y, Math.max(P.cam.s, P.minS * 2.4));
        sfx('hint'); persist(); updHint();
      }

      function complete() {
        if (st.done) return;
        const par = P.total * PAR_PER_ITEM[L.diff];
        const bonus = Math.max(0, Math.round((par * 1.5 - st.time) * 5));
        st.score += bonus;
        let stars = 1;
        if (st.time <= par * 1.6) stars = 2;
        if (st.time <= par && st.hintsUsed <= 2) stars = 3;
        st.done = true; st.cleared = true;
        st.stars = Math.max(st.stars || 0, stars);
        st.best = { time: Math.min((st.best || {}).time || Infinity, st.time), score: Math.max((st.best || {}).score || 0, st.score) };
        persist(); updHud(); sfx('done');
        if (L.say) { sayAt = 0; say(L.say.done); }
        const idx = LEVELS.indexOf(L), next = LEVELS[idx + 1] && !!LEVELS[idx + 1].yb === !!L.yb ? LEVELS[idx + 1] : null;
        P.modal = true;
        const m = document.createElement('div'); m.className = 'ad-modal';
        m.innerHTML = `<div class="ad-card" role="dialog" aria-label="Bölüm tamamlandı">
          <h3 class="ad-display">Bölüm tamamlandı!</h3>
          <div class="ad-bigstars">${'<b>★</b>'.repeat(stars)}${'★'.repeat(3 - stars)}</div>
          <div class="ad-results">
            <div>Süre<b>${fmtTime(st.time)}</b></div><div>Puan<b>${st.score.toLocaleString('tr-TR')}</b></div>
            <div>Hız bonusu<b>+${bonus.toLocaleString('tr-TR')}</b></div><div>İpucu / Hata<b>${st.hintsUsed} / ${st.misses}</b></div>
          </div>
          <p style="margin:0;color:var(--ad-muted);font-size:.85rem">3 yıldız için ${fmtTime(par)} altında bitir ve en fazla 2 ipucu kullan.</p>
          <div class="ad-actions">
            <button class="ad-btn alt" data-m="map">Haritaya dön</button>
            ${next ? `<button class="ad-btn" data-m="next">Sonraki bölüm →</button>` : `<button class="ad-btn" data-m="map">Tüm adayı bitirdin 🎉</button>`}
          </div></div>`;
        root.appendChild(m);
        m.addEventListener('click', e => { const a = e.target.closest('[data-m]'); if (!a) return; if (a.dataset.m === 'next') startLevel(idx + 1); else showMap(); });
      }

      function intro() {
        P.modal = true;
        const m = document.createElement('div'); m.className = 'ad-modal';
        m.innerHTML = `<div class="ad-card ad-intro" role="dialog" aria-label="${L.name}">
          <h3 class="ad-display">${L.name}</h3>
          ${L.intro ? `<p><b>${L.intro}</b></p>` : ''}
          <p>Bu sahnede <b>${P.total}</b> eşya saklı. Alttaki listedeki her eşyayı bul ve üzerine dokun.</p>
          <div class="ad-preview">${L.targets.map(t => `<span title="${t[1]} adet">${t[0]}</span>`).join('')}</div>
          <p>Sürükleyerek gez, tekerlek ya da iki parmakla yakınlaştır. Takılırsan 💡 ipucunu kullan.</p>
          <div class="ad-actions"><button class="ad-btn" data-m="go">Aramaya başla</button></div></div>`;
        root.appendChild(m);
        m.querySelector('[data-m="go"]').addEventListener('click', () => { audio.unlock(); m.remove(); P.modal = false; P.last = performance.now(); root.focus({ preventScroll: true }); if (L.say) say(L.say.start); });
      }

      // ---- giriş olayları
      const ptrs = new Map();
      let drag = null, pinch = null;
      const local = e => { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
      on(stage, 'pointerdown', e => {
        if (e.target.closest('button')) return;
        stage.setPointerCapture(e.pointerId);
        const p = local(e); ptrs.set(e.pointerId, p);
        P.tween = null;
        if (ptrs.size === 1) drag = { sx: p.x, sy: p.y, cx: P.cam.x, cy: P.cam.y, moved: false };
        else if (ptrs.size === 2) {
          const [a, b] = [...ptrs.values()];
          pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: P.cam.s, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
          if (drag) drag.moved = true;
        }
      });
      on(stage, 'pointermove', e => {
        if (!ptrs.has(e.pointerId)) return;
        const p = local(e); ptrs.set(e.pointerId, p);
        if (ptrs.size >= 2 && pinch) {
          const [a, b] = [...ptrs.values()];
          const d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
          P.cam.x -= (mx - pinch.mx) / P.cam.s; P.cam.y -= (my - pinch.my) / P.cam.s;
          pinch.mx = mx; pinch.my = my;
          zoomAt(mx, my, pinch.s * d / pinch.d);
        } else if (drag) {
          const dx = p.x - drag.sx, dy = p.y - drag.sy;
          if (!drag.moved && Math.hypot(dx, dy) > 7) { drag.moved = true; stage.classList.add('dragging'); }
          if (drag.moved) { P.cam.x = drag.cx - dx / P.cam.s; P.cam.y = drag.cy - dy / P.cam.s; clampCam(); P.dirty = true; }
        }
      });
      const up = e => {
        if (!ptrs.has(e.pointerId)) return;
        const p = local(e);
        ptrs.delete(e.pointerId);
        if (ptrs.size < 2) pinch = null;
        if (ptrs.size === 0) {
          if (drag && !drag.moved && e.type === 'pointerup') tap(p.x, p.y);
          drag = null; stage.classList.remove('dragging');
        } else if (ptrs.size === 1) {
          const [q] = [...ptrs.values()]; drag = { sx: q.x, sy: q.y, cx: P.cam.x, cy: P.cam.y, moved: true };
        }
      };
      on(stage, 'pointerup', up); on(stage, 'pointercancel', up);
      on(stage, 'wheel', e => { e.preventDefault(); const p = local(e); P.tween = null; zoomAt(p.x, p.y, P.cam.s * Math.exp(-e.deltaY * 0.0016)); }, { passive: false });
      on(root, 'keydown', e => {
        if (!play || P.modal) return;
        const step = 80 / P.cam.s;
        const k = e.key;
        if (k === '+' || k === '=') zoomAt(P.vw / 2, P.vh / 2, P.cam.s * 1.25);
        else if (k === '-' || k === '_') zoomAt(P.vw / 2, P.vh / 2, P.cam.s / 1.25);
        else if (k === 'ArrowLeft') { P.cam.x -= step; clampCam(); }
        else if (k === 'ArrowRight') { P.cam.x += step; clampCam(); }
        else if (k === 'ArrowUp') { P.cam.y -= step; clampCam(); }
        else if (k === 'ArrowDown') { P.cam.y += step; clampCam(); }
        else if (k === 'h' || k === 'H' || k === 'i' || k === 'İ') useHint();
        else return;
        e.preventDefault(); P.dirty = true;
      });
      root.querySelector('.ad-play').addEventListener('click', e => {
        const b = e.target.closest('[data-act],[data-k]');
        if (!b) return;
        audio.unlock();
        if (b.dataset.k !== undefined) return selectType(+b.dataset.k);
        const a = b.dataset.act;
        if (a === 'map') showMap();
        else if (a === 'sound') { save.sound = !save.sound; persist(); updHud(); }
        else if (a === 'zin') { P.tween = null; zoomAt(P.vw / 2, P.vh / 2, P.cam.s * 1.4); }
        else if (a === 'zout') { P.tween = null; zoomAt(P.vw / 2, P.vh / 2, P.cam.s / 1.4); }
        else if (a === 'hint') useHint();
      });

      // ---- çizim döngüsü
      function frame(now) {
        if (play !== P) return;
        raf = requestAnimationFrame(frame);
        const dt = Math.min(0.25, (now - P.last) / 1000); P.last = now;
        if (!P.modal && !document.hidden && !st.done) {
          const before = Math.floor(st.time); st.time += dt;
          if (Math.floor(st.time) !== before) { updHud(); if (Math.floor(st.time) % 5 === 0) persist(); }
        }
        const h = save.hints;
        if (h.n < HINT_MAX && Date.now() - h.clock >= HINT_RECHARGE) { h.n++; h.clock = Date.now(); persist(); toast('Yeni ipucu hazır 💡'); }
        if (Math.floor(now / 250) !== P.hintTick) { P.hintTick = Math.floor(now / 250); updHint(); }
        if (P.tween) {
          const tw = P.tween, k = clamp((now - tw.t0) / tw.ms, 0, 1), e = 1 - Math.pow(1 - k, 3);
          P.cam.s = tw.from.s + (tw.to.s - tw.from.s) * e; P.cam.x = tw.from.x + (tw.to.x - tw.from.x) * e; P.cam.y = tw.from.y + (tw.to.y - tw.from.y) * e;
          clampCam(); P.dirty = true; if (k >= 1) P.tween = null;
        }
        if (P.ring && now - P.ring.t > 4000) { P.ring = null; P.dirty = true; }
        P.marks = P.marks.filter(m => now - m.t < 600);
        const anim = P.ring || P.marks.length || P.objs.some(o => o.found && now - o.foundAt < 450);
        if (!P.dirty && !anim) return;
        P.dirty = false;
        draw(now);
      }
      function draw(now) {
        const c = P.ctx, cam = P.cam, d = P.dpr;
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.fillStyle = '#0b3b3c'; c.fillRect(0, 0, canvas.width, canvas.height);
        c.setTransform(d * cam.s, 0, 0, d * cam.s, -cam.x * cam.s * d, -cam.y * cam.s * d);
        c.imageSmoothingEnabled = true;
        c.drawImage(P.bg.cv, 0, 0, L.W, L.H);
        const x0 = cam.x - 60, y0 = cam.y - 60, x1 = cam.x + P.vw / cam.s + 60, y1 = cam.y + P.vh / cam.s + 60;
        for (const o of P.objs) {
          if (o.x < x0 || o.x > x1 || o.y < y0 || o.y > y1) continue;
          let sc = 1, al = 1;
          if (o.found) { const k = (now - o.foundAt) / 450; if (k >= 1) continue; sc = 1 + k * 0.8; al = 1 - k; }
          c.globalAlpha = al;
          c.save(); c.translate(o.x, o.y); c.rotate(o.rot); c.scale(sc, sc);
          c.drawImage(sprite(o.e), -o.size / 2, -o.size / 2, o.size, o.size);
          c.restore();
        }
        c.globalAlpha = 1;
        if (P.ring) {
          const o = P.ring.o, k = (now - P.ring.t) / 1000;
          const r = o.size * (0.9 + 0.25 * Math.sin(k * 7));
          c.lineWidth = 5 / cam.s; c.strokeStyle = '#ffc845';
          c.beginPath(); c.arc(o.x, o.y, r, 0, 6.283); c.stroke();
          c.lineWidth = 2.5 / cam.s; c.strokeStyle = '#fff';
          c.beginPath(); c.arc(o.x, o.y, r + 8 / cam.s, 0, 6.283); c.stroke();
        }
        for (const m of P.marks) {
          const k = (now - m.t) / 600, s = 14 / cam.s;
          c.globalAlpha = 1 - k; c.strokeStyle = '#d6453d'; c.lineWidth = 5 / cam.s; c.lineCap = 'round';
          c.beginPath(); c.moveTo(m.x - s, m.y - s); c.lineTo(m.x + s, m.y + s); c.moveTo(m.x + s, m.y - s); c.lineTo(m.x - s, m.y + s); c.stroke();
        }
        c.globalAlpha = 1;
      }

      updHud();
      raf = requestAnimationFrame(frame);
      if (!st.found.length && st.time < 1) intro(); else { toast('Kaldığın yerden devam ediyorsun'); root.focus({ preventScroll: true }); }
    }

    function stopPlay() {
      cancelAnimationFrame(raf);
      if (play) persist();
      play = null;
      while (cleanups.length) cleanups.pop()();
    }

    const onVis = () => { if (play) { play.last = performance.now(); persist(); } };
    document.addEventListener('visibilitychange', onVis);
    // yılbaşı teması açılıp kapanınca sahneyi/haritayı yeniden çiz
    const offXmas = Portal.xmas ? Portal.xmas.onChange(() => {
      if (play) { play.bg = background(play.L); play.dirty = true; } else showMap();
    }) : () => {};

    showMap();
    return {
      destroy() { stopPlay(); offXmas(); document.removeEventListener('visibilitychange', onVis); root.remove(); },
    };
  }

  // ---------------------------------------------------------------- kayıt
  window.__ada = { LEVELS };
  Portal.register({
    slug: 'ada-dedektifi',
    title: 'Ada Dedektifi',
    category: 'sakli-nesne',
    featured: true,
    isNew: true,
    short: `${LEVELS.length} bölüm, ${Math.floor(LEVELS.reduce((s, L) => s + adet(L), 0) / 100) * 100}+ eşya`,
    tags: ['saklı nesne', 'ada', 'bulmaca', 'dikkat', 'tek oyunculu', 'mobil'],
    heroFacts: [`${LEVELS.length} bölüm`, `${Math.floor(LEVELS.reduce((s, L) => s + adet(L), 0) / 100) * 100}+ saklı eşya`, 'İpucu ve kombo', 'Mobilde de oynanır'],
    description: 'Tropik bir adada dedektiflik yap. Kumsaldan mercan resifine, gizli mağaradan şelale vadisine, volkan eteğinden fırtınalı bir deniz fenerine, batık bir gemiden hamam böceklerinin bastığı bir hamama kadar kalabalık sahnelerde saklanan eşyaları bul. Gündem bölümlerinde kurgusal kız grubu Pırıltı\'nın kulisine gir, crush krizini çöz, bilet kuyruğunda bekle ve viral tatlı kafesinde video çek: toplam otuz bölüm. Bölümleri bitirdikçe yeni yerlerin kilidi açılır.',
    howTo: [
      'Haritadan açık bir bölüm seç.',
      'Alttaki listede aranacak eşyalar ve kaç tane kaldığı yazar.',
      'Sahneyi sürükleyerek gez, yakınlaştırıp eşyanın üzerine dokun.',
      'Arka arkaya hızlı bulursan kombo çarpanı (x5\'e kadar) puanını katlar.',
      'Takılırsan 💡 ipucunu kullan. İpuçları her 45 saniyede bir dolar, en fazla 3 tane birikir.',
      'Rastgele tıklama: 2,5 saniyede 4 yanlış tıklama 3 saniyelik bekleme cezası getirir.',
      'Hızlı bitirip az ipucu kullanırsan 3 yıldız alırsın.',
    ],
    controls: [
      ['Fare tıklaması / dokunma', 'Eşyayı seç'],
      ['Sürükle', 'Sahnede gez'],
      ['Fare tekerleği / iki parmak', 'Yakınlaştır, uzaklaştır'],
      ['<kbd>+</kbd> <kbd>−</kbd>', 'Yakınlaştır, uzaklaştır'],
      ['<kbd>←</kbd> <kbd>↑</kbd> <kbd>→</kbd> <kbd>↓</kbd>', 'Sahneyi kaydır'],
      ['<kbd>H</kbd>', 'İpucu kullan'],
      ['Listedeki eşyaya dokun', 'İpucunu o eşyaya yönlendir'],
    ],
    drawCover(canvas) { drawThumb(LEVELS[0], canvas); },
    mount,
  });
})();

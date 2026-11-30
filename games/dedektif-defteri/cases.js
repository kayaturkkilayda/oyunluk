/*
 * Dedektif Defteri — vaka verisi.
 * Her vakada bir şüpheli listesi ve 2-3 kategori daha var (silah, yer, sebep). Her şüpheli her
 * kategoriden tam bir şeyle eşleşir. İpuçlarındaki "f" fonksiyonu ipucunun doğruluğunu sınar;
 * X.g(id, kat) verilen kimlikle eşleşen şüphelinin o kategorideki kimliğini verir.
 * Tek çözüm doğrulaması: node tools/check-puzzles.js
 */
(function (root) {
  'use strict';

  const CASES = [
    // ------------------------------------------------------------------ 1
    {
      id: 'bahce-partisi', title: 'Bahçe Partisi', diff: 'Kolay', target: 3 * 60,
      victim: 'Bay Fesleğen', victimEmoji: '🧓',
      story: 'Bay Fesleğen, her yaz verdiği bahçe partisinde gülleriyle övünüyordu. Gün batarken çardakta yere yığılmış hâlde bulundu. Üç misafir, üç olası silah, üç yer var.',
      cats: [
        { id: 's', name: 'Şüpheli', items: [
          { id: 'bahar', name: 'Bahar Hanım', emoji: '👩‍🦰', info: 'Uzun boylu · yeşil gözlü' },
          { id: 'demir', name: 'Kaptan Demir', emoji: '👨‍✈️', info: 'Kısa boylu · kahverengi gözlü' },
          { id: 'nur', name: 'Profesör Nur', emoji: '👩‍🏫', info: 'Uzun boylu · mavi gözlü' },
        ] },
        { id: 'w', name: 'Silah', items: [
          { id: 'makas', name: 'Bahçe makası', emoji: '✂️', info: 'Orta ağırlıkta · metal' },
          { id: 'saksi', name: 'Ağır saksı', emoji: '🏺', info: 'Ağır · toprak' },
          { id: 'limonata', name: 'Zehirli limonata', emoji: '🍋', info: 'Hafif · cam sürahide' },
        ] },
        { id: 'l', name: 'Yer', items: [
          { id: 'gul', name: 'Gül bahçesi', emoji: '🌹', info: 'Açık hava' },
          { id: 'cardak', name: 'Çardak', emoji: '⛱️', info: 'Açık hava' },
          { id: 'limonluk', name: 'Limonluk', emoji: '🏡', info: 'Kapalı · cam sera' },
        ] },
      ],
      clues: [
        { t: 'Kaptan Demir bütün akşam gül bahçesinden ayrılmadı.', f: X => X.g('demir', 'l') === 'gul' },
        { t: 'Ağır saksı kapalı bir yerdeydi.', f: X => X.g('saksi', 'l') === 'limonluk' },
        { t: 'Bahar Hanım limonatayı hiç sevmez, eline bile almadı.', f: X => X.g('bahar', 'w') !== 'limonata' },
        { t: 'Kısa boylu şüpheli bahçe makasını taşıyordu.', f: X => X.g('demir', 'w') === 'makas' },
      ],
      crime: { t: 'Bay Fesleğen çardakta bulundu.', id: 'cardak' },
      sol: { w: ['saksi', 'makas', 'limonata'], l: ['limonluk', 'gul', 'cardak'] },
    },
    // ------------------------------------------------------------------ 2
    {
      id: 'kutuphane', title: 'Kütüphanede Gece', diff: 'Kolay', target: 4 * 60,
      victim: 'Müdür Kalem', victimEmoji: '👨‍🦳',
      story: 'Kütüphane müdürü Kalem, gece geç saatte binada kalan son kişilerden biriydi. Sabah onu bulan temizlikçi, ceketinde erimiş mum damlaları olduğunu söyledi.',
      cats: [
        { id: 's', name: 'Şüpheli', items: [
          { id: 'sedat', name: 'Kâtip Sedat', emoji: '🧑‍💼', info: 'Uzun boylu · solak' },
          { id: 'leyla', name: 'Yazar Leyla', emoji: '👩‍💻', info: 'Kısa boylu · sağlak' },
          { id: 'hikmet', name: 'Bekçi Hikmet', emoji: '💂', info: 'Kısa boylu · solak' },
        ] },
        { id: 'w', name: 'Silah', items: [
          { id: 'ansiklopedi', name: 'Kalın ansiklopedi', emoji: '📕', info: 'Ağır · kâğıt' },
          { id: 'samdan', name: 'Pirinç şamdan', emoji: '🕯️', info: 'Ağır · metal' },
          { id: 'acacak', name: 'Mektup açacağı', emoji: '🗡️', info: 'Hafif · metal' },
        ] },
        { id: 'l', name: 'Yer', items: [
          { id: 'salon', name: 'Okuma salonu', emoji: '📖', info: 'Zemin kat' },
          { id: 'nadir', name: 'Nadir eserler odası', emoji: '📜', info: 'Zemin kat' },
          { id: 'cati', name: 'Çatı katı', emoji: '🪜', info: 'Üst kat' },
        ] },
      ],
      clues: [
        { t: 'Bekçi Hikmet metal hiçbir şeye dokunmadı.', f: X => X.g('hikmet', 'w') === 'ansiklopedi' },
        { t: 'Mektup açacağını taşıyan kişi okuma salonundaydı.', f: X => X.g('acacak', 'l') === 'salon' },
        { t: 'Uzun boylu şüpheli üst kattaydı.', f: X => X.g('sedat', 'l') === 'cati' },
        { t: 'Kalın ansiklopedi çatı katında değildi.', f: X => X.g('ansiklopedi', 'l') !== 'cati' },
      ],
      crime: { t: 'Müdürün ceketindeki mum damlaları, silahın pirinç şamdan olduğunu gösteriyor.', id: 'samdan' },
      sol: { w: ['samdan', 'acacak', 'ansiklopedi'], l: ['cati', 'salon', 'nadir'] },
    },
    // ------------------------------------------------------------------ 3
    {
      id: 'kayak-evi', title: 'Kayak Evi', diff: 'Orta', target: 7 * 60,
      victim: 'Bay Kartopu', victimEmoji: '🧔',
      story: 'Kar fırtınası yüzünden yolu kapanan dağ evinde dört misafir ve ev sahibi Bay Kartopu mahsur kaldı. Gece yarısı Bay Kartopu saunada bulundu.',
      cats: [
        { id: 's', name: 'Şüpheli', items: [
          { id: 'arda', name: 'Kayakçı Arda', emoji: '⛷️', info: 'Uzun boylu · mavi gözlü' },
          { id: 'sila', name: 'Doktor Sıla', emoji: '👩‍⚕️', info: 'Kısa boylu · kahverengi gözlü' },
          { id: 'turan', name: 'Şef Turan', emoji: '👨‍🍳', info: 'Uzun boylu · kahverengi gözlü' },
          { id: 'mina', name: 'Fotoğrafçı Mina', emoji: '👩‍🦱', info: 'Kısa boylu · mavi gözlü' },
        ] },
        { id: 'w', name: 'Silah', items: [
          { id: 'baton', name: 'Kayak batonu', emoji: '🎿', info: 'Hafif · metal' },
          { id: 'termos', name: 'Zehirli termos', emoji: '🧉', info: 'Hafif' },
          { id: 'buz', name: 'Buz kıracağı', emoji: '⛏️', info: 'Ağır · metal' },
          { id: 'odun', name: 'Şömine odunu', emoji: '🪵', info: 'Ağır · ahşap' },
        ] },
        { id: 'l', name: 'Yer', items: [
          { id: 'somine', name: 'Şömine başı', emoji: '🔥', info: 'İçeride' },
          { id: 'sauna', name: 'Sauna', emoji: '🧖', info: 'İçeride' },
          { id: 'teleferik', name: 'Teleferik istasyonu', emoji: '🚡', info: 'Dışarıda' },
          { id: 'balkon', name: 'Karlı balkon', emoji: '🏔️', info: 'Dışarıda' },
        ] },
      ],
      clues: [
        { t: 'Şef Turan şöminenin başından hiç kalkmadı.', f: X => X.g('turan', 'l') === 'somine' },
        { t: 'Kısa boylu iki şüphelinin ikisi de dışarıdaydı.', f: X => ['teleferik', 'balkon'].includes(X.g('sila', 'l')) && ['teleferik', 'balkon'].includes(X.g('mina', 'l')) },
        { t: 'Mavi gözlü kadın buz kıracağını taşıyordu.', f: X => X.g('mina', 'w') === 'buz' },
        { t: 'Kayak batonu teleferik istasyonundaydı.', f: X => X.g('baton', 'l') === 'teleferik' },
        { t: 'Kayakçı Arda şömine odununu eline bile almadı.', f: X => X.g('arda', 'w') !== 'odun' },
      ],
      crime: { t: 'Bay Kartopu saunada bulundu.', id: 'sauna' },
      sol: { w: ['termos', 'baton', 'odun', 'buz'], l: ['sauna', 'teleferik', 'somine', 'balkon'] },
    },
    // ------------------------------------------------------------------ 4
    {
      id: 'gece-treni', title: 'Gece Treni', diff: 'Zor', target: 10 * 60,
      victim: 'Bay Raylı', victimEmoji: '🎩',
      story: 'Dört vagonlu gece treni karlı ovada ilerlerken zengin yolcu Bay Raylı ortadan kayboldu. Sabaha karşı yataklı vagonda bulundu. Vagonlar önden arkaya: lokomotif, yemekli vagon, yataklı vagon, bagaj vagonu.',
      cats: [
        { id: 's', name: 'Şüpheli', items: [
          { id: 'vadi', name: 'Kont Vadi', emoji: '🤵', info: 'Uzun boylu · solak' },
          { id: 'aysil', name: 'Sanatçı Ayşıl', emoji: '👩‍🎤', info: 'Uzun boylu · sağlak' },
          { id: 'riza', name: 'Kondüktör Rıza', emoji: '🧑‍✈️', info: 'Kısa boylu · sağlak' },
          { id: 'pelin', name: 'Gazeteci Pelin', emoji: '👩‍💼', info: 'Kısa boylu · solak' },
        ] },
        { id: 'w', name: 'Silah', items: [
          { id: 'semsiye', name: 'Sivri şemsiye', emoji: '☂️', info: 'Hafif' },
          { id: 'zincir', name: 'Fren zinciri', emoji: '⛓️', info: 'Ağır · metal' },
          { id: 'kahve', name: 'Acı kahve', emoji: '☕', info: 'Hafif · zehirli' },
          { id: 'bavul', name: 'Deri bavul', emoji: '🧳', info: 'Ağır' },
        ] },
        { id: 'l', name: 'Yer', items: [
          { id: 'lokomotif', name: 'Lokomotif', emoji: '🚂', info: '1. vagon (en önde)' },
          { id: 'yemekli', name: 'Yemekli vagon', emoji: '🍽️', info: '2. vagon' },
          { id: 'yatakli', name: 'Yataklı vagon', emoji: '🛏️', info: '3. vagon' },
          { id: 'bagaj', name: 'Bagaj vagonu', emoji: '📦', info: '4. vagon (en arkada)' },
        ] },
      ],
      clues: [
        { t: 'Kondüktör Rıza ya lokomotifteydi ya da bagaj vagonunda.', f: X => ['lokomotif', 'bagaj'].includes(X.g('riza', 'l')) },
        { t: 'Solak iki şüpheliden biri ağır bir şey taşıyordu, öteki hafif bir şey.', f: X => ['zincir', 'bavul'].includes(X.g('vadi', 'w')) !== ['zincir', 'bavul'].includes(X.g('pelin', 'w')) },
        { t: 'Acı kahve, sivri şemsiyenin bulunduğu vagonun hemen önündeki vagondaydı.', f: X => X.pos(X.g('kahve', 'l')) === X.pos(X.g('semsiye', 'l')) - 1 },
        { t: 'Sanatçı Ayşıl ağır hiçbir şey kaldıramaz.', f: X => !['zincir', 'bavul'].includes(X.g('aysil', 'w')) },
        { t: 'Deri bavul trenin en arka vagonundaydı.', f: X => X.g('bavul', 'l') === 'bagaj' },
        { t: 'Gazeteci Pelin, Kont Vadi\'den daha arkadaki bir vagondaydı.', f: X => X.pos(X.g('pelin', 'l')) > X.pos(X.g('vadi', 'l')) },
        { t: 'Kont Vadi şemsiyesini istasyonda unutmuştu.', f: X => X.g('vadi', 'w') !== 'semsiye' },
        { t: 'Fren zinciri kondüktörün elindeydi.', f: X => X.g('riza', 'w') === 'zincir' },
      ],
      crime: { t: 'Bay Raylı yataklı vagonda bulundu.', id: 'yatakli' },
      order: { l: ['lokomotif', 'yemekli', 'yatakli', 'bagaj'] },
      sol: { w: ['kahve', 'semsiye', 'zincir', 'bavul'], l: ['yemekli', 'yatakli', 'lokomotif', 'bagaj'] },
    },
    // ------------------------------------------------------------------ 5
    {
      id: 'yilbasi-gecesi', title: 'Yılbaşı Gecesi', diff: 'Uzman', target: 14 * 60, yb: true,
      victim: 'Bay Çıngırak', victimEmoji: '🔔',
      story: 'Bay Çıngırak\'ın kostümlü yılbaşı partisinde saat on ikiyi vurduğunda ışıklar söndü. Işıklar yandığında ev sahibi çam ağacının dibinde yatıyordu. Bu kez silah ve yerin yanında sebebi de bulmalısın.',
      cats: [
        { id: 's', name: 'Şüpheli', items: [
          { id: 'kenan', name: 'Noel Baba Kılıklı Kenan', emoji: '🎅', info: 'Uzun boylu · gözlüklü' },
          { id: 'kristal', name: 'Bayan Kristal', emoji: '👸', info: 'Uzun boylu · gözlüksüz' },
          { id: 'efe', name: 'Elf Kostümlü Efe', emoji: '🧝', info: 'Kısa boylu · gözlüklü' },
          { id: 'sumbul', name: 'Sümbül Teyze', emoji: '👵', info: 'Kısa boylu · gözlüksüz' },
        ] },
        { id: 'w', name: 'Silah', items: [
          { id: 'kurabiye', name: 'Zehirli kurabiye', emoji: '🍪', info: 'Hafif' },
          { id: 'isik', name: 'Işık zinciri', emoji: '💡', info: 'Hafif' },
          { id: 'kizak', name: 'Ahşap kızak', emoji: '🛷', info: 'Ağır · ahşap' },
          { id: 'kure', name: 'Kar küresi', emoji: '🔮', info: 'Ağır · cam' },
        ] },
        { id: 'l', name: 'Yer', items: [
          { id: 'agac', name: 'Çam ağacının dibi', emoji: '🎄', info: 'İçeride' },
          { id: 'mutfak', name: 'Mutfak', emoji: '🍳', info: 'İçeride' },
          { id: 'bahce', name: 'Karlı bahçe', emoji: '⛄', info: 'Dışarıda' },
          { id: 'cati', name: 'Çatı', emoji: '🏠', info: 'Dışarıda' },
        ] },
        { id: 'm', name: 'Sebep', items: [
          { id: 'miras', name: 'Miras', emoji: '💰', info: 'Vasiyette adı geçiyor' },
          { id: 'kiskanclik', name: 'Kıskançlık', emoji: '💔', info: 'Eski bir aşk' },
          { id: 'intikam', name: 'İntikam', emoji: '😠', info: 'Yıllar önceki bir kavga' },
          { id: 'tarif', name: 'Gizli tarif', emoji: '📜', info: 'Ünlü yılbaşı pastası' },
        ] },
      ],
      clues: [
        { t: 'Zehirli kurabiyeyi hazırlayan kişi gizli tarifin peşindeydi.', f: X => X.g('kurabiye', 'm') === 'tarif' },
        { t: 'Gözlüklü iki kişiden biri çatıdaydı, öteki karlı bahçede.', f: X => [X.g('kenan', 'l'), X.g('efe', 'l')].sort().join() === 'bahce,cati' },
        { t: 'Ahşap kızak dışarıdaydı ama çatıda değildi.', f: X => X.g('kizak', 'l') === 'bahce' },
        { t: 'Elf Kostümlü Efe ağır bir şey taşıyordu.', f: X => ['kizak', 'kure'].includes(X.g('efe', 'w')) },
        { t: 'Miras için gelen kişi uzun boyluydu.', f: X => ['kenan', 'kristal'].includes(X.g('miras', 's')) },
        { t: 'Işık zinciri çatıdaki kişinin elindeydi.', f: X => X.g('isik', 'l') === 'cati' },
        { t: 'Kıskançlık duyan kişi içerideydi.', f: X => ['agac', 'mutfak'].includes(X.g('kiskanclik', 'l')) },
        { t: 'Sümbül Teyze ne kıskançtı ne de mirasın peşindeydi.', f: X => !['kiskanclik', 'miras'].includes(X.g('sumbul', 'm')) },
        { t: 'İntikam peşindeki kişi dışarıdaydı.', f: X => ['bahce', 'cati'].includes(X.g('intikam', 'l')) },
        { t: 'Bayan Kristal mutfağa hiç girmedi.', f: X => X.g('kristal', 'l') !== 'mutfak' },
      ],
      crime: { t: 'Bay Çıngırak çam ağacının dibinde bulundu.', id: 'agac' },
      sol: { w: ['isik', 'kure', 'kizak', 'kurabiye'], l: ['cati', 'agac', 'bahce', 'mutfak'], m: ['miras', 'kiskanclik', 'intikam', 'tarif'] },
    },
  ];

  // ------------------------------------------------------------------ yardımcılar
  // sol: { kat: [şüpheli sırasına göre kimlikler] } -> X yardımcısı
  function helper(C, sol) {
    const sus = C.cats[0].items.map(i => i.id);
    const cat = {}; C.cats.forEach(k => k.items.forEach(i => { cat[i.id] = k.id; }));
    const whoOf = id => cat[id] === 's' ? sus.indexOf(id) : sol[cat[id]].indexOf(id);
    return {
      g(id, k) { const s = whoOf(id); return k === 's' ? sus[s] : sol[k][s]; },
      pos(id) { const k = cat[id]; return (C.order && C.order[k] ? C.order[k] : C.cats.find(x => x.id === k).items.map(i => i.id)).indexOf(id); },
    };
  }
  function perms(a) { return a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p])); }
  function solve(C, limit = 5) {
    const others = C.cats.slice(1), out = [];
    const P = others.map(k => perms(k.items.map(i => i.id)));
    (function rec(i, sol) {
      if (out.length >= limit) return;
      if (i === others.length) { const X = helper(C, sol); if (C.clues.every(c => c.f(X))) out.push(JSON.parse(JSON.stringify(sol))); return; }
      for (const p of P[i]) { sol[others[i].id] = p; rec(i + 1, sol); }
      delete sol[others[i].id];
    })(0, {});
    return out;
  }
  // suçlu: suç kanıtının (yer ya da silah) eşleştiği şüpheli
  function culprit(C) { return helper(C, C.sol).g(C.crime.id, 's'); }

  root.DedektifData = { CASES, helper, solve, culprit };
})(typeof window !== 'undefined' ? window : globalThis);

/* Ters Ses — odayı kuranın tarayıcısında oda yedeği (IndexedDB): sayfa yenilense ya da kapansa da oda, kelimeler
 * ve sesler kaybolmaz. Bir günden eski odalar silinir. Depolama kapalıysa işlemler sessizce atlanır. */
(function () {
  'use strict';
  const OMUR = 24 * 3600 * 1000;
  let acik = null;
  function db() {
    if (!acik) acik = new Promise((coz, red) => {
      const r = indexedDB.open('oyunluk-ters-ses', 1);
      r.onupgradeneeded = () => { r.result.createObjectStore('oda'); r.result.createObjectStore('ses'); };
      r.onsuccess = () => coz(r.result);
      r.onerror = () => red(r.error);
    });
    return acik;
  }
  /** Bir işlem yapar; f(depo) bir istek döndürürse sonucu verir. */
  async function is(ad, kip, f) {
    try {
      const d = await db();
      return await new Promise((coz, red) => {
        const t = d.transaction(ad, kip), r = f(t.objectStore(ad));
        t.oncomplete = () => coz(r ? r.result : true);
        t.onerror = t.onabort = () => red(t.error);
      });
    } catch (e) { return null; }
  }
  const aralik = kod => IDBKeyRange.bound(kod + '|', kod + '|\uffff');
  const depo = {
    durumYaz: (kod, o) => is('oda', 'readwrite', s => s.put(Object.assign({ kod, t: Date.now() }, o), kod)),
    sesYaz: (kod, id, ses) => is('ses', 'readwrite', s => s.put({ id, ses }, kod + '|' + id)),
    sesSil: (kod, id) => is('ses', 'readwrite', s => s.delete(id ? kod + '|' + id : aralik(kod))),
    async sil(kod) { await is('oda', 'readwrite', s => s.delete(kod)); await depo.sesSil(kod); },
    async oku(kod) {
      const o = await is('oda', 'readonly', s => s.get(kod));
      if (!o || Date.now() - o.t > OMUR) return null;
      o.sesler = (await is('ses', 'readonly', s => s.getAll(aralik(kod)))) || [];
      return o;
    },
    /** Son kurulan oda ya da null; eskiyenleri siler. */
    async sonOda() {
      const hepsi = (await is('oda', 'readonly', s => s.getAll())) || [];
      for (const o of hepsi) if (Date.now() - o.t > OMUR) await depo.sil(o.kod);
      const o = hepsi.filter(x => Date.now() - x.t <= OMUR).sort((a, b) => b.t - a.t)[0];
      return o ? { kod: o.kod, faz: o.d.faz, mod: o.d.mod } : null;
    },
  };
  window.TersSes.depo = depo;
})();

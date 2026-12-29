/* Ters Ses — çevrimiçi oda.
 * Mesajlar herkese açık MQTT aktarıcılarından geçer (GitHub Pages'te sunucu yok). Aktarıcı içeriği göremesin diye
 * her mesaj, oda kodundan türetilen anahtarla şifrelenir (AES-GCM); konu adı da kodun özetidir.
 * Odayı kuranın sayfası sunucudur (kural, puan, sesler onda durur) ve durumu 3 saniyede bir yeniden yollar;
 * kopup dönen oyuncu kaldığı yerden sürer. Kuran da kendi odasına sıradan bir oyuncu gibi bağlanır. */
(function () {
  'use strict';
  const T = window.TersSes;
  const MQTT_URL = window.TS_MQTT_URL || 'https://cdn.jsdelivr.net/npm/mqtt@5.10.1/dist/mqtt.min.js';
  const AKTARICI = window.TS_BROKERS || ['wss://broker.hivemq.com:8884/mqtt', 'wss://broker.emqx.io:8084/mqtt'];
  const HARF = 'ABCDEFGHJKLMNPRSTUVYZ', KOD = 6, PARCA = 20000, EN_BUYUK = 400000;
  const EN_COK_KISI = 12, KOPUK_MS = 20000, DURT_MS = 5000;

  const rasgele = n => Array.from(crypto.getRandomValues(new Uint32Array(n)), v => HARF[v % HARF.length]).join('');
  const kodTemizle = s => String(s || '').toLocaleUpperCase('tr').replace(/[İI]/g, '').replace(/[^A-Z]/g, '').slice(0, KOD);

  let lib = null;
  function mqttYukle() {
    if (window.mqtt) return Promise.resolve(window.mqtt);
    if (!lib) lib = new Promise((coz, red) => {
      const s = document.createElement('script');
      s.src = MQTT_URL; s.async = true;
      s.onload = () => coz(window.mqtt);
      s.onerror = () => { lib = null; red(new Error('mqtt yüklenemedi')); };
      document.head.appendChild(s);
    });
    return lib;
  }

  async function sifre(kod) {
    const enc = new TextEncoder(), dec = new TextDecoder();
    const ham = await crypto.subtle.importKey('raw', enc.encode(kod), 'PBKDF2', false, ['deriveBits']);
    const bit = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('oyunluk-ters-ses'), iterations: 200000 }, ham, 384));
    const key = await crypto.subtle.importKey('raw', bit.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']);
    return {
      konu: 'oyunluk/ters-ses/v1/' + Array.from(bit.slice(32), b => b.toString(16).padStart(2, '0')).join(''),
      async kapa(o) {
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(o))));
        const out = new Uint8Array(12 + c.length); out.set(iv); out.set(c, 12); return out;
      },
      async ac(b) { b = new Uint8Array(b); return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, key, b.slice(12)))); },
    };
  }

  /** Bir aktarıcıya bağlanır. Büyük mesajları parçalar, karşıda birleştirir. */
  async function hat(url, s, dinle, yaz, al) {
    const m = await mqttYukle();
    const cl = m.connect(url, { clientId: 'oyunluk-' + rasgele(12), clean: true, connectTimeout: 7000, reconnectPeriod: 2000, keepalive: 20 });
    cl.on('error', () => { /* yeniden dener */ });
    await new Promise((coz, red) => {
      const z = setTimeout(() => { cl.end(true); red(new Error('aktarıcı yok')); }, 8000);
      cl.once('connect', () => cl.subscribe(s.konu + dinle, { qos: 1 }, e => { clearTimeout(z); if (e) { cl.end(true); red(e); } else coz(); }));
    });
    const yarim = new Map();
    cl.on('message', async (_, b) => {
      let p; try { p = await s.ac(b); } catch (e) { return; } // başka oda ya da bozuk mesaj
      if (!p || typeof p.d !== 'string' || !(p.n > 0 && p.n <= EN_BUYUK / PARCA) || !(p.k >= 0 && p.k < p.n)) return;
      const y = yarim.get(p.i) || { d: [], say: 0 };
      if (y.d[p.k] === undefined) { y.d[p.k] = p.d; y.say++; }
      if (y.say < p.n) { yarim.set(p.i, y); if (yarim.size > 40) yarim.delete(yarim.keys().next().value); return; }
      yarim.delete(p.i);
      let o; try { o = JSON.parse(y.d.join('')); } catch (e) { return; }
      if (o && typeof o === 'object') al(o);
    });
    return {
      async yolla(o) {
        const t = JSON.stringify(o), n = Math.ceil(t.length / PARCA), i = rasgele(8);
        for (let k = 0; k < n; k++) { const b = await s.kapa({ i, n, k, d: t.slice(k * PARCA, (k + 1) * PARCA) }); if (cl.connected) cl.publish(s.konu + yaz, b, { qos: 1 }); }
      },
      kapat() { cl.end(); },
    };
  }

  /** Oyun şu an bu oyuncuyu mu bekliyor? */
  function bekleniyor(d, o) {
    if (!o.bagli) return false;
    return d.faz === 'sor' ? o.id === d.soran : d.faz === 'tahmin' ? o.id !== d.soran && !d.cevaplayan.includes(o.id) : d.faz === 'sonuc' && o.kuran;
  }

  // ---------- sunucu (odayı kuranın sayfasında) ----------
  function sunucu(yayinla) {
    const d = { v: 1, faz: 'lobi', oyuncu: [], no: 0, tur: 0, soran: null, sesId: null, cevaplayan: [], kelime: null, sonuc: null };
    const sesler = new Map(), son = new Map(), sonSes = new Map(), sonDurt = new Map();
    let kelime = '', cevap = [], sira = -1;
    const bul = id => d.oyuncu.find(o => o.id === id);
    const yay = () => { d.v++; yayinla({ t: 'durum', d }); };
    const metin = (x, n) => String(x == null ? '' : x).trim().slice(0, n);
    const sesMi = x => typeof x === 'string' && x.length > 100 && x.length < EN_BUYUK - 1000;

    function siradaki() { // bağlı olan bir sonraki oyuncu sorar
      for (let i = 1; i <= d.oyuncu.length; i++) { const o = d.oyuncu[(sira + i) % d.oyuncu.length]; if (o.bagli) { sira = (sira + i) % d.oyuncu.length; return o.id; } }
      return d.oyuncu[0].id;
    }
    function turBasla() { sesler.clear(); sonSes.clear(); cevap = []; kelime = ''; Object.assign(d, { faz: 'sor', soran: siradaki(), sesId: null, cevaplayan: [], kelime: null, sonuc: null }); yay(); }
    function basla() {
      const n = d.oyuncu.filter(o => o.bagli).length;
      if (n < 2) return;
      d.oyuncu.forEach(o => { o.puan = 0; }); sira = -1;
      d.no = 0; d.tur = n * (n === 2 ? 3 : n === 3 ? 2 : 1); turBasla();
    }
    function ac() {
      T.puanla(cevap).forEach(c => { const o = bul(c.id); if (o) o.puan += c.puan; });
      Object.assign(d, { faz: 'sonuc', kelime, sonuc: cevap }); yay();
    }
    function tamamMi() {
      if (d.faz === 'tahmin' && cevap.length && d.oyuncu.every(o => o.id === d.soran || !o.bagli || d.cevaplayan.includes(o.id))) ac();
    }
    function al(m, kuran) {
      const id = metin(m.id, 20); if (!id) return;
      let o = bul(id);
      if (m.t === 'gir') {
        if (!o) {
          if (d.oyuncu.length >= EN_COK_KISI) { yayinla({ t: 'dolu', id }); return; }
          o = { id, ad: metin(m.ad, 14) || `${d.oyuncu.length + 1}. oyuncu`, puan: 0, bagli: true, kuran: !!kuran };
          d.oyuncu.push(o);
        }
        son.set(id, Date.now()); o.bagli = true; yay(); return;
      }
      if (!o) return;
      son.set(id, Date.now());
      if (!o.bagli) { o.bagli = true; yay(); }
      if (m.t === 'cik') { if (d.faz === 'lobi') d.oyuncu = d.oyuncu.filter(x => x !== o); else o.bagli = false; son.delete(id); yay(); kontrol(); }
      else if (m.t === 'soru' && d.faz === 'sor' && id === d.soran && m.no === d.no && T.sade(metin(m.kelime, 40)) && sesMi(m.ses)) {
        kelime = metin(m.kelime, 40); d.sesId = 's' + d.no + rasgele(4); sesler.set(d.sesId, m.ses); d.faz = 'tahmin'; yay();
      } else if (m.t === 'cevap' && d.faz === 'tahmin' && id !== d.soran && m.no === d.no && !d.cevaplayan.includes(id)) {
        const yazi = metin(m.yazi, 40), c = { id, yazi, yakin: T.yakinlik(yazi, kelime), sesId: null, puan: 0 };
        if (sesMi(m.ses)) { c.sesId = 'c' + d.no + rasgele(4); sesler.set(c.sesId, m.ses); }
        cevap.push(c); d.cevaplayan.push(id); yay(); tamamMi();
      } else if (m.t === 'ses' && sesler.has(m.ses)) {
        // aynı sesi birkaç kişi birden isterse tek yayın yeter
        if (Date.now() - (sonSes.get(m.ses) || 0) < 1500) return;
        sonSes.set(m.ses, Date.now()); yayinla({ t: 'ses', sesId: m.ses, ses: sesler.get(m.ses) });
      } else if (m.t === 'durt') {
        // yalnızca gerçekten beklenen kişi dürtülür, aynı kişi aynı kişiyi 5 saniyede bir dürtebilir
        const h = bul(m.kime), k = id + '>' + m.kime;
        if (!h || h === o || !bekleniyor(d, h) || Date.now() - (sonDurt.get(k) || 0) < DURT_MS - 700) return; // ağ gecikmesi için pay
        sonDurt.set(k, Date.now()); yayinla({ t: 'durt', kime: h.id, ad: o.ad });
      } else if (kuran && m.t === 'basla' && (d.faz === 'lobi' || d.faz === 'final')) basla();
      else if (kuran && m.t === 'ac' && d.faz === 'tahmin') ac();
      else if (kuran && m.t === 'atla' && d.faz === 'sor') turBasla();
      else if (kuran && m.t === 'sonraki' && d.faz === 'sonuc') { d.no++; if (d.no >= d.tur) { d.faz = 'final'; yay(); } else turBasla(); }
    }
    function kontrol() {
      d.oyuncu.forEach(o => { if (!o.kuran && o.bagli && Date.now() - (son.get(o.id) || 0) > KOPUK_MS) o.bagli = false; });
      const s = bul(d.soran);
      if (d.faz === 'sor' && s && !s.bagli) { turBasla(); return; }
      tamamMi();
    }
    const z = setInterval(() => { kontrol(); yay(); }, 3000);
    return { al, kapat() { clearInterval(z); yayinla({ t: 'kapandi' }); } };
  }

  // ---------- dışa açılan ----------
  const ULASMADI = 'Bağlantı sunucusuna ulaşılamadı. İnternetini kontrol edip tekrar dene.';

  /** Oda kurar: { kod, yolla(mesaj), kapat() }. Sunucudan gelen her mesaj dinle(m) ile verilir. */
  async function kur(dinle) {
    const kod = rasgele(KOD), s = await sifre(kod);
    let srv = null;
    const hatlar = (await Promise.all(AKTARICI.map(u => hat(u, s, '/k', '/o', m => { if (srv) srv.al(m, false); }).catch(() => null)))).filter(Boolean);
    if (!hatlar.length) throw new Error(ULASMADI);
    // kuranın kendi ekranı da mesajın kopyasını alır, sunucunun nesnesini değil
    srv = sunucu(m => { hatlar.forEach(h => h.yolla(m)); const k = JSON.parse(JSON.stringify(m)); setTimeout(() => dinle(k), 0); });
    return { kod, kuran: true, yolla: m => srv.al(m, true), kapat() { srv.kapat(); setTimeout(() => hatlar.forEach(h => h.kapat()), 500); } };
  }

  /** Odaya katılır; bütün aktarıcıları dener, odayı kuranı ilk duyduğu yol kalır. */
  async function katil(kod, giris, dinle) {
    kod = kodTemizle(kod);
    if (kod.length !== KOD) throw new Error(`Oda kodu ${KOD} harftir.`);
    const s = await sifre(kod), acik = [];
    let secilen = null, bitti = false, bagli = 0;
    return new Promise((coz, red) => {
      const birak = h => { acik.filter(x => x !== h).forEach(x => x.kapat()); };
      const pes = e => { if (secilen || bitti) return; bitti = true; clearInterval(tekrar); clearTimeout(sure); birak(null); red(new Error(e)); };
      const tekrar = setInterval(() => acik.forEach(h => h.yolla(giris)), 1500);
      const sure = setTimeout(() => pes(bagli ? 'Bu kodla açık bir oda bulunamadı. Kodu kontrol et.' : ULASMADI), 14000);
      let kalan = AKTARICI.length;
      AKTARICI.forEach(u => {
        let h = null;
        hat(u, s, '/o', '/k', m => {
          if (bitti) return;
          if (!secilen) {
            if (m.t === 'dolu' && m.id === giris.id) { pes(`Oda dolu, en çok ${EN_COK_KISI} kişi girebilir.`); return; }
            if (m.t !== 'durum' || !h || !m.d.oyuncu.some(o => o.id === giris.id)) return;
            secilen = h; clearInterval(tekrar); clearTimeout(sure); birak(h);
            coz({ kod, kuran: false, yolla: x => h.yolla(x), async kapat() { bitti = true; await h.yolla({ t: 'cik', id: giris.id }); h.kapat(); } });
          }
          if (secilen === h) dinle(m);
        }).then(x => {
          if (secilen || bitti) { x.kapat(); return; }
          h = x; acik.push(x); bagli++; x.yolla(giris);
        }).catch(() => 0).then(() => { if (--kalan === 0 && !bagli) pes(ULASMADI); });
      });
    });
  }

  T.oda = { kur, katil, bekleniyor, DURT_MS, kodTemizle, KOD, EN_COK_KISI, kimlik: () => rasgele(10) };
})();

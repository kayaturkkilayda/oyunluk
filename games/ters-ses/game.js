/* Ters Ses — ters çalan kelimeyi dinle, taklit et, taklidini düz dinleyip doğrusunu bul. */
(function () {
  'use strict';
  const T = window.TersSes;
  const TUR = 5, EN_COK_KISI = 8, EN_AZ_YAKIN = 0.4, EN_COK = TUR * 3;
  const SEV = { kolay: ['Kolay', 'Kısa kelimeler'], orta: ['Orta', 'Daha uzun kelimeler'], zor: ['Zor', 'En uzun adlar'] };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const karistir = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const tersYazi = w => [...w.toLocaleLowerCase('tr')].reverse().join('');
  const yildiz = p => p >= 12 ? 3 : p >= 8 ? 2 : p >= 3 ? 1 : 0;
  const yildizHTML = n => `<span class="ts-stars" aria-label="${n} yıldız">${[0, 1, 2].map(i => i < n ? '<b>★</b>' : '★').join('')}</span>`;

  function uzaklik(a, b) {
    let r = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) { const s = [i]; for (let j = 1; j <= b.length; j++) s[j] = Math.min(r[j] + 1, s[j - 1] + 1, r[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); r = s; }
    return r[b.length];
  }
  // Okunduğu gibi yazılan yabancı adlar da sayılsın: Shakira/Şakira, Matrix/Matriks
  const okunus = s => T.sade(s).replace(/x/g, 'ks').replace(/sh/g, 's').replace(/w/g, 'v').replace(/(.)\1/g, '$1');
  /** Küçük yazım hatalarını kabul eder. */
  function dogruMu(yazilan, kelime) {
    const a = okunus(yazilan), b = okunus(kelime);
    return !!a && uzaklik(a, b) <= (b.length >= 10 ? 2 : b.length >= 5 ? 1 : 0);
  }

  /** Tahminin kelimeye yakınlığı, 0..1. Doğru sayılan tahmin tam 1 olur. */
  function yakinlik(yazilan, kelime) {
    const a = okunus(yazilan), b = okunus(kelime);
    if (!a) return 0;
    if (dogruMu(yazilan, kelime)) return 1;
    return Math.min(.99, Math.max(0, 1 - uzaklik(a, b) / Math.max(a.length, b.length)));
  }

  /** En yakın tahminlere puan yazar ve yakından uzağa sıralar: doğru 2, kimse bilemezse en yakın 1. */
  function puanla(cevap) {
    const en = Math.max(0, ...cevap.map(c => c.yakin)), kazanc = en === 1 ? 2 : en >= EN_AZ_YAKIN ? 1 : 0;
    cevap.forEach(c => { c.puan = c.yakin === en ? kazanc : 0; });
    return cevap.sort((x, y) => y.yakin - x.yakin);
  }

  const MAKARA = '<svg class="ts-reel" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18"/><g>' +
    [0, 60, 120, 180, 240, 300].map(a => `<rect x="18" y="6" width="4" height="7" rx="1" transform="rotate(${a} 20 20)"/>`).join('') + '</g></svg>';

  function mount(root, api) {
    const ses = T.motor(), KEY = api.gameStoreKey;
    const kayit = Object.assign({ en: {}, son: {}, deste: 'unlu' }, api.store.get(KEY, {}));
    const sakla = () => api.store.set(KEY, kayit);
    const el = document.createElement('div');
    el.className = 'ts-root';
    root.appendChild(el);
    const $ = s => el.querySelector(s);
    let ekran = 0;      // her ekran değişiminde artar; eski ekranın geciken işleri bununla elenir
    let olu = false;

    function goster(html, sinif = '') {
      ses.iptal(); ekran++;
      el.innerHTML = `<div class="ts-screen ${sinif}">${html}</div>`;
      return ekran;
    }
    const bagla = (s, f) => { const b = $(s); if (b) b.addEventListener('click', f); };
    const ust = (orta, sag) => `<header class="ts-top"><button class="ts-back" type="button" aria-label="Menüye dön">←</button><span>${orta}</span><span class="ts-score">${sag}</span></header>`;

    // ---------- kaset ----------
    const kasetHTML = etiket => `<div class="ts-tape"><div class="ts-label">${etiket}</div>
      <div class="ts-window">${MAKARA}<canvas width="480" height="120" aria-hidden="true"></canvas>${MAKARA}</div>
      <p class="ts-status" role="status"></p></div>`;
    const durum = (t, hata) => { const s = $('.ts-status'); if (s) { s.textContent = t; s.classList.toggle('bad', !!hata); } };

    function dalga(buf, p, geri) {
      const cv = $('.ts-window canvas'); if (!cv) return;
      const g = cv.getContext('2d'), W = cv.width, H = cv.height, n = 48, x = buf && buf.getChannelData(0);
      g.clearRect(0, 0, W, H);
      for (let i = 0; i < n; i++) {
        let m = 0.03;
        if (x) { const a = Math.floor(i * x.length / n), b = Math.floor((i + 1) * x.length / n); for (let j = a; j < b; j += 8) m = Math.max(m, Math.abs(x[j])); }
        // ters çalarken dalga sağdan sola akar
        const k = geri ? n - 1 - i : i, h = Math.max(5, m * H * .95);
        g.fillStyle = x && i / n < p ? '#ff7a4d' : '#f7e3b5';
        g.fillRect(k * W / n + 2, (H - h) / 2, W / n - 4, h);
      }
    }
    function donme(yon) { const t = $('.ts-tape'); if (t) { t.classList.toggle('geri', yon < 0); t.classList.toggle('ileri', yon > 0); } }

    async function cal(buf, yazi, geri, hiz) {
      const e = ekran;
      donme(0); // makara yönü değişirken animasyon yeniden başlasın
      durum(yazi); dalga(buf, 0, geri);
      const bitis = ses.cal(buf, { hiz, ilerle: p => { if (e === ekran) dalga(buf, p, geri); } });
      const ben = cal.no = (cal.no || 0) + 1;
      donme(geri ? -1 : 1);
      await bitis;
      if (e !== ekran || ben !== cal.no) return false;
      donme(0); durum(''); dalga(buf, 0, geri);
      return true;
    }

    function micHatasi(e) {
      const ad = e && e.name;
      if (ad === 'NotAllowedError' || ad === 'SecurityError') return 'Mikrofona izin verilmedi. Tarayıcının site ayarlarından açabilirsin.';
      if (ad === 'NotFoundError') return 'Mikrofon bulunamadı.';
      if (ad === 'NotSupportedError') return 'Bu tarayıcı ses kaydını desteklemiyor.';
      return 'Kayıt yapılamadı, tekrar dene.';
    }

    /** Kayıt düğmesi: bas başla, bas bitir. tamam({duz,ters}) yalnızca ses duyulduysa çağrılır. */
    function kayitDugmesi(sec, enFazla, tamam) {
      const b = $(sec), e = ekran, ilk = b.innerHTML;
      let k = null, bekle = false;
      const digerleri = kapali => el.querySelectorAll('[data-ses]').forEach(x => { x.disabled = kapali; });
      const bitir = () => { if (e !== ekran) return; b.classList.remove('on'); b.innerHTML = ilk; b.style.removeProperty('--p'); donme(0); digerleri(false); };
      b.addEventListener('click', async () => {
        if (k) { k.dur(); return; }
        if (bekle) return;
        bekle = true; cal.no = (cal.no || 0) + 1; ses.dur(); donme(0); dalga(null, 0); durum('Mikrofon açılıyor…');
        try {
          const yeni = await ses.kaydet({ enFazla, seviye: (s, p) => { if (e === ekran) { b.style.setProperty('--p', p); canli(s); } } });
          if (!yeni) return;
          if (e !== ekran) { yeni.iptal = true; yeni.dur(); return; }
          k = yeni; bekle = false;
          b.classList.add('on'); b.innerHTML = '<i>■</i> Bitir'; donme(1); digerleri(true); durum('Kaydediyor, şimdi söyle');
          const r = await k.sonuc;
          k = null; bitir();
          if (e !== ekran) return;
          if (!r) { durum('Ses duyulmadı. Mikrofona biraz daha yakın söyle.', true); return; }
          tamam(r);
        } catch (err) { k = null; bitir(); if (e === ekran) durum(micHatasi(err), true); }
        finally { bekle = false; }
      });
    }
    const gecmis = new Array(48).fill(0);
    function canli(s) {
      const cv = $('.ts-window canvas'); if (!cv) return;
      gecmis.push(s); gecmis.shift();
      const g = cv.getContext('2d'), W = cv.width, H = cv.height;
      g.clearRect(0, 0, W, H); g.fillStyle = '#ff7a4d';
      gecmis.forEach((v, i) => { const h = Math.max(5, v * H * .95); g.fillRect(i * W / 48 + 2, (H - h) / 2, W / 48 - 4, h); });
    }

    // ---------- menü ----------
    let kaydir = null;
    function menu() {
      const d = T.DESTELER.find(x => x.id === kayit.deste) || T.DESTELER[0];
      goster(`
        <h2 class="ts-h">Kaseti ters çevir</h2>
        <p class="ts-lead">Ters çalan kelimeyi dinle, duyduğunu taklit et. Taklidin düz çalınca doğrusu ortaya çıkar.</p>
        <p class="ts-sayi">${T.DESTELER.length} deste, listeyi kaydır</p>
        <div class="ts-decks" role="group" aria-label="Deste">${T.DESTELER.map(x => `<button type="button" class="ts-deck" data-d="${x.id}" aria-pressed="${x === d}"><i>${x.emoji}</i>${esc(x.ad)}</button>`).join('')}</div>
        <div class="ts-levels">${T.SEVIYELER.map(s => { const en = kayit.en[d.id + '.' + s] || 0; return `<button type="button" class="ts-level" data-s="${s}"><b>${SEV[s][0]}</b><small>${SEV[s][1]}</small>${yildizHTML(yildiz(en))}<small>${en ? `En iyi ${en}/${EN_COK}` : `${TUR} tur`}</small></button>`; }).join('')}</div>
        <div class="ts-donus"></div>
        <button type="button" class="ts-duo" id="ts-grup"><b>Kendi kelimeni sor</b><small>Arkadaşlarınla: çevrimiçi oda kurun ya da aynı telefonda oynayın</small></button>
        <p class="ts-note">Tek kişilik oyunda kayıtların yalnızca bu sayfada durur.</p>`, 'ts-menu');
      const kutu = $('.ts-decks'), acik = $('[aria-pressed="true"]'); // deste listesi kendi içinde kayar; seçili deste görünür kalsın
      kutu.scrollTop = kaydir === null ? Math.max(0, acik.offsetTop - kutu.offsetTop - 60) : kaydir;
      kutu.addEventListener('scroll', () => { kaydir = kutu.scrollTop; }, { passive: true });
      el.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => { kayit.deste = b.dataset.d; sakla(); menu(); $(`[data-d="${kayit.deste}"]`).focus({ preventScroll: true }); }));
      el.querySelectorAll('[data-s]').forEach(b => b.addEventListener('click', () => { ses.ac(); basla(d, b.dataset.s); }));
      bagla('#ts-grup', () => odaGiris()); donusGoster();
    }

    // ---------- tek kişilik ----------
    function basla(deste, sev) {
      const id = deste.id + '.' + sev, son = kayit.son[id] || [];
      // geçen oyunda çıkmayan kelimeler önce gelsin
      const sira = karistir(deste[sev]).sort((a, b) => son.includes(a) - son.includes(b)).slice(0, TUR);
      kayit.son[id] = sira; sakla();
      tur({ deste, sev, id, kelimeler: karistir(sira), no: 0, puan: 0, sonuc: [] });
    }

    async function tur(o) {
      const kelime = o.kelimeler[o.no], d = o.deste;
      const e = goster(ust(`Tur ${o.no + 1}/${TUR}`, `${o.puan} puan`) + kasetHTML(`${d.emoji} ${esc(d.ad)} <span>${SEV[o.sev][0]}</span>`) + `
        <div class="ts-row"><button type="button" class="ts-btn" data-ses id="ts-ters" disabled>⏪ Ters dinle</button><button type="button" class="ts-btn alt" data-ses id="ts-yavas" disabled>Yavaş</button></div>
        <div class="ts-row"><button type="button" class="ts-btn rec" id="ts-rec" disabled><i>●</i> Taklit et</button><button type="button" class="ts-btn alt" data-ses id="ts-ben" hidden>▶ Taklidimi çal</button></div>
        <div class="ts-guess" id="ts-guess"></div>
        <div class="ts-hints" id="ts-hints"></div>`, 'ts-play');
      bagla('.ts-back', menu);
      durum('Kaset hazırlanıyor…'); dalga(null, 0);
      let kaset = null, taklit = null, hak = 3, deger = 3;
      try { kaset = await ses.yukle(kelime); }
      catch (err) {
        if (e !== ekran) return;
        durum('Ses yüklenemedi. Bağlantını kontrol et.', true);
        $('#ts-guess').innerHTML = '<button type="button" class="ts-btn" id="ts-again">Tekrar dene</button>';
        bagla('#ts-again', () => tur(o)); return;
      }
      if (e !== ekran) return;
      ['#ts-ters', '#ts-yavas', '#ts-rec'].forEach(s => { $(s).disabled = false; });
      bagla('#ts-ters', () => cal(kaset.ters, 'Ters çalıyor', true));
      bagla('#ts-yavas', () => cal(kaset.ters, 'Ters çalıyor, yavaş', true, .7));
      const benimki = () => cal(taklit.ters, 'Taklidin düz çalıyor. Ne duydun?', false);
      kayitDugmesi('#ts-rec', Math.min(8, kaset.duz.duration * 2 + 2.5), r => { taklit = r; $('#ts-ben').hidden = false; benimki(); });
      bagla('#ts-ben', benimki);

      const bitir = puan => {
        o.puan += puan; o.sonuc.push([kelime, puan]);
        sonuc(o, kelime, puan, kaset, taklit);
      };
      const yanlis = () => {
        hak--; deger = Math.max(1, deger - 1);
        if (hak <= 0) { bitir(0); return true; }
        durum(`Bu değil. ${hak} hakkın kaldı.`, true); return false;
      };
      const ipucu = (id, ad, bedel, f) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'ts-hint'; b.id = id; b.innerHTML = `${ad} <small>−${bedel}</small>`;
        b.addEventListener('click', () => { deger = Math.max(1, deger - bedel); f(b); });
        $('#ts-hints').appendChild(b);
      };
      const yaz = (b, t) => { const s = document.createElement('span'); s.className = 'ts-hint open'; s.textContent = t; b.replaceWith(s); };
      $('#ts-guess').innerHTML = `<form class="ts-form"><input type="text" aria-label="Tahminin" placeholder="Doğrusu ne?" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" maxlength="40"><button class="ts-btn" type="submit">Tahmin et</button></form>`;
      $('.ts-form').addEventListener('submit', ev => {
        ev.preventDefault();
        const inp = $('.ts-form input');
        if (!T.sade(inp.value)) return;
        if (dogruMu(inp.value, kelime)) { bitir(deger); return; }
        if (!yanlis()) inp.select();
      });
      ipucu('ts-h1', 'İlk harf', 1, b => yaz(b, kelime.split(' ').map(w => w[0] + ' ' + '_ '.repeat([...w].length - 1).trim()).join('   ')));
      ipucu('ts-h3', 'Ters yazılışı', 2, b => yaz(b, tersYazi(kelime)));
      const pas = document.createElement('button');
      pas.type = 'button'; pas.className = 'ts-hint'; pas.id = 'ts-pas'; pas.textContent = 'Pas geç';
      pas.addEventListener('click', () => bitir(0));
      $('#ts-hints').appendChild(pas);

      cal(kaset.ters, 'Ters çalıyor', true).then(ok => { if (ok && !taklit) durum('Taklit et ya da tahminini aşağıya yaz.'); });
    }

    function sonuc(o, kelime, puan, kaset, taklit) {
      const sonTur = o.no === TUR - 1;
      goster(ust(`Tur ${o.no + 1}/${TUR}`, `${o.puan} puan`) + kasetHTML(`${o.deste.emoji} ${esc(o.deste.ad)} <span>${SEV[o.sev][0]}</span>`) + `
        <div class="ts-reveal ${puan ? 'ok' : 'no'}"><small>${puan ? `Doğru, +${puan} puan` : 'Doğrusu buydu'}</small><strong>${esc(kelime)}</strong><em>${esc(tersYazi(kelime))}</em></div>
        <div class="ts-row"><button type="button" class="ts-btn alt" id="ts-duz">Doğrusu</button><button type="button" class="ts-btn alt" id="ts-ters">Tersi</button>${taklit ? '<button type="button" class="ts-btn alt" id="ts-ben">Taklidim</button>' : ''}</div>
        <button type="button" class="ts-btn big" id="ts-next">${sonTur ? 'Sonucu gör' : 'Sonraki kelime'}</button>`, 'ts-play');
      bagla('.ts-back', menu);
      bagla('#ts-duz', () => cal(kaset.duz, 'Doğrusu çalıyor', false));
      bagla('#ts-ters', () => cal(kaset.ters, 'Ters çalıyor', true));
      bagla('#ts-ben', () => cal(taklit.ters, 'Taklidin düz çalıyor', false));
      bagla('#ts-next', () => { o.no++; if (sonTur) final(o); else tur(o); });
      $('#ts-next').focus({ preventScroll: true });
      cal(kaset.duz, 'Doğrusu çalıyor', false);
    }

    function final(o) {
      const eski = kayit.en[o.id] || 0, rekor = o.puan > eski;
      if (rekor) { kayit.en[o.id] = o.puan; sakla(); }
      goster(`<h2 class="ts-h">${o.puan}/${EN_COK} puan</h2>${yildizHTML(yildiz(o.puan))}
        <p class="ts-lead">${rekor ? 'Bu destede yeni en iyi skorun.' : `En iyi skorun ${eski}.`}</p>
        <ul class="ts-list">${o.sonuc.map(([w, p]) => `<li><span>${esc(w)}</span><b>${p ? '+' + p : '0'}</b></li>`).join('')}</ul>
        <div class="ts-row"><button type="button" class="ts-btn" id="ts-yine">Bir daha oyna</button><button type="button" class="ts-btn alt" id="ts-menu">Desteler</button></div>`, 'ts-final');
      bagla('#ts-yine', () => basla(o.deste, o.sev)); bagla('#ts-menu', menu);
    }

    // ---------- kendi kelimeni sor (2-8 kişi, aynı cihaz) ----------
    function grupGiris() {
      let adlar = (kayit.grup || kayit.adlar || []).slice(0, EN_COK_KISI);
      while (adlar.length < 2) adlar.push('');
      const ciz = odak => {
        goster(ust('Aynı telefonda', '') + `
          <ol class="ts-how"><li>Biri istediği ismi ya da kelimeyi söyler, oyun onu ters çevirir.</li><li>Diğerleri sırayla tersini dinler, duyduğu gibi taklit eder, taklidinin düzünü dinler ve tahminini yazar.</li><li>Doğru bilen 2 puan alır. Kimse bilemezse en yakın yazan 1 puan alır.</li></ol>
          <form class="ts-names"><b>Oyuncular</b>${adlar.map((a, i) => `<div class="ts-name"><input type="text" maxlength="14" autocomplete="off" aria-label="${i + 1}. oyuncunun adı" placeholder="${i + 1}. oyuncu" value="${esc(a)}">${adlar.length > 2 ? `<button type="button" class="ts-back" data-sil="${i}" aria-label="${i + 1}. oyuncuyu çıkar">×</button>` : ''}</div>`).join('')}
          ${adlar.length < EN_COK_KISI ? '<button type="button" class="ts-btn alt" id="ts-ekle">+ Oyuncu ekle</button>' : ''}
          <button class="ts-btn big" type="submit">Başla</button></form>`, 'ts-play');
        const oku = () => { adlar = [...el.querySelectorAll('.ts-name input')].map(i => i.value.trim()); };
        bagla('.ts-back', () => odaGiris());
        bagla('#ts-ekle', () => { oku(); adlar.push(''); ciz(adlar.length - 1); });
        el.querySelectorAll('[data-sil]').forEach(b => b.addEventListener('click', () => { oku(); adlar.splice(+b.dataset.sil, 1); ciz(); }));
        $('.ts-names').addEventListener('submit', ev => {
          ev.preventDefault(); oku(); kayit.grup = adlar; sakla(); ses.ac();
          grupBasla(adlar.map((a, i) => a || `${i + 1}. oyuncu`));
        });
        if (odak != null) el.querySelectorAll('.ts-name input')[odak].focus();
      };
      ciz();
    }
    // herkes eşit sayıda sorar: 2 kişide 3'er, 3 kişide 2'şer, daha kalabalıkta 1'er kez
    const grupBasla = ad => sor({ ad, puan: ad.map(() => 0), no: 0, tur: ad.length * (ad.length === 2 ? 3 : ad.length === 3 ? 2 : 1) });
    const grupUst = o => ust(`Tur ${o.no + 1}/${o.tur}`, '');

    function sor(o) {
      const a = o.no % o.ad.length;
      sorEkrani(grupUst(o), o.ad[a], menu, (kelime, gizli) => {
        const sira = o.ad.map((_, i) => (a + i) % o.ad.length).slice(1);
        ver(o, { a, kelime, gizli, sira, cevap: [] });
      });
    }

    function ver(o, t) {
      const kim = t.sira[t.cevap.length];
      if (kim === undefined) { grupSonuc(o, t); return; }
      goster(grupUst(o) + `<div class="ts-pass"><i>📱</i><h2 class="ts-h">Sıra: ${esc(o.ad[kim])}</h2><p class="ts-lead">Telefonu ver. Diğerleri dinlemesin, herkes kendi tahminini yazacak.</p><button type="button" class="ts-btn big" id="ts-al">Hazırım</button></div>`, 'ts-play');
      bagla('.ts-back', menu);
      bagla('#ts-al', () => tahminEkrani(grupUst(o), o.ad[kim], t.gizli, menu, (yazi, taklit) => { t.cevap.push({ kim, yazi, taklit, yakin: yakinlik(yazi, t.kelime) }); ver(o, t); }));
    }

    function grupSonuc(o, t) {
      puanla(t.cevap).forEach(c => { o.puan[c.kim] += c.puan; });
      const son = o.no === o.tur - 1;
      sonucEkrani(grupUst(o), {
        soran: o.ad[t.a], kelime: t.kelime, geri: menu,
        cevap: t.cevap.map(c => ({ ad: o.ad[c.kim], yazi: c.yazi, yakin: c.yakin, puan: c.puan, cal: c.taklit && (() => cal(c.taklit.ters, `${o.ad[c.kim]} böyle söyledi`, false)) })),
        puanlar: o.ad.map((a, i) => [a, o.puan[i]]),
        duz: () => cal(t.gizli.duz, 'Doğrusu çalıyor', false),
        sonraki: son ? 'Sonucu gör' : 'Sonraki tur', ilerle: () => { o.no++; if (son) grupFinal(o); else sor(o); },
      });
    }

    // ---------- aynı telefon ve çevrimiçi için ortak ekranlar ----------
    function sorEkrani(ustu, ad, geri, tamam) {
      let gizli = null;
      goster(ustu + kasetHTML(`🤫 ${esc(ad)} <span>soruyor</span>`) + `
        <p class="ts-say"><b>${esc(ad)}</b>, istediğin ismi ya da kelimeyi söyle. Diğerleri duymasın ve ekrana bakmasın.</p>
        <button type="button" class="ts-btn rec big" id="ts-rec"><i>●</i> Kelimeyi söyle</button>
        <form class="ts-names" id="ts-tamam" hidden>
          <label>Söylediğin kelimeyi yaz<input type="text" id="ts-kelime" maxlength="40" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="Tahminler bununla karşılaştırılır"></label>
          <div class="ts-row"><button type="button" class="ts-btn alt" data-ses id="ts-dinle">Tersini dinle</button><button type="submit" class="ts-btn" data-ses>Tamam</button></div>
        </form>
        <div class="ts-hints"><button type="button" class="ts-hint" id="ts-fikir">Bana fikir ver</button></div>`, 'ts-play');
      bagla('.ts-back', geri); dalga(null, 0);
      const hepsi = T.DESTELER.flatMap(d => [...d.kolay, ...d.orta]);
      bagla('#ts-fikir', () => { $('#ts-fikir').textContent = hepsi[Math.random() * hepsi.length | 0] + ' (başka)'; });
      kayitDugmesi('#ts-rec', 5, r => { gizli = r; dalga(r.duz, 0); durum('Kaydedildi. Beğenmezsen yeniden söyle.'); $('#ts-tamam').hidden = false; });
      bagla('#ts-dinle', () => cal(gizli.ters, 'Ters çalıyor', true));
      $('#ts-tamam').addEventListener('submit', ev => {
        ev.preventDefault();
        const kelime = $('#ts-kelime').value.trim();
        if (!T.sade(kelime)) { durum('Önce söylediğin kelimeyi yaz.', true); $('#ts-kelime').focus(); return; }
        tamam(kelime, gizli);
      });
    }

    function tahminEkrani(ustu, ad, gizli, geri, gonder) {
      let taklit = null;
      goster(ustu + kasetHTML(`👂 ${esc(ad)} <span>tahmin ediyor</span>`) + `
        <div class="ts-row"><button type="button" class="ts-btn" data-ses id="ts-ters">⏪ Ters dinle</button><button type="button" class="ts-btn alt" data-ses id="ts-yavas">Yavaş</button></div>
        <div class="ts-row"><button type="button" class="ts-btn rec" id="ts-rec"><i>●</i> Taklit et</button><button type="button" class="ts-btn alt" data-ses id="ts-ben" hidden>▶ Taklidimi çal</button></div>
        <form class="ts-form"><input type="text" aria-label="Tahminin" placeholder="Doğrusu ne?" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" maxlength="40"><button class="ts-btn" type="submit" data-ses>Gönder</button></form>
        <div class="ts-hints"><button type="button" class="ts-hint" data-ses id="ts-pas">Pas geç</button></div>`, 'ts-play');
      bagla('.ts-back', geri);
      const benimki = () => cal(taklit.ters, 'Taklidin düz çalıyor. Ne duydun?', false);
      bagla('#ts-ters', () => cal(gizli.ters, 'Ters çalıyor', true));
      bagla('#ts-yavas', () => cal(gizli.ters, 'Ters çalıyor, yavaş', true, .7));
      kayitDugmesi('#ts-rec', Math.min(8, gizli.duz.duration * 2 + 2.5), r => { taklit = r; $('#ts-ben').hidden = false; benimki(); });
      bagla('#ts-ben', benimki);
      $('.ts-form').addEventListener('submit', ev => { ev.preventDefault(); const y = $('.ts-form input').value.trim(); if (T.sade(y)) gonder(y, taklit); });
      bagla('#ts-pas', () => gonder('', taklit));
      cal(gizli.ters, 'Ters çalıyor', true);
    }

    /** x: { soran, kelime, cevap: [{ad, yazi, yakin, puan, cal?}], puanlar: [[ad, puan]], duz(), geri(), sonraki?: düğme yazısı, ilerle() } */
    function sonucEkrani(ustu, x) {
      const kazanc = Math.max(0, ...x.cevap.map(c => c.puan));
      goster(ustu + kasetHTML(`🔓 ${esc(x.soran)} <span>sordu</span>`) + `
        <div class="ts-reveal ${kazanc ? 'ok' : 'no'}"><small>${kazanc === 2 ? 'Doğru bilen var' : kazanc ? 'En yakın tahmin kazandı' : 'Kimse yaklaşamadı'}</small><strong>${esc(x.kelime)}</strong></div>
        <ul class="ts-list ts-answers">${x.cevap.map((c, i) => `<li class="${c.puan ? 'win' : ''}"><span><b>${esc(c.ad)}</b><small>${c.yazi ? `${esc(c.yazi)}, ${c.yakin === 1 ? 'doğru' : `%${Math.round(c.yakin * 100)} yakın`}` : 'Pas geçti'}</small></span>${c.cal ? `<button type="button" class="ts-back" data-cal="${i}" aria-label="${esc(c.ad)} taklidini çal">▶</button>` : ''}<b>+${c.puan}</b></li>`).join('')}</ul>
        <div class="ts-row"><button type="button" class="ts-btn alt" id="ts-duz">Doğrusunu çal</button>${x.sonraki ? `<button type="button" class="ts-btn" id="ts-next">${x.sonraki}</button>` : ''}</div>
        <p class="ts-note">${x.sonraki ? '' : 'Odayı kuran sonraki tura geçirecek. '}Puanlar: ${x.puanlar.map(([a, p]) => `${esc(a)} ${p}`).join(', ')}</p>`, 'ts-play');
      bagla('.ts-back', x.geri); bagla('#ts-duz', x.duz); bagla('#ts-next', x.ilerle);
      el.querySelectorAll('[data-cal]').forEach(b => b.addEventListener('click', () => x.cevap[+b.dataset.cal].cal()));
      x.duz();
    }

    function finalEkrani(puanlar, yine, geri, lobi) {
      const en = Math.max(...puanlar.map(p => p[1])), birinci = puanlar.filter(p => p[1] === en).map(p => p[0]);
      goster(`<h2 class="ts-h">${birinci.length > 1 ? 'Berabere' : `${esc(birinci[0])} kazandı`}</h2>
        ${birinci.length > 1 ? `<p class="ts-lead">${birinci.map(esc).join(', ')}</p>` : ''}
        <ul class="ts-list">${puanlar.slice().sort((x, y) => y[1] - x[1]).map(([a, p]) => `<li><span>${esc(a)}</span><b>${p}</b></li>`).join('')}</ul>
        ${yine ? '' : '<p class="ts-note">Odayı kuran yeni oyun başlatabilir.</p>'}
        <div class="ts-row">${yine ? '<button type="button" class="ts-btn" id="ts-yine">Rövanş</button>' : ''}${lobi ? '<button type="button" class="ts-btn alt" id="ts-lobi">Modu değiştir</button>' : ''}<button type="button" class="ts-btn alt" id="ts-menu">Menü</button></div>`, 'ts-final');
      bagla('#ts-yine', yine); bagla('#ts-lobi', lobi); bagla('#ts-menu', geri);
    }
    const grupFinal = o => finalEkrani(o.ad.map((a, i) => [a, o.puan[i]]), () => grupBasla(o.ad), menu);

    // ---------- çevrimiçi oda ----------
    let oda = null; // { net, ben, d: son durum, ekran: açık ekranın anahtarı, sesler, gonderilen }
    function odaKapat(sil) { if (!oda) return; const o = oda; oda = null; clearInterval(o.nabiz); document.removeEventListener('visibilitychange', o.gorunur); if (o.net) o.net.kapat(sil); }

    // Bu tarayıcının girdiği odalar: aynı odaya sonra dönünce aynı oyuncu olsun, kendi kelimelerini görsün
    const ODA_KEY = 'oyunluk.ters-ses.odalar';
    function odaKaydi(kod, degis) {
      const h = api.store.get(ODA_KEY, {});
      Object.keys(h).forEach(k => { if (Date.now() - h[k].t > 48 * 3600e3) delete h[k]; });
      const k = h[kod] || { id: T.oda.kimlik(), kelime: {} };
      if (degis) degis(k);
      k.t = Date.now(); h[kod] = k; api.store.set(ODA_KEY, h);
      return k;
    }
    /** Kurduğu oda duruyorsa ekrandaki .ts-donus alanına dönüş düğmesi koyar. */
    async function donusGoster() {
      const e = ekran, o = await T.depo.sonOda();
      const y = $('.ts-donus');
      if (!o || olu || e !== ekran || !y) return;
      y.innerHTML = `<button type="button" class="ts-duo"><b>Odana dön: ${esc(o.kod)}</b><small>Kurduğun oda bu cihazda duruyor</small></button>`;
      bagla('.ts-donus button', () => odayaGir({ kod: o.kod, kur: true }));
    }

    function odaGiris(kod = '', hata = '') {
      goster(ust('Kendi kelimeni sor', '') + `
        <p class="ts-lead">Biri istediği ismi söyler, diğerleri tersini taklit edip tahminini yazar. Doğru bilen 2, kimse bilemezse en yakın yazan 1 puan alır.</p>
        <div class="ts-donus"></div>
        <form class="ts-names" id="ts-online"><h3 class="ts-h3">Herkes kendi telefonundan</h3>
          <label>Adın<input type="text" id="ts-ad" maxlength="14" autocomplete="off" value="${esc(kayit.ad || '')}" placeholder="Odada görünecek ad"></label>
          ${kod ? '' : '<button type="button" class="ts-btn big" id="ts-kur">Oda kur</button>'}
          <label>Oda kodu<input type="text" id="ts-kod" maxlength="${T.oda.KOD}" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(kod)}" placeholder="${T.oda.KOD} harf"></label>
          <button type="submit" class="ts-btn ${kod ? 'big' : 'alt'}">Odaya katıl</button>
          <p class="ts-status ts-odadurum" role="status"></p></form>
        <button type="button" class="ts-duo" id="ts-ayni"><b>Aynı telefonda</b><small>2-${EN_COK_KISI} kişi, telefonu elden ele verirsiniz</small></button>
        <p class="ts-note">Çevrimiçi odada söylediklerini odadaki oyuncular duyar. Kodu yalnızca arkadaşlarınla paylaş. Kayıtlar oda bitene kadar odayı kuranın tarayıcısında durur.</p>`, 'ts-play');
      bagla('.ts-back', menu); bagla('#ts-ayni', grupGiris);
      if (hata) durum(hata, true);
      donusGoster();
      const ac = kur => {
        const ad = $('#ts-ad').value.trim(), k = T.oda.kodTemizle($('#ts-kod').value);
        if (!ad) { durum('Önce adını yaz.', true); $('#ts-ad').focus(); return; }
        if (!kur && k.length !== T.oda.KOD) { durum(`Oda kodu ${T.oda.KOD} harf olmalı.`, true); $('#ts-kod').focus(); return; }
        kayit.ad = ad; sakla();
        odayaGir({ kod: kur ? '' : k, kur });
      };
      bagla('#ts-kur', () => ac(true));
      $('#ts-online').addEventListener('submit', ev => { ev.preventDefault(); ac(false); });
    }

    /** kur + kod: kurduğu odayı sürdürür; yalnız kur: yeni oda; yalnız kod: odaya katılır (oda kendisininse sürdürür). */
    async function odayaGir({ kod, kur }) {
      ses.ac();
      goster(ust('Kendi kelimeni sor', '') + `<div class="ts-wait"><h2 class="ts-h">${kur && !kod ? 'Oda kuruluyor' : 'Odaya bağlanıyor'}</h2></div><p class="ts-status" role="status"></p>`, 'ts-play');
      const e = ekran;
      bagla('.ts-back', () => odaGiris());
      const o = { ben: '', d: null, ekran: '', sesler: new Map(), durt: new Map(), giden: new Map(), bekleyen: null, net: null, sonDuyulan: Date.now() };
      const dinle = m => { if (oda === o) odaMesaj(m); };
      try {
        const benim = kod && (kur || !!(await T.depo.oku(kod)));
        let net;
        if (kur || benim) { net = await T.oda.kur(dinle, kod); o.ben = odaKaydi(net.kod).id; }
        else { o.ben = odaKaydi(kod).id; net = await T.oda.katil(kod, { t: 'gir', id: o.ben, ad: kayit.ad }, m => { if (o.net) dinle(m); else o.ilk = m; }); }
        if (olu || e !== ekran) { net.kapat(false); return; }
        o.net = net; oda = o;
        o.gorunur = () => { if (!document.hidden) net.yolla({ t: 'nabiz', id: o.ben }); };
        document.addEventListener('visibilitychange', o.gorunur);
        o.nabiz = setInterval(odaNabiz, 4000);
        if (net.kuran) net.yolla({ t: 'gir', id: o.ben, ad: kayit.ad }); else if (o.ilk) odaMesaj(o.ilk);
      } catch (err) { if (!olu && e === ekran) odaGiris(kur ? '' : kod, err.message); }
    }

    function odaNabiz() {
      const o = oda;
      o.net.yolla({ t: 'nabiz', id: o.ben });
      if (o.bekleyen) o.net.yolla(o.bekleyen); // sunucu almadıysa cevabı yeniden yolla
      o.giden.forEach(m => o.net.yolla(m));
      sesIste();
      if (!o.net.kuran && Date.now() - o.sonDuyulan > 15000) { o.koptu = true; durum('Odayı kuranla bağlantı koptu, o dönünce oyun kaldığı yerden sürer.', true); }
    }
    const DURT_YAZI = { sor: 'Hadi, kelimeni söyle!', tahmin: 'Hadi, cevap ver!', sonuc: 'Hadi, sonraki tura geç!', topla: 'Hadi, kelimelerini söyle!', karisik: 'Hadi, tahminlerini bitir!' };
    function durtuldun(ad) {
      root.querySelectorAll('.ts-durtme').forEach(x => x.remove());
      const b = document.createElement('div');
      b.className = 'ts-durtme'; b.setAttribute('role', 'alert');
      b.innerHTML = `<b>👉 ${esc(ad)} dürttü</b>${DURT_YAZI[oda.d.faz] || 'Hadi!'}`;
      root.appendChild(b); setTimeout(() => b.remove(), 3500);
      ses.bip();
      try { if (navigator.vibrate) navigator.vibrate([120, 60, 120]); } catch (e) { /* desteklenmiyor */ }
    }
    function durtHTML(p) {
      const o = oda, ara = Date.now() - (o.durt.get(p.id) || 0) < T.oda.DURT_MS;
      return `<button type="button" class="ts-durt" data-durt="${esc(p.id)}" aria-label="${esc(p.ad)} oyuncusunu dürt"${ara ? ' disabled' : ''}>${ara ? 'Dürttün' : '👉 Dürt'}</button>`;
    }
    function durt(id) {
      const o = oda; if (!o) return;
      o.durt.set(id, Date.now()); o.net.yolla({ t: 'durt', id: o.ben, kime: id });
      odaCiz(); setTimeout(() => { if (oda === o) odaCiz(); }, T.oda.DURT_MS + 50);
    }

    // ofis modunda sırada bekleyen kelimeler (yolladığım ama daha onaylanmamış tahminler hariç)
    const siradakiler = () => T.oda.kalan(oda.d, oda.ben).filter(k => !oda.giden.has(k.kid));
    // sunucuda olup bizde olmayan sesi ister
    function sesIste() { const o = oda, d = o.d; [d && d.faz === 'tahmin' && d.sesId, ...(d && d.faz === 'karisik' ? siradakiler().slice(0, 2).map(k => 'k' + k.kid) : []), o.istenen].forEach(id => { if (id && !o.sesler.has(id)) o.net.yolla({ t: 'ses', id: o.ben, ses: id }); }); }

    function odaMesaj(m) {
      const o = oda;
      o.sonDuyulan = Date.now();
      if (o.koptu) { o.koptu = false; durum(''); }
      if (m.t === 'nabiz') { if (!o.d || m.v !== o.d.v) o.net.yolla({ t: 'durum', id: o.ben }); return; }
      if (m.t === 'kapandi') {
        // sonuçlara bakanlar ekrandan atılmasın
        if (o.d && ['final', 'dokum'].includes(o.d.faz)) { o.bitti = true; clearInterval(o.nabiz); return; }
        if (!o.net.kuran) { odaKapat(true); odaGiris('', 'Odayı kuran kişi odayı kapattı.'); } return; }
      if (m.t === 'ses') { if (!o.sesler.has(m.sesId)) { try { o.sesler.set(m.sesId, ses.paketAc(m.ses)); } catch (e) { return; } } odaCiz(); if (o.istenen === m.sesId) { o.istenen = null; o.istenince(); } return; }
      if (m.t === 'durt') { if (m.kime === o.ben && o.d) durtuldun(m.ad); return; }
      if (m.t !== 'durum' || (o.d && m.d.v <= o.d.v)) return;
      o.d = m.d;
      if (!o.d.oyuncu.some(p => p.id === o.ben)) { o.net.yolla({ t: 'gir', id: o.ben, ad: kayit.ad }); return; }
      if (o.bekleyen && !(o.bekleyen.no === o.d.no && ((o.bekleyen.t === 'soru' && o.d.faz === 'sor' && o.d.soran === o.ben) || (o.bekleyen.t === 'cevap' && o.d.faz === 'tahmin' && !o.d.cevaplayan.includes(o.ben))))) o.bekleyen = null;
      // sunucuya ulaşan ya da artık geçersiz kelime ve tahminleri yollamayı bırak
      o.giden.forEach((x, kid) => {
        const var_ = o.d.liste.some(k => k.kid === kid);
        if (x.t === 'kelime' ? o.d.faz !== 'topla' || var_ : x.t === 'sil' ? o.d.faz !== 'topla' || !var_ : o.d.faz !== 'karisik' || (o.d.yanit[o.ben] || []).includes(kid)) o.giden.delete(kid);
      });
      odaCiz();
    }

    function odaCiz() {
      const o = oda, d = o.d; if (!d) return;
      const ad = id => (d.oyuncu.find(p => p.id === id) || { ad: '?' }).ad;
      const kuran = o.net.kuran, soruyorum = d.soran === o.ben;
      const cevapladim = d.cevaplayan.includes(o.ben) || (o.bekleyen && o.bekleyen.t === 'cevap');
      const hazir = d.sesId && o.sesler.has(d.sesId);
      const tur = d.mod === 'ofis' ? 'Ofis Ortamı' : `Tur ${d.no + 1}/${d.tur}`, ustu = ust(tur, `Oda ${o.net.kod}`);
      const benimTahmin = d.faz === 'tahmin' && !soruyorum && !cevapladim;
      const gonderildi = d.faz === 'sor' && soruyorum && !!o.bekleyen;
      const simdiki = d.faz === 'karisik' ? siradakiler()[0] : null, simdikiHazir = simdiki && o.sesler.has('k' + simdiki.kid);
      const yeni = [d.faz, d.mod, simdiki && simdiki.kid, !!simdikiHazir, d.no, d.soran, d.faz === 'tahmin' && !benimTahmin, benimTahmin && !!hazir, gonderildi].join('|');
      const degisti = o.ekran !== yeni; o.ekran = yeni;
      // geri: yanlışlıkla çıkmamak için iki kez basılır
      let basti = false;
      const geri = () => { if (!basti) { basti = true; const b = $('.ts-back'); b.textContent = 'Çık?'; b.setAttribute('aria-label', 'Odadan çık'); setTimeout(() => { if (b.isConnected) { basti = false; b.textContent = '←'; } }, 3000); return; } cik(); };
      // ofis oyunu saatlerce sürebilir: kuran çıkınca oda silinmez, sonra dönebilir
      const cik = () => { odaKapat(!['topla', 'karisik'].includes(oda.d.faz)); menu(); };
      const liste = isaret => d.oyuncu.map(p => `<li class="${p.bagli ? '' : 'yok'}"><span>${esc(p.ad)}${p.id === o.ben ? ' (sen)' : ''}${p.id !== o.ben && d.mod === 'ofis' && T.oda.bekleniyor(d, p) ? `<small>${isaret(p)}</small>` : ''}</span>${p.id !== o.ben && T.oda.bekleniyor(d, p) ? durtHTML(p) : `<b>${p.bagli ? isaret(p) : d.mod === 'ofis' && d.faz !== 'lobi' ? `${isaret(p)}, bağlı değil` : 'Bağlı değil'}</b>`}</li>`).join('');
      // yalnızca değişince yaz: 3 saniyede bir gelen durum, basılmakta olan düğmeyi silmesin
      const listeYaz = isaret => { const u = $('#ts-kisi'), h = liste(isaret); if (u && u._h !== h) { u._h = h; u.innerHTML = h; } };
      if (degisti) root.querySelectorAll('.ts-durtme').forEach(x => x.remove());
      const bekle = (baslik, isaret, dugme) => {
        if (degisti) {
          goster(ustu + `<div class="ts-wait"><h2 class="ts-h">${baslik}</h2><ul class="ts-list" id="ts-kisi"></ul></div>${kuran && dugme ? `<button type="button" class="ts-btn alt" id="ts-gec">${dugme[0]}</button>` : ''}<p class="ts-status" role="status"></p>`, 'ts-play');
          bagla('.ts-back', geri); bagla('#ts-kisi', ev => { const b = ev.target.closest('[data-durt]'); if (b) durt(b.dataset.durt); }); if (dugme) bagla('#ts-gec', () => o.net.yolla({ t: dugme[1], id: o.ben }));
        }
        listeYaz(isaret);
      };

      if (d.faz === 'lobi') {
        if (degisti) {
          goster(ust('Oda', '') + `<div class="ts-code"><small>Oda kodu</small><strong>${esc(o.net.kod)}</strong></div>
            <button type="button" class="ts-btn" id="ts-link">Davet bağlantısını kopyala</button>
            <div class="ts-mod" id="ts-mod"></div>
            <ul class="ts-list ts-answers" id="ts-kisi"></ul>
            ${kuran ? '<button type="button" class="ts-btn big" id="ts-basla">Başlat</button><p class="ts-note">Oda senin sayfanda çalışıyor: sen sayfadayken diğerleri katılıp oynayabilir. Sayfa kapanırsa bu cihazdan "Odana dön" ile sürdürebilirsin.</p>' : '<p class="ts-say">Herkes gelince odayı kuran oyunu başlatacak.</p>'}<p class="ts-status" role="status"></p>`, 'ts-play');
          bagla('.ts-back', geri); bagla('#ts-basla', () => o.net.yolla({ t: 'basla', id: o.ben }));
          bagla('#ts-link', async () => {
            const url = `${location.origin}${location.pathname}?oda=${o.net.kod}#oyun-ters-ses`;
            try { await navigator.clipboard.writeText(url); durum('Bağlantı kopyalandı, arkadaşlarına gönder.'); } catch (e) { durum(url); }
          });
        }
        listeYaz(p => p.kuran ? 'Kurdu' : 'Hazır');
        const MOD = { sirali: ['Sırayla', 'Biri söyler, herkes o kelimeyi çözer. En az 2 kişi.'], ofis: ['Ofis Ortamı', `Herkes ${T.oda.EN_COK_KELIME} kelimeye kadar kendi zamanında söyler, hepsi karışır, sonra ard arda tahmin edersiniz.`] };
        const mh = kuran ? Object.keys(MOD).map(k => `<button type="button" data-mod="${k}" aria-pressed="${d.mod === k}"><b>${MOD[k][0]}</b><small>${MOD[k][1]}</small></button>`).join('') : `<p class="ts-say"><b>${MOD[d.mod][0]}:</b> ${MOD[d.mod][1]}</p>`;
        const mu = $('#ts-mod');
        if (mu._h !== mh) { mu._h = mh; mu.innerHTML = mh; mu.querySelectorAll('[data-mod]').forEach(b => b.addEventListener('click', () => o.net.yolla({ t: 'mod', id: o.ben, mod: b.dataset.mod }))); }
        if (kuran) $('#ts-basla').disabled = d.mod !== 'ofis' && d.oyuncu.filter(p => p.bagli).length < 2;
      } else if (d.faz === 'topla') {
        toplaCiz(degisti, geri, listeYaz);
      } else if (d.faz === 'karisik') {
        const toplam = d.liste.filter(k => k.sahip !== o.ben).length, bitti = id => T.oda.kalan(d, id).length === 0;
        if (!simdiki) bekle('Hepsini tahmin ettin', p => bitti(p.id) ? 'Bitirdi' : `${T.oda.kalan(d, p.id).length} kaldı`, ['Beklemeden sonuçları aç', 'dok']);
        else if (degisti) {
          const u = ust(`Kelime ${toplam - siradakiler().length + 1}/${toplam}`, `Oda ${o.net.kod}`);
          if (!simdikiHazir) { goster(u + '<div class="ts-wait"><h2 class="ts-h">Sıradaki ses geliyor</h2></div><p class="ts-status" role="status"></p>', 'ts-play'); bagla('.ts-back', geri); }
          else tahminEkrani(u, ad(o.ben), o.sesler.get('k' + simdiki.kid), geri, (yazi, t) => { const m = { t: 'tahmin', id: o.ben, kid: simdiki.kid, yazi, ses: t ? ses.paketle(t.duz) : null }; o.giden.set(simdiki.kid, m); o.net.yolla(m); odaCiz(); });
          sesIste(); // bunu ve sıradakini şimdiden iste
        }
      } else if (d.faz === 'dokum') {
        if (degisti) dokumCiz(ad, geri);
      } else if (d.faz === 'sor') {
        if (!soruyorum || gonderildi) bekle(gonderildi ? 'Kelimen gönderiliyor' : `${esc(ad(d.soran))} kelimesini söylüyor`, p => p.puan + ' puan', soruyorum ? null : ['Bu kişiyi atla', 'atla']);
        else if (degisti) sorEkrani(ustu, ad(o.ben), geri, (kelime, g) => { o.bekleyen = { t: 'soru', id: o.ben, no: d.no, kelime, ses: ses.paketle(g.duz) }; o.net.yolla(o.bekleyen); odaCiz(); });
      } else if (d.faz === 'tahmin') {
        if (!benimTahmin) bekle(soruyorum ? 'Diğerleri kelimeni çözüyor' : 'Tahminin alındı', p => p.id === d.soran ? 'Sordu' : d.cevaplayan.includes(p.id) ? 'Yazdı' : 'Düşünüyor', ['Beklemeden aç', 'ac']);
        else if (!degisti) return;
        else if (!hazir) { goster(ustu + `<div class="ts-wait"><h2 class="ts-h">${esc(ad(d.soran))} söyledi, ses geliyor</h2></div><p class="ts-status" role="status"></p>`, 'ts-play'); bagla('.ts-back', geri); sesIste(); }
        else tahminEkrani(ustu, ad(o.ben), o.sesler.get(d.sesId), geri, (yazi, t) => { o.bekleyen = { t: 'cevap', id: o.ben, no: d.no, yazi, ses: t ? ses.paketle(t.duz) : null }; o.net.yolla(o.bekleyen); odaCiz(); });
      } else if (d.faz === 'sonuc') {
        const kurucu = d.oyuncu.find(p => p.kuran), kd = $('#ts-kdurt');
        if (!degisti) { if (kd) kd.innerHTML = durtHTML(kurucu); return; }
        const son = d.no === d.tur - 1;
        sonucEkrani(ustu, {
          soran: ad(d.soran), kelime: d.kelime, geri,
          cevap: d.sonuc.map(c => ({ ad: ad(c.id), yazi: c.yazi, yakin: c.yakin, puan: c.puan, cal: c.sesId && (() => odaSesCal(c.sesId, 'ters', `${ad(c.id)} böyle söyledi`)) })),
          puanlar: d.oyuncu.map(p => [p.ad, p.puan]),
          duz: () => odaSesCal(d.sesId, 'duz', 'Doğrusu çalıyor'),
          sonraki: kuran && (son ? 'Sonucu gör' : 'Sonraki tur'), ilerle: () => o.net.yolla({ t: 'sonraki', id: o.ben }),
        });
        if (!kuran && kurucu) {
          const k = document.createElement('div'); k.id = 'ts-kdurt'; k.className = 'ts-kdurt'; k.innerHTML = durtHTML(kurucu);
          k.addEventListener('click', ev => { if (ev.target.closest('[data-durt]')) durt(kurucu.id); });
          $('.ts-note').after(k);
        }
      } else if (d.faz === 'final' && degisti) {
        o.sesler.clear();
        finalEkrani(d.oyuncu.map(p => [p.ad, p.puan]), kuran && (() => o.net.yolla({ t: 'basla', id: o.ben })), () => { odaKapat(true); menu(); }, kuran && (() => o.net.yolla({ t: 'lobi', id: o.ben })));
      }
    }

    /** Odadaki sesi çalar; bizde yoksa isteyip gelince çalar. yon: 'duz' | 'ters' */
    function odaSesCal(id, yon, yazi) {
      const o = oda, f = () => cal(o.sesler.get(id)[yon], yazi, yon === 'ters' && id[0] === 'k');
      if (o.sesler.has(id)) { f(); return; }
      if (o.bitti) { durum('Odayı kuran çıktı, bu ses artık açılamıyor.', true); return; }
      durum('Ses geliyor…'); const e = ekran;
      o.istenen = id; o.istenince = () => { if (e === ekran) f(); }; sesIste();
    }

    // ---- ofis modu ekranları
    function toplaCiz(degisti, geri, listeYaz) {
      const o = oda, d = o.d, kuran = o.net.kuran, EN = T.oda.EN_COK_KELIME;
      const metin = kid => odaKaydi(o.net.kod).kelime[kid] || 'Kelimen';
      const bekleyenler = [...o.giden.values()].filter(m => m.t === 'kelime' && !d.liste.some(k => k.kid === m.kid));
      const benim = [...d.liste.filter(k => k.sahip === o.ben && !(o.giden.get(k.kid) || {}).kelime && !(o.giden.has(k.kid) && o.giden.get(k.kid).t === 'sil')).map(k => [k.kid, true]), ...bekleyenler.map(m => [m.kid, false])];
      if (degisti) {
        let gizli = null;
        goster(ust('Ofis Ortamı', `Oda ${o.net.kod}`) + kasetHTML('🤫 Kelimelerin <span id="ts-kac"></span>') + `
          <div id="ts-soyle"><p class="ts-say">${EN} kelimeye kadar söyle, acelesi yok. Herkes bitirince hepsi karışacak.</p>
          <button type="button" class="ts-btn rec big" id="ts-rec"><i>●</i> Kelime söyle</button>
          <form class="ts-names" id="ts-tamam" hidden>
            <label>Söylediğin kelimeyi yaz<input type="text" id="ts-kelime" maxlength="40" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="Tahminler bununla karşılaştırılır"></label>
            <div class="ts-row"><button type="button" class="ts-btn alt" data-ses id="ts-dinle">Tersini dinle</button><button type="submit" class="ts-btn" data-ses>Ekle</button></div>
          </form></div>
          <ul class="ts-list ts-answers" id="ts-benim"></ul>
          <h3 class="ts-h3">Oyuncular</h3><ul class="ts-list ts-answers" id="ts-kisi"></ul>
          ${kuran ? '<button type="button" class="ts-btn big" id="ts-karistir">Karıştır ve tahmine başla</button><p class="ts-note" id="ts-kn"></p>' : '<p class="ts-note">Odayı kuran tahminleri başlatacak. O zamana kadar bu sayfaya aynı kodla geri dönebilirsin.</p>'}`, 'ts-play');
        bagla('.ts-back', geri); dalga(null, 0);
        kayitDugmesi('#ts-rec', 5, r => { gizli = r; dalga(r.duz, 0); durum('Kaydedildi. Beğenmezsen yeniden söyle.'); $('#ts-tamam').hidden = false; $('#ts-kelime').focus(); });
        bagla('#ts-dinle', () => cal(gizli.ters, 'Ters çalıyor', true));
        $('#ts-tamam').addEventListener('submit', ev => {
          ev.preventDefault();
          const inp = $('#ts-kelime'), kelime = inp.value.trim();
          if (!T.sade(kelime)) { durum('Önce söylediğin kelimeyi yaz.', true); inp.focus(); return; }
          const kid = T.oda.kid(), m = { t: 'kelime', id: o.ben, kid, kelime, ses: ses.paketle(gizli.duz) };
          odaKaydi(o.net.kod, k => { k.kelime[kid] = kelime; });
          o.giden.set(kid, m); o.net.yolla(m);
          gizli = null; inp.value = ''; $('#ts-tamam').hidden = true; ses.dur(); dalga(null, 0); durum(''); odaCiz();
        });
        $('#ts-benim').addEventListener('click', ev => {
          const b = ev.target.closest('[data-sil]'); if (!b) return;
          const m = { t: 'sil', id: o.ben, kid: b.dataset.sil }; o.giden.set(m.kid, m); o.net.yolla(m); odaCiz();
        });
        bagla('#ts-kisi', ev => { const b = ev.target.closest('[data-durt]'); if (b) durt(b.dataset.durt); });
        bagla('#ts-karistir', () => o.net.yolla({ t: 'karistir', id: o.ben }));
      }
      const u = $('#ts-benim'), h = benim.map(([kid, ulasti]) => `<li><span>${esc(metin(kid))}${ulasti ? '' : '<small>Gönderiliyor…</small>'}</span>${ulasti ? `<button type="button" class="ts-back" data-sil="${esc(kid)}" aria-label="${esc(metin(kid))} kelimesini sil">×</button>` : ''}</li>`).join('');
      if (u._h !== h) { u._h = h; u.innerHTML = h; }
      $('#ts-kac').textContent = `${benim.length}/${EN}`;
      const dolu = benim.length >= EN; $('#ts-soyle').hidden = dolu;
      if (dolu && !$('.ts-status').textContent) durum('Kelimelerin tamam.');
      listeYaz(p => `${T.oda.kelimeSayisi(d, p.id)} kelime`);
      if (kuran) {
        const kisi = new Set(d.liste.map(k => k.sahip)).size;
        $('#ts-karistir').disabled = kisi < 2;
        $('#ts-kn').textContent = kisi < 2 ? 'Başlamak için en az 2 kişinin kelime söylemesi gerekir.' : `${d.liste.length} kelime var. Başlatınca yeni kelime eklenemez.`;
      }
    }

    function dokumCiz(ad, geri) {
      const o = oda, d = o.d, kuran = o.net.kuran;
      goster(ust('Sonuçlar', `Oda ${o.net.kod}`) + kasetHTML(`🔓 Ofis Ortamı <span>${d.liste.length} kelime</span>`) + `
        <ul class="ts-list ts-answers">${d.oyuncu.slice().sort((x, y) => y.puan - x.puan).map((p, i, a) => `<li class="${p.puan && p.puan === a[0].puan ? 'win' : ''}"><span>${esc(p.ad)}</span><b>${p.puan} puan</b></li>`).join('')}</ul>
        ${kuran ? '<div class="ts-row"><button type="button" class="ts-btn" id="ts-yine">Yeniden oyna</button><button type="button" class="ts-btn alt" id="ts-lobi">Modu değiştir</button></div>' : ''}
        ${d.dokum.map(k => `<section class="ts-kart"><header><h3 class="ts-h3">${esc(k.kelime)}</h3><small>${esc(ad(k.sahip))} söyledi</small><button type="button" class="ts-back" data-ses-id="${esc('k' + k.kid)}" data-yon="duz" data-yazi="Doğrusu çalıyor" aria-label="${esc(k.kelime)} sesini çal">▶</button></header>
          <ul class="ts-list ts-answers">${k.cevap.map(c => `<li class="${c.puan ? 'win' : ''}"><span><b>${esc(ad(c.id))}</b><small>${c.yazi ? `${esc(c.yazi)}, ${c.yakin === 1 ? 'doğru' : `%${Math.round(c.yakin * 100)} yakın`}` : 'Pas geçti'}</small></span>${c.sesId ? `<button type="button" class="ts-back" data-ses-id="${esc(c.sesId)}" data-yon="ters" data-yazi="${esc(ad(c.id))} böyle söyledi" aria-label="${esc(ad(c.id))} taklidini çal">▶</button>` : ''}<b>+${c.puan}</b></li>`).join('') || '<li><span>Kimse tahmin etmedi</span></li>'}</ul></section>`).join('')}`, 'ts-play ts-dokum');
      bagla('.ts-back', geri); dalga(null, 0);
      bagla('#ts-yine', () => o.net.yolla({ t: 'basla', id: o.ben })); bagla('#ts-lobi', () => o.net.yolla({ t: 'lobi', id: o.ben }));
      el.querySelectorAll('[data-ses-id]').forEach(b => b.addEventListener('click', () => odaSesCal(b.dataset.sesId, b.dataset.yon, b.dataset.yazi)));
    }

    // davet bağlantısı (?oda=KOD) doğrudan katılma ekranını açar, bir kez
    const davet = T.davetKullanildi ? '' : T.oda.kodTemizle(new URLSearchParams(location.search).get('oda'));
    T.davetKullanildi = true;
    if (davet) odaGiris(davet); else menu();
    return { destroy() { if (olu) return; olu = true; ekran++; odaKapat(false); ses.kapat(); root.querySelectorAll('.ts-durtme').forEach(x => x.remove()); el.remove(); } };
  }

  function drawCover(cv) {
    const g = cv.getContext('2d'), k = cv.width / 360;
    g.save(); g.scale(k, k);
    const kutu = (x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
    kutu(0, 0, 360, 240, 0, '#12454a');
    g.translate(180, 122); g.rotate(-.07); g.translate(-180, -122);
    kutu(58, 52, 244, 150, 16, '#0a2a2e'); kutu(58, 46, 244, 150, 16, '#ffb52e');
    kutu(76, 62, 208, 86, 8, '#fff6df'); kutu(76, 88, 208, 8, 0, '#ff6b4a'); kutu(76, 98, 208, 4, 0, '#0f8b8d');
    g.save(); g.translate(180, 78); g.scale(-1, 1); g.fillStyle = '#12302f'; g.font = '700 20px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TERS SES', 0, 0); g.restore();
    kutu(108, 108, 144, 34, 17, '#12302f');
    [128, 232].forEach(x => { g.fillStyle = '#fff6df'; g.beginPath(); g.arc(x, 125, 13, 0, 7); g.fill(); g.fillStyle = '#12302f'; for (let i = 0; i < 6; i++) { g.save(); g.translate(x, 125); g.rotate(i * Math.PI / 3); g.fillRect(-1.6, -11, 3.2, 6); g.restore(); } });
    [8, 16, 24, 13, 20, 9, 15].forEach((h, i) => kutu(154 + i * 8, 125 - h / 2, 4, h, 2, '#ff7a4d'));
    g.fillStyle = '#d98f10'; g.beginPath(); g.moveTo(112, 196); g.lineTo(122, 166); g.lineTo(238, 166); g.lineTo(248, 196); g.fill();
    g.restore();
  }

  const ADET = T.DESTELER.reduce((n, d) => n + T.SEVIYELER.reduce((m, s) => m + d[s].length, 0), 0);
  Portal.register({
    slug: 'ters-ses',
    title: 'Ters Ses',
    category: 'zeka',
    isNew: true,
    short: 'Tersini taklit et, doğrusunu bul',
    tags: ['ters ses', 'tersten', 'kelime', 'ünlüler', 'tahmin', 'mikrofon', 'parti', 'ofis ortamı', 'grup oyunu', 'çevrimiçi', 'çok oyunculu', 'mobil'],
    heroFacts: [`${ADET} kelime`, `${T.DESTELER.length} deste`, 'Tek başına ya da 12 kişiye kadar çevrimiçi'],
    description: `Bir kelime ya da ünlü adı ters çalar. Duyduğunu taklit edip kaydedersin, kaydın ters çevrilince kelimenin düzü ortaya çıkar ve doğrusunu tahmin edersin. ${T.DESTELER.length} destede ${ADET} kelime var. "Kendi kelimeni sor" bölümünde 12 kişiye kadar herkes kendi telefonundan oda koduyla, ya da 8 kişiye kadar aynı telefonda oynanır: biri istediği ismi söyler, diğerleri tersini taklit edip tahminini yazar, en yakın tahmin kazanır. Mikrofon kullanmadan yalnızca dinleyerek de tek kişilik oynanır.`,
    howTo: [
      'Bir deste ve zorluk seç. Kelime ters çalar, istediğin kadar tekrar dinle.',
      'Taklit et düğmesine bas, duyduğun garip sesi aynen söyle ve Bitir düğmesine bas.',
      'Taklidin ters çevrilip çalınır. Doğrusunu aşağıdaki kutuya yaz, küçük yazım hataları sorun olmaz.',
      'İpucu ve yanlış tahmin puanı düşürür. Her kelime en fazla 3 puan.',
    ],
    controls: [['Dokunma / tıklama', 'Dinle, kaydet'], ['<kbd>Enter</kbd>', 'Tahmini gönder']],
    drawCover,
    mount,
  });
  T.dogruMu = dogruMu; T.yakinlik = yakinlik; T.puanla = puanla;
})();

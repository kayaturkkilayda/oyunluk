/* Ters Ses — ters çalan kelimeyi dinle, taklit et, taklidini düz dinleyip doğrusunu bul. */
(function () {
  'use strict';
  const T = window.TersSes;
  const TUR = 5, IKILI_TUR = 6, EN_COK = TUR * 3;
  const SEV = { kolay: ['Kolay', 'Kısa kelimeler, 4 şık'], orta: ['Orta', 'Cevabı yazarsın'], zor: ['Zor', 'Uzun adlar, cevabı yazarsın'] };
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

  const MAKARA = '<svg class="ts-reel" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18"/><g>' +
    [0, 60, 120, 180, 240, 300].map(a => `<rect x="18" y="6" width="4" height="7" rx="1" transform="rotate(${a} 20 20)"/>`).join('') + '</g></svg>';

  function mount(root, api) {
    const ses = T.motor(), KEY = api.gameStoreKey;
    const kayit = Object.assign({ en: {}, son: {}, adlar: ['', ''], deste: 'unlu' }, api.store.get(KEY, {}));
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
    function menu() {
      const d = T.DESTELER.find(x => x.id === kayit.deste) || T.DESTELER[0];
      goster(`
        <h2 class="ts-h">Kaseti ters çevir</h2>
        <p class="ts-lead">Ters çalan kelimeyi dinle, duyduğunu taklit et. Taklidin düz çalınca doğrusu ortaya çıkar.</p>
        <div class="ts-decks" role="group" aria-label="Deste">${T.DESTELER.map(x => `<button type="button" class="ts-deck" data-d="${x.id}" aria-pressed="${x === d}"><i>${x.emoji}</i>${esc(x.ad)}</button>`).join('')}</div>
        <div class="ts-levels">${T.SEVIYELER.map(s => { const en = kayit.en[d.id + '.' + s] || 0; return `<button type="button" class="ts-level" data-s="${s}"><b>${SEV[s][0]}</b><small>${SEV[s][1]}</small>${yildizHTML(yildiz(en))}<small>${en ? `En iyi ${en}/${EN_COK}` : `${TUR} tur`}</small></button>`; }).join('')}</div>
        <button type="button" class="ts-duo"><b>Arkadaşınla oyna</b><small>Aynı telefonda: biri gizli kelimeyi söyler, öbürü tersinden bulur</small></button>
        <p class="ts-note">Kayıtların yalnızca bu sayfada durur, hiçbir yere gönderilmez.</p>`, 'ts-menu');
      el.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => { kayit.deste = b.dataset.d; sakla(); menu(); $(`[data-d="${kayit.deste}"]`).focus(); }));
      el.querySelectorAll('[data-s]').forEach(b => b.addEventListener('click', () => { ses.ac(); basla(d, b.dataset.s); }));
      bagla('.ts-duo', () => { ses.ac(); ikiliGiris(); });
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
      let kaset = null, taklit = null, hak, deger = 3;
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
      const siklar = () => {
        hak = 2;
        const digerleri = karistir(d[o.sev].filter(w => w !== kelime)).slice(0, 3);
        $('#ts-guess').innerHTML = `<div class="ts-opts">${karistir([kelime, ...digerleri]).map(w => `<button type="button" class="ts-opt" data-w="${esc(w)}">${esc(w)}</button>`).join('')}</div>`;
        el.querySelectorAll('.ts-opt').forEach(b => b.addEventListener('click', () => {
          if (b.dataset.w === kelime) bitir(deger); else if (!yanlis()) b.disabled = true;
        }));
      };
      const ipucu = (id, ad, bedel, f) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'ts-hint'; b.id = id; b.innerHTML = `${ad} <small>−${bedel}</small>`;
        b.addEventListener('click', () => { deger = Math.max(1, deger - bedel); f(b); });
        $('#ts-hints').appendChild(b);
      };
      const yaz = (b, t) => { const s = document.createElement('span'); s.className = 'ts-hint open'; s.textContent = t; b.replaceWith(s); };
      if (o.sev === 'kolay') siklar();
      else {
        hak = 3;
        $('#ts-guess').innerHTML = `<form class="ts-form"><input type="text" aria-label="Tahminin" placeholder="Doğrusu ne?" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" maxlength="40"><button class="ts-btn" type="submit">Tahmin et</button></form>`;
        $('.ts-form').addEventListener('submit', ev => {
          ev.preventDefault();
          const inp = $('.ts-form input');
          if (!T.sade(inp.value)) return;
          if (dogruMu(inp.value, kelime)) { bitir(deger); return; }
          if (!yanlis()) inp.select();
        });
        ipucu('ts-h1', 'İlk harf', 1, b => yaz(b, kelime.split(' ').map(w => w[0] + ' ' + '_ '.repeat([...w].length - 1).trim()).join('   ')));
        ipucu('ts-h2', 'Şıklar', 1, b => { b.remove(); siklar(); });
      }
      ipucu('ts-h3', 'Ters yazılışı', 2, b => yaz(b, tersYazi(kelime)));
      const pas = document.createElement('button');
      pas.type = 'button'; pas.className = 'ts-hint'; pas.id = 'ts-pas'; pas.textContent = 'Pas geç';
      pas.addEventListener('click', () => bitir(0));
      $('#ts-hints').appendChild(pas);

      cal(kaset.ters, 'Ters çalıyor', true).then(ok => { if (ok && !taklit) durum('Şimdi duyduğunu taklit et ya da doğrudan tahmin et.'); });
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

    // ---------- iki kişilik ----------
    function ikiliGiris() {
      goster(ust('Arkadaşınla oyna', '') + `
        <ol class="ts-how"><li>Biri gizli kelimeyi ya da ünlü adını kaydeder, öbürü duymaz.</li><li>Öbürü yalnızca tersini dinler, taklit eder ve tahminini söyler.</li><li>Kaset düz çalınca doğrusu ortaya çıkar. ${IKILI_TUR} turda sırayla oynarsınız.</li></ol>
        <form class="ts-names"><label>1. oyuncu<input type="text" maxlength="14" autocomplete="off" value="${esc(kayit.adlar[0])}" placeholder="Adı"></label><label>2. oyuncu<input type="text" maxlength="14" autocomplete="off" value="${esc(kayit.adlar[1])}" placeholder="Adı"></label>
        <button class="ts-btn big" type="submit">Başla</button></form>`, 'ts-play');
      bagla('.ts-back', menu);
      $('.ts-names').addEventListener('submit', ev => {
        ev.preventDefault();
        const ad = [...el.querySelectorAll('.ts-names input')].map(i => i.value.trim());
        kayit.adlar = ad; sakla();
        gizle({ ad: ad.map((a, i) => a || `${i + 1}. oyuncu`), puan: [0, 0], no: 0 });
      });
    }
    const ikiliUst = o => ust(`Tur ${o.no + 1}/${IKILI_TUR}`, `${o.puan[0]} : ${o.puan[1]}`);

    function gizle(o) {
      const a = o.no % 2, A = esc(o.ad[a]), B = esc(o.ad[1 - a]);
      let gizli = null;
      goster(ikiliUst(o) + kasetHTML(`🤫 ${A} <span>gizli kelime</span>`) + `
        <p class="ts-say"><b>${A}</b>, aklından bir kelime ya da ünlü adı tut ve kaydet. ${B} duymasın.</p>
        <button type="button" class="ts-btn rec big" id="ts-rec"><i>●</i> Gizli kelimeyi kaydet</button>
        <div class="ts-hints"><button type="button" class="ts-hint" id="ts-fikir">Bana fikir ver</button></div>
        <div class="ts-row" id="ts-tamam" hidden><button type="button" class="ts-btn alt" data-ses id="ts-dinle">▶ Kontrol et</button><button type="button" class="ts-btn" data-ses id="ts-ok">Kayıt tamam</button></div>`, 'ts-play');
      bagla('.ts-back', menu); dalga(null, 0);
      const hepsi = T.DESTELER.flatMap(d => [...d.kolay, ...d.orta]);
      bagla('#ts-fikir', () => { $('#ts-fikir').textContent = hepsi[Math.random() * hepsi.length | 0] + ' (başka)'; });
      kayitDugmesi('#ts-rec', 5, r => { gizli = r; dalga(r.duz, 0); durum('Kaydedildi. İstersen yeniden kaydet.'); $('#ts-tamam').hidden = false; });
      bagla('#ts-dinle', () => cal(gizli.duz, 'Kayıt çalıyor', false));
      bagla('#ts-ok', () => {
        goster(ikiliUst(o) + `<div class="ts-pass"><i>📱</i><h2 class="ts-h">Telefonu ver: ${B}</h2><p class="ts-lead">Kelimenin yalnızca tersini duyacaksın.</p><button type="button" class="ts-btn big" id="ts-al">Hazırım</button></div>`, 'ts-play');
        bagla('.ts-back', menu); bagla('#ts-al', () => bul(o, gizli));
      });
    }

    function bul(o, gizli) {
      const b = 1 - o.no % 2, B = esc(o.ad[b]);
      let taklit = null;
      goster(ikiliUst(o) + kasetHTML(`👂 ${B} <span>tahmin ediyor</span>`) + `
        <div class="ts-row"><button type="button" class="ts-btn" data-ses id="ts-ters">⏪ Ters dinle</button><button type="button" class="ts-btn alt" data-ses id="ts-yavas">Yavaş</button></div>
        <div class="ts-row"><button type="button" class="ts-btn rec" id="ts-rec"><i>●</i> Taklit et</button><button type="button" class="ts-btn alt" data-ses id="ts-ben" hidden>▶ Taklidimi çal</button></div>
        <p class="ts-say">Tahminini yüksek sesle söyle, sonra kaseti düz çevir.</p>
        <button type="button" class="ts-btn big" data-ses id="ts-ac">Doğrusunu çal</button>`, 'ts-play');
      bagla('.ts-back', menu);
      const benimki = () => cal(taklit.ters, 'Taklidin düz çalıyor. Ne duydun?', false);
      bagla('#ts-ters', () => cal(gizli.ters, 'Ters çalıyor', true));
      bagla('#ts-yavas', () => cal(gizli.ters, 'Ters çalıyor, yavaş', true, .7));
      kayitDugmesi('#ts-rec', Math.min(8, gizli.duz.duration * 2 + 2.5), r => { taklit = r; $('#ts-ben').hidden = false; benimki(); });
      bagla('#ts-ben', benimki);
      bagla('#ts-ac', () => {
        goster(ikiliUst(o) + kasetHTML(`🔓 ${esc(o.ad[1 - b])} <span>gizli kelime</span>`) + `
          <div class="ts-row"><button type="button" class="ts-btn alt" id="ts-duz">Doğrusu</button>${taklit ? '<button type="button" class="ts-btn alt" id="ts-ben">Taklidim</button>' : ''}</div>
          <p class="ts-say"><b>${B}</b> doğru bildi mi?</p>
          <div class="ts-row"><button type="button" class="ts-btn big" id="ts-evet">Bildi, +1</button><button type="button" class="ts-btn big alt" id="ts-hayir">Bilemedi</button></div>`, 'ts-play');
        bagla('.ts-back', menu);
        bagla('#ts-duz', () => cal(gizli.duz, 'Doğrusu çalıyor', false));
        bagla('#ts-ben', () => cal(taklit.ters, 'Taklidin düz çalıyor', false));
        const sonraki = p => { o.puan[b] += p; o.no++; if (o.no >= IKILI_TUR) ikiliFinal(o); else gizle(o); };
        bagla('#ts-evet', () => sonraki(1)); bagla('#ts-hayir', () => sonraki(0));
        cal(gizli.duz, 'Doğrusu çalıyor', false);
      });
      cal(gizli.ters, 'Ters çalıyor', true);
    }

    function ikiliFinal(o) {
      const [x, y] = o.puan;
      goster(`<h2 class="ts-h">${x === y ? 'Berabere' : `${esc(o.ad[x > y ? 0 : 1])} kazandı`}</h2>
        <ul class="ts-list">${o.ad.map((a, i) => `<li><span>${esc(a)}</span><b>${o.puan[i]}</b></li>`).join('')}</ul>
        <div class="ts-row"><button type="button" class="ts-btn" id="ts-yine">Rövanş</button><button type="button" class="ts-btn alt" id="ts-menu">Menü</button></div>`, 'ts-final');
      bagla('#ts-yine', () => gizle({ ad: o.ad, puan: [0, 0], no: 0 })); bagla('#ts-menu', menu);
    }

    menu();
    return { destroy() { if (olu) return; olu = true; ekran++; ses.kapat(); el.remove(); } };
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
    tags: ['ters ses', 'tersten', 'kelime', 'ünlüler', 'tahmin', 'mikrofon', 'parti', 'iki kişilik', 'mobil'],
    heroFacts: [`${ADET} kelime`, `${T.DESTELER.length} deste`, 'Tek başına ya da iki kişi'],
    description: `Bir kelime ya da ünlü adı ters çalar. Duyduğunu taklit edip kaydedersin, kaydın ters çevrilince kelimenin düzü ortaya çıkar ve doğrusunu tahmin edersin. ${T.DESTELER.length} destede ${ADET} kelime var. Arkadaşınla aynı telefonda birbirinize gizli kelime de sorabilirsiniz. Mikrofon kullanmadan yalnızca dinleyerek de tek kişilik oynanır.`,
    howTo: [
      'Bir deste ve zorluk seç. Kelime ters çalar, istediğin kadar tekrar dinle.',
      'Taklit et düğmesine bas, duyduğun garip sesi aynen söyle ve Bitir düğmesine bas.',
      'Taklidin ters çevrilip çalınır. Ne duyduğunu tahmin et.',
      'İpucu ve yanlış tahmin puanı düşürür. Her kelime en fazla 3 puan.',
    ],
    controls: [['Dokunma / tıklama', 'Dinle, kaydet, seç'], ['<kbd>Enter</kbd>', 'Tahmini gönder']],
    drawCover,
    mount,
  });
  T.dogruMu = dogruMu;
})();

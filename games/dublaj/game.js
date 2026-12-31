/* Dublaj Stüdyosu — animasyon sahnesini izle, repliği kendi sesinle kaydet, filmi kendi dublajınla seyret. */
(function () {
  'use strict';
  const { FILM, KIM, SAHNELER, EFEKT } = window.Dublaj;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const METIN = { orj: 'Filmdeki', komik: 'Komik', kendi: 'Kendin yaz' };
  const W = 854, H = 364, ALT = 116, KAPANIS = 2.8; // indirilen videonun ölçüleri ve kapanış yazısı süresi

  function mount(root, api) {
    const KEY = api.gameStoreKey, kayit = Object.assign({ biten: {}, ad: '' }, api.store.get(KEY, {}));
    const sakla = () => api.store.set(KEY, kayit);
    const el = document.createElement('div'); el.className = 'db-root'; root.appendChild(el);
    const video = document.createElement('video');
    video.muted = true; video.playsInline = true; video.setAttribute('playsinline', ''); video.setAttribute('muted', ''); video.preload = 'auto';
    const M = window.Dublaj.motor(video);
    const $ = s => el.querySelector(s);
    let ekran = 0, olu = false, indir = null;
    const indirSil = () => { if (indir) URL.revokeObjectURL(indir.url); indir = null; };
    function goster(html, sinif) { M.dur(); indirSil(); ekran++; el.innerHTML = `<div class="db-screen ${sinif}">${html}</div>`; el.scrollTop = 0; el.classList.remove('gosterim', 'bitti'); return ekran; }
    const bagla = (s, f) => { const b = $(s); if (b) b.addEventListener('click', f); };
    const kisiler = s => [...new Set(s.satir.map(r => r.kim))];

    // ---------- sahne seçimi ----------
    function menu() {
      goster(`<h2 class="db-h">Repliği sen söyle</h2>
        <p class="db-lead">Bir sahne seç, karakterin repliğini kendi sesinle kaydet, sonra filmi senin dublajınla izle.</p>
        ${Object.keys(FILM).map(k => `<h3 class="db-film">${FILM[k].ad}</h3><div class="db-grid">${SAHNELER.filter(s => s.film === k).map(s => `<button type="button" class="db-kart" data-id="${s.id}"><img src="games/dublaj/film/${s.id}.jpg" alt="" width="640" height="273" loading="lazy"><b>${esc(s.ad)}</b><small>${kisiler(s).map(k => esc(KIM[k].ad)).join(', ')} · ${s.satir.length} replik${kayit.biten[s.id] ? ' · <em>Seslendirdin</em>' : ''}</small></button>`).join('')}</div>`).join('')}
        <p class="db-not">Kayıtların yalnızca bu sayfada durur, hiçbir yere gönderilmez. Görüntüler: ${Object.values(FILM).map(f => `<a href="${f.adres}" target="_blank" rel="noopener">${f.ad}</a> © ${f.yil}, ${f.yapan}, ${f.site}, <a href="${f.lisansAdres}" target="_blank" rel="noopener">${f.lisans}</a>`).join('; ')}. Kesitler kısaltılıp kırpıldı, replikler bizim uyarlamamız.</p>`, 'db-menu');
      el.querySelectorAll('[data-id]').forEach(b => b.addEventListener('click', () => { M.ac(); studyo(SAHNELER.find(s => s.id === b.dataset.id)); }));
    }

    // ---------- stüdyo ----------
    async function studyo(sahne) {
      const a0 = sahne.kes[0], sure = sahne.kes[1] - a0;
      const satir = sahne.satir.map(r => ({ kim: r.kim, bas: r.bas - a0, son: r.son - a0, orj: r.orj, komik: r.komik, kendi: '', al: null, efekt: 'dogal', buf: null }));
      let metin = 'komik', asil = false, sec = 0, ses = null, mesgul = false, t = 0;
      const e = goster(`<header class="db-top"><button type="button" class="db-geri" aria-label="Sahnelere dön">←</button><h2>${esc(sahne.ad)}</h2><button type="button" class="db-btn alt" id="db-orj" disabled>▶ Filmin aslı</button></header>
        <div class="db-perde"><div class="db-ekran"><canvas class="db-tuval" width="${W}" height="${H + ALT}" hidden></canvas><i class="db-serit" hidden></i><span class="db-isik" hidden>KAYIT</span></div>
        <canvas class="db-bant" aria-hidden="true"></canvas></div>
        <p class="db-durum" role="status">Sahne yükleniyor…</p>
        <div class="db-panel"></div>`, 'db-studyo');
      $('.db-ekran').prepend(video);
      bagla('.db-geri', menu); bagla('#db-orj', () => aslini());
      const durum = (y, hata) => { const d = $('.db-durum'); if (e === ekran && d) { d.textContent = y; d.classList.toggle('hata', !!hata); } };
      const yazi = r => asil ? r.orj : r[metin] || (metin === 'kendi' ? '' : r.orj);

      // Kayan yazı bandı: metin, söylenmesi gereken anda sabit çizginin altından geçer
      const bant = $('.db-bant'), bg = bant.getContext('2d');
      function bantCiz(z) {
        t = z;
        const g = bg, k = Math.min(2, window.devicePixelRatio || 1), w = bant.clientWidth, h = bant.clientHeight;
        if (!w) return;
        if (bant.width !== Math.round(w * k) || bant.height !== Math.round(h * k)) { bant.width = Math.round(w * k); bant.height = Math.round(h * k); }
        g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = '#f4ead6'; g.fillRect(0, 0, w, h);
        g.font = '600 22px Fredoka, sans-serif'; g.textBaseline = 'middle';
        const en = satir.map(r => g.measureText(yazi(r) || '…').width);
        const hiz = Math.max(100, ...satir.map((r, i) => en[i] / (r.son - r.bas))), x0 = w * .24;
        satir.forEach((r, i) => {
          const x = x0 + (r.bas - z) * hiz, u = (r.son - r.bas) * hiz;
          if (x > w || x + u < 0) return;
          g.fillStyle = KIM[r.kim].renk; g.globalAlpha = i === sec ? .55 : .25; g.fillRect(x, 0, u, h); g.globalAlpha = 1;
          g.save(); g.translate(x, h / 2 + 1); g.scale(Math.min(1.7, u / Math.max(1, en[i])), 1); g.fillStyle = '#1b1424'; g.fillText(yazi(r) || '…', 0, 0); g.restore();
        });
        g.fillStyle = '#d3203a'; g.fillRect(x0 - 1.5, 0, 3, h);
      }

      function kilit(v) { mesgul = v; el.querySelectorAll('[data-k]').forEach(b => { b.disabled = v || (b.id === 'db-gala' && !satir.some(r => r.al)); }); const o = $('#db-orj'); if (o) o.disabled = v || !ses; }
      const kayitlar = l => l.filter(r => r.al).map(r => ({ bas: r.bas, son: r.son, t: r.al.t, buf: r.buf }));

      function panel() {
        const r = satir[sec], hepsi = satir.every(x => x.al), k = KIM[r.kim];
        $('.db-panel').innerHTML = `
          <div class="db-sekme" role="group" aria-label="Replik metni">${Object.keys(METIN).map(m => `<button type="button" data-k data-m="${m}" aria-pressed="${m === metin}">${m === 'orj' && FILM[sahne.film].konusmasiz ? 'Sade' : METIN[m]}</button>`).join('')}</div>
          <ol class="db-liste">${satir.map((x, i) => `<li><button type="button" data-k data-i="${i}" aria-pressed="${i === sec}" style="--c:${KIM[x.kim].renk}"><b>${esc(KIM[x.kim].ad)}</b><span>${esc(yazi(x) || 'Kendi repliğini yaz')}</span><i>${x.al ? '✓' : ''}</i></button></li>`).join('')}</ol>
          <section class="db-kayit" style="--c:${k.renk}">
            ${metin === 'kendi' ? `<label class="db-yaz">${esc(k.ad)} ne desin?<input type="text" data-k maxlength="70" value="${esc(r.kendi)}" placeholder="${esc(r.orj)}" autocomplete="off"></label>` : ''}
            <div class="db-sira"><button type="button" class="db-btn rec" id="db-rec"><i>●</i> ${r.al ? 'Yeniden kaydet' : `${esc(k.ad)} için kaydet`}</button>${r.al ? '<button type="button" class="db-btn alt" data-k id="db-dinle">▶ Dinle</button>' : ''}</div>
            ${r.al ? `<div class="db-efekt" role="group" aria-label="Ses efekti">${Object.keys(EFEKT).map(x => `<button type="button" data-k data-e="${x}" aria-pressed="${x === r.efekt}">${EFEKT[x].ad}</button>`).join('')}</div>` : ''}
          </section>
          <div class="db-son"><label>Jenerikte görünecek ad<input type="text" data-k id="db-ad" maxlength="40" value="${esc(kayit.ad)}" placeholder="İstersen boş bırak" autocomplete="off"></label>
          <button type="button" class="db-btn ${hepsi ? 'ana' : 'alt'}" data-k id="db-gala">Filmi dublajınla izle</button></div>`;
        el.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => { metin = b.dataset.m; yenile(`[data-m="${metin}"]`); }));
        el.querySelectorAll('[data-i]').forEach(b => b.addEventListener('click', () => { sec = +b.dataset.i; yenile(`[data-i="${sec}"]`); }));
        el.querySelectorAll('[data-e]').forEach(b => b.addEventListener('click', () => { r.efekt = b.dataset.e; r.buf = M.efektle(r.al.ham, r.efekt); panel(); $(`[data-e="${r.efekt}"]`).focus({ preventScroll: true }); dinle(r); }));
        const y = $('.db-yaz input');
        if (y) y.addEventListener('input', () => { r.kendi = y.value.trim(); $(`[data-i="${sec}"] span`).textContent = r.kendi || 'Kendi repliğini yaz'; bantCiz(t); });
        $('#db-ad').addEventListener('input', ev => { kayit.ad = ev.target.value.trim(); sakla(); });
        bagla('#db-rec', al); bagla('#db-dinle', () => dinle(r)); bagla('#db-gala', gala);
        kilit(mesgul);
      }
      /** Seçili repliğin ilk karesini gösterir. */
      function yenile(odak) {
        M.dur(); panel(); bantCiz(satir[sec].bas - .5); M.sar(satir[sec].bas);
        if (odak) { const o = $(odak); if (o) o.focus({ preventScroll: true }); }
      }

      const oyna = async (o, y) => {
        durum(y);
        try { return await M.oynat(Object.assign({ son: sure, ses, kare: bantCiz }, o)); }
        catch (err) { durum('Görüntü oynatılamadı. Bir daha dene.', true); return false; }
      };
      async function aslini() { M.dur(); asil = true; const tam = await oyna({}, 'Filmin aslı oynuyor'); asil = false; if (tam && e === ekran) { durum('Sıra sende. Repliğini seç ve kaydet.'); yenile(); } }
      async function dinle(r) {
        if (await oyna({ bas: Math.max(0, r.bas - .8), son: Math.min(sure, r.son + 1), kayitlar: kayitlar(satir) }, 'Senin sesin filmde') && e === ekran) durum('Beğenmezsen yeniden kaydet ya da efekt dene.');
      }

      const basaSar = () => { el.scrollTop = 0; el.scrollIntoView({ block: 'start' }); };
      let kayitta = false;
      async function al() {
        if (kayitta) { M.dur(); return; }
        if (mesgul) return;
        M.ac(); M.dur();
        basaSar();
        const r = satir[sec], b = $('#db-rec'), serit = $('.db-serit'), isik = $('.db-isik'), ilk = b.innerHTML;
        kayitta = true; kilit(true); b.innerHTML = '<i>■</i> Vazgeç'; durum('Mikrofon açılıyor…');
        let son = null, sonuc, hata = null;
        try {
          sonuc = await M.kaydet(r, sure, {
            izin: () => e === ekran,
            seviye: s => { isik.style.setProperty('--s', Math.min(1, s * 2.5)); },
            kare: z => {
              bantCiz(z);
              const bekle = r.bas - z, simdi = bekle > 0 ? 'hazir' : z < r.son ? 'soyle' : 'bitti';
              serit.hidden = bekle <= 0; if (bekle > 0) serit.style.left = Math.max(0, 1 - bekle / 2) * 100 + '%';
              if (simdi !== son) { son = simdi; isik.hidden = simdi !== 'soyle'; durum(simdi === 'hazir' ? 'Hazırlan. Çizgi sağa ulaşınca söyle.' : simdi === 'soyle' ? 'Şimdi söyle!' : 'Tamam…'); }
            },
          });
        } catch (err) { hata = err; }
        kayitta = false;
        if (e !== ekran) return;
        serit.hidden = true; isik.hidden = true; b.innerHTML = ilk; kilit(false);
        if (hata) { durum(micHatasi(hata), true); return; }
        if (!sonuc) { durum(son === 'bitti' ? 'Ses duyulmadı. Mikrofona biraz daha yakın söyle.' : 'Kayıt durduruldu.', son === 'bitti'); yenile(); return; }
        r.al = sonuc; r.buf = M.efektle(sonuc.ham, r.efekt); panel();
        const tam = await oyna({ bas: Math.max(0, r.bas - .8), son: Math.min(sure, r.son + 1), kayitlar: kayitlar(satir) }, 'Senin sesin filmde');
        if (!tam || e !== ekran) return;
        const s = satir.findIndex((x, i) => !x.al && i > sec), q = s < 0 ? satir.findIndex(x => !x.al) : s;
        if (q >= 0) { sec = q; yenile('#db-rec'); durum(`Oldu. Sıradaki replik: ${KIM[satir[q].kim].ad}.`); }
        else { durum('Bütün replikler hazır. Filmi dublajınla izle.'); $('#db-gala').focus({ preventScroll: true }); }
      }

      // ---------- gösterim: tuvale çizilir, bir yandan da videoya yazılır ----------
      async function gala() {
        if (mesgul) return;
        M.dur(); M.ac(); indirSil(); basaSar();
        const tuval = $('.db-tuval'), g = tuval.getContext('2d'), f = FILM[sahne.film];
        const perdeAc = () => { tuval.hidden = true; el.classList.remove('gosterim', 'bitti'); };
        const liste = kayitlar(satir), metinler = satir.map(yazi);
        const ciz = z => {
          bantCiz(z);
          g.fillStyle = '#0d0a14'; g.fillRect(0, 0, W, H + ALT); g.drawImage(video, 0, 0, W, H);
          const i = satir.findIndex(r => z >= r.bas - .1 && z <= r.son + .3);
          g.textAlign = 'center'; g.textBaseline = 'middle';
          if (i >= 0 && satir[i].al && metinler[i]) { yaz(g, KIM[satir[i].kim].ad, W / 2, H + 26, 18, KIM[satir[i].kim].renk); yaz(g, metinler[i], W / 2, H + 60, 28, '#fff'); }
          yaz(g, `${f.ad} © ${f.yil}, ${f.yapan}, ${f.site}, ${f.lisans}`, W / 2, H + ALT - 14, 13, '#a79fb5');
        };
        const kapanis = () => {
          g.fillStyle = '#0d0a14'; g.fillRect(0, 0, W, H + ALT); g.textAlign = 'center'; g.textBaseline = 'middle';
          yaz(g, sahne.ad, W / 2, 130, 44, '#fff');
          if (kayit.ad) { yaz(g, 'Seslendiren', W / 2, 200, 20, '#f2c14e'); yaz(g, kayit.ad, W / 2, 236, 34, '#fff'); }
          yaz(g, 'Oyunluk Dublaj Stüdyosu', W / 2, 330, 20, '#fff');
          yaz(g, `Görüntü ve ortam sesi: ${f.ad} © ${f.yil}, ${f.yapan}, ${f.site}, ${f.lisans}`, W / 2, 410, 15, '#a79fb5');
          yaz(g, 'Kesit kısaltılıp kırpıldı, replikler yeniden seslendirildi.', W / 2, 434, 15, '#a79fb5');
        };
        kilit(true); el.classList.add('gosterim');
        const cek = M.cekici(tuval); let gizlendi = document.hidden;
        const gorunur = () => { if (document.hidden) gizlendi = true; };
        document.addEventListener('visibilitychange', gorunur);
        const tam = await oyna({ kayitlar: liste, ekCikis: cek && cek.cikis, kare: ciz, basladi: () => { ciz(0); tuval.hidden = false; if (cek) cek.basla(); } }, 'Gösterim başladı');
        let blob = null;
        if (tam && e === ekran) {
          const b0 = performance.now();
          await new Promise(coz => { const adim = () => { if (e !== ekran || performance.now() - b0 > KAPANIS * 1000) return coz(); kapanis(); requestAnimationFrame(adim); }; adim(); });
        }
        if (cek) { const p = cek.bitir(); if (tam) blob = await p; }
        document.removeEventListener('visibilitychange', gorunur);
        if (e !== ekran) return;
        kilit(false);
        if (!tam) { perdeAc(); return; }
        el.classList.replace('gosterim', 'bitti');
        kayit.biten[sahne.id] = 1; sakla();
        durum('');
        $('.db-panel').innerHTML = `<div class="db-bitti"><h2 class="db-h">Dublajın hazır</h2>
          <div class="db-sira" id="db-paylas"></div>
          <div class="db-sira"><button type="button" class="db-btn alt" id="db-yine">Baştan izle</button><button type="button" class="db-btn alt" id="db-duzelt">Replikleri düzelt</button></div>
          <button type="button" class="db-btn alt" id="db-baska">Başka sahne seç</button></div>`;
        bagla('#db-baska', menu); bagla('#db-duzelt', () => { perdeAc(); durum('Düzeltmek istediğin repliği seç.'); yenile(); });
        bagla('#db-yine', () => { perdeAc(); panel(); gala(); });
        const yer = $('#db-paylas');
        if (!blob || gizlendi) { yer.innerHTML = `<p class="db-not">${gizlendi ? 'Video, sekme arka plana geçtiği için kaydedilmedi. Baştan izlersen yeniden hazırlanır.' : 'Bu tarayıcı videoyu dosyaya kaydedemiyor. Ekran kaydı alabilirsin.'}</p>`; return; }
        const ad = `dublaj-${sahne.id}.${blob.type.includes('mp4') ? 'mp4' : 'webm'}`, dosya = new File([blob], ad, { type: blob.type });
        indir = { url: URL.createObjectURL(blob) };
        yer.innerHTML = `<a class="db-btn ana" id="db-indir" href="${indir.url}" download="${ad}">Videoyu indir</a>`;
        if (navigator.canShare && navigator.canShare({ files: [dosya] })) {
          yer.insertAdjacentHTML('beforeend', '<button type="button" class="db-btn ana" id="db-gonder">Paylaş</button>');
          bagla('#db-gonder', () => navigator.share({ files: [dosya], title: sahne.ad }).catch(() => {}));
        }
      }

      async function yukle() {
        durum('Sahne yükleniyor…');
        try {
          const y = await M.yukle(sahne.id, FILM[sahne.film].konusmasiz);
          if (!y || e !== ekran) return;
          await M.filmTak(y.film);
          if (e !== ekran) return;
          ses = y;
        } catch (err) {
          if (e !== ekran) return;
          durum('Sahne yüklenemedi. Bağlantını kontrol et.', true);
          $('.db-panel').innerHTML = '<button type="button" class="db-btn" id="db-tekrar">Tekrar dene</button>'; bagla('#db-tekrar', yukle); return;
        }
        panel(); kilit(false); aslini();
      }
      yukle();
    }

    function yaz(g, s, x, y, boy, renk) { g.fillStyle = renk; g.font = `600 ${boy}px Fredoka, sans-serif`; g.fillText(s, x, y, W - 40); }
    function micHatasi(e) {
      const ad = e && e.name;
      if (ad === 'NotAllowedError' || ad === 'SecurityError') return 'Mikrofona izin verilmedi. Tarayıcının site ayarlarından açabilirsin.';
      if (ad === 'NotFoundError') return 'Mikrofon bulunamadı.';
      if (ad === 'NotSupportedError') return 'Bu tarayıcı ses kaydını desteklemiyor.';
      return 'Kayıt yapılamadı, tekrar dene.';
    }

    menu();
    return { destroy() { if (olu) return; olu = true; ekran++; indirSil(); M.kapat(); el.remove(); } };
  }

  function drawCover(cv) {
    const g = cv.getContext('2d'), k = cv.width / 360;
    g.save(); g.scale(k, k);
    const kutu = (x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
    kutu(0, 0, 360, 240, 0, '#2a1b3d');
    // perdede bağıran ejderha
    kutu(34, 24, 292, 134, 8, '#ff8f6b'); kutu(34, 118, 292, 40, 0, '#c9553f');
    g.fillStyle = '#ffd08a'; g.beginPath(); g.arc(270, 66, 22, 0, 7); g.fill();
    g.fillStyle = '#3f7d56'; g.beginPath(); g.moveTo(96, 158); g.quadraticCurveTo(88, 80, 128, 62); g.lineTo(120, 38); g.lineTo(146, 56); g.quadraticCurveTo(190, 52, 216, 78); g.lineTo(164, 96); g.lineTo(208, 122); g.quadraticCurveTo(186, 138, 158, 132); g.lineTo(162, 158); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(150, 76, 9, 0, 7); g.fill(); g.fillStyle = '#1b1424'; g.beginPath(); g.arc(153, 77, 4, 0, 7); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 5; g.lineCap = 'round'; [20, 36, 52].forEach(r => { g.beginPath(); g.arc(210, 100, r, -.5, .5); g.stroke(); });
    // yazı bandı
    kutu(0, 172, 360, 44, 0, '#f4ead6'); kutu(96, 172, 220, 44, 0, '#8fd694');
    g.fillStyle = '#1b1424'; g.font = '700 24px Fredoka, sans-serif'; g.textBaseline = 'middle'; g.fillText('Repliği sen söyle', 104, 195);
    kutu(94, 166, 4, 56, 0, '#d3203a');
    g.restore();
  }

  const REPLIK = SAHNELER.reduce((n, s) => n + s.satir.length, 0);
  Portal.register({
    slug: 'dublaj',
    title: 'Dublaj Stüdyosu',
    category: 'beceri',
    isNew: true,
    short: 'Animasyonu sen seslendir',
    tags: ['dublaj', 'seslendirme', 'animasyon', 'film', 'replik', 'mikrofon', 'ejderha', 'tavşan', 'komik', 'mobil'],
    heroFacts: [`${SAHNELER.length} sahne`, `${REPLIK} replik`, 'Videonu indir'],
    description: `İki gerçek animasyon filminden ${SAHNELER.length} sahne, ${REPLIK} replik. Karakterin sesi susar, repliği sen söylersin ve sesin tam o anda filme yerleşir. Filmdeki repliği, komik olanı ya da kendi yazdığını kullan, sesini inceltip kalınlaştır, sonunda dublajlı videonu indir.`,
    howTo: [
      'Bir sahne seç ve filmin aslını izle.',
      'Bir replik seçip kaydet düğmesine bas. Beyaz çizgi ekranın sağına ulaşınca söylemeye başla, alttaki yazı kırmızı çizgiden geçerken oku.',
      'Kayıt kendiliğinden biter ve sesin filmde çalar. Beğenmezsen yeniden kaydet ya da efekt seç.',
      'Kaydetmediğin replikler filmdeki gibi kalır. Hazır olunca filmi dublajınla izle ve videoyu indir.',
    ],
    controls: [['Dokunma / tıklama', 'Replik seç, kaydet, dinle']],
    drawCover,
    mount,
  });
})();

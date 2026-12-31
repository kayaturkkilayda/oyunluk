/* Dublaj Stüdyosu — ses ve görüntü motoru: kesiti sesle eşzamanlı oynatır, repliği doğru anda kaydeder, karıştırır.
 * Kayıtlar yalnızca bellekte tutulur, hiçbir yere gönderilmez. */
(function () {
  'use strict';
  const GECIKME = 0.08;            // mikrofonun ortalama gecikmesi (sn)
  const PAY_BAS = 0.25, PAY_SON = 0.7; // replik penceresinin önünde ve arkasında kaydedilen pay
  const KOL = 0.12;                // film sesinden repliksiz sese geçiş payı
  const EFEKT = {
    dogal: { ad: 'Doğal' }, ince: { ad: 'İnce', perde: 1.38 }, kalin: { ad: 'Kalın', perde: 0.78 },
    dev: { ad: 'Dev', perde: 0.62, yanki: [0.09, 0.35, 0.3] }, magara: { ad: 'Mağara', yanki: [0.21, 0.45, 0.45] },
  };

  window.Dublaj.motor = function (video) {
    let ctx = null, calisan = null, bitti = false, adres = null, kayma = 0, akis = null;

    function ac() {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
      return ctx;
    }
    // iPhone: sessiz tuşuna takılma, kayıttan sonra sesi ahizeye verme
    function oturum(tip) { try { if (navigator.audioSession) navigator.audioSession.type = tip; } catch (e) { /* desteklenmiyor */ } }

    async function yukle(id, konusmasiz) {
      ac();
      const al = async (d, tur) => { const r = await fetch(`games/dublaj/film/${id}${d}`); if (!r.ok) throw new Error('dosya yok: ' + id + d); return r[tur](); };
      const [film, orj, fon] = await Promise.all([al('.mp4', 'blob'), al('-orj.mp3', 'arrayBuffer'), konusmasiz ? null : al('-fon.mp3', 'arrayBuffer')]);
      if (bitti) return null;
      const c = await Promise.all([ctx.decodeAudioData(orj), fon && ctx.decodeAudioData(fon)]);
      if (bitti) return null;
      return { film, orj: c[0], fon: c[1] || c[0] };
    }
    /** Oyuncunun kendi dosyasından kesit: {film, orj, fon, sesYok}. */
    async function klipYukle(dosya, kes, pencere) { ac(); const s = await window.Dublaj.klip.sesHazirla(ctx, dosya, kes, pencere); return bitti ? null : Object.assign({ film: dosya }, s); }
    /** Görüntüyü bağlar. Bütün dosya bellekte olduğu için sarma beklemez. bas: kesitin dosya içindeki başlangıcı (sn). */
    function filmTak(blob, bas = 0) {
      kayma = bas;
      if (adres) URL.revokeObjectURL(adres);
      adres = URL.createObjectURL(blob);
      return new Promise((coz, red) => { video.onloadeddata = () => coz(); video.onerror = () => red(new Error('görüntü açılamadı')); video.src = adres; video.load(); });
    }
    function sar(z) {
      const t = z + kayma;
      return new Promise(coz => {
        if (Math.abs(video.currentTime - t) < 0.01 && video.readyState >= 2) return coz();
        const son = () => { clearTimeout(z); video.removeEventListener('seeked', son); coz(); };
        const z = setTimeout(son, 1500);
        video.addEventListener('seeked', son); video.currentTime = t;
      });
    }

    /** Film sesi + repliksiz ses + kayıtlar. kayitlar: [{bas, son, t, buf}] (kesit başından sn). Durdurma işlevi döndürür. */
    function karistir(ses, kayitlar, ofset, cikis) {
      const t0 = ctx.currentTime + 0.02, kaynak = [], dugum = [];
      const kur = (buf, dis) => {
        const s = ctx.createBufferSource(), g = ctx.createGain();
        s.buffer = buf; s.connect(g); g.connect(cikis); s.start(t0, Math.min(ofset, buf.duration)); kaynak.push(s); dugum.push(g);
        // Zarf: kayıt varken ic, yokken dis; geçişler 40 ms
        const ic = dis ? 0 : 0.6;
        const at = t => { let v = dis; kayitlar.forEach(k => { if (t > k.bas - KOL && t < k.son + KOL) v = ic; }); return v; };
        g.gain.setValueAtTime(at(ofset), t0);
        kayitlar.flatMap(k => [k.bas - KOL, k.son + KOL]).filter(t => t > ofset).sort((a, b) => a - b).forEach(t => {
          g.gain.setValueAtTime(at(t - 0.001), t0 + t - ofset); g.gain.linearRampToValueAtTime(at(t + 0.001), t0 + t - ofset + 0.04);
        });
      };
      kur(ses.orj, 1); kur(ses.fon, 0);
      const sikistir = ctx.createDynamicsCompressor(); sikistir.connect(cikis); dugum.push(sikistir);
      kayitlar.forEach(k => {
        const gec = k.t - ofset; if (gec + k.buf.duration <= 0) return;
        const s = ctx.createBufferSource(); s.buffer = k.buf; s.connect(sikistir);
        s.start(t0 + Math.max(0, gec), Math.max(0, -gec)); kaynak.push(s);
      });
      return () => { kaynak.forEach(s => { try { s.stop(); } catch (e) { /* bitmiş */ } }); dugum.forEach(d => d.disconnect()); };
    }

    function dur() { if (calisan) calisan.dur(false); }

    /** bas..son arasını oynatır. ses yoksa sessiz. kare(t) her karede çağrılır. Sonuna gelirse true, kesilirse false. */
    async function oynat({ bas = 0, son, ses, kayitlar = [], ekCikis, kare, basladi, donuk = 0 }) {
      dur(); ac();
      const ben = { bitti: false }; calisan = ben;
      let kapat = null, coz; const soz = new Promise(r => { coz = r; });
      ben.dur = tamam => { if (ben.bitti) return; ben.bitti = true; if (kapat) kapat(); video.pause(); if (calisan === ben) calisan = null; coz(!!tamam); };
      await sar(bas);
      if (ben.bitti) return soz;
      if (donuk > 0) { // ilk karede bekleyerek geri say
        const d0 = performance.now();
        await new Promise(r => { const adim = () => { const k = donuk - (performance.now() - d0) / 1000; if (ben.bitti || k <= 0) return r(); if (kare) kare(bas - k); requestAnimationFrame(adim); }; adim(); });
        if (ben.bitti) return soz;
      }
      try { await video.play(); } catch (e) { if (!ben.bitti) { ben.dur(false); throw e; } }
      if (ben.bitti) { video.pause(); return soz; }
      const g0 = video.currentTime - kayma, a0 = ctx.currentTime;
      const saat = () => g0 + ctx.currentTime - a0;
      if (ses) {
        oturum('playback');
        const cikis = ctx.createGain(); cikis.connect(ctx.destination); if (ekCikis) cikis.connect(ekCikis);
        const k = karistir(ses, kayitlar, g0, cikis); kapat = () => { k(); cikis.disconnect(); };
      }
      if (basladi) basladi(saat);
      const adim = () => {
        if (ben.bitti) return;
        const t = saat();
        if (!video.ended && Math.abs(video.currentTime - kayma - t) > 0.25 && t < son) video.currentTime = t + kayma;
        if (kare) kare(Math.min(t, son));
        if (t >= son) ben.dur(true); else requestAnimationFrame(adim);
      };
      adim();
      return soz;
    }

    async function mikrofon() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new DOMException('mikrofon yok', 'NotSupportedError');
      oturum('play-and-record');
      return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } });
    }
    const mikKapat = a => { if (a) a.getTracks().forEach(t => t.stop()); if (akis === a) akis = null; oturum('playback'); };

    /** Repliği kaydeder: görüntü 'hazirlik' sn önceden sessiz başlar, replik penceresi bitince kendiliğinden durur.
     *  {t, ham} ya da null (ses yok / vazgeçildi) döndürür. */
    async function kaydet(r, sure, { hazirlik = 2.4, kare, seviye, izin } = {}) {
      dur(); ac();
      const a = await mikrofon();
      if (bitti || (izin && !izin())) { mikKapat(a); return null; }
      akis = a;
      const kaynak = ctx.createMediaStreamSource(a), isle = ctx.createScriptProcessor(2048, 1, 1), sus = ctx.createGain();
      sus.gain.value = 0; isle.connect(sus); sus.connect(ctx.destination);
      const parca = []; let ilk = null, saat = null;
      isle.onaudioprocess = e => {
        const x = e.inputBuffer.getChannelData(0);
        if (seviye) { let m = 0; for (let i = 0; i < x.length; i += 4) m = Math.max(m, Math.abs(x[i])); seviye(m); }
        if (!saat) return;
        if (ilk === null) ilk = saat() - x.length / ctx.sampleRate;
        parca.push(new Float32Array(x));
      };
      let tamam = false;
      try {
        const b = Math.max(0, r.bas - hazirlik);
        kaynak.connect(isle);
        tamam = await oynat({ bas: b, donuk: hazirlik - r.bas, son: Math.min(sure, r.son + PAY_SON), kare, basladi: s => { saat = s; } });
      } finally { isle.onaudioprocess = null; kaynak.disconnect(); isle.disconnect(); sus.disconnect(); mikKapat(a); }
      if (!tamam || ilk === null) return null;
      return kes(parca, ilk - GECIKME, r);
    }

    /** Ham kayıttan replik penceresini alır, sesi yükseltir. */
    function kes(parca, t0, r) {
      const hz = ctx.sampleRate, n = parca.reduce((m, p) => m + p.length, 0), x = new Float32Array(n);
      let o = 0; parca.forEach(p => { x.set(p, o); o += p.length; });
      const i0 = Math.max(0, Math.round((r.bas - PAY_BAS - t0) * hz)), y = x.slice(i0, Math.min(n, Math.round((r.son + PAY_SON - t0) * hz)));
      if (y.length < hz * 0.2) return null;
      const w = Math.round(hz * 0.02); let enYuksek = 0, tepe = 0;
      for (let i = 0; i + w <= y.length; i += w) { let t = 0; for (let j = i; j < i + w; j++) { t += y[j] * y[j]; tepe = Math.max(tepe, Math.abs(y[j])); } enYuksek = Math.max(enYuksek, Math.sqrt(t / w)); }
      if (enYuksek < 0.008) return null;
      const kaz = Math.min(12, 0.9 / tepe), sol = Math.round(hz * 0.02);
      for (let i = 0; i < y.length; i++) y[i] *= kaz * Math.min(1, i / sol, (y.length - 1 - i) / sol);
      return { t: t0 + i0 / hz, ham: tampon(y, hz) };
    }
    function tampon(y, hz) { const b = ctx.createBuffer(1, y.length, hz); b.copyToChannel(y, 0); return b; }

    /** Süreyi koruyarak perdeyi değiştirir: önce WSOLA ile uzat/kısalt, sonra o oranda hızlı oku. */
    function perde(buf, oran) {
      const x = buf.getChannelData(0), hz = buf.sampleRate, P = Math.round(hz * 0.04), A = P >> 1, ara = Math.round(hz * 0.01);
      const m = Math.ceil(x.length * oran), u = new Float32Array(m + P);
      let onceki = 0;
      for (let c = 0; c < m; c += A) {
        const hedef = Math.round(c / oran); let en = hedef;
        if (c) { // önceki parçanın doğal devamına en çok benzeyen yeri ara
          let iyi = -Infinity;
          for (let d = -ara; d <= ara; d += 4) { const q = hedef + d; if (q < 0) continue; let t = 0; for (let i = 0; i < A; i += 4) t += (x[q + i] || 0) * (x[onceki + A + i] || 0); if (t > iyi) { iyi = t; en = q; } }
        }
        for (let i = 0; i < P; i++) u[c + i] += (x[en + i] || 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / P));
        onceki = en;
      }
      const y = new Float32Array(x.length);
      for (let i = 0; i < y.length; i++) { const p = i * oran, k = p | 0, f = p - k; y[i] = (u[k] || 0) * (1 - f) + (u[k + 1] || 0) * f; }
      return tampon(y, hz);
    }
    function efektle(ham, ad) {
      const e = EFEKT[ad]; let b = ham;
      if (e.perde) b = perde(b, e.perde);
      if (e.yanki) {
        const [sn, geri, kat] = e.yanki, x = b.getChannelData(0), d = Math.round(sn * b.sampleRate), y = new Float32Array(x.length + d * 5), w = new Float32Array(y.length);
        for (let i = 0; i < y.length; i++) { w[i] = (x[i] || 0) + (i >= d ? w[i - d] * geri : 0); y[i] = (x[i] || 0) * 0.8 + (i >= d ? w[i - d] * kat : 0); }
        b = tampon(y, b.sampleRate);
      }
      return b;
    }

    /** Tuval görüntüsünü ve karışık sesi videoya yazar. Desteklenmiyorsa null. */
    function cekici(tuval) {
      if (!window.MediaRecorder || !tuval.captureStream) return null;
      const tip = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t));
      if (!tip) return null;
      try {
        ac();
        const hedef = ctx.createMediaStreamDestination(), goruntu = tuval.captureStream(24);
        const rec = new MediaRecorder(new MediaStream([...goruntu.getVideoTracks(), ...hedef.stream.getAudioTracks()]), { mimeType: tip, videoBitsPerSecond: 2500000, audioBitsPerSecond: 128000 });
        const parca = []; rec.ondataavailable = e => { if (e.data.size) parca.push(e.data); };
        const sonuc = new Promise(coz => { rec.onstop = () => { goruntu.getTracks().forEach(t => t.stop()); coz(parca.length ? new Blob(parca, { type: tip.split(';')[0] }) : null); }; rec.onerror = () => coz(null); });
        return { cikis: hedef, basla: () => rec.start(), bitir: () => { if (rec.state !== 'inactive') rec.stop(); return sonuc; }, sonuc };
      } catch (e) { return null; }
    }

    function kapat() { bitti = true; dur(); mikKapat(akis); if (adres) URL.revokeObjectURL(adres); video.removeAttribute('src'); video.load(); if (ctx) ctx.close().catch(() => {}); }
    return { ac, yukle, klipYukle, filmTak, sar, oynat, kaydet, efektle, cekici, dur, kapat };
  };
  window.Dublaj.EFEKT = EFEKT;
})();

/* Ters Ses — ses motoru: kelime sesini yükler, mikrofondan kaydeder, ters çevirir ve çalar.
 * Kayıtlar yalnızca bellekte tutulur. Çevrimiçi odada paketle() ile küçültülüp odadakilere gider (oda.js). */
(function () {
  'use strict';
  const HIZ = 22050;
  const KARE = 0.02; // sessizlik ölçümü için pencere (sn)

  window.TersSes.motor = function () {
    let ctx = null, calan = null, kayit = null, bitti = false;
    const cache = new Map();

    function ac() {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
      return ctx;
    }
    // iPhone: çalarken sessiz tuşuna takılma, kayıttan sonra sesi ahizeye verme
    function oturum(tip) { try { if (navigator.audioSession) navigator.audioSession.type = tip; } catch (e) { /* desteklenmiyor */ } }

    function ters(buf) {
      const out = ctx.createBuffer(1, buf.length, buf.sampleRate);
      out.copyToChannel(Float32Array.from(buf.getChannelData(0)).reverse(), 0);
      return out;
    }

    /** Baştaki ve sondaki sessizliği atar, sesi yükseltir. Ses yoksa null. */
    function kirp(buf) {
      const x = buf.getChannelData(0), n = Math.max(1, Math.round(buf.sampleRate * KARE)), rms = [];
      for (let i = 0; i + n <= x.length; i += n) { let t = 0; for (let j = i; j < i + n; j++) t += x[j] * x[j]; rms.push(Math.sqrt(t / n)); }
      const enYuksek = rms.reduce((a, b) => Math.max(a, b), 0);
      if (enYuksek < 0.006) return null;
      const esik = Math.max(0.004, enYuksek * 0.08);
      const a = rms.findIndex(v => v > esik);
      let b = rms.length - 1; while (b > a && rms[b] <= esik) b--;
      const bas = Math.max(0, (a - 4) * n), son = Math.min(x.length, (b + 6) * n);
      const y = x.slice(bas, son);
      const tepe = y.reduce((m, v) => Math.max(m, Math.abs(v)), 0), kaz = Math.min(12, 0.9 / tepe);
      const solma = Math.min(n, y.length >> 1); // uçlarda tık sesi olmasın
      for (let i = 0; i < y.length; i++) y[i] *= kaz * Math.min(1, i / solma, (y.length - 1 - i) / solma);
      const out = ctx.createBuffer(1, y.length, buf.sampleRate);
      out.copyToChannel(y, 0);
      return out;
    }

    const cift = duz => ({ duz, ters: ters(duz) });

    /** Sesi çevrimiçi göndermek için küçültür: 22 kHz, örnek başına 1 bayt (mu-law), base64. */
    function paketle(buf) {
      const x = buf.getChannelData(0), oran = buf.sampleRate / HIZ, n = Math.floor(x.length / oran), b = new Uint8Array(n);
      for (let i = 0; i < n; i++) {
        const a = Math.floor(i * oran), son = Math.max(a + 1, Math.floor((i + 1) * oran)); let t = 0;
        for (let j = a; j < son; j++) t += x[j];
        const v = Math.max(-1, Math.min(1, t / (son - a)));
        b[i] = Math.round((Math.sign(v) * Math.log1p(255 * Math.abs(v)) / Math.log(256) + 1) * 127.5);
      }
      let m = ''; for (let i = 0; i < n; i += 8192) m += String.fromCharCode.apply(null, b.subarray(i, i + 8192));
      return btoa(m);
    }
    function paketAc(p) {
      const m = atob(p); ac();
      const buf = ctx.createBuffer(1, Math.max(1, m.length), HIZ), y = buf.getChannelData(0);
      for (let i = 0; i < m.length; i++) { const v = m.charCodeAt(i) / 127.5 - 1; y[i] = Math.sign(v) * (Math.pow(256, Math.abs(v)) - 1) / 255; }
      return cift(buf);
    }

    async function yukle(kelime) {
      ac();
      if (cache.has(kelime)) return cache.get(kelime);
      const r = await fetch(window.TersSes.dosya(kelime));
      if (!r.ok) throw new Error('ses yok: ' + kelime);
      const c = cift(await ctx.decodeAudioData(await r.arrayBuffer()));
      cache.set(kelime, c);
      return c;
    }

    function dur() {
      if (!calan) return;
      const c = calan; calan = null;
      c.src.onended = null;
      try { c.src.stop(); } catch (e) { /* zaten durmuş */ }
      c.bitince();
    }

    /** Çalar; bitince ya da durdurulunca çözülen bir söz döndürür. ilerle(0..1) her karede çağrılır. */
    function cal(buf, { hiz = 1, ilerle } = {}) {
      dur(); ac(); oturum('playback');
      return new Promise(coz => {
        const src = ctx.createBufferSource();
        src.buffer = buf; src.playbackRate.value = hiz; src.connect(ctx.destination);
        const ben = { src, bitince: coz };
        calan = ben;
        const t0 = ctx.currentTime, sure = buf.duration / hiz;
        const kare = () => { if (calan !== ben) return; if (ilerle) ilerle(Math.min(1, (ctx.currentTime - t0) / sure)); requestAnimationFrame(kare); };
        src.onended = () => { if (calan === ben) calan = null; coz(); };
        src.start(); kare();
      });
    }

    /** Kaydı başlatır. {dur(), sonuc: Promise<{duz,ters}|null>} döndürür; null = ses duyulmadı ya da iptal. */
    async function kaydet({ enFazla = 6, seviye } = {}) {
      dur(); ac();
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) throw new DOMException('mikrofon yok', 'NotSupportedError');
      oturum('play-and-record');
      let akis;
      try { akis = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } }); }
      catch (e) { oturum('playback'); throw e; }
      if (bitti) { akis.getTracks().forEach(t => t.stop()); return null; }
      const rec = new MediaRecorder(akis), parca = [];
      const kaynak = ctx.createMediaStreamSource(akis), olc = ctx.createAnalyser(), veri = new Uint8Array(512);
      olc.fftSize = 512; kaynak.connect(olc);
      const ben = { iptal: false };
      const zaman = setTimeout(() => ben.dur(), enFazla * 1000);
      const t0 = performance.now();
      const kare = () => {
        if (kayit !== ben) return;
        olc.getByteTimeDomainData(veri);
        let m = 0; veri.forEach(v => { m = Math.max(m, Math.abs(v - 128) / 128); });
        if (seviye) seviye(m, Math.min(1, (performance.now() - t0) / (enFazla * 1000)));
        requestAnimationFrame(kare);
      };
      ben.dur = () => { if (rec.state !== 'inactive') rec.stop(); };
      ben.sonuc = new Promise((coz, red) => {
        rec.ondataavailable = e => { if (e.data.size) parca.push(e.data); };
        rec.onstop = async () => {
          clearTimeout(zaman); if (kayit === ben) kayit = null;
          akis.getTracks().forEach(t => t.stop()); kaynak.disconnect(); oturum('playback');
          if (ben.iptal || bitti || !parca.length) return coz(null);
          try {
            const ham = await ctx.decodeAudioData(await new Blob(parca, { type: rec.mimeType }).arrayBuffer());
            const duz = kirp(ham);
            coz(duz && cift(duz));
          } catch (e) { red(e); }
        };
      });
      kayit = ben;
      rec.start(); kare();
      return ben;
    }

    /** Dürtme uyarısı: iki kısa bip. Kayıt sürerken ya da ses çalarken susar. */
    function bip() {
      if (kayit || calan || !ctx || ctx.state !== 'running') return;
      [0, 0.16].forEach((t, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain(), b = ctx.currentTime + t;
        o.frequency.value = i ? 880 : 660; g.gain.setValueAtTime(0.18, b); g.gain.exponentialRampToValueAtTime(0.001, b + 0.14);
        o.connect(g); g.connect(ctx.destination); o.start(b); o.stop(b + 0.15);
      });
    }

    function iptal() { dur(); if (kayit) { kayit.iptal = true; kayit.dur(); } }
    function kapat() { bitti = true; iptal(); if (ctx) ctx.close().catch(() => {}); }

    return { ac, paketle, paketAc, yukle, cal, dur, kaydet, bip, iptal, kapat };
  };
})();

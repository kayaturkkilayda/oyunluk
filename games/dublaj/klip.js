/* Dublaj Stüdyosu — oyuncunun kendi klibi. Dosya yalnızca tarayıcıda açılır, hiçbir yere gönderilmez.
 * Konuşma pencerelerinde her frekans çevredeki konuşmasız anların düzeyine indirilir (tools/dublaj/kes.py ile aynı yöntem). */
(function () {
  'use strict';
  const N = 2048, H = 512, KOL = 0.12;
  const EN_COK_MB = 200, EN_UZUN = 60;

  // Yerinde karmaşık FFT (2'nin kuvveti)
  const cosT = new Float64Array(N / 2), sinT = new Float64Array(N / 2), ham = new Float64Array(N);
  for (let i = 0; i < N / 2; i++) { cosT[i] = Math.cos(2 * Math.PI * i / N); sinT[i] = Math.sin(2 * Math.PI * i / N); }
  for (let i = 0; i < N; i++) ham[i] = Math.sqrt(0.5 - 0.5 * Math.cos(2 * Math.PI * i / N));
  function fft(re, im) {
    for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let u = 2; u <= N; u <<= 1) for (let i = 0; i < N; i += u) for (let k = 0, a = N / u; k < u / 2; k++) {
      const p = i + k, q = p + u / 2, c = cosT[k * a], s = -sinT[k * a], x = re[q] * c - im[q] * s, y = re[q] * s + im[q] * c;
      re[q] = re[p] - x; im[q] = im[p] - y; re[p] += x; im[p] += y;
    }
  }

  /** Bir kanalın konuşma pencerelerini temizler. pencere: [[bas, son]] sn. */
  function temizle(x, hz, pencere) {
    const kare = Math.floor((x.length - N) / H), y = Float32Array.from(x), re = new Float64Array(N), im = new Float64Array(N);
    const icinde = i => { const t = (i * H + N / 2) / hz; return pencere.some(([a, b]) => t > a - KOL && t < b + KOL); };
    const oku = i => { for (let k = 0; k < N; k++) { re[k] = x[i * H + k] * ham[k]; im[k] = 0; } fft(re, im); };
    const dis = []; for (let i = 0; i < kare; i++) if (!icinde(i)) dis.push(i);
    pencere.forEach(([a, b]) => {
      const orta = ((a + b) / 2 * hz - N / 2) / H, i0 = Math.max(0, Math.floor(((a - KOL) * hz - N / 2) / H)), i1 = Math.min(kare - 1, Math.ceil(((b + KOL) * hz - N / 2) / H));
      const yakin = dis.slice().sort((p, q) => Math.abs(p - orta) - Math.abs(q - orta)).slice(0, 100);
      const tavan = new Float64Array(N / 2 + 1);
      if (yakin.length >= 12) {
        const g = yakin.map(i => { oku(i); return Float32Array.from({ length: N / 2 + 1 }, (_, k) => Math.hypot(re[k], im[k])); });
        for (let k = 0; k <= N / 2; k++) tavan[k] = 1.1 * g.map(v => v[k]).sort((p, q) => p - q)[g.length >> 1];
      } // çevrede konuşmasız an yoksa pencere tamamen susar
      const bas = i0 * H, son = i1 * H + N, top = new Float64Array(son - bas), agirlik = new Float64Array(son - bas);
      for (let i = i0; i <= i1; i++) {
        oku(i);
        for (let k = 0; k <= N / 2; k++) { const m = Math.hypot(re[k], im[k]), c = m > tavan[k] ? tavan[k] / m : 1; re[k] *= c; im[k] *= c; if (k && k < N / 2) { re[N - k] *= c; im[N - k] *= c; } }
        for (let k = 0; k < N; k++) im[k] = -im[k];
        fft(re, im); // eşlenik alıp ileri dönüşüm = ters dönüşüm
        for (let k = 0; k < N; k++) { const o = i * H - bas + k; top[o] += re[k] / N * ham[k]; agirlik[o] += ham[k] * ham[k]; }
      }
      // yalnızca örtüşmenin tam olduğu iç bölge yazılır, kenarlar karışımdaki geçişte kalır
      const w0 = i0 === 0 ? 0 : N - H, w1 = top.length - (N - H);
      for (let o = w0; o < w1; o++) if (agirlik[o] > 0.1) y[bas + o] = top[o] / agirlik[o];
    });
    return y;
  }

  /** Dosyanın sesinden kesiti alır: {orj, fon}. Ses yoksa sessiz tampon ve sesYok. */
  async function sesHazirla(ctx, dosya, [bas, son], pencere) {
    let tum = null;
    try { tum = await ctx.decodeAudioData(await dosya.arrayBuffer()); } catch (e) { /* ses izi yok ya da okunamadı */ }
    const hz = ctx.sampleRate, n = Math.max(1, Math.round((son - bas) * hz)), kn = tum ? Math.min(2, tum.numberOfChannels) : 1;
    const orj = ctx.createBuffer(kn, n, hz), fon = ctx.createBuffer(kn, n, hz);
    if (!tum) return { orj, fon, sesYok: true };
    const i0 = Math.round(bas * hz); let tepe = 0;
    const x = Array.from({ length: kn }, (_, c) => { const v = new Float32Array(n); v.set(tum.getChannelData(c).subarray(i0, i0 + n)); for (let i = 0; i < n; i++) tepe = Math.max(tepe, Math.abs(v[i])); return v; });
    const kaz = tepe ? Math.min(8, 0.9 / tepe) : 1;
    for (let c = 0; c < kn; c++) {
      for (let i = 0; i < n; i++) x[c][i] *= kaz;
      orj.copyToChannel(x[c], c);
      await new Promise(r => setTimeout(r)); // arayüz donmasın
      fon.copyToChannel(temizle(x[c], hz, pencere), c);
    }
    return { orj, fon };
  }

  window.Dublaj.klip = { temizle, sesHazirla, EN_COK_MB, EN_UZUN };
})();

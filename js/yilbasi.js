/*
 * Oyunluk yılbaşı teması.
 * - <html> etiketine "yilbasi" sınıfı ekler; renkler ve süsler css/yilbasi.css içinde.
 * - Üst menüye aç/kapa düğmesi koyar, tercih bu cihazda saklanır (varsayılan: açık).
 * - Sayfaya hafif bir kar yağışı katmanı ekler (tıklamaları engellemez, "hareketi azalt" ayarına uyar).
 * - Tuval kullanan oyunlar için Portal.xmas.paint(ctx, W, H, seed) sahneye kar ve süs çizer.
 */
(function () {
  'use strict';
  const Portal = window.Portal;
  const KEY = 'oyunluk.yilbasi';
  const listeners = [];
  let on = Portal.store.get(KEY, true) !== false;

  function rng(seed) {
    let a = seed >>> 0;
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }

  // ---------- tuval sahneleri için kış süsü ----------
  const BULBS = ['#ff4d4d', '#ffd23f', '#3ddc84', '#4da3ff', '#ff7ad9'];
  function paint(c, W, H, seed) {
    const R = rng((seed || 1) * 2654435761);
    const u = Math.max(W, H) / 1000; // ölçek birimi
    c.save();
    // soğuk, karlı ışık
    c.globalCompositeOperation = 'multiply';
    c.fillStyle = 'rgba(214,228,255,.32)'; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'source-over';
    const haze = c.createLinearGradient(0, 0, 0, H);
    haze.addColorStop(0, 'rgba(255,255,255,.22)'); haze.addColorStop(.5, 'rgba(255,255,255,0)'); haze.addColorStop(1, 'rgba(255,255,255,.12)');
    c.fillStyle = haze; c.fillRect(0, 0, W, H);

    // altta kar yığını
    const base = H - 26 * u;
    c.beginPath(); c.moveTo(0, H); c.lineTo(0, base);
    for (let x = 0; x <= W + 60 * u; x += 60 * u) c.quadraticCurveTo(x + 30 * u, base - (6 + R() * 16) * u, x + 60 * u, base + (R() * 8 - 4) * u);
    c.lineTo(W, H); c.closePath();
    c.fillStyle = '#f4f8ff'; c.fill();
    c.strokeStyle = 'rgba(150,180,220,.55)'; c.lineWidth = 2.5 * u; c.stroke();

    // durgun kar taneleri
    for (let i = 0; i < 160; i++) {
      const x = R() * W, y = R() * H, r = (1.2 + R() * 3.2) * u;
      c.globalAlpha = .45 + R() * .45;
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill();
    }
    c.globalAlpha = 1;

    // üstte ışıklı girland
    const swags = Math.max(3, Math.round(W / (330 * u)));
    const sw = W / swags, sag = 34 * u;
    let k = 0;
    for (let s = 0; s < swags; s++) {
      const x0 = s * sw, x1 = x0 + sw, y0 = -2 * u;
      c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, y0 + sag * 2, x1, y0);
      c.strokeStyle = '#1f6b3a'; c.lineWidth = 7 * u; c.lineCap = 'round'; c.stroke();
      c.strokeStyle = '#2f8f4e'; c.lineWidth = 3 * u; c.stroke();
      const n = 6;
      for (let i = 1; i < n; i++) {
        const t = i / n, x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * (x0 + x1) / 2 + t * t * x1;
        const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * y0;
        const col = BULBS[k++ % BULBS.length];
        c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(x, y + 9 * u, 11 * u, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#5b5b5b'; c.fillRect(x - 3 * u, y + 1 * u, 6 * u, 5 * u);
        c.fillStyle = col; c.beginPath(); c.ellipse(x, y + 11 * u, 5.5 * u, 7.5 * u, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(x - 1.8 * u, y + 8.5 * u, 1.8 * u, 0, Math.PI * 2); c.fill();
      }
      // köşe fiyonku
      c.fillStyle = '#d62f3a';
      c.beginPath(); c.ellipse(x0 - 9 * u, 6 * u, 10 * u, 6 * u, -.5, 0, Math.PI * 2); c.ellipse(x0 + 9 * u, 6 * u, 10 * u, 6 * u, .5, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(x0, 6 * u, 4.5 * u, 0, Math.PI * 2); c.fillStyle = '#a81f2a'; c.fill();
    }
    c.restore();
  }

  // ---------- yağan kar katmanı ----------
  let snow = null;
  function startSnow() {
    if (snow || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cv = document.createElement('canvas');
    cv.className = 'yb-snow'; cv.setAttribute('aria-hidden', 'true');
    const ctx = cv.getContext('2d');
    let w = 0, h = 0, dpr = 1, flakes = [], raf = 0, last = 0;
    function size() {
      const host = cv.parentElement === document.body ? null : cv.parentElement;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = host ? host.clientWidth : innerWidth; h = host ? host.clientHeight : innerHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      const want = Math.round(Math.min(90, w * h / 14000));
      while (flakes.length < want) flakes.push(flake(true));
      flakes.length = want;
    }
    function flake(any) { return { x: Math.random() * w, y: any ? Math.random() * h : -10, r: 1 + Math.random() * 2.6, v: 18 + Math.random() * 38, sway: Math.random() * 6.28, a: .45 + Math.random() * .5 }; }
    function frame(t) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(.05, (t - (last || t)) / 1000); last = t;
      if (document.hidden) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.v * dt; f.sway += dt * .9; f.x += Math.sin(f.sway) * 12 * dt;
        if (f.y > h + 8) Object.assign(f, flake(false));
        ctx.globalAlpha = f.a; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fillStyle = '#fff'; ctx.fill();
      }
    }
    function place() { // tam ekranda kar, tam ekran öğesinin içinde yağsın
      const fs = document.fullscreenElement;
      (fs || document.body).appendChild(cv);
      cv.classList.toggle('in-fs', !!fs);
      size();
    }
    place();
    addEventListener('resize', size);
    document.addEventListener('fullscreenchange', place);
    raf = requestAnimationFrame(frame);
    snow = { stop() { cancelAnimationFrame(raf); removeEventListener('resize', size); document.removeEventListener('fullscreenchange', place); cv.remove(); snow = null; } };
  }

  // ---------- aç/kapa ----------
  function apply() {
    document.documentElement.classList.toggle('yilbasi', on);
    const b = document.getElementById('yb-toggle');
    if (b) { b.setAttribute('aria-pressed', String(on)); b.title = on ? 'Yılbaşı temasını kapat' : 'Yılbaşı temasını aç'; }
    if (on) startSnow(); else if (snow) snow.stop();
  }
  function set(v) {
    on = !!v; Portal.store.set(KEY, on); apply();
    listeners.forEach(fn => { try { fn(on); } catch (e) { console.warn(e); } });
  }

  function addToggle() {
    const bar = document.querySelector('.topbar .wrap');
    if (!bar || document.getElementById('yb-toggle')) return;
    const b = document.createElement('button');
    b.id = 'yb-toggle'; b.type = 'button'; b.className = 'yb-toggle';
    b.innerHTML = '<span aria-hidden="true">❄️</span><span class="yb-label">Yılbaşı</span>';
    b.addEventListener('click', () => set(!on));
    bar.appendChild(b);
  }

  Portal.xmas = {
    get on() { return on; },
    set,
    onChange(fn) { listeners.push(fn); return () => { const i = listeners.indexOf(fn); if (i >= 0) listeners.splice(i, 1); }; },
    paint,
  };

  // Tema değişince ana sayfa kapaklarını yeniden çiz; oyun içindeysek sahneler bir sonraki bölümde güncellenir.
  Portal.xmas.onChange(() => {
    if (!location.hash.startsWith('#oyun-')) window.dispatchEvent(new HashChangeEvent('hashchange'));
  });

  addToggle();
  apply();
})();

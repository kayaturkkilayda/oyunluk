/*
 * Hamam Böceği ile Diva — çevrimiçi bağlantı.
 * İki yol var, ikisi de aynı küçük arayüzü verir: { kind, send(obj), onMsg(fn), onLeave(fn), close() }
 *  1) Claude artifact sayfasında: platformun "room" yeteneği (oda koduyla adlandırılmış oda, presence ile durum paylaşımı).
 *  2) Başka her yerde (ör. GitHub Pages): PeerJS ile tarayıcıdan tarayıcıya WebRTC. Oda kodu ev sahibinin kimliği olur.
 * Oyunun kendisi hangi yolun kullanıldığını bilmez; her iki taraf saniyede ~20 kez kendi durumunu yollar.
 */
(function () {
  'use strict';
  const PEERJS_URL = window.BD_PEERJS_URL || 'https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';
  const ID_PREFIX = 'oyunluk-bocekdiva-';
  // Yedek yol: tarayıcılar doğrudan bağlanamazsa (okul/ev ağı, mobil internet) mesajlar herkese açık bir MQTT aktarıcısından geçer.
  const MQTT_URL = window.BD_MQTT_URL || 'https://cdn.jsdelivr.net/npm/mqtt@5.10.1/dist/mqtt.min.js';
  const MQTT_BROKERS = window.BD_MQTT_BROKERS || ['wss://broker.hivemq.com:8884/mqtt', 'wss://broker.emqx.io:8084/mqtt'];
  const LETTERS = 'ABCDEFGHJKLMNPRSTUVYZ';

  function makeCode() { let s = ''; for (let i = 0; i < 4; i++) s += LETTERS[Math.floor(Math.random() * LETTERS.length)]; return s; }
  function cleanCode(s) { return String(s || '').toLocaleUpperCase('tr').replace(/İ/g, 'I').replace(/[^A-Z]/g, '').slice(0, 4); }

  function emitter() {
    const msg = [], leave = [];
    return {
      onMsg(fn) { msg.push(fn); },
      onLeave(fn) { leave.push(fn); },
      _msg(o, from) { msg.forEach(fn => { try { fn(o, from); } catch (e) { console.warn(e); } }); },
      _leave(from) { leave.forEach(fn => { try { fn(from); } catch (e) { console.warn(e); } }); },
    };
  }
  const timeout = (ms, text) => new Promise((_, rej) => setTimeout(() => rej(new Error(text)), ms));

  // ---------------------------------------------------------------- 1) artifact odası
  let roomP = null;
  function getRoom() {
    if (!roomP) {
      roomP = (window.claude && typeof window.claude.use === 'function')
        ? Promise.race([window.claude.use('room'), new Promise(r => setTimeout(() => r(null), 6000))]).catch(() => null)
        : Promise.resolve(null);
    }
    return roomP;
  }
  async function openRoom(code) {
    const room = await getRoom();
    if (!room) return null;
    const nr = await room.join('bocekdiva-' + code.toLowerCase());
    const ev = emitter();
    const unsub = nr.onPeers(ch => {
      for (const p of ch.joined.concat(ch.updated)) if (!p.sameTab && p.presence && p.presence.s) ev._msg(p.presence.s, p.peer);
      for (const p of ch.left) if (!p.sameTab) ev._leave(p.peer);
    });
    return Object.assign(ev, {
      kind: 'room',
      send(o) { nr.presence({ s: o }).catch(() => { /* geçici kopukluk */ }); },
      close() { try { unsub(); } catch (e) { /* yok */ } nr.leave().catch(() => {}); },
    });
  }

  // ---------------------------------------------------------------- 2) PeerJS
  let peerLib = null;
  function loadPeer() {
    if (window.Peer) return Promise.resolve(window.Peer);
    if (!peerLib) {
      peerLib = new Promise((res, rej) => {
        const s = document.createElement('script');
        s.src = PEERJS_URL; s.async = true;
        s.onload = () => window.Peer ? res(window.Peer) : rej(new Error('Bağlantı kütüphanesi yüklenemedi.'));
        s.onerror = () => { peerLib = null; rej(new Error('Bağlantı kütüphanesi yüklenemedi. İnternet bağlantını kontrol et.')); };
        document.head.appendChild(s);
      });
    }
    return peerLib;
  }
  const peerOpts = () => Object.assign({ debug: 0 }, window.BD_PEER_OPTS || {});

  async function peerHost(code) {
    const Peer = await loadPeer();
    const ev = emitter();
    const peer = new Peer(ID_PREFIX + code, peerOpts());
    let conn = null;
    await Promise.race([new Promise((res, rej) => {
      peer.on('open', res);
      peer.on('error', e => rej(e.type === 'unavailable-id' ? Object.assign(new Error('kod dolu'), { taken: true }) : new Error('Bağlantı sunucusuna ulaşılamadı.')));
    }), timeout(12000, 'Bağlantı sunucusuna ulaşılamadı.')]);
    peer.on('connection', c => {
      if (conn && conn.open) { c.on('open', () => { c.send({ full: true }); setTimeout(() => c.close(), 300); }); return; }
      conn = c;
      c.on('data', d => ev._msg(d, c.peer));
      c.on('close', () => { if (conn === c) conn = null; ev._leave(c.peer); });
      c.on('error', () => {});
    });
    peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) { /* yok */ } });
    return Object.assign(ev, {
      kind: 'peer',
      send(o) { if (conn && conn.open) try { conn.send(o); } catch (e) { /* yok */ } },
      close() { try { peer.destroy(); } catch (e) { /* yok */ } },
    });
  }

  async function peerJoin(code) {
    const Peer = await loadPeer();
    const ev = emitter();
    const peer = new Peer(peerOpts());
    const conn = await Promise.race([new Promise((res, rej) => {
      peer.on('error', e => rej(new Error(e.type === 'peer-unavailable' ? 'Bu kodla açık bir oda bulunamadı.' : 'Bağlantı kurulamadı.')));
      peer.on('open', () => {
        const c = peer.connect(ID_PREFIX + code, { serialization: 'json', reliable: true });
        c.on('open', () => res(c));
        c.on('error', () => rej(new Error('Bağlantı kurulamadı.')));
      });
    }), timeout(15000, 'Bağlantı kurulamadı. Kodu kontrol edip tekrar dene.')]);
    conn.on('data', d => ev._msg(d, conn.peer));
    conn.on('close', () => ev._leave(conn.peer));
    return Object.assign(ev, {
      kind: 'peer',
      send(o) { if (conn.open) try { conn.send(o); } catch (e) { /* yok */ } },
      close() { try { peer.destroy(); } catch (e) { /* yok */ } },
    });
  }

  // ---------------------------------------------------------------- 3) MQTT aktarıcı (yedek)
  let mqttLib = null;
  function loadMqtt() {
    if (window.mqtt) return Promise.resolve(window.mqtt);
    if (!mqttLib) {
      mqttLib = new Promise((res, rej) => {
        const s = document.createElement('script');
        s.src = MQTT_URL; s.async = true;
        s.onload = () => window.mqtt ? res(window.mqtt) : rej(new Error('yok'));
        s.onerror = () => { mqttLib = null; rej(new Error('yok')); };
        document.head.appendChild(s);
      });
    }
    return mqttLib;
  }
  async function mqttOpen(code, url) {
    const lib = await loadMqtt();
    const me = Math.random().toString(36).slice(2, 10), topic = 'oyunluk/bocekdiva/v1/' + code;
    const ev = emitter();
    const cl = lib.connect(url, { clientId: 'oyunluk-' + me, clean: true, connectTimeout: 6000, reconnectPeriod: 2000, keepalive: 20 });
    await Promise.race([new Promise((res, rej) => {
      cl.once('connect', () => cl.subscribe(topic, { qos: 0 }, err => err ? rej(err) : res()));
      cl.once('error', rej);
    }), timeout(7000, 'aktarıcı yok')]).catch(e => { try { cl.end(true); } catch (x) { /* yok */ } throw e; });
    cl.on('message', (t, buf) => {
      let m; try { m = JSON.parse(String(buf)); } catch (e) { return; }
      if (!m || m.f === me) return;
      if (m.bye) ev._leave(m.f); else ev._msg(m.d, m.f);
    });
    let last = 0, pend = null, tm = 0;
    const flush = () => { tm = 0; if (pend) { last = Date.now(); cl.publish(topic, JSON.stringify({ f: me, d: pend }), { qos: 0 }); pend = null; } };
    return Object.assign(ev, {
      kind: 'relay',
      // aktarıcıyı yormamak için saniyede en çok ~12 mesaj; arada kalan durumun sadece en yenisi gider
      send(o) { pend = o; const w = 80 - (Date.now() - last); if (w <= 0) flush(); else if (!tm) tm = setTimeout(flush, w); },
      close() { try { cl.publish(topic, JSON.stringify({ f: me, bye: 1 })); } catch (e) { /* yok */ } setTimeout(() => { try { cl.end(true); } catch (e) { /* yok */ } }, 200); },
    });
  }
  async function relayOpen(code) {
    for (const u of MQTT_BROKERS) { try { return await mqttOpen(code, u); } catch (e) { /* sıradaki */ } }
    return null;
  }

  // ---------------------------------------------------------------- iki yolu birleştir
  // Artifact sayfasında oda hem platform odasında hem PeerJS'te açılır; böylece biri artifact'ten,
  // diğeri GitHub Pages'ten girse de buluşurlar. İlk mesaj hangi yoldan gelirse o yol kalır, diğeri kapanır.
  function combo(list) {
    const ev = emitter();
    let chosen = null;
    list.forEach(n => {
      n.onMsg((o, from) => {
        if (!chosen) { chosen = n; list.forEach(m => { if (m !== n) try { m.close(); } catch (e) { /* yok */ } }); }
        if (chosen === n) ev._msg(o, from);
      });
      n.onLeave(from => { if (chosen === n) ev._leave(from); });
    });
    return Object.assign(ev, {
      get kind() { return (chosen || list[0]).kind; },
      send(o) { (chosen ? [chosen] : list).forEach(n => n.send(o)); },
      close() { list.forEach(n => { try { n.close(); } catch (e) { /* yok */ } }); },
    });
  }

  // ---------------------------------------------------------------- dışa açılan
  // Ev sahibi odayı aynı anda her yolda açar; katılan da hepsini dener, ev sahibini ilk duyduğu yol kalır.
  async function host() {
    for (let i = 0; i < 4; i++) {
      const code = makeCode();
      const [r, p, q] = await Promise.all([
        openRoom(code).catch(() => null),
        Promise.race([peerHost(code), timeout(7000, 'Bağlantı sunucusuna ulaşılamadı.')]).catch(e => e),
        relayOpen(code).catch(() => null),
      ]);
      if (p instanceof Error && p.taken) { [r, q].forEach(n => n && n.close()); continue; }
      const nets = [r, p instanceof Error ? null : p, q].filter(Boolean);
      if (nets.length) return { code, net: nets.length > 1 ? combo(nets) : nets[0] };
      throw (p instanceof Error ? p : new Error('Oda kurulamadı, tekrar dene.'));
    }
    throw new Error('Oda kurulamadı, tekrar dene.');
  }
  async function join(code) {
    code = cleanCode(code);
    const opened = [];
    let peerErr = null;
    const winner = await new Promise(resolve => {
      let left = 3;
      const fail = () => { if (--left === 0) resolve(null); };
      const listen = n => { if (!n) return fail(); opened.push(n); n.onMsg(() => resolve(n)); };
      openRoom(code).catch(() => null).then(listen);
      relayOpen(code).catch(() => null).then(listen);
      peerJoin(code).then(n => { opened.push(n); resolve(n); }, e => { peerErr = e; fail(); });
      setTimeout(() => resolve(null), 16000);
    });
    if (!winner) {
      opened.forEach(n => { try { n.close(); } catch (e) { /* yok */ } });
      throw (peerErr && /bulunamad/.test(peerErr.message) ? peerErr : new Error('Bağlantı kurulamadı. Kodu kontrol edip tekrar dene.'));
    }
    // geç açılan yollar da kapansın
    setTimeout(() => opened.forEach(n => { if (n !== winner) try { n.close(); } catch (e) { /* yok */ } }), 17000);
    opened.forEach(n => { if (n !== winner) try { n.close(); } catch (e) { /* yok */ } });
    return { code, net: winner };
  }

  window.BocekDivaNet = { host, join, cleanCode };
})();

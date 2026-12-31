// Recorded sounds and music that land on time. Reusable: any feature adds a table of files and plays them by name.
//  Cue27.add({ slam: { f: 'sfx_slam', hit: 0.38 }, boss: { f: 'boss', loop: 48, mu: 1 } }, 'audio/ny27/')
//  Cue27.load(['slam', 'boss'])            fetch and decode ahead of time (nothing loads by itself)
//  Cue27.fx('slam', { at: 260 })           the slam's IMPACT is heard 260 ms from now, however long its wind-up is
//  Cue27.music('boss', { fade: 1 })        crossfades; the game's own music steps aside and comes back with music(null)
// A sound that isn't ready is never played late: fx() returns false and the caller's old sound plays instead. Music that
// loads late joins at the point it should have reached. Bluetooth and other output delay is allowed for.
(function (root) {
  'use strict';
  if (root.Cue27) return;
  const T = {}; const buf = new Map(); const loading = new Map(); const FXMAX = 48; const MUMAX = 2; let live = []; let mus = null; let seq = 0; let held = false; const log = [];
  const bus = () => (root.Sound && root.Sound.bus ? root.Sound.bus() : null);
  const prefs = () => (root.Sound ? root.Sound.prefs : { sfx: true, music: true });
  const lag = (c) => { const l = c.outputLatency || c.baseLatency || 0; return l > 0 && l < 0.6 ? l : 0; };
  const url = (t) => `${t.base}${t.f}.mp3${t.v ? `?v=${t.v}` : ''}`;
  const trim = () => { for (const [mu, max] of [[1, MUMAX], [0, FXMAX]]) { const l = [...buf.keys()].filter((n) => (T[n].mu ? 1 : 0) === mu); while (l.length > max) { const n = l.find((k) => !(mus && mus.n === k)); if (!n) break; l.splice(l.indexOf(n), 1); buf.delete(n); } } };
  const get = (n) => {
    const t = T[n]; const b = bus(); if (!t || !b) return Promise.reject(new Error('sound'));
    if (buf.has(n)) { const x = buf.get(n); buf.delete(n); buf.set(n, x); return Promise.resolve(x); }
    if (!loading.has(n)) {
      loading.set(n, fetch(url(t)).then((r) => { if (!r.ok) throw new Error('sound'); return r.arrayBuffer(); }).then((a) => new Promise((ok, no) => { const p = b.ctx.decodeAudioData(a, ok, no); if (p && p.catch) p.catch(() => {}); })).then((x) => { loading.delete(n); x.lead = t.d && x.duration - t.d > 0.015 ? 0.0251 : 0; buf.set(n, x); trim(); return x; }, (e) => { loading.delete(n); throw e; }));
    }
    return loading.get(n);
  };
  const add = (t, base) => { for (const [n, x] of Object.entries(t)) T[n] = { base: base || '', hit: 0, vol: 1, ...x }; };
  const load = (names) => Promise.all((names || []).filter((n) => T[n] && (T[n].mu ? prefs().music : prefs().sfx)).map((n) => get(n).catch(() => null)));
  function fx(n, o = {}) {
    const t = T[n]; if (!t) return false; if (!prefs().sfx) return true;
    const b = bus(); if (!b || b.ctx.state !== 'running') return false;
    if (!buf.has(n)) { get(n).catch(() => {}); return false; }
    const c = b.ctx; const now = c.currentTime; const rate = o.rate || 1; const hit = (t.hit + buf.get(n).lead) / rate; // some browsers keep the file's 25 ms of silence at the front
    let when = now + (o.at || 0) / 1000 - lag(c) - hit; let off = 0;
    if (when < now + 0.003) { off = Math.max(buf.get(n).lead, Math.min(now + 0.003 - when, hit) * rate); when = now + 0.003; }
    const s = c.createBufferSource(); s.buffer = buf.get(n); s.playbackRate.value = rate; const g = c.createGain(); const v = t.vol * (o.vol == null ? 1 : o.vol) * (o.quiet ? 0.5 : 1);
    if (off > 0.004) { g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(v, when + 0.004); } else g.gain.setValueAtTime(v, when);
    if (o.dur) { g.gain.setValueAtTime(v, when + o.dur * 0.55); g.gain.exponentialRampToValueAtTime(0.0008, when + o.dur); }
    s.connect(g); let tail = g; if (o.pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, o.pan)); g.connect(p); tail = p; } tail.connect(b.sfx);
    // Too many at once turns to mush: the oldest one steps down.
    if (live.length > 16) { const x = live.shift(); try { x.g.gain.cancelScheduledValues(now); x.g.gain.setTargetAtTime(0, now, 0.03); x.s.stop(now + 0.15); } catch (e) { /* done already */ } }
    const me = { s, g }; live.push(me); s.onended = () => { live = live.filter((x) => x !== me); }; s.start(when, off); if (o.dur) s.stop(when + o.dur + 0.02);
    if (log.on) log.push({ n, kind: 'fx', rate, off, v, pan: o.pan || 0, dur: o.dur || 0, start: performance.now() + (when - now + lag(c)) * 1000, hit: performance.now() + (when - now + lag(c) + hit - off / rate) * 1000 });
    return true;
  }
  // Everything still sounding or waiting to sound stops now: for a skipped scene.
  const hush = (fade = 0.06) => { const b = bus(); if (!b) return; const t = b.ctx.currentTime; for (const x of live) { try { x.g.gain.cancelScheduledValues(t); x.g.gain.setTargetAtTime(0, t, fade / 3); x.s.stop(t + fade + 0.02); } catch (e) { /* done already */ } } live = []; };
  const hold = (on) => { if (held === on) return; held = on; try { if (root.Sound.hold) root.Sound.hold(on); } catch (e) { /* the base music just plays on */ } };
  const drop = (m, fade) => { if (!m || !m.g) return; const c = m.c; const t = c.currentTime; try { m.g.gain.cancelScheduledValues(t); m.g.gain.setValueAtTime(m.g.gain.value, t); m.g.gain.linearRampToValueAtTime(0, t + fade); m.s.onended = null; m.s.stop(t + fade + 0.05); } catch (e) { /* already over */ } if (log.on) log.push({ kind: 'end', n: m.n, at: performance.now() + fade * 1000, fade }); };
  // o.from: seconds into the piece at this moment. o.then: a piece that follows when this one ends. o.fade: crossfade seconds.
  function music(n, o = {}) {
    const me = ++seq; const t0 = performance.now() - (o.from || 0) * 1000; const fade = o.fade == null ? 0.8 : o.fade;
    if (!n || !T[n]) { drop(mus, fade); mus = null; if (!o.keep) hold(false); return Promise.resolve(false); }
    if (mus && mus.n === n && T[n].loop && !o.restart) { mus.seq = me; hold(true); return Promise.resolve(true); }
    if (!prefs().music) { drop(mus, 0.1); mus = null; return Promise.resolve(false); }
    hold(true); const old = mus; if (o.cut) { drop(old, 0.12); mus = null; }
    return get(n).then((x) => {
      if (me !== seq) return false; const b = bus(); const c = b.ctx; const t = T[n];
      const go = () => {
        if (me !== seq) return false; if (mus) drop(mus, fade); const pre = (t.loop ? 0.5 : 0) + x.lead; const s = c.createBufferSource(); s.buffer = x; const g = c.createGain(); const w = c.currentTime + 0.02;
        let pos = (performance.now() - t0) / 1000 + 0.02 + lag(c); if (t.loop) { s.loop = true; s.loopStart = pre; s.loopEnd = pre + t.loop; pos %= t.loop; } else if (pos > x.duration - 0.1) { mus = null; if (o.then) music(o.then, { fade: 1 }); return false; }
        const v = t.vol * (o.vol == null ? 1 : o.vol); const soft = o.from ? 0.15 : t.loop || fade > 1 ? Math.max(0.05, fade * 0.7) : 0.01; g.gain.setValueAtTime(0, w); g.gain.linearRampToValueAtTime(v, w + soft);
        s.connect(g); g.connect(b.music); s.start(w, pre + Math.max(0, pos)); mus = { n, s, g, c, seq: me };
        s.onended = () => { if (mus && mus.s === s) { mus = null; if (o.then) music(o.then, { fade: 1.2 }); else if (!o.keep) hold(false); } };
        if (log.on) log.push({ kind: 'mu', n, at: performance.now() + 20, pos: Math.max(0, pos), loop: t.loop || 0, v, soft }); return true;
      };
      if (c.state === 'running') return go(); const wait = () => { if (c.state === 'running') { c.removeEventListener('statechange', wait); go(); } }; c.addEventListener('statechange', wait); return false;
    }).catch(() => { if (me === seq && !mus) hold(false); return false; });
  }
  // The music steps back for a moment so an attack is heard, then comes back by itself.
  const duck = (ms = 900, k = 0.45) => { if (!mus || document.hidden) return; const p = mus.g.gain; const t = mus.c.currentTime; const v = T[mus.n].vol; try { p.cancelScheduledValues(t); p.setTargetAtTime(v * k, t, 0.05); p.setTargetAtTime(v, t + ms / 1000, 0.28); } catch (e) { /* the music just plays on */ } };
  const pause = () => { if (!mus) return; if (document.hidden) { try { mus.g.gain.setTargetAtTime(0, mus.c.currentTime, 0.05); } catch (e) { /* */ } } else { try { mus.g.gain.setTargetAtTime(T[mus.n].vol, mus.c.currentTime, 0.2); } catch (e) { /* */ } } };
  document.addEventListener('visibilitychange', pause);
  root.Cue27 = { add, load, fx, hush, duck, music, has: (n) => !!T[n], ready: (n) => buf.has(n), now: () => (mus ? mus.n : null), T, log };
})(window);

// Sound for everything new in the next update (docs/audio28/README.md).
//  Aud28.fx(name, { vol, rate, pan, at })   one sound, now or not at all: a sound that hasn't loaded is never played late.
//  Aud28.amb(name, { vol })                 a room tone that fades in; amb('') fades it out. Used by watching a battle.
// Every other room tone follows the screen by itself: it fades in with the screen and out when you leave, go into a battle, or
// put the phone down. Everything obeys the game's own sound switch and volume. Nothing loads until a screen that needs it opens.
(function (root) {
  'use strict'; if (root.Aud28 || typeof document === 'undefined') return;
  const ON = false; const on = () => ON || !!root.__aud28; const S = () => root.Sound; const C = root.Cue27; if (!C) return;
  const T = { /*snd*/
    a_cal: { f: 'a_cal', v: '8337a1' },
    a_crowd: { f: 'a_crowd', v: '63bebf' },
    a_hangar: { f: 'a_hangar', v: 'cc1afe' },
    a_place: { f: 'a_place', v: '516074' },
    a_vault: { f: 'a_vault', v: '26e3b9' },
    cardback: { f: 'cardback', vol: 0.65, v: '9b23f1' },
    cardflip: { f: 'cardflip', vol: 0.7, v: '4a9327' },
    drawer: { f: 'drawer', v: 'f5fd86' },
    drawerin: { f: 'drawerin', v: '3f7414' },
    fight: { f: 'fight', vol: 0.85, v: '0e2268' },
    giftin: { f: 'giftin', v: 'f9dd4f' },
    giftnew: { f: 'giftnew', v: '09945c' },
    giftopen: { f: 'giftopen', v: '617d8d' },
    giftsend: { f: 'giftsend', v: '8ac0c3' },
    hyper: { f: 'hyper', vol: 0.75, v: 'ab6821' },
    key: { f: 'key', vol: 0.6, v: '9ed90d' },
    ko: { f: 'ko', v: 'be3282' },
    nope: { f: 'nope', vol: 0.6, v: 'a243ff' },
    panel: { f: 'panel', vol: 0.5, v: '5ad923' },
    plopen: { f: 'plopen', v: '579dba' },
    reveal: { f: 'reveal', v: 'bc5ac4' },
    shutp: { f: 'shutp', vol: 0.5, v: '0e2f17' },
    swap: { f: 'swap', v: 'cde0df' },
    tab: { f: 'tab', vol: 0.55, v: '92abdb' },
    tap: { f: 'tap', vol: 0.5, v: 'c198c4' },
    tick: { f: 'tick', vol: 0.45, v: '726379' },
    turn: { f: 'turn', v: 'c8f854' },
    ultkey: { f: 'ultkey', v: '5f6732' },
    ultready: { f: 'ultready', v: 'dbbd74' },
    vote: { f: 'vote', v: 'b04f98' },
  /*end*/ };
  C.add(Object.fromEntries(Object.entries(T).map(([n, x]) => [`u_${n}`, x])), 'audio/aud28/');
  const has = (q) => !!document.querySelector(q); const inB = () => document.body.classList.contains('in-battle');
  // ---------- one sound at a time for the small things ----------
  const SMALL = { tap: 1, tab: 1, tick: 1, key: 1, panel: 1, shutp: 1, turn: 1 }; let lastT = -1e9; let big = -1e9; let mute = 0;
  function fx(n, o = {}) {
    if (!on() || !T[n] || document.hidden) return false; const t = performance.now(); const gap = n === 'tick' ? 38 : 60; if (o.at == null && SMALL[n] && (t - lastT < gap || (n !== 'tick' && t - big < 90))) return true;
    let ok = false; try { ok = C.fx(`u_${n}`, o); } catch (e) { ok = false; } if (ok) { if (SMALL[n]) lastT = t; else big = t; mute = t + 90; } return ok;
  }
  // ---------- what was pressed ----------
  const NEW = '.sq28,.cw28,.pg28,.hb28,.g28,.g28-pop,.g28-tile,.g28-b,.rf28,.seg28,.fb28,.fl28,.gc28,.gc28-c,.cs28,.wl28,.w28,.w28-n,.w28-e,.w28-c,.w28-pk,.lbc27,.b28,[data-side]';
  // [what, its sound, 1 = the screen plays it itself]
  const MAP = [
    ['.cw28-t button,.cw28-t .hn-btn', 'tap'], ['.cw28-t', 'cardflip', 1], ['[data-pz28]', 'drawer', 1], ['[data-fight]', 'fight', 1], ['.abtn', 'key', 1], ['.q-slots button', 'tap', 1],
    ['[data-wc]', ''], ['.g28 [data-g="get"]', 'giftin', 1], ['.g28 [data-g="send"]', 'giftsend', 1], ['[data-gift28],.g28-tile,.g28-b', 'giftopen', 1], ['.pg-h', 'plopen'], ['.seg28 button,[role="tab"]', 'tab'], ['[data-side]', 'vote'],
    ['.hn-x,[aria-label="Close"],[data-back],.g28 [data-g="x"]', 'shutp'], ['button,[role="button"],a', 'tap'],
  ];
  const what = (e) => { if (!on() || !e.target.closest || !e.target.closest(NEW)) return null; const b = e.target.closest('button,[role="button"],a,.cw28-t'); if (b && (b.disabled || b.getAttribute('aria-disabled') === 'true')) return null; return MAP.find(([q]) => e.target.closest(q)) || null; };
  // The press: the game's own click stays quiet when a new sound is ready to answer. The click: that sound.
  root.addEventListener('pointerdown', (e) => { const m = what(e); if (m && m[1] && C.ready(`u_${m[1]}`)) mute = performance.now() + 40; }, true);
  root.addEventListener('click', (e) => { const m = what(e); if (m && m[1] && !m[2]) fx(m[1]); }, true);
  // ---------- the game's own click steps aside when one of these has just played, and two old names become the new sounds ----------
  function hook() {
    const s = S(); if (!s || s.__a28) return; s.__a28 = true; const play = s.play; s.play = function (n, ...a) { if (on()) { if (n === 'click' && performance.now() < mute) return undefined; if ((n === 'cardflip' || n === 'cardback') && fx(n)) return undefined; } return play.call(this, n, ...a); };
    const B = root.BattleUI; if (B && B.hyperspace) { const h = B.hyperspace; B.hyperspace = function (...a) { const r = h.apply(this, a); if (on() && has('.hyperspace')) { mute = performance.now() + 90; fx('hyper'); } return r; }; }
    const U = root.UI; if (U && U.openModal) { const o = U.openModal; U.openModal = function (h, c, ...a) { const r = o.call(this, h, c, ...a); if (on() && r && r.root && r.root.querySelector('[class*="28"]') && !r.root.querySelector('.g28')) fx('panel'); return r; }; }
  }
  // ---------- rooms ----------
  const LOOP = 16; const ROOM = [['.g28', 'vault', 0.24], ['.sq28', 'hangar', 0.28], ['.cw28', 'cal', 0.22], ['.pg28,.pl-room', 'place', 0.24]];
  // What a screen might play is fetched when something on it could play it, so the first press already has its sound.
  const SET = [['.g28,.g28-tile,.g28-pop,[data-gift28]', ['giftopen', 'giftsend', 'giftin', 'giftnew', 'tick', 'nope']], ['.sq28', ['fight', 'hyper', 'swap']], ['.sq28,.b28,body.b28-on', ['key', 'ultkey', 'ultready', 'ko']], ['.cw28', ['cardflip', 'cardback']], ['.pz28,.lbc27', ['drawer', 'drawerin']], ['.pg28', ['plopen', 'reveal']], ['.wl28,.w28-n,[data-side]', ['vote', 'hyper']]]; const got = new Set();
  const need = () => { const l = []; for (const [q, w] of SET) if (w.some((n) => !got.has(n)) && has(q)) w.forEach((n) => { if (!got.has(n)) { got.add(n); l.push(`u_${n}`); } }); if (l.length || (!base && has(NEW))) { if (!base) { base = true; l.push('u_tap', 'u_tab', 'u_panel', 'u_shutp'); } C.load(l); } if (!got.w && C.has('w_shut') && has('.wl28,[data-side]')) { got.w = 1; C.load(['w_shut', 'w_open', 'w_crowd']); } };
  let cur = null; let want = ''; let forced = ''; let fv = 1; const bufs = new Map(); let base = false;
  const stop = (fade) => { if (!cur) return; const { s, g, c } = cur; cur = null; try { const t = c.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + fade); s.stop(t + fade + 0.05); } catch (e) { /* over already */ } };
  function start(k, v) {
    const b = S() && S().bus && S().bus(); if (!b || b.ctx.state !== 'running') return; const c = b.ctx;
    const go = (x) => { if (want !== k || cur || document.hidden) return; const s = c.createBufferSource(); s.buffer = x; s.loop = true; s.loopStart = 0.3; s.loopEnd = 0.3 + LOOP; const g = c.createGain(); g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(v, c.currentTime + 1.4); s.connect(g); g.connect(b.sfx); s.start(c.currentTime, 0.3 + Math.random() * 12); cur = { k, s, g, c, v }; };
    if (bufs.get(k) && bufs.get(k) !== 1) return go(bufs.get(k)); if (bufs.has(k)) return; bufs.set(k, 1);
    fetch(`audio/aud28/a_${k}.mp3?v=${T[`a_${k}`].v}`).then((r) => { if (!r.ok) throw new Error('sound'); return r.arrayBuffer(); }).then((a) => new Promise((ok, no) => { const p = c.decodeAudioData(a, ok, no); if (p && p.catch) p.catch(() => {}); })).then((x) => { bufs.set(k, x); while (bufs.size > 2) bufs.delete([...bufs.keys()].find((y) => y !== k)); go(x); }).catch(() => bufs.delete(k));
  }
  function look() {
    hook(); let k = ''; let v = 1; const s = S(); if (on() && !document.hidden && s && s.prefs.sfx) {
      if (forced) { k = forced; v = fv; } else if (!inB()) { const r = ROOM.find(([q]) => has(q)); if (r) [, k, v] = r; }
      need();
    }
    want = k; if (cur && cur.k !== k) stop(k ? 0.7 : 1.1); if (k && !cur) start(k, v); else if (cur && Math.abs(cur.v - v) > 0.04) { cur.v = v; try { const t = cur.c.currentTime; cur.g.gain.cancelScheduledValues(t); cur.g.gain.setValueAtTime(cur.g.gain.value, t); cur.g.gain.linearRampToValueAtTime(v, t + 1); } catch (e) { /* next look */ } }
  }
  const amb = (k, o = {}) => { forced = k && T[`a_${k}`] ? k : ''; fv = Math.min(1, (o.vol == null ? 1 : o.vol)) * 0.5; look(); };
  setInterval(() => { if (on() && !document.hidden) look(); }, 500); document.addEventListener('visibilitychange', look); hook();
  root.Aud28 = { on, fx, amb, now: () => (cur ? cur.k : ''), names: Object.keys(T) };
})(typeof window !== 'undefined' ? window : globalThis);

// Calm battles: while a HoloNet battle (ranked, rank-up boss, duel, raid) is on, only the battle works.
// The scenery holds still between hits, nothing behind it moves, and guild, chat, friend and leaderboard news waits
// until the battle is over, then arrives one piece at a time. Duel moves are never held. See docs/turns28/README.md.
(function (root) {
  'use strict';
  const ON = false; const on = () => ON || !!root.__calm28on; if (root.Calm28 || typeof document === 'undefined') return;
  let busy = false; const wait = new Map(); let emitDue = null;
  const now = () => busy;
  // Holds only the newest piece of news from each source.
  const hold = (key, fn) => (...a) => { if (busy) { wait.set(key, () => fn(...a)); return undefined; } return fn(...a); };
  const wrapQ = (q) => { if (!q || q.__calm) return q; const o = { ...q, __calm: true }; ['where', 'orderBy', 'limit'].forEach((k) => { if (q[k]) o[k] = (...a) => wrapQ(q[k](...a)); }); if (q.onSnapshot) o.onSnapshot = (next, err) => { const key = {}; const off = q.onSnapshot(hold(key, next), err); return () => { wait.delete(key); if (off) off(); }; }; if (q.doc) o.doc = (id) => wrapQ(q.doc(id)); return o; };
  const wrapDb = (db) => (!db || db.__calm ? db : { ...db, __calm: true, collection: (p) => wrapQ(db.collection(p)), doc: (p) => wrapQ(db.doc(p)) });
  const flush = () => { const l = [...wait.values()]; wait.clear(); if (emitDue) { l.push(emitDue); emitDue = null; } l.forEach((f, i) => setTimeout(() => { if (busy) { wait.set({}, f); return; } try { f(); } catch (e) { /* the next one still arrives */ } }, 1200 + i * 160)); };
  const boot = () => { const HN = root.HN; const N = HN && HN.Net; if (!N || !N.emit || N.__calm) return !!(N && N.__calm); N.__calm = true; const em = N.emit;
    N.emit = function (...a) { if (on() && this.db && !this.db.__calm) this.db = wrapDb(this.db); if (busy) { emitDue = () => em.apply(this, a); return undefined; } return em.apply(this, a); };
    if (on() && N.db) N.db = wrapDb(N.db); return true; };
  { let n = 0; const t = setInterval(() => { if (boot() || ++n > 240) clearInterval(t); }, 250); boot(); }
  // A phone or computer that still can't keep up gets the plain version for that battle: no shadows, glows or blends, smaller effects.
  let slow = false; const gauge = () => { let n = 0; let t0 = 0; let bad = 0; const f = (t) => { if (!busy || slow) return; if (document.hidden) { t0 = 0; n = 0; } else if (!t0 || t - t0 > 9000) { t0 = t; n = 0; } else { n += 1; if (t - t0 > 1600) { bad = (n * 1000) / (t - t0) < 20 ? bad + 1 : 0; t0 = t; n = 0; if (bad > 1) { slow = true; document.body.classList.add('calm28x'); root.dispatchEvent(new Event('resize')); return; } } } requestAnimationFrame(f); }; requestAnimationFrame(f); };
  const look = () => { const b = document.body; const B = root.BattleUI; const x = on() && b.classList.contains('in-battle') && !!(B && B.params && B.params.type === 'hn'); if (x === busy) return; busy = x; b.classList.toggle('calm28', x); b.classList.remove('calm28x'); slow = false; if (x) gauge(); if (!x) flush(); };
  new MutationObserver(look).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  // The backdrop is one still picture; only an ultimate or a hazard (beam, flash, charge, storm) brings it to life, then it settles again.
  const quiet = (E) => !(E.beam || E.flashC || E.overlay || E.chargeA > 0.01 || E.chargeTarget || E.rush > 1.01 || E.warp > 1.01 || E.storm > 1.01);
  const E = root.Env && root.Env.prototype; if (E && E.frame && !E.__calm) { E.__calm = true; const f = E.frame; E.frame = function (t) { const k = `${this.canvas.width}x${this.canvas.height}`;
    if (!quiet(this)) this.__w = t + 900;
    if (busy && this.running && this.canvas.isConnected && this.t > 1.5 && this.__q === k && !(t < this.__w)) { this.fx = []; this.lights = []; this.rings = []; this.J.x = this.J.y = this.J.vx = this.J.vy = 0; this.last = t; this.prevRaf = 0; return requestAnimationFrame(this.frame); }
    this.__q = k; return f.call(this, t); }; }
  const s = document.createElement('style'); const C = 'body.calm28.in-battle'; const X = `${C}.calm28x .battle *`; s.textContent = `${C} .starfield,${C} .inst-banner{display:none!important}${C} .topbar *,${C} .topbar *::before,${C} .topbar *::after,${C} .xq-kyc,${C} .bcard .portrait *,${C} .tmt-chip,${C} .turn-fx{animation:none!important}${C} .turn-fx{display:none!important}${C} .bcard,${C} .bcard *{will-change:auto!important}${C} .bar.tm.soon i{animation:none!important}${C} .bcard.flash-hit .portrait::after{mix-blend-mode:normal!important;background:#ffffff80!important}${C} .bcard.flash-heal .portrait::after{mix-blend-mode:normal!important}${X},${X}::before,${X}::after{box-shadow:none!important;filter:none!important;backdrop-filter:none!important;text-shadow:none!important;mix-blend-mode:normal!important;transition:none!important}${C}.calm28x .env-canvas{filter:none!important}${C} .bcard.targetable::after{animation:none!important;opacity:1!important;box-shadow:inset 0 0 0 2px #ff4b4b!important}${C} .bcard.targetable.friendly::after{box-shadow:inset 0 0 0 2px #52e08a!important}`; document.head.append(s);
  root.Calm28 = { on, now, slow: () => slow, waiting: () => wait.size + (emitDue ? 1 : 0), wrapDb };
})(window);

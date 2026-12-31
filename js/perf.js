// Graphics settings. Each device type gets a tuned profile (canvas resolution,
// particle counts, glows), and Performance mode strips effects back further
// for older devices or laggy battles. Chosen in Settings > Performance.
(function (root) {
  'use strict';

  const KEY = 'swcg-perf';
  const ua = navigator.userAgent;

  // Safari's engine (every iOS browser, plus Safari on Mac) draws canvas
  // glows very slowly, so they stay off there whatever the profile says.
  const webkitOnly = /iP(hone|ad|od)/.test(ua) || (/Safari\//.test(ua) && !/Chrom(e|ium)|Android/.test(ua));

  function detect() {
    if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ipad';
    if (/iPhone|iPod/.test(ua)) return 'iphone';
    if (/Android/.test(ua)) return 'android';
    return 'pc';
  }

  // dpr: canvas resolution cap. particles: share of weather and effect
  // particles. fps: frame cap for animated backgrounds.
  const DEVICES = {
    iphone: { label: 'iPhone', dpr: 1, particles: 0.5, fps: 60, glow: false, shake: true },
    ipad: { label: 'iPad', dpr: 1.25, particles: 0.7, fps: 60, glow: false, shake: true },
    android: { label: 'Android', dpr: 1.35, particles: 0.8, fps: 60, glow: true, shake: true },
    pc: { label: 'PC', dpr: /CrOS/.test(ua) ? 1 : 1.5, particles: /CrOS/.test(ua) ? 0.7 : 1, fps: 60, glow: true, shake: true },
  };
  const LITE = { dpr: 0.85, particles: 0.25, fps: 30, glow: false, shake: false, simpleUlts: true };

  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && typeof s === 'object') return s;
    } catch (e) { /* storage unavailable */ }
    // Low-power devices start in Performance mode (players can turn it off):
    // Chromebooks, and machines with 4 GB of memory or less, or two cores.
    return { device: 'auto', mode: (navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 2 || /CrOS/.test(ua) };
  }

  // Battle saver: while a battle is on screen in Performance mode (or on a phone that has shown it can't keep up),
  // everything that isn't the fight stops: the backdrop holds still, nothing pulses, and the page behind sleeps.
  const inBattle = () => !!document.body && document.body.classList.contains('in-battle');
  const missed = new Set();

  const Perf = {
    slow: false,
    // The battle saver is wanted on this device.
    lite() { return !!(this.on || this.slow); },
    // ...and a battle is on right now.
    saver() { return this.lite() && inBattle(); },
    // A phone that keeps dropping frames gets the battle saver for the rest of the visit.
    struggling() { if (this.slow || this.device() === 'pc') return; this.slow = true; this.apply(); },
    // Like setInterval, for page chores (countdowns, banners, mail, guild checks). They sleep during a battle and
    // catch up one at a time once it's over. soft: only sleeps when the battle saver is on.
    idle(fn, ms, soft) {
      const job = () => { try { fn(); } catch (e) { /* a chore never breaks the page */ } };
      return setInterval(() => { if (soft ? this.saver() : inBattle()) { missed.add(job); return; } missed.delete(job); job(); }, ms);
    },
    detected: detect(),
    DEVICES,
    prefs: load(),

    device() {
      return DEVICES[this.prefs.device] ? this.prefs.device : this.detected;
    },

    // Recompute the live settings everything else reads.
    apply() {
      const base = DEVICES[this.device()];
      const p = this.prefs.mode ? { ...base, ...LITE } : { ...base, simpleUlts: false };
      if (webkitOnly) p.glow = false;
      Object.assign(this, { dpr: p.dpr, particles: p.particles, fps: p.fps, glow: p.glow, shake: p.shake, simpleUlts: p.simpleUlts, on: !!this.prefs.mode });
      const b = document.body;
      if (b) {
        b.classList.toggle('perf-on', this.on);
        // Newer screens (Snow Day, skins, Cosmetics, HoloNet, casino) check this name.
        b.classList.toggle('perf-lite', this.on);
        b.classList.toggle('bt-lite', this.lite());
        Object.keys(DEVICES).forEach((k) => b.classList.toggle(`dev-${k}`, k === this.device()));
      }
    },

    set(key, value) {
      this.prefs[key] = value;
      try { localStorage.setItem(KEY, JSON.stringify(this.prefs)); } catch (e) { /* storage unavailable */ }
      this.apply();
      // Canvases pick up the new resolution on resize.
      window.dispatchEvent(new Event('resize'));
    },

    // Scale a particle count for this device.
    count(n) {
      return Math.max(1, Math.round(n * this.particles));
    },

    settingsHtml() {
      const cur = this.prefs.device in DEVICES ? this.prefs.device : 'auto';
      const opt = (k, label) => `<button class="perf-dev ${cur === k ? 'on' : ''}" type="button" data-perf-dev="${k}" aria-pressed="${cur === k}">${label}</button>`;
      return `<section class="set-sec">
        <h3>${root.Icons.svg('settings')} Performance</h3>
        <p class="muted small">Optimize the graphics for your device.</p>
        <div class="perf-devs" role="group" aria-label="Device">
          ${opt('auto', `Auto <em>${DEVICES[this.detected].label}</em>`)}
          ${Object.keys(DEVICES).map((k) => opt(k, DEVICES[k].label)).join('')}
        </div>
        <label class="switch"><input type="checkbox" data-perf-mode ${this.prefs.mode ? 'checked' : ''}><i></i> Performance mode</label>
        <p class="muted small">Fewer effects, simpler ultimates and no screen shake. Turn it on if battles lag.</p>
      </section>`;
    },

    bind(scope) {
      scope.addEventListener('click', (e) => {
        const b = e.target.closest('[data-perf-dev]');
        if (!b) return;
        this.set('device', b.dataset.perfDev);
        scope.querySelectorAll('[data-perf-dev]').forEach((x) => {
          const on = x === b;
          x.classList.toggle('on', on);
          x.setAttribute('aria-pressed', on);
        });
      });
      scope.addEventListener('change', (e) => {
        if (!e.target.matches('[data-perf-mode]')) return;
        this.set('mode', e.target.checked);
        if (e.target.checked) ripple(e.target.closest('label') || e.target);
      });
    },
  };

  // 2.5: switching Performance mode on plays the Light burst: a soft flash
  // spreads from the switch and the screen edges glow (under a second,
  // transforms and opacity only), then the window pops out, settles with a
  // small bounce and its edge lights up. The nodes are removed after.
  // Skipped when the device asks for less motion.
  function ripple(from) {
    try {
      if (!(root.Update25 && root.Update25.on())) return;
      if (root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const r = from.getBoundingClientRect();
      const x = Math.round(r.left + Math.min(r.width, 44) / 2);
      const y = Math.round(r.top + r.height / 2);
      const n = document.createElement('div');
      n.className = 'pm-fx';
      n.setAttribute('aria-hidden', 'true');
      n.style.setProperty('--x', `${x}px`);
      n.style.setProperty('--y', `${y}px`);
      n.style.setProperty('--d', `${Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) * 2.2)}px`);
      n.innerHTML = '<i class="edge"></i><i class="burst"></i>';
      document.body.appendChild(n);
      const box = from.closest('.modal');
      if (box) { box.classList.remove('pm-pop'); void box.offsetWidth; box.classList.add('pm-pop'); }
      setTimeout(() => { n.remove(); if (box) box.classList.remove('pm-pop'); }, 1250);
    } catch (e) { /* only a flourish */ }
  }
  if (!document.getElementById('pm-css')) {
    const st = document.createElement('style');
    st.id = 'pm-css';
    st.textContent = `.pm-fx{position:fixed;inset:0;z-index:100000;pointer-events:none;overflow:hidden}
.pm-fx .edge{position:absolute;inset:0;opacity:0;animation:pm-tint 1s ease-out forwards;box-shadow:inset 0 0 70px rgba(124,230,255,.55)}
@keyframes pm-tint{0%{opacity:0}30%{opacity:1}100%{opacity:0}}
.pm-fx .burst{position:absolute;left:var(--x);top:var(--y);width:var(--d);height:var(--d);margin:calc(var(--d) / -2) 0 0 calc(var(--d) / -2);border-radius:50%;background:radial-gradient(circle,rgba(220,250,255,.55),rgba(124,230,255,.18) 40%,rgba(124,230,255,0) 70%);transform:scale(.1);animation:pm-burst .9s cubic-bezier(.2,.7,.3,1) forwards}
@keyframes pm-burst{to{transform:scale(1);opacity:0}}
.modal.pm-pop{animation:pm-pop 1s cubic-bezier(.25,.8,.3,1) .05s,pm-edge 1s ease-out .05s}
@keyframes pm-pop{0%{transform:none}28%{transform:scale(1.05)}55%{transform:scale(.985)}78%{transform:scale(1.008)}100%{transform:none}}
@keyframes pm-edge{0%{box-shadow:0 0 0 0 rgba(124,230,255,0)}25%{box-shadow:0 0 0 1px rgba(124,230,255,.9),0 0 28px rgba(124,230,255,.55)}100%{box-shadow:0 0 0 0 rgba(124,230,255,0)}}`;
    (document.head || document.documentElement).appendChild(st);
  }

  // Looping effects (crate lights, card shines, button sweeps) only run while
  // they're on screen; scrolled away, they pause until they come back.
  const LOOPING = '.pack, .daily-card, .flash-card, .ucard, .btn-primary, .crate-art, .lu25-it, .lu25-pin, .lu25-art';
  // SVG scenes animated with <animate> tags ignore CSS pausing, so they're paused by hand
  // (and a shop intro that has settled after playing once stays paused).
  const smil = (el, run) => { for (const s of el.querySelectorAll('svg')) { if (!s.pauseAnimations || !s.querySelector('animate, animateTransform, animateMotion')) continue; if (run && !s.closest('.l5-rest')) s.unpauseAnimations(); else if (!run) s.pauseAnimations(); } };
  function watchOffscreen() {
    const screen = document.getElementById('screen');
    if (!screen || !('IntersectionObserver' in root)) return;
    const io = new IntersectionObserver((list) => { for (const e of list) { e.target.classList.toggle('anim-off', !e.isIntersecting); smil(e.target, e.isIntersecting); } }, { rootMargin: '120px 0px' });
    let queued = false;
    const scan = () => {
      queued = false;
      io.disconnect();
      screen.querySelectorAll(LOOPING).forEach((n) => io.observe(n));
    };
    // A battle changes the screen many times a second and has none of these looping pieces, so it isn't rescanned
    // then; elsewhere the rescan waits for changes to settle (at most about three times a second).
    new MutationObserver(() => { if (queued || document.body.classList.contains('in-battle')) return; queued = true; setTimeout(() => requestAnimationFrame(scan), 300); }).observe(screen, { childList: true, subtree: true });
    scan();
  }
  // Looping glows (box-shadow, blur and drop-shadow, text glow) make the
  // browser repaint their element on every frame. A glow that changes 15
  // times a second looks the same as one that changes 60 times, so any
  // endless glow animation, today's or a future one, is stepped down to
  // that rate as it starts (8 a second in Performance mode). Movement
  // (transforms, sweeps) is left alone so it stays smooth.
  const PAINT = /boxShadow|filter|textShadow/;
  function stepGlows() {
    const seen = new WeakSet();
    // Animations that start together (a whole screen drawn at once) are handled in one batch on the next
    // frame. Checking each one as it starts forced a style recalculation per element and could freeze a big screen.
    let batch = new Map(); let queued = false;
    // Asking a piece for its animations makes the browser recheck the whole page (about 4 ms on a slow phone, and a leaderboard has
    // hundreds). So one piece of each kind is looked at, and the rest of that kind get the same answer: nothing to do, or a set easing.
    const kinds = new Map(); const inSvg = (t) => typeof SVGElement !== 'undefined' && t instanceof SVGElement && t.tagName.toLowerCase() !== 'svg';
    const kindOf = (t, name) => { const c = t.className; return `${name}|${inSvg(t) ? 1 : 0}|${Perf.on ? 1 : 0}|${(c && c.baseVal !== undefined ? c.baseVal : c) || ''}`; };
    const run = () => {
      queued = false; const list = batch; batch = new Map(); const jobs = [];
      for (const [t, names] of list) {
        if (!t.isConnected) continue;
        let look = false;
        for (const n of names) { const v = kinds.get(kindOf(t, n)); if (v === undefined || v === 'look') look = true; else if (v) jobs.push([t, v]); }
        if (look) step(t, names);
      }
      for (const [t, easing] of jobs) t.style.animationTimingFunction = easing;
    };
    document.addEventListener('animationstart', (e) => {
      const t = e.target;
      if (!t || !t.getAnimations || e.pseudoElement || kinds.get(kindOf(t, e.animationName)) === '') return;
      const n = batch.get(t); if (n) n.add(e.animationName); else batch.set(t, new Set([e.animationName]));
      if (!queued) { queued = true; requestAnimationFrame(run); }
    }, true);
    function step(t, names) {
      if (Perf.saver()) return; // loops are already off there
      // Still thumbnails (Cosmetics grid, resting shop pieces) are paused: nothing to step.
      if (t.closest && t.closest('.c25-grid, .lu25-rest')) return;
      const all = t.getAnimations(); const css = all.filter((a) => a.animationName); let any = false; let one = '';
      for (const a of css) {
        const tm = a.effect && a.effect.getTiming ? a.effect.getTiming() : null;
        if (!tm || tm.iterations !== Infinity) continue;
        const kf = a.effect.getKeyframes ? a.effect.getKeyframes() : [];
        // Inside an SVG drawing even a fade repaints the drawing, so those count too.
        const svgPart = inSvg(t);
        if (!kf.some((k) => Object.keys(k).some((p) => PAINT.test(p) || (svgPart && p === 'opacity')))) continue;
        if (kf.some((k) => Object.keys(k).some((p) => p === 'transform' || p === 'translate' || p === 'left' || p === 'top'))) continue;
        any = true;
        const secs = (Number(tm.duration) || 1000) / 1000;
        const rate = Perf.on ? 8 : 15;
        if (css.length === 1 && !t.style.animation) { one = `steps(${Math.max(2, Math.round((secs * rate) / Math.max(1, kf.length - 1)))}, jump-none)`; t.style.animationTimingFunction = one; }
        else if (!seen.has(a)) { seen.add(a); try { a.effect.updateTiming({ easing: `steps(${Math.max(4, Math.round(secs * rate))}, jump-none)` }); } catch (err) { /* older browsers: leave it smooth */ } }
      }
      if (css.length) for (const n of names) if (css.some((a) => a.animationName === n)) kinds.set(kindOf(t, n), any ? one || 'look' : '');
    }
  }
  // A full-screen scene (crate opening, card walkout, badge cutscene) hides
  // the screen behind it, so that screen's looping effects pause meanwhile.
  function watchOverlays() {
    const KEEP = new Set(['screen', 'app-splash', 'starfield', 'topbar']);
    let queued = false; let again = 0;
    const check = () => {
      queued = false;
      const vw = innerWidth, vh = innerHeight;
      let covered = false;
      // An open window settles it without measuring anything.
      if (document.getElementById('ny27-host')) covered = true;
      else if (!document.body.classList.contains('in-battle') && document.querySelector('#modal-root .modal-backdrop')) covered = true;
      else if (!document.body.classList.contains('in-battle')) {
        for (const n of document.body.children) {
          if (n.id === 'screen' || [...n.classList].some((c) => KEEP.has(c)) || n.tagName === 'SCRIPT' || n.tagName === 'STYLE') continue;
          const r = n.getBoundingClientRect();
          if (r.width >= vw * 0.9 && r.height >= vh * 0.9 && getComputedStyle(n).position === 'fixed') { covered = true; break; }
        }
      }
      if (!covered && !document.body.classList.contains('in-battle') && document.querySelector('#modal-root .modal-backdrop')) covered = true;
      if (document.body.classList.contains('overlay-on') !== covered) {
        // Script-driven fly-bys (the ships crossing the galaxy) ignore the CSS pause, so hold them by hand.
        document.querySelectorAll('#screen .hg-actor').forEach((n) => n.getAnimations().forEach((a) => { try { if (covered) a.pause(); else a.play(); } catch (e) { /* ignore */ } }));
      }
      document.body.classList.toggle('overlay-on', covered);
      // A window can also close without leaving the page (it's only hidden), so look again until nothing covers the screen.
      clearTimeout(again); again = covered ? setTimeout(check, 1000) : 0;
    };
    const mo = new MutationObserver(() => { if (!queued) { queued = true; requestAnimationFrame(check); } });
    mo.observe(document.body, { childList: true });
    const mr = document.getElementById('modal-root');
    if (mr) mo.observe(mr, { childList: true });
  }
  // The battle saver's look. Loops play once and stop, blurs and glows are off, and nothing keeps its own graphics
  // layer: on a phone with little graphics memory those layers are what makes the screen blank out.
  (function saverCss() {
    const st = document.createElement('style');
    st.id = 'bt-lite-css';
    const B = 'body.bt-lite.in-battle';
    st.textContent = `body.in-battle .inst-banner{display:none!important}
${B}{background:#05070d}
${B} .starfield,${B} .turn-fx,${B} .sq-lights,${B} .sq-flakes,${B} .h26-rule{display:none!important}
${B} .battle,${B} .battle :not(.float,.ability-banner,.hazard-banner,.bd-med),${B} .battle *::before,${B} .battle *::after,${B} .topbar *,${B} .topbar *::before,${B} .topbar *::after,${B}>button,${B} .xq-kyc{animation:none!important;will-change:auto!important}
${B} .battle :not(.float,.bd-med),${B} .battle :not(.float,.bd-med)::before,${B} .battle :not(.float,.bd-med)::after{filter:none!important;backdrop-filter:none!important;mix-blend-mode:normal!important}
${B} .battle .bcard,${B} .battle .bcard .portrait,${B} .battle .tmt-chip,${B} .battle .bar,${B} .battle .bar i,${B} .battle .abtn,${B} .battle .btn,${B} .topbar *{box-shadow:none!important}
${B} .battle .bcard.targetable::after{animation:none!important;opacity:1!important;box-shadow:inset 0 0 0 2px #ff4b4b!important}
${B} .battle .bcard.targetable.friendly::after{box-shadow:inset 0 0 0 2px #52e08a!important}
${B} .battle .bcard.active{box-shadow:0 0 0 3px #ffd23f!important}
${B} .battle .bcard.ko{opacity:.28!important}
${B} .battle .bcard .bar i,${B} .battle .tmt-chip,${B} .battle .abtn{transition:none!important}
${B} .battle .bcard .bar.hp i.fill{transition:transform .2s linear!important}
${B} .battle .bcard .bar.hp i.lag{display:none!important}
${B} .cutscene.calm{animation:none!important;background:rgba(3,5,11,.72)!important}
${B} .cutscene.calm .cs-bar{display:none!important}
${B} .cutscene.calm .cs-portrait{box-shadow:none!important}
${B} .cutscene.calm .cs-name{text-shadow:none!important}
${B} .sig-layer .sig-tint{display:none!important}
${B} .sig-layer *,${B} .cine *,${B} .hn-cine *,${B} .cutscene *{filter:none!important;mix-blend-mode:normal!important}
${B} .battle .bcard.flash-hit .portrait::after{background:rgba(255,255,255,.38)!important;opacity:1!important}
${B} .battle .bcard.flash-heal .portrait::after{background:rgba(82,224,138,.38)!important;opacity:1!important}
${B} .fx-layer .spark,${B} .fx-layer .trail{display:none!important}`;
    (document.head || document.documentElement).appendChild(st);
  })();
  // When a battle ends, the chores that slept run one by one.
  function watchBattle() {
    let was = inBattle();
    new MutationObserver(() => {
      const now = inBattle(); if (now === was) return; was = now;
      if (now || !missed.size) return;
      const jobs = [...missed]; missed.clear();
      jobs.forEach((j, i) => setTimeout(() => { if (inBattle()) missed.add(j); else j(); }, 1500 + i * 250));
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }
  Perf.apply();
  const boot = () => { watchBattle(); watchOffscreen(); watchOverlays(); };
  stepGlows();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  if (!document.body) document.addEventListener('DOMContentLoaded', () => Perf.apply());
  root.Perf = Perf;
})(window);

// Keep the screen on while the game is open (Screen Wake Lock). The lock is
// dropped by the browser whenever the tab is hidden, so it's taken again each
// time the game comes back, and on the first tap for browsers that want one.
// Browsers without it just behave as before.
(function (root) {
  'use strict';
  const nav = root.navigator;
  if (!nav || !nav.wakeLock || !nav.wakeLock.request) return;
  let lock = null;
  let asking = false;
  let lastTry = 0;
  async function hold(e) {
    if (lock || asking || document.visibilityState !== 'visible') return;
    // A refused request isn't retried on every tap, only every few seconds.
    const tap = !!(e && e.type !== 'visibilitychange');
    if (tap && Date.now() - lastTry < 10000) return;
    asking = true;
    try {
      lock = await nav.wakeLock.request('screen');
      lock.addEventListener('release', () => { lock = null; });
    } catch (err) { lock = null; if (tap) lastTry = Date.now(); }
    asking = false;
  }
  document.addEventListener('visibilitychange', (e) => { if (document.visibilityState === 'visible') hold(e); });
  for (const ev of ['pointerdown', 'keydown']) document.addEventListener(ev, hold, { passive: true });
  hold();
})(window);

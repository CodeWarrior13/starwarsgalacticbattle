// Report a bug (2.6). Players send a report from Settings > More, or from Rex's crash
// prompt when something actually breaks (at most once a session). Reports carry no name,
// email or account: just the words, a few chips, and (if left on) game details and the last
// 10 taps, which live only in memory until a report is sent. A short private code on each
// report lets this device follow it in My reports. Status and short names ship with the game
// in js/bugfix26.js, which only loads on devices that have an open report.
(function (root) {
  'use strict';
  const AREAS = [['battle', 'Battle'], ['cards', 'Cards & Collection'], ['shops', 'Shops & Crates'], ['holonet', 'HoloNet'], ['snowday', 'Snow Day'], ['login', 'Login & saves'], ['looks', 'Looks wrong'], ['other', 'Something else']];
  const OFTEN = [['always', 'Every time'], ['some', 'Sometimes'], ['once', 'Just once']];
  const PLAY = [['yes', 'Yes'], ['restart', 'Had to restart'], ['lost', 'Lost progress or rewards']];
  const MIN = 10;
  const MAX = 600;
  const LIM = 3; // a day
  const LIM_OLD = 2; // an hour, while the server still has the older rule
  // First-reporter thank-you, by how hard the fix was (set by the bug run): easy and medium 1,000, hard 2,500, impossible 5,000.
  const REWARDS = { e: 1000, m: 1000, h: 2500, i: 5000 };
  const rewardOf = (i) => REWARDS[i && i.diff] || 1000;
  const DAY = 86400000;
  const started = Date.now();
  const UI = () => root.UI;
  const P = () => root.Player;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ss = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { /* storage blocked */ } return null; };

  // ---------- The last 10 taps (memory only) ----------
  const taps = [];
  const PEOPLE = '[data-uid],[data-friend],[data-fid],[data-member],.friend,.fr-row,.lb-row,.hn-lb,.prof,.dchat,.dchat-panel,.chat,.gm-row,.guild-member,.dm,.callsign';
  function screenName() {
    const A = (UI() && UI().App) || {};
    if (document.getElementById('sdg-host')) return 'Snow Day';
    if (A.battleActive || A.current === 'battle') return 'Battle';
    const c = String(A.current || 'start');
    return c.charAt(0).toUpperCase() + c.slice(1);
  }
  function tapLabel(t) {
    if (!t || !t.closest) return 'screen';
    if (t.closest('input,textarea,select,[contenteditable="true"]')) return 'text box';
    if (t.closest(PEOPLE)) return 'a player';
    const el = t.closest('button,a,[role="button"],[role="tab"],[data-act],[data-door],[data-tab],.ucard,.bcard,.hot,label') || t;
    for (const a of el.attributes || []) {
      if (/^data-(act|door|tab|st5|view|go|screen|mode|kind|id|unit|pane|s)$/.test(a.name)) {
        const v = String(a.value || '').slice(0, 20);
        if (/^[\w-]*$/.test(v)) return `${a.name.slice(5)}${v ? '=' + v : ''}`;
      }
    }
    const aria = el.getAttribute && el.getAttribute('aria-label');
    if (aria) return aria.replace(/\s+/g, ' ').trim().slice(0, 30);
    const bt = el.querySelector && el.querySelector('b');
    if (bt && !bt.closest(PEOPLE)) { const v = bt.textContent.replace(/\s+/g, ' ').trim(); if (v && v.length <= 28) return v; }
    if (/^(BUTTON|A|LABEL)$/.test(el.tagName)) {
      const txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (txt && txt.length <= 28) return txt;
    }
    return (el.tagName || 'tap').toLowerCase() + (el.classList && el.classList[0] ? '.' + el.classList[0] : '');
  }
  document.addEventListener('pointerdown', (e) => {
    try {
      const t = (e.composedPath && e.composedPath()[0]) || e.target;
      if (t && t.closest && t.closest('.bug-dlg')) return;
      taps.push({ at: Date.now(), s: `${screenName()} › ${tapLabel(t)}` });
      if (taps.length > 10) taps.shift();
    } catch (err) { /* never break a tap */ }
  }, { capture: true, passive: true });

  // ---------- Errors ----------
  let lastErr = '';
  const own = (src) => !!src && src.indexOf(location.origin + '/') === 0 && !/hn-firebase|gstatic|googleapis/.test(src);
  function noteErr(msg) { lastErr = String(msg || '').replace(/\s+/g, ' ').slice(0, 380); }
  window.addEventListener('error', (e) => {
    if (!e || !own(e.filename) || /ResizeObserver|Script error/i.test(e.message || '')) return;
    noteErr(`${e.message} (${String(e.filename).split('/').pop().split('?')[0]}:${e.lineno})`);
    crash();
  });
  window.addEventListener('unhandledrejection', (e) => {
    const r = e && e.reason;
    const stack = String((r && (r.stack || r.message)) || r || '');
    if (!stack.includes(location.origin + '/js/') || /hn-firebase|offline|network|permission/i.test(stack)) return;
    noteErr(stack.split('\n').slice(0, 2).join(' '));
    crash();
  });

  // ---------- Styles (added the first time a bug window opens) ----------
  let styled = false;
  function style() {
    if (styled) return;
    styled = true;
    const s = document.createElement('style');
    s.textContent = `
.bug-dlg{border:1px solid rgba(143,232,255,.28);border-radius:18px;padding:0;background:linear-gradient(170deg,#121c30,#0a111f);color:#e6eef8;width:min(420px,calc(100vw - 24px));max-height:calc(100dvh - 24px);box-shadow:0 20px 60px rgba(0,0,0,.6);font:15px/1.45 var(--font-body,system-ui,sans-serif)}
.bug-dlg::backdrop{background:rgba(2,6,14,.72)}
.bug-dlg .bg-in{padding:20px 18px 16px;overflow-y:auto;max-height:calc(100dvh - 26px);box-sizing:border-box}
.bug-dlg h2{margin:2px 0 8px;font:800 21px/1.2 var(--font-display,system-ui,sans-serif);text-align:center;text-wrap:balance}
.bug-dlg .bg-eyebrow{margin:0;text-align:center;font:700 11px var(--font-display,sans-serif);letter-spacing:.2em;text-transform:uppercase;color:#ffd23f}
.bug-dlg .bg-muted{color:#a9bbd0;font-size:13px;text-align:center;margin:4px 0}
.bug-dlg .bg-lbl{font:700 11px var(--font-display,sans-serif);letter-spacing:.1em;text-transform:uppercase;color:#8fe8ff;margin:10px 0 4px;text-align:center}
.bug-dlg .bg-chips{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
.bug-dlg .bg-chip{border:1px solid rgba(143,232,255,.3);background:rgba(10,20,36,.7);color:#dbe7f5;border-radius:99px;padding:7px 12px;font:700 12.5px var(--font-display,sans-serif);cursor:pointer;-webkit-tap-highlight-color:transparent}
.bug-dlg .bg-chip[aria-pressed="true"]{background:#ffd23f;color:#1a1204;border-color:#ffd23f}
.bug-dlg textarea{width:100%;box-sizing:border-box;min-height:84px;border-radius:12px;border:1px solid rgba(143,232,255,.3);background:#070d18;color:#e6eef8;padding:10px 12px;font:inherit;resize:vertical}
.bug-dlg .bg-cnt{display:flex;justify-content:space-between;gap:8px;font-size:12px;color:#8ea2ba;margin-top:4px}
.bug-dlg .bg-cnt .bg-bad{color:#ff8a8a}
.bug-dlg .bg-inc{display:flex;gap:10px;align-items:flex-start;text-align:left;background:rgba(10,20,36,.6);border:1px solid rgba(143,232,255,.2);border-radius:12px;padding:10px 12px;margin-top:10px;cursor:pointer;width:100%;color:inherit;font:inherit}
.bug-dlg .bg-tg{flex:none;width:40px;height:22px;border-radius:99px;background:#2a3644;position:relative;margin-top:2px;transition:background .15s}
.bug-dlg .bg-tg::after{content:"";position:absolute;left:3px;top:3px;width:16px;height:16px;border-radius:50%;background:#a8c0d0;transition:transform .15s}
.bug-dlg .bg-inc[aria-pressed="true"] .bg-tg{background:#ffd23f}.bug-dlg .bg-inc[aria-pressed="true"] .bg-tg::after{transform:translateX(18px);background:#1a1204}
.bug-dlg .bg-inc b{display:block;font-size:14px}.bug-dlg .bg-inc small{display:block;color:#a9bbd0;font-size:11.5px;line-height:1.4}
.bug-dlg .bg-acts{display:flex;gap:10px;justify-content:center;margin-top:14px;flex-wrap:wrap}
.bug-dlg .bg-acts .btn{min-width:120px}
.bug-dlg .bg-quote{font:800 17px/1.3 var(--font-display,sans-serif);color:#ffd23f;text-align:center;margin:8px 0}
.bug-dlg .bg-hero{display:grid;place-items:center;width:56px;height:56px;margin:0 auto 6px;border-radius:50%;background:radial-gradient(circle,rgba(143,232,255,.18),transparent 70%);color:#8fe8ff}
.bug-dlg .bg-hero svg{width:30px;height:30px}
.bug-dlg .bg-rex{display:flex;gap:12px;align-items:center}
.bug-dlg .bg-rex .bg-pf{flex:none;width:64px;height:64px;border-radius:50%;overflow:hidden;border:2px solid #4aa8ff;background:#13213f}.bug-dlg .bg-rex .bg-pf svg{width:100%;height:100%;display:block}
.bug-dlg .bg-bub{background:#eef4ff;color:#13213f;border-radius:14px;padding:10px 12px;font-size:13.5px;line-height:1.4}.bug-dlg .bg-bub b{display:block;color:#1f5fc4;font-size:11px;letter-spacing:.1em;text-transform:uppercase}
.bug-dlg .bg-err{font:11px ui-monospace,monospace;color:#ff9a8a;background:rgba(40,8,8,.6);border-radius:8px;padding:6px 8px;margin-top:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bug-dlg .bg-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;padding:10px 0;border-bottom:1px solid rgba(143,232,255,.15);text-align:left}
.bug-dlg .bg-row:last-child{border:0}.bug-dlg .bg-row b{font-size:14px;overflow-wrap:anywhere}.bug-dlg .bg-row small{color:#a9bbd0;font-size:12px}
.bug-dlg .bg-st{align-self:center;grid-row:span 2;font:800 11px var(--font-display,sans-serif);letter-spacing:.06em;text-transform:uppercase;border-radius:99px;padding:4px 9px;white-space:nowrap}
.bug-dlg .bg-st.s{background:#24344c;color:#cfe2ff}.bug-dlg .bg-st.l{background:#3a2c08;color:#ffd23f}.bug-dlg .bg-st.f{background:#0f3a26;color:#5de39a}.bug-dlg .bg-st.n{background:#2a2a2a;color:#b0b0b0}
.bug-dlg .bg-big{font:800 46px var(--font-display,sans-serif);color:#ffd23f;text-align:center;text-shadow:0 0 18px rgba(255,210,63,.5);line-height:1.1;margin-top:6px}
.bug-dlg .bg-empty{text-align:center;color:#a9bbd0;padding:16px 0}
@media (prefers-reduced-motion:no-preference){body:not(.perf-on) .bug-dlg[open]{animation:bugIn .22s ease-out}@keyframes bugIn{from{transform:translateY(10px) scale(.98);opacity:0}}}`;
    document.head.appendChild(s);
  }

  // One window at a time, in the browser's top layer: nothing in the game can draw over it.
  let dlg = null;
  function show(html, onClick) {
    style();
    close();
    dlg = document.createElement('dialog');
    dlg.className = 'bug-dlg';
    dlg.innerHTML = `<div class="bg-in">${html}</div>`;
    document.body.appendChild(dlg);
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
    dlg.addEventListener('click', (e) => { if (onClick) onClick(e, dlg); });
    try { dlg.showModal(); } catch (e) { dlg.setAttribute('open', ''); dlg.style.cssText = 'position:fixed;inset:0;margin:auto;z-index:2147483647'; }
    return dlg;
  }
  function close() { if (dlg) { try { dlg.close(); } catch (e) { /* already closed */ } dlg.remove(); dlg = null; } }
  const icon = (n) => (root.Icons ? root.Icons.svg(n) : '');

  // ---------- Game details ----------
  function device() {
    const w = Math.min(screen.width || innerWidth, screen.height || innerHeight);
    const touch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    return w < 600 ? 'phone' : touch && w < 1100 ? 'tablet' : 'PC';
  }
  function version() {
    const v = root.Changelog && root.Changelog.UPDATES ? root.Changelog.UPDATES[0].v : '?';
    const m = document.querySelector('script[src*="js/main.js"]');
    const b = m ? (String(m.getAttribute('src')).split('v=')[1] || '') : '';
    return `v${v}${b ? ' · ' + b.slice(0, 8) : ''}`;
  }
  // Only for "Lost progress or rewards": what this device's save shows right now, so the team
  // can check the claim against it (the player sends this themselves; nothing is read later).
  function snapshot() {
    try {
      const s = P().state;
      const o = { lvl: s.account && s.account.level, xp: s.account && s.account.xp, cr: s.credits, ky: s.crystals, au: s.aurodium, cards: Object.keys(s.units || {}).length, planets: s.planets, bosses: s.bosses, stats: s.stats, daily: s.daily };
      try { if (root.HN && root.HN.S) { const h = root.HN.S(); o.bk = h.beskar; o.raid = h.raid; } } catch (e) { /* HoloNet not loaded */ }
      let j = JSON.stringify(o);
      if (j.length > 1500) { delete o.planets; delete o.bosses; j = JSON.stringify(o); }
      if (j.length > 1500) { delete o.stats; delete o.raid; j = JSON.stringify(o); }
      return j.slice(0, 1500);
    } catch (e) { return ''; }
  }
  function tapList() {
    const now = Date.now();
    return taps.map((t) => `${Math.max(0, Math.round((now - t.at) / 1000))}s ago: ${t.s}`.slice(0, 70));
  }

  // ---------- Sending ----------
  let safeP = null;
  const loadScript = (f) => new Promise((res, rej) => { const s = document.createElement('script'); s.src = root.__ver ? root.__ver(f) : f; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  const loadSafe = () => { if (root.Safe) return Promise.resolve(root.Safe); if (!safeP) safeP = loadScript('js/safe.js').then(() => root.Safe).catch(() => { safeP = null; }); return safeP; };
  async function fb() {
    if (root.__hnLoadFb && !root.__hnFb) await root.__hnLoadFb();
    if (!root.__hnFb) throw new Error('offline');
    const u = await root.__hnFb.signedIn();
    if (!u) throw new Error('offline');
    return root.__hnFb;
  }
  const code = () => { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; const r = new Uint32Array(8); (root.crypto || window.crypto).getRandomValues(r); for (const n of r) s += a[n % a.length]; return s; };
  async function send(f) {
    const F = await fb();
    const uid = F.auth.currentUser.uid;
    const day = Math.floor(Date.now() / 864e5); const hour = Math.floor(Date.now() / 3600000);
    const lim = F.fs.doc(`hn/live/blim/${uid}`);
    const cur = await lim.get();
    const c = cur.exists ? cur.data() : null;
    const n = c && c.d === day ? c.n + 1 : 1;
    if (n > LIM && !f.test) return 'limit';
    const tk = code();
    const doc = { tk, area: f.area, often: f.often, play: f.play, text: f.text, t: F.firebase.firestore.FieldValue.serverTimestamp(), lvl: (P().state.account.level | 0) || 1, v: version() };
    if (f.details) {
      Object.assign(doc, { scr: f.scr, dev: device(), ori: innerWidth > innerHeight ? 'sideways' : 'upright', perf: document.body.classList.contains('perf-on'), err: f.err || lastErr || '', taps: f.taps });
      if (f.play === 'lost') doc.snap = snapshot();
    }
    // Daily count first; if the server still has the older hourly rule, fall back to that.
    const commit = (cnt) => { const b = F.fs.batch(); b.set(lim, cnt); b.set(F.fs.collection('hn/live/bugs').doc(), doc); return b.commit(); };
    try { await commit({ d: day, n }); } catch (e) {
      if (!e || e.code !== 'permission-denied') throw e;
      const n2 = c && c.h === hour ? c.n + 1 : 1; if (n2 > LIM_OLD && !f.test) return 'limit';
      await commit({ h: hour, n: n2 });
    }
    const s = P().state;
    s.bugs = (s.bugs || []).concat(Object.assign({ tk, t: Date.now(), area: f.area, txt: f.text.slice(0, 80) }, f.test ? { test: 1 } : {})).slice(-20);
    P().save();
    return tk;
  }

  // ---------- The form ----------
  function open(pre = {}) {
    const f = { area: pre.area || (screenName() === 'Battle' ? 'battle' : screenName() === 'Snow Day' ? 'snowday' : ''), often: '', play: pre.crashed ? 'restart' : '', text: '', details: true, err: pre.err || '', scr: screenName(), taps: tapList() };
    loadSafe();
    const chips = (k, arr) => `<div class="bg-chips" data-g="${k}">${arr.map(([v, n]) => `<button type="button" class="bg-chip" data-v="${v}" aria-pressed="${f[k] === v}">${n}</button>`).join('')}</div>`;
    const d = show(`<div class="bg-hero">${icon('warn')}</div><p class="bg-eyebrow">Report a bug</p><h2>Something not working?</h2>
      <p class="bg-lbl">Where did it happen?</p>${chips('area', AREAS)}
      <p class="bg-lbl">How often?</p>${chips('often', OFTEN)}
      <p class="bg-lbl">Could you keep playing?</p>${chips('play', PLAY)}
      <p class="bg-lbl">What happened?</p><textarea id="bug-text" maxlength="${MAX}" rows="3" placeholder="What were you doing, and what went wrong?"></textarea>
      <div class="bg-cnt"><span data-st></span><span data-n>0/${MAX}</span></div>
      <button type="button" class="bg-inc" data-inc aria-pressed="true"><span class="bg-tg"></span><span><b>Add game details</b><small>Version, screen, device, upright or sideways, Performance mode, the last error and your last 10 taps. No name, email or account.</small></span></button>
      <div class="bg-acts"><button type="button" class="btn" data-x>Cancel</button><button type="button" class="btn btn-primary" data-send disabled>Send report</button></div>`, async (e) => {
      const q = (s) => d.querySelector(s);
      const st = (m) => { q('[data-st]').textContent = m || ''; q('[data-st]').className = m ? 'bg-bad' : ''; };
      const ready = () => { q('[data-send]').disabled = !(f.area && f.often && f.play && f.text.trim().length >= MIN); };
      const chip = e.target.closest('.bg-chip');
      if (chip) { const g = chip.parentElement.dataset.g; f[g] = chip.dataset.v; chip.parentElement.querySelectorAll('.bg-chip').forEach((c) => c.setAttribute('aria-pressed', c === chip)); st(''); return ready(); }
      if (e.target.closest('[data-inc]')) { f.details = !f.details; q('[data-inc]').setAttribute('aria-pressed', f.details); return; }
      if (e.target.closest('[data-x]')) return close();
      const sb = e.target.closest('[data-send]');
      if (!sb || sb.disabled) return;
      let text = f.text.trim().slice(0, MAX);
      try { const S = await loadSafe(); if (S) { const r = S.clean(text); if (r.blocked) return st('Keep it friendly, please: reword it and try again.'); text = r.text; } } catch (err) { /* filter unavailable */ }
      sb.disabled = true; sb.textContent = 'Sending…';
      let r;
      try { r = await send({ ...f, text }); } catch (err) { r = 'error'; }
      sb.textContent = 'Send report';
      if (r === 'limit') { sb.disabled = false; return st("Thanks! You've sent a few reports already. Try again in a little while."); }
      if (r === 'error') { sb.disabled = false; return st("Couldn't send it right now. Check your connection and try again."); }
      sent(text);
    });
    const ta = d.querySelector('#bug-text');
    ta.addEventListener('input', () => {
      f.text = ta.value;
      d.querySelector('[data-n]').textContent = `${ta.value.length}/${MAX}`;
      d.querySelector('[data-send]').disabled = !(f.area && f.often && f.play && f.text.trim().length >= MIN);
    });
    if (f.err) { const x = document.createElement('div'); x.className = 'bg-err'; x.textContent = f.err; d.querySelector('[data-inc]').after(x); }
    return d;
  }
  const words = (t, n = 44) => (t.length > n ? t.slice(0, n).replace(/\s+\S*$/, '') + '…' : t);
  function sent(text) {
    show(`<div class="bg-hero">${icon('medal')}</div><p class="bg-eyebrow">Report sent</p><h2>Thanks, pilot!</h2>
      <p class="bg-muted">We got it. You can follow it in Settings › My reports as:</p><p class="bg-quote">"${esc(words(text))}"</p>
      <p class="bg-muted">Once the team looks at it, it gets a short name.</p>
      <div class="bg-acts"><button type="button" class="btn btn-primary" data-x>Done</button></div>`, (e) => { if (e.target.closest('[data-x]')) close(); });
  }

  // ---------- Crash prompt: only when something breaks, at most once a session ----------
  function crash(e) {
    if (e) noteErr((e && (e.stack || e.message)) || e);
    if (ss('swcg-bug-crash') || !P() || !P().state) return;
    if (dlg) return;
    ss('swcg-bug-crash', '1');
    const err = lastErr;
    const rex = root.Art && root.GameData && root.GameData.UNIT_MAP.captain_rex ? root.Art.unitArt(root.GameData.UNIT_MAP.captain_rex) : '';
    show(`<div class="bg-rex"><div class="bg-pf">${rex}</div><div class="bg-bub"><b>Captain Rex</b>Something went wrong back there, pilot. Want to tell the team what you were doing?</div></div>
      ${err ? `<div class="bg-err">${esc(err)}</div>` : ''}<p class="bg-muted" style="margin-top:8px">The error and your last 10 taps are already attached.</p>
      <div class="bg-acts"><button type="button" class="btn" data-x>Not now</button><button type="button" class="btn btn-primary" data-go>Report it</button></div>`, (ev) => {
      if (ev.target.closest('[data-x]')) return close();
      if (ev.target.closest('[data-go]')) open({ err, crashed: true });
    });
  }

  // ---------- Status, My reports and the fixed pop-up ----------
  // bugfix26.js: window.BugFix = { b: { CODE: [status 'l'|'f'|'n', 'Short name', first reporter 1|0, 'reason'] } }
  let fixP = null;
  const loadFix = () => { if (root.BugFix) return Promise.resolve(root.BugFix); if (!fixP) fixP = loadScript('js/bugfix26.js').then(() => root.BugFix).catch(() => { fixP = null; return null; }); return fixP; };
  const info = (r) => { const b = root.BugFix && root.BugFix.b && root.BugFix.b[r.tk]; return b ? { st: b[0], name: b[1], first: !!b[2], why: b[3] || '', diff: b[4] || 'e' } : { st: 's', name: '', first: false, why: '', diff: 'e' }; };
  const AREA_N = Object.fromEntries(AREAS);
  // Fixed reports leave the list 2 days after this device first saw them fixed; Not a bug after 1 day.
  function tidy() {
    const s = P().state;
    if (!s.bugs || !s.bugs.length) return [];
    const now = Date.now();
    let changed = false;
    for (const r of s.bugs) { const i = info(r); if ((i.st === 'f' || i.st === 'n') && !r.fx) { r.fx = now; changed = true; } }
    const keep = s.bugs.filter((r) => { const i = info(r); return !(r.fx && ((i.st === 'f' && now - r.fx > 2 * DAY) || (i.st === 'n' && now - r.fx > DAY))) || (i.st === 'f' && !r.done); });
    if (keep.length !== s.bugs.length) { s.bugs = keep; changed = true; }
    if (changed) P().save();
    return s.bugs;
  }
  function openCount() { const s = P() && P().state; return s && s.bugs ? s.bugs.length : 0; }
  async function mine() {
    await loadFix();
    const list = tidy().slice().reverse();
    const ST = { s: ['s', 'Sent'], l: ['l', 'Looking into it'], f: ['f', 'Fixed'], n: ['n', 'Not a bug'] };
    const ago = (t) => { const d = Math.floor((Date.now() - t) / DAY); return d <= 0 ? 'sent today' : d === 1 ? 'sent yesterday' : `sent ${d} days ago`; };
    // A live countdown: fixed reports leave 2 days after this device first saw them fixed, Not a bug after 1 day.
    const leaveAt = (r, i) => (r.fx ? r.fx + (i.st === 'f' ? 2 : 1) * DAY : 0);
    const left = (at) => {
      const ms = at - Date.now();
      if (ms <= 60000) return 'Leaves this list in under a minute';
      const d = Math.floor(ms / DAY), h = Math.floor((ms % DAY) / 3600000), m = Math.floor((ms % 3600000) / 60000);
      const part = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
      return 'Leaves this list in ' + (d ? `${part(d, 'day')}${h ? ' ' + part(h, 'hour') : ''}` : h ? `${part(h, 'hour')}${m ? ' ' + part(m, 'minute') : ''}` : part(m, 'minute'));
    };
    const rows = list.map((r) => {
      const i = info(r);
      const [c, n] = ST[i.st] || ST.s;
      const at = (i.st === 'f' || i.st === 'n') ? leaveAt(r, i) : 0;
      const sub = at ? `${i.st === 'n' && i.why ? esc(i.why) + ' · ' : ''}<span data-left="${at}">${left(at)}</span>` : esc(ago(r.t));
      return `<div class="bg-row"><b>${esc(i.name || `"${words(r.txt, 34)}"`)}</b><span class="bg-st ${c}">${n}</span><small>${esc(AREA_N[r.area] || 'Bug')} · ${sub}</small></div>`;
    }).join('');
    const d = show(`<p class="bg-eyebrow">Settings › My reports</p><h2>My reports</h2>${rows || '<p class="bg-empty">No reports right now. Thanks for keeping an eye out!</p>'}
      <div class="bg-acts"><button type="button" class="btn" data-x>Close</button><button type="button" class="btn btn-primary" data-new>Report a bug</button></div>`, (e) => {
      if (e.target.closest('[data-x]')) return close();
      if (e.target.closest('[data-new]')) open();
    });
    // Ticks once a minute, only while this window is open.
    const tick = setInterval(() => {
      if (!d.isConnected) return clearInterval(tick);
      d.querySelectorAll('[data-left]').forEach((x) => { x.textContent = left(+x.dataset.left); });
    }, 30000);
  }

  // The "Bug squashed" pop-up: never in the first 25 seconds of a session, never during a battle,
  // crate, cutscene or any other window, and only after the screen has been clear for 3.5 seconds.
  const CLEAR = '.modal-backdrop, .walkout, .crate-cine, .pack-stage, .reveal-stage, .feat-show, .feat-cine, .rank-up, .tut-intro, .tut-coach, .hyperspace, .fx25-ov, .wp25, .tc-scene, .hv-ann, #sdg-host, .cs-host, .app-splash, .hc, .xt, .bug-dlg, .rx-wrap, .dchat-panel:not([hidden]), .b25-sheet, .xq-panel';
  const calmNow = () => { const A = (UI() && UI().App) || {}; return !document.hidden && !A.battleActive && A.current !== 'battle' && !(root.BattleUI && root.BattleUI.loadingScene) && !document.querySelector(CLEAR); };
  function squashed(r, i) {
    const s = P().state;
    // Owner's bug test: no credits, just a check that each step worked. The last one switches test mode off.
    if (r.test) {
      r.done = 1;
      const left = (s.bugs || []).filter((x) => x.test && !x.done).length;
      if (!left) { try { localStorage.removeItem('swcg-bugtest'); localStorage.removeItem('swcg-bugtest-sent'); } catch (e) { /* storage blocked */ } }
      P().save();
      show(`<div class="bg-hero">${icon('trophy')}</div><p class="bg-eyebrow">Bug test</p><h2>"${esc(i.name || words(r.txt, 34))}" is fixed!</h2>
        <p class="bg-big" style="font-size:30px">${left ? 'Test step passed' : 'Test complete'}</p><p class="bg-muted">${left ? `${left} more to go.` : 'Test successful: every report came back fixed. Test mode is now off on this device.'}</p>
        <div class="bg-acts"><button type="button" class="btn btn-primary" data-x>Nice</button></div>`, (e) => { if (e.target.closest('[data-x]')) close(); });
      return;
    }
    const pay = i.first && !r.paid;
    const REWARD = rewardOf(i);
    if (pay) { s.credits += REWARD; r.paid = 1; }
    r.done = 1;
    P().save();
    if (pay && UI()) UI().updateWallet();
    show(`<div class="bg-hero">${icon(pay ? 'trophy' : 'medal')}</div><p class="bg-eyebrow">Bug squashed</p><h2>"${esc(i.name || words(r.txt, 34))}" is fixed!</h2>
      ${pay ? `<p class="bg-muted">You were the first pilot to report it. Thanks for helping the fleet.</p><div class="bg-big">+${REWARD.toLocaleString('en-US')}</div><p class="bg-muted" style="margin-top:0">credits, as a thank-you</p>`
        : '<p class="bg-muted">Another pilot reported it first, but your report helped the team find it. Thanks!</p>'}
      <div class="bg-acts"><button type="button" class="btn btn-primary" data-x>${pay ? 'Collect' : 'Nice'}</button></div>`, (e) => { if (e.target.closest('[data-x]')) close(); });
  }
  function watchFixed() {
    const s = P() && P().state;
    if (!s || !s.bugs || !s.bugs.some((r) => !r.done)) return;
    loadFix().then(() => {
      tidy();
      const due = () => (P().state.bugs || []).filter((r) => !r.done && info(r).st === 'f');
      if (!due().length) return;
      let calm = 0;
      const t = setInterval(() => {
        if (Date.now() - started < 25000) return;
        calm = calmNow() ? calm + 1 : 0;
        if (calm < 7) return;
        const r = due()[0];
        if (!r) { clearInterval(t); return; }
        calm = 0;
        squashed(r, info(r));
      }, 500);
    });
  }

  // ---------- Settings ----------
  function settingsRows(row) {
    const n = openCount();
    return row('data-bug-report', 'warn', 'Report a bug', 'Something broken? Tell the team') + (n ? row('data-bug-mine', 'medal', 'My reports', `${n} report${n === 1 ? '' : 's'}`) : '');
  }
  function settingsHtml() {
    const n = openCount();
    return `<section class="set-sec"><h3>${icon('warn')} Report a bug</h3><p class="muted small">Something broken? Tell the team and we'll fix it.</p>
      <div class="settings-btns"><button class="btn" type="button" data-bug-report>Report a bug</button>${n ? `<button class="btn" type="button" data-bug-mine>My reports (${n})</button>` : ''}</div></section>`;
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('[data-bug-report], [data-bug-mine]');
    if (!a) return;
    const mb = a.closest('.modal-backdrop');
    if (mb) mb.remove();
    if (a.hasAttribute('data-bug-report')) open(); else mine();
  });
  setTimeout(watchFixed, 4000);


  // If the HoloNet stopped responding last time (its black box never reached a resting step), file one report
  // about it on its own: just the step names, so the screen that hung can be found and fixed.
  setTimeout(async () => { try {
    const bb = root.HN && root.HN.bb; const pv = bb && bb.prev; if (!pv || !pv.hn || ['away', 'back', 'ok', 'battle'].includes(pv.s) || Date.now() - (pv.t || 0) > 12 * 36e5) return;
    const K = 'hn-bb27-sent'; if (localStorage.getItem(K) === String(pv.t)) return; localStorage.setItem(K, String(pv.t));
    const text = `Auto freeze report: the HoloNet stopped at "${pv.s}". Last steps: ${(pv.tr || []).join(' > ')}`.slice(0, 600);
    await send({ area: 'holonet', often: 'always', play: 'restart', text, details: true, err: `counts ${JSON.stringify(pv.c || {})}`.slice(0, 400), scr: 'HoloNet', taps: [] });
  } catch (e) { /* */ } }, 15000);
  root.Bugs = { open, mine, crash, settingsHtml, settingsRows, _taps: () => tapList() };
})(typeof window !== 'undefined' ? window : globalThis);

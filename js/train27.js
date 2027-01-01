// Hold Train to level a card as far as your credits go.
// Tap Train: one level, like always. Hold it: a few credits trickle out while it gets going, then they spray for as long
// as you hold and the levels tick up one by one, slow enough to stop on the level you want, until the card is maxed or
// the credits run out.
//
// Kept light: nothing runs until you hold; one small canvas over the card window, one pre-drawn coin reused for every
// coin on screen, fewer coins in Performance mode and on slow phones. The levels are really bought in one go when the
// hold ends (or the app is put away), so there's one save instead of fifty, and nothing is half-spent if it closes.
(function (root) {
  'use strict';
  const D = root.GameData; const Player = root.Player; const UI = root.UI; if (!D || !Player || !UI || root.Train27) return;
  const T = { hold: 1500, from: 2.2, to: 7 }; // ms to hold before it starts; levels a second at first and at most
  if (root.__tbBuild) try { T.hold = Math.max(500, +localStorage.getItem('tb-hold27b') || 1500); T.to = +localStorage.getItem('tb-spd27') || 7; } catch (e) { /* */ }
  const lite = () => !!((root.Perf && root.Perf.on) || root.__envSlow); const calm = () => !!(UI.motionOK && !UI.motionOK());
  const snd = (n) => { try { if (root.Sound) root.Sound.play(n); } catch (e) { /* */ } }; const buzz = (p) => { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* */ } };
  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  // How far the credits go from here: { from, to, cost[], stop: 'max' | 'credits' }.
  const plan = (id) => { const u = Player.unit(id); if (!u) return null; let c = Player.state.credits; let l = u.level; const cost = []; while (l < D.MAX_LEVEL) { const k = D.levelCost(l); if (c < k) break; c -= k; cost.push(k); l += 1; } return { from: u.level, to: l, cost, stop: l >= D.MAX_LEVEL ? 'max' : 'credits' }; };
  // Buys n levels through the game's own levelUp (so missions and challenges count them), saving once at the end.
  const buy = (id, n) => { if (n < 1) return 0; const own = Object.prototype.hasOwnProperty.call(Player, 'save'); const sv = Player.save; let got = 0; Player.save = () => {}; try { while (got < n && Player.levelUp(id)) got += 1; } finally { if (own) Player.save = sv; else delete Player.save; } if (got) Player.save(); return got; };

  // One credit, drawn once in four turns of its spin: the same chip as the credits symbol, not a round coin.
  let sprite = null; const coin = () => { if (sprite) return sprite; const c = document.createElement('canvas'); c.width = 160; c.height = 40; const x = c.getContext('2d'); [1, 0.74, 0.36, 0.74].forEach((w, i) => { x.save(); x.translate(i * 40 + 20, 20); x.scale(w * 1.5, 1.5); x.translate(-12, -12); x.lineJoin = 'round'; const b = new Path2D('M5 5h10l4 4v10H9l-4-4z'); const g = x.createLinearGradient(5, 5, 19, 19); g.addColorStop(0, '#fff0b0'); g.addColorStop(0.45, '#e8c14a'); g.addColorStop(1, '#c8962a'); x.fillStyle = g; x.fill(b); x.lineWidth = 1.3; x.strokeStyle = '#8a6a12'; x.stroke(b); x.fillStyle = '#8a6a12aa'; x.fillRect(9, 9, 6, 6); x.fillStyle = '#fff2b8'; x.beginPath(); x.arc(12, 12, 1.5, 0, 7); x.fill(); x.restore(); }); sprite = c; return c; };

  let H = null; // the hold in progress
  const css = `.inspect-modal [data-level]{touch-action:none;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}
@media(max-width:600px){.inspect-modal .upgrade:has(>[data-level])>.muted{min-height:2lh}}
.tr27{position:relative;touch-action:none;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;transition:transform .15s}
.tr27>span{display:inline-flex;align-items:center;gap:.4em}
.tr27::before,.tr27::after{animation:none!important}.tr27 .tr27-f{position:absolute;inset:-1px;border-radius:inherit;pointer-events:none;opacity:0;box-shadow:0 0 0 2px #ffe48a,0 0 20px 2px #ffcf3a99}
.tr27.go .tr27-f{opacity:1!important}
.tr27x{position:absolute;left:0;top:0;pointer-events:none;z-index:6}
.tr27v{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 16px;align-items:center}.tr27l{display:grid;justify-items:center;min-width:92px;overflow:hidden}.tr27l small{font:800 10.5px var(--font-display);letter-spacing:.2em;color:#8fa2c4}.tr27l b{display:block;font:900 50px/1.05 var(--font-display);color:#ffe48a;font-variant-numeric:tabular-nums}
.tr27s{display:grid;gap:3px;font-size:13.5px;color:#c8d4ea}.tr27s span{display:flex;justify-content:space-between;gap:10px;font-variant-numeric:tabular-nums}.tr27s b{color:#fff}.tr27s em{font-style:normal;color:#7af0a0;min-width:62px;text-align:right}
.tr27h{font-size:12px;color:#8fa2c4}
.tr27e{position:absolute;inset:0;background:#050a14c4;border-radius:inherit;display:grid;place-items:center;pointer-events:none;z-index:7;text-align:center}.tr27e>div{display:grid;gap:4px;justify-items:center;padding:14px 26px;border-radius:18px;}
.tr27e small{font:800 12px var(--font-display);letter-spacing:.2em;color:#ffe48a}.tr27e b{font:900 52px/1 var(--font-display);color:#fff;text-shadow:0 0 22px #ffcf3a}.tr27e.max b{color:#ffe48a}.tr27e span{font-size:13px;color:#d8e4f4}
.tr27r{position:absolute;left:50%;top:50%;width:120px;height:120px;margin:-60px;border-radius:50%;border:1.5px solid #ffe48a}`;
  { const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); }

  const frame = (now) => { const h = H; if (!h) return; h.raf = requestAnimationFrame(frame); if (!h.btn.isConnected && h.st !== 'end') return stop('gone'); const dt = Math.min(0.05, (now - h.last) / 1000); h.last = now;
    if (h.st === 'charge') { const k = Math.min(1, Math.max(0, (now - h.t0 - 180) / (T.hold - 180))); h.fill.style.opacity = (k * 0.8).toFixed(2); if (k > 0) { if (!h.dn) { h.dn = 1; h.btn.style.transform = 'scale(.98)'; } h.due += (lite() ? 3 : 4 + 14 * k) * dt; const n = Math.floor(h.due); if (n) { h.due -= n; emit(n, 0.45 + 0.3 * k); } } if (now - h.t0 >= T.hold) begin(now); }
    else if (h.st === 'go') { const p = h.p; h.speed = Math.min(T.to, h.speed + 1.5 * dt); h.lv = Math.min(p.cost.length, h.lv + h.speed * dt); const n = Math.floor(h.lv); if (n !== h.n) { h.n = n; show(); snd(now - h.coinS > 700 ? (h.coinS = now, 'coins') : 'click'); buzz(9); } h.due += h.rate * dt; const k = Math.floor(h.due); if (k > 0) { h.due -= k; emit(k, 1); } if (h.lv >= p.cost.length) return stop('full'); }
    draw(dt); };
  const emit = (n, f) => { const h = H; if (!h || !h.cx || calm()) return; for (let i = 0; i < n && h.pt.length < h.cap; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.5; const v = (330 + Math.random() * 330) * f; h.pt.push({ x: h.x + (Math.random() - 0.5) * 26, y: h.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: 10 + Math.random() * 8, r: Math.random() * 4, l: 0 }); } };
  const draw = (dt) => { const h = H; if (!h || !h.cx) return; const c = h.cx; c.clearRect(0, 0, h.w, h.hh); const im = coin(); let j = 0; for (const p of h.pt) { p.l += dt; p.vy += 980 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += dt * 9; if (p.y > h.hh + 20 || p.l > 1.7) continue; h.pt[j++] = p; c.globalAlpha = p.l > 1.2 ? Math.max(0, (1.7 - p.l) / 0.5) : 1; c.drawImage(im, (Math.floor(p.r) % 4) * 40, 0, 40, 40, p.x - p.s, p.y - p.s, p.s * 2, p.s * 2); } h.pt.length = j; c.globalAlpha = 1; };
  const show = () => { const h = H; const p = h.p; const L = p.from + h.n; const s = D.unitStats(h.def, L, h.u.stars, h.u.elite); h.ui.L.textContent = L; h.ui.hp.textContent = fmt(s.hp); h.ui.at.textContent = fmt(s.atk); h.ui.dh.textContent = `+${fmt(s.hp - h.s0.hp)}`; h.ui.da.textContent = `+${fmt(s.atk - h.s0.atk)}`; if (h.n && !calm()) h.ui.L.animate([{ transform: 'translateY(-10%)', opacity: 0.35 }, { transform: 'none', opacity: 1 }], { duration: 110, easing: 'ease-out' });
    if (h.n) h.spent += p.cost[h.n - 1] || 0; const w = document.getElementById('credits'); if (w) w.textContent = fmt(h.c0 - h.spent); };
  const begin = (now) => { const h = H; const p = h.p = plan(h.id); if (!p || !p.cost.length) return stop('none'); h.st = 'go'; h.btn.classList.add('go'); h.fill.style.opacity = ''; h.lab.textContent = 'Let go to stop'; h.lv = 0; h.n = 0; h.spent = 0; h.c0 = Player.state.credits; h.due = 0; h.coinS = 0; h.speed = T.from; h.rate = lite() ? 12 : 30; h.cap = lite() ? 16 : 54; h.s0 = D.unitStats(h.def, p.from, h.u.stars, h.u.elite); h.last = now;
    // The level takes the place of the text above the button: one big number and what it's adding, no extra bar.
    const box = h.btn.closest('.upgrade'); const v = document.createElement('div'); v.className = 'tr27v'; v.innerHTML = '<div class="tr27l"><small>LEVEL</small><b></b></div><div class="tr27s"><span>Health <b></b><em></em></span><span>Attack <b></b><em></em></span></div>'; const q = v.querySelectorAll('b, em'); h.ui = { L: q[0], hp: q[1], dh: q[2], at: q[3], da: q[4] };
    const old = h.host.querySelector('.insp-msg'); if (old) old.style.visibility = 'hidden'; const ht = box.offsetHeight; box.querySelectorAll(':scope > b, :scope > .muted, :scope > .tr27h').forEach((x) => { x.style.display = 'none'; }); box.insertBefore(v, h.btn); box.style.minHeight = `${ht}px`; place(); buzz([20, 30, 20]); show(); emit(lite() ? 4 : 10, 1); };
  // The canvas covers the card window, at a sensible sharpness, and coins start from the button.
  const place = () => { const h = H; const m = h.host; const r = m.getBoundingClientRect(); const b = h.btn.getBoundingClientRect(); h.w = r.width; h.hh = r.height; h.x = b.left + b.width / 2 - r.left; h.y = b.top + 6 - r.top; if (!h.cv) return; const q = lite() ? 1 : Math.min(2, root.devicePixelRatio || 1); h.cv.width = h.w * q; h.cv.height = h.hh * q; h.cv.style.width = `${h.w}px`; h.cv.style.height = `${h.hh}px`; h.cv.style.top = `${m.scrollTop}px`; h.cx.setTransform(q, 0, 0, q, 0, 0); };
  // why: 'up' let go, 'full' as far as it goes, 'gone' the window closed, 'none' nothing to buy
  const stop = (why) => { const h = H; if (!h || h.st === 'end') return; const ran = h.st === 'go'; h.st = 'end'; h.btn.style.transform = ''; const n = ran ? (why === 'full' ? h.p.cost.length : why === 'up' ? Math.max(1, h.n) : h.n) : 0; const got = buy(h.id, n); if (ran) root.Train27.last = { from: h.p.from, to: h.p.from + got, asked: n };
    if (!ran || !got || why === 'gone' || !h.host.isConnected) { cancelAnimationFrame(h.raf); clean(h); if (ran && h.host.isConnected) h.host.dispatchEvent(new Event('inspect:refresh')); else if (UI.updateWallet) UI.updateWallet(); return; }
    finale(h, got, why); };
  const clean = (h) => { if (h.cv) h.cv.remove(); if (h.end) h.end.remove(); if (h.fill) h.fill.remove(); h.btn.classList.remove('go', 'tr27'); if (H === h) H = null; };
  const finale = (h, got, why) => { const L = h.p.from + got; const max = L >= D.MAX_LEVEL; const nx = max ? 0 : D.levelCost(L); const poor = !max && Player.state.credits < nx;
    h.end = document.createElement('div'); h.end.className = `tr27e${max ? ' max' : ''}`; h.end.style.top = `${h.host.scrollTop}px`; h.end.style.height = `${h.hh}px`; h.end.innerHTML = `${calm() ? '' : '<i class="tr27r"></i>'}<div><small>${max ? 'FULLY TRAINED' : `+${got} LEVEL${got === 1 ? '' : 'S'}`}</small><b>${max ? 'MAX' : `LV ${L}`}</b><span>${max ? `Level ${L}. As strong as it gets` : poor ? `Out of credits. Next level: ${fmt(nx)}` : 'Hold again to keep going'}</span></div>`; h.host.appendChild(h.end);
    snd('rankup'); buzz(max ? [30, 40, 60] : 35); h.y = h.hh * 0.5; h.x = h.w / 2; h.cap += lite() ? 10 : 50; emit(lite() ? 10 : max ? 48 : 28, 1.05); const box = h.end.querySelector('div'); const ring = h.end.querySelector('.tr27r'); if (!calm()) { box.animate([{ transform: 'scale(1.9)', opacity: 0 }, { transform: 'scale(.94)', opacity: 1, offset: 0.55 }, { transform: 'none', opacity: 1 }], { duration: 340, easing: 'cubic-bezier(.2,.9,.3,1)' }); ring.animate([{ transform: 'scale(.3)', opacity: 1 }, { transform: `scale(${max ? 6 : 4})`, opacity: 0 }], { duration: 620, easing: 'ease-out', fill: 'forwards' }); h.host.animate([{ translate: '0 0' }, { translate: '0 5px' }, { translate: '0 -3px' }, { translate: '0 0' }], { duration: 240 }); }
    setTimeout(() => { cancelAnimationFrame(h.raf); const go = h.host.isConnected; clean(h); if (go) h.host.dispatchEvent(new Event('inspect:refresh')); hint(); }, max ? 1500 : 1150); };

  let eat = 0; // a hold isn't also a tap
  document.addEventListener('pointerdown', (e) => { eat = 0; const b = e.target.closest && e.target.closest('.inspect-modal [data-level]'); if (!b || b.disabled || H || (e.button | 0) > 0) return; const id = b.dataset.id; const u = id && Player.unit(id); const host = b.closest('.modal'); if (!u || !host || u.level >= D.MAX_LEVEL) return;
    b.classList.add('tr27'); const fill = document.createElement('i'); fill.className = 'tr27-f'; const lab = document.createElement('span'); while (b.firstChild) lab.appendChild(b.firstChild); b.append(fill, lab); try { b.setPointerCapture(e.pointerId); } catch (er) { /* */ }
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative'; const now = performance.now(); H = { id, u, def: D.UNIT_MAP[id], btn: b, host, fill, lab, st: 'charge', t0: now, last: now, tick: now, pt: [], cap: lite() ? 8 : 24, due: 0, pid: e.pointerId }; if (!calm()) { const cv = document.createElement('canvas'); cv.className = 'tr27x'; host.appendChild(cv); H.cv = cv; H.cx = cv.getContext('2d'); } place(); H.raf = requestAnimationFrame(frame); }, true);
  const up = (e) => { const h = H; if (!h || h.st === 'end' || (e.pointerId != null && e.pointerId !== h.pid)) return; const held = performance.now() - h.t0; const one = e.type === 'pointerup' && h.st === 'charge' && held > 250 && on(h.btn, e);
    if (h.st === 'go' || held > 250) { eat = performance.now(); e.stopPropagation(); } stop(h.st === 'go' && !h.n && !on(h.btn, e) ? 'off' : 'up');
    // A press too short to start the hold still trains one level, and a thumb that drifts on the button never turns the page.
    if (one && buy(h.id, 1)) { snd('rankup'); h.host.dispatchEvent(new Event('inspect:refresh')); hint(); } };
  const on = (b, e) => { const r = b.getBoundingClientRect(); return e.clientX >= r.left - 24 && e.clientX <= r.right + 24 && e.clientY >= r.top - 24 && e.clientY <= r.bottom + 24; };
  document.addEventListener('pointerup', up, true); document.addEventListener('pointercancel', up, true);
  document.addEventListener('click', (e) => { if (eat && performance.now() - eat < 400 && e.target.closest && e.target.closest('.inspect-modal')) { eat = 0; e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener('contextmenu', (e) => { if (e.target.closest && e.target.closest('.inspect-modal [data-level]')) e.preventDefault(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && H) stop('gone'); }); root.addEventListener('pagehide', () => { if (H) stop('gone'); });
  // "Hold to train to Lv 40", under the button, only when it would do more than one level.
  const hint = () => { document.querySelectorAll('.inspect-modal [data-level]').forEach((b) => { if (b.disabled || b.nextElementSibling && b.nextElementSibling.classList.contains('tr27h')) return; const p = plan(b.dataset.id); if (!p || p.cost.length < 2) return; b.insertAdjacentHTML('afterend', `<span class="tr27h">Hold to train straight to level ${p.to}${p.stop === 'max' ? ' (max)' : ''}</span>`); }); };
  const see = (m) => { if (!m || m.__tr27) return; m.__tr27 = true; hint(); new MutationObserver(() => { if (!H) hint(); }).observe(m, { childList: true }); };
  new MutationObserver((ms) => { for (const x of ms) for (const n of x.addedNodes) if (n.nodeType === 1 && n.querySelector) see(n.querySelector('.inspect-modal')); }).observe(document.getElementById('modal-root') || document.body, { childList: true });
  root.Train27 = { cfg: T, plan, buy, busy: () => !!H, last: null };
})(window);

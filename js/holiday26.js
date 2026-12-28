// Holiday switch (Life Day at Echo Base). One date range flips the whole game's look at once:
// a holiday banner on Home, light snow over the Galaxy, frosty panel edges and holiday accents.
// Off until the owner approves (APPROVED below); testers preview it with localStorage 'swcg-hol26-test' = '1'.
(function (root) {
  'use strict';
  const APPROVED = true; // Owner approved Dec 3, 2026.
  // Sat Dec 12, 2026 12:00 AM Central → Wed Dec 30, 2026 12:00 AM Central (Dec 31 stays clear before New Year).
  const FROM = Date.UTC(2026, 11, 12, 6), TO = Date.UTC(2026, 11, 30, 6);
  const test = () => { try { return localStorage.getItem('swcg-hol26-test') === '1'; } catch (e) { return false; } };
  const clock = () => (root.__tbNow ? root.__tbNow() : Date.now()); // the test game runs on the New Year event's clock
  const on = () => test() || (APPROVED && clock() >= FROM && clock() < TO);
  // The Echo Base banner shows whenever Snow Day is running (and through Dec 30, while Echo Base packs away); it replaces the snow globe.
  const bannerOn = () => on() || (clock() < Date.UTC(2026, 11, 31, 6) && !!(root.SnowDay && root.SnowDay.on && root.SnowDay.on()));
  root.Holiday26 = { on, bannerOn, from: FROM, to: TO };

  const css = `
body.hol26{--line:#26405e;--light:#7fd8ff}
body.hol26 .topbar,body.hol26 header.top{box-shadow:inset 0 -3px 0 0 transparent}
body.hol26 .h26-rule{position:fixed;left:0;right:0;top:0;height:3px;z-index:60;pointer-events:none;background:repeating-linear-gradient(90deg,#e8333f 0 14px,#f4f1ea 14px 20px,#1f9a54 20px 34px,#f4f1ea 34px 40px)}
body.hol26 .btn-primary{box-shadow:inset 0 -3px 0 rgba(200,30,45,.55)}
body.h26b .sd-globe{display:none}
.h26-banner{transition:transform .15s ease,border-color .15s ease}.h26-banner:hover{border-color:#ffd23f;transform:translateY(-1px)}.h26-banner:active{transform:translateY(1px)}
.h26-banner .h26-t small{white-space:normal}
.h26-banner{display:flex;align-items:center;gap:14px;width:100%;position:relative;overflow:hidden;border:1px solid #7fb8e0;border-radius:14px;padding:10px 14px;margin:0 0 12px;min-height:84px;color:#fff;text-align:left;cursor:pointer;font:inherit;
  background:radial-gradient(ellipse at 12% 40%,rgba(232,51,63,.55),transparent 55%),radial-gradient(ellipse at 88% 60%,rgba(31,154,84,.5),transparent 55%),linear-gradient(100deg,#0c1a30,#10243f 55%,#0b1626)}
.h26-banner:focus-visible{outline:2px solid #ffd23f;outline-offset:2px}
.h26-banner .h26-lights{position:absolute;left:0;right:0;top:0;height:16px;pointer-events:none}
.h26-banner .h26-pic{flex:none;width:64px;height:64px;position:relative;z-index:1}
.h26-banner .h26-pic.h26-globe{width:62px;height:70px;transform-origin:50% 92%;animation:h26rock 4.2s ease-in-out infinite}.h26-banner .h26-pic svg{width:100%;height:100%;display:block}
@keyframes h26rock{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}
.h26-banner.h26-off .h26-pic.h26-globe,.h26-banner.h26-off .h26-lights{animation-play-state:paused}.h26-banner .h26-pic.h26-globe{will-change:transform;backface-visibility:hidden}
body.perf-on .h26-banner .h26-pic.h26-globe,body.perf-lite .h26-banner .h26-pic.h26-globe{animation:none}
@media (prefers-reduced-motion:reduce){.h26-banner .h26-pic.h26-globe{animation:none}}
.h26-banner .h26-t{display:grid;gap:3px;min-width:0;flex:1;position:relative;z-index:1}
.h26-banner b{font:800 18px/1.1 var(--font-display);letter-spacing:.03em;text-shadow:0 2px 6px rgba(0,0,0,.6)}
.h26-banner small{font:600 12.5px var(--font-body);color:#d6e8ff}
.h26-banner .h26-dots{display:flex;flex-wrap:wrap;gap:3px;max-width:260px}
.h26-banner .h26-dots i{width:7px;height:7px;border-radius:2px;background:rgba(255,255,255,.18)}
.h26-banner .h26-dots i.on{background:#ffd23f}.h26-banner .h26-dots i.rd{background:#3bd16f}
.h26-banner .h26-go{flex:none;font:800 13px var(--font-display);letter-spacing:.06em;text-transform:uppercase;color:#1a1204;background:#ffd23f;border-radius:10px;padding:8px 12px;position:relative;z-index:1}
.h26-banner.dot::before{content:'';position:absolute;z-index:3;top:8px;right:8px;width:10px;height:10px;border-radius:50%;background:#3bd16f;box-shadow:0 0 0 2px rgba(0,0,0,.4)}
@media (max-width:420px){.h26-banner .h26-pic{width:52px;height:52px}.h26-banner b{font-size:16px}.h26-banner .h26-go{padding:7px 9px;font-size:12px}}
.h26-snow{position:absolute;inset:0;pointer-events:none;z-index:1;overflow:hidden;border-radius:inherit}
.h26-snow::before,.h26-snow::after{content:'';position:absolute;left:0;right:0;top:-100%;height:200%;background-image:radial-gradient(1.6px 1.6px at 12% 8%,#fff 50%,transparent 51%),radial-gradient(1.2px 1.2px at 34% 22%,#fff 50%,transparent 51%),radial-gradient(2px 2px at 58% 14%,#fff 50%,transparent 51%),radial-gradient(1.4px 1.4px at 81% 30%,#fff 50%,transparent 51%),radial-gradient(1.8px 1.8px at 23% 44%,#fff 50%,transparent 51%),radial-gradient(1.2px 1.2px at 67% 52%,#fff 50%,transparent 51%),radial-gradient(1.6px 1.6px at 90% 64%,#fff 50%,transparent 51%),radial-gradient(1.4px 1.4px at 45% 72%,#fff 50%,transparent 51%),radial-gradient(1.8px 1.8px at 8% 86%,#fff 50%,transparent 51%),radial-gradient(1.2px 1.2px at 74% 92%,#fff 50%,transparent 51%);background-size:320px 320px;opacity:.55;animation:h26s 22s linear infinite}
.h26-snow::after{background-size:220px 220px;opacity:.35;animation-duration:34s}
@keyframes h26s{to{transform:translateY(50%)}}
body.perf-on .h26-snow::before,body.perf-on .h26-snow::after,body.perf-lite .h26-snow::before,body.perf-lite .h26-snow::after{animation:none}
@media (prefers-reduced-motion:reduce){.h26-snow::before,.h26-snow::after{animation:none}}`;
  const st = document.createElement('style'); st.id = 'hol26-css'; st.textContent = css; document.head.appendChild(st);
  if (on()) {
    document.body.classList.add('hol26');
    const rule = document.createElement('div'); rule.className = 'h26-rule'; rule.setAttribute('aria-hidden', 'true'); document.body.appendChild(rule);
  }

  // Banner art: a lit ornament over a snow dome, and a string of lights. Drawn once.
  const PIC = '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="h26o" cx=".38" cy=".35" r=".7"><stop offset="0" stop-color="#ff8a94"/><stop offset=".55" stop-color="#e8333f"/><stop offset="1" stop-color="#8a1420"/></radialGradient></defs>'
    + '<ellipse cx="32" cy="56" rx="26" ry="6" fill="#dfeeff" opacity=".9"/><path d="M10 56 A22 18 0 0 1 54 56Z" fill="#cfe2f5"/><path d="M16 56 A16 13 0 0 1 48 56Z" fill="#b6d2ec"/><rect x="28" y="47" width="8" height="9" rx="2" fill="#7fa6c8"/>'
    + '<line x1="32" y1="4" x2="32" y2="14" stroke="#c9b26a" stroke-width="1.4"/><rect x="28.5" y="13" width="7" height="5" rx="1.2" fill="#ffd23f"/><circle cx="32" cy="30" r="13" fill="url(#h26o)"/>'
    + '<path d="M20 28 Q32 33 44 28" stroke="#ffd23f" stroke-width="2" fill="none"/><path d="M21 33 Q32 38 43 33" stroke="#fff" stroke-width="1.2" fill="none" opacity=".7"/><circle cx="27" cy="25" r="3" fill="#fff" opacity=".55"/></svg>';
  const LIGHTS = (() => { let s = '<svg viewBox="0 0 400 16" preserveAspectRatio="none" class="h26-lights" aria-hidden="true"><path d="M0 4 Q25 12 50 4 T100 4 T150 4 T200 4 T250 4 T300 4 T350 4 T400 4" stroke="#2a3a2a" stroke-width="1.2" fill="none"/>'; const c = ['#e8333f', '#ffd23f', '#3bd16f', '#7fd8ff']; for (let i = 0; i < 16; i++) { const x = 12 + i * 25; s += `<ellipse cx="${x}" cy="${i % 2 ? 9 : 10}" rx="2.6" ry="3.6" fill="${c[i % 4]}"/>`; } return s + '</svg>'; })();

  const SD = () => root.SnowDay;
  function paint(b) {
    const S = SD();
    let opened = 0, ready = 0, cells = '';
    try {
      for (let i = 0; i < 27; i++) { const o = !!(S && S.state && S.state(i) === 'done'); const r = !o && S && S.ready && S.ready(i); if (o) opened++; if (r) ready++; cells += `<i class="${o ? 'on' : r ? 'rd' : ''}"></i>`; }
    } catch (e) { /* Snow Day not ready yet */ }
    const left = Math.max(0, Math.ceil((Date.UTC(2026, 11, 25, 6) - Date.now()) / 864e5));
    b.querySelector('small').textContent = `${opened} of 27 doors opened${ready ? ` · ${ready} ready to open` : ''}${left ? ` · Christmas in ${left} day${left === 1 ? '' : 's'}` : ' · Merry Christmas!'}`;
    const pk = root.SnowPack && root.SnowPack.stage ? root.SnowPack.stage() : null; if (pk) b.querySelector('small').textContent = `Echo Base is packing away · ${root.SnowPack.giftReady() ? 'a gift from Rex is waiting' : 'see how it looks today'}`;
    b.querySelector('.h26-dots').innerHTML = cells;
    b.classList.toggle('dot', pk ? root.SnowPack.giftReady() : ready > 0);
  }
  function banner() {
    if (!bannerOn()) { document.body.classList.remove('h26b'); return; }
    document.body.classList.add('h26b');
    const A = (root.UI && root.UI.App) || {};
    const box = document.querySelector('#screen');
    if (!box || A.current !== 'home') return;
    let b = box.querySelector('.h26-banner');
    if (!b) {
      b = document.createElement('button'); b.type = 'button'; b.className = 'h26-banner'; b.setAttribute('aria-label', 'Open Life Day at Echo Base');
      b.innerHTML = `${LIGHTS}<span class="h26-pic">${PIC}</span><span class="h26-t"><b>Life Day at Echo Base</b><small></small><span class="h26-dots"></span></span>`;
      b.onclick = () => { if (SD() && SD().open) SD().open(); };
      box.insertBefore(b, box.firstChild);
      // Nothing moves unless the banner is actually on screen and the tab is visible.
      if (root.IntersectionObserver) { const io = new IntersectionObserver((es) => es.forEach((e) => b.classList.toggle('h26-off', !e.isIntersecting))); io.observe(b); }
    }
    // The Snow Day snow globe moves into the banner, rocking gently (still in Performance mode).
    const pic = b.querySelector('.h26-pic');
    if (pic && !pic.dataset.globe) { const gs = document.querySelector('.sd-globe svg'); if (gs) { pic.innerHTML = ''; pic.appendChild(gs.cloneNode(true)); pic.dataset.globe = '1'; pic.classList.add('h26-globe'); } }
    paint(b);
    const map = box.querySelector('.home-galaxy');
    if (on() && map && !map.querySelector('.h26-snow')) { const sn = document.createElement('div'); sn.className = 'h26-snow'; sn.setAttribute('aria-hidden', 'true'); map.appendChild(sn); }
  }
  ;(root.Perf && root.Perf.idle ? root.Perf.idle.bind(root.Perf) : setInterval)(banner, 1500);
  setTimeout(banner, 600);
})(window);

// A personal apology (Dec 25, 2026), loaded by js/restore26.js only for the account whose device kept opening an October
// version of the game. It says what happened, shows that their progress is safe, and gives 10,000 credits, once.
(function (root) {
  'use strict';
  if (root.Sorry27) return;
  const KEY = 'sorry27'; const PAY = 10000;
  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  const calm = () => !!(root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const snd = (k) => { try { root.Sound.play(k); } catch (e) { /* quiet */ } };
  const CSS = `.sry-m{max-width:480px!important;padding:0!important;overflow:hidden auto;background:#0a1326!important;border:1px solid #2f5f96!important}
.sry-top{position:relative;overflow:hidden;display:grid;justify-items:center;padding:22px 20px 0;background:radial-gradient(ellipse at 50% 100%,#1f5f9a,#0c2444 55%,#0a1326)}
.sry-top::after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(0deg,transparent 0 3px,#8fe8ff0d 3px 4px);pointer-events:none}
.sry-k{position:relative;z-index:1;margin:0 0 10px;color:#a8e6ff;font:700 14px var(--font-display,Oxanium,sans-serif)}
.sry-rex{position:relative;width:min(190px,48vw);aspect-ratio:1;-webkit-mask-image:linear-gradient(#000 70%,transparent 99%);mask-image:linear-gradient(#000 70%,transparent 99%)}.sry-rex svg{display:block;width:100%;height:100%;border-radius:50% 50% 0 0}
.sry-b{padding:6px 22px 22px;display:grid;gap:14px}.sry-b h2{margin:0;font:800 clamp(24px,6.4vw,30px)/1.15 var(--font-display,Oxanium,sans-serif);color:#fff;text-align:center;overflow-wrap:anywhere}.sry-b p{margin:0;color:#d5e4f4;font-size:16px;line-height:1.5}.sry-b p b{color:#fff}
.sry-safe{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.sry-safe div{background:#13233f;border-radius:12px;padding:10px 6px;text-align:center}.sry-safe b{display:block;font:800 22px/1.1 var(--font-display,Oxanium,sans-serif);color:#7af0b0}.sry-safe span{font-size:14px;color:#b9cce0}
.sry-pay{position:relative;display:flex;align-items:center;justify-content:center;gap:14px;background:linear-gradient(120deg,#5a3c08,#2c1d06);border:1.5px solid #ffcf4a;border-radius:16px;padding:14px}.sry-pay svg{width:46px;height:46px;flex:none}.sry-pay b{display:block;font:800 30px/1 var(--font-display,Oxanium,sans-serif);color:#ffe08a;font-variant-numeric:tabular-nums}.sry-pay span{color:#f4dfb4;font-size:15px}
.sry-b .btn{width:100%;min-height:50px;font-size:17px}.sry-b .btn[data-bug]{min-height:44px;font-size:15px}
@media(max-height:520px){.sry-rex{width:110px}.sry-top{padding-top:12px}}`;
  const busy = () => { const A = (root.UI && root.UI.App) || {}; return A.battleActive || A.current === 'battle' || document.hidden || !!document.querySelector('.app-splash, .modal-backdrop, .tut-intro, .tut-coach, .walkout, .feat-show, .feat-cine, .rank-up, .hc, .crate-cine, .pack-stage, .reveal-stage, .hyperspace, .hn-capture, .xt, #sdg-host, #ny27-host, #ny27-pop, .bg-back'); };
  function open(test) {
    const P = root.Player; const UI = root.UI; const s = P.state;
    if (!test && s[KEY]) return;
    if (!document.getElementById('sry-css')) { const st = document.createElement('style'); st.id = 'sry-css'; st.textContent = CSS; document.head.appendChild(st); }
    const tag = (s.hn && s.hn.prof && s.hn.prof.tag) || 'Commander'; const D = root.GameData;
    const rex = D.UNIT_MAP.captain_rex ? root.Art.unitArt(D.UNIT_MAP.captain_rex) : '';
    const m = UI.openModal(`<div class="sry-top"><p class="sry-k">Message from Command</p><div class="sry-rex">${rex}</div></div>
      <div class="sry-b"><h2>We're sorry, ${UI.esc(tag)}</h2>
      <p>Your game kept going back to an old version from October. That was our mistake, not yours, and our first fix didn't work for you. <b>It's fixed now.</b></p>
      <p>Your progress is safe:</p>
      <div class="sry-safe"><div><b>${s.account.level}</b><span>your level</span></div><div><b>${Object.keys(s.units || {}).length}</b><span>cards</span></div><div><b>${fmt((s.stats && s.stats.battlesWon) | 0)}</b><span>battles won</span></div></div>
      <div class="sry-pay">${(root.Art.ICONS && root.Art.ICONS.credits) || ''}<div><b data-n>${fmt(PAY)}</b><span>credits, for the trouble</span></div></div>
      <button type="button" class="btn btn-primary" data-take>Claim 10,000 credits</button>
      <button type="button" class="btn" data-bug>Something's still wrong</button></div>`, { small: true, cls: 'sry-m', dismissable: false });
    snd('reveal_rare');
    let took = false;
    const pay = () => { if (took) return false; took = true; if (!s[KEY]) { s[KEY] = { at: Date.now(), c: PAY }; s.credits = (+s.credits || 0) + PAY; P.save(); if (UI.updateWallet) UI.updateWallet(); try { if (root.Account && root.Account.upload) root.Account.upload(); } catch (e) { /* sent on the next save */ } } return true; };
    m.root.addEventListener('click', (e) => {
      if (e.target.closest('[data-bug]')) { pay(); m.close(); if (root.Bugs) root.Bugs.open(); return; }
      const b = e.target.closest('[data-take]'); if (!b) return;
      if (took) { m.close(); return; }
      pay(); snd('coins'); b.textContent = 'Back to the game'; m.root.querySelector('.sry-pay span').textContent = 'credits added';
      const n = m.root.querySelector('[data-n]'); if (calm()) return; const t0 = performance.now(); const f = (t) => { const k = Math.min(1, (t - t0) / 900); n.textContent = `+${fmt(PAY * (1 - (1 - k) ** 3))}`; if (k < 1 && n.isConnected) requestAnimationFrame(f); }; requestAnimationFrame(f);
    });
  }
  // Waits for a quiet moment, and until the newest cloud save has had time to load, so the credits land on the right one.
  let quiet = 0; const start = () => { const t = setInterval(() => { const P = root.Player; if (!P || !P.state) return; if (P.state[KEY]) { clearInterval(t); return; } if (busy()) { quiet = 0; return; } if (++quiet >= 3) { clearInterval(t); open(); } }, 1500); };
  root.Sorry27 = { open, start };
})(window);

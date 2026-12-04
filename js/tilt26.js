// 2.6 card hover (PC only): an open card leans toward the mouse in every direction, its shine
// follows the mouse in the card's finish colour, and a holo card's rainbow band follows it too.
// Replaces the old fixed one-corner lean. Performance mode keeps a small lift only.
// Nothing runs until the mouse is on an open card; one style write per frame while it moves.
(function (root) {
  'use strict';
  const on = () => !!(root.Update26 && root.Update26.on && root.Update26.on());
  const fine = root.matchMedia ? root.matchMedia('(hover: hover) and (pointer: fine)') : null;
  const MAX = 8;
  const EASE = 'cubic-bezier(.2,.7,.25,1)';
  const css = `
body.tilt26 .bigcard{--rx:0deg;--ry:0deg;--gx:0;--gy:0;--gc:255,255,255}
body.tilt26 .bigcard:not(.flipped):hover{transform:none}
body.tilt26 .bigcard.t26h:not(.flipped){transform:translateY(-6px) rotateX(var(--rx)) rotateY(var(--ry)) scale(1.02);transition:transform .55s ${EASE}}
body.tilt26 .bigface.front::before{inset:-50%;background:radial-gradient(circle at 50% 50%,rgba(var(--gc),.36),rgba(var(--gc),.1) 18%,transparent 36%);background-size:auto;transform:translate(calc(var(--gx)*25%),calc(var(--gy)*25%));transition:opacity .35s,transform .55s ${EASE}}
body.tilt26 .bigcard:hover .bigface.front::before{animation:none;opacity:0}
body.tilt26 .bigcard.t26h:not(.flipped) .bigface.front::before{opacity:1}
body.tilt26 .bigcard.t26h:not(.flipped) .f39-sheen{animation:none;transform:translate(calc(var(--gx)*-30%),calc(var(--gy)*-6%));transition:transform .55s ${EASE}}
body.tilt26 .bigcard.t26h .f39-glint{animation-play-state:paused;opacity:0}
body.tilt26 .bigcard.f39-gold{--gc:255,214,110}body.tilt26 .bigcard.f39-kyber{--gc:120,220,255}body.tilt26 .bigcard.f39-prism{--gc:255,140,220}body.tilt26 .bigcard.f39-galactic{--gc:190,170,255}
body.tilt26.perf-on .bigcard.t26h:not(.flipped){transform:translateY(-4px) scale(1.01)}
body.tilt26.perf-on .bigcard.t26h .bigface.front::before{opacity:0}
@media (prefers-reduced-motion:reduce){body.tilt26 .bigcard.t26h:not(.flipped){transform:translateY(-4px)}body.tilt26 .bigcard.t26h .bigface.front::before{opacity:0}}`;
  let ready = false;
  function setup() {
    if (ready) return true;
    if (!on() || !fine || !fine.matches) return false;
    const st = document.createElement('style'); st.id = 'tilt26-css'; st.textContent = css; document.head.appendChild(st);
    document.body.classList.add('tilt26');
    ready = true;
    return true;
  }
  // One shared mover. The open card can be redrawn (flip, level up, finish change), so it always
  // looks up the card under the mouse instead of holding on to an old one.
  let cur = null, frame = 0, nx = 0, ny = 0, live = false;
  function paint() {
    frame = 0;
    if (!cur) return;
    const still = document.body.classList.contains('perf-on');
    cur.style.setProperty('--rx', still ? '0deg' : (-ny * MAX).toFixed(2) + 'deg');
    cur.style.setProperty('--ry', still ? '0deg' : (nx * MAX).toFixed(2) + 'deg');
    cur.style.setProperty('--gx', nx.toFixed(3));
    cur.style.setProperty('--gy', ny.toFixed(3));
  }
  function drop() {
    if (!cur) return;
    const c = cur; cur = null;
    if (frame) { cancelAnimationFrame(frame); frame = 0; }
    c.classList.remove('t26h');
    ['--rx', '--ry', '--gx', '--gy'].forEach((k) => c.style.removeProperty(k));
  }
  function move(e) {
    if (e.pointerType !== 'mouse') return;
    const card = e.target && e.target.closest ? e.target.closest('.bigcard') : null;
    if (card !== cur) drop();
    if (!card || !card.isConnected) return;
    const r = card.getBoundingClientRect();
    if (!r.width || !r.height) return;
    cur = card;
    nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    card.classList.add('t26h');
    if (!frame) frame = requestAnimationFrame(paint);
  }
  // Nothing is set up until the mouse first reaches an open card.
  document.addEventListener('pointerover', (e) => {
    if (live || e.pointerType !== 'mouse') return;
    const card = e.target && e.target.closest ? e.target.closest('.bigcard') : null;
    if (!card || !setup()) return;
    live = true;
    document.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', drop);
    move(e);
  }, { passive: true });
})(window);

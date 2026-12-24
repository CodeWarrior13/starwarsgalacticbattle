// Jar Jar rework (test game only until it's approved): his own kit, attacks and ultimate scene, promoted with Kyber.
//  - Booma Toss: a glowing Gungan energy ball lobbed in an arc. - Tongue Lash: his tongue shoots out, sticks and yanks.
//  - Bombad General: he trips, the booma wagon tips over and every ball rolls through the enemy line.
//  - Clumsy (passive): sometimes he falls over just as he's about to be hit, and his squad gets moving.
(function (root) {
  'use strict';
  const D = root.GameData; if (!D || !(root.__tbBuild || root.__jjTest) || !D.UNIT_MAP.jar_jar || root.JarJar27) return;
  const U = D.UNIT_MAP.jar_jar; const BL = '#5fd8ff';
  const dmg = (mult, hits) => ({ type: 'damage', mult, hits: hits || 1 }); const st = (status, turns, chance) => ({ type: 'status', status, turns, chance: chance == null ? 1 : chance }); const tm = (amount) => ({ type: 'tm', amount });
  U.spd = 158;
  U.abilities = [
    { name: 'Booma Toss', cd: 0, target: 'enemy', effects: [dmg(1.35), st('stun', 1, 0.3)], desc: 'Lob a Gungan energy ball at one enemy with a 30% chance to Stun.' },
    { name: 'Tongue Lash', cd: 3, target: 'enemy', effects: [{ type: 'dispel' }, dmg(1.8), tm(-50)], desc: 'Snatch one enemy with his tongue: strip its buffs, deal heavy damage and knock back 50% of its Turn Meter.' },
    { name: 'Bombad Luck', cd: 4, target: 'allAllies', effects: [{ type: 'heal', pct: 0.15 }, st('defUp', 2), tm(25)], desc: 'Somehow it works out: all allies heal 15%, gain Defense Up and 25% Turn Meter.' },
  ];
  U.ultimate = { name: 'Bombad General', cd: 0, target: 'allEnemies', effects: [dmg(1.8), st('stun', 1, 0.6), st('offDown', 2), { ...tm(20), on: 'allies' }], desc: 'He trips over the booma wagon and every ball rolls through the enemy line: heavy damage to all, 60% Stun chance and Offense Down. All allies gain 20% Turn Meter.', quote: 'Meesa sorry!', ultimate: true };
  U.sig = { move: 'jarjar', prop: 'orb', impact: 'stamp', color: BL };
  U.bio = 'A clumsy Gungan exile from Naboo whose accidents somehow keep winning battles. Passive · Clumsy: 25% of the time he falls over just as an attack lands, takes no damage from it, and all allies gain 8% Turn Meter.';
  if (D.BIOS) D.BIOS.jar_jar = U.bio;
  // ---------- Clumsy ----------
  const BP = root.Battle && root.Battle.prototype;
  if (BP && !BP.__jj27) { BP.__jj27 = true; const base = BP.applyEffect;
    BP.applyEffect = function (s, t, eff, ev) { if (eff && eff.type === 'damage' && t && t.id === 'jar_jar' && s && s.side !== t.side && !t.statuses.stun && this.rng() < 0.25) {
      ev.push({ type: 'resist', uid: t.uid }); ev.push({ type: 'log', text: `Clumsy: ${t.def.name} trips and the attack goes right over his head!`, side: t.side });
      for (const a of this.units) if (a.alive && a.side === t.side) { const b = a.tm; a.tm = Math.min(200, a.tm + 8); ev.push({ type: 'tm', uid: a.uid, amount: 8, moved: a.tm - b }); } return undefined; }
      return base.call(this, s, t, eff, ev); }; }
  // ---------- The one card promoted with Kyber ----------
  const KY = [100, 150, 250, 400, 600, 1000]; const P = root.Player;
  const kyber = (id) => { if (id !== 'jar_jar' || !P) return 0; const u = P.unit(id); if (!u || u.stars >= D.MAX_STARS) return 0; const need = D.STAR_COSTS[u.stars - 1]; return u.shards >= need ? 0 : Math.max(1, Math.ceil(KY[u.stars - 1] * (need - u.shards) / need)); };
  const kyberUp = (id) => { const c = kyber(id); const u = c && P.unit(id); if (!u || !P.spend({ crystals: c })) return false; u.shards = 0; u.stars += 1; P.save(); return true; };
  root.JarJar27 = { kyber, kyberUp, KY };
  if (typeof document === 'undefined') return;

  // ---------- Attacks ----------
  const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
  const still = () => !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const snd = (n) => { try { if (root.Sound) root.Sound.play(n); } catch (e) { /* */ } };
  let gid = 0; const ball = (s) => { const i = `jjb${gid += 1}`; return `<svg viewBox="0 0 40 40" width="${s}" height="${s}" style="display:block;overflow:visible" aria-hidden="true"><defs><radialGradient id="${i}" cx=".36" cy=".32" r=".75"><stop offset="0" stop-color="#fff"/><stop offset=".28" stop-color="#bff4ff"/><stop offset=".62" stop-color="#39b8ff"/><stop offset="1" stop-color="#1246c0"/></radialGradient></defs><circle cx="20" cy="20" r="19" fill="#5fd8ff" opacity=".28"/><circle cx="20" cy="20" r="14.500" fill="url(#${i})"/><path d="M8 17q6 5 12 1t12 3M10 26q6-4 11 0t9-1" fill="none" stroke="#e8fbff" stroke-width="1.500" stroke-linecap="round" opacity=".9"/><ellipse cx="14.500" cy="12" rx="4" ry="2.400" fill="#fff" opacity=".85" transform="rotate(-30 14.500 12)"/></svg>`; };
  const WAGON = '<svg viewBox="0 0 160 110" width="100%" height="100%" style="overflow:visible" aria-hidden="true"><path d="M8 40H152L138 84H22Z" fill="#8a5a2a"/><path d="M8 40H152L149 50H11Z" fill="#c8924a"/><path d="M30 52L36 82M54 52L58 82M80 52V82M106 52L102 82M130 52L124 82" stroke="#5a3414" stroke-width="3"/><path d="M4 34H156V42H4Z" fill="#e0b060"/><path d="M80 40H152L138 84H80Z" fill="#000" opacity=".16"/><g fill="#5a3414" stroke="#e0b060" stroke-width="4"><circle cx="42" cy="90" r="16"/><circle cx="118" cy="90" r="16"/></g><path d="M42 76V104M28 90H56M118 76V104M104 90H132" stroke="#e0b060" stroke-width="3"/></svg>';
  const css = `.jj27{position:absolute;left:0;top:0;pointer-events:none;will-change:transform;z-index:4}.jj27-t{position:absolute;height:12px;margin-top:-6px;transform-origin:0 50%;border-radius:8px;background:linear-gradient(#ffb0c0,#e8607a 45%,#a8304a);pointer-events:none;z-index:4}.jj27-t::after{content:"";position:absolute;right:-9px;top:-6px;width:24px;height:24px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#ffb0c0,#e8607a 60%,#a8304a)}
.jj27-f{position:absolute;z-index:3;pointer-events:none;overflow:hidden;opacity:0;-webkit-mask-image:radial-gradient(ellipse at 50% 45%,#000 52%,transparent 74%);mask-image:radial-gradient(ellipse at 50% 45%,#000 52%,transparent 74%)}.jj27-f svg{width:100%;height:100%;display:block}
.jj27-q{position:absolute;z-index:5;left:50%;width:min(92vw,620px);text-align:center;font:800 clamp(17px,3vw,28px)/1.25 var(--font-display,sans-serif);color:#fff6e0;text-shadow:0 2px 10px #000;opacity:0}.jj27-q b{display:block;font-size:clamp(12px,1.700vw,15px);letter-spacing:.28em;color:${BL};margin-bottom:6px}
.jj27-s{position:absolute;pointer-events:none;border-radius:50%;border:4px solid #9fecff;background:radial-gradient(circle,#ffffffcc,#5fd8ff66 45%,transparent 70%);z-index:4}`;
  { const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); }
  const splash = (host, x, y, r, sp) => { const n = el(`<i class="jj27-s" style="width:${r * 2}px;height:${r * 2}px;left:${x - r}px;top:${y - r}px"></i>`); host.appendChild(n); n.animate([{ transform: 'scale(.15)', opacity: 1 }, { transform: 'scale(1)', opacity: 0 }], { duration: 420 / sp, easing: 'cubic-bezier(.1,.7,.3,1)' }).onfinish = () => n.remove(); };
  // One ball along a high arc, spinning. Straight transforms only.
  const lob = (host, a, b, size, ms, up) => { const n = el(`<div class="jj27">${ball(size)}</div>`); host.appendChild(n); const h = size / 2; const fr = []; for (let i = 0; i <= 12; i += 1) { const k = i / 12; fr.push({ transform: `translate(${a.x + (b.x - a.x) * k - h}px,${a.y + (b.y - a.y) * k - Math.sin(k * Math.PI) * up - h}px) rotate(${k * 460}deg) scale(${1 + Math.sin(k * Math.PI) * 0.35})` }); } return n.animate(fr, { duration: ms, easing: 'cubic-bezier(.35,.1,.7,.9)' }).finished.catch(() => {}).then(() => n.remove()); };
  const hook = () => { const B = root.BattleUI; if (!B || !B.animateUse) return void setTimeout(hook, 300); if (B.__jj27) return; B.__jj27 = true;
    const base = B.animateUse;
    B.animateUse = async function (ev) { const a = this.battle && this.battle.get(ev.uid); if (!a || a.id !== 'jar_jar' || ev.ultimate || ev.abilityIndex > 1 || still()) return base.call(this, ev);
      const t = this.battle.get(ev.targets[0]); const card = this.cards[a.uid]; if (!t || !card || !this.cards[t.uid]) return base.call(this, ev); const sp = this.speed || 1; const f = this.center(a.uid); const to = this.center(t.uid); const ab = a.abilities[ev.abilityIndex];
      if (ev.abilityIndex === 0) { // wind up, throw, splash
        snd('whoosh'); card.animate([{ transform: 'rotate(0) translateY(0)' }, { transform: 'rotate(-9deg) translateY(4px)', offset: 0.4 }, { transform: 'rotate(10deg) translateY(-6px)', offset: 0.65 }, { transform: 'none' }], { duration: 480 / sp });
        await this.wait(200); await lob(this.fx, { x: f.x, y: f.y - 20 }, to, 40, 460 / sp, 120); snd('zap'); splash(this.fx, to.x, to.y, 74, sp); this.sparks(to, BL, 9); return undefined; }
      this.banner(ab.name, a.side); const m = { x: f.x, y: f.y + 6 }; const L = Math.hypot(to.x - m.x, to.y - m.y); const g = Math.atan2(to.y - m.y, to.x - m.x) * 180 / Math.PI;
      const n = el(`<i class="jj27-t" style="left:${m.x}px;top:${m.y}px;width:${L}px"></i>`); n.style.transform = `rotate(${g}deg) scaleX(0)`; this.fx.appendChild(n); const tc = this.cards[t.uid]; const dx = (m.x - to.x) * 0.34; const dy = (m.y - to.y) * 0.34;
      card.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.1) rotate(-4deg)' }, { transform: 'scale(1)' }], { duration: 700 / sp }); snd('whoosh');
      const an = (node, fr, ms, o) => node.animate(fr, { duration: ms / sp, fill: 'forwards', easing: 'ease-out', ...o }).finished.catch(() => {});
      await an(n, [{ transform: `rotate(${g}deg) scaleX(0)` }, { transform: `rotate(${g}deg) scaleX(1)` }], 170, { easing: 'cubic-bezier(.1,.8,.3,1)' }); snd('hit'); this.sparks(to, '#ff9ab0', 8); await this.wait(130);
      tc.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${dx}px,${dy}px) rotate(7deg) scale(1.05)`, offset: 0.42 }, { transform: `translate(${dx * 0.9}px,${dy * 0.9}px) rotate(-5deg)`, offset: 0.55 }, { transform: 'translate(0,0)' }], { duration: 620 / sp, easing: 'cubic-bezier(.3,.8,.4,1)' });
      await an(n, [{ transform: `rotate(${g}deg) scaleX(1)` }, { transform: `rotate(${g}deg) scaleX(.66)`, offset: 0.55 }, { transform: `rotate(${g}deg) scaleX(0)` }], 420); n.remove(); this.shake(); this.boom(to, '#ff7a96', 0.8); await this.wait(140); return undefined; };
    // ---------- Bombad General ----------
    B.mv_jarjar = async function (S, actor, from, T, spec, hit) { const sp = S.speed; const lite = !!this.liteSig; const an = (n, fr, ms, o = {}) => n.animate(fr, { duration: ms / sp, fill: 'forwards', easing: 'ease-out', ...o }).finished.catch(() => {});
      const sz = Math.min(S.W, S.H) * (lite ? 0.42 : 0.56); const top = Math.max(8, S.H * 0.07); const up = actor.side === 'player';
      const face = el(`<div class="jj27-f" style="width:${sz}px;height:${sz}px;left:${S.W / 2 - sz / 2}px;top:${top}px">${root.Art.unitArt(actor.def)}</div>`); const q = el(`<div class="jj27-q" style="top:${Math.min(S.H - 90, top + sz + 4)}px"><b>BOMBAD GENERAL</b><span>“Weesa ready to do our-sa part!”</span></div>`); S.layer.append(face, q); snd('whoosh');
      await Promise.all([an(face, [{ opacity: 0, transform: 'scale(1.18) rotate(-3deg)' }, { opacity: 0.95, transform: 'none' }], 560), an(q, [{ opacity: 0, transform: 'translate(-50%,10px)' }, { opacity: 1, transform: 'translate(-50%,0)' }], 450)]); await this.wait(lite ? 350 : 800);
      // the wagon rolls in, he backs into it, and it goes over
      const ww = Math.min(230, S.W * 0.46); const wh = ww * 0.69; const wy = up ? S.H * 0.62 : S.H * 0.2; const side = 1; const w = el(`<div class="jj27" style="width:${ww}px;height:${wh}px;z-index:4">${WAGON}<div style="position:absolute;left:8%;right:8%;bottom:62%;display:flex;flex-wrap:wrap-reverse;justify-content:center;gap:0">${Array.from({ length: 7 }, () => ball(ww * 0.17)).join('')}</div></div>`); S.layer.appendChild(w); const cx = S.W / 2 - ww / 2;
      snd('click'); await an(w, [{ transform: `translate(${-ww - 20}px,${wy}px)` }, { transform: `translate(${cx}px,${wy}px)` }], 620, { easing: 'cubic-bezier(.2,.7,.3,1)' }); q.querySelector('span').textContent = '“Uh oh… meesa sorry!”';
      an(face, [{ transform: 'none', opacity: 0.95 }, { transform: 'translateY(4%) rotate(-7deg)', opacity: 0.95, offset: 0.3 }, { transform: 'translateY(26%) rotate(24deg)', opacity: 0 }], 640, { easing: 'ease-in' }); snd('crack'); await this.wait(330);
      an(w, [{ transform: `translate(${cx}px,${wy}px) rotate(0)` }, { transform: `translate(${cx + 24 * side}px,${wy - 26}px) rotate(${up ? -62 : 62}deg)`, offset: 0.6 }, { transform: `translate(${cx + 34 * side}px,${wy - 10}px) rotate(${up ? -84 : 84}deg)`, opacity: 1 }], 480, { easing: 'cubic-bezier(.4,0,.6,1)' }); this.shake(); snd('hit'); await this.wait(300);
      // every ball bounces down the line
      const src = { x: S.W / 2, y: wy + wh * 0.3 }; const n = lite ? 8 : 18; const jobs = []; const seen = new Set(); const R = Math.min(64, S.W * 0.13);
      for (let i = 0; i < n; i += 1) { const t = T.length ? T[i % T.length] : { x: S.W / 2, y: S.H * 0.3 }; const end = { x: t.x + (Math.random() - 0.5) * 60, y: t.y + (Math.random() - 0.5) * 44 }; const mid = { x: src.x + (end.x - src.x) * 0.5 + (Math.random() - 0.5) * S.W * 0.35, y: src.y + (end.y - src.y) * 0.5 }; const s = R * (0.65 + Math.random() * 0.5);
        jobs.push(this.wait(i * 60).then(() => lob(S.layer, src, mid, s, 260 / sp, 70)).then(() => lob(S.layer, mid, end, s, 260 / sp, 46)).then(() => { splash(S.layer, end.x, end.y, 62, sp); if (T.length && !seen.has(t.uid)) { seen.add(t.uid); hit(t); this.shake(); } if (i % 3 === 0) snd('zap'); })); }
      await Promise.all(jobs);
      // and one enormous one, last
      const by = T.length ? T.reduce((a, t) => a + t.y, 0) / T.length : S.H * 0.3; const bs = Math.min(S.W, S.H) * 0.5; const g = el(`<div class="jj27" style="z-index:5">${ball(bs)}</div>`); S.layer.appendChild(g); q.querySelector('span').textContent = '“Dat one was-a bigger.”'; snd('ult');
      await an(g, [{ transform: `translate(${-bs}px,${by - bs / 2}px) rotate(0)` }, { transform: `translate(${S.W + 20}px,${by - bs / 2}px) rotate(560deg)` }], lite ? 700 : 950, { easing: 'cubic-bezier(.4,.1,.6,.9)' }); g.remove(); T.forEach((t) => { splash(S.layer, t.x, t.y, 110, sp); hit(t); }); this.shake(); if (this.env) this.env.flash(BL, 0.4); an(q, [{ opacity: 1 }, { opacity: 0 }], 300); an(w, [{ opacity: 1 }, { opacity: 0 }], 300); await this.wait(320); face.remove(); q.remove(); w.remove(); }; };
  hook();
})(typeof window !== 'undefined' ? window : globalThis);

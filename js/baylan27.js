// Update 2.7: Baylan Skoll. Card art, the card, his battle rules and his ultimate.
(function (root) {
  const Art = root.Art; const { P, E, C, R, L, shade } = Art.kit;
  let gid = 0; const pre = 'c7' + Math.floor(Math.random() * 1e4).toString(36);
  const LG = (stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => { const id = pre + (++gid); return [`url(#${id})`, `<defs><linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient></defs>`]; };
  const RG = (stops, cx = .5, cy = .5, r = .5) => { const id = pre + (++gid); return [`url(#${id})`, `<defs><radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient></defs>`]; };
  const hl = (d, o = .2) => P(d, '#fff', `opacity="${o}"`);
  const line = (d, c, w, extra = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  // Baylan Skoll on Peridea: grey-bearded dark Jedi in a long coat, his red-orange blade low and ready
  const baylanArt = () => {
    const [sky, sd] = LG([[0, '#2a1a2e'], [0.55, '#7a3a2a'], [1, '#d8803a']]); const [sk, skd] = RG([[0, '#e8c0a0'], [0.65, '#c89070'], [1, '#8a5a40']], .42, .35, .72);
    const [coat, cd] = LG([[0, '#4a4a52'], [0.6, '#2a2a30'], [1, '#141418']], 0, 0, 1, 1);
    let s = sd + skd + cd + R(0, 0, 100, 100, sky) + C(78, 30, 9, '#ffd8a8', 'opacity=".75"') + C(66, 22, 3.4, '#ffe8c8', 'opacity=".6"')
      // Peridea: giant stone statues and ruins on the horizon
      + P('M0 70 L12 62 L24 66 L40 58 L58 64 L76 56 L100 62 L100 100 L0 100Z', '#3a1e1a') + `<g fill="#2a1414">${R(8, 40, 8, 26)}${C(12, 38, 4.4)}${R(84, 36, 9, 30)}${C(88.5, 33, 5)}${P('M80 44 L84 36 L84 50Z')}</g>`;
    // long coat with high collar and shoulder mantle
    s += P('M4 100 C8 80 22 70 38 67 L62 67 C78 70 92 80 96 100Z', coat) + shade('M50 67 L62 67 C78 70 92 80 96 100 L56 100Z', .28)
      + P('M26 74 C34 68 44 66 50 66 C56 66 66 68 74 74 L70 80 C62 75 56 74 50 74 C44 74 38 75 30 80Z', '#5a5a62') + line('M38 70 L44 98 M62 70 L56 98', '#1a1a1e', 1)
      + P('M44 74 L50 96 L56 74 L53 74 L50 84 L47 74Z', '#1a1a1e') + R(40, 88, 20, 3, '#3a2a20') + R(48, 87.4, 4, 4.2, '#8a7a5a', 'rx=".6"');
    // neck and head: broad, grey hair swept back, close grey beard
    s += P('M44 54 L56 54 L57.6 68 L42.4 68Z', '#b88060') + shade('M50 54 H56 L57.6 68 H50Z', .25);
    const head = 'M38.6 38 C38.6 28.6 43.6 23.6 50 23.6 C56.4 23.6 61.4 28.6 61.4 38 L61 46 C60.4 52 57 56.6 52 58.4 L48 58.4 C43 56.6 39.6 52 39 46Z';
    s += P(head, sk) + shade('M50 23.6 C56.4 23.6 61.4 28.6 61.4 38 L61 46 C60.4 52 57 56.6 52 58.4 L50 58.4Z', .14)
      + P('M38 36 C37 26 43 20.6 50 20.6 C57 20.6 63 26 62 36 C60 30 56 27.4 50 27.4 C44 27.4 40 30 38 36Z', '#8a8a8e') + line('M42 26 Q50 22.6 58 26 M41 30 Q50 26.6 59 30', '#a8a8ae', .6)
      + P('M39.6 45 C40 52 44 58.6 50 59.6 C56 58.6 60 52 60.4 45 C58 49 55 51 50 51 C45 51 42 49 39.6 45Z', '#7a7a80') + line('M44 50.6 Q50 53 56 50.6', '#5a5a60', .7)
      + E(44.6, 39.4, 2, 1.1, '#fff') + E(55.4, 39.4, 2, 1.1, '#fff') + C(44.8, 39.4, .8, '#3a2a1a') + C(55.2, 39.4, .8, '#3a2a1a') + line('M41.6 36.6 Q44.6 35.2 47.6 36.6 M52.4 36.6 Q55.4 35.2 58.4 36.6', '#5a5a60', 1)
      + P('M48.8 41 L51.2 41 L51.8 46 Q50 46.8 48.2 46Z', '#b88060') + line('M47 48.8 Q50 49.6 53 48.8', '#6a3a2a', .7) + hl('M41.6 32 C43.6 29 46.6 28 50 28 L50 29.6 C47 29.8 44.6 31 43.2 33Z', .25);
    // red-orange blade held low across the body, long hilt
    s += `<g style="filter:drop-shadow(0 0 2px #ff5a1a) drop-shadow(0 0 6px #ff6a2a)">${L(70, 96, 92, 34, '#ff6a2a', 4.6, 'opacity=".8"')}${L(70, 96, 92, 34, '#fff0e0', 2)}</g>` + L(66.6, 105, 70.6, 94, '#7a7470', 4) + L(67.4, 102, 69.6, 96, '#2a2622', 4.4, 'opacity=".6"');
    return s;
  };
  const regB = () => { if (!root.Art || !root.Art.addArt) return false; root.Art.addArt('char', 'baylan_skoll', baylanArt); return true; };
  if (!regB()) document.addEventListener('DOMContentLoaded', regB);
  const GD = root.GameData; if (!GD || GD.UNIT_MAP.baylan_skoll) return;
  const dmg = (mult, hits) => ({ type: 'damage', mult, hits: hits || 1 }); const buff = (status, turns) => ({ type: 'status', status, turns, chance: 1 }); const debuff = (status, turns, chance) => ({ type: 'status', status, turns, chance: chance == null ? 1 : chance }); const tm = (amount) => ({ type: 'tm', amount });
  const def = { id: 'baylan_skoll', name: 'Baylan Skoll', kind: 'character', faction: 'dark', rarity: 'mythic', role: 'attacker', accent: '#ff6a2a', spd: 150, traits: ['jedi', 'leader'], home: 'peridea', exclusive: true,
    abilities: [
      { name: 'Peridean Cut', cd: 0, target: 'enemy', effects: [dmg(0.7, 2), debuff('defDown', 1, 0.5)], desc: 'Two heavy cuts on one enemy, with a 50% chance of Defense Down for 1 turn.' },
      { name: 'Force Repel', cd: 3, target: 'enemy', effects: [dmg(1.6), { type: 'dispel' }, tm(-40)], desc: 'Blast one enemy away: heavy damage, strip all its buffs and knock back 40% of its Turn Meter.' },
    ],
    ultimate: { name: 'Call of the Old Gods', cd: 0, target: 'allEnemies', effects: [dmg(1.6), tm(-30), { ...buff('offUp', 2), on: 'allies' }, { ...tm(20), on: 'allies' }, { type: 'heal', pct: 0.1, on: 'self' }],
      desc: 'The three stone giants of Peridea rise behind him and pour their power into his blade; one burning sweep hits every enemy and knocks back 30% of their Turn Meter. Every ally gains Offense Up for 2 turns and 20% Turn Meter, and Baylan heals 10%.', quote: 'I seek the beginning of all things.', ultimate: true },
    sig: { move: 'baylan', prop: 'saber', impact: 'slice', color: '#ff6a2a' },
    bio: 'A former Jedi who walked away from the Order, now searching Peridea for the power at the beginning of all things. Passive · Patient Blade: whenever an ally is knocked out, Baylan gains Offense Up for 2 turns and 25% Turn Meter.' };
  GD.UNITS.push(def); GD.UNIT_MAP[def.id] = def;
  // He fights with his blade: a saber dash, not a blaster bolt.
  if (GD.attackStyle && !GD.attackStyle.__bay) { const baseAS = GD.attackStyle; GD.attackStyle = (d) => (d && d.id === 'baylan_skoll' ? 'fighter' : baseAS(d)); GD.attackStyle.__bay = true; } if (GD.BIOS) GD.BIOS[def.id] = def.bio; 
  const BP = root.Battle && root.Battle.prototype;
  if (BP && !BP.__bay27) { BP.__bay27 = true;
    const baseEff = BP.applyEffect; BP.applyEffect = function (s, t, eff, ev) { if (!eff || !eff.pierce) return baseEff.call(this, s, t, eff, ev); const was = this.__pierce; this.__pierce = eff.pierce; try { return baseEff.call(this, s, t, eff, ev); } finally { this.__pierce = was; } };
    const baseArm = BP.effectiveArmor; BP.effectiveArmor = function (u) { const d = baseArm.call(this, u); return this.__pierce ? d * (1 - this.__pierce) : d; };
    const baseAct = BP.act; BP.act = function (unit, i, tgt) { const alive0 = this.units.filter((u) => u.alive).map((u) => u.uid); const evs = baseAct.call(this, unit, i, tgt);
      try { if (Array.isArray(evs)) { const fell = this.units.filter((u) => !u.alive && alive0.includes(u.uid));
        for (const f of fell) for (const b of this.units) if (b.alive && b.id === 'baylan_skoll' && b.side === f.side && b !== f) {
          b.tm = Math.min(200, b.tm + 25); evs.push({ type: 'tm', uid: b.uid, amount: 25 }); b.statuses.offUp = Math.max(b.statuses.offUp || 0, 2); evs.push({ type: 'status', uid: b.uid, status: 'offUp', turns: 2 });
          evs.push({ type: 'log', text: `Patient Blade: ${b.def.name} gains Offense Up and 25% Turn Meter.`, side: b.side }); } } } catch (e) { /* */ }
      return evs; }; }
  // ---------- his own ultimate: the three stone giants of Peridea rise, pour their light into his blade, one burning sweep ----------
  const statue = (eye, kind) => `<svg viewBox="0 0 60 140" aria-hidden="true"><defs><linearGradient id="bst${kind}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a3a34"/><stop offset=".55" stop-color="#2a201c"/><stop offset="1" stop-color="#140e0c"/></linearGradient></defs>`
    + `<path d="M8 140 L12 70 C12 50 18 40 22 36 ${kind === 1 ? 'L18 14 L26 30 L30 24 L34 30 L42 14 L38 36' : kind === 2 ? 'C24 20 36 20 38 36' : 'C22 16 38 16 38 36'} C42 40 48 50 48 70 L52 140Z" fill="url(#bst${kind})" stroke="#6a5048" stroke-width=".8"/>`
    + `<path d="M22 46 C26 54 34 54 38 46 L36 64 L24 64Z" fill="#1a1210"/>${kind === 0 ? '<path d="M24 52 L30 70 L36 52Z" fill="#3a2e28"/>' : ''}<path d="M14 80 L46 80 M16 100 L44 100" stroke="#3a2c26" stroke-width="1"/>`
    + `<g style="filter:drop-shadow(0 0 3px ${eye}) drop-shadow(0 0 8px ${eye})"><ellipse cx="26" cy="42" rx="2.6" ry="1.4" fill="${eye}"/><ellipse cx="34" cy="42" rx="2.6" ry="1.4" fill="${eye}"/></g></svg>`;
  const addMove = () => { const B = root.BattleUI; if (!B) return setTimeout(addMove, 300); if (B.mv_baylan) return;
    B.mv_baylan = async function (S, actor, from, T, spec, hit) {
      const EYES = ['#bfe8ff', '#ff4a3a', '#7aff9a'];
      const ws = [0.2, 0.5, 0.8].map((fx, k) => { const d = document.createElement('div'); const h = S.H * (k === 1 ? 0.78 : 0.62);
        d.style.cssText = `position:absolute;left:${S.W * fx}px;bottom:0;width:${h * 0.43}px;height:${h}px;transform:translate(-50%,100%);opacity:0;pointer-events:none;z-index:1`;
        d.innerHTML = statue(EYES[k], k); S.layer.appendChild(d);
        d.animate([{ transform: 'translate(-50%,100%)', opacity: 0 }, { transform: 'translate(-50%,8%)', opacity: 0.92 }], { duration: 900 / S.speed, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards', delay: k * 140 / S.speed }); return { d, fx, h, eye: EYES[k] }; });
      if (root.Sound) root.Sound.play('whoosh'); if (this.shake) this.shake();
      await this.wait(1100);
      // their eyes pour light into his raised blade
      const t0 = performance.now(); const dur = 900 / S.speed;
      await new Promise((res) => { const step = (now) => { const k = Math.min(1, (now - t0) / dur);
        ws.forEach((w) => { const top = S.H - w.h * 0.92; const eye = { x: S.W * w.fx, y: top + w.h * 0.3 }; S.trail(eye, { x: from.x + (Math.random() - 0.5) * 10, y: from.y - 30 + (Math.random() - 0.5) * 10 }, w.eye, 0.5 + k * 0.6); });
        if (k < 1) requestAnimationFrame(step); else res(); }; requestAnimationFrame(step); });
      if (this.env && this.env.flash) this.env.flash('#ffb46b', 0.5);
      if (root.Sound) root.Sound.play('saber');
      // one burning sweep across the whole enemy line, hitting each card as it passes
      const order = T.slice().sort((a, b) => (actor.side === 'player' ? a.x - b.x : b.x - a.x));
      const arc = document.createElement('div'); const R = Math.max(120, S.W * 0.22);
      arc.style.cssText = `position:absolute;left:0;top:0;width:${R}px;height:${R}px;pointer-events:none;z-index:3;filter:drop-shadow(0 0 8px ${spec.color}) drop-shadow(0 0 22px #ff3a1a)`;
      arc.innerHTML = `<svg viewBox="0 0 100 100" width="100%" height="100%"><path d="M10 60 Q50 -10 90 60 Q50 20 10 60Z" fill="${spec.color}"/><path d="M18 56 Q50 4 82 56 Q50 26 18 56Z" fill="#fff2e0"/></svg>`; S.layer.appendChild(arc);
      const pts = [{ x: actor.side === 'player' ? -R : S.W + R, y: (order[0] || from).y }, ...order, { x: actor.side === 'player' ? S.W + R : -R, y: (order[order.length - 1] || from).y }];
      for (let n = 1; n < pts.length; n++) { const a = pts[n - 1], b = pts[n]; const steps = 10; for (let k = 1; k <= steps; k++) { const x = a.x + (b.x - a.x) * k / steps, y = a.y + (b.y - a.y) * k / steps; arc.style.transform = `translate(${x - R / 2}px, ${y - R / 2}px) rotate(${actor.side === 'player' ? 90 : -90}deg)`; S.trail({ x: x - (b.x - a.x) / steps, y: y - (b.y - a.y) / steps }, { x, y }, spec.color, 1.4); await this.wait(16); }
        if (n < pts.length - 1) { hit(b); if (this.sigSpark) this.sigSpark(b, spec.color); } }
      arc.remove();
      ws.forEach((w, k) => w.d.animate([{ opacity: 0.92, transform: 'translate(-50%,8%)' }, { opacity: 0, transform: 'translate(-50%,100%)' }], { duration: 700 / S.speed, delay: k * 80 / S.speed, fill: 'forwards' }));
      await this.wait(500);
    }; };
  addMove();

})(window);

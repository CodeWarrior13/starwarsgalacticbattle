// The ranks update: harder ranked opponents, and the six rank-up bosses (docs/bosses28/README.md). Off until root.__bosses28 or ON.
// How a boss works: the ranked win that would carry you into a new league stops one point short and makes you ready. Your next
// ranked battle is the boss. Beat it and you rank up; lose and you drop 15 rating, so win your way back to the line and try again.
// Once a boss is beaten, that league's line stays open for the rest of the season. Nothing stands between ranks inside a league.
// Rules live here (no drawing). The entrances, attacks and sounds are in js/boss28-fx.js, fetched when a boss is next.
(function (root) {
  'use strict';
  const ON = false;
  const D = root.GameData; const on = () => ON || !!root.__bosses28;
  const dmg = (mult, hits) => ({ type: 'damage', mult, hits: hits || 1 }); const st = (status, turns, chance, x) => ({ type: 'status', status, turns, chance: chance == null ? 1 : chance, ...x }); const tm = (amount, x) => ({ type: 'tm', amount, ...x }); const heal = (pct, x) => ({ type: 'heal', pct, ...x });
  const A = (name, cd, target, effects, desc) => ({ name, cd, target, effects, desc });
  const U = (name, target, effects, desc, quote) => ({ name, cd: 0, target, effects, desc, quote, ultimate: true });

  // ---------- who they are ----------
  // to: the league they guard. face: whose card art they wear. rule: the one thing to know. how: what to do about it.
  const LIST = [
    { id: 'rb_jango', face: 'jango_fett', name: 'Jango Fett', to: 'silver', sub: 'The Silver Hunter', planet: 'geonosis', c: '#cfe0f2', c2: '#4a90e0', role: 'attacker', spd: 150, b: { hp: 5.1, atk: 0.92, def: 1.1 },
      rule: 'Locks his missile onto your strongest card. It lands on his next turn.', how: 'Hit him hard enough to break the lock before he fires.', win: 'Silver was never his to keep.', lose: 'He got his price. Come back with a better squad.',
      abilities: [A('Twin WESTARs', 0, 'enemy', [dmg(0.66, 2)], 'Two quick shots at one card.'), A('Whipcord', 3, 'enemy', [dmg(1.05), tm(-45)], 'Snares one card: damage, and it loses 45% Turn Meter.'), A('Flamethrower', 4, 'allEnemies', [dmg(0.62), st('burn', 2, 0.45)], 'Fire over your whole squad, with a chance to Burn.')],
      ultimate: U('Clean Sweep', 'allEnemies', [dmg(1.25), st('defDown', 2, 0.6)], 'He takes off and empties everything he has onto your squad.', 'I\'m just a simple man, trying to make my way in the universe.') },
    { id: 'rb_savage', face: 'savage_opress', name: 'Savage Opress', to: 'gold', sub: 'The Golden Brute', planet: 'dagobah', mood: '#ff7a1a', c: '#ffd23f', c2: '#ff6a1a', role: 'tank', spd: 138, b: { hp: 4.6, atk: 1.25, def: 1.05 },
      rule: 'Every hit he takes fills his Rage. At 8 he rampages through your whole squad.', how: 'Use a few heavy hits. Lots of small ones only make him angrier.', win: 'Even the brute kneels before gold.', lose: 'Rage won this one. Next time, make every hit count.',
      abilities: [A('Pike Slam', 0, 'enemy', [dmg(1.2)], 'One crushing swing.'), A('Bull Charge', 3, 'enemy', [dmg(1.55), st('stun', 1, 0.45)], 'Charges one card, with a chance to Stun it.'), A('Nightbrother\'s Hide', 5, 'self', [heal(0.06), st('defUp', 2)], 'Shrugs it off: heals 6% and gains Defense Up.')],
      ultimate: U('Berserker', 'allEnemies', [dmg(1.35), st('offDown', 2, 0.5)], 'He tears the ground open under your whole squad.', 'My brother\'s enemies are my enemies.') },
    { id: 'rb_grievous', face: 'grievous', name: 'General Grievous', to: 'kyber', sub: 'The Collector of Kyber', planet: 'coruscant_siege', c: '#7fdcff', c2: '#46e070', role: 'attacker', spd: 172, b: { hp: 5.4, atk: 0.98, def: 1.15 },
      rule: 'He strikes once for every lightsaber he holds, and takes a new one from every card he defeats.', how: 'He drops a saber at 75%, 50% and 25% health. Keep your cards standing.', win: 'His collection is yours now.', lose: 'Your lightsaber makes a fine addition to his collection.',
      abilities: [A('Four-Blade Flurry', 0, 'enemy', [dmg(0.36, 4)], 'One strike for every saber he holds.'), A('Whirling Guard', 4, 'self', [st('defUp', 2), tm(30)], 'Spins his blades: Defense Up and 30% Turn Meter.'), A('Cyclone', 3, 'allEnemies', [dmg(0.2, 4)], 'Every saber cuts through your whole squad.')],
      ultimate: U('The Collection', 'allEnemies', [dmg(0.36, 4)], 'Every blade he ever took, all at once.', 'Your lightsabers will make a fine addition to my collection!') },
    { id: 'rb_revan', face: 'darth_revan', name: 'Darth Revan', to: 'legend', sub: 'The Legend', planet: 'mortis', c: '#c86aff', c2: '#ff3a4a', role: 'attacker', spd: 172, b: { hp: 5.1, atk: 1.02, def: 1.15 },
      rule: 'He walks both sides. In the Light he shrugs off half of every hit and heals. In the Dark he hits much harder, but so do you.', how: 'Heal and build up while he is in the Light. Strike in the Dark.', win: 'Two sides, and you beat them both.', lose: 'Legends take more than one try.',
      abilities: [A('Crossed Blades', 0, 'enemy', [dmg(0.62, 2)], 'Both blades on one card.'), A('Mind of the Force', 4, 'enemy', [dmg(1.1), { type: 'dispel' }, st('offDown', 2)], 'Breaks one card\'s focus: strips its buffs and gives it Offense Down.'), A('Force Storm', 3, 'allEnemies', [dmg(0.66)], 'Lightning over your whole squad.')],
      ultimate: U('Redeemed and Fallen', 'allEnemies', [dmg(1.35), { type: 'dispel' }], 'Light and dark collide on your whole squad and strip every buff.', 'The dark side is not something to be feared, but something to be used.') },
    { id: 'rb_yoda', face: 'yoda', name: 'Yoda', to: 'master', sub: 'The Grand Master', planet: 'coruscant', c: '#8aff9a', c2: '#46c46a', role: 'support', spd: 188, b: { hp: 5.4, atk: 1.26, def: 1.05 },
      rule: 'His guard turns away most of every hit. Three attacks break it open.', how: 'Break the guard with quick attacks, then land your biggest while he is open.', win: 'Passed the test, you have.', lose: 'Failed, you have. The greatest teacher, failure is.',
      abilities: [A('Ataru', 0, 'enemy', [dmg(0.42, 3)], 'Three spinning cuts, too fast to follow.'), A('Patience, You Lack', 4, 'enemy', [dmg(0.9), tm(-60), st('offDown', 2)], 'Pushes one card back 60% on the Turn Meter with Offense Down.'), A('Force Wave', 3, 'allEnemies', [dmg(0.62), tm(-15)], 'A wave through your whole squad: damage and 15% less Turn Meter.')],
      ultimate: U('Size Matters Not', 'allEnemies', [dmg(1.4), st('stun', 1, 0.3)], 'He lifts a starfighter out of the ground and sets it down on your squad.', 'Size matters not. Look at me. Judge me by my size, do you?') },
    { id: 'rb_vader', face: 'vader', name: 'Darth Vader', to: 'chosen', sub: 'The Chosen One', planet: 'mustafar', c: '#ff3a3a', c2: '#ffcf4a', role: 'attacker', spd: 165, b: { hp: 4.1, atk: 1.12, def: 1.25 },
      rule: 'He holds one of your cards in the Force. It can\'t move until you break his grip.', how: 'Hit him to break the grip. And when the mask breaks, it isn\'t over.', win: 'The prophecy was about you.', lose: 'The Force is with him. Not for long.',
      abilities: [A('Heavy Blade', 0, 'enemy', [dmg(1.25), st('defDown', 1, 0.4)], 'One heavy cut, with a chance of Defense Down.'), A('Thrown Saber', 3, 'allEnemies', [dmg(0.66)], 'His blade flies through your whole squad and returns.'), A('Unstoppable', 5, 'self', [{ type: 'cleanse' }, st('offUp', 2)], 'Shakes off every debuff and gains Offense Up.')],
      ultimate: U('There Is No Escape', 'allEnemies', [dmg(1.4), st('defDown', 2, 0.6)], 'He lifts your whole squad and crushes it.', 'There is no escape. Don\'t make me destroy you.') },
  ];
  // Vader's second life: the mask breaks and Anakin fights on.
  const ANI = { id: 'rb_anakin', face: 'anakin', name: 'Anakin Skywalker', sub: 'The Chosen One', c: '#5ab4ff', c2: '#ffcf4a',
    abilities: [A('Djem So', 0, 'enemy', [dmg(0.72, 2)], 'Two furious cuts at one card.'), A('Never Slowing', 3, 'enemy', [dmg(1.5)], 'One leap, one strike.'), A('Hero With No Fear', 4, 'allEnemies', [dmg(0.7)], 'He goes straight through your whole squad.')],
    ultimate: U('The Chosen One', 'allEnemies', [dmg(1.4)], 'Everything he was, and everything he became, in one charge.', 'This is where the fun begins.') };
  const RB = Object.fromEntries(LIST.map((x) => [x.id, x])); RB.rb_anakin = ANI; const BYLG = Object.fromEntries(LIST.map((x) => [x.to, x]));
  const defOf = (x, base) => ({ id: x.id, name: x.name, kind: 'character', faction: x.id === 'rb_yoda' || x.id === 'rb_anakin' ? 'light' : 'dark', rarity: 'legendary', role: x.role || base.role, accent: x.c, spd: x.spd || base.spd, boss: x.b || base.b, healCap: 0.12, rb: x.id, exclusive: true, abilities: x.abilities, ultimate: x.ultimate });
  const add = (def) => { if (D.UNIT_MAP[def.id]) return; D.UNIT_MAP[def.id] = def; if (D.BIOS) D.BIOS[def.id] = (RB[def.id] || {}).rule || ''; };
  LIST.forEach((x) => add(defOf(x))); add(defOf(ANI, RB.rb_vader));
  if (D.WEAPON) { D.WEAPON.rb_jango = '#8fd3ff'; }
  if (D.attackStyle && !D.attackStyle.__rb) { const base = D.attackStyle; D.attackStyle = (d) => (d && d.rb ? (d.rb === 'rb_jango' ? 'ranged' : 'fighter') : base(d)); D.attackStyle.__rb = true; }
  if (root.Art && root.Art.addArt) for (const x of [...LIST, ANI]) root.Art.addArt('char', x.id, () => { const s = String(root.Art.unitArt(D.UNIT_MAP[x.face]) || ''); const a = s.indexOf('>', s.indexOf('<svg')); const z = s.lastIndexOf('</svg>'); return a > 0 && z > a ? s.slice(a + 1, z) : ''; });

  // ---------- how strong ----------
  // Level and stars a squad has at each rank, and how well it plays (0 = as before, 1 = the best pick every time).
  const TAB = [[6, 1, 0], [9, 2, 0], [13, 2, 0.05], [16, 2, 0.15], [20, 3, 0.2], [24, 3, 0.3], [28, 4, 0.4], [32, 4, 0.5], [36, 5, 0.6], [39, 5, 0.7], [42, 6, 0.75], [44, 6, 0.8], [46, 6, 0.85], [47, 7, 0.9], [48, 7, 0.95], [49, 7, 1], [50, 7, 1], [50, 7, 1], [50, 7, 1]];
  const MINS = [1000, 1100, 1200, 1300, 1400, 1500, 1600, 1750, 1900, 2050, 2200, 2350, 2500, 2650, 2800, 3000, 3150, 3300, 3500]; const LINE = { silver: 1300, gold: 1600, kyber: 2050, legend: 2500, master: 3000, chosen: 3500 };
  const LGS = ['bronze', 'silver', 'gold', 'kyber', 'legend', 'master', 'chosen']; const LN = { bronze: 'Bronze', silver: 'Silver', gold: 'Gold', kyber: 'Kyber', legend: 'Legend', master: 'Grand Master', chosen: 'Chosen One' };
  const rk = (r) => { let i = 0; MINS.forEach((m, k) => { if (r >= m) i = k; }); return i; }; const lgi = (i) => Math.min(6, Math.floor(i / 3));
  const MIX = [{ common: 55, rare: 35, epic: 9, legendary: 1 }, { common: 20, rare: 45, epic: 28, legendary: 7 }, { rare: 28, epic: 46, legendary: 24, mythic: 2 }, { rare: 8, epic: 45, legendary: 39, mythic: 8 }, { epic: 30, legendary: 54, mythic: 16 }, { epic: 18, legendary: 58, mythic: 24 }, { epic: 10, legendary: 60, mythic: 30 }];
  const HEAL = (u) => u.role === 'healer' || u.abilities.some((a) => (a.target === 'ally' || a.target === 'allAllies') && a.effects.some((e) => e.type === 'heal'));
  // A squad for this rating: from Gold up it has a tank and a healer, and from Kyber up it is the best of several tries, bonuses included.
  function squadFor(kind, rating, r) {
    const i = rk(rating); const L = lgi(i); const [lv, s0, iq] = TAB[i]; const cap = D.MAX_LEVEL || 50; const pool = D.UNITS.filter((u) => u.kind === kind && !u.exclusive && !u.boss && !u.raid && u.rarity !== 'secret'); const M = MIX[L];
    const draw = (ok, picks) => { let roll = r() * Object.values(M).reduce((a, b) => a + b, 0); let rar = 'epic'; for (const [k, w] of Object.entries(M)) { roll -= w; if (roll <= 0) { rar = k; break; } } const free = pool.filter((u) => !picks.includes(u.id) && (!ok || ok(u))); const l = free.filter((u) => u.rarity === rar); const f = l.length ? l : free; return f.length ? f[Math.floor(r() * f.length)].id : null; };
    const one = () => { const p = []; const put = (ok) => { const id = draw(ok, p) || draw(null, p); if (id) p.push(id); }; if (L >= 2) { put((u) => u.role === 'tank'); put(HEAL); } const t = L >= 3 && p.length ? D.traitsOf(p[Math.floor(r() * p.length)]) : null; while (p.length < Math.min(5, pool.length)) put(t && t.length ? (u) => u.role !== 'healer' && D.traitsOf(u.id).some((x) => t.includes(x)) : L >= 2 ? (u) => u.role !== 'healer' : null); return p; };
    const worth = (p) => { const b = D.squadBonuses(p); return p.reduce((a, id, k) => { const s = D.unitStats(D.UNIT_MAP[id], 40, 5); const m = b.perUnit[k] || {}; return a + Math.sqrt(s.hp * (1 + (m.hp || 0)) * s.atk * (1 + (m.atk || 0)) * s.spd); }, 0); };
    let best = one(); if (L >= 3 && kind === 'character') { let w = worth(best); for (let n = L - 2; n > 0; n--) { const q = one(); const v = worth(q); if (v > w) { w = v; best = q; } } }
    const el = L === 6 ? 3 : L === 5 ? 1 + (i - 15) * 0.5 : 0; // some Elite cards at the very top
    return best.map((id, k) => ({ id, level: Math.max(1, Math.min(cap, lv + Math.round((r() - 0.5) * (L < 2 ? 4 : 3)) + (r() < 0.12 ? 2 : 0))), stars: Math.min(7, s0 + (i < 13 && r() < 0.35 ? 1 : 0)), ...(k < el ? { elite: true } : {}) }));
  }
  const iqOf = (rating) => TAB[rk(rating)][2];

  // ---------- they play better ----------
  // Finish a card that is nearly down, then go for healers, then whoever is easiest to hurt.
  const smart = (b, u, i, tgt) => { const ab = u.abilities[i]; if (!ab || ab.target !== 'enemy') return tgt; const v = b.validTargets(u, i); if (v.length < 2) return tgt; const mult = ab.effects.reduce((a, e) => a + (e.type === 'damage' ? e.mult * (e.hits || 1) : 0), 0);
    let best = null; let bs = -1; for (const t of v) { const hit = b.effectiveAtk(u) * 1.7 * mult * (150 / (150 + b.effectiveArmor(t))); const s = (hit >= t.hp ? 3 + t.atk / 1e6 : 0) + Math.min(1, hit / t.hp) + (HEAL(t.def) ? 0.35 : 0) + (t.ult >= 85 ? 0.25 : 0) + t.atk / (t.hp + 1) * 0.4; if (s > bs) { bs = s; best = t; } } return best ? best.uid : tgt; };

  // ---------- the bosses' rules ----------
  const BP = root.Battle && root.Battle.prototype;
  const NEW = { rb_jango: () => ({ lock: null, need: 0, turn: 0 }), rb_savage: () => ({ rage: 0 }), rb_grievous: () => ({ sabers: 4, step: 0 }), rb_revan: () => ({ side: 'light', left: 2 }), rb_yoda: () => ({ guard: 3, open: 0 }), rb_vader: () => ({ grip: null, need: 0, turn: 0, life: 1 }) };
  function arm(b) { const u = b.units.find((x) => x.def.rb && x.side === 'enemy'); if (!u) return null; b.rb = { id: u.def.rb, uid: u.uid, ...NEW[u.def.rb]() }; u.abilities = u.abilities.map((a) => ({ ...a, effects: a.effects.map((e) => ({ ...e })) })); return b.rb; }
  if (BP && !BP.__rb28) {
    BP.__rb28 = true; const say = (ev, b, k, x) => ev.push({ type: 'rb', uid: b.rb.uid, k, s: { ...b.rb }, ...x }); const log = (ev, text) => ev.push({ type: 'log', text, side: 'enemy' });
    const boss = (b) => b.get(b.rb.uid);
    const sabers = (u, n) => { u.abilities.forEach((a) => a.effects.forEach((e) => { if (e.type === 'damage') e.hits = Math.max(1, n); })); };
    const choose = BP.chooseAction; BP.chooseAction = function (u) { const c = choose.call(this, u); try { const iq = this.iq28 || 0; if (iq && u.side === 'enemy' && c.targetUid && this.rng() < iq) c.targetUid = smart(this, u, c.abilityIndex, c.targetUid); } catch (e) { /* the plain pick stands */ } return c; };
    const roll = BP.rollDamage; BP.rollDamage = function (s, t, mult) { const o = roll.call(this, s, t, mult); const q = this.rb; if (!q) return o; let k = 1; const mine = s.uid === q.uid; const on2 = t.uid === q.uid;
      if (mine && q.id === 'rb_savage') k *= 1 + 0.05 * q.rage; if (q.id === 'rb_revan') { if (mine) k *= q.side === 'dark' ? 1.45 : 0.85; if (on2) k *= q.side === 'dark' ? 1.4 : 0.5; } if (on2 && q.id === 'rb_yoda') k *= q.open > 0 ? 1.45 : 0.4;
      if (k !== 1) o.amount = Math.max(1, Math.round(o.amount * k)); return o; };
    const hurt = BP.applyDamage; BP.applyDamage = function (t, amount, crit, ev, src) { const q = this.rb; if (!q || t.uid !== q.uid) { const was = t.alive; const o = hurt.call(this, t, amount, crit, ev, src); if (q && was && !t.alive && t.side === 'player') { if (q.id === 'rb_grievous' && q.sabers < 4 && boss(this).alive) { q.sabers += 1; sabers(boss(this), q.sabers); say(ev, this, 'take', { t: t.uid }); log(ev, `Grievous takes a lightsaber from ${t.def.name}.`); } if (q.lock === t.uid) q.lock = null; if (q.grip === t.uid) q.grip = null; } return o; }
      const last = q.id === 'rb_vader' && q.life === 1 && amount >= t.hp; if (last) { t.hp = Math.max(2, t.hp); amount = t.hp - 1; }
      const o = hurt.call(this, t, amount, crit, ev, src); if (!t.alive) return o;
      if (q.id === 'rb_savage' && src !== 'burn' && q.rage < 8) { q.rage += 1; say(ev, this, 'rage'); }
      if (q.id === 'rb_grievous') { const step = t.hp <= t.maxHp * 0.25 ? 3 : t.hp <= t.maxHp * 0.5 ? 2 : t.hp <= t.maxHp * 0.75 ? 1 : 0; while (q.step < step) { q.step += 1; if (q.sabers > 1) { q.sabers -= 1; sabers(t, q.sabers); say(ev, this, 'drop'); log(ev, 'Grievous drops a lightsaber!'); } } }
      if ((q.lock || q.grip) && q.need > 0) { q.need -= amount; if (q.need <= 0) { q.need = 0; if (q.lock) { const x = q.lock; q.lock = null; say(ev, this, 'unlock', { t: x }); log(ev, 'The missile lock is broken!'); } else { const x = this.get(q.grip); q.grip = null; if (x) { delete x.statuses.stun; } say(ev, this, 'ungrip', { t: x && x.uid }); log(ev, `${x ? x.def.name : 'Your card'} is free!`); } } else say(ev, this, 'need'); }
      if (last && t.hp <= 1) { q.life = 2; if (q.grip) { const x = this.get(q.grip); if (x) delete x.statuses.stun; q.grip = null; } const nd = D.UNIT_MAP.rb_anakin; t.def = nd; t.abilities = D.abilitiesFor(nd); t.cooldowns = t.abilities.map(() => 0); t.maxHp = Math.round(t.maxHp * 0.62); t.hp = t.maxHp; t.spd += 14; t.ult = 45; t.tm = 20; t.enraged = false; t.statuses = {}; say(ev, this, 'mask', { hp: t.hp }); log(ev, 'The mask breaks. Anakin Skywalker fights on!'); }
      return o; };
    const act = BP.act; BP.act = function (u, i, tgt) { const q = this.rb; const ev = act.call(this, u, i, tgt); if (!q) return ev; const x = boss(this); if (!x || !x.alive) return ev;
      if (q.id === 'rb_yoda' && u.side === 'player' && ev[0] && ev[0].offensive && (ev[0].targets || []).includes(x.uid) && !q.open) { q.guard -= 1; if (q.guard <= 0) { q.open = 2; say(ev, this, 'open'); log(ev, 'His guard is open. Hit him with everything!'); } else say(ev, this, 'guard'); }
      if (u.uid !== q.uid) return ev;
      if (q.id === 'rb_jango') { q.turn += 1; if (!q.lock && q.turn % 2 === 1) { const t = this.living('player').sort((a, b) => b.atk - a.atk)[0]; if (t) { q.lock = t.uid; q.need = q.full = Math.round(x.maxHp * 0.075); say(ev, this, 'lock', { t: t.uid }); log(ev, `Jango locks his missile onto ${t.def.name}.`); } } }
      if (q.id === 'rb_vader' && q.life === 1) { q.turn += 1; if (!q.grip && q.turn % 2 === 1) { const l = this.living('player'); if (l.length > 1) { const t = l.sort((a, b) => b.atk - a.atk)[Math.floor(this.rng() * Math.min(3, l.length))]; q.grip = t.uid; q.need = q.full = Math.round(x.maxHp * 0.085); t.statuses.stun = 99; say(ev, this, 'grip', { t: t.uid }); log(ev, `Vader holds ${t.def.name} in the Force.`); } } }
      return ev; };
    const begin = BP.beginTurn; BP.beginTurn = function (u) { const q = this.rb; const held = q && q.grip === u.uid && q.need > 0; if (held) u.statuses.stun = 99; const out = begin.call(this, u); if (!q || u.uid !== q.uid || out.skipped || !u.alive) return out; const ev = out.events; const foes = () => this.living('player');
      if (q.id === 'rb_jango' && q.lock) { const t = this.get(q.lock); q.lock = null; q.need = 0; if (t && t.alive) { say(ev, this, 'missile', { t: t.uid }); const d = this.rollDamage(u, t, 2.1); this.applyDamage(t, d.amount, d.crit, ev); } }
      if (q.id === 'rb_savage' && q.rage >= 8) { say(ev, this, 'rampage'); for (const t of foes()) { const d = this.rollDamage(u, t, 0.85); this.applyDamage(t, d.amount, d.crit, ev); } q.rage = 0; say(ev, this, 'calm'); }
      if (q.id === 'rb_revan') { q.left -= 1; if (q.left <= 0) { q.side = q.side === 'light' ? 'dark' : 'light'; q.left = 2; say(ev, this, 'side'); log(ev, q.side === 'dark' ? 'Revan turns to the Dark: he hits harder, and so do you!' : 'Revan turns to the Light: he takes half damage and heals.'); } if (q.side === 'light') { const h = Math.min(u.maxHp - u.hp, Math.round(u.maxHp * 0.035)); if (h > 0) { u.hp += h; ev.push({ type: 'heal', uid: u.uid, amount: h, hp: u.hp, source: 'regen' }); } } }
      if (q.id === 'rb_yoda' && q.open) { q.open -= 1; if (!q.open) { q.guard = 3; say(ev, this, 'shut'); log(ev, 'Yoda raises his guard again.'); } }
      if (q.id === 'rb_vader' && q.grip) { const t = this.get(q.grip); if (t && t.alive) { say(ev, this, 'squeeze', { t: t.uid }); this.applyDamage(t, Math.max(1, Math.round(t.maxHp * 0.09)), false, ev); } }
      return out; };
  }

  // ---------- the fight for a squad ----------
  // Always a real test: the boss is as strong as its league, or as strong as your squad if yours is ahead.
  const AT = { silver: 3, gold: 6, kyber: 9, legend: 12, master: 15, chosen: 18 };
  const entry = (x, squad) => { const i = AT[x.to]; const av = (k, d) => squad.reduce((a, e) => a + (e[k] || d), 0) / Math.max(1, squad.length); return { id: x.id, level: Math.min(D.MAX_LEVEL || 50, Math.max(TAB[i][0], Math.round(av('level', 1)))), stars: Math.min(7, Math.max(TAB[i][1], Math.round(av('stars', 1)))) }; };
  // His health answers to how hard your squad hits and his attack to how much it can take, never below what his league expects.
  // Raising your squad still helps: past the league's level he keeps only most of the pace (0.9).
  const might = (l) => { let w = 0; let g = 0; for (const u of l) { w += u.atk * u.spd; g += u.maxHp * (150 + u.def_) ; } return [w / 100, g / 150 / 5]; };
  const setup = (x, b) => { const u = b.units.find((q) => q.def.rb); const [w, g] = might(b.units.filter((q) => q.side === 'player').map((q) => ({ atk: q.atk, spd: q.spd, maxHp: q.maxHp, def_: b.effectiveArmor(q) }))); const [w0, g0] = REF[x.to]; const T = TUNE[x.id]; const f = (v, r) => r * (v > r ? Math.pow(v / r, 0.9) : 1);
    if (u) { u.maxHp = u.hp = Math.round(f(w, w0) * T[0]); u.atk = Math.round(f(g, g0) * T[1]); } b.iq28 = 0.35 + 0.1 * LIST.indexOf(x); arm(b); };
  // What a squad at each league's line is worth (squadFor, averaged), and each boss's health and attack against it (tests/bosses.test.js).
  const REF = { silver: [1730, 4875], gold: [3134, 9236], kyber: [4748, 21523], legend: [6609, 31301], master: [8175, 36458], chosen: [8688, 37974] };
  const TUNE = { rb_jango: [6.31, 0.097], rb_savage: [4.4, 0.086], rb_grievous: [8, 0.144], rb_revan: [6.72, 0.13], rb_yoda: [8, 0.143], rb_vader: [7.32, 0.146] };

  root.Boss28 = { REF, TUNE, might, LIST, RB, BYLG, ANI, TAB, LINE, LN, LGS, rk, lgi, squadFor, iqOf, entry, setup, arm, on };
  if (typeof document === 'undefined') return;

  // ---------- in the game ----------
  function boot() {
    const HN = root.HN; if (!HN || !HN.S || !HN.social || HN.rb28) return; const UI = root.UI; const esc = UI.esc; const S = () => HN.S(); let fxP = null;
    const season = () => { try { return HN.social.seasonNo ? HN.social.seasonNo() : (HN.seasonInfo() || {}).no || (S().soc || {}).season || 0; } catch (e) { return 0; } };
    const st8 = () => { const h = S(); const n = season(); if (!h.rb28 || h.rb28.s !== n) h.rb28 = { s: n, won: {}, ready: '', tries: {} }; return h.rb28; };
    const next = (r) => { const i = lgi(rk(r)); return LGS[i + 1] || ''; };
    const ready = () => { if (!on()) return null; const q = st8(); if (!q.ready) return null; if (S().rating !== LINE[q.ready] - 1 || q.won[q.ready]) { q.ready = ''; return null; } return BYLG[q.ready]; };
    HN.foe28 = (kind, rating, r) => (on() ? squadFor(kind, rating, r) : null);
    HN.iq28 = (b, rating) => { if (on()) b.iq28 = iqOf(rating); };
    const fx = () => fxP || (fxP = new Promise((ok) => { if (root.Boss28Fx) return ok(); const s = document.createElement('script'); s.src = root.__ver ? root.__ver('js/boss28-fx.js') : 'js/boss28-fx.js'; s.onload = ok; s.onerror = () => { fxP = null; ok(); }; document.head.append(s); }));
    const uri = new Map(); const img = (id) => { if (!uri.has(id)) { const m = String(root.Art.unitArt(D.UNIT_MAP[id]) || '').match(/<svg[\s\S]*<\/svg>/); let s = ''; if (m) { const t = document.createElement('template'); t.innerHTML = m[0]; const v = t.content.querySelector('svg'); v.removeAttribute('class'); v.setAttribute('width', 640); v.setAttribute('height', 640); s = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(v))}`; } uri.set(id, s); } return uri.get(id); };
    // The rating change, held at the line or let across it.
    HN.gate28 = (delta, opp, won) => { if (!on() || (HN.unplaced && HN.unplaced())) return null; const h = S(); const q = st8();
      if (opp && opp.rb) { const x = BYLG[opp.rb]; q.ready = ''; if (won) { q.won[opp.rb] = 1; return { delta: LINE[opp.rb] - h.rating, beat: x.id, html: note(x, 'win') }; } q.tries[opp.rb] = (q.tries[opp.rb] || 0) + 1; return { delta: -15, lost: x.id, html: note(x, 'lose') }; }
      const to = next(h.rating); if (!won || !to || q.won[to] || h.rating + delta < LINE[to]) return null; q.ready = to; fx(); return { delta: LINE[to] - 1 - h.rating, ready: to, html: note(BYLG[to], 'ready'), btn: `Face ${BYLG[to].name}` }; };
    const note = (x, k) => `<div class="rb28-n ${k}" style="--c:${x.c}"><img src="${img(x.id)}" alt="" decoding="async"><div>${k === 'ready' ? `<b>You're ready for ${LN[x.to]}</b><p>${esc(x.name)} stands in the way. Your next ranked battle is the rank-up battle.</p>` : k === 'win' ? `<b>${esc(x.id === 'rb_vader' ? 'Vader is beaten' : `${x.name} is beaten`)}</b><p>${esc(x.win)}</p>` : `<b>${esc(x.name)} holds the line</b><p>${esc(x.lose)} Win your way back to ${LINE[x.to].toLocaleString()} for another try.</p>`}</div></div>`;
    // The arena while a boss is next.
    const panel = (kind, ids) => { const x = ready(); if (!x) return ''; fx(); const t = st8().tries[x.to] | 0; return `<section class="rb28" style="--c:${x.c};--c2:${x.c2}"><div class="pic"><img src="${img(x.id)}" alt="" decoding="async"></div><div class="tx"><p class="k">Rank-up battle</p><h3>${esc(x.name)}</h3><p class="s">${esc(x.sub)}</p><p class="r">${esc(x.rule)}</p><p class="h">${esc(x.how)}</p><button type="button" class="hn-btn gold" data-rb28 ${kind === 'ship' || ids.length ? '' : 'disabled'}>${kind === 'ship' ? 'Go to Ground' : t ? 'Try again' : `Fight for ${LN[x.to]}`}</button><small>${kind === 'ship' ? 'Rank-up battles are fought on the ground.' : `Win and you reach ${LN[x.to]}. Lose and you drop 15 rating.`}</small></div></section>`; };
    const start = async (x, o = {}) => { if (HN.seasonBreak && HN.seasonBreak()) return UI.toast(HN.breakNote()); const squad = HN.squadEntries('character'); if (!squad.length) return UI.toast('Pick a squad first.'); await fx(); const opp = { id: `rb:${x.to}`, name: x.name, rb: x.to, rating: LINE[x.to], payout: 0, squad: [entry(x, squad)] }; HN.B.back = { view: 'arena', kind: 'character' };
      if (root.Boss28Fx && !o.quick) await root.Boss28Fx.enter(x, img); return HN.hnStart({ type: 'hn', hn: 'arena', kind: 'character', opp, rb: x.id, test: o.test }, squad, opp.squad.map((e) => ({ ...e })), { name: `Rank-up battle · ${x.name}`, kind: 'character', planet: x.planet, boss: x.id, intro: x.rule, setup: (b) => setup(x, b) }); };
    document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-rb28]'); if (!b || b.disabled) return; const x = ready(); if (!x) return HN.ui.go('arena', { kind: 'character' }); if (/kind.*ship/.test(JSON.stringify((UI.App.params || {}))) || b.textContent === 'Go to Ground') return HN.ui.go('arena', { kind: 'character' }); b.disabled = true; start(x).catch(() => { b.disabled = false; }); });
    HN.rb28 = { ready, panel, start, img, fx, st8, note };
    const s = document.createElement('style'); s.textContent = `.rb28{position:relative;display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);border-radius:20px;overflow:hidden;background:#070b14;box-shadow:inset 0 0 0 2px var(--c);contain:paint;text-align:left}.rb28 .pic{position:relative;min-height:380px}.rb28 .pic img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 18%;max-width:none}.rb28 .pic::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#070b1400 62%,#070b14)}.rb28 .tx{padding:26px 26px 26px 8px;display:grid;align-content:center;justify-items:start;gap:8px}.rb28 p{margin:0}.rb28 .k{font:700 16px var(--font-display);color:var(--c)}.rb28 h3{margin:0;font:900 clamp(28px,4vw,42px)/1.02 var(--font-display);color:#fff}.rb28 .s{font:600 17px var(--font-display);color:#c8d4ea}.rb28 .r{margin-top:8px;font-size:17px;line-height:1.45;color:#fff}.rb28 .h{font-size:16px;line-height:1.45;color:#c8d4ea}.rb28 .hn-btn{margin-top:10px;min-height:52px;padding:0 26px;font-size:17px}.rb28 small{font-size:14px;line-height:1.35;color:#aebcd4}
@media (max-width:640px){.rb28{grid-template-columns:1fr}.rb28 .pic{min-height:0;aspect-ratio:1/.860}.rb28 .pic::after{background:linear-gradient(#070b1400 60%,#070b14)}.rb28 .tx{padding:0 18px 22px;margin-top:-30px;position:relative}.rb28 .hn-btn{width:100%}}
.rb28-n{display:grid;grid-template-columns:96px minmax(0,1fr);gap:14px;align-items:center;margin:12px 0 0;text-align:left;border-radius:16px;overflow:hidden;background:#0a1220;box-shadow:inset 0 0 0 2px var(--c)}.rb28-n img{width:96px;height:112px;object-fit:cover;object-position:50% 18%;display:block;max-width:none}.rb28-n.lose img{filter:none}.rb28-n>div{padding:10px 14px 10px 0}.rb28-n b{display:block;font:800 18px/1.2 var(--font-display);color:var(--c)}.rb28-n p{margin:4px 0 0;font-size:15px;line-height:1.4;color:#dbe4f2}`; document.head.append(s);
  }
  const go = () => { let n = 0; const t = setInterval(() => { boot(); if ((root.HN && root.HN.rb28) || ++n > 60) clearInterval(t); }, 250); boot(); };
  if (root.HN && root.HN.social) go(); else root.addEventListener('hn-ready', go, { once: true });
})(typeof window !== 'undefined' ? window : globalThis);

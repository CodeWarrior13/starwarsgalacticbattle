// The ranks update: harder ranked opponents, and the six rank-up bosses (docs/bosses28/README.md). Off until root.__bosses28 or ON.
// How a boss works: the ranked win that would carry you into a new league stops one point short and makes you ready. Your next
// ranked battle is the boss. Beat it and you rank up; lose and you drop 15 rating, so win your way back to the line and try again.
// Once a boss is beaten, that league's line stays open for the rest of the season. Nothing stands between ranks inside a league.
// None of the bosses is a card in the game except Jango, whose own card sits this one out (barred28). Each has a crew of two, and
// each season the six change places: how hard one is comes from the league it guards, not from who it is.
// Rules live here (no drawing). The pictures are in js/boss28-art.js, the entrances, attacks and sounds in js/boss28-fx.js.
(function (root) {
  'use strict';
  const ON = false;
  const D = root.GameData; const on = () => ON || !!root.__bosses28;
  const dmg = (mult, hits) => ({ type: 'damage', mult, hits: hits || 1 }); const st = (status, turns, chance, x) => ({ type: 'status', status, turns, chance: chance == null ? 1 : chance, ...x }); const tm = (amount, x) => ({ type: 'tm', amount, ...x }); const heal = (pct, x) => ({ type: 'heal', pct, ...x });
  const A = (name, cd, target, effects, desc) => ({ name, cd, target, effects, desc });
  const U = (name, target, effects, desc, quote) => ({ name, cd: 0, target, effects, desc, quote, ultimate: true });

  // ---------- who they are ----------
  // to: the league they guard in the first season. rule: the one thing to know. how: what to do about it. crew: who stands on each
  // side of them, with their share of the boss's health and attack.
  const LIST = [
    { id: 'rb_jango', name: 'Jango Fett', to: 'silver', sub: 'The Bounty Hunter', planet: 'rb_kamino', c: '#cfe0f2', c2: '#4a90e0', role: 'attacker', spd: 150, b: { hp: 5.1, atk: 0.92, def: 1.1 }, same: ['jango_fett', 'jango_arena'], crew: [['rb_zam', 0.2, 0.62], ['rb_asn', 0.17, 0.42]],
      rule: 'Locks his missile onto your strongest card. It lands on his next turn.', how: 'Hit him hard enough to break the lock. While his droid is flying, the lock takes more to break.', win: 'The hunter goes home without his bounty.', lose: 'He got his price. Come back with a better squad.',
      abilities: [A('Twin WESTARs', 0, 'enemy', [dmg(0.66, 2)], 'Two quick shots at one card.'), A('Whipcord', 3, 'enemy', [dmg(1.05), tm(-45)], 'Snares one card: damage, and it loses 45% Turn Meter.'), A('Flamethrower', 4, 'allEnemies', [dmg(0.62), st('burn', 2, 0.45)], 'Fire over your whole squad, with a chance to Burn.')],
      ultimate: U('Clean Sweep', 'allEnemies', [dmg(1.25), st('defDown', 2, 0.6)], 'He takes off and empties everything he has onto your squad.', 'I\'m just a simple man, trying to make my way in the universe.') },
    { id: 'rb_ninth', name: 'Ninth Sister', to: 'gold', sub: 'Hunter of Jedi', planet: 'rb_kashyyyk', c: '#ff5a3c', c2: '#ffb02a', role: 'tank', spd: 138, b: { hp: 4.6, atk: 1.25, def: 1.05 }, crew: [['rb_hammer', 0.24, 0.6], ['rb_probe', 0.15, 0.4]],
      rule: 'Every hit she takes fills her Rage. At 8 she rampages through your whole squad.', how: 'Use a few heavy hits. Beating one of her crew adds 2 Rage, so choose your moment.', win: 'The hunter has been hunted.', lose: 'Rage won this one. Next time, make every hit count.',
      abilities: [A('Crushing Blow', 0, 'enemy', [dmg(1.2)], 'One heavy swing.'), A('Shoulder Charge', 3, 'enemy', [dmg(1.55), st('stun', 1, 0.45)], 'Charges one card, with a chance to Stun it.'), A('Hide of Stone', 5, 'self', [heal(0.06), st('defUp', 2)], 'Shrugs it off: heals 6% and gains Defense Up.')],
      ultimate: U('Break the Ground', 'allEnemies', [dmg(1.35), st('offDown', 2, 0.5)], 'She leaps, and the ground opens under your whole squad.', 'You feel that? That\'s fear.') },
    { id: 'rb_malak', name: 'Darth Malak', to: 'kyber', sub: 'Master of the Star Forge', planet: 'rb_forge', c: '#ff8a3c', c2: '#ff3a3a', role: 'attacker', spd: 172, b: { hp: 5.1, atk: 1.02, def: 1.15 }, crew: [['rb_forge', 0.24, 0.55], ['rb_captive', 0.22, 0]],
      rule: 'While the Star Forge burns he takes half damage and feeds on a captive Jedi. When it cools he hits much harder, but so do you.', how: 'Break the captive out. The Jedi heals your squad, and the Forge never lights again.', win: 'The Star Forge goes dark.', lose: 'Legends take more than one try.',
      abilities: [A('Savage Strikes', 0, 'enemy', [dmg(0.62, 2)], 'Two brutal cuts at one card.'), A('Break Their Will', 4, 'enemy', [dmg(1.1), { type: 'dispel' }, st('offDown', 2)], 'Breaks one card\'s focus: strips its buffs and gives it Offense Down.'), A('Force Storm', 3, 'allEnemies', [dmg(0.66)], 'Lightning over your whole squad.')],
      ultimate: U('Fury of the Star Forge', 'allEnemies', [dmg(1.35), { type: 'dispel' }], 'He pulls the fire of a sun down on your whole squad and strips every buff.', 'The Star Forge is mine. All of its power is mine.') },
    { id: 'rb_krell', name: 'Pong Krell', to: 'legend', sub: 'The Fallen General', planet: 'rb_umbara', c: '#a99aff', c2: '#46e070', role: 'attacker', spd: 172, b: { hp: 5.4, atk: 0.98, def: 1.15 }, crew: [['rb_501', 0.2, 0.5], ['rb_212', 0.2, 0.5]],
      rule: 'Four arms, four blades, and he strikes once with each. He loses a blade at 75%, 50% and 25% health.', how: 'His troopers think he is a hero. Leave them standing, and at half health they find out who he is.', win: 'His own soldiers saw the truth.', lose: 'He never cared who fell. Try again.',
      abilities: [A('Four-Blade Flurry', 0, 'enemy', [dmg(0.36, 4)], 'One strike for every blade he holds.'), A('Whirling Guard', 4, 'self', [st('defUp', 2), tm(30)], 'Spins his blades: Defense Up and 30% Turn Meter.'), A('Cyclone', 3, 'allEnemies', [dmg(0.2, 4)], 'Every blade cuts through your whole squad.')],
      ultimate: U('Ring of Blades', 'allEnemies', [dmg(0.36, 4)], 'Spinning blades circle your whole squad and close in.', 'You are all clones. Copies. Nothing more.') },
    { id: 'rb_yaddle', name: 'Yaddle', to: 'master', sub: 'The Quiet Master', planet: 'rb_garden', c: '#8aff9a', c2: '#ffd27a', role: 'support', spd: 188, b: { hp: 5.4, atk: 1.26, def: 1.05 }, light: true, crew: [['rb_huyang', 0.2, 0.42], ['rb_remote', 0.13, 0.5]],
      rule: 'Her guard turns away most of every hit. Four attacks break it open, or three once her remote is down.', how: 'Quick attacks to open the guard, then your biggest. Huyang keeps rebuilding it, so watch him.', win: 'You passed her test. Few ever have.', lose: 'She bows, and waits for you to try again.',
      abilities: [A('Whirlwind Form', 0, 'enemy', [dmg(0.42, 3)], 'Three spinning cuts, too fast to follow.'), A('Be Still', 4, 'enemy', [dmg(0.9), tm(-60), st('offDown', 2)], 'Pushes one card back 60% on the Turn Meter with Offense Down.'), A('Force Wave', 3, 'allEnemies', [dmg(0.62), tm(-15)], 'A wave through your whole squad: damage and 15% less Turn Meter.')],
      ultimate: U('Morichro', 'allEnemies', [dmg(1.2), st('stun', 1, 0.4)], 'An old and forbidden art. She slows every heart in your squad, and some cards fall asleep.', 'Rest now.') },
    { id: 'rb_plagueis', name: 'Darth Plagueis', to: 'chosen', sub: 'The Wise', planet: 'rb_lab', c: '#6af0dc', c2: '#ff3a4a', role: 'attacker', spd: 165, b: { hp: 4.1, atk: 1.12, def: 1.25 }, crew: [['rb_sun', 0.24, 0.6], ['rb_4d', 0.16, 0.3]],
      rule: 'He holds one of your cards in the Force until you break his grip, and he will not let his own stay dead.', how: 'Hit him to break the grip. Every time he brings one of his crew back, it costs him health.', win: 'He could save others from death, but not himself.', lose: 'Death is only a door to him. Try again.',
      abilities: [A('Cold Precision', 0, 'enemy', [dmg(1.25), st('defDown', 1, 0.4)], 'One exact cut, with a chance of Defense Down.'), A('Drain Life', 3, 'allEnemies', [dmg(0.62), heal(0.03, { on: 'self' })], 'Draws the life out of your whole squad and heals 3%.'), A('Unnatural Life', 5, 'self', [{ type: 'cleanse' }, st('offUp', 2)], 'Shakes off every debuff and gains Offense Up.')],
      ultimate: U('Power Over Death', 'allEnemies', [dmg(1.4), st('defDown', 2, 0.6)], 'He lifts your whole squad and closes his hand.', 'Did you ever hear the tragedy of Darth Plagueis the Wise?') },
  ];
  // Where they fight. Places of their own (js/boss28-art.js draws them): no hazards and no terrain bonuses, for either side.
  const PLACE = { rb_kamino: ['Kamino', 'storm'], rb_kashyyyk: ['Kashyyyk', 'forest'], rb_umbara: ['Umbara', 'swamp'], rb_forge: ['The Star Forge', 'lava'], rb_garden: ['The Temple Garden', 'clouds'], rb_lab: ['Plagueis\' Laboratory', 'city'] };
  if (D.PLANET_MAP) for (const [id, [name, env]] of Object.entries(PLACE)) if (!D.PLANET_MAP[id]) Object.defineProperty(D.PLANET_MAP, id, { value: { id, name, region: '', env, rb: true, terrain: { name: '', rules: [], desc: '' } }, enumerable: false });
  const nul = U('Stand Together', 'self', [st('defUp', 1)], '', '');
  const CREW = [
    { id: 'rb_zam', name: 'Zam Wesell', role: 'attacker', spd: 158, c: '#d79ad0', abilities: [A('Long Shot', 0, 'enemy', [dmg(1)], 'One careful shot.'), A('Toxic Dart', 3, 'enemy', [dmg(0.6), st('burn', 2)], 'A saberdart that keeps on hurting.')] },
    { id: 'rb_asn', name: 'ASN-121', role: 'support', spd: 170, c: '#ff7a5a', abilities: [A('Zap', 0, 'enemy', [dmg(0.8)], 'A quick shock.'), A('Kouhuns', 4, 'allEnemies', [dmg(0.35), st('burn', 1, 0.35)], 'Lets its poisonous crawlers loose on your squad.')] },
    { id: 'rb_hammer', name: 'Purge Trooper', role: 'attacker', spd: 140, c: '#b06aff', abilities: [A('Electrohammer', 0, 'enemy', [dmg(1.1)], 'A swing with a lot of electricity behind it.'), A('Ground Shock', 4, 'allEnemies', [dmg(0.4), st('stun', 1, 0.15)], 'Hits the floor and shocks your whole squad.')] },
    { id: 'rb_probe', name: 'Viper Probe Droid', role: 'support', spd: 160, c: '#ff5a3c', abilities: [A('Blaster', 0, 'enemy', [dmg(0.8)], 'A single shot.'), A('Scan', 3, 'enemy', [dmg(0.4), st('defDown', 2)], 'A small hit that marks one card. The marked card takes more damage for 2 turns. It does not heal.')] },
    { id: 'rb_501', name: '501st Trooper', role: 'attacker', spd: 152, c: '#5a94ff', abilities: [A('Blaster Rifle', 0, 'enemy', [dmg(0.5, 2)], 'Two shots at one card.'), A('Suppressing Fire', 4, 'allEnemies', [dmg(0.36), tm(-10)], 'Keeps your whole squad down: 10% less Turn Meter.')] },
    { id: 'rb_212', name: '212th Trooper', role: 'tank', spd: 146, c: '#ffa24a', abilities: [A('Blaster Rifle', 0, 'enemy', [dmg(0.5, 2)], 'Two shots at one card.'), A('Hold the Line', 4, 'self', [st('taunt', 1), st('defUp', 2)], 'Steps in front of the General.')] },
    { id: 'rb_forge', name: 'Star Forge Trooper', role: 'tank', spd: 144, c: '#ffb46a', abilities: [A('Heavy Rifle', 0, 'enemy', [dmg(1)], 'One heavy shot.'), A('Endless Ranks', 4, 'self', [heal(0.15), st('taunt', 1)], 'The Forge can always make another. Heals and draws your fire.')] },
    { id: 'rb_captive', name: 'Captive Jedi', role: 'support', spd: 120, c: '#7ad4ff', abilities: [A('Drained', 0, 'ally', [heal(0.03)], 'The tank feeds Malak: he heals 3%.')] },
    { id: 'rb_huyang', name: 'Huyang', role: 'support', spd: 150, c: '#ffd27a', light: true, abilities: [A('Old Lesson', 0, 'enemy', [dmg(0.8)], 'He has taught this one a thousand times.'), A('Back to Basics', 3, 'allAllies', [heal(0.03), tm(12)], 'Rebuilds one point of Yaddle\'s guard.')] },
    { id: 'rb_remote', name: 'Training Remote', role: 'attacker', spd: 176, c: '#ff8a6a', light: true, abilities: [A('Stinger', 0, 'enemy', [dmg(0.3, 3)], 'Three quick stings.'), A('Blast Shield Down', 4, 'allEnemies', [dmg(0.3), st('offDown', 1, 0.4)], 'Fires in every direction, with a chance of Offense Down.')] },
    { id: 'rb_sun', name: 'Sun Guard', role: 'tank', spd: 148, c: '#ffc85a', abilities: [A('Force Pike', 0, 'enemy', [dmg(1.05)], 'A fast thrust.'), A('Sworn Shield', 4, 'self', [st('taunt', 1), st('defUp', 2)], 'Stands in front of his master.')] },
    { id: 'rb_4d', name: '11-4D', role: 'healer', spd: 150, c: '#6af0dc', abilities: [A('Scalpel', 0, 'enemy', [dmg(0.8)], 'Very precise.'), A('Treatment', 3, 'ally', [heal(0.1)], 'Heals one of his own 10%.')] },
  ];
  const RB = Object.fromEntries(LIST.map((x) => [x.id, x])); const CR = Object.fromEntries(CREW.map((x) => [x.id, x]));
  const defOf = (x) => ({ id: x.id, name: x.name, kind: 'character', faction: x.light ? 'light' : 'dark', rarity: 'legendary', role: x.role, accent: x.c, spd: x.spd, ...(x.b ? { boss: x.b, healCap: 0.12, rb: x.id } : { crew28: true }), exclusive: true, abilities: x.abilities, ultimate: x.ultimate || nul });
  const add = (def) => { if (D.UNIT_MAP[def.id]) return; D.UNIT_MAP[def.id] = def; if (D.BIOS) D.BIOS[def.id] = (RB[def.id] || {}).rule || ''; };
  [...LIST, ...CREW].forEach((x) => add(defOf(x)));
  if (D.WEAPON) Object.assign(D.WEAPON, { rb_jango: '#8fd3ff', rb_zam: '#ffd23a', rb_asn: 'zap', rb_501: '#4aa8ff', rb_212: '#4aa8ff', rb_huyang: 'zap', rb_4d: 'zap' });
  if (D.attackStyle && !D.attackStyle.__rb) { const base = D.attackStyle; const near = ['rb_hammer', 'rb_sun']; D.attackStyle = (d) => (d && d.rb ? (d.rb === 'rb_jango' ? 'ranged' : 'fighter') : d && d.crew28 ? (near.includes(d.id) ? 'fighter' : 'ranged') : base(d)); D.attackStyle.__rb = true; }
  if (root.Art && root.Art.addArt && root.Boss28Art) for (const x of [...LIST, ...CREW]) root.Art.addArt('char', x.id, () => root.Boss28Art.draw(x.id));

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
  const NEW = { rb_jango: () => ({ lock: null, need: 0, turn: 0 }), rb_ninth: () => ({ rage: 0 }), rb_krell: () => ({ sabers: 4, step: 0, turned: 0 }), rb_malak: () => ({ side: 'light', left: 2, out: 0 }), rb_yaddle: () => ({ guard: 4, max: 4, open: 0 }), rb_plagueis: () => ({ grip: null, need: 0, turn: 0, life: {} }) };
  function arm(b) { const u = b.units.find((x) => x.def.rb && x.side === 'enemy'); if (!u) return null; b.rb = { id: u.def.rb, uid: u.uid, ...NEW[u.def.rb]() }; if (u.def.rb === 'rb_yaddle' && !b.units.some((x) => x.id === 'rb_remote')) b.rb.guard = b.rb.max = 3; b.units.forEach((x) => { if (x.def.rb || x.def.crew28) x.abilities = x.abilities.map((a) => ({ ...a, effects: a.effects.map((e) => ({ ...e })) })); }); return b.rb; }
  if (BP && !BP.__rb28) {
    BP.__rb28 = true; const say = (ev, b, k, x) => ev.push({ type: 'rb', uid: b.rb.uid, k, s: { ...b.rb }, ...x }); const log = (ev, text) => ev.push({ type: 'log', text, side: 'enemy' });
    const boss = (b) => b.get(b.rb.uid); const mate = (b, id) => b.units.find((u) => u.alive && u.id === id); const crew = (b) => b.units.filter((u) => u.alive && u.def.crew28);
    const sabers = (u, n) => { u.abilities.forEach((a) => a.effects.forEach((e) => { if (e.type === 'damage') e.hits = Math.max(1, n); })); };
    const loose = (b, q) => { const x = b.get(q.grip); q.grip = null; q.need = 0; if (x) delete x.statuses.stun; return x; };
    const choose = BP.chooseAction; BP.chooseAction = function (u) { if (this.rb && u.id === 'rb_captive') return { abilityIndex: 0, targetUid: this.rb.uid }; const c = choose.call(this, u); try { const iq = this.iq28 || 0; if (iq && u.side === 'enemy' && c.targetUid && this.rng() < iq) c.targetUid = smart(this, u, c.abilityIndex, c.targetUid); } catch (e) { /* the plain pick stands */ } return c; };
    // The crew fight with what they have: no ultimates, so the boss keeps the stage.
    const charge = BP.chargeUlt; BP.chargeUlt = function (u, n) { if (u.def.crew28) return; charge.call(this, u, n); };
    const roll = BP.rollDamage; BP.rollDamage = function (s, t, mult) { const o = roll.call(this, s, t, mult); const q = this.rb; if (!q) return o; let k = 1; const mine = s.uid === q.uid; const on2 = t.uid === q.uid;
      if (mine && q.id === 'rb_ninth') k *= 1 + 0.05 * q.rage; if (q.id === 'rb_malak') { if (mine) k *= q.side === 'dark' ? 1.45 : 0.85; if (on2) k *= q.side === 'dark' ? 1.4 : 0.5; } if (on2 && q.id === 'rb_yaddle') k *= q.open > 0 ? 1.45 : 0.4;
      if (k !== 1) o.amount = Math.max(1, Math.round(o.amount * k)); return o; };
    // One of the crew falls: what it changes for the boss.
    const fell = (b, q, t, ev) => { const x = boss(b); if (!x || !x.alive) return;
      if (q.id === 'rb_jango' && t.id === 'rb_asn' && q.lock && q.need > 0) { q.need = Math.round(q.need / 1.35); q.full = Math.round(q.full / 1.35); say(ev, b, 'need'); log(ev, 'The droid is down: his lock is weaker.'); }
      if (q.id === 'rb_ninth' && q.rage < 8) { q.rage = Math.min(8, q.rage + 2); say(ev, b, 'rage'); }
      if (q.id === 'rb_malak' && t.id === 'rb_captive') { q.side = 'dark'; q.left = 99; q.out = 1; say(ev, b, 'freed', { t: t.uid }); log(ev, 'The Jedi is free! The Star Forge goes cold.'); for (const u of b.living('player')) { const h = Math.min(u.maxHp - u.hp, Math.round(u.maxHp * 0.15)); if (h > 0) { u.hp += h; ev.push({ type: 'heal', uid: u.uid, amount: h, hp: u.hp, source: 'regen' }); } } }
      if (q.id === 'rb_yaddle' && t.id === 'rb_remote') { q.max = 3; q.guard = Math.min(q.guard, 3); say(ev, b, 'need'); } };
    const hurt = BP.applyDamage; BP.applyDamage = function (t, amount, crit, ev, src) { const q = this.rb; if (!q || t.uid !== q.uid) { const was = t.alive; const o = hurt.call(this, t, amount, crit, ev, src); if (q && was && !t.alive) { if (t.def.crew28) fell(this, q, t, ev); if (q.lock === t.uid) q.lock = null; if (q.grip === t.uid) q.grip = null; } return o; }
      const o = hurt.call(this, t, amount, crit, ev, src);
      if (!t.alive) { const l = crew(this); if (l.length) { l.forEach((u) => { u.alive = false; u.hp = 0; u.statuses = {}; }); say(ev, this, 'flee', { l: l.map((u) => u.uid) }); } return o; }
      if (q.id === 'rb_ninth' && src !== 'burn' && q.rage < 8) { q.rage += 1; say(ev, this, 'rage'); }
      if (q.id === 'rb_krell') { const step = t.hp <= t.maxHp * 0.25 ? 3 : t.hp <= t.maxHp * 0.5 ? 2 : t.hp <= t.maxHp * 0.75 ? 1 : 0; while (q.step < step) { q.step += 1; if (q.sabers > 1) { q.sabers -= 1; sabers(t, q.sabers); say(ev, this, 'drop'); log(ev, 'Krell loses a blade!'); } }
        const l = crew(this); if (step >= 2 && !q.turned && l.length) { q.turned = l.length; say(ev, this, 'betray', { l: l.map((u) => u.uid) }); log(ev, 'His own troopers have seen enough. They turn on him!'); l.forEach((u) => { u.alive = false; u.hp = 0; u.statuses = {}; u.gone = true; }); hurt.call(this, t, Math.min(t.hp - 1, Math.round(t.maxHp * 0.06 * l.length)), false, ev, 'hazard'); } }
      if ((q.lock || q.grip) && q.need > 0) { q.need -= amount; if (q.need <= 0) { q.need = 0; if (q.lock) { const x = q.lock; q.lock = null; say(ev, this, 'unlock', { t: x }); log(ev, 'The missile lock is broken!'); } else { const x = loose(this, q); say(ev, this, 'ungrip', { t: x && x.uid }); log(ev, `${x ? x.def.name : 'Your card'} is free!`); } } else say(ev, this, 'need'); }
      return o; };
    const act = BP.act; BP.act = function (u, i, tgt) { const q = this.rb; const ev = act.call(this, u, i, tgt); if (!q) return ev; const x = boss(this); if (!x || !x.alive) return ev;
      if (q.id === 'rb_yaddle') { if (u.side === 'player' && ev[0] && ev[0].offensive && (ev[0].targets || []).includes(x.uid) && !q.open) { q.guard -= 1; if (q.guard <= 0) { q.open = 2; say(ev, this, 'open'); log(ev, 'Her guard is open. Hit her with everything!'); } else say(ev, this, 'guard'); } if (u.id === 'rb_huyang' && i === 1 && !q.open && q.guard < q.max) { q.guard += 1; say(ev, this, 'mend', { from: u.uid }); log(ev, 'Huyang steadies her guard.'); } }
      if (u.uid !== q.uid) return ev;
      if (q.id === 'rb_jango') { q.turn += 1; if (!q.lock && q.turn % 2 === 1) { const t = this.living('player').sort((a, b) => b.atk - a.atk)[0]; if (t) { q.lock = t.uid; q.need = q.full = Math.round(x.maxHp * 0.07 * (mate(this, 'rb_asn') ? 1.35 : 1)); say(ev, this, 'lock', { t: t.uid }); log(ev, `Jango locks his missile onto ${t.def.name}.`); } } }
      if (q.id === 'rb_plagueis') { q.turn += 1; if (!q.grip && q.turn % 2 === 1) { const l = this.living('player'); if (l.length > 1) { const t = l.sort((a, b) => b.atk - a.atk)[Math.floor(this.rng() * Math.min(3, l.length))]; q.grip = t.uid; q.need = q.full = Math.round(x.maxHp * 0.085); t.statuses.stun = 99; say(ev, this, 'grip', { t: t.uid }); log(ev, `Plagueis holds ${t.def.name} in the Force.`); } } }
      return ev; };
    const begin = BP.beginTurn; BP.beginTurn = function (u) { const q = this.rb; const held = q && q.grip === u.uid && q.need > 0; if (held) u.statuses.stun = 99; const out = begin.call(this, u); if (!q || u.uid !== q.uid || out.skipped || !u.alive) return out; const ev = out.events; const foes = () => this.living('player');
      if (q.id === 'rb_jango' && q.lock) { const t = this.get(q.lock); q.lock = null; q.need = 0; if (t && t.alive) { say(ev, this, 'missile', { t: t.uid }); const d = this.rollDamage(u, t, 2.1); this.applyDamage(t, d.amount, d.crit, ev); } }
      if (q.id === 'rb_ninth' && q.rage >= 8) { say(ev, this, 'rampage'); for (const t of foes()) { const d = this.rollDamage(u, t, 0.85); this.applyDamage(t, d.amount, d.crit, ev); } q.rage = 0; say(ev, this, 'calm'); }
      if (q.id === 'rb_malak') { q.left -= 1; if (q.left <= 0 && !q.out) { q.side = q.side === 'light' ? 'dark' : 'light'; q.left = 2; say(ev, this, 'side'); log(ev, q.side === 'dark' ? 'The Star Forge cools: Malak hits harder, and so do you!' : 'The Star Forge burns: Malak takes half damage and feeds on his captive.'); } if (q.side === 'light') { const h = Math.min(u.maxHp - u.hp, Math.round(u.maxHp * 0.025)); if (h > 0) { u.hp += h; ev.push({ type: 'heal', uid: u.uid, amount: h, hp: u.hp, source: 'regen' }); } } }
      if (q.id === 'rb_yaddle' && q.open) { q.open -= 1; if (!q.open) { q.guard = q.max; say(ev, this, 'shut'); log(ev, 'Yaddle raises her guard again.'); } }
      if (q.id === 'rb_plagueis') { if (q.grip) { const t = this.get(q.grip); if (t && t.alive) { say(ev, this, 'squeeze', { t: t.uid }); this.applyDamage(t, Math.max(1, Math.round(t.maxHp * 0.09)), false, ev); } }
        const f = this.units.find((x) => x.def.crew28 && !x.alive && (q.life[x.id] || 0) < 2); if (f && u.hp > u.maxHp * 0.08) { q.life = { ...q.life, [f.id]: (q.life[f.id] || 0) + 1 }; f.alive = true; f.hp = Math.round(f.maxHp * 0.5); f.tm = 0; f.statuses = {}; say(ev, this, 'raise', { t: f.uid }); ev.push({ type: 'revive', uid: f.uid, hp: f.hp }); log(ev, `Plagueis brings ${f.def.name} back. It costs him.`); hurt.call(this, u, Math.round(u.maxHp * 0.05), false, ev, 'hazard'); } }
      return out; };
  }

  // ---------- the fight for a squad ----------
  // Always a real test: the boss is as strong as its league, or as strong as your squad if yours is ahead.
  const AT = { silver: 3, gold: 6, kyber: 9, legend: 12, master: 15, chosen: 18 }; const LGO = Object.keys(AT);
  const entry = (x, squad, id = x.id) => { const i = AT[x.to]; const av = (k, d) => squad.reduce((a, e) => a + (e[k] || d), 0) / Math.max(1, squad.length); return { id, level: Math.min(D.MAX_LEVEL || 50, Math.max(TAB[i][0], Math.round(av('level', 1)))), stars: Math.min(7, Math.max(TAB[i][1], Math.round(av('stars', 1)))) }; };
  const party = (x, squad) => [entry(x, squad, x.crew[0][0]), entry(x, squad), entry(x, squad, x.crew[1][0])];
  // His health answers to how hard your squad hits and his attack to how much it can take, never below what his league expects.
  // Raising your squad still helps: past the league's level he keeps only most of the pace (0.9).
  const might = (l) => { let w = 0; let g = 0; for (const u of l) { w += u.atk * u.spd; g += u.maxHp * (150 + u.def_) ; } return [w / 100, g / 150 / 5]; };
  const setup = (x, b) => { const u = b.units.find((q) => q.def.rb); const [w, g] = might(b.units.filter((q) => q.side === 'player').map((q) => ({ atk: q.atk, spd: q.spd, maxHp: q.maxHp, def_: b.effectiveArmor(q) }))); const [w0, g0] = REF[x.to]; const T = TUNE[x.id]; const k = T[2][LGO.indexOf(x.to)]; const f = (v, r) => r * (v > r ? Math.pow(v / r, 0.9) : 1);
    if (u) { const hp = f(w, w0) * T[0] * k; const atk = f(g, g0) * T[1] * k; u.maxHp = u.hp = Math.round(hp); u.atk = Math.round(atk); for (const [id, h, a] of x.crew) { const m = b.units.find((q) => q.id === id); if (m) { m.maxHp = m.hp = Math.max(1, Math.round(hp * h)); m.atk = Math.round(atk * a); } } } b.iq28 = 0.35 + 0.1 * LGO.indexOf(x.to); arm(b); };
  // What a squad at each league's line is worth (squadFor, averaged), and each boss's health and attack against it. The six numbers
  // are one per league, found by playing thousands of battles on auto (docs/bosses28/balance.js): 60% won at Silver down to 20%.
  const REF = { silver: [1730, 4875], gold: [3134, 9236], kyber: [4748, 21523], legend: [6609, 31301], master: [8175, 36458], chosen: [8688, 37974] };
  const TUNE = {
    rb_jango: [6, 0.09, [0.877, 0.994, 1.062, 1.176, 1.219, 1.313]], rb_ninth: [4.4, 0.08, [0.948, 1.05, 1.109, 1.204, 1.243, 1.344]], rb_krell: [6, 0.13, [0.905, 1.01, 1.075, 1.228, 1.252, 1.37]], rb_malak: [5.6, 0.11, [0.786, 0.877, 0.894, 0.986, 0.994, 1.062]], rb_yaddle: [4.9, 0.15, [0.597, 0.672, 0.688, 0.78, 0.837, 0.916]], rb_plagueis: [6, 0.12, [0.609, 0.659, 0.707, 0.798, 0.83, 0.894]],
  };
  // Who guards which league: they move one league along every season.
  const FIRST = 6; const who = (to, season) => { const i = LGO.indexOf(to); if (i < 0) return null; const n = LIST.length; const x = LIST[(((i - Math.max(0, (season | 0) - FIRST)) % n) + n) % n]; return x.to === to ? x : { ...x, to }; };

  root.Boss28 = { REF, TUNE, might, LIST, CREW, RB, CR, who, TAB, LINE, LN, LGS, LGO, rk, lgi, squadFor, iqOf, entry, party, setup, arm, on };
  if (typeof document === 'undefined') return;

  // ---------- in the game ----------
  function boot() {
    const HN = root.HN; if (!HN || !HN.S || !HN.social || HN.rb28) return; const UI = root.UI; const esc = UI.esc; const S = () => HN.S(); let fxP = null;
    const season = () => { try { return HN.social.seasonNo ? HN.social.seasonNo() : (HN.seasonInfo() || {}).no || (S().soc || {}).season || 0; } catch (e) { return 0; } };
    const st8 = () => { const h = S(); const n = season(); if (!h.rb28 || h.rb28.s !== n) h.rb28 = { s: n, won: {}, ready: '', tries: {} }; return h.rb28; };
    const next = (r) => { const i = lgi(rk(r)); return LGS[i + 1] || ''; };
    const ready = () => { if (!on()) return null; const q = st8(); if (!q.ready) return null; if (S().rating !== LINE[q.ready] - 1 || q.won[q.ready]) { q.ready = ''; return null; } return who(q.ready, season()); };
    HN.foe28 = (kind, rating, r) => (on() ? squadFor(kind, rating, r) : null);
    HN.iq28 = (b, rating) => { if (on()) b.iq28 = iqOf(rating); };
    // The sound player (js/cue27.js) comes first: without it the bosses would have no music or effects. If it can't load, the fight still runs.
    const addJs = (f) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = root.__ver ? root.__ver(f) : f; s.onload = ok; s.onerror = () => { s.remove(); no(new Error(f)); }; document.head.append(s); });
    const fx = () => fxP || (fxP = (async () => { if (root.Boss28Fx) return; if (!root.Cue27) await addJs('js/cue27.js').catch(() => {}); await addJs('js/boss28-fx.js').catch(() => { fxP = null; }); })());
    const uri = new Map(); const img = (id) => { if (!uri.has(id)) { const m = String(root.Art.unitArt(D.UNIT_MAP[id]) || '').match(/<svg[\s\S]*<\/svg>/); let s = ''; if (m) { const t = document.createElement('template'); t.innerHTML = m[0]; const v = t.content.querySelector('svg'); v.removeAttribute('class'); v.setAttribute('width', 640); v.setAttribute('height', 640); s = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(v))}`; } uri.set(id, s); } return uri.get(id); };
    // The rating change, held at the line or let across it.
    HN.gate28 = (delta, opp, won) => { if (!on() || HN.lens28 || (HN.unplaced && HN.unplaced())) return null; const h = S(); const q = st8();
      if (opp && opp.rb) { const x = who(opp.rb, season()); q.ready = ''; if (won) { q.won[opp.rb] = 1; return { delta: LINE[opp.rb] - h.rating, beat: x.id, html: note(x, 'win') }; } q.tries[opp.rb] = (q.tries[opp.rb] || 0) + 1; return { delta: -15, lost: x.id, html: note(x, 'lose') }; }
      const to = next(h.rating); if (!won || !to || q.won[to] || h.rating + delta < LINE[to]) return null; q.ready = to; fx(); return { delta: LINE[to] - 1 - h.rating, ready: to, html: note(who(to, season()), 'ready'), btn: `Face ${who(to, season()).name}` }; };
    const note = (x, k) => `<div class="rb28-n ${k}" style="--c:${x.c}"><img src="${img(x.id)}" alt="" decoding="async"><div>${k === 'ready' ? `<b>You're ready for ${LN[x.to]}</b><p>${esc(x.name)} stands in the way. Your next ranked battle is the rank-up battle.</p>` : k === 'win' ? `<b>${esc(`${x.name} is beaten`)}</b><p>${esc(x.win)}</p>` : `<b>${esc(x.name)} holds the line</b><p>${esc(x.lose)} Win your way back to ${LINE[x.to].toLocaleString()} for another try.</p>`}</div></div>`;
    // A card can't be sent against itself: the picker leaves these out while that boss is next.
    HN.barred28 = (kind) => { const x = kind === 'ship' ? null : ready(); return (x && x.same) || []; };
    // The arena while a boss is next.
    const panel = (kind, ids) => { const x = ready(); if (!x) return ''; fx(); const t = st8().tries[x.to] | 0; return `<section class="rb28" style="--c:${x.c};--c2:${x.c2}"><div class="pic"><img src="${img(x.id)}" alt="" decoding="async"></div><div class="tx"><p class="k">Rank-up battle</p><h3>${esc(x.name)}</h3><p class="s">${esc(x.sub)}</p><p class="r">${esc(x.rule)}</p><p class="h">${esc(x.how)}</p><button type="button" class="hn-btn gold" data-rb28 ${kind === 'ship' || ids.length ? '' : 'disabled'}>${kind === 'ship' ? 'Go to Ground' : t ? 'Try again' : `Fight for ${LN[x.to]}`}</button><small>${kind === 'ship' ? 'Rank-up battles are fought on the ground.' : `Win and you reach ${LN[x.to]}. Lose and you drop 15 rating.`}</small></div></section>`; };
    const start = async (x, o = {}) => { if (HN.seasonBreak && HN.seasonBreak()) return UI.toast(HN.breakNote()); const squad = HN.squadEntries('character').filter((e) => !(x.same || []).includes(e.id)); if (squad.length && squad.length < 5) { const ids = squad.map((e) => e.id); for (const u of HN.pool('character').sort((m, n) => HN.powerOf(n.id) - HN.powerOf(m.id))) { if (squad.length >= 5) break; if ((x.same || []).includes(u.id) || ids.includes(u.id) || root.GameData.clashWith(ids, u.id)) continue; const e = HN.entry(u.id); if (e) { ids.push(u.id); squad.push(e); } } } if (!squad.length) return UI.toast('Pick a squad first.'); await fx(); const opp = { id: `rb:${x.to}`, name: x.name, rb: x.to, rating: LINE[x.to], payout: 0, squad: party(x, squad) }; HN.B.back = { view: 'arena', kind: 'character' };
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

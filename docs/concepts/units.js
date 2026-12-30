// Concept cards for the Suggestions page. Loaded into the running game, never shipped from here.
(function (root) {
  const { P, E, C, R, L } = root.Art.kit; const GD = root.GameData;
  const ln = (d, c, w, x = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const lg = (id, st, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${st.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
  const rg = (id, st, x = '') => `<radialGradient id="${id}" ${x}>${st.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`;
  const mir = (s) => s + `<g transform="translate(100 0) scale(-1 1)">${s}</g>`;
  const inner = (svg) => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');

  // Clone Commando: Katarn armour, the wide helmet with the glowing T, squad orange on worn white plates. A gunship's red-lit bay behind.
  const commando = () => {
    const O = '#e8731c'; const OD = '#a84a10';
    let s = '<defs>' + lg('ccb', [[0, '#1a0c12'], [0.6, '#3a1418'], [1, '#120a10']]) + lg('cch', [[0, '#ffffff'], [0.5, '#dfe4ea'], [1, '#8d97a5']], 0.1, 0, 0.9, 1) + lg('ccp', [[0, '#f0f3f6'], [1, '#8a94a2']], 0, 0, 0.6, 1) + lg('ccv', [[0, '#e8fbff'], [0.45, '#5fd0ff'], [1, '#1a78d8']]) + rg('ccg', [[0, '#5fd0ff', 0.6], [1, '#2a8aff', 0]]) + rg('ccr', [[0, '#ff4a2a', 0.75], [1, '#ff2a1a', 0]]) + '</defs>'
      + R(0, 0, 100, 100, 'url(#ccb)');
    // the bay: ribs, a red lamp each side, the open door with tracer fire over a battlefield
    s += P('M30 0H70L76 66H24Z', '#24406a') + P('M30 0H70L73 34H27Z', '#5a7aa8', 'opacity=".5"') + P('M24 66L34 52L44 60L54 48L64 58L76 50V66Z', '#16243e') + [[38, 14, 46, 30], [60, 8, 54, 26], [66, 30, 58, 44]].map(([a, b, c, d]) => L(a, b, c, d, '#8fe0ff', 0.9) + L(a, b, c, d, '#ffffff', 0.35)).join('') + C(36, 40, 5, 'url(#ccr)') + C(36, 40, 1.4, '#ffd8a0')
      + mir(P('M0 0H31L25 100H0Z', '#1c1218') + P('M27 0H31L25 100H21Z', '#4a2a2e') + [14, 40, 66].map((y) => P(`M0 ${y}H${29 - y * 0.05}V${y + 3}H0Z`, '#34202a')).join('') + C(11, 26, 11, 'url(#ccr)') + R(8, 24, 6, 4, '#ff6a4a', 'rx="1"') + R(9, 25, 4, 1.2, '#ffd0c0', 'rx=".5"'));
    // backpack and broad plates
    s += mir(P('M22 60H34V84H20Z', '#5a6472') + R(23, 56, 5, 12, '#79838f', 'rx="1.500"')) + P('M34 66H66L70 100H30Z', '#23272e');
    s += mir(P('M2 104C3 84 12 74 27 71L36 74L33 104Z', 'url(#ccp)') + P('M2 104C3 84 12 74 27 71L28.500 74C15 77 8 86 7 104Z', '#ffffff', 'opacity=".55"') + P('M9.500 84L23 75.500L27.500 79L12.500 90Z', O) + P('M12.500 90L27.500 79L27 81.500L12.500 92.500Z', OD) + ln('M13 97L31 90', '#5a6472', 0.7) + ln('M17 86l2.500 3M21 80l1.500 4', '#6a5a50', 0.45));
    s += P('M34 73L50 77L66 73L69 100H31Z', 'url(#ccp)') + P('M50 77L66 73L69 100H50Z', '#000', 'opacity=".12"') + P('M37 79L47.500 82V92L36 90Z', '#c3cad3') + P('M63 79L52.500 82V92L64 90Z', '#b2bac5') + R(47.8, 78, 4.4, 20, O) + ln('M40 85l4 1M57 87l4-1', '#5a6472', 0.6) + P('M38 67H62L64 74L50 78L36 74Z', '#1a1d23') + ln('M39 70.500Q50 74 61 70.500', '#454c57', 0.8);
    // helmet: flat, wide and heavy. Ears, brow ridge, glowing T, two breathers on a square jaw
    s += mir(P('M27 38L22.500 41V53L27.500 57Z', '#6d7683') + R(21.2, 43, 3.4, 8, '#4a525e', 'rx="1"') + R(21.8, 44.5, 1.2, 5, '#8d97a5')) + R(23.4, 20, 1.6, 24, '#8d97a5') + C(24.2, 19.5, 1.5, '#ff5a3a') + C(24.2, 19.5, 4, 'url(#ccr)');
    s += P('M26.500 45C26 26 35 15.500 50 15.500C65 15.500 74 26 73.500 45L74.500 55C74 62 68.500 68 62 70.500L56 73H44L38 70.500C31.500 68 26 62 25.500 55Z', 'url(#cch)', 'stroke="#5d6674" stroke-width=".7"') + P('M50 15.500C65 15.500 74 26 73.500 45L74.500 55C74 62 68.500 68 62 70.500L56 73H50Z', '#0c1420', 'opacity=".13"')
      + P('M31 32C33 23 40 18.500 47 18L46.500 20.500C40 21.500 35.500 25 33.500 33Z', '#fff', 'opacity=".9"')
      + P('M46 15.700H54L53.200 35H46.800Z', O) + P('M50 15.500H54L53.200 35H50Z', OD, 'opacity=".55"') + P('M28 43L32 33.500L45 35.500V38.500L33.500 38L30 45Z', O) + P('M72 43L68 33.500L55 35.500V38.500L66.500 38L70 45Z', OD);
    s += C(50, 48, 26, 'url(#ccg)') + P('M29 40.500C40 36.500 60 36.500 71 40.500L69.500 52.500L56.500 51L55.500 64.500H44.500L43.500 51L30.500 52.500Z', '#0a0d13') + `<g style="filter:drop-shadow(0 0 2.500px #4ac0ff)">${P('M32 42.700C42 39.700 58 39.700 68 42.700L67 49.500L54.200 48.500L53.200 61H46.800L45.800 48.500L33 49.500Z', 'url(#ccv)')}</g>` + P('M33.500 43.600C42 41.200 52 40.800 59 41.600L58 43.600C50 43 42 43.300 34 45.500Z', '#fff', 'opacity=".75"');
    s += mir(P('M29 55.500L41.500 54L42.500 66L39 68.500C33.500 66.500 30 62 29 55.500Z', '#aab3bf') + P('M31.500 58L40 57L40.500 60L32.500 61.500Z', O) + C(37.6, 65, 3.6, '#20242b') + C(37.6, 65, 2.4, '#7d8794') + C(37.6, 65, 1.1, '#20242b')) + P('M44 65.500H56L55 71.500H45Z', '#707a87') + [66.8, 68.4, 70].map((y) => L(45.6, y, 54.4, y, '#2a2f37', 0.6)).join('')
      + ln('M60 24l5 5M62.500 24.500l1.500 3M31.500 53l2 1.800M65.500 60.500l3-2', '#7a828e', 0.55) + P('M58 20l3 1-1.500 2Z', '#9aa3af');
    // DC-17m across the chest
    s += `<g transform="rotate(-24 70 88)">${R(48, 85, 46, 6.4, '#2b3038', 'rx="1"')}${R(50, 85.6, 42, 1.2, '#69727f')}${R(60, 80.6, 14, 4.6, '#3c434d', 'rx="1"')}${R(61.5, 81.6, 4, 2, '#5fd0ff')}${R(40, 86.4, 9, 3.4, '#171a1f')}${P('M66 91H74L72 100H67Z', '#20242b')}${R(80, 91, 6, 9, '#3c434d')}${R(82, 85, 4, 6.400, O)}</g>` + mir('') ;
    return s;
  };
  // The Wampa King: the raid's own Wampa, older and meaner. Crown of ice, a scar and one dead eye.
  const king = () => inner(root.Art.unitArt(GD.UNIT_MAP.wampa)).replace(/<g[^>]*>(?=[^]*#e89a3a)/, (m) => m)
    + '<defs>' + lg('wki', [[0, '#ffffff'], [0.45, '#a8e4ff'], [1, '#3f8fd8']]) + rg('wkg', [[0, '#8fe0ff', 0.7], [1, '#3a8aff', 0]]) + '</defs>' + E(50, 24, 27, 12, 'url(#wkg)')
    + P('M33 32L30.500 17L37 24L39.500 9L45 21.500L50 3L55 21.500L60.500 9L63 24L69.500 17L67 32Q50 25.500 33 32Z', 'url(#wki)', 'stroke="#1d4d86" stroke-width=".8" stroke-linejoin="round"') + P('M50 3L52 21L50 27.800L48 21ZM39.500 9L41 21.500L38 28.600ZM60.500 9L62 28.600L59 21.500Z', '#ffffff', 'opacity=".6"') + P('M33 32Q50 25.500 67 32L66.500 35.500Q50 29.500 33.500 35.500Z', '#d8b060', 'stroke="#7a5a1c" stroke-width=".5"') + P('M50 28.600L52.400 31.200L50 33.800L47.600 31.200Z', '#ff4a4a', 'stroke="#7a1010" stroke-width=".4"') + mir(C(40.5, 31.5, 1, '#8fe0ff'))
    + ln('M59.500 37L54.500 50M61.500 41l-4 1M59.500 46l-4 1', '#7a2a30', 1) + C(55.4, 43.6, 1.9, '#dfe9f2') + C(55.4, 43.6, 0.7, '#9ab0c4') + mir([[8, 60, 1], [16, 24, 0.8], [6, 40, 0.7]].map(([x, y, q]) => C(x, y, q, '#fff', 'opacity=".8"')).join(''));
  // Life Day Chewbacca: the red robe, the glowing orb, and his treetop home lit for the night.
  const lifeday = () => {
    const src = inner(root.Art.unitArt(GD.UNIT_MAP.chewbacca)); const cut = root.__chewCut; const bg = src.slice(0, cut); const body = src.slice(cut);
    const orb = (x, y, q, c) => C(x, y, q * 3.2, `url(#ldg${c})`) + C(x, y, q, ['#ffd98a', '#ff9a8a', '#9affc0'][c]) + C(x - q * 0.3, y - q * 0.3, q * 0.35, '#fff');
    return '<defs>' + lg('ldn', [[0, '#050b26', 0.86], [0.7, '#0c2440', 0.62], [1, '#2a0c1a', 0.7]]) + lg('ldr', [[0, '#e0322c'], [0.55, '#b0161c'], [1, '#5c0a12']], 0, 0, 0.5, 1) + ['#ffd23a', '#ff4a3a', '#3affa0'].map((c, i) => rg('ldg' + i, [[0, c, 0.75], [1, c, 0]])).join('') + rg('ldo', [[0, '#ffffff'], [0.3, '#fff3b8'], [0.7, '#ffd96a'], [1, '#f0a020']], 'cx=".4" cy=".35"') + '</defs>'
      + bg + R(0, 0, 100, 100, 'url(#ldn)') + [[30, 8], [44, 14], [58, 6], [70, 16], [36, 24], [26, 40], [74, 34], [64, 24]].map(([x, y]) => C(x, y, 0.5, '#fff', 'opacity=".9"')).join('')
      + ln('M2 18Q26 34 34 6M98 16Q80 34 66 5M3 52Q18 62 27 44M97 52Q84 62 73 44', '#20301f', 0.7) + [[8, 21.5, 1.4, 0], [17, 24.6, 1.4, 1], [26, 21.6, 1.4, 2], [92, 20, 1.4, 1], [83, 24, 1.4, 0], [74, 19.5, 1.4, 2], [9, 55, 1.3, 2], [19, 54.4, 1.3, 0], [91, 55, 1.3, 0], [81, 54.4, 1.3, 1]].map((a) => orb(...a)).join('')
      + body
      + mir(P('M2 104C5 84 17 75 35 68.500C33.500 79 39 91 47 104Z', 'url(#ldr)') + P('M35 68.500C33.500 79 39 91 47 104H41.500C34 92 29.500 81 31 70Z', '#fff6e4') + ln('M32.500 73.500l3 .4M33.300 79.500l3-.6M35.700 86l3-1.200M39 93l3-1.600', '#d8b45a', 1) + ln('M12 88Q17 94 15 103M23 80Q26 90 25 103', '#6c0c14', 0.9) + ln('M8 86Q18 76 30 72.500', '#ff7a6a', 0.7, 'opacity=".7"'))
      + '<g transform="translate(8 0)">'
      + P('M4 104C3 90 5 80 10 73L23 74C26 82 26 94 25 104Z', '#6a4526') + P('M4 104C3 90 5 80 10 73L14 73.500C10 82 9 94 9.500 104Z', '#8e6540') + ln('M14 80v5M18 84v5M12 90v5M20 93v4', '#553619', 0.9)
      + P('M1 104C1 95 4 88 8 85.500L26 87C29 92 29.500 98 29 104Z', 'url(#ldr)') + P('M7.500 84.500L26.500 86L27 89.500L6.500 88Z', '#fff6e4')
      + C(16, 63, 21, 'url(#ldg0)') + `<g style="filter:drop-shadow(0 0 3px #ffc23a)">${C(16, 63, 8.6, 'url(#ldo)')}</g>` + P('M16 56L17.800 61.200L23 63L17.800 64.800L16 70L14.200 64.800L9 63L14.200 61.200Z', '#ffffff', 'opacity=".85"') + C(13, 59.6, 1.7, '#fff', 'opacity=".9"')
      + P('M6.500 65C7 72 11 77 16.500 77C22 77 25.500 72 26 65.500C26 63.500 23.600 63.400 23.200 65.400L22.400 68.600C21.600 66.800 19.600 67 19.500 69L19 71.200C18 69.400 16 69.600 15.800 71.400C15 69.800 12.800 69.800 12.400 71L10 68.800L9.400 65C9 63 6.400 63 6.500 65Z', '#6a4526') + ln('M12.400 71v3M15.900 71.600v3.200M19.200 71v3', '#3a2412', 0.7) + '</g>';
  };
  // The Blade Wing: the approved B-wing hull in Republic grey with Anakin's yellow and blue-white engines.
  const blade = () => { const M = { '#d2452c': '#ffc02a', '#9a2e1c': '#b87a0c', '#ffd890': '#ffb45a' }; const src = inner(root.Art.unitArt(GD.UNIT_MAP.b_wing));
    return src.replace(/#([0-9a-f]{6})/gi, (m, h) => { const k = m.toLowerCase(); if (M[k]) return M[k]; const [r, g, b] = [0, 2, 4].map((z) => parseInt(h.slice(z, z + 2), 16)); const hx = (v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0'); const l = (r + g + b) / 3; if (l > 90 && r >= b) return '#' + hx(l * 0.62) + hx(l * 0.78) + hx(l * 1.02 + 6); return m; }) + `<g style="filter:drop-shadow(0 0 2px #7ad0ff)" opacity=".95">${[[9, 71], [15, 80], [6, 86]].map(([x, y], i) => `<g transform="translate(${x} ${y}) rotate(6) scale(${[0.17, 0.14, 0.1][i]})">${P('M-4 -46H4V40H-4Z', '#a8b8cc')}${E(0, -50, 9, 7, '#c8d6e6')}${P('M-16 10H-4V24H-16Z', '#8494a8')}${P('M-4 -20H4V-12H-4Z', '#ffc02a')}</g>`).join('')}</g>`; };
  const dmg = (mult, hits) => ({ type: 'damage', mult, hits: hits || 1 }); const buff = (status, turns) => ({ type: 'status', status, turns, chance: 1 }); const deb = (status, turns, chance) => ({ type: 'status', status, turns, chance: chance == null ? 1 : chance }); const tm = (amount) => ({ type: 'tm', amount }); const heal = (pct) => ({ type: 'heal', pct });
  const A = (name, cd, target, effects, desc) => ({ name, cd, target, effects, desc }); const U = (name, target, effects, desc, quote) => ({ name, cd: 0, target, effects, desc, quote, ultimate: true });
  const N = [
    { id: 'x_deathwatch', name: 'Death Watch Warrior', kind: 'character', faction: 'dark', rarity: 'epic', role: 'attacker', accent: '#3a7ae8', spd: 135, traits: ['mandalorian'],
      abilities: [A('Wrist Blaster', 0, 'enemy', [dmg(1.05)], 'A quick shot from the gauntlet.'), A('Jetpack Strike', 3, 'enemy', [dmg(1.9), { ...buff('evasion', 1), on: 'self' }], 'Leap onto one enemy for heavy damage, then gain Evasion for 1 turn.')],
      ultimate: U('Death Watch Assault', 'allEnemies', [dmg(1.3)], 'Rockets away: a volley that hits every enemy. It hits harder with Pre Vizsla in the squad.', 'Mandalore will be strong again.'), bio: 'A warrior of the old ways. He never took to peace, and he never took the helmet off.', art: () => inner(root.Art.unitArt({ id: 'r27_deathwatch', kind: 'character', faction: 'dark' })) },
    { id: 'x_commando', name: 'Clone Commando', kind: 'character', faction: 'light', rarity: 'epic', role: 'attacker', accent: '#e8731c', spd: 130, traits: ['trooper', 'republic'],
      abilities: [A('DC-17m', 0, 'enemy', [dmg(1)], 'A quick, clean burst.'), A('Breach and Clear', 3, 'enemy', [dmg(1.6), deb('defDown', 2)], 'A charge goes off on one enemy and the two beside it. All of them get Defense Down for 2 turns.')],
      ultimate: U('Squad Tactics', 'enemy', [dmg(3)], 'He calls the squad in: four commandos fire on the weakest enemy. Every other clone in your squad adds more damage.', 'Squad, form up!'), bio: 'Four brothers, one squad, and the jobs nobody else comes back from.', art: commando },
    { id: 'x_king', name: 'Wampa King', kind: 'character', faction: 'dark', rarity: 'epic', role: 'tank', accent: '#8fe0ff', spd: 110, traits: ['native'],
      abilities: [A('Claw Swipe', 0, 'enemy', [dmg(1)], 'One heavy swing.'), A('Avalanche Roar', 3, 'allEnemies', [{ ...buff('taunt', 2), on: 'self' }, deb('offDown', 2)], 'Gain Taunt for 2 turns. Every enemy gets Offense Down for 2 turns.')],
      ultimate: U('Frozen in the Wall', 'enemy', [dmg(2), deb('stun', 1), { ...heal(0.2), on: 'self' }], 'Hang the strongest enemy upside down in the ice: heavy damage and a Stun. The King heals 20%.', 'RRROOOAAAR!'), bio: 'He was old when the Rebels dug Echo Base. The cave is his. So is everyone in it.', art: king },
    { id: 'x_lifeday', name: 'Life Day Chewbacca', kind: 'character', faction: 'light', rarity: 'epic', role: 'tank', accent: '#e0322c', spd: 118, traits: ['wookiee', 'rebel'],
      abilities: [A('Warm Hug', 0, 'enemy', [dmg(0.95)], 'It is a hug. It still hurts.'), A('Tree of Life', 3, 'allies', [{ ...buff('taunt', 2), on: 'self' }, heal(0.1)], 'Gain Taunt for 2 turns and heal every ally 10%.')],
      ultimate: U('Life Day Feast', 'allies', [heal(0.25), buff('defUp', 2)], 'Everyone sits down to eat. All allies heal 25%, lose one debuff and gain Defense Up for 2 turns.', 'Happy Life Day!'), bio: 'Home for the holiday, robe on, orb lit. Only found in Life Day week.', art: lifeday },
    { id: 'x_blade', name: 'Blade Wing', kind: 'ship', faction: 'light', rarity: 'legendary', role: 'attacker', accent: '#ffc02a', spd: 128, traits: ['republic', 'fighter'], shape: 'xblade',
      abilities: [A('Prototype Cannon', 0, 'enemy', [dmg(1.15)], 'A heavy beam. It hits capital ships harder.'), A('Gyro Spin', 3, 'self', [buff('evasion', 2), tm(30)], 'The cockpit stays level while the ship spins around it. Gain Evasion for 2 turns and 30% Turn Meter.')],
      ultimate: U('Shadow Squadron Strike', 'allEnemies', [dmg(1.6)], 'The whole squadron comes in behind him: a bombing run over every enemy ship.', 'Shadow Squadron, on me!'), bio: 'The first of its kind, built for one pilot who would not sit still.', art: blade },
  ];
  // where Chewie himself starts in his picture: everything before is the forest
  { const s = inner(root.Art.unitArt(GD.UNIT_MAP.chewbacca)); const i = s.search(/<(path|ellipse)[^>]*fill="#(7a5230|6a4526)"/); root.__chewCut = s.lastIndexOf('<', i + 1); }
  for (const u of N) { const art = u.art; delete u.art; GD.UNITS.push(u); GD.UNIT_MAP[u.id] = u; if (GD.BIOS) GD.BIOS[u.id] = u.bio; root.Art.addArt(u.kind === 'ship' ? 'ship' : 'char', u.kind === 'ship' ? u.shape : u.id, art); }
  root.XU = N.map((u) => u.id);
})(window);

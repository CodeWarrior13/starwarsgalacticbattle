// Update 2.7 (test build only, not loaded by index.html yet): approved card portraits and guild banners.
// Approved Dec 12, 2026: Fennec Shand, Savage Opress, Mother Talzin, the Ewok Warrior. Approved Dec 13: the six
// animated guild banners (Hoth, Coruscant, Mustafar, Kyber Caves, Trench Run, Endor). Renders and notes in docs/art-ref.
// Round 6 art proposals (not in the game): Paz v2, B1 v2, Savage v2, A-wing v2, Y-wing v2, Fang Fighter v2,
// Krayt skull v2, and six animated guild banners.
(function (root) {
  const Art = root.Art; const { P, E, C, R, L, shade, SCENES } = Art.kit;
  let gid = 0; const pre = 'a6' + Math.floor(Math.random() * 1e4).toString(36);
  const LG = (stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => { const id = pre + (++gid); return [`url(#${id})`, `<defs><linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient></defs>`]; };
  const RG = (stops, cx = .5, cy = .5, r = .5) => { const id = pre + (++gid); return [`url(#${id})`, `<defs><radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient></defs>`]; };
  const hl = (d, o = 0.2) => P(d, '#fff', `opacity="${o}"`);
  const st = 'stroke-linecap="round" stroke-linejoin="round"';
  const line = (d, c, w, extra = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" ${st} ${extra}/>`;
  const saber = (x1, y1, x2, y2, col) => `<g style="filter:drop-shadow(0 0 1.6px ${col}) drop-shadow(0 0 4px ${col})">${L(x1, y1, x2, y2, col, 4.4, 'opacity=".8"')}${L(x1, y1, x2, y2, '#fff4f0', 2)}</g>`;
  const rnd = (seed) => { let x = seed; return () => ((x = (x * 9301 + 49297) % 233280) / 233280); };
  const flick = (dur, lo = 0.35, begin = 0) => `<animate attributeName="opacity" values="1;${lo};1;${(lo + 1) / 2};1" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>`;
  const space = (seed = 11, planet = true) => { const r = rnd(seed); let o = R(0, 0, 100, 100, '#04060e'); const [neb, nd] = RG([[0, '#3a2a6a', .55], [1, '#04060e', 0]], .25, .2, .6); o += nd + R(0, 0, 100, 100, neb);
    for (let i = 0; i < 46; i++) o += C((r() * 100).toFixed(1), (r() * 100).toFixed(1), (0.2 + r() * 0.6).toFixed(2), '#fff', `opacity="${(0.35 + r() * 0.6).toFixed(2)}"`);
    if (planet) { const [pg, pd] = RG([[0, '#f0c890'], [0.55, '#c4703a'], [1, '#3a1a0c']], .35, .3, .75); o += pd + C(84, 84, 26, pg) + `<path d="M58 80 Q84 70 110 82" stroke="#ffd8a8" stroke-width=".8" fill="none" opacity=".45"/>` + `<path d="M60 90 Q86 80 110 92" stroke="#7a3a18" stroke-width="1.2" fill="none" opacity=".5"/>` + C(84, 84, 26, 'none', 'stroke="#ffe0b8" stroke-width=".7" opacity=".5"'); }
    return o; };
  const myth = (s = 1, col = '#9a2216') => `<g transform="scale(${s})">${P('M-1.7 -0.4 C-2.4 -1.6 -3.4 -2.4 -3.9 -3.5 C-3.1 -3.1 -2.5 -2.9 -1.9 -2.2 C-1.6 -2.8 -1.4 -3.4 -1.5 -3.9 C-0.9 -3.1 -0.8 -2.1 -0.9 -1.2Z M1.7 -0.4 C2.4 -1.6 3.4 -2.4 3.9 -3.5 C3.1 -3.1 2.5 -2.9 1.9 -2.2 C1.6 -2.8 1.4 -3.4 1.5 -3.9 C0.9 -3.1 0.8 -2.1 0.9 -1.2Z M-0.45 -1.2 L0 -4.1 L0.45 -1.2Z M-2.3 -0.6 Q0 -1.7 2.3 -0.6 L2.1 0.9 Q1.6 1.6 1.2 2.9 L0.5 3.6 L0 3.2 L-0.5 3.6 L-1.2 2.9 Q-1.6 1.6 -2.1 0.9Z', col)}</g>`;
  // the game's space scene, plus a nebula, a far Star Destroyer and a big lit planet
  const shipBg = (seed, pc = ['#9ad0ff', '#3a6ab0', '#0a1830'], side = 1) => { let o = space(seed, false);
    const [nb, nd] = RG([[0, '#6a3a9a', .5], [0.5, '#2a3a8a', .25], [1, '#04060e', 0]], side > 0 ? .8 : .2, .25, .6); o += nd + R(0, 0, 100, 100, nb);
    const [pg, pd] = RG([[0, pc[0]], [0.5, pc[1]], [1, pc[2]]], .3, .3, .8); const px = side > 0 ? 12 : 88; o += pd + C(px, 92, 34, pc[1], 'opacity=".25" style="filter:blur(3px)"') + C(px, 92, 30, pg) + `<g opacity=".35">${[78, 84, 90, 97].map((yy, i) => `<path d="M${px - 30} ${yy} Q${px} ${yy - 5 + i} ${px + 30} ${yy + 1}" stroke="${i % 2 ? pc[2] : pc[0]}" stroke-width="${1.2 + i * .4}" fill="none"/>`).join('')}</g>` + [[-12, 76, 2.2], [8, 82, 1.6], [-4, 90, 2.8], [14, 94, 1.4]].map(([dx, yy, r]) => C(px + dx, yy, r, pc[2], 'opacity=".35"') + C(px + dx - .4, yy - .4, r * .6, pc[0], 'opacity=".2"')).join('') + `<path d="M${px + 30 * side} 70 A30 30 0 0 ${side > 0 ? 1 : 0} ${px + 6 * side} 122 A26 30 0 0 ${side > 0 ? 0 : 1} ${px + 30 * side} 70Z" fill="#000" opacity=".35"/>` + C(px, 92, 30, 'none', `stroke="${pc[0]}" stroke-width=".8" opacity=".6"`)
      + `<path d="M${px - 30} 84 Q${px} 74 ${px + 30} 86" stroke="#fff" stroke-width=".5" fill="none" opacity=".25"/><path d="M${px - 28} 98 Q${px} 90 ${px + 28} 100" stroke="#000" stroke-width="1.6" fill="none" opacity=".2"/>`;
    const sx = side > 0 ? 80 : 20; o += `<g transform="translate(${sx} 16) rotate(${side > 0 ? 18 : -18})" opacity=".55">${P('M0 -9 L5 7 L-5 7Z', '#5a6474')}${R(-1.2, 3, 2.4, 2, '#3a4048')}${C(0, 7.4, .8, '#9ad0ff')}</g>`;
    return o; };
  const A = {};

  // ===================== PAZ VIZSLA v2: a real jetpack, and his crest =====================
  A.paz = () => {
    const [arm, d1] = LG([[0, '#6a9ad6'], [0.55, '#3f72b4'], [1, '#22457a']], 0, 0, 1, 1);
    const [helm, d2] = LG([[0, '#7aaae0'], [0.55, '#3f72b4'], [1, '#1e3a64']], 0, 0, 1, .7);
    const [tank, d3] = LG([[0, '#9aa6b6'], [0.5, '#5a6676'], [1, '#2a323e']], 0, 0, 1, 0);
    let s = R(0, 0, 100, 100, '#060c16') + R(0, 0, 100, 100, '#1a3a5a', 'opacity=".35"') + [10, 34, 74].map((x, i) => P(`M${x} 0 L${x + 10} 0 L${x + 26 - i * 4} 100 L${x - 6} 100Z`, '#5ab4ff', 'opacity=".07"')).join('') + d1 + d2 + d3;
    // jetpack: two rocket cylinders with domed tops and nozzles, a body between them, the missile tip on top
    const jet = (x) => R(x - 5, 50, 10, 24, tank, 'rx="3"') + P(`M${x - 5} 52 Q${x} 44.6 ${x + 5} 52Z`, '#c8d2dc') + R(x - 5, 58, 10, 2.2, '#2e5a96') + R(x - 5, 66, 10, 1.4, '#1e2632') + hl(`M${x - 4} 53 L${x - 2.6} 53 L${x - 2.6} 72 L${x - 4} 72Z`, .3);
    s += R(30, 56, 40, 18, '#1e2632', 'rx="2"') + jet(28) + jet(72) + P('M70 47 L74 42 L78 47Z', '#c8402a') + R(71, 47, 6, 4, '#8a949e');
    // big frame: flight suit, chest plates, pauldrons
    s += P('M2 100 C4 82 20 72 38 70 L62 70 C80 72 96 82 98 100Z', '#1a2638') + shade('M50 70 L62 70 C80 72 96 82 98 100 L56 100Z', .25);
    s += P('M4 92 C6 80 16 73.6 30 72.6 L33 84 C22 84.4 13 88 8 95Z', arm) + P('M96 92 C94 80 84 73.6 70 72.6 L67 84 C78 84.4 87 88 92 95Z', arm) + hl('M7 86 C10 79 17 75.4 26 74.6 L26.4 76.4 C18 77.2 12.4 80.6 9.4 86.6Z', .25);
    // his crest on the left pauldron
    s += `<g transform="translate(19 81)">${C(0, 0, 4.6, '#16294a')}${C(0, 0, 4.6, 'none', 'stroke="#c8d6e8" stroke-width=".6"')}${myth(1.05, '#c8d6e8')}</g>`;
    s += P('M35 76 L49 75.4 L49 88 Q49 90 47 90.2 L37 90.8 Q35.2 90.8 35 89Z', arm) + P('M65 76 L51 75.4 L51 88 Q51 90 53 90.2 L63 90.8 Q64.8 90.8 65 89Z', '#2e5a96')
      + R(38, 92.6, 24, 7.4, '#16294a', 'rx="1"') + L(50, 92.6, 50, 100, '#0c1a30', .6);
    // neck and collar
    s += P('M42.6 58 L57.4 58 L58.6 72.6 L41.4 72.6Z', '#111824') + shade('M50 58 H57.4 L58.6 72.6 H50Z', .25) + [63, 66.6, 70].map((y) => line(`M42.4 ${y} Q50 ${y + 1} 57.6 ${y}`, '#26324a', .7)).join('')
      + P('M39 72.6 C43 70.6 57 70.6 61 72.6 L60 75.6 C56 74 44 74 40 75.6Z', '#5a86c0');
    // helmet
    const h = 'M34 42 C34 25.5 41 19.5 50 19.5 C59 19.5 66 25.5 66 42 L66 57 C66 59 64.6 60.4 62.6 60.4 L37.4 60.4 C35.4 60.4 34 59 34 57Z';
    s += P(h, helm) + shade('M50 19.5 C59 19.5 66 25.5 66 42 L66 57 C66 59 64.6 60.4 62.6 60.4 L50 60.4Z', .14)
      + P('M37.5 35 L62.5 35 L62.5 40.5 L54 40.5 L54 55 L46 55 L46 40.5 L37.5 40.5Z', '#0e0f10') + line('M38.8 36.4 L44 36.4', '#7a9ac0', .5, 'opacity=".7"')
      + hl('M38 27 C40.6 22.6 45 20.6 49 20.4 C45.6 22.8 43 26 41.6 31Z', .3) + P('M38 28 L44 22 L45 29Z', '#22457a') + R(35.4, 54, 29.2, 4.4, '#22457a', 'rx="1"')
      + L(37.6, 45, 37.6, 52.6, '#22457a', 1.2) + L(62.4, 45, 62.4, 52.6, '#22457a', 1.2) + R(31.8, 38, 3, 10, '#2e5a96', 'rx="1.2"') + R(65.2, 38, 3, 10, '#22457a', 'rx="1.2"');
    s += `<g transform="translate(66 86) rotate(-8)">${R(-4, -5, 36, 10, '#4a505c', 'rx="3"')}${[0, 1, 2].map((k) => R(31, -3.6 + k * 3.4, 6, 2.4, '#262a32')).join('')}${R(2, 4, 10, 8, '#3a3e48', 'rx="2"')}${R(6, -8, 14, 3.4, '#2a2e36', 'rx="1"')}</g>`;
    return s;
  };

  // ===================== B1 v2: the game's B1, calmer: solid body, proper neck, hands =====================
  A.b1 = () => {
    const tan = '#d6bf92'; const tanD = '#b59e6c'; const tanDD = '#8a7348';
    let s = SCENES.city();
    // backpack and antenna (behind)
    s += R(37, 64, 26, 14, tanDD, 'rx="2"') + line('M60 66 L68 24', '#6e5a36', 1) + C(68, 24, 1, '#4a3a20');
    // torso: the game's chest block, with its plate lines
    s += P('M32 100 L36 78 L64 78 L68 100Z', '#cdb68a') + shade('M50 78 L64 78 L68 100 L50 100Z', .14) + R(36, 80, 28, 6, tanD) + line('M40 92 H60 M42 96 H58', tanDD, .7) + line('M50 78 V86', tanDD, .6);
    // shoulders, arms and a hand on the blaster
    s += C(34, 80, 3.4, tanD) + C(66, 80, 3.4, tanD) + line('M33 82 L27 98', '#c4ad7e', 3) + line('M67 82 L72 92 L62 95', '#c4ad7e', 3);
    s += `<g transform="translate(46 94) rotate(-16)">${R(-16, -2, 32, 4, '#3a3226', 'rx="1"')}${R(14, -1.1, 8, 2.2, '#3a3226')}${R(-3, -4.2, 11, 2.4, '#4a4134', 'rx="1"')}${R(-1, 2, 3, 5, '#3a3226')}</g>`;
    s += `<g transform="translate(61.6 95) rotate(-12)">${R(-2.8, -2, 5.6, 4.2, tan, 'rx="1.2"')}${[-2.2, -0.6, 1].map((x) => R(x, 1.8, 1.2, 2.8, tanD, 'rx=".6"')).join('')}${R(-3.8, -1.4, 1.2, 3, tanD, 'rx=".6"')}</g>`;
    // neck: the B1's thin neck, slightly forward, ribbed, on a collar ring
    s += E(50, 78.6, 5.6, 1.8, tanDD) + P('M47.8 60 L52.2 60 L51.6 78 L48.4 78Z', '#a8915f') + [64, 68, 72, 76].map((y) => line(`M48 ${y} H52`, '#8a7348', .7)).join('');
    // head: the game's long head, a little larger and rounder, with soft details
    const head = 'M43.6 24 C43.6 17.6 46.6 15.4 50 15.4 C53.4 15.4 56.4 17.6 56.4 24 L56.4 32 C55.6 36 54.6 40 54.2 46 L53.6 58 C53.4 60.6 46.6 60.6 46.4 58 L45.8 46 C45.4 40 44.4 36 43.6 32Z';
    s += P(head, '#dcc596') + shade('M50 15.4 C53.4 15.4 56.4 17.6 56.4 24 L56.4 32 C55.6 36 54.6 40 54.2 46 L53.6 58 C53.4 60.6 50 60.8 50 60.8Z', .14)
      + hl('M45.4 22 C45.8 18.6 47.6 16.8 49.4 16.6 C47.8 18.8 47.2 21.4 47 24.6Z', .35)
      + C(46.9, 27.4, 2.3, '#3a2a14') + C(53.1, 27.4, 2.3, '#3a2a14') + C(46.9, 27.4, 0.9, '#6a5a3a') + C(53.1, 27.4, 0.9, '#6a5a3a')
      + line('M50 34 V56', '#b09a6c', .7) + R(47.6, 46, 4.8, 1.8, '#a38c5c') + P('M46.4 55.4 L53.6 55.4 L53.6 58 C53.4 60.6 46.6 60.6 46.4 58Z', '#b59e6c');
    return s;
  };

  // ===================== SAVAGE OPRESS v2: softer face, glowing eyes, clean tunic =====================
  A.savage = () => {
    const [sk, skd] = RG([[0, '#f2c662'], [0.6, '#d8a038'], [1, '#9a6a1e']], .42, .35, .72);
    const [plate, pd] = LG([[0, '#6a6470'], [0.5, '#45404c'], [1, '#221e26']], 0, 0, 1, 1);
    let s = SCENES.dathomir() + skd + pd;
    // tunic and armour: clean shapes, no straps across the chest
    s += P('M2 100 C4 80 18 70 36 67 L64 67 C82 70 96 80 98 100Z', '#2a2226') + shade('M50 67 L64 67 C82 70 96 80 98 100 L56 100Z', .25);
    s += P('M4 90 C6 78 17 70.6 32 69.6 L35 80 C24 80.6 14 84.6 9 93Z', plate) + P('M96 90 C94 78 83 70.6 68 69.6 L65 80 C76 80.6 86 84.6 91 93Z', plate)
      + hl('M7 84 C10 77 17 72.6 27 71.6 L27.6 73.4 C18 74.4 12 78 9.4 84.6Z', .22) + [[14, 78], [22, 74.6], [86, 78], [78, 74.6]].map(([x, y]) => C(x, y, .7, '#9a94a0')).join('');
    s += P('M36 69 L64 69 L62 100 L38 100Z', '#3a2a30') + P('M38 70 L50 86 L62 70 L58 69.6 L50 80 L42 69.6Z', '#1e181c') + R(38, 92, 24, 3, '#5a4a40');
    // neck
    s += P('M42 56 L58 56 L60 69 L40 69Z', '#c8902c') + shade('M50 56 H58 L60 69 H50Z', .28) + line('M46 58 V68 M54 58 V68', '#2a1a0a', .9);
    // head: friendly proportions, calm brow, simple tattoo bands
    const head = 'M37 40 C37 29 43 24.6 50 24.6 C57 24.6 63 29 63 40 L62.6 47.4 C62.2 52.6 59.8 56.4 56.8 58.8 L55.2 61.8 C53.6 63.4 46.4 63.4 44.8 61.8 L43.2 58.8 C40.2 56.4 37.8 52.6 37.4 47.4Z';
    s += P('M37.4 43 L35 40.6 L35.3 45.4 L37.2 47Z', '#b07a1e') + P('M62.6 43 L65 40.6 L64.7 45.4 L62.8 47Z', '#b07a1e')
      + P(head, sk) + shade('M50 24.6 C57 24.6 63 29 63 40 L62.6 47.4 C62.2 52.6 59.8 56.4 56.8 58.8 L55.2 61.8 C53.6 63.4 50 63.6 50 63.6Z', .14)
      + `<defs><clipPath id="${pre}sv"><path d="${head}"/></clipPath></defs><g clip-path="url(#${pre}sv)">`
      + P('M48.8 25 L51.2 25 L51.4 33 L50 37 L48.6 33Z', '#2a1a0a') + line('M42 31 Q45.4 29 47 33.6 M58 31 Q54.6 29 53 33.6', '#2a1a0a', 1.2)
      + P('M38 41.8 Q43 40.2 47.6 42.4 L47.4 44.2 Q45.4 46 43 46 Q40 45.8 38.4 44.2Z', '#2a1a0a') + P('M62 41.8 Q57 40.2 52.4 42.4 L52.6 44.2 Q54.6 46 57 46 Q60 45.8 61.6 44.2Z', '#2a1a0a')
      + line('M41 50 L43 54 M59 50 L57 54', '#2a1a0a', 1.1) + line('M48 59 V62.6 M52 59 V62.6', '#2a1a0a', 1)
      + P('M48.8 46.8 L51.2 46.8 L52 50.6 Q50 51.6 48 50.6Z', '#a87420') + line('M46 55.2 Q50 56.4 54 55.2', '#5a2e08', .9)
      + '</g>'
      // glowing orb eyes, like the game's original
      + `<g style="filter:drop-shadow(0 0 2px #ffb030) drop-shadow(0 0 5px #ffb030)">${E(43.2, 43.2, 2.2, 1.3, '#ffd23f')}${E(56.8, 43.2, 2.2, 1.3, '#ffd23f')}${C(43.2, 43.2, .7, '#fff6c8')}${C(56.8, 43.2, .7, '#fff6c8')}</g>`
      + hl('M40.4 31 C42.6 27.6 46 26.2 50 26 L50 28 C46.8 28.2 44 29.6 42 32Z', .16);
    // horn crown
    s += [[39, 33.6, 5], [43, 28.8, 6.6], [47.2, 26.2, 7.6], [52.8, 26.2, 7.6], [57, 28.8, 6.6], [61, 33.6, 5]]
      .map(([hx, hy, h]) => P(`M${hx - 1.9} ${hy} Q${hx - 0.6} ${hy - h * 0.6} ${hx} ${hy - h} Q${hx + 0.6} ${hy - h * 0.6} ${hx + 1.9} ${hy}Z`, '#f0e4c2') + P(`M${hx} ${hy - h} Q${hx + 0.6} ${hy - h * 0.6} ${hx + 1.9} ${hy} L${hx} ${hy}Z`, '#c8b88e')).join('');
    s += saber(18, 92, 8, 30, '#ff2a2a') + R(16, 90, 4, 13, '#2a2a2e', 'rx="1" transform="rotate(-9 18 96)"');
    return s;
  };

  // ===================== A-WING v2: from scratch, flying up toward you over a planet =====================
  A.awing = () => {
    const [white, d1] = LG([[0, '#f6f2ea'], [0.6, '#ddd6ca'], [1, '#a8a196']], 0, 0, 1, 1);
    const [red, d2] = LG([[0, '#d8442e'], [0.6, '#b0301e'], [1, '#7a1c10']], 0, 0, 1, 1);
    const [eng, d3] = LG([[0, '#e8e4dc'], [1, '#8a847a']], 0, 0, 1, 0);
    let s = shipBg(23, ['#bfe6ff', '#3a7ab8', '#08182e'], -1) + d1 + d2 + d3;
    // engine glow (behind)
    s += `<g style="filter:drop-shadow(0 0 3px #ffd27a) drop-shadow(0 0 9px #ffb84a)">${C(33, 90, 4.6, '#fff2c8')}${C(67, 90, 4.6, '#fff2c8')}${P('M28 90 L31 100 L35 100 L38 90Z', '#ffd27a', 'opacity=".45"')}${P('M62 90 L65 100 L69 100 L72 90Z', '#ffd27a', 'opacity=".45"')}</g>`;
    // the two big engines under the rear, and the tall tail fins at the outer corners
    s += R(27, 70, 12, 20, eng, 'rx="4"') + R(61, 70, 12, 20, eng, 'rx="4"') + E(33, 89, 5, 2, '#5a544c') + E(67, 89, 5, 2, '#5a544c');
    s += P('M13 70 L19 70 L20 90 L14 92Z', white) + P('M87 70 L81 70 L80 90 L86 92Z', white) + P('M13 70 L19 70 L19.3 75 L13.3 75Z', red) + P('M87 70 L81 70 L80.7 75 L86.7 75Z', red);
    // the wedge: nose up top, flat back, red along the leading edges and down the sides
    s += P('M50 10 L86 74 L80 80 L50 80 L20 80 L14 74Z', white) + P('M50 10 L86 74 L80 80 L50 80Z', '#000', 'opacity=".08"')
      + P('M50 10 L58 24 L42 24Z', red) + P('M42 24 L58 24 L50 30Z', red, 'opacity=".85"')
      + P('M50 10 L14 74 L20 80 L30 80 L22 72 L44 30Z', red) + P('M50 10 L86 74 L80 80 L70 80 L78 72 L56 30Z', red)
      + P('M30 80 L38 64 L62 64 L70 80Z', red, 'opacity=".9"')
      // panel lines and weathering
      + line('M50 30 V62 M36 52 L64 52 M30 64 L70 64', '#a8a196', .45) + [[38, 44], [60, 40], [32, 60], [68, 58]].map(([x, y]) => E(x, y, 1.6, .7, '#6a3020', 'opacity=".1"')).join('')
      // cockpit: the canopy with its frame, offset forward on the centre line
      + P('M50 36 C54.6 36 57 40 57 46 L55.6 56 L44.4 56 L43 46 C43 40 45.4 36 50 36Z', '#22303e') + P('M50 36 C54.6 36 57 40 57 46 L55.6 56 L50 56Z', '#000', 'opacity=".25"')
      + line('M50 36 V56 M43.4 46 H56.6 M44 51 H56', '#cfc8bc', .7) + P('M46.4 39 C47.8 37.8 52.2 37.8 53.6 39 L52.8 42 L47.2 42Z', '#bfe6ff', 'opacity=".55"');
    // swivel laser cannons on the sides
    s += `<g transform="translate(27 52) rotate(-14)">${R(-1.2, -12, 2.4, 14, '#3a3e46', 'rx=".8"')}${R(-2, 0, 4, 4, '#5a5e66', 'rx="1"')}${C(0, -12, .8, '#ff6a5a')}</g><g transform="translate(73 52) rotate(14)">${R(-1.2, -12, 2.4, 14, '#3a3e46', 'rx=".8"')}${R(-2, 0, 4, 4, '#5a5e66', 'rx="1"')}${C(0, -12, .8, '#ff6a5a')}</g>`;
    // detail: lit leading edges, panel grid, vents, hull markings, nav lights, engine rings
    s += line('M50 10.6 L14.6 73.6', '#fff', .6, 'opacity=".7"') + line('M50 10.6 L85.4 73.6', '#fff', .4, 'opacity=".35"')
      + line('M40 36 L46 36 M54 36 L60 36 M35 46 L42 46 M58 46 L65 46', '#8a5048', .4) + line('M24 70 L44 70 M56 70 L76 70', '#cfc8bc', .4)
      + [44.6, 47.2, 49.8, 52.4, 55].map((x) => R(x - .4, 58, .8, 3.4, '#5a544c')).join('') + R(46, 66, 8, 2.4, '#3a3632', 'rx=".6"')
      + `<text x="63" y="70" font-size="3.2" font-family="monospace" fill="#5a2a1c" opacity=".7">RZ-1</text>`
      + C(14.6, 73.4, .8, '#ff5a4a', 'style="filter:drop-shadow(0 0 2px #ff5a4a)"') + C(85.4, 73.4, .8, '#5aff8a', 'style="filter:drop-shadow(0 0 2px #5aff8a)"')
      + [33, 67].map((x) => `${E(x, 89, 5, 2, 'none', 'stroke="#2a2622" stroke-width=".6"')}${E(x, 89, 3.4, 1.3, '#fff8e0')}`).join('')
      + line('M16 71 L19 71 M84 71 L81 71', '#fff', .6, 'opacity=".6"');
    return s;
  };

  // ===================== Y-WING v2: cleaner (no loose pipes, no prongs over the cockpit) =====================
  A.ywing = () => {
    const [hull, d1] = LG([[0, '#eef0f2'], [0.55, '#c4cad0'], [1, '#868e98']], 0, 0, 1, 1);
    const gold = '#f0b62a';
    let s = space(41, false) + d1;
    const nac = (x) => P(`M${x - 6} 50 L${x + 6} 50 L${x + 6} 88 Q${x} 92 ${x - 6} 88Z`, hull) + shade(`M${x} 50 L${x + 6} 50 L${x + 6} 88 Q${x + 3} 91 ${x} 91Z`, .22)
      + R(x - 6, 54, 12, 3.4, gold) + R(x - 6, 80, 12, 2.4, gold) + [64, 72].map((y) => line(`M${x - 5} ${y} H${x + 5}`, '#6a737e', .5)).join('')
      + P(`M${x - 6} 50 Q${x} 44 ${x + 6} 50Z`, '#9aa3ad') + C(x, 47.6, 1.6, '#3a4048');
    s += nac(20) + nac(80) + `<g style="filter:drop-shadow(0 0 3px #ff8a4a) drop-shadow(0 0 7px #ff6a2a)">${E(20, 90, 5, 2, '#ffd2a8')}${E(80, 90, 5, 2, '#ffd2a8')}</g>`;
    s += R(24, 58, 52, 7, hull) + shade('M24 61.5 H76 V65 H24Z', .2) + line('M26 61.5 H74', '#6a737e', .5);
    // spine: a solid frame with plating panels instead of loose pipes
    s += P('M44 34 L56 34 L57 82 L43 82Z', '#5a626c') + P('M45.6 36 L54.4 36 L55 80 L45 80Z', '#7a828c') + [42, 50, 68, 74].map((y) => R(46.4, y, 7.2, 4.6, '#9aa3ad', 'rx=".6"')).join('') + R(48, 58, 4, 6, gold);
    // cockpit section, gold stripes, a small turret (no prongs)
    s += P('M41 34 L59 34 L58 14 Q50 6 42 14Z', hull) + shade('M50 8 Q55 10 58 14 L59 34 L50 34Z', .18)
      + R(41.4, 26, 17.2, 2.6, gold) + R(41.6, 30, 16.8, 1.8, gold)
      + P('M45 12.6 Q50 9 55 12.6 L54 18 L46 18Z', '#1a2638') + P('M46.6 12.6 Q50 10.4 53.4 12.6 L52.8 14.6 L47.2 14.6Z', '#9ad0ff', 'opacity=".5"')
      + C(50, 22, 2.4, '#5a6470') + C(50, 22, 1, '#3a4048');
    return s;
  };

  // ===================== FANG FIGHTER v2 (Mandalorian Fang fighter from Rebels / The Mandalorian / Ahsoka) =====================
  A.fang = () => {
    const [hull, d1] = LG([[0, '#f4f6f8'], [0.6, '#d2d7dd'], [1, '#9aa2ac']], 0, 0, 1, 1);
    const [slate, d2] = LG([[0, '#6d82a0'], [1, '#3e4f68']], 0, 0, 1, 1);
    const [dark, d3] = LG([[0, '#4a5462'], [1, '#262c36']], 0, 0, 0, 1);
    const org = '#e8742a';
    let s = shipBg(57, ['#ffd8a8', '#c4703a', '#3a1a0c'], 1) + d1 + d2 + d3;
    // engine glow behind
    
    // one side: the tall forward blade, the wide lower wing ("foot"), and the strut to the body
    const side = (k) => { const x = (v) => (50 + (v - 50) * k).toFixed(2); const M = (pts) => 'M' + pts.map(([a, b]) => `${x(a)} ${b}`).join(' L') + 'Z';
      let o = P(M([[17, 6], [27, 13], [31, 60], [24, 64], [16, 60]]), hull) + P(M([[19.6, 16], [26, 20], [28.6, 54], [21, 56]]), slate)
        + P(M([[17, 6], [22.6, 9.4], [21.4, 11]]), org) + P(M([[27, 13], [31, 60], [29, 61], [25.4, 14]]), '#000', 'opacity=".12"');
      o += P(M([[31, 56], [41, 60], [41, 86], [30, 93], [7, 86], [5, 66], [17, 58]]), hull) + P(M([[8, 69], [17, 63], [18, 84], [9, 82]]), slate) + P(M([[21, 63], [29, 61], [30, 88], [21, 89]]), slate)
        + P(M([[31.6, 64], [38.6, 66], [38.6, 84], [32, 88]]), dark) + line(`M${x(8)} 86 L${x(30)} 93`, '#8a939d', .5) + P(M([[5, 66], [10, 63], [10.8, 65.6], [6, 68.4]]), org);
      return o; };
    s += side(1) + side(-1);
    // central body: nose, the long framed canopy, and the rounded engine block at the back
    s += P('M50 14 C54 14 56.4 18 56.6 24 L58.6 62 L41.4 62 L43.4 24 C43.6 18 46 14 50 14Z', hull) + shade('M50 14 C54 14 56.4 18 56.6 24 L58.6 62 L50 62Z', .14)
      + P('M50 18 C52.8 18 54.4 21 54.6 25 L55.6 46 L44.4 46 L45.4 25 C45.6 21 47.2 18 50 18Z', '#1a2230') + line('M50 18 V46 M45.2 28 H54.8 M44.8 36 H55.2 M47 20 L45 46 M53 20 L55 46', '#a8b0ba', .7)
      + P('M47.6 21 C48.4 19.8 51.6 19.8 52.4 21 L52 25 L48 25Z', '#9ad0ff', 'opacity=".45"')
      + P('M41 60 L59 60 L61 82 C61 90 56 94 50 94 C44 94 39 90 39 82Z', hull) + shade('M50 60 L59 60 L61 82 C61 90 56 94 50 94Z', .16)
      + [68, 75, 82, 88].map((y) => line(`M${y < 80 ? 40.4 : 39.6} ${y} Q50 ${y + 2} ${y < 80 ? 59.6 : 60.4} ${y}`, '#8a939d', .6)).join('')
      + R(46, 50, 8, 8, dark, 'rx="1.4"') + `<g transform="translate(50 54)">${myth(.55, '#e8742a')}</g>` + R(43.6, 46.6, 12.8, 1.6, org);
    // engine nozzles fixed to the back of the engine block and the wing roots, with the glow coming out of them
    s += [[44, 91], [50, 92.4], [56, 91]].map(([x, y]) => R(x - 2.6, y - 1, 5.2, 4, '#4a5462', 'rx="1.2"') + E(x, y + 3, 2.4, 1.1, '#2a2e36')).join('') + [[33, 88], [67, 88]].map(([x, y]) => R(x - 2.4, y - 1, 4.8, 4.4, '#4a5462', 'rx="1.2"') + E(x, y + 3.4, 2.2, 1, '#2a2e36')).join('')
      + `<g style="filter:drop-shadow(0 0 3px #ff9a4a) drop-shadow(0 0 8px #ff7a2a)">${[[44, 94.2], [50, 95.6], [56, 94.2], [33, 91.6], [67, 91.6]].map(([x, y]) => E(x, y, 2, 1, '#ffe8c8') + P(`M${x - 1.8} ${y} L${x} ${y + 6} L${x + 1.8} ${y}Z`, '#ffb070', 'opacity=".6"')).join('')}</g>`;
    // detail: lit edges, panel seams, greebles, nav lights, cockpit shine
    for (const k of [1, -1]) { const x = (v) => (50 + (v - 50) * k).toFixed(2);
      s += line(`M${x(17.4)} 7 L${x(16.4)} 58`, '#fff', .6, 'opacity=".7"') + line(`M${x(20)} 30 L${x(27.6)} 28 M${x(20.6)} 42 L${x(28.2)} 40`, '#8a939d', .4)
        + [[10, 76], [13, 79], [24, 80], [27, 84]].map(([a, b]) => R(Math.min(+x(a), +x(a + 2)), b, 2, 1.4, '#7a838e')).join('')
        + line(`M${x(5.4)} 67 L${x(7.4)} 85`, '#fff', .5, 'opacity=".55"') + C(+x(17.6), 8.6, .8, k > 0 ? '#ff5a4a' : '#5aff8a', `style="filter:drop-shadow(0 0 2px ${k > 0 ? '#ff5a4a' : '#5aff8a'})"`)
        + line(`M${x(33)} 58 L${x(41)} 61`, '#5a636e', .6) + R(Math.min(+x(31), +x(35)), 70, 4, 1.2, '#e8742a'); }
    s += line('M45 17 Q50 14 55 17', '#fff', .7, 'opacity=".7"') + line('M44 60 H56', '#8a939d', .5) + [52, 55].map((y) => R(44, y, 1.4, 1.4, '#7a838e') + R(54.6, y, 1.4, 1.4, '#7a838e')).join('')
      + E(48, 22, 1.2, 3, '#fff', 'opacity=".35"') + C(50, 62.4, .8, '#ffd27a');
    return s;
  };

  // ===================== KRAYT SKULL v2 =====================
  const crestBg = (c) => P('M50 4 L90 18 L86 62 Q80 84 50 96 Q20 84 14 62 L10 18Z', '#0c1424', `stroke="${c}" stroke-width="3"`);
  A.krayt = () => { const bone = '#ece0c2'; const boneD = '#bfae86';
    return crestBg('#e0c890')
      // long dragon skull seen from the front-top: horned crown, deep sockets, long snout with teeth
      + P('M30 30 L22 16 L34 26Z M70 30 L78 16 L66 26Z', boneD) + P('M36 24 L33 12 L41 22Z M64 24 L67 12 L59 22Z', bone)
      + P('M28 34 Q50 18 72 34 L66 52 Q60 62 58 78 Q50 84 42 78 Q40 62 34 52Z', bone) + P('M50 22 Q62 24 72 34 L66 52 Q60 62 58 78 Q54 81 50 82Z', '#000', 'opacity=".1"')
      + P('M34 38 Q40 34 46 40 Q42 48 36 46Z', '#0c1424') + P('M66 38 Q60 34 54 40 Q58 48 64 46Z', '#0c1424') + C(39.6, 41.6, 1.2, '#ffd23f', 'opacity=".75"') + C(60.4, 41.6, 1.2, '#ffd23f', 'opacity=".75"')
      + line('M50 30 V60', boneD, 1) + E(47, 70, 1.4, 2.4, '#0c1424') + E(53, 70, 1.4, 2.4, '#0c1424')
      + [42.6, 45.6, 54.4, 57.4].map((x) => P(`M${x - 1} 76 L${x} 81 L${x + 1} 76Z`, '#fffaf0')).join('') + line('M36 50 Q42 56 44 64 M64 50 Q58 56 56 64', boneD, .9); };

  // ===================== ANIMATED GUILD BANNERS v2 (400 x 100) =====================
  A.BAN = {
    blizzard: ['Hoth Blizzard', () => { const r = rnd(3); const [g, gd] = LG([[0, '#c6dcee'], [1, '#7a98b6']]); let o = gd + R(0, 0, 400, 100, g);
      o += P('M0 58 L40 40 L80 52 L120 30 L170 50 L220 36 L270 52 L320 34 L360 48 L400 40 L400 100 L0 100Z', '#dfeaf4') + P('M0 70 L60 56 L130 66 L200 54 L280 66 L340 56 L400 64 L400 100 L0 100Z', '#f2f8fc');
      // shield generator and trenches
      o += `<g transform="translate(60 62)">${R(-3, -26, 6, 26, '#8a96a2')}${E(0, -27, 10, 3, '#9aa6b2')}${E(0, -27, 6, 1.6, '#6a7682')}</g>` + P('M0 80 L400 76 L400 82 L0 86Z', '#c4d4e2') + [40, 110, 180].map((x) => R(x, 74, 14, 5, '#8a96a2', 'rx="1"')).join('');
      // an AT-AT: head, body, four jointed legs
      const atat = (x, y, sc) => `<g transform="translate(${x} ${y}) scale(${sc})">${R(-26, -30, 52, 18, '#8e98a2', 'rx="4"')}${R(-24, -30, 48, 5, '#a8b2bc', 'rx="3"')}${line('M-26 -22 H26', '#6a7480', .8)}${R(26, -27, 6, 6, '#7a8490')}${P('M31 -30 L46 -28 L48 -18 L44 -14 L31 -16Z', '#8e98a2')}${R(43, -22, 6, 2, '#3a4048')}${C(46, -17, 1, '#ff5a3a')}${[-20, -9, 9, 20].map((lx) => `${line(`M${lx} -12 L${lx - 2} 6 L${lx} 24`, '#7a848e', 4.2)}${C(lx - 2, 6, 2.4, '#9aa4ae')}${R(lx - 4, 23, 8, 3, '#6a7480', 'rx="1"')}`).join('')}</g>`;
      o += atat(300, 64, 1) + atat(196, 60, .55);
      // snowspeeder streaking past
      o += `<g><animateTransform attributeName="transform" type="translate" values="-60 0;460 -10" dur="7s" repeatCount="indefinite"/><g transform="translate(0 34)">${P('M0 0 L22 -2 L26 1 L22 4 L0 3Z', '#e8ecf0')}${R(2, -1, 6, 4, '#ff7a3a')}${E(18, 0.6, 3, 1.4, '#2a3a52')}${line('M-14 1 H0', '#ffffff', .8, 'opacity=".5"')}</g></g>`;
      // falling snow
      o += `<g>${Array.from({ length: 70 }, () => C((r() * 400).toFixed(1), (r() * 100).toFixed(1), (0.6 + r() * 1.4).toFixed(1), '#fff', `opacity="${(0.5 + r() * 0.5).toFixed(2)}"`)).join('')}<animateTransform attributeName="transform" type="translate" values="0 -20;-14 20" dur="3s" repeatCount="indefinite"/></g>`; return o; }],
    lava: ['Mustafar Lava', () => { const [g, gd] = LG([[0, '#1a0604'], [0.55, '#4a1008'], [1, '#8a2a0c']]); let o = gd + R(0, 0, 400, 100, g);
      // volcano with a lava stream pouring from the crater, and the mining collector on stilts
      o += P('M150 100 L210 22 L230 22 L290 100Z', '#140604') + E(220, 22, 12, 3, '#ff7a1a') + `<g style="filter:drop-shadow(0 0 6px #ff6a1a)">${P('M216 22 Q212 46 222 62 Q228 78 220 100 L232 100 Q238 78 230 60 Q222 44 226 22Z', '#ff7a1a')}${P('M219 24 Q217 46 225 62 Q230 78 225 100 L228 100 Q233 78 227 60 Q221 44 223 24Z', '#ffd23f')}</g>`;
      o += P('M0 100 L0 52 L40 40 L70 56 L110 46 L140 100Z', '#1e0a06') + P('M300 100 L330 44 L370 54 L400 38 L400 100Z', '#1e0a06');
      // lava falls off the cliffs into the river
      o += [[60, 50], [356, 50]].map(([x, y]) => `<g style="filter:drop-shadow(0 0 5px #ff6a1a)">${P(`M${x - 3} ${y} Q${x - 4} ${y + 18} ${x - 2} 86 L${x + 4} 86 Q${x + 4} ${y + 18} ${x + 3} ${y}Z`, '#ff8a2a')}<animate attributeName="opacity" values="1;.75;1" dur="1.6s" repeatCount="indefinite"/></g>`).join('');
      o += `<g transform="translate(110 70)">${R(-2, -10, 3, 18, '#2a2a30')}${R(16, -10, 3, 18, '#2a2a30')}${R(-6, -22, 30, 12, '#3a3a42', 'rx="2"')}${R(-2, -19, 6, 3, '#ffb84a')}${R(8, -19, 6, 3, '#ffb84a')}</g>`;
      o += P('M0 84 Q60 76 120 86 T240 82 T400 84 L400 100 L0 100Z', '#ff7a1a') + P('M0 90 Q70 84 140 92 T280 88 T400 90 L400 100 L0 100Z', '#ffd23f', 'opacity=".85"');
      o += `<g>${[40, 140, 260, 330].map((x, i) => C(x, 88, 1.4, '#fff4c8')).join('')}<animate attributeName="opacity" values="1;.2;1" dur="1.2s" repeatCount="indefinite"/></g>`;
      o += `<g>${Array.from({ length: 16 }, (_, i) => C(20 + i * 24, 70 - (i % 4) * 9, 0.9, '#ffb84a', 'opacity=".8"')).join('')}<animateTransform attributeName="transform" type="translate" values="0 10;6 -40" dur="4s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="4s" repeatCount="indefinite"/></g>`; return o; }],
    kyber: ['Kyber Caves', () => { const [g, gd] = LG([[0, '#060814'], [1, '#141a36']]); let o = gd + R(0, 0, 400, 100, g); const r = rnd(9);
      for (let i = 0; i < 16; i++) { const x = 10 + i * 25 + r() * 8, h = 20 + r() * 40, c = ['#5fd8ff', '#b8a8ff', '#4ade80', '#ff5a6a'][i % 4]; o += `<g style="filter:drop-shadow(0 0 4px ${c})">${P(`M${x - 5} 100 L${x - 2} ${100 - h} L${x + 1} ${100 - h - 6} L${x + 5} 100Z`, c, 'opacity=".85"')}${P(`M${x - 1} ${100 - h} L${x + 1} ${100 - h - 6} L${x + 2} 100 L${x} 100Z`, '#fff', 'opacity=".45"')}${flick((1.6 + r() * 2.4).toFixed(2), 0.45, (r() * 2).toFixed(2))}</g>`; }
      return o + P('M0 0 L400 0 L400 14 Q300 26 200 12 T0 16Z', '#03040a'); }],
    trench: ['Trench Run', () => { let o = R(0, 0, 400, 100, '#05060c');
      o += P('M0 0 L400 0 L250 48 L150 48Z', '#1a1d24') + P('M0 100 L400 100 L250 52 L150 52Z', '#2a2e36') + P('M0 0 L150 48 L150 52 L0 100Z', '#22262e') + P('M400 0 L250 48 L250 52 L400 100Z', '#1c2028') + R(150, 48, 100, 4, '#0a0c10');
      // greebles, battlements and turrets along the walls
      for (let i = 1; i < 8; i++) { const t = i / 8; const t2 = t * t; const xl = 150 - 150 * t2, xr = 250 + 150 * t2, yt = 48 - 48 * t2, yb = 52 + 48 * t2; o += line(`M${xl} ${yt} V${yb}`, '#3a3e48', .8) + line(`M${xr} ${yt} V${yb}`, '#3a3e48', .8); const w = 6 * t2 + 1; o += R(xl - w, (yt + yb) / 2 - w, w * 1.4, w * 2, '#3a3f4a') + R(xr - w * 0.4, (yt + yb) / 2 - w, w * 1.4, w * 2, '#3a3f4a'); }
      o += [[22, 30, 9], [378, 30, 9], [80, 22, 5], [320, 22, 5]].map(([x, y, s2]) => `<g transform="translate(${x} ${y})">${R(-s2, -s2 / 2, s2 * 2, s2, '#4a505c')}${C(0, -s2 / 2, s2 * .6, '#5a606c')}${line(`M0 ${-s2 / 2} L${x < 200 ? s2 * 1.6 : -s2 * 1.6} ${-s2 * 1.2}`, '#2a2e36', s2 * .3)}</g>`).join('');
      o += `<g style="filter:drop-shadow(0 0 3px #ff5a3a)">${line('M40 26 L110 44', '#ff6a4a', 1.4)}<animate attributeName="opacity" values="0;1;0;0" dur="1.4s" repeatCount="indefinite"/></g><g style="filter:drop-shadow(0 0 3px #4ade80)">${line('M186 66 L196 56', '#7aff9a', 1.6)}${line('M214 66 L204 56', '#7aff9a', 1.6)}<animate attributeName="opacity" values="1;0;1" dur=".9s" repeatCount="indefinite"/></g>`;
      // an X-wing flying the trench, seen from behind: fuselage, four wings in attack position, engine glow
      o += `<g transform="translate(200 72)">${P('M-3 -6 L3 -6 L4 4 L-4 4Z', '#c9d0d8')}${R(-2, -8, 4, 3, '#2a3a52')}${[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => `${line(`M${sx * 3} ${sy * 1.5} L${sx * 24} ${sy * 9}`, '#d8dee4', 2.2)}${line(`M${sx * 8} ${sy * 3.4} L${sx * 22} ${sy * 8.4}`, '#c84a3a', .8)}${R(sx * 24 - 1, sy * 9 - 1, 2, 2, '#6a737e')}${C(sx * 4, sy * 2.6, 1.6, '#ff8a6a', 'style="filter:drop-shadow(0 0 2px #ff6a4a)"')}`).join('')}</g>`; return o; }],
    endor: ['Endor Night', () => { const [g, gd] = LG([[0, '#081422'], [1, '#10281c']]); let o = gd + R(0, 0, 400, 100, g) + C(340, 22, 10, '#e8f0ff', 'opacity=".8"') + C(300, 14, 3, '#cfd8e8', 'opacity=".5"'); const r = rnd(5);
      // far tree line, then big trunks with bark, a few ferns, an Ewok hut on a platform
      for (let i = 0; i < 30; i++) { const x = i * 14 + r() * 6; o += R(x, 20 + r() * 20, 5 + r() * 3, 100, '#0e1e16', 'opacity=".9"'); }
      for (let i = 0; i < 12; i++) { const x = i * 36 + r() * 10, w = 12 + r() * 8; o += R(x, 0, w, 100, '#24180e') + line(`M${x + w * .3} 6 V96 M${x + w * .7} 14 V90`, '#3a2816', .8) + R(x, 0, 2, 100, '#3a2a18', 'opacity=".6"'); }
      o += `<g transform="translate(250 44)">${R(-22, 6, 44, 3, '#4a3420')}${P('M-12 6 L-12 -6 L0 -14 L12 -6 L12 6Z', '#5a3e22')}${R(-3, -2, 6, 8, '#ffb84a', 'opacity=".75"')}${line('M-22 9 L-30 40 M22 9 L30 40', '#4a3420', 1.4)}</g>`;
      o += P('M0 86 Q100 78 200 88 T400 84 L400 100 L0 100Z', '#0a1a0e') + [30, 120, 210, 330].map((x) => P(`M${x} 90 Q${x - 6} 80 ${x - 12} 78 M${x} 90 Q${x + 6} 80 ${x + 12} 78 M${x} 90 Q${x} 80 ${x + 2} 74`, 'none', 'stroke="#1e4a26" stroke-width="2"')).join('');
      for (let i = 0; i < 18; i++) { const x = 15 + r() * 370, y = 30 + r() * 52; o += `<g style="filter:drop-shadow(0 0 4px #ffd27a)">${C(x, y, 1.6, '#ffe6a0')}${flick((1 + r() * 2).toFixed(2), 0.1, (r() * 2).toFixed(2))}<animateTransform attributeName="transform" type="translate" values="0 0;${(r() * 8 - 4).toFixed(1)} ${(r() * 6 - 3).toFixed(1)};0 0" dur="${(3 + r() * 3).toFixed(1)}s" repeatCount="indefinite"/></g>`; }
      return o; }],
    coruscant: ['Coruscant Traffic', () => { const [g, gd] = LG([[0, '#160c34'], [0.6, '#5a2a6a'], [1, '#ff8a5a']]); let o = gd + R(0, 0, 400, 100, g); const r = rnd(7);
      // far skyline, then near towers with lit windows, spires and landing pads
      for (let i = 0; i < 40; i++) { const x = i * 10, h = 30 + r() * 40; o += R(x, 100 - h, 9, h, '#2a1640', 'opacity=".8"'); }
      for (let i = 0; i < 22; i++) { const x = i * 18 + r() * 4, h = 40 + r() * 54, w = 12 + r() * 6; o += R(x, 100 - h, w, h, '#120a22') + R(x + w / 2 - 0.6, 100 - h - 8, 1.2, 8, '#120a22');
        for (let wy = 100 - h + 4; wy < 98; wy += 5) for (let wx = x + 2; wx < x + w - 2; wx += 3.4) if (r() < 0.35) o += R(wx, wy, 1.6, 1.6, r() < 0.5 ? '#ffd27a' : '#9ad0ff', `opacity="${(0.5 + r() * 0.5).toFixed(2)}"`);
        if (r() < .25) o += R(x - 4, 100 - h * .6, w + 8, 2, '#3a2a5a'); }
      // traffic lanes: streams of speeders gliding in both directions
      for (let k = 0; k < 4; k++) { const y = 22 + k * 13; const dir = k % 2 ? -1 : 1; let lane = ''; for (let i = 0; i < 9; i++) { const x = i * 48 + (k * 17) % 48; lane += `<g transform="translate(${x} ${y})">${R(0, 0, 7, 2.2, '#c8ccd4', 'rx="1"')}${R(dir > 0 ? 7 : -3, 0.4, 3, 1.4, dir > 0 ? '#fff2c8' : '#ff5a6a')}</g>`; }
        o += `<g>${lane}<animateTransform attributeName="transform" type="translate" values="${dir > 0 ? '-48 0;0 0' : '0 0;-48 0'}" dur="${2 + k * 0.6}s" repeatCount="indefinite"/></g>`; }
      return o; }],
  };
  root.Art6 = A;
})(window);

// Round 7: neck fixes for existing cards. Finds the head (the first drawn shape that sits high and
// central), and slots a neck in just before it, so it sits behind the head and in front of the body.
(function (root) {
  const NS = 'http://www.w3.org/2000/svg';
  const STYLE = {
    glove: { c: '#15171c', rib: '#2c3038', w: 15 },
    ewok: { c: '#7b5433', rib: '#6a4426', w: 22 },
    red: { c: '#16181c', rib: '#3a1a1c', w: 15 },
  };
  root.Neck7 = (svgStr, opt = {}) => {
    const S = STYLE[opt.style || 'glove']; const host = document.createElement('div'); host.style.cssText = 'position:fixed;left:-9999px;top:0;width:100px;height:100px';
    host.innerHTML = svgStr; document.body.appendChild(host); const svg = host.querySelector('svg'); svg.setAttribute('width', '100'); svg.setAttribute('height', '100');
    const kids = [...svg.children].filter((n) => n.tagName !== 'defs' && n.tagName !== 'style');
    let head = null; let hb = null;
    for (const n of kids) { let b; try { b = n.getBBox(); } catch (e) { continue; } const cx = b.x + b.width / 2;
      if (b.width > 8 && b.width < 46 && b.height > 10 && b.y < 40 && b.y + b.height < 72 && cx > 36 && cx < 64) { head = n; hb = b; break; } }
    if (!head) { host.remove(); return svgStr; }
    const cx = opt.cx != null ? opt.cx : hb.x + hb.width / 2; const top = (opt.top != null ? opt.top : hb.y + hb.height - 6); const bot = opt.bot != null ? opt.bot : Math.min(100, top + (opt.len || 16)); const w = opt.w || S.w;
    const g = document.createElementNS(NS, 'g'); let h = `<path d="M${cx - w / 2} ${top} L${cx + w / 2} ${top} L${cx + w / 2 + 1.6} ${bot} L${cx - w / 2 - 1.6} ${bot}Z" fill="${S.c}"/>`
      + `<path d="M${cx} ${top} L${cx + w / 2} ${top} L${cx + w / 2 + 1.6} ${bot} L${cx} ${bot}Z" fill="#000" opacity=".22"/>`;
    if (S.fur) h += [0, 1, 2, 3, 4, 5].map((i) => `<path d="M${cx - w / 2 - 2 + i * (w + 4) / 5} ${bot - 1} l1.6 -5 l1.6 5z" fill="${S.rib}"/>`).join('');
    else for (let y = top + 4; y < bot - 1; y += 3.4) h += `<path d="M${cx - w / 2 + .4} ${y} Q${cx} ${y + 1} ${cx + w / 2 - .4} ${y}" stroke="${S.rib}" stroke-width=".7" fill="none"/>`;
    if (opt.collar) h += `<path d="M${cx - w / 2 - 5} ${bot - 1} Q${cx} ${bot - 4} ${cx + w / 2 + 5} ${bot - 1} L${cx + w / 2 + 4} ${bot + 2.4} Q${cx} ${bot - 0.6} ${cx - w / 2 - 4} ${bot + 2.4}Z" fill="${opt.collar}"/>`;
    g.innerHTML = h; svg.insertBefore(g, head);
    if (opt.lift) { // raise the head a little so the neck shows
      let n = head; const t = `translate(0 ${-opt.lift})`; const grp = document.createElementNS(NS, 'g'); grp.setAttribute('transform', t); const rest = []; while (n) { rest.push(n); n = n.nextElementSibling; }
      rest.filter((x) => !(opt.keepLast && rest.indexOf(x) >= rest.length - opt.keepLast)).forEach((x) => grp.appendChild(x)); svg.insertBefore(grp, opt.keepLast ? rest[rest.length - opt.keepLast] : null);
    }
    const out = svg.outerHTML; host.remove(); return out;
  };
})(window);
(function (root) {
  const Art = root.Art; const { P, E, C, R, L, shade, SCENES } = Art.kit;
  let gid = 0; const pre = 'a7' + Math.floor(Math.random() * 1e4).toString(36);
  const LG = (stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => { const id = pre + (++gid); return [`url(#${id})`, `<defs><linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient></defs>`]; };
  const RG = (stops, cx = .5, cy = .5, r = .5) => { const id = pre + (++gid); return [`url(#${id})`, `<defs><radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient></defs>`]; };
  const hl = (d, o = 0.2) => P(d, '#fff', `opacity="${o}"`);
  const st = 'stroke-linecap="round" stroke-linejoin="round"';
  const line = (d, c, w, extra = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" ${st} ${extra}/>`;
  const A = {};
  // Savage: real eyes (yellow iris, dark pupil, a glint) with just a soft glow
  A.savage = () => { const s = root.Art6.savage(); const i = s.indexOf('<g style="filter:drop-shadow(0 0 2px #ffb030)'); if (i < 0) return s; const j = s.indexOf('</g>', i) + 4;
    const eye = (x) => E(x, 43.4, 2.5, 1.5, '#fff4d0') + C(x + 0.2, 43.5, 1.25, '#ffc22a') + C(x + 0.2, 43.5, 1.25, 'none', 'stroke="#c87a10" stroke-width=".35"') + C(x + 0.2, 43.5, .55, '#1a0a00') + C(x - 0.3, 43.0, .3, '#fff');
    return s.slice(0, i) + `<g style="filter:drop-shadow(0 0 1.4px rgba(255,190,60,.8))">${eye(43.2)}${eye(56.8)}</g>` + line('M40.6 41.6 Q43.4 40.2 46 41.8 M54 41.8 Q56.6 40.2 59.4 41.6', '#2a1a0a', .8) + s.slice(j); };
  // Mother Talzin: a proper crown, detailed hands full of green magick, a richer robe, lighter face lines
  A.talzin = () => {
    const [sk, skd] = RG([[0, '#fbf6f2'], [0.65, '#e2d8d2'], [1, '#a89c96']], .45, .35, .7);
    const [robe, rd] = LG([[0, '#7a1626'], [0.6, '#420c16'], [1, '#18040a']], 0, 0, 1, 1);
    const [crown, cd] = LG([[0, '#3a0a12'], [0.5, '#1a0408'], [1, '#0a0204']], 0, 0, 0, 1);
    const [mag, md] = RG([[0, '#eaffef'], [0.35, '#7affa0'], [1, '#1a8a3a', 0]], .5, .5, .5);
    let s = SCENES.dathomir() + skd + rd + cd + md;
    // mist
    s += E(20, 94, 26, 8, '#3a8a4a', 'opacity=".22"') + E(80, 96, 26, 8, '#3a8a4a', 'opacity=".22"');
    // crown: a solid arched headpiece rising behind her head, with a ring of thick horn-like points
    s += P('M26 44 C24 26 34 12 50 10 C66 12 76 26 74 44 C68 34 60 29 50 29 C40 29 32 34 26 44Z', crown, 'stroke="#8a1a22" stroke-width=".9"')
      + [[-58, 34], [-38, 38], [-18, 42], [0, 44], [18, 42], [38, 38], [58, 34]].map(([a, h]) => `<g transform="translate(50 36) rotate(${a})">${P(`M-3.4 -${h - 18} Q-1.2 -${h - 4} 0 -${h} Q1.2 -${h - 4} 3.4 -${h - 18}Z`, crown, 'stroke="#8a1a22" stroke-width=".6"')}</g>`).join('')
      + line('M30 40 C32 26 40 18 50 17 C60 18 68 26 70 40', '#a8242e', .8) + [[38, 22], [50, 18.4], [62, 22]].map(([x, y]) => C(x, y, 1.1, '#4ade80', 'style="filter:drop-shadow(0 0 2px #4ade80)"')).join('');
    // robe: layered, gold-trimmed, with Nightsister patterning
    s += P('M4 100 C8 80 22 70 38 67 L62 67 C78 70 92 80 96 100Z', robe) + shade('M50 67 L62 67 C78 70 92 80 96 100 L56 100Z', .25)
      + P('M32 70 C30 60 33 52 38 48 L42 66Z', '#4a0c16') + P('M68 70 C70 60 67 52 62 48 L58 66Z', '#2a060c') + line('M38 48 L42 66 M62 48 L58 66', '#c8a24a', .7)
      + P('M40 69 L50 98 L60 69 L56 68 L50 86 L44 68Z', '#2a060c') + line('M40 69 L50 98 L60 69', '#c8a24a', .9)
      + [[24, 84], [76, 84], [18, 94], [82, 94]].map(([x, y]) => `<g transform="translate(${x} ${y})">${P('M0 -3 L2 0 L0 3 L-2 0Z', 'none', 'stroke="#c8a24a" stroke-width=".5"')}${C(0, 0, .6, '#c8a24a')}</g>`).join('')
      + line('M12 90 Q26 80 40 78 M88 90 Q74 80 60 78', '#5a1420', 1.4) + [78, 84, 90].map((y) => C(50, y, .9, '#c8a24a')).join('');
    // neck and face (lighter markings)
    s += P('M45 56 L55 56 L56.4 70 L43.6 70Z', '#e2d8d2') + shade('M50 56 H55 L56.4 70 H50Z', .2);
    const head = 'M39 40 C39 30 43.6 25.6 50 25.6 C56.4 25.6 61 30 61 40 L60.6 47 C60 52 57.4 56 53.8 58.6 L51.6 60 C50.6 60.6 49.4 60.6 48.4 60 L46.2 58.6 C42.6 56 40 52 39.4 47Z';
    s += P(head, sk) + shade('M50 25.6 C56.4 25.6 61 30 61 40 L60.6 47 C60 52 57.4 56 53.8 58.6 L51.6 60 C50.6 60.6 50 60.6 50 60.6Z', .12)
      + line('M43.4 44.6 L43.8 50 M56.6 44.6 L56.2 50', '#5a1a22', .55) + line('M50 55.6 V59', '#5a1a22', .6)
      + P('M41.4 41.6 Q44 39.6 47 41.6 Q44 43.6 41.4 41.6Z', '#1a0406') + P('M53 41.6 Q56 39.6 58.6 41.6 Q56 43.6 53 41.6Z', '#1a0406') + C(44.2, 41.6, .9, '#c8d0c0') + C(55.8, 41.6, .9, '#c8d0c0')
      + line('M41.4 39.6 Q44 38.4 46.8 39.6 M53.2 39.6 Q56 38.4 58.6 39.6', '#5a1a22', .55)
      + P('M48.8 44 L51.2 44 L51.6 49 Q50 49.8 48.4 49Z', '#cfc4bd') + P('M46.4 52.6 Q50 51.4 53.6 52.6 Q50 54.4 46.4 52.6Z', '#6a0e18') + hl('M41.6 32 C43.6 28.4 46.6 27 50 26.8 L50 28.8 C47.2 29 44.8 30.4 43.2 33Z', .5)
      + P('M38.4 33.6 C42 29.6 46 28 50 28 C54 28 58 29.6 61.6 33.6 L60.4 35 C57 31.6 53.6 30.4 50 30.4 C46.4 30.4 43 31.6 39.6 35Z', '#1a0406') + C(50, 29.4, 1.8, '#4ade80', 'style="filter:drop-shadow(0 0 2px #4ade80) drop-shadow(0 0 5px #4ade80)"');
    // hands: palm, four long fingers with dark nails, a thumb, a cuff; green magick swirling above
    const hand = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k} 1)">${P('M-6 8 L-5 -1 Q0 -3.6 5 -1 L6 8Z', '#e2d8d2')}${R(-7, 6, 14, 5, '#5a1420', 'rx="1.2"')}${line('M-7 8 H7', '#c8a24a', .6)}`
      + [[-4.2, -9, -8], [-1.4, -11, -3], [1.4, -10.6, 3], [4, -8.4, 9]].map(([fx, h, a]) => `<g transform="translate(${fx} -1) rotate(${a})">${R(-1, h, 2, -h + 1, '#e2d8d2', 'rx="1"')}${R(-.8, h, 1.6, 1.6, '#2a0a10', 'rx=".6"')}</g>`).join('')
      + `<g transform="translate(-5.4 2) rotate(-50)">${R(-1, -5, 2, 6, '#e2d8d2', 'rx="1"')}</g>${line('M-3 2 Q0 3 3 2', '#b8aca4', .4)}</g>`;
    s += hand(18, 82, 1) + hand(82, 82, -1);
    const orb = (x) => `<g style="filter:drop-shadow(0 0 3px #4ade80) drop-shadow(0 0 9px #4ade80)">${C(x, 66, 8, mag)}${C(x, 66, 3, '#f2fff6')}`
      + `${line(`M${x - 6} 74 Q${x - 8} 66 ${x - 3} 60 Q${x + 4} 56 ${x + 7} 63`, '#9affb8', .7)}${line(`M${x + 6} 74 Q${x + 9} 68 ${x + 4} 61`, '#9affb8', .6)}`
      + [[-9, 58], [9, 57], [-4, 54], [6, 52]].map(([dx, yy]) => C(x + dx, yy, .7, '#cfffdc')).join('') + `<animate attributeName="opacity" values="1;.75;1" dur="2.2s" repeatCount="indefinite"/></g>`;
    s += orb(18) + orb(82);
    return s;
  };
  root.Art7 = A;
})(window);
(function (root) {
  const Art = root.Art; const { P, E, C, R, L } = Art.kit;
  let gid = 0; const pre = 'b7' + Math.floor(Math.random() * 1e4).toString(36);
  const LG = (stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => { const id = pre + (++gid); return [`url(#${id})`, `<defs><linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient></defs>`]; };
  const line = (d, c, w, extra = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const rnd = (seed) => { let x = seed; return () => ((x = (x * 9301 + 49297) % 233280) / 233280); };
  const flick = (dur, lo, begin) => `<animate attributeName="opacity" values="1;${lo};.9;${lo + .2};1" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>`;
  const B6 = root.Art6.BAN;
  const B = {};
  // Trench Run: the approved trench raid scene, flying forward down the trench
  B.trench = ['Trench Run', () => { const sc = root.Raid27Art.scenes.trench_f();
    return `<g><animateTransform attributeName="transform" type="scale" values="1;1.22" dur="3.2s" repeatCount="indefinite" additive="sum"/><svg x="-40" y="-60" width="480" height="270" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice">${sc}</svg></g>`
      .replace('<g><animateTransform', '<g transform="translate(200 50)"><g><animateTransform').replace('<svg x="-40" y="-60"', '<svg x="-240" y="-110"') + '</g>'
      + `<g style="filter:drop-shadow(0 0 3px #4ade80)" opacity="0">${line('M60 10 L170 48', '#7aff9a', 1.4)}${line('M340 12 L232 50', '#7aff9a', 1.4)}<animate attributeName="opacity" values="0;1;0;0;0" dur="1.6s" repeatCount="indefinite"/></g>`
      + `<g style="filter:drop-shadow(0 0 3px #ff5a3a)" opacity="0">${line('M200 96 L200 62', '#ff8a6a', 1.6)}<animate attributeName="opacity" values="0;0;1;0" dur="1.1s" repeatCount="indefinite"/></g>`; }];
  // Hoth: layered mountains, Echo Base's hangar mouth, ion cannon, trenches, two walkers, two speeders, snow
  B.blizzard = ['Hoth Blizzard', () => { const base = B6.blizzard[1](); const [sky, sd] = LG([[0, '#9fbfda'], [1, '#d8e8f4']]); const r = rnd(17);
    let back = sd + R(0, 0, 400, 100, sky) + P('M0 50 L30 30 L60 44 L100 20 L140 40 L180 24 L230 42 L280 18 L330 38 L370 26 L400 34 L400 70 L0 70Z', '#b8cee0') + P('M0 56 L50 40 L90 50 L150 34 L210 52 L260 38 L320 54 L380 40 L400 46 L400 74 L0 74Z', '#cddcea')
      + `<g transform="translate(30 58)">${P('M0 14 Q20 -6 40 14Z', '#8e9aa6')}${P('M8 14 Q20 2 32 14Z', '#2a3440')}${R(12, 10, 16, 4, '#ffd27a', 'opacity=".55"')}</g>`
      // the v-150 ion cannon: a stepped base dug into the snow, the big armoured ball with panel seams and vents, the barrel aimed skyward, its muzzle charging
      + `<g transform="translate(120 58)">${P('M-13 10 L-10 2 L10 2 L13 10Z', '#7a8692')}${P('M-10 2 L-8 -1 L8 -1 L10 2Z', '#8e9aa6')}${R(-14, 9, 28, 2.4, '#e8f0f8')}`
      + `${C(0, -6, 8, '#a8b4c0')}${P('M0 -14 A8 8 0 0 1 8 -6 L0 -6Z', '#8a96a2')}${P('M-8 -6 A8 8 0 0 0 0 2 L0 -6Z', '#8a96a2', 'opacity=".7"')}${C(0, -6, 8, 'none', 'stroke="#5a6470" stroke-width=".5"')}`
      + `${line('M-8 -6 H8 M0 -14 V2', '#6a7682', .45)}${line('M-5.6 -11.6 Q0 -13 5.6 -11.6 M-5.6 -0.4 Q0 1 5.6 -0.4', '#6a7682', .4)}${[-4, -2, 0, 2].map((x) => R(x - .4, -3.4, .8, 2.4, '#4a5460')).join('')}${C(-3, -9.4, 1.6, '#fff', 'opacity=".35"')}`
      + `<g transform="rotate(-28 0 -8)">${R(-1.6, -30, 3.2, 20, '#6a7682', 'rx=".8"')}${R(-2.2, -14, 4.4, 3, '#5a6470', 'rx=".6"')}${R(-2, -24, 4, 2, '#5a6470', 'rx=".6"')}${R(-2.6, -32, 5.2, 3.4, '#4a5460', 'rx="1"')}<g style="filter:drop-shadow(0 0 3px #7ad8ff)">${C(0, -32.6, 1.6, '#cfefff')}<animate attributeName="opacity" values=".3;1;.3" dur="2.4s" repeatCount="indefinite"/></g></g>`
      + `${R(10, 4, 5, 6, '#5a6470', 'rx=".6"')}${R(11, 5.2, 3, 1.2, '#ffd27a', 'opacity=".7"')}</g>`;
    for (let i = 0; i < 6; i++) back += E(150 + r() * 240, 64 + r() * 6, 10 + r() * 14, 2, '#e8f0f8', 'opacity=".7"');
    const peaks = P('M0 34 L24 16 L44 28 L70 8 L96 26 L120 14 L150 30 L180 30 L180 40 L0 40Z', '#e4eef6', 'opacity=".85"') + P('M230 32 L262 12 L290 26 L320 6 L352 24 L380 14 L400 22 L400 38 L230 38Z', '#e4eef6', 'opacity=".85"') + P('M62 14 L70 8 L78 14Z M312 10 L320 6 L328 10Z', '#ffffff');
    const front = back.replace(/^<defs>[\s\S]*?<\/defs><rect[^>]*\/>/, '').replace(/<path d="M0 50 L30 30[^>]*\/>/, '').replace(/<path d="M0 56 L50 40[^>]*\/>/, '');
    const at = base.indexOf('<g transform="translate(300 64)'); let s = at > 0 ? base.slice(0, at) + peaks + front + base.slice(at) : base + front;
    s += `<g><animateTransform attributeName="transform" type="translate" values="-80 0;480 8" dur="9s" begin="2s" repeatCount="indefinite"/><g transform="translate(0 46) scale(.8)">${P('M0 0 L22 -2 L26 1 L22 4 L0 3Z', '#e8ecf0')}${R(2, -1, 6, 4, '#ff7a3a')}${E(18, .6, 3, 1.4, '#2a3a52')}${line('M-14 1 H0', '#fff', .8, 'opacity=".5"')}</g></g>`;
    s += `<g style="filter:drop-shadow(0 0 2px #ff5a3a)" opacity="0">${line('M318 50 L360 46', '#ff7a5a', 1)}<animate attributeName="opacity" values="0;1;0;0;0;0" dur="2.2s" repeatCount="indefinite"/></g>`;
    return s; }];
  // Mustafar: lava falls pour from glowing caves in the cliffs and from the volcano into one river
  B.lava = ['Mustafar Lava', () => { const [g, gd] = LG([[0, '#1a0604'], [0.55, '#4a1008'], [1, '#8a2a0c']]); let o = gd + R(0, 0, 400, 100, g);
    o += P('M150 100 L206 22 L234 22 L290 100Z', '#140604') + E(220, 22, 14, 3.4, '#ff7a1a');
    const flow = (d, w) => `<g style="filter:drop-shadow(0 0 5px #ff6a1a)"><path d="${d}" stroke="#ff7a1a" stroke-width="${w}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#ffd23f" stroke-width="${w * .4}" fill="none" stroke-linecap="round" stroke-dasharray="6 9"><animate attributeName="stroke-dashoffset" values="0;-30" dur="1.6s" repeatCount="indefinite"/></path></g>`;
    o += flow('M220 24 Q214 44 222 60 Q230 76 222 92', 5);
    o += P('M0 100 L0 46 L30 36 L56 40 L74 58 L96 52 L120 100Z', '#1e0a06') + P('M300 100 L324 52 L350 40 L380 44 L400 34 L400 100Z', '#1e0a06');
    o += [[60, 46], [352, 46]].map(([x, y]) => `<g><ellipse cx="${x}" cy="${y}" rx="7" ry="4.6" fill="#2a0c04"/><ellipse cx="${x}" cy="${y + 1}" rx="5" ry="3" fill="#ff8a2a"><animate attributeName="opacity" values="1;.6;1" dur="1.4s" repeatCount="indefinite"/></ellipse></g>` + flow(`M${x} ${y + 3} Q${x + (x < 200 ? 6 : -6)} ${y + 18} ${x + (x < 200 ? 4 : -4)} 88`, 4.2)).join('');
    o += `<g transform="translate(110 70)">${R(-2, -10, 3, 18, '#2a2a30')}${R(16, -10, 3, 18, '#2a2a30')}${R(-6, -22, 30, 12, '#3a3a42', 'rx="2"')}${R(-2, -19, 6, 3, '#ffb84a')}${R(8, -19, 6, 3, '#ffb84a')}</g>`;
    o += P('M0 84 Q60 78 120 86 T240 82 T400 84 L400 100 L0 100Z', '#ff7a1a') + P('M0 90 Q70 84 140 92 T280 88 T400 90 L400 100 L0 100Z', '#ffd23f', 'opacity=".85"');
    o += `<g>${Array.from({ length: 16 }, (_, i) => C(20 + i * 24, 70 - (i % 4) * 9, 0.9, '#ffb84a', 'opacity=".8"')).join('')}<animateTransform attributeName="transform" type="translate" values="0 10;6 -40" dur="4s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="4s" repeatCount="indefinite"/></g>`; return o; }];
  // Kyber Caves: stronger, faster flicker and sparkles
  B.kyber = ['Kyber Caves', () => { const r = rnd(9); let o = B6.kyber[1]().replace(/values="1;0\.45;1;0\.725;1"/g, 'values="1;.15;.95;.4;1"');
    for (let i = 0; i < 14; i++) o += `<g>${C(20 + r() * 360, 40 + r() * 55, .9, '#ffffff')}${flick((0.6 + r()).toFixed(2), 0, (r() * 2).toFixed(2))}</g>`; return o; }];
  // Endor: an Ewok village: platforms and huts at several heights, rope bridges, ladders, lanterns, lots of fireflies
  B.endor = ['Endor Night', () => { const r = rnd(5); let o = B6.endor[1]();
    const hut = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${R(-16, 6, 32, 2.6, '#4a3420')}${P('M-10 6 L-10 -4 L0 -12 L10 -4 L10 6Z', '#5a3e22')}${P('M-12 -3 L0 -14 L12 -3Z', '#3a2814')}${R(-2.6, -1, 5.2, 7, '#ffb84a', 'opacity=".8"')}${line('M-16 8.6 L-20 30 M16 8.6 L20 30', '#3a2814', 1.2)}</g>`;
    o += hut(80, 38, .8) + hut(170, 26, .7) + hut(330, 34, .75) + hut(380, 52, .6) + hut(30, 56, .55);
    o += [[96, 44, 160, 32], [184, 32, 236, 50], [266, 50, 316, 40]].map(([x1, y1, x2, y2]) => line(`M${x1} ${y1} Q${(x1 + x2) / 2} ${Math.max(y1, y2) + 8} ${x2} ${y2}`, '#5a4028', 1.2) + line(`M${x1} ${y1 - 3} Q${(x1 + x2) / 2} ${Math.max(y1, y2) + 5} ${x2} ${y2 - 3}`, '#5a4028', .6)).join('');
    o += [[70, 50], [160, 36], [320, 44]].map(([x, y]) => line(`M${x} ${y} V${y + 30}`, '#4a3018', .9) + Array.from({ length: 6 }, (_, i) => line(`M${x - 2} ${y + 4 + i * 5} H${x + 2}`, '#4a3018', .6)).join('')).join('');
    o += [[110, 46], [200, 40], [290, 46], [350, 40]].map(([x, y]) => `<g style="filter:drop-shadow(0 0 4px #ffb84a)">${line(`M${x} ${y - 6} V${y}`, '#3a2814', .5)}${C(x, y + 1.4, 1.6, '#ffcf7a')}${flick((1.8 + r()).toFixed(2), .55, (r()).toFixed(2))}</g>`).join('');
    for (let i = 0; i < 30; i++) { const x = 10 + r() * 380, y = 20 + r() * 70; o += `<g style="filter:drop-shadow(0 0 4px #ffd27a)">${C(x, y, 1.3, '#ffe6a0')}${flick((0.8 + r() * 1.6).toFixed(2), 0, (r() * 2).toFixed(2))}<animateTransform attributeName="transform" type="translate" values="0 0;${(r() * 10 - 5).toFixed(1)} ${(r() * 8 - 4).toFixed(1)};0 0" dur="${(2.5 + r() * 3).toFixed(1)}s" repeatCount="indefinite"/></g>`; }
    return o; }];
  root.Art7.BAN = B;
})(window);
(function (root) {
  const Art = root.Art; const { P, E, C, R, L, shade } = Art.kit;
  let gid = 0; const pre = 'c7' + Math.floor(Math.random() * 1e4).toString(36);
  const LG = (stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => { const id = pre + (++gid); return [`url(#${id})`, `<defs><linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient></defs>`]; };
  const RG = (stops, cx = .5, cy = .5, r = .5) => { const id = pre + (++gid); return [`url(#${id})`, `<defs><radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient></defs>`]; };
  const hl = (d, o = .2) => P(d, '#fff', `opacity="${o}"`);
  const line = (d, c, w, extra = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  // Baylan Skoll on Peridea: grey-bearded dark Jedi in a long coat, his red-orange blade low and ready
  root.Art7.baylan = () => {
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
})(window);

// Round 8: five portraits redrawn so the neck grows out of the body (body, neck, collar, head in
// that order), with slimmer, proportionate shoulders in the approved Han Solo build.
(function (root) {
  const Art = root.Art; const { P, E, C, R, L, shade, SCENES } = Art.kit;
  let gid = 0; const pre = 'e8' + Math.floor(Math.random() * 1e4).toString(36);
  const LG = (stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => { const id = pre + (++gid); return [`url(#${id})`, `<defs><linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient></defs>`]; };
  const RG = (stops, cx = .5, cy = .5, r = .5) => { const id = pre + (++gid); return [`url(#${id})`, `<defs><radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient></defs>`]; };
  const line = (d, c, w, x = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const hl = (d, o = .18) => P(d, '#fff', `opacity="${o}"`);
  // The slim torso (Han Solo build): shoulders at x 22..78.
  const TORSO = 'M20 108 C20.4 88 23.4 73 30 67 Q34 62.4 42.6 61 L50 62.6 L57.4 61 Q66 62.4 70 67 C76.6 73 79.6 88 80 108Z';
  const torso = (c, sh = .22) => P(TORSO, c) + shade('M50 62.6 L57.4 61 Q66 62.4 70 67 C76.6 73 79.6 88 80 108 L50 108Z', sh);
  // A ribbed bodyglove neck that runs down under the collar.
  const neck = (x1, x2, y1, y2, c = '#16181d', rib = '#2c3039') => { let s = P(`M${x1} ${y1} L${x2} ${y1} L${x2 + 1.4} ${y2} L${x1 - 1.4} ${y2}Z`, c) + P(`M50 ${y1} L${x2} ${y1} L${x2 + 1.4} ${y2} L50 ${y2}Z`, '#000', 'opacity=".25"');
    for (let y = y1 + 2.6; y < y2 - 0.6; y += 2.6) s += line(`M${x1 + .4} ${y} Q50 ${y + 1} ${x2 - .4} ${y}`, rib, .7); return s; };
  const pistol = (x, y, rot, c = '#2a2d33') => `<g transform="translate(${x} ${y}) rotate(${rot})">${R(-3, -2.4, 17, 4.8, c, 'rx="1.4"')}${R(12, -1.4, 9, 2.8, c)}${R(13, -1.8, 1.4, 3.6, '#4a4e56')}${R(0, 2, 4.4, 8.6, c, 'rx="1.2" transform="rotate(14)"')}${R(2, -4.6, 9, 2.2, '#4a4e56', 'rx=".8"')}${line('M-1 -1 H10', '#5a5e68', .5)}</g>`;
  const A8 = root.Art8 = {};

  // ---------- Jango Fett: Kamino rain, slimmer, no helmet glint, more armour, neck into the gorget ----------
  A8.jango = () => {
    const [hm, hmd] = LG([[0, '#b8c6d2'], [0.45, '#8494a4'], [1, '#4a5664']], 0, 0, 1, 1); const [pl, pld] = LG([[0, '#aab6c2'], [1, '#5e6a78']], 0, 0, 1, 1);
    let s = hmd + pld + SCENES.kamino() + `<g stroke="#c8d6e4" stroke-width=".5" opacity=".35">${[6, 14, 27, 39, 61, 73, 86, 94].map((x, i) => `<path d="M${x} ${i * 7 % 30} l-3 14"/>`).join('')}</g>`;
    s += pistol(8, 96, -64) + `<g transform="translate(100 0) scale(-1 1)">${pistol(8, 96, -64)}</g>`;
    // flight suit, chest plates, pauldrons, belt
    s += torso('#3e4c5c') + P('M36 70 Q50 66 64 70 L62.6 84 Q50 87 37.4 84Z', pl) + line('M50 68 V85', '#4a5664', .7) + shade('M50 67.6 Q57 68 64 70 L62.6 84 Q56 86 50 86Z', .2)
      + P('M38 86 Q50 89 62 86 L61 92 Q50 95 39 92Z', '#7c8a98') + R(46.6, 88.6, 6.8, 3.6, '#c8a040', 'rx=".6"')
      + P('M22.6 74 C24 66.6 29 63.6 35 64.6 L36.4 74 C32 72 27 73 22.6 77Z', pl) + P('M77.4 74 C76 66.6 71 63.6 65 64.6 L63.6 74 C68 72 73 73 77.4 77Z', pl)
      + line('M25 70 Q30 67 35.4 68', '#4a5664', .6) + line('M75 70 Q70 67 64.6 68', '#4a5664', .6) + R(66, 76, 8, 10, '#2e3844', 'rx="1"') + R(67.4, 77.6, 2, 2, '#d04a3a') + R(70.4, 77.6, 2, 2, '#4ab0e0');
    // arms: flight-suit sleeves down to the blasters, silver vambraces with their buttons
    const arm = (m) => `<g transform="${m ? 'translate(100 0) scale(-1 1)' : ''}">${P('M21 74 C17 82 13 91 11 101 L23 101 C24 92 27 84 31 77 Z', '#3a4858')}${shade('M26 78 C24 86 23 93 23 101 L17 101 C19 92 22 84 26 78Z', .2)}${P('M10.6 90 L22.6 88.4 L22.4 98 L10 99.6Z', '#8e9cab')}${line('M11 92.6 L22.4 91', '#5e6a78', .5)}${R(13, 93.6, 2, 1.6, '#d04a3a')}${R(16, 93.2, 2, 1.6, '#4ab0e0')}${R(19, 92.8, 2, 1.6, '#e0b83a')}</g>`;
    s += arm(false) + arm(true);
    // neck runs under a raised gorget collar
    s += neck(44.4, 55.6, 52, 66) + P('M39 64.6 Q50 59.6 61 64.6 L60 68.4 Q50 64.4 40 68.4Z', '#6e7c8a') + line('M41 66 Q50 62.4 59 66', '#9aa8b6', .5);
    // helmet: blue-silver, blue crest stripe, T visor, breath slats, cheek plates, folded rangefinder
    s += P('M35 42 C35 25 42 18.6 50 18.6 C58 18.6 65 25 65 42 L64.4 55 C60.6 59.4 39.4 59.4 35.6 55Z', hm) + shade('M50 18.6 C58 18.6 65 25 65 42 L64.4 55 C62 57.6 56 58.8 50 58.8Z', .14)
      + P('M48.2 18.8 C49.4 18.6 50.6 18.6 51.8 18.8 L51.6 33.6 L48.4 33.6Z', '#3a6a9a') + P('M36.4 29 C40 24.6 44 23 46.6 23 L46.8 26 C43 26.6 39.6 28.4 36.6 32Z', '#3a6a9a') + P('M63.6 29 C60 24.6 56 23 53.4 23 L53.2 26 C57 26.6 60.4 28.4 63.4 32Z', '#3a6a9a')
      + P('M38.4 35.6 H61.6 V41.4 H53.8 V54.6 H46.2 V41.4 H38.4Z', '#0a0c10') + line('M38.6 41.2 H46', '#2a3a4a', .5)
      + P('M36 44 L45.4 45.6 L45.4 54.6 L37.4 53.4Z', '#7a8a98') + P('M64 44 L54.6 45.6 L54.6 54.6 L62.6 53.4Z', '#6a7a88') + [47.6, 50, 52.4].map((x) => line(`M${x} 55.6 V57.6`, '#3a4450', .6)).join('')
      + R(64, 32, 3.8, 16, '#56636f', 'rx="1"') + R(64.6, 29.6, 2.6, 3, '#3a4450') + C(65.9, 46, 1, '#d04a3a') + line('M36.4 47.6 L44 48.6 M55.6 48.6 L63.6 47.6', '#4a5664', .5);
    return s;
  };

  // ---------- Death Trooper: slim black armour, ribbed neck into the gorget, narrower helmet ----------
  A8.deathTrooper = () => {
    const [hm, hmd] = LG([[0, '#3a3e46'], [0.5, '#1e2026'], [1, '#0c0d10']], 0, 0, 1, 1);
    let s = hmd + SCENES.scarif();
    s += torso('#17191d', .3) + P('M34 70 Q50 65.6 66 70 L64.6 86 Q50 89 35.4 86Z', '#24272d') + [73, 77, 81].map((y) => line(`M37 ${y} Q50 ${y - 2.4} 63 ${y}`, '#0c0d10', .8)).join('')
      + P('M21 76 C22 68 27 63.6 34 64 L36 73 C30 72 25 74 21.6 80Z', '#202328') + line('M24 70 Q29 66.6 35 67.4', '#3a3e46', .6)
      + R(62, 74, 10, 12, '#0c0d10', 'rx="1.2"') + R(63.6, 76, 6.8, 2.4, '#2a2d33') + C(28, 84, 1.8, '#4ade80', 'style="filter:drop-shadow(0 0 2px #4ade80)"') + R(38, 88, 24, 4, '#0c0d10')
      + line('M50 66 V86', '#0c0d10', .7);
    s += neck(44, 56, 54, 67) + P('M38.6 65.6 Q50 60.6 61.4 65.6 L60.4 69.4 Q50 65.4 39.6 69.4Z', '#2a2d33');
    s += P('M35 41 C35 26 42.4 20.4 50 20.4 C57.6 20.4 65 26 65 41 L66 55 C62 62.6 57 64.6 50 64.6 C43 64.6 38 62.6 34 55Z', hm)
      + shade('M50 20.4 C57.6 20.4 65 26 65 41 L66 55 C62 62.6 57 64.6 50 64.6Z', .2) + line('M36.4 33 Q50 29 63.6 33', '#3a3e46', 1.1)
      + `<g style="filter:drop-shadow(0 0 1.5px #4ade80)">${P('M38.6 39.6 C38.6 35.8 46.4 35.8 46.4 39.6 L45.6 46.4 C42.8 47.8 39.8 46.4 38.6 39.6Z', '#1a3a26')}${P('M61.4 39.6 C61.4 35.8 53.6 35.8 53.6 39.6 L54.4 46.4 C57.2 47.8 60.2 46.4 61.4 39.6Z', '#1a3a26')}</g>`
      + line('M40.4 40 H44.6 M55.4 40 H59.6', '#4ade80', .8) + P('M42.6 54.6 Q50 49.6 57.4 54.6 L55.4 59 Q50 55.6 44.6 59Z', '#0c0d10') + [46.4, 48.8, 51.2, 53.6].map((x) => line(`M${x} 54.4 V57.4`, '#4a4e56', .55)).join('')
      + C(36, 50.6, 2.2, '#3a3e46') + C(64, 50.6, 2.2, '#3a3e46') + P('M47.6 47 L52.4 47 L51.6 51.4 L48.4 51.4Z', '#0c0d10');
    return s;
  };

  // ---------- Boba Fett: dented green helmet, grey flight suit, green chest plates, little cape and the braid chain ----------
  A8.boba = () => {
    const [hm, hmd] = LG([[0, '#6a8a5e'], [0.55, '#4a6a44'], [1, '#2e4430']], 0, 0, 1, 1);
    let s = hmd + SCENES.cloud();
    // cape behind the left shoulder
    s += P('M18 108 C16 90 18 76 26 67 L34 64 C30 74 28 90 30 108Z', '#6a4a2a') + P('M18 108 L22 98 L24 108 L27 99 L30 108Z', '#4a321c');
    s += torso('#8a8c86', .2) + P('M34 70 Q41.6 67 49.4 68 L49 82 Q41 83 35 80Z', '#5c7a4e') + P('M66 70 Q58.4 67 50.6 68 L51 82 Q59 83 65 80Z', '#4f6c44')
      + line('M37 72 L46 71 M54 71 L63 72', '#3a5232', .6) + P('M40 76 L44 74.6 L44.6 77 L41 78Z', '#2e3e28', 'opacity=".6"')
      + R(42, 84, 16, 9, '#5a6a50', 'rx="1"') + R(44, 86, 3, 2.4, '#c43b2e') + R(48.6, 86, 3, 2.4, '#e0b83a') + R(53, 86, 3, 2.4, '#4ab0e0') + R(38, 93, 24, 4, '#3a2e20') + R(48, 93.4, 4, 3.2, '#a88a4a')
      // cape draped over the left shoulder, with the clasp
      + P('M22 74 C24 66 30 62.6 38 63 L40 66 C34 66.6 29 70 26 78Z', '#7a5a34') + C(37.4, 65.4, 1.6, '#a88a4a')
      // Wookiee braids chain over the right shoulder, down across the chest
      + line('M60 63 C64 66 70 70 73 80', '#3a2a1a', 2.4) + [[61.6, 64.2], [64, 66], [66.4, 68], [68.6, 70.6], [70.4, 73.4], [71.8, 76.4], [72.8, 79.4]].map(([x, y], i) => E(x, y, 1.5, 1.1, i % 2 ? '#6a4a2a' : '#8a6a3a')).join('')
      + P('M72 80 l1.6 4 l1.6 -4Z', '#5a3a1e') + line('M58.6 62.6 L61 64', '#a88a4a', .9);
    s += neck(44.6, 55.4, 53, 66, '#2a2c2e', '#3e4246') + P('M39 64.6 Q50 59.8 61 64.6 L60.2 68 Q50 64 39.8 68Z', '#6a6c66');
    // helmet with dents, red stripe, T visor, rangefinder up
    s += P('M35.4 43 C35.4 26.6 42 20.6 50 20.6 C58 20.6 64.6 26.6 64.6 43 L64.6 58.6 L35.4 58.6Z', hm) + shade('M50 20.6 C58 20.6 64.6 26.6 64.6 43 L64.6 58.6 L50 58.6Z', .14)
      + P('M38.6 31.6 L61.4 31.6 L61.4 35.4 L38.6 35.4Z', '#8a2a24') + P('M38 37.4 H62 V42.4 H54 V55 H46 V42.4 H38Z', '#0e0f10')
      + P('M41 24.6 l3 1.4 l-1 2Z', '#2e4430') + P('M57 47 l3 1 l-.6 2.4Z', '#2e4430') + C(60.4, 27.6, 1.2, '#3a5232') + line('M37 46 L44 48 M56 48 L63 46', '#2e4430', .6)
      + R(35.4, 54.6, 29.2, 4, '#43583f') + L(64.6, 40, 68.6, 18, '#3a3d42', 1.4) + R(66.6, 14.6, 4, 6, '#3a3d42', 'rx=".6"') + C(68.6, 17.6, .9, '#d04a3a');
    return s;
  };

  // ---------- Fennec Shand: slimmer, helmet, rifle and armour in detail ----------
  A8.fennec = () => {
    const [hm, hmd] = LG([[0, '#4a4440'], [0.5, '#2e2a26'], [1, '#161412']], 0, 0, 1, 1); const [gold, gd] = LG([[0, '#e0a860'], [1, '#8a5a2a']], 0, 0, 1, 0);
    let s = hmd + gd + SCENES.desert();
    s += torso('#1e1c1a', .25) + P('M35 70 Q50 65.6 65 70 L64 84 Q50 87.6 36 84Z', '#2e2a26') + line('M38 74 Q50 71 62 74 M38 78.6 Q50 75.6 62 78.6', '#46403a', .6)
      + P('M22 76 C23 68 28 63.6 35 64 L37 73 C31 72 26 74 22.6 80Z', '#3a342e') + line('M25 70 Q30 67 36 68', '#5a524a', .6) + R(38, 86, 24, 3.6, '#6a4a2a') + R(47.4, 86, 5.2, 3.6, '#b08040');
    // long sniper rifle held across the body
    s += `<g transform="rotate(-24 50 84)">${R(6, 82, 80, 3.6, '#2a2b2e', 'rx="1"')}${R(86, 82.6, 12, 2.4, '#2a2b2e')}${R(40, 77.6, 22, 3.6, '#46484e', 'rx="1.6"')}${C(61.4, 79.4, 2, '#1a1b1e')}${C(61.4, 79.4, 1, '#5ab4e0', 'opacity=".7"')}${R(16, 85.6, 10, 5, '#3a3d45', 'rx="1"')}${R(30, 85.6, 3, 6, '#3a3d45')}${line('M8 84 H40', '#4a4e56', .5)}</g>`
      + P('M30 92 C34 86 40 84 44 86 L42 96 C38 96 34 96 30 92Z', '#2e2a26');
    s += neck(45, 55, 53, 66) + P('M39.6 64.6 Q50 60 60.4 64.6 L59.4 68.4 Q50 64.4 40.6 68.4Z', '#3a342e');
    // helmet: dark shell, gold face band, slim visor, ribbed ear, chin guard
    s += P('M35.6 43 C35.6 27 42 21.2 50 21.2 C58 21.2 64.4 27 64.4 43 L64 57.4 C60 61 40 61 36 57.4Z', hm) + shade('M50 21.2 C58 21.2 64.4 27 64.4 43 L64 57.4 C61 60 56 60.6 50 60.6Z', .16)
      + P('M36.2 32 C41.6 27.2 58.4 27.2 63.8 32 L63.4 41.6 C56 37.4 44 37.4 36.6 41.6Z', gold) + P('M39 35.8 L61 35.8 L60.2 40.4 L39.8 40.4Z', '#0c0b0a') + line('M40 38.2 H60', '#3a2e22', .4)
      + P('M44.6 49 L55.4 49 L54.6 56 Q50 57.4 45.4 56Z', '#3a352f') + [46.8, 49.2, 51.6, 54].map((x) => line(`M${x} 50.4 L${x + .4} 55`, '#1a1714', .7)).join('')
      + E(36.4, 45, 2.4, 4.6, '#2a2622') + [42, 44.6, 47.2].map((y) => line(`M34.6 ${y} H38.2`, '#4a443e', .5)).join('') + E(63.6, 45, 2.4, 4.6, '#221e1a')
      + line('M38 30.6 Q50 25.6 62 30.6', '#5a524a', .6) + hl('M40 26 C43 23.6 46.4 22.8 50 22.8 L50 24 C46.6 24.4 43.6 25.4 41.4 27.4Z', .12);
    return s;
  };

  // ---------- Ewok Warrior: stout, furry, a hide hood, fur that runs straight into the body, a real spear ----------
  A8.ewok = () => {
    const [fur, fd] = RG([[0, '#9a6a40'], [0.7, '#7b5433'], [1, '#5a3a20']], .42, .35, .75); const [hood, hdd] = LG([[0, '#d0803c'], [1, '#9a4e1e']], 0, 0, 0, 1);
    let s = fd + hdd + SCENES.endor() + `<g fill="#14301c" opacity=".8">${R(4, 0, 6, 100)}${R(88, 0, 7, 100)}</g>`;
    // spear behind: long shaft, lashed stone blade, cord and feather
    s += L(22, 104, 33, 24, '#7a5230', 2.6) + line('M22 104 L33 24', '#5a3a1e', .6, 'opacity=".6"')
      + P('M33.4 26 L30.4 14 L33.6 4 L37.4 13 Z', '#a8aeb6') + P('M33.4 26 L33.6 4 L37.4 13 Z', '#000', 'opacity=".18"') + line('M33.6 6 L33.4 24', '#d8dce2', .4)
      + `<g stroke="#c8a070" stroke-width=".9">${[25, 26.6, 28.2].map((y) => `<path d="M30.8 ${y} l4.6 .6"/>`).join('')}</g>` + P('M32 29 C27 32 26 38 28 42 C29 37 31 33 33 30Z', '#e8e0d0') + line('M32 29 L28.4 41', '#a89a86', .4);
    // round furry body, hide strap and pouch; the fur ruff hides where head meets body
    s += P('M24 108 C22 88 28 72 40 66 Q50 62 60 66 C72 72 78 88 76 108Z', fur) + shade('M50 63.6 Q55 63.6 60 66 C72 72 78 88 76 108 L50 108Z', .2)
      + line('M38 70 L66 96', '#5a3a1e', 3) + line('M38 70 L66 96', '#7a5230', 1.6) + R(60, 88, 10, 9, '#6a4426', 'rx="2" transform="rotate(-10 65 92)"') + C(64.6, 91.2, 1, '#c8a070')
      + E(50, 80, 11, 9, '#a57a50', 'opacity=".55"')
      // paw gripping the spear
      + E(26.6, 76, 5, 4.4, '#6a4426') + `<g stroke="#4a2e18" stroke-width=".6">${[0, 1, 2].map((i) => `<path d="M${23.8 + i * 2} 74 q.6 2 0 4"/>`).join('')}</g>`;
    // head sits low into a fur ruff
    s += P('M34 62 C36 70 64 70 66 62 C62 66 38 66 34 62Z', '#6a4426') + E(50, 51, 17.6, 16.4, fur)
      + `<g stroke="#5a3a20" stroke-width=".6" opacity=".7">${[[34, 58], [37, 63], [42, 66], [58, 66], [63, 63], [66, 58]].map(([x, y]) => `<path d="M${x} ${y} l${x < 50 ? -1.6 : 1.6} 2.4"/>`).join('')}</g>`
      // hide hood with ear points, stitched edge
      + P('M31.6 52 C29.6 32 39.6 24.6 50 24.6 C60.4 24.6 70.4 32 68.4 52 C64.6 41 58.6 37 50 37 C41.4 37 35.4 41 31.6 52Z', hood) + C(35.6, 29.6, 4.4, '#b8672e') + C(64.4, 29.6, 4.4, '#b8672e') + C(35.6, 29.6, 2, '#8a4a20') + C(64.4, 29.6, 2, '#8a4a20')
      + line('M33.4 46 C36 40 42 37.6 50 37.6 C58 37.6 64 40 66.6 46', '#6a3412', .7, 'stroke-dasharray="1.4 1.2"') + P('M49 25 L51 25 L50.6 36 L49.4 36Z', '#8a4a20', 'opacity=".5"')
      // face: muzzle, big dark eyes with shine, nose, small fangs
      + E(50, 57.6, 9, 6.8, '#b88a5c') + C(43, 49, 3, '#0c0806') + C(57, 49, 3, '#0c0806') + C(44, 47.8, 1, '#fff') + C(58, 47.8, 1, '#fff')
      + line('M39.6 45.4 Q43 44 46.4 45.4 M53.6 45.4 Q57 44 60.4 45.4', '#4a2e18', .8)
      + P('M47.2 53.6 L52.8 53.6 L50 56.8Z', '#1a0f08') + line('M50 56.8 V59 M47.4 60 Q50 61.6 52.6 60', '#3a2412', .7) + P('M47.8 60.4 l.8 1.6 l.8 -1.4Z', '#f0e8d8') + P('M50.6 60.6 l.8 1.4 l.8 -1.6Z', '#f0e8d8');
    return s;
  };

  // ---------- Savage Opress: a happy medium, more masculine: square jaw, heavy brow ridge, thick neck, stern mouth ----------
  A8.savage = () => { let s = root.Art7.savage();
    const H0 = 'M37 40 C37 29 43 24.6 50 24.6 C57 24.6 63 29 63 40 L62.6 47.4 C62.2 52.6 59.8 56.4 56.8 58.8 L55.2 61.8 C53.6 63.4 46.4 63.4 44.8 61.8 L43.2 58.8 C40.2 56.4 37.8 52.6 37.4 47.4Z';
    const H1 = 'M36.2 40 C36.2 28.6 42.8 24 50 24 C57.2 24 63.8 28.6 63.8 40 L63.8 48 C63.6 53 61.8 56.6 59.4 59 L58 62.8 C55.6 65 44.4 65 42 62.8 L40.6 59 C38.2 56.6 36.4 53 36.2 48Z';
    s = s.split(H0).join(H1);
    s = s.replace("M42 56 L58 56 L60 69 L40 69Z", "M40 56 L60 56 L64 69 L36 69Z").replace("M50 56 H58 L60 69 H50Z", "M50 56 H60 L64 69 H50Z")
      .replace("M46 55.2 Q50 56.4 54 55.2", "M45.4 56.4 Q50 55 54.6 56.4");
    const extra = P('M36 69 C38 64 41 62 44 62 L42 69Z', '#b07a1e') + P('M64 69 C62 64 59 62 56 62 L58 69Z', '#9a6a1e')
      + P('M38.2 40.4 Q43 38 48 40 L47.8 41.8 Q43 40 38.6 42.6Z', '#8a5a14') + P('M61.8 40.4 Q57 38 52 40 L52.2 41.8 Q57 40 61.4 42.6Z', '#7a4e10')
      + line('M38.6 49 Q40 54 43 57.6 M61.4 49 Q60 54 57 57.6', '#9a6a1e', .9, 'opacity=".7"') + line('M44 57.8 Q50 59.6 56 57.8', '#9a6a1e', .7, 'opacity=".6"')
      + line('M57.6 33.6 L60.6 38.4', '#e8c890', .6, 'opacity=".7"') + P('M48.2 46.4 L51.8 46.4 L52.8 51 Q50 52.2 47.2 51Z', '#a87420');
    const k = s.indexOf('<g style="filter:drop-shadow(0 0 1.4px'); return k > 0 ? s.slice(0, k) + extra + s.slice(k) : s + extra; };

  // ---------- Mother Talzin: the headdress fits onto her head, and much more magick ----------
  A8.talzin = () => { let s = root.Art7.talzin(); const [cr, crd] = LG([[0, '#3a0a12'], [1, '#12030a']], 0, 0, 0, 1);
    // side lappets that hang from the crown past her face to the shoulders (behind the head)
    const lap = P('M27 42 C30 40 36 40 39.4 42 L41 64 C37 66 33 67 30 68 C29 58 28 50 27 42Z', cr, 'stroke="#8a1a22" stroke-width=".7"') + P('M73 42 C70 40 64 40 60.6 42 L59 64 C63 66 67 67 70 68 C71 58 72 50 73 42Z', cr, 'stroke="#8a1a22" stroke-width=".7"')
      + line('M30.4 46 L32.4 64 M69.6 46 L67.6 64', '#c8a24a', .5) + C(34, 52, .9, '#4ade80') + C(66, 52, .9, '#4ade80');
    const n = s.indexOf("<path d=\"M45 56 L55 56"); if (n > 0) s = s.slice(0, n) + crd + lap + s.slice(n);
    // skullcap that seats the crown on her head, with straps to the crown's base
    const cap = P('M38.2 37 C37.8 28 43 23 50 23 C57 23 62.2 28 61.8 37 C58.4 32 54.4 30.4 50 30.4 C45.6 30.4 41.6 32 38.2 37Z', cr, 'stroke="#a8242e" stroke-width=".7"')
      + P('M38.6 35 L29 40.4 L27.6 44 L35.6 42.6 L39.4 39.4Z', cr, 'stroke="#a8242e" stroke-width=".5"') + P('M61.4 35 L71 40.4 L72.4 44 L64.4 42.6 L60.6 39.4Z', cr, 'stroke="#a8242e" stroke-width=".5"')
      + line('M40 34 Q50 27.4 60 34', '#c8a24a', .6) + C(50, 26.4, 1.8, '#4ade80', 'style="filter:drop-shadow(0 0 2px #4ade80) drop-shadow(0 0 5px #4ade80)"');
    const h = s.indexOf('<g transform="translate(18 82)'); if (h > 0) s = s.slice(0, h) + cap + s.slice(h);
    // more magick: green rim light, arcs from both hands, rising wisps, a glyph ring and drifting sparks
    const [rim, rmd] = RG([[0, '#4ade80'], [1, '#000']], .5, .6, .5);
    const arc = (d, w, dur) => `<path d="${d}" stroke="#9affb8" stroke-width="${w}" fill="none" stroke-linecap="round" style="filter:drop-shadow(0 0 2px #4ade80)" opacity=".85"><animate attributeName="opacity" values=".9;.2;.9" dur="${dur}s" repeatCount="indefinite"/></path>`;
    s += rmd + E(50, 50, 30, 30, rim, 'opacity=".14"')
      + arc('M18 58 Q22 46 30 44 Q26 36 34 30 Q32 22 40 18', .8, 1.6) + arc('M82 58 Q78 46 70 44 Q74 36 66 30 Q68 22 60 18', .8, 1.9)
      + arc('M14 62 Q8 52 12 42 Q16 34 10 26', .6, 2.3) + arc('M86 62 Q92 52 88 42 Q84 34 90 26', .6, 2.1)
      + `<g style="filter:drop-shadow(0 0 2px #4ade80)" opacity=".45"><g><circle cx="50" cy="92" r="16" fill="none" stroke="#7affa0" stroke-width=".5" stroke-dasharray="2 1.4 .6 1.4"/><circle cx="50" cy="92" r="12.6" fill="none" stroke="#7affa0" stroke-width=".35"/>`
      + [0, 60, 120, 180, 240, 300].map((a) => `<g transform="rotate(${a} 50 92)">${P('M50 77.6 l1 1.6 l-1 1.6 l-1 -1.6Z', '#9affb8')}</g>`).join('') + '<animateTransform attributeName="transform" type="rotate" from="0 50 92" to="360 50 92" dur="18s" repeatCount="indefinite"/></g></g>'
      + [[10, 40], [24, 30], [30, 52], [70, 52], [76, 30], [90, 40], [16, 70], [84, 70], [42, 14], [58, 12]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${(.5 + (i % 3) * .25).toFixed(2)}" fill="#cfffdc" style="filter:drop-shadow(0 0 1.5px #4ade80)"><animate attributeName="cy" values="${y};${y - 6};${y}" dur="${3 + i % 4}s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;.2;1" dur="${2 + i % 3}s" repeatCount="indefinite"/></circle>`).join('');
    return s; };

  // ---------- Death Trooper (round 9): the original helmet, a slimmer body in real Death Trooper armour ----------
  A8.deathTrooper2 = () => { let s = SCENES.scarif();
    s += torso('#141619', .28) + P('M33 68 Q50 63 67 68 L65.6 82 Q50 85.6 34.4 82Z', '#22252b') + line('M50 66 V84', '#0c0d10', .8) + shade('M50 65.4 Q58 66 67 68 L65.6 82 Q58 84.4 50 84.6Z', .22)
      + [86, 90].map((y) => P(`M36 ${y} Q50 ${y - 2} 64 ${y} L63.4 ${y + 3} Q50 ${y + 1} 36.6 ${y + 3}Z`, '#1c1f24')).join('') + R(36, 94, 28, 4, '#0c0d0f') + [38.4, 46, 53.6].map((x) => R(x, 94.6, 5, 3.4, '#22252b', 'rx=".6"')).join('')
      + P('M21 77 C22 68.6 27.6 64 35 64.4 L37 74 C30.6 73 25.6 75 21.6 81Z', '#1e2126') + line('M23.6 71 Q29 67 35.6 68', '#3a3e46', .6) + P('M79 77 C78 69 73 65 66 65 L64.6 73 C70 72.4 75 74.6 78.4 80Z', '#191b20')
      + R(56, 70, 8, 5.6, '#0c0d0f', 'rx=".8"') + C(58.4, 72.8, .9, '#4ade80', 'style="filter:drop-shadow(0 0 2px #4ade80)"') + C(61.4, 72.8, .9, '#ff4a3a', 'style="filter:drop-shadow(0 0 2px #ff4a3a)"');
    s += neck(43.6, 56.4, 58, 67) + P('M38.4 65.6 Q50 61 61.6 65.6 L60.6 69 Q50 65 39.4 69Z', '#2a2d33');
    s += P('M32.5 42 C32.5 26.5 41 20.5 50 20.5 C59 20.5 67.5 26.5 67.5 42 L68.5 57 C64 65 57.5 67 50 67 C42.5 67 36 65 31.5 57Z', '#1f2126')
      + shade('M32.5 42 C32.5 26.5 41 20.5 50 20.5 L50 67 C42.5 67 36 65 31.5 57Z', 0.25) + line('M34 34 Q50 30 66 34', '#3a3e46', 1.2)
      + `<g style="filter:drop-shadow(0 0 1.5px #4ade80)">${P('M37.5 40.5 C37.5 36.5 46.5 36.5 46.5 40.5 L45.5 47.5 C42.5 49 39 47.5 37.5 40.5Z', '#1a3a26')}${P('M62.5 40.5 C62.5 36.5 53.5 36.5 53.5 40.5 L54.5 47.5 C57.5 49 61 47.5 62.5 40.5Z', '#1a3a26')}</g>`
      + L(39.5, 41, 44, 41, '#4ade80', 0.8) + L(56, 41, 60.5, 41, '#4ade80', 0.8)
      + P('M41.5 56.5 Q50 51 58.5 56.5 L56 61 Q50 57.5 44 61Z', '#0c0d0f') + [46, 48.7, 51.3, 54].map((x) => L(x, 56, x, 59, '#4a4e56', 0.6)).join('') + C(34.5, 52, 2.6, '#3a3e46') + C(65.5, 52, 2.6, '#3a3e46');
    return s; };

  // ---------- Boba Fett (round 9): last round's Boba, the neck going into his body, and a real cape ----------
  A8.boba2 = () => { const sh = (top) => P(`M4 100 C6 ${top + 9} 26 ${top} 50 ${top} C74 ${top} 94 ${top + 9} 96 100Z`, '#5c6b4a') + shade(`M4 100 C6 ${top + 9} 26 ${top} 50 ${top} L46 100Z`, 0.22);
    let s = SCENES.cloud();
    s += neck(44.4, 55.6, 57, 76, '#2a2c2e', '#3e4246');
    s += sh(68.4) + '<g transform="translate(0 -5.6)">';
    // the cape: a heavy rust-red cloth over his left shoulder, falling down his side in folds, ragged at the hem
    s += P('M38 74.6 C30 75 20 78.6 12 85 C8 89 5 94 4 106 L30 106 C29 92 31 84 38 77Z', '#7a2f2a') + P('M30 75.6 C23 78 15 83 10 90 L12 106 L20 106 C19 92 22 84 30 78Z', '#5e2420')
      + line('M33 77 C27 82 24 90 24 106 M22 80 C17 86 15 92 15 106', '#4a1a16', .8) + P('M4 106 L7 96 L10 106 L13 96.4 L16 106 L19 96 L22 106 L25 96.6 L28 106Z', '#3a1410')
      + C(37.4, 76.2, 1.7, '#a88a4a') + C(37.4, 76.2, .7, '#6a5228');
    // grey cowl where the neck meets the armour
    s += P('M38.6 76.4 Q50 71 61.4 76.4 L60.4 79.6 Q50 75 39.6 79.6Z', '#6a6c66') + line('M40.6 77.6 Q50 73.6 59.4 77.6', '#8a8c86', .5);
    // the braid chain over his right shoulder
    s += line('M60 76 C65 78 70 82 73 90', '#3a2a1a', 2) + [[61.6, 76.8], [64, 78], [66.4, 79.8], [68.6, 82.2], [70.4, 84.8], [71.8, 87.6]].map(([x, y], i) => E(x, y, 1.3, 1, i % 2 ? '#6a4a2a' : '#8a6a3a')).join('');
    s += '</g>' + R(40, 75, 20, 14, '#6f7d55', 'rx="2"') + R(43, 78, 4, 3, '#c43b2e') + R(49, 78, 4, 3, '#e0b83a') + R(55, 78, 3, 3, '#4ab0e0') + line('M41.4 85 H58.6', '#4a5638', .6)
      + P('M34 44 C34 27.5 41 21.5 50 21.5 C59 21.5 66 27.5 66 44 L66 61 L34 61Z', '#4f6b4a') + shade('M34 44 C34 27.5 41 21.5 50 21.5 L50 61 L34 61Z', 0.12)
      + P('M38 32 L62 32 L62 36 L38 36Z', '#8a2a24') + P('M37.5 38 L62.5 38 L62.5 43 L54 43 L54 56 L46 56 L46 43 L37.5 43Z', '#0e0f10')
      + P('M58 24 L62 27 L60 30Z', '#2f3f2c') + L(66, 40, 70, 18, '#3a3d42', 1.4) + R(68, 16, 4, 6, '#3a3d42') + R(35, 56, 30, 5, '#43583f');
    return s; };

  // ---------- Death Trooper (round 10): broader, and Stormtrooper-pattern armour in black ----------
  A8.deathTrooper3 = () => { let s = SCENES.scarif(); const blk = '#121417', pl = '#24272d', hi = '#3a3e46';
    // a broad bodyglove base: shoulders out to x 10..90
    s += P('M8 108 C9 86 14 72 26 66 Q36 61 44 60.4 L50 61.6 L56 60.4 Q64 61 74 66 C86 72 91 86 92 108Z', blk) + shade('M50 61.6 L56 60.4 Q64 61 74 66 C86 72 91 86 92 108 L50 108Z', .3);
    // shoulder bells: rounded two-layer pauldrons
    const bell = (m) => `<g transform="${m ? 'translate(100 0) scale(-1 1)' : ''}">${P('M10 80 C10 70 17 64 27 63.4 C31 63.2 34 64 35.6 66 L33 79 C27 77 18 78 12 84Z', pl)}${P('M13 85 C14 78 20 75 28 75.6 L30 82 C24 81.6 18 83 14 88Z', '#1c1f24')}${line('M14 74 Q22 66.6 33 67.6', hi, .7)}${line('M16 80 Q24 76 31 76.6', '#0a0b0d', .6)}</g>`;
    s += bell(false) + bell(true);
    // chest plate: two raised pecs with a centre panel and the control box
    s += P('M34 67 Q42 64.4 49 66 L49 78 Q42 80 35.4 78Z', pl) + P('M66 67 Q58 64.4 51 66 L51 78 Q58 80 64.6 78Z', '#1f2227') + R(46.4, 67, 7.2, 12, '#16181c', 'rx="1"')
      + line('M36 68 Q42 66 48 67', hi, .6) + line('M52 67 Q58 66 64 68', hi, .45) + R(37, 70, 8, 5.2, '#0c0d0f', 'rx=".7"') + [[38.6, '#4ade80'], [41, '#ff4a3a'], [43.4, '#5ab4ff']].map(([x, c]) => R(x, 71.6, 1.6, 2, c, `style="filter:drop-shadow(0 0 1.4px ${c})"`)).join('') + R(56, 70.6, 6, 1.4, hi) + R(56, 73, 6, 1.4, hi);
    // stomach: the stacked Stormtrooper ab plates with black gaps
    s += [81, 85.4, 89.8].map((y, i) => P(`M${37 + i} ${y} Q50 ${y - 1.6} ${63 - i} ${y} L${62.4 - i} ${y + 3.2} Q50 ${y + 1.8} ${37.6 + i} ${y + 3.2}Z`, i % 2 ? '#1f2227' : pl) + line(`M${38 + i} ${y + .5} Q50 ${y - 1} ${62 - i} ${y + .5}`, hi, .4)).join('');
    // belt with pouches and a buckle
    s += R(33, 94.4, 34, 4.6, '#0c0d0f') + [35, 41, 53.6, 59.6].map((x) => R(x, 94.8, 5.4, 3.8, pl, 'rx=".6"')).join('') + R(47, 94.6, 6, 4.2, '#2e3238', 'rx=".5"') + line('M47.6 96.6 H52.4', hi, .5);
    // neck seal and collar ring
    s += neck(44, 56, 57, 66) + P('M37 64.6 Q50 59.6 63 64.6 L62 68.4 Q50 63.8 38 68.4Z', '#2a2d33') + line('M39 65.4 Q50 61 61 65.4', hi, .5);
    // the original helmet
    s += P('M32.5 42 C32.5 26.5 41 20.5 50 20.5 C59 20.5 67.5 26.5 67.5 42 L68.5 57 C64 65 57.5 67 50 67 C42.5 67 36 65 31.5 57Z', '#1f2126')
      + shade('M32.5 42 C32.5 26.5 41 20.5 50 20.5 L50 67 C42.5 67 36 65 31.5 57Z', 0.25) + line('M34 34 Q50 30 66 34', '#3a3e46', 1.2)
      + `<g style="filter:drop-shadow(0 0 1.5px #4ade80)">${P('M37.5 40.5 C37.5 36.5 46.5 36.5 46.5 40.5 L45.5 47.5 C42.5 49 39 47.5 37.5 40.5Z', '#1a3a26')}${P('M62.5 40.5 C62.5 36.5 53.5 36.5 53.5 40.5 L54.5 47.5 C57.5 49 61 47.5 62.5 40.5Z', '#1a3a26')}</g>`
      + L(39.5, 41, 44, 41, '#4ade80', 0.8) + L(56, 41, 60.5, 41, '#4ade80', 0.8)
      + P('M41.5 56.5 Q50 51 58.5 56.5 L56 61 Q50 57.5 44 61Z', '#0c0d0f') + [46, 48.7, 51.3, 54].map((x) => L(x, 56, x, 59, '#4a4e56', 0.6)).join('') + C(34.5, 52, 2.6, '#3a3e46') + C(65.5, 52, 2.6, '#3a3e46');
    return s; };

  // ---------- Boba Fett (round 10): round 9's body and cape, no braid chain, and a far more detailed helmet ----------
  A8.boba3 = () => { const sh = (top) => P(`M4 100 C6 ${top + 9} 26 ${top} 50 ${top} C74 ${top} 94 ${top + 9} 96 100Z`, '#5c6b4a') + shade(`M4 100 C6 ${top + 9} 26 ${top} 50 ${top} L46 100Z`, 0.22);
    const [hm, hmd] = LG([[0, '#6e8a5c'], [0.55, '#4f6b4a'], [1, '#33482f']], 0, 0, 1, 1);
    let s = hmd + SCENES.cloud();
    s += neck(44.4, 55.6, 57, 76, '#2a2c2e', '#3e4246');
    s += sh(68.4) + '<g transform="translate(0 -5.6)">';
    s += P('M38 74.6 C30 75 20 78.6 12 85 C8 89 5 94 4 100 L30 106 C29 92 31 84 38 77Z', '#7a2f2a') + P('M30 75.6 C23 78 15 83 10 90 L12 106 L20 106 C19 92 22 84 30 78Z', '#5e2420')
      + line('M33 77 C27 82 24 90 24 106 M22 80 C17 86 15 92 15 106', '#4a1a16', .8) + C(37.4, 76.2, 1.7, '#a88a4a') + C(37.4, 76.2, .7, '#6a5228');
    s += P('M38.6 76.4 Q50 71 61.4 76.4 L60.4 79.6 Q50 75 39.6 79.6Z', '#6a6c66') + line('M40.6 77.6 Q50 73.6 59.4 77.6', '#8a8c86', .5) + '</g>';
    s += R(40, 75, 20, 14, '#6f7d55', 'rx="2"') + R(43, 78, 4, 3, '#c43b2e') + R(49, 78, 4, 3, '#e0b83a') + R(55, 78, 3, 3, '#4ab0e0') + line('M41.4 85 H58.6', '#4a5638', .6) + R(62, 80, 8, 7, '#55623f', 'rx="1"') + line('M63 82 H69 M63 84.4 H69', '#3a4530', .5);
    // helmet: dome, dented and scratched, the red stripe, keyhole T visor, cheek plates, ear caps and the rangefinder
    s += P('M34 44 C34 27.5 41 21.5 50 21.5 C59 21.5 66 27.5 66 44 L66 61 L34 61Z', hm) + shade('M50 21.5 C59 21.5 66 27.5 66 44 L66 61 L50 61Z', 0.12);
    s += P('M41 25.4 C44 23.6 47 23 50 23 L50 25 C47.4 25 45 25.6 42.6 26.8Z', '#fff', 'opacity=".14"') + P('M43 27.6 l4 1.2 l-1.6 2.4 l-3.4 -1.4Z', '#3a4e36') + P('M56.6 25.4 l3 2 l-2.4 1.2Z', '#3a4e36');
    s += [[38, 31], [44.6, 29.4], [58.6, 30.2], [61.6, 45], [37, 49.6], [59, 53], [41, 54.6]].map(([x, y], i) => P(`M${x} ${y} l${1.2 + (i % 3) * .5} .4 l-.4 ${.9 + (i % 2) * .6} l-1.1 -.3Z`, '#c8c4b0', 'opacity=".75"')).join('');
    s += line('M36 39 L39 37.6 M61.6 33 L64 36 M47 57.6 L51 56.4', '#2e3e2a', .5);
    s += P('M38 32 L62 32 L62 36 L38 36Z', '#8a2a24') + P('M38 32 L62 32 L62 32.8 L38 32.8Z', '#c4544a') + [[40, 33], [45, 33.4], [55.6, 33.2]].map(([x, y]) => R(x, y, 1.2, .9, '#e8d8b0', 'opacity=".6"')).join('');
    s += P('M37.5 38 L62.5 38 L62.5 43 L54 43 L54 56 L46 56 L46 43 L37.5 43Z', '#0e0f10') + P('M38.4 38.6 L61.6 38.6 L61.6 39.6 L38.4 39.6Z', '#2a3a44', 'opacity=".8"') + line('M46.6 43.6 V55.4', '#1e2a30', .5);
    s += P('M34.4 44 L37.6 44 L37.6 59 L34.4 58Z', '#3e5638') + P('M65.6 44 L62.4 44 L62.4 59 L65.6 58Z', '#2e4430') + P('M37.6 52 L46 52 L46 56 L37.6 59Z', '#435a3e') + P('M62.4 52 L54 52 L54 56 L62.4 59Z', '#34492f')
      + [48, 50, 52].map((x) => line(`M${x} 57 V60.4`, '#2a3826', .6)).join('') + R(35, 56, 30, 5, '#43583f') + line('M35 57.6 H65', '#55704e', .5) + R(45, 58.6, 10, 1.4, '#2a3826');
    s += E(33.6, 44.6, 2.2, 5, '#3a4a36') + E(33.6, 44.6, 1, 3, '#55684e') + E(66.4, 43, 2.4, 5.4, '#3a4a36') + C(66.4, 43, 1.4, '#a88a4a');
    s += L(66.4, 39, 70, 16.6, '#3a3d42', 1.6) + L(66.6, 39, 70.2, 16.6, '#5a5e66', .5) + R(67.6, 12.4, 5, 7, '#3a3d42', 'rx=".8"') + R(68.4, 13.4, 3.4, 4.2, '#1a1c20') + C(70.1, 15.5, .9, '#d04a3a', 'style="filter:drop-shadow(0 0 1.4px #ff4a3a)"') + R(66.8, 19, 6.6, 1.2, '#2a2d32');
    return s; };
})(window);
// Round 8 banners (400x100): Mustafar castles and moving lava, calmer Kyber light, a rebuilt Trench Run, a bigger Endor village.
(function (root) {
  const { P, E, C, R, L } = root.Art.kit;
  let gid = 0; const pre = 'f8' + Math.floor(Math.random() * 1e4).toString(36);
  const LG = (stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => { const id = pre + (++gid); return [`url(#${id})`, `<defs><linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient></defs>`]; };
  const line = (d, c, w, x = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const rnd = (seed) => { let x = seed; return () => ((x = (x * 9301 + 49297) % 233280) / 233280); };
  const B7 = root.Art7.BAN; const B = {};

  // ---------- Mustafar: castle-like buildings hovering over a moving lava river ----------
  B.lava = ['Mustafar Lava', () => { let s = B7.lava[1]().replace(/<g transform="translate\(110 70\)">[\s\S]*?<\/g>/, ''); const r = rnd(31);
    const bob = (dy, dur, b) => `<animateTransform attributeName="transform" type="translate" additive="sum" values="0 0;0 ${dy};0 0" dur="${dur}s" begin="${b}s" repeatCount="indefinite"/>`;
    const glowWin = (x, y, w = 1.6, h = 2.4) => R(x, y, w, h, '#ffb84a', 'style="filter:drop-shadow(0 0 1.5px #ff8a2a)"');
    // the dark lord's castle: a tall tower split into two prongs, a lit slit, on a rock spur
    const castle = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${P('M-14 40 L-8 20 L8 20 L14 40Z', '#120504')}${P('M-7 20 L-6 -30 L-1 -40 L0 -26 L1 -40 L6 -30 L7 20Z', '#1a0806')}${P('M0 -26 L1 -40 L6 -30 L7 20 L0 20Z', '#000', 'opacity=".3"')}${R(-1, -18, 2, 26, '#ff9a3a', 'opacity=".75" style="filter:drop-shadow(0 0 2px #ff6a1a)"')}${R(-9, 6, 18, 3, '#260c08')}${glowWin(-5, 10)}${glowWin(3.4, 10)}</g>`;
    // a floating mining collector: dome, decks, antennas, a hover glow under it
    const collector = (x, y, k, dy, dur, b) => `<g transform="translate(${x} ${y}) scale(${k})"><g>${bob(dy, dur, b)}${E(0, 14, 16, 3, '#ff7a1a', 'opacity=".35" style="filter:blur(2px)"')}${P('M-18 6 L18 6 L12 12 L-12 12Z', '#2a1410')}${R(-20, 3, 40, 3.4, '#3a1c14')}${P('M-12 3 Q-12 -10 0 -12 Q12 -10 12 3Z', '#2e1612')}${line('M-9 -2 Q0 -6 9 -2', '#4a2a1e', .6)}`
      + `${[-14, -8, -2, 4, 10].map((wx) => glowWin(wx, 7, 2, 1.6)).join('')}${line('M-4 -12 V-22 M4 -11 V-18', '#2a1410', .8)}${C(-4, -22, 1, '#ff5a3a')}${R(14, -6, 8, 9, '#24100c')}${P('M14 -6 L18 -11 L22 -6Z', '#1a0806')}${glowWin(16.4, -3)}</g></g>`;
    // tiered spires: a stepped fortress on legs over the lava
    const keep = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><g>${P('M-18 16 L-22 60 L22 60 L18 16Z', '#1e0a06')}${P('M-18 16 L18 16 L16 22 L-16 22Z', '#2a0e08')}${line('M-12 30 L-14 50 M8 28 L10 52', '#ff6a1a', .8, 'opacity=".5"')}${R(-14, 6, 28, 10, '#2a1410')}${R(-10, -6, 20, 12, '#24100c')}${R(-6, -18, 12, 12, '#1e0c08')}${P('M-6 -18 L0 -28 L6 -18Z', '#140604')}`
      + `${P('M-14 6 L-17 0 L-14 0Z M14 6 L17 0 L14 0Z', '#1a0806')}${[[-8, 9], [-2, 9], [4, 9], [-6, -2], [2, -2], [-2, -14]].map(([wx, wy]) => glowWin(wx, wy)).join('')}</g></g>`;
    const spire = (x, y, w) => P(`M${x - w} 100 L${x - w * .7} ${y} L${x + w * .7} ${y} L${x + w} 100Z`, '#1a0806') + line(`M${x - w * .4} ${y + 6} L${x - w * .5} 92`, '#ff6a1a', .6, 'opacity=".45"');
    const blds = castle(268, 46, .9) + collector(92, 46, .9, -3, 5, 0) + spire(150, 70, 14) + keep(150, 52, .8) + collector(318, 40, .7, -2.6, 4.6, .8) + spire(372, 66, 10) + keep(372, 52, .6) + collector(34, 34, .55, -2, 6.4, 1.1) + spire(196, 72, 9) + castle(196, 50, .55);
    const at = s.indexOf('<path d="M0 84 Q60 78'); s = at > 0 ? s.slice(0, at) + blds + s.slice(at) : s + blds;
    // the river itself moves: two drifting wave layers, crust plates and bubbles that pop
    const wave = (y, c, o, dur, amp) => { let d = `M0 ${y}`; for (let x = 0; x <= 800; x += 40) d += ` Q${x + 20} ${y - amp} ${x + 40} ${y}`; d += ' L800 100 L0 100Z'; return `<g opacity="${o}"><path d="${d}" fill="${c}"/><animateTransform attributeName="transform" type="translate" values="0 0;-400 0" dur="${dur}s" repeatCount="indefinite"/></g>`; };
    s += wave(86, '#ff6a14', .85, 14, 2.4) + wave(90, '#ffb43a', .8, 9, 1.8) + wave(94, '#ffe27a', .6, 6, 1.2);
    s += `<g>${Array.from({ length: 14 }, (_, i) => { const x = 10 + r() * 380; return P(`M${x} 92 l6 -1 l4 1.6 l-7 1.2Z`, '#7a1a08', 'opacity=".7"'); }).join('')}<animateTransform attributeName="transform" type="translate" values="0 0;-60 0" dur="10s" repeatCount="indefinite"/></g>`;
    for (let i = 0; i < 9; i++) { const x = 20 + r() * 360, y = 88 + r() * 8, d = (1.6 + r() * 1.8).toFixed(2), b = (r() * 3).toFixed(2); s += `<circle cx="${x}" cy="${y}" r="0" fill="#ffe27a" style="filter:drop-shadow(0 0 2px #ff8a2a)"><animate attributeName="r" values="0;2.2;0" dur="${d}s" begin="${b}s" repeatCount="indefinite"/></circle>`; }
    s += `<rect x="0" y="70" width="400" height="30" fill="#ff8a2a" opacity="0"><animate attributeName="opacity" values="0;.12;0" dur="3.4s" repeatCount="indefinite"/></rect>`;
    return s; }];

  // ---------- Kyber Caves: slow ambient breathing light instead of fast flicker ----------
  B.kyber = ['Kyber Caves', () => B7.kyber[1]().replace(/dur="([\d.]+)s"/g, (m, d) => `dur="${(Math.max(3.2, +d * 3.6)).toFixed(1)}s"`).replace(/values="1;\.15;\.95;\.4;1"/g, 'values="1;.55;.9;.7;1"').replace(/values="1;0;\.9;0\.2;1"/g, 'values="1;.25;.8;.45;1"')];

  // ---------- Trench Run (round 9): dense walls and floor, turrets on the rim, X-wings chased by TIEs ----------
  B.trench = ['Trench Run', () => { const r = rnd(77); const VX = 200, VY = 44, HW = 26, TOP = VY - 12, BOT = VY + 14; const [sp, spd] = LG([[0, '#02040a'], [1, '#0a1020']]); const [wl, wld] = LG([[0, '#2c313a'], [1, '#0c0f15']], 0, 0, 1, 0); const [wr, wrd] = LG([[0, '#0c0f15'], [1, '#282d36']], 0, 0, 1, 0); const [fl, fld] = LG([[0, '#0e1116'], [1, '#22262e']]);
    let s = spd + wld + wrd + fld + R(0, 0, 400, 100, sp) + Array.from({ length: 34 }, () => C(r() * 400, r() * 24, .4 + r() * .6, '#fff', `opacity="${(.35 + r() * .5).toFixed(2)}"`)).join('');
    // a point on the left/right wall: t = depth (0 far .. 1 near), v = 0 top .. 1 bottom
    const W = (side, t, v) => { const x = VX + side * (HW + (200 - HW) * t); const yT = TOP - TOP * t, yB = BOT + (100 - BOT) * t; return [x, yT + (yB - yT) * v]; };
    const F = (t, u) => { const y = BOT + (100 - BOT) * t; const half = HW + (200 - HW) * t; return [VX - half + 2 * half * u, y]; };
    s += P(`M0 0 L${VX - HW} ${TOP} L${VX - HW} ${BOT} L0 100Z`, wl) + P(`M400 0 L${VX + HW} ${TOP} L${VX + HW} ${BOT} L400 100Z`, wr) + P(`M0 100 L${VX - HW} ${BOT} L${VX + HW} ${BOT} L400 100Z`, fl);
    s += `<rect x="${VX - HW}" y="${TOP}" width="${HW * 2}" height="${BOT - TOP}" fill="#05080f"/>`;
    // wall courses (along) and seams (across, at depths)
    for (let k = 1; k < 9; k++) { const v = k / 9; s += line(`M${W(-1, 1.4, v).join(' ')} L${W(-1, 0, v).join(' ')}`, '#3a404a', .45) + line(`M${W(1, 1.4, v).join(' ')} L${W(1, 0, v).join(' ')}`, '#3a404a', .45); }
    for (const t of [.06, .13, .22, .33, .47, .64, .85]) { s += line(`M${W(-1, t, 0).join(' ')} L${W(-1, t, 1).join(' ')}`, '#1a1e26', .6) + line(`M${W(1, t, 0).join(' ')} L${W(1, t, 1).join(' ')}`, '#1a1e26', .6); }
    // floor: converging lanes, cross plates and a centre channel
    for (let k = 1; k < 8; k++) s += line(`M${F(1.2, k / 8).join(' ')} L${F(0, k / 8).join(' ')}`, '#2a2f38', .5);
    for (const t of [.05, .12, .21, .33, .5, .74]) s += line(`M${F(t, 0).join(' ')} L${F(t, 1).join(' ')}`, '#2a2f38', .5);
    s += P(`M${F(1.2, .47).join(' ')} L${F(0, .47).join(' ')} L${F(0, .53).join(' ')} L${F(1.2, .53).join(' ')}Z`, '#090b10');
    // greebles: boxes with a lit top edge, vents, little lights and pipes, sized by depth
    for (let i = 0; i < 90; i++) { const side = i % 2 ? 1 : -1, t = Math.pow(r(), .7), v = .06 + r() * .86; const [x, y] = W(side, t, v); const w = 1.2 + t * 12 * (.5 + r()), h = .8 + t * 7 * (.4 + r() * .8); const bx = side > 0 ? x - w * .2 : x - w * .8;
      s += R(bx, y, w, h, r() > .5 ? '#363c48' : '#1e222a') + R(bx, y, w, Math.max(.3, h * .14), '#5a6272', 'opacity=".7"');
      if (r() < .18) s += R(bx + w * .3, y + h * .4, Math.max(.6, w * .18), Math.max(.5, h * .2), r() < .5 ? '#ffb46b' : '#cfe6ff', 'opacity=".85"'); }
    for (const [side, v] of [[-1, .28], [1, .62], [-1, .78], [1, .2]]) s += line(`M${W(side, 1.3, v).join(' ')} L${W(side, .02, v).join(' ')}`, '#4a5262', .9, 'opacity=".8"');
    for (let i = 0; i < 26; i++) { const t = Math.pow(r(), .8), u = .05 + r() * .9; const [x, y] = F(t, u); const w = 1 + t * 9 * (.5 + r()), h = .5 + t * 3; s += R(x - w / 2, y - h / 2, w, h, '#2c313b') + R(x - w / 2, y - h / 2, w, Math.max(.3, h * .2), '#4a5262', 'opacity=".7"'); }
    s += line(`M0 0 L${VX - HW} ${TOP} M400 0 L${VX + HW} ${TOP}`, '#9aa4b4', .7);
    // turrets standing on the rim (the top edge of each wall), barrels over the trench
    const tur = (side, t) => { const [x, y] = W(side, t, 0); const k = .35 + t * 1.5; return `<g transform="translate(${x} ${y}) scale(${k})">${R(-4, -6, 8, 6, '#4a5262')}${R(-5.5, -1, 11, 1.6, '#2a2f38')}${C(0, -7, 3.4, '#5a6272')}${line(`M0 -7 L${side * 8} -9.4`, '#2a2f38', 1.5)}${C(0, -7, 1.2, '#1a1e26')}</g>`; };
    s += [.12, .3, .55, .85].map((t) => tur(-1, t) + tur(1, t * .9 + .05)).join('');
    // rib frames rushing past (outlines stay thin at any size)
    const frame = (b) => `<g opacity="0"><g transform="translate(${VX} ${VY})"><g><animateTransform attributeName="transform" type="scale" values=".22;5" dur="3s" begin="${b}s" repeatCount="indefinite"/><g transform="translate(${-VX} ${-VY})"><path d="M${VX - HW} ${TOP} V${BOT} H${VX + HW} V${TOP}" stroke="#565e6c" stroke-width=".9" fill="none" vector-effect="non-scaling-stroke"/>${R(VX - HW - 1, VY - 3, 2, 5, '#3a404c')}${R(VX + HW - 1, VY + 2, 2, 5, '#3a404c')}</g></g></g><animate attributeName="opacity" values="0;.9;.9;0" keyTimes="0;.12;.8;1" dur="3s" begin="${b}s" repeatCount="indefinite"/></g>`;
    s += [0, .5, 1, 1.5, 2, 2.5].map(frame).join('');
    // green bolts: many far down the trench and some near, each on its own timing
    const bolt = (x1, y1, x2, y2, w, dur, b) => `<g opacity="0" style="filter:drop-shadow(0 0 2px #4ade80)">${line(`M${x1} ${y1} L${x2} ${y2}`, '#7aff9a', w)}${line(`M${x1} ${y1} L${x2} ${y2}`, '#eaffef', w * .35)}<animate attributeName="opacity" values="0;1;0" keyTimes="0;.15;1" dur="${dur}s" begin="${b}s" repeatCount="indefinite"/></g>`;
    for (let i = 0; i < 14; i++) { const x = VX - 20 + r() * 40, y = VY - 7 + r() * 15, dx = (r() - .5) * 12; s += bolt(x, y, x + dx, y + (r() - .5) * 3, .7, (1.4 + r() * 2.6).toFixed(2), (r() * 3).toFixed(2)); }
    s += bolt(150, 22, 182, 38, 1.3, 2.8, .4) + bolt(256, 20, 222, 40, 1.3, 3.4, 1.7) + bolt(132, 66, 176, 52, 1.1, 4.1, 2.6);
    // two X-wings fleeing down the trench (seen from behind, engines lit) ...
    const xw = (x, y, k, a, dur, b) => `<g transform="translate(${x} ${y}) scale(${k})"><g><animateTransform attributeName="transform" type="translate" values="0 0;${a} 1;${-a} -1;0 0" dur="${dur}s" begin="${b}s" repeatCount="indefinite"/>${line('M-7 -5 L7 5 M-7 5 L7 -5', '#c8ccd4', 1.4)}${C(0, 0, 2.2, '#d8dce4')}${C(0, 0, 1, '#8a929e')}<g style="filter:drop-shadow(0 0 2px #ff8a4a)">${[[-5, -3.6], [5, 3.6], [-5, 3.6], [5, -3.6]].map(([ex, ey]) => C(ex, ey, .9, '#ffb46b')).join('')}</g>${R(-7.6, -5.6, 1.2, 1.2, '#c43b2e')}${R(6.4, 4.4, 1.2, 1.2, '#c43b2e')}</g></g>`;
    s += xw(VX - 6, VY - 3, .5, 3, 2.4, 0) + xw(VX + 7, VY + 1, .42, 4, 2.9, .9);
    // ... and three TIEs on their tails, weaving and firing
    const tie = (x, y, k, a, dur, b) => `<g transform="translate(${x} ${y}) scale(${k})"><g><animateTransform attributeName="transform" type="translate" values="0 0;${a} -1;0 1;${-a} 0;0 0" dur="${dur}s" begin="${b}s" repeatCount="indefinite"/>${R(-6, -5, 1.6, 10, '#3a404c')}${R(4.4, -5, 1.6, 10, '#3a404c')}${R(-4.4, -.5, 8.8, 1, '#5a6270')}${C(0, 0, 2.2, '#5a6270')}${C(0, 0, 1.1, '#1a1e26')}</g></g>`;
    s += tie(VX - 22, VY + 4, 1.1, 5, 2.2, 0) + tie(VX + 20, VY - 2, 1, 4, 2.6, .7) + tie(VX + 2, VY + 10, .9, 6, 1.9, 1.3);
    s += bolt(VX - 20, VY + 4, VX - 8, VY - 2, .8, 1.3, .2) + bolt(VX + 18, VY - 2, VX + 8, VY, .8, 1.6, .9) + bolt(VX + 2, VY + 9, VX - 4, VY - 2, .7, 1.8, 1.4);
    return s; }];

  // ---------- Endor: the village in mass: many more huts at three depths, ring walkways, lanterns ----------
  B.endor = ['Endor Night', () => { let s = B7.endor[1](); const r = rnd(41);
    const hut = (x, y, k, lit, dark) => `<g transform="translate(${x} ${y}) scale(${k})" opacity="${dark ? .75 : 1}">${R(-18, 7, 36, 2.6, dark ? '#2a1e14' : '#4a3420')}${line('M-18 7 V2 M-9 7 V2 M0 7 V2 M9 7 V2 M18 7 V2 M-18 3 H18', dark ? '#2a1e14' : '#5a4028', .7)}`
      + `${P('M-10 7 L-10 -3 Q0 -6 10 -3 L10 7Z', dark ? '#3a2816' : '#5a3e22')}${P('M-13 -2 Q0 -18 13 -2 Q0 -6 -13 -2Z', dark ? '#24180c' : '#3a2814')}${line('M-8 -6 L-6 -2 M-3 -9 L-2 -4 M2 -9 L2 -4 M7 -6 L6 -2', '#5a4028', .5)}`
      + `${lit ? R(-2.4, -.4, 4.8, 7.4, '#ffb84a', 'opacity=".85" style="filter:drop-shadow(0 0 2px #ffb84a)"') : R(-2.4, -.4, 4.8, 7.4, '#1a120a')}${R(5, 0, 3, 3, lit ? '#ffcf7a' : '#1a120a', 'opacity=".8"')}</g>`;
    const ring = (x, y, w) => E(x, y, w, w * .18, 'none', 'stroke="#5a4028" stroke-width="1.6"') + E(x, y - 2, w, w * .18, 'none', 'stroke="#4a3420" stroke-width=".6"');
    let back = ''; for (let i = 0; i < 12; i++) back += hut(10 + i * 34 + r() * 10, 18 + r() * 14, .4 + r() * .12, r() > .4, true);
    let mid = ring(124, 60, 14) + ring(250, 54, 12) + ring(60, 74, 12) + ring(350, 70, 13); for (let i = 0; i < 9; i++) mid += hut(24 + i * 44 + r() * 8, 46 + r() * 24, .55 + r() * .15, r() > .3, false);
    const front = hut(140, 80, .9, true) + hut(262, 76, .85, true) + line('M152 84 Q206 98 252 80', '#5a4028', 1.4) + line('M152 81 Q206 95 252 77', '#4a3420', .6) + Array.from({ length: 9 }, (_, i) => line(`M${158 + i * 10} ${86 + Math.sin(i / 8 * Math.PI) * 9} v3`, '#4a3420', .5)).join('');
    const at = s.search(/<g style="filter:drop-shadow\(0 0 4px #ffd27a\)">/); s = at > 0 ? s.slice(0, at) + back + mid + front + s.slice(at) : s + back + mid + front;
    for (let i = 0; i < 8; i++) { const x = 20 + r() * 360, y = 40 + r() * 40; s += `<g style="filter:drop-shadow(0 0 4px #ffb84a)">${line(`M${x} ${y - 5} V${y}`, '#3a2814', .5)}${C(x, y + 1.2, 1.3, '#ffcf7a')}<animate attributeName="opacity" values="1;.6;1" dur="${(2.4 + r() * 2).toFixed(1)}s" repeatCount="indefinite"/></g>`; }
    return s; }];
  root.Art8.BAN = B;
})(window);

(function (root) {
  if (!(root.Update27 && root.Update27.on && root.Update27.on())) return;
  const A = root.Art, X = root.Art8; if (!A || !A.addArt || !X) return;
  // Approved Dec 12: Fennec Shand, Savage Opress, Mother Talzin and the Ewok Warrior.
  const put = () => { A.addArt('char', 'hn_fennec', X.fennec); A.addArt('char', 'savage_opress', X.savage); A.addArt('char', 'talzin', X.talzin); A.addArt('char', 'ewok_warrior', X.ewok); };
  put();
  // The HoloNet registers its own cards (Fennec among them) when it loads, so put ours back after it.
  let n = 0; const wait = () => { if (root.HN && root.HN.HN_IDS) { put(); return; } if (++n < 120) setTimeout(wait, 500); }; wait();
})(window);
(function (root) {
  if (!(root.Update27 && root.Update27.on && root.Update27.on())) return;
  const B6 = (root.Art6 || {}).BAN || {}, B7 = (root.Art7 || {}).BAN || {}, B8 = (root.Art8 || {}).BAN || {};
  const pick = (x) => (x && x[1]) || null;
  // The banner pictures (400 x 100), drawn once and reused; js/guild27.js puts them on screen.
  root.Ban27 = { b27_hoth: pick(B7.blizzard), b27_coruscant: pick(B6.coruscant), b27_lava: pick(B8.lava), b27_kyber: pick(B8.kyber), b27_trench: pick(B8.trench), b27_endor: pick(B8.endor) };
})(window);
// Round 11: Boba Fett (approved Dec 13).
// Round 11 card fixes: Boba (round 9 body + detailed helmet + battle damage, wider neck) and Kylo's neck.
(function (root) {
  const { P, E, C, R, L } = root.Art.kit; const A8 = root.Art8; const A11 = root.Art11 = {};
  const line = (d, c, w, x = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  A11.boba4 = () => {
    let s = A8.boba2().replace(/<path d="M60 76 C65 78 70 82 73 90"[^>]*\/>/, '').replace(/<ellipse cx="(61\.6|64|66\.4|68\.6|70\.4|71\.8)" cy="(76\.8|78|79\.8|82\.2|84\.8|87\.6)"[^>]*\/>/g, ''); const h2 = s.indexOf('<path d="M34 44 C34 27.5 41 21.5 50 21.5 C59 21.5 66 27.5 66 44 L66 61 L34 61Z"'); s = s.slice(0, h2);
    // a broader neck, ribbed undersuit, with a shadow where the helmet sits
    const nk = P('M42.4 57 L57.6 57 L58.6 72 L41.4 72Z', '#2a2c2e') + P('M50 57 L57.6 57 L58.6 72 L50 72Z', '#000', 'opacity=".25"') + [60, 63, 66, 69].map((y) => line(`M42.6 ${y} Q50 ${y + 1} 57.4 ${y}`, '#3e4246', .6)).join('') + R(42, 57, 16, 3, '#000', 'opacity=".35"');
    const bodyAt = s.indexOf('<path d="M4 100 C6 77.4'); s = bodyAt > 0 ? s.slice(0, bodyAt) + nk + s.slice(bodyAt) : s + nk;
    const b3 = A8.boba3(); const defs = (b3.match(/^<defs>[\s\S]*?<\/defs>/) || [''])[0]; const h3 = b3.indexOf('<path d="M34 44 C34 27.5'); let helm = b3.slice(h3);
    s = defs + s + helm;
    // side crevices: the grooves down each side of the dome and round the ear caps
    s += line('M36.4 30 C35.4 36 35.2 42 35.6 47', '#2a3826', .7) + line('M63.6 30 C64.6 36 64.8 42 64.4 47', '#24321f', .7) + line('M37.6 28 C37 33 36.8 37 37 40', '#6e8a5c', .4, 'opacity=".7"');
    // battle marks: dinks, dents, scrapes and a scorch across the cheek
    const dink = (x, y, r) => C(x, y, r, '#2a3826') + P(`M${x - r} ${y} A${r} ${r} 0 0 1 ${x + r} ${y}`, 'none', `stroke="#9ab08a" stroke-width=".35" opacity=".8"`);
    s += dink(40.6, 27.6, .9) + dink(55.6, 28.4, .7) + dink(60.4, 47.6, .8) + dink(39.4, 46.6, .6) + dink(63.4, 55.2, .5) + dink(52.6, 24.2, .5);
    s += line('M42 30.4 L47.6 27.8 M43 31.6 L46 30.2', '#d8d4c0', .35, 'opacity=".8"') + line('M57 45 L62 41.6 M57.6 46.6 L61 44.4', '#d8d4c0', .35, 'opacity=".7"') + line('M38.4 50.4 L42 52.6', '#d8d4c0', .35, 'opacity=".7"');
    s += E(59.6, 53.6, 3.4, 1.6, '#1a1c14', 'opacity=".45" transform="rotate(-24 59.6 53.6)"') + line('M45.6 23.2 L44.4 26.4 L46 28', '#1e2a1a', .45);
    // rangefinder stalk detail: a hinge, rivets and a cable
    s += C(66.6, 39, 1.2, '#2a2d32') + C(66.6, 39, .5, '#8a8e96') + line('M67.2 37 C68.6 30 69 24 69.6 20', '#1a1c20', .4) + [22, 26, 30].map((y) => C(69.2 - (30 - y) * .03, y, .35, '#8a8e96')).join('');
    return s; };
  // Kylo's base card with a neck: the helmet sits on a dark neck and a quilted cowl joins it to the shoulders
  A11.kyloNeck = (svg) => { const k = svg.indexOf('<path d="M34 44 C34 27.5 41 21.5 50 21.5 C59 21.5 66 27.5 66 44 L65 62'); if (k < 0) return svg;
    const add = P('M41.6 60 L58.4 60 L59.6 76 L40.4 76Z', '#0e0e10') + P('M50 60 L58.4 60 L59.6 76 L50 76Z', '#000', 'opacity=".3"') + line('M42 66 Q50 67.4 58 66 M41.6 70 Q50 71.4 58.4 70', '#26262a', .6)
      + P('M34 72 Q50 64.6 66 72 L64 78.6 Q50 72.4 36 78.6Z', '#202024') + line('M36 74 Q50 67.6 64 74', '#34343a', .5) + line('M40 73 L39 77 M45 71 L44.4 75.6 M50 70.4 V75 M55 71 L55.6 75.6 M60 73 L61 77', '#141416', .5);
    return svg.slice(0, k) + add + svg.slice(k); };
})(window);
// Rounds 12-14: Chewbacca's neck and Kashyyyk, Grogu's card, the two Grogu skins (approved Dec 13).
// Round 12: Kylo Ren redrawn from scratch, Chewbacca's neck, and Grogu (normal card + two skins).
(function (root) {
  const { P, E, C, R, L } = root.Art.kit; const A = root.Art14 = {};
  let gid = 0; const pre = 'a14' + Math.floor(Math.random() * 1e4).toString(36);
  const LG = (stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => { const id = pre + (++gid); return [`url(#${id})`, `<defs><linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient></defs>`]; };
  const RG = (stops, cx = .5, cy = .5, r = .5) => { const id = pre + (++gid); return [`url(#${id})`, `<defs><radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient></defs>`]; };
  const line = (d, c, w, x = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const rnd = (seed) => { let x = seed; return () => ((x = (x * 9301 + 49297) % 233280) / 233280); };
  const svg = (inner) => `<svg class="art" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${inner}</svg>`;

  // ---------------- Kylo Ren ----------------
  A.kylo = (o = {}) => { const r = rnd(12);
    const [bg, bgd] = LG([[0, '#e2564a'], [0.55, '#c8342e'], [1, '#f0a090']], 0, 0, 1, 1);
    const [chrome, chd] = LG([[0, '#f4f6fa'], [0.45, '#9aa2ae'], [0.55, '#5a616c'], [1, '#d8dce4']]);
    const [hood, hdd] = LG([[0, '#2a2226'], [1, '#0c0a0c']], 0, 0, 1, 0);
    let s = bgd + chd + hdd; if (o.scene) s += o.scene; else { s += R(0, 0, 100, 100, '#f6ece8');
    // a painted red panel with dry-brush edges, like a poster
    s += P('M6 8 L94 5 L97 30 L93 60 L96 92 L8 95 L4 70 L7 40Z', bg);
    s += Array.from({ length: 14 }, () => { const y = (r() * 82 + 8).toFixed(1); const x = (10 + r() * 30).toFixed(1); return line(`M${x} ${y} l${(20 + r() * 30).toFixed(1)} ${(r() * 2 - 1).toFixed(1)}`, r() < .5 ? '#ff9a88' : '#a82822', (.4 + r() * 1.2).toFixed(2), `opacity="${(.25 + r() * .3).toFixed(2)}"`); }).join('');
    s += Array.from({ length: 10 }, () => line(`M${(r() * 8).toFixed(1)} ${(r() * 100).toFixed(1)} l${(3 + r() * 6).toFixed(1)} 0`, '#f6ece8', 1.4, 'opacity=".9"')).join('') + Array.from({ length: 10 }, () => line(`M${(92 + r() * 8).toFixed(1)} ${(r() * 100).toFixed(1)} l${-(3 + r() * 6).toFixed(1)} 0`, '#f6ece8', 1.4, 'opacity=".9"')).join('');
    }
    // cloak and shoulders
    s += P('M-2 100 C0 84 12 74 28 70 L72 70 C88 74 100 84 102 100Z', '#151214') + P('M50 70 L72 70 C88 74 100 84 102 100 L50 100Z', '#000', 'opacity=".25"');
    s += line('M6 96 C10 86 18 79 28 75 M94 96 C90 86 82 79 72 75', '#3a2a2e', .8) + line('M2 100 C4 90 10 82 20 77', '#e8746a', .6, 'opacity=".5"');
    if (o.hood !== false) {
    // the hood: deep, pointed, framing the helmet, red light on its left rim
    s += P('M20 100 C19 76 22 54 28 38 C33 24 41 13 50 12 C59 13 67 24 72 38 C78 54 81 76 80 100Z', hood);
    s += line('M21 98 C20 76 23 54 29 38 C34 25 41 15 50 13.4', '#d85a50', .9, 'opacity=".6"') + line('M70 34 C76 50 79 70 79 96', '#3a3036', .6);
    s += line('M26 80 C27 66 29 54 33 44 M74 80 C73 66 71 54 67 44 M30 92 C30 80 31 70 33 62', '#0a0809', .7);
    s += P('M32 54 C31 36 39 20 50 19 C61 20 69 36 68 54 L67 70 L33 70Z', '#070506');
    } else {
      // no hood: the cape hangs from padded shoulders, a quilted tunic with a high collar
      s += P('M14 100 C16 84 24 76 36 72 L64 72 C76 76 84 84 86 100Z', '#1a1a1e') + Array.from({ length: 6 }, (_, i) => line(`M${30 + i * 8} 76 V100`, '#26262c', .6)).join('') + Array.from({ length: 4 }, (_, i) => line(`M24 ${80 + i * 5} H76`, '#26262c', .5)).join('') + P('M40 62 L60 62 L61 72 L39 72Z', '#0e0e10') + line('M41 66 H59 M41 69 H59', '#222228', .5) + P('M8 100 C10 84 18 74 30 70 L34 74 C26 80 22 90 22 100Z', '#0e0c0e') + P('M92 100 C90 84 82 74 70 70 L66 74 C74 80 78 90 78 100Z', '#0e0c0e');
    }
    // the cowl: layered wraps of cloth across the chest
    s += P('M28 68 Q50 80 72 68 L74 76 Q50 90 26 76Z', '#22181a') + P('M30 74 Q50 86 70 74 L71 80 Q50 94 29 80Z', '#1a1214') + line('M30 70 Q50 81 70 70 M31 76 Q50 87 69 76 M32 81 Q50 92 68 81', '#3a2a2c', .6) + line('M28 70 Q36 76 44 78', '#e8746a', .5, 'opacity=".5"');
    // helmet: black dome, chrome brow band with grooves, the visor slit and centre bar, chin grille
    s += P('M36 46 C36 31 42 25 50 25 C58 25 64 31 64 46 L64.6 56 C62 63 57 67 50 67 C43 67 38 63 35.4 56Z', '#16151a');
    s += P('M50 25 C58 25 64 31 64 46 L64.6 56 C62 63 57 67 50 67Z', '#000', 'opacity=".22"') + P('M40 30 C43 27 47 26 50 26 L50 28 C47 28 44 29 41.6 31Z', '#fff', 'opacity=".18"');
    s += P('M36.2 37 Q50 32.6 63.8 37 L64 43.4 Q50 39 36 43.4Z', chrome) + [34.6, 36, 37.4, 38.8, 40.2].map((y, i) => line(`M${36.6 + i * .1} ${y + 2.6} Q50 ${y - 1.6} ${63.4 - i * .1} ${y + 2.6}`, '#3a3e46', .35)).join('');
    s += P('M36 43.6 Q50 39.4 64 43.6 L63 47.6 L53.4 47.2 L52.6 59 L47.4 59 L46.6 47.2 L37 47.6Z', '#030304');
    s += line('M36.4 43.8 Q50 39.6 63.6 43.8 M37 47.6 L46.6 47.2 L47.4 59 L52.6 59 L53.4 47.2 L63 47.6', '#c8ccd4', .55);
    s += P('M37.2 48.4 L46 48 L46.4 57 L40 58.6 L38 55Z', '#24232a') + P('M62.8 48.4 L54 48 L53.6 57 L60 58.6 L62 55Z', '#1c1b20');
    s += P('M43 60.4 L57 60.4 L55.6 65.4 L44.4 65.4Z', '#2a2a30') + R(44.2, 61.4, 11.6, 2.4, chrome, 'rx=".4"') + [46.4, 48.6, 50.8, 53].map((x) => line(`M${x} 61.6 V63.6`, '#3a3e46', .4)).join('');
    s += P('M35.4 46 L37 48.4 L38 55 L35.4 56Z', '#26252c') + P('M64.6 46 L63 48.4 L62 55 L64.6 56Z', '#121116');
    // arms: ribbed sleeves reaching in to a two-handed grip on the crossguard saber
    const rib = (d, n) => Array.from({ length: n }, (_, i) => d(i)).join('');
    s += P('M8 100 C10 90 18 84 30 84 C38 84 44 86 48 90 L46 98 C40 95 32 94 24 96 L20 100Z', '#1a1719') + rib((i) => line(`M${14 + i * 3.4} ${97 - i * .9} Q${16 + i * 3.4} ${91 - i * .5} ${15 + i * 3.4} ${86 - i * .2}`, '#332c30', .7), 9);
    s += P('M92 100 C90 88 82 80 70 80 C62 80 57 83 54 88 L56 96 C62 93 70 92 78 94 L82 100Z', '#1d1a1c') + rib((i) => line(`M${86 - i * 3.4} ${97 - i * .9} Q${84 - i * 3.4} ${89 - i * .5} ${85 - i * 3.4} ${82 - i * .2}`, '#363034', .7), 8);
    // the saber: unstable red blade up and across to the left, short crackling quillons
    const blade = (x1, y1, x2, y2, w) => `<g style="filter:drop-shadow(0 0 2.4px #ff2a1a) drop-shadow(0 0 6px #ff1a0a)">${line(`M${x1} ${y1} L${x2} ${y2}`, '#ff3a2a', w * 2.4, 'opacity=".85"')}${line(`M${x1} ${y1} L${x2} ${y2}`, '#ffe6e0', w)}</g>`;
    s += blade(50, 82, -6, 30, 1.2) + Array.from({ length: 7 }, () => { const t = .1 + r() * .85; const x = 50 - 56 * t, y = 82 - 52 * t; return line(`M${x.toFixed(1)} ${y.toFixed(1)} l${(r() * 3 - 1.5).toFixed(1)} ${(r() * 3 - 1.5).toFixed(1)}`, '#ffb0a0', .5, 'opacity=".8"'); }).join('');
    s += blade(51.4, 82.4, 55.4, 77.6, .8) + blade(48.6, 83.6, 44.8, 88, .8);
    s += `<g transform="rotate(-43 52 86)">${R(48, 83, 12, 5, '#2a2c32', 'rx="1"')}${R(50, 83, 1.4, 5, '#8a8e96')}${R(54, 83, 1.4, 5, '#8a8e96')}${R(58.6, 83.4, 2, 4.2, '#4a3a30')}</g>`;
    s += E(47, 89, 4.4, 3.8, '#0e0c0e') + E(55.4, 85.6, 4.4, 3.8, '#121012') + line('M44 88 Q47 86 50 88 M52.4 84.6 Q55.4 82.6 58.4 84.6', '#2e282c', .5);
    // red light from the blade on the hood and helmet
    s += P('M36 46 C36 34 40 28 44 26', 'none', 'stroke="#ff5a4a" stroke-width=".6" opacity=".6"') + line('M33 54 C33 62 34 66 36 70', '#ff4a3a', .6, 'opacity=".5"');
    if (o.extra) s += o.extra;
    return svg(s); };

  // ---------------- Chewbacca: a fur neck under the head ----------------
  A.chewNeck = (b) => { const k = b.indexOf('<path d="M34 50 C32 30'); if (k < 0) return b;
    const nk = P('M37 58 C37 70 41 77 50 79 C59 77 63 70 63 58 L66 74 C62 82 38 82 34 74Z', '#6a4526') + P('M39 64 L36 77 L42 75 L44 81 L48 75 L52 81 L56 75 L60 79 L62 71 L64 77 L63 62Z', '#7a5230') + line('M40 66 L38 75 M46 70 L45 78 M54 70 L55 78 M60 66 L62 75', '#553619', .8);
    return b.slice(0, k) + nk + b.slice(k); };

  // ---------------- Grogu ----------------
  // head at (x,y), k = scale. hands optional.
  const groguHead = (x, y, k = 1) => { const [sk, skd] = RG([[0, '#b8d4a0'], [0.7, '#94b47c'], [1, '#7a9a66']], .45, .4, .6);
    return skd + `<g transform="translate(${x} ${y}) scale(${k})">`
      + P('M-11 -2 L-44 -10 C-40 2 -26 8 -11 9Z', '#94b47c') + P('M11 -2 L44 -10 C40 2 26 8 11 9Z', '#8aac72')
      + P('M-12 0 L-38 -6 C-34 1 -24 5 -12 6Z', '#e8a090', 'opacity=".75"') + P('M12 0 L38 -6 C34 1 24 5 12 6Z', '#e09888', 'opacity=".75"')
      + line('M-30 -6 C-26 -3 -20 -1 -14 0 M30 -6 C26 -3 20 -1 14 0', '#7a9a66', .5)
      + E(0, 1, 14, 14.6, sk) + P('M0 -13.6 C8 -13.6 14 -7 14 1 C14 9 8 15.6 0 15.6 C6 12 9 7 9 1 C9 -6 5 -11 0 -13.6Z', '#000', 'opacity=".08"')
      + line('M-8 -8 Q0 -10.6 8 -8 M-6 -5.4 Q0 -7.4 6 -5.4', '#7e9e68', .5) + line('M-5 -11.6 Q-4.6 -14.2 -3.8 -12.8 M-1 -12.8 Q-.4 -15.4 .4 -13.4 M3 -12.4 Q3.8 -14.8 4.4 -12.6 M6 -10.8 Q7 -12.8 7.4 -11', '#f0ece4', .35)
      + E(-6, 1.6, 4.6, 4.4, '#120c08') + E(6, 1.6, 4.6, 4.4, '#120c08') + E(-6, 1.6, 4.6, 4.4, 'none', 'stroke="#6a8a56" stroke-width=".5"') + E(6, 1.6, 4.6, 4.4, 'none', 'stroke="#6a8a56" stroke-width=".5"')
      + C(-4.4, -.2, 1.4, '#fff') + C(7.6, -.2, 1.4, '#fff') + C(-7.4, 3.4, .6, '#fff', 'opacity=".6"') + C(4.6, 3.4, .6, '#fff', 'opacity=".6"')
      + line('M-1 6.4 Q0 7.2 1 6.4', '#5a7a4a', .6) + line('M-2 9.4 Q0 10.4 2 9.4', '#6a8a56', .7) + '</g>'; };
  const robe = (x, y, w) => P(`M${x - w} 100 C${x - w} ${y + 10} ${x - w * .6} ${y} ${x} ${y} C${x + w * .6} ${y} ${x + w} ${y + 10} ${x + w} 100Z`, '#b09a7a')
    + P(`M${x - w * .62} ${y + 4} C${x - w * .4} ${y - 4} ${x + w * .4} ${y - 4} ${x + w * .62} ${y + 4} C${x + w * .4} ${y + 8} ${x - w * .4} ${y + 8} ${x - w * .62} ${y + 4}Z`, '#c8b494')
    + Array.from({ length: 9 }, (_, i) => line(`M${x - w * .55 + i * w * .14} ${y + 1} Q${x - w * .55 + i * w * .14 + 1} ${y + 4} ${x - w * .55 + i * w * .14} ${y + 7}`, '#a08868', .5)).join('')
    + line(`M${x - w * .8} ${y + 16} Q${x - w * .6} ${y + 26} ${x - w * .7} ${y + 36} M${x + w * .8} ${y + 16} Q${x + w * .6} ${y + 26} ${x + w * .7} ${y + 36}`, '#9a8464', .6);
  const hand = (x, y, flip = 1) => `<g transform="translate(${x} ${y}) scale(${flip} 1)">${E(0, 0, 3.2, 2.6, '#9cbc84')}${[-2, 0, 2].map((dx) => E(dx, 2, .9, 1.6, '#9cbc84')).join('')}${[-2, 0, 2].map((dx) => E(dx, 3.2, .5, .4, '#e8b090')).join('')}</g>`;

  // the normal card, for reference
  A.grogu = () => root.Art.unitArt ? '' : '';

  // Skin 1: the blue cookie, at the school desk on Nevarro
  A.groguCookie = () => { const [wall, wd] = LG([[0, '#5a6a78'], [1, '#3a4652']]); let s = wd + R(0, 0, 100, 100, wall);
    s += `<g opacity=".35">${R(0, 10, 100, .6, '#8a9aa8')}${R(0, 40, 100, .6, '#8a9aa8')}${[20, 48, 76].map((x) => R(x, 0, .6, 70, '#2a3440')).join('')}</g>`;
    // a learning screen with glyphs, and the droid teacher's head at the edge
    s += R(56, 10, 38, 22, '#0e1a24', 'rx="1.6"') + R(57.4, 11.4, 35.2, 19.2, '#12324a') + `<g fill="#6ad0ff" opacity=".8">${[[60, 14, 8], [60, 18, 14], [60, 22, 10], [76, 14, 12], [76, 20, 8]].map(([x, y, w]) => R(x, y, w, 1.2)).join('')}${C(86, 25, 3, '#ffd27a')}</g>`;
    s += `<g transform="translate(8 22)">${C(0, 0, 7, '#8a8e96')}${C(0, 0, 5.4, '#a8acb4')}${C(-2, -1, 1.6, '#1a1c20')}${C(2.4, -1, 1.6, '#1a1c20')}${C(-2, -1, .6, '#5ae0ff')}${C(2.4, -1, .6, '#5ae0ff')}${R(-1, 7, 2, 6, '#6a6e76')}</g>`;
    // light-blue quilted chair back behind him
    s += R(14, 46, 72, 40, '#9ec8e0', 'rx="6"') + Array.from({ length: 6 }, (_, i) => line(`M${18 + i * 12} 48 V84`, '#86b4cc', .6)).join('') + Array.from({ length: 4 }, (_, i) => line(`M16 ${54 + i * 9} H84`, '#86b4cc', .6)).join('');
    s += robe(50, 70, 30) + groguHead(50, 54, 1);
    // the desk in front, with crumbs and the bitten blue macaron in his hand
    s += P('M0 88 L100 84 L100 100 L0 100Z', '#c8b8a0') + P('M0 88 L100 84 L100 86 L0 90Z', '#e0d4c0') + `<g fill="#7ad0e0">${[[60, 88], [64, 87.4], [66, 89], [70, 88]].map(([x, y]) => C(x, y, .6)).join('')}</g>`;
    s += hand(28, 80, -1) + `<g transform="translate(24 74) rotate(-12)">${E(0, 0, 7, 4.6, '#5ad0e6')}${E(0, -1.4, 7, 2, '#8ae4f2')}${R(-7, -.6, 14, 1.4, '#e8f6fa')}${E(0, 1.6, 7, 2, '#4ac0d6')}${C(6, -2, 2.6, '#c8b8a0')}${C(5.4, 1.6, 2.2, '#c8b8a0')}</g>` + hand(25, 78.4, -1);
    s += hand(72, 84, 1) + `<g transform="translate(80 80)">${R(-6, -3, 12, 8, '#c8ccd4', 'rx="1.2"')}${R(-6, -3, 12, 2, '#e8ecf0')}${R(-2, -6, 4, 3, '#2a2c32')}</g>`;
    return svg(s); };

  // Skin 2: in his hover pram, lid open
  A.groguPram = () => { const [sky, sd] = LG([[0, '#f0a868'], [0.6, '#f6cc94'], [1, '#f8e2bc']]); const [pod, pdd] = LG([[0, '#f2f2ee'], [0.6, '#c8c8c2'], [1, '#8a8a84']], 0, 0, 0, 1); const [lid, ld] = LG([[0, '#e8e8e4'], [1, '#a8a8a2']], 0, 0, 1, 0); const r = rnd(5);
    let s = sd + pdd + ld + R(0, 0, 100, 100, sky) + C(80, 18, 6, '#fff4dc', 'opacity=".9"');
    s += P('M0 70 L10 60 L18 64 L30 54 L40 62 L52 56 L66 62 L78 54 L90 62 L100 58 L100 100 L0 100Z', '#d89a62') + P('M0 80 Q30 72 60 78 T100 76 V100 H0Z', '#c88a52');
    // hover glow under the pram
    const [hg, hgd] = RG([[0, '#9ae8ff', .7], [1, '#9ae8ff', 0]]); s += hgd + E(50, 92, 30, 5, hg);
    // the lid, swung up behind him, with hinges and seams
    s += P('M16 60 C16 32 32 18 50 18 C68 18 84 32 84 60 L78 60 C78 36 66 24 50 24 C34 24 22 36 22 60Z', lid) + P('M22 60 C22 36 34 24 50 24 C66 24 78 36 78 60Z', '#c89a5a') + P('M22 60 C22 36 34 24 50 24 C66 24 78 36 78 60Z', '#000', 'opacity=".12"');
    s += line('M28 40 C34 30 42 26 50 26 M24 52 C24 46 26 42 28 40', '#b07a40', .5);
    // Grogu, sitting in it: robe, head, hands on the rim
    s += `<defs><clipPath id="${pre}pc"><rect x="0" y="0" width="100" height="64"/></clipPath></defs><g clip-path="url(#${pre}pc)">${robe(50, 58, 20)}</g>` + groguHead(50, 46, .92);
    // the pod: round bottom, rim, three buttons, weathering
    s += P('M12 62 C12 80 28 92 50 92 C72 92 88 80 88 62Z', pod) + P('M50 62 L88 62 C88 80 72 92 50 92Z', '#000', 'opacity=".1"') + R(11, 59.4, 78, 5, '#e6e6e2', 'rx="2.4"') + R(11, 63.4, 78, 1, '#9a9a94');
    s += [[30, 74, 3, 1.4], [64, 82, 4, 1.6], [74, 70, 2.4, 1.2], [40, 86, 3, 1.2], [20, 68, 2, 1]].map(([x, y, w, h]) => E(x, y, w, h, '#7a7a72', 'opacity=".45"')).join('');
    s += R(40, 70, 20, 5.4, '#d4d4ce', 'rx="1"') + [42, 48, 54].map((x) => R(x, 71, 4, 3.4, 'none', 'stroke="#5a5a54" stroke-width=".6"')).join('');
    // hinges on either side
    s += [[13, 54], [87, 54]].map(([x, y]) => `<g transform="translate(${x} ${y})">${R(-3.4, -4, 6.8, 10, '#d8d8d2', 'rx="1.4"')}${R(-2.4, -2.6, 4.8, 7, '#b8b8b2', 'rx="1"')}${line('M-2.4 -1 H2.4 M-2.4 1 H2.4 M-2.4 3 H2.4', '#8a8a84', .4)}</g>`).join('');
    s += hand(36, 59, -1) + hand(64, 59, 1);
    s += P('M16 62 C18 70 22 76 28 80', 'none', 'stroke="#fff" stroke-width="1" opacity=".55"');
    s += Array.from({ length: 10 }, () => C((r() * 100).toFixed(1), (70 + r() * 30).toFixed(1), (.3 + r() * .4).toFixed(2), '#f8e2bc', 'opacity=".6"')).join('');
    return svg(s); };

  // ================= Round 13 =================
  const cutAt = (svg, marker, scene) => { const open = svg.indexOf('>') + 1; const k = svg.indexOf(marker, open); if (k < 0) return svg; const gone = svg.slice(open, k); const defs = (gone.match(/<defs>[\s\S]*?<\/defs>/g) || []).join(''); return svg.slice(0, open) + scene + defs + svg.slice(k); };
  // Kashyyyk: giant wroshyr trees, a treehouse village with lit windows, mist, no moon
  const kashyyyk = () => { const [sky, sd] = LG([[0, '#9cc4b0'], [0.55, '#5e8a6a'], [1, '#2a4630']]); const r = rnd(21); let s = sd + R(0, 0, 100, 100, sky);
    s += `<g fill="#cfe6d4" opacity=".35">${E(20, 30, 30, 4)}${E(80, 40, 30, 4)}</g>`;
    const trunk = (x, w, c, d) => P(`M${x} 100 C${x + 2} 70 ${x - 2} 30 ${x + 1} -2 L${x + w} -2 C${x + w + 2} 30 ${x + w - 2} 70 ${x + w + 4} 100Z`, c) + Array.from({ length: 4 }, (_, i) => line(`M${x + w * (.2 + i * .2)} 0 Q${x + w * (.15 + i * .2)} 50 ${x + w * (.25 + i * .2)} 100`, d, .5)).join('');
    s += trunk(6, 9, '#4a5a44', '#3a4a36') + trunk(80, 10, '#4a5a44', '#3a4a36');
    s += trunk(-6, 14, '#5a4a32', '#3e3222') + trunk(88, 16, '#5a4a32', '#3e3222');
    // treehouse platforms ringing the trunks with lit windows, rope bridges
    const house = (x, y, w) => P(`M${x - w} ${y} Q${x} ${y - w * .7} ${x + w} ${y}Z`, '#6a5236') + R(x - w, y, w * 2, 2.4, '#4a3824') + [-.6, -.2, .2, .6].map((t) => R(x + t * w - .6, y - w * .3, 1.2, 1.4, '#ffcf7a', 'opacity=".9"')).join('') + line(`M${x - w} ${y + 2.4} L${x - w + 2} ${y + 8} M${x + w} ${y + 2.4} L${x + w - 2} ${y + 8}`, '#3e3222', .6);
    s += house(10, 34, 9) + house(90, 28, 10) + house(12, 62, 7) + house(88, 58, 8) + line('M19 35 Q50 44 80 29', '#5a4630', .8) + line('M19 33 Q50 42 80 27', '#5a4630', .4) + line('M18 63 Q50 72 81 59', '#5a4630', .7);
    s += `<g fill="#2e4a2c">${Array.from({ length: 14 }, () => E((r() * 100).toFixed(1), (r() * 24 + 2).toFixed(1), (4 + r() * 6).toFixed(1), (2 + r() * 2).toFixed(1), '', 'opacity=".7"')).join('')}</g>`;
    s += `<g fill="#dff0e0" opacity=".25">${E(50, 86, 60, 6)}</g>`;
    return s; };
  A.chew2 = (b) => { let s = cutAt(b, '<path d="M4 100 C6 81', kashyyyk()); const k = s.indexOf('<path d="M34 50 C32 30'); if (k < 0) return s;
    // a broad fur neck that widens into the shoulders, with strands hanging over the shoulder line
    const nk = P('M36 56 C35 66 34 72 30 78 L70 78 C66 72 65 66 64 56Z', '#73502c') + P('M50 60 C58 62 64 58 64 56 C65 66 66 72 70 78 L50 78Z', '#000', 'opacity=".12"')
      + Array.from({ length: 13 }, (_, i) => { const x = 30 + i * 3.4; const y = 74 + (i % 3) * 1.6; return P(`M${x - 1.6} ${y - 6} Q${x} ${y + 4} ${x + .4} ${y + 6.4} Q${x + 1} ${y + 3} ${x + 1.8} ${y - 6}Z`, i % 2 ? '#6a4526' : '#7a5230'); }).join('')
      + Array.from({ length: 9 }, (_, i) => line(`M${36 + i * 3.6} ${60 + (i % 2) * 2} Q${35 + i * 3.6} ${68} ${36.6 + i * 3.6} ${76 + (i % 3)}`, '#553619', .7)).join('');
    return s.slice(0, k) + nk + s.slice(k); };

  // Grogu's normal card, slimmer: a small robed body, a little neck, hands at the collar
  A.grogu2 = () => { let s = root.Art.kit.SCENES.warm();
    s += P('M26 100 C26 86 34 78 44 76 L56 76 C66 78 74 86 74 100Z', '#c9b48c') + P('M50 76 L56 76 C66 78 74 86 74 100 L50 100Z', '#000', 'opacity=".14"') + line('M34 86 Q36 94 34 100 M66 86 Q64 94 66 100 M50 82 V100', '#a8946c', .6);
    s += P('M46 64 L54 64 L55 74 L45 74Z', '#94b47c') + P('M50 64 L54 64 L55 74 L50 74Z', '#000', 'opacity=".15"');
    s += P('M36 77 C40 71 60 71 64 77 C60 81 40 81 36 77Z', '#e0cfa8') + Array.from({ length: 8 }, (_, i) => line(`M${38.6 + i * 3.2} 74.4 Q${39.4 + i * 3.2} 77 ${38.6 + i * 3.2} 79.6`, '#b39e76', .6)).join('');
    s += groguHead(50, 52, .98) + hand(42, 80, -1) + hand(58, 80, 1);
    return svg(s); };

  // Skin: the blue cookie, rebuilt. One hand brings the bitten macaron up to his mouth, the other rests on the desk.
  A.groguCookie2 = () => { const [wall, wd] = LG([[0, '#d8b48a'], [1, '#b08a62']]); const [win, wnd] = LG([[0, '#ff8a4a'], [1, '#ffd08a']]); let s = wd + wnd + R(0, 0, 100, 100, wall);
    // Nevarro schoolroom: rounded adobe wall, arched window with the lava-lit sky, a shelf, the droid teacher's lesson screen
    s += P('M0 0 H100 V8 Q50 2 0 8Z', '#9a7450') + R(0, 62, 100, 2, '#9a7450', 'opacity=".5"');
    s += P('M8 46 L8 22 Q18 10 28 22 L28 46Z', '#6a4a30') + P('M10 44 L10 23 Q18 13 26 23 L26 44Z', win) + P('M10 36 L14 30 L18 34 L22 28 L26 33 L26 44 L10 44Z', '#3a2218') + line('M18 13 V44 M10 30 H26', '#6a4a30', .8);
    s += R(66, 12, 28, 18, '#1a1410', 'rx="2"') + R(67.4, 13.4, 25.2, 15.2, '#123a48') + `<g fill="#7ae0ff">${[[70, 16, 10], [70, 19.4, 16], [70, 22.8, 12]].map(([x, y, w]) => R(x, y, w, 1.2)).join('')}${C(88, 24, 2.4, '#ffd27a')}${line('M84 17 l2 2 l3 -4', '#9affb0', .8)}</g>`;
    s += `<g transform="translate(80 40)">${R(-4, -2, 8, 10, '#8a8e96', 'rx="2"')}${C(0, -5, 4.4, '#a8acb4')}${R(-3, -6, 6, 2.4, '#1a1c20', 'rx="1"')}${C(-1.4, -4.8, .7, '#5ae0ff')}${C(1.4, -4.8, .7, '#5ae0ff')}${line('M-4 2 L-8 6 M4 2 L7 -1', '#6a6e76', 1.2)}</g>`;
    s += R(36, 30, 18, 1.6, '#7a5638') + `<g>${R(38, 24, 3, 6, '#c84a3a')}${R(42, 25, 3, 5, '#3a7ac8')}${R(46, 23, 2.6, 7, '#e0b83a')}${C(51, 27.6, 2.4, '#6ab06a')}</g>`;
    // light-blue chair back
    s += R(18, 50, 64, 40, '#a8d4ea', 'rx="8"') + Array.from({ length: 5 }, (_, i) => line(`M${26 + i * 12} 52 V88`, '#8cbcd4', .7)).join('') + Array.from({ length: 3 }, (_, i) => line(`M20 ${60 + i * 9} H80`, '#8cbcd4', .7)).join('');
    s += robe(50, 72, 22) + P('M46 64 L54 64 L55 73 L45 73Z', '#94b47c') + groguHead(50, 52, 1);
    // the desk with crumbs
    s += P('M0 90 L100 86 L100 100 L0 100Z', '#9a6a44') + P('M0 90 L100 86 L100 88 L0 92Z', '#c08a5a') + `<g fill="#6ad0e6">${[[62, 89], [66, 88.4], [69, 89.6], [58, 90]].map(([x, y]) => C(x, y, .6)).join('')}</g>` + `<g fill="#f4e6cc">${[[64, 89.6], [60, 88.6]].map(([x, y]) => C(x, y, .4)).join('')}</g>`;
    s += hand(66, 86, 1);
    // the macaron: two domed shells with ruffled feet, cream filling, a bite out of one side, held up at his mouth
    const mac = `<defs><mask id="${pre}bite"><rect x="-10" y="-10" width="20" height="20" fill="#fff"/><circle cx="7.6" cy="1" r="3.4" fill="#000"/><circle cx="6.4" cy="-2.6" r="1.8" fill="#000"/><circle cx="6.8" cy="4" r="2" fill="#000"/></mask></defs><g transform="translate(43.6 65.4) rotate(-26) scale(.82)"><g mask="url(#${pre}bite)">${P('M-7 -1 Q-7 -6 0 -6.4 Q7 -6 7 -1Z', '#5ad0e6')}${P('M-6 -4.6 Q0 -6.6 5 -4.8', 'none', 'stroke="#aaf0fa" stroke-width=".8" stroke-linecap="round"')}${Array.from({ length: 10 }, (_, i) => C(-6.6 + i * 1.46, -.8, .8, '#46bcd2')).join('')}${R(-7, -.4, 14, 2, '#fdf4e8', 'rx="1"')}${Array.from({ length: 10 }, (_, i) => C(-6.6 + i * 1.46, 2, .8, '#46bcd2')).join('')}${P('M-7 2.4 Q-7 7 0 7.2 Q7 7 7 2.4Z', '#4ac4da')}</g>${P('M4.4 -2.4 Q3.8 1 4.6 3.6', 'none', 'stroke="#f6eadc" stroke-width="1" stroke-linecap="round"')}</g>`;
    s += mac + hand(39.4, 70, -1) + `<g fill="#5ad0e6">${C(50.4, 64.6, .5)}${C(52, 65.8, .4)}</g>`;
    // happy cheeks
    s += `<g fill="#ff9a9a" opacity=".35">${E(42.6, 58, 2.4, 1.4)}${E(57.4, 58, 2.4, 1.4)}</g>`;
    return svg(s); };

  // Skin: the hover pram, with a richer desert behind: rock arches, the Razor Crest landed, a settlement, clouds
  A.groguPram2 = () => { let s = A.groguPram(); const k = s.indexOf('<defs>', s.indexOf('<path d="M0 80 Q30 72')); 
    const [sky, sd] = LG([[0, '#f2a868'], [0.5, '#f6cc94'], [1, '#f8e2bc']]);
    let bg = sd + R(0, 0, 100, 100, sky) + `<g fill="#fff4e4" opacity=".7">${E(18, 14, 14, 2.6)}${E(26, 12, 8, 2)}${E(70, 30, 12, 2)}</g>` + C(80, 18, 6, '#fff4dc', 'opacity=".95"');
    bg += P('M0 66 L6 50 L10 52 L14 40 L20 42 L22 56 L30 60 L0 70Z', '#c47a48') + P('M70 62 L74 44 L80 44 L82 34 L88 34 L90 46 L96 48 L100 62Z', '#b86e40') + P('M76 62 Q80 50 86 62Z', '#f6cc94');
    bg += P('M0 70 L10 60 L18 64 L30 54 L40 62 L52 56 L66 62 L78 54 L90 62 L100 58 L100 100 L0 100Z', '#d89a62');
    bg += `<g transform="translate(14 60)">${P('M0 0 L14 -1 L18 1 L14 3 L0 3Z', '#8a8274')}${R(2, -3, 6, 3, '#7a7264')}${R(16, -1.4, 3, 1.4, '#5a544a')}${line('M3 3 L1 6 M12 3 L14 6', '#5a544a', .6)}</g>`;
    bg += `<g fill="#e8b47a">${[[44, 58, 3], [50, 57, 2.4], [56, 58, 3.4]].map(([x, y, r]) => P(`M${x - r} ${y} A${r} ${r} 0 0 1 ${x + r} ${y}Z`)).join('')}</g><g fill="#5a3a24">${[[44, 57], [56, 57.4]].map(([x, y]) => R(x - .6, y - 1, 1.2, 1)).join('')}</g>`;
    bg += `<g transform="translate(20 14) rotate(-8)">${line('M-16 1 H-2', '#fff', .8, 'opacity=".6"')}${R(-2, -1.4, 14, 3, '#8a8274', 'rx=".8"')}${R(10, -2.4, 4, 5, '#6a6254')}${R(-3.4, -2.4, 3, 1.4, '#6a6254')}${R(-3.4, 1.6, 3, 1.4, '#6a6254')}${C(-3.6, -1.6, .8, '#9ae8ff')}${C(-3.6, 2.4, .8, '#9ae8ff')}</g>`;
    bg += `<g transform="translate(5 74)" fill="#6a4a30">${R(-1, -22, 2, 22)}${R(-3.4, -18, 6.8, 1.4)}${R(-2.6, -12, 5.2, 1.2)}${C(0, -22.6, 1.6)}${line('M0 -24 V-28', '#6a4a30', .5)}</g>` + `<g transform="translate(94 78)" fill="#7a5a3a">${P('M-6 0 Q-4 -10 0 -12 Q4 -10 6 0Z')}${R(-1.4, -4, 2.8, 4, '#3a2418')}</g>`;
    bg += `<g fill="#7a5a3a" opacity=".55">${[[8, 92], [18, 96], [30, 94], [74, 95], [86, 92]].map(([x, y]) => E(x, y, 1.6, .7)).join('')}</g>` + Array.from({ length: 6 }, (_, i) => E(6 + i * 3.6, 84 + (i % 2) * 2, .9, .5, '#a86a3a', 'opacity=".6"')).join('');
    bg += P('M0 80 Q30 72 60 78 T100 76 V100 H0Z', '#c88a52') + `<g fill="#a86a3a" opacity=".5">${E(20, 86, 6, 1)}${E(80, 90, 8, 1.2)}</g>`;
    const hg = s.indexOf('<defs><radialGradient'); const startHover = s.indexOf('<defs><radialGradient', s.indexOf('#d89a62'));
    const i0 = s.indexOf('>') + 1; const keepDefs = (s.slice(i0, startHover).match(/<defs>[\s\S]*?<\/defs>/g) || []).join(''); return s.slice(0, i0) + keepDefs + bg + s.slice(startHover); };

  // ================= Round 14 =================
  A.chew3 = (b) => { let s = cutAt(b, '<path d="M4 100 C6 81', kashyyyk()); const k = s.indexOf('<path d="M34 50 C32 30'); if (k < 0) return s;
    const nk = P('M37 58 C37 70 41 77 50 79 C59 77 63 70 63 58 L66 74 C62 82 38 82 34 74Z', '#6a4526') + P('M39 64 L36 77 L42 75 L44 81 L48 75 L52 81 L56 75 L60 79 L62 71 L64 77 L63 62Z', '#7a5230') + line('M40 66 L38 75 M46 70 L45 78 M54 70 L55 78 M60 66 L62 75', '#553619', .8);
    return s.slice(0, k) + nk + s.slice(k); };
  // The Razor Crest's hold: riveted wall panels, cargo, a viewport with hyperspace, the silver ball on its lever
  const crestHold = () => { const [w, wd] = LG([[0, '#3a3e44'], [1, '#22262c']]); let s = wd + R(0, 0, 100, 100, w);
    s += Array.from({ length: 5 }, (_, i) => R(i * 20 + 1, 2, 18, 40, '#30343a', 'rx="1"') + [6, 38].map((y) => [3, 16].map((x) => C(i * 20 + x, y, .6, '#5a5e66')).join('')).join('')).join('');
    s += R(30, 8, 40, 24, '#14181e', 'rx="3"') + R(32, 10, 36, 20, '#0a1a2e', 'rx="2"') + Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return line(`M${50 + Math.cos(a) * 2} ${20 + Math.sin(a) * 1.4} L${50 + Math.cos(a) * 17} ${20 + Math.sin(a) * 9}`, '#cfe6ff', .4, 'opacity=".75"'); }).join('') + C(50, 20, 1.6, '#fff', 'opacity=".9"');
    s += R(0, 42, 100, 3, '#4a4e56') + R(0, 45, 100, 55, '#2a2e34');
    s += `<g transform="translate(10 60)">${R(-8, 0, 16, 12, '#6a5a3a', 'rx="1"')}${R(-8, 0, 16, 2, '#8a7a50')}${line('M-4 2 V12 M4 2 V12', '#4a3a24', .6)}</g><g transform="translate(90 58)">${R(-9, 0, 18, 14, '#4a5a4a', 'rx="1"')}${R(-9, 0, 18, 2.4, '#6a7a6a')}${R(-3, 5, 6, 3, '#c8a040')}</g>`;
    s += `<g transform="translate(82 36)">${line('M0 8 V0', '#8a8e96', 1.2)}${C(0, -1.4, 2.6, '#d8dce4')}${C(-.8, -2.2, .8, '#fff', 'opacity=".9"')}${R(-4, 8, 8, 2, '#4a4e56')}</g>`;
    s += `<g fill="#ff4a3a">${C(6, 46.6, .6)}${C(9, 46.6, .6, '#5aff8a')}${C(94, 46.6, .6, '#ffd27a')}</g>`;
    return s; };
  A.grogu3 = () => { let s = crestHold();
    s += P('M26 100 C26 86 34 78 44 76 L56 76 C66 78 74 86 74 100Z', '#c9b48c') + P('M50 76 L56 76 C66 78 74 86 74 100 L50 100Z', '#000', 'opacity=".14"') + line('M34 86 Q36 94 34 100 M66 86 Q64 94 66 100 M50 82 V100', '#a8946c', .6);
    s += P('M46 64 L54 64 L55 74 L45 74Z', '#94b47c') + P('M50 64 L54 64 L55 74 L50 74Z', '#000', 'opacity=".15"');
    s += P('M36 77 C40 71 60 71 64 77 C60 81 40 81 36 77Z', '#e0cfa8') + Array.from({ length: 8 }, (_, i) => line(`M${38.6 + i * 3.2} 74.4 Q${39.4 + i * 3.2} 77 ${38.6 + i * 3.2} 79.6`, '#b39e76', .6)).join('');
    s += groguHead(50, 52, .98);
    return svg(s); };
  // Skin: the blue cookie, third pass. A sleeve runs from the robe to the hand, the macaron is bite-sized, a simple warm classroom.
  A.groguCookie3 = () => { const [wall, wd] = LG([[0, '#e4c49a'], [1, '#c49a6c']]); let s = wd + R(0, 0, 100, 100, wall);
    // rounded adobe arches with a soft glow, the lesson screen, the droid teacher, a little plant
    s += P('M0 0 H100 V6 Q50 0 0 6Z', '#a87c54') + [[4, 26], [76, 24]].map(([x, w]) => P(`M${x} 60 V30 Q${x + w / 2} 12 ${x + w} 30 V60Z`, '#d0a878') + P(`M${x + 2} 60 V31 Q${x + w / 2} 15 ${x + w - 2} 31 V60Z`, '#b88a5c', 'opacity=".55"')).join('');
    s += R(34, 10, 32, 18, '#1a1410', 'rx="2.4"') + R(35.6, 11.6, 28.8, 14.8, '#123a48') + `<g fill="#7ae0ff">${[[38, 14.6, 10], [38, 18, 16], [38, 21.4, 12]].map(([x, y, w]) => R(x, y, w, 1.2)).join('')}${C(59, 19, 3, '#ffd27a')}</g>` + line('M50 28 V32', '#4a3a28', .8);
    s += `<g transform="translate(88 44)">${R(-4, -2, 8, 10, '#8a8e96', 'rx="2"')}${C(0, -5, 4.4, '#a8acb4')}${R(-3, -6, 6, 2.4, '#1a1c20', 'rx="1"')}${C(-1.4, -4.8, .7, '#5ae0ff')}${C(1.4, -4.8, .7, '#5ae0ff')}${line('M-4 2 L-7 -2', '#6a6e76', 1.2)}</g>`;
    s += `<g transform="translate(12 52)">${R(-3, 0, 6, 5, '#a8643a', 'rx="1"')}${P('M0 0 C-4 -4 -3 -8 0 -6 C3 -8 4 -4 0 0Z', '#6ab06a')}</g>`;
    s += R(18, 52, 64, 38, '#a8d4ea', 'rx="8"') + Array.from({ length: 5 }, (_, i) => line(`M${26 + i * 12} 54 V88`, '#8cbcd4', .7)).join('') + Array.from({ length: 3 }, (_, i) => line(`M20 ${62 + i * 8} H80`, '#8cbcd4', .7)).join('');
    // his robe: rolled knit collar, sleeves
    s += P('M24 100 C24 86 32 76 44 74 L56 74 C68 76 76 86 76 100Z', '#b8a07c') + P('M50 74 L56 74 C68 76 76 86 76 100 L50 100Z', '#000', 'opacity=".12"') + line('M32 86 Q34 94 32 100 M68 86 Q66 94 68 100', '#9a845e', .6);
    s += P('M46 64 L54 64 L55 73 L45 73Z', '#94b47c');
    s += P('M36 76 C40 70 60 70 64 76 C60 80 40 80 36 76Z', '#d8c4a0') + Array.from({ length: 8 }, (_, i) => line(`M${38.6 + i * 3.2} 73.4 Q${39.4 + i * 3.2} 76 ${38.6 + i * 3.2} 78.6`, '#b39e76', .6)).join('');
    s += groguHead(50, 52, 1);
    // left arm: sleeve from his shoulder up to the hand at his mouth
    s += P('M32 84 C30 78 34 70 41 66 L45 69 C40 73 37 79 38 86Z', '#b8a07c') + line('M33 82 C32 77 35 72 41 67.6', '#9a845e', .5) + E(42.6, 66.6, 2.6, 2.2, '#c8b08c');
    // the bite-sized macaron at his mouth
    s += `<defs><mask id="${pre}bite3"><rect x="-10" y="-10" width="20" height="20" fill="#fff"/><circle cx="4.6" cy="-.4" r="2" fill="#000"/><circle cx="4" cy="1.8" r="1.4" fill="#000"/></mask></defs><g transform="translate(46 62.4) rotate(-14)"><g mask="url(#${pre}bite3)">${P('M-4.4 -.6 Q-4.4 -3.8 0 -4 Q4.4 -3.8 4.4 -.6Z', '#5ad0e6')}${P('M-3.6 -2.8 Q0 -4.2 3 -3', 'none', 'stroke="#aaf0fa" stroke-width=".6" stroke-linecap="round"')}${R(-4.4, -.4, 8.8, 1.4, '#fdf4e8', 'rx=".7"')}${P('M-4.4 1.2 Q-4.4 4.4 0 4.6 Q4.4 4.4 4.4 1.2Z', '#4ac4da')}${Array.from({ length: 7 }, (_, i) => C(-4 + i * 1.3, -.5, .5, '#46bcd2') + C(-4 + i * 1.3, 1.2, .5, '#46bcd2')).join('')}</g></g>`;
    s += hand(43.6, 64.6, -1);
    s += `<g fill="#5ad0e6">${C(51.4, 66.4, .4)}${C(49, 70.8, .4)}${C(53, 72, .35)}</g>` + `<g fill="#ff9a9a" opacity=".35">${E(42.6, 58, 2.4, 1.4)}${E(57.4, 58, 2.4, 1.4)}</g>`;
    // the desk, the other hand resting on it
    s += P('M0 90 L100 86 L100 100 L0 100Z', '#9a6a44') + P('M0 90 L100 86 L100 88 L0 92Z', '#c08a5a') + P('M60 84 C64 80 68 82 70 86 L66 88Z', '#b8a07c') + hand(68, 86, 1) + `<g fill="#6ad0e6">${[[58, 89.4], [62, 88.6], [75, 88.4]].map(([x, y]) => C(x, y, .5)).join('')}</g>`;
    return svg(s); };
  // Skin: the hover pram, with a big, detailed Razor Crest flying over
  A.groguPram3 = () => { let s = A.groguPram2(); const i = s.indexOf('<g transform="translate(20 14) rotate(-8)">'); if (i < 0) return s; const j = s.indexOf('</g>', i) + 4;
    const crest = `<g transform="translate(22 12) rotate(-6)">${line('M-24 2 H-8', '#fff', 1, 'opacity=".5"')}${line('M-22 5 H-8', '#fff', .6, 'opacity=".4"')}`
      + `${P('M-6 -2 L18 -3.4 L22 0 L18 3.4 L-6 2Z', '#9a9488')}${P('M-6 -2 L18 -3.4 L22 0 L-6 0Z', '#b0aa9c')}${R(10, -2.2, 6, 4.4, '#7a7468')}${P('M16 -2 L21 -1 L22 0 L21 1 L16 2Z', '#3a3e44')}`
      + `${R(-12, -5.4, 8, 3.4, '#8a8478', 'rx=".6"')}${R(-12, 2, 8, 3.4, '#8a8478', 'rx=".6"')}${R(-13, -5, 1.4, 2.6, '#4a4e56')}${R(-13, 2.4, 1.4, 2.6, '#4a4e56')}`
      + `${E(-13.4, -3.7, .9, 1.4, '#9ae8ff', 'style="filter:drop-shadow(0 0 1.4px #6ad8ff)"')}${E(-13.4, 3.7, .9, 1.4, '#9ae8ff', 'style="filter:drop-shadow(0 0 1.4px #6ad8ff)"')}`
      + `${[-4, 0, 4, 8].map((x) => line(`M${x} -2.6 V2.6`, '#6a6458', .3)).join('')}${R(2, -1, 3, 2, '#c8b890')}${C(-2, 0, .7, '#c84a3a')}</g>`;
    return s.slice(0, i) + crest + s.slice(j); };
})(window);
(function (root) {
  if (!(root.Update27 && root.Update27.on && root.Update27.on())) return;
  const A = root.Art, D = root.GameData; if (!A || !A.addArt || !root.Art8 || !root.Art11 || !root.Art14 || !D) return;
  // Approved Dec 13: Boba Fett, Death Trooper, Chewbacca (fur neck, Kashyyyk) and Grogu (slim, in the Razor Crest).
  const inner = (s) => String(s || '').replace(/^\s*<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  let chew = '', grogu = '';
  try { const base = A.unitArt(D.UNIT_MAP.chewbacca); const c = root.Art14.chew3(base); if (c !== base) chew = inner(c); } catch (e) { chew = ''; }
  try { grogu = inner(root.Art14.grogu3()); } catch (e) { grogu = ''; }
  const put = () => { A.addArt('char', 'boba_fett', root.Art11.boba4); A.addArt('char', 'death_trooper', root.Art8.deathTrooper3); if (chew) A.addArt('char', 'chewbacca', () => chew); if (grogu) A.addArt('char', 'grogu', () => grogu); };
  put();
  let n = 0; const wait = () => { if (root.HN && root.HN.HN_IDS) { put(); return; } if (++n < 120) setTimeout(wait, 500); }; wait();
})(window);

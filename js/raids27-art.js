// Update 2.7 (proposal, not loaded by index.html yet): guild raid artwork.
// 14 new card portraits (100x100, like every card) and a Ground and a Fleet
// battle background for each of the 8 guild raids (160x90, like the stage scenes).
(function (root) {
  'use strict';
  const K = root.ArtX;
  if (!K) return;
  const { P, E, C, R, L, LG, RG, shade, saber, glowEyes } = K;
  const T = (x, y, s, inner, extra = '') => `<g transform="translate(${x} ${y}) scale(${s})" ${extra}>${inner}</g>`;
  const glow = (c, b = 2) => `style="filter:drop-shadow(0 0 ${b}px ${c})"`;
  const starsIn = (seed, n, w, h, op = 0.8) => { let s = seed; const r = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; let o = ''; for (let i = 0; i < n; i++) o += C((r() * w).toFixed(1), (r() * h).toFixed(1), (r() * 0.35 + 0.12).toFixed(2), '#fff', `opacity="${(op * (0.4 + r() * 0.6)).toFixed(2)}"`); return o; };
  const bg = (stops, w = 100, h = 100) => { const [g, d] = LG(stops); return d + R(0, 0, w, h, g); };
  const rbg = (stops, w, h, cx = 0.5, cy = 0.5, r = 0.7) => { const [g, d] = RG(stops, cx, cy, r); return d + R(0, 0, w, h, g); };
  const bolt = (x1, y1, x2, y2, c, w = 0.9) => `<g ${glow(c, 1.4)}>${L(x1, y1, x2, y2, c, w)}${L(x1, y1, x2, y2, '#fff', w * 0.35)}</g>`;
  const engines = (pts, c, r = 1.4) => `<g ${glow(c, 2)}>${pts.map(([x, y]) => C(x, y, r, c) + C(x, y, r * 0.45, '#fff')).join('')}</g>`;
  const planet = (x, y, r, a, b, ring) => { const [g, d] = RG([[0, a], [1, b]], 0.35, 0.35, 0.75); return d + C(x, y, r, g) + P(`M${x - r} ${y} A${r} ${r} 0 0 0 ${x + r} ${y} A${r} ${r * 0.55} 0 0 1 ${x - r} ${y}Z`, '#000', 'opacity=".28"') + (ring ? E(x, y, r * 1.7, r * 0.3, 'none', `stroke="${ring}" stroke-width=".6" opacity=".6"`) : ''); };
  // Small background ships.
  const tieS = (x, y, s, c = '#9aa4b4') => T(x, y, s, R(-2.6, -2, 0.7, 4, c) + R(1.9, -2, 0.7, 4, c) + R(-1.9, -0.25, 3.8, 0.5, c) + C(0, 0, 0.95, c) + C(0, 0, 0.45, '#2a3240'));
  const isdS = (x, y, s, c = '#c8d0dc') => T(x, y, s, P('M-10 2 L10 0.6 L10 2.6 L-10 3.4Z', c) + P('M-10 2 L10 0.6 L-2 -0.6Z', '#e8ecf2') + R(3, -1.6, 2.2, 1.8, c) + R(3.6, -2.6, 1, 1, c) + engines([[10.2, 1.6]], '#8fd0ff', 0.5));

  // =====================================================================
  // CARDS
  // =====================================================================
  const CARD = {};

  // Imperial Light Cruiser (Gideon's flagship): a long slab-sided hull with a
  // tall bridge tower at the stern, turbolaser blisters, and the open hangar.
  CARD.r27_cruiser = () => bg([[0, '#05070f'], [1, '#0e1424']]) + starsIn(11, 40, 100, 100)
    + planet(82, 20, 12, '#6a8a5a', '#1a2a18')
    // hull: long angular slab, three-quarter view
    + P('M4 62 L70 44 L96 50 L96 58 L30 76 L4 70Z', '#8a929e')
    + P('M4 62 L70 44 L96 50 L30 66Z', '#c8ced8') + P('M30 66 L96 50 L96 58 L30 76Z', '#6a7280')
    + P('M4 62 L30 66 L30 76 L4 70Z', '#565e6c')
    // panel lines and turbolaser blisters on the top deck
    + [[18, 59], [28, 56.4], [38, 53.8], [48, 51.2], [58, 48.6]].map(([x, y]) => R(x, y, 4, 1.6, '#9aa2ae') + R(x + 1, y - 1, 2, 1.2, '#7a8290') + L(x + 2, y - 1, x + 4.6, y - 1.8, '#5a626e', 0.5)).join('')
    + L(10, 63, 92, 50.6, '#8a929e', 0.4) + L(34, 69, 94, 54, '#4a5260', 0.4)
    // bridge tower at the stern
    + P('M70 44 L74 30 L86 32 L84 47Z', '#9aa2ae') + P('M74 30 L86 32 L84 34 L74 32.6Z', '#e0e4ea') + R(75, 34, 8, 1.2, '#1a2a3a') + R(76.4, 37, 6, 0.8, '#ffd27a', 'opacity=".7"')
    + P('M86 32 L84 47 L88 47 L90 34Z', '#6a7280')
    // forward hangar bay, lit
    + P('M12 69 L26 71 L26 74.4 L12 72Z', '#2a1a10') + P('M13 69.6 L25 71.4 L25 73.6 L13 71.8Z', '#ffb86a', 'opacity=".55"')
    // engines
    + engines([[95.6, 52], [95.6, 55.4]], '#7ac8ff', 1.1)
    // a pair of escort TIEs
    + tieS(30, 30, 1.4) + tieS(40, 24, 1.1);

  // The Malevolence: Grievous's crescent-bowed heavy cruiser, twin ion pulse
  // cannons glowing in their pods, over a violet ion storm.
  CARD.r27_malevolence = () => rbg([[0, '#6a2aa8'], [0.45, '#2a0a4a'], [1, '#080214']], 100, 100, 0.75, 0.3, 0.9) + starsIn(23, 35, 100, 100)
    + P('M70 10 q10 14 -2 26 q-10 10 6 22', 'none', 'stroke="#c86aff" stroke-width=".9" opacity=".55"')
    // long hull curving to a hooked bow
    + P('M2 62 C20 50 52 42 82 44 C90 44 96 48 98 54 L98 60 C80 58 50 62 20 72 L2 76Z', '#4a4458')
    + P('M2 62 C20 50 52 42 82 44 C90 44 96 48 98 54 C76 52 48 56 18 66Z', '#7a7488')
    + P('M82 44 C92 40 98 44 99 50 L96 52 C94 48 90 46 82 46Z', '#9a94a8')
    + [12, 24, 36, 48, 60, 72].map((x, i) => R(x, 60 - i * 2.4, 6, 1, '#2a2436')).join('')
    + R(46, 46, 4, 3, '#5a546a') + R(47, 43.4, 2, 2.6, '#6a647a') + R(46.6, 44.4, 2.8, 0.6, '#ff4a6a')
    // ion cannon pods (top and bottom), glowing
    + E(56, 44, 9, 3.6, '#3a3448') + `<g ${glow('#7affe0', 3)}>${E(64, 44, 3.4, 2.6, '#7affe0')}${E(64, 44, 1.6, 1.2, '#fff')}</g>`
    + E(52, 66, 9, 3.6, '#3a3448') + `<g ${glow('#7affe0', 3)}>${E(60, 66, 3.4, 2.6, '#7affe0')}${E(60, 66, 1.6, 1.2, '#fff')}</g>`
    + P('M66 44 L100 36 L100 52 Z', '#7affe0', 'opacity=".12"')
    // engines astern
    + engines([[3, 66], [3, 71]], '#c86aff', 1.3)
    // vulture droids
    + [[24, 22, 1], [34, 30, 0.8], [16, 34, 0.7]].map(([x, y, s]) => T(x, y, s, P('M-5 0 L0 -1 L5 0 L0 1Z', '#a89a7a') + L(-5, 0, -7, 3, '#8a7a5a', 0.6) + L(5, 0, 7, 3, '#8a7a5a', 0.6) + C(0, 0, 0.6, '#ff8a3a'))).join('');

  // Gamorrean guard: green boar face, tusks, horned hide helmet, vibro-axe.
  CARD.r27_gamorrean = () => bg([[0, '#2a1a0e'], [1, '#120a04']]) + R(0, 0, 100, 100, '#3a2614', 'opacity=".35"')
    + P('M8 0 H22 V100 H8Z M78 0 H92 V100 H78Z', '#4a3018') + C(15, 30, 3, '#ff9a3a', 'opacity=".6"') + C(85, 30, 3, '#ff9a3a', 'opacity=".6"')
    // axe
    + L(74, 98, 82, 20, '#5a3a1e', 3) + P('M78 18 C90 14 96 26 92 36 L82 30Z', '#8a8e94') + P('M82 30 L92 36 C94 32 94 26 92 22Z', '#5a5e64')
    // body: hide armour
    + P('M10 100 C12 76 28 66 50 66 C72 66 88 76 90 100Z', '#5a4028') + P('M24 100 C26 82 36 74 50 74 C64 74 74 82 76 100Z', '#7a5a38')
    + L(30, 84, 70, 84, '#3a2614', 1.2) + L(28, 92, 72, 92, '#3a2614', 1.2)
    // head
    + E(50, 46, 20, 18, '#6a8a4a') + E(50, 54, 13, 10, '#7a9a5a')
    + E(44, 54, 2.2, 3, '#2a3a1a') + E(56, 54, 2.2, 3, '#2a3a1a') + E(50, 53, 8, 6, '#8aaa6a', 'opacity=".4"')
    + P('M40 60 L37 52 L42 58Z', '#f4ead0') + P('M60 60 L63 52 L58 58Z', '#f4ead0')
    + P('M40 62 Q50 66 60 62', 'none', 'stroke="#2a3a1a" stroke-width="1.2"')
    + E(41, 42, 2.4, 1.8, '#ffe0a0') + E(59, 42, 2.4, 1.8, '#ffe0a0') + C(41.4, 42, 1.1, '#1a0a00') + C(58.6, 42, 1.1, '#1a0a00')
    + P('M36 38 L46 40 M64 38 L54 40', 'none', 'stroke="#2a3a1a" stroke-width="1.6" stroke-linecap="round"')
    // horned helmet
    + P('M28 38 C30 22 70 22 72 38 C62 32 38 32 28 38Z', '#4a3420') + P('M30 30 C20 20 16 12 18 6 C24 14 30 20 36 26Z M70 30 C80 20 84 12 82 6 C76 14 70 20 64 26Z', '#d8c8a0')
    + E(32, 28, 4, 3, '#6a6e72') + E(68, 28, 4, 3, '#6a6e72');

  // Bib Fortuna: pale Twi'lek majordomo, head-tails over his shoulders, red eyes, dark robes.
  CARD.r27_bib = () => bg([[0, '#2a1608'], [1, '#0e0804']]) + E(50, 36, 40, 34, '#5a3418', 'opacity=".45"')
    + P('M6 100 C8 76 26 66 50 66 C74 66 92 76 94 100Z', '#2a1e1a') + P('M42 66 L50 100 L58 66Z', '#4a3628') + L(50, 70, 50, 100, '#8a6a3a', 0.8)
    // head-tails wrapping over the shoulders
    + P('M38 44 C26 52 22 70 30 90 C34 92 36 90 36 86 C32 70 36 58 44 52Z', '#d8c8b8') + P('M62 44 C74 52 80 70 72 92 C68 94 66 92 66 88 C70 70 66 58 56 52Z', '#c8b8a8')
    + shade('M62 44 C74 52 80 70 72 92 C68 94 66 92 66 88 C70 70 66 58 56 52Z', 0.2)
    // face
    + E(50, 40, 13, 16, '#e0d0c0') + P('M38 32 C40 20 60 20 62 32 C56 28 44 28 38 32Z', '#d0c0b0')
    + E(45, 40, 2.6, 1.6, '#f4e8dc') + E(55, 40, 2.6, 1.6, '#f4e8dc') + `<g ${glow('#ff3a3a', 1.5)}>${C(45, 40, 1.1, '#c81e1e')}${C(55, 40, 1.1, '#c81e1e')}</g>`
    + L(41, 36, 48, 37.4, '#a89888', 1) + L(52, 37.4, 59, 36, '#a89888', 1)
    + P('M50 42 L48.6 48 L51.6 48', 'none', 'stroke="#000" stroke-opacity=".25" stroke-width=".8"') + P('M44 52 Q50 56 56 52', 'none', 'stroke="#6a3a3a" stroke-width="1.1"')
    + P('M37 32 C34 34 33 38 34 42 M63 32 C66 34 67 38 66 42', 'none', 'stroke="#b8a898" stroke-width="1"');

  // Khetanna: Jabba's sail barge over the Dune Sea, sails up, deck gun on the bow.
  CARD.r27_khetanna = () => bg([[0, '#ff9a4a'], [0.6, '#ffc888'], [1, '#e8b070']]) + C(78, 18, 7, '#fff4d0') + C(88, 24, 4.4, '#ffe0a0')
    + P('M0 80 Q30 70 60 78 T100 74 V100 H0Z', '#d0904a') + P('M0 90 Q40 84 100 90 V100 H0Z', '#b8783a')
    + E(50, 88, 36, 3, '#000', 'opacity=".2"')
    // hull
    + P('M6 66 L90 60 L96 64 L88 72 L14 76Z', '#a07848') + P('M6 66 L90 60 L96 64 L10 70Z', '#c89868') + L(10, 71, 90, 66, '#6a4a28', 0.6)
    + [20, 32, 44, 56, 68, 80].map((x) => R(x, 68.6 - (x - 20) * 0.06, 3, 2.4, '#3a2410')).join('')
    // upper deck, railings and sails
    + P('M20 64 L80 60 L80 56 L22 59Z', '#b08858') + [24, 34, 44, 54, 64, 74].map((x) => L(x, 63 - (x - 20) * 0.065, x, 57.6 - (x - 20) * 0.065, '#5a3a1a', 0.5)).join('')
    + L(34, 59, 34, 26, '#5a3a1a', 1) + L(56, 58, 56, 22, '#5a3a1a', 1)
    + P('M34 28 C46 30 48 44 34 56Z', '#efe4cc') + P('M56 24 C70 26 72 44 56 55Z', '#efe4cc') + shade('M34 28 C40 34 40 48 34 56Z', 0.12) + shade('M56 24 C62 32 62 46 56 55Z', 0.12)
    // deck gun
    + R(82, 56, 6, 4, '#6a5034') + L(86, 57, 96, 54, '#3a2a1a', 1.6)
    // two skiffs alongside
    + [[18, 84, 0.9], [74, 86, 0.7]].map(([x, y, s]) => T(x, y, s, P('M-8 0 L8 0 L6 2 L-6 2Z', '#a88a5a') + L(-6, -2, 6, -2, '#5a3a1a', 0.5))).join('');

  // Desert skiff: open repulsor platform, railings, the plank, a guard aboard.
  CARD.r27_skiff = () => bg([[0, '#ffb060'], [1, '#ffe0b0']]) + C(20, 20, 6, '#fff4d0')
    + P('M0 70 Q40 62 100 70 V100 H0Z', '#d89a54') + P('M0 84 Q50 78 100 84 V100 H0Z', '#c0803e') + E(50, 82, 34, 3, '#000', 'opacity=".2"')
    + P('M12 62 L86 58 L82 68 L18 72Z', '#8a6a44') + P('M12 62 L86 58 L84 62 L14 66Z', '#b89060') + L(16, 70, 82, 66, '#5a3a1a', 0.7)
    + [20, 32, 44, 56, 68, 80].map((x) => L(x, 62 - (x - 12) * 0.054, x, 52 - (x - 12) * 0.054, '#4a3018', 0.7)).join('') + L(18, 53, 82, 49, '#4a3018', 0.8)
    + P('M84 59 L98 58 L98 60 L84 61Z', '#9a7a50')
    + R(70, 42, 4, 14, '#4a5a3a') + C(72, 40, 3, '#6a8a4a') + L(74, 46, 78, 34, '#5a3a1e', 1) + P('M77 32 L82 30 L80 36Z', '#8a8e94')
    + R(40, 44, 4, 12, '#3a3a3e') + C(42, 42, 2.6, '#d8c0a0') + L(44, 46, 50, 42, '#2a2a2e', 1)
    + engines([[14, 70], [84, 66]], '#ffcf7a', 0.9);

  // The Scythe: the Inquisitors' hunter ship, a dark swept-wing blade with red engines.
  CARD.r27_scythe = () => bg([[0, '#04060c'], [1, '#14080e']]) + starsIn(41, 30, 100, 100) + planet(20, 80, 26, '#2a2a3a', '#06060c')
    + P('M50 22 L58 46 L92 60 L60 56 L54 74 L50 70 L46 74 L40 56 L8 60 L42 46Z', '#1e2028')
    + P('M50 22 L58 46 L50 54 L42 46Z', '#3a3c46') + P('M58 46 L92 60 L60 56Z', '#2a2c36') + P('M42 46 L8 60 L40 56Z', '#16181e')
    + L(50, 26, 50, 66, '#4a4c58', 0.6) + P('M47 40 L53 40 L52 46 L48 46Z', '#5a2a30') + R(48.4, 41, 3.2, 1.4, '#ff4a5a', 'opacity=".8"')
    + engines([[47, 72], [53, 72]], '#ff3a4a', 1.4) + L(10, 60, 30, 58.4, '#ff3a4a', 0.5, 'opacity=".6"') + L(90, 60, 70, 58.4, '#ff3a4a', 0.5, 'opacity=".6"');

  // Death Watch warrior: blue-grey beskar with the Death Watch mark, T-visor, jetpack, blaster.
  CARD.r27_deathwatch = () => bg([[0, '#0a1a28'], [1, '#1a3a4a']]) + starsIn(52, 20, 100, 50, 0.6)
    + P('M0 80 L20 64 L40 76 L60 60 L80 74 L100 62 V100 H0Z', '#e8f2f8', 'opacity=".9"')
    + P('M18 100 L18 64 L24 58 L30 64 L30 100Z M70 100 L70 64 L76 58 L82 64 L82 100Z', '#3a4654') + engines([[24, 100], [76, 100]], '#ff8a3a', 1.6)
    + P('M8 100 C10 78 28 70 50 70 C72 70 90 78 92 100Z', '#4a6a8a') + P('M30 74 L50 70 L70 74 L66 100 L34 100Z', '#6a8aaa')
    + P('M40 78 C40 90 60 90 60 78 C56 82 44 82 40 78Z', '#8ab0c8')
    // helmet with the Death Watch mark
    + P('M34 58 C30 30 70 30 66 58 L62 66 H38Z', '#6a8aaa') + P('M34 58 C30 30 50 26 50 26 L50 66 H38Z', '#5a7a9a')
    + P('M39 40 H61 V45 H54 V60 H46 V45 H39Z', '#0a0e14') + R(40, 40.8, 20, 1, '#2a4a6a')
    + P('M60 36 L66 30 L66 40Z', '#2a3a4a') + L(66, 30, 70, 18, '#3a4a5a', 1)
    + P('M36 46 C40 40 42 34 38 30', 'none', 'stroke="#9ab8d0" stroke-width="1.4"')
    + P('M44 50 L50 56 L56 50', 'none', 'stroke="#2a4a6a" stroke-width=".8"')
    + R(64, 80, 22, 5, '#1a1e24', 'rx="1" transform="rotate(-18 64 80)"') + bolt(86, 74, 100, 70, '#ff5a4a');

  // Kom'rk fighter: a Mandalorian fighter-transport with folding wings, Death Watch markings.
  CARD.r27_komrk = () => bg([[0, '#06121c'], [1, '#0e2232']]) + starsIn(61, 40, 100, 100) + planet(80, 84, 24, '#8a9aa8', '#2a343c')
    + P('M50 24 L56 40 L60 70 L50 78 L40 70 L44 40Z', '#3a4048') + P('M50 24 L56 40 L50 46 L44 40Z', '#5a6068')
    + P('M44 46 L12 66 L14 72 L42 62Z', '#2a3038') + P('M56 46 L88 66 L86 72 L58 62Z', '#4a5058')
    + P('M46 34 L54 34 L52 40 L48 40Z', '#8ab0c8', 'opacity=".7"')
    + P('M44 58 L50 54 L56 58 L50 66Z', 'none', 'stroke="#5ac8d8" stroke-width="1"') + R(16, 66, 10, 1.4, '#5ac8d8', 'transform="rotate(-30 16 66)"')
    + engines([[45, 74], [55, 74]], '#5ac8ff', 1.4);

  // Crimson Dawn enforcer: black armour, red visor and sash, an electrostaff.
  CARD.r27_crimson = () => bg([[0, '#2a0610'], [1, '#0e0206']]) + [[20, 12], [80, 12]].map(([x, y]) => L(x, 0, x, y, '#5a1a24', 0.6) + E(x, y + 8, 7, 8, '#d81e3a', `opacity=".8" ${glow('#ff3a4a', 4)}`)).join('')
    + L(78, 100, 86, 14, '#2a2a30', 2.4) + `<g ${glow('#ff3a4a', 3)}>${C(86, 14, 3, '#ff5a6a')}${C(78, 100, 2, '#ff5a6a')}</g>`
    + P('M8 100 C10 76 28 66 50 66 C72 66 90 76 92 100Z', '#1a1a20') + P('M28 70 L72 70 L66 100 L34 100Z', '#2a2a32')
    + P('M30 70 L70 96 L64 100 L26 74Z', '#b81e2e') + R(46, 84, 8, 6, '#ffd23f', 'rx="1"')
    + P('M34 58 C32 32 68 32 66 58 L60 68 H40Z', '#22222a') + P('M36 46 H64 L62 52 H38Z', '#ff2a3a', glow('#ff2a3a', 2)) + L(40, 58, 60, 58, '#3a3a44', 1.2) + L(42, 62, 58, 62, '#3a3a44', 1);

  // First Light: Dryden Vos's star yacht, long and sleek in silver and gold.
  CARD.r27_firstlight = () => bg([[0, '#06101c'], [1, '#10223a']]) + starsIn(71, 40, 100, 100)
    + P('M30 10 q12 20 -4 36 q-14 16 4 40', 'none', 'stroke="#6ab8ff" stroke-width="1" opacity=".5"') + E(20, 80, 30, 14, '#2a4a8a', 'opacity=".35"')
    + P('M4 58 C30 46 70 42 96 48 L96 54 C70 56 40 60 10 66Z', '#c8ccd4') + P('M4 58 C30 46 70 42 96 48 C70 50 40 54 8 62Z', '#eef0f4')
    + P('M40 46 L58 30 L66 30 L60 45Z', '#d8dce4') + R(56, 31, 9, 1.2, '#ffd23f')
    + L(8, 62, 94, 51, '#ffd23f', 0.8) + [20, 32, 44, 56, 68, 80].map((x) => R(x, 55 - (x - 20) * 0.08, 3, 1.2, '#4a6a9a', 'opacity=".8"')).join('')
    + P('M84 48 L98 46 L96 50Z', '#a8acb4') + engines([[5, 61], [5, 64]], '#ff7a5a', 1.2);

  // Gunnery Chief: Death Star gunner officer, black domed helmet, superlaser console glowing green.
  CARD.r27_gunchief = () => bg([[0, '#05070a'], [1, '#0e1218']]) + R(0, 60, 100, 40, '#14181e')
    + `<g ${glow('#4aff7a', 4)}>${L(70, 0, 100, 40, '#4aff7a', 3)}${L(70, 0, 100, 40, '#fff', 1)}</g>`
    + [12, 24, 36].map((y) => R(4, y, 20, 6, '#1a2a1e', 'rx="1"') + R(6, y + 1.4, 12, 1, '#4aff7a', 'opacity=".7"')).join('')
    + P('M8 100 C10 78 28 70 50 70 C72 70 90 78 92 100Z', '#1a1a1e') + R(56, 78, 10, 6, '#3a3a44', 'rx="1"') + R(57.4, 79.4, 2, 1.4, '#ff4a4a') + R(60.4, 79.4, 2, 1.4, '#4a8aff') + R(63, 79.4, 2, 1.4, '#ffd23f')
    + E(50, 50, 20, 21, '#0e0e12') + P('M30 52 C30 30 70 30 70 52Z', '#1e1e24') + P('M34 56 H66 V64 C60 68 40 68 34 64Z', '#0a0a0c')
    + E(50, 46, 14, 6, '#2a2a30') + E(44, 44, 4, 1.4, '#5a5a66', 'opacity=".6"') + P('M30 52 L26 62 L32 62Z M70 52 L74 62 L68 62Z', '#16161a')
    + R(40, 60, 20, 2, '#2a2a30') + R(0, 86, 100, 14, '#0a0c10') + R(10, 88, 30, 3, '#4aff7a', 'opacity=".5"');

  // Death Star gunner: black uniform and the domed gunner helmet, hands on the controls.
  CARD.r27_gunner = () => bg([[0, '#06080c'], [1, '#12161c']]) + R(0, 0, 100, 30, '#0a0c10') + [10, 30, 50, 70, 90].map((x) => R(x - 6, 6, 12, 14, '#14181e') + R(x - 4, 9, 8, 1, '#ff4a4a', 'opacity=".6"')).join('')
    + P('M8 100 C10 80 28 72 50 72 C72 72 90 80 92 100Z', '#16161a') + L(30, 90, 20, 100, '#0e0e12', 3) + L(70, 90, 80, 100, '#0e0e12', 3)
    + E(50, 52, 20, 22, '#0a0a0e') + P('M30 54 C30 30 70 30 70 54Z', '#1a1a20') + E(50, 48, 15, 7, '#26262c') + E(44, 46, 5, 1.6, '#5a5a66', 'opacity=".5"')
    + P('M34 58 H66 V66 C60 70 40 70 34 66Z', '#060608') + R(0, 88, 100, 12, '#1a1e24') + [20, 34, 48, 62, 76].map((x) => R(x, 90, 8, 2, ['#ff4a4a', '#4aff7a', '#ffd23f', '#4a8aff', '#ff4a4a'][x % 5] || '#4aff7a', 'opacity=".75"')).join('');

  // Turbolaser tower: a Death Star surface turret firing green.
  CARD.r27_turret = () => bg([[0, '#04060a'], [1, '#0e1016']]) + starsIn(83, 30, 100, 50)
    + R(0, 66, 100, 34, '#2a2e36') + [0, 20, 40, 60, 80].map((x) => R(x + 2, 70, 16, 10, '#323640') + R(x + 4, 84, 12, 8, '#262a32')).join('')
    + R(36, 46, 28, 22, '#5a606c') + P('M32 46 L68 46 L62 36 L38 36Z', '#7a808c') + R(40, 50, 20, 2, '#3a3e48')
    + R(50, 26, 4, 14, '#4a505a', 'transform="rotate(-30 52 36)"') + R(56, 26, 4, 14, '#4a505a', 'transform="rotate(-30 58 36)"')
    + bolt(62, 22, 92, -4, '#4aff7a', 1.4) + bolt(68, 24, 98, 0, '#4aff7a', 1.4);

  // Gideon's Light Cruiser hangar crest card art reused for nothing else.
  for (const k of Object.keys(CARD)) if (root.Art && root.Art.addArt) root.Art.addArt('char', k, CARD[k]);

  // =====================================================================
  // BACKGROUNDS (160 x 90)
  // =====================================================================
  const S = {};
  const floor = (y, c1, c2, n = 8) => R(0, y, 160, 90 - y, c1) + Array.from({ length: n }, (_, i) => L(80 + (i - n / 2) * 6, y, 80 + (i - n / 2) * 40, 90, c2, 0.4)).join('') + Array.from({ length: 4 }, (_, i) => L(0, y + (90 - y) * ((i + 1) / 5) ** 1.6, 160, y + (90 - y) * ((i + 1) / 5) ** 1.6, c2, 0.3)).join('');
  const imperialCrest = (x, y, r, c) => C(x, y, r, 'none', `stroke="${c}" stroke-width="${r * 0.16}"`) + Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2; return L(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3, x + Math.cos(a) * r, y + Math.sin(a) * r, c, r * 0.14); }).join('') + C(x, y, r * 0.3, c);

  // --- Moff Gideon: Ground = the Light Cruiser's hangar; Fleet = the cruiser over a green world.
  S.gideon_g = () => bg([[0, '#1a1c22'], [1, '#0c0d10']], 160, 90)
    + R(30, 6, 100, 46, '#050608') + T(30, 0, 1, starsIn(5, 40, 100, 46, 0.9))
    + planet(110, 52, 30, '#4a6a3a', '#0a1408') + R(30, 6, 100, 1.6, '#8a1a1a') + `<g opacity=".9">${[0, 1, 2].map((i) => L(30, 18 + i * 12, 130, 18 + i * 12, '#5a9aff', 0.15, 'opacity=".5"')).join('')}</g>`
    + P('M0 0 H30 V60 L0 70Z', '#2a2c34') + P('M160 0 H130 V60 L160 70Z', '#24262e')
    + [8, 20, 32, 44].map((y) => R(4, y, 20, 8, '#33363f') + R(6, y + 2, 10, 1, '#c81e1e', 'opacity=".7"')).join('') + [8, 20, 32, 44].map((y) => R(136, y, 20, 8, '#2e3039') + R(144, y + 2, 10, 1, '#c81e1e', 'opacity=".7"')).join('')
    + R(0, 0, 160, 6, '#1a1c22') + [20, 50, 80, 110, 140].map((x) => R(x - 6, 0, 12, 4, '#3a3c46') + R(x - 4, 3, 8, 1, '#ffeac8', 'opacity=".8"')).join('')
    + imperialCrest(80, 64, 7, '#c81e1e')
    + floor(60, '#2c2e36', '#40434e', 10) + E(80, 74, 70, 6, '#c81e1e', 'opacity=".05"')
    + P('M0 70 L30 60 L30 62 L0 74Z', '#3a3c46') + P('M160 70 L130 60 L130 62 L160 74Z', '#3a3c46')
    + T(118, 64, 1.3, R(-6, -10, 12, 12, '#3a3c44', 'rx="1"') + R(-5, -8, 10, 3, '#4a4c56')) + T(40, 66, 1.1, R(-8, -6, 16, 8, '#33353e') + R(-6, -10, 6, 4, '#3e404a'))
    + [[54, 58], [106, 58]].map(([x, y]) => T(x, y, 0.9, P('M-3 0 L-2.4 -12 C-2.4 -15 2.4 -15 2.4 -12 L3 0Z', '#0e0f12') + R(-1.6, -13, 3.2, 0.6, '#c81e1e'))).join('');
  S.gideon_f = () => bg([[0, '#020308'], [1, '#080a14']], 160, 90) + starsIn(7, 90, 160, 90)
    + planet(130, 70, 44, '#5a8a4a', '#081206') + E(130, 70, 46, 46, 'none', 'stroke="#9ad08a" stroke-width=".8" opacity=".25"')
    + T(70, 40, 1.15, P('M-60 12 L30 -14 L62 -6 L62 6 L-26 28 L-60 22Z', '#8a929e') + P('M-60 12 L30 -14 L62 -6 L-26 16Z', '#c8ced8') + P('M-26 16 L62 -6 L62 6 L-26 28Z', '#5e6674') + P('M-60 12 L-26 16 L-26 28 L-60 22Z', '#4a525e')
      + [[-46, 10], [-34, 7], [-22, 4], [-10, 1], [2, -2], [14, -5]].map(([x, y]) => R(x, y, 5, 2, '#9aa2ae') + R(x + 1.4, y - 1.2, 2.2, 1.2, '#7a8290')).join('')
      + L(-56, 13.4, 58, -5.4, '#9aa2ae', 0.35) + L(-24, 22, 60, 1.4, '#3e4654', 0.35)
      + P('M30 -14 L36 -32 L52 -29 L50 -10Z', '#9aa2ae') + P('M36 -32 L52 -29 L50 -27 L36 -29.4Z', '#e0e4ea') + R(37, -27, 12, 1.4, '#1a2a3a') + R(39, -23, 8, 1, '#ffd27a', 'opacity=".7"')
      + P('M-52 21 L-36 23.6 L-36 27 L-52 24Z', '#2a1a10') + P('M-51 21.6 L-37 24 L-37 26 L-51 23.6Z', '#ffb86a', 'opacity=".55"')
      + engines([[61.6, -3], [61.6, 2]], '#7ac8ff', 1.4))
    + [[22, 20, 1.6], [34, 14, 1.2], [44, 26, 1], [140, 16, 1.1], [150, 22, 0.9]].map(([x, y, s]) => tieS(x, y, s)).join('') + [[24, 30, 16, 24], [140, 30, 150, 34]].map(([a, b, c, d]) => bolt(a, b, c, d, '#ff3a3a', 0.6)).join('');

  // --- Thrawn: Ground = the Chimaera's bridge; Fleet = the Chimaera over Lothal.
  S.thrawn_g = () => bg([[0, '#0a1228'], [1, '#050812']], 160, 90)
    + P('M20 4 L140 4 L150 46 L10 46Z', '#03050c') + starsIn(9, 50, 160, 46, 0.9) + planet(118, 40, 24, '#c8a86a', '#3a2a10')
    + isdS(54, 26, 2.2) + isdS(88, 16, 1.1) + [[30, 34], [40, 30], [70, 36]].map(([x, y]) => tieS(x, y, 0.8)).join('')
    + [40, 60, 80, 100, 120].map((x) => L(x, 4, x + (x - 80) * 0.12, 46, '#1a2a4a', 1.4)).join('') + L(20, 4, 140, 4, '#1a2a4a', 2) + L(10, 46, 150, 46, '#2a3a5a', 2)
    + P('M0 0 H20 L10 46 L0 50Z', '#1a2236') + P('M160 0 H140 L150 46 L160 50Z', '#161e30')
    + R(0, 46, 160, 44, '#121a2c') + P('M0 56 H160 V60 H0Z', '#1e2a42')
    + [[16, 62], [44, 66], [116, 66], [144, 62]].map(([x, y]) => P(`M${x - 12} ${y} H${x + 12} L${x + 9} ${y + 14} H${x - 9}Z`, '#0a1020') + R(x - 9, y + 2, 18, 2, '#4a8aff', 'opacity=".55"') + R(x - 7, y + 6, 6, 1, '#ffd23f', 'opacity=".6"') + R(x + 1, y + 6, 6, 1, '#4aff9a', 'opacity=".6"')).join('')
    + P('M60 70 H100 L96 90 H64Z', '#0e1628') + R(70, 72, 20, 1.4, '#4a8aff', 'opacity=".6"')
    + T(28, 34, 1, R(-5, -8, 10, 12, '#2a3a5a', 'opacity=".35"') + P('M-3 -6 L3 -6 L1 2 L-1 2Z', '#4ad8ff', 'opacity=".5"')) + T(132, 34, 1, R(-5, -8, 10, 12, '#2a3a5a', 'opacity=".35"') + C(0, -2, 3, '#ff8a4a', 'opacity=".5"'));
  S.thrawn_f = () => bg([[0, '#02030a'], [1, '#060a18']], 160, 90) + starsIn(13, 90, 160, 90)
    + planet(30, 80, 40, '#d8b878', '#3a2a10') + E(30, 80, 42, 42, 'none', 'stroke="#ffe0a0" stroke-width=".6" opacity=".25"')
    + T(96, 42, 3.4, P('M-14 4 L14 -1 L14 3 L-14 7Z', '#9aa4b4') + P('M-14 4 L14 -1 L-4 -3Z', '#e8ecf2') + P('M-14 4 L-4 -3 L-4 1Z', '#c8d0dc')
      + L(-12, 4, 12, 0, '#8a94a4', 0.12) + L(-8, 2.4, 10, -0.8, '#b8c0cc', 0.1)
      + R(4, -3.6, 4, 2.6, '#c8d0dc') + R(4.4, -5.4, 3.2, 1.8, '#d8dee8') + C(4.6, -5.6, 0.5, '#e8ecf2') + C(7.4, -5.6, 0.5, '#e8ecf2')
      + engines([[14.2, 0.6], [14.2, 2]], '#8fd0ff', 0.6))
    + [[60, 20], [70, 14], [140, 70], [130, 76], [148, 66]].map(([x, y]) => T(x, y, 1.2, R(-2.8, -2, 1, 4, '#7a8494') + R(1.8, -2, 1, 4, '#7a8494') + P('M-2 0 L0 -2.6 L2 0 L0 2.6Z', '#9aa4b4') + C(0, 0, 0.8, '#2a3240'))).join('')
    + bolt(62, 22, 40, 36, '#4aff7a', 0.5) + bolt(138, 68, 118, 56, '#4aff7a', 0.5);

  // --- Malevolence: Ground = Grievous's command bridge; Fleet = the ship in the ion storm.
  S.malev_g = () => bg([[0, '#1a1024'], [1, '#08060e']], 160, 90)
    + P('M30 4 H130 L140 44 H20Z', '#0e0420') + E(96, 20, 40, 18, '#6a2aa8', 'opacity=".45"') + starsIn(17, 30, 160, 44, 0.7)
    + P('M90 8 q10 14 -4 26', 'none', 'stroke="#c86aff" stroke-width=".8" opacity=".6"') + T(60, 30, 0.9, P('M-24 4 C-10 -2 14 -4 28 -2 L28 2 C12 2 -8 6 -24 8Z', '#5a5468') + `<g ${glow('#7affe0', 2)}>${E(10, -3, 2, 1.4, '#7affe0')}</g>`)
    + [40, 60, 80, 100, 120].map((x) => L(x, 4, x + (x - 80) * 0.1, 44, '#3a2a4a', 1.6)).join('')
    + P('M0 0 H30 L20 44 L0 50Z', '#2a2236') + P('M160 0 H130 L140 44 L160 50Z', '#241e30')
    + R(0, 44, 160, 46, '#1e1a26') + P('M0 54 H160 V57 H0Z', '#3a3046')
    + [[20, 60], [140, 60]].map(([x, y]) => P(`M${x - 14} ${y} H${x + 14} L${x + 10} ${y + 16} H${x - 10}Z`, '#120e18') + R(x - 10, y + 3, 20, 2, '#ff4a6a', 'opacity=".6"') + R(x - 8, y + 8, 16, 1, '#ffb43a', 'opacity=".5"')).join('')
    + T(80, 62, 1, C(0, 0, 9, '#120e18') + C(0, 0, 7, '#ff4a6a', 'opacity=".08"') + C(0, 0, 3, '#ff4a6a', 'opacity=".25"'))
    + [[48, 58, 0.8], [112, 58, 0.8], [60, 54, 0.6], [100, 54, 0.6]].map(([x, y, s]) => T(x, y, s, P('M-2 0 L-2 -10 L-3 -12 L-1 -14 L1 -14 L3 -12 L2 -10 L2 0Z', '#c8b890') + C(0, -12, 0.6, '#ff4a2a'))).join('');
  S.malev_f = () => rbg([[0, '#5a1a8a'], [0.5, '#1e0838'], [1, '#05020c']], 160, 90, 0.7, 0.35, 0.8) + starsIn(19, 60, 160, 90)
    + [[120, 4, 100, 40], [40, 60, 60, 90]].map(([a, b, c, d]) => P(`M${a} ${b} Q${(a + c) / 2 + 10} ${(b + d) / 2} ${c} ${d}`, 'none', 'stroke="#d08aff" stroke-width=".8" opacity=".55"')).join('')
    + T(76, 48, 1.25, P('M-62 10 C-36 -4 4 -12 44 -10 C54 -10 60 -6 62 0 L62 4 C40 2 6 6 -36 18 L-62 22Z', '#4a4458') + P('M-62 10 C-36 -4 4 -12 44 -10 C54 -10 60 -6 62 0 C34 -2 0 2 -40 12Z', '#7a7488')
      + P('M44 -10 C56 -14 64 -10 64 -2 L61 0 C58 -6 52 -8 44 -8Z', '#9a94a8')
      + [-50, -36, -22, -8, 6, 20].map((x, i) => R(x, 8 - i * 2.6, 9, 1, '#2a2436')).join('')
      + R(-6, -10, 6, 4, '#5a546a') + R(-4.6, -13, 3, 3, '#6a647a') + R(-5, -12, 4, 0.7, '#ff4a6a')
      + E(4, -9, 12, 4.6, '#3a3448') + `<g ${glow('#7affe0', 4)}>${E(14, -9, 4.6, 3.4, '#7affe0')}${E(14, -9, 2, 1.5, '#fff')}</g>`
      + E(-2, 16, 12, 4.6, '#3a3448') + `<g ${glow('#7affe0', 4)}>${E(8, 16, 4.6, 3.4, '#7affe0')}${E(8, 16, 2, 1.5, '#fff')}</g>`
      + engines([[-62, 14], [-62, 19]], '#c86aff', 1.6))
    + [[20, 20, 1.2], [30, 28, 1], [140, 20, 1.1], [148, 30, 0.9], [130, 72, 1]].map(([x, y, s]) => T(x, y, s, P('M-5 0 L0 -1 L5 0 L0 1Z', '#a89a7a') + L(-5, 0, -7, 3, '#8a7a5a', 0.6) + L(5, 0, 7, 3, '#8a7a5a', 0.6) + C(0, 0, 0.6, '#ff8a3a'))).join('');

  // --- Jabba's Palace: Ground = the throne room over the Rancor pit; Fleet = the Dune Sea and the Sarlacc.
  S.jabba_g = () => bg([[0, '#2a1a0e'], [1, '#120a04']], 160, 90)
    + [10, 50, 110, 150].map((x) => P(`M${x - 10} 60 V20 Q${x} 6 ${x + 10} 20 V60Z`, '#3a2614') + P(`M${x - 6} 60 V24 Q${x} 14 ${x + 6} 24 V60Z`, '#1a0e06')).join('')
    + P('M60 0 L68 40 L92 40 L100 0Z', '#ffcf7a', 'opacity=".12"') + R(66, 0, 28, 6, '#5a3a1e')
    + R(0, 56, 160, 34, '#4a3220') + floor(60, '#4a3220', '#3a2414', 8)
    + P('M58 70 H102 L98 82 H62Z', '#1a0e06') + [64, 72, 80, 88, 96].map((x) => L(x, 70, x - 1, 82, '#5a3a1e', 1)).join('') + L(60, 76, 100, 76, '#5a3a1e', 1) + E(80, 78, 14, 3, '#ff6a2a', 'opacity=".12"')
    + P('M106 52 H150 V60 H106Z', '#5a3a20') + P('M108 52 C112 36 144 36 148 52Z', '#6a8a4a') + E(128, 42, 8, 6, '#7a9a5a') + C(124, 41, 1, '#ffd23f') + C(132, 41, 1, '#ffd23f') + P('M124 46 Q128 48 132 46', 'none', 'stroke="#2a3a1a" stroke-width=".8"')
    + L(150, 50, 156, 36, '#8a6a3a', 0.8) + C(156, 35, 2, '#c8a87a') + E(152, 54, 4, 2, '#4a3a2a')
    + [[30, 56, 1.1], [44, 58, 1], [116, 58, 0.9]].map(([x, y, s]) => T(x, y, s, E(0, -6, 4, 6, '#5a7a3a') + R(-3, -2, 6, 6, '#5a4028') + P('M-3 -9 L-5 -14 L-1 -10Z M3 -9 L5 -14 L1 -10Z', '#d8c8a0') + L(4, 0, 6, -14, '#5a3a1e', 0.8))).join('');
  S.jabba_f = () => bg([[0, '#ff9a4a'], [0.55, '#ffd0a0'], [1, '#e8b070']], 160, 90)
    + C(124, 18, 8, '#fff4d0') + C(136, 24, 5, '#ffe0a0') + E(124, 18, 14, 14, '#fff4d0', 'opacity=".25"')
    + P('M0 60 Q40 50 80 58 T160 54 V90 H0Z', '#d89a54') + P('M0 72 Q50 64 100 70 T160 68 V90 H0Z', '#c8883e') + P('M0 82 Q60 78 160 82 V90 H0Z', '#b8783a')
    + E(60, 76, 16, 4, '#6a3a1a') + E(60, 76, 11, 2.6, '#3a1a08') + E(60, 76, 5, 1.2, '#1a0a04') + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i / 8) * Math.PI * 2; return L(60 + Math.cos(a) * 9, 76 + Math.sin(a) * 2.2, 60 + Math.cos(a) * 13, 76 + Math.sin(a) * 3.4, '#f4ead0', 0.6); }).join('')
    + T(100, 44, 1.4, P('M-30 6 L30 2 L34 4 L28 10 L-26 12Z', '#a07848') + P('M-30 6 L30 2 L34 4 L-28 8Z', '#c89868') + [-20, -10, 0, 10, 20].map((x) => R(x, 8 - x * 0.05, 2.4, 1.8, '#3a2410')).join('')
      + L(-10, 4, -10, -22, '#5a3a1a', 0.8) + L(8, 3, 8, -26, '#5a3a1a', 0.8) + P('M-10 -20 C-2 -18 -2 -6 -10 3Z', '#efe4cc') + P('M8 -24 C18 -22 18 -6 8 2Z', '#efe4cc') + R(26, 0, 4, 3, '#6a5034') + L(29, 1, 36, -1, '#3a2a1a', 1))
    + [[40, 66, 1.2], [70, 64, 1], [130, 70, 1.1]].map(([x, y, s]) => T(x, y, s, P('M-8 0 L8 0 L6 2 L-6 2Z', '#a88a5a') + L(-6, -2, 6, -2, '#5a3a1a', 0.5) + L(-6, 0, -6, -2, '#5a3a1a', 0.4) + L(6, 0, 6, -2, '#5a3a1a', 0.4) + E(0, 6, 8, 1, '#000', 'opacity=".2"'))).join('');

  // --- Inquisitorius: Ground = inside the Fortress; Fleet = the tower rising from Nur's dark sea.
  S.inq_g = () => bg([[0, '#0a0a10'], [1, '#040406']], 160, 90)
    + P('M0 0 L40 0 L60 50 L0 60Z', '#14141c') + P('M160 0 L120 0 L100 50 L160 60Z', '#101018')
    + R(60, 0, 40, 50, '#06080e') + [6, 16, 26, 36].map((y) => R(60, y, 40, 0.8, '#ff2a3a', 'opacity=".55"')).join('') + E(80, 30, 14, 20, '#1a2a4a', 'opacity=".5"')
    + [12, 26, 134, 148].map((x) => P(`M${x - 4} 20 L${x + 4} 20 L${x + 3} 50 L${x - 3} 50Z`, '#1e1e28') + R(x - 3, 22, 6, 1, '#ff2a3a', 'opacity=".7"')).join('')
    + R(0, 50, 160, 40, '#0c0c12') + floor(50, '#0c0c12', '#1e1e28', 10) + P('M70 50 L90 50 L120 90 L40 90Z', '#ff2a3a', 'opacity=".06"')
    + [[36, 30], [124, 30]].map(([x, y]) => T(x, y, 1, R(-5, -6, 10, 14, '#0a1020', 'stroke="#3a4a6a" stroke-width=".4"') + E(0, 0, 3, 5, '#4a8aff', 'opacity=".25"') + L(-5, -2, 5, -2, '#3a4a6a', 0.3) + L(-5, 2, 5, 2, '#3a4a6a', 0.3))).join('')
    + T(80, 64, 1, C(0, 0, 8, 'none', 'stroke="#ff2a3a" stroke-width=".7" opacity=".5"') + C(0, 0, 3, '#ff2a3a', 'opacity=".35"'));
  S.inq_f = () => bg([[0, '#06080e'], [0.6, '#0e1220'], [1, '#02040a']], 160, 90) + starsIn(29, 20, 160, 40, 0.4)
    + P('M0 30 Q30 20 60 28 T120 24 T160 30 V0 H0Z', '#1a1e2a', 'opacity=".7"')
    + R(0, 60, 160, 30, '#04060c') + [62, 66, 71, 77, 84].map((y, i) => P(`M0 ${y} Q40 ${y - 1.4} 80 ${y} T160 ${y}`, 'none', `stroke="#2a3a5a" stroke-width=".5" opacity="${0.7 - i * 0.1}"`)).join('')
    + P('M70 60 L76 8 H84 L90 60Z', '#14141c') + P('M74 60 L79 12 H81 L86 60Z', '#1e1e28') + [16, 24, 32, 40, 48].map((y) => R(78, y, 4, 1, '#ff2a3a')).join('')
    + P('M70 60 L76 88 H84 L90 60Z', '#14141c', 'opacity=".35"') + L(56, 0, 66, 30, '#c8d8ff', 0.4, 'opacity=".6"')
    + T(40, 30, 1.6, P('M0 -6 L2 0 L10 3 L2 2.4 L0 6 L-2 2.4 L-10 3 L-2 0Z', '#26282e') + engines([[0, 6]], '#ff3a4a', 0.8)) + [[120, 26], [132, 34], [110, 40]].map(([x, y]) => tieS(x, y, 1.1, '#6a6e7a')).join('');

  // --- Death Watch: Ground = the camp on Concordia's snowy moon; Fleet = above Mandalore.
  S.dw_g = () => bg([[0, '#0a1a2a'], [0.6, '#2a4a5a'], [1, '#e8f2f8']], 160, 90) + starsIn(31, 40, 160, 40, 0.7) + planet(130, 18, 12, '#c8d4e0', '#4a5a68')
    + P('M0 52 L20 38 L36 48 L56 32 L76 46 L98 30 L118 44 L140 34 L160 44 V90 H0Z', '#c8dce8') + P('M0 62 L30 52 L60 60 L90 50 L120 58 L160 52 V90 H0Z', '#e8f2f8')
    + [10, 24, 146, 154].map((x) => P(`M${x} 66 L${x - 5} 66 L${x} 50 L${x + 5} 66Z`, '#1a3a3a') + P(`M${x} 56 L${x - 4} 60 L${x + 4} 60Z`, '#f4fafc')).join('')
    + [[50, 64], [100, 62]].map(([x, y]) => P(`M${x - 12} ${y} V${y - 8} Q${x} ${y - 14} ${x + 12} ${y - 8} V${y}Z`, '#5a6a78') + R(x - 3, y - 6, 6, 6, '#1a2a38') + R(x - 2, y - 5, 4, 1, '#ffb43a', 'opacity=".8"')).join('')
    + [[74, 58], [120, 56]].map(([x, y]) => L(x, y, x, y - 18, '#2a3a4a', 0.6) + P(`M${x} ${y - 18} H${x + 8} V${y - 11} H${x}Z`, '#3a5a7a') + P(`M${x + 2} ${y - 16} L${x + 4} ${y - 13} L${x + 6} ${y - 16}`, 'none', 'stroke="#9ab8d0" stroke-width=".4"')).join('')
    + [[40, 18, 70, 30], [100, 12, 130, 26]].map(([a, b, c, d]) => P(`M${a} ${b} Q${(a + c) / 2} ${b - 6} ${c} ${d}`, 'none', 'stroke="#ffb43a" stroke-width=".7" opacity=".6"') + T(c, d, 0.8, R(-2, -3, 4, 5, '#3a4a5a') + engines([[0, 2.4]], '#ff8a3a', 0.7))).join('')
    + R(0, 76, 160, 14, '#f4fafc') + E(80, 80, 30, 2, '#9ab8d0', 'opacity=".35"');
  S.dw_f = () => bg([[0, '#020610'], [1, '#081422']], 160, 90) + starsIn(37, 80, 160, 90)
    + planet(110, 84, 54, '#c8d4dc', '#3a4650') + [0, 1, 2, 3, 4].map((i) => E(80 + i * 16, 50 + i * 3, 6, 2.2, '#e8f2f8', 'opacity=".55"')).join('') + E(110, 84, 56, 56, 'none', 'stroke="#c8e8ff" stroke-width=".7" opacity=".25"')
    + planet(30, 24, 9, '#9aa8b4', '#2a343c')
    + T(70, 40, 2.4, P('M0 -8 L3 -2 L4 10 L0 12 L-4 10 L-3 -2Z', '#4a5058') + P('M-3 0 L-14 8 L-13 10 L-3 6Z', '#3a4048') + P('M3 0 L14 8 L13 10 L3 6Z', '#5a6068') + P('M-1.4 -5 H1.4 L1 -2 H-1Z', '#8ab0c8', 'opacity=".7"') + engines([[-1.6, 12], [1.6, 12]], '#5ac8ff', 0.6))
    + [[30, 60], [44, 66], [130, 20], [142, 28]].map(([x, y]) => T(x, y, 1, P('M0 -3 L1.4 1 L5 2.4 L0 3 L-5 2.4 L-1.4 1Z', '#5a6068') + engines([[0, 3]], '#5ac8ff', 0.5))).join('')
    + bolt(44, 64, 62, 44, '#ff5a4a', 0.5);

  // --- Crimson Dawn: Ground = aboard the First Light; Fleet = the yacht by the Kessel Maelstrom.
  S.crim_g = () => bg([[0, '#200610'], [1, '#0a0206']], 160, 90)
    + P('M30 4 H130 L136 40 H24Z', '#060a18') + starsIn(43, 26, 160, 40, 0.8) + E(50, 26, 26, 12, '#2a4a8a', 'opacity=".4"') + P('M40 8 q8 10 -2 20', 'none', 'stroke="#6ab8ff" stroke-width=".6" opacity=".6"')
    + [50, 80, 110].map((x) => L(x, 4, x, 40, '#3a0a14', 1.6)).join('')
    + P('M0 0 H30 L24 40 L0 46Z', '#2a0a12') + P('M160 0 H130 L136 40 L160 46Z', '#260810')
    + [14, 146].map((x) => L(x, 0, x, 10, '#5a1a24', 0.5) + `<g ${glow('#ff3a4a', 3)}>${E(x, 16, 5, 6, '#d81e3a')}</g>` + E(x, 16, 2, 4, '#ffb0b8', 'opacity=".5"')).join('')
    + R(0, 40, 160, 50, '#1a060c') + floor(44, '#1a060c', '#3a0a14', 8) + R(0, 40, 160, 3, '#5a1a24')
    + [[30, 52], [130, 52]].map(([x, y]) => R(x - 7, y - 14, 14, 14, '#ffd23f', 'opacity=".08"') + R(x - 7, y - 14, 14, 14, 'none', 'stroke="#ffd23f" stroke-width=".4" opacity=".6"') + R(x - 8, y, 16, 3, '#3a2a14') + C(x, y - 7, 3, x < 80 ? '#c8a8ff' : '#7affe0', 'opacity=".8"')).join('')
    + T(80, 58, 1.1, R(-10, -12, 20, 16, '#3a2a14', 'stroke="#ffd23f" stroke-width=".6" rx="1"') + C(0, -4, 5, 'none', 'stroke="#ffd23f" stroke-width="1"') + [0, 60, 120, 180, 240, 300].map((a) => L(0, -4, Math.cos(a * Math.PI / 180) * 4, -4 + Math.sin(a * Math.PI / 180) * 4, '#ffd23f', 0.6)).join(''))
    + [[60, 74], [64, 72], [98, 76]].map(([x, y]) => R(x, y, 5, 2, '#ffd23f', 'rx=".6" opacity=".85"')).join('');
  S.crim_f = () => bg([[0, '#02040c'], [1, '#081428']], 160, 90) + starsIn(47, 60, 160, 90)
    + E(30, 50, 46, 34, '#2a4a8a', 'opacity=".45"') + E(30, 50, 30, 22, '#4a7ac8', 'opacity=".3"') + E(30, 50, 12, 9, '#c8e8ff', 'opacity=".25"')
    + [[10, 20, 30, 40], [40, 70, 20, 80], [50, 30, 36, 46]].map(([a, b, c, d]) => P(`M${a} ${b} L${(a + c) / 2 + 4} ${(b + d) / 2} L${c} ${d}`, 'none', 'stroke="#9ad8ff" stroke-width=".6" opacity=".8"')).join('')
    + T(104, 46, 1.5, P('M-34 8 C-14 0 14 -3 34 0 L34 4 C14 5 -8 8 -30 12Z', '#c8ccd4') + P('M-34 8 C-14 0 14 -3 34 0 C14 2 -8 5 -32 10Z', '#eef0f4') + P('M-4 0 L6 -10 L12 -10 L8 -1Z', '#d8dce4') + R(5, -9.6, 6, 0.8, '#ffd23f') + L(-30, 10, 32, 2, '#ffd23f', 0.5) + engines([[-33, 9.6], [-33, 11.4]], '#ff7a5a', 0.9))
    + [[130, 24], [142, 30], [70, 70], [84, 76]].map(([x, y]) => T(x, y, 1.2, P('M-4 0 L4 0 L0 -3Z', '#d8c8a0') + R(-4.6, -1, 1.4, 2.6, '#a8986a') + R(3.2, -1, 1.4, 2.6, '#a8986a') + engines([[0, 0.6]], '#ff8a3a', 0.4))).join('');

  // --- Trench Run: Ground = the superlaser control room; Fleet = down the trench.
  S.trench_g = () => bg([[0, '#0a0c10'], [1, '#050608']], 160, 90)
    + R(0, 0, 160, 50, '#0e1016') + [10, 30, 50, 110, 130, 150].map((x) => R(x - 8, 6, 16, 30, '#14181e') + R(x - 6, 9, 12, 1, '#ff4a4a', 'opacity=".6"') + R(x - 6, 13, 12, 1, '#4aff7a', 'opacity=".5"') + R(x - 6, 17, 8, 1, '#ffd23f', 'opacity=".5"')).join('')
    + P('M64 0 H96 L92 50 H68Z', '#06080a') + `<g ${glow('#4aff7a', 6)}>${P('M76 0 H84 L82 50 H78Z', '#4aff7a', 'opacity=".9"')}${P('M79 0 H81 L80.6 50 H79.4Z', '#fff')}</g>` + E(80, 50, 20, 4, '#4aff7a', 'opacity=".25"')
    + R(0, 50, 160, 40, '#14161c') + floor(50, '#14161c', '#262a32', 10)
    + [[24, 62], [56, 66], [104, 66], [136, 62]].map(([x, y]) => P(`M${x - 10} ${y} H${x + 10} L${x + 8} ${y + 10} H${x - 8}Z`, '#1e222a') + R(x - 8, y + 1, 16, 2, '#4aff7a', 'opacity=".5"') + T(x, y - 1, 0.8, E(0, -6, 4, 4.4, '#0a0a0e') + E(0, -7, 3.4, 1.6, '#26262c') + R(-3, -2, 6, 3, '#16161a'))).join('');
  S.trench_f = () => bg([[0, '#020306'], [1, '#06080c']], 160, 90) + starsIn(53, 30, 160, 20, 0.9)
    + P('M0 0 L70 46 L90 46 L160 0Z', '#020306') + starsIn(59, 20, 160, 30, 0.9)
    + P('M0 0 L70 46 L0 90Z', '#3a404c') + P('M160 0 L90 46 L160 90Z', '#323844') + P('M0 90 L70 46 L90 46 L160 90Z', '#2a2e38')
    + Array.from({ length: 10 }, (_, i) => { const t = ((i + 1) / 11) ** 1.4; return L(70 * t, 46 * t, 70 * t, 90 - 44 * t, '#4a5060', 0.5) + L(160 - 70 * t, 46 * t, 160 - 70 * t, 90 - 44 * t, '#4a5060', 0.5) + R(70 * t - 1, 46 * t + 6 * (1 - t), 2 * (1 - t) + 0.4, 4 * (1 - t) + 0.4, '#5a606c') + R(160 - 70 * t - 1, 46 * t + 8 * (1 - t), 2 * (1 - t) + 0.4, 4 * (1 - t) + 0.4, '#5a606c'); }).join('')
    + [[20, 16, 50, 34], [140, 14, 106, 34], [30, 80, 60, 56]].map(([a, b, c, d]) => bolt(a, b, c, d, '#4aff7a', 0.9)).join('')
    + T(80, 40, 2.2, R(-3.4, -2.4, 1, 4.8, '#6a7484') + R(2.4, -2.4, 1, 4.8, '#6a7484') + P('M-3.4 -2.4 L-4.4 0 L-3.4 2.4Z M3.4 -2.4 L4.4 0 L3.4 2.4Z', '#6a7484') + R(-2.4, -0.3, 4.8, 0.6, '#7a8494') + C(0, 0, 1.2, '#7a8494') + C(0, 0, 0.6, '#1a2030'))
    + tieS(66, 46, 1.2, '#7a8494') + tieS(94, 48, 1.2, '#7a8494') + bolt(80, 44, 80, 70, '#4aff7a', 0.6);


  // ---------- detail pass: shared helpers ----------
  const rnd = (seed) => { let v = seed; return () => { v = (v * 9301 + 49297) % 233280; return v / 233280; }; };
  // A row of lit windows along a hull line.
  const windows = (x1, y1, x2, y2, n, c = '#ffe6a8', w = 0.9, h = 0.45, op = 0.85) => Array.from({ length: n }, (_, i) => { const t = (i + 0.5) / n; return R((x1 + (x2 - x1) * t).toFixed(2), (y1 + (y2 - y1) * t).toFixed(2), w, h, c, `opacity="${op}"`); }).join('');
  // Little greebles (boxes, vents, antennae) scattered on a hull strip.
  const greebles = (x1, y1, x2, y2, n, seed, c1, c2) => { const r = rnd(seed); return Array.from({ length: n }, () => { const t = r(); const x = x1 + (x2 - x1) * t; const y = y1 + (y2 - y1) * t; const w = 0.6 + r() * 2.2; const h = 0.4 + r() * 1.2; return R(x.toFixed(2), (y - h).toFixed(2), w.toFixed(2), h.toFixed(2), r() > 0.5 ? c1 : c2) + (r() > 0.85 ? L(x + w / 2, y - h, x + w / 2, y - h - 1.6, c2, 0.15) : ''); }).join(''); };
  // Soft nebula clouds.
  const nebula = (list) => list.map(([x, y, rx, ry, c, o]) => E(x, y, rx, ry, c, `opacity="${o || 0.18}"`) + E(x + rx * 0.2, y - ry * 0.1, rx * 0.6, ry * 0.6, c, `opacity="${(o || 0.18) * 0.9}"`)).join('');
  // Distant capital-ship silhouettes for depth.
  const farShip = (x, y, s, c = '#3a4252') => T(x, y, s, P('M-10 1.6 L10 0 L10 1.4 L-10 2.6Z', c) + R(4, -1.2, 2, 1.4, c));
  // Thick ion cloud strands (Kessel, the Malevolence storm).
  const strands = (list, c) => list.map(([d, w, o]) => P(d, 'none', `stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"`)).join('');

  // The Light Cruiser at fleet scale, fully plated.
  const lightCruiser = (x, y, s) => T(x, y, s, P('M-60 12 L30 -14 L62 -6 L62 6 L-26 28 L-60 22Z', '#7a828e')
    + P('M-60 12 L30 -14 L62 -6 L-26 16Z', '#c4cad4') + P('M-26 16 L62 -6 L62 6 L-26 28Z', '#5a6270') + P('M-60 12 L-26 16 L-26 28 L-60 22Z', '#464e5a')
    + Array.from({ length: 9 }, (_, i) => L(-56 + i * 10, 12.6 - i * 2.9, -24 + i * 10, 16.6 - i * 2.4, '#aab2be', 0.18)).join('')
    + L(-58, 12.6, 60, -6.4, '#98a0ac', 0.25) + L(-40, 13.8, 50, -4, '#b4bcc8', 0.18)
    + greebles(-54, 12, 26, -10, 46, 7, '#9aa2ae', '#6a727e')
    + [[-46, 10], [-34, 7], [-22, 4], [-10, 1], [2, -2], [14, -5]].map(([px, py]) => R(px, py, 5, 2, '#a2aab6') + R(px + 1.4, py - 1.4, 2.2, 1.4, '#7a8290') + L(px + 2.5, py - 1.4, px + 5.4, py - 2.6, '#4a525e', 0.45) + L(px + 2.5, py - 1, px + 5.6, py - 2, '#4a525e', 0.45)).join('')
    + windows(-24, 20.6, 58, 0.6, 22, '#ffe6a8', 1, 0.5) + windows(-22, 24.4, 60, 4.2, 18, '#ffd27a', 0.8, 0.4, 0.6)
    + P('M30 -14 L36 -32 L52 -29 L50 -10Z', '#9aa2ae') + P('M36 -32 L52 -29 L50 -27 L36 -29.4Z', '#e0e4ea') + P('M50 -10 L52 -29 L56 -28 L55 -9Z', '#6a7280')
    + R(37, -27, 12, 1.4, '#1a2a3a') + windows(37.4, -26.6, 48.6, -26.6, 8, '#8fd0ff', 0.9, 0.5) + R(39, -23, 8, 1, '#ffd27a', 'opacity=".7"') + windows(38, -19, 48, -17, 6, '#ffe6a8', 0.9, 0.45)
    + L(44, -32, 44, -38, '#9aa2ae', 0.4) + C(44, -38.4, 0.6, '#ff3a3a')
    + P('M-52 21 L-36 23.6 L-36 27 L-52 24Z', '#1a0e08') + P('M-51 21.6 L-37 24 L-37 26 L-51 23.6Z', '#ffb86a', 'opacity=".6"') + E(-44, 28, 10, 2, '#ffb86a', 'opacity=".12"')
    + engines([[61.6, -3], [61.6, 2]], '#7ac8ff', 1.5) + P('M62 -4 L76 -6 L76 3 L62 3Z', '#7ac8ff', 'opacity=".12"'));
  S.gideon_f = () => bg([[0, '#020308'], [1, '#07091a']], 160, 90) + nebula([[40, 20, 50, 16, '#2a4a8a', 0.12], [120, 10, 40, 12, '#4a2a6a', 0.1]]) + starsIn(7, 120, 160, 90)
    + planet(134, 74, 46, '#5a8a4a', '#081206') + E(134, 74, 48, 48, 'none', 'stroke="#9ad08a" stroke-width=".8" opacity=".3"') + [[118, 52, 20, 3], [140, 64, 18, 2.4], [124, 82, 24, 3]].map(([a, b, c, d]) => E(a, b, c, d, '#d8f0c8', 'opacity=".22"')).join('')
    + farShip(16, 30, 0.7) + farShip(150, 8, 0.6)
    + lightCruiser(64, 36, 0.92)
    + [[18, 16, 1.5], [30, 10, 1.1], [42, 20, 0.9], [138, 14, 1.1], [150, 22, 0.9], [100, 70, 1]].map(([x, y, sc]) => tieS(x, y, sc)).join('')
    + bolt(22, 26, 12, 34, '#ff3a3a', 0.6) + bolt(138, 26, 148, 32, '#ff3a3a', 0.6) + bolt(50, 60, 36, 70, '#4aff7a', 0.5);
  S.gideon_g = ((base) => () => base() + [24, 136].map((x) => T(x, 50, 1, P('M-4 0 L-3.4 -14 C-3.4 -17.6 3.4 -17.6 3.4 -14 L4 0Z', '#0c0d10') + R(-3, -15.6, 6, 1, '#16181e') + C(-1.2, -14.6, 0.5, '#ff3a3a') + C(1.2, -14.6, 0.5, '#ff3a3a') + L(-3.4, -10, 3.4, -10, '#1e2026', 0.4))).join('')
    + [[62, 60], [98, 60]].map(([x, y]) => R(x - 3, y - 10, 6, 10, '#3a3c46') + R(x - 2, y - 9, 4, 1, '#ffd27a', 'opacity=".6"') + R(x - 2, y - 6, 4, 0.6, '#5a9aff', 'opacity=".6"')).join('')
    + R(30, 6, 100, 46, 'none', 'stroke="#4a4c56" stroke-width="1.2"') + L(80, 6, 80, 52, '#4a4c56', 0.8) + E(80, 90, 60, 8, '#000', 'opacity=".3"'))(S.gideon_g);

  // The Chimaera: an Imperial-class Star Destroyer, plated and lit.
  const isdBig = (x, y, s) => T(x, y, s, P('M-30 6 L30 -2 L30 5 L-30 12Z', '#8a94a4') + P('M-30 6 L30 -2 L-8 -6Z', '#e4e8ee') + P('M-30 6 L-8 -6 L-8 1Z', '#c4ccd8')
    + Array.from({ length: 8 }, (_, i) => L(-28 + i * 3.6, 5.6 - i * 1.2, -6 + i * 4.4, -4.6 + i * 0.4, '#a8b0bc', 0.12)).join('') + greebles(-26, 4.6, 26, -1.6, 40, 13, '#b8c0cc', '#8a94a4')
    + windows(-28, 9, 28, 3, 26, '#ffe6a8', 0.7, 0.3) + windows(-26, 10.6, 26, 4.6, 20, '#ffd27a', 0.5, 0.25, 0.6)
    + P('M8 -3.6 L22 -5.4 L22 -2 L8 -0.8Z', '#c4ccd8') + R(12, -9, 8, 4, '#c8d0dc') + R(13, -12, 6, 3, '#d8dee8') + R(13.4, -11, 5.2, 0.5, '#1a2a3a') + windows(13.6, -10.9, 18.4, -10.9, 6, '#8fd0ff', 0.5, 0.3)
    + C(13.6, -12.6, 0.9, '#e8ecf2') + C(18.4, -12.6, 0.9, '#e8ecf2') + L(16, -12, 16, -15, '#c8d0dc', 0.3)
    + engines([[30.2, 0], [30.2, 2.4], [30.2, 4.6]], '#8fd0ff', 0.8));
  S.thrawn_f = () => bg([[0, '#02030a'], [1, '#060a18']], 160, 90) + nebula([[110, 20, 50, 18, '#2a3a8a', 0.12]]) + starsIn(13, 120, 160, 90)
    + planet(26, 82, 42, '#d8b878', '#3a2a10') + E(26, 82, 44, 44, 'none', 'stroke="#ffe0a0" stroke-width=".6" opacity=".3"') + [[14, 58, 18, 3], [34, 66, 16, 2.4]].map(([a, b, c, d]) => E(a, b, c, d, '#fff0c8', 'opacity=".2"')).join('')
    + farShip(140, 70, 0.9, '#2a3242') + farShip(60, 12, 0.6, '#2a3242')
    + isdBig(100, 38, 1.7)
    + [[56, 22], [66, 16], [140, 60], [128, 68], [148, 54]].map(([x, y]) => T(x, y, 1.3, R(-2.8, -2, 1, 4, '#7a8494') + R(1.8, -2, 1, 4, '#7a8494') + P('M-2 0 L0 -2.6 L2 0 L0 2.6Z', '#9aa4b4') + C(0, 0, 0.8, '#2a3240'))).join('')
    + bolt(58, 24, 36, 38, '#4aff7a', 0.5) + bolt(126, 66, 108, 54, '#4aff7a', 0.5) + bolt(70, 30, 82, 34, '#ff3a3a', 0.5);

  // The Malevolence in its ion storm, plated, windowed, cannons charging.
  S.malev_f = () => rbg([[0, '#5a1a8a'], [0.5, '#1e0838'], [1, '#05020c']], 160, 90, 0.72, 0.32, 0.85) + nebula([[120, 24, 40, 18, '#c86aff', 0.14], [30, 70, 40, 14, '#6a2aa8', 0.16]]) + starsIn(19, 80, 160, 90)
    + strands([['M120 2 Q132 20 112 34 T120 58', 1.4, 0.35], ['M30 60 Q46 70 40 90', 1.1, 0.3], ['M146 40 Q136 50 150 66', 0.9, 0.35]], '#d08aff')
    + T(78, 46, 1.05, P('M-62 10 C-36 -4 4 -12 44 -10 C54 -10 60 -6 62 0 L62 4 C40 2 6 6 -36 18 L-62 22Z', '#433d52') + P('M-62 10 C-36 -4 4 -12 44 -10 C54 -10 60 -6 62 0 C34 -2 0 2 -40 12Z', '#7a7488')
      + P('M44 -10 C56 -14 64 -10 64 -2 L61 0 C58 -6 52 -8 44 -8Z', '#9a94a8') + Array.from({ length: 12 }, (_, i) => L(-56 + i * 9.6, 9 - i * 1.6, -54 + i * 9.6, 15 - i * 1.4, '#5a546a', 0.2)).join('')
      + greebles(-56, 9, 40, -9, 50, 21, '#8a849a', '#5a546a') + windows(-58, 16, 58, 2, 34, '#ff9ac8', 0.8, 0.35, 0.7) + windows(-52, 19, 50, 5, 26, '#ffd27a', 0.6, 0.3, 0.5)
      + R(-6, -10, 6, 4, '#5a546a') + R(-4.6, -14, 3, 4, '#6a647a') + R(-5, -12, 4, 0.7, '#ff4a6a') + L(-3, -14, -3, -18, '#6a647a', 0.3)
      + E(4, -9, 12, 4.6, '#3a3448') + E(4, -9, 10, 3, '#4a4458') + `<g ${glow('#7affe0', 4)}>${E(14, -9, 4.6, 3.4, '#7affe0')}${E(14, -9, 2, 1.5, '#fff')}</g>`
      + E(-2, 16, 12, 4.6, '#3a3448') + E(-2, 16, 10, 3, '#4a4458') + `<g ${glow('#7affe0', 4)}>${E(8, 16, 4.6, 3.4, '#7affe0')}${E(8, 16, 2, 1.5, '#fff')}</g>`
      + P('M18 -11 L60 -22 L60 4Z', '#7affe0', 'opacity=".08"') + engines([[-62, 13], [-62, 18], [-62, 21]], '#c86aff', 1.4))
    + [[20, 20, 1.2], [30, 28, 1], [12, 34, 0.8], [140, 18, 1.1], [150, 28, 0.9], [130, 74, 1], [118, 80, 0.8]].map(([x, y, sc]) => T(x, y, sc, P('M-5 0 L0 -1 L5 0 L0 1Z', '#b0a282') + L(-5, 0, -7, 3, '#8a7a5a', 0.6) + L(5, 0, 7, 3, '#8a7a5a', 0.6) + L(-5, 0, -7, -2.4, '#8a7a5a', 0.5) + L(5, 0, 7, -2.4, '#8a7a5a', 0.5) + C(0, 0, 0.6, '#ff8a3a'))).join('');
  S.malev_g = ((base) => () => base() + windows(0, 47, 160, 47, 30, '#c86aff', 1.6, 0.5, 0.5) + [32, 128].map((x) => T(x, 56, 1, R(-5, -26, 10, 26, '#1a1424') + windows(-4, -24, -4, -4, 6, '#ff4a6a', 8, 0.6, 0.6))).join('') + E(80, 30, 30, 10, '#7affe0', 'opacity=".05"'))(S.malev_g);

  // Death Watch: more camp, smoke and banners.
  S.dw_g = ((base) => () => base() + [[36, 70], [116, 68]].map(([x, y]) => E(x, y, 4, 1.4, '#ff8a3a', 'opacity=".5"') + `<g ${glow('#ff8a3a', 3)}>${P(`M${x - 1.6} ${y} L${x} ${y - 4} L${x + 1.6} ${y}Z`, '#ffb43a')}</g>` + P(`M${x} ${y - 4} Q${x - 4} ${y - 14} ${x + 2} ${y - 24}`, 'none', 'stroke="#c8d4dc" stroke-width="2.4" opacity=".25"')).join('')
    + [[64, 70], [92, 68]].map(([x, y]) => R(x - 4, y - 3, 8, 3, '#4a5a68') + R(x - 3.6, y - 3.4, 7.2, 0.6, '#5ac8d8', 'opacity=".5"')).join(''))(S.dw_g);

  // Crimson Dawn fleet: the Kessel Maelstrom in full.
  S.crim_f = () => bg([[0, '#02040c'], [1, '#081428']], 160, 90) + starsIn(47, 90, 160, 90)
    + nebula([[34, 50, 54, 38, '#2a4a8a', 0.4], [34, 50, 36, 26, '#4a7ac8', 0.3], [30, 48, 18, 13, '#c8e8ff', 0.25], [60, 30, 26, 14, '#6a3ab8', 0.18]])
    + strands([['M4 30 Q30 20 50 40 T80 50', 1.6, 0.4], ['M10 70 Q30 56 56 66', 1.2, 0.4], ['M40 10 Q60 30 40 50', 1, 0.45]], '#9ad8ff')
    + [[10, 20, 30, 40], [40, 70, 20, 80], [50, 30, 36, 46], [60, 56, 70, 44]].map(([a, b, c, d]) => `<g ${glow('#c8e8ff', 2)}>${P(`M${a} ${b} L${(a + c) / 2 + 4} ${(b + d) / 2} L${c} ${d}`, 'none', 'stroke="#e8f8ff" stroke-width=".6"')}</g>`).join('')
    + T(106, 40, 1.5, P('M-34 8 C-14 0 14 -3 34 0 L34 4 C14 5 -8 8 -30 12Z', '#c0c4cc') + P('M-34 8 C-14 0 14 -3 34 0 C14 2 -8 5 -32 10Z', '#eef0f4')
      + P('M-4 0 L6 -10 L12 -10 L8 -1Z', '#d8dce4') + R(5, -9.6, 6, 0.8, '#ffd23f') + L(-30, 10, 32, 2, '#ffd23f', 0.5) + windows(-28, 7.4, 30, 1.4, 22, '#6ab8ff', 0.8, 0.35, 0.8) + greebles(-26, 6.6, 28, 0.2, 18, 3, '#d8dce4', '#a8acb4')
      + engines([[-33, 9.6], [-33, 11.4]], '#ff7a5a', 0.9))
    + [[130, 22], [142, 28], [120, 30], [74, 72], [88, 78]].map(([x, y]) => T(x, y, 1.2, P('M-4 0 L4 0 L0 -3Z', '#d8c8a0') + R(-4.6, -1, 1.4, 2.6, '#a8986a') + R(3.2, -1, 1.4, 2.6, '#a8986a') + engines([[0, 0.6]], '#ff8a3a', 0.4))).join('');

  // Trench Run, ground: more consoles and the beam's spill of light.
  S.trench_g = ((base) => () => base() + [4, 156].map((x) => windows(x - 2, 40, x - 2, 48, 4, '#4aff7a', 4, 0.5, 0.6)).join('') + P('M64 50 L96 50 L130 90 L30 90Z', '#4aff7a', 'opacity=".05"'))(S.trench_g);
  // Trench Run, fleet: hull plating down both walls.
  S.trench_f = ((base) => () => base() + Array.from({ length: 6 }, (_, i) => { const t = ((i + 1) / 7) ** 1.3; return greebles(4 + 60 * t, 46 * t + 8, 8 + 60 * t, 90 - 44 * t - 8, 6, 30 + i, '#4a5262', '#2e343e') + greebles(152 - 60 * t, 46 * t + 8, 156 - 60 * t, 90 - 44 * t - 8, 6, 60 + i, '#444c5a', '#2a303a'); }).join(''))(S.trench_f);


  // =====================================================================
  // ROUND 2 (Dec 7): Moff Gideon's raid, redrawn from scratch.
  // =====================================================================
  let uid = 0; const nid = (k) => `r27${k}${++uid}`;
  const gameShip = (shape, x, y, s, extra = '') => { const SH = (K.SHIPS || {})[shape]; return SH ? `<g transform="translate(${x} ${y}) scale(${s}) translate(-50 -50)" ${extra}>${SH()}</g>` : ''; };
  // A Star Wars planet: oceans, continents, cloud swirls, night side, city lights and a glowing rim.
  const world = (x, y, r, o) => {
    const id = nid('w'); const [og, ogd] = RG([[0, o.sea1], [1, o.sea2]], 0.35, 0.35, 0.8); const rr = rnd(o.seed || 3);
    const blob = (cx, cy, rad, n) => { let d = ''; for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2; const q = rad * (0.55 + rr() * 0.6); d += `${k ? 'L' : 'M'}${(cx + Math.cos(a) * q).toFixed(2)} ${(cy + Math.sin(a) * q * 0.75).toFixed(2)}`; } return d + 'Z'; };
    const land = Array.from({ length: (o.lands || 6) * 2 }, () => { const cx = x + (rr() - 0.5) * r * 1.7; const cy = y + (rr() - 0.5) * r * 1.7; const rad = r * (0.08 + rr() * 0.16);
      return P(blob(cx, cy, rad, 11), rr() > 0.45 ? o.land1 : o.land2) + P(blob(cx + rad * 0.15, cy - rad * 0.1, rad * 0.45, 8), o.land3 || '#fff', 'opacity=".22"') + (rr() > 0.6 ? P(blob(cx + rad * 0.9, cy + rad * 0.4, rad * 0.3, 7), o.land2) : ''); }).join('');
    const clouds = Array.from({ length: (o.clouds || 7) * 2 }, () => { const cx = x + (rr() - 0.5) * r * 1.8; const cy = y + (rr() - 0.5) * r * 1.8; const w = r * (0.12 + rr() * 0.28);
      return P(`M${(cx - w).toFixed(2)} ${cy.toFixed(2)} q${(w * 0.5).toFixed(2)} ${(-w * 0.18).toFixed(2)} ${w.toFixed(2)} 0 t${w.toFixed(2)} 0`, 'none', `stroke="#fff" stroke-width="${(r * 0.018 + rr() * r * 0.022).toFixed(2)}" stroke-linecap="round" opacity="${(0.25 + rr() * 0.3).toFixed(2)}"`); }).join('');
    const lights = o.lights ? Array.from({ length: 26 }, () => { const a = rr() * Math.PI * 2; const d = rr() * r * 0.9; const px = x + Math.cos(a) * d; const py = y + Math.sin(a) * d; return (px - x) + (py - y) * 0.6 > r * 0.25 ? C(px.toFixed(1), py.toFixed(1), 0.25, '#ffd27a', 'opacity=".8"') : ''; }).join('') : '';
    const [nsh, nshd] = RG([[0, '#000', 0], [0.55, '#000', 0], [1, '#000', 0.75]], 0.3, 0.28, 0.85);
    return ogd + `<defs><clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath></defs>` + C(x, y, r * 1.08, o.rim, 'opacity=".18"') + C(x, y, r * 1.03, o.rim, 'opacity=".25"')
      + `<g clip-path="url(#${id})">${C(x, y, r, og)}${land}${o.ice ? E(x, y - r * 0.92, r * 0.6, r * 0.16, '#f4faff', 'opacity=".9"') : ''}${clouds}`
      + nshd + C(x, y, r, nsh) + lights + '</g>'
      + C(x, y, r, 'none', `stroke="${o.rim}" stroke-width="${r * 0.035}" opacity=".7"`);
  };
  const TYTHON = { sea1: '#3a8ab0', sea2: '#0e2a44', land1: '#4a8a3a', land2: '#6a9a48', land3: '#d8e8a0', rim: '#9ad8ff', seed: 7, lands: 7, clouds: 8, ice: true };
  // The Imperial Light Cruiser (Gideon's flagship), three-quarter view, bow to the left.
  const ilc = (x, y, s) => {
    const r = rnd(11);
    const turret = (tx, ty, k = 1) => T(tx, ty, k, E(0, 0, 1.6, 0.8, '#5e6672') + E(0, -0.4, 1.2, 0.6, '#9aa2ae') + L(0.4, -0.6, 3, -1.4, '#3a404a', 0.35) + L(0.4, -0.2, 3, -1, '#3a404a', 0.35));
    let g = '';
    // underside shadow and the long armoured side
    g += P('M-64 10 L-30 16 L62 -2 L62 8 L-26 26 L-60 16Z', '#3c434e');
    g += P('M-64 10 L-30 16 L-26 26 L-60 16Z', '#2e343e');
    g += P('M-30 16 L62 -2 L62 4 L-28 21Z', '#59616e');
    // plating seams and three rows of lit ports along the side
    g += Array.from({ length: 14 }, (_, i) => L(-26 + i * 6.4, 17.6 - i * 1.3, -25 + i * 6.4, 24 - i * 1.4, '#3e4552', 0.22)).join('');
    g += windows(-26, 18.6, 60, 1.6, 30, '#ffe6a8', 0.9, 0.45, 0.9) + windows(-25, 21.4, 60, 4.4, 26, '#ffd27a', 0.7, 0.35, 0.6) + windows(-24, 24, 58, 7, 18, '#9ad0ff', 0.6, 0.3, 0.4);
    // the open ventral hangar, lit
    g += P('M-14 22.6 L12 17.4 L12 21.4 L-14 26.6Z', '#140c08') + P('M-13 23.2 L11 18.4 L11 20.6 L-13 25.6Z', '#ffb86a', 'opacity=".7"') + E(-1, 27, 14, 2.2, '#ffb86a', 'opacity=".12"')
      + T(-6, 23.4, 0.7, R(-1, -0.6, 2, 1.2, '#2a2e36') + R(1.4, -0.6, 2, 1.2, '#2a2e36'));
    // the top deck: an arrowhead tapering to the bow
    g += P('M-64 10 L46 -14 L62 -10 L62 -2 L-30 16Z', '#aab2be');
    g += P('M-64 10 L46 -14 L50 -13 L-56 11Z', '#d6dce4');
    g += Array.from({ length: 10 }, (_, i) => L(-54 + i * 11, 10.8 - i * 2.3, -28 + i * 9, 15.2 - i * 1.8, '#8c94a2', 0.2)).join('') + L(-60, 10.6, 58, -9.6, '#c4cad4', 0.25) + L(-44, 12, 56, -6, '#8c94a2', 0.2);
    // trenches and greebles
    g += greebles(-56, 10.4, 40, -10, 70, 5, '#9aa2ae', '#727a88') + greebles(-50, 12.6, 46, -6.4, 40, 9, '#c4cad4', '#8a929e');
    // turbolaser turrets along both edges
    g += [[-48, 9.6], [-38, 7.4], [-28, 5.2], [-18, 3], [-8, 0.8], [2, -1.4], [12, -3.6]].map(([tx, ty]) => turret(tx, ty)).join('') + [[-36, 13.6], [-22, 11], [-8, 8.2], [6, 5.4]].map(([tx, ty]) => turret(tx, ty, 0.8)).join('');
    // stepped superstructure toward the stern
    const tier = (x1, y1, x2, y2, h, top, side) => P(`M${x1} ${y1} L${x2} ${y2} L${x2} ${y2 - h} L${x1} ${y1 - h}Z`, side) + P(`M${x1} ${y1 - h} L${x2} ${y2 - h} L${x2 + 6} ${y2 - h + 1.4} L${x1 + 6} ${y1 - h + 1.4}Z`, top) + windows(x1 + 1, y1 - h * 0.45, x2 - 1, y2 - h * 0.45, Math.round((x2 - x1) / 2.4), '#ffe6a8', 0.7, 0.35, 0.8);
    g += tier(8, -2, 46, -10, 3, '#c4cad4', '#7a828e') + tier(18, -6, 44, -12, 3, '#d0d6de', '#6e7682') + tier(28, -10, 44, -14, 3, '#d8dee6', '#68707c');
    // the bridge tower and its wide command deck
    g += P('M34 -16 L42 -18 L43 -27 L35 -25Z', '#8a929e') + P('M42 -18 L46 -17 L47 -26 L43 -27Z', '#5e6672');
    g += P('M30 -26 L50 -30 L54 -28.6 L34 -24.6Z', '#dfe4ea') + P('M30 -26 L34 -24.6 L34 -22.4 L30 -23.8Z', '#7a828e') + P('M34 -24.6 L54 -28.6 L54 -26.4 L34 -22.4Z', '#9aa2ae')
      + windows(34.6, -23.9, 53.4, -27.6, 14, '#8fd0ff', 0.9, 0.5, 0.9) + L(40, -30, 40, -35, '#9aa2ae', 0.35) + L(46, -31, 46, -37, '#9aa2ae', 0.3) + C(46, -37.4, 0.55, '#ff3a3a') + C(40, -35.4, 0.45, '#ff3a3a');
    // stern: three big engines
    g += P('M62 -10 L67 -9 L67 6 L62 8Z', '#4a525e') + [[64.6, -6], [64.6, -0.6], [64.6, 4.6]].map(([ex, ey]) => C(ex, ey, 2.3, '#2a3038') + `<g ${glow('#7ac8ff', 3)}>${C(ex, ey, 1.8, '#7ac8ff')}${C(ex, ey, 0.8, '#fff')}</g>`).join('')
      + P('M67 -9 L84 -10 L84 7 L67 6Z', '#7ac8ff', 'opacity=".1"');
    // bow tip and running lights
    g += C(-63.4, 10.2, 0.45, '#ff3a3a') + C(-30, 16, 0.4, '#ff3a3a') + C(62, -10, 0.4, '#8fd0ff');
    return T(x, y, s, g);
  };
  CARD.r27_cruiser = () => bg([[0, '#04060e'], [1, '#0a1226']]) + nebula([[30, 20, 30, 12, '#2a4a8a', 0.14]]) + starsIn(11, 60, 100, 100)
    + world(84, 92, 40, TYTHON)
    + ilc(46, 50, 0.72)
    + gameShip('tie', 18, 18, 0.12) + gameShip('tie', 26, 12, 0.09) + gameShip('tieint', 80, 22, 0.1);
  if (root.Art && root.Art.addArt) root.Art.addArt('char', 'r27_cruiser', CARD.r27_cruiser);
  S.gideon_f = () => bg([[0, '#02030a'], [1, '#070a1c']], 160, 90) + nebula([[40, 18, 60, 18, '#2a4a8a', 0.12], [130, 10, 40, 12, '#4a2a6a', 0.1]]) + starsIn(7, 130, 160, 90)
    + world(132, 80, 50, TYTHON)
    + T(150, 20, 0.22, ilc(0, 0, 1).replace(/^<g[^>]*>/, '<g>'), 'opacity=".55"')
    + ilc(66, 40, 0.95)
    + [[16, 14, 0.13], [28, 8, 0.1], [36, 20, 0.09], [118, 14, 0.11], [130, 24, 0.09], [104, 66, 0.12]].map(([x, y, k], i) => gameShip(i % 3 === 2 ? 'tieint' : 'tie', x, y, k)).join('')
    + [[24, 10, 42, 22], [114, 18, 96, 30]].map(([a, b, c, d]) => bolt(a, b, c, d, '#4aff7a', 0.5)).join('') + bolt(30, 70, 50, 56, '#ff3a3a', 0.6) + bolt(14, 76, 30, 64, '#ff3a3a', 0.6);
  // Phase Three Dark Trooper, standing on the deck.
  const darkTrooper = (x, y, s, f = 1) => T(x, y, s, `<g transform="scale(${f} 1)">`
    + E(0, 0.6, 7, 1.4, '#000', 'opacity=".45"')
    + P('M-3.6 0 L-3 -10 L-0.8 -10 L-1.2 0Z M3.6 0 L3 -10 L0.8 -10 L1.2 0Z', '#15171c') + R(-4.4, -1.2, 3.8, 1.4, '#0e1014', 'rx=".4"') + R(0.6, -1.2, 3.8, 1.4, '#0e1014', 'rx=".4"') + R(-3.4, -7, 2.4, 1.6, '#2a2e36') + R(1, -7, 2.4, 1.6, '#2a2e36')
    + P('M-6.4 -21 C-6 -24 6 -24 6.4 -21 L5 -10 L-5 -10Z', '#1a1d23') + P('M-4 -20 L4 -20 L3.2 -13 L-3.2 -13Z', '#262a32') + L(-3, -16.6, 3, -16.6, '#3a3f4a', 0.4) + L(-2.6, -14.8, 2.6, -14.8, '#3a3f4a', 0.4)
    + E(-7.4, -21, 2.6, 2, '#1e2128') + E(7.4, -21, 2.6, 2, '#1e2128') + P('M-9 -20 L-8.4 -11 L-6.4 -11 L-6.6 -20Z M9 -20 L8.4 -11 L6.4 -11 L6.6 -20Z', '#15171c') + C(-7.4, -10.6, 1.1, '#2a2e36') + C(7.4, -10.6, 1.1, '#2a2e36')
    + P('M-2.6 -29.6 C-2.6 -32 2.6 -32 2.6 -29.6 L2.4 -25 C1.4 -24 -1.4 -24 -2.4 -25Z', '#1e2128') + P('M-2 -28.4 L-0.4 -27.6 L-0.6 -27 L-2 -27.6Z M2 -28.4 L0.4 -27.6 L0.6 -27 L2 -27.6Z', '#ff2a2a', glow('#ff2a2a', 1.2)) + L(-1, -25.4, 1, -25.4, '#3a3f4a', 0.3)
    + R(-1.4, -24.4, 2.8, 1.4, '#15171c') + '</g>');
  S.gideon_g = () => bg([[0, '#1c1f26'], [1, '#0b0c10']], 160, 90)
    // the hangar mouth, its shield shimmering, Tython beyond
    + R(32, 8, 96, 40, '#03050b') + T(32, 8, 1, starsIn(5, 50, 96, 40, 0.9)) + `<g clip-path="none">${world(112, 60, 34, TYTHON)}</g>` + R(32, 8, 96, 40, '#5aa8ff', 'opacity=".06"')
    + ilc3(66, 26, 0.32) + gameShip('tie', 48, 20, 0.07) + gameShip('tie', 56, 16, 0.05)
    + R(32, 8, 96, 2, '#8a1a1a') + R(30, 6, 100, 2.4, '#2e313a') + R(30, 46, 100, 3, '#2e313a') + [44, 60, 76, 92, 108, 124].map((x) => R(x - 0.8, 8, 1.6, 40, '#2a2d35')).join('')
    // side walls: ribbed panels, red strip lights, a blast door each side
    + P('M0 0 H32 V50 L0 62Z', '#2a2d35') + P('M160 0 H128 V50 L160 62Z', '#25282f')
    + [4, 10, 16, 22, 28].map((x) => L(x, 0, x, 50 + (x / 32) * 12, '#363a44', 0.8)).join('') + [132, 138, 144, 150, 156].map((x) => L(x, 0, x, 50 + ((160 - x) / 32) * 12, '#32363f', 0.8)).join('')
    + [12, 26, 40].map((y) => R(2, y, 26, 1, '#c81e1e', 'opacity=".75"') + R(132, y, 26, 1, '#c81e1e', 'opacity=".75"')).join('')
    + P('M6 54 L24 50 L24 34 L6 36Z', '#3a3d46') + L(15, 35, 15, 52, '#1e2026', 0.8) + R(8, 38, 4, 2, '#ffd27a', 'opacity=".6"') + P('M154 54 L136 50 L136 34 L154 36Z', '#363942') + L(145, 35, 145, 52, '#1e2026', 0.8)
    + imperialCrest(16, 20, 4.5, '#c81e1e') + imperialCrest(144, 20, 4.5, '#c81e1e')
    // ceiling with light bars
    + R(0, 0, 160, 6, '#17191f') + [16, 40, 64, 96, 120, 144].map((x) => R(x - 8, 1.6, 16, 2, '#3a3d46') + R(x - 7, 2.6, 14, 0.8, '#f4f0e0', `opacity=".9" ${glow('#fff4d0', 2)}`)).join('')
    // the deck: plates, grates, hazard lines, light pools
    + R(0, 48, 160, 42, '#30333c') + Array.from({ length: 13 }, (_, i) => L(80 + (i - 6) * 9, 48, 80 + (i - 6) * 34, 90, '#252830', 0.5)).join('') + [52, 57, 64, 74, 88].map((y) => L(0, y, 160, y, '#252830', 0.5)).join('')
    + P('M58 48 L102 48 L118 90 L42 90Z', '#ffd23f', 'opacity=".04"') + L(50, 48, 30, 90, '#e8c43a', 0.9, 'opacity=".7"') + L(110, 48, 130, 90, '#e8c43a', 0.9, 'opacity=".7"')
    + [[40, 70], [120, 70], [80, 82]].map(([x, y]) => E(x, y, 14, 3, '#fff4d0', 'opacity=".06"')).join('')
    + [[70, 76], [90, 76]].map(([x, y]) => R(x - 4, y - 1, 8, 2, '#1e2026') + [0, 1, 2, 3].map((k) => L(x - 3 + k * 2, y - 1, x - 3 + k * 2, y + 1, '#40444e', 0.3)).join('')).join('')
    // cargo, a fuel cart, a TIE on its rack
    + T(14, 76, 1, R(-8, -10, 16, 10, '#3e424c') + R(-8, -10, 16, 1.4, '#555a66') + L(-8, -5, 8, -5, '#2a2d34', 0.4) + R(-4, -8, 8, 2, '#c81e1e', 'opacity=".5"') + R(-6, -16, 10, 6, '#454a55') + R(-6, -16, 10, 1, '#5e6370'))
    + T(146, 80, 1, R(-7, -9, 14, 8, '#3a3e48') + R(-7, -9, 14, 1.2, '#4e535e') + L(-7, -5, 7, -5, '#2a2d34', 0.4) + R(-5.6, -7.6, 3.6, 2, '#c8a020') + R(-1, -7.6, 3.6, 2, '#c8a020') + R(4, -8, 2, 6, '#555a66') + C(-4.4, -0.6, 1.4, '#1a1c22') + C(4.4, -0.6, 1.4, '#1a1c22') + C(-4.4, -0.6, 0.5, '#4e535e') + C(4.4, -0.6, 0.5, '#4e535e')) + mouseDroid(122, 84, 1.3, -1)
    // Dark Troopers, standing in formation
    + [[34, 66, 1.05], [52, 62, 0.9], [108, 62, 0.9], [126, 66, 1.05]].map(([x, y, k], i) => darkTrooper(x, y, k, i < 2 ? 1 : -1)).join('')
    + E(80, 90, 70, 6, '#000', 'opacity=".25"');

  // ---------- Thrawn, round 2 ----------
  // The Chimaera: an Imperial-class Star Destroyer, three-quarter view from above, bow to the left.
  const isd2 = (x, y, s) => {
    let g = '';
    // hull: lit top face, dark flank, the hull trench along the centreline
    g += P('M-70 14 L66 -10 L70 -6 L70 4 L-66 20Z', '#5e6876');
    g += P('M-70 14 L66 -10 L70 -6 L-60 18Z', '#3e4652');
    g += P('M-70 14 L52 -22 L66 -10Z', '#e4e8ee') + P('M-70 14 L52 -22 L40 -18 L-62 12Z', '#f2f4f7') + P('M-70 14 L66 -10 L56 -12 L-60 13Z', '#c4ccd8');
    g += L(-66, 13.6, 58, -16.6, '#aab2be', 0.35) + L(-60, 14.4, 62, -11.4, '#9aa4b2', 0.3);
    g += Array.from({ length: 12 }, (_, i) => L(-62 + i * 10, 13.6 - i * 2.9, -58 + i * 10.4, 15.4 - i * 2.2, '#c0c8d4', 0.18)).join('');
    g += greebles(-60, 12.4, 50, -19, 90, 31, '#d0d6de', '#a0a8b4') + greebles(-58, 15, 60, -9.6, 60, 37, '#b8c0cc', '#8a94a4');
    // turbolaser batteries along the edge
    g += Array.from({ length: 12 }, (_, i) => { const tx = -54 + i * 9.4; const ty = 13.4 - i * 2.06; return E(tx, ty, 1.3, 0.6, '#7a8494') + L(tx + 0.3, ty - 0.3, tx + 2.6, ty - 1, '#4a525e', 0.3); }).join('');
    // flank: rows of ports, the docking bay
    g += windows(-58, 18.4, 66, -3.6, 40, '#ffe6a8', 0.9, 0.4, 0.85) + windows(-54, 19.6, 66, -0.6, 32, '#ffd27a', 0.7, 0.3, 0.55) + P('M-12 10.4 L6 7.2 L6 8.6 L-12 11.8Z', '#1a1208') + P('M-11.4 10.8 L5.4 7.7 L5.4 8.3 L-11.4 11.4Z', '#ffcf8a', 'opacity=".55"');
    // the ziggurat superstructure
    const step = (x1, y1, w, h, k) => P(`M${x1} ${y1} L${x1 + w} ${y1 - w * 0.22} L${x1 + w} ${y1 - w * 0.22 - h} L${x1} ${y1 - h}Z`, k ? '#b8c0cc' : '#a8b0bc') + P(`M${x1} ${y1 - h} L${x1 + w} ${y1 - w * 0.22 - h} L${x1 + w + 4} ${y1 - w * 0.22 - h + 1.2} L${x1 + 4} ${y1 - h + 1.2}Z`, '#e0e4ea') + windows(x1 + 1, y1 - h * 0.5, x1 + w - 1, y1 - w * 0.22 - h * 0.5, Math.round(w / 2.4), '#ffe6a8', 0.6, 0.3, 0.7);
    g += step(18, -4, 34, 3, 0) + step(24, -7.6, 26, 3, 1) + step(30, -11, 18, 3, 0) + step(34, -14.2, 12, 3, 1);
    // the bridge tower with its two deflector globes
    g += P('M38 -17 L44 -18.4 L45 -25 L39 -23.6Z', '#a8b0bc') + P('M44 -18.4 L47 -18 L48 -24.6 L45 -25Z', '#7a8494');
    g += P('M33 -25 L52 -29 L55 -28 L36 -24Z', '#e8ecf2') + P('M33 -25 L36 -24 L36 -22 L33 -23Z', '#8a94a4') + P('M36 -24 L55 -28 L55 -26 L36 -22Z', '#a8b0bc') + windows(36.6, -23.5, 54.4, -27.2, 14, '#8fd0ff', 0.8, 0.45, 0.9);
    g += [[38, -26.1], [50, -28.6]].map(([dx, dy]) => R(dx - 0.5, dy - 2.4, 1, 2.6, '#8a94a4') + E(dx, dy - 2.3, 1.2, 0.4, '#a8b0bc') + C(dx, dy - 3.6, 1.6, '#e4e8ee') + P(`M${dx - 1.6} ${dy - 3.6} A1.6 1.6 0 0 0 ${dx + 1.6} ${dy - 3.6}Z`, '#b8c0cc') + C(dx - 0.5, dy - 4.1, 0.55, '#fff', 'opacity=".75"')).join('');
    // stern engines
    g += P('M66 -10 L72 -9 L72 4 L70 4Z', '#4a525e') + [[71, -6], [71, -1.4], [71, 2.6]].map(([ex, ey], i) => C(ex, ey, i === 1 ? 2.2 : 1.7, '#2a3038') + `<g ${glow('#8fd0ff', 3)}>${C(ex, ey, i === 1 ? 1.7 : 1.3, '#8fd0ff')}${C(ex, ey, 0.6, '#fff')}</g>`).join('');
    g += C(-69.4, 14, 0.45, '#ff3a3a') + C(52, -22, 0.4, '#ff3a3a');
    return T(x, y, s, g);
  };
  const LOTHAL = { sea1: '#5a8a6a', sea2: '#1a3428', land1: '#b8a85a', land2: '#8a9a4a', land3: '#f0e0a0', rim: '#d8e8a0', seed: 21, lands: 8, clouds: 6 };
  CARD.r27_chimaera = () => bg([[0, '#03040c'], [1, '#0a1022']]) + nebula([[70, 20, 30, 12, '#2a3a8a', 0.14]]) + starsIn(17, 70, 100, 100)
    + world(16, 90, 36, LOTHAL) + C(86, 14, 4, '#d8d0c0') + C(85, 13.4, 4, '#0a1022', 'opacity=".35"')
    + isd2(54, 52, 0.66) + gameShip('tiedefender', 18, 24, 0.12) + gameShip('tiedefender', 28, 16, 0.09) + gameShip('tie', 84, 74, 0.1);
  if (root.Art && root.Art.addArt) root.Art.addArt('char', 'r27_chimaera', CARD.r27_chimaera);
  S.thrawn_f = () => bg([[0, '#02030a'], [1, '#060a18']], 160, 90) + nebula([[110, 18, 54, 18, '#2a3a8a', 0.12], [30, 14, 30, 10, '#3a2a6a', 0.08]]) + starsIn(13, 140, 160, 90)
    + world(24, 84, 46, LOTHAL) + C(148, 10, 5, '#d8d0c0') + C(146.6, 9.4, 5, '#060a18', 'opacity=".4"') + C(136, 18, 2.4, '#c8c0b0')
    + farShip(140, 70, 0.9, '#2a3242') + farShip(64, 10, 0.6, '#2a3242')
    + isd2(96, 40, 0.9)
    + [[46, 20, 0.12], [56, 14, 0.1], [140, 54, 0.12], [128, 64, 0.1], [150, 46, 0.09]].map(([x, y, k]) => gameShip('tiedefender', x, y, k)).join('') + gameShip('tie', 70, 70, 0.1) + gameShip('tiebomber', 82, 76, 0.1)
    + bolt(48, 24, 30, 36, '#4aff7a', 0.5) + bolt(126, 62, 108, 52, '#4aff7a', 0.5) + bolt(62, 30, 76, 34, '#ff3a3a', 0.5) + bolt(20, 50, 34, 44, '#ff3a3a', 0.5);
  // Thrawn's bridge: the long viewport, the crew pits, consoles thick with lights and levers, his art on holo plinths.
  const consoleBank = (x, y, w, seed) => { const r2 = rnd(seed); let o = P(`M${x} ${y} H${x + w} L${x + w - 2} ${y + 10} H${x + 2}Z`, '#0e1526') + R(x + 1, y + 0.6, w - 2, 3.4, '#16213a');
    for (let i = 0; i < Math.floor(w / 1.8); i++) o += R((x + 1.4 + i * 1.8).toFixed(1), (y + 1.1 + (i % 2) * 1.4).toFixed(1), 1, 0.8, ['#4a8aff', '#ffd23f', '#4aff9a', '#ff4a4a', '#8fd0ff'][Math.floor(r2() * 5)], `opacity="${(0.6 + r2() * 0.4).toFixed(2)}"`);
    o += R(x + 2, y + 4.6, w * 0.38, 2.4, '#0a2a4a') + P(`M${x + 2.4} ${y + 6.4} L${x + 4} ${y + 5.2} L${x + 5.6} ${y + 6} L${x + 7} ${y + 5}`, 'none', 'stroke="#4aff9a" stroke-width=".3"') + C(x + w * 0.62, y + 5.8, 1.1, '#0a2a4a') + C(x + w * 0.62, y + 5.8, 0.7, 'none', 'stroke="#4a8aff" stroke-width=".25"');
    for (let k = 0; k < 4; k++) { const lx = x + w * 0.74 + k * 1.3; o += L(lx, y + 7.4, lx + (k % 2 ? 0.5 : -0.5), y + 5, '#8a94a4', 0.35) + C(lx + (k % 2 ? 0.5 : -0.5), y + 4.8, 0.4, k === 1 ? '#ff4a4a' : '#c8d0dc'); }
    return o; };
  const officer = (x, y, s, f = 1) => T(x, y, s, `<g transform="scale(${f} 1)">` + R(-2.4, -9, 4.8, 9, '#4a5a6a') + R(-2.6, -9, 5.2, 1.2, '#3a4a5a') + C(0, -11, 1.8, '#d8b090') + P('M-2 -12 C-2 -14.6 2 -14.6 2 -12Z', '#3a4a5a') + R(-1.4, -7.6, 1.2, 0.6, '#ff4a4a') + R(0.2, -7.6, 1.2, 0.6, '#4a8aff') + '</g>');
  S.thrawn_g = () => bg([[0, '#0a1228'], [1, '#050812']], 160, 90)
    // viewport: space, the planet, another Destroyer in formation, TIEs on patrol
    + P('M14 4 L146 4 L154 44 L6 44Z', '#02040a') + T(6, 4, 1, starsIn(9, 70, 148, 40, 0.9)) + world(124, 46, 28, LOTHAL) + nebula([[50, 16, 30, 8, '#2a3a8a', 0.12]])
    + T(66, 24, 0.42, isd2(0, 0, 1).replace(/^<g[^>]*>/, '<g>')) + gameShip('tie', 34, 30, 0.06) + gameShip('tie', 40, 26, 0.05) + gameShip('tiedefender', 96, 16, 0.06)
    // window frame struts
    + [30, 50, 70, 90, 110, 130].map((x) => P(`M${x - 1} 4 L${x + 1} 4 L${x + 1 + (x - 80) * 0.11} 44 L${x - 1 + (x - 80) * 0.11} 44Z`, '#1a2640')).join('') + R(10, 3, 140, 2, '#1a2640') + R(4, 43, 152, 3, '#26344e')
    // side bulkheads with lit panels and Thrawn's art on plinths
    + P('M0 0 H14 L6 44 L0 50Z', '#1a2236') + P('M160 0 H146 L154 44 L160 50Z', '#161e30')
    + [[4, 14], [4, 26]].map(([x, y]) => R(x - 2, y, 6, 8, '#0e1526') + R(x - 1, y + 1, 4, 1, '#4a8aff', 'opacity=".7"') + R(x - 1, y + 3, 3, 0.6, '#ffd23f', 'opacity=".6"')).join('')
    + [[22, 52, '#4ad8ff'], [138, 52, '#ff8a4a']].map(([x, y, c]) => R(x - 3, y - 2, 6, 10, '#1a2236') + R(x - 3.6, y - 2.6, 7.2, 1, '#2a3a5a') + `<g opacity=".75">${P(`M${x - 3} ${y - 3} L${x - 4} ${y - 14} L${x + 4} ${y - 14} L${x + 3} ${y - 3}Z`, c, 'opacity=".12"')}${x < 80 ? P(`M${x} ${y - 13} L${x + 2.4} ${y - 8} L${x} ${y - 4} L${x - 2.4} ${y - 8}Z`, c, 'opacity=".7"') : C(x, y - 9, 2.6, c, 'opacity=".6"') + C(x, y - 9, 1.2, '#fff', 'opacity=".5"')}</g>`).join('')
    // command walkway and the crew pits either side
    + R(0, 46, 160, 44, '#121a2c') + P('M56 46 L104 46 L118 90 L42 90Z', '#1a2438') + L(56, 46, 42, 90, '#2a3a5a', 0.6) + L(104, 46, 118, 90, '#2a3a5a', 0.6)
    + Array.from({ length: 8 }, (_, i) => L(58 - i * 2, 50 + i * 5, 102 + i * 2, 50 + i * 5, '#22304a', 0.4)).join('')
    + P('M0 52 L52 52 L40 90 L0 90Z', '#0a0f1c') + P('M160 52 L108 52 L120 90 L160 90Z', '#0a0f1c')
    + consoleBank(2, 58, 22, 3) + consoleBank(26, 58, 18, 4) + consoleBank(116, 58, 18, 5) + consoleBank(136, 58, 22, 6)
    + consoleBank(4, 74, 26, 7) + consoleBank(130, 74, 26, 8)
    + [[12, 66], [34, 66], [124, 66], [146, 66], [18, 82], [142, 82]].map(([x, y], i) => officer(x, y, 0.9, i % 2 ? -1 : 1)).join('')
    // the holotable at the end of the walkway
    + T(80, 62, 1, E(0, 2, 10, 2.4, '#0e1526') + E(0, 1.4, 9, 1.8, '#1a2a4a') + P('M-8 1 L-6 -10 L6 -10 L8 1Z', '#4a8aff', 'opacity=".12"') + E(0, -6, 4, 4, 'none', 'stroke="#8fd0ff" stroke-width=".35" opacity=".8"') + E(0, -6, 4, 1.4, 'none', 'stroke="#8fd0ff" stroke-width=".3" opacity=".7"') + L(0, -10, 0, -2, '#8fd0ff', 0.2, 'opacity=".6"'))
    + E(80, 90, 60, 4, '#000', 'opacity=".3"');

  // ---------- Malevolence, round 2 ----------
  // Subjugator-class heavy cruiser, side profile, bow to the right: a long armoured hull, the hooked beak,
  // the huge ion pulse cannon emitters set into the flank, a bridge spine and the engine block at the stern.
  const malev2 = (x, y, s) => {
    let g = '';
    const hullTop = 'M-72 -6 C-40 -12 10 -14 46 -11 C58 -10 66 -6 70 -1';
    // main hull
    g += P(`${hullTop} C72 3 70 8 64 12 C60 14 56 15 50 14 L-72 10Z`, '#565266');
    g += P(`${hullTop} C66 -4 60 -6 50 -7 C10 -9 -40 -8 -72 -3Z`, '#8a86a0');
    g += P('M-72 4 L50 8 C56 8.6 60 10 64 12 C60 14 56 15 50 14 L-72 10Z', '#3a3648');
    // the hooked bow beak
    g += P('M50 14 C60 15 68 12 72 6 C76 10 76 16 70 20 C64 22 58 20 52 17Z', '#4a4658') + P('M70 20 C66 21 62 21 58 19 L60 17 C64 18 67 18 70 17Z', '#2e2a3a');
    // panel lines and dull red / navy markings
    g += Array.from({ length: 16 }, (_, i) => L(-66 + i * 8, -9 + Math.sin(i / 3) * 0.6, -66 + i * 8, 9.6, '#46425a', 0.25)).join('') + L(-72, 1, 60, 3, '#46425a', 0.3) + L(-72, -3.6, 56, -6, '#a8a4bc', 0.25);
    g += [[-50, -8], [-22, -10], [26, -10]].map(([mx, my]) => R(mx, my, 10, 1.4, '#6a2a34', 'opacity=".9"')).join('') + R(-60, 5, 24, 2, '#2a3a5a') + R(4, 6.4, 30, 2, '#2a3a5a');
    g += greebles(-68, -6, 56, -9.4, 60, 43, '#9a96b0', '#6a667e');
    // rows of ports, kept inside the hull
    g += windows(-66, -1.4, 58, 0.6, 46, '#ffd27a', 0.8, 0.4, 0.85) + windows(-64, 2.6, 52, 5.2, 36, '#ff9ac8', 0.7, 0.35, 0.6) + windows(-62, 7, 46, 9.6, 26, '#ffd27a', 0.6, 0.3, 0.5);
    // the ion pulse cannon: a great ringed emitter in the flank, charging
    g += E(4, 3, 16, 8.6, '#2a2636') + E(4, 3, 14, 7.4, '#3a3448') + E(4, 3, 11.4, 6, 'none', 'stroke="#6a647e" stroke-width=".8"') + E(4, 3, 8.6, 4.6, 'none', 'stroke="#6a647e" stroke-width=".6"')
      + Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return L(4 + Math.cos(a) * 9, 3 + Math.sin(a) * 4.8, 4 + Math.cos(a) * 13.6, 3 + Math.sin(a) * 7.2, '#5a546e', 0.4); }).join('')
      + `<g ${glow('#7affe0', 4)}>${E(4, 3, 6.4, 3.4, '#7affe0', 'opacity=".9"')}${E(4, 3, 3.4, 1.8, '#e8fff8')}</g>` + E(4, 3, 18, 10, '#7affe0', 'opacity=".08"');
    // the far-side emitter peeking over the spine
    g += E(-6, -11, 9, 2.6, '#2a2636') + `<g ${glow('#7affe0', 3)}>${E(-6, -11, 4, 1.2, '#7affe0', 'opacity=".8"')}</g>`;
    // bridge spine and tower
    g += P('M30 -11 L34 -20 L44 -20 L46 -11Z', '#6a667e') + P('M33 -20 L45 -20 L44 -23 L34 -23Z', '#9a96b0') + windows(34.6, -21.6, 43.4, -21.6, 7, '#ffb86a', 0.8, 0.5, 0.9) + L(40, -23, 40, -28, '#8a86a0', 0.35) + C(40, -28.4, 0.6, '#ff4a6a');
    g += P('M-30 -11 L-26 -15 L10 -15 L14 -11Z', '#6a667e') + windows(-24, -13.4, 8, -13.4, 16, '#ffd27a', 0.7, 0.35, 0.7);
    // engine block, built into the stern
    g += P('M-72 -6 L-78 -5 L-78 9 L-72 10Z', '#3a3648') + [[-78, -2.6], [-78, 2], [-78, 6.6]].map(([ex, ey]) => E(ex, ey, 1.4, 2.1, '#1e1a28') + `<g ${glow('#c86aff', 3)}>${E(ex - 0.4, ey, 1, 1.6, '#d89aff')}${E(ex - 0.6, ey, 0.4, 0.8, '#fff')}</g>`).join('')
      + P('M-79 -4 L-98 -6 L-98 11 L-79 9Z', '#c86aff', 'opacity=".1"');
    return T(x, y, s, g);
  };
  CARD.r27_malevolence = () => rbg([[0, '#6a2aa8'], [0.45, '#2a0a4a'], [1, '#080214']], 100, 100, 0.75, 0.25, 0.9) + nebula([[70, 20, 26, 12, '#c86aff', 0.14]]) + starsIn(23, 50, 100, 100)
    + strands([['M74 4 Q86 18 70 30 T80 52', 0.9, 0.45]], '#d08aff') + malev2(52, 56, 0.56) + gameShip('vulture', 18, 22, 0.12) + gameShip('vulture', 28, 14, 0.09) + gameShip('vulture', 84, 80, 0.1);
  if (root.Art && root.Art.addArt) root.Art.addArt('char', 'r27_malevolence', CARD.r27_malevolence);
  const venator = (x, y, s) => T(x, y, s, P('M-20 2 L18 -2 L20 0 L18 2 L-20 4Z', '#c8ccd4') + P('M-20 2 L18 -2 L-6 -3Z', '#e8ecf2') + R(-20, 2, 30, 0.8, '#b8202e') + P('M4 -2.6 L8 -6 L12 -6 L12 -3Z', '#d8dce4') + P('M4 -2.6 L8 -6 L8 -5 L5 -2.4Z', '#b8bcc6') + engines([[20.4, 0]], '#8fd0ff', 0.6));
  S.malev_f = () => rbg([[0, '#5a1a8a'], [0.5, '#1e0838'], [1, '#05020c']], 160, 90, 0.72, 0.3, 0.85) + nebula([[120, 22, 44, 18, '#c86aff', 0.14], [30, 72, 44, 14, '#6a2aa8', 0.16]]) + starsIn(19, 90, 160, 90)
    + strands([['M122 0 Q134 18 114 34 T122 58', 1.3, 0.35], ['M30 62 Q46 72 40 90', 1, 0.3], ['M148 40 Q138 50 152 66', 0.8, 0.35]], '#d08aff')
    + [[118, 4, 112, 20], [126, 30, 132, 46]].map(([a, b, c, d]) => `<g ${glow('#e8c8ff', 2)}>${P(`M${a} ${b} L${(a + c) / 2 + 3} ${(b + d) / 2} L${c} ${d}`, 'none', 'stroke="#f4e8ff" stroke-width=".5"')}</g>`).join('')
    + venator(142, 12, 0.7) + venator(150, 22, 0.45)
    + malev2(76, 48, 0.92)
    + [[18, 18, 0.12], [30, 26, 0.1], [12, 32, 0.08], [138, 64, 0.11], [126, 74, 0.09], [112, 18, 0.08]].map(([x, y, k]) => gameShip('vulture', x, y, k)).join('')
    + bolt(140, 16, 120, 30, '#4a8aff', 0.5) + bolt(28, 28, 44, 38, '#ff5a3a', 0.5);
  // Grievous's bridge: amber droid consoles, hex panels, a tactical holomap, and the storm and a Venator outside.
  const droidOp = (x, y, s, f = 1) => T(x, y, s, `<g transform="scale(${f} 1)">` + R(-2, -8, 4, 8, '#6a6658') + R(-1.4, -8, 2.8, 1, '#4a4638') + E(0, -10.4, 1.6, 2.2, '#8a8270') + E(0.6, -10.6, 0.6, 0.5, '#ffb43a') + L(-2, -6, -3.4, -2.6, '#6a6658', 0.6) + L(2, -6, 3.4, -2.8, '#6a6658', 0.6) + C(-3.4, -2.5, 0.45, '#4a4638') + C(3.4, -2.7, 0.45, '#4a4638') + '</g>');
  S.malev_g = () => bg([[0, '#1a1024'], [1, '#08060e']], 160, 90)
    + P('M24 4 H136 L144 42 H16Z', '#0e0420') + T(16, 4, 1, rbg([[0, '#6a2aa8'], [1, '#0e0420']], 128, 38, 0.6, 0.4, 0.8)) + T(16, 4, 1, starsIn(17, 40, 128, 38, 0.7))
    + strands([['M96 6 q12 14 -4 30', 0.9, 0.6], ['M40 10 q-6 12 6 24', 0.7, 0.45]], '#d08aff') + venator(110, 18, 0.9) + venator(58, 28, 0.5) + gameShip('vulture', 80, 14, 0.06) + gameShip('vulture', 88, 20, 0.05)
    + [36, 56, 76, 96, 116].map((x) => P(`M${x - 1.2} 4 L${x + 1.2} 4 L${x + 1.2 + (x - 80) * 0.08} 42 L${x - 1.2 + (x - 80) * 0.08} 42Z`, '#2a2236')).join('') + R(20, 3, 120, 2, '#3a2e48') + R(14, 41, 132, 3, '#3a2e48')
    + P('M0 0 H24 L16 42 L0 48Z', '#2a2236') + P('M160 0 H136 L144 42 L160 48Z', '#241e30')
    + [[6, 10], [6, 22], [154, 10], [154, 22]].map(([x, y]) => T(x, y, 1, Array.from({ length: 6 }, (_, k) => P(`M${(k % 3) * 3 - 3} ${Math.floor(k / 3) * 2.6} l1.4 -0.8 l1.4 0.8 v1.6 l-1.4 0.8 l-1.4 -0.8z`, k % 2 ? '#3a2e48' : '#ffb43a', k % 2 ? '' : 'opacity=".55"')).join(''))).join('')
    + R(0, 44, 160, 46, '#1e1a26') + P('M54 44 L106 44 L120 90 L40 90Z', '#26202e') + Array.from({ length: 7 }, (_, i) => L(56 - i * 2, 48 + i * 6, 104 + i * 2, 48 + i * 6, '#342a40', 0.4)).join('')
    + [[4, 56, 24], [30, 56, 20], [110, 56, 20], [132, 56, 24], [8, 72, 28], [124, 72, 28]].map(([cx, cy, w], i) => P(`M${cx} ${cy} H${cx + w} L${cx + w - 2} ${cy + 10} H${cx + 2}Z`, '#120e18') + R(cx + 1, cy + 0.6, w - 2, 3, '#2a1e1a')
      + Array.from({ length: Math.floor(w / 2) }, (_, k) => R(cx + 1.4 + k * 2, cy + 1.2 + (k % 2) * 1.2, 1.1, 0.7, ['#ffb43a', '#ff6a3a', '#ffd27a', '#ff4a6a'][(k + i) % 4], 'opacity=".8"')).join('') + R(cx + 2, cy + 4.6, w * 0.45, 3, '#2a1a0a') + P(`M${cx + 2.6} ${cy + 6.6} l2 -1.2 l2 0.8 l2 -1.4 l2 1`, 'none', 'stroke="#ffb43a" stroke-width=".3"') + C(cx + w * 0.72, cy + 6, 1.2, '#2a1a0a') + C(cx + w * 0.72, cy + 6, 0.6, '#ff6a3a')).join('')
    + [[16, 66], [40, 66], [120, 66], [144, 66], [20, 82], [140, 82]].map(([x, y], i) => droidOp(x, y, 0.95, i % 2 ? -1 : 1)).join('')
    + T(80, 60, 1, E(0, 2, 11, 2.6, '#120e18') + E(0, 1.4, 10, 2, '#2a1a10') + P('M-9 1 L-7 -11 L7 -11 L9 1Z', '#ffb43a', 'opacity=".1"') + C(0, -6, 3.4, 'none', 'stroke="#ffb43a" stroke-width=".35"') + E(10, -6, 0, 0, '#000') + P('M-6 -4 L-2 -8 L3 -5 L6 -9', 'none', 'stroke="#ff6a3a" stroke-width=".35"') + [[-5, -8], [4, -3], [-2, -2]].map(([a, b]) => C(a, b, 0.5, '#ff4a6a')).join(''))
    + E(80, 90, 60, 4, '#000', 'opacity=".3"');

  // ---------- Jabba's Palace, round 2 ----------
  // A Gamorrean guard, full body: hide armour with straps and rivets, horned helmet, tusks, vibro-axe.
  const gamorrean = (x, y, s, f = 1) => T(x, y, s, `<g transform="scale(${f} 1)">`
    + E(0, 0.6, 8, 1.6, '#000', 'opacity=".4"')
    + R(-4.6, -9, 3.6, 9, '#4a6a32', 'rx="1"') + R(1, -9, 3.6, 9, '#4a6a32', 'rx="1"') + R(-5, -1.4, 4.4, 1.6, '#3a2614', 'rx=".5"') + R(0.6, -1.4, 4.4, 1.6, '#3a2614', 'rx=".5"') + R(-4.6, -6, 3.6, 1.4, '#5a3a20') + R(1, -6, 3.6, 1.4, '#5a3a20')
    + E(0, -14, 8.6, 7.4, '#5a7a3a') + P('M-7.4 -18 C-6 -21 6 -21 7.4 -18 L7 -9 C4 -7.4 -4 -7.4 -7 -9Z', '#6a4a2a') + P('M-7.4 -18 L7.4 -10 L6.8 -8.6 L-7.6 -16.6Z', '#4a3018') + [-5, -2, 1, 4].map((k) => C(k, -16.4 + (k + 5) * 0.5, 0.45, '#b8a070')).join('')
    + L(-6.6, -13, 6.6, -13, '#3a2614', 0.7) + R(-1.6, -14.4, 3.2, 2.6, '#8a6a3a', 'rx=".4"')
    + E(-9, -15, 2.4, 4.6, '#5a7a3a') + E(9, -15, 2.4, 4.6, '#5a7a3a') + E(-9.6, -10.4, 2, 1.6, '#6a8a4a') + E(9.6, -10.4, 2, 1.6, '#6a8a4a')
    + E(0, -24.6, 5.6, 5, '#6a8a4a') + E(0, -22, 3.6, 2.6, '#7a9a5a') + E(-1, -22, 0.6, 0.9, '#2a3a1a') + E(1, -22, 0.6, 0.9, '#2a3a1a') + P('M-2.4 -20.6 L-3 -23 L-1.6 -21Z M2.4 -20.6 L3 -23 L1.6 -21Z', '#f4ead0')
    + E(-2, -26, 0.7, 0.5, '#ffe0a0') + E(2, -26, 0.7, 0.5, '#ffe0a0') + C(-2, -26, 0.3, '#1a0a00') + C(2, -26, 0.3, '#1a0a00')
    + P('M-5.6 -27 C-5 -31.6 5 -31.6 5.6 -27 C2 -28.4 -2 -28.4 -5.6 -27Z', '#4a3420') + P('M-4.6 -29.4 C-7 -33 -7.6 -35.6 -6.4 -37 C-5.6 -34.6 -4.2 -32.4 -3 -30.6Z M4.6 -29.4 C7 -33 7.6 -35.6 6.4 -37 C5.6 -34.6 4.2 -32.4 3 -30.6Z', '#e0d0a8') + R(-1, -31.4, 2, 1.6, '#8a8e94')
    + L(9.6, -10, 12, -36, '#5a3a1e', 1.1) + P('M11.4 -38 C17 -40 19 -33 16.4 -29.6 L12 -32Z', '#9aa0a8') + P('M12 -32 L16.4 -29.6 C17.4 -31 17.6 -33.6 17 -35.6Z', '#6a7078') + '</g>');
  // Salacious B. Crumb: Kowakian monkey-lizard, long beaky snout, huge floppy ears, a tuft of hair, cackling.
  const crumb = (x, y, s) => T(x, y, s, E(0, 0.4, 3.6, 0.8, '#000', 'opacity=".35"')
    + P('M-1.4 0 L-1 -3 L1 -3 L1.4 0Z', '#c89870') + E(0, -4.6, 2.4, 2.8, '#d8a880') + L(-2, -4, -3.6, -6.4, '#c89870', 0.6) + L(2, -4, 3.4, -2, '#c89870', 0.6)
    + E(0, -9, 2.6, 2.4, '#d8a880') + P('M1.6 -9.6 L6.6 -8.4 L1.8 -7.6Z', '#e0b088') + P('M2 -8.2 L5.6 -8 L2 -7.6Z', '#7a3a2a')
    + P('M-2 -10 C-6 -13 -8 -10 -5.6 -8.2 C-4.4 -7.6 -3 -8.4 -2.2 -9Z', '#e8b890') + P('M-1 -10.6 C-1.4 -15 2 -15 1.6 -11Z', '#e8b890') + P('M-0.6 -11.4 L-1.6 -13.4 L0 -12 L0.6 -14 L1 -11.6Z', '#f4e8d0')
    + C(0.6, -9.8, 0.55, '#fff') + C(0.7, -9.8, 0.3, '#1a0a00'));
  // Jabba, sprawled on his dais: a huge slug body, proper tapering tail curling forward, little arms, the hookah.
  const jabba = (x, y, s) => T(x, y, s, E(4, 1, 30, 3, '#000', 'opacity=".35"')
    + P('M-18 0 C-22 -10 -16 -22 -2 -24 C14 -26 24 -16 22 -6 C30 -4 40 -2 46 2 C40 3 30 3 20 2 L-14 2Z', '#7a8a4a')
    + P('M22 -6 C30 -4 40 -2 46 2 C40 2.6 34 2.2 28 1.6 C30 0 28 -2 22 -3Z', '#6a7a3a') + [26, 31, 36, 41].map((k) => P(`M${k} ${-3.8 + (k - 26) * 0.24} q-1 2 0 4`, 'none', 'stroke="#4a5a2a" stroke-width=".35"')).join('')
    + P('M-14 -6 C-4 -2 10 -2 18 -6', 'none', 'stroke="#5a6a32" stroke-width=".5"') + P('M-12 -12 C-4 -8 8 -8 16 -12', 'none', 'stroke="#5a6a32" stroke-width=".4"') + E(2, -10, 10, 6, '#c8b878', 'opacity=".25"')
    + [[-8, -16], [4, -18], [12, -12], [-4, -6], [14, -4]].map(([a, b]) => E(a, b, 1.6, 1, '#5a6a32', 'opacity=".7"')).join('')
    + E(0, -30, 11, 8.6, '#8a9a5a') + P('M-10 -26 C-4 -22 4 -22 10 -26 C6 -24 -6 -24 -10 -26Z', '#4a2a1a') + E(-5, -33, 2.8, 2, '#ffb43a') + E(5, -33, 2.8, 2, '#ffb43a') + R(-6.6, -33.4, 3.2, 0.7, '#1a0a00') + R(3.4, -33.4, 3.2, 0.7, '#1a0a00')
    + P('M-8 -36 C-6 -37.6 -3 -37.6 -2 -36 M8 -36 C6 -37.6 3 -37.6 2 -36', 'none', 'stroke="#5a6a32" stroke-width=".6"') + E(0, -29, 1.4, 0.8, '#5a6a32')
    + P('M-12 -20 C-16 -18 -16 -14 -12 -14', 'none', 'stroke="#7a8a4a" stroke-width="2.4" stroke-linecap="round"') + P('M12 -20 C16 -18 18 -15 16 -13', 'none', 'stroke="#7a8a4a" stroke-width="2.4" stroke-linecap="round"')
    + P('M16 -13 C22 -18 26 -24 30 -22', 'none', 'stroke="#c8a060" stroke-width=".7"') + R(28, -24, 3, 3, '#c8a060', 'rx=".6"') + E(36, -4, 3, 5, '#b8904a') + P('M34 -9 L35 -14 L37 -14 L38 -9Z', '#a8803a') + E(36, -15, 2, 1, '#c8a060'));
  CARD.r27_gamorrean = () => bg([[0, '#3a2414'], [1, '#140a04']]) + R(0, 0, 100, 100, '#5a3a1e', 'opacity=".3"')
    + P('M0 0 H18 V100 H0Z M82 0 H100 V100 H82Z', '#4a3018') + [20, 50, 80].map((y) => R(2, y, 14, 3, '#3a2410') + R(84, y, 14, 3, '#3a2410')).join('')
    + `<g ${glow('#ffb43a', 3)}>${C(10, 14, 2.6, '#ffb43a')}${C(90, 14, 2.6, '#ffb43a')}</g>` + C(10, 14, 8, '#ffb43a', 'opacity=".12"') + C(90, 14, 8, '#ffb43a', 'opacity=".12"')
    + gamorrean(46, 104, 2.55);
  if (root.Art && root.Art.addArt) root.Art.addArt('char', 'r27_gamorrean', CARD.r27_gamorrean);
  S.jabba_g = () => bg([[0, '#2e1c0e'], [1, '#160c04']], 160, 90)
    // back wall: carved sandstone, alcoves with lamps, hanging banners, the skylight's dusty shaft
    + R(0, 0, 160, 56, '#4a321c') + Array.from({ length: 9 }, (_, i) => L(0, 6 + i * 6, 160, 6 + i * 6, '#3e2814', 0.35)).join('') + Array.from({ length: 30 }, (_, i) => L((i * 37) % 160, 6 + (i % 9) * 6, (i * 37) % 160, 12 + (i % 9) * 6, '#3e2814', 0.3)).join('')
    + [14, 46, 114, 146].map((ax) => P(`M${ax - 9} 50 V20 Q${ax} 8 ${ax + 9} 20 V50Z`, '#2a1a0c') + P(`M${ax - 6} 50 V22 Q${ax} 13 ${ax + 6} 22 V50Z`, '#120a04') + P(`M${ax - 9} 20 Q${ax} 8 ${ax + 9} 20`, 'none', 'stroke="#6a4a2a" stroke-width="1"')
      + `<g ${glow('#ffb43a', 3)}>${C(ax, 30, 1.6, '#ffcf7a')}</g>` + C(ax, 30, 7, '#ffb43a', 'opacity=".14"') + R(ax - 1, 31.4, 2, 3, '#5a3a1e')).join('')
    + [[30, '#7a2a1e'], [130, '#6a2a3a']].map(([bx, c]) => P(`M${bx - 5} 4 H${bx + 5} V30 L${bx} 34 L${bx - 5} 30Z`, c) + P(`M${bx - 5} 4 H${bx + 5} V6 H${bx - 5}Z`, '#c8a060') + C(bx, 16, 2.6, 'none', 'stroke="#c8a060" stroke-width=".6"')).join('')
    + R(66, 0, 28, 5, '#2a1a0c') + [70, 75, 80, 85, 90].map((x) => L(x, 0, x, 5, '#5a3a1e', 0.8)).join('') + P('M66 5 L94 5 L104 70 L56 70Z', '#ffd8a0', 'opacity=".09"') + Array.from({ length: 14 }, (_, i) => C(66 + (i * 13) % 32, 10 + (i * 7) % 50, 0.25, '#ffe8c0', 'opacity=".5"')).join('')
    // the floor: worn tiles, sand drifts, rugs, and the Rancor pit grate
    + R(0, 56, 160, 34, '#5a3e24') + Array.from({ length: 12 }, (_, i) => L(80 + (i - 6) * 10, 56, 80 + (i - 6) * 30, 90, '#4a321c', 0.45)).join('') + [60, 65, 72, 81].map((y) => L(0, y, 160, y, '#4a321c', 0.45)).join('')
    + P('M0 82 Q20 78 40 84 L40 90 H0Z M160 80 Q140 76 124 84 L124 90 H160Z', '#a8804a', 'opacity=".35"')
    + Array.from({ length: 22 }, (_, i) => { const fx = (i * 47) % 160; const fy = 68 + (i * 17) % 20; return P(`M${fx} ${fy} l2 0.6 l1.4 -0.4`, 'none', 'stroke="#3e2814" stroke-width=".35"'); }).join('')
    + Array.from({ length: 16 }, (_, i) => R((i * 31) % 150 + 2, 68 + (i * 11) % 18, 4, 0.6, '#6a4a2c', 'opacity=".6"')).join('')
    + [[50, 84], [112, 86], [44, 72]].map(([bx, by]) => L(bx - 2, by, bx + 2, by - 0.6, '#e8dcc0', 0.5) + C(bx - 2.2, by, 0.5, '#e8dcc0') + C(bx + 2.2, by - 0.6, 0.5, '#e8dcc0')).join('')
    + E(80, 69, 60, 1.6, '#000', 'opacity=".25"')
    + P('M8 74 H36 L38 86 H6Z', '#6a2a1e') + P('M10 76 H34 L35.4 84 H8.6Z', 'none', 'stroke="#c8a060" stroke-width=".5"') + P('M124 74 H152 L154 86 H122Z', '#3a2a5a') + P('M126 76 H150 L151.4 84 H124.6Z', 'none', 'stroke="#c8a060" stroke-width=".5"')
    + E(80, 78, 17, 5.4, '#2a1a0c') + E(80, 78, 15, 4.6, '#120804') + E(80, 79, 10, 3, '#ff6a2a', 'opacity=".1"') + `<g ${glow('#ffb43a', 1.5)}>${C(76, 79, 0.5, '#ffcf3a')}${C(84, 79, 0.5, '#ffcf3a')}</g>`
    + Array.from({ length: 9 }, (_, i) => { const k = (i - 4) / 4.4; return L(80 + k * 15, 78 - Math.sqrt(1 - k * k) * 4.6, 80 + k * 15, 78 + Math.sqrt(1 - k * k) * 4.6, '#6a4a2a', 0.8); }).join('') + E(80, 78, 15, 4.6, 'none', 'stroke="#8a6a3a" stroke-width="1.2"') + E(80, 78, 8, 2.4, 'none', 'stroke="#6a4a2a" stroke-width=".6"')
    // the raised dais: three steps, carved rail, cushions; Jabba, Bib Fortuna at his shoulder, Salacious Crumb at his tail
    + P('M42 46 H118 L121 54 H39Z', '#5a3a20') + P('M42 46 H118 L118.6 47.6 H41.4Z', '#7a5a34') + Array.from({ length: 12 }, (_, i) => L(44 + i * 6.4, 47.6, 42.6 + i * 6.6, 54, '#4a2e18', 0.25)).join('')
    + [48, 60, 72, 84, 96, 108].map((x) => C(x + 2, 51, 1.3, 'none', 'stroke="#8a6a3a" stroke-width=".45"') + C(x + 2, 51, 0.5, '#8a6a3a')).join('')
    + P('M38 54 H122 L125 59 H35Z', '#4a2e18') + L(38, 54, 122, 54, '#6a4a2a', 0.5) + P('M35 59 H125 L128 64 H32Z', '#3e2614') + L(35, 59, 125, 59, '#5a3a20', 0.5) + P('M32 64 H128 L130 67 H30Z', '#33200f') + L(32, 64, 128, 64, '#4a2e18', 0.5)
    + E(68, 45.4, 8, 2.4, '#7a2a3a') + E(96, 45.4, 9, 2.6, '#6a3a7a')
    + jabba(72, 46, 0.62) + crumb2(108, 45.6, 1.15) + bib2(34, 59.4, 1.1)
    // Gamorrean guards along the sides, and a band on the left
    + gamorrean(22, 74, 0.62) + gamorrean(140, 74, 0.62, -1) + gamorrean(32, 64, 0.48) + gamorrean(130, 64, 0.48, -1)
    + T(10, 60, 0.8, R(-6, -6, 12, 6, '#2a4a8a') + R(-6, -6, 12, 1, '#4a6aaa') + [-4, -2, 0, 2, 4].map((k) => R(k - 0.4, -5, 0.8, 3, '#f4f0e0')).join('') + E(0, -9, 4, 3, '#4a7ad0') + C(-1.4, -10, 0.5, '#fff') + C(1.4, -10, 0.5, '#fff'))
    + E(80, 90, 70, 5, '#000', 'opacity=".3"');
  // Desert skiff: detailed open repulsor deck, railings on posts, the plank, steering post, guards aboard.
  const skiff2 = (x, y, s, f = 1, plank = false) => T(x, y, s, `<g transform="scale(${f} 1)">`
    + E(0, 9, 18, 1.8, '#000', 'opacity=".22"')
    + P('M-18 0 L16 0 L20 -2 L18 3 L-16 4Z', '#8a6a44') + P('M-18 0 L16 0 L20 -2 L-16 -1.4Z', '#c8a070') + L(-17, 2, 18, 1.4, '#5a3a1a', 0.4) + [-12, -6, 0, 6, 12].map((k) => R(k, 0.8, 1.6, 1.2, '#4a2a10')).join('')
    + P('M-18 0 L-21 2 L-20 4 L-16 4Z', '#7a5a34') + engines([[-19.6, 2.4]], '#ffcf7a', 0.7)
    + [-15, -10, -5, 0, 5, 10, 15].map((k) => L(k, -1.2, k, -5.4, '#4a3018', 0.4)).join('') + L(-15, -5.4, 15, -5.4, '#5a3a1a', 0.5) + L(-15, -3.6, 15, -3.6, '#5a3a1a', 0.3)
    + R(12, -6.6, 1.4, 5.4, '#4a3a2a') + R(11.4, -7.6, 2.6, 1.4, '#6a5a3a') + C(12.7, -6.9, 0.35, '#ff5a3a')
    + (plank ? P('M18 -1 L30 -0.4 L30 0.6 L18 0.4Z', '#a8885a') : '')
    + [[-10, 1], [-3, -1], [5, 1]].map(([k, c]) => T(k, -1.4, 0.55, c ? R(-1.4, -7, 2.8, 7, '#5a4a3a') + C(0, -8.6, 1.6, '#d8c0a0') + L(1.4, -6, 4, -9, '#2a2a2e', 0.6) : R(-1.8, -7, 3.6, 7, '#4a6a32') + E(0, -8.4, 2.2, 1.8, '#6a8a4a') + L(1.8, -6, 2.4, -12, '#5a3a1e', 0.6))).join('') + '</g>');
  CARD.r27_skiff = () => bg([[0, '#ffa050'], [0.6, '#ffd8a0'], [1, '#f0c080']]) + C(24, 20, 6, '#fff4d0') + C(32, 24, 3.6, '#ffe0a0') + E(24, 20, 12, 12, '#fff4d0', 'opacity=".25"')
    + P('M0 66 Q40 58 100 66 V100 H0Z', '#d89a54') + P('M0 80 Q50 74 100 80 V100 H0Z', '#c0803e') + P('M0 92 Q50 88 100 92 V100 H0Z', '#a86a2e')
    + T(70, 44, 0.42, `<g opacity=".7">${P('M-30 6 L30 2 L34 4 L28 10 L-26 12Z', '#a07848')}${L(-10, 4, -10, -22, '#5a3a1a', 0.8)}${P('M-10 -20 C-2 -18 -2 -6 -10 3Z', '#efe4cc')}</g>`)
    + skiff2(50, 64, 2.1, 1, true);
  if (root.Art && root.Art.addArt) root.Art.addArt('char', 'r27_skiff', CARD.r27_skiff);
  // The Khetanna, a bit more detail: hull plating, stacked decks, port rows, sails with rigging, the deck gun.
  const barge2 = (x, y, s) => T(x, y, s, E(0, 22, 40, 3, '#000', 'opacity=".2"')
    + P('M-34 6 L30 2 L36 5 L30 12 L-28 14Z', '#9a7244') + P('M-34 6 L30 2 L36 5 L-32 9Z', '#c8986a') + L(-30, 11, 30, 8.6, '#6a4a28', 0.4) + Array.from({ length: 12 }, (_, i) => R(-26 + i * 4.6, 9.4 - i * 0.2, 2, 1.6, '#2a1a08')).join('') + Array.from({ length: 8 }, (_, i) => L(-24 + i * 7, 7.4 - i * 0.3, -24 + i * 7, 12.6 - i * 0.3, '#7a5430', 0.3)).join('')
    + P('M-20 4 L24 1 L24 -3 L-18 0Z', '#b08858') + windows(-17, 2.4, 22, -0.4, 14, '#3a2410', 1.4, 0.9, 1) + P('M-10 -3 L16 -5 L16 -8 L-8 -6Z', '#a07848') + windows(-8, -4.4, 14, -6.2, 8, '#3a2410', 1.2, 0.8, 1)
    + [-20, -12, -4, 4, 12, 20].map((k) => L(k, 0.4 - k * 0.06, k, -2.2 - k * 0.06, '#4a2e14', 0.35)).join('') + L(-20, -2, 24, -4.6, '#4a2e14', 0.4)
    + L(-6, -6, -6, -34, '#5a3a1a', 0.9) + L(12, -7, 12, -38, '#5a3a1a', 0.9) + P('M-6 -32 C4 -30 4 -14 -6 -7Z', '#efe4cc') + P('M12 -36 C24 -34 24 -16 12 -8Z', '#efe4cc') + shade('M-6 -32 C-1 -26 -1 -12 -6 -7Z', 0.12) + shade('M12 -36 C17 -30 17 -14 12 -8Z', 0.12)
    + L(-6, -34, -30, 4, '#5a3a1a', 0.2) + L(12, -38, 34, 4, '#5a3a1a', 0.2) + L(-6, -34, 12, -38, '#5a3a1a', 0.2) + P('M-6 -34 L-1 -33 L-6 -31.6Z M12 -38 L17 -37 L12 -35.6Z', '#c81e1e')
    + R(28, 0, 4, 3, '#6a5034') + L(31, 1, 40, -2, '#3a2a1a', 1) + C(30, 0.6, 1.4, '#5a4028'));
  S.jabba_f = () => bg([[0, '#ff9040'], [0.55, '#ffd0a0'], [1, '#f0b878']], 160, 90)
    + C(124, 18, 8, '#fff4d0') + C(136, 24, 5, '#ffe0a0') + E(124, 18, 16, 16, '#fff4d0', 'opacity=".22"')
    + P('M0 52 Q30 46 60 50 T120 46 T160 50 V60 H0Z', '#e0a868', 'opacity=".6"') + P('M0 58 Q40 50 80 56 T160 52 V90 H0Z', '#d89a54') + P('M0 70 Q50 62 100 68 T160 66 V90 H0Z', '#c8883e') + P('M0 82 Q60 76 160 82 V90 H0Z', '#b8783a')
    + Array.from({ length: 12 }, (_, i) => P(`M${(i * 29) % 160} ${62 + (i % 5) * 5} q6 -1 12 0 t12 0`, 'none', 'stroke="#a86a30" stroke-width=".4" opacity=".5"')).join('')
    // the Great Pit of Carkoon and the Sarlacc
    + E(58, 74, 20, 5.4, '#8a5a2a') + E(58, 74, 15, 4, '#5a3410') + E(58, 74.4, 10, 2.8, '#3a1a08') + E(58, 74.6, 5, 1.4, '#1a0804')
    + Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return P(`M${58 + Math.cos(a) * 4.4} ${74.6 + Math.sin(a) * 1.2} L${58 + Math.cos(a) * 6} ${74.6 + Math.sin(a) * 1.7} L${58 + Math.cos(a + 0.15) * 4.4} ${74.6 + Math.sin(a + 0.15) * 1.2}Z`, '#f4ead0'); }).join('')
    + E(58, 74.4, 1.8, 0.8, '#ff8a5a') + [[52, 72, 46, 66], [64, 72, 70, 65], [60, 72, 62, 64]].map(([a, b, c, d]) => P(`M${a} ${b} Q${(a + c) / 2 - 2} ${(b + d) / 2} ${c} ${d}`, 'none', 'stroke="#7a3a2a" stroke-width="1.2" stroke-linecap="round"')).join('')
    + barge2(108, 44, 1.15)
    + skiff2(40, 64, 0.9, 1, true) + skiff2(76, 70, 0.75, -1) + skiff2(140, 70, 0.7, -1)
    + Array.from({ length: 6 }, (_, i) => E(20 + i * 24, 60 + (i % 2) * 3, 10, 1, '#ffe0b0', 'opacity=".25"')).join('');

  // ---------- Inquisitorius, round 2 ----------
  // The Fortress Inquisitorius: a black tiered tower, landing pads and red-lit slits, rising out of Nur's sea.
  const fortress = (x, y, s) => T(x, y, s, P('M-9 0 L-6 -52 L-3 -60 L3 -60 L6 -52 L9 0Z', '#15151d') + P('M-6 -52 L-3 -60 L0 -60 L0 0 L-9 0Z', '#1e1e28')
    + [-48, -40, -32, -24, -16, -8].map((ty, i) => R(-7 + i * 0.5, ty, 14 - i, 0.9, '#ff2a3a', `opacity=".85" ${glow('#ff2a3a', 1.2)}`)).join('')
    + [-44, -28, -12].map((ty) => P(`M-6 ${ty} L-18 ${ty + 1.4} L-18 ${ty + 2.6} L-6 ${ty + 2}Z M6 ${ty} L18 ${ty + 1.4} L18 ${ty + 2.6} L6 ${ty + 2}Z`, '#1a1a24') + C(-17.6, ty + 1.8, 0.5, '#ff4a4a') + C(17.6, ty + 1.8, 0.5, '#ff4a4a')).join('')
    + L(0, -60, 0, -68, '#2a2a34', 0.6) + C(0, -68.4, 0.7, '#ff2a3a', glow('#ff2a3a', 2)) + P('M-14 0 L14 0 L18 4 L-18 4Z', '#0e0e14'));
  S.inq_f = () => bg([[0, '#04060c'], [0.5, '#0c1020'], [1, '#02040a']], 160, 90)
    + nebula([[40, 12, 60, 14, '#1a2236', 0.6], [120, 18, 50, 12, '#1e2840', 0.5]]) + P('M0 26 Q30 18 60 24 T120 20 T160 26 V0 H0Z', '#141a2a', 'opacity=".8"')
    + [[50, 0, 44, 18, 52, 30], [130, 0, 136, 14, 128, 26]].map(([a, b, c, d, e, f]) => `<g ${glow('#c8d8ff', 2)}>${P(`M${a} ${b} L${c} ${d} L${e} ${f}`, 'none', 'stroke="#e8f0ff" stroke-width=".5"')}</g>`).join('')
    + Array.from({ length: 50 }, (_, i) => L((i * 37) % 160, (i * 13) % 60, (i * 37) % 160 - 1.4, (i * 13) % 60 + 4, '#8a9ab8', 0.2, 'opacity=".4"')).join('')
    + fortress(80, 62, 0.9) + fortress(30, 64, 0.32) + fortress(136, 63, 0.4)
    + R(0, 60, 160, 30, '#03050a') + Array.from({ length: 10 }, (_, i) => P(`M0 ${62 + i * 2.8} Q20 ${61 + i * 2.8} 40 ${62 + i * 2.8} T80 ${62 + i * 2.8} T120 ${62 + i * 2.8} T160 ${62 + i * 2.8}`, 'none', `stroke="#2a3a5a" stroke-width=".45" opacity="${(0.75 - i * 0.06).toFixed(2)}"`)).join('')
    + Array.from({ length: 16 }, (_, i) => P(`M${(i * 23) % 160} ${64 + (i % 7) * 3.4} q2 -1 4 0`, 'none', 'stroke="#c8d8ff" stroke-width=".4" opacity=".45"')).join('')
    + P('M71 62 L77 90 H83 L89 62Z', '#ff2a3a', 'opacity=".07"') + E(80, 62, 14, 1.4, '#ff2a3a', 'opacity=".12"')
    + gameShip('tieadv', 40, 28, 0.12) + gameShip('tieadv', 52, 22, 0.09) + gameShip('tieadv', 116, 30, 0.1) + gameShip('tieadv', 128, 22, 0.08)
    + T(100, 40, 1.4, P('M0 -6 L2 0 L10 3 L2 2.4 L0 6 L-2 2.4 L-10 3 L-2 0Z', '#26282e') + P('M0 -6 L2 0 L0 1 L-2 0Z', '#3a3c46') + engines([[0, 6]], '#ff3a4a', 0.8));
  // Inside the Fortress: a ribbed corridor of red light strips and pipes, a viewport into the dark sea,
  // and the interrogation holotable throwing up a Jedi target.
  S.inq_g = () => bg([[0, '#0a0a10'], [1, '#040406']], 160, 90)
    + P('M0 0 L44 14 L44 58 L0 76Z', '#14141c') + P('M160 0 L116 14 L116 58 L160 76Z', '#101018')
    + [4, 12, 20, 28, 36].map((x, i) => P(`M${x} ${x * 0.32} L${x + 3} ${(x + 3) * 0.32} L${x + 3} ${76 - (x + 3) * 0.41} L${x} ${76 - x * 0.41}Z`, '#1c1c26') + L(x + 3.6, (x + 3.6) * 0.32, x + 3.6, 76 - (x + 3.6) * 0.41, '#ff2a3a', 0.7, `opacity="${0.9 - i * 0.12}"`)).join('')
    + [124, 132, 140, 148, 156].map((x, i) => P(`M${x} ${(160 - x) * 0.32} L${x - 3} ${(163 - x) * 0.32} L${x - 3} ${76 - (163 - x) * 0.41} L${x} ${76 - (160 - x) * 0.41}Z`, '#191922') + L(x - 3.6, (163.6 - x) * 0.32, x - 3.6, 76 - (163.6 - x) * 0.41, '#ff2a3a', 0.7, `opacity="${0.42 + i * 0.12}"`)).join('')
    + L(0, 20, 44, 22, '#2a2a36', 1.4) + L(0, 24, 44, 25, '#22222c', 0.9) + L(160, 20, 116, 22, '#2a2a36', 1.4) + L(160, 24, 116, 25, '#22222c', 0.9)
    + R(0, 0, 160, 14, '#0a0a10') + [30, 60, 100, 130].map((x) => R(x - 6, 4, 12, 2, '#1e1e28') + R(x - 5, 5, 10, 0.6, '#ff2a3a', 'opacity=".7"')).join('')
    // the viewport: the deep sea of Nur, shafts of grey light, another tower in the murk
    + R(46, 14, 68, 40, '#02060c') + T(46, 14, 1, bg([[0, '#0e1a2a'], [1, '#02060c']], 68, 40)) + [56, 70, 88, 100].map((x) => P(`M${x} 14 L${x + 4} 14 L${x + 10} 54 L${x + 2} 54Z`, '#8ab0d8', 'opacity=".06"')).join('')
    + T(96, 52, 0.45, P('M-9 0 L-6 -52 L-3 -60 L3 -60 L6 -52 L9 0Z', '#0a0e16') + [-40, -24, -8].map((ty) => R(-5, ty, 10, 0.8, '#ff2a3a', 'opacity=".6"')).join(''))
    + Array.from({ length: 14 }, (_, i) => C(50 + (i * 11) % 60, 18 + (i * 7) % 34, 0.4 + (i % 3) * 0.2, 'none', 'stroke="#8ab0d8" stroke-width=".2" opacity=".6"')).join('')
    + R(46, 14, 68, 40, 'none', 'stroke="#2a2a36" stroke-width="2"') + L(80, 14, 80, 54, '#2a2a36', 1.4) + L(46, 34, 114, 34, '#2a2a36', 1)
    + T(80, 9, 1, C(0, 0, 3.6, '#120a0c') + C(0, 0, 3, 'none', 'stroke="#ff2a3a" stroke-width=".6"') + Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2; return L(0, 0, Math.cos(a) * 3, Math.sin(a) * 3, '#ff2a3a', 0.4); }).join(''))
    // floor, grates and the holotable with a detailed Jedi target
    + R(0, 56, 160, 34, '#0c0c12') + P('M44 58 L116 58 L160 90 L0 90Z', '#101018') + Array.from({ length: 10 }, (_, i) => L(80 + (i - 5) * 8, 58, 80 + (i - 5) * 30, 90, '#1c1c26', 0.4)).join('') + [62, 67, 74, 83].map((y) => L(0, y, 160, y, '#1c1c26', 0.4)).join('')
    + P('M70 58 L90 58 L118 90 L42 90Z', '#ff2a3a', 'opacity=".05"')
    + T(80, 72, 1, E(0, 3, 13, 3.4, '#0a0a0e') + E(0, 2, 12, 2.8, '#16161e') + E(0, 1.4, 9, 2, '#1a2a4a') + Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return C(Math.cos(a) * 10.4, 2 + Math.sin(a) * 2.6, 0.4, '#4a8aff'); }).join('')
      + P('M-8 1 L-6 -22 L6 -22 L8 1Z', '#4a8aff', 'opacity=".1"')
      + `<g opacity=".85">${E(0, -19.6, 1.6, 1.8, '#8fd0ff')}${P('M-2.4 -17.4 L2.4 -17.4 L3 -8 L-3 -8Z', '#8fd0ff', 'opacity=".75"')}${P('M-2.6 -8 L-3.4 0 L-1.4 0 L-0.6 -8Z M2.6 -8 L3.4 0 L1.4 0 L0.6 -8Z', '#8fd0ff', 'opacity=".6"')}${L(2.6, -14, 7, -22, '#4aff7a', 0.8)}${L(-2.4, -14, -4.6, -10, '#8fd0ff', 0.7)}</g>`
      + Array.from({ length: 9 }, (_, i) => L(-6, -21 + i * 2.4, 6, -21 + i * 2.4, '#8fd0ff', 0.12, 'opacity=".6"')).join('')
      + R(-20, -20, 8, 6, '#4a8aff', 'opacity=".12"') + R(-19, -19, 6, 0.4, '#8fd0ff') + R(-19, -17.6, 4, 0.4, '#8fd0ff', 'opacity=".7"') + R(-19, -16.2, 5, 0.4, '#8fd0ff', 'opacity=".5"')
      + R(12, -20, 8, 6, '#ff2a3a', 'opacity=".1"') + P('M13 -15 L15 -18 L17 -16 L19 -19', 'none', 'stroke="#ff6a6a" stroke-width=".35"'))
    + E(80, 90, 70, 5, '#000', 'opacity=".35"');

  // ---------- Death Watch, round 2 ----------
  const rot = (a, x, y, inner) => `<g transform="rotate(${a} ${x} ${y})">${inner}</g>`;
  // The Gauntlet / Kom'rk-class fighter, from above: a long armoured spine, the big framed cockpit at the bow,
  // two huge rotating wings at the stern swept forward like a trident, wing-tip cannons, three engines, Death Watch blue.
  const gauntlet = (x, y, s, o = {}) => { const id = nid('g'); const [hg, hgd] = LG([[0, '#6e7884'], [0.5, '#525a66'], [1, '#353b45']], 0, 0, 1, 0); const blue = o.blue || '#2f63c4';
    const wing = (sx) => { const k = (px) => sx * px; const top = sx < 0 ? '#4a525e' : '#68717e'; const under = sx < 0 ? '#2c323b' : '#3e4550';
      return P(`M${k(6)} 2 L${k(27)} -21 L${k(33)} -17 L${k(30)} 8 L${k(23)} 27 L${k(6)} 29Z`, under)
        + P(`M${k(6)} 2 L${k(27)} -21 L${k(31)} -18.4 L${k(26)} 6 L${k(20)} 24 L${k(6)} 25Z`, top)
        + Array.from({ length: 6 }, (_, i) => L(k(8 + i * 3.2), 4 - i * 3.6, k(8 + i * 2.4), 24.6 - i * 0.6, '#3a414b', 0.25)).join('')
        + L(k(9), 9, k(27), -14, '#808a96', 0.3) + L(k(8), 16, k(24), 2, '#353b45', 0.3)
        + P(`M${k(10)} -1 L${k(25)} -17 L${k(27)} -15.6 L${k(12)} 1.6Z`, blue) + P(`M${k(11)} 20 L${k(21)} 20.6 L${k(20.4)} 22.4 L${k(11)} 22Z`, blue, 'opacity=".9"')
        + greebles(k(9), 12, k(22), 4, 14, sx < 0 ? 71 : 73, '#7a8490', '#2e343c')
        + R(sx > 0 ? 26.2 : -28.6, -27, 2.4, 7, '#22262c', 'rx=".5"') + L(k(27.4), -27, k(27.4), -31, '#1a1d22', 0.8) + C(k(27.4), -31.4, 0.5, '#ff5a4a')
        + R(sx > 0 ? 30.6 : -32.8, -12, 2.2, 5, '#22262c', 'rx=".5"') + L(k(31.7), -12, k(31.7), -15.6, '#1a1d22', 0.6)
        + R(sx > 0 ? 18 : -22, 24.2, 4, 5, '#2a2e35', 'rx="1"') + R(sx > 0 ? 18.6 : -21.4, 27.6, 2.8, 1.4, '#14171b'); };
    return hgd + T(x, y, s, (o.shadow ? E(3, 6, 36, 28, '#000', 'opacity=".25"') : '')
      + wing(-1) + wing(1)
      + P('M0 -38 C7 -38 10 -32 10 -24 L9 -10 L7 22 L5 31 L-5 31 L-7 22 L-9 -10 L-10 -24 C-10 -32 -7 -38 0 -38Z', hg)
      + P('M0 -38 C-7 -38 -10 -32 -10 -24 L-9 -10 L-7 22 L-5 31 L0 31Z', '#000', 'opacity=".18"')
      + Array.from({ length: 10 }, (_, i) => L(-8.4 + i * 0.12, -12 + i * 4.2, 8.4 - i * 0.12, -12 + i * 4.2, '#2e343c', 0.25)).join('') + L(0, -16, 0, 30, '#7a8490', 0.3) + L(-4, -14, -3, 29, '#3a414b', 0.2) + L(4, -14, 3, 29, '#3a414b', 0.2)
      + P('M-2.6 -14 L2.6 -14 L2.2 6 L-2.2 6Z', '#3e4550') + greebles(-6, 26, 6, 8, 18, 61, '#7a8490', '#2a2f36') + R(-5.4, -6, 3, 6, '#2a2f36') + R(2.4, 2, 3, 5, '#2a2f36')
      + P('M-3.4 -10 L3.4 -10 L2.4 -4 L-2.4 -4Z', blue) + P('M-1.4 10 L1.4 10 L1 18 L-1 18Z', blue)
      // the big cockpit: a domed bow with a ring of framed viewports
      + E(0, -27, 8.4, 9.6, '#2a3038') + E(0, -27.6, 7.4, 8.6, '#14202e') + `<defs><clipPath id="${id}"><ellipse cx="0" cy="-27.6" rx="7.4" ry="8.6"/></clipPath></defs>`
      + `<g clip-path="url(#${id})">${E(-2.4, -31, 5, 4, '#4a7aa8', 'opacity=".55"')}${E(-3.4, -32.4, 2, 1.2, '#cfe6ff', 'opacity=".7"')}${[-4.4, -1.5, 1.5, 4.4].map((vx) => L(vx, -36, vx * 1.1, -18, '#2a3038', 0.7)).join('')}${E(0, -27.6, 4.4, 5, 'none', 'stroke="#2a3038" stroke-width=".8"')}${C(0, -27.6, 1.6, '#2a3038')}</g>`
      + E(0, -27.6, 7.4, 8.6, 'none', 'stroke="#808a96" stroke-width=".5"') + R(-1, -17.6, 2, 3, '#22262c') + L(-6, -18, 6, -18, '#808a96', 0.35)
      + (o.noEngines ? '' : engines([[-3.2, 31.6], [0, 32.4], [3.2, 31.6]], '#7ad0ff', 1.5) + (o.trail ? P('M-4 32 L0 60 L4 32Z', '#7ad0ff', 'opacity=".12"') : ''))); };
  CARD.r27_gauntlet = () => bg([[0, '#04101a'], [1, '#0c1e2e']]) + starsIn(63, 60, 100, 100) + nebula([[30, 30, 30, 12, '#2a4a6a', 0.16], [80, 80, 26, 10, '#3a2a5a', 0.12]])
    + C(88, 88, 26, '#c8b8a0', 'opacity=".25"') + C(88, 88, 26, '#000', 'opacity=".2"')
    + rot(-8, 50, 50, gauntlet(50, 52, 1.12, { trail: true, shadow: true })) + bolt(14, 10, 26, 30, '#ff5a4a', 0.6) + bolt(86, 8, 76, 28, '#ff5a4a', 0.6)
    + rot(14, 16, 74, gauntlet(16, 74, 0.22)) + rot(-20, 86, 20, gauntlet(86, 20, 0.18));
  if (root.Art && root.Art.addArt) root.Art.addArt('char', 'r27_gauntlet', CARD.r27_gauntlet);
  // A Death Watch warrior: helmet with ear caps and rangefinder, the blue Death Watch marks, a real neck seal and collar,
  // pauldrons with blue trim, chest plates, gauntlets, jetpack, and a blaster pistol.
  CARD.r27_deathwatch = () => { const [hg, hgd] = LG([[0, '#c4d6e6'], [0.45, '#7e9ab6'], [1, '#3e5876']], 0, 0, 1, 0.6); const [pg, pgd] = LG([[0, '#a4bcd2'], [1, '#3e5670']], 0, 0, 1, 1); const [sg, sgd] = LG([[0, '#0c1824'], [0.6, '#1e3a4c'], [1, '#2a4a5a']]);
    const blue = '#2a5ab8';
    return hgd + pgd + sgd + R(0, 0, 100, 100, sg) + starsIn(52, 26, 100, 50, 0.6) + C(84, 14, 7, '#c8b8a0', 'opacity=".8"') + C(86, 15, 7, '#0c1824', 'opacity=".35"') + E(84, 14, 12, 2, 'none', 'stroke="#8a8078" stroke-width=".6" opacity=".6" transform="rotate(-10 84 14)"')
      + P('M0 70 L14 54 L26 62 L40 46 L56 60 L72 44 L86 56 L100 48 V100 H0Z', '#d8e8f0') + P('M40 46 L46 52 L36 58Z M72 44 L78 50 L68 56Z M14 54 L18 58 L10 60Z', '#a8c0d0')
      + [6, 16, 84, 94].map((px, i) => P(`M${px} ${62 + (i % 2) * 3} l4 10 h-8z`, '#14302a') + P(`M${px} ${62 + (i % 2) * 3} l1.6 4 h-3.2z`, '#e8f4f8')).join('')
      // jetpack behind the shoulders
      + P('M15 100 L15 64 L21 58 L27 64 L27 100Z M73 100 L73 64 L79 58 L85 64 L85 100Z', '#33404e') + R(17, 66, 8, 2, blue) + R(75, 66, 8, 2, blue) + C(21, 60, 1.2, '#ff5a4a')
      // body suit and torso
      + P('M0 100 C2 82 14 70 32 66 L68 66 C86 70 98 82 100 100Z', '#1e2a36') + Array.from({ length: 6 }, (_, i) => L(8 + i * 4, 100, 14 + i * 4, 76, '#16202a', 0.4)).join('')
      + P('M35 68 L65 68 L63 98 L37 98Z', '#16202a')
      + P('M37 71 L49 71 L48.5 85 L38 87Z', pg) + P('M63 71 L51 71 L51.5 85 L62 87Z', pg) + P('M38.4 72 L48 72 L47.6 74 L38.6 74.4Z', '#d4e2ee', 'opacity=".55"') + P('M61.6 72 L52 72 L52.4 74 L61.4 74.4Z', '#d4e2ee', 'opacity=".4"')
      + P('M42 76 L45 76 L45 82 L42 82Z', blue, 'opacity=".85"') + P('M55 76 L58 76 L58 82 L55 82Z', blue, 'opacity=".85"')
      + P('M39 88 L61 88 L60.4 94 L39.6 94Z', pg) + R(38, 94.6, 24, 3, '#2a2420') + R(47.6, 94.4, 4.8, 3.4, '#8a8f96')
      // pauldrons with blue trim
      + P('M38 66 C24 65 10 72 5 86 L24 90 C28 80 32 74 40 71Z', pg) + P('M62 66 C76 65 90 72 95 86 L76 90 C72 80 68 74 60 71Z', pg)
      + P('M5 86 L24 90 L23.4 92 L4.6 88Z', blue) + P('M95 86 L76 90 L76.6 92 L95.4 88Z', blue) + P('M12 76 C18 71 26 68 34 68', 'none', 'stroke="#d4e2ee" stroke-width=".8" opacity=".5"')
      // gloved arm and blaster
      + P('M78 90 L90 82 L96 86 L84 96Z', '#1e2a36') + R(84, 82, 8, 4, pg, 'transform="rotate(-30 84 82)"') + R(84, 78, 15, 3.4, '#1a1e24', 'rx="1" transform="rotate(-18 84 78)"') + R(86, 80, 3, 5, '#1a1e24', 'transform="rotate(-18 84 78)"') + bolt(98, 72, 100, 71.4, '#ff5a4a')
      // neck: the dark seal between helmet and collar, then the collar ring
      + P('M42 58 L58 58 L59 68 L41 68Z', '#141c26') + Array.from({ length: 4 }, (_, i) => L(42.4, 60 + i * 2, 57.6, 60 + i * 2, '#26323e', 0.5)).join('')
      + P('M38 65 Q50 70 62 65 L63.6 70 Q50 75.6 36.4 70Z', '#2b3c4e') + P('M38 65 Q50 70 62 65', 'none', 'stroke="#5a7088" stroke-width=".6"')
      // helmet
      + P('M33.5 42 C33.5 24 41 16.5 50 16.5 C59 16.5 66.5 24 66.5 42 L66.5 54 C66.5 57 64.6 59 61.4 59.6 L56 60.4 L50 61 L44 60.4 L38.6 59.6 C35.4 59 33.5 57 33.5 54Z', hg)
      + P('M37 22 C42 18 48 17.4 52 18', 'none', 'stroke="#eef4fa" stroke-width="1.4" opacity=".6" stroke-linecap="round"')
      + P('M33.5 46 L36 46 L36 56 C34.6 55 33.5 54 33.5 52Z', '#3e5876', 'opacity=".7"')
      + E(33.6, 46, 2.2, 5, '#5a7896') + E(66.4, 46, 2.2, 5, '#5a7896') + C(33.6, 46, 1, '#3e5876') + C(66.4, 46, 1, '#3e5876')
      + P('M37.2 36 L62.8 36 L62.8 41 L53.4 41 L53.4 57 L46.6 57 L46.6 41 L37.2 41Z', '#0b0c0e') + P('M38 36.6 L49 36.6 L49 37.6 L38 37.6Z', '#3a5a7a', 'opacity=".5"')
      // Death Watch marks: the blue jaig-eye sweep over the visor, down beside it
      + P('M35 35 C39 27 45 25.6 50 30.6 C55 25.6 61 27 65 35 L62.8 36 C58.6 31 54 31.4 50 34.8 C46 31.4 41.4 31 37.2 36Z', blue) + P('M45 48 L37 46.4 L43 53Z M55 48 L63 46.4 L57 53Z', blue)
      + P('M49 18 L51 18 L51 30 L50 31 L49 30Z', blue, 'opacity=".8"')
      + P('M44 57.4 L56 57.4 L55 60 L45 60Z', '#5a7896') + Array.from({ length: 5 }, (_, i) => L(46 + i * 2, 57.8, 46 + i * 2, 59.6, '#2e4258', 0.4)).join('')
      // rangefinder stalk
      + L(66, 40, 70, 18, '#3a3d42', 1.3) + R(68, 14.4, 4.4, 5.6, '#3a3d42', 'rx=".6"') + R(68.6, 15.4, 3.2, 1.4, '#1a1d22') + C(70.2, 16.1, 0.6, '#ff5a4a'); };
  if (root.Art && root.Art.addArt) root.Art.addArt('char', 'r27_deathwatch', CARD.r27_deathwatch);
  // War-torn Mandalore: a glassed, cratered world with burning cities and smoke, and the wreck of its orbital ring:
  // broken arc segments with exposed girders, ragged ends and a trail of debris, in front of and behind the planet.
  const mandalore = (x, y, r, o = {}) => { const rr = rnd(77); const id = nid('m'); const tilt = -11; const RX = r * 1.75; const RY = r * 0.36; const W = r * 0.1;
    const pt = (a, k) => [x + Math.cos(a) * RX * k, y + Math.sin(a) * RY * k];
    const gaps = [[0.5, 0.82], [1.9, 2.05], [2.9, 3.4], [4.3, 4.5], [5.4, 5.9]];
    const inGap = (a) => gaps.some(([g0, g1]) => a > g0 && a < g1);
    const ring = (back) => { let s = ''; const n = 120; for (let i = 0; i < n; i++) { const a0 = (i / n) * Math.PI * 2; const a1 = ((i + 1) / n) * Math.PI * 2; const am = (a0 + a1) / 2; if (inGap(am)) continue; if ((Math.sin(am) < 0) !== back) continue;
      const kin = 1 - W / RX; const [ox0, oy0] = pt(a0, 1); const [ox1, oy1] = pt(a1, 1); const [ix1, iy1] = pt(a1, kin); const [ix0, iy0] = pt(a0, kin);
      const f = (v) => v.toFixed(2); const lit = back ? '#4a4440' : (Math.cos(am) > 0 ? '#a49a8c' : '#8a8276');
      s += P(`M${f(ox0)} ${f(oy0)} L${f(ox1)} ${f(oy1)} L${f(ix1)} ${f(iy1 - W * 0.5)} L${f(ix0)} ${f(iy0 - W * 0.5)}Z`, lit) + P(`M${f(ox0)} ${f(oy0)} L${f(ox1)} ${f(oy1)} L${f(ox1)} ${f(oy1 + W * 0.5)} L${f(ox0)} ${f(oy0 + W * 0.5)}Z`, back ? '#2e2a28' : '#5a544c');
      if (i % 3 === 0) s += L(ox0, oy0, ix0, iy0 - W * 0.5, back ? '#2e2a28' : '#5a544c', r * 0.008);
      if (!back && i % 5 === 0) s += C(f((ox0 + ix0) / 2), f((oy0 + iy0) / 2 - W * 0.2), r * 0.006, '#ffd27a', 'opacity=".8"');
      if (inGap(a1 + 0.02) || inGap(a0 - 0.02)) { const [ex, ey] = inGap(a1 + 0.02) ? [ox1, oy1] : [ox0, oy0]; s += Array.from({ length: 4 }, (_, k) => L(ex, ey - k * W * 0.15, ex + (rr() - 0.5) * r * 0.12, ey - k * W * 0.2 + (rr() - 0.5) * r * 0.06, back ? '#3a3430' : '#6a6258', r * 0.008)).join('') + (back ? '' : C(ex, ey, r * 0.03, '#ff8a3a', `opacity=".5" ${glow('#ff8a3a', 1.5)}`)); } }
      s += gaps.map(([g0, g1]) => Array.from({ length: 8 }, () => { const a = g0 + rr() * (g1 - g0); if ((Math.sin(a) < 0) !== back) return ''; const [dx, dy] = pt(a, 1 + (rr() - 0.5) * 0.12); const z = r * (0.01 + rr() * 0.03); return P(`M${dx.toFixed(2)} ${dy.toFixed(2)} l${z} ${-z * 0.7} l${z * 0.9} ${z * 0.8} l${-z * 0.5} ${z * 0.6}Z`, back ? '#4a4440' : '#8a8276'); }).join('')).join('');
      return `<g transform="rotate(${tilt} ${x} ${y})">${s}</g>`; };
    const [g, gd] = RG([[0, '#e8dccb'], [0.55, '#b8a48a'], [1, '#5a4a3a']], 0.35, 0.35, 0.8);
    const [nsh, nshd] = RG([[0, '#000', 0], [0.5, '#000', 0], [1, '#000', 0.8]], 0.3, 0.28, 0.85);
    const crater = () => { const cx = x + (rr() - 0.5) * r * 1.7; const cy = y + (rr() - 0.5) * r * 1.7; const w = r * (0.04 + rr() * 0.1); return E(cx, cy, w, w * 0.8, '#7a6650', 'opacity=".55"') + E(cx - w * 0.15, cy - w * 0.15, w * 0.75, w * 0.6, '#d8c8b0', 'opacity=".35"') + E(cx + w * 0.1, cy + w * 0.12, w * 0.6, w * 0.45, '#4a3a2a', 'opacity=".5"'); };
    const dome = () => { const cx = x + (rr() - 0.6) * r * 1.2; const cy = y + (rr() - 0.6) * r * 1.2; const w = r * (0.03 + rr() * 0.03); return C(cx, cy, w, '#3a2e24', 'opacity=".6"') + C(cx, cy, w, 'none', `stroke="#efe2cc" stroke-width="${(r * 0.008).toFixed(2)}" stroke-dasharray="${(w * 0.5).toFixed(2)} ${(w * 0.3).toFixed(2)}"`) + C(cx, cy, w * 0.35, '#ff8a3a', 'opacity=".55"'); };
    const fire = () => { const cx = x + (rr() - 0.5) * r * 1.5; const cy = y + (rr() - 0.5) * r * 1.5; const w = r * (0.1 + rr() * 0.2); return P(`M${cx.toFixed(2)} ${cy.toFixed(2)} q${(w * 0.4).toFixed(2)} ${(-w * 0.2).toFixed(2)} ${w.toFixed(2)} ${(w * 0.05).toFixed(2)} t${(w * 0.7).toFixed(2)} ${(-w * 0.2).toFixed(2)}`, 'none', `stroke="#ff8a3a" stroke-width="${(r * 0.012).toFixed(2)}" opacity=".75" ${glow('#ff6a2a', 1)}`); };
    const smoke = () => { const cx = x + (rr() - 0.5) * r * 1.4; const cy = y + (rr() - 0.5) * r * 1.4; const w = r * (0.1 + rr() * 0.12); return E(cx + w * 0.6, cy - w * 0.2, w, w * 0.32, '#4a4440', 'opacity=".45"') + E(cx + w * 1.4, cy - w * 0.35, w * 0.8, w * 0.24, '#6a625a', 'opacity=".3"'); };
    return gd + nshd + ring(true) + C(x, y, r * 1.08, '#ff9a4a', 'opacity=".1"') + C(x, y, r * 1.03, '#ffb86a', 'opacity=".14"') + `<defs><clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath></defs>` + C(x, y, r, g)
      + `<g clip-path="url(#${id})">` + Array.from({ length: 10 }, () => P(`M${(x + (rr() - 0.5) * r * 2).toFixed(1)} ${(y + (rr() - 0.5) * r * 2).toFixed(1)} l${(r * 0.5).toFixed(1)} ${(r * 0.1).toFixed(1)} l${(r * 0.2).toFixed(1)} ${(r * 0.25).toFixed(1)} l${(-r * 0.55).toFixed(1)} ${(r * 0.05).toFixed(1)}Z`, '#d8c8ae', 'opacity=".4"')).join('')
      + Array.from({ length: o.small ? 10 : 30 }, crater).join('') + Array.from({ length: o.small ? 2 : 5 }, dome).join('') + Array.from({ length: o.small ? 4 : 12 }, fire).join('') + Array.from({ length: o.small ? 3 : 10 }, smoke).join('')
      + C(x, y, r, nsh) + Array.from({ length: o.small ? 4 : 14 }, () => { const a = rr() * Math.PI * 2; const d = r * (0.5 + rr() * 0.45); const px = x + Math.cos(a) * d; const py = y + Math.sin(a) * d; return (px - x) + (py - y) * 0.6 > r * 0.3 ? C(px.toFixed(1), py.toFixed(1), r * 0.012, '#ff8a3a', `opacity=".9" ${glow('#ff6a2a', 1)}`) : ''; }).join('') + '</g>'
      + C(x, y, r, 'none', `stroke="#ffd8a8" stroke-width="${(r * 0.03).toFixed(2)}" opacity=".5"`) + ring(false); };
  // Concordia: Mandalore's green moon, forests and mountain ridges, a few old strip mines.
  const concordia = (x, y, r) => { const rr = rnd(41); const id = nid('c');
    return world(x, y, r, { sea1: '#6a8478', sea2: '#1e2c28', land1: '#2a5a3a', land2: '#3e6e48', land3: '#d8e8d0', rim: '#c8e0d0', seed: 33, lands: 8, clouds: 5, ice: true })
      + `<defs><clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath></defs><g clip-path="url(#${id})">` + Array.from({ length: 9 }, () => { const cx = x + (rr() - 0.5) * r * 1.5; const cy = y + (rr() - 0.5) * r * 1.5; const w = r * (0.05 + rr() * 0.08); return E(cx, cy, w, w * 0.8, '#1a2420', 'opacity=".35"') + E(cx - w * 0.2, cy - w * 0.2, w * 0.6, w * 0.45, '#c8d8c8', 'opacity=".2"'); }).join('')
      + Array.from({ length: 5 }, () => { const cx = x + (rr() - 0.5) * r; const cy = y + (rr() - 0.5) * r; return P(`M${cx.toFixed(1)} ${cy.toFixed(1)} l${(r * 0.25).toFixed(1)} ${(-r * 0.08).toFixed(1)}`, 'none', `stroke="#8a7a5a" stroke-width="${(r * 0.04).toFixed(2)}" opacity=".5"`); }).join('') + '</g>'; };
  const mandoFig = (x, y, h, o = {}) => { const k = h / 10; return T(x, y, k, (o.jet ? `<g ${glow('#ff8a3a', 2)}>${P('M-2.4 -3 L-1.6 4 L-0.8 -3Z M0.8 -3 L1.6 4 L2.4 -3Z', '#ffb43a')}</g>` : '')
    + R(-2.6, -8, 1.6, 5, '#33404e') + R(1, -8, 1.6, 5, '#33404e') + P('M-1.8 -3 L-1.4 0 L-0.4 0 L-0.2 -3Z M0.2 -3 L0.4 0 L1.4 0 L1.8 -3Z', '#1e2a36')
    + P('M-2 -8 L2 -8 L2.2 -3 L-2.2 -3Z', '#7e9ab6') + R(-2.2, -3.6, 4.4, 0.6, '#2a2420') + E(-2.6, -7.6, 1, 0.7, '#7e9ab6') + E(2.6, -7.6, 1, 0.7, '#7e9ab6') + R(-3.2, -7.2, 0.9, 3.4, '#1e2a36') + R(2.3, -7.2, 0.9, 3.4, '#1e2a36')
    + R(-0.6, -8.8, 1.2, 0.8, '#141c26') + P('M-1.6 -9 C-1.6 -11.2 1.6 -11.2 1.6 -9 L1.6 -8.6 L-1.6 -8.6Z', '#a4bcd2') + P('M-1.2 -10 H1.2 V-9.6 H0.25 V-8.7 H-0.25 V-9.6 H-1.2Z', '#0b0c0e') + P('M-1.4 -10.3 Q0 -11 1.4 -10.3', 'none', 'stroke="#2a5ab8" stroke-width=".35"')
    + (o.gun ? R(2.6, -6, 2.6, 0.6, '#14171b') : '')); };
  S.dw_f = () => bg([[0, '#020610'], [1, '#081422']], 160, 90) + nebula([[40, 20, 50, 14, '#2a4a6a', 0.12], [120, 10, 40, 10, '#4a2a3a', 0.1]]) + starsIn(37, 140, 160, 90)
    + concordia(24, 18, 11) + mandalore(118, 74, 34)
    // a far Mandalorian cruiser burning and a few explosions near the ring
    + farShip(146, 40, 0.9, '#4a4a56') + E(150, 39.6, 2, 1, '#ff8a3a', `opacity=".7" ${glow('#ff6a2a', 2)}`) + [[78, 70, 1.6], [96, 60, 1], [152, 66, 1.2]].map(([ex, ey, er]) => `<g ${glow('#ff8a3a', 2)}>${C(ex, ey, er, '#ffb43a', 'opacity=".85"')}${C(ex, ey, er * 0.5, '#fff')}</g>`).join('')
    // the Kom'rk-class fighter (approved model), big and banking, with more Kom'rks escorting
    + komrk2(66, 44, 0.66, -28)
    + [[30, 56, 0.19, -40], [44, 68, 0.17, -34], [100, 22, 0.17, -20], [116, 30, 0.15, -24], [86, 12, 0.14, -30], [132, 18, 0.13, -18]].map(([px, py, k, a]) => komrk2(px, py, k, a)).join('')
    + bolt(40, 58, 60, 40, '#ff5a4a', 0.5) + bolt(110, 24, 92, 34, '#ff5a4a', 0.5) + bolt(46, 70, 70, 50, '#ff5a4a', 0.4);
  // The Death Watch camp on Concordia's moon, from The Clone Wars: snow peaks, pine forest, prefab shelters,
  // supply crates, flood lights, a comms mast, banners, warriors on guard and on jetpacks, speeder bikes, a fire.
  const pine = (x, y, h, c = '#14302a') => { const lay = (t, w) => P(`M${x} ${y - h * t} L${x + h * w} ${y - h * (t - 0.32)} L${x - h * w} ${y - h * (t - 0.32)}Z`, c) + P(`M${x} ${y - h * t} L${x + h * w * 0.8} ${y - h * (t - 0.22)} L${x + h * w * 0.4} ${y - h * (t - 0.18)} L${x} ${y - h * (t - 0.24)} L${x - h * w * 0.5} ${y - h * (t - 0.17)} L${x - h * w * 0.8} ${y - h * (t - 0.22)}Z`, '#e8f4f8', 'opacity=".92"');
    return R(x - h * 0.04, y - h * 0.1, h * 0.08, h * 0.14, '#2a1a10') + lay(0.42, 0.42) + lay(0.7, 0.32) + lay(1, 0.22); };
  const ridge = (pts, c) => P(`M${pts.map(([a, b]) => `${a} ${b}`).join(' L')} V90 H0Z`, c);
  const shelter = (hx, hy, w) => { const h = w * 0.55; return E(hx, hy + 0.6, w * 0.62, 1.2, '#8aa4b8', 'opacity=".5"')
    + P(`M${hx - w / 2} ${hy} V${hy - h * 0.55} Q${hx} ${hy - h * 1.15} ${hx + w / 2} ${hy - h * 0.55} V${hy}Z`, '#56677a') + P(`M${hx - w / 2} ${hy} V${hy - h * 0.55} Q${hx - w * 0.2} ${hy - h * 0.95} ${hx} ${hy - h * 0.86} V${hy}Z`, '#647689')
    + Array.from({ length: 5 }, (_, i) => L(hx - w / 2 + (i + 1) * w / 6, hy, hx - w / 2 + (i + 1) * w / 6, hy - h * (0.62 + Math.sin(((i + 1) / 6) * Math.PI) * 0.3), '#45556a', 0.25)).join('')
    + P(`M${hx - w / 2 - 0.6} ${hy - h * 0.5} Q${hx} ${hy - h * 1.22} ${hx + w / 2 + 0.6} ${hy - h * 0.5} Q${hx} ${hy - h * 1.02} ${hx - w / 2 - 0.6} ${hy - h * 0.5}Z`, '#f4fafc')
    + Array.from({ length: 6 }, (_, i) => P(`M${hx - w * 0.4 + i * w * 0.16} ${hy - h * 0.6} l0.3 1.4 l0.3 -1.4Z`, '#dceaf2')).join('')
    + R(hx - w * 0.1, hy - h * 0.6, w * 0.2, h * 0.6, '#1a2632') + R(hx - w * 0.08, hy - h * 0.56, w * 0.16, h * 0.1, '#ffb43a', 'opacity=".9"') + E(hx, hy + 1.2, w * 0.14, 1, '#ffb43a', 'opacity=".25"')
    + [-0.32, 0.32].map((d) => R(hx + d * w - w * 0.06, hy - h * 0.5, w * 0.12, h * 0.16, '#ffd27a', 'opacity=".8"') + L(hx + d * w - w * 0.06, hy - h * 0.42, hx + d * w + w * 0.06, hy - h * 0.42, '#56677a', 0.2)).join('')
    + R(hx - w * 0.06, hy - h * 0.86, w * 0.12, h * 0.1, '#2a5ab8') + L(hx + w * 0.3, hy - h * 0.72, hx + w * 0.3, hy - h * 1.3, '#2a3a4a', 0.3) + E(hx + w * 0.3, hy - h * 1.3, 1, 0.4, '#8a9aaa'); };
  const crate = (cx, cy, s) => T(cx, cy, s, R(-2, -2.6, 4, 2.6, '#4a5a68') + R(-2, -3, 4, 0.5, '#f4fafc') + L(-2, -1.3, 2, -1.3, '#33404e', 0.2) + R(-0.6, -2.2, 1.2, 0.7, '#2a5ab8'));
  const speeder = (sx, sy, k, flip) => T(sx, sy, k, `<g transform="scale(${flip ? -1 : 1} 1)">` + E(0, 2.4, 8, 1, '#000', 'opacity=".2"') + E(0, 1.6, 6, 0.6, '#7ad0ff', 'opacity=".35"')
    + P('M-7 0 L-2 -1.6 L5 -1.4 L8 -0.2 L5 1 L-5 1Z', '#4a5a6a') + P('M-7 0 L-2 -1.6 L5 -1.4 L8 -0.2Z', '#6a7a8a') + P('M-1 -1.6 L1.6 -3.4 L3 -3.4 L2.4 -1.5Z', '#2a3a4a') + R(-3, -2.4, 3.6, 0.9, '#1e2a36', 'rx=".4"')
    + L(2.4, -3.4, 3.4, -4.6, '#1e2a36', 0.4) + R(-6.6, -1.6, 2, 2.6, '#2a5ab8') + P('M5 -1 L9 -0.4 L5 0.2Z', '#2a5ab8') + L(-7, -0.6, -9, -1.4, '#33404e', 0.4) + '</g>');
  const floodlight = (fx, fy, dir) => L(fx, fy, fx, fy - 12, '#2a3a4a', 0.5) + R(fx - 1.2, fy - 13, 2.4, 1.4, '#3a4a5a') + C(fx + dir * 1, fy - 12.4, 0.6, '#fff')
    + P(`M${fx + dir * 1} ${fy - 12.4} L${fx + dir * 16} ${fy + 2} L${fx + dir * 4} ${fy + 3}Z`, '#fff8d8', 'opacity=".09"');
  S.dw_g = () => { const [sky, skyd] = LG([[0, '#050f1c'], [0.45, '#16304a'], [0.8, '#4a6a84'], [1, '#c8dce8']]);
    return skyd + R(0, 0, 160, 90, sky) + starsIn(31, 70, 160, 34, 0.7)
      + mandalore(126, 15, 8.5, { small: true })
      + komrk2(20, 16, 0.12, -100)
      // far range: blue peaks with snow fields, rock striations and shaded faces
      + ridge([[0, 42], [10, 30], [18, 36], [30, 18], [42, 34], [54, 26], [64, 36], [78, 20], [92, 34], [104, 22], [118, 36], [132, 24], [146, 34], [160, 28]], '#6a8098')
      + P('M30 18 L42 34 L36 35 L30 26 L26 30Z M78 20 L92 34 L84 33 L78 26 L73 28Z M104 22 L118 36 L110 35 L104 28 L100 31Z M132 24 L146 34 L139 34 L132 29Z M10 30 L18 36 L12 36Z', '#4a5e78')
      + P('M30 18 L34 23 L31 22.6 L28 25 L26 22.4Z M78 20 L82 25 L79 24.4 L76 27 L74 24Z M104 22 L108 27 L105 26.4 L102 29 L100 26Z M132 24 L136 28 L133 27.6 L130 29.4Z M54 26 L58 30 L52 30Z', '#eef6fa')
      + Array.from({ length: 30 }, (_, i) => { const px = (i * 37) % 160; const py = 30 + (i * 13) % 10; return L(px, py, px + 2.4, py + 3.4, '#58708a', 0.25); }).join('')
      + E(80, 40, 100, 4, '#c8dce8', 'opacity=".35"')
      // near range
      + ridge([[0, 50], [12, 40], [24, 46], [38, 32], [52, 46], [66, 38], [80, 48], [96, 34], [112, 46], [128, 38], [144, 48], [160, 42]], '#4a6078')
      + P('M38 32 L52 46 L44 47 L38 40 L33 43Z M96 34 L112 46 L104 47 L96 40 L91 43Z M128 38 L144 48 L136 48 L128 43Z M12 40 L24 46 L16 47Z', '#33465e')
      + P('M38 32 L43 37 L39.6 36.4 L36 39.4 L34 36Z M96 34 L101 39 L97.6 38.4 L94 41.4 L92 38Z M128 38 L132 42 L129 41.6 L126 43.4Z M66 38 L70 42 L64 42Z', '#f4fafc')
      // snow plain and the far tree line
      + ridge([[0, 58], [20, 50], [44, 56], [70, 48], [96, 56], [122, 50], [160, 54]], '#c8dce8') + E(80, 54, 90, 3, '#e8f2f8', 'opacity=".4"')
      + Array.from({ length: 40 }, (_, i) => pine(2 + i * 4 + (i % 3), 56 - Math.sin(i * 0.5) * 2 + (i % 2), 4 + (i % 4), '#1e3e3a')).join('')
      + Array.from({ length: 24 }, (_, i) => pine(4 + i * 7 + (i % 3) * 2, 60 + (i % 4) * 1.4, 7 + (i % 5) * 1.4)).join('')
      + P('M0 64 Q40 58 80 64 T160 62 V90 H0Z', '#e2eef6') + P('M0 72 Q50 66 100 72 T160 70 V90 H0Z', '#eef6fa')
      // the camp: two shelters, flood lights, comms mast, crates, banners, the fire ring, sentries
      + floodlight(22, 72, 1) + floodlight(140, 71, -1)
      + L(150, 70, 150, 48, '#2a3a4a', 0.6) + L(148, 52, 152, 52, '#2a3a4a', 0.4) + L(148.6, 56, 151.4, 56, '#2a3a4a', 0.4) + E(150, 47, 2.4, 0.9, '#8a9aaa') + C(150, 46.4, 0.5, '#ff4a3a', glow('#ff4a3a', 1.5))
      + shelter(40, 72, 22) + shelter(118, 70, 20)
      + crate(56, 74, 1) + crate(60.4, 74, 1) + crate(58.2, 71.2, 1) + crate(104, 72, 0.9) + R(100, 69, 2, 3, '#5a4a3a') + R(100, 68.6, 2, 0.6, '#f4fafc')
      + [[66, 72], [94, 70]].map(([bx, by]) => L(bx, by, bx, by - 22, '#2a3a4a', 0.7) + C(bx, by - 22.4, 0.5, '#8a9aaa') + P(`M${bx} ${by - 21.4} H${bx + 9} V${by - 12} L${bx + 4.5} ${by - 10} L${bx} ${by - 12}Z`, '#2a5ab8') + P(`M${bx} ${by - 21.4} H${bx + 9} V${by - 20.4} H${bx}Z`, '#1a3a7a')
        + P(`M${bx + 2} ${by - 16} C${bx + 2} ${by - 19} ${bx + 4} ${by - 19.6} ${bx + 4.5} ${by - 17.4} C${bx + 5} ${by - 19.6} ${bx + 7} ${by - 19} ${bx + 7} ${by - 16} L${bx + 4.5} ${by - 13.4}Z`, '#c8dcf0') + P(`M${bx + 3.4} ${by - 16.4} L${bx + 5.6} ${by - 16.4} L${bx + 4.5} ${by - 14.6}Z`, '#2a5ab8')).join('')
      + (() => { const fx = 80; const fy = 78; return E(fx, fy, 16, 4.4, '#ff8a3a', 'opacity=".14"') + Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * Math.PI * 2; return E(fx + Math.cos(a) * 5.4, fy + Math.sin(a) * 1.6, 1, 0.6, '#6a7480'); }).join('') + E(fx, fy, 4.4, 1.2, '#2a1a10')
        + L(fx - 3, fy + 0.4, fx + 2, fy - 0.8, '#4a2e1a', 0.8) + L(fx - 2, fy - 0.8, fx + 3, fy + 0.4, '#3a2412', 0.8)
        + `<g ${glow('#ff8a3a', 3)}>${P(`M${fx - 2.6} ${fy} L${fx - 1} ${fy - 5} L${fx} ${fy - 2.6} L${fx + 0.8} ${fy - 6.4} L${fx + 1.6} ${fy - 3} L${fx + 2.6} ${fy}Z`, '#ff8a3a')}${P(`M${fx - 1.4} ${fy} L${fx - 0.3} ${fy - 3.2} L${fx + 0.6} ${fy - 4} L${fx + 1.4} ${fy}Z`, '#ffe08a')}</g>`
        + [[-1, -9], [1.6, -12], [-0.4, -15]].map(([sx, sy]) => C(fx + sx, fy + sy, 0.25, '#ffb43a')).join('') + P(`M${fx} ${fy - 7} Q${fx - 6} ${fy - 18} ${fx + 3} ${fy - 30}`, 'none', 'stroke="#c8d4dc" stroke-width="3" opacity=".16"')
        + mandoFig(fx - 8, fy + 1, 7) + mandoFig(fx + 8, fy + 1, 7, { gun: true }) + mandoFig(fx - 4, fy + 4, 7.4); })()
      + mandoFig(29, 74, 6.4, { gun: true }) + mandoFig(132, 73, 6, { gun: true }) + mandoFig(110, 72.6, 5.6)
      // warriors on jetpacks, flame and smoke trails
      + [[4, 52, 16, 40, 5.4], [156, 50, 146, 38, 5]].map(([a, b, c, d, h]) => P(`M${a} ${b} Q${(a + c) / 2 - 4} ${b - 2} ${c} ${d + 4}`, 'none', 'stroke="#c8d4dc" stroke-width="1.6" opacity=".22" stroke-linecap="round"') + P(`M${a} ${b} Q${(a + c) / 2 - 4} ${b - 2} ${c} ${d + 4}`, 'none', 'stroke="#ffb43a" stroke-width=".4" opacity=".5"') + mandoFig(c, d + 4, h, { jet: true, gun: true })).join('')
      // speeder bikes and tracks in the snow
      + P('M10 86 Q40 80 70 84 T130 82', 'none', 'stroke="#c8dce8" stroke-width="1.6" opacity=".7"') + P('M10 87.4 Q40 81.4 70 85.4 T130 83.4', 'none', 'stroke="#c8dce8" stroke-width=".8" opacity=".6"')
      + speeder(20, 84, 1.3) + speeder(140, 84, 1.3, true)
      // foreground snowbanks and big pines framing the scene
      + P('M0 90 L0 80 Q8 76 18 82 Q14 86 22 90Z', '#f4fafc') + P('M160 90 L160 78 Q150 76 142 82 Q148 86 136 90Z', '#f4fafc') + pine(4, 84, 22) + pine(156, 84, 24) + pine(12, 88, 14)
      + Array.from({ length: 60 }, (_, i) => C(((i * 41) % 160) + (i % 3) * 0.4, (i * 17) % 90, 0.2 + (i % 3) * 0.12, '#fff', 'opacity=".6"')).join(''); };
  // ---------- Crimson Dawn, round 2 ----------
  const CD_RED = '#c8102e';
  // The Crimson Dawn sigil: a red diamond-crown of thorns.
  const cdSigil = (x, y, s, c = CD_RED) => T(x, y, s, P('M0 -5 L1.4 -1.4 L5 0 L1.4 1.4 L0 5 L-1.4 1.4 L-5 0 L-1.4 -1.4Z', c) + P('M0 -3 L0.7 -0.7 L3 0 L0.7 0.7 L0 3 L-0.7 0.7 L-3 0 L-0.7 -0.7Z', '#1a0408') + C(0, 0, 0.8, c));
  // First Light (Solo): Dryden Vos's star yacht. A long dagger hull in dark gunmetal and silver, stacked decks of warm-lit
  // windows, the stern tower with Vos's panoramic study window, a swept dorsal fin, Crimson Dawn red striping, a big engine block.
  const firstLight = (x, y, s) => { const [hg, hgd] = LG([[0, '#d6d9de'], [0.5, '#8e939c'], [1, '#3a3e46']], 0, 0, 0, 1); const [tg, tgd] = LG([[0, '#e4e6ea'], [1, '#7a7f88']], 0, 0, 0, 1);
    return hgd + tgd + T(x, y, s,
      // lower hull and keel
      P('M-62 4 L-20 12 L40 14 L56 10 L58 4Z', '#2a2d33') + P('M-58 5 L-20 11 L38 12.6 L40 14 L-20 12Z', '#1c1e23')
      // main dagger hull, bow to the left
      + P('M-64 2 C-50 -4 -20 -8 20 -9 L52 -8 L60 -4 L60 6 L20 8 L-30 8 L-60 5Z', hg)
      + P('M-64 2 C-50 -4 -20 -8 20 -9 L52 -8 L54 -6.4 L20 -7 C-20 -6 -48 -3 -62 2.6Z', '#f0f2f5', 'opacity=".7"')
      + Array.from({ length: 16 }, (_, i) => L(-52 + i * 7, -5 + i * 0.12, -50 + i * 7, 7.6, '#5a5f68', 0.18)).join('')
      // window decks: three rows of warm light
      + windows(-46, -1.6, 54, -4.4, 46, '#ffd9a0', 0.9, 0.5, 0.95) + windows(-40, 1.4, 54, -0.6, 40, '#ffc67a', 0.8, 0.45, 0.85) + windows(-30, 4.2, 54, 3.4, 30, '#ff9a6a', 0.7, 0.4, 0.6)
      // Crimson Dawn red striping
      + P('M-62 3.2 C-40 -0.6 0 -2.6 58 -2.6 L58 -1.6 C0 -1.6 -40 0.6 -61 4Z', CD_RED) + L(-56, 6.2, 58, 5.4, '#8a0c20', 0.4)
      + greebles(-50, 7.6, 56, 7.6, 30, 91, '#6a6f78', '#2e3138')
      // stern superstructure: two tiers and the study with its great window
      + P('M8 -9 L18 -18 L50 -18 L56 -8Z', tg) + P('M8 -9 L18 -18 L22 -18 L14 -9Z', '#c4c8ce') + windows(20, -14, 52, -14, 16, '#ffd9a0', 1, 0.45, 0.9)
      + P('M22 -18 L30 -26 L50 -26 L52 -18Z', '#a4a9b1') + P('M31 -25 L49 -25 L50.6 -19 L28 -19Z', '#1a1a24') + P('M32 -24.2 L48.6 -24.2 L49.6 -19.8 L29.4 -19.8Z', '#ffb46a', 'opacity=".55"')
      + [34, 38, 42, 46].map((wx) => L(wx, -24.4, wx + 0.3, -19.6, '#a4a9b1', 0.35)).join('') + E(39, -21.6, 3, 1, '#c8102e', 'opacity=".5"')
      // dorsal fin, antennas, comm dish
      + P('M38 -26 L44 -38 L48 -38 L50 -26Z', '#7a7f88') + P('M44 -38 L48 -38 L47 -34 L44.6 -34Z', CD_RED) + L(32, -26, 32, -32, '#5a5f68', 0.35) + E(28, -27, 2, 0.7, '#9aa0a8')
      // small forward bridge
      + P('M-20 -7.4 L-14 -11 L-2 -11 L2 -8Z', '#b8bcc4') + R(-13, -10.4, 12, 1.2, '#2a3a5a') + R(-12.6, -10.2, 11, 0.6, '#9ad0ff', 'opacity=".6"')
      // engine block with three big nozzles and two small
      + P('M56 -10 L66 -9 L66 9 L56 10Z', '#3a3e46') + [-6, 0, 6].map((ey) => E(66, ey, 1.6, 2.6, '#16181c') + E(66.4, ey, 1, 2, '#ff7a5a', `${glow('#ff6a4a', 3)}`)).join('')
      + P('M66 -6 L90 -4 L90 4 L66 6Z', '#ff7a5a', 'opacity=".12"') + P('M66 -3 L82 -2 L82 2 L66 3Z', '#ffd0b0', 'opacity=".18"')
      // running lights and the Crimson Dawn sigil on the bow
      + C(-63, 2.4, 0.5, '#ff4a4a', glow('#ff4a4a', 1.5)) + C(58, -8, 0.4, '#7aff9a') + cdSigil(-36, 1.2, 0.5)); };
  // Z-95 Headhunter from above: tan hull, bubble canopy, straight wings with the tip-mounted engine pods and cannons.
  const z95 = (x, y, s, a = 0) => rot(a, x, y, T(x, y, s, P('M0 -24 L3 -15 L3.8 10 L2.4 17 L-2.4 17 L-3.8 10 L-3 -15Z', '#c8b896') + P('M0 -24 L-3 -15 L-3.8 10 L-2.4 17 L0 17Z', '#000', 'opacity=".14"')
    + P('M-3.6 0 L-17 1 L-17 7 L-3.6 8Z', '#b4a482') + P('M3.6 0 L17 1 L17 7 L3.6 8Z', '#c8b896') + L(-16, 3.6, -4, 3.6, '#8a7a5a', 0.3) + L(4, 3.6, 16, 3.6, '#8a7a5a', 0.3)
    + P('M-3.6 1.6 L-12 2 L-12 3 L-3.6 2.8Z', '#a8302a') + P('M3.6 1.6 L12 2 L12 3 L3.6 2.8Z', '#a8302a')
    + R(-20, -4, 3.4, 15, '#8a7a5a', 'rx="1.2"') + R(16.6, -4, 3.4, 15, '#9a8a6a', 'rx="1.2"') + L(-18.3, -4, -18.3, -10, '#3a3430', 0.7) + L(18.3, -4, 18.3, -10, '#3a3430', 0.7)
    + E(0, -9, 2.2, 4.2, '#1a2632') + E(-0.6, -10.4, 0.8, 1.6, '#9ad0ff', 'opacity=".7"') + L(-2, -7, 2, -7, '#c8b896', 0.3)
    + P('M-0.5 10 L0.5 10 L0.4 18 L-0.4 18Z', '#8a7a5a') + L(-4.8, 15, 4.8, 15, '#8a7a5a', 0.8) + greebles(-2.6, 8, 2.6, -2, 6, 17, '#a8987a', '#6a5a40')
    + engines([[-18.3, 11.4], [18.3, 11.4]], '#ff8a4a', 1.3) + P('M-19.6 12 L-18.3 26 L-17 12Z M17 12 L18.3 26 L19.6 12Z', '#ff8a4a', 'opacity=".18"')));
  // Crimson Dawn enforcer: Vos's guards. Segmented black armour, a crested helmet with the red visor slit,
  // the red cape and sash, a gold buckle with the sigil, and an electrostaff crackling at both ends.
  CARD.r27_crimson = () => { const [ag, agd] = LG([[0, '#4a4a56'], [0.5, '#24242c'], [1, '#121216']], 0, 0, 1, 1); const [wg, wgd] = LG([[0, '#3a0a14'], [1, '#12030a']]);
    return agd + wgd + R(0, 0, 100, 100, wg)
      + [12, 34, 66, 88].map((x) => R(x - 1, 0, 2, 100, '#2a060e')).join('') + [[22, 14], [78, 14]].map(([x, y]) => L(x, 0, x, y, '#8a6a3a', 0.6) + `<g ${glow('#ff3a4a', 4)}>${E(x, y + 7, 6, 7, '#d81e3a', 'opacity=".85"')}</g>` + E(x, y + 6, 2.4, 4, '#ffb0b8', 'opacity=".5"') + R(x - 4, y + 13.6, 8, 1, '#c8a24a')).join('')
      + R(4, 30, 14, 18, '#1a0408', 'stroke="#c8a24a" stroke-width=".8"') + C(11, 39, 4, '#5a3a6a', 'opacity=".7"') + R(82, 30, 14, 18, '#1a0408', 'stroke="#c8a24a" stroke-width=".8"') + E(89, 40, 4, 5, '#c8a24a', 'opacity=".5"')
      // cape behind
      + P('M14 100 C16 80 24 70 36 68 L64 68 C76 70 84 80 86 100Z', '#8a0c20') + P('M20 100 C22 84 28 74 38 70 L36 100Z', '#6a0818')
      // electrostaff, diagonal
      + `<g ${glow('#7ac8ff', 3)}>${C(90, 12, 2.6, '#9ad8ff')}${C(70, 98, 2, '#9ad8ff')}</g>` + L(70, 98, 90, 12, '#1a1a20', 2.4) + L(70, 98, 90, 12, '#5a5a66', 0.6) + R(86, 18, 4, 4, '#c8a24a', 'transform="rotate(13 88 20)"') + R(71, 88, 4, 4, '#c8a24a', 'transform="rotate(13 73 90)"')
      + P('M86 8 L88 12 L85 13 L89 17', 'none', 'stroke="#e8f8ff" stroke-width=".5"') + P('M94 10 L92 14 L95 15', 'none', 'stroke="#e8f8ff" stroke-width=".5"')
      // body
      + P('M10 100 C12 80 26 70 50 69 C74 70 88 80 90 100Z', ag)
      + Array.from({ length: 5 }, (_, i) => P(`M${34 + i * 0.6} ${74 + i * 5} H${66 - i * 0.6} L${65.4 - i * 0.6} ${78 + i * 5} H${34.6 + i * 0.6}Z`, i % 2 ? '#2a2a32' : '#33333c')).join('')
      + P('M30 70 C20 72 14 80 12 92 L26 94 C28 84 32 78 38 74Z', ag) + P('M70 70 C80 72 86 80 88 92 L74 94 C72 84 68 78 62 74Z', ag) + P('M12 92 L26 94 L25.6 96 L11.6 94Z', '#c8a24a') + P('M88 92 L74 94 L74.4 96 L88.4 94Z', '#c8a24a')
      + P('M32 72 L68 96 L63 100 L28 76Z', CD_RED) + R(44, 86, 12, 7, '#c8a24a', 'rx="1"') + cdSigil(50, 89.6, 0.55, '#8a0c20')
      // neck and gorget
      + R(42, 58, 16, 12, '#141418') + Array.from({ length: 3 }, (_, i) => L(42.4, 61 + i * 3, 57.6, 61 + i * 3, '#2a2a32', 0.6)).join('') + P('M36 66 Q50 72 64 66 L66 71 Q50 77 34 71Z', '#2e2e38') + P('M36 66 Q50 72 64 66', 'none', 'stroke="#c8a24a" stroke-width=".6"')
      // helmet: rounded skull, crest, cheek guards, red visor slit
      + P('M33 46 C32 26 40 18 50 18 C60 18 68 26 67 46 L64 58 C62 62 56 63 50 63 C44 63 38 62 36 58Z', ag)
      + P('M48 14 L52 14 L53 36 L47 36Z', '#1a1a20') + P('M49 14 L51 14 L51.4 34 L48.6 34Z', CD_RED)
      + P('M38 22 C42 19 46 18.4 49 18.6', 'none', 'stroke="#8a8a96" stroke-width="1.2" opacity=".7" stroke-linecap="round"')
      + P('M35 42 H65 L63.6 47 H36.4Z', '#0a0a0e') + `<g ${glow('#ff2a3a', 2.4)}>${P('M37 43.2 H63 L62.2 45.8 H37.8Z', '#ff2a3a')}</g>` + R(37, 43.4, 26, 0.5, '#ffb0b8', 'opacity=".7"')
      + P('M36 48 L44 50 L44 60 L38 58Z', '#2a2a32') + P('M64 48 L56 50 L56 60 L62 58Z', '#2a2a32') + Array.from({ length: 4 }, (_, i) => L(46 + i * 2.6, 52, 46 + i * 2.6, 60, '#0a0a0e', 0.6)).join('')
      + C(34, 46, 2, '#c8a24a') + C(66, 46, 2, '#c8a24a'); };
  // First Light card: the yacht banking past the Maelstrom's lightning.
  CARD.r27_firstlight = () => bg([[0, '#04081a'], [1, '#0c1a34']]) + starsIn(71, 50, 100, 100) + nebula([[16, 78, 34, 18, '#2a5a9a', 0.4], [12, 80, 18, 10, '#9ad8ff', 0.25]])
    + `<g ${glow('#c8e8ff', 2)}>${P('M4 60 L12 70 L8 72 L16 84', 'none', 'stroke="#e8f8ff" stroke-width=".6"')}</g>` + rot(-8, 50, 54, firstLight(52, 54, 0.74)) + z95(86, 22, 0.32, -100) + z95(14, 30, 0.26, -95);
  // The vault room aboard the First Light: a panoramic window on the stars, a coffered gold ceiling with hanging lamps,
  // a polished black and red floor with gold inlay, display cases of Vos's collection, the round vault door, red drapes.
  S.crim_g = () => { const [fl, fld] = LG([[0, '#2a0810'], [1, '#0a0206']]);
    const lamp = (lx, ly) => L(lx, 0, lx, ly - 4, '#8a6a3a', 0.4) + `<g ${glow('#ff6a4a', 3)}>${P(`M${lx - 3} ${ly} L${lx - 1.4} ${ly - 4} H${lx + 1.4} L${lx + 3} ${ly}Z`, '#d81e3a')}</g>` + E(lx, ly, 3, 0.6, '#c8a24a') + E(lx, ly + 1.4, 1.4, 0.6, '#ffd0a0', 'opacity=".8"');
    const caseItem = (cx, cy, item) => R(cx - 5, cy, 10, 12, '#1a0608', 'stroke="#c8a24a" stroke-width=".4"') + R(cx - 4.4, cy + 1, 8.8, 2, '#c8a24a', 'opacity=".25"')
      + R(cx - 4.6, cy - 12, 9.2, 12, '#9ad8ff', 'opacity=".08"') + R(cx - 4.6, cy - 12, 9.2, 12, 'none', 'stroke="#d8f0ff" stroke-width=".3" opacity=".6"') + L(cx - 3.6, cy - 11, cx - 1.6, cy - 2, '#fff', 0.25) + E(cx, cy - 12, 4, 1, '#ffd0a0', 'opacity=".25"') + item;
    return fld + R(0, 0, 160, 90, '#1a0610')
      // ceiling: coffered gold panels
      + R(0, 0, 160, 10, '#2a0a12') + Array.from({ length: 12 }, (_, i) => R(2 + i * 13.2, 1.4, 11, 6, '#3a0e18', 'stroke="#c8a24a" stroke-width=".35"') + R(4 + i * 13.2, 3, 7, 2.8, '#4a1420', 'stroke="#8a6a3a" stroke-width=".25"')).join('') + R(0, 9, 160, 1.2, '#c8a24a')
      // the great window: stars and the blue swirl of the Maelstrom outside
      + P('M34 12 H126 L130 46 H30Z', '#040816') + starsIn(43, 40, 160, 44, 0.85) + nebula([[60, 34, 26, 8, '#2a5a9a', 0.35], [64, 34, 12, 4, '#9ad8ff', 0.25]])
      + `<g ${glow('#c8e8ff', 1.5)}>${P('M50 20 L54 26 L52 27 L56 32', 'none', 'stroke="#e8f8ff" stroke-width=".4"')}</g>` + firstLight(108, 30, 0.12)
      + [52, 80, 108].map((x) => P(`M${x - 1.4} 12 H${x + 1.4} L${x + 1.8} 46 H${x - 1.8}Z`, '#3a0e18') + L(x, 12, x, 46, '#c8a24a', 0.3)).join('') + P('M34 12 H126 L130 46 H30Z', 'none', 'stroke="#c8a24a" stroke-width="1"') + R(28, 46, 104, 2, '#c8a24a')
      // side walls: drapes, gold-framed artworks, wall sconces
      + P('M0 10 H30 L28 52 L0 56Z', '#2a0810') + P('M160 10 H130 L132 52 L160 56Z', '#26070e')
      + [[22, 10], [138, 10]].map(([dx]) => P(`M${dx - 6} 10 Q${dx - 4} 30 ${dx - 7} 52 H${dx + 6} Q${dx + 3} 30 ${dx + 6} 10Z`, '#8a0c20') + [-3, 0, 3].map((k) => L(dx + k, 11, dx + k * 1.2, 51, '#5a0814', 0.4)).join('') + R(dx - 6.6, 10, 13.2, 1.6, '#c8a24a')).join('')
      + R(3, 18, 10, 13, '#c8a24a') + R(4, 19, 8, 11, '#1a2a3a') + C(8, 24, 2.6, '#c86a3a', 'opacity=".8"') + P('M4 30 L8 25 L12 30Z', '#2a4a3a')
      + R(147, 18, 10, 13, '#c8a24a') + R(148, 19, 8, 11, '#3a1a2a') + E(152, 24, 2, 3.4, '#d8c8a8', 'opacity=".7"')
      // the round vault door on the right wall
      + T(146, 44, 1, C(0, 0, 9, '#3a2a14') + C(0, 0, 8, '#8a6a2a') + C(0, 0, 6.4, '#5a441a') + C(0, 0, 8, 'none', 'stroke="#ffd27a" stroke-width=".4" stroke-dasharray="1 1"') + [0, 60, 120, 180, 240, 300].map((a) => L(0, 0, Math.cos(a * Math.PI / 180) * 5.6, Math.sin(a * Math.PI / 180) * 5.6, '#c8a24a', 0.8)).join('') + C(0, 0, 1.6, '#ffd27a') + R(-1, -8.6, 2, 2, '#c8a24a') + C(5, -4, 0.5, '#4aff7a', glow('#4aff7a', 1)))
      // floor: polished black and red with gold inlay and reflections
      + R(0, 48, 160, 42, fl) + Array.from({ length: 11 }, (_, i) => L(80 + (i - 5) * 9, 48, 80 + (i - 5) * 42, 90, '#4a1420', 0.35)).join('') + [52, 58, 67, 80].map((fy) => L(0, fy, 160, fy, '#4a1420', 0.3)).join('')
      + E(80, 72, 40, 10, 'none', 'stroke="#c8a24a" stroke-width=".7" opacity=".7"') + E(80, 72, 30, 7, 'none', 'stroke="#c8a24a" stroke-width=".3" opacity=".6"') + cdSigil(80, 72, 1.3, '#8a0c20')
      + P('M34 49 H126 L134 62 H26Z', '#9ad8ff', 'opacity=".05"') + E(80, 56, 30, 2.4, '#ffd0a0', 'opacity=".08"')
      // display cases of Vos's collection
      + caseItem(42, 54, P('M39 48 C39 44 45 44 45 48 L45 51 H39Z', '#c8a24a') + R(40.4, 48, 3.2, 0.8, '#1a1a1a'))
      + caseItem(58, 56, P('M55 51 L58 46 L61 51 L58 54Z', '#7affe0', `opacity=".9" ${glow('#7affe0', 2)}`))
      + caseItem(102, 56, R(99.4, 49, 5.2, 5.2, '#4a8aff', `opacity=".85" transform="rotate(45 102 51.6)" ${glow('#4a8aff', 2)}`) + R(100.6, 50.2, 2.8, 2.8, '#c8e0ff', 'transform="rotate(45 102 51.6)"'))
      + caseItem(118, 54, P('M114 52 C114 46 122 46 122 52 L120 50 L118 52 L116 50Z', '#e8dcc0') + C(116.6, 49, 0.6, '#1a1a1a') + C(119.4, 49, 0.6, '#1a1a1a'))
      + caseItem(20, 62, P('M17 56 L20 50 L23 56 L21 58 L19 58Z', '#d8d8e0') + L(20, 50, 20, 46, '#c8a24a', 0.4))
      // lamps and sofa lounge
      + lamp(30, 22) + lamp(130, 22) + lamp(70, 16) + lamp(90, 16)
      + R(66, 62, 28, 4, '#5a0814', 'rx="1.4"') + R(66, 60, 28, 2.6, '#8a0c20', 'rx="1"') + R(76, 66, 8, 1.4, '#c8a24a')
      + [[62, 78, 0.9], [70, 79, 1], [96, 77, 0.8]].map(([cx, cy, k]) => T(cx, cy, k, R(-2.6, -1, 5.2, 2, '#ffd23f', 'rx=".6"') + R(-2.2, -2.4, 4.4, 1.4, '#e8c23a', 'rx=".5"'))).join(''); };
  // The Kessel Maelstrom: a vortex of blue storm cloud and lightning, carbonbergs tumbling in it, the black
  // gravity well at its heart, a tentacle of the summa-verminoth, and Kessel beyond. The First Light with Z-95 escorts.
  S.crim_f = () => { const rr = rnd(23); const cx = 40; const cy = 54;
    const arm = (k) => { let d = ''; for (let t = 0; t <= 1.001; t += 0.05) { const a = k + t * 5.2; const rad = 6 + t * 46; d += `${t ? 'L' : 'M'}${(cx + Math.cos(a) * rad).toFixed(1)} ${(cy + Math.sin(a) * rad * 0.62).toFixed(1)}`; } return d; };
    const berg = () => { const bx = cx + (rr() - 0.5) * 80; const by = cy + (rr() - 0.5) * 50; const z = 1 + rr() * 3; return P(`M${bx.toFixed(1)} ${(by - z).toFixed(1)} l${(z * 0.9).toFixed(1)} ${(z * 0.4).toFixed(1)} l${(z * 0.3).toFixed(1)} ${(z * 0.9).toFixed(1)} l${(-z * 0.8).toFixed(1)} ${(z * 0.5).toFixed(1)} l${(-z * 0.9).toFixed(1)} ${(-z * 0.6).toFixed(1)}Z`, '#2a2e3a') + P(`M${bx.toFixed(1)} ${(by - z).toFixed(1)} l${(z * 0.9).toFixed(1)} ${(z * 0.4).toFixed(1)} l${(-z * 0.4).toFixed(1)} ${(z * 0.3).toFixed(1)}Z`, '#6a7a96'); };
    return bg([[0, '#02040c'], [1, '#060c1c']], 160, 90) + starsIn(47, 120, 160, 90)
      + world(148, 76, 16, { sea1: '#c89a5a', sea2: '#4a3018', land1: '#8a6a3a', land2: '#a0804a', land3: '#f0d8a8', rim: '#ffd8a0', seed: 61, lands: 6, clouds: 3 })
      + nebula([[cx, cy, 62, 40, '#1a3a7a', 0.5], [cx, cy, 44, 28, '#2a5aa8', 0.4], [cx + 6, cy - 4, 26, 16, '#6a9ae0', 0.3], [cx + 26, cy - 24, 30, 12, '#5a3ab8', 0.2]])
      + [0, 1.57, 3.14, 4.71].map((k, i) => P(arm(k), 'none', `stroke="#9ac8ff" stroke-width="${3 - i * 0.4}" opacity=".22" stroke-linecap="round"`) + P(arm(k + 0.2), 'none', 'stroke="#d8f0ff" stroke-width=".6" opacity=".35"')).join('')
      + Array.from({ length: 22 }, () => { const a = rr() * Math.PI * 2; const d = 10 + rr() * 40; const px = cx + Math.cos(a) * d; const py = cy + Math.sin(a) * d * 0.62; return E(px, py, 4 + rr() * 6, 1.4 + rr() * 2, '#c8dcf8', `opacity="${(0.08 + rr() * 0.12).toFixed(2)}" transform="rotate(${(a * 57 + 90).toFixed(0)} ${px.toFixed(1)} ${py.toFixed(1)})"`); }).join('')
      // the gravity well
      + C(cx, cy, 8, '#ffb86a', 'opacity=".25"') + E(cx, cy, 10, 3, 'none', `stroke="#ffd8a8" stroke-width="1.2" opacity=".8" ${glow('#ffb86a', 3)}`) + C(cx, cy, 5, '#000') + E(cx, cy, 10, 3, 'none', 'stroke="#fff" stroke-width=".3" stroke-dasharray="6 10" opacity=".7"')
      + Array.from({ length: 14 }, berg).join('')
      // lightning
      + [[20, 30, 30, 44], [56, 70, 44, 82], [62, 38, 52, 48], [8, 64, 22, 70], [70, 56, 80, 66]].map(([a, b, c, d]) => `<g ${glow('#c8e8ff', 2)}>${P(`M${a} ${b} L${(a + c) / 2 + 3} ${(b + d) / 2 - 1} L${(a + c) / 2 - 1} ${(b + d) / 2 + 1} L${c} ${d}`, 'none', 'stroke="#f4fbff" stroke-width=".3"')}</g>`).join('')
      // a summa-verminoth tentacle reaching out of the cloud
      + P('M2 86 C10 76 4 66 14 60 C20 56 18 50 24 48', 'none', 'stroke="#3a2a3a" stroke-width="3.4" stroke-linecap="round"') + P('M2 86 C10 76 4 66 14 60 C20 56 18 50 24 48', 'none', 'stroke="#6a4a5a" stroke-width="1.2" stroke-linecap="round" opacity=".7"') + [[6, 76], [8, 68], [14, 60], [20, 52]].map(([sx, sy]) => C(sx, sy, 0.6, '#c8a8b8')).join('')
      // the First Light and its Z-95 escorts
      + rot(-6, 104, 64, firstLight(104, 64, 0.48))
      + [[132, 42, 0.12, -96], [146, 50, 0.11, -100], [70, 78, 0.14, -84], [84, 85, 0.12, -88], [98, 44, 0.11, -92]].map(([zx, zy, k, a]) => z95(zx, zy, k, a)).join('')
      + bolt(66, 70, 50, 62, '#ff5a4a', 0.4); };
  for (const k of ['r27_crimson', 'r27_firstlight']) if (root.Art && root.Art.addArt) root.Art.addArt('char', k, CARD[k]);
  // ---------- Trench Run, round 2 ----------
  const SKIN = '#d8a888';
  // The Death Star gunner's helmet from A New Hope: a black dome rising to a pointed crest ridge front to back,
  // flared at the back and sides, the face showing beneath, a chin strap.
  const gunnerHead = (x, y, s, o = {}) => T(x, y, s, P('M-9.4 2 C-10 -9 -5.4 -15 0 -15.6 C5.4 -15 10 -9 9.4 2 L11.6 6 L-11.6 6Z', '#17171d', 'stroke="#4a4a58" stroke-width=".5"')
    + P('M-1.3 -15.4 L0 -18 L1.3 -15.4 L1.6 2 L-1.6 2Z', '#2e2e38') + L(0, -17.6, 0, 1, '#6a6a78', 0.4)
    + P('M-6 -13 C-4 -15 -2 -16 -1 -16.4', 'none', 'stroke="#5a5a68" stroke-width=".9" opacity=".8" stroke-linecap="round"')
    + P('M-11 6 L-13 9 L-8 8Z M11 6 L13 9 L8 8Z', '#0c0c10')
    + P('M-6 2 L6 2 L5.4 10 C4 13 -4 13 -5.4 10Z', o.skin || SKIN) + P('M-6 2 L6 2 L6 3.6 L-6 3.6Z', '#0c0c10')
    + R(-3.6, 5.2, 2.2, 0.7, '#2a1a14') + R(1.4, 5.2, 2.2, 0.7, '#2a1a14') + L(-1, 9.6, 1, 9.6, '#8a5a4a', 0.4)
    + P('M-5.6 4 L-5 11 L-3 12.6', 'none', 'stroke="#0c0c10" stroke-width=".8"') + P('M5.6 4 L5 11 L3 12.6', 'none', 'stroke="#0c0c10" stroke-width=".8"'));
  const gunnerBody = (x, y, s) => T(x, y, s, P('M-14 20 C-13 10 -8 7 0 7 C8 7 13 10 14 20Z', '#16161a') + P('M-4 7 L0 14 L4 7Z', '#0a0a0c') + R(-2.6, 7, 5.2, 4, '#0a0a0c') + R(5, 11, 4, 2, '#3a3e48') + R(5.6, 11.4, 0.8, 0.8, '#ff4a4a') + R(7, 11.4, 0.8, 0.8, '#4a8aff'));
  const gunner = (x, y, s) => gunnerBody(x, y, s) + gunnerHead(x, y, s);
  // A Death Star console bank: angled top with switch rows, screens and the big firing levers.
  const consoleDS = (x, y, w, seed, o = {}) => { const r = rnd(seed); const cols = ['#ff4a4a', '#4aff7a', '#ffd23f', '#4a8aff', '#e8e8f0'];
    return P(`M${x} ${y} H${x + w} L${x + w - 2} ${y + 10} H${x + 2}Z`, '#2a2e36') + P(`M${x - 1} ${y - 4} H${x + w + 1} L${x + w} ${y} H${x}Z`, '#4a505c') + R(x + 2, y + 10, w - 4, 6, '#1e2128')
      + Array.from({ length: Math.floor(w / 1.6) }, (_, i) => R(x + 0.6 + i * 1.6, y - 3.2 + (i % 2) * 1.4, 1, 0.7, cols[Math.floor(r() * 5)], 'opacity=".9"')).join('')
      + Array.from({ length: Math.floor(w / 6) }, (_, i) => R(x + 1.6 + i * 6, y + 2, 4.4, 3.2, '#0a1a10') + R(x + 2 + i * 6, y + 2.6, 3.6, 0.5, '#4aff7a', 'opacity=".8"') + R(x + 2 + i * 6, y + 3.6, 2.4, 0.5, '#4aff7a', 'opacity=".6"')).join('')
      + Array.from({ length: Math.floor(w / 3) }, (_, i) => C(x + 1.6 + i * 3, y + 7.4, 0.5, cols[Math.floor(r() * 5)])).join('')
      + (o.levers ? o.levers.map((lx) => L(lx, y - 4, lx - 1, y - 10, '#8a929e', 0.7) + C(lx - 1, y - 10.4, 1, '#1a1a1e')).join('') : ''); };
  // Gunnery Chief card: crested helmet, rank plaque and code cylinders, hands on the firing levers,
  // a targeting screen locked on Alderaan, the green tributary beams behind.
  CARD.r27_gunchief = () => bg([[0, '#06080a'], [1, '#10141a']])
    + Array.from({ length: 5 }, (_, i) => R(i * 20 + 1, 2, 18, 26, '#161a20', 'stroke="#0a0c10" stroke-width=".6"') + Array.from({ length: 6 }, (_, k) => R(i * 20 + 3, 5 + k * 3.6, 6, 1.4, ['#ff4a4a', '#4aff7a', '#ffd23f'][(i + k) % 3], 'opacity=".55"') + R(i * 20 + 11, 5 + k * 3.6, 6, 1.4, '#2a2e36')).join('')).join('')
    + `<g ${glow('#4aff7a', 4)}>${[[74, 0, 96, 50], [86, 0, 98, 46], [100, 4, 100, 48]].map(([a, b, c, d]) => L(a, b, c, d, '#4aff7a', 1.6) + L(a, b, c, d, '#e8ffe8', 0.5)).join('')}</g>`
    + R(4, 32, 26, 20, '#0a1a10', 'stroke="#3a4048" stroke-width="1"') + C(17, 42, 6, '#5a8ab0') + P('M13 40 q3 -2 6 0 q-1 3 -4 3Z', '#6a9a5a') + C(17, 42, 8, 'none', 'stroke="#4aff7a" stroke-width=".5"') + L(17, 32, 17, 52, '#4aff7a', 0.3) + L(4, 42, 30, 42, '#4aff7a', 0.3) + R(6, 34, 8, 1.2, '#4aff7a', 'opacity=".8"')
    + P('M6 100 C8 80 26 70 50 70 C74 70 92 80 94 100Z', '#16161a') + P('M40 70 L50 82 L60 70Z', '#0a0a0c') + R(58, 76, 14, 8, '#3a3e48') + Array.from({ length: 6 }, (_, i) => R(59 + i * 2.2, 77, 1.4, 2.4, ['#ff4a4a', '#4a8aff', '#ffd23f', '#ff4a4a', '#4aff7a', '#4a8aff'][i])).join('') + R(59, 80.6, 12, 2, '#5a606c')
    + [24, 28].map((cx) => R(cx, 74, 2, 7, '#c8ccd4', 'rx=".6"')).join('')
    + gunnerHead(50, 50, 1.9)
    + consoleDS(0, 92, 100, 9) + [[30, 90], [70, 90]].map(([lx, ly]) => R(lx - 1.2, ly - 12, 2.4, 12, '#8a929e') + E(lx, ly - 13, 4, 2.4, '#1a1a1e') + E(lx, ly - 13, 3.4, 1.6, '#d8a888')).join('');
  CARD.r27_gunner = () => bg([[0, '#06080c'], [1, '#12161c']])
    + Array.from({ length: 6 }, (_, i) => R(i * 17, 2, 15, 30, '#161a20', 'stroke="#0a0c10" stroke-width=".6"') + Array.from({ length: 7 }, (_, k) => R(i * 17 + 2, 5 + k * 3.6, 4, 1.2, ['#ff4a4a', '#4aff7a', '#ffd23f', '#4a8aff'][(i * 2 + k) % 4], 'opacity=".6"') + R(i * 17 + 7.6, 5 + k * 3.6, 5, 1.2, '#262a32')).join('')).join('')
    + R(0, 32, 100, 2, '#3a3e48') + gunnerBody(50, 54, 2.2) + gunnerHead(50, 54, 2.2) + consoleDS(2, 88, 96, 5, { levers: [30, 70] }) + R(0, 96, 100, 4, '#0a0c10');
  // Turbolaser tower card: the tower on the trench rim, both barrels aimed down the bolt line.
  const tower = (x, y, s, tx, ty) => { const a = Math.atan2(ty - y, tx - x); const deg = (a * 180 / Math.PI).toFixed(1); const len = 9 * s;
    const bx = x + Math.cos(a) * len; const by = y - 2 * s + Math.sin(a) * len;
    return T(x, y, s, P('M-6 8 L6 8 L5 0 L-5 0Z', '#5a606c') + P('M-6 8 L-5 0 L-3 0 L-4 8Z', '#3a3e48') + R(-4, 2, 8, 1, '#2a2e36') + R(-4, 4.4, 8, 1, '#2a2e36') + C(3, 6, 0.4, '#ff4a4a')
      + E(0, -0.4, 5, 2, '#7a808c') + P('M-4 -0.4 C-4 -5 4 -5 4 -0.4Z', '#8a909c') + R(-1.4, -4, 2.8, 1.2, '#0a1a10') + R(-1, -3.7, 2, 0.5, '#4aff7a'))
      + `<g transform="rotate(${deg} ${x} ${y - 2 * s})">${R(x, y - 3.2 * s, len, 0.9 * s, '#3a3e48')}${R(x, y - 1.6 * s, len, 0.9 * s, '#4a505a')}${R(x + len - 1.4 * s, y - 3.4 * s, 1.4 * s, 3 * s, '#22262c')}</g>`
      + bolt(bx, by, tx, ty, '#4aff7a', 0.6 * s); };
  CARD.r27_turret = () => bg([[0, '#04060a'], [1, '#0e1016']]) + starsIn(83, 40, 100, 50)
    + R(0, 64, 100, 36, '#2a2e36') + Array.from({ length: 10 }, (_, i) => R(i * 10 + 1, 66 + (i % 2) * 3, 8, 6, '#343842') + R(i * 10 + 2, 76, 6, 8, '#22262c') + R(i * 10 + 3, 88, 4, 2, '#ffe6a8', 'opacity=".5"')).join('') + R(0, 64, 100, 1.6, '#5a606c')
    + tower(46, 52, 2.2, 96, 6) + gameShip('tie', 90, 18, 0.12) + gameShip('tie', 18, 20, 0.1) + `<g ${glow('#ffb43a', 3)}>${C(94, 8, 2.4, '#ffb43a', 'opacity=".7"')}</g>`;
  // Vader's TIE Advanced x1 from behind: bent wings with solar grids, the long rear hull, twin ion engines glowing.
  const tieAdvRear = (x, y, s) => T(x, y, s, [-1, 1].map((k) => P(`M${k * 11} -16 L${k * 22} -2 L${k * 22} 2 L${k * 11} 16 L${k * 14} 16 L${k * 25} 2 L${k * 25} -2 L${k * 14} -16Z`, '#1a1d24')
      + P(`M${k * 12} -15 L${k * 22.6} -2 L${k * 24} -2 L${k * 13.4} -15Z`, '#3a4050') + P(`M${k * 12} 15 L${k * 22.6} 2 L${k * 24} 2 L${k * 13.4} 15Z`, '#2a2f3a')
      + P(`M${k * 11} -16 L${k * 22} -2 L${k * 22} 2 L${k * 11} 16`, 'none', 'stroke="#9aa2ae" stroke-width=".5"') + P(`M${k * 14} -16 L${k * 25} -2 L${k * 25} 2 L${k * 14} 16`, 'none', 'stroke="#6a727e" stroke-width=".5"') + L(k * 11, -16, k * 14, -16, '#8a929e', 0.6) + L(k * 11, 16, k * 14, 16, '#8a929e', 0.6) + L(k * 22, -2, k * 25, -2, '#8a929e', 0.5) + L(k * 22, 2, k * 25, 2, '#8a929e', 0.5)
      + Array.from({ length: 4 }, (_, i) => L(k * (12 + i * 2.6), -15 + i * 3.2, k * (14 + i * 2.6), -15 + i * 3.2, '#4a5262', 0.2) + L(k * (12 + i * 2.6), 15 - i * 3.2, k * (14 + i * 2.6), 15 - i * 3.2, '#4a5262', 0.2)).join('')
      + P(`M${k * 4} -1.4 L${k * 12.4} -2.4 L${k * 12.4} 2.4 L${k * 4} 1.4Z`, '#5a606c') + R(k > 0 ? 9 : -11.4, -3.4, 2.4, 6.8, '#4a505a')).join('')
    + C(0, 0, 6.4, '#6a707c') + C(0, 0, 6.4, 'none', 'stroke="#2a2e36" stroke-width=".6"') + C(-1.6, -1.8, 2.4, '#9aa0ac', 'opacity=".5"')
    + E(0, 0.4, 5, 4.6, '#3a3e48') + R(-4.4, -1.2, 8.8, 2.4, '#2a2e36') + [-2.4, 2.4].map((ex) => `<g ${glow('#ff6a4a', 2.4)}>${E(ex, 0, 1.6, 1.4, '#ff7a5a')}${E(ex, 0, 0.8, 0.6, '#ffe0c8')}</g>`).join('')
    + L(-5, -4, 5, -4, '#2a2e36', 0.3) + L(-5, 4, 5, 4, '#2a2e36', 0.3));
  const tieRear = (x, y, s) => T(x, y, s, [-1, 1].map((k) => P(`M${k * 9} -14 L${k * 12} -7 L${k * 12} 7 L${k * 9} 14 L${k * 7} 7 L${k * 7} -7Z`, '#1a1d24') + P(`M${k * 9} -14 L${k * 12} -7 L${k * 12} 7 L${k * 9} 14`, 'none', 'stroke="#8a929e" stroke-width=".7"')
      + L(k * 7, 0, k * 12, 0, '#4a5262', 0.3) + L(k * 9, -14, k * 9, 14, '#4a5262', 0.3) + P(`M${k * 3.6} -1 L${k * 8} -1.4 L${k * 8} 1.4 L${k * 3.6} 1Z`, '#5a606c')).join('')
    + C(0, 0, 4.4, '#5a606c') + C(0, 0, 3, '#3a3e48') + `<g ${glow('#ff6a4a', 2)}>${C(-1.2, 0, 0.9, '#ff7a5a')}${C(1.2, 0, 0.9, '#ff7a5a')}</g>`);
  const xwingRear = (x, y, s) => T(x, y, s, [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([kx, ky]) => L(0, 0, kx * 12, ky * 7, '#c8ccd4', 1.4) + C(kx * 5, ky * 3, 1.3, '#9aa0aa') + `<g ${glow('#ff6a5a', 1.6)}>${C(kx * 5, ky * 3, 0.7, '#ffb0a0')}</g>` + L(kx * 12, ky * 7, kx * 15, ky * 7, '#8a8f96', 0.5)).join('') + C(0, 0, 2.6, '#d8dce0') + R(-1.8, -0.6, 3.6, 1.2, '#c84a3a'));
  // The Death Star trench seen from inside, vanishing at the far end: tiered walls packed with panels, lit ports,
  // pipes and ledges; a floor channel with conduits; turbolaser towers on both rims firing where their barrels point.
  S.trench_f = () => { const rr = rnd(97); const RIM0 = 6; const VX0 = 74; const VX1 = 86; const VY0 = 32; const VY1 = 44; const FL0 = 96;
    const lw = (f, v) => { const yT = RIM0 + (VY0 - RIM0) * f; const yB = FL0 + (VY1 - FL0) * f; return [VX0 * f, yT + (yB - yT) * v]; };
    const rw = (f, v) => { const [xx, yy] = lw(f, v); return [160 - xx, yy]; };
    const fl = (f, u) => { const xl = VX0 * f; const xr = 160 - VX0 * f; return [xl + (xr - xl) * u, FL0 + (VY1 - FL0) * f]; };
    const q = (fn, f0, f1, a0, a1, c, ex = '') => { const p = [fn(f0, a0), fn(f1, a0), fn(f1, a1), fn(f0, a1)]; return P('M' + p.map(([a, b]) => `${a.toFixed(2)} ${b.toFixed(2)}`).join(' L') + 'Z', c, ex); };
    const F = Array.from({ length: 19 }, (_, i) => 1 - 1 / (1 + i * 0.42));
    let g = bg([[0, '#010204'], [1, '#05070c']], 160, 40) + starsIn(53, 50, 160, 34, 0.9);
    // walls and floor base
    g += P(`M0 ${RIM0} L${VX0} ${VY0} L${VX0} ${VY1} L0 ${FL0}Z`, '#4a505a') + P(`M160 ${RIM0} L${VX1} ${VY0} L${VX1} ${VY1} L160 ${FL0}Z`, '#3a3f48') + P(`M0 ${FL0} L${VX0} ${VY1} L${VX1} ${VY1} L160 ${FL0}Z`, '#2a2e36');
    g += R(VX0, VY0, VX1 - VX0, VY1 - VY0, '#0a0c10') + C(80, 41, 0.8, '#ffb43a', glow('#ffb43a', 1.4));
    for (let i = 0; i < F.length - 1; i++) { const f0 = F[i]; const f1 = F[i + 1];
      for (const [fn, dark] of [[lw, 0], [rw, 1]]) {
        g += q(fn, f0, f1, 0, 1, i % 2 ? (dark ? '#363a42' : '#464c56') : (dark ? '#3e434c' : '#525862'));
        // ledges, tiers and panels
        g += q(fn, f0, f1, 0.18, 0.22, dark ? '#262a32' : '#2e333c') + q(fn, f0, f1, 0.5, 0.53, dark ? '#262a32' : '#2e333c') + q(fn, f0, f1, 0.78, 0.8, '#22262c');
        for (let k = 0; k < 5; k++) { const a = 0.24 + rr() * 0.5; const h = 0.04 + rr() * 0.12; const s0 = f0 + (f1 - f0) * rr() * 0.4; const s1 = s0 + (f1 - f0) * (0.2 + rr() * 0.4);
          g += q(fn, s0, Math.min(s1, f1), a, a + h, rr() > 0.5 ? (dark ? '#2e323a' : '#5e646e') : (dark ? '#42464e' : '#3a4048')); }
        // lit ports
        for (let k = 0; k < 3; k++) { const a = 0.06 + rr() * 0.7; const s0 = f0 + (f1 - f0) * rr() * 0.7; g += q(fn, s0, s0 + (f1 - f0) * 0.12, a, a + 0.02, rr() > 0.3 ? '#ffe6a8' : '#9ad0ff', 'opacity=".85"'); }
        // pipes along the wall
        g += q(fn, f0, f1, 0.62, 0.635, '#6a707a') + q(fn, f0, f1, 0.66, 0.672, '#5a606a') + q(fn, f0, f1, 0.9, 0.915, '#5a606a');
        const [ax, ay] = fn(f0, 0); const [bx, by] = fn(f0, 1); g += L(ax, ay, bx, by, '#1e2228', 0.3 * (1 - f0) + 0.08);
      }
      // floor: panels, a central channel with conduits, cross ribs and lights
      g += q(fl, f0, f1, 0.42, 0.58, '#16181e') + q(fl, f0, f1, 0.45, 0.47, '#4a505a') + q(fl, f0, f1, 0.53, 0.55, '#4a505a') + q(fl, f0, f1, 0.495, 0.505, '#ffb43a', 'opacity=".35"');
      g += q(fl, f0, f0 + (f1 - f0) * 0.12, 0, 0.42, '#22262c') + q(fl, f0, f0 + (f1 - f0) * 0.12, 0.58, 1, '#22262c');
      for (let k = 0; k < 3; k++) { const u = rr() > 0.5 ? 0.06 + rr() * 0.3 : 0.62 + rr() * 0.3; const s0 = f0 + (f1 - f0) * rr() * 0.5; g += q(fl, s0, s0 + (f1 - f0) * 0.3, u, u + 0.06 + rr() * 0.06, rr() > 0.5 ? '#343840' : '#1e2228'); }
      if (i % 2 === 0) g += q(fl, f0, f0 + (f1 - f0) * 0.06, 0.2, 0.24, '#ff4a3a', 'opacity=".7"') + q(fl, f0, f0 + (f1 - f0) * 0.06, 0.76, 0.8, '#ff4a3a', 'opacity=".7"');
    }
    // rim edges
    g += L(0, RIM0, VX0, VY0, '#8a909c', 0.6) + L(160, RIM0, VX1, VY0, '#6a707c', 0.6);
    // turbolaser towers on both rims, barrels on their targets
    g += tower(14, 9, 1.1, 60, 60) + tower(146, 9, 1.1, 96, 62) + tower(40, 19, 0.7, 88, 50) + tower(124, 18, 0.7, 72, 55) + tower(60, 27, 0.45, 84, 46);
    // the ships: an X-wing running ahead, Vader's TIE Advanced and two wingmen closing in, more TIEs dropping in from above
    g += xwingRear(80, 44, 0.32) + xwingRear(84, 41, 0.2);
    g += bolt(70, 66, 79, 46, '#4aff7a', 0.4) + bolt(90, 66, 82, 46, '#4aff7a', 0.4);
    g += tieAdvRear(80, 66, 0.95) + tieRear(58, 74, 0.8) + tieRear(104, 76, 0.85) + tieRear(70, 52, 0.4) + tieRear(94, 50, 0.38) + tieRear(14, 30, 0.45) + tieRear(150, 34, 0.4);
    return g; };
  // The superlaser control room: ceiling beams and light strips, walls of panels and indicator banks, the green
  // tributary beam shaft, the targeting screen on Alderaan, consoles with gunners at the levers, side desks with terminals.
  S.trench_g = () => { let g = bg([[0, '#07090c'], [1, '#0c0f14']], 160, 90);
    g += R(0, 0, 160, 8, '#0a0c10') + Array.from({ length: 9 }, (_, i) => P(`M${i * 20 - 4} 0 L${i * 20 + 4} 0 L${i * 20 + 2} 8 L${i * 20 - 2} 8Z`, '#1a1e24')).join('') + [2.4, 5.6].map((yy) => R(0, yy, 160, 0.6, '#dce4ee', 'opacity=".35"')).join('');
    // wall panels, two tiers, with indicator banks
    g += Array.from({ length: 16 }, (_, i) => { const px = i * 10; return R(px + 0.4, 9, 9.2, 15, '#1a1e24', 'stroke="#0a0c10" stroke-width=".4"') + R(px + 0.4, 25, 9.2, 15, '#161a20', 'stroke="#0a0c10" stroke-width=".4"')
      + Array.from({ length: 4 }, (_, k) => R(px + 1.6, 11 + k * 3.2, 2.4, 1, ['#ff4a4a', '#4aff7a', '#ffd23f', '#4a8aff'][(i + k) % 4], 'opacity=".75"') + R(px + 4.6, 11 + k * 3.2, 4, 1, '#2a2e36')).join('')
      + R(px + 1.4, 27, 7.2, 4, '#0a1a10') + R(px + 2, 28, 5, 0.5, '#4aff7a', 'opacity=".7"') + R(px + 2, 29.2, 3, 0.5, '#4aff7a', 'opacity=".5"') + Array.from({ length: 4 }, (_, k) => C(px + 2 + k * 2, 34, 0.5, '#e8e8f0', 'opacity=".6"')).join('') + R(px + 1.4, 36, 7.2, 2, '#2a2e36'); }).join('');
    g += R(0, 24, 160, 1, '#3a3e48') + R(0, 40, 160, 1.6, '#4a505c');
    // tributary beam shaft in the centre
    g += P('M62 8 H98 L94 46 H66Z', '#040806') + `<g ${glow('#4aff7a', 5)}>${[[66, 8, 78, 46], [80, 8, 80, 46], [94, 8, 82, 46]].map(([a, b, c, d]) => L(a, b, c, d, '#4aff7a', 2) + L(a, b, c, d, '#e8ffe8', 0.6)).join('')}</g>`
      + E(80, 46, 18, 3, '#4aff7a', 'opacity=".25"') + P('M62 8 H98 L94 46 H66Z', 'none', 'stroke="#4a505c" stroke-width="1.2"') + [18, 28, 38].map((yy) => L(62 + (yy - 8) * 0.105, yy, 98 - (yy - 8) * 0.105, yy, '#2a3a2e', 0.4)).join('');
    // targeting screens: Alderaan in the reticle
    g += [[30, 30], [130, 30]].map(([sx, sy], n) => R(sx - 11, sy - 8, 22, 14, '#04100a', 'stroke="#5a606c" stroke-width=".8"') + C(sx, sy - 1, 4.4, n ? '#0a2a14' : '#3a6a9a') + (n ? '' : P(`M${sx - 2} ${sy - 2} q2 -2 4 0 q-1 2 -3 2Z`, '#5a8a4a')) + C(sx, sy - 1, 6, 'none', 'stroke="#4aff7a" stroke-width=".4"') + L(sx - 10, sy - 1, sx + 10, sy - 1, '#4aff7a', 0.25) + L(sx, sy - 7, sx, sy + 5, '#4aff7a', 0.25) + R(sx - 10, sy + 3.6, 6, 0.8, '#4aff7a', 'opacity=".8"') + (n ? Array.from({ length: 5 }, (_, k) => R(sx - 8 + k * 3.4, sy + 2 - k * 1.2, 2, 1 + k * 1.2, '#4aff7a', 'opacity=".6"')).join('') : '')).join('');
    // floor grating with reflections
    g += R(0, 46, 160, 44, '#121418') + Array.from({ length: 13 }, (_, i) => L(80 + (i - 6) * 10, 46, 80 + (i - 6) * 40, 90, '#1e2228', 0.4)).join('') + [50, 56, 64, 76].map((yy) => L(0, yy, 160, yy, '#1e2228', 0.4)).join('') + P('M66 46 H94 L104 70 H56Z', '#4aff7a', 'opacity=".05"');
    // side desks with terminals and seated officers' chairs
    g += [[2, 1], [126, -1]].map(([dx]) => R(dx, 54, 32, 3, '#3a3e48') + R(dx + 1, 57, 30, 10, '#22262c') + R(dx + 2, 58, 6, 8, '#1a1d22') + R(dx + 24, 58, 6, 8, '#1a1d22')
      + [4, 14, 24].map((mx) => R(dx + mx, 46, 7, 7.4, '#2a2e36') + R(dx + mx + 0.6, 46.6, 5.8, 5, '#06140c') + R(dx + mx + 1, 47.4, 4, 0.5, '#4aff7a', 'opacity=".8"') + R(dx + mx + 1, 48.6, 2.6, 0.5, '#ffd23f', 'opacity=".7"') + R(dx + mx + 1, 49.8, 3.4, 0.5, '#4aff7a', 'opacity=".6"') + R(dx + mx + 3, 53.4, 1, 0.8, '#3a3e48')).join('')
      + Array.from({ length: 14 }, (_, k) => R(dx + 1 + k * 2.2, 54.6, 1.4, 0.6, ['#ff4a4a', '#4aff7a', '#e8e8f0'][k % 3], 'opacity=".7"')).join('')).join('');
    // the main firing consoles, gunners standing at the levers
    g += gunner(58, 52, 0.62) + gunner(80, 50, 0.7) + gunner(102, 52, 0.62) + gunner(30, 60, 0.7) + gunner(130, 60, 0.7);
    g += consoleDS(44, 62, 72, 3, { levers: [48, 69, 91, 112] }) + consoleDS(16, 70, 30, 7, { levers: [19, 41] }) + consoleDS(114, 70, 30, 11, { levers: [119, 141] });
    g += R(0, 86, 160, 4, '#0a0c10');
    return g; };
  for (const k of ['r27_gunchief', 'r27_gunner', 'r27_turret']) if (root.Art && root.Art.addArt) root.Art.addArt('char', k, CARD[k]);
  // ---------- Round 3 (Dec 7 review) ----------
  // The Imperial Light Cruiser (The Mandalorian): a dagger-shaped destroyer, three-quarter view from above, bow to the left.
  // A long arrowhead top deck with its centre ridge, a sloped flank with port rows and the lit ventral hangar,
  // a heavy two-tier stern block, the command tower with its sensor mast, four big engines.
  const ilc3 = (x, y, s) => { let g = '';
    g += P('M-64 9 L46 -8 L52 -4 L52 4 L-60 14Z', '#3a404a') + P('M-64 9 L46 -8 L52 -4 L-56 12Z', '#535a66');
    g += P('M-64 9 L34 -22 L46 -8Z', '#b4bcc8') + P('M-64 9 L34 -22 L26 -19 L-58 8Z', '#d6dce4') + P('M-64 9 L46 -8 L38 -10 L-56 9.4Z', '#98a0ae');
    g += L(-62, 8.8, 40, -15, '#c8d0da', 0.4) + L(-56, 9.6, 44, -9.6, '#7a8290', 0.25);
    g += Array.from({ length: 11 }, (_, i) => L(-56 + i * 9, 8.2 - i * 2.7, -52 + i * 9.2, 9.6 - i * 1.6, '#8a92a0', 0.18)).join('');
    g += greebles(-56, 8, 30, -18.4, 70, 61, '#c4cad4', '#8a929e') + greebles(-54, 9.8, 40, -8.8, 50, 67, '#a8b0bc', '#727a88');
    g += Array.from({ length: 10 }, (_, i) => { const tx = -50 + i * 9; const ty = 8.2 - i * 1.6; return E(tx, ty, 1.2, 0.55, '#6a7280') + L(tx + 0.3, ty - 0.3, tx + 2.4, ty - 1, '#3a404a', 0.3); }).join('');
    g += Array.from({ length: 8 }, (_, i) => { const tx = -44 + i * 9; const ty = 3 - i * 2.8; return E(tx, ty, 1, 0.45, '#8a929e') + L(tx + 0.3, ty - 0.2, tx + 2, ty - 0.8, '#4a505a', 0.25); }).join('');
    g += windows(-56, 12.4, 50, 1.6, 40, '#ffe6a8', 0.9, 0.4, 0.85) + windows(-50, 13.2, 50, 3.4, 30, '#ffd27a', 0.7, 0.3, 0.55);
    g += P('M-16 6.4 L8 3 L8 5.2 L-16 8.6Z', '#140c06') + P('M-15.4 6.8 L7.4 3.5 L7.4 4.6 L-15.4 8Z', '#ffcf8a', 'opacity=".6"');
    const blk = (x1, y1, w, h, top, side) => P(`M${x1} ${y1} L${x1 + w} ${y1 - w * 0.22} L${x1 + w} ${y1 - w * 0.22 - h} L${x1} ${y1 - h}Z`, side) + P(`M${x1} ${y1 - h} L${x1 + w} ${y1 - w * 0.22 - h} L${x1 + w + 5} ${y1 - w * 0.22 - h + 1.6} L${x1 + 5} ${y1 - h + 1.6}Z`, top) + windows(x1 + 1, y1 - h * 0.45, x1 + w - 1, y1 - w * 0.22 - h * 0.45, Math.round(w / 2.2), '#ffe6a8', 0.7, 0.35, 0.8);
    g += blk(10, -4, 38, 4, '#c8ced8', '#6e7682') + blk(18, -9, 28, 4, '#d4dae2', '#646c78') + blk(26, -14, 18, 3, '#dce2ea', '#5e6672');
    g += P('M33 -17.6 L41 -19.4 L42 -27 L34 -25.2Z', '#8a929e') + P('M41 -19.4 L44 -19 L45 -26.6 L42 -27Z', '#5e6672');
    g += P('M29 -26.4 L48 -30.6 L51 -29.6 L32 -25.4Z', '#e4e8ee') + P('M32 -25.4 L51 -29.6 L51 -27.4 L32 -23.2Z', '#9aa2ae') + windows(32.6, -24.2, 50.4, -28.2, 14, '#8fd0ff', 0.8, 0.45, 0.95) + P('M29 -26.4 L32 -25.4 L32 -23.2 L29 -24.2Z', '#6e7682');
    g += L(44, -30, 44, -36, '#9aa2ae', 0.5) + L(42.6, -33.4, 45.4, -34, '#9aa2ae', 0.35) + C(44, -36.4, 0.5, '#ff3a3a') + E(37, -29, 1.8, 0.6, '#b4bcc8');
    g += P('M46 -8 L56 -7 L56 5 L52 4Z', '#2e333c') + [[56, -5], [56, -1], [56, 3]].map(([ex, ey]) => E(ex, ey, 1.2, 1.7, '#14171c') + `<g ${glow('#8fd0ff', 3)}>${E(ex + 0.3, ey, 0.9, 1.3, '#8fd0ff')}${E(ex + 0.4, ey, 0.4, 0.6, '#fff')}</g>`).join('') + P('M56 -6 L74 -6 L74 4 L56 4Z', '#8fd0ff', 'opacity=".08"');
    g += C(-63.4, 9, 0.45, '#ff3a3a') + C(34, -22, 0.4, '#ff3a3a') + C(-30, 12.6, 0.35, '#ff3a3a');
    return T(x, y, s, g); };
  // A mouse droid (MSE-6): a low black box on little wheels, ridged top, a sensor light, scurrying.
  const mouseDroid = (x, y, s, f = 1) => T(x, y, s, `<g transform="scale(${f} 1)">` + E(0, 0.6, 4.6, 0.7, '#000', 'opacity=".4"') + P('M-4 -0.6 L-4 -3.4 L-2.6 -4.6 L3.4 -4.6 L4.2 -3 L4.2 -0.6Z', '#16181d') + P('M-2.6 -4.6 L3.4 -4.6 L4.2 -3 L-3.2 -3Z', '#2a2d34')
    + [-1.6, 0, 1.6].map((k) => L(k, -4.4, k + 0.3, -3.2, '#3a3e46', 0.3)).join('') + R(2.6, -2.6, 1.2, 0.8, '#3a3e46') + C(3.6, -2.2, 0.35, '#ff3a3a') + [-2.6, 0, 2.6].map((k) => C(k, -0.2, 0.7, '#0a0b0e')).join('') + L(-4, -2, -5.6, -1.6, '#2a2d34', 0.3) + '</g>');
  CARD.r27_cruiser = () => bg([[0, '#04060e'], [1, '#0a1226']]) + nebula([[30, 20, 30, 12, '#2a4a8a', 0.14]]) + starsIn(11, 60, 100, 100)
    + world(86, 94, 40, TYTHON) + ilc3(48, 50, 0.7) + gameShip('tie', 16, 20, 0.12) + gameShip('tie', 25, 13, 0.09) + gameShip('tieint', 84, 22, 0.1);
  S.gideon_f = () => bg([[0, '#02030a'], [1, '#070a1c']], 160, 90) + nebula([[40, 18, 60, 18, '#2a4a8a', 0.12], [130, 10, 40, 12, '#4a2a6a', 0.1]]) + starsIn(7, 130, 160, 90)
    + world(134, 82, 50, TYTHON) + ilc3(148, 18, 0.2) + ilc3(70, 48, 0.92)
    + [[16, 14, 0.13], [28, 8, 0.1], [36, 20, 0.09], [118, 12, 0.11], [130, 26, 0.09], [110, 70, 0.12]].map(([px, py, k], i) => gameShip(i % 3 === 2 ? 'tieint' : 'tie', px, py, k)).join('')
    + bolt(24, 10, 40, 22, '#4aff7a', 0.5) + bolt(114, 16, 98, 28, '#4aff7a', 0.5) + bolt(70 - 32 * 0.92, 48 + 6.2 * 0.92, 20, 70, '#ff3a3a', 0.6) + bolt(70 - 14 * 0.92, 48 + 3 * 0.92, 8, 60, '#ff3a3a', 0.6);
  // Thrawn's fleet: the Chimaera drawn whole (the card's ship), domes on the tower, bolts from its own batteries.
  S.thrawn_f = () => { const sx = 84, sy = 46, k = 0.8; const gun = (i) => [sx + (-54 + i * 9.4) * k, sy + (13.4 - i * 2.06) * k];
    return bg([[0, '#02030a'], [1, '#060a18']], 160, 90) + nebula([[110, 18, 54, 18, '#2a3a8a', 0.12], [30, 14, 30, 10, '#3a2a6a', 0.08]]) + starsIn(13, 140, 160, 90)
      + world(20, 86, 44, LOTHAL) + C(150, 10, 5, '#d8d0c0') + C(148.6, 9.4, 5, '#060a18', 'opacity=".4"')
      + isd2(138, 72, 0.16) + isd2(52, 12, 0.12)
      + isd2(sx, sy, k)
      + [[40, 22, 0.12], [50, 14, 0.1], [146, 54, 0.11], [134, 62, 0.1], [152, 44, 0.08]].map(([px, py, kk]) => gameShip('tiedefender', px, py, kk)).join('') + gameShip('tie', 66, 74, 0.1) + gameShip('tiebomber', 80, 80, 0.1)
      + [[1, 20, 64], [3, 34, 70], [5, 46, 78], [8, 112, 84]].map(([i, tx, ty]) => { const [gx, gy] = gun(i); return bolt(gx, gy, tx, ty, '#4aff7a', 0.5); }).join('')
      + bolt(44, 26, 58, 34, '#ff3a3a', 0.45) + bolt(140, 58, 124, 50, '#ff3a3a', 0.45); };
  // The Malevolence (The Clone Wars): Subjugator-class heavy cruiser, three-quarter view from the side, bow to the right.
  // A long armoured hull with a dorsal spine, the blunt split bow, two colossal ion pulse cannon sponsons along the
  // flanks with their great ringed emitters glowing, the command tower near the stern, and the engine banks.
  const malev3 = (x, y, s) => { let g = '';
    const [hg, hgd] = LG([[0, '#8a86a0'], [0.5, '#5a566c'], [1, '#2e2a3a']], 0, 0, 0, 1);
    g += hgd;
    // far-side sponson behind the hull
    g += P('M-30 -6 C-24 -16 20 -20 50 -16 C58 -15 60 -12 58 -9 L-26 -4Z', '#3a3648') + E(56, -12.4, 3, 4.4, '#22202c') + `<g ${glow('#7ad8ff', 3)}>${E(56.4, -12.4, 1.8, 3, '#7ad8ff', 'opacity=".85"')}</g>`;
    // main hull and spine
    g += P('M-76 -4 C-40 -9 20 -10 52 -8 C60 -7.6 66 -6 70 -3 L74 0 L70 4 L66 8 C40 10 -30 10 -76 8Z', hg);
    g += P('M-70 -6 L44 -9.4 L46 -7.6 L-70 -4Z', '#a6a2bc') + P('M-60 -7 L30 -9.8 L28 -12 L-56 -9.6Z', '#6e6a84') + Array.from({ length: 12 }, (_, i) => R(-54 + i * 7, -10.6 + i * 0.2, 3, 1.4, '#5a566e')).join('');
    g += Array.from({ length: 18 }, (_, i) => L(-70 + i * 7.6, -7 + i * 0.1, -70 + i * 7.6, 8.6, '#46425a', 0.22)).join('') + L(-76, 1.6, 70, 2.4, '#46425a', 0.3);
    // split bow: upper and lower jaws with the dark gap
    g += P('M60 -7 L76 -2 L72 0 L60 -2Z', '#9a96b0') + P('M60 4 L74 3 L70 7 L60 8Z', '#46425a') + P('M60 -2 L72 0 L74 3 L60 4Z', '#14121c') + C(75.6, -2, 0.45, '#ff4a4a');
    // dull red markings
    g += [[-58, -5], [-26, -6], [14, -7]].map(([mx, my]) => P(`M${mx} ${my} l12 -0.4 l0 1.4 l-12 0.4Z`, '#7a2a34')).join('') + R(-66, 4.4, 30, 1.6, '#2a3a5a') + R(-6, 5.2, 40, 1.6, '#2a3a5a');
    g += windows(-70, -1.6, 58, -0.4, 52, '#ffd27a', 0.8, 0.4, 0.85) + windows(-66, 3, 52, 3.8, 40, '#ff9ac8', 0.7, 0.35, 0.6);
    g += greebles(-66, -8.6, 40, -10, 40, 47, '#a6a2bc', '#6a667e');
    // near-side ion cannon sponson: a long armoured pod slung along the flank, the great emitter at its bow end
    g += P('M-34 6 C-28 18 10 22 44 20 C52 19.6 56 17 56 12 L54 6Z', '#4a465c') + P('M-34 6 C-30 10 10 12 54 8 L54 6Z', '#6a667e')
      + Array.from({ length: 9 }, (_, i) => L(-26 + i * 9, 8 + Math.sin(i / 2) * 0.3, -24 + i * 9, 19.6 - Math.abs(i - 4) * 0.5, '#36324a', 0.3)).join('')
      + [[-18, 14], [2, 16], [22, 16]].map(([px, py]) => R(px, py, 10, 1.4, '#7a2a34')).join('') + windows(-24, 12, 46, 13, 20, '#ffd27a', 0.6, 0.3, 0.5)
      + E(56, 13, 5.2, 8.4, '#22202c') + E(56.6, 13, 4.4, 7.4, '#3a3648') + E(57, 13, 3.4, 6, 'none', 'stroke="#6a667e" stroke-width=".6"')
      + Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return L(57 + Math.cos(a) * 2.6, 13 + Math.sin(a) * 4.6, 57 + Math.cos(a) * 4.2, 13 + Math.sin(a) * 7.2, '#5a566e', 0.35); }).join('')
      + `<g ${glow('#7ad8ff', 4)}>${E(57.4, 13, 2.4, 4.4, '#7ad8ff', 'opacity=".9"')}${E(57.6, 13, 1, 2, '#e8fbff')}</g>` + E(64, 13, 10, 10, '#7ad8ff', 'opacity=".07"');
    // command tower near the stern
    g += P('M-52 -9 L-48 -22 L-34 -22 L-30 -9Z', '#5a566e') + P('M-52 -9 L-48 -22 L-44 -22 L-46 -9Z', '#7a7690') + P('M-50 -22 L-31 -22 L-28 -26 L-47 -27Z', '#8a86a0')
      + P('M-47 -26 L-29 -25.6 L-30 -24 L-47 -24.2Z', '#14121c') + windows(-46, -25.1, -31, -24.9, 10, '#ffb86a', 0.9, 0.45, 0.95) + L(-40, -27, -40, -32, '#8a86a0', 0.35) + C(-40, -32.4, 0.5, '#ff4a6a') + windows(-48, -16, -33, -16, 8, '#ffd27a', 0.6, 0.3, 0.7);
    // stern engine banks
    g += P('M-76 -4 L-82 -3 L-82 7 L-76 8Z', '#2e2a3a') + [[-82, -1], [-82, 2.4], [-82, 5.6]].map(([ex, ey]) => E(ex, ey, 1.1, 1.5, '#14121c') + `<g ${glow('#8fc8ff', 3)}>${E(ex - 0.3, ey, 0.8, 1.1, '#9ad0ff')}${E(ex - 0.4, ey, 0.3, 0.5, '#fff')}</g>`).join('')
      + P('M-82 -3 L-100 -4 L-100 9 L-82 7Z', '#8fc8ff', 'opacity=".08"') + E(-36, 16, 2, 3, '#14121c') + `<g ${glow('#8fc8ff', 2)}>${E(-36.4, 16, 1.2, 2, '#9ad0ff')}</g>`;
    return T(x, y, s, g); };
  // A vulture droid in flight mode (the round-1 look, more detailed): a long tan body with its orange sensor eye,
  // two wing-legs angled up and two down, each ending in its blaster cannon, engine glow at the tail.
  const vulture3 = (x, y, s, a = 0) => rot(a, x, y, T(x, y, s, E(-4.6, 0, 1.4, 0.8, '#ff8a3a', `opacity=".5" ${glow('#ff8a3a', 1.4)}`)
    + P('M-6 -1.2 L-4 -2 L4 -1.6 L6.6 0 L4 1.6 L-4 2 L-6 1.2Z', '#b0a282') + P('M-6 -1.2 L-4 -2 L4 -1.6 L6.6 0 L-5 0Z', '#d0c2a0') + L(-4, -0.2, 5, -0.1, '#8a7a5a', 0.2) + R(-1.2, -1.8, 2.4, 3.6, '#8a7a5a', 'opacity=".5"')
    + [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([kx, ky]) => P(`M${kx * 1.2} ${ky * 1.4} L${kx * 5} ${ky * 5.6} L${kx * 6.6} ${ky * 6} L${kx * 2.4} ${ky * 1.2}Z`, ky < 0 ? '#c0b292' : '#9a8c6c') + L(kx * 5.8, ky * 5.8, kx * 7.6, ky * 6.2, '#4a3e2a', 0.4) + L(kx * 2.4, ky * 2.6, kx * 4.6, ky * 5, '#7a6a4a', 0.2)).join('')
    + C(5.2, 0, 0.8, '#3a2e1e') + C(5.4, 0, 0.5, '#ff8a3a', glow('#ff8a3a', 1.2)) + C(-6.4, 0, 0.6, '#ffb46a', glow('#ffb46a', 1.4))));
  CARD.r27_malevolence = () => rbg([[0, '#6a2aa8'], [0.45, '#2a0a4a'], [1, '#080214']], 100, 100, 0.75, 0.25, 0.9) + nebula([[70, 20, 26, 12, '#c86aff', 0.14]]) + starsIn(23, 50, 100, 100)
    + strands([['M74 4 Q86 18 70 30 T80 52', 0.9, 0.45]], '#d08aff') + malev3(50, 54, 0.6) + vulture3(16, 22, 1.4, -10) + vulture3(28, 14, 1.1, -14) + vulture3(86, 82, 1.2, 8) + vulture3(78, 88, 0.9, 6);
  S.malev_f = () => rbg([[0, '#5a1a8a'], [0.5, '#1e0838'], [1, '#05020c']], 160, 90, 0.72, 0.3, 0.85) + nebula([[120, 22, 44, 18, '#c86aff', 0.14], [30, 72, 44, 14, '#6a2aa8', 0.16]]) + starsIn(19, 90, 160, 90)
    + strands([['M122 0 Q134 18 114 34 T122 58', 1.3, 0.35], ['M30 62 Q46 72 40 90', 1, 0.3], ['M148 40 Q138 50 152 66', 0.8, 0.35]], '#d08aff')
    + [[118, 4, 112, 20], [126, 30, 132, 46]].map(([a, b, c, d]) => `<g ${glow('#e8c8ff', 2)}>${P(`M${a} ${b} L${(a + c) / 2 + 3} ${(b + d) / 2} L${c} ${d}`, 'none', 'stroke="#f4e8ff" stroke-width=".5"')}</g>`).join('')
    + venator(146, 12, 0.7) + venator(152, 22, 0.45)
    + malev3(82, 54, 0.72)
    + [[16, 18, 1.4, -8], [28, 26, 1.2, -12], [12, 34, 1, -6], [40, 14, 1, -16], [136, 72, 1.3, 8], [124, 80, 1.1, 6], [110, 18, 1, -4], [146, 82, 0.9, 10]].map(([px, py, k, a]) => vulture3(px, py, k, a)).join('')
    + bolt(140, 16, 122, 30, '#4a8aff', 0.5) + bolt(30, 28, 46, 38, '#ff5a3a', 0.5) + bolt(122, 78, 104, 64, '#ff5a3a', 0.5);
  for (const k of ['r27_cruiser', 'r27_malevolence']) if (root.Art && root.Art.addArt) root.Art.addArt('char', k, CARD[k]);
  // Grievous's bridge, more crew: standing droids with both arms, legs and backpacks; more wall and floor detail.
  const droidStand = (x, y, s, f = 1) => T(x, y, s, `<g transform="scale(${f} 1)">` + E(0, 0.4, 3.4, 0.7, '#000', 'opacity=".4"')
    + R(-1.6, -6, 1.2, 6, '#7a7664') + R(0.4, -6, 1.2, 6, '#7a7664') + R(-2, -0.6, 1.8, 0.8, '#5a5646') + R(0.2, -0.6, 1.8, 0.8, '#5a5646')
    + R(-2, -12, 4, 6, '#8a8672') + R(-1.4, -11, 2.8, 1.6, '#6a6656') + R(-3, -11.6, 1, 3.6, '#5a5646')
    + L(-2, -11, -3.4, -7, '#7a7664', 0.6) + L(2, -11, 3.6, -7.4, '#7a7664', 0.6) + C(-3.4, -6.8, 0.45, '#5a5646') + C(3.6, -7.2, 0.45, '#5a5646')
    + R(-0.5, -13.2, 1, 1.2, '#6a6656') + E(0.4, -15, 1.4, 2, '#9a9682') + E(1.2, -15.2, 0.5, 0.45, '#ffb43a') + '</g>');
  S.malev_g = ((base) => () => base()
    // bulkhead detail: conduits, vents, amber status strips
    + [[2, 22], [138, 22]].map(([wx]) => [0, 1, 2].map((k) => L(wx + 3 + k * 6, 30, wx + 3 + k * 6, 42, '#3a2e48', 0.8)).join('') + R(wx + 1, 34, 18, 4, '#1a1424') + Array.from({ length: 6 }, (_, k) => R(wx + 2 + k * 3, 35, 2, 2, '#2a2236')).join('') + R(wx + 1, 39.6, 18, 0.6, '#ffb43a', 'opacity=".5"')).join('')
    + R(20, 0, 120, 3, '#2a2236') + [30, 50, 70, 90, 110, 130].map((cx) => R(cx - 3, 0.6, 6, 1.4, '#ffb43a', 'opacity=".35"')).join('')
    // floor: the walkway grating, rivet rows, amber guide lights
    + [66, 74, 82].map((fy) => R(58 - (fy - 44) * 0.3, fy, 44 + (fy - 44) * 0.6, 2.4, '#1a1622', 'opacity=".9"') + Array.from({ length: 10 }, (_, k) => L(58 - (fy - 44) * 0.3 + (k + 0.5) * (44 + (fy - 44) * 0.6) / 10, fy, 58 - (fy - 44) * 0.3 + (k + 0.5) * (44 + (fy - 44) * 0.6) / 10, fy + 2.4, '#342a40', 0.3)).join('')).join('')
    + Array.from({ length: 7 }, (_, k) => C(55 - k * 2.2, 48 + k * 6, 0.5, '#ffb43a', 'opacity=".7"') + C(105 + k * 2.2, 48 + k * 6, 0.5, '#ffb43a', 'opacity=".7"')).join('')
    + [[2, 50], [140, 50]].map(([fx, fy]) => R(fx, fy, 18, 3, '#14101a') + Array.from({ length: 6 }, (_, k) => L(fx + 1.5 + k * 3, fy, fx + 1.5 + k * 3, fy + 3, '#2a2236', 0.3)).join('')).join('')
    // more droids: crew walking the bridge and standing watch at the window
    + droidStand(50, 54, 0.75) + droidStand(110, 54, 0.75, -1) + droidStand(66, 86, 0.95) + droidStand(96, 88, 0.95, -1) + droidStand(26, 50, 0.6) + droidStand(134, 50, 0.6, -1) + droidStand(72, 48, 0.55, -1) + droidStand(90, 48, 0.55))(S.malev_g);
  // Jabba's court: Bib Fortuna and Salacious Crumb redrawn.
  // Bib Fortuna: pale Twi'lek, two long head-tails wrapped over his shoulders, dark robe with a high collar, red eyes.
  const bib2 = (x, y, s) => T(x, y, s, E(0, 0.4, 4, 0.8, '#000', 'opacity=".4"')
    + P('M-3.4 0 L-2.6 -9 L-1.6 -11 L1.6 -11 L2.6 -9 L3.4 0Z', '#1e1614') + P('M-2.6 -9 L-1.6 -11 L0 -11 L0 0 L-3.4 0Z', '#2a201c') + L(0, -10, 0, 0, '#3a2a22', 0.3)
    + P('M-2.4 -10.6 L-3.2 -13 L-1.4 -12 Z M2.4 -10.6 L3.2 -13 L1.4 -12Z', '#3a2a22') + R(-3.6, -6, 1, 4, '#1a1210') + R(2.6, -6, 1, 4, '#1a1210') + C(-3.1, -1.8, 0.5, '#e8dccc') + C(3.1, -1.8, 0.5, '#e8dccc')
    + E(0, -13.6, 1.7, 2.2, '#ece2d4') + E(-0.5, -14.2, 0.35, 0.25, '#c81e1e') + E(0.5, -14.2, 0.35, 0.25, '#c81e1e') + L(-0.6, -12.6, 0.6, -12.6, '#b8a898', 0.2)
    + P('M-1.2 -15.2 C-3.4 -14 -3.6 -10 -2.6 -6 C-2.2 -4.4 -1.8 -4 -1.6 -5 C-2.4 -8 -2.2 -12 -0.6 -14.6Z', '#e2d6c6') + P('M1.2 -15.2 C3.6 -14 4 -10 3.4 -7 C3.2 -5.6 2.8 -5.4 2.6 -6.2 C2.8 -9 2.4 -12.4 0.6 -14.6Z', '#d8ccbc'));
  // Salacious B. Crumb: a small Kowakian monkey-lizard, mottled brown-grey hide and fur tufts, huge floppy ears,
  // long hooked beak, crouched at Jabba's side and cackling.
  const crumb2 = (x, y, s) => T(x, y, s, E(0, 0.3, 3, 0.6, '#000', 'opacity=".35"')
    + P('M-2.4 0 C-3 -2 -2.4 -4.4 0 -4.6 C2.4 -4.4 2.8 -2 2.2 0Z', '#8a6a4e') + P('M-2.4 0 C-3 -2 -2.4 -4.4 0 -4.6 C-1 -3 -1.2 -1.4 -0.6 0Z', '#6a4e38')
    + P('M-2 -0.2 L-3.4 0.4 M2 -0.2 L3.4 0.4', 'none', 'stroke="#6a4e38" stroke-width=".6" stroke-linecap="round"') + P('M-1.6 -3 L-3.2 -1.6 M1.8 -3 L3.2 -4.6', 'none', 'stroke="#7a5a42" stroke-width=".5" stroke-linecap="round"')
    + E(0, -6.4, 1.8, 1.7, '#9a7a5a') + P('M1 -6.8 C3 -7.2 4.6 -6.6 5 -5.6 C4 -5.8 2.6 -5.6 1.2 -5.6Z', '#a88a6a') + P('M1.2 -5.8 C2.6 -5.6 4 -5.6 4.8 -5.4 C4 -4.8 2.4 -4.8 1.2 -5.2Z', '#5a2a1e')
    + P('M-1.2 -7.2 C-4 -9.6 -5.6 -7.4 -4.4 -5.4 C-3.4 -4.6 -2 -5.2 -1.4 -6.2Z', '#b08a6a') + P('M-1.6 -7 C-3.4 -8.4 -4.4 -7.2 -3.8 -6 C-3 -5.6 -2.2 -6 -1.8 -6.4Z', '#d8a8a0', 'opacity=".7"')
    + P('M-0.6 -8 L-1.4 -10 L-0.2 -8.8 L0.2 -10.4 L0.6 -8.6 L1.4 -9.6 L1 -7.8Z', '#e8dcc4') + [[-1.4, -2.6], [1, -3.4], [-0.4, -1.4]].map(([a, b]) => C(a, b, 0.35, '#5a4230')).join('')
    + C(0.6, -6.8, 0.45, '#fff8e0') + C(0.7, -6.8, 0.25, '#1a0a00'));
  // The Scythe (Jedi: Fallen Order): the Second Sister's ship, seen from ahead and below: a long dark central hull
  // with its lit cockpit at the nose and two great crescent wings sweeping back and down, red trim, engines glowing.
  const scythe2 = (x, y, s) => T(x, y, s, [-1, 1].map((k) => P(`M${k * 3} -3 C${k * 14} -6 ${k * 30} -2 ${k * 42} 12 C${k * 34} 8 ${k * 22} 6 ${k * 12} 7 L${k * 3} 6Z`, k < 0 ? '#1c1d24' : '#2a2c34')
      + P(`M${k * 3} -3 C${k * 14} -6 ${k * 30} -2 ${k * 42} 12 C${k * 30} 0 ${k * 16} -2.6 ${k * 3} -1Z`, k < 0 ? '#2e3038' : '#3e404a')
      + Array.from({ length: 6 }, (_, i) => L(k * (8 + i * 5), -3 + i * 1.6, k * (7 + i * 4.4), 5.4 + i * 0.6, '#14151a', 0.3)).join('')
      + P(`M${k * 6} -3.6 C${k * 16} -5.6 ${k * 30} -1.6 ${k * 41} 11`, 'none', `stroke="#ff2a3a" stroke-width=".45" opacity=".8" ${glow('#ff2a3a', 1)}`)
      + C(k * 41.6, 11.6, 0.6, '#ff3a4a', glow('#ff3a4a', 1.4)) + R(k > 0 ? 12 : -16, 4.4, 4, 2.6, '#14151a') + `<g ${glow('#ff5a3a', 2)}>${E(k * 14, 7.2, 1.4, 0.8, '#ff7a4a')}</g>`).join('')
    + P('M0 -16 L4 -4 L3.4 12 L-3.4 12 L-4 -4Z', '#33353e') + P('M0 -16 L-4 -4 L-3.4 12 L0 12Z', '#24262e') + L(0, -14, 0, 11, '#4a4c56', 0.3)
    + P('M-2.2 -10 L2.2 -10 L1.6 -6 L-1.6 -6Z', '#3a0a10') + P('M-1.8 -9.4 L1.8 -9.4 L1.4 -7 L-1.4 -7Z', '#ff3a4a', `opacity=".75" ${glow('#ff3a4a', 1.2)}`)
    + greebles(-3, 8, 3, 0, 8, 81, '#4a4c56', '#1a1b20') + L(0, -16, 0, -20, '#4a4c56', 0.4) + C(0, -20.4, 0.4, '#ff3a4a')
    + `<g ${glow('#ff5a3a', 3)}>${E(-1.6, 12.4, 1.2, 0.7, '#ff7a4a')}${E(1.6, 12.4, 1.2, 0.7, '#ff7a4a')}</g>`);
  CARD.r27_scythe = () => bg([[0, '#04060c'], [1, '#14080e']]) + starsIn(41, 40, 100, 100) + nebula([[30, 70, 40, 14, '#3a1a2a', 0.3]])
    + world(18, 92, 30, { sea1: '#1e2a3e', sea2: '#04060c', land1: '#2a2e3a', land2: '#22252e', land3: '#8a9ab8', rim: '#6a7a9a', seed: 91, lands: 4, clouds: 9 })
    + scythe2(52, 46, 1.05) + gameShip('tieadv', 84, 20, 0.1) + gameShip('tieadv', 16, 18, 0.08);
  S.inq_f = ((base) => () => base().replace(/<g transform="translate\(100 40\) scale\(1\.4\)" >[\s\S]*$/, '') + scythe2(124, 48, 0.55))(S.inq_f);
  // Trench Run: the real Death Star gunner helmet, tall and elongated: a high black dome rising to a crest ridge,
  // flaring into a wide bell brim at the sides and back, the face framed beneath; some wear the dark visor.
  const gunnerHead2 = (x, y, s, o = {}) => T(x, y, s, P('M-13 9 C-13.4 4 -12.4 -3 -10.6 -9 C-8.6 -17 -5 -23 0 -23.6 C5 -23 8.6 -17 10.6 -9 C12.4 -3 13.4 4 13 9 L16 11.4 L-16 11.4Z', '#141419', 'stroke="#4a4a58" stroke-width=".5"')
    + P('M-1.6 -23.4 C-0.8 -24.6 0.8 -24.6 1.6 -23.4 L2 1 L-2 1Z', '#2e2e38') + L(0, -24, 0, 0.6, '#707080', 0.45)
    + P('M-8 -12 C-6 -18 -3.4 -21.4 -1.6 -22.8', 'none', 'stroke="#5a5a6a" stroke-width="1.1" opacity=".8" stroke-linecap="round"')
    + P('M-16 11.4 L-13 9 L-6.2 9 L-6 12.6 Z M16 11.4 L13 9 L6.2 9 L6 12.6Z', '#0c0c10')
    + P('M-5.6 1 L5.6 1 L5.2 10 C4 13 -4 13 -5.2 10Z', o.skin || SKIN) + P('M-5.8 0.6 L5.8 0.6 L5.8 2.6 L-5.8 2.6Z', '#0c0c10')
    + (o.visor ? P('M-5.6 2.4 L5.6 2.4 L5.2 6.4 L-5.2 6.4Z', '#1a1e26') + L(-4.6, 3.2, 3, 3.2, '#5a6a8a', 0.4) : R(-3.6, 4.4, 2.2, 0.7, '#2a1a14') + R(1.4, 4.4, 2.2, 0.7, '#2a1a14'))
    + L(-1, 9.4, 1, 9.4, '#8a5a4a', 0.4) + P('M-5.4 3 L-5 10.6 L-3 12.6', 'none', 'stroke="#0c0c10" stroke-width=".9"') + P('M5.4 3 L5 10.6 L3 12.6', 'none', 'stroke="#0c0c10" stroke-width=".9"') + R(-6.4, 4, 1.2, 2.4, '#26262e') + R(5.2, 4, 1.2, 2.4, '#26262e'));
  const gunner2 = (x, y, s, o) => gunnerBody(x, y, s) + gunnerHead2(x, y, s, o);
  CARD.r27_gunchief = ((base) => () => base().replace(gunnerHead(50, 50, 1.9), gunnerHead2(50, 52, 1.75)))(CARD.r27_gunchief);
  CARD.r27_gunner = ((base) => () => base().replace(gunnerHead(50, 54, 2.2), gunnerHead2(50, 56, 2, { visor: true })))(CARD.r27_gunner);
  S.trench_g = ((base) => () => { let g = base(); [[58, 52, 0.62], [80, 50, 0.7], [102, 52, 0.62], [30, 60, 0.7], [130, 60, 0.7]].forEach(([gx, gy, k], i) => { g = g.replace(gunnerHead(gx, gy, k), gunnerHead2(gx, gy, k, { visor: i === 1 || i === 4 })); }); return g; })(S.trench_g);
  // Vader's TIE Advanced x1, head on: bent solar wings, the round cockpit window with its spokes, no engine glow showing.
  const vaderTie = (x, y, s) => T(x, y, s, [-1, 1].map((k) => P(`M${k * 11} -16 L${k * 22} -2 L${k * 22} 2 L${k * 11} 16 L${k * 14} 16 L${k * 25} 2 L${k * 25} -2 L${k * 14} -16Z`, '#1a1d24')
      + P(`M${k * 12} -15 L${k * 22.6} -2 L${k * 24} -2 L${k * 13.4} -15Z`, '#3a4050') + P(`M${k * 12} 15 L${k * 22.6} 2 L${k * 24} 2 L${k * 13.4} 15Z`, '#2a2f3a')
      + P(`M${k * 11} -16 L${k * 22} -2 L${k * 22} 2 L${k * 11} 16`, 'none', 'stroke="#9aa2ae" stroke-width=".5"') + P(`M${k * 14} -16 L${k * 25} -2 L${k * 25} 2 L${k * 14} 16`, 'none', 'stroke="#6a727e" stroke-width=".5"')
      + Array.from({ length: 4 }, (_, i) => L(k * (12 + i * 2.6), -15 + i * 3.2, k * (14 + i * 2.6), -15 + i * 3.2, '#4a5262', 0.2) + L(k * (12 + i * 2.6), 15 - i * 3.2, k * (14 + i * 2.6), 15 - i * 3.2, '#4a5262', 0.2)).join('')
      + P(`M${k * 4} -1.4 L${k * 12.4} -2.4 L${k * 12.4} 2.4 L${k * 4} 1.4Z`, '#5a606c') + R(k > 0 ? 9 : -11.4, -3.4, 2.4, 6.8, '#4a505a')).join('')
    + C(0, 0, 6.4, '#6a707c') + C(-1.6, -1.8, 2.4, '#9aa0ac', 'opacity=".45"') + C(0, 0, 6.4, 'none', 'stroke="#2a2e36" stroke-width=".6"')
    + C(0, 0, 4.2, '#1a2230') + C(0, 0, 4.2, 'none', 'stroke="#3a4050" stroke-width=".7"') + Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return L(Math.cos(a) * 1.2, Math.sin(a) * 1.2, Math.cos(a) * 4, Math.sin(a) * 4, '#3a4050', 0.5); }).join('')
    + C(0, 0, 1.2, '#3a4050') + C(-1.4, -1.6, 1, '#9ad0ff', 'opacity=".25"'));
  S.trench_f = ((base) => () => { let g = base();
    g = g.replace(tower(14, 9, 1.1, 60, 60), tower(16, 10, 1.05, 66, 60));
    g = g.replace(tieAdvRear(80, 66, 0.95), vaderTie(80, 66, 0.95));
    [[58, 74, 0.8], [104, 76, 0.85], [70, 52, 0.4], [94, 50, 0.38], [14, 30, 0.45], [150, 34, 0.4]].forEach(([tx, ty, k]) => { g = g.replace(tieRear(tx, ty, k), gameShip('tie', tx, ty, k * 0.28)); });
    return g; })(S.trench_f);
  CARD.r27_vadertie = () => bg([[0, '#020306'], [1, '#0a0c12']]) + starsIn(77, 30, 100, 30, 0.9)
    + P('M0 30 L38 46 L38 58 L0 100Z', '#4a505a') + P('M100 30 L62 46 L62 58 L100 100Z', '#3a3f48') + P('M0 100 L38 58 L62 58 L100 100Z', '#2a2e36') + R(38, 46, 24, 12, '#0a0c10')
    + Array.from({ length: 6 }, (_, i) => { const f = 1 - 1 / (1 + i * 0.6); return L(38 * f, 30 + 16 * f, 38 * f, 100 - 42 * f, '#2e333c', 0.6) + L(100 - 38 * f, 30 + 16 * f, 100 - 38 * f, 100 - 42 * f, '#2a2e36', 0.6); }).join('')
    + Array.from({ length: 14 }, (_, i) => R((i * 37) % 30 + 2, 50 + (i * 13) % 30, 1.6, 0.6, '#ffe6a8', 'opacity=".7"') + R(100 - ((i * 29) % 30) - 4, 50 + (i * 17) % 30, 1.6, 0.6, '#ffe6a8', 'opacity=".6"')).join('')
    + bolt(24, 40, 44, 54, '#4aff7a', 0.8) + bolt(78, 38, 58, 54, '#4aff7a', 0.8) + vaderTie(50, 66, 1.6) + gameShip('tie', 22, 84, 0.12) + gameShip('tie', 80, 86, 0.12);
  for (const k of ['r27_scythe', 'r27_gunchief', 'r27_gunner', 'r27_vadertie']) if (root.Art && root.Art.addArt) root.Art.addArt('char', k, CARD[k]);
  // ---------- Round 4 (Dec 8 review) ----------
  // Imperial Light Cruiser, rebuilt: one clean dagger with a true deck/flank geometry. Turrets sit on the deck edges
  // (the bolts leave from them), neat port rows run along the flank, the recessed hangar glows from inside, the
  // superstructure is three straight tiers and a command tower, and the stern carries four big engine nozzles.
  const ilc4 = (x, y, s, o = {}) => { let g = '';
    const B = [-66, 8], N = [44, -6], F = [32, -20], N2 = [48, 7], B2 = [-62, 12];
    const M = [(F[0] + N[0]) / 2, (F[1] + N[1]) / 2];
    // a point on the deck: u bow (0) to stern edge (1), v near edge (-1) to far edge (1)
    const dk = (u, v) => [B[0] + u * (M[0] - B[0]) + v * u * (F[0] - N[0]) / 2, B[1] + u * (M[1] - B[1]) + v * u * (F[1] - N[1]) / 2];
    // a point on the flank: u along, w from deck edge (0) to keel (1)
    const fk = (u, w) => { const a = [B[0] + u * (N[0] - B[0]), B[1] + u * (N[1] - B[1])]; const b = [B2[0] + u * (N2[0] - B2[0]), B2[1] + u * (N2[1] - B2[1])]; return [a[0] + w * (b[0] - a[0]), a[1] + w * (b[1] - a[1])]; };
    const pt = (p, dy = 0) => `${p[0].toFixed(2)} ${(p[1] - dy).toFixed(2)}`;
    const quad = (a, b, c, d, f, ex = '') => P(`M${a} L${b} L${c} L${d}Z`, f, ex);
    // ventral shadow and keel
    g += P(`M${pt(B2)} L${pt(N2)} L${N2[0] + 2} ${N2[1] + 2.4} L${B2[0] + 8} ${B2[1] + 1.6}Z`, '#1c2028');
    // flank
    g += quad(pt(B), pt(N), pt(N2), pt(B2), '#4a515c') + quad(pt(fk(0, 0)), pt(fk(1, 0)), pt(fk(1, 0.32)), pt(fk(0, 0.32)), '#5a626e');
    for (let i = 1; i < 12; i++) { const u = i / 12; g += L(...fk(u, 0), ...fk(u, 1), '#3a4049', 0.18); }
    // port rows, evenly spaced along the flank
    [[0.22, 34, '#ffe6a8', 0.85], [0.46, 30, '#ffd27a', 0.6], [0.7, 22, '#ffe6a8', 0.45]].forEach(([w, n, c, op]) => { for (let i = 0; i < n; i++) { const u = 0.08 + (i / (n - 1)) * 0.86; if (w > 0.4 && u > 0.36 && u < 0.62) continue; const [px, py] = fk(u, w); g += R(px - 0.45, py - 0.18, 0.9, 0.36, c, `opacity="${op}"`); } });
    // the hangar: a recessed bay in the lower flank, lit from inside, with ribs and a landing strip
    const h0 = 0.38, h1 = 0.6, w0 = 0.42, w1 = 0.9;
    g += quad(pt(fk(h0, w0)), pt(fk(h1, w0)), pt(fk(h1, w1)), pt(fk(h0, w1)), '#0a0d12');
    g += quad(pt(fk(h0 + 0.015, w0 + 0.12)), pt(fk(h1 - 0.015, w0 + 0.12)), pt(fk(h1 - 0.015, w1 - 0.06)), pt(fk(h0 + 0.015, w1 - 0.06)), '#26303e');
    g += quad(pt(fk(h0 + 0.02, w0 + 0.14)), pt(fk(h1 - 0.02, w0 + 0.14)), pt(fk(h1 - 0.02, w0 + 0.24)), pt(fk(h0 + 0.02, w0 + 0.24)), '#bfe6ff', `opacity=".7" ${glow('#8fd0ff', 1.6)}`);
    for (let i = 1; i < 7; i++) { const u = h0 + (h1 - h0) * i / 7; g += L(...fk(u, w0 + 0.12), ...fk(u, w1 - 0.06), '#3a4656', 0.3); }
    g += L(...fk(h0 + 0.03, w1 - 0.12), ...fk(h1 - 0.03, w1 - 0.12), '#ffd23f', 0.25) + quad(pt(fk(h0, w0)), pt(fk(h1, w0)), pt(fk(h1, w1)), pt(fk(h0, w1)), 'none', 'stroke="#2a3038" stroke-width=".6"');
    g += quad(pt(fk(h0, w1)), pt(fk(h1, w1)), pt(fk(h1 + 0.02, w1 + 0.4)), pt(fk(h0 - 0.02, w1 + 0.4)), '#8fd0ff', 'opacity=".07"');
    // running lights along the keel
    [0.1, 0.3, 0.5, 0.7, 0.9].forEach((u) => { const [px, py] = fk(u, 1); g += C(px, py + 0.2, 0.32, u === 0.1 ? '#ff3a3a' : '#ffd27a', 'opacity=".9"'); });
    // the deck: far half lit, near half a shade down, centre ridge, panel seams
    g += P(`M${pt(B)} L${pt(F)} L${pt(M)}Z`, '#d6dce4') + P(`M${pt(B)} L${pt(M)} L${pt(N)}Z`, '#b4bcc8') + L(...B, ...M, '#eef2f6', 0.45) + L(...B, ...N, '#e2e6ec', 0.35);
    for (let i = 1; i < 10; i++) { const u = i / 10; g += L(...dk(u, -1), ...dk(u, 1), '#9aa2ae', 0.16); }
    g += greebles(...dk(0.12, 0.5), ...dk(0.95, 0.5), 60, 71, '#c8ced8', '#9aa2ae') + greebles(...dk(0.12, -0.5), ...dk(0.95, -0.5), 50, 73, '#a4acb8', '#7c8490');
    // turbolaser turrets along both deck edges, barrels pointing outboard
    const tur = (u, v) => { const [tx, ty] = dk(u, v); return E(tx, ty, 1.15, 0.55, '#7a828e') + E(tx, ty - 0.2, 0.8, 0.35, '#9aa2ae') + L(tx - 0.3, ty - 0.1, tx - 2.4, ty + (v < 0 ? 0.9 : -0.7), '#3a404a', 0.32) + L(tx + 0.2, ty, tx - 1.9, ty + (v < 0 ? 1.3 : -0.3), '#3a404a', 0.32); };
    const TU = [[0.26, -0.82], [0.36, -0.84], [0.46, -0.86], [0.56, -0.86], [0.3, 0.8], [0.44, 0.82], [0.58, 0.84]];
    g += TU.map(([u, v]) => tur(u, v)).join('');
    // superstructure: three straight tiers stacked on the stern of the deck, then the command tower
    let base = 0;
    const tier = (u0, w, h, top, front, side) => { const a = dk(u0, -w), b = dk(u0, w), c = dk(1, w), d = dk(1, -w); let o = '';
      o += quad(pt(a, base), pt(d, base), pt(d, base + h), pt(a, base + h), side);
      o += quad(pt(a, base), pt(b, base), pt(b, base + h), pt(a, base + h), front);
      o += quad(pt(a, base + h), pt(b, base + h), pt(c, base + h), pt(d, base + h), top);
      for (let i = 0; i < 8; i++) { const t = (i + 0.5) / 8; const p = [a[0] + (d[0] - a[0]) * t, a[1] + (d[1] - a[1]) * t]; o += R(p[0] - 0.4, p[1] - base - h * 0.55 - 0.15, 0.8, 0.3, '#ffe6a8', 'opacity=".75"'); }
      base += h; return o; };
    g += tier(0.66, 0.62, 2.8, '#cdd3dc', '#8a929e', '#6a727e') + tier(0.76, 0.42, 2.8, '#d8dde5', '#949ca8', '#646c78') + tier(0.86, 0.24, 2.4, '#e2e6ec', '#a0a8b4', '#5e6672');
    // command tower: a short neck and the wide bridge head with its window strip, sensor mast
    const tw = dk(0.93, 0); const ty0 = tw[1] - base;
    g += P(`M${tw[0] - 1.6} ${ty0} L${tw[0] + 1.8} ${ty0 - 0.8} L${tw[0] + 1.8} ${ty0 - 6} L${tw[0] - 1.6} ${ty0 - 5.2}Z`, '#8a929e') + P(`M${tw[0] + 1.8} ${ty0 - 0.8} L${tw[0] + 3} ${ty0 - 0.4} L${tw[0] + 3} ${ty0 - 5.6} L${tw[0] + 1.8} ${ty0 - 6}Z`, '#5e6672');
    const bx = tw[0], by = ty0 - 6;
    g += P(`M${bx - 8} ${by + 1.4} L${bx + 6} ${by - 1.6} L${bx + 8.6} ${by - 0.6} L${bx - 5.4} ${by + 2.4}Z`, '#eef2f6') + P(`M${bx - 5.4} ${by + 2.4} L${bx + 8.6} ${by - 0.6} L${bx + 8.6} ${by + 1.6} L${bx - 5.4} ${by + 4.6}Z`, '#9aa2ae') + P(`M${bx - 8} ${by + 1.4} L${bx - 5.4} ${by + 2.4} L${bx - 5.4} ${by + 4.6} L${bx - 8} ${by + 3.6}Z`, '#6e7682');
    g += windows(bx - 4.8, by + 3.3, bx + 8, by + 0.5, 12, '#8fd0ff', 0.7, 0.4, 0.95);
    g += L(bx + 3, by - 1, bx + 3, by - 6, '#9aa2ae', 0.45) + L(bx + 1.8, by - 4, bx + 4.2, by - 4.5, '#9aa2ae', 0.3) + C(bx + 3, by - 6.3, 0.45, '#ff3a3a') + E(bx - 3, by + 0.2, 1.4, 0.5, '#c8ced8');
    // stern: the engine block with four big nozzles and a soft plume
    g += quad(pt(N), `${N[0] + 6} ${N[1] + 2}`, `${N2[0] + 6} ${N2[1] + 2}`, pt(N2), '#2e333c') + quad(pt(F), pt(N), `${N[0] + 6} ${N[1] + 2}`, `${F[0] + 6} ${F[1] + 2}`, '#5e6672');
    const noz = [[0.18, 2.1], [0.45, 2.1], [0.72, 2.1], [0.32, 1.3]].map(([t, r], i) => { const ex = N[0] + 6 + (N2[0] - N[0]) * t, ey = N[1] + 2 + (N2[1] - N[1]) * t + (i === 3 ? 4.6 : 0); return [ex + (i === 3 ? -1.2 : 0), ey, r]; });
    if (!o.noPlume) g += noz.map(([ex, ey, r]) => E(ex + 6, ey, 8, r * 0.9, '#8fd0ff', 'opacity=".07"')).join('');
    g += noz.map(([ex, ey, r]) => E(ex, ey, r * 0.62, r, '#14171c') + E(ex, ey, r * 0.62, r, 'none', 'stroke="#6a727e" stroke-width=".35"') + `<g ${glow('#8fd0ff', 2.4)}>${E(ex + 0.2, ey, r * 0.42, r * 0.72, '#8fd0ff')}${E(ex + 0.3, ey, r * 0.18, r * 0.32, '#fff')}</g>`).join('');
    g += C(...B, 0.45, '#ff3a3a');
    const out = T(x, y, s, g);
    // turret world positions, so bolts can leave from them
    ilc4.guns = TU.map(([u, v]) => { const [tx, ty] = dk(u, v); return [x + (tx - 2.2) * s, y + (ty + (v < 0 ? 1 : -0.6)) * s]; });
    return out; };
  CARD.r27_cruiser = () => bg([[0, '#04060e'], [1, '#0a1226']]) + nebula([[30, 20, 30, 12, '#2a4a8a', 0.14]]) + starsIn(11, 60, 100, 100)
    + world(86, 96, 38, TYTHON) + ilc4(46, 52, 0.66) + gameShip('tie', 14, 18, 0.1) + gameShip('tie', 24, 10, 0.08) + gameShip('tieint', 86, 18, 0.09);
  if (root.Art && root.Art.addArt) root.Art.addArt('char', 'r27_cruiser', CARD.r27_cruiser);
  S.gideon_f = () => { let g = bg([[0, '#02030a'], [1, '#070a1c']], 160, 90) + nebula([[40, 18, 60, 18, '#2a4a8a', 0.12], [130, 10, 40, 12, '#4a2a6a', 0.1]]) + starsIn(7, 130, 160, 90)
      + world(136, 84, 48, TYTHON) + ilc4(146, 16, 0.18, { noPlume: true });
    g += ilc4(74, 50, 0.92); const G = ilc4.guns;
    g += [[16, 14, 0.11], [28, 8, 0.09], [38, 22, 0.08], [116, 12, 0.1], [128, 28, 0.08], [112, 74, 0.1]].map(([px, py, k], i) => gameShip(i % 3 === 2 ? 'tieint' : 'tie', px, py, k)).join('');
    g += bolt(G[0][0], G[0][1], 14, 70, '#ff3a3a', 0.5) + bolt(G[2][0], G[2][1], 36, 84, '#ff3a3a', 0.5) + bolt(G[4][0], G[4][1], 8, 34, '#ff3a3a', 0.45) + bolt(G[6][0], G[6][1], 30, 12, '#ff3a3a', 0.45)
      + bolt(24, 10, 40, 22, '#4aff7a', 0.45) + bolt(114, 16, 100, 26, '#4aff7a', 0.45);
    return g; };

  // Thrawn's fleet, round 4: smaller, spread-out TIEs, a cratered moon with its own shadow and a second moonlet,
  // short glowing turbolaser bolts in volleys, a third destroyer low in the middle, and the engines dimmed.
  const tracer = (x1, y1, x2, y2, c, n = 3, w = 0.55) => { let o = ''; for (let i = 0; i < n; i++) { const a = 0.12 + i * 0.3, b = a + 0.12; o += bolt(x1 + (x2 - x1) * a, y1 + (y2 - y1) * a, x1 + (x2 - x1) * b, y1 + (y2 - y1) * b, c, w); } return o; };
  const moon = (x, y, r) => { const [g1, d1] = RG([[0, '#e8e2d4'], [0.6, '#b8b2a6'], [1, '#6a665e']], 0.36, 0.34, 0.8); const rr = rnd(57); let o = d1 + C(x, y, r * 1.08, '#cfe0ff', 'opacity=".08"') + C(x, y, r, g1);
    for (let i = 0; i < 12; i++) { const a = rr() * 6.28, d = rr() * r * 0.8, cr = r * (0.06 + rr() * 0.14); const cx = x + Math.cos(a) * d, cy = y + Math.sin(a) * d; o += C(cx, cy, cr, '#8a857a', 'opacity=".55"') + C(cx - cr * 0.25, cy - cr * 0.25, cr * 0.7, '#d8d2c4', 'opacity=".35"'); }
    o += P(`M${x + r * 0.2} ${y - r} A${r} ${r} 0 0 1 ${x + r * 0.2} ${y + r} A${r * 0.8} ${r} 0 0 0 ${x + r * 0.2} ${y - r}Z`, '#060a18', 'opacity=".55"');
    o += C(x, y, r, 'none', 'stroke="#f4eee0" stroke-width=".25" opacity=".5"'); return o; };
  S.thrawn_f = () => { const sx = 82, sy = 44, k = 0.78; const gun = (i) => [sx + (-54 + i * 9.4) * k, sy + (13.4 - i * 2.06) * k];
    let g = bg([[0, '#02030a'], [1, '#060a18']], 160, 90) + nebula([[110, 18, 54, 18, '#2a3a8a', 0.12], [30, 14, 30, 10, '#3a2a6a', 0.08]]) + starsIn(13, 150, 160, 90)
      + world(18, 88, 44, LOTHAL) + moon(146, 13, 7.4) + moon(132, 7, 1.8)
      + isd2(140, 74, 0.15) + isd2(46, 10, 0.11) + isd2(92, 80, 0.17);
    g += isd2(sx, sy, k).replace(/<g style="filter:drop-shadow\(0 0 [0-9.]+px #8fd0ff\)">/g, '<g style="filter:drop-shadow(0 0 0.6px #8fd0ff)" opacity=".45">');
    // the docking bay redrawn lit from inside, and extra trench and panel detail on the flank
    { const tp = (lx, ly) => `${(sx + lx * k).toFixed(2)} ${(sy + ly * k).toFixed(2)}`; const ln = (a, b, c, d, col, w) => L(sx + a * k, sy + b * k, sx + c * k, sy + d * k, col, w);
      g += P(`M${tp(-13, 10.2)} L${tp(7, 6.8)} L${tp(7, 9.2)} L${tp(-13, 12.6)}Z`, '#0a0d12') + P(`M${tp(-12.4, 10.7)} L${tp(6.4, 7.5)} L${tp(6.4, 8.2)} L${tp(-12.4, 11.4)}Z`, '#bfe6ff', `opacity=".75" ${glow('#8fd0ff', 1.4)}`)
        + Array.from({ length: 6 }, (_, i) => ln(-10 + i * 3.2, 10.3 - i * 0.55, -10 + i * 3.2, 12.3 - i * 0.55, '#3a4656', 0.25)).join('')
        + [[-60, 17, 60, -4.6], [-56, 19.2, 62, -2.2]].map(([a, b, c, d]) => ln(a, b, c, d, '#3a424e', 0.3)).join('')
        + Array.from({ length: 14 }, (_, i) => ln(-58 + i * 9, 16 - i * 1.6, -57 + i * 9, 19.6 - i * 1.55, '#4a525e', 0.2)).join(''); }
    g += [[30, 22, 0.075], [44, 30, 0.065], [56, 18, 0.06], [150, 50, 0.07], [138, 60, 0.06], [98, 8, 0.055], [112, 66, 0.06]].map(([px, py, kk]) => gameShip('tiedefender', px, py, kk)).join('')
      + gameShip('tie', 60, 72, 0.07) + gameShip('tie', 148, 34, 0.06) + gameShip('tiebomber', 72, 84, 0.07) + gameShip('tie', 24, 46, 0.06);
    g += [[1, 22, 66], [3, 36, 72], [5, 48, 80], [8, 112, 86], [10, 150, 70]].map(([i, tx, ty]) => { const [gx, gy] = gun(i); return tracer(gx, gy, tx, ty, '#4aff7a', 3, 0.5); }).join('')
      + tracer(40, 26, 58, 36, '#ff3a3a', 2, 0.42) + tracer(146, 56, 124, 48, '#ff3a3a', 2, 0.42);
    return g; };

  // The Malevolence, round 4: rebuilt so every part is attached. A long armoured hull; two great ion cannon pods
  // along its flanks with the ringed emitters at their fronts; a proper wedge bow between them; the command tower
  // on a raised dorsal deck; and the engine cluster bolted to the stern.
  const malev4 = (x, y, s) => { let g = '';
    const [hg, hd] = LG([[0, '#9a96b0'], [0.45, '#625e76'], [1, '#2e2a3c']], 0, 0, 0, 1); g += hd;
    const [pg2, pd] = LG([[0, '#8a86a0'], [0.5, '#56526a'], [1, '#26222e']], 0, 0, 0, 1); g += pd;
    // far pod, behind the hull: its top and its emitter ring peek out
    g += P('M-34 -9 C-30 -16 -10 -18 30 -17 C44 -16.6 52 -14 54 -10 L54 -6 L-34 -4Z', '#5a566c') + P('M-34 -9 C-30 -16 -10 -18 30 -17 C44 -16.6 52 -14 54 -10 L52 -12 C40 -14.6 0 -15.6 -30 -12Z', '#8a86a0', 'opacity=".6"') + Array.from({ length: 8 }, (_, i) => L(-26 + i * 10, -15.6 + (i > 5 ? (i - 5) * 0.4 : 0), -26 + i * 10, -6, '#3e3a4e', 0.3)).join('') + windows(-28, -10.6, 46, -11.4, 22, '#ffd27a', 0.7, 0.26, 0.5) + E(54, -10.2, 2.4, 3.6, '#1e1c28') + E(54, -10.2, 2.4, 3.6, 'none', 'stroke="#8a86a0" stroke-width=".45"') + `<g ${glow('#7ad8ff', 2)}>${E(54.3, -10.2, 1.3, 2.2, '#7ad8ff', 'opacity=".8"')}</g>`;
    // main hull
    g += P('M-78 -5 C-60 -8 -20 -9.6 40 -9 C54 -8.6 64 -7 70 -4 L78 0 L70 3.6 C60 6 40 7 -20 7 C-50 7 -70 6.4 -78 5Z', hg);
    g += P('M-78 -5 C-60 -8 -20 -9.6 40 -9 C54 -8.6 64 -7 70 -4 L78 0 L-78 -1Z', '#a8a4bc', 'opacity=".35"');
    // bow: a split wedge prow with the dark slot and red sensor
    g += P('M62 -6.6 L80 -1.2 L80 1.2 L62 4.6Z', '#4a465c') + P('M66 -1 L80 -0.4 L80 0.4 L66 1.4Z', '#0e0c14') + P('M62 -6.6 L80 -1.2 L74 -1.6 L62 -4.4Z', '#b8b4ca') + C(80, 0, 0.5, '#ff3a5a', glow('#ff3a5a', 1.2));
    // hull detail: armour bands, seams, port rows, Separatist blue-and-red trim
    for (let i = 0; i < 14; i++) { const px = -70 + i * 10; g += L(px, -8.6 + (i > 10 ? (i - 10) * 0.4 : 0), px - 1, 6.6, '#3a3648', 0.3); }
    g += L(-76, -1.2, 72, -1.6, '#3a3648', 0.45) + windows(-72, -3.4, 66, -4.6, 46, '#ffd27a', 0.9, 0.3, 0.75) + windows(-70, 2.6, 62, 2.2, 36, '#ff9ad8', 0.7, 0.26, 0.45);
    [[-58, -6.8], [-20, -7.6], [20, -7.6]].forEach(([px, py]) => { g += R(px, py, 10, 0.9, '#8a2a3a'); });
    g += greebles(-70, -8.6, 56, -8.6, 70, 93, '#aaa6bc', '#7a768c');
    // dorsal deck and the command tower near the stern
    g += P('M-60 -8 L-28 -9.6 L-24 -12.6 L-56 -11.2Z', '#7a768e') + P('M-56 -11.2 L-24 -12.6 L-26 -13.6 L-54 -12.2Z', '#a8a4bc');
    g += P('M-50 -12 L-38 -12.6 L-36 -22 L-46 -21.6Z', '#6a667e') + P('M-38 -12.6 L-34 -12.8 L-33 -21.6 L-36 -22Z', '#4a465c');
    g += P('M-50 -21.6 L-30 -22.6 L-28 -25.4 L-47 -24.6Z', '#b4b0c6') + P('M-50 -21.6 L-30 -22.6 L-30 -21 L-49 -20.2Z', '#4a465c') + windows(-48.6, -21.2, -31, -22, 12, '#ffd27a', 0.8, 0.45, 0.95);
    g += L(-39, -25, -39, -30, '#9a96b0', 0.45) + C(-39, -30.3, 0.45, '#ff3a5a') + E(-44, -24.8, 1.4, 0.45, '#cfcbe0');
    // engine cluster bolted to the stern: a housing and six nozzles
    g += P('M-78 -5 L-86 -4 L-86 5 L-78 5Z', '#3a3648') + P('M-86 -4 L-88 -3 L-88 4 L-86 5Z', '#26222e');
    g += [[-88, -1.8], [-88, 0.4], [-88, 2.6]].map(([ex, ey]) => E(ex, ey, 0.6, 1, '#14121a') + `<g ${glow('#9ad0ff', 2)}>${E(ex - 0.2, ey, 0.45, 0.75, '#bfe6ff')}</g>`).join('') + E(-96, 0.4, 8, 3.4, '#9ad0ff', 'opacity=".06"');
    // near pod: long, armoured, on struts under the hull, with the great ringed emitter at its front
    g += P('M-30 5 L-26 8 M-6 6 L-2 9 M20 6 L24 9', 'none', 'stroke="#2e2a3c" stroke-width="2.2"');
    g += P('M-38 10 C-34 6 -10 5.4 30 5.6 C46 5.8 56 8 58 12 C59 16 56 19 48 20.4 C20 21.6 -20 21 -34 19 C-40 17 -41 13 -38 10Z', pg2);
    g += P('M-38 10 C-34 6 -10 5.4 30 5.6 C46 5.8 56 8 58 12 L-39 12Z', '#a8a4bc', 'opacity=".3"');
    for (let i = 0; i < 9; i++) { const px = -30 + i * 9.4; g += L(px, 6, px - 1.6, 20.6, '#2e2a3c', 0.35); }
    g += windows(-32, 14.6, 46, 14.6, 24, '#ffd27a', 0.8, 0.28, 0.6) + R(-20, 17.6, 12, 0.9, '#8a2a3a') + R(10, 17.6, 12, 0.9, '#8a2a3a');
    g += E(58, 13, 3.6, 6.8, '#1a1822') + E(58, 13, 3.6, 6.8, 'none', 'stroke="#a8a4bc" stroke-width=".6"') + E(58.4, 13, 2.8, 5.4, 'none', 'stroke="#5a566e" stroke-width=".5"');
    g += Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * 6.283; return L(58.4 + Math.cos(a) * 1.5, 13 + Math.sin(a) * 2.8, 58.4 + Math.cos(a) * 2.6, 13 + Math.sin(a) * 5, '#5a566e', 0.3); }).join('');
    g += `<g ${glow('#7ad8ff', 4)}>${E(58.7, 13, 1.8, 3.6, '#7ad8ff')}${E(58.9, 13, 0.8, 1.6, '#fff')}</g>`;
    return T(x, y, s, g); };
  const vulture4 = (x, y, s, a = 0) => vulture3(x, y, s * 0.55, a);
  // A Venator-class Star Destroyer in the distance: a red-striped arrowhead with twin bridge towers.
  const venS = (x, y, s, f = 1) => T(x, y, s, `<g transform="scale(${f} 1)">` + P('M-18 2 L16 -1 L18 1 L16 3.4 L-18 3.4Z', '#8a909c') + P('M-18 2 L14 -5 L16 -1Z', '#e8ecf2') + P('M-14 1.4 L10 -3.6 L11 -2.6 L-13 2Z', '#c8102e')
    + P('M8 -4 L10 -4.4 L10.6 -8 L9 -7.8Z', '#c8ced8') + P('M11.4 -4.6 L13 -4.8 L13.6 -8.2 L12 -8Z', '#aab2be') + R(8.4, -9, 3, 1, '#dce2ea') + R(11.6, -9.4, 3, 1, '#dce2ea')
    + `<g ${glow('#8fd0ff', 1.2)}>${C(18.2, 1.2, 0.7, '#8fd0ff')}${C(18.2, 2.8, 0.6, '#8fd0ff')}</g>` + '</g>');
  CARD.r27_malevolence = () => rbg([[0, '#6a2aa8'], [0.45, '#2a0a4a'], [1, '#080214']], 100, 100, 0.75, 0.25, 0.9) + nebula([[70, 20, 26, 12, '#c86aff', 0.14]]) + starsIn(23, 50, 100, 100)
    + strands([['M74 4 Q86 18 70 30 T80 52', 0.9, 0.45]], '#d08aff') + malev4(52, 56, 0.52) + vulture4(16, 22, 1.4, -10) + vulture4(26, 15, 1.1, -14) + vulture4(86, 84, 1.2, 8) + venS(84, 14, 0.7, -1);
  if (root.Art && root.Art.addArt) root.Art.addArt('char', 'r27_malevolence', CARD.r27_malevolence);
  S.malev_f = () => rbg([[0, '#5a1a8a'], [0.5, '#1e0838'], [1, '#05020c']], 160, 90, 0.72, 0.3, 0.85) + nebula([[120, 22, 44, 18, '#c86aff', 0.14], [30, 72, 44, 14, '#6a2aa8', 0.16]]) + starsIn(19, 90, 160, 90)
    + strands([['M126 0 Q138 14 124 28 T132 50', 1, 0.4], ['M150 40 Q140 54 150 70', 0.8, 0.3]], '#d08aff')
    + venS(140, 14, 0.62, -1) + venS(120, 22, 0.4, -1) + venS(150, 30, 0.3, -1) + bolt(130, 15, 112, 28, '#4a8aff', 0.45) + bolt(114, 22, 100, 32, '#4a8aff', 0.4)
    + malev4(80, 50, 0.74)
    + [[16, 16, 1.2, -8], [26, 24, 1, -12], [12, 32, 0.9, -6], [36, 12, 0.9, -16], [134, 70, 1.1, 8], [122, 78, 1, 6], [104, 16, 0.9, -4], [146, 80, 0.8, 10], [60, 80, 0.8, 4]].map(([px, py, k, a]) => vulture4(px, py, k, a)).join('')
    + bolt(30, 26, 48, 38, '#ff5a3a', 0.45) + bolt(118, 74, 104, 64, '#ff5a3a', 0.45);

  // Jabba's court, round 4: Salacious Crumb is gone, and the band's blue keyboard player is now Max Rebo
  // at his red Red Ball Jett organ: round blue body, big floppy ears, long snout over the keys.
  const maxRebo = (x, y, s) => T(x, y, s, E(0, 0.6, 8, 1.2, '#000', 'opacity=".35"')
    + P('M-6 -6 C-8 -9 -7 -12 -5 -13.6 L-4 -12 C-5.4 -10.4 -5.6 -8.6 -4.4 -6.6Z', '#c8a040') + P('M6 -6 C8 -9 7 -12 5 -13.6 L4 -12 C5.4 -10.4 5.6 -8.6 4.4 -6.6Z', '#c8a040') + C(-5, -13.6, 0.9, '#e8c860') + C(5, -13.6, 0.9, '#e8c860')
    + E(0, -9.6, 5.4, 4.6, '#3a78d8') + P('M-5.4 -9.6 A5.4 4.6 0 0 0 0 -5 L0 -14.2 A5.4 4.6 0 0 0 -5.4 -9.6Z', '#2a5ab0')
    + E(-5.2, -12.4, 2.4, 3.2, '#2e64c0') + E(5.2, -12.4, 2.4, 3.2, '#3a78d8') + E(-5.2, -12, 1.4, 2.2, '#5a8ae0', 'opacity=".5"') + E(5.2, -12, 1.4, 2.2, '#6a9ae8', 'opacity=".5"')
    + E(0, -14, 3.6, 3, '#4a88e4') + C(-1.6, -14.8, 0.7, '#fff') + C(1.6, -14.8, 0.7, '#fff') + C(-1.5, -14.7, 0.4, '#101010') + C(1.7, -14.7, 0.4, '#101010')
    + P('M-0.9 -13.4 C-1.2 -10.6 -0.6 -8.6 0.6 -7.2 C1.2 -6.8 1.6 -7.4 1.2 -7.8 C0.4 -9 0.4 -11 0.9 -13.4Z', '#3a78d8') + C(0.9, -7.4, 0.5, '#2a5ab0')
    + P('M-3.6 -8 L-4.6 -5.4 M3.6 -8 L4.4 -5.6', 'none', 'stroke="#3a78d8" stroke-width="1" stroke-linecap="round"')
    + P('M-7.6 -5.6 L7.6 -5.6 L8.4 -4 L8 2 C4 3 -4 3 -8 2 L-8.4 -4Z', '#b8202a') + P('M-7.6 -5.6 L7.6 -5.6 L8.4 -4 L-8.4 -4Z', '#d8343e') + L(-8, 2, 8, 2, '#e8c860', 0.5) + L(-8.4, -4, 8.4, -4, '#e8c860', 0.4)
    + Array.from({ length: 12 }, (_, i) => R(-6.6 + i * 1.1, -5.4, 0.9, 1.2, '#f4f0e0')).join('') + Array.from({ length: 8 }, (_, i) => R(-5.9 + i * 1.6, -5.4, 0.5, 0.7, '#1a1010')).join('')
    + [-5, -2.5, 0, 2.5, 5].map((k) => C(k, -1, 0.7, '#e8c860', 'opacity=".9"')).join('') + C(0, -1, 0.3, '#b8202a'));
  S.jabba_g = ((base) => () => base().replace(crumb2(108, 45.6, 1.15), '')
    .replace(T(10, 60, 0.8, R(-6, -6, 12, 6, '#2a4a8a') + R(-6, -6, 12, 1, '#4a6aaa') + [-4, -2, 0, 2, 4].map((k) => R(k - 0.4, -5, 0.8, 3, '#f4f0e0')).join('') + E(0, -9, 4, 3, '#4a7ad0') + C(-1.4, -10, 0.5, '#fff') + C(1.4, -10, 0.5, '#fff')), maxRebo(10, 62, 0.92)))(S.jabba_g);

  // Death Star gunners, round 4: the helmet in proportion. A rounded dome only a little taller than the face,
  // the centre ridge, a gentle flare at the sides and back; no more bishop's mitre.
  const gunnerHead3 = (x, y, s, o = {}) => T(x, y, s, P('M-9.6 10 C-10.2 6 -10.4 1 -9.8 -3 C-9 -8.6 -5 -11.8 0 -12 C5 -11.8 9 -8.6 9.8 -3 C10.4 1 10.2 6 9.6 10 L12 11.6 L-12 11.6Z', '#141419', 'stroke="#4a4a58" stroke-width=".5"')
    + P('M-1.2 -11.8 C-0.6 -12.4 0.6 -12.4 1.2 -11.8 L1.6 1 L-1.6 1Z', '#2a2a34') + L(0, -12, 0, 0.6, '#6a6a7a', 0.4)
    + P('M-7.4 -6 C-6 -9 -3.6 -10.8 -1.8 -11.2', 'none', 'stroke="#5a5a6a" stroke-width="1" opacity=".8" stroke-linecap="round"')
    + P('M-12 11.6 L-9.6 10 L-6 10 L-5.8 12.4Z M12 11.6 L9.6 10 L6 10 L5.8 12.4Z', '#0c0c10')
    + P('M-5.6 1 L5.6 1 L5.2 10 C4 13 -4 13 -5.2 10Z', o.skin || SKIN) + P('M-5.8 0.4 L5.8 0.4 L5.8 2.4 L-5.8 2.4Z', '#0c0c10')
    + (o.visor ? P('M-5.6 2.4 L5.6 2.4 L5.2 6.4 L-5.2 6.4Z', '#1a1e26') + L(-4.6, 3.2, 3, 3.2, '#5a6a8a', 0.4) : R(-3.6, 4.4, 2.2, 0.7, '#2a1a14') + R(1.4, 4.4, 2.2, 0.7, '#2a1a14'))
    + L(-1, 9.4, 1, 9.4, '#8a5a4a', 0.4) + P('M-5.4 3 L-5 10.6 L-3 12.6', 'none', 'stroke="#0c0c10" stroke-width=".9"') + P('M5.4 3 L5 10.6 L3 12.6', 'none', 'stroke="#0c0c10" stroke-width=".9"') + R(-6.4, 4, 1.2, 2.4, '#26262e') + R(5.2, 4, 1.2, 2.4, '#26262e'));
  CARD.r27_gunchief = ((base) => () => base().replace(gunnerHead2(50, 52, 1.75), gunnerHead3(50, 50, 1.9)))(CARD.r27_gunchief);
  CARD.r27_gunner = ((base) => () => base().replace(gunnerHead2(50, 56, 2, { visor: true }), gunnerHead3(50, 54, 2.1, { visor: true })))(CARD.r27_gunner);
  S.trench_g = ((base) => () => { let g = base(); [[58, 52, 0.62], [80, 50, 0.7], [102, 52, 0.62], [30, 60, 0.7], [130, 60, 0.7]].forEach(([gx, gy, k], i) => { g = g.replace(gunnerHead2(gx, gy, k, { visor: i === 1 || i === 4 }), gunnerHead3(gx, gy, k, { visor: i === 1 || i === 4 })); }); return g; })(S.trench_g);
  for (const k of ['r27_gunchief', 'r27_gunner']) if (root.Art && root.Art.addArt) root.Art.addArt('char', k, CARD[k]);
  // ---- Round 5 ----
  // A tiny flat-shaded 3D kit: solids are built from cross-sections swept along the ship's length, every face is lit
  // by one light and drawn back to front, so big ships read as real hulls with depth instead of flat outlines.
  const M3 = (cam) => { const cyw = Math.cos(cam.yaw), syw = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    const LD = (() => { const v = cam.light || [0.35, -0.55, 0.75]; const n = Math.hypot(...v); return v.map((a) => a / n); })();
    const cs = ([x, y, z]) => { const x1 = x * cyw - y * syw, d1 = x * syw + y * cyw; return [x1, z * cp + d1 * sp, d1 * cp - z * sp]; };
    const pr = (p) => { const [X, U, D] = cs(p); const k = cam.f / (cam.dist + D); return [cam.x + X * k * cam.s, cam.y - U * k * cam.s]; };
    const faces = []; const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    const tint = (c, k) => '#' + hex(c).map((v) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0')).join('');
    const face = (pts, col, ctr, o = {}) => { let n = cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])); const fc = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length, a[2] + p[2] / pts.length], [0, 0, 0]);
      if (dot(n, sub(fc, ctr)) < 0) n = n.map((v) => -v); const nl = Math.hypot(...n) || 1; n = n.map((v) => v / nl);
      // cull faces turned away from the camera
      const cn = cs(n), cc = cs(fc); if (dot(cn, [cc[0], cc[1], cc[2] + cam.dist]) >= 0 && !o.both) return;
      const lit = o.emit ? 1 : 0.42 + 0.78 * Math.max(0, dot(n, LD)) + 0.12 * Math.max(0, -n[2]);
      faces.push({ pts, col: o.emit ? col : tint(col, lit), d: cs(fc)[2] + (o.bias || 0), deco: o.deco, n, edge: o.edge }); };
    // sweep a convex cross-section (pairs of [y, z]) through stations [x, sy, sz, oy, oz]
    const sweep = (sec, st0, col, o = {}) => { const st = []; const nd = o.sub || 1; st0.forEach((a, i) => { if (i) { const b = st0[i - 1]; for (let k = 1; k < nd; k++) st.push(b.map((v, q) => v + ((a[q] || 0) - (v || 0)) * k / nd)); } st.push(a); }); const rings = st.map(([x, a, b, oy = 0, oz = 0]) => sec.map(([u, v]) => [x, oy + u * a, oz + v * b]));
      const all = rings.flat(); const ctr = all.reduce((a, p) => [a[0] + p[0] / all.length, a[1] + p[1] / all.length, a[2] + p[2] / all.length], [0, 0, 0]);
      for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < sec.length; j++) { const j2 = (j + 1) % sec.length;
        face([rings[i][j], rings[i + 1][j], rings[i + 1][j2], rings[i][j2]], (o.cols && o.cols[j]) || col, ctr, { deco: o.deco && ((P2) => o.deco(i, j, P2)), bias: o.bias }); }
      if (!o.open0) face(rings[0], o.cap0 || col, ctr, { deco: o.deco0, bias: o.bias });
      if (!o.open1) face(rings[rings.length - 1], o.cap1 || col, ctr, { deco: o.deco1, bias: o.bias }); };
    const box = (x0, x1, y0, y1, z0, z1, col, o = {}) => sweep([[-1, -1], [1, -1], [1, 1], [-1, 1]], [[x0, (y1 - y0) / 2, (z1 - z0) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1, (y1 - y0) / 2, (z1 - z0) / 2, (y0 + y1) / 2, (z0 + z1) / 2]], col, o);
    const ring3 = (x, y, z, r, n = 28, ry = r) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.2832; return pr([x, y + Math.cos(a) * r, z + Math.sin(a) * ry]); });
    const poly = (pp) => 'M' + pp.map((p) => p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join(' L') + 'Z';
    const draw = () => faces.sort((a, b) => b.d - a.d).map((f) => { const pp = f.pts.map(pr); return P(poly(pp), f.col, `stroke="${tint(f.col, 0.72)}" stroke-width="${f.edge || 0.12}" stroke-linejoin="round"`) + (f.deco ? f.deco(pp, f) || '' : ''); }).join('');
    return { pr, face, sweep, box, ring3, poly, draw, tint, faces }; };
  // points along a projected quad (corners a b c d as swept: a,b along the length, d,c on the far edge)
  const along = (pp, n, t, fn) => { let o = ''; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; const x = pp[0][0] + (pp[1][0] - pp[0][0]) * u, y = pp[0][1] + (pp[1][1] - pp[0][1]) * u; const x2 = pp[3][0] + (pp[2][0] - pp[3][0]) * u, y2 = pp[3][1] + (pp[2][1] - pp[3][1]) * u; o += fn(x + (x2 - x) * t, y + (y2 - y) * t, i); } return o; };

  const patch = (pp, u0, u1, t0, t1) => { const at = (u, t) => { const x = pp[0][0] + (pp[1][0] - pp[0][0]) * u, y = pp[0][1] + (pp[1][1] - pp[0][1]) * u, x2 = pp[3][0] + (pp[2][0] - pp[3][0]) * u, y2 = pp[3][1] + (pp[2][1] - pp[3][1]) * u; return (x + (x2 - x) * t).toFixed(2) + ' ' + (y + (y2 - y) * t).toFixed(2); }; return `M${at(u0, t0)} L${at(u1, t0)} L${at(u1, t1)} L${at(u0, t1)}Z`; };
  // The Malevolence, round 5, rebuilt from scratch as a real hull: the Subjugator's long knife-nosed spine, the two great
  // angular ion cannon arms along its flanks, open at the front, each ending in the huge ringed cannon mouth; the bridge
  // tower standing alone at the stern; the stern engine block; armour plating, port rows, greebles and dark red markings.
  const malev5 = (x, y, s, cam = {}) => { const M = M3(Object.assign({ yaw: -0.62, pitch: 0.34, dist: 260, f: 260, x, y, s, light: [0.5, -0.7, 0.8] }, cam));
    const HULL = '#a4a6b8', DARK = '#6e7084', RED = '#7a1e2a';
    const hexS = [[-1, 0.15], [-0.62, 0.85], [0.62, 0.85], [1, 0.15], [0.7, -0.8], [-0.7, -0.8]];
    const winRow = (j0, n, t, c = '#ffd27a') => (i, j, pp) => (j === j0 && pp ? along(pp, n, t, (a, b) => R(a - 0.25, b - 0.12, 0.5, 0.24, c, 'opacity=".85"')) : '');
    // the spine: long hexagonal hull tapering to a knife bow, its upper sides lined with ports
    M.sweep(hexS, [[-50, 8.5, 5.5], [-36, 9, 6], [-10, 8.6, 5.8], [16, 7.4, 5], [34, 5.4, 4], [48, 2.6, 2.4], [58, 0.3, 0.6, 0, -0.4]], HULL,
      { sub: 2, deco: (i, j, pp) => (j === 0 || j === 3 || j === 4 ? along(pp, 7, 0.5, (a, b) => R(a - 0.2, b - 0.09, 0.4, 0.18, '#ffd27a', 'opacity=".8"')) : '') + (j === 1 && (i === 2 || i === 5) ? P(patch(pp, 0.1, 0.9, 0.38, 0.5), RED) : '') + (j === 2 && i === 3 ? P(patch(pp, 0.2, 0.8, 0.45, 0.55), RED) : '') });
    // keel fin under the spine
    M.sweep([[-0.2, 0], [0.2, 0], [0, -1]], [[-40, 1, 9, 0, -4], [20, 1, 6, 0, -4], [40, 0.6, 2, 0, -3]], DARK);
    // the two ion cannon arms: long angular pods, wider than the spine, joined to it at the stern half only
    [-1, 1].forEach((sd) => { const oy = sd * 22;
      M.sweep(hexS, [[-44, 4, 3.6, oy, 0.5], [-34, 7.6, 6.4, oy, 1], [-10, 8, 6.8, oy, 1.2], [14, 8, 6.8, oy, 1.2], [30, 7.6, 6.4, oy, 1], [38, 7, 6, oy, 1]], sd < 0 ? '#9a9cb0' : '#8e90a6',
        { sub: 2, cap1: '#5a5c70', deco: (i, j, pp) => (j === 0 || j === 3 || j === 4 || j === 5 ? along(pp, 6, j > 3 ? 0.3 : 0.45, (a, b) => R(a - 0.2, b - 0.09, 0.4, 0.18, '#ffd27a', 'opacity=".7"')) : '') + (j === 1 && (i === 2 || i === 7) ? P(patch(pp, 0.05, 0.95, 0.3, 0.42), RED) : '') + (j === 2 && i === 4 ? P(patch(pp, 0.1, 0.9, 0.2, 0.3), RED) : ''),
          deco1: () => { // the cannon mouth: deep rings and the blue charge in the middle
            const cx = 38.2, r = 5.4; return P(M.poly(M.ring3(cx, oy, 1, r)), '#26262e', 'stroke="#c8cad8" stroke-width=".5"') + P(M.poly(M.ring3(cx, oy, 1, r * 0.78)), '#1a1a22', 'stroke="#5a5c70" stroke-width=".4"')
              + P(M.poly(M.ring3(cx, oy, 1, r * 0.56)), '#12121a', 'stroke="#4a4c60" stroke-width=".35"')
              + `<g ${glow('#7ad8ff', 3)}>${P(M.poly(M.ring3(cx, oy, 1, r * 0.36)), '#7ad8ff', 'opacity=".9"')}${P(M.poly(M.ring3(cx, oy, 1, r * 0.15)), '#fff')}</g>`; } });
      // armoured collar around each cannon mouth
      M.sweep(hexS, [[32, 8.4, 7.2, oy, 1], [36, 8.6, 7.4, oy, 1]], '#b4b6c8', { open0: true, open1: true });
      // the arm joins the spine aft: two heavy pylons
      [[-40, -30], [-24, -14]].forEach(([a, b]) => M.box(a, b, sd < 0 ? oy + 6 : 6, sd < 0 ? -6 : oy - 6, -1.6, 2.4, DARK));
      // engine bells at the back of each arm
      M.sweep([[0, 1], [0.87, -0.5], [-0.87, -0.5]].map(([u, v]) => [u * 1.6, v * 1.6]), [[-48, 2, 2, oy, 0.5], [-44, 2.4, 2.4, oy, 0.5]], '#4a4c5c', { deco0: (pp) => `<g ${glow('#9ad0ff', 2)}>${P(M.poly(M.ring3(-48.1, oy, 0.5, 2.2)), '#bfe6ff')}</g>` });
      // greebles along the arm top
      const rr = rnd(sd < 0 ? 91 : 37); for (let i = 0; i < 22; i++) { const gx = -32 + i * 3 + rr() * 2, gy = oy + (rr() - 0.5) * 7, w = 0.6 + rr() * 1.4; M.box(gx, gx + w, gy - 0.4 - rr() * 0.6, gy + 0.4 + rr() * 0.6, 7.1, 7.5 + rr() * 0.7, rr() > 0.5 ? '#b8bacc' : '#9294a8', { bias: -0.5 }); } });
    // spine top greebles and turret mounts
    { const rr = rnd(13); for (let i = 0; i < 26; i++) { const gx = -32 + i * 2.6 + rr() * 1.5, gy = (rr() - 0.5) * 9, w = 0.6 + rr() * 1.3; M.box(gx, gx + w, gy - 0.4 - rr() * 0.6, gy + 0.4 + rr() * 0.6, 5.2, 5.7 + rr() * 0.8, rr() > 0.5 ? '#babccc' : '#9294a8', { bias: -0.5 }); } }
    // stern engine block
    M.box(-60, -48, -9, 9, -4.6, 4.6, '#585a6c', { deco0: () => [[-5, -2], [0, -2], [5, -2], [-5, 2], [0, 2], [5, 2]].map(([ey, ez]) => P(M.poly(M.ring3(-60.1, ey, ez, 1.9, 18)), '#14141c') + `<g ${glow('#9ad0ff', 2.4)}>${P(M.poly(M.ring3(-60.2, ey, ez, 1.3, 18)), '#bfe6ff')}</g>`).join('') });
    // the bridge tower, standing on its own at the stern: a neck, then the wide wedge of the bridge with its window band
    M.box(-44, -36, -2.2, 2.2, 5, 15, '#8a8ca0');
    M.sweep([[-1, -1], [1, -1], [1, 0.4], [0.6, 1], [-0.6, 1], [-1, 0.4]], [[-47, 6, 2.6, 0, 16.4], [-36, 7, 2.8, 0, 16.6], [-30, 4.6, 1.8, 0, 16.2]], '#b8bacc',
      { deco: (i, j, pp) => (j === 0 || j === 5 ? along(pp, 9, 0.55, (a, b) => R(a - 0.28, b - 0.12, 0.56, 0.24, '#8fd0ff', 'opacity=".95"')) : ''), deco1: (pp) => '' });
    M.box(-42, -40, -0.3, 0.3, 19, 25, '#9a9cb0'); M.box(-44, -38, -3, 3, 19.4, 19.8, '#a4a6b8');
    let g = M.draw();
    const tip = M.pr([-41, 0, 25.4]); g += C(tip[0], tip[1], 0.5 * s, '#ff3a5a', glow('#ff3a5a', 1.2));
    malev5.mouths = [-1, 1].map((sd) => M.pr([40, sd * 22, 1])); malev5.bow = M.pr([58, 0, -0.4]);
    return g; };

  // A Venator in the distance, round 5: the red-striped arrowhead with its dorsal ridge, flight deck seam,
  // twin command towers with their sensor globes, the flank trench and engine glow.
  const ven5 = (x, y, s, f = 1) => T(x, y, s, `<g transform="scale(${f} 1)">`
    + P('M-22 2.4 L18 -0.6 L21 1.2 L18 4 L-22 4.4Z', '#6a707c') + P('M-22 2.4 L18 -0.6 L21 1.2 L-22 3Z', '#8a909c')
    + P('M-22 2.4 L16 -6.4 L18 -0.6Z', '#e4e8ee') + P('M-22 2.4 L16 -6.4 L-4 -1.6Z', '#f4f6f9') + L(-22, 2.4, 17, -3.6, '#b4bac4', 0.35)
    + P('M-18 1.2 L12 -5 L13 -4.2 L-17 2Z', '#c8102e') + P('M-10 -0.6 L10 -4.6 L10.6 -4 L-9.6 0Z', '#c8102e', 'opacity=".75"')
    + Array.from({ length: 6 }, (_, i) => L(-14 + i * 5, 1.8 - i * 1.15, -12 + i * 5, 2.8 - i * 0.9, '#9aa0aa', 0.2)).join('')
    + windows(-18, 3.4, 16, 1.8, 18, '#ffe6a8', 0.5, 0.2, 0.7)
    + P('M6 -3.6 L8.4 -4.2 L9.2 -8.8 L7.4 -8.6Z', '#c8ced8') + P('M10.4 -4.6 L12.6 -5 L13.2 -9.4 L11.4 -9.2Z', '#aab2be')
    + P('M6.6 -8.6 L10.2 -9.2 L10.4 -10 L6.8 -9.4Z', '#e4e8ee') + P('M10.8 -9.2 L14.2 -9.8 L14.4 -10.6 L11 -10Z', '#dce2ea')
    + C(8.6, -10.2, 0.55, '#c8ced8') + C(12.6, -10.9, 0.55, '#c8ced8') + R(7.4, -9.2, 2, 0.3, '#8fd0ff') + R(11.6, -9.8, 2, 0.3, '#8fd0ff')
    + `<g ${glow('#8fd0ff', 1.4)}>${C(21.2, 1, 0.8, '#bfe6ff')}${C(21.2, 2.6, 0.8, '#bfe6ff')}${C(20.8, 3.8, 0.6, '#bfe6ff')}</g>` + '</g>');
  // Jedi starfighters from the game's own ship art, turned to face their heading; Anakin's Delta-7 in yellow.
  const jediShip = (k, x, y, s, a, yellow) => { let sv = (K.SHIPS && K.SHIPS[k]) ? K.SHIPS[k]() : ''; if (yellow) sv = sv.replace(/#c8302a/gi, '#e8b820').replace(/#f0e8e0/gi, '#f6e08a').replace(/#a89890/gi, '#b89a3a'); return sv ? `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s}) translate(-50 -50)">${sv}</g>` : ''; };
  const vult5 = (x, y, s, a = 0) => vulture3(x, y, s * 0.38, a);
  const boom = (x, y, r) => `<g ${glow('#ff8a3a', 2)}>${C(x, y, r, '#ff8a3a', 'opacity=".75"')}${C(x, y, r * 0.55, '#ffd27a')}${C(x, y, r * 0.22, '#fff')}</g>` + [0, 1.3, 2.5, 3.8, 5].map((t) => L(x + Math.cos(t) * r * 0.8, y + Math.sin(t) * r * 0.8, x + Math.cos(t) * r * 1.7, y + Math.sin(t) * r * 1.7, '#ffb84a', 0.25)).join('');

  CARD.r27_malevolence = () => rbg([[0, '#6a2aa8'], [0.45, '#2a0a4a'], [1, '#080214']], 100, 100, 0.75, 0.25, 0.9) + nebula([[70, 20, 26, 12, '#c86aff', 0.14]]) + starsIn(23, 50, 100, 100)
    + ven5(82, 12, 0.6, -1) + ven5(64, 8, 0.36, -1)
    + malev5(54, 60, 0.74, { yaw: -0.7, pitch: 0.36 })
    + vult5(12, 18, 1.1, -10) + vult5(22, 26, 0.9, -14) + vult5(88, 86, 1, 8) + jediShip('delta7', 30, 14, 0.07, 120, true) + bolt(28, 16, 22, 24, '#4aff7a', 0.4);
  if (root.Art && root.Art.addArt) root.Art.addArt('char', 'r27_malevolence', CARD.r27_malevolence);
  S.malev_f = () => { let g = rbg([[0, '#5a1a8a'], [0.5, '#1e0838'], [1, '#05020c']], 160, 90, 0.72, 0.3, 0.85) + nebula([[120, 22, 44, 18, '#c86aff', 0.14], [30, 72, 44, 14, '#6a2aa8', 0.16]]) + starsIn(19, 90, 160, 90);
    // the Republic fleet, top right
    g += ven5(152, 34, 0.3, -1) + ven5(108, 10, 0.34, -1) + ven5(132, 24, 0.48, -1) + ven5(146, 12, 0.66, -1) + ven5(124, 6, 0.26, -1)
      + bolt(138, 16, 118, 30, '#4a8aff', 0.4) + bolt(126, 26, 110, 36, '#4a8aff', 0.35) + bolt(150, 14, 136, 26, '#4a8aff', 0.35);
    g += root.__malev6 ? root.__malev6(76, 50, 0.6, -1) : '';
    // the dogfight: Jedi starfighters and ARC-170s tangling with small swarms of vultures
    g += [[10, 12, -10], [18, 22, -16], [4, 18, -6], [30, 8, -20], [118, 66, 10], [128, 74, 6], [104, 78, 14], [146, 60, 4], [150, 80, 12], [40, 82, 4], [52, 76, 10], [96, 20, -8], [84, 12, -4]].map(([px, py, a]) => vult5(px, py, 1, a)).join('');
    g += jediShip('delta7', 44, 30, 0.075, -60, true) + jediShip('delta7', 40, 16, 0.06, -40) + jediShip('arc170', 140, 66, 0.07, -110) + jediShip('delta7', 112, 70, 0.055, 240, true) + jediShip('arc170', 62, 86, 0.06, -80) + jediShip('delta7', 100, 28, 0.05, -100);
    g += bolt(41, 27, 34, 16, '#4aff7a', 0.35) + bolt(37, 13, 31, 9, '#4aff7a', 0.35) + bolt(134, 68, 124, 72, '#ff5a3a', 0.35) + bolt(110, 72, 118, 76, '#4aff7a', 0.35) + bolt(64, 84, 52, 78, '#ff5a3a', 0.35) + bolt(98, 26, 94, 21, '#4aff7a', 0.35)
      + boom(28, 7, 1.4) + boom(126, 70, 1.2) + boom(48, 80, 1);
    // round 6: the Republic presses the attack. A second Venator group low on the right, Y-wing bombers and more
    // Jedi starfighters on attack runs, and Venator broadsides hitting the Malevolence's hull.
    g += ven5(150, 72, 0.5, -1) + ven5(128, 84, 0.36, -1) + ven5(156, 56, 0.28, -1) + ven5(96, 4, 0.22, -1);
    g += jediShip('ywing', 112, 30, 0.06, -100) + jediShip('ywing', 120, 34, 0.055, -100) + jediShip('ywing', 116, 38, 0.05, -100) + jediShip('arc170', 70, 14, 0.06, -120) + jediShip('arc170', 78, 18, 0.055, -120) + jediShip('delta7', 140, 40, 0.05, -95, true) + jediShip('delta7', 16, 74, 0.055, -30);
    const hit = (x, y) => `<g ${glow('#9ad0ff', 2)}>${C(x, y, 1.1, '#bfe6ff', 'opacity=".85"')}${C(x, y, 0.5, '#fff')}</g>`;
    g += bolt(144, 70, 112, 47.6, '#4a8aff', 0.45) + bolt(126, 82, 102, 53.6, '#4a8aff', 0.4) + bolt(150, 58, 116, 50, '#4a8aff', 0.4) + hit(112, 47.6) + hit(102, 53.6) + hit(116, 50)
      + bolt(110, 31, 96, 38, '#4a8aff', 0.3) + bolt(118, 35, 104, 42, '#4a8aff', 0.3) + bolt(15, 72, 8, 66, '#4aff7a', 0.3) + boom(7, 64, 1);
    return g; };
  // Death Star gunners, round 5: much less helmet. The dome now hugs the head, rising only a little above the brow
  // and barely wider than the face, with the centre ridge and a small flare at the neck, like the reference photo.
  const gunnerHead4 = (x, y, s, o = {}) => T(x, y, s, P('M-7.6 10 C-8 6 -8.2 2 -7.8 -1 C-7.2 -5 -4 -6.8 0 -7 C4 -6.8 7.2 -5 7.8 -1 C8.2 2 8 6 7.6 10 L9.2 11.4 L-9.2 11.4Z', '#141419', 'stroke="#4a4a58" stroke-width=".5"')
    + P('M-1 -6.9 C-0.5 -7.3 0.5 -7.3 1 -6.9 L1.3 0.6 L-1.3 0.6Z', '#2a2a34') + L(0, -7, 0, 0.4, '#6a6a7a', 0.35)
    + P('M-5.8 -3 C-4.8 -5 -3 -6 -1.6 -6.3', 'none', 'stroke="#5a5a6a" stroke-width=".8" opacity=".8" stroke-linecap="round"')
    + P('M-9.2 11.4 L-7.6 10 L-5.6 10 L-5.4 12.2Z M9.2 11.4 L7.6 10 L5.6 10 L5.4 12.2Z', '#0c0c10')
    + P('M-5.6 1 L5.6 1 L5.2 10 C4 13 -4 13 -5.2 10Z', o.skin || SKIN) + P('M-6 0 L6 0 L6 2.2 L-6 2.2Z', '#0c0c10')
    + (o.visor ? P('M-5.6 2.2 L5.6 2.2 L5.2 6.2 L-5.2 6.2Z', '#1a1e26') + L(-4.6, 3, 3, 3, '#5a6a8a', 0.4) : R(-3.6, 4.4, 2.2, 0.7, '#2a1a14') + R(1.4, 4.4, 2.2, 0.7, '#2a1a14'))
    + L(-1, 9.4, 1, 9.4, '#8a5a4a', 0.4) + P('M-5.4 3 L-5 10.6 L-3 12.6', 'none', 'stroke="#0c0c10" stroke-width=".9"') + P('M5.4 3 L5 10.6 L3 12.6', 'none', 'stroke="#0c0c10" stroke-width=".9"') + R(-6.6, 3.8, 1.2, 2.4, '#26262e') + R(5.4, 3.8, 1.2, 2.4, '#26262e'));
  CARD.r27_gunchief = ((base) => () => base().replace(gunnerHead3(50, 50, 1.9), gunnerHead4(50, 50, 1.9)))(CARD.r27_gunchief);
  CARD.r27_gunner = ((base) => () => base().replace(gunnerHead3(50, 54, 2.1, { visor: true }), gunnerHead4(50, 54, 2.1, { visor: true })))(CARD.r27_gunner);
  S.trench_g = ((base) => () => { let g = base(); [[58, 52, 0.62], [80, 50, 0.7], [102, 52, 0.62], [30, 60, 0.7], [130, 60, 0.7]].forEach(([gx, gy, k], i) => { g = g.replace(gunnerHead3(gx, gy, k, { visor: i === 1 || i === 4 }), gunnerHead4(gx, gy, k, { visor: i === 1 || i === 4 })); }); return g; })(S.trench_g);
  for (const k of ['r27_gunchief', 'r27_gunner']) if (root.Art && root.Art.addArt) root.Art.addArt('char', k, CARD[k]);
  // Max Rebo, round 5: a proper elephant trunk. Thick at the face, ringed with wrinkles, hanging down over the organ
  // keys and curling up at the tip.
  const trunk = (x, y, s) => T(x, y, s, P('M-1.7 -13.4 C-2.1 -11 -1.6 -8.4 -0.9 -6.2 C-0.4 -4.6 0.4 -3.6 1.6 -3.8 C2.6 -4 2.8 -5.2 2 -5.6 C1.4 -5.9 1 -5.2 0.9 -5.2 C0.5 -6.2 0.5 -8.6 0.8 -10.6 C1 -11.8 1.6 -12.8 1.7 -13.4', '#3a78d8', 'stroke="#22489a" stroke-width=".3"') + E(0, -13.6, 2.2, 1.1, '#4a88e4')
    + P('M-1.7 -13.4 C-2.1 -11 -1.6 -8.4 -0.9 -6.2 C-0.6 -5.4 -0.3 -4.8 0 -4.4 C-0.6 -6.4 -1 -9 -0.6 -13.4Z', '#2a5ab0', 'opacity=".7"')
    + [-11.8, -10.6, -9.4, -8.2, -7.1].map((ty, i) => P(`M${-1.8 + i * 0.1} ${ty} Q${-0.5 + i * 0.1} ${ty + 0.5} ${0.8 + i * 0.05} ${ty - 0.1}`, 'none', 'stroke="#22489a" stroke-width=".22" opacity=".9"')).join('')
    + E(2.1, -4.6, 0.35, 0.3, '#16306a'));
  S.jabba_g = ((base) => () => base().replace(maxRebo(10, 62, 0.92), maxRebo(10, 62, 0.92).replace(/<path d="M-0\.9 -13\.4[^>]*>(<\/path>)?/, '').replace(/<circle cx="0\.9" cy="-7\.4"[^>]*>(<\/circle>)?/, '') + trunk(10, 62, 0.92)))(S.jabba_g);
  // ---- Round 6 ----
  // Kom'rk-class fighter: Death Watch's heavy fighter, now a full 3D-shaded hull. The long armoured fuselage with the
  // big round cockpit window in the nose, three wings in flight position (one up, two angled down and out) carrying
  // the Death Watch blue, wingtip cannons, panel seams and the triple engine glow.
  const komrk3d = (x, y, s, cam = {}) => { const M = M3(Object.assign({ yaw: -0.55, pitch: 0.22, dist: 200, f: 200, x, y, s, light: [0.6, -0.5, 0.8] }, cam));
    const HULL = '#7a8290', BLUE = '#2a6ad8';
    const sec = [[-1, 0], [-0.7, 0.75], [0, 1], [0.7, 0.75], [1, 0], [0.7, -0.75], [0, -1], [-0.7, -0.75]];
    M.sweep(sec, [[-32, 4.6, 4.6], [-20, 5.6, 5.6], [6, 5.8, 6], [18, 5.4, 5.8], [26, 5, 5.4], [30, 4.4, 4.8]], HULL,
      { sub: 2, cap0: '#3a404a', deco: (i, j, pp) => (j === 2 && i > 1 && i < 7 ? P(patch(pp, 0.05, 0.95, 0.35, 0.65), BLUE) : '') + ((j === 1 || j === 3) && i < 8 ? along(pp, 2, 0.5, (a, b) => R(a - 0.4, b - 0.15, 0.8, 0.3, '#2a3038')) : ''),
        cap1: '#4a525e', deco1: () => { const w = M.ring3(30.1, 0, 0.6, 3.4, 28), w2 = M.ring3(30.1, 0, 0.6, 2.8, 28); const c0 = M.pr([30.1, 0, 0.6]);
          return P(M.poly(w), '#2a3038') + P(M.poly(w2), '#4a7aaa') + P(M.poly(M.ring3(30.1, 0, 1.6, 1.4, 20)), '#8fc4ee', 'opacity=".55"') + [0, 1, 2, 3, 4, 5].map((q) => { const e = w2[Math.round(q * 28 / 6) % 28]; return L(c0[0], c0[1], e[0], e[1], '#1a2028', 0.3); }).join('') + P(M.poly(M.ring3(30.1, 0, 0.6, 0.9, 16)), '#2a3038'); }, deco0: () => [[-2.4, 0], [2.4, 0], [0, 2.4]].map(([ey, ez]) => P(M.poly(M.ring3(-32.1, ey, ez, 1.5, 16)), '#14181e') + `<g ${glow('#8fd0ff', 2.4)}>${P(M.poly(M.ring3(-32.2, ey, ez, 1, 16)), '#cfeaff')}</g>`).join('') });
    // the cockpit: a big round window set into the upper nose, with its frame bars
    { const rr = rnd(5); for (let i = 0; i < 12; i++) { const gx = -26 + i * 3.6, w = 0.8 + rr() * 1.6, gy = (rr() - 0.5) * 4; M.box(gx, gx + w, gy - 0.5, gy + 0.5 + rr() * 0.6, 5.6, 6.1 + rr() * 0.5, rr() > 0.5 ? '#9aa2ae' : '#6a727e', { bias: -0.5 }); } }
    // three wings in flight position, each a tapered plate with a blue band and a cannon at its tip
    [[90, 1], [-25, 0.85], [205, 0.85]].forEach(([deg, k]) => { const a = deg * Math.PI / 180, dy = Math.cos(a), dz = Math.sin(a); const r0 = 4.8, r1 = 4.8 + 20 * k;
      const p = (xx, r) => [xx, dy * r, dz * r];
      const plate = [p(-30, r0), p(4, r0), p(-10, r1), p(-26, r1)];
      M.face(plate, '#6a727e', [-12, 0, 0], { both: true, deco: (pp) => { const at = (u, t) => [pp[0][0] + (pp[3][0] - pp[0][0]) * t + ((pp[1][0] + (pp[2][0] - pp[1][0]) * t) - (pp[0][0] + (pp[3][0] - pp[0][0]) * t)) * u, pp[0][1] + (pp[3][1] - pp[0][1]) * t + ((pp[1][1] + (pp[2][1] - pp[1][1]) * t) - (pp[0][1] + (pp[3][1] - pp[0][1]) * t)) * u];
        const band = [at(0.08, 0.55), at(0.92, 0.55), at(0.92, 0.72), at(0.08, 0.72)]; let o = P(M.poly(band), BLUE);
        for (let i = 1; i < 6; i++) { const a1 = at(i / 6, 0.05), a2 = at(i / 6, 0.95); o += L(a1[0], a1[1], a2[0], a2[1], '#4a525e', 0.15); }
        const b1 = at(0, 0.3), b2 = at(1, 0.3); o += L(b1[0], b1[1], b2[0], b2[1], '#4a525e', 0.15); return o; } });
      M.sweep([[-1, -1], [1, -1], [1, 1], [-1, 1]], [[-26, 0.7, 0.7, dy * r1, dz * r1], [-2, 0.5, 0.5, dy * r1, dz * r1]], '#3a404a', { bias: -0.5 }); });
    const g = M.draw(); komrk3d.nose = M.pr([31, 0, 0]); komrk3d.tips = [90, -25, 205].map((d, i) => { const a = d * Math.PI / 180, r = 4.8 + 20 * (i ? 0.85 : 1); return M.pr([-2, Math.cos(a) * r, Math.sin(a) * r]); }); return g; };
  CARD.r27_komrk = () => { let g = bg([[0, '#05101a'], [1, '#0c1c2c']]) + nebula([[24, 22, 26, 10, '#2a4a7a', 0.16]]) + starsIn(61, 60, 100, 100)
      + planet(84, 90, 30, '#9aa8b4', '#2a343c') + C(84, 90, 30, 'none', 'stroke="#cfe0ff" stroke-width=".4" opacity=".4"');
    // Concordia's moon base: a few domes catching light on the horizon
    g += [[66, 70, 2.2], [72, 66, 1.6], [78, 64.5, 1.3]].map(([dx, dy, r]) => E(dx, dy, r, r * 0.6, '#c8d4de', 'opacity=".7"') + C(dx, dy - r * 0.2, 0.25, '#ffd27a')).join('');
    g += komrk3d(84, 20, 0.3, { yaw: -0.8, pitch: 0.3 }) + komrk3d(14, 82, 0.24, { yaw: -1.1, pitch: 0.3 });
    g += komrk3d(48, 44, 1.25, { yaw: -0.95, pitch: 0.32 }); const T2 = komrk3d.tips, N = komrk3d.nose;
    g += bolt(T2[1][0], T2[1][1], T2[1][0] + 30, T2[1][1] + 6, '#ff4a4a', 0.5) + bolt(T2[0][0], T2[0][1], T2[0][0] + 34, T2[0][1] - 2, '#ff4a4a', 0.5) + C(N[0], N[1], 0.6, '#ff4a4a', 'opacity=".6"');
    return g; };
  if (root.Art && root.Art.addArt) root.Art.addArt('char', 'r27_komrk', CARD.r27_komrk);

  // Bib Fortuna, round 6: the two head-tails grow from the top and back of his skull (not his cheeks). One drapes
  // over his left shoulder and down his chest; the other wraps once around his neck, the way he wears it in the film.
  CARD.r27_bib = () => { let g = bg([[0, '#2a1608'], [1, '#0c0703']]);
    // Jabba's palace behind him: a carved stone arch and two torches
    g += P('M8 100 L8 30 Q8 6 50 4 Q92 6 92 30 L92 100 L80 100 L80 32 Q80 16 50 15 Q20 16 20 32 L20 100Z', '#3e2814') + P('M20 100 L20 32 Q20 16 50 15 Q80 16 80 32 L80 100Z', '#170c05')
      + Array.from({ length: 7 }, (_, i) => L(8, 36 + i * 9, 20, 36 + i * 9, '#2a1a0c', 0.5) + L(80, 36 + i * 9, 92, 36 + i * 9, '#2a1a0c', 0.5)).join('');
    g += [14, 86].map((tx) => R(tx - 1, 40, 2, 7, '#5a3a1a') + `<g ${glow('#ffa040', 3)}>${E(tx, 37, 2, 3.4, '#ff8a2a')}${E(tx, 37.8, 1, 1.8, '#ffe08a')}</g>` + E(tx, 40, 10, 12, '#ff8a2a', 'opacity=".08"')).join('');
    const SK = '#e6d6c4', SH = '#c4b2a0', DK = '#a8968a';
    // the far ends of both lekku, behind him
    g += P('M57 26 C68 24 74 34 72 48 C71 58 68 66 66 72 L61 71 C63 63 65 55 65 47 C65 37 61 31 55 31Z', SH);
    // robe and shoulders
    g += P('M18 100 C18 80 26 66 50 62 C74 66 82 80 82 100Z', '#2a1e1a') + P('M50 62 C44 70 42 86 44 100 L40 100 C36 86 36 72 44 63Z', '#3a2a22') + P('M50 62 C56 70 58 86 56 100 L60 100 C64 86 64 72 56 63Z', '#1e1410');
    g += P('M33 66 L50 76 L67 66 L66 72 L50 82 L34 72Z', '#4a3018') + L(36, 70, 50, 79, '#c8a040', 0.6) + L(64, 70, 50, 79, '#c8a040', 0.6) + C(50, 80, 1.6, '#c8a040') + C(50, 80, 0.8, '#8a2a1a');
    // neck
    g += P('M45 48 L55 48 L54 62 L46 62Z', SH);
    // the right lek wrapped once around the neck (the front loop)
    g += P('M41 54 C44 58 56 58 60 53 C62 51 64 52 63 55 C59 61 43 62 39 57 C38 55 40 53 41 54Z', SK, `stroke="${DK}" stroke-width=".3"`) + [44, 48, 52, 56].map((wx) => L(wx, 56.8 + (wx === 44 || wx === 56 ? -0.4 : 0.2), wx + 0.6, 59.4, DK, 0.25)).join('');
    // the lekku roots: both rise out of the top-back of the skull, thick where they leave it
    g += P('M43 15 C38 13 33 16 31 24 C29 32 30 44 31 56 C32 68 34 78 37 90 L43 89 C41 78 39 67 38 56 C37 44 37 32 40 25 C41 21 43 19 46 18Z', SK, `stroke="${DK}" stroke-width=".3"`)
      + P('M31 24 C29 32 30 44 31 56 C32 68 34 78 37 90 L39 90 C36 78 34 66 33.6 56 C33 44 32 32 33 24Z', SH, 'opacity=".7"')
      + [30, 38, 46, 54, 62, 70, 78].map((ly, i) => P(`M${31.4 + i * 0.3} ${ly} Q${35 + i * 0.4} ${ly + 1} ${38.2 + i * 0.5} ${ly - 0.2}`, 'none', `stroke="${DK}" stroke-width=".25" opacity=".8"`)).join('');
    // head: tall bald dome, hollow cheeks, narrow chin
    g += P('M50 12 C59 12 63 20 63 28 C63 36 60 42 57 47 C55 50 52.5 52 50 52 C47.5 52 45 50 43 47 C40 42 37 36 37 28 C37 20 41 12 50 12Z', SK);
    g += P('M37 28 C37 36 40 42 43 47 C45 50 47.5 52 50 52 L50 12 C41 12 37 20 37 28Z', SH, 'opacity=".35"');
    g += P('M41 36 C42 40 43 43 45 45', 'none', `stroke="${DK}" stroke-width=".6" opacity=".8"`) + P('M59 36 C58 40 57 43 55 45', 'none', `stroke="${DK}" stroke-width=".6" opacity=".8"`);
    // face: heavy brow, sunken dark eyes with a red glint, long thin nose, sly smile with pointed teeth
    g += P('M41.5 29 C44 27 47 27.4 48.4 29 M51.6 29 C53 27.4 56 27 58.5 29', 'none', `stroke="${DK}" stroke-width="1.1" stroke-linecap="round"`);
    g += E(44.6, 31.4, 2.6, 1.5, '#5a3a3a') + E(55.4, 31.4, 2.6, 1.5, '#5a3a3a') + C(44.8, 31.4, 0.9, '#e03a2a') + C(55.2, 31.4, 0.9, '#e03a2a') + C(45.1, 31.1, 0.3, '#fff') + C(55.5, 31.1, 0.3, '#fff');
    g += P('M50 30 L49 39 C49.4 40.2 50.6 40.2 51 39Z', SH) + L(48.6, 39.6, 47.8, 40.2, DK, 0.35) + L(51.4, 39.6, 52.2, 40.2, DK, 0.35);
    g += P('M45 44 C47 45.6 53 45.6 55.6 43.4 C53 47 47 47.2 45 44Z', '#6a2a2a') + P('M47 44.8 L47.6 46 L48.2 45 M51.8 45 L52.4 46 L53 44.8', '#f4f0e0');
    return g; };
  if (root.Art && root.Art.addArt) root.Art.addArt('char', 'r27_bib', CARD.r27_bib);
  // ---- Round 7: rebuilt from the owner's reference pictures ----
  // The Malevolence, side on, the way it reads on screen: a long shark-and-alligator hull ending in a sharp bird's
  // beak; a raised upper deck with a jagged crest like a Venator's top; a lit window band between the upper deck and
  // the swooped blade of the lower hull; the great circular ion cannon ring and the drum pod on its flank; and the
  // swept-back bridge tower rising from the stern. Drawn bow-left; f = -1 points the bow right.
  const malev6 = (x, y, s, f = 1, o = {}) => { const L1 = o.light || '#aeb6cc', MID = o.mid || '#6e7690', DK = o.dark || '#353a4c';
    const [ug, ud] = LG([[0, L1], [0.55, MID], [1, '#4a5068']], 0, 0, 0, 1); const [lg, ld] = LG([[0, '#4a5068'], [0.6, DK], [1, '#1e212c']], 0, 0, 0, 1);
    const top = [[-100, 0], [-80, -3], [-60, -6.4], [-30, -9.8], [0, -12.2], [30, -13], [60, -12], [80, -10.4], [100, -6.4]];
    const topY = (xx) => { for (let i = 1; i < top.length; i++) if (xx <= top[i][0]) { const [a, b] = [top[i - 1], top[i]]; return a[1] + (b[1] - a[1]) * (xx - a[0]) / (b[0] - a[0]); } return -6; };
    const rr = rnd(o.seed || 77); let g = ud + ld;
    // bridge neck behind the deck
    g += P('M72 -10 C79 -15 85 -23 88 -33 L94 -33 C92 -23 88 -15 83 -9Z', MID) + P('M88 -33 L94 -33 C92 -23 88 -15 83 -9 L80 -9.6 C85 -16 89 -24 90.6 -33Z', DK, 'opacity=".55"');
    // lower hull: a long blade that swoops down under the middle and sweeps back up to the stern
    g += P('M-96 2.4 C-74 5 -46 10.6 -14 16.6 C6 20 26 20.4 46 17 C66 13.4 86 8.6 102 4.6 L102 2 L-96 1Z', lg);
    g += P('M-96 2.4 C-74 5 -46 10.6 -14 16.6 C6 20 26 20.4 46 17 C66 13.4 86 8.6 102 4.6', 'none', `stroke="${L1}" stroke-width=".5" opacity=".55"`);
    g += P('M-40 9.6 C-20 14 0 17.4 18 18 L16 15.6 C0 15 -18 12 -38 8Z', DK, 'opacity=".7"') + Array.from({ length: 14 }, (_, i) => { const xx = -80 + i * 13; return L(xx, 3, xx + 4, 6 + Math.max(0, 9 - Math.abs(xx - 10) / 8), '#262a38', 0.3); }).join('');
    // the lit window band between the decks
    g += P('M-80 -1.4 L74 -2.6 L80 7.6 L-72 6.4Z', '#12141c');
    for (let row = 0; row < 6; row++) for (let xx = -74; xx < 72; xx += 1.6) { if (rr() < 0.42 || (row > 3 && (xx < -66 + row * 2 || xx > 70))) continue; const yy = -1.2 + row * 1.35 + (xx + 74) * -0.006; g += R(xx.toFixed(1), yy.toFixed(2), 0.9, 0.5, rr() > 0.15 ? '#ffd860' : '#fff2b0', `opacity="${(0.55 + rr() * 0.45).toFixed(2)}"`); }
    // upper deck: rises from the beak, sloped armour facets, a jagged Venator-style crest along the top
    g += P('M-100 0 C-80 -3 -60 -6.6 -30 -10 C0 -12.6 30 -13.2 60 -12.2 C78 -11.4 92 -9.4 102 -6.2 L102 -1.6 L74 -2.6 L-80 -1.4Z', ug);
    g += P('M-100 0 C-80 -3 -60 -6.6 -30 -10 C0 -12.6 30 -13.2 60 -12.2 C78 -11.4 92 -9.4 102 -6.2 L102 -4.4 C90 -7.4 76 -9.2 60 -9.8 C30 -10.6 0 -10 -30 -7.6 C-60 -4.6 -80 -1.6 -100 0Z', '#d4dae8', 'opacity=".35"');
    g += L(-90, -1, 100, -3.4, '#2a2e3c', 0.35) + Array.from({ length: 22 }, (_, i) => { const xx = -84 + i * 8.6; return L(xx, topY(xx) + 0.6, xx - 2, -1.6, '#3e4458', 0.22); }).join('');
    for (let xx = -62; xx < 70; xx += 2.2 + rr() * 1.6) { const ty = topY(xx), h = 0.8 + rr() * (xx > -40 && xx < 40 ? 2.6 : 1.4), w = 0.8 + rr() * 1.4; g += P(`M${xx.toFixed(1)} ${(ty + 0.4).toFixed(2)} L${(xx + w * 0.3).toFixed(1)} ${(ty - h).toFixed(2)} L${(xx + w).toFixed(1)} ${(ty - h * 0.7).toFixed(2)} L${(xx + w * 1.2).toFixed(1)} ${(ty + 0.4).toFixed(2)}Z`, rr() > 0.5 ? MID : '#5a6078'); }
    g += [[-78, 66, -1.6, 0.9], [-60, 50, 0.6, 0.7], [-40, 30, 2.8, 0.5]].map(([a, b, yy, op], k) => P(`M${a} ${yy} L${b} ${yy - 1.4} L${b + 8} ${yy - 0.6} L${b + 2} ${yy + 1.1} L${a + 10} ${yy + 1.4}Z`, k ? MID : L1, `opacity="${op}"`) + L(a + 2, yy + 1.2, b + 4, yy - 0.2, '#262a38', 0.25)).join('');
    g += P('M-72 6.4 L80 7.6 C70 9.6 50 12 30 13 C0 13.4 -30 11 -60 7.6Z', '#4a5068', 'opacity=".9"') + L(-70, 6.6, 78, 7.8, L1, 0.3);
    // the beak: upper and lower jaws meeting in a needle point, a dark seam and running lights
    // round 8: an alligator's jaws. The long upper snout overhangs a shorter lower jaw with a dark gap between them,
    // ridged along the top, a serrated lip, and a dim glow deep in the mouth
    g += P('M-103 -0.4 L-60 -4.4 L-54 -1.2 L-60 -0.6Z', '#c8d0e0', 'opacity=".55"') + P('M-103 -0.4 C-90 -1.6 -74 -2.6 -60 -3.2', 'none', `stroke="${L1}" stroke-width=".35"`)
      + P('M-103 -0.2 L-56 -1.4 L-55 3.8 L-92 2.4Z', '#07080c') + P('M-92 1.6 L-56 0.4 L-55.6 2.6 L-88 2.2Z', '#ff6a3a', `opacity=".16" ${glow('#ff6a3a', 1.2)}`)
      + Array.from({ length: 12 }, (_, k) => { const xx = -98 + k * 3.6, yy = -0.3 - k * 0.1; return P(`M${xx} ${yy} L${xx + 1.2} ${yy + 0.45} L${xx + 2.2} ${yy - 0.05}Z`, '#3a4054'); }).join('')
      + P('M-92 2.4 L-55 3.8 L-54 6.2 L-62 7 L-84 5Z', '#5a6078') + P('M-92 2.4 L-55 3.8 L-55 4.6 L-90 3Z', L1, 'opacity=".45"') + Array.from({ length: 9 }, (_, k) => { const xx = -88 + k * 3.8, yy = 2.6 + k * 0.13; return P(`M${xx} ${yy} L${xx + 1} ${yy - 0.4} L${xx + 2} ${yy + 0.05}Z`, '#3a4054'); }).join('')
      + [-76, -68, -62].map((xx) => C(xx, 4.4 + (xx + 76) * 0.06, 0.28, '#ffd860', 'opacity=".8"')).join('') + [-84, -76, -68].map((xx) => C(xx, -2 - (xx + 84) * 0.05, 0.28, '#ffd860', 'opacity=".8"')).join('') + C(-103, -0.4, 0.5, '#ff3a5a', glow('#ff3a5a', 1));
      + [-90, -82, -74, -66].map((xx) => C(xx, 0.5 + (xx + 100) * 0.008, 0.35, '#ffd860', 'opacity=".9"')).join('') + C(-100, 0.2, 0.5, '#ff3a5a', glow('#ff3a5a', 1));
    // the drum pod behind the cannon, with its circular end and bands
    g += R(36, -8, 24, 17, MID, 'rx="8"') + R(36, -8, 24, 5, '#c8d0e0', 'rx="4" opacity=".25"') + [42, 48, 54].map((xx) => L(xx, -7.6, xx, 8.6, '#3a4054', 0.35)).join('');
    g += C(54, 0.5, 7.4, '#4a5068') + C(54, 0.5, 7.4, 'none', `stroke="${L1}" stroke-width=".5"`) + C(54, 0.5, 5.2, '#2a2e3c') + C(54, 0.5, 3, MID) + C(54, 0.5, 1.4, '#1a1c26');
    // the great ion cannon ring on the flank
    g += C(22, 1, 15.4, '#2a2e3c') + C(22, 1, 15, MID) + C(22, 1, 15, 'none', `stroke="${L1}" stroke-width=".7"`) + C(22, 1, 12.6, '#1a1c26') + C(22, 1, 12.6, 'none', 'stroke="#5a6078" stroke-width=".5"');
    g += Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 6.283; return L(22 + Math.cos(a) * 5.4, 1 + Math.sin(a) * 5.4, 22 + Math.cos(a) * 12.4, 1 + Math.sin(a) * 12.4, '#4a5068', 0.6); }).join('');
    g += Array.from({ length: 20 }, (_, i) => { const a = i / 20 * 6.283; return C(22 + Math.cos(a) * 13.8, 1 + Math.sin(a) * 13.8, 0.32, '#ffd860', 'opacity=".7"'); }).join('');
    g += C(22, 1, 5.6, '#5a6078') + C(22, 1, 5.6, 'none', `stroke="${L1}" stroke-width=".4"`) + `<g ${glow('#7ad8ff', 3)}>${C(22, 1, 3.4, '#7ad8ff', 'opacity=".9"')}${C(22, 1, 1.4, '#fff')}</g>`;
    // round 8: more detail on the cannon section. Armour plates and rivets around the great ring, three heavy struts
    // across its throat, a housing linking it to the deck, banded drum with port lights and conduits into the ring.
    g += P('M10 -12 C14 -15.6 30 -15.6 34 -12 L32 -10 C28 -12.6 16 -12.6 12 -10Z', MID) + P('M10 -12 C14 -15.6 30 -15.6 34 -12 L33 -13 C28 -15 16 -15 11 -13Z', L1, 'opacity=".6"');
    g += Array.from({ length: 16 }, (_, k) => { const a0 = k / 16 * 6.283 + 0.06, a1 = (k + 1) / 16 * 6.283 - 0.06, r0 = 15, r1 = 16.6; const q = (a, r) => `${(22 + Math.cos(a) * r).toFixed(2)} ${(1 + Math.sin(a) * r).toFixed(2)}`; return P(`M${q(a0, r0)} L${q(a0, r1)} L${q(a1, r1)} L${q(a1, r0)}Z`, k % 2 ? MID : '#5a6078', `stroke="${DK}" stroke-width=".2"`); }).join('');
    g += Array.from({ length: 32 }, (_, k) => { const a = k / 32 * 6.283; return C(22 + Math.cos(a) * 15.8, 1 + Math.sin(a) * 15.8, 0.18, '#c8d0e0', 'opacity=".7"'); }).join('');
    g += C(22, 1, 10, 'none', 'stroke="#3a4054" stroke-width=".5"') + C(22, 1, 8, 'none', 'stroke="#2a2e3c" stroke-width=".8"');
    g += [0.5, 2.6, 4.7].map((a) => P(`M${22 + Math.cos(a) * 5.4} ${1 + Math.sin(a) * 5.4} L${22 + Math.cos(a - 0.16) * 12.4} ${1 + Math.sin(a - 0.16) * 12.4} L${22 + Math.cos(a + 0.16) * 12.4} ${1 + Math.sin(a + 0.16) * 12.4}Z`, '#5a6078', `stroke="${L1}" stroke-width=".25"`)).join('');
    g += [40, 44, 50, 56].map((xx, k) => windows(xx, -6 + (k % 2), xx, 7, 6, '#ffd860', 0.5, 0.3, 0.7)).join('') + R(36, -1, 24, 1.2, '#3a4054') + R(36, 3.6, 24, 0.8, '#3a4054');
    g += P('M36 -5 C38 -5 38 -4 37 -3', 'none', 'stroke="#2a2e3c" stroke-width=".9"') + P('M36.4 5 C34 6 33 7 32 9', 'none', `stroke="#4a5068" stroke-width="1.2"`) + P('M36.4 -6 C34 -7 33 -9 31.6 -10', 'none', `stroke="#4a5068" stroke-width="1.2"`);
    // stern: engine block and glow
    g += P('M98 -6.6 L106 -5.6 L106 5 L100 5.6Z', '#2a2e3c') + `<g ${glow('#9ad0ff', 2.4)}>${[-3.6, -0.6, 2.4].map((ey) => E(106.4, ey, 0.8, 1.2, '#cfeaff')).join('')}</g>` + E(114, -0.6, 9, 4, '#9ad0ff', 'opacity=".06"');
    // bridge head: a flat swept wedge on top of the neck
    g += P('M82 -33 L104 -37.4 L110 -35.6 L105 -32.4 L86 -30.6Z', L1) + P('M86 -30.6 L105 -32.4 L104.6 -31 L87 -29.6Z', DK) + windows(88, -31.4, 104, -33, 10, '#ffd860', 0.8, 0.35, 0.9) + L(96, -36, 97, -40, L1, 0.4) + C(97, -40.4, 0.4, '#ff3a5a');
    return `<g transform="translate(${x} ${y}) scale(${s * f} ${s})">${g}</g>`; };

  // The Kom'rk-class fighter as a real, poseable 3D model. A long, narrow centre body with a needle nose and a stepped
  // cockpit, and two big swept blade wings hinged along its flanks. The wings swing on their hinge: 0 is flat in flight,
  // they pivot up from a hinge at their rear, so 90 stands them straight up like towers, as when landed. Five engines: three on
  // the body, one on each wing. Every colour comes from a skin, so other Mandalorian clans and factions can reuse it.
  root.__malev6 = malev6; root.__komrk7 = (...a) => komrk7(...a);
  const KOMRK_SKINS = { deathwatch: { hull: '#5a626e', wing: '#6a727e', a: '#2a6ad8', b: '#1a2028' }, mando: { hull: '#9aa4b0', wing: '#aab4c0', a: '#c8d4e0', b: '#3a4048' }, fett: { hull: '#5a7a5a', wing: '#6a8a5e', a: '#b8402a', b: '#2a2a1e' }, nite: { hull: '#3a3e46', wing: '#44484f', a: '#b8202a', b: '#14161a' } };
  const komrk7 = (x, y, s, o = {}) => { const sk = KOMRK_SKINS[o.skin || 'deathwatch'] || o.skin; const th = (o.wings == null ? 28 : o.wings) * Math.PI / 180;
    const M = M3(Object.assign({ yaw: -0.42, pitch: 0.95, dist: 220, f: 220, x, y, s, light: [0.5, -0.4, 0.9] }, o.cam || {}));
    const hex = [[-1, 0], [-0.6, 0.9], [0.6, 0.9], [1, 0], [0.6, -0.8], [-0.6, -0.8]];
    // centre body: needle nose, stepped cockpit, long spine
    M.sweep(hex, [[-40, 3.6, 3.2], [-20, 4, 3.6], [4, 4, 3.8], [16, 3.4, 3.4], [26, 2.4, 2.6], [36, 1.2, 1.4], [44, 0.2, 0.3]], sk.hull,
      { sub: 2, cap0: sk.b, deco: (i, j, pp) => (j === 1 && i >= 6 && i <= 8 ? P(patch(pp, 0.05, 0.95, 0.15, 0.85), '#2a4a6a') + P(patch(pp, 0.1, 0.5, 0.3, 0.5), '#8fc4ee', 'opacity=".5"') : '') + (j === 1 && i < 5 ? P(patch(pp, 0, 1, 0.42, 0.58), sk.a) : '') + (j === 2 && i < 6 ? P(patch(pp, 0, 1, 0.1, 0.9), sk.wing, 'opacity=".5"') : ''),
        deco0: () => [[-1.8, 0.4], [1.8, 0.4], [0, -1.4]].map(([ey, ez]) => P(M.poly(M.ring3(-40.1, ey, ez, 1.2, 14)), '#101216') + `<g ${glow('#8fd0ff', 2)}>${P(M.poly(M.ring3(-40.2, ey, ez, 0.8, 14)), '#cfeaff')}</g>`).join('') });
    // dorsal spine fin and greebles
    M.box(-34, -8, -0.5, 0.5, 3.2, 4.4, sk.wing); { const r = rnd(9); for (let i = 0; i < 9; i++) { const gx = -36 + i * 4 + r() * 2; M.box(gx, gx + 1 + r(), -2.4 + r() * 1.4, -1 + r() * 1.4, 3, 3.6 + r() * 0.5, '#8a929e', { bias: -0.4 }); } }
    // the wings: a thick blade outline in wing coordinates (u along the ship, w out from the hinge)
    const WING = [[22, 0], [10, 3.4], [-14, 13], [-34, 22], [-44, 23], [-42, 16], [-36, 10], [-42, 4], [-40, 0]];
    [-1, 1].forEach((sd) => { const hy = sd * 3.8, cph = Math.cos(th), sph = Math.sin(th);
      // the wing pivots on a hinge at its rear (u = -40): 0 lies flat along the body, 90 stands it straight up
      const pt = (u, w, t) => [-40 + (u + 40) * cph - t * sph, hy + sd * w, (u + 40) * sph + t * cph];
      const tk = (w) => 1.4 * (1 - w / 26);
      const upper = WING.map(([u, w]) => pt(u, w, tk(w) / 2)), lower = WING.map(([u, w]) => pt(u, w, -tk(w) / 2));
      const ctr = pt(-14, 8, 0);
      const wdeco = (sg) => (pp) => { const wp = (u, w) => M.pr(pt(u, w, sg * tk(w) / 2)); const band = [wp(12, 2.6), wp(-12, 12), wp(-30, 19.6), wp(-32, 17.6), wp(-14, 9.8), wp(10, 1.4)];
        let d = P(M.poly(band), sk.a); for (let k = 0; k < 6; k++) { const u = 12 - k * 8; const a = wp(u, 0.4), b = wp(u - 6, Math.min(22, 4 + k * 3.6)); d += L(a[0], a[1], b[0], b[1], sk.b, 0.15); }
        const r1 = wp(-6, 1), r2 = wp(-40, 1); d += L(r1[0], r1[1], r2[0], r2[1], sk.b, 0.25); const c1 = wp(-38, 21.4), c2 = wp(-44, 22.6); d += L(c1[0], c1[1], c2[0], c2[1], '#ffd27a', 0.3); return d; };
      M.face(upper, sk.wing, ctr, { deco: wdeco(1) });
      M.face(lower, sk.wing, ctr, { deco: wdeco(-1) });
      for (let i = 0; i < WING.length; i++) { const j = (i + 1) % WING.length; M.face([upper[i], upper[j], lower[j], lower[i]], sk.b, ctr); }
      // wing engine at the root's trailing edge, and a cannon at the wing's leading tip
      M.sweep(hex, [[-44, 1.4, 1.4, pt(0, 3, 0)[1], pt(0, 3, 0)[2]], [-34, 1.6, 1.6, pt(0, 3, 0)[1], pt(0, 3, 0)[2]]], sk.b, { bias: -0.5, deco0: () => { const c = pt(-44.1, 3, 0); return `<g ${glow('#8fd0ff', 2)}>${P(M.poly(M.ring3(c[0], c[1], c[2], 1, 12)), '#cfeaff')}</g>`; } });
      const cn = pt(-30, 21, 0); if (th < 0.3) M.sweep(hex, [[-36, 0.5, 0.5, cn[1], cn[2]], [-18, 0.4, 0.4, cn[1], cn[2]]], '#2a2e34', { bias: -0.6 });
      (komrk7.guns = komrk7.guns || [])[sd < 0 ? 0 : 1] = M.pr([-18, cn[1], cn[2]]); });
    komrk7.nose = M.pr([44, 0, 0]); return M.draw(); };

  CARD.r27_malevolence = () => rbg([[0, '#4a1a7a'], [0.5, '#1a0832'], [1, '#05020c']], 100, 100, 0.7, 0.3, 0.9) + nebula([[70, 20, 26, 12, '#a85aff', 0.12]]) + starsIn(23, 60, 100, 100)
    + ven5(84, 16, 0.5, -1) + ven5(66, 10, 0.3, -1)
    + `<g transform="rotate(-7 50 56)">${malev6(48, 58, 0.43, -1)}</g>`
    + vult5(12, 22, 1, -10) + vult5(20, 30, 0.9, -14) + vult5(84, 86, 0.9, 8) + jediShip('delta7', 30, 16, 0.07, 120, true) + bolt(28, 18, 20, 26, '#4aff7a', 0.4) + bolt(78, 18, 70, 30, '#4a8aff', 0.4);
  if (root.Art && root.Art.addArt) root.Art.addArt('char', 'r27_malevolence', CARD.r27_malevolence);
  CARD.r27_komrk = () => { let g = bg([[0, '#05101a'], [1, '#0c1c2c']]) + nebula([[24, 22, 26, 10, '#2a4a7a', 0.16]]) + starsIn(61, 60, 100, 100)
      + planet(86, 92, 30, '#9aa8b4', '#2a343c') + C(86, 92, 30, 'none', 'stroke="#cfe0ff" stroke-width=".4" opacity=".4"')
      + [[68, 72, 2.2], [74, 68, 1.6], [80, 66.5, 1.3]].map(([dx, dy, r]) => E(dx, dy, r, r * 0.6, '#c8d4de', 'opacity=".7"') + C(dx, dy - r * 0.2, 0.25, '#ffd27a')).join('');
    g += komrk7(84, 16, 0.26, { wings: 0, cam: { yaw: -0.8 } }) + komrk7(14, 84, 0.22, { wings: 0, cam: { yaw: -1.1 } });
    g += komrk7(50, 48, 1, { wings: 0 }); const G2 = komrk7.guns.slice(), N = komrk7.nose;
    g += bolt(G2[0][0], G2[0][1], G2[0][0] + 26, G2[0][1] - 18, '#ff4a4a', 0.5) + bolt(G2[1][0], G2[1][1], G2[1][0] + 28, G2[1][1] - 14, '#ff4a4a', 0.5);
    return g; };
  if (root.Art && root.Art.addArt) root.Art.addArt('char', 'r27_komrk', CARD.r27_komrk);
  // Kom'rk model sheet (for review only): the three wing poses, and the same model in four clan skins.
  S.komrk_sheet = () => bg([[0, '#0a1420'], [1, '#05080e']], 160, 90) + starsIn(3, 50, 160, 90, 0.4)
    + komrk7(28, 24, 0.36, { wings: 0 }) + komrk7(84, 30, 0.36, { wings: 45, cam: { yaw: -0.9, pitch: 0.3 } }) + komrk7(134, 36, 0.36, { wings: 90, cam: { yaw: -1.3, pitch: 0.12 } })
    + ['deathwatch', 'mando', 'fett', 'nite'].map((k, i) => komrk7(22 + i * 39, 68, 0.3, { wings: 0, skin: k })).join('');
  // ---- Round 8: the Kom'rk, top down, traced from the owner's size chart (VERSION 1, approved fallback: keep as is) ----
  // Three long parts side by side with gaps between them: a narrow centre body with a forked two-prong nose, the
  // cockpit and a rounded engine block; and a tall blade wing on each side. Each wing has a needle tip that reaches
  // past the nose, a straight inner edge, an outer edge that steps down and out to a broad shoulder, an inset panel
  // with its pale frame, the angled shoulder band, and a blue band at the base. A hinge bar joins all three near the
  // stern. Five engines: three on the body, one under each wing. Nose points up; rotate with a.
  const komrkTop = (x, y, s, a = 0, o = {}) => { const HI = o.hi || '#d4d9e0', BASE = o.base || '#b2b8c2', SH = o.sh || '#8a929e', DKC = o.dk || '#4a525e', PAN = o.pan || '#5a6c8c', BAND = o.band || '#3a5a8a';
    const [wg, wd] = LG([[0, HI], [0.5, BASE], [1, SH]], 0, 0, 1, 0); const [fg, fd] = LG([[0, BASE], [0.5, HI], [1, SH]], 0, 0, 1, 0);
    const wing = (m) => { const X = (v) => (m < 0 ? v : 84.4 - v).toFixed(2); const pth = (pts) => 'M' + pts.map(([px, py]) => `${X(px)} ${py}`).join(' L') + 'Z';
      let w = P(pth([[33.4, 6.6], [30.2, 24], [24, 43], [9.6, 57.6], [8, 59.6], [8, 70.4], [17.6, 73.2], [35, 73.2], [35, 8.4]]), m < 0 ? wg : wg)
        + P(pth([[33.4, 6.6], [35, 8.4], [35, 25], [32.4, 27], [30.2, 24]]), DKC, 'opacity=".85"')
        + P(pth([[30.2, 24], [24, 43], [9.6, 57.6], [11, 58.4], [25.4, 43.6], [31.4, 25.6]]), HI, 'opacity=".7"')
        // inset panel with its pale frame and diagonal brace
        + P(pth([[30.6, 30], [31, 53], [22.4, 53], [25.6, 41]]), HI) + P(pth([[30, 32], [30.2, 52], [23.6, 52], [26.4, 41.4]]), PAN) + L(X(24.4), 47.6, X(30.2), 44.4, HI, 0.7)
        // shoulder band: an angled pale strip with a dark seam under it
        + P(pth([[9.6, 59.4], [26, 48.6], [35, 48.6], [35, 50.6], [26.8, 50.6], [11.2, 61]]), HI, 'opacity=".85"') + L(X(11.6), 63.6, X(27.6), 53.4, SH, 0.5) + L(X(27.6), 53.4, X(35), 53.4, SH, 0.5)
        // base: blue band, panel seams, the wing engine
        + P(pth([[8, 65.6], [16.4, 65.6], [17.6, 70], [8, 70]]), BAND) + L(X(18), 58, X(18), 73, SH, 0.3) + L(X(27), 56, X(27), 73, SH, 0.3) + L(X(8.2), 70.4, X(34.8), 70.4, DKC, 0.4)
        + R(Math.min(+X(28), +X(33)) , 71.8, 5, 2.2, DKC) + `<g ${glow('#8fd0ff', 1.6)}>${E(X(30.5), 74.4, 1.6, 0.8, '#cfeaff')}</g>`
        + P(pth([[33.4, 6.6], [30.2, 24], [24, 43], [9.6, 57.6], [8, 59.6], [8, 70.4], [17.6, 73.2], [35, 73.2], [35, 8.4]]), 'none', `stroke="${DKC}" stroke-width=".35" stroke-linejoin="round"`);
      return w; };
    let g = wd + fd;
    // engine glow trails behind the stern
    g += [39.8, 42.2, 44.6].map((ex) => E(ex, 78, 1.2, 4, '#8fd0ff', 'opacity=".12"')).join('');
    // centre body
    const body = 'M37 73 L36.2 34 L37 29 L39 21.6 L40.4 29 L42.2 31.4 L44 29 L45.4 21.6 L47.4 29 L48.2 34 L47.4 73 L45 74.6 L39.4 74.6Z';
    g += P(body, fg) + P('M37 29 L39 21.6 L40.4 29 L42.2 31.4 L44 29 L45.4 21.6 L47.4 29 L48.2 34 L36.2 34Z', HI)
      + P('M38.6 24 L39 21.6 L39.6 24Z M44.8 24 L45.4 21.6 L46 24Z', DKC) + L(38, 34, 38, 62, SH, 0.35) + L(46.4, 34, 46.4, 62, SH, 0.35) + L(42.2, 31.4, 42.2, 47, DKC, 0.5)
      + P('M39.8 57 L42.2 47.6 L44.6 57 L43.4 58 L42.2 53 L41 58Z', '#1e2430') + P('M41.4 52 L42.2 49.4 L43 52Z', '#6a9ac8', 'opacity=".7"')
      + R(39.4, 38, 1.4, 6, SH, 'opacity=".6"') + R(43.6, 38, 1.4, 6, SH, 'opacity=".6"') + R(40.6, 60, 3.2, 2, DKC)
      + P('M38.4 64.6 L46 64.6 L46.4 72.6 C44.6 74.2 39.8 74.2 38 72.6Z', DKC) + C(42.2, 68.8, 2.2, '#3a404a') + C(42.2, 68.8, 1.2, SH)
      + `<g ${glow('#8fd0ff', 1.8)}>${[39.8, 42.2, 44.6].map((ex) => E(ex, 74.4, 1, 0.6, '#cfeaff')).join('')}</g>`
      + P(body, 'none', `stroke="${DKC}" stroke-width=".35" stroke-linejoin="round"`);
    // the two wings, then the hinge bar that joins them to the body
    g += wing(-1) + wing(1) + R(34.4, 62.6, 15.6, 1.6, DKC) + R(33.6, 62.2, 1.6, 2.4, '#2a3038') + R(49.2, 62.2, 1.6, 2.4, '#2a3038');
    komrkTop.guns = [[39, 21.6], [45.4, 21.6]].map(([gx, gy]) => { const r = a * Math.PI / 180, dx = (gx - 42.2) * s, dy = (gy - 40) * s; return [x + dx * Math.cos(r) - dy * Math.sin(r), y + dx * Math.sin(r) + dy * Math.cos(r)]; });
    return `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s}) translate(-42.2 -40)">${g}</g>`; };
  CARD.r27_komrk = () => { let g = bg([[0, '#05101a'], [1, '#0c1c2c']]) + nebula([[24, 22, 26, 10, '#2a4a7a', 0.16]]) + starsIn(61, 60, 100, 100)
      + planet(86, 92, 30, '#9aa8b4', '#2a343c') + C(86, 92, 30, 'none', 'stroke="#cfe0ff" stroke-width=".4" opacity=".4"')
      + [[68, 72, 2.2], [74, 68, 1.6], [80, 66.5, 1.3]].map(([dx, dy, r]) => E(dx, dy, r, r * 0.6, '#c8d4de', 'opacity=".7"') + C(dx, dy - r * 0.2, 0.25, '#ffd27a')).join('');
    g += komrkTop(84, 18, 0.22, 30) + komrkTop(14, 82, 0.18, 30);
    g += komrkTop(50, 50, 0.94, 30); const G3 = komrkTop.guns;
    g += G3.map(([gx, gy]) => bolt(gx, gy, gx + 16, gy - 27.7, '#ff4a4a', 0.5)).join('');
    return g; };
  if (root.Art && root.Art.addArt) root.Art.addArt('char', 'r27_komrk', CARD.r27_komrk);
  S.komrk_sheet = () => bg([[0, '#e8eaee'], [1, '#d4d8de']], 160, 90) + komrkTop(48, 46, 1.05) + komrkTop(122, 52, 0.75);
  // ---- Round 9: the Kom'rk, version 2 (more detail) and its model sheet ----
  // Version 1 (komrkTop above) is frozen as the approved fallback; its renders are saved in docs/art-ref.
  // Version 2 keeps the same traced outline and adds: panel seams, rivet rows, vents and hatches, edge highlights and
  // light weathering on the wings; a framed canopy, side intakes, sensor dots, prong cannon barrels, ringed engine
  // nozzles and a bolted hinge bar with pistons on the body. Parts are separate so the same drawing gives three views:
  // top (flight), side (flight) and front with the wings standing up (landed).
  const KP = { hi: '#d8dde4', base: '#b4bac4', sh: '#8a929e', dk: '#4a525e', pan: '#5a6c8c', band: '#3a5a8a', glass: '#2a3a52' };
  const kWing = (m, p = KP, under) => { const X = (v) => (m < 0 ? v : 84.4 - v); const xs = (v) => X(v).toFixed(2); const pth = (pts) => 'M' + pts.map(([px, py]) => `${xs(px)} ${py}`).join(' L') + 'Z';
    const OUT = [[33.4, 6.6], [30.2, 24], [24, 43], [9.6, 57.6], [8, 59.6], [8, 70.4], [17.6, 73.2], [35, 73.2], [35, 8.4]];
    const base = under ? p.sh : p.base, hi = under ? p.base : p.hi;
    const [g1, d1] = LG([[0, hi], [0.55, base], [1, under ? p.dk : p.sh]], m < 0 ? 0 : 1, 0, m < 0 ? 1 : 0, 0.3);
    let w = d1 + P(pth(OUT), g1);
    // needle tip and its dark leading streak
    w += P(pth([[33.4, 6.6], [35, 8.4], [35, 25], [32.4, 27], [30.2, 24]]), p.dk, 'opacity=".85"') + L(xs(33.6), 9, xs(34.4), 22, p.sh, 0.3);
    // outer leading-edge highlight
    w += P(pth([[30.2, 24], [24, 43], [9.6, 57.6], [11, 58.4], [25.4, 43.6], [31.4, 25.6]]), hi, 'opacity=".75"');
    if (!under) {
      // inset panel, frame, brace, and small detail inside it
      w += P(pth([[30.6, 30], [31, 53], [22.4, 53], [25.6, 41]]), p.hi) + P(pth([[30, 32], [30.2, 52], [23.6, 52], [26.4, 41.4]]), p.pan) + L(xs(24.4), 47.6, xs(30.2), 44.4, p.hi, 0.7)
        + P(pth([[29.2, 35], [29.4, 43], [27.2, 43.6], [27.6, 39]]), '#4a5a78') + [36, 38.4, 40.8].map((yy) => L(xs(28), yy, xs(29.2), yy, '#7a8cac', 0.25)).join('') + R(Math.min(X(24.6), X(26.6)), 49.4, 2, 1.6, '#4a5a78');
      // shoulder band and seam
      w += P(pth([[9.6, 59.4], [26, 48.6], [35, 48.6], [35, 50.6], [26.8, 50.6], [11.2, 61]]), p.hi, 'opacity=".85"') + L(xs(11.6), 63.6, xs(27.6), 53.4, p.sh, 0.5) + L(xs(27.6), 53.4, xs(35), 53.4, p.sh, 0.5);
      // vents on the shoulder, a hatch, the blue base band with its edge
      w += [0, 1, 2, 3].map((k) => L(xs(14 + k * 1.2), 64.6 - k * 0.8, xs(17.6 + k * 1.2), 62.2 - k * 0.8, p.dk, 0.35)).join('') + R(Math.min(X(28.4), X(32.4)), 57, 4, 2.4, 'none', `stroke="${p.sh}" stroke-width=".3"`) + C(xs(30.4), 58.2, 0.35, p.sh)
        + P(pth([[8, 65.6], [16.4, 65.6], [17.6, 70], [8, 70]]), p.band) + L(xs(8), 65.6, xs(16.4), 65.6, '#6a8ab8', 0.3);
    } else {
      w += P(pth([[30, 32], [30.2, 52], [23.6, 52], [26.4, 41.4]]), p.dk, 'opacity=".35"') + P(pth([[8, 65.6], [16.4, 65.6], [17.6, 70], [8, 70]]), p.band, 'opacity=".8"');
      w += [[12, 64], [20, 64], [28, 64]].map(([vx, vy]) => R(Math.min(X(vx), X(vx + 3)), vy, 3, 4, p.dk, 'opacity=".5"')).join('');
      // underside: landing-gear bay, hydraulic struts, ribs, warning stripes, access plates and vents
      w += R(Math.min(X(24), X(32)), 44, 8, 10, '#2a3038', 'rx=".6"') + R(Math.min(X(24.6), X(31.4)), 44.6, 6.8, 8.8, 'none', `stroke="${p.sh}" stroke-width=".3"`) + L(xs(26), 46, xs(30), 52, p.sh, 0.5) + L(xs(30), 46, xs(26), 52, p.sh, 0.5)
        + [0, 1, 2, 3].map((k) => P(pth([[24 + k * 2, 54], [25 + k * 2, 54], [24.4 + k * 2, 55.4], [23.4 + k * 2, 55.4]]), '#e8b820', 'opacity=".8"')).join('')
        + [14, 20, 26, 32].map((yy) => L(xs(33), yy, xs(34.6), yy + 6, p.dk, 0.3)).join('') + [16, 26, 36].map((yy) => R(Math.min(X(30.6), X(33.4)), yy, 2.8, 4, p.dk, 'opacity=".45"')).join('')
        + L(xs(30), 24, xs(12), 60, p.dk, 0.3) + L(xs(28), 32, xs(14), 58, p.dk, 0.25) + [0, 1, 2, 3, 4].map((k) => L(xs(10 + k * 3), 61 - k * 2.8, xs(10.6 + k * 3), 69, p.dk, 0.25)).join('')
        + Array.from({ length: 6 }, (_, k) => R(Math.min(X(12 + k * 3.4), X(14 + k * 3.4)), 71.2, 2, 0.8, '#1e2228')).join('') + C(xs(33.6), 12, 0.5, '#ff3a3a', glow('#ff3a3a', 0.8));
    }
    // panel seams: lines parallel to the outer edge, cross seams, rivet rows along the inner edge
    w += L(xs(31.4), 30, xs(27.2), 44, p.sh, 0.22) + L(xs(27.2), 44, xs(14), 57.6, p.sh, 0.22) + [30, 40, 56].map((yy) => L(xs(31), yy, xs(35), yy, p.sh, 0.22)).join('')
      + L(xs(18), 58, xs(18), 73, p.sh, 0.3) + L(xs(27), 56, xs(27), 73, p.sh, 0.3) + L(xs(8.2), 70.4, xs(34.8), 70.4, p.dk, 0.4)
      + Array.from({ length: 22 }, (_, k) => C(xs(34.2), 12 + k * 2.8, 0.16, p.sh)).join('') + Array.from({ length: 10 }, (_, k) => C(xs(9 + k * 2.5), 72, 0.16, p.sh)).join('');
    if (!under) w += C(xs(33.8), 10, 0.5, m < 0 ? '#ff3a3a' : '#3aff6a', glow(m < 0 ? '#ff3a3a' : '#3aff6a', 0.9)) + P(pth([[32.6, 14], [34.4, 14], [34.4, 20], [31.8, 21]]), p.sh, 'opacity=".5"') + [[30.2, 24, 24, 43], [24, 43, 9.6, 57.6]].map(([a1, b1, a2, b2]) => Array.from({ length: 7 }, (_, k) => { const t = (k + 0.5) / 7; return C(xs(a1 + (a2 - a1) * t + 2.4), b1 + (b2 - b1) * t + 1.2, 0.15, p.sh); }).join('')).join('')
      + R(Math.min(X(19), X(22)), 60, 3, 2, 'none', `stroke="${p.sh}" stroke-width=".25"`) + R(Math.min(X(12), X(14.4)), 66.4, 2.4, 1.6, p.dk, 'opacity=".4"');
    // light weathering streaks
    w += [[20, 60, 22, 68], [29, 58, 30, 66], [12, 62, 13, 69]].map(([a, b, c, d]) => L(xs(a), b, xs(c), d, p.dk, 0.5).replace('/>', ' opacity=".12"/>')).join('');
    w += P(pth(OUT), 'none', `stroke="${p.dk}" stroke-width=".35" stroke-linejoin="round"`);
    return w; };
  const kWingEngine = (m, p = KP) => { const cx = m < 0 ? 30.5 : 84.4 - 30.5; return R(cx - 2.5, 71.8, 5, 2.4, p.dk) + R(cx - 2.2, 73.4, 4.4, 0.6, '#2a3038') + `<g ${glow('#8fd0ff', 1.6)}>${E(cx, 74.6, 1.7, 0.85, '#cfeaff')}${E(cx, 74.5, 0.8, 0.4, '#fff')}</g>`; };
  const kBodyTop = (p = KP) => { const body = 'M37 73 L36.2 34 L37 29 L39 21.6 L40.4 29 L42.2 31.4 L44 29 L45.4 21.6 L47.4 29 L48.2 34 L47.4 73 L45 74.6 L39.4 74.6Z';
    const [fg, fd] = LG([[0, p.base], [0.5, p.hi], [1, p.sh]], 0, 0, 1, 0); let g = fd;
    g += [39.8, 42.2, 44.6].map((ex) => E(ex, 78, 1.2, 4, '#8fd0ff', 'opacity=".12"')).join('');
    g += P(body, fg) + P('M37 29 L39 21.6 L40.4 29 L42.2 31.4 L44 29 L45.4 21.6 L47.4 29 L48.2 34 L36.2 34Z', p.hi);
    // prong cannons: dark barrels and muzzle tips
    g += P('M38.6 24 L39 21.6 L39.6 24Z M44.8 24 L45.4 21.6 L46 24Z', p.dk) + L(39, 21.6, 39, 19.4, '#2a3038', 0.45) + L(45.4, 21.6, 45.4, 19.4, '#2a3038', 0.45) + C(39, 19.3, 0.3, '#ff6a4a', 'opacity=".8"') + C(45.4, 19.3, 0.3, '#ff6a4a', 'opacity=".8"');
    g += L(37.6, 30, 39.6, 26, p.sh, 0.2) + L(46.8, 30, 44.8, 26, p.sh, 0.2);
    // side rails, centre spine, cross seams, intakes and sensor dots
    g += L(38, 34, 38, 62, p.sh, 0.35) + L(46.4, 34, 46.4, 62, p.sh, 0.35) + L(42.2, 31.4, 42.2, 47, p.dk, 0.5) + [36, 41, 46, 60].map((yy) => L(36.4, yy, 48, yy, p.sh, 0.2)).join('');
    g += R(39.4, 37.4, 1.4, 6.4, p.sh, 'opacity=".7"') + R(43.6, 37.4, 1.4, 6.4, p.sh, 'opacity=".7"') + [38.4, 39.8, 41.2, 42.6].map((yy) => L(39.6, yy, 40.6, yy, p.dk, 0.2) + L(43.8, yy, 44.8, yy, p.dk, 0.2)).join('');
    g += C(40.2, 33.6, 0.3, '#ffd27a') + C(44.2, 33.6, 0.3, '#ffd27a') + C(42.2, 45, 0.3, '#ff4a4a', 'opacity=".8"');
    // canopy: dark framed arrowhead with glass highlights
    g += P('M39.6 57.4 L42.2 47.2 L44.8 57.4 L43.4 58.4 L42.2 53.2 L41 58.4Z', '#1e2430') + P('M40.4 56.4 L42.2 49.2 L44 56.4 L43.2 57 L42.2 52.6 L41.2 57Z', p.glass)
      + P('M41.4 52 L42.2 49.4 L43 52Z', '#6a9ac8', 'opacity=".75"') + L(41, 55.6, 41.8, 52.6, '#9ac4ee', 0.2) + L(42.2, 47.2, 42.2, 49, p.dk, 0.3);
    // rear: access hatch, engine block, ringed nozzles
    g += R(40.6, 60, 3.2, 2, p.dk) + L(41, 61, 43.4, 61, p.sh, 0.2);
    g += P('M38.4 64.6 L46 64.6 L46.4 72.6 C44.6 74.2 39.8 74.2 38 72.6Z', p.dk) + C(42.2, 68.8, 2.2, '#3a404a') + C(42.2, 68.8, 1.2, p.sh) + C(42.2, 68.8, 0.5, p.dk)
      + [0, 1, 2, 3, 4, 5].map((k) => { const a = k / 6 * 6.283; return C(42.2 + Math.cos(a) * 1.7, 68.8 + Math.sin(a) * 1.7, 0.15, p.sh); }).join('');
    g += `<g ${glow('#8fd0ff', 1.8)}>${[39.8, 42.2, 44.6].map((ex) => E(ex, 74.4, 1.05, 0.62, '#cfeaff') + E(ex, 74.35, 0.5, 0.3, '#fff')).join('')}</g>` + [39.8, 42.2, 44.6].map((ex) => E(ex, 74.4, 1.15, 0.7, 'none', `stroke="${p.dk}" stroke-width=".2"`)).join('');
    g += P(body, 'none', `stroke="${p.dk}" stroke-width=".35" stroke-linejoin="round"`);
    return g; };
  const kHinge = (p = KP) => R(34.4, 62.6, 15.6, 1.6, p.dk) + R(33.6, 62.2, 1.6, 2.4, '#2a3038') + R(49.2, 62.2, 1.6, 2.4, '#2a3038') + [35.4, 36.6, 47.8, 49].map((bx) => C(bx, 63.4, 0.2, p.sh)).join('') + R(36.6, 61.2, 2.4, 0.6, p.sh) + R(45.4, 61.2, 2.4, 0.6, p.sh);
  // top view (flight). Nose up; rotate with a.
  const komrk2 = (x, y, s, a = 0, p = KP) => { const g = kBodyTop(p) + kWing(-1, p) + kWing(1, p) + kWingEngine(-1, p) + kWingEngine(1, p) + kHinge(p);
    komrk2.guns = [[39, 19.4], [45.4, 19.4]].map(([gx, gy]) => { const r = a * Math.PI / 180, dx = (gx - 42.2) * s, dy = (gy - 40) * s; return [x + dx * Math.cos(r) - dy * Math.sin(r), y + dx * Math.sin(r) + dy * Math.cos(r)]; });
    return `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s}) translate(-42.2 -40)">${g}</g>`; };
  // 2.7 proposal: Mandalorian Fighter liveries (the card's base look plus three named-pilot skins). Each is the same
  // approved Kom'rk-class model in new colours, with the owner's crest on both wings.
  const KLIV = {
    mando: { n: 'Mandalorian Fighter', p: { hi: '#e2d6c0', base: '#bfae92', sh: '#8f7e64', dk: '#4f4434', pan: '#9a5a2a', band: '#c4561a', glass: '#2a3442' }, crest: 'mythosaur', cc: '#c4561a' },
    deathwatch: { n: 'Death Watch', p: KP, crest: 'watch', cc: '#6aa4f0' },
    bokatan: { n: 'Bo-Katan Kryze', p: { hi: '#eef2f6', base: '#c9d3dc', sh: '#93a2b0', dk: '#4c5866', pan: '#2f8796', band: '#1f6f86', glass: '#1e3442' }, crest: 'owl', cc: '#36b4cc' },
    deathtrooper: { n: 'Death Trooper Squadron', p: { hi: '#5a6068', base: '#363b43', sh: '#24282e', dk: '#111317', pan: '#2c3038', band: '#8a1c24', glass: '#0c3a2a' }, crest: 'empire', cc: '#c8ccd2' },
  };
  // Crests, drawn in a 10x10 box centred on 0,0, with rims, bevels and highlights so they hold up at any size.
  const kRing = (c, dk) => C(0, 0, 4.8, dk) + C(0, 0, 4.8, 'none', `stroke="${c}" stroke-width=".55"`) + C(0, 0, 4.15, 'none', `stroke="${c}" stroke-width=".22" opacity=".8"`)
    + [...Array(16)].map((_, i) => { const a = (i / 16) * Math.PI * 2; return C((4.48 * Math.cos(a)).toFixed(2), (4.48 * Math.sin(a)).toFixed(2), 0.13, c); }).join('');
  const kCrest = (kind, c, dk = '#141820') => {
    if (kind === 'mythosaur') return kRing(c, dk)
      // three swept horns, the outer two curling up
      + `<g transform="scale(.84) translate(0 .3)">` + P('M-1.7 -0.4 C-2.4 -1.6 -3.4 -2.4 -3.9 -3.5 C-3.1 -3.1 -2.5 -2.9 -1.9 -2.2 C-1.6 -2.8 -1.4 -3.4 -1.5 -3.9 C-0.9 -3.1 -0.8 -2.1 -0.9 -1.2Z', c)
      + P('M1.7 -0.4 C2.4 -1.6 3.4 -2.4 3.9 -3.5 C3.1 -3.1 2.5 -2.9 1.9 -2.2 C1.6 -2.8 1.4 -3.4 1.5 -3.9 C0.9 -3.1 0.8 -2.1 0.9 -1.2Z', c)
      + P('M-0.45 -1.2 L0 -4.1 L0.45 -1.2Z', c) + '</g>'
      // skull: brow ridge, cheekbones, tusks and jaw
      + P('M-2.3 -0.6 Q0 -1.7 2.3 -0.6 L2.1 0.9 Q1.6 1.6 1.2 2.9 L0.5 3.6 L0 3.2 L-0.5 3.6 L-1.2 2.9 Q-1.6 1.6 -2.1 0.9Z', c)
      + P('M-2.3 -0.6 Q0 -1.7 2.3 -0.6 L2.2 -0.1 Q0 -1.1 -2.2 -0.1Z', '#fff', 'opacity=".35"')
      + P('M-1.75 0.1 L-0.55 0.25 L-0.75 1.15 L-1.55 1.05Z', dk) + P('M1.75 0.1 L0.55 0.25 L0.75 1.15 L1.55 1.05Z', dk)
      + P('M-0.32 1.5 L0 1.15 L0.32 1.5 L0 2.1Z', dk)
      + P('M-2.1 0.9 L-2.9 2.3 L-1.7 1.8Z', c) + P('M2.1 0.9 L2.9 2.3 L1.7 1.8Z', c)
      + L(-0.9, 2.6, 0.9, 2.6, dk, 0.16) + L(-0.5, 2.6, -0.5, 3.1, dk, 0.12) + L(0, 2.6, 0, 3.2, dk, 0.12) + L(0.5, 2.6, 0.5, 3.1, dk, 0.12);
    if (kind === 'watch') return kRing(c, dk)
      // the Death Watch sigil: a central blade between two curved prongs, over a jaig-eye bar
      + '<g transform="scale(.86)">' + P('M0 -3.9 L0.75 -1.4 L0.55 2.2 L0 3.9 L-0.55 2.2 L-0.75 -1.4Z', c)
      + P('M0 -3.9 L0.75 -1.4 L0 -1.9Z', '#fff', 'opacity=".45"')
      + P('M-0.95 -1.1 C-2.4 -1.8 -3.3 -3 -3.4 -3.9 C-2.6 -2.9 -1.8 -2.5 -1 -2.3Z', c) + P('M0.95 -1.1 C2.4 -1.8 3.3 -3 3.4 -3.9 C2.6 -2.9 1.8 -2.5 1 -2.3Z', c)
      + P('M-1 -0.6 C-2.6 -0.6 -3.5 0.4 -3.7 1.7 C-2.8 0.9 -1.9 0.6 -0.9 0.7Z', c) + P('M1 -0.6 C2.6 -0.6 3.5 0.4 3.7 1.7 C2.8 0.9 1.9 0.6 0.9 0.7Z', c)
      + P('M-2.6 2.2 L-0.7 1.6 L-0.6 2.3 L-2.2 2.8Z', c) + P('M2.6 2.2 L0.7 1.6 L0.6 2.3 L2.2 2.8Z', c)
      + L(0, -1.2, 0, 2.6, dk, 0.14) + '</g>';
    if (kind === 'owl') return kRing(c, dk)
      // the Kryze owl, heraldic: spread feather blades, a hard-edged mask with swept brows and slit eyes (the Nite Owl
      // helmet), and a hooked beak. No round cartoon eyes.
      + '<g transform="scale(.9)">'
      + P('M-4.2 0.4 L-2.7 0.2 L-3 1.3 L-2.3 1.2 L-2.5 2.3 L-1.7 2.3 L-1.6 3.3 Z', c) + P('M4.2 0.4 L2.7 0.2 L3 1.3 L2.3 1.2 L2.5 2.3 L1.7 2.3 L1.6 3.3 Z', c)
      + ''
      + P('M0 -1.7 L-1.1 -2.15 L-2.2 -3.3 L-2.75 -1.5 L-2.8 0.3 L-2.2 1.7 L-1.2 2.9 L0 3.9 L1.2 2.9 L2.2 1.7 L2.8 0.3 L2.75 -1.5 L2.2 -3.3 L1.1 -2.15 Z', c)
      + P('M-2.45 -1.1 Q-1.3 -1.9 0 -0.9 Q1.3 -1.9 2.45 -1.1 L2.5 -0.6 Q1.3 -1.3 0 -0.35 Q-1.3 -1.3 -2.5 -0.6 Z', '#fff', 'opacity=".32"')
      + P('M0 -1.7 L-1.1 -2.15 L-2.2 -3.3 L-1.7 -1.9 Z', '#fff', 'opacity=".28"')
      + P('M-2.15 -0.45 L-0.35 -0.05 L-0.55 0.75 L-1.95 0.45 Z', dk) + P('M2.15 -0.45 L0.35 -0.05 L0.55 0.75 L1.95 0.45 Z', dk)
      + L(-1.6, -0.25, -0.7, 0, '#eaf6fa', 0.12) + L(1.6, -0.25, 0.7, 0, '#eaf6fa', 0.12)
      + P('M-0.5 0.5 L0.5 0.5 L0.28 1.6 L0 2.3 L-0.28 1.6 Z', dk)
      + P('M-1.1 2.6 L0 3.1 L1.1 2.6 M-0.8 3.2 L0 3.6 L0.8 3.2', 'none', `stroke="${dk}" stroke-width=".22" stroke-linejoin="round"`)
      + '</g>';
    // the Imperial crest: a six-spoked cog
    return kRing(c, dk) + C(0, 0, 3.75, 'none', `stroke="${c}" stroke-width=".95"`)
      + [0, 60, 120, 180, 240, 300].map((d) => `<g transform="rotate(${d})">${P('M-0.42 -1.45 L-0.78 -3.3 L0.78 -3.3 L0.42 -1.45Z', c)}${P('M-0.42 -1.45 L-0.78 -3.3 L-0.3 -3.3 L-0.12 -1.45Z', '#fff', 'opacity=".3"')}</g>`).join('')
      + C(0, 0, 1.45, 'none', `stroke="${c}" stroke-width=".55"`) + C(0, 0, 0.55, c) + C(-0.15, -0.15, 0.2, '#fff', 'opacity=".6"');
  };
  const kDecals = (L) => [[24.2, 66.4], [60.2, 66.4]].map(([dx, dy]) => `<g transform="translate(${dx} ${dy}) scale(.74)">${kCrest(L.crest, L.cc, '#101722')}</g>`).join('');
  const komrkLiv = (id, x, y, s, a = 0) => { const L = KLIV[id] || KLIV.mando; const body = komrk2(x, y, s, a, L.p);
    return body.replace(/<\/g>$/, `${kDecals(L)}</g>`); };
  // side view (flight), nose right: the wing seen edge-on in front of the body, prongs, canopy, engine block.
  const komrk2Side = (x, y, s, p = KP) => { let g = '';
    const [bg2, bd] = LG([[0, p.hi], [0.6, p.base], [1, p.sh]], 0, 0, 0, 1); g += bd;
    g += E(-6, -2.6, 6, 1.6, '#8fd0ff', 'opacity=".14"');
    // far wing edge (behind) and body
    g += P('M0 -4.6 L68 -3.4 L0 -2.6Z', p.sh);
    g += P('M0 -6.2 L38 -6.6 L46 -5.4 L53 -3.6 L53 -2.8 L46 -1.6 L40 -0.6 L0 0.2Z', bg2) + L(2, -3, 44, -3.2, p.sh, 0.25) + [8, 16, 24, 32, 40].map((ux) => L(ux, -6.2, ux, 0, p.sh, 0.2)).join('');
    // canopy hump with glass
    g += P('M17 -6.4 C19 -9.4 26 -9.8 30 -6.6Z', p.dk) + P('M18.6 -6.8 C20.4 -8.8 25.4 -9 28.4 -6.9Z', p.glass) + L(20, -7.4, 24, -8.4, '#9ac4ee', 0.25);
    // prong cannons
    g += P('M44 -5.2 L53 -3.8 L53 -3 L44 -3.6Z', p.base) + L(53, -3.4, 56, -3.4, '#2a3038', 0.5) + C(56.2, -3.4, 0.3, '#ff6a4a');
    // engine block and nozzles
    g += P('M0 -6.6 L10 -6.6 L10 0.6 L0 0.6Z', p.dk) + [-5, -3, -1].map((ey) => R(-1, ey, 1.2, 1.4, '#2a3038') + `<g ${glow('#8fd0ff', 1.4)}>${E(-1.2, ey + 0.7, 0.4, 0.6, '#cfeaff')}</g>`).join('');
    // near wing, edge-on: a long thin blade from the stern to the needle tip, blue band at the base, wing engine under it
    g += P('M0 -5.4 L68 -3.5 L0 -1.4Z', p.base) + P('M0 -5.4 L68 -3.5 L0 -3.6Z', p.base, 'opacity=".6"') + L(0, -5.4, 68, -3.5, p.sh, 0.25) + [10, 20, 30, 40].map((ux) => L(ux, -5.4 + ux * 0.028, ux, -1.4 - ux * 0.031, p.sh, 0.2)).join('') + L(0, -1.8, 68, -3.5, p.dk, 0.25) + P('M0 -4.9 L12 -4.6 L12 -2.4 L0 -1.9Z', p.band) + R(0.6, -1.6, 5, 1.6, p.dk) + `<g ${glow('#8fd0ff', 1.4)}>${E(0.2, -0.8, 0.5, 0.7, '#cfeaff')}</g>`;
    // hinge knob
    g += C(11, -3.4, 1, '#2a3038') + C(11, -3.4, 0.45, p.sh);
    g += P('M0 -6.2 L38 -6.6 L46 -5.4 L53 -3.6 L53 -2.8 L46 -1.6 L40 -0.6 L0 0.2Z', 'none', `stroke="${p.dk}" stroke-width=".3"`);
    return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`; };
  // front view, landed: the wings swing up on their rear hinges and stand like towers, showing their undersides; the
  // body sits low between them on its landing legs, prong cannons pointing at you.
  const komrk2Landed = (x, y, s, p = KP) => { let g = '';
    const tower = (m) => `<g transform="translate(${m < 0 ? -4 : 4} 0)">${kWing(m, p, true)}</g>`;
    g += E(42.2, 82, 40, 2.4, '#000', 'opacity=".18"');
    g += tower(-1) + tower(1);
    // legs
    g += [[34, 76], [50.4, 76], [12, 77], [72.4, 77]].map(([lx, ly]) => L(lx, ly - 4, lx, ly + 4.6, '#3a404a', 0.9) + R(lx - 1.6, ly + 4.4, 3.2, 0.8, '#2a3038')).join('');
    // body seen from the front: an armoured hexagon, prong muzzles, canopy window on top, hinge bar across
    g += P('M36 72 L38 66.4 L46.4 66.4 L48.4 72 L46.4 77 L38 77Z', p.base) + P('M36 72 L38 66.4 L46.4 66.4 L48.4 72Z', p.hi) + P('M38 77 L46.4 77 L48.4 72 L36 72Z', p.sh, 'opacity=".5"');
    g += P('M39.4 66.4 L42.2 63.6 L45 66.4Z', p.dk) + P('M40.2 66.2 L42.2 64.4 L44.2 66.2Z', p.glass) + C(39.4, 71.4, 1, '#2a3038') + C(45, 71.4, 1, '#2a3038') + C(39.4, 71.4, 0.4, '#ff6a4a', 'opacity=".8"') + C(45, 71.4, 0.4, '#ff6a4a', 'opacity=".8"');
    g += R(31, 73.6, 22.4, 1.4, p.dk) + R(30.4, 73.2, 1.4, 2.2, '#2a3038') + R(52.6, 73.2, 1.4, 2.2, '#2a3038');
    // more on the body: armour seams, intakes either side of the canopy, sensor lights, the boarding ramp lowered with light spilling out
    g += L(38, 69, 46.4, 69, p.sh, 0.25) + L(42.2, 66.4, 42.2, 69, p.sh, 0.25) + R(36.8, 67.6, 1.6, 2.4, p.dk) + R(46, 67.6, 1.6, 2.4, p.dk) + C(38.6, 75.6, 0.35, '#ffd27a') + C(45.8, 75.6, 0.35, '#ffd27a');
    g += P('M39.6 77 L44.8 77 L46.4 82 L38 82Z', '#ffe6a8', 'opacity=".22"') + P('M39.6 77 L44.8 77 L45.6 81.6 L38.8 81.6Z', p.sh, `stroke="${p.dk}" stroke-width=".25"`) + [78.4, 79.8, 81].map((yy) => L(39.2, yy, 45.2, yy, p.dk, 0.2)).join('');
    return `<g transform="translate(${x} ${y}) scale(${s}) translate(-42.2 -40)">${g}</g>`; };
  // head-on (attack): the nose pointing straight at you, both prong cannons staring down the barrel, the wings
  // rolled around the body mid-turn, with motion arcs. roll in degrees turns the wings around the body.
  const komrk2Head = (x, y, s, roll = 35, p = KP) => { let g = E(0, 0, 22, 22, '#8fd0ff', 'opacity=".05"');
    const wingEdge = (deg) => { const r = deg * Math.PI / 180, c = Math.cos(r), sn = Math.sin(r); const pt = (a, b) => `${(c * a - sn * b).toFixed(2)} ${(sn * a + c * b).toFixed(2)}`;
      return P(`M${pt(6, -1.8)} L${pt(33, -0.5)} L${pt(34, 0)} L${pt(33, 0.6)} L${pt(6, 2)}Z`, p.base, `stroke="${p.dk}" stroke-width=".3"`) + P(`M${pt(6, -1.8)} L${pt(33, -0.5)} L${pt(33, 0)} L${pt(6, 0)}Z`, p.hi, 'opacity=".5"')
        + P(`M${pt(8, -1.6)} L${pt(14, -1.4)} L${pt(14, 1.6)} L${pt(8, 1.8)}Z`, p.band) + `<circle cx="${(c * 33.8).toFixed(2)}" cy="${(sn * 33.8).toFixed(2)}" r=".6" fill="#2a3038"/>` + `<g ${glow('#8fd0ff', 1.4)}><circle cx="${(c * 10).toFixed(2)}" cy="${(sn * 10).toFixed(2)}" r=".9" fill="#cfeaff" opacity=".7"/></g>`; };
    // motion arcs swept by the wing tips
    g += [0, 180].map((d) => { const a0 = (roll + d - 40) * Math.PI / 180, a1 = (roll + d - 6) * Math.PI / 180; return P(`M${(Math.cos(a0) * 36).toFixed(2)} ${(Math.sin(a0) * 36).toFixed(2)} A36 36 0 0 1 ${(Math.cos(a1) * 36).toFixed(2)} ${(Math.sin(a1) * 36).toFixed(2)}`, 'none', 'stroke="#cfeaff" stroke-width=".5" opacity=".35" stroke-linecap="round"'); }).join('');
    g += wingEdge(roll + 180) + wingEdge(roll);
    // body face-on: armoured hexagon, hinge bar, cockpit window, two cannon muzzles glowing at you
    g += P('M-6.6 0 L-4.4 -5.6 L4.4 -5.6 L6.6 0 L4.4 5.4 L-4.4 5.4Z', p.base, `stroke="${p.dk}" stroke-width=".35"`) + P('M-6.6 0 L-4.4 -5.6 L4.4 -5.6 L6.6 0Z', p.hi, 'opacity=".6"');
    g += P('M-2.6 -5.6 L0 -8.4 L2.6 -5.6Z', p.dk) + P('M-1.8 -5.8 L0 -7.6 L1.8 -5.8Z', p.glass) + L(-1, -6.2, 0, -7.2, '#9ac4ee', 0.2);
    g += [-2.6, 2.6].map((cx) => C(cx, -0.4, 1.6, '#2a3038') + C(cx, -0.4, 1, '#14161a') + `<g ${glow('#ff6a3a', 1.6)}>${C(cx, -0.4, 0.6, '#ff8a5a')}${C(cx, -0.4, 0.25, '#fff')}</g>`).join('');
    g += L(-4.4, 3, 4.4, 3, p.sh, 0.25) + C(0, 4.2, 0.4, '#ffd27a') + R(-1.2, 1.2, 2.4, 1, p.dk);
    return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`; };
  root.Raid27Art_komrkHead = (...a) => komrk2Head(...a);
  // the model sheet: top, side and landed views on a light board like the reference chart
  S.komrk_sheet = () => { const T2 = (tx, ty, t) => `<text x="${tx}" y="${ty}" font-family="Oxanium,sans-serif" font-size="2.6" font-weight="700" letter-spacing=".3" fill="#8a9ab0">${t}</text>`;
    return bg([[0, '#141a24'], [1, '#080b10']], 160, 90) + Array.from({ length: 16 }, (_, i) => L(i * 10, 0, i * 10, 90, '#1e2632', 0.15)).join('') + Array.from({ length: 9 }, (_, i) => L(0, i * 10, 160, i * 10, '#1e2632', 0.15)).join('')
      + T2(4, 6, "KOM'RK-CLASS · TOP (FLIGHT)") + komrk2(38, 50, 1.04)
      + T2(80, 6, 'SIDE (FLIGHT)') + komrk2Side(84, 20, 1.02)
      + T2(80, 31, 'HEAD-ON (ROLLING)') + komrk2Head(102, 50, 0.46, 32)
      + T2(130, 31, 'LANDED') + komrk2Landed(141, 66, 0.4); };
  CARD.r27_komrk = () => { let g = bg([[0, '#05101a'], [1, '#0c1c2c']]) + nebula([[24, 22, 26, 10, '#2a4a7a', 0.16]]) + starsIn(61, 60, 100, 100)
      + planet(86, 92, 30, '#9aa8b4', '#2a343c') + C(86, 92, 30, 'none', 'stroke="#cfe0ff" stroke-width=".4" opacity=".4"')
      + [[68, 72, 2.2], [74, 68, 1.6], [80, 66.5, 1.3]].map(([dx, dy, r]) => E(dx, dy, r, r * 0.6, '#c8d4de', 'opacity=".7"') + C(dx, dy - r * 0.2, 0.25, '#ffd27a')).join('');
    g += komrk2(84, 18, 0.22, 30) + komrk2(14, 82, 0.18, 30);
    g += komrk2(50, 50, 0.94, 30); const G4 = komrk2.guns;
    g += G4.map(([gx, gy]) => bolt(gx, gy, gx + 16, gy - 27.7, '#ff4a4a', 0.5)).join('');
    return g; };
  if (root.Art && root.Art.addArt) root.Art.addArt('char', 'r27_komrk', CARD.r27_komrk);
  // ---- Round 10: droid model sheets traced from the owner's reference photos (proposals, not in the game yet) ----
  // A tapered limb between two joints: w1 wide at the first end, w2 at the second.
  const limb = (x1, y1, x2, y2, w1, w2, fill, ex = '') => { const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    const q = (x, y) => `${x.toFixed(2)} ${y.toFixed(2)}`; return P(`M${q(x1 + nx * w1 / 2, y1 + ny * w1 / 2)} L${q(x2 + nx * w2 / 2, y2 + ny * w2 / 2)} L${q(x2 - nx * w2 / 2, y2 - ny * w2 / 2)} L${q(x1 - nx * w1 / 2, y1 - ny * w1 / 2)}Z`, fill, ex); };
  // E-5 blaster rifle, pointing +x from the grip at (0,0)
  const e5 = (x, y, s, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">` + R(-6, -1.6, 22, 2.6, '#2a2c30', 'rx=".4"') + R(-6, -1.6, 22, 0.8, '#4a4e56') + R(16, -1.1, 6, 1.4, '#1e2024') + R(22, -0.8, 1.2, 0.8, '#3a3e46')
    + R(2, -3.2, 6, 1.6, '#3a3e46') + C(8.4, -2.4, 0.7, '#1e2024') + P('M-6 -1.6 L-10 -0.6 L-10 2 L-6 1Z', '#2a2c30') + P('M-1 1 L0.6 1 L1.6 4.6 L0 4.6Z', '#2a2c30') + R(9, 1, 2.6, 1.6, '#2a2c30')
    + [4, 6, 10, 12].map((vx) => L(vx, -1.3, vx, 0.8, '#5a5e66', 0.2)).join('') + '</g>';
  // ---------- B1 battle droid ----------
  const B1 = { hi: '#e4cfa0', base: '#c9ad78', sh: '#9a7e52', dk: '#6a5232', joint: '#8a6e44' };
  const b1st = `stroke="${B1.dk}" stroke-width=".35" stroke-linejoin="round"`;
  const b1Hand = (x, y, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a})">` + R(-1.1, -0.6, 2.2, 1.6, B1.base, b1st) + [-0.8, 0, 0.8].map((fx) => limb(fx, 1, fx * 1.2, 3.4, 0.5, 0.4, B1.base, b1st)).join('') + '</g>';
  const b1Front = () => { let g = E(0, 0.4, 13, 1.4, '#000', 'opacity=".25"');
    [-1, 1].forEach((m) => {
      g += P(`M${m * 3.4} -3.6 L${m * 9.4} -3.6 L${m * 10.4} 0 L${m * 2.6} 0Z`, B1.base, b1st) + L(m * 4, -1.6, m * 9.6, -1.6, B1.sh, 0.3);
      g += limb(m * 6.4, -4, m * 6.8, -38, 1.8, 2.2, B1.base, b1st) + P(`M${m * 5.4} -30 L${m * 8.6} -28 L${m * 8.2} -14 L${m * 6.2} -10 L${m * 5.2} -16Z`, B1.base, b1st) + L(m * 7, -28, m * 6.6, -14, B1.hi, 0.4);
      g += C(m * 6.8, -39.6, 2.2, B1.joint, b1st) + C(m * 6.8, -39.6, 1, B1.sh);
      g += limb(m * 6.8, -41, m * 6, -61, 2.4, 2.2, B1.base, b1st) + L(m * 6.4, -44, m * 6.1, -58, B1.sh, 0.3);
    });
    // hips and pelvis
    g += R(-9, -66, 18, 4.4, B1.joint, `rx="1.6" ${b1st}`) + [-6.4, 6.4].map((hx) => E(hx, -63.8, 2.2, 2.6, B1.base, b1st) + E(hx, -63.8, 1, 1.4, B1.sh)).join('') + P('M-3.2 -66 L3.2 -66 L1.6 -60 L-1.6 -60Z', B1.base, b1st);
    // spine and backpack chest
    g += limb(0, -66, 0, -73, 1.8, 2.4, B1.joint, b1st) + [-68, -70].map((yy) => L(-1.2, yy, 1.2, yy, B1.dk, 0.25)).join('');
    g += P('M-9.4 -88 C-10 -84 -8 -78 -5 -73 L5 -73 C8 -78 10 -84 9.4 -88 L5 -90 L-5 -90Z', B1.base, b1st) + P('M-9.4 -88 L-5 -90 L5 -90 L9.4 -88 L6 -85 L-6 -85Z', B1.hi, b1st) + L(0, -85, 0, -74, B1.sh, 0.35) + P('M-5 -82 L5 -82 L3.6 -76 L-3.6 -76Z', 'none', `stroke="${B1.sh}" stroke-width=".3"`);
    // arms hanging
    [-1, 1].forEach((m) => { g += C(m * 10, -86.4, 2, B1.joint, b1st) + limb(m * 10.4, -86, m * 11.8, -74.6, 1.6, 1.4, B1.base, b1st) + C(m * 11.8, -74, 1.2, B1.joint, b1st) + limb(m * 11.8, -73.4, m * 11.2, -64, 1.4, 1.2, B1.base, b1st) + b1Hand(m * 11.2, -63.6, m * 4); });
    // neck and head: seen from the front the long snout narrows to a tall slim face, eyes set on its flanks
    g += limb(0, -90, 0, -95.6, 1.2, 1, B1.joint, b1st);
    g += P('M-2.6 -96 C-3.2 -100 -2.6 -106 0 -107 C2.6 -106 3.2 -100 2.6 -96 C1.6 -94.4 -1.6 -94.4 -2.6 -96Z', B1.base, b1st) + P('M-1.2 -106 C0 -106.8 1.4 -106 1.8 -103 L0 -102Z', B1.hi, 'opacity=".7"')
      + E(-2.3, -99.4, 0.7, 1.2, B1.dk) + E(2.3, -99.4, 0.7, 1.2, B1.dk) + L(0, -103, 0, -95.6, B1.sh, 0.25);
    return g; };
  const b1Side = (pose) => { let g = E(0, 0.4, 12, 1.2, '#000', 'opacity=".25"');
    const act = pose === 'action';
    // far leg, then near leg (action: stride)
    const leg = (hx, hy, kx, ky, ax, ay, c) => limb(hx, hy, kx, ky, 2.4, 2.2, c, b1st) + C(kx, ky, 2, B1.joint, b1st) + limb(kx, ky, ax, ay, 2, 1.6, c, b1st) + P(`M${kx - 1} ${ky + 8} L${kx + 1.8} ${ky + 10} L${ax + 1.6} ${ay - 8} L${ax} ${ay - 4}Z`, c, b1st)
      + P(`M${ax - 2} ${ay} L${ax + 7} ${ay + 1} L${ax + 7.6} ${ay + 4} L${ax - 2.4} ${ay + 4}Z`, c, b1st);
    g += act ? leg(-0.6, -63, -6, -38, -10, -4, B1.sh) : leg(-0.4, -63, 1.6, -39, -0.4, -4, B1.sh);
    g += C(0, -63.6, 2.8, B1.joint, b1st) + C(0, -63.6, 1.4, B1.sh);
    g += act ? leg(0.4, -63, 5.6, -38, 4, -4, B1.base) : leg(0.4, -63, 2.4, -39, 0.6, -4, B1.base);
    // spine curving up to the backpack
    g += P('M-1 -66 C-1.6 -69 -1 -71 0 -73 L1.8 -73 C1 -71 0.6 -69 1 -66Z', B1.joint, b1st);
    // torso: the backpack hump behind, the chest in front
    g += P('M-7 -88 C-9 -84 -8.4 -78 -6 -74 L4 -73 C5.6 -78 5.6 -84 4 -89 L-2 -90.4Z', B1.base, b1st) + P('M-7 -88 C-9 -84 -8.4 -78 -6 -74 L-3.4 -74 C-5.6 -78 -6 -84 -4.6 -88.6Z', B1.sh, 'opacity=".6"') + L(-2, -88, 0, -74, B1.sh, 0.3);
    // neck rising forward to the head, and the long snout pointing forward and down
    g += P('M0.6 -89.6 C1 -93 2.4 -95.6 4 -96.6 L5 -95.4 C3.6 -94.4 2.4 -92 2 -89.4Z', B1.joint, b1st);
    g += P('M1.6 -98 C2 -102 5 -104 8 -103.4 C11 -102.8 13.6 -100.6 15.4 -97.4 C15.8 -96.4 15 -95.8 14 -96.2 C11 -97 8 -96.6 5 -95.4 C3 -95 1.4 -96 1.6 -98Z', B1.base, b1st)
      + P('M3 -101 C5 -103.4 9 -103.4 12 -101 C9 -102 6 -102 3 -100Z', B1.hi, 'opacity=".8"') + E(9.4, -98.6, 1.2, 0.9, B1.dk) + E(9.6, -98.7, 0.5, 0.4, '#2a1e10') + L(4, -97, 14, -97.2, B1.sh, 0.25);
    if (!act) { g += C(0.4, -86.4, 1.8, B1.joint, b1st) + limb(0.6, -86, 1.6, -74.6, 1.6, 1.4, B1.base, b1st) + C(1.6, -74, 1.1, B1.joint, b1st) + limb(1.6, -73.4, 3.4, -64.4, 1.4, 1.2, B1.base, b1st) + b1Hand(3.4, -64, -8); }
    else {
      // aiming: rifle shouldered, near arm on the grip, far arm under the barrel; a bolt leaving the muzzle
      g += limb(-0.4, -86, 4, -77, 1.6, 1.4, B1.sh, b1st) + limb(4, -77, 12.6, -80.4, 1.4, 1.2, B1.sh, b1st) + b1Hand(12.6, -80.6, -100);
      g += e5(3, -80.4, 0.86, -2);
      g += C(0.4, -86.4, 1.8, B1.joint, b1st) + limb(0.6, -86, 2, -77, 1.6, 1.4, B1.base, b1st) + C(2, -77, 1.1, B1.joint, b1st) + limb(2, -77, 4.4, -80.4, 1.4, 1.2, B1.base, b1st) + b1Hand(4.6, -80.4, -100);
      g += bolt(23.4, -81.8, 44, -82.6, '#ff4a3a', 0.9) + `<g ${glow('#ff8a5a', 1.6)}>${C(23.6, -81.8, 1, '#ffd0a0')}</g>`;
    }
    return g; };
  // ---------- B2 super battle droid ----------
  const B2 = { hi: '#b8bcc6', base: '#8a8e98', sh: '#5e626c', dk: '#2e3038', rib: '#4a4e56' };
  const b2st = `stroke="${B2.dk}" stroke-width=".4" stroke-linejoin="round"`;
  const b2Fist = (x, y, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a})">` + R(-2.2, -1, 4.4, 3.4, B2.base, `rx=".6" ${b2st}`) + [-1.4, 0, 1.4].map((fx) => R(fx - 0.6, 2.2, 1.2, 1.6, B2.sh, b2st)).join('') + '</g>';
  const b2Gun = (x, y, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a})">` + R(-2.6, -6, 5.2, 9, B2.sh, `rx=".6" ${b2st}`) + R(-2, -5, 1.4, 7, B2.dk) + R(0.6, -5, 1.4, 7, B2.dk) + C(-1.3, 3.4, 0.6, '#14161a') + C(1.3, 3.4, 0.6, '#14161a') + '</g>';
  const b2Torso = (k = 1) => { let g = '';
    g += P('M-15 -72 C-18 -80 -18 -92 -14 -98 C-10 -103 -4 -104.6 0 -104.6 C4 -104.6 10 -103 14 -98 C18 -92 18 -80 15 -72 C10 -69 -10 -69 -15 -72Z', B2.base, b2st);
    g += P('M-14 -98 C-10 -103 -4 -104.6 0 -104.6 C4 -104.6 10 -103 14 -98 C10 -99.6 4 -100.4 0 -100.4 C-4 -100.4 -10 -99.6 -14 -98Z', B2.hi, 'opacity=".8"');
    g += P('M-15.6 -84 C-10 -79 10 -79 15.6 -84', 'none', `stroke="${B2.dk}" stroke-width=".45"`) + P('M-15 -76 C-8 -72.4 8 -72.4 15 -76 L12 -71 L0 -68 L-12 -71Z', B2.sh, b2st) + P('M-3 -76.6 L0 -72 L3 -76.6Z', B2.hi, b2st);
    // the "head": a rounded knob on top with the ridge plate running down the chest to its slot
    g += E(0, -102.6, 3.4, 2.4, B2.hi, b2st) + P('M-2.6 -100.6 L2.6 -100.6 L3.6 -92 L2.2 -88 L-2.2 -88 L-3.6 -92Z', B2.base, b2st) + P('M-1.4 -90.4 L1.4 -90.4 L1.2 -88 L-1.2 -88Z', B2.dk) + L(0, -100, 0, -92, B2.hi, 0.35);
    g += P('M-12 -96 L-4 -94 L-6 -89 L-13 -90Z', 'none', `stroke="${B2.sh}" stroke-width=".35"`) + P('M12 -96 L4 -94 L6 -89 L13 -90Z', 'none', `stroke="${B2.sh}" stroke-width=".35"`);
    g += C(8.6 * k, -94, 1, '#e02a2a', glow('#ff4a4a', 0.8)) + C(8.4 * k, -94.3, 0.3, '#ffb0a0');
    return g; };
  const b2Front = (pose) => { let g = E(0, 0.4, 16, 1.6, '#000', 'opacity=".25"'); const act = pose === 'action';
    [-1, 1].forEach((m) => {
      g += P(`M${m * 3.6} -4 L${m * 10} -4 L${m * 11.4} 0 L${m * 2.6} 0Z`, B2.base, b2st) + R(m > 0 ? 4.6 : -8.6, -6.4, 4, 2.4, B2.sh, b2st);
      g += limb(m * 7, -6, m * 7.4, -38, 2.4, 3, B2.base, b2st) + P(`M${m * 5.6} -32 L${m * 9.4} -30 L${m * 8.8} -14 L${m * 7} -9 L${m * 5.8} -16Z`, B2.base, b2st) + L(m * 7.3, -30, m * 7.1, -12, B2.sh, 0.3);
      g += E(m * 7.4, -40, 2.6, 3, B2.base, b2st) + E(m * 7.4, -40, 1.4, 1.8, B2.sh);
      g += limb(m * 7.4, -43, m * 6.4, -60, 3, 3, B2.base, b2st);
    });
    // ribbed hip cylinders and the pelvis wedge
    g += [-1, 1].map((m) => [0, 1, 2, 3].map((k) => R(m * (4 + k * 1.3) - 0.6, -65.4 + (k === 0 || k === 3 ? 0.4 : 0), 1.2, 5.6 - (k === 0 || k === 3 ? 0.8 : 0), k % 2 ? B2.sh : B2.base, `rx=".5" ${b2st}`)).join('')).join('') + P('M-3 -66 L3 -66 L2.2 -59 L0 -57.6 L-2.2 -59Z', B2.base, b2st);
    // corrugated waist
    g += P('M-8 -70 L8 -70 L5.4 -64 L-5.4 -64Z', B2.dk) + [0, 1, 2, 3, 4].map((k) => { const yy = -69.4 + k * 1.2, w = 7.6 - k * 0.5; return R(-w, yy, w * 2, 0.6, B2.rib); }).join('');
    // arms: shoulder pads, thick upper arms, forearm blaster housings
    const armDown = (m) => limb(m * 17.6, -88, m * 19, -72, 6.4, 5.4, B2.base, b2st) + P(`M${m * 13} -99 C${m * 20} -99 ${m * 22.4} -92 ${m * 22} -84 L${m * 17} -80 L${m * 14} -92Z`, B2.hi, b2st) + E(m * 19, -71, 3, 2.4, B2.sh, b2st)
      + limb(m * 19, -70, m * 19.4, -56, 6.4, 6, B2.base, b2st) + P(`M${m * 16.4} -68 L${m * 23.2} -66 L${m * 22.8} -56 L${m * 17} -56Z`, B2.hi, b2st) + R(m > 0 ? 17.4 : -21.4, -66, 4, 8, B2.sh, `rx=".5" ${b2st}`) + [-64, -61.6, -59.2].map((yy) => L(m * 17.8, yy, m * 21, yy, B2.dk, 0.3)).join('') + b2Fist(m * 19.4, -55, 0);
    if (!act) g += armDown(-1) + armDown(1);
    else {
      // left arm down; right arm raised forward, wrist blasters firing
      g += armDown(-1) + P('M13 -98 C19 -98 21 -92 21 -86 L17 -84 L14 -92Z', B2.base, b2st) + limb(18, -88, 24, -92, 4, 3.6, B2.base, b2st) + limb(24, -92, 30, -94, 4.4, 4, B2.base, b2st) + b2Gun(30.6, -94.4, -90) + b2Fist(34, -94.4, -90)
        + bolt(36, -96.4, 58, -98, '#ff4a3a', 0.9) + bolt(36, -92.6, 58, -93.6, '#ff4a3a', 0.9) + `<g ${glow('#ff8a5a', 1.6)}>${C(36, -96.4, 1, '#ffd0a0')}${C(36, -92.6, 1, '#ffd0a0')}</g>`;
    }
    g += b2Torso(1);
    return g; };
  const b2Side = () => { let g = E(0, 0.4, 12, 1.2, '#000', 'opacity=".25"');
    const leg = (dx, c) => limb(dx, -62, dx + 2, -38, 3, 2.6, c, b2st) + E(dx + 2, -38, 2.4, 2.6, B2.sh, b2st) + limb(dx + 2, -36, dx, -4, 2.6, 2, c, b2st) + P(`M${dx - 2.4} -4 L${dx + 7} -3.4 L${dx + 8} 0 L${dx - 2.6} 0Z`, c, b2st);
    g += leg(-1, B2.sh) + leg(1, B2.base);
    g += E(0, -63, 3.4, 3.4, B2.base, b2st) + E(0, -63, 1.8, 1.8, B2.sh) + [0, 1, 2, 3, 4].map((k) => R(-3.4 + k * 0.3, -69.6 + k * 1.2, 6.4 - k * 0.6, 0.6, B2.rib)).join('');
    g += P('M-9 -74 C-12 -82 -11 -94 -6 -100 C-2 -104 4 -104 8 -101 C13 -97 14 -86 11 -78 C8 -72 -4 -70 -9 -74Z', B2.base, b2st) + P('M-6 -100 C-2 -104 4 -104 8 -101 C3 -101 -2 -100 -6 -98Z', B2.hi, 'opacity=".8"')
      + E(2, -102.4, 3, 2, B2.hi, b2st) + P('M8 -100 L12 -94 L12 -88 L9.6 -86Z', B2.sh, b2st) + P('M-9 -82 C-2 -78 6 -78 12 -82', 'none', `stroke="${B2.dk}" stroke-width=".45"`) + C(5, -94, 0.9, '#e02a2a', glow('#ff4a4a', 0.8));
    g += P('M-6 -98 C-1 -98 2 -94 2 -86 L-2 -84 L-5 -92Z', B2.sh, b2st) + limb(0, -86, 1, -72, 4, 3.6, B2.base, b2st) + E(1, -71, 2.2, 2, B2.sh, b2st) + limb(1, -70, 3, -58, 4.4, 4, B2.base, b2st) + b2Gun(2.6, -63, -8) + b2Fist(3.2, -57, -8);
    return g; };
  // ---------- Gonk (GNK power droid): an experimental card ----------
  const gonk = (x, y, s) => T(x, y, s, E(0, 0.6, 9, 1.4, '#000', 'opacity=".3"')
    + [-1, 1].map((m) => limb(m * 4, -6, m * 4.6, -1, 2.2, 2, '#4a4e56', 'stroke="#22242a" stroke-width=".3"') + P(`M${m * 6.8} -0.4 L${m * 2.4} -0.4 L${m * 2.8} -2 L${m * 6.4} -2Z`, '#5a5e66', 'stroke="#22242a" stroke-width=".3"')).join('')
    + R(-7, -24, 14, 19, '#8a8e86', 'rx="2.4" stroke="#2a2c30" stroke-width=".4"') + R(-7, -24, 14, 3, '#a8aca4', 'rx="1.6"') + R(-7, -8, 14, 2.6, '#6a6e66', 'rx="1"')
    + R(-5, -19.6, 10, 3.4, '#1e2024', 'rx=".8"') + R(-4.2, -18.8, 4, 1.6, '#3a6a4a') + C(2.6, -18, 0.6, '#ffb43a', glow('#ffb43a', 1)) + C(3.9, -18, 0.4, '#e03a2a')
    + [-13.4, -12.2, -11, -9.8].map((yy) => L(-5, yy, 5, yy, '#5a5e56', 0.3)).join('') + R(-6.2, -15, 1.4, 5, '#6a6e66') + R(4.8, -15, 1.4, 5, '#6a6e66') + C(0, -26, 0.8, '#5a5e66') + L(0, -26, 0, -28.6, '#5a5e66', 0.4) + C(0, -28.8, 0.4, '#3aff6a', 'opacity=".8"'));
  CARD.r27_gonk = () => bg([[0, '#2a2418'], [1, '#100c06']]) + R(0, 64, 100, 36, '#3a3022') + [12, 30, 48, 66, 84].map((gx) => L(gx, 64, gx - 8, 100, '#2a2216', 0.5)).join('')
    + R(6, 10, 26, 30, '#1e1a12', 'rx="2"') + R(8, 12, 22, 12, '#3a6a8a', 'opacity=".25"') + R(68, 14, 24, 22, '#1e1a12', 'rx="2"') + [72, 78, 84].map((lx) => C(lx, 30, 1, lx === 78 ? '#3aff6a' : '#ffb43a', 'opacity=".7"')).join('')
    + gonk(50, 90, 2.6) + `<text x="70" y="52" font-family="Oxanium,sans-serif" font-size="5" font-weight="800" fill="#ffd27a" opacity=".9" transform="rotate(-12 70 52)">GONK!</text>`;
  if (root.Art && root.Art.addArt) root.Art.addArt('char', 'r27_gonk', CARD.r27_gonk);
  // the droid model sheets: front, side and action, on a dark board
  const sheetBg = () => bg([[0, '#141a24'], [1, '#080b10']], 160, 90) + Array.from({ length: 16 }, (_, i) => L(i * 10, 0, i * 10, 90, '#1e2632', 0.15)).join('') + Array.from({ length: 9 }, (_, i) => L(0, i * 10, 160, i * 10, '#1e2632', 0.15)).join('');
  const lbl = (tx, ty, t) => `<text x="${tx}" y="${ty}" font-family="Oxanium,sans-serif" font-size="2.6" font-weight="700" letter-spacing=".3" fill="#8a9ab0">${t}</text>`;
  S.b1_sheet = () => sheetBg() + lbl(4, 6, 'B1 BATTLE DROID · FRONT') + lbl(58, 6, 'SIDE') + lbl(104, 6, 'ACTION') + T(28, 86, 0.72, b1Front()) + T(74, 86, 0.72, b1Side()) + T(118, 86, 0.72, b1Side('action'));
  S.b2_sheet = () => sheetBg() + lbl(4, 6, 'B2 SUPER BATTLE DROID · FRONT') + lbl(62, 6, 'SIDE') + lbl(102, 6, 'ACTION') + T(30, 86, 0.74, b2Front()) + T(78, 86, 0.74, b2Side()) + T(116, 86, 0.74, b2Front('action'));
  root.__droids = { b1Front, b1Side, b2Front, b2Side, gonk };
  // ---- Round 11 ----
  // B1 battle droid, highly detailed front portrait (upper body only), after the owner's favourite earlier proposal:
  // the head faces you, the long snout dropping from the skull with the two round eye sockets up top; the thin
  // segmented neck with its cables; the flat backpack chest with its plates and bolts; shoulder discs; arms holding
  // an E-5 blaster across the chest with three-fingered hands; more B1s in ranks behind.
  CARD.r27_b1 = () => { const H = '#e6d2a4', B = '#cdb17c', SD = '#a2875a', DK = '#6a5232', J = '#8a6e44'; const st = `stroke="${DK}" stroke-width=".45" stroke-linejoin="round"`;
    let g = bg([[0, '#2a2438'], [0.6, '#3e3044'], [1, '#1a1420']]) + E(50, 40, 46, 30, '#ffb86a', 'opacity=".08"');
    // ranks of droids behind, out of focus
    const mini = (x, y, k, op) => T(x, y, k, P('M-2 -10 C-2 -13 2 -13 2 -10 L1.4 -4 L-1.4 -4Z', '#7a6a58') + R(-0.4, -4, 0.8, 2, '#5a4a3a') + P('M-4 -2 L4 -2 L3 6 L-3 6Z', '#6a5a4a'), `opacity="${op}"`);
    g += [8, 20, 80, 92, 14, 86].map((x, i) => mini(x, i < 4 ? 46 : 58, i < 4 ? 1.6 : 2.2, i < 4 ? 0.45 : 0.6)).join('');
    // torso: the flat backpack chest, wider at the shoulders
    g += P('M30 57 L70 57 L74 63 L68 100 L32 100 L26 63Z', B, st) + P('M30 57 L70 57 L74 63 L26 63Z', H, st) + P('M50 63 L68 100 L32 100Z', SD, 'opacity=".18"');
    g += R(35, 66, 30, 9, SD, `rx="1" ${st}`) + R(37, 67.6, 12, 5.8, B, st) + R(51, 67.6, 12, 5.8, B, st) + L(50, 63, 50, 100, DK, 0.5) + L(29, 80, 71, 80, DK, 0.4) + P('M40 84 L60 84 L58 96 L42 96Z', 'none', `stroke="${DK}" stroke-width=".4"`)
      + [[32, 60], [68, 60], [36, 78], [64, 78], [38, 98], [62, 98], [44, 86], [56, 86]].map(([bx, by]) => C(bx, by, 0.55, SD, st)).join('') + [70, 72].map((yy) => L(41, yy, 47, yy, SD, 0.3) + L(53, yy, 59, yy, SD, 0.3)).join('');
    // shoulder discs and arms
    [-1, 1].forEach((m) => { const sx = 50 + m * 23; g += C(sx, 61, 4.4, J, st) + C(sx, 61, 2.6, B, st) + C(sx, 61, 1, DK); });
    g += limb(27, 63, 22, 80, 3.4, 3, B, st) + C(22, 81, 2.4, J, st) + limb(22, 81, 37, 88, 3.4, 3.2, B, st) + P('M26 83 L34 86.4 L33.4 88.6 L25.6 85.4Z', H, 'opacity=".7"');
    g += limb(73, 63, 79, 77, 3.4, 3, B, st) + C(79, 78, 2.4, J, st) + limb(79, 78, 66, 79, 3.4, 3.2, B, st) + P('M76 76.4 L68 77.4 L68.2 79.4 L76 78.6Z', H, 'opacity=".7"');
    // the E-5 across the chest
    g += `<g transform="translate(44 87) rotate(-22) scale(1.7)">` + R(-14, -1.6, 34, 2.8, '#2a2c30', 'rx=".5"') + R(-14, -1.6, 34, 0.8, '#4a4e56') + R(20, -1, 8, 1.6, '#1e2024') + R(27.6, -0.8, 1.6, 1.2, '#3a3e46')
      + R(4, -3.6, 9, 1.8, '#3a3e46', 'rx=".4"') + C(13.4, -2.7, 0.9, '#1e2024') + C(13.4, -2.7, 0.4, '#5a8ac8') + P('M-14 -1.6 L-21 0 L-21 3 L-14 1.2Z', '#2a2c30') + P('M-1 1.2 L1 1.2 L2.2 5.6 L0.2 5.6Z', '#2a2c30') + R(14, 1.2, 3.4, 2, '#2a2c30')
      + Array.from({ length: 8 }, (_, k) => L(-6 + k * 2.4, -1.2, -6 + k * 2.4, 0.8, '#5a5e66', 0.25)).join('') + '</g>';
    // hands: three long fingers wrapped on the grip and under the barrel
    const hand = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})">` + R(-1.8, -1.2, 3.6, 2.8, B, st) + [-1.2, 0, 1.2].map((fx) => limb(fx, 1.4, fx * 1.1, 4.8, 0.9, 0.7, B, st)).join('') + C(-2.2, 0.2, 0.9, B, st) + '</g>';
    g += hand(38, 88, -70) + hand(65, 79, -110);
    // neck: thin segmented stalk with a cable each side
    g += R(48.4, 44, 3.2, 14, J, st) + [47, 50, 53, 56].map((yy) => R(47.8, yy, 4.4, 1.2, SD, st)).join('') + P('M46.6 46 C45 50 45.4 54 46.8 58', 'none', `stroke="${DK}" stroke-width=".7"`) + P('M53.4 46 C55 50 54.6 54 53.2 58', 'none', `stroke="${DK}" stroke-width=".7"`);
    // head: the skull with its eye sockets, the long snout dropping toward you
    g += P('M40 20 C40 10 45 6 50 6 C55 6 60 10 60 20 C60 24.6 58.6 27.6 57.4 30 L56 43 C55.6 47 53.4 49.4 50 49.4 C46.6 49.4 44.4 47 44 43 L42.6 30 C41.4 27.6 40 24.6 40 20Z', B, st);
    g += P('M40 20 C40 10 45 6 50 6 L50 49.4 C46.6 49.4 44.4 47 44 43 L42.6 30 C41.4 27.6 40 24.6 40 20Z', H, 'opacity=".5"') + P('M57.4 30 L56 43 C55.6 47 53.4 49.4 50 49.4 L50 30Z', SD, 'opacity=".35"');
    g += P('M47.2 28 L52.8 28 L52.4 46 C51.6 47.6 48.4 47.6 47.6 46Z', H, st) + L(50, 7, 50, 26, DK, 0.35) + [33, 36.6, 40.2].map((yy) => L(47.4, yy, 52.6, yy, SD, 0.35)).join('') + R(48.6, 43.4, 2.8, 0.9, DK, 'rx=".4"');
    g += [-1, 1].map((m) => { const ex = 50 + m * 5.2; return C(ex, 19.4, 3.6, SD, st) + C(ex, 19.4, 2.8, '#3a2a1a') + C(ex, 19.4, 1.7, '#1a120a') + C(ex - 0.6, 18.6, 0.55, '#fff', 'opacity=".6"') + P(`M${ex - m * 3.4} 15.6 C${ex} 14 ${ex + m * 2} 14.6 ${ex + m * 3.4} 16.6`, 'none', `stroke="${H}" stroke-width=".5" opacity=".8"`); }).join('');
    g += [[44, 11], [56, 11], [43.4, 27], [56.6, 27]].map(([bx, by]) => C(bx, by, 0.45, SD, st)).join('') + L(42.6, 30, 57.4, 30, DK, 0.35);
    // wear: scuffs and scratches
    g += [[34, 90, 38, 91], [61, 69, 64, 71], [53, 12, 55.4, 13.6], [45, 38, 46, 40]].map(([a, b, c, d]) => L(a, b, c, d, '#f4e6c4', 0.3).replace('/>', ' opacity=".6"/>')).join('');
    return g; };
  // B2 super battle droid, detailed front portrait (upper body): the same model, closer, with rivets, seams, a sensor
  // slot in the head knob, chest arc bolts, weathering, a foundry glow behind.
  CARD.r27_b2 = () => { const D2 = root.__droids; let g = bg([[0, '#2a1a14'], [0.6, '#3a2418'], [1, '#120a08']]) + E(50, 70, 60, 30, '#ff7a2a', 'opacity=".12"')
      + [10, 26, 74, 90].map((x) => R(x - 3, 0, 6, 100, '#1e1410', 'opacity=".7"')).join('') + L(0, 30, 100, 30, '#3a2a1e', 1.4);
    const det = [-14, -10, -6, -2, 2, 6, 10, 14].map((x) => C(x, -82 + Math.abs(x) * 0.12, 0.3, '#5e626c')).join('') + L(-12, -98, -4, -100, '#cfd3dc', 0.3) + L(6, -86, 11, -84, '#cfd3dc', 0.25)
       + P('M-15 -90 C-16 -86 -15.6 -80 -14 -76', 'none', 'stroke="#5e626c" stroke-width=".35"') + P('M15 -90 C16 -86 15.6 -80 14 -76', 'none', 'stroke="#5e626c" stroke-width=".35"')
      + [[-8, -96], [8, -96], [-11, -88], [11, -88]].map(([bx, by]) => C(bx, by, 0.35, '#5e626c')).join('');
    g += T(50, 226, 2.05, (D2 ? D2.b2Front() : '') + det);
    return g; };
  if (root.Art && root.Art.addArt) { root.Art.addArt('char', 'r27_b1', CARD.r27_b1); root.Art.addArt('char', 'r27_b2', CARD.r27_b2); }

  // Bib Fortuna, round 11: smoother head-tails. Each leaves the back of the skull thick, swells slightly, then tapers
  // evenly to a rounded tip; ringed wrinkles follow its curve; no hard corners.
  CARD.r27_bib = ((base) => () => { let g = base();
    const a = g.indexOf("<path d=\"M43 15 C38 13"); const b = g.indexOf("<path d=\"M50 12 C59 12");
    if (a < 0 || b < 0) return g;
    const SK = '#e6d6c4', SH = '#c4b2a0', DK = '#a8968a';
    const lek = P('M46 16 C38 13.6 30.4 19 28.4 31 C26.6 44 29.6 60 32.6 75 C33.8 81 35.6 87 38 89.6 C39.6 91 41.4 90 41.2 87.6 C40.6 82 39 77 38.2 72 C36.4 58 34.8 46 36 36 C36.8 29 40 24.4 45.4 22Z', SK, `stroke="${DK}" stroke-width=".35"`)
      + P('M46 16 C38 13.6 30.4 19 28.4 31 C26.6 44 29.6 60 32.6 75 C33.8 81 35.6 87 38 89.6 C36 84 34 76 32.6 66 C30.6 52 30.6 40 32.6 30 C34 24 38.6 19.6 46 18Z', SH, 'opacity=".6"')
      + [[30.4, 30, 37.6, 31], [29.6, 38, 36.4, 39], [29.8, 46, 35.8, 47], [30.6, 54, 36, 55], [31.6, 62, 36.8, 63], [32.6, 70, 37.6, 71], [34, 78, 39, 79]].map(([x1, y1, x2, y2]) => P(`M${x1} ${y1} Q${(x1 + x2) / 2} ${y1 + 1.4} ${x2} ${y2}`, 'none', `stroke="${DK}" stroke-width=".3" opacity=".8"`)).join('');
    return g.slice(0, a) + lek + g.slice(b); })(CARD.r27_bib);
  if (root.Art && root.Art.addArt) root.Art.addArt('char', 'r27_bib', CARD.r27_bib);
  // ---- Round 12 ----
  // B1 battle droid, rebuilt from the ground up from the owner's photo (three-quarter view, as in the reference):
  // the rounded skull with the small eye on its side and the little crest, the long snout running forward and down to
  // a blunt tip, the long thin neck from under the skull, the boxy backpack chest, boxy forearms, and the E-5 held
  // level at the waist, one hand on the grip, one under the barrel.
  CARD.r27_b1 = () => { const H = '#e8d4a6', B = '#cfb27c', SD = '#a6895a', DK = '#5e4628', J = '#8a6e44'; const st = `stroke="${DK}" stroke-width=".45" stroke-linejoin="round"`;
    let g = bg([[0, '#4a3a2e'], [0.55, '#7a5a3a'], [1, '#2a1e16']]) + E(56, 34, 50, 30, '#ffd08a', 'opacity=".12"');
    // a hangar wall and ranks of droids behind, in profile
    g += R(0, 62, 100, 38, '#2e2218', 'opacity=".55"') + Array.from({ length: 6 }, (_, i) => R(i * 18 - 4, 4, 2, 58, '#3a2a1e', 'opacity=".5"')).join('');
    const prof = (x, y, k, op) => T(x, y, k, P('M-2 -12 C-3 -15 0 -17 2 -16 C5 -15 8 -12 9 -9 C9 -8 8 -8 7 -8.6 C5 -10 2 -11 0 -10Z', '#6a5440') + limb(-0.4, -10, 0.4, -4, 0.8, 0.8, '#5a4636') + P('M-4 -4 L4 -4 L3.4 6 L-3.4 6Z', '#5a4636'), `opacity="${op}"`);
    g += [[8, 54, 1.4], [20, 54, 1.4], [84, 54, 1.4], [94, 54, 1.4], [12, 66, 1.9], [90, 66, 1.9]].map(([x, y, k], i) => prof(x, y, k, i < 4 ? 0.4 : 0.55)).join('');
    // far arm (behind the body): upper arm down to the elbow, boxy forearm forward to the grip
    g += limb(33, 60, 29, 76, 3, 2.8, SD, st) + C(29, 77, 2.2, J, st) + P('M27 75 L45 79.4 L44.4 84.4 L26.4 80Z', SD, st) + L(29, 77.6, 43, 81, DK, 0.3);
    // torso: the boxy backpack, its side face in shadow, front face lit, chest plates and seams
    g += P('M24 55 C24 52 26 50.6 29 50.6 L42 52.4 L43.6 90 L30 88 C27 87.6 25.6 86 25.4 83Z', SD, st);
    g += P('M42 52.4 L66 51 C68 51 69 52 69 54 L67 89 L43.6 90Z', B, st) + P('M42 52.4 L66 51 C68 51 69 52 69 54 L68.8 57 L42.2 58.6Z', H, st);
    g += L(55, 51.6, 55.6, 89.6, DK, 0.45) + P('M45 61 L53.4 60.4 L53.6 72 L45.4 72.6Z', 'none', `stroke="${DK}" stroke-width=".4"`) + P('M57.4 60.2 L66 59.6 L65.4 71.4 L57.6 71.8Z', 'none', `stroke="${DK}" stroke-width=".4"`)
      + L(43, 76, 67.6, 75, DK, 0.35) + [[46, 64], [51, 64], [60, 63], [64, 63]].map(([vx, vy]) => L(vx, vy, vx, vy + 5, SD, 0.4)).join('')
      + P('M27 58 L40 59.6 L40.6 80 L28.4 78.4Z', 'none', `stroke="${DK}" stroke-width=".4"`) + C(33.8, 69, 1.4, J, st) + [[44.6, 55], [66.4, 54], [44.6, 87], [65.6, 86.4], [27, 54], [28.4, 84]].map(([bx, by]) => C(bx, by, 0.5, SD, st)).join('');
    // the long thin neck: from under the skull down into the top of the backpack, segmented, with a cable behind
    g += P('M35.6 29 C34 36 35.4 44 39.6 52.6', 'none', `stroke="${DK}" stroke-width=".8"`) + limb(38.4, 28.4, 40.6, 40, 2.6, 2.3, J, st) + limb(40.6, 40, 42.6, 52.6, 2.3, 2.6, J, st)
      + [32, 36, 44, 48].map((yy) => { const xx = 38.4 + (yy - 28.4) * 0.17; return R(xx - 1.7, yy, 3.4, 1.1, SD, st); }).join('') + C(40.6, 40, 1.7, B, st);
    // near shoulder disc and arm: upper arm down, boxy forearm forward under the barrel
    g += limb(64, 59, 68, 75, 3.2, 3, B, st) + C(68, 76, 2.4, J, st) + C(64, 58.4, 4.4, J, st) + C(64, 58.4, 2.6, B, st) + C(64, 58.4, 1, DK);
    g += P('M66 73.4 L82 74.4 L82 79.6 L66.2 79Z', B, st) + P('M66 73.4 L82 74.4 L82 75.8 L66 75Z', H) + L(68, 77, 80, 77.4, DK, 0.3);
    // the E-5 blaster, level at the waist, muzzle forward
    g += `<g transform="translate(46 80) rotate(-3) scale(1.7)">` + R(-14, -1.6, 34, 2.8, '#2a2c30', 'rx=".5"') + R(-14, -1.6, 34, 0.8, '#4a4e56') + R(20, -1, 8, 1.6, '#1e2024') + R(27.6, -0.8, 1.6, 1.2, '#3a3e46')
      + R(4, -3.6, 9, 1.8, '#3a3e46', 'rx=".4"') + C(13.4, -2.7, 0.9, '#1e2024') + C(13.4, -2.7, 0.4, '#5a8ac8') + P('M-14 -1.6 L-21 0 L-21 3 L-14 1.2Z', '#2a2c30') + P('M-1 1.2 L1 1.2 L2.2 5.6 L0.2 5.6Z', '#2a2c30') + R(14, 1.2, 3.4, 2, '#2a2c30')
      + Array.from({ length: 8 }, (_, k) => L(-6 + k * 2.4, -1.2, -6 + k * 2.4, 0.8, '#5a5e66', 0.25)).join('') + '</g>';
    // hands: three long fingers, one wrapped round the grip, one cupping the barrel
    const hand = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})">` + R(-1.8, -1.2, 3.6, 2.8, B, st) + [-1.2, 0, 1.2].map((fx) => limb(fx, 1.4, fx * 1.1, 4.6, 0.9, 0.7, B, st)).join('') + C(-2.2, 0.2, 0.9, B, st) + '</g>';
    g += hand(46.4, 82.4, -10) + hand(82, 78.6, -100);
    // the head: rounded skull, long snout running forward and down to a blunt tip
    const h0 = g.length;
    const head = 'M31.6 24 C29.6 15 35 8 43 8.6 C50 9.2 57 17 63.4 27.6 C64.8 30.2 64.8 33.6 62.6 34 C58 32 52 26.6 46 24.4 C41 23 34 28 31.6 24Z';
    g += P(head, B, st);
    g += P('M31.6 24 C29.6 15 35 8 43 8.6 C50 9.2 57 17 63.4 27.6 C57 20 51 13.4 43.4 12.6 C37 12.2 33 17 33 23Z', H, 'opacity=".85"');
    g += P('M46 24.4 C52 26.6 58 32 62.6 34 C64.6 34 65 32 64.4 30.6 C60 31 55 27 50 24.6 C48 23.8 46.4 23.6 46 24.4Z', SD, 'opacity=".8"');
    // seam between the top cap and the side of the snout, the tip cap and its groove
    g += P('M40 16.4 C47 16.6 54 21.6 61.6 30', 'none', `stroke="${DK}" stroke-width=".4"`) + P('M58.6 26.4 C60.2 28.8 60.4 31 59.6 32.6', 'none', `stroke="${DK}" stroke-width=".45"`) + E(62.4, 31.2, 0.5, 0.9, DK, 'opacity=".7"');
    // the eye: a small round socket on the side of the skull
    g += C(41.6, 19.6, 2.9, SD, st) + C(41.6, 19.6, 2.1, '#3a2a18') + C(41.6, 19.6, 1.3, '#160e06') + C(41, 19, 0.5, '#fff', 'opacity=".55"');
    // crest on top of the skull, the neck socket underneath, a vent line and bolts
    g += P('M35 10.4 L36.4 5.6 L38.4 9.2Z', B, st) + E(37.6, 27.6, 2.4, 1.4, J, st) + L(47, 19.6, 51.6, 21.6, DK, 0.3) + L(47.6, 21.2, 52, 23.2, DK, 0.3) + C(36, 15, 0.45, SD, st) + C(50.6, 16, 0.4, SD, st);
    g = g.slice(0, h0) + `<g transform="translate(38.4 28.4) scale(.84) translate(-38.4 -28.4)">` + g.slice(h0) + '</g>';
    // wear
    g += [[57, 64, 60, 65], [30, 70, 33, 71.4]].map(([a, b, c, d]) => L(a, b, c, d, '#f6e8c6', 0.3).replace('/>', ' opacity=".6"/>')).join('');
    return g; };
  if (root.Art && root.Art.addArt) root.Art.addArt('char', 'r27_b1', CARD.r27_b1);
  // Gonk, round 12: more detail on the droid (seams, rivets, side grilles, front control panel with dials and a power
  // socket, a power cable to the wall, jointed legs and ribbed feet, scuffs) and a detailed workshop around it (pipes,
  // a tool rack, a charging panel, crates, floor grating, a parked astromech in the shadows, warm work lights).
  const gonk2 = (x, y, s) => { const st = 'stroke="#22242a" stroke-width=".3" stroke-linejoin="round"'; let g = E(0, 0.6, 10, 1.6, '#000', 'opacity=".35"');
    g += [-1, 1].map((m) => limb(m * 4, -6.4, m * 4.4, -3.4, 2.4, 2.2, '#4a4e56', st) + C(m * 4.4, -3.4, 1.2, '#3a3e46', st) + limb(m * 4.4, -3.4, m * 4.6, -1.2, 2.2, 2, '#5a5e66', st)
      + P(`M${m * 7.4} -0.2 L${m * 2} -0.2 L${m * 2.6} -2 L${m * 7} -2Z`, '#5a5e66', st) + [0, 1, 2].map((k) => L(m * (3 + k * 1.4), -1.9, m * (3 + k * 1.4), -0.3, '#3a3e46', 0.25)).join('')).join('');
    g += R(-7.4, -25, 14.8, 19.4, '#8a8e86', `rx="2.4" ${st}`) + R(-7.4, -25, 14.8, 3.4, '#aaaea6', `rx="1.6" ${st}`) + R(-7.4, -8.4, 14.8, 2.8, '#6a6e66', `rx="1" ${st}`) + R(-7.4, -21.6, 2, 13.2, '#7a7e76') + R(5.4, -21.6, 2, 13.2, '#6e726a');
    g += R(-5.2, -20.4, 10.4, 3.8, '#1e2024', `rx=".8" ${st}`) + R(-4.4, -19.6, 4.2, 2, '#2a5a3a') + [-3.8, -2.6, -1.4].map((bx) => R(bx, -19, 0.6, 0.8 + (bx + 4) * 0.3, '#5aff8a', 'opacity=".7"')).join('') + C(2, -18.5, 0.8, '#ffb43a', glow('#ffb43a', 1)) + C(3.8, -18.5, 0.5, '#e03a2a');
    g += C(-2.6, -13.6, 1.1, '#3a3e46', st) + L(-2.6, -13.6, -2, -14.4, '#c8ccd4', 0.3) + C(0.6, -13.6, 1.1, '#3a3e46', st) + L(0.6, -13.6, 1.4, -13, '#c8ccd4', 0.3) + R(2.8, -14.6, 2.6, 2, '#2a2c30', st) + C(3.4, -13.6, 0.3, '#14161a') + C(4.8, -13.6, 0.3, '#14161a');
    g += [-11, -10, -9].map((yy) => L(-5, yy, 5, yy, '#5a5e56', 0.3)).join('') + [-7.4, 7.4].map((gx) => [0, 1, 2, 3].map((k) => L(gx * 0.94, -20 + k * 2.6, gx * 0.94, -18.6 + k * 2.6, '#4a4e46', 0.35)).join('')).join('');
    g += [[-6.4, -23.6], [6.4, -23.6], [-6.4, -7.4], [6.4, -7.4], [-6.4, -16], [6.4, -16]].map(([bx, by]) => C(bx, by, 0.28, '#5a5e56')).join('');
    g += L(-6.4, -12, -4.4, -11.4, '#c8ccc4', 0.3) + L(4, -22.6, 6, -21.8, '#5a5e56', 0.3) + E(-2, -4, 1.4, 0.4, '#3a2e1e', 'opacity=".5"');
    g += C(0, -26.6, 0.9, '#5a5e66', st) + L(0, -26.6, 0, -29.4, '#5a5e66', 0.4) + C(0, -29.6, 0.45, '#3aff6a', glow('#3aff6a', 0.8));
    return T(x, y, s, g); };
  CARD.r27_gonk = () => { let g = bg([[0, '#3a2a1a'], [0.6, '#24180e'], [1, '#100a06']]);
    // back wall: panels, pipes, a tool rack, a charging panel with its sockets and lights
    g += Array.from({ length: 5 }, (_, i) => R(i * 22 - 2, 4, 20, 58, '#2e2216', 'stroke="#1a120a" stroke-width=".6"')).join('') + R(0, 6, 100, 2, '#4a3a28') + R(0, 18, 100, 1.4, '#5a4632') + R(0, 21, 100, 0.8, '#3a2a1a');
    g += [8, 28].map((px) => R(px, 4, 2.4, 58, '#4a3a2a') + [14, 34, 50].map((py) => R(px - 0.6, py, 3.6, 1.6, '#5a4a36')).join('')).join('');
    g += R(64, 26, 30, 22, '#1e1610', 'rx="1.6" stroke="#4a3a28" stroke-width=".6"') + [70, 76, 82, 88].map((sx, i) => R(sx - 2, 30, 4, 5, '#2a2018', 'stroke="#5a4a36" stroke-width=".3"') + C(sx, 38, 0.9, ['#3aff6a', '#ffb43a', '#ffb43a', '#e03a2a'][i], glow(['#3aff6a', '#ffb43a', '#ffb43a', '#e03a2a'][i], 0.8))).join('') + R(68, 42, 22, 2.4, '#3a6a8a', 'opacity=".5"');
    g += R(36, 26, 22, 14, '#1e1610', 'stroke="#4a3a28" stroke-width=".5"') + [40, 45, 50, 55].map((tx, i) => L(tx, 28, tx, 28 + 6 + i % 2 * 3, '#8a8e96', 0.8) + R(tx - 1, 27, 2, 1.4, '#5a5e66')).join('');
    // work lights
    g += [26, 74].map((lx) => R(lx - 3, 2, 6, 2, '#5a4a36') + P(`M${lx - 2} 4 L${lx - 14} 64 L${lx + 14} 64 L${lx + 2} 4Z`, '#ffd08a', 'opacity=".07"') + C(lx, 4.4, 1, '#ffe6b0', glow('#ffd08a', 2))).join('');
    // floor grating, crates, an astromech in the shadows
    g += R(0, 62, 100, 38, '#3a2c1e') + Array.from({ length: 9 }, (_, i) => L(i * 12 + 2, 62, i * 14 - 14, 100, '#2a2014', 0.5)).join('') + [70, 80, 92].map((fy) => L(0, fy, 100, fy, '#2a2014', 0.4)).join('');
    g += R(4, 50, 16, 13, '#5a4632', 'stroke="#2a1e12" stroke-width=".5"') + L(4, 56, 20, 56, '#3a2a1a', 0.5) + R(8, 52, 8, 2, '#c8a040', 'opacity=".6"') + R(8, 42, 10, 8, '#4a3a2a', 'stroke="#2a1e12" stroke-width=".5"');
    g += `<g opacity=".55">` + R(80, 50, 8, 11, '#5a6270', 'rx="1"') + P('M80 50 C80 44.6 88 44.6 88 50Z', '#7a8290') + C(84, 47.6, 1, '#2a3a6a') + R(78.4, 52, 1.6, 10, '#4a5260') + R(88, 52, 1.6, 10, '#4a5260') + '</g>';
    // the cable from Gonk's socket to the wall panel
    g += P('M62 62 C70 66 78 58 82 46', 'none', 'stroke="#14161a" stroke-width="1.2"') + C(82, 46, 0.9, '#3a3e46');
    g += gonk2(50, 92, 2.55) + `<text x="66" y="56" font-family="Oxanium,sans-serif" font-size="5" font-weight="800" fill="#ffd27a" opacity=".9" transform="rotate(-12 66 56)">GONK!</text>`;
    return g; };
  if (root.Art && root.Art.addArt) root.Art.addArt('char', 'r27_gonk', CARD.r27_gonk);
  // Bib Fortuna, round 12: both head-tails now leave the BACK of the skull at the same height, so from the front they
  // rise symmetrically from behind his head; the left one drapes forward over his shoulder, the right one wraps his
  // neck. Thicker at the root, an even taper, wrinkles across them, and a ridge where they join the skull.
  CARD.r27_bib = ((base) => () => { let g = base();
    const a = g.indexOf('<path d="M46 16 C38 13.6'); const b = g.indexOf('<path d="M50 12 C59 12');
    if (a < 0 || b < 0) return g;
    const SK = '#e6d6c4', SH = '#c4b2a0', DK = '#a8968a';
    const lek = P('M44 18 C35 18 29.6 24 28.6 33 C27.4 45 30 60 32.6 75 C33.8 81 35.6 87 38 89.6 C39.6 91 41.4 90 41.2 87.6 C40.6 82 39 77 38.2 72 C36.6 58 35.6 46 36.4 37 C37 31 40.4 27.6 45 26Z', SK, `stroke="${DK}" stroke-width=".35"`)
      + P('M44 18 C35 18 29.6 24 28.6 33 C27.4 45 30 60 32.6 75 C33.8 81 35.6 87 38 89.6 C36 84 34 76 32.6 66 C30.6 52 30.4 40 32 32 C33.4 25.4 38 21 44 20Z', SH, 'opacity=".6"')
      + P('M56 18 C65 18 70.4 24 71.4 33 C72.2 44 69.6 58 67 70 C66.2 73.6 61.6 73.4 61.6 70.4 C63.4 60 65.6 48 65.6 38 C65.4 31 61 27 56 26Z', SK, `stroke="${DK}" stroke-width=".35"`) + P('M71.4 33 C72.2 44 69.6 58 67 70 C66.4 71.6 65 72 64.4 71.6 C66.8 58 69 46 68.6 36Z', SH, 'opacity=".7"') + P('M56 18 C65 18 70.4 24 71.4 33 C70 27 64.4 21.6 56 20.4Z', '#f2e6d8', 'opacity=".5"')
      + [[29.6, 33, 36.6, 34.4], [29.4, 41, 36, 42.2], [29.8, 49, 35.8, 50], [30.6, 57, 36.2, 58], [31.6, 65, 37, 66], [32.6, 73, 37.8, 74], [34.2, 81, 39, 82]].map(([x1, y1, x2, y2]) => P(`M${x1} ${y1} Q${(x1 + x2) / 2} ${y1 + 1.4} ${x2} ${y2}`, 'none', `stroke="${DK}" stroke-width=".3" opacity=".8"`)).join('')
      + [[66.2, 32, 70.8, 31], [66.6, 39, 71.2, 38.6], [66.2, 45, 70.4, 45.4]].map(([x1, y1, x2, y2]) => P(`M${x1} ${y1} Q${(x1 + x2) / 2} ${y1 + 1.2} ${x2} ${y2}`, 'none', `stroke="${DK}" stroke-width=".3" opacity=".8"`)).join('');
    let out = g.slice(0, a) + lek + g.slice(b);
    // ridge where the head-tails join the back of the skull, peeking above the crown
    out = out.replace('<path d="M50 12 C59 12', P('M41 16 C44 12.6 56 12.6 59 16 C56 14.8 44 14.8 41 16Z', SH) + '<path d="M50 12 C59 12');
    return out; })(CARD.r27_bib);
  if (root.Art && root.Art.addArt) root.Art.addArt('char', 'r27_bib', CARD.r27_bib);
  // Kom'rk card, round 12: the moon below becomes a detailed Concordia, the Death Watch moon: cratered grey rock,
  // snow fields and dark forest patches, ridgelines, the night side in shadow with the camp's lights, a thin blue haze.
  CARD.r27_komrk = ((base) => () => { let g = base();
    const conc = (() => { const x = 86, y = 92, r = 30; const [cg, cd] = RG([[0, '#b8c4cc'], [0.55, '#7a8a96'], [1, '#2e3a44']], 0.32, 0.3, 0.85); let o = cd + C(x, y, r * 1.05, '#9ad0ff', 'opacity=".12"') + C(x, y, r, cg);
      const rr = rnd(23); for (let i = 0; i < 16; i++) { const a = rr() * 6.28, d = rr() * r * 0.85, cr = r * (0.04 + rr() * 0.1); const cx = x + Math.cos(a) * d, cy = y + Math.sin(a) * d; o += C(cx, cy, cr, '#5a6a76', 'opacity=".55"') + C(cx - cr * 0.25, cy - cr * 0.25, cr * 0.7, '#c8d4dc', 'opacity=".3"'); }
      o += [[70, 70, 8, 3, -20], [78, 80, 6, 2.4, -10], [92, 68, 7, 2.6, 15], [66, 84, 5, 2, 0]].map(([ex, ey, rx, ry, rot2]) => `<ellipse cx="${ex}" cy="${ey}" rx="${rx}" ry="${ry}" fill="#f2f8fc" opacity=".55" transform="rotate(${rot2} ${ex} ${ey})"/>`).join('');
      o += [[74, 76, 4, 1.6], [84, 74, 3, 1.2], [70, 88, 3.4, 1.4]].map(([ex, ey, rx, ry]) => E(ex, ey, rx, ry, '#1e3a2e', 'opacity=".6"')).join('');
      o += P('M60 78 L66 74 L70 76 L76 71 L82 74', 'none', 'stroke="#d8e2ea" stroke-width=".4" opacity=".6"');
      o += P(`M${x + r * 0.3} ${y - r} A${r} ${r} 0 0 1 ${x + r * 0.3} ${y + r} A${r * 0.75} ${r} 0 0 0 ${x + r * 0.3} ${y - r}Z`, '#060a14', 'opacity=".55"');
      o += [[100, 80], [102, 86], [98, 90]].map(([lx, ly]) => C(lx, ly, 0.35, '#ffd27a', 'opacity=".9"')).join('') + C(x, y, r, 'none', 'stroke="#cfe4ff" stroke-width=".4" opacity=".5"');
      return o; })();
    const i = g.indexOf('<defs>'); void i;
    return g.replace(/(<circle cx="86" cy="92" r="30" fill="url\([^)]*\)"[^>]*\/>)/, conc).replace('<circle cx="86" cy="92" r="30" fill="none" stroke="#cfe0ff" stroke-width=".4" opacity=".4"/>', ''); })(CARD.r27_komrk);
  if (root.Art && root.Art.addArt) root.Art.addArt('char', 'r27_komrk', CARD.r27_komrk);
  // ---- Round 13: B1, looking straight at you, on Coruscant ----
  // Front view after the owner's front photo: the head seen nose-on, a tall rounded skull narrowing to the snout's
  // tip pointing at you, the small eyes set on the sides of the skull, the seams running down the snout; the thin
  // neck under it; the flat backpack chest, shoulder discs, the E-5 across the chest. Coruscant at dusk behind:
  // layered towers with lit windows, air-traffic lanes, the Senate dome and the Jedi Temple's spires far off.
  CARD.r27_b1 = () => { const H = '#e8d4a6', B = '#cfb27c', SD = '#a6895a', DK = '#5e4628', J = '#8a6e44'; const st = `stroke="${DK}" stroke-width=".45" stroke-linejoin="round"`;
    const [sky, skyd] = LG([[0, '#2a1a3e'], [0.45, '#7a3a5a'], [0.75, '#e07a4a'], [1, '#ffb86a']]); let g = skyd + R(0, 0, 100, 100, sky);
    // far city: the Jedi Temple's five spires and the Senate dome, then layered towers
    g += P('M8 62 L10 44 L12 62Z M14 62 L17 36 L20 62Z M22 62 L24 46 L26 62Z', '#5a2e4a', 'opacity=".8"') + R(6, 56, 22, 8, '#5a2e4a', 'opacity=".8"') + E(86, 60, 10, 4, '#5a2e4a', 'opacity=".8"') + R(76, 60, 20, 6, '#5a2e4a', 'opacity=".8"');
    const tower = (x, w, top, c, seed) => { const rr = rnd(seed); let o = R(x, top, w, 100 - top, c) + R(x + w * 0.2, top - 3, w * 0.6, 3, c); for (let yy = top + 2; yy < 100; yy += 2.4) for (let xx = x + 0.8; xx < x + w - 1; xx += 1.8) if (rr() > 0.55) o += R(xx.toFixed(1), yy.toFixed(1), 0.8, 0.6, '#ffd08a', `opacity="${(0.4 + rr() * 0.5).toFixed(2)}"`); return o; };
    g += [[0, 9, 52, '#3a2238', 3], [30, 7, 48, '#3a2238', 5], [62, 8, 50, '#3a2238', 7], [90, 10, 46, '#3a2238', 9]].map(([x, w, t, c, sd]) => tower(x, w, t, c, sd)).join('');
    g += [[-2, 14, 60, '#24142a', 11], [18, 10, 64, '#24142a', 13], [72, 12, 58, '#24142a', 15], [88, 14, 62, '#24142a', 17]].map(([x, w, t, c, sd]) => tower(x, w, t, c, sd)).join('');
    // air-traffic lanes: strings of lights drifting across
    { const tr = rnd(41); g += [[30, 0.85], [38, 0.65], [45, 0.5]].map(([ly, op]) => Array.from({ length: 9 }, () => { const tx = tr() * 100, ty = ly + (tr() - 0.5) * 2; return L(tx, ty, tx + 1.6, ty - 0.2, tr() > 0.3 ? '#fff2c8' : '#ff6a4a', 0.4).replace('/>', ` opacity="${op}"/>`); }).join('')).join(''); }
    g += E(50, 60, 40, 30, '#ffb86a', 'opacity=".1"');
    // torso: the flat backpack chest
    g += P('M30 57 L70 57 L74 63 L68 100 L32 100 L26 63Z', B, st) + P('M30 57 L70 57 L74 63 L26 63Z', H, st) + P('M50 63 L68 100 L32 100Z', SD, 'opacity=".16"');
    g += R(35, 66, 30, 9, SD, `rx="1" ${st}`) + R(37, 67.6, 12, 5.8, B, st) + R(51, 67.6, 12, 5.8, B, st) + L(50, 63, 50, 100, DK, 0.5) + L(29, 80, 71, 80, DK, 0.4) + P('M40 84 L60 84 L58 96 L42 96Z', 'none', `stroke="${DK}" stroke-width=".4"`)
      + [[32, 60], [68, 60], [36, 78], [64, 78], [38, 98], [62, 98], [44, 86], [56, 86]].map(([bx, by]) => C(bx, by, 0.55, SD, st)).join('') + [70, 72].map((yy) => L(41, yy, 47, yy, SD, 0.3) + L(53, yy, 59, yy, SD, 0.3)).join('');
    [-1, 1].forEach((m) => { const sx = 50 + m * 23; g += C(sx, 61, 4.4, J, st) + C(sx, 61, 2.6, B, st) + C(sx, 61, 1, DK); });
    g += limb(27, 63, 22, 80, 3.4, 3, B, st) + C(22, 81, 2.4, J, st) + limb(22, 81, 37, 88, 3.6, 3.4, B, st) + P('M26 83 L34 86.4 L33.4 88.6 L25.6 85.4Z', H, 'opacity=".7"');
    g += limb(73, 63, 79, 77, 3.4, 3, B, st) + C(79, 78, 2.4, J, st) + limb(79, 78, 66, 79, 3.6, 3.4, B, st) + P('M76 76.4 L68 77.4 L68.2 79.4 L76 78.6Z', H, 'opacity=".7"');
    g += `<g transform="translate(44 87) rotate(-22) scale(1.7)">` + R(-14, -1.6, 34, 2.8, '#2a2c30', 'rx=".5"') + R(-14, -1.6, 34, 0.8, '#4a4e56') + R(20, -1, 8, 1.6, '#1e2024') + R(27.6, -0.8, 1.6, 1.2, '#3a3e46')
      + R(4, -3.6, 9, 1.8, '#3a3e46', 'rx=".4"') + C(13.4, -2.7, 0.9, '#1e2024') + C(13.4, -2.7, 0.4, '#5a8ac8') + P('M-14 -1.6 L-21 0 L-21 3 L-14 1.2Z', '#2a2c30') + P('M-1 1.2 L1 1.2 L2.2 5.6 L0.2 5.6Z', '#2a2c30') + R(14, 1.2, 3.4, 2, '#2a2c30')
      + Array.from({ length: 8 }, (_, k) => L(-6 + k * 2.4, -1.2, -6 + k * 2.4, 0.8, '#5a5e66', 0.25)).join('') + '</g>';
    const hand = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})">` + R(-1.8, -1.2, 3.6, 2.8, B, st) + [-1.2, 0, 1.2].map((fx) => limb(fx, 1.4, fx * 1.1, 4.8, 0.9, 0.7, B, st)).join('') + C(-2.2, 0.2, 0.9, B, st) + '</g>';
    g += hand(38, 88, -70) + hand(65, 79, -110);
    // neck under the head
    g += R(48.4, 42, 3.2, 16, J, st) + [46, 49, 52, 55].map((yy) => R(47.8, yy, 4.4, 1.1, SD, st)).join('') + P('M46.4 44 C45 49 45.4 53 46.8 58', 'none', `stroke="${DK}" stroke-width=".7"`) + P('M53.6 44 C55 49 54.6 53 53.2 58', 'none', `stroke="${DK}" stroke-width=".7"`);
    // the head, nose-on: a tall skull, widest at the eyes, narrowing to the snout's tip pointing at you
    const [hg, hd] = RG([[0, H], [0.55, B], [1, SD]], 0.5, 0.35, 0.65); g += hd;
    g += P('M50 5 C55.6 5 59.4 9.6 59.6 16 C59.8 21 58.4 25 56.6 29 C55.2 33 54.6 37.6 53.4 41.6 C52.6 44 51.4 45 50 45 C48.6 45 47.4 44 46.6 41.6 C45.4 37.6 44.8 33 43.4 29 C41.6 25 40.2 21 40.4 16 C40.6 9.6 44.4 5 50 5Z', hg, st);
    // the shading down both sides shows the snout's length coming toward you
    g += P('M40.4 16 C40.2 21 41.6 25 43.4 29 C44.8 33 45.4 37.6 46.6 41.6 C47 43 47.6 44 48.4 44.6 C47 40 46.4 34 45.6 29 C44.6 23 44 18 44.6 12 C42 13 40.6 14.4 40.4 16Z', SD, 'opacity=".55"')
      + P('M59.6 16 C59.8 21 58.4 25 56.6 29 C55.2 33 54.6 37.6 53.4 41.6 C53 43 52.4 44 51.6 44.6 C53 40 53.6 34 54.4 29 C55.4 23 56 18 55.4 12 C58 13 59.4 14.4 59.6 16Z', SD, 'opacity=".55"');
    // seams running down the top of the snout, the crest on the crown, the tip cap pointing at you
    g += L(50, 5.4, 50, 36, DK, 0.4) + P('M46.6 13 C46.8 22 47.6 30 48.6 38', 'none', `stroke="${DK}" stroke-width=".3"`) + P('M53.4 13 C53.2 22 52.4 30 51.4 38', 'none', `stroke="${DK}" stroke-width=".3"`) + P('M49 5.6 L50 2.4 L51 5.6Z', B, st);
    g += E(50, 40.6, 3.2, 2.8, H, st) + E(50, 40.6, 2, 1.6, B) + R(48.8, 41.2, 2.4, 0.6, DK, 'rx=".3"') + P('M46.8 37.4 C48.6 36.6 51.4 36.6 53.2 37.4', 'none', `stroke="${DK}" stroke-width=".35"`);
    // the eyes: small round sockets set on the sides of the skull at its widest point, looking out at you
    g += [-1, 1].map((m) => { const ex = 50 + m * 7.2; return E(ex, 18, 2.2, 2.6, SD, st) + E(ex, 18, 1.5, 1.9, '#3a2a18') + E(ex, 18, 0.9, 1.2, '#140c04') + C(ex - 0.4, 17.4, 0.35, '#fff', 'opacity=".6"'); }).join('');
    g += [[45, 9], [55, 9], [43, 24], [57, 24]].map(([bx, by]) => C(bx, by, 0.4, SD, st)).join('') + L(41.4, 22, 44, 21.6, DK, 0.3) + L(58.6, 22, 56, 21.6, DK, 0.3);
    g += L(47.2, 8, 49, 7.2, '#fff4d8', 0.4).replace('/>', ' opacity=".7"/>');
    // wear
    g += [[34, 90, 38, 91], [61, 69, 64, 71]].map(([a, b, c, d]) => L(a, b, c, d, '#f4e6c4', 0.3).replace('/>', ' opacity=".6"/>')).join('');
    return g; };
  if (root.Art && root.Art.addArt) root.Art.addArt('char', 'r27_b1', CARD.r27_b1);
  // B2, round 13: a full detail pass. Shading across the torso (lit from the left, the foundry's orange rim light on
  // the right), bevelled plate edges, chest vents, rows of rivets, a sensor band on the head knob, shoulder pad bolts
  // and edges, wrist-blaster barrels and cooling fins on the forearms, more ribs at the waist, grime under the plates.
  CARD.r27_b2 = () => { const D2 = root.__droids; let g = bg([[0, '#2a1a14'], [0.6, '#3a2418'], [1, '#120a08']]) + E(80, 60, 50, 40, '#ff7a2a', 'opacity=".14"') + E(50, 70, 60, 30, '#ff7a2a', 'opacity=".08"')
      + [10, 26, 74, 90].map((x) => R(x - 3, 0, 6, 100, '#1e1410', 'opacity=".7"')).join('') + L(0, 30, 100, 30, '#3a2a1e', 1.4) + [14, 86].map((x) => C(x, 18, 1.4, '#ff9a4a', `opacity=".6" ${glow('#ff7a2a', 3)}`)).join('');
    const TOR = 'M-15 -72 C-18 -80 -18 -92 -14 -98 C-10 -103 -4 -104.6 0 -104.6 C4 -104.6 10 -103 14 -98 C18 -92 18 -80 15 -72 C10 -69 -10 -69 -15 -72Z';
    const [sg, sd] = RG([[0, '#fff', 0.22], [0.55, '#000', 0], [1, '#000', 0.7]], 0.3, 0.25, 0.9);
    let d = sd + `<path d="${TOR}" fill="${sg}"/>`;
    d += P('M-17 -86 C-17.6 -80 -16.4 -76 -15 -72 C-16 -78 -16.2 -84 -15.4 -90Z', '#d8dce4', 'opacity=".6"') + P('M17 -86 C17.6 -80 16.4 -76 15 -72 C16 -78 16.2 -84 15.4 -90Z', '#ff8a4a', 'opacity=".55"');
    // bevels on the chest panels and the ridge plate
    d += P('M-12 -96 L-4 -94', 'none', 'stroke="#d8dce4" stroke-width=".35"') + P('M4 -94 L12 -96', 'none', 'stroke="#d8dce4" stroke-width=".35"') + P('M-2.6 -100.4 L-3.5 -92', 'none', 'stroke="#d8dce4" stroke-width=".3"') + P('M-15.6 -83.6 C-10 -78.6 10 -78.6 15.6 -83.6', 'none', 'stroke="#c8ccd4" stroke-width=".25" transform="translate(0 .6)"');
    // chest vents either side, low
    d += [-1, 1].map((m) => [0, 1, 2, 3].map((k) => R(m > 0 ? 7 : -11, -78.6 + k * 1.1, 4, 0.45, '#2e3038')).join('')).join('');
    // rivet rows along the chest arc and the panel edges
    d += Array.from({ length: 15 }, (_, k) => { const x = -14 + k * 2; return C(x, -82.2 + Math.abs(x) * 0.1 - (14 - Math.abs(x)) * 0.12, 0.28, '#4e525c'); }).join('') + [[-12, -95.4], [-4.6, -93.8], [12, -95.4], [4.6, -93.8], [-12.6, -90.4], [12.6, -90.4]].map(([bx, by]) => C(bx, by, 0.32, '#4e525c')).join('');
    // the head knob: a darker sensor band (no eye on top) and a highlight
    d += P('M-3 -102.4 C-1.6 -101.6 1.6 -101.6 3 -102.4', 'none', 'stroke="#2e3038" stroke-width=".7"') + P('M-2 -104 C-0.6 -104.6 0.8 -104.6 1.8 -104.2', 'none', 'stroke="#eef0f4" stroke-width=".4"');
    // grime streaks under the plates
    d += [[-10, -88, -9.6, -84], [6, -90, 6.4, -86], [-2, -86, -1.8, -82], [10, -80, 10.4, -76]].map(([a1, b1, a2, b2]) => L(a1, b1, a2, b2, '#3a3a3a', 0.6).replace('/>', ' opacity=".25"/>')).join('');
    // shoulder pads: edge highlights and bolts
    d += [-1, 1].map((m) => P(`M${m * 13} -99 C${m * 20} -99 ${m * 22.4} -92 ${m * 22} -84`, 'none', `stroke="${m < 0 ? '#eef0f4' : '#ffb07a'}" stroke-width=".4" opacity=".8"`) + C(m * 17, -96, 0.35, '#4e525c') + C(m * 20.4, -90, 0.35, '#4e525c') + C(m * 20.6, -86, 0.35, '#4e525c')).join('');
    // forearms: cooling fins and the wrist-blaster muzzles
    d += [-1, 1].map((m) => [0, 1, 2, 3].map((k) => L(m * 16.8, -68 + k * 1.6, m * 17.6, -68 + k * 1.6, '#2e3038', 0.35)).join('') + [-1, 1].map((q) => C(m * 19.4 + q * 1.1, -57.4, 0.55, '#14161a')).join('')).join('');
    // more ribs at the waist
    d += [0, 1, 2, 3, 4, 5].map((k) => L(-7 + k * 0.4, -69 + k * 1, 7 - k * 0.4, -69 + k * 1, '#6a6e78', 0.25)).join('');
    g += T(50, 226, 2.05, (D2 ? D2.b2Front() : '') + d);
    return g; };
  if (root.Art && root.Art.addArt) root.Art.addArt('char', 'r27_b2', CARD.r27_b2);
  // Reuse the game's own scenes where the place already exists in the game.
  const stage = (k) => () => { const A = root.StageArt24; return A && A.scenes && A.scenes[k] ? A.scenes[k]() : ''; };
  // 2.7 proposal, round 2: Varka redrawn from the shoulders up on the same forge. A real neck (bodyglove with a beskar
  // collar), a smaller helmet that sits on it, a fitted cuirass with crimson trim, layered pauldrons, the rangefinder
  // fixed to the helmet's ear cap, a proper forging hammer resting on her shoulder, and no glow around the helmet.
  const varka2 = () => { const base = root.HNArt && (root.HNArt.varka0 || root.HNArt.varka) ? (root.HNArt.varka0 || root.HNArt.varka)() : ''; if (!base) return '';
    const cut = base.indexOf('d="M4 100 C6 86 14 78 24 75 L16 100Z"'); if (cut < 0) return base; const at = base.lastIndexOf('<path', cut); const end = base.lastIndexOf('</svg>'); const head = base.slice(0, at); const tail = end > 0 ? base.slice(end) : '';
    const [steel, d1] = LG([[0, '#f4f7fb'], [0.5, '#b7c2cf'], [1, '#6a7686']], 0, 0, 1, 1); const [steelD, d2] = LG([[0, '#c3ccd8'], [1, '#4a5464']], 0, 0, 1, 1);
    const [red, d3] = LG([[0, '#e04a34'], [1, '#8a1a12']], 0, 0, 1, 1); const [visor, d4] = LG([[0, '#232a36'], [1, '#05070a']], 0, 0, 0, 1);
    const [suit, d5] = LG([[0, '#2e333c'], [1, '#121418']], 0, 0, 0, 1); const [wood, d6] = LG([[0, '#8a5a32'], [1, '#4a2a14']], 0, 0, 1, 0);
    const st = 'stroke-linecap="round" stroke-linejoin="round"';
    let o = d1 + d2 + d3 + d4 + d5 + d6;
    // cape and bodyglove (the body group sits a little higher so the neck stays short and strong)
    o += '<g transform="translate(0 -2.6)">' + P('M6 100 C8 88 15 80 25 77.5 L21 100Z', red) + P('M94 100 C92 88 85 80 75 77.5 L79 100Z', red, 'opacity=".92"');
    o += P('M13 100 C15 87 29 79.5 50 78.6 C71 79.5 85 87 87 100Z', suit);
    // neck: bodyglove with seams, then the beskar collar
    o += P('M41.2 62 C40.8 67 40 72 38.4 77.6 L61.6 77.6 C60 72 59.2 67 58.8 62Z', suit) + P('M41.2 62 L44.6 62 C44.2 67 43.6 72 42.6 77.6 L38.4 77.6 C40 72 40.8 67 41.2 62Z', '#fff', 'opacity=".07"')
      + P('M55.6 62 L58.8 62 C59.2 67 60 72 61.6 77.6 L57.8 77.6 C57 72 56.2 67 55.6 62Z', '#000', 'opacity=".25"') + [67, 71.5].map((y) => P(`M${41 - (y - 62) * 0.12} ${y} Q50 ${y + 1.4} ${59 + (y - 62) * 0.12} ${y}`, 'none', `stroke="#3a414c" stroke-width=".6" ${st}`)).join('')
      + P('M37.6 77.4 C41.6 74.6 58.4 74.6 62.4 77.4 L61.2 80.6 C57 78.4 43 78.4 38.8 80.6Z', steel) + P('M38.8 80.6 C43 78.4 57 78.4 61.2 80.6', 'none', `stroke="#4a5464" stroke-width=".5" ${st}`);
    // cuirass: two chest plates and an abdomen plate, crimson trim, rivets, a small sigil
    o += P('M33.6 82.2 C38 80.6 46.4 80.4 49.2 81.2 L48.8 94.6 C44 96.4 37.6 96 34 93.8Z', steel) + P('M66.4 82.2 C62 80.6 53.6 80.4 50.8 81.2 L51.2 94.6 C56 96.4 62.4 96 66 93.8Z', steelD)
      + P('M33.6 82.2 C38 80.6 46.4 80.4 49.2 81.2', 'none', `stroke="${red}" stroke-width="1.1" ${st}`) + P('M66.4 82.2 C62 80.6 53.6 80.4 50.8 81.2', 'none', `stroke="${red}" stroke-width="1.1" ${st}`)
      + P('M36 88 L46 87.2 M54 87.2 L64 88', 'none', `stroke="#5a6676" stroke-width=".45" ${st}`) + [[36, 84], [47, 83.4], [53, 83.4], [64, 84], [36.4, 92.4], [63.6, 92.4]].map(([x, y]) => C(x, y, 0.5, '#e8eef4')).join('')
      + P('M38.6 96.6 L61.4 96.6 L60 100 L40 100Z', steelD) + L(50, 96.8, 50, 100, '#4a5464', 0.5)
      + `<g transform="translate(41.4 89.6) scale(.42)">${P('M-1.7 -0.4 C-2.4 -1.6 -3.4 -2.4 -3.9 -3.5 C-3.1 -3.1 -2.5 -2.9 -1.9 -2.2 C-1.6 -2.8 -1.4 -3.4 -1.5 -3.9 C-0.9 -3.1 -0.8 -2.1 -0.9 -1.2Z M1.7 -0.4 C2.4 -1.6 3.4 -2.4 3.9 -3.5 C3.1 -3.1 2.5 -2.9 1.9 -2.2 C1.6 -2.8 1.4 -3.4 1.5 -3.9 C0.9 -3.1 0.8 -2.1 0.9 -1.2Z M-0.45 -1.2 L0 -4.1 L0.45 -1.2Z M-2.3 -0.6 Q0 -1.7 2.3 -0.6 L2.1 0.9 Q1.6 1.6 1.2 2.9 L0.5 3.6 L0 3.2 L-0.5 3.6 L-1.2 2.9 Q-1.6 1.6 -2.1 0.9Z', '#9a2216')}</g>`;
    o += '</g>';
    // hammer: handle behind the right pauldron, a squared forging head on top
    { const x0 = 76, y0 = 100, x1 = 88.6, y1 = 60; const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy); const ux = dx / len, uy = dy / len, nx = -uy, ny = ux; const hw = 1.25;
      const q = (pts) => 'M' + pts.map(([a, b]) => `${a.toFixed(2)} ${b.toFixed(2)}`).join(' L') + 'Z';
      o += P(q([[x0 + nx * hw, y0 + ny * hw], [x1 + nx * hw, y1 + ny * hw], [x1 - nx * hw, y1 - ny * hw], [x0 - nx * hw, y0 - ny * hw]]), wood) + [0.12, 0.18, 0.24].map((f) => { const cx = x0 + dx * f, cy = y0 + dy * f; return L(cx + nx * 1.4, cy + ny * 1.4, cx - nx * 1.4, cy - ny * 1.4, '#2a160a', 0.7); }).join('');
      const hx = x1 + ux * 2.2, hy = y1 + uy * 2.2, hl = 8, hh = 3.2; const cnr = (a, b) => [hx + nx * a + ux * b, hy + ny * a + uy * b];
      o += P(q([cnr(-hl, -hh), cnr(hl, -hh), cnr(hl, hh), cnr(-hl, hh)]), steel) + P(q([cnr(hl - 2.2, -hh), cnr(hl, -hh), cnr(hl, hh), cnr(hl - 2.2, hh)]), steelD) + P(q([cnr(-hl, -hh), cnr(-hl + 2.2, -hh), cnr(-hl + 2.2, hh), cnr(-hl, hh)]), steelD)
        + P(q([cnr(-hl, -hh), cnr(hl, -hh), cnr(hl, -hh + 0.9), cnr(-hl, -hh + 0.9)]), '#fff', 'opacity=".45"') + P(q([cnr(-1.6, -hh - 0.6), cnr(1.6, -hh - 0.6), cnr(1.6, hh + 0.6), cnr(-1.6, hh + 0.6)]), '#5a6474'); }
    // pauldrons, layered, with crimson edges
    o += '<g transform="translate(0 -2.6)">' + P('M11.6 91 C13.4 83 21.4 78.6 31.6 80 L33 87 C25 86.2 18 88.4 13.6 93.4Z', steel) + P('M13.6 93.4 C18 88.4 25 86.2 33 87 L33.2 89.6 C25.6 89 19.2 91 15.2 95.6Z', steelD)
      + P('M11.6 91 C13.4 83 21.4 78.6 31.6 80', 'none', `stroke="${red}" stroke-width="1.2" ${st}`) + [[16, 86.4], [21.6, 83.6], [27.4, 82.4]].map(([x, y]) => C(x, y, 0.45, '#5a6676')).join('');
    o += P('M88.4 91 C86.6 83 78.6 78.6 68.4 80 L67 87 C75 86.2 82 88.4 86.4 93.4Z', steelD) + P('M86.4 93.4 C82 88.4 75 86.2 67 87 L66.8 89.6 C74.4 89 80.8 91 84.8 95.6Z', '#4a5464')
      + P('M88.4 91 C86.6 83 78.6 78.6 68.4 80', 'none', `stroke="${red}" stroke-width="1.2" ${st}`) + '</g>';
    // helmet, sized to the shoulders and sitting on the neck
    o += '<g transform="translate(50 40) scale(1.14) translate(-50 -40)">' + P('M34.6 37 C34.6 24.6 41.2 18.6 50 18.6 C58.8 18.6 65.4 24.6 65.4 37 L65.4 57 C65.4 59 64 60.2 62.2 60.2 L37.8 60.2 C36 60.2 34.6 59 34.6 57Z', steel)
      + P('M57.6 21.6 C62.6 25 65.4 30.4 65.4 37 L65.4 57 C65.4 59 64 60.2 62.2 60.2 L59.4 60.2 L59.4 26Z', '#000', 'opacity=".16"')
      + P('M38.4 24.2 C41 21.4 44.4 20 47.6 19.8 C44.4 22 42 25.4 40.6 30.4 C39.6 28.6 38.8 26.6 38.4 24.2Z', '#fff', 'opacity=".35"')
      + P('M47.8 18.8 L52.2 18.8 L51.8 34.8 L48.2 34.8Z', red) + P('M37.4 31.2 L44.4 26.6 L45.4 30.4 L38.4 35Z', red) + P('M62.6 31.2 L55.6 26.6 L54.6 30.4 L61.6 35Z', red)
      + P('M38.2 35.8 L61.8 35.8 L61.8 41.2 L53.8 41.2 L53.8 55.4 L46.2 55.4 L46.2 41.2 L38.2 41.2Z', visor) + P('M39.4 37.2 L45 37.2', 'none', `stroke="#7a9ac0" stroke-width=".6" opacity=".7" ${st}`)
      + R(36.6, 56.4, 26.8, 3.8, steelD, 'rx="1"') + L(38.4, 45, 38.4, 53.4, '#4a5464', 1) + L(61.6, 45, 61.6, 53.4, '#4a5464', 1)
      + R(32.6, 39.6, 3, 10.4, '#9aa6b4', 'rx="1.3"') + R(64.4, 39.6, 3, 10.4, '#7a8696', 'rx="1.3"');
    // rangefinder: a hinge on the right ear cap, a stalk, and the sensor box (a small red lens, no glow)
    o += C(66, 41.2, 1.5, '#4a5058') + P('M65.4 41 L67 41.4 L70.6 22.6 L69 22.2Z', '#3a3f46') + P('M67.4 18.4 L72.6 19.6 L71.8 24.2 L66.6 23Z', '#2e3238') + P('M67.4 18.4 L72.6 19.6 L72.4 20.6 L67.2 19.4Z', '#6a7280') + C(69.4, 21.4, 0.75, '#ff4a3a') + '</g>';
    return head + o + tail; };
  const varka4 = () => { const base = root.HNArt && (root.HNArt.varka0 || root.HNArt.varka) ? (root.HNArt.varka0 || root.HNArt.varka)() : ''; if (!base) return '';
    const cut = base.indexOf('d="M4 100 C6 86 14 78 24 75 L16 100Z"'); if (cut < 0) return base; const at = base.lastIndexOf('<path', cut); const end = base.lastIndexOf('</svg>'); const head = base.slice(0, at); const tail = end > 0 ? base.slice(end) : '';
    const [steel, d1] = LG([[0, '#f4f7fb'], [0.5, '#b7c2cf'], [1, '#6a7686']], 0, 0, 1, 1); const [steelD, d2] = LG([[0, '#c3ccd8'], [1, '#4a5464']], 0, 0, 1, 1);
    const [red, d3] = LG([[0, '#e04a34'], [1, '#8a1a12']], 0, 0, 1, 1); const [visor, d4] = LG([[0, '#232a36'], [1, '#05070a']], 0, 0, 0, 1);
    const [suit, d5] = LG([[0, '#2e333c'], [1, '#121418']], 0, 0, 0, 1); const [wood, d6] = LG([[0, '#8a5a32'], [1, '#4a2a14']], 0, 0, 1, 0);
    const st = 'stroke-linecap="round" stroke-linejoin="round"';
    let o = d1 + d2 + d3 + d4 + d5 + d6;
    // cape and bodyglove (the body group sits a little higher so the neck stays short and strong)
    o += '<g transform="translate(0 -6.4)">' + P('M6 100 C8 88 15 80 25 77.5 L21 100Z', red) + P('M94 100 C92 88 85 80 75 77.5 L79 100Z', red, 'opacity=".92"');
    o += P('M13 100 C15 87 29 79.5 50 78.6 C71 79.5 85 87 87 100Z', suit); o += P('M6 99 L21 99 L22 108 L4 108Z', red) + P('M94 99 L79 99 L78 108 L96 108Z', red, 'opacity=".92"') + R(13, 99, 74, 9, suit);
    // neck: bodyglove with seams, then the beskar collar
    o += P('M41.2 62 C40.8 67 40 72 38.4 77.6 L61.6 77.6 C60 72 59.2 67 58.8 62Z', suit) + P('M41.2 62 L44.6 62 C44.2 67 43.6 72 42.6 77.6 L38.4 77.6 C40 72 40.8 67 41.2 62Z', '#fff', 'opacity=".07"')
      + P('M55.6 62 L58.8 62 C59.2 67 60 72 61.6 77.6 L57.8 77.6 C57 72 56.2 67 55.6 62Z', '#000', 'opacity=".25"') + [67, 71.5].map((y) => P(`M${41 - (y - 62) * 0.12} ${y} Q50 ${y + 1.4} ${59 + (y - 62) * 0.12} ${y}`, 'none', `stroke="#3a414c" stroke-width=".6" ${st}`)).join('')
      + P('M37.6 77.4 C41.6 74.6 58.4 74.6 62.4 77.4 L61.2 80.6 C57 78.4 43 78.4 38.8 80.6Z', steel) + P('M38.8 80.6 C43 78.4 57 78.4 61.2 80.6', 'none', `stroke="#4a5464" stroke-width=".5" ${st}`);
    // cuirass: two clean pectoral plates, a gorget and a split ab plate, crimson piping only on the top edge
    o += P('M35 82 L48.8 81.4 L48.8 91.4 Q48.8 93.6 46.6 93.8 L37.6 94.4 Q35.4 94.4 35.2 92.4Z', steel) + P('M65 82 L51.2 81.4 L51.2 91.4 Q51.2 93.6 53.4 93.8 L62.4 94.4 Q64.6 94.4 64.8 92.4Z', steelD)
      + P('M35 82 L48.8 81.4', 'none', `stroke="${red}" stroke-width="1" ${st}`) + P('M65 82 L51.2 81.4', 'none', `stroke="${red}" stroke-width="1" ${st}`)
      + P('M36.2 83.4 L47.6 83 L47.4 84.6 L36.4 85Z', '#fff', 'opacity=".35"')
      + P('M39 96 L49.4 95.6 L49.4 101 L38.6 101Z', steelD) + P('M61 96 L50.6 95.6 L50.6 101 L61.4 101Z', '#5a6474') + P('M38.6 102 L49.4 102 L49.4 107 L38.4 107Z', steelD) + P('M61.4 102 L50.6 102 L50.6 107 L61.6 107Z', '#5a6474');
    o += '</g>';
    // hammer: handle behind the right pauldron, a squared forging head on top
    { const x0 = 76, y0 = 100, x1 = 88.6, y1 = 60; const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy); const ux = dx / len, uy = dy / len, nx = -uy, ny = ux; const hw = 1.25;
      const q = (pts) => 'M' + pts.map(([a, b]) => `${a.toFixed(2)} ${b.toFixed(2)}`).join(' L') + 'Z';
      o += P(q([[x0 + nx * hw, y0 + ny * hw], [x1 + nx * hw, y1 + ny * hw], [x1 - nx * hw, y1 - ny * hw], [x0 - nx * hw, y0 - ny * hw]]), wood) + [0.12, 0.18, 0.24].map((f) => { const cx = x0 + dx * f, cy = y0 + dy * f; return L(cx + nx * 1.4, cy + ny * 1.4, cx - nx * 1.4, cy - ny * 1.4, '#2a160a', 0.7); }).join('');
      const hx = x1 + ux * 2.2, hy = y1 + uy * 2.2, hl = 8, hh = 3.2; const cnr = (a, b) => [hx + nx * a + ux * b, hy + ny * a + uy * b];
      o += P(q([cnr(-hl, -hh), cnr(hl, -hh), cnr(hl, hh), cnr(-hl, hh)]), steel) + P(q([cnr(hl - 2.2, -hh), cnr(hl, -hh), cnr(hl, hh), cnr(hl - 2.2, hh)]), steelD) + P(q([cnr(-hl, -hh), cnr(-hl + 2.2, -hh), cnr(-hl + 2.2, hh), cnr(-hl, hh)]), steelD)
        + P(q([cnr(-hl, -hh), cnr(hl, -hh), cnr(hl, -hh + 0.9), cnr(-hl, -hh + 0.9)]), '#fff', 'opacity=".45"') + P(q([cnr(-1.6, -hh - 0.6), cnr(1.6, -hh - 0.6), cnr(1.6, hh + 0.6), cnr(-1.6, hh + 0.6)]), '#5a6474'); }
    // pauldrons: one rounded plate each side, crimson edge, a single rivet
    o += '<g transform="translate(0 -6.4)">' + P('M12.6 92 C12.6 84 20 79.4 31 79.6 C33.4 82.6 34 86.6 33 90 C26 89 18.6 90 12.6 92Z', steel) + P('M12.6 92 C18.6 90 26 89 33 90 L32.6 91.6 C26 90.8 19 91.8 13.4 94Z', steelD)
      + P('M12.6 92 C12.6 84 20 79.4 31 79.6', 'none', `stroke="${red}" stroke-width="1.3" ${st}`) + C(22, 84.4, 0.6, '#5a6676') + P('M15.4 87 C17 83.4 21.4 81.2 27 80.8 L27 82 C22 82.6 18.4 84.4 16.6 87.6Z', '#fff', 'opacity=".45"')
      + P('M87.4 92 C87.4 84 80 79.4 69 79.6 C66.6 82.6 66 86.6 67 90 C74 89 81.4 90 87.4 92Z', steelD) + P('M87.4 92 C81.4 90 74 89 67 90 L67.4 91.6 C74 90.8 81 91.8 86.6 94Z', '#4a5464')
      + P('M87.4 92 C87.4 84 80 79.4 69 79.6', 'none', `stroke="${red}" stroke-width="1.3" ${st}`) + C(78, 84.4, 0.6, '#2e3640') + '</g>';
    // helmet, sized to the shoulders and sitting on the neck
    o += '<g transform="translate(50 40) scale(1.14) translate(-50 -40)">' + P('M34.6 37 C34.6 24.6 41.2 18.6 50 18.6 C58.8 18.6 65.4 24.6 65.4 37 L65.4 57 C65.4 59 64 60.2 62.2 60.2 L37.8 60.2 C36 60.2 34.6 59 34.6 57Z', steel)
      + P('M57.6 21.6 C62.6 25 65.4 30.4 65.4 37 L65.4 57 C65.4 59 64 60.2 62.2 60.2 L59.4 60.2 L59.4 26Z', '#000', 'opacity=".16"')
      + P('M38.4 24.2 C41 21.4 44.4 20 47.6 19.8 C44.4 22 42 25.4 40.6 30.4 C39.6 28.6 38.8 26.6 38.4 24.2Z', '#fff', 'opacity=".35"')
      + P('M47.8 18.8 L52.2 18.8 L51.8 34.8 L48.2 34.8Z', red) + P('M37.4 31.2 L44.4 26.6 L45.4 30.4 L38.4 35Z', red) + P('M62.6 31.2 L55.6 26.6 L54.6 30.4 L61.6 35Z', red)
      + P('M38.2 35.8 L61.8 35.8 L61.8 41.2 L53.8 41.2 L53.8 55.4 L46.2 55.4 L46.2 41.2 L38.2 41.2Z', visor) + P('M39.4 37.2 L45 37.2', 'none', `stroke="#7a9ac0" stroke-width=".6" opacity=".7" ${st}`)
      + R(36.6, 56.4, 26.8, 3.8, steelD, 'rx="1"') + L(38.4, 45, 38.4, 53.4, '#4a5464', 1) + L(61.6, 45, 61.6, 53.4, '#4a5464', 1)
      + R(32.6, 39.6, 3, 10.4, '#9aa6b4', 'rx="1.3"') + R(64.4, 39.6, 3, 10.4, '#7a8696', 'rx="1.3"');
    // rangefinder: a hinge on the right ear cap, a stalk, and the sensor box (a small red lens, no glow)
    o += C(66, 41.2, 1.5, '#4a5058') + P('M65.4 41 L67 41.4 L70.6 22.6 L69 22.2Z', '#3a3f46') + P('M67.4 18.4 L72.6 19.6 L71.8 24.2 L66.6 23Z', '#2e3238') + P('M67.4 18.4 L72.6 19.6 L72.4 20.6 L67.2 19.4Z', '#6a7280') + C(69.4, 21.4, 0.75, '#ff4a3a') + '</g>';
    return head + o + tail; };
  root.Raid27Art = { varka2, varka4, cards: CARD, scenes: S, komrk: { v1: (...a) => komrkTop(...a), top: (...a) => komrk2(...a), side: (...a) => komrk2Side(...a), landed: (...a) => komrk2Landed(...a), liv: (...a) => komrkLiv(...a), LIV: KLIV, crest: kCrest }, svg: (k) => `<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${S[k]()}</svg>` };
})(window);

// 2.7: Paz Vizsla (the Live Duels picture, approved Dec 12): a neck, a real jetpack, his crest, no glow behind his head.
// Kelleran Beq (approved Dec 12): no shine across his head.
(function (root) {
  if (!root.Art || !root.Art.kit) return;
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
  const paz = () => {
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
  const fix = () => { if (!(root.Update27 && root.Update27.on())) return; const U = root.GameData && root.GameData.UNIT_MAP; if (!U || !U.hn_paz || !U.hn_kelleran) return setTimeout(fix, 1500);
    root.Art.addArt('char', 'hn_paz', paz);
    try { const k = root.Art.unitArt(U.hn_kelleran).replace(/^<svg[^>]*>|<\/svg>$/g, '').replace(/<path d="M39\.5 31 C44 28 56 28 60\.5 31"[^>]*\/>/, ''); root.Art.addArt('char', 'hn_kelleran', () => k); } catch (e) { /* keep */ } };
  setTimeout(fix, 500);
})(window);
// 2.7: Varka v4 (approved Dec 12) replaces the old forge portrait.
(function (root) {
  const fix = () => { if (!(root.Update27 && root.Update27.on())) return; const A = root.HNArt; if (!A || !A.varka || !root.Raid27Art) return setTimeout(fix, 1500); if (A.varka0) return; A.varka0 = A.varka; A.varka = () => root.Raid27Art.varka4(); };
  setTimeout(fix, 500);
})(window);

// 2.7: Clone Trooper with a neck (approved Dec 12).
(function (root) {
  if (!root.Art || !root.Art.kit) return;
  const Art = root.Art; const { P, E, C, R, L, shade, SCENES } = Art.kit;
  let gid = 0; const pre = 'a5' + Math.floor(Math.random() * 1e4).toString(36);
  const LG = (stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => { const id = pre + (++gid); return [`url(#${id})`, `<defs><linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient></defs>`]; };
  const RG = (stops, cx = .5, cy = .5, r = .5) => { const id = pre + (++gid); return [`url(#${id})`, `<defs><radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient></defs>`]; };
  const hl = (d, o = 0.2) => P(d, '#fff', `opacity="${o}"`);
  const st = 'stroke-linecap="round" stroke-linejoin="round"';
  const line = (d, c, w, extra = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" ${st} ${extra}/>`;
  const saber = (x1, y1, x2, y2, col) => `<g style="filter:drop-shadow(0 0 1.6px ${col}) drop-shadow(0 0 4px ${col})">${L(x1, y1, x2, y2, col, 4.4, 'opacity=".8"')}${L(x1, y1, x2, y2, '#fff4f0', 2)}</g>`;
  const clone = () => {
    const [arm, d1] = LG([[0, '#ffffff'], [0.6, '#e8ebef'], [1, '#b8bfc8']], 0, 0, 1, 1);
    const [helm, d2] = LG([[0, '#ffffff'], [0.55, '#edf0f3'], [1, '#b4bcc6']], 0, 0, 1, .7);
    const blue = '#3d6fd6';
    let s = SCENES.city() + d1 + d2;
    // body glove and armour: shoulders, chest plate, collar
    s += P('M8 100 C10 84 22 74 36 71 L64 71 C78 74 90 84 92 100Z', '#1c1e23');
    s += P('M10 92 C12 82 20 75.6 31 74.6 L34 84 C26 85 19 88.6 15 95Z', arm) + P('M90 92 C88 82 80 75.6 69 74.6 L66 84 C74 85 81 88.6 85 95Z', arm)
      + P('M11.6 88 C14 81.6 20 77.6 28 76.4 L29.4 80 C22.6 81 17.6 84.4 14.6 90Z', blue) + P('M88.4 88 C86 81.6 80 77.6 72 76.4 L70.6 80 C77.4 81 82.4 84.4 85.4 90Z', blue);
    s += P('M34 74 C40 72.6 60 72.6 66 74 L65 92 C60 95 40 95 35 92Z', arm) + shade('M50 72.6 C56 72.6 62 73 66 74 L65 92 C60 95 50 95.4 50 95.4Z', .1)
      + line('M50 76 V93', '#9aa3ad', .6) + line('M37 83 Q43 85 49 83.4 M51 83.4 Q57 85 63 83', '#9aa3ad', .6) + R(40, 95, 20, 5, '#d4d9df') + line('M44 95 V100 M56 95 V100', '#9aa3ad', .6);
    s += P('M40 72.4 C44 70.6 56 70.6 60 72.4 L59 75 C55 73.8 45 73.8 41 75Z', '#c8ced6');
    // neck: dark bodyglove with a ribbed seal under the helmet
    s += P('M43.4 60 L56.6 60 L57.6 72.6 L42.4 72.6Z', '#16181c') + shade('M50 60 H56.6 L57.6 72.6 H50Z', .2)
      + [63.6, 66.6, 69.6].map((y) => line(`M43.2 ${y} Q50 ${y + 1} 56.8 ${y}`, '#2e3239', .7)).join('');
    // helmet (Phase II), lifted onto the neck
    const h = 'M33.8 41 C33.8 24.6 41.2 17.6 50 17.6 C58.8 17.6 66.2 24.6 66.2 41 L66 53 C65.6 57 63 59.6 59.4 61.2 L56 62.4 L44 62.4 L40.6 61.2 C37 59.6 34.4 57 34 53Z';
    s += P(h, helm) + shade('M50 17.6 C58.8 17.6 66.2 24.6 66.2 41 L66 53 C65.6 57 63 59.6 59.4 61.2 L56 62.4 L50 62.4Z', .1)
      + hl('M37.6 30 C39.6 23.6 44 20 48.6 19.4 C44.6 22.6 41.8 27 40.6 32.4Z', .55)
      + R(47.6, 17.8, 4.8, 18, blue) + P('M36 35.6 Q50 33 64 35.6', 'none', 'stroke="#c8ced6" stroke-width=".7"')
      + P('M37.6 37.6 L62.4 37.6 L62.4 42.8 L54.4 42.8 L54.4 54.4 L45.6 54.4 L45.6 42.8 L37.6 42.8Z', '#0e0f12') + line('M38.8 39 L44.6 39', '#5a7aa8', .5, 'opacity=".8"')
      // cheek vents, chin "mouth" grille, ear pieces
      + line('M40.4 47 L42.4 56.6 M59.6 47 L57.6 56.6', '#7a838e', .9) + R(45.2, 56, 9.6, 3.2, '#aeb6bf', 'rx=".8"') + [47, 49, 51, 53].map((x) => L(x, 56.6, x, 58.6, '#5a626c', .5)).join('')
      + R(31.8, 41, 3.2, 9, '#d4d9df', 'rx="1.2"') + R(65, 41, 3.2, 9, '#b4bcc6', 'rx="1.2"') + C(33.4, 45.4, .7, '#7a838e') + C(66.6, 45.4, .7, '#7a838e');
    return s;
  };
  if (root.Update27 && root.Update27.on()) root.Art.addArt('char', 'clone_trooper', clone);
})(window);
// 2.7: card hover on PC: a small pop and a rarity-coloured glow underneath. CSS only (one hovered card at a time),
// mouse devices only, off in performance mode and for reduced motion.
(function (root) {
  if (!(root.Update27 && root.Update27.on())) return;
  // PC card hover in grids (Collection and the rest): the card leans toward the mouse (up to 8 degrees),
  // a soft shine follows the mouse, and it gets an underglow in its rarity colour (skins get their own
  // gold-and-magenta glow). Only transform and opacity change while the mouse moves, so it stays smooth.
  const st = document.createElement('style'); st.id = 'hover27';
  st.textContent = '@media (hover:hover) and (pointer:fine){'
    + 'body .ucard:hover{transform:none}body .ucard:hover::before{animation:none!important}'
    + 'body .ucard{transition:transform .35s cubic-bezier(.2,.7,.25,1),box-shadow .25s ease}'
    + 'body .ucard.t27h{z-index:3;will-change:transform;transition:box-shadow .25s ease;box-shadow:0 18px 24px -14px color-mix(in srgb,var(--r) 90%,transparent),0 0 20px -6px color-mix(in srgb,var(--r) 75%,transparent),0 12px 26px -14px rgba(0,0,0,.85)}'
    + 'body .ucard.t27h:has(.sk26){box-shadow:0 0 0 1px #ffd86a,0 18px 26px -12px #ff6ad5,0 0 26px -4px #ffd86a,0 12px 26px -14px rgba(0,0,0,.85)}'
    + '.t27s{position:absolute;left:-50%;top:-50%;width:200%;height:200%;z-index:4;pointer-events:none;opacity:0;background:radial-gradient(circle at 50% 50%,rgba(255,255,255,.24),rgba(255,255,255,.05) 20%,transparent 36%);transition:opacity .25s;will-change:transform}'
    + 'body .ucard.t27h .t27s{opacity:1}body.perf-on .t27s{display:none}'
    + 'body .flip-front .ucard.t27h{box-shadow:none}}'
    + '@media (prefers-reduced-motion:reduce){.t27s{display:none}}';
  document.head.appendChild(st);
  // One card at a time; its size is measured once when the mouse arrives, and each frame writes a
  // single transform on the card and one on its shine (no style variables, so nothing else restyles).
  (function () { const fine = root.matchMedia && root.matchMedia('(hover: hover) and (pointer: fine)'); if (!fine || !fine.matches) return; const MAX = 8; let cur = null, box = null, sh = null, nx = 0, ny = 0, frame = 0;
    const reduce = root.matchMedia('(prefers-reduced-motion: reduce)');
    let lx = 9, ly = 9, lt = 0;
    const paint = (ts) => { frame = 0; if (!cur) return; if (ts - lt < 32 || (Math.abs(nx - lx) < 0.05 && Math.abs(ny - ly) < 0.05)) { if (Math.abs(nx - lx) >= 0.05 || Math.abs(ny - ly) >= 0.05) frame = requestAnimationFrame(paint); return; } lt = ts; lx = nx; ly = ny; const still = document.body.classList.contains('perf-on') || reduce.matches || cur.closest('.flip-front');
      cur.style.transform = still ? 'translateY(-4px)' : `perspective(700px) translateY(-6px) rotateX(${(-ny * MAX).toFixed(2)}deg) rotateY(${(nx * MAX).toFixed(2)}deg) scale(1.04)`;
      if (sh && !still) sh.style.transform = `translate(${(nx * 25).toFixed(1)}%,${(ny * 25).toFixed(1)}%)`; };
    const drop = () => { if (!cur) return; const c = cur; cur = null; lx = 9; ly = 9; box = null; if (frame) { cancelAnimationFrame(frame); frame = 0; } c.classList.remove('t27h'); c.style.transform = ''; if (sh) sh.style.transform = ''; sh = null; };
    document.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const t = e.target; const card = t && t.closest ? t.closest('.ucard') : null; if (card !== cur) { drop(); if (!card || !card.isConnected) return;
        cur = card; box = card.getBoundingClientRect(); sh = card.querySelector(':scope > .t27s'); if (!sh) { sh = document.createElement('span'); sh.className = 't27s'; card.appendChild(sh); } card.classList.add('t27h'); }
      if (!box || !box.width) return; nx = Math.max(-1, Math.min(1, ((e.clientX - box.left) / box.width) * 2 - 1)); ny = Math.max(-1, Math.min(1, ((e.clientY - box.top) / box.height) * 2 - 1)); if (!frame) frame = requestAnimationFrame(paint); }, { passive: true });
    addEventListener('scroll', drop, { passive: true }); document.documentElement.addEventListener('pointerleave', drop); })();
})(window);

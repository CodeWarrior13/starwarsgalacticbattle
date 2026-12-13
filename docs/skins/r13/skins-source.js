// Skin proposals, round 11: richer scenes, necks where the base cards had none, and the owner's fixes.
(function (root) {
  const { P, E, C, R, L, shade, SCENES } = root.Art.kit;
  let gid = 0; const pre = 's2' + Math.floor(Math.random() * 1e4).toString(36);
  const LG = (stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => { const id = pre + (++gid); return [`url(#${id})`, `<defs><linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient></defs>`]; };
  const RG = (stops, cx = .5, cy = .5, r = .5) => { const id = pre + (++gid); return [`url(#${id})`, `<defs><radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient></defs>`]; };
  const line = (d, c, w, x = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const rnd = (seed) => { let x = seed; return () => ((x = (x * 9301 + 49297) % 233280) / 233280); };
  const glow = (c, b = 2) => `style="filter:drop-shadow(0 0 ${b}px ${c})"`;
  // ---- helpers to work on a base card ----
  const cut = (svg, marker, scene) => { const open = svg.indexOf('>') + 1; const k = svg.indexOf(marker, open); if (k < 0) return svg; const gone = svg.slice(open, k); const defs = (gone.match(/<defs>[\s\S]*?<\/defs>/g) || []).join(''); return svg.slice(0, open) + scene + defs + svg.slice(k); };
  const before = (svg, marker, add) => { const k = svg.indexOf(marker); return k > 0 ? svg.slice(0, k) + add + svg.slice(k) : svg; };
  const top = (svg, add) => svg.replace(/<\/svg>\s*$/, add + '</svg>');
  const recolor = (svg, map) => { let s = svg; for (const [a, b] of Object.entries(map)) s = s.split(`"${a}"`).join(`"${b}"`); return s; };
  const drop = (svg, re) => svg.replace(re, '');
  const snowfall = (seed, n, big = 1) => { const r = rnd(seed); return Array.from({ length: n }, () => C((r() * 100).toFixed(1), (r() * 100).toFixed(1), ((0.35 + r() * 0.8) * big).toFixed(2), '#fff', `opacity="${(0.55 + r() * 0.4).toFixed(2)}"`)).join(''); };
  const stars = (seed, n, maxY = 100) => { const r = rnd(seed); return Array.from({ length: n }, () => C((r() * 100).toFixed(1), (r() * maxY).toFixed(1), (0.2 + r() * 0.5).toFixed(2), '#fff', `opacity="${(0.4 + r() * 0.6).toFixed(2)}"`)).join(''); };
  const neckOf = (x1, x2, y1, y2, c, rib) => { let s = P(`M${x1} ${y1} L${x2} ${y1} L${x2 + 1.4} ${y2} L${x1 - 1.4} ${y2}Z`, c) + P(`M50 ${y1} L${x2} ${y1} L${x2 + 1.4} ${y2} L50 ${y2}Z`, '#000', 'opacity=".22"'); if (rib) for (let y = y1 + 2.6; y < y2 - .6; y += 2.6) s += line(`M${x1 + .4} ${y} Q50 ${y + 1} ${x2 - .4} ${y}`, rib, .6); return s; };

  // ================= SCENES (100 x 100) =================
  const SC = {};
  SC.hoth = () => { const [sky, sd] = LG([[0, '#8fb0cc'], [0.6, '#cfe0ee'], [1, '#eef5fa']]); let s = sd + R(0, 0, 100, 100, sky);
    s += P('M0 46 L12 34 L22 42 L36 26 L50 40 L62 30 L76 42 L88 32 L100 40 L100 60 L0 60Z', '#b8cde0') + P('M12 34 L16 38 L20 37 L22 42 L16 40Z M36 26 L40 31 L44 30 L50 40 L42 36Z M62 30 L66 35 L70 34 L76 42 L68 38Z', '#fff', 'opacity=".7"');
    s += P('M0 56 L20 48 L40 54 L60 46 L80 54 L100 50 L100 66 L0 66Z', '#d4e2ee');
    // Echo Base: the hangar mouth in the ice cliff, with lights
    s += P('M62 66 L66 52 L92 50 L98 66Z', '#a8bccc') + P('M70 66 Q80 54 90 66Z', '#1a2430') + `<g fill="#ffd27a">${[73, 77, 81, 85, 89].map((x) => R(x, 63.6, 1.4, .8)).join('')}</g>` + R(70, 65.4, 20, .6, '#ffb84a', 'opacity=".6"');
    // shield generator dish and the ion cannon ball
    s += `<g transform="translate(14 54)">${R(-1, 0, 2, 8, '#8a96a2')}${P('M-6 0 Q0 -6 6 0Z', '#9aa6b2')}${line('M0 -3 V-7', '#6a7682', .6)}${C(0, -7.4, .7, '#ff4a3a')}</g>` + `<g transform="translate(34 58)">${C(0, 0, 3, '#a8b4c0')}${line('M0 0 L5 -6', '#6a7682', 1.2)}</g>`;
    // snowspeeder streaking across with its trail, two AT-ATs on the horizon
    s += line('M10 22 L34 18', '#fff', .6, 'opacity=".6"') + `<g transform="translate(36 18) rotate(-8)">${P('M0 0 L8 -1.4 L9 0 L8 1.4Z', '#e8ecf0')}${R(1, -1, 3, 2, '#ff7a3a')}${R(-1, -2.4, 3, .8, '#c8ccd0')}${R(-1, 1.6, 3, .8, '#c8ccd0')}</g>`;
    const atat = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" fill="#7a8a9a">${R(-6, -6, 12, 4, '', 'rx="1"')}${R(6, -6, 3, 2.4)}${R(-5, -2, 1, 6)}${R(-2, -2, 1, 6)}${R(1.4, -2, 1, 6)}${R(4.4, -2, 1, 6)}</g>`;
    s += atat(48, 52, .5) + atat(56, 50, .38);
    s += P('M0 70 Q30 64 60 70 T100 68 V100 H0Z', '#f4f8fc') + P('M0 84 Q40 78 70 84 T100 82 V100 H0Z', '#e6eef6') + snowfall(4, 34);
    return s; };
  SC.bespin = () => { const [sky, sd] = LG([[0, '#e8745a'], [0.45, '#f6a66a'], [1, '#fbe0c0']]); let s = sd + R(0, 0, 100, 100, sky);
    s += `<g fill="#fff3e0" opacity=".55">${E(16, 30, 20, 6)}${E(84, 22, 22, 5)}${E(60, 40, 26, 6)}</g>` + `<g fill="#ffcfa0" opacity=".85">${E(10, 72, 30, 10)}${E(46, 78, 34, 9)}${E(90, 74, 26, 10)}</g>`;
    // Cloud City: a saucer on its central stalk, towers and lit windows
    s += `<g transform="translate(74 52)">${P('M-2 0 L2 0 L1.4 24 L-1.4 24Z', '#c89878')}${E(0, 0, 22, 5.6, '#e8c8a8')}${E(0, -1.4, 20, 4, '#f4dcc0')}${[-14, -9, -4, 2, 7, 12].map((x, i) => R(x, -11 - (i % 3) * 3, 3.4, 10 + (i % 3) * 3, i % 2 ? '#e0bc98' : '#d4ae8a') + R(x + 1, -9 - (i % 3) * 3, 1.4, 1, '#fff6d0')).join('')}${E(0, -14, 4, 4, '#ecd0b0')}${R(-.4, -22, .8, 8, '#d4ae8a')}${Array.from({ length: 9 }, (_, i) => R(-16 + i * 4, -1.6, 1.4, .8, '#fff4c0', 'opacity=".8"')).join('')}</g>`;
    // two cloud cars on patrol
    s += `<g fill="#d86a3a">${E(26, 44, 3, 1.4)}${E(31, 44, 3, 1.4)}${R(26, 43.6, 5, .8, '#b8582a')}</g>` + `<g fill="#d86a3a" opacity=".7">${E(14, 52, 2, 1)}${E(17.6, 52, 2, 1)}</g>`;
    s += `<g fill="#ffe6c8" opacity=".9">${E(20, 88, 40, 12)}${E(80, 92, 40, 12)}</g>`;
    return s; };
  SC.endor = () => { const [g, gd] = LG([[0, '#2a4a2e'], [1, '#14241a']]); let s = gd + R(0, 0, 100, 100, g);
    // light shafts
    s += `<g fill="#cfeab0" opacity=".1">${P('M30 0 L40 0 L58 100 L44 100Z')}${P('M64 0 L70 0 L82 100 L74 100Z')}</g>`;
    // three depths of redwoods with bark lines
    const tree = (x, w, c, d) => P(`M${x} 100 C${x + 1} 70 ${x - 1} 30 ${x + 1} 0 L${x + w} 0 C${x + w + 1} 30 ${x + w - 1} 70 ${x + w} 100Z`, c) + Array.from({ length: 3 }, (_, i) => line(`M${x + w * (0.3 + i * 0.2)} 4 Q${x + w * (0.25 + i * 0.2)} 50 ${x + w * (0.3 + i * 0.2)} 96`, d, .5)).join('');
    s += tree(8, 5, '#21382a', '#1a2c20') + tree(30, 6, '#21382a', '#1a2c20') + tree(56, 5, '#21382a', '#1a2c20') + tree(86, 6, '#21382a', '#1a2c20');
    s += tree(-2, 10, '#3a2a1c', '#2a1e14') + tree(20, 8, '#4a3422', '#33241a') + tree(70, 11, '#4a3422', '#33241a') + tree(92, 9, '#3a2a1c', '#2a1e14');
    // an Ewok village up in the trees: platforms ringing the trunks, huts with cone roofs, a rope bridge, lanterns
    const plat = (x, y, w) => E(x, y, w, 1.8, '#5a3a22') + line(`M${x - w} ${y - .6} Q${x} ${y + 1.6} ${x + w} ${y - .6}`, '#3a2414', .6) + Array.from({ length: 5 }, (_, i) => line(`M${x - w + i * w / 2} ${y} V${y - 2.6}`, '#4a3020', .4)).join('') + line(`M${x - w} ${y - 2.6} Q${x} ${y - 1.4} ${x + w} ${y - 2.6}`, '#4a3020', .4);
    const hut = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${R(-3, -4, 6, 4, '#6a4a2a')}${P('M-4.4 -4 L0 -9 L4.4 -4Z', '#4a3a22')}${line('M-4 -4.6 L0 -8.6 L4 -4.6 M-2 -6.6 H2', '#2e2416', .4)}${R(-.8, -2.8, 1.6, 2.8, '#1a1008')}</g>`;
    const lantern = (x, y) => `<g ${glow('#ffb84a', 2)}>${C(x, y, .8, '#ffcf6a')}</g>`;
    s += plat(24, 40, 9) + hut(20, 38, .9) + hut(28, 38.6, .7) + plat(75.5, 30, 10) + hut(72, 28, 1) + hut(80, 28.4, .8) + plat(13, 58, 7) + hut(13, 56, .8);
    s += line('M33 39 Q50 44 66 31', '#6a4a2a', .7) + line('M33 37 Q50 42 66 29', '#6a4a2a', .4) + Array.from({ length: 9 }, (_, i) => { const t = (i + 1) / 10; const x = 33 + 33 * t, y = 39 * (1 - t) * (1 - t) + 2 * 44 * t * (1 - t) + 31 * t * t; return line(`M${x.toFixed(1)} ${y.toFixed(1)} v-2`, '#5a3a22', .3); }).join('');
    s += lantern(18, 36) + lantern(30, 36.6) + lantern(70, 26) + lantern(82, 26) + lantern(16, 54) + line('M44 0 V22 M60 0 V16', '#4a3a22', .3) + E(44, 23, 1.6, 1, '#6a4a2a') + E(60, 17, 1.6, 1, '#6a4a2a');
    // ferns and a speeder bike far off
    s += `<g fill="#2f5a2a">${[6, 16, 28, 44, 60, 76, 90].map((x, i) => P(`M${x} 100 Q${x - 6} ${86 - (i % 2) * 4} ${x - 10} ${88} Q${x - 4} 90 ${x} 100 Q${x + 4} 90 ${x + 10} 88 Q${x + 6} ${86 - (i % 2) * 4} ${x} 100Z`)).join('')}</g>`;
    s += `<g transform="translate(60 62)">${R(-4, -.6, 8, 1.4, '#6a6e64', 'rx=".6"')}${R(3, -1.6, 3, .8, '#4a4e44')}${C(-4.6, 0, .5, '#ff8a3a')}</g>`;
    return s; };
  SC.twinSuns = () => { const [sky, sd] = LG([[0, '#5a3a6a'], [0.35, '#d86a4a'], [0.7, '#f6b06a'], [1, '#f6d09a']]); let s = sd + R(0, 0, 100, 100, sky);
    s += `<g ${glow('#ffd2a0', 4)}>${C(28, 52, 8, '#ffe2b0')}${C(44, 58, 5, '#fff0d0')}</g>`;
    s += P('M0 62 Q20 56 40 62 T80 60 T100 62 V100 H0Z', '#b86a3a') + P('M0 72 Q24 66 50 72 T100 70 V100 H0Z', '#9a5a30') + P('M0 84 Q30 78 60 84 T100 82 V100 H0Z', '#7a4422');
    // moisture vaporator and the Lars homestead dome
    s += `<g transform="translate(84 60)" fill="#5a4030">${R(-1, -14, 2, 14)}${R(-3, -10, 6, 1.4)}${R(-2, -6, 4, 1.2)}${C(0, -14.6, 1.4)}</g>` + `<g transform="translate(14 68)">${P('M-8 0 Q0 -8 8 0Z', '#c89870')}${R(-2, -2, 4, 2, '#3a2a1e')}</g>`;
    return s; };
  SC.jakkuWreck = () => { const [sky, sd] = LG([[0, '#e8b47a'], [1, '#f6deb0']]); const [deck, dkd] = LG([[0, '#d8d0c0'], [1, '#b0a898']], 0, 0, 1, 0); const [side, sdd] = LG([[0, '#8a8274'], [1, '#5a5448']], 0, 0, 0, 1); const r = rnd(9);
    let s = sd + dkd + sdd + R(0, 0, 100, 100, sky) + C(88, 10, 5, '#fff4dc', 'opacity=".9"');
    const dy = (x) => 24 + 0.08 * x;  // the top deck line, stern (x 0) to nose (x 112)
    let w = '';
    // hull: the long wedge, deck plates on top, the darker flank below the trench line
    w += P('M0 28 L112 34 L0 46Z', side) + P(`M0 ${dy(0)} L112 33.4 L112 34 L0 28Z`, deck) + line('M0 37 L112 34', '#3a352c', .9) + line('M0 28 L112 34', '#e8e0d0', .4);
    w += Array.from({ length: 5 }, (_, k) => line(`M0 ${39 + k * 1.4} L${108 - k * 14} ${34 + k * .1}`, '#4a4438', .3)).join('');
    w += Array.from({ length: 46 }, () => { const x = 2 + r() * 96; const top = 28 + 6 * x / 112; const bot = 46 - 12 * x / 112; const y = top + .6 + r() * (bot - top - 1.4); return R(x.toFixed(1), y.toFixed(1), (.8 + r() * 2.4).toFixed(1), (.4 + r() * .6).toFixed(1), r() < .55 ? '#3e382e' : '#aaa292'); }).join('');
    // the stepped superstructure on the stern half
    const step = (x1, x2, h, c) => P(`M${x1} ${dy(x1)} L${x1 + 2} ${dy(x1) - h} L${x2 - 2} ${dy(x2) - h} L${x2} ${dy(x2)}Z`, c) + line(`M${x1 + 2} ${dy(x1) - h} L${x2 - 2} ${dy(x2) - h}`, '#ece4d4', .35);
    w += step(6, 66, 3.4, '#c0b8a8') + step(10, 46, 6.6, '#b0a898') + step(14, 36, 9.4, '#a29a8a');
    w += Array.from({ length: 9 }, (_, k) => R(12 + k * 5.6, dy(12 + k * 5.6) - 2.6, 2.4, .7, '#5a5448')).join('');
    // command tower and bridge with the two shield globes
    w += R(22, dy(22) - 16, 5, 7, '#9a9282') + R(15, dy(15) - 19.6, 20, 3.6, '#8a8272', 'rx=".4"') + Array.from({ length: 7 }, (_, k) => R(16.4 + k * 2.6, dy(16) - 18.4, 1.2, .8, '#2a2620')).join('') + C(17, dy(17) - 21.2, 1.7, '#b8b0a0') + C(33, dy(33) - 21.2, 1.7, '#b8b0a0') + R(16.6, dy(17) - 20.2, .8, 1, '#8a8272') + R(32.6, dy(33) - 20.2, .8, 1, '#8a8272');
    // engine block on the stern face: three big nozzles, two small
    w += P('M-3 26 L0 28 L0 46 L-3 45Z', '#4a443a') + [[30.6, 2.4], [36.4, 2.8], [42, 2.2]].map(([y, rr]) => E(-1.6, y, 1.3, rr, '#2a2620') + E(-1.6, y, .7, rr * .6, '#1a1612')).join('') + E(-1.6, 27.2, .6, .9, '#2a2620') + E(-1.6, 44.4, .6, .9, '#2a2620');
    // battle damage: a torn hole with ribs, scorch
    w += P('M58 37 L66 36.4 L68 41 L60 42Z', '#1a1612') + Array.from({ length: 3 }, (_, k) => line(`M${60 + k * 2.4} 37 L${61 + k * 2.4} 41.6`, '#8a8272', .4)).join('') + E(80, 36.6, 8, 1.4, '#2a2420', 'opacity=".35"');
    s += `<g transform="translate(8 -6) rotate(18) scale(.9)">${w}</g>`;
    // dunes over the buried nose, drifts against the flank, a sand slide pouring off the deck
    s += P('M0 62 Q24 54 46 58 Q66 62 80 54 Q92 48 104 50 V100 H0Z', '#d89a5a') + P('M70 58 Q86 48 104 50 L104 60 Q88 56 70 60Z', '#e8b070') + P('M0 76 Q30 68 60 74 T104 72 V100 H0Z', '#c98a4b');
    s += `<g fill="#f6deb0" opacity=".5">${E(20, 66, 18, 1.4)}${E(76, 62, 16, 1.2)}</g>` + line('M74 50 Q75 54 74 57', '#e8b070', 1.2, 'opacity=".8"');
    return s; };
  SC.palace = () => { const [g, gd] = LG([[0, '#1e140c'], [1, '#4a3020']]); let s = gd + R(0, 0, 100, 100, g);
    // arches and columns, hanging lamps, a tapestry and the trapdoor grate
    s += `<g fill="#120a06">${P('M0 0 L16 0 L16 58 Q8 44 0 58Z')}${P('M84 0 L100 0 L100 58 Q92 44 84 58Z')}${P('M30 0 L70 0 L70 44 Q50 22 30 44Z')}</g>`;
    s += `<g fill="#2a1c12">${R(16, 0, 6, 70)}${R(78, 0, 6, 70)}</g>` + `<g fill="#3a281a">${R(16, 0, 1.4, 70)}${R(78, 0, 1.4, 70)}</g>`;
    s += [26, 50, 74].map((x) => line(`M${x} 0 V10`, '#5a4030', .5) + `<g ${glow('#ffb86b', 3)}>${E(x, 12, 2.4, 1.6, '#ffcf7a')}</g>`).join('');
    s += R(0, 70, 100, 30, '#2e2016') + P('M30 76 L70 76 L76 84 L24 84Z', '#1a110a') + Array.from({ length: 7 }, (_, i) => line(`M${30 + i * 6.6} 76 L${24 + i * 8.6} 84`, '#3a281a', .5)).join('');
    return s; };
  SC.mortis = () => { const [L1, l1] = LG([[0, '#5a0a18'], [1, '#c83a3a']], 0, 0, 1, 1); const [L2, l2] = LG([[0, '#0a2a6a'], [1, '#4a8aff']], 1, 0, 0, 1); let s = l1 + l2 + R(0, 0, 50, 100, L1) + R(50, 0, 50, 100, L2);
    s += `<g ${glow('#ff6a6a', 6)}>${C(18, 20, 6, '#ff9a8a', 'opacity=".8"')}</g><g ${glow('#8ac0ff', 6)}>${C(82, 20, 6, '#cfe4ff', 'opacity=".8"')}</g>`;
    // the monastery spires and glowing ancient glyphs in the sky
    s += `<g fill="#1a0a14">${P('M4 100 L8 50 L12 100Z')}${P('M14 100 L20 40 L26 100Z')}</g><g fill="#0a1430">${P('M74 100 L80 40 L86 100Z')}${P('M88 100 L92 50 L96 100Z')}</g>`;
    const glyph = (x, y, d, c) => `<g transform="translate(${x} ${y})" ${glow(c, 2.4)}>${line(d, c, .9)}</g>`;
    const G = ['M0 0 L3 0 L3 4 M0 2 L3 2', 'M0 0 L1.5 4 L3 0', 'M0 4 L0 0 L3 4 L3 0', 'M1.5 0 V4 M0 1 H3', 'M0 0 Q3 2 0 4', 'M3 0 L0 2 L3 4'];
    s += [[8, 30, '#ffb0a0'], [28, 14, '#ffb0a0'], [36, 34, '#ffc0b0'], [62, 12, '#a8d0ff'], [70, 32, '#b8d8ff'], [90, 40, '#a8d0ff'], [16, 56, '#ffb0a0'], [84, 60, '#a8d0ff']].map(([x, y, c], i) => glyph(x, y, G[i % G.length], c)).join('');
    s += R(0, 88, 100, 12, '#1a1420');
    return s; };
  SC.mandalore = () => { const [g, gd] = LG([[0, '#08161a'], [0.6, '#163a3a'], [1, '#1e5048']]); let s = gd + R(0, 0, 100, 100, g) + stars(31, 20, 40);
    // Sundari's domes and towers with lit windows, and the Mythosaur moon
    s += `<g ${glow('#c8fff0', 5)}>${C(78, 18, 6, '#dffff4', 'opacity=".55"')}</g>`;
    s += `<g fill="#0a1c1e">${P('M0 76 Q12 56 24 76Z')}${P('M20 76 Q36 46 52 76Z')}${P('M48 76 Q64 52 80 76Z')}${P('M76 76 Q90 58 100 76Z')}${R(0, 74, 100, 26)}${R(34, 40, 4, 20)}${R(64, 44, 3, 16)}</g>`;
    s += `<g fill="#8affd0">${[[10, 70], [16, 66], [30, 62], [38, 66], [44, 60], [58, 66], [66, 62], [72, 68], [86, 70], [92, 66]].map(([x, y]) => R(x, y, 1.2, 1.2, '', 'opacity=".7"')).join('')}</g>`;
    // a soft light behind his head so his face reads
    const [hl, hd] = RG([[0, '#5affc8', 0.35], [1, '#5affc8', 0]], .5, .5, .5); s += hd + C(50, 44, 30, hl);
    return s; };
  SC.coruscant = (seed, lit) => { const [sky, sd] = LG([[0, '#1a1036'], [0.55, '#4a2a5a'], [1, '#ff9a6a']]); const r = rnd(seed); let s = sd + R(0, 0, 100, 100, sky);
    // the Jedi Temple far off, three layers of towers, traffic lanes
    s += `<g fill="#3a2a4a">${R(44, 30, 12, 20)}${[45, 48, 50, 52, 55].map((x, i) => P(`M${x - 1} 30 L${x} ${18 + (i === 2 ? -6 : i % 2 * 4)} L${x + 1} 30Z`)).join('')}</g>`;
    for (let layer = 0; layer < 3; layer++) { const c = ['#2e2244', '#201834', '#120c22'][layer]; for (let i = 0; i < 9; i++) { const x = i * 12 - 4 + r() * 6, w = 6 + r() * 6, h = 24 + r() * 30 + layer * 8; s += R(x, 100 - h, w, h, c); for (let k = 0; k < 5; k++) if (r() < .6) s += R(x + 1 + r() * (w - 2), 100 - h + 3 + r() * (h - 6), 1, 1, lit || '#ffd27a', `opacity="${(0.5 + r() * .5).toFixed(2)}"`); } }
    s += Array.from({ length: 14 }, () => R((r() * 100).toFixed(1), (34 + r() * 30).toFixed(1), (2 + r() * 3).toFixed(1), .5, r() < .5 ? '#ffd27a' : '#ff8a6a', 'opacity=".8"')).join('');
    return s; };
  SC.mustafar = () => { const [sky, sd] = LG([[0, '#1a0604'], [0.5, '#5a1408'], [1, '#c8400c']]); let s = sd + R(0, 0, 100, 100, sky) + `<g fill="#3a1006" opacity=".6">${E(20, 20, 26, 6)}${E(76, 14, 30, 6)}</g>`;
    s += P('M0 58 L10 48 L22 32 L32 50 L46 44 L58 50 L70 46 L82 32 L92 46 L100 42 L100 100 L0 100Z', '#1e0804') + P('M16 40 L22 32 L28 40 L24 38 L22 36 L20 38Z M76 40 L82 32 L88 40 L84 38 L82 36 L80 38Z', '#3a1006');
    // lava falls and the river, the mining complex on its stilts
    const fall = (x) => `<g ${glow('#ff6a1a', 4)}>${line(`M${x} 34 Q${x - 3} 56 ${x + 1} 78`, '#ff7a1a', 3)}${line(`M${x} 34 Q${x - 3} 56 ${x + 1} 78`, '#ffd23f', 1)}${E(x, 33.6, 2.6, 1, '#ffb84a')}</g>`;
    s += fall(22) + fall(82) + `<g transform="translate(60 58)">${line('M-8 0 L-10 22 M8 0 L10 22 M0 0 V22', '#140604', 1.2)}${R(-12, -6, 24, 6, '#2a0e08')}${R(-8, -12, 10, 6, '#24100c')}${[-10, -6, -2, 2, 6].map((x) => R(x, -4, 1.6, 1.4, '#ffb84a')).join('')}</g>`;
    s += P('M0 78 Q30 72 60 78 T100 76 V100 H0Z', '#ff7a1a') + P('M0 84 Q30 80 60 84 T100 82 V100 H0Z', '#ffd23f', 'opacity=".85"') + `<g fill="#ffb84a">${[8, 22, 40, 64, 80, 94].map((x, i) => C(x, 20 + (i % 3) * 14, .6)).join('')}</g>`;
    return s; };
  // ships: a new nebula and a different detailed planet for each
  const space = (seed, neb, planet) => { const [n, nd] = RG([[0, neb, .5], [1, neb, 0]], .7, .3, .7); return R(0, 0, 100, 100, '#04060e') + nd + R(0, 0, 100, 100, n) + stars(seed, 50) + planet; };
  const ringed = () => { const [p, pd] = RG([[0, '#ffd8a0'], [0.6, '#d8702a'], [1, '#4a1a08']], .35, .3, .8); return pd + `<g transform="translate(16 84)">${E(0, 0, 30, 7, 'none', 'stroke="#f0c890" stroke-width="2" opacity=".55" transform="rotate(-14)"')}${C(0, 0, 18, p)}${[-10, -4, 3, 9].map((y, i) => line(`M-17 ${y} Q0 ${y - 2} 17 ${y}`, i % 2 ? '#b85a20' : '#f0a860', 1.2, 'opacity=".6"')).join('')}${P('M-30 3 A30 7 0 0 0 30 -3', 'none', 'stroke="#f0c890" stroke-width="2" opacity=".8" transform="rotate(-14)"')}</g>`; };
  const scarif = () => { const [p, pd] = RG([[0, '#9af0ff'], [0.55, '#1aa0c8'], [1, '#062a3a']], .35, .3, .8); return pd + `<g transform="translate(18 82)">${C(0, 0, 22, p)}${[[-8, -6, 4], [4, -2, 3], [-2, 6, 2.4], [9, 8, 2]].map(([x, y, r]) => E(x, y, r, r * .6, '#f2dfa6', 'opacity=".9"')).join('')}${E(0, 0, 28, 28, 'none', 'stroke="#9ae0ff" stroke-width="1.4" opacity=".5"')}</g>` + `<g transform="translate(18 82)" opacity=".7">${E(0, 0, 34, 10, 'none', 'stroke="#c8f0ff" stroke-width="1" stroke-dasharray="3 2"')}</g>`; };
  const bespinP = () => { const [p, pd] = RG([[0, '#ffe8c8'], [0.6, '#e8a06a'], [1, '#6a2a1a']], .35, .3, .8); return pd + `<g transform="translate(84 18)">${C(0, 0, 14, p)}${[-6, -1, 4, 8].map((y, i) => line(`M-13 ${y} Q0 ${y - 1.4} 13 ${y}`, i % 2 ? '#d07a4a' : '#ffd0a0', 1, 'opacity=".6"')).join('')}</g>`; };
  const crimson = () => { const [p, pd] = RG([[0, '#ff9a7a'], [0.55, '#a01a1a'], [1, '#1a0204']], .35, .3, .8); return pd + `<g transform="translate(18 18)">${C(0, 0, 18, p)}${[[-8, -8, 5], [6, -2, 4], [-2, 8, 6]].map(([x, y, r]) => E(x, y, r, r * .4, '#2a0404', 'opacity=".6"')).join('')}${line('M-14 -4 Q-4 -2 4 4 T14 8', '#ffb84a', .7, 'opacity=".7"')}${C(70, 64, 3, '#c8a8a8', 'opacity=".8"')}</g>`; };
  const lothal = () => { const [p, pd] = RG([[0, '#f0f0a0'], [0.6, '#8ab04a'], [1, '#1a3a14']], .35, .3, .8); return pd + `<g transform="translate(16 84)">${C(0, 0, 20, p)}${[[-6, -8, 5], [6, 2, 4], [-4, 8, 3]].map(([x, y, r]) => E(x, y, r, r * .5, '#d8d090', 'opacity=".7"')).join('')}${C(26, -14, 3, '#c8c8b0')}</g>`; };
  const atmos = () => { const [sky, sd] = LG([[0, '#2a1830'], [0.45, '#a8506a'], [0.7, '#f4a070'], [1, '#ffe0b0']]); const r = rnd(41); let s = sd + R(0, 0, 100, 100, sky) + stars(12, 14, 26);
    s += `<g fill="#ffcf9a" opacity=".85">${Array.from({ length: 12 }, () => { const x = r() * 110 - 5, y = 74 + r() * 22; return E(x.toFixed(1), y.toFixed(1), (8 + r() * 10).toFixed(1), (3 + r() * 3).toFixed(1)); }).join('')}</g><g fill="#c8706a" opacity=".55">${Array.from({ length: 8 }, () => E((r() * 100).toFixed(1), (80 + r() * 18).toFixed(1), (6 + r() * 8).toFixed(1), (1.6 + r() * 2).toFixed(1))).join('')}</g>`;
    s += `<g transform="translate(80 30) rotate(-10)" fill="#3a2030" opacity=".7">${P('M-12 0 L12 -2 L12 2Z')}${R(-6, -4, 6, 2.4)}${R(-4.6, -6, 3, 2)}</g>` + `<g fill="#3a2030" opacity=".5">${[[20, 40], [28, 36], [70, 52]].map(([x, y]) => `<g transform="translate(${x} ${y}) scale(.4)">${C(0, 0, 2)}${R(-5, -4, 1.4, 8)}${R(3.6, -4, 1.4, 8)}</g>`).join('')}</g>`;
    return s; };
  const ringArcs = (rx, ry, c, w, o) => { const pt = (a) => { const t = a * Math.PI / 180; return `${(50 + rx * Math.cos(t)).toFixed(2)} ${(57.5 + ry * Math.sin(t)).toFixed(2)}`; }; return `<path d="M${pt(12)} A${rx} ${ry} 0 1 1 ${pt(-106)} M${pt(-74)} A${rx} ${ry} 0 0 1 ${pt(-50)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`; };
  const bespinAbove = () => { const [sky, sd] = LG([[0, '#f8c48a'], [1, '#e8826a']]); const r = rnd(33); let s = sd + R(0, 0, 100, 100, sky);
    const bank = (x, y, w, c, o) => `<g fill="${c}" opacity="${o}">${E(x, y, w, w * .22)}${Array.from({ length: 5 }, (_, i) => C((x - w * .7 + i * w * .35).toFixed(1), (y - w * .12 - (i % 2) * w * .08).toFixed(1), (w * (.2 + (i % 3) * .05)).toFixed(1))).join('')}</g>`;
    for (let k = 0; k < 9; k++) s += bank(r() * 100, 8 + k * 11 + r() * 4, 14 + r() * 12, k % 2 ? '#fcd2a0' : '#f4aa80', .55);
    for (let k = 0; k < 6; k++) s += bank(r() * 100, 14 + k * 15, 10 + r() * 8, '#fff0d8', .5);
    s += `<g transform="translate(16 84)">${C(0, 0, 9, '#d8b090')}${C(0, 0, 6.6, '#e8c8a8')}${C(0, 0, 3.6, '#c8a080')}${C(0, 0, 1.4, '#f6e0c0')}${Array.from({ length: 12 }, (_, i) => { const t = i * Math.PI / 6; return C((7.8 * Math.cos(t)).toFixed(1), (7.8 * Math.sin(t)).toFixed(1), .5, '#fff4c0'); }).join('')}</g>` + `<g fill="#d86a3a">${E(70, 86, 1.4, .8)}${E(73, 87, 1.4, .8)}</g>`;
    s += E(56, 64, 30, 26, '#7a3a2a', 'opacity=".12"');
    return s; };
  const shipBody = (svg) => { const open = svg.indexOf('>') + 1; const k = svg.indexOf('<path', open); const j = svg.indexOf('<g', open); const at = [k, j].filter((x) => x > 0).sort((a, b) => a - b)[0]; return { head: svg.slice(0, open), rest: svg.slice(at) }; };
  const reship = (svg0, bg) => { const svg = drop(svg0, /<path d="M72 18 A10 10[^>]*\/>|<circle cx="82" cy="18" r="10"[^>]*\/>/g); const o = shipBody(svg); const gone = svg.slice(svg.indexOf('>') + 1, svg.indexOf(o.rest)); const defs = (gone.match(/<defs>[\s\S]*?<\/defs>/g) || []).join(''); return o.head + bg + defs + o.rest; };

  // ================= SKINS =================
  const SK = [];
  const add = (id, n, d, f) => SK.push({ id, n, d, f });
  // 1. Hoth Pilot Luke: the full pilot kit and Echo Base behind him
  add('luke', 'Hoth Pilot Luke', 'Orange flight suit with quilted seams, the white chest box with its hose and dials, harness straps, a Rebel patch, his helmet under his arm, and Echo Base behind him.', (b) => {
    let s = cut(recolor(b, { '#1b1b1f': '#e8741c', '#131316': '#c85a10' }), '<path d="M4 100 C6 83', SC.hoth());
    s = before(s, '<path d="M43.5 55 L56.5 55', line('M14 92 Q30 84 48 86 M86 92 Q70 84 52 86 M10 100 Q28 94 46 96 M90 100 Q72 94 54 96', '#c85a10', .6) + P('M28 76 L38 74 L44 100 L34 100Z M72 76 L62 74 L56 100 L66 100Z', '#f2f4f6') + line('M30 78 L40 100 M70 78 L60 100', '#c8ccd0', .5) + R(40, 82, 20, 12, '#eef2f6', 'rx="1.6"') + R(41.4, 83.4, 17.2, 9.2, '#dfe4ea', 'rx="1"') + R(43, 85, 2.6, 2, '#c43b2e') + R(47, 85, 2.6, 2, '#3a74b8') + R(51, 85, 2.6, 2, '#e0b83a') + C(56, 86, 1.4, '#9aa4b0') + R(43, 89, 13, 1, '#9aa4b0') + line('M41 92 C34 94 30 98 28 100', '#2a2d33', 1.6) + `<g transform="translate(20 84)">${C(0, 0, 3.4, '#c43b2e')}${P('M0 -2.4 L.8 -.6 L2.4 -.4 L1.2 .8 L1.6 2.4 L0 1.4 L-1.6 2.4 L-1.2 .8 L-2.4 -.4 L-.8 -.6Z', '#fff')}</g>`);
    return top(s, `<g transform="translate(80 86)">${C(0, 0, 9, '#eef2f6')}${P('M-9 0 A9 9 0 0 1 9 0Z', '#e8ecf0')}${R(-7, -2, 14, 4, '#1e2430', 'rx="1.6"')}${R(-2, -9, 4, 6, '#c43b2e', 'rx="1"')}${C(-5, 5, 1.2, '#c43b2e')}${C(5, 5, 1.2, '#3a74b8')}</g>` + snowfall(9, 12));
  });
  // 2. Bespin Luke: fatigues and Cloud City
  add('luke', 'Bespin Luke', 'Tan fatigues with a high collar, button tab and pockets, a utility belt with his holster, above Cloud City at sunset with cloud cars on patrol.', (b) => {
    let s = cut(recolor(b, { '#1b1b1f': '#c8a878', '#131316': '#a88a5a' }), '<path d="M4 100 C6 83', SC.bespin());
    return before(s, '<path d="M43.5 55 L56.5 55', P('M38 74 L50 82 L62 74 L60 70 L50 76 L40 70Z', '#b8986a') + line('M50 82 V100', '#a88a5a', .7) + [86, 91, 96].map((y) => C(51.6, y, .6, '#8a6a40')).join('') + R(28, 84, 10, 7, '#b8986a', 'rx="1"') + R(62, 84, 10, 7, '#b8986a', 'rx="1"') + line('M28 86 H38 M62 86 H72', '#a88a5a', .5) + R(14, 94, 72, 4, '#6a4a2a') + R(46, 93.4, 8, 5, '#c0c0b8', 'rx=".6"') + R(68, 93, 6, 7, '#3a2a1a', 'rx="1"'));
  });
  // 3. Endor Leia: braids, the camo poncho under her blaster, the forest
  add('leia', 'Endor Leia', 'Her famous buns kept, a mottled camouflage poncho over a green fatigue collar with the blaster held in front of it, in the Ewok village redwoods: platforms, huts, a rope bridge and lanterns.', (b) => {
    let s = cut(b, '<path d="M4 100 C6 83', SC.endor());
    s = recolor(s, { '#f4f3ef': '#4a5a32', '#e3e1da': '#3e4c2a' });
    const camo = `<defs><clipPath id="${pre}po"><path d="M4 100 C6 83 26 74 50 74 C74 74 94 83 96 100Z"/></clipPath></defs><g clip-path="url(#${pre}po)">${P('M4 100 C6 83 26 74 50 74 C74 74 94 83 96 100Z', '#5a6a3a')}${[[18, 86, 9, 5, '#3a4622'], [36, 92, 11, 5, '#7a6a3a'], [58, 84, 10, 5, '#3a4622'], [78, 92, 10, 5, '#2e3a1c'], [48, 98, 9, 4, '#6a7a44'], [26, 98, 7, 3, '#2e3a1c'], [70, 78, 7, 3, '#7a6a3a'], [88, 86, 6, 3, '#6a7a44']].map(([x, y, w, h, c]) => E(x, y, w, h, c, `transform="rotate(${(x % 40) - 20} ${x} ${y})"`)).join('')}${line('M10 98 L22 80 M78 80 L90 98', '#2a3418', .6)}</g>${P('M39 76 L41 64 L50 71 L59 64 L61 76Z', '#4a5a32')}${P('M41 64 L50 71 L46 76 L39 76Z', '#3e4c2a')}${P('M59 64 L50 71 L54 76 L61 76Z', '#56683a')}${line('M50 71 V76', '#2e3a1c', .6)}`;
    return before(s, '<path d="M34 76 C38 70 62 70 66 76', camo);
  });
  // 4. Old Ben Kenobi: Tatooine's twin suns, a heavy hood and cloak, rope belt, his grey beard
  add('obi_wan', 'Old Ben Kenobi', 'The desert hermit at sunset under the twin suns: grey hair and beard, his hood down and bunched round his shoulders, a heavy brown cloak over the layered cream tunic, a short neck under a wrapped collar, the Lars homestead and a vaporator behind.', (b) => {
    let s = cut(recolor(b, { '#c7b791': '#d8c8a0', '#d8c9a8': '#e6dcc0', '#6b4a2e': '#5a3a1e', '#a0643a': '#d8d4cc', '#7a4a28': '#c8c4bc', '#9a5c34': '#d2cdc4', '#8a4e2a': '#b8b2a8' }), '<path d="M4 100 C6 83', SC.twinSuns());
    const robe = P('M0 100 C2 84 14 73 30 69.6 C38 68 44 67.4 50 67.4 C56 67.4 62 68 70 69.6 C86 73 98 84 100 100Z', '#5a3a1e') + P('M50 67.4 C56 67.4 62 68 70 69.6 C86 73 98 84 100 100 L50 100Z', '#000', 'opacity=".18"')
      + line('M8 98 C10 88 16 80 26 75 M16 100 C18 90 24 82 32 77 M92 98 C90 88 84 80 74 75 M84 100 C82 90 76 82 68 77', '#3a2412', .7) + line('M6 92 C10 84 18 77 28 73', '#7a5230', .45)
      + P('M30 72 C34 64 42 61 50 61 C58 61 66 64 70 72 C64 70 58 69 50 69 C42 69 36 70 30 72Z', '#4a2e16') + line('M32 71 C38 65 44 63 50 63 C56 63 62 65 68 71', '#3a2412', .6) + line('M34 70 Q42 66 50 66 Q58 66 66 70', '#6a4426', .4)
      + P('M36.6 71 C40 80 44 90 45.6 100 L54.4 100 C56 90 60 80 63.4 71 C58 69.6 42 69.6 36.6 71Z', '#d8c8a0')
      + P('M37.6 70.6 L53 100 L46.4 100 L36.4 73Z', '#e6dcc0') + P('M62.4 70.6 L50.6 92 L48 88 L60 70.2Z', '#cdbb92') + line('M37.6 70.6 L53 100 M62.4 70.6 L50.6 92', '#a89870', .5)
      + P('M42 62.6 Q50 66.6 58 62.6 L60.4 70 Q50 74 39.6 70Z', '#e6dcc0') + line('M42.4 64.6 Q50 68.4 57.6 64.6', '#c8b894', .5) + P('M39.6 70 Q50 74 60.4 70 L61 72 Q50 76 39 72Z', '#c8b894');
    return before(s, '<ellipse cx="36.8"', robe);
  });
  // 5. Dagobah Yoda: as approved, without the brown blob by his ear
  add('yoda', 'Dagobah Yoda', 'In his swamp at dusk: mist on the water and fireflies, no hut and no stick in the way.', (b) => top(drop(b, /<ellipse cx="18" cy="6[36]"[^>]*\/>|<circle cx="14" cy="64"[^>]*\/>|<rect x="21" y="54"[^>]*\/>|<path d="M22.5 54[^>]*\/>/g), `<g fill="#cfe8b0" opacity=".25">${E(30, 80, 30, 5)}${E(70, 86, 30, 5)}</g>` + `<g fill="#eaffb0" ${glow('#d8ff8a', 2)}>${C(84, 30, .7)}${C(12, 40, .6)}${C(90, 62, .6)}${C(20, 24, .5)}</g>`));
  // 6. Hoth Chewbacca: a real neck of fur, snow caked in his coat, Echo Base
  add('chewbacca', 'Hoth Chewbacca', 'Snow caked into his fur and on his bandolier, frost on his brow, a thick furry neck into his shoulders, Echo Base and the shield generator behind.', (b) => {
    let s = cut(b, '<path d="M4 100 C6 81', SC.hoth());
    s = before(s, '<path d="M34 50 C32 30', P('M36 58 C36 68 40 76 50 78 C60 76 64 68 64 58 L66 72 C62 80 38 80 34 72Z', '#6a4526') + P('M38 64 L36 76 L42 74 L44 80 L48 74 L52 80 L56 74 L60 78 L62 70 L64 76 L64 62Z', '#7a5230') + line('M40 66 L38 74 M46 70 L45 77 M54 70 L55 77 M60 66 L62 74', '#553619', .8));
    const clumps = [[30, 32], [36, 26], [44, 22], [56, 22], [64, 26], [70, 34], [34, 60], [66, 60], [40, 76], [60, 78], [22, 84], [78, 86], [30, 92], [70, 94], [50, 88]].map(([x, y], i) => E(x, y, 2.6 - (i % 3) * .4, 1.3, '#fff', 'opacity=".9"') + E(x + .6, y + .6, 1.4, .7, '#d8e6f2')).join('');
    return top(s, clumps + line('M40 40 Q45 38 50 39 Q55 38 60 40', '#e8f2fa', 1.2, 'opacity=".85"') + `<g fill="#fff" opacity=".9">${[[32, 83.6], [42, 88], [52, 92.4], [62, 96.8]].map(([x, y]) => E(x, y, 2, .9)).join('')}</g>` + snowfall(14, 18));
  });
  // 7. Supreme Leader Kylo: a neck, layered robes and armour, the cracked helmet, Mustafar
  const kyloNeck = P('M42 60 L58 60 L59 76 L41 76Z', '#0e0e10') + P('M50 60 L58 60 L59 76 L50 76Z', '#000', 'opacity=".3"') + P('M36 72 Q50 66 64 72 L62 78 Q50 73 38 78Z', '#1e1e22');
  const kyloRobes = P('M4 100 C6 83 26 74 50 74 C74 74 94 83 96 100Z', '#141416') + P('M32 76 L50 100 L68 76 L62 74 L50 90 L38 74Z', '#0a0a0c') + line('M20 82 C26 90 28 96 28 100 M80 82 C74 90 72 96 72 100', '#26262a', .8) + P('M14 84 C18 78 26 75 34 75 L36 82 C28 82 20 86 16 92Z', '#202024') + P('M86 84 C82 78 74 75 66 75 L64 82 C72 82 80 86 84 92Z', '#1a1a1e') + line('M16 86 Q24 80 34 79 M84 86 Q76 80 66 79', '#3a3a40', .5) + R(36, 90, 28, 3.6, '#0a0a0c') + R(47, 89.4, 6, 4.8, '#3a3d42', 'rx=".6"');
  add('kylo_ren', 'Supreme Leader Kylo', 'Built on the new Kylo card: hood down, padded quilted tunic and cape, the helmet forged back together with glowing red seams in the same places as before, on Mustafar.', () => {
    const seams = `<g ${glow('#ff3a2a', 1.6)}>${line('M40 30 L44 37 L41 45 L45 53', '#ff4a2a', .9)}${line('M58 27 L55 35 L59 43 L56 50', '#ff4a2a', .9)}${line('M47 25.6 L50 30 L48 36', '#ff4a2a', .7)}</g>`;
    return root.Art12.kylo({ scene: SC.mustafar(), hood: false, extra: seams }); });
  // 8. Jakku Rey
  add('rey', 'Jakku Scavenger Rey', 'No lightsaber yet: her quarterstaff held across the front with wrapped grips, layered scavenger wraps, arm bindings and salvage goggles, and a complete Star Destroyer wreck half-buried in the dunes behind her.', (b) => {
    let s = cut(recolor(b, { '#d9c7a3': '#e2d6bc', '#9a8360': '#c8b894', '#c7b28a': '#d8c8a4' }), '<line x1="8" y1="100" x2="34" y2="18"', SC.jakkuWreck());
    s = drop(s, /<line x1="8" y1="100" x2="34" y2="18"[^>]*\/>/g); s = s.replace(/<g class="art-saber"[\s\S]*?<\/g>/, ''); s = drop(s, /<line x1="76" y1="96" x2="73\.76"[^>]*\/>|<line x1="75\.21[^>]*\/>/g);
    s = before(s, '<path d="M43.5 55 L56.5 55', line('M10 96 Q30 86 50 88 Q70 86 90 96', '#c8b894', 1.4) + line('M8 90 Q28 80 46 82', '#b8a884', .8) + `<g>${[0, 1, 2, 3].map((i) => P(`M${20 + i * 3} ${80 + i * 2} l7 -2 l1 3 l-7 2Z`, i % 2 ? '#a89878' : '#bcae8c')).join('')}</g><g>${[0, 1, 2, 3].map((i) => P(`M${72 - i * 3} ${80 + i * 2} l-7 -2 l-1 3 l7 2Z`, i % 2 ? '#a89878' : '#bcae8c')).join('')}</g>` + R(44, 92, 12, 6, '#7a6a50', 'rx="1"'));
    // the staff: across the front, bottom-left to upper-right, metal caps, wrapped grips, her two hands on it
    const st = `<g>${line('M-2 100 L102 62', '#4a4e54', 3.4)}${line('M-2 100 L102 62', '#8a9098', 1.2)}${[[4, 97.8], [96, 64.2]].map(([x, y]) => `<g transform="translate(${x} ${y}) rotate(-20)">${R(-4, -2.4, 8, 4.8, '#3a3d42', 'rx="1"')}${R(-3, -2.4, 1.2, 4.8, '#8a9098')}${R(1.8, -2.4, 1.2, 4.8, '#8a9098')}</g>`).join('')}${[[30, 88.4], [70, 73.8]].map(([x, y]) => `<g transform="translate(${x} ${y}) rotate(-20)">${R(-6, -2.2, 12, 4.4, '#8a6a44', 'rx="1"')}${Array.from({ length: 6 }, (_, i) => line(`M${-5 + i * 2} -2.2 l1 4.4`, '#5a4228', .5)).join('')}</g>`).join('')}</g>`;
    const hands = `<g transform="translate(30 88.4) rotate(-20)">${E(0, 0, 3.6, 3.4, '#d8a882')}${R(-3.6, -1, 7.2, 1.4, '#c8b894')}</g><g transform="translate(70 73.8) rotate(-20)">${E(0, 0, 3.4, 3.2, '#e0b090')}${R(-3.4, -.8, 6.8, 1.4, '#c8b894')}</g>`;
    return top(s, `<g transform="translate(50 33)">${R(-15, -2.6, 30, 5.2, '#3a2e22', 'rx="2.6"')}${line('M-15 0 H15', '#2a2018', .5)}${C(-6.4, 0, 4.4, '#2a2018')}${C(6.4, 0, 4.4, '#2a2018')}${C(-6.4, 0, 3.4, '#5a4a38')}${C(6.4, 0, 3.4, '#5a4a38')}${C(-6.4, 0, 2.6, '#6ab0d0')}${C(6.4, 0, 2.6, '#6ab0d0')}${P('M-8.4 -1.6 A2.6 2.6 0 0 1 -5 -2.2', 'none', 'stroke="#fff" stroke-width=".7" opacity=".8"')}${P('M4.4 -1.6 A2.6 2.6 0 0 1 7.8 -2.2', 'none', 'stroke="#fff" stroke-width=".7" opacity=".8"')}${R(-1.4, -1.6, 2.8, 3.2, '#4a3a2a')}${[-12, 12].map((x) => C(x, 0, .7, '#8a8a80')).join('')}</g>` + st + hands);
  });
  // 9. Daimyo Boba Fett: a neck, his black robe, the throne room in detail
  add('boba_fett', 'Daimyo Boba Fett', 'Built on the new Boba card: the same helmet and neck, his armour under a black robe with a high collar and sash, in Jabba’s old throne room with arches, lamps, the Hutt tapestry and the trapdoor grate.', () => {
    let s = root.Art11.boba4(); const cl = SCENES.cloud(); const k = s.indexOf(cl); s = k >= 0 ? s.slice(0, k) + SC.palace() + s.slice(k + cl.length) : SC.palace() + s;
    s = recolor(s, { '#7a2f2a': '#141416', '#5e2420': '#0c0c0e', '#4a1a16': '#26262c', '#3a1410': '#0a0a0c' });
    const robe = P('M4 106 C6 84 20 74 36 70 L42 76 C34 82 30 94 30 106Z', '#141416') + P('M96 106 C94 84 80 74 64 70 L58 76 C66 82 70 94 70 106Z', '#101012') + line('M10 100 C12 88 22 80 34 74 M90 100 C88 88 78 80 66 74', '#2a2a30', .6) + line('M36 70 L42 76 C34 82 30 94 30 106 M64 70 L58 76 C66 82 70 94 70 106', '#3a3a42', .6)
      + P('M36 68.6 Q50 63.6 64 68.6 L62 72.6 Q50 68 38 72.6Z', '#1c1c20') + line('M37 69.6 Q50 65 63 69.6', '#3a3a42', .5) + P('M30 96 L70 90 L70 94 L30 100Z', '#6a1a1a') + line('M30 96 L70 90', '#c8a040', .5);
    return `<svg class="art" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}${robe}</svg>`;
  });
  // 10. Ahsoka the White: Mortis red and blue, glowing glyphs, grey leathers
  add('ahsoka', 'Ahsoka the White', 'White robes and grey leathers, white blades, under the split red and blue sky of Mortis with the Daughter’s and Son’s moons and ancient glyphs glowing in the air.', (b) => cut(recolor(b, { '#3a5fb8': '#9aa4b4', '#2a6ad0': '#c8d0dc', '#5a5048': '#d8dce4', '#7a6a5a': '#9aa0aa' }), '<path d="M4 100 C6 83', SC.mortis()));
  // 11. Maul, Shadow Collective: his face kept, neck joined, Mandalore at night
  add('darth_maul', 'Maul, Shadow Collective', 'His neck widened to meet the jaw and wrapped in a high black collar that joins it to the robes, a black cape with gold clasps, and Sundari at night: domed districts, the palace spire, bridges, banners and patrolling ships.', (b) => {
    let s = cut(b, '<path d="M30 69 Q50 60 70 69', SC.mandalore() + (() => { let x = '';
      x += `<g fill="#0e2426">${R(46, 14, 8, 50)}${P('M44 14 L50 2 L56 14Z')}${R(42, 30, 16, 3)}${R(40, 44, 20, 3)}</g><g fill="#8affd0" opacity=".7">${[18, 24, 36, 40, 50, 56].map((y) => R(48.6, y, 2.8, 1.2)).join('')}</g>`;
      x += line('M4 60 Q20 56 34 60 M66 58 Q80 54 96 58', '#1e4a46', 1.2) + `<g fill="#c8303a">${R(10, 50, 3, 7)}${R(86, 48, 3, 7)}</g>` + line('M11.5 50 V46 M87.5 48 V44', '#0a1c1e', .5);
      x += `<g fill="#1a3a3a">${[[18, 22, .6], [80, 28, .5]].map(([px, py, k]) => `<g transform="translate(${px} ${py}) scale(${k})">${P('M-6 0 L6 0 L3 2 L-3 2Z')}${R(-1, -2, 2, 2)}</g>`).join('')}</g>`;
      return x; })());
    s = before(s, '<path d="M30 69 Q50 60 70 69', P('M4 100 C8 84 20 76 34 74 L30 100Z', '#1a1416') + P('M96 100 C92 84 80 76 66 74 L70 100Z', '#1a1416'));
    s = before(s, '<path d="M37.6 41 C37.6', P('M43 57 L57 57 L58.4 69 L41.6 69Z', '#b8281e') + P('M50 57 L57 57 L58.4 69 L50 69Z', '#000', 'opacity=".25"') + line('M45 60 L44 67 M55 60 L56 67', '#111', 1) + P('M38.6 64 Q50 60.4 61.4 64 L63 72 Q50 67.6 37 72Z', '#0e0e10') + line('M39.4 65.4 Q50 62 60.6 65.4', '#2a2a30', .6));
    return top(s, C(34, 75, 1.8, '#c8a040') + C(66, 75, 1.8, '#c8a040') + line('M34 75 Q50 80 66 75', '#c8a040', .7));
  });
  // 12. Sandtrooper: a new full figure, armour joined up, rifle across the front, dust
  add('stormtrooper', 'Sandtrooper', 'Sun-bleached armour joined from helmet to chest, the orange pauldron of a squad leader, a survival pack, his rifle held across the front, desert dust blowing across him and grime on his helmet, Mos Eisley behind.', (b) => {
    const [arm, ad] = LG([[0, '#f2ead6'], [1, '#c8bca0']], 0, 0, 1, 1);
    let s = cut(recolor(b, { '#f6f7f8': '#ece2cc', '#f1f2f4': '#e4d8c0', '#ffffff': '#f2ead6' }), '<path d="M0 100 C2 82', SCENES.desert());
    s = before(s, '<path d="M0 100 C2 82', ad + P('M42 58 L58 58 L59 70 L41 70Z', '#2a2620') + line('M42 61 H58 M42 64 H58 M42 67 H58', '#4a4438', .5));
    return top(s, `<g opacity=".28">${[[40, 28, 3, 1.2, -20], [59, 25, 2.4, 1, 10], [63, 50, 2.4, 1.2, 20], [37, 50, 1.6, 2.4, 0]].map(([x, y, a, b2, rt]) => E(x, y, a, b2, '#a8865a', `transform="rotate(${rt} ${x} ${y})"`)).join('')}${line('M38 34 L37 40 M62 32 L63 38 M47 56 L46 60', '#9a7a50', .6)}</g><g opacity=".4">${E(30, 84, 8, 3, '#a8865a')}${E(56, 92, 10, 3, '#a8865a')}</g>` + `<g>${P('M62 70 C72 66 84 68 92 78 C94 81 95 84 95 87 L88 88 C86 82 80 77 72 76 C68 75.6 64 76 62 77Z', '#e8741c')}${P('M88 88 L95 87 C95 90 94 92 92 93 L87 92Z', '#b8580e')}${line('M64 72.6 C72 70 82 71.6 89 79', '#ff9a4a', .7)}${line('M66 76 C74 74 82 76 88 82', '#b8580e', .6)}${R(70, 69.6, 2, 8, '#6a5a44', 'transform="rotate(-20 71 73)"')}${C(65, 74.4, .8, '#5a4a38')}</g>` + `<g transform="rotate(-14 50 92)">${R(14, 88, 70, 5, '#1e2025', 'rx="1.4"')}${R(30, 84.6, 16, 3.6, '#2a2d33', 'rx="1"')}${R(58, 93, 4, 7, '#1e2025')}${R(78, 89, 12, 3, '#1e2025')}${line('M16 90.5 H70', '#3a3d45', .5)}</g>` + (() => { const r = rnd(22); return `<g fill="#c8a070">${Array.from({ length: 90 }, () => C((r() * 100).toFixed(1), (r() * 100).toFixed(1), (.3 + r() * .7).toFixed(2), '', `opacity="${(.3 + r() * .4).toFixed(2)}"`)).join('')}</g>` + line('M0 60 Q30 56 60 62 T100 58', '#e8c890', 3, 'opacity=".25"') + `<g fill="#e8c890" opacity=".22">${E(20, 96, 40, 8)}${E(86, 90, 26, 6)}${E(10, 70, 16, 4)}${E(92, 64, 14, 3)}</g>` + line('M0 82 Q20 78 40 84 M60 88 Q80 82 100 86', '#f0d8a8', 2, 'opacity=".3"'); })()); 
  });
  // 13 & 14. Clone legions with a detailed Coruscant
  const clone = (stripes, lit, extra = '') => (b) => top(cut(b, '<path d="M8 100 C10 84', SC.coruscant(lit ? 21 : 33, lit)), stripes + extra);
  add('clone_trooper', '501st Legion Trooper', 'Blue 501st markings on helmet and armour, over Coruscant’s night towers with the Jedi Temple far off.', clone(`<g fill="#3a7ae0">${R(47, 22, 6, 14)}${R(34, 40, 6, 3)}${R(60, 40, 6, 3)}${R(20, 84, 14, 4, '', 'transform="rotate(-14 27 86)"')}${R(66, 84, 14, 4, '', 'transform="rotate(14 73 86)"')}${R(46, 80, 8, 16)}</g>`, '#9ad0ff'));
  add('clone_trooper', '212th Attack Battalion', 'Cody’s orange markings in clean shapes (no stray line across the visor), with Coruscant at dusk.', clone(`<g fill="#f08a1c">${R(46, 22, 8, 12)}${R(20, 84, 14, 4, '', 'transform="rotate(-14 27 86)"')}${R(66, 84, 14, 4, '', 'transform="rotate(14 73 86)"')}${P('M36 80 L42 80 L40 96 L36 94Z M64 80 L58 80 L60 96 L64 94Z')}</g>`, '#ffd27a'));
  // 15. Beskar Grogu: rebuilt from scratch
  add('grogu', 'Grogu and the Blue Cookie', 'At the school desk on Nevarro with a bitten blue macaron in his hand, crumbs on the desk, the quilted blue chair and the droid teacher’s lesson screen behind him.', () => root.Art13.groguCookie2());
  add('grogu', 'Hover Pram Grogu', 'In his floating pram with the lid swung open: the weathered white shell, three front buttons, side hinges, hover glow underneath, little hands on the rim, out on the desert.', () => root.Art13.groguPram2());
  // 16. Senator Palpatine (approved)
  add('palpatine', 'Senator Palpatine', 'Deep red senatorial robes, in the Galactic Senate.', (b) => recolor(b, { '#16121a': '#6a0e1a', '#1a1622': '#4a0a14', '#050409': '#1a0408' }));
  // 17. Mustafar Anakin: approved; a much richer Mustafar
  add('anakin', 'Mustafar Anakin', 'Burning eyes, a fitted Jedi tunic in scorched layers with a tabard, belt and a high inner collar, his blue blade held in his black-gloved hand at his side, and lava pouring from the tops of the rock peaks behind him into the river, the mining collector standing in the lava on its legs.', (b) => {
    let s = cut(recolor(b, { '#5a3e26': '#2a1a12' }), '<path d="M2 100 C4 80 22 70', SC.mustafar());
    s = s.replace(/<g class="art-saber"[\s\S]*?<\/g>/, '').replace(/<line x1="70" y1="96"[^>]*\/>/g, '');
    const tunic = P('M2 100 C4 84 14 74 30 70.6 L40 69 L50 72 L60 69 L70 70.6 C86 74 96 84 98 100Z', '#2a1a12') + P('M50 72 L60 69 L70 70.6 C86 74 96 84 98 100 L50 100Z', '#000', 'opacity=".22"')
      + P('M14 100 C16 88 22 80 30 76 L34 78 C28 84 24 92 24 100Z', '#1a100c') + P('M86 100 C84 88 78 80 70 76 L66 78 C72 84 76 92 76 100Z', '#1a100c')
      + P('M38 69 L50 90 L62 69 L58 68 L50 82 L42 68Z', '#3a2618') + P('M41 68 L50 82 L59 68 L56 67 L50 77 L44 67Z', '#1a100c') + P('M42.6 63 Q50 66.6 57.4 63 L59 69 Q50 73 41 69Z', '#3a2618') + line('M43 64.6 Q50 68 57 64.6', '#5a3e26', .5)
      + P('M44 82 L56 82 L56 100 L44 100Z', '#120a06') + R(28, 88, 44, 4, '#3a2618') + R(47, 87.4, 6, 5.2, '#8a7a60', 'rx=".6"') + line('M30 72 C26 80 24 90 24 100 M70 72 C74 80 76 90 76 100', '#4a3020', .6);
    s = before(s, '<path d="M43.5 55 L56.5 55', tunic);
    const saber = `<g style="filter:drop-shadow(0 0 1.6px #4aa8ff) drop-shadow(0 0 3.5px #4aa8ff)">${line('M80 90 L96 34', '#4aa8ff', 4.4, 'opacity=".75"')}${line('M80 90 L96 34', '#fff', 1.8)}</g>${line('M80 90 L77.4 99', '#9aa1ab', 3.2)}${line('M79.2 93 L78.6 95', '#2a2d33', 3.4)}`;
    return top(s, saber + `<g transform="translate(79 95) rotate(16)">${E(0, 0, 4.2, 3.2, '#121214')}${line('M-3 -1 H3 M-3 1 H3', '#2a2a30', .4)}</g>` + `<g ${glow('#ffb020', 1.6)}>${E(44.5, 45, 1.6, 1, '#ffb020')}${E(55.5, 45, 1.6, 1, '#ffb020')}</g>`);
  });
  // 18. Full Beskar Mando: brighter beskar and strong glints
  add('din_djarin', 'Full Beskar Mando', 'Every piece in polished beskar, with bright star glints on the helmet and pauldron.', (b) => { const s = recolor(b, { '#8a939e': '#d4dce6', '#9aa3ad': '#e2e8f0', '#6a727a': '#aab4c0', '#3a332c': '#5a5048' }); const star = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" ${glow('#fff', 2)}>${P('M0 -5 L.8 -.8 L5 0 L.8 .8 L0 5 L-.8 .8 L-5 0 L-.8 -.8Z', '#fff')}</g>`; return top(s, P('M38 26 C42 23 46 22 50 22 L50 24 C46 24 43 25 40 27Z', '#fff', 'opacity=".7"') + P('M30 82 C34 78 40 77 44 77 L44 79 C40 79 35 80 31 84Z', '#fff', 'opacity=".5"') + star(41, 27, 1) + star(72, 70, .8) + star(58, 30, .5)); });
  // 19. Black Squadron X-wing (approved) with a new background
  add('x_wing', 'Black Squadron X-wing', 'Poe’s black and gold, over a ringed gas giant.', (b) => reship(recolor(b, { '#d7dce4': '#2a2d33', '#e8ecf2': '#3a3e46', '#9aa3b0': '#1a1c20', '#6d7582': '#121316', '#c43b2e': '#e0a83a' }), space(5, '#6a3a1a', ringed())));
  // 20. Blue Squadron X-wing: bold blue bands, weathering and Scarif
  add('x_wing', 'Blue Squadron X-wing', 'Bold blue bands on wings and nose, scorched and weathered panels, over Scarif with its shield gate.', (b) => { let s = reship(recolor(b, { '#c43b2e': '#2a6ae0', '#d7dce4': '#c8ccd0', '#e8ecf2': '#d8dce0' }), space(17, '#1a4a6a', scarif())); return top(s, `<g fill="#2a6ae0">${R(14, 63, 16, 2.6)}${R(70, 63, 16, 2.6)}${R(47.4, 26, 5.2, 4)}</g>` + `<g fill="#3a3a3a" opacity=".35">${E(30, 66, 3, 1)}${E(66, 68, 4, 1)}${E(50, 50, 2, 3)}</g>`); });
  // 21. Inquisitor TIE (approved) with a new background
  add('tie_fighter', 'Inquisitor TIE', 'Black hull and blood-red wing panels, high in a planet’s atmosphere at dusk above the clouds, an Inquisitor ship and TIEs far off, with a soft rim light so the ship stands out.', (b) => reship(recolor(b, { '#8a929e': '#1a1c20', '#7a828e': '#141518', '#5d6674': '#8a1a1a', '#2a2f38': '#4a0a0a' }), atmos()).replace(/(<path|<g)/, '<g style="filter:drop-shadow(0 0 1.4px #ffe0c0) drop-shadow(0 0 4px rgba(255,200,160,.5))">$1').replace(/<\/svg>\s*$/, '</g></svg>'));
  // 22. Lando's Falcon: gleaming white with blue trim, clean (no scorch), over Bespin
  add('falcon', 'Lando’s Falcon', 'The Falcon as Lando kept her: polished white hull, a royal-blue ring round the saucer with gold pinstripe, blue panels, blue and gold mandible stripes, over Bespin.', (b) => { let s = reship(recolor(b, { '#7a7e84': '#f2f4f8', '#8a8e94': '#e8ecf2', '#6a6e74': '#2a6ad0', '#5a5e64': '#3a7ae0', '#3a3e44': '#1a4aa0', '#dedfe1': '#ffffff', '#d7d9db': '#f6f8fa', '#d2d4d6': '#eef2f6', '#a4a6a9': '#d8dde4', '#9a9ea4': '#c8d0dc', '#96999b': '#c0c8d4', '#b0a48e': '#2a6ad0', '#a89a84': '#3a7ae0', '#a8846a': '#1a4aa0' }), bespinAbove()); return top(s, `<g fill="#2a6ad0">${R(44.2, 6, 1.6, 16)}${R(54.2, 6, 1.6, 16)}</g><g fill="#ffd27a">${R(46.2, 6, .8, 16)}${R(56.2, 6, .8, 16)}</g>` + ringArcs(35.4, 33.6, '#2a6ad0', 2, .9) + ringArcs(33, 31.2, '#ffd27a', .5, .8) + `<g fill="#3a7ae0" opacity=".85">${[[30, 44, -30], [70, 44, 30], [30, 72, 30], [70, 72, -30]].map(([x, y, a]) => R(x - 5, y - 1.4, 10, 2.8, '', `rx=".8" transform="rotate(${a} ${x} ${y})"`)).join('')}</g>`); });
  // 23. Phoenix Squadron A-wing: the approved new A-wing, in Phoenix orange
  add('a_wing', 'Phoenix Squadron A-wing', 'The new approved A-wing design in Phoenix Squadron orange, with the phoenix mark, over Lothal.', () => { const A6 = root.Art6; if (!A6 || !A6.awing) return ''; let s = A6.awing(); s = recolor(s, { '#d8442e': '#f08a1c', '#b0301e': '#c86a10', '#7a1c10': '#7a3a08', '#ff6a5a': '#ffb84a', '#ff5a4a': '#ffa03a', '#3a7ab8': '#8ab04a', '#08182e': '#1a3a14', '#2a3a8a': '#4a5a2a' }); return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${s}<g transform="translate(50 60)" ${glow('#ffb84a', 1.4)}>${P('M0 -4 C-3 -1 -5 2 -6 5 C-3 3 -1 3 0 1 C1 3 3 3 6 5 C5 2 3 -1 0 -4Z', '#ffd23f')}</g></svg>`; });
  root.Skins13 = { SK };
})(window);

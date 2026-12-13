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
  SC.jakkuWreck = () => { const [sky, sd] = LG([[0, '#e8b47a'], [1, '#f6deb0']]); const [hull, hd] = LG([[0, '#b8b0a0'], [1, '#6a6254']], 0, 0, 0, 1); const r = rnd(7); let s = sd + hd + R(0, 0, 100, 100, sky) + C(86, 12, 6, '#fff4dc', 'opacity=".9"');
    // a ginormous Star Destroyer, tail high on the left, nose driven deep into the dunes on the right
    s += P('M-8 8 L104 62 L104 74 L-8 46Z', hull) + P('M-8 8 L104 62 L-8 22Z', '#c8c0b0') + P('M-8 22 L104 62 L104 66 L-8 30Z', '#8a8274');
    s += Array.from({ length: 7 }, (_, i) => line(`M-8 ${24 + i * 3.2} L104 ${64 + i * 1.4}`, '#5a5446', .4, 'opacity=".7"')).join('');
    s += Array.from({ length: 40 }, () => { const x = r() * 100, t = x / 112, y0 = 8 + t * 54 + 1 + r() * (12 + 10 * (1 - t)); return R(x.toFixed(1), y0.toFixed(1), (1 + r() * 3).toFixed(1), (.6 + r() * 1.2).toFixed(1), r() < .5 ? '#5a5446' : '#d8d0c0', 'opacity=".75"'); }).join('');
    // the command tower and bridge, scorched
    s += P('M6 16 L10 4 L30 10 L28 22Z', '#9a9282') + P('M12 4 L13 -2 L26 2 L26 8Z', '#7a7264') + R(14, -1, 10, 2.6, '#5a5446') + `<g fill="#3a342c">${C(14, -2, 2)}${C(24, 1, 2)}</g>` + line('M10 8 L28 14 M10 12 L28 18', '#6a6254', .5);
    // torn hull, exposed ribs, scorch
    s += P('M44 34 L52 30 L58 40 L50 44Z', '#2a241e') + Array.from({ length: 4 }, (_, i) => line(`M${45 + i * 3} ${33 - i * .6} L${48 + i * 3} ${42 - i * .4}`, '#8a8274', .5)).join('') + E(70, 52, 8, 3, '#3a3026', 'opacity=".35" transform="rotate(26 70 52)"');
    // sand drifts over it, the nose buried
    s += P('M0 62 Q30 52 58 60 Q80 66 104 58 V100 H0Z', '#d89a5a') + P('M60 64 Q82 56 104 60 L104 70 Q84 66 60 64Z', '#e8b070') + P('M0 76 Q30 68 60 74 T104 72 V100 H0Z', '#c98a4b');
    s += `<g fill="#f6deb0" opacity=".5">${E(20, 70, 18, 1.4)}${E(76, 66, 16, 1.2)}</g>`;
    return s; };
  SC.palace = () => { const [g, gd] = LG([[0, '#1e140c'], [1, '#4a3020']]); let s = gd + R(0, 0, 100, 100, g);
    // arches and columns, hanging lamps, a tapestry and the trapdoor grate
    s += `<g fill="#120a06">${P('M0 0 L16 0 L16 58 Q8 44 0 58Z')}${P('M84 0 L100 0 L100 58 Q92 44 84 58Z')}${P('M30 0 L70 0 L70 44 Q50 22 30 44Z')}</g>`;
    s += `<g fill="#2a1c12">${R(16, 0, 6, 70)}${R(78, 0, 6, 70)}</g>` + `<g fill="#3a281a">${R(16, 0, 1.4, 70)}${R(78, 0, 1.4, 70)}</g>`;
    s += [26, 50, 74].map((x) => line(`M${x} 0 V10`, '#5a4030', .5) + `<g ${glow('#ffb86b', 3)}>${E(x, 12, 2.4, 1.6, '#ffcf7a')}</g>`).join('');
    s += P('M40 14 L60 14 L60 40 L50 36 L40 40Z', '#6a1a1a') + line('M42 18 H58 M42 22 H58', '#c8a040', .5) + C(50, 28, 3, '#c8a040', 'opacity=".7"');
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
    s += P('M0 58 L14 44 L26 52 L40 36 L54 50 L70 40 L84 52 L100 44 L100 100 L0 100Z', '#1e0804');
    // lava falls and the river, the mining complex on its stilts
    const fall = (x) => `<g ${glow('#ff6a1a', 4)}>${line(`M${x} 44 Q${x - 2} 60 ${x + 1} 76`, '#ff7a1a', 3)}${line(`M${x} 44 Q${x - 2} 60 ${x + 1} 76`, '#ffd23f', 1)}</g>`;
    s += fall(26) + fall(84) + `<g transform="translate(60 58)">${line('M-8 0 L-10 14 M8 0 L10 14 M0 0 V14', '#140604', 1.2)}${R(-12, -6, 24, 6, '#2a0e08')}${R(-8, -12, 10, 6, '#24100c')}${[-10, -6, -2, 2, 6].map((x) => R(x, -4, 1.6, 1.4, '#ffb84a')).join('')}</g>`;
    s += P('M0 78 Q30 72 60 78 T100 76 V100 H0Z', '#ff7a1a') + P('M0 84 Q30 80 60 84 T100 82 V100 H0Z', '#ffd23f', 'opacity=".85"') + `<g fill="#ffb84a">${[8, 22, 40, 64, 80, 94].map((x, i) => C(x, 20 + (i % 3) * 14, .6)).join('')}</g>`;
    return s; };
  // ships: a new nebula and a different detailed planet for each
  const space = (seed, neb, planet) => { const [n, nd] = RG([[0, neb, .5], [1, neb, 0]], .7, .3, .7); return R(0, 0, 100, 100, '#04060e') + nd + R(0, 0, 100, 100, n) + stars(seed, 50) + planet; };
  const ringed = () => { const [p, pd] = RG([[0, '#ffd8a0'], [0.6, '#d8702a'], [1, '#4a1a08']], .35, .3, .8); return pd + `<g transform="translate(16 84)">${E(0, 0, 30, 7, 'none', 'stroke="#f0c890" stroke-width="2" opacity=".55" transform="rotate(-14)"')}${C(0, 0, 18, p)}${[-10, -4, 3, 9].map((y, i) => line(`M-17 ${y} Q0 ${y - 2} 17 ${y}`, i % 2 ? '#b85a20' : '#f0a860', 1.2, 'opacity=".6"')).join('')}${P('M-30 3 A30 7 0 0 0 30 -3', 'none', 'stroke="#f0c890" stroke-width="2" opacity=".8" transform="rotate(-14)"')}</g>`; };
  const scarif = () => { const [p, pd] = RG([[0, '#9af0ff'], [0.55, '#1aa0c8'], [1, '#062a3a']], .35, .3, .8); return pd + `<g transform="translate(18 82)">${C(0, 0, 22, p)}${[[-8, -6, 4], [4, -2, 3], [-2, 6, 2.4], [9, 8, 2]].map(([x, y, r]) => E(x, y, r, r * .6, '#f2dfa6', 'opacity=".9"')).join('')}${E(0, 0, 28, 28, 'none', 'stroke="#9ae0ff" stroke-width="1.4" opacity=".5"')}</g>` + `<g transform="translate(18 82)" opacity=".7">${E(0, 0, 34, 10, 'none', 'stroke="#c8f0ff" stroke-width="1" stroke-dasharray="3 2"')}</g>`; };
  const bespinP = () => { const [p, pd] = RG([[0, '#ffe8c8'], [0.6, '#e8a06a'], [1, '#6a2a1a']], .35, .3, .8); return pd + `<g transform="translate(84 18)">${C(0, 0, 14, p)}${[-6, -1, 4, 8].map((y, i) => line(`M-13 ${y} Q0 ${y - 1.4} 13 ${y}`, i % 2 ? '#d07a4a' : '#ffd0a0', 1, 'opacity=".6"')).join('')}</g>`; };
  const crimson = () => { const [p, pd] = RG([[0, '#ff9a7a'], [0.55, '#a01a1a'], [1, '#1a0204']], .35, .3, .8); return pd + `<g transform="translate(84 82)">${C(0, 0, 22, p)}${[[-8, -8, 5], [6, -2, 4], [-2, 8, 6]].map(([x, y, r]) => E(x, y, r, r * .4, '#2a0404', 'opacity=".6"')).join('')}${line('M-14 -4 Q-4 -2 4 4 T14 8', '#ffb84a', .7, 'opacity=".7"')}${C(-70, -68, 4, '#c8a8a8', 'opacity=".8"')}</g>`; };
  const lothal = () => { const [p, pd] = RG([[0, '#f0f0a0'], [0.6, '#8ab04a'], [1, '#1a3a14']], .35, .3, .8); return pd + `<g transform="translate(16 84)">${C(0, 0, 20, p)}${[[-6, -8, 5], [6, 2, 4], [-4, 8, 3]].map(([x, y, r]) => E(x, y, r, r * .5, '#d8d090', 'opacity=".7"')).join('')}${C(26, -14, 3, '#c8c8b0')}</g>`; };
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
  add('leia', 'Endor Leia', 'Her braided hair wrapped round her head, a mottled camouflage poncho over a green fatigue shirt, and her blaster held in front of it, deep in the Endor redwoods.', (b) => {
    let s = cut(b, '<path d="M4 100 C6 83', SC.endor());
    s = drop(s, /<circle cx="30.5" cy="46" r="7.6"[^>]*\/>|<circle cx="69.5" cy="46" r="7.6"[^>]*\/>|<path d="M30.5 41 A5 5[^>]*\/>|<path d="M69.5 41 A5 5[^>]*\/>/g);
    s = recolor(s, { '#f4f3ef': '#4a5a32', '#e3e1da': '#3e4c2a' });
    const camo = `<defs><clipPath id="${pre}po"><path d="M4 100 C6 83 26 74 50 74 C74 74 94 83 96 100Z"/></clipPath></defs><g clip-path="url(#${pre}po)">${P('M4 100 C6 83 26 74 50 74 C74 74 94 83 96 100Z', '#5a6a3a')}${[[18, 86, 9, 5, '#3a4622'], [36, 92, 11, 5, '#7a6a3a'], [58, 84, 10, 5, '#3a4622'], [78, 92, 10, 5, '#2e3a1c'], [48, 98, 9, 4, '#6a7a44'], [26, 98, 7, 3, '#2e3a1c'], [70, 78, 7, 3, '#7a6a3a'], [88, 86, 6, 3, '#6a7a44']].map(([x, y, w, h, c]) => E(x, y, w, h, c, `transform="rotate(${(x % 40) - 20} ${x} ${y})"`)).join('')}${line('M10 98 L22 80 M78 80 L90 98', '#2a3418', .6)}</g>${P('M39 76 L41 64 L50 71 L59 64 L61 76Z', '#4a5a32')}${P('M41 64 L50 71 L46 76 L39 76Z', '#3e4c2a')}${P('M59 64 L50 71 L54 76 L61 76Z', '#56683a')}${line('M50 71 V76', '#2e3a1c', .6)}`;
    s = before(s, '<path d="M34 76 C38 70 62 70 66 76', camo);
    return before(s, '<g transform="translate(14 92) rotate(-24)">', P('M37 40 C36 30 42 26 50 26 C58 26 64 30 63 40 C60 34 56 32 50 32 C44 32 40 34 37 40Z', '#4a2e1c') + `<g fill="none" stroke="#5a3a22" stroke-width="2.4">${P('M37 38 Q50 22 63 38', 'none', 'stroke="#5a3a22" stroke-width="2.6"')}</g>` + [38.4, 41.6, 45, 48.6, 52.2, 55.8, 59.2, 62].map((x, i) => E(x, 37 - Math.sin((i / 7) * Math.PI) * 9, 1.8, 1.2, i % 2 ? '#3a2416' : '#5a3a22')).join(''));
  });
  // 4. Old Ben Kenobi: Tatooine's twin suns, a heavy hood and cloak, rope belt, his grey beard
  add('obi_wan', 'Old Ben Kenobi', 'The desert hermit at sunset under the twin suns: grey hair and beard, a heavy hooded brown cloak with deep folds and a rope belt, the moisture vaporators and the Lars homestead behind.', (b) => {
    let s = cut(recolor(b, { '#c7b791': '#d8c8a0', '#d8c9a8': '#e6dcc0', '#6b4a2e': '#5a3a1e', '#a0643a': '#d8d4cc', '#7a4a28': '#c8c4bc' }), '<path d="M4 100 C6 83', SC.twinSuns());
    const cloak = P('M2 100 C4 80 18 70 36 67 L40 72 C30 78 26 90 26 100Z', '#5a3a1e') + P('M98 100 C96 80 82 70 64 67 L60 72 C70 78 74 90 74 100Z', '#4a2e16') + line('M8 98 C10 86 18 78 30 72 M14 100 C16 90 22 82 32 76 M92 98 C90 86 82 78 70 72 M86 100 C84 90 78 82 68 76', '#3a2412', .7) + line('M10 90 C14 82 22 76 32 72 M90 90 C86 82 78 76 68 72', '#7a5230', .4);
    s = before(s, '<path d="M43.5 55 L56.5 55', cloak + line('M30 92 Q50 96 70 92', '#c8a870', 1.6) + line('M30 92 Q50 96 70 92', '#8a6a3a', .5, 'stroke-dasharray="1 1"') + line('M44 95 L42 100 M47 95.6 L46.4 100', '#c8a870', 1));
    return top(s, P('M32 48 C30 30 38 20 50 20 C62 20 70 30 68 48 C66 38 60 30 50 30 C40 30 34 38 32 48Z', '#5a3a1e') + P('M32 48 C31 56 33 64 36 68 L38 62 C35 58 34 52 34 48Z M68 48 C69 56 67 64 64 68 L62 62 C65 58 66 52 66 48Z', '#4a2e16') + line('M36 30 C42 24 58 24 64 30', '#3a2412', .6) + P('M41 52 C42 60 46 64 50 64 C54 64 58 60 59 52 C56 56 53 57 50 57 C47 57 44 56 41 52Z', '#d8d4cc', 'opacity=".85"') + line('M44 58 Q50 61 56 58', '#b8b4ac', .5));
  });
  // 5. Dagobah Yoda: as approved, without the brown blob by his ear
  add('yoda', 'Dagobah Yoda', 'In his swamp with his gimer stick, mist on the water and fireflies.', (b) => top(drop(b, /<ellipse cx="18" cy="6[36]"[^>]*\/>|<circle cx="14" cy="64"[^>]*\/>|<rect x="21" y="54"[^>]*\/>|<path d="M22.5 54[^>]*\/>/g), line('M82 100 L72 46', '#6a4a2a', 2.6) + line('M72 46 Q70 42 73 40', '#6a4a2a', 1.6) + `<g fill="#cfe8b0" opacity=".22">${E(30, 82, 30, 5)}${E(72, 88, 30, 5)}</g>` + `<g fill="#eaffb0" ${glow('#d8ff8a', 2)}>${C(84, 30, .7)}${C(12, 40, .6)}${C(90, 62, .6)}</g>`));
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
  add('kylo_ren', 'Supreme Leader Kylo', 'His helmet forged back together with glowing red seams, a real neck under the cowl, layered quilted robes with padded shoulders and a belt, on Mustafar.', (b) => {
    let s = cut(b, '<path d="M22 100 L26 58', SC.mustafar());
    s = s.replace('<path d="M4 100 C6 83 26 74 50 74 C74 74 94 83 96 100Z" fill="#18181b" />', kyloRobes).replace('<path d="M34 44 C34 27.5', kyloNeck + '<path d="M34 44 C34 27.5');
    return top(s, `<g ${glow('#ff3a2a', 1.6)}>${line('M40 30 L44 37 L41 45 L45 53', '#ff4a2a', .9)}${line('M58 27 L55 35 L59 43 L56 50', '#ff4a2a', .9)}${line('M47 22 L50 30 L48 36', '#ff4a2a', .7)}</g>` + line('M36 38 Q50 34 64 38', '#3a3d42', .5));
  });
  // 8. Jakku Scavenger Rey: the huge wreck, her wraps, arm bindings and goggles
  add('rey', 'Jakku Scavenger Rey', 'A giant Star Destroyer wreck rising out of the dunes behind her, her layered scavenger wraps and arm bindings, and detailed salvage goggles on her forehead.', (b) => {
    let s = cut(recolor(b, { '#d9c7a3': '#e2d6bc', '#9a8360': '#c8b894', '#c7b28a': '#d8c8a4' }), '<line x1="8" y1="100" x2="34" y2="18"', SC.jakkuWreck());
    s = before(s, '<path d="M43.5 55 L56.5 55', line('M10 96 Q30 86 50 88 Q70 86 90 96', '#c8b894', 1.4) + line('M8 90 Q28 80 46 82', '#b8a884', .8) + `<g>${[0, 1, 2, 3].map((i) => P(`M${20 + i * 3} ${80 + i * 2} l7 -2 l1 3 l-7 2Z`, i % 2 ? '#a89878' : '#bcae8c')).join('')}</g><g>${[0, 1, 2, 3].map((i) => P(`M${72 - i * 3} ${80 + i * 2} l-7 -2 l-1 3 l7 2Z`, i % 2 ? '#a89878' : '#bcae8c')).join('')}</g>` + R(44, 92, 12, 6, '#7a6a50', 'rx="1"'));
    return top(s, `<g transform="translate(50 33)">${R(-15, -2.6, 30, 5.2, '#3a2e22', 'rx="2.6"')}${line('M-15 0 H15', '#2a2018', .5)}${C(-6.4, 0, 4.4, '#2a2018')}${C(6.4, 0, 4.4, '#2a2018')}${C(-6.4, 0, 3.4, '#5a4a38')}${C(6.4, 0, 3.4, '#5a4a38')}${C(-6.4, 0, 2.6, '#6ab0d0')}${C(6.4, 0, 2.6, '#6ab0d0')}${P('M-8.4 -1.6 A2.6 2.6 0 0 1 -5 -2.2', 'none', 'stroke="#fff" stroke-width=".7" opacity=".8"')}${P('M4.4 -1.6 A2.6 2.6 0 0 1 7.8 -2.2', 'none', 'stroke="#fff" stroke-width=".7" opacity=".8"')}${R(-1.4, -1.6, 2.8, 3.2, '#4a3a2a')}${[-12, 12].map((x) => C(x, 0, .7, '#8a8a80')).join('')}</g>`);
  });
  // 9. Daimyo Boba Fett: a neck, his black robe, the throne room in detail
  add('boba_fett', 'Daimyo Boba Fett', 'His black robe over the armour, a proper neck under the helmet, in Jabba’s old throne room: arches, hanging lamps, the Hutt tapestry and the trapdoor grate.', (b) => {
    let s = cut(b, '<path d="M4 100 C6 83', SC.palace());
    s = before(s, '<path d="M34 44 C34 27.5', neckOf(44.6, 55.4, 57, 78, '#2a2c2e', '#3e4246'));
    return before(s, '<rect x="40" y="78"', P('M4 100 C8 82 22 74 38 72 L44 100Z', '#141416') + P('M96 100 C92 82 78 74 62 72 L56 100Z', '#141416') + line('M10 96 C14 86 24 78 36 75 M90 96 C86 86 76 78 64 75', '#2a2a30', .7) + line('M38 72 L44 100 M62 72 L56 100', '#3a3a42', .8) + P('M38 73 Q50 69 62 73 L60 77 Q50 73 40 77Z', '#6a6c66'));
  });
  // 10. Ahsoka the White: Mortis red and blue, glowing glyphs, grey leathers
  add('ahsoka', 'Ahsoka the White', 'White robes and grey leathers, white blades, under the split red and blue sky of Mortis with the Daughter’s and Son’s moons and ancient glyphs glowing in the air.', (b) => cut(recolor(b, { '#3a5fb8': '#9aa4b4', '#2a6ad0': '#c8d0dc', '#5a5048': '#d8dce4', '#7a6a5a': '#9aa0aa' }), '<path d="M4 100 C6 83', SC.mortis()));
  // 11. Maul, Shadow Collective: his face kept, neck joined, Mandalore at night
  add('darth_maul', 'Maul, Shadow Collective', 'Mandalore at night behind him, a soft light so his face stands out, his neck joined to his body, and a black cape fastened with gold clasps.', (b) => {
    let s = cut(b, '<path d="M30 69 Q50 60 70 69', SC.mandalore());
    s = before(s, '<path d="M30 69 Q50 60 70 69', P('M4 100 C8 84 20 76 34 74 L30 100Z', '#1a1416') + P('M96 100 C92 84 80 76 66 74 L70 100Z', '#1a1416'));
    return top(s, C(34, 75, 1.8, '#c8a040') + C(66, 75, 1.8, '#c8a040') + line('M34 75 Q50 80 66 75', '#c8a040', .7));
  });
  // 12. Sandtrooper: a new full figure, armour joined up, rifle across the front, dust
  add('stormtrooper', 'Sandtrooper', 'Sun-bleached armour joined from helmet to chest, the orange pauldron of a squad leader, a survival pack, his rifle held across the front, desert dust on everything, Mos Eisley behind.', (b) => {
    const [arm, ad] = LG([[0, '#f2ead6'], [1, '#c8bca0']], 0, 0, 1, 1);
    let s = cut(recolor(b, { '#f6f7f8': '#ece2cc', '#f1f2f4': '#e4d8c0', '#ffffff': '#f2ead6' }), '<path d="M0 100 C2 82', SCENES.desert() + `<g transform="translate(76 66)">${P('M-14 0 Q0 -12 14 0Z', '#d8b080')}${R(-3, -4, 6, 4, '#6a4a30')}${P('M10 0 Q16 -8 22 0Z', '#c89870')}</g>`);
    s = before(s, '<path d="M0 100 C2 82', ad + P('M42 58 L58 58 L59 70 L41 70Z', '#2a2620') + line('M42 61 H58 M42 64 H58 M42 67 H58', '#4a4438', .5));
    return top(s, P('M68 72 C80 72 90 78 94 88 L84 92 C80 84 74 80 66 80Z', '#e8741c') + line('M70 76 C78 76 84 80 88 86', '#b8580e', .6) + `<g transform="rotate(-14 50 92)">${R(14, 88, 70, 5, '#1e2025', 'rx="1.4"')}${R(30, 84.6, 16, 3.6, '#2a2d33', 'rx="1"')}${R(58, 93, 4, 7, '#1e2025')}${R(78, 89, 12, 3, '#1e2025')}${line('M16 90.5 H70', '#3a3d45', .5)}</g>` + (() => { const r = rnd(22); return `<g fill="#c8a070">${Array.from({ length: 40 }, () => C((r() * 100).toFixed(1), (r() * 100).toFixed(1), (.3 + r() * .6).toFixed(2), '', `opacity="${(.3 + r() * .4).toFixed(2)}"`)).join('')}</g>` + line('M0 60 Q30 56 60 62 T100 58', '#e8c890', 3, 'opacity=".25"'); })() + P('M8 98 C10 88 16 82 24 80 L26 100Z', '#a88a5a', 'opacity=".9"'));
  });
  // 13 & 14. Clone legions with a detailed Coruscant
  const clone = (stripes, lit, extra = '') => (b) => top(cut(b, '<path d="M8 100 C10 84', SC.coruscant(lit ? 21 : 33, lit)), stripes + extra);
  add('clone_trooper', '501st Legion Trooper', 'Blue 501st markings on helmet and armour, over Coruscant’s night towers with the Jedi Temple far off.', clone(`<g fill="#3a7ae0">${R(47, 22, 6, 14)}${R(34, 40, 6, 3)}${R(60, 40, 6, 3)}${R(20, 84, 14, 4, '', 'transform="rotate(-14 27 86)"')}${R(66, 84, 14, 4, '', 'transform="rotate(14 73 86)"')}${R(46, 80, 8, 16)}</g>`, '#9ad0ff'));
  add('clone_trooper', '212th Attack Battalion', 'Cody’s orange markings in clean shapes (no stray line across the visor), with Coruscant at dusk.', clone(`<g fill="#f08a1c">${R(46, 22, 8, 12)}${R(20, 84, 14, 4, '', 'transform="rotate(-14 27 86)"')}${R(66, 84, 14, 4, '', 'transform="rotate(14 73 86)"')}${P('M36 80 L42 80 L40 96 L36 94Z M64 80 L58 80 L60 96 L64 94Z')}</g>`, '#ffd27a'));
  // 15. Beskar Grogu: rebuilt from scratch
  add('grogu', 'Beskar Grogu', 'Rebuilt: a fitted beskar chainmail shirt with a rolled collar and a hem of plates, a little beskar pendant, in the Armorer’s forge with sparks and her anvil.', (b) => {
    const [fg, fd] = LG([[0, '#1a0e08'], [1, '#4a2410']]); let sc = fd + R(0, 0, 100, 100, fg) + `<g ${glow('#ff8a2a', 6)}>${E(78, 70, 16, 10, '#ff8a2a', 'opacity=".55"')}${E(78, 72, 10, 5, '#ffd23f', 'opacity=".8"')}</g>` + P('M66 60 L90 60 L86 66 L70 66Z', '#2a2a30') + R(76, 66, 4, 20, '#2a2a30') + `<g fill="#ffd27a">${[[70, 50], [76, 44], [84, 48], [88, 40], [72, 38]].map(([x, y]) => C(x, y, .6)).join('')}</g>` + `<g fill="#3a2a1e">${R(4, 20, 20, 3)}${R(4, 30, 20, 3)}</g>` + `<g fill="#8a7a6a">${R(6, 14, 3, 6)}${R(12, 16, 4, 4)}${R(18, 24, 3, 6)}</g>`;
    let s = cut(b, '<path d="M4 100 C6 85', sc);
    const [mail, md] = LG([[0, '#e8eef4'], [1, '#8a96a2']], 0, 0, 1, 1);
    const rings = `<defs><pattern id="${pre}cm2" width="2.2" height="1.9" patternUnits="userSpaceOnUse"><path d="M0 1 Q1.1 -.4 2.2 1 M0 1 Q1.1 2.4 2.2 1" fill="none" stroke="#5a6470" stroke-width=".35"/></pattern></defs>`;
    const shirt = md + rings + P('M10 100 C12 86 28 77 50 77 C72 77 88 86 90 100Z', mail) + P('M10 100 C12 86 28 77 50 77 C72 77 88 86 90 100Z', `url(#${pre}cm2)`) + P('M50 77 C72 77 88 86 90 100 L52 100Z', '#000', 'opacity=".15"') + P('M30 80 Q50 73 70 80 L68 85 Q50 78 32 85Z', '#c8d0da') + line('M32 82 Q50 76 68 82', '#fff', .6, 'opacity=".7"') + Array.from({ length: 9 }, (_, i) => P(`M${14 + i * 8} 100 L${16 + i * 8} 94 L${20 + i * 8} 94 L${22 + i * 8} 100Z`, i % 2 ? '#b8c2cc' : '#d4dce4')).join('') + `<g transform="translate(50 88)">${line('M-3 -6 Q0 -4 3 -6', '#8a96a2', .5)}${P('M0 -3 L3 0 L0 4 L-3 0Z', '#eef2f6')}${P('M0 -1.4 L1.2 0 L0 1.8 L-1.2 0Z', '#8a96a2')}</g>`;
    s = s.replace(/<path d="M28 82 C30 72[\s\S]*?<path d="M38 52 L4 42/, shirt + '<path d="M38 52 L4 42');
    return s;
  });
  // 16. Senator Palpatine (approved)
  add('palpatine', 'Senator Palpatine', 'Deep red senatorial robes, in the Galactic Senate.', (b) => recolor(b, { '#16121a': '#6a0e1a', '#1a1622': '#4a0a14', '#050409': '#1a0408' }));
  // 17. Mustafar Anakin: approved; a much richer Mustafar
  add('anakin', 'Mustafar Anakin', 'Scorched robes and burning eyes, with Mustafar in full: lava falls, the river, the mining complex and floating embers.', (b) => top(cut(recolor(b, { '#5a3e26': '#2a1a12' }), '<g class="art-saber"', SC.mustafar()), `<g ${glow('#ffb020', 1.6)}>${E(44.5, 45, 1.6, 1, '#ffb020')}${E(55.5, 45, 1.6, 1, '#ffb020')}</g>`));
  // 18. Full Beskar Mando: brighter beskar and strong glints
  add('din_djarin', 'Full Beskar Mando', 'Every piece in polished beskar, with bright star glints on the helmet and pauldron.', (b) => { const s = recolor(b, { '#8a939e': '#d4dce6', '#9aa3ad': '#e2e8f0', '#6a727a': '#aab4c0', '#3a332c': '#5a5048' }); const star = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" ${glow('#fff', 2)}>${P('M0 -5 L.8 -.8 L5 0 L.8 .8 L0 5 L-.8 .8 L-5 0 L-.8 -.8Z', '#fff')}</g>`; return top(s, P('M38 26 C42 23 46 22 50 22 L50 24 C46 24 43 25 40 27Z', '#fff', 'opacity=".7"') + P('M30 82 C34 78 40 77 44 77 L44 79 C40 79 35 80 31 84Z', '#fff', 'opacity=".5"') + star(41, 27, 1) + star(72, 70, .8) + star(58, 30, .5)); });
  // 19. Black Squadron X-wing (approved) with a new background
  add('x_wing', 'Black Squadron X-wing', 'Poe’s black and gold, over a ringed gas giant.', (b) => reship(recolor(b, { '#d7dce4': '#2a2d33', '#e8ecf2': '#3a3e46', '#9aa3b0': '#1a1c20', '#6d7582': '#121316', '#c43b2e': '#e0a83a' }), space(5, '#6a3a1a', ringed())));
  // 20. Blue Squadron X-wing: bold blue bands, weathering and Scarif
  add('x_wing', 'Blue Squadron X-wing', 'Bold blue bands on wings and nose, scorched and weathered panels, over Scarif with its shield gate.', (b) => { let s = reship(recolor(b, { '#c43b2e': '#2a6ae0', '#d7dce4': '#c8ccd0', '#e8ecf2': '#d8dce0' }), space(17, '#1a4a6a', scarif())); return top(s, `<g fill="#2a6ae0">${R(14, 63, 16, 2.6)}${R(70, 63, 16, 2.6)}${R(47.4, 26, 5.2, 4)}</g>` + `<g fill="#3a3a3a" opacity=".35">${E(30, 66, 3, 1)}${E(66, 68, 4, 1)}${E(50, 50, 2, 3)}</g>`); });
  // 21. Inquisitor TIE (approved) with a new background
  add('tie_fighter', 'Inquisitor TIE', 'Black hull and blood-red wing panels, against a red nebula and a ringed world.', (b) => reship(recolor(b, { '#8a929e': '#1a1c20', '#7a828e': '#141518', '#5d6674': '#8a1a1a', '#2a2f38': '#4a0a0a' }), space(9, '#6a0a14', crimson())));
  // 22. Lando's Falcon: gleaming white with blue trim, clean (no scorch), over Bespin
  add('falcon', 'Lando’s Falcon', 'The Falcon as Lando kept her: polished white hull, clean panels, blue trim and racing stripes, over Bespin.', (b) => { let s = reship(recolor(b, { '#7a7e84': '#f2f4f8', '#8a8e94': '#e8ecf2', '#6a6e74': '#2a6ad0', '#5a5e64': '#3a7ae0', '#3a3e44': '#1a4aa0', '#dedfe1': '#ffffff', '#d7d9db': '#f6f8fa', '#d2d4d6': '#eef2f6', '#a4a6a9': '#d8dde4', '#9a9ea4': '#c8d0dc', '#96999b': '#c0c8d4', '#b0a48e': '#2a6ad0', '#a89a84': '#3a7ae0', '#a8846a': '#1a4aa0' }), space(13, '#6a3a2a', bespinP())); return top(s, `<g fill="#2a6ad0">${R(44.2, 6, 1.6, 16)}${R(54.2, 6, 1.6, 16)}</g><g fill="#ffd27a">${R(46.2, 6, .8, 16)}${R(56.2, 6, .8, 16)}</g>`); });
  // 23. Phoenix Squadron A-wing: the approved new A-wing, in Phoenix orange
  add('a_wing', 'Phoenix Squadron A-wing', 'The new approved A-wing design in Phoenix Squadron orange, with the phoenix mark, over Lothal.', () => { const A6 = root.Art6; if (!A6 || !A6.awing) return ''; let s = A6.awing(); s = recolor(s, { '#d8442e': '#f08a1c', '#b0301e': '#c86a10', '#7a1c10': '#7a3a08', '#ff6a5a': '#ffb84a', '#ff5a4a': '#ffa03a', '#3a7ab8': '#8ab04a', '#08182e': '#1a3a14', '#2a3a8a': '#4a5a2a' }); return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${s}<g transform="translate(50 60)" ${glow('#ffb84a', 1.4)}>${P('M0 -4 C-3 -1 -5 2 -6 5 C-3 3 -1 3 0 1 C1 3 3 3 6 5 C5 2 3 -1 0 -4Z', '#ffd23f')}</g></svg>`; });
  root.Skins11 = { SK };
})(window);

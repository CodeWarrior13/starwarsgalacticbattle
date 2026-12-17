// Skin proposals, round 17: nine new skins on the current card art.
(function (root) {
  const { P, E, C, R, L, shade, SCENES } = root.Art.kit;
  let gid = 0; const pre = "s17" + Math.floor(Math.random() * 1e4).toString(36);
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
  const shipBody = (svg) => { const open = svg.indexOf('>') + 1; const k = svg.indexOf('<path', open); const j = svg.indexOf('<g', open); const at = [k, j].filter((x) => x > 0).sort((a, b) => a - b)[0]; return { head: svg.slice(0, open), rest: svg.slice(at) }; };
  const reship = (svg0, bg) => { const svg = drop(svg0, /<path d="M72 18 A10 10[^>]*\/>|<circle cx="82" cy="18" r="10"[^>]*\/>/g); const o = shipBody(svg); const gone = svg.slice(svg.indexOf('>') + 1, svg.indexOf(o.rest)); const defs = (gone.match(/<defs>[\s\S]*?<\/defs>/g) || []).join(''); return o.head + bg + defs + o.rest; };
  const SK = []; const add = (id, n, d, f) => SK.push({ id, n, d, f });

  // ---------- scenes ----------
  const hoth = () => { const [sky, sd] = LG([[0, '#9cb8d2'], [0.55, '#d6e4f0'], [1, '#f2f7fb']]); let s = sd + R(0, 0, 100, 100, sky);
    s += P('M0 50 L10 38 L20 46 L32 30 L46 44 L58 34 L70 46 L84 32 L100 44 L100 66 L0 66Z', '#b4c8dc') + P('M10 38 L14 42 L18 41 L20 46 L14 44Z M32 30 L36 35 L41 34 L46 44 L38 40Z M84 32 L88 37 L93 36 L100 44 L90 41Z', '#fff', 'opacity=".75"');
    s += P('M0 62 L24 54 L48 60 L72 52 L100 58 L100 100 L0 100Z', '#e2ecf4') + P('M0 76 Q30 68 60 74 T100 70 V100 H0Z', '#f4f8fb');
    // Echo Base hangar door, lit
    s += P('M66 64 L70 54 L94 53 L98 64Z', '#9fb4c6') + R(73, 56.4, 20, 7.6, '#3a4a5a') + R(74, 57.4, 18, 1, '#ffd88a', 'opacity=".8"') + `<g ${glow('#ffd88a', 2)}>${C(76, 60, .6, '#fff2c8')}${C(83, 60, .6, '#fff2c8')}${C(90, 60, .6, '#fff2c8')}</g>`;
    // a tauntaun far off
    s += `<g transform="translate(14 66) scale(.5)" fill="#8a7e70">${E(0, 0, 4, 3)}${P('M2 -2 Q6 -8 8 -6 Q7 -3 4 0Z')}${R(-2.4, 2, 1.2, 5)}${R(1.2, 2, 1.2, 5)}${P('M-4 0 Q-8 2 -9 6 L-7 6 Q-6 3 -3 2Z')}</g>`;
    return s + snowfall(17, 34, .8); };
  // Hoth, round 19: the same mountains, plus Echo Base cut into the ridge (blast doors, lights, a parked
  // snowspeeder), the shield generator, the ion cannon, a radar dish, a detailed tauntaun, and tracks in the snow.
  const hoth2 = () => { const [sky, sd] = LG([[0, '#9cb8d2'], [0.55, '#d6e4f0'], [1, '#f2f7fb']]); let s = sd + R(0, 0, 100, 100, sky);
    s += P('M0 50 L10 38 L20 46 L32 30 L46 44 L58 34 L70 46 L84 32 L100 44 L100 66 L0 66Z', '#b4c8dc') + P('M10 38 L14 42 L18 41 L20 46 L14 44Z M32 30 L36 35 L41 34 L46 44 L38 40Z M84 32 L88 37 L93 36 L100 44 L90 41Z', '#fff', 'opacity=".75"');
    s += line('M20 46 L26 52 L24 58 M58 34 L60 44 L56 52 M70 46 L74 54', '#9ab0c6', 0.5, 'opacity=".7"');
    // ion cannon (big sphere on its base) and the shield generator dish, far off
    s += `<g opacity=".85">${R(4, 52, 6, 6, '#8a9aa8')}${C(7, 50, 4, '#a8b8c6')}${C(6, 49, 1.4, '#c8d6e2')}${R(6.4, 44, 1.2, 3, '#6a7a88')}</g>`;
    s += `<g transform="translate(34 56)" opacity=".85">${R(-1, -6, 2, 6, '#7a8a98')}${P('M-6 -6 Q0 -12 6 -6Z', '#c8d4de')}${line('M0 -6 V-11', '#6a7a88', 0.4)}</g>`;
    s += P('M0 62 L24 54 L48 60 L72 52 L100 58 L100 100 L0 100Z', '#e2ecf4') + P('M0 76 Q30 68 60 74 T100 70 V100 H0Z', '#f4f8fb');
    // Echo Base: hangar cut into the ridge, open blast doors, landing lights, a snowspeeder
    s += P('M60 66 L64 52 L98 50 L100 66Z', '#9fb4c6') + P('M64 52 L98 50 L98 52.4 L64.6 54Z', '#c8d6e2');
    s += R(68, 55, 26, 10, '#26323e') + R(68, 55, 26, 2.2, '#5a6a7a') + R(68, 63, 26, 2, '#5a6a7a') + R(69, 57.4, 24, 5.4, '#3a4a5a') + R(69.6, 58, 22.8, 1, '#ffd88a', 'opacity=".75"') + line('M74 57.4 V62.8 M80 57.4 V62.8 M86 57.4 V62.8', '#26323e', 0.4);
    s += `<g style="filter:drop-shadow(0 0 1.4px #ffd88a)">${[70, 76, 82, 88, 93].map((x) => C(x, 66.6, 0.5, '#fff2c8')).join('')}</g>`;
    s += `<g transform="translate(80 61.4) scale(.8)">${P('M-6 0 L4 -1.4 L7 0 L4 1.4Z', '#e8ecf0')}${P('M-4 -1 L-6 -3 L-2 -1Z M-4 1 L-6 3 L-2 1Z', '#c8ccd0')}${R(1, -0.6, 2.4, 1.2, '#3a4a5a')}${line('M-6 0 L-8 0', '#e8742a', 0.6)}</g>`;
    s += `<g transform="translate(97 49)">${line('M0 0 V-6', '#6a7a88', 0.5)}${P('M-3 -6 Q0 -9 3 -6Z', '#c8d4de')}</g>`;
    // a detailed tauntaun with its saddle, reins and breath in the cold
    s += `<g transform="translate(16 70) scale(1.15)">${P('M-1 0 C-6 1 -9 4 -12 3 C-9 1 -7 -2 -2 -3Z', '#b8aa98')}${E(0, -2, 4.6, 4, '#d8ccb8')}${P('M2.4 -4.6 C4.6 -8 4.4 -11 6.4 -12 C8.6 -12.6 10.4 -11 10 -9.4 C9 -9 7.6 -8.4 6.4 -6.4 L4 -2Z', '#d8ccb8')}${P('M6.6 -12 C5 -14.4 3.4 -14 2.6 -12.4 C3.8 -13 4.8 -12.6 5.4 -11.4Z', '#8a7a64')}${P('M8.6 -12.2 C10 -14.8 12 -14.6 12.6 -13 C11.4 -13.6 10.4 -13 9.6 -11.6Z', '#8a7a64')}${C(8.4, -10.6, 0.5, '#1a1a1a')}${E(10.2, -9.4, 0.9, 0.5, '#a89880')}${R(-2.6, 1.4, 1.6, 6, '#c8bca8', 'rx=".6"')}${R(1.4, 1.4, 1.6, 6, '#b8aa98', 'rx=".6"')}${P('M-3.4 7.4 h3 l-0.6 1 h-2.6Z M0.6 7.4 h3 l-0.6 1 h-2.6Z', '#6a5a48')}${R(-2.4, -6.4, 5, 2.6, '#7a4a2a', 'rx=".8"')}${R(-2.4, -6.4, 5, 0.8, '#a06a3a', 'rx=".4"')}${line('M2.6 -5.4 L8.6 -9.6', '#4a2a1a', 0.35)}${line('M-1 -3.6 V0.6', '#4a2a1a', 0.4)}${E(13.4, -10, 1.8, 0.8, '#fff', 'opacity=".6"')}${line('M-2 -1 q1 1.4 2 0 M0 -0.4 q1 1.4 2 0', '#c8bca8', 0.3)}</g>`;
    s += line('M2 86 Q20 82 40 86', '#c8d6e2', 0.8, 'stroke-dasharray="1.6 1.6" opacity=".8"');
    return s + snowfall(17, 34, .8); };
  const cloudCity = () => { const [sky, sd] = LG([[0, '#f4b07a'], [0.5, '#f6c896'], [1, '#fbe2c0']]); let s = sd + R(0, 0, 100, 100, sky);
    const bank = (x, y, w, c, o) => `<g fill="${c}" opacity="${o}">${E(x, y, w, w * .22)}${[-.6, -.2, .2, .6].map((k, i) => C((x + w * k).toFixed(1), (y - w * .12 - (i % 2) * w * .06).toFixed(1), (w * .22).toFixed(1))).join('')}</g>`;
    s += bank(18, 30, 22, '#fff0dc', .8) + bank(80, 22, 18, '#ffe6c8', .7) + bank(60, 44, 26, '#ffdcb4', .6);
    // the city: a wide disc on a stalk, with towers
    s += `<g transform="translate(80 70)">${R(-2, 0, 4, 30, '#c8b8a8')}${E(0, 0, 22, 4, '#e8dccc')}${E(0, -1, 18, 3, '#f6eee2')}${[-14, -8, -2, 5, 11].map((x, i) => R(x, -4 - (i % 3) * 5, 3, 4 + (i % 3) * 5, '#f0e6d8', 'rx=".6"') + R(x + .8, -3 - (i % 3) * 5, 1.4, 1, '#c8a888')).join('')}${line('M-20 1 H20', '#c8b8a8', .5)}</g>`;
    s += `<g transform="translate(6 82)" opacity=".6">${E(0, 0, 10, 2, '#e8dccc')}${R(-1, 0, 2, 20, '#c8b8a8')}${R(-4, -6, 2.4, 6, '#f0e6d8')}${R(1, -9, 2.4, 9, '#f0e6d8')}</g>`;
    // a cloud car
    s += `<g transform="translate(34 18) scale(.7)">${E(-3, 0, 3, 2, '#c84a2a')}${E(3, 0, 3, 2, '#c84a2a')}${R(-1, -.6, 2, 1.2, '#5a5a5a')}</g>`;
    return s + bank(30, 92, 34, '#fff4e4', .9) + bank(90, 96, 26, '#fff4e4', .9); };
  const throne = () => { const [w, wd] = LG([[0, '#6a4a2a'], [1, '#3a2614']]); let s = wd + R(0, 0, 100, 100, w);
    // three tall windows onto Theed
    const win = (x) => { const [g, gd] = LG([[0, '#9ad0f0'], [0.6, '#d8eef8'], [1, '#a8c890']]); return gd + P(`M${x} 90 L${x} 18 Q${x + 9} 4 ${x + 18} 18 L${x + 18} 90Z`, g) + P(`M${x + 2} 72 Q${x + 9} 66 ${x + 16} 72 L${x + 16} 90 L${x + 2} 90Z`, '#7aa860') + E(x + 9, 64, 3, 6, '#e8e0c8') + C(x + 9, 57, 3, '#7ab0a0') + line(`M${x + 9} 18 V90 M${x} 44 H${x + 18}`, '#c8a060', .8) + P(`M${x} 90 L${x} 18 Q${x + 9} 4 ${x + 18} 18 L${x + 18} 90`, 'none', 'stroke="#d8b060" stroke-width="1.6"'); };
    s += win(-4) + win(41) + win(86);
    s += R(0, 88, 100, 12, '#2a1a0c') + line('M0 88 H100', '#d8b060', .8);
    return s; };
  const lothalGrass = () => { const [sky, sd] = LG([[0, '#6ab0e0'], [0.6, '#b8e0f0'], [1, '#e8f0d0']]); let s = sd + R(0, 0, 100, 100, sky);
    s += C(80, 16, 5, '#f0f0e8', 'opacity=".85"') + C(88, 26, 2.6, '#e8e8e0', 'opacity=".7"');
    s += P('M0 56 Q20 48 40 54 T80 50 T100 52 V100 H0Z', '#a8b84a') + P('M0 64 Q30 58 60 64 T100 60 V100 H0Z', '#8aa03a');
    // rock spires of Lothal
    s += P('M10 56 L12 40 Q14 36 16 40 L18 56Z', '#9a8a70') + P('M86 52 L88 34 Q91 30 93 34 L95 52Z', '#8a7a62');
    const r = rnd(9); for (let i = 0; i < 40; i++) { const x = r() * 100, y = 66 + r() * 34; s += line(`M${x.toFixed(1)} ${y.toFixed(1)} q${(r() * 2 - 1).toFixed(1)} -4 ${(r() * 3 - 1).toFixed(1)} -6`, i % 2 ? '#c8d060' : '#6a8a2a', .6); }
    // the Ghost far off
    s += `<g transform="translate(30 24) scale(.6)" fill="#8a8a7a">${P('M-8 0 Q0 -5 8 0 L6 2 L-6 2Z')}${R(-2, -3, 4, 2)}${C(8, 0, 1, '#ffb84a')}</g>`;
    return s; };
  const utapau = () => { const [sky, sd] = LG([[0, '#d8c8a0'], [1, '#a89068']]); let s = sd + R(0, 0, 100, 100, sky);
    const layer = (y, c, k) => P(`M0 ${y} Q20 ${y - 4 * k} 40 ${y} T80 ${y} T100 ${y - 2} V100 H0Z`, c);
    s += layer(30, '#b89a6a', 1) + layer(46, '#a08458', 1.4) + layer(62, '#8a6e48', 1) + layer(80, '#6e5438', 1.2);
    // cliff homes with warm windows, a hanging bridge
    for (const [x, y] of [[10, 40], [24, 52], [78, 38], [90, 56], [16, 70], [86, 74]]) s += E(x, y, 3.2, 2.2, '#4a3420') + `<g ${glow('#ffc86a', 1.6)}>${E(x, y + .4, 1.8, 1, '#ffd88a')}</g>`;
    s += line('M0 36 Q22 42 44 34', '#5a4028', .6) + line('M66 44 Q84 50 100 42', '#5a4028', .6);
    // a varactyl on a ledge
    s += `<g transform="translate(70 58) scale(.55)" fill="#4a6a5a">${E(0, 0, 5, 2.4)}${P('M4 -1 Q9 -9 12 -7 Q10 -5 7 0Z')}${P('M-4 0 Q-10 2 -12 -2')}${R(-3, 1.6, 1.2, 4)}${R(2, 1.6, 1.2, 4)}${P('M10 -8 L11 -11 L12 -8Z', '#c84a2a')}</g>`;
    return s; };
  // Utapau, deep in a sinkhole: the far wall in haze, stacked rock strata with texture, carved homes with
  // doorways, balconies and warm lights, rope bridges, a landing platform on stilts, a varactyl on a ledge,
  // flying dactillions, and the sky at the top of the hole.
  // Lothal: tall wind-blown grass, layered rock spires, Capital City far off with its factory smoke,
  // the Ghost flying over, two moons, and a loth-cat in the grass.
  const starbird = (x, y, k, c = '#c8402a') => `<g transform="translate(${x} ${y}) scale(${k})">${P('M0 -6 C1 -3 2 -1.6 4.6 -0.6 C2.6 0.2 1.4 1.6 0.8 4.6 L0 6 L-0.8 4.6 C-1.4 1.6 -2.6 0.2 -4.6 -0.6 C-2 -1.6 -1 -3 0 -6Z', c)}${P('M-4.6 -0.6 L-7 -2.4 L-3.4 -1.4Z M4.6 -0.6 L7 -2.4 L3.4 -1.4Z', c)}${C(0, 0, 1.3, 'none', 'stroke="' + c + '" stroke-width=".5"')}</g>`;
  const lothal2 = () => { const [sky, sd] = LG([[0, '#4a98d8'], [0.5, '#a8d8f0'], [1, '#f0ecd0']]); let s = sd + R(0, 0, 100, 100, sky);
    s += C(82, 14, 5.4, '#eeeee6', 'opacity=".9"') + C(80.4, 12.8, 1.2, '#d8d8d0') + C(83.6, 16, 0.9, '#d8d8d0') + C(91, 25, 2.6, '#e4e4dc', 'opacity=".75"');
    s += `<g fill="#fff" opacity=".8">${E(20, 14, 14, 2.6)}${C(14, 12, 3.4)}${C(21, 11, 4.4)}${C(27, 12.4, 3)}</g><g fill="#fff" opacity=".55">${E(56, 22, 10, 1.8)}${C(53, 20.6, 2.6)}${C(58, 20.2, 3)}</g>`;
    // far plains and Capital City with the factory towers and smoke
    s += P('M0 52 Q30 48 60 50 T100 49 V60 H0Z', '#c8c890', 'opacity=".8"');
    s += `<g opacity=".7">${[[58, 6], [62, 9], [65, 5], [69, 11], [72, 7]].map(([x, h]) => R(x, 50 - h, 2.4, h, '#8a8a8e')).join('')}${R(66, 36, 1.6, 4, '#6a6a6e')}${E(67, 33, 3, 2.4, '#b8b8b0', 'opacity=".6"')}${E(69, 29, 4, 3, '#c8c8c0', 'opacity=".45"')}</g>`;
    s += P('M0 56 Q20 48 40 54 T80 50 T100 52 V100 H0Z', '#a8b84a') + P('M0 64 Q30 58 60 64 T100 60 V100 H0Z', '#8aa03a');
    // layered rock spires with ledges and shadow
    const spire = (x, b, h, w) => P(`M${x - w} ${b} L${x - w * 0.7} ${b - h * 0.6} Q${x - w * 0.4} ${b - h} ${x} ${b - h} Q${x + w * 0.5} ${b - h} ${x + w * 0.7} ${b - h * 0.55} L${x + w} ${b}Z`, '#a08c70') + P(`M${x} ${b - h} Q${x + w * 0.5} ${b - h} ${x + w * 0.7} ${b - h * 0.55} L${x + w} ${b} L${x + w * 0.2} ${b}Z`, '#000', 'opacity=".18"') + [0.3, 0.55, 0.78].map((t) => line(`M${x - w * (0.95 - t * 0.3)} ${(b - h * t).toFixed(1)} H${x + w * (0.95 - t * 0.3)}`, '#7a6a52', 0.4)).join('');
    s += spire(12, 58, 20, 4) + spire(22, 56, 10, 2.6) + spire(88, 56, 24, 4.4) + spire(78, 54, 9, 2.2);
    // the Ghost, flying over with engine glow
    s += `<g transform="translate(64 22) rotate(-8) scale(.8)">${P('M-10 0 Q-2 -6 9 -1.6 L10 0.6 L-8 2.4Z', '#9a9a8a')}${P('M-2 -3.4 L3 -3.6 L4 -1.6 L-2 -1.4Z', '#7a7a6c')}${E(6, -1, 2, 1, '#3a4a5a')}${R(-11, -1.2, 2.4, 2.8, '#7a7a6c')}<g style="filter:drop-shadow(0 0 1.4px #ff9a4a)">${C(-11.4, -0.2, 0.7, '#ffcf8a')}${C(-11.4, 1.2, 0.7, '#ffcf8a')}</g>${line('M-6 0.6 H6', '#c84a2a', 0.5)}</g>`;
    // grass: dense, swaying strokes in two tones, plus seed heads
    const r = rnd(9); for (let i = 0; i < 110; i++) { const x = r() * 100, y = 58 + r() * 42, h = 3 + r() * 5; s += line(`M${x.toFixed(1)} ${y.toFixed(1)} q${(r() * 2 - 1).toFixed(1)} -${(h * 0.6).toFixed(1)} ${(r() * 3 - 0.6).toFixed(1)} -${h.toFixed(1)}`, i % 3 === 0 ? '#e0e070' : i % 3 === 1 ? '#6a8a2a' : '#b8c850', 0.5); if (i % 7 === 0) s += E((x + 1.2).toFixed(1), (y - h).toFixed(1), 0.4, 1, '#e8d8a0'); }
    // a loth-cat peeking out
    s += `<g transform="translate(90 72)">${E(0, 0, 3, 2.2, '#e8c088')}${P('M-2.4 -1.2 L-3.6 -4.4 L-1 -2Z M2.4 -1.2 L3.6 -4.4 L1 -2Z', '#e8c088')}${P('M-3 -3.4 L-3.6 -4.4 L-2.6 -3.6Z', '#5a4a3a')}${E(-1, -0.4, 0.8, 0.9, '#2a4a2a')}${E(1, -0.4, 0.8, 0.9, '#2a4a2a')}${C(-0.8, -0.6, 0.25, '#fff')}${C(1.2, -0.6, 0.25, '#fff')}${line('M-0.6 1.2 L0 1.6 L0.6 1.2', '#8a5a3a', 0.3)}</g>`;
    return s; };
  const utapau2 = () => { const [sky, sd] = LG([[0, '#f0e2c0'], [0.3, '#d8c49a'], [1, '#8a7050']]); let s = sd + R(0, 0, 100, 100, sky);
    // the sinkhole mouth: a pale sky disc at the top, with the rim of the hole
    s += E(52, -4, 46, 14, '#fff4dc', 'opacity=".9"') + P('M0 10 Q26 4 52 9 T100 8 V16 Q74 12 52 15 T0 16Z', '#b89a6a');
    // far wall in haze with tiny lit homes
    s += P('M0 16 Q50 12 100 16 V52 H0Z', '#c8b088', 'opacity=".75"');
    const fr = rnd(5); for (let i = 0; i < 34; i++) { const x = fr() * 100, y = 18 + fr() * 30; s += E(x.toFixed(1), y.toFixed(1), 0.9, 0.6, '#6a5236', 'opacity=".55"') + (i % 3 ? '' : C(x.toFixed(1), (y + 0.1).toFixed(1), 0.35, '#ffd88a', 'opacity=".8"')); }
    for (let y = 20; y < 52; y += 3.4) s += line(`M0 ${y} Q50 ${y - 1.4} 100 ${y}`, '#b09670', 0.3, 'opacity=".5"');
    // the rock strata coming forward, each with ledges, cracks and texture
    const layer = (y, c, hi, k) => { let t = P(`M0 ${y} Q20 ${y - 4 * k} 40 ${y} T80 ${y} T100 ${y - 2} V100 H0Z`, c) + line(`M0 ${y} Q20 ${y - 4 * k} 40 ${y} T80 ${y} T100 ${y - 2}`, hi, 0.8); const r = rnd(Math.round(y * 7)); for (let i = 0; i < 14; i++) { const x = r() * 100; t += line(`M${x.toFixed(1)} ${(y + 2 + r() * 8).toFixed(1)} l${(r() * 3 - 1.5).toFixed(1)} ${(1 + r() * 3).toFixed(1)}`, '#000', 0.3, 'opacity=".18"'); } return t; };
    s += layer(36, '#b09468', '#d8bc8a', 1) + layer(50, '#9a7e56', '#c4a878', 1.4) + layer(64, '#846842', '#b09060', 1) + layer(80, '#6a5034', '#9a7a50', 1.2);
    // carved homes: doorway, window, a little balcony and warm light
    const home = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${P('M-4 2 L-4 -2 Q0 -6 4 -2 L4 2Z', '#3a2816')}${P('M-2.4 2 L-2.4 -1 Q0 -3.4 2.4 -1 L2.4 2Z', '#ffcf7a')}<g style="filter:drop-shadow(0 0 1.4px #ffb84a)">${E(0, 0.6, 1.6, 1, '#ffe2a0')}</g>${R(-5, 2, 10, 0.9, '#5a4028')}${line('M-5 2 V3.6 M5 2 V3.6', '#5a4028', 0.4)}${C(6.4, -1.2, 1, '#2a1c10')}</g>`;
    for (const [x, y, k] of [[8, 40, 0.9], [22, 46, 0.8], [36, 38, 0.7], [70, 36, 0.8], [84, 44, 0.9], [96, 38, 0.7], [12, 56, 1], [30, 60, 0.9], [74, 54, 1], [92, 60, 1], [6, 72, 1.1], [88, 76, 1.2]]) s += home(x, y, k);
    // rope bridges with planks
    const bridge = (x1, y1, x2, y2, sag) => { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + sag; let t = line(`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`, '#4a3420', 0.7) + line(`M${x1} ${y1 - 2} Q${mx} ${my - 2} ${x2} ${y2 - 2}`, '#5a4028', 0.3); for (let i = 1; i < 10; i++) { const t2 = i / 10; const x = (1 - t2) ** 2 * x1 + 2 * (1 - t2) * t2 * mx + t2 * t2 * x2; const y = (1 - t2) ** 2 * y1 + 2 * (1 - t2) * t2 * my + t2 * t2 * y2; t += line(`M${x.toFixed(1)} ${(y - 2).toFixed(1)} V${(y + 0.2).toFixed(1)}`, '#5a4028', 0.3); } return t; };
    s += bridge(0, 34, 30, 37, 3) + bridge(62, 40, 100, 34, 4) + bridge(14, 52, 34, 58, 2);
    // a landing platform on stilts with a small shuttle (right)
    s += R(68, 66, 26, 2, '#a8a8a0') + R(68, 68, 26, 0.8, '#6a6a62') + line('M72 68 L74 80 M90 68 L88 80 M81 68 V80', '#5a5a52', 0.7) + `<g style="filter:drop-shadow(0 0 1px #ff8a4a)">${C(69, 66, 0.4, '#ff8a4a')}${C(93, 66, 0.4, '#ff8a4a')}</g>`;
    s += `<g transform="translate(84 63.4)">${E(0, 0, 5, 1.6, '#c8ccd0')}${E(0, -0.8, 2.6, 1.2, '#8a9aa8')}${P('M-5 0 L-8 1.4 L-5 1.2Z M5 0 L8 1.4 L5 1.2Z', '#a8acb4')}</g>`;
    // a varactyl on a ledge, with reins
    s += `<g transform="translate(16 65) scale(.6)">${E(0, 0, 5.4, 2.6, '#4a7a6a')}${P('M4 -1 Q9 -10 12.4 -8 Q10.6 -5.6 7.4 0Z', '#4a7a6a')}${P('M-4.6 0 Q-12 3 -15 -1 Q-11 1 -5 -1.6Z', '#3a6a5a')}${R(-3, 1.6, 1.4, 4.4, '#3a6a5a')}${R(2.2, 1.6, 1.4, 4.4, '#3a6a5a')}${P('M10 -9 L11.2 -12.6 L12.6 -9Z M8 -7 L8.6 -10 L9.8 -7.4Z', '#d8642a')}${C(11.6, -7.8, 0.4, '#1a1a1a')}${line('M11 -7 Q6 -4 2 -2', '#6a4a2a', 0.3)}${E(1, -2.4, 2, 0.9, '#7a5a3a')}</g>`;
    // dactillions gliding in the shaft
    s += [[30, 24, 1], [44, 30, 0.7], [64, 22, 0.8]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})">${P('M-5 0 Q-2.4 -2 0 0 Q2.4 -2 5 0 Q2.4 -1 0 0.8 Q-2.4 -1 -5 0Z', '#6a4a3a')}${C(0, 0.6, 0.5, '#5a3a2a')}</g>`).join('');
    // dust in the air
    const dr = rnd(13); for (let i = 0; i < 16; i++) s += C((dr() * 100).toFixed(1), (20 + dr() * 70).toFixed(1), (0.2 + dr() * 0.3).toFixed(2), '#fff4dc', `opacity="${(0.3 + dr() * 0.4).toFixed(2)}"`);
    return s; };
  const bogano = () => { const [sky, sd] = LG([[0, '#6ab4f0'], [0.7, '#c8e8fa'], [1, '#e8f6fc']]); let s = sd + R(0, 0, 100, 100, sky);
    s += E(24, 20, 16, 4, '#fff', 'opacity=".85"') + E(70, 12, 12, 3, '#fff', 'opacity=".7"');
    s += P('M0 60 Q18 40 34 50 T70 44 T100 52 V100 H0Z', '#7ab84a') + P('M0 72 Q30 60 60 70 T100 66 V100 H0Z', '#5aa03a');
    // the Zeffo vault on its mesa
    s += P('M64 46 L68 30 L84 30 L88 46Z', '#8a9a7a') + P('M70 30 L76 18 L82 30Z', '#d8dcd0') + R(74, 36, 4, 6, '#2a3a2a');
    // a bogling peeking
    s += `<g transform="translate(16 70)">${E(0, 0, 3, 2.4, '#8a7a5a')}${C(-1, -.6, .5, '#1a1a1a')}${C(1, -.6, .5, '#1a1a1a')}${P('M-2.6 -1.6 L-4 -3.6 L-1.6 -2.2Z M2.6 -1.6 L4 -3.6 L1.6 -2.2Z', '#8a7a5a')}</g>`;
    return s; };
  // Bogano: big blue sky with layered clouds, far mountains, rolling hills with grass, rocks and wildflowers,
  // the Zeffo vault on its mesa, the Mantis parked on the ridge, and a bogling in the grass.
  const bogano2 = () => { const [sky, sd] = LG([[0, '#3e8ee0'], [0.55, '#9ccff4'], [1, '#e2f4fc']]); let s = sd + R(0, 0, 100, 100, sky);
    const cl = (x, y, w, o) => `<g fill="#fff" opacity="${o}">${E(x, y, w, w * 0.2)}${C(x - w * 0.4, y - w * 0.08, w * 0.22)}${C(x - w * 0.05, y - w * 0.18, w * 0.3)}${C(x + w * 0.35, y - w * 0.08, w * 0.2)}</g><path d="M${x - w} ${y + w * 0.1} H${x + w}" stroke="#c8e0f4" stroke-width=".6" opacity="${o * 0.6}"/>`;
    s += cl(22, 18, 16, 0.9) + cl(74, 10, 12, 0.75) + cl(92, 28, 9, 0.6) + cl(48, 30, 8, 0.5);
    s += P('M0 50 L10 40 L18 44 L28 34 L40 44 L52 38 L62 44 L74 32 L86 42 L100 36 V56 H0Z', '#7aa0b8', 'opacity=".55"') + P('M28 34 L31 38 L34 37 L36 41 L30 39Z M74 32 L77 36 L80 35 L82 39 L76 37Z', '#fff', 'opacity=".55"');
    s += P('M0 58 Q18 42 34 52 T70 46 T100 54 V100 H0Z', '#6aac48') + P('M0 58 Q18 42 34 52 T70 46 T100 54', 'none', 'stroke="#8ccc5a" stroke-width=".8"');
    // the Zeffo vault on its mesa, with steps and the glowing door
    s += P('M62 48 L66 30 L86 30 L90 48Z', '#8a9a7a') + P('M66 30 L86 30 L84 34 L68 34Z', '#a8b896') + P('M70 30 L76 16 L82 30Z', '#d8dcd0') + P('M76 16 L82 30 L78 30Z', '#b8bcb0') + R(73.6, 37, 4.8, 7, '#1e2a1e') + R(74.4, 38, 3.2, 6, '#5ae0c8', 'opacity=".35"') + [44, 45.6, 47.2].map((y, i) => R(70 - i * 1.4, y, 12 + i * 2.8, 1.2, '#7a8a6a')).join('') + line('M66 38 H70 M82 38 H86', '#6a7a5a', 0.5);
    // the Mantis on the ridge
    s += `<g transform="translate(28 47) scale(.9)">${P('M-8 0 L6 -2 L10 0 L6 2 L-8 1.4Z', '#c8ccc4')}${P('M-2 -1.6 L2 -5 L4 -1.8Z', '#a8aca4')}${R(-9, -0.6, 2, 1.6, '#5a6a7a')}${C(7.6, 0, 0.6, '#3a4a5a')}${line('M-4 1.4 L-5 3.6 M3 1.6 L4 3.6', '#6a6e66', 0.4)}</g>`;
    s += P('M0 68 Q30 58 60 66 T100 62 V100 H0Z', '#4e9434');
    // rocks, grass tufts and wildflowers
    s += P('M4 70 Q8 64 14 66 L16 72Z', '#8a8a7a') + P('M5 70 Q8 66 12 66.6', 'none', 'stroke="#aaa898" stroke-width=".5"') + P('M86 66 Q90 61 96 63 L98 68Z', '#7a7a6a');
    const gr = rnd(23); for (let i = 0; i < 60; i++) { const x = gr() * 100, y = 62 + gr() * 38; s += line(`M${x.toFixed(1)} ${y.toFixed(1)} q${(gr() * 1.6 - 0.8).toFixed(1)} -2.4 ${(gr() * 2 - 0.6).toFixed(1)} -3.6`, i % 3 ? '#3a7a28' : '#8ccc5a', 0.5); }
    for (let i = 0; i < 14; i++) { const x = gr() * 100, y = 66 + gr() * 30; s += C(x.toFixed(1), y.toFixed(1), 0.6, ['#f0e060', '#f6f6f6', '#e88ac8'][i % 3]); }
    // a bogling peeking out of the grass
    s += `<g transform="translate(12 78)">${E(0, 0, 3.4, 2.6, '#8a7a5a')}${C(-1.2, -0.6, 0.7, '#1a1a1a')}${C(1.2, -0.6, 0.7, '#1a1a1a')}${C(-1, -0.8, 0.2, '#fff')}${C(1.4, -0.8, 0.2, '#fff')}${P('M-2.8 -1.6 L-4.8 -4 L-1.6 -2.4Z M2.8 -1.6 L4.8 -4 L1.6 -2.4Z', '#8a7a5a')}${E(0, 1, 1, 0.5, '#5a4a3a')}</g>`;
    return s; };
  const dqar = () => { const [sky, sd] = LG([[0, '#7ab0c8'], [1, '#d8ecd8']]); let s = sd + R(0, 0, 100, 100, sky);
    s += P('M0 56 Q14 34 28 50 Q40 30 56 48 Q70 32 84 46 Q92 38 100 44 V100 H0Z', '#3a6a3a') + P('M0 70 Q20 58 40 66 T80 62 T100 64 V100 H0Z', '#2a5a2a');
    // the Resistance base: a landing pad, a hangar, X-wings parked
    s += R(0, 70, 100, 30, '#5a6a5a') + R(0, 70, 100, 1.4, '#8a9a8a');
    const xw = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" fill="#c8ccd0">${R(-1, -8, 2, 12)}${P('M-1 0 L-9 -4 L-9 -2.4 L-1 2Z M1 0 L9 -4 L9 -2.4 L1 2Z')}${R(-2, -1, 4, 2.4, '#c84a2a')}</g>`;
    s += xw(10, 70, .9) + xw(90, 72, .8) + xw(26, 66, .55);
    s += `<g ${glow('#ffd88a', 1.6)}>${C(4, 74, .5, '#ffe8a0')}${C(96, 74, .5, '#ffe8a0')}</g>`;
    return s; };
  const dune = () => { const [sky, sd] = LG([[0, '#f0d8a0'], [0.5, '#f8e8c0'], [1, '#fff4dc']]); let s = sd + R(0, 0, 100, 100, sky);
    s += C(22, 14, 5, '#fffbe8') + C(34, 20, 3.6, '#fff4d0');
    s += P('M0 58 Q20 50 40 56 T80 52 T100 56 V100 H0Z', '#e8c088') + P('M0 66 Q30 58 60 66 T100 62 V100 H0Z', '#d8a868');
    // the Pit of Carkoon far below, and the striped awning overhead
    s += E(78, 64, 8, 1.6, '#8a5a30') + E(78, 64, 4, .8, '#5a3018');
    for (let i = 0; i < 10; i++) s += P(`M${i * 10} 0 L${i * 10 + 10} 0 L${i * 10 + 10} 10 Q${i * 10 + 5} 13 ${i * 10} 10Z`, i % 2 ? '#c84a2a' : '#e8d8b8');
    // the barge rail and deck
    s += R(0, 78, 100, 22, '#7a5230') + line('M0 78 H100', '#a87a48', 1.4) + Array.from({ length: 9 }, (_, i) => line(`M${i * 12 + 4} 78 V100`, '#5a3a1e', .6)).join('');
    return s; };
  const yavin = () => { let s = R(0, 0, 100, 100, '#04060e') + stars(27, 60);
    const [ds, dd] = RG([[0, '#c8ccd4'], [0.7, '#7a8088'], [1, '#2a2e36']], .35, .3, .8);
    s += dd + `<g transform="translate(80 20)">${C(0, 0, 14, ds)}${line('M-14 0 H14', '#3a3e46', .8)}${C(-5, -5, 3.4, '#5a6068')}${C(-5, -5, 1.6, '#2a2e36')}</g>`;
    const [gp, gd] = RG([[0, '#f0c080'], [0.6, '#c06a2a'], [1, '#3a1408']], .35, .3, .8);
    s += gd + `<g transform="translate(12 86)">${C(0, 0, 20, gp)}${[-10, -4, 3, 9].map((y, i) => line(`M-19 ${y} Q0 ${y - 2} 19 ${y}`, i % 2 ? '#a0501a' : '#f0a860', 1.2, 'opacity=".55"')).join('')}</g>`;
    s += `<g ${glow('#ff4a2a', 2)}>${line('M60 34 L70 28', '#ff5a3a', .7)}${line('M64 40 L74 34', '#ff5a3a', .7)}</g>`;
    return s; };

  // ---------- skins ----------
  add('han_solo', 'Echo Base Han', 'Quilted Hoth parka with a fur-lined hood, pockets, zip and binocular strap, blaster in his gloved hand, a tauntaun and Echo Base behind him.', (b) => {
    let s = cut(b, '<path d="M22 108', hoth2());
    // the old vest and shirt come out; the blaster comes out too and goes back in his hand
    s = drop(s, /<path d="M22 108 C22\.4 88[^>]*\/>|<path d="M50 64 L57 61\.2[^>]*\/>|<path d="M31 67 Q34\.6 62\.4[^>]*\/>|<path d="M69 67 Q65\.4 62\.4[^>]*\/>|<path d="M44\.6 57\.6 L50 64[^>]*\/>|<path d="M46\.4 62\.4 L50 70[^>]*\/>/g);
    s = s.replace(/<g transform="translate\(64 92\) rotate\(-32\)">[\s\S]*?<\/g>/, '');
    const id = pre + (++gid);
    const [pk, pkd] = LG([[0, '#4a6088'], [0.5, '#34486c'], [1, '#1e2a44']], 0, 0, 1, 1);
    let parka = pkd + `<defs><pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="none"/><path d="M0 0 H6 M0 0 V6" stroke="#1a2438" stroke-width=".5" opacity=".7"/></pattern></defs>`;
    const body = 'M18 108 C18 88 22 74 30 67 Q35 62 44 61 L50 63 L56 61 Q65 62 70 67 C78 74 82 88 82 108Z';
    parka += P(body, pk) + P(body, `url(#${id})`) + P('M50 63 L56 61 Q65 62 70 67 C78 74 82 88 82 108 L50 108Z', '#000', 'opacity=".12"');
    // zip, pockets with flaps and snaps, chest tab and the binocular strap
    parka += line('M50 64 V100', '#1a2438', 1) + Array.from({ length: 14 }, (_, i) => line(`M49.2 ${66 + i * 2.4} H50.8`, '#9aa8bc', 0.35)).join('') + R(49, 66, 2, 2.6, '#9aa8bc', 'rx=".4"');
    for (const x of [32, 58]) parka += R(x, 76, 10, 9, '#2a3a58', 'rx="1"') + P(`M${x - 0.4} 75 H${x + 10.4} L${x + 9.6} 79 H${x + 0.4}Z`, '#3a4e74') + C(x + 5, 77.6, 0.7, '#b8c4d4');
    parka += R(30, 90, 12, 8, '#2a3a58', 'rx="1"') + R(58, 90, 12, 8, '#2a3a58', 'rx="1"') + line('M30 92 H42 M58 92 H70', '#3a4e74', 0.6);
    parka += P('M36 64 L68 100 L65.6 101.6 L33.6 65.6Z', '#6a4a2a') + R(55, 84, 3, 4, '#a8a8a0', 'rx=".5" transform="rotate(42 56.5 86)"');
    parka += P('M30 67 Q35 62 44 61 L46 66 Q38 68 32 74Z', '#e8dcc4', 'opacity=".55"');
    // gloved hand holding the DL-44 low at his side
    const gun = `<g transform="translate(68 92) rotate(-24)">${R(-2, -2.5, 20, 5, '#1c1d21', 'rx="1.5"')}${R(14, -1.4, 10, 2.8, '#1c1d21')}${R(22, -1.8, 3, 3.6, '#2a2d33')}${R(4, -5.2, 8, 2.6, '#3a3d45', 'rx="1"')}${C(6, -3.9, 0.8, '#6a7a88')}${R(1, 2, 4.5, 9, '#3a2a1c', 'rx="1.2"', 'transform="rotate(12)"')}${line('M3 3 V9', '#5a4030', 0.4)}${line('M8 -0.6 H16', '#3a3d45', 0.6)}</g>`;
    const glove = P('M66 88 C66 84 70 83 73 85 L76 92 C74 96 69 97 67 94Z', '#4a3424') + line('M68 87.4 L74 89 M67.6 90 L74.6 91.6', '#2a1a10', 0.5) + P('M60 100 C61 94 63 90 66 88 L68 94 C66 96 64 100 64 102Z', '#2a3a58');
    s = before(s, '<path d="M44.8 52', parka);
    const hood = E(50, 47, 20, 23, '#7a5a3a') + E(50, 47, 17.5, 20.5, '#2a1e14') + Array.from({ length: 26 }, (_, i) => { const a = i / 26 * Math.PI * 2; const x = 50 + Math.cos(a) * 18.8, y = 47 + Math.sin(a) * 21.8; return C(x.toFixed(1), y.toFixed(1), i % 2 ? 2.4 : 2.8, i % 3 ? '#e8dcc4' : '#c8b490'); }).join('') + Array.from({ length: 22 }, (_, i) => { const a = (i + .5) / 22 * Math.PI * 2; return C((50 + Math.cos(a) * 18).toFixed(1), (47 + Math.sin(a) * 21).toFixed(1), 1.4, '#f6eee0', 'opacity=".8"'); }).join('');
    s = before(s, '<path d="M44.8 52', hood);
    return top(s, gun + glove + P('M44 26.6 C48 25.4 54 25.8 58 27.6', 'none', 'stroke="#fff" stroke-width=".8" opacity=".7"') + snowfall(5, 10, .7)); });

  add('lando', 'Cloud City Lando', 'The baron administrator in his blue cape with gold lining, over the clouds of Bespin.', (b) => {
    let s = cut(b, '<path d="M2 100 C2 74', cloudCity());
    s = recolor(s, { '#3a6aa8': '#9ac0e0', '#e8d8b4': '#f4ecd8' });
    const cape = P('M34 65 C22 66 8 76 2 100 L44 100 C40 88 40 76 44 68Z', '#2a4c8c') + P('M34 65 C22 66 8 76 2 100 L6 100 C10 80 22 70 36 67Z', '#3a64b0') + line('M44 68 C40 76 40 88 44 100', '#e8c14a', 1.4) + line('M34 65 C26 66 18 70 12 78', '#e8c14a', .6, 'opacity=".7"') + C(42, 68, 1.8, '#e8c14a') + C(42, 68, .8, '#a07a1a') + line('M42 68 L58 68', '#e8c14a', .7);
    return before(s, '<path d="M43.5 55', cape); });

  // Theed throne room: tall arched windows onto the city (domes, towers, falls), columns with gold capitals,
  // Naboo banners, the high-backed throne behind her, and a polished floor catching the light.
  const throne2 = () => { const [w, wd] = LG([[0, '#7a5230'], [1, '#3a2614']]); let s = wd + R(0, 0, 100, 100, w);
    const win = (x, wv) => { const [g, gd] = LG([[0, '#8ac8ec'], [0.55, '#d8eef8'], [1, '#f4f0d8']]); const id = pre + (++gid); let t = gd + `<defs><clipPath id="${id}"><path d="M${x} 92 L${x} 20 Q${x + wv / 2} 4 ${x + wv} 20 L${x + wv} 92Z"/></clipPath></defs>` + P(`M${x} 92 L${x} 20 Q${x + wv / 2} 4 ${x + wv} 20 L${x + wv} 92Z`, g);
      let v = P(`M${x} 74 Q${x + wv * 0.3} 64 ${x + wv * 0.6} 70 T${x + wv} 66 V92 H${x}Z`, '#6a9a58') + E(x + wv * 0.5, 66, wv * 0.18, wv * 0.12, '#e8e0c8') + R(x + wv * 0.4, 66, wv * 0.2, 8, '#e8e0c8') + C(x + wv * 0.5, 62, wv * 0.12, '#5aa094') + R(x + wv * 0.15, 58, 2, 14, '#ece4cc') + C(x + wv * 0.15 + 1, 57, 1.6, '#4a9a8a') + R(x + wv * 0.8, 62, 2.4, 10, '#ece4cc') + P(`M${x + wv * 0.8} 62 L${x + wv * 0.8 + 1.2} 58 L${x + wv * 0.8 + 2.4} 62Z`, '#4a9a8a') + line(`M${x + wv * 0.95} 60 V80`, '#fff', 1.2, 'opacity=".6"');
      t += `<g clip-path="url(#${id})">${v}</g>` + line(`M${x + wv / 2} 16 V92 M${x} 44 H${x + wv} M${x} 68 H${x + wv}`, '#c8a060', 0.7) + P(`M${x} 92 L${x} 20 Q${x + wv / 2} 4 ${x + wv} 20 L${x + wv} 92`, 'none', 'stroke="#e0b860" stroke-width="1.8"') + P(`M${x - 1.6} 92 L${x - 1.6} 20 Q${x + wv / 2} 1.6 ${x + wv + 1.6} 20 L${x + wv + 1.6} 92`, 'none', 'stroke="#8a6030" stroke-width=".8"');
      return t; };
    s += win(-6, 18) + win(41, 18) + win(88, 18);
    // light shafts
    s += P('M48 20 L60 20 L80 100 L44 100Z', '#fff8e0', 'opacity=".08"') + P('M2 20 L10 20 L26 100 L-4 100Z', '#fff8e0', 'opacity=".07"');
    // columns with gold capitals
    for (const x of [18, 32, 66, 80]) s += R(x - 2.6, 14, 5.2, 78, '#8a6a44') + R(x - 2.6, 14, 1.6, 78, '#a8865a') + R(x - 3.6, 12, 7.2, 3, '#d8b060') + R(x - 3.6, 88, 7.2, 3, '#d8b060') + [30, 50, 70].map((y) => line(`M${x - 2.6} ${y} H${x + 2.6}`, '#6a4a2a', 0.4)).join('');
    // banners with the Naboo emblem
    for (const x of [25, 73]) s += P(`M${x - 4} 16 H${x + 4} V40 L${x} 44 L${x - 4} 40Z`, '#7a1018') + line(`M${x - 4} 16 H${x + 4}`, '#e0b860', 1) + C(x, 27, 2.4, 'none', 'stroke="#e0b860" stroke-width=".6"') + P(`M${x} 24.4 L${x + 1} 27 L${x} 29.6 L${x - 1} 27Z`, '#e0b860');
    // floor
    s += R(0, 90, 100, 10, '#3a2210') + line('M0 90 H100', '#d8b060', 0.8) + [10, 30, 50, 70, 90].map((x) => line(`M${x} 90 L${x + (x - 50) * 0.2} 100`, '#5a3a1e', 0.4)).join('');
    return s; };
  add('padme', 'Queen Amidala', 'The Queen of Naboo in her red throne room gown: white face with the split lip and red marks, the great black headdress with gold ribs and pearls, in the Theed throne room.', (b) => {
    let s = cut(b, '<path d="M4 100 C6 80', throne2());
    s = drop(s, /<path d="M4 100 C6 80 24 72[^>]*\/>|<path d="M40 72 L50 84 L60 72Z"[^>]*\/>|<path d="M22 84 C30 80[^>]*\/>|<path d="M43.5 55 L56.5 55[^>]*\/>|<path d="M43 64 L57 64[^>]*\/>|<path d="M36 44 C35 28 42 22[^>]*\/>|<circle cx="50" cy="18" r="7"[^>]*\/>|<path d="M44 16 C47 12[^>]*\/>|<path d="M38 44 Q38 59[^>]*\/>/g);
    s = recolor(s, { '#ecc8a8': '#f8f4f0', '#c06070': '#c8101e', '#b0505a': '#8a0a14', '#4a2e1a': '#3a2418' });
    // headdress, behind the head
    let hd = '';
    const [fanG, fgd] = RG([[0, '#2a221c'], [0.7, '#14100c'], [1, '#050403']], 0.5, 0.75, 0.7); hd += fgd;
    hd += P('M22 54 C12 28 28 2 50 2 C72 2 88 28 78 54 C74 36 64 27 50 27 C36 27 26 36 22 54Z', fanG);
    hd += E(50, 38, 15, 12, '#14100c');
    for (let i = 0; i <= 12; i++) { const a = Math.PI * (1.02 + i * 0.08); const x1 = 50 + Math.cos(a) * 24, y1 = 34 + Math.sin(a) * 24, x2 = 50 + Math.cos(a) * 34, y2 = 34 + Math.sin(a) * 31; hd += line(`M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}`, '#c8a040', 0.6) + C(x2.toFixed(1), y2.toFixed(1), 0.9, '#f0d070'); }
    hd += P('M24 50 C16 28 30 5 50 5 C70 5 84 28 76 50', 'none', 'stroke="#e0c060" stroke-width="1"') + P('M27 46 C22 30 34 12 50 12 C66 12 78 30 73 46', 'none', 'stroke="#a88030" stroke-width=".5"');
    hd += Array.from({ length: 17 }, (_, i) => { const a = Math.PI * (1.04 + i * 0.058); return C((50 + Math.cos(a) * 30.4).toFixed(1), (34 + Math.sin(a) * 28.6).toFixed(1), 0.5, '#fff8e8'); }).join('');
    // side pods with gold bands and pearl strands hanging down
    for (const m of [-1, 1]) { const x = 50 + m * 17; hd += E(x, 52, 4.6, 9, '#14100c') + E(x, 52, 4.6, 9, 'none', 'stroke="#c8a040" stroke-width=".5"') + R(x - 4.4, 48, 8.8, 1.2, '#c8a040') + R(x - 4.4, 55, 8.8, 1.2, '#c8a040') + C(x, 51.6, 1, '#c8101e');
      hd += [-2.4, 0, 2.4].map((dx) => line(`M${x + dx} 61 V${68 + Math.abs(dx)}`, '#e8e0d0', 0.3) + [63, 65.4, 67.8].map((y) => C(x + dx, y + Math.abs(dx) * 0.3, 0.55, '#fff8f0')).join('') + C(x + dx, 69 + Math.abs(dx), 0.8, '#c8a040')).join(''); }
    // gown: big rounded red shoulders with gold trim, high collar, embroidered centre panel
    const [red, rd] = LG([[0, '#d8303a'], [0.5, '#a81a24'], [1, '#5a0810']], 0, 0, 1, 1);
    let g = rd + P('M2 100 C2 84 14 72 34 70 L66 70 C86 72 98 84 98 100Z', red) + P('M2 100 C2 84 14 72 34 70 L40 70 C24 74 12 84 10 100Z', '#ff6a6a', 'opacity=".18"');
    g += line('M6 96 C8 84 18 75 34 72.6 M94 96 C92 84 82 75 66 72.6', '#e0c060', 1.1) + line('M9 98 C11 87 20 78 35 75.4 M91 98 C89 87 80 78 65 75.4', '#a88030', 0.5);
    g += P('M41 64 L59 64 L61 74 C56 76.4 44 76.4 39 74Z', '#7a0a14') + line('M39 74 C44 76.4 56 76.4 61 74', '#e0c060', 0.8) + Array.from({ length: 7 }, (_, i) => C(41.6 + i * 2.8, 75.6 - Math.sin(i / 6 * Math.PI) * 0.8, 0.5, '#fff8e8')).join('');
    g += P('M43 76 L57 76 L60 100 L40 100Z', '#c8a040', 'opacity=".9"') + P('M45 78 L55 78 L57 100 L43 100Z', '#7a0a14') + [82, 88, 94].map((y) => P(`M50 ${y - 2.4} L52 ${y} L50 ${y + 2.4} L48 ${y}Z`, '#e0c060') + C(50, y, 0.6, '#c8101e')).join('');
    g += [[20, 86], [80, 86], [28, 94], [72, 94]].map(([x, y]) => `<g style="filter:drop-shadow(0 0 1.4px #ffd88a)">${C(x, y, 1.4, '#fff2c8')}</g>`).join('');
    // neck: slim, white, sitting into the collar
    g += P('M45 56 L55 56 L55.6 66 L44.4 66Z', '#f2ece6') + P('M44.6 61 L55.4 61 L55.6 66 L44.4 66Z', '#d8d0c8', 'opacity=".6"');
    s = before(s, '<ellipse cx="36.8"', hd + g);
    // black hair cap at the hairline, crown with a red jewel, the beauty marks and the split lip
    const cap = P('M37.6 42 C37.4 32 43 28.6 50 28.6 C57 28.6 62.6 32 62.4 42 C59.6 36 55.6 33.6 50 33.6 C44.4 33.6 40.4 36 37.6 42Z', '#14100c');
    const crown = P('M36 33 C40 26 60 26 64 33 L62 35.4 C58 30.6 42 30.6 38 35.4Z', '#c8a040') + P('M46 30 L50 24 L54 30Z', '#e0c060') + C(50, 29, 1.8, '#c8101e') + C(50, 29, 0.7, '#ff9a9a') + [41, 59].map((x) => C(x, 31, 0.9, '#e8c860') + C(x, 31, 0.4, '#c8101e')).join('') + line('M38 35.4 C42 30.6 58 30.6 62 35.4', '#8a6020', 0.4);
    const marks = C(41.6, 50.4, .9, '#c8101e') + C(58.4, 50.4, .9, '#c8101e') + line('M50 53.4 V55.6', '#f8f4f0', .6) + P('M47 53.8 Q50 53 53 53.8', 'none', 'stroke="#8a0a14" stroke-width=".3"');
    const hairSides = P('M35.4 38 C34.6 44 35 50 37.4 54 L39.6 52 C38.4 48 38.4 43 39.2 39Z', '#14100c') + P('M64.6 38 C65.4 44 65 50 62.6 54 L60.4 52 C61.6 48 61.6 43 60.8 39Z', '#14100c');
    return top(s, hairSides + cap + crown + marks); });

  add('captain_rex', 'Commander Rex', 'Older Rex from the rebellion days on Lothal: faded armour, the starbird on his shoulder plates, a full chest rig with his bandolier, and the long grass of Lothal.', (b) => {
    let s = cut(b, '<path d="M4 100 C6 83', lothal2());
    s = drop(s, /<path d="M4 100 C6 83 26 74 50 74 C74 74 94 83 96 100Z"[^>]*\/>|<path d="M4 100 C6 83 26 74 50 74 L46 100Z"[^>]*\/>|<rect x="44" y="80" width="12" height="20"[^>]*\/>|<path d="M8 88 L22 78 L26 84 L12 94Z"[^>]*\/>|<path d="M92 88 L78 78 L74 84 L88 94Z"[^>]*\/>|<path d="M36 80 L48 78 L48 84 L36 86Z"[^>]*\/>|<path d="M64 80 L52 78 L52 84 L64 86Z"[^>]*\/>/g);
    s = recolor(s, { '#2f6fe0': '#6a88a8', '#f2f2f2': '#d8d4c8', '#f4f5f6': '#e2ded2', '#d9dde2': '#c0bcb0' });
    const W = '#d8d4c8', Wd = '#b8b2a4', Bl = '#6a88a8', Bd = '#4a6888';
    let a = '';
    // black body glove underneath
    a += P('M4 100 C6 83 26 74 50 74 C74 74 94 83 96 100Z', '#2a2c30');
    // chest plate: two pec plates, centre ridge, collar seal
    a += P('M30 79 C36 75.6 46 75 50 75 C54 75 64 75.6 70 79 L68 92 C60 95 40 95 32 92Z', W) + P('M50 75 C54 75 64 75.6 70 79 L68 92 C62 94.2 56 95 50 95Z', '#000', 'opacity=".1"');
    a += line('M50 76 V94', Wd, 0.6) + line('M33 84 C40 86 46 86 50 85 C54 86 60 86 67 84', Wd, 0.6) + line('M34 80 C40 78 46 77.6 49 77.6', '#f4f0e6', 0.6, 'opacity=".8"');
    a += R(42, 71, 16, 5, '#2a2c30', 'rx="1.5"') + line('M43 73.6 H57', '#4a4e56', 0.4);
    // blue unit marks on the chest plate, faded
    a += P('M36 81 L47 79.4 L47 83.6 L36 85Z', Bl, 'opacity=".85"') + P('M64 81 L53 79.4 L53 83.6 L64 85Z', Bl, 'opacity=".85"');
    // ab plates and belt line at the bottom
    a += R(39, 94, 22, 3, Wd, 'rx=".6"') + R(41, 97.6, 18, 2.4, W, 'rx=".6"') + line('M50 94 V100', '#8a8478', 0.4);
    // shoulder plates (pauldrons) with blue bands and the starbird on each
    const pauld = (m) => { const x = (v) => (m > 0 ? v : 100 - v); return P(`M${x(4)} 98 C${x(6)} 86 ${x(14)} 78 ${x(28)} 76 L${x(33)} 84 C${x(24)} 86 ${x(16)} 91 ${x(12)} 100Z`, W) + P(`M${x(7)} 92 C${x(10)} 85 ${x(16)} 80.4 ${x(26)} 78.6 L${x(28)} 81.6 C${x(19)} 83.4 ${x(13)} 87.6 ${x(10)} 94Z`, Bl) + line(`M${x(5)} 96 C${x(8)} 86 ${x(16)} 79 ${x(28)} 77`, '#f4f0e6', 0.6, 'opacity=".7"') + line(`M${x(12)} 100 C${x(16)} 91 ${x(24)} 86 ${x(33)} 84`, Wd, 0.6); };
    a += pauld(1) + pauld(-1);
    a += starbird(17, 90, 0.62) + starbird(83, 90, 0.62);
    // wear: scratches and scuffs across the armour
    const r = rnd(4); for (let i = 0; i < 22; i++) { const x = 30 + r() * 40, y = 77 + r() * 18; a += line(`M${x.toFixed(1)} ${y.toFixed(1)} l${(r() * 3 - 1.5).toFixed(1)} ${(r() * 1.6).toFixed(1)}`, '#7a7468', 0.35, 'opacity=".75"'); }
    a += E(62, 88, 2.4, 1.2, '#8a7a5a', 'opacity=".35"') + E(37, 90, 2, 1, '#8a7a5a', 'opacity=".3"');
    // bandolier with ammo pouches, buckle and a grenade clip
    a += P('M22 77 L70 96 L68.6 99.6 L20.6 80.6Z', '#5a4a34') + line('M22 77 L70 96', '#7a6a4c', 0.4) + Array.from({ length: 6 }, (_, i) => R(27 + i * 7.2, 79.4 + i * 2.85, 3.4, 3.6, '#7a6a48', `rx=".5" transform="rotate(21 ${28.7 + i * 7.2} ${81.2 + i * 2.85})"`) + line(`M${27.4 + i * 7.2} ${80.6 + i * 2.85} l2.6 1`, '#4a3a24', 0.3)).join('') + R(45.6, 86.4, 4, 3, '#a89060', `rx=".6" transform="rotate(21 47.6 87.9)"`) + C(61, 95, 1.6, '#4a5048') + C(61, 95, 0.7, '#7a8078');
    s = before(s, '<rect x="43" y="70" width="14"', a);
    const helm = (() => { const r2 = rnd(8); let sc = ''; for (let i = 0; i < 14; i++) { const x = 32 + r2() * 36, y = 22 + r2() * 44; sc += line(`M${x.toFixed(1)} ${y.toFixed(1)} l${(r2() * 3 - 1.5).toFixed(1)} ${(r2() * 2).toFixed(1)}`, '#7a7468', .4, 'opacity=".7"'); } return sc; })();
    return top(s, helm + line('M34 34 L40 46', '#fff', .5, 'opacity=".4"')); });

  add('obi_wan', 'Clone Wars Obi-Wan', 'General Kenobi in his clone armour plates, on the sinkhole cliffs of Utapau.', (b) => {
    let s = cut(b, '<path d="M4 100 C6 83', utapau2());
    s = recolor(s, { '#6b4a2e': '#c8a878' });
    const armour = P('M38 80 Q50 76 62 80 L60 98 Q50 100 40 98Z', '#e8eaee') + P('M50 77 L62 80 L60 98 Q55 99.4 50 99.6Z', '#000', 'opacity=".1"') + line('M40 86 Q50 88 60 86 M41 92 Q50 94 59 92', '#a8aeb8', .6)
      + P('M10 90 C12 82 18 78 26 77 L30 84 C24 85 18 88 14 94Z', '#e8eaee') + line('M12 88 C16 84 22 81 28 81', '#a8aeb8', .5)
      + P('M90 90 C88 82 82 78 74 77 L70 84 C76 85 82 88 86 94Z', '#d4d8de') + line('M88 88 C84 84 78 81 72 81', '#a8aeb8', .5)
      + R(30, 96, 40, 4, '#5a3a22') + R(48, 96, 4, 4, '#a8aeb8');
    return before(s, '<path d="M43.5 55', armour); });

  add('cal_kestis', 'Poncho Cal', 'The woven poncho from Bogano over a fitted shirt, BD-1 on his shoulder, with the Mantis and the Zeffo vault under a big blue sky.', (b) => {
    let s = cut(b, '<g class="art-saber"', bogano2());
    // the old torso, neck and hair come out: shorter neck, a proper shirt collar, and tidy hair
    s = drop(s, /<path d="M4 100 C6 83 26 74 50 74 C74 74 94 83 96 100Z"[^>]*\/>|<path d="M4 100 C6 83 26 74 50 74 L46 100Z"[^>]*\/>|<path d="M20 80 L50 74 L80 80[^>]*\/>|<path d="M30 80 L50 76 L70 80[^>]*\/>|<path d="M43.5 55 L56.5 55[^>]*\/>|<path d="M43 64 L57 64[^>]*\/>|<path d="M36.5 42 C35 28[^>]*\/>|<path d="M42 27 C46 23[^>]*\/>|<rect x="60" y="80" width="9" height="7"[^>]*\/>|<circle cx="64.5" cy="83.5" r="1.6"[^>]*\/>/g);
    const [pon, pd] = LG([[0, '#6a8aa8'], [0.5, '#4e6e8e'], [1, '#34506c']], 0, 0, 1, 1);
    let body = pd;
    body += P('M44 54 L56 54 L56.6 67 L43.4 67Z', '#f0c8a8') + P('M43.6 61 L56.4 61 L56.6 67 L43.4 67Z', '#000', 'opacity=".18"');
    // fitted dark shirt with a round collar under the poncho
    body += P('M14 100 C16 84 30 68 50 67 C70 68 84 84 86 100Z', '#3a3e46') + P('M42 67.4 C46 69.6 54 69.6 58 67.4 L58.6 70 C54 72.6 46 72.6 41.4 70Z', '#2a2d33') + line('M41.4 70 C46 72.6 54 72.6 58.6 70', '#5a606a', 0.5);
    // poncho: draped from the shoulders with folds, a woven band, diamonds and a fringe
    body += P('M6 100 C10 86 24 72 41 70 L50 82 L59 70 C76 72 90 86 94 100Z', pon);
    body += line('M18 100 C20 90 26 82 34 76 M82 100 C80 90 74 82 66 76 M30 100 C31 92 34 86 40 80 M70 100 C69 92 66 86 60 80', '#2a4058', 0.6, 'opacity=".7"');
    body += P('M41 70 L50 82 L59 70 L57 70 L50 79 L43 70Z', '#2a4058');
    body += [86, 92].map((y, i) => P(`M${10 + i * 2} ${y} Q50 ${y - 6} ${90 - i * 2} ${y} L${90 - i * 2} ${y + 1.6} Q50 ${y - 4.4} ${10 + i * 2} ${y + 1.6}Z`, i ? '#e8c860' : '#c84a2a')).join('');
    body += Array.from({ length: 12 }, (_, i) => { const x = 20 + i * 5.4; const y = 88.8 - Math.sin((x - 10) / 80 * Math.PI) * 4.6; return P(`M${x.toFixed(1)} ${(y - 1.4).toFixed(1)} l1.4 1.4 l-1.4 1.4 l-1.4 -1.4Z`, '#f0e8d8'); }).join('');
    body += Array.from({ length: 16 }, (_, i) => line(`M${10 + i * 5.4} 99 v2`, '#2a4058', 0.6)).join('');
    // BD-1 riding on his shoulder
    body += `<g transform="translate(70 72)">${line('M-1 2 L-2 5 M2 2 L3 5', '#8a8e94', 0.7)}${E(0, 0, 4.6, 2.8, '#e8ecf0')}${E(0, -0.6, 4.6, 1.6, '#f6f8fa')}${R(-4.4, -0.6, 8.8, 1, '#c84a2a')}${C(-1.6, 0.6, 1.1, '#1a1e24')}${C(1.6, 0.6, 1.1, '#1a1e24')}${C(-1.6, 0.6, 0.5, '#3a8aff')}${C(1.6, 0.6, 0.5, '#3a8aff')}${line('M4.4 -0.6 L6 -2.6', '#8a8e94', 0.5)}</g>`;
    s = before(s, '<ellipse cx="36.8"', body);
    // tidy hair: sits on the head, swept to one side, with strands
    const hair = P('M37.6 43 C36.8 31 42 26.6 50 26.6 C58.6 26.6 63.6 31 62.6 43 C61.6 37 58 33.4 51 33 C46 33.2 41.4 35.6 37.6 43Z', '#c8602a') + P('M41 30 C45 26.6 53 26 58.6 29 C54 28 48 28.6 43.6 32Z', '#e07a3a') + line('M44 29.6 C47 28.4 51 28.4 54 29.2 M40.4 35 C42 32.6 45 31.4 48 31', '#a84a1e', 0.5) + P('M37.6 43 C37.4 40 37.8 38 38.6 36.6 L39.2 42Z', '#a84a1e');
    return top(s, hair); });

  // In-game ship models, background removed, dropped into a scene.
  const shipOnly = (id) => { try { const svg = root.Art.unitArt(root.GameData.UNIT_MAP[id]); const clean = drop(svg, /<path d="M72 18 A10 10[^>]*\/>|<circle cx="82" cy="18" r="10"[^>]*\/>|<circle cx="8[0-9.]*" cy="1[0-9.]*" r="(?:9|10|11)[^"]*"[^>]*\/>/g); const o = shipBody(clean); const gone = clean.slice(clean.indexOf('>') + 1, clean.indexOf(o.rest)); const defs = (gone.match(/<defs>[\s\S]*?<\/defs>/g) || []).join(''); return defs + o.rest.replace(/<\/svg>\s*$/, ''); } catch (e) { return ''; } };
  const ship = (id, x, y, k, rot = 0, x2 = '') => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k}) translate(-50 -50)" ${x2}>${shipOnly(id)}</g>`;
  // D'Qar: the Resistance base. Jungle hills, the hangar and command bunker, a landing strip with lights,
  // and the game's own X-wings and A-wing coming in over the trees.
  const dqar2 = () => { const [sky, sd] = LG([[0, '#5f97b8'], [0.45, '#a6cbd8'], [0.8, '#dbe9d6'], [1, '#eef3dc']]); let s = sd + R(0, 0, 100, 100, sky);
    // clouds
    const cl = (x, y, w, o) => `<g fill="#fff" opacity="${o}">${E(x, y, w, w * 0.18)}${C(x - w * 0.35, y - w * 0.08, w * 0.2)}${C(x, y - w * 0.14, w * 0.26)}${C(x + w * 0.32, y - w * 0.06, w * 0.18)}</g>`;
    s += cl(16, 16, 18, 0.75) + cl(70, 10, 14, 0.6) + cl(92, 24, 12, 0.5) + cl(44, 26, 10, 0.4);
    // far ridge, then layered jungle hills
    s += P('M0 52 Q8 44 18 48 Q26 38 36 46 Q46 36 58 44 Q68 36 78 44 Q88 38 100 44 V70 H0Z', '#7fa79a', 'opacity=".8"');
    s += P('M0 58 Q12 46 24 54 Q34 44 46 52 Q58 44 70 52 Q82 46 100 52 V74 H0Z', '#4e7c54');
    const tr = rnd(31); let trees = ''; for (let i = 0; i < 46; i++) { const x = tr() * 100, y = 52 + tr() * 14, r = 1.6 + tr() * 2.6; trees += C(x.toFixed(1), y.toFixed(1), r.toFixed(1), i % 3 ? '#3e6a44' : '#5a8a58', 'opacity=".9"'); } s += trees;
    s += P('M0 66 Q22 58 44 64 T86 60 T100 62 V78 H0Z', '#2f5a36');
    // command bunker built into the hill (left) with comms dish and mast
    s += P('M2 66 L6 58 L30 58 L34 66Z', '#8a9488') + R(6, 58, 24, 1.2, '#b8c0b4') + R(9, 61, 18, 3, '#3a4448', 'rx=".6"') + [11, 15, 19, 23].map((x) => R(x, 61.8, 2.4, 1.4, '#ffd88a', 'opacity=".85"')).join('');
    s += line('M28 58 V46', '#5a6460', 0.8) + line('M26 50 H30 M26.6 47.4 H29.4', '#5a6460', 0.5) + C(28, 45.4, 0.7, '#ff4a3a', 'style="filter:drop-shadow(0 0 1px #ff4a3a)"');
    s += `<g transform="translate(9 55)">${P('M-4 0 A4 2.6 0 0 1 4 0Z', '#c8ccc4')}${line('M0 0 V3', '#5a6460', 0.7)}${line('M0 -1 L2 -4', '#5a6460', 0.4)}</g>`;
    // hangar (right): big curved roof, open door with a ship inside, work lights
    s += P('M62 68 L64 56 Q80 50 96 56 L98 68Z', '#7e8a82') + P('M64 56 Q80 50 96 56 L96 57.6 Q80 52 64 57.6Z', '#a8b2aa') + [68, 74, 80, 86, 92].map((x) => line(`M${x} ${55.6 - (x === 80 ? 2 : x === 74 || x === 86 ? 1.4 : 0)} V68`, '#6a766e', 0.4)).join('');
    s += R(70, 60, 20, 8, '#1e262a') + R(70, 60, 20, 1, '#ffe2a0', 'opacity=".7"') + E(80, 66.6, 7, 1.2, '#ffd88a', 'opacity=".25"');
    s += ship('x_wing', 80, 64.4, 0.11, 90, 'opacity=".9"');
    // landing strip with runway lights and parked hardware
    s += P('M0 70 L100 68 L100 100 L0 100Z', '#5c6660') + P('M0 70 L100 68 L100 69.4 L0 71.4Z', '#8a948c');
    s += line('M0 84 L100 80', '#e8e4c8', 0.7, 'stroke-dasharray="4 3" opacity=".7"');
    s += `<g style="filter:drop-shadow(0 0 1px #ffe28a)">${Array.from({ length: 11 }, (_, i) => C(4 + i * 9.4, 75.6 - i * 0.24, 0.6, '#ffe8a0')).join('')}</g>`;
    s += R(4, 74, 7, 4, '#6a5a3a', 'rx=".4"') + R(5, 72, 5, 2.4, '#7a6a48', 'rx=".3"') + line('M4 76 H11', '#4a3e28', 0.4) + R(88, 73, 8, 4.4, '#4a5a64', 'rx=".6"') + C(90, 77.6, 1, '#2a2e30') + C(94, 77.6, 1, '#2a2e30');
    // the game's ships coming in over the base: an X-wing pair and an A-wing
    s += ship('x_wing', 78, 30, 0.2, 58) + ship('x_wing', 92, 40, 0.15, 58, 'opacity=".9"') + ship('a_wing', 33, 12, 0.13, -64);
    s += `<g opacity=".55">${line('M70 35 L60 41', '#cfe6ff', 0.5)}${line('M38.4 14.6 L46 18.6', '#cfe6ff', 0.4)}${line('M86 44 L78 49', '#cfe6ff', 0.4)}</g>`;
    return s; };
  add('c3po', 'Red-Arm C-3PO', 'Goldenrod with one red arm, in his famous pose at the Resistance base on D\'Qar, with X-wings and an A-wing coming in.', () => `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${dqar2()}${root.Threepio19({ red: true })}</svg>`);

  // Jabba's sail barge over the Dune Sea: striped awning, deck planks, the rail with its rope and posts,
  // the big sail, a skiff, the Pit of Carkoon with its tentacles, and two suns in a hazy sky.
  const dune2 = () => { const [sky, sd] = LG([[0, '#e8c890'], [0.45, '#f6e2b4'], [1, '#fff2d8']]); let s = sd + R(0, 0, 100, 100, sky);
    s += `<g style="filter:drop-shadow(0 0 3px #fff2c0)">${C(18, 20, 4.6, '#fffbe8')}${C(29, 25, 3.2, '#fff0c8')}</g>`;
    // far mesas and dunes
    s += P('M0 52 L8 48 L16 49 L20 46 L30 47 L34 50 V56 H0Z', '#d4a870', 'opacity=".7"') + P('M70 50 L76 46 L88 46 L92 49 L100 48 V56 H70Z', '#d4a870', 'opacity=".7"');
    s += P('M0 56 Q18 50 36 55 T72 52 T100 55 V100 H0Z', '#e6bc80') + P('M0 62 Q26 56 52 62 T100 58 V100 H0Z', '#d8a868');
    s += line('M6 60 Q20 57 34 60 M58 58 Q74 55 92 58', '#f4d4a0', 0.6, 'opacity=".7"');
    // the Pit of Carkoon with beak and tentacles
    s += E(12, 61, 11, 2.6, '#a8743e') + E(12, 61, 7, 1.6, '#6a3a18') + E(12, 61.2, 3.6, 0.8, '#2a0e04') + [[-5, -1], [-2, -2], [2, -2.2], [5, -1]].map(([dx, h]) => line(`M${12 + dx} 61 q${dx * 0.3} ${h} ${dx * 0.5} ${h * 1.6}`, '#8a4a2a', 0.5)).join('') + P('M76.6 66 L12 64.6 L79.4 66Z', '#e8dcc0');
    // a skiff over the pit
    s += `<g transform="translate(13 55) scale(.8)">${P('M-6 0 L6 0 L5 1.4 L-5 1.4Z', '#8a7a62')}${line('M-4 0 V-2 M0 0 V-2.4 M4 0 V-2', '#5a4a3a', 0.4)}${C(-2, -1, 0.5, '#3a2a1a')}${C(2, -1.2, 0.5, '#3a2a1a')}</g>`;
    // the big sail and mast (right)
    s += line('M90 4 V76', '#6a4a2a', 1.2) + P('M90.8 8 Q99 20 98 46 L90.8 46Z', '#f0e4c8') + P('M90.8 8 Q99 20 98 46 L95 46 Q96 22 90.8 8Z', '#d8c8a4') + line('M90.8 18 L97 20 M90.8 30 L98 32', '#b8a480', 0.4);
    // striped awning with a scalloped edge and its poles
    for (let i = 0; i < 10; i++) s += P(`M${i * 10} 0 L${i * 10 + 10} 0 L${i * 10 + 10} 9 Q${i * 10 + 5} 12.6 ${i * 10} 9Z`, i % 2 ? '#c84a2a' : '#eadcbc') + line(`M${i * 10} 9 Q${i * 10 + 5} 12.6 ${i * 10 + 10} 9`, '#8a3a1a', 0.3, 'opacity=".5"');
    s += line('M3 10 V78 M86 10 V78', '#5a3a1e', 1);
    // rail: posts, rope and brass caps
    s += R(0, 66, 100, 1.6, '#6a4424') + [6, 20, 34, 48, 62, 76, 90].map((x) => R(x - 0.8, 66, 1.6, 12, '#5a3a1e') + C(x, 66, 1.1, '#c8a050')).join('') + line('M0 71 Q13 74 27 71 T55 71 T83 71 T100 71', '#a8865a', 0.6);
    // deck planks
    s += R(0, 78, 100, 22, '#7a5230') + line('M0 78 H100', '#a87a48', 1.4) + Array.from({ length: 9 }, (_, i) => line(`M${i * 12 + 4} 78 L${i * 12 + 1} 100`, '#5a3a1e', 0.6)).join('') + [84, 90, 96].map((y) => line(`M0 ${y} H100`, '#6a4628', 0.4, 'opacity=".6"')).join('');
    return s; };
  // R2-D2 redrawn with real detail: metal shading, dome panels and seams, the radar eye with its lens rings,
  // holoprojector, logic lights, body vents and coin slots, shoulder hubs, leg struts, feet, and Tatooine sand.
  const r2 = () => { const [body, bd] = LG([[0, '#b8c0cc'], [0.22, '#f4f6fa'], [0.6, '#e4e8ee'], [1, '#9aa4b2']], 0, 0, 1, 0); const [dome, dd] = RG([[0, '#ffffff'], [0.45, '#d8dee6'], [1, '#7a8494']], 0.35, 0.25, 0.9); const [leg, ld] = LG([[0, '#c8d0da'], [0.4, '#f4f6fa'], [1, '#a4aebc']], 0, 0, 1, 0); const blue = '#2a5cb4';
    let s = bd + dd + ld;
    // legs and shoulder hubs
    for (const x of [22, 68]) { s += R(x, 58, 10, 36, leg, 'rx="3"') + R(x + 2, 64, 6, 20, blue, 'rx="1.5"') + R(x + 3, 66, 4, 3, '#3a72d0', 'rx=".6"') + line(`M${x + 2} 88 H${x + 8}`, '#8a94a2', 0.5) + C(x + 5, 61, 3, '#d8dee6') + C(x + 5, 61, 1.8, '#9aa4b2') + C(x + 5, 61, 0.7, '#5a6474');
      s += P(`M${x - 1.6} 100 L${x + 1} 92 L${x + 9} 92 L${x + 11.6} 100Z`, '#c8d0da') + R(x + 1, 92, 8, 1.4, '#8a94a2') + line(`M${x + 1} 96 H${x + 9}`, '#9aa4b2', 0.4); }
    // body cylinder
    s += R(33, 50, 34, 50, body, 'rx="2.5"') + R(33, 50, 34, 2, '#8a94a2');
    s += R(37, 56, 11, 5, blue, 'rx=".6"') + R(52, 56, 11, 5, blue, 'rx=".6"') + [39, 41, 43, 45].map((x) => line(`M${x} 56.6 V60.4`, '#5a8ae0', 0.4)).join('');
    s += R(39, 65, 22, 13, blue, 'rx="1.4"') + [67.4, 70.4, 73.4].map((y) => R(42, y, 16, 1.6, '#c4cbd6', 'rx=".4"')).join('') + C(59, 76, 0.6, '#e84a3a');
    s += R(36, 81, 6, 9, '#c4cbd6', 'rx=".6"') + [83, 85, 87].map((y) => line(`M37 ${y} H41`, '#7a8494', 0.5)).join('') + R(58, 81, 6, 9, '#c4cbd6', 'rx=".6"') + R(59.4, 83, 3.2, 1.2, '#3a3e46') + R(59.4, 86, 3.2, 1.2, '#3a3e46');
    s += R(44, 82, 12, 3.4, blue, 'rx=".6"') + R(44, 87, 12, 1.6, '#8a94a2');
    // sand and scuffs on the lower body
    const [sand, sad] = LG([[0, '#c8a060', 0], [1, '#b8884a', 0.5]], 0, 0, 0, 1); s += sad + R(33, 86, 34, 14, sand);
    const sr = rnd(17); for (let i = 0; i < 12; i++) s += line(`M${(34 + sr() * 32).toFixed(1)} ${(60 + sr() * 36).toFixed(1)} l${(sr() * 2 - 1).toFixed(1)} ${(sr() * 1.6).toFixed(1)}`, '#7a8494', 0.3, 'opacity=".6"');
    // dome
    s += P('M33 51 A17 17 0 0 1 67 51Z', dome) + P('M33 51 A17 17 0 0 1 67 51', 'none', 'stroke="#7a8494" stroke-width=".4"');
    s += [40, 46, 54, 60].map((x) => line(`M${x} ${x < 50 ? 51 - Math.sqrt(289 - (x - 50) ** 2) * 0.92 + 1 : 51 - Math.sqrt(289 - (x - 50) ** 2) * 0.92 + 1} V51`, '#9aa4b2', 0.35)).join('');
    s += R(38.4, 44, 6, 5, blue, 'rx=".5"') + R(55.4, 44, 5, 5, blue, 'rx=".5"') + R(46.6, 37.6, 6.8, 4, blue, 'rx=".5"') + R(36, 48.4, 28, 1.2, '#2a5cb4', 'opacity=".9"');
    s += C(50, 46.5, 3.6, '#5a6474') + C(50, 46.5, 2.9, '#0c0f16') + C(50, 46.5, 1.7, '#3a0a0a') + C(50, 46.5, 1, '#ff3b3b') + C(49.4, 45.9, 0.4, '#fff');
    s += C(58.2, 40.2, 1.4, '#9aa4b2') + C(58.2, 40.2, 0.8, '#3b8bff') + `<g style="filter:drop-shadow(0 0 1px #6ab0ff)">${C(58.2, 40.2, 0.4, '#cfe6ff')}</g>`;
    s += R(41, 39.6, 3, 1.2, '#e84a3a', 'rx=".3"') + R(41, 41.2, 3, 1, '#3b8bff', 'rx=".3"') + P('M37 41 A17 17 0 0 1 46 35.4 L46.6 36.6 A15.6 15.6 0 0 0 38.2 41.6Z', '#fff', 'opacity=".55"');
    return s; };
  add('r2d2', 'Sail Barge R2-D2', 'Serving drinks on Jabba\'s sail barge, tray on his dome and Luke\'s saber ready, with the sail, a skiff and the Pit of Carkoon below.', () => {
    const tray = E(50, 33.6, 17, 2.2, '#6a6a72') + E(50, 33, 17, 2, '#b8bcc4') + E(50, 32.6, 15.4, 1.3, '#d8dce0') + line('M33 33 H67', '#eef0f2', .4)
      + [[40, '#c84a8a'], [47, '#4ac8b8'], [56, '#e8a83a']].map(([x, c]) => P(`M${x - 1.6} 24 L${x + 1.6} 24 L${x + 1} 32 L${x - 1} 32Z`, c, 'opacity=".9"') + P(`M${x - 1.6} 24 L${x + 1.6} 24`, 'none', 'stroke="#fff" stroke-width=".4" opacity=".7"') + line(`M${x - 0.9} 25 L${x - 0.6} 31`, '#fff', 0.35, 'opacity=".6"')).join('') + line('M62 32 L62 26 M60 26 H64', '#c8ccd0', .7) + E(62, 25.6, 2, 0.8, '#c8ccd0') + C(44, 30, 0.8, '#ffd23a');
    const saber = R(55.6, 36.4, 3.4, 1.5, '#c8ccd0', 'rx=".4"') + R(56.6, 36.4, 0.6, 1.5, '#3a3e46') + line('M57.3 35.8 V33.8', '#2a2d33', .6);
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${dune2()}${r2()}${tray}${saber}</svg>`; });

  // The Death Star done properly: shaded sphere, the equatorial trench, the superlaser dish in the northern
  // half, panel lines and city lights; Yavin below; green turbolaser fire from the station.
  const deathStar = (cx, cy, r) => { const [ds, dd] = RG([[0, '#d8dce2'], [0.5, '#9aa0a8'], [0.85, '#5a6068'], [1, '#2a2e36']], 0.34, 0.3, 0.78); const id = pre + (++gid);
    let s = dd + `<defs><clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath></defs>` + C(cx, cy, r, ds);
    let g = '';
    // latitude bands and longitude panel lines
    for (const k of [-0.72, -0.5, -0.26, 0.26, 0.5, 0.72]) { const y = cy + k * r; const w = Math.sqrt(1 - k * k) * r; g += `<path d="M${(cx - w).toFixed(1)} ${y.toFixed(1)} Q${cx} ${(y + r * 0.08).toFixed(1)} ${(cx + w).toFixed(1)} ${y.toFixed(1)}" stroke="#4a5058" stroke-width=".35" fill="none" opacity=".7"/>`; }
    for (const k of [-0.7, -0.4, -0.12, 0.16, 0.44, 0.72]) g += `<ellipse cx="${cx}" cy="${cy}" rx="${(Math.abs(k) * r).toFixed(1)}" ry="${r}" stroke="#4a5058" stroke-width=".3" fill="none" opacity=".45"/>`;
    // equatorial trench
    g += `<path d="M${cx - r} ${cy + r * 0.04} Q${cx} ${cy + r * 0.16} ${cx + r} ${cy + r * 0.04}" stroke="#1e2228" stroke-width="${(r * 0.07).toFixed(2)}" fill="none"/><path d="M${cx - r} ${cy + r * 0.0} Q${cx} ${cy + r * 0.12} ${cx + r} ${cy}" stroke="#b8bec6" stroke-width=".3" fill="none" opacity=".7"/>`;
    // city lights
    const lr = rnd(71); for (let i = 0; i < 26; i++) { const a = lr() * Math.PI * 2, d = Math.sqrt(lr()) * r * 0.92; g += C((cx + Math.cos(a) * d).toFixed(1), (cy + Math.sin(a) * d).toFixed(1), 0.22, '#e8f0ff', `opacity="${(0.4 + lr() * 0.5).toFixed(2)}"`); }
    // superlaser dish, upper left, concave with its focus ring
    const dx = cx - r * 0.38, dy = cy - r * 0.38, dr = r * 0.27; const [dsh, dshd] = RG([[0, '#3a3e46'], [0.6, '#6a7078'], [1, '#aab0b8']], 0.62, 0.62, 0.7);
    g += dshd + C(dx, dy, dr, dsh) + C(dx, dy, dr, 'none', 'stroke="#2a2e36" stroke-width=".5"') + C(dx, dy, dr * 0.5, 'none', 'stroke="#4a5058" stroke-width=".3"') + C(dx, dy, dr * 0.16, '#2a2e36') + [0, 60, 120, 180, 240, 300].map((a) => { const t = a * Math.PI / 180; return line(`M${(dx + Math.cos(t) * dr * 0.2).toFixed(1)} ${(dy + Math.sin(t) * dr * 0.2).toFixed(1)} L${(dx + Math.cos(t) * dr * 0.9).toFixed(1)} ${(dy + Math.sin(t) * dr * 0.9).toFixed(1)}`, '#4a5058', 0.25); }).join('');
    s += `<g clip-path="url(#${id})">${g}</g>`;
    // terminator shadow
    const [sh, shd] = RG([[0, '#000', 0], [0.55, '#000', 0], [1, '#000', 0.55]], 0.32, 0.28, 0.9); s += shd + C(cx, cy, r, sh);
    return s; };
  const yavin2 = () => { let s = R(0, 0, 100, 100, '#03050c') + stars(27, 70) + stars(41, 30);
    const [neb, nd] = RG([[0, '#3a2a6a', 0.35], [1, '#3a2a6a', 0]], 0.5, 0.5, 0.5); s += nd + E(30, 30, 40, 22, neb);
    s += deathStar(80, 20, 17);
    const [gp, gd] = RG([[0, '#f8d090'], [0.5, '#d8803a'], [0.85, '#8a3a12'], [1, '#2a0c04']], 0.3, 0.3, 0.8); const yid = pre + (++gid);
    s += gd + `<defs><clipPath id="${yid}"><circle cx="8" cy="90" r="24"/></clipPath></defs>` + C(8, 90, 24, gp) + `<g clip-path="url(#${yid})" opacity=".6">${[-14, -8, -3, 2, 7, 12, 17].map((y, i) => line(`M-18 ${90 + y} Q8 ${88 + y} 34 ${90 + y}`, i % 2 ? '#a0501a' : '#fbc47a', i % 3 ? 1 : 1.8)).join('')}${E(16, 96, 4, 1.6, '#7a2a0a')}</g>` + C(8, 90, 24, 'none', 'stroke="#ffc890" stroke-width=".6" opacity=".5"');
    // the moon Yavin 4
    s += C(40, 92, 2.6, '#6a9a5a') + C(39.2, 91.2, 2.6, '#8ac07a', 'opacity=".6"');
    // green turbolaser fire from the station, streaking past
    s += `<g style="filter:drop-shadow(0 0 1.4px #6aff7a)">${[['M70 30 L58 44', 1], ['M74 34 L66 46', 0.8], ['M90 34 L86 46', 0.7]].map(([d, w]) => line(d, '#9aff9a', w)).join('')}</g>`;
    return s; };
  add('y_wing', 'Gold Leader Y-wing', 'Gold Squadron colours on the run at the Death Star: panel lines, the astromech behind the cockpit, its cannons firing, and Yavin glowing below.', (b) => {
    let s = reship(b, yavin2());
    s = recolor(s, { '#e07b1a': '#e8b830' });
    const stripes = R(18, 56, 64, 1.4, '#e8b830') + R(40, 14, 20, 1.2, '#e8b830') + R(18, 66, 9, 2, '#e8b830') + R(73, 66, 9, 2, '#e8b830') + `<g fill="#c8a020">${R(43, 22, 2, 4)}${R(55, 22, 2, 4)}</g>` + line('M48 30 L52 30', '#5a4a1a', .5);
    s = before(s, '<rect x="46.5" y="30"', stripes);
    // extra detail on the ship: panel lines, greebles, piping on the neck, the astromech dome, cannon barrels,
    // burn marks and glowing engine cores
    let d = '';
    d += [[20, 'L'], [76, 'R']].map(([x]) => line(`M${x + 1.4} 44 V86 M${x + 6.6} 44 V86`, '#8a909a', 0.35) + [48, 62, 70, 78].map((y) => line(`M${x} ${y} H${x + 8}`, '#8a909a', 0.35)).join('') + R(x + 1.6, 50, 4.6, 3, '#6a7078', 'rx=".4"') + R(x + 1.6, 72, 4.6, 2.4, '#5a6068', 'rx=".4"') + C(x + 4, 74.6, 0.8, '#3a3e46') + R(x + 2.4, 84, 3.2, 1.4, '#3a3e46')).join('');
    d += line('M46 34 Q44 42 47 50 M54 34 Q56 42 53 50', '#5a6068', 0.6) + line('M48 36 V50 M52 36 V50', '#c8a050', 0.4) + R(47, 41, 6, 2, '#6a7078', 'rx=".5"');
    d += C(50, 37, 2.2, '#c8ccd4') + P('M47.8 37 A2.2 2.2 0 0 1 52.2 37Z', '#3a6ad0') + C(50, 35.8, 0.45, '#e84a3a');
    d += R(46.2, 3, 1.2, 6, '#5a6068') + R(52.6, 3, 1.2, 6, '#5a6068') + C(46.8, 3, 0.7, '#3a3e46') + C(53.2, 3, 0.7, '#3a3e46');
    d += [[30, 58], [64, 57], [44, 18], [80, 50]].map(([x, y], i) => E(x, y, 1.6 + i * 0.2, 0.8, '#3a3428', 'opacity=".45"')).join('');
    d += `<g style="filter:drop-shadow(0 0 2px #8ad8ff)">${C(24, 92, 2.2, '#e8f8ff')}${C(80, 92, 2.2, '#e8f8ff')}</g>`;
    return top(s, d); });

  // Not a skin: the regular C-3PO card redrawn the same way (slimmer, his famous pose, chest closed), for approval.
  add('c3po', 'C-3PO card (base art)', 'The normal C-3PO card art redrawn slimmer in his famous pose, chest closed, on the same Tatooine desert.', () => `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${SCENES.desert()}${root.Threepio19({})}</svg>`);
  root.Skins19 = { SK };
})(typeof window !== 'undefined' ? window : globalThis);

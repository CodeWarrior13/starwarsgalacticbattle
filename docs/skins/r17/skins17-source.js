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
  const bogano = () => { const [sky, sd] = LG([[0, '#6ab4f0'], [0.7, '#c8e8fa'], [1, '#e8f6fc']]); let s = sd + R(0, 0, 100, 100, sky);
    s += E(24, 20, 16, 4, '#fff', 'opacity=".85"') + E(70, 12, 12, 3, '#fff', 'opacity=".7"');
    s += P('M0 60 Q18 40 34 50 T70 44 T100 52 V100 H0Z', '#7ab84a') + P('M0 72 Q30 60 60 70 T100 66 V100 H0Z', '#5aa03a');
    // the Zeffo vault on its mesa
    s += P('M64 46 L68 30 L84 30 L88 46Z', '#8a9a7a') + P('M70 30 L76 18 L82 30Z', '#d8dcd0') + R(74, 36, 4, 6, '#2a3a2a');
    // a bogling peeking
    s += `<g transform="translate(16 70)">${E(0, 0, 3, 2.4, '#8a7a5a')}${C(-1, -.6, .5, '#1a1a1a')}${C(1, -.6, .5, '#1a1a1a')}${P('M-2.6 -1.6 L-4 -3.6 L-1.6 -2.2Z M2.6 -1.6 L4 -3.6 L1.6 -2.2Z', '#8a7a5a')}</g>`;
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
  add('han_solo', 'Echo Base Han', 'Hoth parka with a fur-lined hood, out in the snow by the Echo Base hangar doors.', (b) => {
    let s = cut(b, '<path d="M22 108', hoth());
    s = recolor(s, { '#ece6d8': '#3c5070', '#1d1d22': '#2c3a54', '#f4efe6': '#d8c8a8', '#b8b0a0': '#a89878' });
    const hood = E(50, 47, 20, 23, '#7a5a3a') + E(50, 47, 17.5, 20.5, '#2a1e14') + Array.from({ length: 26 }, (_, i) => { const a = i / 26 * Math.PI * 2; const x = 50 + Math.cos(a) * 18.8, y = 47 + Math.sin(a) * 21.8; return C(x.toFixed(1), y.toFixed(1), i % 2 ? 2.4 : 2.8, i % 3 ? '#e8dcc4' : '#c8b490'); }).join('') + Array.from({ length: 22 }, (_, i) => { const a = (i + .5) / 22 * Math.PI * 2; return C((50 + Math.cos(a) * 18).toFixed(1), (47 + Math.sin(a) * 21).toFixed(1), 1.4, '#f6eee0', 'opacity=".8"'); }).join('');
    s = before(s, '<path d="M44.8 52', hood);
    const quilt = [76, 84, 92, 100].map((y) => line(`M24 ${y} Q34 ${y + 2} 44 ${y} M56 ${y} Q66 ${y + 2} 76 ${y}`, '#26344c', .7)).join('');
    return top(s, quilt + P('M44 26.6 C48 25.4 54 25.8 58 27.6', 'none', 'stroke="#fff" stroke-width=".8" opacity=".7"') + snowfall(5, 10, .7)); });

  add('lando', 'Cloud City Lando', 'The baron administrator in his blue cape with gold lining, over the clouds of Bespin.', (b) => {
    let s = cut(b, '<path d="M2 100 C2 74', cloudCity());
    s = recolor(s, { '#3a6aa8': '#9ac0e0', '#e8d8b4': '#f4ecd8' });
    const cape = P('M34 65 C22 66 8 76 2 100 L44 100 C40 88 40 76 44 68Z', '#2a4c8c') + P('M34 65 C22 66 8 76 2 100 L6 100 C10 80 22 70 36 67Z', '#3a64b0') + line('M44 68 C40 76 40 88 44 100', '#e8c14a', 1.4) + line('M34 65 C26 66 18 70 12 78', '#e8c14a', .6, 'opacity=".7"') + C(42, 68, 1.8, '#e8c14a') + C(42, 68, .8, '#a07a1a') + line('M42 68 L58 68', '#e8c14a', .7);
    return before(s, '<path d="M43.5 55', cape); });

  add('padme', 'Queen Amidala', 'The Queen of Naboo in her throne room gown: white face, red lips and the great black headdress.', (b) => {
    let s = cut(b, '<path d="M4 100 C6 80', throne());
    s = recolor(s, { '#f2efe8': '#a81a24', '#d8d2c6': '#6a0c14', '#ecc8a8': '#f8f4f0', '#e6c0a0': '#eee8e2', '#c06070': '#c8101e', '#b0505a': '#8a0a14' });
    s = drop(s, /<circle cx="50" cy="18" r="7"[^>]*\/>|<path d="M44 16 C47 12[^>]*\/>/g);
    const fan = P('M28 46 C20 24 32 4 50 4 C68 4 80 24 72 46 C68 30 60 24 50 24 C40 24 32 30 28 46Z', '#14100c') + P('M30 40 C26 22 36 8 50 8 C64 8 74 22 70 40', 'none', 'stroke="#c8a040" stroke-width=".8"') + Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1.08 + i * 0.105); return C((50 + Math.cos(a) * 21).toFixed(1), (27 + Math.sin(a) * 21).toFixed(1), .9, '#e8c860'); }).join('') + E(30, 50, 4, 8, '#14100c') + E(70, 50, 4, 8, '#14100c');
    s = before(s, '<ellipse cx="36.8"', fan);
    const crown = P('M36 34 C40 28 60 28 64 34 L62 36 C58 32 42 32 38 36Z', '#c8a040') + C(50, 30.6, 1.6, '#c8101e') + C(50, 30.6, .6, '#ff8a8a') + C(42, 32, .7, '#e8c860') + C(58, 32, .7, '#e8c860');
    const marks = C(41.6, 50.4, .9, '#c8101e') + C(58.4, 50.4, .9, '#c8101e') + line('M50 53.4 V55.4', '#f8f4f0', .5);
    const gown = P('M30 82 L50 74 L70 82 L66 100 L34 100Z', '#c8202c', 'opacity=".6"') + Array.from({ length: 5 }, (_, i) => C(40 + i * 5, 88, .8, '#e8c860')).join('') + line('M36 92 Q50 96 64 92', '#e8c860', .6);
    return top(s, crown + marks + gown); });

  add('captain_rex', 'Lothal Veteran Rex', 'Older Rex from the rebellion days: faded paint, a scratched starbird and the long grass of Lothal.', (b) => {
    let s = cut(b, '<path d="M4 100 C6 83', lothalGrass());
    s = recolor(s, { '#2f6fe0': '#6a88a8', '#f2f2f2': '#d8d4c8', '#f4f5f6': '#e2ded2', '#d9dde2': '#c0bcb0' });
    const r = rnd(4); let sc = ''; for (let i = 0; i < 16; i++) { const x = 32 + r() * 36, y = 22 + r() * 44; sc += line(`M${x.toFixed(1)} ${y.toFixed(1)} l${(r() * 3 - 1.5).toFixed(1)} ${(r() * 2).toFixed(1)}`, '#7a7468', .4, 'opacity=".7"'); }
    const bird = `<g transform="translate(80 90) scale(.6)" opacity=".85">${P('M0 -6 L1.6 -1 L6 2 L1.4 1.6 L0 6 L-1.4 1.6 L-6 2 L-1.6 -1Z', '#b8402a')}</g>`;
    const strap = P('M22 78 L70 96 L68 100 L20 82Z', '#5a4a34') + Array.from({ length: 6 }, (_, i) => R(28 + i * 7, 80 + i * 2.6, 3, 3, '#8a7a5a', `transform="rotate(20 ${29.5 + i * 7} ${81.5 + i * 2.6})"`)).join('');
    return top(s, sc + bird + strap + line('M34 34 L40 46', '#fff', .5, 'opacity=".4"')); });

  add('obi_wan', 'Clone Wars Obi-Wan', 'General Kenobi in his clone armour plates, on the sinkhole cliffs of Utapau.', (b) => {
    let s = cut(b, '<path d="M4 100 C6 83', utapau());
    s = recolor(s, { '#6b4a2e': '#c8a878' });
    const armour = P('M38 80 Q50 76 62 80 L60 98 Q50 100 40 98Z', '#e8eaee') + P('M50 77 L62 80 L60 98 Q55 99.4 50 99.6Z', '#000', 'opacity=".1"') + line('M40 86 Q50 88 60 86 M41 92 Q50 94 59 92', '#a8aeb8', .6)
      + P('M10 90 C12 82 18 78 26 77 L30 84 C24 85 18 88 14 94Z', '#e8eaee') + line('M12 88 C16 84 22 81 28 81', '#a8aeb8', .5)
      + P('M90 90 C88 82 82 78 74 77 L70 84 C76 85 82 88 86 94Z', '#d4d8de') + line('M88 88 C84 84 78 81 72 81', '#a8aeb8', .5)
      + R(30, 96, 40, 4, '#5a3a22') + R(48, 96, 4, 4, '#a8aeb8');
    return before(s, '<path d="M43.5 55', armour); });

  add('cal_kestis', 'Poncho Cal', 'The woven poncho from Bogano, with BD-1 riding along under a big blue sky.', (b) => {
    let s = cut(b, '<g class="art-saber"', bogano());
    s = recolor(s, { '#7a5a3a': '#4a6a8a', '#8e6a44': '#5a7a9a', '#4a5a5e': '#3a3e46' });
    const weave = [82, 88, 94].map((y, i) => line(`M${24 + i * 2} ${y} L${76 - i * 2} ${y}`, i % 2 ? '#e8c860' : '#c84a2a', 1.4)).join('') + Array.from({ length: 10 }, (_, i) => P(`M${30 + i * 4.4} 84.6 l2.2 2 l-2.2 2 l-2.2 -2Z`, '#f0e8d8', 'opacity=".8"')).join('') + Array.from({ length: 12 }, (_, i) => line(`M${29 + i * 3.8} 100 v3`, '#3a5a7a', .7)).join('');
    return before(s, '<path d="M43.5 55', weave); });

  add('c3po', 'Red-Arm C-3PO', 'Goldenrod with one red arm, back at the Resistance base on D\'Qar.', (b) => {
    let s = cut(b, '<path d="M12 100 C14 86', dqar());
    s = recolor(s, { '#f0c45a': '#c42a20' });
    const arm = P('M12 100 C12 92 16 84 23 79 L28 84 C24 88 22 94 22 100Z', '#b82218') + P('M14 96 C15 90 18 85 23 81', 'none', 'stroke="#ff7a6a" stroke-width=".8" opacity=".7"') + E(24, 81.4, 3.4, 2.4, '#8a1810');
    return before(s, '<path d="M50 70 L59 70', arm); });

  add('r2d2', 'Sail Barge R2-D2', 'Serving drinks on Jabba\'s sail barge, tray on his dome, ready to launch Luke\'s saber.', (b) => {
    let s = cut(b, '<rect x="22" y="60"', dune());
    const tray = E(50, 33.6, 17, 2.2, '#6a6a72') + E(50, 33, 17, 2, '#a8acb4') + line('M33 33 H67', '#d8dce0', .5)
      + [[40, '#c84a8a'], [47, '#4ac8b8'], [56, '#e8a83a']].map(([x, c]) => P(`M${x - 1.6} 24 L${x + 1.6} 24 L${x + 1} 32 L${x - 1} 32Z`, c, 'opacity=".9"') + P(`M${x - 1.6} 24 L${x + 1.6} 24`, 'none', 'stroke="#fff" stroke-width=".4" opacity=".7"')).join('') + line('M62 32 L62 26 M60 26 H64', '#c8ccd0', .7);
    const saber = R(56, 41, 3, 1.4, '#c8ccd0', 'rx=".4"') + line('M57.5 40 V38', '#2a2d33', .6);
    return top(s, tray + saber); });

  add('y_wing', 'Gold Leader Y-wing', 'Gold Squadron colours on the run at the Death Star, with Yavin glowing below.', (b) => {
    let s = reship(b, yavin());
    s = recolor(s, { '#e07b1a': '#e8b830' });
    const stripes = R(18, 56, 64, 1.4, '#e8b830') + R(40, 14, 20, 1.2, '#e8b830') + R(18, 66, 9, 2, '#e8b830') + R(73, 66, 9, 2, '#e8b830') + `<g fill="#c8a020">${R(43, 22, 2, 4)}${R(55, 22, 2, 4)}</g>` + line('M48 30 L52 30', '#5a4a1a', .5);
    return before(s, '<rect x="46.5" y="30"', stripes); });

  root.Skins17 = { SK };
})(typeof window !== 'undefined' ? window : globalThis);

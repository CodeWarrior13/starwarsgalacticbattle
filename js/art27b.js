// Update 2.7 (test build only, not loaded by index.html yet): approved card portraits.
// Approved Dec 12, 2026: Fennec Shand, Savage Opress (more masculine), Mother Talzin (headdress on her head,
// more magick) and the Ewok Warrior. Saved renders and notes in docs/art-ref (r8-*, r9-*).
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
  root.Art6 = Object.assign(root.Art6 || {}, { savage: A.savage });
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
  root.Art7 = Object.assign(root.Art7 || {}, A);
})(window);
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

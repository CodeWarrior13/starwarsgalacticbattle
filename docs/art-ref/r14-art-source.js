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

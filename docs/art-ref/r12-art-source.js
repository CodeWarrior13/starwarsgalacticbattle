// Round 12: Kylo Ren redrawn from scratch, Chewbacca's neck, and Grogu (normal card + two skins).
(function (root) {
  const { P, E, C, R, L } = root.Art.kit; const A = root.Art12 = {};
  let gid = 0; const pre = 'a12' + Math.floor(Math.random() * 1e4).toString(36);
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
      + line('M-8 -8 Q0 -10.6 8 -8 M-6 -5.4 Q0 -7.4 6 -5.4', '#7e9e68', .5) + line('M-4 -14 Q-3.4 -17 -2.6 -14 M1 -14.6 Q1.6 -17.6 2.4 -14.6 M5 -13.4 Q6 -16 6.6 -13', '#f0ece4', .4)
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
})(window);

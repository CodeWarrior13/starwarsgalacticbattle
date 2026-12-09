// Update 2.7: card art that switches on with 2.7 (loaded only when 2.7 is on, so nothing changes before then).
// B2 super battle droid portrait, approved Dec 11. Drawn from the owner's reference photos; saved renders in
// docs/art-ref (b2-v4-portrait.png, b2-27-ingame.png).
(function (root) {
  'use strict';
  const K = root.ArtX; const A = root.Art;
  if (!K || !A || !A.addArt) return;
  const { P, E, C, R, L, LG, RG } = K;
  const T = (x, y, s, inner, extra = '') => `<g transform="translate(${x} ${y}) scale(${s})" ${extra}>${inner}</g>`;
  const glow = (c, b = 2) => `style="filter:drop-shadow(0 0 ${b}px ${c})"`;
  const bolt = (x1, y1, x2, y2, c, w = 0.9) => `<g ${glow(c, 1.4)}>${L(x1, y1, x2, y2, c, w)}${L(x1, y1, x2, y2, '#fff', w * 0.35)}</g>`;
  const bg = (stops, w = 100, h = 100) => { const [g, d] = LG(stops); return d + R(0, 0, w, h, g); };
  const limb = (x1, y1, x2, y2, w1, w2, fill, ex = '') => { const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    const q = (x, y) => `${x.toFixed(2)} ${y.toFixed(2)}`; return P(`M${q(x1 + nx * w1 / 2, y1 + ny * w1 / 2)} L${q(x2 + nx * w2 / 2, y2 + ny * w2 / 2)} L${q(x2 - nx * w2 / 2, y2 - ny * w2 / 2)} L${q(x1 - nx * w1 / 2, y1 - ny * w1 / 2)}Z`, fill, ex); };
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
  // The Geonosis droid foundry behind him: molten light from below, a catwalk, hanging hooks with droid shells
  // coming down the line, pipes, and sparks.
  const foundry = () => { let g = bg([[0, '#1a0e0a'], [0.55, '#3a1a0e'], [1, '#5a2410']]);
    g += E(50, 104, 70, 26, '#ff6a1a', 'opacity=".35"') + E(50, 104, 40, 14, '#ffb43a', 'opacity=".3"');
    g += [6, 30, 70, 94].map((x, i) => R(x - 4, 0, 8, 100, i % 3 ? '#1e120c' : '#24160e') + L(x - 4, 0, x - 4, 100, '#3a2416', 0.4) + [20, 46, 72].map((yy) => R(x - 5, yy, 10, 2, '#2e1c12')).join('')).join('');
    g += R(0, 34, 100, 3, '#2a1a10') + Array.from({ length: 20 }, (_, i) => L(i * 5, 34, i * 5 + 2, 37, '#1a0e08', 0.4)).join('') + R(0, 37, 100, 0.6, '#ff8a3a', 'opacity=".25"');
    g += [[18, 0.5], [42, 0.42], [60, 0.46], [84, 0.5]].map(([hx, k]) => L(hx, 0, hx, 14, '#3a2a20', 0.5) + P(`M${hx - 1.4} 14 L${hx + 1.4} 14 L${hx + 0.6} 16 L${hx - 0.6} 16Z`, '#3a2a20')
      + T(hx, 26, k, P('M-8 -10 C-9 -4 -8 2 -6 6 C-2 8 2 8 6 6 C8 2 9 -4 8 -10 C4 -13 -4 -13 -8 -10Z', '#4a3a34') + P('M-8 -10 C-4 -13 4 -13 8 -10 C4 -11 -4 -11 -8 -10Z', '#6a5850'), 'opacity=".75"')).join('');
    g += [[12, 60], [26, 52], [74, 56], [88, 62], [50, 46]].map(([sx, sy]) => C(sx, sy, 0.5, '#ffd08a', `opacity=".9" ${glow('#ff8a3a', 1.4)}`) + L(sx, sy, sx + 1.6, sy + 2.4, '#ffb43a', 0.25)).join('');
    return g; };
  const b2Portrait = () => {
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
    return foundry() + T(50, 226, 2.05, b2Front() + d); };
  root.Art27 = { b2: b2Portrait };
  A.addArt('char', 'b2_droid', b2Portrait);
})(window);

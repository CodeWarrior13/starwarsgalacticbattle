// C-3PO in his famous pose (round 19): slim build, turned a little to the side, his right hand raised in a
// wave beside his head and his left arm across his middle. The chest is closed: no wires showing.
// opt.arm: colours for his left arm (the one across his body). Gold by default; red for the Red-Arm skin.
(function (root) {
  const { P, E, C, R } = root.Art.kit;
  let n = 0;
  const G = (pre, stops, x1, y1, x2, y2, rad) => { const id = `${pre}${++n}`; const st = stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('');
    return [`url(#${id})`, rad ? `<defs><radialGradient id="${id}" cx="${x1}" cy="${y1}" r="${x2}">${st}</radialGradient></defs>` : `<defs><linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${st}</linearGradient></defs>`]; };
  const ln = (d, c, w, x = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  function threepio(opt = {}) {
    const pre = `tp${Math.floor(Math.random() * 1e6).toString(36)}`;
    const red = !!opt.red;
    const [gold, gd1] = G(pre, [[0, '#fff3b8'], [0.3, '#f0c654'], [0.62, '#c98e22'], [1, '#7a4c0e']], 0, 0, 1, 1);
    const [goldV, gd2] = G(pre, [[0, '#ffe9a0'], [0.45, '#e2ae3c'], [1, '#8a5a12']], 0, 0, 0, 1);
    const [head, gd3] = G(pre, [[0, '#fff8d6'], [0.35, '#f4cc5c'], [0.75, '#c48a22'], [1, '#7a4c0e']], 0.36, 0.28, 0.78, 0, true);
    const [rim, gd4] = G(pre, [[0, '#7a4c0e', 0], [0.7, '#7a4c0e', 0], [1, '#4a2c06', 0.55]], 0.5, 0.45, 0.62, 0, true);
    const A = red ? ['#d8382a', '#a81e14', '#6a0e08', '#ff8a70'] : ['#f0c654', '#c98e22', '#7a4c0e', '#fff3b8'];
    const [armG, gd5] = G(pre, [[0, A[3]], [0.35, A[0]], [0.7, A[1]], [1, A[2]]], 0, 0, 1, 1);
    let s = gd1 + gd2 + gd3 + gd4 + gd5;
    // ---- far arm first (his left, across the middle) so the body overlaps its shoulder ----
    const farArm = () => {
      let a = '';
      // upper arm: shoulder (69 56) down to elbow (76 75)
      a += C(67.8, 56.8, 4.2, A[1]) + C(67.8, 56.8, 3.4, A[0]);
      a += P('M64.8 56 C70 54.6 74.8 57.4 76.4 62.4 L79.8 74 C80 78.6 74.4 79.6 72.2 76.6 L66.8 64.6 Z', armG);
      a += ln('M70 60 L76 73', A[2], 0.6, 'opacity=".5"') + ln('M67.6 57 C70 56.4 72.6 57.4 73.6 59.6', A[3], 0.7, 'opacity=".8"');
      return a; };
    const farFore = () => { let a = '';
      // elbow joint
      a += C(75.6, 75.4, 3.2, A[1]) + C(75.6, 75.4, 1.9, A[2]) + C(75, 74.8, 0.8, A[3], 'opacity=".8"');
      // forearm across the stomach to the hand at (58 82)
      a += P('M78.4 73 C75 79.4 66.6 84 60.4 85 L58 79 C63.6 77.8 69.6 75 72.8 70.6 Z', armG) + R(68.4, 74.8, 3.4, 5.6, A[1], 'rx=".8" transform="rotate(-62 70 77.6)"') + R(62, 78.4, 2.6, 5.6, A[1], 'rx=".7" transform="rotate(-70 63.3 81.2)"');
      a += ln('M75 75.6 C70 79 65 80.8 60.4 81.8', A[3], 0.6, 'opacity=".7"') + ln('M72.6 73.4 L74.4 77', A[2], 0.5) + ln('M67 77 L68 80.6', A[2], 0.5);
      if (red) a += ln('M69.6 76 L70.6 79.4', '#3a0604', 0.4) + ln('M64 78.6 L64.8 81.6', '#3a0604', 0.4) + R(66.6, 77.6, 2.2, 1.2, '#4a0a06', 'rx=".3" transform="rotate(-16 67.7 78.2)"');
      // hand: dark palm with gold (or red) finger plates, fingers loosely curled
      a += E(58.2, 81.4, 2.4, 2.4, '#2a1c0c') + R(59.4, 79.2, 3.4, 4.4, A[1], 'rx="1"');
      a += [[54.6, 79.2], [53.8, 81], [53.8, 82.8], [54.4, 84.6]].map(([x, y], i) => `<g transform="rotate(${4 + i * 7} ${x + 2.4} ${y})">${R(x - 2.2, y - 0.8, 4.8, 1.6, '#2a1c0c', 'rx=".8"')}${R(x - 2, y - 0.62, 2, 1.24, i % 2 ? A[1] : A[0], 'rx=".55"')}${R(x + 0.2, y - 0.62, 1.6, 1.24, i % 2 ? A[0] : A[1], 'rx=".5"')}${C(x + 0.1, y, 0.28, '#1a1006')}</g>`).join('');
      a += `<g transform="rotate(-38 58 78.6)">${R(56.6, 74.6, 1.7, 5, '#2a1c0c', 'rx=".8"')}${R(56.75, 74.8, 1.4, 2.2, A[0], 'rx=".6"')}${C(57.45, 77.4, 0.28, '#1a1006')}</g>`;
      return a;
    };
    // ---- raised arm (his right): shoulder (35 56) out to elbow (22 67), forearm up to the hand at (19 35) ----
    const upArm = () => {
      let a = '';
      a += P('M37.4 54.4 C32.6 54.8 28 57.6 25.6 61.4 L20.8 66.4 C19 69.4 22.8 72.4 25.2 70 L30.6 64.8 C33.4 62.2 36.4 60.6 38.6 59.6 Z', gold);
      a += ln('M35 56.2 C31 56.4 28 58.6 26 61.6', '#fff3b8', 0.8, 'opacity=".75"') + ln('M33 59.6 L25 67', '#7a4c0e', 0.5, 'opacity=".6"');
      // elbow
      a += C(22.4, 68.2, 3.2, '#c98e22') + C(22.4, 68.2, 1.9, '#7a4c0e') + C(21.8, 67.6, 0.8, '#fff3b8', 'opacity=".8"');
      // forearm up
      a += P('M19.8 67 C18.4 60 18 52 18.6 44 L23.8 44 C24 52 24.6 60 25.4 67.6 Z', goldV);
      a += ln('M20 64 C19.4 58 19.2 51 19.6 45', '#fff3b8', 0.7, 'opacity=".8"') + ln('M24 64 C23.6 58 23.4 51 23.4 45', '#7a4c0e', 0.5, 'opacity=".6"');
      a += R(18.3, 46.4, 5.8, 1.3, '#a8741c', 'rx=".4"') + R(18.3, 49, 5.8, 0.7, '#8a5a12', 'rx=".3"');
      // wrist and open hand, palm out, fingers up (like his wave)
      a += R(18.6, 41.6, 5.2, 2.8, '#7a4c0e', 'rx=".8"') + P('M17.6 42 C17 38 17.6 35 19 33.6 L24.4 33.6 C25.6 35 25.8 38.4 25 42 Z', '#2a1c0c');
      a += [[17.8, -12], [19.6, -4], [21.6, 2], [23.6, 10]].map(([x, r], i) => { const h = [6.4, 7.4, 7.2, 6.2][i]; return `<g transform="rotate(${r} ${x + 0.8} 34)">${R(x, 34 - h, 1.6, h, '#2a1c0c', 'rx=".7"')}${R(x + 0.1, 34 - h + 0.2, 1.4, h * 0.42, '#e8b840', 'rx=".6"')}${R(x + 0.1, 34 - h * 0.5, 1.4, h * 0.32, '#c98e22', 'rx=".5"')}${C(x + 0.8, 34 - h * 0.54, 0.3, '#1a1006')}</g>`; }).join('');
      a += `<g transform="rotate(-28 18.4 39.6)">${R(16.8, 34.6, 1.7, 5.4, '#2a1c0c', 'rx=".8"')}${R(16.95, 34.8, 1.4, 2.4, '#e8b840', 'rx=".6"')}${C(17.65, 37.6, 0.3, '#1a1006')}</g>`;
      a += [[19.6, 38.6], [22.4, 38.2], [20.8, 40.4]].map(([x, y]) => C(x, y, 0.5, '#c98e22', 'opacity=".55"')).join('');
      return a;
    };
    s += farArm();
    // ---- body: slim, flat-chested torso like the real suit, turned a little to his left ----
    // pelvis "trunks" plate with its curved lower edge
    s += P('M38.6 89 C42 87 47 86.4 52 86.4 C57 86.4 62 87 65.4 89 L67.6 100 L36.4 100 Z', gold);
    s += P('M42.6 91 C46 89.8 58 89.8 61.4 91 L62.6 100 L41.4 100 Z', '#c48a22') + ln('M42.6 91 C46 89.8 58 89.8 61.4 91', '#fff3b8', 0.5, 'opacity=".7"') + ln('M47 100 C47.6 95 49.6 93 52 93 C54.4 93 56.4 95 57 100', '#7a4c0e', 0.6) + C(52, 96.6, 1.4, '#d8a838') + C(52, 96.6, 0.6, '#7a4c0e');
    // waist: narrow, closed, armoured bands (no wires showing)
    s += P('M42.4 78.6 C46 80.4 58 80.4 61.6 78.6 L63 89 C58 90.6 46 90.6 41 89 Z', '#9a6612');
    s += [80.6, 83.2, 85.8].map((y, i) => P(`M${42.2 - i * 0.3} ${y} C46 ${y + 1.6} 58 ${y + 1.6} ${61.8 + i * 0.3} ${y} L${62 + i * 0.3} ${y + 2} C58 ${y + 3.4} 46 ${y + 3.4} ${42 - i * 0.3} ${y + 2} Z`, i % 2 ? '#d8a838' : '#e8b840') + ln(`M${42.2 - i * 0.3} ${y + 2} C46 ${y + 3.4} 58 ${y + 3.4} ${62 + i * 0.3} ${y + 2}`, '#5a3404', 0.45)).join('');
    // ribcage / torso shell: broad at the shoulders, tapering hard into the waist
    s += P('M34.6 56.4 C35.4 51.8 41 49.4 52 49 C63 49.4 68.4 51.8 69.2 56.4 C69.6 63 67.4 70 63.4 79.4 C58 81.4 46 81.4 40.6 79.4 C36.8 70 34.2 63 34.6 56.4 Z', gold);
    // the turn: far side in shade
    s += P('M57 49.2 C63.4 49.6 68.4 51.8 69.2 56.4 C69.6 63 67.4 70 63.4 79.4 C61 80.3 59 80.8 57 81 C60.4 71 61 60 57 49.2 Z', '#5a3404', 'opacity=".26"');
    // breastplate like the real suit: broad across the top, ending in a shallow point, with a soft centre ridge
    s += P('M37.4 55.2 C42 52.8 62 52.8 66.6 55.2 L65.2 67.4 L52 72.4 L38.8 67.4 Z', '#f0c654') + P('M37.4 55.2 C42 52.8 62 52.8 66.6 55.2 L66.4 56.8 C62 54.6 42 54.6 37.6 56.8 Z', '#fff3b8', 'opacity=".7"');
    s += P('M52 55 L66.4 56.4 L65.2 67.4 L52 72.4 Z', '#7a4c0e', 'opacity=".14"') + ln('M38.8 67.4 L52 72.4 L65.2 67.4', '#7a4c0e', 0.65) + ln('M52 55.4 V71.6', '#fff3b8', 0.5, 'opacity=".55"') + ln('M52.6 55.4 V71.6', '#a8741c', 0.4, 'opacity=".6"');
    // collar ring and the shoulder plates (arms come out from under these)
    s += P('M42 50.4 C46 48.4 58 48.4 62 50.4 L60.8 54 C56 52.6 48 52.6 43.2 54 Z', '#d8a838') + ln('M43.2 54 C48 52.6 56 52.6 60.8 54', '#7a4c0e', 0.6);
    // rib definition down the sides of the torso, below the chest plate
    s += [72.6, 75.4].map((y) => ln(`M${39.6 + (y - 72) * 0.3} ${y} L${44.6} ${y + 0.4} M${59.4} ${y + 0.4} L${64.2 - (y - 72) * 0.3} ${y}`, '#7a4c0e', 0.55)).join('') + ln('M52 72.6 V79.8', '#7a4c0e', 0.5, 'opacity=".55"') + ln('M46 71.4 L45 79.4 M58 71.4 L59 79.4', '#a8741c', 0.5, 'opacity=".7"');
    // the round chest plate on his right side, with its rings
    s += C(45, 62.6, 4.4, '#a8741c') + C(45, 62.6, 3.7, '#f0c654') + C(45, 62.6, 2.8, '#d8a838') + C(45, 62.6, 2, '#f4cc5c') + C(45, 62.6, 1.2, '#c98e22') + C(45, 62.6, 0.55, '#7a4c0e');
    s += `<path d="M41.8 60.2 A3.7 3.7 0 0 1 47.4 59.8" stroke="#fff8d6" stroke-width=".6" fill="none" opacity=".85"/>`;
    // power couplings on the other side of the plate
    s += R(55.6, 59.4, 6, 2.6, '#a8741c', 'rx=".6"') + R(56.4, 60.1, 1.3, 1.3, '#5a3404') + R(58.6, 60.1, 1.3, 1.3, '#5a3404') + C(58.4, 66, 1.3, '#a8741c') + C(58.4, 66, 0.55, '#4a2c06') + ln('M54.4 65 H56.4', '#7a4c0e', 0.5);
    // highlight down the near side of the torso
    s += P('M36.6 58 C37 64 38.6 70.6 41.6 77.4 L40.6 77.8 C37.6 71 35.6 64.6 35.4 58.4 Z', '#fff3b8', 'opacity=".55"');
    // shoulder joints: round caps the arms hang from
    s += C(36.4, 56.6, 4.4, '#c98e22') + C(36.4, 56.6, 3.6, '#e8b840') + P('M33 55 A4 4 0 0 1 39.6 53.6', 'none', 'stroke="#fff3b8" stroke-width=".6" opacity=".8"');
    s += farFore();
    s += upArm();
    // shoulder plates sit on top of the arm joints so the arms come out of the body
    s += P('M33.4 57 C33.6 52.8 37.8 50.4 43 50.4 L42.4 55.2 C39.4 55.2 36 56.4 33.6 59 Z', '#f4cc5c') + ln('M33.6 59 C36 56.4 39.4 55.2 42.4 55.2', '#7a4c0e', 0.5);
    s += P('M70.4 57 C70.2 52.8 66 50.4 60.8 50.4 L61.4 55.2 C64.4 55.2 67.8 56.4 70.2 59 Z', A[1] === '#a81e14' ? '#c98e22' : '#b07818') + ln('M70.2 59 C67.8 56.4 64.4 55.2 61.4 55.2', '#5a3404', 0.5);
    // ---- neck: ribbed strut with the twin cables ----
    s += R(46.4, 40, 10.4, 10.6, '#6a4a14', 'rx="1"') + [41.6, 43.4, 45.2, 47, 48.8].map((y) => R(45.8, y, 11.6, 1, '#b8882a', 'rx=".4"')).join('') + ln('M48.6 40 V50.4', '#2a1c0c', 0.8) + ln('M54.6 40 V50.4', '#2a1c0c', 0.8);
    // ---- head, tilted a few degrees ----
    let h = '';
    h += P('M40.6 26 C40.6 12.6 46 8.4 52 8.4 C58 8.4 63.4 12.6 63.4 26 L62.4 34.6 C60.6 40 57 43.2 52 43.2 C47 43.2 43.4 40 41.6 34.6 Z', head);
    h += P('M40.6 26 C40.6 12.6 46 8.4 52 8.4 C58 8.4 63.4 12.6 63.4 26 L62.4 34.6 C60.6 40 57 43.2 52 43.2 C47 43.2 43.4 40 41.6 34.6 Z', rim);
    h += P('M44 14.6 C46.6 10.6 52 9.8 52 9.8 L52 13 C48.4 13 46 14.8 45 17.4 Z', '#fffbe8', 'opacity=".7"');
    h += ln('M52 9 V19', '#a8741c', 0.6, 'opacity=".55"');
    // brow ridge and the face plate seams
    h += `<path d="M42 21.8 Q52 18.8 62 21.8" stroke="#8a5a12" stroke-width="1" fill="none"/><path d="M42.4 22.8 Q52 20 61.6 22.8" stroke="#fff3b8" stroke-width=".45" fill="none" opacity=".7"/>`;
    h += ln('M42.6 30.6 C44 36.6 47.6 40.6 52 40.8 C56.4 40.6 60 36.6 61.4 30.6', '#8a5a12', 0.6, 'opacity=".7"');
    // eyes: deep sockets with yellow glow
    h += `${C(46.8, 27.2, 3.3, '#8a5a12')}${C(57.2, 27.2, 3.3, '#8a5a12')}${C(46.8, 27.2, 2.7, '#c48a22')}${C(57.2, 27.2, 2.7, '#c48a22')}<g style="filter:drop-shadow(0 0 .8px #ffd84a)">${C(46.8, 27.2, 2.1, '#ffd25a')}${C(57.2, 27.2, 2.1, '#ffd25a')}</g>${C(46.8, 27.2, 1.3, '#ffe9a0')}${C(57.2, 27.2, 1.3, '#ffe9a0')}${C(46.8, 27.2, 0.5, '#d89a2a')}${C(57.2, 27.2, 0.5, '#d89a2a')}${C(46, 26.4, 0.45, '#fffbe8')}${C(56.4, 26.4, 0.45, '#fffbe8')}`;
    // nose and the little mouth slot
    h += P('M51 30.4 L53 30.4 L53.4 35 L50.6 35 Z', '#c48a22') + ln('M51 30.6 L50.7 34.8', '#fff3b8', 0.4, 'opacity=".7"');
    h += R(49.6, 36.9, 4.8, 1.2, '#6a4410', 'rx=".5"') + R(49.6, 36.9, 4.8, 0.4, '#a8741c', 'rx=".2"');
    // the side plate seams at the temples
    h += ln('M42.4 24 L41.8 32', '#8a5a12', 0.5) + ln('M61.6 24 L62.2 32', '#8a5a12', 0.5);
    s += `<g transform="rotate(-6 52 42)">${h}</g>`;
    // card framing: from the end of the torso up
    const k = 1.18; return `<g transform="translate(${(52 - 52 * k).toFixed(2)} ${(5 - 7 * k).toFixed(2)}) scale(${k})">${s}</g>`;
  }
  root.Threepio19 = threepio;
})(window);

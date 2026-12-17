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
      a += P('M65.6 54.6 C71.4 53.4 76 56.6 77.2 62 L80.4 74 C80.6 78.6 74.6 79.6 72.4 76.6 L67.6 64.4 Z', armG);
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
      a += E(58.2, 81.2, 2.2, 2, '#3a2810') + [[54.4, 79.2], [53.8, 81], [54, 82.8], [54.8, 84.4]].map(([x, y], i) => R(x - 3, y - 0.7, 4.8, 1.4, i % 2 ? A[1] : A[0], `rx=".6" stroke="#3a2208" stroke-width=".25" transform="rotate(${6 + i * 6} ${x} ${y})"`) + C(x - 0.4, y, 0.3, '#1a1006') + C(x + 1.2, y, 0.3, '#1a1006')).join('') + R(57, 77.6, 3.6, 1.4, A[0], 'rx=".6" stroke="#3a2208" stroke-width=".25" transform="rotate(-30 58.8 78.3)"');
      return a;
    };
    // ---- raised arm (his right): shoulder (35 56) out to elbow (22 67), forearm up to the hand at (19 35) ----
    const upArm = () => {
      let a = '';
      a += P('M37 54.6 C32 54 27 57 25 61 L20.6 66.4 C18.8 69.4 22.8 72.4 25.2 70 L30.4 64.6 C33.6 61.6 37.6 60 39 58.6 Z', gold);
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
      a += `<g transform="rotate(-48 17.6 39.4)">${R(13.4, 38.6, 4.4, 1.6, '#2a1c0c', 'rx=".7"')}${R(13.6, 38.8, 2.2, 1.2, '#e8b840', 'rx=".5"')}</g>`;
      a += [[19.6, 38.6], [22.4, 38.2], [20.8, 40.4]].map(([x, y]) => C(x, y, 0.5, '#c98e22', 'opacity=".55"')).join('');
      return a;
    };
    s += farArm();
    // ---- body: slim torso turned a little to his left ----
    // pelvis + hips (bottom of the frame)
    s += P('M38 88 C40 86 46 85 52 85 C58 85 63 86 65 88 L68 100 L35 100 Z', gold);
    s += P('M43 90 C47 89 57 89 60 90 L59 100 L44 100 Z', '#b8801c') + ln('M44 92 H59 M44.4 95.4 H58.6', '#7a4c0e', 0.6) + C(51.6, 97.4, 1.8, '#d8a838') + C(51.6, 97.4, 0.8, '#7a4c0e');
    // waist: closed, ribbed gold midsection (no wires)
    s += P('M41 79 C45 81 58 81 62 79 L63 88 C58 90 45 90 40 88 Z', '#b07818');
    s += [81.6, 83.8, 86].map((y) => ln(`M41.4 ${y} C46 ${y + 1.4} 57 ${y + 1.4} 62.4 ${y}`, '#e8b840', 0.9) + ln(`M41.6 ${y + 0.8} C46 ${y + 2.2} 57 ${y + 2.2} 62.4 ${y + 0.8}`, '#6a4008', 0.5)).join('');
    // chest plate: shoulders to the waist
    s += P('M33.6 56 C34 51.6 40 49 52 48.6 C63.6 49 68.4 51.6 69 56 C69.6 64 66.4 74 62 80 C56 82.4 47 82.4 41 80 C37 74 33.4 64 33.6 56 Z', gold);
    // turn: the far side of the chest sits in shade
    s += P('M56 49 C63.6 49.4 68.4 51.6 69 56 C69.6 64 66.4 74 62 80 C60 80.8 58 81.3 56 81.6 C59.6 72 60.4 60 56 49 Z', '#5a3404', 'opacity=".26"');
    // collar ring and shoulder plates
    s += P('M42 50.4 C46 48.4 58 48.4 62 50.4 L60.6 53.6 C56 52 48 52 43.4 53.6 Z', '#d8a838') + ln('M43.4 53.6 C48 52 56 52 60.6 53.6', '#7a4c0e', 0.6);
    s += P('M33.6 56.4 C34 52.6 38 50.6 43 50.6 L42 56 C39 56 36 57 33.8 59.2 Z', '#f4cc5c') + P('M69 56.4 C68.4 52.6 65 50.6 60.6 50.6 L61.4 56 C64.2 56 66.8 57 68.8 59.2 Z', '#b07818');
    // breast plates and the centre seam
    s += ln('M51.6 53.6 V79.6', '#7a4c0e', 0.6, 'opacity=".7"') + ln('M38 61 C42 63.6 47 64 51.6 63.4 C56 64 61 63.6 65 61', '#7a4c0e', 0.6, 'opacity=".75"');
    s += ln('M38.4 60.4 C42 62.6 47 63 51 62.6', '#fff3b8', 0.6, 'opacity=".7"');
    // the round chest plate with its rings (closed, gold)
    s += C(44.6, 70, 6.2, '#c98e22') + C(44.6, 70, 5.4, '#f0c654') + C(44.6, 70, 4.2, '#d8a838') + C(44.6, 70, 3.1, '#f4cc5c') + C(44.6, 70, 2, '#c98e22') + C(44.6, 70, 1, '#7a4c0e');
    s += `<path d="M40 66.6 A5.4 5.4 0 0 1 48 66" stroke="#fff8d6" stroke-width=".7" fill="none" opacity=".85"/>`;
    // small greebles and power couplings
    s += R(56.6, 66, 5, 2.4, '#a8741c', 'rx=".6"') + R(57.4, 66.6, 1.2, 1.2, '#5a3404') + R(59.6, 66.6, 1.2, 1.2, '#5a3404') + C(59.2, 72.6, 1.2, '#a8741c') + C(59.2, 72.6, 0.5, '#4a2c06');
    // highlight down the near side of the chest
    s += P('M36 58 C36.6 64 38.6 70.6 41.6 76 L40.4 76.4 C37.4 71 35.2 64.6 34.8 58.4 Z', '#fff3b8', 'opacity=".55"');
    s += farFore();
    s += upArm();
    // ---- neck: ribbed strut with the twin cables ----
    s += R(46.4, 40, 10.4, 10.6, '#6a4a14', 'rx="1"') + [41.6, 43.4, 45.2, 47, 48.8].map((y) => R(45.8, y, 11.6, 1, '#b8882a', 'rx=".4"')).join('') + ln('M48.6 40 V50.4', '#2a1c0c', 0.8) + ln('M54.6 40 V50.4', '#2a1c0c', 0.8);
    // ---- head, tilted a few degrees ----
    let h = '';
    h += C(39.6, 27.6, 3.2, '#b8882a') + C(39.6, 27.6, 1.5, '#7a4c0e') + C(64.4, 27.6, 3.2, '#a07018') + C(64.4, 27.6, 1.5, '#6a4008');
    h += P('M40.6 26 C40.6 12.6 46 8.4 52 8.4 C58 8.4 63.4 12.6 63.4 26 L62.4 34.6 C60.6 40 57 43.2 52 43.2 C47 43.2 43.4 40 41.6 34.6 Z', head);
    h += P('M40.6 26 C40.6 12.6 46 8.4 52 8.4 C58 8.4 63.4 12.6 63.4 26 L62.4 34.6 C60.6 40 57 43.2 52 43.2 C47 43.2 43.4 40 41.6 34.6 Z', rim);
    h += P('M44 14.6 C46.6 10.6 52 9.8 52 9.8 L52 13 C48.4 13 46 14.8 45 17.4 Z', '#fffbe8', 'opacity=".7"');
    h += ln('M52 9 V19', '#a8741c', 0.6, 'opacity=".55"');
    // brow ridge and the face plate seams
    h += `<path d="M42 21.8 Q52 18.8 62 21.8" stroke="#8a5a12" stroke-width="1" fill="none"/><path d="M42.4 22.8 Q52 20 61.6 22.8" stroke="#fff3b8" stroke-width=".45" fill="none" opacity=".7"/>`;
    h += ln('M42.6 30.6 C44 36.6 47.6 40.6 52 40.8 C56.4 40.6 60 36.6 61.4 30.6', '#8a5a12', 0.6, 'opacity=".7"');
    // eyes: deep sockets with yellow glow
    h += `<g style="filter:drop-shadow(0 0 1.2px #ffd84a)">${C(46.8, 27, 3.4, '#5a3a0c')}${C(57.2, 27, 3.4, '#5a3a0c')}${C(46.8, 27, 2.5, '#ffe080')}${C(57.2, 27, 2.5, '#ffe080')}${C(46.8, 27, 1.3, '#f0a020')}${C(57.2, 27, 1.3, '#f0a020')}${C(46.8, 27, 0.6, '#3a2208')}${C(57.2, 27, 0.6, '#3a2208')}${C(47.4, 26.2, 0.5, '#fff')}${C(57.8, 26.2, 0.5, '#fff')}</g>`;
    // nose and the little mouth slot
    h += P('M51 30.4 L53 30.4 L53.4 35 L50.6 35 Z', '#c48a22') + ln('M51 30.6 L50.7 34.8', '#fff3b8', 0.4, 'opacity=".7"');
    h += R(49.4, 36.8, 5.2, 2, '#3a2208', 'rx=".5"') + R(49.8, 37.2, 4.4, 0.6, '#7a4c0e', 'rx=".3"');
    // the side plate seams at the temples
    h += ln('M42.4 24 L41.8 32', '#8a5a12', 0.5) + ln('M61.6 24 L62.2 32', '#8a5a12', 0.5);
    s += `<g transform="rotate(-6 52 42)">${h}</g>`;
    return s;
  }
  root.Threepio19 = threepio;
})(window);

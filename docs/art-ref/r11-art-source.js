// Round 11 card fixes: Boba (round 9 body + detailed helmet + battle damage, wider neck) and Kylo's neck.
(function (root) {
  const { P, E, C, R, L } = root.Art.kit; const A8 = root.Art8; const A11 = root.Art11 = {};
  const line = (d, c, w, x = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  A11.boba4 = () => {
    let s = A8.boba2().replace(/<path d="M60 76 C65 78 70 82 73 90"[^>]*\/>/, '').replace(/<ellipse cx="(61\.6|64|66\.4|68\.6|70\.4|71\.8)" cy="(76\.8|78|79\.8|82\.2|84\.8|87\.6)"[^>]*\/>/g, ''); const h2 = s.indexOf('<path d="M34 44 C34 27.5 41 21.5 50 21.5 C59 21.5 66 27.5 66 44 L66 61 L34 61Z"'); s = s.slice(0, h2);
    // a broader neck, ribbed undersuit, with a shadow where the helmet sits
    const nk = P('M42.4 57 L57.6 57 L58.6 72 L41.4 72Z', '#2a2c2e') + P('M50 57 L57.6 57 L58.6 72 L50 72Z', '#000', 'opacity=".25"') + [60, 63, 66, 69].map((y) => line(`M42.6 ${y} Q50 ${y + 1} 57.4 ${y}`, '#3e4246', .6)).join('') + R(42, 57, 16, 3, '#000', 'opacity=".35"');
    const bodyAt = s.indexOf('<path d="M4 100 C6 77.4'); s = bodyAt > 0 ? s.slice(0, bodyAt) + nk + s.slice(bodyAt) : s + nk;
    const b3 = A8.boba3(); const defs = (b3.match(/^<defs>[\s\S]*?<\/defs>/) || [''])[0]; const h3 = b3.indexOf('<path d="M34 44 C34 27.5'); let helm = b3.slice(h3);
    s = defs + s + helm;
    // side crevices: the grooves down each side of the dome and round the ear caps
    s += line('M36.4 30 C35.4 36 35.2 42 35.6 47', '#2a3826', .7) + line('M63.6 30 C64.6 36 64.8 42 64.4 47', '#24321f', .7) + line('M37.6 28 C37 33 36.8 37 37 40', '#6e8a5c', .4, 'opacity=".7"');
    // battle marks: dinks, dents, scrapes and a scorch across the cheek
    const dink = (x, y, r) => C(x, y, r, '#2a3826') + P(`M${x - r} ${y} A${r} ${r} 0 0 1 ${x + r} ${y}`, 'none', `stroke="#9ab08a" stroke-width=".35" opacity=".8"`);
    s += dink(40.6, 27.6, .9) + dink(55.6, 28.4, .7) + dink(60.4, 47.6, .8) + dink(39.4, 46.6, .6) + dink(63.4, 55.2, .5) + dink(52.6, 24.2, .5);
    s += line('M42 30.4 L47.6 27.8 M43 31.6 L46 30.2', '#d8d4c0', .35, 'opacity=".8"') + line('M57 45 L62 41.6 M57.6 46.6 L61 44.4', '#d8d4c0', .35, 'opacity=".7"') + line('M38.4 50.4 L42 52.6', '#d8d4c0', .35, 'opacity=".7"');
    s += E(59.6, 53.6, 3.4, 1.6, '#1a1c14', 'opacity=".45" transform="rotate(-24 59.6 53.6)"') + line('M45.6 23.2 L44.4 26.4 L46 28', '#1e2a1a', .45);
    // rangefinder stalk detail: a hinge, rivets and a cable
    s += C(66.6, 39, 1.2, '#2a2d32') + C(66.6, 39, .5, '#8a8e96') + line('M67.2 37 C68.6 30 69 24 69.6 20', '#1a1c20', .4) + [22, 26, 30].map((y) => C(69.2 - (30 - y) * .03, y, .35, '#8a8e96')).join('');
    return s; };
  // Kylo's base card with a neck: the helmet sits on a dark neck and a quilted cowl joins it to the shoulders
  A11.kyloNeck = (svg) => { const k = svg.indexOf('<path d="M34 44 C34 27.5 41 21.5 50 21.5 C59 21.5 66 27.5 66 44 L65 62'); if (k < 0) return svg;
    const add = P('M41.6 60 L58.4 60 L59.6 76 L40.4 76Z', '#0e0e10') + P('M50 60 L58.4 60 L59.6 76 L50 76Z', '#000', 'opacity=".3"') + line('M42 66 Q50 67.4 58 66 M41.6 70 Q50 71.4 58.4 70', '#26262a', .6)
      + P('M34 72 Q50 64.6 66 72 L64 78.6 Q50 72.4 36 78.6Z', '#202024') + line('M36 74 Q50 67.6 64 74', '#34343a', .5) + line('M40 73 L39 77 M45 71 L44.4 75.6 M50 70.4 V75 M55 71 L55.6 75.6 M60 73 L61 77', '#141416', .5);
    return svg.slice(0, k) + add + svg.slice(k); };
})(window);

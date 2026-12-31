// Season marks: every season you reach a league, that league's frame and every league frame below it earn the season's
// number (S5, S6…). You choose which one each frame shows. Kept in h.soc.sr { season: best step, 0-18 } and h.soc.fs
// { frame: season, 0 = none }. Other players see the number on the frame you wear (one small field, sm, on your public card).
(function (root) {
  'use strict';
  if (root.Seal27) return;
  // The step on the ladder each league frame asks for that season (0 = Bronze I … 11 = Kyber III, 12 = Legend I … 18 = Chosen One).
  const NEED = { bronze: 0, silver: 3, gold: 6, gilded3: 8, kyber: 9, kyberheart: 11, legend: 12, ember: 14, orrery: 15, balance: 18 };
  const LG = { bronze: 'Bronze', silver: 'Silver', gold: 'Gold', gilded3: 'Gold III', kyber: 'Kyber', kyberheart: 'Kyber III', legend: 'Legend', ember: 'Legend III', orrery: 'Grand Master', balance: 'Chosen One' };
  const COL = { bronze: ['#ffd9b0', '#8a4a1c'], silver: ['#f4f8ff', '#5a6880'], gold: ['#fff2b8', '#9a6a08'], gilded3: ['#fff2b8', '#9a6a08'], kyber: ['#dff8ff', '#1c5ea8'], kyberheart: ['#dff8ff', '#1c5ea8'], legend: ['#f2dcff', '#6a28a8'], ember: ['#ffe2b0', '#a83a10'], orrery: ['#ffe8b0', '#6a3a9a'], balance: ['#fff6dc', '#8a1a14'] };
  const HN = () => root.HN; const SO = () => (HN() && HN().social) || null;
  const soc = () => { try { return SO().P2().soc; } catch (e) { return null; } };
  const label = (n) => HN().seasonLabel(n);
  const list = (frame) => { const s = soc(); if (!s || !(frame in NEED)) return []; return [...new Set([s.sr, s.srf].flatMap((o) => Object.entries(o || {}).filter(([, v]) => v >= NEED[frame]).map(([k]) => +k)))].sort((a, b) => a - b); };
  // Gold lettering, from season 6: that season you reached this frame's league on the ground and with your fleet.
  const gold = (frame, n) => { const s = soc(); return !!(s && n >= 6 && [s.sr, s.srf].every((o) => o && o[n] >= NEED[frame])); };
  // Golden wings, from season 6: that season your fleet reached this frame's league.
  const flew = (frame, n) => { const s = soc(); return !!(s && n >= 6 && s.srf && s.srf[n] >= NEED[frame]); };
  const pick = (frame) => { const l = list(frame); if (!l.length) return 0; const f = (soc().fs || {})[frame]; return f === 0 ? 0 : l.includes(f) ? f : l[l.length - 1]; };

  // Writes down how high you have climbed in the season your best rating belongs to. Cheap; runs when your card is sent and after each arena battle.
  function record() {
    const H = HN(); const so = SO(); if (!H || !H.S || !so || !so.seasonNo) return false;
    const h = so.P2(); const s = h.soc; if (!s || !s.season) return false; let ch = false;
    const put = (no, rating) => { if (!(rating > 0)) return; const n = label(no); if (!(n > 0)) return; const D = H.DIVS; let i = D.indexOf(H.divOf(rating)); if (i < 0) return; if (n <= 5) i = Math.min(i, 12); if (!s.sr) s.sr = {}; if (s.sr[n] == null || s.sr[n] < i) { s.sr[n] = i; ch = true; } };
    if (h.lb && h.lb.season && h.lb.season !== s.season) put(h.lb.season, h.lb.best);
    const now = s.season === so.seasonNo();
    if (now ? !(H.unplaced && H.unplaced()) : h.lb && h.lb.season === s.season && h.lb.best > 0) put(s.season, Math.max(s.sBest || 0, now ? h.rating : 0));
    return ch;
  }

  const plate = (frame, n, own) => { const c = COL[frame]; const t = `S${n}`; const w = 15 + t.length * 5.2; return `<g class="mk27"${own ? ` data-mk="${frame}"` : ''}${n ? '' : ' style="display:none"'} transform="translate(0 52)"><path d="M${-w} 0L${-w + 6} -10.500H${w - 6}L${w} 0L${w - 6} 10.500H${-w + 6}Z" fill="${c[1]}" stroke="#0a0f1a" stroke-width="2.500" stroke-linejoin="round"/><path d="M${-w + 3.500} 0L${-w + 8} -7.800H${w - 8}L${w - 3.500} 0L${w - 8} 7.800H${-w + 8}Z" fill="none" stroke="${c[0]}" stroke-width="1.300"/><text y="5.300" text-anchor="middle" font-family="Oxanium,sans-serif" font-weight="800" font-size="15" fill="#fff" letter-spacing=".6">${t}</text></g>`; };
  const goldPlate = (frame, n, own) => { const t = `S${n}`; const w = 19 + t.length * 5.6; const wing = `<path d="M${w - 5} -9 ${w + 17} -15 ${w + 11} -8.500 ${w + 15} -7 ${w + 8} -2.500 ${w + 11} -.5 ${w - 1} 5Z" fill="#ffd76a" stroke="#5a3606" stroke-width="1.600" stroke-linejoin="round"/>`; return `<g class="mk27 g"${own ? ` data-mk="${frame}"` : ''} transform="translate(0 52)"><defs><linearGradient id="mkg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbe0"/><stop offset=".45" stop-color="#ffd84f"/><stop offset=".55" stop-color="#e09a18"/><stop offset="1" stop-color="#ffe89a"/></linearGradient></defs>${wing}<g transform="scale(-1 1)">${wing}</g><path d="M${-w} 0L${-w + 7} -12H${w - 7}L${w} 0L${w - 7} 12H${-w + 7}Z" fill="#1c1206" stroke="#5a3606" stroke-width="3" stroke-linejoin="round"/><path d="M${-w + 1} 0L${-w + 7.500} -11H${w - 7.500}L${w - 1} 0L${w - 7.500} 11H${-w + 7.500}Z" fill="none" stroke="url(#mkg)" stroke-width="2.200" stroke-linejoin="round"/><text y="6" text-anchor="middle" font-family="Oxanium,sans-serif" font-weight="800" font-size="17" fill="url(#mkg)">${t}</text></g>`; };
  const FE = [[18, 14, -6], [10, 20, -2], [2, 26, 2], [-7, 32, 8], [-17, 36, 14]].map(([y, l, r]) => `<path d="M30 ${y}C${40 + l * 0.3} ${y - 8} ${46 + l * 0.6} ${y - 10 - r} ${44 + l} ${y - 16 - r}C${42 + l * 0.9} ${y - 4 - r * 0.5} ${40 + l * 0.5} ${y + 6} 30 ${y + 9}Z" fill="url(#wg28)" stroke="#4a2c04" stroke-width="1.500" stroke-linejoin="round"/>`).join('');
  const WINGS = `<svg class="w28" viewBox="-90 -64 180 128" aria-hidden="true"><defs><linearGradient id="wg28" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9a6410"/><stop offset=".6" stop-color="#ffd55a"/><stop offset="1" stop-color="#fff6cf"/></linearGradient></defs>${FE}<g transform="scale(-1 1)">${FE}</g></svg>`;
  // Silver has wings of its own: with golden wings above them, they turn gold as well.
  const gild = (frame, svg) => (frame !== 'silver' ? svg : svg.replace(/(<g transform="scale\(-?1 1\)">)((?:<path[^>]*>)+)/g, (m, a, b) => a + b.replace(/fill="url\(#[^)]*\)"/g, 'fill="#ffce4a"').replace(/stroke="#2a3240"/g, 'stroke="#5a3606"')));
  // Computer pilots wear marks as well, or an unmarked frame would stand out.
  const other = (p) => { if (p.sm > 0 && p.sm < 1000) return p.sm | 0; const u = String(p.uid || ''); if (!/^(bot|npc|gbot)/.test(u)) return 0; let x = 7; for (const ch of u) x = (x * 31 + ch.charCodeAt(0)) >>> 0; if (x % 4 === 0) return 0; const n = label(SO().seasonNo()); return n < 5 ? 0 : Math.max(5, n - (x % 3)); };
  const done = (svg, frame, w) => (w ? WINGS + gild(frame, svg) : svg);
  function draw(svg, p) {
    if (!(p.frame in NEED)) return svg; const own = !!(p.me || p.own); let n = 0; try { n = own ? pick(p.frame) : other(p); } catch (e) { return svg; }
    if (!n && !(own && list(p.frame).length)) return svg; const i = svg.lastIndexOf('</svg>'); return i < 0 ? svg : done(svg.slice(0, i) + (own && gold(p.frame, n) || p.smg === 2 ? goldPlate : plate)(p.frame, n, own) + svg.slice(i), p.frame, own ? flew(p.frame, n) : p.smg > 0);
  }
  // The row under a frame where you choose its number.
  function row(frame) {
    if (!(frame in NEED)) return ''; const l = list(frame); const cur = pick(frame); const n = label(SO().seasonNo());
    const btn = (v, t) => `<button type="button" role="radio" aria-checked="${v === cur}" class="${v === cur ? 'on' : ''}" data-mk27="${frame}" data-n="${v}">${t}</button>`;
    return `<div class="mk27r" data-mk27row="${frame}"><b>Season mark</b>${l.length ? `<div role="radiogroup" aria-label="Season mark">${btn(0, 'None')}${l.map((v) => btn(v, `S${v}`)).join('')}</div><small>${l.includes(n) ? 'Every frame that earned that season changes with it.' : `Reach ${LG[frame]} this season to earn S${n}.`}</small>` : `<small>Reach ${LG[frame]} this season and this frame earns S${n}.</small>`}</div>`;
  }
  let pub = 0;
  function set(frame, n) {
    const s = soc(); if (!s) return; const all = s.fs || (s.fs = {}); const ch = [];
    // One choice for every frame: each one that earned that season changes with it, the others keep what they have.
    for (const f in NEED) { const l = list(f); if (f === frame || (n ? l.includes(n) : l.length)) { all[f] = n; ch.push(f); } } HN().save();
    ch.forEach((f) => { document.querySelectorAll(`g[data-mk="${f}"]`).forEach((g) => { g.style.display = n ? '' : 'none'; if (n) g.querySelector('text').textContent = `S${n}`; }); });
    document.querySelectorAll('[data-mk27row]').forEach((r) => { r.outerHTML = row(r.dataset.mk27row); });
    if (root.Sound) root.Sound.play('click'); clearTimeout(pub); pub = setTimeout(() => { try { HN().Net.publish(); } catch (e) { /* offline */ } }, 1500);
  }
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-mk27]'); if (!b) return; const f = b.dataset.mk27; const n = b.dataset.n; set(f, +n); const q = document.querySelector(`[data-mk27="${f}"][data-n="${n}"]`); if (q) q.focus({ preventScroll: true }); });

  const boot = () => {
    const H = HN(); if (!H || H.mark27) return; H.mark27 = draw; H.markRow27 = row;
    const base = H.pub27; H.pub27 = (body) => { if (base) base(body); try { record(); const n = pick(body.frame); if (n) body.sm = n; if (n && H.smg28 && flew(body.frame, n)) body.smg = gold(body.frame, n) ? 2 : 1; } catch (e) { /* skip */ } };
    if (H.arenaResult) { const ar = H.arenaResult; H.arenaResult = function (...a) { const r = ar.apply(this, a); try { if (record()) H.save(); } catch (e) { /* skip */ } return r; }; }
    const st = document.createElement('style'); st.textContent = '.pf-av.sm .mk27,.pf-av.sm .w28{display:none}.pf-av:has(>.w28){isolation:isolate}.pf-av>.w28{position:absolute;z-index:-1;width:190%;height:auto;left:50%;top:50%;transform:translate(-50%,-54%);pointer-events:none;overflow:visible}.c25-card.pop:has(.mk27){padding-top:20px;padding-bottom:26px}.mk27r{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin:0 0 12px;padding:10px 12px;border-radius:12px;background:#ffffff0d;text-align:left}.mk27r b{font:700 15px var(--font-display)}.mk27r small{flex:1 1 180px;font-size:14px;line-height:1.35;color:var(--muted)}.mk27r div{display:flex;flex-wrap:wrap;gap:6px}.mk27r button{min-width:52px;min-height:44px;padding:0 14px;border-radius:10px;border:1.5px solid #ffffff38;background:#0a1220;color:#fff;font:700 15px var(--font-display);cursor:pointer}.mk27r button.on{background:#ffd23f;border-color:#ffd23f;color:#1a1204}.mk27r button:focus-visible{outline:3px solid #fff;outline-offset:2px}'; document.head.append(st);
    const go = () => { try { if (record()) H.save(); } catch (e) { /* not ready yet */ } }; setTimeout(go, 4000);
  };
  if (root.HN && root.HN.S && root.HN.social) boot(); else root.addEventListener('hn-ready', boot, { once: true });
  root.Seal27 = { NEED, LG, plate, goldPlate, gold, flew, WINGS, gild, list, pick, set, row, draw, record, boot };
})(window);

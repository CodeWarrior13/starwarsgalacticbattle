// The nineteen ranks: Bronze I to Chosen One. The Leagues screen shows seven leagues; tapping one opens straight to
// everything its ranks pay. Also pays the new ranks, and plays the rank-up show (js/rankup27.js) after the battle
// or the placement battles that moved you into a new league.
(function (root) {
  'use strict';
  if (root.League27) return;
  const V = (f) => (root.__ver ? root.__ver(f) : f); const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); const fmt = (n) => Number(n || 0).toLocaleString('en-US'); const TAU = Math.PI * 2;
  const js = (f) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = V(`js/${f}.js`); s.onload = ok; s.onerror = () => no(new Error(f)); document.head.append(s); });
  const X = () => root.League27Art; let artP = null; const art = () => (X() ? Promise.resolve(X()) : artP || (artP = js('league27-art').then(() => { arrived(); return X(); }).catch((e) => { artP = null; throw e; })));
  const calm = () => root.matchMedia && root.matchMedia('(prefers-reduced-motion:reduce)').matches;

  // ---------- the ranks ----------
  // m rating, first time: c credits, k Kyber, a aurodium, b Beskar, p bounty puck, u cards. Season end: sb Beskar, sk Kyber, sp puck, su card, sf frame.
  const R = {}; const add = (key, n, m, o) => { R[key] = { key, n, m, ...o }; };
  const T3 = ['I', 'II', 'III'];
  const tier = (lg, name, mins, cr, ky, au, bk, sb, sk, sp, su, sf) => mins.forEach((m, i) => add(`${lg}${i + 1}`, `${name} ${T3[i]}`, m, { lg, c: cr[i], k: ky[i], a: au[i], b: bk[i], sb: sb[i], sk: sk[i], sp, su, sf }));
  const Z = [0, 0, 0];
  tier('bronze', 'Bronze', [1000, 1100, 1200], [2000, 3500, 5000], Z, Z, [100, 200, 300], [300, 300, 300], Z);
  tier('silver', 'Silver', [1300, 1400, 1500], [7000, 9000, 11000], [0, 0, 10], Z, [400, 500, 600], [800, 800, 800], Z, 'guild', 'hn_nite_owl');
  tier('gold', 'Gold', [1600, 1750, 1900], [13000, 15000, 17500], [10, 10, 15], Z, [700, 800, 900], [1500, 1500, 1500], Z, 'elite', 'hn_nite_owl');
  tier('kyber', 'Kyber', [2050, 2200, 2350], [20000, 23000, 27000], [15, 20, 25], Z, [1000, 1100, 1200], [2500, 2500, 2500], Z, 'high', 'hn_nite_owl', 'victor');
  tier('legend', 'Legend', [2500, 2650, 2800], [32000, 36000, 40000], [30, 35, 45], [1, 1, 2], [1300, 1400, 1500], [4000, 4500, 5000], [10, 20, 30], 'legend', 'hn_kelleran', 'victor');
  tier('master', 'Grand Master', [3000, 3150, 3300], [48000, 55000, 61000], [60, 75, 100], [4, 6, 8], [1600, 1700, 1800], [6000, 6500, 7000], [50, 75, 100], 'legend', 'hn_kelleran', 'victor');
  add('chosen', 'Chosen One', 3500, { lg: 'chosen', c: 125000, k: 150, a: 16, b: 2900, sb: 10000, sk: 200, sp: 'legend', su: 'hn_kelleran', sf: 'victor' });
  Object.assign(R.silver1, { p: 'guild', u: ['hn_embo'] }); Object.assign(R.gold1, { p: 'elite', u: ['hn_fennec'] }); R.kyber1.p = 'high'; Object.assign(R.legend1, { p: 'legend', u: ['hn_pre_vizsla', 'hn_gauntlet'] }); R.master2.p = 'legend'; R.master3.p = 'legend';
  // Frames, banners and titles: fr in the game already, fx new frame, bn new banner, ti new title.
  R.bronze2.fr = 'bronze'; R.silver1.fr = 'silver'; R.gold1.fr = 'gold'; Object.assign(R.gold3, { fr: 'gilded3', bn: 'medal' }); R.kyber1.fr = 'kyber'; Object.assign(R.kyber3, { fr: 'kyberheart', bn: 'gem' }); Object.assign(R.legend1, { fr: 'legend', bn: 'hall', ti: 'Living Legend' }); R.legend3.fx = 'ember'; Object.assign(R.master1, { fx: 'orrery', bn: 'heart', ti: 'Grand Master' }); Object.assign(R.chosen, { fx: 'balance', bn: 'equal', ti: 'Balance Keeper' });
  const RANKS = Object.values(R);
  const GRP = [['bronze', 'Bronze', '#ffa861'], ['silver', 'Silver', '#e4ecf6'], ['gold', 'Gold', '#ffd84f'], ['kyber', 'Kyber', '#7fdcff'], ['legend', 'Legend', '#dba6ff'], ['master', 'Grand Master', '#ffc56a'], ['chosen', 'Chosen One', '#fff0c4']].map(([id, n, c]) => ({ id, n, c, r: RANKS.filter((x) => x.lg === id) }));
  const at = (rating) => { let i = 0; RANKS.forEach((x, k) => { if (rating >= x.m) i = k; }); return i; };
  const gi = (i) => GRP.findIndex((g) => g.id === RANKS[i].lg);
  const okey = (r) => (r.key === 'legend1' ? 'legend' : r.key); // the key saves have always used for Legend

  const HN = () => root.HN; const me = () => HN().S(); const P = () => root.Player;
  const mine = () => { const h = me(); const un = HN().unplaced && HN().unplaced(); return { un, r: h.rating | 0, best: Math.max(h.best | 0, h.rating | 0), i: un ? -1 : at(h.rating), top: Math.max(un ? -1 : at(h.rating), h.soc && h.soc.sBest && !un ? at(h.soc.sBest) : -1) }; };
  const got = (r) => (r.key === 'bronze1' ? !(HN().unplaced && HN().unplaced()) : (me().divs || []).includes(okey(r)));

  // ---------- pictures ----------
  const uri = new Map(); const pic = (svg, k, w, h) => { if (!uri.has(k)) uri.set(k, `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace(/<svg([^>]*)>/, (m, a) => `<svg${/xmlns=/.test(a) ? '' : ' xmlns="http://www.w3.org/2000/svg"'}${a} width="${w}" height="${h}">`))}`); return uri.get(k); };
  const em = (key, cls = '') => { const e = X() && X().EM[key]; return e ? `<img class="${cls}" src="${pic(e.s, `e${key}`, 280, 240)}" alt="" decoding="async" width="280" height="240">` : `<span class="${cls}"></span>`; };
  const cur = (k) => (k === 'b' ? (HN().ui.bes(0).match(/<svg[\s\S]*?<\/svg>/) || [''])[0] : (root.Art.ICONS || {})[{ c: 'credits', k: 'crystals', a: 'aurodium' }[k]] || '');
  const NAME = { c: 'credits', k: 'Kyber', a: 'aurodium', b: 'Beskar' };
  const chip = (k, n) => (n ? `<li>${cur(k)}<b>${fmt(n)}</b> ${NAME[k]}</li>` : '');
  const pn = (t) => { const x = String(root.HNArt.TIER[t].label).toLowerCase(); return esc(x[0].toUpperCase() + x.slice(1)); };
  const puck = (t) => (t ? `<li><b>${pn(t)}</b> bounty puck</li>` : ''); const unit = (id) => { const u = root.GameData && root.GameData.UNIT_MAP[id]; return u ? `<li><b>${esc(u.name)}</b> card</li>` : ''; };

  // ---------- the overlay ----------
  const CSS = `body.lg27-on>*:not(.lg27):not(.toasts):not([class*=toast]){visibility:hidden!important}body.lg27-on>*:not(.lg27),body.lg27-on>*:not(.lg27) *,body.lg27-on>*:not(.lg27) *::before,body.lg27-on>*:not(.lg27) *::after{animation-play-state:paused!important}html:has(body.lg27-on){overflow:hidden!important}
.lg27,.lg27 *{box-sizing:border-box}.lg27{position:fixed;inset:0;z-index:940;background:var(--g0);color:#fff;overflow:hidden;contain:strict;font-family:var(--font-body,Outfit,system-ui,sans-serif);text-align:left}
.lg27 .sc{position:absolute;inset:0;overflow:auto;overscroll-behavior:contain;background:radial-gradient(120% 70% at 50% 0,var(--g1),var(--g0) 70%) no-repeat;background-size:100% 900px;padding:calc(10px + env(safe-area-inset-top,0px)) 16px calc(28px + env(safe-area-inset-bottom,0px))}
.lg27 .top{display:flex;align-items:center;justify-content:space-between;gap:8px;max-width:1060px;margin:0 auto}.lg27 .top button{min-height:46px;min-width:46px;padding:0 16px;border:1.5px solid #ffffff40;border-radius:12px;background:#0007;color:#fff;font:700 16px var(--font-display,Oxanium,sans-serif);cursor:pointer}.lg27 .top button:hover{background:#ffffff1f}.lg27 .top button:focus-visible{outline:3px solid #fff;outline-offset:2px}.lg27 .top button[disabled]{opacity:.3;cursor:default}.lg27 .top div{display:flex;gap:8px}
.lg27 .hd{display:grid;justify-items:center;text-align:center;gap:4px;margin:4px auto 20px;max-width:640px}.lg27 .hd img{width:min(48vw,26vh,230px);height:auto;aspect-ratio:7/6}.lg27 h2{margin:0;font:800 clamp(34px,9vw,54px)/1.05 var(--font-display,Oxanium,sans-serif);color:var(--c)}.lg27 h2:focus{outline:0!important;box-shadow:none!important}.lg27 .hd p{margin:0;font-size:17px;line-height:1.4;color:#ffffffd9;text-wrap:balance}
.lg27 .pg27{width:min(100%,380px);height:12px;margin-top:10px;border-radius:6px;background:#0008;overflow:hidden}.lg27 .pg27 i{display:block;height:100%;background:var(--c);transform-origin:0 50%}
.lg27 .gr{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;max-width:1060px;margin:0 auto}.lg27 .gr.one{max-width:560px}
.lg27 article{padding:16px;border-radius:18px;background:#0a0e18cc;border:1.5px solid #ffffff1f;display:grid;align-content:start;gap:12px}.lg27 article.here{border-color:var(--c)}.lg27 .rk{display:grid;grid-template-columns:92px minmax(0,1fr);gap:12px;align-items:center}.lg27 .rk img{width:92px;height:auto}.lg27 h3{margin:0;font:800 24px/1.1 var(--font-display,Oxanium,sans-serif);color:var(--c)}.lg27 .rk span{display:block;font-size:16px;color:#ffffffd9;margin-top:2px}.lg27 .rk em{display:inline-block;margin-top:6px;padding:3px 10px;border-radius:8px;font:700 14px var(--font-display,Oxanium,sans-serif);background:#ffffff1c;color:#fff}.lg27 .here .rk em{background:var(--c);color:#140c04}
.lg27 h4{margin:0;font:700 16px var(--font-display,Oxanium,sans-serif);color:#fff}.lg27 h4 small{font-weight:600;font-size:14px;color:#ffffffb8}.lg27 ul{list-style:none;margin:6px 0 0;padding:0;display:grid;gap:5px}.lg27 li{display:flex;align-items:center;gap:7px;font-size:16px;line-height:1.3;color:#ffffffe0}.lg27 li svg{width:22px;height:22px;flex:none}.lg27 li b{color:#fff;font-variant-numeric:tabular-nums}
.lg27 .un{display:flex;flex-wrap:wrap;gap:10px}.lg27 .un figure{margin:0;display:grid;justify-items:center;align-content:end;gap:4px;text-align:center;font-size:14px;line-height:1.25;color:#ffffffd0}.lg27 .un figure>span{display:grid;place-items:center;height:84px}.lg27 .un .f img,.lg27 .un .f svg{position:static;width:84px;height:84px}.lg27 .un .b{flex:1 1 170px}.lg27 .un .b img{width:100%;height:84px;object-fit:cover;border-radius:10px}.lg27 .un .b>span{width:100%}.lg27 .un b{display:block;color:#fff;font-size:15px}.lg27 .un .t>span{padding:0 14px;border:1.5px solid var(--c);border-radius:10px;height:44px;margin:20px 0;color:var(--c);font:800 17px var(--font-display,Oxanium,sans-serif)}
@media(max-height:520px) and (min-width:600px){.lg27 .hd{grid-template-columns:auto minmax(0,1fr);justify-items:start;text-align:left;column-gap:18px;max-width:720px;margin-bottom:12px}.lg27 .hd img{grid-row:1/9;width:130px}.lg27 h2{font-size:34px}}
.lgs27{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(300px,1fr))}.lgs27 button{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:96px minmax(0,1fr) auto;gap:14px;align-items:center;min-height:104px;padding:10px 14px 10px 10px;border-radius:16px;background:linear-gradient(100deg,color-mix(in srgb,var(--c) 24%,#0a1220),#0a1220 62%);border:1.5px solid color-mix(in srgb,var(--c) 38%,transparent);transition:transform .16s}.lgs27 button:hover{transform:translateY(-3px)}.lgs27 button:active{transform:scale(.98)}.lgs27 button:focus-visible{outline:3px solid #fff;outline-offset:2px}.lgs27 button.here{border-color:var(--c);border-width:2.5px}
.lgs27 button:last-child{grid-column:1/-1}.lgs27 img,.lgs27 .ei{width:96px;height:auto;aspect-ratio:7/6;display:block}.lgs27 .no img{opacity:.42}.lgs27 b{display:block;font:800 22px/1.1 var(--font-display);color:var(--c)}.lgs27 small{display:block;margin-top:3px;font-size:15px;line-height:1.35;color:#ffffffcf}.lgs27 u{display:block;height:8px;margin-top:8px;border-radius:4px;background:#0008;overflow:hidden;text-decoration:none}.lgs27 u i{display:block;height:100%;background:var(--c)}.lgs27 em{font:800 26px var(--font-display);font-style:normal;color:var(--c)}
.lge27{margin:4px 0 0;font-size:16px;line-height:1.5}.lge27 b{color:#fff}
@media(prefers-reduced-motion:reduce){.lgs27 button{transition:none}}`;
  const css = () => { if (document.getElementById('lg27-css')) return; const s = document.createElement('style'); s.id = 'lg27-css'; s.textContent = CSS; document.head.append(s); };
  const BG = { bronze: ['#6a3412', '#120903'], silver: ['#3d4c66', '#0a0f1a'], gold: ['#7a5208', '#140d02'], kyber: ['#0f4a7c', '#03101f'], legend: ['#4c1f7c', '#0c0418'], master: ['#4a2a78', '#0a0518'], chosen: ['#6a4a2a', '#0c0806'] };

  // What a season pays right now, in words.
  const payLine = (r) => [`<b>${fmt(r.sb)}</b> Beskar`, r.sk ? `<b>${fmt(r.sk)}</b> Kyber` : '', r.sp ? `${/^e/i.test(pn(r.sp)) ? 'an' : 'a'} <b>${pn(r.sp)}</b> bounty puck` : ''].filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' and $1');

  const card = (r, m) => {
    const k = RANKS.indexOf(r); const nx = RANKS[k + 1]; const here = k === m.i; const done = m.best >= r.m || got(r); const paid = got(r);
    const F = root.HN.social; const A = X();
    const un = [r.fr && F.FRAMES[r.fr] ? `<figure class="f"><span>${F.frameSvg(r.fr)}</span><div><b>${esc(F.FRAMES[r.fr].name)}</b>Frame</div></figure>` : '', r.fx ? `<figure class="f"><span><img src="${pic(A.FR[r.fx].s, `f${r.fx}`, 168, 168)}" alt="" decoding="async"></span><div><b>${esc(A.FR[r.fx].n)}</b>Frame</div></figure>` : '', r.ti ? `<figure class="t"><span>${esc(r.ti)}</span><div>Title</div></figure>` : '', r.bn ? `<figure class="b"><span><img src="${pic(A.BN[r.bn].s, `b${r.bn}`, 720, 200)}" alt="" decoding="async"></span><div><b>${esc(A.BN[r.bn].n)}</b>Banner</div></figure>` : ''].join('');
    return `<article class="${here ? 'here' : ''}"><div class="rk">${em(r.key)}<div><h3>${esc(r.n)}</h3><span>${fmt(r.m)}${nx ? ` to ${fmt(nx.m - 1)}` : ' and up'}</span><em>${here ? "You're here" : done ? 'Reached' : m.un ? 'Not placed yet' : `${fmt(r.m - m.r)} to go`}</em></div></div>
<div><h4>First time${paid ? ' <small>paid ✓</small>' : ''}</h4><ul>${chip('c', r.c)}${chip('b', r.b)}${chip('k', r.k)}${chip('a', r.a)}${puck(r.p)}${(r.u || []).map(unit).join('')}</ul></div>
${un ? `<div><h4>Yours to wear</h4><div class="un">${un}</div></div>` : ''}<div><h4>Finish a season here</h4><ul>${chip('b', r.sb)}${chip('k', r.sk)}${puck(r.sp)}${r.su ? unit(r.su) : ''}${r.sf ? `<li><b>${esc(F.FRAMES[r.sf].name)}</b> frame</li>` : ''}</ul></div></article>`;
  };
  const page = (g) => { const m = mine(); const n = GRP.indexOf(g); const top = g.r.filter((r) => m.best >= r.m).pop(); const a = g.r[0].m; const nx = GRP[n + 1]; const z = nx ? nx.r[0].m : a; const p = z > a ? Math.max(0, Math.min(1, (m.r - a) / (z - a))) : m.r >= a ? 1 : 0;
    const line = m.un ? 'Finish your placement battles to join a league.' : m.i >= 0 && gi(m.i) === n ? (RANKS[m.i + 1] ? `You have ${fmt(m.r)} rating. ${fmt(RANKS[m.i + 1].m - m.r)} more for ${RANKS[m.i + 1].n}.` : `You have ${fmt(m.r)} rating, at the very top.`) : m.r > a ? `You have climbed past ${g.n}.` : `${fmt(a - m.r)} more rating to get here.`;
    return `<div class="top"><button type="button" data-x>‹ Leagues</button><div><button type="button" data-go="-1" aria-label="${n ? `Open ${GRP[n - 1].n}` : 'No league below'}"${n ? '' : ' disabled'}>‹</button><button type="button" data-go="1" aria-label="${nx ? `Open ${nx.n}` : 'No league above'}"${nx ? '' : ' disabled'}>›</button></div></div><div class="hd">${em((top || g.r[0]).key)}<h2 tabindex="-1">${g.n}</h2><p>${line}</p>${m.un ? '' : `<div class="pg27" aria-hidden="true"><i style="transform:scaleX(${p.toFixed(3)})"></i></div>`}</div><div class="gr${g.r.length === 1 ? ' one' : ''}">${g.r.map((r) => card(r, m)).join('')}</div>`; };

  let cur27 = null;
  async function open(id) {
    const g = GRP.find((x) => x.id === id); if (!g) return; css(); const go = ++open.n; let ok = true; await art().catch(() => { ok = false; }); if (!ok) { if (root.UI) root.UI.toast('Check your internet and try again.'); return; }
    if (go !== open.n) return;
    let box = cur27 && cur27.box; const fresh = !box; if (fresh) { box = document.createElement('div'); box.className = 'lg27'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); cur27 = { box, from: document.activeElement, y: root.scrollY }; }
    box.setAttribute('aria-label', `${g.n} league`); box.style.cssText = `--c:${g.c};--g1:${BG[id][0]};--g0:${BG[id][1]}`; box.innerHTML = `<div class="sc">${HN().lad28 && HN().fleet28 ? HN().lad28(HN().fleet28.tab, () => page(g)) : page(g)}</div>`; cur27.id = id;
    if (fresh) { document.body.append(box); document.body.classList.add('lg27-on'); box.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.hasAttribute('data-x')) return close(); if (b.dataset.go) { const n = GRP[GRP.findIndex((x) => x.id === cur27.id) + +b.dataset.go]; if (n) open(n.id); } }); document.addEventListener('keydown', key, true); }
    if (root.Sound) root.Sound.play('click'); if (fresh && !calm()) box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 140 }); /* no show: straight to what the league pays */ const h = box.querySelector('h2'); if (h) h.focus({ preventScroll: true });
  }
  open.n = 0;
  const key = (e) => { if (!cur27) return; if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const b = cur27.box.querySelector(`[data-go="${e.key === 'ArrowRight' ? 1 : -1}"]`); if (b && !b.disabled) { e.preventDefault(); b.click(); } } else if (e.key === 'Tab') { const B = [...cur27.box.querySelectorAll('button:not([disabled])')]; const i = B.indexOf(document.activeElement); e.preventDefault(); B[(i + (e.shiftKey ? -1 : 1) + B.length) % B.length].focus(); } };
  function close() { if (!cur27) return; const c = cur27; cur27 = null; open.n += 1; document.removeEventListener('keydown', key, true); document.body.classList.remove('lg27-on'); if (root.Sound) root.Sound.play('click'); c.box.style.pointerEvents = 'none'; const done = () => c.box.remove(); if (calm()) done(); else { c.box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'both' }); setTimeout(done, 170); } if (c.from && c.from.isConnected) c.from.focus({ preventScroll: true }); }

  // ---------- the Leagues screen ----------
  const ladder = () => { css(); const m = mine(); return `<div class="lgs27">${GRP.map((g, n) => { const a = g.r[0].m; const nx = GRP[n + 1]; const here = m.i >= 0 && gi(m.i) === n; const top = g.r.filter((r) => m.best >= r.m).pop(); const p = here ? (nx ? (m.r - a) / (nx.r[0].m - a) : 1) : m.r > a ? 1 : 0; return `<button type="button" data-lg27="${g.id}" class="${here ? 'here' : ''} ${top ? '' : 'no'}" style="--c:${g.c}" aria-label="Open ${g.n}">${em((here ? RANKS[m.i] : top || g.r[0]).key, 'ei')}<span><b>${g.n}</b><small>${here ? `You're ${RANKS[m.i].n}` : `${fmt(a)}${nx ? ` to ${fmt(nx.r[0].m - 1)}` : ' and up'}${top ? ' · reached' : ''}`}</small>${here ? `<u aria-hidden="true"><i style="width:${Math.round(Math.max(0.03, Math.min(1, p)) * 100)}%"></i></u>` : ''}</span><em aria-hidden="true">›</em></button>`; }).join('')}</div>`; };
  const wrapView = () => {
    const Vw = HN().VIEWS; if (!Vw || !Vw.leagues || Vw.leagues.__l27) return; const base = Vw.leagues; Vw.leagues = (...a) => { const h = base(...a); if (typeof h !== 'string') return h; try {
      if (!X()) art().then(() => { if (document.querySelector('.lgs27')) HN().social.rerender(); }).catch(() => {});
      const t = document.createElement('template'); t.innerHTML = h.replace(/\. Each new division pays Beskar once[^<]*/, ''); const L = t.content.querySelector('.hn-ladder'); if (!L) return h; L.outerHTML = ladder(); const s = t.content.querySelector('.g-ms'); const m = mine(); if (s) s.outerHTML = `<p class="lge27">${m.un ? 'Finish your placement battles and this season starts paying.' : `If the season ended now you would get ${payLine(RANKS[Math.max(0, m.top)])}.`} Tap a league above to see what every rank pays.</p>`; const d = document.createElement('div'); d.append(t.content); return d.innerHTML; } catch (e) { return h; } }; Vw.leagues.__l27 = true; };
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-lg27]'); if (b) open(b.dataset.lg27); });

  // ---------- joining the game ----------
  // Emblems: the new pictures everywhere a league badge shows, once they have arrived.
  const wrapBadge = () => { const A = root.HNArt; if (!A || A.__l27) return; A.__l27 = true; const base = A.badge; A.badge = (lg, div) => { const k = lg === 'legend' ? ['legend1', 'legend2', 'legend3', 'master1', 'master2', 'master3', 'chosen'][(div || 1) - 1] || 'legend1' : `${lg}${div}`; if (X() && X().EM[k]) return X().EM[k].s; art().catch(() => {}); return base(lg, div); }; };
  let shown = 0; const arrived = () => { wear(); clearTimeout(shown); shown = setTimeout(() => { try { if (!root.UI.App.battleActive && !document.querySelector('.modal-backdrop')) HN().social.rerender(); } catch (e) { /* later */ } }, 60); };
  // The ladder grows from thirteen steps to nineteen. The top seven all still count as Legend for matchmaking, so nothing that checks for Legend changes.
  const grow = () => { const D = HN().DIVS; if (!D || D.some((d) => d.key === 'legend2')) return; const L = D.find((d) => d.key === 'legend'); L.name = 'Legend I'; ['legend2', 'legend3', 'master1', 'master2', 'master3', 'chosen'].forEach((k, i) => D.push({ key: k, league: 'legend', name: R[k].n, div: i + 2, min: R[k].m, beskar: R[k].b })); D.forEach((d, i) => { if (RANKS[i]) d.beskar = RANKS[i].b; }); };
  // Frames, banners and titles join Cosmetics.
  const wear = () => {
    const h = HN(); const so = h && h.social; if (!so) return; const how = (k) => { const r = RANKS.find((x) => x.fx === k || x.bn === k || x.ti === k); return `Reach ${r.n}`; };
    if (!so.FRAMES.ember) for (const [k, n] of [['ember', 'Everflame'], ['orrery', 'Orrery'], ['balance', 'Balance']]) so.FRAMES[k] = { name: n, how: how(k), v25: true };
    h.frame27 = (id) => (X() && X().FR[id] ? X().FR[id].s.replace('<svg', '<svg class="pf-frame" aria-hidden="true"') : ''); 
    const B = so.BANNERS; if (B && !B.lib_lg_medal) for (const [k, n] of [['medal', 'Cloud City'], ['gem', 'Temple of Ilum'], ['hall', 'Geonosis Arena'], ['heart', 'Jedi Temple'], ['equal', 'The Throne Room']]) B[`lib_lg_${k}`] = { name: n, how: how(k), lib: `lg_${k}`, lg: true };
    if (X() && root.Lib25 && !wear.b) { wear.b = true; const s = document.createElement('style'); s.textContent = `${X().CSS}.l5 .fx{display:block;width:100%;height:100%}.l5 .fx svg{display:block;width:100%;height:100%}`; document.head.append(s); for (const k of Object.keys(X().BN)) root.Lib25.put(`lg_${k}`, `<span class="fx">${X().BN[k].s}</span>`); }
    const C = root.Cos25; if (C && C.TITLES && !C.TITLES.some((t) => t.id === 'living_legend')) for (const [id, n, t] of [['living_legend', 'Living Legend', 'gold'], ['grand_master', 'Grand Master', 'gold'], ['balance_keeper', 'Balance Keeper', 'gold']]) C.TITLES.push({ id, n, how: how(n), fix: t, earn: true, chk: () => false });
  };
  // Pays a rank the first time it is reached (its Beskar is already in), and hands over what it unlocks.
  const give = (r) => {
    const s = P().state; const h = me(); s.credits += r.c; s.crystals += r.k; s.aurodium = (s.aurodium || 0) + r.a; if (r.p && !['silver1', 'gold1', 'kyber1', 'legend1'].includes(r.key)) h.freePucks = (h.freePucks || []).concat(r.p);
    if (r.fx) h.soc.frames = [...new Set([...(h.soc.frames || []), r.fx])]; const c = h.cos || (h.cos = {}); if (r.bn) (c.own || (c.own = {}))[`bn:lg_${r.bn}`] = 1; if (r.ti) { const id = r.ti.toLowerCase().replace(/ /g, '_'); (c.t || (c.t = {}))[id] = ['gold']; (c.seen || (c.seen = {}))[`ti:${id}`] = 0; } P().save();
  };
  // What the show says you unlocked.
  const prizes = (r) => { const F = HN().social; const A = X(); const o = []; if (r.fr && F.FRAMES[r.fr]) o.push({ pic: F.frameSvg(r.fr), name: F.FRAMES[r.fr].name, what: 'Frame' }); if (r.fx) o.push({ pic: A.FR[r.fx].s, name: A.FR[r.fx].n, what: 'Frame' }); if (r.bn) o.push({ pic: A.BN[r.bn].s, name: A.BN[r.bn].n, what: 'Banner' }); if (r.ti) o.push({ pic: A.EM[r.key].s, name: r.ti, what: 'Title' }); return o; };
  const show = async (to, from, gifts) => { await art(); if (!root.RankUp27) await js('rankup27'); if (cur27) close(); return root.RankUp27.play({ to, from, got: gifts || [] }); };
  // After the battle that did it, once the results are closed and nothing else is on screen.
  let queue = null; let qt = 0; const free = () => { const A = root.UI.App; return !A.battleActive && A.current !== 'battle' && !document.hidden && !document.querySelector('.modal-backdrop,.walkout,.feat-show,.feat-cine,.rank-up,.hyperspace,.fx25-ov,.wp25,.tc-scene,.cp,.lg27,.ru,.tut-intro,.tut-coach,#ny27-host,.nl-bg'); };
  const later = (o) => { queue = o; art().catch(() => {}); clearInterval(qt); let ok = 0; qt = setInterval(() => { ok = free() ? ok + 1 : 0; if (ok < 2 || !queue) return; clearInterval(qt); const q = queue; queue = null; show(q.to, q.from, q.got).catch(() => {}); }, 300); };

  function boot() {
    const h = HN(); if (!h || !h.S || !h.social || h.__l27) return; h.__l27 = true; h.divOf(1000); grow(); wrapBadge(); wrapView(); wear(); art().catch(() => {});
    h.divPay27 = (d) => { const r = RANKS.find((x) => okey(x) === d.key); if (!r) return null; give(r); return { html: `<div class="hn-cur" style="flex-wrap:wrap">${['c', 'k', 'a'].filter((k) => r[k]).map((k) => `<span class="hn-cur">${cur(k)}${fmt(r[k])}</span>`).join(' ')}</div>` }; };
    h.seasonPay27 = (ps) => { const i = { bronze: 0, silver: 3, gold: 6, kyber: 9, legend: 12 }[ps.league]; const r = RANKS[(i == null ? 0 : i) + (ps.div || 1) - 1]; return r ? { beskar: r.sb, kyber: r.sk, puck: r.sp, card: r.su, frame: r.sf } : null; };
    // The first battle of a season that takes your best into a league you had not reached yet this season plays its show.
    const ar = h.arenaResult; h.arenaResult = function (...a) { const s = me(); const b4 = Math.max((s.soc && s.soc.sBest) || 0, s.rating); const un = h.unplaced && h.unplaced(); const out = ar.apply(this, a); try { const now = s.rating; if (!un && now > b4 && gi(at(now)) > gi(at(b4))) { const i = at(now); later({ to: RANKS[i].key, from: RANKS[at(b4)].key, got: prizes(RANKS[i]) }); } } catch (e) { /* the battle still counts */ } return out; };
    // Placement battles end with the show for the league you landed in, starting from a blank emblem.
    h.placeShow27 = async (d) => { try { const r = RANKS.find((x) => okey(x) === d.key); if (r) await show(r.key, 'none', []); const s = me(); if (!s.br27 && !(s.wins | 0) && !(s.losses | 0)) { s.br27 = 1; s.beskar += R.bronze1.b; give(R.bronze1); h.save(); } /* saves start with Bronze I ticked off, so a new pilot's first one is paid here */ } catch (e) { /* the reveal goes on */ } };
  }
  if (root.HN && root.HN.S && root.HN.social) boot(); else root.addEventListener('hn-ready', boot, { once: true });
  root.League27 = { R, RANKS, GRP, open, close, show, at, art, em, boot, total: () => RANKS.reduce((s, r) => ({ c: s.c + r.c, k: s.k + r.k, a: s.a + r.a, b: s.b + r.b }), { c: 0, k: 0, a: 0, b: 0 }) };
})(window);

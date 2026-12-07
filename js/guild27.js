// Update 2.7 Guilds 2.0, stage 1: join requirements. Off until 2.7 ships (js/update27.js).
// Leaders and co-leaders set up to 3 requirements from 7 types (account level, ranked league, full team,
// rarity owned, fully promoted cards, battles won, ranked win rate), starting from a preset and
// customising after. The guild finder shows a tick or a cross for each requirement and the top picks
// you already qualify for. Invites skip requirements, and members keep their place when the bar changes.
(function (root) {
  'use strict';
  if (!(root.Update27 && root.Update27.on())) return;
  const HN = root.HN; const UI = root.UI;
  if (!HN || !HN.social || !HN.VIEWS || !HN.clicks || !UI) return;
  if (HN.__g27) return; HN.__g27 = true;
  const SO = HN.social; const Net = HN.Net; const V = HN.VIEWS; const CL = HN.clicks; const D = root.GameData;
  const { esc, fmt, toast } = UI;
  const S = () => HN.S();

  // ---------- requirement types ----------
  const LEAGUES = ['Bronze', 'Silver', 'Gold', 'Kyber', 'Legend'];
  const LKEY = ['bronze', 'silver', 'gold', 'kyber', 'legend'];
  const RARS = ['Epic', 'Legendary', 'Mythic', 'Secret'];
  const RKEY = ['epic', 'legendary', 'mythic', 'secret'];
  const SIDES = ['Ground', 'Fleet', 'Both'];
  const STR = [20, 25, 30, 35, 40, 45, 50, 51];
  const strName = (s) => (s === 51 ? 'Maxed' : s === 50 ? 'Lv 50' : `Lv ${s}+`);
  const WINS = [50, 100, 200, 250, 500, 1000, 1500, 2000, 2500, 5000];
  const RATE = [45, 50, 55, 60, 65, 70];

  // What I bring: read from my own game.
  const me = () => {
    const P = root.Player.state; const h = S();
    const lvl = (P.account && P.account.level) | 0;
    let league = 0; try { const d = HN.divOf23 ? HN.divOf23(h.rating | 0) : null; league = Math.max(0, LKEY.indexOf(d && d.league)); } catch (e) { /* */ }
    const team = (kind) => { let e = []; try { e = HN.squadEntries(kind) || []; } catch (x) { e = []; } const l = e.map((x) => x.level | 0); while (l.length < 5) l.push(0); const avg = Math.round(l.slice(0, 5).reduce((a, b) => a + b, 0) / 5); const maxed = e.filter((x) => (x.level | 0) >= 50 && (x.stars | 0) >= 7).length; return { avg, maxed }; };
    const rar = RKEY.map((r) => Object.keys(P.units || {}).filter((id) => D.UNIT_MAP[id] && D.UNIT_MAP[id].rarity === r).length);
    const seven = Object.values(P.units || {}).filter((u) => (u.stars | 0) >= (D.MAX_STARS || 7)).length;
    const wins = ((P.stats && P.stats.battlesWon) | 0) + (h.wins | 0);
    const games = (h.wins | 0) + (h.losses | 0);
    const rate = games ? Math.round(((h.wins | 0) / games) * 100) : 0;
    return { lvl, league, gt: team('character'), ft: team('ship'), rar, seven, wins, rate };
  };
  const teamOk = (p, side, s) => { const ok = (t) => (s === 51 ? t.maxed >= 5 : t.avg >= s); return side === 2 ? ok(p.gt) && ok(p.ft) : ok(side === 1 ? p.ft : p.gt); };
  const TYPES = {
    level: { name: 'Account level', def: { v: 30 }, text: (q) => `Level ${q.v}+`, have: (p) => p.lvl, need: (q) => q.v },
    league: { name: 'Ranked league', def: { v: 2 }, text: (q) => `${LEAGUES[q.v]} league${q.v < 4 ? '+' : ''}`, have: (p) => p.league, need: (q) => q.v },
    team: { name: 'Full team', def: { side: 0, s: 40 }, text: (q) => `${SIDES[q.side]} team ${strName(q.s)}`, have: (p, q) => (teamOk(p, q.side, q.s) ? 1 : 0), need: () => 1 },
    rarity: { name: 'Rarity owned', def: { n: 5, r: 1 }, text: (q) => `${q.n} ${RARS[q.r]}${q.r < 3 ? '+' : ''}`, have: (p, q) => p.rar.slice(q.r).reduce((a, b) => a + b, 0), need: (q) => q.n },
    stars: { name: 'Fully promoted', def: { n: 3 }, text: (q) => `${q.n} cards at 7★`, have: (p) => p.seven, need: (q) => q.n },
    wins: { name: 'Battles won', def: { v: 500 }, text: (q) => `${fmt(q.v)}${q.v === 5000 ? '+' : ''} wins`, have: (p) => p.wins, need: (q) => q.v },
    rate: { name: 'Ranked win rate', def: { v: 55 }, text: (q) => `${q.v}%+ win rate`, have: (p) => p.rate, need: (q) => q.v },
  };
  const ORDER = ['level', 'league', 'team', 'rarity', 'stars', 'wins', 'rate'];
  // Keep a requirement inside the steps each type allows (anything odd from the server is dropped).
  const clean = (q) => {
    if (!q || !TYPES[q.t]) return null;
    const n = (x, lo, hi) => Math.max(lo, Math.min(hi, x | 0));
    if (q.t === 'level') return { t: 'level', v: n(q.v, 25, 50) };
    if (q.t === 'league') return { t: 'league', v: n(q.v, 1, 4) };
    if (q.t === 'team') return { t: 'team', side: n(q.side, 0, 2), s: STR.includes(q.s | 0) ? q.s | 0 : 40 };
    if (q.t === 'rarity') return { t: 'rarity', n: n(q.n, 1, 30), r: n(q.r, 0, 3) };
    if (q.t === 'stars') return { t: 'stars', n: n(q.n, 1, 30) };
    if (q.t === 'wins') return { t: 'wins', v: WINS.includes(q.v | 0) ? q.v | 0 : 500 };
    if (q.t === 'rate') return { t: 'rate', v: RATE.includes(q.v | 0) ? q.v | 0 : 55 };
    return null;
  };
  const reqsOf = (g) => (Array.isArray(g && g.reqs) ? g.reqs.map(clean).filter(Boolean).slice(0, 3) : []);
  const meets = (p, q) => TYPES[q.t].have(p, q) >= TYPES[q.t].need(q);
  const PRESETS = [
    ['open', 'Open to all', []],
    ['casual', 'Casual', [{ t: 'level', v: 30 }]],
    ['active', 'Active', [{ t: 'level', v: 35 }, { t: 'wins', v: 500 }]],
    ['comp', 'Competitive', [{ t: 'league', v: 2 }, { t: 'team', side: 0, s: 40 }]],
    ['elite', 'Elite', [{ t: 'league', v: 4 }, { t: 'team', side: 2, s: 51 }, { t: 'rarity', n: 8, r: 1 }]],
  ];
  const TICK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const CROSS = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
  const chips = (g, p) => { const R = reqsOf(g); if (!R.length) return '<span class="r27 none">No requirements</span>'; return R.map((q) => { const ok = meets(p, q); return `<span class="r27 ${ok ? 'ok' : 'no'}" title="${ok ? 'You meet this' : 'Not yet'}">${ok ? TICK : CROSS}${esc(TYPES[q.t].text(q))}</span>`; }).join(''); };
  const allMet = (g, p) => reqsOf(g).every((q) => meets(p, q));

  // ---------- the finder: ticks and crosses on every guild, and top picks ----------
  const baseGuilds = V.guilds;
  V.guilds = (...a) => {
    const html = baseGuilds(...a);
    if (!Net.ready) return html;
    let p; try { p = me(); } catch (e) { return html; }
    const box = document.createElement('div'); box.innerHTML = html;
    const byKey = new Map(SO.G.guilds.map((g) => [`${g.name} ${g.tag}`.toLowerCase(), g]));
    box.querySelectorAll('.g-row[data-gkey]').forEach((row) => { const g = byKey.get(row.dataset.gkey); const nm = row.querySelector('.nm'); if (g && nm) nm.insertAdjacentHTML('beforeend', `<span class="r27s">${chips(g, p)}</span>`); });
    const picks = SO.G.guilds.filter((g) => !(g.bl || []).includes(Net.me) && SO.modeOf(g) !== 'invite' && SO.sizeOf(g.id) < SO.maxMembers(g.id) && reqsOf(g).length && allMet(g, p) && g.id !== S().apply)
      .map((g) => ({ g, sc: reqsOf(g).length * 1000 + SO.guildLevel(g.id).lv * 50 + SO.sizeOf(g.id) })).sort((a, b) => b.sc - a.sc).slice(0, 3);
    if (picks.length && !S().guild) {
      const find = box.querySelector('.g-find');
      const sec = `<div class="hn-sec r27-top"><h3>Top picks for you</h3><p class="muted small" style="margin:0 0 6px">You meet every requirement of these guilds.</p><div class="g-list">${picks.map(({ g }) => `<div class="g-row" style="--gc:${g.color}">${SO.emblem(g, 36)}<span class="nm"><b style="color:${g.color}">[${esc(g.tag)}] ${esc(g.name)}</b><small>Level ${SO.guildLevel(g.id).lv} · ${SO.sizeOf(g.id)}/${SO.maxMembers(g.id)} members · ${SO.MODES[SO.modeOf(g)]}</small><span class="r27s">${chips(g, p)}</span></span><button type="button" class="hn-btn gold" data-hn="gjoin" data-id="${esc(g.id)}">${SO.modeOf(g) === 'request' ? 'Request' : 'Join'}</button></div>`).join('')}</div></div>`;
      if (find) find.insertAdjacentHTML('afterend', sec); else box.insertAdjacentHTML('afterbegin', sec);
    }
    return box.innerHTML;
  };

  // ---------- joining: requirements are checked first; invites skip them ----------
  const baseJoin = CL.gjoin;
  CL.gjoin = (b, ...rest) => {
    const g = SO.gmap.get(b && b.dataset && b.dataset.id);
    if (g && !SO.approved(g) && !S().guild) {
      const p = me(); const miss = reqsOf(g).filter((q) => !meets(p, q));
      if (miss.length) return toast(`Not yet: ${g.name} asks for ${miss.map((q) => TYPES[q.t].text(q)).join(', ')}.`);
    }
    return baseJoin(b, ...rest);
  };

  // ---------- the editor (leader and co-leader, on the Members tab) ----------
  let draft = null; // { gid, reqs }
  const canEdit = (gid) => { const r = SO.roleOf(Net.me, gid); return r === 'leader' || r === 'co'; };
  const sel = (k, i, opts, v) => `<select class="pf-in r27-sel" data-r27="${k}" data-i="${i}">${opts.map(([val, n]) => `<option value="${val}" ${String(val) === String(v) ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>`;
  const fields = (q, i) => {
    if (q.t === 'level') return sel('v', i, Array.from({ length: 26 }, (_, k) => [25 + k, `Level ${25 + k}+`]), q.v);
    if (q.t === 'league') return sel('v', i, LEAGUES.map((n, k) => [k, `${n}${k < 4 ? '+' : ''}`]).slice(1), q.v);
    if (q.t === 'team') return sel('side', i, SIDES.map((n, k) => [k, n]), q.side) + sel('s', i, STR.map((s) => [s, strName(s)]), q.s);
    if (q.t === 'rarity') return sel('n', i, [1, 2, 3, 5, 8, 10, 15, 20].map((n) => [n, `${n}`]), q.n) + sel('r', i, RARS.map((n, k) => [k, `${n}${k < 3 ? '+' : ''}`]), q.r);
    if (q.t === 'stars') return sel('n', i, [1, 2, 3, 5, 8, 10, 15, 20].map((n) => [n, `${n} at 7★`]), q.n);
    if (q.t === 'wins') return sel('v', i, WINS.map((n) => [n, `${fmt(n)}${n === 5000 ? '+' : ''} wins`]), q.v);
    if (q.t === 'rate') return sel('v', i, RATE.map((n) => [n, `${n}%+`]), q.v);
    return '';
  };
  const editor = (gid) => {
    const g = SO.gmap.get(gid) || {};
    if (!draft || draft.gid !== gid) draft = { gid, reqs: reqsOf(g) };
    const R = draft.reqs; const used = new Set(R.map((q) => q.t));
    const same = JSON.stringify(R) === JSON.stringify(reqsOf(g));
    const p = me();
    return `<div class="hn-sec r27-ed" data-noswipe><h3>Join requirements</h3>
      <p class="muted small" style="margin:0 0 8px">Pick a preset, then change anything. Up to 3. Invited pilots skip them, and members already in the guild keep their place.</p>
      <div class="r27-pre">${PRESETS.map(([k, n, list]) => `<button type="button" class="hn-btn ${JSON.stringify(list) === JSON.stringify(R) ? 'gold' : 'ghost'}" data-hn="r27pre" data-k="${k}">${esc(n)}</button>`).join('')}</div>
      <div class="r27-list">${R.map((q, i) => `<div class="r27-row"><b>${esc(TYPES[q.t].name)}</b><span class="r27-f">${fields(q, i)}</span><span class="r27 ${meets(p, q) ? 'ok' : 'no'}" title="You">${meets(p, q) ? TICK : CROSS}You</span><button type="button" class="hn-btn ghost" data-hn="r27del" data-i="${i}" aria-label="Remove">✕</button></div>`).join('') || '<p class="muted small" style="margin:0">No requirements: anyone can join (or ask to, if you review requests).</p>'}</div>
      ${R.length < 3 ? `<div class="r27-add">${sel('add', -1, [['', '+ Add a requirement'], ...ORDER.filter((t) => !used.has(t)).map((t) => [t, TYPES[t].name])], '')}</div>` : ''}
      <div class="r27-save"><button type="button" class="hn-btn gold" data-hn="r27save" ${same ? 'disabled' : ''}>Save requirements</button>${same ? '' : '<button type="button" class="hn-btn ghost" data-hn="r27undo">Undo changes</button>'}</div></div>`;
  };
  const baseGuild = V.guild;
  V.guild = (...a) => {
    const html = baseGuild(...a);
    try {
      const gid = SO.myGuildId();
      if (!gid || !Net.ready || !canEdit(gid) || (SO.gtabNow && SO.gtabNow() !== 'members') || /^npc_/.test(gid)) return html;
      const at = html.indexOf('<div class="hn-sec g-set">');
      return at >= 0 ? html.slice(0, at) + editor(gid) + html.slice(at) : html + editor(gid);
    } catch (e) { return html; }
  };
  const redraw = () => SO.rerender();
  CL.r27pre = (b) => { const pr = PRESETS.find((x) => x[0] === b.dataset.k); if (!pr || !draft) return; draft.reqs = pr[2].map((q) => ({ ...q })); redraw(); };
  CL.r27del = (b) => { if (!draft) return; draft.reqs.splice(+b.dataset.i, 1); redraw(); };
  CL.r27undo = () => { draft = null; redraw(); };
  CL.r27save = async () => {
    const gid = SO.myGuildId(); if (!gid || !draft || !canEdit(gid)) return;
    const reqs = draft.reqs.map(clean).filter(Boolean).slice(0, 3);
    if (await SO.writeGuild(gid, { reqs })) { draft = null; toast(reqs.length ? `Requirements saved: ${reqs.map((q) => TYPES[q.t].text(q)).join(', ')}.` : 'Requirements removed: anyone can join.'); redraw(); }
    else toast('Could not save. Try again.');
  };
  document.addEventListener('change', (e) => {
    const t = e.target.closest && e.target.closest('[data-r27]'); if (!t || !draft) return;
    const k = t.dataset.r27; const i = +t.dataset.i; const v = t.value;
    if (k === 'add') { if (!v || draft.reqs.length >= 3) return; draft.reqs.push({ t: v, ...TYPES[v].def }); }
    else if (draft.reqs[i]) { draft.reqs[i] = clean({ ...draft.reqs[i], [k]: +v }) || draft.reqs[i]; }
    redraw();
  });


  // ---------- stage 2: timed kicks with a reason ----------
  const HOUR = 3600000; const DAYMS = 86400000; const MAXK = 30 * DAYMS;
  const REASONS = ['Inactive', 'Language', 'Not meeting requirements', 'Spamming'];
  const howLong = (ms) => { if (ms >= 20 * HOUR) { const d = Math.round(ms / DAYMS); return `${d} day${d === 1 ? '' : 's'}`; } const h = Math.max(1, Math.round(ms / HOUR)); return `${h} hour${h === 1 ? '' : 's'}`; };
  const when = (t) => { try { return new Date(t).toLocaleString('en-US', { timeZone: 'America/Chicago', weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + ' Central'; } catch (e) { return new Date(t).toLocaleString(); } };
  function kickModal(gid, uid) {
    let dur = DAYMS; let why = ''; let own = false;
    const m = UI.openModal(`<div class="hn-result k27" data-noswipe><h3 style="margin:0 0 4px">Remove ${esc(Net.name(uid))}</h3>
      <p class="muted small" style="margin:0 0 10px">They can come back after the time is up (or sooner if you invite them).</p>
      <p class="eyebrow" style="margin:0 0 6px">How long</p>
      <div class="k27-chips" data-k="dur">${[[HOUR, '1 hour'], [DAYMS, '1 day'], [3 * DAYMS, '3 days'], [7 * DAYMS, '7 days'], ['c', 'Custom']].map(([v, n]) => `<button type="button" class="hn-btn ${v === DAYMS ? 'gold' : 'ghost'}" data-d="${v}">${n}</button>`).join('')}</div>
      <div class="k27-custom" hidden><input class="pf-in" type="number" min="1" max="30" value="2" data-cn style="width:80px"> <select class="pf-in" data-cu style="width:auto"><option value="h">hours</option><option value="d" selected>days</option></select><small class="muted" data-cmax></small></div>
      <p class="eyebrow" style="margin:12px 0 6px">Reason (optional)</p>
      <div class="k27-chips" data-k="why">${REASONS.map((r) => `<button type="button" class="hn-btn ghost" data-w="${esc(r)}">${esc(r)}</button>`).join('')}<button type="button" class="hn-btn ghost" data-w="__own">Your own words</button></div>
      <input class="pf-in k27-own" maxlength="80" placeholder="Type a short reason" hidden data-own>
      <p class="small k27-err" style="color:#ff8a8a;margin:6px 0 0" hidden></p>
      <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap"><button type="button" class="btn btn-danger" data-go>Remove</button><button type="button" class="btn" data-x>Cancel</button></div></div>`, { small: true });
    const R = m.root; const $ = (q) => R.querySelector(q);
    const custom = () => { const n = Math.max(1, +$('[data-cn]').value || 1); const u = $('[data-cu]').value; return Math.min(MAXK, n * (u === 'd' ? DAYMS : HOUR)); };
    const err = (t) => { const e = $('.k27-err'); e.textContent = t || ''; e.hidden = !t; };
    R.addEventListener('input', (e) => { if (e.target.matches('[data-cn],[data-cu]')) { dur = custom(); $('[data-cmax]').textContent = custom() >= MAXK ? ' (30 days is the longest)' : ''; } });
    R.addEventListener('change', (e) => { if (e.target.matches('[data-cu]')) dur = custom(); });
    R.addEventListener('click', async (e) => {
      const d = e.target.closest('[data-d]'); const w = e.target.closest('[data-w]');
      if (d) { R.querySelectorAll('[data-d]').forEach((x) => x.classList.replace('gold', 'ghost')); d.classList.replace('ghost', 'gold'); const c = d.dataset.d === 'c'; $('.k27-custom').hidden = !c; dur = c ? custom() : +d.dataset.d; return; }
      if (w) { const on = w.classList.contains('gold'); R.querySelectorAll('[data-w]').forEach((x) => x.classList.replace('gold', 'ghost')); own = !on && w.dataset.w === '__own'; why = on || own ? '' : w.dataset.w; if (!on) w.classList.replace('ghost', 'gold'); $('[data-own]').hidden = !own; if (own) $('[data-own]').focus(); return; }
      if (e.target.closest('[data-x]')) return m.close();
      if (!e.target.closest('[data-go]')) return;
      let reason = own ? SO.cleanText($('[data-own]').value || '', 80) : why;
      if (reason && !SO.SAFE.ok(reason)) return err('Keep the reason friendly: try different words.');
      const ok = await kick(gid, uid, Math.max(HOUR, Math.min(MAXK, dur)), reason);
      if (ok) m.close(); else err('Could not save. Try again.');
    });
  }
  async function kick(gid, uid, ms, reason) {
    const r = SO.gmap.get(gid) || {}; const now = Date.now();
    const live = (map) => Object.fromEntries(Object.entries(map || {}).filter(([k, v]) => (typeof v === 'number' ? v > now : (r.kicked || []).includes(k))));
    const tk = live(r.tk); tk[uid] = now + ms;
    const kr = { ...(r.kr || {}) }; Object.keys(kr).forEach((k) => { if (!tk[k] && !(r.kicked || []).includes(k)) delete kr[k]; });
    if (reason) kr[uid] = reason; else delete kr[uid];
    const change = { kicked: [...new Set([...(r.kicked || []), uid])].slice(-200), tk: Object.fromEntries(Object.entries(tk).slice(-50)), kr: Object.fromEntries(Object.entries(kr).slice(-150)), elders: (r.elders || []).filter((x) => x !== uid), ok: (r.ok || []).filter((x) => x !== uid) };
    if (r.co === uid) change.co = '';
    if (!(await SO.writeGuild(gid, change))) return false;
    toast(`${Net.name(uid)} was removed for ${howLong(ms)}.`);
    SO.sayLine(`removed ${Net.name(uid)} from the guild for ${howLong(ms)}.`, true);
    SO.rerender();
    return true;
  }
  // The Manage pop-up's "Remove from guild" opens the timed kick instead.
  const baseManage = CL.gmanage;
  CL.gmanage = (b, ...rest) => {
    const out = baseManage(b, ...rest);
    const gid = SO.myGuildId(); const uid = b && b.dataset && b.dataset.uid;
    setTimeout(() => {
      const btn = [...document.querySelectorAll('.modal-backdrop [data-act="kick"]')].pop(); if (!btn || !gid || !uid) return;
      const nb = btn.cloneNode(true); nb.removeAttribute('data-act'); nb.textContent = 'Remove from guild (choose how long)';
      btn.replaceWith(nb);
      nb.addEventListener('click', (e) => { e.stopPropagation(); const x = nb.closest('.modal-backdrop') && nb.closest('.modal-backdrop').querySelector('[data-act="x"]'); if (x) x.click(); setTimeout(() => kickModal(gid, uid), 60); });
    }, 0);
    return out;
  };
  // Officers tidy up: once a timed kick is over and the pilot has left, they can rejoin.
  let lastPrune = 0;
  function prune() {
    const gid = SO.myGuildId(); if (!gid || !canEdit(gid) || /^npc_/.test(gid) || Date.now() - lastPrune < 60000) return;
    const r = SO.gmap.get(gid); if (!r || !r.tk) return;
    const now = Date.now(); const rows = Net.rows || new Map();
    const done = Object.keys(r.tk).filter((u) => r.tk[u] < now && rows.get(u) && rows.get(u).guild !== gid);
    if (!done.length) return;
    lastPrune = Date.now();
    const tk = { ...r.tk }; const kr = { ...(r.kr || {}) }; done.forEach((u) => { delete tk[u]; delete kr[u]; });
    SO.writeGuild(gid, { tk, kr, kicked: (r.kicked || []).filter((u) => !done.includes(u)) });
  }
  // The removed pilot: one pop-up, the next time the HoloNet is open.
  function watchKick() {
    const h = S(); const gid = h.guild;
    if (gid && Net.me) { const r = SO.gmap.get(gid); if (r && (r.kicked || []).includes(Net.me) && (!h.k27 || h.k27.g !== gid || h.k27.shown)) { const tag = r.tag ? `[${r.tag}] ` : ''; h.k27 = { g: gid, name: tag + (r.name || 'your guild'), until: (r.tk || {})[Net.me] || 0, why: (r.kr || {})[Net.me] || '', shown: false }; HN.save(); } }
    const k = h.k27;
    if (!k || k.shown || h.guild === k.g || UI.App.current !== 'holonet' || document.querySelector('.modal-backdrop')) return;
    k.shown = true; HN.save();
    const left = k.until ? k.until - Date.now() : 0;
    UI.openModal(`<div class="hn-result"><p class="eyebrow" style="margin:0">Guild</p><h3 style="margin:2px 0 8px">You were removed from ${esc(k.name)}</h3>
      ${k.until ? `<p style="margin:0 0 6px">${left > 0 ? `You can ask to join again after <b>${esc(when(k.until))}</b> (about ${howLong(left)} from now).` : 'You can ask to join again now.'}</p>` : '<p style="margin:0 0 6px">Ask its leader for an invite if you want to come back.</p>'}
      ${k.why ? `<p style="margin:0 0 6px">Reason: <b>${esc(k.why)}</b></p>` : ''}
      <p class="muted small" style="margin:0">There are plenty of other guilds looking for pilots.</p>
      <div class="modal-actions"><button type="button" class="btn" data-close>OK</button><button type="button" class="btn btn-primary" data-k27find>Find a guild</button></div></div>`, { small: true }).root.addEventListener('click', (e) => { if (e.target.closest('[data-k27find]')) { const bd = e.target.closest('.modal-backdrop'); if (bd) bd.remove(); HN.ui.go('guilds'); } });
  }
  setInterval(() => { try { prune(); watchKick(); } catch (e) { /* */ } }, 3000);

  // ---------- stage 2: the friend-request switch (Settings › Account) ----------
  root.HNSettings27 = () => (HN.hasProfile && HN.hasProfile() ? `<section class="set-sec"><h3>${root.Icons ? root.Icons.svg('holocron') : ''} HoloNet</h3>
    <div class="snd-row"><label class="switch"><input type="checkbox" data-nofr27 ${S().nofr ? '' : 'checked'}><i></i> Allow friend requests</label></div>
    <p class="muted small" style="margin:4px 0 0">When it's off, pilots who try to add you see that you aren't taking requests right now. You can still send requests, and your friends stay friends.</p></section>` : '');
  document.addEventListener('change', (e) => { const t = e.target.closest && e.target.closest('[data-nofr27]'); if (!t) return; S().nofr = !t.checked; HN.save(); try { Net.publish(); } catch (x) { /* */ } toast(t.checked ? 'Friend requests are on.' : 'Friend requests are off for now.'); });
  HN.pub27 = (body) => { if (S().nofr) body.nofr = true; };
  HN.nofr = async (uid) => { try { const r = Net.rows && Net.rows.get(uid); if (r && 'nofr' in r) return !!r.nofr; const d = await Net.db.doc(`arena/${uid}`).get(); return !!(d.exists && d.data().nofr); } catch (e) { return false; } };


  // ---------- stage 3: "Ask anyway" appeals with a short chat ----------
  const ENV = root.__hnEnv === 'beta' ? 'beta' : 'live';
  const FB = async () => { if (root.__hnLoadFb && !root.__hnFb) await root.__hnLoadFb(); const F = root.__hnFb; if (!F) throw new Error('no fb'); await F.signedIn(); return F; };
  const apPath = (aid) => `hn/${ENV}/appeals/${aid}`;
  const stamp = (F) => F.firebase.firestore.FieldValue.serverTimestamp();
  const WEEK = 7 * DAYMS;
  // How close a pilot comes, 0 to 100: each requirement counts as far as they've got towards it.
  const fitOf = (g, p) => { const R = reqsOf(g); if (!R.length) return 100; return Math.round((R.reduce((a, q) => a + Math.min(1, TYPES[q.t].have(p, q) / Math.max(1, TYPES[q.t].need(q))), 0) / R.length) * 100); };
  const fitBar = (fit) => `<div class="ap27-fit"><i style="width:${fit}%;background:${fit >= 85 ? '#3bd16f' : fit >= 60 ? '#ffd23f' : '#ff8a5a'}"></i><span>Fit ${fit}%</span></div>`;
  const minMet = (g) => { const need = reqsOf(g).length; return Math.max(1, g.part != null ? g.part | 0 : need - 1); };
  const canAppeal = (g, p) => { const R = reqsOf(g); const met = R.filter((q) => meets(p, q)).length; return SO.modeOf(g) === 'request' && g.ap === true && R.length && met < R.length && met >= minMet(g); };
  async function sendAppeal(g, why) {
    const p = me(); const R = reqsOf(g); const met = R.filter((q) => meets(p, q)).length;
    const F = await FB(); const day = Math.floor(Date.now() / DAYMS);
    const lim = await F.fs.doc(`hn/${ENV}/aplim/${Net.me}`).get();
    const L0 = lim.exists ? lim.data() : null;
    const n = L0 && L0.d === day ? (L0.n | 0) + 1 : 1;
    if (n > 3) return 'limit';
    const until = Date.now() + 3 * DAYMS;
    const b = F.fs.batch();
    b.set(F.fs.doc(apPath(`${g.id}_${Net.me}`)), { g: g.id, u: Net.me, met, need: R.length, fit: fitOf(g, p), why: why.slice(0, 200), t: stamp(F), until, del: until + WEEK, closed: false, res: '', by: '', at: 0 });
    b.set(F.fs.doc(`hn/${ENV}/aplim/${Net.me}`), { d: day, n });
    await b.commit();
    return 'ok';
  }
  function appealModal(g) {
    const p = me(); const R = reqsOf(g); const miss = R.filter((q) => !meets(p, q));
    const m = UI.openModal(`<div class="hn-result ap27" data-noswipe><p class="eyebrow" style="margin:0">Ask anyway</p><h3 style="margin:2px 0 8px">[${esc(g.tag)}] ${esc(g.name)}</h3>
      ${fitBar(fitOf(g, p))}<p class="small" style="margin:8px 0 4px">You meet ${R.length - miss.length} of ${R.length}. Still to go:</p><div class="r27s">${miss.map((q) => `<span class="r27 no">${CROSS}${esc(TYPES[q.t].text(q))}</span>`).join('')}</div>
      <p class="small" style="margin:10px 0 4px">Tell them why they should let you in (optional)</p><textarea class="pf-in" maxlength="200" rows="3" data-why placeholder="I raid every week and I'm close on the rest." style="width:100%"></textarea>
      <p class="muted small" style="margin:6px 0 0">Their officers can chat with you about it for 3 days. You can ask up to 3 guilds a day.</p><p class="small ap27-err" style="color:#ff8a8a;margin:6px 0 0" hidden></p>
      <div class="modal-actions"><button type="button" class="btn" data-close>Cancel</button><button type="button" class="btn btn-primary" data-send>Send request</button></div></div>`, { small: true });
    m.root.addEventListener('click', async (e) => {
      if (!e.target.closest('[data-send]')) return;
      const why = SO.cleanText(m.root.querySelector('[data-why]').value || '', 200);
      const err = (t) => { const x = m.root.querySelector('.ap27-err'); x.textContent = t; x.hidden = false; };
      if (why && !SO.SAFE.ok(why)) return err('Keep it friendly: try different words.');
      let r = 'fail'; try { r = await sendAppeal(g, why); } catch (x) { r = 'fail'; }
      if (r === 'limit') return err("You've asked 3 guilds today. Try again tomorrow.");
      if (r !== 'ok') return err("Couldn't send it right now. Try again.");
      S().ap27 = g.id; HN.save(); m.close(); SO.applyGuild(g.id);
      if (why) postMsg(`${g.id}_${Net.me}`, why).catch(() => {});
    });
  }
  async function postMsg(aid, text) {
    const F = await FB(); const col = F.fs.collection(`${apPath(aid)}/msgs`);
    const mine = (await col.where('by', '==', Net.me).get()).size;
    if (mine >= 40) return false;
    await col.doc(`${Net.me}_${mine + 1}`).set({ by: Net.me, x: text.slice(0, 300), t: stamp(F), n: mine + 1 });
    return true;
  }
  async function chatModal(aid, title) {
    let off = null; const F = await FB();
    const m = UI.openModal(`<div class="hn-result ap27" data-noswipe><p class="eyebrow" style="margin:0">Appeal chat</p><h3 style="margin:2px 0 8px">${esc(title)}</h3><div class="ap27-log"><p class="muted small">Loading…</p></div>
      <form class="ap27-say"><input class="pf-in" maxlength="300" placeholder="Write a message…" data-ax autocomplete="off"><button type="submit" class="hn-btn">Send</button></form><div class="modal-actions"><button type="button" class="btn" data-close>Close</button></div></div>`, { small: true });
    const log = m.root.querySelector('.ap27-log');
    try { off = F.fs.collection(`${apPath(aid)}/msgs`).orderBy('t').onSnapshot((s) => { log.innerHTML = s.docs.map((d) => { const x = d.data(); return `<p class="ap27-m ${x.by === Net.me ? 'me' : ''}"><b>${esc(Net.name(x.by))}</b>${esc(x.x)}</p>`; }).join('') || '<p class="muted small">No messages yet.</p>'; log.scrollTop = log.scrollHeight; }, () => { log.innerHTML = '<p class="muted small">This chat is closed.</p>'; }); } catch (e) { /* */ }
    m.root.querySelector('form').addEventListener('submit', async (e) => { e.preventDefault(); const i = m.root.querySelector('[data-ax]'); const t = SO.cleanText(i.value || '', 300); if (!t) return; if (!SO.SAFE.ok(t)) return toast('Keep it friendly.'); i.value = ''; try { if (!(await postMsg(aid, t))) toast('That chat is full.'); } catch (x) { toast("Couldn't send. The chat may be closed."); } });
    const obs = new MutationObserver(() => { if (!document.body.contains(m.root)) { if (off) off(); obs.disconnect(); } }); obs.observe(document.body, { childList: true });
  }
  // Joining: a request guild that takes appeals offers "Ask anyway" instead of a flat no.
  const join2 = CL.gjoin;
  CL.gjoin = (b, ...rest) => {
    const g = SO.gmap.get(b && b.dataset && b.dataset.id);
    if (g && !SO.approved(g) && !S().guild) {
      const p = me();
      if (S().ap27 === g.id && S().apply === g.id) return chatModal(`${g.id}_${Net.me}`, `[${g.tag}] ${g.name}`);
      if (canAppeal(g, p)) return appealModal(g);
    }
    return join2(b, ...rest);
  };
  // The pilot's appeal tidies itself away when they join somewhere else.
  setInterval(async () => { try { const h = S(); if (h.ap27 && h.guild && h.guild !== h.ap27) { const aid = `${h.ap27}_${Net.me}`; h.ap27 = null; HN.save(); const F = await FB(); await F.fs.doc(apPath(aid)).delete(); } } catch (e) { /* tries again later */ } }, 15000);
  // Officers: appeals on the Members tab, with the fit meter, the reason, chat, accept or pass.
  const apCache = new Map(); // uid -> appeal data or null
  const loadAp = async (gid, uid) => { try { const F = await FB(); const d = await F.fs.doc(apPath(`${gid}_${uid}`)).get(); apCache.set(uid, d.exists ? d.data() : null); } catch (e) { apCache.set(uid, null); } SO.rerender(); };
  const appealsSec = (gid) => {
    const g = SO.gmap.get(gid) || {}; const r = SO.roleOf(Net.me, gid);
    const judge = r === 'leader' || r === 'co' || (r === 'elder' && g.apE === true);
    if (!judge || !g.ap) return '';
    const apps = (SO.G.apps || []);
    apps.forEach((uid) => { if (!apCache.has(uid)) { apCache.set(uid, undefined); loadAp(gid, uid); } });
    const list = apps.map((uid) => [uid, apCache.get(uid)]).filter(([, a]) => a && !a.closed && a.g === gid);
    if (!list.length) return '';
    return `<div class="hn-sec ap27-sec"><h3>Asking anyway · ${list.length}</h3>${list.map(([uid, a]) => `<div class="ap27-row">${HN.chip(uid)}<div class="ap27-body">${fitBar(a.fit | 0)}<small>Meets ${a.met} of ${a.need}${a.why ? ` · “${esc(a.why)}”` : ''}</small></div><div class="ap27-act"><button type="button" class="hn-btn ghost" data-hn="ap27chat" data-u="${esc(uid)}">Chat</button><button type="button" class="hn-btn gold" data-hn="ap27yes" data-u="${esc(uid)}">Let in</button><button type="button" class="hn-btn ghost" data-hn="ap27no" data-u="${esc(uid)}">Pass</button></div></div>`).join('')}</div>`;
  };
  const decide = async (uid, yes) => {
    const gid = SO.myGuildId(); if (!gid) return;
    await SO.answerApp(uid, yes);
    try { const F = await FB(); const at = Date.now(); await F.fs.doc(apPath(`${gid}_${uid}`)).update({ closed: true, res: yes ? 'in' : 'pass', by: Net.me, at, del: at + WEEK }); } catch (e) { /* the request itself is answered */ }
    apCache.delete(uid); SO.rerender();
  };
  CL.ap27yes = (b) => decide(b.dataset.u, true);
  CL.ap27no = (b) => decide(b.dataset.u, false);
  CL.ap27chat = (b) => { const gid = SO.myGuildId(); if (gid) chatModal(`${gid}_${b.dataset.u}`, Net.name(b.dataset.u)); };
  // Leader and co-leader: the appeal switches, next to the requirements.
  const apSettings = (gid) => { const g = SO.gmap.get(gid) || {}; const need = reqsOf(g).length; if (!need) return ''; const mm = minMet(g);
    return `<div class="ap27-set"><label class="switch"><input type="checkbox" data-ap27="ap" ${g.ap ? 'checked' : ''}><i></i> Let pilots who are close ask anyway</label>
      ${g.ap ? `<label class="muted small">They must meet at least <select class="pf-in r27-sel" data-ap27="part">${Array.from({ length: need }, (_, k) => k + 1).filter((k) => k < need || need === 1).map((k) => `<option value="${k}" ${k === mm ? 'selected' : ''}>${k}</option>`).join('')}</select> of ${need}</label>
      <label class="switch"><input type="checkbox" data-ap27="apE" ${g.apE ? 'checked' : ''}><i></i> Elders can judge them too</label>` : ''}</div>`; };
  document.addEventListener('change', async (e) => {
    const t = e.target.closest && e.target.closest('[data-ap27]'); if (!t) return; const gid = SO.myGuildId(); if (!gid || !canEdit(gid)) return;
    const k = t.dataset.ap27; const change = k === 'part' ? { part: Math.max(0, Math.min(3, +t.value | 0)) } : { [k]: !!t.checked };
    if (k === 'ap' && t.checked && SO.modeOf(SO.gmap.get(gid) || {}) !== 'request') change.mode = 'request';
    if (await SO.writeGuild(gid, change)) { if (change.mode) toast('Joining is now by request, so you can review who asks.'); SO.rerender(); } else toast('Could not save. Try again.');
  });
  const baseGuild3 = V.guild;
  V.guild = (...a) => {
    let html = baseGuild3(...a);
    try {
      const gid = SO.myGuildId(); if (!gid || !Net.ready || /^npc_/.test(gid)) return html;
      const tab = SO.gtabNow ? SO.gtabNow() : '';
      if (tab === 'members') {
        if (canEdit(gid)) html = html.replace('<div class="r27-save">', `${apSettings(gid)}<div class="r27-save">`);
        const sec = appealsSec(gid);
        if (sec) { const at = html.indexOf('<div class="hn-sec r27-ed"'); html = at >= 0 ? html.slice(0, at) + sec + html.slice(at) : html + sec; }
      }
      if (tab === 'chat') html = rankChat(html, gid);
    } catch (e) { /* keep the base screen */ }
    return html;
  };
  // ---------- stage 3: rank chat, "[ELDER] Kira" then her title in its own colour ----------
  const RK = { leader: 'LEADER', co: 'CO-LEADER', elder: 'ELDER' };
  const TCOL = { silver: '#d6dde8', gold: '#ffd23f', kyber: '#8fe8ff', crimson: '#ff5a6a', aurora: '#b8a8ff', holo: '#ff9ad8', galactic: '#ffe08a' };
  function rankChat(html, gid) {
    const box = document.createElement('div'); box.innerHTML = html;
    box.querySelectorAll('.g-chat .msg .pf-chip[data-uid]').forEach((c) => {
      const uid = c.dataset.uid; const r = SO.roleOf(uid, gid); const b = c.querySelector('.nm b'); if (!b) return;
      const i = b.querySelector('.g-rk'); if (i) i.remove();
      const name = b.textContent.trim();
      let ti = null; try { const p = HN.prof(uid); ti = p && p.ti && p.ti.n ? p.ti : null; } catch (e) { ti = null; }
      b.innerHTML = `${RK[r] ? `<span class="rk27">[${RK[r]}]</span> ` : ''}${esc(name)}${ti ? ` <span class="ti27" style="color:${TCOL[ti.t] || '#d6dde8'}">${esc(ti.n)}</span>` : ''}`;
    });
    return box.innerHTML;
  }

  // ---------- styles ----------
  const css = document.createElement('style');
  css.textContent = `.r27s{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}.r27{display:inline-flex;align-items:center;gap:3px;font-size:11.5px;line-height:1;padding:3px 7px 3px 5px;border-radius:999px;border:1px solid #2a3c62;color:#a9bbd8;white-space:nowrap}
.r27 svg{width:11px;height:11px}.r27.ok{color:#3bd16f;border-color:#1f6a3a;background:#0e2a18}.r27.no{color:#ff8a8a;border-color:#6a2a2a;background:#2a0e12}.r27.none{color:#8fe8ff}
.r27-pre{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}.r27-list{display:grid;gap:8px}.r27-row{display:grid;grid-template-columns:minmax(0,1fr) auto auto auto;gap:8px;align-items:center}
.r27-f{display:flex;gap:6px;flex-wrap:wrap}.r27-sel{width:auto;min-height:36px}.r27-add{margin-top:8px}.r27-save{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}
.k27-chips{display:flex;flex-wrap:wrap;gap:6px}.k27-custom{display:flex;gap:6px;align-items:center;margin-top:8px}.k27-own{margin-top:8px;width:100%}
.ap27-fit{position:relative;height:18px;border-radius:999px;background:#0a1430;border:1px solid #2a3c62;overflow:hidden}.ap27-fit i{position:absolute;inset:0 auto 0 0;border-radius:999px}.ap27-fit span{position:relative;display:block;text-align:center;font-size:11.5px;line-height:16px;font-weight:700;color:#eef4ff;text-shadow:0 1px 2px #000}
.ap27-log{max-height:46vh;overflow:auto;display:grid;gap:6px;margin:0 0 8px;padding:8px;border:1px solid #2a3c62;border-radius:10px;background:#0a1430}.ap27-m{margin:0;font-size:14px}.ap27-say{display:flex;gap:8px;align-items:center}.ap27-say input{flex:1;min-width:0}.ap27-log{min-height:110px}.ap27-m b{margin-right:6px;color:#8fe8ff}.ap27-m.me b{color:#ffd23f}
.ap27-row{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:center;padding:8px 0;border-top:1px solid #1a2c52}.ap27-body{display:grid;gap:4px}.ap27-act{display:flex;gap:6px;flex-wrap:wrap}.ap27-set{display:grid;gap:8px;margin:10px 0 0}
.rk27{font-weight:800;letter-spacing:.04em}.ti27{font-weight:700;font-size:.9em}
@media (max-width:520px){.ap27-row{grid-template-columns:minmax(0,1fr)}.r27-row{grid-template-columns:minmax(0,1fr) auto auto}.r27-row .r27-f{grid-column:1/-1;order:3}}`;
  document.head.appendChild(css);
  HN.g27 = { TYPES, PRESETS, me, meets, reqsOf, clean };
})(window);

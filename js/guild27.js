// Update 2.7 Guilds 2.0, stage 1: join requirements. Off until 2.7 ships (js/update27.js).
// Leaders and co-leaders set up to 3 requirements from 7 types (account level, ranked league, full team,
// rarity owned, fully promoted cards, battles won, ranked win rate), starting from a preset and
// customising after. The guild finder shows a tick or a cross for each requirement and the top picks
// you already qualify for. Invites skip requirements, and members keep their place when the bar changes.
(function (root) {
  'use strict';
  // Screens here are touched up by several layers in a row. Each layer used to parse the whole screen's HTML again;
  // now a layer hands its parsed copy to the next one (when the next one gets exactly that HTML), so a big screen is
  // parsed once instead of four or five times.
  let pc27 = null;
  const parse27 = (html) => { if (pc27 && pc27.html === html) { const b = pc27.box; pc27 = null; return b; } pc27 = null; const b = document.createElement('div'); b.innerHTML = html; return b; };
  const out27 = (box) => { const s = box.innerHTML; pc27 = { html: s, box }; return s; };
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
    if (q.t === 'level') return (q.v | 0) < 20 ? null : { t: 'level', v: n(q.v, 20, 50) }; // the HoloNet opens at 20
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
    const box = parse27(html);
    const byKey = new Map(SO.G.guilds.map((g) => [`${g.name} ${g.tag}`.toLowerCase(), g]));
    box.querySelectorAll('.g-row[data-gkey]').forEach((row) => { const g = byKey.get(row.dataset.gkey); const nm = row.querySelector('.nm'); if (g && nm) nm.insertAdjacentHTML('beforeend', `<span class="r27s">${chips(g, p)}</span>`); });
    const picks = SO.G.guilds.filter((g) => !(g.bl || []).includes(Net.me) && SO.modeOf(g) !== 'invite' && SO.sizeOf(g.id) < SO.maxMembers(g.id) && reqsOf(g).length && allMet(g, p) && g.id !== S().apply)
      .map((g) => ({ g, sc: reqsOf(g).length * 1000 + SO.guildLevel(g.id).lv * 50 + SO.sizeOf(g.id) })).sort((a, b) => b.sc - a.sc).slice(0, 3);
    if (picks.length && !S().guild) {
      const find = box.querySelector('.g-find');
      const sec = `<div class="hn-sec r27-top"><h3>Top picks for you</h3><p class="muted small" style="margin:0 0 6px">You meet every requirement of these guilds.</p><div class="g-list">${picks.map(({ g }) => `<div class="g-row" style="--gc:${g.color}">${SO.emblem(g, 36)}<span class="nm"><b style="color:${g.color}">[${esc(g.tag)}] ${esc(g.name)}</b><small>Level ${SO.guildLevel(g.id).lv} · ${SO.sizeOf(g.id)}/${SO.maxMembers(g.id)} members · ${SO.MODES[SO.modeOf(g)]}</small><span class="r27s">${chips(g, p)}</span></span><button type="button" class="hn-btn gold" data-hn="gjoin" data-id="${esc(g.id)}">${SO.modeOf(g) === 'request' ? 'Request' : 'Join'}</button></div>`).join('')}</div></div>`;
      if (find) find.insertAdjacentHTML('afterend', sec); else box.insertAdjacentHTML('afterbegin', sec);
    }
    return out27(box);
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
  const canEdit = (gid) => { const r = SO.roleOf(Net.me, gid); return r === 'leader' || r === 'co' || !!(HN.permX && HN.permX(Net.me, gid, 'join')); };
  const sel = (k, i, opts, v) => `<select class="pf-in r27-sel" data-r27="${k}" data-i="${i}">${opts.map(([val, n]) => `<option value="${val}" ${String(val) === String(v) ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>`;
  const fields = (q, i) => {
    if (q.t === 'level') return sel('v', i, Array.from({ length: 31 }, (_, k) => [20 + k, `Level ${20 + k}+`]), q.v);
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
      <div class="k27-custom" hidden>${root.Num27.box({ max: 720, min: 1, val: 2, lb: 'How long', at: 'data-cn' })} <select class="pf-in" data-cu style="width:auto"><option value="h">hours</option><option value="d" selected>days</option></select><small class="muted" data-cmax></small></div>
      <p class="eyebrow" style="margin:12px 0 6px">Reason (optional)</p>
      <div class="k27-chips" data-k="why">${REASONS.map((r) => `<button type="button" class="hn-btn ghost" data-w="${esc(r)}">${esc(r)}</button>`).join('')}<button type="button" class="hn-btn ghost" data-w="__own">Your own words</button></div>
      <input class="pf-in k27-own" maxlength="80" placeholder="Type a short reason" hidden data-own>
      <p class="small k27-err" style="color:#ff8a8a;margin:6px 0 0" hidden></p>
      <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap"><button type="button" class="btn btn-danger" data-go>Remove</button><button type="button" class="btn" data-x>Cancel</button></div></div>`, { small: true });
    const R = m.root; const $ = (q) => R.querySelector(q);
    const custom = () => { const n = Math.max(1, root.Num27.val($('[data-cn]')) || 1); const u = $('[data-cu]').value; return Math.min(MAXK, n * (u === 'd' ? DAYMS : HOUR)); };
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
  // Someone with a custom rank managing a member: only what their powers cover, and only people below them.
  const manage27 = (gid, uid, may) => { const g = gOf(gid); const r = SO.roleOf(uid, gid); const c = crOf(gid, uid); const nm = Net.name(uid); const B = (k, n, cls) => `<button type="button" class="btn ${cls || ''}" data-mg27="${esc(k)}">${esc(n)}</button>`; const L = [];
    if (may.includes('promo')) { if (r === 'member' && (g.elders || []).length < SO.MAX_ELDERS) L.push(B('elder', '▲ Promote to Elder')); if (r === 'elder') L.push(B('member', '▼ Demote to Member')); Object.keys(g.cr || {}).sort().forEach((k) => { if ((!c || c.id !== k) && within(gid, g.cr[k])) L.push(B(`cr:${k}`, `Give the rank ${g.cr[k].n}`)); }); if (c) L.push(B('take', `Take away ${c.n}`)); }
    if (may.includes('kick')) L.push(B('kick', 'Remove from guild (choose how long)', 'danger')); if (may.includes('bl')) L.push(B('bl', '⛔ Remove and blacklist', 'danger'));
    const m = UI.openModal(`<div class="hn-result" data-noswipe><h3 style="margin:0 0 10px">${esc(nm)} · ${esc(rankName(gid, uid))}</h3><div style="display:grid;gap:8px">${L.join('')}<button type="button" class="btn" data-close>Cancel</button></div></div>`, { small: true });
    m.root.addEventListener('click', async (e) => { const x = e.target.closest('[data-mg27]'); if (!x) return; const k = x.dataset.mg27; m.close(); if (!(HN.mng27(gid, uid) || []).length) return toast("You can't change that person."); if (k === 'kick') return kickModal(gid, uid);
      const g2 = gOf(gid); let ch = null; let msg = '';
      if (k === 'bl') { if (!(await UI.confirmBox('Remove and blacklist?', `${nm} is removed and can't join or ask to join again until someone unblocks them.`, 'Blacklist'))) return; ch = { bl: [...new Set([...(g2.bl || []), uid])].slice(-100), kicked: [...new Set([...(g2.kicked || []), uid])].slice(-200), ok: (g2.ok || []).filter((u) => u !== uid) }; msg = `${nm} was removed and blacklisted.`; }
      else if (k === 'elder') { ch = { elders: [...(g2.elders || []).filter((u) => u !== uid), uid].slice(0, SO.MAX_ELDERS) }; msg = `${nm} was promoted to Elder.`; } else if (k === 'member') { ch = { elders: (g2.elders || []).filter((u) => u !== uid) }; msg = `${nm} was demoted to Member.`; }
      else if (k === 'take') { ch = crTake(gid, [uid]); msg = `${nm}'s rank was taken away.`; } else { ch = crAssign(gid, [uid], k.slice(3)); if (!ch) return toast('That rank is full.'); msg = `${nm} is now ${(g2.cr[k.slice(3)] || {}).n}.`; }
      if (await SO.writeGuild(gid, forOne(gid, ch, uid))) { toast(msg); SO.rerender(); } else toast('Could not save. Try again.'); }); };
  CL.gmanage = (b, ...rest) => { const g0 = SO.myGuildId(); const u0 = b && b.dataset && b.dataset.uid; const may = g0 && u0 && HN.mng27 ? HN.mng27(g0, u0) : null; if (may) { if (SO.canTools(Net.me, g0) && !may.includes('bl') && SO.roleOf(u0, g0) === 'member') may.push('bl'); return manage27(g0, u0, may); }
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
    if (gid && Net.me) { const r = SO.gmap.get(gid); if (r && (r.kicked || []).includes(Net.me) && (!h.k27 || h.k27.g !== gid || h.k27.shown)) { const tag = r.tag ? `[${r.tag}] ` : ''; h.k27 = { g: gid, c: r.color || '#5fd8ff', name: tag + (r.name || 'your guild'), until: (r.tk || {})[Net.me] || 0, why: (r.kr || {})[Net.me] || '', shown: false }; HN.save(); } }
    const k = h.k27;
    if (!k || k.shown || h.guild === k.g || UI.App.current !== 'holonet' || document.querySelector('.modal-backdrop')) return;
    k.shown = true; HN.save();
    const left = k.until ? k.until - Date.now() : 0;
    UI.openModal(`<div class="hn-result k27k" style="--gc:${esc(/^#[0-9a-f]{3,8}$/i.test(k.c || '') ? k.c : '#5fd8ff')}"><div class="k27k-ic" aria-hidden="true">⛔</div><p class="eyebrow" style="margin:0">Guild</p><h3 style="margin:2px 0 8px">You were removed from ${esc(k.name)}</h3>
      ${k.until ? `<p style="margin:0 0 6px">${left > 0 ? `You can ask to join again after <b>${esc(when(k.until))}</b> (about ${howLong(left)} from now).` : 'You can ask to join again now.'}</p>` : '<p style="margin:0 0 6px">Ask its leader for an invite if you want to come back.</p>'}
      ${k.why ? `<p style="margin:0 0 6px">Reason: <b>${esc(k.why)}</b></p>` : ''}
      <p class="muted small" style="margin:0">There are plenty of other guilds looking for pilots.</p>
      <div class="modal-actions"><button type="button" class="btn" data-close>OK</button><button type="button" class="btn btn-primary" data-k27find>Find a guild</button></div></div>`, { small: true }).root.addEventListener('click', (e) => { if (e.target.closest('[data-k27find]')) { const bd = e.target.closest('.modal-backdrop'); if (bd) bd.remove(); HN.ui.go('guilds'); } });
  }
  ;(root.Perf && root.Perf.idle ? root.Perf.idle.bind(root.Perf) : setInterval)(() => { try { prune(); watchKick(); } catch (e) { /* */ } }, 3000);

  // ---------- stage 2: the friend-request switch (Settings › Account) ----------
  root.HNSettings27 = () => (HN.hasProfile && HN.hasProfile() ? `<section class="set-sec"><h3>${root.Icons ? root.Icons.svg('holocron') : ''} HoloNet</h3>
    <div class="snd-row"><label class="switch"><input type="checkbox" data-nofr27 ${S().nofr ? '' : 'checked'}><i></i> Allow friend requests</label></div>${root.__tbBuild ? `<div class="snd-row"><label class="switch"><input type="checkbox" data-rv27me ${S().norv ? '' : 'checked'}><i></i> Allow rivalries</label></div>` : ''}
    <p class="muted small" style="margin:4px 0 0">When friend requests are off, pilots who try to add you see that you aren't taking requests right now. You can still send requests, and your friends stay friends.</p>
    <div class="snd-row" style="margin-top:10px"><label class="switch"><input type="checkbox" data-noinv27 ${S().noinv ? '' : 'checked'}><i></i> Allow guild invites</label></div>
    <p class="muted small" style="margin:4px 0 0">When it's off, guilds can't invite you. You can still join any guild yourself.</p>
    <div class="snd-row" style="margin-top:10px"><label class="switch"><input type="checkbox" data-ntf27 ${S().ntf === false ? '' : 'checked'}><i></i> Device notifications</label></div>
    <p class="muted small" style="margin:4px 0 0">A notification on your phone, tablet or PC, like a text, when someone in your guild @mentions you or pings everyone, or a pilot sends you a friend request.${('Notification' in root) && root.Notification.permission === 'denied' ? ' <b>Your browser is blocking them:</b> allow notifications for this site in your browser settings.' : ''}</p></section>` : '');
  document.addEventListener('change', (e) => { const t = e.target.closest && e.target.closest('[data-nofr27]'); if (!t) return; S().nofr = !t.checked; HN.save(); try { Net.publish(); } catch (x) { /* */ } toast(t.checked ? 'Friend requests are on.' : 'Friend requests are off for now.'); });
  document.addEventListener('change', (e) => { const t = e.target.closest && e.target.closest('[data-noinv27]'); if (!t) return; S().noinv = !t.checked; HN.save(); try { Net.publish(); } catch (x) { /* */ } toast(t.checked ? 'Guild invites are on.' : 'Guild invites are off for now.'); });
  HN.pub27 = (body) => { if (S().nofr) body.nofr = true; if (S().noinv) body.noinv = true; };
  // Guild invites: a pilot who turned them off can't be invited; one already in a guild has nothing to invite them to.
  HN.noinvNow = (uid) => !!((Net.rows && Net.rows.get(uid)) || (Net.arena || []).find((a) => a && a.uid === uid) || {}).noinv;
  const ivSeen = new Map(); // read once every 2 minutes at most
  const ivCan = async (uid) => { if (!uid || uid === Net.me || !Net.ready) return false; if (HN.isBotUid && HN.isBotUid(uid)) { try { return !HN.prof(uid).guild; } catch (e) { return false; } }
    const c = ivSeen.get(uid); if (c && Date.now() - c.t < 120000) return c.v; let v = false; try { const d = await Net.db.doc(`arena/${uid}`).get(); const x = d.exists ? d.data() : null; v = !!x && !x.guild && !x.noinv; } catch (e) { return false; } ivSeen.set(uid, { t: Date.now(), v }); return v; };
  // Every player search gets an Invite button next to the pilots you can invite (<span data-ivu="uid">).
  HN.ivFill = (box) => { const gid = SO.myGuildId(); if (!box || !gid || /^npc_/.test(gid) || !SO.canReview(gid)) return;
    box.querySelectorAll('[data-ivu]:not([data-ivd])').forEach(async (s) => { s.dataset.ivd = '1'; const uid = s.dataset.ivu; if (SO.membersOf(gid).includes(uid) || !(await ivCan(uid)) || !s.isConnected) return;
      const done = ((SO.gmap.get(gid) || {}).ok || []).includes(uid); s.innerHTML = `<button type="button" class="iv27-b" data-iv27="${esc(uid)}" ${done ? 'disabled' : ''}>${done ? 'Invited' : 'Invite'}</button>`; }); };
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-iv27]'); if (!b) return; e.preventDefault(); e.stopPropagation(); const uid = b.dataset.iv27; const go = () => HN.invite27(uid); if (HN.isBotUid && HN.isBotUid(uid) || Net.names[uid]) return go();
    Net.db.doc(`arena/${uid}`).get().then((d) => { if (d.exists) Net.rows.set(uid, { ...(Net.rows.get(uid) || {}), ...d.data(), uid }); Net.sync(); }).catch(() => {}).then(go); }, true);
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
    const judge = r === 'leader' || r === 'co' || (CRX() && HN.permX(Net.me, gid, 'apps')) || (r === 'elder' && g.apE === true);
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
  // The chat tab's page is parsed once: the mention pass reuses this one when the page hasn't changed in between.
  let chatBox27 = null;
  function rankChat(html, gid) {
    const box = parse27(html);
    box.querySelectorAll('.g-chat .msg .pf-chip[data-uid]').forEach((c) => {
      const uid = c.dataset.uid; const r = SO.roleOf(uid, gid); const b = c.querySelector('.nm b'); if (!b) return;
      const i = b.querySelector('.g-rk'); if (i) i.remove();
      const name = b.textContent.trim();
      let ti = null; try { const p = HN.prof(uid); ti = p && p.ti && p.ti.n ? p.ti : null; } catch (e) { ti = null; }
      const cr = HN.g27tools && HN.g27tools.crOf(gid, uid); b.innerHTML = `${RK[r] ? `<span class="rk27">[${RK[r]}]</span> ` : ''}${cr ? (cr.st ? `${HN.g27tools.tag(cr, 'cr')} ` : `<span class="rk27 cr" style="color:${esc(cr.c)}"${cr.d ? ` title="${esc(cr.d)}"` : ''}>[<i class="sy27">${esc(cr.s)}</i> ${esc(cr.n.toUpperCase())}]</span> `) : ''}${cr && cr.nc ? `<span style="color:${esc(cr.c)}">${esc(name)}</span>` : esc(name)}${ti ? ` <span class="ti27" style="color:${TCOL[ti.t] || '#d6dde8'}">${esc(ti.n)}</span>` : ''}`;
    });
    const out = box.innerHTML; chatBox27 = { html: out, box }; return out;
  }


  // ---------- stage 4: weekly guild challenges ----------
  // One challenge a week for every guild. Each pilot's points go to their guild; the top three guilds
  // earn plaques and rewards, and everyone who scores gets 500 Beskar and 50 Kyber.
  const CH = [
    ['raid', 'Raid Rush', '1 point per 100 raid damage'], ['maxout', 'Max Out Race', 'Cards at level 50 and 7★ (50 each)'],
    ['camp', 'Campaign Sweep', 'Campaign wins this week, boss battles count double'], ['endor', 'Endor Hunt', 'Endor boss wins (2 each)'],
    ['crates', 'Crate Crackers', 'Crates opened'], ['arena', 'Arena Blitz', 'Ranked arena wins'],
    ['fleet', 'Fleet Week', 'All-ship battles won'], ['promo', 'Promotion Party', 'Stars gained (50 each)'],
    ['levels', 'Level Up Week', 'Account levels gained (50 each)'], ['flawless', 'Flawless', 'Wins without losing a single card'],
    ['bosses', 'Boss Gauntlet', 'Different bosses beaten (50 each)'], ['duels', 'Duel Masters', 'HoloNet duel wins'],
    ['hands', 'All Hands', 'Days with the daily gift claimed and a battle won (50 each)'], ['ults', 'Ultimate Show', 'Ultimates fired in any battle'],
    ['bounty', 'Bounty Board', 'Bounty pucks collected'], ['under', 'Underdogs', 'Wins with only Common and Rare cards'],
    ['forge', 'Beskar Forge', 'Forges at the Beskar forge (50 each)'], ['speed', 'Speed Run', 'Tower floors cleared in one 10-minute run'],
  ];
  // How to get points, in one plain line, for the top of the board and the guild card.
  const CHH = { nyfw: "Buy fireworks from Hondo's stall on the New Year's rooftop. Every point you've bought since December 31 counts.", raid: "Hit this week's guild raid. Every 100 damage you deal is 1 point.", maxout: 'Max out your cards. Every card at level 50 and 7 stars is 50 points.', camp: "Win Campaign stages: 1 point each. Boss battles and the last stage of each planet are worth 2.", endor: 'Beat the Endor bosses. Every win is 2 points.', crates: 'Open crates. Every crate is 1 point.', arena: 'Win ranked arena battles. Every win is 1 point.', fleet: 'Win battles with a squad of only ships. Every win is 1 point.', promo: 'Promote your cards. Every star gained is 50 points.', levels: 'Level up your account. Every level is 50 points.', flawless: 'Win battles without losing a card. Every one is 1 point.', bosses: 'Beat different bosses. Each new boss is 50 points.', duels: 'Win HoloNet duels. Every win is 1 point.', hands: 'Claim your daily gift and win a battle on the same day. Each day is 50 points.', ults: 'Use ultimates in any battle. Every one is 1 point.', bounty: 'Capture new bounty targets. Each one you catch for the first time is 1 point.', under: 'Win with only Common and Rare cards. Every win is 1 point.', forge: 'Forge at the Beskar forge. Every forge is 50 points.', speed: 'Start a 10-minute run on your guild page and clear Tower floors. Every floor is 1 point; your best run counts.' };
  // From the week of Dec 21, 2026 the HoloNet guilds really grind: how much an active pilot scores in a week (CWEEK), and
  // the most one pilot could honestly have by now (CTOP), so nobody shows a score a player couldn't reach.
  const W2 = 2972;
  const CWEEK = { raid: 20000, maxout: 250, camp: 220, endor: 110, crates: 60, arena: 170, fleet: 140, promo: 450, levels: 200, flawless: 180, bosses: 350, duels: 45, hands: 230, ults: 500, bounty: 24, under: 130, forge: 300, speed: 17 };
  // From the week of Dec 28, 2026 the pilots play to win: what a regular pilot scores in a week (C3), the most one pilot could
  // honestly reach in a full week (C3T), a few in every guild who grind every night, and rival guilds that answer when a
  // player guild pulls ahead. Earlier weeks keep their own numbers, so finished results never change.
  const W3 = 2973;
  const C3 = { raid: 24000, maxout: 300, camp: 460, endor: 460, crates: 130, arena: 230, fleet: 460, promo: 450, levels: 200, flawless: 380, bosses: 360, duels: 85, hands: 300, ults: 1500, bounty: 26, under: 330, forge: 380, speed: 20 };
  const C3T = { raid: 190000, maxout: 1500, camp: 8000, endor: 6000, crates: 1500, arena: 3200, fleet: 4800, promo: 5000, levels: 700, flawless: 4200, bosses: 600, duels: 1000, hands: 350, ults: 20000, bounty: 40, under: 3800, forge: 5000, speed: 38 };
  const CTOP = { hands: (f) => 50 * Math.ceil(f * 7), bosses: () => 600, speed: () => 34, bounty: () => 40, levels: () => 500, maxout: () => 1000 };
  // Scores can run to billions: full up to 999,999, then 1.25M, 3.4B, 2T.
  const big = (n) => { n = +n || 0; if (n < 1e6) return fmt(n); for (const [v, u] of [[1e12, 'T'], [1e9, 'B'], [1e6, 'M']]) if (n >= v) { const x = n / v; return `${(Math.floor(x * (x < 10 ? 100 : x < 100 ? 10 : 1)) / (x < 10 ? 100 : x < 100 ? 10 : 1)).toLocaleString('en-US')}${u}`; } return fmt(n); };
  HN.big27 = big;
  const WK = 604800000; const OFF = 363600000;
  // The New Year's event (js/newyear27.js) takes one week over: fireworks bought from Hondo are the challenge. The test build follows the event's own clock.
  const NYF = ['nyfw', "Hondo's Fireworks", 'Points from fireworks bought since December 31'];
  const now4 = () => (root.__tbBuild && root.NY27 ? root.NY27.now() : Date.now());
  const chWeek = () => Math.floor((now4() - OFF) / WK);
  const NOCH = ['none', 'No challenge', ''];
  const chOf = (w) => (HN.turns28 && HN.turns28.on(w) ? (HN.turns28.ch(w) || NOCH) : root.NY27 && w === root.NY27.FWWEEK ? NYF : CH[((w % CH.length) + CH.length) % CH.length]);
  const weekEnds = (w) => (w + 1) * WK + OFF;
  const units = () => Object.values(root.Player.state.units || {});
  const raw = () => { const P = root.Player.state; const h = S(); return {
    maxed: units().filter((u) => (u.level | 0) >= 50 && (u.stars | 0) >= 7).length, crates: (P.stats && P.stats.packsOpened) | 0, arena: h.wins | 0,
    fleet: (P.c25 && P.c25.fleet) | 0, stars: units().reduce((a, u) => a + (u.stars | 0), 0), starsLeft: units().reduce((a, u) => a + Math.max(0, 7 - (u.stars | 0)), 0),
    lvl: (P.account && P.account.level) | 0, duels: (h.duels && h.duels.w) | 0, bounty: Object.keys(h.captured || {}).length,
    forge: Object.values(h.forge || {}).reduce((a, x) => a + (x | 0), 0), endor: ['death_star_2', 'atst'].reduce((a, k) => a + ((P.bosses || {})[k] | 0), 0), bosses: { ...(P.bosses || {}) } }; };
  const st4 = () => { const h = S(); const w = chWeek(); if (!h.ch27 || h.ch27.w !== w) { h.ch27 = { w, c: chOf(w)[0], base: raw(), n: {}, days: [], boss: [], run: { best: 0, tm: 0 }, sent: 0 }; HN.save(); } return h.ch27; };
  const score = () => { const c = st4(); const r = raw(); const b = c.base; const n = c.n;
    switch (c.c) {
      case 'raid': return Math.floor((+n.raid || 0) / 100);
      case 'maxout': return r.maxed * 50;
      case 'camp': return n.camp | 0;
      case 'endor': return Math.max(0, r.endor - b.endor) * 2;
      case 'crates': return Math.max(0, r.crates - b.crates);
      case 'arena': return Math.max(0, r.arena - b.arena);
      case 'fleet': return Math.max(0, r.fleet - b.fleet);
      case 'promo': return b.starsLeft ? Math.min(b.starsLeft, Math.max(0, r.stars - b.stars)) * 50 : 2500;
      case 'levels': return b.lvl >= 50 ? 49 * 50 : Math.max(0, r.lvl - b.lvl) * 50;
      case 'flawless': return n.flaw | 0;
      case 'bosses': return c.boss.length * 50;
      case 'duels': return Math.max(0, r.duels - b.duels);
      case 'hands': return c.days.length * 50;
      case 'ults': return n.ults | 0;
      case 'nyfw': return root.NY27 ? root.NY27.S().pts | 0 : 0;
      case 'bounty': return Math.max(0, r.bounty - b.bounty);
      case 'under': return n.under | 0;
      case 'forge': return Math.max(0, r.forge - b.forge) * 50;
      case 'ranked': return n.ranked | 0;
      case 'speed': return c.run.best | 0;
      default: return 0;
    } };
  const bump4 = (k, v = 1) => { const c = st4(); c.n[k] = (+c.n[k] || 0) + v; HN.save(); };
  // Counting what can only be seen in battle.
  if (UI.hooks && UI.hooks.battleEnd) UI.hooks.battleEnd.push((battle, params, won) => { try {
    if (!battle || !params || params.type === 'tutorial' || params.type === 'preview') return;
    const c = st4(); const mine = battle.side ? battle.side('player') : [];
    if (params.type === 'hn' && /raid/.test(params.hn || '')) bump4('raid', battle.side('enemy').reduce((a, u) => a + Math.max(0, (+u.maxHp || 0) - Math.max(0, +u.hp || 0)), 0));
    if (!won) return;
    // Campaign Sweep: a stage is 1 point; a planet's last stage (its boss) and any boss battle are 2.
    if (params.type === 'stage') { const pl = D.PLANET_MAP && D.PLANET_MAP[params.planet]; bump4('camp', pl && params.stage === pl.stages.length - 1 ? 2 : 1); } else if (params.type === 'boss' || params.type === 'secret') bump4('camp', 2);
    if (mine.length && mine.every((u) => u.alive)) bump4('flaw');
    if (mine.length && mine.every((u) => /^(common|rare)$/.test((u.def && u.def.rarity) || ''))) bump4('under');
    const P = root.Player.state; for (const [k, v] of Object.entries(P.bosses || {})) if ((v | 0) > ((c.base.bosses || {})[k] | 0) && !c.boss.includes(k)) c.boss.push(k);
    const day = P.daily && P.daily.last; const today = root.Player.dayKey ? root.Player.dayKey() : ''; if (day && day === today && !c.days.includes(today)) c.days.push(today);
    if (params.type === 'tower' && c.run.start && Date.now() - c.run.start <= 600000) { c.run.cur = (c.run.cur | 0) + 1; if (c.run.cur > c.run.best) { c.run.best = c.run.cur; c.run.tm = Date.now() - c.run.start; } }
    HN.save(); setTimeout(sendEntry, 1500);
  } catch (e) { /* counting only */ } });
  if (root.Battle && !root.Battle.prototype.__g27) { const act0 = root.Battle.prototype.act; root.Battle.prototype.__g27 = true;
    root.Battle.prototype.act = function (unit, idx, t) { const r = act0.call(this, unit, idx, t); try { if (unit && unit.side === 'player' && unit.abilities[idx] && unit.abilities[idx].ultimate && (S().ch27 || {}).c === 'ults') bump4('ults'); } catch (e) { /* */ } return r; }; }
  // My entry on the shared board (at most every 20 seconds, never lower).
  let sending = false;
  async function sendEntry() {
    const c = st4(); const gid = S().guild; const s = score();
    if (sending || !gid || !Net.ready || s <= 0 || s === c.sent || Date.now() - (+c.at || 0) < 25000) return;
    sending = true;
    try { const F = await FB(); await F.fs.doc(`hn/${ENV}/gch/${c.w}_${Net.me}`).set({ w: c.w, c: c.c, g: gid, s, ...(c.c === 'speed' ? { tm: Math.min(600000, c.run.tm | 0) } : {}), t: stamp(F) }); c.sent = s; c.at = Date.now(); HN.save(); } catch (e) { /* next time */ }
    sending = false;
  }
  ;(root.Perf && root.Perf.idle ? root.Perf.idle.bind(root.Perf) : setInterval)(() => { try { sendEntry(); } catch (e) { /* */ } }, 60000);
  // The board for a week, cached a minute.
  const boards = {};
  // Real entries, or null when they couldn't be read.
  async function entries(w) {
    const b = boards[w]; if (b && Date.now() - b.at < 60000) return b.rows;
    try { const F = await FB(); const s = await F.fs.collection(`hn/${ENV}/gch`).where('w', '==', w).limit(800).get(); const rows = s.docs.map((d) => ({ uid: d.id.split('_').slice(1).join('_'), ...d.data() })); boards[w] = { at: Date.now(), rows }; return rows; } catch (e) { return (b && b.rows) || null; }
  }
  // HoloNet pilots take part too, the way they do in raids: each guild's crew scores over the week, worked out from the
  // week and the pilot, so every player sees the same board. Around 3 to 9 of a big guild's crew play in a week, so a small
  // guild that shows up can win. In a player guild its own HoloNet pilots add a little under a member's share.
  const CHB = { raid: 9000, maxout: 100, camp: 14, endor: 4, crates: 12, arena: 14, fleet: 10, promo: 150, levels: 100, flawless: 8, bosses: 200, duels: 5, hands: 250, ults: 45, bounty: 4, under: 5, forge: 100, speed: 14 };
  const CHS = { maxout: 50, promo: 50, levels: 50, bosses: 50, hands: 50, forge: 50 };
  const rngB = (s) => { let a = 2166136261; for (const c of String(s)) { a ^= c.charCodeAt(0); a = Math.imul(a, 16777619); } a >>>= 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const crew3 = (w, c, f, t0, step, real) => { const base = C3[c] || 200; const top = c === 'hands' ? 50 * Math.min(7, Math.ceil(f * 7)) : /^(bosses|speed|bounty)$/.test(c) ? C3T[c] : C3T[c] * Math.min(1, (f * 7 + 0.5) / 7); const d = f * 7; const now = Math.min(now4(), t0 + WK); const G = [];
    // How far into its week a pilot is: one or two sessions a day, some days bigger than others, the odd day off.
    const prog = (r, keen) => { let sum = 0, got = 0; const h = 0.3 + r() * 0.5; const len = 0.08 + r() * 0.14; for (let i = 0; i < 7; i++) { const wt = r() < (keen ? 0.04 : 0.2) ? 0.1 : 0.6 + r() * 0.9; const j = h + (r() - 0.5) * 0.12; sum += wt; got += wt * (0.3 * Math.max(0, Math.min(1, (d - i - 0.04) / 0.1)) + 0.7 * Math.max(0, Math.min(1, (d - i - j) / len))); } return got / sum; };
    const one = (u, g, p, k) => { const r = rngB(`${u}:${w}:c3`); const plays = r() <= p; const keen = r() < 0.15; const all = base * k * (keen ? 2.6 + 2.2 * r() : 0.4 + 1.1 * r()); const tm = 300000 + Math.floor(r() * 290000); return { u, v: plays ? all * prog(r, keen) : 0, b: base * k, tm }; };
    for (const g of SO.G.guilds) { const crew = SO.membersOf(g.id).filter((u) => /^npc:/.test(String(u))); if (!crew.length) continue; const npc = /^npc_/.test(g.id);
      if (npc) { const r = rngB(`${g.id}:${w}:chg`); const lv = Math.max(1, Math.min(10, g.lvl | 0)); const p0 = Math.min(0.94, 0.5 + 0.04 * lv + 0.12 * r()) * Math.min(1, (16 / Math.max(1, crew.length)) ** 0.6); const p = /^(hands|bosses|speed|bounty|levels|maxout)$/.test(c) ? Math.min(p0, (5.5 + 4 * r()) / crew.length) : p0; /* where one pilot can only score so much, a big guild doesn't win on size alone */ const k = (0.6 + 0.07 * lv) * (0.8 + 0.5 * r()); G.push({ g: g.id, npc, a: 0.3 + 0.58 * r(), L: crew.map((u) => one(u, g.id, p, k)) }); continue; }
      const plus = HN.rg26 && HN.rg26.plus(g.id); const L = []; crew.forEach((u) => { if (HN.rg26 && HN.rg26.joinAt && HN.rg26.joinAt(u) >= t0 + WK) return; const x = one(u, g.id, plus ? 0.92 : 0.85, plus ? 1.15 : 0.95); if (HN.focus27) { const fo = HN.focus27.sum(u, g.id, (y) => (y.k === 'ch' || (c === 'raid' && y.k === 'raid') || (c === 'ranked' && y.k === 'rank')) && y.t >= t0 && y.t < t0 + WK, now); x.v += x.b * (Math.min(0.5, fo * 0.07) + HN.focus27.plan(u, g.id, c, t0, now)); } L.push(x); }); G.push({ g: g.id, L }); }
    const cut = (v) => Math.floor(Math.min(top, v) / step) * step; const sum = (L) => L.reduce((a, x) => a + cut(x.v), 0);
    // A rival guild that's behind the best player guild puts in extra runs: the further ahead you get, the harder they push. They close part of the gap, never all of it.
    const rs = {}; (real || []).forEach((x) => { if (!/^npc_/.test(x.g)) rs[x.g] = (rs[x.g] || 0) + (+x.s || 0); }); G.forEach((x) => { if (!x.npc && rs[x.g]) rs[x.g] += sum(x.L); }); const lead = Math.max(0, ...Object.values(rs));
    const out = []; for (const x of G) { let m = 1; if (x.npc) { const s = sum(x.L); if (s > 0 && lead > s) m = Math.min(4, (s + x.a * Math.min(1, 0.4 + d * 0.2) * (lead - s)) / s); } x.L.forEach((y) => { const v = cut(y.v * m); if (v > 0) out.push({ uid: y.u, g: x.g, s: v, w, c, ...(c === 'speed' ? { tm: y.tm } : {}) }); }); }
    return out; };
  const crewRows = (w, real) => { const out = []; const c = chOf(w)[0]; if (c === 'none') return out; const N = w >= W2; const base = N ? CWEEK[c] || 100 : CHB[c] || 10; const step = CHS[c] || (N && c === 'endor' ? 2 : 1); const top = N && CTOP[c]; const t0 = weekEnds(w) - WK; const f = root.__tbBuild && root.__tbWeekEnd ? 1 : Math.max(0, Math.min(1, (now4() - t0) / WK)); if (!f) return out;
    if (w >= W3 && c !== 'nyfw') return crew3(w, c, f, t0, step, real);
    if (c === 'nyfw' && root.NY27) { for (const g of SO.G.guilds) SO.membersOf(g.id).forEach((u) => { if (!/^npc:/.test(String(u))) return; const s = root.NY27.crewPts(u); if (s > 0) out.push({ uid: u, g: g.id, s, w, c }); }); return out; }
    const one = (u, g, p, k, fo = 0) => { const r = rngB(`${u}:${w}:ch`); const plays = r() <= p; if (!plays && !fo) return; const all = base * k * (0.35 + 1.3 * r() * r()); const late = r() * (N ? 0.3 : 0.45); let s = Math.floor(((plays ? all * Math.max(0, (f - late) / (1 - late)) : 0) + base * k * Math.min(0.4, fo * 0.055)) / step) * step; if (top) s = Math.min(s, top(f)); if (s > 0) out.push({ uid: u, g, s, w, c, ...(c === 'speed' ? { tm: 300000 + Math.floor(r() * 290000) } : {}) }); };
    for (const g of SO.G.guilds) { const crew = SO.membersOf(g.id).filter((u) => /^npc:/.test(String(u))); if (!crew.length) continue; if (/^npc_/.test(g.id)) { const r = rngB(`${g.id}:${w}:chg`); const lv = Math.max(1, Math.min(10, g.lvl | 0)); if (N) { const p = Math.min(0.92, 0.34 + 0.05 * lv + 0.16 * r()) * Math.min(1, (16 / Math.max(1, crew.length)) ** 0.6); const k = (0.6 + 0.07 * lv) * (0.8 + 0.5 * r()); crew.forEach((u) => one(u, g.id, p, k)); } /* bigger, higher-level guilds score more (more pilots, each doing more), but not in step with their size, so a small guild that works at it can catch them; every guild has better and worse weeks */ else { const n = (2.5 + 7 * r()) * (0.6 + lv / 22); crew.forEach((u) => one(u, g.id, Math.min(0.9, n / crew.length), 1)); } } else crew.forEach((u) => { if (!HN.rg26 || !HN.rg26.joinAt || HN.rg26.joinAt(u) < t0 + WK) one(u, g.id, HN.rg26 && HN.rg26.plus(g.id) ? (N ? 0.88 : 0.8) : N ? 0.75 : 0.6, HN.rg26 && HN.rg26.plus(g.id) ? (N ? 1.05 : 0.9) : N ? 0.8 : 0.75, HN.focus27 ? HN.focus27.sum(u, g.id, (x) => (x.k === 'ch' || (c === 'raid' && x.k === 'raid')) && x.t >= t0 && x.t < t0 + WK, Math.min(Date.now(), t0 + WK)) : 0); }); }
    return out; };
  let crewMemo = { k: '', v: [] };
  async function board(w) { const real = (await entries(w)) || []; const k = `${w}:${Math.floor(Date.now() / 60000)}:${real.length}:${real.reduce((a, x) => a + (+x.s || 0), 0)}:${SO.G.guilds.length}:${S().guild ? SO.membersOf(S().guild).length : 0}:${root.__tbWeekEnd ? 1 : 0}`; if (crewMemo.k !== k) crewMemo = { k, v: crewRows(w, real) }; 
    // Your own points count on your screen straight away; everyone else sees them once they're sent, within a minute.
    let mine = real; const g0 = S().guild; if (w === chWeek() && g0 && Net.me && !/^npc_/.test(g0)) { const s = score(); const i = real.findIndex((r) => r.uid === Net.me); if (i >= 0 ? real[i].g === g0 && s > real[i].s : s > 0) { mine = real.slice(); const row = { ...(i >= 0 ? real[i] : { uid: Net.me, w, c: chOf(w)[0] }), g: g0, s }; if (i >= 0) mine[i] = row; else mine.push(row); } }
    return mine.concat(crewMemo.v); }
  const guildTotals = (rows) => { const m = new Map(); rows.forEach((r) => m.set(r.g, (m.get(r.g) || 0) + (r.s || 0))); return [...m.entries()].map(([g, s]) => ({ g, s })).sort((a, b) => b.s - a.s); };
  const byPilot = (rows, c) => rows.slice().sort((a, b) => (b.s - a.s) || (c === 'speed' ? (a.tm | 0) - (b.tm | 0) : 0));
  // Results and rewards for last week: the first pilot to look writes the result, everyone claims their own.
  const RES = {};
  async function result(w) {
    if (RES[w]) return RES[w]; if (chOf(w)[0] === 'none') return null;
    try { const F = await FB(); const ref = F.fs.doc(`hn/${ENV}/gres/${w}`); const d = await ref.get(); if (d.exists) return (RES[w] = d.data());
      if (Date.now() < weekEnds(w) + 60000) return null;
      if (!(await entries(w)) || SO.G.guilds.length < 8) return null; // never close a week on a half-loaded board
      const top = guildTotals(await board(w)).slice(0, 5); const doc = { w, c: chOf(w)[0], top, t: stamp(F) };
      try { await ref.set(doc); } catch (e) { const d2 = await ref.get(); if (d2.exists) return (RES[w] = d2.data()); }
      return (RES[w] = { ...doc, t: Date.now() }); } catch (e) { return null; }
  }
  const weekCard = () => { const ids = Object.keys(root.Player.state.units || {}).filter((id) => D.UNIT_MAP[id] && /legendary|epic/.test(D.UNIT_MAP[id].rarity)); return ids.length ? ids[chWeek() % ids.length] : null; };
  async function claim() {
    const h = S(); let w = chWeek() - 1; if (chOf(w)[0] === 'none') w -= 1; /* a week off: the last challenge can still be collected */ if (!Net.ready || (h.chClaim27 | 0) >= w) return;
    const res = await result(w); if (!res) return;
    const mine = (await board(w)).find((r) => r.uid === Net.me);
    h.chClaim27 = w; HN.save();
    if (!mine || !(mine.s >= 1)) return;
    const place = (res.top || []).findIndex((x) => x.g === mine.g) + 1;
    const P = root.Player; const X = HN.turns28 && HN.turns28.on(w) ? 1.5 : 1; /* half again with the ranks update */ let bes = 500 * X, ky = 50 * X; const got = [`${fmt(bes)} Beskar`, `${ky} Kyber`];
    if (place && place <= 3) { bes += 2000 * X; ky += 100 * X; got.push(`${fmt(2000 * X)} Beskar`, `${100 * X} Kyber`, 'the Beskar Signet plaque for your guild'); }
    if (place && place <= 2) { got.push('a Holocron crate', 'the Kyber Star plaque'); try { const r = P.openPack('holocron', null, { free: true }); if (r && UI.packReveal) setTimeout(() => UI.packReveal(r, 'holocron'), 1200); } catch (e) { /* */ } }
    if (place === 1) { const id = weekCard(); if (id) { P.state.units[id].shards = (P.state.units[id].shards | 0) + 40; got.push(`40 ${D.UNIT_MAP[id].name} shards`); } got.push("the Hero's Medal plaque", 'a gold guild name all week'); }
    h.beskar = (h.beskar | 0) + bes; P.state.crystals = (P.state.crystals | 0) + ky; P.save(); HN.save();
    UI.openModal(`<div class="hn-result"><p class="eyebrow" style="margin:0">Guild challenge · ${esc(chOf(w)[1])}</p><h3 style="margin:2px 0 8px">${place && place <= 3 ? `Your guild finished #${place}!` : 'Challenge over: thanks for pitching in'}</h3><p style="margin:0 0 6px">You scored ${fmt(mine.s)}. You get:</p><ul style="margin:0;padding-left:18px">${got.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><div class="modal-actions"><button type="button" class="btn btn-primary" data-close>Collect</button></div></div>`, { small: true });
  }
  setTimeout(() => { claim().catch(() => {}); }, 12000);
  // Plaques and last week's gold name, read from the recent results.
  const PLQ = {}; let plqAt = 0;
  async function plaques() { if (Date.now() - plqAt < 300000) return PLQ; plqAt = Date.now(); const w = chWeek(); for (let k = 1; k <= 16; k++) { const r = await result(w - k); (r && r.top || []).slice(0, 3).forEach((x, i) => { const p = PLQ[x.g] || (PLQ[x.g] = [0, 0, 0]); if (!p.__seen) p.__seen = {}; if (!p.__seen[w - k]) { p[i] += 1; p.__seen[w - k] = 1; } }); } return PLQ; }
  const MEDAL = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="8" fill="${k === 0 ? '#ffd23f' : k === 1 ? '#8fe8ff' : '#c8d4de'}"/><circle cx="12" cy="13" r="5.4" fill="none" stroke="#00000044" stroke-width="1.2"/><path d="M8 2l2.4 5M16 2l-2.4 5" stroke="${k === 0 ? '#c8102e' : k === 1 ? '#3a6fd8' : '#7a4a2a'}" stroke-width="2.4"/></svg>`;
  const PLQ_NAME = ["Hero's Medal", 'Kyber Star', 'Beskar Signet'];
  const plaqueRow = (gid) => { const p = PLQ[gid]; if (!p || !(p[0] + p[1] + p[2])) return ''; return `<span class="plq27">${[0, 1, 2].filter((i) => p[i]).map((i) => `<span title="${PLQ_NAME[i]} × ${p[i]}">${MEDAL(i)}${p[i] > 1 ? `<b>×${p[i]}</b>` : ''}</span>`).join('')}</span>`; };
  // The challenge card on the guild's Home tab.
  let card = null; let cardAt = 0;
  const cardOld = () => !card || Date.now() - cardAt > 60000 || card.mine !== score(); // scoring yourself refreshes it at once (the other entries stay cached)
  async function loadCard() { const w = chWeek(); const rows = await board(w); const c = st4(); const tot = guildTotals(rows); const gid = S().guild; const last = await result(w - 1); await plaques();
    card = { w, ch: chOf(w), rows, tot, rank: tot.findIndex((x) => x.g === gid) + 1, mine: score(), gs: (tot.find((x) => x.g === gid) || {}).s || 0, gold: last && last.top && last.top[0] ? last.top[0].g : null, c }; cardAt = Date.now(); SO.rerender(); }
  // Who earned a guild's challenge points: the same rows the board adds up, so the list always comes to its total.
  const chWho = (gid) => { if (!card) return null; const R = byPilot(card.rows.filter((r) => r.g === gid && r.s > 0), card.ch[0]); return { rows: R, sum: R.reduce((a, r) => a + r.s, 0), rank: card.tot.findIndex((x) => x.g === gid) + 1, ch: card.ch }; };
  const chPart = (gid, n) => { if (!chOn()) return ''; if (cardOld()) loadCard().then(() => { document.querySelectorAll('[data-chp27]').forEach((b) => { if (b.isConnected) b.outerHTML = chPart(b.dataset.chp27, +b.dataset.n || 0); }); }).catch(() => {});
    const at = `data-chp27="${esc(gid)}" data-n="${n || 0}"`; if (!card) return `<div class="chp27" ${at}><p class="muted small">Loading this week's challenge…</p></div>`; const W = chWho(gid); const mem = new Set(SO.membersOf(gid).map((u) => (u === 'me' ? Net.me : u))); const idle = [...mem].filter((u) => !W.rows.some((r) => r.uid === u)).length; const L = n ? W.rows.slice(0, n) : W.rows; const more = W.rows.length - L.length;
    return `<div class="chp27" ${at}><div class="chp27-h"><span><small>This week's challenge</small><b>${esc(W.ch[1])}</b></span><span class="t"><b>${big(W.sum)}</b><small>${W.rank ? `points · #${W.rank}` : 'points'}</small></span></div><p class="muted small">${esc(CHH[W.ch[0]] || W.ch[2])}</p>${HN.call28 ? HN.call28.steps(W.ch[0]) : ''}${HN.focus27 ? HN.focus27.line(gid) : ''}
      ${L.length ? `<ol>${L.map((r, i) => `<li><button type="button" ${n ? `data-hn="prof" data-uid="${esc(r.uid)}"` : `data-u="${esc(r.uid === Net.me ? 'me' : r.uid)}"`} class="${r.uid === Net.me ? 'me' : ''}"><i>${i + 1}</i>${SO.avatar(SO.prof(r.uid))}<span>${esc(Net.name(r.uid))}${mem.has(r.uid) ? '' : ' <small>left the guild</small>'}</span><b>${big(r.s)}</b></button></li>`).join('')}</ol>` : '<p class="muted small">Nobody here has scored yet this week.</p>'}
      <p class="muted small chp27-f">${more > 0 ? `And ${more} more. ` : ''}${W.rows.length ? `${W.rows.length} ${W.rows.length === 1 ? 'pilot' : 'pilots'} scored, ${big(W.sum)} points in all.` : ''}${idle ? ` ${idle} ${idle === 1 ? "hasn't" : "haven't"} scored yet.` : ''}</p></div>`; };
  HN.chWho27 = chWho;
  const gname = (g) => { const x = SO.gmap.get(g); return x ? `[${x.tag}] ${x.name}` : 'A guild'; };
  const pay28 = (n) => fmt(HN.turns28 && HN.turns28.on(chWeek()) ? n * 1.5 : n);
  const chCard = () => { if (HN.turns28 && HN.turns28.on() && !chOn()) return '';
    if (cardOld()) { loadCard().catch(() => {}); if (!card) return '<div class="hn-sec ch27"><h3>Weekly challenge</h3><p class="muted small">Loading…</p></div>'; }
    const k = card; const left = weekEnds(k.w) - now4(); const d = Math.floor(left / 864e5); const hh = Math.floor((left % 864e5) / 36e5);
    return `<div class="hn-sec ch27" data-ch="${k.ch[0]}"><h3>Weekly challenge · ${esc(k.ch[1])}</h3><p style="margin:0 0 8px"><b style="color:#ffd23f">How to get points:</b> ${esc(CHH[k.ch[0]] || k.ch[2])} <span class="muted small">Ends in ${d ? `${d}d ` : ''}${hh}h.</span></p>${HN.call28 ? HN.call28.steps(k.ch[0]) : ''}
      <div class="ch27-tiles"><div><b>${big(score())}</b><small>Your points</small></div><div><b>${big(k.gs)}</b><small>Guild total</small></div><div><b>${k.rank ? `#${k.rank}` : '–'}</b><small>Guild place</small></div></div>${HN.focus27 ? HN.focus27.line(S().guild) : ''}
      ${k.ch[0] === 'speed' ? `<div class="ch27-run">${k.c.run.start && Date.now() - k.c.run.start < 600000 ? `<b>Run on: ${Math.ceil((600000 - (Date.now() - k.c.run.start)) / 60000)} min left · ${k.c.run.cur | 0} floors</b>` : `<span>Best run: ${k.c.run.best | 0} floors</span><button type="button" class="hn-btn gold" data-hn="ch27run">Start a 10-minute run</button>`}</div>` : ''}
      <div class="ch27-top">${k.tot.slice(0, 5).map((x, i) => `<div class="${x.g === S().guild ? 'me' : ''}"><span>${i + 1}. ${esc(gname(x.g))}</span><b>${big(x.s)}</b></div>`).join('') || '<p class="muted small" style="margin:0">No points yet this week. Be the first!</p>'}</div>
      <p class="muted small" style="margin:6px 0 0">Score 1+ point: ${pay28(500)} Beskar and ${pay28(50)} Kyber. Top 3 guilds earn plaques, more Beskar and Kyber, crates, and 1st place gets a gold guild name for a week.</p>
      <button type="button" class="hn-btn" data-hn="ch27lb">Pilot leaderboard</button></div>`;
  };
  CL.ch27run = () => { const c = st4(); c.run.start = Date.now(); c.run.cur = 0; HN.save(); toast('Speed Run started: clear as many tower floors as you can in 10 minutes.'); try { UI.App.ui.hubMode = 'tower'; UI.App.go('home'); } catch (e) { SO.rerender(); } };
  CL.ch27lb = async () => {
    const w = chWeek(); const ch = chOf(w); const K = HN.lbKit; const rows = byPilot(await board(w), ch[0]).slice(0, 200).map((r) => ({ uid: r.uid, me: r.uid === Net.me, pts: r.s, tm: r.tm, g: r.g }));
    const t = (x) => (ch[0] === 'speed' && x.tm ? ` · ${Math.floor((x.tm | 0) / 60000)}:${String(Math.floor(((x.tm | 0) % 60000) / 1000)).padStart(2, '0')}` : '');
    const m = UI.openModal(`<div class="hn-result bp27" data-noswipe><p class="eyebrow" style="margin:0">This week's guild challenge · ${esc(ch[1])}</p><h3 style="margin:2px 0 2px">Best pilots this week</h3><p class="muted small" style="margin:0 0 10px">${esc(ch[2])}. Every point counts for the pilot's guild.</p><div class="lb-wrap">${rows.length && K ? K.board('chp', rows, (x) => x.pts, 'points', (x, pod) => (pod ? `${big(x.pts)} pts` : K.val(big(x.pts) + t(x), 'points')), 30) : '<p class="muted small">No one has scored yet.</p>'}</div><p class="muted small" style="margin:8px 0 0">Tap a pilot to see their profile.</p><div class="modal-actions"><button type="button" class="btn" data-close>Close</button></div></div>`);
    m.root.addEventListener('click', (e) => { const b = e.target.closest('[data-hn="prof"][data-uid]'); if (!b) return; e.stopPropagation(); m.close(); if (HN.openProfile) HN.openProfile(b.dataset.uid); });
  };
  const baseGuild4 = V.guild;
  V.guild = (...a) => { const html = baseGuild4(...a); try { const gid = SO.myGuildId(); if (!gid || !Net.ready || (SO.gtabNow && SO.gtabNow() !== 'home')) return html; return html + chCard(); } catch (e) { return html; } };
  // Plaques and the gold name on the guild lists.
  const baseGuilds4 = V.guilds;
  V.guilds = (...a) => { let html = baseGuilds4(...a); try { if (!card) loadCard().catch(() => {}); const box = parse27(html); const byKey = new Map(SO.G.guilds.map((g) => [`${g.name} ${g.tag}`.toLowerCase(), g]));
    box.querySelectorAll('.g-row[data-gkey]').forEach((row) => { const g = byKey.get(row.dataset.gkey); if (!g) return; const nm = row.querySelector('.nm b'); if (nm) { nm.insertAdjacentHTML('afterend', plaqueRow(g.id)); if (card && card.gold === g.id) nm.classList.add('gold27'); } });
    html = out27(box); } catch (e) { /* */ } return html; };
  HN.ch27 = { CH, CHH, CHW: () => CHW, C3, C3T, chOf, chOn: () => chOn(), now: now4, weekEnds, bump: bump4, send: sendEntry, card: () => card, chWeek, score, st4, board, result, claim, reset: () => { Object.keys(RES).forEach((k) => delete RES[k]); Object.keys(boards).forEach((k) => delete boards[k]); Object.keys(PLQ).forEach((k) => delete PLQ[k]); plqAt = 0; card = null; } };

  // ---------- stage 5: 30 guilds over the first month, and each guild's hall ----------
  // 22 more HoloNet guilds arrive in four waves from the 2.7 release (14, then 20, 25 and 30 guilds),
  // on top of the 8 that were already there. They carry requirements like real guilds, and their
  // weekly pace already moves them up and down the lists.
  const WK5 = 7 * 864e5;
  const T0 = (root.Update27 && root.Update27.at) || Date.UTC(2026, 11, 7, 6);
  const EMB = { Rebels: 0, Empire: 1, Mandalorians: 2, Jedi: 3, Sith: 4, 'Dark side': 4, Underworld: 5, Clones: 6, Republic: 6 };
  const OLD = {
    npc_sith: ['Sith', [{ t: 'league', v: 4 }, { t: 'team', side: 2, s: 51 }, { t: 'rarity', n: 8, r: 1 }], 'Legend league only. Both teams maxed, 8+ Legendaries. We raid every reset and we expect you there.'],
    npc_mando: ['Mandalorians', [{ t: 'league', v: 3 }, { t: 'team', side: 0, s: 40 }], 'This is the Way. Kyber league and a Ground team at 40+. Hit both raid fronts every day and you\'re one of us.'],
    npc_rogue: ['Rebels', [{ t: 'level', v: 20 }, { t: 'league', v: 2 }], 'Never tell us the odds. Level 20+ and Gold league. Friendly, active, big on the fleet side.'],
    npc_hutt: ['Underworld', [{ t: 'wins', v: 500 }], 'Beskar, credits and raids. In that order. 500 wins gets you in.'],
    npc_kessel: ['Underworld', [{ t: 'wins', v: 50 }], 'Fast ships, faster friends. 50 wins and you\'re in. Chill and casual, no pressure.'],
    npc_echo: ['Rebels', [], 'Cold planet, warm crew. All pilots welcome, no requirements.'],
    npc_jedi: ['Jedi', [], 'New pilots welcome! Ask anything, we\'ll help you build your first squad and learn the raid.'],
    npc_ewok: ['Rebels', [], 'Small but fierce. Cozy little guild, come chill with us. Yub nub!'],
  };
  // [id, name, tag, colour, faction, size, level, wave, banner, requirements, motto, about]
  const NEW = [
    ['crim', 'Crimson Dawn', 'CRDN', '#d81e3a', 'Underworld', 47, 8, 0, 'sith', [{ t: 'league', v: 4 }, { t: 'team', side: 0, s: 51 }, { t: 'wins', v: 2500 }], 'Top raid damage every week.', 'Top raid damage every week, no excuses. Maxed Ground team and 2,500+ wins to apply. Active daily or don\'t bother.'],
    ['inferno', 'Inferno Squad', 'INF', '#ff7a2a', 'Empire', 45, 7, 0, 'hyper', [{ t: 'league', v: 3 }, { t: 'team', side: 1, s: 50 }, { t: 'stars', n: 6 }], 'Fleet first, always.', 'Fleet first. Fleet team at Lv 50, Kyber league, 6 cards at 7★. We take the fleet raid seriously.'],
    ['wolf', 'Wolfpack 104th', 'WOLF', '#8fb8d8', 'Clones', 40, 6, 0, 'holo', [{ t: 'level', v: 25 }, { t: 'wins', v: 1000 }], 'Arena grinders. We climb together.', 'Clone players, arena grinders. Level 25+, 1,000 wins. We share squads and help each other climb.'],
    ['phoenix', 'Phoenix Squadron', 'PHX', '#ff8a5a', 'Rebels', 38, 5, 0, 'hyper', [{ t: 'level', v: 25 }, { t: 'rarity', n: 5, r: 1 }], 'Raid most days, chat whenever.', 'Level 25 and 5 Legendaries to join. Raid most days, chat whenever.'],
    ['batch', 'Bad Batch', 'BAD', '#7aa86a', 'Clones', 34, 4, 0, 'stars', [{ t: 'wins', v: 100 }], 'Odd ones welcome.', 'Odd ones welcome. 100 wins and that\'s it. We do the raid and help each other out.'],
    ['ghost', 'Ghost Crew', 'GHST', '#9ad08a', 'Rebels', 30, 3, 0, 'stars', [], 'A small family crew.', 'A small family crew. No requirements. Hop in, say hi, play at your own pace.'],
    ['night', 'Nightsisters', 'NSIS', '#7fe08a', 'Dark side', 33, 4, 1, 'sith', [{ t: 'level', v: 20 }, { t: 'rarity', n: 2, r: 1 }], 'Quiet, steady, deadly in arena.', 'Dark side mains. Level 20 and 2 Legendaries. Quiet, steady, active in arena.'],
    ['cantina', 'Cantina Crew', 'CNTN', '#ffb35a', 'Underworld', 30, 3, 1, 'dunes', [], 'Good tunes, good company.', 'Good tunes, good company. No requirements, just be nice in chat.'],
    ['yavin', 'Yavin Recruits', 'YAV', '#8fd0ff', 'Rebels', 30, 2, 1, 'stars', [], 'Everyone here is new.', 'Just started? Same. Everyone here is new, so no question is dumb.'],
    ['legion', '501st Legion', '501', '#4f8cff', 'Clones', 42, 7, 1, 'holo', [{ t: 'league', v: 3 }, { t: 'team', side: 0, s: 45 }], 'Vader\'s Fist. Kyber or better.', 'Kyber league and a Ground team at 45+. Arena every day, raid every reset.'],
    ['hunters', 'Bounty Hunters Guild', 'BHG', '#c8a25a', 'Underworld', 36, 5, 1, 'dunes', [{ t: 'wins', v: 1000 }, { t: 'rarity', n: 3, r: 1 }], 'No disintegrations.', '1,000 wins and 3 Legendaries. We hunt bosses for Beskar and split it fair.'],
    ['lothal', 'Lothal Rebels', 'LOTH', '#e8b84a', 'Rebels', 26, 3, 1, 'cloth', [{ t: 'wins', v: 50 }], 'Small cell, big heart.', '50 wins. A small cell that plays every day and helps anyone who asks.'],
    ['blacksun', 'Black Sun', 'BSUN', '#ffcf3a', 'Underworld', 44, 8, 2, 'stars', [{ t: 'league', v: 4 }, { t: 'stars', n: 8 }, { t: 'wins', v: 2000 }], 'Power, profit, Legend league.', 'Legend league, 8 cards at 7★ and 2,000 wins. We run the arena and the raid board.'],
    ['purge', 'Purge Troopers', 'PURG', '#ff5a3a', 'Empire', 39, 6, 2, 'forge', [{ t: 'league', v: 3 }, { t: 'team', side: 0, s: 45 }], 'Fast, cold and on time.', 'Kyber league and a Ground team at 45+. Raid hits in the first two days of every week.'],
    ['naboo', 'Naboo Royal Guard', 'NABO', '#7ab8ff', 'Republic', 31, 4, 2, 'jedi', [{ t: 'level', v: 22 }, { t: 'wins', v: 250 }], 'Protect the crew.', 'Level 22 and 250 wins. Friendly, organised, we plan the raid in chat.'],
    ['fulcrum', 'Fulcrum Cell', 'FLCM', '#5ad0c8', 'Rebels', 35, 5, 2, 'holo', [{ t: 'level', v: 22 }, { t: 'rate', v: 50 }], 'Quiet work, big results.', 'Level 22 and a 50%+ ranked win rate. Small talk, big hits.'],
    ['wookiee', 'Kashyyyk Clan', 'WOOK', '#a8743a', 'Rebels', 28, 4, 2, 'cloth', [{ t: 'team', side: 0, s: 30 }], 'Loud in chat, louder in raids.', 'A Ground team at 30+. Loud in chat, louder in raids.'],
    ['scarif', 'Scarif Shield', 'SCRF', '#3ac8ff', 'Empire', 37, 6, 3, 'hyper', [{ t: 'league', v: 2 }, { t: 'rarity', n: 3, r: 1 }], 'Hold the line.', 'Gold league and 3 Legendaries. Steady raiders, big on the fleet front.'],
    ['cguard', 'Coruscant Guard', 'CGRD', '#ff4a4a', 'Clones', 29, 3, 3, 'holo', [{ t: 'wins', v: 100 }], 'Keeping the peace.', '100 wins. Casual clone fans, daily raid hits, no drama.'],
    ['tusken', 'Tusken Raiders', 'TUSK', '#d8b07a', 'Underworld', 22, 2, 3, 'dunes', [{ t: 'wins', v: 50 }], 'Hrrrraaagh!', '50 wins. A tough little tribe from the dunes. Raid when you can.'],
    ['dagobah', 'Dagobah Swamp', 'DGBH', '#8ad86a', 'Jedi', 18, 2, 3, 'jedi', [], 'Small we are. Welcome you are.', 'No requirements. New pilots learn the ropes here, take your time.'],
    ['bespin', 'Cloud City', 'BSPN', '#ffa8c8', 'Rebels', 24, 2, 3, 'stars', [], 'Relaxed skies, open doors.', 'No requirements. Relaxed and friendly, play when you like.'],
  ];
  const MIN5 = { crim: 1600, blacksun: 1600, inferno: 1300, legion: 1300, purge: 1300 };
  const barracks = (n) => (n > 45 ? 3 : n > 40 ? 2 : n > 35 ? 1 : 0);
  // HoloNet pilot names for the new crews: never one already in use.
  const crewNames = (() => {
    const A = ['aiden', 'brody', 'cash', 'dax', 'ellie', 'ezra', 'flynn', 'grady', 'harlow', 'iris', 'jett', 'kira', 'lane', 'milo', 'nash', 'opal', 'piper', 'rhys', 'sloane', 'tate', 'ula', 'vera', 'wren', 'xander', 'yara', 'zane', 'arlo', 'bodhi', 'callie', 'dexter', 'emery', 'fern', 'griff', 'holden', 'indie', 'jude', 'knox', 'lola', 'mason', 'nova', 'otis', 'penny', 'remy', 'sage', 'theo', 'uriel', 'vance', 'wyatt', 'ximena', 'yosef', 'zara', 'ace', 'beau', 'cole', 'dash', 'ember', 'fox', 'gus', 'hank', 'ira', 'jace', 'koa', 'leo', 'mae', 'ned', 'ollie', 'pax', 'roy', 'skye', 'ty', 'vi', 'wade', 'zed', 'amara', 'bria', 'cyrus', 'della', 'enzo', 'freya', 'gemma', 'hugo', 'isla', 'jonas', 'kenji', 'luca', 'mira', 'niko', 'orla', 'quincy', 'raven', 'silas', 'tess', 'uma', 'veda', 'wilder', 'yuki', 'zuri'];
    const W = ['pilot', 'ace', 'blaze', 'storm', 'frost', 'nova', 'rogue', 'drift', 'spark', 'echo', 'volt', 'raid', 'wing', 'flash', 'comet', 'zap'];
    const cap = (n) => n[0].toUpperCase() + n.slice(1);
    const P = [(n, k) => `${n}${11 + (k % 87)}`, (n) => cap(n), (n, k) => `${cap(n)}${2007 + (k % 10)}`, (n, k) => `${n}.${'abcdefghjklmnprstw'[k % 18]}`, (n, k) => `${n}_${W[k % W.length]}`, (n, k) => `${W[(k * 7) % W.length]}${cap(n)}`, (n, k) => `${cap(n)}${'ABCDEFGHJKLMNPRSTW'[k % 18]}`, (n, k) => `x${n}${k % 10}x`];
    return (gid, size) => {
      const used = new Set([...(HN.BOT_NAMES_X || []), ...Object.values(Net.names || {})].map((x) => String(x).toLowerCase()));
      const r = HN.rng(7717 + [...gid].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 100000);
      const out = []; let guard = 0;
      while (out.length < size && guard++ < size * 40) { const k = Math.floor(r() * 997); const n = P[Math.floor(r() * P.length)](A[Math.floor(r() * A.length)], k); if (used.has(n.toLowerCase())) continue; used.add(n.toLowerCase()); out.push(n); }
      return out;
    };
  })();
  const waveNow = () => { if (root.__g27Wave != null) return root.__g27Wave; return Math.max(0, Math.min(3, Math.floor((Date.now() - T0) / WK5))); };
  const npcOf = (x, i) => { const [id, name, tag, color, fac, size, lvl, wave, ban, reqs, motto, desc] = x;
    return { id: `npc_${id}`, name, tag, motto, desc, color, emblem: EMB[fac] || 0, fac, mode: 'open', size, xp: Math.round(lvl * lvl * 1100 + size * 300), lvl, reqs, ban, perks: { barracks: barracks(size) }, ...(MIN5[id] ? { min: MIN5[id] } : {}), created: T0 + wave * WK5 + (i % 6) * 3600000, crewNames: crewNames(id, size) }; };
  const growNpc = () => {
    if (!HN.npcAdd || !HN.npcGuilds) return;
    HN.npcGuilds().forEach((g) => { const o = OLD[g.id]; if (o && !g.fac) { g.fac = o[0]; g.reqs = o[1]; g.desc = o[2]; g.perks = { barracks: barracks(g.size) }; } });
    const w = waveNow(); const have = new Set(HN.npcGuilds().map((g) => g.id));
    const add = NEW.map((x, i) => [x, i]).filter(([x]) => x[7] <= w && !have.has(`npc_${x[0]}`)).map(([x, i]) => npcOf(x, i));
    if (add.length) HN.npcAdd(add); else SO.setGuilds();
  };
  try { growNpc(); } catch (e) { /* */ }
  ;(root.Perf && root.Perf.idle ? root.Perf.idle.bind(root.Perf) : setInterval)(() => { try { if (NEW.some((x) => x[7] <= waveNow() && !HN.npcGuilds().some((g) => g.id === `npc_${x[0]}`))) { growNpc(); if (SO.rerender) SO.rerender(); } } catch (e) { /* */ } }, 600000);

  // ---------- the guild hall: a pop-up for any guild ----------
  // Visitors see Overview and Members; your own guild adds Chat, Raid and, for officers, Settings.
  const hashOf = (s) => [...String(s)].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) >>> 0, 7);
  const facOf = (g) => g.fac || (OLD[g.id] && OLD[g.id][0]) || ['Rebels', 'Empire', 'Mandalorians', 'Jedi', 'Sith', 'Underworld', 'Clones', 'Rebels'][(g.emblem | 0) % 8];
  function hall(g) {
    const c = /^#[0-9a-f]{6}$/i.test(g.color || '') ? g.color : '#5fd8ff';
    const r = HN.rng(hashOf(g.id) % 100000 + 11); const f = facOf(g); const k = `h${hashOf(g.id) % 9999}`;
    const T = { Rebels: ['#1c2a3a', '#0c141f', '#ff9a3a'], Empire: ['#22262c', '#0b0d10', '#ff3a3a'], Mandalorians: ['#2a2320', '#0f0b09', '#ff8a2a'], Jedi: ['#3a2f1c', '#120e08', '#ffd27a'], Sith: ['#2a0e14', '#0a0306', '#ff2a3a'], 'Dark side': ['#13261a', '#050b07', '#7fe08a'], Underworld: ['#2e1f16', '#0d0806', '#ffb35a'], Clones: ['#1e2c3c', '#0a1018', '#8fd8ff'], Republic: ['#1e2c3c', '#0a1018', '#8fd8ff'] }[f] || ['#1c2a3a', '#0c141f', c]; T[2] = c; const v = hashOf(g.id) % 3;
    let s = `<defs><linearGradient id="${k}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T[0]}"/><stop offset="1" stop-color="${T[1]}"/></linearGradient><radialGradient id="${k}l" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${T[2]}" stop-opacity=".55"/><stop offset="1" stop-color="${T[2]}" stop-opacity="0"/></radialGradient><linearGradient id="${k}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T[1]}"/><stop offset="1" stop-color="#000"/></linearGradient></defs>`;
    s += `<rect width="400" height="150" fill="url(#${k}w)"/>`;
    const floor = () => { s += `<path d="M0 112 L400 112 L400 150 L0 150Z" fill="url(#${k}f)"/>`; for (let i = 0; i <= 10; i++) s += `<path d="M${200 + (i - 5) * 22} 112 L${200 + (i - 5) * 90} 150" stroke="${T[2]}" stroke-opacity=".12" stroke-width="1"/>`; [118, 126, 138].forEach((y) => { s += `<path d="M0 ${y} H400" stroke="${T[2]}" stroke-opacity=".1"/>`; }); };
    const banner = (x, y, h) => { s += `<path d="M${x - 12} ${y} H${x + 12} V${y + h} L${x} ${y + h - 8} L${x - 12} ${y + h}Z" fill="${c}" opacity=".85"/><path d="M${x - 12} ${y} H${x + 12}" stroke="#000" stroke-opacity=".5" stroke-width="3"/><g transform="translate(${x} ${y + h * 0.42}) scale(.32)" fill="#000" fill-opacity=".55" stroke="#000" stroke-opacity=".55">${SO.EMBLEMS[(g.emblem | 0) % SO.EMBLEMS.length]}</g>`; };
    if (f === 'Rebels') {
      s += `<path d="M110 20 H290 V104 H110Z" fill="#05070d"/>`; for (let i = 0; i < 40; i++) s += `<circle cx="${112 + r() * 176}" cy="${22 + r() * 80}" r="${r() < 0.15 ? 1.1 : 0.6}" fill="#fff" opacity="${0.4 + r() * 0.6}"/>`;
      s += `<path d="M110 20 H290 V104 H110Z" fill="none" stroke="#3a4c62" stroke-width="5"/><path d="M106 104 H294" stroke="${T[2]}" stroke-width="3"/>`;
      for (let i = 0; i < 6; i++) s += `<rect x="${8 + i * 16}" y="${30 + (i % 2) * 6}" width="10" height="50" fill="#26364a" stroke="#0b121b"/><rect x="${302 + i * 16}" y="${30 + (i % 2) * 6}" width="10" height="50" fill="#26364a" stroke="#0b121b"/>`;
      const xw = (x, y, sc) => { s += `<g transform="translate(${x} ${y}) scale(${sc})" fill="#c9d2dc" stroke="#55606c" stroke-width=".8"><path d="M-30 0 L30 0 L34 3 L-30 4Z"/><path d="M-8 -2 L-22 -12 L-26 -12 L-14 -1Z M-8 5 L-22 15 L-26 15 L-14 6Z M8 -2 L22 -12 L26 -12 L14 -1Z M8 5 L22 15 L26 15 L14 6Z"/><path d="M-6 -3 Q0 -7 6 -3Z" fill="#203040"/><circle cx="-26" cy="-12" r="1.2" fill="${T[2]}"/><circle cx="26" cy="15" r="1.2" fill="${T[2]}"/></g>`; };
      [[150, 100, 1.1], [262, 104, 0.9], [205, 96, 0.7]].slice(0, 1 + v).forEach(([x, y, k2]) => xw(x + (r() - 0.5) * 30, y, k2)); if (v === 0) xw(250, 102, 0.95);
      for (let i = 0; i < 5; i++) s += `<path d="M${50 + i * 75} 0 V10" stroke="#3a4c62" stroke-width="2"/><ellipse cx="${50 + i * 75}" cy="12" rx="6" ry="3" fill="${T[2]}" opacity=".9"/><ellipse cx="${50 + i * 75}" cy="30" rx="24" ry="22" fill="url(#${k}l)"/>`;
    } else if (f === 'Empire') {
      for (let i = 0; i < 9; i++) { const x = 10 + i * 44; s += `<rect x="${x}" y="14" width="38" height="92" fill="#2b3038" stroke="#15181d" stroke-width="2"/><rect x="${x + 6}" y="22" width="26" height="14" fill="#1a1e24"/><rect x="${x + 6}" y="42" width="26" height="4" fill="${T[2]}" opacity="${0.35 + r() * 0.5}"/>`; for (let j = 0; j < 3; j++) s += `<rect x="${x + 8 + j * 8}" y="54" width="5" height="40" fill="#1a1e24"/>`; }
      s += `<path d="M0 106 H400" stroke="${T[2]}" stroke-width="2" opacity=".8"/>`; if (v === 1) banner(200, 14, 80); else { banner(130 - v * 20, 14, 70); banner(270 + v * 20, 14, 70); }
      s += `<g transform="translate(200 62)" fill="none" stroke="#9aa4b0" stroke-width="2.4"><circle r="18"/><circle r="6" fill="#9aa4b0"/>${Array.from({ length: 6 }, (_, j) => `<path d="M0 -6 V-18" transform="rotate(${j * 60})"/>`).join('')}</g>`;
    } else if (f === 'Mandalorians') {
      for (let i = 0; i < 14; i++) s += `<path d="M${i * 30} 106 L${i * 30} ${30 + r() * 20} L${i * 30 + 28} ${26 + r() * 20} L${i * 30 + 28} 106Z" fill="#241c18" stroke="#120d0a"/>`;
      s += `<path d="M150 106 V60 Q200 18 250 60 V106Z" fill="#160d08" stroke="#3a2a20" stroke-width="4"/><ellipse cx="200" cy="86" rx="44" ry="26" fill="url(#${k}l)"/><path d="M168 106 Q200 70 232 106Z" fill="${T[2]}" opacity=".85"/><path d="M182 106 Q200 82 218 106Z" fill="#ffe08a"/>`;
      s += `<path d="M266 98 H300 L296 104 H284 V110 H292 V112 H274 V110 H280 V104 H270Z" fill="#7a828c"/>`; banner(60, 18, 66); banner(340, 18, 66);
      for (let i = 0; i < 22; i++) s += `<circle cx="${170 + r() * 60}" cy="${30 + r() * 60}" r="${0.6 + r()}" fill="${T[2]}" opacity="${0.4 + r() * 0.6}"/>`;
      s += `<g transform="translate(120 74) scale(.9)"><path d="M-10 -14 Q0 -20 10 -14 V6 Q0 12 -10 6Z" fill="#c9d4de"/><path d="M-7 -6 H7 V-3 H2 V6 H-2 V-3 H-7Z" fill="#111"/></g>`;
    } else if (f === 'Jedi') {
      s += `<ellipse cx="200" cy="40" rx="200" ry="60" fill="url(#${k}l)"/>`;
      for (let i = 0; i < 7; i++) { const x = 20 + i * 60; s += `<rect x="${x}" y="10" width="18" height="96" fill="#5a4a30"/><rect x="${x - 3}" y="10" width="24" height="6" fill="#7a6640"/><rect x="${x - 3}" y="100" width="24" height="6" fill="#7a6640"/><path d="M${x + 4} 16 V100" stroke="#3a2f1c" stroke-width="2"/>`; if (i < 6) s += `<path d="M${x + 26} 106 V44 Q${x + 39} 26 ${x + 52} 44 V106Z" fill="#ffe6a8" opacity=".22"/>`; }
      banner(200, 12, 76);
    } else if (f === 'Sith' || f === 'Dark side') {
      s += `<ellipse cx="200" cy="80" rx="220" ry="70" fill="url(#${k}l)"/>`;
      for (let i = 0; i < 10 + v * 2; i++) { const x = 10 + i * (400 / (10 + v * 2)) + r() * 8; const h = 50 + r() * 50; s += `<path d="M${x} 106 L${x + 8} ${106 - h} L${x + 16} 106Z" fill="#0b0508" stroke="${T[2]}" stroke-opacity=".35"/>`; }
      s += `<path d="M180 106 L200 30 L220 106Z" fill="${T[2]}" opacity=".5"/><path d="M192 106 L200 52 L208 106Z" fill="#fff" opacity=".35"/>`; banner(110, 14, 64); banner(290, 14, 64);
    } else if (f === 'Underworld') {
      for (let i = 0; i < 5; i++) { const x = 20 + i * 76; s += `<path d="M${x} 106 V54 Q${x + 30} 22 ${x + 60} 54 V106Z" fill="#170f0a" stroke="#4a3426" stroke-width="3"/><circle cx="${x + 30}" cy="62" r="4" fill="${T[2]}"/><ellipse cx="${x + 30}" cy="66" rx="22" ry="18" fill="url(#${k}l)"/>`; }
      if (v === 0) { s += `<path d="M120 112 Q200 92 280 112Z" fill="#3a2418"/><rect x="150" y="96" width="100" height="8" rx="3" fill="#5a3a26"/>`; for (let i = 0; i < 4; i++) s += `<circle cx="${170 + i * 20}" cy="92" r="3.5" fill="#8a7a6a"/><rect x="${167 + i * 20}" y="95" width="6" height="10" fill="#4a3a2a"/>`; }
      else if (v === 1) { s += `<path d="M150 112 V100 H250 V112Z" fill="#3a2418"/><path d="M160 100 V92 H240 V100Z" fill="#4a3022"/><path d="M186 92 V70 Q200 60 214 70 V92Z" fill="#5a3a26" stroke="${c}" stroke-opacity=".6"/>`; }
      else { s += `<rect x="168" y="70" width="64" height="40" rx="4" fill="#3a3028" stroke="#6a5a48" stroke-width="2"/><circle cx="200" cy="90" r="12" fill="none" stroke="${c}" stroke-width="3"/>${Array.from({ length: 4 }, (_, j) => `<path d="M200 90 L200 80" stroke="${c}" stroke-width="2" transform="rotate(${j * 90} 200 90)"/>`).join('')}<rect x="120" y="96" width="30" height="14" fill="#4a3a2a"/><rect x="250" y="96" width="30" height="14" fill="#4a3a2a"/>`; }
      banner(10, 4, 40); banner(390, 4, 40);
    } else {
      s += `<rect x="0" y="10" width="400" height="96" fill="#e6eef6" opacity=".08"/>`;
      const nw = 4 + v; for (let i = 0; i < nw; i++) { const x = 400 / nw * (i + 0.5); s += `<circle cx="${x}" cy="56" r="${26 - v * 3}" fill="#0a1a2a" stroke="#cfdbe6" stroke-width="5"/>`; for (let j = 0; j < 6; j++) { const y = 36 + r() * 36; s += `<path d="M${x - 16 + r() * 30} ${y} l-3 8" stroke="#8fd8ff" stroke-opacity=".6"/>`; } }
      s += `<path d="M0 98 H400" stroke="${T[2]}" stroke-width="3" opacity=".6"/>`; banner(400 / nw, 8, 50); banner(400 - 400 / nw, 8, 50);
      s += `<g transform="translate(200 98)" fill="#e6eef6"><path d="M-8 -14 Q0 -20 8 -14 V2 H-8Z"/><path d="M-6 -8 H6 L4 -4 H-4Z" fill="#111"/></g>`;
    }
    floor();
    s += `<g transform="translate(200 131) scale(.62 .2)" fill="${c}" fill-opacity=".28" stroke="${c}" stroke-opacity=".4">${SO.EMBLEMS[(g.emblem | 0) % SO.EMBLEMS.length]}</g>`;
    s += `<rect width="400" height="150" fill="none" stroke="${c}" stroke-opacity=".6" stroke-width="3"/>`;
    return `<svg class="hall27" viewBox="0 0 400 150" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(g.name)} guild hall">${s}</svg>`;
  }
  const roleRank = (u, gid) => { const r = SO.roleOf(u, gid); return r === 'leader' ? 0 : r === 'co' ? 1 : r === 'elder' ? 2 : 3; };
  // The hall's pieces (Overview, Members, Feats, the join button), shared by the hall pop-up and the guild screen.
  function hallParts(gid) {
    const g = SO.guildOf(gid) || SO.G.guilds.find((x) => x.id === gid) || SO.gmap.get(gid);
    if (!g) return null;
    const mine = SO.myGuildId() === gid; const role = mine ? SO.roleOf('me', gid) : '';
    const officer = role === 'leader' || role === 'co';
    const lv = SO.guildLevel(gid); const n = SO.sizeOf(gid); const max = SO.maxMembers(gid);
    const mem = () => SO.membersOf(gid).map((u) => ({ u, p: SO.prof(u), r: roleRank(u, gid), w: SO.weekPoints(u) | 0 }));
    let p = null; try { p = me(); } catch (e) { /* */ }
    const R = reqsOf(g);
    const join = () => {
      if (mine || S().guild) return '';
      if ((g.bl || []).includes(Net.me)) return '';
      if (n >= max) return '<button type="button" class="btn" disabled>Full</button>';
      const mode = SO.modeOf(g);
      if (mode === 'invite') return '<button type="button" class="btn" disabled>Invite only</button>';
      return `<button type="button" class="btn btn-primary" data-h="join">${mode === 'request' ? 'Request to join' : 'Join'}</button>`;
    };
    const over = () => {
      const top = mem().sort((a, b) => b.w - a.w).slice(0, 3);
      const founded = g.created ? new Date(typeof g.created === 'number' ? g.created : (g.created.seconds || 0) * 1000) : null;
      return `<div class="h27-stats"><div><b>${lv.lv}</b><span>Level</span></div><div><b>${n}/${max}</b><span>Members</span></div><div><b>${fmt(Math.max(g.xp || 0, lv.xp || 0))}</b><span>Guild XP</span></div><div><b>${esc(SO.MODES[SO.modeOf(g)] || 'Open')}</b><span>Joining</span></div></div>
        <h4 class="h27-h">Requirements</h4><div class="r27s">${p && !mine ? chips(g, p) : R.length ? R.map((q) => `<span class="r27">${esc(TYPES[q.t].text(q))}</span>`).join('') : '<span class="r27 none">No requirements</span>'}</div>
        ${g.desc ? `<div class="h27-aboutc"><span>About us</span><p>${esc(g.desc)}</p></div>` : mine && officer ? '<div class="h27-aboutc empty"><span>About us</span><p>No description yet. Add one in Settings › About us so pilots know what your guild is about.</p></div>' : ''}
        ${PLQ[gid] && PLQ[gid][0] + PLQ[gid][1] + PLQ[gid][2] ? `<h4 class="h27-h">Plaques</h4><div class="h27-plq">${plaqueRow(gid)}</div>` : ''}
        <h4 class="h27-h">Wall of the week <small class="h27-sub">Guild points: arena, raids and duels</small></h4><div class="h27-wall">${top.map((x, i) => `<button type="button" class="h27-pic p${i + 1}" data-u="${esc(x.u === Net.me ? 'me' : x.u)}">${SO.avatar(x.p, 'md')}<b>${esc(Net.name(x.u))}</b><small>${['1st', '2nd', '3rd'][i]} · ${fmt(x.w)} guild pts</small></button>`).join('') || '<p class="muted small">No points yet this week.</p>'}</div>
        ${founded && !isNaN(founded) ? `<p class="muted small" style="margin:8px 0 0">Founded ${founded.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</p>` : ''}`;
    };
    const members = () => `${rankBar(gid)}<div class="h27-mem">${mem().map((x) => ({ ...x, s: power27(gid, x.u) })).sort((a, b) => b.s - a.s || b.p.rating - a.p.rating).slice(0, 50).map((x) => { const d = HN.divOf(x.p.rating); const cr = crOf(gid, x.u === 'me' ? Net.me : x.u); return `<button type="button" class="h27-row" data-u="${esc(x.u === Net.me ? 'me' : x.u)}">${SO.avatar(x.p)}<span class="nm"><b>${x.r < 3 ? `<i class="h27-role">${['LEADER', 'CO-LEADER', 'ELDER'][x.r]}</i> ` : ''}${cr ? `${tag27(cr, '')} ` : ''}${esc(Net.name(x.u))}</b><small>${esc(d.name)} · ${fmt(x.p.rating)}</small></span><span class="pts">${fmt(x.w)}<small>guild pts</small></span></button>`; }).join('') || '<p class="muted small">No members to show right now.</p>'}</div>`;
    // Feats: the guild's accolades, worked out from what every player can already see.
    const feats = () => {
      const M = mem(); const P = PLQ[gid] || [0, 0, 0];
      const legend = M.filter((x) => HN.divOf(x.p.rating).league === 'legend').length;
      const kyber = M.filter((x) => ['kyber', 'legend'].includes(HN.divOf(x.p.rating).league)).length;
      const badges = M.reduce((a, x) => a + (x.p.nb | 0), 0);
      const pts = M.reduce((a, x) => a + x.w, 0);
      const best = M.slice().sort((a, b) => b.p.rating - a.p.rating)[0];
      let rt = null; try { rt = SO.graidTotals(gid); } catch (e) { /* */ }
      const cr = g.created ? (typeof g.created === 'number' ? g.created : (g.created.seconds || 0) * 1000) : 0;
      const days = cr ? Math.max(0, Math.floor((Date.now() - cr) / 864e5)) : 0;
      const pct = (f) => (rt && rt[f] && rt[f].pool ? Math.min(100, Math.round((rt[f].dealt / rt[f].pool) * 100)) : 0);
      const F = [
        ['crown', 'Challenge Champions', 'Won a weekly guild challenge', P[0] > 0, P[0] ? `${P[0]}× 1st` : ''],
        ['medal', 'On the Podium', 'Finished top 3 in a weekly challenge', P[0] + P[1] + P[2] > 0, P[0] + P[1] + P[2] ? `${P[0] + P[1] + P[2]} plaques` : ''],
        ['raid', 'Raid Breakers', 'Beat both fronts of this week\'s guild raid', !!(rt && rt.fallen), rt ? `${pct('ground')}% / ${pct('fleet')}%` : ''],
        ['legend', 'Hall of Legends', '5 or more pilots in Legend league', legend >= 5, `${legend} Legend`],
        ['kyber', 'Kyber Core', '15 or more pilots in Kyber league or higher', kyber >= 15, `${kyber} Kyber+`],
        ['house', 'Full House', '40 or more members', M.length >= 40, `${M.length} members`],
        ['star', 'Max Level', 'Reached guild level 10', lv.lv >= 10, `Level ${lv.lv}`],
        ['badge', 'Decorated', 'Members hold 300+ badges between them', badges >= 300, `${fmt(badges)} badges`],
        ['bolt', 'Busy Week', '10,000+ guild points this week', pts >= 10000, `${fmt(pts)} pts`],
        ['clock', 'Veterans', 'Guild is 60 days old', days >= 60, cr ? `${days} days` : ''],
      ];
      const ICON = { crown: 'M4 17 L6 8 L10 12 L12 6 L14 12 L18 8 L20 17Z', medal: 'M12 9 a5 5 0 1 0 0.01 0Z M8 2 L11 8 M16 2 L13 8', raid: 'M12 3 L20 7 V13 C20 17 16 20 12 21 C8 20 4 17 4 13 V7Z', legend: 'M12 3 L14.5 9 L21 9.5 L16 13.5 L17.5 20 L12 16.5 L6.5 20 L8 13.5 L3 9.5 L9.5 9Z', kyber: 'M12 2 L17 9 L12 22 L7 9Z', house: 'M3 11 L12 4 L21 11 V20 H3Z', star: 'M12 4 L13.8 9.6 H19.6 L14.9 13 L16.7 18.6 L12 15.2 L7.3 18.6 L9.1 13 L4.4 9.6 H10.2Z', badge: 'M12 3 L19 6 V12 C19 16 16 19 12 21 C8 19 5 16 5 12 V6Z', bolt: 'M13 2 L5 13 H11 L10 22 L19 10 H13Z', clock: 'M12 3 a9 9 0 1 0 0.01 0Z M12 7 V12 L15 14' };
      feats.list = F; const got = F.filter((f) => f[3]).length;
      return `<div class="h27-fhead"><b>${got}</b><span>of ${F.length} guild feats</span></div>
        ${best ? `<p class="muted small" style="margin:0 0 8px">Top pilot: <b>${esc(Net.name(best.u))}</b> · ${esc(HN.divOf(best.p.rating).name)} · ${fmt(best.p.rating)}</p>` : ''}
        <div class="h27-feats">${F.slice().sort((a, b) => b[3] - a[3]).map(([ic, nm, d, ok, v]) => `<div class="h27-feat ${ok ? 'ok' : ''}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[ic]}" fill="${ok && ic !== 'clock' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg><span><b>${esc(nm)}</b><small>${esc(d)}</small></span>${v ? `<i>${esc(v)}</i>` : ''}</div>`).join('')}</div>`;
    };
    return { g, mine, officer, over, members, feats, join };
  }
  function openHall(gid, tab) {
    // Your own guild: its hall is the guild screen itself.
    if (SO.myGuildId() === gid && Net.ready) { SO.setGtab(tab === 'feats' ? 'feats' : 'home'); HN.ui.go('guild'); return; }
    const HP = hallParts(gid); if (!HP) return;
    const { g, mine, officer, over, members, feats, join } = HP;
    let t = tab || 'over';
    if (t === 'ch' && !chOn()) t = 'over'; const TABS5 = [['over', 'Overview'], ...(chOn() ? [['ch', 'Challenge']] : []), ['mem', 'Members'], ['feats', 'Feats']].concat(mine ? [['chat', 'Chat'], ['raid', 'Raid']] : []).concat(mine && officer ? [['set', 'Settings']] : []);
    const body = () => (t === 'ch' ? chPart(gid) : t === 'mem' ? members() : t === 'feats' ? feats() : over());
    const m = UI.openModal(`<div class="h27" style="--gc:${esc(g.color || '#5fd8ff')}" data-noswipe>
      <button type="button" class="pf-x" data-x aria-label="Close">✕</button>
      <div class="h27-hero">${hall(g)}</div><div class="h27-id">${SO.emblem(g, 54)}<div><p class="eyebrow">${mine ? 'Your guild' : 'Guild hall'}</p><h2 style="color:${esc(g.color || '#5fd8ff')}">[${esc(g.tag)}] ${esc(g.name)}</h2><p class="h27-motto">${esc(g.motto || '')}</p></div></div>
      <div class="h27-tabs" role="tablist">${TABS5.map(([k, nm]) => `<button type="button" role="tab" data-t="${k}" class="${k === t ? 'on' : ''}" aria-selected="${k === t}">${nm}</button>`).join('')}</div>
      <div class="h27-body">${body()}</div>
      <div class="modal-actions">${join()}<button type="button" class="btn" data-x>Close</button></div></div>`);
    if (!PLQ[gid] && !plqAt) plaques().catch(() => {});
    m.root.addEventListener('click', (e) => {
      const tb = e.target.closest('[data-t]');
      if (tb) {
        const k = tb.dataset.t;
        if (k === 'chat' || k === 'raid' || k === 'set') { m.close(); SO.setGtab(k === 'set' ? 'members' : k); HN.ui.go('guild'); return; }
        t = k; m.root.querySelectorAll('.h27-tabs [data-t]').forEach((x) => { const on = x.dataset.t === t; x.classList.toggle('on', on); x.setAttribute('aria-selected', on); });
        m.root.querySelector('.h27-body').innerHTML = body(); return;
      }
      const u = e.target.closest('[data-u]'); if (u) { m.close(); if (HN.openProfile) HN.openProfile(u.dataset.u); return; }
      const j = e.target.closest('[data-h="join"]'); if (j) { m.close(); const fake = document.createElement('button'); fake.dataset.id = gid; CL.gjoin(fake, () => { if (SO.rerender) SO.rerender(); }); return; }
      if (e.target.closest('[data-x]')) m.close();
    });
  }
  HN.openHall = openHall;
  // From the challenge board, a guild opens on who scored those points.
  const hallTab = () => (document.querySelector('.lbg27 .on[data-lbg27="ch"]') && !document.querySelector('.modal-backdrop') ? 'ch' : undefined);
  CL.g27hall = (b) => openHall(b.dataset.id, hallTab());
  // The leaderboard's guild peek becomes the hall too.
  CL.gpeek = (b) => openHall(b.dataset.id, hallTab());
  // Finder rows: tap a guild's name to look around its hall.
  const baseGuilds5 = V.guilds;
  V.guilds = (...a) => { let html = baseGuilds5(...a); try { const box = parse27(html); const byKey = new Map(SO.G.guilds.map((g) => [`${g.name} ${g.tag}`.toLowerCase(), g]));
    box.querySelectorAll('.g-row[data-gkey]').forEach((row) => { const g = byKey.get(row.dataset.gkey); const nm = row.querySelector('.nm'); if (!g || !nm) return; nm.setAttribute('data-hn', 'g27hall'); nm.setAttribute('data-id', g.id); nm.setAttribute('role', 'button'); nm.setAttribute('tabindex', '0'); nm.classList.add('h27-tap'); nm.insertAdjacentHTML('beforeend', '<small class="h27-look">View guild hall ›</small>'); });
    html = out27(box); } catch (e) { /* */ } return html; };
  // Your own guild: a hall button on the Home tab.
  const baseGuild5 = V.guild;
  V.guild = (...a) => { const html = baseGuild5(...a); try { const gid = SO.myGuildId(); if (!gid || (SO.gtabNow && SO.gtabNow() !== 'home')) return html; return html.replace(/(<div class="g-tabs"[\s\S]*?<\/div>)/, `$1<button type="button" class="h27-hallbtn" data-hn="g27hall" data-id="${esc(gid)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10 L12 4 L21 10 M5 10 V19 M9.5 10 V19 M14.5 10 V19 M19 10 V19 M3 20 H21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>Guild hall</button>`); } catch (e) { return html; } };
  HN.g27hall = { hall, NEW, waveNow, growNpc };

  // ---------- styles ----------
  const css = document.createElement('style');
  css.textContent = `.r27s{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}.r27{display:inline-flex;align-items:center;gap:3px;font-size:11.5px;line-height:1;padding:3px 7px 3px 5px;border-radius:999px;border:1px solid #2a3c62;color:#a9bbd8;white-space:nowrap}
.r27 svg{width:11px;height:11px}.r27.ok{color:#3bd16f;border-color:#1f6a3a;background:#0e2a18}.r27.no{color:#ff8a8a;border-color:#6a2a2a;background:#2a0e12}.r27.none{color:#8fe8ff}
.r27-pre{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}.r27-list{display:grid;gap:8px}.r27-row{display:grid;grid-template-columns:minmax(0,1fr) auto auto auto;gap:8px;align-items:center}
.r27-f{display:flex;gap:6px;flex-wrap:wrap}.r27-sel{width:auto;min-height:36px}.r27-add{margin-top:8px}.r27-save{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}
.k27-chips{display:flex;flex-wrap:wrap;gap:6px}.k27-custom{display:flex;gap:6px;align-items:center;margin-top:8px}.k27-custom[hidden]{display:none}.k27-own{margin-top:8px;width:100%}
.ap27-fit{position:relative;height:18px;border-radius:999px;background:#0a1430;border:1px solid #2a3c62;overflow:hidden}.ap27-fit i{position:absolute;inset:0 auto 0 0;border-radius:999px}.ap27-fit span{position:relative;display:block;text-align:center;font-size:11.5px;line-height:16px;font-weight:700;color:#eef4ff;text-shadow:0 1px 2px #000}
.ap27-log{max-height:46vh;overflow:auto;display:grid;gap:6px;margin:0 0 8px;padding:8px;border:1px solid #2a3c62;border-radius:10px;background:#0a1430}.ap27-m{margin:0;font-size:14px}.ap27-say{display:flex;gap:8px;align-items:center}.ap27-say input{flex:1;min-width:0}.ap27-log{min-height:110px}.ap27-m b{margin-right:6px;color:#8fe8ff}.ap27-m.me b{color:#ffd23f}
.ap27-row{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:center;padding:8px 0;border-top:1px solid #1a2c52}.ap27-body{display:grid;gap:4px}.ap27-act{display:flex;gap:6px;flex-wrap:wrap}.ap27-set{display:grid;gap:8px;margin:10px 0 0}
.rk27{font-weight:800;letter-spacing:.04em}.ti27{font-weight:700;font-size:.9em}
.tac27{margin:0 0 8px;padding:8px 11px;border-left:3px solid #ffd23f;background:#ffd23f14;border-radius:0 9px 9px 0;overflow-wrap:anywhere}.tac27 b{color:#ffd23f}.ch27-tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:0 0 8px}.ch27-tiles div{background:#0a1430;border:1px solid #2a3c62;border-radius:10px;padding:8px;text-align:center}.ch27-tiles b{display:block;font-size:20px}.ch27-tiles small{color:#a9bbd8}
.ch27-top{display:grid;gap:4px;margin:6px 0}.ch27-top div{display:flex;justify-content:space-between;gap:8px;padding:5px 8px;border-radius:8px;background:#0a1430}.ch27-top div.me{outline:1px solid #ffd23f}.ch27-run{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin:0 0 8px}
.ch27-lb{display:grid;gap:4px;max-height:56vh;overflow:auto}.ch27-lb button{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:8px;align-items:center;text-align:left;background:#0a1430;border:1px solid #2a3c62;border-radius:10px;padding:7px 10px;color:#eef4ff;cursor:pointer;font:inherit}.ch27-lb button.me{border-color:#ffd23f}.ch27-lb small{display:block;color:#a9bbd8;font-size:11.5px}
.plq27{display:inline-flex;gap:3px;margin-left:6px;vertical-align:middle}.plq27 span{display:inline-flex;align-items:center}.plq27 svg{width:16px;height:16px}.plq27 b{font-size:10px;color:#a9bbd8}.gold27{color:#ffd23f!important;text-shadow:0 0 8px rgba(255,210,63,.5)}
.h27{display:grid;gap:10px;position:relative}.h27-hero{position:relative;border-radius:14px;overflow:hidden;border:1px solid var(--gc)}.hall27{display:block;width:100%;height:auto;aspect-ratio:400/150;max-height:32vh}
.h27-id{display:flex;gap:10px;align-items:center;min-width:0}.h27-id h2{margin:0;font-family:var(--font-display);letter-spacing:.05em;font-size:clamp(16px,4.4vw,22px);overflow-wrap:break-word}.h27-id .eyebrow{margin:0;color:#e8f6ff}.h27-motto{margin:2px 0 0;color:#d8e8f4;font-size:13px}
.h27-tabs{display:flex;gap:4px;padding:4px;border-radius:12px;background:#0a1430;border:1px solid #2a3c62;overflow-x:auto}.h27-tabs button{flex:1 0 auto;min-height:40px;padding:6px 10px;border:0;border-radius:9px;background:transparent;color:#9fc4d8;font:inherit;font-weight:700;font-size:13px;cursor:pointer;white-space:nowrap}.h27-tabs button.on{background:var(--gc);color:#000}.h27 .pf-x{z-index:2}.h27-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}.h27-stats div{background:#0a1430;border:1px solid #2a3c62;border-radius:10px;padding:7px 4px;text-align:center;display:grid}.h27-stats b{font-size:15px;overflow-wrap:break-word}.h27-stats span{font-size:11px;color:#9fc4d8}
.h27-about{margin:10px 0 0;font-size:14px;line-height:1.45}.h27-h{margin:12px 0 6px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#8fe8ff}.h27-plq .plq27{margin:0}.h27-plq .plq27 svg{width:24px;height:24px}
.h27-wall{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.h27-pic{display:grid;justify-items:center;gap:3px;padding:8px 4px;border-radius:12px;background:#0a1430;border:1px solid #2a3c62;color:inherit;font:inherit;cursor:pointer;min-width:0}.h27-pic b{font-size:13px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.h27-pic small{font-size:11px;color:#9fc4d8}.h27-pic.p1{border-color:#ffd23f}.h27-pic.p2{border-color:#8fe8ff}.h27-pic.p3{border-color:#c8d4de}
.h27-mem{display:grid;gap:5px;max-height:48vh;overflow:auto}.h27-row{display:flex;gap:9px;align-items:center;text-align:left;padding:6px 8px;border-radius:10px;background:#0a1430;border:1px solid #1a2c52;color:inherit;font:inherit;cursor:pointer;min-height:44px}.h27-row .nm{flex:1;display:grid;min-width:0}.h27-row .nm b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.h27-row .nm small{color:#9fc4d8;font-size:12px}.h27-row .pts{display:grid;text-align:right;font-weight:700}.h27-row .pts small{font-size:10px;color:#9fc4d8;font-weight:400}.h27-role{font-style:normal;font-size:9.5px;letter-spacing:.08em;padding:1px 5px;border-radius:5px;background:var(--gc);color:#000;vertical-align:middle}
.h27-tap{cursor:pointer}.h27-look{color:#8fe8ff!important;font-size:11.5px}.h27-hallbtn{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;margin:8px 0;padding:9px;border-radius:12px;border:1px solid #2a3c62;background:#0a1430;color:#8fe8ff;font:inherit;font-weight:700;cursor:pointer;min-height:44px}.h27-hallbtn svg{width:18px;height:18px}
.h27-fhead{display:flex;align-items:baseline;gap:8px;margin:0 0 6px}.h27-fhead b{font-size:26px;color:var(--gc)}.h27-fhead span{color:#9fc4d8}
.h27-feats{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:6px}.h27-feat{display:grid;grid-template-columns:30px minmax(0,1fr) auto;gap:8px;align-items:center;padding:8px;border-radius:10px;background:#0a1430;border:1px solid #1a2c52;color:#5a6c8a}.h27-feat svg{width:26px;height:26px}.h27-feat span{display:grid;min-width:0}.h27-feat b{color:#8a9ab8;font-size:13.5px}.h27-feat small{font-size:11.5px;color:#6a7a98}.h27-feat i{font-style:normal;font-size:11px;font-weight:700;white-space:nowrap}
.h27-feat.ok{color:var(--gc);border-color:var(--gc);background:linear-gradient(90deg,rgba(255,255,255,.06),#0a1430)}.h27-feat.ok b{color:#fff}.h27-feat.ok small{color:#b8cce0}
@media (max-width:420px){.h27-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:520px){.ap27-row{grid-template-columns:minmax(0,1fr)}.r27-row{grid-template-columns:minmax(0,1fr) auto auto}.r27-row .r27-f{grid-column:1/-1;order:3}}`;
  document.head.appendChild(css);
  HN.g27 = { TYPES, PRESETS, me, meets, reqsOf, clean };
  // ---------- 2.7: @mentions in guild chat ----------
  // Type @ and the names of your guild pop up as you type (every match, with rank and avatar, so three Bobs are easy
  // to tell apart); pick one and it's filled in. @everyone pings the whole guild, but only for the ranks the leader
  // allows in Settings. Mentioned players get a ping and the message is highlighted for them.
  const myTag = () => { try { const t = S().prof && S().prof.tag; if (t) return String(t); } catch (e) { /* */ } return String(Net.name(Net.me) || '').replace(/\s*\(you\)$/, ''); };
  const PINGS = [['all', 'Everyone'], ['elder', 'Elders, co-leader and leader'], ['co', 'Co-leader and leader'], ['lead', 'Leader only'], ['custom', 'Leader + custom list']];
  const canPingAll = (uid, gid) => { const g = SO.gmap.get(gid) || {}; const r = SO.roleOf(uid, gid); if (r === 'leader') return true; const p = g.pingPerm || 'co';
    return p === 'all' || (p === 'elder' && r !== 'member') || (p === 'co' && r === 'co') || (p === 'custom' && (g.pingWho || []).includes(uid)) || (HN.permX ? HN.permX(uid, gid, 'ping') : false); };
  HN.canPingAll = canPingAll;
  let picks = []; let acList = []; let acIdx = 0; let acAt = -1;
  const acBox = (f) => { let b = f.querySelector('.mn27-ac'); if (!b) { b = document.createElement('div'); b.className = 'mn27-ac'; b.setAttribute('role', 'listbox'); f.appendChild(b); } return b; };
  const acHide = () => { document.querySelectorAll('.mn27-ac').forEach((b) => b.remove()); acList = []; acAt = -1; };
  const RKN = { leader: 'Leader', co: 'Co-leader', elder: 'Elder', member: 'Member' };
  const acOptions = (q) => { const gid = SO.myGuildId(); if (!gid) return []; const ql = q.toLowerCase();
    let out = SO.membersOf(gid).filter((u) => u && u !== Net.me && u !== 'me').map((u) => ({ uid: u, name: Net.name(u) || '' })).filter((o) => o.name && o.name.toLowerCase().includes(ql));
    out.sort((a, b) => (a.name.toLowerCase().startsWith(ql) ? 0 : 1) - (b.name.toLowerCase().startsWith(ql) ? 0 : 1) || a.name.localeCompare(b.name));
    out = out.slice(0, 8); if (['everyone', 'all', 'everything'].some((w) => w.startsWith(ql)) && canPingAll(Net.me, gid)) out.unshift({ uid: '*', name: 'everyone' }); return out; };
  const acDraw = (inp) => { const f = inp.closest('.g-say'); if (!f) return; const gid = SO.myGuildId(); if (!acList.length) { acHide(); return; } const b = acBox(f);
    b.innerHTML = acList.map((o, i) => `<button type="button" class="mn27-o ${i === acIdx ? 'on' : ''}" data-mn27="${i}" role="option" aria-selected="${i === acIdx}">${o.uid === '*' ? '<span class="mn27-all">@</span><span class="mn27-nm"><b>@everyone</b><small>Pings the whole guild</small></span>'
      : `${(() => { try { return SO.avatar(SO.prof(o.uid), 'sm'); } catch (e) { return ''; } })()}<span class="mn27-nm"><b>${esc(o.name)}</b><small>${RKN[SO.roleOf(o.uid, gid)] || 'Member'}${(() => { const a = (Net.arena || []).find((x) => x.uid === o.uid); return a && a.rating ? ` · ${fmt(a.rating | 0)} rating` : ''; })()}</small></span>`}</button>`).join(''); };
  const acRead = (inp) => { const v = inp.value.slice(0, inp.selectionStart == null ? inp.value.length : inp.selectionStart); const m = v.match(/(^|\s)@([^@\n]{0,20})$/); if (!m || /\s{2}/.test(m[2])) return null; return { q: m[2], at: v.length - m[2].length - 1 }; };
  const acPick = (inp, o) => { if (!o || acAt < 0) return; const end = inp.selectionStart == null ? inp.value.length : inp.selectionStart; const ins = `@${o.name} `;
    inp.value = (inp.value.slice(0, acAt) + ins + inp.value.slice(end)).slice(0, 500); if (o.uid !== '*') picks.push({ uid: o.uid, name: o.name }); const c = Math.min(140, acAt + ins.length); try { inp.setSelectionRange(c, c); } catch (e) { /* */ } acHide(); inp.focus(); };
  document.addEventListener('input', (e) => { const inp = e.target.closest && e.target.closest('.g-say [data-chat]'); if (!inp) return; if (!inp.value) picks = []; const r = acRead(inp); if (!r) return acHide();
    acList = acOptions(r.q.trim()); acIdx = 0; acAt = r.at; acDraw(inp); });
  document.addEventListener('keydown', (e) => { const inp = e.target.closest && e.target.closest('.g-say [data-chat]'); if (!inp || !acList.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); acIdx = (acIdx + (e.key === 'ArrowDown' ? 1 : -1) + acList.length) % acList.length; acDraw(inp); }
    else if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); acPick(inp, acList[acIdx]); }
    else if (e.key === 'Escape') acHide(); }, true);
  document.addEventListener('mousedown', (e) => { if (e.target.closest && e.target.closest('[data-mn27]')) e.preventDefault(); }, true);
  document.addEventListener('click', (e) => { const o = e.target.closest && e.target.closest('[data-mn27]'); if (o) { const inp = o.closest('.g-say').querySelector('[data-chat]'); acPick(inp, acList[+o.dataset.mn27]); return; }
    if (!(e.target.closest && e.target.closest('.g-say'))) acHide(); });
  // On send: work out who was mentioned (picked names, or a typed name that matches exactly one member).
  document.addEventListener('submit', (e) => { const f = e.target.closest && e.target.closest('.g-say'); if (!f) return; const inp = f.querySelector('[data-chat]'); const t = (inp.value || '').trim(); const gid = SO.myGuildId(); if (!t || !gid) return;
    acHide(); const all = /(^|\s)@(everyone|all|everything)\b/i.test(t);
    if (all && !canPingAll(Net.me, gid)) { e.preventDefault(); e.stopImmediatePropagation(); toast("Your rank can't ping everyone in this guild."); return; }
    const uids = new Set(picks.filter((p) => t.includes(`@${p.name}`)).map((p) => p.uid));
    const mem = SO.membersOf(gid).filter((u) => u && u !== Net.me && u !== 'me'); const byName = {}; mem.forEach((u) => { const n = Net.name(u); if (n) (byName[n] = byName[n] || []).push(u); });
    Object.keys(byName).forEach((n) => { if (byName[n].length === 1 && t.includes(`@${n}`) && !picks.some((p) => p.name === n)) uids.add(byName[n][0]); });
    picks = [];
    if (!uids.size && !all) return;
    e.preventDefault(); e.stopImmediatePropagation(); inp.value = '';
    SO.sayLine(t, false, false, null, { m: [...uids].slice(0, 10), ...(all ? { e: 1 } : {}) }).then(() => setTimeout(() => { SO.rerender(); const i2 = document.querySelector('[data-chat]'); if (i2) i2.focus(); const c = document.querySelector('.g-chat'); if (c) c.scrollTop = c.scrollHeight; }, 300));
  }, true);
  // Pings: when someone mentions you (or pings everyone), you get a toast, and the message is highlighted.
  let seenPing = 0; try { seenPing = +localStorage.getItem('swcg-g27ping') || 0; } catch (e) { /* */ } if (!seenPing) { seenPing = Date.now(); try { localStorage.setItem('swcg-g27ping', String(seenPing)); } catch (e) { /* */ } }
  const pingCheck = () => { try { const gid = SO.myGuildId(); if (!gid || !SO.G || !SO.G.chat) return; let best = null;
    SO.G.chat.forEach((c) => { if (c.uid === Net.me || c.g !== gid) return; (c.msgs || []).forEach((l) => { if ((+l.ts || 0) > seenPing && !l.s && (l.e || (Array.isArray(l.m) && l.m.includes(Net.me)))) if (!best || l.ts > best.l.ts) best = { uid: c.uid, l }; }); });
    if (!best) return; seenPing = best.l.ts; try { localStorage.setItem('swcg-g27ping', String(seenPing)); } catch (e) { /* */ }
    const inChat = root.App && root.App.current === 'holonet' && SO.gtabNow && SO.gtabNow() === 'chat';
    if (!inChat || document.visibilityState === 'hidden') toast(`📣 ${Net.name(best.uid)} ${best.l.e ? 'pinged everyone' : 'mentioned you'} in guild chat: “${String(best.l.t).slice(0, 60)}”`);
    if (document.visibilityState === 'hidden' || !document.hasFocus() || !inChat) HN.nameNow(best.uid).then((nm) => HN.notify27(`${nm} ${best.l.e ? 'pinged everyone' : 'mentioned you'}`, String(best.l.t).slice(0, 120)));
    try { if (root.Audio26 && root.Audio26.ping) root.Audio26.ping(); } catch (e) { /* */ } } catch (e) { /* */ } };
  ;(root.Perf && root.Perf.idle ? root.Perf.idle(pingCheck, 2500, true) : setInterval(pingCheck, 2500));
  // Highlight @names in the chat, and the whole message when it pings you.
  const mentionView = (html, gid) => { const names = SO.membersOf(gid).map((u) => (u === 'me' || u === Net.me ? myTag() : Net.name(u))).filter(Boolean); names.push('everyone', 'everything', 'all');
    const uniq = [...new Set(names.map((n) => esc(n)))].sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (!uniq.length) return html; const re = new RegExp(`@(${uniq.join('|')})(?![\\w])`, 'g'); const mine = esc(myTag());
    let box = chatBox27 && chatBox27.html === html ? chatBox27.box : null; chatBox27 = null; if (!box) { box = document.createElement('div'); box.innerHTML = html; }
    box.querySelectorAll('.g-chat .msg > p').forEach((p) => { const sm = p.querySelector('small'); const keep = []; Array.from(p.childNodes).forEach((n) => { if (n.nodeType === 3) keep.push(n); });
      let hit = false; keep.forEach((n) => { const raw = esc(n.textContent); if (!raw.includes('@')) return; const out = raw.replace(re, (m0, nm) => { const me2 = nm === mine || /^(everyone|everything|all)$/i.test(nm); if (me2) hit = true; return `<b class="mn27 ${me2 ? 'me' : ''}">@${nm}</b>`; });
        if (out !== raw) { const s2 = document.createElement('span'); s2.innerHTML = out; n.replaceWith(s2); } });
      if (hit && !p.closest('.msg').classList.contains('me')) p.closest('.msg').classList.add('ping27'); void sm; });
    const inp = box.querySelector('[data-chat]'); if (inp) inp.setAttribute('placeholder', 'Message your guild… type @ to mention');
    return out27(box); };
  // Leader's setting: who can @everyone.
  const pingSettings = (gid) => { const g = SO.gmap.get(gid) || {}; const p = g.pingPerm || 'co'; const who = g.pingWho || [];
    const mem = SO.membersOf(gid).filter((u) => u && u !== Net.me && u !== 'me' && !/^npc/.test(u));
    return `<div class="hn-sec mn27-set"><h3>@everyone pings</h3><p class="muted small" style="margin:0 0 6px">Anyone can @mention one person. Choose who can ping the whole guild with @everyone.</p>
      <label class="muted small">Who can @everyone <select class="pf-in r27-sel" data-mn27s>${PINGS.map(([k, n]) => `<option value="${k}" ${k === p ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      ${p === 'custom' ? `<div class="mn27-who">${mem.length ? mem.map((u) => `<label class="switch"><input type="checkbox" data-mn27w="${esc(u)}" ${who.includes(u) ? 'checked' : ''}><i></i> ${esc(Net.name(u))} <small class="muted">${RKN[SO.roleOf(u, gid)] || ''}</small></label>`).join('') : '<p class="muted small">No members yet.</p>'}</div>` : ''}</div>`; };
  document.addEventListener('change', async (e) => { const t = e.target.closest && e.target.closest('[data-mn27s],[data-mn27w]'); if (!t) return; const gid = SO.myGuildId(); if (!gid || SO.roleOf(Net.me, gid) !== 'leader') return;
    const g = SO.gmap.get(gid) || {}; let change;
    if (t.dataset.mn27s != null) change = { pingPerm: PINGS.some(([k]) => k === t.value) ? t.value : 'co' };
    else { const w = new Set(g.pingWho || []); if (t.checked) w.add(t.dataset.mn27w); else w.delete(t.dataset.mn27w); change = { pingWho: [...w].slice(0, 40) }; }
    if (await SO.writeGuild(gid, change)) { toast('Saved.'); SO.rerender(); } else toast('Could not save. Try again.'); });
  const baseGuild6 = V.guild;
  V.guild = (...a) => { let html = baseGuild6(...a);
    try { const gid = SO.myGuildId(); if (!gid || !Net.ready) return html; const tab = SO.gtabNow ? SO.gtabNow() : '';
      if (tab === 'chat') { html = mentionView(html, gid); const nb = ntfBanner(); if (nb) { const at = html.indexOf('<div class="g-chat"'); if (at >= 0) html = html.slice(0, at) + nb + html.slice(at); } }
      if (tab === 'members' && SO.roleOf(Net.me, gid) === 'leader' && !/^npc_/.test(gid)) { const at = html.indexOf('<div class="r27-save">'); if (at >= 0) html = html.slice(0, at) + pingSettings(gid) + html.slice(at); }
    } catch (e) { /* keep the base screen */ }
    return html; };
  // Device notifications (Settings › Account › HoloNet, on by default). The browser asks once for permission, after
  // you tap. They arrive while the game is open or running in the background; a fully closed game would need a push
  // server (a paid Firebase feature), so that isn't used.
  const canNtf = () => 'Notification' in root;
  const askNtf = async () => { if (!canNtf()) { toast("This browser can't show notifications."); return false; } if (root.Notification.permission === 'granted') return true;
    if (root.Notification.permission === 'denied') { toast('Notifications are blocked for this site: allow them in your browser settings.'); return false; }
    try { const r = await root.Notification.requestPermission(); if (r === 'granted') { toast("Notifications are on. You'll get one when someone pings you."); return true; } } catch (e) { /* */ } return false; };
  HN.notify27 = (title, body) => { try { if (S().ntf === false || !canNtf() || root.Notification.permission !== 'granted') return;
    const opt = { body, icon: 'icons/icon-192.png', badge: 'icons/badge-96.png', tag: 'g27ping', renotify: true, data: { url: location.href.split('#')[0] } };
    if (navigator.serviceWorker && navigator.serviceWorker.controller) navigator.serviceWorker.ready.then((r) => r.showNotification(title, opt)).catch(() => { try { new root.Notification(title, opt); } catch (e) { /* */ } });
    else new root.Notification(title, opt); } catch (e) { /* */ } };
  document.addEventListener('change', async (e) => { const t = e.target.closest && e.target.closest('[data-ntf27]'); if (!t) return;
    if (t.checked) { S().ntf = true; HN.save(); await askNtf(); } else { S().ntf = false; HN.save(); toast('Device notifications are off.'); } });
  document.addEventListener('click', async (e) => { const b = e.target.closest && e.target.closest('[data-ntf27on]'); if (b) { await askNtf(); SO.rerender(); return; }
    const x = e.target.closest && e.target.closest('[data-ntf27x]'); if (x) { try { localStorage.setItem('swcg-ntf27x', '1'); } catch (er) { /* */ } SO.rerender(); } });
  const ntfBanner = () => { try { if (S().ntf === false || !canNtf() || root.Notification.permission !== 'default' || localStorage.getItem('swcg-ntf27x')) return ''; } catch (e) { return ''; }
    return '<div class="ntf27"><span>🔔 Get a notification on this device when someone @mentions you?</span><button type="button" class="hn-btn gold" data-ntf27on>Turn on</button><button type="button" class="hn-btn ghost" data-ntf27x aria-label="Not now">Not now</button></div>'; };
  { const st = document.createElement('style'); st.textContent = `.g-say{position:relative}.mn27-ac{position:absolute;left:0;right:0;bottom:calc(100% + 6px);z-index:30;display:grid;gap:2px;padding:6px;border-radius:12px;background:#08121e;border:1px solid rgba(95,216,255,.35);box-shadow:0 10px 28px rgba(0,0,0,.55);max-height:260px;overflow:auto}
.mn27-o{display:flex;align-items:center;gap:8px;width:100%;text-align:left;background:transparent;border:0;border-radius:8px;padding:6px 8px;color:#eef3ff;cursor:pointer;min-height:40px;font:inherit}.mn27-o.on,.mn27-o:hover{background:rgba(95,216,255,.14)}
.mn27-o .pf-av{flex:none;width:28px;height:28px}.mn27-nm{display:grid;line-height:1.15;min-width:0}.mn27-nm b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mn27-nm small{color:#9fc4d8;font-size:11px}
.mn27-all{display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:#ffd23f;color:#1a1204;font-weight:800;flex:none}
.g-chat b.mn27{color:#8fe8ff;font-weight:700}.g-chat b.mn27.me{color:#1a1204;background:#ffd23f;border-radius:4px;padding:0 3px}
.g-chat .msg.ping27>p{box-shadow:inset 3px 0 0 #ffd23f,0 0 12px rgba(255,210,63,.18);background:rgba(60,48,10,.75)}
.mn27-who{display:grid;gap:4px;margin-top:6px;max-height:220px;overflow:auto}
.ntf27{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 8px;padding:8px 10px;border-radius:12px;background:rgba(255,210,63,.08);border:1px solid rgba(255,210,63,.35);font-size:13px}.ntf27 span{flex:1 1 200px}`; document.head.appendChild(st); }
  // ---------- 2.7: the Guild Hall is the guild screen ----------
  // Opening your guild opens its hall: the hall art in the guild's colours with the crest, name, tag and motto, then
  // every tab in one place (Overview, Chat, Members, Feats, Vault, Raid, and anything else the guild screen has).
  // Everything inside wears the guild's colour.
  const baseGuildH = V.guild;
  V.guild = (...a) => {
    let html;
    { const gid0 = SO.myGuildId(); const t0 = SO.gtabNow ? SO.gtabNow() : '';
      if (t0 === 'set' && gid0 && !canSet(gid0)) SO.setGtab('home');
      if (t0 === 'set' && gid0 && canSet(gid0)) { SO.setGtab('members'); try { html = baseGuildH(...a); } finally { SO.setGtab('set'); } } else html = baseGuildH(...a); }
    try {
      const gid = SO.myGuildId(); if (!gid || !Net.ready) return html;
      const g = SO.guildOf(gid) || SO.gmap.get(gid); const HP = hallParts(gid); if (!g || !HP) return html;
      const t = SO.gtabNow ? SO.gtabNow() : 'home';
      const box = parse27(html);
      const back = box.querySelector('.hn-back'); const tabsEl = box.querySelector('.g-tabs'); const body = box.querySelector('.g-tab');
      if (!tabsEl || !body) return html;
      box.querySelectorAll('.hn-head, .g-strip, .g-hero, .h27-hallbtn').forEach((n) => n.remove());
      // tabs: the guild screen's own (with their unread marks), Home renamed Overview, Feats added after Members
      const btns = Array.from(tabsEl.querySelectorAll('[data-t]'));
      const hb = btns.find((b) => b.dataset.t === 'home'); if (hb) hb.childNodes.forEach((n) => { if (n.nodeType === 3 && /Home/.test(n.textContent)) n.textContent = 'Overview'; });
      const mb = btns.find((b) => b.dataset.t === 'members');
      const fb = document.createElement('button'); fb.type = 'button'; fb.setAttribute('role', 'tab'); fb.dataset.hn = 'gtab'; fb.dataset.t = 'feats'; fb.textContent = 'Feats';
      if (mb) mb.after(fb); else tabsEl.appendChild(fb);
      if (canSet(gid)) { const sb = document.createElement('button'); sb.type = 'button'; sb.setAttribute('role', 'tab'); sb.dataset.hn = 'gtab'; sb.dataset.t = 'set'; sb.textContent = 'Settings'; tabsEl.appendChild(sb); }
      tabsEl.querySelectorAll('[data-t]').forEach((b) => { const on = b.dataset.t === t; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); });
      tabsEl.classList.add('h27-tabs');
      if (t === 'feats') { body.dataset.tab = 'feats'; body.innerHTML = HP.feats(); }
      if (t === 'members') { body.querySelectorAll('.r27-ed, .g-set, .mn27-set').forEach((n) => n.remove());
        { const list = body.querySelector('.g-list'); const sec = list && list.closest('.hn-sec'); if (sec) sec.insertAdjacentHTML('beforebegin', `<div class="ms27"><span class="ms27-i" aria-hidden="true">⌕</span><input class="pf-in" data-ms27 placeholder="Search members" autocomplete="off" aria-label="Search members" value="${esc(msQ)}"><div class="ms27-ac" hidden></div></div>${rankBar(gid)}`); }
        try { rvMembers(body, gid); } catch (e) { /* */ }
        body.querySelectorAll('.g-row .pf-chip[data-uid]').forEach((c) => { const cr = crOf(gid, c.dataset.uid); const nm = c.querySelector('.nm'); if (cr && nm) nm.insertAdjacentHTML('beforeend', tag27(cr, 'cr27-mt')); }); }
      if (t === 'set') { body.dataset.tab = 'set'; const keep = [...body.querySelectorAll('.r27-ed, .g-set, .mn27-set')]; body.innerHTML = '';
        const pick = (sel) => keep.find((n) => n.matches(sel)); const CAT = { general: [], joining: [], chat: [], perms: [], ranks: [] }; const put = (c, x) => { if (x) CAT[c].push(x); };
        if (canMine('about', gid)) put('general', aboutSec(gid)); if (canMine('look', gid)) put('general', identSec(gid));
        put('joining', pick('.r27-ed')); if (canMine('join', gid)) put('joining', minSec(gid)); if (!SO.canManage(gid) && canMine('join', gid)) put('joining', modeSec(gid)); if (!SO.canManage(gid) && canMine('bl', gid)) put('joining', blSec(gid));
        put('perms', pick('.g-set')); put('perms', pick('.mn27-set'));
        if (PULL_ON() && canMine('chat', gid)) put('chat', pullSec(gid)); if (RV_ON() && canMine('chat', gid)) put('chat', rvSec(gid));
        if (SO.roleOf(Net.me, gid) === 'leader') put('ranks', accessSec(gid)); if (canMine('ranks', gid)) put('ranks', ranksSec(gid)); if (canMine('auto', gid)) put('ranks', autoSec(gid)); if (!SO.canManage(gid) && canMine('elperm', gid)) put('perms', elSec(gid));
        const NAMES = { general: ['General', 'About us, name, tag and look'], joining: ['Joining', 'Requirements, rating, who can join'], chat: ['Chat', 'Card pulls and rivalries'], perms: ['Permissions', 'Who can announce, poll, ping and change the banner'], ranks: ['Ranks', 'Custom ranks, Settings access, auto-promote'] };
        const cats = Object.keys(CAT).filter((c) => CAT[c].length); if (!cats.includes(setCat)) setCat = cats[0] || 'general';
        body.insertAdjacentHTML('beforeend', `<div class="sc27" role="tablist">${cats.map((c) => `<button type="button" role="tab" class="${c === setCat ? 'on' : ''}" aria-selected="${c === setCat}" data-sc27="${c}"><b>${NAMES[c][0]}</b><small>${NAMES[c][1]}</small></button>`).join('')}</div>`);
        (CAT[setCat] || []).forEach((x) => { if (typeof x === 'string') body.insertAdjacentHTML('beforeend', x); else body.appendChild(x); }); }
      if (t === 'members' && msQ) setTimeout(msApply, 0);
      if (t === 'chat') { promoView(body, gid); pollView(body, gid); annView(body, gid); if (HN.bact27) HN.bact27.view(body, gid); }
      if (t === 'vault') vaultView(body, gid);
      if (t === 'home') {
        // Overview: the hall's own overview first; announcements are posted from the chat tools now, and the weekly
        // points and level rewards live in the Vault
        body.querySelectorAll(':scope > .hn-sec').forEach((sec) => { const h = (sec.querySelector('h3') || {}).textContent || ''; if (/^This week|^Guild level rewards/.test(h)) sec.remove(); });
        const an = body.querySelector('.g-annsec'); if (an) { const f = an.querySelector('.g-ann'); if (f) f.remove(); an.remove(); }
        body.insertAdjacentHTML('afterbegin', HP.over()); { const c = chPart(gid, 8); if (c) body.insertAdjacentHTML('afterbegin', c); }
        if (an && an.querySelector('.hv-annl')) { an.classList.add('h27-pinned'); body.insertAdjacentElement('afterbegin', an); }
        { const evp = HN.ev27 ? HN.ev27.panel(gid, true) : ''; if (evp) body.insertAdjacentHTML('afterbegin', evp); }
        body.insertAdjacentHTML('afterbegin', ackCard(gid, true));
      }
      if (t === 'vault') body.insertAdjacentHTML('beforeend', `${SO.GP.week(gid)}${SO.GP.levels(gid)}`);
      if (t === 'chat') {
        const f = body.querySelector('form.g-say'); if (f) { const pb = f.querySelector('.g-pollbtn'); if (pb) pb.remove();
          const tools = /^npc_/.test(gid) ? SO.canAnnounce(Net.me, gid) : ((SO.canTools(Net.me, gid) || HN.permX(Net.me, gid, 'poll')) || SO.canAnnounce(Net.me, gid) || canMine('promo', gid) || canRally(gid) || HN.permX(Net.me, gid, 'event'));
          if (tools) f.insertAdjacentHTML('beforeend', '<button type="button" class="h27-tools" data-tools27 aria-label="Polls and announcements" aria-expanded="false">＋</button>'); }
      }
      if (t === 'chat') { const c = body.querySelector('.g-chat'); if (c) c.insertAdjacentHTML('afterbegin', ackCard(gid, false)); }
      const lv = SO.guildLevel(gid); const cost = lv.cost; const bank = SO.bankOf ? SO.bankOf(gid) : 0;
      const role0 = SO.roleOf(Net.me, gid);
      const menu = `<details class="h27-menu"><summary aria-label="Guild options">⋯</summary><div class="h27-menu-list">${canMine('look', gid) ? '<button type="button" data-hn="gedit">Edit guild</button>' : ''}<button type="button" class="danger" data-hn="gleave">${role0 === 'leader' ? 'Disband guild' : 'Leave guild'}</button></div></details>`;
      const hero = `<div class="h27-herow">${menu}<div class="h27-hb"><button type="button" class="h27-hbb" data-mb27 aria-label="Guild mailbox">✉<b class="n" ${unreadMail() ? '' : 'hidden'}>${unreadMail() || ''}</b></button><button type="button" class="h27-hbb" data-gb27open aria-label="Explore guilds">🧭</button></div><div class="h27-hero">${hall(g)}<div class="h27-ov">${SO.emblem(g, 58)}<div class="h27-ovt"><p class="eyebrow">Your guild hall</p><h2>[${esc(g.tag)}] ${esc(g.name)}</h2>${g.motto ? `<p class="h27-motto">“${esc(g.motto)}”</p>` : ''}</div></div></div></div>
        <div class="h27-chips"><span><b>Level ${lv.lv}</b>${cost ? `<i class="h27-lvbar"><i style="width:${Math.min(100, (bank / cost) * 100)}%"></i></i>` : ' · Max'}</span><span><b>${SO.membersOf(gid).length}/${SO.maxMembers(gid)}</b> members</span><span>${esc(SO.MODES[SO.modeOf(g)] || 'Open')}</span><span>${esc(SO.roleOf(Net.me, gid) === 'leader' ? 'You lead' : SO.roleOf(Net.me, gid) === 'co' ? 'Co-leader' : SO.roleOf(Net.me, gid) === 'elder' ? 'Elder' : 'Member')}</span></div>`;
      if (!PLQ[gid] && !plqAt) plaques().catch(() => {});
      setTimeout(() => { const tb = document.querySelector('.h27-page .h27-tabs'); const on = tb && tb.querySelector('.on'); if (on) tb.scrollLeft = Math.max(0, on.offsetLeft - (tb.clientWidth - on.offsetWidth) / 2); }, 0);
      return `${back ? back.outerHTML : ''}<div class="h27 h27-page" style="--gc:${esc(g.color || '#5fd8ff')}" data-noswipe>${hero}${tabsEl.outerHTML}<div class="h27-body">${body.outerHTML}</div></div>`;
    } catch (e) { return html; }
  };

  document.addEventListener('click', (e) => { document.querySelectorAll('.h27-menu[open]').forEach((d) => { if (!d.contains(e.target) || e.target.closest('.h27-menu-list button')) d.open = false; }); }, true);

  // Chat tools: the small ＋ next to Send opens a tray with the tools your rank can use: a poll, or a guild
  // announcement (pinned at the top of the Overview for everyone).
  // The tray opens upward from the message bar: bring the bar above the bottom menu if it's tucked under it, then keep
  // the tray between the top bar and the message bar (it scrolls inside when the screen is short).
  const trayFit = (f) => {
    const tray = f.querySelector('.h27-tray'); if (!tray) return;
    const box = (s) => { const n = document.querySelector(s); const r = n && n.getBoundingClientRect(); return r && r.width && r.height ? r : null; };
    const nav = box('.main-nav'); const top = box('.topbar');
    const floor = nav && nav.top > innerHeight / 2 && nav.width > innerWidth / 2 ? nav.top : innerHeight;
    const over = f.getBoundingClientRect().bottom + 8 - floor; if (over > 0) scrollBy(0, over);
    const ceil = top && top.top < 60 ? Math.max(0, top.bottom) : 0;
    tray.style.maxHeight = `${Math.max(120, Math.floor(f.getBoundingClientRect().top - ceil - 14))}px`;
  };
  document.addEventListener('click', (e) => {
    const tb = e.target.closest && e.target.closest('[data-tools27]');
    const open = document.querySelector('.h27-tray');
    if (!tb) { if (open && !e.target.closest('.h27-tray')) { open.remove(); document.querySelectorAll('[data-tools27]').forEach((b) => b.setAttribute('aria-expanded', 'false')); } return; }
    if (open) { open.remove(); tb.setAttribute('aria-expanded', 'false'); return; }
    const gid = SO.myGuildId(); if (!gid) return; const f = tb.closest('form');
    const items = [];
    if ((SO.canTools(Net.me, gid) || HN.permX(Net.me, gid, 'poll')) && !/^npc_/.test(gid)) items.push('<button type="button" data-hn="gpoll"><i>📊</i><span><b>Poll</b><small>Ask the guild a question with up to 4 answers</small></span></button>');
    if (SO.canAnnounce(Net.me, gid)) items.push('<button type="button" data-ann27><i>📣</i><span><b>Announcement</b><small>Pinned at the top of the Overview for everyone</small></span></button>');
    if (canMine('promo', gid) && !/^npc_/.test(gid)) items.push('<button type="button" data-pm27><i>🎖</i><span><b>Promote</b><small>Give someone a new rank, with a promotion card in chat</small></span></button>');
    if ((SO.canManage(gid) || HN.permX(Net.me, gid, 'event')) && !/^npc_/.test(gid)) items.push('<button type="button" data-ev27new><i>🏆</i><span><b>Event</b><small>Duels, top donor, most points or raid damage, with a live leaderboard</small></span></button>');
    if (canRally(gid) && !/^npc_/.test(gid)) items.push('<button type="button" data-rc27><i>⚔</i><span><b>Guild call</b><small>Ping everyone to focus the raid, the guild event or the weekly challenge</small></span></button>');
    f.insertAdjacentHTML('beforeend', `<div class="h27-tray" role="menu">${items.join('')}</div>`); tb.setAttribute('aria-expanded', 'true');
    trayFit(f);
  });
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-ann27]'); if (!b) return; const tr = document.querySelector('.h27-tray'); if (tr) tr.remove();
    const m = UI.openModal(`<div class="hn-result"><p class="eyebrow" style="margin:0">Guild announcement</p><h3 style="margin:2px 0 8px">Tell the whole guild</h3><textarea class="pf-in" data-ann27in maxlength="140" rows="3" placeholder="Raid starts at 7pm. Bring your best ships!" style="width:100%;resize:vertical"></textarea><p class="muted small" style="margin:6px 0 0">It's pinned at the top of everyone's Overview.</p><div class="modal-actions"><button type="button" class="btn btn-primary" data-ann27go>Post announcement</button><button type="button" class="btn" data-close>Cancel</button></div></div>`, { small: true });
    const inp = m.root.querySelector('[data-ann27in]'); setTimeout(() => inp && inp.focus(), 50);
    m.root.querySelector('[data-ann27go]').addEventListener('click', () => { const t = (inp.value || '').trim(); if (!t) return; m.close(); SO.sayLine(t, false, true).then(() => { toast('Announcement posted.'); setTimeout(() => SO.rerender(), 300); }); });
  });

  // ---------- 2.7: Admiral Ackbar's launch announcement ----------
  // When 2.7 goes live, Admiral Ackbar of HoloNet Command posts the Rise of the Clans announcement, pinned in every
  // guild's chat and on its Overview for 3 days, with his own portrait, name tag and frame. In guilds with AI members,
  // they reply over the first hour, all of it excited. Every device builds the same message, so nothing is sent.
  const ACK_T = () => { if (root.Update27 && root.Update27.at && !root.__tbBuild) return root.Update27.at; let t = 0; try { t = +localStorage.getItem('swcg-ack27') || 0; if (!t) { t = Date.now(); localStorage.setItem('swcg-ack27', String(t)); } } catch (e) { t = Date.now(); } return t; };
  const ACK_TEXT = ['📣 GUILDS 2.0 IS HERE · Update 2.7: Rise of the Clans', 'Every guild now has its own Guild Hall: Overview, Members, Feats, Chat, Vault and Raid, all in your guild\'s colours. New guilds are opening across the month. Don\'t meet a guild\'s requirements? Ask anyway and make your case. A new guild challenge every week, with plaques for the top three guilds and Beskar and Kyber for everyone who scores. And now you can @mention a guildmate, or @everyone if your leader allows it, with notifications on your phone, tablet or PC.', 'Gather your squad, commanders. The galaxy is yours.'];
  const HYPE = ['Rise of the Clans!! 🔥', "Whoa, I didn't even know guilds could do this", '@everyone LET\'S GOOO', 'Our hall looks SO good', 'Who\'s ready for the weekly challenge?', 'Feats tab is so clean', 'Plaques?? We\'re getting 1st this week 🏆', 'Admiral Ackbar in OUR chat. Legendary.', 'Finally, @mentions!!', 'This update is huge 🙌', 'Best update yet, no question', 'Time to fill the Vault, crew!'];
  const ackCard = (gid, compact) => { const T = ACK_T(); const now = Date.now(); if (now < T || now > T + 3 * 864e5) return '';
    const portrait = (HN.ui && HN.ui.ACKBAR) || '';
    const crew = SO.membersOf(gid).filter((u) => /^(npc[:_]|bot:)/.test(String(u)) || (HN.rg26 && HN.rg26.isPilot && HN.rg26.isPilot(u)) || (root.__tbBuild && /^fake/.test(String(u))));
    const step = root.__tbBuild ? 15000 : 7 * 60000; let seed = 0; for (const ch of String(gid)) seed = (seed * 31 + ch.charCodeAt(0)) % 9973;
    const replies = crew.slice(0, 6).map((u, i) => ({ u, t: HYPE[(seed + i * 5) % HYPE.length], at: T + (i + 1) * step })).filter((r) => now >= r.at);
    const head = `<div class="ack27-who"><span class="ack27-av">${portrait}</span><div><b class="ack27-nm">ADMIRAL ACKBAR</b><span class="ack27-tag">HOLONET COMMAND</span></div><em class="ack27-pin">📌 Pinned</em></div>`;
    if (compact) return `<button type="button" class="ack27 compact" data-hn="gtab" data-t="chat">${head}<p><b>${esc(ACK_TEXT[0])}</b></p><small>Read the announcement in Chat ›</small></button>`;
    // In chat the announcement is one pinned line; tap it to read the whole thing (it no longer fills the top of the chat).
    return `<details class="ack27 ack27-d"><summary>${head}<p><b>${esc(ACK_TEXT[0])}</b></p><small class="ack27-more">Tap to read</small></summary><p>${esc(ACK_TEXT[1])}</p><p>${esc(ACK_TEXT[2])}</p>${replies.length ? `<div class="ack27-re">${replies.map((r) => `<p><b>${esc(Net.name(r.u))}</b> ${esc(r.t)}</p>`).join('')}</div>` : ''}</details>`; };
  // Your unsent guild message survives any redraw of the guild screen.
  document.addEventListener('input', (e) => { if (e.target && e.target.matches && e.target.matches('[data-chat]')) HN.chatDraft = e.target.value; });
  { const st = document.createElement('style'); st.textContent = '.ack27-d{display:block}.ack27-d>summary{list-style:none;cursor:pointer;display:grid;gap:6px}.ack27-d>summary::-webkit-details-marker{display:none}.ack27-d>summary .ack27-more{color:#9fdcff;font-size:12.5px}.ack27-d[open]>summary .ack27-more{display:none}.ack27-d[open]>p,.ack27-d[open]>.ack27-re{margin-top:6px}'; document.head.appendChild(st); }
  HN.ack27 = { reset: () => { try { localStorage.setItem('swcg-ack27', String(Date.now())); } catch (e) { /* */ } } };
  { const st = document.createElement('style'); st.textContent = `.h27-page{display:grid;grid-template-columns:minmax(0,1fr);min-width:0;gap:10px;margin-top:6px}.h27-page .h27-hero{position:relative}.h27-ov{position:absolute;left:0;right:0;bottom:0;display:flex;gap:10px;align-items:center;padding:12px 14px;background:linear-gradient(0deg,rgba(2,6,14,.92),rgba(2,6,14,.5) 70%,transparent)}
.h27-ovt{min-width:0}.h27-ovt .eyebrow{margin:0;color:var(--gc);font-size:11px;letter-spacing:.16em}.h27-ovt h2{margin:0;font-family:var(--font-display);letter-spacing:.05em;font-size:clamp(17px,4.6vw,26px);color:#fff;overflow-wrap:break-word;text-shadow:0 0 14px var(--gc)}.h27-ovt .h27-motto{margin:2px 0 0;color:#e8f2fa;font-style:italic}
.h27-chips{display:flex;flex-wrap:wrap;gap:6px}.h27-chips>span{display:flex;align-items:center;gap:6px;padding:5px 10px;border-radius:999px;background:#0a1430;border:1px solid color-mix(in srgb,var(--gc) 45%,#2a3c62);font-size:12.5px;color:#cfe0f0}.h27-lvbar{display:inline-block;width:54px;height:6px;border-radius:3px;background:#1a2640;overflow:hidden}.h27-lvbar i{display:block;height:100%;background:var(--gc)}
.h27-page .h27-tabs{position:sticky;top:0;z-index:5;margin:0;backdrop-filter:blur(6px)}.h27-page .h27-tabs button{position:relative;transition:background .18s,color .18s,transform .12s}.h27-page .h27-tabs button:active{transform:scale(.96)}.h27-page .h27-tabs button.on{background:var(--gc);color:#05080e;box-shadow:0 0 14px color-mix(in srgb,var(--gc) 55%,transparent)}
.h27-page .h27-body .hn-sec{border-color:color-mix(in srgb,var(--gc) 30%,#24345a)}.h27-page .h27-body .hn-sec h3{color:color-mix(in srgb,var(--gc) 70%,#fff)}.h27-page .hn-btn.gold,.h27-page .hn-btn:not(.ghost){background:var(--gc);border-color:var(--gc);color:#05080e}.h27-page .hn-btn.ghost{border-color:color-mix(in srgb,var(--gc) 55%,#2a3c62)}.h27-page .hn-btn{transition:filter .15s,transform .12s}.h27-page .hn-btn:hover{filter:brightness(1.12)}.h27-page .hn-btn:active{transform:scale(.97)}
.h27-page .g-chat{border-color:color-mix(in srgb,var(--gc) 35%,transparent)}.h27-page .g-chat .msg.me p{background:color-mix(in srgb,var(--gc) 28%,#0a1a2a)}
.ack27{display:grid;gap:6px;margin:0 0 10px;padding:12px 14px;border-radius:14px;text-align:left;color:#eef4ff;font:inherit;background:radial-gradient(circle at 0 0,rgba(95,216,255,.22),transparent 55%),linear-gradient(135deg,#0c2440,#07121f);border:1px solid #ffd23f;box-shadow:0 0 0 1px rgba(255,210,63,.25),0 10px 30px -12px rgba(255,210,63,.5)}.ack27 p{margin:0;font-size:14px;line-height:1.45}.ack27.compact{width:100%;cursor:pointer}.ack27.compact small{color:#ffd23f;font-weight:700}
.ack27-who{display:flex;align-items:center;gap:10px}.ack27-av{width:46px;height:46px;flex:none;border-radius:50%;overflow:hidden;padding:2px;background:conic-gradient(#ffd23f,#5fd8ff,#ffd23f,#5fd8ff,#ffd23f);box-shadow:0 0 12px rgba(255,210,63,.6);animation:ack27spin 6s linear infinite}.ack27-av svg{width:100%;height:100%;border-radius:50%;display:block;background:#07121f;animation:ack27spin 6s linear infinite reverse}
@keyframes ack27spin{to{transform:rotate(360deg)}}@media (prefers-reduced-motion: reduce){.ack27-av,.ack27-av svg{animation:none}}
.ack27-nm{display:block;font-family:Oxanium,var(--font-display),sans-serif;font-weight:800;letter-spacing:.14em;background:linear-gradient(90deg,#ffe58a,#ffd23f 40%,#fff3c0);-webkit-background-clip:text;background-clip:text;color:transparent;font-size:15px}.ack27-tag{display:inline-block;margin-top:2px;padding:1px 7px;border-radius:4px;background:#ffd23f;color:#1a1204;font-weight:800;font-size:10px;letter-spacing:.18em}.ack27-pin{margin-left:auto;font-style:normal;font-size:11px;color:#ffd23f}
.ack27-re{display:grid;gap:4px;margin-top:4px;padding-top:8px;border-top:1px solid rgba(255,210,63,.25)}.ack27-re p{font-size:13px;color:#d8e8f4}.ack27-re b{color:#8fe8ff}`; document.head.appendChild(st); }
  // ---------- 2.7: custom ranks, the Settings tab, promotions, auto-promote and raid calls ----------
  // Leaders and co-leaders can make up to 6 custom ranks (their own name, colour and symbol) and give each one only
  // the powers they pick, e.g. a "Moderator" who can edit the About us and nothing else. A custom rank can never do
  // more than a co-leader. Settings (About us, join requirements, guild settings, ranks, auto-promote) has its own tab,
  // shown only to the people allowed to change something there. Promotions post a card in chat.
  // Every power a co-leader has, one switch each: [key, what it does, group].
  const CPALL = [['apps', 'Accept or reject join requests, and invite players', 'People'], ['join', 'Change who can join and the requirements', 'People'], ['kick', 'Remove members', 'People'], ['bl', 'Blacklist players', 'People'],
    ['promo', 'Promote and demote members', 'Ranks'], ['ranks', 'Create, edit and delete custom ranks', 'Ranks'], ['auto', 'Set up auto-promote', 'Ranks'], ['elperm', 'Choose what Elders can do', 'Ranks'],
    ['about', 'Edit About us and motto', 'Guild'], ['look', 'Change the tag, picture, colour and banner', 'Guild'], ['vault', 'Spend the Vault on levels and upgrades', 'Guild'], ['event', 'Start and end guild events', 'Guild'], ['ana', 'See Analytics', 'Guild'],
    ['ann', 'Post announcements', 'Chat'], ['poll', 'Start polls', 'Chat'], ['ping', 'Ping @everyone', 'Chat'], ['rally', 'Send guild calls', 'Chat'], ['chat', 'Change chat settings (card pulls, rivalries)', 'Chat']];
  // The newer ones (CNEW) need the Dec 24 database rules.
  const CRX = () => root.__crx27 !== false; const CNEW = new Set(['kick', 'bl', 'promo', 'ranks', 'auto', 'elperm', 'look', 'vault', 'ana', 'chat']);
  const cperms = () => CPALL.filter(([k]) => CRX() || !CNEW.has(k));
  const MAXCR = 6; const MAXCRM = 40; const DAY27 = 86400000;
  const gOf = (gid) => SO.gmap.get(gid) || {};
  const npcG = (gid) => /^npc_/.test(String(gid));
  const HEX27 = /^#[0-9a-f]{6}$/i; const RST = [['', 'Classic'], ['solid', 'Solid'], ['outline', 'Outline'], ['glow', 'Glow'], ['fade', 'Two colours'], ['metal', 'Metal']];
  // One rank, read safely: name, colours, tag style (st), symbol, coloured name (nc), what it's for (d), welcome line (w),
  // most people (max), how many days it lasts (days, with each person's end in ex), and points in a week that earn it (au).
  const crRead = (rid, r) => ({ id: rid, n: String(r.n || 'Custom').slice(0, 14), c: HEX27.test(r.c) ? r.c : '#8fe8ff', c2: HEX27.test(r.c2) ? r.c2 : r.c === '#3ad0ff' ? '#b8a8ff' : '#3ad0ff', st: RST.some(([k]) => k === r.st) ? r.st : '', s: String(r.s || '✦').slice(0, 2), nc: r.nc === true, d: String(r.d || '').slice(0, 60), w: String(r.w || '').slice(0, 60), max: r.max | 0, days: r.days | 0, au: r.au | 0, ex: r.ex || {}, no: Array.isArray(r.no) ? r.no : [], p: Array.isArray(r.p) ? r.p : [] });
  const crOf = (gid, uid, g0) => { const g = g0 || gOf(gid); const rid = (g.crm || {})[uid]; const r = rid && (g.cr || {})[rid]; if (!r || (r.ex && r.ex[uid] && r.ex[uid] < Date.now())) return null; return crRead(rid, r); };
  // Dark or white letters, whichever reads better on the colour.
  const ink27 = (c) => { const n = parseInt(c.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) > 120 ? '#05080e' : '#ffffff'; };
  const tag27 = (cr, cls) => `<span class="${cls || ''} rt27 rt-${cr.st || 'solid'}" style="--rc:${esc(cr.c)};--r2:${esc(cr.c2)};--ri:${ink27(cr.c)}"${cr.d ? ` title="${esc(cr.d)}"` : ''}><em class="sy27">${esc(cr.s)}</em> ${esc(cr.n.toUpperCase())}</span>`;
  // Give people a rank: who ends up holding it, when it runs out, and whether there's room. null when it's full.
  const crHold = (gid, rid) => { const g = gOf(gid); const mem = new Set(SO.membersOf(gid).map((u) => (u === 'me' ? Net.me : u))); return Object.keys(g.crm || {}).filter((u) => g.crm[u] === rid && mem.has(u) && crOf(gid, u)); };
  const crAssign = (gid, us, rid) => { const g = gOf(gid); const r = (g.cr || {})[rid]; if (!r) return null; const hold = crHold(gid, rid); const add = us.filter((u) => !hold.includes(u)); if ((r.max | 0) && hold.length + add.length > (r.max | 0)) return null;
    const crm = { ...(g.crm || {}) }; add.forEach((u) => { crm[u] = rid; }); if (Object.keys(crm).length > MAXCRM) return null; const out = { crm }; const no = (r.no || []).filter((u) => !add.includes(u));
    if ((r.days | 0) || r.ex || no.length !== (r.no || []).length) { const ex = { ...(r.ex || {}) }; add.forEach((u) => { if (r.days | 0) ex[u] = Date.now() + (r.days | 0) * DAY27; else delete ex[u]; }); out.cr = { ...g.cr, [rid]: { ...r, ex, no } }; } return out; };
  // Take it away. A rank people can earn remembers who had it taken, so it doesn't come straight back.
  const crTake = (gid, us) => { const g = gOf(gid); const crm = { ...(g.crm || {}) }; let cr = null; us.forEach((u) => { const rid = crm[u]; const r = rid && ((cr || g.cr) || {})[rid]; delete crm[u]; if (r && ((r.au | 0) || (r.ex || {})[u])) { const ex = { ...(r.ex || {}) }; delete ex[u]; cr = { ...(cr || g.cr), [rid]: { ...r, ex, no: (r.au | 0) ? [...new Set([...(r.no || []), u])].slice(-40) : r.no || [] } }; } }); return cr ? { crm, cr } : { crm }; };
  HN.permX = (uid, gid, k) => { if (CNEW.has(k) && !CRX()) return false; const id = uid === 'me' ? Net.me : uid; const g = gOf(gid); const r = SO.roleOf(id, gid);
    if ((k === 'about' || k === 'join') && r === 'elder' && (g.setPerm || {}).elder === true) return true;
    const c = crOf(gid, id); return !!(c && c.p.includes(k) && (r === 'member' || r === 'elder')); };
  const canMine = (k, gid) => SO.canManage(gid) || HN.permX(Net.me, gid, k);
  const SETP = ['about', 'join', 'look', 'chat', 'ranks', 'auto', 'elperm', 'bl'];
  const canSet = (gid) => !!gid && !npcG(gid) && (SO.canManage(gid) || SETP.some((k) => HN.permX(Net.me, gid, k)));
  // What someone with a custom rank may do to other people and ranks: only below them, never a power they don't have.
  // Leaders and co-leaders have no such limit (null).
  const myPow = (gid) => { if (SO.canManage(gid)) return null; const c = crOf(gid, Net.me); return c ? c.p : []; };
  const within = (gid, r) => { const m = myPow(gid); return !m || ((r && r.p) || []).every((k) => m.includes(k)); };
  const rankFree = (gid, rid, r) => { const m = myPow(gid); return !m || ((gOf(gid).crm || {})[Net.me] !== rid && within(gid, r)); };
  const below = (gid, uid) => { const id = uid === 'me' ? Net.me : uid; if (id === Net.me) return false; const r = SO.roleOf(id, gid); if (SO.canManage(gid)) return r !== 'leader' && !(r === 'co' && SO.roleOf(Net.me, gid) === 'co'); const c = crOf(gid, id); return r !== 'leader' && r !== 'co' && (!c || within(gid, c)); };
  // Someone's rank changed by a custom rank: the write names the one person it's about.
  const forOne = (gid, change, uid) => (SO.canManage(gid) || !change || !('crm' in change) ? change : { ...change, crl: uid });
  // The list of things this person may do to that member (used by the Members tab).
  HN.mng27 = (gid, uid) => { if (!CRX() || SO.canManage(gid) || npcG(gid) || !below(gid, uid)) return null; const el = SO.roleOf(uid, gid) === 'elder'; const o = ['promo', 'kick', 'bl'].filter((k) => (k === 'promo' || !el) && HN.permX(Net.me, gid, k)); if (!o.length) return null; return o; };
  HN.canSet27 = canSet;
  const rankName = (gid, uid) => { const r = SO.roleOf(uid, gid); const c = crOf(gid, uid); return r === 'member' && c ? c.n : (RKN[r] || 'Member'); };
  // rank power, to spot promotions: member 0, custom rank 1, elder 2, co-leader 3, leader 4
  const lvlIn = (g, gid, uid) => { const lead = g.lead || gid; if (uid === lead) return 4; if (g.co && g.co === uid) return 3; if ((g.elders || []).includes(uid)) return 2; return crOf(gid, uid, g) ? 1 : 0; };
  const cardFor = (g, gid, uid) => { const L = lvlIn(g, gid, uid); const R = SO.RANK_DEF || {}; const rk = g.ranks || {};
    const pick = (k, n) => ({ r: n, c: ((rk[k] || {}).c) || ((R[k] || {}).c) || '#ffd23f' });
    if (L === 3) return pick('co', 'Co-leader'); if (L === 2) { const c = crOf(gid, uid, g); return c ? { r: `Elder · ${c.n}`, c: c.c } : pick('elder', 'Elder'); }
    const c = crOf(gid, uid, g); return c ? { r: c.n, c: c.c } : null; };
  // ---- promotion cards in chat ----
  let quietPromo = 0;
  const postPromo = async (gid, uid, card, note, auto) => { if (!card) return; if (!note) { const c0 = crOf(gid, uid); if (c0 && c0.w && String(card.r).includes(c0.n)) note = c0.w.replace(/\{name\}/gi, Net.name(uid)).slice(0, 60); }
    const t = `${auto ? 'auto-promoted' : 'promoted'} ${Net.name(uid)} to ${card.r}${note ? ` · ${note}` : ''}`;
    return send27(t, { pr: { u: uid, r: String(card.r).slice(0, 30), c: card.c, ...(auto ? { a: 1 } : {}), ...(note ? { n: String(note).slice(0, 60) } : {}) } }, (m) => m.pr && m.pr.u === uid); };
  // Cards go out one at a time (chat allows one message every couple of seconds), and each is checked before the next.
  let q27 = Promise.resolve(); let last27 = 0; const nap = (ms) => new Promise((r) => setTimeout(r, ms));
  const send27 = (t, extra, isIt) => (q27 = q27.then(async () => { for (let i = 0; i < 2; i++) { const w = last27 + 1700 - Date.now(); if (w > 0) await nap(w); const at = Date.now(); last27 = at;
    await SO.sayLine(t, false, false, null, extra); for (let k = 0; k < 8; k++) { const mine = (SO.G.chat.find((c) => c.uid === Net.me) || {}).msgs || []; if (mine.some((m) => m.ts >= at && isIt(m))) return true; await nap(250); } } return false; }).catch(() => false));
  const baseWG = SO.writeGuild;
  SO.writeGuild = async (gid, change) => {
    const before = { ...gOf(gid) }; const ok = await baseWG(gid, change);
    try { if (ok && !quietPromo && change && !('lead' in change) && ['elders', 'co', 'crm'].some((k) => k in change)) { const after = gOf(gid);
      for (const uid of SO.membersOf(gid)) { const id = uid === 'me' ? Net.me : uid; if (lvlIn(after, gid, id) > lvlIn(before, gid, id)) await postPromo(gid, id, cardFor(after, gid, id), '', false); } } } catch (e) { /* */ }
    return ok; };
  // ---- Card pull announcements (live in 2.7, approved Dec 20) ----
  // A guild setting, on by default: when a member pulls a card at or above the chosen rarity from a crate, a card
  // goes into guild chat, like a promotion card. Each rarity has a better animation; a holo counts one step up.
  // Live in 2.7 (approved Dec 20).
  const PULL_ON = () => !!(root.__tbBuild || (root.Update27 && root.Update27.on()));
  const PRANK = ['common', 'rare', 'epic', 'legendary', 'mythic', 'secret'];
  const PNAME = { common: 'Common', rare: 'Rare', epic: 'Epic', legendary: 'Legendary', mythic: 'Mythic', secret: 'Secret' };
  const PCOL = { common: '#b8c0cc', rare: '#4ac0ff', epic: '#c48aff', legendary: '#ffb23f', mythic: '#ff5a8a', secret: '#5ff0c8' };
  const paOf = (g) => { const pa = (g && g.pa) || {}; const on = pa.on !== false; let r = Array.isArray(pa.r) ? pa.r.filter((x) => PRANK.includes(x)) : null;
    if (!r) r = PRANK.slice(Math.max(0, PRANK.indexOf(PRANK.includes(pa.min) ? pa.min : 'epic'))); return { on, r }; };
  const pullTier = (r, h) => Math.min(5, Math.max(0, PRANK.indexOf(r)) + (h ? 1 : 0));
  const pullSec = (gid) => { const pa = paOf(gOf(gid)); const all = PRANK.every((r) => pa.r.includes(r));
    return `<div class="hn-sec pa27-set"><h3>Card pull announcements</h3><p class="muted small" style="margin:0 0 8px">Show a card in chat when a member pulls one from a crate. Pick which rarities show, or turn it off if chat gets busy.</p>
      ${sw27(pa.on, 'data-pa27on', 'Announce card pulls')}
      <div class="pa27-min"${pa.on ? '' : ' hidden'}><span class="lb">Announce these rarities</span><div class="pa27-chips">
        <button type="button" class="pa27-c pa27-all ${all ? 'on' : ''}" data-pa27r="all" aria-pressed="${all}">All cards</button>
        ${PRANK.map((r) => `<button type="button" class="pa27-c ${pa.r.includes(r) ? 'on' : ''}" style="--pc:${PCOL[r]}" data-pa27r="${r}" aria-pressed="${pa.r.includes(r)}">${PNAME[r]}</button>`).join('')}</div>
      <p class="muted small" style="margin:6px 0 0">Holo pulls look one step fancier. A Secret pull only shows which card it was to members who own that card.</p></div></div>`; };
  const postPull = (uid, id, rarity, holo) => { const u = D.UNIT_MAP[id]; if (!u) return Promise.resolve(false);
    const t = `pulled ${rarity === 'secret' ? 'a Secret card' : u.name}${holo ? ' (holo)' : ''}`;
    return send27(t, { pl: { u: uid, id, r: rarity, ...(holo ? { h: 1 } : {}) } }, (m) => m.pl && m.pl.id === id); };
  const announcePulls = (res) => { if (!PULL_ON() || !Array.isArray(res) || !res.length) return; const gid = SO.myGuildId(); if (!gid) return; const pa = paOf(gOf(gid)); if (!pa.on) return;
    let best = null; for (const r of res) { const u = r && D.UNIT_MAP[r.id]; if (!u || !pa.r.includes(u.rarity)) continue; const tr = pullTier(u.rarity, r.holo); if (!best || tr > best.tr) best = { id: r.id, r: u.rarity, h: !!r.holo, tr }; }
    if (best && pa.r.includes(best.r)) setTimeout(() => { postPull(Net.me, best.id, best.r, best.h); }, 2600); };
  { const PL = root.Player; if (PL && PL.openPack && !PL.__pa27) { const base = PL.openPack.bind(PL); PL.__pa27 = 1; PL.openPack = function (...a) { let had = null; try { had = new Set(Object.keys((PL.state && PL.state.units) || {})); } catch (e) { had = null; } const res = base(...a); try { announcePulls(had && Array.isArray(res) ? res.filter((r) => r && !had.has(r.id)) : res); } catch (e) { /* never break a crate */ } return res; }; } }
  HN.pull27 = { other: () => { const gid = SO.myGuildId(); if (!gid) return false; const mine = (root.Player.state.units || {}); const sec = D.UNITS.filter((u) => u.rarity === 'secret'); const u = sec.find((x) => !mine[x.id]) || sec[0]; if (!u) return false;
      const who = (SO.membersOf ? SO.membersOf(gid) : []).find((x) => x !== Net.me && x !== 'me') || 'tb:pilot'; const now = Date.now(); const doc = SO.G.chat.find((c) => c.uid === who) || (SO.G.chat.push({ uid: who, g: gid, msgs: [] }), SO.G.chat[SO.G.chat.length - 1]);
      doc.msgs = (doc.msgs || []).concat({ g: gid, t: 'pulled a Secret card', ts: now, pl: { u: who, id: u.id, r: 'secret', ...(mine[u.id] ? { x: 1 } : {}) } }); SO.rerender(); return true; },
    test: (rarity, holo) => { const L = D.UNITS.filter((u) => u.rarity === rarity && !u.boss && !u.raid && (rarity === "secret" || !u.exclusive)); const u = L[Math.floor(Math.random() * L.length)]; return u ? postPull(Net.me, u.id, rarity, holo) : Promise.resolve(false); } };
  const ownsCard = (id) => { try { return !!(root.Player.state.units || {})[id]; } catch (e) { return false; } };
  const pullView = (p, l, fresh) => { const pl = l.pl; const u = D.UNIT_MAP[pl.id]; if (!u) return false; const r = PRANK.includes(pl.r) ? pl.r : u.rarity; const tr = pullTier(r, pl.h);
    const hide = r === 'secret' && pl.u !== Net.me && (!ownsCard(pl.id) || (pl.x && root.__tbBuild));
    let art = ''; if (!hide) { try { art = root.Art && root.Art.unitArt ? root.Art.unitArt(u, { owned: true }) : ''; } catch (e) { art = ''; } }
    p.className = `pl27 pl27-t${tr} pl27-${r}${pl.h ? ' pl27-holo' : ''}${fresh ? ' pl27-live' : ''}`;
    const fx = tr >= 3 ? `<span class="pl27-fx" aria-hidden="true">${'<i></i>'.repeat(tr >= 5 ? 8 : tr === 4 ? 6 : 4)}</span>` : '';
    p.innerHTML = `${fx}<span class="pl27-pic${hide ? ' pl27-hyper' : ''}" aria-hidden="true">${hide ? '<b class="pl27-q">?</b>' : art}</span><span class="pl27-ey">${pl.h ? 'Holo ' : ''}${PNAME[r]} pull</span><b class="pl27-nm">${esc(Net.name(pl.u))}</b><span class="pl27-is">pulled <em>${hide ? 'a Secret card' : esc(u.name)}</em></span>`;
    return true; };
  if (PULL_ON()) { const st = document.createElement('style'); st.textContent = `.g-chat .msg>p.pl27{justify-self:stretch!important;max-width:none!important;position:relative;overflow:hidden;isolation:isolate;display:grid;grid-template-columns:auto minmax(0,1fr);grid-template-rows:auto auto auto;column-gap:12px;align-items:center;text-align:left;padding:10px 14px 10px 10px;border-radius:16px!important;--pc:#b8c0cc;background:linear-gradient(110deg,#0c1528 40%,color-mix(in srgb,var(--pc) 16%,#0c1528))!important;border:1px solid color-mix(in srgb,var(--pc) 55%,transparent)}
.pl27-rare{--pc:#4ac0ff!important}.pl27-epic{--pc:#c48aff!important}.pl27-legendary{--pc:#ffb23f!important}.pl27-mythic{--pc:#ff5a8a!important}.pl27-secret{--pc:#5ff0c8!important}
.pl27-pic{grid-row:1/4;width:56px;aspect-ratio:2/3;border-radius:9px;overflow:hidden;border:2px solid var(--pc);background:#070d18;display:grid;place-items:center;position:relative;z-index:2}.pl27-pic svg{width:100%;height:100%;display:block}
.pl27-q{font:800 26px Oxanium,sans-serif;color:#eafff8;position:relative;z-index:1;text-shadow:0 0 8px #5ff0c8}
.pl27-ey{font:800 11px Oxanium,sans-serif;letter-spacing:.04em;color:var(--pc);position:relative;z-index:2}.pl27-nm{font-size:15px;position:relative;z-index:2}.pl27-is{color:#c8d4ea;font-size:14px;position:relative;z-index:2}.pl27-is em{font-style:normal;color:#fff;font-weight:700}
.pl27-t1{box-shadow:inset 3px 0 0 var(--pc)}
.pl27-t2{box-shadow:0 0 14px -6px var(--pc),inset 3px 0 0 var(--pc);border-color:var(--pc)!important}
.pl27-t2::before{content:'';position:absolute;inset:0;z-index:0;border-radius:inherit;background:radial-gradient(60% 120% at 0 50%,color-mix(in srgb,var(--pc) 30%,transparent),transparent 70%);opacity:.6}
.pl27-live.pl27-t2::before{animation:pl27o 3s ease-in-out infinite}
.pl27-t3,.pl27-t4,.pl27-t5{border-color:var(--pc)!important;padding-block:14px!important}
.pl27-t3{background:linear-gradient(110deg,#1a1408 30%,color-mix(in srgb,var(--pc) 26%,#0c1528))!important;box-shadow:0 0 20px -6px var(--pc)}
.pl27-t4{background:radial-gradient(130% 160% at 0 50%,color-mix(in srgb,var(--pc) 36%,#0c1528),#070912)!important;box-shadow:0 0 26px -6px var(--pc)}
.pl27-t5{background:radial-gradient(140% 170% at 0 50%,color-mix(in srgb,var(--pc) 44%,#061018),#02050a)!important;box-shadow:0 0 32px -4px var(--pc);padding-block:18px!important}
.pl27-t3{--pw:62px}.pl27-t4{--pw:66px}.pl27-t5{--pw:72px}.pl27-t3 .pl27-pic,.pl27-t4 .pl27-pic,.pl27-t5 .pl27-pic{width:var(--pw)}.pl27-t4 .pl27-nm,.pl27-t5 .pl27-nm{font-size:16.5px}
.pl27-t3::before,.pl27-t4::before,.pl27-t5::before{content:'';position:absolute;z-index:0;left:calc(var(--pw,62px) / 2 + 12px - 100px);top:50%;width:200px;height:200px;margin-top:-100px;background:repeating-conic-gradient(from 0deg,color-mix(in srgb,var(--pc) 38%,transparent) 0 6deg,transparent 6deg 22deg);border-radius:50%;-webkit-mask:radial-gradient(closest-side,#000 30%,transparent);mask:radial-gradient(closest-side,#000 30%,transparent);opacity:.7}
.pl27-t5::before{width:260px;height:260px;margin-top:-130px;left:calc(var(--pw,72px) / 2 + 12px - 130px);background:repeating-conic-gradient(from 0deg,color-mix(in srgb,var(--pc) 55%,transparent) 0 3deg,transparent 3deg 12deg);opacity:.9}
.pl27-live.pl27-t3::before{animation:pl27r 14s linear infinite}.pl27-live.pl27-t4::before{animation:pl27r 9s linear infinite}.pl27-live.pl27-t5::before{animation:pl27r 5s linear infinite}
.pl27-live.pl27-t3 .pl27-pic,.pl27-live.pl27-t4 .pl27-pic{animation:pl27b 2.6s ease-in-out infinite}.pl27-live.pl27-t5 .pl27-pic{animation:pl27b 1.8s ease-in-out infinite}
.pl27-fx{position:absolute;inset:0;z-index:1;pointer-events:none}.pl27-fx i{position:absolute;width:4px;height:4px;border-radius:50%;background:var(--pc);opacity:.0}
.pl27-t5 .pl27-fx i{width:5px;height:5px;background:#eafff8}
.pl27-fx i:nth-child(1){left:14%;top:22%}.pl27-fx i:nth-child(2){left:34%;top:76%}.pl27-fx i:nth-child(3){left:56%;top:18%}.pl27-fx i:nth-child(4){left:78%;top:68%}.pl27-fx i:nth-child(5){left:90%;top:28%}.pl27-fx i:nth-child(6){left:46%;top:52%}.pl27-fx i:nth-child(7){left:66%;top:40%}.pl27-fx i:nth-child(8){left:24%;top:46%}
.pl27-live .pl27-fx i{animation:pl27k 2.6s ease-out infinite}.pl27-live .pl27-fx i:nth-child(2n){animation-delay:.65s}.pl27-live .pl27-fx i:nth-child(3n){animation-delay:1.3s}.pl27-live .pl27-fx i:nth-child(4n){animation-delay:1.95s}
.pl27-hyper{background:#02060e!important;overflow:hidden}
.pl27-hyper::before{content:'';position:absolute;inset:-60%;background:repeating-conic-gradient(from 0deg at 50% 50%,rgba(220,255,250,.9) 0 .6deg,transparent .6deg 9deg);-webkit-mask:radial-gradient(closest-side,transparent 8%,#000 40%,transparent 75%);mask:radial-gradient(closest-side,transparent 8%,#000 40%,transparent 75%)}
.pl27-hyper::after{content:'';position:absolute;inset:0;background:radial-gradient(circle at 50% 50%,rgba(95,240,200,.55),transparent 45%)}
.pl27-live .pl27-hyper::before{animation:pl27h 1.4s linear infinite}
.pl27-holo .pl27-pic::after{content:'';position:absolute;inset:0;background:linear-gradient(130deg,transparent 20%,rgba(255,120,240,.35),rgba(120,220,255,.35),transparent 80%);mix-blend-mode:screen}
@keyframes pl27o{50%{opacity:1}}@keyframes pl27r{to{transform:rotate(360deg)}}@keyframes pl27b{50%{transform:translateY(-3px) scale(1.04)}}
@keyframes pl27k{0%{opacity:0;transform:scale(.4)}25%{opacity:1}100%{opacity:0;transform:translateY(-16px) scale(1.3)}}
@keyframes pl27h{from{transform:scale(.55)}to{transform:scale(1.15)}}
@media (prefers-reduced-motion:reduce){.pl27,.pl27 *,.pl27::before,.pl27 *::before{animation:none!important}}
.pa27-set .pa27-min{margin-top:10px}.pa27-set .lb{display:block;font-size:13px;color:#9fb0d2;margin-bottom:6px}
.pa27-chips{display:flex;flex-wrap:wrap;gap:8px}
.pa27-c{--pc:#8fd0ff;min-height:40px;padding:8px 14px;border-radius:999px;border:1px solid #2a3a5a;background:#0b1428;color:#9fb0d2;font:700 13.5px Oxanium,sans-serif;cursor:pointer;transition:background .15s,color .15s,box-shadow .15s}
.pa27-c.on{color:#fff;border-color:var(--pc);background:color-mix(in srgb,var(--pc) 26%,#0b1428);box-shadow:0 0 12px -3px var(--pc),inset 0 0 0 1px color-mix(in srgb,var(--pc) 40%,transparent)}
.pa27-all.on{--pc:#ffffff;background:#1f3a6a}
.pa27-c:focus-visible{outline:2px solid #fff;outline-offset:2px}`; document.head.appendChild(st); }
  // ---- Rivalry challenges (2.7 test build until approved) ----
  // On the Members list, challenge a guildmate to a rivalry. Accepted, your friendlies against each other keep a
  // running record: Friendly, then Heated (6+ games), then Nemesis (10+ games and close). Everything is worked out
  // when a screen draws; nothing runs in the background.
  // On for everyone (approved Dec 22). Set RV_LIVE to false to switch rivalries and bets off again.
  const RV_LIVE = true;
  const RV_ON = () => RV_LIVE || !!root.__tbBuild;
  const RV = () => { const h = S(); h.rv = h.rv || {}; return h.rv; };
  const rvLvl = (r) => { const n = r.w + r.l; const d = Math.abs(r.w - r.l); return n >= 20 && d <= 5 ? 'arch' : n >= 10 && d <= 3 ? 'nemesis' : n >= 6 ? 'heated' : 'friendly'; };
  const RV_ICON = { friendly: '⚔', heated: '⚔', nemesis: '🔥', arch: '⚡' };
  const RV_MAX = 3; // rivals at once, any level, plus challenges still waiting
  const RVNAME = { friendly: 'Friendly rival', heated: 'Heated rival', nemesis: 'Nemesis', arch: 'Arch-Nemesis' };
  const rvAllowed = (gid) => { const g = gOf(gid); return RV_ON() && !S().norv && g.rv !== false; };
  const isBotU = (u) => !!(HN.isBotUid && HN.isBotUid(u)) || /^npc:/.test(String(u));
  let lastTs27 = 0; const uts27 = (t) => { lastTs27 = Math.max(t, lastTs27 + 1); return lastTs27; };
  const npcLine = (gid, uid, t, extra, wait) => { const h = S(); h.npcChat = h.npcChat || []; h.npcChat.push({ g: gid, uid, t, ts: uts27(Date.now() + (wait || 0)), ...(extra || {}) }); HN.save(); setTimeout(() => { try { if (SO.gtabNow() === 'chat') SO.rerender(); } catch (e) { /* */ } }, (wait || 0) + 300); };
  // Bots answer by themselves; in the test build the test pilots do too, so the flow can be tried end to end.
  const autoU = (u) => isBotU(u) || (!!root.__tbBuild && /^fake\d|^tb:/.test(String(u)));
  const otherLine = (gid, uid, t, extra, wait) => { if (/^npc_/.test(gid)) return npcLine(gid, uid, t, extra, wait);
    setTimeout(() => { try { const doc = SO.G.chat.find((c) => c.uid === uid) || (SO.G.chat.push({ uid, g: gid, msgs: [] }), SO.G.chat[SO.G.chat.length - 1]); doc.msgs = (doc.msgs || []).concat({ g: gid, t, ts: uts27(Date.now()), ...(extra || {}) }); if (SO.gtabNow() === 'chat') SO.rerender(); } catch (e) { /* */ } }, wait || 0); };
  const RV_TTL = 864e5;
  const rvAns = (lines) => { const a = new Map(); lines.forEach((l) => { const v = l.rv; if (v && v.u && (v.ok || v.no) && !v.res) { const k = `${v.to}>${v.u}`; a.set(k, Math.max(a.get(k) || 0, l.ts)); } }); return a; };
  // My challenges still waiting on an answer: target -> sent time.
  const rvPend = (gid) => { const L = SO.chatLines(gid); const a = rvAns(L); const out = new Map(); L.forEach((l) => { const v = l.rv; if (v && v.u === Net.me && v.to && !v.ok && !v.no && !v.res && Date.now() - l.ts < RV_TTL && !((a.get(`${v.u}>${v.to}`) || 0) > l.ts)) out.set(v.to, l.ts); }); return out; };
  const rvNoRecent = (gid, uid) => SO.chatLines(gid).some((l) => l.rv && l.rv.no && l.rv.u === uid && l.rv.to === Net.me && Date.now() - l.ts < RV_TTL);
  const hrs = (ms) => { const h = Math.max(1, Math.ceil(ms / 36e5)); return `${h} hour${h === 1 ? '' : 's'}`; };
  const rvStart = (uid) => { const r = RV(); if (!r[uid]) { r[uid] = { w: 0, l: 0, at: Date.now() }; HN.save(); } return r[uid]; };
  const rvChallenge = async (uid) => { const gid = SO.myGuildId(); if (!uid || uid === Net.me || uid === 'me' || !gid || !rvAllowed(gid)) return; if (RV()[uid]) return toast(`You and ${Net.name(uid)} are already rivals.`);
    const pend = rvPend(gid).get(uid); if (pend) return toast(`Your challenge to ${Net.name(uid)} is still waiting. It runs out in ${hrs(RV_TTL - (Date.now() - pend))}.`);
    if (rvNoRecent(gid, uid)) return toast(`${Net.name(uid)} turned it down. You can ask again tomorrow.`);
    if (Object.keys(RV()).length + rvPend(gid).size >= RV_MAX) return toast(`You can have ${RV_MAX} rivals at a time. End one from the Members list (tap their record) to make room.`);
    const ok = await UI.confirmBox(`Challenge ${Net.name(uid)} to a rivalry?`, 'If they accept, your friendlies against each other keep a running record. Play 6 and it turns Heated; 10 close games and you\'re Nemeses.', 'Send challenge');
    if (!ok) return; await send27(`challenged ${Net.name(uid)} to a rivalry`, { rv: { u: Net.me, to: uid } }, (m) => m.rv && m.rv.to === uid && !m.rv.ok && !m.rv.no);
    if (!autoU(uid)) { toast(`Challenge sent. ${Net.name(uid)} has 24 hours to answer. Only the two of you can see it until they accept.`); return; }
    const yes = (hashS27(`${uid}:${Net.me}:rv:${Math.floor(Date.now() / RV_TTL)}`) % 10) < 7;
    if (yes) otherLine(gid, uid, pickS27(['accepted the rivalry. 0-0, let\'s go', 'you\'re on. hope you like losing lol', 'accepted. this is gonna be fun']), { rv: { u: uid, to: Net.me, ok: 1 } }, 3500 + Math.random() * 3000);
    else otherLine(gid, uid, 'declined the rivalry challenge', { rv: { u: uid, to: Net.me, no: 1 } }, 3500 + Math.random() * 3000); };
  // Test build: a guild pilot challenges you (shows in any guild).
  const rvIncoming = () => { const gid = SO.myGuildId(); if (!gid) return false; const R = RV(); const mine = new Set(SO.chatLines(gid).filter((l) => l.rv && l.rv.to === Net.me && !l.rv.ok && !l.rv.no && !l.rv.res && Date.now() - l.ts < RV_TTL).map((l) => l.rv.u));
    const no = S().rvNo || {}; const who = (SO.membersOf ? SO.membersOf(gid) : []).find((x) => x && x !== Net.me && x !== 'me' && !R[x] && !mine.has(x) && !(Date.now() - (no[x] || 0) < RV_TTL)); if (!who) return false;
    otherLine(gid, who, `challenged ${myTag()} to a rivalry`, { rv: { u: who, to: Net.me } }, 0); return Net.name(who); };
  const hashS27 = (x) => [...String(x)].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) | 0, 7) >>> 0;
  const pickS27 = (a) => a[Math.floor(Math.random() * a.length)];
  // A friendly against a rival just ended (bot friendlies report here; player duels will too once this is live).
  // Each rivalry keeps an overall record plus one series per battle type (Classic, Mirror Match, Draft Duel, Triple
  // Draft, Level Field) and per side (Ground, Fleet). info: { fm, kind, bet } from the battle that just ended.
  const RVM = ['classic', 'mirror', 'draft', 'triple', 'level'];
  const mName = (fm) => (HN.fr26 && HN.fr26.NAME[fm]) || 'Classic';
  const rvSer = (r, key) => { r.m = r.m || {}; return r.m[key] || { w: 0, l: 0 }; };
  const rvResult = (uid, won, info) => { const r = RV()[uid]; if (!r) return; const before = rvLvl(r); if (won) r.w++; else r.l++;
    const fm = RVM.includes(info && info.fm) ? info.fm : 'classic'; const side = info && info.kind === 'ship' ? 'fleet' : 'ground';
    r.m = r.m || {}; [fm, side].forEach((k) => { const x = r.m[k] = r.m[k] || { w: 0, l: 0 }; if (won) x.w++; else x.l++; }); HN.save(); const after = rvLvl(r);
    const bet = (info && info.bet) | 0; const gid = SO.myGuildId(); const g = gid ? gOf(gid) : {}; if (!gid || (g.rvp === false && !bet)) return;
    // Against a real player only the winner posts, so the result shows once.
    if (!won && !isBotU(uid) && !autoU(uid)) return;
    const me = myTag(); const them = Net.name(uid); const x = r.m[fm]; const lead = r.w === r.l ? `tied ${r.w}-${r.l}` : `${r.w > r.l ? me : them} ${Math.max(r.w, r.l)}-${Math.min(r.w, r.l)}`;
    const head = bet ? `${won ? me : them} won ${fmt(bet)} Beskar from ${won ? them : me}` : `${won ? `${me} beat ${them}` : `${them} beat ${me}`}`;
    const sub = `${mName(fm)} ${Math.max(x.w, x.l)}-${Math.min(x.w, x.l)} · ${lead} ${RVNAME[after]} overall`;
    const txt = `${head} · ${sub}`; const rx = { rv: { u: won ? Net.me : uid, to: won ? uid : Net.me, res: 1, lv: after, up: after !== before ? 1 : 0, fm, h: head, s: sub, ...(bet ? { bet } : {}) } };
    if (/^npc_/.test(gid)) npcLine(gid, uid, txt, rx, 1500); else send27(txt, rx, (m) => m.rv && m.rv.res && m.t === txt);
    rvTalk(gid, uid, r, before, after, me, them); };
  const weekTop = (gid) => { try { return SO.membersOf(gid).map((u) => ({ u: u === 'me' ? Net.me : u, w: SO.weekPoints ? SO.weekPoints(u) : 0 })).sort((a, b) => b.w - a.w).slice(0, 5).map((x) => x.u); } catch (e) { return []; } };
  const RV_TALK = {
    nemesis: ['ok {a} and {b} are actual nemeses now lol', '{a} vs {b} again?? this rivalry is unreal', 'the {a} and {b} thing is getting spicy 🍿', '{rec}. someone end this already 😂', 'nemesis arc unlocked'],
    arch: ['{a} and {b}, 20+ games and still this close. legendary', 'arch-nemeses. we are witnessing history', 'this is the rivalry of the guild fr'],
    iconic: ['honestly {a} vs {b} is a good rivalry', 'this is actually a great rivalry', '{a} and {b} going at it again, love to see it'] };
  const rvTalk = (gid, uid, r, before, after, me, them) => { try {
    const big = after === 'nemesis' || after === 'arch'; const top = weekTop(gid); const iconic = r.w + r.l >= 6 && top.includes(Net.me) && top.includes(uid);
    const chance = big ? (after !== before ? 0.7 : 0.2) : iconic ? 0.06 : 0; if (Math.random() >= chance) return;
    // At most one comment per rivalry every 6 hours, so it stays a now-and-then thing.
    const h = S(); h.rvTalk = h.rvTalk || {}; if (Date.now() - (h.rvTalk[uid] || 0) < 6 * 36e5) return; h.rvTalk[uid] = Date.now(); HN.save();
    const crew = SO.membersOf(gid).filter((u) => u && u !== uid && u !== Net.me && u !== 'me' && autoU(u)); if (!crew.length) return;
    const by = crew[Math.floor(Math.random() * crew.length)]; const pool = RV_TALK[big ? after : 'iconic'];
    const rec = `${Math.max(r.w, r.l)}-${Math.min(r.w, r.l)}`; const line = pickS27(pool).replace('{a}', me).replace('{b}', them).replace('{rec}', rec);
    otherLine(gid, by, line, null, 4500 + Math.random() * 5000); } catch (e) { /* */ } };
  HN.rv27 = { result: (u, w, i) => rvDone(u, w, i), quit: (u) => rvQuit(u), bets: () => BETS(), start: rvStart, challenge: rvChallenge, incoming: rvIncoming, pending: () => { const g = SO.myGuildId(); return g ? [...rvPend(g).keys()] : []; }, all: () => RV(), lvl: rvLvl };
  // Private cards: a challenge is seen only by the two pilots until it's accepted; a decline (or no answer in 24 hours)
  // is seen only by the challenger, then fades away for good.
  const RV_FADE = 9000;
  const rvGone = (m, key) => { const h = S(); const g = h.rvGone = h.rvGone || {}; const now = Date.now(); if (!g[key]) { g[key] = now; Object.keys(g).forEach((k) => { if (now - g[k] > 30 * 864e5) delete g[k]; }); HN.save(); }
    const left = RV_FADE - (now - g[key]); if (left <= 0) { m.hidden = true; m.style.display = 'none'; return false; }
    m.classList.add('rv27-fade'); m.style.animationDelay = `${-(RV_FADE - left)}ms`; setTimeout(() => { m.hidden = true; m.style.display = 'none'; }, left); return true; };
  const hideMsg = (m) => { m.hidden = true; m.style.display = 'none'; };
  // Your Nemesis (and Arch-Nemesis) wears a small mark next to their name in chat. Only you see it.
  const rvMarks = (body) => { const R = RV(); Object.keys(R).forEach((u) => { const lv = rvLvl(R[u]); if (lv !== 'nemesis' && lv !== 'arch') return;
    body.querySelectorAll(`.g-chat .pf-chip[data-uid="${CSS.escape(u)}"] .nm b`).forEach((b) => { if (!b.querySelector('.rv27-nm')) b.insertAdjacentHTML('beforeend', `<i class="rv27-nm" title="Your ${esc(RVNAME[lv])}">${RV_ICON[lv]}</i>`); }); }); };
  const rvRibbon = (uid) => { if (!RV_ON() || !uid || uid === 'me') return ''; const r = RV()[uid]; if (!r) return ''; const lv = rvLvl(r);
    return `<span class="rv27-pf rv27-${lv}">${RV_ICON[lv]} Your ${esc(RVNAME[lv])} · ${r.w}-${r.l}</span>`; };
  const rvView = (p, l, m, ans) => { const v = l.rv; const nmOf = (u, cap) => (u === Net.me ? (cap ? 'You' : 'you') : Net.name(u)); const a = nmOf(v.u, true); const b = nmOf(v.to);
    if (v.no) { if (v.to !== Net.me) { hideMsg(m); return false; } if (!rvGone(m, `${l.uid}|${l.ts}`)) return false;
      p.className = 'rv27 rv27-no'; p.innerHTML = `<span class="rv27-ey">⚔ Rivalry declined</span><b class="rv27-t">${esc(Net.name(v.u))} declined your challenge</b><span class="rv27-s">Only you can see this.</span>`; return true; }
    if (!v.ok && !v.res) { const mineSide = v.u === Net.me || v.to === Net.me; const done = (ans.get(`${v.u}>${v.to}`) || 0) > l.ts; const old = Date.now() - l.ts >= RV_TTL;
      if (!mineSide || done || (v.to === Net.me && (old || (S().rvNo || {})[v.u] > l.ts))) { hideMsg(m); return false; }
      if (v.u === Net.me && old) { if (!rvGone(m, `${l.uid}|${l.ts}`)) return false; p.className = 'rv27 rv27-no'; p.innerHTML = `<span class="rv27-ey">⚔ Rivalry declined</span><b class="rv27-t">${esc(Net.name(v.to))} didn't answer within 24 hours</b><span class="rv27-s">Only you can see this.</span>`; return true; }
      if (v.u === Net.me) { p.className = 'rv27 rv27-ask'; p.innerHTML = `<span class="rv27-ey">⚔ Rivalry challenge · waiting</span><b class="rv27-t">You challenged ${esc(Net.name(v.to))}</b><span class="rv27-s">Only you two can see this. They have ${hrs(RV_TTL - (Date.now() - l.ts))} to answer.</span>`; return true; } }
    if (v.res) { p.className = `rv27 rv27-${v.lv || 'friendly'}${v.bet ? ' rv27-won' : ''}`; p.innerHTML = `<span class="rv27-ey">${v.bet ? `${IC_BSK} Beskar bet · ` : ''}${RV_ICON[v.lv] || '⚔'} ${esc(RVNAME[v.lv] || 'Rivalry')}${v.up ? ' · level up!' : ''}</span><b class="rv27-t">${esc(v.h || l.t)}</b>${v.s ? `<span class="rv27-s">${esc(v.s)}</span>` : ''}`; return true; }
    if (v.ok) { p.className = 'rv27 rv27-friendly'; p.innerHTML = `<span class="rv27-ey">⚔ Rivalry on</span><b class="rv27-t">${esc(a)} accepted ${v.to === Net.me ? 'your' : `${esc(b)}'s`} challenge</b><span class="rv27-s">${v.u === Net.me || v.to === Net.me ? 'Your friendlies against each other now keep score.' : 'Friendlies between them now keep score.'}</span>`; return true; }
    const forMe = v.to === Net.me && !RV()[v.u];
    p.className = 'rv27 rv27-ask'; p.innerHTML = `<span class="rv27-ey">⚔ Rivalry challenge</span><b class="rv27-t">${esc(a)} challenged ${esc(b)}</b>${forMe ? `<span class="rv27-s">Only you two can see this until you accept.</span><span class="rv27-b"><button type="button" class="hn-btn gold" data-rv27y="${esc(v.u)}">Accept</button><button type="button" class="hn-btn ghost" data-rv27n="${esc(v.u)}">Decline</button></span>` : ''}`; return true; };
  document.addEventListener('click', async (e) => { const t = e.target.closest && e.target.closest('[data-rv27c],[data-rv27y],[data-rv27n],[data-rv27e]'); if (!t) return; e.preventDefault(); e.stopPropagation();
    if (t.dataset.rv27e && !t.hasAttribute('data-rv27end')) return rvSheet(t.dataset.rv27e);
    if (t.dataset.rv27e) { const u = t.dataset.rv27e; const r = RV()[u]; if (!r) return; const lv = rvLvl(r);
      const ok = await UI.confirmBox(`${RV_ICON[lv]} ${RVNAME[lv]}: ${Net.name(u)}`, `Your record: ${r.w} wins, ${r.l} losses. End this rivalry? The record is cleared and it frees a rival spot (you can have ${RV_MAX}).`, 'End rivalry');
      if (ok) { delete RV()[u]; Object.values(BETS()).forEach((b) => { if (b.u === u && (b.st === 'offer' || b.st === 'on')) pay(b, 'refund'); }); HN.save(); toast(`Rivalry with ${Net.name(u)} ended.`); SO.rerender(); } return; }
    if (t.dataset.rv27c) return rvChallenge(t.dataset.rv27c);
    if (t.dataset.rv27y) { const u = t.dataset.rv27y; if (Object.keys(RV()).length >= RV_MAX) return toast(`You already have ${RV_MAX} rivals. End one from the Members list first, or decline.`); rvStart(u); await send27(`accepted ${Net.name(u)}'s rivalry challenge`, { rv: { u: Net.me, to: u, ok: 1 } }, (m) => m.rv && m.rv.ok && m.rv.to === u); return; }
    if (t.dataset.rv27n) { const u = t.dataset.rv27n; const h = S(); h.rvNo = h.rvNo || {}; h.rvNo[u] = Date.now(); HN.save(); toast('Challenge declined. Only they will see it.'); SO.rerender(); const gid = SO.myGuildId();
      if (gid && /^npc_/.test(gid)) return; await send27('declined the rivalry challenge', { rv: { u: Net.me, to: u, no: 1 } }, (m) => m.rv && m.rv.no && m.rv.to === u); } }, true);
  // Members list: a record chip for rivals, a Rival button for everyone else.
  const rvMembers = (body, gid) => { if (!rvAllowed(gid)) return; const R = RV(); const P = rvPend(gid);
    body.querySelectorAll('.g-row .pf-chip[data-uid]').forEach((c) => { const uid = c.dataset.uid; if (!uid || uid === Net.me || uid === 'me' || c.parentNode.querySelector('.rv27-m')) return; const r = R[uid];
      const html = r ? `<button type="button" class="rv27-m rv27-${rvLvl(r)}" data-rv27e="${esc(uid)}" title="${esc(RVNAME[rvLvl(r)])} · tap to see or end">${RV_ICON[rvLvl(r)]} ${r.w}-${r.l}</button>` : P.has(uid) ? `<span class="rv27-m rv27-sent" title="Waiting for an answer">⚔ Sent</span>` : `<button type="button" class="rv27-m rv27-go" data-rv27c="${esc(uid)}" aria-label="Challenge ${esc(Net.name(uid))} to a rivalry">⚔ Rival</button>`;
      c.insertAdjacentHTML('afterend', html); }); };
  const rvSec = (gid) => { const g = gOf(gid); return `<div class="hn-sec"><h3>Rivalries</h3><p class="muted small" style="margin:0 0 8px">Members can challenge each other to a rivalry. Friendlies between rivals keep a running record: Friendly, Heated, then Nemesis.</p>
    ${sw27(g.rv !== false, 'data-rv27s="rv"', 'Allow rivalry challenges')}<p class="muted small" style="margin:2px 0 8px">Example: “Kash challenged Rhett to a rivalry.”</p>
    ${sw27(g.rvp !== false, 'data-rv27s="rvp"', 'Rivalry posts in chat')}<p class="muted small" style="margin:2px 0 0">Example: “Kash beat Rhett · rivalry 7-6 Kash”</p></div>`; };
  document.addEventListener('change', (e) => { const t = e.target.closest && e.target.closest('[data-rv27s],[data-rv27me]'); if (!t) return;
    if (t.dataset.rv27me != null) { S().norv = !t.checked; HN.save(); toast(t.checked ? 'Rivalries are on.' : 'Rivalries are off.'); return; }
    const gid = SO.myGuildId(); if (!gid || !canMine('chat', gid)) return; save27(gid, { [t.dataset.rv27s]: !!t.checked }, 'Saved.'); });
  // ---- Rivalry battles and Beskar bets (2.7 test build until approved) ----
  // Tap a rival's record on the Members list: the overall record, one row per battle type, a Battle button and End
  // rivalry. A battle can carry a Beskar bet: the same amount from each pilot, taken out of both accounts when the bet
  // is agreed, so if one leaves the other still gets paid. Leaving before the first turn refunds both. Bets need
  // level 25, both pilots in the same guild, and at most 5 bet battles a day. Bots take bets or turn them down.
  const BET_AMTS = [100, 250, 500, 1000, 2000]; const BET_DAY = 5; const BET_LVL = 25; const BET_TTL = 864e5;
  const BETS = () => { const h = S(); h.rvBets = h.rvBets || {}; return h.rvBets; };
  const myLvl = () => ((root.Player.state.account || {}).level | 0);
  const bDay = () => Math.floor(Date.now() / 864e5);
  const betsToday = () => { const b = S().rvBd; return b && b.d === bDay() ? b.n | 0 : 0; };
  const betCount = (k) => { const h = S(); const d = bDay(); if (!h.rvBd || h.rvBd.d !== d) h.rvBd = { d, n: 0 }; h.rvBd.n = Math.max(0, (h.rvBd.n | 0) + k); };
  const bskHave = () => S().beskar | 0;
  const bskAdd = (n) => { const h = S(); h.beskar = (h.beskar | 0) + n; };
  const isAuto = (u) => isBotU(u) || autoU(u);
  const sameGuild = (u) => { const gid = SO.myGuildId(); try { return !!gid && SO.membersOf(gid).includes(u); } catch (e) { return false; } };
  const betOk = (u, a) => { if (myLvl() < BET_LVL) return 'Bets unlock at level 25.'; if (!sameGuild(u)) return 'Bets are only between rivals in the same guild.';
    if (betsToday() >= BET_DAY) return `That's ${BET_DAY} bet battles today. More tomorrow.`; if (bskHave() < a) return `You need ${fmt(a)} Beskar for that bet.`;
    if (Object.values(BETS()).some((b) => b.st !== 'done' && b.u === u)) return `You already have a bet open with ${Net.name(u)}.`; return ''; };
  const betOf = (u, sts) => Object.values(BETS()).find((b) => b.u === u && sts.includes(b.st));
  const pay = (b, out) => { if (!b || b.st === 'done') return; b.st = 'done'; b.out = out; b.end = Date.now();
    if (out === 'won') bskAdd(b.a * 2); else if (out === 'refund') { bskAdd(b.a); betCount(-1); }
    const B = BETS(); Object.keys(B).forEach((k) => { if (B[k].st === 'done' && Date.now() - (B[k].end || 0) > 3 * 864e5) delete B[k]; }); HN.save(); };
  let turns27 = 0; const turnsNow = () => { try { const b = root.BattleUI && root.BattleUI.battle; return b ? b.turnCount | 0 : 0; } catch (e) { return 0; } };
  if (UI.hooks) (UI.hooks.battleEnd = UI.hooks.battleEnd || []).unshift((b) => { turns27 = b ? b.turnCount | 0 : 0; });
  // A battle against a rival ended. Fewer than 2 turns (nobody acted) refunds the bet and leaves the record alone.
  const rvDone = (u, won, info) => { const b = betOf(u, ['live', 'on']); if (b && turns27 < 2) { pay(b, 'refund'); toast(`Bet refunded: the battle ended before the first turn. ${fmt(b.a)} Beskar back.`); return; }
    rvResult(u, won, { ...(info || {}), bet: b ? b.a : 0 }); if (b) { pay(b, won ? 'won' : 'lost'); if (won) toast(`You won ${fmt(b.a)} Beskar from ${Net.name(u)}!`); } };
  // Left a bot battle early: before the first turn refunds, after it counts as a loss.
  const rvQuit = (u) => { const b = betOf(u, ['live']); if (!b) return; const t = turnsNow(); turns27 = t; if (t < 2) { pay(b, 'refund'); toast(`Bet refunded. ${fmt(b.a)} Beskar back.`); return; } rvResult(u, false, { fm: b.fm, kind: b.k, bet: b.a }); pay(b, 'lost'); };
  // Live friendlies against a rival (real players) count too.
  if (HN.duelDone && !HN.duelDone.__rv27) { const base = HN.duelDone; HN.duelDone = function (p, won) { try { const M = HN.Duel && HN.Duel.match; if (RV_ON() && M && M.fr && M.by && RV()[M.by] && M.result !== 'draw') rvDone(M.by, won, { fm: M.fm || 'classic', kind: M.kind }); } catch (e) { /* */ } return base.apply(this, arguments); }; HN.duelDone.__rv27 = 1; }
  // The page closed mid-battle: remember whether the first turn had happened, so the next visit settles it fairly.
  addEventListener('pagehide', () => { try { const B = BETS(); const t = turnsNow(); let ch = false; Object.values(B).forEach((b) => { if ((b.st === 'live' || b.st === 'on') && t >= 2 && root.BattleUI && root.BattleUI.params) { const p = root.BattleUI.params; const opp = p.hn === 'botfr' ? p.uid : p.hn === 'duel' && HN.Duel && HN.Duel.match ? HN.Duel.match.by : null; if (opp === b.u) { b.started = 1; ch = true; } } }); if (ch) HN.save(); } catch (e) { /* */ } });
  const betSweep = () => { if (!RV_ON()) return; try { if (UI.App.battleActive) return; const now = Date.now(); Object.values(BETS()).forEach((b) => { if (b.st === 'done') return;
    if (b.started) { rvResult(b.u, false, { fm: b.fm, kind: b.k, bet: b.a }); pay(b, 'lost'); return; }
    if (b.st === 'live' && now - (b.lt || b.at) > 30 * 60000) { pay(b, 'refund'); return; }
    if ((b.st === 'offer' || b.st === 'on') && now - b.at > BET_TTL) pay(b, 'refund'); }); } catch (e) { /* */ } };
  setTimeout(betSweep, 5000);
  // Small drawn icons (no emoji): Ground trooper helmet, Fleet starfighter, a Beskar ingot.
  const SVG27 = (d, vb) => `<svg class="ic27" viewBox="${vb || '0 0 24 24'}" aria-hidden="true">${d}</svg>`;
  const IC_GROUND = SVG27('<path d="M2 20l6.5-10 3.5 5 2.5-3.5L22 20z" fill="currentColor"/><path d="M8.5 10l1.8 2.7-1.8-.9-1.6 1z" fill="#e8f0f8"/>');
  const IC_FLEET = SVG27('<path d="M12 2l2.2 7.5L21 13v2l-6.6-1.4L13 20l2.5 1.6V23L12 22l-3.5 1v-1.4L11 20l-1.4-6.4L3 15v-2l6.8-3.5z" fill="currentColor"/>');
  const IC_BSK = SVG27('<path d="M5 9h14l3 8H2z" fill="#9fb2c6"/><path d="M5 9h14l-2 2H7z" fill="#e8f0f8"/><path d="M2 17h20l-1.5 2h-17z" fill="#5f7286"/>');
  const MODE_ICON = { classic: '⚔', mirror: '⧉', draft: '◈', triple: '⚡', level: '⚖', ground: IC_GROUND, fleet: IC_FLEET };
  const rowRec = (x) => (x.w + x.l ? `${x.w}-${x.l}` : '—');
  const rvSheet = (u, pick) => { const r = RV()[u]; if (!r) return; const lv = rvLvl(r); const nm = Net.name(u);
    const rows = [...RVM.map((k) => [k, mName(k)]), ['ground', 'Ground'], ['fleet', 'Fleet']].map(([k, n]) => { const x = rvSer(r, k); const tot = x.w + x.l; return `<div class="rv27s-row${tot ? '' : ' none'}"><i aria-hidden="true">${MODE_ICON[k]}</i><span>${esc(n)}</span><em><b style="width:${tot ? Math.round(100 * x.w / tot) : 0}%"></b></em><strong>${rowRec(x)}</strong></div>`; }).join('');
    const lead = r.w === r.l ? 'All square' : r.w > r.l ? 'You lead' : `${esc(nm)} leads`;
    const m = UI.openModal(`<div class="hn-result rv27s rv27-${lv}" data-noswipe><p class="rv27-ey" style="margin:0">${RV_ICON[lv]} ${esc(RVNAME[lv])}</p><h3 style="margin:2px 0 6px">You vs ${esc(nm)}</h3>
      <div class="rv27s-big"><b>${r.w}</b><span>–</span><b>${r.l}</b></div><p class="rv27s-lead">${lead} · overall</p><div class="rv27s-rows">${rows}</div><div data-rv27pick></div>
      <div class="modal-actions"><button type="button" class="btn" data-rv27e="${esc(u)}" data-rv27end>End rivalry</button><button type="button" class="btn btn-primary" data-rv27bat>⚔ Battle</button></div></div>`, { small: true });
    const md = m.root; const st = { fm: 'classic', k: 'character', a: 0 };
    const pickHtml = () => { const canBet = myLvl() >= BET_LVL && sameGuild(u); const left = BET_DAY - betsToday();
      return `<div class="rv27p"><p class="rv27p-l">Battle type</p><div class="rv27p-c">${RVM.map((k) => `<button type="button" class="${st.fm === k ? 'on' : ''}" data-rv27fm="${k}">${MODE_ICON[k]} ${esc(mName(k))}</button>`).join('')}</div>
        <p class="rv27p-l">Side</p><div class="rv27p-c">${[['character', 'Ground', IC_GROUND], ['ship', 'Fleet', IC_FLEET]].map(([k, n, ic]) => `<button type="button" class="${st.k === k ? 'on' : ''}" data-rv27k="${k}">${ic} ${n}</button>`).join('')}</div>
        ${canBet ? `<p class="rv27p-l">Beskar bet <small>same from each of you · ${left > 0 ? `${left} of ${BET_DAY} left today` : 'none left today'} · you have ${fmt(bskHave())}</small></p><div class="rv27p-c">${[0, ...BET_AMTS].map((a) => `<button type="button" class="${st.a === a ? 'on' : ''}" data-rv27a="${a}" ${a && (a > bskHave() || left <= 0) ? 'disabled' : ''}>${a ? `${IC_BSK} ${fmt(a)}` : 'No bet'}</button>`).join('')}</div>${st.a ? `<p class="rv27p-n">Winner takes ${fmt(st.a * 2)} Beskar. Both stakes come out when the bet is agreed. Leaving before the first turn refunds both.</p>` : ''}` : ''}</div>`; };
    const showPick = () => { md.querySelector('.rv27s-rows').style.display = 'none'; md.querySelector('[data-rv27pick]').innerHTML = pickHtml(); const b = md.querySelector('[data-rv27bat]'); b.textContent = st.a ? `Offer bet · ${fmt(st.a)}` : 'Start battle'; b.dataset.go = '1'; };
    md.addEventListener('click', (e) => { const t = e.target.closest('button'); if (!t || t.disabled) return;
      if (t.dataset.rv27fm) { st.fm = t.dataset.rv27fm; showPick(); } else if (t.dataset.rv27k) { st.k = t.dataset.rv27k; showPick(); } else if (t.dataset.rv27a != null) { st.a = +t.dataset.rv27a | 0; showPick(); }
      else if ('rv27bat' in t.dataset) { if (!t.dataset.go) { showPick(); return; } m.close(); rvBattle(u, st.fm, st.k, st.a); } });
    if (pick) showPick(); };
  const launch = (u, fm, k) => { if (UI.App.battleActive) return toast('Finish your battle first.');
    if (isAuto(u)) { if (!HN.botBrain || !HN.botBrain.start) return toast('Battles are loading. Try again in a moment.'); if (HN.fr26) HN.fr26.srDrop(u); HN.botBrain.start(u, k, true, fm); return; }
    const on = HN.Duel && (HN.Duel.peers || []).some((p) => p.by === u); if (!on || !HN.Duel.challengeFriend) return toast(`${Net.name(u)} isn't online right now. Try again when they are.`);
    HN.Duel.challengeFriend({ peer: u, by: u, nm: Net.name(u) }, k, false, fm, null); };
  // A bot looks at the stake, its mood and the record before it answers.
  const botTakes = (u, a) => { const r = RV()[u] || { w: 0, l: 0 }; const base = { 100: 0.9, 250: 0.85, 500: 0.75, 1000: 0.6, 2000: 0.45 }[a] || 0.5;
    const mood = ((hashS27(`${u}:bet:${bDay()}`) % 21) - 10) / 100; const grudge = r.w - r.l >= 3 ? 0.12 : r.l - r.w >= 3 ? -0.08 : 0; return Math.random() < Math.min(0.95, Math.max(0.1, base + mood + grudge)); };
  const rvBattle = (u, fm, k, a) => { if (!RV()[u]) return; const nm = Net.name(u);
    if (!a) return launch(u, fm, k);
    const why = betOk(u, a); if (why) return toast(why);
    if (isAuto(u)) { toast(`Offering ${nm} a ${fmt(a)} Beskar bet…`); setTimeout(() => {
      if (!botTakes(u, a)) return toast(pickS27([`${nm} turned down the bet. Maybe a smaller one?`, `${nm}: "not today." Bet declined.`, `${nm} passed on the ${fmt(a)} Beskar bet.`]));
      if (betOk(u, a)) return toast(betOk(u, a)); const id = `b${Date.now().toString(36)}`; bskAdd(-a); betCount(1); BETS()[id] = { id, u, a, fm, k, st: 'live', at: Date.now(), lt: Date.now() }; HN.save();
      toast(`${nm} took the bet: ${fmt(a)} Beskar each. Winner takes ${fmt(a * 2)}.`); launch(u, fm, k); }, 1600 + Math.random() * 1400); return; }
    const id = `b${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`; bskAdd(-a); betCount(1); BETS()[id] = { id, u, a, fm, k, st: 'offer', at: Date.now(), mine: 1 }; HN.save();
    send27(`offered ${nm} a ${fmt(a)} Beskar bet battle`, { rb: { u: Net.me, to: u, id, a, fm, k } }, (x) => x.rb && x.rb.id === id);
    toast(`Bet offered. ${fmt(a)} Beskar is held until ${nm} answers (24 hours). Declined or no answer gives it back.`); };
  // Bet cards in chat (real players): only the two pilots ever see them.
  const rbAns = (lines) => { const a = new Map(); lines.forEach((l) => { const v = l.rb; if (v && v.id && (v.ok || v.no)) a.set(v.id, v.ok ? 'ok' : 'no'); }); return a; };
  const rbView = (p, l, m, ans) => { const v = l.rb; if (!v || !v.id) return false; const mine = v.u === Net.me; const forMe = v.to === Net.me; if (v.ok || v.no || (!mine && !forMe)) { hideMsg(m); return false; }
    const B = BETS(); const b = B[v.id]; const an = ans.get(v.id); const old = Date.now() - l.ts > BET_TTL; const what = `${esc(mName(v.fm))} · ${v.k === 'ship' ? 'Fleet' : 'Ground'} · ${fmt(v.a | 0)} Beskar each`;
    if (mine) { if (!b || b.st === 'done') { hideMsg(m); return false; }
      if (an === 'no') { pay(b, 'refund'); hideMsg(m); toast(`${Net.name(v.to)} turned down your bet. ${fmt(b.a)} Beskar back.`); return false; }
      if (an === 'ok' && b.st === 'offer') { b.st = 'on'; b.at = Date.now(); HN.save(); }
      p.className = 'rv27 rv27-ask rb27'; p.innerHTML = `<span class="rv27-ey">${IC_BSK} Bet battle${b.st === 'offer' ? ' · waiting' : ' · on!'}</span><b class="rv27-t">You vs ${esc(Net.name(v.to))}</b><span class="rv27-s">${what}. Only you two can see this.</span>${b.st !== 'offer' ? `<span class="rv27-b"><button type="button" class="hn-btn gold" data-rb27go="${esc(v.id)}">Start battle</button></span>` : ''}`; return true; }
    if (an || old || (B[v.id] && B[v.id].st === 'done')) { hideMsg(m); return false; }
    if (myLvl() < BET_LVL) { hideMsg(m); if (!(S().rbAuto || {})[v.id]) { const h = S(); h.rbAuto = h.rbAuto || {}; h.rbAuto[v.id] = 1; HN.save(); send27('declined the bet', { rb: { u: Net.me, to: v.u, id: v.id, no: 1 } }, (x) => x.rb && x.rb.id === v.id && x.rb.no); } return false; }
    const took = B[v.id] && B[v.id].st !== 'done';
    p.className = 'rv27 rv27-ask rb27'; p.innerHTML = `<span class="rv27-ey">${IC_BSK} Bet battle</span><b class="rv27-t">${esc(Net.name(v.u))} bets you</b><span class="rv27-s">${what}. Winner takes ${fmt((v.a | 0) * 2)}. Only you two can see this.</span>${took ? `<span class="rv27-s">You're in. ${esc(Net.name(v.u))} starts the battle.</span>` : `<span class="rv27-b"><button type="button" class="hn-btn gold" data-rb27y="${esc(v.id)}">Accept</button><button type="button" class="hn-btn ghost" data-rb27n="${esc(v.id)}">Decline</button></span>`}`; return true; };
  document.addEventListener('click', async (e) => { const t = e.target.closest && e.target.closest('[data-rb27y],[data-rb27n],[data-rb27go]'); if (!t) return; e.preventDefault(); e.stopPropagation(); const gid = SO.myGuildId(); if (!gid) return;
    const id = t.dataset.rb27y || t.dataset.rb27n || t.dataset.rb27go; const L = SO.chatLines(gid).find((l) => l.rb && l.rb.id === id && !l.rb.ok && !l.rb.no); const v = L && L.rb; if (!v) return;
    if (t.dataset.rb27go) { const b = BETS()[id]; if (!b || b.st === 'done') return; b.st = 'live'; b.lt = Date.now(); HN.save(); return launch(b.u, b.fm, b.k); }
    if (t.dataset.rb27n) { const h = S(); h.rbAuto = h.rbAuto || {}; h.rbAuto[id] = 1; HN.save(); await send27('declined the bet', { rb: { u: Net.me, to: v.u, id, no: 1 } }, (x) => x.rb && x.rb.id === id && x.rb.no); toast('Bet declined.'); SO.rerender(); return; }
    if (!RV()[v.u]) return toast(`You and ${Net.name(v.u)} aren't rivals any more.`); const why = betOk(v.u, v.a | 0); if (why) return toast(why);
    bskAdd(-(v.a | 0)); betCount(1); BETS()[id] = { id, u: v.u, a: v.a | 0, fm: RVM.includes(v.fm) ? v.fm : 'classic', k: v.k === 'ship' ? 'ship' : 'character', st: 'on', at: Date.now() }; HN.save();
    await send27('accepted the bet', { rb: { u: Net.me, to: v.u, id, ok: 1 } }, (x) => x.rb && x.rb.id === id && x.rb.ok); toast(`Bet on: ${fmt(v.a | 0)} Beskar each. ${Net.name(v.u)} starts the battle.`); SO.rerender(); }, true);
  if (RV_ON()) { const st = document.createElement('style'); st.textContent = `.rv27s{text-align:left;padding:14px 16px;border-radius:14px}.rv27s-big{display:flex;justify-content:center;align-items:baseline;gap:10px;font:800 40px Oxanium,sans-serif;line-height:1}.rv27s-big span{opacity:.5;font-size:28px}.rv27s-lead{text-align:center;margin:2px 0 10px;color:#a9b8d8;font-size:13px}
.rv27s-rows{display:grid;gap:5px}.rv27s-row{display:grid;grid-template-columns:22px minmax(0,1fr) 70px 44px;align-items:center;gap:8px;padding:6px 8px;border-radius:10px;background:#0b1428;border:1px solid #1e2c48;font-size:14px}.rv27s-row.none{opacity:.55}.rv27s-row i{font-style:normal;text-align:center}.rv27s-row span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rv27s-row em{height:6px;border-radius:3px;background:#3a1420;overflow:hidden}.rv27s-row em b{display:block;height:100%;background:#4ade80}.rv27s-row strong{text-align:right;font:800 14px Oxanium,sans-serif}
.rv27p{margin-top:10px}.rv27p-l{margin:8px 0 4px;font:800 12px Oxanium,sans-serif;color:#ffb23f;letter-spacing:.03em}.rv27p-l small{font:500 12px system-ui,sans-serif;color:#a9b8d8;letter-spacing:0}.rv27p-c{display:flex;flex-wrap:wrap;gap:6px}.rv27p-c button{min-height:36px;padding:6px 10px;border-radius:10px;border:1px solid #2a3a5a;background:#0b1428;color:#dfe9f6;font:700 13px system-ui,sans-serif;cursor:pointer}.rv27p-c button.on{border-color:#ffb23f;background:#2a1e08;color:#fff}.rv27p-c button:disabled{opacity:.4;cursor:default}.rv27p-n{margin:6px 0 0;color:#a9b8d8;font-size:12.5px}
.g-chat .msg>p.rv27-won{border-color:#ffd23f!important;background:linear-gradient(110deg,#1a1404,#2a2008)!important}.rv27-won .rv27-ey{color:#ffd23f}@media (max-width:480px){.rv27-m{padding:3px 7px;font-size:11px;margin-left:4px}.rv27s-row{padding:4px 8px;font-size:13px}.rv27s-rows{gap:4px}.rv27s-big{font-size:34px}}.rv27s .modal-actions{margin-top:10px}.ic27{width:1.15em;height:1.15em;vertical-align:-.2em;flex:none}.rv27s-row i .ic27{color:#9fc4ff}.rv27p-c button{display:inline-flex;align-items:center;gap:5px}`; document.head.appendChild(st); }
  if (RV_ON()) { const st = document.createElement('style'); st.textContent = `.rv27-m{display:inline-flex;align-items:center;gap:4px;margin-left:6px;padding:4px 9px;border-radius:999px;font:700 12px Oxanium,sans-serif;white-space:nowrap;border:1px solid #2a3a5a;background:#0b1428;color:#c8d4ea;vertical-align:middle}
button.rv27-go{cursor:pointer;min-height:32px}button.rv27-go:hover,button.rv27-go:focus-visible{border-color:#ffb23f;color:#fff}
.rv27-friendly{border-color:#4ac0ff;color:#bfe6ff}.rv27-heated{border-color:#ff8a3a;color:#ffd0b0;background:#2a1408}.rv27-nemesis{border-color:#ff3a5a;color:#fff;background:#3a0a14}
.g-chat .msg>p.rv27{justify-self:stretch!important;max-width:none!important;display:grid;gap:3px;padding:10px 14px;border-radius:14px!important;background:linear-gradient(110deg,#0c1528,#1a1020)!important;border:1px solid #6a4a8a}
.rv27-ask{border-color:#ffb23f!important}.g-chat .msg>p.rv27-heated{border-color:#ff8a3a}.g-chat .msg>p.rv27-nemesis{border-color:#ff3a5a;background:linear-gradient(110deg,#1a0810,#3a0a14)!important}
.g-chat .msg>p.rv27-no{border-color:#5a6a8a!important;background:linear-gradient(110deg,#0c1220,#141a28)!important}.rv27-no .rv27-ey{color:#9fb3cf}.rv27-sent{opacity:.7}button.rv27-m:not(.rv27-go){cursor:pointer}.rv27-arch{border-color:#b04aff!important;color:#fff!important;background:linear-gradient(120deg,#2a0838,#40081a)!important;box-shadow:0 0 10px #b04aff55}.g-chat .msg>p.rv27-arch{border-color:#b04aff;background:linear-gradient(110deg,#1a0820,#300a2a)!important}
.rv27-pf{display:inline-flex;align-items:center;gap:5px;margin-top:6px;padding:4px 10px;border-radius:999px;font:800 12px Oxanium,sans-serif;border:1px solid #2a3a5a;background:#0b1428;color:#dfe9f6}.rv27-nm{font-style:normal;margin-left:4px;font-size:.9em}
.rv27-fade{animation:rv27fade 9s linear both}@keyframes rv27fade{0%,75%{opacity:1}100%{opacity:0}}
.rv27-ey{font:800 11px Oxanium,sans-serif;letter-spacing:.04em;color:#ffb23f}.rv27-t{font-size:15px}.rv27-s{color:#a9b8d8;font-size:13px}.rv27-b{display:flex;gap:8px;margin-top:6px}`; document.head.appendChild(st); }
  const promoView = (body, gid) => { try {
    const lvls = new Set(SO.chatLines(gid).filter((l) => l.gx && l.gx.k === 'lvl').map((l) => l.gx.n | 0)); body.querySelectorAll('.g-chat p.sys').forEach((p) => { const m = /levelled the guild up to level (\d+)/.exec(p.textContent); if (m && lvls.has(+m[1])) p.remove(); });
    const lines = SO.chatLines(gid).filter((l) => (l.pr && l.pr.u) || l.rc || l.gx || (l.pl && l.pl.id) || (l.rv && l.rv.u) || (l.rb && l.rb.id));
    const plFresh = new Set(lines.filter((l) => l.pl && l.pl.id).slice(-3)); const rvAnsNow = rvAns(lines); const rbAnsNow = rbAns(lines); const ALL27 = SO.chatLines(gid); const AGE27 = new Map(); ALL27.forEach((x, i) => AGE27.set(x, ALL27.length - 1 - i)); const stale27 = (l) => Date.now() - l.ts > 2 * 864e5 || (AGE27.get(l) | 0) > 40; if (RV_ON()) rvMarks(body); if (RV_ON()) lines.forEach((l) => { const v = l.rv; if (v && v.ok && !v.res && (v.u === Net.me || v.to === Net.me) && l.ts <= Date.now()) rvStart(v.u === Net.me ? v.to : v.u); });
    lines.forEach((l) => { const btn = body.querySelector(`[data-hn="grx"][data-u="${CSS.escape(String(l.uid))}"][data-ts="${l.ts}"]`); const m = btn && btn.closest('.msg'); if (!m) return; const p = m.querySelector(':scope > p'); if (!p) return;
      const keep = p.querySelector('.g-rx'); const sm = p.querySelector('small');
      if (l.rv && (l.rv.ok || l.rv.res) && stale27(l)) { m.hidden = true; m.style.display = 'none'; return; }
      if (l.rb) { if (!RV_ON()) { hideMsg(m); return; } if (rbView(p, l, m, rbAnsNow)) m.classList.add('pr27m'); }
      else if (l.rv) { if (rvView(p, l, m, rvAnsNow)) m.classList.add('pr27m'); if (l.rv.ok && (l.rv.u === Net.me || l.rv.to === Net.me)) rvStart(l.rv.u === Net.me ? l.rv.to : l.rv.u); }
      else if (l.pl) { if (stale27(l)) { m.hidden = true; m.style.display = 'none'; return; } if (pullView(p, l, plFresh.has(l))) m.classList.add('pr27m', 'pl27m'); }
      else if (l.gx) { const v = gxView(p, l, gid); if (!v) return; m.classList.add('pr27m'); p.className = v[0]; p.innerHTML = v[1]; }
      else if (l.pr) { const col = /^#[0-9a-f]{3,8}$/i.test(l.pr.c || '') ? l.pr.c : '#ffd23f'; const note = l.pr.n ? (SO.SAFE.ok(String(l.pr.n)) ? String(l.pr.n) : '') : '';
        m.classList.add('pr27m'); p.className = 'pr27'; p.style.setProperty('--rc', col);
        p.innerHTML = `<span class="pr27-ey">🎖 ${l.pr.a ? 'Auto-promotion' : 'Promotion'}</span><b class="pr27-nm">${esc(Net.name(l.pr.u))}</b><span class="pr27-is">is now</span><em class="pr27-rk">${esc(l.pr.r)}</em>${note ? `<span class="pr27-note">“${esc(note)}”</span>` : ''}<span class="pr27-by">${l.pr.a ? 'promoted automatically · ' : `promoted by ${esc(Net.name(l.uid))} · `}${esc(SO.ago(l.ts))}</span>`; }
      else if (HN.call28 && HN.call28.card(m, p, l, gid)) { /* the picture card */ }
      else { m.classList.add('rc27m'); p.className = 'rc27'; if (l.f === 'ch' || l.f === 'ev') { const isE = l.f === 'ev'; p.innerHTML = `<span class="rc27-ey">📢 Guild call</span><b class="rc27-t">${esc(l.t)}</b><span class="rc27-r">Focus: <b>${isE ? 'Guild event' : 'Weekly challenge'}</b> · ${esc(isE ? (EVK[l.ek] || { n: 'Guild event' }).n : chOf(Math.floor((l.ts - OFF) / WK))[1])}</span><button type="button" class="hn-btn gold" ${isE ? 'data-hn="gtab" data-t="home"' : 'data-ch27go'}>${isE ? 'See the event' : 'See the leaderboard'} ›</button><span class="pr27-by">${esc(Net.name(l.uid))} · ${esc(SO.ago(l.ts))}</span>`; }
      else { const g = SO.graidNow(); const fr = l.f === 'fleet' ? 'fleet' : l.f === 'ground' ? 'ground' : ''; const bd = fr && g && g[fr] && D.UNIT_MAP[g[fr].boss];
        let bp = ''; const pb = bd || (g && g.ground && D.UNIT_MAP[g.ground.boss]); try { bp = pb && root.Art && root.Art.unitArt ? root.Art.unitArt(pb) : ''; } catch (e) { bp = ''; } if (bp) p.classList.add('rc27p');
        p.innerHTML = `${bp ? `<span class="rc27-pic" aria-hidden="true">${bp}</span>` : ''}<span class="rc27-ey">⚔ Raid call</span><b class="rc27-t">${esc(l.t)}</b>${fr ? `<span class="rc27-r">Focus: <b>${fr === 'fleet' ? 'Fleet' : 'Ground'} front</b>${bd ? ` · ${esc(bd.name)}` : ''}</span>` : ''}<button type="button" class="hn-btn gold" data-hn="gtab" data-t="raid">Join the raid ›</button><span class="pr27-by">${esc(Net.name(l.uid))} · ${esc(SO.ago(l.ts))}</span>`; } }
      if (keep) { keep.classList.add('rx27u'); m.appendChild(keep); } void sm; });
  } catch (e) { /* */ } };
  // ---- Members: search with suggestions; pick one to jump to them ----
  let msQ = '';
  const msRows = () => [...document.querySelectorAll('.h27-page .g-list .g-row')];
  const msName = (row) => { const c = row.querySelector('.pf-chip[data-uid]'); return c ? String(Net.name(c.dataset.uid) || '').replace(/\s*\(you\)$/, '') : row.textContent; };
  const msApply = () => { const q = msQ.trim().toLowerCase(); msRows().forEach((r) => { r.hidden = !!q && !msName(r).toLowerCase().includes(q); }); };
  document.addEventListener('input', (e) => { const i = e.target.closest && e.target.closest('[data-ms27]'); if (!i) return; msQ = i.value; msApply(); const ac = i.parentNode.querySelector('.ms27-ac'); const q = msQ.trim().toLowerCase();
    const hits = q ? msRows().filter((r) => msName(r).toLowerCase().includes(q)).slice(0, 8) : []; ac.hidden = !hits.length;
    ac.innerHTML = hits.map((r, k) => { const c = r.querySelector('.pf-chip[data-uid]'); const uid = c ? c.dataset.uid : ''; const gid = SO.myGuildId(); const p = uid ? HN.prof(uid) : null; return `<button type="button" data-ms27u="${k}">${p ? SO.avatar(p) : ''}<span><b>${esc(msName(r))}</b><small>${esc(gid ? rankName(gid, uid === 'me' ? Net.me : uid) : '')}${p ? ` · ${fmt(p.rating || 0)}` : ''}</small></span></button>`; }).join(''); ac.__hits = hits; });
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-ms27u]'); if (!b) { if (!(e.target.closest && e.target.closest('.ms27'))) document.querySelectorAll('.ms27-ac').forEach((a) => { a.hidden = true; }); return; } const ac = b.closest('.ms27-ac'); const r = ac.__hits && ac.__hits[+b.dataset.ms27u]; ac.hidden = true;
    if (r) { r.hidden = false; r.scrollIntoView({ block: 'center', behavior: 'smooth' }); r.classList.remove('ms27-hit'); void r.offsetWidth; r.classList.add('ms27-hit'); } });
  // ---- Settings tab sections (sorted into categories) ----
  document.addEventListener('change', (e) => { const t = e.target.closest && e.target.closest('[data-pa27on]'); if (!t) return; const gid = SO.myGuildId(); if (!gid || !canMine('chat', gid)) return; save27(gid, { pa: { r: paOf(gOf(gid)).r, on: !!t.checked } }, t.checked ? 'Card pulls will show in chat.' : 'Card pulls are off.'); });
  let setCat = 'general';
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-sc27]'); if (!b) return; setCat = b.dataset.sc27; SO.rerender(); });
  const sw27 = (on, attrs, label) => `<label class="switch s27-sw"><input type="checkbox" ${attrs} ${on ? 'checked' : ''}><i></i> ${label}</label>`;
  const aboutSec = (gid) => { const g = gOf(gid); return `<div class="hn-sec s27-about" data-noswipe><h3>About us</h3><p class="muted small" style="margin:0 0 8px">Shown at the top of your Overview and to every pilot who looks at your guild.</p>
    <label class="pf-lbl">Description <small>up to 400 letters</small><textarea class="pf-in" data-s27desc maxlength="400" rows="4" style="width:100%;resize:vertical" placeholder="Who you are, when you play, what you're aiming for…">${esc(g.desc || '')}</textarea></label>
    <label class="pf-lbl">Motto <small>up to 70 letters, shown on the hall banner</small><input class="pf-in" data-s27motto maxlength="70" value="${esc(g.motto || '')}"></label>
    <div class="r27-save"><button type="button" class="hn-btn gold" data-s27="about">Save About us</button></div></div>`; };
  const modeSec = (gid) => { const mode = SO.modeOf(gOf(gid)); const SH = { open: 'Open', request: 'Request', invite: 'Invite only' };
    return `<div class="hn-sec"><h3>Joining</h3><div class="hn-seg g-seg">${Object.keys(SO.MODES).map((k) => `<button type="button" class="${k === mode ? 'on' : ''}" data-s27mode="${k}">${SH[k] || SO.MODES[k]}</button>`).join('')}</div></div>`; };
  const blSec = (gid) => { const L = gOf(gid).bl || []; return `<div class="hn-sec"><h3>Blacklist · ${L.length}</h3>${L.length ? `<div class="g-sws">${L.map((u) => `<span class="hn-chip">${esc(Net.name(u))}<button type="button" class="g-unbl" data-hn="gunbl" data-uid="${esc(u)}" aria-label="Unblock ${esc(Net.name(u))}">✕</button></span>`).join('')}</div>` : '<p class="muted small" style="margin:0">Nobody is blacklisted.</p>'}</div>`; };
  const elSec = (gid) => { const g = gOf(gid); return `<div class="hn-sec"><h3>What Elders can do</h3>${sw27((g.appPerm || {}).elder === true, 'data-el27="appPerm"', 'Review join requests and invite')}${sw27((g.annPerm || {}).elder === true, 'data-el27="annPerm"', 'Post announcements')}</div>`; };
  document.addEventListener('change', (e) => { const t = e.target.closest && e.target.closest('[data-el27]'); if (!t) return; const gid = SO.myGuildId(); const k = t.dataset.el27; if (!gid || !canMine('elperm', gid) || !['appPerm', 'annPerm'].includes(k)) return; save27(gid, { [k]: { ...(gOf(gid)[k] || {}), elder: !!t.checked } }); });
  const accessSec = (gid) => { const g = gOf(gid); return `<div class="hn-sec"><h3>Who sees Settings</h3><p class="muted small" style="margin:0 0 8px">The leader and co-leader always do. Custom ranks see the parts their powers cover.</p>${sw27((g.setPerm || {}).elder === true, 'data-s27="setperm"', 'Elders can edit About us and join requirements')}</div>`; };
  let crd = null; // draft of the custom ranks: { gid, cr, crm }
  const crDraft = (gid) => { const g = gOf(gid); if (!crd || crd.gid !== gid) crd = { gid, cr: JSON.parse(JSON.stringify(g.cr || {})), crm: { ...(g.crm || {}) } }; return crd; };
  const COLS27 = ['#ff5a6a', '#ff9a3c', '#ffd23f', '#5fe08a', '#3ad0ff', '#6f8cff', '#b8a8ff', '#ff9ad8', '#e6f2fa', '#c8302a', '#ff6ad5', '#a0f05a', '#2fd4b4', '#1f8fff', '#8a5cff', '#d4a85a', '#9aa8ba', '#ffe9a8'];
  const SYMS27 = ['✦', '★', '◆', '⚑', '✚', '⚔', '☄', '♛', '⬢', '☀', '☾', '⚡', '❄', '♞', '⚙', '✈', '☯', '♠', '♥', '✿', '⚓', '☠', '♜', '✪', '♚', '♝', '♟', '♣', '♦', '✖', '☢', '☣', '☮', '✧', '❖', '▲', '●', '♫', '✎', '☘'];
  const PRE27 = [['Raid Captain', '#ff5a6a', '⚔', { st: 'solid', d: 'Calls the raids and gets everyone moving', p: ['rally', 'ann'] }], ['Event Host', '#ffd23f', '★', { st: 'solid', d: 'Runs guild events and votes', p: ['event', 'poll'] }], ['Recruiter', '#5fe08a', '✚', { st: 'solid', d: 'Finds new pilots and handles requests', p: ['apps', 'join'] }], ['Moderator', '#3ad0ff', '⚑', { st: 'outline', d: 'Keeps chat friendly and the page up to date', p: ['about', 'ann', 'poll'] }], ['MVP', '#ffd23f', '♚', { st: 'metal', nc: true, d: 'Pilot of the week', p: [], max: 1, days: 7 }], ['Grinder', '#b8a8ff', '⚡', { st: 'glow', d: 'Puts in the work every week', p: [], au: 500 }]];
  const RMAX = [0, 1, 2, 3, 5, 10, 20]; const RDAYS = [0, 1, 3, 7, 14, 30]; const RAU = [0, 100, 250, 500, 1000, 2500, 5000];
  // A rank ready to be saved: every field checked, nothing extra kept. A string back means what's wrong.
  const crClean = (r) => { const n = SO.cleanText(String(r.n || ''), 14) || 'Custom'; const d = SO.cleanText(String(r.d || ''), 60); const w = SO.cleanText(String(r.w || ''), 60); if (!SO.SAFE.ok(n)) return `Keep rank names friendly: change "${n}".`; if ((d && !SO.SAFE.ok(d)) || (w && !SO.SAFE.ok(w))) return `Keep it friendly: change the text on ${n}.`; if (['leader', 'co-leader', 'coleader', 'elder', 'member'].includes(n.toLowerCase())) return `"${n}" is already a rank. Pick another name.`;
    const o = { n, c: HEX27.test(r.c) ? r.c.toLowerCase() : COLS27[4], s: SYMS27.includes(r.s) ? r.s : SYMS27[0], p: (r.p || []).filter((k) => CPALL.some(([x]) => x === k)) }; if (r.st && RST.some(([k]) => k === r.st)) o.st = r.st; if (HEX27.test(r.c2)) o.c2 = r.c2.toLowerCase(); if (r.nc === true) o.nc = true; if (d) o.d = d; if (w) o.w = w;
    if (r.max > 0) o.max = Math.min(40, r.max | 0); if (r.days > 0) o.days = Math.min(90, r.days | 0); if (r.au > 0) o.au = Math.min(20000, r.au | 0); if (r.ex && Object.keys(r.ex).length) o.ex = r.ex; if (r.no && r.no.length) o.no = r.no.slice(-40); return o; };
  let crOpen = ''; let crTab = 'look';
  const ranksSec = (gid) => { const d = crDraft(gid); const g = gOf(gid); const ids = Object.keys(d.cr).sort();
    const mem = SO.membersOf(gid).map((u) => (u === 'me' ? Net.me : u)).filter((u) => { const r = SO.roleOf(u, gid); return r === 'member' || r === 'elder'; });
    const same = JSON.stringify(d.cr) === JSON.stringify(g.cr || {}) && JSON.stringify(d.crm) === JSON.stringify(g.crm || {});
    const opt = (v, cur, n) => `<option value="${v}" ${+v === (cur | 0) ? 'selected' : ''}>${esc(n)}</option>`; const more = (L, v) => (L.includes(v | 0) ? L : [...L, v | 0].sort((a, b) => a - b));
    const card = (rid) => { const r = d.cr[rid]; const free0 = rankFree(gid, rid, (g.cr || {})[rid] || r) && within(gid, r); const R = crRead(rid, r); const who = Object.keys(d.crm).filter((u) => d.crm[u] === rid && mem.includes(u)); const free = mem.filter((u) => d.crm[u] !== rid); const open = crOpen === rid;
      const head = `<button type="button" class="cr27-hd" data-cr27open="${rid}" aria-expanded="${open}">${tag27(R, 'cr27-tag')}<small>${who.length} ${who.length === 1 ? 'pilot' : 'pilots'} · ${R.p.length} ${R.p.length === 1 ? 'power' : 'powers'}</small><i class="cv">▾</i></button>`; if (!open) return `<div class="cr27" style="--rc:${esc(R.c)}">${head}</div>`;
      if (!free0) return `<div class="cr27 open" style="--rc:${esc(R.c)}">${head}<p class="muted small" style="margin:6px 0">${(g.crm || {})[Net.me] === rid ? "This is your own rank, so someone above you has to change it." : "This rank has powers yours doesn't, so you can't change it."}</p><ul class="cr27-lk">${CPALL.filter(([k]) => R.p.includes(k)).map(([, n]) => `<li>${esc(n)}</li>`).join('') || '<li>Just a title</li>'}</ul></div>`;
      const look = () => `<label class="pf-lbl">Name <small>up to 14 letters</small><input class="pf-in" data-cr27n="${rid}" maxlength="14" value="${esc(r.n || '')}"></label>
        <p class="eyebrow cr27-l">Tag style</p><div class="cr27-st">${RST.map(([k, n]) => `<button type="button" class="${k === R.st ? 'on' : ''}" data-cr27st="${rid}" data-v="${k}">${tag27({ ...R, st: k, n, d: '' }, '')}</button>`).join('')}</div>
        <p class="eyebrow cr27-l">Colour</p><div class="cr27-pick">${COLS27.map((c) => `<button type="button" class="g-c sm ${c === R.c ? 'on' : ''}" data-cr27c="${rid}" data-v="${c}" style="background:${c}" aria-label="Colour"></button>`).join('')}<label class="cr27-any ${COLS27.includes(R.c) ? '' : 'on'}">Any colour<input type="color" data-cr27any="c" data-r="${rid}" value="${R.c}"></label></div>
        ${R.st === 'fade' ? `<p class="eyebrow cr27-l">Second colour</p><div class="cr27-pick">${COLS27.map((c) => `<button type="button" class="g-c sm ${c === R.c2 ? 'on' : ''}" data-cr27c2="${rid}" data-v="${c}" style="background:${c}" aria-label="Second colour"></button>`).join('')}<label class="cr27-any ${COLS27.includes(R.c2) ? '' : 'on'}">Any colour<input type="color" data-cr27any="c2" data-r="${rid}" value="${R.c2}"></label></div>` : ''}
        <p class="eyebrow cr27-l">Symbol</p><div class="cr27-pick">${SYMS27.map((x) => `<button type="button" class="cr27-sy sy27 ${x === r.s ? 'on' : ''}" data-cr27s="${rid}" data-v="${x}">${x}</button>`).join('')}</div>
        ${sw27(R.nc, `data-cr27f="nc" data-r="${rid}"`, 'Colour their name in chat too')}<div class="cr27-pv"><small>In chat</small><span>${R.st ? tag27(R, 'cr') : `<b style="color:${R.c}">[<i class="sy27">${esc(R.s)}</i> ${esc(R.n.toUpperCase())}]</b>`} <b${R.nc ? ` style="color:${R.c}"` : ''}>${esc(who[0] ? Net.name(who[0]) : 'Pilot')}</b></span></div>`;
      const pow = () => { const M = myPow(gid); const C = cperms(); const on = C.filter(([k]) => R.p.includes(k)).length; return `<p class="cr27-cnt"><b>${on} of ${C.length} powers</b> ${on === C.length ? 'As much as a co-leader' : on ? 'Somewhere in between' : 'Just a title'}</p><div class="cr27-b2"><button type="button" class="hn-btn ghost" data-cr27all="${rid}" data-v="1">${M ? 'All of mine' : 'Same as co-leader'}</button><button type="button" class="hn-btn ghost" data-cr27all="${rid}" data-v="">None</button></div>${['People', 'Ranks', 'Guild', 'Chat'].map((gr) => { const L = C.filter((x) => x[2] === gr); return L.length ? `<p class="eyebrow cr27-l">${gr}</p><div class="cr27-perms">${L.map(([k, n]) => sw27(R.p.includes(k), `data-cr27p="${rid}" data-k="${k}" ${M && !M.includes(k) ? 'disabled' : ''}`, n)).join('')}</div>` : ''; }).join('')}${M ? '<p class="muted small" style="margin:0">You can only give powers your own rank has.</p>' : ''}<p class="muted small" style="margin:0">Only the leader can hand over the guild, pick the co-leader and change who can @everyone.</p>`; };
      const rul = () => `<label class="pf-lbl">What it's for <small>shown to the guild, up to 60 letters</small><input class="pf-in" data-cr27x2="d" data-r="${rid}" maxlength="60" value="${esc(R.d)}" placeholder="Calls the raids"></label>
        <label class="pf-lbl">Welcome message <small>on the promotion card. {name} becomes their name</small><input class="pf-in" data-cr27x2="w" data-r="${rid}" maxlength="60" value="${esc(R.w)}" placeholder="Everybody say hi to {name}"></label>
        <div class="cr27-sel"><label>Most people<select class="pf-in r27-sel" data-cr27f="max" data-r="${rid}">${more(RMAX, R.max).map((n) => opt(n, R.max, n ? `${n} ${n === 1 ? 'person' : 'people'}` : 'No limit')).join('')}</select></label>
        <label>Lasts<select class="pf-in r27-sel" data-cr27f="days" data-r="${rid}">${more(RDAYS, R.days).map((n) => opt(n, R.days, n ? (n === 7 ? 'A week' : `${n} ${n === 1 ? 'day' : 'days'}`) : 'Forever')).join('')}</select></label>
        <label>Earned by itself<select class="pf-in r27-sel" data-cr27f="au" data-r="${rid}">${more(RAU, R.au).map((n) => opt(n, R.au, n ? `${fmt(n)} guild points in a week` : 'No, given by hand')).join('')}</select></label></div>
        <p class="muted small" style="margin:0">${R.au ? 'Members without a rank get it on their own when they reach the points, while the leader has the game open.' : 'Ranks that run out are taken off on their own, quietly.'}</p>`;
      const ppl = () => `<div class="cr27-who">${who.map((u) => `<span class="hn-chip">${esc(Net.name(u))}${(r.ex || {})[u] ? ` <small>${esc(left27(r.ex[u] - Date.now()))}</small>` : ''}<button type="button" class="g-unbl" data-cr27x="${esc(u)}" aria-label="Remove">✕</button></span>`).join('') || '<span class="muted small">Nobody has it yet.</span>'}
        ${free.length && !(R.max && who.length >= R.max) ? `<select class="pf-in r27-sel" data-cr27a="${rid}"><option value="">+ Give this rank to…</option>${free.map((u) => `<option value="${esc(u)}">${esc(Net.name(u))} · ${esc(rankName(gid, u))}</option>`).join('')}</select>` : R.max && who.length >= R.max ? '<span class="muted small">Full.</span>' : ''}</div>`;
      return `<div class="cr27 open" style="--rc:${esc(R.c)}">${head}<div class="cr27-tb" role="tablist">${[['look', 'Look'], ['pow', 'Powers'], ['rul', 'Rules'], ['ppl', 'Pilots']].map(([k, n]) => `<button type="button" role="tab" aria-selected="${k === crTab}" class="${k === crTab ? 'on' : ''}" data-cr27tab="${k}">${n}</button>`).join('')}</div><div class="cr27-in">${{ look, pow, rul, ppl }[crTab]()}</div><button type="button" class="hn-btn ghost cr27-dl" data-cr27del="${rid}">Delete this rank</button></div>`; };
    const room = ids.length < MAXCR; const have = ids.map((x) => String(d.cr[x].n || '').toLowerCase());
    return `<div class="hn-sec cr27-sec" data-noswipe><h3>Custom ranks</h3><p class="muted small" style="margin:0 0 8px">Up to ${MAXCR} ranks of your own: their look, what they can do, how long they last and how people get them. A custom rank can never do more than a co-leader. Elders can hold one too. The more a rank can do, the higher it sits.</p>
      ${ids.slice().sort((a, b) => crPow(d.cr[b]) - crPow(d.cr[a]) || a.localeCompare(b)).map(card).join('') || '<p class="muted small">No custom ranks yet.</p>'}
      ${room ? `<p class="eyebrow cr27-l">Add a rank</p><div class="cr27-new"><button type="button" class="hn-btn" data-cr27new="">+ Blank rank</button>${PRE27.map((x, i) => [x, i]).filter(([x]) => !have.includes(x[0].toLowerCase())).map(([x, i]) => `<button type="button" class="cr27-pr" data-cr27new="${i}">${tag27(crRead('x', { n: x[0], c: x[1], s: x[2], ...x[3] }), '')}</button>`).join('')}</div>` : ''}
      <div class="r27-save"><button type="button" class="hn-btn gold" data-cr27save ${same ? 'disabled' : ''}>Save ranks</button>${same ? '' : '<button type="button" class="hn-btn ghost" data-cr27undo>Undo changes</button>'}</div></div>`; };
  // Members: the guild's ranks in a row. Tap one for what it's for, what it can do and how to get it.
  const rankBar = (gid) => { const g = gOf(gid); if (!Object.keys(g.cr || {}).length) return ''; const el = (g.elders || []).length;
    return `<div class="rb27"><small>Ranks, highest first</small>${rankOrder(gid).filter((x) => (x.id === 'co' ? !!g.co : x.id === 'elder' ? !!el : true)).map((x) => (/^cr:/.test(x.id) ? `<button type="button" data-rb27="${x.id.slice(3)}" data-g="${esc(gid)}">${tag27(crRead(x.id.slice(3), g.cr[x.id.slice(3)]), '')}</button>` : `<span class="rb27-b"><i class="h27-role">${x.n.toUpperCase()}</i></span>`)).join('<i class="rb27-a" aria-hidden="true">›</i>')}</div>`; };
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-rb27]'); if (!b) return; const gid = b.dataset.g || SO.myGuildId(); const r0 = gid && (gOf(gid).cr || {})[b.dataset.rb27]; if (!r0) return; const R = crRead(b.dataset.rb27, r0); const who = crHold(gid, R.id);
    const pts = SO.weekPoints(Net.me) | 0; const mine = who.includes(Net.me) || SO.myGuildId() !== gid; const pc = R.au ? Math.min(100, Math.round((pts / R.au) * 100)) : 0; const pow = cperms().filter(([k]) => R.p.includes(k)).map(([, n]) => n);
    UI.openModal(`<div class="hn-result rb27-m" data-noswipe style="--rc:${R.c}">${tag27(R, 'cr27-tag')}${R.d ? `<p>${esc(R.d)}</p>` : ''}<p class="eyebrow">What it can do</p>${pow.length ? `<ul>${pow.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` : '<p class="muted small">Just for show.</p>'}
      <p class="eyebrow">How to get it</p><p>${R.au ? `Score ${fmt(R.au)} guild points in a week.` : 'Given by the leader or co-leader.'}${R.max ? ` Up to ${R.max} ${R.max === 1 ? 'person' : 'people'}.` : ''}${R.days ? ` Lasts ${R.days === 1 ? 'a day' : R.days === 7 ? 'a week' : `${R.days} days`}.` : ''}</p>${R.au && !mine ? `<div class="v27-bar"><i style="width:${pc}%"></i><span>${fmt(pts)} / ${fmt(R.au)}</span></div>` : ''}
      <p class="eyebrow">Who has it</p><p>${who.length ? who.map((u) => esc(Net.name(u))).join(', ') : 'Nobody yet.'}</p><div class="modal-actions"><button type="button" class="btn" data-close>Close</button></div></div>`, { small: true }); });
  // ---- How high a rank is ----
  // Leader, then co-leader, then everything else by what it can really do in this guild: Elder counts the switches the
  // leader turned on for Elders, a custom rank counts its powers. So a custom rank with a lot of powers sits above Elder,
  // one with a few sits below, and a title with no powers sits just above Member. Ties: rarer ranks first.
  const PW = { about: 9, join: 9, apps: 8, event: 8, ann: 7, ping: 7, rally: 6, poll: 5, ranks: 14, promo: 12, kick: 12, vault: 11, bl: 10, look: 9, elperm: 8, auto: 7, chat: 5, ana: 3 };
  const elderPow = (g) => 10 + ((g.setPerm || {}).elder === true ? PW.about + PW.join : 0) + ((g.appPerm || {}).elder === true ? PW.apps : 0) + ((g.annPerm || {}).elder === true ? PW.ann : 0) + ((g.toolPerm || {}).elder === true ? PW.poll + 7 : 0) + (['all', 'elder'].includes(g.pingPerm) ? PW.ping + PW.rally : 0) + ((g.banPerm || {}).elder === true ? 3 : 0);
  const crPow = (r) => 1 + (r.p || []).reduce((a, k) => a + (PW[k] || 0), 0) + ((r.max | 0) ? 1 / (1 + (r.max | 0)) : 0) + ((r.au | 0) ? 0.2 : 0);
  // One person: their best rank, plus a little for holding both Elder and a custom one.
  const power27 = (gid, uid) => { const id = uid === 'me' ? Net.me : uid; const g = gOf(gid); const r = SO.roleOf(id, gid); if (r === 'leader') return 1000; if (r === 'co') return 900; const c = crOf(gid, id); const e = r === 'elder' ? elderPow(g) : 0; const k = c ? crPow(c) : 0; return Math.max(e, k) + Math.min(e, k) / 100; };
  // Every rank the guild has, strongest first: { id, n, pow }.
  const rankOrder = (gid) => { const g = gOf(gid); return [{ id: 'lead', n: 'Leader', pow: 1000 }, { id: 'co', n: 'Co-leader', pow: 900 }, { id: 'elder', n: 'Elder', pow: elderPow(g) }, ...Object.entries(g.cr || {}).map(([rid, r]) => ({ id: `cr:${rid}`, n: String(r.n || 'Custom'), pow: crPow(r) }))].sort((a, b) => b.pow - a.pow || a.n.localeCompare(b.n)); };
  HN.rankPow27 = power27;
  { const st = document.createElement('style'); st.textContent = `.rt27{display:inline-block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:2px 8px;border-radius:999px;font:800 10.5px/1.5 var(--font-display);letter-spacing:.08em;color:var(--ri);background:var(--rc);border:1px solid transparent;vertical-align:1px;box-sizing:border-box}
.rt27.rt-outline{background:transparent;color:var(--rc);border-color:var(--rc)}.rt27.rt-glow{background:color-mix(in srgb,var(--rc) 22%,#060c18);color:var(--rc);border-color:var(--rc);box-shadow:0 0 10px -1px var(--rc)}.rt27.rt-fade{background:linear-gradient(90deg,var(--rc),var(--r2))}.rt27.rt-metal{color:#05080e;background:linear-gradient(180deg,#fff 0,color-mix(in srgb,var(--rc) 70%,#fff) 30%,var(--rc) 52%,color-mix(in srgb,var(--rc) 60%,#000) 54%,color-mix(in srgb,var(--rc) 80%,#fff) 100%);text-shadow:0 1px 0 #ffffff66}
.rt27.cr27-tag{font-size:13px;padding:5px 12px;box-shadow:none}.rt27.cr27-tag.rt-glow{box-shadow:0 0 14px -2px var(--rc)}.rt27.cr27-mt{margin-left:6px;width:max-content;justify-self:start}.ms27-ac[hidden]{display:none!important}
.cr27-hd{all:unset;box-sizing:border-box;width:100%;cursor:pointer;display:flex;align-items:center;gap:8px 10px;flex-wrap:wrap;min-height:40px}.cr27-hd:focus-visible{outline:2px solid var(--rc);outline-offset:3px;border-radius:8px}.cr27-hd small{color:#a9b8d8;font-size:12px}.cr27-hd .cv{margin-left:auto;font-style:normal;color:#a9b8d8;transition:transform .2s}.cr27.open .cv{transform:rotate(180deg)}
.cr27-tb{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;padding:4px;border-radius:12px;background:#060c18;border:1px solid #1e2c48}.cr27-tb button{all:unset;box-sizing:border-box;text-align:center;cursor:pointer;min-height:40px;display:grid;place-items:center;border-radius:9px;font:700 13px var(--font-display);color:#c8d4ea}.cr27-tb button.on{background:var(--rc);color:#05080e}.cr27-tb button:focus-visible{outline:2px solid #fff}
.cr27-cnt{margin:0;color:#a9b8d8;font-size:13px}.cr27-cnt b{color:#fff;margin-right:4px}.cr27-lk{margin:0;padding-left:18px;color:#c8d4ea;font-size:13px}.cr27-perms .switch:has(input:disabled){opacity:.45}.cr27-in{display:grid;gap:8px;padding:4px 0}.cr27-l{margin:6px 0 0!important}.cr27-st{display:flex;flex-wrap:wrap;gap:6px}.cr27-st button,.cr27-pr,.rb27 button{all:unset;box-sizing:border-box;cursor:pointer;min-height:40px;display:inline-flex;align-items:center;padding:0 8px;border-radius:10px;border:1px solid #2a3c5e;background:#0a1426}.cr27-st button.on{border-color:#fff}.cr27-st button:focus-visible,.cr27-pr:focus-visible,.rb27 button:focus-visible{outline:2px solid #5fd8ff}
.cr27-any{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:#c8d4ea;padding:0 8px;border-radius:10px;border:1px solid #2a3c5e;min-height:34px;cursor:pointer}.cr27-any.on{border-color:#fff}.cr27-any input{width:30px;height:24px;padding:0;border:0;background:none;cursor:pointer}
.cr27-pv{display:grid;gap:4px;padding:10px 12px;border-radius:12px;background:#050a14;border:1px dashed #2a3c5e}.cr27-pv small{color:#8fa2c4;font-size:11px}.cr27-b2,.cr27-new{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.cr27-sel{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}.cr27-sel label{display:grid;gap:4px;font-size:12.5px;color:#c8d4ea}.cr27-sel select{width:100%}.cr27-dl{justify-self:start;color:#ff9aa4}
.rb27-a{font-style:normal;color:#5d6f92}.rb27-b{display:inline-flex;align-items:center;min-height:40px}.rb27{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 10px}.rb27>small{color:#a9b8d8;font-size:12px;margin-right:2px}.rb27-m ul{margin:0 0 4px;padding-left:18px}.rb27-m p{margin:4px 0}.rb27-m .eyebrow{margin-top:12px}`; document.head.appendChild(st); }
  const AUD = [1, 3, 7, 14, 30]; const AUW = [0, 100, 250, 500, 1000];
  const autoSec = (gid) => { const g = gOf(gid); const a = g.aup || {}; const crs = Object.keys(g.cr || {}).sort();
    const opt = (v, cur, n) => `<option value="${esc(String(v))}" ${String(v) === String(cur) ? 'selected' : ''}>${esc(n)}</option>`;
    return `<div class="hn-sec"><h3>Auto-promote</h3><p class="muted small" style="margin:0 0 8px">Members who stay and play get promoted on their own, with a promotion card in chat. It runs while the leader (or the co-leader, if the leader has been away a day) has the game open.</p>
      ${sw27(!!a.on, 'data-s27au="on"', 'Auto-promote is on')}
      <div class="s27-au ${a.on ? '' : 'off'}"><label class="muted small">Promote to <select class="pf-in r27-sel" data-s27au="to">${opt('elder', a.to || 'elder', 'Elder')}${crs.map((rid) => opt(rid, a.to, (g.cr[rid] || {}).n || 'Custom rank')).join('')}</select></label>
      <label class="muted small">after <select class="pf-in r27-sel" data-s27au="d">${AUD.map((n) => opt(n, a.d || 7, `${n} day${n === 1 ? '' : 's'} in the guild`)).join('')}</select></label>
      <label class="muted small">with at least <select class="pf-in r27-sel" data-s27au="w">${AUW.map((n) => opt(n, a.w | 0, n ? `${fmt(n)} guild points this week` : 'no points needed')).join('')}</select></label>
      <p class="muted small" style="margin:4px 0 0">${(a.to || 'elder') === 'elder' ? `Elder spots are limited to ${SO.MAX_ELDERS}.` : 'Custom ranks have no limit.'}</p></div></div>`; };
  // ---- Settings actions ----
  const save27 = async (gid, change, msg) => { if (await SO.writeGuild(gid, change)) { toast(msg || 'Saved.'); SO.rerender(); return true; } toast('Could not save. Try again.'); return false; };
  document.addEventListener('click', async (e) => {
    const t = e.target.closest && e.target.closest('[data-s27],[data-s27mode],[data-pa27r],[data-cr27open],[data-cr27tab],[data-cr27st],[data-cr27c2],[data-cr27all],[data-cr27new],[data-cr27del],[data-cr27c],[data-cr27s],[data-cr27x],[data-cr27save],[data-cr27undo]'); if (!t) return;
    const gid = SO.myGuildId(); if (!gid) return; const ds = t.dataset;
    if (ds.s27 === 'about') { if (!canMine('about', gid)) return; const box = t.closest('.s27-about'); const de = SO.cleanText(box.querySelector('[data-s27desc]').value, 400); const mo = SO.cleanText(box.querySelector('[data-s27motto]').value, 70);
      if (!SO.SAFE.ok(de) || !SO.SAFE.ok(mo)) return toast('Keep it friendly: change the wording and try again.'); return save27(gid, { desc: de, motto: mo }, 'About us saved.'); }
    if (ds.pa27r) { if (!canMine('chat', gid)) return; const cur = paOf(gOf(gid)); let r;
      if (ds.pa27r === 'all') r = PRANK.every((x) => cur.r.includes(x)) ? [] : PRANK.slice(); else if (PRANK.includes(ds.pa27r)) r = cur.r.includes(ds.pa27r) ? cur.r.filter((x) => x !== ds.pa27r) : PRANK.filter((x) => x === ds.pa27r || cur.r.includes(x)); else return;
      return save27(gid, { pa: { on: cur.on, r } }, r.length ? 'Saved.' : 'No rarities picked: nothing will show.'); }
    if (ds.s27mode) { if (!canMine('join', gid) || !SO.MODES[ds.s27mode]) return; return save27(gid, { mode: ds.s27mode }); }
    if (!canMine('ranks', gid)) return; const d = crDraft(gid); { const k = ds.cr27st || ds.cr27c2 || ds.cr27all || ds.cr27del || ds.cr27c || ds.cr27s; if (k && !rankFree(gid, k, d.cr[k])) return toast("You can't change that rank."); }
    if ('cr27open' in ds) { crOpen = crOpen === ds.cr27open ? '' : ds.cr27open; crTab = 'look'; return SO.rerender(); } if (ds.cr27tab) { crTab = ds.cr27tab; return SO.rerender(); }
    if ('cr27new' in ds) { const ids = Object.keys(d.cr); if (ids.length >= MAXCR) return; const used = new Set([...Object.keys(gOf(gid).cr || {}), ...Object.values(gOf(gid).crm || {}), ...Object.values(d.crm)]); let i = 1; while (d.cr[`r${i}`] || used.has(`r${i}`)) i++; const x = ds.cr27new === '' ? null : PRE27[+ds.cr27new]; d.cr[`r${i}`] = x ? JSON.parse(JSON.stringify({ n: x[0], c: x[1], s: x[2], ...x[3], p: (x[3].p || []).filter((k) => within(gid, { p: [k] })) })) : { n: 'New rank', c: COLS27[(i + 3) % COLS27.length], s: SYMS27[i % 24], p: [] }; crOpen = `r${i}`; crTab = 'look'; return SO.rerender(); }
    if ('cr27st' in ds && d.cr[ds.cr27st]) { const r = d.cr[ds.cr27st]; if (ds.v) r.st = ds.v; else delete r.st; return SO.rerender(); }
    if (ds.cr27c2 && d.cr[ds.cr27c2]) { d.cr[ds.cr27c2].c2 = ds.v; return SO.rerender(); }
    if (ds.cr27all && d.cr[ds.cr27all]) { const M = myPow(gid); d.cr[ds.cr27all].p = ds.v ? cperms().map(([k]) => k).filter((k) => !M || M.includes(k)) : []; return SO.rerender(); }
    if (ds.cr27del) { delete d.cr[ds.cr27del]; Object.keys(d.crm).forEach((u) => { if (d.crm[u] === ds.cr27del) delete d.crm[u]; }); return SO.rerender(); }
    if (ds.cr27c && d.cr[ds.cr27c]) { d.cr[ds.cr27c].c = ds.v; return SO.rerender(); }
    if (ds.cr27s && d.cr[ds.cr27s]) { d.cr[ds.cr27s].s = ds.v; return SO.rerender(); }
    if (ds.cr27x) { if (!below(gid, ds.cr27x)) return toast("You can't change that person's rank."); delete d.crm[ds.cr27x]; return SO.rerender(); }
    if ('cr27undo' in ds) { crd = null; return SO.rerender(); }
    if ('cr27save' in ds) { const g = gOf(gid); const cr = {}; const crm = {}; Object.entries(d.crm).forEach(([u, rid]) => { if (d.cr[rid] && Object.keys(crm).length < MAXCRM) crm[u] = rid; });
      for (const [rid, r] of Object.entries(d.cr)) { const was = (g.cr || {})[rid] || {}; const mine = Object.keys(crm).filter((u) => crm[u] === rid); const had = Object.keys(g.crm || {}).filter((u) => g.crm[u] === rid); const n = r.days | 0;
        const ex = {}; if (n) mine.forEach((u) => { ex[u] = had.includes(u) && (was.days | 0) === n && (was.ex || {})[u] ? was.ex[u] : Date.now() + n * DAY27; });
        const no = (r.au | 0) ? [...new Set([...(was.no || []), ...had.filter((u) => !mine.includes(u))])].filter((u) => !mine.includes(u)) : []; const o = crClean({ ...r, ex, no }); if (typeof o === 'string') return toast(o); if (o.max && mine.length > o.max) return toast(`${o.n} has ${mine.length} people but its limit is ${o.max}.`); cr[rid] = o; }
      if (!SO.canManage(gid)) return saveRanks(gid, cr, crm);
      const aup = g.aup && g.aup.to && g.aup.to !== 'elder' && !cr[g.aup.to] ? { ...g.aup, on: false, to: 'elder' } : null;
      if (await save27(gid, { cr, crm, ...(aup ? { aup } : {}) }, 'Ranks saved.')) crd = null; }
  });
  // Saved by someone with the "edit ranks" power: one rank, then one person at a time, so the database can check each step.
  const saveRanks = async (gid, cr, crm) => { const flat = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, flat(x[k])])) : x == null ? null : x); const same = (a, b) => JSON.stringify(flat(a)) === JSON.stringify(flat(b)); const g0 = gOf(gid); let n = 0; let bad = false;
    const gone = Object.keys(g0.cr || {}).filter((k) => !cr[k]); const lost = Object.keys(g0.crm || {}).filter((u) => gone.includes(g0.crm[u]) && u !== Net.me);
    const people = [...new Set([...Object.keys(g0.crm || {}), ...Object.keys(crm)])].filter((u) => u !== Net.me && (g0.crm || {})[u] !== crm[u]);
    const put = async (ch) => { if (bad) return; if (!(await SO.writeGuild(gid, ch))) bad = true; else n += 1; };
    quietPromo++; try {
      for (const u of people.filter((x) => lost.includes(x))) { const c = { ...(gOf(gid).crm || {}) }; if (crm[u]) c[u] = crm[u]; else delete c[u]; if (!crm[u] || (gOf(gid).cr || {})[crm[u]]) await put({ crm: c, crl: u }); }
      for (const k of gone) { const c = { ...gOf(gid).cr }; delete c[k]; await put({ cr: c, crk: k }); }
      for (const k of Object.keys(cr)) if (rankFree(gid, k, (g0.cr || {})[k] || cr[k]) && !same((gOf(gid).cr || {})[k], cr[k])) await put({ cr: { ...(gOf(gid).cr || {}), [k]: cr[k] }, crk: k });
      for (const u of people) { const now = (gOf(gid).crm || {})[u]; if (now === crm[u]) continue; const c = { ...(gOf(gid).crm || {}) }; if (crm[u]) c[u] = crm[u]; else delete c[u]; await put({ crm: c, crl: u }); }
    } finally { quietPromo--; } crd = null; toast(bad ? (n ? 'Some of it was saved. Check the ranks and try the rest again.' : 'Could not save. Try again.') : 'Ranks saved.'); SO.rerender(); };
  document.addEventListener('change', async (e) => {
    const t = e.target.closest && e.target.closest('[data-s27="setperm"],[data-cr27p],[data-cr27a],[data-cr27f],[data-cr27any],[data-s27au]'); if (!t) return;
    const gid = SO.myGuildId(); if (!gid) return; const ds = t.dataset; if (ds.s27au ? !canMine('auto', gid) : ds.s27 === 'setperm' ? !SO.canManage(gid) : !canMine('ranks', gid)) return;
    if (ds.s27 === 'setperm') { if (SO.roleOf(Net.me, gid) !== 'leader') { toast('Only the leader can change this.'); return SO.rerender(); } return save27(gid, { setPerm: { elder: !!t.checked } }); }
    const d = crDraft(gid);
    { const k = ds.cr27p || (ds.s27au ? '' : ds.r); if (k && d.cr[k] && !rankFree(gid, k, d.cr[k])) return SO.rerender(); if (ds.cr27p && !within(gid, { p: [ds.k] })) return SO.rerender(); if (ds.cr27a && t.value && !below(gid, t.value)) { toast("You can't change that person's rank."); return SO.rerender(); } }
    if (ds.cr27p && d.cr[ds.cr27p]) { const p = new Set(d.cr[ds.cr27p].p || []); if (t.checked) p.add(ds.k); else p.delete(ds.k); d.cr[ds.cr27p].p = [...p]; return SO.rerender(); }
    if (ds.cr27any && d.cr[ds.r]) { d.cr[ds.r][ds.cr27any] = t.value; return SO.rerender(); }
    if (ds.cr27f && d.cr[ds.r]) { const r = d.cr[ds.r]; if (ds.cr27f === 'nc') { if (t.checked) r.nc = true; else delete r.nc; } else if (+t.value) r[ds.cr27f] = +t.value; else delete r[ds.cr27f]; return SO.rerender(); }
    if (ds.cr27a && t.value) { d.crm[t.value] = ds.cr27a; return SO.rerender(); }
    if (ds.s27au) { const a = { on: false, to: 'elder', d: 7, w: 0, ...(gOf(gid).aup || {}) }; const k = ds.s27au;
      if (k === 'on') a.on = !!t.checked; else if (k === 'to') { const r = (gOf(gid).cr || {})[t.value]; if (r && !within(gid, r)) { toast('That rank has powers yours doesn\'t.'); return SO.rerender(); } a.to = t.value === 'elder' || r ? t.value : 'elder'; } else if (k === 'd') a.d = AUD.includes(+t.value) ? +t.value : 7; else if (k === 'w') a.w = AUW.includes(+t.value) ? +t.value : 0;
      return save27(gid, { aup: a }, k === 'on' ? (a.on ? 'Auto-promote is on.' : 'Auto-promote is off.') : 'Saved.'); }
  });
  document.addEventListener('input', (e) => { const t = e.target.closest && e.target.closest('[data-cr27n],[data-cr27x2]'); if (!t || !crd) return; const rid = t.dataset.cr27n || t.dataset.r; const r = crd.cr[rid]; if (!r) return;
    if (t.dataset.cr27x2) { if (t.value) r[t.dataset.cr27x2] = t.value; else delete r[t.dataset.cr27x2]; } else { r.n = t.value; const tag = t.closest('.cr27').querySelector('.cr27-tag'); if (tag) tag.innerHTML = `<em class="sy27">${esc(r.s)}</em> ${esc(t.value.toUpperCase())}`; } const sv = document.querySelector('[data-cr27save]'); if (sv) sv.disabled = false; });
  // ---- auto-promote: runs on the leader's game (or the co-leader's while the leader is away) ----
  let aupAt = 0;
  const autoTick = async () => { try {
    const gid = SO.myGuildId(); if (!gid || !Net.ready || npcG(gid) || Date.now() - aupAt < 55000) return; const g = gOf(gid); const a = g.aup || {}; if (!a.on) return;
    const role = SO.roleOf(Net.me, gid); if (!(role === 'leader' || (role === 'co' && Date.now() - (g.leadSeen || g.created || 0) > DAY27))) return; aupAt = Date.now();
    const mem = SO.membersOf(gid).map((u) => (u === 'me' ? Net.me : u)).filter((u) => u && u !== Net.me);
    const jt = {}; let jtCh = false; mem.forEach((u) => { const v = (g.jt || {})[u]; if (v) jt[u] = v; else { jt[u] = Date.now(); jtCh = true; } }); if (Object.keys(g.jt || {}).length !== Object.keys(jt).length) jtCh = true;
    const toE = (a.to || 'elder') === 'elder'; const rid = toE ? null : a.to; if (!toE && !(g.cr || {})[rid]) return;
    const ready = mem.filter((u) => { const r = SO.roleOf(u, gid); if (toE ? r !== 'member' : (r !== 'member' || crOf(gid, u))) return false; return Date.now() - jt[u] >= (a.d || 7) * DAY27 && (SO.weekPoints(u) | 0) >= (a.w | 0); });
    const change = {}; const ups = [];
    if (!toE) { let us = []; ready.forEach((u) => { if (crAssign(gid, [...us, u], rid)) us.push(u); }); if (us.length) { Object.assign(change, crAssign(gid, us, rid)); ups.push(...us); } }
    else { const el = [...(g.elders || [])]; ready.forEach((u) => { if (el.length < SO.MAX_ELDERS) { el.push(u); ups.push(u); } }); if (ups.length) change.elders = el; }
    if (jtCh) change.jt = jt; if (!Object.keys(change).length) return;
    quietPromo++; let ok = false; try { ok = await SO.writeGuild(gid, change); } finally { quietPromo--; }
    if (ok) { const after = gOf(gid); for (const u of ups) await postPromo(gid, u, cardFor(after, gid, u), '', true); if (ups.length) SO.rerender(); }
  } catch (e) { /* */ } };
  // Ranks that run out are taken off, and ranks that are earned are given, one minute at a time, on the same game that
  // runs auto-promote (the leader's, or the co-leader's while the leader is away).
  const rankTick = async () => { try { const gid = SO.myGuildId(); if (!gid || !Net.ready || npcG(gid)) return; const g = gOf(gid); const crs = Object.entries(g.cr || {}); if (!crs.some(([, r]) => (r.days | 0) || (r.au | 0) || (r.ex && Object.keys(r.ex).length))) return;
    const role = SO.roleOf(Net.me, gid); if (!(role === 'leader' || (role === 'co' && Date.now() - (g.leadSeen || g.created || 0) > DAY27))) return; const now = Date.now();
    const gone = Object.entries(g.crm || {}).filter(([u, rid]) => { const x = (((g.cr || {})[rid] || {}).ex || {})[u]; return x && x < now; }).map(([u]) => u);
    if (gone.length) { const crm = { ...g.crm }; const cr = JSON.parse(JSON.stringify(g.cr)); gone.forEach((u) => { delete cr[crm[u]].ex[u]; delete crm[u]; }); if (await SO.writeGuild(gid, { crm, cr })) SO.rerender(); return; }
    const mem = SO.membersOf(gid).map((u) => (u === 'me' ? Net.me : u));
    for (const [rid, r] of crs.filter(([, x]) => (x.au | 0) > 0).sort((a, b) => b[1].au - a[1].au)) { const us = []; mem.forEach((u) => { if (SO.roleOf(u, gid) === 'member' && !crOf(gid, u) && !(r.no || []).includes(u) && (SO.weekPoints(u) | 0) >= (r.au | 0) && us.length < 5 && crAssign(gid, [...us, u], rid)) us.push(u); }); if (!us.length) continue;
      quietPromo++; let ok = false; try { ok = await SO.writeGuild(gid, crAssign(gid, us, rid)); } finally { quietPromo--; } if (ok) { for (const u of us) await postPromo(gid, u, cardFor(gOf(gid), gid, u), '', true); SO.rerender(); } return; } } catch (e) { /* */ } };
  HN.rank27 = { tick: rankTick }; setTimeout(rankTick, 12000); ;(root.Perf && root.Perf.idle ? root.Perf.idle.bind(root.Perf) : setInterval)(() => { if (document.visibilityState !== 'hidden') rankTick(); }, 60000);
  setTimeout(autoTick, 8000); ;(root.Perf && root.Perf.idle ? root.Perf.idle.bind(root.Perf) : setInterval)(autoTick, 60000);
  HN.aup27 = { tick: () => { aupAt = 0; return autoTick(); } };
  // ---- chat tools: Promote and Raid call ----
  const promoteModal = (gid) => { const g = gOf(gid); const lead = SO.roleOf(Net.me, gid) === 'leader';
    const mem = SO.membersOf(gid).map((u) => (u === 'me' ? Net.me : u)).filter((u) => u !== Net.me && SO.roleOf(u, gid) !== 'leader' && (lead || SO.roleOf(u, gid) !== 'co') && below(gid, u));
    if (!mem.length) return toast('No one to promote yet.');
    let uid = mem[0]; let to = ''; let note = '';
    const opts = (u) => { const r = SO.roleOf(u, gid); const o = []; const c = crOf(gid, u);
      if (r === 'member' && (g.elders || []).length < SO.MAX_ELDERS) o.push(['elder', 'Elder', ((g.ranks || {}).elder || {}).c || '#5fe08a']);
      if (lead && r !== 'co') o.push(['co', g.co ? 'Co-leader (replaces the current one)' : 'Co-leader', ((g.ranks || {}).co || {}).c || '#3ad0ff']);
      Object.keys(g.cr || {}).sort().forEach((rid) => { if ((!c || c.id !== rid) && within(gid, g.cr[rid])) o.push([`cr:${rid}`, g.cr[rid].n, g.cr[rid].c]); }); return o; };
    const body = () => { const o = opts(uid); if (!o.some(([k]) => k === to)) to = (o[0] || [''])[0];
      return `<p class="eyebrow" style="margin:0">Promotion</p><h3 style="margin:2px 0 8px">Promote a guildmate</h3>
      <label class="pf-lbl">Who <select class="pf-in" data-pm27u>${mem.map((u) => `<option value="${esc(u)}" ${u === uid ? 'selected' : ''}>${esc(Net.name(u))} · ${esc(rankName(gid, u))}</option>`).join('')}</select></label>
      <p class="eyebrow" style="margin:8px 0 4px">New rank</p><div class="pm27-r">${o.map(([k, n, c]) => `<button type="button" class="hn-btn ${k === to ? 'gold' : 'ghost'}" data-pm27r="${esc(k)}" style="--rc:${esc(c)}"><i style="background:${esc(c)}"></i>${esc(n)}</button>`).join('') || '<p class="muted small">No higher rank is free for them right now.</p>'}</div>
      <label class="pf-lbl">Message <small>optional, up to 60 letters</small><input class="pf-in" data-pm27n maxlength="60" value="${esc(note)}" placeholder="Say something to the guild"></label>
      <div class="modal-actions"><button type="button" class="btn btn-primary" data-pm27go ${to ? '' : 'disabled'}>Promote</button><button type="button" class="btn" data-close>Cancel</button></div>`; };
    const m = UI.openModal(`<div class="hn-result pm27" data-noswipe data-pm27b>${body()}</div>`, { small: true }); const redraw = () => { m.root.querySelector('[data-pm27b]').innerHTML = body(); };
    m.root.addEventListener('change', (e) => { if (e.target.matches('[data-pm27u]')) { uid = e.target.value; redraw(); } });
    m.root.addEventListener('input', (e) => { if (e.target.matches('[data-pm27n]')) note = e.target.value; });
    m.root.addEventListener('click', async (e) => { const r = e.target.closest('[data-pm27r]'); if (r) { to = r.dataset.pm27r; return redraw(); }
      if (!e.target.closest('[data-pm27go]') || !to) return; const nt = SO.cleanText(note, 60); if (nt && !SO.SAFE.ok(nt)) return toast('Keep it friendly: change the message.');
      const g2 = gOf(gid); const el = (g2.elders || []).filter((x) => x !== uid); const change = {};
      if (to === 'elder') change.elders = [...el, uid].slice(0, SO.MAX_ELDERS);
      else if (to === 'co') { if (HN.rg26 && HN.rg26.isPilot && HN.rg26.isPilot(uid)) return toast(`${Net.name(uid)} said they'd rather not, maybe later.`); change.co = uid; change.elders = el; }
      else if (to.startsWith('cr:')) { const ch = crAssign(gid, [uid], to.slice(3)); if (!ch) return toast('That rank is full. Raise its limit in Settings › Ranks, or free up a spot.'); Object.assign(change, ch); }
      m.close(); quietPromo++; let ok = false; try { ok = await SO.writeGuild(gid, forOne(gid, change, uid)); } finally { quietPromo--; }
      if (!ok) return toast('Could not save. Try again.'); await postPromo(gid, uid, cardFor(gOf(gid), gid, uid), nt, false); toast(`${Net.name(uid)} was promoted.`); SO.rerender(); });
  };
  // A guild call for the challenge opens Leaderboards on its Guilds tab, where the weekly challenge is.
  document.addEventListener('click', (e) => { if (!(e.target.closest && e.target.closest('[data-ch27go]'))) return; HN.ui.go('leaders'); let n = 0; const t = setInterval(() => { const b = document.querySelector('[data-hn="lbtab"][data-k="guilds"]'); if (b) b.click(); if (b || ++n > 20) clearInterval(t); }, 100); });
  const canRally = (gid) => canPingAll(Net.me, gid) || HN.permX(Net.me, gid, 'rally');
  const RALLY_CD = 15 * 60000;
  const rallyModal = (gid) => { if (HN.call28) return HN.call28.open(gid); let last = 0; try { last = +localStorage.getItem('swcg-rc27') || 0; } catch (e) { /* */ }
    const wait = last + RALLY_CD - Date.now(); if (wait > 0) return toast(`You can send another guild call in ${Math.ceil(wait / 60000)} min.`);
    const g = SO.graidNow(); let T = null; try { T = HN.graidTotals ? HN.graidTotals(gid) : null; } catch (e) { T = null; }
    const left = (f) => (T && T[f] ? Math.round((T[f].left / Math.max(1, T[f].pool)) * 100) : 100);
    const boss = (f) => { const d = g && g[f] && D.UNIT_MAP[g[f].boss]; return d ? d.name : f === 'fleet' ? 'the fleet boss' : 'the ground boss'; };
    let f = T && T.ground && T.ground.down ? 'fleet' : T && T.fleet && T.fleet.down ? 'ground' : left('fleet') > left('ground') ? 'fleet' : 'ground';
    const officer = canFocus(gid); const ev = liveEv(gid); const cw = chOf(chWeek()); const TXT = { ground: 'All hands to the raid!', fleet: 'All hands to the raid!', ch: 'Everyone on the weekly challenge!', ev: 'Everyone on the guild event!' };
    // One card for everything that isn't the raid. It changes by itself: each week's challenge, or the guild event while one is on.
    let w = ev ? 'ev' : 'ch'; const cwi = (CHW[cw[0]] || ['📈'])[0]; const cl = weekEnds(chWeek()) - now4();
    const card1 = () => { const E = w === 'ev' && ev ? EVK[ev.k] : null; const host = E ? Net.name(ev.by) : ''; return `<button type="button" class="rc27-f rc27-w ${f === w ? 'on' : ''}" data-rc27f="${w}"><i aria-hidden="true">${E ? E.i : cwi}</i><span><small>${E ? 'Guild event' : 'This week\'s challenge'} · ${left27(E ? ev.end - Date.now() : cl)}</small><b>${esc(E ? E.n : cw[1])}</b><em>${esc(E ? E.how(host) : CHH[cw[0]] || cw[2])}</em></span></button>${ev ? `<button type="button" class="rc27-sw" data-rc27w>${E ? `Show the weekly challenge instead: ${esc(cw[1])}` : `Show the guild event instead: ${esc(EVK[ev.k].n)}`}</button>` : ''}`; };
    const all = () => opt('ground') + opt('fleet') + (officer ? card1() : '');
    const opt = (k) => { const down = T && T[k] && T[k].down; const bd = g && g[k] && D.UNIT_MAP[g[k].boss]; let pic = ''; try { pic = bd && root.Art && root.Art.unitArt ? root.Art.unitArt(bd) : ''; } catch (e2) { pic = ''; } return `<button type="button" class="rc27-f ${k === f ? 'on' : ''}" data-rc27f="${k}" ${down ? 'disabled' : ''}>${pic ? `<span class="rc27-art">${pic}</span>` : ''}<small>${k === 'fleet' ? 'Fleet front · ships' : 'Ground front · characters'}</small><b>${esc(boss(k))}</b><span class="rc27-hp"><i style="width:${left(k)}%"></i></span><em>${down ? 'Cleared' : `${left(k)}% health left`}</em></button>`; };
    const m = UI.openModal(`<div class="hn-result rc27-m" data-noswipe><p class="eyebrow" style="margin:0">📢 Guild call</p><h3 style="margin:2px 0 8px">What should everyone focus on?</h3><div class="rc27-fs" data-rc27fs>${all()}</div><input class="pf-in" data-rc27in maxlength="80" value="All hands to the raid!" style="width:100%;margin-top:10px"><p class="muted small" style="margin:6px 0 0">Everyone in the guild gets a ping with a button straight there. One call every 15 minutes.</p><div class="modal-actions"><button type="button" class="btn btn-primary" data-rc27go>Send guild call</button><button type="button" class="btn" data-close>Cancel</button></div></div>`, { small: true });
    m.root.addEventListener('click', (e) => { const inp0 = m.root.querySelector('[data-rc27in]'); if (e.target.closest('[data-rc27w]')) { w = w === 'ev' ? 'ch' : 'ev'; if (inp0.value.trim() === TXT[f]) inp0.value = TXT[w]; f = w; m.root.querySelector('[data-rc27fs]').innerHTML = all(); return; } const b = e.target.closest('[data-rc27f]'); if (!b || b.disabled) return; const inp = m.root.querySelector('[data-rc27in]'); if (inp.value.trim() === TXT[f]) inp.value = TXT[b.dataset.rc27f]; f = b.dataset.rc27f; m.root.querySelector('[data-rc27fs]').innerHTML = all(); });
    m.root.querySelector('[data-rc27go]').addEventListener('click', async () => { const t = SO.cleanText(m.root.querySelector('[data-rc27in]').value, 80) || TXT[f]; if (!SO.SAFE.ok(t)) return toast('Keep it friendly: change the message.'); const raid = f === 'ground' || f === 'fleet'; const e0 = f === 'ev' ? liveEv(gid) : null; if (f === 'ev' && !e0) return toast('That event just ended.'); m.close();
      if (!(await send27(t, { rc: 1, e: 1, f, rid: raid && g ? g.id : '', ...(e0 ? { ek: e0.k } : {}) }, (x) => x.rc))) return toast('Could not send. Try again.'); try { localStorage.setItem('swcg-rc27', String(Date.now())); } catch (e) { /* */ }
      if (!raid && HN.focus27) await HN.focus27.put(gid, f === 'ev' ? { k: 'ev', e: e0.k, a: e0.at } : { k: 'ch' }); toast('Guild call sent.'); setTimeout(() => SO.rerender(), 300); }); };
  // The same raid call without the box, for when a pilot is asked to send one (js/botact27.js).
  const rallyWait = () => { let last = 0; try { last = +localStorage.getItem('swcg-rc27') || 0; } catch (e) { /* */ } return Math.max(0, Math.ceil((last + RALLY_CD - Date.now()) / 60000)); };
  const sendRally = async (gid, f, text) => { if (!canRally(gid) || rallyWait()) return false; const g = SO.graidNow(); const ok = await send27(text || 'All hands to the raid!', { rc: 1, e: 1, f: f === 'fleet' ? 'fleet' : 'ground', rid: g ? g.id : '' }, (x) => x.rc); if (ok) { try { localStorage.setItem('swcg-rc27', String(Date.now())); } catch (e) { /* */ } } return ok; };
  HN.g27tools = { tag: tag27, read: crRead, assign: crAssign, take: crTake, hold: crHold, clean: crClean, power: power27, order: rankOrder, PERMS: CPALL, MAXCR, promote: promoteModal, rally: rallyModal, canRally, canSet, crOf, rallyWait, sendRally };
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-pm27],[data-rc27]'); if (!b) return; const tr = document.querySelector('.h27-tray'); if (tr) tr.remove();
    const gid = SO.myGuildId(); if (!gid) return; if ('pm27' in b.dataset) { if (canMine('promo', gid)) promoteModal(gid); } else if (canRally(gid)) rallyModal(gid); });
  // ---------- 2.7: guildmates answer the chat cards, and raid calls bring the crew online ----------
  // HoloNet pilots in your guild cheer promotions, level-ups, feats and podiums, and most of them answer a raid call
  // within a few minutes and attack the front it named. Every device works out the same replies, so nothing is sent.
  const h27 = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng27 = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const crewOf = (gid) => SO.membersOf(gid).filter((u) => (HN.rg26 && HN.rg26.isPilot && HN.rg26.isPilot(u)) || (root.__tbBuild && /^fake/.test(String(u))));
  const FRONT = { ground: 'ground', fleet: 'fleet' };
  const rcAnswer = (uid, ts) => { const r = rng27(h27(`${uid}:${ts}:rc`)); const yes = r() < 0.82; const delay = 50000 + r() * 330000; return { yes, delay, k: r(), amt: 0.7 + r() * 0.6 }; };
  const rawCards = (gid, days = 2) => { const now = Date.now(); const out = [];
    SO.G.chat.forEach((c) => (c.msgs || []).forEach((m) => { if (m && m.g === gid && !m.s && now - m.ts < days * 864e5 && (m.pr || m.rc || m.gx)) out.push({ ...m, uid: c.uid }); })); return out; };
  const LINES = {
    pr: ['Congrats {n}! 🎉', 'Well earned, {n}', 'GG {n}, you deserve it', "Let's gooo {n}!", '{n} moving up 🔥', 'Big moves {n} 👏', 'Huge, {n}!'],
    prSelf: ['Thanks everyone! 🙏', "Thanks! I won't let you down", 'Appreciate it, crew 🫡'],
    rcc: ['On it, going for points', 'Challenge first then 💪', "In! Let's get first", 'Grinding it now', 'Logging in, give me a sec'],
    rck: ['On it, queueing ranked now', 'Climbing right now 💪', 'Ranked it is, going in', "In! Let's rank up", 'Two wins off my next rank, perfect timing'],
    rce: ['On it!', 'Going for the event now', "In! Let's see who wins it", 'Count me in', 'Logging in, give me a sec'],
    rc: ['On my way! ⚔', 'Hitting the {f} front now', 'Online, attacking the {f} front', 'Squad ready, going in', "Let's take this thing down 💥", 'In! {f} front it is', 'Logging in, give me a sec'],
    lvl: ['Level {n}!! 🔥', "LET'S GO level {n}", "Guild's getting strong 💪", 'Level {n} already?! Nice', 'Worth every Beskar'],
    feat: ['New feat! 🏅', "That's a cool one", "Didn't even know that was a feat lol", 'Another one for the wall 🏆'],
    pod: ['PODIUM!! 🏆', '{p} place, let\'s go!', 'We did that 💪', 'Next week we take 1st'],
    evs: ["I'm in!", 'Challenge accepted ⚔', 'Oh this is on', "You're going down 😤", 'Count me in'],
    evw: ['GG {n}! 👏', 'Congrats {n}, well played', "Rematch next time, {n} 😤"],
  };
  const fill = (t, o) => t.replace(/\{(\w)\}/g, (_, k) => (o[k] != null ? o[k] : ''));
  const cardReplies = (gid) => { const crew = crewOf(gid); if (!crew.length) return []; const now = Date.now(); const out = []; let next = 0;
    const push = (uid, t, ts) => { if (ts <= now) out.push({ g: gid, uid, t, ts: Math.round(ts) }); else if (!next || ts < next) next = ts; };
    { const e = gOf(gid).ev; if (e && e.bot && e.by && now - e.at < 2 * 864e5) out.push({ g: gid, uid: e.by, t: `started a guild event: ${(EVK[e.k] || {}).n || 'Event'}!`, ts: e.at, gx: { k: 'evs', ek: e.k, end: e.end, pz: e.pz } }); }
    for (const m of rawCards(gid)) { const r = rng27(h27(`${m.uid}:${m.ts}:re`));
      if (m.rc) { if (m.f === 'ev' && m.ek === 'donate') continue; const cid = m.f === 'ch' ? chOf(Math.floor((m.ts - OFF) / WK))[0] : ''; const doing = cid && HN.chw27 && HN.chw27[cid] ? HN.chw27[cid][2] : ''; const RL = m.f === 'ch' ? (doing ? [`On it, ${doing}`, `Ok, ${doing} 💪`, `In! ${doing.charAt(0).toUpperCase()}${doing.slice(1)}`, ...LINES.rcc] : LINES.rcc) : m.f === 'ev' ? LINES.rce : m.f === 'rank' ? LINES.rck : LINES.rc; crew.forEach((u) => { const a = rcAnswer(u, m.ts); if (a.yes && a.k < 0.45) push(u, fill(RL[Math.floor(r() * RL.length)], { f: m.f === 'fleet' ? 'fleet' : 'ground' }), m.ts + a.delay - 20000); }); continue; }
      const kind = m.pr ? 'pr' : (m.gx && LINES[m.gx.k]) ? m.gx.k : null; if (!kind) continue;
      const who = crew.filter((u) => !(m.pr && u === m.pr.u)); const n = Math.min(who.length, 1 + Math.floor(r() * 3));
      const name = m.pr ? Net.name(m.pr.u) : m.gx && m.gx.u ? Net.name(m.gx.u) : '';
      const pl = m.gx && m.gx.p ? ['1st', '2nd', '3rd'][m.gx.p - 1] || '' : '';
      for (let i = 0; i < n; i++) { const u = who[Math.floor(r() * who.length)]; const L = LINES[kind]; push(u, fill(L[Math.floor(r() * L.length)], { n: name || (m.gx && m.gx.n) || '', p: pl }), m.ts + 15000 + r() * 220000); }
      if (m.pr && crew.includes(m.pr.u) && r() < 0.7) push(m.pr.u, LINES.prSelf[Math.floor(r() * LINES.prSelf.length)], m.ts + 60000 + r() * 200000); }
    try { if (HN.tac27) HN.tac27.replies(gid, crew, push); } catch (e) { /* chat goes on */ }
    if (next && next - now < 150000) { clearTimeout(cardReplies.t); cardReplies.t = setTimeout(() => { if (SO.gtabNow && SO.gtabNow() === 'chat' && root.App && root.App.current === 'holonet') SO.rerender(); }, next - now + 400); }
    return out; };
  if (HN.rg26 && HN.rg26.chat && !HN.rg26.__c27) { const baseRg = HN.rg26.chat; HN.rg26.__c27 = true;
    HN.rg26.chat = (gid) => { const out = baseRg(gid) || []; try { return out.concat(cardReplies(gid)); } catch (e) { return out; } }; }
  // Raid calls: each pilot who answers adds a run to the named front a few minutes after the call (2 calls a day count).
  HN.rallyBoost = (uid, gid, gr) => { const g = SO.graidNow(); if (!g || gr.b !== g.id) return gr; const now = Date.now(); const perDay = {};
    const fo = HN.focus27 ? HN.focus27.list(gid).filter((x) => (x.k === 'raid' && x.r === g.id || x.k === 'ev' && x.e === 'raid') && now - x.t < 7 * 864e5 && (!x.u || x.u.includes(uid))).map((x) => ({ rc: 1, rid: g.id, ts: x.t, f: x.f || (h27(`${uid}:${x.t}`) % 2 ? 'fleet' : 'ground') })) : [];
    const calls = rawCards(gid, 7).filter((m) => m.rc && m.rid === g.id && now - m.ts < 7 * 864e5).concat(fo).sort((a, b) => a.ts - b.ts).filter((m) => { const d = Math.floor((m.ts - 6 * 3600000) / 864e5); perDay[d] = (perDay[d] || 0) + 1; return perDay[d] <= 2; });
    if (!calls.length) return gr; const out = { ...gr };
    for (const m of calls) { const a = rcAnswer(uid, m.ts); if (!a.yes || now < m.ts + a.delay) continue; const f = m.f === 'fleet' ? 'fleet' : 'ground'; const pool = HN.gpool ? HN.gpool(f, gid) : 0; const add = Math.round(pool * 0.006 * a.amt);
      if (f === 'fleet') out.f = (out.f | 0) + add; else out.d = (out.d | 0) + add; }
    return out; };
  // ---------- 2.7: guild events (leader and co-leader) ----------
  // A mini event with a live leaderboard: beat the host in a duel, donate the most, score the most guild points, or
  // deal the most raid damage. The winner can be promoted automatically when it ends. One event at a time; it lives in
  // the guild doc (ev), so everyone sees the same board.
  const WEEK27 = 604800000;
  const weekEnd = (k) => { if (k === 'raid' && HN.turns28 && HN.turns28.on()) return HN.turns28.raidOn() ? HN.turns28.ends() : 0; let sh = 0; try { sh = (S().weekShift || 0) * WEEK27; } catch (e) { /* */ } return (HN.week() + 1) * WEEK27 - sh; };
  const EVK = {
    duel: { i: '⚔', n: 'Beat me in a duel', d: (h) => `Beat ${h} in a friendly duel. Most wins takes it.`, u: 'wins', how: (h) => `Send ${h} a friendly duel and beat them. Every win is 1 point.` },
    donate: { i: '🪙', n: 'Top donor', d: () => 'Donate the most Beskar to the Vault.', u: 'Beskar', how: () => 'Open the Vault tab and donate Beskar. Every Beskar you give is 1 point.' },
    points: { i: '⚡', n: 'Most guild points', d: () => 'Score the most guild points: arena, raids and challenges all count.', u: 'pts', week: true, how: () => 'Win arena battles, hit the raid and play the weekly challenge. Every guild point you earn counts.' },
    raid: { i: '💥', n: 'Most raid damage', d: () => "Deal the most damage to this week's guild raid.", u: 'damage', week: true, how: () => 'Open the Raid tab and attack, on the ground or with ships. All the damage you deal counts.' },
  };
  const EVD = [[3600000, '1 hour'], [3 * 3600000, '3 hours'], [6 * 3600000, '6 hours'], [12 * 3600000, '12 hours'], [864e5, '1 day'], [2 * 864e5, '2 days'], [3 * 864e5, '3 days'], [7 * 864e5, '7 days']];
  const evOf = (gid) => { const e = gOf(gid).ev; return e && e.k && EVK[e.k] ? e : null; };
  const liveEv = (gid) => { const e = evOf(gid); return e && !e.done ? e : null; };
  const raidOf = (gid) => { const o = {}; try { const T = HN.graidTotals(gid); ['ground', 'fleet'].forEach((f) => (T[f].rows || []).forEach((r) => { const u = r.uid === 'me' ? Net.me : r.uid; o[u] = (o[u] || 0) + r.dmg; })); } catch (e) { /* */ } return o; };
  const metric = (gid, k) => { const mem = SO.membersOf(gid).map((u) => (u === 'me' ? Net.me : u)); const o = {};
    if (k === 'donate') { const d = SO.donors(gid) || {}; mem.forEach((u) => { o[u] = d[u] | 0; }); }
    else if (k === 'points') mem.forEach((u) => { o[u] = SO.weekPoints(u) | 0; });
    else if (k === 'raid') { const r = raidOf(gid); mem.forEach((u) => { o[u] = Math.max(0, Math.round(+r[u] || 0)); }); }
    else mem.forEach((u) => { o[u] = 0; }); return o; };
  const duelWins = (gid, e) => { const a = {}; const b = {}; (e.w || []).forEach((u) => { a[u] = (a[u] || 0) + 1; });
    rawCards(gid, 8).forEach((m) => { if (m.gx && m.gx.k === 'duelw' && m.gx.h === e.by && m.uid !== e.by && m.ts >= e.at && m.ts <= e.end + 600000) b[m.uid] = (b[m.uid] || 0) + 1; });
    const o = {}; new Set([...Object.keys(a), ...Object.keys(b)]).forEach((u) => { o[u] = Math.max(a[u] || 0, b[u] || 0); }); return o; };
  const evBoard = (gid, e) => { const out = [];
    if (e.k === 'duel') { const w = duelWins(gid, e); Object.keys(w).forEach((u) => out.push({ u, v: w[u] })); }
    else { const now = metric(gid, e.k); const base = e.base || {}; Object.keys(now).forEach((u) => { const v = Math.max(0, Math.round(now[u] - (+base[u] || 0))); if (v > 0) out.push({ u, v }); }); }
    const mem = new Set(SO.membersOf(gid).map((u) => (u === 'me' ? Net.me : u))); // members only: nobody outside the guild can score in its events
    return out.filter((x) => mem.has(x.u) && (x.u !== e.by || e.k !== 'duel')).sort((a, b) => b.v - a.v); };
  const left27 = (ms) => { if (ms <= 0) return 'ended'; const h = Math.floor(ms / 3600000); const m = Math.max(1, Math.floor((ms % 3600000) / 60000)); return h >= 48 ? `${Math.floor(h / 24)} days left` : h ? `${h}h ${m}m left` : `${m} min left`; };
  const prizeName = (gid, pz) => (pz === 'elder' ? 'Elder' : pz && pz.startsWith('cr:') ? (((gOf(gid).cr || {})[pz.slice(3)] || {}).n || 'a custom rank') : '');
  const evPanel = (gid, compact) => { const e = evOf(gid); if (!e || (e.done && Date.now() - e.end > 864e5)) return ''; const K = EVK[e.k]; const B = evBoard(gid, e).slice(0, compact ? 3 : 10); const pz = prizeName(gid, e.pz);
    const host = Net.name(e.by); const meHost = e.by === Net.me;
    return `<div class="ev27 ${e.done ? 'done' : ''}"><div class="ev27-top"><span class="ev27-i">${K.i}</span><div><p class="eyebrow">Guild event · ${e.done ? 'finished' : esc(left27(e.end - Date.now()))}</p><b class="ev27-n">${esc(K.n)}</b><small>${esc(e.done ? K.d(host) : `Hosted by ${host}.`)}${pz ? ` Winner is promoted to <b>${esc(pz)}</b>.` : ''}</small>${e.rw ? `<span class="ev27-potb">💰 Prize pot: <b>${esc(potTxt(e.rw))}</b></span>` : ''}</div></div>
      ${e.done ? '' : `<p class="ev27-how"><b>How to get points</b>${esc(K.how(host))}</p>`}
      <ol class="ev27-b">${B.map((x, i) => `<li class="${x.u === Net.me ? 'me' : ''}"><i>${i + 1}</i><span>${esc(Net.name(x.u))}</span><b>${fmt(x.v)} <small>${esc(K.u)}</small></b></li>`).join('') || `<li class="none">${e.done ? 'Nobody scored.' : 'No scores yet. Be the first!'}</li>`}</ol>
      ${e.done ? (e.cx ? '<p class="ev27-win">Event deleted.</p>' : e.win ? `<p class="ev27-win">🏆 Winner: <b>${esc(Net.name(e.win))}</b></p>` : '') : `<div class="ev27-act">${e.k === 'duel' && !meHost ? `<button type="button" class="hn-btn gold" data-ev27duel>Duel ${esc(host)} ›</button>` : e.k === 'donate' ? '<button type="button" class="hn-btn gold" data-hn="gtab" data-t="vault">Donate in the Vault ›</button>' : e.k === 'raid' ? '<button type="button" class="hn-btn gold" data-hn="gtab" data-t="raid">Go to the raid ›</button>' : ''}${canMine('event', gid) ? '<button type="button" class="hn-btn ghost" data-ev27end>End now</button><button type="button" class="hn-btn ghost" data-ev27cx>Cancel event</button>' : ''}</div>`}</div>`; };
  // Prize pots: paid from the host's own wallet the moment the event starts, held until it ends, then split between
  // the winners (or handed back if the event is cancelled).
  const CURS = { kyber: { n: 'Kyber', max: 2000, have: () => root.Player.state.crystals | 0, take: (n) => { root.Player.state.crystals -= n; root.Player.save(); }, give: (n) => { root.Player.state.crystals += n; root.Player.save(); } },
    credits: { n: 'credits', max: 500000, have: () => root.Player.state.credits | 0, take: (n) => { root.Player.state.credits -= n; root.Player.save(); }, give: (n) => { root.Player.state.credits += n; root.Player.save(); } },
    beskar: { n: 'Beskar', max: 20000, have: () => S().beskar | 0, take: (n) => { S().beskar -= n; HN.save(); }, give: (n) => { S().beskar += n; HN.save(); } },
    auro: { n: 'Aurodium', max: 200, have: () => root.Player.state.aurodium | 0, take: (n) => { root.Player.state.aurodium -= n; root.Player.save(); }, give: (n) => { root.Player.state.aurodium += n; root.Player.save(); } } };
  const SPLIT = { all: [1], top3: [0.6, 0.25, 0.15] };
  const potTxt = (rw) => (rw && CURS[rw.cur] ? `${fmt(rw.amt)} ${CURS[rw.cur].n}${rw.split === 'top3' ? ` (top 3 split 60/25/15${rw.part ? ', plus 20% shared by everyone who scores' : ''})` : ''}` : '');
  const escrow = () => { const h = S(); h.ev27esc = h.ev27esc || {}; return h.ev27esc; };
  const eventModal = (gid) => { if (liveEv(gid)) return toast('Your guild already has an event running. End or cancel it first (Overview).');
    let k = 'duel'; let dur = 864e5; let pz = 'none'; let cur = ''; let amt = 0; let split = 'all'; let part = false; let custH = 0; const g = gOf(gid);
    const prizes = () => [['none', 'Bragging rights only']].concat((g.elders || []).length < SO.MAX_ELDERS ? [['elder', 'Promotion to Elder']] : []).concat(Object.keys(g.cr || {}).sort().map((rid) => [`cr:${rid}`, `Promotion to ${g.cr[rid].n}`]));
    const realDur = () => (dur === -1 ? Math.max(1, Math.min(168, custH | 0)) * 3600000 : dur);
    const body = () => { const K = EVK[k]; const d = realDur(); const end = Math.min(Date.now() + d, K.week ? weekEnd(k) : Infinity); const cut = K.week && Date.now() + d > weekEnd(k); const C = cur && CURS[cur];
      return `<p class="eyebrow" style="margin:0">Guild event</p><h3 style="margin:2px 0 8px">Start a mini event</h3>
      <div class="ev27-ks">${Object.entries(EVK).filter(([x]) => x !== 'raid' || weekEnd('raid') > Date.now()).map(([x, v]) => `<button type="button" class="ev27-k ${x === k ? 'on' : ''}" data-ev27k="${x}"><i>${v.i}</i><b>${esc(v.n)}</b><small>${esc(v.d('me'))}</small></button>`).join('')}</div>
      <p class="eyebrow ev27-l">How long</p><div class="ev27-ch">${EVD.map(([v, n]) => `<button type="button" class="${v === dur ? 'on' : ''}" data-ev27d="${v}">${n}</button>`).join('')}<button type="button" class="${dur === -1 ? 'on' : ''}" data-ev27d="-1">Custom</button></div>
      ${dur === -1 ? `<label class="ev27-cust">Hours ${root.Num27.box({ max: 168, min: 1, val: custH || 24, lb: 'Hours', at: 'data-ev27h' })}</label>` : ''}
      ${cut ? `<p class="muted small" style="margin:2px 0 0">Guild points and raid damage reset with the week, so this one ends with the week (${esc(left27(end - Date.now()))}).</p>` : ''}
      <p class="eyebrow ev27-l">Promotion</p><div class="ev27-ch">${prizes().map(([v, n]) => `<button type="button" class="${v === pz ? 'on' : ''}" data-ev27p="${esc(v)}">${esc(n)}</button>`).join('')}</div>
      <p class="eyebrow ev27-l">Prize pot <small>from your own wallet, held until the event ends</small></p><div class="ev27-ch">${[['', 'No pot']].concat(Object.entries(CURS).map(([x, v]) => [x, v.n[0].toUpperCase() + v.n.slice(1)])).map(([v, n]) => `<button type="button" class="${v === cur ? 'on' : ''}" data-ev27c="${v}">${n}</button>`).join('')}</div>
      ${C ? `<div class="ev27-pot"><label>Amount ${root.Num27.box({ max: Math.max(1, Math.min(C.max, C.have())), min: 1, val: amt, w: 13, ph: 'like 10K', lb: 'Amount', at: 'data-ev27a' })}</label><small>You have ${fmt(C.have())} ${C.n}. Most per event: ${fmt(C.max)}.</small>
        <div class="ev27-ch">${[['all', 'Winner takes all'], ['top3', 'Top 3 split 60/25/15']].map(([v, n]) => `<button type="button" class="${v === split ? 'on' : ''}" data-ev27s="${v}">${n}</button>`).join('')}<button type="button" class="${part && split === 'top3' ? 'on' : ''}" data-ev27part ${split === 'top3' ? '' : 'disabled title="Only with the top 3 split"'}>+ Participation (everyone who scores shares 20%)</button></div></div>` : ''}
      <p class="muted small" style="margin:6px 0 0">Everyone gets a ping with a live leaderboard. When it ends, the winners are announced in chat${pz !== 'none' ? ', the winner is promoted (if they hold a lower rank)' : ''}${C ? ' and the pot is paid out' : ''}. Cancel it before the end and ${C ? 'the pot comes back to you' : 'nothing is paid'}.</p>
      <div class="modal-actions"><button type="button" class="btn btn-primary" data-ev27go>Start event</button><button type="button" class="btn" data-close>Cancel</button></div>`; };
    const m = UI.openModal(`<div class="hn-result ev27-m" data-noswipe data-ev27b>${body()}</div>`, { small: true }); const redraw = () => { m.root.querySelector('[data-ev27b]').innerHTML = body(); };
    m.root.addEventListener('input', (e) => { if (e.target.matches('[data-ev27a]')) amt = root.Num27.val(e.target); if (e.target.matches('[data-ev27h]')) custH = root.Num27.val(e.target); });
    m.root.addEventListener('click', async (e) => { if (e.target.closest('[data-ev27part]')) { if (split === 'top3') { part = !part; redraw(); } return; }
      const t = e.target.closest('[data-ev27k],[data-ev27d],[data-ev27p],[data-ev27c],[data-ev27s]');
      if (t) { const d = t.dataset; if (d.ev27k) k = d.ev27k; if (d.ev27d) { dur = +d.ev27d; if (dur === -1 && !custH) custH = 24; } if (d.ev27p) pz = d.ev27p; if (d.ev27c != null) { cur = d.ev27c; amt = 0; } if (d.ev27s) { split = d.ev27s; if (split === 'all') part = false; } return redraw(); }
      if (!e.target.closest('[data-ev27go]')) return; const K = EVK[k]; const at = Date.now(); const end = Math.min(at + realDur(), K.week ? weekEnd(k) : Infinity);
      if (end - at < 10 * 60000) return toast('The week ends too soon for this one. Pick another event or start it after the reset.');
      let rw = null; if (cur) { const C = CURS[cur]; if (!(amt >= 1)) return toast(`Pick how much ${C.n} goes in the pot.`); if (amt > C.max) return toast(`The most per event is ${fmt(C.max)} ${C.n}.`); if (amt > C.have()) return toast(`You only have ${fmt(C.have())} ${C.n}.`); rw = { cur, amt, split, ...(part && split === 'top3' ? { part: true } : {}) }; }
      if (rw && !(await UI.confirmBox(`Put ${fmt(rw.amt)} ${CURS[rw.cur].n} in the pot?`, 'It leaves your wallet now and is held until the event ends. Cancel the event early and you get it all back.', 'Start event'))) return;
      const base = k === 'duel' ? {} : metric(gid, k); const ev = { k, by: Net.me, at, end, pz, base, w: [], done: false, ...(rw ? { rw } : {}) };
      if (rw) { CURS[rw.cur].take(rw.amt); escrow()[`${gid}:${at}`] = { cur: rw.cur, amt: rw.amt }; HN.save(); }
      m.close(); if (!(await SO.writeGuild(gid, { ev }))) { if (rw) { CURS[rw.cur].give(rw.amt); delete escrow()[`${gid}:${at}`]; HN.save(); } return toast('Could not start the event. Try again.'); }
      await send27(`started a guild event: ${K.n}!`, { gx: { k: 'evs', ek: k, end, pz, ...(rw ? { rw: { cur: rw.cur, amt: rw.amt, split: rw.split } } : {}) }, e: 1 }, (x) => x.gx && x.gx.k === 'evs'); toast('Event started.'); SO.rerender(); }); };
  // Cancel: no winners; the host's pot comes back on the host's own game.
  const cancelEv = async (gid) => { const g = gOf(gid); if (!g.ev || g.ev.done) return; if (!(await UI.confirmBox('Cancel the event?', g.ev.rw ? 'Nobody wins and the prize pot goes back to whoever put it up.' : 'Nobody wins.', 'Cancel event'))) return;
    if (await SO.writeGuild(gid, { ev: { ...g.ev, done: true, cx: true, win: '', end: Math.min(g.ev.end, Date.now()) } })) { toast('Event deleted.'); escrowTick(); SO.rerender(); } else toast('Could not cancel. Try again.'); };
  // Pots: refunds for the host, winnings for the winners (once each, on their own game).
  const escrowTick = () => { try { const gid = SO.myGuildId(); if (!gid) return; const e = evOf(gid); const h = S(); const E = escrow();
    Object.keys(E).forEach((key) => { const [g2, at] = key.split(':'); if (g2 !== gid) return; if (!e || +at !== e.at) { if (!e || e.at > +at) { /* a newer event replaced it: it ended without us seeing it */ } } if (e && +at === e.at && e.done) { if (e.cx) { CURS[E[key].cur].give(E[key].amt); toast(`Event deleted: ${fmt(E[key].amt)} ${CURS[E[key].cur].n} came back to you.`); } delete E[key]; HN.save(); } });
    if (e && e.done && !e.cx && e.rw && e.rw.pay && e.rw.pay[Net.me]) { h.ev27paid = h.ev27paid || {}; const key = `${gid}:${e.at}`; if (!h.ev27paid[key]) { const n = e.rw.pay[Net.me] | 0; h.ev27paid[key] = n; HN.save(); const C = CURS[e.rw.cur]; if (C && n > 0) { C.give(n); const B = evBoard(gid, e); const place = B.findIndex((x) => x.u === Net.me);
      UI.openModal(`<div class="hn-result ev27-won" data-noswipe><p class="eyebrow" style="margin:0">Guild event · ${esc(EVK[e.k].n)}</p><div class="ev27-wonp">${['🥇', '🥈', '🥉'][place] || '🎖'}</div><h3 style="margin:4px 0">${place >= 0 && place < 3 ? `You placed ${['1st', '2nd', '3rd'][place]}!` : 'Thanks for taking part!'}</h3><p class="ev27-wonx">+${fmt(n)} ${C.n}</p><div class="modal-actions"><button type="button" class="btn btn-primary" data-close>Collect</button></div></div>`, { small: true }); } } }
  } catch (e) { /* */ } };
  setInterval(() => { if (document.visibilityState !== 'hidden') escrowTick(); }, 15000); setTimeout(escrowTick, 6000);
  // Duel the host: a live friendly duel when they're online.
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-ev27duel],[data-ev27end],[data-ev27cx]'); if (!b) return; const gid = SO.myGuildId(); const ev = gid && liveEv(gid); if (!ev) return;
    if ('ev27cx' in b.dataset) { if (canMine('event', gid)) cancelEv(gid); return; }
    if ('ev27end' in b.dataset) { if (!canMine('event', gid)) return; UI.confirmBox('End the event now?', 'The leaderboard as it stands decides the winners.', 'End event').then((ok) => { if (ok) { ev.end = Date.now() - 1; evTick(true); } }); return; }
    const host = ev.by; const nm = Net.name(host); if (HN.rg26 && HN.rg26.isPilot && HN.rg26.isPilot(host) && HN.botBrain && HN.botBrain.start) { HN.botBrain.start(host, 'character'); return; } const on = HN.Duel && (HN.Duel.peers || []).some((p) => p.by === host);
    if (!on || !HN.Duel.challengeFriend) return toast(`${nm} isn't online right now. Try again when they are.`);
    HN.Duel.challengeFriend({ peer: host, by: host, nm }, 'character', false, HN.fr26 ? HN.fr26.mode() : '', null); });
  // Results: a member who beats the host posts a duel win; the host records anyone who beats them (bots included).
  if (UI.hooks && UI.hooks.battleEnd) UI.hooks.battleEnd.push((battle, params, won) => { try { const gid = SO.myGuildId(); const ev = gid && liveEv(gid); if (!ev || ev.k !== 'duel' || !params || params.type !== 'hn') return;
    const opp = params.hn === 'botfr' ? params.uid : params.hn === 'duel' ? (HN.Duel && HN.Duel.match && HN.Duel.match.by) : null; if (!opp) return;
    if (ev.by === Net.me && !won && SO.membersOf(gid).includes(opp)) { const g = gOf(gid); const e2 = { ...g.ev, w: [...(g.ev.w || []), opp].slice(-60) }; SO.writeGuild(gid, { ev: e2 }).then(() => send27(`${Net.name(opp)} beat me in a duel!`, { gx: { k: 'duelw', h: Net.me, u: opp } }, (x) => x.gx && x.gx.k === 'duelw')); }
    else if (opp === ev.by && won && ev.by !== Net.me) send27(`beat ${Net.name(ev.by)} in a duel!`, { gx: { k: 'duelw', h: ev.by, u: Net.me } }, (x) => x.gx && x.gx.k === 'duelw'); } catch (e) { /* */ } });
  // The runner: the leader's game (or the co-leader's while the leader is away) finishes events, offers bot duels to
  // the host, and posts level, feat and podium cards.
  const runner = (gid) => { const g = gOf(gid); const role = SO.roleOf(Net.me, gid); return role === 'leader' || (role === 'co' && Date.now() - (g.leadSeen || g.created || 0) > DAY27); };
  let evBusy = false;
  const evTick = async (force) => { if (evBusy) return; evBusy = true; try { const gid = SO.myGuildId(); if (!gid || !Net.ready || npcG(gid)) return; const ev = liveEv(gid); if (!ev) return;
    if (ev.k === 'duel' && ev.by === Net.me && !UI.App.battleActive) { let seen = {}; try { seen = JSON.parse(localStorage.getItem('swcg-ev27b') || '{}'); } catch (e) { /* */ }
      for (const u of crewOf(gid)) { const r = rng27(h27(`${u}:${ev.at}:duel`)); const call = HN.focus27 ? HN.focus27.list(gid).find((x) => x.k === 'ev' && x.a === ev.at && (!x.u || x.u.includes(u))) : null; const go = r() <= (call ? 0.95 : 0.6); if (!go) continue; const nat = ev.at + 90000 + r() * 18 * 60000; const at = call ? Math.min(nat, call.t + 45000 + r() * 5 * 60000) : nat; const key = `${ev.at}:${u}`; if (seen[key] || Date.now() < at || Date.now() > ev.end) continue;
        seen[key] = 1; try { localStorage.setItem('swcg-ev27b', JSON.stringify(seen)); } catch (e) { /* */ }
        if (HN.botBrain && HN.botBrain.start && HN.rg26 && HN.rg26.isPilot(u)) toast(`⚔ ${Net.name(u)} took your duel challenge`, { onTap: () => HN.botBrain.start(u, 'character'), tap: 'Tap to battle' }); break; } }
    if (!(force || Date.now() >= ev.end) || !runner(gid) && !force) return;
    const B = evBoard(gid, ev); const win = B[0] && B[0].v > 0 ? B[0].u : ''; const g = gOf(gid); const change = { ev: { ...g.ev, done: true, win, end: Math.min(g.ev.end, Date.now()) } };
    if (ev.rw && win) { const sc = B.filter((x) => x.v > 0); const sp = (SPLIT[ev.rw.split] || [1]).slice(0, sc.length); const others = ev.rw.part ? sc.slice(sp.length, 60 - sp.length) : []; const partPot = others.length ? Math.floor(ev.rw.amt * 0.2) : 0; const main = ev.rw.amt - partPot; const tot = sp.reduce((a, x) => a + x, 0); const pay = {}; let left = main;
      sp.forEach((f, i) => { const n = i === sp.length - 1 ? left : Math.floor((main * f) / tot); pay[sc[i].u] = (pay[sc[i].u] || 0) + n; left -= n; }); if (others.length) { const each = Math.floor(partPot / others.length); others.forEach((x) => { pay[x.u] = (pay[x.u] || 0) + each; }); const rest = partPot - each * others.length; if (rest) pay[sc[0].u] += rest; } change.ev.rw = { ...ev.rw, pay }; }
    else if (ev.rw && !win) change.ev.cx = true;
    if (win && ev.pz && ev.pz !== 'none') { const r = SO.roleOf(win, gid);
      if (ev.pz === 'elder' && r === 'member' && (g.elders || []).length < SO.MAX_ELDERS) change.elders = [...(g.elders || []), win];
      else if (ev.pz.startsWith('cr:') && (g.cr || {})[ev.pz.slice(3)] && (r === 'member' || r === 'elder') && !crOf(gid, win)) { const ch = crAssign(gid, [win], ev.pz.slice(3)); if (ch) Object.assign(change, ch); } }
    quietPromo++; let ok = false; try { ok = await SO.writeGuild(gid, change); } finally { quietPromo--; }
    if (!ok) return; await send27(win ? `${Net.name(win)} won the guild event: ${EVK[ev.k].n}!` : `The guild event ended: ${EVK[ev.k].n}.`, { gx: { k: 'evw', ek: ev.k, u: win, v: B[0] ? B[0].v : 0, top: B.slice(0, 3).filter((x) => x.v > 0).map((x) => ({ u: x.u, v: x.v, p: (change.ev.rw && change.ev.rw.pay && change.ev.rw.pay[x.u]) || 0 })), ...(ev.rw ? { cur: ev.rw.cur } : {}) } }, (x) => x.gx && x.gx.k === 'evw');
    if (change.elders || change.crm) await postPromo(gid, win, cardFor(gOf(gid), gid, win), 'Won the guild event', false); escrowTick(); SO.rerender();
  } catch (e) { /* */ } finally { evBusy = false; } };
  // Level, feat and podium cards. Feats a guild already had when 2.7 arrived are announced a little later, one at a time.
  const gxSeen = (gid) => { try { return JSON.parse(localStorage.getItem(`swcg-gx27-${gid}`) || 'null'); } catch (e) { return null; } };
  const gxSave = (gid, v) => { try { localStorage.setItem(`swcg-gx27-${gid}`, JSON.stringify(v)); } catch (e) { /* */ } };
  const posted = (gid, key) => rawCards(gid, 8).some((m) => m.gx && m.gx.key === key);
  const WEEKLY = ['Raid Breakers', 'Busy Week'];
  const FDESC = {}; let gxBusy = false;
  const gxTick = async () => { if (gxBusy) return; gxBusy = true; try { const gid = SO.myGuildId(); if (!gid || !Net.ready || npcG(gid) || !runner(gid)) return;
    const HP = hallParts(gid); if (!HP) return; HP.feats(); const F = HP.feats.list || []; const wk = HN.week(); let st = gxSeen(gid); const first = !st; st = st || { f: {}, q: [] }; const now = Date.now();
    F.forEach(([, nm, d, ok]) => { FDESC[nm] = d; if (!ok) return; const key = `feat:${nm}${WEEKLY.includes(nm) ? `:${wk}` : ''}`; if (st.f[key]) return; st.f[key] = now; st.q.push({ key, nm, d, at: first ? now + 10 * 60000 + st.q.length * 90000 : now + 20000 }); });
    try { const res = HN.ch27 && await HN.ch27.result(HN.ch27.chWeek() - 1); const i = res && res.top ? res.top.slice(0, 3).findIndex((x) => x.g === gid) : -1; if (i >= 0) { const key = `pod:${HN.ch27.chWeek() - 1}`; if (!st.f[key]) { st.f[key] = now; st.q.push({ key, pod: i + 1, at: first ? now + 12 * 60000 : now + 20000 }); } } } catch (e) { /* */ }
    gxSave(gid, st); const due = st.q.find((x) => x.at <= now); if (!due) return; st.q = st.q.filter((x) => x !== due); gxSave(gid, st); if (posted(gid, due.key)) return;
    if (due.pod) await send27(`Our guild finished ${['1st', '2nd', '3rd'][due.pod - 1]} in the weekly challenge!`, { gx: { k: 'pod', p: due.pod, key: due.key } }, (x) => x.gx && x.gx.key === due.key);
    else await send27(`Guild feat unlocked: ${due.nm}!`, { gx: { k: 'feat', n: due.nm, d: String(due.d || '').slice(0, 80), key: due.key } }, (x) => x.gx && x.gx.key === due.key);
  } catch (e) { /* */ } finally { gxBusy = false; } };
  // Bots with the event power (a custom rank that has "Run guild events") host one now and then. The leader's game
  // writes it for them; their crewmates answer, and duels against a bot host are played against that bot.
  const botHost = async () => { try { const gid = SO.myGuildId(); if (!gid || !Net.ready || npcG(gid) || !runner(gid)) return; const g = gOf(gid); if (g.ev && !g.ev.done) return; if (g.ev && Date.now() - (g.ev.end || 0) < 12 * 3600000) return;
    const hosts = crewOf(gid).filter((u) => HN.permX(u, gid, 'event')); if (!hosts.length) return; const slot = Math.floor(Date.now() / (3 * 864e5)); const r = rng27(h27(`${gid}:${slot}:bothost`)); if (r() > 0.5) return;
    const at0 = slot * 3 * 864e5 + Math.floor(r() * 2 * 864e5); if (Date.now() < at0) return; if (g.ev && g.ev.at >= at0) return; const host = hosts[Math.floor(r() * hosts.length)];
    const k = ['duel', 'points', 'raid'][Math.floor(r() * 3)]; const K = EVK[k]; const at = Date.now(); const end = Math.min(at + 864e5, K.week ? weekEnd(k) : Infinity); if (end - at < 3600000) return;
    const ev = { k, by: host, at, end, pz: 'none', base: k === 'duel' ? {} : metric(gid, k), w: [], done: false, bot: true }; await SO.writeGuild(gid, { ev }); SO.rerender(); } catch (e) { /* */ } };
  ;(root.Perf && root.Perf.idle ? root.Perf.idle.bind(root.Perf) : setInterval)(() => { if (document.visibilityState !== 'hidden') botHost(); }, 120000); setTimeout(botHost, 15000);
  HN.botHost27 = botHost;
  setTimeout(() => { evTick(); gxTick(); }, 9000); ;(root.Perf && root.Perf.idle ? root.Perf.idle.bind(root.Perf) : setInterval)(() => { if (document.visibilityState !== 'hidden') { evTick(); gxTick(); } }, 30000);
  // Start an event with no prize pot, for when a pilot is asked to (js/botact27.js): 'ok', 'live', 'late' or 'fail'.
  const evEnd = (k, ms) => Math.min(Date.now() + ms, EVK[k].week ? weekEnd(k) : Infinity);
  const startEv = async (gid, k, ms) => { const K = EVK[k]; if (!K || !(SO.canManage(gid) || HN.permX(Net.me, gid, 'event'))) return 'fail'; if (liveEv(gid)) return 'live'; const at = Date.now(); const end = evEnd(k, ms); if (end - at < 10 * 60000) return 'late';
    if (!(await SO.writeGuild(gid, { ev: { k, by: Net.me, at, end, pz: 'none', base: k === 'duel' ? {} : metric(gid, k), w: [], done: false } }))) return 'fail';
    send27(`started a guild event: ${K.n}!`, { gx: { k: 'evs', ek: k, end, pz: 'none' }, e: 1 }, (x) => x.gx && x.gx.k === 'evs'); return 'ok'; };
  HN.ev27 = { tick: () => evTick(true), gx: gxTick, board: evBoard, liveEv, panel: evPanel, modal: eventModal, start: startEv, cancel: cancelEv, hours: (k, ms) => Math.round((evEnd(k, ms) - Date.now()) / 36e5) };
  // Guild level-ups get their own card.
  { const prevWG = SO.writeGuild; SO.writeGuild = async (gid, change) => { const lv0 = (gOf(gid).lvl | 0) || 1; const ok = await prevWG(gid, change);
    try { if (ok && change && change.lvl && change.lvl > lv0) send27(`Our guild reached level ${change.lvl}!`, { gx: { k: 'lvl', n: change.lvl, key: `lvl:${change.lvl}` } }, (x) => x.gx && x.gx.k === 'lvl'); } catch (e) { /* */ } return ok; }; }
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-ev27new]'); if (!b) return; const tr = document.querySelector('.h27-tray'); if (tr) tr.remove(); const gid = SO.myGuildId(); if (gid && (SO.canManage(gid) || HN.permX(Net.me, gid, 'event'))) eventModal(gid); });
  // Card faces for the guild cards (event started, winner, duel win, level up, feat, podium).
  const gxView = (p, l, gid) => { const x = l.gx; const by = `<span class="pr27-by">${esc(Net.name(l.uid))} · ${esc(SO.ago(l.ts))}</span>`;
    if (x.k === 'lvl') return ['gx27 lvl', `<span class="pr27-ey">⬆ Guild level up</span><b class="gx27-big">${x.n | 0}</b><span class="pr27-is">Level ${x.n | 0} reached. New upgrades and banners unlock in the Vault.</span>${by}`];
    if (x.k === 'feat') return ['gx27 feat', `<span class="pr27-ey">🏅 Feat unlocked</span><b class="pr27-nm">${esc(x.n || '')}</b><span class="pr27-is">${esc(x.d || FDESC[x.n] || '')}</span><button type="button" class="hn-btn ghost" data-hn="gtab" data-t="feats">See all feats ›</button>${by}`];
    if (x.k === 'pod') { const pl = ['1st', '2nd', '3rd'][(x.p | 0) - 1] || ''; return [`gx27 pod p${x.p | 0}`, `<span class="pr27-ey">🏆 Top 3 unlocked</span><b class="gx27-big">${pl}</b><span class="pr27-is">place in the weekly guild challenge</span>${by}`]; }
    if (x.k === 'evs') { const K = EVK[x.ek] || EVK.duel; const pz = prizeName(gid, x.pz); return ['gx27 evs', `<span class="pr27-ey">${K.i} Guild event</span><b class="pr27-nm">${esc(K.n)}</b><span class="pr27-is">${esc(K.d(Net.name(l.uid)))}${pz ? ` Winner becomes ${esc(pz)}.` : ''}${x.rw ? ` Prize pot: ${esc(potTxt(x.rw))}.` : ''} ${(+x.end || 0) > Date.now() ? `${esc(left27((+x.end || 0) - Date.now()))}.` : 'Finished.'}</span><button type="button" class="hn-btn gold" data-ev27lb>Leaderboard ›</button>${by}`]; }
    if (x.k === 'evw') { const K = EVK[x.ek] || EVK.duel; const C = x.cur && CURS[x.cur]; const top = Array.isArray(x.top) ? x.top.slice(0, 3) : x.u ? [{ u: x.u, v: x.v, p: 0 }] : [];
      const order = top.length === 3 ? [1, 0, 2] : top.length === 2 ? [1, 0] : [0];
      return ['gx27 evw', `<span class="pr27-ey">🏆 ${esc(K.n)} · results</span>${top.length ? `<div class="ev27-pod">${order.map((i) => { const r = top[i]; return `<div class="p${i + 1}"><i>${['🥇', '🥈', '🥉'][i]}</i><b>${esc(Net.name(r.u))}</b><small>${fmt(r.v | 0)} ${esc(K.u)}</small>${r.p && C ? `<em>+${fmt(r.p)} ${esc(C.n)}</em>` : ''}<span class="st"></span></div>`; }).join('')}</div>` : `<b class="pr27-nm">${esc(K.n)}</b><span class="pr27-is">ended with no winner</span>`}${by}`]; }
    if (x.k === 'duelw') return ['gx27 duelw', `<span class="pr27-ey">⚔ Duel won</span><b class="pr27-nm">${esc(Net.name(x.u || l.uid))}</b><span class="pr27-is">beat ${esc(Net.name(x.h))} in a duel</span>${by}`];
    return null; };
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-ev27lb]'); if (!b) return; const gid = SO.myGuildId(); if (!gid) return; const pnl = evPanel(gid, false);
    if (!pnl) return toast('That event has finished.'); UI.openModal(`<div class="hn-result" data-noswipe style="--gc:${esc(gOf(gid).color || '#5fd8ff')}">${pnl}<div class="modal-actions"><button type="button" class="btn" data-close>Close</button></div></div>`, { small: true }); });
  // ---- Vault upgrades as cards: art for what each one does; tap to flip for every level's bonus ----
  // 2.7: a sixth guild upgrade, so the Vault shows an even grid.
  if (SO.PERKS && !SO.PERKS.comms) SO.PERKS.comms = { name: 'Comms Array', desc: (v) => `+${v}% damage to the guild raid`, vals: [0, 5, 10, 15] };
  const PK = {
    haul: { c: '#c9d4e2', b: 'Every arena win pays out extra Beskar.', art: () => { let o = ''; [[22, 44], [50, 44], [78, 44], [36, 30], [64, 30], [50, 16]].forEach(([x, y], i) => { o += `<g transform="translate(${x} ${y})"><path d="M-12 8 L-8 -6 L8 -6 L12 8Z" fill="#9aa8ba"/><path d="M-8 -6 L8 -6 L6 -2 L-6 -2Z" fill="#eef3f8"/><path d="M-12 8 L-8 -6 L-6 -2 L-9 8Z" fill="#7a889a"/><path d="M-3 1 L3 1" stroke="#5a6678" stroke-width="1.2"/>${i === 5 ? '<path d="M6 -9 l1.2 2.6 2.6 1.2 -2.6 1.2 -1.2 2.6 -1.2 -2.6 -2.6 -1.2 2.6 -1.2Z" fill="#fff"/>' : ''}</g>`; }); return o; } },
    luck: { c: '#5fe08a', b: 'Better odds of rare cards from bounty pucks.', art: () => { const puck = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="5" rx="16" ry="6" fill="#1a2a22"/><rect x="-16" y="-2" width="32" height="7" fill="${c}"/><ellipse cx="0" cy="-2" rx="16" ry="6" fill="#d8f5e2"/><ellipse cx="0" cy="-2" rx="10" ry="3.6" fill="none" stroke="${c}" stroke-width="1.4"/><path d="M-3 -2 h6 M0 -4.4 v4.8" stroke="${c}" stroke-width="1.6"/></g>`;
      const spark = (x, y, r) => `<path d="M${x} ${y - r} L${x + r * 0.28} ${y - r * 0.28} L${x + r} ${y} L${x + r * 0.28} ${y + r * 0.28} L${x} ${y + r} L${x - r * 0.28} ${y + r * 0.28} L${x - r} ${y} L${x - r * 0.28} ${y - r * 0.28}Z" fill="#fff6c8"/>`;
      return puck(40, 42, 1.1, '#2f9a5a') + puck(78, 36, 0.9, '#b8862a') + spark(60, 14, 6) + spark(94, 18, 4) + spark(22, 20, 4.5); } },
    xp: { c: '#3ad0ff', b: 'More account XP from HoloNet battles.', art: () => `<rect x="70" y="10" width="38" height="44" rx="3" fill="#0c2236" stroke="#3ad0ff" stroke-width="1.2"/><g transform="translate(89 32)">${[16, 12, 8, 4].map((r, i) => `<circle r="${r}" fill="${i % 2 ? '#123a58' : '#2a8fd0'}" stroke="#8fe8ff" stroke-width=".5"/>`).join('')}<circle r="1.6" fill="#fff"/></g><path d="M80 54 L76 66 M98 54 L102 66" stroke="#5a7a96" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M85 29 l3 -1 2 3 -3 2Z" fill="#ff5a3a"/><path d="M94 37 l2.6 -.6 1.4 2.6 -2.8 1.4Z" fill="#ff5a3a"/>
      <g transform="translate(30 34)"><circle r="11" fill="#2a3442"/><circle r="11" fill="none" stroke="#8a9aac" stroke-width="1.2"/><circle r="7" fill="#3a4658"/>${[0, 60, 120, 180, 240, 300].map((d) => `<g transform="rotate(${d})"><rect x="-1" y="-14" width="2" height="4" rx=".6" fill="#9aa8ba"/></g>`).join('')}<circle cx="3" cy="-1" r="1.6" fill="#ff4a3a"/><circle cx="-3" cy="2" r="1.1" fill="#ff8a6a"/><circle cx="-2" cy="-4" r="1.2" fill="#ffd0c0" opacity=".7"/></g>
      <path d="M42 31 L83 30" stroke="#ff4a3a" stroke-width="2.4" stroke-linecap="round"/><path d="M42 31 L83 30" stroke="#fff" stroke-width=".8" stroke-linecap="round"/>
      <g fill="#8fe8ff"><path d="M14 60 l5 -6 5 6Z"/><path d="M14 66 l5 -6 5 6Z" opacity=".6"/></g><text x="28" y="65" font-size="9" font-weight="800" fill="#8fe8ff" font-family="system-ui,sans-serif">+XP</text>` },
    gxp: { c: '#ff5a6a', b: 'Every guild point counts for more.', art: () => { const flag = (x, flip, c1, c2) => `<g transform="translate(${x} 6) scale(${flip} 1)"><rect x="-1.2" y="0" width="2.4" height="62" rx="1" fill="#c8ccd2"/><path d="M0 -2 l2.4 4 -4.8 0Z" fill="#ffd23f"/><path d="M1.2 6 H34 L28 18 L34 30 H1.2Z" fill="${c1}"/><path d="M1.2 6 H34 L31 11 H1.2Z" fill="${c2}"/><path d="M1.2 30 H34" stroke="#ffd23f" stroke-width="1"/><g transform="translate(15 18)"><circle r="6.2" fill="#2a0a12" stroke="#ffd23f" stroke-width=".8"/><path d="M0 -4 l1.2 2.6 2.8 .3 -2.1 1.9 .6 2.8 -2.5 -1.4 -2.5 1.4 .6 -2.8 -2.1 -1.9 2.8 -.3Z" fill="#ffd23f"/></g>${[4, 10, 16, 22, 28].map((yy) => `<path d="M34 ${yy} l3 1.2" stroke="#ffd8a8" stroke-width=".8"/>`).join('')}</g>`;
      return flag(40, -1, '#b8243a', '#e2465a') + flag(80, 1, '#1f3f8a', '#3a66d0') + '<g fill="#ff8a9a"><path d="M52 58 l8 -8 8 8Z"/><path d="M52 66 l8 -8 8 8Z" opacity=".55"/></g>' + '<text x="96" y="64" font-size="8" font-weight="800" fill="#ff8a9a" font-family="system-ui,sans-serif">+%</text>'; } },
    comms: { c: '#b18cff', b: 'Every guild raid hit lands harder.', art: () => `<rect x="0" y="0" width="120" height="70" fill="#0a0818" opacity=".35"/>${[[8, 8], [22, 4], [40, 12], [104, 6], [112, 18], [70, 4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".8" fill="#e8e0ff" opacity=".7"/>`).join('')}<rect x="0" y="58" width="120" height="12" fill="#14102a"/><path d="M0 58 Q30 54 60 57 T120 56 V60 H0Z" fill="#1e1838"/>`
      + `<g><rect x="8" y="46" width="22" height="12" rx="1.5" fill="#2a2450" stroke="#4a4280" stroke-width=".6"/><path d="M6 46 L19 40 L32 46Z" fill="#3a3460"/>${[11, 16, 21, 26].map((x) => `<rect x="${x}" y="50" width="2.6" height="2.6" fill="#d6c4ff" opacity=".8"/>`).join('')}<rect x="17.6" y="53" width="3.4" height="5" fill="#120e24"/></g>`
      + `<g stroke="#5a5290" stroke-width="1"><path d="M44 58 L52 30 L56 30 L64 58" fill="#2e2856"/><path d="M46 52 L62 52 M48 44 L60 44 M50 37 L58 37 M46 52 L60 44 M62 52 L48 44 M48 44 L58 37 M60 44 L50 37" fill="none" opacity=".9"/></g><rect x="50" y="27" width="8" height="4" rx="1" fill="#4a4280"/>`
      + `<g transform="translate(54 24) rotate(-24)"><path d="M-25 -1 Q0 -26 25 -1 Q0 9 -25 -1Z" fill="#dfe3f2" stroke="#6a6290" stroke-width="1"/><path d="M-25 -1 Q0 9 25 -1" fill="none" stroke="#9a92c4" stroke-width="1.2"/>`
      + `${[-16, -8, 0, 8, 16].map((x) => `<path d="M${x} ${-Math.round(Math.sqrt(Math.max(0, 600 - x * x * 0.9)) / 1.7)} Q${x * 0.4} 2 ${x * 0.2} 4" fill="none" stroke="#b4accf" stroke-width=".5"/>`).join('')}<path d="M-19 -6 Q0 -21 19 -6" fill="none" stroke="#fff" stroke-width=".8" opacity=".6"/>`
      + `<path d="M-12 -2 L0 -22 L12 -2" fill="none" stroke="#6a6290" stroke-width=".9"/><line x1="0" y1="-4" x2="0" y2="-22" stroke="#6a6290" stroke-width="1.4"/><circle cx="0" cy="-23" r="2.6" fill="#b18cff" style="filter:drop-shadow(0 0 2px #b18cff)"/></g>`
      + `<circle cx="54" cy="26" r="1.3" fill="#ff5a6a"><animate attributeName="opacity" values="1;.15;1" dur="1.6s" repeatCount="indefinite"/></circle>`
      + `<g fill="none" stroke="#b18cff" stroke-linecap="round" style="filter:drop-shadow(0 0 2px #b18cff)">${[[80, 10, 26, 0], [88, 4, 38, .4], [96, -2, 50, .8]].map(([x, y, h, b]) => `<path d="M${x} ${y} Q${x + 10 + (x - 80) / 2} ${y + h / 2} ${x} ${y + h}" stroke-width="2"><animate attributeName="opacity" values="0;1;0" dur="1.8s" begin="${b}s" repeatCount="indefinite"/></path>`).join('')}</g>`
      + `<g transform="translate(84 52)"><path d="M0 -5 L2.6 0 L0 5 L-2.6 0Z" fill="#d6c4ff"/><text x="5" y="3.2" font-size="8.5" font-weight="800" fill="#d6c4ff" font-family="system-ui,sans-serif">+DMG</text></g>` },
    barracks: { c: '#ffb52e', b: 'More room in the hall for new members.', art: () => { const bunk = (x) => `<g transform="translate(${x} 0)"><rect x="0" y="16" width="2" height="46" fill="#7a6a4a"/><rect x="26" y="16" width="2" height="46" fill="#7a6a4a"/><rect x="0" y="30" width="28" height="5" rx="1.5" fill="#d8dde4"/><rect x="0" y="52" width="28" height="5" rx="1.5" fill="#d8dde4"/><rect x="2" y="28" width="7" height="3" rx="1.4" fill="#ffffff"/><rect x="2" y="50" width="7" height="3" rx="1.4" fill="#ffffff"/><path d="M10 31 h16 v3 h-16Z" fill="#4a6a9a"/><path d="M10 53 h16 v3 h-16Z" fill="#4a6a9a"/>
        <g transform="translate(14 10) scale(.5)"><path d="M-13 6 C-13 -12 13 -12 13 6 L13 12 L-13 12Z" fill="#eef1f4"/><path d="M-9 0 H9 V4 H2 V12 H-2 V4 H-9Z" fill="#1c2430"/><path d="M-13 6 h26" stroke="#ffb52e" stroke-width="2"/></g></g>`;
      return '<rect x="4" y="62" width="112" height="4" rx="1" fill="#3a3020"/><rect x="4" y="4" width="112" height="3" fill="#2a2418"/>' + bunk(10) + bunk(46) + '<g opacity=".55">' + bunk(82) + '</g><rect x="82" y="16" width="28" height="46" rx="2" fill="none" stroke="#ffd23f" stroke-width="1.2" stroke-dasharray="3 2"/><path d="M96 34 v10 M91 39 h10" stroke="#ffd23f" stroke-width="2.6" stroke-linecap="round"/>'; } },
  };
  const perkCards = (gid) => { const lead = canMine('vault', gid); const glv = SO.guildLevel(gid).lv; const bank = SO.bankOf(gid);
    return Object.keys(SO.PERKS).map((k) => { const P = SO.PERKS[k]; const A = PK[k] || { c: '#8fe8ff', b: '', art: () => '' }; const lv = SO.perkLevel(gid, k); const cost = SO.PERK_COST[lv]; const needs = SO.PERK_NEEDS[lv]; const locked = lv < 3 && glv < needs; const ok = !locked && bank >= cost;
      const act = lv >= 3 ? '<span class="pk27-max">Maxed</span>' : locked ? `<span class="pk27-lock">Needs guild level ${needs}</span>` : lead ? `<button type="button" class="hn-btn ${ok ? 'gold' : 'ghost'}" data-hn="gperk" data-k="${k}" ${ok ? '' : 'disabled'}>Upgrade · ${fmt(cost)}</button>` : `<span class="pk27-lock">${fmt(cost)} Beskar · leader or co-leader upgrades</span>`;
      return `<div class="pk27 ${lv ? `on lv${lv}` : ''} ${perkFlash === k ? 'pk27up' : ''}" data-pk27 tabindex="0" role="button" aria-label="${esc(P.name)}, level ${lv} of 3. Tap to see every level." style="--pc:${A.c}"><div class="pk27-in">
        <div class="pk27-f"><svg viewBox="0 0 120 70" aria-hidden="true">${A.art()}</svg><b>${esc(P.name)}</b><small>${esc(A.b)}</small><span class="pk27-pips">${[1, 2, 3].map((n) => `<i class="${n <= lv ? 'on' : ''}"></i>`).join('')}<em>${lv >= 3 ? 'MAX' : `Lv ${lv}/3`}</em></span>${act}<span class="pk27-hint">Tap to flip ↻</span></div>
        <div class="pk27-b"><b>${esc(P.name)}</b><p>Level ${lv} of 3</p><ol>${[1, 2, 3].map((n) => `<li class="${n === lv ? 'cur' : n < lv ? 'got' : ''}"><i>Lv ${n}${n === lv ? ' · YOU ARE HERE' : n < lv ? ' · done ✓' : n === lv + 1 ? ' · next' : ''}</i><span>${esc(P.desc(P.vals[n]))}</span><small>${fmt(SO.PERK_COST[n - 1])} · guild Lv ${SO.PERK_NEEDS[n - 1]}+</small></li>`).join('')}</ol><span class="pk27-hint">Tap to flip back ↻</span></div></div></div>`; }).join(''); };
  let perkFlash = ''; if (CL.gperk && !CL.gperk.__27) { const baseGP = CL.gperk; CL.gperk = async (b, render) => { const gid = SO.myGuildId(); const k = b && b.dataset && b.dataset.k; const before = gid && k ? SO.perkLevel(gid, k) : 0;
    const r = await baseGP(b, () => { if (gid && k && SO.perkLevel(gid, k) > before) { perkFlash = k; setTimeout(() => { perkFlash = ''; }, 2500); } if (render) render(); else SO.rerender(); }); return r; }; CL.gperk.__27 = true; }
  document.addEventListener('click', (e) => { const c = e.target.closest && e.target.closest('[data-pk27]'); if (!c || e.target.closest('button')) return; c.classList.toggle('pk27fl'); const f = c.querySelector('.pk27-f'); if (f) { f.classList.remove('fl'); void f.offsetWidth; f.classList.add('fl'); } });
  document.addEventListener('keydown', (e) => { if (e.key !== 'Enter' && e.key !== ' ') return; const c = e.target.closest && e.target.closest('[data-pk27]'); if (!c || e.target !== c) return; e.preventDefault(); c.classList.toggle('pk27fl'); });
  // ---- Settings: identity (name is permanent; tag, picture, crest and colour can change) and minimum rating ----
  const MINP = [[0, 'Anyone'], [1000, 'Bronze 1,000+'], [1300, 'Silver 1,300+'], [1600, 'Gold 1,600+'], [1800, '1,800+'], [2050, 'Kyber 2,050+'], [2300, '2,300+'], [2500, 'Legend 2,500+']];
  const minSec = (gid) => { const cur = gOf(gid).min | 0; return `<div class="hn-sec"><h3>Minimum rating</h3><p class="muted small" style="margin:0 0 8px">Pilots below this arena rating can't join (invites skip it).</p><div class="min27">${MINP.map(([v, n]) => `<button type="button" class="hn-btn ${v === cur ? 'gold' : 'ghost'}" data-min27="${v}">${n}</button>`).join('')}</div></div>`; };
  const identSec = (gid) => { const g = gOf(gid); return `<div class="hn-sec id27"><h3>Name, tag and look</h3>
    <div class="id27-row"><span class="lb">Name</span><b>${esc(g.name || '')}</b><small class="muted">Permanent: a guild's name can't be changed.</small></div>
    <div class="id27-row"><span class="lb">Tag</span><input class="pf-in" data-id27tag maxlength="4" value="${esc(g.tag || '')}" style="width:90px;text-transform:uppercase"><button type="button" class="hn-btn" data-id27save>Save tag</button></div>
    <div class="id27-row"><span class="lb">Look</span>${SO.emblem(g, 44)}<button type="button" class="hn-btn gold" data-hn="gedit">Change picture, crest, colour and motto</button></div></div>`; };
  document.addEventListener('click', async (e) => { const b = e.target.closest && e.target.closest('[data-min27],[data-id27save]'); if (!b) return; const gid = SO.myGuildId(); if (!gid) return;
    if (b.dataset.min27 != null) { if (!canMine('join', gid)) return; const v = Math.max(0, Math.min(2500, +b.dataset.min27 | 0)); return save27(gid, { min: v }, v ? `Pilots need ${fmt(v)} rating to join.` : 'Anyone can join (no minimum rating).'); }
    if (!canMine('look', gid)) return; const inp = document.querySelector('[data-id27tag]'); const t = String(inp ? inp.value : '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
    if (t.length < 2) return toast('Pick a 2–4 letter tag.'); if (!SO.SAFE.ok(t)) return toast('Keep it friendly: pick a different tag.');
    if ((SO.G.guilds || []).some((x) => x && x.id !== gid && String(x.tag || '').toUpperCase() === t)) return toast(`[${t}] is already taken by another guild.`);
    if (t === gOf(gid).tag) return toast('That is already your tag.'); if (await UI.confirmBox(`Change your tag to [${t}]?`, 'It shows next to every member\'s name across the HoloNet.', 'Change tag')) save27(gid, { tag: t }, `Your tag is now [${t}].`); });
  // Founding: the name is for keeps, so confirm it first; rating presets on the form.
  if (CL.gcreate && !CL.gcreate.__27) { const baseCreate = CL.gcreate; CL.gcreate = async (b, ...rest) => { const f = b.closest('.g-form'); const v = (k) => ((f && f.querySelector(`[data-gf="${k}"]`)) || {}).value || '';
      const name = SO.cleanText(v('name'), 22); const tag = SO.cleanText(v('tag'), 4).toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (name.length >= 3 && tag.length >= 2) { if ((SO.G.guilds || []).some((x) => x && String(x.tag || '').toUpperCase() === tag)) return toast(`[${tag}] is already taken by another guild. Pick another tag.`);
        if (!(await UI.confirmBox(`Found [${tag}] ${name}?`, `Your guild's name can never be changed after this, so check the spelling. You can change the tag, motto, picture, crest, colour and who can join any time in Settings.`, 'Found guild'))) return; }
      return baseCreate(b, ...rest); }; CL.gcreate.__27 = true; }
  const foundView = (html) => { const box = parse27(html); { const hd = box.querySelector('.hn-back'); const bar = mailBar(); if (hd) hd.insertAdjacentHTML('afterend', bar); else box.insertAdjacentHTML('afterbegin', bar); } if (html.indexOf('data-gf="min"') < 0) return out27(box); const inp = box.querySelector('[data-gf="min"]'); const fd = box.querySelector('.g-found');
    if (fd) fd.classList.add('f27'); if (inp) { const lab = inp.closest('label'); const host = lab || inp; host.insertAdjacentHTML('afterend', `<div class="min27 f27-min" role="group" aria-label="Minimum rating presets">${MINP.map(([v, n]) => `<button type="button" class="hn-btn ${v === 0 ? 'gold' : 'ghost'}" data-min27f="${v}">${n}</button>`).join('')}</div>`); }
    const nm = box.querySelector('[data-gf="name"]'); if (nm) { const lab = nm.closest('label') || nm; lab.insertAdjacentHTML('afterend', '<p class="f27-note">⚠ Your guild\'s name is permanent. The tag, motto, look and joining rules can change later.</p>'); }
    // A live preview card and three clear steps.
    const form = box.querySelector('.g-form'); if (form && nm) { form.classList.add('gf27');
      form.insertAdjacentHTML('afterbegin', `<div class="gf27-pv" data-gf27pv>${foundPv(form)}</div><p class="gf27-st"><i>1</i>Name and tag</p>`);
      const mode = form.querySelector('[data-gf="mode"]'); const ml = mode && (mode.closest('label') || mode); if (ml) ml.insertAdjacentHTML('beforebegin', '<p class="gf27-st"><i>2</i>Who can join</p>');
      const pic = [...form.querySelectorAll('p.muted.small')].find((x) => /Guild picture/.test(x.textContent)); if (pic) pic.insertAdjacentHTML('beforebegin', '<p class="gf27-st"><i>3</i>Picture and colour</p>');
      const go = form.querySelector('[data-hn="gcreate"]'); if (go) { go.classList.add('gf27-go'); go.insertAdjacentHTML('beforebegin', '<p class="gf27-st"><i>4</i>Found it</p>'); } }
    return out27(box); };
  const foundPv = (form) => { const v = (k) => ((form.querySelector(`[data-gf="${k}"]`) || {}).value || '').trim(); const gp = form.querySelector('.g-e.on[data-gp]'); const ge = form.querySelector('.g-e.on[data-ge]'); const gc = form.querySelector('.g-c.on');
    const color = gc ? gc.dataset.gc : '#8fe8ff'; const g = { name: v('name') || 'Your guild', tag: (v('tag') || 'TAG').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4) || 'TAG', motto: v('motto'), color, pic: gp ? gp.dataset.gp : '', emblem: ge ? +ge.dataset.ge : 0 };
    let em = ''; try { em = SO.emblem(g, 64); } catch (e) { em = ''; } let bn = ''; try { bn = SO.gban ? SO.gban(g, 'row') : ''; } catch (e) { bn = ''; }
    return `<div class="gf27-card gb-host" style="--gc:${esc(color)}">${bn}<span class="gf27-em">${em}</span><span class="gf27-tx"><small>Preview</small><b style="color:${esc(color)}">[${esc(g.tag)}] ${esc(g.name)}</b><em>${esc(g.motto || 'Your motto shows here.')}</em><span class="gf27-chips"><i>Level 1</i><i>1 member</i><i>${esc(((form.querySelector('[data-gf="mode"]') || {}).selectedOptions || [{ text: 'Open to all' }])[0].text)}</i></span></span></div>`; };
  const pvRefresh = (e) => { const f = e.target.closest && e.target.closest('.g-form.gf27'); if (!f) return; const pv = f.querySelector('[data-gf27pv]'); if (!pv) return; requestAnimationFrame(() => { pv.innerHTML = foundPv(f); }); };
  document.addEventListener('input', pvRefresh); document.addEventListener('change', pvRefresh); document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('.g-form.gf27 [data-gp], .g-form.gf27 [data-ge], .g-form.gf27 [data-gc], .g-form.gf27 [data-gcat]')) setTimeout(() => pvRefresh(e), 30); });
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-min27f]'); if (!b) return; const f = b.closest('.g-form, .g-found'); const inp = f && f.querySelector('[data-gf="min"]'); if (!inp) return; inp.value = b.dataset.min27f;
    b.parentNode.querySelectorAll('[data-min27f]').forEach((x) => { x.classList.toggle('gold', x === b); x.classList.toggle('ghost', x !== b); }); });
  if (V.guilds && !V.guilds.__f27) { const baseGs = V.guilds; V.guilds = (...a) => { const h = baseGs(...a); try { return foundView(h); } catch (e) { return h; } }; V.guilds.__f27 = true; }
  // ---- 2.7 guild banners: one for every guild level (6, 7 and 9 join 2–5 and 8) and a legendary one at level 10 ----
  if (SO.BANNERS && !SO.BANNERS.aurora) { Object.assign(SO.BANNERS, {
    aurora: { name: 'Nebula Aurora', how: 'Guild level 6', lv: 6 }, storm: { name: 'Kamino Storm', how: 'Guild level 7', lv: 7 }, ion: { name: 'Ion Storm', how: 'Guild level 9', lv: 9 },
    throne: { name: 'Throne of Mandalore', how: 'Guild level 10 · legendary', lv: 10 },
    clans: { name: 'Clan Colours', how: '4,000 Beskar from the Vault', cost: 4000 }, station: { name: 'Battle Station', how: '6,000 Beskar from the Vault', cost: 6000 } });
    const st = document.createElement('style'); st.textContent = `.gb-aurora{background:linear-gradient(180deg,#06121c,#0a0a22)}.gb-aurora .a{background:linear-gradient(100deg,transparent 10%,rgba(80,255,170,.35) 30%,rgba(120,90,255,.35) 55%,transparent 80%);filter:blur(6px);animation:gb27wave 7s ease-in-out infinite alternate}.gb-aurora .b{background:linear-gradient(80deg,transparent 20%,rgba(60,200,255,.25) 45%,rgba(255,90,200,.22) 65%,transparent 85%);filter:blur(8px);animation:gb27wave 9s ease-in-out infinite alternate-reverse}.gb-aurora .c{background-image:radial-gradient(1.2px 1.2px at 12px 18px,#fff,transparent),radial-gradient(1px 1px at 70px 40px,#cfe,transparent),radial-gradient(1.4px 1.4px at 44px 8px,#fff,transparent);background-size:90px 60px;opacity:.7}
.gb-storm{background:linear-gradient(180deg,#0a141e,#16222e 60%,#0c1820)}.gb-storm .a{background:repeating-linear-gradient(105deg,rgba(170,210,240,.18) 0 1px,transparent 1px 9px);background-size:200px 200px;animation:gb27rain .6s linear infinite}.gb-storm .b{background:radial-gradient(ellipse 60% 80% at 70% 0,rgba(230,245,255,.55),transparent 60%);opacity:0;animation:gb27flash 5s steps(1) infinite}.gb-storm .c{background:linear-gradient(0deg,rgba(40,90,130,.5),transparent 40%)}
.gb-ion{background:radial-gradient(ellipse 80% 120% at 50% 50%,#0a1e3a,#040814 70%)}.gb-ion .a{background:repeating-linear-gradient(70deg,transparent 0 22px,rgba(120,200,255,.5) 22px 23px,transparent 23px 46px),repeating-linear-gradient(-60deg,transparent 0 30px,rgba(170,140,255,.4) 30px 31px,transparent 31px 60px);animation:gb27zap 1.4s steps(3) infinite}.gb-ion .b{background:radial-gradient(circle at 30% 50%,rgba(90,180,255,.45),transparent 30%),radial-gradient(circle at 75% 40%,rgba(160,120,255,.35),transparent 28%);animation:gbPulse 2s ease-in-out infinite}.gb-ion .c{background:linear-gradient(110deg,transparent 40%,rgba(200,230,255,.25) 50%,transparent 60%);animation:gbShine 4s ease-in-out infinite}
.gb-throne{background:radial-gradient(ellipse 70% 130% at 50% 110%,#6a4a10,#1a1206 60%,#0a0704)}.gb-throne .a{background:conic-gradient(from 0deg at 50% 120%,transparent 0 10deg,rgba(255,210,90,.28) 12deg,transparent 16deg 34deg,rgba(255,230,140,.22) 36deg,transparent 40deg 58deg,rgba(255,210,90,.28) 60deg,transparent 64deg 300deg,rgba(255,210,90,.28) 302deg,transparent 306deg 324deg,rgba(255,230,140,.22) 326deg,transparent 330deg 346deg,rgba(255,210,90,.28) 348deg,transparent 352deg);animation:gbPulse 3s ease-in-out infinite}.gb-throne .b{background:repeating-linear-gradient(90deg,rgba(200,210,225,.12) 0 2px,transparent 2px 38px),linear-gradient(0deg,rgba(190,200,215,.18),transparent 30%)}.gb-throne .c{background:linear-gradient(110deg,transparent 35%,rgba(255,240,190,.45) 50%,transparent 65%);animation:gbShine 3.2s ease-in-out infinite}
.gb-clans{background:linear-gradient(180deg,color-mix(in srgb,var(--gc) 45%,#05080e),#05080e)}.gb-clans .a{background:repeating-linear-gradient(135deg,color-mix(in srgb,var(--gc) 40%,transparent) 0 18px,transparent 18px 36px);animation:gb27slide 6s linear infinite}.gb-clans .b{background:linear-gradient(0deg,rgba(0,0,0,.45),transparent)}.gb-clans .c{background:linear-gradient(110deg,transparent 40%,rgba(255,255,255,.18) 50%,transparent 60%);animation:gbShine 5s ease-in-out infinite}
.gb-station{background:linear-gradient(180deg,#121418,#05060a)}.gb-station .a{background:repeating-linear-gradient(0deg,rgba(150,160,175,.14) 0 1px,transparent 1px 14px),repeating-linear-gradient(90deg,rgba(150,160,175,.1) 0 1px,transparent 1px 26px)}.gb-station .b{background:linear-gradient(90deg,transparent,rgba(80,255,120,.9) 48%,#e8fff0 50%,rgba(80,255,120,.9) 52%,transparent);height:3px;top:46%;bottom:auto;filter:drop-shadow(0 0 6px #4aff8a);animation:gb27laser 3.4s ease-in infinite}.gb-station .c{background:radial-gradient(circle at 82% 50%,rgba(255,255,255,.08),transparent 30%)}
@keyframes gb27wave{0%{transform:translateX(-12%) skewX(-6deg)}100%{transform:translateX(12%) skewX(6deg)}}@keyframes gb27rain{to{background-position:-40px 200px}}@keyframes gb27flash{0%,88%,94%,100%{opacity:0}90%,92%{opacity:1}}@keyframes gb27zap{0%{opacity:.4}33%{opacity:1}66%{opacity:.2}}@keyframes gb27slide{to{background-position:102px 0}}@keyframes gb27laser{0%{transform:translateX(-100%);opacity:0}20%{opacity:1}60%{transform:translateX(100%);opacity:1}61%,100%{opacity:0}}
@media (prefers-reduced-motion:reduce){.gb-aurora i,.gb-storm i,.gb-ion i,.gb-throne i,.gb-clans i,.gb-station i{animation:none!important}}`; document.head.appendChild(st); }
  // ---------- 2.7: the whole HoloNet in the Guild Hall style ----------
  // Glass panels with a coloured glow, accent-bar headings, tiles that lift and shine, icons on the small tiles, and a
  // new "Join a guild" card. Only the look changes: every button does what it did before.
  const MINI_IC = { forge: ['#ff9a3c', 'M6 20h12M8 20l1-6h6l1 6M7 14h10l-1-3H8zM12 4v4M9 6l3-2 3 2'], leaders: ['#ffd23f', 'M7 20V11M12 20V6M17 20v-6M4 20h16'], findpilot: ['#3ad0ff', 'M11 4a6 6 0 1 0 0 12a6 6 0 1 0 0-12M15.5 15.5L20 20'],
    databank: ['#b8a8ff', 'M5 6c0-1.5 3-2.5 7-2.5s7 1 7 2.5v12c0 1.5-3 2.5-7 2.5s-7-1-7-2.5zM5 6c0 1.5 3 2.5 7 2.5s7-1 7-2.5M5 12c0 1.5 3 2.5 7 2.5s7-1 7-2.5'], leagues: ['#5fe08a', 'M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.8z'],
    vault: ['#b8a8ff', 'M4 7h16v12H4zM8 7V5h8v2M12 11v4'], captured: ['#ff6a4a', 'M5 5h14v14H5zM9 9h6v6H9z'], guild: ['#5fd8ff', 'M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z'], duels: ['#ff6a4a', 'M5 19L15 9M9 19L19 9M14 4h6v6M4 14v6h6'] };
  const hubView = (html) => { const box = parse27(html);
    box.querySelectorAll('.hn-mini[data-hn]').forEach((b) => { const ic = MINI_IC[b.dataset.hn]; if (!ic || b.querySelector('.hm27')) return; b.style.setProperty('--tc', ic[0]); b.insertAdjacentHTML('afterbegin', `<i class="hm27" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${ic[1]}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></i>`); });
    const gt = box.querySelector('.hn-tile.hv-guild'); const gid = SO.myGuildId();
    if (gt && !gid) { const npc = (HN.npcGuilds ? HN.npcGuilds() : []).slice(0, 3);
      gt.classList.add('j27'); gt.innerHTML = `<div class="bg j27-bg"><span class="j27-rays"></span>${npc.map((g, i) => `<span class="j27-e e${i}">${SO.emblem(g, 74)}</span>`).join('')}</div><em>Guilds · Rise of the Clans</em><b>Join a Guild</b><span>Your own Guild Hall, guild raids, events, a weekly challenge and promotions. Find a clan or found your own.</span><span class="j27-chips"><i>Guild Hall</i><i>Raids</i><i>Events</i><i>Weekly plaques</i></span><span class="j27-go">Find your clan ›</span>`; }
    return out27(box); };
  if (V.hub && !V.hub.__h27) { const baseHub = V.hub; V.hub = (...a) => { const h = baseHub(...a); try { return hubView(h); } catch (e) { return h; } }; V.hub.__h27 = true; }
  { const st = document.createElement('style'); st.textContent = `.view.hn .hv-h{display:flex;align-items:center;gap:8px}.view.hn .hv-h::before{content:'';width:4px;height:14px;border-radius:2px;background:#5fd8ff;box-shadow:0 0 8px #5fd8ff}
.view.hn .hn-tile{--tc:#5fd8ff;border:1px solid color-mix(in srgb,var(--tc) 45%,#1e2c48);border-radius:18px;box-shadow:0 14px 30px -22px var(--tc);transition:transform .15s,box-shadow .2s,border-color .2s;overflow:hidden;position:relative}
.view.hn .hn-tile::after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(110deg,transparent 35%,rgba(255,255,255,.12) 50%,transparent 65%);transform:translateX(-120%);transition:transform .7s}
.view.hn .hn-tile:hover,.view.hn .hn-tile:focus-visible{transform:translateY(-3px);border-color:var(--tc);box-shadow:0 18px 34px -18px var(--tc),0 0 0 1px var(--tc)}.view.hn .hn-tile:hover::after{transform:translateX(120%)}
.view.hn .hn-tile em{color:var(--tc);text-shadow:0 1px 3px #000}.view.hn .hn-tile[data-kind="ship"]{--tc:#b8a8ff}.view.hn .hn-tile[data-hn="duels"]{--tc:#ff6a4a}.view.hn .hn-tile[data-hn="raid"]{--tc:#ffd23f}.view.hn .hn-tile.hv-guild{--tc:var(--gc,#5fd8ff)}.view.hn .hn-tile[data-hn="forge"]{--tc:#ff9a3c}
.view.hn .hn-mini{--tc:#5fd8ff;display:grid;grid-template-columns:auto minmax(0,1fr);grid-template-rows:auto auto;column-gap:10px;align-items:center;text-align:left;border:1px solid color-mix(in srgb,var(--tc) 35%,#1e2c48);border-radius:16px;background:radial-gradient(120% 140% at 0 0,color-mix(in srgb,var(--tc) 14%,transparent),transparent 60%),linear-gradient(160deg,#0c1a2e,#070e1a);transition:transform .15s,box-shadow .2s,border-color .2s}
.view.hn .hn-mini:hover{transform:translateY(-2px);border-color:var(--tc);box-shadow:0 12px 24px -16px var(--tc)}.view.hn .hn-mini>b{grid-column:2;grid-row:1}.view.hn .hn-mini>small{grid-column:1/-1;grid-row:2;margin-top:4px}
.hm27{grid-row:1;grid-column:1;display:grid;place-items:center;width:32px;height:32px;border-radius:12px;color:var(--tc);background:color-mix(in srgb,var(--tc) 14%,#08111e);border:1px solid color-mix(in srgb,var(--tc) 45%,transparent)}.hm27 svg{width:19px;height:19px}
.view.hn .hn-head,.view.hn .hv-me{border-radius:18px;border:1px solid rgba(95,216,255,.4);background:radial-gradient(120% 140% at 0 0,rgba(95,216,255,.14),transparent 60%),linear-gradient(160deg,#0c1a2e,#070e1a);box-shadow:0 14px 30px -22px #5fd8ff}
.view.hn .hn-seg{border-radius:16px;background:rgba(5,10,22,.85);border:1px solid #1e2c48}.view.hn .hn-seg button.on,.view.hn .hn-seg .on{box-shadow:0 0 14px -4px #5fd8ff}
.view.hn:not(.hnv-guild) .hn-sec{padding:12px 14px;border-radius:16px;border:1px solid color-mix(in srgb,#5fd8ff 28%,#1e2c48);background:radial-gradient(120% 140% at 0 0,rgba(95,216,255,.08),transparent 60%),linear-gradient(160deg,#0c1a2e,#070e1a)}
.view.hn .hn-board>div{border-radius:10px;transition:background .15s}.view.hn .hn-board>div:hover{background:rgba(95,216,255,.06)}.view.hn .hn-back{border-radius:999px}
.hn-tile.j27{--tc:#ffd23f;min-height:250px;padding-top:86px!important}.hn-tile.j27 .bg{z-index:0}.hn-tile.j27>em,.hn-tile.j27>b,.hn-tile.j27>span{position:relative;z-index:1}.j27-bg{background:radial-gradient(ellipse 80% 90% at 70% 40%,rgba(255,210,63,.22),transparent 60%),radial-gradient(ellipse 60% 70% at 20% 80%,rgba(95,216,255,.18),transparent 60%),linear-gradient(160deg,#0e1c32,#060b16)}
.j27-rays{position:absolute;inset:-40%;background:conic-gradient(from 0deg at 70% 40%,transparent 0 12deg,rgba(255,210,63,.12) 14deg,transparent 18deg 60deg,rgba(255,210,63,.1) 62deg,transparent 66deg 120deg,rgba(95,216,255,.1) 122deg,transparent 126deg 200deg,rgba(255,210,63,.12) 202deg,transparent 206deg 290deg,rgba(95,216,255,.1) 292deg,transparent 296deg);animation:pr27spin 30s linear infinite}
.j27-e{position:absolute;top:10px;filter:drop-shadow(0 8px 14px rgba(0,0,0,.6))}.j27-e svg,.j27-e img{width:64px!important;height:64px!important}.j27-e.e0{right:14px;transform:rotate(8deg);animation:j27f 6s ease-in-out infinite}.j27-e.e1{right:90px;transform:scale(.86) rotate(-10deg);opacity:.9;animation:j27f 7s ease-in-out infinite -2s}.j27-e.e2{right:166px;transform:scale(.74) rotate(-4deg);opacity:.8;animation:j27f 8s ease-in-out infinite -4s}
@keyframes j27f{50%{translate:0 -6px}}.j27-chips{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px;position:relative}.j27-chips i{font-style:normal;font-size:10.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;padding:3px 8px;border-radius:999px;background:rgba(255,210,63,.14);border:1px solid rgba(255,210,63,.45);color:#ffe9a8}
.j27-go{display:inline-block;justify-self:start;width:auto!important;margin-top:8px;padding:8px 14px;border-radius:999px;background:#ffd23f;color:#1a1204!important;opacity:1!important;font-weight:800;font-size:13px;position:relative;box-shadow:0 0 18px -4px #ffd23f}
@media (prefers-reduced-motion:reduce){.j27-rays,.j27-e{animation:none!important}.view.hn .hn-tile::after{display:none}}`; document.head.appendChild(st); }
  // ---- Launch day: a wave of HoloNet pilots of every level joins (or asks to join) real guilds for the first day ----
  HN.rgSurge = (gid) => { const T = ACK_T(); const now = Date.now(); if (now < T || now > T + 864e5) return null; const k = h27(`surge:${gid}`); return { extra: 3 + (k % 3), gap: (20 + (k % 40)) * 60000 }; };
  // ---- Every Cancel / Close button with data-close closes its pop-up ----
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-close]'); if (!b) return; const bd = b.closest('.modal-backdrop'); if (!bd) return; e.preventDefault();
    const ev = new MouseEvent('click', { bubbles: true, cancelable: true }); bd.dispatchEvent(ev); if (document.body.contains(bd) && bd.isConnected) setTimeout(() => { if (bd.isConnected) bd.remove(); }, 0); });
  // ---- Themed drop-downs: no phone system picker; a list in the Guild Hall style ----
  let selOpen = null;
  const selClose = () => { if (selOpen) { selOpen.pop.remove(); selOpen.btn.setAttribute('aria-expanded', 'false'); selOpen = null; } };
  const selLabel = (sel) => { const o = sel.options[sel.selectedIndex]; return o ? o.textContent : ''; };
  const enhance = (sel) => { if (sel.__s27 || sel.multiple) return; sel.__s27 = true; const btn = document.createElement('button'); btn.type = 'button'; btn.className = 's27-sel'; btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = `<span>${esc(selLabel(sel))}</span><i aria-hidden="true">▾</i>`; sel.classList.add('s27-hid'); sel.setAttribute('tabindex', '-1'); sel.setAttribute('aria-hidden', 'true'); sel.after(btn); btn.__sel = sel;
    sel.addEventListener('change', () => { btn.querySelector('span').textContent = selLabel(sel); }); };
  const scan = (rootN) => { (rootN || document).querySelectorAll('.h27-page select, .modal-backdrop .hn-result select, .view.hn select').forEach(enhance); };
  new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) { if (n.matches && n.matches('select')) { if (n.closest('.h27-page, .modal-backdrop .hn-result, .view.hn')) enhance(n); } else if (n.querySelector && n.querySelector('select')) scan(n); } }).observe(document.body, { childList: true, subtree: true });
  setTimeout(() => scan(), 500);
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('.s27-sel'); const inPop = e.target.closest && e.target.closest('.s27-pop');
    if (inPop) { const o = e.target.closest('[data-v]'); if (!o || !selOpen) return; const sel = selOpen.btn.__sel; sel.value = o.dataset.v; selClose(); sel.dispatchEvent(new Event('change', { bubbles: true })); return; }
    if (!b) { selClose(); return; } const was = selOpen && selOpen.btn === b; selClose(); if (was) return; const sel = b.__sel; if (!sel || !sel.isConnected) return;
    const r = b.getBoundingClientRect(); const pop = document.createElement('div'); pop.className = 's27-pop'; pop.setAttribute('role', 'listbox');
    pop.innerHTML = [...sel.options].map((o) => `<button type="button" role="option" data-v="${esc(o.value)}" class="${o.selected ? 'on' : ''}" ${o.disabled ? 'disabled' : ''}>${esc(o.textContent)}</button>`).join('');
    const below = innerHeight - r.bottom; const h = Math.min(320, sel.options.length * 44 + 12); const up = below < h + 10 && r.top > below;
    pop.style.cssText = `left:${Math.max(8, Math.min(r.left, innerWidth - Math.max(r.width, 200) - 8))}px;min-width:${Math.max(r.width, 200)}px;max-width:${innerWidth - 16}px;${up ? `bottom:${innerHeight - r.top + 6}px` : `top:${r.bottom + 6}px`};max-height:${h}px`;
    document.body.appendChild(pop); b.setAttribute('aria-expanded', 'true'); selOpen = { btn: b, pop }; const on = pop.querySelector('.on'); if (on) on.scrollIntoView({ block: 'nearest' }); }, true);
  addEventListener('scroll', (e) => { if (selOpen && !(e.target.closest && e.target.closest('.s27-pop'))) selClose(); }, true); addEventListener('resize', selClose);
  { const st = document.createElement('style'); st.textContent = `.s27-hid{position:absolute!important;opacity:0!important;pointer-events:none!important;width:1px!important;height:1px!important}
.s27-sel{display:inline-flex;align-items:center;justify-content:space-between;gap:10px;min-height:40px;max-width:100%;padding:8px 12px;border-radius:12px;border:1px solid #2a3c5e;background:linear-gradient(160deg,#0e1c32,#08111e);color:#eef3ff;font:inherit;font-size:14px;cursor:pointer;text-align:left}.s27-sel span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.s27-sel i{font-style:normal;color:#5fd8ff;flex:none}.s27-sel[aria-expanded=true]{border-color:#5fd8ff;box-shadow:0 0 0 2px rgba(95,216,255,.25)}
.pf-lbl .s27-sel,.ev27-m .s27-sel,.pm27 .s27-sel{width:100%;margin-top:4px}
.s27-pop{position:fixed;z-index:100000;overflow:auto;display:grid;gap:2px;padding:6px;border-radius:14px;background:#08121e;border:1px solid #5fd8ff;box-shadow:0 14px 34px rgba(0,0,0,.65);animation:s27in .14s ease-out}.s27-pop button{min-height:40px;text-align:left;padding:8px 12px;border:0;border-radius:10px;background:transparent;color:#eef3ff;font:inherit;font-size:14px;cursor:pointer}.s27-pop button:hover{background:rgba(95,216,255,.12)}.s27-pop button.on{background:rgba(95,216,255,.18);color:#fff;font-weight:700}.s27-pop button:disabled{opacity:.4}
@keyframes s27in{from{opacity:0;transform:translateY(-4px)}}`; document.head.appendChild(st); }
  // ---------- 2.7: personal banners on names everywhere ----------
  // A pilot's own banner (Luthen's Gallery, Snow Day, MAX OUT...) shows behind their name in member lists, the hall's
  // member list and guild chat, not just their guild's. Off-screen banners don't animate (the base game handles that).
  // Bots keep the hours their guild keeps: busy competitive guilds have more pilots on, quiet ones have members who drift away.
  const act27 = (uid) => { let gid = ''; try { const p = HN.prof(uid); gid = p && p.guild; } catch (e) { gid = ''; } const g = gid ? gOf(gid) : {}; let lv = 3; try { lv = gid ? SO.guildLevel(gid).lv : 3; } catch (e) { /* */ }
    const comp = /raid|top|grind|climb|serious|every day|daily/i.test(`${g.motto || ''} ${g.desc || ''}`); const act = Math.max(0.2, Math.min(0.95, 0.3 + lv * 0.06 + (comp ? 0.15 : 0)));
    const hb = Math.floor(Date.now() / 3600000); const k = h27(`${uid}:act`) % 1000 / 1000; const hk = h27(`${uid}:${hb}`) % 1000 / 1000;
    if (k > act + 0.25) { const d = 2 + (h27(`${uid}:d:${Math.floor(hb / 24)}`) % 12); return { c: 'off', t: `Away ${d} days` }; }
    if (hk < act * 0.32) return { c: 'on', t: '● Online' };
    const ago = 1 + (h27(`${uid}:h:${hb}`) % Math.max(2, Math.round(30 * (1.1 - act)))); return { c: '', t: ago < 24 ? `${ago}h ago` : `${Math.floor(ago / 24)}d ago` }; };
  HN.act27 = act27;
  const banRow = (box) => { try { box.querySelectorAll('.g-row .pf-chip[data-uid], .h27-row[data-u], .fp27-r[data-fp27]').forEach((c) => { const row = c.closest('.g-row') || c; if (row.__ban || row.querySelector(':scope > .gb')) return; const uid0 = c.dataset.uid || c.dataset.u || c.dataset.fp27; const uid = uid0 === 'me' ? Net.me : uid0;
      if (!row.querySelector('.act27') && HN.isBotUid && HN.isBotUid(uid)) { const a = act27(uid); const sm = c.querySelector('.nm small') || c.querySelector('.nm'); if (sm) sm.insertAdjacentHTML('beforeend', ` <span class="act27 ${a.c}">${a.t}</span>`); }
      const b = SO.bannerForUid ? SO.bannerForUid(uid) : null; if (!b) return; const h = SO.gban(b, 'row'); if (!h) return; row.classList.add('gb-host', 'ban27'); row.insertAdjacentHTML('afterbegin', h); });
    box.querySelectorAll('.g-chat .msg > .pf-chip[data-uid]').forEach((c) => { if (c.querySelector('.gb')) return; const uid = c.dataset.uid === 'me' ? Net.me : c.dataset.uid; const p = HN.prof ? HN.prof(uid) : null; if (!p || !p.ban) return; const b = SO.bannerForUid(uid); const h = b ? SO.gban(b, 'row') : ''; if (!h) return; c.classList.add('gb-host', 'ban27c'); c.insertAdjacentHTML('afterbegin', h); }); } catch (e) { /* */ } };
  // Bots wear banners of their own too (most of them), so a HoloNet guild's member list isn't one banner repeated.
  if (SO.bannerForUid && !SO.bannerForUid.__27) { const baseBFU = SO.bannerForUid; const BCOL = ['#5fd8ff', '#ff5a6a', '#ffd23f', '#5fe08a', '#b8a8ff', '#ff9a3c', '#3ad0ff', '#ff9ad8'];
    SO.bannerForUid = (uid) => { const b = baseBFU(uid); const id = String(uid || ''); const bot = (HN.isBotUid && HN.isBotUid(id)) || /^npc[:_]/.test(id) || (HN.rg26 && HN.rg26.isPilot && HN.rg26.isPilot(id)); if (!bot) return b;
      let p = null; try { p = HN.prof ? HN.prof(id) : null; } catch (e) { p = null; } if (p && p.ban && SO.BANNERS[p.ban]) return b; const k = h27(`ban:${id}`); if (k % 100 < 18 && b) return b;
      const keys = Object.keys(SO.BANNERS).filter((x) => { const B = SO.BANNERS[x] || {}; return x !== 'raid' && x !== 'throne' && !B.max && !B.sd && !/snow day|max out|limited|event/i.test(B.how || ''); }); /* limited and maxed-out rewards stay with real players: bots never wear them */ if (!keys.length) return b; return { id: '_p', color: (k >>> 7) % 3 === 0 && b && b.color ? b.color : BCOL[k % BCOL.length], banner: keys[(k >>> 3) % keys.length] }; }; SO.bannerForUid.__27 = true; }
  // ---------- 2.7: the guild mailbox ----------
  // Guild invitations arrive as letters in the guild's colours: banner, crest, level, rank and a short message. The
  // sender can let you message them on the letter without being friends. HoloNet guilds send letters too, and their
  // recruiters answer questions; invite a HoloNet pilot and they may accept, haggle or turn you down.
  const MB = { real: [], at: 0, threads: {} };
  const mbLocal = () => { const h = S(); h.mb27 = h.mb27 || { st: {}, th: {}, sent: {} }; return h.mb27; };
  const dayN = () => Math.floor((Date.now() - 6 * 3600000) / 864e5);
  const LINES27 = ['We raid both fronts every reset and we need a pilot like you.', 'Saw your arena runs. We want you in our hall.', 'Active crew, weekly challenge podiums, and a Vault that never sleeps. Join us?', "We're climbing the guild board and you'd fit right in.", 'Friendly crew, big raids, no drama. Come fly with us.'];
  const botLetters = () => { if (S().guild || !Net.me) return []; const out = []; const all = (HN.npcGuilds ? HN.npcGuilds() : []).filter((g) => g && g.id); if (!all.length) return out; const d = dayN();
    // Guilds only write to pilots at their level: strong guilds court strong pilots, starter guilds court new ones.
    const h0 = S(); const rated = Math.max(h0.rating | 0, h0.best | 0, h0.peak | 0); const acct = ((root.Player && root.Player.state && root.Player.state.account) || {}).level | 0;
    // Unranked pilots (placements not played yet) are judged by account level instead, so a strong pilot isn't treated as new.
    const me = Math.max(rated, acct ? 800 + acct * 22 : 0); const lvG = (g) => g.lvl || 3; const myLv = me >= 2300 ? 8 : me >= 2050 ? 7 : me >= 1800 ? 6 : me >= 1600 ? 5 : me >= 1300 ? 4 : me >= 1000 ? 3 : 2;
    let npc = all.filter((g) => (g.min | 0) <= me + 50 && Math.abs(lvG(g) - myLv) <= 2); if (npc.length < 3) npc = all.filter((g) => (g.min | 0) <= me + 50).sort((a, b) => Math.abs(lvG(a) - myLv) - Math.abs(lvG(b) - myLv)).slice(0, 4); if (!npc.length) return out;
    for (let back = 0; back < 3; back++) { const day = d - back; for (let k = 0; k < 2; k++) { const r = rng27(h27(`${Net.me}:${day}:${k}:mail`)); if (r() < 0.45) continue; const g = npc[Math.floor(r() * npc.length)]; const at = (day * 864e5) + 6 * 3600000 + Math.floor(r() * 20) * 3600000; if (at > Date.now()) continue;
      const crew = SO.membersOf(g.id).filter((u) => u && u !== Net.me); const by = crew.length ? crew[Math.floor(r() * crew.length)] : ''; out.push({ id: `bot:${g.id}:${day}:${k}`, g: g.id, by, msg: LINES27[Math.floor(r() * LINES27.length)], dm: r() < 0.75, t: at, bot: true }); } }
    const seen = new Set(); return out.filter((x) => { if (seen.has(x.g)) return false; seen.add(x.g); return true; }); };
  const loadMail = async (force) => { if (!Net.ready || !Net.db || (!force && Date.now() - MB.at < 120000)) return; MB.at = Date.now();
    try { const snap = await Net.db.collection('ginv').where('to', '==', Net.me).limit(20).get(); MB.real = snap.docs.map((d) => { const x = d.data() || {}; const t = x.t && x.t.toMillis ? x.t.toMillis() : Date.now(); return { id: d.id, g: x.g, by: x.by, msg: String(x.msg || ''), dm: !!x.dm, t, st: x.st || 'open' }; }); } catch (e) { /* keep */ }
    try { const ids = MB.real.map((x) => x.g).filter((g) => g && !SO.gmap.get(g)); for (const gid of ids.slice(0, 10)) { const d = await Net.db.doc(`guilds/${gid}`).get(); if (d.exists) SO.gmap.set(gid, { id: gid, ...d.data() }); } } catch (e) { /* */ }
    mbBadge(); };
  const letters = () => { const L = mbLocal(); return MB.real.concat(botLetters()).map((x) => ({ ...x, st: L.st[x.id] || x.st || 'open' })).filter((x) => x.st !== 'gone').sort((a, b) => b.t - a.t); };
  const unreadMail = () => letters().filter((x) => x.st === 'open').length;
  const mbBadge = () => { document.querySelectorAll('[data-mb27] b.n').forEach((n) => { const u = unreadMail(); n.textContent = u ? String(u) : ''; n.hidden = !u; }); };
  const gRank = (gid) => { const list = (SO.G.guilds || []).filter((x) => x && x.name).slice().sort((a, b) => (b.xp | 0) - (a.xp | 0)); const i = list.findIndex((x) => x.id === gid); return i >= 0 ? i + 1 : 0; };
  const letterCard = (x) => { const g = SO.gmap.get(x.g) || (HN.npcGuilds ? HN.npcGuilds().find((n) => n.id === x.g) : null) || { id: x.g, name: 'A guild', tag: '?', color: '#5fd8ff' }; const col = /^#[0-9a-f]{3,8}$/i.test(g.color || '') ? g.color : '#5fd8ff'; let lv = 1; try { lv = SO.guildLevel(x.g).lv; } catch (e) { /* */ } const rk = gRank(x.g);
    return `<div class="mb27-l ${x.st === 'open' ? 'new' : ''} ${x.st}" style="--gc:${esc(col)}"><div class="mb27-top gb-host">${SO.gban ? SO.gban({ ...g, id: g.id || x.g }, 'row') : ''}${SO.emblem(g, 46)}<div><p class="eyebrow">${x.st === 'open' ? 'New invitation' : x.st === 'declined' ? 'Declined' : x.st === 'accepted' ? 'Accepted' : 'Invitation'} · ${esc(SO.ago(x.t) === 'now' ? 'just now' : `${SO.ago(x.t)} ago`)}</p><b>[${esc(g.tag || '?')}] ${esc(g.name || 'Guild')}</b><small>Level ${lv}${rk ? ` · #${rk} on the guild board` : ''}${(SO.membersOf(x.g).length || g.size || g.n) ? ` · ${SO.membersOf(x.g).length || g.size || g.n} members` : ''}</small></div></div>
      <p class="mb27-msg">“${esc(x.msg || 'We want you in our guild!')}”</p><p class="mb27-by">from ${esc(x.by ? Net.name(x.by) : 'their recruiter')}</p>
      <div class="mb27-act"><button type="button" class="hn-btn ghost" data-mb27v="${esc(x.g)}">View guild</button>${x.dm ? `<button type="button" class="hn-btn ghost" data-mb27t="${esc(x.id)}">💬 Message</button>` : ''}${x.st !== 'declined' && x.st !== 'accepted' ? `<button type="button" class="hn-btn ghost" data-mb27n="${esc(x.id)}">Decline</button><button type="button" class="hn-btn gold" data-mb27y="${esc(x.id)}">Accept</button>` : ''}</div></div>`; };
  let mbModal = null;
  const openMail = async () => { await loadMail(true); const L = letters(); const box = () => `<div class="hn-result mb27" data-noswipe><p class="eyebrow" style="margin:0">Guild mailbox</p><h3 style="margin:2px 0 10px">Guild invitations</h3>${L.length ? L.map(letterCard).join('') : '<p class="muted" style="text-align:center;margin:20px 0">No invitations yet. Guilds that like your arena runs will write to you here.</p>'}<div class="modal-actions"><button type="button" class="btn" data-close>Close</button></div></div>`;
    mbModal = UI.openModal(box(), {}); const m = mbModal; const st = mbLocal().st;
    L.forEach((x) => { if (x.st === 'open') { st[x.id] = 'read'; if (!x.bot) { try { Net.db.doc(`ginv/${x.id}`).update({ st: 'read' }); } catch (e) { /* */ } } } }); HN.save(); mbBadge();
    m.root.addEventListener('click', async (e) => { const v = e.target.closest('[data-mb27v]'); if (v) { m.close(); openHall(v.dataset.mb27v); return; }
      const t = e.target.closest('[data-mb27t]'); if (t) { const x = L.find((y) => y.id === t.dataset.mb27t); if (x) thread(x); return; }
      const n = e.target.closest('[data-mb27n]'); if (n) { const x = L.find((y) => y.id === n.dataset.mb27n); if (!x) return; st[x.id] = 'declined'; HN.save(); if (!x.bot) { try { await Net.db.doc(`ginv/${x.id}`).update({ st: 'declined' }); } catch (er) { /* */ } } toast('Invitation declined.'); m.close(); openMail(); return; }
      const y = e.target.closest('[data-mb27y]'); if (y) { const x = L.find((z) => z.id === y.dataset.mb27y); if (!x) return; if (S().guild) return toast('Leave your current guild first, then accept.');
        st[x.id] = 'accepted'; HN.save(); if (!x.bot) { try { await Net.db.doc(`ginv/${x.id}`).update({ st: 'accepted' }); } catch (er) { /* */ } } m.close(); const btn = document.createElement('button'); btn.dataset.id = x.g; CL.gjoin(btn); } }); };
  // A letter's private thread (no friending needed). HoloNet recruiters answer on their own.
  const RECRUIT = [[/raid|front|boss/i, 'We hit both fronts every reset. Raid calls every evening, Central time.'], [/req|need|rating|level/i, 'Requirements are just a guide. Show up for raids and you\'re in.'], [/perk|upgrade|vault|level/i, 'Our Vault funds upgrades every week: Beskar Haul and Lucky Pucks first.'], [/active|online|when/i, 'Most of us are on every night, and weekends are busy.'], [/rank|elder|promot/i, 'Play well and you\'ll make Elder fast. We promote from events too.'], [/.*/, 'Happy to have you. Any other questions?']];
  const thread = async (x) => { const g = SO.gmap.get(x.g) || (HN.npcGuilds ? HN.npcGuilds().find((n) => n.id === x.g) : null) || {}; const col = g.color || '#5fd8ff'; let msgs = [];
    const load = async () => { if (x.bot) { msgs = (mbLocal().th[x.id] || []).slice(-40); return; } try { const snap = await Net.db.collection(`ginv/${x.id}/m`).orderBy('t').limit(60).get(); msgs = snap.docs.map((d) => { const v = d.data(); return { by: v.by, x: v.x, t: v.t && v.t.toMillis ? v.t.toMillis() : Date.now() }; }); } catch (e) { msgs = []; } };
    await load(); const body = () => `<p class="eyebrow" style="margin:0;color:${esc(col)}">Private messages · [${esc(g.tag || '?')}] ${esc(g.name || 'Guild')}</p><h3 style="margin:2px 0 8px">${esc(x.by ? Net.name(x.by) : 'Recruiter')}</h3><div class="mb27-th">${msgs.map((mm) => `<p class="${mm.by === Net.me ? 'me' : ''}"><span>${esc(mm.x)}</span><small>${esc(SO.ago(mm.t))}</small></p>`).join('') || '<p class="muted small" style="text-align:center">Ask anything before you decide: raids, requirements, ranks.</p>'}</div><form class="mb27-say"><input class="pf-in" maxlength="300" placeholder="Write a message…" autocomplete="off" data-mb27in><button type="submit" class="hn-btn">Send</button></form><div class="modal-actions"><button type="button" class="btn" data-close>Close</button></div>`;
    const m = UI.openModal(`<div class="hn-result mb27" data-noswipe style="--gc:${esc(col)}" data-mb27b>${body()}</div>`, { small: true }); const redraw = () => { m.root.querySelector('[data-mb27b]').innerHTML = body(); const th = m.root.querySelector('.mb27-th'); if (th) th.scrollTop = th.scrollHeight; }; redraw();
    m.root.addEventListener('submit', async (e) => { e.preventDefault(); const i = m.root.querySelector('[data-mb27in]'); const t = SO.cleanText(i.value, 300); if (!t) return; if (!SO.SAFE.ok(t)) return toast('Keep it friendly: change the wording.'); i.value = '';
      if (x.bot) { const th = mbLocal().th[x.id] = mbLocal().th[x.id] || []; th.push({ by: Net.me, x: t, t: Date.now() }); HN.save(); msgs = th.slice(-40); redraw();
        setTimeout(() => { const a = (RECRUIT.find(([re]) => re.test(t)) || RECRUIT[RECRUIT.length - 1])[1]; th.push({ by: x.by, x: a, t: Date.now() }); HN.save(); msgs = th.slice(-40); if (m.root.isConnected) redraw(); }, 2500 + Math.random() * 4000); return; }
      try { await Net.db.collection(`ginv/${x.id}/m`).doc(String(Date.now())).set({ by: Net.me, x: t, t: root.firebase && root.firebase.firestore ? root.firebase.firestore.FieldValue.serverTimestamp() : new Date() }); } catch (er) { return toast('Message not sent.'); } await load(); redraw(); }); };
  // Sending: from a pilot's profile, "Invite to guild" asks for a short message and whether they may message you.
  const SUFFIX = (gid, name) => { const names = HN.BOT_NAMES_X || []; if (!names.length) return null; const hs = (x) => [...String(x)].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) >>> 0, 7); for (let i = 0; i < 1296; i++) { const s2 = i.toString(36).padStart(2, '0'); if (names[hs(`${gid}:${s2}`) % names.length] === name) return s2; } return null; };
  HN.invite27 = (uid) => { const gid = SO.myGuildId(); if (!gid) return toast('Join or create a guild first.'); if (!(SO.canReview(gid))) return toast("Only your guild's leader and officers can send invitations."); if (HN.noinvNow(uid)) return toast(`${Net.name(uid)} isn't accepting guild invites right now.`);
    let msg = LINES27[0]; let dm = true; const g = gOf(gid); const nm = Net.name(uid);
    const m = UI.openModal(`<div class="hn-result mb27" data-noswipe style="--gc:${esc(g.color || '#5fd8ff')}"><p class="eyebrow" style="margin:0">Guild invitation</p><h3 style="margin:2px 0 8px">Invite ${esc(nm)} to [${esc(g.tag)}] ${esc(g.name)}</h3>
      <label class="pf-lbl">Your message <small>up to 200 letters</small><textarea class="pf-in" maxlength="200" rows="3" data-iv27m style="width:100%;resize:vertical">${esc(msg)}</textarea></label>
      <label class="switch s27-sw"><input type="checkbox" data-iv27d checked><i></i> Let them message me about it (no friend request needed)</label>
      <div class="modal-actions"><button type="button" class="btn btn-primary" data-iv27go>Send invitation</button><button type="button" class="btn" data-close>Cancel</button></div></div>`, { small: true });
    m.root.addEventListener('input', (e) => { if (e.target.matches('[data-iv27m]')) msg = e.target.value; }); m.root.addEventListener('change', (e) => { if (e.target.matches('[data-iv27d]')) dm = !!e.target.checked; });
    m.root.querySelector('[data-iv27go]').addEventListener('click', async () => { const t = SO.cleanText(msg, 200) || LINES27[0]; if (!SO.SAFE.ok(t)) return toast('Keep it friendly: change the message.'); m.close();
      if (HN.isBotUid && HN.isBotUid(uid)) return botAnswer(gid, uid, nm);
      ivSeen.delete(uid); if (!(await ivCan(uid))) return toast(`${nm} can't be invited right now: they joined a guild or turned invites off.`);
      await SO.inviteTo(uid); document.querySelectorAll(`[data-iv27="${uid}"]`).forEach((b) => { b.disabled = true; b.textContent = 'Invited'; }); try { const fv = root.firebase && root.firebase.firestore ? root.firebase.firestore.FieldValue.serverTimestamp() : new Date(); await Net.db.doc(`ginv/${gid}_${uid}`).set({ g: gid, by: Net.me, to: uid, msg: t, dm, t: fv, st: 'open' }); toast(`Invitation sent to ${nm}.`); } catch (e) { toast('The guild invite is on, but the letter could not be sent.'); } }); };
  // HoloNet pilots answer invitations: some accept (they join as one of your guild's HoloNet pilots), some haggle, some decline.
  const botAnswer = async (gid, uid, nm) => { const r = rng27(h27(`${uid}:${gid}:${dayN()}`)); const roll = r(); const sent = mbLocal().sent; if (sent[uid] === dayN()) return toast(`${nm} already answered you today.`); sent[uid] = dayN(); HN.save();
    toast(`Invitation sent to ${nm}…`); await new Promise((res) => setTimeout(res, 2500 + r() * 3000));
    if (roll < 0.45) return toast(`📨 ${nm}: "Thanks, but I'm happy where I am. Good luck!"`);
    if (roll < 0.75) { const ok = await UI.confirmBox(`📨 ${nm} wants to talk terms`, `"What level is your guild, and do you raid both fronts? Promise me a shot at Elder and I'm in."`, 'Promise a shot at Elder'); if (!ok || r() < 0.35) return toast(`📨 ${nm}: "Maybe another time."`); }
    const g = gOf(gid); const ids = Array.isArray(g.bots) ? g.bots.slice(0, 11) : []; if (SO.membersOf(gid).length >= SO.maxMembers(gid)) return toast(`📨 ${nm} would join, but your guild is full.`);
    const suf = SUFFIX(gid, nm) || (h27(`${uid}:x`) % 1296).toString(36).padStart(2, '0'); const id = `${Math.floor(Date.now() / 60000).toString(36)}${suf}`;
    if (await SO.writeGuild(gid, { bots: [...ids, id] })) { toast(`📨 ${nm} accepted and joined your guild!`); SO.rerender(); } else toast(`📨 ${nm} accepted, but the guild could not be updated. Try again.`); };
  // Tell your HoloNet pilots to bring friends: a few more pilots arrive over the next two hours.
  if (HN.rgSurge && !HN.rgSurge.__f) { const baseSurge = HN.rgSurge; HN.rgSurge = (gid) => { const a = baseSurge(gid); let until = 0; try { until = +localStorage.getItem(`swcg-rgf27-${gid}`) || 0; } catch (e) { /* */ } if (Date.now() < until) return { extra: Math.max(a ? a.extra : 0, 3), gap: Math.min(a ? a.gap : 9e9, 15 * 60000) }; return a; }; HN.rgSurge.__f = true; }
  { const baseSay = SO.sayLine; SO.sayLine = async (t, system, ...rest) => { const r = await baseSay(t, system, ...rest); try { const gid = SO.myGuildId(); if (!system && gid && /invite/i.test(t) && /friend/i.test(t) && crewOf(gid).length && SO.canManage(gid)) { localStorage.setItem(`swcg-rgf27-${gid}`, String(Date.now() + 2 * 3600000)); setTimeout(() => toast('📨 Your HoloNet pilots are inviting their friends: new pilots will turn up over the next couple of hours.'), 4000); } } catch (e) { /* */ } return r; }; }
  // ---------- 2.7: tell the crew what to focus on ----------
  // The leader, co-leader or an elder says it in chat ("everyone focus the challenge", "yall push the raid", "let's win the
  // guild war") and the crew plays for it: extra runs over the next hours, two calls a day at most. It's kept on the guild
  // (fo), so every player sees the same scores. challenge / leaderboard / clan war = the weekly guild challenge.
  // What each weekly challenge looks like on the guild call, the words that mean it, and what the crew says it's doing.
  const CHW = { nyfw: ['🎆', /\bfireworks?\b/i, 'buying fireworks from Hondo'], raid: ['💥', /\braids?\b/i, 'hitting the raid now'], maxout: ['⭐', /\bmax(?:ing)?(?: out)?\b/i, 'maxing my cards'], camp: ['🗺', /\bcampaign|stages?\b/i, 'running Campaign stages'], endor: ['🌲', /\bendor\b/i, 'heading to Endor'], crates: ['📦', /\bcrates?|packs?\b/i, 'opening crates'], arena: ['🏟', /\barena|ranked\b/i, 'climbing the arena'], fleet: ['🚀', /\bfleet|ships?\b/i, 'flying my ships'], promo: ['🌟', /\bpromot|stars?\b/i, 'promoting my cards'], levels: ['📈', /\blevel(?:s|ing)?(?: up)?\b/i, 'levelling up'], flawless: ['🛡', /\bflawless\b/i, 'going for flawless wins'], bosses: ['👹', /\bboss(?:es)?\b/i, 'going through the bosses'], duels: ['⚔', /\bduels?|duelling\b/i, 'duelling now'], hands: ['✋', /\bdaily|gifts?\b/i, 'claimed my gift, battling now'], ults: ['⚡', /\bult(?:s|imates?)\b/i, 'firing off ultimates'], bounty: ['🎯', /\bbount(?:y|ies)|pucks?\b/i, 'collecting bounties'], under: ['🐾', /\bunderdogs?|commons?|rares?\b/i, 'winning with commons and rares'], forge: ['🔨', /\bforg(?:e|es|ing)\b/i, 'at the forge'], speed: ['⏱', /\bspeed ?run|tower\b/i, 'speed running the tower'] };
  HN.chw27 = CHW;
  const FO_DO = /\b(?:open|use|forge|promote|level|max|collect|clear|run|focus(?:ing)?|foucus|foucos|focous|foucous|fokus|push|grind|prioriti[sz]e|concentrate|work on|go (?:hard|for|all in|all out)|all in on|lock in|hit|attack|help (?:with|on|out)|play|do|win|climb|carry|get (?:on|to|points|us))\b/i;
  const FO_ASK = /\b(?:every(?:one|body)|y'?all|you guys|guys|team|crew|all of you|i (?:need|want)|we (?:need|have|gotta|should)|let'?s|lets|please|pls|plz)\b|@/i;
  const FO_NO = /\b(?:don'?t|dont|do not|stop|no need|never|how|what|why|when|who|which|did|was|were|won|lost|won'?t|if|can i|should i|do i|i(?:'?m| am| was| will|'ll| just| did| have| think| hate| love| like))\b/i;
  // Asking for a new description or motto isn't an order to play differently, whatever the words in it say.
  const FO_TEXT = /\b(?:d[ie]s[ck]?r?[ie]?pt?i?t?i?on|d[ie]scrip\w*|discretion|motto|moto|slogan|about[ -]us)\b/i;
  const foRead = (gid, text) => { const t = String(text || '').replace(/[’]/g, "'"); if (FO_TEXT.test(t) || t.length > 160 || t.length < 6 || FO_NO.test(t) || !FO_DO.test(t)) return null;
    if (!FO_ASK.test(t) && !/^\s*(?:focus|foucus|foucos|push|grind|prioriti[sz]e|lock in|all in)\b/i.test(t)) return null;
    const ch = /\b(?:leader ?boards?|challenge|weekly|(?:guild|clan) ?wars?|wars?|(?:first|1st|top) (?:place|spot|\d))\b/i.test(t); const ev = /\bevents?\b/i.test(t); const raid = /\braid(?:s|ing)?\b/i.test(t); const live = liveEv(gid);
    // "the raid event" is the live raid event when there is one, otherwise the raid itself.
    // Naming what this week's challenge asks for ("everyone open crates") is a call for the challenge too.
    const wk = CHW[chOf(chWeek())[0]]; const k = ev && live ? 'ev' : raid ? 'raid' : ch || ev || (wk && wk[1].test(t)) ? 'ch' : null; if (!k) return null;
    const at = crewOf(gid).filter((u) => { const n = Net.name(u); return n && t.toLowerCase().includes(`@${String(n).toLowerCase()}`); });
    return { k, ...(k === 'raid' ? { f: /\bfleet|ships?\b/i.test(t) ? 'fleet' : /\bground|characters?\b/i.test(t) ? 'ground' : '' } : {}), ...(k === 'ev' ? { e: live.k, a: live.at } : {}), ...(at.length ? { u: at.slice(0, 4) } : {}) }; };
  const foDay = (ts) => Math.floor((ts - 6 * 3600000) / 864e5);
  // The calls that count: two a day for each thing.
  const foList = (gid) => { const per = {}; const L = gOf(gid).fo; return (Array.isArray(L) ? L : []).filter((x) => x && typeof x.t === 'number' && /^(ch|raid|ev|rank)$/.test(x.k)).slice(-30).sort((a, b) => a.t - b.t).filter((x) => { const d = `${x.k}:${foDay(x.t)}`; per[d] = (per[d] || 0) + 1; return per[d] <= 2; }); };
  // How far one pilot has got with a call: 0 before they start (1 to 6 minutes), 1 about 8 hours later.
  const foDone = (uid, x, now) => { if (x.u && !x.u.includes(uid)) return 0; const a = rcAnswer(uid, x.t); if (!a.yes) return 0; return Math.max(0, Math.min(1, 0.25 + (now - x.t - a.delay) / (8 * 3600000))) * (now < x.t + a.delay ? 0 : 1) * a.amt; };
  const foSum = (uid, gid, ok, now = Date.now()) => foList(gid).reduce((s, x) => (ok(x) ? s + foDone(uid, x, now) : s), 0);
  const canFocus = (gid) => ['leader', 'co', 'elder'].includes(SO.roleOf(Net.me, gid)) || (CRX() && HN.permX(Net.me, gid, 'rally'));
  async function foSave(gid, text) { const x = foRead(gid, text); if (!x || /^npc_/.test(gid) || !crewOf(gid).length || !canFocus(gid)) return null;
    if (x.k !== 'ch' && x.k !== 'ev' && HN.bact27 && HN.bact27.asked && HN.bact27.asked(gid, text) === 'rally') return null; // that's a raid call, which asks first
    return foPut(gid, x); }
  async function foPut(gid, x) { const now = Date.now(); const cur = (Array.isArray(gOf(gid).fo) ? gOf(gid).fo : []).filter((y) => y && now - y.t < 9 * 864e5).slice(-29);
    if (cur.filter((y) => y.k === x.k && foDay(y.t) === foDay(now)).length >= 2) return 'full';
    if (x.k === 'raid') { const g = SO.graidNow(); x.r = g ? g.id : ''; }
    const ok = await SO.writeGuild(gid, { fo: [...cur, { ...x, t: now }] }); if (ok) { cardAt = 0; crewMemo.k = ''; } return ok ? x.k : null; }
  { const baseSay = SO.sayLine; SO.sayLine = async (t, system, ...rest) => { const r = await baseSay(t, system, ...rest); try { const gid = SO.myGuildId(); if (!system && gid && !(rest || []).some((z) => z)) { const k = await foSave(gid, t); if (k) { cardAt = 0; crewMemo.k = ''; SO.rerender(); } } } catch (e) { /* chat always goes through */ } return r; }; }
  // Guild points, for a "most guild points" event.
  HN.focusGp = (uid, row) => { try { if (!row || !row.rg) return 0; const from = weekEnd() - WEEK27; return Math.round(4 * Math.min(6, foSum(uid, row.guild, (x) => x.k === 'ev' && x.e === 'points' && x.t >= from))); } catch (e) { return 0; } };
  // ---------- announcements are the game plan ----------
  // What an announcement tells the crew to do ("attack the bosses on the first turn", "use stronger hitters") is kept on the
  // guild next to the calls (k: 'tac'), and the pilots play that way for the rest of the week. Each tactic counts once.
  const TAC = {
    boss: ['Bosses first', /\bboss(?:es)?\b|\b(?:last|final|end) stages?\b/i],
    first: ['Hit first', /\b(?:first|1st|opening) (?:roll|turn|move|round|go|hit|attack|strike)s?\b|\bturn (?:1|one)\b|\b(?:right|straight) away\b|\bfrom the start\b|\bstrike first\b/i],
    hit: ['Strongest hitters', /\bhitters?\b|\b(?:strong(?:er|est)?|best|big(?:ger|gest)?|heavy|heavier|heaviest|powerful|highest|max(?:ed)?|top)(?: \w+)? (?:cards?|units?|characters?|attackers?|squads?|teams?|damage|heroes|guys|pilots)\b|\bstrongest\b|\bdamage dealers?\b|\bdps\b|\battackers\b|\bmore damage\b/i],
    tank: ['Tanks up front', /\btanks?\b|\btaunt(?:s|ers?)?\b/i],
    heal: ['Bring healers', /\bheal(?:er)?s?\b/i],
    ult: ['Save ultimates', /\bult(?:s|imates?)?\b/i],
    ship: ['Fly ships', /\bships?\b|\bfleet\b/i],
    team: ['Matching squads', /\bsynerg(?:y|ies)\b|\bdoctrines?\b|\b(?:same|matching|one) (?:traits?|factions?|teams?|squads?)\b/i],
    fast: ['Quick runs', /\b(?:quick(?:er|est|ly)?|fast(?:er|est)?)\b|\b2x\b|\bdouble speed\b|\bauto(?: ?battle)?\b/i],
    grind: ['Grind it out', /\bgrind(?:ing)?\b|\block(?:ed)? in\b|\ball in\b|\bpush(?:ing)?\b|\bfarm(?:ing)?\b|\bmore points\b|\bnon ?stop\b|\bevery ?(?:day|night)\b/i],
  };
  const TAC_DO = /\b(?:attack|use|using|hit|go|do|run|take|kill|target|start|focus|foucus|beat|defeat|fight|play|bring|put|save|try|need|should|must|gotta|have to|switch|stick|keep|prioriti[sz]e|farm|grind|push|lock|get|lead|build|swap|spam|aim|clear|win|strike|battle|rush|finish|skip|equip|pick|choose|run)\b/i;
  const TAC_NO = /\b(?:don'?t|do not|stop|never|avoid|quit|no more|no need|instead of|rather than|not)\b/i;
  const TAC_PAST = /\b(?:was|were|won|lost|thanks|thank you|congrats|congratulations|gg|good job|great job|nice job|well done|i (?:beat|did|got|have|just|used))\b/i;
  // Announcements come in long sentences: read a piece at a time, so "don't bother with stages, attack the bosses" is understood.
  const tacParts = (text) => String(text || '').replace(/[’]/g, "'").slice(0, 500).split(/(?<=[.!?;\n])|,|\bbut\b|\binstead(?! of)\b|\bthen\b/i).map((x) => x.trim()).filter(Boolean);
  const tacRead = (text) => { if (FO_TEXT.test(String(text || ''))) return []; const P = tacParts(text).filter((x) => !/\?$/.test(x)); const ok = P.map((x) => { const i = x.search(TAC_NO); return i < 0 ? x : x.slice(0, i); }).filter((x) => x && !TAC_PAST.test(x)); if (!ok.some((x) => TAC_DO.test(x))) return [];
    const all = ok.join(' . '); const got = Object.keys(TAC).filter((k) => TAC[k][1].test(all)); return got.filter((k) => !(k === 'fast' && got.length === 1)); };
  const annCalls = (gid, text) => { const seen = {}; return tacParts(text).filter((x) => !/\?$/.test(x)).map((x) => foRead(gid, `everyone ${x}`)).filter((x) => x && !seen[x.k] && (seen[x.k] = 1)); };
  const MAIN = { camp: ['boss'], endor: ['boss'], bosses: ['boss'], fleet: ['ship'], ults: ['ult'], raid: ['hit'], flawless: ['tank', 'heal'] };
  const FIGHT = /^(camp|endor|bosses|fleet|ults|raid|flawless|arena|ranked|duels|under|bounty|speed|hands)$/;
  const tacRate = (c, k) => ((MAIN[c] || []).includes(k) ? 0.95 : k === 'grind' ? 0.45 : !FIGHT.test(c) || k === 'boss' || k === 'ship' ? 0 : k === 'hit' || k === 'first' ? 0.45 : 0.3);
  const tacList = (gid) => { const L = gOf(gid).fo; const per = {}; const seen = new Set(); return (Array.isArray(L) ? L : []).filter((x) => x && x.k === 'tac' && typeof x.t === 'number' && Array.isArray(x.s) && x.t <= Date.now() + 60000 && !seen.has(x.t) && seen.add(x.t)).slice(-30).sort((a, b) => a.t - b.t).filter((x) => { const d = foDay(x.t); per[d] = (per[d] || 0) + 1; return per[d] <= 3; }); };
  // The plan in force: this week's announcements, and one from the last two days of the week before.
  const tacNow = (gid, t0 = weekEnds(Math.floor((Date.now() - OFF) / WK)) - WK) => { const o = {}; tacList(gid).filter((x) => x.t >= t0 - 2 * 864e5 && x.t < t0 + WK).forEach((x) => x.s.forEach((k) => { if (TAC[k] && !(k in o)) o[k] = x.t; })); return o; };
  // How much more one pilot has scored by playing to the plan, as a share of a normal week. It starts a few minutes after the
  // announcement and keeps adding up until the week ends; pilots who didn't answer yes play their own way.
  const tacPlan = (uid, gid, c, t0, now = Date.now()) => { const o = tacNow(gid, t0); let rate = 0; const ks = Object.keys(o).map((k) => [k, tacRate(c, k)]).filter((x) => x[1] > 0).sort((a, b) => o[a[0]] - o[b[0]]); let sum = 0;
    for (const [k, v0] of ks) { const v = Math.min(v0, 1.7 - rate); if (v <= 0) break; rate += v; const a = rcAnswer(uid, o[k]); if (!a.yes) continue; const at = Math.max(t0, o[k] + a.delay); if (now <= at) continue; sum += v * a.amt * ((now - at) / WK + 0.06 * Math.min(1, (now - at) / (90 * 60000))); } return sum; };
  const tacText = (gid) => Object.keys(tacNow(gid)).filter((k) => tacRate(chOf(Math.floor((Date.now() - OFF) / WK))[0], k) > 0).map((k) => TAC[k][0]);
  // Announcements that aren't on the guild yet are put there by the first person online who may give orders (usually whoever posted it).
  let tacBusy = false; const tacTried = new Set();
  async function tacAdopt() { const gid = SO.myGuildId(); if (tacBusy || !gid || /^npc_/.test(gid) || !Net.ready || !crewOf(gid).length || !canFocus(gid)) return null; const now = Date.now(); const cur = (Array.isArray(gOf(gid).fo) ? gOf(gid).fo : []).filter((y) => y && now - y.t < 9 * 864e5);
    const add = []; for (const m of SO.announcements(gid)) { if (m.hid || /^npc:/.test(m.uid) || now - m.ts > 3 * 864e5 || cur.some((y) => y.t === m.ts) || tacTried.has(m.ts)) continue; const s = tacRead(m.t); const calls = annCalls(gid, m.t);
      if (s.length && cur.concat(add).filter((y) => y.k === 'tac' && foDay(y.t) === foDay(m.ts)).length < 3) add.push({ k: 'tac', s, t: m.ts });
      calls.forEach((x) => { if (cur.concat(add).filter((y) => y.k === x.k && foDay(y.t) === foDay(m.ts)).length >= 2) return; if (x.k === 'raid') { const g = SO.graidNow(); x.r = g ? g.id : ''; } add.push({ ...x, t: m.ts }); }); }
    if (!add.length) return null; tacBusy = true; add.forEach((x) => tacTried.add(x.t));
    try { const ok = await SO.writeGuild(gid, { fo: cur.concat(add).slice(-30) }); if (ok) { cardAt = 0; crewMemo.k = ''; SO.rerender(); return add; } add.forEach((x) => tacTried.delete(x.t)); } catch (e) { /* tried again later */ } finally { tacBusy = false; } return null; }
  { const baseSay = SO.sayLine; SO.sayLine = async (t, system, ann, ...rest) => { const r = await baseSay(t, system, ann, ...rest); if (ann && !system) setTimeout(() => { tacAdopt().then((add) => { const x = (add || []).find((y) => y.k === 'tac'); if (x) toast(`📣 Your pilots got the plan: ${x.s.map((k) => TAC[k][0].toLowerCase()).join(', ')}.`); else if ((add || []).length) toast('📣 Your pilots are on it.'); }).catch(() => {}); }, 900); return r; }; }
  ;(root.Perf && root.Perf.idle ? root.Perf.idle.bind(root.Perf) : setInterval)(() => { if (document.visibilityState !== 'hidden') tacAdopt().catch(() => {}); }, 4 * 60000); setTimeout(() => { tacAdopt().catch(() => {}); }, 25000);
  // What the crew says back: a few answer within minutes, then report how it's going later on.
  const TL = {
    boss: [['Going straight for the bosses', 'Bosses first, got it', 'Skipping straight to the bosses 💪'], ['Boss runs only now, flying through them', 'Just cleared a bunch of bosses back to back', 'Boss after boss now, good call']],
    first: [['Opening with everything on turn one', 'Hitting first from now on', 'All damage on the first turn, ok'], ['Hitting first works, I finish with way more health left', 'They barely get a turn now lol', 'First turn burst is so much quicker']],
    hit: [['Swapping in my strongest hitters', 'Heavy hitters going in', 'Changing my squad to pure damage'], ['New squad with bigger hitters is melting them 🔥', 'Fights are way shorter with my best hitters', 'Heavy hitters were the right call']],
    tank: [['Putting my tanks up front', 'Tank first, got it'], ['Tanks up front, not losing anyone now']],
    heal: [['Adding a healer to my squad', 'Bringing healers, ok'], ['The healer was missing, winning a lot more now']],
    ult: [['Saving my ultimates for the right moment', 'Ok, ultimates ready before I push'], ['Timing the ultimates made a huge difference']],
    ship: [['Switching to my ships', 'Fleet it is, taking off'], ['Fleet runs are going great 🚀']],
    team: [['Building a matching squad for the bonus', 'Same trait squad, on it'], ['The squad bonus is so worth it']],
    fast: [['Quicker runs, got it', 'Speeding it up'], ['Getting through twice as many battles now']],
    grind: [['Locked in, grinding tonight 😤', "I'm in, not stopping till we're first", 'Ok grinding now'], ['Still going, check the board 👀', 'Been grinding, we are climbing']],
  };
  const annHas = (gid, m) => { try { return !!(m && m.a && !m.s && (tacRead(m.t).length || annCalls(gid, m.t).length)); } catch (e) { return false; } };
  const annReplies = (gid, crew, push) => { const now = Date.now(); const L = SO.G.chat.flatMap((c) => (c.msgs || []).filter((m) => m && m.a && !m.s && !m.h && m.g === gid && typeof m.t === 'string' && now - m.ts < 2 * 864e5).map((m) => ({ ...m, uid: c.uid }))).filter((m) => !/^npc:/.test(m.uid) && (!SO.canAnnounce || SO.canAnnounce(m.uid, gid))).sort((a, b) => a.ts - b.ts).slice(-4);
    for (const m of L) { const s = tacRead(m.t); const calls = annCalls(gid, m.t); if (!s.length && !calls.length) continue; const r = rng27(h27(`${m.uid}:${m.ts}:tac`)); const yes = crew.filter((u) => rcAnswer(u, m.ts).yes).sort((a, b) => rcAnswer(a, m.ts).delay - rcAnswer(b, m.ts).delay); const n = Math.min(yes.length, 2 + Math.floor(r() * 3)); const said = new Set();
      const say = (k, i) => { const A = (TL[k] || TL.grind)[i]; for (let j = 0, o = Math.floor(r() * A.length); j < A.length; j++) { const t = A[(o + j) % A.length]; if (!said.has(t)) { said.add(t); return t; } } return null; };
      for (let i = 0; i < n; i++) { let t; if (s.length) t = say(s[i % s.length], 0) || say(s[(i + 1) % s.length], 0); else { const c = calls[0]; const A = c.k === 'raid' ? LINES.rc : c.k === 'ev' ? LINES.rce : LINES.rcc; t = fill(A[Math.floor(r() * A.length)], { f: c.f || 'ground' }); if (said.has(t)) t = null; said.add(t); } if (t) push(yes[i], t, m.ts + 14000 + i * 17000 + r() * 14000); }
      if (s.length) [35, 190].forEach((min, i) => { const u = yes[(n + i) % Math.max(1, yes.length)]; const t = u && say(s[(i + 1) % s.length], 1); if (t) push(u, t, m.ts + (min + r() * min) * 60000); }); } };
  HN.tac27 = { read: tacRead, calls: annCalls, now: tacNow, plan: tacPlan, adopt: tacAdopt, has: annHas, replies: annReplies, text: tacText, list: tacList };
  const planLine = (gid) => { if (!gid || gid !== S().guild || !crewOf(gid).length) return ''; const L = tacText(gid); if (!L.length) return ''; const t = Object.values(tacNow(gid)); const crew = crewOf(gid); const on = crew.filter((u) => t.some((x) => { const a = rcAnswer(u, x); return a.yes && Date.now() > x + a.delay; })).length; return `<p class="small tac27"><b>Your pilots' plan:</b> ${L.map(esc).join(' · ')}. <span class="muted">${on} of ${crew.length} are playing to it.</span></p>`; };
  HN.g28 = { EVK, liveEv, send27, canRally, canFocus, left27, RALLY_CD };
  HN.focus27 = { read: foRead, save: foSave, put: foPut, list: foList, sum: foSum, plan: tacPlan, line: planLine, rows: (w, real) => crewRows(w || chWeek(), real) };
  // ---------- 2.7: Explore guilds starts with a quick questionnaire ----------
  // Four taps (style, how often you play, size, skill) and it lines up the guilds that suit you and that you can join
  // or apply to. "Top guilds" shows up for competitive pilots. Answers are kept on this device; retake any time.
  const QS = [['style', 'What kind of guild?', [['friendly', 'Friendly & relaxed'], ['comp', 'Competitive'], ['raid', 'Raid-focused'], ['social', 'Chatty & social']]],
    ['often', 'How often do you play?', [['daily', 'Every day'], ['week', 'A few times a week'], ['weekend', 'Weekends']]],
    ['size', 'What size?', [['small', 'Small & close'], ['mid', 'Medium'], ['big', 'Big & busy']]],
    ['skill', 'Your level?', [['new', 'Still learning'], ['mid', 'Experienced'], ['top', 'Top tier']]]];
  const quizGet = () => { try { return JSON.parse(localStorage.getItem('swcg-gq27') || 'null'); } catch (e) { return null; } };
  const quizSet = (v) => { try { localStorage.setItem('swcg-gq27', JSON.stringify(v)); } catch (e) { /* */ } };
  const gScore = (g, a, rank, total) => { let s = 0; const lv = (() => { try { return SO.guildLevel(g.id).lv; } catch (e) { return 1; } })(); const mem = SO.membersOf(g.id).length || g.size || g.n || 1; const mode = SO.modeOf(g); const txt = `${g.desc || ''} ${g.motto || ''} ${g.name || ''}`.toLowerCase(); const top = rank > 0 && rank <= Math.max(5, total * 0.2); const k = h27(`act:${g.id}`) % 3;
    if (a.style === 'friendly') s += (mode === 'open' ? 3 : 0) + (/friend|chill|relax|welcome|fun|casual|family/.test(txt) ? 3 : 0) - (top ? 1 : 0);
    if (a.style === 'comp') s += (top ? 4 : 0) + lv * 0.5 + (/win|top|best|elite|legend|podium|champ/.test(txt) ? 2 : 0);
    if (a.style === 'raid') s += lv * 0.4 + (/raid|boss|front|fleet/.test(txt) ? 4 : 0);
    if (a.style === 'social') s += Math.min(4, mem / 10) + (/chat|social|friend|family|community/.test(txt) ? 3 : 0);
    s += a.often === 'daily' ? (k === 0 ? 2 : 0) : a.often === 'week' ? (k === 1 ? 2 : 0) : (k === 2 ? 2 : 0);
    s += a.size === 'small' ? (mem <= 15 ? 3 : mem <= 25 ? 1 : 0) : a.size === 'mid' ? (mem > 12 && mem <= 30 ? 3 : 0) : (mem > 28 ? 3 : 0);
    s += a.skill === 'new' ? (top ? -1 : 2) + (mode === 'open' ? 1 : 0) : a.skill === 'top' ? (top ? 3 : 0) + lv * 0.3 : 1; return s; };
  const quizModal = (then) => { const a = { ...(quizGet() || {}) }; let step = 0;
    const body = () => { const [k, q, opts] = QS[step]; return `<p class="eyebrow" style="margin:0">Find your guild · ${step + 1} of ${QS.length}</p><h3 style="margin:2px 0 12px">${esc(q)}</h3><div class="gq27">${opts.map(([v, n]) => `<button type="button" class="${a[k] === v ? 'on' : ''}" data-gq27="${v}">${esc(n)}</button>`).join('')}</div><div class="gq27-dots">${QS.map((_, i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div><div class="modal-actions">${step ? '<button type="button" class="btn" data-gq27b>Back</button>' : ''}<button type="button" class="btn" data-close>Skip</button></div>`; };
    const m = UI.openModal(`<div class="hn-result gq27m" data-noswipe data-gq27box>${body()}</div>`, { small: true });
    m.root.addEventListener('click', (e) => { if (e.target.closest('[data-gq27b]')) { step = Math.max(0, step - 1); m.root.querySelector('[data-gq27box]').innerHTML = body(); return; } const b = e.target.closest('[data-gq27]'); if (!b) return; a[QS[step][0]] = b.dataset.gq27;
      if (step < QS.length - 1) { step++; m.root.querySelector('[data-gq27box]').innerHTML = body(); return; } quizSet(a); m.close(); then(); });
    m.root.addEventListener('click', (e) => { if (e.target.closest('[data-close]') && !quizGet()) quizSet({ skipped: 1 }); }, true); };
  // ---------- 2.7: guild search suggests as you type ----------
  document.addEventListener('input', (e) => { const i = e.target.closest && e.target.closest('[data-gsearch]'); if (!i) return; const f = i.closest('form'); if (!f) return; f.style.position = 'relative'; let box = f.querySelector('.gs27'); if (!box) { box = document.createElement('div'); box.className = 'gs27'; f.appendChild(box); }
    const q = i.value.trim().toLowerCase(); const all = (SO.G.guilds || []).filter((g) => g && g.name); const hits = q ? all.filter((g) => String(g.name).toLowerCase().includes(q) || String(g.tag || '').toLowerCase().startsWith(q)).sort((a, b) => (String(a.name).toLowerCase().startsWith(q) ? 0 : 1) - (String(b.name).toLowerCase().startsWith(q) ? 0 : 1) || (b.xp | 0) - (a.xp | 0)).slice(0, 8) : [];
    box.hidden = !hits.length; box.innerHTML = hits.map((g) => `<button type="button" data-gs27="${esc(g.id)}" style="--gc:${esc(g.color || '#5fd8ff')}">${SO.emblem(g, 30)}<span><b>[${esc(g.tag)}] ${esc(g.name)}</b><small>Level ${(() => { try { return SO.guildLevel(g.id).lv; } catch (er) { return 1; } })()} · ${esc((SO.MODES[SO.modeOf(g)] || 'Open').split(':')[0])}</small></span></button>`).join(''); });
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-gs27]'); if (b) { document.querySelectorAll('.gs27').forEach((x) => { x.hidden = true; }); openHall(b.dataset.gs27); return; } if (!(e.target.closest && e.target.closest('.g-search'))) document.querySelectorAll('.gs27').forEach((x) => { x.hidden = true; }); });
  // ---------- 2.7: browse other guilds (tied to the guild leaderboard) ----------
  let gbTab = 'pick';
  const browseModal = () => { const ans = quizGet(); if (!ans) return quizModal(browseModal); const me = HN.g27 && HN.g27.me ? HN.g27.me() : null; const all = (SO.G.guilds || []).filter((g) => g && g.name).slice().sort((a, b) => (b.xp | 0) - (a.xp | 0));
    const fits = (g) => { try { const rq = HN.g27.reqsOf(g); return me ? rq.every((q) => HN.g27.meets(me, q)) : true; } catch (e) { return true; } };
    const canGo = (g) => g.id !== SO.myGuildId() && SO.modeOf(g) !== 'invite' && fits(g) && (SO.membersOf(g.id).length || g.size || 0) < (SO.maxMembers ? SO.maxMembers(g.id) : 50);
    const comp = ans.style === 'comp' || ans.skill === 'top'; if (gbTab === 'top' && !comp) gbTab = 'pick';
    const picks = () => all.filter(canGo).map((g) => ({ g, s: ans.skipped ? 0 : gScore(g, ans, all.indexOf(g) + 1, all.length) })).sort((a, b) => b.s - a.s || (b.g.xp | 0) - (a.g.xp | 0)).map((x) => x.g);
    const h0 = S(); const myR = Math.max(h0.rating | 0, h0.best | 0); const myLv = myR >= 2300 ? 8 : myR >= 2050 ? 7 : myR >= 1800 ? 6 : myR >= 1600 ? 5 : myR >= 1300 ? 4 : myR >= 1000 ? 3 : 2;
    const glv = (g) => { try { return SO.guildLevel(g.id).lv; } catch (e) { return g.lvl || 1; } };
    const stats = () => all.filter(canGo).map((g) => ({ g, d: Math.abs(glv(g) - myLv) + Math.abs(((g.min | 0) - (myR - 250)) / 600) })).sort((a, b) => a.d - b.d || (b.g.xp | 0) - (a.g.xp | 0)).map((x) => x.g);
    if (gbTab === 'fits') gbTab = 'stats';
    const list = () => (gbTab === 'top' ? all : gbTab === 'stats' ? stats() : picks()).slice(0, 40);
    const tabs = [['pick', 'Picked for you', 'From your answers']].concat(comp ? [['top', 'Top guilds', 'The guild leaderboard']] : []).concat([['stats', 'Based on your stats', 'Your rating, level and cards']]);
    const body = () => `<p class="eyebrow" style="margin:0">Guilds of the HoloNet</p><h3 style="margin:2px 0 8px">Explore guilds</h3><div class="sc27 gb27t" style="grid-template-columns:repeat(${tabs.length},minmax(0,1fr))!important">${tabs.map(([k, n, d]) => `<button type="button" class="${k === gbTab ? 'on' : ''}" data-gb27t="${k}"><b>${n}</b><small>${d}</small></button>`).join('')}</div>
      <div class="gb27l">${list().map((g) => { const rk = all.indexOf(g) + 1; let lv = 1; try { lv = SO.guildLevel(g.id).lv; } catch (e) { /* */ } const mode = SO.modeOf(g); return `<button type="button" class="gb27r gb-host" data-gb27="${esc(g.id)}" style="--gc:${esc(g.color || '#5fd8ff')}">${SO.gban ? SO.gban(g, 'row') : ''}<i class="rk">#${rk}</i>${SO.emblem(g, 40)}<span><b>[${esc(g.tag)}] ${esc(g.name)}</b><small>Level ${lv} · ${SO.membersOf(g.id).length || g.size || '?'} members · ${mode === 'request' ? 'Apply' : mode === 'invite' ? 'Invite only' : 'Join now'}</small></span><em>${fmt(g.xp | 0)} XP</em></button>`; }).join('') || '<p class="muted" style="text-align:center">No guilds here yet.</p>'}</div>
      <div class="modal-actions"><button type="button" class="btn" data-gq27r>Retake the quiz</button><button type="button" class="btn" data-close>Close</button></div>`;
    const m = UI.openModal(`<div class="hn-result gb27" data-noswipe data-gb27b>${body()}</div>`, {}); m.root.addEventListener('click', (e) => { if (e.target.closest('[data-gq27r]')) { m.close(); quizModal(browseModal); return; } const t = e.target.closest('[data-gb27t]'); if (t) { gbTab = t.dataset.gb27t; m.root.querySelector('[data-gb27b]').innerHTML = body(); return; } const r = e.target.closest('[data-gb27]'); if (r) { m.close(); openHall(r.dataset.gb27); } }); };
  HN.hall27 = (gid) => openHall(gid); HN.browse27 = browseModal; HN.mail27 = openMail;
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-mb27],[data-gb27open]'); if (!b) return; if ('mb27' in b.dataset) openMail(); else browseModal(); });
  setTimeout(() => loadMail(true), 7000); ;(root.Perf && root.Perf.idle ? root.Perf.idle.bind(root.Perf) : setInterval)(() => { if (document.visibilityState !== 'hidden') loadMail(); }, 120000);
  new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && n.querySelector && (n.matches('.g-row, .h27-row, .g-chat, .fp27-r, .fp27-list') || n.querySelector('.g-row, .h27-row, .g-chat .msg, .fp27-r'))) { banRow(n.parentNode || n); return; } }).observe(document.body, { childList: true, subtree: true });
  const mailBar = () => { const u = unreadMail(); return `<div class="mb27-bar"><button type="button" class="hn-btn" data-mb27>✉ Guild mailbox <b class="n" ${u ? '' : 'hidden'}>${u || ''}</b></button><button type="button" class="hn-btn ghost" data-gb27open>🧭 Explore guilds</button></div>`; };
  // ---------- 2.7: Varka's Forge, tidier: a short intro, then Claim (free rewards) and Shop (bounties, goods) ----------
  let forgeTab = '';
  const freeTarget = (tier, i) => { const A = root.HNArt; const list = Object.entries(A.ROSTER).filter(([, v]) => v.tier === tier).map(([k]) => k); return list.length ? list[h27(`${Net.me}:${tier}:${i}:${(S().freePucks || []).length}`) % list.length] : ''; };
  const ownsHnCards = () => { try { return HN.HN_IDS.filter(HN.owns).length; } catch (e) { return 0; } };
  const forgeView = (html) => { const box = parse27(html); const top = box.querySelector('.hn-forge-top'); if (!top) return html; const A = root.HNArt;
    const p = top.querySelector('p.muted'); if (p) p.outerHTML = '<div class="fg27-chips"><span><b>Earn</b> arena · raids · divisions</span><span><b>Spend</b> pucks · shards · upgrades</span><span><b>New</b> bounties every day</span></div>';
    const free = box.querySelector('.hn-free'); const col = box.querySelector('.hn-forge-col'); const secs = [...box.querySelectorAll(':scope > .hn-sec')]; const fp = S().freePucks || []; const n = fp.length; const nc = ownsHnCards();
    box.querySelectorAll(':scope > .hn-btn.ghost[data-hn="fcol"]').forEach((x) => x.remove());
    let seenCards = false; try { seenCards = localStorage.getItem('swcg-fg27c') === '1'; } catch (e) { /* */ }
    const tab = forgeTab === 'cards' && !nc ? 'shop' : forgeTab || (n ? 'claim' : 'shop');
    const seg = `<div class="sc27 fg27-tabs ${nc ? 'three' : ''}" role="tablist"><button type="button" class="${tab === 'claim' ? 'on' : ''}" data-fg27="claim"><b>Claim${n ? ` · ${n}` : ''}</b><small>Free rewards you've earned</small></button><button type="button" class="${tab === 'shop' ? 'on' : ''}" data-fg27="shop"><b>Shop</b><small>Bounties and forge goods</small></button>${nc ? `<button type="button" class="${tab === 'cards' ? 'on' : ''} ${seenCards ? '' : 'new'}" data-fg27="cards"><b>HoloNet cards · ${nc}</b><small>The cards you've forged</small></button>` : ''}</div>`;
    if (nc && !seenCards) { try { localStorage.setItem('swcg-fg27c', '1'); } catch (e) { /* */ } }
    top.insertAdjacentHTML('afterend', seg); const segEl = box.querySelector('.fg27-tabs');
    if (free) free.remove();
    if (tab === 'claim') { const claim = document.createElement('div'); claim.className = 'fg27-claim';
      claim.innerHTML = n ? `<div class="hn-pucks fg27-free">${fp.map((tier, i) => { const tg = freeTarget(tier, i); const T = A.TIER[tier] || { label: tier, color: '#ffd23f' }; const R = A.ROSTER[tg] || {}; return `<div class="hn-puck" style="--pc:${T.color}"><div class="art"><svg viewBox="0 0 100 100">${A.puck(tier, tg)}</svg></div><b>${esc(R.name || 'Bounty')}</b><small>${esc(T.label)} bounty puck</small><button type="button" class="hn-btn gold" data-fg27c="${i}" data-t="${esc(tg)}">Claim</button></div>`; }).join('')}</div>${n > 1 ? '<button type="button" class="hn-btn ghost" data-hn="openfree" style="justify-self:center">Claim all</button>' : ''}`
        : '<div class="fg27-empty"><b>Nothing to claim right now</b><span>Arena wins, raids, new divisions and guild rewards drop free bounty pucks here. Keep the ones you like for later.</span></div>';
      if (col) claim.appendChild(col); segEl.after(claim); secs.forEach((x) => x.remove()); }
    else if (tab === 'cards') { secs.forEach((x) => x.remove()); if (col) col.remove(); let body = ''; try { body = V.vaultBody(); } catch (e) { body = ''; } segEl.insertAdjacentHTML('afterend', `<div class="fg27-cards">${body}</div>`); }
    else if (col) col.remove();
    return out27(box); };
  // ---------- 2.7: battle stats for HoloNet fights (damage and knockouts per unit), for the results screen ----------
  if (root.Battle && root.Battle.prototype && !root.Battle.prototype.__st27p) { const BP = root.Battle.prototype; const baseEff = BP.applyEffect;
    BP.applyEffect = function (source, target, eff, events) { const hp0 = target ? target.hp : 0; const r = baseEff.call(this, source, target, eff, events);
      try { if (source && target && source !== target && target.hp < hp0) { const S27 = this.__st27 || (this.__st27 = {}); const a = S27[source.uid] || (S27[source.uid] = { d: 0, k: 0 }); a.d += hp0 - target.hp; if (hp0 > 0 && target.hp <= 0) a.k += 1; } } catch (e) { /* stats are optional */ }
      return r; }; BP.__st27p = true; }
  // ---------- 2.7: one results screen for every HoloNet battle ----------
  const MODE27 = { arena: 'HoloNet Arena', place: 'Placement battle', raid: 'Community raid', graid: 'Guild raid', duel: 'Live duel' };
  const resultsUp = (box) => { try { if (box.__r27) return; const r = box.querySelector('.hn-result'); const t = r && r.querySelector('.result-title'); if (!r || !t) return; box.__r27 = true;
      const B = root.BattleUI && root.BattleUI.battle; const P = (root.BattleUI && root.BattleUI.params) || {}; const won = t.classList.contains('win'); const lose = t.classList.contains('lose');
      r.classList.add('rs27', won ? 'rs27-win' : lose ? 'rs27-lose' : 'rs27-neutral'); rrRecord(P, won, lose, r);
      let mode = MODE27[P.hn] || 'HoloNet'; if (P.hn === 'arena' || P.hn === 'place' || P.hn === 'duel') mode += P.kind === 'ship' ? ' · Fleet' : ' · Ground';
      t.insertAdjacentHTML('beforebegin', `<p class="rs27-mode">${esc(mode)}</p>`);
      if (B && B.units && !B.__rs27) { B.__rs27 = true; const st = B.__st27 || {}; const mine = B.units.filter((u) => u.side === 'player'); const theirs = B.units.filter((u) => u.side !== 'player');
        const pic = (u) => { let a = ''; try { a = root.Art.unitArt(u.def); } catch (e) { a = ''; } return `<span class="rs27-u ${u.hp > 0 ? '' : 'ko'}" title="${esc(u.def.name)}">${a}${u.hp > 0 ? '' : '<i>KO</i>'}</span>`; };
        const tot = mine.reduce((n, u) => n + ((st[u.uid] || {}).d || 0), 0); const kos = mine.reduce((n, u) => n + ((st[u.uid] || {}).k || 0), 0); const lost = mine.filter((u) => u.hp <= 0).length;
        const mvp = mine.slice().sort((a, b) => ((st[b.uid] || {}).d || 0) - ((st[a.uid] || {}).d || 0))[0];
        t.insertAdjacentHTML('afterend', `<div class="rs27-vs"><div class="rs27-side">${mine.map(pic).join('')}</div><b>VS</b><div class="rs27-side">${theirs.map(pic).join('')}</div></div>`
          + `<div class="rs27-stats"><div><small>Turns</small><b>${fmt(B.turnCount || 0)}</b></div><div><small>Damage dealt</small><b>${fmt(tot)}</b></div><div><small>Knockouts</small><b>${fmt(kos)}</b></div><div><small>Units lost</small><b>${fmt(lost)}</b></div></div>`
          + (mvp && (st[mvp.uid] || {}).d ? `<div class="rs27-mvp">${pic(mvp)}<span><small>MVP</small><b>${esc(mvp.def.name)}</b><em>${fmt(st[mvp.uid].d)} damage${st[mvp.uid].k ? ` · ${st[mvp.uid].k} KO${st[mvp.uid].k === 1 ? '' : 's'}` : ''}</em></span></div>` : '')); }
      const rows = r.querySelector('.rows'); if (rows) rows.classList.add('rs27-rows');
      // Division rewards: the "Bronze II reached! 200 Beskar" lines become one labelled strip.
      const ups = [...r.querySelectorAll(':scope > p')].filter((pp) => / reached!/.test(pp.textContent));
      if (ups.length) { const chips = ups.map((pp) => { const b = pp.querySelector('b'); const nm = b ? b.textContent.replace(/ reached!$/, '') : ''; const amt = pp.textContent.replace(b ? b.textContent : '', '').trim(); return `<span><b>${esc(nm)}</b><em>${esc(amt)} Beskar</em></span>`; }).join('');
        ups[0].insertAdjacentHTML('beforebegin', `<div class="rs27-divs"><small>New ${ups.length === 1 ? 'division' : 'divisions'} reached · first-time reward${ups.length === 1 ? '' : 's'}</small><div>${chips}</div></div>`); ups.forEach((pp) => pp.remove()); }
    } catch (e) { /* the old screen still works */ } };
  new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && n.querySelector && n.querySelector('.modal.result-modal .hn-result .result-title, .result-modal .hn-result .result-title')) resultsUp(n); }).observe(document.getElementById('modal-root') || document.body, { childList: true });
  // Leaderboards: the reward lines become tidy chips (no item ever breaks across lines).
  // Guilds has two boards: XP, and this week's guild challenge (its rules, time left, prizes, and every guild that has
  // scored). The small switch opens under the tabs when you tap Guilds. The challenge loads only when it's opened.
  let lbcOpen = false; let lbG = 'ch';
  // Guilds opens on the weekly challenge whenever one is running; in a week without one, it's guild XP only.
  const chOn = () => { try { return !!(CH.length && !HN.ch27.off && chOf(chWeek())[0] !== 'none' && weekEnds(chWeek()) > now4()); } catch (e) { return false; } };
  if (CL.lbtab && !CL.lbtab.__ch) { const base = CL.lbtab; CL.lbtab = (b, ...a) => { if (b && b.dataset && b.dataset.k === 'guilds') lbG = 'ch'; return base(b, ...a); }; CL.lbtab.__ch = true; }
  // The prizes as pictures, drawn the first time they're opened.
  const prizes27 = () => { const wc = weekCard(); const wd = wc && D.UNIT_MAP[wc]; const A2 = root.Art || {}; const me = S().guild && SO.gmap.get(S().guild);
    const plq = (k, n) => [`<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 8h48v34L32 60 8 42z" fill="${['#5a3c08', '#123a5a', '#3a4452'][k]}" stroke="${['#ffd23f', '#8fe8ff', '#c8d4de'][k]}" stroke-width="2.5" stroke-linejoin="round"/><path d="M13 13h38v26L32 53 13 39z" fill="none" stroke="#ffffff33" stroke-width="1.2"/><g transform="translate(14 9) scale(1.5)">${MEDAL(k).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g></svg>`, n, 'Plaque for your guild hall'];
    const gold = [`<span class="pz27-g"><svg viewBox="0 0 40 26" aria-hidden="true"><path d="M4 22L2 6l9 7 9-11 9 11 9-7-2 16z" fill="#ffd23f" stroke="#8a6a12" stroke-width="1.5" stroke-linejoin="round"/><circle cx="20" cy="16" r="2.4" fill="#ff5a5a"/></svg><b>[${esc(me ? me.tag : 'TAG')}]</b></span>`, 'Gold guild name', 'All week, everywhere']; // Card shards: a gold card broken into pieces, nothing like a Kyber crystal.
    const SHARDS = '<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#5a3208" stroke-width="1.4" stroke-linejoin="round"><path d="M12 13L30 8 33 26 20 33 11 29Z" fill="#ffcf4a"/><path d="M34 7L50 6 54 22 41 29 37 26Z" fill="#ffa83a"/><path d="M12 34L20 37 34 30 37 42 27 55 15 54Z" fill="#ff8a3d"/><path d="M41 33L55 27 54 50 42 58 31 55 41 43Z" fill="#ffcf4a"/></g><path d="M16 17L28 13 30 24 20 29 15 27Z" fill="#4a2a78"/><path d="M38 11L47 10 50 20 41 25 40 24Z" fill="#6a3a9a"/><path d="M16 39L21 41 31 35 33 41 25 51 18 50Z" fill="#6a3a9a"/><path d="M45 36L51 33 50 48 42 53 37 52 45 44Z" fill="#4a2a78"/><path d="M12 13L30 8 30.6 11 13 16ZM34 7L50 6 50.6 9 35 10Z" fill="#fff" opacity=".45"/><path d="M57 9l1.2 3 3 1.2-3 1.2L57 17.400l-1.200-3-3-1.200 3-1.200ZM7 42l1 2.400 2.400 1-2.400 1L7 49l-1-2.600L3.600 45.400l2.400-1Z" fill="#fff6d8"/></svg>';
    const shard = [SHARDS, `×40 ${wd ? esc(wd.name) : 'card'} shards`, 'For the card of the week']; const crate = [A2.crateArt ? A2.crateArt('holocron') : '', 'Holocron crate', 'Open it straight away'];
    const bes = (n) => [HN.BESKAR || HN.lbKit && HN.lbKit.beskar || '', `${n} Beskar`, '']; const ky = (n) => [(A2.ICONS || {}).crystals || '', `${n} Kyber`, ''];
    const P = [[0, '1st', [plq(0, "Hero's Medal"), gold, shard, crate, bes(pay28(2500)), ky(pay28(150))]], [1, '2nd', [plq(1, 'Kyber Star'), crate, bes(pay28(2500)), ky(pay28(150))]], [2, '3rd', [plq(2, 'Beskar Signet'), bes(pay28(2500)), ky(pay28(150))]], [3, 'Everyone who scores', [bes(pay28(500)), ky(pay28(50))]]]; let n = 0;
    return P.map(([i, t, L]) => `<div class="pz27-r p${i + 1}"><div class="pz27-h">${i < 3 ? `<span class="lbc27-md" style="--d:${n * 70}ms">${MEDAL(i)}</span>` : ''}<b>${t}${i < 3 ? ' place' : ''}</b></div><div class="pz27-t">${L.map(([pic, nm, sm]) => `<div class="pz27" style="--d:${(n += 1) * 70}ms"><span class="pz27-p">${pic}</span><b>${nm}</b>${sm ? `<small>${sm}</small>` : ''}</div>`).join('')}</div></div>`).join(''); };
  const lbCh = () => { const k = card; const left = Math.max(0, weekEnds(k.w) - now4()); const d = Math.floor(left / 864e5); const hh = Math.floor((left % 864e5) / 36e5);
    return `<div class="lbc27${lbcOpen ? ' open' : ''}"><button type="button" class="lbc27-h" data-lbc27 aria-expanded="${lbcOpen}">
      <span class="lbc27-ic" aria-hidden="true">${MEDAL(0)}</span><span class="lbc27-t"><small>This week's guild challenge</small><b>${esc(k.ch[1])}</b><span>Ends in ${d ? `${d}d ` : ''}${hh}h</span></span>
      ${S().guild ? `<span class="lbc27-me"><b>${k.rank ? `#${k.rank}` : '–'}</b><small>your guild · ${big(k.gs)} pts</small></span>` : ''}<span class="lbc27-how"><b>How to get points</b>${esc(CHH[k.ch[0]] || k.ch[2])}${S().guild ? ` <em>You have ${big(score())}.</em>` : ' <em>Join a guild to take part.</em>'}</span><span class="lbc27-cv">Prizes <i>▾</i></span></button>
      <div class="lbc27-p"><div class="lbc27-in">${lbcOpen ? prizes27() : ''}</div></div></div>`; };
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-lbc27]'); if (!b) return; const w = b.closest('.lbc27'); lbcOpen = !lbcOpen; if (lbcOpen) { const box = w.querySelector('.lbc27-in'); if (box && !box.firstElementChild) { box.innerHTML = prizes27(); void box.offsetHeight; } } w.classList.toggle('open', lbcOpen); b.setAttribute('aria-expanded', String(lbcOpen)); });
  { const st = document.createElement('style'); st.textContent = `.lbc27{margin:0 0 10px;border-radius:16px;border:1px solid #ffd23f66;background:linear-gradient(120deg,#2a1f04,#0c1528 60%);overflow:hidden}
.lbc27-h{all:unset;box-sizing:border-box;width:100%;cursor:pointer;display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 12px;align-items:center;padding:12px 14px}.lbc27-h:focus-visible{outline:2px solid #ffd23f;outline-offset:-2px}
.lbc27-ic svg{width:38px;height:38px;display:block}.lbc27-t{display:grid;gap:1px;min-width:0}.lbc27-t small{font:800 10.5px Oxanium,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#ffd23f}.lbc27-t b{font:800 22px/1.15 var(--font-display);color:#fff}.lbc27-how{grid-column:1/-1;display:block;padding:9px 12px;border-radius:12px;background:#060c18cc;border:1px solid #ffd23f44;font-size:14px;line-height:1.4;color:#eef3fb}.lbc27-how b{display:block;font:800 11px Oxanium,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#ffd23f;margin-bottom:2px}.lbc27-how em{font-style:normal;color:#ffe9a8;white-space:nowrap}.lbc27-t span{font-size:12.5px;color:#c8d4ea}
.lbc27-me{display:grid;justify-items:end;text-align:right}.lbc27-me b{font:800 22px var(--font-display);color:#ffd23f;line-height:1}.lbc27-me small{font-size:11px;color:#a9b8d8;white-space:nowrap}
.lbc27-cv{grid-column:1/-1;justify-self:center;font:800 11px Oxanium,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#ffe9a8;padding:4px 14px;border-radius:999px;border:1px solid #ffd23f55;background:#ffd23f14}.lbc27-cv i{display:inline-block;font-style:normal;transition:transform .35s}.lbc27.open .lbc27-cv i{transform:rotate(180deg)}
.lbc27-p{display:grid;grid-template-rows:0fr}.lbc27.open .lbc27-p{grid-template-rows:1fr}.lbc27-in{overflow:hidden;display:grid;gap:6px;padding:0 12px}.lbc27.open .lbc27-in{padding:0 12px 12px}
.lbc27-row{display:grid;grid-template-columns:30px 36px minmax(0,1fr);gap:8px;align-items:center;padding:8px 10px;border-radius:12px;background:#0a1324;border:1px solid #2a3a5a;opacity:0;transform:translateY(-14px)}.lbc27-row.p1{border-color:#ffd23f88;background:linear-gradient(90deg,#3a2a04,#0a1324)}.lbc27-row.p2{border-color:#8fe8ff66}.lbc27-row.p3{border-color:#e8a06066}
.lbc27-row b{font:800 14px var(--font-display);color:#fff}.lbc27-md svg{width:30px;height:30px;display:block}.lbc27-its{display:flex;flex-wrap:wrap;gap:4px;align-items:flex-start}.lbc27-its i,.lbc27-all i{font-style:normal;font-size:11.5px;white-space:nowrap;padding:2px 8px;border-radius:999px;background:#ffffff0d;border:1px solid #ffffff22;color:#eef3fb}
.lbc27-all{margin:2px 0 0;font-size:12px;color:#a9b8d8;opacity:0;transform:translateY(-10px)}
.lbc27.open .lbc27-row,.lbc27.open .lbc27-all{animation:lbc27drop .45s cubic-bezier(.2,.9,.3,1.2) var(--d) both}.lbc27.open .lbc27-md svg{animation:lbc27spin .7s ease-out calc(var(--d) + .1s) both}
@keyframes lbc27drop{from{opacity:0;transform:translateY(-14px)}to{opacity:1;transform:none}}@keyframes lbc27spin{from{transform:rotateY(0)}to{transform:rotateY(360deg)}}
@media (prefers-reduced-motion:reduce){.lbc27 *{animation:none!important;transition:none!important}.lbc27.open .lbc27-row,.lbc27.open .lbc27-all{opacity:1;transform:none}}
@media (max-width:420px){.lbc27-t b{font-size:19px}.lbc27-me b{font-size:19px}}`; document.head.appendChild(st); }
  HN.lbGuild27 = (board, val) => { if (!chOn()) return { seg: '' }; const seg = `<div class="lbg27" role="tablist" aria-label="Guild boards">${[['ch', 'Weekly challenge', 'Resets every week'], ['xp', 'Guild XP', 'All time']].map(([k, n, sm]) => `<button type="button" role="tab" aria-selected="${k === lbG}" class="${k === lbG ? 'on' : ''}" data-lbg27="${k}"><b>${n}</b><small>${sm}</small></button>`).join('')}</div>`; if (lbG !== 'ch') return { seg };
    if (cardOld()) { loadCard().catch(() => {}); if (!card) return { seg, body: '<div class="hn-free"><span class="grow">Loading this week\'s challenge…</span></div>' }; }
    const rows = card.tot.map((x) => ({ guild: SO.gmap.get(x.g), pts: x.s })).filter((x) => x.guild && x.guild.name && x.pts > 0); const last = RES[card.w - 1]; const w1 = last && last.top && last.top[0] ? last.top[0] : null;
    return { seg, body: `${lbCh()}${rows.length ? board('gch', rows, (x) => x.pts, 'points', (x, pod) => (pod ? `${big(x.pts)} pts` : val(big(x.pts), 'points')), 25) : '<div class="hn-free"><span class="grow">No guild has scored yet this week. Be the first!</span></div>'}<div class="lbg27-f"><button type="button" class="hn-btn" data-hn="ch27lb">Best pilots this week</button>${w1 ? `<span class="muted small">Last week's winner: <b>${esc(gname(w1.g))}</b> with ${big(w1.s)} points</span>` : ''}</div>` }; };
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-lbg27]'); if (!b || b.dataset.lbg27 === lbG) return; lbG = b.dataset.lbg27; const y = scrollY; HN.ui.go('leaders'); scrollTo(0, y); });
  { const st = document.createElement('style'); st.textContent = `.chp27{display:grid;gap:8px;margin:0 0 12px;padding:12px;border-radius:14px;border:1px solid #ffd23f55;background:linear-gradient(120deg,#2a1f04,#0c1528 55%);text-align:left}.chp27 p{margin:0}.chp27-h{display:flex;justify-content:space-between;gap:12px;align-items:end}.chp27-h span{display:grid;min-width:0}.chp27-h small{font:800 10.5px var(--font-display);letter-spacing:.08em;text-transform:uppercase;color:#ffd23f}.chp27-h b{font:800 19px/1.15 var(--font-display);color:#fff}.chp27-h .t{justify-items:end;white-space:nowrap}.chp27-h .t b{font-size:26px;color:#ffe48a}.chp27 ol{list-style:none;margin:0;padding:0;display:grid;gap:4px}.chp27 li button{all:unset;box-sizing:border-box;width:100%;min-height:44px;cursor:pointer;display:grid;grid-template-columns:22px 34px minmax(0,1fr) auto;gap:10px;align-items:center;padding:4px 10px;border-radius:10px;background:#0a1324;color:#eef3ff}.chp27 li button:hover,.chp27 li button:focus-visible{background:#14223c}.chp27 li button.me{box-shadow:inset 0 0 0 1px #ffd23f}.chp27 li i{font-style:normal;color:#8fa2c4;text-align:right}.chp27 li .pf-av{width:34px;height:34px}.chp27 li span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.chp27 li small{color:#9fb0cc}.chp27 li b{font:800 16px var(--font-display);color:#ffe48a;font-variant-numeric:tabular-nums}.h27-sub{display:block;font:400 12px/1.4 var(--font-body,inherit);letter-spacing:0;text-transform:none;color:#8fa2c4}.pz27-r{display:grid;gap:8px;padding:10px;border-radius:14px;background:#0a1324;border:1px solid #2a3a5a}.pz27-r.p1{border-color:#ffd23f88;background:linear-gradient(110deg,#3a2a04,#0a1324 60%)}.pz27-r.p2{border-color:#8fe8ff66}.pz27-r.p3{border-color:#c8d4de55}.pz27-h{display:flex;align-items:center;gap:8px}.pz27-h b{font:800 15px var(--font-display);color:#fff}
.pz27-t{display:grid;grid-template-columns:repeat(auto-fill,minmax(98px,1fr));gap:8px}.pz27{display:grid;justify-items:center;align-content:start;gap:3px;padding:8px 6px;border-radius:12px;background:#060c18cc;border:1px solid #ffffff1c;text-align:center;opacity:0}.pz27-p{width:64px;height:64px;display:grid;place-items:center;overflow:hidden;border-radius:10px}.pz27-p svg,.pz27-p img{width:100%;height:100%;display:block}.pz27 b{font:700 12px/1.25 var(--font-display);color:#eef3fb}.pz27 small{font-size:10.5px;line-height:1.25;color:#9fb0cc}
.pz27-g{display:grid;justify-items:center;gap:2px}.pz27-g svg{width:38px!important;height:25px!important}.pz27-g b{font:900 17px var(--font-display);color:#ffd23f;text-shadow:0 0 10px #ffd23f88}
.lbc27.open .pz27{animation:lbc27drop .42s cubic-bezier(.2,.9,.3,1.2) var(--d) both}.lbc27.open .pz27-p{animation:lbc27spin .7s ease-out calc(var(--d) + .1s) both}@media (prefers-reduced-motion:reduce){.pz27{opacity:1;animation:none!important}.pz27-p{animation:none!important}}body.perf-on .lbc27 .pz27{opacity:1;animation:none}body.perf-on .lbc27 .pz27-p{animation:none}
.bp27 .lb-wrap{text-align:left;max-height:62vh;overflow:auto;overscroll-behavior:contain;padding:12px 5px 5px}
.lbg27{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:5px;margin:0 0 10px;border-radius:14px;background:#081120;border:1px solid #2a3c62;animation:lbg27in .28s ease-out both}.lbg27 button{all:unset;box-sizing:border-box;cursor:pointer;display:grid;gap:1px;justify-items:center;text-align:center;min-height:48px;align-content:center;padding:6px 8px;border-radius:10px;color:#c8d4ea}.lbg27 button b{font:800 14px var(--font-display)}.lbg27 button small{font-size:11px;color:#8fa2c4}.lbg27 button.on{background:linear-gradient(120deg,#3a2c08,#14203a);box-shadow:inset 0 0 0 1px #ffd23f88;color:#ffe9a8}.lbg27 button:focus-visible{outline:2px solid #ffd23f}.lbg27-f{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;margin-top:10px}@keyframes lbg27in{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){.lbg27{animation:none}}body.perf-on .lbg27{animation:none}`; document.head.appendChild(st); }
  if (V.leaders && !V.leaders.__f27) { const baseLb = V.leaders; V.leaders = (...a) => { const h0 = baseLb(...a); if (typeof h0 !== 'string') return h0; try {
    const h = h0;
    return h.replace('data-k="raid">Raid damage</button>', 'data-k="raid"><span class="l27">Raid damage</span><span class="s27">Raid</span></button>').replace(/<div class="hv-rw">([\s\S]*?)<\/div><\/div>/, (blk) => blk.replace(/<small>([^<]*)<\/small>/g, (m, t) => `<span class="rw27">${t.split(' · ').map((x) => `<i>${x}</i>`).join('')}</span>`)); } catch (e) { return h; } }; V.leaders.__f27 = true; }
  // Leagues: one card per league, the reward as chips, the three divisions in a row underneath.
  if (V.leagues && !V.leagues.__f27) { const baseLg = V.leagues; V.leagues = (...a) => { const h = baseLg(...a); if (typeof h !== 'string') return h; try {
    return h.replace(/<small class="r">([^<]*)<\/small>/g, (m, t) => { const x = t.replace(/^League reward:\s*/, ''); const parts = x === t ? [x] : x.split(/\s\+\s|\s&amp;\s/); return `<small class="r lg27r">${x === t ? `<i>${x}</i>` : `<em>League reward</em>${parts.map((y) => `<i>${y}</i>`).join('')}`}</small>`; })
      .replace(/(<div class="g-m[^"]*">[\s\S]*?<b>[^<]*<\/b>)<small>([^<]*)<\/small>/g, (m, pre, t) => `${pre}<span class="rw27">${t.split(' · ').map((y) => `<i>${y}</i>`).join('')}</span>`); } catch (e) { return h; } }; V.leagues.__f27 = true; }
  if (V.leagues && !V.leagues.__r27) { const lgA = V.leagues; V.leagues = (...a) => { const h = lgA(...a); try { return lgRings(h); } catch (e) { return h; } }; V.leagues.__r27 = true; }
  // Leagues: a ring round every division that fills as you climb through it, and a bar per league.
  const LGC = { bronze: '#d8935a', silver: '#d8e2ec', gold: '#ffd23f', kyber: '#5ad0ff', legend: '#c86aff' };
  const lgRings = (html) => { const D2 = HN.DIVS || []; if (!D2.length || html.indexOf('hn-rung') < 0) return html; const h0 = S(); const r = h0.rating | 0; const best = Math.max(h0.best | 0, r);
    const prog = (d, i) => { const nx = D2[i + 1]; if (!nx) return best >= d.min ? 1 : 0; if (best >= nx.min) return 1; if (r < d.min && best < d.min) return 0; const v = Math.max(r, d.min); return Math.max(0.04, Math.min(1, (v - d.min) / (nx.min - d.min))); };
    const box = parse27(html);
    box.querySelectorAll('.hn-rung').forEach((rung) => { let lg = ''; const bt = rung.querySelector('b[class^="lg-"]'); if (bt) lg = bt.className.replace(/^lg-/, '').split(' ')[0]; const col = LGC[lg] || '#5fd8ff'; rung.style.setProperty('--lc', col); rung.classList.add('rg27-rung');
      let done = 0; let tot = 0;
      rung.querySelectorAll('.bdg[data-rk26]').forEach((b) => { const i = D2.findIndex((d) => d.key === b.dataset.rk26); if (i < 0) return; const p = prog(D2[i], i); tot += 1; done += p; const c = 2 * Math.PI * 44;
        b.classList.add('rg27'); if (p >= 1) b.classList.add('rg27-full'); b.insertAdjacentHTML('beforeend', `<svg class="rg27-s" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" class="t"/><circle cx="50" cy="50" r="44" class="p" stroke-dasharray="${(c * p).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 50 50)"/></svg>`); });
      const pc = tot ? Math.round((done / tot) * 100) : 0; const head = rung.querySelector('b[class^="lg-"]'); if (head) head.insertAdjacentHTML('afterend', `<div class="rg27-bar" role="img" aria-label="${pc}% of this league"><i style="width:${pc}%"></i><span>${pc}%</span></div>`); });
    return out27(box); };
  // Databank: how many HoloNet cards you have, as a bar.
  const dbHead = () => { try { const ids = HN.HN_IDS || []; const own = ids.filter((id) => HN.owns && HN.owns(id)).length; const pc = ids.length ? Math.round((own / ids.length) * 100) : 0; return `<div class="db27"><div><b>${own} of ${ids.length}</b><small>HoloNet cards collected</small></div><div class="v27-bar"><i style="width:${pc}%"></i><span>${pc}%</span></div></div>`; } catch (e) { return ''; } };
  if (V.forge && !V.forge.__f27) { const baseForge = V.forge; V.forge = (...a) => { const h = baseForge(...a); try { return forgeView(h); } catch (e) { return h; } }; V.forge.__f27 = true; }
  document.addEventListener('click', async (e) => { const b = e.target.closest && e.target.closest('[data-fg27],[data-fg27c]'); if (!b) return;
    if (b.dataset.fg27) { forgeTab = b.dataset.fg27; HN.ui.go('forge'); return; }
    const i = +b.dataset.fg27c; const h = S(); const fp = h.freePucks || []; const tier = fp[i]; if (!tier || !HN.capture27) return; b.disabled = true; fp.splice(i, 1); h.freePucks = fp; HN.save();
    try { await HN.capture27(tier, b.dataset.t); } catch (er) { /* */ } HN.ui.go('forge'); });
  // The collection from the Forge: Back (top) returns to the Forge; the extra button at the bottom goes.
  if (V.databank && !V.databank.__f27) { const baseDb = V.databank; V.databank = (p, ...a) => { const from = p && p.from; let h = baseDb(p, ...a); if (typeof h === 'string' && h.indexOf('class="hn-vault"') >= 0) h = h.replace('<div class="hn-vault">', `${dbHead()}<div class="hn-vault">`); if (from !== 'forge') return h; try { const box = document.createElement('div'); box.innerHTML = h; const bk = box.querySelector('.hn-back'); if (bk) { bk.removeAttribute('data-hn'); bk.dataset.hn = 'forgeback'; bk.textContent = "‹ Varka's Forge"; } box.querySelectorAll('[data-hn="forgeback"].hn-btn').forEach((x) => x.remove()); return out27(box); } catch (e) { return h; } }; V.databank.__f27 = true; }
  { const st = document.createElement('style'); st.textContent = `.view.hn .hn-forge-top{border-radius:18px;border:1px solid rgba(255,154,60,.45);background:radial-gradient(120% 100% at 0 0,rgba(255,154,60,.16),transparent 60%),linear-gradient(160deg,#1a120c,#0a0706);box-shadow:0 14px 30px -22px #ff9a3c}
@media (max-width:640px){.view.hn .hn-forge-top .varka{max-width:170px!important}}.fg27-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.fg27-chips span{padding:4px 10px;border-radius:999px;background:rgba(255,154,60,.12);border:1px solid rgba(255,154,60,.4);font-size:12px;color:#ffe0c0}.fg27-chips b{color:#ffcf8a;margin-right:4px}
.fg27-tabs{margin:12px 0}.fg27-tabs.three{grid-template-columns:repeat(3,minmax(0,1fr))!important}.fg27-tabs .new{animation:fg27in .7s cubic-bezier(.2,1.4,.4,1) both}@keyframes fg27in{0%{transform:translateX(40px) scale(.9);opacity:0}100%{transform:none;opacity:1}}@media (max-width:520px){.fg27-tabs small{display:none}}.fg27-free{margin-bottom:6px}.fg27-tabs button.on{--gc:#ff9a3c}.fg27-claim{display:grid;gap:10px}.fg27-empty{display:grid;gap:4px;padding:16px;border-radius:16px;text-align:center;border:1px dashed rgba(255,154,60,.45);background:rgba(255,154,60,.05)}.fg27-empty span{color:#c8b8a8;font-size:13px}
.view.hn .hn-free{border-radius:16px;border:1px solid #ffd23f;background:linear-gradient(120deg,rgba(255,210,63,.18),#120e06);box-shadow:0 0 22px -10px #ffd23f}
.view.hn .hn-puck{border-radius:16px;transition:transform .15s,box-shadow .2s}.view.hn .hn-puck:hover{transform:translateY(-3px);box-shadow:0 14px 26px -14px var(--pc)}
.view.hn .hn-raid-hero{border-radius:18px;border:1px solid rgba(95,216,255,.4);background:radial-gradient(120% 100% at 50% 0,rgba(95,216,255,.14),transparent 60%),linear-gradient(160deg,#0c1a2e,#070e1a);box-shadow:0 14px 30px -20px #5fd8ff;overflow:hidden}
.view.hn .hn-raid-hero h2,.view.hn .hn-raid-hero h3{letter-spacing:.05em}.view.hn .hn-raid-hero li,.view.hn .hn-raid-hero .mech{border-radius:12px}
.view.hn .lb-wrap .hn-board>div,.view.hn .hn-board>div{border:1px solid #1e2c48;background:linear-gradient(90deg,rgba(95,216,255,.05),transparent);margin-bottom:4px;padding:6px 10px}.view.hn .hn-board>div.me{border-color:#5fd8ff;box-shadow:0 0 12px -6px #5fd8ff}
.view.hn .hn-board>div:nth-child(1){border-color:rgba(255,210,63,.6)}.view.hn .hn-board>div:nth-child(2){border-color:rgba(214,221,232,.5)}.view.hn .hn-board>div:nth-child(3){border-color:rgba(224,154,90,.55)}
.view.hn .hn-ladder>*{border-radius:16px;transition:transform .15s,box-shadow .2s}.view.hn .hn-ladder>*:hover{transform:translateY(-2px)}
.view.hn .hn-vault>*{transition:transform .15s,box-shadow .2s}.view.hn .hn-vault>*:hover{transform:translateY(-3px);box-shadow:0 14px 26px -16px #b8a8ff}
.modal-backdrop .hn-result{border-radius:18px}`; document.head.appendChild(st); }
  // ---------- 2.7: pop-ups wear the guild's colours ----------
  new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) { if (n.nodeType !== 1 || !n.classList || !n.classList.contains('modal-backdrop')) continue; if (!(root.App && root.App.current === 'holonet')) continue; const gid = SO.myGuildId(); const v = (root.App.params || {}).view; const inGuild = gid && ['guild', 'gchat', 'graid'].includes(v);
    const r = n.querySelector('.hn-result'); if (!r || r.style.getPropertyValue('--gc')) continue; const c = inGuild ? gOf(gid).color : '#5fd8ff'; if (/^#[0-9a-f]{3,8}$/i.test(c || '')) { r.style.setProperty('--gc', c); r.classList.add('gc27'); } } }).observe(document.getElementById('modal-root') || document.body, { childList: true });
  // ---------- 2.7: polls, single or multiple answers, with a proper card ----------
  const pollKey = (uid, ts) => `${uid}_${ts}`;
  const myVotes = (key) => { const mine = SO.G.chat.find((c) => c.uid === Net.me); const v = mine && mine.pv ? mine.pv[key] : undefined; return Array.isArray(v) ? v : typeof v === 'number' ? [v] : []; };
  const tally = (gid, l, n) => { const key = pollKey(l.uid, l.ts); const counts = Array(n).fill(0); let voters = 0;
    SO.G.chat.forEach((c) => { const v = c.pv && c.pv[key]; const arr = Array.isArray(v) ? v : typeof v === 'number' ? [v] : []; const ok = arr.filter((i) => i >= 0 && i < n); if (ok.length) { voters++; ok.forEach((i) => { counts[i]++; }); } });
    // Pilots vote for a reason (js/mind27.js); the plain draw below is only there if that file didn't load.
    if (HN.mind27 && l.t && Array.isArray(l.p)) { try { HN.mind27.votes(gid, l).forEach(([, a]) => { const ok = a.filter((i) => i >= 0 && i < n); if (ok.length) { voters++; ok.forEach((i) => { counts[i]++; }); } }); return { counts, voters, mine: myVotes(key) }; } catch (e) { /* the draw below */ } }
    const crew = npcG(gid) ? SO.membersOf(gid).filter((u) => /^npc:/.test(String(u))) : crewOf(gid); const now = Date.now(); crew.forEach((u) => { const r = rng27(h27(`${u}:${l.ts}:poll`)); if (r() > 0.7 || now < l.ts + 30000 + r() * 540000) return; const picks = [Math.floor(r() * n)]; if (l.pm && r() < 0.4) picks.push(Math.floor(r() * n)); voters++; [...new Set(picks)].forEach((i) => { counts[i]++; }); });
    return { counts, voters, mine: myVotes(key) }; };
  HN.poll27 = { tally };
  const vote27 = async (uid, ts, i, multi) => { const gid = S().guild; if (!gid || !Net.ready) return; const mine = SO.G.chat.find((c) => c.uid === Net.me); const pv = { ...((mine && mine.g === gid && mine.pv) || {}) }; const key = pollKey(uid, ts);
    let cur = myVotes(key); if (multi) cur = cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i].sort(); else cur = cur.length === 1 && cur[0] === i ? [] : [i];
    if (cur.length) pv[key] = multi ? cur : cur[0]; else delete pv[key];
    const keep = Object.keys(pv).sort((a, b) => +b.split('_').pop() - +a.split('_').pop()).slice(0, 20); const out = {}; for (const k of keep) out[k] = pv[k];
    const msgs = (mine && mine.g === gid && mine.msgs) || []; if (mine) mine.pv = out; else SO.G.chat.push({ uid: Net.me, g: gid, msgs, rx: {}, pv: out }); SO.rerender();
    try { await Net.db.doc(`gchat/${Net.me}`).set({ g: gid, msgs, rx: (mine && mine.rx) || {}, pv: out }); } catch (e) { toast('Vote not sent.'); } };
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-pl27v]'); if (!b) return; vote27(b.dataset.u, +b.dataset.ts, +b.dataset.pl27v, b.dataset.m === '1'); });
  const pollView = (body, gid) => { try { const lines = SO.chatLines(gid).filter((l) => Array.isArray(l.p) && l.p.length >= 2);
    body.querySelectorAll('.g-chat .msg.poll').forEach((node) => { const btn = node.querySelector('[data-hn="gvote"]'); if (!btn) return; const l = lines.find((x) => String(x.uid) === btn.dataset.u && String(x.ts) === btn.dataset.ts); if (!l) return;
      const opts = l.p.slice(0, 6).map((o) => (SO.SAFE.clean ? SO.SAFE.clean(String(o).slice(0, 40)).text : String(o).slice(0, 40))); const T = tally(gid, l, opts.length); const tot = Math.max(1, T.counts.reduce((a, x) => a + x, 0)); const top = Math.max(...T.counts);
      node.className = 'msg pl27m'; node.innerHTML = `<div class="pl27"><span class="pr27-ey">📊 Poll${l.pm ? ' · pick as many as you like' : ' · one answer'}</span><b class="pl27-q">${esc(l.t)}</b><div class="pl27-o">${opts.map((o, i) => { const pct = Math.round((T.counts[i] / tot) * 100); const mine = T.mine.includes(i);
        return `<button type="button" class="${mine ? 'mine' : ''} ${T.counts[i] && T.counts[i] === top ? 'lead' : ''}" data-pl27v="${i}" data-u="${esc(String(l.uid))}" data-ts="${l.ts}" data-m="${l.pm ? 1 : 0}"><i style="width:${pct}%"></i><span>${l.pm ? `<em class="bx">${mine ? '☑' : '☐'}</em>` : `<em class="bx">${mine ? '◉' : '○'}</em>`}${esc(o)}</span><b>${pct}%</b></button>`; }).join('')}</div>
        <span class="pr27-by">${T.voters} vote${T.voters === 1 ? '' : 's'} · asked by ${esc(Net.name(l.uid))}${l.pb && crewOf(gid).includes(l.pb) ? ` with ${esc(Net.name(l.pb))}` : ''} · ${esc(SO.ago(l.ts))}</span></div>`; }); } catch (e) { /* */ } };
  if (CL.gpoll && !CL.gpoll.__27) { const basePoll = CL.gpoll; CL.gpoll = (...a) => { const gid = SO.myGuildId(); if (!gid || /^npc_/.test(gid)) return basePoll(...a); if (!(SO.canTools(Net.me, gid) || HN.permX(Net.me, gid, 'poll'))) return;
      let q = ''; let opts = ['', '']; let multi = false;
      const body = () => `<div class="pq27-h"><p class="eyebrow" style="margin:0">📊 New poll</p><h3 style="margin:2px 0 0">Ask the guild</h3></div><label class="pf-lbl pq27-q">Question<input class="pf-in" data-pq27 maxlength="100" value="${esc(q)}" placeholder="Which raid front first?"></label>
        <p class="eyebrow ev27-l">Answers</p><div class="pq27-os">${opts.map((o, i) => `<div class="pq27-o"><input class="pf-in" data-po27="${i}" maxlength="40" value="${esc(o)}" placeholder="Answer ${i + 1}">${opts.length > 2 ? `<button type="button" class="hn-btn ghost" data-px27="${i}" aria-label="Remove answer">✕</button>` : ''}</div>`).join('')}</div>${opts.length < 6 ? '<button type="button" class="hn-btn ghost pq27-add" data-pa27>+ Add an answer</button>' : ''}
        <p class="eyebrow ev27-l">Voting</p><div class="pq27-v"><button type="button" class="${!multi ? 'on' : ''}" data-pm27x="0"><i>☝</i><b>One answer</b><small>Each pilot picks one</small></button><button type="button" class="${multi ? 'on' : ''}" data-pm27x="1"><i>✔✔</i><b>Many answers</b><small>Pick as many as they like</small></button></div>
        <div class="modal-actions"><button type="button" class="btn btn-primary" data-pg27>Post poll</button><button type="button" class="btn" data-close>Cancel</button></div>`;
      const m = UI.openModal(`<div class="hn-result pq27" data-noswipe data-pq27b>${body()}</div>`, { small: true }); const redraw = () => { m.root.querySelector('[data-pq27b]').innerHTML = body(); };
      m.root.addEventListener('input', (e) => { if (e.target.matches('[data-pq27]')) q = e.target.value; if (e.target.matches('[data-po27]')) opts[+e.target.dataset.po27] = e.target.value; });
      m.root.addEventListener('click', (e) => { if (e.target.closest('[data-pa27]')) { opts.push(''); return redraw(); } const x = e.target.closest('[data-px27]'); if (x) { opts.splice(+x.dataset.px27, 1); return redraw(); } const mm = e.target.closest('[data-pm27x]'); if (mm) { multi = mm.dataset.pm27x === '1'; return redraw(); }
        if (!e.target.closest('[data-pg27]')) return; const qq = SO.cleanText(q, 100); const oo = opts.map((o) => SO.cleanText(o, 40)).filter(Boolean); if (qq.length < 3) return toast('Ask a question first.'); if (oo.length < 2) return toast('Give at least two answers.');
        if (!SO.SAFE.ok(qq) || oo.some((o) => !SO.SAFE.ok(o))) return toast('Keep it friendly: change the question or an answer.'); m.close(); SO.sayLine(qq, false, false, oo, multi ? { pm: 1 } : null).then(() => setTimeout(() => SO.rerender(), 300)); }); }; CL.gpoll.__27 = true; }
  // ---------- 2.7: announcements get their own big card in chat ----------
  const annView = (body, gid) => { try { const lines = SO.chatLines(gid).filter((l) => l.a && !l.gx && !l.pr && !l.rc);
    lines.forEach((l) => { const btn = body.querySelector(`[data-hn="grx"][data-u="${CSS.escape(String(l.uid))}"][data-ts="${l.ts}"]`); const m = btn && btn.closest('.msg'); if (!m) return; const p = m.querySelector(':scope > p'); if (!p) return; const keep = p.querySelector('.g-rx');
      m.classList.add('pr27m'); p.className = 'an27'; p.innerHTML = `<span class="pr27-ey">📣 Announcement</span><b class="an27-t">${esc(l.t)}</b><span class="pr27-by">${esc(Net.name(l.uid))} · ${esc(rankName(gid, l.uid))} · ${esc(SO.ago(l.ts))} · pinned on the Overview</span>`; if (keep) { keep.classList.add('rx27u'); m.appendChild(keep); } }); } catch (e) { /* */ } };
  if (V.capturedBody && !V.capturedBody.__27) { const baseCap = V.capturedBody; V.capturedBody = (...a) => { const h = baseCap(...a); try { return h.replace(/<header>(<span[^>]*>[^<]*<\/span>)<span>(\d+)\/(\d+)/g, (m0, nm, got, tot) => `<header class="cap27h">${nm}<span>${got}/${tot}`).replace(/(<header class="cap27h">[\s\S]*?<\/header>)/g, (m0) => { const mm = /<span>(\d+)\/(\d+)/.exec(m0); const pct = mm ? Math.round((+mm[1] / Math.max(1, +mm[2])) * 100) : 0; return `${m0}<i class="cap27"><b style="width:${pct}%"></b></i>`; }); } catch (e) { return h; } }; V.capturedBody.__27 = true; }
  // ---------- 2.7: Find a pilot suggests as you type ----------
  // Matches from pilots the HoloNet already knows (boards, your guild, online) and from the callsign list, newest
  // searches first when the box is empty, and a few top pilots to tap.
  const fpKey = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const fpRecent = () => { try { return JSON.parse(localStorage.getItem('swcg-fp27') || '[]'); } catch (e) { return []; } };
  const fpRemember = (uid) => { try { const r = [uid].concat(fpRecent().filter((x) => x !== uid)).slice(0, 6); localStorage.setItem('swcg-fp27', JSON.stringify(r)); } catch (e) { /* */ } };
  const fpRow = (uid) => { let p = null; try { p = HN.prof(uid); } catch (e) { p = null; } if (!p) return ''; const d = HN.divOf ? HN.divOf(p.rating || 0) : { name: '' }; return `<div class="fp27-w"><button type="button" class="fp27-r" data-fp27="${esc(uid)}">${SO.avatar(p)}<span><b>${esc(String(Net.name(uid) || p.tag || '').replace(/\s*\(you\)$/, ''))}</b><small>${esc(d.name || '')} · ${fmt(p.rating || 0)}${p.guild && SO.gmap.get(p.guild) ? ` · [${esc(SO.gmap.get(p.guild).tag)}]` : ''}</small></span></button><span data-ivu="${esc(uid)}"></span></div>`; };
  const fpLocal = (q) => { const k = fpKey(q); if (!k) return []; const seen = new Set(); const out = []; (Net.arena || []).forEach((a) => { if (a && a.uid && a.uid !== Net.me && fpKey(a.tag).includes(k) && !seen.has(a.uid)) { seen.add(a.uid); out.push({ uid: a.uid, s: fpKey(a.tag).startsWith(k) ? 0 : 1, r: a.rating || 0 }); } });
    const real = out.sort((a, b) => a.s - b.s || b.r - a.r).slice(0, 8).map((x) => x.uid);
    let bots = []; try { bots = HN.pilotSearch ? HN.pilotSearch(q, 12) : []; } catch (e) { bots = []; }
    const all = real.concat(bots.filter((u) => !real.includes(u))); const kk = fpKey(q); const nm = (u) => fpKey(Net.name(u) || '');
    return all.map((u, i) => ({ u, i, s: nm(u).startsWith(kk) ? 0 : 1 })).sort((a, b) => a.s - b.s || a.i - b.i).slice(0, 12).map((x) => x.u); };
  let fpT = 0;
  const fpEnhance = (root2) => { const fp = root2.querySelector('.fp'); if (!fp || fp.__27) return; fp.__27 = true; fp.classList.add('fp27'); const inp = fp.querySelector('[data-q]'); if (!inp) return;
    inp.insertAdjacentHTML('afterend', ''); fp.querySelector('.fp-row').insertAdjacentHTML('afterend', '<div class="fp27-list" data-fp27l></div>'); const list = fp.querySelector('[data-fp27l]'); new MutationObserver(() => HN.ivFill(list)).observe(list, { childList: true });
    const idle = () => { const rec = fpRecent().map(fpRow).filter(Boolean); const top = (Net.arena || []).filter((a) => a && a.uid && a.uid !== Net.me).sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 4).map((a) => fpRow(a.uid)).filter(Boolean);
      list.innerHTML = `${rec.length ? `<p class="eyebrow">Recent</p>${rec.join('')}` : ''}${top.length ? `<p class="eyebrow">Top pilots</p>${top.join('')}` : ''}`; };
    idle();
    if (root.Find27) root.Find27.ghostify(inp, () => [...list.querySelectorAll('.fp27-r b')].map((b) => b.textContent));
    inp.addEventListener('input', () => { const q = inp.value; if (!fpKey(q)) return idle(); const loc = fpLocal(q); list.innerHTML = loc.map(fpRow).join('') || '<p class="muted small">Searching…</p>';
      clearTimeout(fpT); fpT = setTimeout(async () => { const k = fpKey(q); if (k.length < 2 || !Net.db) return; try { const fsx = root.firebase && root.firebase.firestore; const idf = fsx && fsx.FieldPath ? fsx.FieldPath.documentId() : '__name__'; const snap = await Net.db.collection('names').where(idf, '>=', k).where(idf, '<=', `${k}`).limit(8).get();
        const ids = snap.docs.map((d) => (d.data() || {}).uid).filter((u) => u && u !== Net.me && !loc.includes(u)); for (const u of ids.slice(0, 6)) { if (!Net.rows || Net.rows.get(u)) continue; try { const a = await Net.db.doc(`arena/${u}`).get(); if (a.exists) { Net.rows.set(u, { ...a.data(), uid: u }); } } catch (e) { /* */ } }
        if (fpKey(inp.value) !== k) return; const more = ids.map(fpRow).filter(Boolean); list.innerHTML = loc.map(fpRow).join('') + more.join('') || `<p class="muted small">No pilot starts with "${esc(q)}".</p>`; } catch (e) { if (!loc.length) list.innerHTML = '<p class="muted small">No matches yet. Press Search for the exact callsign.</p>'; } }, 300); });
    fp.addEventListener('click', (e) => { const b = e.target.closest('[data-fp27]'); if (!b) return; const uid = b.dataset.fp27; fpRemember(uid); const bd = fp.closest('.modal-backdrop'); if (bd) bd.remove(); const x = document.createElement('button'); x.dataset.uid = uid; CL.prof(x); }); };
  new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && n.classList && n.classList.contains('modal-backdrop') && n.querySelector('.fp')) fpEnhance(n); }).observe(document.getElementById('modal-root') || document.body, { childList: true });
  { const st = document.createElement('style'); st.textContent = `.fp.fp27{display:grid;gap:8px}.fp27-list{display:grid;gap:4px;max-height:min(46vh,360px);overflow:auto}.fp27-list .eyebrow{margin:6px 0 2px}.fp27-w{display:flex;align-items:center;gap:8px}.fp27-w>.fp27-r{flex:1;min-width:0}.iv27-b{min-height:44px;padding:0 14px;border-radius:12px;border:1px solid #ffd23f;background:rgba(255,210,63,.14);color:#ffe9a8;font:700 13px var(--font-display);white-space:nowrap;cursor:pointer}.iv27-b:hover{background:rgba(255,210,63,.28)}.iv27-b:disabled{opacity:.6;cursor:default;border-color:#3a4c6e;color:#9fb3cc}.fp27-r{display:flex;align-items:center;gap:10px;min-height:48px;padding:6px 10px;border-radius:12px;border:1px solid #1e2c48;background:linear-gradient(90deg,rgba(95,216,255,.06),#08111e);color:#eef3ff;font:inherit;text-align:left;cursor:pointer;transition:border-color .15s,transform .12s}.fp27-r:hover{border-color:#5fd8ff;transform:translateY(-1px)}.fp27-r .pf-av{width:34px;height:34px;flex:none}.fp27-r span{display:grid;min-width:0}.fp27-r b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fp27-r small{color:#9fb3cc;font-size:11.5px}
.cap27{display:block;height:6px;margin:6px 0 8px;border-radius:999px;background:#050b14;overflow:hidden}.cap27 b{display:block;height:100%;background:linear-gradient(90deg,#b8a8ff,#5fd8ff)}.view.hn .hn-cap-row{border-radius:16px;border:1px solid #1e2c48;background:linear-gradient(160deg,#0c1a2e,#070e1a);padding:10px 12px}.view.hn .hn-cap-row header{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}.view.hn .hn-cap{border-radius:12px;transition:transform .15s}.view.hn .hn-cap:hover{transform:translateY(-2px)}`; document.head.appendChild(st); }
  // ---- Vault: the level-up goal everyone can see, and coloured donate buttons with a custom amount ----
  const vaultView = (body, gid) => { try {
    const L = SO.guildLevel(gid); const bank = SO.bankOf(gid); const box = body.querySelector('.g-lvup');
    if (box) { const lead = canMine('vault', gid); const cost = L.cost | 0; const pct = cost ? Math.min(100, (bank / cost) * 100) : 100; const ready = cost && bank >= cost;
      box.outerHTML = `<div class="v27-goal ${ready ? 'ready' : ''} ${cost ? '' : 'max'}"><div class="v27-top"><span class="v27-lv"><small>Level</small><b>${L.lv}</b></span><div class="v27-txt"><p class="eyebrow">${cost ? `Level-up goal · level ${L.lv + 1}` : 'Top level reached'}</p><b class="v27-num">${cost ? `${fmt(bank)} <small>/ ${fmt(cost)} Beskar</small>` : `${fmt(bank)} <small>Beskar in the Vault</small>`}</b></div></div>
        ${cost ? `<div class="v27-bar"><i style="width:${pct}%"></i><span>${Math.floor(pct)}%</span></div>` : ''}
        <p class="v27-st">${!cost ? 'Your guild is at the top level. Spend the Vault on upgrades below.' : ready ? (lead ? 'Goal reached! Level the guild up now.' : 'Goal reached! The leader or co-leader can level the guild up now.') : `${fmt(cost - bank)} Beskar to go. Every donation counts.`}</p>
        ${cost && lead ? `<button type="button" class="hn-btn ${ready ? 'gold v27-go' : 'ghost'}" data-hn="glvl" ${ready ? '' : 'disabled'}>Level up to ${L.lv + 1}</button>` : ''}</div>`; }
    const pms = body.querySelector('.g-ms'); if (pms && pms.querySelector('[data-hn="gperk"], .g-m')) { pms.className = 'pk27s'; pms.innerHTML = perkCards(gid); }
    const don = body.querySelector('.hv-don'); if (don) { const have = S().beskar | 0;
      don.className = 'v27-don'; don.innerHTML = `${[[100, 'd1'], [500, 'd2'], [1000, 'd3']].map(([n, c]) => `<button type="button" class="v27-d ${c}" data-hn="gdon" data-n="${n}" ${have >= n ? '' : 'disabled'}><small>Donate</small><b>${fmt(n)}</b></button>`).join('')}<button type="button" class="v27-d d4" data-v27c ${have >= 1 ? '' : 'disabled'}><small>Donate</small><b>Custom</b></button>`; }
  } catch (e) { /* */ } };
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-v27c]'); if (!b) return; const have = S().beskar | 0;
    const m = UI.openModal(`<div class="hn-result" data-noswipe><p class="eyebrow" style="margin:0">Beskar Vault</p><h3 style="margin:2px 0 8px">Donate a custom amount</h3>${root.Num27.box({ max: have, min: 1, val: Math.min(250, have), w: 13, lb: 'Beskar', at: 'data-v27n' })}<p class="muted small" style="margin:6px 0 0">You have ${fmt(have)} Beskar. Donations can't be taken back.</p><div class="modal-actions"><button type="button" class="btn btn-primary" data-v27go>Donate</button><button type="button" class="btn" data-close>Cancel</button></div></div>`, { small: true });
    m.root.querySelector('[data-v27go]').addEventListener('click', () => { const n = root.Num27.val(m.root.querySelector('[data-v27n]')); if (n < 1 || n > (S().beskar | 0)) return toast(`Pick an amount from 1 to ${fmt(S().beskar | 0)}.`); m.close();
      const fake = document.createElement('button'); fake.dataset.n = String(n); Promise.resolve(CL.gdon(fake, () => SO.rerender())).then(() => SO.rerender()); }); });
  { const st = document.createElement('style'); st.textContent = `.h27-page .h27-tabs{background:rgba(5,10,22,.98);box-shadow:0 10px 18px -10px rgba(0,0,0,.9);backdrop-filter:none}
.h27-herow{position:relative}.h27-menu{position:absolute;top:8px;right:8px;z-index:6}.h27-menu summary{list-style:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:rgba(2,6,14,.72);border:1px solid var(--gc);color:#fff;font-size:22px;line-height:1;cursor:pointer}.h27-menu summary::-webkit-details-marker{display:none}.h27-menu[open] summary{background:var(--gc);color:#05080e}
.h27-menu-list{position:absolute;right:0;top:46px;display:grid;gap:4px;min-width:180px;padding:6px;border-radius:12px;background:#08121e;border:1px solid var(--gc);box-shadow:0 12px 30px rgba(0,0,0,.6)}.h27-menu-list button{min-height:42px;text-align:left;padding:8px 12px;border:0;border-radius:8px;background:transparent;color:#eef3ff;font:inherit;font-weight:700;cursor:pointer}.h27-menu-list button:hover{background:color-mix(in srgb,var(--gc) 16%,transparent)}.h27-menu-list .danger{color:#ff8a8a}
.h27-page .h27-body .hn-sec{background:radial-gradient(120% 140% at 0 0,color-mix(in srgb,var(--gc) 14%,transparent),transparent 60%),linear-gradient(160deg,#0c1a2e,#070e1a);border:1px solid color-mix(in srgb,var(--gc) 32%,#1e2c48);border-radius:16px;padding:14px 16px;box-shadow:0 12px 26px -18px color-mix(in srgb,var(--gc) 70%,transparent);margin:0 0 12px}
.h27-page .h27-body .hn-sec>h3{display:flex;align-items:center;gap:8px;margin:0 0 10px;font-family:var(--font-display);letter-spacing:.12em;font-size:13px;text-transform:uppercase}.h27-page .h27-body .hn-sec>h3::before{content:'';flex:none;width:4px;height:16px;border-radius:2px;background:var(--gc);box-shadow:0 0 8px var(--gc)}
.h27-page .g-ms{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}.h27-page .g-m{background:linear-gradient(160deg,#10223a,#08111e);border:1px solid #233658;border-radius:14px;padding:12px;transition:transform .12s,border-color .15s}.h27-page .g-m.ok{border-color:var(--gc);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--gc) 40%,transparent),0 0 16px -6px var(--gc)}.h27-page .g-m:hover{transform:translateY(-1px)}
.h27-page .g-list{display:grid;gap:6px}.h27-page .g-row{background:linear-gradient(90deg,color-mix(in srgb,var(--gc) 10%,#0a1426),#08101c);border:1px solid #1e2c48;border-radius:12px;transition:transform .12s,border-color .15s,box-shadow .15s}.h27-page .g-row:hover{border-color:color-mix(in srgb,var(--gc) 70%,#1e2c48);transform:translateY(-1px)}.h27-page .g-row.me{border-color:var(--gc);box-shadow:0 0 14px -6px var(--gc)}
.h27-page .g-front{border-radius:16px;border:1px solid color-mix(in srgb,var(--gc) 35%,#1e2c48);background:linear-gradient(160deg,#0c1a2e,#070e1a);overflow:hidden;box-shadow:0 14px 30px -20px color-mix(in srgb,var(--gc) 80%,transparent)}.h27-page .g-raidline{border-radius:14px}.h27-page .h27-body .hn-hp{border-radius:999px;overflow:hidden}
.h27-page .h27-stats div{background:linear-gradient(160deg,color-mix(in srgb,var(--gc) 14%,#0c1a2e),#08111e);border-color:color-mix(in srgb,var(--gc) 35%,#22365a);border-radius:12px}.h27-page .h27-stats b{font-size:17px}
.h27-aboutc{margin:12px 0 4px;padding:12px 14px 12px 16px;border-radius:14px;background:linear-gradient(135deg,color-mix(in srgb,var(--gc) 20%,#0c1a2e),#08111e);border:1px solid color-mix(in srgb,var(--gc) 45%,transparent);border-left:4px solid var(--gc)}.h27-aboutc span{display:block;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--gc);font-weight:800;margin-bottom:4px}.h27-aboutc p{margin:0;font-size:15.5px;line-height:1.5;color:#f4f8ff}.h27-aboutc.empty p{color:#a9bbd8;font-size:13.5px;font-style:italic}
.h27-page .h27-pinned{border-color:#ffd23f}.h27-page .h27-pinned>h3::before{background:#ffd23f;box-shadow:0 0 8px #ffd23f}.h27-page .hv-annl{padding:8px 10px;border-radius:10px;background:rgba(255,210,63,.07);margin:0 0 6px}
.h27-page form.g-say{position:relative;bottom:auto;margin-top:8px;display:flex!important;flex-wrap:nowrap;gap:8px;align-items:center;padding:6px;border-radius:14px;background:rgba(5,10,22,.96);box-shadow:0 -8px 18px -10px rgba(0,0,0,.9)}.h27-page form.g-say [data-chat]{flex:1 1 auto;min-width:0;width:auto}.h27-page form.g-say button[type=submit]{flex:none;width:auto;min-width:84px}
.h27-tools{flex:none;width:36px;height:36px;padding:0;border-radius:50%;border:1px solid var(--gc);background:transparent;color:var(--gc);font-size:20px;line-height:1;cursor:pointer;display:grid;place-items:center;transition:background .15s,color .15s}.h27-tools[aria-expanded=true]{background:var(--gc);color:#05080e}
.h27-page .g-chat .msg{grid-template-columns:minmax(0,1fr);gap:3px}.h27-page .g-chat .msg>p{justify-self:start;max-width:min(600px,94%)}.h27-page .g-chat .msg.me{justify-items:end}.h27-page .g-chat .msg.me>p{justify-self:end;border-radius:12px 4px 12px 12px}
.h27-tray{position:absolute;right:0;bottom:calc(100% + 6px);z-index:31;display:grid;gap:2px;width:min(340px,100%);box-sizing:border-box;overflow-y:auto;overscroll-behavior:contain;padding:6px;border-radius:12px;background:#08121e;border:1px solid var(--gc);box-shadow:0 10px 28px rgba(0,0,0,.55)}.h27-tray button{display:flex;gap:10px;align-items:center;text-align:left;background:transparent;border:0;border-radius:8px;padding:6px 8px;min-height:44px;line-height:1.3;color:#eef3ff;font:inherit;cursor:pointer}.h27-tray button:hover{background:color-mix(in srgb,var(--gc) 16%,transparent)}.h27-tray i{font-style:normal;font-size:18px}.h27-tray span{flex:1;min-width:0}.h27-tray small{display:block;text-wrap:wrap;color:#9fc4d8;font-size:11.5px}`; document.head.appendChild(st); }
  { const st = document.createElement('style'); st.textContent = `.g-chat .msg.pr27m,.g-chat .msg.rc27m{grid-template-columns:minmax(0,1fr)}.g-chat .msg.pr27m>.pf-chip,.g-chat .msg.rc27m>.pf-chip{display:none}
.g-chat .msg>p.pr27{justify-self:stretch!important;max-width:none!important;position:relative;overflow:hidden;display:grid;justify-items:center;gap:2px;text-align:center;padding:16px 14px 10px;border-radius:16px!important;background:radial-gradient(120% 90% at 50% 0,color-mix(in srgb,var(--rc) 34%,transparent),transparent 70%),linear-gradient(160deg,#101d33,#070d18)!important;border:1px solid var(--rc);box-shadow:0 0 22px -8px var(--rc),inset 0 0 0 1px rgba(255,255,255,.04)}
.pr27::before{content:'';position:absolute;inset:-40% -10%;background:conic-gradient(from 0deg,transparent 0 20deg,color-mix(in srgb,var(--rc) 22%,transparent) 30deg,transparent 40deg 80deg,color-mix(in srgb,var(--rc) 18%,transparent) 90deg,transparent 100deg 140deg,color-mix(in srgb,var(--rc) 22%,transparent) 150deg,transparent 160deg 200deg,color-mix(in srgb,var(--rc) 18%,transparent) 210deg,transparent 220deg 260deg,color-mix(in srgb,var(--rc) 22%,transparent) 270deg,transparent 280deg 320deg,color-mix(in srgb,var(--rc) 18%,transparent) 330deg,transparent 340deg);animation:pr27spin 14s linear infinite;pointer-events:none}
.pr27>*{position:relative}.pr27-ey{font:800 11px/1 var(--font-display);letter-spacing:.22em;text-transform:uppercase;color:var(--rc)}.pr27-nm{font-family:var(--font-display);font-size:clamp(19px,5vw,24px);letter-spacing:.04em;color:#fff;margin-top:4px}.pr27-is{font-size:12px;color:#b8c8de}
.pr27-rk{font-style:normal;font:800 clamp(15px,4.4vw,19px)/1.1 var(--font-display);letter-spacing:.14em;text-transform:uppercase;padding:6px 14px;border-radius:999px;color:#05080e;background:var(--rc);box-shadow:0 0 18px -2px var(--rc);animation:pr27pop .7s cubic-bezier(.2,1.6,.4,1) both}
.pr27-note{margin-top:4px;color:#f0f5ff;font-style:italic}.pr27-by{margin-top:6px;font-size:11px;color:#9fb3cc}.pr27 .g-rx{justify-self:center;margin-top:4px}
@keyframes pr27spin{to{transform:rotate(360deg)}}@keyframes pr27pop{0%{transform:scale(.4);opacity:0}100%{transform:none;opacity:1}}
@media (prefers-reduced-motion:reduce){.pr27::before,.pr27-rk{animation:none}}
.g-chat .msg>p.rc27{justify-self:stretch!important;max-width:none!important;display:grid;justify-items:start;gap:4px;padding:12px 14px;border-radius:14px!important;background:linear-gradient(120deg,rgba(255,90,60,.22),rgba(20,10,14,.9) 60%)!important;border:1px solid #ff6a4a;box-shadow:0 0 18px -8px #ff6a4a}
.rc27p{position:relative;overflow:hidden;padding-right:min(42%,170px)!important;min-height:132px}.rc27p>*:not(.rc27-pic){position:relative;z-index:1}.rc27-pic{position:absolute;top:0;right:0;bottom:0;width:min(44%,180px);z-index:0;-webkit-mask-image:linear-gradient(90deg,transparent,#000 38%);mask-image:linear-gradient(90deg,transparent,#000 38%)}.rc27-pic>svg,.rc27-pic>img{width:100%;height:100%;object-fit:cover;display:block}.rc27-pic svg{preserveAspectRatio:xMidYMid slice}.rc27-ey{font:800 11px/1 var(--font-display);letter-spacing:.2em;text-transform:uppercase;color:#ff8a6a}.rc27-t{font-size:16px;color:#fff}.rc27 .hn-btn{margin-top:4px}
@media (max-width:560px){.h27-page .g-list .g-row{flex-wrap:wrap;row-gap:6px}.h27-page .g-list .g-row>.pf-chip{flex:1 1 calc(100% - 76px);min-width:0}.h27-page .g-list .g-row>.r{order:2}.h27-page .g-list .g-row>.rv27-m,.h27-page .g-list .g-row>.g-mng,.h27-page .g-list .g-row>.rv27-sent{order:3;margin-left:44px}.h27-page .g-list .g-row>.g-mng+.r,.h27-page .g-list .g-row>.rv27-m~.r{margin-left:auto}}.rk27.cr{font-weight:800}.cr27-mt{display:inline-block;margin-left:6px;padding:1px 7px;border-radius:999px;font-size:10.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#05080e;background:var(--rc);vertical-align:1px;white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis;line-height:1.5}
.cr27{margin:0 0 10px;padding:12px;border-radius:14px;border:1px solid color-mix(in srgb,var(--rc) 55%,#1e2c48);background:linear-gradient(160deg,color-mix(in srgb,var(--rc) 10%,#0c1a2e),#08111e);display:grid;gap:6px}
.cr27-top{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}.cr27-tag{font:800 13px/1 var(--font-display);letter-spacing:.14em;padding:6px 12px;border-radius:999px;color:#05080e;background:var(--rc);box-shadow:0 0 14px -4px var(--rc)}
.cr27-pick{display:flex;flex-wrap:wrap;gap:6px}.sy27{font-style:normal;font-family:'Segoe UI Symbol','Noto Sans Symbols 2','Noto Sans Symbols','Apple Symbols',system-ui,sans-serif}.cr27-sy{width:38px;height:38px;border-radius:10px;border:1px solid #2a3c5e;background:#0a1426;color:#e6f2fa;font-size:18px;cursor:pointer}.cr27-sy.on{border-color:var(--rc);box-shadow:0 0 0 2px color-mix(in srgb,var(--rc) 45%,transparent);color:var(--rc)}.cr27-perms{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:4px 10px}.cr27-who{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.cr27-who select{width:auto;max-width:100%}
.s27-sw{display:flex;align-items:center;gap:8px;min-height:36px}.s27-au{display:grid;gap:6px;margin-top:6px}.s27-au.off{opacity:.55}.s27-au label{display:flex;flex-wrap:wrap;align-items:center;gap:6px}.s27-au select{width:auto;max-width:100%}
.pm27-r{display:flex;flex-wrap:wrap;gap:6px}.pm27-r .hn-btn{display:inline-flex;align-items:center;gap:6px}.pm27-r i{width:10px;height:10px;border-radius:50%;flex:none}
.v27-goal{display:grid;gap:8px;margin:10px 0;padding:14px;border-radius:16px;border:1px solid color-mix(in srgb,var(--gc,#5fd8ff) 45%,#1e2c48);background:radial-gradient(100% 120% at 0 0,color-mix(in srgb,var(--gc,#5fd8ff) 16%,transparent),transparent 60%),#0a1424}
.v27-top{display:flex;align-items:center;gap:12px}.v27-lv{display:grid;place-items:center;flex:none;width:62px;height:62px;border-radius:50%;border:2px solid var(--gc,#5fd8ff);background:#06101c;box-shadow:0 0 16px -4px var(--gc,#5fd8ff)}.v27-lv{display:flex!important;flex-direction:column;align-items:center;justify-content:center}.v27-lv small{font-size:9px;line-height:1;letter-spacing:.14em;text-transform:uppercase;color:#9fc4d8}.v27-lv b{font:800 24px/1 var(--font-display);margin-top:3px}
.v27-txt{min-width:0}.v27-txt .eyebrow{margin:0;color:var(--gc,#5fd8ff)}.v27-num{font:800 clamp(20px,5.4vw,28px)/1.1 var(--font-display);color:#fff}.v27-num small{font-size:.55em;color:#9fc4d8;font-weight:700}
.v27-bar{position:relative;height:18px;border-radius:999px;background:#050b14;border:1px solid #22365a;overflow:hidden}.v27-bar i{position:absolute;inset:0 auto 0 0;border-radius:999px;background:linear-gradient(90deg,color-mix(in srgb,var(--gc,#5fd8ff) 60%,#0a2a4a),var(--gc,#5fd8ff));transition:width .8s ease}.v27-bar i::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.35),transparent);animation:v27sh 2.4s linear infinite}.v27-bar span{position:absolute;inset:0;display:grid;place-items:center;font-size:11px;font-weight:800;color:#fff;text-shadow:0 1px 2px #000}
.v27-st{margin:0;font-size:13px;color:#c8d6ea}.v27-goal.ready{border-color:#ffd23f;box-shadow:0 0 26px -8px #ffd23f}.v27-goal.ready .v27-bar i{background:linear-gradient(90deg,#ffb52e,#ffe27a)}.v27-goal.ready .v27-lv{border-color:#ffd23f;box-shadow:0 0 18px -2px #ffd23f}.v27-goal.ready .v27-st{color:#ffe08a;font-weight:700}.v27-go{animation:v27pulse 1.6s ease-in-out infinite}
@keyframes v27sh{from{transform:translateX(-100%)}to{transform:translateX(100%)}}@keyframes v27pulse{50%{box-shadow:0 0 0 6px rgba(255,210,63,.18)}}@media (prefers-reduced-motion:reduce){.v27-bar i::after,.v27-go{animation:none}}
.v27-don{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:4px 0 10px}.v27-d{display:grid;gap:1px;justify-items:center;padding:10px 4px;min-height:58px;border-radius:14px;border:1px solid;cursor:pointer;font:inherit;color:#fff;transition:transform .12s,box-shadow .15s}.v27-d small{font-size:10px;letter-spacing:.12em;text-transform:uppercase;opacity:.85}.v27-d b{font:800 17px/1.1 var(--font-display)}
.v27-d:hover:not(:disabled){transform:translateY(-2px)}.v27-d:disabled{opacity:.4;cursor:not-allowed}.v27-d.d1{background:linear-gradient(160deg,#1a4f8a,#0c2440);border-color:#3a9bff}.v27-d.d2{background:linear-gradient(160deg,#2d6e3e,#0f2a18);border-color:#5fe08a}.v27-d.d3{background:linear-gradient(160deg,#8a5a10,#3a2406);border-color:#ffd23f;color:#ffe9a8}.v27-d.d4{background:linear-gradient(160deg,#4a2f7a,#1a1030);border-color:#b8a8ff}
@media (max-width:420px){.v27-don{grid-template-columns:repeat(2,minmax(0,1fr))}}`; document.head.appendChild(st); }
  { const st = document.createElement('style'); st.textContent = `.g-chat .msg>.g-rx.rx27u{justify-self:center;margin:4px 0 2px}
.rc27-fs{display:grid;grid-template-columns:1fr 1fr;gap:8px}.rc27-f{display:grid;gap:3px;text-align:left;padding:10px;border-radius:12px;border:1px solid #2a3c5e;background:#0a1426;color:#eef3ff;font:inherit;cursor:pointer}.rc27-sw{grid-column:1/-1;min-height:44px;border:0;background:none;color:#8fe8ff;font:600 13px var(--font-body,inherit);text-decoration:underline;text-underline-offset:3px;cursor:pointer}.rc27-w{grid-column:1/-1;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:10px}.rc27-w>i{font-style:normal;font-size:26px;line-height:1}.rc27-w>span{display:grid;gap:3px;min-width:0}.rc27-f small{font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:#9fb3cc}.rc27-f b{font-size:14px}.rc27-f em{font-style:normal;font-size:11.5px;color:#c8d6ea}.rc27-f.on{border-color:#ff6a4a;box-shadow:0 0 0 2px rgba(255,106,74,.35);background:linear-gradient(160deg,rgba(255,90,60,.18),#0a1426)}.rc27-f:disabled{opacity:.45;cursor:not-allowed}.rc27-hp{display:block;height:6px;border-radius:999px;background:#050b14;overflow:hidden}.rc27-hp i{display:block;height:100%;background:linear-gradient(90deg,#ff6a4a,#ffb04a)}.rc27-r{font-size:13px;color:#ffd0c0}
.g-chat .msg>p.gx27{justify-self:stretch!important;max-width:none!important;display:grid;grid-template-columns:minmax(0,1fr)!important;grid-auto-flow:row!important;justify-items:center;gap:3px;text-align:center;padding:16px 14px 10px;border-radius:16px!important;border:1px solid var(--xc,#ffd23f);background:radial-gradient(120% 90% at 50% 0,color-mix(in srgb,var(--xc,#ffd23f) 30%,transparent),transparent 70%),linear-gradient(160deg,#101d33,#070d18)!important;box-shadow:0 0 22px -8px var(--xc,#ffd23f)}
.gx27 .pr27-ey{color:var(--xc,#ffd23f)}.gx27.lvl{--xc:#3ad0ff}.gx27.feat{--xc:#b8a8ff}.gx27.pod.p1{--xc:#ffd23f}.gx27.pod.p2{--xc:#d6dde8}.gx27.pod.p3{--xc:#e09a5a}.gx27.evs{--xc:#5fe08a}.gx27.evw{--xc:#ffd23f}.gx27.duelw{--xc:#ff6a4a}
.gx27-big{font:900 clamp(34px,10vw,52px)/1 var(--font-display);color:#fff;text-shadow:0 0 18px var(--xc,#ffd23f);animation:pr27pop .7s cubic-bezier(.2,1.6,.4,1) both}.gx27 .hn-btn{margin-top:6px}
.ev27{display:grid;gap:8px;margin:0 0 12px;padding:14px;border-radius:16px;border:1px solid #5fe08a;background:radial-gradient(120% 120% at 0 0,rgba(95,224,138,.16),transparent 60%),linear-gradient(160deg,#0c1a2e,#070e1a);box-shadow:0 0 22px -10px #5fe08a}.ev27.done{border-color:#ffd23f;box-shadow:0 0 22px -10px #ffd23f}
.ev27-top{display:flex;gap:12px;align-items:flex-start}.ev27-i{flex:none;display:grid;place-items:center;width:48px;height:48px;border-radius:14px;background:rgba(95,224,138,.14);border:1px solid rgba(95,224,138,.5);font-size:24px}.ev27-top .eyebrow{margin:0;color:#5fe08a}.ev27-how{margin:0;padding:9px 12px;border-radius:12px;background:#060c18cc;border:1px solid #5fe08a55;font-size:14px;line-height:1.4;text-align:left}.ev27-how b{display:block;font:800 11px Oxanium,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#5fe08a;margin-bottom:2px}.ev27-n{display:block;font-family:var(--font-display);font-size:22px;letter-spacing:.04em}.ev27-top small{display:block;color:#c8d6ea;font-size:13px;margin-top:2px}
.ev27-b{list-style:none;margin:0;padding:0;display:grid;gap:4px}.ev27-b li{display:flex;align-items:center;gap:10px;padding:7px 10px;border-radius:10px;background:rgba(8,16,30,.8);border:1px solid #1e2c48}.ev27-b li i{font-style:normal;flex:none;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:12px;background:#1a2a44}.ev27-b li:nth-child(1) i{background:#ffd23f;color:#1a1204}.ev27-b li:nth-child(2) i{background:#d6dde8;color:#111}.ev27-b li:nth-child(3) i{background:#e09a5a;color:#1a0c04}.ev27-b li span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ev27-b li b small{color:#9fb3cc;font-weight:600}.ev27-b li.me{border-color:#5fe08a}.ev27-b li.none{justify-content:center;color:#9fb3cc}
.ev27-act{display:flex;flex-wrap:wrap;gap:8px}.ev27-win{margin:0;font-size:15px}
.ev27-ks{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-bottom:8px}.ev27-k{display:grid;gap:2px;text-align:left;padding:10px;border-radius:12px;border:1px solid #2a3c5e;background:#0a1426;color:#eef3ff;font:inherit;cursor:pointer}.ev27-k i{font-style:normal;font-size:20px}.ev27-k small{font-size:11.5px;color:#9fb3cc}.ev27-k.on{border-color:#5fe08a;box-shadow:0 0 0 2px rgba(95,224,138,.35);background:linear-gradient(160deg,rgba(95,224,138,.14),#0a1426)}
.pk27s{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;align-items:stretch}@media (max-width:820px){.pk27s{grid-template-columns:repeat(2,minmax(0,1fr))}}@media (max-width:460px){.pk27s{grid-template-columns:minmax(0,1fr)}}.pk27{cursor:pointer;outline:none;border-radius:16px}.pk27-in{height:100%}
.pk27-f,.pk27-b{height:100%;box-sizing:border-box;display:grid;align-content:start;gap:4px;padding:10px 12px 12px;border-radius:16px;border:1px solid color-mix(in srgb,var(--pc) 45%,#1e2c48);background:radial-gradient(120% 80% at 50% 0,color-mix(in srgb,var(--pc) 20%,transparent),transparent 70%),linear-gradient(170deg,#0e1c32,#070d18);transition:transform .15s,box-shadow .2s}
.pk27-b{display:none;height:auto!important;min-height:100%}.pk27.pk27fl .pk27-f{display:none}.pk27.pk27fl .pk27-in{height:auto}.pk27.pk27fl .pk27-b{display:grid;animation:pk27flip .4s cubic-bezier(.3,.7,.3,1)}.pk27:not(.pk27fl) .pk27-f.fl{animation:pk27flip .4s cubic-bezier(.3,.7,.3,1)}
@keyframes pk27flip{0%{transform:perspective(700px) rotateY(90deg);opacity:.4}100%{transform:none;opacity:1}}
.pk27:hover .pk27-f,.pk27:focus-visible .pk27-f,.pk27:hover .pk27-b{box-shadow:0 10px 24px -12px var(--pc),0 0 0 1px var(--pc);transform:translateY(-3px)}.pk27.on .pk27-f{border-color:var(--pc)}
.pk27-f svg{width:100%;height:auto;aspect-ratio:12/7;border-radius:10px;background:radial-gradient(circle at 50% 60%,color-mix(in srgb,var(--pc) 22%,#0a1424),#060b16)}.pk27-f b,.pk27-b>b{font-family:var(--font-display);font-size:15px;letter-spacing:.04em;color:#fff}.pk27-f small{color:#c8d6ea;font-size:12px;line-height:1.35}
.pk27-pips{display:flex;align-items:center;gap:5px;margin:2px 0}.pk27-pips i{width:22px;height:6px;border-radius:999px;background:#1e2c48}.pk27-pips i.on{background:var(--pc);box-shadow:0 0 8px var(--pc)}.pk27-pips em{font-style:normal;font-size:11px;color:#9fb3cc;margin-left:4px}
.pk27-max{font-weight:800;color:var(--pc);font-size:13px}.pk27-lock{font-size:11.5px;color:#9fb3cc}.pk27-hint{font-size:10.5px;color:#7f93ad;margin-top:auto;padding-top:4px}.pk27-f .hn-btn{justify-self:start}
.pk27-b>p{margin:0;color:var(--pc);font-weight:800;font-size:13px}.pk27-b ol{list-style:none;margin:4px 0;padding:0;display:grid;gap:6px}.pk27-b li{display:grid;gap:1px;padding:7px 9px;border-radius:10px;background:rgba(8,16,30,.85);border:1px solid #1e2c48}.pk27-b li i{font-style:normal;font-size:10.5px;font-weight:800;letter-spacing:.1em;color:#9fb3cc}.pk27-b li span{font-size:12.5px}.pk27-b li small{font-size:10.5px;color:#7f93ad}.pk27-b li.got{border-color:color-mix(in srgb,var(--pc) 40%,#1e2c48)}.pk27-b li.cur{border-color:var(--pc);border-width:2px;background:color-mix(in srgb,var(--pc) 22%,#08111e);box-shadow:0 0 14px -4px var(--pc)}.pk27-b li.cur i{color:#fff;background:var(--pc);color:#05080e;justify-self:start;padding:1px 6px;border-radius:999px}.pk27,.pk27 *{min-width:0}.pk27-b li span,.pk27-f small,.pk27-f b{overflow-wrap:break-word;word-break:normal;hyphens:auto}.pk27{container-type:inline-size}.pk27-b li span,.pk27-b li small{white-space:normal!important;text-wrap:wrap!important;overflow-wrap:break-word}.pk27-b li span{font-size:clamp(10.5px,6cqi,12.5px)}.pk27-b li i{white-space:normal;font-size:clamp(9px,4.8cqi,10.5px)}.pk27-f small{font-size:clamp(10.5px,5.8cqi,12px)}.pk27-b,.pk27-f{max-width:100%}
@media (prefers-reduced-motion:reduce){.pk27-f,.pk27-b{animation:none!important}}
.min27{display:flex;flex-wrap:wrap;gap:6px}.min27 .hn-btn{padding:6px 10px;font-size:12px;min-height:34px}
.id27-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;padding:8px 0;border-top:1px solid rgba(255,255,255,.06)}.id27-row:first-of-type{border-top:0}.id27-row .lb{width:46px;flex:none;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#9fb3cc}.id27-row small{flex-basis:100%;padding-left:56px}
.g-found.f27{border:1px solid rgba(95,216,255,.35);background:radial-gradient(120% 120% at 0 0,rgba(95,216,255,.12),transparent 60%),linear-gradient(160deg,#0c1a2e,#070e1a);border-radius:16px}.g-found.f27>summary{background:linear-gradient(120deg,rgba(255,210,63,.14),rgba(95,216,255,.06));border-radius:14px}.g-found.f27 .pf-in{border-radius:10px}.f27-min{margin:6px 0 4px}.f27-note{margin:4px 0 6px;padding:8px 10px;border-radius:10px;background:rgba(255,210,63,.08);border:1px solid rgba(255,210,63,.35);color:#ffe9a8;font-size:12.5px}
.hn-result.k27k{border:1px solid var(--gc);background:radial-gradient(120% 80% at 50% 0,color-mix(in srgb,var(--gc) 20%,transparent),transparent 65%),linear-gradient(170deg,#0e1c32,#070d18);border-radius:18px;text-align:center}.k27k .eyebrow{color:var(--gc)}.k27k-ic{width:54px;height:54px;margin:0 auto 6px;border-radius:50%;display:grid;place-items:center;font-size:26px;background:rgba(255,90,106,.12);border:1px solid rgba(255,90,106,.5)}.k27k .modal-actions{justify-content:center}`; document.head.appendChild(st); }
  { const st = document.createElement('style'); st.textContent = `.ev27-l{margin:10px 0 4px}.ev27-l small{text-transform:none;letter-spacing:0;color:#9fb3cc;font-weight:400}
.ev27-ch{display:flex;flex-wrap:wrap;gap:6px}.ev27-ch button{min-height:38px;padding:7px 12px;border-radius:999px;border:1px solid #2a3c5e;background:#0a1426;color:#eef3ff;font:inherit;font-size:13px;cursor:pointer}.ev27-ch button.on{border-color:#5fe08a;background:linear-gradient(160deg,rgba(95,224,138,.22),#0a1426);box-shadow:0 0 0 2px rgba(95,224,138,.3);font-weight:700}
.ev27-cust,.ev27-pot label{display:flex;align-items:center;gap:8px;margin-top:8px;font-size:13px}.ev27-cust input,.ev27-pot input{width:130px}.ev27-pot{padding:10px;margin-top:6px;border-radius:12px;background:rgba(255,210,63,.06);border:1px solid rgba(255,210,63,.3)}.ev27-pot small{display:block;color:#c8b888;margin:4px 0 8px}
.ev27-potb{display:inline-block;margin-top:6px;padding:4px 10px;border-radius:999px;background:rgba(255,210,63,.12);border:1px solid rgba(255,210,63,.45);font-size:12.5px;color:#ffe9a8}
.ev27-pod{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:end;gap:6px;width:100%;margin:6px 0 2px}.ev27-pod>div{display:grid;justify-items:center;gap:1px;min-width:0}.ev27-pod i{font-style:normal;font-size:26px}.ev27-pod b{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px}.ev27-pod small{font-size:11px;color:#c8d6ea}.ev27-pod em{font-style:normal;font-size:12px;font-weight:800;color:#ffd23f}
.ev27-pod .st{display:block;width:100%;border-radius:8px 8px 0 0;margin-top:4px;background:linear-gradient(180deg,var(--sc),color-mix(in srgb,var(--sc) 30%,#0a1426))}.ev27-pod .p1{--sc:#ffd23f}.ev27-pod .p2{--sc:#d6dde8}.ev27-pod .p3{--sc:#e09a5a}.ev27-pod .p1 .st{height:44px}.ev27-pod .p2 .st{height:30px}.ev27-pod .p3 .st{height:20px}
.ev27-won{text-align:center;border:1px solid #ffd23f;border-radius:18px;background:radial-gradient(120% 80% at 50% 0,rgba(255,210,63,.25),transparent 65%),linear-gradient(170deg,#0e1c32,#070d18)}.ev27-wonp{font-size:64px;line-height:1;animation:pr27pop .8s cubic-bezier(.2,1.6,.4,1) both}.ev27-wonx{margin:0;font:900 30px/1.1 var(--font-display);color:#ffd23f;text-shadow:0 0 18px rgba(255,210,63,.6)}.ev27-won .modal-actions{justify-content:center}
.rc27-art{display:block;width:100%;aspect-ratio:16/9;border-radius:10px;overflow:hidden;margin-bottom:4px;background:#050b14}.rc27-art svg,.rc27-art img{width:100%;height:100%;object-fit:cover;display:block}
.pk27.lv1 .pk27-f{box-shadow:0 0 14px -6px var(--pc)}.pk27.lv2 .pk27-f{box-shadow:0 0 22px -6px var(--pc),inset 0 0 18px -12px var(--pc)}.pk27.lv3 .pk27-f{box-shadow:0 0 30px -4px var(--pc),inset 0 0 26px -10px var(--pc);animation:pk27max 2.6s ease-in-out infinite}.pk27.lv3 .pk27-pips em{color:var(--pc);font-weight:900;letter-spacing:.12em}
@keyframes pk27max{50%{box-shadow:0 0 38px -2px var(--pc),inset 0 0 30px -8px var(--pc)}}@media (prefers-reduced-motion:reduce){.pk27.lv3 .pk27-f{animation:none}}
.sc27{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:8px;margin:0 0 12px}.sc27 button{display:grid;gap:2px;text-align:left;padding:10px 12px;border-radius:14px;border:1px solid #23365a;background:linear-gradient(160deg,#0c1a2e,#070e1a);color:#eef3ff;font:inherit;cursor:pointer;transition:border-color .15s,box-shadow .15s}.sc27 button b{font-family:var(--font-display);letter-spacing:.06em;font-size:13px;text-transform:uppercase}.sc27 button small{font-size:11.5px;color:#9fb3cc}.sc27 button.on{border-color:var(--gc);box-shadow:0 0 0 2px color-mix(in srgb,var(--gc) 35%,transparent),0 0 16px -6px var(--gc);background:linear-gradient(160deg,color-mix(in srgb,var(--gc) 16%,#0c1a2e),#070e1a)}
.ms27{position:relative;margin:0 0 12px}.ms27 input{width:100%;padding-left:38px;border-radius:14px}.ms27-i{position:absolute;left:12px;top:50%;transform:translateY(-50%);color:var(--gc);font-size:18px;pointer-events:none}
.ms27-ac{position:absolute;left:0;right:0;top:calc(100% + 4px);z-index:30;display:grid;gap:2px;padding:6px;border-radius:12px;background:#08121e;border:1px solid var(--gc);box-shadow:0 10px 28px rgba(0,0,0,.55);max-height:300px;overflow:auto}.ms27-ac button{display:flex;align-items:center;gap:10px;min-height:44px;padding:6px 8px;border:0;border-radius:10px;background:transparent;color:#eef3ff;font:inherit;text-align:left;cursor:pointer}.ms27-ac button:hover{background:color-mix(in srgb,var(--gc) 14%,transparent)}.ms27-ac .pf-av{width:30px;height:30px;flex:none}.ms27-ac span{display:grid;min-width:0}.ms27-ac small{color:#9fb3cc;font-size:11.5px}
.g-row.ms27-hit{animation:ms27hit 1.6s ease-out}@keyframes ms27hit{0%,40%{box-shadow:0 0 0 3px var(--gc),0 0 24px var(--gc)}}`; document.head.appendChild(st); }
  { const st = document.createElement('style'); st.textContent = `.mb27-bar{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 12px}.mb27-bar .hn-btn{position:relative}.mb27-bar b.n,.h27-hbb b.n{display:inline-grid;place-items:center;min-width:20px;height:20px;padding:0 5px;margin-left:6px;border-radius:999px;background:#ff3a5a;color:#fff;font-size:11px}
.h27-hb{position:absolute;top:8px;right:56px;z-index:6;display:flex;gap:6px}.h27-hbb{position:relative;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:rgba(2,6,14,.72);border:1px solid var(--gc);color:#fff;font-size:18px;cursor:pointer}.h27-hbb b.n{position:absolute;top:-4px;right:-6px;margin:0}.h27-hbb b.n[hidden],[data-mb27] b.n[hidden]{display:none!important}
.mb27{display:grid;gap:10px}.mb27-l{border-radius:16px;overflow:hidden;border:1px solid color-mix(in srgb,var(--gc) 50%,#1e2c48);background:linear-gradient(170deg,color-mix(in srgb,var(--gc) 12%,#0c1a2e),#070e1a);box-shadow:0 12px 26px -18px var(--gc)}.mb27-l.new{border-color:var(--gc);box-shadow:0 0 0 1px var(--gc),0 12px 26px -14px var(--gc)}.mb27-l.declined{opacity:.6}
.mb27-top{display:flex;align-items:center;gap:12px;padding:12px 14px}.mb27-top .eyebrow{margin:0;color:var(--gc)}.mb27-top b{display:block;font-family:var(--font-display);font-size:16px;letter-spacing:.04em}.mb27-top small{color:#c8d6ea;font-size:12px}
.mb27-msg{margin:0;padding:10px 14px 0;font-size:15px;font-style:italic;color:#f4f8ff}.mb27-by{margin:2px 14px 0;font-size:11.5px;color:#9fb3cc}.mb27-act{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end;padding:10px 14px 12px}
.mb27-th{display:grid;gap:6px;max-height:min(50vh,360px);overflow:auto;padding:8px;border-radius:12px;background:#050b14;border:1px solid #1e2c48}.mb27-th p{margin:0;justify-self:start;max-width:85%;padding:7px 10px;border-radius:4px 12px 12px 12px;background:rgba(20,50,74,.85)}.mb27-th p.me{justify-self:end;border-radius:12px 4px 12px 12px;background:color-mix(in srgb,var(--gc) 30%,#0a1a2a)}.mb27-th small{display:block;font-size:10px;color:#9fc4d8}
.mb27-say{display:flex;gap:8px;margin-top:8px}.mb27-say input{flex:1;min-width:0}
.gb27l{display:grid;gap:6px;max-height:min(60vh,520px);overflow:auto;margin-top:4px}.gb27r{display:flex;align-items:center;gap:10px;width:100%;min-height:56px;padding:8px 12px;border-radius:14px;border:1px solid color-mix(in srgb,var(--gc) 40%,#1e2c48);background:#08111e;color:#eef3ff;font:inherit;text-align:left;cursor:pointer;transition:transform .12s,border-color .15s}.gb27r:hover{transform:translateY(-1px);border-color:var(--gc)}.gb27r .rk{font-style:normal;font-weight:900;min-width:30px;color:var(--gc)}.gb27r span{flex:1;min-width:0;display:grid}.gb27r b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.gb27r small{color:#c8d6ea;font-size:11.5px}.gb27r em{font-style:normal;font-size:12px;color:#ffd23f;white-space:nowrap}
.gb27t{grid-template-columns:repeat(3,minmax(0,1fr))!important}.gb27t button{padding:8px}.gb27t small{display:none}@media (min-width:520px){.gb27t small{display:block}}.rel27{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);z-index:8;padding:3px 8px;border-radius:999px;background:rgba(10,4,20,.88);border:1px solid #c89aff;color:#f0e0ff;font:800 13px/1.2 var(--font-display,system-ui);white-space:nowrap;box-shadow:0 0 14px rgba(200,154,255,.6);pointer-events:none;animation:rel27 1.4s ease-in-out infinite}.rel27.ko{border-color:#ff5a6a;color:#fff;background:rgba(60,4,14,.9);box-shadow:0 0 16px rgba(255,90,106,.7)}@keyframes rel27{50%{transform:translate(-50%,-56%)}}@media (prefers-reduced-motion:reduce){.rel27{animation:none}}.g-row.ban27,.h27-row.ban27{overflow:hidden}.pf-chip.ban27c{border-radius:10px;padding:2px 6px}`; document.head.appendChild(st); }
  { const st = document.createElement('style'); st.textContent = `.hn-result.gc27{border:1px solid color-mix(in srgb,var(--gc) 60%,#1e2c48);background:radial-gradient(120% 70% at 50% 0,color-mix(in srgb,var(--gc) 16%,transparent),transparent 65%),linear-gradient(170deg,#0e1c32,#070d18);box-shadow:0 20px 50px -20px color-mix(in srgb,var(--gc) 60%,#000)}
.hn-result.gc27 .eyebrow{color:var(--gc)}.hn-result.gc27 .btn-primary{background:var(--gc);color:#05080e;border-color:var(--gc)}
.gc27 .ev27-k.on,.gc27 .ev27-ch button.on,.gc27 .rc27-f.on,.gc27 .pm27-r .hn-btn.gold{border-color:var(--gc);background:linear-gradient(160deg,color-mix(in srgb,var(--gc) 24%,#0a1426),#0a1426);box-shadow:0 0 0 2px color-mix(in srgb,var(--gc) 35%,transparent);color:#fff}
.gc27 .ev27-pot{background:color-mix(in srgb,var(--gc) 8%,transparent);border-color:color-mix(in srgb,var(--gc) 40%,transparent)}.gc27 .s27-sel[aria-expanded=true],.gc27 .pf-in:focus{border-color:var(--gc)}
.ev27-ch button:disabled{opacity:.45;cursor:not-allowed}
.pm27{display:grid;gap:12px}.pm27 h3{font-size:20px}.pm27-r{gap:8px}.pm27-r .hn-btn{min-height:44px;padding:8px 14px}.pm27 .pf-lbl{display:grid;gap:6px}
.g-chat .msg.pl27m{grid-template-columns:minmax(0,1fr)}.pl27{display:grid;gap:8px;padding:14px;border-radius:16px;border:1px solid var(--gc,#5fd8ff);background:radial-gradient(120% 90% at 50% 0,color-mix(in srgb,var(--gc,#5fd8ff) 22%,transparent),transparent 70%),linear-gradient(160deg,#101d33,#070d18);box-shadow:0 0 22px -10px var(--gc,#5fd8ff)}
.pl27 .pr27-ey{color:var(--gc,#5fd8ff)}.pl27-q{font-family:var(--font-display);font-size:clamp(16px,4.4vw,19px);letter-spacing:.03em;color:#fff}.pl27-o{display:grid;gap:6px}
.pl27-o button{position:relative;overflow:hidden;display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:44px;padding:8px 12px;border-radius:12px;border:1px solid #2a3c5e;background:#08111e;color:#eef3ff;font:inherit;text-align:left;cursor:pointer}
.pl27-o button i{position:absolute;inset:0 auto 0 0;background:color-mix(in srgb,var(--gc,#5fd8ff) 24%,transparent);transition:width .5s ease}.pl27-o button span,.pl27-o button b{position:relative;min-width:0}.pl27-o button span{display:flex;align-items:center;gap:8px;overflow-wrap:break-word}.pl27-o .bx{font-style:normal;color:var(--gc,#5fd8ff);flex:none}
.pl27-o button.mine{border-color:var(--gc,#5fd8ff);box-shadow:0 0 0 1px var(--gc,#5fd8ff)}.pl27-o button.lead b{color:var(--gc,#5fd8ff)}
.g-chat .msg>p.an27{justify-self:stretch!important;max-width:none!important;display:grid;justify-items:center;gap:4px;text-align:center;padding:16px 14px 10px;border-radius:16px!important;border:1px solid #ffd23f;background:radial-gradient(120% 90% at 50% 0,rgba(255,210,63,.24),transparent 70%),linear-gradient(160deg,#1a1608,#0a0804)!important;box-shadow:0 0 24px -8px #ffd23f}
.an27 .pr27-ey{color:#ffd23f}.an27-t{font-size:clamp(16px,4.6vw,20px);line-height:1.35;color:#fff;overflow-wrap:break-word}
.abtn.ult:disabled{pointer-events:none}.view.hn .hv-tabs:not(:has(> :nth-child(6))){display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:4px}.view.hn .hv-tabs:not(:has(> :nth-child(6)))>button{white-space:nowrap;min-width:0;padding-inline:4px;font-size:clamp(11px,3.3vw,14px);overflow:hidden;text-overflow:ellipsis;overflow-wrap:normal}.hv-tabs .s27{display:none}@media (max-width:480px){.hv-tabs .l27{display:none}.hv-tabs .s27{display:inline}}.act27{font-size:10.5px;color:#8fa2bd;white-space:nowrap}.act27.on{color:#5fe08a;font-weight:700}.act27.off{color:#6b7a90}.gf27{display:grid;gap:10px}.gf27-pv{position:relative}.gf27-card{position:relative;display:flex;align-items:center;gap:12px;padding:14px;border-radius:16px;overflow:hidden;border:1px solid var(--gc);background:linear-gradient(135deg,color-mix(in srgb,var(--gc) 22%,#0c1a2e),#070e1a);box-shadow:0 12px 26px -16px var(--gc)}.gf27-card>*:not(.gb){position:relative;z-index:1}.gf27-em{flex:none;filter:drop-shadow(0 0 10px color-mix(in srgb,var(--gc) 60%,transparent))}.gf27-tx{display:grid;gap:2px;min-width:0}.gf27-tx small{font:800 10px/1 var(--font-display);letter-spacing:.2em;text-transform:uppercase;color:#9fb3cf}.gf27-tx b{font-family:var(--font-display);font-size:17px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.gf27-tx em{font-style:normal;font-size:12.5px;color:#d3def0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.gf27-chips{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}.gf27-chips i{font-style:normal;font-size:10.5px;padding:2px 8px;border-radius:999px;background:rgba(0,0,0,.35);border:1px solid color-mix(in srgb,var(--gc) 45%,transparent)}.gf27-st{display:flex;align-items:center;gap:8px;margin:10px 0 0;font:800 12px/1 var(--font-display);letter-spacing:.14em;text-transform:uppercase;color:#ffd23f}.gf27-st i{font-style:normal;display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:#ffd23f;color:#05080e;font-size:12px;letter-spacing:0}.gf27 [data-gpicker] .g-pics{max-height:300px;overflow:auto;padding:4px;border-radius:12px;background:rgba(3,8,16,.6)}.gf27-go{width:100%;min-height:52px;font-size:15px}.view.hn .hn-ladder{display:grid;gap:12px}.view.hn .hn-rung{display:grid!important;grid-template-columns:1fr!important;gap:10px;padding:14px!important}.view.hn .hn-rung>b{display:grid;gap:6px;font-size:15px;letter-spacing:.14em}.view.hn .hn-rung .bdgs{width:100%}.lg27r{display:flex!important;flex-wrap:wrap;align-items:center;gap:5px;letter-spacing:0;text-transform:none;font-weight:600}.lg27r em{font-style:normal;font-size:10.5px;color:#9fb3cf;margin-right:2px}.lg27r i{font-style:normal;font-size:11.5px;padding:3px 9px;border-radius:999px;background:rgba(255,210,63,.08);border:1px solid rgba(255,210,63,.3);color:#f3e6bf;white-space:nowrap}.view.hn .g-ms .rw27 i{font-size:11px}.db27{display:grid;gap:8px;padding:12px 14px;margin:4px 0 12px;border-radius:14px;background:linear-gradient(160deg,#0c1a2e,#070e1a);border:1px solid #233658}.db27>div:first-child{display:flex;align-items:baseline;gap:8px}.db27 b{font-family:var(--font-display);font-size:18px}.db27 small{color:#9fb3cf}.view.hn .hn-vault .ucard.locked{filter:grayscale(.5) brightness(.8)}.view.hn .hn-vault .ucard.locked .portrait .art{opacity:.75}.view.hn .hn-vault .ucard.locked .ucard-body>:last-child{display:block;margin-top:4px;padding:6px 8px;border-radius:8px;background:rgba(95,216,255,.09);border:1px solid rgba(95,216,255,.22);color:#d6e6f6!important;font-size:11.5px;line-height:1.35}.view.hn .hn-vbtn{transition:transform .12s}.view.hn .hn-vbtn:hover{transform:translateY(-3px)}.view.hn :is(h2,h3,p,small,em,.hn-head span,.hn-head p),.modal-backdrop .hn-result :is(p,small,h3){text-wrap:balance}.view.hn .lb-row :is(b,small){text-wrap:nowrap}.rg27-rung{border-color:color-mix(in srgb,var(--lc) 35%,#1e2c48)!important;background:radial-gradient(120% 90% at 0 0,color-mix(in srgb,var(--lc) 12%,transparent),transparent 60%),linear-gradient(160deg,#0c1a2e,#070e1a)!important}.rg27-rung>b{color:var(--lc)}.rg27-bar{position:relative;height:12px;border-radius:999px;background:#050b14;border:1px solid color-mix(in srgb,var(--lc) 40%,#1e2c48);overflow:hidden}.rg27-bar i{position:absolute;inset:0 auto 0 0;border-radius:999px;background:linear-gradient(90deg,color-mix(in srgb,var(--lc) 55%,#000),var(--lc));box-shadow:0 0 10px var(--lc);transition:width .8s}.rg27-bar span{position:absolute;right:8px;top:50%;transform:translateY(-50%);font:800 9.5px/1 var(--font-display);color:#fff;text-shadow:0 1px 2px #000}.rg27{position:relative}.view.hn .bdg.rg27 svg.rg27-s{position:absolute!important;left:50%!important;top:0!important;width:min(98px,100%)!important;height:auto!important;max-width:none!important;aspect-ratio:1;transform:translate(-50%,-10px)!important;animation:none!important;filter:none!important;pointer-events:none;z-index:2;margin:0!important}.rg27-s .t{fill:none;stroke:rgba(255,255,255,.08);stroke-width:5}.rg27-s .p{fill:none;stroke:var(--lc);stroke-width:5;stroke-linecap:round;filter:drop-shadow(0 0 4px var(--lc))}.rg27-full .rg27-s .p{animation:rg27g 2.6s ease-in-out infinite}@keyframes rg27g{50%{opacity:.65}}@media (prefers-reduced-motion:reduce){.rg27-full .rg27-s .p{animation:none}}.view.hn .hn-sq{border-radius:18px!important;padding:14px!important;background:radial-gradient(120% 120% at 0 0,rgba(95,216,255,.14),transparent 60%),linear-gradient(160deg,#0e1c32,#070d18)!important;border:1px solid rgba(95,216,255,.3)!important;box-shadow:0 14px 30px -20px rgba(95,216,255,.6)}.view.hn .hn-sq .top{display:flex;align-items:center;gap:10px}.view.hn .hn-sq .top b{font-family:var(--font-display);letter-spacing:.12em;text-transform:uppercase;font-size:13px}.view.hn .hn-sq .pw{margin-left:auto;padding:4px 10px;border-radius:999px;background:rgba(255,210,63,.1);border:1px solid rgba(255,210,63,.35);color:#ffe28a;font-weight:800}.view.hn .hn-sq .row{display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin-top:10px}.view.hn .hn-sq .row .mini{display:grid;gap:4px;width:auto!important;height:auto!important}.view.hn .hn-sq .row .mini .portrait{border-radius:12px;overflow:hidden;aspect-ratio:1;box-shadow:0 0 0 1px rgba(255,255,255,.12),0 6px 14px -8px #000}.view.hn .hn-sq .row .mini::after{content:attr(title);font-size:10px;line-height:1.2;color:#b8cbe4;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.view.hn .pl-pips{position:relative;gap:0!important;margin:14px 0 10px!important}.view.hn .pl-pips::before{content:'';position:absolute;left:10%;right:10%;top:50%;height:3px;border-radius:2px;background:linear-gradient(90deg,rgba(95,216,255,.5),rgba(255,210,63,.6));transform:translateY(-50%)}.view.hn .pl-pip{position:relative;z-index:1;justify-self:center;width:46px;height:46px;padding:0!important;border-radius:50%!important;align-content:center;background:#0a1426!important;border:2px solid rgba(95,216,255,.35)!important}.view.hn .pl-pip small{font-size:9px!important}.view.hn .pl-pip b{font-size:14px!important;line-height:1}.view.hn .pl-pip.now{border-color:#5fd8ff!important;box-shadow:0 0 0 4px rgba(95,216,255,.15),0 0 16px #5fd8ff;animation:pl27 1.8s ease-in-out infinite}.view.hn .pl-pip.w{border-color:#5fe08a!important;background:#0c2a1a!important}.view.hn .pl-pip.w b{color:#5fe08a}.view.hn .pl-pip.l{border-color:#ff6a5a!important;background:#2a0e0e!important}.view.hn .pl-pip.l b{color:#ff8a7a}.view.hn .pl-pip.boss{width:54px;height:54px;border-color:#ffd23f!important;background:radial-gradient(circle,#3a2a06,#120c02)!important;box-shadow:0 0 14px -2px #ffd23f}.view.hn .pl-pip.boss small{color:#ffd23f}@keyframes pl27{50%{box-shadow:0 0 0 7px rgba(95,216,255,.06),0 0 22px #5fd8ff}}@media (prefers-reduced-motion:reduce){.view.hn .pl-pip.now{animation:none}}.view.hn .hn-opp{border-radius:16px!important;border:1px solid rgba(255,106,74,.35)!important;background:radial-gradient(120% 120% at 100% 0,rgba(255,90,60,.14),transparent 60%),linear-gradient(160deg,#120c16,#080a12)!important}.view.hn .hn-raid-hero{grid-template-columns:1fr!important;padding:0!important;gap:0!important}.view.hn .hn-raid-hero>.art{width:100%!important;max-width:none!important;aspect-ratio:16/9!important;border-radius:18px 18px 0 0!important;position:relative;overflow:hidden}.view.hn .hn-raid-hero>.art svg{width:100%!important;max-width:none!important;height:auto!important;max-height:none!important;transform:translateY(-24%)}.view.hn .hn-raid-hero>.art::after{content:'';position:absolute;inset:0;background:radial-gradient(120% 90% at 50% 30%,transparent 45%,rgba(4,8,18,.55)),linear-gradient(180deg,transparent 35%,rgba(6,10,22,.92))}.view.hn .hn-raid-hero h2{color:#fff;text-shadow:0 2px 4px #000,0 0 18px rgba(0,0,0,.9)!important}.view.hn .hn-raid-hero>div:last-child{padding:0 14px 14px;margin-top:-34px;position:relative;z-index:1}.view.hn .hn-raid-hero h2{font-size:clamp(22px,6vw,30px);text-shadow:0 2px 10px #000}.view.hn .hn-raid-hero ul{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:8px;padding:0;list-style:none}.view.hn .hn-raid-hero li{display:grid;gap:2px;padding:10px 12px;border-radius:12px;background:rgba(5,10,20,.7);border:1px solid color-mix(in srgb,var(--rc,#ff3a3a) 35%,transparent);border-left:3px solid var(--rc,#ff3a3a)}@media (min-width:900px){.view.hn .hn-raid-hero>.art{aspect-ratio:21/9!important}}.fp27-r.gb-host{position:relative;overflow:hidden}.fp27-r.gb-host>*:not(.gb){position:relative;z-index:1}.rs27{text-align:center;display:grid;gap:12px}.rs27-mode{margin:0;font:800 11px/1 var(--font-display);letter-spacing:.22em;text-transform:uppercase;color:#9fb3cf}.rs27 .result-title{font-size:clamp(30px,8vw,46px)!important;letter-spacing:.12em;margin:0!important}.rs27-win .result-title{color:#ffd23f!important;text-shadow:0 0 18px rgba(255,210,63,.6),0 2px 0 #7a5a00}.rs27-lose .result-title{color:#ff6a5a!important;text-shadow:0 0 16px rgba(255,90,70,.5)}.modal.result-modal:has(.rs27-win){background:radial-gradient(120% 70% at 50% 0,rgba(255,210,63,.18),transparent 60%),linear-gradient(170deg,#101a2e,#070c18)!important;border-color:rgba(255,210,63,.55)!important}.modal.result-modal:has(.rs27-lose){background:radial-gradient(120% 70% at 50% 0,rgba(255,90,70,.16),transparent 60%),linear-gradient(170deg,#140e16,#080a12)!important;border-color:rgba(255,90,70,.45)!important}.rs27-vs{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px}.rs27-vs>b{font:900 14px var(--font-display);color:#9fb3cf}.rs27-side{display:flex;flex-wrap:wrap;justify-content:center;gap:4px}.rs27-u{position:relative;display:block;width:clamp(30px,8vw,42px);aspect-ratio:1;border-radius:9px;overflow:hidden;box-shadow:0 0 0 1px rgba(255,255,255,.15)}.rs27-u svg{width:100%;height:100%;display:block}.rs27-u.ko{filter:grayscale(1) brightness(.45)}.rs27-u.ko i{position:absolute;inset:auto 0 0;font:900 9px/1.4 var(--font-display);font-style:normal;color:#ff8a7a;background:rgba(0,0,0,.7)}.rs27-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}.rs27-stats div{display:grid;gap:2px;padding:8px 4px;border-radius:12px;background:rgba(5,10,20,.7);border:1px solid #233658}.rs27-stats small{font-size:10px;color:#9fb3cf;letter-spacing:.06em;text-transform:uppercase}.rs27-stats b{font:800 17px var(--font-display);color:#fff}@media (max-width:380px){.rs27-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}.rs27-mvp{display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:14px;background:linear-gradient(90deg,rgba(255,210,63,.14),rgba(5,10,20,.7));border:1px solid rgba(255,210,63,.4);text-align:left}.rs27-mvp .rs27-u{width:46px;box-shadow:0 0 0 2px #ffd23f,0 0 14px -2px #ffd23f}.rs27-mvp span{display:grid}.rs27-mvp small{font:800 10px var(--font-display);letter-spacing:.2em;color:#ffd23f}.rs27-mvp b{font-size:15px}.rs27-mvp em{font-style:normal;font-size:12px;color:#c9d6e8}.rs27 .big-num{font-size:clamp(24px,7vw,34px)!important;margin:0!important}.rs27-rows{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(min(100%,130px),1fr));gap:6px}.rs27-rows>div{display:grid!important;gap:2px;justify-items:start;text-align:left;padding:8px 10px;border-radius:12px;background:rgba(5,10,20,.7);border:1px solid #233658}.rs27-rows>div span{font-size:11px;color:#9fb3cf}.rs27-rows>div b{font-size:14px}.rw27{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px;align-items:flex-start;align-content:flex-start}.rw27 i{font-style:normal;font-size:11.5px;white-space:nowrap;padding:3px 8px;border-radius:999px;background:rgba(255,210,63,.08);border:1px solid rgba(255,210,63,.25);color:#f3e6bf}.view.hn .lb-pod b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;white-space:normal;overflow:hidden;text-overflow:clip;line-height:1.15;overflow-wrap:normal;word-break:normal;text-align:center}.view.hn .hn-mini{container-type:inline-size}.view.hn .hn-mini>b{font-size:clamp(10px,8.6cqi,16px);letter-spacing:.03em;overflow-wrap:normal;word-break:keep-all;hyphens:none;line-height:1.2;white-space:normal;max-width:100%}.view.hn .hn-mini>small{overflow-wrap:break-word}.view.hn .hn-tile b,.view.hn .hn-tile span,.view.hn .hn-tile em{overflow-wrap:break-word}.view.hn .hn-seg button{min-width:0;overflow-wrap:break-word}.view.hn .lb-row .nm b,.view.hn .lb-row .nm small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}.view.hn .hn-head h2,.view.hn .hn-head b{overflow-wrap:break-word}.pk27.pk27up .pk27-f{animation:pk27up 1.4s ease-out}.pk27.pk27up .pk27-pips i.on:last-of-type{animation:pk27pip 1.2s ease-out}@keyframes pk27up{0%{transform:scale(.96);box-shadow:0 0 0 0 var(--pc)}30%{transform:scale(1.03);box-shadow:0 0 40px 6px var(--pc)}100%{transform:none}}@keyframes pk27pip{0%{transform:scaleX(0)}100%{transform:none}}.ev27-m.hn-result{text-align:left}.ev27-m>.eyebrow:first-child,.ev27-m>h3{text-align:center}.ev27-m .ev27-ks{display:grid;grid-template-columns:repeat(auto-fit,minmax(128px,1fr));gap:8px}.ev27-m .ev27-k{padding:10px!important}.ev27-m .ev27-k small{font-size:11.5px;line-height:1.3}.ev27-m .ev27-k{min-width:0}.ev27-m .ev27-l{margin:16px 0 8px;text-align:left}.ev27-m .ev27-l small{display:block;margin-top:3px;letter-spacing:0;text-transform:none;font-size:11.5px;color:#9fb3cf}.ev27-m .ev27-ch{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:8px}.ev27-m .ev27-ch>button{min-width:0;text-align:center;justify-content:center;border-radius:14px}.ev27-m .ev27-ch:has(>[data-ev27p]),.ev27-m .ev27-ch:has(>[data-ev27s]){grid-template-columns:1fr 1fr}.ev27-m .ev27-ch>button[data-ev27part]{grid-column:1/-1}.ev27-m .ev27-pot{margin-top:12px;display:grid;gap:10px}.ev27-m .ev27-pot>label{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:10px}.ev27-m .ev27-pot>label input{width:100%;min-width:0}.ev27-m .ev27-cust{display:flex;align-items:center;gap:10px;margin-top:10px}.ev27-m>p.muted{margin-top:14px!important}.ev27-m .modal-actions{margin-top:10px;padding-top:16px;border-top:1px solid rgba(255,255,255,.08)}.pq27{display:grid;gap:12px;text-align:left}.pq27-h{text-align:center;margin-bottom:2px}.pq27 .pf-lbl{display:grid;gap:6px;margin:0}.pq27 .ev27-l{margin:8px 0 -4px;text-align:left}.pq27-os{display:grid;gap:8px}.pq27-add{justify-self:start}.pq27-v{display:grid;grid-template-columns:1fr 1fr;gap:10px}.pq27-v button{display:grid;justify-items:start;gap:2px;text-align:left;padding:12px;border-radius:14px;border:1px solid #2a3c5e;background:#0a1426;color:#eef3ff;font:inherit;cursor:pointer;min-width:0}.pq27-v button i{font-style:normal;font-size:16px;opacity:.85}.pq27-v button b{font-size:14px}.pq27-v button small{font-size:11.5px;color:#9fb3cf;line-height:1.3}.pq27-v button.on{border-color:var(--gc,#5fd8ff);background:linear-gradient(160deg,color-mix(in srgb,var(--gc,#5fd8ff) 22%,#0a1426),#0a1426);box-shadow:0 0 0 1px var(--gc,#5fd8ff) inset}.pq27 .modal-actions{margin-top:10px;padding-top:16px;border-top:1px solid rgba(255,255,255,.08)}.pq27-o{display:flex;gap:6px}.pq27-o input{flex:1;min-width:0}`; document.head.appendChild(st); }
  { const st = document.createElement('style'); st.textContent = `.gq27{display:grid;gap:8px}.gq27 button{min-height:52px;padding:12px 14px;border-radius:14px;border:1px solid #2a3c5e;background:linear-gradient(160deg,#0e1c32,#08111e);color:#eef3ff;font:inherit;font-size:15px;font-weight:700;text-align:left;cursor:pointer;transition:transform .12s,border-color .15s}.gq27 button:hover{transform:translateY(-1px);border-color:#5fd8ff}.gq27 button.on{border-color:#5fd8ff;box-shadow:0 0 0 2px rgba(95,216,255,.3)}
.gq27-dots{display:flex;justify-content:center;gap:6px;margin-top:12px}.gq27-dots i{width:24px;height:5px;border-radius:999px;background:#1e2c48}.gq27-dots i.on{background:#5fd8ff}
.gs27{position:absolute;left:0;right:0;top:calc(100% + 4px);z-index:40;display:grid;gap:2px;padding:6px;border-radius:12px;background:#08121e;border:1px solid #5fd8ff;box-shadow:0 12px 28px rgba(0,0,0,.6);max-height:320px;overflow:auto}.gs27 button{display:flex;align-items:center;gap:10px;min-height:46px;padding:6px 8px;border:0;border-radius:10px;background:transparent;color:#eef3ff;font:inherit;text-align:left;cursor:pointer}.gs27 button:hover{background:color-mix(in srgb,var(--gc) 16%,transparent)}.gs27 span{display:grid;min-width:0}.gs27 b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--gc)}.gs27 small{color:#9fb3cc;font-size:11.5px}`; document.head.appendChild(st); }
  // ---------- 2.7: recent HoloNet results (yours are public on your profile, like your stats) ----------
  const LCOL27 = { bronze: '#d08a4a', silver: '#c8d4e2', gold: '#ffd23f', kyber: '#5fd8ff', legend: '#c48aff' };
  const lcol = (rating) => { try { return LCOL27[HN.divOf(rating).league] || '#5fd8ff'; } catch (e) { return '#5fd8ff'; } };
  const RRM = { arena: 'Arena', place: 'Placement', raid: 'Raid', graid: 'Guild raid', duel: 'Live duel' };
  const rrRecord = (P, won, lose, r) => { try { const B = root.BattleUI && root.BattleUI.battle; if (!B || B.__rr27) return; B.__rr27 = true; if (!RRM[P.hn]) return;
      let o = ''; try { o = P.hn === 'duel' ? ((HN.Duel && HN.Duel.match && HN.Duel.match.name) || '') : P.opp ? (P.opp.name || P.opp.tag || '') : ''; } catch (e) { o = ''; }
      if (!o) { const bb = r.querySelector('p b'); if (bb && P.hn === 'duel') o = bb.textContent; }
      let d = 0; const m = /Rating[^0-9+\-−]*([+\-−])\s?(\d+)/.exec(r.textContent || ''); if (m) d = (m[1] === '+' ? 1 : -1) * +m[2];
      const h = S(); h.rr27 = [{ m: P.hn, k: P.kind === 'ship' ? 's' : 'c', w: won ? 1 : lose ? 0 : 2, o: String(o).slice(0, 24), d, t: Date.now() }, ...(h.rr27 || [])].slice(0, 8);
      HN.save(); setTimeout(() => { try { HN.Net.publish(); } catch (e) { /* offline */ } }, 1500); } catch (e) { /* optional */ } };
  { const basePub = HN.pub27; HN.pub27 = (body) => { if (basePub) basePub(body); const rr = S().rr27; if (Array.isArray(rr) && rr.length) body.rr = rr.slice(0, 6).map((x) => ({ m: x.m, k: x.k, w: x.w, o: String(x.o || '').slice(0, 24), d: x.d | 0, t: +x.t || 0 })); }; }
  // Pilots run by the HoloNet show a believable recent history, the same every time you look this hour.
  const rrFake = (uid, p) => { const st = (p && p.st) || {}; const w = (st.w | 0) + 1, l = (st.l | 0) + 1; const pw = w / (w + l); let s = h27(`${uid}:${Math.floor(Date.now() / 3600000)}`); const rnd = () => { s = (s * 1103515245 + 12345) >>> 0; return (s >>> 8) / 16777216; };
    const names = [...(HN.BOT_NAMES || []), ...(HN.BOT_NAMES_2 || [])]; const out = []; let t = Date.now() - Math.floor(rnd() * 3) * 3600000;
    for (let i = 0; i < 5; i++) { const r = rnd(); const m = r < 0.55 ? 'arena' : r < 0.75 ? 'duel' : r < 0.9 ? 'raid' : 'graid'; const win = rnd() < pw; const nm = names.length ? String(names[Math.floor(rnd() * names.length)]) : '';
      out.push({ m, k: rnd() < 0.7 ? 'c' : 's', w: m === 'raid' || m === 'graid' ? (rnd() < 0.3 ? 1 : 0) : win ? 1 : 0, o: m === 'raid' || m === 'graid' ? '' : nm, d: m === 'arena' || m === 'duel' ? (win ? 1 : -1) * (8 + Math.floor(rnd() * 17)) : 0, t });
      t -= (1 + Math.floor(rnd() * 9)) * 3600000; }
    return out; };
  const agoT = (t) => { const m = Math.max(1, Math.round((Date.now() - t) / 60000)); return m < 60 ? `${m}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`; };
  const rrList = (uid, p) => { let rr = null; const me = !uid || uid === 'me' || uid === Net.me;
    if (me) rr = S().rr27 || []; else { const a = (Net.arena || []).find((x) => x.uid === uid) || (Net.rows && Net.rows.get && Net.rows.get(uid)); if (a && Array.isArray(a.rr)) rr = a.rr; else if ((HN.isBotUid && HN.isBotUid(uid)) || String(uid).startsWith('bot:') || (p && p.bot)) rr = rrFake(uid, p); else rr = []; }
    rr = rr.filter((x) => x && RRM[x.m]).slice(0, 6);
    if (!rr.length) return `<p class="pc-empty">${me ? 'Your last HoloNet battles will show here.' : 'No recent HoloNet battles to show yet.'}</p>`;
    return `<div class="rr27">${rr.map((x) => { const res = x.w === 1 ? (x.m === 'raid' || x.m === 'graid' ? 'KO' : 'W') : x.w === 2 ? 'D' : x.m === 'raid' || x.m === 'graid' ? '—' : 'L'; const cls = x.w === 1 ? 'w' : x.w === 2 ? 'd' : x.m === 'raid' || x.m === 'graid' ? 'r' : 'l';
      return `<div class="rr27-r ${cls}"><b class="rr27-p">${res}</b><span class="rr27-m"><b>${RRM[x.m]}${x.m === 'raid' || x.m === 'graid' ? '' : x.k === 's' ? ' · Fleet' : ' · Ground'}</b><small>${x.o ? `vs ${esc(x.o)}` : x.m === 'raid' || x.m === 'graid' ? (x.w === 1 ? 'Boss defeated' : 'Damage banked') : ''}</small></span>${x.d ? `<em class="${x.d > 0 ? 'up' : 'dn'}">${x.d > 0 ? '+' : '−'}${Math.abs(x.d)}</em>` : '<em></em>'}<small class="rr27-t">${agoT(x.t || Date.now())}</small></div>`; }).join('')}</div>`; };
  // ---------- 2.7: profile pop-up: banner across the top, stat cards, recent results ----------
  let profUid = null;
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-hn="prof"][data-uid]'); if (b) profUid = b.dataset.uid === 'me' ? 'me' : b.dataset.uid; }, true);
  if (HN.openProfile && !HN.openProfile.__27) { const baseOP = HN.openProfile; HN.openProfile = (uid, ...a) => { profUid = uid; return baseOP(uid, ...a); }; HN.openProfile.__27 = true; }
  const ICO27 = { Rating: 'M12 2l8 10-8 10-8-10z', Best: 'M7 3h10v4a5 5 0 0 1-10 0zM5 4H3v2a4 4 0 0 0 4 4M19 4h2v2a4 4 0 0 1-4 4M10 14h4v4h3v3H7v-3h3z', Arena: 'M4 20L14 10M8 20L18 10M13 4h7v7M4 14v6h6', 'Live duels': 'M13 2L4 14h7l-1 8 9-12h-7z', streak: 'M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-7 0 2 1 3 2 3 0-3 0-6 1-8z' };
  const tileUp = (div) => { if (div.__t27) return; div.__t27 = true; const lab = (div.querySelector(':scope > span') || {}).textContent || ''; const k = /streak/i.test(lab) ? 'streak' : /^Arena/.test(lab) ? 'Arena' : ICO27[lab] ? lab : /duel/i.test(lab) ? 'Live duels' : 'Rating';
    const c = { Rating: '#5fd8ff', Best: '#ffd23f', Arena: '#ff9a3c', 'Live duels': '#ff5a6a', streak: '#ffb35c' }[k]; div.style.setProperty('--sc', c); div.classList.add('st27'); div.insertAdjacentHTML('afterbegin', `<i class="st27-i"><svg viewBox="0 0 24 24"><path d="${ICO27[k]}"/></svg></i>`); };
  const profUp = (card) => { try { if (!card || !card.isConnected) return; card.classList.add('pf27'); const modal = card.closest('.modal'); if (modal) modal.classList.add('pf27m');
      const top = card.querySelector('.pf-top'); if (top && !top.querySelector('.pf27-sky')) top.insertAdjacentHTML('afterbegin', '<i class="pf27-sky" aria-hidden="true"></i>');
      card.querySelectorAll('.pc-tiles > div, .pf-stats > div').forEach(tileUp);
      { const id = card.querySelector('.pf-top .pf-id'); const rb = rvRibbon(profUid); if (id && rb && !id.querySelector('.rv27-pf') && (Net.name(profUid).replace(' (you)', '') === ((card.querySelector('.pf-id h2') || {}).textContent || ''))) id.insertAdjacentHTML('beforeend', rb); }
      const me = !!(card.querySelector('.pf-top .eyebrow') && /Your/.test(card.querySelector('.pf-top .eyebrow').textContent));
      const uid = me ? 'me' : profUid; const nm = (card.querySelector('.pf-id h2') || {}).textContent || '';
      const okUid = me || (uid && Net.name(uid).replace(' (you)', '') === nm);
      const tiles = card.querySelector('.pc-tiles, .pf-stats');
      if (tiles && okUid && !card.querySelector('.rr27-sec')) { let p = null; try { p = HN.prof(uid); } catch (e) { p = null; } tiles.insertAdjacentHTML('afterend', `<div class="rr27-sec"><h3 class="pc-h">Recent results <small>last HoloNet battles</small></h3>${rrList(uid, p)}</div>`); }
    } catch (e) { /* the old pop-up still works */ } };
  new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) { if (n.nodeType !== 1 || !n.querySelector) continue; const c = n.querySelector('.pf-card'); if (c) { profUp(c); if (!c.__o27) { c.__o27 = true; new MutationObserver(() => profUp(c)).observe(c, { childList: true }); } } } }).observe(document.getElementById('modal-root') || document.body, { childList: true });
  // ---------- 2.7: Live Duels lobby, redesigned ----------
  const svgI = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const dlMe = () => { const h = S(); const rec = h.duels || { w: 0, l: 0 }; const n = (rec.w | 0) + (rec.l | 0); const unpl = HN.unplaced && HN.unplaced(); let d = null; try { d = HN.divOf(h.rating); } catch (e) { d = null; }
    let av = ''; try { av = HN.avatarFor(Net.me || 'me'); } catch (e) { av = ''; }
    return `<div class="dl27-me" style="--lc:${lcol(h.rating)}">${av}<span class="dl27-id"><small>Your duel record</small><b>${esc(Net.name(Net.me || 'me').replace(' (you)', ''))}</b><em>${unpl || !d ? 'Placements first' : `${esc(d.name)} · ${fmt(h.rating)}`}</em></span>
      <span class="dl27-n"><b>${fmt(rec.w | 0)}<i>–</i>${fmt(rec.l | 0)}</b><small>W–L${n ? ` · ${Math.round(((rec.w | 0) / n) * 100)}%` : ''}</small></span><span class="dl27-n"><b>${HN.streakFlame ? HN.streakFlame(rec.s | 0, true) : fmt(rec.s | 0)}</b><small>Streak</small></span></div>`; };
  const dlRules = (txt) => { const m = /Level (\d+) ★(\d+)/.exec(txt) || [0, 20, 3];
    const chip = (ic, b, s) => `<div class="dl27-c"><i>${svgI(ic)}</i><span><b>${b}</b><small>${s}</small></span></div>`;
    return `<div class="dl27-rules">${chip('M12 2l2.9 6.2 6.6.6-5 4.5 1.5 6.6L12 16.6 6 19.9l1.5-6.6-5-4.5 6.6-.6z', `Lv ${m[1]} ★${m[2]}`, 'Every card, both sides')}${chip('M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2', '45 s', 'Per move')}${chip('M7 2h10M12 6a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 10v4', '12 min', 'Then most damage wins')}${chip('M4 20L14 10M8 20L18 10M13 4h7v7M4 14v6h6', 'Ranked', 'Leaving counts as a loss')}</div>
      <details class="dl27-more"><summary>How Live Duels work</summary><p>${esc(txt)}</p></details>`; };
  const dlRow = (p, wg) => { const pr = p.presence || {}; const uid = p.by; const rt = +pr.rating || 800; let d = null; try { d = HN.divOf(rt); } catch (e) { d = { name: '', league: 'bronze', div: 1 }; }
    const my = S().rating | 0; const df = rt - my; const hint = df > 120 ? ['up', 'Tough fight · big win'] : df < -120 ? ['dn', 'You\'re favoured'] : ['ev', 'Even match'];
    let av = ''; try { av = HN.avatarFor(uid); } catch (e) { av = ''; } let bn = ''; try { const b = SO.bannerForUid && SO.bannerForUid(uid); bn = b && SO.gban ? SO.gban(b, 'row') : ''; } catch (e) { bn = ''; }
    let g = null; try { const pp = HN.prof(uid); g = pp && pp.guild && SO.guildOf ? SO.guildOf(pp.guild) : null; } catch (e) { g = null; }
    const dis = (wg ? !wg.ok : pr.busy) ? 'disabled' : ''; const wa = wg ? ' data-wg="1"' : '';
    return `<div class="dl27-o ${pr.busy ? 'busy' : ''}${bn ? ' gb-host' : ''}" style="--lc:${lcol(rt)}">${bn}<button type="button" class="dl27-av" data-hn="prof" data-uid="${esc(uid || '')}" aria-label="${esc(Net.name(uid))}'s profile">${av}</button>
      <span class="dl27-who"><b>${esc(Net.name(uid))}</b><small>${g ? `<i style="color:${g.color}">[${esc(g.tag)}]</i> ` : ''}${esc(d.name)} · ${fmt(rt)}</small><span class="dl27-tags">${wg ? `<em class="${wg.ok ? 'wg' : 'busy'}">${esc(wg.why)}</em>` : pr.busy ? '<em class="busy">In a duel</em>' : '<em class="on">Online</em>'}<em class="h-${hint[0]}">${hint[1]}</em></span></span>
      <span class="dl27-lg">${root.HNArt && root.HNArt.badge ? root.HNArt.badge(d.league, d.div) : ''}</span>
      <span class="dl27-go"><button type="button" class="hn-btn" data-hn="duelgo"${wa} data-peer="${esc(p.peer)}" data-kind="character" ${dis}>${svgI('M12 3l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6L3 10l6-1z')}Ground</button><button type="button" class="hn-btn" data-hn="duelgo"${wa} data-peer="${esc(p.peer)}" data-kind="ship" ${dis}>${svgI('M12 2l3 9 7 3-7 2-3 6-3-6-7-2 7-3z')}Fleet</button></span></div>`; };
  if (V.duels && !V.duels.__27) { const baseDv = V.duels; V.duels = (...a) => { const h = baseDv(...a); if (typeof h !== 'string') return h; if (HN.Duel && HN.Duel.tab === 'wager') { try { return wg27(h); } catch (e) { return h; } } try {
      const box = document.createElement('div'); box.innerHTML = h; const D2 = HN.Duel; const rules = [...box.querySelectorAll(':scope > p.muted')].find((x) => /Challenge a player/.test(x.textContent));
      if (rules) rules.outerHTML = `${dlMe()}${dlRules(rules.textContent.trim())}`;
      const list = box.querySelector('.hn-opps'); const free = box.querySelector(':scope > .hn-free');
      if (list && D2) { const ps = D2.lobby(); const on = ps.filter((p) => !(p.presence || {}).busy).length; list.outerHTML = `<div class="dl27-h"><i class="dl27-dot"></i><b>Online now</b><small>${ps.length} pilot${ps.length === 1 ? '' : 's'} · ${on} ready to duel</small></div><div class="dl27-list">${ps.map((p) => dlRow(p)).join('')}</div>`; }
      else if (free && /Nobody else/.test(free.textContent)) free.outerHTML = '<div class="dl27-empty"><div class="dl27-radar" aria-hidden="true"><i></i><i></i><i></i><b></b></div><b>Scanning the HoloNet…</b><span>Nobody else is online right now. When another pilot opens the HoloNet they\'ll appear here live.</span></div>';
      return out27(box); } catch (e) { return h; } }; V.duels.__27 = true; }
  // Wager tab: the same pilot cards, with the wager status, and the rules as chips.
  const wg27 = (h) => { const box = document.createElement('div'); box.innerHTML = h; const D2 = HN.Duel; const list = box.querySelector('.hn-opps');
    const rules = [...box.querySelectorAll('p.muted')].find((x) => /stake/.test(x.textContent)); const bal = box.querySelector('.wg-bal');
    if (rules) { const chip = (ic, b, sm) => `<div class="dl27-c wg27c"><i>${svgI(ic)}</i><span><b>${b}</b><small>${sm}</small></span></div>`;
      rules.outerHTML = `<div class="dl27-rules">${chip('M12 3v18M7 7h7a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h8', '1K–500K', 'Credits each side')}${chip('M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2', '45 s', 'To agree a stake')}${chip('M5 12l5 5L20 7', 'Winner', 'Takes both, −10% tax')}${chip('M4 4h16v16H4zM8 2v4M16 2v4M4 10h16', '5 a day', 'With the same pilot')}</div><details class="dl27-more"><summary>How Wager duels work</summary><p>${esc(rules.textContent.trim())}</p></details>`; }
    if (bal) bal.outerHTML = `<div class="dl27-bal">${svgI('M12 3v18M7 7h7a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h8')}<span>Your credits</span><b>${bal.querySelector('b') ? bal.querySelector('b').textContent : ''}</b></div>`;
    if (list && D2) { const rows = [...list.querySelectorAll('.hn-opp')].map((o) => { const btn = o.querySelector('[data-peer]'); const p = btn && D2.lobby().find((x) => x.peer === btn.dataset.peer); const tag = o.querySelector('.tag'); return p ? dlRow(p, { ok: btn && !btn.disabled, why: tag ? tag.textContent.trim() : '' }) : ''; }).join('');
      list.outerHTML = `<div class="dl27-h"><i class="dl27-dot"></i><b>Online now</b><small>${D2.lobby().length} pilots · wager duels</small></div><div class="dl27-list">${rows}</div>`; }
    return out27(box); };
  // ---------- 2.7: challenge sent / incoming / matched screens ----------
  const dwSide = (uid, name, rating, me) => { let av = ''; try { av = HN.avatarFor(me ? (Net.me || 'me') : uid); } catch (e) { av = ''; } let d = null; try { d = HN.divOf(rating); } catch (e) { d = null; }
    const unpl = me && HN.unplaced && HN.unplaced(); return `<div class="dw27-p" style="--lc:${unpl ? '#9fb3cf' : lcol(rating)}">${av}<b>${esc(name)}</b><small>${unpl ? 'Placements' : d ? `${esc(d.name)} · ${fmt(rating)}` : ''}</small></div>`; };
  // While a challenge, invite or match screen is up, everything behind it holds still: CSS animations and
  // animated SVG pictures pause, then carry on when the screen closes.
  let dwHeld = null;
  const dwFocus = (r) => { if (dwHeld) return; const mr = document.getElementById('modal-root'); dwHeld = []; document.body.classList.add('dw27-focus');
    document.querySelectorAll('svg').forEach((v) => { if (mr && mr.contains(v)) return; try { if (v.pauseAnimations && v.animationsPaused && !v.animationsPaused()) { v.pauseAnimations(); dwHeld.push(v); } } catch (e) { /* not animated */ } });
    const ob = new MutationObserver(() => { if (r.isConnected && document.querySelector('#modal-root .dw27')) return; ob.disconnect(); document.body.classList.remove('dw27-focus'); (dwHeld || []).forEach((v) => { try { v.unpauseAnimations(); } catch (e) { /* gone */ } }); dwHeld = null; });
    ob.observe(mr || document.body, { childList: true, subtree: true }); };
  const dwUp = (box) => { try { const r = box.querySelector('.hn-result'); if (!r || r.__dw27) return; const t = r.querySelector('.result-title'); if (!t) return; const D2 = HN.Duel; if (!D2) return;
      let who = null; let ms = 0; let step = 0; const txt = r.textContent || '';
      if (r.classList.contains('dp-wait') && D2.prep) { who = { uid: D2.prep.by, name: D2.prep.who, rt: +D2.prep.rating || 800, kind: D2.prep.kind }; step = /squad/i.test(txt) ? 2 : 1; }
      else if (r.dataset.invite && D2.invite) { who = { uid: D2.invite.by, name: D2.name ? D2.name(D2.invite) : Net.name(D2.invite.by), rt: +D2.invite.rating || 800, kind: D2.invite.kind, wg: !!D2.invite.wg }; ms = 25000; }
      else if (/CHALLENGE SENT|WAGER DUEL|FRIENDLY|TRUE STRENGTH/i.test(t.textContent) && D2.pending && D2.pending.modal && D2.pending.modal.root && D2.pending.modal.root.contains(r)) { const p = D2.pending; let rt = 800; try { const L = D2.lobby().find((x) => x.peer === p.peer); rt = L ? +(L.presence || {}).rating || 800 : 800; } catch (e) { rt = 800; } who = { uid: p.by, name: Net.name(p.by), rt, kind: p.kind, wg: !!p.wg }; ms = 30000; }
      if (!who) return; r.__dw27 = true; r.classList.add('dw27'); dwFocus(r);
      const ring = ms ? `<svg class="dw27-ring" viewBox="0 0 44 44" style="--t:${ms}ms"><circle cx="22" cy="22" r="19"/><circle class="p" cx="22" cy="22" r="19"/></svg>` : '<span class="dw27-pulse"></span>';
      const ship = who.kind === 'ship'; const kb = `<div class="dw27-kind ${ship ? 'fleet' : 'ground'}">${svgI(ship ? 'M12 2l3 9 7 3-7 2-3 6-3-6-7-2 7-3z' : 'M12 3l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6L3 10l6-1z')}<b>${ship ? 'FLEET' : 'GROUND'}</b>${who.wg ? '<em>WAGER</em>' : ''}</div>`;
      r.querySelectorAll('p').forEach((pp) => { pp.innerHTML = pp.innerHTML.replace(/\b(Ground|Fleet)\b/, '<b class="dw27-kw">$1</b>'); });
      t.insertAdjacentHTML('afterend', kb);
      t.nextElementSibling.insertAdjacentHTML('afterend', `<div class="dw27-vs${ship ? ' fleet' : ''}">${dwSide(Net.me, Net.name(Net.me || 'me').replace(' (you)', ''), S().rating | 0, true)}<div class="dw27-mid">${ship ? '<svg class="dw27-sh" viewBox="0 0 60 60" aria-hidden="true"><path d="M6 46 L18 40 L22 44 L16 50Z M54 14 L42 20 L38 16 L44 10Z"/><path d="M10 50 L26 34 M50 10 L34 26" stroke-dasharray="2 3"/></svg>' : ''}${ring}<b>VS</b></div>${dwSide(who.uid, who.name, who.rt, false)}</div>`
        + (step ? `<ol class="dw27-steps"><li class="${step >= 1 ? (step > 1 ? 'done' : 'on') : ''}">Matched</li><li class="${step === 1 ? 'on' : step > 1 ? 'done' : ''}">Bans</li><li class="${step === 2 ? 'on' : ''}">Squads</li><li>Battle</li></ol>` : ''));
      if (step) t.textContent = 'MATCHED';
    } catch (e) { /* the old screen still works */ } };
  new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && n.querySelector && n.querySelector('.hn-result .result-title')) dwUp(n); }).observe(document.getElementById('modal-root') || document.body, { childList: true });
  // ---------- 2.7: the six approved picture banners (bought with Vault Beskar, like Twin Suns) ----------
  if (SO.BANNERS && !SO.BANNERS.b27_hoth) { Object.assign(SO.BANNERS, {
    b27_coruscant: { name: 'Coruscant Traffic', how: '5,000 Beskar from the Vault', cost: 5000 }, b27_endor: { name: 'Endor Night', how: '5,000 Beskar from the Vault', cost: 5000 },
    b27_kyber: { name: 'Kyber Caves', how: '6,000 Beskar from the Vault', cost: 6000 }, b27_hoth: { name: 'Hoth Blizzard', how: '6,000 Beskar from the Vault', cost: 6000 },
    b27_lava: { name: 'Mustafar Lava', how: '7,500 Beskar from the Vault', cost: 7500 }, b27_trench: { name: 'Trench Run', how: '8,000 Beskar from the Vault', cost: 8000 } }); }
  // Each picture is drawn once, then copied. Small banners (lists, rows, the picker) hold still on one frame;
  // big ones animate only while they're on screen. Nothing runs for banners you can't see.
  const B27SVG = {}; const b27svg = (id) => { if (B27SVG[id] != null) return B27SVG[id]; let s = ''; try { const f = root.Ban27 && root.Ban27[id]; s = f ? f() : ''; } catch (e) { s = ''; } B27SVG[id] = s; return s; };
  let b27io = null; try { b27io = new IntersectionObserver((es) => { for (const e of es) { const v = e.target; try { if (e.isIntersecting) v.unpauseAnimations(); else v.pauseAnimations(); } catch (er) { /* */ } } }); } catch (e) { b27io = null; }
  const b27fill = () => { b27q = 0; document.querySelectorAll('.gb[class*="gb-b27_"]:not([data-s27])').forEach((g) => { const m = /gb-(b27_[a-z]+)/.exec(g.className); if (!m) return; g.dataset.s27 = '1'; const inner = b27svg(m[1]); if (!inner) return;
      g.insertAdjacentHTML('afterbegin', `<svg class="gb27s" viewBox="0 0 400 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${inner}</svg>`); const v = g.firstElementChild;
      const still = g.classList.contains('still') || g.classList.contains('gb-row') || !!g.closest('.gb-opt, .lb-row, .g-row, .fp27-r, .dl27-o, .h27-row'); try { v.setCurrentTime(1.6); } catch (e) { /* */ }
      if (still || document.body.classList.contains('perf-on')) { try { v.pauseAnimations(); } catch (e) { /* */ } } else if (b27io) { try { v.pauseAnimations(); } catch (e) { /* */ } b27io.observe(v); } }); };
  let b27q = 0; new MutationObserver(() => { if (!b27q && !document.body.classList.contains("in-battle")) b27q = requestAnimationFrame(b27fill); }).observe(document.body, { childList: true, subtree: true });
  { const st = document.createElement('style'); st.textContent = '.gb[class*="gb-b27_"]{background:#05080e}.gb[class*="gb-b27_"]>i{display:none}.gb27s{position:absolute;inset:0;width:100%;height:100%;display:block}'; document.head.appendChild(st); }
  // ---------- 2.7: arena tiles show a different card each day (approved line-ups, Dec 12–13) ----------
  const AR27 = { character: ['hn_pre_vizsla', 'hn_dark_trooper', 'hn_vader_hallway', 'hn_fennec', 'darth_maul', 'grievous'], ship: ['A6:fang', 'K:deathtrooper', 'x_wing', 'FALCON', 'OUTRIDER', 'K:bokatan'] };
  const ar27art = (id) => { const slice = (v) => String(v || '').replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" '); const noMoon = (v) => v.replace(/<circle cx="82" cy="18" r="10"[^>]*\/>/, '').replace(/<path d="M72 18 A10 10 0 0 0 92 18"[^>]*\/>/, '');
    const U = (k) => root.Art.unitArt(D.UNIT_MAP[k]);
    if (id.startsWith('A6:')) return root.Art6 && root.Art6[id.slice(3)] ? `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">${root.Art6[id.slice(3)]()}</svg>` : slice(U('hn_fang'));
    if (id.startsWith('K:')) { const R2 = root.Raid27Art; if (!R2 || !R2.komrk) return slice(U('hn_fang')); return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">${noMoon(U('hn_fang').replace(/^<svg[^>]*>|<\/svg>$/g, '').split('<g')[0])}${R2.komrk.liv(id.slice(2), 50, 52, 0.62, id === 'K:bokatan' ? 0 : -90)}</svg>`; }
    if (id === 'FALCON') { let v = noMoon(U('falcon')); const i = v.indexOf('/>', v.indexOf('<rect')) + 2; v = v.slice(0, i) + `<g opacity=".7">${Array.from({ length: 26 }, (_, k) => { const a = k * 0.2418 * Math.PI * 2; const r1 = 8 + (k * 7) % 14, r2 = r1 + 30 + (k * 13) % 30; return `<line x1="${(50 + Math.cos(a) * r1).toFixed(1)}" y1="${(50 + Math.sin(a) * r1).toFixed(1)}" x2="${(50 + Math.cos(a) * r2).toFixed(1)}" y2="${(50 + Math.sin(a) * r2).toFixed(1)}" stroke="${k % 3 ? '#bfe6ff' : '#ffffff'}" stroke-width="${(0.4 + (k % 3) * 0.25).toFixed(2)}" stroke-linecap="round"/>`; }).join('')}</g><circle cx="50" cy="50" r="22" fill="#9ad0ff" opacity=".12"/>` + v.slice(i); return slice(v); }
    if (id === 'OUTRIDER') { let v = noMoon(U('hn_outrider')); const i0 = v.indexOf('/>', v.indexOf('<rect')) + 2; const j0 = v.lastIndexOf('</svg>'); v = v.slice(0, i0) + '<defs><radialGradient id="orx27"><stop offset="0" stop-color="#ff8a3a" stop-opacity=".45"/><stop offset="1" stop-color="#ff8a3a" stop-opacity="0"/></radialGradient></defs><circle cx="30" cy="30" r="60" fill="url(#orx27)"/><g transform="translate(58 52) rotate(32) scale(.72) translate(-50 -50)">' + v.slice(i0, j0) + '</g>' + v.slice(j0); return slice(v); }
    return slice(U(id)); };
  const ar27day = () => Math.floor((Date.now() - 6 * 3600000) / 86400000); HN.ar27 = { art: (id) => ar27art(id), list: AR27 };
  if (V.hub && !V.hub.__ar27) { const baseHub2 = V.hub; V.hub = (...a) => { const h = baseHub2(...a); if (typeof h !== 'string') return h; try { const d = ar27day();
      return h.replace(/(data-hn="arena" data-kind="(character|ship)"><div class="bg">)([\s\S]*?)(<\/div><em>)/g, (m0, pre, kind, bg, post) => { const list = AR27[kind]; const id = list[(d + (kind === 'ship' ? 3 : 0)) % list.length]; let a = ''; try { a = ar27art(id); } catch (e) { a = ''; } return pre + (a || bg) + post; }); } catch (e) { return h; } }; V.hub.__ar27 = true; }
  // ---------- 2.7: duel bans: a search bar with autofill, and a BANNED animation for every ban ----------
  const banFx = (id, who) => { try { const d = D.UNIT_MAP[id]; if (!d) return; const o = document.createElement('div'); o.className = 'bn27'; let art = ''; try { art = root.Art.unitArt(d); } catch (e) { art = ''; }
      o.innerHTML = `<div class="bn27-c"><div class="bn27-a">${art}</div><b class="bn27-s">BANNED</b><span class="bn27-n">${esc(d.name)}</span><small>${esc(who)}</small></div>`; document.body.appendChild(o);
      try { if (root.Sound) root.Sound.play('explosion'); } catch (e) { /* */ } setTimeout(() => o.remove(), 1900); } catch (e) { /* */ } };
  const TH = (id) => (root.Find27 && root.Find27.thumbHtml ? root.Find27.thumbHtml(id) : '');
  const banUp = (box) => { try { const md = box.querySelector('.dp-ban'); if (!md || md.__s27) return; md.__s27 = true; const tools = md.querySelector('.dp-tools'); if (!tools) return;
      const names = [...md.querySelectorAll('[data-ban]')].map((c) => ({ id: c.dataset.ban, n: (D.UNIT_MAP[c.dataset.ban] || {}).name || '' })).filter((x) => x.n);
      tools.insertAdjacentHTML('beforebegin', `<div class="bs27"><input type="search" placeholder="Search cards… (try Darth Vader)" aria-label="Search cards" autocomplete="off" data-bs27><div class="bs27-ac" hidden></div></div>`);
      const inp = md.querySelector('[data-bs27]'); const ac = md.querySelector('.bs27-ac'); let q = '';
      const apply = () => { const g = md.querySelector('[data-grid]'); if (!g) return; const v = q.trim().toLowerCase(); g.querySelectorAll('.dp-cell').forEach((c) => { const id = (c.querySelector('[data-ban]') || {}).dataset; const n = id ? ((D.UNIT_MAP[id.ban] || {}).name || '').toLowerCase() : ''; c.style.display = !v || n.includes(v) ? '' : 'none'; }); };
      const sugg = () => { const v = q.trim().toLowerCase(); if (!v) { ac.hidden = true; return; } const hits = names.filter((x) => x.n.toLowerCase().startsWith(v)).concat(names.filter((x) => !x.n.toLowerCase().startsWith(v) && x.n.toLowerCase().includes(v))).slice(0, 7);
        ac.innerHTML = hits.length ? hits.map((x) => `<button type="button" data-bs27p="${esc(x.id)}">${TH(x.id)}<span><b>${esc(x.n.slice(0, v.length))}</b>${esc(x.n.slice(v.length))}</span></button>`).join('') : '<p>No card by that name</p>'; ac.hidden = false; };
      if (root.Find27) root.Find27.ghostify(inp, () => names.map((x) => x.n));
      inp.addEventListener('input', () => { q = inp.value; apply(); sugg(); });
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const f = ac.querySelector('[data-bs27p]'); if (f) { e.preventDefault(); f.click(); } } if (e.key === 'Escape') { ac.hidden = true; } });
      md.addEventListener('click', (e) => { const p = e.target.closest('[data-bs27p]'); if (p) { const id = p.dataset.bs27p; q = (D.UNIT_MAP[id] || {}).name || ''; inp.value = q; ac.hidden = true; apply(); const c = md.querySelector(`[data-ban="${CSS.escape(id)}"]`); if (c) { if (!c.classList.contains('ban-sel')) c.click(); c.scrollIntoView({ block: 'nearest' }); } return; }
        if (!e.target.closest('.bs27')) ac.hidden = true;
        const go = e.target.closest('[data-x="ban"]'); if (go && !go.disabled) { const sel = md.querySelector('.ban-sel[data-ban]'); if (sel) banFx(sel.dataset.ban, 'Your ban'); } }, true);
      const g = md.querySelector('[data-grid]'); if (g) new MutationObserver(apply).observe(g, { childList: true });
    } catch (e) { /* the plain picker still works */ } };
  // The squad picker: the same look, a Ground/Fleet badge and the same search bar.
  const sqUp = (box) => { try { const md = box.querySelector('.db'); if (!md || md.__q27 || !md.querySelector('[data-slots]')) return; md.__q27 = true; md.classList.add('sq27');
      const h2 = md.querySelector('.db-head h2'); const ship = h2 && /fleet|ship/i.test(h2.textContent); const head = md.querySelector('.db-head');
      if (head) head.insertAdjacentHTML('afterend', `<div class="dw27-kind ${ship ? 'fleet' : 'ground'}" style="margin:0">${svgI(ship ? 'M12 2l3 9 7 3-7 2-3 6-3-6-7-2 7-3z' : 'M12 3l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6L3 10l6-1z')}<b>${ship ? 'FLEET' : 'GROUND'}</b></div>`);
      const grid = md.querySelector('[data-grid]'); if (!grid) return; grid.insertAdjacentHTML('beforebegin', '<div class="bs27"><input type="search" placeholder="Search your cards…" aria-label="Search cards" autocomplete="off" data-bs27><div class="bs27-ac" hidden></div></div>');
      const inp = md.querySelector('[data-bs27]'); const ac = md.querySelector('.bs27-ac'); const names = [...grid.querySelectorAll('[data-pick]')].map((c) => ({ id: c.dataset.pick, n: (D.UNIT_MAP[c.dataset.pick] || {}).name || '' }));
      const apply = () => { const v = inp.value.trim().toLowerCase(); grid.querySelectorAll('[data-pick]').forEach((c) => { const n = ((D.UNIT_MAP[c.dataset.pick] || {}).name || '').toLowerCase(); c.style.display = !v || n.includes(v) ? '' : 'none'; }); };
      inp.addEventListener('input', () => { apply(); const v = inp.value.trim().toLowerCase(); if (!v) { ac.hidden = true; return; } const hits = names.filter((x) => x.n.toLowerCase().startsWith(v)).concat(names.filter((x) => !x.n.toLowerCase().startsWith(v) && x.n.toLowerCase().includes(v))).slice(0, 7);
        ac.innerHTML = hits.length ? hits.map((x) => `<button type="button" data-bs27q="${esc(x.id)}">${TH(x.id)}<span><b>${esc(x.n.slice(0, v.length))}</b>${esc(x.n.slice(v.length))}</span></button>`).join('') : '<p>No card by that name</p>'; ac.hidden = false; });
      if (root.Find27) root.Find27.ghostify(inp, () => names.map((x) => x.n));
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const f = ac.querySelector('[data-bs27q]'); if (f) { e.preventDefault(); f.click(); } } if (e.key === 'Escape') ac.hidden = true; });
      md.addEventListener('click', (e) => { const p = e.target.closest('[data-bs27q]'); if (p) { const c = grid.querySelector(`[data-pick="${CSS.escape(p.dataset.bs27q)}"]`); inp.value = ''; apply(); ac.hidden = true; if (c) { c.click(); c.scrollIntoView({ block: 'nearest' }); } return; } if (!e.target.closest('.bs27')) ac.hidden = true; }, true);
    } catch (e) { /* the plain picker still works */ } };
  new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && n.querySelector && n.querySelector('.db [data-slots]')) sqUp(n); }).observe(document.getElementById('modal-root') || document.body, { childList: true });
  new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && n.querySelector && n.querySelector('.dp-ban')) banUp(n); }).observe(document.getElementById('modal-root') || document.body, { childList: true });
  // Banned cards keep a BANNED stamp across them for the rest of the ban step.
  // Leaving a live duel or wager asks first, so nobody backs out by accident.
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.dp-ban [data-x="leave"], .db [data-x="leave"], .wg [data-wgx="leave"], .hn-result.dw27 [data-x="leave"]');
    if (!b || b.__ok27) return; e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    const wg = !!b.closest('.wg') || !!(HN.Duel && HN.Duel.prep && HN.Duel.prep.wg);
    UI.confirmBox('Leave this duel?', wg ? 'This calls off the duel for both of you. If a stake has already been agreed, leaving now counts as a loss and you lose it.' : 'This calls off the duel for both of you.', 'Leave duel').then((ok) => { if (!ok || !b.isConnected) return; b.__ok27 = true; b.click(); });
  }, true);
  // Their ban arrives as a toast ("Kaylo banned Darth Vader."): play the same animation for it.
  { const tr = document.getElementById('toast-root'); if (tr) new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) { if (n.nodeType !== 1) continue; const t = n.dataset && n.dataset.text; const mm = t && /^(.+) banned (.+)\.$/.exec(t); if (!mm || !(HN.Duel && HN.Duel.prep)) continue; const u = D.UNITS.find((x) => x.name === mm[2]); if (u) banFx(u.id, `${mm[1]}'s ban`); } }).observe(tr, { childList: true }); }
  // ---------- 2.7: Bounties tab as full cards, like the Databank ----------
  const BLOC = ['hiding out in the Dugu sector', 'in a back booth at Mos Eisley', "in Nar Shaddaa's lower levels", 'in the Kessel spice mines', 'in the Ord Mantell junkyards', 'at a Canto Bight sabacc table', "in Jedha's old city", "across Tatooine's Dune Sea", "under Cloud City's gas mines", "on Nevarro's lava flats", 'in the Corellian shipyards', 'deep in the Coruscant underworld', 'in an abandoned Hoth outpost', "in Maz Kanata's castle on Takodana", 'on the rooftops of Kijimi', 'on a Mustafar mining platform', 'at Black Spire Outpost on Batuu', "in Ryloth's canyons", 'aboard a smuggler ship near Lothal', 'in a Hutt palace on Nal Hutta'];
  const capHead = () => { try { const A = root.HNArt; const h = S(); const all = Object.keys(A.ROSTER || {}); const got = all.filter((k) => (h.captured || {})[k]).length; const pc = all.length ? Math.round((got / all.length) * 100) : 0; const tot = all.reduce((n, k) => n + ((h.captured || {})[k] | 0), 0);
    return `<div class="db27"><div><b>${got} of ${all.length}</b><small>targets captured · ${fmt(tot)} brought in</small></div><div class="v27-bar"><i style="width:${pc}%"></i><span>${pc}%</span></div></div>`; } catch (e) { return ''; } };
  if (V.capturedBody && !V.capturedBody.__bc27) { const baseCB = V.capturedBody; V.capturedBody = (...a) => { const h = baseCB(...a); if (typeof h !== 'string') return h; try {
      const box = document.createElement('div'); box.innerHTML = h;
      box.querySelectorAll('.hn-cap-row').forEach((row) => { const sp = row.querySelector('header span'); const c = sp && sp.style.color ? sp.style.color : '#5fd8ff'; const tn = sp ? sp.textContent : ''; row.style.setProperty('--tc', c); row.classList.add('bc27r');
        row.querySelectorAll('.hn-cap').forEach((cap, i) => { cap.classList.add('bc27'); const no = cap.classList.contains('no'); const nm = cap.querySelector('span:not(.stamp)'); const stp = cap.querySelector('.stamp'); const n = stp ? (/×(\d+)/.exec(stp.textContent) || [0, 1])[1] : 0; const svg = cap.querySelector('svg');
          const tsh = ({ 'Guild jobs': 'Guild job', 'Elite contracts': 'Elite', 'High-value targets': 'High value', 'Legendary contract': 'Legendary', 'Most Wanted': 'Most wanted' })[tn.trim()] || tn; cap.innerHTML = `<span class="bc27-top"><i>${esc(tsh)}</i><em>#${String(i + 1).padStart(2, '0')}</em></span><span class="bc27-art">${svg ? svg.outerHTML : ''}${no ? '<b class="bc27-q">?</b>' : ''}</span><span class="bc27-nm">${nm ? esc(nm.textContent) : '???'}</span><span class="bc27-ft">${no ? 'Wanted' : `Captured ×${n}`}</span>${no ? '' : '<b class="bc27-stamp">CAPTURED</b>'}`; }); });
      try { const A = root.HNArt; const groups = []; const seen = {}; Object.entries(A.ROSTER).forEach(([k, v]) => { if (!(v.tier in seen)) { seen[v.tier] = groups.length; groups.push([]); } groups[seen[v.tier]].push(k); });
        box.querySelectorAll('.bc27r').forEach((row, ri) => { const keys = groups[ri] || []; const caps = row.querySelectorAll('.hn-cap.bc27'); if (caps.length !== keys.length) return;
          caps.forEach((cap, ci) => { const k = keys[ci]; const v = A.ROSTER[k] || {}; cap.dataset.bc27 = k; if (cap.classList.contains('no')) return; cap.setAttribute('role', 'button'); cap.tabIndex = 0;
            cap.insertAdjacentHTML('beforeend', `<span class="bc27-back"><b>${esc(v.name || '')}</b>${v.line ? `<em>${esc(v.line)}</em>` : ''}<small>Tracked down ${esc(BLOC[h27('loc:' + k) % BLOC.length])}.</small><i>${cap.querySelector('.bc27-ft') ? esc(cap.querySelector('.bc27-ft').textContent) : ''}</i></span>`); }); }); } catch (e) { /* the cards still show */ }
      return `${capHead()}${box.innerHTML}`; } catch (e) { return h; } }; V.capturedBody.__bc27 = true; }
  document.addEventListener('click', (e) => { const c = e.target.closest && e.target.closest('.hn-cap.bc27[data-bc27]'); if (!c) return; if (c.classList.contains('no')) { c.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(0)' }], { duration: 260 }); toast('Not caught yet. Open bounty pucks to bring this one in.'); return; } c.classList.toggle('flip'); try { if (root.Sound) root.Sound.play('click'); } catch (er) { /* */ } });
  document.addEventListener('keydown', (e) => { if (e.key !== 'Enter' && e.key !== ' ') return; const c = e.target.closest && e.target.closest('.hn-cap.bc27[data-bc27]:not(.no)'); if (c) { e.preventDefault(); c.classList.toggle('flip'); } });
  { const st = document.createElement('style'); st.textContent = `.dl27-me{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;align-items:center;gap:12px;padding:12px 14px;border-radius:18px;border:1px solid color-mix(in srgb,var(--lc) 55%,#1e2c48);background:radial-gradient(120% 140% at 0 0,color-mix(in srgb,var(--lc) 18%,transparent),transparent 60%),linear-gradient(160deg,#0e1c32,#070d18);box-shadow:0 14px 30px -22px var(--lc)}
.dl27-me .pf-av{width:54px;height:54px}.dl27-id{display:grid;gap:1px;min-width:0}.dl27-id small{font:800 10px/1.2 var(--font-display);letter-spacing:.18em;text-transform:uppercase;color:#9fb3cf}.dl27-id b{font-family:var(--font-display);font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dl27-id em{font-style:normal;font-size:12px;color:var(--lc)}
.dl27-n{display:grid;justify-items:center;gap:2px;min-width:54px;padding:6px 8px;border-radius:12px;background:rgba(3,8,16,.6);border:1px solid #22365a}.dl27-n b{font:800 17px/1 var(--font-display);white-space:nowrap}.dl27-n b i{font-style:normal;color:#6b7f9c;margin:0 2px}.dl27-n small{font-size:10px;color:#9fb3cf;white-space:nowrap}
@media (max-width:420px){.dl27-me{grid-template-columns:auto minmax(0,1fr) auto}.dl27-me .dl27-n:last-child{display:none}}
.dl27-rules{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}@media (max-width:640px){.dl27-rules{grid-template-columns:repeat(2,minmax(0,1fr))}}
.dl27-c{display:flex;align-items:center;gap:8px;padding:10px;border-radius:14px;background:linear-gradient(160deg,#0c1a2e,#070e1a);border:1px solid #233658;min-width:0}.dl27-c i{flex:none;display:grid;place-items:center;width:32px;height:32px;border-radius:10px;background:rgba(255,106,74,.12);border:1px solid rgba(255,106,74,.35)}.dl27-c svg{width:18px;height:18px;fill:none;stroke:#ff8a6a;stroke-width:2;stroke-linejoin:round;stroke-linecap:round}.dl27-c span{display:grid;min-width:0}.dl27-c b{font:800 14px/1.2 var(--font-display)}.dl27-c small{font-size:11px;line-height:1.25;color:#9fb3cf}
.dl27-more{border-radius:12px;background:rgba(3,8,16,.5);border:1px solid #1e2c48;padding:0 12px}.dl27-more summary{cursor:pointer;padding:10px 0;font-size:13px;color:#bfefff;list-style-position:inside}.dl27-more p{margin:0 0 12px;font-size:13px;line-height:1.45;color:#b8cbe4}
.dl27-h{display:flex;align-items:center;gap:8px;margin-top:4px}.dl27-h b{font:800 13px var(--font-display);letter-spacing:.16em;text-transform:uppercase}.dl27-h small{color:#9fb3cf;font-size:12px}.dl27-dot{width:9px;height:9px;border-radius:50%;background:#5fe08a;box-shadow:0 0 0 0 rgba(95,224,138,.6);animation:dl27p 2s ease-out infinite}@keyframes dl27p{70%{box-shadow:0 0 0 9px rgba(95,224,138,0)}}
.dl27-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:10px}
.dl27-o{position:relative;overflow:hidden;display:grid;grid-template-columns:auto minmax(0,1fr) auto;grid-template-areas:"av who lg" "go go go";align-items:center;gap:10px 12px;padding:12px;border-radius:18px;border:1px solid color-mix(in srgb,var(--lc) 45%,#1e2c48);background:radial-gradient(120% 120% at 100% 0,color-mix(in srgb,var(--lc) 14%,transparent),transparent 60%),linear-gradient(160deg,#101828,#080b14);transition:transform .15s,box-shadow .15s}
.dl27-o>*:not(.gb){position:relative;z-index:1}.dl27-o.gb-host::after{content:'';position:absolute;inset:0;z-index:0;background:linear-gradient(90deg,rgba(6,10,20,.92),rgba(6,10,20,.72) 60%,rgba(6,10,20,.5));pointer-events:none}
@media (hover:hover){.dl27-o:not(.busy):hover{transform:translateY(-2px);box-shadow:0 14px 26px -18px var(--lc)}}
.dl27-o.busy{opacity:.72;filter:saturate(.6)}.dl27-av{grid-area:av;padding:0;border:0;background:none;cursor:pointer}.dl27-av .pf-av{width:52px;height:52px}
.dl27-who{grid-area:who;display:grid;gap:2px;min-width:0}.dl27-who>b{font-family:var(--font-display);font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dl27-who>small{font-size:12px;color:#b8cbe4;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dl27-who>small i{font-style:normal;font-weight:700}
.dl27-tags{display:flex;flex-wrap:wrap;gap:4px;margin-top:2px}.dl27-tags em{font-style:normal;font:800 9.5px/1 var(--font-display);letter-spacing:.1em;text-transform:uppercase;padding:4px 7px;border-radius:999px;white-space:nowrap}.dl27-tags .on{background:rgba(95,224,138,.14);color:#7af0a0;border:1px solid rgba(95,224,138,.4)}.dl27-tags .busy{background:rgba(255,154,60,.14);color:#ffb870;border:1px solid rgba(255,154,60,.4)}.dl27-tags .wg{background:rgba(255,210,63,.14);color:#ffe28a;border:1px solid rgba(255,210,63,.4)}.wg27c i{background:rgba(255,210,63,.12)!important;border-color:rgba(255,210,63,.35)!important}.wg27c svg{stroke:#ffd23f!important}.dl27-bal{display:flex;align-items:center;gap:8px;padding:10px 14px;border-radius:14px;background:linear-gradient(90deg,rgba(255,210,63,.12),rgba(5,10,20,.7));border:1px solid rgba(255,210,63,.35)}.dl27-bal svg{width:18px;height:18px;fill:none;stroke:#ffd23f;stroke-width:2}.dl27-bal span{color:#d8c89a;font-size:13px}.dl27-bal b{margin-left:auto;font:800 17px var(--font-display);color:#ffe28a}.dl27-tags .h-ev{background:rgba(95,216,255,.1);color:#9fe6ff;border:1px solid rgba(95,216,255,.3)}.dl27-tags .h-up{background:rgba(255,90,106,.12);color:#ff9aa6;border:1px solid rgba(255,90,106,.35)}.dl27-tags .h-dn{background:rgba(255,210,63,.1);color:#ffe28a;border:1px solid rgba(255,210,63,.3)}
.dl27-lg{grid-area:lg}.dl27-lg svg,.dl27-lg .hn-badge{width:44px;height:auto;display:block;filter:drop-shadow(0 0 8px color-mix(in srgb,var(--lc) 50%,transparent))}
.dl27-go{grid-area:go;display:grid;grid-template-columns:1fr 1fr;gap:8px}.dl27-go .hn-btn{display:flex;align-items:center;justify-content:center;gap:6px;min-height:44px;margin:0;width:100%}.dl27-go svg{width:16px;height:16px;fill:currentColor}
.dl27-empty{display:grid;justify-items:center;gap:6px;padding:22px 14px;border-radius:18px;text-align:center;background:radial-gradient(80% 90% at 50% 0,rgba(95,224,138,.1),transparent 70%),linear-gradient(160deg,#0c1a2e,#070e1a);border:1px dashed rgba(95,224,138,.35)}.dl27-empty>b{font-family:var(--font-display);letter-spacing:.1em}.dl27-empty span{font-size:13px;color:#b8cbe4;max-width:420px}
.dl27-radar{position:relative;width:96px;height:96px;border-radius:50%;background:radial-gradient(circle,rgba(95,224,138,.12),transparent 70%);border:1px solid rgba(95,224,138,.35);overflow:hidden}.dl27-radar i{position:absolute;inset:0;margin:auto;border-radius:50%;border:1px solid rgba(95,224,138,.25)}.dl27-radar i:nth-child(1){width:30%;height:30%}.dl27-radar i:nth-child(2){width:60%;height:60%}.dl27-radar i:nth-child(3){width:1px;height:100%;border:0;background:rgba(95,224,138,.2)}.dl27-radar b{position:absolute;left:50%;top:0;width:50%;height:50%;transform-origin:0 100%;background:conic-gradient(from 0deg at 0 100%,rgba(95,224,138,.55),transparent 25%);animation:dl27r 2.6s linear infinite}@keyframes dl27r{to{transform:rotate(360deg)}}
.bs27{position:relative}.bs27 input{width:100%;min-height:44px;padding:10px 14px 10px 38px;border-radius:12px;border:1px solid #2a3c5e;background:#050b14 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Ccircle cx='10' cy='10' r='6' fill='none' stroke='%239fb3cf' stroke-width='2'/%3E%3Cpath d='M15 15l5 5' stroke='%239fb3cf' stroke-width='2'/%3E%3C/svg%3E") 12px 50%/18px no-repeat;color:#eef3ff;font:inherit;font-size:15px}.bs27 input:focus{outline:none;border-color:#ff6a4a;box-shadow:0 0 0 3px rgba(255,106,74,.2)}
.bs27-ac button{display:flex!important;align-items:center;gap:10px}.bs27-ac button>span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bs27-ac[hidden]{display:none!important}.fp27-r .pf-av{width:46px!important;height:46px!important;flex:none}
.bs27-ac{position:absolute;left:0;right:0;top:calc(100% + 4px);z-index:40;display:grid;gap:2px;padding:6px;border-radius:12px;background:#08121e;border:1px solid #ff6a4a;box-shadow:0 12px 28px rgba(0,0,0,.6);max-height:260px;overflow:auto}.bs27-ac button{display:block;width:100%;text-align:left;padding:9px 10px;border:0;border-radius:8px;background:none;color:#c8d6e8;font:inherit;cursor:pointer}.bs27-ac button:hover,.bs27-ac button:focus{background:rgba(255,106,74,.14);color:#fff}.bs27-ac button b{color:#ff9a7a}.bs27-ac p{margin:6px 10px;color:#9fb3cf;font-size:13px}
.dp-cell{position:relative}.dp-cell:has(.is-banned)::after{content:'BANNED';position:absolute;left:50%;top:34%;transform:translate(-50%,-50%) rotate(-14deg);padding:3px 10px;border:3px solid #ff3a3a;border-radius:8px;background:rgba(40,0,6,.55);color:#ff4a4a;font:900 clamp(12px,3.4vw,16px)/1 var(--font-display);letter-spacing:.14em;text-shadow:0 0 8px rgba(255,40,40,.6);box-shadow:0 0 12px rgba(255,40,40,.35);pointer-events:none;z-index:2;white-space:nowrap}
.bn27{position:fixed;inset:0;z-index:100000;display:grid;place-items:center;pointer-events:none;background:radial-gradient(circle,rgba(60,0,8,.55),rgba(0,0,0,.75));animation:bn27f 1.9s ease forwards}.bn27-c{position:relative;display:grid;justify-items:center;gap:6px;animation:bn27c .45s cubic-bezier(.2,.9,.3,1.3)}.bn27-a{width:min(46vw,210px);aspect-ratio:1;border-radius:18px;overflow:hidden;border:3px solid #ff3a3a;box-shadow:0 0 40px -6px #ff3a3a;filter:grayscale(.6) brightness(.7);animation:bn27g .9s .35s ease forwards}.bn27-a svg{width:100%;height:100%;display:block}
.bn27-s{position:absolute;top:34%;left:50%;transform:translate(-50%,-50%) rotate(-14deg) scale(2.6);opacity:0;padding:4px 16px;border:4px solid #ff3a3a;border-radius:10px;font:900 clamp(26px,8vw,40px)/1 var(--font-display);letter-spacing:.14em;color:#ff4a4a;background:rgba(20,0,4,.85);text-shadow:0 0 12px #ff3a3a;animation:bn27s .32s .38s cubic-bezier(.3,1.5,.5,1) forwards}.bn27-n{font:800 18px var(--font-display);color:#fff;text-shadow:0 2px 6px #000}.bn27 small{font:800 11px var(--font-display);letter-spacing:.2em;text-transform:uppercase;color:#ff9a9a}
@keyframes bn27f{0%{opacity:0}10%,82%{opacity:1}100%{opacity:0}}@keyframes bn27c{0%{transform:scale(.5) rotate(-6deg);opacity:0}100%{transform:none;opacity:1}}@keyframes bn27s{to{transform:translate(-50%,-50%) rotate(-14deg) scale(1);opacity:1}}@keyframes bn27g{to{filter:grayscale(1) brightness(.45)}}@media (prefers-reduced-motion:reduce){.bn27,.bn27 *{animation-duration:.01s!important}}
.modal.db-modal{background:radial-gradient(120% 50% at 50% 0,rgba(255,106,74,.13),transparent 60%),linear-gradient(170deg,#101826,#070b14)!important;border:1px solid rgba(255,106,74,.45)!important;box-shadow:0 24px 60px -20px rgba(255,90,60,.35)}
.db-modal .db-head .eyebrow{color:#ff8a6a;letter-spacing:.16em}.db-modal .db-head h2{font-family:var(--font-display);letter-spacing:.04em}.db-modal .db-time{background:rgba(255,106,74,.14);border-color:rgba(255,106,74,.5);color:#ffd0c0}
.db-modal .db-note{padding:10px 12px;border-radius:12px;background:rgba(5,10,20,.7);border:1px solid #22365a}.db-modal .dp-bans{padding:8px 12px;border-radius:12px;background:rgba(255,58,58,.1);border:1px solid rgba(255,58,58,.4);color:#ffb0b0}.db-modal .dp-bans b{color:#fff}
.sq27 .db-slots{gap:8px}.sq27 .db-slot{border-radius:14px;padding:8px 2px;background:rgba(5,10,20,.75);border:1px dashed rgba(255,154,60,.35)}.sq27 .db-slot i{display:grid;place-items:center;width:44px;height:44px;border-radius:12px;border:1px dashed rgba(255,154,60,.4)}.sq27 .db-slot i::after{content:'+';font:700 20px var(--font-display);color:#ffb35c}
.sq27 .db-slot.on{border:1px solid #ff9a3c;background:linear-gradient(170deg,rgba(255,154,60,.18),rgba(5,10,20,.8));box-shadow:0 0 16px -6px #ff9a3c}.sq27 .db-slot .mini{width:52px;height:52px;border-radius:12px}.sq27 .db-slot small{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10.5px}
.db-modal .db-foot{position:sticky;bottom:0;z-index:5;padding:12px 0;background:linear-gradient(0deg,#070b14 70%,transparent)}.db-modal .db-foot .btn-primary{background:linear-gradient(180deg,#ffd23f,#ffb000);color:#1a1000;border-color:#ffd23f}
.dw27 .result-title{margin-bottom:0!important}.dw27-kind{justify-self:center;display:flex;width:max-content;align-items:center;gap:8px;margin:2px auto 0;padding:7px 18px 7px 12px;border-radius:999px;font:900 clamp(18px,5.4vw,24px)/1 var(--font-display);letter-spacing:.16em;animation:dw27k .5s cubic-bezier(.2,.9,.3,1.3)}.dw27-kind svg{width:22px;height:22px;fill:currentColor}.dw27-kind.ground{color:#ffb35c;background:rgba(255,154,60,.14);border:2px solid #ff9a3c;box-shadow:0 0 18px -4px #ff9a3c}.dw27-kind.fleet{color:#7fe0ff;background:rgba(95,216,255,.12);border:2px solid #5fd8ff;box-shadow:0 0 18px -4px #5fd8ff}.dw27-kind em{font-style:normal;font-size:.55em;letter-spacing:.12em;padding:3px 8px;border-radius:999px;background:#ffd23f;color:#1a1000}.dw27 .dw27-kw{color:#fff;text-transform:uppercase;letter-spacing:.06em}@keyframes dw27k{0%{transform:scale(.6);opacity:0}100%{transform:none;opacity:1}}@media (prefers-reduced-motion:reduce){.dw27-kind{animation:none}}.dw27-vs{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:8px;margin:4px 0}.dw27-p{display:grid;justify-items:center;gap:3px;min-width:0;padding:10px 6px;border-radius:16px;background:radial-gradient(100% 100% at 50% 0,color-mix(in srgb,var(--lc) 16%,transparent),transparent 70%),rgba(3,8,16,.6);border:1px solid color-mix(in srgb,var(--lc) 40%,#1e2c48)}.dw27-p .pf-av{width:64px;height:64px}.dw27-p b{max-width:100%;font-family:var(--font-display);font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dw27-p small{font-size:11px;color:var(--lc)}
.dw27-mid{position:relative;display:grid;place-items:center;width:52px;height:52px}.dw27-mid b{position:relative;font:900 16px var(--font-display);color:#fff;text-shadow:0 0 12px #ff6a4a}.dw27-ring{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}.dw27-ring circle{fill:none;stroke:rgba(255,255,255,.1);stroke-width:3}.dw27-ring .p{stroke:#ff8a5a;stroke-linecap:round;stroke-dasharray:119.4;stroke-dashoffset:0;animation:dw27t var(--t) linear forwards}@keyframes dw27t{to{stroke-dashoffset:119.4}}
.dw27-vs.fleet .dw27-mid b{color:#e6f8ff;text-shadow:0 0 12px #5fd8ff,0 0 4px #5fd8ff}.dw27-vs.fleet .dw27-ring .p{stroke:#5fd8ff}.dw27-vs.fleet .dw27-p{background:radial-gradient(1px 1px at 20% 30%,#fff8,transparent),radial-gradient(1px 1px at 70% 60%,#fff6,transparent),radial-gradient(1px 1px at 40% 80%,#fff5,transparent),radial-gradient(100% 100% at 50% 0,rgba(95,216,255,.16),transparent 70%),#030a18;border-color:rgba(95,216,255,.45)}.dw27-sh{position:absolute;inset:-12px;width:calc(100% + 24px);height:calc(100% + 24px);fill:#5fd8ff;stroke:#5fd8ff;stroke-width:1.2;opacity:.55}
.rs27-divs{margin:6px 0 0;padding:8px 10px;border-radius:14px;background:rgba(255,210,63,.07);border:1px solid rgba(255,210,63,.35)}.rs27-divs small{display:block;text-align:center;font:800 10.5px var(--font-display);letter-spacing:.1em;text-transform:uppercase;color:#ffd23f;margin-bottom:6px}.rs27-divs div{display:flex;flex-wrap:wrap;justify-content:center;gap:6px}.rs27-divs span{display:flex;gap:6px;align-items:baseline;padding:4px 10px;border-radius:999px;background:#0a1426;border:1px solid #2a3c5e;font-size:12.5px}.rs27-divs em{font-style:normal;color:#9fd8ff}
body.dw27-focus>:not(#modal-root):not(#toast-root),body.dw27-focus>:not(#modal-root):not(#toast-root) *,body.dw27-focus>:not(#modal-root):not(#toast-root) *::before,body.dw27-focus>:not(#modal-root):not(#toast-root) *::after{animation-play-state:paused!important}
.dw27-pulse{position:absolute;inset:4px;border-radius:50%;border:2px solid #5fd8ff;animation:dw27pu 1.6s ease-out infinite}@keyframes dw27pu{0%{transform:scale(.7);opacity:1}100%{transform:scale(1.25);opacity:0}}
.dw27-steps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin:2px 0 0;padding:0;list-style:none;counter-reset:s}.dw27-steps li{counter-increment:s;display:grid;justify-items:center;gap:4px;font:800 10px/1.1 var(--font-display);letter-spacing:.08em;text-transform:uppercase;color:#6b7f9c}.dw27-steps li::before{content:counter(s);display:grid;place-items:center;width:24px;height:24px;border-radius:50%;border:2px solid #2a3c5e;background:#0a1426;color:#8fa2bd;font-size:11px}.dw27-steps li.done{color:#7af0a0}.dw27-steps li.done::before{content:'✓';border-color:#5fe08a;background:#0c2a1a;color:#7af0a0}.dw27-steps li.on{color:#bfefff}.dw27-steps li.on::before{border-color:#5fd8ff;box-shadow:0 0 10px #5fd8ff;color:#fff}
@media (prefers-reduced-motion:reduce){.dl27-dot,.dl27-radar b,.dw27-pulse{animation:none}}
.pf27m.modal{padding-top:0}.pf27 .pf-x{position:absolute;top:10px;right:-8px;z-index:6;margin:0;background:rgba(5,10,20,.75);backdrop-filter:blur(4px)}
.pf27 .pf-top{position:relative;overflow:hidden;margin:0 -22px;padding:84px 18px 14px;border-radius:0;border:0;border-bottom:1px solid color-mix(in srgb,var(--gc) 60%,transparent);background:linear-gradient(135deg,color-mix(in srgb,var(--gc) 30%,#0a1626),#060c18)}
.pf27 .pf-top>*:not(.gb):not(.pf27-sky){position:relative;z-index:2}.pf27 .pf-top>.gb{z-index:0}.pf27-sky{position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(180deg,transparent 0,transparent 30%,rgba(5,9,18,.55) 58%,rgba(5,9,18,.94) 100%)}
.pf27 .pf-top:not(.gb-host)::before{content:'';position:absolute;inset:0;z-index:0;background:radial-gradient(1px 1px at 12% 20%,#fff8,transparent),radial-gradient(1px 1px at 40% 12%,#fff6,transparent),radial-gradient(1.5px 1.5px at 70% 28%,#fff9,transparent),radial-gradient(1px 1px at 88% 10%,#fff6,transparent),radial-gradient(120% 90% at 80% 0,color-mix(in srgb,var(--gc) 35%,transparent),transparent 60%)}
.pf27 .pf-top .pf-av.lg{margin-top:-46px;box-shadow:0 0 0 4px #070d18;border-radius:50%}.pf27 .pf-lg{display:flex!important;align-items:center;gap:6px;justify-self:start;padding:4px 10px 4px 4px;border-radius:999px;background:rgba(3,8,16,.7);border:1px solid color-mix(in srgb,var(--gc) 40%,#1e2c48)}.pf27 .pf-lg .hn-badge,.pf27 .pf-lg>svg{width:30px!important;height:30px!important;flex:none}.pf27 .pf-lg small{font-size:11.5px;color:#dfe9f6;white-space:nowrap}.pf27 .pf-lg{width:auto!important;max-width:100%;min-width:0;box-sizing:border-box}.pf27 .pf-id h2{font-size:clamp(20px,5.6vw,26px);text-shadow:0 2px 8px #000}.pf27 .pf-id .eyebrow{color:var(--gc)}
.pf27 .pc-tiles,.pf27 .pf-stats{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:8px!important}@media (max-width:440px){.pf27 .pc-tiles,.pf27 .pf-stats{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
.pf27 .st27{position:relative;display:grid!important;justify-items:start!important;text-align:left!important;gap:2px!important;padding:12px 12px 10px!important;border-radius:14px!important;border:1px solid color-mix(in srgb,var(--sc) 35%,#1e2c48)!important;border-top:3px solid var(--sc)!important;background:radial-gradient(120% 120% at 100% 0,color-mix(in srgb,var(--sc) 12%,transparent),transparent 60%),linear-gradient(160deg,#0c1a2e,#070e1a)!important;overflow:hidden}
.pf27 .st27 b{font:800 20px/1.1 var(--font-display)!important;color:#fff;max-width:calc(100% - 24px);white-space:nowrap}@supports (container-type:inline-size){.st27{container-type:inline-size}.pf27 .st27 b{font-size:clamp(14px,18cqw,20px)!important}}.pf27 .st27 span{font-size:11px!important;color:#9fb3cf!important}.st27-i{position:absolute;right:8px;top:8px;width:22px;height:22px;opacity:.85}.st27-i svg{width:100%;height:100%;fill:none;stroke:var(--sc);stroke-width:2;stroke-linejoin:round;stroke-linecap:round}
.rr27{display:grid;gap:6px}.rr27-r{display:grid;grid-template-columns:34px minmax(0,1fr) auto auto;align-items:center;gap:10px;padding:8px 10px;border-radius:12px;text-align:left;background:rgba(5,10,20,.7);border:1px solid #1e2c48;border-left:3px solid #5fd8ff}.rr27-r.w{border-left-color:#5fe08a}.rr27-r.l{border-left-color:#ff6a5a}.rr27-r.d,.rr27-r.r{border-left-color:#9fb3cf}
.rr27-p{display:grid;place-items:center;width:30px;height:30px;border-radius:9px;font:900 13px var(--font-display);background:#0a1426;color:#9fb3cf}.w .rr27-p{background:#0c2a1a;color:#7af0a0}.l .rr27-p{background:#2a0e0e;color:#ff8a7a}
.rr27-m{display:grid;min-width:0}.rr27-m b{font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rr27-m small{font-size:11.5px;color:#9fb3cf;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rr27-r em{font-style:normal;font:800 13px var(--font-display)}.rr27-r em.up{color:#7af0a0}.rr27-r em.dn{color:#ff8a7a}.rr27-t{font-size:10.5px;color:#6b7f9c;white-space:nowrap}
.bc27r{border-color:color-mix(in srgb,var(--tc) 40%,#1e2c48)!important;background:radial-gradient(120% 60% at 0 0,color-mix(in srgb,var(--tc) 10%,transparent),transparent 60%),linear-gradient(170deg,#0c1626,#060b14)!important}
.bc27r .list{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(min(30%,132px),1fr))!important;gap:10px!important}
@media (max-width:374px){.bc27r .list{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
.hn-cap.bc27{position:relative;display:grid!important;justify-items:stretch!important;align-content:start;grid-template-rows:auto 1fr auto auto;gap:0!important;padding:0!important;aspect-ratio:auto!important;border-radius:12px!important;overflow:hidden;background:linear-gradient(170deg,color-mix(in srgb,var(--tc) 22%,#0c1626),#05080f)!important;border:2px solid color-mix(in srgb,var(--tc) 70%,#000)!important;box-shadow:0 10px 20px -14px var(--tc),inset 0 0 0 1px rgba(255,255,255,.06);transition:transform .15s}
@media (hover:hover){.hn-cap.bc27:hover{transform:translateY(-3px)}}
.bc27-top{display:flex;justify-content:space-between;align-items:center;gap:4px;padding:5px 7px;background:linear-gradient(90deg,color-mix(in srgb,var(--tc) 55%,#000),color-mix(in srgb,var(--tc) 20%,#000));font:800 8.5px/1.1 var(--font-display);letter-spacing:.08em;text-transform:uppercase;color:#fff}.bc27-top i{font-style:normal;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bc27-top em{font-style:normal;opacity:.8}
.bc27-art{position:relative;display:block;aspect-ratio:1;background:radial-gradient(70% 70% at 50% 35%,color-mix(in srgb,var(--tc) 30%,transparent),transparent 70%),repeating-linear-gradient(0deg,rgba(255,255,255,.03) 0 1px,transparent 1px 3px)}.bc27-art svg{position:absolute;inset:6% 6% 0;width:88%!important;height:94%!important;display:block}
.bc27.no .bc27-art svg{filter:brightness(.25) saturate(0)}.bc27-q{position:absolute;inset:0;display:grid;place-items:center;font:900 clamp(24px,7vw,34px) var(--font-display);color:color-mix(in srgb,var(--tc) 70%,#fff);opacity:.55}
.bc27-nm{display:grid;place-items:center;min-height:calc(2.4em + 8px);padding:6px 5px 2px;text-align:center;font:800 11.5px/1.2 var(--font-display);color:#fff;overflow-wrap:anywhere;background:rgba(0,0,0,.35)}.bc27.no .bc27-nm{color:#6b7f9c;letter-spacing:.2em}
.bc27-ft{display:block;padding:2px 6px 7px;text-align:center;font-size:10px;color:#9fb3cf;background:rgba(0,0,0,.35)}.bc27:not(.no) .bc27-ft{color:color-mix(in srgb,var(--tc) 70%,#fff);font-weight:700}
.hn-cap.bc27[data-bc27]:not(.no){cursor:pointer}.bc27-back{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;justify-content:center;gap:5px;padding:9px 8px;text-align:center;background:radial-gradient(90% 70% at 50% 0,color-mix(in srgb,var(--tc) 28%,transparent),transparent 70%),linear-gradient(170deg,#0c1626,#05080f);border-radius:10px;opacity:0;transform:rotateY(90deg);transition:transform .28s ease,opacity .2s;pointer-events:none;overflow:hidden}
.bc27-back b{font:800 12px/1.15 var(--font-display);color:#fff}.bc27-back em{font-style:italic;font-size:11px;line-height:1.3;color:#e8eef8}.bc27-back small{font-size:10.5px;line-height:1.3;color:color-mix(in srgb,var(--tc) 60%,#fff)}.bc27-back i{font-style:normal;font:800 9.5px var(--font-display);letter-spacing:.12em;text-transform:uppercase;color:#ffb35c}
.hn-cap.bc27.flip .bc27-back{opacity:1;transform:none}.hn-cap.bc27.flip>:not(.bc27-back){visibility:hidden}.hn-cap.bc27[data-bc27]:not(.no)::after{content:'↻';position:absolute;right:5px;bottom:4px;z-index:6;font-size:11px;color:color-mix(in srgb,var(--tc) 70%,#fff);opacity:.8}
.bc27-stamp{position:absolute;top:34%;left:50%;transform:translate(-50%,-50%) rotate(-14deg);padding:2px 7px;border:2px solid #ff9a2a;border-radius:5px;font:900 10px/1.2 var(--font-display);letter-spacing:.14em;color:#ffb35c;background:rgba(10,6,2,.7);pointer-events:none}`; document.head.appendChild(st); }
})(window);

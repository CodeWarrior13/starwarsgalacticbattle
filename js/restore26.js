// Account restore (Dec 6, 2026). A bad update (Dec 5 11:37 PM to Dec 6 8:23 AM Central) could start a
// player over at level 1 and overwrite their cloud save. Every HoloNet pilot (level 25+) still has their
// public profile on the server, which lists every card they owned (level, stars, holo finish, skin), their
// squads, level, rating, profile look, guild and badges. When a signed-in player opens the game far below
// the level their profile shows, this offers to rebuild the account from it. It asks first, runs once per
// account, and never runs for anyone whose game matches their profile.
(function (root) {
  'use strict';
  const D = root.GameData;
  const UI = () => root.UI;
  const HN_IDS = ['hn_krrsantan', 'hn_pre_vizsla', 'hn_armorer', 'hn_fennec', 'hn_aurra', 'hn_paz', 'hn_embo', 'hn_fang', 'hn_gauntlet', 'hn_outrider'];
  const HOLO = { s: 'silver', g: 'gold', k: 'kyber', p: 'prism', x: 'galactic' };
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } return null; };
  const fmt = (n) => Math.round(n).toLocaleString('en-US');

  function decodeCol(str) {
    const units = {}; const hn = {};
    for (const part of String(str || '').split(',')) {
      const [id, a, b, h, k] = part.split('.');
      if (!id || (!D.UNIT_MAP[id] && !HN_IDS.includes(id))) continue;
      const lv = Math.max(1, Math.min(D.MAX_LEVEL || 50, +a || 1)); const st = Math.max(1, Math.min(D.MAX_STARS || 7, +b || 1));
      if (HN_IDS.includes(id)) { hn[id] = { level: lv, stars: st, shards: 0 }; continue; }
      const u = { level: lv, stars: st, shards: 0 };
      if (HOLO[h]) { u.holo = 1; u.hf = HOLO[h]; }
      if (k === 'k') u.sk = 1;
      units[id] = u;
    }
    return { units, hn };
  }
  // A fair restock of currencies (the profile doesn't record them), scaled by account level.
  const pack = (lvl) => ({ credits: 25000 * lvl, crystals: 60 * lvl, beskar: 800 * lvl, aurodium: 4 * lvl });

  // Badges the profile listed are kept with the save, so a restored player shows every badge they had
  // even where the counter behind it (battles won, crates opened, tower floors...) started over.
  const bkey = (b) => (b && (b.id || String(b.name || '').split(' · ')[0])) || '';
  function keepBadges(s, ball) {
    const k = s.kept26 = s.kept26 || { ball: [] };
    const have = new Set(k.ball.map(bkey));
    for (const b of ball || []) {
      if (!b || !b.name || have.has(bkey(b))) continue;
      have.add(bkey(b));
      k.ball.push({ id: String(b.id || ''), tier: b.tier | 0 || 1, icon: String(b.icon || 'badge'), name: String(b.name).slice(0, 60), desc: String(b.desc || '').slice(0, 90), ...(b.level ? { level: b.level | 0 } : {}), ...(b.secret ? { secret: true } : {}) });
    }
    k.ball = k.ball.slice(0, 120);
  }
  function keptHook(list, s) {
    const kept = s && s.kept26 && s.kept26.ball; if (!kept || !kept.length) return;
    const at = new Map(list.map((x) => [bkey(x), x]));
    for (const b of kept) {
      const x = at.get(bkey(b));
      if (x) { if (!(x.have >= x.need)) x.have = x.need; continue; }
      list.push({ ...b, have: 1, need: 1 });
    }
  }
  const hookUp = () => { const U = root.UI; if (!U || !U.hooks || !U.hooks.post) return setTimeout(hookUp, 500); if (!U.hooks.post.includes(keptHook)) U.hooks.post.push(keptHook); };
  hookUp();
  // Leagues reached, from the best rating (frames, the Legend title and badge come from these).
  function setLeagues(h, best) {
    const HN = root.HN; if (!HN || !Array.isArray(HN.DIVS) || !best) return;
    const reach = HN.DIVS.filter((d) => best >= d.min);
    h.leagues = [...new Set([...(h.leagues || []), ...reach.map((d) => d.league).filter((l) => l !== 'bronze')])];
    h.divs = [...new Set([...(h.divs || []), ...reach.map((d) => d.key)])];
  }

  async function run() {
    const P = root.Player; const A = root.Account;
    if (!P || !P.state || !A || !A.meta) return;
    const m = A.meta(); if (!m || !m.uid) return;
    if (ls(`swcg-restore26-${m.uid}`)) return;
    const local = (P.state.account && P.state.account.level) | 0;
    if (local >= 25) return;
    let doc = null;
    try {
      if (root.__hnLoadFb && !root.__hnFb) await root.__hnLoadFb();
      const F = root.__hnFb; if (!F) return;
      await F.signedIn();
      const d = await F.fs.doc(`hn/live/arena/${m.uid}`).get();
      if (!d.exists) return;
      doc = d.data();
    } catch (e) { return; }
    const lvl = doc.level | 0;
    if (lvl < 25 || lvl < local + 10) return;
    const col = decodeCol(doc.col);
    const nCards = Object.keys(col.units).length;
    if (!nCards) return;
    const cash = pack(lvl);
    const ball = Array.isArray(doc.ball) ? doc.ball : [];
    const allWorlds = ball.some((b) => b && (b.id === 'hero' || b.id === 'liberator'));
    const holos = Object.values(col.units).filter((u) => u.holo).length;
    const ok = await UI().confirmBox('Restore your account?',
      `A bad update on Dec 6 could start accounts over. Your HoloNet profile still has your progress: level ${lvl}, ${nCards} cards${holos ? ` (${holos} holo)` : ''}${Object.keys(col.hn).length ? `, ${Object.keys(col.hn).length} HoloNet cards` : ''}, rating ${fmt(doc.rating || 0)}${doc.tag ? `, callsign ${doc.tag}` : ''}${doc.guild ? ', your guild' : ''}${allWorlds ? ', every world liberated' : ''}, your squads and profile look. Plus a restock of ${fmt(cash.credits)} credits, ${fmt(cash.crystals)} Kyber, ${fmt(cash.beskar)} Beskar and ${fmt(cash.aurodium)} Aurodium. Sorry about this. Tap Restore to get it back.`, 'Restore');
    if (!ok) { ls(`swcg-restore26-${m.uid}`, 'declined'); return; }
    const s = P.state;
    s.account = { ...(s.account || {}), level: lvl, xp: 0 };
    s.units = col.units;
    const ids = (arr) => (Array.isArray(arr) ? arr.map((e) => (e && e.id) || e).filter((id) => s.units[id]) : []);
    const g = ids(doc.ground), f = ids(doc.fleet);
    s.squads = { ...(s.squads || {}), character: g.length ? g : Object.keys(s.units).filter((id) => D.UNIT_MAP[id].kind !== 'ship').slice(0, 5), ship: f.length ? f : Object.keys(s.units).filter((id) => D.UNIT_MAP[id].kind === 'ship').slice(0, 5) };
    s.credits = (s.credits | 0) + cash.credits; s.crystals = (s.crystals | 0) + cash.crystals; s.aurodium = (s.aurodium | 0) + cash.aurodium;
    s.tutorial = { ...(s.tutorial || {}), done: true, fresh: false };
    if (allWorlds) { s.planets = {}; for (const p of D.PLANETS) s.planets[p.id] = p.stages.length; }
    // Card skins that were being worn.
    const sk = Object.keys(s.units).filter((id) => s.units[id].sk);
    if (sk.length) { s.sd26 = s.sd26 || {}; s.sd26.own = s.sd26.own || {}; s.skins26 = s.skins26 || { eq: {}, show: true }; s.skins26.eq = s.skins26.eq || {}; for (const id of sk) { s.sd26.own['skin:' + id] = 1; s.skins26.eq[id] = true; delete s.units[id].sk; } }
    // HoloNet: rating, ranked record, profile look, guild, HoloNet cards and Beskar.
    const h = s.hn = s.hn || {};
    h.seen = true;
    h.rating = doc.rating || h.rating || 800;
    const st = doc.st || {};
    h.best = Math.max(st.best || 0, h.rating);
    h.wins = st.w | 0; h.losses = st.l | 0;
    h.cards = { ...(h.cards || {}), ...col.hn };
    h.beskar = (h.beskar | 0) + cash.beskar;
    h.prof = { ...(h.prof || {}), tag: doc.tag || '', av: doc.av || '', frame: doc.frame || 'recruit', ban: doc.ban || '', ...(doc.ti ? { ti: doc.ti } : {}) };
    if (doc.guild) h.guild = doc.guild;
    keepBadges(s, ball);
    setLeagues(h, h.best);
    s.restored26 = { at: Date.now(), from: 'arena', level: lvl, cards: nCards };
    P.save();
    ls(`swcg-restore26-${m.uid}`, 'done');
    try { if (A.upload) await A.upload(true); } catch (e) { /* saves on the next sync */ }
    try { ls('swcg-acct-msg', `Welcome back! Your account is restored (level ${lvl}, ${nCards} cards).`); } catch (e) { /* */ }
    location.reload();
  }
  // One-time top-up for the owner's account (approved Dec 6): what the HoloNet profile never recorded.
  // Snow Day doors 1-7 opened with their cosmetics, every Christmas stall cosmetic, and the currencies
  // the owner remembers (Aurodium 1,120; at least 1,000 Kyber).
  const OWNER = 'M8I8PJMG2uNFh6EKzANDCgfwE053';
  function topup() {
    const P = root.Player; const A = root.Account; const SD = root.SnowDay; const SDD = root.SnowDayData;
    if (!P || !P.state || !A || !A.meta || !SD || !SDD || !SD.grantOwn) return;
    const m = A.meta(); if (!m || m.uid !== OWNER) return;
    if (ls(`swcg-topup26-${m.uid}`)) return;
    if ((P.state.account.level | 0) < 25) return; // only after the restore has run
    try { SD.state(0); } catch (e) { /* sets up the Snow Day save */ }
    const sd = P.state.sd26; if (!sd || !Array.isArray(sd.d)) return;
    const COS = new Set(['banner', 'skin', 'pfp', 'back', 'frame', 'shot', 'win', 'crate']);
    for (let i = 0; i < 7; i++) {
      sd.d[i] = 1;
      for (const [t, v] of SDD.DAYS[i].r) if (COS.has(t)) SD.grantOwn(`${t}:${v}`);
    }
    for (const k of ['skin:falcon', 'banner:Gingerbread Cantina', 'frame:Ornament Ring', 'shot:Ornament Shot']) SD.grantOwn(k);
    P.state.aurodium = Math.max(P.state.aurodium | 0, 1120);
    P.state.crystals = Math.max(P.state.crystals | 0, 1000);
    P.save();
    ls(`swcg-topup26-${m.uid}`, 'done');
    try { if (UI().toast) UI().toast('Snow Day doors 1-7 and your Christmas items are back.'); } catch (e) { /* */ }
    try { if (A.upload) A.upload(true); } catch (e) { /* */ }
  }
  // Second top-up (Dec 6, from the owner's list): card backs, win screens, battle intro, crate theme,
  // titles, frames, every attack colour that could be owned by now, and the finished Harvest Hunt.
  function topup2() {
    const P = root.Player; const A = root.Account; const SD = root.SnowDay; const HN = root.HN;
    if (!P || !P.state || !A || !A.meta || !SD || !SD.grantOwn || !HN || !HN.S) return;
    const m = A.meta(); if (!m || m.uid !== OWNER) return;
    if (ls(`swcg-topup26b-${m.uid}`) || !ls(`swcg-topup26-${m.uid}`)) return;
    if ((P.state.account.level | 0) < 25) return;
    const h = HN.S(); h.cos = h.cos || {}; const c = h.cos; c.own = c.own || {}; c.t = c.t || {}; c.seen = c.seen || {};
    for (const k of ['cb:mustafar', 'cb:beskar', 'cb:stationplans', 'cb:hyperspace', 'cb:coruscant', 'cb:cloudcity', 'cb:kessel', 'wi:boonta', 'wi:lib_cloud_city_gala', 'in:asteroid_chase', 'pa:bacta']) { c.own[k] = 1; if (c.seen[k] == null) c.seen[k] = 0; }
    for (const id of ['smuggler', 'scoundrel']) c.t[id] = ['silver', 'gold', 'kyber'];
    for (const k of ['back:R2-D2 Wrapping Paper', 'back:Droid Pair Wrapping Paper']) SD.grantOwn(k);
    h.soc = h.soc || {}; h.soc.frames = [...new Set([...(h.soc.frames || ['recruit']), 'squadron', 'recruiter', 'linked'])];
    const b = P.state.b25 = P.state.b25 || {}; b.own = b.own || {};
    for (const id of ['kyber', 'sith', 'gold', 'teal', 'emerald', 'amethyst', 'darksaber', 'prism', 'lava', 'hoth', 'dusk', 'mist', 'nebula', 'spice', 'carbonite', 'dune', 'harvest', 'sd_candy', 'sd_ginger', 'sd_ornament']) b.own[id] = 1;
    const hv = P.state.hv25 = P.state.hv25 || {}; hv.d = [1, 1, 1, 1, 1, 1, 1]; hv.paid = 1; hv.p = hv.p || {};
    P.state.linked = P.state.linked || true;
    if (HN.save) HN.save();
    P.save();
    ls(`swcg-topup26b-${m.uid}`, 'done');
    try { if (UI().toast) UI().toast('Your card backs, titles, frames, blasters and Harvest relics are back.'); } catch (e) { /* */ }
    try { if (A.upload) A.upload(true); } catch (e) { /* */ }
  }
  // Third top-up (Dec 6, from the owner's list): every badge the profile showed, the titles that go with
  // them (Legend included), every hidden piece found and every code entered, the 53-day login streak,
  // and the guild checked against the server.
  let busy3 = false;
  async function topup3() {
    const P = root.Player; const A = root.Account; const HN = root.HN;
    if (busy3 || !P || !P.state || !A || !A.meta || !HN || !HN.S) return;
    const m = A.meta(); if (!m || m.uid !== OWNER) return;
    if (ls(`swcg-topup26c-${m.uid}`) || !ls(`swcg-topup26b-${m.uid}`)) return;
    if ((P.state.account.level | 0) < 25) return;
    busy3 = true;
    let doc = null;
    try { if (root.__hnLoadFb && !root.__hnFb) await root.__hnLoadFb(); const F = root.__hnFb; if (F) { await F.signedIn(); const d = await F.fs.doc(`hn/live/arena/${m.uid}`).get(); if (d.exists) doc = d.data(); } } catch (e) { doc = null; }
    const s = P.state; const h = HN.S();
    const ball = (doc && Array.isArray(doc.ball)) ? doc.ball : [];
    keepBadges(s, ball);
    const has = (id) => (s.kept26.ball || []).some((b) => b.id === id);
    // Guild: membership lives on the profile row; put it back if the save lost it.
    if (doc && doc.guild && (!h.guild || (/^npc_/.test(h.guild) && !/^npc_/.test(doc.guild)))) h.guild = doc.guild;
    // Leagues up to Legend (the Legend title, badge and league frames).
    h.best = Math.max(h.best | 0, (doc && doc.st && doc.st.best) | 0, h.rating | 0);
    setLeagues(h, h.best);
    h.leagues = [...new Set([...(h.leagues || []), 'silver', 'gold', 'kyber', 'legend'])];
    // Every hidden piece found and every code entered.
    const ten = () => Array.from({ length: 10 }, (_, i) => i);
    const z = s.z = s.z || {}; z.kt = z.kt || [];
    Object.assign(z, { hf: ten(), hp: 1, cf: ten(), ca: ten(), cc: 1, ccV: 2, kf: ten(), ka: ten(), kc: 1 });
    const flag = { xq_dad: 'f', xq_jj: 'j', xq_jjh: 'jh', xq_kr: 'k', xq_sv: 'b', xq_m4: 'm4', xq_m5: 'm5', xq_ss: 'ss' };
    for (const [id, k] of Object.entries(flag)) if (has(id)) z[k] = 1;
    if (z.k && !z.km) z.km = 11.9;
    try { if (P.grantCard && !s.units.holo_gatekeeper) P.grantCard('holo_gatekeeper', false); } catch (e) { /* */ }
    try { if (P.grantCard && z.k && !s.units.falcon_kessel) P.grantCard('falcon_kessel', false); } catch (e) { /* */ }
    if (has('secret_found') || has('secret_all')) { s.secret = s.secret || {}; s.secret.found = true; if (has('secret_all')) { s.secret.beaten = s.secret.beaten || {}; for (const b of (root.GameData.SECRET_BOSSES || [])) s.secret.beaten[b.id] = s.secret.beaten[b.id] || 1; } }
    // Titles: Rookie, Legend, Liberator, Recruiter, plus any title whose badge was on the profile.
    h.cos = h.cos || {}; const c = h.cos; c.t = c.t || {}; c.seen = c.seen || {}; c.kit = c.kit || 1;
    const T = { rookie: 'silver', legend: 'aurora', liberator: 'holo', recruiter: 'silver' };
    if (has('b25_high_roller')) T.high_roller = 'gold';
    if (has('b25_guardian')) T.guardian = 'kyber';
    for (const [id, tier] of Object.entries(T)) if (!c.t[id]) { c.t[id] = [tier]; c.seen['ti:' + id] = 1; }
    s.invites = s.invites || { paid: 0, n: 0 }; s.invites.squad = true; s.invites.recruiter = true;
    // Daily login streak: 53 days, carried on through today.
    const d = s.daily = s.daily || { streak: 0, last: null, best: 0 };
    const today = P.dayKey(); const y = new Date(); y.setDate(y.getDate() - 1);
    if (d.last === today) d.streak = Math.max(d.streak | 0, 54);
    else { d.streak = Math.max(d.streak | 0, 53); d.last = P.dayKey(y); }
    d.best = Math.max(d.best | 0, d.streak);
    try { if (root.UI && root.UI.markFeatSeen) for (const id of ['xq_hp', 'xq_cc', 'xq_ky', ...Object.keys(flag)]) root.UI.markFeatSeen(id); } catch (e) { /* */ }
    if (HN.save) HN.save();
    P.save();
    ls(`swcg-topup26c-${m.uid}`, 'done');
    busy3 = false;
    try { if (UI().toast) UI().toast('Your badges, titles, codes and 53-day login streak are back.'); } catch (e) { /* */ }
    try { if (A.upload) A.upload(true); } catch (e) { /* */ }
  }
  // Fourth top-up (Dec 6, from the owner's list): the Guild Banner, Legend's Halo, Raid Breaker and Season
  // Wreath frames; the guild points that kept the guild at level 2 (Holo Projection banner); poses Saber
  // Salute, Dark Loom, Command Point and Victory Roll (worn); Cantina Cheer; both card backs re-checked.
  let busy4 = false;
  async function topup4() {
    const P = root.Player; const A = root.Account; const HN = root.HN;
    if (busy4 || !P || !P.state || !A || !A.meta || !HN || !HN.S) return;
    const m = A.meta(); if (!m || m.uid !== OWNER) return;
    if (ls(`swcg-topup26d-${m.uid}`) || !ls(`swcg-topup26c-${m.uid}`)) return;
    busy4 = true;
    let doc = null;
    try { if (root.__hnLoadFb && !root.__hnFb) await root.__hnLoadFb(); const F = root.__hnFb; if (F) { await F.signedIn(); const d = await F.fs.doc(`hn/live/arena/${m.uid}`).get(); if (d.exists) doc = d.data(); } } catch (e) { doc = null; }
    const h = HN.S();
    h.soc = h.soc || {};
    h.soc.frames = [...new Set([...(h.soc.frames || ['recruit']), 'guild', 'legendhalo', 'raidbreaker', 'wreath'])];
    h.soc.gpl = Math.max(h.soc.gpl | 0, (doc && doc.gpl) | 0, 500);
    h.cos = h.cos || {}; const c = h.cos; c.own = c.own || {}; c.eq = c.eq || {}; c.seen = c.seen || {};
    for (const k of ['po:jedi', 'po:sith', 'po:leader', 'po:shipl', 'wi:cantina', 'cb:stationplans', 'cb:beskar']) { c.own[k] = 1; if (c.seen[k] == null) c.seen[k] = 1; }
    c.eq.po = 'shipl';
    if (HN.save) HN.save();
    P.save();
    ls(`swcg-topup26d-${m.uid}`, 'done');
    busy4 = false;
    try { if (UI().toast) UI().toast('Your frames, guild banner, poses and win screens are back.'); } catch (e) { /* */ }
    try { if (A.upload) A.upload(true); } catch (e) { /* */ }
    try { if (HN.Net && HN.Net.publish) HN.Net.publish(); } catch (e) { /* */ }
  }
  // Fifth top-up (Dec 7, owner's report): the campaign and badge counters were reset. Put back what the
  // account had, from the evidence: the Liberator title (every world cleared), the secret-boss cards and
  // the Codex quests (which need every world), level 46 from the Dec 6 profile, the 4 victory poses plus
  // Helmet Tip (Star Player: MVP with 5 card types), and counters at least as high as the cards owned show.
  // Optional bosses and Liberator of the Galaxy stay to be done.
  function topup5() {
    const P = root.Player; const A = root.Account; const HN = root.HN;
    if (!P || !P.state || !A || !A.meta) return;
    const m = A.meta(); if (!m || m.uid !== OWNER) return;
    topup5b(m);
    if (ls(`swcg-topup26e-${m.uid}`)) return;
    if ((P.state.account.level | 0) < 20) return;
    const s = P.state;
    s.account.level = Math.max(s.account.level | 0, 46);
    s.planets = s.planets || {}; let stages = 0;
    for (const p of D.PLANETS) { s.planets[p.id] = Math.max(s.planets[p.id] | 0, p.stages.length); stages += p.stages.length; }
    s.bosses = s.bosses || {}; let mains = 0;
    for (const b of D.BOSS_ENCOUNTERS || []) if (b.main) { s.bosses[b.id] = Math.max(s.bosses[b.id] | 0, 1); mains++; }
    if (s.lib24) s.lib24.old = [];
    const st = s.stats = s.stats || {};
    const units = Object.keys(s.units || {});
    st.battlesWon = Math.max(st.battlesWon | 0, stages + mains);
    st.packsOpened = Math.max(st.packsOpened | 0, 25);
    st.holos = Math.max(st.holos | 0, units.filter((id) => s.units[id].holo).length);
    if (units.some((id) => D.UNIT_MAP[id] && D.UNIT_MAP[id].rarity === 'mythic')) st.mythics = Math.max(st.mythics | 0, 1);
    P.save();
    ls(`swcg-topup26e-${m.uid}`, 'done');
    try { if (UI().toast) UI().toast('Your campaign is back: every world cleared, and your badges are put back.'); } catch (e) { /* */ }
    try { if (A.upload) A.upload(true); } catch (e) { /* */ }
    try { if (HN && HN.Net && HN.Net.publish) HN.Net.publish(); } catch (e) { /* */ }
  }
  // The HoloNet half (poses and the Liberator title), done once the HoloNet has loaded.
  function topup5b(m) {
    const HN = root.HN; const P = root.Player;
    if (!HN || !HN.S || ls(`swcg-topup26f-${m.uid}`)) return;
    const h = HN.S(); h.cos = h.cos || {}; const c = h.cos; c.own = c.own || {}; c.seen = c.seen || {};
    for (const k of ['po:jedi', 'po:sith', 'po:leader', 'po:shipl', 'po:hunter']) { c.own[k] = 1; if (c.seen[k] == null) c.seen[k] = 1; }
    c.t = c.t || {}; if (!c.t.liberator) c.t.liberator = ['holo'];
    if (HN.save) HN.save();
    P.save();
    ls(`swcg-topup26f-${m.uid}`, 'done');
  }
  ;(root.Perf && root.Perf.idle ? root.Perf.idle.bind(root.Perf) : setInterval)(() => { try { topup(); topup2(); topup3().catch(() => { busy3 = false; }); topup4().catch(() => { busy4 = false; }); topup5(); } catch (e) { /* */ } }, 4000);
  // An apology and 10,000 credits for the one account whose device kept going back to an October version (js/sorry27.js).
  const SORRY = 'g6yxMQ0ajXYcO4wAvUde0x4ohax1';
  const sorry = () => { const P = root.Player; const m = root.Account && root.Account.meta && root.Account.meta(); if (!P || !P.state || !m || m.uid !== SORRY || P.state.sorry27) return; const x = document.createElement('script'); x.src = root.__ver ? root.__ver('js/sorry27.js') : 'js/sorry27.js'; x.onload = () => root.Sorry27.start(); document.head.appendChild(x); };
  setTimeout(sorry, 9000);
  const start = () => { if (!root.Player || !root.Player.state || !root.UI || !root.UI.confirmBox) return setTimeout(start, 1500); setTimeout(() => { run().catch(() => {}); }, 2500); };
  start();
  root.Restore26 = { run, decodeCol };
})(window);

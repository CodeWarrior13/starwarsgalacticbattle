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
  setInterval(() => { try { topup(); topup2(); } catch (e) { /* */ } }, 4000);
  const start = () => { if (!root.Player || !root.Player.state || !root.UI || !root.UI.confirmBox) return setTimeout(start, 1500); setTimeout(() => { run().catch(() => {}); }, 2500); };
  start();
  root.Restore26 = { run, decodeCol };
})(window);

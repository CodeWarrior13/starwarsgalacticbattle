// Snow Day at Echo Base (Christmas 2026): a 27-door advent calendar (Nov 29 – Dec 25, Central),
// Rex's missions, Luthen's pop-up stall (with a secret), the Wampa King's cave for every level,
// the Frostline holiday campaign on Hoth, a Christmas wish list and the Christmas Day tree.
// Opens for everyone at 12:00 AM Central on Tuesday Dec 1 (right after the Harvest Hunt's Grand Nuna week wraps up);
// the doors for Nov 29 and 30 are there to catch up. Testers see it early: localStorage swcg-sd-test = a day number
// (0 = Nov 29 … 26 = Dec 25, 27 = after). The screens live in js/snowday-ui.js and load only when Snow Day opens.
(function (root) {
  'use strict';
  const UI = root.UI; const Player = root.Player; const D = root.GameData; const SD = root.SnowDayData;
  if (!UI || !Player || !D || !SD) return;
  const LAUNCH = Date.UTC(2026, 11, 1, 6); // Dec 1, 12:00 AM Central
  const DAY = 864e5;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ls = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const testDay = () => { const v = ls('swcg-sd-test'); return v != null && /^\d+$/.test(v) ? +v : null; };
  const on = () => testDay() != null || Date.now() >= LAUNCH;
  const gone = () => (root.__tbNow ? root.__tbNow() : Date.now()) >= Date.UTC(2026, 11, 31, 6); // Echo Base has left: New Year takes over
  const now = () => { const t = testDay(); return t == null ? Date.now() : SD.START + t * DAY + 13 * 3600e3; };
  const dayNo = () => Math.floor((now() - SD.START) / DAY);
  const live = () => on() && dayNo() >= 0 && dayNo() < SD.DOORS;
  const N = SD.DAYS.length;
  const S = () => { const s = Player.state || {}; if (!s.sd26 || typeof s.sd26 !== 'object') s.sd26 = {}; const h = s.sd26; if (!Array.isArray(h.d)) h.d = new Array(N).fill(0); if (!h.p || typeof h.p !== 'object') h.p = {}; if (!h.own || typeof h.own !== 'object') h.own = {}; if (!Array.isArray(h.cs10)) h.cs10 = new Array(10).fill(0); if (!Array.isArray(h.gild10)) h.gild10 = new Array(10).fill(0); return h; };
  const save = () => { try { Player.save(); } catch (e) { /* storage blocked */ } };
  const toast = (m) => (UI.toast ? UI.toast(m) : null);
  const hnLevel = () => ((Player.state.account || {}).level | 0) >= 25;
  const state = (i) => (S().d[i] ? 'done' : !live() || dayNo() < i ? 'lock' : dayNo() === i ? 'today' : 'catch');
  const opened = () => S().d.filter(Boolean).length;
  const ART = () => root.SNOWDAY_ART || {};
  const centralHour = () => { try { return +new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', hour: 'numeric', hour12: false }).format(new Date(now())) % 24; } catch (e) { return new Date().getHours(); } };

  // ---------- Pictures (loaded the first time Snow Day opens) ----------
  let artP = null;
  const loadArt = () => artP || (artP = new Promise((res) => { if (root.SNOWDAY_ART) return res(); const sc = document.createElement('script'); sc.src = root.__ver ? root.__ver('js/snowday-art.js') : 'js/snowday-art.js'; sc.onload = res; sc.onerror = res; document.head.appendChild(sc); }));
  let uqn = 0;
  const uq = (svg) => { const p = 'q' + (++uqn).toString(36) + '_'; return String(svg || '').replace(/id="([^"]+)"/g, `id="${p}$1"`).replace(/url\(#([^)]+)\)/g, `url(#${p}$1)`).replace(/href="#([^"]+)"/g, `href="#${p}$1"`); };
  const CUR = {
    beskar: ['Beskar', '<svg viewBox="0 0 40 40"><path d="M6 26 L11 12 H29 L34 26Z" fill="#9aa4b4"/><path d="M11 12 H29 L26 18 H14Z" fill="#d8dee8"/><path d="M6 26 L11 12 H29 L34 26Z" fill="none" stroke="#5a6474" stroke-width="1.4"/></svg>'],
    kyber: ['Kyber', '<svg viewBox="0 0 40 40"><path d="M20 4 L29 16 L20 36 L11 16Z" fill="#5ab4ff"/><path d="M20 4 L29 16 L20 36Z" fill="#2a7ad0"/><path d="M11 16 H29" stroke="#cfe8ff" stroke-width="1"/></svg>'],
    credits: ['credits', '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="14" fill="#e8c14a"/><circle cx="20" cy="20" r="10" fill="none" stroke="#8a6a12" stroke-width="1.6"/><rect x="16" y="16" width="8" height="8" rx="1" fill="#8a6a12"/></svg>'],
    holocron: ['Jedi Holocron', '<svg viewBox="0 0 40 40"><path d="M20 6 L33 14 V27 L20 35 L7 27 V14Z" fill="#2a62c8"/><path d="M20 6 L33 14 L20 21 L7 14Z" fill="#7ab4ff"/><path d="M20 21 V35" stroke="#cfe8ff" stroke-width="1"/><circle cx="20" cy="20" r="3" fill="#cfe8ff" opacity=".8"/></svg>'],
  };
  const SKIN_N = { vader: 'Gingerbread Vader', din_djarin: 'Santa Mando', commander_cody: 'Festive Cody', tie_advanced: 'Gingerbread TIE', r2d2: 'Festive R2-D2', stormtrooper: 'Christmas Trooper', yoda: 'Santa Yoda', c3po: 'Sweater C-3PO', darth_maul: 'Festive Maul', x_wing: 'Gift-wing', falcon: 'Holiday Falcon' };
  const TYPE_N = { banner: 'banner', frame: 'frame', pfp: 'profile picture', shot: 'blaster shot', back: 'card back', win: '', crate: '' };
  const info = (ref) => {
    const [t, a] = ref;
    if (CUR[t]) return { key: t, art: CUR[t][1], label: `${(+a).toLocaleString('en-US')} ${CUR[t][0]}`, cur: 1 };
    if (t === 'skin') return { key: 'skin:' + a, art: uq(ART()['skin:' + a]), label: `${SKIN_N[a] || a} skin`, kind: 'sq' };
    const lbl = TYPE_N[t] ? `${a} ${TYPE_N[t]}` : a;
    return { key: t + ':' + a, art: uq(ART()[t + ':' + a]), label: lbl, kind: t === 'banner' || t === 'shot' ? 'wide' : t === 'back' ? 'tall' : t === 'win' || t === 'crate' ? 'mid' : 'sq' };
  };
  const itemArt = (key) => { const [t, ...rest] = key.split(':'); return info([t, rest.join(':')]); };

  // ---------- Rewards ----------
  function addBeskar(n) {
    try { if (root.HN && root.HN.S) { root.HN.S().beskar = (root.HN.S().beskar || 0) + n; if (root.HN.save) root.HN.save(); return; } } catch (e) { /* HoloNet not ready */ }
    const h = S(); h.pendB = (h.pendB || 0) + n; save();
  }
  const beskar = () => { try { return (root.HN && root.HN.S && root.HN.S().beskar) || 0; } catch (e) { return 0; } };
  const spendBeskar = (n) => { try { if (beskar() < n) return false; root.HN.S().beskar -= n; if (root.HN.save) root.HN.save(); return true; } catch (e) { return false; } };
  let API_picsReady = () => {};
  // ---------- Holiday items in the Cosmetics tab ----------
  // What you earn here is also written into the HoloNet save the Cosmetics tab reads (banners and win screens
  // are Luthen's Gallery pieces js/lib25/sd_*.js; frames join the frame list). Safe to run any time: it only adds.
  const slug = (n) => 'sd_' + String(n).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  const slug2 = (n) => String(n).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  const COSKEY = { banner: (n) => 'bn:' + slug(n), win: (n) => 'wi:lib_' + slug(n), back: (n) => 'cb:sd_cb_' + slug2(n), crate: (n) => (n === 'Gift Box crate theme' ? 'pa:sd_giftbox' : null) };
  // Profile pictures: real picture choices (Holiday tab), drawn as a plain disc until their art arrives.
  const PFP = ['Porg in a Beanie', 'Ewok Elf', 'Grogu with a Candy Cane', 'Gonk in Lights', 'Snowtrooper Scarf', 'Wampa in a Santa Hat'];
  const pfId = (n) => 'sd_pf_' + slug2(n);
  let picsP = null;
  const loadPics = () => { if (picsP || root.SD26PICS) return; picsP = true; const sc = document.createElement('script'); sc.src = root.__ver ? root.__ver('js/sd26-pics.js') : 'js/sd26-pics.js'; sc.onerror = () => { picsP = null; }; document.head.appendChild(sc); };
  for (const n of PFP) {
    const id = pfId(n);
    if (!D.UNIT_MAP[id]) D.UNIT_MAP[id] = { id, name: n, kind: 'character', faction: 'none', rarity: 'common', role: 'support', traits: [], spd: 0, pf25: 'snowday', bio: 'A Snow Day profile picture.' };
    if (root.Art && root.Art.addArt) root.Art.addArt('char', id, () => { loadPics(); return '<rect width="100" height="100" fill="#0b1630"/><circle cx="50" cy="50" r="34" fill="#9ad0ff" opacity=".35"/>'; });
  }
  API_picsReady = () => {
    const P = root.SD26PICS; if (!P) return;
    for (const [id, svg] of Object.entries(P.PF)) if (root.Art && root.Art.addArt) root.Art.addArt('char', id, () => svg);
    // Card backs join js/cb25.js, which loads when the page is idle: if this file got here first, wait for it,
    // or the backs stay a plain colour.
    let cbN = 0; const uq = (svg) => { const p = 'sdw' + (++cbN).toString(36) + '_'; return String(svg || '').replace(/id="([^"]+)"/g, `id="${p}$1"`).replace(/url\(#([^)]+)\)/g, `url(#${p}$1)`).replace(/href="#([^"]+)"/g, `href="#${p}$1"`); };
    const cb = () => {
      if (!(root.CB25 && root.CB25.add)) return false;
      for (const [id, svg] of Object.entries(P.CB)) root.CB25.add(id, svg);
      // Card backs already on screen (Cosmetics, Try it on) waiting for this file get their real art now, each copy with its own ids.
      try { document.querySelectorAll('[data-cbwait]').forEach((el) => { if (root.CB25.has(el.dataset.cbwait)) el.outerHTML = uq(root.CB25.svg(el.dataset.cbwait)); }); } catch (e) { /* drawn next time */ }
      return true;
    };
    if (!cb()) { let k = 0; const t = setInterval(() => { if (cb() || ++k > 120) { clearInterval(t); try { if (UI.App && UI.App.refresh && !(UI.App.battleActive)) UI.App.refresh(); } catch (e) { /* drawn next time */ } } }, 500); }
    // The Gift Box crate theme joins the crate scenes (js/fx25.js loads a little after the game starts).
    const pa = () => { const FX = root.Cos25FX; if (!FX || !FX.add) return false; for (const [id, svg] of Object.entries(P.PA || {})) FX.add('pa', id, `<span class="crate sdgb"><span class="cart">${svg}</span></span>`, '.fx25 .crate.sdgb{width:200px!important;height:160px!important;margin:-80px 0 0 -100px!important}'); return true; };
    if (!pa()) { let k = 0; const t = setInterval(() => { if (pa() || ++k > 60) clearInterval(t); }, 1000); }
    try { if (UI.App && UI.App.refresh && !(UI.App.battleActive)) UI.App.refresh(); } catch (e) { /* drawn next time */ }
  };
  // Your Snow Day pictures join the Holiday pictures you can pick.
  const wrapPf = () => { const C = root.Col25; if (!C || C.__sd26) return !!C; C.__sd26 = true; const o = C.pfOwned; C.pfOwned = () => { const own = (Player.state.sd26 && Player.state.sd26.own) || {}; return o().concat(PFP.filter((n) => own['pfp:' + n]).map(pfId)); }; return true; };
  { let k = 0; const t = setInterval(() => { if (wrapPf() || ++k > 60) clearInterval(t); }, 1000); }
  const ownsPics = () => { const own = (Player.state.sd26 && Player.state.sd26.own) || {}; return Object.keys(own).some((k) => /^(pfp|back|crate):/.test(k)); };
  setTimeout(() => { if (ownsPics()) loadPics(); }, 5000);
  const SHOT = { 'Candy Cane': 'sd_candy', 'Gingerbread Blaster': 'sd_ginger', 'Ornament Shot': 'sd_ornament' };
  function mirror() {
    try {
      const own0 = (Player.state.sd26 && Player.state.sd26.own) || {};
      for (const k of Object.keys(own0)) { const [t, n] = k.split(/:(.+)/); if (t === 'shot' && SHOT[n]) { const b = Player.state.b25 = Player.state.b25 || {}; b.own = b.own || {}; if (!b.own[SHOT[n]]) { b.own[SHOT[n]] = 1; save(); } } }
    } catch (e) { /* */ }
    try {
      const own = (Player.state.sd26 && Player.state.sd26.own) || {}; const keys = Object.keys(own); if (!keys.length) return;
      const H = root.HN && root.HN.S ? root.HN.S() : null; if (!H) return;
      H.cos = H.cos || {}; H.cos.own = H.cos.own || {}; H.cos.seen = H.cos.seen || {}; H.soc = H.soc || {}; let ch = false;
      for (const k of keys) {
        const [t, n] = k.split(/:(.+)/); const ck = COSKEY[t] && COSKEY[t](n);
        if (ck && !H.cos.own[ck]) { H.cos.own[ck] = 1; if (H.cos.seen[ck] == null) H.cos.seen[ck] = 0; ch = true; }
        if (t === 'frame') { const fr = H.soc.frames = H.soc.frames || ['recruit']; const id = slug(n); if (!fr.includes(id)) { fr.push(id); ch = true; } }
      }
      if (ch && root.HN.save) root.HN.save();
    } catch (e) { /* HoloNet not ready yet: tried again later */ }
  }
  function grant(ref) {
    const [t, a] = ref; const h = S();
    if (t === 'credits') Player.state.credits = (Player.state.credits || 0) + a;
    else if (t === 'kyber') Player.state.crystals = (Player.state.crystals || 0) + a;
    else if (t === 'beskar') addBeskar(a);
    else if (t === 'holocron') { h.holo = (h.holo || 0) + 1; }
    else { h.own[t + ':' + a] = 1; mirror(); if (t === 'pfp' || t === 'back' || t === 'crate') loadPics(); }
    save(); if (UI.updateWallet) UI.updateWallet();
  }

  // ---------- Missions ----------
  // Door 7 (the upgrade door) is a free door for everyone since Dec 7: no mission, its reward is ready to open.
  const need = (i) => { const m = SD.DAYS[i].m; if (m.k === 'upgrade') return 1; if (m.k === 'login' || m.k === 'equip' || m.k === 'visit') return 1; if (m.k === 'duel') return hnLevel() ? m.n : m.low; if (m.k === 'camp') return m.n >= 6 ? 10 : m.n; return m.n; };
  const allMaxStars = () => { const u = Object.values(Player.state.units || {}); return u.length > 0 && u.every((x) => (x.stars | 0) >= (D.MAX_STARS || 7)); };
  const prog = (i) => { const h = S(); const m = SD.DAYS[i].m; if (m.k === 'camp') return Math.min(need(i), h.cs10.filter(Boolean).length); if (m.k === 'upgrade') return 1; return Math.min(need(i), h.p[i] | 0); };
  const ready = (i) => prog(i) >= need(i);
  const missionText = (i) => { const m = SD.DAYS[i].m; const n = need(i);
    switch (m.k) {
      case 'login': return i === N - 1 ? 'Log in on Christmas Day.' : 'Log in today.';
      case 'wins': return m.planet ? `Win ${n} battles on ${D.PLANET_MAP[m.planet] ? D.PLANET_MAP[m.planet].name : m.planet}.` : m.ship ? `Win ${n} fleet battles.` : m.squad ? `Win ${n} battles with C-3PO or Cody in your squad (or any ${m.alt} wins).` : m.wookiee ? `Win a battle with a Wookiee in your squad (or any ${m.alt} wins).` : `Win ${n} battles anywhere.`;
      case 'crates': return `Open ${n} crates (any kind).`;
      case 'duel': return hnLevel() ? (m.arena ? `Win ${n} Live Duels or arena battles.` : 'Win a friendly battle or a Live Duel.') : `Win ${n} battles${m.arena ? ' in the campaign' : ''}.`;
      case 'ults': return `Use ${n} ultimates.`;
      case 'help': return `Use ${n} abilities that help an ally (heal, shield or buff).`;
      case 'upgrade': return 'Free door! No mission for this one: open it and the reward is yours.';
      case 'boss': return n > 1 ? `Fight ${n} full battles against the Wampa King.` : 'Fight one full battle against the Wampa King.';
      case 'streak': return `Win ${n} battles in a row without a loss.`;
      case 'camp': return n >= 10 ? 'Clear all 10 Frostline stages.' : `Clear the first ${n} Frostline stages.`;
      case 'night': return `Win ${n} battles after 6 PM Central.`;
      case 'equip': return 'Equip any holiday item you have earned.';
      case 'visit': return 'Visit Luthen\'s pop-up stall.';
      default: return '';
    } };
  // One event can count for every open door (today's and any being caught up).
  function bump(fn) {
    if (!live()) return; const h = S(); let changed = false;
    for (let i = 0; i <= Math.min(dayNo(), N - 1); i++) { if (h.d[i]) continue; const m = SD.DAYS[i].m; const before = prog(i); fn(i, m, h); if (prog(i) !== before) changed = true; }
    if (changed) { save(); refresh(); badge(); }
  }
  const add = (h, i, n = 1) => { h.p[i] = (h.p[i] | 0) + n; };
  // The "equip a holiday item" door counts as soon as any holiday item is actually worn, wherever it was equipped
  // (cosmetics, profile, card skins): a holiday card skin, or a Snow Day / Life Day frame, banner, profile picture,
  // win screen, card back, crate theme or attack colour. Checked when the game saves (equipping always saves) and
  // when the Snow Day screen opens; it only looks while that door is still waiting.
  const EQI = SD.DAYS.findIndex((x) => x.m && x.m.k === 'equip');
  const holidayWorn = () => { try {
    const st = Player.state || {}; const own = (st.sd26 && st.sd26.own) || {}; const sk = (st.skins26 && st.skins26.eq) || {};
    if (Object.keys(sk).some((id) => sk[id] && own['skin:' + id])) return true;
    const H = root.HN && root.HN.S ? root.HN.S() : null; const pr = (H && H.prof) || {}; const c = (H && H.cos) || {};
    const worn = JSON.stringify([pr.av, pr.frame, pr.ban, c.eq && c.eq.wi, c.eq && c.eq.po, c.eq && c.eq.in, c.pk, c.cbk, st.b25 && st.b25.col]);
    return /"(sd_|lib_sd_|pf25_ld_|lifeday)|:"(sd_|lib_sd_|pf25_ld_|lifeday)/.test(worn);
  } catch (e) { return false; } };
  let eqBusy = false;
  function eqCheck() {
    if (eqBusy || EQI < 0 || !live() || EQI > dayNo()) return; const h = S(); if (h.d[EQI] || (h.p[EQI] | 0) >= 1 || !holidayWorn()) return;
    eqBusy = true; try { add(h, EQI); h.eq = 1; save(); refresh(); badge(); if (UI.toast) UI.toast('🎄 Holiday item equipped! A Snow Day door is ready to open.'); } finally { eqBusy = false; }
  }
  if (Player && Player.save && !Player.save.__sdeq) { const ps = Player.save; Player.save = function () { const r = ps.apply(this, arguments); if (!eqBusy) { try { eqCheck(); } catch (e) { /* */ } } return r; }; Player.save.__sdeq = 1; }
  const isWookiee = (id) => /chewbacca|wookiee|tarfful|krrsantan|zaalbar|lowbacca/.test(id);
  function onBattle(battle, params, won) {
    if (!params || params.type === 'tutorial' || params.type === 'preview') return;
    const h = S();
    const ids = battle && battle.side ? battle.side('player').map((u) => u.id || (u.def && u.def.id)) : [];
    const kind = (root.BattleUI && root.BattleUI.kind) || params.kind || 'character';
    if (params.type === 'hn' && params.hn === 'raid' && params.boss === 'raid_sdwampa') { if (!h.raided) { h.raided = 1; save(); } setTimeout(() => { try { snap(hn().raidRank()); } catch (e) { /* */ } }, 2500); if (dayNo() >= 0) bump((i, m) => { if (m.k === 'boss') add(h, i); }); return; }
    if (params.sd === 'boss' || (params.sd === 'camp' && SD.FROST[params.st] && SD.FROST[params.st].boss)) bump((i, m) => { if (m.k === 'boss') add(h, i); });
    if (params.sd === 'camp' && won) campWin(params.st, battle);
    if (!won) { h.str = 0; save(); return; }
    h.str = (h.str | 0) + 1;
    const hn = params.hn;
    bump((i, m) => {
      if (m.k === 'wins') {
        if (m.planet && params.planet === m.planet && params.type === 'stage' && !params.sd) add(h, i);
        else if (m.ship && kind === 'ship') add(h, i);
        else if (m.squad) { if (ids.some((x) => m.squad.includes(x))) add(h, i); else { h.p[i + 'a'] = (h.p[i + 'a'] | 0) + 1; if (h.p[i + 'a'] >= m.alt) h.p[i] = m.n; } }
        else if (m.wookiee) { if (ids.some(isWookiee)) add(h, i); else { h.p[i + 'a'] = (h.p[i + 'a'] | 0) + 1; if (h.p[i + 'a'] >= m.alt) h.p[i] = m.n; } }
        else if (!m.planet && !m.ship) add(h, i);
      }
      if (m.k === 'duel') { if (hnLevel()) { if (hn === 'duel' || hn === 'friend' || hn === 'friendly' || (m.arena && hn === 'arena') || params.type === 'friendly') add(h, i); } else if (!m.arena || params.type === 'stage') add(h, i); }
      if (m.k === 'streak') h.p[i] = Math.max(h.p[i] | 0, h.str);
      if (m.k === 'night' && centralHour() >= 18) add(h, i);
    });
    save();
  }
  // Abilities: count the player's ultimates and ally-helping abilities as they're used.
  if (root.Battle && !root.Battle.prototype.__sd26) {
    const act0 = root.Battle.prototype.act; root.Battle.prototype.__sd26 = true;
    root.Battle.prototype.act = function (unit, idx, t) {
      const r = act0.call(this, unit, idx, t);
      try { if (unit && unit.side === 'player' && live()) { const ab = unit.abilities[idx]; const helps = ab && (/^(ally|allAllies|self)$/.test(ab.target) || (ab.effects || []).some((e) => e && (e.type === 'heal' || e.type === 'shield' || (e.type === 'status' && /Up$|taunt|shield/.test(e.status || ''))))); bump((i, m, h) => { if (m.k === 'ults' && ab.ultimate) add(h, i); if (m.k === 'help' && helps) add(h, i); }); } } catch (e) { /* counting only */ }
      return r;
    };
  }
  let upgraded = () => {};
  if (!Player.__sd26) {
    Player.__sd26 = true;
    const op = Player.openPack.bind(Player); Player.openPack = function (...a) { const r = op(...a); try { if (r) bump((i, m, h) => { if (m.k === 'crates') add(h, i); }); } catch (e) { /* */ } return r; };
    // Door 7 counts every way a card can level up or be promoted: Train, shards, Aurodium ingots,
    // Elite, Promote all and HoloNet cards.
    let inner = 0;
    const lvlUp = (n = 1) => { try { bump((i, m, h) => { if (m.k === 'upgrade') { const p = h.p[i] && typeof h.p[i] === 'object' ? h.p[i] : (h.p[i] = {}); p.l = (p.l | 0) + n; } }); } catch (e) { /* */ } };
    const starUp = (n = 1) => { try { bump((i, m, h) => { if (m.k === 'upgrade') { const p = h.p[i] && typeof h.p[i] === 'object' ? h.p[i] : (h.p[i] = {}); p.s = (p.s | 0) + n; } }); } catch (e) { /* */ } };
    let seenL = 0, seenS = 0;
    const lu = Player.levelUp.bind(Player); Player.levelUp = function (...a) { const r = lu(...a); if (r) { seenL++; lvlUp(); } return r; };
    const su = Player.starUp.bind(Player); Player.starUp = function (...a) { const r = su(...a); if (r && !inner) { seenS++; starUp(); } return r; };
    for (const fn of ['starUpAurodium', 'eliteUp']) {
      if (typeof Player[fn] !== 'function') continue;
      const base = Player[fn].bind(Player);
      Player[fn] = function (...a) { inner++; let r; try { r = base(...a); } finally { inner--; } if (r) { seenS++; starUp(); } return r; };
    }
    upgraded = (kind, n = 1) => { if (n > 0) { if (kind === 'star') seenS += n; else seenL += n; (kind === 'star' ? starUp : lvlUp)(n); } };
    // Safety net for the upgrade door: watch the collection's total stars and levels, and count any
    // rise the hooks above didn't see (an upgrade from another screen or an older page). A huge jump
    // is a sign-in or account switch, not upgrades, so it only resets the baseline.
    const totals = () => { let st = 0, lv = 0; for (const u of Object.values(Player.state.units || {})) { st += u.stars | 0; lv += u.level | 0; } return { st, lv }; };
    let base = null;
    const watch = () => {
      if (!Player.state) return;
      try {
        const t = totals();
        if (!base) { base = t; seenS = 0; seenL = 0; return; }
        const dS = t.st - base.st, dL = t.lv - base.lv;
        if (dS >= 0 && dL >= 0 && dS <= 12 && dL <= 40) { const xs = dS - seenS, xl = dL - seenL; if (xs > 0) starUp(xs); if (xl > 0) lvlUp(xl); }
        base = t; seenS = 0; seenL = 0;
      } catch (e) { /* */ }
    };
    setTimeout(watch, 1500); ;(root.Perf && root.Perf.idle ? root.Perf.idle.bind(root.Perf) : setInterval)(() => { if (!document.hidden) watch(); }, 4000);
    // One-time repair (Dec 6): the first version of the upgrade door missed promotions paid with ingots,
    // Promote all, Elite and HoloNet cards. Anyone who has done the level-ups gets the promotion counted.
    const fix7 = () => { if (!Player.state) return setTimeout(fix7, 1000); try { const h = S(); if (!h.fix7) { SD.DAYS.forEach((x, i) => { const pp = h.p[i]; if (x.m.k === 'upgrade' && !h.d[i] && pp && typeof pp === 'object' && (pp.l | 0) >= 5 && !(pp.s | 0)) pp.s = 1; }); h.fix7 = 1; save(); } } catch (e) { /* */ } };
    setTimeout(fix7, 3000);
  }
  UI.hooks.battleEnd.push((b, p, w) => { try { onBattle(b, p, w); if (p && p.sd) back = true; } catch (e) { /* bookkeeping only */ } cur = null; });

  // ---------- Battles: the Wampa King and the Frostline ----------
  // ---------- Hoth's enemies: real game units, drawn with the Snow Day portraits ----------
  const UNITS = () => {
    const dmg = (mult) => ({ type: 'damage', mult, hits: 1 });
    const st = (status, turns, chance) => ({ type: 'status', status, turns, chance: chance == null ? 1 : chance });
    const ab = (name, cd, target, effects, desc) => ({ name, cd, target, effects, desc });
    const ult = (name, target, effects, desc, quote) => ({ name, cd: 0, target, effects, desc, quote, ultimate: true });
    const U = (id, name, rarity, role, spd, extra) => Object.assign({ id, name, kind: 'character', faction: 'dark', rarity, role, spd, traits: [], home: 'hoth', exclusive: true }, extra);
    return [
      U('sd_trooper', 'Snowtrooper', 'common', 'attacker', 104, { bio: 'Cold-weather trooper, loading the base\'s presents onto a sled.',
        abilities: [ab('Blaster Rifle', 0, 'enemy', [dmg(0.95)], 'A burst of blaster fire.'), ab('Thermal Detonator', 3, 'allEnemies', [dmg(0.5)], 'A grenade lobbed into your line.')], ultimate: ult('Flank', 'enemy', [dmg(1.4)], 'Circles round through the snow.', '') }),
      U('sd_officer', 'Snowtrooper Officer', 'rare', 'support', 112, { bio: 'He makes his troopers hit harder every round. Take him out first.',
        abilities: [ab('Sidearm', 0, 'enemy', [dmg(0.8)], 'A pistol shot.'), ab('Rally the Squad', 3, 'allAllies', [st('offUp', 2)], 'Every trooper gains Offense Up.')], ultimate: ult('Hold the Line', 'allAllies', [st('defUp', 2), st('offUp', 2)], 'Orders the whole squad forward.', '') }),
      U('sd_probe', 'Probe Droid', 'common', 'support', 130, { traits: ['droid'], bio: 'An Imperial probe droid scanning for the gift tent.',
        abilities: [ab('Scan Bolt', 0, 'enemy', [dmg(0.7), st('defDown', 2)], 'Scans a card: it takes extra damage.')], ultimate: ult('Signal Burst', 'allEnemies', [dmg(0.6)], 'Calls in a strike.', '') }),
      U('sd_beast', 'Snow Wampa', 'rare', 'attacker', 110, { portrait: 'wampa', bio: 'Hungry, furry and wearing stolen tinsel.',
        abilities: [ab('Claw', 0, 'enemy', [dmg(0.95)], 'A heavy claw swipe.')], ultimate: ult('Pounce', 'enemy', [dmg(1.5)], 'Leaps out of the snow.', '') }),
      U('sd_eweb', 'E-Web Heavy Gunner', 'rare', 'attacker', 90, { bio: 'A heavy repeating cannon, aimed at the cocoa tent.',
        abilities: [ab('Suppressing Fire', 0, 'enemy', [dmg(0.85)], 'Keeps your heads down.')], ultimate: ult('Full Auto', 'allEnemies', [dmg(0.8)], 'Sweeps the trench.', '') }),
      U('sd_scout', 'AT-ST Scout Walker', 'epic', 'tank', 86, { bio: 'An AT-ST in tinsel, stomping the perimeter.',
        abilities: [ab('Chin Guns', 0, 'enemy', [dmg(1.0)], 'Twin blaster fire.'), ab('Concussion Grenades', 3, 'allEnemies', [dmg(0.55), st('offDown', 2, 0.4)], 'Grenades along the line.')], ultimate: ult('Stomp', 'allEnemies', [dmg(0.9)], 'Shakes the snow loose.', '') }),
      U('sd_atst', 'AT-AT Walker', 'epic', 'tank', 80, { bio: 'Parked right on top of the gift tent. Somebody hung lights on it.',
        abilities: [ab('Heavy Cannons', 0, 'enemy', [dmg(1.15)], 'Chin-mounted heavy lasers.'), ab('Walker Barrage', 4, 'allEnemies', [dmg(0.6)], 'Every gun at once.')], ultimate: ult('Crushing Advance', 'allEnemies', [dmg(1.0), st('stun', 1, 0.3)], 'The walker lumbers forward.', '') }),
      U('sd_wampa', 'The Wampa King', 'legendary', 'tank', 96, { portrait: 'wampa', boss: { hp: 2.6, atk: 0.8, def: 1.1 }, bio: 'The biggest wampa on Hoth. He stole the presents and the tree topper.',
        abilities: [ab('Icy Swipe', 0, 'enemy', [dmg(1.15)], 'Rakes one card with frozen claws.'), ab('Avalanche Roar', 3, 'allEnemies', [dmg(0.7), st('stun', 1, 0.25)], 'Every 3 rounds a roar brings the ceiling down on your whole squad.')],
        ultimate: ult('Snow Cave', 'self', [{ type: 'heal', pct: 0.2 }, st('defUp', 2)], 'He drags his loot into the dark and recovers.', 'RAAWR!') },
      ),
    ];
  };
  // The stage's enemy names (Snow Day data) to game unit ids.
  const UID = { snowtrooper: 'sd_trooper', officer: 'sd_officer', sd_probe: 'sd_probe', sd_beast: 'sd_beast', eweb: 'sd_eweb', atst: 'sd_scout', sd_atst: 'sd_atst', sd_wampa: 'sd_wampa' };
  const PIC = { sd_trooper: 'snowtrooper', sd_officer: 'officer', sd_probe: 'sd_probe', sd_beast: 'sd_beast', sd_eweb: 'eweb', sd_scout: 'atst', sd_atst: 'sd_atst', sd_wampa: 'sd_wampa' };
  function unitsReady() {
    for (const u of UNITS()) { D.UNIT_MAP[u.id] = Object.assign(D.UNIT_MAP[u.id] || {}, u); if (D.BIOS) D.BIOS[u.id] = u.bio; }
    const A = root.Art; const X = root.SDX;
    if (A && A.addArt && X && X.ENEMY && !A.__sd26b) {
      A.__sd26b = true;
      for (const [id, pic] of Object.entries(PIC)) { if (!X.ENEMY[pic]) continue; const inner = X.ENEMY[pic]('ba' + id).replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, ''); A.addArt('char', id, () => inner); }
    }
    // With Snow Day's own pictures ready, the wampas wear them (the plain Hoth wampa is only the fallback).
    if (A && A.__sd26b) for (const id of ['sd_beast', 'sd_wampa']) if (D.UNIT_MAP[id]) delete D.UNIT_MAP[id].portrait;
  }
  // Enemies match the squad you bring: as many as your cards (the stage's own three first, then reinforcements),
  // at your squad's level. The Wampa King always stands in the middle.
  const lineup = (base, pool, n) => { const out = base.slice(0, Math.min(n, base.length)); while (out.length < n) out.push(pool); if (base.includes('sd_wampa')) { const rest = out.filter((x) => x !== 'sd_wampa'); while (rest.length > n - 1) rest.pop(); rest.splice(Math.floor(n / 2), 0, 'sd_wampa'); return rest; } return out; };
  let cur = null; // the Snow Day fight in progress: { st (stage index, 9 = the King), boss, n (enemy count) }
  if (!Player.__sd26enc) {
    Player.__sd26enc = true; const enc0 = Player.encounter.bind(Player);
    Player.encounter = function (params) {
      if (!params || !params.sd) return enc0(params);
      unitsReady();
      const e = enc0({ type: 'stage', planet: 'hoth', stage: 0 });
      const sq = Player.squadEntries('character');
      const lvl = Math.max(1, Math.round(sq.reduce((a, x) => a + (x.level || 1), 0) / Math.max(1, sq.length)));
      const stars = Math.max(1, Math.round(sq.reduce((a, x) => a + (x.stars || 1), 0) / Math.max(1, sq.length)));
      const n = Math.max(1, Math.min(5, sq.length || 3));
      if (params.sd === 'boss') { const G = SD.FROST[9]; return { ...e, kind: 'character', planet: 'hoth', name: 'The Wampa King', enemies: lineup(G.en, G.pool, n).map((x) => UID[x] || x), level: lvl, stars, enemyScale: 1.15, boss: 'sd_wampa', label: 'Snow Day · The Wampa King' }; }
      const G = SD.FROST[params.st] || SD.FROST[0];
      return { ...e, kind: 'character', planet: 'hoth', name: G.n, enemies: lineup(G.en, G.pool, n).map((x) => UID[x] || x), level: Math.max(1, lvl - 2 + Math.floor(params.st / 2)), stars, enemyScale: 0.9 + params.st * 0.03, boss: G.boss ? 'sd_wampa' : null, label: `Frostline · Stage ${params.st + 1} of 10` };
    };
  }

  // ---------- Each stage's twist ----------
  const BP = root.Battle && root.Battle.prototype;
  if (BP && !BP.__sd26t) {
    BP.__sd26t = true;
    const say = (ev, text) => ev.push({ type: 'log', text, side: 'enemy' });
    const big = (ev, uid, text) => ev.push({ type: 'b22', uid, text });
    const isSd = (b) => cur && b.units.some((u) => /^sd_/.test(u.id));
    const living = (b, side) => b.living(side);
    const b0 = BP.beginTurn;
    BP.beginTurn = function (unit) {
      const out = b0.call(this, unit);
      if (!isSd(this) || !unit.alive) return out;
      const ev = out.events; const st = cur.boss ? 9 : cur.st;
      const rounds = Math.floor((this.turnCount || 0) / Math.max(1, this.units.length));
      // Blizzard (stage 3): everyone loses a little health as their turn starts.
      if (st === 2) { const amt = Math.max(1, Math.round(unit.maxHp * 0.03)); if (unit.hp > amt + 1) this.applyDamage(unit, amt, false, ev, 'blizzard'); }
      if (unit.side !== 'enemy') return out;
      const foes = living(this, 'player');
      // Probe droids (stage 2): scan a card; after round 4 a surviving probe calls a fallen snowtrooper back in.
      if (unit.id === 'sd_probe' && foes.length) {
        const t = foes[Math.floor(this.rng() * foes.length)]; t.statuses.defDown = Math.max(t.statuses.defDown || 0, 2); ev.push({ type: 'status', uid: t.uid, status: 'defDown', turns: 2 });
        say(ev, `The probe droid scans ${t.def.name}: it takes extra damage.`);
        if (rounds >= 4 && !this.__sdCalled) { const f = this.units.find((u) => u.side === 'enemy' && !u.alive && u.id === 'sd_trooper'); if (f) { this.__sdCalled = true; f.alive = true; f.hp = Math.round(f.maxHp * 0.7); f.tm = 0; f.statuses = {}; ev.push({ type: 'revive', uid: f.uid, hp: f.hp }); big(ev, unit.uid, 'Reinforcements!'); say(ev, 'The probe droid called in another snowtrooper!'); } }
      }
      // The E-Web (stages 4 and 9) charges, then fires a heavy shot at your healthiest card every second turn. Shields soak it.
      if (unit.id === 'sd_eweb' && foes.length) {
        unit.__sdT = (unit.__sdT || 0) + 1;
        if (unit.__sdT % 2 === 1) { say(ev, 'The E-Web is charging a heavy shot…'); }
        else { const t = foes.slice().sort((a, b2) => b2.hp - a.hp)[0]; big(ev, unit.uid, 'Heavy shot!'); say(ev, `The E-Web fires a heavy shot at ${t.def.name}!`); const { amount, crit } = this.rollDamage(unit, t, 2.2); this.applyDamage(t, amount, crit, ev); }
      }
      // The AT-ST (stage 6) stomps two of your cards every turn.
      if (unit.id === 'sd_scout' && st === 5 && foes.length) {
        const pick = foes.slice().sort(() => this.rng() - 0.5).slice(0, 2); big(ev, unit.uid, 'Stomp!');
        for (const t of pick) { const { amount, crit } = this.rollDamage(unit, t, 0.6); this.applyDamage(t, amount, crit, ev); }
        say(ev, `The AT-ST stomps ${pick.map((t) => t.def.name).join(' and ')}.`);
      }
      // Hangar wampas (stage 7) fly into a rage below half health.
      if (unit.id === 'sd_beast' && st === 6 && unit.hp < unit.maxHp / 2 && !unit.__sdRage) { unit.__sdRage = true; unit.atk = Math.round(unit.atk * 1.45); big(ev, unit.uid, 'Rage!'); say(ev, `${unit.def.name} flies into a rage and hits much harder!`); }
      return out;
    };
    const a0 = BP.applyDamage;
    BP.applyDamage = function (target, amount, crit, events, source) {
      if (isSd(this) && target && target.side === 'enemy') {
        const st = cur.boss ? 9 : cur.st;
        // Blizzard: the wampas dodge a quarter of single hits.
        if (st === 2 && target.id === 'sd_beast' && !this.__sdAll && this.rng() < 0.25) { events.push({ type: 'log', text: `${target.def.name} vanishes into the snow: dodged!`, side: 'player' }); return; }
        // The AT-AT takes half damage while its guards stand (snowtroopers on stage 5, the AT-ST on stage 9).
        if (target.id === 'sd_atst' && (st === 4 || st === 8)) { const guard = st === 4 ? 'sd_trooper' : 'sd_scout'; if (this.living('enemy').some((u) => u.id === guard)) { amount = Math.max(1, Math.round(amount * 0.5)); if (!this.__sdShieldSaid) { this.__sdShieldSaid = true; events.push({ type: 'log', text: 'The AT-AT is guarded: it takes half damage until its guards fall.', side: 'enemy' }); } } }
      }
      const wasAlive = target && target.alive;
      a0.call(this, target, amount, crit, events, source);
      if (!isSd(this) || !target) return;
      // The Wampa King calls another wampa back at half health.
      if (target.id === 'sd_wampa' && target.alive && target.hp < target.maxHp / 2 && !this.__sdKing) {
        const f = this.units.find((u) => u.side === 'enemy' && !u.alive && u.id === 'sd_beast'); this.__sdKing = true;
        if (f) { f.alive = true; f.hp = Math.round(f.maxHp * 0.8); f.tm = 0; f.statuses = {}; events.push({ type: 'revive', uid: f.uid, hp: f.hp }); }
        else { target.statuses.offUp = Math.max(target.statuses.offUp || 0, 2); events.push({ type: 'status', uid: target.uid, status: 'offUp', turns: 2 }); }
        events.push({ type: 'b22', uid: target.uid, text: 'RAAWR!' }); events.push({ type: 'log', text: f ? 'The Wampa King roars and another wampa answers!' : 'The Wampa King roars in fury!', side: 'enemy' });
      }
      // Two waves (stage 8): when the first wave falls, two more snowtroopers charge in.
      if (wasAlive && !target.alive && !cur.boss && cur.st === 7 && !this.__sdWave && !this.living('enemy').length) {
        this.__sdWave = true;
        const back2 = this.units.filter((u) => u.side === 'enemy' && u.id === 'sd_trooper').slice(0, 2);
        const list = back2.length ? back2 : this.units.filter((u) => u.side === 'enemy').slice(0, 2);
        for (const f of list) { f.alive = true; f.hp = f.maxHp; f.tm = 0; f.ult = 0; f.statuses = {}; events.push({ type: 'revive', uid: f.uid, hp: f.hp }); }
        events.push({ type: 'b22', uid: list[0].uid, text: 'Second wave!' }); events.push({ type: 'log', text: 'Two more snowtroopers charge in!', side: 'enemy' });
      }
    };
    const act0 = BP.act;
    BP.act = function (unit, idx, t) {
      const ab = unit && unit.abilities && unit.abilities[idx];
      this.__sdAll = !!(ab && /^all/.test(ab.target || ''));
      try { return act0.call(this, unit, idx, t); } finally { this.__sdAll = false; }
    };
  }

  let back = false; let backTo = null;
  function fight(params) {
    unitsReady();
    if (!Player.squadEntries('character').length) { toast('Pick a ground squad first.'); return; }
    cur = { st: params.st | 0, boss: params.sd === 'boss' };
    back = true; backTo = params.sd === 'boss' ? 'cave' : 'frost'; close();
    // The game's own squad screen: pick who goes (1 to 5 cards); the enemies match what you bring.
    if (UI.App && UI.App.go) UI.App.go('squad', { type: 'stage', planet: 'hoth', stage: 0, ...params });
    else root.BattleUI.start({ type: 'stage', planet: 'hoth', stage: 0, ...params });
  }
  // Stars: 3 if your whole squad survives, 2 if half or more do, 1 otherwise. Gold stars: 3 stars inside the stage's round limit.
  function campWin(st, battle) {
    const h = S(); const mine = battle && battle.side ? battle.side('player') : [];
    const alive = mine.filter((u) => u.hp > 0).length; const stars = alive === mine.length ? 3 : alive * 2 >= mine.length ? 2 : 1;
    const first = !h.cs10[st]; h.cs10[st] = Math.max(h.cs10[st] | 0, stars);
    const rounds = battle ? Math.ceil((battle.turnCount || 0) / Math.max(1, battle.units.length)) : 99;
    const gold = stars >= 3 && rounds <= (SD.FROST[st].par || 0);
    if (gold) h.gild10[st] = 1;
    if (first) grant(SD.FROST[st].pay);
    h.last = { st, stars, gold, first, pay: first ? SD.FROST[st].pay : null, rounds };
    if (h.cs10.every((x) => x >= 3) && !h.own['pfp:Snowtrooper Scarf']) { grant(['pfp', 'Snowtrooper Scarf']); h.secretPop = 1; }
    save(); bump(() => {});
  }

  // ---------- Opening Snow Day: the screens and pictures load the first time, and are dropped again on close ----------
  const PERF = () => document.body.classList.contains('perf-lite');
  const addScript = (src) => new Promise((res) => { const sc = document.createElement('script'); sc.src = root.__ver ? root.__ver(src) : src; sc.onload = res; sc.onerror = res; document.head.appendChild(sc); });
  const addFont = () => {
    if (!document.getElementById('sdg-font')) { const f = document.createElement('link'); f.id = 'sdg-font'; f.rel = 'stylesheet'; f.href = 'https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Nunito:wght@400;600;700;800&display=swap'; document.head.appendChild(f); } };
  let uiP = null;
  const loadUI = () => uiP || (uiP = (async () => { addFont(); await loadArt(); if (!root.SDX) await addScript('js/snowday-x.js'); if (!root.SnowDayUI) await addScript('js/snowday-ui.js'); })().catch(() => { uiP = null; }));
  let opening = false;
  function open(panel) {
    try { eqCheck(); } catch (e) { /* */ }
    if (!on() || opening) return; opening = true;
    const sp = document.createElement('div'); sp.className = 'sd-wait'; sp.innerHTML = '<span></span>'; document.body.appendChild(sp);
    loadUI().then(() => { sp.remove(); opening = false; if (!root.SnowDayUI) { toast('Snow Day could not load. Check your connection and try again.'); return; } bump((i, m, h) => { if (m.k === 'login' && (i < N - 1 || dayNo() >= N - 1)) h.p[i] = 1; }); root.SnowDayUI.mount(panel); });
  }
  function close() { if (root.SnowDayUI) root.SnowDayUI.unmount(); }
  const ui = () => root.SnowDayUI;
  const refresh = () => { try { if (ui() && ui().open()) ui().render(); } catch (e) { /* */ } };

  // ---------- Wishes go to the developers with the weekly suggestions ----------
  async function wishSend(text) {
    const F = root.__hnFb; if (!F || !F.signedIn) throw new Error('offline');
    const u = await F.signedIn(); if (!u) throw new Error('offline');
    await F.fs.collection('hn/live/suggestions').add({ text: text.slice(0, 600), t: F.firebase.firestore.FieldValue.serverTimestamp(), lvl: (Player.state.account.level | 0) || 1 });
  }
  const dayKey = () => new Date(now()).toDateString();

  // ---------- What the screens can ask for ----------
  const me = () => { try { return root.HN && root.HN.cos25 ? root.HN.cos25.me() : null; } catch (e) { return null; } };
  // ---------- The Wampa King raid (HoloNet, level 25 and up): globes by your rank when each raid week ends ----------
  const hn = () => root.HN;
  const wampaLive = () => { try { const H = hn(); return !!(H && H.raidNow && H.raidNow().id === 'raid_sdwampa'); } catch (e) { return false; } };
  // The raid's own pictures (the festive Wampa King and his Snow Wampas), loaded the first time the HoloNet opens in a Wampa week.
  let raidArtP = false;
  const raidArtReady = () => { const R = root.SD26RAID; const A = root.Art; if (!R || !A || !A.addArt) return; A.addArt('char', 'sd26_king', () => R.king); A.addArt('char', 'sd26_snowwampa', () => R.beast);
    if (D.UNIT_MAP.raid_sdwampa) D.UNIT_MAP.raid_sdwampa.portrait = 'sd26_king'; if (D.UNIT_MAP.hn_sd_wampa) D.UNIT_MAP.hn_sd_wampa.portrait = 'sd26_snowwampa';
    try { if (UI.App && UI.App.current === 'holonet' && !UI.App.battleActive && UI.App.refresh) UI.App.refresh(); } catch (e) { /* drawn next time */ } };
  const loadRaidArt = () => { if (raidArtP || root.SD26RAID) return; raidArtP = true; const sc = document.createElement('script'); sc.src = root.__ver ? root.__ver('js/sd26-raid.js') : 'js/sd26-raid.js'; sc.onerror = () => { raidArtP = false; }; document.head.appendChild(sc); };
  const GLOBES = ['Hoth Snow Globe', 'Snow Globe', 'Golden Snow Globe', 'Kyber Snow Globe · rank 1', 'Kyber Snow Globe · rank 2', 'Kyber Snow Globe · rank 3'];
  // Your latest place on each week's board, kept until that week ends.
  function snap(rk) { if (!rk || !(rk.rank > 0) || rk.boss !== 'raid_sdwampa') return; try { const H = hn(); if (H && H.sdNoRank && H.sdNoRank(rk.week)) return; } catch (e) { /* */ } const h = S(); const wr = h.wr = h.wr || {}; const o = wr[rk.week] || {}; if (o.aw) return; if (o.r !== rk.rank || o.d !== rk.dmg) { wr[rk.week] = { r: rk.rank, d: rk.dmg }; save(); } }
  const globesFor = (r) => ['Hoth Snow Globe'].concat(r <= 100 ? ['Snow Globe'] : [], r <= 25 ? ['Golden Snow Globe'] : [], r <= 3 ? ['Kyber Snow Globe · rank ' + r] : []);
  let awarding = false;
  function weekEnd() {
    const H = hn(); if (!H || !H.week || awarding) return; const h = S(); const wr = h.wr || {}; const w = H.week();
    const due = Object.keys(wr).filter((k) => +k < w && !wr[k].aw); if (!due.length) return;
    if (busy()) return; awarding = true;
    const got = []; let best = 0;
    for (const k of due) { const r = wr[k].r | 0; wr[k].aw = 1; if (!r) continue; best = best ? Math.min(best, r) : r;
      const list = globesFor(r).map((g) => ['frame', g]).concat(r <= 1000 ? [['pfp', 'Wampa in a Santa Hat'], ['win', 'Snowspeeder Victory Lap']] : []);
      for (const x of list) { const key = x[0] + ':' + x[1]; if (!h.own[key]) { grant(x); got.push(x); } } }
    save(); awarding = false;
    if (!best) return;
    const name = (x) => x[0] === 'frame' ? `${x[1]} frame` : x[0] === 'pfp' ? `${x[1]} profile picture` : `${x[1]} win screen`;
    // The reward card: the rank up top, then each new reward with its picture (art loads first; it's small).
    const show = () => { try {
      const tile = (x) => { const a = ART()[`${x[0]}:${x[1]}`]; return `<figure class="wk-it wk-${x[0]}"><div class="wk-pic">${a ? uq(a) : ''}</div><figcaption>${esc(name(x))}</figcaption></figure>`; };
      const medal = best <= 3 ? 'k' : best <= 25 ? 'g' : best <= 100 ? 's' : 'h';
      const m = UI.openModal(`<div class="sd-wk"><div class="wk-top"><span class="wk-snow" aria-hidden="true"></span><p class="wk-ey">Snow Day · the Wampa King raid</p><div class="wk-rank wk-${medal}"><small>You finished</small><b>#${best}</b></div><h2>Raid week over</h2></div>
        ${got.length ? `<p class="wk-lead">New for your profile</p><div class="wk-grid">${got.map(tile).join('')}</div><p class="wk-note">Find them in the Cosmetics tab.</p>` : '<p class="wk-lead">You already have every globe this rank earns. Climb higher next week for more.</p>'}
        <div class="modal-actions"><button type="button" class="btn btn-primary" data-x>Collect</button></div></div>`, { small: true, cls: 'sd-wkm' });
      const x = m && m.root && m.root.querySelector('[data-x]'); if (x) x.onclick = () => m.close();
    } catch (e) { toast(`Raid week over: you finished #${best}.`); } };
    try { loadArt().then(show, show); } catch (e) { show(); }
  }
  setInterval(() => { try { if (!on()) return; if (wampaLive()) snap(hn().raidRank()); weekEnd(); } catch (e) { /* */ } }, 60000);
  setTimeout(() => { try { if (on()) weekEnd(); } catch (e) { /* */ } }, 9000);
  const EXTRA = { 'x:holocron': 'holocron', 'x:astromech': 'recruit', 'x:carbonite': 'squadron', 'x:sith': 'strongbox' };
  const LIMITS = { 'x:kyber': 10, 'x:credits': 20, 'x:sith': 8, 'x:holocron': 15, 'x:astromech': 15, 'x:carbonite': 15, 'x:cubes': 10, 'x:dice': 10 };
  const API = {
    h: S, save, now, dayNo, live, on, perf: PERF, hnLevel,
    need, prog, ready, state, opened, missionText,
    tester: () => testDay() != null,
    wallet: () => ({ credits: Player.state.credits | 0, beskar: beskar(), kyber: Player.state.crystals | 0 }),
    raid: () => { const H = hn(); const globes = GLOBES.filter((g) => S().own['frame:' + g]);
      if (!wampaLive()) return { live: false, runs: 0, max: 3, dmg: 0, rank: 0, globes };
      let rk = { rank: 0 }; try { rk = H.raidRank(); snap(rk); } catch (e) { /* board not ready */ }
      const rec = (H.S().raids || {})[`${H.raidWk ? H.raidWk() : H.week()}:raid_sdwampa`] || {};
      return { live: true, runs: H.bigRaid() ? Math.max(0, H.RAID_DAY_RUNS - H.raidRunsLeft()) : 0, max: H.RAID_DAY_RUNS || 3, dmg: rec.dmg | 0, rank: rk.rank | 0, globes }; },
    myAvatar: () => { try { const m = me(); return m ? root.HN.cos25.avatar(m, 'lg') : ''; } catch (e) { return ''; } },
    myName: () => { const m = me(); return (m && m.tag) || 'You'; },
    myLevelLine: () => { const lv = (Player.state.account || {}).level | 0; return lv ? `Level ${lv} · your profile` : 'Your profile'; },
    visit: () => { const h = S(); h.vis = 1; bump((i, m, hh) => { if (m.k === 'visit') add(hh, i); }); save(); },
    equip: () => { const h = S(); h.eq = 1; bump((i, m, hh) => { if (m.k === 'equip') add(hh, i); }); save(); close(); try { if (root.Cos25 && root.Cos25.open) root.Cos25.open(); } catch (e) { /* */ } },
    openDoor: (i) => { const h = S(); if (h.d[i] || !ready(i)) return false; h.d[i] = 1; SD.DAYS[i].r.forEach(grant); save(); advent(); return true; },
    markDoor: (i) => { const h = S(); if (h.d[i] || !ready(i)) return false; h.d[i] = 1; save(); advent(); return true; },
    // Luthen's stall: how many of each repeatable item one pilot can buy across the whole event.
    limit: (key) => LIMITS[key] || 0,
    left: (key) => { const n = LIMITS[key]; if (!n) return Infinity; const bc = S().bc || {}; return Math.max(0, n - (bc[key] | 0)); },
    buy: (it) => {
      if (LIMITS[it.key] && API.left(it.key) <= 0) return 'soldout';
      if (!spendBeskar(it.cost)) return false;
      const h = S();
      if (LIMITS[it.key]) { h.bc = h.bc || {}; h.bc[it.key] = (h.bc[it.key] | 0) + 1; }
      if (it.give) grant(it.give);
      else if (it.key === 'x:cubes') { Player.state.luck.charmCrates = (Player.state.luck.charmCrates | 0) + 3; }
      else if (it.key === 'x:dice') { Player.state.luck.dice = (Player.state.luck.dice | 0) + 2; }
      else if (EXTRA[it.key]) { save(); const id = EXTRA[it.key]; return () => { try { const r = Player.openPack(id, null, { free: true }); if (r && UI.packReveal) UI.packReveal(r, id); } catch (e) { /* */ } }; }
      else grant(it.key.split(/:(.+)/));
      h.bought = (h.bought | 0) + 1; save(); if (UI.updateWallet) UI.updateWallet(); return true;
    },
    spendCredits: (n) => { if ((Player.state.credits | 0) < n) return false; Player.state.credits -= n; save(); if (UI.updateWallet) UI.updateWallet(); return true; },
    grantOwn: (key) => { grant(key.split(/:(.+)/)); },
    grantOwn27: (ref) => grant(ref),
    secretGen: (pick) => { const h = S(); h.gen = { pick }; save(); },
    genDone: () => { setTimeout(() => { if (UI.celebrateFeat) UI.celebrateFeat('sd26_gen'); }, 350); },
    wishes: () => (S().wish || []).filter((w) => w.day === dayKey()),
    wishSend: (type, card, txt) => {
      const h = S(); const ty = SD.WISH_TYPES.find((x) => x[0] === type); const text = `[Christmas wish · ${ty ? ty[1] : 'Wish'}${card ? ' · ' + card : ''}] ${txt}`;
      (h.wish = h.wish || []).push({ day: dayKey(), type: ty ? ty[1] : 'Wish', txt: String(txt).slice(0, 400) }); if (h.wish.length > 60) h.wish.splice(0, h.wish.length - 60); save();
      wishSend(text).catch(() => { (h.wishQ = h.wishQ || []).push(text); save(); });
    },
    xmasGift: (i, g) => { const h = S(); h.xg = h.xg || {}; if (h.xg[i]) return; h.xg[i] = 1; if (g[0] === 'holocron') { save(); setTimeout(() => { try { const r = Player.openPack('holocron', null, { free: true }); if (r && UI.packReveal) UI.packReveal(r, 'holocron'); } catch (e) { /* */ } }, 300); return; } grant(g); },
    xmasDone: () => { const h = S(); h.xmas = 1; save(); },
    practice: () => { close(); try { UI.App.go('home'); } catch (e) { /* */ } toast('Win battles anywhere: they count for Rex\'s mission.'); },
    fightStage: (i) => fight({ sd: 'camp', st: i }),
    raidWeekEnd: () => weekEnd(), raidArtReady,
    fightBoss: () => { if (hnLevel() && wampaLive()) { close(); try { UI.App.go('holonet', { view: 'raid' }); } catch (e) { /* */ } return; } fight({ sd: 'boss' }); },
    close,
    setTestDay: (v) => { try { localStorage.setItem('swcg-sd-test', String(v)); } catch (e) { /* */ } },
    cheatDone: (i) => { const h = S(); const m = SD.DAYS[i].m; if (m.k === 'camp') { for (let k = 0; k < need(i); k++) h.cs10[k] = Math.max(h.cs10[k] | 0, 1); } else if (m.k === 'upgrade') h.p[i] = { s: 1, l: 10 }; else h.p[i] = need(i); save(); },
    cheatAll: () => { const h = S(); for (let i = 0; i < N - 1; i++) { if (!h.d[i]) { h.d[i] = 1; SD.DAYS[i].r.forEach(grant); } } save(); advent(); },
    reset: () => { delete Player.state.sd26; save(); },
  };
  // All 27 doors: a quiet extra. The finished picture becomes a win screen, plus 100 Kyber and the Advent badge.
  function advent() {
    const h = S(); if (h.adv || opened() < N) return;
    h.adv = 1; grant(['win', 'Snow Globe MVP win screen']); Player.state.crystals = (Player.state.crystals || 0) + 100; save();
    setTimeout(() => { if (UI.celebrateFeat) UI.celebrateFeat('sd26_adv'); }, 2400);
  }
  function christmas() { open(); const t = setInterval(() => { if (ui() && ui().open()) { clearInterval(t); ui().christmas(); } }, 200); setTimeout(() => clearInterval(t), 20000); }

  function badge() { const g = document.querySelector('.sd-globe b'); if (!g) return; const i = Math.min(Math.max(dayNo(), 0), N - 1); const due = live() && !S().d[i] && dayNo() < N - 1; g.hidden = !due; g.textContent = String(i + 1); }
  // ---------- Ways in: the snow globe over the galaxy, and a sign in Luthen's Gallery ----------
  function globe() {
    if (!on() || gone()) return; const map = document.querySelector('#screen .home-galaxy'); if (!map || map.querySelector('.sd-globe')) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'sd-globe'; b.setAttribute('aria-label', 'Snow Day at Echo Base');
    b.innerHTML = `<svg viewBox="0 0 80 90" aria-hidden="true"><defs><radialGradient id="sdgg" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset=".45" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#bfe0ff" stop-opacity=".35"/></radialGradient><clipPath id="sdgc"><circle cx="40" cy="38" r="30"/></clipPath></defs><g clip-path="url(#sdgc)"><rect x="10" y="8" width="60" height="60" fill="#22406e"/><path d="M10 52 Q40 44 70 52 V68 H10Z" fill="#eef4ff"/><path d="M26 52 Q40 32 54 52Z" fill="#cfe0f5"/><rect x="35" y="44" width="10" height="8" fill="#ffcf7a"/><path d="M58 52 L64 40 L70 52Z" fill="#1f7a3e"/><g class="sd-gsnow">${[[20, 20], [32, 30], [50, 18], [60, 32], [28, 42], [46, 28]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="#fff"/>`).join('')}</g></g><circle cx="40" cy="38" r="30" fill="url(#sdgg)"/><circle cx="40" cy="38" r="30" fill="none" stroke="#dceeff" stroke-width="2"/><path d="M16 62 Q40 72 64 62 L70 80 Q40 90 10 80Z" fill="#c8a050"/><text x="40" y="80" text-anchor="middle" font-family="Fredoka,Arial" font-weight="700" font-size="8" fill="#2a1c00">SNOW DAY</text></svg><b>${Math.min(Math.max(dayNo(), 0), N - 1) + 1}</b>`;
    b.onclick = () => open(); map.appendChild(b); badge(); requestAnimationFrame(placeGlobe);
  }
  // The globe sits by Hoth, where Echo Base is. If Hoth isn't on the map it stays at the top.
  function placeGlobe() {
    const g = document.querySelector('#screen .home-galaxy .sd-globe'); if (!g) return;
    const map = g.parentElement; const h = map.querySelector('[data-planet="hoth"]');
    const m = map.getBoundingClientRect(); const r = h && h.getBoundingClientRect();
    if (!r || !r.width || (innerWidth > innerHeight && innerHeight <= 500)) { g.classList.remove('at-hoth'); g.style.left = g.style.top = ''; return; }
    g.classList.add('at-hoth');
    const gw = g.offsetWidth || 60, gh = g.offsetHeight || 66;
    const left = Math.max(4, Math.min(m.width - gw - 4, r.left - m.left - gw * 0.8));
    const top = Math.max(4, Math.min(m.height - gh - 4, r.top - m.top - gh * 0.7));
    g.style.left = Math.round(left) + 'px'; g.style.top = Math.round(top) + 'px';
  }
  addEventListener('resize', () => requestAnimationFrame(placeGlobe));
  ;(root.Perf && root.Perf.idle ? root.Perf.idle.bind(root.Perf) : setInterval)(placeGlobe, 2000);
  function gallerySign() {
    if (!on()) return; const hero = document.querySelector('.lu25-hero'); if (!hero || hero.querySelector('.sd-sign')) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'sd-sign'; b.innerHTML = '<span>❄</span> Snow Day at Echo Base <span>→</span>'; b.onclick = () => open(); hero.appendChild(b);
  }
  const A = UI.App;
  if (A && !A.__sd26) {
    A.__sd26 = true; const go = A.go.bind(A);
    A.go = function (screen, params, opts) { const r = go(screen, params, opts); try { if (screen === 'holonet' && wampaLive()) loadRaidArt(); if (screen === 'home') setTimeout(globe, 60); if (back && screen !== 'battle' && screen !== 'squad' && !A.battleActive) { back = false; const to = backTo; backTo = null; setTimeout(() => open(to), 250); } } catch (e) { /* decoration only */ } return r; };
  }
  ;(root.Perf && root.Perf.idle ? root.Perf.idle.bind(root.Perf) : setInterval)(() => { try { if (!on()) return; globe(); gallerySign(); flush(); } catch (e) { /* */ } }, 1500);
  [4000, 15000, 45000].forEach((ms) => setTimeout(mirror, ms));
  const flush = () => { mirror(); const h = S(); if (h.pendB && root.HN && root.HN.S) { const n = h.pendB; h.pendB = 0; addBeskar(n); save(); } if (h.wishQ && h.wishQ.length) { const q = h.wishQ.splice(0); save(); q.forEach((t) => wishSend(t).catch(() => { (h.wishQ = h.wishQ || []).push(t); save(); })); } };
  // Login doors open their mission automatically; Christmas morning plays instead of the galaxy.
  const busy = () => !!document.querySelector('.app-splash, .hv-ann, .modal-backdrop, .tut-intro, .tut-coach, .walkout, .feat-show, .feat-cine, .rank-up') || (A && A.battleActive);
  // Door 7 is a free door (Dec 7): everyone who hasn't opened it gets its reward automatically, once, when the screen is clear.
  const free7 = () => { try { if (!on() || gone() || !Player.state) return; const h = S(); if (h.d[6] || dayNo() < 6) return; if (busy()) { setTimeout(free7, 4000); return; } if (API.openDoor(6)) toast('Snow Day door 7 is on the house: the Ewok Elf profile picture and 25 Kyber are yours.'); } catch (e) { /* */ } };
  setTimeout(free7, 8000);
  const morning = () => { try { if (!live()) return; bump((i, m, h) => { if (m.k === 'login' && (i < N - 1 || dayNo() >= N - 1)) h.p[i] = 1; }); if (dayNo() === N - 1 && !S().xmas) { if (busy()) { setTimeout(morning, 1500); return; } christmas(); } } catch (e) { /* */ } };
  setTimeout(morning, 3000);

  // ---------- Badges ----------
  if (UI.hooks.feats) UI.hooks.feats.push((s) => { const h = (s && s.sd26) || {}; const out = [];
    if (h.gen && h.gen.pick) out.push({ id: 'sd26_gen', secret: true, tier: 5, icon: 'trophy', name: 'Generosity', desc: `Wished Luthen a Merry Christmas and gave him a gift. You chose: ${h.gen.pick}`, have: 1, need: 1 });
    if (h.adv) out.push({ id: 'sd26_adv', tier: 4, icon: 'trophy', name: 'Advent at Echo Base', desc: 'Opened all 27 doors of the Snow Day calendar', have: 1, need: 1 });
    if (h.hero) out.push({ id: 'sd26_hero', tier: 5, icon: 'medal', name: 'Snow Day Hero', desc: 'Finished all of Snow Day: every advent door, all 10 Frostline stages and a Wampa King raid run', have: 1, need: 1 });
    return out; });
  // Snow Day Hero: every door, the whole Frostline campaign and at least one Wampa King raid run.
  const HERO_SVG = '<svg viewBox="0 0 200 200" class="sd-hero-crest" aria-hidden="true"> <defs> <radialGradient id="sdh-face" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#2b5c8f"/><stop offset=".6" stop-color="#12325a"/><stop offset="1" stop-color="#0a1c36"/></radialGradient> <linearGradient id="sdh-rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2b8"/><stop offset=".35" stop-color="#ffd23f"/><stop offset=".7" stop-color="#c7901a"/><stop offset="1" stop-color="#ffe58a"/></linearGradient> <linearGradient id="sdh-rib" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8333f"/><stop offset="1" stop-color="#9a1824"/></linearGradient> <linearGradient id="sdh-rib2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f9a54"/><stop offset="1" stop-color="#0f5c30"/></linearGradient> <clipPath id="sdh-cf"><circle cx="100" cy="92" r="58"/></clipPath> </defs> <path d="M64 130 L44 192 L64 180 L76 196 L92 140Z" fill="url(#sdh-rib)"/><path d="M136 130 L156 192 L136 180 L124 196 L108 140Z" fill="url(#sdh-rib2)"/> <path d="M70 150 L60 178 M130 150 L140 178" stroke="#fff" stroke-width="2" opacity=".35"/> <g> <circle cx="100" cy="92" r="72" fill="url(#sdh-rim)"/> <g fill="#c7901a"> <circle cx="100" cy="24" r="4"/><circle cx="100" cy="160" r="4"/><circle cx="32" cy="92" r="4"/><circle cx="168" cy="92" r="4"/> <circle cx="52" cy="44" r="3.4"/><circle cx="148" cy="44" r="3.4"/><circle cx="52" cy="140" r="3.4"/><circle cx="148" cy="140" r="3.4"/> </g> <circle cx="100" cy="92" r="62" fill="#7a5a12"/> <circle cx="100" cy="92" r="58" fill="url(#sdh-face)"/> <g clip-path="url(#sdh-cf)"> <g fill="#fff" opacity=".75"><circle cx="60" cy="60" r="1.6"/><circle cx="140" cy="56" r="1.2"/><circle cx="128" cy="80" r="1.4"/><circle cx="70" cy="96" r="1.2"/><circle cx="150" cy="104" r="1.6"/><circle cx="84" cy="48" r="1"/><circle cx="118" cy="40" r="1.3"/></g> <path d="M38 150 Q70 118 100 128 Q132 118 162 150Z" fill="#dfeeff"/> <path d="M66 136 A34 26 0 0 1 134 136Z" fill="#cfe2f5"/><path d="M78 136 A22 17 0 0 1 122 136Z" fill="#b6d2ec"/> <rect x="94" y="124" width="12" height="12" rx="2.5" fill="#6f98bf"/><rect x="96.5" y="127" width="7" height="9" rx="1.5" fill="#ffd23f" opacity=".85"/> </g> <g transform="translate(100 74)" stroke="#fff" stroke-linecap="round" fill="none"> <g stroke-width="4"><line x1="0" y1="-30" x2="0" y2="30"/><line x1="-26" y1="-15" x2="26" y2="15"/><line x1="-26" y1="15" x2="26" y2="-15"/></g> <g stroke-width="2.6"> <path d="M-7 -23 L0 -16 L7 -23 M-7 23 L0 16 L7 23"/> <path d="M-23 -6 L-14 -8 L-17 -17 M23 6 L14 8 L17 17"/> <path d="M-23 6 L-14 8 L-17 17 M23 -6 L14 -8 L17 -17"/> </g> <circle r="6" fill="#ffd23f" stroke="#fff" stroke-width="2"/> </g> <circle cx="100" cy="92" r="58" fill="none" stroke="#fff" stroke-width="1.5" opacity=".35"/> <path d="M58 52 A58 58 0 0 1 120 36" stroke="#fff" stroke-width="4" fill="none" opacity=".25" stroke-linecap="round"/> </g> <g transform="translate(100 168)"> <path d="M-62 -12 L62 -12 L70 0 L62 12 L-62 12 L-70 0Z" fill="#e8333f" stroke="#ffd23f" stroke-width="2"/> <text x="0" y="5" text-anchor="middle" font-family="Oxanium, Arial Black, sans-serif" font-weight="800" font-size="13" fill="#fff" letter-spacing="1.5">SNOW DAY HERO</text> </g> </svg>';
  if (UI.hooks.crests) UI.hooks.crests.sd26_hero = () => HERO_SVG;
  function heroCheck() {
    const h = S(); if (h.hero) return;
    const camp = (h.cs10 || []).filter(Boolean).length >= 10;
    const raid = !!h.raided || Object.keys(h.wr || {}).length > 0;
    if (h.adv && camp && raid) { h.hero = 1; save(); setTimeout(() => { if (UI.celebrateFeat) UI.celebrateFeat('sd26_hero'); }, 3200); }
  }
  setInterval(() => { try { if (on()) heroCheck(); } catch (e) { /* */ } }, 5000);

  // ---------- Styles ----------
  const css = `
  body.sd-open{overflow:hidden}
  .sd-root{position:fixed;inset:0;z-index:48;background:#060c1c;color:#eef4ff;opacity:0;transition:opacity .3s}
  .sd-root.in{opacity:1}.sd-scroll{position:absolute;inset:0;overflow:auto;-webkit-overflow-scrolling:touch;padding:0 max(12px,env(safe-area-inset-left)) 40px max(12px,env(safe-area-inset-right))}
  .sd-top{position:sticky;top:0;z-index:3;display:flex;gap:10px;align-items:center;padding:10px 0;background:linear-gradient(180deg,#060c1c 70%,rgba(6,12,28,0))}
  .sd-top b{display:block;font:800 18px var(--font-display,system-ui)}.sd-top small{display:block;font-size:12px;color:#ffd23f}
  .sd-x{width:38px;height:38px;border-radius:50%;border:1px solid #2a3c62;background:#13213f;color:#fff;font-size:16px;cursor:pointer;flex:none}
  .sd-tester{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 10px;padding:6px 10px;border-radius:10px;background:#3a2a00;border:1px dashed #ffd23f;font-size:12px}
  .sd-body{max-width:980px;margin:0 auto;display:grid;gap:12px}
  .sd-stage{position:relative;border-radius:16px;overflow:hidden;border:1px solid #2a3c62;box-shadow:0 12px 30px rgba(0,0,0,.45)}
  .sd-hub-svg{display:block;width:100%;height:auto}
  .sd-hot{position:absolute;border:0;background:transparent;cursor:pointer;border-radius:12px;padding:0}
  .sd-hot span{position:absolute;left:50%;bottom:-2px;transform:translate(-50%,100%);white-space:nowrap;font:700 10px var(--font-display,system-ui);padding:3px 8px;border-radius:999px;background:rgba(6,12,28,.85);color:#ffd23f;opacity:0;transition:opacity .2s;pointer-events:none}
  .sd-hot:hover,.sd-hot:focus-visible{box-shadow:0 0 0 2px #ffd23f,0 0 18px rgba(255,210,63,.45)}.sd-hot:hover span,.sd-hot:focus-visible span{opacity:1}
  .sd-catch{margin:0;text-align:center;font-size:13px;padding:8px 12px;border-radius:10px;background:#123a24;border:1px solid #2f9a55;color:#bff5d0}
  .sd-today{display:grid;grid-template-columns:64px 1fr auto;gap:12px;align-items:center;padding:12px;border-radius:14px;background:linear-gradient(135deg,#1a2c52,#13213f);border:1px solid #2a3c62}
  .sd-today-rex svg{width:64px;height:64px;border-radius:50%;display:block}.sd-today p{margin:2px 0;font-size:13px}.sd-today b{font:700 16px var(--font-display,system-ui)}
  .sd-bar{height:8px;border-radius:4px;background:#0b1630;overflow:hidden;margin-top:6px}.sd-bar i{display:block;height:100%;background:linear-gradient(90deg,#3bd16f,#9af0b4);border-radius:4px;transition:width .4s}
  .sd-nav{display:flex;flex-wrap:wrap;gap:6px}.sd-chip{font:600 13px var(--font-display,system-ui);padding:8px 14px;border-radius:999px;border:1px solid #2a3c62;background:#13213f;color:#eef4ff;cursor:pointer}.sd-chip:hover{border-color:#ffd23f}
  .sd-back{justify-self:start;font:600 13px var(--font-display,system-ui);padding:6px 12px;border-radius:999px;border:1px solid #2a3c62;background:#13213f;color:#eef4ff;cursor:pointer}
  .sd-p-head h2{margin:0;font:800 22px var(--font-display,system-ui)}.sd-p-head p{margin:4px 0 0}
  .sd-wd,.sd-cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px}.sd-wd span{text-align:center;font:700 11px var(--font-display,system-ui);letter-spacing:.1em;color:#a9bbd8;text-transform:uppercase}
  .sd-door{position:relative;display:grid;place-items:center;aspect-ratio:3/4;padding:0;border:0;border-radius:8px;background:none;cursor:pointer;transition:transform .2s}.sd-door svg{width:100%;height:100%;display:block;border-radius:8px}
  .sd-door small{position:absolute;bottom:3px;left:0;right:0;text-align:center;font:700 9px var(--font-display,system-ui);color:#fff;text-shadow:0 1px 2px #000}
  .sd-door.lock{filter:grayscale(.75) brightness(.55);cursor:default}.sd-door.lock:hover{transform:none}
  .sd-door.today{animation:sdw 1.8s ease-in-out infinite;box-shadow:0 0 0 2px #ffd23f,0 0 22px rgba(255,210,63,.55);border-radius:8px}@keyframes sdw{0%,100%{transform:rotate(0)}25%{transform:rotate(-2.5deg)}75%{transform:rotate(2.5deg)}}
  .sd-door.catch{box-shadow:0 0 0 2px #ff8a3a}.sd-door.boss:not(.done){box-shadow:0 0 0 2px #c8102e}.sd-door.camp:not(.done){box-shadow:0 0 0 2px #9ad0ff}.sd-door.xmas{box-shadow:0 0 0 2px #ffd23f}
  .sd-door.done{background:#0b1630;border:2px solid #3bd16f}.sd-door-in{display:grid;place-items:center;width:100%;height:100%;padding:6px;overflow:hidden}.sd-door-in svg{width:100%;height:auto;max-height:100%}
  .sd-door-n{position:absolute;top:3px;left:4px;width:18px;height:18px;border-radius:50%;background:#3bd16f;color:#062010;font:800 10px/18px var(--font-display,system-ui)}
  .sd-door em{position:absolute;top:-6px;right:-6px;font:700 9px var(--font-display,system-ui);font-style:normal;padding:2px 6px;border-radius:999px;background:#ff8a3a;color:#2a1000}.sd-door em.go{background:#3bd16f;color:#062010}
  .sd-door:not(.lock):hover{transform:translateY(-3px)}
  .sd-modal .modal{max-width:520px}
  .sd-sheet{display:grid;gap:8px}.sd-sheet h2{margin:0}.sd-sheet-door{width:84px;margin:0 auto}.sd-sheet-door svg{width:100%;display:block;border-radius:8px}.sd-sheet-door.lock{filter:grayscale(.7) brightness(.6)}
  .sd-rexline{display:grid;grid-template-columns:72px 1fr;gap:10px;align-items:start;padding:10px;border-radius:12px;background:#13213f}.sd-rexline svg{width:72px;height:72px;border-radius:50%}.sd-rexline p{margin:4px 0 0;font-size:14px}
  .sd-task{margin:6px 0 0}.sd-test{margin:4px 0 0;text-align:center}
  .sd-rw{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px}.sd-rw li{display:grid;gap:4px;justify-items:center;text-align:center;font-size:12px;padding:6px;border-radius:10px;background:#0b1630}
  .sd-rw-a{display:grid;place-items:center;width:100%;overflow:hidden;border-radius:6px}.sd-rw-a svg{display:block;width:100%;height:auto}.sd-rw li.sq .sd-rw-a svg,.sd-rw-a.sq svg{max-width:84px}.sd-rw li.tall .sd-rw-a svg,.sd-rw-a.tall svg{max-width:54px}.sd-rw li.cur .sd-rw-a svg{max-width:34px}
  .sd-rev{display:grid;gap:8px;justify-items:center;text-align:center}.sd-rev h2{margin:0}.sd-rlist{margin:0;padding:0;list-style:none;font-weight:700}
  .sd-rev-door{position:relative;width:180px;height:210px;perspective:600px}.sd-swing{position:absolute;inset:0;z-index:2;transform-origin:left center;animation:sdsw 1.1s .2s ease-in forwards}.sd-swing svg{width:100%;height:100%}
  @keyframes sdsw{to{transform:rotateY(-105deg);opacity:.2}}
  .sd-rev-in{position:absolute;inset:0;display:grid;gap:6px;align-content:center;justify-items:center;padding:10px;border-radius:10px;background:radial-gradient(circle,#2a4a7e,#0b1630);box-shadow:inset 0 0 30px rgba(255,210,63,.35)}
  .sd-ri{display:grid;place-items:center}.sd-ri svg{display:block;width:100%;height:auto}.sd-ri.sq svg{max-width:110px}.sd-ri.wide svg{max-width:170px}.sd-ri.tall svg{max-width:70px}.sd-ri.mid svg{max-width:160px}.sd-ri.cur svg{max-width:42px}.sd-ri.big svg{max-width:160px}
  .sd-npc{display:grid;grid-template-columns:120px 1fr;gap:12px;align-items:center}.sd-npc-pic{padding:0;border:2px solid #c8a050;border-radius:50%;overflow:hidden;width:120px;height:120px;cursor:pointer;background:none}.sd-npc-pic svg{width:100%;height:100%;display:block}
  .sd-bub{position:relative;padding:12px 14px;border-radius:14px;background:#eef4ff;color:#0b1630;font-size:14px}.sd-link{margin-top:6px;border:0;background:none;color:#c8102e;font-weight:700;cursor:pointer;padding:0;text-decoration:underline}
  .sd-shop{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px}.sd-shop-i{display:grid;gap:8px;align-content:start;padding:10px;border-radius:12px;background:#13213f;border:1px solid #2a3c62}.sd-shop-i .sd-rw-a{background:#0b1630;padding:6px;min-height:90px}.sd-shop-i .sd-rw-a.sq svg{max-width:90px}
  .sd-talk{display:grid;grid-template-columns:110px 1fr;gap:12px;align-items:start}.sd-talk-pic svg{width:110px;height:110px;border-radius:50%}.sd-say{font-size:15px;margin:4px 0 10px}.sd-opts{display:grid;gap:6px}
  .sd-pick{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}.sd-pick-i{display:grid;gap:4px;justify-items:center;padding:8px;border-radius:10px;border:1px solid #2a3c62;background:#13213f;color:#eef4ff;cursor:pointer;font-size:12px}.sd-pick-i:hover{border-color:#ffd23f}.sd-pick-i .sd-rw-a svg{max-width:80px}
  .sd-gen{position:fixed;inset:0;z-index:49;display:grid;place-items:center;background:rgba(10,4,2,.97);opacity:0;transition:opacity .35s;padding:16px}.sd-gen.in{opacity:1}
  .sd-gen-c{max-width:440px;display:grid;gap:8px;text-align:center}.sd-gen-c h2{margin:0;font:800 28px var(--font-display,system-ui);color:#ffd23f}.sd-gen-svg{width:100%;border-radius:14px;box-shadow:0 0 40px rgba(255,207,122,.35)}.sd-gen-q{font-size:16px;font-style:italic}
  .sd-cave{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:14px;align-items:center}.sd-cave-art{border-radius:14px;overflow:hidden;border:1px solid #2a3c62}.sd-cave-c p{margin:0 0 8px}
  .sd-fmap{position:relative;border-radius:14px;overflow:hidden;border:1px solid #2a3c62}.sd-fmap svg{display:block;width:100%;height:auto}
  .sd-fn{position:absolute;transform:translate(-50%,-50%);display:grid;justify-items:center;gap:2px;padding:0;border:0;background:none;cursor:pointer;color:#fff}.sd-fn b{display:grid;place-items:center;width:38px;height:38px;border-radius:50%;background:#eef4ff;color:#0b1630;font:800 16px var(--font-display,system-ui);box-shadow:0 0 0 3px #2a62c8}.sd-fn small{font-size:10px;color:#ffd23f;text-shadow:0 1px 2px #000}
  .sd-fn.done b{background:#3bd16f;color:#062010}.sd-fn.boss b{background:#c8102e;color:#fff;width:46px;height:46px}.sd-fn.lock{opacity:.45;cursor:default}
  .sd-flist{margin:0;padding:0;list-style:none;display:grid;gap:6px}.sd-flist li{padding:8px 10px;border-radius:10px;background:#13213f;font-size:13px}.sd-flist li.done{border-left:3px solid #3bd16f}
  .sd-wtypes{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}.sd-wt{display:grid;gap:4px;justify-items:center;padding:12px 8px;border-radius:12px;border:1px solid #2a3c62;background:#13213f;color:#eef4ff;font:600 13px var(--font-display,system-ui);cursor:pointer}.sd-wt i{font-style:normal;font-size:24px}.sd-wt:hover{border-color:#ffd23f}
  .sd-wsteps{display:grid;gap:10px;padding:14px;border-radius:14px;background:#0e1a34;border:1px solid #2a3c62}.sd-lab{display:grid;gap:4px;font-size:13px;font-weight:600}.sd-in{font:14px var(--font-body,system-ui);padding:10px;border-radius:10px;border:1px solid #2a3c62;background:#0b1630;color:#eef4ff;width:100%;box-sizing:border-box}
  .sd-wcard{display:grid;grid-template-columns:40px 1fr;gap:10px;padding:12px;border-radius:12px;background:#13213f}.sd-wcard i{font-style:normal;font-size:28px}.sd-wcard p{margin:4px 0 0}.sd-wdone{text-align:center;padding:16px}.sd-wdone b{font:800 20px var(--font-display,system-ui);color:#3bd16f}
  .sd-globe{position:absolute;left:50%;top:6px;transform:translateX(-50%);z-index:5;width:86px;padding:0;border:0;background:none;cursor:pointer;filter:drop-shadow(0 6px 14px rgba(0,0,0,.5));animation:sdgf 3.4s ease-in-out infinite;will-change:transform,translate}.sd-globe svg{width:100%;display:block}
  @media (max-width:600px){.sd-globe{top:50px;width:72px}}
  @media (orientation:landscape) and (max-height:500px){.sd-globe{left:318px;top:2px;transform:none;width:62px;animation-name:sdgf2}}
  .sd-globe.at-hoth{transform:none;width:64px;animation-name:sdgf2}@media (max-width:600px){.sd-globe.at-hoth{width:56px}}@media (orientation:landscape) and (max-height:500px){.sd-globe.at-hoth{width:52px}}
  @keyframes sdgf2{50%{translate:0 -4px}}
  .sd-globe b{position:absolute;top:2px;right:2px;min-width:22px;height:22px;border-radius:11px;background:#e8252f;color:#fff;font:800 12px/22px var(--font-display,system-ui);text-align:center}
  @keyframes sdgf{50%{transform:translate(-50%,-4px)}}.sd-gsnow{animation:none}@keyframes sdgs{to{transform:translateY(8px)}}
  .sd-sign{display:inline-flex;gap:8px;align-items:center;margin-top:10px;font:700 14px var(--font-display,system-ui);padding:10px 16px;border-radius:12px;border:2px solid #eef4ff;background:linear-gradient(90deg,#b3121f,#1a6a35);color:#fff;cursor:pointer;box-shadow:0 0 18px rgba(255,255,255,.2)}
  .sd-xt{position:fixed;inset:0;z-index:49;display:grid;grid-template-rows:auto minmax(0,1fr) auto auto auto;justify-items:center;padding:16px 12px;background:radial-gradient(ellipse at 50% 40%,#1a2c52,#03060f);opacity:0;transition:opacity .5s;overflow:hidden}.sd-xt.in{opacity:1}
  .sd-xt-title{text-align:center;opacity:0;animation:sdfade 1s 4.2s forwards}.sd-xt-title h1{margin:0;font:800 clamp(28px,7vw,48px) var(--font-display,system-ui);color:#ffd23f;text-shadow:0 0 18px rgba(255,210,63,.5)}
  .sd-xt-tree-w{width:min(92vw,520px);max-height:100%;align-self:end;display:grid;align-items:end}.sd-xt-tree-w svg{max-height:58vh}.sd-xt-svg{width:100%;display:block;overflow:visible}
  .sd-xt-tree{opacity:0;animation:sdfade 1.2s .2s forwards}.sd-xt-lights{opacity:0;animation:sdfade .6s 1.6s forwards,sdtw 1.8s 2.2s ease-in-out infinite}.sd-xt-garland{opacity:0;animation:sdfade .6s 1.2s forwards}
  .sd-xt-star{transform-origin:200px -10px;transform:scale(0);animation:sdstar .7s 2.2s cubic-bezier(.3,1.6,.5,1) forwards}.sd-xt-glow{opacity:0;animation:sdfade 1.4s 2.4s forwards}
  @keyframes sdfade{to{opacity:1}}@keyframes sdstar{to{transform:scale(1)}}@keyframes sdtw{50%{opacity:.55}}
  .sd-xt-gifts{display:flex;flex-wrap:wrap;justify-content:center;gap:4px;margin-top:-30px;max-width:560px}
  .sd-gift{position:relative;width:clamp(64px,15vw,90px);padding:0;border:0;background:none;cursor:pointer;opacity:0;transform:translateY(-60px);animation:sddrop .6s var(--d) cubic-bezier(.3,1.5,.5,1) forwards}.sd-gift svg{width:100%;display:block}
  @keyframes sddrop{to{opacity:1;transform:none}}.sd-xt.ready .sd-gift:not(.open){animation:sddrop .6s var(--d) forwards,sdjig 2.4s 6s ease-in-out infinite}@keyframes sdjig{0%,80%,100%{transform:none}85%{transform:rotate(-5deg)}90%{transform:rotate(5deg)}}
  .sd-gift.open .sd-pl{transform:translate(10px,-34px) rotate(25deg);opacity:0;transition:all .6s}.sd-gift .sd-pl{transition:all .6s}
  .sd-xt-pop{position:fixed;left:50%;top:38%;z-index:60;transform:translate(-50%,-50%);width:min(220px,70vw);display:grid;gap:6px;justify-items:center;text-align:center;padding:12px;border-radius:14px;background:rgba(11,22,48,.97);border:2px solid #ffd23f;box-shadow:0 0 40px rgba(255,210,63,.35);font-size:14px;pointer-events:none;animation:sdpop .5s cubic-bezier(.3,1.6,.5,1),sdpopout .4s 2.2s forwards}@keyframes sdpop{from{transform:translate(-50%,-50%) scale(.3);opacity:0}}@keyframes sdpopout{to{opacity:0;transform:translate(-50%,-60%) scale(.9)}}
  .sd-gl{display:block;margin-top:2px;font:600 10px/1.2 var(--font-body,system-ui);color:#ffd23f;text-align:center}.sd-gift.open svg{opacity:.55}
  .sd-xt-hint{margin:6px 0 0;text-align:center;opacity:0;animation:sdfade .6s 5.2s forwards}.sd-xt-done{margin-top:8px}
  .sd-fl{animation:sdfall linear infinite}@keyframes sdfall{from{transform:translateY(-10px)}to{transform:translateY(120px);opacity:0}}
  .sd-tw{animation:sdtw 1.6s ease-in-out infinite}.sd-glow{animation:sdtw 2.6s ease-in-out infinite}.sd-holo{animation:sdtw 2s ease-in-out infinite}.sd-eyes{animation:sdtw 3s ease-in-out infinite}
  .sd-root .fl,.sd-modal .fl,.sd-xt .fl{animation:sdfall linear infinite}.sd-root .tw,.sd-modal .tw,.sd-xt .tw{animation:sdtw 1.6s ease-in-out infinite}.sd-root .xs,.sd-modal .xs{animation:sdfall 6s linear infinite}.sd-root .glow,.sd-modal .glow{animation:sdtw 3s ease-in-out infinite}
  .sd-root .globesnow,.sd-modal .globesnow{animation:sdgs 4s ease-in-out infinite alternate}.sd-root .spin,.sd-modal .spin{transform-origin:60px 60px;animation:sdspin 14s linear infinite}@keyframes sdspin{to{transform:rotate(360deg)}}
  .sd-root .hs,.sd-modal .hs{transform-origin:150px 45px;animation:sdhs 1.4s linear infinite}@keyframes sdhs{from{transform:scale(.6);opacity:.4}to{transform:scale(1.35);opacity:1}}
  .sd-root .bolt,.sd-modal .bolt{animation:sdbolt 1.8s linear infinite}@keyframes sdbolt{0%{transform:translateX(-60px)}55%{transform:translateX(200px);opacity:1}56%,100%{transform:translateX(200px);opacity:0}}
  .sd-root .burst,.sd-modal .burst{transform:translate(262px,40px) scale(0);animation:sdburst 1.8s ease-out infinite}@keyframes sdburst{0%,54%{transform:translate(262px,40px) scale(0);opacity:0}58%{opacity:1}80%{transform:translate(262px,40px) scale(1.3);opacity:1}100%{transform:translate(262px,40px) scale(1.6);opacity:0}}
  @media (max-width:640px){.sd-cal,.sd-wd{grid-template-columns:repeat(4,minmax(0,1fr))}.sd-wd,.sd-door-blank{display:none}.sd-today{grid-template-columns:48px 1fr}.sd-today .btn{grid-column:1/-1}.sd-today-rex svg{width:48px;height:48px}.sd-npc{grid-template-columns:84px 1fr}.sd-npc-pic{width:84px;height:84px}.sd-cave{grid-template-columns:1fr}.sd-talk{grid-template-columns:1fr;justify-items:center;text-align:center}.sd-hot span{display:none}}
  @media (orientation:landscape) and (max-height:500px){.sd-stage{max-width:620px;margin:0 auto}.sd-xt-tree-w{width:min(60vw,360px)}.sd-xt{grid-template-rows:auto minmax(0,1fr) auto auto auto}.sd-xt-tree-w svg{max-height:46vh}.sd-gift{width:clamp(52px,9vw,70px)}}
  @media (prefers-reduced-motion:reduce){.sd-root *,.sd-xt *,.sd-globe,.sd-globe *{animation-duration:.01s!important;animation-iteration-count:1!important}}
  .sd-wkm .modal{background:linear-gradient(180deg,#0e2a4a,#081628 55%,#060e1c);border:1px solid #9ad0ff55}.sd-wk{display:grid;gap:10px;text-align:center}
  .wk-top{position:relative;margin:-6px -6px 4px;padding:18px 12px 14px;border-radius:14px;overflow:hidden;background:radial-gradient(120% 90% at 50% 0,#2a5a8a,#0b1e36 70%);border:1px solid #9ad0ff44}
  .wk-snow{position:absolute;inset:0;background:radial-gradient(1.5px 1.5px at 12% 20%,#fff,transparent),radial-gradient(1px 1px at 30% 60%,#fff,transparent),radial-gradient(2px 2px at 55% 30%,#fff,transparent),radial-gradient(1px 1px at 72% 70%,#fff,transparent),radial-gradient(1.5px 1.5px at 88% 25%,#fff,transparent),radial-gradient(1px 1px at 44% 85%,#fff,transparent);opacity:.8;pointer-events:none}
  .wk-ey{position:relative;margin:0;font:800 11px var(--font-display,system-ui);letter-spacing:.14em;text-transform:uppercase;color:#bfe3ff}.wk-top h2{position:relative;margin:6px 0 0;font-size:20px}
  .wk-rank{position:relative;display:grid;place-items:center;width:96px;height:96px;margin:10px auto 0;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff8,transparent 45%),var(--mc);box-shadow:0 0 0 4px #0b1e36,0 0 0 6px var(--mc),0 0 26px var(--mc)}
  .wk-rank small{font-size:10px;font-weight:700;color:#0b1e36;margin-top:12px}.wk-rank b{font:800 30px/1 var(--font-display,system-ui);color:#0b1e36;margin-bottom:14px}
  .wk-h{--mc:#cfe6ff}.wk-s{--mc:#e6eef6}.wk-g{--mc:#ffd23f}.wk-k{--mc:#8fe8ff}
  .wk-lead{margin:0;font-weight:700;color:#dff1ff}.wk-note{margin:0;font-size:12px;color:#9fb8d0}
  .wk-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:8px}
  .wk-it{margin:0;display:grid;gap:6px;padding:8px;border-radius:12px;background:#0b1e36;border:1px solid #9ad0ff33}.wk-pic{aspect-ratio:1;display:grid;place-items:center;border-radius:10px;background:#061224;overflow:hidden}.wk-win .wk-pic{aspect-ratio:16/10}
  .wk-pic svg{width:100%;height:100%;display:block}.wk-it figcaption{font-size:11.5px;line-height:1.2;color:#eaf4ff}
  body.perf-lite .sd-root .sd-fl,body.perf-lite .sd-root .tw,body.perf-lite .sd-root .fl,body.perf-lite .sd-door.today,body.perf-lite .sd-globe{animation:none}`;
  const stEl = document.createElement('style'); stEl.id = 'sd26-css'; stEl.textContent = css; document.head.appendChild(stEl);
  // Tester code (Settings > Enter a code): switches the Snow Day preview on or off on this device.
  const codeSD = () => String.fromCharCode(83, 78, 79, 87, 68, 65, 89, 84, 69, 83, 84);
  const beforeSD = UI.hooks.redeem;
  UI.hooks.redeem = (c) => {
    if (c !== codeSD()) return beforeSD ? beforeSD(c) : false;
    const was = testDay() != null;
    try { if (was) localStorage.removeItem('swcg-sd-test'); else localStorage.setItem('swcg-sd-test', '0'); } catch (e) { /* */ }
    toast(was ? 'Snow Day preview OFF on this device. Reloading…' : 'Snow Day preview ON: look for the snow globe above the galaxy. Use the tester bar to change days. Reloading…');
    setTimeout(() => location.reload(), 1600);
    return true;
  };
  root.SnowDay = Object.assign(API, { upgraded: (k, n) => upgraded(k, n), open, christmas, picsReady: () => API_picsReady(), pics: () => loadPics() });
  if (root.SD26PICS) API_picsReady();
})(window);

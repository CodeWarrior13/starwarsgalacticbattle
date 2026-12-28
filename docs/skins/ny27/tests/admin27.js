// TEST BUILD ONLY (never committed): the admin panel for the 2.7 test version.
(function (root) {
  try { root.__tbWeekEnd = localStorage.getItem('tb-wkend') !== '0'; } catch (e) { root.__tbWeekEnd = true; }
  'use strict';
  const S = () => Player.state;
  const G = () => root.GameData;
  const H = () => root.HN;
  const DB = () => root.__tbDB;
  const ENV = () => (root.__hnEnv === 'beta' ? 'beta' : 'live');
  const commit = (msg) => { try { Player.save(); if (H() && H().save) H().save(); } catch (e) { /* */ } try { sessionStorage.setItem('adm-open', '1'); sessionStorage.setItem('adm-msg', msg || 'Done'); } catch (e) { /* */ } setTimeout(() => location.reload(), 350); };
  const say = (m) => { const t = document.createElement('div'); t.id = 'adm-toast'; t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 2200); };
  // Every jump starts from an empty screen: no gift window, result, cutscene or battle left over from the last one.
  const wipe = () => { const g = document.getElementById('ny27-pop'); if (g) { const l = g.shadowRoot && g.shadowRoot.getElementById('lat'); if (l) l.click(); g.remove(); } document.querySelectorAll('.dr-end,.dr-fin,.feat-cine,.feat-show,.modal-backdrop').forEach((m) => m.remove()); const B = root.BattleUI; if (B && B.battle && root.UI.App.battleActive) { try { B.__drEnd = true; B.teardown(); B.__drEnd = false; root.UI.App.go('home'); } catch (e) { /* the jump still runs */ } } };
  const clr = () => document.querySelectorAll('.modal-backdrop').forEach((m) => m.remove());
  const close = () => { const p = document.getElementById('adm-panel'); if (p) p.classList.remove('open'); };
  try { const n = +localStorage.getItem('tb-slots'); if (n >= 3 && n <= 5 && root.Player) root.Player.slots = () => n; } catch (e) { /* normal slots */ }
  const hnReady = async () => { if (root.__hnStartLive) await root.__hnStartLive(); for (let i = 0; i < 60 && !(H() && H().social && H().Net && H().Net.ready); i++) { if (H() && H().Net && !H().Net.ready && H().Net.init) H().Net.init(); await new Promise((r) => setTimeout(r, 250)); } return !!(H() && H().social && H().Net.ready); };
  const SO = () => H().social;

  // ---- Kom'rk-class fighter: the proposed card, playable only in this test copy ----
  // Rarity is switchable here so you can compare; default is the proposal (Legendary).
  const KRAR = ['rare', 'epic', 'legendary', 'mythic'];
  const krar = () => { try { const r = localStorage.getItem('tb-komrk-rar'); return KRAR.includes(r) ? r : 'mythic'; } catch (e) { return 'mythic'; } };
  (function addKomrk() { const GD = G(); if (!GD || GD.UNIT_MAP.komrk_fighter) return;
    const dmg = (mult, hits) => ({ type: 'damage', mult, hits: hits || 1 }); const buff = (status, turns) => ({ type: 'status', status, turns, chance: 1 }); const debuff = (status, turns, chance) => ({ type: 'status', status, turns, chance: chance == null ? 1 : chance }); const tm = (amount) => ({ type: 'tm', amount });
    const def = { id: 'komrk_fighter', name: 'Mandalorian Fighter', kind: 'ship', faction: 'dark', rarity: krar(), role: 'attacker', shape: 'komrk', portrait: 'r27_komrk', spd: 160, home: 'mandalore', traits: ['mandalorian', 'fighter'],
      abilities: [
        { name: 'Prong Cannons', cd: 0, target: 'enemy', effects: [dmg(0.62, 2)], desc: 'The twin nose cannons hit one enemy twice.' },
        { name: 'Wing Roll', cd: 3, target: 'self', effects: [buff('defUp', 2), tm(50), { ...buff('defUp', 1), on: 'allies' }], desc: 'The wings roll around the hull to shield the squad: Defense Up for 2 turns and 50% Turn Meter; all allies gain Defense Up for 1 turn.' },
      ],
      ultimate: { name: 'Mandalore Rises', cd: 0, target: 'allEnemies', effects: [dmg(1.9), debuff('defDown', 3, 0.7), debuff('burn', 3, 0.5), { ...buff('offUp', 3), on: 'allies' }, { ...tm(30), on: 'allies' }],
        desc: 'It loops over each enemy in turn: a loop-the-loop, both prong cannons fire, a full circuit, a quick barrel roll, another circuit and a second hit, then it rolls out and streaks off into the distance. Heavy damage to all enemies, 70% chance of Defense Down and 50% chance to Burn, both for 3 turns; every ally gains Offense Up for 3 turns and 30% Turn Meter. Counts as a Mandalorian, so it powers up Mandalorian squads.', quote: 'Mandalore will survive!', ultimate: true },
      sig: { move: 'komrk', prop: 'ship', impact: 'shock', color: '#4aa8ff', big: true },
      bio: "Death Watch's heavy fighter-transport: three blades, two hinged wings and a nose full of guns. Proposed for 2.7." };
    GD.UNITS.push(def); GD.UNIT_MAP[def.id] = def;
    const regArt = () => { const A = root.Art, R2 = root.Raid27Art; if (!A || !R2 || !R2.komrk) return false; A.addArt('ship', 'komrk', () => R2.komrk.top(50, 52, 1.2, 0)); return true; };
    if (!regArt()) document.addEventListener('DOMContentLoaded', regArt);
  })();
  const NAMES = ['Kaylo', 'brixx22', 'NovaRae', 'tank.m', 'Zeph2009', 'lunaJ', 'Rook', 'dashiell', 'Mira_V', 'Orrin7', 'pax.t', 'Jett55', 'Sable', 'quill', 'Teo2010', 'wren.k', 'Holt', 'Ivy88', 'Corran', 'Zuri'];
  // Pilots that look like real players in your guild (rows on this device only).
  async function fillGuild(n) {
    if (!(await hnReady())) return say('Open the HoloNet first (level 25+).');
    const gid = H().S().guild; if (!gid || /^npc_/.test(gid)) return say('Found your own test guild first.');
    const me = DB().get(`hn/${ENV()}/arena/${H().Net.me}`) || {};
    const have = DB().keys(`hn/${ENV()}/arena/fake`).length;
    for (let i = 0; i < n; i++) {
      const k = have + i; const uid = `fake${k}`;
      const rating = 900 + Math.round(Math.random() * 1500);
      DB().put(`hn/${ENV()}/arena/${uid}`, { ...me, apply: null, tag: NAMES[k % NAMES.length] + (k >= NAMES.length ? k : ''), rating, level: 25 + Math.floor(Math.random() * 25), guild: gid, gp: Math.round(Math.random() * 600), gpw: H().week ? H().week() : me.gpw, nb: 2 + Math.floor(Math.random() * 14), updated: Date.now() });
    }
    commit(`${n} pilots joined your guild`);
  }
  // Your own test guild with ten pilots who've been around for a week, and Kaylo, a member who talks big. Straight to the chat.
  async function pilotsRoom(vote) {
    if (S().account.level < 40) { S().account.level = 40; Player.save(); } close(); if (!(await hnReady())) return say('The HoloNet is still loading. Try again in a moment.');
    const me = H().Net.me; const gid = me; const gp = `hn/${ENV()}/guilds/${gid}`; const h = H().S(); const now = Date.now();
    if (!DB().get(gp) || h.guild !== gid || !((DB().get(gp) || {}).bots || []).length) {
      const bots = [...Array(10)].map((_, i) => `${Math.floor((now - (5 + i * 0.6) * 864e5) / 60000).toString(36)}${(37 * i + 11).toString(36).padStart(2, '0')}`);
      DB().put(gp, { name: 'Test Squadron', tag: 'TEST', lead: me, elders: ['fake900'], created: now - 12 * 864e5, mode: 'open', color: '#ff9a3c', desc: 'A guild for testing.', bots, botAt: now, nb: 12, lvl: 4 });
      const row = DB().get(`hn/${ENV()}/arena/${me}`) || {}; DB().put(`hn/${ENV()}/arena/${me}`, { ...row, guild: gid }); DB().put(`hn/${ENV()}/arena/fake900`, { ...row, apply: null, tag: 'Kaylo', rating: 1720, level: 38, guild: gid, gp: 340, gpw: H().week(), nb: 6, updated: now });
      DB().put(`hn/${ENV()}/gchat/fake900`, { g: gid, msgs: [{ g: gid, t: 'gg everyone, good raid', ts: now - 5 * 36e5, s: 0, a: 0 }, { g: gid, t: 'yall aint winning without me lol', ts: now - 4 * 36e5, s: 0, a: 0 }, { g: gid, t: 'everyone needs to do their raids now', ts: now - 3 * 36e5, s: 0, a: 0 }], rx: {}, pv: {} });
      h.guild = gid; h.apply = null; Player.save(); H().save(); await new Promise((r) => setTimeout(r, 1500)); }
    UI.App.go('holonet'); try { SO().setGtab('chat'); H().ui.go('guild'); } catch (e) { /* the tab opens on the next tap */ }
    if (vote) { await new Promise((r) => setTimeout(r, 1200)); await SO().sayLine('Should Kaylo get demoted?', false, false, ['Yes', 'No']); SO().rerender(); say('Vote posted. Watch the chat, then type anything: "everyone vote and discuss", "he bosses people around", "why?"'); } else say('Say anything to your pilots.');
  }
  // 2.7 @mentions: three pilots all called Bob (one made an Elder), so you can see how the picker tells them apart
  async function ranks27() {
    if (!(await hnReady())) return say('Open the HoloNet first (level 25+).');
    const gid = H().S().guild; if (!gid || /^npc_/.test(gid)) return say('Found your own test guild first.');
    const gp = `hn/${ENV()}/guilds/${gid}`; const gd = DB().get(gp) || {};
    DB().put(gp, { ...gd, cr: { r1: { n: 'Moderator', c: '#3ad0ff', s: '✦', p: ['about', 'ann'] }, r2: { n: 'Recruiter', c: '#5fe08a', s: '★', p: ['join', 'apps'] } }, crm: { fakebob1: 'r1' } });
    commit('Two custom ranks made (Moderator, Recruiter) and Bob is a Moderator. Open your guild: Settings tab, Members and Chat');
  }
  async function aup27() {
    if (!(await hnReady())) return say('Open the HoloNet first (level 25+).');
    const gid = H().S().guild; if (!gid || /^npc_/.test(gid)) return say('Found your own test guild first.');
    const gp = `hn/${ENV()}/guilds/${gid}`; const gd = DB().get(gp) || {}; const jt = {}; ['fakebob1', 'fakebob2', 'fakebob3', 'fakebob4'].forEach((u) => { jt[u] = Date.now() - 10 * 86400000; });
    DB().put(gp, { ...gd, jt, aup: { on: true, to: 'elder', d: 7, w: 0 } });
    commit('Auto-promote is on (Elder after 7 days) and the Bobs have been in the guild 10 days. Open Chat: the promotions arrive within a few seconds');
  }
  async function mail27() {
    if (!(await hnReady())) return say('Open the HoloNet first (level 25+).');
    const me = H().Net.me; const gp = `hn/${ENV()}/guilds/fakeguild1`;
    DB().put(gp, { name: 'Orange Vanguard', tag: 'APBK', lead: 'fakelead1', color: '#ff9a3c', emblem: 3, motto: 'Forward together', mode: 'invite', ok: [me], xp: 48000, lvl: 6, banner: 'forge', created: Date.now() - 90 * 86400000 });
    DB().put(`hn/${ENV()}/arena/fakelead1`, { tag: 'Kaylo', rating: 2100, level: 48, guild: 'fakeguild1', updated: Date.now() });
    DB().put(`hn/${ENV()}/ginv/fakeguild1_${me}`, { g: 'fakeguild1', by: 'fakelead1', to: me, msg: 'We want you! Raids every night and a full Vault. Ask me anything.', dm: true, t: Date.now(), st: 'open' });
    commit('A guild invitation letter from [APBK] Orange Vanguard is in your mailbox (leave your guild first to see the mailbox in the guild finder)');
  }
  async function bobs() {
    if (!(await hnReady())) return say('Open the HoloNet first (level 25+).');
    const gid = H().S().guild; if (!gid || /^npc_/.test(gid)) return say('Found your own test guild first.');
    const me = DB().get(`hn/${ENV()}/arena/${H().Net.me}`) || {};
    [['fakebob1', 1840], ['fakebob2', 1210], ['fakebob3', 2390]].forEach(([uid, rating], i) => DB().put(`hn/${ENV()}/arena/${uid}`, { ...me, apply: null, tag: i === 2 ? 'Bobby' : 'Bob', rating, level: 30 + i * 6, guild: gid, gp: 100 * (i + 1), gpw: H().week ? H().week() : me.gpw, nb: 4, updated: Date.now() }));
    DB().put(`hn/${ENV()}/arena/fakebob4`, { ...me, apply: null, tag: 'Bob', rating: 1500, level: 41, guild: gid, gp: 50, gpw: H().week ? H().week() : me.gpw, nb: 3, updated: Date.now() });
    const gp = `hn/${ENV()}/guilds/${gid}`; const gd = DB().get(gp) || {}; DB().put(gp, { ...gd, elders: [...new Set([...(gd.elders || []), 'fakebob2'])].slice(0, 4) });
    commit('3 pilots called Bob (one is an Elder) and a Bobby joined. Open Chat and type @bo');
  }
  // someone in your guild mentions you, and someone pings @everyone
  async function pingMe() {
    if (!(await hnReady())) return say('Open the HoloNet first (level 25+).');
    const gid = H().S().guild; if (!gid || /^npc_/.test(gid)) return say('Found your own test guild first.');
    const meId = H().Net.me; const myName = (H().S().prof && H().S().prof.tag) || String(H().Net.name(meId)).replace(/\s*\(you\)$/, ''); const ids = DB().keys(`hn/${ENV()}/arena/fake`).filter((k) => (DB().get(k) || {}).guild === gid).map((k) => k.split('/').pop());
    if (ids.length < 2) return say('Add some pilots first (+5 pilots join).');
    const now = Date.now();
    DB().put(`hn/${ENV()}/gchat/${ids[0]}`, { g: gid, msgs: [{ g: gid, t: `@${myName} raid in 10, you in?`, ts: now, s: 0, a: 0, m: [meId] }], rx: {}, pv: {} });
    DB().put(`hn/${ENV()}/gchat/${ids[1]}`, { g: gid, msgs: [{ g: gid, t: '@everyone challenge ends tonight, get your points in!', ts: now + 5, s: 0, a: 0, e: 1 }], rx: {}, pv: {} });
    commit('Two pilots pinged you in guild chat');
  }
  async function appeals(n) {
    if (!(await hnReady())) return say('Open the HoloNet first.');
    const gid = H().S().guild; if (!gid || /^npc_/.test(gid)) return say('Found your own test guild first.');
    const gp = `hn/${ENV()}/guilds/${gid}`; const gd = DB().get(gp) || {};
    const reqs = (gd.reqs && gd.reqs.length) ? gd.reqs : [{ t: 'level', v: 35 }, { t: 'wins', v: 500 }];
    DB().put(gp, { ...gd, mode: 'request', ap: true, part: Math.max(1, reqs.length - 1), reqs });
    const need = reqs.length;
    for (let i = 0; i < n; i++) { const u = `fakeap${Date.now() % 100000}${i}`; DB().put(`hn/${ENV()}/arena/${u}`, { tag: NAMES[(i * 3 + 5) % NAMES.length] + 'X', rating: 1100 + i * 90, level: 30 + i, apply: gid, updated: Date.now() });
      DB().put(`hn/${ENV()}/appeals/${gid}_${u}`, { g: gid, u, met: Math.max(1, need - 1), need, fit: 60 + i * 9, why: ['I raid every day and I\'m 2 wins off the requirement!', 'Almost there on my Ground team, I play every night.', 'My friend is in this guild, I\'ll hit the requirement this week.'][i % 3], t: Date.now() - i * 600000, until: Date.now() + 3 * 864e5 }); }
    commit(`Guild set to Request + appeals on. ${n} pilots are asking anyway: see your Members tab`);
  }
  async function guildSetup(open) {
    if (!(await hnReady())) return say('Open the HoloNet first (level 25+).');
    const h = H().S();
    if (h.guild) { h.guild = null; h.apply = null; }
    Player.state.crystals = Math.max(Player.state.crystals, 2000); h.beskar = Math.max(h.beskar | 0, 60000); Player.save(); H().save();
    close(); H().ui.go('guilds');
    setTimeout(() => { const d = document.querySelector('.g-found'); if (d) { d.open = true; d.scrollIntoView({ behavior: 'smooth' }); const n = d.querySelector('[data-gf="name"]'); if (n) { n.value = 'Test Squadron'; } const t = d.querySelector('[data-gf="tag"]'); if (t) t.value = 'TEST'; } say('Kyber and Beskar topped up: tap Found guild.'); }, 700);
  }
  async function kickMe() {
    if (!(await hnReady())) return say('Open the HoloNet first.');
    const h = H().S(); const gid = h.guild; if (!gid) return say('Join a guild first.');
    const g = SO().gmap.get(gid) || {};
    g.kicked = [...(g.kicked || []), H().Net.me]; g.tk = { ...(g.tk || {}), [H().Net.me]: Date.now() + 3 * 864e5 }; g.kr = { ...(g.kr || {}), [H().Net.me]: 'Inactive' };
    h.k27 = { g: gid, name: `[${g.tag || ''}] ${g.name || 'your guild'}`, until: g.tk[H().Net.me], why: 'Inactive', shown: false };
    h.guild = null; H().save(); close(); H().ui.go('guilds'); say('Kicked: the pop-up shows on the HoloNet in a few seconds.');
  }
  async function winChallenge(place) {
    if (!(await hnReady())) return say('Open the HoloNet first.');
    const C = H().ch27; const h = H().S(); const gid = h.guild; if (!gid || !C) return say('Join a guild first (2.7 challenge needs one).');
    const w = C.chWeek() - 1; const me = H().Net.me;
    DB().keys(`hn/${ENV()}/gch/${w}_`).forEach((k) => DB().del(k)); DB().del(`hn/${ENV()}/gres/${w}`);
    const others = SO().G.guilds.filter((g) => g.id !== gid).slice(0, 5);
    const base = [900, 700, 500, 300, 200];
    others.forEach((g, i) => DB().put(`hn/${ENV()}/gch/${w}_o${i}`, { w, c: 'x', g: g.id, s: base[i] }));
    const mine = place === 1 ? 1200 : place === 2 ? 800 : place === 3 ? 600 : 50;
    DB().put(`hn/${ENV()}/gch/${w}_${me}`, { w, c: 'x', g: gid, s: mine });
    h.chClaim27 = 0; H().save(); C.reset(); close(); H().ui.go('guild');
    setTimeout(() => C.claim(), 800);
  }
  async function hall() { if (!(await hnReady())) return say('Open the HoloNet first.'); const id = document.getElementById('adm-hall').value; close(); H().openHall(id); }
  const wave = (n) => { try { localStorage.setItem('tb-wave', String(n)); } catch (e) { /* */ } commit(`HoloNet guilds: week ${n + 1} of the month (${[14, 20, 25, 30][n]} guilds)`); };

  // Everything there is, on this copy only: cards, ships, levels, planets, bosses, trials, HoloNet, skins and money.
  const quests = () => Object.fromEntries(root.NY27.LAN.map((x, i) => [i, x[3]]));
  const prizes = () => Object.fromEntries([...root.NY27.LAN.flatMap((x) => [`sk:${x[4]}`, `${x[5][0]}:${x[5][1]}`]), 'sk:c3po', 'hit:confetti', 'bd:seven', 'fr:clock', 'fr:spark', 'fr:crown', 'cb:twelve', 'cb:lant', 'pf:jawa', 'bn:canto', 'bn:ogre', 'wi:midnight', 'wi:sky', 'ti:pyromaniac'].map((k) => [k, 1]));
  async function loadAll(hnToo) {
    const s = S(); const D = G(); const L = D.MAX_LEVEL; const St = D.MAX_STARS; s.account.level = D.MAX_ACCOUNT_LEVEL || 50; s.account.xp = 0; s.credits = Math.max(s.credits, 50000000); s.crystals = Math.max(s.crystals, 500000); s.aurodium = Math.max(s.aurodium | 0, 50000);
    if (s.tutorial) s.tutorial.done = true; for (const u of D.UNITS) if (!u.boss && !u.raid && !/^dr_/.test(u.id)) s.units[u.id] = { ...(s.units[u.id] || {}), level: L, stars: St, shards: (s.units[u.id] || {}).shards || 0 };
    for (const p of D.PLANETS) s.planets[p.id] = p.stages.length; for (const b of D.BOSS_ENCOUNTERS || []) s.bosses[b.id] = Math.max(1, s.bosses[b.id] | 0); s.secret.found = true; for (const b of D.SECRET_BOSSES || []) s.secret.beaten[b.id] = Math.max(1, s.secret.beaten[b.id] | 0); s.tower.best = Math.max(s.tower.best, 60);
    const five = (l) => l.filter((i) => s.units[i]).slice(0, 5); s.squads.character = five(['luke', 'vader', 'ahsoka', 'mace_windu', 'obi_wan', 'padme', 'yoda']); s.squads.ship = five(['falcon', 'x_wing', 'slave_one', 'razor_crest', 'a_wing', 'y_wing', 'tie_fighter', 'z95', 'tie_bomber']); if (s.squads.ship.length < 5) s.squads.ship = Object.keys(s.units).filter((i) => D.UNIT_MAP[i] && D.UNIT_MAP[i].kind === 'ship').slice(0, 5);
    const h = s.hn || (s.hn = {}); h.seen = true; h.tour = { done: true, step: 0, fought: {}, paid: true }; h.prof = { ...(h.prof || {}), tag: (h.prof && h.prof.tag) || 'Commander' }; h.beskar = Math.max(h.beskar | 0, 5000000);
    try { localStorage.setItem('swcg-rex-guide', JSON.stringify({ tour: Date.now(), fr5: Date.now() })); if (root.Changelog) localStorage.setItem('swcg-seen-update', root.Changelog.latest); localStorage.setItem('swcg-rex-intel', '1'); localStorage.setItem('tb-all13', '1'); localStorage.setItem('swcg-acct-asked', '1'); localStorage.removeItem('tb-slots'); } catch (e) { /* */ }
    { const z = s.z || (s.z = {}); z.c = 1; } Player.save(); try { for (const x of root.UI.achievements()) if (x.have >= x.need) root.UI.markFeatSeen(x.id); } catch (e) { /* the scenes just play */ } if (!hnToo) return; try { if (await hnReady()) { H().dev.allCards(); for (const c of Object.values(H().S().cards || {})) { c.level = L; c.stars = St; } H().S().beskar = Math.max(H().S().beskar | 0, 5000000); if ((H().S().rating | 0) < 2000) H().dev.rating(2000); H().save(); } } catch (e) { console.warn('all13', e); }
    try { if (!root.Skins27) await new Promise((ok, no) => { const x = document.createElement('script'); x.src = root.__ver ? root.__ver('js/skins27.js') : 'js/skins27.js'; x.onload = ok; x.onerror = no; document.head.appendChild(x); }); const c = H().S().cos || (H().S().cos = {}); c.own = c.own || {}; const slug = (n) => n.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''); for (const x of root.Skins27.SK) if (D.UNIT_MAP[x.id]) c.own[`sk27:${slug(x.n)}`] = x.id; H().save(); } catch (e) { console.warn('all13 skins', e); }
  }
  // Straight into one moment of a battle, once it's on screen.
  const inBattle = (fn) => { let n = 0; const t = setInterval(() => { const B = root.BattleUI; if (B && B.battle && B.cards && Object.keys(B.cards).length && document.querySelector('.battle .bcard') && !document.querySelector('.hyperspace,.boss-intro')) { clearInterval(t); setTimeout(() => { try { fn(B, B.battle); B.updateAll(); } catch (e) { console.warn(e); } }, 60); } else if (++n > 200) clearInterval(t); }, 60); };
  // Starts the event fresh at one moment, with exactly what you'd have by then.
  const jump = (name, at, st, view, then) => { const N = root.NY27; if (!N) return say('The event is still loading. Try again in a second.'); try { localStorage.removeItem('tb-real'); } catch (e) { /* */ } delete S().ny27; N.setNow(at(N)); Object.assign(N.S(), st(N)); N.save(); close(); clr(); N.close(); say(`It is now ${name}.`); return view ? N.open(view) : then(N); };
  const A = {
    ...Object.fromEntries(['common', 'rare', 'epic', 'legendary', 'mythic', 'secret'].map((r) => ['pl_' + r, () => { const h = H(); if (!h || !h.pull27) return say('Open the HoloNet first.'); if (!h.social.myGuildId()) return say('Join or found a guild first.'); h.pull27.test(r, false); say('Posted. Open guild chat.'); }])),
    rv_go: async () => { const h = H(); const gid = h && h.social.myGuildId(); if (!gid) return say('Join a guild first.'); const me = h.Net.me; const pend = new Set(h.rv27.pending()); const who = (h.social.membersOf(gid) || []).find((u) => u && u !== me && u !== 'me' && !(h.rv27.all()[u]) && !pend.has(u)); if (!who) return say('Everyone here is already your rival (or has a challenge waiting). Try +20 pilots join.'); await h.rv27.challenge(who); },
    rv_w: () => { const h = H(); const u = Object.keys((h && h.rv27.all()) || {})[0]; if (!u) return say('Get a rival first.'); h.rv27.result(u, true); say('Win added. Check Members and chat.'); h.social.rerender(); },
    rv_l: () => { const h = H(); const u = Object.keys((h && h.rv27.all()) || {})[0]; if (!u) return say('Get a rival first.'); h.rv27.result(u, false); say('Loss added.'); h.social.rerender(); },
    rv_nem: () => { const h = H(); const u = Object.keys((h && h.rv27.all()) || {})[0]; if (!u) return say('Get a rival first.'); for (let i = 0; i < 10; i++) h.rv27.result(u, i % 2 === 0); say('10 games played: you are Nemeses now.'); h.social.rerender(); },
    rv_arch: () => { const h = H(); const u = Object.keys((h && h.rv27.all()) || {})[0]; if (!u) return say('Get a rival first.'); const r = h.rv27.all()[u]; const need = Math.max(0, 20 - (r.w + r.l)); for (let i = 0; i < need; i++) h.rv27.result(u, (r.w <= r.l)); say('20 close games played: Arch-Nemesis.'); h.social.rerender(); },
    rv_clear: () => { const h = H(); const R = h && h.rv27.all(); if (!R) return; Object.keys(R).forEach((k) => delete R[k]); h.save(); say('All your rivalries are cleared.'); h.social.rerender(); },
    rv_in: () => { const h = H(); const gid = h && h.social.myGuildId(); if (!gid) return say('Join a guild first.'); const n = h.rv27.incoming(); if (!n) return say('No pilot left who could challenge you. Try +20 pilots join.'); say(`${n} challenged you. Open guild chat to accept or decline.`); try { h.social.setGtab('chat'); h.ui.go('guild'); } catch (e) { /* */ } },
    pl_other: () => { const h = H(); if (!h || !h.pull27 || !h.social.myGuildId()) return say('Join or found a guild first.'); h.pull27.other(); say('Posted by a guildmate. Open guild chat.'); },
    nofr: () => { const h = H(); if (!h || !h.noFrNote) return say('Open the HoloNet first.'); h.noFrNote('tb:kash', 'Kash'); },
    pl_holo: () => { const h = H(); if (!h || !h.pull27 || !h.social.myGuildId()) return say('Join or found a guild first.'); h.pull27.test('legendary', true); say('Posted. Open guild chat.'); },
    pl_all: async () => { const h = H(); if (!h || !h.pull27 || !h.social.myGuildId()) return say('Join or found a guild first.'); say('Posting six cards, one every 2 seconds…'); for (const r of ['common', 'rare', 'epic', 'legendary', 'mythic', 'secret']) await h.pull27.test(r, false); say('Done. Open guild chat.'); },
    tr_cash: () => { S().credits += 1000000; Player.save(); root.UI.updateWallet(); say('+1,000,000 credits'); },
    tr_some: () => { S().credits = 40000; Player.save(); root.UI.updateWallet(); say('Credits set to 40,000: it will run out partway'); },
    ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map((i) => [`pk_${i}`, () => { try { localStorage.setItem('swcg-sd-test', String(26 + i)); } catch (e) { /* */ } close(); document.querySelectorAll('#sdg-host').forEach((n) => n.remove()); if (root.SnowDay.close) root.SnowDay.close(); setTimeout(() => root.SnowDay.open(), 200); }])),
    pk_off: () => { try { localStorage.removeItem('swcg-sd-test'); } catch (e) { /* */ } say('Echo Base is back to today.'); },
    jj_card: () => { if (!Player.owns('jar_jar')) Player.grantCard('jar_jar'); const u = Player.unit('jar_jar'); u.level = Math.max(u.level, 40); S().crystals = Math.max(S().crystals, 5000); Player.save(); root.UI.updateWallet(); close(); document.querySelectorAll('.modal-backdrop').forEach((m) => m.remove()); root.UI.inspect('jar_jar'); },
    jj_max: () => { if (!Player.owns('jar_jar')) Player.grantCard('jar_jar'); const u = Player.unit('jar_jar'); u.level = G().MAX_LEVEL; u.stars = 7; commit('Jar Jar is max level and 7 stars'); },
    jj_squad: () => { if (!Player.owns('jar_jar')) Player.grantCard('jar_jar'); const u = Player.unit('jar_jar'); u.level = Math.max(u.level, 40); const sq = S().squads.character; if (!sq.includes('jar_jar')) { if (sq.length < 5) sq.unshift('jar_jar'); else sq[0] = 'jar_jar'; } commit('Jar Jar is in your ground squad. Start any battle.'); },
    ...Object.fromEntries(['dr_smug', 'dr_capt', 'dr_spy', 'dr_beast', 'dr_cannon', 'dr_walker', 'dr_gun', 'dr_bounce', 'dr_ogre'].map((id) => [`pr_${id}`, () => { close(); clr(); root.Drop27.practice(id); }])),
    ...Object.fromEntries([3, 4, 5].map((n) => [`dr_sq${n}`, () => { try { localStorage.setItem('tb-slots', n); } catch (e) { /* this visit only */ } Player.slots = () => n; const ids = ['luke', 'jar_jar', 'padme', 'ahsoka', 'obi_wan'].filter((i) => G().UNIT_MAP[i]); ids.forEach((i) => { if (!Player.owns(i)) Player.grantCard(i); const u = Player.unit(i); u.level = Math.max(u.level, 40); u.stars = Math.max(u.stars, 5); }); S().squads.character = ids.slice(0, n); commit(`Squad of ${n} ready: level 40, 5 stars. You'll face ${n}. Now pick a fight.`); }])),
    ...Object.fromEntries([...Array(11).keys()].map((i) => [`dr_${i}`, () => { close(); document.querySelectorAll('.modal-backdrop').forEach((m) => m.remove()); root.Drop27.fight(i); }])),
    ...Object.fromEntries(['hub', 'show', 'stall', 'gifts', 'lan', 'drop', 'year', 'gear'].map((v) => [`ny_${v}`, () => { close(); clr(); root.NY27.open(v); }])),
    ny_rocket: () => { close(); clr(); root.NY27.open('hub', { launch: 1, stay: 1 }); },
    ny_skip: () => { close(); clr(); root.NY27.open('show', { play: 0, skip: 1 }); },
    ny_full: () => { close(); clr(); root.NY27.open('show', { play: 1 }); },
    ny_sky: () => { close(); clr(); root.NY27.skyWin(); },
    ...Object.fromEntries([['t0', 0, 'December 31, 12:01 AM'], ['t9', 9, 'December 31, 9 AM'], ['t20', 20, 'December 31, 8 PM'], ['t24', 24, 'January 1, 12:01 AM'], ['t2', 24 + 34, 'January 2'], ['t4', 24 + 82, 'January 4'], ['t7', 24 + 154, 'January 7, 10 AM']].map(([k, h, n]) => [`ny_${k}`, () => { root.NY27.setNow(root.NY27.OPEN + h * 36e5); say(`The event thinks it's ${n}.`); close(); clr(); root.NY27.open('hub'); }])),
    ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((n) => [`ny_f${n}`, () => { close(); clr(); root.NY27.open('fuel', { i: n - 1, demo: 1 }); }])),
    ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((n) => [`ny_n${n}`, () => { close(); clr(); root.NY27.open('star', { n, from: n - 1 }); }])),
    ny_fall: () => { close(); clr(); root.NY27.open('fuel', { all: 1, demo: 1 }); },
    ny_tlive: () => { root.NY27.setNow(root.NY27.SHOWAT - 20000); const q = root.NY27.S(); delete q.saw; q.lob = 1; q.mid = 1; q.star = 7; root.NY27.save(); close(); clr(); root.NY27.open('soon'); },
    ny_tlate: () => { root.NY27.setNow(root.NY27.SHOWAT + 120000); const q = root.NY27.S(); q.saw = 1; q.mid = 1; q.star = 7; root.NY27.save(); close(); clr(); root.NY27.open('hub'); say('The show started two minutes ago. Open The Seventh Night to join it live.'); },
    ny_gc: async () => { const N = root.NY27; N.setNow(N.OPEN + 130 * 36e5); const q = N.S(); q.mid = 1; q.star = 7; q.g = 25; q.pts = Math.max(q.pts | 0, 6400); N.save(); close(); clr(); await hnReady(); root.HN.ui.go('leaders'); let n = 0; const t = setInterval(() => { const x = document.querySelector('[data-hn="lbtab"][data-k="guilds"]'); if (x) x.click(); if (x || ++n > 40) clearInterval(t); }, 150); say("It's January 5. Fireworks are this week's guild challenge."); },
    ny_x2: () => { root.NY27.setNow(root.NY27.X2END - 30000); say('30 seconds of double credits left (January 8, 12:00:30 AM).'); },
    ny_eve: () => { root.NY27.setNow(root.NY27.MID - 16000); delete root.NY27.S().mid; root.NY27.save(); close(); clr(); root.NY27.open('hub'); },
    ny_mid: () => { close(); clr(); root.NY27.open('mid', { from: 10 }); },
    ny_soon: () => { close(); clr(); root.NY27.open('soon'); },
    ny_tshow: () => { root.NY27.setNow(root.NY27.SHOWAT + 5000); delete root.NY27.S().saw; root.NY27.save(); close(); clr(); root.NY27.open('hub'); },
    ny_real: () => { try { localStorage.setItem('tb-real', '1'); } catch (e) { /* */ } root.NY27.setNow(null); commit('The test game is back on real time.'); },
    ny_quests: () => { const N = root.NY27; const q = N.S(); N.LAN.forEach((x, i) => { q.q[i] = x[3]; }); for (let i = 0; i < 9; i++) q.st[i] = 1; N.save(); say('Every quest and the first nine stops are done.'); },
    ny_gal: () => { const q = root.NY27.S(); q.gal += 180000; root.NY27.save(); say(`The galaxy bought 180,000 points. Total: ${root.NY27.SH(root.NY27.total())}`); },
    ny_big: () => { const q = root.NY27.S(); q.gal = 3.4e9; q.pts = 2.1e9; root.NY27.save(); close(); clr(); root.NY27.open('stall'); },
    ny_cash: () => { S().credits += 1e6; S().crystals += 5000; if (H() && H().S) H().S().beskar = (H().S().beskar || 0) + 100000; root.NY27.save(); root.UI.updateWallet(); say('+1,000,000 credits, 5,000 Kyber, 100,000 Beskar'); },
    ny_reset: () => { delete S().ny27; root.NY27.setNow(null); commit('The New Year event is brand new again'); },
    jj_reset: () => { const z = S().z || {}; delete z.j; delete z.jh; const u = S().units.jar_jar; if (u) delete u.holo; delete S().units.jar_jar; commit('Jar Jar and his badge are gone. Pull him fresh.'); },
    jj_holo: () => { Player.__nx = true; Player.__nxh = 1; say('Your next crate or bounty puck will hold a HOLO Jar Jar.'); },
    jj_next: () => { Player.__nx = true; Player.__nxh = 0; say('Your next crate or bounty puck will hold Jar Jar.'); },
    tr_open: () => { close(); let id = document.getElementById('adm-trc').value; if (!Player.owns(id)) Player.grantCard(id); const u = Player.unit(id); u.level = 1; if (S().credits < 40000) S().credits = 1000000; Player.save(); root.UI.updateWallet(); document.querySelectorAll('.modal-backdrop').forEach((m) => m.remove()); root.UI.inspect(id); setTimeout(() => { const pg = document.querySelector('.inspect-modal [data-page="2"]'); const go = [...document.querySelectorAll('.inspect-modal [data-page]')].find((x) => /upgrade/i.test(x.textContent + (x.getAttribute('aria-label') || ''))) || pg; if (go) go.click(); }, 250); },
    ...Object.fromEntries([[1, 1000], [2, 1500], [3, 2000], [4, 3000]].map(([i, v]) => [`tr_t${i}`, () => { localStorage.setItem('tb-hold27b', v); root.Train27.cfg.hold = v; say(`Hold time: ${v / 1000} seconds`); }])),
    ...Object.fromEntries([['s', 4], ['m', 7], ['f', 11]].map(([i, v]) => [`tr_v${i}`, () => { localStorage.setItem('tb-spd27', v); root.Train27.cfg.to = v; say(`Top speed: ${v} levels a second`); }])),
    chfull: () => { root.__tbWeekEnd = !root.__tbWeekEnd; localStorage.setItem('tb-wkend', root.__tbWeekEnd ? '1' : '0'); const h = H(); if (h && h.ch27) h.ch27.reset(); if (h) h.social.rerender(); say(root.__tbWeekEnd ? 'Weekly challenge board: full, like the last night of the week' : 'Weekly challenge board: as it would be today'); },
    // ---- START HERE: everything, then one-tap jumps ----
    all13: async () => { say('Loading everything in…'); await loadAll(true); commit('Loaded: every card maxed, everything unlocked, a full wallet.'); },
    go_eve: () => jump('December 31, just after midnight', (N) => N.OPEN + 60e3, () => ({}), 'hub'),
    go_miss: () => jump('January 1, after missing all of December 31', (N) => N.MID + 10 * 36e5, () => ({ mid: 1, star: 1 }), null, (N) => N.popGifts()),
    go_mid: () => jump('16 seconds to midnight', (N) => N.MID - 16000, () => ({ g: 24 }), 'hub'),
    go_day1: () => jump('January 1', (N) => N.MID + 11 * 36e5, () => ({ g: 25, mid: 1, star: 1 }), 'hub'),
    go_last: () => jump('January 7, 10 AM: all ten stops are open', (N) => N.MID + 6 * 864e5 + 10 * 36e5, () => ({ g: 25, mid: 1, star: 7, yb: 1, q: quests() }), 'drop'),
    go_lan: () => jump('January 7: all seven lanterns are ready to light', (N) => N.MID + 6 * 864e5 + 10 * 36e5, () => ({ g: 25, mid: 1, star: 7, yb: 1, q: quests(), st: Object.fromEntries([...Array(10).keys()].map((i) => [i, 1])) }), 'lan'),
    go_star: () => jump('the seventh night', (N) => N.MID + 6 * 864e5 + 18 * 36e5, () => ({ g: 25, mid: 1, star: 6, yb: 1 }), 'star'),
    go_live: () => jump('20 seconds before the show', (N) => N.SHOWAT - 20000, () => ({ g: 25, mid: 1, star: 7, yb: 1, lob: 1, pts: 60000, buy: [500, 400, 300, 200, 100, 100, 200] }), 'soon'),
    go_short: () => jump('January 8. Here is the short show', (N) => N.SHOWAT + 15 * 36e5, () => ({ g: 25, mid: 1, star: 7, yb: 1, lob: 1, saw: 1, pts: 60000, buy: [500, 400, 300, 200, 100, 100, 200] }), null, (N) => N.open('show', { play: 0 })),
    go_prize: () => jump('January 8: the show is over and you came first', (N) => N.SHOWAT + 15 * 36e5, () => ({ g: 25, mid: 1, star: 7, yb: 1, lob: 1, saw: 1, pts: 60000, buy: [500, 400, 300, 200, 100, 100, 200] }), 'stall'),
    go_wear: () => jump('January 8: you own every prize', (N) => N.SHOWAT + 15 * 36e5, () => ({ g: 25, mid: 1, star: 7, yb: 1, lob: 1, saw: 1, rk: 1, own: prizes() }), 'gear'),
    f_banner: () => { root.NY27.setNow(root.NY27.OPEN + 60e3); root.NY27.S().g = 1; root.NY27.save(); root.NY27.close(); close(); clr(); root.UI.App.go('home'); say('The banner on the Galaxy screen.'); },
    f_r2: () => { const q = root.NY27.S(); delete q.res; delete q.resPaid; if (q.own) delete q.own['bd:r2']; jump('December 31, 9 AM', (N) => N.OPEN + 9 * 36e5, () => ({ g: 10 }), 'r2'); },
    f_count: () => jump('December 31, 5 PM', (N) => N.MID - 7 * 36e5, () => ({ g: 18 }), 'count'),
    f_log: () => jump('January 1', (N) => N.MID + 11 * 36e5, () => ({ g: 25, mid: 1, star: 1 }), 'year'),
    f_soon: () => jump('January 1: Hondo calls for the first time', (N) => N.MID + 11 * 36e5, () => ({ g: 25, mid: 1, star: 1, yb: 1 }), 'soon'),
    f_won: () => { close(); clr(); root.NY27.close(); root.Drop27.result({ st: 3 }, true, { html: '1,600 credits' }); },
    f_lost: () => { close(); clr(); root.NY27.close(); root.Drop27.result({ st: 3 }, false, null); },
    f_boss: () => { close(); clr(); root.NY27.close(); root.Drop27.practice('dr_ogre'); inBattle((B, b) => { const o = b.units.find((u) => u.id === 'dr_ogre'); o.ult = 100; o.tm = 199; o.__t = 1; }); say('Make one move. His ultimate comes right after it.'); },
    f_jj: () => { if (!Player.owns('jar_jar')) Player.grantCard('jar_jar'); const u = Player.unit('jar_jar'); u.level = G().MAX_LEVEL; u.stars = 7; const q = S().squads.character; if (!q.includes('jar_jar')) S().squads.character = ['jar_jar', ...q].slice(0, 5); Player.save(); close(); clr(); root.NY27.close(); root.Drop27.practice('dr_walker'); inBattle((B, b) => { const e = b.units.filter((x) => x.side === 'enemy'); e.slice(1).forEach((x) => { x.hp = 0; x.alive = false; }); const j = b.units.find((x) => x.id === 'jar_jar'); j.ult = 100; j.tm = 199; }); say('One enemy left. Use his ultimate.'); },
    f_pil: () => pilotsRoom(false), f_vote: () => pilotsRoom(true),
    f_dt: () => { Player.__nxd = true; say('Your next crate will hold the Dark Trooper.'); },
    f_perf: () => { const P = root.Perf; const on = !P.on; try { P.set('mode', on); } catch (e) { /* */ } say(on ? 'Performance mode is on.' : 'Performance mode is off.'); },
    go_x2: () => { root.NY27.setNow(root.NY27.X2END - 90000); close(); clr(); root.UI.App.go('home'); say('Every battle pays double for 90 more seconds.'); },
    quick: () => { const s = S(); s.account.level = Math.max(s.account.level, 40); s.account.xp = 0; s.credits = Math.max(s.credits, 500000); s.crystals = Math.max(s.crystals, 3000); s.aurodium = Math.max(s.aurodium || 0, 200); if (s.tutorial) s.tutorial.done = true; try { localStorage.setItem('swcg-rex-guide', JSON.stringify({ tour: Date.now(), fr5: Date.now() })); if (root.Changelog) localStorage.setItem('swcg-seen-update', root.Changelog.latest); localStorage.setItem('swcg-rex-intel', '1'); } catch (e) { /* */ } const hn = s.hn || (s.hn = {}); hn.seen = true; hn.tour = { done: true, step: 0, fought: {}, paid: true }; hn.prof = { ...(hn.prof || {}), tag: (hn.prof && hn.prof.tag) || 'Commander' }; commit('Ready: level 40, wallet full, intros skipped. Open the HoloNet.'); },
    credits: () => { S().credits += 100000; commit('+100k credits'); },
    kyber: () => { S().crystals += 1000; commit('+1,000 Kyber'); },
    auro: () => { S().aurodium = (S().aurodium | 0) + 50; commit('+50 Aurodium'); },
    level: () => { const n = Math.max(1, Math.min(G().MAX_ACCOUNT_LEVEL || 50, +document.getElementById('adm-lv').value || 1)); S().account.level = n; S().account.xp = 0; commit(`Account level ${n}`); },
    cards: () => { let n = 0; for (const u of G().UNITS) if (!u.boss && !S().units[u.id]) { S().units[u.id] = { level: 1, stars: 1, shards: 0 }; n++; } commit(`${n} cards unlocked`); },
    maxOwned: () => { const L = G().MAX_LEVEL || 30; const St = G().MAX_STARS || 7; for (const u of Object.values(S().units)) { u.level = L; u.stars = St; } const hc = (S().hn || {}).cards || {}; for (const c of Object.values(hc)) { c.level = L; c.stars = St; } commit('Every owned card maxed'); },
    bosses: () => { for (const b of G().BOSS_ENCOUNTERS || []) S().bosses[b.id] = Math.max(1, S().bosses[b.id] || 0); commit('All bosses beaten'); },
    hnOpen: async () => { if (S().account.level < 25) { S().account.level = 25; Player.save(); } close(); if (root.__hnStartLive) await root.__hnStartLive(); await hnReady(); UI.App.go('holonet'); },
    beskar: async () => { await hnReady(); H().dev.beskar(20000); commit('+20,000 Beskar'); },
    rating: async () => { await hnReady(); const n = Math.max(0, +document.getElementById('adm-r').value || 1000); H().dev.rating(n); commit(`Arena rating ${n}`); },
    hnCards: async () => { await hnReady(); H().dev.allCards(); commit('All HoloNet cards unlocked'); },
    gpts: async () => { await hnReady(); H().dev.guildPts(1000); commit('+1,000 guild points this week'); },
    graid: async () => { await hnReady(); const t = SO().graidTotals(SO().myGuildId()); H().dev.graidDmg('ground', t.ground.left); H().dev.graidDmg('fleet', t.fleet.left); commit('Guild raid beaten'); },
    w0: () => wave(0), w1: () => wave(1), w2: () => wave(2), w3: () => wave(3),
    found: () => guildSetup(),
    komrk: () => { S().units.komrk_fighter = { level: 50, stars: 7, shards: 0 }; commit("Kom'rk Fighter added at Lv 50, 7 stars. Open Collection, or put it in a Fleet squad"); },
    ack: () => { try { localStorage.setItem('swcg-ack27', String(Date.now())); } catch (e) { /* */ } commit("Admiral Ackbar's 2.7 announcement is posted again. Open your guild (pilots reply every 15 seconds in this test copy)"); },
    winB: () => { const B = root.BattleUI; if (!B || !B.battle || B.ended) return say('Start a battle first, then tap this.'); close(); for (const u of B.battle.units) if (u.side !== 'player') { u.hp = 0; u.alive = false; } try { B.updateAll(); } catch (e) { /* */ } B.finish('player'); },
    loseB: () => { const B = root.BattleUI; if (!B || !B.battle || B.ended) return say('Start a battle first, then tap this.'); close(); for (const u of B.battle.units) if (u.side === 'player') { u.hp = 0; u.alive = false; } try { B.updateAll(); } catch (e) { /* */ } B.finish('enemy'); },
    pucks: async () => { await hnReady(); const h = H().S(); h.freePucks = (h.freePucks || []).concat(...['guild', 'elite', 'high', 'legend'].map((t) => Array(6).fill(t))); H().save(); close(); H().ui.go('forge'); say('24 bounty pucks added: 6 of each tier. Claim them in Varka\'s Forge, then flip the cards in Databank > Bounties.'); },
    dlGo: async () => { await hnReady(); close(); H().ui.go('duels'); },
    dlBots: () => { const v = root.__tbDuel && root.__tbDuel.toggle(); say(v ? 'Test pilots are online in Live Duels' : 'Test pilots went offline (shows the empty lobby)'); },
    dlMe: async () => { await hnReady(); close(); H().ui.go('duels'); setTimeout(() => root.__tbDuel && root.__tbDuel.challengeMe(false), 1200); },
    dlMeShip: async () => { await hnReady(); close(); H().ui.go('duels'); setTimeout(() => root.__tbDuel && root.__tbDuel.challengeMe(false, 'ship'), 1200); },
    dlWg: async () => { await hnReady(); const h = H().S(); if ((h.rating | 0) < 1550) { h.rating = 1550; h.best = Math.max(h.best | 0, 1550); H().save(); } if ((S().credits | 0) < 50000) S().credits = 200000; try { Player.save(); } catch (e) { /* */ } close(); H().Duel.tab = 'wager'; H().ui.go('duels'); setTimeout(() => root.__tbDuel && root.__tbDuel.challengeMe(true), 1200); },
    dlWgOpen: async () => { await hnReady(); const h = H().S(); if ((h.rating | 0) < 1550) { h.rating = 1550; h.best = Math.max(h.best | 0, 1550); H().save(); } if ((S().credits | 0) < 50000) S().credits = 200000; try { Player.save(); } catch (e) { /* */ } close(); H().Duel.tab = 'wager'; H().ui.go('duels'); },
    baylan: () => { S().units.baylan_skoll = { level: 50, stars: 7, shards: 0 }; commit('Baylan Skoll added at Lv 50, 7 stars. Open Collection, or put him in a Ground squad'); },
    bult: () => { close(); if (!S().units.baylan_skoll) S().units.baylan_skoll = { level: 50, stars: 7, shards: 0 }; root.BattleUI.preview('baylan_skoll'); },
    kult: () => { close(); if (!S().units.komrk_fighter) S().units.komrk_fighter = { level: 50, stars: 7, shards: 0 }; root.BattleUI.preview('komrk_fighter'); },
    krar: () => { const v = (document.getElementById('adm-krar') || {}).value; try { localStorage.setItem('tb-komrk-rar', v); } catch (e) { /* */ } commit(`Kom'rk is now ${v}`); },
    fill5: () => fillGuild(5), fill20: () => fillGuild(20), bobs: () => bobs(), pingMe: () => pingMe(), ranks27: () => ranks27(), mail27: () => mail27(), aup27: () => aup27(),
    ap: () => appeals(3),
    kick: () => kickMe(),
    ch1: () => winChallenge(1), ch2: () => winChallenge(2), ch3: () => winChallenge(3), ch9: () => winChallenge(9),
    hall: () => hall(),
    finder: async () => { await hnReady(); close(); H().ui.go('guilds'); },
    leave: async () => { await hnReady(); const h = H().S(); h.guild = null; h.apply = null; H().save(); commit('Left your guild (test only, no cooldown)'); },
    wipeDb: () => { if (!confirm('Clear the test database (guilds, appeals, challenge, fake pilots)?')) return; DB().wipe(); try { const h = H() && H().S(); if (h) { h.guild = null; h.apply = null; h.k27 = null; } } catch (e) { /* */ } commit('Test database cleared'); },
    wipe: () => { if (!confirm('Wipe this test save and start as a brand-new player?')) return; try { Object.keys(localStorage).filter((k) => k !== 'swcg-v27-test').forEach((k) => localStorage.removeItem(k)); } catch (e) { /* */ } location.reload(); },
  };
  const b = (id, label, cls = '') => `<button type="button" data-adm="${id}" class="${cls}">${label}</button>`;
  const css = `#adm-tab{position:fixed;right:0;top:50%;z-index:99999;transform:translateY(-50%);writing-mode:vertical-rl;padding:12px 6px;border:1px solid #3ad0ff;border-right:0;border-radius:8px 0 0 8px;background:#061826;color:#8fe8ff;font:800 12px/1 system-ui,sans-serif;letter-spacing:.2em;cursor:pointer}
#adm-panel{position:fixed;right:0;top:0;bottom:0;z-index:99999;width:300px;max-width:88vw;overflow-y:auto;padding:12px 12px 40px;background:rgba(5,12,20,.97);border-left:1px solid #3ad0ff;color:#e6f2fa;font:13px/1.35 system-ui,sans-serif;transform:translateX(105%);transition:transform .25s}
#adm-panel.open{transform:none}#adm-sheet{position:fixed;inset:0;z-index:99998;display:none;background:rgba(2,6,12,.35)}#adm-sheet:has(+ #adm-panel.open){display:block}#adm-panel h4{margin:14px 0 6px;font-size:10px;letter-spacing:.22em;text-transform:uppercase;color:#8fe8ff}#adm-panel .hd{display:flex;justify-content:space-between;align-items:center;font-weight:800;letter-spacing:.12em;color:#ffd23f}
#adm-panel .gr{display:grid;grid-template-columns:1fr 1fr;gap:6px}#adm-panel button{padding:8px 6px;border:1px solid #1f3a52;border-radius:7px;background:#0c2236;color:#e6f2fa;font:600 12px system-ui,sans-serif;cursor:pointer;min-height:36px}#adm-panel button:hover{border-color:#3ad0ff}
#adm-panel .wide{grid-column:span 2}#adm-panel .hot{border-color:#ffd23f;color:#ffd23f}#adm-panel .danger{border-color:#7a2020;color:#ff8a8a}#adm-panel .row{display:flex;gap:6px;grid-column:span 2}#adm-panel .row button{flex:1}
#adm-panel input,#adm-panel select{min-width:0;padding:7px;border:1px solid #1f3a52;border-radius:7px;background:#04101a;color:#fff;font:13px system-ui}#adm-panel input{width:80px}#adm-panel select{flex:1}
#adm-panel .st{font-size:11px;color:#9fc4d8;margin-top:4px}#adm-panel .note{margin:0 0 6px;font-size:11.5px;color:#9fc4d8}#adm-panel .x{background:none;border:0;color:#8fe8ff;font-size:20px;padding:0 4px;min-height:0}
#adm-toast{position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:100000;padding:9px 14px;border-radius:8px;background:#3ad0ff;color:#04101a;font:700 13px system-ui;max-width:90vw;text-align:center}
#tb-ribbon{position:fixed;left:8px;bottom:8px;z-index:99998;padding:3px 8px;border-radius:6px;background:#ffd23f;color:#1a1000;font:800 10px system-ui;letter-spacing:.14em;pointer-events:none;opacity:.85}`;
  function mount() {
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    const s = S();
    const tab = document.createElement('button'); tab.id = 'adm-tab'; tab.type = 'button'; tab.textContent = 'ADMIN';
    const rib = document.createElement('div'); rib.id = 'tb-ribbon'; rib.textContent = '2.7 TEST BUILD';
    const p = document.createElement('aside'); p.id = 'adm-panel';
    let wv = 3; try { wv = +(localStorage.getItem('tb-wave') || 3); } catch (e) { /* */ }
    p.innerHTML = `<div class="hd"><span>ADMIN · 2.7 TEST</span><button type="button" class="x" data-adm="close" aria-label="Close">×</button></div>
      <div class="st">Lv ${s.account.level} · ${(s.credits | 0).toLocaleString()} cr · ${s.crystals | 0} Kyber · ${Object.keys(s.units || {}).length} cards</div>
      <p class="note" style="margin-top:8px">Private test copy: nothing here reaches the real game or real players. Saves stay on this device.</p>
      <div class="gr">${b('quick', 'Quick start: level 40, full wallet, skip intros', 'wide hot')}${b('hnOpen', 'Open the HoloNet', 'wide hot')}</div>
      <h4>START HERE · The things you asked me to fix</h4><p class="note">Each button drops you right on that fix. The numbers match your Test checklist.</p><div class="gr">${b('f_banner', '1. The banner on the Galaxy screen', 'wide hot')}${b('go_miss', '2. All 25 gifts, then the puck', 'wide hot')}${b('f_r2', '3. Talk to R2-D2', 'wide hot')}${b('f_count', '4. The clock tower, live countdown', 'wide hot')}${b('go_mid', '5. 16 seconds to midnight', 'wide hot')}${b('f_log', "6. Captain's Log cards", 'wide hot')}${b('f_soon', "7. Hondo's transmission", 'wide hot')}${b('go_last', '8. The Drop: from the rooftop, pick your team', 'wide hot')}${b('f_won', '9. Floor cleared')}${b('f_lost', '9. Not this time')}${b('f_boss', '10. The boss: Full Throttle right away', 'wide hot')}${b('go_star', '11. The seventh star', 'wide hot')}${b('ny_stall', "12. Hondo's stall (spam Watch!)", 'wide hot')}${b('go_live', '13. The show, from 20 seconds before', 'wide hot')}${b('go_short', '13. The short show')}${b('ny_skip', '13. Just the finale')}${b('go_prize', '14. You came first: claim it', 'wide hot')}${b('f_jj', '15. Jar Jar against one enemy', 'wide hot')}${b('f_dt', '16. Next crate holds the Dark Trooper', 'wide hot')}${b('f_vote', '17. A guild vote: demote Kaylo?', 'wide hot')}${b('f_pil', '17. Just talk to your pilots', 'wide')}</div>
      <h4>Tools</h4><div class="gr">${b('f_perf', 'Performance mode on or off', 'wide hot')}${b('winB', 'Win this battle now', 'hot')}${b('ny_real', 'Back to real time')}${b('all13', 'Give me everything again', 'wide')}</div><details><summary style="padding:12px 0;cursor:pointer;color:#9fc4d8">Everything older</summary>
      <h4>NEW · Galactic New Year, piece by piece</h4><p class="note">Everything you approved, working. Pick a date, then open anything. It uses this copy's own wallet and cards.</p><div class="gr">${b('ny_hub', 'Open the rooftop', 'wide hot')}${b('ny_rocket', 'Launch the rocket')}${b('ny_stall', 'Fireworks stall')}${b('ny_mid', 'Clock strikes twelve')}${b('ny_soon', 'The transmission')}${b('ny_show', 'The January 7 show')}${b('ny_skip', 'Skip to the finale')}${b('ny_gifts', 'Hourly gifts')}${b('ny_lan', 'Lanterns')}${b('ny_drop', 'The Drop')}${b('ny_year', "Captain's Log")}${b('ny_gear', 'Skins and items')}${b('ny_sky', 'Written in the Sky')}</div>
      <p class="note" style="margin-top:8px">A lantern fills its band on the rocket</p><div class="gr">${[1, 2, 3, 4, 5, 6, 7].map((n) => b(`ny_f${n}`, `Lantern ${n}`)).join('')}${b('ny_fall', 'All seven, then launch', 'wide hot')}</div>
      <p class="note" style="margin-top:8px">A star every night</p><div class="gr">${[1, 2, 3, 4, 5, 6, 7].map((n) => b(`ny_n${n}`, `Night ${n}`)).join('')}</div>
      <p class="note" style="margin-top:8px">Fireworks as the guild challenge</p><div class="gr">${b('ny_gc', "See January 5's guild challenge", 'wide hot')}</div>
      <p class="note" style="margin-top:8px">The live show, January 7 at 7 PM</p><div class="gr">${b('ny_tlive', '20 seconds before it starts', 'wide hot')}${b('ny_tlate', 'Join two minutes late')}${b('ny_x2', 'Last 30 seconds of double credits')}</div>
      <p class="note" style="margin-top:8px">What day is it?</p><div class="gr">${b('ny_t0', 'Dec 31, 12:01 AM')}${b('ny_t9', 'Dec 31, 9 AM')}${b('ny_t20', 'Dec 31, 8 PM')}${b('ny_eve', 'Seconds to midnight')}${b('ny_t24', 'Jan 1, 12:01 AM')}${b('ny_t2', 'Jan 2')}${b('ny_t4', 'Jan 4')}${b('ny_t7', 'Jan 7, 10 AM')}${b('ny_tshow', 'Jan 7, 7 PM')}${b('ny_real', 'Real time')}</div>
      <p class="note" style="margin-top:8px">Shortcuts</p><div class="gr">${b('ny_quests', 'Finish all quests and stops')}${b('ny_gal', 'Galaxy buys 180,000 points')}${b('ny_cash', 'Fill my wallet')}${b('ny_big', 'Try points in the billions')}${b('ny_reset', 'Start the event over', 'wide danger')}</div>
      <h4>NEW · Every enemy, one at a time</h4><p class="note">A full team of one enemy, the same size as your squad. They use each attack in turn, ultimate included, and hit softly so you can watch. The boss fights with his own two guards.</p><div class="gr">${b('dr_sq5', 'Give me a level 40 squad of 5 first', 'wide hot')}${b('dr_sq4', 'Squad of 4')}${b('dr_sq3', 'Squad of 3')}${b('pr_dr_smug', 'Pyke Smuggler')}${b('pr_dr_capt', 'Pyke Captain')}${b('pr_dr_spy', 'Spy Droid')}${b('pr_dr_beast', 'Tunnel Beast')}${b('pr_dr_cannon', 'Heavy Cannon')}${b('pr_dr_walker', 'Cargo Walker')}${b('pr_dr_gun', 'Neon Gunship')}${b('pr_dr_bounce', 'Outlander Bouncer')}${b('pr_dr_ogre', 'The Heavy Bruiser', 'wide')}</div>
      <h4>NEW · The ogre and The Drop</h4><p class="note">Every enemy has its own rule. They match your squad's level, stars and size.</p><div class="gr">${b('dr_10', 'Fight The Heavy Bruiser (raid size)', 'wide hot')}${b('dr_sq5', 'Give me a level 40 test squad', 'wide')}${root.Drop27 ? root.Drop27.STOPS.map((x, i) => b(`dr_${i}`, `${i + 1}. ${x[0]}`)).join('') : ''}</div>
      <h4>NEW · Jar Jar rework</h4><p class="note">New attacks, new ultimate scene, promoted with Kyber.</p><div class="gr">${b('jj_card', 'Get Jar Jar and open his card', 'wide hot')}${b('jj_squad', 'Put him in my squad')}${b('jj_max', 'Max level, 7 stars')}${b('jj_next', 'Next crate or puck holds him', 'wide')}${b('jj_holo', 'Next crate or puck holds a HOLO him', 'wide hot')}${b('jj_reset', 'Take him and his badge away', 'wide')}</div>
      <h4>NEW · Hold to train</h4><p class="note">Pick a card and tap the yellow button: it goes back to level 1 and opens on its upgrade page. Then hold Train.</p>
      <div class="gr"><div class="row"><select id="adm-trc">${['luke_farmboy', ...G().UNITS.filter((u) => !u.boss && !u.raid && !u.exclusive && u.rarity !== 'secret' && !/^hn_/.test(u.id)).map((u) => u.id)].filter((x, i, a) => G().UNIT_MAP[x] && a.indexOf(x) === i).slice(0, 80).map((x) => `<option value="${x}">${G().UNIT_MAP[x].name}</option>`).join('')}</select></div>${b('tr_open', 'Set it to level 1 and open it', 'wide hot')}${b('tr_cash', '+1,000,000 credits')}${b('tr_some', 'Only 40,000 credits')}<div class="row">${b('tr_t1', 'Hold 1s')}${b('tr_t2', '1.5s')}${b('tr_t3', '2s')}${b('tr_t4', '3s')}</div><div class="row">${b('tr_vs', 'Levels slow')}${b('tr_vm', 'Medium')}${b('tr_vf', 'Fast')}</div></div>
      <h4>2.7 · Guild finder</h4><p class="note">HoloNet guilds arrive over the first month. Now showing week ${wv + 1}.</p>
      <div class="gr">${b('w0', 'Week 1 · 14')}${b('w1', 'Week 2 · 20')}${b('w2', 'Week 3 · 25')}${b('w3', 'Week 4 · 30')}${b('finder', 'Go to the guild finder', 'wide')}
        <div class="row"><select id="adm-hall"></select>${b('hall', 'Open hall')}</div></div>
      <h4>2.7 · Your own guild</h4><p class="note">Found one to test requirements, kicks, appeals, ranks and the leader tools.</p>
      <div class="gr">${b('found', 'Found a test guild (Kyber + Beskar topped up)', 'wide hot')}${b('fill5', '+5 pilots join')}${b('fill20', '+20 pilots join')}${b('ack', "Replay Admiral Ackbar's 2.7 announcement", 'wide')}${b('bobs', '@ test: 3 Bobs join', 'wide')}${b('ranks27', 'Ranks test: make Moderator + Recruiter', 'wide')}${b('mail27', 'Mailbox test: a guild invitation letter', 'wide')}${b('aup27', 'Auto-promote test: Bobs 10 days in', 'wide')}${b('pingMe', '@ test: pilots ping you', 'wide')}${b('ap', '3 join appeals arrive', 'wide')}${b('kick', 'Get kicked (see the pop-up)', 'wide')}${b('leave', 'Leave guild (no cooldown)', 'wide')}</div>
      <h4>2.7 · Card pull announcements (proposal)</h4><p class="note">Join or found a guild first. Posts a pull card into your guild chat; change the setting in Guild › Settings › Chat. Opening real crates also posts (Epic and up by default).</p>
      <div class="gr">${['common', 'rare', 'epic', 'legendary', 'mythic', 'secret'].map((r) => b('pl_' + r, r[0].toUpperCase() + r.slice(1))).join('')}${b('pl_holo', 'Holo Legendary', 'hot')}${b('pl_all', 'Post all six', 'hot')}${b('pl_other', "Someone else's Secret (one you don't own)", 'wide hot')}${b('nofr', 'Friend request to a pilot who has them off', 'wide')}</div>
      <h4>2.7 · Rivalries (proposal)</h4><p class="note">Join a HoloNet guild (or found one with pilots). Open Members and tap ⚔ Rival on anyone, or use these. Friendlies against a rival count for real.</p>
      <div class="gr">${b('rv_go', 'Challenge a guild pilot now', 'wide hot')}${b('rv_w', '+1 win vs my rival')}${b('rv_l', '+1 loss vs my rival')}${b('rv_nem', 'Make it a Nemesis (10 close games)', 'wide')}${b('rv_arch', 'Make it an Arch-Nemesis (20 close games)', 'wide')}${b('rv_in', 'A pilot challenges me', 'wide')}${b('rv_clear', 'Clear all my rivalries', 'wide')}</div>
      <h4>2.7 · Weekly challenge</h4><p class="note">Ends last week's challenge with your guild placed, then pays out.</p>
      <div class="gr">${b('chfull', 'Challenge board: full / today', 'wide hot')}${b('ch1', 'Finish 1st')}${b('ch2', 'Finish 2nd')}${b('ch3', 'Finish 3rd')}${b('ch9', 'Just took part')}${b('gpts', '+1,000 guild points')}${b('graid', 'Beat guild raid')}</div>
      <h4>HoloNet</h4><div class="gr">${b('beskar', '+20k Beskar')}${b('hnCards', 'All HoloNet cards')}<div class="row"><input id="adm-r" type="number" value="2000">${b('rating', 'Set rating')}</div></div>
      <h4>Mandalorian Fighter (proposal)</h4><div class="gr">${b('komrk', "Add the Mandalorian Fighter to my cards", 'wide hot')}${b('kult', "Watch it in battle (ultimate)", 'wide')}<div class="row"><select id="adm-krar">${KRAR.map((r) => `<option value="${r}" ${r === krar() ? 'selected' : ''}>${r[0].toUpperCase() + r.slice(1)}</option>`).join('')}</select>${b('krar', 'Set rarity')}</div></div><h4>Account</h4><div class="gr"><div class="row"><input id="adm-lv" type="number" min="1" max="50" value="${s.account.level}">${b('level', 'Set level')}</div>${b('credits', '+100k credits')}${b('kyber', '+1,000 Kyber')}${b('auro', '+50 Aurodium')}${b('cards', 'Unlock all cards')}${b('maxOwned', 'Max owned cards')}${b('bosses', 'Beat all bosses')}</div>
      <h4>Battle shortcuts</h4><p class="note">Use during any battle (arena, raid, Live Duel) to jump straight to the results screen.</p><div class="gr">${b('winB', 'Win this battle now', 'hot')}${b('loseB', 'Lose this battle now')}</div>
      <h4>Bounty pucks</h4><div class="gr">${b('pucks', 'Give me 24 bounty pucks (6 of each tier)', 'wide hot')}</div>
      <h4>2.7 · Live Duels test pilots</h4><p class="note">Four test pilots sit in the lobby. Challenge one and they accept, ban, build a squad and play every move, so you can play a whole duel and see the results screen. They only exist in this test copy.</p><div class="gr">${b('dlGo', 'Open Live Duels', 'wide hot')}${b('dlMe', 'A pilot challenges me (Ground)')}${b('dlMeShip', 'A pilot challenges me (Fleet)')}${b('dlWgOpen', 'Open Wager duels (unlocks them)', 'wide')}${b('dlWg', 'A pilot challenges me to a wager', 'wide')}${b('dlBots', 'Test pilots online / offline', 'wide')}</div>
      <h4>Baylan Skoll (proposal)</h4><p class="note">Mythic · the Season 1st-place reward. Passive, both abilities and the ultimate all work in battle.</p><div class="gr">${b('baylan', 'Add Baylan Skoll to my cards', 'wide hot')}${b('bult', 'Watch him in battle (ultimate)', 'wide')}</div>
      </details><h4>Reset</h4><div class="gr">${b('wipeDb', 'Clear test database', 'danger wide')}${b('wipe', 'Wipe save (new player)', 'danger wide')}</div>`;
    document.body.append(tab, p, rib);
    const fillHalls = () => { const sel = p.querySelector('#adm-hall'); if (!sel || sel.options.length > 1) return; const list = (H() && H().npcGuilds && H().npcGuilds()) || []; sel.innerHTML = list.length ? list.map((g) => `<option value="${g.id}">[${g.tag}] ${g.name}</option>`).join('') : '<option value="">Open the HoloNet first</option>'; };
    const open = (v) => { p.classList.toggle('open', v); if (v) fillHalls(); };
    // anywhere outside the panel closes it: a clear sheet sits behind it, so the tap never presses something in the game
    const sheet = document.createElement('div'); sheet.id = 'adm-sheet'; p.before(sheet); ['pointerdown', 'touchstart', 'click'].forEach((k) => sheet.addEventListener(k, (e) => { e.preventDefault(); e.stopPropagation(); if (k === 'click' || k === 'pointerdown') setTimeout(() => open(false), k === 'click' ? 0 : 60); }, { passive: false }));
    tab.addEventListener('click', () => open(true));
    p.addEventListener('click', (e) => { const x = e.target.closest('[data-adm]'); if (!x) return; if (x.dataset.adm === 'close') return open(false); if (/^(f_(?!perf)|go_|ny_(?!real))/.test(x.dataset.adm)) wipe(); const fn = A[x.dataset.adm]; if (fn) Promise.resolve(fn()).catch((er) => say('Could not do that: ' + (er && er.message))); });
    try { if (sessionStorage.getItem('adm-open')) { open(true); sessionStorage.removeItem('adm-open'); } const m = sessionStorage.getItem('adm-msg'); if (m) { sessionStorage.removeItem('adm-msg'); say(m); } } catch (e) { /* */ }
    // Every visit starts with the New Year event running and the numbered buttons showing (unless you chose real time).
    const evOn = () => { const N = root.NY27; if (!N) return setTimeout(evOn, 300); try { const t = N.now(); if (!localStorage.getItem('tb-real') && (t < N.OPEN || t > N.MID + 10 * 864e5)) { N.setNow(N.OPEN + 60e3); say('Galactic New Year is running: tap its gold banner, or a numbered button.'); } } catch (e) { /* */ }
      try { if (!sessionStorage.getItem('tb-seen')) { sessionStorage.setItem('tb-seen', '1'); open(true); } } catch (e) { open(true); } };
    evOn();
  }
  // The first time this version opens, it loads you in with everything.
  let done13 = true; try { done13 = !!localStorage.getItem('tb-all13'); } catch (e) { /* storage blocked: the button is there */ }
  const tryMount = () => { if (root.Player && root.Player.state && root.Player.state.account && document.body) { if (!done13) { done13 = true; delete S().ny27; try { localStorage.removeItem('tb-ny'); } catch (e) { /* */ } say('Loading you in with everything. One moment…'); loadAll(true).then(() => { try { sessionStorage.setItem('adm-open', '1'); sessionStorage.setItem('adm-msg', "You're loaded in with everything. Start at number 1."); } catch (e) { /* */ } location.reload(); }); return; } try { mount(); } catch (e) { console.error('admin', e); } } else setTimeout(tryMount, 300); };
  tryMount();
})(window);

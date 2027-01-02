// HoloNet pilots play and plan better (docs/pilots28/README.md). Off until the next update: not loaded by the live game.
// 1. Their main card fits their rank. 2. In a battle people watch they think about every move. 3. Near the end of a raid the crew
// talks it over, splits up and asks you. 4. When somebody who is doing well says what to focus, they follow, ask how, and adapt.
// Nothing is sent anywhere by the chat part: every line is worked out from the guild, the time and what was said, like js/mind27.js.
(function (root) {
  'use strict';
  const D = root.GameData; const h32 = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  // ---------- 1. a main card that fits the rank ----------
  const VAL = { common: 0, rare: 1, epic: 2, legendary: 3, mythic: 4, secret: 5 };
  const FIT = { bronze: ['rare', 'epic'], silver: ['epic', 'rare'], gold: ['epic', 'legendary'], kyber: ['legendary', 'epic', 'mythic'], legend: ['legendary', 'mythic'], master: ['mythic', 'legendary', 'secret'], chosen: ['mythic', 'secret', 'legendary'] };
  const SHIP = { ebon_hawk: 1, sith_fury: 1 }; const SECRET = { captain_rex: 1, ...SHIP }; // the others are still a surprise for players
  const pools = {}; const poolOf = (lg, kind) => pools[lg + kind] || (pools[lg + kind] = D.UNITS.filter((u) => u.kind === kind && !u.boss && !u.raid && !/^(?:hn_|rb_|sd_|pf25_|dr_)/.test(u.id) && (u.rarity === 'secret' ? SECRET[u.id] : !u.exclusive) && (FIT[lg] || FIT.silver).includes(u.rarity)));
  // The same pilot keeps the same main as long as it still fits: the card that scores highest for that pilot, out of the ones allowed.
  const mainFor = (uid, lg, kind = 'character') => { let best = null; let bs = -1; for (const u of poolOf(lg, kind)) { const s = h32(`${uid}:main:${u.id}`); if (s > bs) { bs = s; best = u; } } return best; };

  // ---------- 2. thinking in a watched battle ----------
  // Every ready move on every target gets a number: damage that lands, a knockout, a heal that isn't wasted, help that isn't there yet.
  const think = (b, u) => {
    const foes = b.units.filter((x) => x.side !== u.side && x.alive); const pals = b.units.filter((x) => x.side === u.side && x.alive); if (!foes.length) return null;
    const atk = b.effectiveAtk(u); const hitOn = (t, e) => atk * 1.7 * e.mult * (150 / (150 + b.effectiveArmor(t))) * (e.hits || 1); const has = (t, s) => !!(t.statuses && t.statuses[s]);
    // What a card is worth on the field: how hard it hits, a bit more with its ultimate coming, more again if it heals.
    const worth = (t) => b.effectiveAtk(t) * (1 + (t.ult || 0) / 300) * (t.def.role === 'healer' ? 1.45 : t.def.role === 'tank' ? 0.8 : 1); const sum = foes.concat(pals).reduce((a, t) => a + worth(t), 0) / (foes.length + pals.length) || 1; const T = (t) => (worth(t) / sum) ** 0.5;
    // A card at half health still hits at full strength, so the last part of its health counts the most: that's what makes them finish one before starting another.
    const g = (x) => (x <= 0 ? 0 : 0.35 + 0.65 * x ** 0.6);
    const one = (ab, e, t) => {
      if (e.type === 'damage') { const h = hitOn(t, e); return T(t) * (g(t.hp / t.maxHp) - g((t.hp - h * 0.97) / t.maxHp)); }
      if (e.type === 'heal') { const f = t.hp / t.maxHp; return T(t) * (g(Math.min(1, f + (e.pct || 0.15))) - g(f)) * 1.1; }
      if (e.type === 'status') { const c = e.chance == null ? 1 : e.chance; const k = (e.turns || 1) * c * T(t); const had = has(t, e.status) ? 0.25 : 1; const S = { stun: 0.35, burn: 0.05, defDown: 0.07, offDown: 0.06, offUp: 0.07, defUp: 0.05 }; if (e.status === 'taunt') return pals.length > 1 && pals.some((x) => x !== t && x.hp / x.maxHp < 0.55) && t.hp / t.maxHp > 0.5 ? 0.16 * had : 0.04 * had; return (S[e.status] || 0.06) * k * had; }
      if (e.type === 'cleanse') return ['stun', 'burn', 'defDown', 'offDown'].filter((s) => has(t, s)).length * 0.07 * T(t); if (e.type === 'dispel') return ['taunt', 'defUp', 'offUp'].filter((s) => has(t, s)).length * 0.07 * T(t); if (e.type === 'tm') return ((e.amount || 20) / 100) * 0.3 * T(t); return 0.02; };
    let best = null; let bs = -1;
    for (let i = 0; i < u.abilities.length; i += 1) { if (i && !b.isReady(u, i)) continue; const ab = u.abilities[i]; const foe = ab.target === 'enemy' || ab.target === 'allEnemies';
      const aims = b.needsTarget(u, i) ? b.validTargets(u, i) : [null];
      for (const t of aims) { let s = ab.ultimate ? 0.03 : 0; for (const e of ab.effects) { const on = e.on === 'self' ? [u] : e.on === 'allies' || e.on === 'allAllies' ? pals : e.on === 'allEnemies' || e.on === 'enemies' ? foes : ab.target === 'self' ? [u] : ab.target === 'allEnemies' ? foes : ab.target === 'allAllies' ? pals : t ? [t] : foe ? [foes[0]] : [u]; for (const x of on) s += one(ab, e, x); }
        if (i) s -= 0.004 * (ab.cd || 0); if (s > bs) { bs = s; best = { abilityIndex: i, targetUid: t ? t.uid : null }; } } }
    return best; };
  const BP = root.Battle && root.Battle.prototype;
  if (BP && !BP.__p28) { BP.__p28 = true; const ca = BP.chooseAction; BP.chooseAction = function (u) { const c = ca.call(this, u); if (!this.pros28) return c; try { return this.rng() < this.pros28 ? think(this, u) || c : c; } catch (e) { return c; } }; }
  root.Pilots28 = { think, mainFor, VAL };
  if (typeof document === 'undefined') return;

  function boot() {
    const HN = root.HN; if (!HN || !HN.social || !HN.botBrain || HN.pilot28) return; const SO = HN.social; const Net = HN.Net; const B = HN.botBrain; const MIN = 60000; const HR = 36e5;
    const on = () => !!(HN.turns28 && HN.turns28.on());
    const lgOf = (r) => { try { const L7 = root.League27; return L7 ? L7.RANKS[L7.at(r)].lg : HN.divOf(r).league; } catch (e) { return 'silver'; } };
    // The very best pilots in the galaxy carry top cards whatever league the season has them in: the best tenth and the best third.
    const LGI = Object.keys(FIT); let cut = null; const cuts = () => { if (!cut || Date.now() - cut.t > 30 * MIN) { let l = []; try { l = HN.npcBoard().map((x) => x.best).sort((a, b) => b - a); } catch (e) { l = []; } cut = { t: Date.now(), a: l[Math.floor(l.length * 0.1)] || 1e9, b: l[Math.floor(l.length * 0.33)] || 1e9 }; } return cut; };
    const tier = (r) => { const c = cuts(); return LGI[Math.max(LGI.indexOf(lgOf(r)), r >= c.a ? 4 : r >= c.b ? 3 : 0)]; };
    const main = (uid, rating, kind) => mainFor(uid, tier(rating), kind);
    // A squad that has the pilot's main in it, in place of its plainest card.
    const fit = (uid, rating, sq, kind) => { if (!on() || !Array.isArray(sq) || !sq.length) return sq; const m = main(uid, rating, kind === 'ship' ? 'ship' : 'character'); if (!m || sq.some((x) => x.id === m.id)) return sq; const v = (x) => VAL[(D.UNIT_MAP[x.id] || {}).rarity] || 0; let i = 0; sq.forEach((x, k) => { if (v(x) < v(sq[i])) i = k; }); const o = sq.map((x, k) => (k === i ? { ...x, id: m.id } : x)); const lead = o.splice(i, 1)[0]; lead.level = Math.max(lead.level, ...o.map((x) => x.level)); return [lead, ...o]; };
    // The cards they play most: the main first, then their better ones.
    const most = (uid, rating, picks) => { if (!on()) return picks; const m = main(uid, rating); const rest = picks.filter((u) => u !== m); const top = rest.slice().sort((a, b) => (VAL[b.rarity] || 0) - (VAL[a.rarity] || 0) || h32(uid + a.id) - h32(uid + b.id)).slice(0, 9); return m ? [m, ...top, ...rest.filter((u) => !top.includes(u))] : picks; };

    // ---------- the crew ----------
    const crewOf = (gid) => SO.membersOf(gid).filter((u) => (HN.rg26 && HN.rg26.isPilot && HN.rg26.isPilot(u)) || (root.__tbBuild && /^fake/.test(String(u))));
    const isCrew = (gid, u) => crewOf(gid).includes(u); const id = (u) => (u === 'me' ? Net.me : u);
    const nameOf = (u) => String(Net.name(u) || 'you').replace(/\s*\(you\)$/, ''); const pick = (a, r) => a[Math.floor(r() * a.length) % a.length];
    const say = (u, t, r) => { try { return B.voiceFor(u, t, r).slice(0, 220); } catch (e) { return t; } };
    const stick = (k, f) => (HN.mind27 ? HN.mind27._.stick(k, f) : f()); const facts = (gid) => (HN.mind27 ? HN.mind27.facts(gid) : {});
    const talk = (gid, a, b) => SO.G.chat.flatMap((c) => (c.msgs || []).filter((m) => m && m.g === gid && !m.s && !m.h && typeof m.t === 'string' && m.ts > a && m.ts <= b).map((m) => ({ ...m, uid: c.uid }))).filter((m) => !isCrew(gid, m.uid)).sort((x, y) => x.ts - y.ts);
    const cast = (gid, n, r) => { const c = crewOf(gid).slice().sort((a, b) => h32(a + gid) - h32(b + gid)); const o = []; while (c.length && o.length < n) o.push(c.splice(Math.floor(r() * c.length), 1)[0]); return o; };
    const frontOf = (t) => (/\b(?:fleet|ships?|space)\b/i.test(t) ? 'fleet' : /\b(?:ground|characters?|troops?)\b/i.test(t) ? 'ground' : '');

    // ---------- 3. the end of a raid ----------
    // What beats each front, from its own rules.
    const HOW = { g_gideon: { ground: ['drop the Dark Troopers as they march in, then stun Gideon once he is under half. he hits twice as hard there', 'save your ultimates for when Gideon is under half health'], fleet: ['clear every TIE first, the cruiser takes half damage while one is flying', 'hit right after the TIEs are gone, it launches a new one every 3 turns'] },
      g_thrawn: { ground: ["Thrawn stuns your fastest card every 3 turns, so don't let that be your healer", 'keep the Death Troopers thin, a new one comes every 2 turns'], fleet: ['get the Defenders down to one, then everything on the Chimaera', 'heal before every third turn, the Chimaera hits the whole fleet'] } };
    const raidEnd = () => (on() && HN.turns28.raidOn() ? HN.turns28.ends() : 0);
    const slots = (gid, E) => { const r = rng(h32(`${gid}:${E}:end`)); return [29, 8, 2.5].map((h) => E - h * HR + (r() - 0.5) * 40 * MIN); };
    // Who takes what in the first talk: settled by the raid and the pilot, so every member sees the same split.
    const split = (gid, E) => { const r = rng(h32(`${gid}:${E}:split`)); const c = cast(gid, 6, r); return c.map((u, i) => ({ u, f: i % 2 ? 'fleet' : 'ground', n: 1 + Math.floor(r() * 3), at: slots(gid, E)[0] + (4 + i * 3) * MIN })); };
    const raidTalk = (gid, push) => { const E = raidEnd(); if (!E) return; const now = Date.now(); const S3 = slots(gid, E); if (now < S3[0] || now > E + 12 * HR) return; const P = split(gid, E); if (P.length < 2) return; const g = SO.graidNow(); const H = HOW[g && g.id] || HOW.g_gideon;
      S3.forEach((t0, i) => { if (now < t0) { push(null, '', t0); return; } const f = stick(`re:${gid}:${E}:${i}`, () => { const x = facts(gid).raid; const T = (() => { try { return HN.graidTotals(gid); } catch (e) { return null; } })(); const top = T ? [...(T.ground.rows || []), ...(T.fleet.rows || [])].filter((q) => q.dmg > 0 && !isCrew(gid, id(q.uid))).sort((a, b) => b.dmg - a.dmg)[0] : null; return x ? { g: x.g, s: x.s, gb: x.gb, sb: /^the /i.test(x.sb) ? x.sb : `the ${x.sb}`, w: x.weak, top: top ? id(top.uid) : '' } : null; }); if (!f) return;
        const r = rng(h32(`${gid}:${E}:${i}:t`)); const lead = P[0].u; const done = !f.g && !f.s; const line = (u, t, m) => push(u, say(u, t, r), t0 + m * MIN); const left = Math.round((E - t0) / HR); const state = [f.g ? `${f.gb} is at ${f.g}%` : `${f.gb} is down`, f.s ? `${f.sb} is at ${f.s}%` : `${f.sb} is down`].join(', ');
        if (done) { if (i) return; line(lead, 'both fronts are down. rewards are safe, nice work everyone', 0); line(P[1].u, pick(['we cooked that one', 'easiest raid in weeks', 'good runs all round'], r), 3); return; }
        const open = (x) => (x === 'fleet' ? f.s : f.g) > 0; const fr = (p) => (open(p.f) ? p.f : p.f === 'fleet' ? 'ground' : 'fleet'); const boss = (x) => (x === 'fleet' ? f.sb : f.gb);
        if (i === 0) { line(lead, `${state}, ${left} hours left. who still has runs?`, 0); P.slice(1, 4).forEach((p, k) => line(p.u, pick([`${p.n} left, taking ${fr(p)}`, `got ${p.n}, ${fr(p)} for me`, `${p.n} run${p.n === 1 ? '' : 's'} on ${fr(p)} coming up`], r), 4 + k * 3));
          const q = P[4] || P[1]; line(q.u, `what's working on ${boss(f.w)}?`, 14); const a = P[5] || P[2] || P[0]; line(a.u, pick(H[f.w], r), 17); const G = P.filter((p) => fr(p) === 'ground').map((p) => nameOf(p.u)); const F = P.filter((p) => fr(p) === 'fleet').map((p) => nameOf(p.u));
          const two = (x) => x.slice(0, 2).sort((a) => (a === nameOf(lead) ? -1 : 1)).map((n) => (n === nameOf(lead) ? 'me' : n)).join(' and '); line(lead, [G.length ? `${two(G)} on ground` : '', F.length ? `${two(F)} on fleet` : ''].filter(Boolean).join(', ') + ". let's finish it tonight", 22);
          if (f.top) line(P[1].u, `${nameOf(f.top)}, which front are you hitting?`, 26);
          // You answered: somebody moves over to the other front, or takes what you said.
          const ans = f.top ? talk(gid, t0 + 26 * MIN, t0 + 6 * HR).find((m) => m.uid === f.top && (frontOf(m.t) || /\b(?:done|no runs|out of|used)\b/i.test(m.t))) : null; if (ans) { const x = frontOf(ans.t); const mv = P.slice(1).find((p) => fr(p) === x) || P[2] || P[0]; const u = mv.u; const o = x === 'fleet' ? 'ground' : 'fleet'; push(u, say(u, !x ? "no worries, you've done plenty. we'll finish it" : open(o) ? `ok you've got ${x}, I'll move to ${o} so both get hit` : `same, doubling up on ${x} with you`, r), ans.ts + 50000 + r() * 60000); } }
        if (i === 1) { line(P[2] ? P[2].u : lead, `${state}. ${left} hours to go`, 0); line(P[3] ? P[3].u : lead, pick(H[open(P[3] ? P[3].f : 'ground') ? fr(P[3] || P[0]) : f.w], r), 5); if (f.top) line(P[1].u, pick([`${nameOf(f.top)}'s runs are doing most of the work, thank you`, `copying ${nameOf(f.top)}'s squad for my last run`], r), 9); line(lead, `${f.w} needs the most. put your last runs there`, 12); }
        if (i === 2) { const m = Math.min(f.g || 101, f.s || 101); line(lead, m < 20 ? `last ${left} hours and ${f.g && f.g === m ? f.gb : f.sb} only has ${m}% left. we can get this` : `last ${left} hours. use every run you have, each one still counts for rewards`, 0); line(P[1].u, pick(['used mine, all on ' + f.w, 'going in now', 'one left, sending it'], r), 4); } }); };
    // Pilots who said they'd go really do go: one good run's worth of damage each, on the front they named.
    const rb0 = HN.rallyBoost; HN.rallyBoost = (uid, gid, gr) => { const x = rb0 ? rb0(uid, gid, gr) || gr : gr; try { const E = raidEnd(); if (!E || !x) return x; const g = SO.graidNow(); if (!g || x.b !== g.id || Date.now() < slots(gid, E)[0]) return x; const p = split(gid, E).find((q) => q.u === uid); if (!p || Date.now() < p.at + 20 * MIN) return x; const pool = HN.gpool ? HN.gpool(p.f, gid) : 0; const add = Math.round(pool * 0.004 * p.n); const o = { ...x }; if (p.f === 'fleet') o.f = (o.f | 0) + add; else o.d = (o.d | 0) + add; return o; } catch (e) { return x; } };

    // ---------- 4. following someone who is doing well ----------
    // Leaders and elders, this week's top three in the challenge or the raid, and the two best ranked members.
    const proven = (uid, gid) => { if (isCrew(gid, uid)) return false; if (['leader', 'co', 'elder'].includes(SO.roleOf(uid, gid))) return true; const f = facts(gid); if (f.ch && f.ch.top && f.ch.top.slice(0, 3).includes(uid)) return true; const mem = SO.membersOf(gid).map(id); const best = (v) => mem.map((u) => [u, v(u)]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => x[0]); if (best((u) => SO.weekPoints(u) | 0).includes(uid)) return true; try { const T = HN.graidTotals(gid); const o = {}; for (const k of ['ground', 'fleet']) (T[k].rows || []).forEach((x) => { o[id(x.uid)] = (o[id(x.uid)] || 0) + x.dmg; }); if (best((u) => o[u] || 0).includes(uid)) return true; } catch (e) { /* no raid on */ } return best((u) => (SO.prof(u) || {}).rating | 0).slice(0, 2).includes(uid); };
    // A card is known by its full name, or by any word in it that no other card has ("windu", "ahsoka").
    const NAMES = []; { const L = D.UNITS.filter((u) => !u.boss && !u.raid && u.rarity !== 'secret' && !u.exclusive && !/^(?:sd_|pf25_|dr_|rb_|hn_)/.test(u.id)); const n = {}; const w = (u) => u.name.toLowerCase().replace(/[^a-z0-9' -]/g, ' ').split(/[\s]+/).filter((x) => x.length > 3); L.forEach((u) => new Set(w(u)).forEach((x) => { n[x] = (n[x] || 0) + 1; })); const NO = /^(?:echo|tech|hunter|sister|brother|solo|master|grand|moff|admiral|captain|count|emperor|second|fifth|third|seventh|eighth|slave|advanced|class|wing|bomber|fighter|medic|rebel|soldier|warrior|raider|assassin|acolyte|scout|battle|super|crest|one)$/; L.forEach((u) => { NAMES.push([u, u.name.toLowerCase()]); w(u).forEach((x) => { if (n[x] === 1 && !NO.test(x)) NAMES.push([u, x]); }); }); NAMES.sort((a, b) => b[1].length - a[1].length); }
    const cardsIn = (t) => { let s = ` ${String(t).toLowerCase().replace(/[^a-z0-9' -]/g, ' ')} `; const o = []; for (const [u, n] of NAMES) { const i = s.indexOf(` ${n} `); if (i < 0 || o.length > 4) continue; if (!o.some((x) => x[0] === u)) o.push([u, i]); s = s.split(` ${n} `).join(` ${'_'.repeat(n.length)} `); } return o.sort((a, b) => a[1] - b[1]).map((x) => x[0]); };
    const call = (gid, m) => { const k = HN.focus27.read(gid, m.t); if (k) return { k: k.k, x: k }; const s = HN.tac27.read(m.t); if (s.length && /\b(?:let'?s|we should|everyone|everybody|y'?all|guys|try|use|focus)\b/i.test(m.t)) return { k: 'tac', s }; return null; };
    const follow = (gid, push) => { const now = Date.now(); const L = talk(gid, now - 26 * HR, now).filter((m) => !m.a && !m.p && !m.rc); let n = 0; let last = 0;
      for (const m of L) { if (n > 2 || m.ts - last < 20 * MIN) continue; const key = `fw:${m.uid}:${m.ts}`; const c = stick(key, () => { const x = call(gid, m); return x && proven(m.uid, gid) ? { k: x.k, s: x.s || [] } : 0; }); if (!c) continue; n += 1; last = m.ts; const r = rng(h32(key)); const [a, b, d] = cast(gid, 3, r); if (!a) return; const who = nameOf(m.uid); const f = facts(gid); const what = c.k === 'raid' ? 'the raid' : c.k === 'ch' && f.ch ? f.ch.n : c.k === 'ev' ? 'the event' : 'that'; const line = (u, t, at) => u && push(u, say(u, t, r), at);
        const t1 = m.ts + (45 + r() * 50) * 1000; line(a, pick(c.k === 'tac' ? [`worth trying. who do you open with, ${who}?`, `ok ${who}, what's the rest of your squad?`] : [`you're doing well this week so I'm following you, ${who}. what squad are you running?`, `in, ${who}. who are you using for ${what}?`, `ok switching to ${what}. any cards I should bring, ${who}?`], r), t1);
        const A = L.find((q) => q.uid === m.uid && q.ts > m.ts && q.ts < m.ts + 50 * MIN && (cardsIn(q.t).length || HN.tac27.read(q.t).length || /\b(?:healer|tank|attacker|stun|taunt)s?\b/i.test(q.t))); const C = A ? cardsIn(A.t).slice(0, 2).map((u) => u.name) : []; const two = C.join(' and ');
        if (A) { line(a, two ? pick([`${two}, got it. building that now`, `ok putting ${two} in`], r) : pick(['got it, changing my squad', 'makes sense, swapping now'], r), A.ts + (35 + r() * 40) * 1000); const tank = /tank|taunt/i.test(A.t); if (b) line(b, two ? pick([`I don't have all of those, ${tank ? 'any tank' : 'what else'} works instead?`, `do you put ${C[0]} first or last?`], r) : 'same, trying it too', A.ts + (110 + r() * 70) * 1000); }
        const t2 = (A ? A.ts : m.ts) + (38 + r() * 40) * MIN; line(d || b || a, two ? pick([`ran ${C[0]} like ${who} said. three wins in a row`, `${who}'s squad works, finishing with way more health left`], r) : pick([`${who} was right, ${what === 'that' ? 'it works' : `${what} is going well`}. keep at it`, `did a few runs on what ${who} said, scores are up`], r), t2);
        if (f.ch && c.k === 'ch') line(b || a, `${f.ch.place ? `we're at place ${f.ch.place} now` : 'points are coming in'}. I'll keep going tonight`, t2 + (40 + r() * 60) * MIN); } };
    // What a member who is doing well asked for is put with the guild's calls by the first leader or elder online, so the crew's scores follow it.
    let busy = false; const tried = new Set(); const adopt = async () => { const gid = SO.myGuildId(); if (busy || !on() || !gid || /^npc_/.test(gid) || !Net.ready || !crewOf(gid).length || !HN.g28.canFocus(gid)) return null; const now = Date.now(); const g = SO.gmap.get(gid) || {}; const cur = (Array.isArray(g.fo) ? g.fo : []).filter((y) => y && now - y.t < 9 * 864e5); const day = (t) => Math.floor((t - 6 * HR) / 864e5); const add = [];
      for (const m of talk(gid, now - 2 * 864e5, now)) { if (m.a || m.p || m.rc || tried.has(m.ts) || cur.some((y) => Math.abs(y.t - m.ts) < 60000)) continue; const c = call(gid, m); if (!c || !proven(m.uid, gid)) continue; const all = cur.concat(add); if (c.k === 'tac') { if (all.filter((y) => y.k === 'tac' && day(y.t) === day(m.ts)).length < 3) add.push({ k: 'tac', s: c.s, t: m.ts }); } else if (all.filter((y) => y.k === c.k && day(y.t) === day(m.ts)).length < 2) { const x = { ...c.x, t: m.ts }; if (c.k === 'raid') { const q = SO.graidNow(); x.r = q ? q.id : ''; } add.push(x); } }
      if (!add.length) return null; busy = true; add.forEach((x) => tried.add(x.t)); try { return (await SO.writeGuild(gid, { fo: cur.concat(add).slice(-30) })) ? add : null; } catch (e) { return null; } finally { busy = false; } };
    (root.Perf && root.Perf.idle ? root.Perf.idle.bind(root.Perf) : setInterval)(() => { if (!document.hidden) adopt(); }, 5 * MIN);

    // ---------- into the chat ----------
    if (HN.rg26 && HN.rg26.chat) { const base = HN.rg26.chat; let t = 0; HN.rg26.chat = (gid) => { const out = base(gid) || []; if (!on() || !crewOf(gid).length) return out; const now = Date.now(); let next = 0; const more = []; const push = (uid, s, ts) => { if (ts <= now) { if (uid && s) more.push({ g: gid, uid, t: s, ts: Math.round(ts) }); } else if (!next || ts < next) next = ts; };
      try { raidTalk(gid, push); } catch (e) { /* the chat goes on */ } try { follow(gid, push); } catch (e) { /* the chat goes on */ } if (next && next - now < 4 * MIN) { clearTimeout(t); t = setTimeout(() => { if (SO.gtabNow && SO.gtabNow() === 'chat' && root.UI.App.current === 'holonet') SO.rerender(); }, next - now + 300); } return out.concat(more); }; }
    HN.pilot28 = { on, main: (uid, rating, kind) => main(uid, rating == null ? ((HN.botProfile && HN.botProfile(uid)) || {}).rating || 1200 : rating, kind), fit, most, proven, follow, raidTalk, adopt, slots, split, cardsIn, call, iq: (r) => ({ bronze: 0.35, silver: 0.5, gold: 0.65, kyber: 0.8, legend: 0.92 }[tier(r)] || 1) };
  }
  if (root.HN && root.HN.VIEWS) boot(); else root.addEventListener('hn-ready', boot, { once: true });
})(typeof window !== 'undefined' ? window : globalThis);

// Owner tool for balance proposals: runs many headless battles for one card and every other card
// of its kind and rarity, with Battle Doctrines on, and prints how they compare. Not loaded by the game.
//   node scripts/balance.js <unit id> [battles=200] [patch.js]
// patch.js (optional) changes GameData for the proposal, e.g.
//   module.exports = (D) => { D.UNIT_MAP.bendu.abilities[1].effects[0].mult = 2.4; };
// It prints the card's numbers before and after the patch, next to its peers, so a change can be
// judged against the whole class: win rate, damage per battle, ultimates per battle and survival.
const path = require('path');
const ROOT = path.join(__dirname, '..');
globalThis.window = globalThis;
globalThis.Update24 = { on: () => true };
globalThis.Update21 = { on: () => true };
require(path.join(ROOT, 'js/data.js'));
for (const f of ['js/doctrines24.js', 'js/extras.js', 'js/crossover23.js']) { try { require(path.join(ROOT, f)); } catch (e) { /* browser-only parts are skipped */ } }
require(path.join(ROOT, 'js/battle.js'));
const D = globalThis.GameData;
const { Battle } = globalThis;

const [id, nArg, patch] = process.argv.slice(2);
const N = Number(nArg) || 200;
if (!id || !D.UNIT_MAP[id]) { console.error('Unknown unit id. Usage: node scripts/balance.js <unit id> [battles] [patch.js]'); process.exit(1); }
const me = D.UNIT_MAP[id];
const pool = D.UNITS.filter((u) => u.kind === me.kind && !u.boss && !u.minion && !u.pf25 && !/^(sd|hv|gr|hn|raid)_/.test(u.id));
const peers = pool.filter((u) => u.rarity === me.rarity);
const LV = D.MAX_LEVEL;
const ST = D.MAX_STARS;

function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function pick(r, list, n, not) { const out = []; let guard = 0; while (out.length < n && guard++ < 500) { const u = list[Math.floor(r() * list.length)]; if (!out.includes(u.id) && !not.includes(u.id)) out.push(u.id); } return out; }

// The same seeds for every card, so each one faces the same squads and enemies.
function trial(unitId) {
  let wins = 0, dmg = 0, ults = 0, alive = 0;
  for (let i = 0; i < N; i++) {
    const r = rng(1000 + i * 7919);
    const mates = pick(r, pool, 4, [unitId]);
    const foes = pick(r, pool, 5, []);
    const ent = (x) => ({ id: x, level: LV, stars: ST });
    const b = new Battle([unitId, ...mates].map(ent), foes.map(ent), r, { planet: 'tatooine' });
    const hero = b.units.find((u) => u.side === 'player' && u.id === unitId);
    let lastUlt = 0, turns = 0;
    while (!b.winner() && turns++ < 1000) {
      b.tickHazard();
      if (b.winner()) break;
      const actor = b.advance();
      const { skipped } = b.beginTurn(actor);
      if (!skipped && !b.winner()) {
        const before = actor === hero ? b.units.filter((u) => u.side === 'enemy').reduce((a, u) => a + Math.max(0, u.hp), 0) : 0;
        const { abilityIndex, targetUid } = b.chooseAction(actor);
        const ab = actor.abilities[abilityIndex];
        b.act(actor, abilityIndex, targetUid);
        if (actor === hero) {
          dmg += before - b.units.filter((u) => u.side === 'enemy').reduce((a, u) => a + Math.max(0, u.hp), 0);
          if (ab && (ab.ult || ab.ultimate || abilityIndex === actor.abilities.length - 1 && ab.cd >= 4)) ults++;
        }
      }
    }
    if (b.winner() === 'player') wins++;
    if (hero.alive) alive++;
    void lastUlt;
  }
  return { win: wins / N, dmg: Math.round(dmg / N), ults: +(ults / N).toFixed(2), alive: alive / N };
}

const fmt = (x) => `${(x.win * 100).toFixed(0)}% win · ${x.dmg.toLocaleString('en-US')} dmg · ${x.ults} ults · ${(x.alive * 100).toFixed(0)}% alive`;
const out = { card: id, kind: me.kind, rarity: me.rarity, battles: N, level: LV, stars: ST, doctrines: !!(globalThis.Doctrines && globalThis.Doctrines.on()) };
out.before = trial(id);
if (patch) { require(path.resolve(patch))(D); out.after = trial(id); }
const rows = peers.filter((u) => u.id !== id).map((u) => ({ id: u.id, ...trial(u.id) })).sort((a, b) => b.win - a.win);
out.peers = rows;
const avg = (k) => rows.length ? rows.reduce((a, r) => a + r[k], 0) / rows.length : 0;
out.peerAverage = { win: +avg('win').toFixed(3), dmg: Math.round(avg('dmg')), ults: +avg('ults').toFixed(2), alive: +avg('alive').toFixed(3) };
out.summary = [`${id} before: ${fmt(out.before)}`].concat(out.after ? [`${id} after:  ${fmt(out.after)}`] : []).concat([`peer average (${rows.length} ${me.rarity} ${me.kind}s): ${fmt(out.peerAverage)}`]);
console.log(JSON.stringify(out, null, 1));

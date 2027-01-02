// Donations: thousands of random days with dropped connections, closed games and restored saves. No credit may ever be made or lost.
const path = require('path'); require(path.join(__dirname, '../js/gifts28.js')); const { core, KEEP, DAYMAX, DAYN } = globalThis.Gifts28; const assert = require('assert');
let T = Date.UTC(2027, 1, 1); const R = (() => { let s = 7; return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; })(); const real = Math.random; Math.random = R;
const DB = new Map(); const DL = new Map(); let drop = 0; const err = (c) => Object.assign(new Error(c), { code: c });
const net = (me) => ({ ready: () => true, me: () => me,
  list: async (side, open, n) => [...DB.values()].filter((g) => g[side] === me && (!open || g.st === 'open')).sort((a, b) => (a.id < b.id ? -1 : 1)).slice(0, n).map((g) => ({ ...g })),
  day: async () => DL.get(me) || null,
  send: async (id, to, amt) => { const k = Math.floor((T - 216e5) / 864e5); const c = DL.get(me); const n = c && c.d === k ? c.n + 1 : 1; const sum = (c && c.d === k ? c.sum : 0) + amt; const d = R(); if (d < drop / 2) throw err('unavailable'); if (n > DAYN || sum > DAYMAX) throw err('permission-denied'); DB.set(id, { id, from: me, to, amt, st: 'open', t: T, e: 0 }); DL.set(me, { d: k, n, sum, id }); if (d < drop) throw err('unavailable'); },
  close: async (id, st) => { const g = DB.get(id); const d = R(); if (d < drop / 2) throw err('unavailable'); if (!g || g.st !== 'open' || (st === 'got' ? g.to !== me || T >= g.t + KEEP : g.from !== me || T < g.t + KEEP)) throw err('permission-denied'); g.st = st; g.e = T; if (d < drop) throw err('unavailable'); } });
const mk = (u, cr) => { const pl = { state: { credits: cr, account: { level: 40 } }, save() { if (pl.state.credits > 1e7) throw new Error('spilled into the overflow bank'); } }; return { u, pl, c: core({ net: () => net(u), player: () => pl, cap: () => 1e7, now: () => T, up: async () => {} }) }; };
(async () => {
  const X = ['a', 'b', 'c'].map((u, i) => mk(u, [9.5e6, 4e6, 6e6][i])); const start = X.reduce((a, x) => a + x.pl.state.credits, 0); drop = 0.25; let sent = 0, got = 0, back = 0;
  for (let k = 0; k < 6000; k++) { T += Math.floor(R() * 9 * 36e5); const x = X[Math.floor(R() * 3)]; const o = X.filter((y) => y !== x)[R() < 0.5 ? 0 : 1]; const q = R();
    if (q < 0.45) { if (await x.c.send(o.u, 1000 + R() * 4e6) === 'ok') sent++; } else if (q < 0.8) { await x.c.look(true); for (const g of x.c.W.in.slice(0, 2)) if (await x.c.collect(g.id) === 'ok') got++; } else back += (await x.c.look('all')).filter((y) => y.k === 'back').length;
    for (const y of X) assert(y.pl.state.credits >= 0); }
  drop = 0; // everything settles; what is still in the air counts too
  for (let k = 0; k < 40; k++) { T += 12 * 36e5; for (const x of X) { x.pl.state.credits >= 0; await x.c.look('all'); } }
  const inAir = [...DB.values()].filter((g) => g.st === 'open').reduce((a, g) => a + g.amt, 0); const owed = X.reduce((a, x) => a + [...DB.values()].filter((g) => +g.id.slice(0, 13) < x.c.S().f && ((g.st === 'got' && g.to === x.u && !x.c.S().i[g.id]) || (g.st === 'back' && g.from === x.u && !x.c.S().b[g.id]))).reduce((p, g) => p + g.amt, 0) + Object.values(x.c.S().p).reduce((p, g) => p + g.a, 0), 0); const end = X.reduce((a, x) => a + x.pl.state.credits, 0) + inAir + owed;
  assert(Math.abs(end - start) < 1, `credits moved by ${end - start}`); assert(sent > 100 && got > 100 && back > 5, [sent, got, back].join());
  // A save put back from before: what was collected is paid again, what was given is taken again, once.
  DB.clear(); DL.clear(); const a = mk('a', 5e6), b = mk('b', 1e6); await a.c.look('all'); const oldA = JSON.stringify(a.pl.state), oldB = JSON.stringify(b.pl.state); T += 1e3; assert.equal(await a.c.send('b', 2e6), 'ok'); await b.c.look(true); assert.equal(await b.c.collect(b.c.W.in[0].id), 'ok'); assert.equal(b.pl.state.credits, 3e6);
  a.pl.state = JSON.parse(oldA); b.pl.state = JSON.parse(oldB); for (let k = 0; k < 3; k++) { await a.c.look('all'); await b.c.look('all'); } assert.equal(a.pl.state.credits, 3e6); assert.equal(b.pl.state.credits, 3e6);
  T += 1e3; assert.equal(await a.c.send('b', 2.5e6), 'ok'); assert.equal(await a.c.send('b', 600000), 'amount'); assert.equal(await a.c.send('b', 1000), 'ok'); assert.equal(await a.c.send('b', 1000), 'count'); // 3 a day
  const f = mk('b', 1e7 - 10); f.pl.state.don28 = b.pl.state.don28; await f.c.look(true); assert.equal(await f.c.collect(f.c.W.in[0].id), 'full');
  const lo = mk('c', 5e6); lo.pl.state.account.level = 29; assert.equal(await lo.c.send('a', 5000), 'level');
  Math.random = real; console.log(`donations: ${sent} sent, ${got} collected, ${back} came home, 1 in 4 connections dropped, no credit made or lost`);
})().catch((e) => { console.log('FAIL', e.message); process.exit(1); });

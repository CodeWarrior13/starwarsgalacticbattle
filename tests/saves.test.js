// Nobody loses their game: the real save, cloud and daily copy code, run against a pretend server with pretend devices.
// Runs with every npm test, so it is checked before every update.   node tests/saves.test.js
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const src = (f) => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8');
const ACCOUNT = src('account.js'); const BACKUP = src('backup27.js');
const OWNER = 'M8I8PJMG2uNFh6EKzANDCgfwE053';
const KEY = 'swcg-save-v1';
let clock = Date.UTC(2027, 0, 2, 12);

// The server: documents by path, transactions, and the rules that matter here.
const server = (db = new Map()) => {
  let down = false;
  const net = () => { if (down) throw new Error('offline'); };
  const snap = (p) => ({ id: p.split('/').pop(), exists: db.has(p), data: () => JSON.parse(JSON.stringify(db.get(p))) });
  const write = (p, d) => {
    if (/^backups\//.test(p) && db.has(p)) { const o = db.get(p); if (d.lvl < o.lvl || d.cards < o.cards - 3) { const e = new Error('no'); e.code = 'permission-denied'; throw e; } }
    if (/^accounts\//.test(p) && db.has(p) && db.get(p).lvl > d.lvl + 1 && !d.down) { const e = new Error('no'); e.code = 'permission-denied'; throw e; }
    db.set(p, JSON.parse(JSON.stringify(d)));
  };
  const doc = (p) => ({ p, get: async () => { net(); return snap(p); }, set: async (d) => { net(); write(p, d); }, delete: async () => { net(); db.delete(p); } });
  return {
    db, offline: (v) => { down = v; },
    for: (uid) => ({
      auth: { currentUser: { uid, isAnonymous: false } }, authKnown: () => true, signedIn: async () => {}, firebase: { firestore: { FieldValue: { serverTimestamp: () => clock } } },
      fs: { doc, collection: (c) => ({ get: async () => { net(); return { docs: [...db.keys()].filter((k) => k.startsWith(`${c}/`)).map(snap) }; } }), runTransaction: async (f) => { net(); const w = []; const r = await f({ get: async (x) => snap(x.p), set: (x, d) => w.push([x.p, d]) }); net(); for (const [p, d] of w) write(p, d); return r; } },
    }),
  };
};

// A device: its own storage, the game's save in it, and somebody who answers the "which one do you want to keep?" question.
const device = (sv, uid, answer) => {
  const store = {}; const asked = []; const reloads = [];
  const localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  class D extends Date { constructor(...a) { if (a.length) super(...a); else super(clock); } static now() { return clock; } }
  const w = { __hnFb: sv.for(uid), addEventListener() {}, Player: { state: { account: { level: 1 } }, save() {} }, Changelog: { latest: 'test' } };
  w.window = w;
  w.UI = { esc: String, fmt: String, toast() {}, App: { battleActive: false }, openModal: (html) => { asked.push(html); const h = []; const root = { addEventListener: (t, f) => h.push(f), querySelectorAll: () => [], querySelector: () => ({}) }; setTimeout(() => { const hit = (sel, pick) => ({ target: { closest: (s) => (s === sel ? { dataset: { pick } } : null) } }); if (answer) h.forEach((f) => f(hit('[data-pick]', answer))); h.forEach((f) => f(hit('[data-ok]'))); }, 0); return { root, close() {} }; } };
  const document = { readyState: 'loading', addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, createElement: () => ({}), head: { appendChild() {} }, visibilityState: 'visible' };
  const location = { reload: () => reloads.push(store[KEY]) };
  const run = (code) => new Function('window', 'localStorage', 'document', 'location', 'Date', 'setTimeout', 'clearTimeout', 'navigator', code)(w, localStorage, document, location, D, (f, ms) => (ms < 50 ? setTimeout(f, 0) : 0), () => {}, {});
  run(ACCOUNT); run(BACKUP);
  store['swcg-acct'] = JSON.stringify({ uid, rev: 0 });
  const play = (lvl, cards, extra) => { store[KEY] = JSON.stringify({ account: { level: lvl }, units: Object.fromEntries(Array.from({ length: cards }, (_, i) => [`c${i}`, { level: lvl }])), credits: 1000, ...extra }); w.Player.state.account.level = lvl; store['swcg-acct-dirty'] = '1'; };
  return { w, store, asked, reloads, play, A: w.Account, B: w.Backup27, F: w.__hnFb, has: () => { const s = JSON.parse(store[KEY]); return [s.account.level, Object.keys(s.units).length]; } };
};
const settle = () => new Promise((r) => setTimeout(r, 8));
const cloud = (sv, uid) => { const s = JSON.parse(sv.db.get(`accounts/${uid}`).save); return [s.account.level, Object.keys(s.units).length]; };
const copies = (sv, uid) => [...sv.db.keys()].filter((k) => k.startsWith(`backups/${uid}/`)).sort();

let n = 0;
const test = async (name, f) => { await f(); n += 1; console.log(`ok - ${name}`); };
(async () => {
  await test('Playing saves to the cloud, and a daily copy is made right after', async () => {
    const sv = server(); const a = device(sv, 'amy'); a.play(30, 80); assert.strictEqual(await a.A.upload(), true); await settle();
    assert.deepStrictEqual(cloud(sv, 'amy'), [30, 80]); assert.strictEqual(copies(sv, 'amy').length, 1); assert.strictEqual(a.store['swcg-acct-dirty'], undefined);
  });
  await test('An old, smaller save never replaces the cloud without asking, and "keep the saved account" brings everything back', async () => {
    const sv = server(); const a = device(sv, 'amy'); a.play(30, 80); await a.A.upload(); await settle();
    const b = device(sv, 'amy', 'cloud'); b.play(4, 9); assert.strictEqual(await b.A.upload(), false);
    assert.strictEqual(b.asked.length, 1, 'it asked'); assert.deepStrictEqual(cloud(sv, 'amy'), [30, 80]); assert.deepStrictEqual(b.has(), [30, 80]);
  });
  await test('The same level with many cards missing (an old version of the game) asks too', async () => {
    const sv = server(); const a = device(sv, 'amy'); a.play(30, 80); await a.A.upload(); await settle();
    a.play(30, 60); assert.strictEqual(await a.A.upload(), false); assert.strictEqual(a.asked.length, 1); assert.deepStrictEqual(cloud(sv, 'amy'), [30, 80]);
  });
  await test('Losing a card or two in a trade saves normally', async () => {
    const sv = server(); const a = device(sv, 'amy'); a.play(30, 80); await a.A.upload(); a.play(30, 78); assert.strictEqual(await a.A.upload(), true); assert.strictEqual(a.asked.length, 0); assert.deepStrictEqual(cloud(sv, 'amy'), [30, 78]);
  });
  await test('A second device picks up the newest save when it opens', async () => {
    const sv = server(); const a = device(sv, 'amy'); a.play(30, 80); await a.A.upload(); const b = device(sv, 'amy'); b.play(20, 50); delete b.store['swcg-acct-dirty']; await b.A.check(); assert.deepStrictEqual(b.has(), [30, 80]); assert.strictEqual(b.reloads.length, 1);
  });
  await test('Opening the game on a device that is ahead never pulls an older cloud save over it silently', async () => {
    const sv = server(); const a = device(sv, 'amy'); a.play(20, 50); await a.A.upload(); const b = device(sv, 'amy'); b.play(31, 82); delete b.store['swcg-acct-dirty']; await b.A.check(); await settle();
    assert.strictEqual(b.asked.length, 1); assert.deepStrictEqual(b.has(), [31, 82]); assert.deepStrictEqual(cloud(sv, 'amy'), [31, 82]);
  });
  await test('No connection: nothing is lost, and it saves as soon as it is back', async () => {
    const sv = server(); const a = device(sv, 'amy'); a.play(30, 80); await a.A.upload(); a.play(31, 81); sv.offline(true); assert.strictEqual(await a.A.upload(), false); assert.deepStrictEqual(a.has(), [31, 81]); assert.strictEqual(a.store['swcg-acct-dirty'], '1');
    sv.offline(false); assert.strictEqual(await a.A.upload(), true); assert.deepStrictEqual(cloud(sv, 'amy'), [31, 81]);
  });
  await test('The New Year event is part of the save: points, stops, lanterns and prizes all come back', async () => {
    const sv = server(); const ny = { pts: 12345, buy: [1, 2, 3, 4, 5, 6, 7], st: [1, 1, 1], lan: [1, 1, 0, 0, 0, 0, 0], own: { 'sk:padme': 1 } }; const a = device(sv, 'amy'); a.play(30, 80, { ny27: ny }); await a.A.upload();
    const b = device(sv, 'amy', 'cloud'); b.play(1, 3); await b.A.upload(); assert.deepStrictEqual(JSON.parse(b.store[KEY]).ny27, ny);
  });
  await test('Even if somebody picks the wrong save, earlier days are kept and the owner can put one back (and undo that)', async () => {
    const sv = server(); const a = device(sv, 'amy'); a.play(30, 80); await a.A.upload(); await settle(); clock += 864e5;
    const b = device(sv, 'amy', 'device'); b.play(3, 5); await b.A.upload(); await settle(); assert.deepStrictEqual(cloud(sv, 'amy'), [3, 5]); assert.strictEqual(copies(sv, 'amy').length, 2);
    const o = device(sv, OWNER); const L = await o.B.list(o.F, 'amy'); assert.deepStrictEqual(L.days.map((d) => d.lvl), [3, 30]); await o.B.restore(o.F, 'amy', L.days[1]); assert.deepStrictEqual(cloud(sv, 'amy'), [30, 80]);
    assert.strictEqual(JSON.parse(JSON.parse(o.store['swcg-bk27-undo']).save).account.level, 3); await b.A.check(); await settle(); assert.deepStrictEqual(cloud(sv, 'amy'), [30, 80]);
    await assert.rejects(a.B.restore(a.F, 'amy', L.days[1]), 'players cannot');
  });
  await test('A broken save is never copied over a good copy', async () => {
    const sv = server(); const a = device(sv, 'amy'); const F = a.F; a.play(30, 80); await a.A.upload(); await settle(); const k = copies(sv, 'amy')[0]; const good = sv.db.get(k).save; clock += 2 * 36e5;
    for (const bad of ['', 'null', '{"account":{}}', '{"x":"yyyyyyyyyyyyyyyyyyyyyyyyyy"}', JSON.stringify({ account: { level: 1 }, units: { a: 1 } })]) await a.B.push(F, 'amy', bad); assert.strictEqual(sv.db.get(k).save, good);
  });
  await test('Thirty days of playing keeps about two weeks of copies', async () => {
    const sv = server(); const a = device(sv, 'amy'); for (let i = 0; i < 30; i += 1) { a.play(10 + i, 40 + i); await a.A.upload(); await settle(); clock += 864e5; } const c = copies(sv, 'amy').length; assert.ok(c >= 14 && c <= 16, `kept ${c}`);
  });
  console.log(`\n${n} save checks passed`); process.exit(0);
})().catch((e) => { console.error('SAVE CHECK FAILED\n', e); process.exit(1); });

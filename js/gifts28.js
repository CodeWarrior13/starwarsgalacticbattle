// Donations: give credits to another pilot (docs/gifts28/README.md). Credits only. 3 a day, 5,000,000 a day, both sides with a saved
// account, the giver at level 30 or higher, no take-backs; what isn't collected in 7 days goes home by itself.
// Nothing shows, is sent or is read unless root.__giftNet28 is on (it needs the new Firebase rules).
// The server keeps the record. The save keeps which of those records it has already counted, so a save put back from a backup
// is set straight by itself: a gift you collected is paid again, one you gave is taken again, and never twice.
(function (root) {
  'use strict';
  const MINA = 1000; const DAYMAX = 5e6; const DAYN = 3; const LV = 30; const DAY = 864e5; const KEEP = 7 * DAY; const MARGIN = 5 * 6e4; const START = 10000;
  const dayNo = (t) => Math.floor((t - 216e5) / DAY); // the same Central day the server uses
  const fresh = () => ({ o: {}, i: {}, b: {}, p: {}, c: {}, d: 0, n: 0, sum: 0, at: 0 });

  // ---------- the record ----------
  // The real one is Firestore. root.__giftMock28 (the test game) is a pretend one with the same five calls.
  const fire = () => {
    const ok = () => { const F = root.__hnFb; return F && F.fs && F.auth && F.auth.currentUser && !F.auth.currentUser.isAnonymous ? F : null; }; const P = (x) => `hn/${root.__hnEnv === 'beta' ? 'beta' : 'live'}/${x}`;
    const row = (d) => { const v = d.data(); return { id: d.id, from: v.from, to: v.to, amt: v.amt | 0, st: v.st, t: v.t && v.t.toMillis ? v.t.toMillis() : 0, e: v.e && v.e.toMillis ? v.e.toMillis() : 0 }; };
    return {
      ready: () => !!ok(), me: () => ok().auth.currentUser.uid,
      list: async (side, open, n) => { const F = ok(); let q = F.fs.collection(P('dons')).where(side, '==', F.auth.currentUser.uid); if (open) q = q.where('st', '==', 'open'); return (await q.limit(n).get({ source: 'server' })).docs.map(row); },
      day: async () => { const F = ok(); const d = await F.fs.doc(P(`donl/${F.auth.currentUser.uid}`)).get({ source: 'server' }); return d.exists ? d.data() : null; },
      send: async (id, to, amt) => { const F = ok(); const me = F.auth.currentUser.uid; const now = F.firebase.firestore.FieldValue.serverTimestamp(); const l = F.fs.doc(P(`donl/${me}`));
        await F.fs.runTransaction(async (tx) => { const d = await tx.get(l); const c = d.exists ? d.data() : null; const k = dayNo(Date.now()); const same = c && c.d === k; tx.set(F.fs.doc(P(`dons/${id}`)), { from: me, to, amt, t: now, st: 'open' }); tx.set(l, { d: k, n: (same ? c.n : 0) + 1, sum: (same ? c.sum : 0) + amt, id }); }); },
      close: async (id, st) => { const F = ok(); await F.fs.runTransaction(async (tx) => { const r = F.fs.doc(P(`dons/${id}`)); await tx.get(r); tx.update(r, { st, e: F.firebase.firestore.FieldValue.serverTimestamp() }); }); },
    };
  };

  // ---------- the rules of the vault (no screen in here, so it can be tested on its own) ----------
  function core(env) { // env: { net(), player(), cap(), up(), now() }
    const W = { in: [], out: [], log: null, at: 0, busy: false, err: '' };
    const S = () => { const s = env.player().state; if (!s.don28) s.don28 = fresh(); const d = s.don28; for (const k of ['o', 'i', 'b', 'p', 'c']) if (!d[k]) d[k] = {}; return d; };
    const wallet = () => env.player().state.credits; const room = () => env.cap() - wallet();
    const put = (n) => { env.player().state.credits += n; env.player().save(); }; // callers check room first, so a gift never spills into the overflow bank
    const today = () => { const s = S(); return s.d === dayNo(env.now()) ? { n: s.n, sum: s.sum } : { n: 0, sum: 0 }; };
    const left = () => { const t = today(); return { n: Math.max(0, DAYN - t.n), sum: t.n >= DAYN ? 0 : Math.max(0, DAYMAX - t.sum) }; };
    const most = () => { const l = left(); return Math.max(0, Math.min(l.sum, Math.floor(wallet()))); };
    const newId = () => `${String(9999999999999 - env.now()).padStart(13, '0')}_${Array.from({ length: 8 }, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]).join('')}`;
    const no = (e) => /permission|already|invalid|failed-pre/i.test(String((e && (e.code || e.message)) || ''));
    async function send(to, amt) {
      amt = Math.floor(amt); const s = S();
      if (W.busy) return 'busy'; if (!env.net().ready()) return 'off'; if (env.player().state.account.level < LV) return 'level'; if (!left().n) return 'count'; if (amt < MINA || amt > most()) return 'amount';
      W.busy = true; const id = newId(); const nowT = env.now();
      try {
        // The credits leave first and the save remembers why, so closing the game halfway can neither lose them nor copy them.
        s.p[id] = { a: amt, to, t: nowT }; put(-amt); await env.up();
        try { await env.net().send(id, to, amt); } catch (e) {
          if (no(e)) { const L = await day().catch(() => null); delete s.p[id]; put(amt); await env.up(); return L && (L.n >= DAYN || L.sum + amt > DAYMAX) ? 'count' : 'refused'; }
          return 'wait'; // no answer: settle() looks for it on the record later
        }
        const t = today(); s.d = dayNo(nowT); s.n = t.n + 1; s.sum = t.sum + amt; s.o[id] = amt; delete s.p[id]; env.player().save(); await env.up(); W.log = null; W.out.unshift({ id, from: env.net().me(), to, amt, st: 'open', t: nowT, e: 0 }); return 'ok';
      } finally { W.busy = false; }
    }
    async function day() { const c = await env.net().day(); const s = S(); if (c) { s.d = c.d; s.n = c.n; s.sum = c.sum; } return c && c.d === dayNo(env.now()) ? c : null; }
    async function collect(id) {
      const g = W.in.find((x) => x.id === id); const s = S(); if (!g || W.busy) return 'busy'; if (s.i[id]) return 'done'; if (g.amt > room()) return 'full';
      W.busy = true; try { s.c[id] = g.amt; env.player().save(); try { await env.net().close(id, 'got'); } catch (e) { if (no(e)) { delete s.c[id]; env.player().save(); await look(true); return 'gone'; } return 'wait'; } delete s.c[id]; s.i[id] = g.amt; put(g.amt); W.in = W.in.filter((x) => x.id !== id); await env.up(); return 'ok'; } finally { W.busy = false; }
    }
    // Read what is waiting. Two small reads; the full check runs once a day, or when something was left unfinished.
    async function look(force) {
      if (!env.net().ready() || (!force && env.now() - W.at < 10 * 6e4)) return []; W.at = env.now(); const s = S(); const got = [];
      const [a, b] = await Promise.all([env.net().list('to', true, 100), env.net().list('from', true, 60)]); W.in = a.filter((x) => env.now() - x.t < KEEP && !s.i[x.id]); W.out = b;
      for (const g of b) if (env.now() - g.t > KEEP + MARGIN && g.amt <= room() && !s.b[g.id] && s.o[g.id]) { try { await env.net().close(g.id, 'back'); s.b[g.id] = g.amt; put(g.amt); got.push({ k: 'back', g }); W.out = W.out.filter((x) => x.id !== g.id); } catch (e) { /* next time */ } }
      if (force === 'all' || env.now() - s.at > DAY || Object.keys(s.p).length || Object.keys(s.c).length) got.push(...await settle());
      if (got.length) await env.up(); return got;
    }
    async function history(n = 60) { const [a, b] = await Promise.all([env.net().list('to', false, n), env.net().list('from', false, n)]); W.log = [...a, ...b].sort((x, y) => y.t - x.t); return [a, b]; }
    async function settle() {
      const s = S(); const out = []; let [a, b] = await history(30); const un = (A, B) => [...A.filter((g) => g.st === 'got' && !s.i[g.id]), ...B.filter((g) => !s.o[g.id])].filter((g) => !s.f || +g.id.slice(0, 13) < s.f).length;
      if ((a.length === 30 || b.length === 30) && un(a, b) > 20) [a, b] = await history(200);
      // Only the last month is ever put right: older donations are closed business, and the save forgets them.
      const edge = 9999999999999 - env.now() + 30 * DAY; if (!s.f) s.f = edge; a = a.filter((g) => +g.id.slice(0, 13) < s.f); b = b.filter((g) => +g.id.slice(0, 13) < s.f);
      const seen = new Set(b.map((g) => g.id)); let all = true;
      for (const id of Object.keys(s.p)) { const p = s.p[id]; if (seen.has(id)) { s.o[id] = p.a; delete s.p[id]; out.push({ k: 'sent', g: b.find((g) => g.id === id) }); } else if (env.now() - p.t > MARGIN && p.a <= room()) { delete s.p[id]; put(p.a); out.push({ k: 'refund', g: { id, to: p.to, amt: p.a } }); } else all = false; }
      for (const g of b) if (!s.o[g.id]) { const take = Math.max(0, Math.min(g.amt, Math.floor(wallet()) - START)); s.o[g.id] = g.amt; if (take) put(-take); out.push({ k: 'again', g, take }); }
      for (const g of a) if (g.st === 'got' && !s.i[g.id]) { if (g.amt <= room()) { s.i[g.id] = g.amt; put(g.amt); out.push({ k: 'paid', g }); } else all = false; }
      for (const g of b) if (g.st === 'back' && !s.b[g.id]) { if (g.amt <= room()) { s.b[g.id] = g.amt; put(g.amt); out.push({ k: 'back', g }); } else all = false; }
      for (const id of Object.keys(s.c)) if (!a.some((g) => g.id === id && g.st === 'got' && !s.i[id])) delete s.c[id];
      if (all && !b.some((g) => g.st === 'open' && +g.id.slice(0, 13) >= edge)) { s.f = edge; for (const k of ['o', 'i', 'b']) for (const id of Object.keys(s[k])) if (+id.slice(0, 13) >= edge) delete s[k][id]; }
      await day().catch(() => null); if (all) s.at = env.now(); env.player().save(); return out;
    }
    return { W, S, send, collect, look, history, settle, left, most, room, today };
  }
  root.Gifts28 = { core, MINA, DAYMAX, DAYN, LV, KEEP, dayNo };
  if (typeof document === 'undefined') return;

  // ---------- the screens ----------
  function boot() {
    const HN = root.HN; const UI = root.UI; if (!HN || !HN.VIEWS || !HN.openProfile || !HN.social || !root.Player || !root.Player.state) return false; if (HN.gift28) return true;
    const SO = HN.social; const Net = HN.Net; const { esc, fmt, toast } = UI; const on = () => !!root.__giftNet28; const P = () => root.Player; const fx = (k, o) => { if (root.Aud28) root.Aud28.fx(k, o); else if (root.Sound && k !== 'giftslide') root.Sound.play(k === 'giftsend' || k === 'giftin' ? 'coins' : 'click'); };
    const real = fire(); const net = () => root.__giftMock28 || real; const C = core({ net, player: P, cap: () => (root.V23 && root.V23.CAPS ? root.V23.CAPS.credits : 1e7), now: () => Date.now(), up: async () => { if (!root.__giftMock28 && root.Account && root.Account.upload) { try { await root.Account.upload(); } catch (e) { /* the usual upload tries again */ } } } });
    const coin = () => root.Art.ICONS.credits; const row = (uid) => (uid === Net.me ? null : Net.rows.get(uid)); const has = (uid) => { const m = root.__giftMock28; return m ? m.has(uid) : !!(row(uid) && row(uid).sv); };
    const name = (uid) => (uid === Net.me ? 'You' : Net.name(uid)); const face = (uid) => { try { return HN.avatarFor(uid); } catch (e) { return ''; } };
    const ban = (uid) => { try { const b = SO.bannerForUid(uid); return b ? HN.gban(b, 'hero') : ''; } catch (e) { return ''; } };
    const level = (uid) => (uid === Net.me ? P().state.account.level : (row(uid) || {}).level || (SO.prof ? (SO.prof(uid) || {}).level : 0) || 0);
    const gname = (uid) => { try { const g = SO.guildOf(uid); const q = g && (g.name ? g : SO.gmap.get(g)); return q ? q.name : ''; } catch (e) { return ''; } };
    const when = (t) => new Date(t).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    const goes = (t) => { const h = Math.max(0, (t + KEEP - Date.now()) / 36e5); return h >= 48 ? `${Math.floor(h / 24)} days left` : h >= 2 ? `${Math.floor(h)} hours left` : 'Less than 2 hours left'; };
    const who = (uid, tag) => `<div class="g28-p"><span class="bn" aria-hidden="true">${ban(uid)}</span><button type="button" class="av" data-g="prof" data-u="${esc(uid)}" aria-label="${esc(name(uid))}, see profile">${face(uid)}</button><b>${esc(uid === Net.me ? (Net.rows.get(Net.me) && Net.name(Net.me).replace(' (you)', '')) || 'You' : name(uid))}</b><small>${level(uid) ? `Level ${level(uid)}` : ''}${gname(uid) ? `${level(uid) ? ' · ' : ''}${esc(gname(uid))}` : ''}</small>${tag ? `<em>${tag}</em>` : ''}</div>`;
    const SAY = { off: 'You need to be online and signed in to your saved account.', level: `Donating opens at level ${LV}.`, count: 'You have used today\'s donations. They come back at midnight Central.', amount: 'That amount isn\'t possible right now.', refused: 'That didn\'t go through, so your credits are back in your vault.', wait: 'The connection dropped. Your credits are safe: the game checks whether it arrived and returns them if it didn\'t.', busy: 'One moment, still working on the last one.', full: 'Your vault can\'t hold all of it. Spend some credits first, then collect.', gone: 'This one already went back to the sender.', done: 'You already collected this one.' };
    const why = (uid) => (!net().ready() ? 'Save your account in Settings first. Both pilots need a saved account.' : P().state.account.level < LV ? `Donating opens at level ${LV}. You're level ${P().state.account.level}.` : !has(uid) ? `${name(uid)} hasn't saved an account yet, so credits can't be sent there.` : !C.left().n || C.left().sum < MINA ? SAY.count : C.most() < MINA ? `You need at least ${fmt(MINA)} credits.` : '');

    // Give: pick an amount, then confirm on its own screen.
    function give(uid) {
      const bad = why(uid); let v = Math.min(C.most(), 250000); let step = 'pick'; const m = UI.openModal('<div class="g28"></div>', { cls: 'g28-m' }); const box = m.root.querySelector('.g28'); hold(m);
      const max = C.most(); const STEPS = [1, 2.5, 5, 10, 25, 50, 75, 100, 150, 200, 250, 300, 400, 500, 750, 1e3, 1250, 1500, 1750, 2e3, 2250, 2500, 2750, 3e3, 3500, 4e3, 4500, 5e3].map((x) => x * 1000).filter((x) => x < max).concat(max);
      const top = (cls) => `<div class="g28-v ${cls || ''}">${who(Net.me)}<div class="mid" aria-hidden="true">${coin()}<i></i><i></i><i></i></div>${who(uid)}</div>`;
      const draw = () => {
        if (bad) { box.innerHTML = `${top()}<p class="g28-no">${esc(bad)}</p><div class="g28-a"><button type="button" class="btn" data-g="x">Close</button></div>`; return; }
        if (step === 'pick') { const l = C.left(); box.innerHTML = `${top()}<div class="g28-n">${coin()}<b data-n></b></div><input type="range" class="g28-r" min="0" max="${STEPS.length - 1}" step="1" aria-label="How many credits"><div class="g28-c">${[50000, 250000, 1e6, 2.5e6].filter((x) => x < max).map((x) => `<button type="button" data-v="${x}">${x >= 1e6 ? `${x / 1e6}M` : `${x / 1000}K`}</button>`).join('')}<button type="button" data-v="${max}">Most</button></div><dl class="g28-i"><div><dt>You keep</dt><dd data-k></dd></div><div><dt>Left today</dt><dd>${l.n} of ${DAYN}, up to ${fmt(l.sum)}</dd></div></dl><div class="g28-a"><button type="button" class="btn" data-g="x">Cancel</button><button type="button" class="btn g28-go" data-g="next">Next</button></div>`; paint(); return; }
        box.innerHTML = `${top('sure')}<div class="g28-n">${coin()}<b>${fmt(v)}</b></div><p class="g28-s">Donate this to <b>${esc(name(uid))}</b>? You can't take it back. If it isn't collected in 7 days, it comes home to you.</p><div class="g28-a"><button type="button" class="btn" data-g="pick">Go back</button><button type="button" class="btn g28-go" data-g="send">Donate ${fmt(v)}</button></div>`;
      };
      const paint = (from) => { const n = box.querySelector('[data-n]'); if (!n) return; n.textContent = fmt(v); box.querySelector('[data-k]').textContent = fmt(Math.floor(P().state.credits - v)); const r = box.querySelector('.g28-r'); if (from !== r) { let k = 0; STEPS.forEach((x, j) => { if (x <= v) k = j; }); r.value = k; } r.style.setProperty('--f', `${(r.value / Math.max(1, r.max)) * 100}%`); box.querySelectorAll('[data-v]').forEach((b) => b.classList.toggle('on', +b.dataset.v === v)); };
      box.addEventListener('input', (e) => { if (!e.target.classList.contains('g28-r')) return; const k = STEPS[+e.target.value]; if (k !== v) { v = k; paint(e.target); fx('giftslide', { rate: 0.8 + 0.6 * (+e.target.value / STEPS.length) }); } });
      box.addEventListener('click', async (e) => {
        const c = e.target.closest('[data-v]'); if (c) { v = +c.dataset.v; paint(); fx('tap'); return; }
        const b = e.target.closest('[data-g]'); if (!b || b.disabled) return; const k = b.dataset.g;
        if (k === 'prof') { if (b.dataset.u !== Net.me) { m.close(); HN.openProfile(b.dataset.u); } return; }
        if (k === 'x') { m.close(); return; } if (k === 'next' || k === 'pick') { step = k === 'next' ? 'sure' : 'pick'; draw(); fx('tap'); return; }
        if (k !== 'send') return; box.querySelectorAll('.g28-a button').forEach((x) => { x.disabled = true; }); b.textContent = 'Sending…'; const r = await C.send(uid, v); if (root.UI.App && UI.App.refreshCurrencies) UI.App.refreshCurrencies(); bar(); if (!box.isConnected) { toast(r === 'ok' ? `${fmt(v)} credits sent to ${name(uid)}.` : SAY[r]); return; }
        if (r !== 'ok') { box.innerHTML = `${top()}<p class="g28-no">${esc(SAY[r])}</p><div class="g28-a"><button type="button" class="btn" data-g="x">Close</button></div>`; return; }
        fx('giftsend'); box.innerHTML = `${top('sent')}<div class="g28-n got">${coin()}<b>${fmt(v)}</b></div><p class="g28-s"><b>${esc(name(uid))}</b> has 7 days to collect it.</p><div class="g28-a"><button type="button" class="btn" data-g="log">See your donations</button><button type="button" class="btn g28-go" data-g="x">Done</button></div>`;
        box.querySelector('[data-g="log"]').addEventListener('click', () => { m.close(); open('sent'); });
      });
      draw(); fx('giftopen');
    }

    // Everything waiting for you, and the full record of what came in and went out.
    function open(tab = 'wait') {
      const m = UI.openModal('<div class="g28 g28-box"></div>', { cls: 'g28-m big' }); const box = m.root.querySelector('.g28'); hold(m); let log = C.W.log; let bad = '';
      const st = (g, mine) => (g.st === 'got' ? `Collected ${when(g.e)}` : g.st === 'back' ? `Came back ${when(g.e)}` : Date.now() - g.t > KEEP ? (mine ? 'On its way back to you' : 'Went back to the sender') : mine ? `Waiting to be collected, ${goes(g.t).toLowerCase()}` : goes(g.t));
      const line = (g, k) => { const mine = k === 'sent'; const u = mine ? g.to : g.from; return `<li class="${g.st}"><button type="button" class="av" data-g="prof" data-u="${esc(u)}" aria-label="${esc(name(u))}, see profile">${face(u)}</button><span><b>${esc(name(u))}</b><small>${when(g.t)}<br>${st(g, mine)}</small></span><strong class="${mine ? 'out' : 'in'}">${mine ? '−' : '+'}${fmt(g.amt)}</strong></li>`; };
      const draw = () => {
        const L = tab === 'wait' ? C.W.in : (log || []).filter((g) => (tab === 'sent' ? g.from === net().me() : g.to === net().me() && g.st !== 'open')); const sum = C.W.in.reduce((a, g) => a + g.amt, 0); const fit = C.room(); const l = C.left();
        box.innerHTML = `<header><h2>Donations</h2><button type="button" class="hn-x" data-g="x" aria-label="Close">✕</button></header><div class="g28-t" role="tablist">${[['wait', 'Waiting', C.W.in.length], ['in', 'Received'], ['sent', 'Sent']].map(([k, t, n]) => `<button type="button" role="tab" aria-selected="${tab === k}" data-t="${k}">${t}${n ? `<i>${n}</i>` : ''}</button>`).join('')}</div>`
          + (!net().ready() ? '<p class="g28-e">Donations need a saved account. Make one in Settings, then come back.</p>' : bad ? `<p class="g28-e">${bad}</p>`
            : tab === 'wait' ? (L.length ? `<ul class="g28-w">${L.map((g) => `<li data-id="${g.id}">${who(g.from)}<div class="r"><div class="g28-n">${coin()}<b>${fmt(g.amt)}</b></div><small>${goes(g.t)}</small><button type="button" class="btn g28-go" data-g="get" ${g.amt > fit ? 'disabled' : ''}>Collect</button>${g.amt > fit ? `<small class="full">Your vault has room for ${fmt(Math.max(0, Math.floor(fit)))}. Spend some credits first.</small>` : ''}</div></li>`).join('')}</ul>${L.length > 1 && sum <= fit ? `<div class="g28-a"><button type="button" class="btn g28-go" data-g="all">Collect all ${fmt(sum)}</button></div>` : ''}` : '<p class="g28-e">Nothing waiting. Credits other pilots donate to you land here and stay for 7 days.</p>')
              : !log ? '<p class="g28-e">Loading…</p>' : L.length ? `<ul class="g28-l">${L.map((g) => line(g, tab)).join('')}</ul>` : `<p class="g28-e">${tab === 'sent' ? 'You haven\'t donated yet.' : 'Nothing received yet.'}</p>`)
          + (tab === 'sent' && P().state.account.level >= LV ? `<p class="g28-f">Today: ${l.n} of ${DAYN} left, up to ${fmt(l.sum)}. To donate, open a pilot's profile and choose Donate credits.</p>` : '');
      };
      const again = async () => { try { if (tab === 'wait') await C.look(true); else if (!log) { await C.history(); log = C.W.log; } bad = ''; } catch (e) { bad = 'Couldn\'t reach the HoloNet. Your donations are safe. Try again in a moment.'; } if (box.isConnected) { draw(); need(); } bar(); };
      // Names and pictures of pilots this device hasn't seen yet, read once.
      const need = async () => { if (root.__giftMock28 || !Net.db || !Net.db.doc) return; const U = [...new Set([...C.W.in, ...(log || [])].flatMap((g) => [g.from, g.to]))].filter((u) => u && u !== Net.me && !Net.rows.get(u)).slice(0, 20); if (!U.length) return; await Promise.all(U.map((u) => Net.db.doc(`arena/${u}`).get().then((d) => { Net.rows.set(u, d.exists ? { ...d.data(), uid: u } : { uid: u, tag: 'A pilot who left' }); }).catch(() => {}))); if (box.isConnected) draw(); };
      const take = async (id, el) => { const g = C.W.in.find((x) => x.id === id); const r = await C.collect(id); if (UI.App && UI.App.refreshCurrencies) UI.App.refreshCurrencies(); if (r !== 'ok') { toast(SAY[r]); return false; } log = null; C.W.log = null; fx('giftin'); if (el && el.isConnected) { el.classList.add('got'); el.querySelector('.r').innerHTML = `<div class="g28-n got">${coin()}<b>+${fmt(g.amt)}</b></div><small>In your vault</small>`; await new Promise((ok) => setTimeout(ok, 750)); } return true; };
      box.addEventListener('click', async (e) => {
        const t = e.target.closest('[data-t]'); if (t) { tab = t.dataset.t; draw(); fx('tab'); again(); return; } const b = e.target.closest('[data-g]'); if (!b || b.disabled) return; const k = b.dataset.g;
        if (k === 'x') { m.close(); return; } if (k === 'prof') { m.close(); HN.openProfile(b.dataset.u); return; }
        box.querySelectorAll('[data-g="get"],[data-g="all"]').forEach((x) => { x.disabled = true; });
        if (k === 'get') await take(b.closest('li').dataset.id, b.closest('li')); if (k === 'all') for (const g of C.W.in.slice()) { if (!box.isConnected || !await take(g.id, box.querySelector(`li[data-id="${g.id}"]`))) break; } // eslint-disable-line no-await-in-loop
        if (box.isConnected) draw(); bar();
      });
      draw(); fx('giftopen'); again();
    }
    // Everything behind the window holds still while it is open.
    const hold = (m) => { const h = document.documentElement; h.classList.add('g28-on'); const t = setInterval(() => { if (!m.root.isConnected) { clearInterval(t); if (!document.querySelector('.g28')) h.classList.remove('g28-on'); } }, 250); };

    // The way in: a button on a pilot's profile, and a tile on the HoloNet home that lights up.
    const bar = () => { const t = document.querySelector('.g28-tile'); if (t) { t.classList.toggle('dot', !!C.W.in.length); t.querySelector('small').textContent = tileLine(); } };
    const tileLine = () => (C.W.in.length ? `${C.W.in.length} waiting for you` : 'Give and receive credits');
    const hub = HN.VIEWS.hub; HN.VIEWS.hub = (...a) => { const h = hub(...a); if (!on() || typeof h !== 'string') return h; return h.replace('<div class="hn-mini-tiles">', `<div class="hn-mini-tiles"><button type="button" class="hn-mini g28-tile ${C.W.in.length ? 'dot' : ''}" data-gift28="box" style="--tc:#e8c14a"><i class="hm27" aria-hidden="true">${coin()}</i><b>Donations</b><small>${tileLine()}</small></button>`); };
    const op = HN.openProfile; HN.openProfile = (uid, ...a) => { const r = op(uid, ...a); if (on() && uid && uid !== 'me' && uid !== Net.me) add(uid); return r; }; Object.assign(HN.openProfile, op);
    const add = (uid) => { const put = () => { const L = [...document.querySelectorAll('.modal-backdrop .modal-actions [data-x="mute"]')].pop(); if (!L || L.parentNode.querySelector('[data-gift28]')) return; L.insertAdjacentHTML('beforebegin', `<button type="button" class="btn g28-b" data-gift28="${esc(uid)}">${coin()}Donate credits</button>`); }; put(); const top = [...document.querySelectorAll('.modal-backdrop')].pop(); if (!top) return; const mo = new MutationObserver(() => { if (!top.isConnected) mo.disconnect(); else put(); }); mo.observe(top, { childList: true, subtree: true }); setTimeout(() => { if (!top.isConnected) mo.disconnect(); }, 6e5); };
    document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-gift28]'); if (!b || !on()) return; e.stopPropagation(); if (b.dataset.gift28 === 'box') { open(C.W.in.length ? 'wait' : 'sent'); return; } const bd = b.closest('.modal-backdrop'); if (bd) { const ok = bd.querySelector('.modal-actions [data-x="ok"]'); if (ok) ok.click(); } give(b.dataset.gift28); }, true);
    const pub = HN.pub27; HN.pub27 = (body) => { if (pub) pub(body); if (on() && real.ready()) body.sv = 1; };

    // Told when something arrives or comes home, only on a quiet screen.
    const quiet = () => !document.hidden && !document.body.classList.contains('in-battle') && !document.querySelector('.modal-backdrop,.walkout,.feat-show,.v23-rex'); let told = new Set();
    const tell = (L) => { for (const x of L) { const n = x.g && (x.g.to || x.g.from); if (x.k === 'back') toast(`${fmt(x.g.amt)} credits came home. ${name(x.g.to)} didn't collect them in 7 days.`); if (x.k === 'refund') toast(`Your donation to ${name(n)} never arrived, so ${fmt(x.g.amt)} credits are back in your vault.`); if (x.k === 'sent') toast(`Your donation to ${name(n)} went through.`); if (x.k === 'paid') toast(`${fmt(x.g.amt)} donated credits were missing from your vault, so they're back.`); if (x.k === 'again' && x.take) toast(`${fmt(x.take)} credits you donated to ${name(x.g.to)} left your vault again after your account was restored.`); } };
    async function check(force) { if (!on()) return; let L = []; try { L = await C.look(force); } catch (e) { return; } bar(); const show = () => { if (!quiet()) { setTimeout(show, 4000); return; } tell(L); if (L.length && UI.App && UI.App.refreshCurrencies) UI.App.refreshCurrencies(); const N = C.W.in.filter((g) => !told.has(g.id)); if (N.length) { N.forEach((g) => told.add(g.id)); pop(N); } }; if (L.length || C.W.in.some((g) => !told.has(g.id))) show(); }
    function pop(N) { const g = N[0]; const s = N.reduce((a, x) => a + x.amt, 0); const n = new Set(N.map((x) => x.from)).size; const d = document.createElement('div'); d.className = 'g28-pop'; d.setAttribute('role', 'status'); d.innerHTML = `${face(g.from)}<span><b>${n > 1 ? `${esc(name(g.from))} and ${n - 1} more` : esc(name(g.from))}</b><small>donated ${fmt(s)} credits to you</small></span><button type="button" class="btn g28-go">Collect</button><button type="button" class="x" aria-label="Later">✕</button>`; document.body.appendChild(d); fx('giftnew'); const end = () => { d.classList.add('out'); setTimeout(() => d.remove(), 260); }; const t = setTimeout(end, 12000); d.addEventListener('click', (e) => { clearTimeout(t); end(); if (e.target.closest('.g28-go')) open('wait'); }); }
    setTimeout(() => check(), 9000); setInterval(() => { if (!document.hidden && !document.body.classList.contains('in-battle')) check(); }, 15 * 6e4);
    HN.gift28 = { give, open, check, C, pop, SAY };

    const s = document.createElement('style'); s.textContent = `.modal.g28-m{width:min(620px,calc(100vw - 20px));max-width:none;padding:0;border:0;border-radius:20px;background:#0b1422;box-shadow:inset 0 0 0 2px #8a6a1e,0 24px 60px #000a;overflow:hidden auto;max-height:calc(100dvh - 20px)}.g28{display:grid;gap:16px;padding-bottom:18px;color:#fff;text-align:center}.g28>*{margin-inline:18px}.g28 svg{display:block}
html.g28-on #screen *,html.g28-on #screen *::before,html.g28-on #screen *::after,html.g28-on .topbar *,html.g28-on .starfield *{animation-play-state:paused!important}html.g28-on .modal-backdrop{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:#05080cf0}
.g28>.g28-v{margin:2px!important;position:relative;display:grid;grid-template-columns:1fr 1fr;margin:0;min-height:184px;border-radius:18px 18px 0 0;overflow:hidden;background:#101c30}.g28-p{position:relative;display:grid;justify-items:center;align-content:center;gap:4px;padding:16px 10px;min-width:0;isolation:isolate}.g28-p .bn{position:absolute;inset:0;z-index:-1;overflow:hidden;opacity:.95}.g28-p .bn>*{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;margin:0!important;border-radius:0!important}.g28-p .bn svg{width:100%;height:100%}.g28-p .bn::after{content:"";position:absolute;inset:0;background:linear-gradient(#0b142233,#0b1422c4)}.g28 .av{all:unset;cursor:pointer;width:72px;height:72px;display:grid;place-items:center}.g28 .av:focus-visible{outline:3px solid #ffd23f;border-radius:50%}.g28 .av .pf-av{width:100%;height:100%;--s:100%}.g28-p>.av{margin-bottom:8px}.g28-p b{font:800 19px/1.15 var(--font-display);max-width:100%;overflow-wrap:anywhere;text-shadow:0 1px 4px #000}.g28-p small{font-size:14px;color:#dbe6f7;text-shadow:0 1px 3px #000}
.g28-v .mid{position:absolute;left:50%;top:50%;width:58px;height:58px;margin:-29px;border-radius:50%;display:grid;place-items:center;background:#0b1422;box-shadow:0 0 0 2px #e8c14a;z-index:1}.g28-v .mid svg{width:32px;height:32px}.g28-v .mid i{position:absolute;left:50%;top:50%;width:14px;height:14px;margin:-7px;border-radius:3px;background:#e8c14a;opacity:0}.g28-v.sent .mid{animation:g28k .5s .1s cubic-bezier(.2,1.6,.4,1)}.g28-v.sent .mid i{animation:g28f .8s cubic-bezier(.3,0,.5,1) both}.g28-v.sent .mid i:nth-of-type(2){animation-delay:.12s;--y:-26px}.g28-v.sent .mid i:nth-of-type(3){animation-delay:.24s;--y:22px}@keyframes g28f{0%{opacity:0;transform:translate(-120px,var(--y,0)) rotate(0)}20%{opacity:1}80%{opacity:1}100%{opacity:0;transform:translate(130px,0) rotate(200deg)}}@keyframes g28k{0%{transform:scale(.7)}100%{transform:none}}
.g28-n{display:flex;align-items:center;justify-content:center;gap:10px}.g28-n svg{width:34px;height:34px;flex:none}.g28-n b{font:800 clamp(32px,9vw,46px)/1 var(--font-display);color:#ffd84f;font-variant-numeric:tabular-nums}.g28-n.got{animation:g28k .45s cubic-bezier(.2,1.6,.4,1)}.g28-r{-webkit-appearance:none;appearance:none;height:44px;background:none;cursor:pointer;min-width:0;width:calc(100% - 36px)}.g28-r::-webkit-slider-runnable-track{height:12px;border-radius:6px;background:linear-gradient(90deg,#e8c14a var(--f,0%),#26374f var(--f,0%))}.g28-r::-moz-range-track{height:12px;border-radius:6px;background:linear-gradient(90deg,#e8c14a var(--f,0%),#26374f var(--f,0%))}.g28-r::-webkit-slider-thumb{-webkit-appearance:none;width:34px;height:34px;margin-top:-11px;border-radius:50%;background:#fff;border:6px solid #e8c14a}.g28-r::-moz-range-thumb{width:24px;height:24px;border-radius:50%;background:#fff;border:6px solid #e8c14a}
.g28-c{display:flex;gap:6px}.g28-c button{all:unset;cursor:pointer;flex:1 1 0;min-width:0;min-height:46px;padding:0 4px;box-sizing:border-box;border-radius:12px;background:#1a2a42;font:700 17px var(--font-display);display:grid;place-items:center}.g28-c button.on{background:#e8c14a;color:#1b1203}.g28-c button:focus-visible,.g28-t button:focus-visible{outline:3px solid #fff}.g28-i{display:grid;gap:6px;text-align:left;margin-block:0}.g28-i div{display:flex;justify-content:space-between;gap:12px;font-size:16px}.g28-i dt{color:#b9c8de}.g28-i dd{margin:0;font-weight:700;font-variant-numeric:tabular-nums;text-align:right}.g28-a{display:flex;gap:10px;justify-content:center}.g28-a .btn{flex:1 1 0;min-height:50px;font-size:17px}.btn.g28-go{background:#e8c14a!important;color:#1b1203!important;border-color:#e8c14a!important;text-shadow:none}.btn.g28-go:disabled{background:#3a3a38!important;color:#aaa!important;border-color:#3a3a38!important}.g28-s,.g28-no,.g28-e{font-size:17px;line-height:1.45;margin-block:0;text-wrap:balance}.g28-no{color:#ffd9a0}.g28-e{padding:34px 0;color:#c9d6ea}.g28-f{margin-block:0;font-size:15px;color:#b9c8de}
.g28-box header{display:flex;justify-content:space-between;align-items:center;padding-top:16px}.g28-box h2{margin:0;font:800 30px/1 var(--font-display)}.g28-box header .hn-x{position:static!important;margin:0!important;transform:none!important}.g28-t{display:flex;gap:6px}.g28-t button{all:unset;cursor:pointer;flex:1;min-height:46px;display:flex;align-items:center;justify-content:center;gap:7px;border-radius:12px;background:#15233a;font:700 17px var(--font-display);color:#c9d6ea}.g28-t button[aria-selected="true"]{background:#e8c14a;color:#1b1203}.g28-t i{font-style:normal;min-width:22px;height:22px;border-radius:11px;background:#e0393e;color:#fff;font-size:14px;display:grid;place-items:center}.g28 ul{list-style:none;padding:0;margin-block:0;display:grid;gap:10px}.g28-w li{display:grid;grid-template-columns:1fr 1fr;border-radius:16px;overflow:hidden;background:#15233a}.g28-w .r{display:grid;gap:8px;align-content:center;padding:14px}.g28-w .g28-n b{font-size:clamp(22px,6vw,30px)}.g28-w .g28-n svg{width:26px;height:26px}.g28-w small{font-size:14px;color:#c9d6ea}.g28-w .full{color:#ffd9a0}.g28-w .btn{min-height:46px}.g28-l li{display:grid;grid-template-columns:54px 1fr auto;gap:12px;align-items:center;text-align:left;padding:10px 12px;border-radius:14px;background:#15233a}.g28-l .av{width:54px;height:54px}.g28-l b{font:700 18px var(--font-display)}.g28-l small{display:block;font-size:14px;line-height:1.35;color:#b9c8de}.g28-l strong{font:800 19px var(--font-display);font-variant-numeric:tabular-nums}.g28-l .in{color:#8fe3a4}.g28-l .out{color:#ffd84f}.g28-l .back strong{color:#9fb0c8}
.g28-b svg{width:20px;height:20px;display:inline-block;vertical-align:-4px;margin-right:6px}.g28-pop{position:fixed;z-index:900;left:50%;top:calc(76px + env(safe-area-inset-top));width:min(440px,calc(100vw - 20px));box-sizing:border-box;transform:translateX(-50%);display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:16px;background:#101c30;box-shadow:inset 0 0 0 2px #e8c14a,0 12px 30px #000a;color:#fff;animation:g28p .35s cubic-bezier(.2,1.3,.4,1)}.g28-pop.out{opacity:0;transform:translate(-50%,-20px);transition:.25s}.g28-pop>span:not(.pf-av){flex:1;min-width:0}.g28-pop b{display:block;font:800 17px/1.15 var(--font-display)}.g28-pop small{font-size:14px;color:#dbe6f7}.g28-pop .x{all:unset;cursor:pointer;width:32px;height:44px;display:grid;place-items:center}@keyframes g28p{from{opacity:0;transform:translate(-50%,-30px)}}
@media (max-height:520px){.g28>.g28-v{min-height:96px}.g28-p{padding:8px;gap:2px}.g28-p>.av{margin-bottom:4px!important}.g28>.g28-a{position:sticky;bottom:0;margin:0;padding:8px 18px;background:#0b1422}.g28{padding-bottom:4px}.g28-c button{min-height:40px}.g28 .g28-v .av{width:48px;height:48px}.g28{gap:10px}.g28-r{height:36px}.g28-n b{font-size:32px}}@media (prefers-reduced-motion:reduce){.g28-v.sent .mid,.g28-v.sent .mid i,.g28-n.got,.g28-pop{animation:none}}`; document.head.appendChild(s);
    return true;
  }
  let n = 0; if (!boot()) { const t = setInterval(() => { if (boot() || ++n > 400) clearInterval(t); }, 250); }
})(typeof window === 'undefined' ? globalThis : window);

// Daily copies of a saved account: backups/{uid}/days/{day}, kept for two weeks. Loaded by js/account.js for signed-in
// accounts only, and written right after a normal cloud save has worked, so it never gets in the way of saving.
//  - One copy a day (UTC), refreshed at most every 65 minutes, and only by a save with at least as much progress.
//    The server checks the same things (firestore.rules), so a broken save can't replace a good copy.
//  - Players can't read the copies. The owner can look one up in Settings and put it back.
(function (root) {
  'use strict';
  const KEY = 'swcg-bk27'; const DAY = 864e5; const GAP = 65 * 6e4; const KEEP = 14;
  const OWNER = 'M8I8PJMG2uNFh6EKzANDCgfwE053';
  const rd = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } };
  const wr = (o) => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { mem = o; } };
  let mem = null; let busy = false;
  const today = () => Math.floor(Date.now() / DAY);
  // What a copy holds, or null if the save doesn't look like a real game.
  const look = (raw) => { try { const s = JSON.parse(raw); const lvl = s.account.level | 0; const cards = Object.keys(s.units).length; return lvl >= 1 && lvl <= 100 && cards >= 1 && cards <= 3000 ? { lvl, cards } : null; } catch (e) { return null; } };
  async function push(F, uid, raw) {
    if (busy || !F || !uid || typeof raw !== 'string' || raw.length < 20 || raw.length > 1000000) return 'skip';
    const all = mem || rd(); const m = all[uid] || {}; const d = today(); const now = Date.now();
    if (m.wait > now && m.wait - now < 2 * 36e5) return 'wait';
    if (m.d === d && now - m.ms < GAP && now >= m.ms) return 'fresh';
    const v = look(raw); if (!v) return 'odd';
    if (m.d === d && (v.lvl < m.lvl || v.cards < m.cards - 3)) return 'smaller';
    busy = true;
    try {
      const at = (n) => F.fs.doc(`backups/${uid}/days/${n}`);
      await at(d).set({ save: raw, lvl: v.lvl, cards: v.cards, v: String((root.Changelog && root.Changelog.latest) || '').slice(0, 24), t: F.firebase.firestore.FieldValue.serverTimestamp() });
      // Old copies only go once this device has been making them for a while, and never while the game holds less than it did.
      const best = Math.max(m.best | 0, v.lvl); const first = m.d != null && m.d !== d && v.lvl >= best; const days = [...new Set([...(m.days || []), d])];
      const old = days.filter((n) => n < d - KEEP); if (first) for (let n = d - KEEP - 1; n > d - KEEP - 7; n--) { if (!old.includes(n)) old.push(n); }
      all[uid] = { d, ms: now, lvl: v.lvl, cards: v.cards, best, days: first ? days.filter((n) => n >= d - KEEP) : days }; wr(all);
      if (first) for (const n of old) at(n).delete().catch(() => {});
      return 'saved';
    } catch (e) {
      // Another device already made today's copy within the hour, or no connection: the next save tries again later.
      all[uid] = { ...m, wait: now + (e && e.code === 'permission-denied' ? GAP : 10 * 6e4) }; wr(all);
      return 'later';
    } finally { busy = false; }
  }

  // ---------- the owner's side: Settings, Player copies ----------
  const isOwner = () => { try { const m = root.Account.meta(); return !!m && m.uid === OWNER; } catch (e) { return false; } };
  const esc = (s) => root.UI.esc(s); const nf = (n) => Number(n || 0).toLocaleString('en-US');
  const section = () => (isOwner() ? '<h3 class="set-h">Player copies (only you see this)</h3><p class="muted small">Every saved account is copied once a day and kept for two weeks. Look a player up to put one back.</p><button type="button" class="btn" data-bk27="open">Look up a player</button>' : '');
  const when = (n) => new Date(n * DAY + DAY / 2).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
  async function fb() { if (!root.__hnFb && root.__hnLoadFb) await root.__hnLoadFb(); const F = root.__hnFb; await F.signedIn(); return F; }
  const uidOf = async (F, q) => { const t = String(q || '').trim(); if (/^[A-Za-z0-9]{24,40}$/.test(t)) return t; const k = t.toLowerCase().replace(/[^a-z0-9]/g, ''); if (!k) return null; const d = await F.fs.doc(`hn/live/names/${k}`).get(); return d.exists ? d.data().uid : null; };
  async function list(F, uid) {
    const [a, q] = await Promise.all([F.fs.doc(`accounts/${uid}`).get(), F.fs.collection(`backups/${uid}/days`).get()]);
    const now = a.exists ? { rev: a.data().rev, lvl: a.data().lvl, ms: a.data().ms, save: a.data().save, cards: (look(a.data().save) || {}).cards || 0 } : null;
    return { now, days: q.docs.map((d) => ({ n: +d.id, ...d.data() })).sort((x, y) => y.n - x.n) };
  }
  // Puts one copy back. What was there is kept on this device first, so it can be undone.
  async function restore(F, uid, copy) {
    if (!isOwner() || !look(copy.save)) throw new Error('bad copy');
    return F.fs.runTransaction(async (tx) => {
      const r = F.fs.doc(`accounts/${uid}`); const d = await tx.get(r); const c = d.exists ? d.data() : null;
      if (!c) throw new Error('no account');
      try { localStorage.setItem('swcg-bk27-undo', JSON.stringify({ uid, at: Date.now(), save: c.save, lvl: c.lvl })); } catch (e) { /* no room: their other copies are still there */ }
      tx.set(r, { save: copy.save, rev: (c.rev || 0) + 1, ms: Date.now(), dev: 'copy27', lvl: look(copy.save).lvl, v: 1, t: F.firebase.firestore.FieldValue.serverTimestamp(), down: true });
      return (c.rev || 0) + 1;
    });
  }
  function open() {
    if (!isOwner()) return;
    const m = root.UI.openModal('<h2>Player copies</h2><label class="acct-lbl">Callsign or player ID<input class="acct-in" data-q autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="60"></label><div class="modal-actions"><button type="button" class="btn" data-close>Close</button><button type="button" class="btn btn-primary" data-go>Look up</button></div><div data-out aria-live="polite"></div>', { small: true });
    const out = m.root.querySelector('[data-out]'); let got = null; let uid = null; let F = null;
    const undo = () => { try { return JSON.parse(localStorage.getItem('swcg-bk27-undo') || 'null'); } catch (e) { return null; } };
    const go = async () => {
      out.innerHTML = '<p class="muted">Looking…</p>';
      try {
        F = await fb(); uid = await uidOf(F, m.root.querySelector('[data-q]').value); if (!uid) { out.innerHTML = '<p class="muted">Nobody has that callsign.</p>'; return; }
        got = await list(F, uid); const u = undo();
        out.innerHTML = `<p><b>Right now</b><br>${got.now ? `Level ${nf(got.now.lvl)}, ${nf(got.now.cards)} cards, last saved ${esc(new Date(got.now.ms).toLocaleString('en-US'))}` : 'No saved account, so there are no copies.'}</p>${got.days.length ? got.days.map((d, i) => `<div class="snd-row" style="justify-content:space-between;gap:10px;margin:8px 0"><span><b>${when(d.n)}</b><br><small class="muted">Level ${nf(d.lvl)}, ${nf(d.cards)} cards</small></span><button type="button" class="btn btn-small" data-back="${i}">Put back</button></div>`).join('') : '<p class="muted">No copies yet. The first one is made the next time they play.</p>'}${u && u.uid === uid ? '<button type="button" class="btn btn-small" data-back="undo">Undo the last one I put back</button>' : ''}`;
      } catch (e) { out.innerHTML = '<p class="muted">Couldn\'t load that. Check your connection and try again.</p>'; }
    };
    m.root.querySelector('[data-go]').addEventListener('click', go);
    m.root.querySelector('[data-q]').addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
    out.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-back]'); if (!b || !got) return;
      const c = b.dataset.back === 'undo' ? undo() : got.days[+b.dataset.back]; const v = c && look(c.save); if (!v) return;
      if (!(await root.UI.confirmBox('Put this copy back?', `Their game becomes level ${nf(v.lvl)} with ${nf(v.cards)} cards. If they have played since, their device asks which one to keep: they should pick the saved game.`, 'Put it back'))) return;
      b.disabled = true; try { await restore(F, uid, c); root.UI.toast('Done. It loads the next time they open the game.'); go(); } catch (x) { b.disabled = false; root.UI.toast("That didn't work. Nothing was changed."); }
    });
  }
  document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('[data-bk27="open"]')) open(); });
  root.Backup27 = { push, look, list, restore, section, KEY };
})(window);

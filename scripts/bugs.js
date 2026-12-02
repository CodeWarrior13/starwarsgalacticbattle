// Owner tool for the daily bug run: prints bug reports from the last N days as JSON,
// and can clear reports that are more than 2 days old. Signs in anonymously with the
// game's public web config (the same way the game does). Not loaded by the game.
//   node scripts/bugs.js [days=1]
//   node scripts/bugs.js clear <doc id> [<doc id> ...]
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'hn-firebase.js'), 'utf8');
const pick = (k) => (src.match(new RegExp(`${k}:\\s*'([^']+)'`)) || [])[1];
const KEY = pick('apiKey');
const PROJECT = pick('projectId');

(async () => {
  const auth = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${KEY}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ returnSecureToken: true }),
  }).then((r) => r.json());
  if (!auth.idToken) throw new Error('Sign-in failed: ' + JSON.stringify(auth.error && auth.error.message));
  const H = { 'Content-Type': 'application/json', Authorization: `Bearer ${auth.idToken}` };
  const base = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
  if (process.argv[2] === 'clear') {
    const out = [];
    for (const id of process.argv.slice(3)) {
      const r = await fetch(`${base}/hn/live/bugs/${encodeURIComponent(id)}`, { method: 'DELETE', headers: H });
      out.push({ id, ok: r.ok, status: r.status });
    }
    console.log(JSON.stringify({ cleared: out }, null, 1));
    return;
  }
  const days = Number(process.argv[2]) || 1;
  const rows = await fetch(`${base}/hn/live:runQuery`, {
    method: 'POST', headers: H,
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'bugs' }], orderBy: [{ field: { fieldPath: 't' }, direction: 'DESCENDING' }], limit: 1000 } }),
  }).then((r) => r.json());
  if (!Array.isArray(rows)) throw new Error('Read failed: ' + JSON.stringify(rows).slice(0, 300));
  const val = (v) => {
    if (!v) return null;
    if (v.timestampValue) return Date.parse(v.timestampValue);
    if (v.arrayValue) return (v.arrayValue.values || []).map(val);
    if ('booleanValue' in v) return v.booleanValue;
    return v.stringValue ?? Number(v.integerValue ?? v.doubleValue);
  };
  const all = rows.filter((r) => r.document).map((r) => {
    const f = r.document.fields || {};
    const o = { id: r.document.name.split('/').pop() };
    for (const k of Object.keys(f)) o[k] = val(f[k]);
    return o;
  });
  const since = Date.now() - days * 864e5;
  const recent = all.filter((b) => b.t >= since);
  const old = all.filter((b) => b.t < Date.now() - 2 * 864e5).map((b) => b.id);
  console.log(JSON.stringify({ days, total: all.length, recent: recent.length, olderThan2Days: old, reports: recent }, null, 1));
})().catch((e) => { console.error(e.message); process.exit(1); });

// Owner tool: prints the New Year's resolutions players chose to share, newest list per pilot, as JSON.
// Signs in anonymously with the game's public web config (the same way the
// game does), then reads hn/live/suggestions. Not loaded by the game.
//   node scripts/resolutions.js
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'hn-firebase.js'), 'utf8');
const pick = (k) => (src.match(new RegExp(`${k}:\\s*'([^']+)'`)) || [])[1];
const KEY = pick('apiKey');
const PROJECT = pick('projectId');
const days = 40;

(async () => {
  const auth = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${KEY}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ returnSecureToken: true }),
  }).then((r) => r.json());
  if (!auth.idToken) throw new Error('Sign-in failed: ' + JSON.stringify(auth.error && auth.error.message));
  const since = Date.now() - days * 864e5;
  const base = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
  const rows = await fetch(`${base}/hn/live:runQuery`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${auth.idToken}` },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'suggestions' }], orderBy: [{ field: { fieldPath: 't' }, direction: 'DESCENDING' }], limit: 500 } }),
  }).then((r) => r.json());
  if (!Array.isArray(rows)) throw new Error('Read failed: ' + JSON.stringify(rows).slice(0, 300));
  const val = (v) => (!v ? null : v.timestampValue ? Date.parse(v.timestampValue) : v.stringValue ?? Number(v.integerValue ?? v.doubleValue));
  const ideas = rows.filter((r) => r.document).map((r) => {
    const f = r.document.fields || {};
    return { id: r.document.name.split('/').pop(), text: val(f.text), t: val(f.t), lvl: val(f.lvl) };
  });
  const by = new Map();
  for (const i of ideas) { // newest first: a changed list replaces the older one
    if (i.t < since || !String(i.text).startsWith('[NY27] ')) continue;
    const [name, ...lines] = i.text.slice(7).split('\n').map((x) => x.trim()).filter(Boolean);
    if (name && lines.length && !by.has(name)) by.set(name, { id: i.id, name, lines, t: i.t, lvl: i.lvl });
  }
  console.log(JSON.stringify({ pilots: by.size, lists: [...by.values()] }, null, 1));
})().catch((e) => { console.error(e.message); process.exit(1); });

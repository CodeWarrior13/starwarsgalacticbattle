// 2.7: guild pilots that take part. Ask one in guild chat (or just say it) and they set it up: the description or
// motto, ranks, events, polls, raid calls, announcements, who can join. They also look things up (who's online, how the
// raid is going, where someone is), react to a message when you ask, and now and then start something themselves.
//
// How it works: nothing leaves the game and there's no outside service. The game of whoever asked reads the message and
// makes the change with THEIR rank, so the server's own rules decide what's allowed. What the pilot answered is stored
// as a short code on the asker's message (ba), never as text, and every member's game turns that code into the same line.
// Anything that affects a person, pings everyone or replaces something is checked with a quick yes or no first.
(function (root) {
  'use strict';
  if (!(root.Update27 && root.Update27.on())) return;
  const HN = root.HN; const UI = root.UI;
  if (!HN || !HN.social || !HN.botBrain || !HN.g27tools || HN.bact27) return;
  const SO = HN.social; const Net = HN.Net; const D = root.GameData; const { esc } = UI;
  const S = () => SO.P2(); const gOf = (gid) => SO.gmap.get(gid) || {};
  const npcG = (gid) => /^npc_/.test(String(gid)); const idOf = (u) => (u === 'me' ? Net.me : u);
  const h32 = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rngOf = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const isBot = (gid, u) => (npcG(gid) ? /^npc:/.test(String(u)) : !!(HN.rg26 && HN.rg26.isPilot(u)));
  const crewOf = (gid) => SO.membersOf(gid).filter((u) => isBot(gid, u));
  const joinAt = (gid, u) => (npcG(gid) || !HN.rg26.joinAt ? 0 : HN.rg26.joinAt(u));
  const nameOf = (u) => String(Net.name(u) || 'them').replace(/\s*\(you\)$/, '');
  const cap = (t) => { const x = String(t || '').trim(); return x.charAt(0).toUpperCase() + x.slice(1); };
  const fmt = (n) => Math.round(+n || 0).toLocaleString('en-US');
  const list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);

  // ---------- Reading a message ----------
  // Misspelled or misheard words turn into the word that was meant ("discretion", "premote", "pole").
  const ALIAS = { discretion: 'description', desc: 'description', descrip: 'description', discrip: 'description', bio: 'description', dscription: 'description', slogan: 'motto', moto: 'motto', premote: 'promote', permote: 'promote', demoat: 'demote', dimote: 'demote',
    poll: 'poll', pole: 'poll', polls: 'poll', vote: 'poll', votes: 'poll', voting: 'poll', evnt: 'event', evet: 'event', tournament: 'event', tourney: 'event', contest: 'event', competition: 'event', comp: 'event', coleader: 'coleader', chnage: 'change', chaneg: 'change', chang: 'change', strat: 'start', satrt: 'start', plz: 'please', pls: 'please', clan: 'guild', anounce: 'announce', annouce: 'announce', reactt: 'react', raect: 'react' };
  const WORDS = ['description', 'promote', 'demote', 'event', 'motto', 'announce', 'announcement', 'elder', 'coleader', 'change', 'update', 'start', 'online', 'recruit', 'inactive', 'active'];
  const dist = (a, b) => { if (Math.abs(a.length - b.length) > 3) return 9; let p = Array.from({ length: b.length + 1 }, (_, i) => i); let pp = null;
    for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (pp && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], pp[j - 2] + 1); } pp = p; p = c; } return p[b.length]; };
  const REAL = new Set('prom remote remove elders leader leaders member members charge chance stars stare strict stark older under ladder enter event events every even ever never matter mutton online offline active change changed update start'.split(' '));
  const fixW = (w0) => { const w = w0.toLowerCase().replace(/['’]/g, ''); if (ALIAS[w]) return ALIAS[w]; if (w.length < 5 || REAL.has(w) || /ed$/.test(w)) return w;
    let best = w; let bd = w.length >= 9 ? 4 : w.length >= 7 ? 3 : 2; for (const k of WORDS) { if (k[0] !== w[0]) continue; const d = dist(w, k); if (d < bd) { bd = d; best = k; } } return best; };
  // Words with where they sit in the message, so the part you wrote yourself is kept exactly as typed.
  const toks = (raw) => { const out = []; const re = /[\p{L}\p{N}'’_-]+/gu; let m; while ((m = re.exec(raw))) out.push({ w: fixW(m[0]), a: m.index, b: m.index + m[0].length }); return out; };
  const FILL = new Set("ok okay hey yo so and alright please bro bruh dude guys chat bot bots everyone everybody all somebody someone anyone can could would will you u ya yall lets let us we should go ahead i id need want wanna like gotta just maybe also now then quickly real quick mind to im gonna going think then".split(' '));
  const SETV = new Set('change edit update set make fix switch replace put rewrite redo add write'.split(' '));
  const STARTV = new Set('start make host run create do launch begin open set throw have hold get put take send post give call'.split(' '));
  const EMO = [['👍', /👍|thumbs? ?up/i], ['🔥', /🔥|\bfire\b/i], ['😂', /😂|🤣|\blaugh(?:ing)?\b/i], ['⚔️', /⚔️?|\b(?:crossed )?swords?\b/i], ['❤️', /❤️?|\bhearts?\b/i]];
  const emos = (t) => EMO.map(([e, re]) => { const m = re.exec(t); return m ? [m.index, e] : null; }).filter(Boolean).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const RANKW = { elder: 'elder', elders: 'elder', coleader: 'co', member: 'member', leader: 'lead' };
  const unq = (t) => String(t || '').trim().replace(/^(?:["“”'‘]+)([\s\S]*?)(?:["“”'’]+)$/, '$1').trim();
  const tailOf = (raw, at) => unq(raw.slice(at).replace(/^\s*(?:of|for)\s+(?:the|our|my)\s+(?:guild|clan)\b/i, '').replace(/^[\s,:=-]*(?:(?:to say|to be|to|as|should be|should say|that says|which says|saying|says|say)\b)?[\s,:=-]*/i, '').replace(/[\s,]+(?:please|pls|plz)[.!]?$/i, ''));
  const DUR = (t) => { let m = /\b(\d{1,3})\s*-?\s*(h|hr|hrs|hours?|d|days?|w|weeks?)\b/i.exec(t); if (m) { const u = m[2][0].toLowerCase(); return Math.max(1, Math.min(168, +m[1] * (u === 'h' ? 1 : u === 'd' ? 24 : 168))) * 36e5; }
    if (/\bweekend\b/i.test(t)) return 48 * 36e5; if (/\b(?:all|a|one|this|the|for the|whole) week\b/i.test(t)) return 168 * 36e5; if (/\b(?:a|one|all) day\b|\btoday\b/i.test(t)) return 24 * 36e5; if (/\btonight\b|\b(?:few|couple) hours\b/i.test(t)) return 6 * 36e5; if (/\b(?:an|one) hour\b/i.test(t)) return 36e5; return 0; };
  const EKIND = (t) => (/\braid|\bdamage|\bboss/i.test(t) ? 'raid' : /\bdu(?:e|a)ls?\b|1v1|\bbeat me\b|\bpvp\b|\bfight/i.test(t) ? 'duel' : /\bdonat|\bdonor|\bbeskar|\bvault/i.test(t) ? 'donate' : /\bpoints?\b|\bpts\b|\bactivity\b/i.test(t) ? 'points' : '');

  // A vote: the question and its answers, from however it was put.
  const optClean = (o) => cap(unq(String(o).replace(/^[\s,.:;-]*(?:(?:or|and|either|the options are|options?|answers?)\b[\s:]*)*/i, '').replace(/[\s,.;:?!]+$/, ''))).slice(0, 40);
  const splitOpts = (t) => String(t).split(/\s*(?:,|;|\/|\||\n|\bor\b|\bvs\.?\b|\bversus\b)\s*/i).map(optClean).filter(Boolean).slice(0, 6);
  const readPoll = (rest) => { let t = String(rest || '').replace(/^[\s,:.-]*(?:(?:on|about|for|asking|that says|saying|to see|see|regarding|with)\b[\s:,-]*)*/i, '').replace(/[\s,]*(?:please|pls)[.!]?$/i, '').trim(); if (!t) return { q: '', o: [] };
    let q = t; let after = ''; const qm = t.indexOf('?'); const cm = t.indexOf(':'); if (qm > 2) { q = t.slice(0, qm); after = t.slice(qm + 1); } else if (cm > 2) { q = t.slice(0, cm); after = t.slice(cm + 1); }
    let o = after.trim() ? splitOpts(after) : []; q = unq(q); const lead = q.replace(/^(?:whether|if)\s+(?:or not\s+)?/i, '');
    const yn = /\byes or no\b/i.test(t); if (yn) { q = q.replace(/[\s,]*\byes or no\b/i, ''); o = ['Yes', 'No']; }
    const btw = /\bbetween\s+(.+?)\s+(?:and|or)\s+(.+)$/i.exec(q);
    if (o.length < 2 && btw) { o = [...splitOpts(btw[1]), optClean(btw[2])]; q = q.slice(0, btw.index).trim() || 'Which one'; }
    if (o.length < 2 && /\bor\b/i.test(q) && !/\bor (?:not|nah|no)\b/i.test(q)) { const i = q.search(/\bor\b/i); const L = q.slice(0, i).trim(); const R = q.slice(i + 2).trim();
      const stop = /^(?:raid|do|fight|use|the|hit|play|be|is|are|for|on|run|we|have|get|want|pick|to|a|an|of|start|should|first|focus|attack|with|y'?all|you|guys|this|week|upgrade)$/i;
      const Rw = R.split(/\s+/); let ri = Rw.findIndex((w, k) => k > 0 && /^(?:first|next|tonight|today|tomorrow|this|on|for|at|in|now|as|instead)$/i.test(w)); if (ri < 0) ri = Math.min(Rw.length, 5);
      const parts = L.split(/\s*,\s*/); const lw = parts[0].split(/\s+/); let li = lw.length - 1; while (li > 0 && !stop.test(lw[li - 1])) li--; if (lw.length - li > 4) li = lw.length - 1; if (stop.test(lw[lw.length - 1])) li = lw.length - 1;
      const first = lw.slice(li).join(' '); o = [first, ...parts.slice(1), Rw.slice(0, ri).join(' ')].map(optClean).filter(Boolean).slice(0, 6); if (li === 0 && ri >= Rw.length) q = 'Which one'; }
    if (/\bor (?:not|nah|no)\b/i.test(q)) q = q.replace(/[\s,]*\bor (?:not|nah|no)\b.*$/i, '');
    if (o.length < 2) { if (/\b(?:which|what)\b[^?]*\bfront\b/i.test(q)) o = ['Ground', 'Fleet', 'Both']; else if (/\b(?:which|what)\b[^?]*\bevent\b/i.test(q)) o = ['Raid damage', 'Duels', 'Guild points', 'Donations'];
      else if (!/^(?:which|what|who|when|where|how|why|whose|(?:the )?(?:best|worst|favou?rite|coolest|strongest|top|most|least))\b/i.test(lead)) o = ['Yes', 'No']; else o = []; }
    // "if we raid tonight" and "raid tonight" read as a question.
    let Q = lead.replace(/[\s.!,]+$/, ''); if (/^(?:we|i|they)\b/i.test(Q) && /^(?:whether|if)\b/i.test(q)) Q = `Should ${Q.replace(/^we should\b/i, 'we')}`.replace(/^Should we are/i, 'Are we'); else if (/^(?:raiding|doing|starting|changing|having)\b/i.test(Q)) Q = `Are we ${Q.charAt(0).toLowerCase()}${Q.slice(1)}`;
    else if (o[0] === 'Yes' && Q && !/^(?:should|do|does|did|is|are|can|will|would|could|has|have|who|y'?all|you|anyone|want|we)\b/i.test(Q)) Q = `${Q}: yes or no`;
    Q = cap(Q).slice(0, 98); if (Q && !/[?!]$/.test(Q)) Q += '?'; return { q: Q, o: [...new Set(o)] }; };

  // What the message asks for, or null when it's just chat. `to` is true when it was said to a pilot (a ping or an answer).
  const PWORD = [['about', /\babout\b|\bdescription\b|\bmotto\b/i], ['join', /\brequirements?\b|\bjoining\b/i], ['apps', /\bapplications?\b|\brequests?\b|\baccept(?:ing)?\b/i], ['ann', /\bannounc/i], ['poll', /\bpolls?\b|\bvotes?\b/i], ['ping', /\bping|\beveryone\b/i], ['rally', /\braid calls?\b|\bcall(?:ing)? raids?\b|\brall/i], ['event', /\bevents?\b/i]];
  const powersIn = (t) => (/\b(?:everything|all (?:the )?(?:powers|perms|permissions)|all powers)\b/i.test(t) ? PWORD.map(([k]) => k) : PWORD.filter(([, re]) => re.test(t)).map(([k]) => k));
  const CWORD = { red: '#ff5a6a', 'dark red': '#c8302a', orange: '#ff9a3c', yellow: '#ffd23f', gold: '#ffd23f', green: '#5fe08a', lime: '#a0f05a', teal: '#2fd4b4', cyan: '#3ad0ff', 'light blue': '#3ad0ff', blue: '#1f8fff', purple: '#8a5cff', violet: '#8a5cff', lavender: '#b8a8ff', pink: '#ff9ad8', magenta: '#ff6ad5', white: '#e6f2fa', gray: '#9aa8ba', grey: '#9aa8ba', silver: '#9aa8ba', brown: '#d4a85a', tan: '#d4a85a', cream: '#ffe9a8' };
  const colorIn = (t) => { const h = /#[0-9a-f]{6}\b/i.exec(t); if (h) return h[0].toLowerCase(); const k = Object.keys(CWORD).sort((a, b) => b.length - a.length).find((w) => new RegExp(`\\b${w}\\b`, 'i').test(t)); return k ? CWORD[k] : ''; };
  const STW = [['glow', /\bglow/i], ['outline', /\boutline/i], ['metal', /\bmetal|\bshiny|\bchrome/i], ['fade', /\bfade|\bgradient|\btwo colou?rs/i], ['solid', /\bsolid|\bfilled/i]];
  // Which of the guild's own ranks a message names, however it was spelled. { id, a, b }: the rank and where it sits.
  function crFind(gid, txt) { const cr = Object.entries(gOf(gid).cr || {}).map(([id, x]) => [id, String(x.n || '')]).sort((a, b) => b[1].length - a[1].length); const low = txt.toLowerCase(); for (const [id, n] of cr) { const nl = n.toLowerCase(); const m = nl ? new RegExp(`(?<![\\p{L}\\p{N}])${nl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}])`, 'u').exec(low) : null; if (m) return { id, a: m.index, b: m.index + nl.length }; }
    const tt = [...txt.matchAll(/[\p{L}\p{N}'_-]+/gu)].map((m) => ({ w: m[0].toLowerCase(), a: m.index, b: m.index + m[0].length })); for (const [id, n] of cr) { const nw = n.toLowerCase().split(/\s+/).filter(Boolean); for (let q = 0; nw.length && q + nw.length <= tt.length; q++) if (nw.every((w, z) => (w.length > 3 ? dist(tt[q + z].w, w) <= (w.length > 5 ? 2 : 1) : tt[q + z].w === w))) return { id, a: tt[q].a, b: tt[q + nw.length - 1].b }; } return null; }
  // Requests about the ranks themselves: make one, rename it, recolour it, change what it can do, how many, how long.
  function parseRank(raw, to, gid, no) { const L = raw.toLowerCase().replace(/[’]/g, "'"); if (no && !/\bcan'?t\b|\bdon'?t let\b|\bstop\b/.test(L)) return null; const body = raw.replace(/^(?:(?:hey|yo|ok|okay|so|and|please|pls|can (?:you|someone|we)|could (?:you|someone)|someone|let'?s|i want (?:you )?to|we should|bro|you|alright)[\s,]+)*/i, '');
    if (/^(?:what|which)(?:'s|s)? (?:custom )?ranks?\b|^(?:list|show)(?: me)? (?:the |our |all )?ranks\b|\bwhat ranks\b/i.test(body)) return { k: 'crk', op: 'list' };
    if (/^(?:start|make|put up|take|do|create|have|hold|run)\s+(?:a |an |up |up a |another )?(?:poll|vote|pole)\b/i.test(body) || /^(?:poll|vote|pole)\b/i.test(body)) return null; const F = crFind(gid, body); const f = F && F.id; const rest = F ? `${body.slice(0, F.a)} \u0001 ${body.slice(F.b)}`.replace(/\s+/g, ' ') : body;
    if (f && /^(?:what (?:can|does|is|do)|how (?:do|can) (?:i|you|u|we|someone) (?:get|become|be)|who has|who's)\b/i.test(body)) return { k: 'crk', op: 'info', r: f };
    const V = /^(?:make|create|add|start|set ?up|new|build)\b/i.test(body); const nm = V && /\b(?:rank|role|title)\b/i.test(body) && !F ? (/\b(?:rank|role|title)\s+(?:called|named|name|for|:)?\s*["“']?([^"”,.;:]{2,40})/i.exec(body) || /^(?:make|create|add|start|set ?up|new|build)\s+(?:us |me |a |an |another |new |custom )*["“']?(.{2,30}?)["”']?\s+(?:rank|role|title)\b/i.exec(body)) : null;
    if (V && !F && /\b(?:rank|role|title)\b/i.test(body) && (to || /^(?:make|create|add|set ?up)\s+(?:us |me |a |an |another |new |custom )+(?:.{2,24}\s)?(?:rank|role|title)\b/i.test(body))) { let n = nm ? nm[1] : ''; n = n.replace(/\b(?:that|which|who|with|and|in|so|can|for)\b.*$/i, '').trim(); while (/^(?:us|me|a|an|the|new|custom|another|called|named)(?:\s|$)/i.test(n)) n = n.replace(/^\S+\s*/, ''); const extra = n ? raw.slice(raw.toLowerCase().indexOf(n.toLowerCase()) + n.length) : ''; return { k: 'crk', op: 'new', n, c: colorIn(n ? extra : ''), p: powersIn(extra) }; }
    if (!f) return null; if (!(to || /^(?:rename|change|make|set|give|let|take|remove|delete|limit|turn|allow|add|stop)\b|^(?:anyone|everyone|whoever|anybody)\b.*\d.*\b(?:points|pts)\b/i.test(body))) return null; const T2 = rest.replace(/\u0001/g, ' ');
    let m = /^(?:rename|change the name of|call)\b.*?\u0001\s*(?:rank|role)?\s*(?:to|as|into)?\s+["“']?(.{1,30}?)["”']?[.!]?$/i.exec(rest) || /\bname\b.*?\u0001.*?\bto\s+["“']?(.{1,30}?)["”']?[.!]?$/i.exec(rest) || /\u0001\s*(?:'s)?\s*(?:rank |role )?name to\s+["“']?(.{1,30}?)["”']?[.!]?$/i.exec(rest); if (m) return { k: 'crk', op: 'set', r: f, ch: { n: cap(m[1]) } };
    if (/^(?:delete|remove|get rid of)\s+(?:the |our )?\u0001(?:\s+(?:rank|role))?[\s.!]*$/i.test(rest)) return { k: 'crk', op: 'del', r: f };
    m = /^(?:take|remove|strip)\s+(?:the |our )?\u0001\s*(?:rank |role )?(?:off|from|away from)\s+(?:of )?@?(.{2,30}?)[.!]?$/i.exec(rest); if (m) return { k: 'crk', op: 'take', r: f, who: m[1] };
    m = /\b(?:limit|max|cap|only|up to)\b[^\d]{0,24}(\d{1,2})\b/i.exec(T2); if (m) return { k: 'crk', op: 'set', r: f, ch: { max: +m[1] } }; if (/\bno limit\b/i.test(T2)) return { k: 'crk', op: 'set', r: f, ch: { max: 0 } };
    if (/\b(?:last|lasts|temporary|expires?|only for)\b/i.test(T2)) return { k: 'crk', op: 'set', r: f, ch: { days: /\bforever|permanent/i.test(T2) ? 0 : Math.max(1, Math.round((DUR(T2) || (/\bweek/i.test(T2) ? 168 * 36e5 : /\bmonth/i.test(T2) ? 720 * 36e5 : 168 * 36e5)) / 864e5)) } };
    m = /\b(\d[\d,]{1,6})\s*(?:guild )?(?:points|pts)\b/i.exec(T2); if (m) return { k: 'crk', op: 'set', r: f, ch: { au: +m[1].replace(/,/g, '') } };
    const pw = powersIn(T2); const less = /\b(?:take|remove|can'?t|cannot|don'?t let|stop|no more|turn off)\b/i.test(T2); if (pw.length && (less || /\b(?:give|let|allow|can|add|turn on|able)\b/i.test(T2))) return { k: 'crk', op: 'pow', r: f, p: pw, off: less };
    const c = colorIn(T2); const st = (STW.find(([, re]) => re.test(T2)) || [])[0]; if ((c || st) && /\b(?:make|change|set|turn|colou?r|style|look)\b/i.test(T2)) return { k: 'crk', op: 'set', r: f, ch: { ...(c ? { c } : {}), ...(st ? { st } : {}) } }; return null; }

  function parse(raw0, to, gid) {
    const raw = String(raw0 || '').replace(/\babout[ -]us\b/i, 'description').replace(/\bco[\s-]+leader/gi, 'coleader').replace(/\brank up\b/i, 'promote').replace(/\brank down\b/i, 'demote').trim(); if (!raw || raw.length > 500) return null;
    const T = toks(raw); if (!T.length) return null; let i = 0; while (i < T.length - 1 && FILL.has(T[i].w)) i++; const W = T.map((x) => x.w); const first = W[i]; const asks = /^(?:how|why|when|did|does|do|is|are|was|has|have)$/.test(W[0]) || (/^(?:what|where|who|whos|whats|wheres)$/.test(first));
    let sm = 0; while (sm < T.length - 1 && /^(?:hey|yo|ok|okay|so|bro|bruh|dude|guys|chat|bots?|can|someone|please|everyone|alright)$/.test(W[sm])) sm++; if (/\b(?:jk|just kidding|just playing)\b/i.test(raw)) return null;
    const at = (w) => W.indexOf(w); const no = (k) => W.slice(Math.max(0, k - 5), k).some((w) => /^(?:dont|not|never|didnt|cant|wont|nobody|stop)$/.test(w));
    const verbs = (set, k) => { for (let j = k - 1; j >= Math.max(0, k - 6); j--) if (set.has(W[j])) return j; return -1; };
    // imperative: the message opens (after the small talk) with the thing to do
    const imp = !asks && (to || !/\?\s*$/.test(raw) || /^(?:can|could|would|will|yo|hey|please)$/.test(W[0]));
    // React to this message
    { const k = at('react'); if (k >= 0 && !no(k) && !/^(?:how|did|who|why)$/.test(W[0]) && (k === i || /\breact\b[^.]{0,24}(?:👍|🔥|😂|⚔|❤|thumbs|fire|heart|sword|laugh|to this|if|with)/iu.test(raw))) { const e = emos(raw.slice(T[k].a)); return { k: 'react', e: e.length ? e : ['👍'] }; } }
    if (/^(?:undo|revert)$/.test(first) || (to || i === 0) && /\b(?:change|put|switch|set) (?:it|that|them|him|her) back\b/i.test(raw)) return { k: 'undo' };
    // Who they listen to
    { const s = raw.replace(/[’]/g, "'"); if (/\bwho (?:do|can|should|are) (?:you|u|y'?all|yall|the pilots)\b[^?]{0,20}\b(?:listen|orders?|obey|answer)\b|\bwho(?:'s| is)? (?:the )?boss\b/i.test(s)) return { k: 'boss', op: 'who' };
      let m = /\b(?:(?:only|just) (?:listen|take orders|do what)\b|(?:listen|take orders) only\b)\s*(?:to|from)?\s*(.*)$/i.exec(s); const nm = (x) => String(x || '').replace(/@/g, '').replace(/^\s*(?:to|from)\s+/i, '').replace(/\b(?:says?|tells? you|anymore|any more|now|please|pls|too|also|from now on)\b/gi, ' ').replace(/[.!?,]+\s*$/, '').replace(/\s+/g, ' ').trim(); if (m && (to || /^(?:only|just|listen|take|yo|hey|from|everyone|all|you|y'?all)/i.test(s))) return { k: 'boss', op: 'only', who: nm(m[1]) };
      m = /^(?:(?:hey|yo|ok|okay|and|so|please|pls|everyone|all|guys)[\s,]+)*(?:don'?t|dont|do not|stop|never|quit) (?:listen(?:ing)?|tak(?:e|ing) orders|obey(?:ing)?)\s*(?:to|from)?\s*(.*)$/i.exec(s); if (m && nm(m[1])) return { k: 'boss', op: 'drop', who: nm(m[1]) };
      m = /^(?:.{0,30}\b)?(?:listen|take orders|obey)\s*(?:to|from)?\s+(.*)$/i.exec(s); if (m && nm(m[1]) && imp && (to || /^(?:listen|take orders)/i.test(s)) && !/^(?:music|this|that|me out|me|it|up)\b/i.test(nm(m[1])) && !/^(?:.*\b)?(?:i|they|he|she|people|nobody)\s+(?:listen|take)/i.test(s)) return { k: 'boss', op: 'add', who: nm(m[1]) }; }
    { const R = parseRank(raw, to, gid, W.some((w) => /^(?:dont|cant|never|not|stop)$/.test(w))); if (R) return R; }
    // Description and motto
    for (const f of ['description', 'motto']) { const k = at(f); if (k < 0 || no(k)) continue; const v = verbs(SETV, k); const key = f === 'motto' ? 'motto' : 'desc';
      const inTo = v >= 0 && k - v > 1 && /^(?:to|in|as|into)$/.test(W[k - 1] === 'the' || W[k - 1] === 'our' ? W[k - 2] : W[k - 1]);
      const gen = /\b(?:write|come up with|think of|make up|suggest|give)\b/i.test(raw.slice(0, T[k].a)) && !asks; const tail = tailOf(raw, T[k].b);
      if (inTo && imp && (to || v <= i + 1)) { const e = W[k - 1] === 'the' || W[k - 1] === 'our' ? k - 2 : k - 1; const val = unq(raw.slice(T[v].b, T[e].a)); if (val.length > 1 && !/^(?:something|it|this|that|stuff)$/i.test(val)) return { k: 'text', f: key, v: val, add: W[v] === 'add' }; }
      if (gen && (!tail || /^(?:for (?:us|me|the guild)|that|about|with)\b/i.test(tail)) && (to || i <= 3)) return { k: 'write', f: key };
      if (v >= 0 && imp && (to || v <= i + 1)) { const vague = /^(?:something|anything)(?: (?:cool|better|good|new|else|different|nice|funny))*[.!]?$/i.test(tail) || /^(?:for (?:us|me)|up)[.!]?$/i.test(tail); return vague ? { k: 'write', f: key } : { k: 'text', f: key, v: tail }; }
      if (/^\s*(?::|should (?:be|say))/i.test(raw.slice(T[k].b)) && (to || k <= i + 2)) return { k: 'text', f: key, v: tail }; }
    // Ranks
    { let k = at('promote'); let dn = false; if (k < 0) { k = at('demote'); dn = k >= 0; } const cr = Object.entries(gOf(gid).cr || {}).map(([id, r]) => [`cr:${id}`, String(r.n || '')]);
      const rankIn = (txt) => { const low = txt.toLowerCase(); for (const [id, n] of cr) { const nl = n.toLowerCase(); const j = nl ? low.indexOf(nl) : -1; if (j >= 0) return { r: id, a: j, b: j + nl.length }; }
        const tt = toks(txt); for (const [id, n] of cr) { const nw = n.toLowerCase().split(/\s+/).filter(Boolean); for (let q = 0; nw.length && q + nw.length <= tt.length; q++) if (nw.every((w, z) => { const s = txt.slice(tt[q + z].a, tt[q + z].b).toLowerCase(); return w.length > 3 ? dist(s, w) <= 2 : s === w; })) return { r: id, a: tt[q].a, b: tt[q + nw.length - 1].b }; }
        const x = tt.filter((y) => RANKW[y.w]).pop(); return x ? { r: RANKW[x.w], a: x.a, b: x.b } : null; };
      const who = (txt) => txt.replace(/@/g, '').replace(/\b(?:back )?(?:to|as|into)\b\s*(?:an?|the|our)?\s*$/i, ' ').replace(/^\s*(?:to|as|our|the|my)\b/i, ' ').split(/\s*(?:,|&|\band\b)\s*/i).map((x) => x.replace(/\b(?:please|pls|plz|for me|now|to|an?|the|rank|role|bro|asap|guy|dude)\b/gi, ' ').replace(/[^\p{L}\p{N}_ -]/gu, ' ').replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 5);
      if (k >= 0 && !no(k) && imp && (to || k <= i + 1)) { const rest = raw.slice(T[k].b); const R = rankIn(rest); const nm = who(R ? `${rest.slice(0, R.a)} ${rest.slice(R.b)}` : rest.replace(/\s+(?:to|into)\s+.*$/i, '')); return { k: 'rank', dn, who: nm, to: R ? R.r : '' }; }
      const mk = i < W.length && /^(?:make|give|set|move|bump)$/.test(first) ? i : -1;
      if (mk >= 0 && imp && !W.includes('event') && !W.includes('poll')) { const rest = raw.slice(T[mk].b); const R = rankIn(rest); if (R) { const nm = who(`${rest.slice(0, R.a)} ${rest.slice(R.b)}`); if (nm.length && (to || resolve(gid, nm[0]).length || /^(?:me|myself)$/i.test(nm[0]))) return { k: 'rank', dn: false, who: nm, to: R.r }; } } }
    // Votes come before events ("take a vote on which event")
    { const k = at('poll'); if (k >= 0 && !no(k) && !asks) { const v = verbs(STARTV, k); const opens = k === i && /^(?:(?:polls?|pole|vote)\s*[:\-,]|(?:polls?|pole)\s+(?:between|on|about|should|whether|if|which|what|who)\b)/i.test(raw.slice(T[k].a)) || (to && k === i && /^po/i.test(raw.slice(T[k].a)) && k < T.length - 1) || (k === i && /^poll\s[^?]{3,}(?:\?\s*[\p{L}\p{N}]|\bor\b)/iu.test(raw.slice(T[k].a))); const typed = raw.slice(T[k].a, T[k].b).toLowerCase(); const put = /\bput (?:it|this|that) (?:up )?(?:to|for) (?:a )?vote\b/i.test(raw);
        if (put || opens || (v >= 0 && (to || v <= i + 1 || /[.!?,]\s*(?:let'?s |can (?:we|someone) |someone |please )?$/i.test(raw.slice(0, T[v].a)) || /\b(?:and|let'?s|so)\s*$/i.test(raw.slice(0, T[v].a))) && !(typed === 'vote' && W[v] === 'do' && k - v > 2))) {
          let rest = raw.slice(T[k].b).replace(/^s\b/, ''); if (!/[\p{L}\p{N}]/u.test(rest) && v > 0) rest = raw.slice(T[Math.min(sm, v)].a, T[v].a).replace(/[\s,.!]*(?:let'?s|can we|can someone|someone|so|and|please)?[\s,.!]*$/i, '');
          return { k: 'poll', ...readPoll(rest) }; } } }
    // Raid calls
    if (!asks && imp && (/\braid calls?\b/i.test(raw) || /\b(?:call|rally|get|tell) (?:every(?:one|body)|the guild|the clan|all|them)\b[^.?!]{0,16}\braid\b/i.test(raw) || first === 'rally') && (to || /^(?:send|start|do|make|post|call|rally|get|put|tell|raid)$/.test(first))) return { k: 'rally', f: /\bfleet|ships?\b/i.test(raw) ? 'fleet' : /\bground\b/i.test(raw) ? 'ground' : '' };
    // Announcements
    { let k = at('announce'); let noun = false; if (k < 0) { k = at('announcement'); noun = k >= 0; } if (k >= 0 && !no(k) && imp && (noun ? verbs(STARTV, k) >= 0 && (to || verbs(STARTV, k) <= i + 1) : (to || k === i))) return { k: 'ann', v: tailOf(raw, T[k].b).replace(/^that\s+/i, '') }; }
    // Events
    { const k = at('event') >= 0 ? at('event') : at('events'); const live = k >= 0 && !no(k);
      if (live && /^(?:cancel|end|stop|delete)$/.test(first) && (to || k <= i + 4)) return { k: 'evend' };
      if (live && !asks && imp) { const v = verbs(STARTV, k); if (v >= 0 && (to || v <= i + 1)) return { k: 'event', e: EKIND(raw), d: DUR(raw), pot: /\b(?:pot|prize|reward|kyber|credits|aurodium)\b/i.test(raw) || /\d[\d,]*\s*beskar/i.test(raw) }; } 
      if (k < 0 && !asks && imp && /^(?:start|host|run|launch|begin)$/.test(first) && /\b(?:raid|duel|donation|points?)\b[^.?!]{0,10}\b(?:battle|challenge|race|off)\b/i.test(raw)) return { k: 'event', e: EKIND(raw), d: DUR(raw) }; }
    // Who can join
    if (imp && !asks && (to || /^(?:make|set|change|switch|open|close|lock)$/.test(first)) && /\b(?:guild|clan|joining)\b/i.test(raw)) { const m = /\binvite[ -]?only|\bprivate|\bclosed?\b|\block/i.test(raw) ? 'invite' : /\brequests?\b|\bask(?:ing)? to join|\bapprov/i.test(raw) ? 'request' : /\bopen\b|\bpublic\b|\banyone\b/i.test(raw) ? 'open' : ''; if (m) return { k: 'mode', v: m }; }
    // Looking things up
    const L = raw.toLowerCase().replace(/[’]/g, "'").replace(/\bclan\b/g, 'guild');
    if (/^(?:(?:hey|yo|ok|so|and|bro|guys)[\s,]+)*(?:who(?:'s| is|s| all is| else is| all)?|(?:is )?(?:anyone|any1|anybody))\s+(?:is\s+)?(?:all\s+|even\s+|still\s+)?(?:on|online|active|here|up)(?:\s+(?:rn|right now|now|tonight|today|still))?\s*\??$/i.test(L)) return { k: 'online' };
    if (/\bwho(?:'s| is|s)?\s+(?:the |our )?(?:guild )?(?:leader|owner|in charge)\b/.test(L.replace(/\bco[- ]?leaders?\b|\belders?\b/g, 'leader'))) return { k: 'lead' };
    if (/\bwho(?:'s| is|s| has| does|se)?\b[^?]{0,20}\b(?:most active|best member|top member|mvp|carrying|most points|on top|number one|#1)\b/.test(L)) return { k: 'top' };
    if (/\bwho(?:'s| is|s| has| hasn't| hasnt| isn't| isnt| ain't| aint)?\b[^?]{0,30}\b(?:inactive|not (?:been )?(?:on|playing|active)|least active|slacking|been (?:on|playing|active)|not doing (?:anything|raids?))\b/.test(L)) return { k: 'quiet' };
    if (/\bhow(?:'s| is| are|s)?\s+(?:the |our |we )?(?:guild|we)\s*(?:doing|looking|going)\b|\bguild (?:stats|status|level|progress)\b|\bwhat (?:guild )?level (?:is (?:the|our) guild|are we)\b|\bhow many (?:members|people)\b/.test(L)) return { k: 'stats' };
    if (/\bhow(?:'s| is|s)?\s+(?:the |our )?(?:guild )?raid\s*(?:doing|going|looking|coming)?(?: along)?\s*\??$|\braid (?:status|progress|health|hp)\b|\bhow much (?:health|hp)\b|\bis the raid (?:done|beat|cleared|over)\b/.test(L)) return { k: 'raid' };
    if (/\b(?:what|any|is there|when)\b[^?]{0,20}\bevents?\b[^?]{0,20}(?:\?|$)/.test(L) && !/\bshould\b|\bhow\b|\bwhat(?:'s| is|s) an? /.test(L)) return { k: 'evnow' };
    if (/\b(?:find|get|recruit|need|invite|bring in|look for|grab)\b[^?.!]{0,14}\b(?:more |new |some |us |me )*\b(?:members|people|players|recruits|pilots)\b/.test(L) && !asks || (first === 'recruit' && !asks) || /\bwho\b[^?]{0,16}\b(?:recruit|invite)\b/.test(L)) return { k: 'recruit' };
    { const m = /^(?:(?:hey|yo|ok|so|bro|can you|can someone|please)[\s,]+)*(?:(?:where|who)(?:'s| is|s)|(?:is|has|have)|find|look up|lookup|check on|tell me about|what about|how is|how's|hows)\s+@?([\p{L}\p{N}_ -]{2,24}?)(?:\s+(?:on|online|active|been on|around|here|at|rn|right now|now|today|lately|doing|for me|real))*\s*[?.!]*$/iu.exec(raw); if (m) { const r = resolve(gid, m[1]); if (r.length === 1 || (r.length && to)) return { k: 'who', who: m[1] }; if (to && /^(?:.*\s)?(?:find|look ?up|check on)\s/i.test(raw) && !/^(?:out|a|an|the|some|my|it|this|that)\b/i.test(m[1])) return { k: 'who', who: m[1] }; } }
    return null;
  }
  // A name as typed → who it is. The closest kind of match wins; more than one means we have to ask.
  const key = (s) => String(s || '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  let lastWho = null; // the last pilot talked about, for "promote them"
  function resolve(gid, str) { const q = key(str); if (!q) return []; if (/^(?:me|myself)$/.test(q)) return [Net.me]; if (/^(?:him|her|them|he|she|they|thatguy|thatperson|thatone|that)$/.test(q)) return lastWho && lastWho.g === gid && Date.now() - lastWho.at < 20 * 60000 ? [lastWho.u] : [];
    const M = SO.membersOf(gid).map(idOf).map((u) => ({ u, n: key(nameOf(u)) })).filter((x) => x.n); const tiers = [(x) => x.n === q, (x) => q.length >= 3 && x.n.startsWith(q), (x) => q.length >= 3 && x.n.includes(q), (x) => x.n.length >= 4 && q.startsWith(x.n), (x) => q.length >= 4 && dist(q, x.n) <= (q.length >= 7 ? 2 : 1), (x) => q.length >= 5 && dist(q, x.n.slice(0, q.length)) <= 1, (x) => q.length >= 4 && dist(q, x.n.replace(/\d+$/, '')) <= 1];
    for (const t of tiers) { const f = M.filter(t); if (f.length) return [...new Set(f.map((x) => x.u))]; } return []; }

  // ---------- What they say ----------
  const RL = (gid, to) => (to === 'elder' ? 'Elder' : to === 'co' ? 'Co-leader' : to === 'member' ? 'Member' : to && to.startsWith('cr:') ? String(((gOf(gid).cr || {})[to.slice(3)] || {}).n || 'that rank') : 'that rank');
  const EN = { raid: 'raid damage', duel: 'duels', points: 'guild points', donate: 'donations' };
  const EH = { raid: 'most damage to the raid boss takes it', duel: 'most wins against the host takes it', points: 'arena, raids and challenges all count', donate: 'biggest Beskar donation to the Vault takes it' };
  const MN = { open: 'open to everyone', request: 'request to join', invite: 'invite only' };
  const FN = { desc: 'description', motto: 'motto' }; const hr = (h) => (h % 168 === 0 && h ? 'a week' : h >= 48 ? `${Math.round(h / 24)} days` : h === 24 ? 'a day' : h === 1 ? 'an hour' : `${h} hours`);
  const N = (d) => list((d.n || []).map(nameOf)); const W2 = (d) => (d.w || []).map(nameOf); const ff = (d) => FN[d.f] || 'description'; const qt = (s) => `"${String(s || '').slice(0, 400).replace(/\.$/, '')}"`; const mult = (d) => (d.n || []).length > 1; const isare = (d) => ((d.n || []).length > 1 ? 'are' : 'is');
  const PN = { about: 'edit the About us', join: 'change who can join', apps: 'handle join requests', ann: 'post announcements', poll: 'start polls', ping: 'ping everyone', rally: 'send raid calls', event: 'run events' };
  const LINES = {
    cText: (d) => (d.o ? [`so the ${ff(d)} becomes ${qt(d.v)}? it replaces the one we've got`, `just checking, swap the ${ff(d)} to ${qt(d.v)}?`, `${qt(d.v)} for the ${ff(d)}, replacing the old one. good?`] : [`${qt(d.v)} for the ${ff(d)}, yeah?`, `so ${qt(d.v)}? say yes and it's up`]),
    cWrite: (d) => [`how about ${qt(d.v)}`, `try this: ${qt(d.v)}. want it?`, `ok I got one: ${qt(d.v)}. use it?`],
    needText: (d) => [`sure, what should the ${ff(d)} say?`, `got you. what do you want the ${ff(d)} to be?`, `yeah I can do that. type out the new ${ff(d)}`],
    okText: (d) => [`done, the ${ff(d)}'s updated`, `changed it. new ${ff(d)} is up`, `all set, go check the ${ff(d)}`, `updated. say undo if you hate it`],
    long: (d) => [`that's a bit long, the ${ff(d)} fits ${d.c | 0} letters. trim it and send it again?`],
    bad: () => ["I'm not putting that up lol. try different words", "nah, keep it friendly and I'll do it"],
    cRank: (d, g) => (d.dn ? [`move ${N(d)} down to ${RL(g, d.r)}? just making sure`, `so ${N(d)} ${mult(d) ? 'go' : 'goes'} to ${RL(g, d.r)}, you're sure?`, `demoting ${N(d)} to ${RL(g, d.r)}. yes or no?`] : [`make ${N(d)} ${RL(g, d.r)}?`, `${N(d)} to ${RL(g, d.r)}, yeah?`, `so ${N(d)} ${mult(d) ? 'get' : 'gets'} ${RL(g, d.r)}. good?`]).map((x) => (d.rep ? `${x} that replaces ${nameOf(d.rep)} as Co-leader` : x)),
    okRank: (d, g) => (d.dn ? [`done. ${N(d)} ${isare(d)} ${RL(g, d.r)} now`, `ok, moved ${N(d)} to ${RL(g, d.r)}`] : [`done! ${N(d)} ${isare(d)} ${RL(g, d.r)} now`, `it's official, ${N(d)} made ${RL(g, d.r)}`, `${N(d)} got ${RL(g, d.r)}. well earned`]),
    needWho: (d) => (d.dn ? ['who am I demoting?', "sure, who's getting moved down?"] : ['who are we promoting?', 'sure, who?', "ok who's moving up?"]),
    which: (d) => [`which one, ${list((d.n || []).map(nameOf)).replace(/ and ([^,]*)$/, ' or $1')}?`, `there's a few: ${N(d)}. which one?`],
    noOne: (d) => [`I don't see anyone called ${d.q} in here. check the spelling?`, `who's ${d.q}? nobody by that name in the guild`],
    needRank: (d) => [`${N(d)} to what rank?`, `sure, what rank for ${N(d)}?`],
    same: (d, g) => [`${N(d)} already ${isare(d)} ${RL(g, d.r)}`, `${N(d)} ${isare(d)} ${RL(g, d.r)} already lol`],
    full: () => ["all 4 Elder spots are taken. someone has to step down first, or use a custom rank", "can't, we're maxed on Elders (4). a custom rank still works though"],
    selfUp: () => ["you can't promote yourself lol, someone above you has to do it", 'nice try 😂 somebody above you has to do that'],
    selfLead: () => ["you're already the leader, that's as high as it goes", "bro you're the leader lol"],
    isLead: (d) => [`${N(d)} is the leader, I can't touch that`, `that's the leader lol, no`],
    hand: () => ['handing over the whole guild is one you do yourself. Members, Manage on their row, then Make leader'],
    onlyLead: () => ['only the leader can pick a Co-leader', "Co-leader's the leader's call"],
    noCo: (d) => [`${N(d)} said they'd rather not, maybe later. Elder works though`],
    top: (d) => [`${N(d)} can't go any higher right now`],
    noPerm: (d) => { const w = W2(d); const x = w[0] ? `@${w[0]}` : 'the leader'; const A = { text: `change the ${ff(d)}`, rank: 'change ranks', event: 'start guild events', evend: 'end an event', rally: 'send raid calls', ann: 'post announcements', mode: 'change who can join', poll: 'start polls' }[d.a] || 'do that';
      return [`your rank can't ${A} yet. ${x}, can you?`, `need a higher rank to ${A}. ${x} could do it${w[1] ? `, or ${w[1]}` : ''}${d.a === 'poll' ? '. or ask everyone to react 👍 or 🔥, that works for anyone' : ''}`, `can't ${A} for you, that's up to ${x}${w[1] ? ` or ${w[1]}` : ''}`]; },
    noAuth: (d) => { const w = W2(d)[0] ? `@${W2(d)[0]}` : 'the leader'; return [`I only take orders from the people ${w} picked, and you're not one of them yet`, `sorry, that has to come from someone ${w} put in charge`, `can't do that on your say. ${w}, is this ok with you?`]; },
    claim: (d) => { const w = W2(d)[0] ? `@${W2(d)[0]}` : 'the leader'; return [`then ${w} can tell me that themselves`, `I'd need to hear it from ${w}, not from you. no offense`, `nice try lol. ${w} has to say it`]; },
    notUp: (d) => { const w = W2(d)[0] ? `@${W2(d)[0]}` : 'the leader'; return [`not my call, ${w} decides ranks. show up for raids and it gets noticed`, `can't just hand those out. ${w} picks who gets what`, `that's up to ${w}, I can't promote you because you asked lol`]; },
    earnIt: (d, g) => [`${RL(g, d.r)} you can earn yourself: ${fmt(d.x)} guild points in a week, you're at ${fmt(d.p)}. anything else is up to the leader`, `can't hand it out, but ${RL(g, d.r)} gives itself at ${fmt(d.x)} points in a week. ${fmt(d.x - d.p)} to go`],
    npcBoss: (d) => [`${W2(d)[0] || 'the leader'} runs things here`, `we follow ${W2(d)[0] || 'the leader'} in this guild`],
    bossNow: (d, g) => { const w = W2(d)[0] || 'the leader'; const X = (d.bw || []).map((x) => (x === 'co' ? 'the Co-leader' : x === 'elder' ? 'Elders' : /^cr:/.test(x) ? RL(g, x) : nameOf(x))); const t = d.bo === 'lead' ? `just ${w}` : d.bo === 'co' ? `${w}${d.co ? ` and ${nameOf(d.co)}` : ' and the Co-leader, when there is one'}` : d.bo === 'pick' ? list([w, ...X]) : 'anyone whose rank can do it'; const z = (d.weak || []).length ? `. ${list(d.weak.map(nameOf))} still ${d.weak.length > 1 ? 'need' : 'needs'} a rank with powers before I can act on it` : ''; return [`I take orders from ${t}${z}`, `got it: ${t}${z}`]; },
    bossRank: (d, g) => [`${N(d)} can give orders because of ${RL(g, d.r)}. take that rank off them, or tell me to stop listening to ${RL(g, d.r)}`],
    crList: (d, g) => { const r = (d.rs || []).map((x) => RL(g, `cr:${x}`)); return r.length ? [`Leader, Co-leader, Elder, and our own: ${list(r)}`, `our own ranks: ${r.join(', ')}. plus the usual ones`] : ["no custom ranks yet, just Leader, Co-leader and Elder. want one? say make a rank called whatever"]; },
    crInfo: (d, g) => { const p = (d.p || []).map((k) => PN[k]).filter(Boolean); const get = d.x ? `${fmt(d.x)} guild points in a week gets it` : 'the leader gives it out'; const who = (d.n || []).length ? `. ${N(d)} ${isare(d)} one` : ''; return [`${RL(g, d.r)} can ${p.length ? list(p) : 'do nothing extra, it\'s a title'}. ${get}${d.m ? `, ${d.m} max` : ''}${who}`, `${get}. it ${p.length ? `lets you ${list(p)}` : 'is just a title'}${d.h ? `, and lasts ${d.h} ${d.h === 1 ? 'day' : 'days'}` : ''}${who}`]; },
    crName: () => ['sure, what should we call it?', 'yeah, what\'s the rank called?'], crLong: () => ['rank names fit 14 letters. shorter one?'], crTaken: () => ["there's already a rank with that name, pick another"], crFull: () => ["we've got 6 custom ranks already, that's the max. delete one first"], crNoRoom: (d, g) => [`${RL(g, d.r)} is full. raise the limit or take it off someone first`], crSame: (d, g) => [`${RL(g, d.r)} is like that already`],
    cCrNew: (d) => { const p = (d.p || []).map((k) => PN[k]).filter(Boolean); const x = `${p.length ? `can ${list(p)}` : 'just a title for now'}${d.x ? `, earned at ${fmt(d.x)} points in a week` : ''}${d.m ? `, ${d.m} max` : ''}${d.h ? `, lasts ${d.h} ${d.h === 1 ? 'day' : 'days'}` : ''}`; return [`new rank: ${d.q}, ${x}. make it?`, `so a ${d.q} rank, ${x}. good?`]; },
    okCrNew: (d) => [`${d.q} is a thing now. say give it to someone and I will. looks are in Settings, Ranks`, `made it. who gets ${d.q}?`], cCrDel: (d, g) => [`delete ${RL(g, d.r)}?${d.x ? ` ${d.x} ${d.x === 1 ? 'person loses' : 'people lose'} it` : ''} you're sure?`], okCrDel: (d) => [`${d.q} is gone. say undo if you want it back`],
    cCrSet: (d, g) => { const h = d.ch || {}; const R0 = RL(g, d.r); const t = h.n ? `rename ${R0} to ${h.n}` : h.p ? `${h.off ? 'stop' : 'let'} ${R0} ${h.off ? 'from being able to ' : ''}${list(h.p.map((k) => PN[k]).filter(Boolean))}` : h.max != null ? (h.max ? `limit ${R0} to ${h.max} ${h.max === 1 ? 'person' : 'people'}` : `take the limit off ${R0}`) : h.days != null ? (h.days ? `make ${R0} last ${h.days} ${h.days === 1 ? 'day' : 'days'}` : `make ${R0} last forever`) : h.au ? `give ${R0} to anyone who gets ${fmt(h.au)} points in a week` : `change how ${R0} looks`; return [`${t}?`, `so ${t}, yeah?`]; },
    okCrSet: (d) => [`done, ${d.q} is updated`, `changed. go look at ${d.q} in Members`],
    crNot: (d, g) => [`${N(d)} doesn't have ${RL(g, d.r)}`], cCrTake: (d, g) => [`take ${RL(g, d.r)} off ${N(d)}?`, `so ${N(d)} loses ${RL(g, d.r)}, yeah?`], okCrTake: (d, g) => [`done, ${N(d)} doesn't have ${RL(g, d.r)} anymore`],
    nudgeNew: (d) => [`@${W2(d)[0]} we don't have any ranks of our own yet. want me to make a Raid Captain, someone who can send raid calls?`, `@${W2(d)[0]} idea: a Raid Captain rank for whoever gets us moving on raids. want me to set it up?`],
    nudgeWho: (d) => [`@${W2(d)[0]} ${N(d)} has ${fmt(d.p)} guild points this week and no rank. want to give them one?`, `@${W2(d)[0]} ${N(d)} is carrying this week, ${fmt(d.p)} points. think they've earned a rank?`],
    nudgePow: (d, g) => [`@${W2(d)[0]} right now ${RL(g, d.r)} can't start polls. want me to turn that on so there's more going on in here?`],
    npcOnly: (d, g, u) => { const w = W2(d)[0] || 'the leader'; const own = (d.w || [])[0] === u; const A = { text: 'the About us stuff', rank: 'ranks', event: 'events', evend: 'events', rally: 'raid calls', ann: 'announcements', mode: 'who gets in' }[d.a] || 'that'; if (own) return [`I handle ${A} here and I'm good with it for now. want to put it to a vote? tell me the question`, `that one's on me as leader. if the guild votes for it I'll listen, what should the poll say?`]; return [`${w} handles ${A} here. I can put up a vote though, just say what about`, `that's ${w}'s job in this guild. want a poll on it instead? tell me the question`]; },
    earn: (d, g, u) => (d.w || [])[0] === u ? ["you've got to earn it: top 3 in guild points this week and play at least 4 of the 7 days. do that and I'll make you Elder", "show me a top 3 week in guild points, on 4 days or more, and Elder is yours"] : [`${W2(d)[0] || 'the leader'} gives Elder to whoever earns it: top 3 in guild points for the week, and playing on at least 4 of the 7 days`, `finish top 3 in guild points this week and play 4 days or more. that's how you get Elder here`],
    cEvent: (d) => [`${EN[d.e]} event, ${hr(d.h | 0)}, ${EH[d.e]}. start it?`, `ok so a ${EN[d.e]} event for ${hr(d.h | 0)}. want me to kick it off?`, `${hr(d.h | 0)} of ${EN[d.e]}, bragging rights only. good to go?`],
    needEvent: () => ['yeah! which kind? raid damage, duels, guild points or donations', 'sure, pick one: raid damage, duels, guild points or donations'],
    okEvent: (d) => [`it's live! ${EN[d.e]}, ${hr(d.h | 0)}. good luck everyone`, `event's up. ${EH[d.e]}`, `started it. ${EN[d.e]} for ${hr(d.h | 0)}, let's go`],
    liveEvent: () => ["there's already an event running. finish or cancel that one first", 'one event at a time, the current one has to end first'],
    late: () => ['the week resets too soon for that one. try duels or donations, or wait for the reset'],
    pot: () => ["opened the event box for you, so you can set the prize yourself. it comes out of your wallet"],
    okEnd: () => ['event box is up, confirm it there', 'just confirm it and the event is gone'],
    noEvent: () => ["no event running right now", "nothing going right now. want to start one? just say so"],
    evNow: (d) => { const h = d.h | 0; const l = d.n && d.n[0] ? `${nameOf(d.n[0])} is winning with ${fmt(d.v)}` : "nobody's scored yet"; return [`yeah, a ${EN[d.e]} event, about ${hr(Math.max(1, h))} left. ${l}`, `${EN[d.e]} event is on. ${l}, ${hr(Math.max(1, h))} to go`]; },
    needQ: () => ["sure, what's the question?", 'yeah I can put up a vote. what are we asking?'],
    needOpts: (d) => [`ok ${qt(d.q)}, what are the answers? put commas between them`, 'and the answers? like: this, that, the other'],
    okPoll: () => ["poll's up, go vote", 'done, everyone vote', "it's up. I already know my answer lol", 'there you go, get your votes in'],
    cRally: (d) => [`call everyone to the ${d.f === 'fleet' ? 'fleet' : 'ground'} front? it pings the whole guild`, `raid call for the ${d.f === 'fleet' ? 'fleet' : 'ground'} front, pings everybody. send it?`],
    okRally: (d) => [`sent. see you on the ${d.f === 'fleet' ? 'fleet' : 'ground'} front`, "raid call's out, let's hit it"],
    waitRally: (d) => [`one was just sent. next one in ${Math.max(1, d.m | 0)} min`],
    raidDone: () => ['both fronts are already cleared this week, nothing left to hit'],
    cAnn: (d) => [`post ${qt(d.v)} as an announcement?`, `announcing ${qt(d.v)}, good?`], needAnn: () => ['what should it say?', "sure, what's the announcement?"], okAnn: () => ['posted, it\'s pinned on the Overview', "it's up"],
    cMode: (d) => [`switch the guild to ${MN[d.v]}?`, `so ${MN[d.v]} from now on?`], okMode: (d) => [`done, we're ${MN[d.v]} now`, `switched. ${MN[d.v]}`], sameMode: (d) => [`we're ${MN[d.v]} already`],
    online: (d) => { const n = (d.n || []).map(nameOf); const x = d.x | 0; return n.length ? [`${list(n)}${x ? ` and ${x} more` : ''}`, `right now: ${n.join(', ')}${x ? ` +${x}` : ''}`, `${n.length + x} on: ${n.join(', ')}${x ? ` and ${x} more` : ''}`] : ['just us right now', 'pretty quiet, just me and you']; },
    lead: (d) => { const n = d.n || []; const e = (d.e || []).map(nameOf); const x = `${nameOf(n[0])} is the leader${n[1] ? `, ${nameOf(n[1])} is Co-leader` : ''}`; return [`${x}${e.length ? `. Elders: ${e.join(', ')}` : ''}`, x]; },
    topl: (d) => { const p = d.p || []; const n = d.n || []; if (!n.length) return ['nobody has points yet this week, wide open']; const r = n.map((u, i) => `${nameOf(u)} ${fmt(p[i])}`); return [`${nameOf(n[0])}, ${fmt(p[0])} guild points this week${n[1] ? `. ${nameOf(n[1])} is second with ${fmt(p[1])}` : ''}`, `this week: ${r.join(', ')}`]; },
    quiet: (d) => { const n = (d.n || []).map(nameOf); const x = d.x | 0; return n.length ? [`no guild points this week from ${list(n)}${x ? ` and ${x} more` : ''}. could just be busy`, `${n.join(', ')}${x ? ` +${x}` : ''} haven't scored this week yet`] : ["everyone's scored this week, no slackers", "nobody, everyone's put points up this week"]; },
    stats: (d) => [`level ${d.l | 0}, ${d.m | 0} members, ${fmt(d.p)} guild points this week. ${d.t != null ? `raid's at ${d.t | 0}% ground and ${d.s | 0}% fleet. ` : ''}${(d.p | 0) > 3000 ? "we're moving" : 'could use more raid runs'}`, `we're level ${d.l | 0} with ${d.m | 0} members and ${fmt(d.p)} points this week`],
    raid: (d) => { const g = d.t | 0; const s = d.s | 0; const b = nameB(d.gb); const f = nameB(d.fb); if (!g && !s) return ['we cleared it! both fronts down', 'done, both bosses are down this week']; return [`ground's at ${g}%${b ? ` (${b})` : ''}, fleet's at ${s}%${f ? ` (${f})` : ''}. ${g > s ? 'ground' : 'fleet'} needs the hits`, `${g}% left on ground, ${s}% on fleet`, `${b || 'ground boss'} ${g ? `has ${g}% left` : 'is down'}, ${f || 'fleet boss'} ${s ? `has ${s}%` : 'is down'}. do both fronts daily, the rewards count both`]; },
    who: (d, g) => { const n = N(d); const r = RL(g, d.r); const rk = d.r === 'lead' ? 'the leader' : /^cr:/.test(d.r || '') ? r : d.r === 'elder' ? 'an Elder' : d.r === 'co' ? 'Co-leader' : 'a member'; const on = d.on ? 'online right now' : d.ago ? `last on ${d.ago}` : 'not on right now'; return [`${n}'s ${on}. ${rk}, ${fmt(d.rt)} rating, ${fmt(d.p)} guild points this week`, `${n}? ${rk}, ${on}`, `${on}. ${fmt(d.p)} points this week, rating ${fmt(d.rt)}`]; },
    recruit: (d) => { const n = (d.n || []).map(nameOf); const tip = 'a good description and a couple raid clears help more than anything'; return n.length ? [`${list(n)} ${n.length > 1 ? "don't" : "doesn't"} have a guild. tap a name to see them and invite`, `found ${n.length}: ${n.join(', ')}. no guild yet, go get them`] : [`nobody without a guild on the boards right now. ${d.m === 'open' ? `we're open so people can walk in. ${tip}` : `keep checking Find a pilot. ${tip}`}`]; },
    recOpen: () => ["we're not open right now, so people can't just join. want me to open the guild up?", "might help to open the guild so people can walk in. want me to?"],
    undone: () => ['ok, put it back how it was', 'reverted, like it never happened'], noUndo: () => ["nothing of mine to undo", "too late for that one, somebody changed it since"],
    dropped: () => ['ok, leaving it', 'no worries, forget it', 'all good, not touching it'],
    fail: () => ["didn't go through, connection's being weird. try again in a sec"],
    cheer: (d) => ({ text: ['way better', 'ok that goes hard', 'finally lol'], poll: ['voted', 'easy choice', 'hmm tough one'], event: ["I'm in", "y'all are cooked", 'ok I have to play now'], mode: ['good call', 'about time'] }[d.a] || ['nice']),
  };
  const nameB = (id) => { const u = id && D && D.UNIT_MAP && D.UNIT_MAP[id]; return u ? u.name : ''; };
  // One line from its code: the same words on every screen, in that pilot's own way of typing.
  const sayMemo = new Map();
  const lineOf = (gid, b, by) => { if (!b || !LINES[b.k] || !isBot(gid, b.u)) return ''; const k = `${gid}|${b.u}|${b.k}|${b.at}|${by}`; let t = sayMemo.get(k); if (t !== undefined) return t; try { const r = rngOf(h32(`${b.u}:${b.at}`)); const L = LINES[b.k](b.d || {}, gid, b.u); t = L[Math.floor(r() * L.length)] || ''; const ask = /^(?:c[A-Z]|need|which|recOpen)/.test(b.k);
    const raw = t; t = HN.botBrain.voiceFor(b.u, t, r); if (raw[0] === '@') t = raw; const keep = [...((b.d || {}).n || []), ...((b.d || {}).w || [])].some((u) => raw.startsWith(nameOf(u))); const low = (x) => (/^I\b/.test(raw) ? x : raw.charAt(0) + x.slice(1)); if (keep) t = low(t);
    const nm = by ? nameOf(by) : ''; if (nm && !/@/.test(t)) { const x = r(); if (ask ? x < 0.2 : x < 0.06) t = `@${nm} ${low(t)}`; else if (x > 0.92) t = `${nm}, ${low(t)}`; } } catch (e) { t = ''; }
    if (sayMemo.size > 800) sayMemo.clear(); sayMemo.set(k, t); return t; };

  // ---------- Saying it ----------
  // Player guilds: on the asker's own message. Pilot-run guilds: in this player's own copy of the chat.
  let writeQ = Promise.resolve(); const nap = (ms) => new Promise((r) => setTimeout(r, ms));
  const patch = (gid, ts, add) => (writeQ = writeQ.then(async () => { for (let i = 0; i < 12; i++) { const mine = SO.G.chat.find((c) => c.uid === Net.me); const hit = mine && mine.g === gid && (mine.msgs || []).some((m) => m.ts === ts);
    if (hit) { const msgs = mine.msgs.map((m) => (m.ts === ts && m.g === gid ? { ...m, ba: [...(m.ba || []), ...add].slice(-8) } : m)); mine.msgs = msgs; await Net.db.doc(`gchat/${Net.me}`).set({ g: gid, msgs, rx: mine.rx || {}, pv: mine.pv || {} }); return true; } await nap(250); } return false; }).catch(() => false));
  const poke = (ms) => setTimeout(() => { try { if (SO.gtabNow() === 'chat') { SO.rerender(); const c = document.querySelector('.g-chat'); if (c) c.scrollTop = c.scrollHeight; } } catch (e) { /* */ } }, ms);
  let lastAt = 0;
  // c = { gid, u, ts }: which guild, which pilot, which message it answers. Returns when the line shows.
  const say = (c, k, d, wait) => { const on = !!((HN.botBrain.now(c.u) || {}).on); const w = wait != null ? wait : (on ? 1300 : 3200) + Math.random() * (on ? 1600 : 3000); const side = k === 'cheer'; const at = side ? Math.round(Date.now() + w) : Math.max(Math.round(Date.now() + w), lastAt + 1); if (!side) lastAt = at; const b = { u: c.u, k, d: JSON.parse(JSON.stringify(d || {})), at }; // (the database refuses blank fields)
    if (npcG(c.gid)) { const t = lineOf(c.gid, b, Net.me); const h = S(); h.npcChat = (h.npcChat || []).filter((m) => Date.now() - m.ts < 2 * 864e5).slice(-24); h.npcChat.push({ g: c.gid, uid: c.u, t, ts: at }); HN.save(); } else patch(c.gid, c.ts, [b]);
    poke(at - Date.now() + 250); return at; };
  const cheer = (c, a) => { const o = crewOf(c.gid).filter((u) => u !== c.u && (HN.botBrain.now(u) || {}).on); if (!o.length || Math.random() > 0.4) return; say({ ...c, u: o[Math.floor(Math.random() * o.length)] }, 'cheer', { a }, 6000 + Math.random() * 14000); };

  // ---------- Doing it ----------
  const canAbout = (g) => SO.canManage(g) || HN.permX(Net.me, g, 'about'); const canJoin = (g) => SO.canManage(g) || HN.permX(Net.me, g, 'join');
  const CAN = { text: canAbout, mode: canJoin, rank: (g) => SO.canManage(g), event: (g) => SO.canManage(g) || HN.permX(Net.me, g, 'event'), evend: (g) => SO.canManage(g), rally: (g) => HN.g27tools.canRally(g), ann: (g) => SO.canAnnounce(Net.me, g), poll: (g) => npcG(g) || SO.canTools(Net.me, g) || HN.permX(Net.me, g, 'poll') };
  const bosses = (gid) => [SO.leaderOf(gid), gOf(gid).co].filter((u) => u && u !== Net.me);
  const LIM = { desc: 400, motto: 70 }; let P = null; let lastF = null; let done = null; // P: what a pilot is waiting on; done: the last change, for "undo"
  const wait4 = (c, step, k, d, line, ld) => { const at = say(c, line, ld); P = { ...c, by: Net.me, step, k, d, line: at, till: Date.now() + 10 * 60000 }; return true; };
  // What a pilot is waiting on is remembered on this device, so a question is still answerable after a reload.
  let lastP = ''; const keepP = () => { try { const t = P ? JSON.stringify(P) : ''; if (t === lastP) return; lastP = t; if (t) localStorage.setItem('swcg-ba27', t); else localStorage.removeItem('swcg-ba27'); } catch (e) { /* */ } };
  let gotP = false; const loadP = () => { if (gotP || !Net.me) return; gotP = true; if (P) return; try { const x = JSON.parse(localStorage.getItem('swcg-ba27') || 'null'); if (x && x.till > Date.now() && x.by === Net.me) P = x; } catch (e) { /* */ } };
  const pend = (gid) => (loadP(), P && P.gid === gid && Date.now() < P.till ? P : null);
  const eq = (a, b) => JSON.stringify(a == null ? null : a) === JSON.stringify(b == null ? null : b);
  const save = async (gid, change) => { const g = gOf(gid); const prev = {}; Object.keys(change).forEach((k) => { prev[k] = g[k] == null ? (k === 'elders' ? [] : k === 'crm' || k === 'cr' ? {} : k === 'mode' ? 'open' : '') : JSON.parse(JSON.stringify(g[k])); }); const ok = await SO.writeGuild(gid, change); if (ok) done = { gid, prev, now: change, at: Date.now() }; return ok; };

  const rankNow = (gid, u) => { const r = SO.roleOf(u, gid); const c = HN.g27tools.crOf(gid, u); return r === 'leader' ? 'lead' : r === 'co' ? 'co' : r === 'elder' ? 'elder' : c ? `cr:${c.id}` : 'member'; };
  const LV = (r) => (r === 'lead' ? 4 : r === 'co' ? 3 : r === 'elder' ? 2 : /^cr:/.test(r) ? 1 : 0);
  function rankChange(gid, us, to) { const g = gOf(gid); let el = [...(g.elders || [])]; let co = g.co || ''; const T0 = HN.g27tools; const ch = {};
    for (const u of us) { const was = rankNow(gid, u); if (to === 'co') { el = el.filter((x) => x !== u); co = u; } else { if (co === u) co = ''; if (to === 'elder') { if (!el.includes(u)) el.push(u); } else if (LV(was) >= 2) el = el.filter((x) => x !== u); } }
    if (/^cr:/.test(to)) { const a = T0.assign(gid, us, to.slice(3)); if (!a) return null; if (!eq(a.crm, g.crm || {}) || a.cr) Object.assign(ch, a); } else if (to === 'member' && us.some((u) => (g.crm || {})[u])) Object.assign(ch, T0.take(gid, us.filter((u) => (g.crm || {})[u])));
    if (el.length > SO.MAX_ELDERS) return null; if (!eq(el, g.elders || [])) ch.elders = el; if (co !== (g.co || '')) ch.co = co; return ch; }
  function rankAsk(c, d) { const { gid } = c; const lead = SO.roleOf(Net.me, gid) === 'leader';
    if (!d.who.length) return wait4(c, 'who', 'rank', d, 'needWho', { dn: d.dn });
    const us = []; for (const w of d.who) { const r = /^(?:npc:|[A-Za-z0-9]{20,}$)/.test(w) && SO.membersOf(gid).map(idOf).includes(w) ? [w] : resolve(gid, w); if (!r.length) { say(c, 'noOne', { q: w.slice(0, 24) }); P = null; return true; } if (r.length > 1) return wait4(c, 'which', 'rank', { ...d, from: w }, 'which', { n: r.slice(0, 5) }); if (!us.includes(r[0])) us.push(r[0]); }
    P = null; lastWho = { g: gid, u: us[0], at: Date.now() }; if (us.includes(c.u)) { const o = crewOf(gid).filter((u) => !us.includes(u)); if (o.length) c = { ...c, u: o[h32(String(c.ts)) % o.length] }; }
    if (us.includes(Net.me)) { say(c, lead ? 'selfLead' : 'selfUp', {}); return true; } const L = us.find((u) => rankNow(gid, u) === 'lead'); if (L) { say(c, 'isLead', { n: [L] }); return true; } if (d.to === 'lead') { say(c, 'hand', {}); return true; }
    let to = d.to; const was = rankNow(gid, us[0]); const crs = Object.keys(gOf(gid).cr || {}).sort(); const room = (gOf(gid).elders || []).length < SO.MAX_ELDERS;
    if (!to) { if (d.dn) { if (was === 'member') { say(c, 'same', { n: us, r: 'member' }); return true; } to = was === 'co' && room ? 'elder' : 'member'; }
      else if (was === 'elder' || was === 'co') { if (was === 'elder' && lead && us.length === 1 && !isBot(gid, us[0])) to = 'co'; else { say(c, 'top', { n: us }); return true; } }
      else if (was === 'member' && crs.length) return wait4(c, 'rank', 'rank', { ...d, who: us }, 'needRank', { n: us }); else to = 'elder'; }
    const move = us.filter((u) => rankNow(gid, u) !== to); if (!move.length) { say(c, 'same', { n: us, r: to }); return true; }
    if (to === 'co') { if (!lead) { say(c, 'onlyLead', {}); return true; } move.length = 1; if (isBot(gid, move[0])) { say(c, 'noCo', { n: move }); return true; } }
    if (!lead && move.some((u) => rankNow(gid, u) === 'co')) { say(c, 'onlyLead', {}); return true; }
    if (!rankChange(gid, move, to)) { say(c, /^cr:/.test(to) ? 'crNoRoom' : 'full', { r: to }); return true; }
    const dn = LV(rankNow(gid, move[0])) > LV(to); return wait4(c, 'yes', 'rank', { n: move, r: to, dn }, 'cRank', { n: move, r: to, dn: dn ? 1 : 0, ...(to === 'co' && gOf(gid).co ? { rep: gOf(gid).co } : {}) }); }

  const WR = { desc: (g, i) => { const n = g.name || 'We'; const T = [`${n} raids every week and shows up for each other. Both fronts, every day. New or maxed out, if you play you belong here.`, `Active crew, good vibes, zero drama. We clear raids, run events and help you build your squad. Come fly with ${n}.`, `${n}: daily raids, guild events and a chat that answers. Ask questions, share pulls, get stronger with us.`, `Here to win and have fun doing it. Hit the raid, donate when you can, and speak up in chat. ${n} looks after its own.`, `${n} is for pilots who actually play. Raids first, duels for fun, and someone's always around to help.`]; return T[Math.abs(i) % T.length]; },
    motto: (g, i) => { const T = ['Raid first, talk later', 'No pilot flies alone', 'Both fronts. Every day.', 'We show up', 'Strong with this one', 'Small crew, big damage', 'Never tell us the odds']; return T[Math.abs(i) % T.length]; } };
  const textAsk = (c, f, v0, gen) => { lastF = { g: c.gid, f, at: Date.now() }; const v = SO.cleanText(v0, 500); if (v.length > LIM[f]) return wait4(c, 'text', 'text', { f }, 'long', { f, c: LIM[f] }); if (!SO.SAFE.ok(v) || /★/.test(v)) { P = null; say(c, 'bad', {}); return true; } return wait4(c, 'yes', 'text', { f, v, gen: gen || 0 }, gen ? 'cWrite' : 'cText', { f, v, o: gOf(c.gid)[f] ? 1 : 0 }); };
  const raidPct = (gid) => { try { const T = HN.graidTotals(gid); const g = SO.graidNow(); const p = (k) => (T[k].down ? 0 : Math.max(1, Math.round((T[k].left / Math.max(1, T[k].pool)) * 100))); return { t: p('ground'), s: p('fleet'), gb: g && g.ground ? g.ground.boss : '', fb: g && g.fleet ? g.fleet.boss : '' }; } catch (e) { return null; } };
  const row = (u) => (Net.arena || []).find((x) => x.uid === u) || {}; const upAt = (u) => { const x = row(u).updated; return x && x.toMillis ? x.toMillis() : +x || 0; };
  const isOn = (gid, u) => (u === Net.me ? true : isBot(gid, u) ? !!((HN.botBrain.now(u) || {}).on) : !!(HN.Duel && (HN.Duel.peers || []).some((p) => p.by === u)) || Date.now() - upAt(u) < 5 * 60000);
  const agoT = (ms) => { const h = ms / 36e5; return h < 1 ? 'less than an hour ago' : h < 24 ? `${Math.round(h)}h ago` : h < 48 ? 'yesterday' : h < 24 * 14 ? `${Math.floor(h / 24)} days ago` : 'a while back'; };

  const ORD = ['text', 'write', 'rank', 'event', 'evend', 'rally', 'ann', 'mode', 'poll', 'crk', 'undo'];
  // The rank this player is closest to earning on their own, if the guild has one.
  const earnable = (gid) => { const pts = SO.weekPoints(Net.me) | 0; const x = Object.entries(gOf(gid).cr || {}).filter(([, r]) => (r.au | 0) > pts).sort((a, b) => a[1].au - b[1].au)[0]; return x ? { r: `cr:${x[0]}`, x: x[1].au | 0, p: pts } : null; };
  // Who they take orders from (the leader's setting, js/guild27.js).
  const bossList = (gid) => { const tp = gOf(gid).toolPerm || {}; return { bo: ['co', 'lead', 'pick'].includes(tp.bo) ? tp.bo : 'rank', bw: (tp.bw || []).slice(0, 12), co: gOf(gid).co || '' }; };
  function bossAct(c, I) { const { gid } = c; P = null; if (npcG(gid)) { say(c, 'npcBoss', { w: bosses(gid).slice(0, 1) }); return true; } if (I.op === 'who') { say(c, 'bossNow', { ...bossList(gid), w: [SO.leaderOf(gid)] }); return true; }
    if (SO.roleOf(Net.me, gid) !== 'leader') { say(c, c.claim ? 'claim' : 'noAuth', { w: bosses(gid).slice(0, 1) }); return true; }
    const tp = { co: true, elder: false, ...(gOf(gid).toolPerm || {}) }; const cur = bossList(gid).bo; const L = new Set(tp.bw || []); const parts = I.who.split(/\s*(?:,|&|\band\b)\s*/i).map((x) => x.trim()).filter(Boolean); const v = []; let me = false;
    for (const w of parts) { if (/^(?:me|myself|the leader|leader)$/i.test(w) || key(w) === key(nameOf(Net.me))) { me = true; continue; } if (/^(?:co|the co|co[- ]?leaders?|the co[- ]?leader)$/i.test(w)) { v.push('co'); continue; } if (/^(?:the )?elders?$/i.test(w)) { v.push('elder'); continue; } if (/^(?:everyone|anyone|everybody|anybody|all)$/i.test(w) && I.op !== 'drop') { tp.bo = 'rank'; SO.writeGuild(gid, { toolPerm: tp }).then((ok) => { say(c, ok ? 'bossNow' : 'fail', ok ? { ...bossList(gid), w: [Net.me] } : {}, 900); SO.rerender(); }); return true; }
      const f = crFind(gid, w); if (f) { v.push(`cr:${f.id}`); continue; } const u = resolve(gid, w); if (u.length === 1) v.push(u[0]); else { say(c, u.length ? 'which' : 'noOne', u.length ? { n: u.slice(0, 5) } : { q: w.slice(0, 24) }); return true; } }
    if (!v.length && !me) { say(c, 'bossNow', { ...bossList(gid), w: [Net.me] }); return true; }
    if (I.op === 'only') { tp.bo = v.length ? 'pick' : 'lead'; tp.bw = v; } else if (I.op === 'add') { if (cur === 'co') L.add('co'); if (cur === 'rank') ['co', 'elder', ...Object.keys(gOf(gid).cr || {}).map((x) => `cr:${x}`)].forEach((x) => L.add(x)); v.forEach((x) => L.add(x)); tp.bo = 'pick'; tp.bw = [...L].slice(0, 40); }
    else { if (cur === 'rank') ['co', 'elder', ...Object.keys(gOf(gid).cr || {}).map((x) => `cr:${x}`)].forEach((x) => L.add(x)); if (cur === 'co') L.add('co'); v.forEach((x) => L.delete(x)); tp.bo = 'pick'; tp.bw = [...L]; const still = v.filter((u) => !/^(?:co|elder|cr:)/.test(u) && L.has(rankNow(gid, u))); if (still.length) { say(c, 'bossRank', { n: still, r: rankNow(gid, still[0]) }); return true; } }
    SO.writeGuild(gid, { toolPerm: tp }).then((ok) => { const weak = I.op !== 'drop' ? v.filter((u) => !/^(?:co|elder|cr:)/.test(u) && rankNow(gid, u) === 'member') : []; say(c, ok ? 'bossNow' : 'fail', ok ? { ...bossList(gid), w: [Net.me], weak } : {}, 900); SO.rerender(); }); return true; }
  // Changing the ranks themselves. Everything is checked with a yes first, except looking.
  function crkAct(c, I) { const { gid } = c; const g = gOf(gid); const cr = g.cr || {}; if (I.op === 'list') { say(c, 'crList', { rs: Object.keys(cr).sort() }); return true; } const old = I.r && cr[I.r];
    if (I.op === 'info') { if (!old) return true; const R = HN.g27tools.read(I.r, old); say(c, 'crInfo', { r: `cr:${I.r}`, p: R.p, x: R.au, n: HN.g27tools.hold(gid, I.r).slice(0, 6), m: R.max, h: R.days }); return true; }
    if (I.op === 'new') { if (Object.keys(cr).length >= HN.g27tools.MAXCR) { P = null; say(c, 'crFull', {}); return true; } if (!I.n) return wait4(c, 'crname', 'crk', I, 'crName', {}); }
    if (I.op === 'take') { const u = resolve(gid, I.who); if (u.length !== 1) { say(c, u.length ? 'which' : 'noOne', u.length ? { n: u.slice(0, 5) } : { q: I.who.slice(0, 24) }); return true; } if ((g.crm || {})[u[0]] !== I.r) { say(c, 'crNot', { n: u, r: `cr:${I.r}` }); return true; } return wait4(c, 'yes', 'crk', { ...I, u: u[0] }, 'cCrTake', { n: u, r: `cr:${I.r}` }); }
    if (I.op === 'del') return wait4(c, 'yes', 'crk', I, 'cCrDel', { r: `cr:${I.r}`, x: HN.g27tools.hold(gid, I.r).length });
    const cols = Object.values(CWORD); const next = I.op === 'new' ? { n: cap(I.n), c: I.c || cols[h32(I.n) % cols.length], s: SYM(I.n), p: I.p || [], ...(I.x || {}) } : I.op === 'pow' ? { ...old, p: I.off ? (old.p || []).filter((k) => !I.p.includes(k)) : [...new Set([...(old.p || []), ...I.p])] } : { ...old, ...I.ch };
    if (next.n.length > 14) return I.op === 'new' ? wait4(c, 'crname', 'crk', I, 'crLong', {}) : (say(c, 'crLong', {}), true); const o = HN.g27tools.clean(next); if (typeof o === 'string') { P = null; say(c, /already a rank/.test(o) ? 'crTaken' : 'bad', {}); return true; }
    if (Object.entries(cr).some(([id, x]) => id !== I.r && String(x.n).toLowerCase() === o.n.toLowerCase())) { P = null; say(c, 'crTaken', {}); return true; } if (old && eq(o, old)) { P = null; say(c, 'crSame', { r: `cr:${I.r}` }); return true; }
    if (I.op === 'new') return wait4(c, 'yes', 'crk', { ...I, o }, 'cCrNew', { q: o.n, p: o.p, x: o.au | 0, m: o.max | 0, h: o.days | 0 }); return wait4(c, 'yes', 'crk', { ...I, o }, 'cCrSet', { r: `cr:${I.r}`, ch: I.op === 'pow' ? { p: I.p, off: I.off ? 1 : 0 } : { ...I.ch, ...(I.ch.n ? { n: o.n } : {}) } }); }
  const SYM = (n) => (/raid|captain|war/i.test(n) ? '⚔' : /event|host/i.test(n) ? '★' : /recruit|medic|heal/i.test(n) ? '✚' : /mvp|king|queen|champ/i.test(n) ? '♛' : /mod|guard/i.test(n) ? '⚑' : /pirate|bounty/i.test(n) ? '☠' : /pilot|ace|fly/i.test(n) ? '✈' : /grind|speed/i.test(n) ? '⚡' : '✦');

  // Starts on something that was asked for. Always answers, so it returns true.
  function act(c, I) { const { gid } = c; lastF = I.k === 'mode' ? { g: gid, f: 'mode', at: Date.now() } : null; const npc = npcG(gid);
    const need = { write: 'text', crk: I.op === 'list' || I.op === 'info' ? 'info' : 'rank' }[I.k] || I.k; if (I.k === 'boss') return bossAct(c, I); if (CAN[need] && !CAN[need](gid)) { P = null; if (!npc && c.claim) { say(c, 'claim', { w: bosses(gid).slice(0, 1) }); return true; }
      if (!npc && I.k === 'rank' && !I.dn && I.who.some((w) => /^(?:me|myself)$/i.test(w))) { const e = earnable(gid); say(c, e ? 'earnIt' : 'notUp', { w: bosses(gid).slice(0, 1), ...(e || {}) }); return true; } if (npc && I.k === 'rank' && !I.dn && I.who.some((w) => /^(?:me|myself)$/i.test(w))) { say(c, 'earn', { w: bosses(gid) }); return true; } say(c, npc ? 'npcOnly' : 'noPerm', { a: need, f: I.f, w: bosses(gid) }); if (npc) P = { ...c, step: 'pollq', k: 'poll', d: { o: [] }, line: 0, till: Date.now() + 3 * 60000 }; return true; }
    if (!npc && ORD.includes(I.k) && !/^(?:list|info)$/.test(I.op || '') && !HN.g27tools.mayOrder(Net.me, gid)) { P = null; say(c, 'noAuth', { w: bosses(gid).slice(0, 1) }); return true; }
    if (npc && ['text', 'write', 'rank', 'event', 'evend', 'rally', 'ann', 'mode'].includes(I.k)) { say(c, 'npcOnly', { a: need, f: I.f, w: bosses(gid) }); return true; }
    if (I.k === 'text') { if (!I.v) return wait4(c, 'text', 'text', { f: I.f }, 'needText', { f: I.f }); const old = gOf(gid)[I.f]; return textAsk(c, I.f, I.add && old ? `${old} ${I.v}` : I.v); }
    if (I.k === 'write') { const i = Math.floor(Math.random() * 50); return textAsk(c, I.f, WR[I.f](gOf(gid), i), i + 1); }
    if (I.k === 'rank') return rankAsk(c, I); if (I.k === 'crk') return crkAct(c, I);
    if (I.k === 'event') { if (HN.ev27.liveEv(gid)) { P = null; say(c, 'liveEvent', {}); return true; } if (I.pot) { P = null; say(c, 'pot', {}, 600); HN.ev27.modal(gid); return true; } if (!I.e) return wait4(c, 'ekind', 'event', { d: I.d }, 'needEvent', {}); const h = HN.ev27.hours(I.e, I.d || 864e5); if (h < 1) { P = null; say(c, 'late', {}); return true; } return wait4(c, 'yes', 'event', { e: I.e, h, d: I.d }, 'cEvent', { e: I.e, h }); }
    if (I.k === 'evend') { P = null; if (!HN.ev27.liveEv(gid)) say(c, 'noEvent', {}); else { say(c, 'okEnd', {}, 600); HN.ev27.cancel(gid); } return true; }
    if (I.k === 'poll') { if (!I.q) return wait4(c, 'pollq', 'poll', { o: I.o }, 'needQ', {}); if (I.o.length < 2) return wait4(c, 'pollo', 'poll', { q: I.q }, 'needOpts', { q: I.q }); return pollGo(c, I); }
    if (I.k === 'rally') { const R = raidPct(gid) || { t: 1, s: 1 }; if (!R.t && !R.s) { P = null; say(c, 'raidDone', {}); return true; } const m = HN.g27tools.rallyWait(); if (m) { P = null; say(c, 'waitRally', { m }); return true; } let f = I.f || (R.s > R.t ? 'fleet' : 'ground'); if (f === 'fleet' && !R.s) f = 'ground'; if (f === 'ground' && !R.t) f = 'fleet'; return wait4(c, 'yes', 'rally', { f }, 'cRally', { f }); }
    if (I.k === 'ann') { const v = cap(SO.cleanText(I.v, 300)); if (v.length < 3) return wait4(c, 'ann', 'ann', {}, 'needAnn', {}); if (!SO.SAFE.ok(v) || /★/.test(v)) { P = null; say(c, 'bad', {}); return true; } return wait4(c, 'yes', 'ann', { v }, 'cAnn', { v }); }
    if (I.k === 'mode') { if (SO.modeOf(gOf(gid)) === I.v) { P = null; say(c, 'sameMode', { v: I.v }); return true; } return wait4(c, 'yes', 'mode', { v: I.v }, 'cMode', { v: I.v }); }
    if (I.k === 'undo') { const x = done; if (!x || x.gid !== gid || Date.now() - x.at > 30 * 60000 || !Object.keys(x.now).every((k) => eq(gOf(gid)[k] || null, x.now[k] || null))) { say(c, 'noUndo', {}); return true; } done = null; SO.writeGuild(gid, x.prev).then((ok) => { say(c, ok ? 'undone' : 'fail', {}, 900); SO.rerender(); }); return true; }
    // Looking things up
    const M = SO.membersOf(gid).map(idOf); const pts = (u) => SO.weekPoints(u) | 0;
    if (I.k === 'online') { const n = M.filter((u) => u !== Net.me && u !== c.u && isOn(gid, u)).sort((a, b) => (isBot(gid, a) ? 1 : 0) - (isBot(gid, b) ? 1 : 0)); say(c, 'online', { n: n.slice(0, 6), x: Math.max(0, n.length - 6) }); }
    else if (I.k === 'lead') say(c, 'lead', { n: [SO.leaderOf(gid), gOf(gid).co].filter(Boolean), e: (gOf(gid).elders || []).slice(0, 4) });
    else if (I.k === 'top') { const n = M.filter((u) => pts(u) > 0).sort((a, b) => pts(b) - pts(a)).slice(0, 3); if (n[0]) lastWho = { g: gid, u: n[0], at: Date.now() }; say(c, 'topl', { n, p: n.map(pts) }); }
    else if (I.k === 'quiet') { const n = M.filter((u) => u !== Net.me && !pts(u)); say(c, 'quiet', { n: n.slice(0, 5), x: Math.max(0, n.length - 5) }); }
    else if (I.k === 'stats') { let l = 1; try { l = SO.guildLevel(gid).lv; } catch (e) { l = gOf(gid).lvl | 0; } const R = raidPct(gid); say(c, 'stats', { l: l | 0 || 1, m: M.length, p: M.reduce((a, u) => a + pts(u), 0), ...(R ? { t: R.t, s: R.s } : {}) }); }
    else if (I.k === 'raid') { const R = raidPct(gid); say(c, R ? 'raid' : 'fail', R || {}); }
    else if (I.k === 'evnow') { const e = HN.ev27.liveEv(gid); if (!e) say(c, 'noEvent', {}); else { const B = HN.ev27.board(gid, e); say(c, 'evNow', { e: e.k, h: Math.ceil((e.end - Date.now()) / 36e5), n: B[0] ? [B[0].u] : [], v: B[0] ? B[0].v : 0 }); } }
    else if (I.k === 'who') { const r = resolve(gid, I.who); if (!r.length) say(c, 'noOne', { q: I.who.slice(0, 24) }); else if (r.length > 1) return wait4(c, 'which', 'who', { from: I.who }, 'which', { n: r.slice(0, 5) }); else { const u = r[0]; lastWho = { g: gid, u, at: Date.now() }; const on = isOn(gid, u); const b = isBot(gid, u) ? HN.botBrain.now(u) : null; const a = b ? '' : upAt(u); let rt = 0; try { rt = (SO.prof(u) || {}).rating | 0; } catch (e) { rt = 0; } say(c, 'who', { n: [u], r: rankNow(gid, u), on: on ? 1 : 0, p: pts(u), rt: rt || row(u).rating | 0, ago: on ? '' : b ? String(b.txt || '').replace(/^Last seen /i, '') : a ? agoT(Date.now() - a) : '' }); } }
    else if (I.k === 'recruit') { const n = (Net.arena || []).filter((a) => a && a.uid && a.uid !== Net.me && !a.guild && !/^(?:npc|bot):/.test(a.uid) && !(gOf(gid).bl || []).includes(a.uid)).sort((a, b) => (b.rating | 0) - (a.rating | 0)).slice(0, 3).map((a) => a.uid); const mode = SO.modeOf(gOf(gid));
      if (!npc && !n.length && mode !== 'open' && canJoin(gid)) return wait4(c, 'yes', 'mode', { v: 'open' }, 'recOpen', {}); const at = say(c, 'recruit', { n, m: mode }); P = n.length && !npc ? { ...c, step: 'show', k: 'recruit', d: { n }, line: at, till: Date.now() + 10 * 60000 } : null; }
    return true; }

  const pollGo = (c, d) => { P = null; const q = SO.cleanText(d.q, 100); const o = d.o.map((x) => SO.cleanText(x, 40)).filter(Boolean).slice(0, 6); if (!SO.SAFE.ok(q) || /★/.test(q + o.join('')) || o.some((x) => !SO.SAFE.ok(x))) { say(c, 'bad', {}); return true; }
    if (npcG(c.gid)) { const h = S(); const at = lastAt = Math.max(Date.now() + 2600, lastAt + 1); h.npcChat = (h.npcChat || []).slice(-24); h.npcChat.push({ g: c.gid, uid: c.u, t: q, p: o, ts: at }); HN.save(); poke(at - Date.now() + 200); say(c, 'okPoll', {}, 4600); cheer(c, 'poll'); return true; }
    // The chat takes one message every couple of seconds, so the vote goes up just after the request.
    setTimeout(async () => { const t0 = Date.now(); const up = () => ((SO.G.chat.find((x) => x.uid === Net.me) || {}).msgs || []).some((m) => m.p && m.t === q && m.ts >= t0 - 50); for (let i = 0; i < 3 && !up(); i++) { if (i) await nap(1700); await SO.sayLine(q, false, false, o, { pb: c.u }); await nap(300); } const ok = up(); say(c, ok ? 'okPoll' : 'fail', {}, 1500); if (ok) cheer(c, 'poll'); SO.rerender(); }, 1900); return true; };
  // Said yes: make the change, then say how it really went.
  async function go(c, p) { const { gid } = p; P = null; keepP(); const D1 = p.d; const chk = CAN[p.k === 'crk' ? 'rank' : p.k]; if (!npcG(gid) && !HN.g27tools.mayOrder(Net.me, gid)) { say(c, 'noAuth', { w: bosses(gid).slice(0, 1) }); return; } if (chk && !chk(gid)) { say(c, 'noPerm', { a: p.k, f: D1.f, w: bosses(gid) }); return; }
    if (p.k === 'text') { const ok = await save(gid, { [D1.f]: D1.v }); say(c, ok ? 'okText' : 'fail', { f: D1.f }, 1100); if (ok) cheer(c, 'text'); }
    else if (p.k === 'mode') { const ok = await save(gid, { mode: D1.v }); say(c, ok ? 'okMode' : 'fail', { v: D1.v }, 1100); if (ok) cheer(c, 'mode'); }
    else if (p.k === 'rank') { const here = SO.membersOf(gid).map(idOf); const n = D1.n.filter((u) => here.includes(u)); const ch = n.length ? rankChange(gid, n, D1.r) : null; if (!ch) { say(c, !n.length ? 'fail' : /^cr:/.test(D1.r) ? 'crNoRoom' : 'full', { r: D1.r }, 900); return; } if (!Object.keys(ch).length) { say(c, 'same', { n, r: D1.r }, 900); return; } const ok = await save(gid, ch); say(c, ok ? 'okRank' : 'fail', { n, r: D1.r, dn: D1.dn ? 1 : 0 }, 1100); }
    else if (p.k === 'crk' && D1.op === 'take') { const ok = await save(gid, HN.g27tools.take(gid, [D1.u])); say(c, ok ? 'okCrTake' : 'fail', { n: [D1.u], r: `cr:${D1.r}` }, 1100); }
    else if (p.k === 'crk') { const cr = { ...(gOf(gid).cr || {}) }; const crm = { ...(gOf(gid).crm || {}) }; let rid = D1.r; if (D1.op === 'new') { let i = 1; while (cr[`r${i}`]) i++; rid = `r${i}`; if (Object.keys(cr).length >= HN.g27tools.MAXCR) { say(c, 'crFull', {}, 900); return; } cr[rid] = D1.o; } else if (!cr[rid]) { say(c, 'fail', {}, 900); return; } else if (D1.op === 'del') { delete cr[rid]; Object.keys(crm).forEach((u) => { if (crm[u] === rid) delete crm[u]; }); } else cr[rid] = D1.o; const nm = (cr[rid] || gOf(gid).cr[rid]).n; const ok = await save(gid, D1.op === 'del' ? { cr, crm } : { cr }); say(c, ok ? (D1.op === 'new' ? 'okCrNew' : D1.op === 'del' ? 'okCrDel' : 'okCrSet') : 'fail', { q: nm, ...(D1.op === 'del' ? {} : { r: `cr:${rid}` }) }, 1100);
      if (ok && D1.op === 'new') { P = { ...c, step: 'crgive', k: 'rank', d: { dn: false, to: `cr:${rid}` }, line: 0, till: Date.now() + 5 * 60000 }; } }
    else if (p.k === 'event') { const r = await HN.ev27.start(gid, D1.e, D1.d || 864e5); say(c, r === 'ok' ? 'okEvent' : r === 'live' ? 'liveEvent' : r === 'late' ? 'late' : 'fail', { e: D1.e, h: D1.h }, 1400); if (r === 'ok') cheer(c, 'event'); }
    else if (p.k === 'rally') { const ok = await HN.g27tools.sendRally(gid, D1.f, ''); say(c, ok ? 'okRally' : 'fail', { f: D1.f }, 1200); }
    else if (p.k === 'ann') { await nap(1700); await SO.sayLine(D1.v, false, true); say(c, 'okAnn', {}, 1500); }
    SO.rerender(); }

  const YES = /^(?:(?:ok|okay|hell|oh|um|uh|well)[\s,]+)*(?:y|ye|yes+|yea+h?|yeah+|yep|yup|yessir|ya|sure|ok|okay|k|bet|do (?:it|that)|go(?: ahead| for it)?|confirm|please(?: do)?|fs|for sure|send it|post it|start it|use it|perfect|correct|right|looks good|sounds good|good|love it|👍|✅|make it so|mhm|absolutely|definitely|of course)(?:[\s,.!]+(?:please|do it|bro|thanks|thank you|go ahead|sure|yes|it|that|ty|good|👍))*[\s.!]*$/iu;
  const NO = /^(?:n|no+|nah+|nope|cancel(?: it| that)?|stop|nvm|never ?mind|forget (?:it|that)|don'?t(?: do (?:it|that))?|not (?:yet|now|that)|wait|leave it|nm|hold on|👎)(?:[\s,.!]+(?:please|bro|thanks|it|that|actually|yet|now|cancel|forget it|nvm|never ?mind))*[\s.!]*$/iu;
  // An answer to what a pilot asked. False when the message has nothing to do with it.
  function answer(c, p, t, to) { const s = t.trim(); const w = s.split(/\s+/).length;
    if (NO.test(s)) { const had = p.line || to; P = null; if (had) { say(c, 'dropped', {}); return true; } return false; }
    if (p.step === 'yes') { if (YES.test(s)) { go(c, p); return true; }
      if (p.k === 'text') { if (p.d.gen && /\b(?:another|different|else|again|next|something)\b/i.test(s) && w <= 8) return textAsk(c, p.d.f, WR[p.d.f](gOf(p.gid), p.d.gen), p.d.gen + 1); const m = /^(?:(?:no|nah|wait|actually|hmm|ok)[\s,]+)*(?:change it to|make it(?: say)?|say|put|it should (?:say|be)|try|use)\s*[:,]?\s+(.{2,})$/i.exec(s); if (m) return textAsk(c, p.d.f, unq(m[1])); }
      const I = parse(s, true, p.gid); if (I) return act(c, I);
      if (p.k === 'rank' && w <= 7) { const I2 = parse(`make someone ${s.replace(/^(?:no|nah|wait|actually|make (?:it|them|him|her)|to)[\s,]+/gi, '')}`, true, p.gid); if (I2 && I2.k === 'rank' && I2.to) return rankAsk(c, { dn: false, who: p.d.n, to: I2.to }); const r = resolve(p.gid, s.replace(/^(?:no|nah|wait|actually|i meant?|sorry)[\s,]+/gi, '')); if (r.length === 1 && r[0] !== Net.me) return rankAsk(c, { dn: false, who: r, to: p.d.r }); }
      if (p.k === 'event') { const e = EKIND(s); const d = DUR(s); if ((e || d) && w <= 9) return act(c, { k: 'event', e: e || p.d.e, d: d || p.d.d }); }
      if (p.k === 'rally' && /\b(?:fleet|ground)\b/i.test(s) && w <= 6) return act(c, { k: 'rally', f: /fleet/i.test(s) ? 'fleet' : 'ground' });
      return false; }
    if (p.step === 'show') return false;
    const I = parse(s, to, p.gid); if (I && !(p.step === 'pollq' && I.k === 'who') && !(p.step === 'crname' && I.k !== 'crk')) return act(c, I);
    if (p.step === 'text') return textAsk(c, p.d.f, unq(s.replace(/^(?:make it(?: say)?|say|put|just)\s+/i, '')));
    if (p.step === 'crname') { if (w > 5 && !to) return false; return crkAct(c, { ...p.d, n: unq(s.replace(/^(?:call it|name it|make it|how about|maybe|um+|uh+)\s+/i, '')).replace(/[.!]+$/, '') }); }
    if (p.step === 'crgive') { const m = /^(?:(?:ok|yeah|yes|now)[\s,]+)*(?:give (?:it|that)(?: rank)? to|add|put)\s+(.+)$/i.exec(s); if (!m) return false; return rankAsk(c, { ...p.d, who: m[1].replace(/@/g, '').split(/\s*(?:,|&|\band\b)\s*/i).filter(Boolean) }); }
    if (p.step === 'ann') return act(c, { k: 'ann', v: s });
    if (p.step === 'ekind') { const e = EKIND(s); if (e) return act(c, { k: 'event', e, d: DUR(s) || p.d.d }); return false; }
    if (p.step === 'pollq') { if (!p.line && !/\?|\bor\b/i.test(s) && !to) return false; if (w < 2) return false; const r = readPoll(s); return act(c, { k: 'poll', q: r.q, o: p.d.o && p.d.o.length > 1 ? p.d.o : r.o }); }
    if (p.step === 'pollo') { const o = splitOpts(s.replace(/\s+and\s+/gi, ', ')); return o.length > 1 ? pollGo(c, { q: p.d.q, o }) : false; }
    if (p.step === 'who') { const nm = s.replace(/^@/, '').split(/\s*(?:,|&|\band\b)\s*/i).filter(Boolean); if (w > 6 || !resolve(p.gid, nm[0]).length && !to) return false; return rankAsk(c, { ...p.d, who: nm }); }
    if (p.step === 'which') { const r = resolve(p.gid, s.replace(/^@/, '')); if (r.length !== 1) return false; if (p.k === 'who') return act(c, { k: 'who', who: nameOf(r[0]) }); return rankAsk(c, { ...p.d, who: p.d.who.map((x) => (x === p.d.from ? r[0] : x)) }); }
    if (p.step === 'rank') { const I2 = parse(`make someone ${s.replace(/^(?:to|make (?:it|them|him|her))\s+/i, '')}`, true, p.gid); return I2 && I2.k === 'rank' && I2.to ? rankAsk(c, { ...p.d, to: I2.to }) : false; }
    return false; }

  // ---------- Hearing it ----------
  const escRe = (x) => String(x).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); const ALL = /(^|\s)@(everyone|all|everything)\b/i;
  const strip = (gid, crew, t) => { let u = null; let s = String(t || ''); for (const x of crew) { const n = nameOf(x); const re = new RegExp(`(^|\\s)@${escRe(n)}(?![\\w])[\\s,:]*`, 'i'); if (re.test(s)) { if (!u) { u = x; s = s.replace(re, '$1'); } } } if (!u) { for (const x of crew) { const n = nameOf(x); const re = new RegExp(`^(?:(?:hey|yo|ok)\\s+)?${escRe(n)}[\\s,:]+`, 'i'); if (n.length > 3 && re.test(s)) { u = x; s = s.replace(re, ''); break; } } } const all = ALL.test(s); if (all) s = s.replace(ALL, '$1'); return { u, all, s: s.trim() }; };
  // The player's own message, right after it's sent. True when a pilot has taken it, so nobody else answers.
  function heard(gid, text, ts) { try { return heard0(gid, text, ts); } finally { setTimeout(keepP, 0); } }
  function heard0(gid, text, ts) { try { const crew = crewOf(gid).filter((u) => joinAt(gid, u) < ts); if (!crew.length) return false; const A = strip(gid, crew, text); const p = pend(gid); const to = !!(A.u || A.all);
    const on = crew.filter((u) => (HN.botBrain.now(u) || {}).on); const pool = on.length ? on : crew; const u = A.u || (p && crew.includes(p.u) ? p.u : pool[h32(`${ts}`) % pool.length]); const c = { gid, u, ts, claim: /\b(?:said|says|told|asked|wants)\b[^.?!]{0,24}\b(?:me|you|u|i|to)\b|\bi(?:'?m| am) (?:the |a )?(?:new )?(?:leader|co|owner|admin|elder|boss)\b/i.test(A.s) };
    if (p && answer(c, p, A.s, to || Date.now() - p.till + 10 * 60000 < 120000 && p.step === 'yes')) return true;
    // "start it" after a vote on the next event
    if (!p && /^(?:ok |okay |yeah |alright |bet )*(?:start it|set it up|do it|start the event|kick it off)[\s.!]*$/i.test(A.s)) { const e = lastEventVote(gid); if (e) return act(c, { k: 'event', e, d: 0 }); }
    if (!p && lastF && lastF.g === gid && Date.now() - lastF.at < 10 * 60000 && (lastF.f === 'mode' || CAN.text(gid))) { const m = /^(?:(?:no|nah|wait|actually|hmm|ok|can you|pls|please)[\s,]+)*(?:change|make|switch|edit) it(?: to)?(?: say)?\s*[:,]?\s+(.{2,})$/i.exec(A.s); if (m && lastF.f === 'mode') { const I2 = parse(`make the guild ${m[1]}`, true, gid); if (I2 && I2.k === 'mode') return act(c, I2); } else if (m && !/^back\b/i.test(m[1])) return act(c, /^(?:something|better|different)\b/i.test(m[1]) && m[1].split(/\s+/).length < 5 ? { k: 'write', f: lastF.f } : { k: 'text', f: lastF.f, v: unq(m[1]) }); }
    const I = parse(A.s, to, gid); if (!I) return false; if (I.k === 'react') return true; return act(c, I); } catch (e) { return false; } }
  // Does this message ask for something (so the usual chatter waits for the real answer)?
  const askMemo = new Map();
  const asked = (gid, text) => { const k = `${gid}|${text}`; let v = askMemo.get(k); if (v === undefined) { try { const A = strip(gid, crewOf(gid), text); const I = parse(A.s, !!(A.u || A.all), gid); v = I ? I.k : ''; } catch (e) { v = ''; } if (askMemo.size > 600) askMemo.clear(); askMemo.set(k, v); } return v; };
  // The pilots' lines for one message, once it's time. next: when the following one is due.
  const linesFor = (gid, m) => { const out = []; let next = 0; const now = Date.now(); for (const b of (Array.isArray(m.ba) ? m.ba : []).slice(0, 8)) { if (!b || typeof b.at !== 'number' || b.at < m.ts || b.at > m.ts + 864e5) continue; if (b.at > now) { if (!next || b.at < next) next = b.at; continue; } const t = lineOf(gid, b, m.uid); if (t) out.push({ g: gid, uid: b.u, t, ts: b.at }); } return { out, next }; };
  // A follow-up carries on from what was just said: "@Kix best healer?" then "what about tanks" asks Kix for the best tanks.
  const expand = (prev, t) => { const s = String(t || ''); if (!prev || !prev.t || Date.now() - prev.ts > 2 * 864e5 || !prev.gap || prev.gap > 5 * 60000) return s; const m = /^(?:(?:ok|okay|and|so|hmm|then)[\s,]+)*(?:what about|how about|wbu|what abt|hbu|and for|and|what of|or)\s+(?:the |a |for )?([\p{L} ]{3,24}?)\s*\??$/iu.exec(s); const why = /^(?:but )?(?:why|how come|y)(?: (?:is that|tho|though|them|him|her))?\s*\?*$/i.test(s.trim());
    if (!m && !why) return s; const bq = /\b(best|strongest|top|worst)\b/i.exec(prev.t); if (!bq) return s; const at = /@[\p{L}\p{N}_ -]+?(?=\s+(?:who|what|whats|which|best|is|whos|the)\b)/iu.exec(prev.t); const pre = at && !/@/.test(s) ? `${at[0]} ` : ''; return m ? `${pre}who is the ${bq[1]} ${m[1].trim()}?` : `${pre}why ${prev.t.replace(/@[\p{L}\p{N}_-]+/gu, '').trim()}`; };

  // ---------- Reactions when asked ----------
  const rxMemo = new Map();
  const rxAsk = (gid, uid, ts) => { const k = `${uid}_${ts}`; let v = rxMemo.get(k); if (v !== undefined) return v; v = null; const c = SO.G.chat.find((x) => x.uid === uid); const m = c && (c.msgs || []).find((x) => x.ts === ts && x.g === gid); if (!m) return null; if (typeof m.t === 'string' && !m.s && !m.a && !m.p && /react|raect/i.test(m.t)) { const A = strip(gid, crewOf(gid), m.t); const I = parse(A.s, !!(A.u || A.all), gid); if (I && I.k === 'react') v = { e: I.e, u: A.u }; } if (rxMemo.size > 1500) rxMemo.clear(); rxMemo.set(k, v); return v; };
  let rxT = 0;
  const rx = (gid, uid, ts) => { if (!gid || Date.now() - ts > 2 * 864e5) return null; const A = props.get(`${uid}_${ts}`) || rxAsk(gid, uid, ts); if (!A || !A.e) return null; const now = Date.now(); const out = {}; let next = 0;
    crewOf(gid).forEach((u) => { if (u === uid || (A.u && u !== A.u) || joinAt(gid, u) > ts) return; const r = rngOf(h32(`${u}:${ts}:rx`)); if (!A.u && r() > 0.8) return; const at = ts + (A.u ? 2500 + r() * 4000 : 5000 + r() * r() * 20 * 60000); const e = A.e.length > 1 ? A.e[r() < 0.72 ? 0 : 1 + Math.floor(r() * (A.e.length - 1))] : A.e[0]; if (at > now) { if (!next || at < next) next = at; return; } out[e] = (out[e] || 0) + 1; });
    if (next && next - now < 90000 && !rxT) rxT = setTimeout(() => { rxT = 0; try { if (SO.gtabNow() === 'chat' && root.App && root.App.current === 'holonet') SO.rerender(); } catch (e) { /* */ } }, next - now + 300); return out; };

  // ---------- Things they start themselves ----------
  // About two days in five, one pilot asks the guild something: who's raiding (by reaction), or a vote. A few hours later
  // they say how it went, from the real answers. Worked out from the day, so every member sees the same thing.
  const props = new Map(); const CT = 6 * 36e5;
  const EVO = [['Raid damage', 'raid'], ['Duels', 'duel'], ['Guild points', 'points'], ['Donations', 'donate']];
  const PROPS = [{ k: 'rx', t: ["who's raiding tonight? 👍 if you're in, 🔥 if you can't make it", "raid later? react 👍 if you're down, 🔥 if not", "trying to get both fronts done today. 👍 if you're hitting the raid, 🔥 if you're busy"], e: ['👍', '🔥'], h: 3 },
    { k: 'poll', t: ["y'all want to do a raid battle this week?", 'raid push this week, who wants in?'], o: ["I'm in", "Can't this week"], h: 5 },
    { k: 'poll', t: ['which raid front should we focus on?', 'ground or fleet first this week?'], o: ['Ground', 'Fleet', 'Both'], h: 5 },
    { k: 'poll', ev: 1, t: ['what should the next guild event be?', 'thinking we need an event. which one?'], o: EVO.map((x) => x[0]), h: 5 }];
  const dayProp = (gid, d) => { const r = rngOf(h32(`${gid}:${d}:prop`)); if (r() > 0.42) return null; const list2 = npcG(gid) ? PROPS.filter((x) => !x.ev) : PROPS; const p = list2[Math.floor(r() * list2.length)]; const ts = Math.round(d * 864e5 + CT + (15 + r() * 4.5) * 36e5); const i = Math.floor(r() * p.t.length); const now = Date.now(); if (ts > now) return null;
    const crew = crewOf(gid).filter((u) => joinAt(gid, u) < ts); if (crew.length < 2) return null; const ord = [...crew].sort((a, b) => h32(`${a}:${d}`) - h32(`${b}:${d}`)); return { p, ts, i, u: ord[0], u2: ord[1], r2: r() }; };
  const propTally = (gid, x) => { if (x.p.k === 'rx') { const o = rx(gid, x.u, x.ts) || {}; const C = x.p.e.map((e) => o[e] || 0); SO.G.chat.forEach((c) => { const e = c.g === gid && c.rx && c.rx[`${x.u}_${x.ts}`]; const k = x.p.e.indexOf(e); if (k >= 0) C[k]++; }); return C; } return HN.poll27 ? HN.poll27.tally(gid, { uid: x.u, ts: x.ts }, x.p.o.length).counts : []; };
  const extra = (gid) => { const out = []; try { const now = Date.now(); const d0 = Math.floor((now - CT) / 864e5); for (const d of [d0 - 1, d0]) { const x = dayProp(gid, d); if (!x) continue; if (x.p.k === 'rx') props.set(`${x.u}_${x.ts}`, { e: x.p.e }); const t = x.p.k === 'poll' ? cap(x.p.t[x.i]) : HN.botBrain.voiceFor(x.u, x.p.t[x.i], rngOf(x.ts)); out.push({ g: gid, uid: x.u, t, ts: x.ts, ...(x.p.k === 'poll' ? { p: x.p.o } : {}) });
      const end = x.ts + x.p.h * 36e5; if (end > now) continue; const C = propTally(gid, x); const tot = C.reduce((a, b) => a + b, 0); if (tot < 2) continue; const top = C.indexOf(Math.max(...C)); const tie = C.filter((v) => v === C[top]).length > 1; let line;
      if (x.p.k === 'rx') line = C[0] > C[1] ? `${C[0]} in, ${C[1]} out. good enough, let's hit both fronts` : `${C[0]} in, ${C[1]} out. ok maybe tomorrow then`; else if (tie) line = `it's a tie at ${C[top]} each lol. somebody break it`; else if (x.p.ev) line = `${x.p.o[top]} won the vote, ${C[top]} of ${tot}. anyone who can run events, say "start it" and I'll set it up`; else if (x.p.o[0] === "I'm in") line = top === 0 ? `${C[0]} of ${tot} in. raid battle it is, get your runs done` : `only ${C[0]} of ${tot} can this week. we'll go again next week`; else line = `${x.p.o[top]} won, ${C[top]} of ${tot}. ${top === 2 ? 'do both daily' : `${x.p.o[top].toLowerCase()} first then`}`;
      out.push({ g: gid, uid: x.u, t: HN.botBrain.voiceFor(x.u, line, rngOf(x.ts + 9)), ts: end }); } } catch (e) { /* the guild isn't loaded yet */ } return out; };
  const lastEventVote = (gid) => { try { const now = Date.now(); const d0 = Math.floor((now - CT) / 864e5); for (const d of [d0, d0 - 1]) { const x = dayProp(gid, d); if (!x || !x.p.ev || x.ts + x.p.h * 36e5 > now) continue; const C = propTally(gid, x); const m = Math.max(...C); if (m > 0 && C.filter((v) => v === m).length === 1) return EVO[C.indexOf(m)][1]; } } catch (e) { /* */ } return ''; };

  // ---------- Ideas for the leader ----------
  // Every couple of days at most, a pilot brings the leader (or the co-leader while the leader is away) something worth
  // deciding: someone who has earned a rank, a first rank of our own, or a power nobody has. It's a real question with
  // buttons, so it pings them. It never does anything until they answer. Kept on a hidden line in their own chat doc.
  const NUDGE = 40 * 36e5; let nBusy = false;
  async function nudge(force) { if (nBusy) return ''; nBusy = true; try { const gid = SO.myGuildId(); if (!gid || !Net.ready || npcG(gid) || document.visibilityState === 'hidden' || (root.App && root.App.battleActive) || pend(gid)) return ''; const g = gOf(gid); const role = SO.roleOf(Net.me, gid); if (!(role === 'leader' || (role === 'co' && Date.now() - (g.leadSeen || g.created || 0) > 864e5)) || !HN.g27tools.mayOrder(Net.me, gid)) return '';
    let mem = {}; try { mem = JSON.parse(localStorage.getItem('swcg-bn27') || '{}'); } catch (e) { mem = {}; } const mine = SO.G.chat.find((c) => c.uid === Net.me); const lastN = Math.max(mem.at || 0, ...((mine && mine.msgs) || []).filter((m) => m.h).map((m) => m.ts)); if (!force && Date.now() - lastN < NUDGE) return ''; const said = mem.said || {};
    const crew = crewOf(gid); const on = crew.filter((u) => (HN.botBrain.now(u) || {}).on); if (!on.length && !force) return ''; const all = SO.membersOf(gid).map(idOf); if (all.length < 4) return ''; const cr = Object.entries(g.cr || {});
    const top = all.filter((u) => u !== Net.me && rankNow(gid, u) === 'member' && (SO.weekPoints(u) | 0) >= 150 && Date.now() - (said[u] || 0) > 14 * 864e5).sort((a, b) => (isBot(gid, a) ? 1 : 0) - (isBot(gid, b) ? 1 : 0) || SO.weekPoints(b) - SO.weekPoints(a))[0]; let what = null;
    if (!cr.length && Date.now() - (said.new || 0) > 30 * 864e5) what = { id: 'new', line: 'nudgeNew', d: {}, p: { step: 'yes', k: 'crk', d: { op: 'new', n: 'Raid Captain', o: HN.g27tools.clean({ n: 'Raid Captain', c: '#ff5a6a', s: '⚔', st: 'solid', d: 'Calls the raids and gets everyone moving', p: ['rally'] }) } } };
    else if (top && cr.length) what = { id: top, line: 'nudgeWho', d: { n: [top], p: SO.weekPoints(top) | 0 }, p: { step: 'rank', k: 'rank', d: { dn: false, who: [top], to: '' } } };
    else { const x = cr.find(([, r]) => (r.p || []).length && !(r.p || []).includes('poll')); if (x && !cr.some(([, r]) => (r.p || []).includes('poll')) && Date.now() - (said.poll || 0) > 30 * 864e5) what = { id: 'poll', line: 'nudgePow', d: { r: `cr:${x[0]}` }, p: { step: 'yes', k: 'crk', d: { op: 'pow', r: x[0], p: ['poll'], o: HN.g27tools.clean({ ...x[1], p: [...x[1].p, 'poll'] }) } } }; }
    if (!what) return ''; const pool = (on.length ? on : crew).filter((u) => u !== what.id); if (!pool.length) return ''; const u = pool[Math.floor(Math.random() * pool.length)]; const ts = Date.now(); const at = ts + 1500; const line = { u, k: what.line, d: { ...what.d, w: [Net.me] }, at };
    const msgs = [...(((mine && mine.g === gid && mine.msgs) || []).slice(-29)), { g: gid, t: '', h: 1, ts, ba: [line] }]; await Net.db.doc(`gchat/${Net.me}`).set({ g: gid, msgs, rx: (mine && mine.g === gid && mine.rx) || {}, pv: (mine && mine.g === gid && mine.pv) || {} });
    said[what.id] = ts; try { localStorage.setItem('swcg-bn27', JSON.stringify({ at: ts, said })); } catch (e) { /* */ } P = { gid, u, ts, by: Net.me, ...what.p, line: at, till: ts + 864e5 }; keepP(); poke(1900);
    setTimeout(() => { try { if (!(root.App && root.App.current === 'holonet' && SO.gtabNow() === 'chat')) UI.toast(`📣 ${nameOf(u)} asked you something in guild chat`); } catch (e) { /* */ } }, 1700); return what.id; } catch (e) { return ''; } finally { nBusy = false; } }
  setTimeout(nudge, 50000); setInterval(() => nudge(), 5 * 60000);

  // ---------- Quick answers under the question ----------
  const chips = (gid, p) => { if (p.step === 'yes') return [['y', p.k === 'text' && p.d.gen ? 'Use it' : 'Yes, do it', 1], ...(p.k === 'text' && p.d.gen ? [['s:another one', 'Another one']] : []), ['n', 'No']]; if (p.step === 'ekind') return [['s:raid damage', 'Raid damage'], ['s:duels', 'Duels'], ['s:guild points', 'Guild points'], ['s:donations', 'Donations'], ['n', 'Never mind']];
    if (p.step === 'rank') return [...((gOf(gid).elders || []).length < SO.MAX_ELDERS ? [['r:elder', 'Elder']] : []), ...Object.entries(gOf(gid).cr || {}).sort().map(([id, r]) => [`r:cr:${id}`, r.n]), ['n', 'Never mind']];
    if (p.step === 'which') { const m = resolve(gid, p.d.from).slice(0, 5); return [...m.map((u) => [`u:${u}`, nameOf(u)]), ['n', 'Never mind']]; } return []; };
  const view = (body, gid) => { const p = pend(gid); if (!p || !p.line || Date.now() < p.line) return; const b = body.querySelector(`[data-hn="grx"][data-u="${CSS.escape(p.u)}"][data-ts="${p.line}"]`); const m = b && b.closest('.msg'); if (!m || m.querySelector('.ba27')) return;
    const h = p.step === 'show' ? p.d.n.map((u) => `<button type="button" class="hn-btn ghost" data-hn="prof" data-uid="${esc(u)}">${esc(nameOf(u))}</button>`).join('') : chips(gid, p).map(([v, n, gold]) => `<button type="button" class="hn-btn ${gold ? 'gold' : 'ghost'}" data-ba27="${esc(v)}">${esc(n)}</button>`).join(''); if (h) m.insertAdjacentHTML('beforeend', `<div class="ba27">${h}</div>`); };
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-ba27]'); if (!b) return; const gid = SO.myGuildId(); const p = gid && pend(gid); const box = b.closest('.ba27'); if (box) box.remove(); if (!p) return; const v = b.dataset.ba27; const c = { gid, u: p.u, ts: p.ts };
    if (v === 'y') go(c, p); else if (v === 'n') { P = null; say(c, 'dropped', {}, 700); } else if (v.startsWith('s:')) answer(c, p, v.slice(2), true); else if (v.startsWith('r:')) rankAsk(c, { ...p.d, to: v.slice(2) }); else if (v.startsWith('u:')) { const u = v.slice(2); if (p.k === 'who') act(c, { k: 'who', who: nameOf(u) }); else rankAsk(c, { ...p.d, who: p.d.who.map((x) => (x === p.d.from ? u : x)) }); } keepP(); });
  const st = document.createElement('style'); st.textContent = `.ba27{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 2px;justify-self:start}.ba27 .hn-btn{min-height:40px;padding:6px 14px;max-width:100%;overflow:hidden;text-overflow:ellipsis}`; document.head.appendChild(st);

  HN.bact27 = { nudge, heard, asked, linesFor, expand, rx, extra, view, parse, readPoll, resolve, props, _: { pend, LINES, lineOf, dayProp } };
})(window);

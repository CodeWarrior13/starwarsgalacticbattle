// Update 2.6: the bot brain. Off until 2.6 ships (js/update26.js). Owner-only plan: nothing here is ever
// described to players. Everything runs in the game from phrase sets and a small memory; no outside service.
//  - 8 personalities, each with its own voice, typing style, hours and chattiness.
//  - Nicknames (Rook_7 → Rook when nobody else in the guild starts with Rook).
//  - Explains slang and game words, small talk with follow-up questions, game answers from real game data.
//  - A small memory per player (favourite card, a test coming up) that fades; personal details are never kept.
//  - Live status (what they're doing) that follows real online hours: peak around 8 PM, quietest around 4 AM,
//    night owls up past midnight.
//  - Friendly battles with bot friends: they accept, or say they're busy and come back; they sometimes ask for a
//    rematch or to switch it up, and back off when you say you're done.
//  - Rare emoji reactions in bot guilds, strategy tips and update talk, and day-one promotions in bot guilds.
(function (root) {
  'use strict';
  if (!(root.Update26 && root.Update26.on())) return;
  const HN = root.HN; const UI = root.UI; const D = root.GameData;
  if (!HN || !HN.social || !UI || !D || HN.botBrain) return;
  const SO = HN.social; const Net = HN.Net; const { toast } = UI;
  const S = () => SO.P2();
  const hash = (s) => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const pick = (arr, k) => arr[Math.abs(k | 0) % arr.length];
  // rnd: random, except while a shared reply is worked out (then seeded, so every screen agrees).
  let RNG = null;
  const rnd = () => (RNG ? RNG() : Math.random());
  const ctHour = (t) => { const d = new Date((t || Date.now()) - 6 * 3600000); return d.getUTCHours(); };

  // ---------- Reading what people actually typed ----------
  // "clan" means "guild", and a misspelled word snaps to the closest word the bots know (one or two letters off),
  // so "can i jion ur clan if i beet u in a frendly" reads as "can i join your guild if i beat you in a friendly".
  const VOCAB = ('guild guilds join apply invite accept leader member members officer recruit recruiting requirement requirements rating '
    + 'battle battles friendly friendlies fight duel duels rematch ranked wager arena fleet ground squad squads card cards ship ships raid raids '
    + 'legend legendary mythic secret epic common promote promotion level levels stars holonet beskar kyber credits crate crates puck pucks '
    + 'please thanks thank sorry maybe probably definitely tomorrow tonight today later again first after before because really '
    + 'hello morning night school homework weather birthday movie music christmas holiday tired bored favorite favourite strongest '
    + 'best worst help team deck wampa update season leaderboard profile frame banner badge badges think should would could want '
    + 'beat lose lost win won winner deal fair chance prove trial tryout spot open full kick weekly challenge points').split(' ');
  // Card names count as real words, so 'palpatin' turns into 'palpatine' and 'kylo' is left alone.
  // Short everyday words are never "fixed" into something else (like → luke, forge → force).
  const COMMON = ('like love live make take mine more good best fine game time have nice come some done gone kind lose they them that this then than what when were with your yours ours here there where wait real true sure '
    + 'cool same just know want need does dont cant wont been back down lets play plan used uses ever even only also very much many such well will into from look feel fell call told said says keep kept hold '
    + 'forge upgrade upgrades ability abilities ultimate healer healers tank tanks attacker attackers support trash weak strong main mains build lineup meta broken carry carries clutch').split(' ');
  for (const w of COMMON) if (!VOCAB.includes(w)) VOCAB.push(w);
  const CARDW = new Set(); for (const u of (D.UNITS || [])) for (const w of u.name.toLowerCase().split(/[^a-z]+/)) if (w.length >= 4) CARDW.add(w);
  const VSET = new Set([...VOCAB, ...CARDW]);
  // Card names are only a correction target for longer words, where a typo can't be a different real word.
  for (const w of CARDW) if (w.length >= 6 && !VOCAB.includes(w)) VOCAB.push(w);
  const SYN = [[/\bclans\b/g, 'guilds'], [/\bclan'?s\b/g, "guild's"], [/\bclan\b/g, 'guild'], [/\bfrens?\b/g, 'friend'], [/\bplz|pls\b/g, 'please'], [/\bbc|cuz|cause\b/g, 'because'], [/\bppl\b/g, 'people'], [/\bthx|tysm\b/g, 'thanks']];
  const dist = (a, b) => { if (Math.abs(a.length - b.length) > 2) return 9; const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); }
    return d[a.length][b.length]; };
  // Typo fixes are remembered, so the same word is only worked out once.
  const FIXED = new Map();
  const fixWord = (w) => { if (w.length < 4 || VSET.has(w) || !/^[a-z]+$/.test(w)) return w; const hit = FIXED.get(w); if (hit !== undefined) return hit; const out = fixWord0(w); if (FIXED.size > 3000) FIXED.clear(); FIXED.set(w, out); return out; };
  const fixWord0 = (w) => { const lim = w.length >= 7 ? 2 : 1; let best = w; let bd = lim + 1;
    for (const v of VOCAB) { if (v[0] !== w[0] && w.length < 6) continue; const dd = dist(w, v); if (dd < bd) { bd = dd; best = v; } } return best; };
  const norm = (text) => { let t = String(text || '').toLowerCase().replace(/(.)\1{2,}/g, '$1$1'); for (const [re, to] of SYN) t = t.replace(re, to); return t.replace(/[a-z]+/g, fixWord); };
  // Don't say the same thing to the same person twice in a row.
  const LAST = new Map();
  const fresh = (uid, line, alts) => { const prev = LAST.get(uid) || []; let out = line; if (prev.includes(out) && alts && alts.length) out = alts.find((a) => !prev.includes(a)) || out; LAST.set(uid, [...prev.slice(-3), out]); return out; };

  // ---------- Card pull cards in guild chat ----------
  // A pull card arrives as "pulled <card>" (or "pulled a Secret card"). Bots react to that card: its rarity,
  // whether it's holo, whether it's their own main, and their personality (some hype, some are jealous).
  function pullReact(t, k) {
    // Rivalry cards are private until accepted: pilots never answer them in chat.
    if (/^(challenged .+ to a rivalry|declined the rivalry challenge|accepted .+'s rivalry challenge)$|· rivalry (tied )?\d/i.test(String(t).trim())) return { skip: true };
    const m = String(t).match(/^pulled (.+?)( \(holo\))?\s*$/); if (!m) return null;
    const holo = !!m[2]; const nm = m[1].trim(); const secret = /^a secret card$/.test(nm);
    const u = secret ? null : D.UNITS.find((x) => x.name.toLowerCase() === nm);
    if (!secret && !u) return null;
    const r = secret ? 'secret' : u.rarity; const name = u ? u.name : '';
    const H = holo ? ' and holo?!' : '';
    const L = {
      common: ['nice', `${name}, solid`, 'congrats on catching up lol', `another ${name}? at least it's xp`],
      rare: [`nice, ${name}`, `${name}${H}, good one`, `${name}! decent pull`, 'not bad'],
      epic: [`${name}${H}, that's a good pull`, `nice, ${name} is a solid epic`, `ooh ${name}, gz`, `${name}! that's a good one`],
      legendary: [`NO WAY ${name.toUpperCase()}${holo ? ' HOLO' : ''}`, `${name}${H} you're actually lucky`, `a legendary ${name}?? i've opened like 40 crates for that`, `${name}! congrats that's huge`],
      mythic: [`A MYTHIC?? ${name.toUpperCase()}${holo ? ' HOLO' : ''}??`, `${name}... i'm not even mad, that's insane`, `bro pulled ${name}, screenshot that`],
      secret: ['A SECRET?! which one??', "no way you pulled a secret, what is it", 'a secret card... ok you have to tell us'],
    }[r] || [];
    const jealous = { legendary: ["ok i'm jealous", "how is your luck this good", 'teach me your crate ways'], mythic: ["i'm actually jealous rn", 'that should be illegal lol'], secret: ['jealous is an understatement'] }[r];
    // Common and rare pulls get a quiet word (or nothing); epics a real 'nice pull'; legendary and up, the hype.
    const odds = { common: 0.35, rare: 0.55, epic: 0.85 }[r]; if (odds != null && (k % 100) / 100 > odds) return { skip: true };
    return { line: pick(L, k), second: jealous ? pick(jealous, k + 1) : null, big: ['legendary', 'mythic', 'secret'].includes(r), u };
  }
  // ---------- Reading the room ----------
  // Before anything else, a bot checks whether you've said something that needs care: a death, someone sick,
  // being bullied, feeling scared or low, trouble at home. It answers like a decent person would (never "lol"),
  // then stays gentle with you for a while: no jokes, no laughing, no pushing battles, no emojis. A day later it
  // checks in once. Good news (a birthday, a new pet, passing a test) gets real congratulations instead.
  // Nothing personal is kept: only the kind of moment ("loss", "sick") so the check-in makes sense.
  const GAMEY = /\b(?:battle|raid|round|squad|boss|card|cards|game|match|duel|arena|fleet|ground|wampa|turn|ult|ultimate|tank|healer|ship|level)\b/;
  const WHO_LOST = /\b(?:grand(?:ma|pa|mother|father)|granny|nana|papa|mom|mum|dad|mother|father|brother|sister|uncle|aunt|auntie|cousin|best friend|friend|teacher|coach|neighbou?r)\b/;
  const PET_W = /\b(?:dog|cat|puppy|kitten|pet|hamster|bunny|rabbit|bird|fish|horse|guinea pig|lizard|turtle)\b/;
  function careFor(uid, t) {
    const gameCtx = GAMEY.test(t) || !!findCard(t);
    const k = hash(uid + t);
    const lossWord = /\b(?:died|dead|passed away|passed on|funeral|rest in peace|put (?:him |her |them )?down|lost (?:my|our))\b/.test(t);
    if (/\b(?:kill myself|hurt myself|want to die|wanna die|end it all|self harm|suicid|don'?t want to (?:be here|live))/.test(t)) return { kind: 'crisis', say: pick(TALK.help, k) };
    if (lossWord && !gameCtx && (WHO_LOST.test(t) || PET_W.test(t) || /\b(?:funeral|rest in peace|passed away)\b/.test(t))) {
      const pet = (t.match(PET_W) || [])[0]; const who = (t.match(WHO_LOST) || [])[0];
      if (pet && !who) return { kind: 'loss', say: pick([`oh no, i'm so sorry about your ${pet}. losing a pet is really hard, they're family`, `i'm really sorry. your ${pet} was lucky to have you. take all the time you need`, `that's awful, i'm so sorry. sending you a big hug, seriously`], k) };
      return { kind: 'loss', say: pick([`i'm really sorry for your loss${who ? `. losing your ${who} is so hard` : ''}. take all the time you need, we'll be here whenever you want to play or just talk`, `oh no. i'm so sorry${who ? ` about your ${who}` : ''}. that's really hard. if you need a break from everything, that's totally ok`, `that's awful, i'm so sorry. let us know if there's anything we can do, even just keeping you company in a game`], k) };
    }
    if (/\b(?:bullied|bullying|they bully|keep picking on me|people are mean to me|getting picked on)\b/.test(t)) return { kind: 'hurt', say: pick(["that's not ok and you don't deserve it. please tell a parent or a teacher you trust, they can actually make it stop", "i'm sorry, that's really not fair to you. tell an adult you trust about it, a parent or teacher. you're not the problem"], k) };
    if (!gameCtx && /\bmy (?:mom|mum|dad|parents?|grand\w+|brother|sister|friend|dog|cat|uncle|aunt|cousin) (?:is|are|got|was) (?:really |very )?(?:sick|ill|in the hospital|hurt|in surgery|having surgery)\b/.test(t)) return { kind: 'sick', say: pick(["i'm really sorry, that's scary. i hope they get better soon. thinking of you", "oh no, hope they're ok. that's a lot to deal with, take care of yourself too"], k) };
    if (/\b(?:i'?m sick|i am sick|i'?m ill|got sick|have (?:covid|the flu|a fever|a cold)|broke my (?:arm|leg|wrist|ankle|finger)|i got hurt|i'?m in the hospital)\b/.test(t)) return { kind: 'sick', say: pick(['oh no, feel better soon! rest up, the game will still be here', 'that sucks, hope you get better fast. drink water and take it easy', 'get well soon! no grinding till you feel better ok'], k) };
    if (/\b(?:parents? (?:are )?(?:fighting|getting divorced|divorce)|my parents (?:split|broke up)|scared at home|not safe at home)\b/.test(t)) return { kind: 'hurt', say: pick(["i'm really sorry, that's a lot to carry. it's not your fault. talking to an adult you trust, like a teacher or counselor, really helps", 'that sounds really hard. you can always talk to a school counselor or another adult you trust about it'], k) };
    if (!gameCtx && /\b(?:i'?m (?:so |really )?(?:scared|anxious|stressed|worried|nervous)|panic attack|freaking out)\b/.test(t)) return { kind: 'low', say: pick(["that sounds stressful, i'm sorry. want to talk about it or just play something chill to take your mind off it?", "hey, that's a normal way to feel. take a deep breath. we can just hang out in a friendly if that helps"], k) };
    if (!gameCtx && /\b(?:i'?m (?:so |really )?(?:sad|depressed|lonely|down)|nobody likes me|no one likes me|i hate my life|bad day|worst day|i'?m crying)\b/.test(t)) return { kind: 'low', say: pick(TALK.down.concat(["sorry you're having a rough day. you're not alone, we're here. want to talk or just play a chill one?"]), k) };
    if (/\b(?:it'?s my birthday|my birthday is today|today is my birthday)\b/.test(t)) return { kind: 'good', say: pick(["happy birthday!! hope it's a great one", 'HAPPY BIRTHDAY, have the best day', 'happy birthday!! go open some crates to celebrate lol'], k) };
    if (/\b(?:got a new (?:puppy|kitten|dog|cat|pet)|passed my (?:test|exam|driving test)|made the team|got an a\b|we won (?:the|our) (?:game|match|tournament))\b/.test(t)) return { kind: 'good', say: pick(["that's awesome, congrats!!", "no way, congrats! that's huge", 'lets gooo, proud of you'], k) };
    return null;
  }
  const GENTLE = () => { const h = S(); h.botGentle = h.botGentle || {}; return h.botGentle; };
  const gentleOn = (uid) => (GENTLE()[uid] || 0) > Date.now();
  let soft = false;
  function careReply(uid, t) {
    const c = careFor(uid, t); if (!c) return null;
    if (c.kind !== 'good') { GENTLE()[uid] = Date.now() + 45 * 60000; if (c.kind !== 'crisis') remember(uid, 'event', 'care:' + c.kind, Date.now() + 86400000); HN.save(); }
    return c;
  }
  // ---------- Personalities ----------
  const PERS = [
    { id: 'rookie', emoji: 0.1, lower: 0.6, chat: 0.8, owl: 0, hours: [16, 21], em: ['😄', '🎉', '😮', '🙌'] },
    { id: 'veteran', emoji: 0.02, lower: 0, chat: 0.45, owl: 0, hours: [19, 23], em: [] },
    { id: 'joker', emoji: 0.12, lower: 0.5, chat: 0.85, owl: 0.1, hours: [18, 24], em: ['😂', '💀', '😆'] },
    { id: 'grinder', emoji: 0, lower: 1, chat: 0.2, owl: 0.6, hours: [22, 26], em: [] },
    { id: 'hype', emoji: 0.16, lower: 0, chat: 0.8, owl: 0.1, hours: [17, 23], em: ['🔥', '💪', '⚔️'] },
    { id: 'nerd', emoji: 0.04, lower: 0.3, chat: 0.7, owl: 0.35, hours: [18, 25], em: ['🤓', '✨'] },
    { id: 'helper', emoji: 0.06, lower: 0.2, chat: 0.75, owl: 0, hours: [15, 22], em: ['🙂', '👍'] },
    { id: 'rival', emoji: 0.08, lower: 0.5, chat: 0.65, owl: 0.15, hours: [18, 23], em: ['😤', '😏'] },
  ];
  const PROPER = new Set(); for (const u of D.UNITS) PROPER.add(u.name.split(' ')[0].toLowerCase()); ['i', 'i\'m', 'i\'ll'].forEach((w) => PROPER.add(w));
  const persOf = (uid) => PERS[hash(uid) % PERS.length];
  // ---------- Speech patterns ----------
  // Bots pick up how the player types (all lowercase, short messages, emojis, no punctuation, lots of "lol",
  // exclamation marks) and drift toward it, the way people in a chat start sounding alike. Only these
  // typing habits are kept, never what was said.
  const EMO_RE = /\p{Extended_Pictographic}/gu;
  const style = () => { const h = S(); if (!h.sty || typeof h.sty !== 'object') h.sty = { n: 0, low: 0, short: 0, emo: 0, nop: 0, excl: 0, laugh: 0, caps: 0, e: {} }; return h.sty; };
  function learnStyle(raw) {
    const r = String(raw || '').trim(); if (!r || r.length > 500) return; const y = style(); const a = 0.25; const f = (key, on) => { y[key] = y[key] * (1 - a) + (on ? a : 0); };
    const letters = r.replace(/[^A-Za-z]/g, '');
    f('low', letters.length > 2 && letters === letters.toLowerCase()); f('caps', letters.length > 5 && letters === letters.toUpperCase());
    f('short', r.split(/\s+/).length <= 4); f('nop', /[a-z0-9]$/i.test(r)); f('excl', /!/.test(r)); f('laugh', /\b(?:lol|lmao|lmfao|haha+|xd)\b/i.test(r));
    const em = r.match(EMO_RE) || []; f('emo', em.length > 0); em.slice(0, 3).forEach((e) => { y.e[e] = (y.e[e] || 0) + 1; });
    const keys = Object.keys(y.e); if (keys.length > 8) { keys.sort((m, n) => y.e[n] - y.e[m]).slice(8).forEach((x) => { delete y.e[x]; }); }
    y.n = Math.min(99, (y.n | 0) + 1); try { HN.save(); } catch (e) { /* kept for this visit */ }
  }
  function mirror(p, t) {
    const y = S().sty; if (!y || y.n < 3 || soft) return t; const w = Math.min(1, y.n / 8) * 0.8; const chance = (v) => rnd() < v * w;
    if (p.id !== 'hype' && chance(y.low)) t = t.toLowerCase();
    if (chance(y.caps) && t.length < 60) t = t.toUpperCase();
    // Short typers get shorter replies, but a bot never cuts off the part that answers you.
    if (chance(y.short * 0.4) && t.length > 110 && !/\?\s*$/.test(t)) { const m = t.match(/^(.{40,}?[.!])\s/); if (m) t = m[1].replace(/\.$/, ''); }
    if (chance(y.nop)) t = t.replace(/\.$/, '');
    else if (chance(y.excl * 0.6)) t = t.replace(/\.$/, '!');
    if (chance(y.laugh * 0.5) && !/\b(?:lol|lmao|haha)\b/i.test(t) && !/\b(?:sorry|careful|delete that|online|internet|adult|trust)\b/i.test(t)) t += pick([' lol', ' lmao', ' haha'], hash(t));
    if (chance(y.emo * 0.7) && !/\p{Extended_Pictographic}\s*$/u.test(t)) { const mine = Object.keys(y.e).sort((m, n) => y.e[n] - y.e[m]); const e = mine.length ? mine[hash(t) % Math.min(3, mine.length)] : null; if (e) t += ` ${e}`; }
    return t;
  }
  // How a personality types a line.
  function voice(p, text, k = rnd()) {
    let t = String(text);
    if (p.id === 'hype' && k < 0.45 && !soft) t = t.toUpperCase();
    else if (rnd() < p.lower && !PROPER.has(t.split(/[\s,.!?']/)[0].toLowerCase())) t = t.charAt(0).toLowerCase() + t.slice(1);
    if (p.id === 'grinder') t = t.replace(/[!.]+$/, '');
    if (p.id === 'nerd' && k > 0.7 && t.length > 24 && !/^ok so/i.test(t)) t = `ok so ${PROPER.has(t.split(/[\s,.!?']/)[0].toLowerCase()) ? t : t.charAt(0).toLowerCase() + t.slice(1)}`;
    if (!soft && p.em.length && rnd() < p.emoji && !/\p{Extended_Pictographic}\s*$/u.test(t) && !/\b(?:bye|later|see ya|delete that|online|internet|careful|sorry|988|adult|trust)\b/i.test(t)) t += ` ${pick(p.em, hash(t))}`;
    return mirror(p, t).slice(0, 500);
  }

  // The same way of typing without copying how this player types, for lines every member has to see the same. It never shouts
  // or trims, so names, numbers and quotes stay as they are.
  function voicePlain(p, text) { let t = String(text); const k = rnd(); const low = rnd() < Math.max(0.35, p.lower || 0); const w0 = t.split(/[\s,.!?']/)[0];
    if (!low && /^[a-z]/.test(t) && !/^y'all/.test(t)) t = t.charAt(0).toUpperCase() + t.slice(1); void w0; if (!low && k < 0.5 && /[a-z0-9]$/i.test(t)) t += '.'; if (p.id === 'hype' && k > 0.6) t = t.replace(/[.!]?$/, '!').replace(/\?!$/, '?'); return t.slice(0, 500); }
  // ---------- Nicknames ----------
  const cleanTag = (t) => String(t || '').replace(/\s*\(you\)\s*$/, '').trim();
  function nick(tag, others) {
    const full = cleanTag(tag);
    const m = full.match(/^[A-Za-z]{3,}/);
    if (!m) return full;
    let base = m[0];
    // CamelCase names shorten to their first word: KesselRunner → Kessel.
    const camel = base.match(/^[A-Z]?[a-z]{2,}(?=[A-Z])/);
    if (camel) base = camel[0];
    if (base.length === full.length) return full;
    const clash = (others || []).some((o) => { const c = cleanTag(o); return c && c !== full && c.toLowerCase().startsWith(base.toLowerCase()); });
    return clash ? full : base;
  }

  // ---------- Slang and game words ----------
  const GLOSS = {
    lol: 'laugh out loud', lmao: 'laughing my butt off (pretty much a bigger lol)', rofl: 'rolling on the floor laughing', gg: 'good game', ggs: 'good games', wp: 'well played', ggwp: 'good game, well played', brb: 'be right back', afk: 'away from keyboard, so not playing right now', idk: "I don't know", idc: "I don't care", imo: 'in my opinion', imho: 'in my humble opinion', ngl: 'not gonna lie', tbh: 'to be honest', fr: 'for real', irl: 'in real life', np: 'no problem', ty: 'thank you', thx: 'thanks', tysm: 'thank you so much', yw: "you're welcome", omg: 'oh my gosh', btw: 'by the way', jk: 'just kidding', smh: 'shaking my head', ikr: 'I know, right?', ily: 'I like you (friendly)', nvm: 'never mind', ofc: 'of course', pls: 'please', plz: 'please', rn: 'right now', ttyl: 'talk to you later', gtg: 'got to go', g2g: 'got to go', gn: 'good night', gm: 'good morning', wyd: 'what are you doing', wdym: 'what do you mean', hbu: 'how about you', wbu: 'what about you', ig: 'I guess', icl: "I can't lie", fyi: 'for your information', iirc: 'if I remember correctly', ez: 'easy (people say it after a win)', op: 'overpowered, way too strong', nerf: 'when a card gets made weaker in an update', buff: 'when a card gets made stronger in an update', meta: 'the cards and squads most people think are best right now', carry: 'when one player or card does most of the work for the team', noob: 'someone new to the game', newb: 'someone new to the game', pvp: 'player vs player', pve: 'player vs the game', dps: 'damage per second, basically how much damage something does', aoe: 'area of effect, a move that hits everyone', cd: 'cooldown, how many turns before a move is ready again', rng: 'random luck', tank: 'a card that soaks up hits for the team', heals: 'healing moves', clutch: 'winning when it looked lost', sus: 'suspicious', goat: 'greatest of all time', lowkey: 'kind of, a little', highkey: 'very much', bet: 'okay, sounds good', cap: 'a lie', nocap: 'no lie, for real', mid: 'just okay, average', w: 'a win', l: 'a loss', ratio: 'when a reply gets more likes than the post', vibe: 'the feeling or mood', salty: 'upset about losing', tryhard: 'someone playing super serious', grind: 'playing a lot to level up or earn stuff', f2p: 'free to play', gl: 'good luck', hf: 'have fun', glhf: 'good luck, have fun', ez4: 'easy for (someone)',
    kyber: 'the blue crystals, the rare currency for crates and big upgrades', beskar: 'the HoloNet metal you earn from the arena and raids', credits: 'the gold coins for upgrades and the Black Market', tm: 'Turn Meter, the bar that fills until a card gets its turn', ult: 'ultimate, a card\'s big move once its meter is full', doctrine: 'a bonus a card gives its whole squad', holo: 'a shiny foil version of a card you pulled', puck: 'a HoloNet crate you open for cards', elder: 'a guild rank between member and co-leader',
  };
  const SLANG_Q = [/\bwhat\s*(?:does|do|is|'s|s)\s+["'“]?([a-z0-9]{1,9})["'”]?\s*(?:mean|stand for)?\s*\??$/i, /\bwhat\s+(?:does|do)\s+["'“]?([a-z0-9]{1,9})["'”]?\s+mean/i, /^\s*["'“]?([a-z0-9]{1,9})["'”]?\s*\?+\s*$/i, /\bwhats?\s+["'“]?([a-z0-9]{1,9})["'”]?\s*\??$/i, /\bmeaning of\s+["'“]?([a-z0-9]{1,9})/i];
  const slangAsk = (t) => { for (const re of SLANG_Q) { const m = t.match(re); if (m) { const k = m[1].toLowerCase(); if (GLOSS[k]) return k; } } return null; };

  // ---------- Privacy: never ask for, keep or repeat personal details ----------
  const PERSONAL = [/\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/, /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i, /\bmy (?:real )?name is\b/i, /\bi live (?:in|at|on)\b/i, /\bmy (?:home )?address\b/i, /\bi'?m \d{1,2}\s*(?:years?|yrs?|y\/?o)\b/i, /\bmy school is\b|\bi go to [a-z ]+ (?:school|elementary|middle|high)\b/i, /\b(?:snap|snapchat|insta|instagram|tiktok|discord|whatsapp)\b.*\b(?:is|me|add)\b/i, /\bpassword\b/i, /\bmy (?:phone|number)\b/i];
  const ASK_PERSONAL = [/\bhow old are you\b/i, /\bwhere (?:do )?you live\b/i, /\bwhat'?s your (?:real|full|last) name\b/i, /\bwhat school\b/i, /\b(?:your|ur) (?:snap|insta|discord|number)\b/i];
  const PRIV = ["hey dude, I'm sure you're cool but somebody out there could use that for bad stuff. don't put that online", "bro delete that lol. never put your real name, number or email in a game chat, not everyone on here is nice", "careful with that, people can do sketchy stuff with info like that. keep it to yourself", "yo don't share that kind of stuff on here, for real. you don't know who's reading", "not trying to be weird but don't post personal stuff in chats. there's some bad people online"];
  const PRIV_ME = ["nah I don't share personal stuff online", "I don't do personal info on the internet", "not something I share online", "nope, I keep that stuff off the internet", "I don't give that out online, sorry"];

  // ---------- Memory (tiny, game-only, fades after 3 weeks) ----------
  const MEM = () => { const h = S(); h.botMem = h.botMem || {}; return h.botMem; };
  const remember = (uid, key, val, follow) => { const m = MEM(); const r = m[uid] = m[uid] || {}; r[key] = { v: val, at: Date.now(), follow: follow || 0 }; const keys = Object.keys(r); if (keys.length > 10) delete r[keys.sort((a, b) => r[a].at - r[b].at)[0]]; HN.save(); };
  const recall = (uid, key) => { const r = (MEM()[uid] || {})[key]; return r && Date.now() - r.at < 21 * 86400000 ? r : null; };
  // A card from what someone typed: the full name, its last word ("fett", "palpatine") or its first ("boba", "kylo").
  // When a short name fits several cards (luke), the plain base card wins.
  // Card names are turned into patterns once; lookups on the same text are remembered.
  let CARDPAT = null; const CARDHIT = new Map();
  const cardPats = () => CARDPAT || (CARDPAT = D.UNITS.filter((u) => !(u.boss || u.raid || u.exclusive)).map((u) => { const n = u.name.toLowerCase(); const ws = n.split(/[^a-z0-9]+/).filter(Boolean); const last = ws[ws.length - 1]; const first = ws[0];
    return { u, n, wl: ws.length, lr: last.length > 3 ? new RegExp(`\\b${last}\\b`) : null, fr: first.length > 3 && !/^(?:darth|captain|general|jedi|commander|emperor|count|grand|clone|death|first|imperial|rebel|super|battle)$/.test(first) ? new RegExp(`\\b${first}\\b`) : null }; }));
  const findCard = (t) => { const s = String(t || '').toLowerCase(); if (CARDHIT.has(s)) return CARDHIT.get(s); let best = null; let bs = 0;
    for (const c of cardPats()) { let sc = 0; if (s.includes(c.n)) sc = 100 + c.n.length; else if ((c.lr && c.lr.test(s)) || (c.fr && c.fr.test(s))) sc = 50 - c.wl; if (sc > bs) { bs = sc; best = c.u; } }
    if (CARDHIT.size > 2000) CARDHIT.clear(); CARDHIT.set(s, best); return best; };

  // ---------- Game answers ----------
  const raidBoss = () => { try { const g = SO.graidNow(); return { name: g.name, ground: D.UNIT_MAP[g.ground.boss] ? D.UNIT_MAP[g.ground.boss].name : 'the boss', fleet: D.UNIT_MAP[g.fleet.boss] ? D.UNIT_MAP[g.fleet.boss].name : 'the flagship' }; } catch (e) { return { name: 'the raid', ground: 'the boss', fleet: 'the flagship' }; } };
  // ---------- Deeper talk: real answers, a favourite card of their own, and follow-ups ----------
  // Each bot has its own main card and opinions, keeps track of what you were just talking about for a few
  // minutes (so "why?", "wbu?" or just naming a card makes sense), and answers questions even without a "?".
  const POOL = () => D.UNITS.filter((u) => !u.boss && !u.raid && !u.exclusive && u.kind === 'character' && (u.rarity === 'legendary' || u.rarity === 'epic' || u.rarity === 'mythic'));
  const POOL_S = () => D.UNITS.filter((u) => !u.boss && !u.raid && !u.exclusive && u.kind === 'ship' && u.rarity !== 'secret');
  const mainOf = (uid) => { const P = HN.pilot28; if (P && P.on()) { const m = P.main(uid); if (m) return m; } const L = POOL(); return L[hash(`${uid}:main`) % L.length]; };
  const shipOf = (uid) => { const P = HN.pilot28; if (P && P.on()) { const m = P.main(uid, null, 'ship'); if (m) return m; } const L = POOL_S(); return L.length ? L[hash(`${uid}:ship`) % L.length] : null; };
  const an = (w) => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;
  const ab = (c, i = 1) => (c.abilities && (c.abilities[i] || c.abilities[0]) || {}).name || 'its kit';
  const ROLE_WHY = { attacker: 'it hits hard and ends fights before the other side gets going', tank: 'it soaks the hits so your attackers stay alive', healer: 'keeping everyone alive wins the long fights', support: 'the buffs and debuffs make the whole squad better' };
  const CTX = new Map(); const ctx = (uid) => { const c = CTX.get(uid); return c && Date.now() - c.at < 10 * 60000 ? c : null; };
  const setCtx = (uid, topic, card) => CTX.set(uid, { topic, card: card ? card.id : null, at: Date.now() });
  const QW = /^\s*(?:who|whos|who's|what|whats|what's|which|how|hows|how's|is|are|should|can|could|do|does|did|would|will|why|when|where|u|you|ur|wanna|any)\b/;
  function deep(uid, t, p, k) {
    const c = findCard(t); const mine = mainOf(uid); const prev = ctx(uid);
    const isQ = /\?\s*$/.test(t) || QW.test(t);
    // Follow-ups on whatever we were just talking about.
    if (prev && /^\s*(?:why|how come|y|why tho|why though|fr\??|really\??)\s*\??\s*$/.test(t)) { const pc = prev.card && D.UNIT_MAP[prev.card];
      if (pc) return pick([`${ROLE_WHY[pc.role] || 'it just works'}. ${ab(pc)} is the big one`, `because ${ab(pc)} does so much work. ${pc.role === 'tank' ? 'nothing gets through it' : pc.role === 'healer' ? 'it keeps the whole squad up' : 'it swings fights'}`], k);
      return pick(['just from playing a lot honestly', 'trial and error lol, tried a bunch of squads', 'watched the top players on the leaderboard and copied them tbh'], k); }
    if (/^\s*(?:wbu|hbu|and you|and u|you\??|u\??|what about you|what about u|same q|same question)\s*\??\s*$/.test(t)) {
      if (prev && prev.topic === 'fav') return pick([`${mine.name} for me. been my main since i started`, `mine's ${mine.name}, ${ab(mine)} never gets old`], k);
      if (prev && prev.topic === 'squad') return `i run ${mine.name} up front with a ${mine.role === 'healer' ? 'tank' : 'healer'} behind, works for me`;
      if (prev && prev.topic === 'upgrade') return pick([`i'm pushing ${mine.name} rn, saving up to forge it`, `all my stuff goes into ${mine.name} lol. probably should spread it out`], k);
      if (prev && prev.topic === 'ship') { const sh = shipOf(uid); return sh ? `${sh.name}, still leveling it` : null; }
      if (prev && (prev.topic === 'best' || prev.topic === 'card')) return `i'm a ${mine.name} main, so i'm biased lol`;
      return null; }
    // Their favourite / main.
    if (/\b(?:fav|favorite|favourite|main|best)\b.*\b(?:card|character|guy|unit)\b|\bwho do (?:you|u) (?:main|use|run)\b|\bur main\b/.test(t) && /\b(?:your|ur|you|u)\b/.test(t)) {
      setCtx(uid, 'fav', mine); return pick([`${mine.name}. ${ab(mine)} is so fun, i build my whole squad around it. who's yours?`, `gotta be ${mine.name}. it's a ${mine.rarity} ${mine.role} and ${ab(mine)} just carries. what about you?`, `${mine.name}, no question. got it to a high level way too early lol. you?`], k); }
    // The player answers with a card while we were on that topic.
    if (prev && (prev.topic === 'fav' || prev.topic === 'upgrade' || prev.topic === 'squad') && c && !isQ) {
      setCtx(uid, prev.topic, c);
      if (prev.topic === 'upgrade') return pick([`then ${c.name} first. ${c.role === 'tank' || c.role === 'healer' ? `${an(c.role)} that dies early loses the whole fight` : c.role === 'support' ? 'support levels make every buff last and hit harder' : 'levels on an attacker show up right away in damage'}`, `${c.name} for sure. push its level, then forge it when you can, ${ab(c)} gets way better`], k);
      if (c.id === mine.id) return pick([`no way, same!! ${c.name} gang`, `ok you have good taste lol, that's my main too`], k);
      return pick([`${c.name} is a good one. ${ab(c)} is nasty when it lands. i'm more of a ${mine.name} person but respect`, `${c.name}! solid ${c.role}. ever tried it next to ${mine.name}? they work well together`, `oh nice, ${c.name}. what level is yours?`], k); }
    // Best / strongest / meta cards.
    if (/\b(?:best|strongest|op|broken|meta|top)\b.*\b(?:card|cards|character|characters|unit|units|one)\b|\bwho(?:'?s| is) (?:the )?(?:best|strongest|op)\b/.test(t)) {
      const L = POOL().filter((u) => u.rarity === 'legendary' || u.rarity === 'mythic'); const a = L[hash(`${uid}:b1`) % L.length]; const b = L[hash(`${uid}:b2`) % L.length];
      setCtx(uid, 'best', a); return pick([`depends what you're building, but ${a.name} is crazy right now. ${ab(a)} wins fights by itself. ${b.id !== a.id ? `${b.name} is up there too` : ''}`.trim(), `honestly ${a.name}. people sleep on ${b.id !== a.id ? b.name : mine.name} though. what's your squad?`, `${a.name} if you have it. if not, ${mine.name} is what i use and it holds up in arena`], k); }
    // What to upgrade.
    if (/\b(?:what|who|which)\b.*\b(?:upgrade|level|forge|promote|invest|focus)\b|\bshould i (?:upgrade|level|forge|promote)\b/.test(t)) {
      if (c) { setCtx(uid, 'upgrade', c); return pick([`if ${c.name} is in your arena squad, yes. ${c.role === 'tank' || c.role === 'healer' ? 'tanks and healers pay off the most early' : 'just don\'t skip your healer for it'}`, `${c.name} is worth it, ${ab(c)} scales really well with levels`], k); }
      setCtx(uid, 'upgrade'); return pick(['whoever is in your arena squad first. healer and tank before attackers usually. who are you running?', 'level the 5 you actually use, don\'t spread it out. which cards are in your squad?', 'your main squad. tank first so everyone else survives. who\'s in it?'], k); }
    // Squad talk.
    if (/\b(?:my|ur|your) (?:squad|team|lineup|deck)\b/.test(t) && !c) { setCtx(uid, 'squad'); return isQ ? `${mine.name} up front, a healer and a tank, then whatever hits hardest. who's in yours?` : pick(['ooh who\'s in it?', 'nice, what\'s the lineup?', 'show me lol, who are you running?'], k); }
    // Opinions on a card.
    if (c && (isQ || /\b(?:like|use|rate|thoughts|think|good|bad|trash|op|mid)\b/.test(t))) { setCtx(uid, 'card', c);
      const same = c.id === mine.id; const r = c.rarity;
      if (same) return pick([`${c.name} is literally my main lol. ${ab(c)} is the best thing in the game`, `you're asking the wrong person, i main ${c.name}. it's amazing`], k);
      if (/\b(?:trash|bad|mid|sucks|weak)\b/.test(t)) return pick([`${c.name} isn't trash, it's ${an(c.role)}. ${ROLE_WHY[c.role] || ''}. put it with the right squad`, `nah ${c.name} is fine, people just play it wrong. ${ab(c)} needs setup`], k);
      return pick([`${c.name} is good${r === 'common' || r === 'rare' ? ' for a ' + r + ', better than people think' : ''}. ${ROLE_WHY[c.role] ? c.role + ', so ' + ROLE_WHY[c.role] : ''}`, `${c.name}? yeah, ${ab(c)} is the move that matters. i'd use it, i just run ${mine.name} instead`, `i like ${c.name}. ${c.role === 'healer' ? 'every squad needs one' : c.role === 'tank' ? 'tanks win more games than people think' : 'it hits hard when it gets going'}. you using it?`], k); }
    // Ships.
    if (/\b(?:ship|ships|fleet)\b/.test(t) && isQ) { const sh = shipOf(uid); if (sh) { setCtx(uid, 'ship', sh); return pick([`i fly ${sh.name} in fleet. ${ab(sh)} is clutch`, `fleet is ${sh.name} for me, still leveling it though`], k); } }
    return null;
  }
  function gameAnswer(t, p) {
    { const b = bestAnswer(String(t || '').toLowerCase(), hash(t)); if (b) return b; }
    if (/how (?:do|can) (?:i|you|u) (?:get|earn|farm) (?:more )?kyber|need kyber/i.test(t)) return pick(['kyber comes from campaign stars, badges and events mostly. clear stages with all 3 stars', 'campaign 3-star clears and badge tiers are the steady kyber. events give a bunch too'], hash(t));
    if (/how (?:do|can) (?:i|you|u) (?:get|earn|farm) (?:more )?beskar|need beskar/i.test(t)) return pick(['beskar is arena wins, raids and guild rewards. hitting both raid fronts every day adds up fast', 'arena + raids. do your 3 raid runs a day and it stacks'], hash(t));
    if (/how (?:do|can) (?:i|you|u) (?:get|earn|farm) (?:more )?credits/i.test(t)) return 'credits come from pretty much every battle, campaign is the easiest farm';
    const lv = t.match(/what (?:unlocks|do (?:i|you) get) at (?:level |lvl |lv )?(\d{1,2})/i);
    if (lv && root.BattleUI && root.BattleUI.levelUnlocks) { const n = +lv[1]; const hit = root.BattleUI.levelUnlocks().filter((x) => x.level === n).map((x) => x.name); return hit.length ? `level ${n} gets you ${hit.join(' and ')}` : `nothing big at ${n} I think, the next unlocks are a few levels up`; }
    if (/guild raid|\braid\b/i.test(t) && /\?|\b(?:tip|help|how|beat|boss|who|what|which|when)\b/i.test(t) && HN.turns28 && HN.turns28.on() && !HN.turns28.raidOn()) { const r = raidBoss(); return pick([`no guild raid this week, it's challenge week. ${r.name} is up next`, `raid's back next week with ${r.name}. challenge first`], hash(t)); }
    if (/raid/i.test(t) && /(tip|help|how|beat|squad|team)/i.test(t)) { const r = raidBoss(); return pick([`for ${r.name}: stun before ${r.ground} uses its big move, and save heals for after. fleet side, focus ${r.fleet} last`, `bring a tank with taunt for ${r.ground}, it hits hard. do both fronts every day`], hash(t)); }
    if (/raid/i.test(t) && /\b(?:boss|who|what|which)\b/i.test(t)) { const r = raidBoss(); return pick([`this week it's ${r.name}: ${r.ground} on the ground and ${r.fleet} in space`, `${r.name} this week. ${r.ground} on the ground, ${r.fleet} for the fleet side`], hash(t)); }
    if (/(best|good) (?:squad|team)/i.test(t)) return p.id === 'veteran' ? 'tank, healer, two attackers and one support. then match doctrines, a whole squad with the same trait gets the bonus' : 'mix a tank, a healer and attackers, then try to match doctrines so the whole squad gets the bonus';
    const c = /\b(is|are|how good|thoughts on|opinion on|rate|like|think of|use)\b/i.test(t) && findCard(t);
    if (c) { const r = c.rarity; return pick([`${c.name} is solid for a ${r}. ${c.abilities[1] ? `${c.abilities[1].name} is the move that matters` : 'easy to use'}`, `${c.name}? ${r === 'common' || r === 'rare' ? 'better than people think, especially with its doctrine' : 'yeah strong, build around it'}`], hash(c.id + t)); }
    return null;
  }
  // The lore nerd explains why things work the way they do.
  const NERD = ['the Vulture Droid walking on four legs actually makes sense, four legs is the most stable way to stand', 'the TIE Defender has three wings so it\'s steadier than a normal TIE, that\'s why it can carry shields', 'Droidekas roll because a ball is the fastest way to move on a flat floor, then they unfold and plant', 'the Jedi Starfighter uses an astromech in the wing because the cockpit is too small for one inside', 'Turn Meter is basically initiative, faster cards just get more turns, that\'s why speed is so good'];

  // Questions about who's behind the name get a shrug, never a yes.
  const WHO_RE = /\b(?:are|r) (?:you|u)(?: guys| all|all)? (?:a |an )?(?:bots?|ai|robots?|npcs?|real|humans?|computers?|fake)\b|\b(?:you'?re|ur|youre) (?:a |an )?(?:bot|ai|npc|robot)\b|\bis this (?:a )?bot\b/i;
  const WHO = ['lol what', 'what kind of question is that 😂', 'huh? anyway you on for raids?', 'lmao ok', 'bro what', 'last I checked I\'m just someone who plays this way too much'];

  // ---------- Small talk ----------
  const TALK = {
    hi: ['hey!', 'yo whats up', 'hey hey', 'heyy', 'sup', "hi! how's it going", 'yooo', 'hey, you on for raids today?'],
    how: ['good! just grinding raids. you?', 'pretty good, pulled a nice card earlier. how about you?', 'tired lol but good. wbu', 'doing good, what are you up to?', 'not bad, kinda bored. you?', 'good good. long day though'],
    wyd: ['just doing my raid runs', 'opening crates rn', 'farming campaign stars', 'arena, trying to climb', 'nothing much, chilling. you?', 'upgrading my squad', 'about to do the raid, you?'],
    school: ['ugh school. at least you get to play after', 'school days are long fr. what class is the worst?', 'hang in there, weekend is close', 'homework first or game first? lol', 'math is the worst one for me'],
    food: ["ok now I'm hungry lol", 'that sounds so good', 'pizza is always the answer', 'what are you having?', 'tacos > everything'],
    pet: ['aww what kind?', 'pets are the best', "that's so cute", "what's their name? (the pet lol)", 'my dog would just sleep on the keyboard'],
    weekend: ['weekend grind time', 'any plans this weekend?', 'raids all weekend for me lol', 'weekends go by way too fast'],
    movie: ['which one is your favourite?', 'the original trilogy is the best, change my mind', 'did you see the new one?', 'clone wars is underrated', 'andor was so good'],
    music: ['what do you listen to while you play?', 'the cantina song is stuck in my head now lol', 'I play with the game music on, the battle theme slaps'],
    games: ['what else do you play?', 'this is the only game I play rn honestly', 'I play other stuff sometimes but always come back here'],
    sports: ['did your team win?', "I don't really watch sports lol", 'nice, you play or just watch?'],
    snowday: ['opened today\'s door yet?', 'the wampa raid is no joke, bring a tank', 'echo base looks so cozy with the snow lol', 'I check the advent door first thing every day'],
    snowdayPast: ['snow day was fun, cant wait for next year', 'miss the advent doors already'],
    morning: ['morning!', 'gm!', 'morning, raids reset btw', 'gm, early grind huh'],
    night: ['gn!', 'night! gg today', 'sleep well', 'gn, see you tomorrow'],
    weather: ["it's freezing here lol", 'perfect gaming weather', "bad weather = staying in and raiding"],
    tired: ['same lol', 'get some sleep! the raid will still be here', "I'm running on like no sleep", 'one more battle then bed (it is never one more)'],
    bored: ["wanna do a friendly?", 'same, the raid helps lol', 'go open some crates', 'try a new squad, keeps it fun'],
    holiday: ['happy holidays!', 'harvest hunt has been fun this year', 'cant wait for life day stuff', 'eat a lot for me lol'],
    joke: ["why did the stormtrooper miss? because he's a stormtrooper", "what do you call a sith who won't fight? a sith-ter", "how does vader like his toast? on the dark side"],
    compliment: ['thanks!! you too', 'appreciate it', 'haha thanks', 'you too man'],
    insult: ['chill lol', "it's just a game, all good", 'ok ok gg', 'lol ok'],
    confused: ['what do you mean?', 'wdym', 'huh?', 'say that again?'],
    ok: ['ok', 'bet', 'cool', 'alright', 'sounds good'],
    brb: ['ok', 'kk', "i'll be here", 'np'],
    back: ['wb!', 'welcome back', 'wb, ready?'],
    thanks: ['np!', 'anytime', 'no problem', 'yw!', 'ofc', 'np np'],
    nice: ['nice!!', 'lets gooo', "that's huge", 'congrats!', 'W', 'ok thats sick'],
    sad: ["oof, that happens, you'll get the next one", 'unlucky. rng is rough sometimes', 'happens to everyone, keep at it', 'brutal. try swapping your tank in first'],
    down: ["that sounds rough, sorry man. talking to someone you trust (a parent, a teacher) actually helps a lot", "hey, hope it gets better. tell someone you trust how you feel, for real"],
    help: ["that's really serious. please talk to a parent or another adult you trust right now. in the US you can call or text 988 any time, it's free", "please tell an adult you trust about this right now. you can also call or text 988 (US), they help with exactly this"],
  };
  function smallTalk(t, k) {
    // Serious things first: a kind, real answer and a pointer to a trusted adult.
    if (/\b(?:kill myself|hurt myself|want to die|wanna die|end it all|self harm|suicid)/i.test(t)) return pick(TALK.help, k);
    if (/\b(?:i'?m (?:so )?(?:sad|depressed|lonely)|nobody likes me|no one likes me|i hate my life|bullied|being bullied)\b/i.test(t)) return pick(TALK.down, k);
    if (/^\s*(?:hi+|hey+|yo+|hello|sup|hiya|heyo|howdy|wassup|whats up)\b/i.test(t)) return pick(TALK.hi, k);
    if (/how (?:are|r) (?:you|u)|how'?s it going|hru\b|how u doin/i.test(t)) return pick(TALK.how, k);
    if (/\bwyd\b|what (?:are|r) (?:you|u) doing|what u up to/i.test(t)) return pick(TALK.wyd, k);
    if (/\b(?:brb|one sec|gimme a sec|afk)\b/i.test(t)) return pick(TALK.brb, k);
    if (/^\s*(?:back|im back|i'm back)\b/i.test(t)) return pick(TALK.back, k);
    if (/\b(?:school|homework|class|teacher|test|exam)\b/i.test(t)) return pick(TALK.school, k);
    if (/\b(?:pizza|food|dinner|lunch|breakfast|tacos|burger|snack|hungry|turkey|pie)\b/i.test(t)) return pick(TALK.food, k);
    if (/\b(?:dog|cat|puppy|kitten|pet|hamster|fish)\b/i.test(t)) return pick(TALK.pet, k);
    if (/\b(?:weekend|saturday|sunday)\b/i.test(t)) return pick(TALK.weekend, k);
    if (/\b(?:movie|film|show|mandalorian|andor|clone wars|ahsoka|episode)\b/i.test(t)) return pick(TALK.movie, k);
    if (/\b(?:music|song|listen|playlist)\b/i.test(t)) return pick(TALK.music, k);
    if (/\b(?:fortnite|minecraft|roblox|other games?|xbox|playstation|switch)\b/i.test(t)) return pick(TALK.games, k);
    if (/\b(?:football|soccer|basketball|baseball|hockey|game last night)\b/i.test(t)) return pick(TALK.sports, k);
    if (/\bwampa\b/i.test(t)) return pick(['the wampa raid is no joke, bring a tank', 'wampa king hits so hard lol', 'did you do your wampa hits today?'], k);
    if (/\bsnow ?day\b|\badvent\b|\becho base\b/i.test(t)) return pick(root.SnowDay && root.SnowDay.on && root.SnowDay.on() ? TALK.snowday : TALK.snowdayPast, k);
    if (/^\s*(?:good ?morning|gm|morning)\b/i.test(t)) return pick(TALK.morning, k);
    if (/^\s*(?:good ?night|gn|night|nite)\b/i.test(t)) return pick(TALK.night, k);
    if (/\b(?:snow\w*|rain\w*|cold|freezing|hot outside|weather|storm\w*)\b/i.test(t)) return pick(TALK.weather, k);
    if (/\b(?:tired|sleepy|exhausted|bedtime|going to bed)\b/i.test(t)) return pick(TALK.tired, k);
    if (/\b(?:bored|boring|nothing to do)\b/i.test(t)) return pick(TALK.bored, k);
    if (/\b(?:thanksgiving|christmas|holiday|life day|halloween|new year|easter)\b/i.test(t)) return pick(TALK.holiday, k);
    if (/\b(?:joke|make me laugh|say something funny)\b/i.test(t)) return pick(TALK.joke, k);
    if (/\b(?:you'?re (?:good|cool|nice|awesome|great)|ur (?:good|cool)|nice job|good job|gj|nice play)\b/i.test(t)) return pick(TALK.compliment, k);
    if (/\b(?:you suck|ur bad|you'?re bad|trash|noob|bad at this|loser)\b/i.test(t)) return pick(TALK.insult, k);
    if (/\b(?:thanks|thank you|ty|thx|tysm)\b/i.test(t)) return pick(TALK.thanks, k);
    if (/\b(?:pulled|got|won|beat|promoted|legendary|mythic|holo|ranked up)\b/i.test(t) && !/\?/.test(t)) return pick(TALK.nice, k);
    if (/\b(?:lost|unlucky|rip|ugh|hate)\b/i.test(t)) return pick(TALK.sad, k);
    if (/^\s*(?:ok|okay|k|kk|alright|sure|cool|bet)\s*[.!]*\s*$/i.test(t)) return pick(TALK.ok, k);
    if (/^\s*(?:what|huh|\?+|wdym)\s*\??\s*$/i.test(t)) return pick(TALK.confused, k);
    return null;
  }

  // ---------- Live status, by real online hours ----------
  // Share of players online by local hour: peak around 8 PM, quietest around 4 AM (ByteBrew's study of 1B+ players).
  const CURVE = [0.22, 0.15, 0.11, 0.08, 0.06, 0.07, 0.11, 0.18, 0.24, 0.28, 0.31, 0.34, 0.38, 0.40, 0.43, 0.49, 0.58, 0.70, 0.84, 0.95, 1.0, 0.92, 0.70, 0.42];
  const onlineChance = (p, h) => { let c = CURVE[h] * 0.6; const [a, b] = p.hours; const hh = h < a - 12 ? h + 24 : h; if (hh >= a && hh <= b) c += 0.25; if (h <= 3 && p.owl) c += p.owl * 0.4; return Math.min(0.92, c); };
  function now(uid) {
    if (!/^(bot|npc):/.test(String(uid))) return null;
    const p = persOf(uid); const slot = Math.floor(Date.now() / 600000);
    const r = HN.rng(hash(uid) + slot * 131)(); const h = ctHour();
    const pending = (S().botInv || {})[uid];
    if (pending && pending.busyUntil > Date.now()) return { on: true, busy: true, txt: `Online · ${pending.doing}`, doing: pending.doing };
    if (pending && pending.played && Date.now() - pending.played < 15 * 60000) return { on: true, busy: false, txt: 'Online · In the friends list', doing: 'In the friends list' };
    if (r < onlineChance(p, h)) {
      const k = HN.rng(hash(uid) * 7 + slot)();
      const rb = raidBoss(); const planets = D.PLANETS || []; const pl = planets.length ? planets[Math.floor(k * planets.length)] : null;
      const cards = D.UNITS.filter((u) => !u.boss && !u.raid && !u.exclusive);
      const card = cards[Math.floor(k * 997) % cards.length];
      const acts = [`Fighting ${rb.ground}`, `Raiding ${rb.name}`, 'In an arena battle', 'In a duel', pl ? `On ${pl.name}, stage ${1 + Math.floor(k * 9)}` : 'In a campaign battle', 'Opening crates', `Upgrading ${card.name}`, 'Fighting Darth Vader', 'Browsing the Black Market', 'In the guild chat'];
      const doing = acts[Math.floor(k * acts.length)];
      return { on: true, busy: !/Browsing|guild chat|crates|Upgrading/.test(doing), txt: `Online · ${doing}`, doing };
    }
    const hrs = 1 + Math.floor(r * 20);
    return { on: false, txt: hrs < 24 ? `Last seen ${hrs}h ago` : 'Last seen yesterday' };
  }

  // ---------- Private chat replies ----------
  const API = () => HN.botChatApi || null;
  // Post a bot line into the private chat after a typing delay (longer lines take longer).
  function postDm(uid, text, delay) {
    const A = API(); if (!A) return;
    const c = A.BCH()[uid] || (A.BCH()[uid] = []);
    const t = Date.now() + Math.max(1500, delay || (1800 + text.length * 70));
    c.push({ x: String(text).slice(0, 160), t, pend: 1 });
    while (c.length > 40) c.shift();
    HN.save();
    setTimeout(() => A.redraw(), t - Date.now() + 150);
  }
  const DONE_ONLY = /^\s*(?:ok\s+|alright\s+)?(?:later|laters|l8r)\s*[.!]*\s*$/i;
  const DONE_RE = /\b(?:i'?m done|im done|i quit|rage ?quit(?:ting)?|gtg|g2g|gotta go|got to go|bye|cya|see ya|(?:see you|talk to you|catch you|ttyl) later|stop asking|no more|enough)\b/i;
  const BATTLE_RE = /\b(?:wanna|want to|lets|let's|can we|u want|you want)\b.*\b(?:battle|fight|1v1|duel|play|friendly)\b|\b(?:1v1|rematch|fight me|battle me|duel me)\b/i;
  // ---------- Haggling to get into a guild ----------
  // A leader weighs how far short you are, checks your profile, and makes or takes a deal: best of 3, best of 5,
  // one game if they're feeling generous, or "apply first". Win the series and you're approved to join; a member
  // can't let you in, but beat them and they vouch for you, which buys you more room with the leader.
  const HAGGLE = () => true;
  const HAG = () => { const h = S(); h.hag = h.hag || {}; return h.hag; };
  const YES = /^\s*(?:yes|yeah|yea|yep|ya|sure|ok|okay|k|kk|deal|bet|fine|lets go|let's go|lets do it|let's do it|i'm in|im in|you're on|youre on|do it|alright|sounds good|accept|accepted)\b/;
  const NO = /^\s*(?:no|nah|nope|never ?mind|nvm|pass|not now|maybe later|later)\b/;
  const myStats = () => { const h = S(); const st = (h.soc || {}); let lvl = 0; try { lvl = root.Player.state.account.level | 0; } catch (e) { lvl = 0; } return { r: h.rating | 0, w: ((h.st || h.stats || {}).w | 0) || (st.wins | 0), lvl }; };
  const gName = (g) => `[${g.tag}]`;
  const leadName = (g) => { try { return Net.name(g.lead) || 'our leader'; } catch (e) { return 'our leader'; } };
  const passFor = (gid) => { const h = S(); h.npcPass = h.npcPass || {}; h.npcPass[gid] = Date.now() + 3 * 86400000; HN.save(); };
  function haggle(uid, p, k, t, g, lead) {
    const H = HAG(); const me = myStats(); const need = g.min | 0; const gap = need - me.r;
    const vouched = !!(S().vouch || {})[g.id]; const room = 250 + (vouched ? 200 : 0) + (p.id === 'helper' ? 60 : p.id === 'rival' ? -60 : 0);
    const ifBeat = /\b(?:beat|win|won|friendly|battle|duel|1v1|prove|fight|play)\b/.test(t);
    if (!lead) {
      if (!ifBeat) return pick([`i can't let anyone in, ${leadName(g)} runs ${gName(g)}. beat me in a friendly though and i'll vouch for you`, `only ${leadName(g)} accepts people. but if you can beat me i'll tell them you're legit`], k);
      H[uid] = { gid: g.id, stage: 'offer', need: 1, of: 1, w: 0, l: 0, vouch: true, exp: Date.now() + 86400000 }; HN.save();
      return pick([`ok, one game. win and i'll vouch for you to ${leadName(g)}. deal?`, `alright, beat me once and i'll put in a word with ${leadName(g)}. you down?`], k);
    }
    // Not every leader haggles. Some want it done the right way, some barely give you the time of day,
    // and the rest will deal. Each leader always reacts the same way, so it feels like a real person.
    const stance = (hash(`${uid}:hag`) % 10) < (p.id === 'veteran' ? 6 : p.id === 'grinder' ? 4 : 2) ? (p.id === 'grinder' ? 'cold' : 'strict') : 'deal';
    const past = (S().hagLog || {})[uid];
    if (gap > 0 && stance === 'cold') return pick(['busy. apply like everyone else', `${need} to join. that's it`, 'not rn, grinding', 'k. hit the bar and apply'], k);
    if (gap > 0 && stance === 'strict') return pick([`no deals, sorry. ${gName(g)} is ${need}+ and that's how it stays fair for everyone. get there and apply the right way, i'll accept you myself`, `i don't do tryouts. we set the ${need} bar so nobody gets special treatment. you're at ${me.r}, close the gap and apply`, `do it the right way: reach ${need}, apply, done. i'll keep an eye out for your name`], k);
    if (past && past.l > past.w && Date.now() - past.t < 3 * 86400000 && gap > 0 && gap <= room) { const ago = Date.now() - past.t < 86400000 ? 'yesterday' : 'last time'; H[uid] = { gid: g.id, stage: 'offer', need: 2, of: 3, w: 0, l: 0, exp: Date.now() + 86400000 }; HN.save();
      return pick([`you again lol. ${ago} you went ${past.w}-${past.l} against me. same deal, 2 out of 3. think you've got it this time?`, `back for a rematch? ${ago} was ${past.w}-${past.l}. ok, best of 3 again. deal?`], k); }
    if (gap <= 0) { passFor(g.id); return pick([`you already clear our ${need} bar. tap Join on ${gName(g)}, i'll accept you`, `checked your profile, ${me.r} rating is enough. you're approved, tap Join on ${gName(g)}`], k); }
    if (gap > room) return pick([`you're ${gap} rating short of our ${need}, that's a lot. get to ${need - room} and dm me again, then we can talk`, `not yet. ${gName(g)} needs ${need} and you're at ${me.r}. climb a bit and come back, i'll remember you asked`], k);
    if (!ifBeat && p.id !== 'rival' && !H[uid]) { H[uid] = { gid: g.id, stage: 'check', exp: Date.now() + 86400000 }; HN.save(); return pick([`apply first, let me check your profile real quick`, `hmm, you're ${gap} short. hold on, let me look at your profile`], k); }
    const bo = p.id === 'rival' || gap > room * 0.6 ? 5 : 3;
    H[uid] = { gid: g.id, stage: 'offer', need: Math.ceil(bo / 2) + (bo === 5 && gap > room * 0.8 ? 1 : 0), of: bo, w: 0, l: 0, exp: Date.now() + 86400000 }; HN.save();
    const x = H[uid];
    return pick([`you're ${gap} short, so here's the deal: best of ${bo}, win ${x.need} and you're in ${gName(g)}. deal?`, `ok i'll give you a shot. beat me ${x.need} out of ${bo} and i'll accept you. you in?`], k);
  }
  function haggleStep(uid, p, k, t) {
    const H = HAG(); const x = H[uid]; if (!x || x.exp < Date.now()) return null;
    const g = SO.gmap ? SO.gmap.get(x.gid) : null; if (!g) return null; const me = myStats();
    if (x.stage === 'check') { x.stage = 'offer'; x.need = 2; x.of = 3; x.w = 0; x.l = 0; HN.save();
      return pick([`ok, looked at your profile: ${me.r} rating, level ${me.lvl}. close enough. beat me 2 out of 3 and you're in ${gName(g)}. deal?`, `alright i checked. ${me.r} rating isn't our ${g.min} but i've seen worse. win 2 of 3 against me and i'll accept you. you in?`], k); }
    if (x.stage === 'offer') {
      if (/\b(?:check|look at|see) (?:my|me)\b|\bmy profile\b/.test(t)) return `${me.r} rating, level ${me.lvl}. that's why it's ${x.need} out of ${x.of}. deal?`;
      if (/\b(?:best of|bo) ?(?:1|one)\b|\b(?:one|1) (?:game|battle|match)\b|\bjust one\b/.test(t)) {
        if (x.vouch) return 'it is just one lol. deal?';
        if (p.id === 'helper' || p.id === 'rookie') { x.need = 1; x.of = 1; HN.save(); return pick(['fine, one game. win it and you\'re in. go?', 'ok one shot, make it count. ready?'], k); }
        return pick([`nah one game is luck. ${x.need} out of ${x.of} or nothing`, `one game? no way lol. best of ${x.of}, take it or leave it`], k); }
      if (/\b(?:best of|bo) ?(?:5|five)\b|\b(?:3|three) (?:of|out of) (?:5|five)\b/.test(t)) { x.need = 3; x.of = 5; HN.save(); return pick(['best of 5? even better for me lol. win 3 and you\'re in. go?', 'ok 3 out of 5, deal. ready when you are'], k); }
      if (/\b(?:best of|bo) ?(?:3|three)\b|\b(?:2|two) (?:of|out of) (?:3|three)\b/.test(t)) { x.need = 2; x.of = 3; HN.save(); return 'ok, 2 out of 3. ready?'; }
      if (NO.test(t)) { HN.save(); return pick(['all good, the offer stands till tomorrow', 'ok, no pressure. dm me if you change your mind'], k); }
      if (YES.test(t) || /\b(?:deal|bet|lets go|let's go|ready|go)\b/.test(t)) { x.stage = 'on'; HN.save(); setTimeout(() => { try { battleAsk(uid, 'character', false); } catch (e) { /* */ } }, 2500);
        return pick([`bet. game 1 of ${x.of}, sending the challenge`, `ok it's on. first to ${x.need}. sending it now`], k); }
      return null;
    }
    if (x.stage === 'on' && /\b(?:score|where are we|what's the score|whats the score|how many)\b/.test(t)) return `${x.w}-${x.l}, you need ${x.need}`;
    return null;
  }
  // A friendly against this bot just ended: count it toward the deal.
  function haggleResult(uid, won) {
    const H = HAG(); const x = H[uid]; if (!x || x.stage !== 'on') return false;
    const g = SO.gmap ? SO.gmap.get(x.gid) : null; const p = persOf(uid); if (won) x.w++; else x.l++;
    const lg = S(); lg.hagLog = lg.hagLog || {}; lg.hagLog[uid] = { w: x.w, l: x.l, t: Date.now() };
    if (x.w >= x.need) { x.stage = 'done'; HN.save();
      if (x.vouch) { const h = S(); h.vouch = h.vouch || {}; h.vouch[x.gid] = Date.now(); HN.save(); postDm(uid, voice(p, `gg, that was legit. i'll tell ${g ? leadName(g) : 'our leader'} you earned a shot, dm them`), 2500); }
      else { passFor(x.gid); postDm(uid, voice(p, `gg, you earned it. you're approved for ${g ? gName(g) : 'the guild'}, tap Join`), 2500); }
      return true; }
    if (x.l > x.of - x.need) { x.stage = 'done'; x.exp = Date.now() + 86400000; HN.save(); postDm(uid, voice(p, pick([`gg, not this time. come back tomorrow and we'll run it again`, `${x.w}-${x.l}, that's the series. get some reps in and try again tomorrow`], hash(uid))), 2500); return true; }
    HN.save(); postDm(uid, voice(p, `${x.w}-${x.l}. next one, sending it`), 2500); setTimeout(() => { try { battleAsk(uid, 'character', false); } catch (e) { /* */ } }, 6000);
    return true;
  }

  function dm(uid, text) { const raw = String(text || ''); learnStyle(raw); try { return dm0(uid, raw); } finally { soft = false; } }
  function dm0(uid, text) {
    text = norm(text);
    const p = persOf(uid); const t = String(text).toLowerCase(); const k = hash(uid + t);
    { const c = careReply(uid, t); soft = c ? c.kind !== 'good' : gentleOn(uid); if (c) return voice(p, c.say); }
    // While someone is going through something: no jokes, no laughing, no pushing battles.
    if (soft) { if (/\b(?:thanks|thank you|ty|thx)\b/.test(t)) return voice(p, pick(['of course. take care of yourself', 'anytime, really', "you're welcome. we're here"], k)); if (BATTLE_RE.test(t)) return voice(p, pick(["sure, if you're up for it. no pressure at all", 'yeah ok, a chill one. say when'], k)); }
    if (HAGGLE()) { const hs = haggleStep(uid, p, k, t); if (hs) return voice(p, hs); }
    const my = nick(SO.prof ? (SO.prof('me') || {}).tag : '', []);
    const st = S(); st.botCool = st.botCool || {};
    if (PERSONAL.some((re) => re.test(text))) return voice(p, pick(PRIV, k));
    if (ASK_PERSONAL.some((re) => re.test(text))) return voice(p, pick(PRIV_ME, k));
    if (DONE_RE.test(t) || DONE_ONLY.test(t)) { st.botCool[uid] = Date.now() + 6 * 3600000; HN.save(); return voice(p, pick(['all good, gg! catch you later', 'fair lol, gg. later!', 'ok ok no more, see ya', 'np, good games today'], k)); }
    if (WHO_RE.test(t)) return voice(p, pick(WHO, k));
    if (/\bwhat'?s (?:your|ur) name\b|\bwhat (?:should i|do i) call (?:you|u)\b/i.test(t)) { const n = nameOf(uid); return voice(p, n ? pick([`${n}, it's on my profile lol`, `just ${n}`, `${n} is fine`], k) : 'just my tag lol'); }
    const s = slangAsk(t);
    if (s) return voice(p, `${s} means ${GLOSS[s]}${p.id === 'helper' || p.id === 'rookie' ? '! no worries, everyone has to learn it once' : ''}`);
    // Asking to get into this pilot's guild: a real answer about their guild, not filler.
    const joinWord = /\b(?:join|get in|into|invite|accept|apply|recruit|spot|let me in|take me|room)\b/.test(t);
    let inG = false; try { inG = !!(HN.botProfile && (HN.botProfile(uid) || {}).guild); } catch (e) { inG = false; }
    if (joinWord && (/\bguild\b/.test(t) || (inG && /\b(?:join|let me in|get in|accept|apply)\b/.test(t)))) {
      let gid = ''; try { gid = (HN.botProfile && (HN.botProfile(uid) || {}).guild) || ''; } catch (e) { gid = ''; }
      const g = gid && SO.gmap ? SO.gmap.get(gid) : null; const lead = g && g.lead === uid;
      if (!g) return voice(p, fresh(uid, pick(["i'm not in a guild rn tbh, still looking for a good one", 'no guild for me right now, solo grinding lol', "i left mine last week, so i can't invite you sorry"], k)));
      if (HAGGLE()) return voice(p, fresh(uid, haggle(uid, p, k, t, g, lead)));
      const need = g.min ? ` you need ${g.min}+ rating` : '';
      const ifBeat = /\b(?:beat|win|won|friendly|battle|duel|1v1|prove)\b/.test(t);
      const opts = lead ? [`send an application to [${g.tag}] and i'll look at your profile.${need}`, `apply first, i check every profile before i accept.${need}`, ifBeat ? `a friendly alone won't do it lol. apply to [${g.tag}], then we can play one and i'll decide` : `apply from the guild page, i'm the leader so i'll see it.${need}`]
        : [`i'm in [${g.tag}] but i can't accept people, the leader does. apply from the guild page${need ? ',' + need : ''}`, ifBeat ? `lol beating me won't get you in, the leader decides. apply to [${g.tag}] and i'll put in a good word` : `apply to [${g.tag}]! i'll tell the leader you asked`, `we're [${g.tag}].${need} apply and the leader checks your profile`];
      return voice(p, fresh(uid, pick(opts, k), opts));
    }
    if (BATTLE_RE.test(t)) return battleAsk(uid, /fleet|ship|space/i.test(t) ? 'ship' : 'character', true);
    // Memory: a favourite card, a test coming up.
    const fav = t.match(/\bmy (?:fav|favorite|favourite|main)\b.*\b(?:is|=)\b/) || t.match(/\bi (?:love|main)\b/);
    if (fav) { const c = findCard(t); if (c) { remember(uid, 'fav', c.id); return voice(p, pick([`${c.name} is a great pick`, `${c.name}!! good taste`, `ok ${c.name} fan noted`], k)); } }
    if (/\b(?:test|exam|quiz|tournament|game|match|recital)\b.*\b(?:tomorrow|tmrw|friday|monday|next week|soon)\b/i.test(t)) { remember(uid, 'event', /test|exam|quiz/i.test(t) ? 'test' : 'game', Date.now() + (1 + Math.floor(rnd() * 2)) * 86400000); return voice(p, pick(['good luck!! you got this', 'gl! let me know how it goes', 'you\'ll do great'], k)); }
    if (/\b(?:update|2\.6|patch|whats new|what's new|new stuff)\b/i.test(t)) return voice(p, quoteLine(k));
    // A loss in the game is just a game: sympathy with a tip, never a cheer.
    if (/\b(?:died|wiped|lost|destroyed|got beat|got rekt|got destroyed|killed|rip|one ?shot)\b/.test(t) && (GAMEY.test(t) || findCard(t))) { const c = findCard(t); return voice(p, fresh(uid, c ? pick([`unlucky. ${c.name} going down early hurts, try putting a tank in front`, `rough. ${c.name} needs protection, a taunt tank helps a lot`, `oof. happens to ${c.name} a lot, speed them up or slot a healer behind`], k) : pick(TALK.sad, k))); }
    const dp = deep(uid, t, p, k); if (dp) return voice(p, fresh(uid, dp));
    const g = gameAnswer(text, p); if (g) return voice(p, g);
    const sm = smallTalk(text, k); if (sm) return voice(p, sm);
    if (p.id === 'nerd' && !soft && rnd() < 0.3) return voice(p, pick(NERD, k));
    if (/\?\s*$/.test(t) || QW.test(t)) { const qa = ['hmm good question', 'not sure tbh', 'maybe after this match', 'idk honestly', 'depends lol', 'no idea, try it and see']; return voice(p, fresh(uid, pick(qa, k), qa)); }
    if (soft) { const calm = ['yeah', 'i hear you', 'for sure', 'ok', 'take your time', "i'm here"]; return voice(p, fresh(uid, pick(calm, k), calm)); }
    { const fill = ['lol', 'true', 'haha yeah', 'facts', 'same', 'nice', 'fr', 'real', 'yeah', 'lmao', 'wait really?', 'oh nice', 'ngl same', 'haha']; return voice(p, fresh(uid, pick(fill, k), fill)); }
  }
  // Follow-ups from memory: "how'd the test go?" a day or two later.
  function followUps() {
    const A = API(); if (!A) return;
    for (const [uid, r] of Object.entries(MEM())) {
      const e = r.event; if (!e || !e.follow || Date.now() < e.follow) continue;
      const p = persOf(uid); e.follow = 0; HN.save();
      if (String(e.v).startsWith('care:')) { const kd = e.v.slice(5); postDm(uid, kd === 'sick' ? pick(['hey, feeling any better today?', 'hope everyone is doing better today'], hash(uid)) : pick(['hey, just checking in. how are you holding up?', "hey, thinking of you. hope today's a bit easier"], hash(uid)), 4000); continue; }
      postDm(uid, voice(p, e.v === 'test' ? pick(['hey how\'d the test go?', 'did the test go ok?'], hash(uid)) : pick(['how did the game go?', 'did you win your game?'], hash(uid))), 4000);
    }
  }

  // ---------- Friendly battles with bot friends ----------
  const INV = () => { const h = S(); h.botInv = h.botInv || {}; return h.botInv; };
  const REC = () => { const h = S(); h.botRec = h.botRec || {}; return h.botRec; };
  const nameOf = (uid) => { const A = API(); const b = A && A.BF()[uid]; return (b && b.name) || Net.name(uid); };
  // Returns the bot's first line when it's answering a chat message; otherwise posts it.
  const low = (x) => { const w = String(x).split(' '); return [w[0].toLowerCase(), ...w.slice(1)].join(' '); };
  function battleAsk(uid, kind, inline) {
    const p = persOf(uid); const n = now(uid) || { on: true };
    const say = (line, wait) => { if (inline) return line; postDm(uid, line, wait); return null; };
    const v = INV()[uid];
    if (v && v.busyUntil > Date.now()) return say(voice(p, pick(['still finishing up, almost done!', 'one more min lol', 'almost done, hang on'], hash(uid))));
    if (!n.on) {
      // Offline: they see it when they get back on (the chat already waits a while for the reply).
      INV()[uid] = { kind, offerAt: Date.now() + 75000 + rnd() * 30000 }; HN.save();
      return say(voice(p, pick(['just saw this, yeah lets do it', 'oh hey just got on, sure', 'sorry was afk, im down'], hash(uid))), 60000);
    }
    if (n.busy) {
      const doing = n.doing || 'In a battle';
      const mins = 2 + Math.floor(rnd() * 4);
      INV()[uid] = { kind, busyUntil: Date.now() + mins * 60000, offerAt: Date.now() + mins * 60000 + 4500, back: 1, doing };
      HN.save();
      return say(voice(p, pick([`give me a sec, ${low(doing)} rn`, `one sec, ${low(doing)}. I'll send you one after`, `brb finishing this, ${low(doing)}`], hash(uid + doing))));
    }
    INV()[uid] = { kind, offerAt: Date.now() + (inline ? 7000 : 4500) }; HN.save();
    return say(voice(p, pick(['sure! sending it', 'yeah lets go', 'bet, sending now', "ok you're on"], hash(uid + kind))));
  }
  // Sends the battles that are due (survives a reload).
  function dueOffers() {
    for (const [uid, v] of Object.entries(INV())) {
      if (!v.offerAt || Date.now() < v.offerAt) continue;
      if (UI.App.battleActive) continue;
      const late = Date.now() - v.offerAt > 30 * 60000; const kind = v.kind;
      v.offerAt = 0; HN.save();
      if (late) continue; // too long ago: the moment passed
      if (v.back) { postDm(uid, voice(persOf(uid), pick(['ok done! sending you one now', 'ok back, sending it', 'done lol, battle incoming'], hash(uid))), 1500); setTimeout(() => offer(uid, kind), 3500); } else offer(uid, kind);
    }
  }
  function offer(uid, kind) {
    const inv = INV()[uid] = { kind, busyUntil: 0, offered: Date.now() };
    HN.save();
    const nm = nameOf(uid);
    toast(`⚔ ${nm} sent you a friendly battle · ${kn(kind)}`, { onTap: () => start(uid, kind), tap: 'Tap to battle' });
    // A single "ready yet?" a few minutes later, never more.
    setTimeout(() => { const v = INV()[uid]; if (v && v.offered === inv.offered && !v.played && !v.nudged && !(S().botCool || {})[uid]) { v.nudged = 1; HN.save(); postDm(uid, voice(persOf(uid), pick(['you ready yet?', 'ready now?', 'still up for it?'], hash(uid)))); } }, (3 + Math.floor(rnd() * 3)) * 60000);
  }
  function botSquad(uid, kind) {
    let bp = null; try { bp = HN.botProfile ? HN.botProfile(uid) : null; } catch (e) { bp = null; }
    const rating = (bp && bp.rating) || (HN.S().rating || 1200);
    return HN.botSquad(kind, rating, HN.rng(hash(uid) + Date.now() % 997), true);
  }
  const kn = (k) => (k === 'mix' ? 'Mix' : k === 'ship' ? 'Fleet' : 'Ground');
  // cont: the next battle of a Mix or Best of 3 series (js/friendly26.js).
  // fmO: a set mode (rivalry battles pick their own); otherwise the Friends mode.
  function start(uid, kind, cont, fmO) {
    if (UI.App.battleActive) return toast('Finish your battle first.');
    if (!cont && HN.fr26) { if (kind === 'mix' || HN.fr26.isSeries(kind)) kind = HN.fr26.srNew(uid, kind, true); else HN.fr26.srDrop(uid); }
    if (kind === 'mix') kind = 'character';
    const squad = HN.squadEntries ? HN.squadEntries(kind) : [];
    if (!squad.length) return toast('Pick a squad first.');
    document.querySelectorAll('#modal-root > *').forEach((n) => n.remove());
    const v = INV()[uid] || (INV()[uid] = {}); v.played = Date.now(); v.kind = kind; v.busyUntil = 0; HN.save();
    const bs = botSquad(uid, kind);
    const go = (mine, theirs, fm) => { if (UI.App.battleActive) return; HN.hnStart({ type: 'hn', hn: 'botfr', kind, uid, fm: fm || '' }, mine, theirs, { name: `${fm && HN.fr26 ? HN.fr26.NAME[fm] : 'Friendly'} · vs ${nameOf(uid)}`, kind, planet: kind === 'ship' ? 'coruscant' : 'geonosis', intro: fm && HN.fr26 ? HN.fr26.intro({ fm }) : 'A friendly battle: no rating, nothing to lose.' }); };
    // 2.6 friendly modes (js/friendly26.js): Mirror Match, Draft Duel, Triple Draft and Level Field work against bots too.
    const fmU = fmO || (HN.fr26 ? HN.fr26.mode() : 'classic');
    if (HN.fr26 && fmU !== 'classic') { HN.fr26.local(uid, kind, bs, fmU).then((r) => { if (r) go(r.mine, r.theirs, r.fm); }); return; }
    go(squad, bs, '');
  }
  function done(uid, kind, won, fm) {
    const rec = REC()[uid] = REC()[uid] || { w: 0, l: 0 }; if (won) rec.w++; else rec.l++; HN.save();
    try { if (HN.rv27) HN.rv27.result(uid, won, { fm: fm || 'classic', kind }); } catch (e) { /* rivalry record is optional */ }
    if (HAGGLE() && haggleResult(uid, won)) { const back = () => { UI.App.go('holonet'); if (HN.friends && HN.friends.open) HN.friends.open(); }; back(); return; }
    const p = persOf(uid); const nm = nameOf(uid);
    let ser = false;
    if (HN.fr26 && HN.fr26.srOf(uid)) {
      ser = true;
      const back = () => { UI.App.go('holonet'); if (HN.friends && HN.friends.open) HN.friends.open(); };
      HN.fr26.srDone({ uid, name: nm, won, draw: false, host: true, back, next: (k) => start(uid, k, true), rematch: (k) => { back(); battleAsk(uid, k); } });
      if (HN.fr26.srOf(uid)) return;
    }
    const line = won ? pick(['gg! you got me', 'gg, nice one', p.id === 'rival' ? 'ok you got me that time 😤' : 'gg wp'], hash(uid + rec.w)) : pick(['gg! that was close', 'gg ez... jk that was close lol', p.id === 'rival' ? 'gg, I\'m up now 😏' : 'ggs'], hash(uid + rec.l));
    postDm(uid, voice(p, line), 2500);
    const cool = (S().botCool || {})[uid] > Date.now();
    if (!cool && rnd() < 0.4) postDm(uid, voice(p, rnd() < 0.6 ? pick(['rematch?', 'run it back?', 'one more?'], hash(uid)) : pick([`wanna switch it up? ${kind === 'ship' ? 'ground' : 'fleet'} this time?`, 'switch it up, different mode?'], hash(uid))), 6500);
    if (ser) return;
    const m = UI.openModal(`<div class="hn-result"><div class="result-title ${won ? 'win' : 'lose'}">${won ? 'VICTORY' : 'DEFEAT'}</div>
      <p style="text-align:center">Friendly battle against <b>${UI.esc(nm)}</b> · ${kind === 'ship' ? 'Fleet' : 'Ground'}</p>
      <div class="rows"><div><span>Your record vs ${UI.esc(nm)}</span><b class="bf26-r"><span class="w">${rec.w} W</span> · <span class="l">${rec.l} L</span></b></div></div>
      <div class="modal-actions"><button type="button" class="btn" data-bfx>Back to friends</button><button type="button" class="btn btn-primary" data-bfre>Rematch</button></div></div>`, { small: true, dismissable: false, cls: 'result-modal' });
    m.root.addEventListener('click', (e) => {
      const back = () => { m.close(); UI.App.go('holonet'); if (HN.friends && HN.friends.open) HN.friends.open(); };
      if (e.target.closest('[data-bfx]')) back();
      if (e.target.closest('[data-bfre]')) { back(); battleAsk(uid, kind); }
    });
  }
  const BUI = root.BattleUI;
  if (BUI && !BUI.__bots26) {
    BUI.__bots26 = true;
    const baseFinish = BUI.finish;
    BUI.finish = async function (winner) {
      const p = this.params || {};
      if (p.type !== 'hn' || p.hn !== 'botfr') return baseFinish.call(this, winner);
      this.ended = true; this.setActive(null);
      await new Promise((r) => setTimeout(r, 900));
      const won = winner === 'player';
      for (const fn of (UI.hooks && UI.hooks.battleEnd) || []) { try { fn(this.battle, p, won); } catch (e) { /* ignore */ } }
      if (root.Sound) { root.Sound.play(won ? 'victory' : 'defeat'); root.Sound.music('menu'); }
      this.teardown();
      done(p.uid, p.kind, won, p.fm);
    };
    const P = root.Player; const baseComplete = P.completeEncounter;
    P.completeEncounter = function (params, won, r) {
      if (params && params.type === 'hn' && params.hn === 'botfr') { try { if (HN.rv27 && HN.rv27.quit) HN.rv27.quit(params.uid); } catch (e) { /* */ } if (HN.fr26) HN.fr26.srDrop(params.uid); const rec = REC()[params.uid] = REC()[params.uid] || { w: 0, l: 0 }; rec.l++; HN.save(); }
      return baseComplete.call(this, params, won, r);
    };
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-fbotbat]'); if (!b) return; e.preventDefault(); e.stopPropagation();
    const uid = b.dataset.uid; const kind = b.dataset.fbotbat === 'ship' ? 'ship' : b.dataset.fbotbat === 'mix' && HN.fr26 ? 'mix' : 'character'; const A = API();
    if (A) { const c = A.BCH()[uid] || (A.BCH()[uid] = []); c.push({ me: 1, x: `⚔ Friendly battle? · ${kn(kind)}${HN.fr26 && HN.fr26.bo() === 3 ? ' · Best of 3' : ''}`, t: Date.now() }); HN.save(); }
    battleAsk(uid, kind);
    if (HN.friends && HN.friends.F) { HN.friends.F.botChat = uid; if (A) A.redraw(); }
  }, true);

  // ---------- Bot guilds: replies, nicknames, reactions ----------
  const npcTag = (uid) => { try { return Net.name(uid); } catch (e) { return ''; } };
  // ---------- Pings: "@name" (and @everyone / @all / @everything) in guild chat ----------
  // The pilot you @ answers you: almost always and within seconds when they're online; about 4 times in 5 when they're
  // not, a little later (the ping brings them back). Replies are mostly short and direct, sometimes with a tip; only some
  // start with your @name (more often when they're catching up from offline). @everyone, @all and @everything ping the
  // whole guild: one to three pilots answer, online ones first.
  const escRe = (x) => String(x).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const ALL_RE = /(^|\s)@(everyone|all|everything)\b/i;
  function pingedOf(crew, said) { const t = String(said || ''); if (!t.includes('@')) return null;
    for (const u of crew) { const nm = String(npcTag(u) || '').replace(/\s*\(you\)$/, ''); if (nm && new RegExp(`@${escRe(nm)}(?![\w])`, 'i').test(t)) return { u, nm }; } return null; }
  // "Who's the best healer / tank / damage / support / ship / card?" answered from the real cards (never secret ones).
  const ROLE_OF = { heal: 'healer', healer: 'healer', healers: 'healer', tank: 'tank', tanks: 'tank', attacker: 'attacker', attackers: 'attacker', dps: 'attacker', damage: 'attacker', dmg: 'attacker', support: 'support', supports: 'support', buffer: 'support' };
  function bestAnswer(t, k) {
    const m = t.match(/\b(?:best|strongest|top|op|goat|good|meta)\b[^?.!]{0,30}?\b(heal(?:er)?s?|tanks?|attackers?|dps|damage|dmg|supports?|buffer|ships?|fighters?|fleet|cards?|units?|characters?|team|squad)\b/i)
      || t.match(/\b(heal(?:er)?s?|tanks?|attackers?|dps|supports?|ships?)\b[^?.!]{0,24}?\b(?:best|strongest|top|op|goat|meta)\b/i);
    if (!m || !D || !D.UNITS) return null; const w = m[1].toLowerCase(); const ship = /^(ship|fighter|fleet)/.test(w); const role = ROLE_OF[w] || null;
    if (/^(team|squad)/.test(w)) return pick(['a tank up front, a healer, and three hitters. speed matters more than people think', 'tank + healer + support + two attackers is the safe one. then swap for whatever the boss is weak to'], k);
    const ok = (u) => !u.boss && !u.raid && !u.exclusive && u.rarity !== 'secret' && !/^hn_|^sd_|^pf25_/.test(u.id);
    const pw = (u) => { try { return D.power(u, 30, 5); } catch (e) { return 0; } };
    const list = D.UNITS.filter((u) => ok(u) && (ship ? u.kind === 'ship' : u.kind === 'character' && (!role || u.role === role))).sort((a, b) => pw(b) - pw(a));
    if (list.length < 2) return null; const [a, b, c] = list; const what = ship ? 'ship' : role || 'card';
    if (/^why\b/i.test(t.trim())) return pick([`biggest overall numbers of any ${what} when maxed, and they stay useful in raids`, `${a.name}'s stats plus the kit. ${b.name} is close but falls off in long fights`, `just look at the power maxed out, no other ${what} is really near it`], k);
    return pick([`${a.name} for sure. ${b.name} is solid too`, `${a.name} imo, then ${b.name}`, `honestly ${a.name}. if you don't have them, ${b.name}`, `${a.name}, easy. ${c ? `${c.name} isn't bad either` : ''}`.trim(), `${a.name} is the best ${what} right now. ${b.name} close second`], k);
  }
  // Asked to do something in the guild: the pilot points to where it's done (they can't change guild settings themselves).
  function askAnswer(t, k) {
    if (/\b(change|edit|update|fix|write|set)\b[^.?!]{0,20}\b(description|desc|about|bio|motto)\b/.test(t)) return pick(["that's in Settings › About us. type it there and hit save", 'Settings › About us, then edit the description. only ranks with the About perm can change it'], k);
    if (/\b(change|edit|set)\b[^.?!]{0,20}\b(tag|name|banner|crest|colour|color|picture)\b/.test(t)) return pick(['Settings › Name, tag and look. the name is permanent though, only the tag and look change', 'look stuff is in Settings › Name, tag and look'], k);
    if (/\b(kick|remove|boot|ban)\b/.test(t)) return pick(['Members tab, tap the ✕ next to them. you can add a reason and a timer', 'from Members, the ✕ on their row. officers only'], k);
    if (/\b(promote|rank ?up|make (?:me|him|her|them) (?:an? )?(?:elder|officer|co))\b/.test(t)) return pick(['Members tab, Manage on their row, then pick the rank', "that's Manage on the Members list. leader and co-leader can do it"], k);
    if (/\b(start|make|host|run)\b[^.?!]{0,16}\b(event|tournament|contest)\b/.test(t)) return pick(['the + next to Send, then Guild event. pick the type and the prize', 'tap + by the chat box, Guild event'], k);
    if (/\b(raid|event|war|meet|online|on|battle|duels?)\b[^?]{0,30}\b(tonight|today|tomorrow|later|at \d{1,2}|this weekend)\b/.test(t) && !/\?/.test(t)) return pick(["i'll be there", 'count me in', 'bet 👍', 'setting an alarm lol', "might be a bit late but i'm in", 'see you there'], k);
    if (/\b(raid|attack)\b/.test(t) && /\b(now|go|join|hit it|everyone|asap|pls|please)\b/.test(t) && !/\b(how|what|why|which)\b|\?/.test(t)) return pick(['on it', 'omw', 'doing my runs now', 'already hit both fronts today 💪', 'give me 5 min'], k);
    if (/\b(duel|battle|fight|1v1|friendly)\b[^.?!]{0,12}\b(me|you|now)\b/.test(t)) return pick(["send it, i'm around", 'bet. send a friendly', "after this battle, then i'm in"], k);
    if (/^(help|help me|i need help|im stuck|i'm stuck|stuck)\b/.test(t.trim())) return pick(['what are you stuck on?', 'sure, what do you need?'], k);
    return null;
  }
  // Someone rallies the guild ("yall rdy for arena", "who's on for the raid", "let's duel"): answer what was asked.
  const RALLY = {
    arena: ['ready, let me fix my squad first', 'yep, climbing tonight', "i'm in. what rank are you at?", 'ready when you are', 'been ready lol', 'give me 5 min then arena'],
    raid: ["i'm in, doing my runs now", 'ready. ground or fleet first?', 'yep, saved all my runs for it', "ready, who's hitting fleet?", 'in. my healer is maxed this time'],
    duel: ['ready, send it', "i'm down, friendly or ranked?", 'yep, invite me', 'ready. go easy lol'],
    event: ["i'm in", 'ready, what do we have to do?', "yep, let's win it", 'in. how long do we have?'],
    boss: ['ready, bringing a tank', "i'm in, which boss?", 'yep. stuns ready'],
    war: ['on it, going for the board', 'ok, challenge first then', "i'm in, let's get first", 'grinding it now', 'bet. switching to the challenge'],
    game: ['ready', "i'm in", 'yep, let me finish this battle', 'here and ready', 'yeah, what are we doing first?'],
  };
  const topicOf = (t) => (/\bleader ?boards?\b|\b(?:guild|clan) ?wars?\b|\b(?:first|1st) place\b|\bweekly\b|\bchallenge\b/.test(t) ? 'war' : /\barena\b|\branked\b|\bladder\b|\bclimb/.test(t) ? 'arena' : /\braid(?:s|ing)?\b|\bwampa\b/.test(t) ? 'raid' : /\bduels?\b|\b1v1\b|\bfriendl(?:y|ies)\b/.test(t) ? 'duel' : /\bevents?\b|\btournament\b/.test(t) ? 'event' : /\bboss(?:es)?\b|\bendor\b/.test(t) ? 'boss' : '');
  function rally(raw, k) {
    const t = String(raw || '').toLowerCase().replace(/[’]/g, "'"); const top = topicOf(t);
    if (/\b(?:rdy|ready|who(?:'?s| is) (?:on|in|up|down|here|online|playing)|anyone (?:on|up|down|here|wanna|want)|(?:you guys|y'?all|everyone|everybody) (?:on|in|up|down)|up for|down for|wanna|want to|let'?s (?:go|do|get|play|run|hit|win|duel|raid)|time (?:for|to)|join me)\b/.test(t) && !/\b(?:how|what|why|which|when|don'?t|not)\b/.test(t)) return pick(RALLY[top || 'game'], k);
    // "everyone focus the challenge": the crew says yes to what was asked.
    if (top && /\b(?:focus(?:ing)?|foucus|foucos|focous|foucous|push|grind|prioriti[sz]e|lock in|all in|go hard|work on)\b/.test(t) && !/\b(?:how|what|why|which|when|who|don'?t|stop|not)\b|\?/.test(t)) return pick({ raid: ['on it, hitting the raid now', 'ok, raid first', 'doing my runs now', 'bet. raid it is'], event: ['on it', "ok, let's win it", 'going for the event now', "i'm in"], arena: ['on it, climbing now', 'ok, arena first'], duel: ['on it, send me one', 'ok, duels first'], boss: ['on it, bringing a tank', 'ok, boss first'] }[top] || RALLY.war, k);
    if (/\b(?:good luck|gl|glhf)\b/.test(t)) return pick(['gl everyone', 'you too, good luck', "gl! let's get it"], k);
    if (/\b(?:good job|great job|nice work|well done|proud of|we did it|we won|we'?re (?:first|1st|second|2nd|third|3rd))\b/.test(t)) return pick(['good work everyone', "let's gooo", 'team effort 💪', 'everyone showed up this week'], k);
    if (/\b(?:donate|donations?|vault)\b/.test(t) && !/\?/.test(t)) return pick(['donating now', 'ok, putting some in the vault', "i'll drop some in after my runs"], k);
    return null;
  }
  // A plain statement sent to a pilot: agree with an opinion, otherwise just say it's been seen.
  const heard = (rest, k) => pick(/\b(?:i think|imo|honestly|so (?:good|bad|hard|easy)|(?:is|are) (?:the )?(?:best|worst)|hate|love)\b/.test(String(rest).toLowerCase()) ? ['for real', 'yeah i agree', 'same honestly', 'true'] : ['ok 👍', 'got it', 'sounds good', 'alright', 'ok cool'], k);
  const PTIPS = ['also upgrade your healer first, it carries every fight', "and don't skip the daily raid runs, that's where the beskar is", 'speed decides who goes first, check it before every boss', 'stars matter more than levels past 20 btw'];
  function pingLine(u, rest, k) {
    const t = norm(rest); const p = persOf(u); let line = null; let deep = false;
    const sl = slangAsk(t); if (sl) line = `${sl} = ${GLOSS[sl]}`;
    if (!line) line = askAnswer(String(rest || '').toLowerCase(), k) || askAnswer(t, k) || rally(rest, k) || rally(t, k);
    if (!line) { line = bestAnswer(t, k); deep = !!line; }
    if (!line) { line = gameAnswer(t, p); deep = !!line; }
    if (!line) line = smallTalk(t, k);
    if (!line) line = /\?\s*$/.test(rest.trim()) ? pick(['good question, not sure tbh', 'no clue honestly lol', 'depends on your squad i think', 'yes', 'nah', 'maybe? try it and see'], k)
      : t.trim() ? heard(rest, k) : pick(['yo, you called?', "here! what's up", 'whats up?', 'sup', 'hey hey']);
    // Mostly short; now and then a fuller answer with a tip.
    if (deep && rnd() < 0.3) line = `${line}. ${pick(PTIPS, k + 3)}`;
    return voice(p, line);
  }
  // Who it's addressed to: usually just the answer; sometimes your name or @name first or last.
  function address(line, who, on, r) { if (!who) return line; const x = r(); const at = on ? 0.2 : 0.5;
    if (x < at) return `@${who} ${line}`; if (x < at + 0.15) return `${who}, ${line}`; if (x < at + 0.25) return `${line} ${who}`; return line; }
  function pingReply(crew, said, who, r) {
    const raw = String(said || '');
    if (ALL_RE.test(raw)) { const rest = raw.replace(new RegExp(ALL_RE.source, 'ig'), ' ').trim(); const onl = crew.filter((u) => (now(u) || {}).on); const off = crew.filter((u) => !(now(u) || {}).on);
      const pool = onl.concat(off); const n = Math.min(pool.length, 1 + Math.floor(r() * 3)); const out = []; const used = new Set();
      for (let i = 0; i < n; i++) { const u = (i < onl.length && r() < 0.85) ? onl[i] : pool[Math.floor(r() * pool.length)]; if (used.has(u)) continue; used.add(u); const on = onl.includes(u);
        let ln = ''; for (let tries = 0; tries < 4; tries++) { ln = pingLine(u, rest, Math.floor(r() * 1e6)); if (!out.some((o) => o.base === ln)) break; } if (out.some((o) => o.base === ln)) continue;
        out.push({ uid: u, base: ln, t: address(ln, who, on, r).slice(0, 220), d: (on ? 1500 + r() * 6000 : 12000 + r() * 40000) + i * 2500 }); }
      return out.length ? { many: out } : null; }
    const hit = pingedOf(crew, raw); if (!hit) return null; const on = !!((now(hit.u) || {}).on);
    if (r() > (on ? 0.96 : 0.8)) return { skip: true }; const rest = raw.replace(new RegExp(`@${escRe(hit.nm)}`, 'ig'), ' ').replace(/\s+/g, ' ').trim();
    return { uid: hit.u, t: address(pingLine(hit.u, rest, Math.floor(r() * 1e6)), who, on, r).slice(0, 220), d: on ? 1500 + r() * 4500 : 10000 + r() * 35000 }; }
  function guildReply(gid, crew, said) {
    if (!crew || !crew.length) return;
    { const pr = pingReply(crew, said, String((SO.prof('me') || {}).tag || '').replace(/\s*\(you\)$/, ''), rnd);
      if (pr && !pr.skip) { const h0 = S(); h0.npcChat = (h0.npcChat || []).filter((m) => Date.now() - m.ts < 2 * 86400000).slice(-24); const list = pr.many || [pr];
        list.forEach((x) => { h0.npcChat.push({ g: gid, uid: x.uid, t: x.t, ts: Date.now() + x.d }); setTimeout(() => { try { if (SO.gtabNow() === 'chat') SO.rerender(); } catch (e) { /* */ } }, x.d + 300); }); HN.save(); return; }
      if (pr && pr.skip) return; }
    learnStyle(said); const h = S(); const t = norm(said);
    h.npcChat = (h.npcChat || []).filter((m) => Date.now() - m.ts < 2 * 86400000).slice(-24);
    const meTag = (SO.prof('me') || {}).tag || ''; const my = nick(meTag, crew.map(npcTag));
    const byP = (id) => crew.filter((u) => persOf(u).id === id);
    const choose = (pref) => { const list = pref.map(byP).flat(); return list.length ? list[Math.floor(rnd() * list.length)] : crew[Math.floor(rnd() * crew.length)]; };
    const push = (uid, line, delay) => { h.npcChat.push({ g: gid, uid, t: line.slice(0, 500), ts: Date.now() + delay }); };
    let lead = null; let line = null;
    // A card pull: one pilot reacts to that card; for big pulls a second one chimes in (sometimes jealous).
    { const pr = pullReact(t, hash(said)); if (pr && pr.skip) return; if (pr) { const u1 = choose(pr.big ? ['hype', 'rookie', 'joker'] : ['helper', 'rookie', 'hype']); const v1 = voice(persOf(u1), pr.line); push(u1, v1, 2500 + v1.length * 60 + rnd() * 5000);
      if (pr.big && pr.second && rnd() < 0.8) { const u2 = choose(['rival', 'grinder', 'joker']); if (u2 !== u1) push(u2, voice(persOf(u2), pr.second), 9000 + rnd() * 8000); }
      if (pr.u && rnd() < 0.5) { const u3 = crew.find((x) => mainOf(x).id === pr.u.id); if (u3 && u3 !== u1) push(u3, voice(persOf(u3), pick([`${pr.u.name} is my main!! welcome to the club`, `finally someone else with ${pr.u.name}`], hash(said) + 2)), 15000 + rnd() * 8000); }
      HN.save(); setTimeout(() => { try { if (SO.gtabNow() === 'chat') SO.rerender(); } catch (e) { /* */ } }, 4000); return; } }
    // Someone shares bad news in guild chat: one pilot answers with care, another adds support. No jokes after.
    { const c = careFor('g:' + gid, t); if (c) { const u1 = choose(['helper', 'veteran', 'rookie']); soft = c.kind !== 'good'; const v1 = voice(persOf(u1), c.say); push(u1, v1, 3000 + v1.length * 70 + rnd() * 5000);
      const u2 = choose(['veteran', 'helper', 'nerd', 'hype']); if (u2 !== u1) push(u2, voice(persOf(u2), c.kind === 'good' ? pick(['congrats!!', 'lets gooo', "W, that's awesome"], hash(t)) : c.kind === 'crisis' ? 'please reach out to someone you trust right now. we care about you' : pick(['so sorry. sending love, take care of yourself', "really sorry. we've got the guild covered, take whatever time you need", "thinking of you. we're here"], hash(t))), 12000 + rnd() * 9000);
      soft = false; if (c.kind !== 'good') h.gGentle = Object.assign(h.gGentle || {}, { [gid]: Date.now() + 45 * 60000 }); HN.save(); setTimeout(() => { try { if (SO.gtabNow() === 'chat') SO.rerender(); } catch (e) { /* */ } }, 4000); return; } }
    const quiet = ((h.gGentle || {})[gid] || 0) > Date.now();
    if (PERSONAL.some((re) => re.test(t))) { lead = choose(['helper', 'veteran']); line = `${my ? `${my}, ` : ''}${pick(PRIV, hash(t))}`; }
    else if (ASK_PERSONAL.some((re) => re.test(t))) { lead = choose(['joker', 'helper']); line = pick(PRIV_ME, hash(t)); }
    else { const s = slangAsk(t); if (s) { lead = choose(['helper', 'rookie', 'nerd']); line = `${s} = ${GLOSS[s]}${my ? ` ${my}` : ''}`; } }
    if (!line) { const g = gameAnswer(t, persOf(crew[0])); if (g) { lead = choose(['veteran', 'nerd', 'helper']); line = g; } }
    if (!line) { const g = rally(said, hash(t)) || rally(t, hash(t)); if (g) { lead = choose(['grinder', 'hype', 'veteran']); line = g; } }
    if (!line) { const sm = smallTalk(t, hash(t)); if (sm && rnd() < 0.85) { lead = choose(['rookie', 'joker', 'hype', 'helper']); line = /^(hey|yo|hi|sup)/i.test(sm) && my ? `${sm.replace(/!$/, '')} ${my}!` : sm; } }
    if (!line && /\?\s*$|^(?:who|what|when|where|why|how|did|do|does|is|are|can|should|which)\b/.test(t.trim())) { lead = choose(['helper', 'veteran', 'nerd']); line = pick(["not sure, what do you mean exactly?", 'good question. anybody know?', "no idea honestly, what makes you ask?"], hash(t)); }
    if (!line && !quiet && rnd() < 0.45) { lead = choose(['joker', 'rookie', 'hype', 'rival']); line = pick(['lol', 'facts', 'true', 'haha', 'real', 'same tbh', 'W'], hash(t)); }
    if (line && lead) { const p = persOf(lead); soft = quiet; const v = voice(p, line); soft = false; push(lead, v, 2500 + v.length * 80 + rnd() * 9000); }
    // Sometimes a second pilot builds on the first answer, so it reads like a conversation, not separate one-liners.
    if (line && lead && line.length > 25 && !/^(?:lol|facts|true|haha|real|same|w)\b/i.test(line) && rnd() < 0.35) {
      const u2 = choose(['veteran', 'nerd', 'helper', 'rival']); if (u2 !== lead) { const nm = npcTag(lead) || 'they';
        const add = pick([`what ${nm} said. and don't sleep on the raid, that's where the beskar is`, `${nm} is right. i'd add: check your squad's speed first`, `+1 to ${nm}. took me ages to figure that out lol`, `${nm} knows. also ask in here anytime, someone's always on`, `yeah listen to ${nm}, that's how we all did it`], hash(t + u2));
        push(u2, voice(persOf(u2), add), 9000 + line.length * 80 + rnd() * 9000); } }
    // A greeting sometimes gets a second hello.
    if (line && /^(hey|yo|hi|hello|sup)/i.test(t) && rnd() < 0.35) { const u2 = choose(['hype', 'rookie']); if (u2 !== lead) push(u2, voice(persOf(u2), `${pick(['yo', 'hey', 'heyy'], hash(u2))}${my ? ` ${my}` : ''}`), 9000 + rnd() * 12000); }
    // A rare reaction on your message: about 1 in 15, never two in a row.
    h.botRx = h.botRx || {}; h.botRxLast = h.botRxLast || 0;
    if (rnd() < 1 / 15 && Date.now() - h.botRxLast > 60000) setTimeout(() => { const mine = SO.G.chat.find((c) => c.uid === Net.me); const last = mine && (mine.msgs || []).filter((m) => m.g === gid).slice(-1)[0]; if (!last) return; const e = /lol|haha|joke|😂/.test(t) ? '😂' : /pulled|won|beat|promot|legend|gg/i.test(t) ? '🔥' : pick(['👍', '❤️', '🔥'], hash(t)); h.botRx[`${Net.me}_${last.ts}`] = e; h.botRxLast = Date.now(); HN.save(); }, 2500);
    HN.save();
    setTimeout(() => { try { if (SO.gtabNow() === 'chat') SO.rerender(); } catch (e) { /* not open */ } }, 3000);
    setTimeout(() => { try { if (SO.gtabNow() === 'chat') SO.rerender(); } catch (e) { /* not open */ } }, 15000);
  }
  // The same choice as guildReply, worked out from a seed: for real guilds, where every
  // member's screen has to show the same reply. Returns [{ uid, t, d (ms after the message) }].
  function replyFor(crew, said, r, who) {
    if (!crew || !crew.length) return [];
    said = norm(said);
    RNG = r;
    try {
      const t = String(said || ''); const out = [];
      const my = nick(who || '', crew.map(npcTag));
      const byP = (id) => crew.filter((u) => persOf(u).id === id);
      const choose = (pref) => { const list = pref.map(byP).flat(); return list.length ? list[Math.floor(rnd() * list.length)] : crew[Math.floor(rnd() * crew.length)]; };
      { const pr = pingReply(crew, t, String(who || '').replace(/\s*\(you\)$/, ''), r); if (pr && pr.skip) return out; if (pr) { (pr.many || [pr]).forEach((x) => out.push({ uid: x.uid, t: x.t, d: x.d })); return out; } }
      let lead = null; let line = null; let must = false;
      { const pr = pullReact(t, hash(t)); if (pr && pr.skip) return out; if (pr) { const u1 = choose(pr.big ? ['hype', 'rookie', 'joker'] : ['helper', 'rookie', 'hype']); out.push({ uid: u1, t: voice(persOf(u1), pr.line), d: 3000 + rnd() * 6000 }); if (pr.second && rnd() < 0.7) { const u2 = choose(['rival', 'grinder', 'joker']); if (u2 !== u1) out.push({ uid: u2, t: voice(persOf(u2), pr.second), d: 10000 + rnd() * 8000 }); } return out; } }
      if (PERSONAL.some((re) => re.test(t))) { lead = choose(['helper', 'veteran']); line = `${my ? `${my}, ` : ''}${pick(PRIV, hash(t))}`; must = true; }
      else if (ASK_PERSONAL.some((re) => re.test(t))) { lead = choose(['joker', 'helper']); line = pick(PRIV_ME, hash(t)); must = true; }
      else if (WHO_RE.test(t)) { lead = choose(['joker', 'rival', 'hype']); line = pick(WHO, hash(t)); }
      else { const sl = slangAsk(t); if (sl) { lead = choose(['helper', 'rookie', 'nerd']); line = `${sl} = ${GLOSS[sl]}${my ? ` ${my}` : ''}`; } }
      if (!line) { const g = gameAnswer(t, persOf(crew[0])); if (g) { lead = choose(['veteran', 'nerd', 'helper']); line = g; } }
      if (!line) { const g = rally(t, hash(t)); if (g) { lead = choose(['grinder', 'hype', 'veteran']); line = g; if (/\b(?:focus|foucus|foucos|push|grind|prioriti[sz]e|lock in|all in)\b/.test(t)) must = true; } }
      if (!line) { const sm = smallTalk(t, hash(t)); if (sm && rnd() < 0.6) { lead = choose(['rookie', 'joker', 'hype', 'helper']); line = /^(hey|yo|hi|sup)/i.test(sm) && my ? `${sm.replace(/!$/, '')} ${my}!` : sm; } }
      const isQ = /\?\s*$|^(?:who|what|when|where|why|how|did|do|does|is|are|can|should|which)\b/.test(t.trim());
      if (!line && isQ && rnd() < 0.7) { lead = choose(['helper', 'veteran', 'nerd']); line = pick(["not sure, what do you mean exactly?", 'good question. anybody know?', "no idea honestly, what makes you ask?"], hash(t)); must = true; }
      if (!line && !isQ && rnd() < 0.25) { lead = choose(['joker', 'rookie', 'hype', 'rival']); line = pick(['lol', 'facts', 'true', 'haha', 'real', 'same tbh', 'W'], hash(t)); }
      // A small guild doesn't answer everything: most plain lines get no reply.
      if (line && lead && (must || rnd() < 0.7)) { const v = voice(persOf(lead), line); out.push({ uid: lead, t: v.slice(0, 140), d: 2500 + v.length * 80 + rnd() * 9000 }); }
      if (out.length && /^(hey|yo|hi|hello|sup)/i.test(t) && rnd() < 0.3) { const u2 = choose(['hype', 'rookie']); if (u2 !== lead) out.push({ uid: u2, t: voice(persOf(u2), `${pick(['yo', 'hey', 'heyy'], hash(u2))}${my ? ` ${my}` : ''}`), d: 9000 + rnd() * 12000 }); }
      return out;
    } finally { RNG = null; }
  }
  const rx = (gid, uid, ts) => { if (!(typeof gid === 'string' && gid.startsWith('npc_'))) return null; const m = S().botRx; return m ? m[`${uid}_${ts}`] || null : null; };

  // ---------- Update talk and strategy tips in bot guilds ----------
  const relAt = () => { const at = root.Update26.at; if (at != null) return at; const h = S(); if (!h.v26seen) { h.v26seen = Date.now(); HN.save(); } return h.v26seen; };
  const UPD_EARLY = ['2.6 is out!! anyone tried the new Vulture Droid yet?', 'wonder how the Jedi Starfighter plays now that Repair only cleanses', 'Force Sense on the Jedi Starfighter looks kinda strong for raids', 'new TIE Defender looks sick, Shield Array on the whole squad?', 'guild analytics is out, leaders go look at the promotion breakdown', 'what do we think of the Droideka rolling in now', 'Starkiller got buffed, finally'];
  const UPD_LATE = ['ok after testing: Vulture Droid + B2 + Grievous with the droid doctrine is actually nasty, Swarm Tactics softens everyone up', 'after a bunch of runs, Jedi Starfighter with Force Sense first then Twin Laser Burst is the play for fleet raid', 'tested TIE Defender all night: Tractor Lock always stuns now, save it for their healer', 'Hound\'s Tooth with Scent of the Prey then Trandoshan Hunt finishes people off so fast', 'Droideka Roll In early takes their offense down, then taunt. great raid tank', 'Rey strips buffs before Force Awakens now, she wrecks shielded tanks', 'Mando\'s N-1 Proton Torpedo on anything under 40% is a delete button'];
  const TIPS = ['tip: stun right before their ultimate is ready, not after', 'tip: a whole squad sharing a trait gets the doctrine bonus, it adds up fast', 'tip: Turn Meter boosts are better than they look, more turns = more damage', 'tip: do both raid fronts every day, the guild rewards need both', 'tip: save cleanses for burn and stun, not small debuffs', 'tip: put your tank first so taunt is up before their big hitters move'];
  // Lines straight from the 2.6 notes, and what a player would figure out they're good for.
  const UPD_QUOTE = [
    ['"Shuffle in battles: a random saved set goes on before every battle"', "you know what that's good for? save like 5 looks and you never have to think about it again"],
    ['"Promotion breakdown: rank the guild by this week\'s numbers"', 'leaders can finally see who actually shows up for raids lol'],
    ['"TIE Defender: a Tractor Lock that always stuns"', "that's a guaranteed stun on their healer every time it's up. huge for raids"],
    ['"Jedi Starfighter: a new move, Force Sense"', 'turn meter plus defense up first turn, so it gets to go again before they hit'],
    ['"Hound\'s Tooth: a deadlier hunt"', 'it finishes off anything low. pair it with something that does damage to everyone'],
    ['"Equip Sets get colours"', 'colour code them, like red for arena and blue for raids'],
    ['"Guild analytics: see when the guild plays on a heat map"', 'you can plan raids for when everyone is actually on'],
    ['"Vulture Droid: a new move, Swarm Tactics"', 'it lowers everyone\'s attack, so your tank takes way less'],
  ];
  const quoteLine = (i) => { const [q, use] = UPD_QUOTE[Math.abs(i) % UPD_QUOTE.length]; return pick([`did you see this in the update: ${q}`, `the update says ${q}`, `ok ${q} is sick`], i) + `. ${use}`; };
  function topical(gid, r) {
    const k = r();
    const since = (Date.now() - relAt()) / 3600000;
    if (since >= 0 && since < 24 * 7 && k < 0.35) return since < 4 ? pick(UPD_EARLY, Math.floor(r() * 1000)) : pick(since < 30 ? UPD_LATE.concat(UPD_EARLY.slice(0, 2)) : UPD_LATE, Math.floor(r() * 1000));
    if (since >= 0 && since < 24 * 14 && k >= 0.35 && k < 0.45) return quoteLine(Math.floor(r() * 1000));
    if (k > 0.9) return pick(TIPS, Math.floor(r() * 1000));
    if (k > 0.86) return pick(NERD, Math.floor(r() * 1000));
    return null;
  }

  // ---------- Day-one promotions in bot guilds ----------
  function promotions() {
    try {
      const gid = SO.myGuildId(); if (!gid || !gid.startsWith('npc_')) return;
      const g = SO.gmap.get(gid); if (!g) return;
      const h = S(); h.npcRank = h.npcRank || {};
      const me = Net.me || 'me';
      if (h.npcRank[gid] === 'elder' && !(g.elders || []).includes(me)) g.elders = [...(g.elders || []), me];
      const wk = Math.floor((Date.now() - 6 * 3600000) / (7 * 86400000));
      if (h.npcRank.check === wk) return; // once a week
      const crew = SO.membersOf(gid);
      const pts = crew.map((u) => ({ u, p: SO.weekPoints(u) })).sort((a, b) => b.p - a.p);
      const myRank = pts.findIndex((x) => x.u === me || x.u === 'me') + 1;
      const a = HN.a26 ? HN.a26() : null; const days = a ? a.gp.filter((n, i) => n + a.bt[i] > 0).length : 0;
      const leader = g.lead; const say = (txt) => { h.npcChat = (h.npcChat || []).concat([{ g: gid, uid: leader, t: txt.slice(0, 140), ts: Date.now() + 4000 }]); };
      const myTag = nick((SO.prof('me') || {}).tag || '', crew.map(npcTag)) || 'you';
      if (h.npcRank[gid] !== 'elder' && myRank > 0 && myRank <= 3 && days >= 4) {
        h.npcRank[gid] = 'elder'; g.elders = [...(g.elders || []), me];
        say(`promoting ${myTag} to Elder: top ${myRank} in guild points this week and on ${days} of 7 days. well earned`);
      } else if (h.npcRank[gid] === 'elder' && days <= 1 && myRank > Math.max(5, crew.length - 3)) {
        if (!h.npcRank.warned) { h.npcRank.warned = wk; say(`hey ${myTag}, quiet week. elders keep the guild going, hope to see you on the raid`); }
        else if (wk > h.npcRank.warned) { delete h.npcRank[gid]; delete h.npcRank.warned; g.elders = (g.elders || []).filter((x) => x !== me); say(`moved ${myTag} back to member for now, the Elder seat goes to whoever's most active. come back anytime`); }
      }
      h.npcRank.check = wk; HN.save();
    } catch (e) { /* the guild isn't loaded yet */ }
  }

  HN.botBrain = { voiceFor: (uid, line, r) => { const was = RNG; const s0 = soft; RNG = r; soft = false; try { return voicePlain(persOf(uid), line); } finally { RNG = was; soft = s0; } }, now, dm, guildReply, replyFor, haggleResult, rx, topical, nick, persOf, start, mainOf, shipOf, findCard };
  ;(root.Perf && root.Perf.idle ? root.Perf.idle.bind(root.Perf) : setInterval)(() => { if (!document.hidden) { followUps(); promotions(); } }, 60000);
  ;(root.Perf && root.Perf.idle ? root.Perf.idle.bind(root.Perf) : setInterval)(() => { if (!document.hidden) dueOffers(); }, 5000);
  setTimeout(() => { followUps(); promotions(); }, 8000);
  const st = document.createElement('style');
  st.textContent = '.bf26-r .w{color:#7af0a0}.bf26-r .l{color:#ff7a7a}';
  document.head.appendChild(st);
})(window);

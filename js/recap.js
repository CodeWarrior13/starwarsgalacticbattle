// End-of-season recap. When a HoloNet season ends, the next login opens
// Home One's bridge: Admiral Ackbar congratulates the pilot by callsign and
// walks through their season: where they finished in the world (bots
// included), their league and season best, their all-time high, their record
// and their favorite card. The season's leaderboard rewards are collected at
// the end. Stats are counted from HoloNet battles as they're played.
(function (root) {
  const D = root.GameData;
  const UI = () => root.UI;
  const HN = () => root.HN;
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = (n) => Math.round(n || 0).toLocaleString('en-US');
  const sound = (n) => { if (root.Sound) root.Sound.play(n); };

  // ---------- this season's numbers ----------
  const seasonNow = () => { try { return HN().social.seasonNo(); } catch (e) { return null; } };
  function stats(h) {
    const sn = seasonNow();
    if (sn == null) return null;
    if (!h.rc || h.rc.s !== sn) {
      if (h.rc && h.rc.s != null) h.rcPrev = h.rc;
      h.rc = { s: sn, w: 0, l: 0, dw: 0, dl: 0, raids: 0, run: 0, streak: 0, use: {} };
    }
    return h.rc;
  }
  // Recorded after every HoloNet battle: arena and ranked duels count toward
  // the record, raids toward raids, and every card that fought toward the favorite.
  function record(battle, params, won) {
    if (!params || params.type !== 'hn' || !HN() || !HN().S) return;
    const h = HN().S();
    const rc = stats(h);
    if (!rc) return;
    const mode = params.hn;
    // The same counts again for each side, ground and fleet, so the report can show both in full.
    const sd = ((rc.sd = rc.sd || {})[params.kind === 'ship' || params.front === 'fleet' ? 'f' : 'g'] = (rc.sd || {})[params.kind === 'ship' || params.front === 'fleet' ? 'f' : 'g'] || { w: 0, l: 0, dw: 0, dl: 0, raids: 0, run: 0, streak: 0 });
    const friendly = mode === 'duel' && battle && battle.duel && battle.duel.fr;
    if (friendly) return;
    if (mode === 'arena' || mode === 'duel') {
      const key = mode === 'duel' ? (won ? 'dw' : 'dl') : (won ? 'w' : 'l');
      rc[key] += 1;
      rc.run = won ? rc.run + 1 : 0;
      rc.streak = Math.max(rc.streak, rc.run);
      sd[key] += 1; sd.run = won ? sd.run + 1 : 0; sd.streak = Math.max(sd.streak, sd.run);
    } else if (mode === 'raid' || mode === 'graid') { rc.raids += 1; sd.raids += 1; }
    const mine = battle && battle.side ? battle.side('player') : [];
    for (const u of mine) {
      if (!u.id || !D.UNIT_MAP[u.id] || !(root.Player.owns(u.id) || (HN().owns && HN().owns(u.id)))) continue;
      rc.use[u.id] = (rc.use[u.id] || 0) + 1;
    }
    // Keep only the 40 most-used cards so the save stays small.
    const ids = Object.keys(rc.use);
    if (ids.length > 40) ids.sort((a, b) => rc.use[a] - rc.use[b]).slice(0, ids.length - 40).forEach((id) => delete rc.use[id]);
    try { HN().save(); } catch (e) { /* not ready */ }
  }

  // The numbers for a finished season (if they were counted on this device's save).
  function seasonStats(h, season) {
    const pick = [h.rc, h.rcPrev].find((r) => r && r.s === season);
    return pick || null;
  }

  // One side's numbers. Battles counted before the two sides were split go to the ground.
  function side(st, k) {
    const z = { w: 0, l: 0, dw: 0, dl: 0, raids: 0, streak: 0 }; if (!st) return z;
    const f = { ...z, ...((st.sd || {}).f || {}) }; if (k === 'f') return f;
    const g = { ...z }; ['w', 'l', 'dw', 'dl', 'raids'].forEach((x) => { g[x] = Math.max(0, (st[x] || 0) - f[x]); }); g.streak = st.sd && st.sd.g ? st.sd.g.streak : st.streak || 0; return g;
  }

  // ---------- the scene ----------
  const css = `
.rc .cp-scene { display: flex; flex-direction: column; align-items: center; gap: 10px; overflow-y: auto; overflow-x: hidden; overscroll-behavior: contain; padding: max(12px, env(safe-area-inset-top, 0px)) 14px 10px; }
.rc .cp-holo { position: relative; left: auto; top: auto; transform: none; width: clamp(92px, 22vmin, 138px); flex: 0 0 auto; }
.rc .cp-holo .cp-plate { bottom: 14%; font-size: 9px; }
.rc-head { text-align: center; opacity: 0; animation: cp-up .5s 1.9s forwards; }
.rc-head small { display: block; font: 700 11px var(--font-display); letter-spacing: .26em; text-transform: uppercase; color: #7cd0ff; }
.rc-head b { display: block; font: 800 clamp(20px, 5.4vw, 30px)/1.1 var(--font-display); letter-spacing: .06em; text-transform: uppercase; color: #ffd23f; text-shadow: 0 2px 0 #6a4206, 0 0 22px rgba(255, 210, 63, .45); }
.rc-head em { font-style: normal; font-size: 13px; color: #c9e6ff; }
.rc-board { width: min(620px, 100%); display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
.rc-t { position: relative; display: grid; gap: 2px; align-content: center; padding: 10px 12px; border-radius: 14px; background: rgba(8, 20, 40, .9); border: 1px solid rgba(124, 208, 255, .3); opacity: 0; transform: translateY(14px) scale(.96); transition: opacity .45s, transform .55s cubic-bezier(.2, 1.3, .4, 1); min-width: 0; }
.rc-t.on { opacity: 1; transform: none; }
.rc-t > span { font-size: 10px; letter-spacing: .16em; text-transform: uppercase; color: #7f9cc0; }
.rc-t > b { font: 800 clamp(18px, 5vw, 24px)/1.15 var(--font-display); font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
.rc-t > small { font-size: 12px; color: #a9c1dd; }
.rc-t.rank { grid-column: 1 / -1; grid-template-columns: auto 1fr; align-items: center; gap: 4px 14px; background: linear-gradient(135deg, rgba(255, 210, 63, .14), rgba(8, 20, 40, .92) 60%); border-color: rgba(255, 210, 63, .5); }
.rc-t.rank .rc-n { grid-row: 1 / span 3; font: 900 clamp(40px, 13vw, 64px)/1 var(--font-display); color: #ffd23f; text-shadow: 0 3px 0 #6a4206, 0 0 26px rgba(255, 210, 63, .5); }
.rc-t.league { grid-template-columns: 52px 1fr; align-items: center; column-gap: 10px; }
.rc-t.league .rc-bdg { grid-row: 1 / span 3; width: 52px; }
.rc-t.league .rc-bdg svg { width: 100%; height: auto; display: block; }
.rc-t.fleet { background: linear-gradient(135deg, rgba(70, 170, 255, .2), rgba(8, 20, 40, .92) 60%); border-color: rgba(110, 200, 255, .55); }
.rc-board:has(.fleet) .rc-t.raids { grid-column: 1 / -1; }
.rc-t.both { grid-column: 1 / -1; grid-template-columns: 84px 1fr; align-items: center; column-gap: 14px; background: linear-gradient(135deg, rgba(255, 200, 70, .26), rgba(8, 20, 40, .92) 65%); border-color: #ffd23f; }
.rc-t.both .rc-both { grid-row: 1 / span 3; width: 84px; } .rc-t.both .rc-both svg { width: 100%; height: auto; display: block; } .rc-t.both > b { color: #ffd23f; }
.rc-t.rec.new { border-color: rgba(90, 255, 200, .6); background: linear-gradient(135deg, rgba(90, 255, 200, .14), rgba(8, 20, 40, .92) 60%); }
.rc-t.rec.new > b { color: #5affc8; }
.rc-t .rc-flag { position: absolute; top: -8px; right: 10px; font: 800 9px var(--font-display); letter-spacing: .16em; padding: 2px 8px; border-radius: 99px; background: #5affc8; color: #022; }
.rc-t.fav { grid-column: 1 / -1; grid-template-columns: 74px 1fr; align-items: center; column-gap: 12px; }
.rc-t.fav .rc-card { grid-row: 1 / span 3; width: 74px; aspect-ratio: 1; border-radius: 12px; overflow: hidden; border: 2px solid var(--rc, #7cd0ff); box-shadow: 0 0 16px color-mix(in srgb, var(--rc, #7cd0ff) 45%, transparent); }
.rc-t.fav .rc-card > * { width: 100%; height: 100%; display: block; }
.rc-t.fav .rc-card svg, .rc-t.fav .rc-card img { width: 100%; height: 100%; object-fit: cover; display: block; }
.rc-t.fav.half { grid-column: auto; } .rc-t.rank.avg { grid-template-columns: 84px 1fr; } .rc-t.rank.avg .rc-bdg { grid-row: 1 / span 3; } .rc-t.rank.avg .rc-bdg svg { width: 100%; height: auto; display: block; } .rc-t.rank.avg em { font-style: normal; color: #ffd23f; white-space: nowrap; }
@media (max-width: 480px) { .rc-t.fav.half { grid-template-columns: 1fr; justify-items: center; text-align: center; } .rc-t.fav.half .rc-card { grid-row: auto; } }
.rc-board:has(.rs) { width: min(860px, 100%); gap: 12px; } .rc-board:has(.rs) .rc-t:not(.rs) { padding: 14px 18px; }
.rc-t.rs { align-content: start; gap: 12px; padding: 16px; --s: #ffc873; border: 2px solid #ffc87388; background: #1b1409; } .rc-t.rs.flt { --s: #7cd0ff; border-color: #7cd0ff88; background: #071a30; }
.rs header, .rs footer { display: flex; align-items: center; gap: 12px; min-width: 0; } .rs header .rc-bdg { flex: 0 0 72px; } .rs .rc-bdg svg { width: 100%; height: auto; display: block; } .rs header span, .rs footer div > span { font-size: 15px; color: var(--s); } .rs header b, .rs footer b { display: block; font: 800 clamp(17px, 3.4vw, 24px)/1.15 var(--font-display); }
.rs .hi { position: relative; padding: 10px 14px; border-radius: 12px; background: #ffffff12; } .rs .hi span { display: block; font-size: 15px; color: #d5e0f0; } .rs .hi b { font: 800 clamp(27px, 6vw, 38px)/1.1 var(--font-display); color: var(--s); font-variant-numeric: tabular-nums; } .rs .hi i { position: absolute; top: 9px; right: 10px; padding: 2px 9px; border-radius: 8px; font: 700 14px/1.4 var(--font-display); background: #5affc8; color: #022; }
.rs dl { margin: 0; display: grid; } .rs dl div { display: flex; justify-content: space-between; align-items: baseline; gap: 6px; padding: 7px 2px; } .rs dl div + div { border-top: 1px solid #ffffff1f; } .rs dt { font-size: 15px; color: #c6d3e6; } .rs dd { margin: 0; font: 700 18px var(--font-display); font-variant-numeric: tabular-nums; white-space: nowrap; }
.rs footer { align-self: end; } .rs .rc-card { flex: 0 0 62px; width: 62px; height: 62px; border-radius: 12px; overflow: hidden; } .rs .rc-card > * { width: 100%; height: 100%; display: block; } .rs footer b { font-size: 17px; } .rs footer small { font-size: 14px; color: #c6d3e6; }
@media (max-width: 560px) { .rc-board:has(.rs) { gap: 8px; } .rc-t.rs { padding: 11px 10px; } .rs header { display: grid; justify-items: center; text-align: center; gap: 4px; } .rs header .rc-bdg { width: 64px; } .rs .hi { padding: 8px 10px; } .rs .hi i { top: auto; bottom: 10px; right: 8px; font-size: 13px; padding: 1px 6px; } .rs dt { font-size: 14px; } .rs dd { font-size: 16px; } .rs footer { gap: 8px; } .rs .rc-card { flex-basis: 46px; width: 46px; height: 46px; } .rs footer b { font-size: 15px; } }
.rc.end:has(.rs) .cp-scene { justify-content: flex-start; padding-top: max(20px, env(safe-area-inset-top, 0px)); }
.rc-t.prize { grid-column: 1 / -1; border-color: rgba(255, 210, 63, .45); }
.rc-t.prize > b { font-size: 15px; color: #ffd23f; }
.rc-go { width: min(620px, 100%); display: flex; justify-content: center; opacity: 0; pointer-events: none; transition: opacity .4s; }
.rc-go.on { opacity: 1; pointer-events: auto; }
.rc-go .btn { min-width: 180px; }
.rc .cp-say p { min-height: 2.9em; }
.rc.end .cp-say { display: none; }
.rc.end .cp-holo { display: none; }
.rc.end .cp-scene { justify-content: center; padding-bottom: max(14px, env(safe-area-inset-bottom, 0px)); gap: 8px; }
.rc.end .rc-head { animation: none; opacity: 1; }
@media (max-height: 760px) {
  .rc .rc-board { gap: 6px; }
  .rc .rc-t { padding: 7px 10px; }
  .rc .rc-t.rank .rc-n { font-size: clamp(34px, 10vw, 50px); }
  .rc .rc-t.fav .rc-card { width: 58px; }
  .rc .rc-t.fav { grid-template-columns: 58px 1fr; }
}
`;

  // Ground on the left, Fleet on the right, the same list on both.
  const sidePanel = (k, o) => `<div class="rc-t rs ${k}"><header><span class="rc-bdg">${o.badge}</span><div><span>${o.word}</span><b>${esc(o.name)}</b></div></header>
    <div class="hi ${o.record ? 'new' : ''}"><span>All-time high</span><b>${fmt(o.allBest)}</b>${o.record ? '<i>New</i>' : ''}</div>
    <dl><div><dt>Season best</dt><dd>${fmt(o.best)}</dd></div><div><dt>Finished</dt><dd>${o.place ? `#${fmt(o.place)}` : '—'}</dd></div><div><dt>Record</dt><dd>${o.games ? `${o.wins}–${o.games - o.wins}` : '—'}</dd></div><div><dt>Wins</dt><dd>${o.games ? `${Math.round((o.wins / o.games) * 100)}%` : '—'}</dd></div><div><dt>Best streak</dt><dd>${fmt(o.s.streak)}</dd></div><div><dt>Live duels</dt><dd>${o.s.dw + o.s.dl ? `${o.s.dw}–${o.s.dl}` : '—'}</dd></div><div><dt>Raid battles</dt><dd>${fmt(o.s.raids)}</dd></div></dl>
    ${o.fav ? `<footer><span class="rc-card">${UI().portrait(o.fav, { plate: false })}</span><div><span>Favorite</span><b>${esc(o.fav.name)}</b><small>${fmt(o.used)} battle${o.used === 1 ? '' : 's'}</small></div></footer>` : ''}</div>`;

  // data: { season, rank, total, best, div, record, allBest, bestRank, prize, stats, test }
  function show(data) {
    return new Promise((resolve) => {
      const C = root.Champion && root.Champion.kit;
      const H = HN();
      if (!C || !H || !H.ui) return resolve(false);
      C.css();
      if (!document.getElementById('rc-css')) document.head.appendChild(Object.assign(document.createElement('style'), { id: 'rc-css', textContent: css }));
      const name = C.myName();
      const st = data.stats;
      const top = (ok) => st && Object.keys(st.use || {}).filter((id) => D.UNIT_MAP[id] && ok(D.UNIT_MAP[id])).sort((a, b) => st.use[b] - st.use[a])[0];
      const favId = top((u) => !data.fleet || u.kind !== 'ship');
      const fav = favId && D.UNIT_MAP[favId]; const favS = data.fleet ? top((u) => u.kind === 'ship') : null; const shipF = favS && D.UNIT_MAP[favS];
      const games = st ? st.w + st.l + st.dw + st.dl : 0;
      const wins = st ? st.w + st.dw : 0;
      const A = root.HNArt;
      const mid = data.fleet ? Math.round((data.rank + (data.fleet.place || data.rank)) / 2) : data.rank;
      const tile = (cls, inner) => `<div class="rc-t ${cls}">${inner}</div>`;
      const two = !!data.fleet; const tally = (k) => { const x = side(st, k); return { s: x, wins: x.w + x.dw, games: x.w + x.l + x.dw + x.dl }; }; const gT = two && tally('g'); const fT = two && tally('f');
      const panels = two ? [sidePanel('grd', { word: 'Ground', name: data.div.name, badge: A && A.badge ? A.badge(data.div.league, data.div.div) : '', allBest: data.allBest, record: data.record, best: data.best, place: data.rank, ...gT, fav, used: st ? st.use[favId] : 0 }), sidePanel('flt', { word: 'Fleet', name: data.fleet.div.name, badge: data.fleet.badge, allBest: data.fleet.allBest || data.fleet.best, record: data.fleet.record, best: data.fleet.best, place: data.fleet.place, ...fT, fav: shipF, used: st ? st.use[favS] : 0 })] : [];
      const tiles = [
        data.fleet && data.avg ? tile('rank avg', `<span class="rc-bdg">${A && A.badge ? A.badge(data.avg(data.best).league, data.avg(data.best).div) : ''}</span><span>Combined standing</span><b>${esc(data.avg(data.best).name)}${data.fleet.place ? ` <em>#${fmt(mid)} of ${fmt(data.total)}</em>` : ''}</b><small>${data.fleet.place ? `Halfway between Ground #${fmt(data.rank)} and Fleet #${fmt(data.fleet.place)}` : 'Halfway between your Ground and Fleet ranks'}</small>`) : tile('rank', `<span class="rc-n">#${fmt(data.rank)}</span><span>Final standing</span><b>${data.rank === 1 ? 'Number one in the galaxy' : `${fmt(data.rank)} of ${fmt(data.total)}`}</b><small>Out of every pilot in the galaxy</small>`),
        ...panels,
        two ? '' : tile('league', `<span class="rc-bdg">${A && A.badge ? A.badge(data.div.league, data.div.div) : ''}</span><span>${data.fleet ? 'Ground rank' : 'League'}</span><b>${data.fleet ? 'Ground ' : ''}${esc(data.div.name)}</b><small>Season best ${fmt(data.best)}</small>`),
        data.both ? tile('both', `<span class="rc-both">${data.both.pic}</span><span>Both ranks</span><b>${esc(data.both.title)}</b><small>${esc(data.both.text)}</small>`) : '',
        two ? '' : tile(`rec ${data.record ? 'new' : ''}`, `${data.record ? '<i class="rc-flag">NEW</i>' : ''}<span>All-time high</span><b>${fmt(data.allBest)}</b><small>${data.record ? 'Set this season!' : `This season: ${fmt(data.best)}`}</small>`),
        two ? '' : tile('wl', `<span>Record</span><b>${games ? `${wins}–${games - wins}` : '—'}</b><small>${games ? `${Math.round((wins / games) * 100)}% wins · best streak ${st.streak}${st.dw + st.dl ? ` · duels ${st.dw}–${st.dl}` : ''}` : 'No ranked battles counted'}</small>`),
        two ? '' : tile('raids', `<span>Raids</span><b>${st ? fmt(st.raids) : '—'}</b><small>Raid battles fought</small>`),
        fav && !two ? tile(`fav ${data.fleet ? 'half' : ''}`, `<span class="rc-card" style="--rc:${(D.RARITIES[fav.rarity] || {}).color || '#7cd0ff'}">${UI().portrait(fav, { plate: false })}</span><span>${data.fleet ? 'Ground favorite' : 'Favorite card'}</span><b>${esc(fav.name)}</b><small>Fought in ${fmt(st.use[favId])} battle${st.use[favId] === 1 ? '' : 's'}</small>`) : '',
        tile('prize', `<span>Season reward</span><b>${data.prize ? esc(data.prize) : 'The top 25 earn rewards'}</b>`),
      ];
      const warp = Array.from({ length: 26 }, (_, k) => `<i style="--a:${(k * 360) / 26 + (k % 3) * 4}deg;--d:${(k % 7) * 70}"></i>`).join('');
      const node = UI().el(`<div class="cp rc" role="dialog" aria-modal="true" aria-label="Season ${data.season} recap">
        <div class="cp-bg"></div>${C.bridgeSvg()}<div class="cp-warp">${warp}</div><div class="cp-flash"></div>
        <div class="cp-scene">
          <div class="cp-holo"><div class="cp-cone"></div><div class="cp-ack">${H.ui.ACKBAR}</div><span class="cp-plate">Home One</span><div class="cp-emit"></div></div>
          <div class="rc-head"><small>Season ${data.season} · Final report</small><b>${esc(name)}</b><em>HoloNet season recap</em></div>
          <div class="rc-board">${tiles.join('')}</div>
          <div class="rc-go"><button type="button" class="btn btn-primary" data-rc-go>${data.prize ? 'Collect' : 'Onward'}</button></div>
        </div>
        <div class="cp-say"><span class="cp-face">${H.ui.ACKBAR}</span><b>Admiral Ackbar</b><p data-line></p><span class="cp-tap">Tap to continue</span></div>
      </div>`);
      node.addEventListener('keydown', (e) => { if (e.key === 'Escape') e.stopPropagation(); });
      document.body.appendChild(node);
      const lock = document.documentElement.style.overflow;
      document.documentElement.style.overflow = 'hidden';
      sound('reveal_legendary');
      const scene = node.querySelector('.cp-scene');
      const reveal = (cls) => {
        const t = node.querySelector(`.rc-t.${cls}`);
        if (!t) return;
        t.classList.add('on');
        sound('click');
        setTimeout(() => { const top = t.offsetTop - scene.clientHeight / 2 + t.offsetHeight / 2; scene.scrollTo({ top: Math.max(0, top), behavior: 'smooth' }); }, 120);
      };
      const lines = [
        [null, `Congratulations, ${name}! Season ${data.season} is over, and I have your final report.`],
        ['rank', data.fleet && data.avg ? `Ground and Fleet together, your season stands at ${data.avg(data.best).name}, number ${fmt(mid)} of ${fmt(data.total)} pilots.` : data.rank === 1 ? `You finished number one in the galaxy, out of ${fmt(data.total)} pilots. Nobody flew better.` : `You finished number ${fmt(data.rank)} in the galaxy, out of ${fmt(data.total)} pilots.`],
        ...(two ? [['grd', `On the ground you reached ${data.div.name}, with ${gT.wins} wins and ${gT.games - gT.wins} losses.${data.record ? ` ${fmt(data.allBest)} is a new all-time high!` : ''}`], ['flt', `In the stars your fleet reached ${data.fleet.div.name}, with ${fT.wins} wins and ${fT.games - fT.wins} losses.${data.fleet.record ? ` ${fmt(data.fleet.allBest || data.fleet.best)} is a new all-time high!` : ''}`]] : []),
        ['league', two ? null : `${data.fleet ? 'On the ground you' : 'You'} fought in ${data.div.name}, with a season best of ${fmt(data.best)}.`],
        ['both', data.both ? data.both.line : null],
        ['rec', two ? null : data.record ? `That's a new all-time high for you: ${fmt(data.allBest)}. The fleet is impressed!` : `Your all-time high is still ${fmt(data.allBest)}. Something to aim for next season.`],
        ['wl', two ? null : games ? `In the arena and live duels you won ${wins} and lost ${games - wins}, with a best streak of ${st.streak}.` : `I don't have your battle record for this season. Fight in the arena and I'll count every one next time.`],
        ['raids', two ? null : st && st.raids ? `You flew ${fmt(st.raids)} raid battle${st.raids === 1 ? '' : 's'} with your allies.` : 'No raids this season. Your allies could use you next time.'],
        ['fav', fav && !two ? (shipF ? `On the ground your favorite was ${fav.name}.` : `And your favorite card this season: ${fav.name}, in ${fmt(st.use[favId])} battle${st.use[favId] === 1 ? '' : 's'}.`) : null],
        ['prize', data.prize ? `For your finish, the fleet sends ${data.prize}.` : 'The top 25 pilots earn rewards. There\'s always next season, Commander.'],
      ];
      const C2 = C;
      (async () => {
        await new Promise((r) => setTimeout(r, 1900));
        for (const [cls, line] of lines) {
          if (cls && line !== null) reveal(cls);
          if (line) await C2.talk(node, [line]);
        }
        // The report is done: Ackbar steps back so the whole board fits on screen.
        node.classList.add('end');
        node.querySelector('.rc-go').classList.add('on');
        setTimeout(() => scene.scrollTo({ top: 0, behavior: 'smooth' }), 60);
      })();
      node.querySelector('[data-rc-go]').addEventListener('click', () => {
        node.classList.add('out');
        document.documentElement.style.overflow = lock;
        setTimeout(() => { node.remove(); resolve(true); }, 450);
      });
    });
  }

  // A sample recap for testing (owner code): nothing is paid out or saved.
  function test() {
    if (!(HN() && HN().S)) return false;
    const h = HN().S();
    const best = Math.max(h.best || 0, h.rating || 0, 1200);
    const use = {};
    const ids = Object.keys(root.Player.state.units).slice(0, 5);
    ids.forEach((id, i) => { use[id] = 30 - i * 5; });
    show({ season: HN().seasonLabel ? HN().seasonLabel((seasonNow() || 741) - 1) : 1, rank: 7, total: 112, best, div: HN().divOf(best), record: true, allBest: best, prize: 'a sample reward (this is a test)', stats: { w: 41, l: 17, dw: 6, dl: 3, raids: 12, streak: 9, use } });
    return true;
  }

  root.Recap = { show, record, seasonStats, test };

  const hook = () => {
    const H = UI() && UI().hooks;
    if (!H || H.__recap) return;
    H.__recap = true;
    if (H.battleEnd) H.battleEnd.push((b, p, won) => { try { record(b, p, won); } catch (e) { /* never block a battle */ } });
    // Owner test code (9 letters): SEASONEND plays a sample recap.
    const before = H.redeem;
    const CODE = String.fromCharCode(83, 69, 65, 83, 79, 78, 69, 78, 68);
    H.redeem = (code) => {
      if (code !== CODE) return before ? before(code) : false;
      if (!(root.HN && root.HN.S)) { UI().toast('Open the HoloNet first, then try the code again.'); return true; }
      test();
      return true;
    };
  };
  if (root.UI) hook(); else root.addEventListener('load', hook);
})(window);

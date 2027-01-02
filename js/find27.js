// 2.7: search and filters for the Collection and the squad picker.
//
// One search bar in the middle: as you type, the rest of the best matching
// card name shows faintly behind your text (Tab, → or Enter takes it), and up
// to five matches drop down with their pictures (tap one to go to it in the
// Collection, or to show just that card in the squad picker). Under it: a Skins
// filter (cards you own a skin for, or every card that has a skin) and an
// Advanced panel with type, side, rarity, role, class, owned and sort.
// Nothing here runs until 2.7 is on; pictures are only drawn for the five
// suggestions on screen and cached, and the grid redraws once you pause typing.
(function (root) {
  const on = () => !!(root.Update27 && root.Update27.on && root.Update27.on());
  const D = () => root.GameData;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const UI = () => root.UI;
  const ui = () => UI().App.ui;
  const st = (ctx) => { const u = ui(); u.f27 = u.f27 || {}; return (u.f27[ctx] = u.f27[ctx] || { q: '', skin: 'off', rar: 'all', role: 'all', own: 'all', cls: 'all', side: 'all', adv: false }); };
  const SK = () => (root.Skins26 && root.Skins26.SKINS) || {};
  const L27 = () => root.Lu27;
  const hasSkin = (id) => !!(root.Skins26 && root.Skins26.more && root.Skins26.more(id)) || !!SK()[id] || !!(L27() && L27().has(id));
  const ownSkin = (id) => !!(root.Skins26 && root.Skins26.more && root.Skins26.more(id)) || (!!SK()[id] && !!(root.Skins26.owned && root.Skins26.owned(id))) || !!(L27() && L27().owns(id));
  const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9 ]+/g, '').replace(/\s+/g, ' ');
  const owns = (id) => !!(root.Player && root.Player.owns && root.Player.owns(id));
  const traitWords = (def) => (D().TRAITS[def.id] || []).map((t) => norm((D().TRAIT_INFO[t] || {}).label || t));
  const match = (def, q) => { q = norm(q).trim(); if (!q) return true; const n = norm(def.name); return n.includes(q) || traitWords(def).some((w) => w.startsWith(q)); };
  const RAR = ['common', 'rare', 'epic', 'legendary', 'mythic', 'secret'];
  const ROLES = [['attacker', 'Attacker'], ['tank', 'Tank'], ['healer', 'Healer'], ['support', 'Support']];

  function keep(ctx, def, noQ) {
    if (!on()) return true; const s = st(ctx);
    if (!noQ && !match(def, s.q)) return false;
    if (s.skin === 'mine' && !ownSkin(def.id)) return false;
    if (s.skin === 'all' && !hasSkin(def.id)) return false;
    if (s.rar !== 'all' && def.rarity !== s.rar) return false;
    if (ctx === 'col') {
      if (s.role !== 'all' && def.role !== s.role) return false;
      if (s.own === 'owned' && !owns(def.id)) return false;
      if (s.own === 'missing' && owns(def.id)) return false;
    } else {
      if (s.cls !== 'all' && !D().classesOf(def).includes(s.cls)) return false;
      if (s.side !== 'all' && def.faction !== s.side) return false;
    }
    return true;
  }

  // The pool the search looks through: what this screen can show.
  // Suggestions only come from cards the Advanced filters allow, so the two narrow down together.
  const colOk = (u) => { const x = ui(); if (x.collectionKind === 'holonet') return !!(root.HN && root.HN.card) && (root.HN.HN_IDS ? root.HN.HN_IDS.includes(u.id) : true); return (x.collectionKind === 'all' || u.kind === x.collectionKind) && (x.collectionFaction === 'all' || u.faction === x.collectionFaction) && (x.collectionClass === 'all' || D().classesOf(u).includes(x.collectionClass)) && (x.collectionHolo !== 'holo' || !!(root.Player.state.units[u.id] && root.Player.state.units[u.id].holo)); };
  const poolOf = (ctx) => { const d = D(); if (ctx === 'sq') { const k = st('sq').kind; return d.UNITS.filter((u) => (!k || u.kind === k) && owns(u.id) && keep('sq', u, true)); } return d.UNITS.filter((u) => keep('col', u, true) && colOk(u)); };
  const ranked = (ctx, q) => { const nq = norm(q).trim(); if (!nq) return []; const pool = poolOf(ctx);
    const score = (u) => { const n = norm(u.name); if (n.startsWith(nq)) return 0; if (n.split(' ').some((w) => w.startsWith(nq))) return 1; if (n.includes(nq)) return 2; if (traitWords(u).some((w) => w.startsWith(nq))) return 3; return 9; };
    return pool.map((u) => [score(u), u]).filter(([sc]) => sc < 9).sort((a, b) => a[0] - b[0] || (owns(b[1].id) - owns(a[1].id)) || a[1].name.localeCompare(b[1].name)).map(([, u]) => u); };
  // The faint rest-of-the-name behind what you typed.
  const ghostFor = (ctx, q) => { if (!q) return ''; const best = ranked(ctx, q)[0]; if (!best) return ''; return best.name.toLowerCase().startsWith(q.toLowerCase()) ? best.name.slice(q.length) : ''; };
  const thumbs = new Map();
  const thumb = (def) => { if (!thumbs.has(def.id)) { let a = ''; try { a = root.Art.unitArt(def); } catch (e) { a = ''; } thumbs.set(def.id, a); } return thumbs.get(def.id); };

  const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>';
  const seg = (key, cur, opts) => `<div class="f27-seg" data-f27k="${key}">${opts.map(([v, l]) => `<button type="button" class="${cur === v ? 'on' : ''}" data-v="${v}">${l}</button>`).join('')}</div>`;

  function advHtml(ctx) {
    const s = st(ctx); const d = D(); const u = ui();
    const rar = seg('rar', s.rar, [['all', 'All'], ...RAR.map((r) => [r, d.RARITIES[r].label])]);
    if (ctx === 'col') {
      const kinds = [['all', 'All'], ['character', 'Heroes'], ['ship', 'Ships']];
      if (u.collectionKind === 'holonet' || (root.HN && root.HN.card)) kinds.push(['holonet', 'HoloNet']);
      const inKind = d.UNITS.filter((x) => u.collectionKind === 'all' || u.collectionKind === 'holonet' || x.kind === u.collectionKind);
      const classes = Object.entries(d.CLASS_INFO).filter(([k]) => inKind.some((x) => d.classesOf(x).includes(k)));
      const sorts = (UI().SORTS27 || []);
      return `<div class="f27-g wide f27-sk"><small>✦ Skins</small>${seg('skin', s.skin, [['off', 'Any card'], ['mine', 'Skins I own'], ['all', 'Every card with a skin']])}</div>` + `<div class="f27-g"><small>Type</small>${seg('kind', u.collectionKind, kinds)}</div>
        <div class="f27-g"><small>Side</small>${seg('faction', u.collectionFaction, [['all', 'Both'], ['light', 'Light'], ['dark', 'Dark']])}</div>
        <div class="f27-g"><small>Rarity</small>${rar}</div>
        <div class="f27-g"><small>Role</small>${seg('role', s.role, [['all', 'All'], ...ROLES])}</div>
        <div class="f27-g wide"><small>Class</small>${seg('cls', u.collectionClass, [['all', 'All'], ...classes.map(([k, i]) => [k, `${i.icon} ${i.label}`])])}</div>
        <div class="f27-g"><small>Owned</small>${seg('own', s.own, [['all', 'All'], ['owned', 'Owned'], ['missing', 'Not yet']])}</div>
        ${root.HoloCard ? `<div class="f27-g"><small>Finish</small>${seg('holo', u.collectionHolo || 'all', [['all', 'Any'], ['holo', '✦ Holo']])}</div>` : ''}
        ${sorts.length ? `<div class="f27-g wide"><small>Sort</small>${seg('sort', u.collectionSort, sorts)}</div>` : ''}
        <div class="f27-foot"><button type="button" class="f27-reset" data-f27reset>Reset all</button><button type="button" class="f27-done" data-f27adv>Done</button></div>`;
    }
    const k = st('sq').kind; const pool = d.UNITS.filter((x) => x.kind === k && owns(x.id));
    const classes = Object.entries(d.CLASS_INFO).filter(([c]) => pool.some((x) => d.classesOf(x).includes(c)));
    return `<div class="f27-g wide f27-sk"><small>✦ Skins</small>${seg('skin', s.skin, [['off', 'Any card'], ['mine', 'Skins I own'], ['all', 'Every card with a skin']])}</div>` + `<div class="f27-g"><small>Side</small>${seg('side', s.side, [['all', 'Both'], ['light', 'Light'], ['dark', 'Dark']])}</div>
      <div class="f27-g"><small>Rarity</small>${rar}</div>
      <div class="f27-g wide"><small>Class</small>${seg('cls', s.cls, [['all', 'All'], ...classes.map(([c, i]) => [c, `${i.icon} ${i.label}`])])}</div>
      <div class="f27-foot"><button type="button" class="f27-reset" data-f27reset>Reset all</button><button type="button" class="f27-done" data-f27adv>Done</button></div>`;
  }

  // Short chips for what is filtered, each with an × to drop it.
  function chips(ctx) {
    const s = st(ctx); const d = D(); const u = ui(); const out = [];
    if (s.skin === 'mine') out.push(['skin', '✦ My skins']); if (s.skin === 'all') out.push(['skin', '✦ All skins']);
    if (s.rar !== 'all') out.push(['rar', d.RARITIES[s.rar].label]);
    if (ctx === 'col') {
      if (u.collectionKind !== 'all') out.push(['kind', u.collectionKind === 'ship' ? 'Ships' : u.collectionKind === 'holonet' ? 'HoloNet' : 'Heroes']);
      if (u.collectionFaction !== 'all') out.push(['faction', u.collectionFaction === 'light' ? 'Light' : 'Dark']);
      if (s.role !== 'all') out.push(['role', ROLES.find(([r]) => r === s.role)[1]]);
      if (u.collectionClass !== 'all' && d.CLASS_INFO[u.collectionClass]) out.push(['cls', d.CLASS_INFO[u.collectionClass].label]);
      if (s.own !== 'all') out.push(['own', s.own === 'owned' ? 'Owned' : 'Not yet']);
      if (u.collectionHolo === 'holo') out.push(['holo', '✦ Holo']);
    } else {
      if (s.side !== 'all') out.push(['side', s.side === 'light' ? 'Light' : 'Dark']);
      if (s.cls !== 'all' && d.CLASS_INFO[s.cls]) out.push(['cls', d.CLASS_INFO[s.cls].label]);
    }
    return out;
  }

  function mount(ctx, v, o) {
    if (!on() || !v) return null; const s = st(ctx); if (o.kind) s.kind = o.kind;
    v.classList.add('f27-on');
    const box = document.createElement('div'); box.className = 'f27'; box.dataset.f27 = ctx;
    box.innerHTML = `<div class="f27-bar"><label class="f27-search">${ICON}<span class="f27-field"><span class="f27-ghost" aria-hidden="true"><i></i><em></em></span><input type="text" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Search cards or traits…" aria-label="Search cards" value="${esc(s.q)}"></span><button type="button" class="f27-x" data-f27x aria-label="Clear search" ${s.q ? '' : 'hidden'}>×</button></label>
      <div class="f27-sugg" role="listbox" hidden></div></div>
      <div class="f27-row"><button type="button" class="f27-advbtn ${s.adv ? 'open' : ''}" data-f27adv aria-expanded="${!!s.adv}">Advanced<b data-f27n></b><i>▾</i></button><span class="f27-count" data-f27count></span></div>
      <div class="f27-chips" data-f27chips></div>
      <div class="f27-adv" data-f27panel ${s.adv ? '' : 'hidden'}></div>`;
    const at = o.at ? v.querySelector(o.at) : null;
    if (at) at.parentNode.insertBefore(box, at); else v.appendChild(box);
    const inp = box.querySelector('input'); const gh = box.querySelector('.f27-ghost'); const sg = box.querySelector('.f27-sugg'); keyboardSafe(inp, sg);
    let t = 0; let pick = -1;
    const redraw = () => { clearTimeout(t); t = setTimeout(() => o.render(), 140); };
    const drawGhost = () => { const q = inp.value; gh.querySelector('i').textContent = q; gh.querySelector('em').textContent = ghostFor(ctx, q); };
    const drawSugg = () => { const q = inp.value.trim(); const list = q ? ranked(ctx, q).slice(0, 5) : []; pick = -1;
      if (!list.length || document.activeElement !== inp) { sg.hidden = true; sg.innerHTML = ''; return; }
      sg.innerHTML = list.map((d) => { const c = (D().CLASS_INFO[D().classesOf(d)[0]] || {}).label || ''; return `<button type="button" role="option" class="r-${d.rarity}" data-f27s="${d.id}"><span class="f27-th">${thumb(d)}</span><span class="f27-tx"><b>${esc(d.name)}</b><small>${esc(D().RARITIES[d.rarity].label)}${c ? ` · ${esc(c)}` : ''}${owns(d.id) ? '' : ' · not owned'}${hasSkin(d.id) ? ' · ✦ skin' : ''}</small></span></button>`; }).join('');
      sg.hidden = false; };
    const setQ = (q) => { inp.value = q; s.q = q; box.querySelector('[data-f27x]').hidden = !q; drawGhost(); drawSugg(); redraw(); };
    const accept = () => { const g = gh.querySelector('em').textContent; if (!g) return false; const best = ranked(ctx, inp.value)[0]; setQ(best ? best.name : inp.value + g); return true; };
    inp.addEventListener('input', () => setQ(inp.value));
    // On short screens (phones sideways) bring the bar near the top so the pictures fit under it.
    inp.addEventListener('focus', () => { drawGhost(); drawSugg(); if (window.innerHeight < 560) { const hd = document.querySelector('.topbar'); const hb = hd && getComputedStyle(hd).position !== 'static' ? hd.getBoundingClientRect().bottom : 0; const top = box.getBoundingClientRect().top - hb - 8; if (Math.abs(top) > 12) window.scrollBy({ top, behavior: 'smooth' }); } });
    inp.addEventListener('blur', () => setTimeout(() => { if (!box.contains(document.activeElement)) sg.hidden = true; }, 150));
    inp.addEventListener('keydown', (e) => {
      const opts = [...sg.querySelectorAll('[data-f27s]')];
      if (e.key === 'ArrowDown' && opts.length) { e.preventDefault(); pick = (pick + 1) % opts.length; opts.forEach((b, i) => b.classList.toggle('hi', i === pick)); return; }
      if (e.key === 'ArrowUp' && opts.length) { e.preventDefault(); pick = (pick - 1 + opts.length) % opts.length; opts.forEach((b, i) => b.classList.toggle('hi', i === pick)); return; }
      if (e.key === 'Enter' && pick >= 0 && opts[pick]) { e.preventDefault(); opts[pick].click(); return; }
      if ((e.key === 'Tab' || e.key === 'Enter' || (e.key === 'ArrowRight' && inp.selectionStart === inp.value.length)) && accept()) { e.preventDefault(); return; }
      if (e.key === 'Enter') { inp.blur(); sg.hidden = true; }
      if (e.key === 'Escape') { if (inp.value) setQ(''); else inp.blur(); }
    });
    // A tapped suggestion takes you to that card in the Collection and lights it up; tapping the card opens it, as always.
    const show = (id, n = 0) => setTimeout(() => {
      const c = v.querySelector(`.ucard[data-id="${id}"]`);
      if (!c) { if (n < 8 && v.isConnected) show(id, n + 1); return; }
      const go = () => { if (!c.isConnected) return; const r = c.getBoundingClientRect(); const hd = document.querySelector('.topbar'); const top = hd && getComputedStyle(hd).position !== 'static' ? hd.getBoundingClientRect().bottom + 10 : 10; const mid = Math.max(top, (window.innerHeight - r.height) / 2); if (Math.abs(r.top - mid) > 24) window.scrollBy({ top: r.top - mid, behavior: 'smooth' }); };
      // Once now, and once more when the shorter list has settled.
      go(); setTimeout(go, 520);
      c.classList.remove('f27-hit'); void c.offsetWidth; c.classList.add('f27-hit');
      setTimeout(() => c.classList.remove('f27-hit'), 2200);
    }, 160);
    box.addEventListener('mousedown', (e) => { if (e.target.closest('[data-f27s]')) e.preventDefault(); });
    box.addEventListener('click', (e) => {
      const sgb = e.target.closest('[data-f27s]');
      if (sgb) { const def = D().UNIT_MAP[sgb.dataset.f27s]; sg.hidden = true; setQ(def.name); inp.blur(); if (ctx === 'col') show(def.id); return; }
      if (e.target.closest('[data-f27x]')) { setQ(''); inp.focus(); return; }
      const skb = e.target.closest('[data-f27skin]');
      if (skb) { s.skin = skb.dataset.f27skin; sync(ctx, v); o.render(); return; }
      if (e.target.closest('[data-f27adv]')) { s.adv = !s.adv; sync(ctx, v); const pn = box.querySelector('[data-f27panel]'); if (s.adv) { pn.classList.add('f27-anim'); clearTimeout(pn.__t); pn.__t = setTimeout(() => pn.classList.remove('f27-anim'), 600); } return; }
      if (e.target.closest('[data-f27reset]')) { Object.assign(s, { skin: 'off', rar: 'all', role: 'all', own: 'all', cls: 'all', side: 'all' }); if (ctx === 'col') Object.assign(ui(), { collectionKind: ui().mtPick || 'all', collectionFaction: 'all', collectionClass: 'all', collectionHolo: 'all', collectionSort: 'strong' }); setQ(''); o.render(); return; }
      const ch = e.target.closest('[data-f27drop]');
      if (ch) { drop(ctx, ch.dataset.f27drop); o.render(); return; }
      const b = e.target.closest('[data-f27k] button');
      if (b) { const k = b.parentElement.dataset.f27k; const val = b.dataset.v; const u = ui();
        if (ctx === 'col' && k === 'kind') { if (u.mtPick && val !== u.mtPick) { UI().toast('Picking a main team: save or cancel first.'); return; } u.collectionKind = val; u.collectionClass = 'all'; }
        else if (ctx === 'col' && k === 'faction') u.collectionFaction = val;
        else if (ctx === 'col' && k === 'cls') u.collectionClass = val;
        else if (ctx === 'col' && k === 'holo') u.collectionHolo = val;
        else if (ctx === 'col' && k === 'sort') u.collectionSort = val;
        else s[k] = val;
        o.render(); }
    });
    drawGhost(); sync(ctx, v);
    return box;
  }
  function drop(ctx, k) { const s = st(ctx); const u = ui();
    if (k === 'skin') s.skin = 'off'; else if (ctx === 'col' && k === 'kind') { if (!u.mtPick) u.collectionKind = 'all'; } else if (ctx === 'col' && k === 'faction') u.collectionFaction = 'all';
    else if (ctx === 'col' && k === 'cls') u.collectionClass = 'all'; else if (ctx === 'col' && k === 'holo') u.collectionHolo = 'all'; else s[k] = 'all'; }
  // Called after each redraw: counts, chips, the open/closed Advanced panel.
  function sync(ctx, v, n) {
    const box = v && v.querySelector(`.f27[data-f27="${ctx}"]`); if (!box) return; const s = st(ctx);
    const c = chips(ctx);
    box.querySelector('[data-f27chips]').innerHTML = c.map(([k, l]) => `<button type="button" data-f27drop="${k}">${esc(l)}<i>×</i></button>`).join('');
    box.querySelector('[data-f27n]').textContent = c.length || '';
        const ab = box.querySelector('.f27-advbtn'); ab.classList.toggle('open', !!s.adv); ab.setAttribute('aria-expanded', !!s.adv);
    const p = box.querySelector('[data-f27panel]'); p.hidden = !s.adv; if (s.adv) p.innerHTML = advHtml(ctx);
    if (typeof n === 'number') box.querySelector('[data-f27count]').textContent = `${n} card${n === 1 ? '' : 's'}`;
  }


  // The faint autofill for any search box: wraps the input, shows the rest of the
  // best name match behind the text; Tab, → (at the end) or Enter takes it.
  function ghostify(inp, names, opts = {}) {
    if (!inp || inp.__g27) return; inp.__g27 = true; keyboardSafe(inp, opts.list || (() => { const w = inp.closest('.bs27'); return w && w.querySelector('.bs27-ac'); }));
    const wrap = document.createElement('span'); wrap.className = 'gho27w'; inp.parentNode.insertBefore(wrap, inp); wrap.appendChild(inp);
    const gh = document.createElement('span'); gh.className = 'gho27'; gh.setAttribute('aria-hidden', 'true'); gh.innerHTML = '<i></i><em></em>'; wrap.appendChild(gh);
    const cs = getComputedStyle(inp); ['fontFamily', 'fontSize', 'fontWeight', 'letterSpacing', 'paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom', 'borderLeftWidth', 'textIndent'].forEach((k) => { gh.style[k] = cs[k]; });
    wrap.style.backgroundColor = cs.backgroundColor; wrap.style.borderRadius = cs.borderRadius; gh.style.borderLeftStyle = 'solid'; gh.style.borderLeftColor = 'transparent';
    let best = '';
    const draw = () => { const q = inp.value; best = ''; if (q.trim()) { const lq = q.toLowerCase(); best = (names() || []).find((n) => n && n.toLowerCase().startsWith(lq) && n.length > q.length) || ''; } gh.querySelector('i').textContent = q; gh.querySelector('em').textContent = best ? best.slice(q.length) : ''; };
    inp.addEventListener('input', draw); inp.addEventListener('focus', draw); inp.addEventListener('blur', () => { gh.querySelector('em').textContent = ''; });
    inp.addEventListener('keydown', (e) => { if (!best) return; if (e.key === 'Tab' || (e.key === 'ArrowRight' && inp.selectionStart === inp.value.length) || (e.key === 'Enter' && opts.enterTakes)) { e.preventDefault(); e.stopPropagation(); inp.value = best; inp.dispatchEvent(new Event('input', { bubbles: true })); } }, true);
  }

  // On phones and tablets the on-screen keyboard covers the bottom of the screen. While a search box
  // has focus, keep it near the top of what's visible and stop its drop-down at the keyboard.
  function keyboardSafe(inp, list) {
    if (!inp || inp.__kb27) return; inp.__kb27 = true; const vv = root.visualViewport; if (!vv) return;
    const fit = () => { if (document.activeElement !== inp) return; const kb = root.innerHeight - vv.height > 120; const r = inp.getBoundingClientRect();
      if (kb && (r.top > vv.height * 0.35 || r.top < 0)) inp.scrollIntoView({ block: 'start', behavior: 'smooth' });
      const l = typeof list === 'function' ? list() : list; if (l) l.style.maxHeight = kb ? Math.max(120, vv.height - Math.max(0, inp.getBoundingClientRect().bottom) - 12) + 'px' : ''; };
    inp.addEventListener('focus', () => { setTimeout(fit, 320); vv.addEventListener('resize', fit); });
    inp.addEventListener('input', fit);
    inp.addEventListener('blur', () => { vv.removeEventListener('resize', fit); });
  }
  const thumbHtml = (id) => { const d = D().UNIT_MAP[id]; return d ? `<span class="g27th r-${d.rarity}">${thumb(d)}</span>` : ''; };
  const css = document.createElement('style');
  css.textContent = `.f27 [hidden]{display:none!important}
.f27-on .filter-toggle,.f27-on .ft-summary,.f27-on .filter-drawer{display:none!important}
.f27{position:relative;z-index:90;display:grid;gap:8px;margin:4px 0 12px;max-width:760px;width:100%;justify-self:center;margin-inline:auto}
.f27-bar{position:relative}.f27-search{display:flex;align-items:center;gap:8px;padding:0 10px 0 14px;height:48px;border-radius:999px;background:linear-gradient(#0b1528,#08101e);border:1px solid #2a3c5e;box-shadow:0 6px 18px -10px #000,inset 0 1px 0 rgba(255,255,255,.05);cursor:text}
.f27-hit{animation:f27hit .7s ease-in-out 3;position:relative;z-index:2}@keyframes f27hit{50%{outline:3px solid #ffd23f;outline-offset:3px}}@media (prefers-reduced-motion:reduce){.f27-hit{animation:none;outline:3px solid #ffd23f;outline-offset:3px}}
.f27-search:focus-within{border-color:#5fd8ff;box-shadow:0 0 0 3px rgba(95,216,255,.18),0 6px 18px -10px #000}
.f27-search svg{width:20px;height:20px;flex:none;fill:none;stroke:#8fd8ff;stroke-width:2.2;stroke-linecap:round}
.f27-field{position:relative;flex:1;min-width:0;height:100%;display:flex;align-items:center}
.f27-field input,.f27-ghost{font:600 16px/1 var(--font-body,inherit);letter-spacing:.01em}
.f27-field input{position:relative;z-index:1;width:100%;height:100%;border:0;outline:0;background:transparent;color:#eef6ff;padding:0}
.f27-field input::placeholder{color:#6b809f}
.f27-ghost{position:absolute;inset:0;display:flex;align-items:center;white-space:pre;overflow:hidden;pointer-events:none}.f27-ghost i{font-style:normal;color:transparent}.f27-ghost em{font-style:normal;color:#5d7394}
.f27-x{flex:none;width:30px;height:30px;border-radius:50%;border:0;background:#1a2a44;color:#cfe4ff;font-size:18px;line-height:1;cursor:pointer}
.f27-sugg{position:absolute;z-index:91;max-height:min(62vh,340px);overflow:auto;left:0;right:0;top:calc(100% + 6px);display:grid;gap:2px;padding:6px;border-radius:16px;background:#0a1324;border:1px solid #2a3c5e;box-shadow:0 18px 40px -12px #000}
.f27-sugg button{display:flex;align-items:center;gap:10px;width:100%;padding:6px 8px;border:0;border-radius:12px;background:transparent;color:#eef6ff;text-align:left;cursor:pointer}
.f27-sugg button:hover,.f27-sugg button.hi{background:#13223c}
.f27-th{flex:none;width:44px;height:44px;border-radius:10px;overflow:hidden;background:#000;border:2px solid var(--rc,#3a4c6e)}.f27-th svg{display:block;width:100%;height:100%}
.f27-sugg .r-common{--rc:#8a96a8}.f27-sugg .r-rare{--rc:#4aa8ff}.f27-sugg .r-epic{--rc:#b06aff}.f27-sugg .r-legendary{--rc:#ffb42a}.f27-sugg .r-mythic{--rc:#ff5a6a}.f27-sugg .r-secret{--rc:#5affd0}
.f27-tx{display:grid;min-width:0}.f27-tx b{font-size:14.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.f27-tx small{font-size:12px;color:#8fa2bd;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.f27-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px}
.f27-skins{display:flex;align-items:center;gap:2px;padding:3px;border-radius:999px;background:#0a1426;border:1px solid #3a2a5e}.f27-skins span{font:800 12px var(--font-display,inherit);letter-spacing:.06em;color:#d8b4ff;padding:0 8px 0 10px}
.f27-skins button,.f27-seg button{border:0;border-radius:999px;background:transparent;color:#a8b8d0;font:700 12.5px var(--font-body,inherit);padding:7px 12px;cursor:pointer;white-space:nowrap}
.f27-skins button.on{background:linear-gradient(135deg,#7a3aff,#c86aff);color:#fff;box-shadow:0 0 12px -2px #b06aff}
.f27-advbtn{display:flex;align-items:center;gap:6px;border-radius:999px;border:1px solid #2a3c5e;background:#0a1426;color:#cfe4ff;font:700 13px var(--font-body,inherit);padding:8px 14px;cursor:pointer}
.f27-advbtn b{min-width:18px;height:18px;border-radius:9px;background:#ffd23f;color:#1a1000;font-size:11px;display:grid;place-items:center;padding:0 5px}.f27-advbtn b:empty{display:none}
.f27-advbtn i{font-style:normal;transition:transform .2s}.f27-advbtn.open i{transform:rotate(180deg)}.f27-advbtn.open{border-color:#5fd8ff}
.f27-count{font-size:12.5px;color:#8fa2bd}
.f27-chips{display:flex;flex-wrap:wrap;justify-content:center;gap:6px}.f27-chips:empty{display:none}
.f27-chips button{display:flex;align-items:center;gap:6px;border-radius:999px;border:1px solid #2f4a6e;background:#10203a;color:#dff0ff;font:600 12.5px var(--font-body,inherit);padding:5px 8px 5px 12px;cursor:pointer}.f27-chips i{font-style:normal;color:#8fa2bd}
.f27-adv{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 14px;padding:14px;border-radius:18px;background:#09121f;border:1px solid #24345a}
.f27-g{display:grid;gap:5px;min-width:0}.f27-g.wide,.f27-foot{grid-column:1/-1}.f27-g small{font:800 10.5px var(--font-display,inherit);letter-spacing:.12em;text-transform:uppercase;color:#7f93b2}
.f27-seg{display:flex;flex-wrap:wrap;gap:4px}.f27-sk .f27-seg button.on{background:linear-gradient(135deg,#7a3aff,#c86aff);border-color:#c86aff}.f27-sk small{color:#d8b4ff}.f27-seg button{background:#0f1c33;border:1px solid #22324f;padding:6px 11px}.f27-seg button.on{background:#1b3b62;border-color:#5fd8ff;color:#fff}
.f27-foot{display:flex;justify-content:space-between;gap:8px}.f27-reset,.f27-done{border-radius:999px;padding:8px 16px;font:700 13px var(--font-body,inherit);cursor:pointer}.f27-reset{background:transparent;border:1px solid #3a4c6e;color:#cfe4ff}.f27-done{background:#ffd23f;border:0;color:#1a1000}
.gho27w{position:relative;display:block;width:100%}.gho27w>input{position:relative;z-index:1;background-color:transparent!important;width:100%}.gho27{position:absolute;inset:0;display:flex;align-items:center;white-space:pre;overflow:hidden;pointer-events:none;border:0 solid transparent;z-index:2}.gho27 i{font-style:normal;color:transparent}.gho27 em{font-style:normal;color:#6a7f9e}
.g27th{flex:none;width:36px;height:36px;border-radius:9px;overflow:hidden;background:#000;border:2px solid var(--rc,#3a4c6e)}.g27th svg{display:block;width:100%;height:100%}.g27th.r-common{--rc:#8a96a8}.g27th.r-rare{--rc:#4aa8ff}.g27th.r-epic{--rc:#b06aff}.g27th.r-legendary{--rc:#ffb42a}.g27th.r-mythic{--rc:#ff5a6a}.g27th.r-secret{--rc:#5affd0}
.f27-g{--ac:#5fd8ff;padding:8px 10px;border-radius:12px;border-left:3px solid var(--ac);background:linear-gradient(90deg,color-mix(in srgb,var(--ac) 12%,transparent),transparent 75%)}
.f27-g small{color:var(--ac)!important}.f27-g small::before{content:'';display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--ac);margin-right:6px;vertical-align:1px;box-shadow:0 0 6px var(--ac)}
.f27-seg button{--bc:var(--ac)}.f27-seg button:hover{border-color:color-mix(in srgb,var(--bc) 60%,#22324f)}
.f27-seg button.on{background:color-mix(in srgb,var(--bc) 34%,#0f1c33)!important;border-color:var(--bc)!important;color:#fff;box-shadow:0 0 10px -2px var(--bc)}
.f27-g:has([data-f27k="skin"]){--ac:#c86aff}.f27-g:has([data-f27k="kind"]){--ac:#5fd8ff}.f27-g:has([data-f27k="faction"]),.f27-g:has([data-f27k="side"]){--ac:#b8c4d8}
.f27-g:has([data-f27k="rar"]){--ac:#ffd23f}.f27-g:has([data-f27k="role"]){--ac:#ff8a5a}.f27-g:has([data-f27k="cls"]){--ac:#3ee0b0}.f27-g:has([data-f27k="own"]){--ac:#7af07a}.f27-g:has([data-f27k="holo"]){--ac:#ff7ad8}.f27-g:has([data-f27k="sort"]){--ac:#ffb84a}
:is([data-f27k="faction"],[data-f27k="side"]) [data-v="light"]{--bc:#2a74c8;color:#7ab4ec}:is([data-f27k="faction"],[data-f27k="side"]) [data-v="dark"]{--bc:#ff4a4a;color:#ff9a9a}
[data-f27k="rar"] [data-v="common"]{--bc:#a8b4c6;color:#c8d2e0}[data-f27k="rar"] [data-v="rare"]{--bc:#4aa8ff;color:#9fd0ff}[data-f27k="rar"] [data-v="epic"]{--bc:#b06aff;color:#d0a8ff}[data-f27k="rar"] [data-v="legendary"]{--bc:#ffb42a;color:#ffd890}[data-f27k="rar"] [data-v="mythic"]{--bc:#ff5a6a;color:#ffa8b0}[data-f27k="rar"] [data-v="secret"]{--bc:#5affd0;color:#a8ffe8}
[data-f27k="role"] [data-v="attacker"]{--bc:#ff6a4a}[data-f27k="role"] [data-v="tank"]{--bc:#6a9aff}[data-f27k="role"] [data-v="healer"]{--bc:#5ae08a}[data-f27k="role"] [data-v="support"]{--bc:#ffd23f}
.f27-seg [data-v="all"],.f27-seg [data-v="off"]{--bc:#b8c4d8}[data-f27k="own"] [data-v="owned"]{--bc:#3ed878;color:#8af0b0}[data-f27k="own"] [data-v="missing"]{--bc:#ff9a3a;color:#ffc08a;border-style:dashed!important}[data-f27k="holo"] [data-v="holo"].on{background:linear-gradient(120deg,#ff7ad8,#7ad8ff,#c8ff7a)!important;color:#1a1020;border-color:#fff!important}
.f27-adv.f27-anim{animation:f27o .26s cubic-bezier(.2,.9,.3,1.1);transform-origin:top center}.f27-adv.f27-anim>*{animation:f27g .32s ease both}
.f27-adv>:nth-child(2){animation-delay:.03s}.f27-adv>:nth-child(3){animation-delay:.06s}.f27-adv>:nth-child(4){animation-delay:.09s}.f27-adv>:nth-child(5){animation-delay:.12s}.f27-adv>:nth-child(6){animation-delay:.15s}.f27-adv>:nth-child(7){animation-delay:.18s}.f27-adv>:nth-child(n+8){animation-delay:.21s}
@keyframes f27o{from{opacity:0;transform:translateY(-8px) scaleY(.94)}to{opacity:1;transform:none}}@keyframes f27g{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.f27-adv.f27-anim,.f27-adv.f27-anim>*{animation:none}}
@media(min-width:900px){.f27{max-width:980px;grid-template-columns:minmax(0,1fr) auto;column-gap:12px;align-items:center}.f27-bar{grid-column:1}.f27-row{grid-column:2;justify-content:flex-end;flex-wrap:nowrap}.f27-chips,.f27-adv{grid-column:1/-1}.f27-advbtn{height:48px;padding:0 20px;font-size:14px}.f27-adv{grid-template-columns:repeat(3,minmax(0,1fr))}.f27-count{white-space:nowrap}}
@media(max-width:600px){.f27-adv{grid-template-columns:minmax(0,1fr)}.f27-search{height:46px}}`;
  document.head.appendChild(css);
  root.Find27 = { on, keep, mount, sync, ownSkin, hasSkin, ghostify, thumbHtml, keyboardSafe };
})(window);

// 2.7: Luthen's Gallery, reworked. The shop keeps every shelf it had, re-ordered and wrapped in a sticky bar:
// tabs for each shelf (with counts), a search box with autofill, price and owned filters, and a wishlist
// (tap the heart on anything). A new Card skins shelf sells skins (js/skins27.js): try one on side by side
// with the normal card, buy it with Beskar or Kyber, and equip it; an equipped skin shows on your card
// everywhere your own skins show. Skin pictures are only drawn when they scroll into view, and the skins
// file only loads when the gallery opens (or at idle if you have one equipped).
(function (root) {
  'use strict';
  if (!(root.Update27 && root.Update27.on && root.Update27.on())) return;
  const UI = root.UI; const D = root.GameData; if (!UI || !D) return;
  const esc = UI.esc; const fmt = UI.fmt; const toast = UI.toast;
  const HN = () => root.HN; const H = () => (HN() && HN().S ? HN().S() : null);
  const st = () => { const h = H(); if (!h) return { own: {}, sk27: {} }; const c = h.cos && typeof h.cos === 'object' ? h.cos : (h.cos = {}); c.own = c.own || {}; c.sk27 = c.sk27 || {}; return c; };
  const save = () => { try { HN().save(); } catch (e) { /* storage blocked */ } try { root.Player.save(); } catch (e) { /* storage blocked */ } };
  // Cards with a skin on this shelf (kept here so the Collection filter works before the skins file loads).
  const HAS = new Set(['luke', 'leia', 'obi_wan', 'yoda', 'chewbacca', 'rey', 'boba_fett', 'ahsoka', 'darth_maul', 'stormtrooper', 'clone_trooper', 'grogu', 'palpatine', 'anakin', 'din_djarin', 'x_wing', 'tie_fighter', 'falcon', 'a_wing']);
  const PREM = new Set(["Grogu's Snack", 'Hover Pram Grogu', 'Daimyo Boba Fett', 'Ahsoka the White', 'Maul, Shadow Collective']);
  // Skins for Secret cards are premium too (Kyber).
  const isPrem = (x) => PREM.has(x.n) || (x.def && x.def.rarity === 'secret');
  const RC = { common: '#a8b4c6', rare: '#4aa8ff', epic: '#b06aff', legendary: '#ffb42a', mythic: '#ff5a6a', secret: '#5affd0' };
  const slug = (n) => n.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  let ld = null;
  const loadSkins = () => ld || (ld = new Promise((res) => { if (root.Skins27) { res(); return; } const sc = document.createElement('script'); sc.src = root.__ver ? root.__ver('js/skins27.js') : 'js/skins27.js'; sc.async = true; sc.onload = () => res(); sc.onerror = () => { ld = null; res(); }; document.head.appendChild(sc); }));
  let LIST = null;
  const list = () => { if (!root.Skins27) return []; if (!LIST) LIST = root.Skins27.SK.filter((x) => D.UNIT_MAP[x.id]).map((x) => { const def = D.UNIT_MAP[x.id]; return { ...x, sid: slug(x.n), def, cost: (isPrem(x) || def.rarity === 'secret') ? { kyber: 350 } : def.kind === 'ship' ? { beskar: 2500 } : { beskar: 3000 } }; }); return LIST; };
  const bySid = (sid) => list().find((x) => x.sid === sid);
  const ownsSid = (sid) => !!st().own['sk27:' + sid];
  const has = (unit) => HAS.has(unit);
  const owns = (unit) => Object.entries(st().own).some(([k, v]) => k.startsWith('sk27:') && v === unit);
  const cache = new Map();
  let baseArt = null;
  const artOf = (x) => { if (!cache.has(x.sid)) { let s = ''; try { s = x.f(baseArt ? baseArt(x.def) : root.Art.unitArt(x.def)) || ''; } catch (e) { s = ''; } cache.set(x.sid, s); } return cache.get(x.sid); };
  const priceHtml = (c) => (c.kyber ? `<span class="c25-k">${fmt(c.kyber)} Kyber</span>` : `<span class="c25-b">${fmt(c.beskar)} Beskar</span>`);

  // An equipped skin dresses your own card wherever your skins show (Collection, squads, battles).
  let asked = false;
  const hook = () => { const S = root.Skins26; if (!S || S.__lu27) return !!S; S.__lu27 = true; const o = S.art;
    S.art = function (def) { try { const sid = def && H() && st().sk27[def.id]; if (sid && ownsSid(sid)) { if (!root.Skins27) { if (!asked) { asked = true; loadSkins().then(() => { try { if (UI.App && !UI.App.battleActive) UI.App.refresh(); } catch (e) { /* drawn next time */ } }); } } else { const x = bySid(sid); const a = x && artOf(x); if (a) return a; } } } catch (e) { /* default art */ } return o.apply(this, arguments); };
    return true; };
  if (!hook()) { let n = 0; const t = setInterval(() => { if (hook() || ++n > 60) clearInterval(t); }, 500); }
  baseArt = (def) => root.Art.unitArt(def);
  // Someone with a skin equipped gets the skins file at idle, so their cards are dressed when they look.
  setTimeout(() => { try { if (H() && Object.keys(st().sk27).length) (root.requestIdleCallback || setTimeout)(() => loadSkins()); } catch (e) { /* later */ } }, 4000);


  // ---------- wishlist notices ----------
  // While anything on your wishlist is on sale (and you don't own it), the Gallery tab carries a red dot,
  // and Luthen tells you once a week. Skins rotate on a fixed schedule; for the rest of the shop the gallery
  // is drawn once, off screen, when the game is idle.
  let onSale = new Set(); let scanned = false;
  const hits = () => { const W = wish(); return [...W].filter((k) => (k.startsWith('sk:') ? inShopSid(k.slice(3)) && !ownsSid(k.slice(3)) : onSale.has(k))); };
  function refreshDots() { const n = root.Skins27 || !([...wish()].some((k) => k.startsWith('sk:'))) ? hits().length : 0; document.querySelectorAll('.s25-luthen').forEach((b) => { let d = b.querySelector('.lu27-dot'); if (n && !d) { d = document.createElement('i'); d.className = 'lu27-dot'; d.setAttribute('aria-label', 'On your wishlist'); b.appendChild(d); } else if (!n && d) d.remove(); }); }
  function scan() { if (scanned) return; const W = wish(); if (!W.size || !H()) return; scanned = true;
    const go = () => { try { const fn = root.Shops25 && root.Shops25.pane && root.Shops25.pane('luthen'); if (fn && [...W].some((k) => !k.startsWith('sk:'))) { const d = document.createElement('div'); fn(d); d.querySelectorAll('.lu25-it').forEach((it) => { const t = it.querySelector('[data-try],[data-ltry]'); if (!t || it.querySelector('.lu25-own')) return; onSale.add(t.dataset.try || 'lib:' + t.dataset.ltry); }); }
      const done = () => { refreshDots(); const n = hits(); if (!n.length) return; const wk = 'swcg-lu27-told'; let told = ''; try { told = localStorage.getItem(wk) || ''; } catch (e) { told = ''; } const tag = weekNo() + ':' + n.sort().join(','); if (told === tag) return; try { localStorage.setItem(wk, tag); } catch (e) { /* once per session then */ } toast(n.length === 1 ? 'Something on your wishlist is in Luthen\'s Gallery this week.' : `${n.length} things on your wishlist are in Luthen's Gallery this week.`); };
      if ([...W].some((k) => k.startsWith('sk:'))) loadSkins().then(done); else done(); } catch (e) { /* try again next session */ } };
    (root.requestIdleCallback || ((f) => setTimeout(f, 1200)))(go, { timeout: 6000 }); }
  setTimeout(scan, 8000);
  // ---------- the gallery ----------
  const WKEY = 'swcg-lu27-wish';
  const wish = () => { try { return new Set(JSON.parse(localStorage.getItem(WKEY) || '[]')); } catch (e) { return new Set(); } };
  const setWish = (s) => { try { localStorage.setItem(WKEY, JSON.stringify([...s])); } catch (e) { /* storage blocked */ } };
  const SECS = [['feat', 'Featured', /featured/i], ['skin', 'Card skins', /card skins/i], ['intro', 'Intros', /intro/i], ['title', 'Titles', /title/i], ['back', 'Card backs', /card back/i], ['ex', 'Exclusives', /exclusive/i], ['up', 'Upgrades', /colour upgrade/i]];
  const keyOf = (t) => { for (const [k, , re] of SECS) if (re.test(t)) return k; return 'other'; };
  const view = { tab: 'all', q: '', price: 'any' };
  // Words that find a whole kind of item: "banners", "intros", "skins", "titles"…
  const KW = { feat: 'featured', skin: 'skin skins card skin look', intro: 'intro intros battle intro', title: 'title titles profile title', back: 'card back card backs back backs', ex: 'exclusive exclusives', up: 'colour upgrade upgrades', other: 'library banner banners win screen win screens intro intros' };
  const KINDS = ['Banners', 'Battle intros', 'Card backs', 'Card skins', 'Crate themes', 'Exclusives', 'Profile titles', 'Win screens'];
  const norm = (x) => String(x || '').toLowerCase().replace(/s\b/g, '');
  const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.6 6.7 4.6c2.2 0 3.8 1.3 5.3 3.2 1.5-1.9 3.1-3.2 5.3-3.2 3.7 0 5.8 3.8 4.3 7.2C19.5 16.4 12 21 12 21z"/></svg>';

  function skinItem(x) {
    const own = ownsSid(x.sid); const eq = st().sk27[x.id] === x.sid; const w = wish().has('sk:' + x.sid);
    return `<div class="lu25-it lu27-ski ${isPrem(x) ? 'prem' : ''}" style="--c:${RC[x.def.rarity] || '#d8b46a'}" data-lu27n="${esc(x.n)}" data-lu27t="${esc((x.def.name + ' skin card skin').toLowerCase())}" data-lu27p="${x.cost.kyber ? 'kyber' : 'beskar'}" data-lu27o="${own ? 1 : 0}" data-lu27k="sk:${x.sid}">
      ${isPrem(x) ? '<span class="lu25-rib">PREMIUM</span>' : ''}<button type="button" class="lu27-hrt ${w ? 'on' : ''}" data-lu27w="sk:${x.sid}" aria-label="Wishlist">${HEART}</button>
      <div class="lu25-sw haspic"><span class="lu27-art" data-sk27a="${x.sid}"></span></div><b>${esc(x.n)}</b><small>${esc(x.def.name)} skin${isPrem(x) ? ' · premium' : ''}</small>
      <div class="lu25-btns"><button type="button" class="lu25-try" data-sk27t="${x.sid}">Try it on</button>${own ? `<button type="button" class="lu25-buy lu27-eq ${eq ? 'on' : ''}" data-sk27e="${x.sid}">${eq ? 'Equipped ✓' : 'Equip'}</button>` : `<button type="button" class="lu25-buy ${isPrem(x) ? 'gold' : ''}" data-sk27b="${x.sid}">Buy · ${priceHtml(x.cost)}</button>`}</div></div>`;
  }
  let artIO = null;
  const drawArt = (root2) => { const pend = root2.querySelectorAll('[data-sk27a]:not([data-done])'); if (!pend.length) return; if (!artIO) artIO = 'IntersectionObserver' in root ? new IntersectionObserver((es) => { for (const e of es) { if (!e.isIntersecting) continue; const el = e.target; artIO.unobserve(el); const x = bySid(el.dataset.sk27a); if (x) el.innerHTML = artOf(x); } }, { rootMargin: '300px 0px' }) : null;
    pend.forEach((el) => { el.dataset.done = '1'; if (artIO) artIO.observe(el); else { const x = bySid(el.dataset.sk27a); if (x) el.innerHTML = artOf(x); } }); };
  // Skins rotate with the rest of the gallery: 6 a week (Monday 12 AM Central), and every skin comes back.
  // Skins you own always stay on the shelf so you can equip them.
  const PER = 6;
  const weekNo = () => (root.Lib25 && root.Lib25.weekNo ? root.Lib25.weekNo() : Math.floor((Date.now() - Date.UTC(2026, 0, 5, 6)) / 6048e5));
  // Launch week (Monday Dec 14, 2026) opens with the skins shown in the update log; after that the shelf
  // walks through the rest with a ship or two mixed in each week.
  const LAUNCH_WK = 49;
  const FIRST = ['hoth_pilot_luke', 'grogu_s_snack', 'daimyo_boba_fett', 'ahsoka_the_white', '501st_legion_trooper', 'black_squadron_x_wing'];
  let ORD = null;
  const order = () => { const L = list(); if (ORD && ORD.n === L.length) return ORD.l; const head = FIRST.map((sid) => L.find((x) => x.sid === sid)).filter(Boolean); const rest = L.filter((x) => !head.includes(x)); const ch = rest.filter((x) => x.def.kind !== 'ship'); const sh = rest.filter((x) => x.def.kind === 'ship'); const out = head.slice(); let k = 0; while (ch.length || sh.length) { if (sh.length && (k % 4 === 3 || !ch.length)) out.push(sh.shift()); else out.push(ch.shift()); k++; } ORD = { n: L.length, l: out }; return out; };
  const weekOf = (off = 0) => { const L = order(); if (L.length <= PER) return L.slice(); const w = weekNo() + off - LAUNCH_WK; const st0 = ((w * PER) % L.length + L.length) % L.length; return Array.from({ length: PER }, (_, i) => L[(st0 + i) % L.length]); };
  const inShopSid = (sid) => weekOf().some((x) => x.sid === sid);
  function fillSkins(pane) { const g = pane.querySelector('[data-sk27]'); if (!g) return; loadSkins().then(() => { const now = weekOf(); const mine = list().filter((x) => ownsSid(x.sid) && !now.includes(x)); const nx = weekOf(1).filter((x) => !now.includes(x)).map((x) => x.n);
    const h = g.parentElement.querySelector('.section-head .muted'); if (h) h.textContent = `${now.length} new looks this week · a skin never changes stats${nx.length ? ` · next week: ${nx.slice(0, 3).join(', ')}${nx.length > 3 ? '…' : ''}` : ''}`;
    g.innerHTML = now.length ? now.map(skinItem).join('') + (mine.length ? `<div class="lu27-mine"><b>Your skins</b><small>Owned skins stay here so you can equip them</small></div>${mine.map(skinItem).join('')}` : '') : '<p class="muted">Skins are on their way. Check back soon.</p>'; drawArt(g); hearts(pane); apply(pane); }); }

  function hearts(pane) { const W = wish(); pane.querySelectorAll('.lu25-it:not(.lu27-ski)').forEach((it) => { if (it.querySelector('.lu27-hrt')) return; const t = it.querySelector('[data-try],[data-ltry]'); const k = t ? (t.dataset.try || 'lib:' + t.dataset.ltry) : (it.querySelector('b') || {}).textContent; if (!k) return; it.dataset.lu27k = k; it.dataset.lu27n = (it.querySelector('b') || {}).textContent || ''; it.dataset.lu27t = (((it.querySelector('small') || {}).textContent || '') + ' ' + ((it.closest('.lu27-sec') || {}).dataset ? KW[it.closest('.lu27-sec').dataset.k] || '' : '')).toLowerCase(); it.dataset.lu27p = /Kyber/.test((it.querySelector('.lu25-buy') || {}).textContent || '') ? 'kyber' : 'beskar'; it.dataset.lu27o = it.querySelector('.lu25-own') ? 1 : 0;
    it.insertAdjacentHTML('afterbegin', `<button type="button" class="lu27-hrt ${W.has(k) ? 'on' : ''}" data-lu27w="${esc(k)}" aria-label="Wishlist">${HEART}</button>`); }); }

  // Filter what shows: the tab, the search words, price and owned, the wishlist.
  function apply(pane) {
    const W = wish(); const q = view.q.trim().toLowerCase(); const busy = !!q || view.price !== 'any' || view.tab === 'wish';
    const counts = {}; let wn = 0;
    pane.querySelectorAll('.lu27-sec').forEach((sec) => {
      const k = sec.dataset.k; const items = [...sec.querySelectorAll('.lu25-it')]; let vis = 0;
      items.forEach((it) => { const nm = (it.dataset.lu27n || '').toLowerCase() + ' ' + (it.dataset.lu27t || ''); const own = it.dataset.lu27o === '1'; const p = it.dataset.lu27p; const wk = W.has(it.dataset.lu27k);
        if (wk) wn++;
        const ok = (!q || nm.includes(q) || norm(nm).includes(norm(q))) && (view.price === 'any' || (view.price === 'owned' ? own : view.price === 'new' ? !own : p === view.price)) && (view.tab !== 'wish' || wk);
        it.hidden = !ok; if (ok) vis++; });
      counts[k] = (counts[k] || 0) + items.length;
      const tabOk = view.tab === 'all' || view.tab === 'wish' || view.tab === k;
      sec.hidden = !tabOk || (items.length ? !vis : busy);
    });
    pane.querySelectorAll('[data-lu27tab]').forEach((b) => { b.classList.toggle('on', b.dataset.lu27tab === view.tab); const n = b.querySelector('i'); if (n) n.textContent = b.dataset.lu27tab === 'wish' ? (wn || '') : (counts[b.dataset.lu27tab] || ''); });
    const any = [...pane.querySelectorAll('.lu27-sec')].some((s) => !s.hidden); const em = pane.querySelector('.lu27-empty'); if (em) em.hidden = any;
  }

  function enhance(pane) {
    if (!pane || !pane.querySelector('.lu25-hero') || pane.querySelector('.lu27-bar')) return;
    pane.classList.add('lu27');
    // Wallet in the hero.
    const copy = pane.querySelector('.lu25-copy'); const h = H();
    if (copy && h) copy.insertAdjacentHTML('beforeend', `<div class="lu27-wal"><span><b>${fmt(h.beskar || 0)}</b><small>Beskar</small></span><span><b>${fmt((root.Player.state || {}).crystals || 0)}</b><small>Kyber</small></span><span><b>${list().length || HAS.size + 4}</b><small>Card skins</small></span></div>`);
    // Group the shelves into sections and put them in the new order.
    const kids = [...pane.children]; const hero = pane.querySelector('.lu25-hero'); const groups = []; let cur = null; const keepTop = [];
    for (const n of kids) { if (n === hero) continue; if (n.classList.contains('section-head')) { const t = (n.querySelector('h2') || n).textContent || ''; cur = { k: keyOf(t), nodes: [n] }; groups.push(cur); } else if (cur) cur.nodes.push(n); else keepTop.push(n); }
    const ORDER = ['feat', 'skin', 'intro', 'other', 'title', 'back', 'ex', 'up'];
    groups.push({ k: 'skin', nodes: [], skin: true });
    groups.sort((a, b) => ORDER.indexOf(a.k) - ORDER.indexOf(b.k));
    const tail = []; // the "Your collection" note stays at the very end
    groups.forEach((g) => { const last = g.nodes[g.nodes.length - 1]; if (last && last.classList && last.classList.contains('lu25-note') && /Your collection/.test(last.textContent)) tail.push(g.nodes.pop()); });
    const frag = document.createDocumentFragment();
    keepTop.forEach((n) => frag.appendChild(n));
    const tabs = SECS.filter(([k]) => groups.some((g) => g.k === k)).concat(groups.some((g) => g.k === 'other') ? [['other', 'More', null]] : []);
    const bar = document.createElement('div'); bar.className = 'lu27-bar';
    bar.innerHTML = `<div class="lu27-tabs" role="tablist"><button type="button" data-lu27tab="all">All</button>${tabs.map(([k, n]) => `<button type="button" data-lu27tab="${k}">${n}<i></i></button>`).join('')}<button type="button" class="wl" data-lu27tab="wish">♥ Wishlist<i></i></button></div>
      <div class="lu27-tools"><label class="lu27-s"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg><input type="text" inputmode="search" placeholder="Search the gallery…" aria-label="Search the gallery" autocomplete="off" spellcheck="false" value="${esc(view.q)}"></label>
      <div class="lu27-chips">${[['any', 'Any price'], ['beskar', 'Beskar'], ['kyber', 'Kyber'], ['new', 'Not owned'], ['owned', 'Owned']].map(([k, n]) => `<button type="button" data-lu27p="${k}" class="${view.price === k ? 'on' : ''}">${n}</button>`).join('')}</div></div>`;
    frag.appendChild(bar);
    groups.forEach((g) => { const sec = document.createElement('section'); sec.className = 'lu27-sec'; sec.dataset.k = g.k;
      if (g.skin) sec.innerHTML = '<div class="section-head"><h2 class="section-title">Card skins</h2><span class="muted">New looks for your cards · a skin never changes stats · equip one and it shows wherever your skins show</span></div><div class="lu25-grid lu27-sk" data-sk27><p class="muted">Unpacking the skins…</p></div>';
      else g.nodes.forEach((n) => sec.appendChild(n));
      frag.appendChild(sec); });
    frag.appendChild(Object.assign(document.createElement('p'), { className: 'muted lu27-empty', hidden: true, textContent: 'Nothing matches. Try another word or filter.' }));
    tail.forEach((n) => frag.appendChild(n));
    hero.after(frag);
    hearts(pane); fillSkins(pane); apply(pane);
    pane.querySelectorAll('.lu25-it:not(.lu27-ski)').forEach((it) => { if (it.dataset.lu27o !== '1' && it.dataset.lu27k) onSale.add(it.dataset.lu27k); }); refreshDots();
    const inp = bar.querySelector('input');
    const sg = document.createElement('div'); sg.className = 'lu27-sugg'; sg.hidden = true; inp.closest('.lu27-s').after(sg);
    if (root.Find27 && root.Find27.ghostify) root.Find27.ghostify(inp, () => KINDS.concat([...pane.querySelectorAll('.lu25-it')].map((it) => it.dataset.lu27n).filter(Boolean)), { list: sg });
    const suggest = () => { const q = inp.value.trim().toLowerCase(); if (!q || document.activeElement !== inp) { sg.hidden = true; return; }
      const items = [...pane.querySelectorAll('.lu27-sec .lu25-it')]; const kind = KINDS.filter((k) => k.toLowerCase().startsWith(q) || norm(k).startsWith(norm(q)));
      const hits = items.filter((it) => (it.dataset.lu27n || '').toLowerCase().includes(q)).slice(0, 5);
      const pic = (it) => { const sk = it.querySelector('[data-sk27a]'); if (sk) { const x = bySid(sk.dataset.sk27a); return x ? artOf(x) : ''; } const sw = it.querySelector('.lu25-sw'); return sw ? sw.innerHTML : ''; };
      sg.innerHTML = kind.map((k) => `<button type="button" data-lu27kind="${esc(k)}"><span class="lu27-th kind">⌕</span><span><b>All ${esc(k.toLowerCase())}</b><small>Show every one on sale</small></span></button>`).join('')
        + hits.map((it) => `<button type="button" data-lu27go="${esc(it.dataset.lu27k)}"><span class="lu27-th">${pic(it)}</span><span><b>${esc(it.dataset.lu27n)}</b><small>${esc(((it.querySelector('small') || {}).textContent || '').slice(0, 60))}</small></span></button>`).join('');
      sg.querySelectorAll('svg').forEach((v) => { try { if (v.pauseAnimations) { v.pauseAnimations(); v.setCurrentTime(1.2); } } catch (e) { /* still */ } });
      sg.hidden = !sg.innerHTML; };
    inp.addEventListener('input', suggest); inp.addEventListener('focus', suggest); inp.addEventListener('blur', () => setTimeout(() => { sg.hidden = true; }, 160));
    sg.addEventListener('mousedown', (e) => e.preventDefault());
    sg.addEventListener('click', (e) => { const kd = e.target.closest('[data-lu27kind]'); const go = e.target.closest('[data-lu27go]'); sg.hidden = true;
      if (kd) { inp.value = kd.dataset.lu27kind; view.q = inp.value; apply(pane); inp.blur(); return; }
      if (go) { const it = [...pane.querySelectorAll('.lu25-it')].find((x) => x.dataset.lu27k === go.dataset.lu27go); inp.value = go.textContent.trim().split('\n')[0]; view.q = (it && it.dataset.lu27n) || ''; inp.value = view.q; apply(pane); inp.blur(); if (it) { it.scrollIntoView({ block: 'center', behavior: 'smooth' }); it.classList.add('lu27-flash'); setTimeout(() => it.classList.remove('lu27-flash'), 1400); } } });
    let t = 0; inp.addEventListener('input', () => { view.q = inp.value; clearTimeout(t); t = setTimeout(() => apply(pane), 90); });
  }

  function tryOn(sid) {
    const x = bySid(sid); if (!x) return; const own = ownsSid(sid); const eq = st().sk27[x.id] === sid;
    const m = UI.openModal(`<div class="lu27-try"><p class="eyebrow">${esc(x.def.name)} skin${isPrem(x) ? ' · premium' : ''}</p><h2>${esc(x.n)}</h2>
      <div class="lu27-pair"><figure><div class="lu27-big">${baseArt(x.def)}</div><figcaption>Normal card</figcaption></figure><figure><div class="lu27-big sk" style="--c:${RC[x.def.rarity]}">${artOf(x)}</div><figcaption>${esc(x.n)}</figcaption></figure></div>
      <p class="muted">${esc(x.d)}</p><p class="muted small">A skin never changes a card's stats.</p>
      <div class="modal-actions"><button type="button" class="btn" data-close>Close</button>${own ? `<button type="button" class="btn btn-primary" data-sk27e="${sid}">${eq ? 'Take it off' : 'Equip'}</button>` : `<button type="button" class="btn btn-primary" data-sk27b="${sid}">Buy · ${x.cost.kyber ? fmt(x.cost.kyber) + ' Kyber' : fmt(x.cost.beskar) + ' Beskar'}</button>`}</div></div>`, { cls: 'lu27-m' });
    m.root.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) m.close(); const b = e.target.closest('[data-sk27b],[data-sk27e]'); if (b) { m.close(); act(b); } });
  }
  function redrawSkins() { document.querySelectorAll('.lu27').forEach((pane) => fillSkins(pane)); refreshDots(); }
  function act(b) {
    if (b.dataset.sk27b) { const x = bySid(b.dataset.sk27b); if (!x || ownsSid(x.sid)) return; const h = H(); const c = x.cost;
      const can = (h && (h.beskar || 0) >= (c.beskar || 0)) && ((root.Player.state.crystals || 0) >= (c.kyber || 0));
      UI.confirmBox(`Buy ${x.n}?`, `${c.kyber ? fmt(c.kyber) + ' Kyber' : fmt(c.beskar) + ' Beskar'} · a new look for ${x.def.name}.`, 'Buy').then((ok) => { if (!ok) return;
        if (!can) { toast(c.kyber ? 'Not enough Kyber.' : 'Not enough Beskar. Win HoloNet battles to earn more.'); return; }
        if (c.beskar) h.beskar -= c.beskar; if (c.kyber) root.Player.state.crystals -= c.kyber; st().own['sk27:' + x.sid] = x.id; save(); if (UI.updateWallet) UI.updateWallet();
        toast(`${x.n} is yours. Tap Equip to wear it.`); redrawSkins(); });
      return; }
    if (b.dataset.sk27e) { const x = bySid(b.dataset.sk27e); if (!x || !ownsSid(x.sid)) return; const s = st(); if (s.sk27[x.id] === x.sid) { delete s.sk27[x.id]; toast(`${x.def.name} is back to the normal card.`); } else { s.sk27[x.id] = x.sid; toast(`${x.n} is on. It shows on your ${x.def.name} card.`); } save(); redrawSkins(); }
  }
  document.addEventListener('click', (e) => {
    const p = e.target.closest('.lu27'); if (!p) return;
    const tb = e.target.closest('[data-lu27tab]'); if (tb) { view.tab = tb.dataset.lu27tab; apply(p); const b = p.querySelector('.lu27-bar'); if (b && b.getBoundingClientRect().top < 0) b.scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
    const pc = e.target.closest('[data-lu27p]:not(.lu25-it)'); if (pc && pc.tagName === 'BUTTON') { view.price = pc.dataset.lu27p; p.querySelectorAll('[data-lu27p].on').forEach((x) => { if (x.tagName === 'BUTTON') x.classList.remove('on'); }); pc.classList.add('on'); apply(p); return; }
    const w = e.target.closest('[data-lu27w]'); if (w) { e.stopPropagation(); e.preventDefault(); const s = wish(); const k = w.dataset.lu27w; const add = !s.has(k); if (add) s.add(k); else s.delete(k); setWish(s); w.classList.toggle('on', add);
      w.classList.remove('pop', 'unpop'); void w.offsetWidth; w.classList.add(add ? 'pop' : 'unpop');
      if (add && !(root.Perf && root.Perf.on)) { const b = document.createElement('span'); b.className = 'lu27-burst'; b.innerHTML = '<i></i><i></i><i></i><i></i><i></i><i></i><em></em>'; w.appendChild(b); setTimeout(() => b.remove(), 900); }
      toast(add ? 'Added to your wishlist. Luthen will let you know when it\'s on sale.' : 'Taken off your wishlist.'); apply(p); refreshDots(); return; }
    const t = e.target.closest('[data-sk27t]'); if (t) { tryOn(t.dataset.sk27t); return; }
    const b = e.target.closest('[data-sk27b],[data-sk27e]'); if (b) { act(b); return; }
    const it = e.target.closest('.lu27-ski'); if (it && !e.target.closest('button')) { const tt = it.querySelector('[data-sk27t]'); if (tt) tryOn(tt.dataset.sk27t); }
  }, true);
  // The gallery redraws itself after a purchase: put the bar and shelves back when it does.
  const watched = new WeakSet();
  function attach(pane) { enhance(pane); if (watched.has(pane)) return; watched.add(pane); new MutationObserver(() => { if (pane.isConnected && pane.querySelector('.lu25-hero') && !pane.querySelector('.lu27-bar')) enhance(pane); }).observe(pane, { childList: true }); }

  const css = document.createElement('style');
  css.textContent = `.lu27-wal{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.lu27-wal span{display:grid;padding:8px 14px;border-radius:12px;background:rgba(18,12,6,.7);border:1px solid #6a4a1a}.lu27-wal b{font:800 20px var(--font-display);color:#ffd23f}.lu27-wal small{color:#c8b08a;font-size:11.5px}
.lu27-bar{position:sticky;top:calc(var(--topbar-h,0px) + 6px);z-index:20;display:grid;gap:8px;margin:6px 0 14px;padding:10px;border-radius:16px;background:rgba(14,10,6,.94);border:1px solid #5a4018;box-shadow:0 12px 24px -16px #000}
.lu27-tabs{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}.lu27-tabs::-webkit-scrollbar{display:none}
.lu27-tabs button{flex:none;display:flex;align-items:center;gap:6px;padding:8px 14px;border-radius:999px;border:1px solid #5a4018;background:transparent;color:#e8d4a8;font:700 13px var(--font-display);cursor:pointer;white-space:nowrap}
.lu27-tabs button i{font-style:normal;font-size:10.5px;padding:1px 6px;border-radius:999px;background:#3a2a14;color:#ffd890}.lu27-tabs button i:empty{display:none}
.lu27-tabs button.on{background:linear-gradient(180deg,#ffe27a,#d8a028);border-color:#ffd23f;color:#2a1c00}.lu27-tabs button.on i{background:#2a1c00;color:#ffe27a}.lu27-tabs .wl{color:#ff8aa8;border-color:#7a2a40}.lu27-tabs .wl.on{background:linear-gradient(180deg,#ff8aa8,#d83a68);color:#fff}
.lu27-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.lu27-s{flex:1 1 220px;display:flex;align-items:center;gap:8px;height:42px;padding:0 12px;border-radius:999px;background:#0a0806;border:1px solid #5a4018}.lu27-s:focus-within{border-color:#ffd23f}
.lu27-s svg{width:18px;height:18px;flex:none;fill:none;stroke:#e8c87a;stroke-width:2.2;stroke-linecap:round}.lu27-s input{flex:1;min-width:0;height:100%;border:0;outline:0;background:transparent;color:#fff4dc;font:600 15px var(--font-body,inherit)}
.lu27-chips{display:flex;flex-wrap:wrap;gap:4px}.lu27-chips button{padding:7px 12px;border-radius:999px;border:1px solid #4a3418;background:#120c06;color:#d8c8a8;font:700 12.5px var(--font-body,inherit);cursor:pointer}.lu27-chips button.on{border-color:#ffd23f;color:#ffe28a;background:#2a1c08}
.lu27-chips [data-lu27p="kyber"]{color:#c8a8ff}.lu27-chips [data-lu27p="beskar"]{color:#b8d4e8}.lu27-chips [data-lu27p="owned"]{color:#8af0b0}
.lu27-sec[hidden],.lu27 .lu25-it[hidden]{display:none!important}
.lu27-hrt{position:absolute;top:6px;right:6px;z-index:6;width:42px;height:42px;display:grid;place-items:center;border-radius:50%;border:1px solid rgba(255,255,255,.28);background:rgba(0,0,0,.5);cursor:pointer;padding:0;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.lu27-hrt::before{content:'';position:absolute;inset:-6px;border-radius:50%}.lu27-hrt svg{position:relative;width:22px;height:22px;fill:none;stroke:#fff;stroke-width:2;transition:transform .15s}.lu27-hrt:hover svg{transform:scale(1.1)}
.lu27-hrt.on{border-color:#ff5a7a;background:rgba(60,0,16,.6)}.lu27-hrt.on svg{fill:#ff5a7a;stroke:#ff5a7a;filter:drop-shadow(0 0 4px #ff5a7a)}
.lu27-hrt.pop svg{animation:lu27beat .9s cubic-bezier(.2,.9,.3,1.4)}.lu27-hrt.unpop svg{animation:lu27un .3s ease}
@keyframes lu27beat{0%{transform:scale(.6)}20%{transform:scale(1.55)}35%{transform:scale(.95)}50%{transform:scale(1.25)}65%{transform:scale(1)}80%{transform:scale(1.12)}100%{transform:scale(1)}}@keyframes lu27un{0%{transform:scale(1)}50%{transform:scale(.7)}100%{transform:scale(1)}}
.lu27-burst{position:absolute;inset:0;pointer-events:none}.lu27-burst em{position:absolute;inset:0;border-radius:50%;border:2px solid #ff5a7a;animation:lu27ring .6s ease-out forwards}
.lu27-burst i{position:absolute;left:50%;top:50%;width:7px;height:7px;margin:-3.5px;border-radius:50%;background:#ff7a9a;animation:lu27p .75s ease-out forwards}
.lu27-burst i:nth-child(1){--x:0;--y:-30px}.lu27-burst i:nth-child(2){--x:26px;--y:-16px}.lu27-burst i:nth-child(3){--x:26px;--y:16px}.lu27-burst i:nth-child(4){--x:0;--y:30px;background:#ffd23f}.lu27-burst i:nth-child(5){--x:-26px;--y:16px}.lu27-burst i:nth-child(6){--x:-26px;--y:-16px;background:#ffd23f}
@keyframes lu27ring{from{transform:scale(.6);opacity:1}to{transform:scale(1.9);opacity:0}}@keyframes lu27p{from{transform:translate(0,0) scale(1);opacity:1}to{transform:translate(var(--x),var(--y)) scale(.3);opacity:0}}
@media (prefers-reduced-motion:reduce){.lu27-hrt.pop svg,.lu27-hrt.unpop svg,.lu27-burst{animation:none;display:none}}
.lu27 .lu26{grid-template-columns:auto minmax(0,1fr);align-items:center;justify-items:start;gap:6px 14px;padding:10px 14px}.lu27 .lu26 .lu25-sign{grid-column:1/-1;justify-self:center}
.lu27 .lu26-row{display:contents}.lu27 .lu26-t{padding:6px 14px}.lu27 .lu26-next{display:flex;flex-wrap:wrap;gap:4px 6px;align-items:center}.lu27 .lu26-next small{flex-basis:100%}.lu27 .lu26-next span{padding:3px 10px;font-size:12px}.lu27 .lu26-q{grid-column:1/-1;justify-self:center;font-size:12.5px}
.lu27-sugg{display:grid;gap:2px;padding:6px;border-radius:14px;background:#0e0a06;border:1px solid #5a4018;max-height:min(50vh,320px);overflow:auto}.lu27-sugg[hidden]{display:none}
.lu27-sugg button{display:flex;align-items:center;gap:10px;width:100%;padding:6px 8px;border:0;border-radius:10px;background:transparent;color:#fff4dc;text-align:left;cursor:pointer}.lu27-sugg button:hover{background:#2a1c08}
.lu27-sugg b{display:block;font-size:14px}.lu27-sugg small{display:block;font-size:11.5px;color:#c8b08a;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.lu27-sugg span:last-child{min-width:0}
.lu27-th{flex:none;width:44px;height:44px;border-radius:10px;overflow:hidden;background:#000;border:1px solid #6a4a1a;display:grid;place-items:center}.lu27-th>*{max-width:100%;max-height:100%;transform:scale(.9)}.lu27-th svg{display:block;width:100%;height:100%}.lu27-th.kind{font-size:20px;color:#ffd23f;background:#2a1c08}
.lu27-flash{animation:lu27fl 1.4s ease}@keyframes lu27fl{0%,60%{box-shadow:0 0 0 3px #ffd23f,0 0 24px #ffd23f}100%{box-shadow:none}}
.lu27-mine{grid-column:1/-1;display:flex;align-items:baseline;gap:10px;padding:6px 2px 0}.lu27-mine b{font:800 14px var(--font-display);color:#ffe2a8;letter-spacing:.1em}.lu27-mine small{color:#c8b08a}
.s25-luthen{position:relative}.lu27-dot{position:absolute;top:6px;right:8px;width:10px;height:10px;border-radius:50%;background:#ff3a4a;box-shadow:0 0 0 2px #0a0d14,0 0 8px #ff3a4a;animation:lu27d 1.8s ease-in-out infinite}@keyframes lu27d{50%{transform:scale(1.25)}}.perf-on .lu27-dot{animation:none}
.lu27-art{display:block;width:min(100%,170px);aspect-ratio:1;margin:0 auto;border-radius:12px;overflow:hidden;border:2px solid var(--c);background:#000;box-shadow:0 8px 20px -10px var(--c)}.lu27-art svg{display:block;width:100%;height:100%}
.lu27-ski .lu25-sw{min-height:0;padding:6px 0}.lu27-eq.on{background:linear-gradient(180deg,#5ae08a,#2a9a5a)}
.lu27-try{display:grid;gap:8px}.lu27-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.lu27-pair figure{margin:0;display:grid;gap:4px;text-align:center}.lu27-pair figcaption{font-size:12.5px;color:#9fb3cf}
.lu27-big{aspect-ratio:1;border-radius:14px;overflow:hidden;border:2px solid #3a4c6e;background:#000}.lu27-big.sk{border-color:var(--c);box-shadow:0 0 18px -4px var(--c)}.lu27-big svg{display:block;width:100%;height:100%}
.lu27-empty{text-align:center;padding:20px}
@media(max-width:600px){.lu27-bar{padding:8px;gap:6px}.lu27-chips{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}.lu27-chips::-webkit-scrollbar{display:none}.lu27-chips button{flex:none}.lu27-s{height:40px}.lu27-ski .lu27-art{width:min(100%,150px)}.lu27-tabs button{padding:7px 11px;font-size:12px}.lu27-pair{gap:8px}}`;
  document.head.appendChild(css);
  root.Lu27 = { has, owns, dots: () => { refreshDots(); scan(); }, enhance: attach, load: loadSkins, art: (sid) => { const x = bySid(sid); return x ? artOf(x) : ''; } };
})(window);

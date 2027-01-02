// Screens, shared components, modals and toasts.

(function (root) {
  const D = root.GameData;
  const Player = root.Player;
  const Art = root.Art;

  // ---------- Small helpers ----------
  const $ = (sel, scope) => (scope || document).querySelector(sel);
  const $$ = (sel, scope) => Array.from((scope || document).querySelectorAll(sel));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (n) => Math.round(n).toLocaleString('en-US');

  function el(html) {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }

  function initials(name) {
    const words = name.replace(/^(The|Darth|Count|General|Grand Moff|Grand Admiral|Emperor|Lord) /, '').replace(/[^A-Za-z0-9\- ]/g, '').split(/[\s-]+/).filter(Boolean);
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0][0] + words[words.length - 1][0]).toUpperCase();
  }

  // Currency chip: icon + amount.
  function cur(key, amount, cls) {
    return `<span class="cur cur-${key} ${cls || ''}" title="${D.CURRENCIES[key].name}">${Art.ICONS[key]}<b>${fmt(amount)}</b></span>`;
  }
  function costLabel(cost) {
    const key = cost.aurodium ? 'aurodium' : cost.crystals ? 'crystals' : 'credits';
    return cur(key, cost[key]);
  }

  // Cover art with the name plate along the bottom and initials in the corner.
  function portrait(def, opts = {}) {
    // Your own cards can wear a skin (js/skins26.js); everyone else's keep their default art.
    // Someone else's card (profiles, arena, duels) shows the skin they shared, unless your own "Show skins" is off.
    const sk = root.Skins26 ? (opts.skin ? root.Skins26.art(def) : opts.skinCode ? root.Skins26.artT(def, opts.skinCode) : null) : null;
    return `<div class="portrait ${def.kind} ${def.faction} ${def.boss ? 'is-boss' : ''}${sk ? ' sk26' : ''}">
      ${sk || Art.unitArt(def)}${sk ? root.Skins26.brush : ''}
      <span class="monogram" title="${def.faction === 'light' ? 'Light Side' : 'Dark Side'}">${initials(def.name)}</span>
      ${opts.plate === false ? '' : `<span class="nameplate"><i title="${def.role}">${D.ROLE_ICONS[def.role]}</i>${esc(def.name)}</span>`}
    </div>`;
  }

  function stars(n) {
    let s = '';
    for (let i = 1; i <= D.MAX_STARS; i++) s += i <= n ? '★' : '<span class="off">★</span>';
    return `<span class="stars" aria-label="${n} stars">${s}</span>`;
  }

  // Exclusive cards stay a mystery until their guardian falls.
  function mysteryCard(def, opts = {}) {
    const tag = opts.tag || 'button';
    return `<${tag} class="ucard mystery ${def.faction === 'dark' ? 'dark' : 'light'}" data-id="${def.id}" ${tag === 'button' ? 'type="button" aria-label="Undiscovered card"' : ''}>
      <div class="portrait mystery-art"><svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="#06040e"/><circle cx="50" cy="46" r="30" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="3 4"/><text x="50" y="60" text-anchor="middle" font-size="44" font-weight="800" fill="currentColor" font-family="Oxanium, sans-serif">?</text></svg><span class="nameplate">???</span></div>
      <div class="ucard-body">
        <div class="ucard-meta"><span class="rar">Undiscovered</span><span>${def.kind === 'ship' ? 'Ship' : 'Hero'}</span></div>
      </div>
    </${tag}>`;
  }

  function unitCard(def, opts = {}) {
    // A reveal (crate, Black Market, puck) always shows the card itself in full colour, owned yet or not.
    if (def.exclusive && !opts.owned && !Player.owns(def.id)) return mysteryCard(def, opts);
    const owned = opts.owned != null ? opts.owned : Player.owns(def.id);
    const u = owned ? Player.unit(def.id) : null;
    const level = opts.level || (u ? u.level : 1);
    const starCount = opts.stars || (u ? u.stars : 1);
    let shard = '';
    if (u && !opts.hideShards && u.stars < D.MAX_STARS) {
      const need = D.STAR_COSTS[u.stars - 1];
      const pct = Math.min(100, (u.shards / need) * 100);
      shard = `<div class="shardbar ${u.shards >= need ? 'ready' : ''}" title="${u.shards}/${need} shards"><i style="width:${pct}%"></i></div>`;
    }
    const tag = opts.tag || 'button';
    // 2.5 holo foil (js/holo25.js), on your own cards only.
    const foil = owned && !opts.level && root.HoloCard ? root.HoloCard : null;
    // Someone else's holo card (profiles): the frame letter they shared.
    const hT = !foil && opts.holoCode && root.HoloCard && root.HoloCard.clsT ? opts.holoCode : '';
    return `<${tag} class="ucard rarity-${def.rarity} ${owned ? '' : 'locked'} ${opts.selected ? 'selected' : ''} ${opts.holo ? 'holo' : ''} ${u && u.elite && !opts.level ? 'elite' : ''}${foil ? foil.cls(def.id) : ''}${hT ? root.HoloCard.clsT(hT) : ''}" data-id="${def.id}" ${tag === 'button' ? `type="button" aria-label="${esc(def.name)}"` : ''}>
      ${opts.badge ? `<span class="sel-badge">${opts.badge}</span>` : ''}
      ${portrait(def, { skin: owned && !opts.level, skinCode: opts.level ? opts.skinCode : '' })}${foil ? foil.fx(def.id) : ''}${hT ? root.HoloCard.fxT(hT) : ''}
      <div class="ucard-body">
        <div class="ucard-meta"><span class="rar">${D.RARITIES[def.rarity].label}${u && u.elite && !opts.level ? ' <b class="elite-tag">Elite</b>' : ''}</span><span>${owned ? 'Lv ' + level : 'Locked'}</span></div>
        ${owned ? stars(starCount) : '<span class="muted" style="font-size:12px">Find in the Black Market</span>'}
        ${owned ? `<div class="ucard-meta"><span class="power">⚡ ${fmt(D.power(def, level, starCount, u && u.elite && !opts.level))}</span><span>${def.kind === 'ship' ? 'Ship' : 'Hero'}</span></div>` : ''}
        ${opts.traits ? `<div class="trait-icons">${D.traitsOf(def.id).filter((t) => D.TRAIT_INFO[t]).map((t) => `<span title="${D.TRAIT_INFO[t].label}">${D.TRAIT_INFO[t].icon}</span>`).join('')}</div>` : ''}
        ${shard}
      </div>
    </${tag}>`;
  }

  function miniPortrait(def) {
    return `<span class="mini ${def.boss ? 'boss-mini' : ''}" title="${esc(def.name)}">${portrait(def, { plate: false })}</span>`;
  }

  // ---------- Toasts and modals ----------
  // Never let toasts pile up: the same message refreshes in place and at
  // most two are on screen at once.
  // opts.onTap: the note becomes a button (e.g. tap a message to reply),
  // shown a little longer with a hint (opts.tap) underneath.
  function toast(text, opts = {}) {
    const rootEl = $('#toast-root');
    const same = [...rootEl.children].find((n) => n.dataset.text === text);
    if (same) same.remove();
    while (rootEl.children.length >= 2) rootEl.firstElementChild.remove();
    const t = el(opts.onTap ? `<button type="button" class="toast tap">${esc(text)}<small>${esc(opts.tap || 'Tap to open')}</small></button>` : `<div class="toast">${esc(text)}</div>`);
    t.dataset.text = text;
    if (opts.onTap) t.addEventListener('click', () => { t.remove(); opts.onTap(); });
    rootEl.appendChild(t);
    setTimeout(() => t.remove(), opts.ms || (opts.onTap ? 6000 : 2700));
  }

  // Window flags for the stylesheet (cheaper than page-wide :has() rules): which window is on top,
  // which sit underneath, and whether a Cosmetics or shop window is open. Kept in step by watching #modal-root,
  // so a window removed any way at all clears its flags.
  let flagsOn = false;
  const syncFlags = () => {
    const mr = document.getElementById('modal-root'); if (!mr) return;
    const bds = [...mr.children].filter((n) => n.classList && n.classList.contains('modal-backdrop'));
    let c25 = false;
    bds.forEach((b, i) => { const isC = !!b.querySelector('.c25'); if (isC) c25 = true; b.classList.toggle('bd-c25', isC); b.classList.toggle('bd-log', !!b.querySelector('.update-modal')); b.classList.toggle('bd-under', i < bds.length - 1); });
    document.body.classList.toggle('c25-open', c25);
  };
  const watchFlags = () => { if (flagsOn) return; const mr = document.getElementById('modal-root'); if (!mr) return; flagsOn = true; new MutationObserver(syncFlags).observe(mr, { childList: true }); };
  function openModal(html, opts = {}) {
    watchFlags();
    const backdrop = el(`<div class="modal-backdrop"><div class="modal ${opts.cls || ''} ${opts.small ? 'small' : ''}" role="dialog" aria-modal="true">${html}</div></div>`);
    const close = () => {
      backdrop.remove(); syncFlags();
      document.removeEventListener('keydown', onKey);
      if (opts.onClose) opts.onClose();
    };
    const onKey = (e) => {
      if (e.key === 'Escape' && opts.dismissable !== false) close();
      if (opts.onKey) opts.onKey(e);
    };
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop && opts.dismissable !== false) close();
    });
    document.addEventListener('keydown', onKey);
    // No pop-up is ever a trap: one that can be closed but has no Close, Cancel or ✕ of its own gets a ✕ pinned at the top.
    // Checked a moment after opening, because some pop-ups fill in their content after they open.
    if (opts.dismissable !== false) {
      const md = backdrop.querySelector('.modal');
      const hasClose = () => md.querySelector('[data-close],[data-x="close"],[data-x="cancel"],[data-x="no"],.hn-x') || [...md.querySelectorAll('button:not(.modal-x)')].some((b) => /^(✕|×|x|close|cancel|done|got it|not now|back|no thanks|later|maybe later|ok)$/i.test(b.textContent.trim()) || /^close$/i.test(b.getAttribute('aria-label') || ''));
      setTimeout(() => {
        if (!backdrop.isConnected || hasClose() || md.querySelector('.modal-x')) return;
        md.insertAdjacentHTML('afterbegin', '<button type="button" class="modal-x" aria-label="Close">✕</button>'); md.firstElementChild.addEventListener('click', close);
        // If the pop-up later draws its own Close, the extra ✕ goes away.
        const mo = new MutationObserver(() => { if (!backdrop.isConnected) { mo.disconnect(); return; } if (hasClose()) { const x = md.querySelector('.modal-x'); if (x) x.remove(); mo.disconnect(); } });
        mo.observe(md, { childList: true, subtree: true });
      }, 120);
    }
    $('#modal-root').appendChild(backdrop);
    syncFlags();
    const first = backdrop.querySelector('[data-autofocus]') || backdrop.querySelector('button:not(.modal-x)');
    if (first) requestAnimationFrame(() => { if (first.isConnected) first.focus({ preventScroll: true }); });
    return { root: backdrop, close };
  }

  // In-page confirm: the artifact viewer blocks window.confirm.
  // Wiping a save can't be undone, so it takes more than one tap: type RESET,
  // and the button stays locked until you do.
  function confirmReset() {
    return new Promise((resolve) => {
      let answered = false;
      const m = openModal(`
        <h2>Reset all progress?</h2>
        <p class="muted">All your cards, upgrades, currencies, badges and campaign progress will be wiped for good, and the game starts over from the tutorial. <b>This can't be undone.</b></p>
        <label class="reset-lbl"><span>Type <b>RESET</b> to confirm</span><input class="reset-in" data-reset-in autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="5"></label>
        <div class="modal-actions">
          <button class="btn btn-primary" type="button" data-a="no">Keep my progress</button>
          <button class="btn btn-danger" type="button" data-a="yes" disabled>Wipe everything</button>
        </div>`, { small: true, onClose: () => { if (!answered) resolve(false); } });
      const yes = m.root.querySelector('[data-a="yes"]');
      m.root.addEventListener('input', (e) => { if (e.target.matches('[data-reset-in]')) yes.disabled = e.target.value.trim().toUpperCase() !== 'RESET'; });
      m.root.addEventListener('click', (e) => {
        const a = e.target.closest('[data-a]');
        if (!a || a.disabled) return;
        answered = true;
        m.close();
        resolve(a.dataset.a === 'yes');
      });
    });
  }

  function confirmBox(title, body, okLabel) {
    return new Promise((resolve) => {
      let answered = false;
      const m = openModal(`
        <h2>${esc(title)}</h2>
        <p class="muted">${esc(body)}</p>
        <div class="modal-actions">
          <button class="btn" type="button" data-a="no">Cancel</button>
          <button class="btn btn-primary" type="button" data-a="yes">${esc(okLabel || 'Confirm')}</button>
        </div>`, { small: true, onClose: () => { if (!answered) resolve(false); } });
      m.root.addEventListener('click', (e) => {
        const a = e.target.closest('[data-a]');
        if (!a) return;
        answered = true;
        m.close();
        resolve(a.dataset.a === 'yes');
      });
    });
  }

  // ---------- Wallet ----------
  const lastWallet = {};
  // Currency chips roll up (or down) to the new amount.
  // Phones: big balances shorten (1.23M, 45.6K) so the wallet and the
  // settings gear always fit in the top bar. The full amount is in the tooltip.
  // The screen width and scroll position are remembered, not asked for: asking makes the browser lay the whole new screen out twice.
  const narrow = window.matchMedia ? window.matchMedia('(max-width: 520px), (max-width: 900px) and (orientation: portrait)') : null;
  let isNarrow = narrow ? narrow.matches : window.innerWidth <= 520;
  if (narrow && narrow.addEventListener) narrow.addEventListener('change', (e) => { isNarrow = e.matches; updateWallet(); });
  else window.addEventListener('resize', () => { isNarrow = window.innerWidth <= 520; });
  let atTop = true;
  window.addEventListener('scroll', () => { atTop = window.scrollY < 1; }, { passive: true });
  function walletFmt(n) {
    if (!isNarrow || n < 10000) return fmt(n);
    const short = (v, d) => String(Number(v.toFixed(d)));
    if (n >= 1e6) return short(n / 1e6, n < 1e7 ? 2 : 1) + 'M';
    return short(n / 1e3, n < 1e5 ? 1 : 0) + 'K';
  }

  function countUp(node, from, to) {
    const t0 = performance.now();
    const dur = Math.min(900, 300 + Math.abs(to - from) * 0.4);
    const id = String(t0);
    node.dataset.counting = id;
    const step = (now) => {
      if (node.dataset.counting !== id) return;
      const k = Math.max(0, Math.min(1, (now - t0) / dur));
      const e = 1 - Math.pow(1 - k, 3);
      node.textContent = walletFmt(Math.round(from + (to - from) * e));
      if (k < 1) requestAnimationFrame(step);
      else delete node.dataset.counting;
    };
    requestAnimationFrame(step);
  }

  function updateWallet() {
    const s = Player.state;
    const lv = $('#acct-level');
    if (lv) {
      const a = s.account;
      lv.textContent = a.level;
      const need = D.xpToNext(a.level);
      $('#acct-bar').style.width = a.level >= D.MAX_ACCOUNT_LEVEL ? '100%' : `${Math.min(100, (a.xp / need) * 100)}%`;
      lv.closest('.account').title = `Account level ${a.level} · ${a.xp}/${need} XP · ${Player.slots()} squad slots`;
      if (a.level >= D.MAX_ACCOUNT_LEVEL && !document.body.classList.contains('in-battle')) celebrateFeat('grinder');
    }
    for (const key of ['credits', 'crystals', 'aurodium']) {
      const node = $('#' + key);
      if (!node) continue;
      if (lastWallet[key] != null && lastWallet[key] !== s[key]) countUp(node, lastWallet[key], s[key]);
      else if (!node.dataset.counting) node.textContent = walletFmt(s[key]);
      const chipEl = node.closest('.currency');
      chipEl.title = `${chipEl.title.split(':')[0]}: ${fmt(s[key])}`;
      if (lastWallet[key] != null && lastWallet[key] !== s[key]) {
        const chip = node.closest('.currency');
        chip.classList.remove('bump');
        void chip.offsetWidth;
        chip.classList.add('bump');
      }
      lastWallet[key] = s[key];
    }
  }

  // ---------- Router ----------
  const App = {
    current: null,
    params: {},
    ui: { collectionKind: 'all', collectionFaction: 'all', collectionSort: 'strong', campaignKind: 'character', betIndex: 0 },

    go(screen, params, opts = {}) {
      // Safety net: "in battle" with no battle on screen means a battle failed
      // to start or finish; let the player leave instead of being stuck.
      if (App.battleActive && screen !== 'battle') {
        const B = root.BattleUI;
        if (B && B.battle && !B.ended && document.querySelector('#screen .battle')) return;
        App.battleActive = false;
        document.body.classList.remove('in-battle');
        $$('.hyperspace, .boss-intro').forEach((n) => n.parentNode && n.parentNode.removeChild(n));
      }
      App.current = screen;
      App.params = params || {};
      $$('.main-nav button').forEach((b) => {
        const active = b.dataset.nav === screen || (b.dataset.nav === 'home' && ['squad', 'campaign', 'battle'].includes(screen));
        b.classList.toggle('active', active);
      });
      const container = $('#screen');
      container.innerHTML = '';
      try {
        container.appendChild(Screens[screen](App.params));
      } catch (e) {
        // A screen that fails to draw never leaves the player on a blank page.
        try { console.error('[screen]', screen, e); localStorage.setItem('swcg-last-screen-err', new Date().toISOString() + ' ' + screen + ' ' + String((e && (e.stack || e.message)) || e).slice(0, 900)); } catch (x) { /* storage blocked */ }
        container.innerHTML = '';
        const box = document.createElement('section');
        box.className = 'view';
        box.style.cssText = 'display:grid;gap:12px;place-items:center;text-align:center;padding:48px 16px';
        box.innerHTML = `<h2>Something went wrong loading this screen.</h2><p class="muted">${esc(String((e && e.message) || e).slice(0, 90))}</p><button type="button" class="btn btn-primary" data-reload>Reload the game</button>`;
        box.querySelector('[data-reload]').onclick = () => location.reload();
        container.appendChild(box);
      }
      updateWallet();
      // Slide the console's saber under the active tab.
      const navEl = $('.main-nav');
      const ti = ['home', 'collection', 'market'].indexOf(['squad', 'campaign', 'battle', 'secret'].includes(screen) ? 'home' : screen);
      if (navEl && ti >= 0) { navEl.style.setProperty('--ti', ti); navEl.dataset.tab = ti; }
      const mk = $('.main-nav [data-nav="market"]');
      if (mk) mk.classList.toggle('has-dot', !Player.dailyStatus().claimed);
      if (!opts.keepScroll && !atTop) window.scrollTo({ top: 0 });
      if (root.Sound && screen !== 'battle') root.Sound.music('menu');
      // Back out of the battle flow: a level-up from those battles plays now.
      if (screen !== 'battle' && screen !== 'squad' && root.BattleUI && root.BattleUI.flushRankUp) root.BattleUI.flushRankUp();
    },

    // Re-render in place: shop buys, gambling and toggles keep your scroll position.
    refresh() {
      const y = window.scrollY;
      App.go(App.current, App.params, { keepScroll: true });
      window.scrollTo({ top: y });
    },
  };

  // ---------- Screens ----------
  const Screens = {};

  // ---------- The Galaxy hub ----------
  // One screen for every fight: Ground, Fleet, Bosses and the Endless Tower
  // live on the same animated map. Tapping a world plays its arrival
  // cinematic, then drops down a datapad of stages.
  const HUB_MODES = [
    { id: 'character', icon: '⚔', label: 'Ground' },
    { id: 'ship', icon: '✈', label: 'Fleet' },
    { id: 'boss', icon: '☠', label: 'Bosses' },
    { id: 'tower', icon: '♜', label: 'Tower' },
  ];

  function planetCounts(p, mode) {
    const cleared = Player.planetCleared(p.id);
    if (mode === 'character' || mode === 'ship') {
      const idx = p.stages.map((s, i) => (s.kind === mode ? i : -1)).filter((i) => i >= 0);
      return { done: idx.filter((i) => i < cleared).length, total: idx.length };
    }
    return { done: cleared, total: p.stages.length };
  }

  function planetBosses(p) {
    return D.BOSS_ENCOUNTERS.filter((b) => b.unlock === p.id);
  }

  function mapLabel(p, mode) {
    const unlocked = Player.planetUnlocked(p.id);
    if (!unlocked) return '🔒';
    if (mode === 'boss') {
      const bs = planetBosses(p);
      if (!bs.length) return 'Finale boss';
      // Beaten bosses in green, ones still to beat in amber; the check at the end only when every one is down.
      const won = (b) => !!Player.state.bosses[b.id];
      const all = bs.every(won);
      return `☠ ${bs.map((b) => `<b class="${won(b) ? 'mb-won' : 'mb-todo'}">${esc(D.UNIT_MAP[b.id].name)}</b>`).join(', ')}${all ? ' <b class="mb-all">✓</b>' : ''}`;
    }
    const c = planetCounts(p, 'all');
    const k = mode === 'character' || mode === 'ship' ? planetCounts(p, mode) : null;
    return `${c.done}/${c.total} stages${k ? ` · ${mode === 'ship' ? '✈' : '⚔'} ${k.done}/${k.total}` : ''}`;
  }

  // Where each world sits on the galaxy map, in route order: a winding
  // hyperspace route placed by hand so it reads like a real star chart, not a
  // grid. Wide screens wander left to right across the whole map; tall phone
  // screens wind from the bottom to the top. Each world keeps clear space
  // around it and its name, and the corners stay free for the title, the
  // battle modes, the Continue button and the progress card.
  const ROUTE_WIDE = {
    tatooine: [8, 72], hoth: [15, 46], dagobah: [25, 64], bespin: [31, 34], endor: [42, 54], scarif: [50, 77],
    coruscant: [58, 50], geonosis: [65, 27], mustafar: [75, 44], exegol: [84, 25], coruscant_siege: [90, 57],
  };
  const ROUTE_TALL = {
    tatooine: [26, 80], hoth: [60, 75], dagobah: [79, 67], bespin: [46, 61], endor: [20, 54], scarif: [50, 48],
    coruscant: [79, 42], geonosis: [52, 36], mustafar: [22, 30], exegol: [52, 24], coruscant_siege: [77, 17],
  };
  const MapLayout = root.MapLayout = {
    tall: () => !!(root.matchMedia && root.matchMedia('(max-width: 760px) and (orientation: portrait)').matches),
    at(p, tall) {
      const hand = (tall ? ROUTE_TALL : ROUTE_WIDE)[p.id];
      if (hand) return { x: hand[0], y: hand[1] };
      // A world without a hand-placed spot falls back to its old map position.
      return { x: p.map.x, y: p.map.y };
    },
  };

  Screens.home = function () {
    const s = Player.state;
    const owned = Object.keys(s.units).length;
    const liberated = D.PLANETS.filter((p) => Player.planetComplete(p.id)).length;
    const bossesBeaten = Object.keys(s.bosses).length;
    const current = Player.currentPlanet();
    const mode = App.ui.hubMode || 'character';
    const totalStages = D.PLANETS.reduce((a, p) => a + p.stages.length, 0);
    const t = s.tower;

    const towerPanel = () => {
      const enc = Player.encounter({ type: 'tower' });
      const r = D.towerRewards(enc.floor);
      const cp = D.towerCheckpoint(enc.floor);
      const tiers = Array.from({ length: 7 }, (_, i) => enc.floor + 3 - i).filter((f) => f >= 1);
      return `<div class="tower-panel">
        <div class="tower-shaft">${tiers.map((f) => `<span class="tower-tier ${f === enc.floor ? 'now' : f < enc.floor ? 'below' : ''} ${f % D.TOWER.bossEvery === 0 ? 'boss' : ''}">${f % D.TOWER.bossEvery === 0 ? '☠ ' : ''}${f}</span>`).join('')}</div>
        <div class="tower-info">
          <p class="eyebrow">Endless Tower · Checkpoint ${cp}</p>
          <h2>Floor ${enc.floor}</h2>
          <p class="tower-name">${esc(enc.name)} · ${enc.kind === 'ship' ? '✈ Fleet' : '⚔ Ground'} · ${esc(D.PLANET_MAP[enc.planet].name)}</p>
          <div class="mini-row">${enc.enemies.map((id) => miniPortrait(D.UNIT_MAP[id])).join('')}</div>
          <p class="muted small">Enemy Lv ${enc.level} · ${enc.stars}★ · Best floor ${t.best || 0}</p>
          <div class="tower-rewards">${cur('credits', r.credits)}${r.crystals ? cur('crystals', r.crystals) : ''}${r.aurodium && enc.floor > (t.best || 0) ? cur('aurodium', r.aurodium) : ''}<span class="muted small">+ luck spin & XP</span></div>
          <button class="btn btn-primary" type="button" data-tower-go>Enter floor ${enc.floor}</button>
          <p class="muted small">Random worlds, random squads, a boss every ${D.TOWER.bossEvery} floors. Lose and you drop back to the last checkpoint.</p>
        </div>
      </div>`;
    };

    const v = el(`<section class="view hub">
      <div class="home-galaxy galaxy-map mode-${mode}" data-home-map>
        <canvas data-map-canvas></canvas>
        <div class="hg-actors" data-actors data-mode="${mode}" aria-hidden="true"></div>
        ${D.PLANETS.map((p) => {
          const unlocked = Player.planetUnlocked(p.id);
          const dim = mode === 'boss' && !planetBosses(p).length && !Player.planetComplete(p.id);
          const L = MapLayout.at(p, false); const T = MapLayout.at(p, true);
          return `<button class="map-planet ${unlocked ? '' : 'locked'} ${dim ? 'dim' : ''} ${p.id === current.id ? 'selected' : ''} ${Player.planetComplete(p.id) ? 'done' : ''}" type="button" data-planet="${p.id}" style="--lx:${L.x}%;--ly:${L.y}%;--tx:${T.x}%;--ty:${T.y}%;--pc:${p.color || '#ffd23f'}" ${unlocked ? '' : 'disabled'} aria-label="${esc(p.name)}">
            <span class="map-label">${esc(p.name)}<small>${mode === 'boss' ? mapLabel(p, mode) : esc(mapLabel(p, mode))}</small></span>
          </button>`;
        }).join('')}
        <div class="hg-title">
          <p class="eyebrow">A long time ago, in a galaxy far, far away…</p>
          <h1>Command <em>the galaxy.</em></h1>
        </div>
        <div class="hub-modes seg" role="tablist" aria-label="Battle mode">
          ${HUB_MODES.map((m) => `<button type="button" role="tab" data-mode="${m.id}" class="${mode === m.id ? 'active' : ''}" aria-selected="${mode === m.id}"><span>${m.icon}</span> ${m.label}</button>`).join('')}
        </div>
        ${mode === 'tower' ? towerPanel() : ''}
        <div class="hg-progress"><b>${liberated}/${D.PLANETS.length}</b> worlds liberated<i style="--p:${(Player.totalCleared() / totalStages) * 100}%"></i><small>${Player.totalCleared()}/${totalStages} stages · ${bossesBeaten}/${D.BOSS_ENCOUNTERS.length} bosses</small></div>
        <div class="hg-actions">
          ${mode === 'tower' ? '' : `<button class="btn btn-primary" type="button" data-planet="${current.id}">Continue on ${esc(current.name)}</button>`}
        </div>
      </div>
    </section>`);

    requestAnimationFrame(() => {
      const mc = $('[data-map-canvas]', v);
      // The newest world you have reached sets the map's backdrop.
      const frontier = [...D.PLANETS].reverse().find((p) => Player.planetUnlocked(p.id)) || D.PLANETS[0];
      const g27 = mc && root.Galaxy27 && root.Galaxy27.on();
      if (g27) { mc.remove(); $('[data-actors]', v).remove(); root.Galaxy27.mount($('[data-home-map]', v), { planets: D.PLANETS, unlocked: (id) => Player.planetUnlocked(id), cleared: (id) => Player.planetCleared(id), current: current.id, frontier: frontier.id }); }
      if (mc && !g27) new root.GalaxyMap(mc, D.PLANETS, () => ({
        unlocked: (id) => Player.planetUnlocked(id),
        cleared: (id) => Player.planetCleared(id),
        current: current.id,
        frontier: frontier.id,
      }));
      // First time a new backdrop shows: a short "new sector" banner.
      let seen = null;
      try { seen = localStorage.getItem('swcg-map-sector'); } catch (e) { seen = null; }
      if (seen !== frontier.id) {
        try { localStorage.setItem('swcg-map-sector', frontier.id); } catch (e) { /* storage unavailable */ }
        if (seen && motionOK()) {
          const host = $('[data-home-map]', v);
          const ban = el(`<div class="sector-banner" style="--pc:${frontier.color || '#ffd23f'}"><span>New sector reached</span><b>${esc(frontier.name)}</b></div>`);
          host.appendChild(ban);
          if (root.Sound) root.Sound.play('whoosh');
          setTimeout(() => ban.remove(), 3600);
        }
      }
      if (!g27) homeActors($('[data-actors]', v));
      // Arriving from a result screen ("Travel to…"): open that world straight away.
      if (App.ui.openPlanet) {
        const id = App.ui.openPlanet;
        App.ui.openPlanet = null;
        const btn = $(`.map-planet[data-planet="${id}"]`, v);
        if (btn && !btn.disabled) openPlanet(id, btn, mode);
      }
    });
    v.addEventListener('click', async (e) => {
      const m = e.target.closest('[data-mode]');
      if (m) {
        App.ui.hubMode = m.dataset.mode;
        return App.refresh();
      }
      if (e.target.closest('[data-tower-go]')) return App.go('squad', { type: 'tower' });
      const pl = e.target.closest('[data-planet]');
      if (pl && !pl.disabled) {
        const btn = $(`.map-planet[data-planet="${pl.dataset.planet}"]`, v);
        return openPlanet(pl.dataset.planet, btn, mode === 'tower' ? 'character' : mode);
      }
    });
    return v;
  };

  // Old routes land on the hub.
  Screens.campaign = function (params) {
    App.current = 'home';
    if (App.ui.planet && params && params.open) App.ui.openPlanet = App.ui.planet;
    return Screens.home(params);
  };

  // ---------- Planet arrival cinematic ----------
  const PLANET_FX = { desert: 'embers', snow: 'warp', swamp: 'mist', clouds: 'rays', forest: 'leaves', beach: 'orbs', city: 'scan', canyon: 'embers', lava: 'embers', storm: 'lightning', siege: 'blasts' };

  function openPlanet(id, btn, mode) {
    const p = D.PLANET_MAP[id];
    if (btn) {
      btn.classList.remove('lit');
      void btn.offsetWidth;
      btn.classList.add('lit');
    }
    if (!motionOK()) return planetDropdown(p, mode);
    const from = btn ? btn.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    const c = planetCounts(p, 'all');
    const color = p.color || '#ffd23f';
    const node = el(`<div class="planet-cine" style="--pc:${color}" role="status">
      <canvas class="pc-env"></canvas>
      <canvas class="pc-fx"></canvas>
      <div class="pc-vignette"></div>
      <canvas class="pc-planet"></canvas>
      <div class="pc-band"><div class="syn-sheen"></div></div>
      <div class="pc-sabers"><i></i><i></i><b></b></div>
      <div class="pc-text">
        <span class="pc-kicker">${esc(p.region)} · Planet ${D.PLANETS.indexOf(p) + 1} of ${D.PLANETS.length}</span>
        <b class="pc-name">${esc(p.name)}</b>
        <span class="pc-sub">${c.done}/${c.total} stages complete · ${esc(p.terrain.name)}</span>
      </div>
      <span class="pc-skip">Tap to skip</span>
    </div>`);
    document.body.appendChild(node);
    // Living backdrop: the planet's own battlefield, plus a themed overlay.
    let env = null;
    try { env = new root.Env($('.pc-env', node), p.id, 'ground'); } catch (err) { env = null; }
    bannerFx($('.pc-fx', node), PLANET_FX[p.env] || 'rays', color);
    // The planet flies from the map to centre stage and keeps spinning.
    const pc = $('.pc-planet', node);
    const size = Math.min(innerWidth, innerHeight) * 0.5;
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    pc.width = pc.height = size * dpr;
    pc.style.width = pc.style.height = size + 'px';
    const ctx = pc.getContext('2d');
    ctx.scale(dpr, dpr);
    const born = performance.now();
    const spin = () => {
      if (!node.isConnected) return;
      const t1 = performance.now();
      ctx.clearRect(0, 0, size, size);
      root.drawPlanetSphere(ctx, size / 2, size / 2, size * 0.36, p.id, (t1 - born) / 1000 * 3, { halo: 0.55 });
      // It turns about 16 times a second, and holds still on a device that needs its time for something else.
      if (performance.now() - t1 < 9) setTimeout(spin, 60);
    };
    spin();
    const fx0 = from.left + from.width / 2 - innerWidth / 2;
    const fy0 = from.top + from.height / 2 - innerHeight / 2;
    pc.animate([
      { transform: `translate(calc(-50% + ${fx0}px), calc(-50% + ${fy0}px)) scale(.12)`, opacity: 0.8 },
      { transform: 'translate(-50%, -50%) scale(1.1)', opacity: 1, offset: 0.35 },
      { transform: 'translate(-50%, -50%) scale(1)', opacity: 1, offset: 0.8 },
      { transform: 'translate(-50%, -62%) scale(.55)', opacity: 0 },
    ], { duration: 2500, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' });
    // Three slow frames in a row: the backdrop and the sparks hold still and the title keeps moving.
    let was = performance.now(); let heavy = 0;
    const feel = (n) => { if (done || !node.isConnected) return; if (n - was > 45) heavy += 1; else if (heavy) heavy -= 1; was = n; if (heavy > 2) { node.classList.add('lean'); if (env) env.stop(); $('.pc-fx', node).dataset.rest = '1'; return; } requestAnimationFrame(feel); };
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      node.classList.add('out');
      if (env) env.stop();
      setTimeout(() => node.remove(), 380);
      planetDropdown(p, mode);
    };
    requestAnimationFrame(feel);
    node.addEventListener('click', finish);
    setTimeout(finish, 2500);
  }

  // ---------- Stage datapad (drop-down) ----------
  function planetDropdown(p, mode) {
    $$('.planet-drop-wrap').forEach((n) => n.remove());
    let filter = mode === 'character' || mode === 'ship' || mode === 'boss' ? mode : 'all';
    const cleared = Player.planetCleared(p.id);
    const c = planetCounts(p, 'all');
    const bosses = planetBosses(p);
    const wrap = el(`<div class="planet-drop-wrap" style="--pc:${p.color || '#ffd23f'}">
      <div class="planet-drop" role="dialog" aria-label="${esc(p.name)} stages">
        <span class="pd-corner tl"></span><span class="pd-corner tr"></span><span class="pd-corner bl"></span><span class="pd-corner br"></span>
        <div class="pd-head">
          <canvas class="pd-sphere"></canvas>
          <div class="pd-title">
            <p class="eyebrow">${esc(p.region)} · ${c.done}/${c.total} complete${Player.liberated ? (Player.liberated(p.id) ? ' · <b class="pd-lib">✓ Liberated</b>' : ' · beat the main boss to liberate it') : ''}</p>
            <h2>${esc(p.name)}</h2>
            <div class="banner-progress"><i style="width:${(c.done / c.total) * 100}%"></i></div>
          </div>
          <button class="icon-btn pd-close" type="button" data-close aria-label="Close">×</button>
        </div>
        <p class="pd-blurb muted">${esc(p.blurb)}</p>
        <div class="pd-rules">
          <span class="pd-rule">◉ <b>${esc(p.terrain.name)}</b> ${esc(p.terrain.desc)}</span>
          <span class="pd-rule hazard">⚠ <b>${esc(p.hazard.name)}</b> ${esc(p.hazard.desc)}</span>
        </div>
        <div class="seg pd-filter" role="tablist">
          ${[['all', 'All'], ['character', '⚔ Ground'], ['ship', '✈ Fleet'], ['boss', '☠ Boss']].map(([k, l]) => `<button type="button" data-filter="${k}">${l}</button>`).join('')}
        </div>
        <div class="pd-list" data-list></div>
      </div>
    </div>`);
    const renderList = () => {
      $$('[data-filter]', wrap).forEach((b) => b.classList.toggle('active', b.dataset.filter === filter));
      const rows = p.stages.map((stg, i) => ({ stg, i })).filter(({ stg, i }) => {
        if (filter === 'boss') return i === p.stages.length - 1;
        // The stage you're up to always shows, whatever the filter.
        return filter === 'all' || stg.kind === filter || i === cleared;
      }).map(({ stg, i }, k) => {
        const state = i < cleared ? 'cleared' : i === cleared ? 'current' : 'locked';
        const r = D.stageRewards(p.id, i);
        const enc = Player.encounter({ type: 'stage', planet: p.id, stage: i });
        const enemyPower = enc.enemies.reduce((a, id) => a + D.power(D.UNIT_MAP[id], stg.level, enc.stars), 0);
        const finale = i === p.stages.length - 1;
        return `<button class="pd-stage ${state} ${finale ? 'finale' : ''}" type="button" data-stage="${i}" ${state === 'locked' ? 'disabled' : ''} style="--k:${k}">
          <span class="stage-num">${state === 'cleared' ? '✓' : finale ? '☠' : i + 1}</span>
          <span class="pd-stage-body">
            <b><span class="kind-badge ${stg.kind}">${stg.kind === 'ship' ? '✈ Fleet' : '⚔ Ground'}</span> ${esc(stg.name)}${finale ? ` <span class="tag">${root.Update24 && root.Update24.on() ? 'Finale' : 'Finale boss'}</span>` : ''}</b>
            <span class="stage-info"><span>Lv ${stg.level} · ${enc.stars}★</span><span>⚡ ${fmt(enemyPower)}</span>${cur('credits', r.credits)}${state !== 'cleared' ? `<span class="first-clear">${cur('crystals', r.firstClearCrystals + (finale ? D.PLANET_CLEAR_KYBER : 0))}${finale ? cur('aurodium', D.PLANET_CLEAR_AURODIUM) : ''}</span>` : ''}</span>
          </span>
          <span class="mini-row">${enc.enemies.map((id) => miniPortrait(D.UNIT_MAP[id])).join('')}</span>
          ${state === 'cleared' && root.QoL24 && root.QoL24.on() && Player.state.account.level >= 15 ? '<span class="replay3" role="button" tabindex="0" data-replay3 title="Play this stage 3 times on Auto">Replay ×3</span>' : ''}
        </button>`;
      });
      const bossRows = (filter === 'all' || filter === 'boss') ? bosses.map((enc, k) => {
        const def = D.UNIT_MAP[enc.id];
        const unlocked = Player.bossUnlocked(enc);
        const wins = Player.state.bosses[enc.id] || 0;
        const r = D.bossRewards(enc, !wins);
        return `<button class="pd-stage boss-row ${unlocked ? '' : 'locked'}" type="button" data-boss="${enc.id}" ${unlocked ? '' : 'disabled'} style="--k:${rows.length + k}">
          <span class="boss-thumb">${Art.unitArt(def)}</span>
          <span class="pd-stage-body">
            <b><span class="kind-badge boss">${enc.main ? '☠ Main boss' : enc.optional ? '✦ Optional boss' : '☠ Boss'}</span> ${esc(enc.name)}${wins ? ' <span class="tag">✓ Beaten</span>' : ''}</b>
            <span class="stage-info"><span>${esc(def.name)} · Lv ${enc.level}</span>${cur('credits', r.credits)}${r.aurodiumMax > r.aurodium ? `<span class="cur cur-aurodium" title="${D.CURRENCIES.aurodium.name}">${Art.ICONS.aurodium}<b>${r.aurodium}–${r.aurodiumMax}</b></span>` : r.aurodium ? cur('aurodium', r.aurodium) : ''}${r.kyber ? cur('crystals', r.kyber) : ''}${r.holocron ? `<span class="tag">First win: ${def.faction === 'light' ? 'Jedi' : 'Sith'} Holocron</span>` : ''}<span>${unlocked ? (wins ? `Defeated ${wins}×` : 'Not yet defeated') : root.Update24 && root.Update24.on() ? `🔒 Clear all ${p.stages.length} stages` : `🔒 Liberate ${esc(p.name)}`}</span></span>
          </span>
        </button>`;
      }) : [];
      const all = rows.concat(bossRows);
      $('[data-list]', wrap).innerHTML = all.length ? all.join('') : '<p class="muted">No battles of this type on this world.</p>';
    };
    renderList();
    document.body.appendChild(wrap);
    spinSphere($('.pd-sphere', wrap), p.id);
    const close = () => {
      wrap.classList.add('out');
      setTimeout(() => wrap.remove(), 300);
      document.removeEventListener('keydown', onKey);
    };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    wrap.addEventListener('click', (e) => {
      if (e.target === wrap || e.target.closest('[data-close]')) return close();
      const f = e.target.closest('[data-filter]');
      if (f) { filter = f.dataset.filter; return renderList(); }
      const st = e.target.closest('[data-stage]');
      if (st && !st.disabled && e.target.closest('[data-replay3]')) { close(); return root.QoL24.replay3({ type: 'stage', planet: p.id, stage: Number(st.dataset.stage) }); }
      if (st && !st.disabled) { close(); return App.go('squad', { type: 'stage', planet: p.id, stage: Number(st.dataset.stage) }); }
      const b = e.target.closest('[data-boss]');
      if (b && !b.disabled) { close(); App.go('squad', { type: 'boss', boss: b.dataset.boss }); }
    });
  }

  // Ambient scenes drifting across the home galaxy, like a title-screen diorama:
  // dogfights, Star Destroyers, the Falcon jumping to lightspeed, Mando on his
  // jetpack, Grogu's pram, R2's escape pod and a probe droid.
  const ACTOR_ART = {
    mando: `<svg viewBox="0 0 100 100"><path d="M40 60 L36 96 L44 62Z" fill="#ffb03a"/><path d="M41 60 L39 84 L43 61Z" fill="#fff4c0"/><rect x="36" y="38" width="10" height="24" rx="3" fill="#9aa0a8"/><path d="M50 40 L34 74 L52 68Z" fill="#6a5440"/><rect x="47" y="38" width="20" height="28" rx="5" fill="#8a8f84"/><rect x="49" y="40" width="16" height="10" rx="3" fill="#c8ced4"/><rect x="50" y="64" width="7" height="20" rx="2" fill="#5a5a50"/><rect x="59" y="64" width="7" height="18" rx="2" fill="#5a5a50" transform="rotate(-20 62 64)"/><circle cx="58" cy="28" r="11" fill="#c8ced4"/><path d="M50 26 H66 V30 H60 V39 H56 V30 H50Z" fill="#111"/><ellipse cx="54" cy="22" rx="4" ry="2" fill="#fff" opacity=".6"/></svg>`,
    grogu: `<svg viewBox="0 0 100 100"><ellipse cx="50" cy="84" rx="22" ry="5" fill="#8fd3ff" opacity=".35"/><path d="M18 56 L82 56 Q80 74 50 76 Q20 74 18 56Z" fill="#9aa0a8"/><path d="M41 48 L20 40 L40 53Z" fill="#8ab870"/><path d="M59 48 L80 40 L60 53Z" fill="#8ab870"/><ellipse cx="50" cy="48" rx="10" ry="9" fill="#9ac880"/><circle cx="46" cy="47" r="2.4" fill="#111"/><circle cx="54" cy="47" r="2.4" fill="#111"/><circle cx="46.6" cy="46.3" r=".8" fill="#fff"/><circle cx="54.6" cy="46.3" r=".8" fill="#fff"/><path d="M36 56 Q50 50 64 56Z" fill="#b89a70"/><path d="M16 56 A34 26 0 0 1 36 34" stroke="#c8ccd0" stroke-width="4" fill="none"/><rect x="16" y="54" width="68" height="4" rx="2" fill="#c8ccd0"/></svg>`,
    pod: `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="24" fill="#d8dce0"/><path d="M26 50 A24 24 0 0 0 74 50Z" fill="#aab0b8"/><circle cx="44" cy="44" r="8" fill="#1a2433"/><path d="M38 44 A6 6 0 0 1 50 44Z" fill="#5a8ad8"/><circle cx="44" cy="41" r="1.4" fill="#ff3a3a"/><rect x="70" y="46" width="12" height="8" rx="2" fill="#8a929e"/><circle cx="84" cy="50" r="3" fill="#9fdcff" opacity=".8"/></svg>`,
    purrgil: `<svg viewBox="0 0 100 100"><path d="M8 50 C20 30 60 26 84 40 C92 44 96 50 92 56 C70 70 26 70 8 50Z" fill="#6a8ab8"/><path d="M8 50 C26 62 64 64 92 56" stroke="#3a5a88" stroke-width="3" fill="none"/><path d="M20 58 L10 80 M34 62 L28 86 M50 63 L48 88" stroke="#5a7aa8" stroke-width="4" stroke-linecap="round"/><circle cx="80" cy="44" r="3" fill="#fff"/><path d="M30 42 C40 38 56 38 66 42" stroke="#9fc4ff" stroke-width="2" fill="none" opacity=".6"/></svg>`,
    rock: `<svg viewBox="0 0 100 100"><path d="M20 30 L46 12 L78 22 L90 52 L72 84 L36 88 L12 62Z" fill="#6a6560"/><path d="M46 12 L78 22 L90 52 L60 46Z" fill="#8a847c"/><circle cx="40" cy="56" r="8" fill="#4a4540"/><circle cx="66" cy="68" r="5" fill="#4a4540"/></svg>`,
    probe: `<svg viewBox="0 0 100 100"><g stroke="#3a3d44" stroke-width="2" fill="none"><path d="M44 58 L38 84 L34 92"/><path d="M50 60 L50 90"/><path d="M56 58 L62 84 L66 92"/><path d="M40 52 L24 70"/></g><circle cx="50" cy="44" r="16" fill="#2a2d33"/><ellipse cx="45" cy="38" rx="6" ry="3" fill="#6a707a" opacity=".6"/><circle cx="44" cy="46" r="2.4" fill="#ff3a3a"/><circle cx="52" cy="48" r="2" fill="#ff3a3a"/><circle cx="57" cy="44" r="1.6" fill="#ff3a3a"/><path d="M50 28 L50 12 M56 30 L62 16" stroke="#6a707a" stroke-width="1.4"/></svg>`,
  };

  root.MapActors = ACTOR_ART; // for js/galaxy27.js
  const FLAT = new Map();
  function homeActors(host) {
    if (!host || !motionOK()) return;
    const shipSvg = (id) => Art.shipOnly(D.UNIT_MAP[id]);
    // Each drawing becomes one finished picture, so a passing ship is moved by the graphics chip instead of being redrawn.
    const flat = (html) => html.replace(/<svg([^>]*)>[\s\S]*<\/svg>/, (m, at) => { if (!FLAT.has(m)) FLAT.set(m, `data:image/svg+xml;charset=utf-8,${encodeURIComponent(m.replace(/<svg([^>]*)>/, `<svg${/xmlns=/.test(at) ? '' : ' xmlns="http://www.w3.org/2000/svg"'}${at} width="200" height="200">`))}`); return `<img alt="" src="${FLAT.get(m)}">`; });
    const fly = (html0, o) => {
      const html = flat(html0);
      const W = host.clientWidth;
      const H = host.clientHeight;
      const dir = o.dir || (Math.random() < 0.5 ? 1 : -1);
      const y0 = (o.y != null ? o.y : 0.1 + Math.random() * 0.8) * H;
      const y1 = y0 + (o.dy != null ? o.dy : (Math.random() - 0.5) * 0.4) * H;
      const size = o.size || 44;
      const a = el(`<div class="hg-actor ${o.cls || ''}" style="width:${size}px;height:${size}px">${html}</div>`);
      host.appendChild(a);
      const x0 = dir > 0 ? -size * 1.5 : W + size * 1.5;
      const x1 = dir > 0 ? W + size * 1.5 : -size * 1.5;
      const heading = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI + (o.nose === false ? 0 : 90);
      const flip = o.nose === false && dir < 0 ? ' scaleX(-1)' : '';
      const rot = o.nose === false ? (o.spin ? 'rotate(0deg)' : '') : `rotate(${heading}deg)`;
      const rot2 = o.nose === false ? (o.spin ? 'rotate(360deg)' : '') : `rotate(${heading}deg)`;
      const midY = (y0 + y1) / 2 + (o.arc || 0) * H;
      const anim = a.animate([
        { transform: `translate(${x0}px, ${y0}px) ${rot}${flip}` },
        { transform: `translate(${(x0 + x1) / 2}px, ${midY}px) ${o.spin ? 'rotate(180deg)' : rot}${flip}`, offset: 0.5 },
        { transform: `translate(${x1}px, ${y1}px) ${rot2}${flip}` },
      ], { duration: o.dur || 7000, delay: o.delay || 0, easing: o.ease || 'linear', fill: 'both' });
      anim.onfinish = () => a.remove();
      return a;
    };
    const scenes = [
      () => { // Dogfight: an X-wing chased by two TIEs firing.
        const dir = Math.random() < 0.5 ? 1 : -1;
        const y = 0.15 + Math.random() * 0.6;
        const dy = (Math.random() - 0.5) * 0.3;
        const lead = Math.random() < 0.5 ? ['x_wing', 'tie_fighter'] : ['a_wing', 'tie_interceptor'];
        fly(shipSvg(lead[0]), { dir, y, dy, size: 46, dur: 5200 });
        [0, 1].forEach((i) => {
          const t = fly(shipSvg(lead[1]) + '<i class="hg-bolt"></i><i class="hg-bolt b2"></i>', { dir, y: y + (i ? 0.06 : -0.05), dy, size: 38, dur: 5200, delay: 500 + i * 260 });
          t.classList.add('gunner');
        });
      },
      () => fly(shipSvg('tie_bomber'), { size: 40, dur: 9000 }),
      () => { const a = fly(shipSvg('falcon') + '<i class="hg-streak"></i>', { size: 56, dur: 2600, ease: 'cubic-bezier(.6,0,.9,.4)', dy: 0 }); a.classList.add('jump'); },
      () => fly(shipSvg(['slave_one', 'razor_crest', 'b_wing', 'y_wing', 'vulture_droid', 'tie_advanced', 'lambda_shuttle'][Math.floor(Math.random() * 7)]), { size: 50, dur: 8000 }),
      () => fly(Art.shipOnly({ shape: 'isd' }), { size: 120, dur: 26000, y: 0.3 + Math.random() * 0.4, dy: 0.04, cls: 'far' }),
      () => fly(ACTOR_ART.mando, { size: 54, nose: false, dur: 7000, arc: -0.15 }),
      () => fly(ACTOR_ART.grogu, { size: 50, nose: false, dur: 11000, dy: 0.05, cls: 'bob' }),
      () => fly(ACTOR_ART.pod, { size: 40, nose: false, spin: true, dur: 14000 }),
      () => fly(ACTOR_ART.probe, { size: 46, nose: false, dur: 16000, dy: 0.1, cls: 'bob' }),
    ];
    // More diorama moments: a squadron in formation, a chase, space whales,
    // a tumbling asteroid and a Star Destroyer with its TIE escort.
    scenes.push(
      () => { const dir = Math.random() < 0.5 ? 1 : -1; const y = 0.15 + Math.random() * 0.6; [0, 1, 2, 3].forEach((i) => fly(shipSvg('x_wing'), { dir, y: y + (i % 2 ? 0.05 : -0.05) * Math.ceil(i / 2), dy: 0.05, size: 34, dur: 6400, delay: i * 180 })); },
      () => { const dir = Math.random() < 0.5 ? 1 : -1; const y = 0.2 + Math.random() * 0.5; fly(shipSvg('falcon'), { dir, y, dy: -0.1, size: 50, dur: 4600 }); const s1 = fly(shipSvg('slave_one') + '<i class="hg-bolt"></i>', { dir, y: y + 0.04, dy: -0.1, size: 42, dur: 4600, delay: 600 }); s1.classList.add('gunner'); },
      () => { const dir = Math.random() < 0.5 ? 1 : -1; const y = 0.25 + Math.random() * 0.45; [0, 1, 2].forEach((i) => fly(ACTOR_ART.purrgil, { dir, y: y + i * 0.06, dy: -0.04, size: 70 - i * 14, nose: false, dur: 15000, delay: i * 900, cls: 'bob far2' })); },
      () => fly(ACTOR_ART.rock, { size: 30 + Math.random() * 30, nose: false, spin: true, dur: 12000 }),
      () => { const dir = Math.random() < 0.5 ? 1 : -1; const y = 0.1 + Math.random() * 0.2; fly(Art.shipOnly({ shape: 'isd' }), { dir, y, dy: 0.03, size: 110, dur: 20000, cls: 'far' }); [0, 1, 2].forEach((i) => fly(shipSvg('tie_fighter'), { dir, y: y + 0.08 + i * 0.03, dy: 0.03, size: 20, dur: 20000, delay: 400 + i * 300, cls: 'far' })); },
    );
    const weights = [3, 1, 2, 2, 1, 2, 1.5, 1, 1, 1.5, 1.5, 1, 1.2, 0.8];
    const pickScene = () => {
      let r = Math.random() * weights.reduce((a, b) => a + b, 0);
      for (let i = 0; i < scenes.length; i++) { r -= weights[i]; if (r <= 0) return scenes[i]; }
      return scenes[0];
    };
    scenes[4]();
    scenes[0]();
    const tick = () => {
      if (!host.isConnected) return;
      if (!document.hidden && !document.body.classList.contains('overlay-on') && host.childElementCount < 10) pickScene()();
      setTimeout(tick, 2200 + Math.random() * 2600);
    };
    setTimeout(tick, 1500);
  }

  function accountPanel() {
    const a = Player.state.account;
    const need = D.xpToNext(a.level);
    const next = Player.nextSlotRule();
    const slots = Player.slots();
    return `<div class="account-panel">
      <div class="acct-ring" style="--p:${a.level >= D.MAX_ACCOUNT_LEVEL ? 100 : Math.round((a.xp / need) * 100)}"><b>${a.level}</b><span>Account</span></div>
      <div class="acct-info">
        <p class="eyebrow">Commander rank</p>
        <h3>Account level ${a.level}${a.level >= D.MAX_ACCOUNT_LEVEL ? ' · Max' : ''}</h3>
        <p class="muted small">${a.level >= D.MAX_ACCOUNT_LEVEL ? 'Maximum rank reached.' : `${fmt(a.xp)} / ${fmt(need)} XP to level ${a.level + 1}. Every battle earns XP, and each level pays out credits and Kyber.`}</p>
      </div>
      <div class="acct-slots">
        <p class="eyebrow">Squad slots · ground & fleet</p>
        <div class="slot-pips">${[1, 2, 3, 4, 5].map((n) => `<span class="${n <= slots ? 'on' : ''}">${n <= slots ? n : '🔒'}</span>`).join('')}</div>
        <p class="muted small">${next ? `Slot ${next.slot}: ${slotRequirement(next)}` : 'All 5 slots unlocked.'}</p>
      </div>
    </div>`;
  }

  // Small rotating planet drawn on a canvas.
  function spinSphere(canvas, id) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let t = 0;
    let last = 0;
    const draw = (now) => {
      if (!canvas.isConnected) return;
      // A slow spin: 24 frames a second is plenty, and nothing while a pop-up covers it.
      if (now - last < 40 || document.body.classList.contains('overlay-on')) { requestAnimationFrame(draw); return; }
      last = now;
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      if (canvas.width !== Math.round(r.width * dpr)) {
        canvas.width = Math.round(r.width * dpr);
        canvas.height = Math.round(r.height * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#04060d';
      ctx.fillRect(0, 0, r.width, r.height);
      root.drawPlanetSphere(ctx, r.width / 2, r.height / 2, Math.min(r.width, r.height) * 0.34, id, t += 0.075);
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }

  // 2.4 Battle Doctrine panel for a card (commons, rares and epics).
  function docBox(id) {
    const d = root.Doctrines && root.Doctrines.of(id);
    const el = (Player.unit(id) || {}).elite;
    return d ? `<div class="doctrine-box"><div class="dh"><span>${d.icon} Doctrine</span><span class="dst ${d.style}">${d.styleLabel}</span></div><b class="dn">${esc(d.name)}</b><p>${el ? root.Doctrines.upHtml(id) : esc(d.text)}</p><p class="d-el ${el ? 'on' : ''}">✦ ${el ? `Elite Doctrine: 25% stronger. Before Elite: ${esc(d.text)}` : `Promote to Elite for a 25% stronger doctrine: ${root.Doctrines.upHtml(id)}`}</p></div>` : '';
  }

  function bonusList(items, empty) {
    if (!items.length) return `<p class="muted small">${empty}</p>`;
    return `<ul class="bonus-list">${items.map((b) => `<li class="bonus ${b.kind || ''}"><span class="bonus-icon">${b.icon}</span><span><b>${esc(b.name)}</b>${b.need ? ` <em>${b.count}/${b.need}</em>` : ''}<small>${b.up && root.Doctrines ? `${esc(D.UNIT_MAP[b.up].name)} (Elite): ${root.Doctrines.upHtml(b.up)}` : esc(b.desc)}</small></span></li>`).join('')}</ul>`;
  }

  function hintList(items) {
    if (!items.length) return '';
    return `<ul class="bonus-list hints">${items.map((b) => `<li class="bonus hint-row"><span class="bonus-icon">${b.icon}</span><span><b>${esc(b.name)}</b> <em>${b.count}/${b.need}</em><small>Add 1 more ${esc(D.TRAIT_INFO[b.trait] ? D.TRAIT_INFO[b.trait].label : { healer: 'healer', tank: 'tank', attacker: 'damage dealer' }[b.trait] || b.trait)}: ${esc(b.desc)}</small></span></li>`).join('')}</ul>`;
  }

  function slotRequirement(rule) {
    const lvOk = Player.state.account.level >= rule.level;
    const plOk = Player.planetComplete(rule.planet);
    return `<span class="${lvOk ? 'ok' : ''}">${lvOk ? '✓' : '🔒'} Account Lv ${rule.level}</span><span class="${plOk ? 'ok' : ''}">${plOk ? '✓' : '🔒'} Liberate ${esc(D.PLANET_MAP[rule.planet].name)}</span>`;
  }

  function traitChips(id) {
    return D.traitsOf(id).filter((t) => D.TRAIT_INFO[t]).map((t) => `<span class="trait" title="${D.TRAIT_INFO[t].label}">${D.TRAIT_INFO[t].icon} ${D.TRAIT_INFO[t].label}</span>`).join('');
  }

  // Main teams preview (js/mainteams.js), only while its test switch is on.
  const MT = () => (root.MainTeams && root.MainTeams.on() ? root.MainTeams : null);
  // 2.4 Battle Plans replace the single main team once the first plans unlock (level 15).
  const planMode = () => !!(MT() && MT().plansOn && MT().plansOn() && MT().planCount() > 0);

  Screens.squad = function (params) {
    const enc = Player.encounter(params);
    const kind = enc.kind;
    const size = Player.slots();
    const maxSize = D.SQUAD_SIZE[kind];
    const planetId = enc.planet;
    const planet = D.PLANET_MAP[planetId];
    let squad = Player.state.squads[kind].filter((id) => Player.owns(id) && D.UNIT_MAP[id].kind === kind).slice(0, size);
    const enemyPower = enc.enemies.reduce((a, id) => a + D.power(D.UNIT_MAP[id], enc.level, enc.stars), 0);
    const enemyBonus = D.squadBonuses(enc.enemies, planetId);

    const v = el(`<section class="view squad-layout">
      <div class="view-head">
        <div>
          <p class="eyebrow">${esc(enc.label)}</p>
          <h1>${esc(enc.name)}</h1>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn" type="button" data-back>Back</button>
          <button class="btn" type="button" data-auto-build title="Pick your strongest balanced squad">⚙ Auto-build</button>
          ${planMode() ? `<label class="bp-pick"><select data-plan-pick aria-label="Load a battle plan"><option value="">Battle plan…</option>${MT().plans().slice(0, MT().planCount()).map((p, i) => MT().planTeam(i, kind).length ? `<option value="${i}">${esc(MT().planName(i))}${MT().flag() === i ? ' (Flagship)' : ''}</option>` : '').join('')}</select></label><button class="btn" type="button" data-plan-save title="Save this squad into a battle plan">Save to plan</button><button class="btn" type="button" data-plan-manage title="See and edit all your battle plans">Plans</button>`
            : MT() ? `<button class="btn" type="button" data-main-load ${MT().has(kind) ? '' : 'disabled'} title="Load your ${kind === 'ship' ? 'Fleet' : 'Ground'} main team">★ Main team</button><button class="btn" type="button" data-main-save title="Save this squad as your ${kind === 'ship' ? 'Fleet' : 'Ground'} main team">Save as main</button>` : ''}
          <button class="btn btn-primary" type="button" data-fight>${params.type === 'secret' && Player.secretCost(params.boss) ? `Engage · ${cur('crystals', Player.secretCost(params.boss))}` : 'Engage'}</button>
        </div>
      </div>
      <div class="versus ${enc.boss ? 'boss-versus' : ''}">
        <div><div class="side-label"><span>Enemy · Lv ${enc.level} · ${enc.stars}★</span><b>⚡ ${fmt(enemyPower)}</b></div>
          <div class="slots" style="--n:${enc.enemies.length}">${enc.enemies.map((id) => `<div class="slot filled ${D.UNIT_MAP[id].boss ? 'boss-slot' : ''}">${portrait(D.UNIT_MAP[id])}</div>`).join('')}</div>
        </div>
        <div class="vs">VS</div>
        <div><div class="side-label"><span>Your squad · ${size}/${maxSize} slots</span><b data-mypower></b></div><div class="slots" data-slots style="--n:${maxSize}"></div></div>
      </div>
      <button type="button" class="bonus-toggle" data-bonus-toggle aria-expanded="true"><span data-bonus-label>Hide synergies &amp; planet</span><i aria-hidden="true">▴</i></button>
      <div class="bonus-panel" data-bonus-panel>
        <div class="bonus-col"><h3>Your synergies</h3><div data-my-bonus></div></div>
        <div class="bonus-col"><h3>Enemy synergies</h3>${bonusList(enemyBonus.active, 'No enemy synergies.')}</div>
        <div class="bonus-col planet-col"><h3>${esc(planet.name)}</h3>
          <div class="rule terrain"><span class="rule-icon">◉</span><div><b>${esc(planet.terrain.name)}</b><p>${esc(planet.terrain.desc)}</p></div></div>
          <div class="rule hazard"><span class="rule-icon">⚠</span><div><b>${esc(planet.hazard.name)}</b><p>${esc(planet.hazard.desc)}</p></div></div>
        </div>
      </div>
      <div>
        <div class="roster-head"><span class="eyebrow">Your roster</span><span class="muted small">Tap to add or remove · up to ${size}</span></div>
        ${MT() ? '<p class="mt-note muted small" data-main-note></p>' : ''}
        <div class="roster-filters" data-roster-filters></div>
        <div class="card-grid" data-roster></div>
      </div>
    </section>`);

    // 2.7: search bar, skins filter and advanced filters above the roster (js/find27.js).
    if (root.Find27) root.Find27.mount('sq', v, { at: '[data-roster-filters]', kind, render: () => render() });
    // Synergies and planet rules fold away so your roster is quicker to reach (remembered).
    const BONUS_KEY = 'swcg-hide-bonus';
    const setBonus = (hide) => {
      $('[data-bonus-panel]', v).hidden = hide;
      const t = $('[data-bonus-toggle]', v);
      t.setAttribute('aria-expanded', String(!hide));
      t.classList.toggle('closed', hide);
      $('[data-bonus-label]', v).textContent = hide ? 'Show synergies & planet' : 'Hide synergies & planet';
      try { if (hide) localStorage.setItem(BONUS_KEY, '1'); else localStorage.removeItem(BONUS_KEY); } catch (e) { /* ignore */ }
    };
    let bonusHidden = false;
    try { bonusHidden = localStorage.getItem(BONUS_KEY) === '1'; } catch (e) { /* ignore */ }
    setBonus(bonusHidden);
    $('[data-bonus-toggle]', v).addEventListener('click', () => { bonusHidden = !bonusHidden; setBonus(bonusHidden); });

    let prevSyn = null;
    // anim: { initial } | { added, from } | { auto }
    function render(anim = {}) {
      const slots = $('[data-slots]', v);
      slots.innerHTML = '';
      for (let i = 0; i < maxSize; i++) {
        const id = squad[i];
        const rule = D.SLOT_UNLOCKS.find((r) => r.slot === i + 1);
        if (i >= size && rule) {
          slots.insertAdjacentHTML('beforeend', `<div class="slot locked-slot" title="Slot ${i + 1} is locked"><span class="lock">🔒</span><small>Slot ${i + 1}</small><span class="req">${slotRequirement(rule)}</span></div>`);
          continue;
        }
        slots.insertAdjacentHTML('beforeend', id
          ? `<div class="slot filled" data-remove="${id}" title="Remove">${portrait(D.UNIT_MAP[id], { skin: true })}</div>`
          : '<div class="slot">Empty</div>');
      }
      const power = squad.reduce((a, id) => a + Player.powerOf(id), 0);
      const mp = $('[data-mypower]', v);
      mp.textContent = '⚡ ' + fmt(power);
      mp.className = power >= enemyPower ? 'good' : power >= enemyPower * 0.8 ? 'close' : 'bad';
      const bonus = D.squadBonuses(squad, planetId, squad.filter((id) => (Player.unit(id) || {}).elite));
      $('[data-my-bonus]', v).innerHTML = bonusList(bonus.active, 'Combine units that share a trait to unlock synergies.') + hintList(bonus.hints);

      // Slot load-in animations.
      const slotEls = $$('.slot', slots);
      if (anim.initial || anim.auto) {
        squad.forEach((id, i) => loadSlot(slotEls[i], null, i * 140 + (anim.auto ? 60 : 200)));
      } else if (anim.added) {
        const i = squad.indexOf(anim.added);
        if (i >= 0) loadSlot(slotEls[i], anim.from, 0);
      }

      // Synergy activation banners for anything new (or a tier up).
      const now = {};
      bonus.active.filter((b) => b.kind !== 'terrain' && b.kind !== 'doctrine').forEach((b) => { now[b.key] = b.tier || 0; });
      if (prevSyn && !anim.initial) {
        const fresh = bonus.active.filter((b) => b.kind !== 'terrain' && b.kind !== 'doctrine' && (prevSyn[b.key] == null || prevSyn[b.key] < (b.tier || 0)))
          .sort((a, b) => (b.need || 0) - (a.need || 0));
        const delay = anim.auto ? squad.length * 140 + 300 : 420;
        fresh.forEach((b) => synergyBanner(b, b.members.map((m) => D.UNIT_MAP[squad[m]]).filter(Boolean), delay));
      }
      prevSyn = now;
      $$('.bonus', v).forEach((row, k) => { row.style.animationDelay = `${k * 40}ms`; });
      const owned = D.UNITS.filter((u) => u.kind === kind && Player.owns(u.id)).sort((a, b) => Player.powerOf(b.id) - Player.powerOf(a.id));
      // Filters: one role and one trait at a time. Trait chips show how many
      // you own and how many are already in the squad, to plan synergies.
      const rf = App.ui.squadRole || 'all';
      const tf = App.ui.squadTrait || 'all';
      const ROLES = [['attacker', 'Attacker', '⚔'], ['tank', 'Tank', '⛨'], ['healer', 'Healer', '✚'], ['support', 'Support', '✦']];
      const traitCount = {};
      owned.forEach((u) => (D.TRAITS[u.id] || []).forEach((t) => { traitCount[t] = (traitCount[t] || 0) + 1; }));
      const inSquad = {};
      squad.forEach((id) => (D.TRAITS[id] || []).forEach((t) => { inSquad[t] = (inSquad[t] || 0) + 1; }));
      const traits = Object.keys(traitCount).filter((t) => D.TRAIT_INFO[t]).sort((a, b) => (inSquad[b] || 0) - (inSquad[a] || 0) || traitCount[b] - traitCount[a]);
      $('[data-roster-filters]', v).innerHTML = `
        <div class="rf-bar">
          <div class="rf-roles" role="group" aria-label="Filter by role"><button type="button" class="${rf === 'all' ? 'on' : ''}" data-rf="all" title="All roles">All</button>${ROLES.filter(([k]) => owned.some((u) => u.role === k)).map(([k, l, ic]) => `<button type="button" class="${rf === k ? 'on' : ''}" data-rf="${k}" title="${l} · ${owned.filter((u) => u.role === k).length} owned">${ic}<span class="rf-l">${l}</span><sup>${owned.filter((u) => u.role === k).length}</sup></button>`).join('')}</div>
          <i class="rf-div"></i>
          <div class="rf-traits" aria-label="Filter by trait"><button type="button" class="rf-chip ${tf === 'all' ? 'on' : ''}" data-tf="all">All</button>${traits.map((t) => `<button type="button" class="rf-chip ${tf === t ? 'on' : ''} ${inSquad[t] ? 'in-squad' : ''}" data-tf="${t}" title="${D.TRAIT_INFO[t].label}: ${inSquad[t] ? `${inSquad[t]} in your squad, ` : ''}${traitCount[t]} owned">${D.TRAIT_INFO[t].icon} ${D.TRAIT_INFO[t].label}<em>${inSquad[t] ? `${inSquad[t]}/` : ''}${traitCount[t]}</em></button>`).join('')}</div>
        </div>`;
      const roster = owned.filter((u) => (rf === 'all' || u.role === rf) && (tf === 'all' || (D.TRAITS[u.id] || []).includes(tf)) && (!root.Find27 || root.Find27.keep('sq', u)));
      if (root.Find27) root.Find27.sync('sq', v, roster.length);
      // Picking or dropping a card only flips its highlight and number; the
      // roster is rebuilt only when the filters change what's in it.
      const host = $('[data-roster]', v);
      const rkey = `${rf}|${tf}|${roster.map((u) => u.id).join(',')}`;
      if (host.__key === rkey && roster.length) {
        host.querySelectorAll('.ucard').forEach((c) => {
          const idx = squad.indexOf(c.dataset.id);
          c.classList.toggle('selected', idx >= 0);
          let bd = c.querySelector(':scope > .sel-badge');
          if (idx >= 0) { if (!bd) { bd = document.createElement('span'); bd.className = 'sel-badge'; c.prepend(bd); } bd.textContent = idx + 1; } else if (bd) bd.remove();
        });
      } else {
        host.__key = rkey;
        host.innerHTML = (roster.length ? '' : '<p class="muted">No units match these filters.</p>') + roster.map((def) => {
          const idx = squad.indexOf(def.id);
          return unitCard(def, { selected: idx >= 0, badge: idx >= 0 ? idx + 1 : null, hideShards: true, traits: true });
        }).join('');
      }
      $('[data-fight]', v).disabled = squad.length === 0;
      // Fights that size themselves to your squad show who you'd really meet.
      if (enc.live && squad.length) { const e2 = enc.live(squad); $('.versus .side-label span', v).textContent = `Enemy · Lv ${e2.level} · ${e2.stars}★`; $('.versus .side-label b', v).textContent = `⚡ ${fmt(e2.enemies.reduce((a, id) => a + D.power(D.UNIT_MAP[id], e2.level, e2.stars), 0))}`; const es = $('.versus .slots', v); const key = e2.enemies.join(); if (es.__k !== key) { es.__k = key; es.style.setProperty('--n', e2.enemies.length); es.innerHTML = e2.enemies.map((id) => `<div class="slot filled ${D.UNIT_MAP[id].boss ? 'boss-slot' : ''}">${portrait(D.UNIT_MAP[id])}</div>`).join(''); } }
      const mn = $('[data-main-note]', v);
      if (mn) {
        const main = MT().team(kind);
        const isMain = main.length && main.length === squad.length && main.every((id, i) => id === squad[i]);
        const fl = planMode() ? MT().flag() : -1;
        if (planMode()) {
          const nm = fl >= 0 ? esc(MT().planName(fl)) : '';
          mn.innerHTML = `${MT().flagIcon} ` + (fl < 0 ? 'No Flagship plan yet: pick one in the Collection\'s Battle Plans.'
            : isMain ? `This is your Flagship plan, ${nm}. Auto-continue uses it.` : `Changed from your Flagship plan (${nm}): auto battles use this squad until you save a plan again.`);
        } else mn.innerHTML = !main.length ? `★ No ${kind === 'ship' ? 'Fleet' : 'Ground'} main team yet: tap Save as main, or pick one in the Collection.`
          : isMain ? '★ This is your main team. Auto-continue uses it.' : '★ Changed from your main team: auto battles will use this squad until you save a main team again.';
      }
    }

    v.addEventListener('change', (e) => {
      const sel = e.target.closest('[data-plan-pick]');
      if (!sel || sel.value === '') return;
      const i = Number(sel.value);
      squad = MT().planTeam(i, kind);
      toast(`Loaded ${MT().planName(i)}.`);
      sel.value = '';
      render({ auto: true });
    });
    v.addEventListener('click', (e) => {
      if (e.target.closest('[data-back]')) { if (enc.back) return enc.back(); return App.go(params.type === 'secret' ? 'secret' : 'home'); }
      const rfb = e.target.closest('[data-rf]');
      if (rfb) { App.ui.squadRole = rfb.dataset.rf; return render(); }
      const tfb = e.target.closest('[data-tf]');
      if (tfb) { App.ui.squadTrait = tfb.dataset.tf; return render(); }
      if (e.target.closest('[data-auto-build]')) {
        squad = Player.autoSquad(kind);
        toast('Auto-built your strongest squad.');
        return render({ auto: true });
      }
      if (e.target.closest('[data-plan-manage]')) {
        MT().manager({ kind, onLoad: (i) => { squad = MT().planTeam(i, kind); toast(`Loaded ${MT().planName(i)}.`); render({ auto: true }); } });
        return;
      }
      if (e.target.closest('[data-plan-save]')) {
        if (!squad.length) return toast('Add some units first.');
        const M = MT();
        const m = openModal(`<h2>Save to a battle plan</h2><p class="muted small">Saves this ${kind === 'ship' ? 'Fleet' : 'Ground'} squad into the plan you pick. Its other squad stays as it is.</p>
          <div class="bp-list">${M.plans().slice(0, M.planCount()).map((p, i) => `<button type="button" class="bp-card ${M.flag() === i ? 'flag' : ''}" data-ps="${i}" style="cursor:pointer;text-align:left;color:inherit;font:inherit"><div class="bp-top"><b>${esc(M.planName(i))}</b>${M.flag() === i ? `<span class="bp-flag">${M.flagIcon}Flagship</span>` : ''}</div><div class="bp-row"><span class="bp-k">${kind === 'ship' ? 'Fleet' : 'Ground'}</span><span class="mt-minis">${M.planTeam(i, kind).map((id) => miniPortrait(D.UNIT_MAP[id])).join('') || '<span class="muted small">Empty</span>'}</span></div></button>`).join('')}</div>
          <div class="modal-actions"><button class="btn" type="button" data-close>Cancel</button></div>`, { small: true });
        m.root.addEventListener('click', (ev) => {
          const b = ev.target.closest('[data-ps]');
          if (ev.target.closest('[data-close]')) return m.close();
          if (!b) return;
          M.setPlan(Number(b.dataset.ps), kind, squad);
          m.close();
          toast(`Saved to ${M.planName(Number(b.dataset.ps))}.`);
          render();
        });
        return;
      }
      if (e.target.closest('[data-main-load]')) {
        squad = MT().team(kind);
        toast(`Loaded your ${kind === 'ship' ? 'Fleet' : 'Ground'} main team.`);
        return render({ auto: true });
      }
      if (e.target.closest('[data-main-save]')) {
        if (!squad.length) return toast('Add some units first.');
        MT().set(kind, squad);
        $('[data-main-load]', v).disabled = false;
        toast(`Saved as your ${kind === 'ship' ? 'Fleet' : 'Ground'} main team.`);
        return render();
      }
      if (e.target.closest('[data-fight]')) {
        Player.setSquad(kind, squad);
        if (MT()) MT().used(kind, squad);
        root.BattleUI.start(params);
        return;
      }
      const rem = e.target.closest('[data-remove]');
      const card = e.target.closest('.ucard');
      const id = rem ? rem.dataset.remove : card ? card.dataset.id : null;
      if (!id) return;
      if (squad.includes(id)) {
        const slotEl = rem || $$('.slot.filled', v).find((x) => x.dataset.remove === id);
        ejectSlot(slotEl);
        squad = squad.filter((x) => x !== id);
        return render();
      }
      if (squad.length >= size) return toast(`Squad is full. Remove someone first (max ${size}).`);
      const clash = D.clashWith(squad, id);
      if (clash) return toast(D.apartLine(id, clash));
      const from = card ? $('.portrait', card).getBoundingClientRect() : null;
      squad.push(id);
      render({ added: id, from });
    });
    render({ initial: true });
    return v;
  };

  // ---------- Squad loading & synergy cinematics ----------
  const motionOK = () => !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // A card flies from the roster into its slot, which scans and locks in.
  function loadSlot(slotEl, fromRect, delay) {
    if (!slotEl || !slotEl.classList.contains('filled')) return;
    slotEl.classList.add('slot-pending');
    setTimeout(() => {
      if (!slotEl.isConnected) return;
      const to = slotEl.getBoundingClientRect();
      const finish = () => {
        slotEl.classList.remove('slot-pending');
        slotEl.classList.add('slot-load');
        setTimeout(() => slotEl.classList.remove('slot-load'), 900);
      };
      if (!fromRect || !motionOK()) return finish();
      const ghost = el(`<div class="slot-ghost">${slotEl.innerHTML}</div>`);
      Object.assign(ghost.style, { left: fromRect.left + 'px', top: fromRect.top + 'px', width: fromRect.width + 'px', height: fromRect.height + 'px' });
      document.body.appendChild(ghost);
      const dx = to.left - fromRect.left;
      const dy = to.top - fromRect.top;
      const sx = to.width / fromRect.width;
      const sy = to.height / fromRect.height;
      ghost.animate([
        { transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 },
        { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 60}px) scale(${(sx + 1) / 2}, ${(sy + 1) / 2}) rotate(-6deg)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy}) rotate(0)`, opacity: 1 },
      ], { duration: 460, easing: 'cubic-bezier(.3,.7,.3,1)' }).onfinish = () => {
        ghost.remove();
        finish();
      };
    }, delay || 0);
  }

  function ejectSlot(slotEl) {
    if (!slotEl || !motionOK()) return;
    const r = slotEl.getBoundingClientRect();
    const ghost = el(`<div class="slot-ghost">${slotEl.innerHTML}</div>`);
    Object.assign(ghost.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    document.body.appendChild(ghost);
    ghost.animate([{ transform: 'translateY(0) rotate(0)', opacity: 1 }, { transform: 'translateY(80px) rotate(14deg) scale(.7)', opacity: 0 }], { duration: 380, easing: 'ease-in' }).onfinish = () => ghost.remove();
  }

  // Each synergy gets its own animated backdrop behind the banner.
  const BANNER_FX = {
    badbatch: 'lightning', sith: 'lightning', jedi: 'orbs', droid: 'circuit', separatist: 'circuit', empire: 'scan', republic: 'rays',
    rebel: 'embers', scoundrel: 'coins', bounty: 'reticles', mandalorian: 'coins', trooper: 'bolts', native: 'leaves', leader: 'rays',
    fighter: 'warp', gunship: 'warp', bomber: 'blasts', nightsister: 'mist', healer: 'plus', tank: 'hex', formation: 'hex',
    attacker: 'slashes', unity_light: 'rays', unity_dark: 'vortex', inquisitor: 'spinrings',
  };

  function bannerFx(canvas, type, color) {
    const ctx = canvas.getContext('2d');
    const Pf = root.Perf || { dpr: 1.5, glow: true, count: (n) => n };
    const dpr = Math.min(1, Pf.dpr); // soft light: more pixels than this can't be seen
    const W = window.innerWidth;
    const H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);
    const cy = H / 2;
    const rnd = (a, b) => a + Math.random() * (b - a);
    const parts = Array.from({ length: Pf.count(70) }, () => ({ x: rnd(0, W), y: rnd(0, H), v: rnd(0.4, 1.4), r: rnd(1, 4), a: rnd(0, Math.PI * 2), t: rnd(0, 1) }));
    let bolts = [];
    const t0 = performance.now();
    const hex = (x, y, r) => {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i + Math.PI / 6;
        ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r);
      }
      ctx.closePath();
    };
    // The glow: the finished picture, shrunk and laid back over itself. One pass for everything, where a blur on each
    // particle used to freeze phones for most of a second.
    const small = document.createElement('canvas'); small.width = Math.max(1, Math.round(canvas.width / 7)); small.height = Math.max(1, Math.round(canvas.height / 7)); const sx = small.getContext('2d');
    const bloom = () => { if (!Pf.glow) return; sx.globalCompositeOperation = 'copy'; sx.drawImage(canvas, 0, 0, small.width, small.height); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.85; ctx.drawImage(small, 0, 0, W, H); ctx.globalAlpha = 1; };
    const frame = (now) => {
      if (!canvas.isConnected) return;
      if (canvas.dataset.rest) return;
      paint(now); bloom(); requestAnimationFrame(frame);
    };
    const paint = (now) => {
      const t = (now - t0) / 1000;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      if (type === 'lightning') {
        if (Math.random() < 0.18) {
          const pts = [];
          let x = rnd(0, W);
          let y = rnd(-20, H * 0.2);
          const down = Math.random() > 0.4;
          for (let i = 0; i < 14; i++) {
            pts.push([x, y]);
            x += rnd(-50, 50) + (down ? 0 : rnd(20, 60));
            y += down ? H / 12 : rnd(-30, 30) + H / 30;
          }
          bolts.push({ pts, life: 0 });
        }
        bolts = bolts.filter((b) => (b.life += 0.06) < 1);
        for (const b of bolts) {
          ctx.globalAlpha = 1 - b.life;
          for (const [w, a] of [[5, 0.35], [1.6, 1]]) {
            ctx.lineWidth = w;
            ctx.globalAlpha = (1 - b.life) * a;
            ctx.beginPath();
            b.pts.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y));
            ctx.stroke();
          }
        }
        ctx.globalAlpha = 0.06 + Math.random() * 0.05 * (bolts.length ? 1 : 0);
        ctx.fillRect(0, 0, W, H);
      } else if (type === 'orbs' || type === 'plus' || type === 'embers' || type === 'coins' || type === 'leaves') {
        for (const p of parts) {
          const rising = type !== 'coins' && type !== 'leaves';
          p.y += (rising ? -1 : 1) * p.v * (type === 'orbs' ? 0.6 : 1.8);
          p.x += Math.sin(t * 2 + p.a) * (type === 'leaves' ? 1.5 : 0.4);
          if (p.y < -10) p.y = H + 10;
          if (p.y > H + 10) p.y = -10;
          ctx.globalAlpha = 0.5 + Math.sin(t * 3 + p.a) * 0.3;
          if (type === 'plus') {
            ctx.font = `${8 + p.r * 4}px sans-serif`;
            ctx.fillText('✚', p.x, p.y);
          } else if (type === 'coins') {
            ctx.beginPath();
            ctx.ellipse(p.x, p.y, p.r * 2.2 * Math.abs(Math.cos(t * 4 + p.a)) + 0.5, p.r * 2.2, 0, 0, Math.PI * 2);
            ctx.fill();
          } else if (type === 'leaves') {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(t * 2 + p.a);
            ctx.fillRect(-p.r * 2, -p.r * 0.6, p.r * 4, p.r * 1.2);
            ctx.restore();
          } else {
            ctx.beginPath();
            ctx.arc(p.x, p.y, type === 'orbs' ? p.r * 2.4 : p.r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (type === 'spinrings') {
        // Inquisitor sabers: spinning double-bladed rings wheel across the screen.
        if (!bolts.length) bolts = Array.from({ length: 5 }, (_, i) => ({ x: -120 - i * rnd(160, 260), y: rnd(H * 0.15, H * 0.85), r: rnd(40, 90), v: rnd(6, 11), spin: rnd(8, 14) * (i % 2 ? -1 : 1) }));
        // A giant ring wheels slowly behind the title.
        const gr = Math.min(W, H) * 0.42;
        const ga = t * 2.2;
        ctx.globalAlpha = 0.22;
        ctx.lineWidth = 10;
        ctx.beginPath(); ctx.arc(W / 2, cy, gr * 0.72, 0, Math.PI * 2); ctx.stroke();
        for (const k of [0, Math.PI]) {
          ctx.globalAlpha = 0.28;
          ctx.lineWidth = 14;
          ctx.beginPath(); ctx.arc(W / 2, cy, gr, ga + k, ga + k + 1.1); ctx.stroke();
          ctx.globalAlpha = 0.5;
          ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(ga + k) * gr * 0.2, cy + Math.sin(ga + k) * gr * 0.2); ctx.lineTo(W / 2 + Math.cos(ga + k) * gr * 1.05, cy + Math.sin(ga + k) * gr * 1.05); ctx.stroke();
        }
        for (const b of bolts) {
          b.x += b.v;
          if (b.x - b.r > W) { b.x = -b.r - rnd(40, 200); b.y = rnd(H * 0.15, H * 0.85); }
          const a = t * b.spin;
          ctx.globalAlpha = 0.18;
          ctx.lineWidth = b.r * 0.3;
          ctx.beginPath(); ctx.arc(b.x - b.v * 6, b.y, b.r, 0, Math.PI * 2); ctx.stroke();
          ctx.globalAlpha = 0.7;
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.72, 0, Math.PI * 2); ctx.stroke();
          ctx.lineCap = 'round';
          for (const k of [0, Math.PI]) {
            ctx.globalAlpha = 0.9;
            ctx.lineWidth = 6;
            ctx.beginPath(); ctx.moveTo(b.x + Math.cos(a + k) * b.r * 0.15, b.y + Math.sin(a + k) * b.r * 0.15); ctx.lineTo(b.x + Math.cos(a + k) * b.r, b.y + Math.sin(a + k) * b.r); ctx.stroke();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.strokeStyle = color;
            // Blade trail arc.
            ctx.globalAlpha = 0.35;
            ctx.lineWidth = 4;
            ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.9, a + k - 0.9 * Math.sign(b.spin), a + k, b.spin < 0); ctx.stroke();
          }
        }
        ctx.globalAlpha = 0.05 + Math.sin(t * 6) * 0.03;
        ctx.fillRect(0, 0, W, H);
      } else if (type === 'circuit') {
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 16; i++) {
          const y = (i / 16) * H + 10;
          const len = ((t * 400 + i * 97) % (W + 300)) - 150;
          ctx.globalAlpha = 0.5;
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(len, y);
          ctx.lineTo(len + 20, y + 20);
          ctx.stroke();
          ctx.globalAlpha = 1;
          ctx.fillRect(len + 17, y + 17, 6, 6);
        }
        ctx.globalAlpha = 0.25;
        ctx.fillRect(0, (t * 300) % H, W, 2);
      } else if (type === 'scan') {
        for (let i = 0; i < 3; i++) {
          const x = ((t * 500 + i * W / 3) % (W + 200)) - 100;
          const g = ctx.createLinearGradient(x - 80, 0, x + 80, 0);
          g.addColorStop(0, 'transparent');
          g.addColorStop(0.5, color);
          g.addColorStop(1, 'transparent');
          ctx.fillStyle = g;
          ctx.globalAlpha = 0.25;
          ctx.fillRect(x - 80, 0, 160, H);
        }
        ctx.globalAlpha = 0.15;
        ctx.fillStyle = color;
        for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 1);
      } else if (type === 'rays' || type === 'vortex') {
        const n = 24;
        ctx.save();
        ctx.translate(W / 2, cy);
        ctx.rotate(t * (type === 'vortex' ? -0.8 : 0.25));
        for (let i = 0; i < n; i++) {
          ctx.globalAlpha = type === 'vortex' ? 0.14 : 0.1;
          ctx.rotate((Math.PI * 2) / n);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          if (type === 'vortex') ctx.quadraticCurveTo(W * 0.3, W * 0.1, W * 0.7, 0);
          else ctx.lineTo(W, -40);
          ctx.lineTo(W, 40);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      } else if (type === 'reticles') {
        ctx.lineWidth = 2;
        parts.slice(0, 7).forEach((p, i) => {
          const k = (t * 0.8 + p.t) % 1;
          const r = 60 - k * 40;
          ctx.globalAlpha = Math.sin(k * Math.PI);
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.moveTo(p.x - r - 10, p.y);
          ctx.lineTo(p.x + r + 10, p.y);
          ctx.moveTo(p.x, p.y - r - 10);
          ctx.lineTo(p.x, p.y + r + 10);
          ctx.stroke();
          if (k > 0.97) { p.x = rnd(0, W); p.y = rnd(0, H); }
        });
      } else if (type === 'bolts' || type === 'warp') {
        ctx.lineCap = 'round';
        for (const p of parts) {
          if (type === 'warp') {
            const a = p.a;
            p.t = (p.t + 0.02 * p.v) % 1;
            const d0 = p.t * W * 0.7;
            ctx.globalAlpha = p.t;
            ctx.lineWidth = 1 + p.t * 2;
            ctx.beginPath();
            ctx.moveTo(W / 2 + Math.cos(a) * d0, cy + Math.sin(a) * d0);
            ctx.lineTo(W / 2 + Math.cos(a) * (d0 + 40 * p.t + 5), cy + Math.sin(a) * (d0 + 40 * p.t + 5));
            ctx.stroke();
          } else {
            p.x += (p.a > Math.PI ? 1 : -1) * p.v * 14;
            if (p.x > W + 40) p.x = -40;
            if (p.x < -40) p.x = W + 40;
            ctx.globalAlpha = 0.8;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x + 34, p.y);
            ctx.stroke();
          }
        }
      } else if (type === 'mist') {
        for (let i = 0; i < 7; i++) {
          const x = W / 2 + Math.cos(t * 0.6 + i) * W * 0.35;
          const y = cy + Math.sin(t * 0.8 + i * 2) * H * 0.3;
          const g = ctx.createRadialGradient(x, y, 0, x, y, 220);
          g.addColorStop(0, color);
          g.addColorStop(1, 'transparent');
          ctx.fillStyle = g;
          ctx.globalAlpha = 0.18;
          ctx.fillRect(x - 220, y - 220, 440, 440);
        }
      } else if (type === 'hex') {
        ctx.lineWidth = 1.5;
        const r = 34;
        for (let y = 0; y < H + r; y += r * 1.5) {
          for (let x = 0; x < W + r; x += r * 1.73) {
            const ox = (Math.round(y / (r * 1.5)) % 2) * r * 0.866;
            const d = Math.hypot(x + ox - W / 2, y - cy);
            ctx.globalAlpha = Math.max(0, Math.sin(d / 60 - t * 5)) * 0.5;
            hex(x + ox, y, r * 0.9);
            ctx.stroke();
          }
        }
      } else if (type === 'slashes' || type === 'blasts') {
        if (Math.random() < 0.12) bolts.push({ x: rnd(0, W), y: rnd(0, H), a: rnd(-0.6, 0.6), life: 0 });
        bolts = bolts.filter((b) => (b.life += 0.04) < 1);
        for (const b of bolts) {
          ctx.globalAlpha = 1 - b.life;
          if (type === 'blasts') {
            ctx.beginPath();
            ctx.arc(b.x, b.y, 10 + b.life * 90, 0, Math.PI * 2);
            ctx.lineWidth = 4 * (1 - b.life);
            ctx.stroke();
          } else {
            ctx.save();
            ctx.translate(b.x, b.y);
            ctx.rotate(b.a);
            ctx.fillRect(-180 * Math.min(1, b.life * 3), -2, 360 * Math.min(1, b.life * 3), 4);
            ctx.restore();
          }
        }
      }
      ctx.globalAlpha = 1;
    };
    requestAnimationFrame(frame);
  }

  // Full-width banner sweeps across the screen with the member cards.
  let bannerChain = Promise.resolve();
  function synergyBanner(entry, defs, delay) {
    const color = D.SYN_THEME[entry.key] || '#ffd23f';
    bannerChain = bannerChain.then(() => new Promise((resolve) => {
      setTimeout(() => {
        // Left the squad screen (e.g. started the battle): drop queued banners.
        if (!document.querySelector('.squad-layout')) return resolve();
        if (!motionOK()) {
          toast(`${entry.name} activated!`);
          return resolve();
        }
        const epic = entry.need >= 4;
        const title = entry.key === 'badbatch' && entry.count >= 5 ? 'The Bad Batch' : entry.name;
        const cards = defs.slice(0, 5).map((d, i) => `<div class="syn-card" style="--i:${i}">${portrait(d, { plate: false })}</div>`).join('');
        const tierText = entry.need ? `${entry.count}/${entry.need} · ${entry.tier > 0 ? 'Tier ' + (entry.tier + 1) : 'Activated'}` : 'Activated';
        const node = el(`<div class="syn-banner ${epic ? 'epic' : ''}" style="--sc:${color}" role="status">
          <div class="syn-backdrop" aria-hidden="true"></div>
          <div class="syn-band"><div class="syn-sheen"></div></div>
          <canvas class="syn-fx" aria-hidden="true"></canvas>
          <div class="syn-sparks">${Array.from({ length: 18 }, (_, i) => `<i style="--k:${i}"></i>`).join('')}</div>
          <div class="syn-content">
            <div class="syn-icon">${entry.icon || '✦'}</div>
            <div class="syn-text">
              <span class="syn-kicker">${epic ? 'Full squad bonus' : 'Synergy unlocked'} · ${esc(tierText)}</span>
              <b class="syn-name ${Math.max(...title.split(' ').map((w) => w.length)) > 9 ? 'long' : ''}">${esc(title)}</b>
              <span class="syn-desc">${esc(entry.desc)}</span>
            </div>
            <div class="syn-cards">${cards}</div>
          </div>
        </div>`);
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          node.classList.add('out');
          setTimeout(() => {
            node.remove();
            resolve();
          }, 260);
        };
        node.addEventListener('click', finish);
        document.body.appendChild(node);
        bannerFx($('.syn-fx', node), BANNER_FX[entry.key] || 'rays', color);
        setTimeout(finish, epic ? 3200 : 2300);
      }, delay || 0);
    }));
    return bannerChain;
  }

  const SORTS = {
    strong: { label: 'Strongest', fn: (a, b) => sortPower(b) - sortPower(a) },
    weak: { label: 'Weakest', fn: (a, b) => sortPower(a) - sortPower(b) },
    rarity: { label: 'Rarity', fn: (a, b) => D.RARITIES[b.rarity].weight - D.RARITIES[a.rarity].weight || sortPower(b) - sortPower(a) },
    name: { label: 'A–Z', fn: (a, b) => a.name.localeCompare(b.name) },
  };
  // Unowned units sort by their level-1 power so locked cards still order sensibly.
  function sortPower(def) {
    return Player.owns(def.id) ? Player.powerOf(def.id) : D.power(def, 1, 1);
  }

  // A HoloNet filter shows every HoloNet-only card, owned or locked with
  // how to earn it (once the HoloNet is loaded, level 25+).
  const hnFilter = () => !!(root.HN && root.HN.HN_IDS && root.HN.card);
  const hnDefs = () => {
    const future = new Set((root.HN.SEASON_CARDS && root.HN.SEASON_CARDS.future) || []);
    return root.HN.HN_IDS.filter((id) => D.UNIT_MAP[id] && !future.has(id)).map((id) => D.UNIT_MAP[id]);
  };
  const hnCardHtml = (def) => {
    const c = root.HN.card(def.id);
    return unitCard(def, { traits: true, owned: !!c, level: c ? c.level : 1, stars: c ? c.stars : 1 }).replace('Find in the Black Market', esc(root.HN.HOW[def.id] || 'HoloNet reward')).replace('class="ucard', 'data-hn-card class="ucard');
  };

  Screens.collection = function () {
    const ui = App.ui;
    if (!ui.collectionClass) ui.collectionClass = 'all';
    ui.mtPick = null;
    if (ui.collectionKind === 'holonet' && !hnFilter()) ui.collectionKind = 'all';
    const v = el(`<section class="view">
      <div class="view-head">
        <div>
          <p class="eyebrow">${Object.keys(Player.state.units).length} of ${D.UNITS.length} collected</p>
          <h1>Collection</h1>
        </div>
        <button class="btn filter-toggle ${ui.collectionFiltersOpen ? 'open' : ''}" type="button" data-filters-toggle aria-expanded="${!!ui.collectionFiltersOpen}">
          ${root.Icons.svg('reticle')}<span>Filter & sort</span><b class="ft-count" data-ft-count></b><i class="ft-chev">▾</i>
        </button>
      </div>
      <div class="ft-summary" data-ft-summary></div>
      <div class="filter-drawer ${ui.collectionFiltersOpen ? 'open' : ''}" data-drawer>
        <div class="fd-inner">
        <div class="filters-row">
          <div class="seg" data-filter="kind">
            <button type="button" data-v="all">All</button><button type="button" data-v="character">Heroes</button><button type="button" data-v="ship">Ships</button>${hnFilter() ? '<button type="button" data-v="holonet">HoloNet</button>' : ''}
          </div>
          <div class="seg" data-filter="faction">
            <button type="button" data-v="all">Both</button><button type="button" data-v="light">Light</button><button type="button" data-v="dark">Dark</button>
          </div>
          ${root.HoloCard ? '<div class="seg" data-filter="holo" aria-label="Holo"><button type="button" data-v="all">Any finish</button><button type="button" data-v="holo">✦ Holo</button></div>' : ''}
          <div class="seg" data-filter="sort" aria-label="Sort">
            ${Object.entries(SORTS).map(([k, so]) => `<button type="button" data-v="${k}">${k === 'strong' ? '▼ ' : k === 'weak' ? '▲ ' : ''}${so.label}</button>`).join('')}
          </div>
          <button class="linkish" type="button" data-filters-reset>Reset</button>
        </div>
        <div class="class-bar" data-classes></div>
        </div>
      </div>
      ${MT() ? '<div class="mt-panel" data-mt></div>' : ''}
      <p class="muted small" data-hn-note hidden>HoloNet-only cards: earned in the HoloNet, never in crates. Locked ones show how to get them.</p>
      <div class="card-grid" data-grid></div>
    </section>`);

    // 2.7: search bar, skins filter and advanced filters (js/find27.js).
    if (root.Find27) root.Find27.mount('col', v, { at: '[data-ft-summary]', render: (keep) => render(keep) });
    // Class buttons with a Light/Dark breakdown of how many you own.
    function renderClasses() {
      const inKind = ui.collectionKind === 'holonet' ? hnDefs() : D.UNITS.filter((u) => ui.collectionKind === 'all' || u.kind === ui.collectionKind);
      const entries = [['all', { label: 'All classes', icon: '◈' }], ...Object.entries(D.CLASS_INFO)];
      $('[data-classes]', v).innerHTML = entries.map(([key, info]) => {
        const list = key === 'all' ? inKind : inKind.filter((u) => D.classesOf(u).includes(key));
        if (!list.length) return '';
        const light = list.filter((u) => u.faction === 'light');
        const dark = list.filter((u) => u.faction === 'dark');
        const ownL = light.filter((u) => Player.owns(u.id)).length;
        const ownD = dark.filter((u) => Player.owns(u.id)).length;
        return `<button class="class-chip ${ui.collectionClass === key ? 'active' : ''}" type="button" data-class="${key}">
          <span class="class-top"><i>${info.icon}</i>${info.label}<b>${ownL + ownD}/${list.length}</b></span>
          <span class="class-split" title="Light ${ownL}/${light.length} · Dark ${ownD}/${dark.length}">
            <span class="light" style="flex:${Math.max(light.length, 0.001)}"><em style="width:${light.length ? (ownL / light.length) * 100 : 0}%"></em></span>
            <span class="dark" style="flex:${Math.max(dark.length, 0.001)}"><em style="width:${dark.length ? (ownD / dark.length) * 100 : 0}%"></em></span>
          </span>
          <span class="class-sub"><span>☀ ${ownL}/${light.length}</span><span>☾ ${ownD}/${dark.length}</span></span>
        </button>`;
      }).join('');
    }

    // Main teams (preview): Edit picks a Ground or Fleet team straight from
    // the filtered collection; tap cards, or fill with the top of the filter.
    let lastList = [];
    const kName = (k) => (k === 'ship' ? 'Fleet' : 'Ground');
    function renderMT() {
      const box = $('[data-mt]', v);
      if (!box) return;
      const size = Player.slots();
      const minis = (ids) => (ids.length ? ids.map((id) => miniPortrait(D.UNIT_MAP[id])).join('') : '<span class="muted small">Not set</span>');
      const PL = planMode();
      if (ui.mtPick) {
        const d = ui.mtDraft;
        box.innerHTML = `<div class="mt-pick">
          <div class="mt-row"><b>${PL && ui.planIdx != null ? `${esc(MT().planName(ui.planIdx))} · ${kName(ui.mtPick)}` : `★ ${kName(ui.mtPick)} main team`} · ${d.length}/${size}</b><span class="mt-minis">${minis(d)}</span></div>
          <p class="muted small">Filter the collection, then tap cards to add or remove them.</p>
          <div class="mt-acts"><button class="btn" type="button" data-mt-fill>Fill top ${size} of this filter</button><button class="btn" type="button" data-mt-clear>Clear</button><button class="btn" type="button" data-mt-cancel>Cancel</button><button class="btn btn-primary" type="button" data-mt-done ${d.length ? '' : 'disabled'}>Save</button></div>
        </div>`;
        return;
      }
      if (PL) {
        const M = MT();
        const n = M.planCount();
        const flag = M.flag();
        box.classList.add('bp-panel');
        const open = !!ui.bpOpen;
        const acts = (more) => `<div class="bp-acts"><button class="btn bp-hb" type="button" data-bp-manage>Edit plans</button>${more}</div>`;
        if (M.hidden()) {
          box.innerHTML = `<div class="bp-head"><div class="bp-title"><b>${root.__squad28 ? 'My squads' : 'Battle Plans'}</b><span class="bp-sub">Hidden</span></div>${acts('<button class="btn bp-hb" type="button" data-bp-hide="0">Show ▾</button>')}</div>`;
          return;
        }
        const head = `<div class="bp-head"><div class="bp-title"><b>${root.__squad28 ? 'My squads' : 'Battle Plans'}</b><span class="bp-sub">${M.ui.pips(n, flag)}${n} of 6 unlocked</span></div>
          ${acts(`<button class="btn bp-hb" type="button" data-bp-toggle aria-expanded="${open}">${open ? 'Fewer ▴' : 'All plans ▾'}</button><button class="btn bp-hb ghost" type="button" data-bp-hide="1">Hide</button>`)}
          <p class="bp-tip">${M.flagIcon}Auto-continue flies your <b>Flagship</b></p></div>`;
        const o = { mini: (id) => miniPortrait(D.UNIT_MAP[id]), edit: 'data-plan-edit', name: 'data-plan-name', flag: 'data-plan-flag' };
        const all = M.plans().map((p, i) => i);
        if (open) {
          box.innerHTML = `${head}<div class="bp-list">${all.map((i) => (i >= n ? M.ui.locked(i) : M.ui.card(i, o))).join('')}</div>`;
          return;
        }
        // Closed: one plan up front (the Flagship unless you tapped another),
        // and a dock with every plan so they're all one tap away.
        let sel = ui.bpSel != null && ui.bpSel < n ? ui.bpSel : (flag >= 0 ? flag : 0);
        const tabs = all.map((i) => {
          if (i >= n) return `<button type="button" class="bp-tab lk" disabled><b>🔒 Plan ${esc(M.planName(i).replace(/^Plan /, ''))}</b><small>Level ${M.PLAN_LEVELS[i]}</small></button>`;
          const g = M.planTeam(i, 'character').length; const f = M.planTeam(i, 'ship').length;
          return `<button type="button" class="bp-tab${i === flag ? ' fl' : ''}${i === sel ? ' sel' : ''}" data-bp-sel="${i}" aria-pressed="${i === sel}"><b>${i === flag ? M.flagIcon : ''}${esc(M.planName(i))}</b><small>${g || f ? `Ground ${g} · Fleet ${f}` : 'Empty'}</small></button>`;
        }).join('');
        box.innerHTML = `${head}${flag < 0 ? `<p class="bp-noflag">${M.flagIcon}No Flagship yet. Pick one so auto-continue knows which squads to fly.</p>` : ''}<div class="bp-closed">${M.ui.card(sel, o)}<div class="bp-dock">${tabs}</div></div>`;
        return;
      }
      box.classList.remove('bp-panel');
      box.innerHTML = ['character', 'ship'].map((k) => `<div class="mt-row"><b>★ ${kName(k)} main team</b><span class="mt-minis">${minis(MT().team(k))}</span><button class="btn mt-edit" type="button" data-mt-edit="${k}">${MT().has(k) ? 'Edit' : 'Set'}</button></div>`).join('')
        + '<p class="muted small mt-hint">Auto-continue (Next and Repeat) uses these teams unless you change your squad.</p>';
    }
    function markPicks() {
      if (!ui.mtPick) return;
      $$('[data-grid] .ucard', v).forEach((c) => {
        const idx = ui.mtDraft.indexOf(c.dataset.id);
        c.classList.toggle('selected', idx >= 0);
        let bd = c.querySelector(':scope > .sel-badge');
        if (idx >= 0) { if (!bd) { bd = document.createElement('span'); bd.className = 'sel-badge'; c.prepend(bd); } bd.textContent = idx + 1; } else if (bd) bd.remove();
      });
    }

    // keep: after closing a card, rebuild at least as many cards as were
    // showing and put the scroll back, so you land where you were instead of
    // at the top (the grid briefly shrank to one batch and the page jumped).
    function render(keep) {
      $$('[data-filter="kind"] button', v).forEach((b) => b.classList.toggle('active', b.dataset.v === ui.collectionKind));
      $$('[data-filter="faction"] button', v).forEach((b) => b.classList.toggle('active', b.dataset.v === ui.collectionFaction));
      $$('[data-filter="holo"] button', v).forEach((b) => b.classList.toggle('active', b.dataset.v === (ui.collectionHolo || 'all')));
      $$('[data-filter="sort"] button', v).forEach((b) => b.classList.toggle('active', b.dataset.v === ui.collectionSort));
      renderClasses();
      // Closed drawer: a one-line summary of what is filtered.
      const parts = [];
      if (ui.collectionKind !== 'all') parts.push(ui.collectionKind === 'ship' ? 'Ships' : ui.collectionKind === 'holonet' ? 'HoloNet' : 'Heroes');
      if (ui.collectionFaction !== 'all') parts.push(ui.collectionFaction === 'light' ? 'Light Side' : 'Dark Side');
      if (ui.collectionClass !== 'all') parts.push(D.CLASS_INFO[ui.collectionClass].label);
      if (ui.collectionHolo === 'holo') parts.push('Holo');
      const n = parts.length;
      parts.push(SORTS[ui.collectionSort].label);
      renderMT();
      $('[data-ft-count]', v).textContent = n ? String(n) : '';
      $('[data-ft-summary]', v).innerHTML = parts.map((x) => `<span>${esc(x)}</span>`).join('');
      const hn = ui.collectionKind === 'holonet';
      const hnOwns = (u) => !!root.HN.card(u.id);
      const list = (hn ? hnDefs() : D.UNITS)
        .filter((u) => hn || ui.collectionKind === 'all' || u.kind === ui.collectionKind)
        .filter((u) => ui.collectionFaction === 'all' || u.faction === ui.collectionFaction)
        .filter((u) => ui.collectionHolo !== 'holo' || !!(Player.state.units[u.id] && Player.state.units[u.id].holo))
        .filter((u) => ui.collectionClass === 'all' || D.classesOf(u).includes(ui.collectionClass))
        .filter((u) => !root.Find27 || root.Find27.keep('col', u))
        .sort((a, b) => {
          const oa = (hn ? hnOwns(a) : Player.owns(a.id)) ? 0 : 1;
          const ob = (hn ? hnOwns(b) : Player.owns(b.id)) ? 0 : 1;
          return oa - ob || SORTS[ui.collectionSort].fn(a, b);
        });
      lastList = list;
      if (root.Find27) root.Find27.sync('col', v, list.length);
      // Cards are built a batch at a time as you scroll, not all ~140 at once:
      // each one is a detailed drawing, and building them all made the screen
      // slow to open and heavy to scroll on phones.
      const grid = $('[data-grid]', v);
      const note = $('[data-hn-note]', v);
      if (note) note.hidden = !hn;
      if (moreObs) { moreObs.disconnect(); moreObs = null; }
      if (winObs) { winObs.disconnect(); winObs = null; }
      if (!list.length) { grid.innerHTML = '<p class="muted">No units match these filters.</p>'; return; }
      let shown = 0;
      const win = root.Update23 && root.Update23.on() ? cardWindow(grid, list) : null;
      const BATCH = win ? win.batch : 18;
      const more = () => {
        const next = list.slice(shown, shown + BATCH);
        shown += next.length;
        const old = grid.querySelector('.grid-more');
        if (old) old.remove();
        grid.insertAdjacentHTML('beforeend', next.map((def) => (hn ? hnCardHtml(def) : unitCard(def, { traits: true }))).join('') + (shown < list.length ? '<i class="grid-more" aria-hidden="true"></i>' : ''));
        const tail = grid.querySelector('.grid-more');
        if (tail && moreObs) moreObs.observe(tail);
        if (win) win.watch(grid.querySelectorAll('.ucard:not([data-o])'));
        markPicks();
      };
      const had = keep ? grid.querySelectorAll('.ucard').length : 0;
      const y = window.scrollY;
      grid.innerHTML = '';
      if ('IntersectionObserver' in root) {
        moreObs = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) more(); }, { rootMargin: win ? win.ahead : '900px 0px' });
        do more(); while (shown < had && shown < list.length);
        if (keep) window.scrollTo({ top: y });
      } else {
        while (shown < list.length) more();
      }
    }
    let moreObs = null;
    let winObs = null;

    // 2.3: only the rows near the screen hold a real card. Batches are sized
    // to this device (columns that fit x rows per screen), and cards that
    // scroll far away are emptied down to a blank slot of the same height,
    // then drawn again when you scroll back, so long collections stay light
    // on memory, CPU and GPU. Slots keep their size, so nothing jumps.
    function cardWindow(grid, list) {
      const dev = root.Perf ? root.Perf.device() : 'pc';
      const lite = root.Perf && root.Perf.on;
      const screens = lite ? 0.75 : { iphone: 1, android: 1, ipad: 1.5 }[dev] || 2;
      const cols = Math.max(1, getComputedStyle(grid).gridTemplateColumns.split(' ').length);
      const rows = Math.ceil(window.innerHeight / 240);
      const ahead = Math.round(window.innerHeight * screens);
      const byId = Object.fromEntries(list.map((d) => [d.id, d]));
      winObs = new IntersectionObserver((es) => es.forEach((e) => {
        const c = e.target;
        if (!e.isIntersecting && !c.dataset.w) {
          c.style.height = c.getBoundingClientRect().height + 'px';
          c.dataset.w = '1';
          c.innerHTML = '';
        } else if (e.isIntersecting && c.dataset.w) {
          const fresh = el(unitCard(byId[c.dataset.id], { traits: true }));
          c.className = fresh.className;
          c.innerHTML = fresh.innerHTML;
          c.style.height = '';
          delete c.dataset.w;
          markPicks();
        }
      }), { rootMargin: `${ahead * 2}px 0px` });
      return {
        batch: Math.max(6, cols * Math.ceil(rows * (1 + screens))),
        ahead: `${ahead}px 0px`,
        watch: (cards) => cards.forEach((c) => { c.dataset.o = '1'; winObs.observe(c); }),
      };
    }

    v.addEventListener('click', (e) => {
      if (e.target.closest('[data-filters-toggle]')) {
        ui.collectionFiltersOpen = !ui.collectionFiltersOpen;
        const t = $('[data-filters-toggle]', v);
        t.classList.toggle('open', ui.collectionFiltersOpen);
        t.setAttribute('aria-expanded', ui.collectionFiltersOpen);
        $('[data-drawer]', v).classList.toggle('open', ui.collectionFiltersOpen);
        return;
      }
      if (e.target.closest('[data-bp-toggle]')) { ui.bpOpen = !ui.bpOpen; renderMT(); return; }
      const bps = e.target.closest('[data-bp-sel]');
      if (bps) { ui.bpSel = Number(bps.dataset.bpSel); renderMT(); return; }
      const bph = e.target.closest('[data-bp-hide]');
      if (bph) { MT().setHidden(bph.dataset.bpHide === '1'); renderMT(); return; }
      if (e.target.closest('[data-bp-manage]')) { MT().manager({ onClose: () => render(true) }); return; }
      const pb = e.target.closest('[data-plan-edit], [data-plan-flag], [data-plan-name]');
      if (pb && MT()) {
        const M = MT();
        if (pb.dataset.planEdit != null) {
          const i = Number(pb.dataset.planEdit);
          const k = pb.dataset.k;
          Object.assign(ui, { mtPick: k, planIdx: i, mtDraft: M.planTeam(i, k), collectionKind: k, collectionClass: 'all' });
        } else if (pb.dataset.planFlag != null) {
          M.makeFlag(Number(pb.dataset.planFlag));
          ui.bpSel = null;
          toast(`${M.planName(Number(pb.dataset.planFlag))} is your Flagship plan.`);
        } else {
          const i = Number(pb.dataset.planName);
          const name = root.prompt ? root.prompt('Name this battle plan (up to 18 letters)', M.planName(i)) : null;
          if (name != null) { M.rename(i, name).then(() => render(true)); return; }
        }
        render(true);
        return;
      }
      const mtb = e.target.closest('[data-mt-edit], [data-mt-fill], [data-mt-clear], [data-mt-cancel], [data-mt-done]');
      if (mtb) {
        const size = Player.slots();
        if (mtb.dataset.mtEdit) {
          Object.assign(ui, { mtPick: mtb.dataset.mtEdit, mtDraft: MT().team(mtb.dataset.mtEdit), collectionKind: mtb.dataset.mtEdit, collectionClass: 'all' });
        } else if (mtb.hasAttribute('data-mt-fill')) {
          ui.mtDraft = D.keepApart(lastList.filter((u) => u.kind === ui.mtPick && Player.owns(u.id)).map((u) => u.id)).slice(0, size);
          if (!ui.mtDraft.length) toast('You own nothing in this filter.');
        } else if (mtb.hasAttribute('data-mt-clear')) ui.mtDraft = [];
        else if (mtb.hasAttribute('data-mt-cancel')) { ui.mtPick = null; ui.planIdx = null; }
        else if (planMode() && ui.planIdx != null) {
          MT().setPlan(ui.planIdx, ui.mtPick, ui.mtDraft);
          toast(`${MT().planName(ui.planIdx)}: ${kName(ui.mtPick)} squad saved.`);
          ui.mtPick = null; ui.planIdx = null;
        } else {
          MT().set(ui.mtPick, ui.mtDraft);
          toast(`${kName(ui.mtPick)} main team saved.`);
          ui.mtPick = null;
        }
        render(true);
        return;
      }
      if (e.target.closest('[data-filters-reset]')) {
        if (ui.mtPick) { Object.assign(ui, { collectionFaction: 'all', collectionClass: 'all', collectionSort: 'strong', collectionHolo: 'all' }); render(); return; }
        Object.assign(ui, { collectionKind: 'all', collectionFaction: 'all', collectionClass: 'all', collectionSort: 'strong', collectionHolo: 'all' });
        render();
        return;
      }
      const f = e.target.closest('[data-filter] button');
      if (f) {
        const which = f.parentElement.dataset.filter;
        if (which === 'kind') {
          if (ui.mtPick && f.dataset.v !== ui.mtPick) return toast(`Picking your ${kName(ui.mtPick)} main team: save or cancel first.`);
          ui.collectionKind = f.dataset.v;
          ui.collectionClass = 'all';
        } else if (which === 'faction') ui.collectionFaction = f.dataset.v;
        else if (which === 'holo') ui.collectionHolo = f.dataset.v;
        else ui.collectionSort = f.dataset.v;
        render();
        return;
      }
      const c = e.target.closest('[data-class]');
      if (c) {
        ui.collectionClass = c.dataset.class;
        render();
        return;
      }
      const hc = e.target.closest('[data-hn-card]');
      if (hc) return root.HN.ui && root.HN.ui.inspect ? root.HN.ui.inspect(hc.dataset.id, () => render(true)) : toast(root.HN.HOW[hc.dataset.id] || 'HoloNet reward');
      const card = e.target.closest('.ucard');
      if (card && ui.mtPick) {
        const id = card.dataset.id;
        const d = ui.mtDraft;
        if (!Player.owns(id)) return toast('You don\'t own this one yet.');
        if (d.includes(id)) ui.mtDraft = d.filter((x) => x !== id);
        else if (d.length >= Player.slots()) return toast(`Team is full (${Player.slots()}). Tap a card to take it out first.`);
        else if (D.clashWith(d, id)) return toast(D.apartLine(id, D.clashWith(d, id)));
        else ui.mtDraft = [...d, id];
        markPicks();
        renderMT();
        return;
      }
      if (card) inspect(card.dataset.id, () => render(true), $$('[data-grid] .ucard', v).map((c) => c.dataset.id));
    });
    render();
    return v;
  };

  // ---------- Card inspector ----------
  // Center: the card (tap to flip to its description). Swipe or use the
  // arrows: left page shows stats, right page shows upgrades.
  // list: the card ids to page through, so swiping past the last page moves
  // on to the next card (and back past the first page to the previous one).
  function inspect(id, onChange, list) {
    let def = D.UNIT_MAP[id];
    if (def.exclusive && !Player.owns(id)) {
      const m = openModal(`<div class="mystery-modal ${def.faction === 'dark' ? 'dark' : 'light'}">
        <p class="eyebrow">Undiscovered ${def.kind === 'ship' ? 'ship' : 'hero'} · ${def.faction === 'dark' ? 'Dark Side' : 'Light Side'}</p>
        <h2>???</h2>
        <div class="mystery-big">?</div>
        <p class="muted">Not yet discovered.</p>
        <div class="modal-actions"><button class="btn" type="button" data-close>Close</button></div>
      </div>`, { small: true });
      m.root.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) m.close(); });
      return;
    }
    let page = 1;
    let flipped = false;
    // Upgrade feedback lives inside the inspector instead of stacking toasts.
    let msg = null;
    const cards = (list || []).filter((x) => { const u = D.UNIT_MAP[x]; return u && !(u.exclusive && !Player.owns(x)); });
    const pos = () => cards.indexOf(id);

    function statsPage() {
      const owned = Player.owns(id);
      const u = Player.unit(id) || { level: 1, stars: 1, shards: 0 };
      const s = D.unitStats(def, u.level, u.stars, u.elite);
      const max = D.unitStats(def, D.MAX_LEVEL, D.MAX_STARS);
      const bar = (label, val, cap, color) => `<div class="statbar"><span>${label}</span><b>${fmt(val)}</b><i><em style="width:${Math.min(100, (val / cap) * 100)}%;background:${color}"></em></i></div>`;
      return `<div class="ipage-inner">
        <p class="eyebrow">Stats · ${owned ? `Level ${u.level} · ${u.stars}★` : 'Level 1 preview'}</p>
        <h2>${esc(def.name)}</h2>
        <div class="power-big">⚡ ${fmt(D.power(def, u.level, u.stars, u.elite))}<span>power</span></div>
        ${bar('Health', s.hp, max.hp, '#52e08a')}
        ${bar('Attack', s.atk, max.atk, '#ff6b6b')}
        ${bar('Armor', s.def, max.def, '#5ab4ff')}
        ${bar('Speed', s.spd, 200, '#ffd23f')}
        <dl class="facts">
          <div><dt>Role</dt><dd>${D.ROLE_ICONS[def.role]} ${def.role}</dd></div>
          <div><dt>Side</dt><dd>${def.faction === 'light' ? 'Light Side' : 'Dark Side'}</dd></div>
          <div><dt>Type</dt><dd>${def.kind === 'ship' ? 'Ship' : 'Character'}</dd></div>
          <div><dt>Rarity</dt><dd style="color:var(--${def.rarity})">${D.RARITIES[def.rarity].label}</dd></div>
        </dl>
        <div class="trait-block"><p class="eyebrow">Classes</p><div class="trait-row">${D.classesOf(def).map((c) => `<span class="trait cls">${D.CLASS_INFO[c].icon} ${D.CLASS_INFO[c].label}</span>`).join('')}</div></div>
        <div class="trait-block"><p class="eyebrow">Traits (synergies)</p><div class="trait-row">${traitChips(def.id) || '<span class="muted">None</span>'}</div></div>
      </div>`;
    }

    function cardPage() {
      const owned = Player.owns(id);
      const u = Player.unit(id) || { level: 1, stars: 1 };
      const abilities = D.abilitiesFor(def);
      return `<div class="bigcard-wrap">
        <div class="bigcard rarity-${def.rarity} ${flipped ? 'flipped' : ''} ${owned ? '' : 'locked'}${owned && root.HoloCard ? root.HoloCard.cls(def.id) : ''}" data-flip tabindex="0" role="button" aria-label="Flip card">
          <div class="bigface front">
            ${portrait(def, { skin: owned })}${owned && root.HoloCard ? root.HoloCard.fx(def.id) : ''}
            <div class="bigcard-foot"><span class="rar">${D.RARITIES[def.rarity].label}</span>${owned ? stars(u.stars) : '<span class="muted">Not recruited</span>'}</div>
          </div>
          <div class="bigface back">
            <p class="eyebrow">${def.faction === 'light' ? 'Light Side' : 'Dark Side'} · ${def.role}</p>
            <h3>${esc(def.name)}</h3>
            <p class="bio">${esc(D.BIOS[def.id] || '')}</p>
            <div class="trait-row">${D.classesOf(def).map((c) => `<span class="trait cls">${D.CLASS_INFO[c].icon} ${D.CLASS_INFO[c].label}</span>`).join('')}${traitChips(def.id)}</div>
            ${docBox(def.id)}
            <ul class="mini-abilities">${abilities.map((ab, i) => `<li class="${ab.ultimate ? 'ult' : ''}"><b>${ab.ultimate ? '★ ' : ''}${esc(ab.name)}</b><span>${ab.ultimate ? 'Ultimate' : ab.cd ? `${ab.cd}-turn cooldown` : 'Basic'}</span><p>${esc(ab.desc)}</p>${ab.quote ? `<q>${esc(ab.quote)}</q>` : ''}</li>`).join('')}</ul>
          </div>
        </div>
        <p class="hint">Tap the card to flip it · swipe or use ‹ › for stats</p>${owned && root.HoloCard ? root.HoloCard.panel(def.id) : ''}${root.Skins26 ? root.Skins26.panel(def.id) : ''}
      </div>`;
    }

    // 2.4 Elite: common, rare and epic cards at top stars can rise one rarity
    // in strength with Kyber, keeping their own abilities.
    function eliteHtml() {
      const u = Player.unit(id);
      if (!u || !(root.Update24 && root.Update24.on()) || !Player.ELITE_KYBER[def.rarity]) return '';
      const nextR = D.RAR_ORDER[D.RAR_ORDER.indexOf(def.rarity) + 1];
      const label = D.RARITIES[nextR].label;
      if (u.elite) return `<div class="upgrade elite-box on"><b>Elite ✦</b><span class="muted">Fights with ${label} strength, keeping its own abilities.</span>${docBox(def.id)}</div>`;
      const cost = Player.ELITE_KYBER[def.rarity];
      const lvl = Player.state.account.level >= Player.ELITE_LEVEL;
      if (!lvl) return `<div class="upgrade elite-box"><b>Elite promotion</b><span class="muted">Unlocks at account level ${Player.ELITE_LEVEL}: promote a ${D.MAX_STARS}★ card with Kyber to fight at ${label} strength, keep its own abilities, and make its doctrine 25% stronger.</span><button class="btn btn-gold" type="button" disabled>Locked until level ${Player.ELITE_LEVEL}</button></div>`;
      const ready = u.stars >= D.MAX_STARS;
      const after = D.power(def, u.level, u.stars, true);
      return `<div class="upgrade elite-box"><b>Elite promotion</b>
          <span class="muted">${ready ? `Raise ${esc(def.name)} to ${label} strength: power ${fmt(D.power(def, u.level, u.stars))} → ${fmt(after)}. It keeps its own abilities and gets the Elite frame.` : `Reach ${D.MAX_STARS}★ to promote this card to Elite: ${label} strength, its own abilities, and the Elite frame.`}</span>
          <button class="btn btn-gold" type="button" data-elite ${!ready || Player.state.crystals < cost ? 'disabled' : ''}>${ready ? `Promote to Elite · ${cur('crystals', cost)}` : `Locked until ${D.MAX_STARS}★`}</button>${docBox(def.id)}
        </div>`;
    }

    // 2.4: a maxed card's spare shards sell for credits (Kyber for secret cards).
    function sellHtml() {
      const o = root.QoL24 && root.QoL24.sellOffer(id);
      if (!o) return '';
      return `<div class="upgrade sell-shards">
          <b>${fmt(Player.unit(id).shards)} spare shards</b>
          <span class="muted">This card is fully maxed, so its extra shards can be sold.</span>
          <button class="btn btn-gold" type="button" data-sell-shards>Sell ${fmt(o.shards)} for ${o.kyber ? cur('crystals', o.kyber) : cur('credits', o.credits)}</button>
        </div>`;
    }

    function upgradePage() {
      const owned = Player.owns(id);
      if (!owned) {
        return `<div class="ipage-inner"><p class="eyebrow">Upgrades</p><h2>Not recruited</h2><p class="muted">Open crates in the Black Market or watch its Hot Stock to recruit ${esc(def.name)}.</p></div>`;
      }
      const u = Player.unit(id);
      const maxLevel = u.level >= D.MAX_LEVEL;
      const maxStars = u.stars >= D.MAX_STARS;
      const lvlCost = D.levelCost(u.level);
      const starNeed = maxStars ? 0 : D.STAR_COSTS[u.stars - 1];
      const starAur = Player.starTopUpCost(id);
      const kyb = root.JarJar27 ? root.JarJar27.kyber(id) : 0; // Jar Jar is promoted with Kyber
      const next = D.unitStats(def, Math.min(D.MAX_LEVEL, u.level + 1), u.stars, u.elite);
      const nowS = D.unitStats(def, u.level, u.stars, u.elite);
      return `<div class="ipage-inner">
        <p class="eyebrow">Upgrades</p>
        <h2>${esc(def.name)}</h2>
        <div class="upgrade">
          <b>Level ${u.level} / ${D.MAX_LEVEL}</b>
          <span class="muted">${maxLevel ? 'Max level reached.' : `Next level: Health ${fmt(nowS.hp)} → ${fmt(next.hp)}, Attack ${fmt(nowS.atk)} → ${fmt(next.atk)}`}</span>
          <button class="btn btn-primary" type="button" data-level data-id="${id}" ${maxLevel || Player.state.credits < lvlCost ? 'disabled' : ''}>${maxLevel ? 'Maxed' : `Train · ${cur('credits', lvlCost)}`}</button>
        </div>
        <div class="upgrade">
          <b>${stars(u.stars)}</b>
          <span class="muted">${maxStars ? 'Max stars reached.' : `Shards ${u.shards}/${starNeed}. ${Player.ingotLocked(id) ? (id === 'falcon_kessel' ? 'Make the Kessel Run again (12 Tower floors in a row in under 12 minutes) for more shards.' : 'Win its Monolith trial again for more shards.') : 'Duplicates and Hot Stock give shards.'}`}</span>
          ${maxStars ? '' : `<div class="shardbar ${u.shards >= starNeed ? 'ready' : ''}"><i style="width:${Math.min(100, (u.shards / starNeed) * 100)}%"></i></div>`}
          ${maxStars || !starAur ? `<button class="btn" type="button" data-star ${maxStars ? 'disabled' : ''}>${maxStars ? 'Maxed' : `Promote to ${u.stars + 1}★`}</button>`
            : kyb ? `<button class="btn btn-gold" type="button" data-star-ky ${Player.state.crystals < kyb ? 'disabled' : ''}>Promote to ${u.stars + 1}★ · ${cur('crystals', kyb)}</button>
          <span class="muted small">The only card in the galaxy you can promote with Kyber. ${u.shards ? `Uses your ${u.shards} shards; Kyber covers the rest.` : 'Extra copies bring the price down.'}</span>`
            : `<button class="btn btn-gold" type="button" data-star-aur ${Player.state.aurodium < starAur ? 'disabled' : ''}>Promote to ${u.stars + 1}★ · ${cur('aurodium', starAur)}</button>
          <span class="muted small">${u.shards ? `Uses your ${u.shards} shards; ingots cover the missing ${starNeed - u.shards}.` : 'No shards yet: ingots cover the whole promotion.'} Ingots come from bosses, new tower boss floors and the daily streak.</span>`}
        </div>
        ${eliteHtml()}
        ${sellHtml()}
      </div>`;
    }

    function ultPage() {
      const ult = D.abilitiesFor(def).find((ab) => ab.ultimate);
      // The whole page is the play button: tap anywhere to watch it.
      return `<div class="ipage-inner ult-page" data-watch role="button" tabindex="0" aria-label="Watch ${esc(ult ? ult.name : 'the ultimate')} in action">
        <p class="eyebrow">Ultimate</p>
        <h2>★ ${esc(ult ? ult.name : 'Ultimate')}</h2>
        ${ult ? `<p>${esc(ult.desc)}</p>${ult.quote ? `<q class="ult-quote">${esc(ult.quote)}</q>` : ''}` : ''}
        <div class="ult-preview">${portrait(def)}</div>
        <p class="muted small">Tap anywhere to play its full cutscene and ultimate in a training simulation. Nothing is spent or earned.</p>
      </div>`;
    }

    const labels = ['Stats', 'Card', 'Upgrades', 'Ultimate'];
    function body() {
      return `<div class="inspect">
        <div class="inspect-top">
          <button class="icon-btn" type="button" data-prev aria-label="Previous page">‹</button>
          <div class="pager">${labels.map((l, i) => `<button type="button" data-page="${i}" class="${i === page ? 'active' : ''}">${l}</button>`).join('')}</div>
          <button class="icon-btn" type="button" data-next aria-label="Next page">›</button>
        </div>
        <div class="inspect-stage" data-stage>
          <div class="inspect-track" style="transform:translateX(${-page * 100}%)">
            <div class="ipage">${statsPage()}</div>
            <div class="ipage">${cardPage()}</div>
            <div class="ipage">${upgradePage()}</div>
            <div class="ipage">${ultPage()}</div>
          </div>
        </div>
        <div class="insp-foot">
          <div class="insp-status">${msg ? `<span class="insp-msg" style="--k:${msg.n}">${esc(msg.text)}${msg.n > 1 ? ` <b>×${msg.n}</b>` : ''}</span>` : cards.length > 1 && pos() >= 0 ? `<span class="muted small">Card ${pos() + 1} of ${cards.length} · ${page === 3 ? 'swipe again for the next card' : 'swipe past Ultimate for the next card'}</span>` : ''}</div>
          <button class="btn insp-close" type="button" data-close>Close</button>
        </div>
      </div>`;
    }

    // Swiping off either end moves to the neighbouring card in the list.
    const switchCard = (nid, pg, dir) => {
      id = nid;
      def = D.UNIT_MAP[id];
      page = pg;
      flipped = false;
      msg = null;
      render();
      // The new cover deals in from the side with a little spin and a glint.
      const big = $('.ipage:nth-child(2) .bigcard', modal);
      if (big && motionOK()) {
        big.animate([
          { transform: `translateX(${dir * 70}%) rotateY(${dir * -55}deg) scale(.82)`, opacity: 0, filter: 'brightness(1.8)' },
          { transform: `translateX(${dir * -4}%) rotateY(${dir * 6}deg) scale(1.02)`, opacity: 1, filter: 'brightness(1.15)', offset: 0.7 },
          { transform: 'none', opacity: 1, filter: 'none' },
        ], { duration: 520, easing: 'cubic-bezier(.2,.9,.3,1)' });
        big.classList.remove('deal-glint');
        void big.offsetWidth;
        big.classList.add('deal-glint');
      }
      if (root.Sound) root.Sound.play('whoosh');
    };
    const go = (p) => {
      const i = pos();
      if (cards.length > 1 && i >= 0) {
        // Either way, land on the next card's cover art.
        if (p > 3) return switchCard(cards[(i + 1) % cards.length], 1, 1);
        if (p < 0) return switchCard(cards[(i - 1 + cards.length) % cards.length], 1, -1);
      }
      page = Math.max(0, Math.min(3, p));
      render();
    };
    const m = openModal(body(), {
      cls: 'inspect-modal',
      onClose: onChange,
      onKey: (e) => {
        if (e.key === 'ArrowLeft') go(page - 1);
        if (e.key === 'ArrowRight') go(page + 1);
      },
    });
    const modal = m.root.querySelector('.modal');
    function render() {
      modal.innerHTML = body();
      bindSwipe();
    }

    function bindSwipe() {
      const stage = $('[data-stage]', modal);
      let x0 = null;
      let moved = false;
      stage.addEventListener('pointerdown', (e) => {
        x0 = e.clientX;
        moved = false;
      });
      stage.addEventListener('pointerup', (e) => {
        if (x0 == null) return;
        const dx = e.clientX - x0;
        x0 = null;
        if (Math.abs(dx) > 45) {
          moved = true;
          go(page + (dx < 0 ? 1 : -1));
        }
      });
      stage.addEventListener('click', (e) => {
        if (moved) {
          e.stopPropagation();
          moved = false;
        }
      }, true);
    }

    // Something outside changed this card (training it by holding the button): draw it again.
    modal.addEventListener('inspect:refresh', () => { msg = null; render(); updateWallet(); });
    modal.addEventListener('click', (e) => {
      if (e.target.closest('[data-close]')) return m.close();
      if (e.target.closest('[data-watch]')) {
        const from = App.current;
        const params = App.params;
        m.close();
        return root.BattleUI.preview(id, () => { App.go(from, params, { keepScroll: true }); inspect(id, onChange, list); });
      }
      if (e.target.closest('[data-prev]')) return go(page - 1);
      if (e.target.closest('[data-next]')) return go(page + 1);
      const pg = e.target.closest('[data-page]');
      if (pg) return go(Number(pg.dataset.page));
      const card = e.target.closest('[data-flip]');
      if (card && !e.target.closest('.back ul')) {
        flipped = !flipped;
        card.classList.toggle('flipped', flipped);
        return;
      }
      const say = (kind, text) => {
        const now = performance.now();
        msg = msg && msg.kind === kind && now - msg.at < 1800 ? { kind, text, n: msg.n + 1, at: now } : { kind, text, n: 1, at: now };
      };
      if (e.target.closest('[data-level]') && Player.levelUp(id)) say('level', `Level ${Player.unit(id).level}!`);
      else if (e.target.closest('[data-star]') && Player.starUp(id)) say('star', `Promoted to ${Player.unit(id).stars}★!`);
      else if (e.target.closest('[data-star-ky]') && root.JarJar27 && root.JarJar27.kyberUp(id)) say('star', `Promoted to ${Player.unit(id).stars}★!`);
      else if (e.target.closest('[data-star-aur]') && Player.starUpAurodium(id)) say('star', `Promoted to ${Player.unit(id).stars}★!`);
      else if (e.target.closest('[data-elite]') && Player.eliteUp(id)) say('star', `${def.name} is now Elite!`);
      else if (e.target.closest('[data-sell-shards]') && root.QoL24) {
        const o = root.QoL24.sell(id);
        if (!o) return;
        toast(`Sold ${fmt(o.shards)} shards for ${o.kyber ? `${fmt(o.kyber)} Kyber` : `${fmt(o.credits)} credits`}.`);
        render();
        updateWallet();
        return;
      }
      else return;
      if (root.Sound) root.Sound.play('rankup');
      render();
      updateWallet();
    });
    modal.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-flip]')) {
        e.preventDefault();
        flipped = !flipped;
        e.target.classList.toggle('flipped', flipped);
      }
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-watch]')) {
        e.preventDefault();
        e.target.click();
      }
    });
    bindSwipe();
  }

  // ---------- Black Market ----------
  const MERCHANT_LINES = [
    'No questions asked, no refunds given.',
    'Fresh off an Imperial freighter. Don\'t ask which one.',
    'The Hutts take a cut. Everyone takes a cut.',
    'Feeling lucky? The Sabacc table is always open.',
  ];
  const PACK_COLOR = { recruit: '#4a8aff', squadron: '#9ab4d0', holocron: '#5ab4ff', strongbox: '#ff2a3a' };
  const PACK_ORIGIN = { recruit: 'Droid courier', squadron: 'Cloud City freezer', holocron: 'Jedi Archives', strongbox: 'Sith vault' };
  const oddsHtml = (o) => {
    const total = Object.values(o).reduce((a, b) => a + b, 0);
    const pct = (k) => `${((o[k] / total) * 100).toFixed(o[k] / total < 0.1 ? 1 : 0)}%`;
    return `<div class="odds">${o.common ? `<span class="c">C ${pct('common')}</span>` : ''}${o.rare ? `<span class="r">R ${pct('rare')}</span>` : ''}<span class="e">E ${pct('epic')}</span><span class="l">L ${pct('legendary')}</span>${o.mythic ? `<span class="m">M ${pct('mythic')}</span>` : ''}</div>`;
  };

  function timeLeft(ms) {
    const m = Math.max(0, Math.round(ms / 60000));
    return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`;
  }

  // Daily login streak: seven flip cards at the top of the Night Market.
  // The front only says which day it is, and each day looks rarer than the
  // last; tap a card to flip it and see exactly what it pays.
  const DAILY_EMBLEM = ['rank', 'blaster', 'kyber', 'sabacc', 'cubes', 'holocron', 'kybercrown'];
  function dailyRewardHtml(r) {
    const item = (html) => `<span class="dr-item">${html}</span>`;
    return [r.credits ? item(cur('credits', r.credits)) : '', r.crystals ? item(cur('crystals', r.crystals)) : '', r.aurodium ? item(cur('aurodium', r.aurodium)) : '',
      r.dice ? item(`${root.Icons.svg('sabacc')}<b>×${r.dice}</b>`) : '', r.charm ? item(`${root.Icons.svg('cubes')}<b>×${r.charm * 3}</b>`) : ''].join('');
  }

  function dailyPanel() {
    const st = Player.dailyStatus();
    const pos = st.claimed ? (st.streak - 1) % D.DAILY.length : st.dayIndex;
    const cells = D.DAILY.map((r, i) => {
      const state = i < pos ? 'done' : i === pos ? (st.claimed ? 'done today' : 'today') : 'future';
      return `<button class="daily-card tier-${i} ${state}" type="button" data-daily-card style="--i:${i}" aria-label="Day ${r.day} reward, tap to flip">
        <span class="dc-inner">
          <span class="dc-face dc-front">
            <span class="dc-rays"></span>
            <span class="dc-emblem">${root.Icons.svg(DAILY_EMBLEM[i])}</span>
            <span class="dc-day"><small>Day</small><b>${r.day}</b></span>
            ${state.includes('done') ? '<span class="dc-check">✓</span>' : ''}
          </span>
          <span class="dc-face dc-back">${dailyRewardHtml(r)}</span>
        </span>
      </button>`;
    }).join('');
    return `<div class="daily-panel ${st.claimed ? 'claimed' : 'ready'}" data-daily>
      <div class="daily-head">
        <div>
          <p class="eyebrow">Vekko's loyalty ledger</p>
          <h2 class="section-title">${root.Icons.svg('flame')} Daily Streak</h2>
        </div>
        <div class="daily-streak"><b>${st.streak}</b><span>days</span></div>
        <button class="btn btn-primary daily-claim" type="button" data-claim-daily ${st.claimed ? 'disabled' : ''}>${st.claimed ? 'Back tomorrow' : `Claim day ${pos + 1}`}</button>
      </div>
      <div class="daily-track">${cells}</div>
    </div>`;
  }

  function claimDailyFx(v) {
    const res = Player.claimDaily();
    if (!res) return;
    if (root.Sound) root.Sound.play('coins');
    const cell = $('.daily-card.today', v);
    updateWallet();
    if (cell && motionOK()) {
      cell.classList.add('claiming', 'flipped');
      const r = cell.getBoundingClientRect();
      for (let i = 0; i < 24; i++) {
        const c = document.createElement('i');
        c.className = 'daily-coin';
        c.style.left = r.left + r.width / 2 + 'px';
        c.style.top = r.top + r.height / 2 + 'px';
        document.body.appendChild(c);
        const a = Math.random() * Math.PI * 2;
        const d = 60 + Math.random() * 120;
        c.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d - 40}px)) scale(1)`, opacity: 1, offset: 0.6 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d + 60}px)) scale(.6)`, opacity: 0 }], { duration: 900 + Math.random() * 300, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => c.remove();
      }
    }
    toast(`Day ${res.streak} claimed! ${res.reward.label}.`);
    setTimeout(() => {
      const panel = $('[data-daily]', v);
      if (panel) panel.outerHTML = dailyPanel();
    }, motionOK() ? 1800 : 0);
  }

  // Five knocks on the merchant in quick succession open the way to the Monolith.
  const knocks = { n: 0, last: 0 };
  function knock(node) {
    const now = performance.now();
    if (now - knocks.last > 2200) knocks.n = 0;
    knocks.n += 1;
    knocks.last = now;
    node.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-2px)' }, { transform: 'translateX(2px)' }, { transform: 'translateX(0)' }], { duration: 160 });
    if (knocks.n === 5) {
      knocks.n = 0;
      enterSecret();
    }
  }

  function enterSecret() {
    Player.state.secret.found = true;
    Player.save();
    if (root.Sound) { root.Sound.play('glitch'); root.Sound.play('ult'); }
    if (!motionOK()) return App.go('secret');
    const lines = ['› Unknown signal intercepted', '› Coordinates match no star chart', '› Plotting a course beyond the map…', '› Arriving: The Monolith'];
    const node = el(`<div class="secret-load" role="status" aria-live="polite">
      <canvas class="sl-warp"></canvas>
      <div class="sl-box">
        <div class="sl-sigil"><i></i><i></i></div>
        <div class="sl-lines">${lines.map((l, i) => `<p style="--i:${i}">${esc(l)}</p>`).join('')}</div>
        <div class="sl-bar"><i></i></div>
      </div>
    </div>`);
    document.body.appendChild(node);
    hyperspace($('.sl-warp', node), '#c8a8ff');
    setTimeout(() => {
      node.classList.add('out');
      App.go('secret');
      setTimeout(() => node.remove(), 600);
    }, 3600);
  }

  Screens.secret = function () {
    const sec = Player.state.secret;
    const bossCard = (b) => {
      const def = D.UNIT_MAP[b.id];
      const wins = sec.beaten[b.id] || 0;
      const rewards = b.rewards.map((id) => D.UNIT_MAP[id]);
      const open = Player.secretOpen(b.id);
      const reqs = Player.secretReqs(b.id);
      return `<button class="secret-boss ${b.side} ${open ? '' : 'sealed'}" type="button" data-secret="${b.id}" ${open ? '' : 'aria-disabled="true"'}>
        <span class="sb-art">${Art.unitArt(def)}${open ? '' : `<span class="sb-seal">${root.Icons.svg('lock')}</span>`}</span>
        <span class="sb-body">
          <span class="eyebrow">${b.side === 'light' ? 'Trial of Light' : 'Trial of Shadow'} · Lv ${b.level} · 7★</span>
          <h3>${esc(b.name)}</h3>
          <span class="muted">${esc(def.name)}</span>
          <span class="sb-rewards">${rewards.map((r) => (wins ? `<span class="sb-reward got">${miniPortrait(r)} ${esc(r.name)}</span>` : `<span class="sb-reward">??? ${r.kind === 'ship' ? 'ship' : 'hero'}</span>`)).join('')}</span>
          <span class="sb-status">${wins ? `Defeated ${wins}× · win again for more shards` : esc(b.hint)}</span>
          ${open ? '' : `<span class="sb-reqs"><b>Sealed until</b>${reqs.map((r) => `<span class="sb-req ${r.ok ? 'ok' : ''}">${r.ok ? '✓' : root.Icons.svg('lock')} ${esc(r.label)}</span>`).join('')}</span>`}
          ${open ? `<span class="sb-cost ${Player.secretCost(b.id) ? '' : 'free'}">${Player.secretCost(b.id) ? `Entry ${cur('crystals', Player.secretCost(b.id))} · ${sec.fails[b.id]} defeat${sec.fails[b.id] === 1 ? '' : 's'}` : 'Entry free'}</span>` : ''}
        </span>
      </button>`;
    };
    const light = D.SECRET_BOSSES.filter((b) => b.side === 'light');
    const dark = D.SECRET_BOSSES.filter((b) => b.side === 'dark');
    const v = el(`<section class="view secret-zone">
      <div class="secret-hero"><canvas data-secret-env></canvas>
        <div class="secret-title"><p class="eyebrow">Beyond the map</p><h1>The Monolith</h1><p>${esc(D.SECRET_PLANET.blurb)} Four guardians keep what cannot be found anywhere else.</p></div>
        <button class="btn" type="button" data-leave>Leave</button>
      </div>
      <div class="secret-grid">
        <div class="secret-side light"><h2>${root.Icons.svg('jedi')} The Light</h2>${light.map(bossCard).join('')}</div>
        <div class="secret-side dark"><h2>${root.Icons.svg('sith')} The Dark</h2>${dark.map(bossCard).join('')}</div>
      </div>
      <p class="muted small">Terrain: ${esc(D.SECRET_PLANET.terrain.name)}. ${esc(D.SECRET_PLANET.terrain.desc)} Hazard: ${esc(D.SECRET_PLANET.hazard.desc)}</p>
    </section>`);
    requestAnimationFrame(() => { const c = $('[data-secret-env]', v); if (c) new root.Env(c, 'mortis', 'ground'); });
    celebrateFeat('secret_found');
    celebrateFeat('secret_all');
    v.addEventListener('click', (e) => {
      if (e.target.closest('[data-leave]')) return App.go('market');
      const b = e.target.closest('[data-secret]');
      if (b && !Player.secretOpen(b.dataset.secret)) {
        b.classList.remove('shake');
        void b.offsetWidth;
        b.classList.add('shake');
        if (root.Sound) root.Sound.play('glitch');
        return toast(`The way is sealed. ${Player.secretReqs(b.dataset.secret).filter((r) => !r.ok).map((r) => r.label).join(' · ')}.`);
      }
      if (b) App.go('squad', { type: 'secret', boss: b.dataset.secret });
    });
    return v;
  };

  Screens.market = function () {
    const s = Player.state;
    const luck = s.luck;
    const stock = Player.marketStock();
    const line = MERCHANT_LINES[Math.floor(Math.random() * MERCHANT_LINES.length)];
    const bets = D.LUCK.sabaccBets;
    const bet = bets[App.ui.betIndex] || bets[0];
    const shellBet = D.SHELL_BETS[App.ui.shellIndex || 0];
    const flash = Player.flashSale();

    const v = el(`<section class="view market">
      <div class="market-hero">
        <div class="market-merchant" data-merchant>${Art.merchantArt()}</div>
        <div class="market-copy">
          <p class="neon">SMUGGLER'S MOON</p>
          <h1>Nar Shaddaa Night Market</h1>
          <p class="market-sub">Vekko the Fence runs the back rooms of the Hutt Cartel's Red Sector. Everything is stolen, nothing is refundable.</p>
          <p class="muted">“${esc(line)}”</p>
          <div class="luck-row">
            <span class="luck-chip" title="Crates opened since your last Legendary">🎯 Legendary pity <b>${luck.pity}/${D.LUCK.pityCrates}</b></span>
            <span class="luck-chip ${luck.charmCrates ? 'on' : ''}" title="Boosted crates remaining">🎲 Chance Cubes <b>${luck.charmCrates}</b></span>
            <span class="luck-chip ${luck.dice ? 'on' : ''}" title="Boosted victory spins remaining">🎰 Loaded Dice <b>${luck.dice}</b></span>
          </div>
        </div>
      </div>

      ${dailyPanel()}

      <div class="section-head">
        <h2 class="section-title flash-title">⚡ Flash Sales</h2>
        <span class="countdown" data-countdown="${flash.endsAt}">--:--</span>
      </div>
      <div class="flash-grid">
        ${flash.items.map((it, i) => {
          const isPack = it.type === 'pack';
          const pack = isPack ? D.PACKS.find((pk) => pk.id === it.id) : null;
          const def = isPack ? null : D.UNIT_MAP[it.id];
          const key = Object.keys(it.cost)[0];
          return `<div class="flash-card ${it.sold ? 'sold' : ''}">
            <span class="flash-badge">-${it.discount}%</span>
            <div class="flash-art">${isPack ? Art.crateArt(pack.id) : portrait(def)}</div>
            <div class="flash-body">
              <p class="eyebrow">${isPack ? 'Crate deal' : `${D.RARITIES[def.rarity].label} shards`}</p>
              <h3>${isPack ? pack.name : esc(def.name)}</h3>
              <p class="muted small">${isPack ? pack.desc : Player.owns(def.id) ? `${it.shards} shards toward the next star.` : `Recruit ${esc(def.name)} right now.`}</p>
              <p class="flash-price"><s>${cur(key, it.full)}</s> ${cur(key, it.cost[key])}</p>
              <button class="btn btn-primary" type="button" data-flash="${i}" ${it.sold || !Player.canAfford(it.cost) ? 'disabled' : ''}>${it.sold ? 'Sold out' : 'Grab it'}</button>
            </div>
          </div>`;
        }).join('')}
      </div>

      <h2 class="section-title">Relics</h2>
      <div class="shop-grid">
        ${D.PACKS.map((p) => {
          const odds = Player.effectiveOdds(p);
          const total = Object.values(odds).reduce((a, b) => a + b, 0);
          const kicker = `${PACK_ORIGIN[p.id] || ''} · ${p.kind === 'character' ? 'Heroes' : p.kind === 'ship' ? 'Ships' : 'All'}`;
          return `
          <div class="pack pack-${p.id}" style="--pc:${PACK_COLOR[p.id] || '#5ab4ff'}">
            <div class="pack-stage">
              <i class="pack-beam"></i><i class="pack-ring"></i>
              ${Array.from({ length: 8 }, (_, k) => `<i class="pack-mote" style="--x:${10 + k * 11}%;--d:${(k * 0.37).toFixed(2)}s"></i>`).join('')}
              <div class="pack-art">${Art.crateArt(p.id)}</div>
              <i class="pack-floor"></i>
              ${p.guarantee ? `<span class="pack-badge">Guaranteed ${esc(D.RARITIES[p.guarantee].label)}</span>` : ''}
            </div>
            <div class="pack-info">
              <span class="pack-kicker">${kicker}</span>
              <h3>${p.name}</h3>
              <p>${p.desc}</p>
              <div class="odds-bar" aria-hidden="true">${Object.entries(odds).filter(([, v]) => v > 0).map(([k, v]) => `<i class="ob-${k}" style="flex:${v}" title="${D.RARITIES[k].label} ${((v / total) * 100).toFixed(1)}%"></i>`).join('')}</div>
              ${oddsHtml(odds)}
              ${luck.charmCrates && p.id !== 'strongbox' ? '<span class="tag glow">Chance Cubes active</span>' : ''}
              <button class="btn btn-primary pack-open" type="button" data-pack="${p.id}" ${Player.canAfford(p.cost) ? '' : 'disabled'}>Open · ${costLabel(p.cost)}</button>
            </div>
          </div>`;
        }).join('')}
      </div>

      <div class="section-head">
        <h2 class="section-title">Hot Stock</h2>
        <span class="muted">Restocks in ${timeLeft(stock.refreshAt - Date.now())} <button class="btn btn-small" type="button" data-reroll ${s.crystals < D.RESTOCK_KYBER ? 'disabled' : ''}>Restock now · ${cur('crystals', D.RESTOCK_KYBER)}</button></span>
      </div>
      <div class="stock-grid">
        ${stock.items.map((it, i) => {
          const def = D.UNIT_MAP[it.id];
          const owned = Player.owns(it.id);
          return `<div class="stock ${it.sold ? 'sold' : ''} rarity-${def.rarity}">
            ${it.hot ? '<span class="hot">HOT</span>' : ''}
            ${it.discount ? `<span class="discount">-${it.discount}%</span>` : ''}
            <button class="stock-art" type="button" data-inspect="${def.id}" aria-label="Inspect ${esc(def.name)}">${portrait(def)}</button>
            <div class="stock-body">
              <span class="muted">${owned ? `${it.shards} shards` : 'Recruit unit'}</span>
              ${it.discount ? `<s class="muted">${fmt(it.full)}</s>` : ''}
              <button class="btn btn-small ${it.sold ? '' : 'btn-primary'}" type="button" data-buy="${i}" ${it.sold || !Player.canAfford(it.cost) ? 'disabled' : ''}>${it.sold ? 'Sold' : costLabel(it.cost)}</button>
            </div>
          </div>`;
        }).join('')}
      </div>

      <div class="market-lower">
        <div class="panel">
          <h2 class="section-title">Lucky Charms</h2>
          ${D.CHARMS.map((c) => `<div class="charm">
            <span class="charm-icon">${c.id === 'chance_cube' ? '🎲' : '🎰'}</span>
            <div><b>${c.name}</b><p class="muted">${c.desc}</p></div>
            <button class="btn btn-small" type="button" data-charm="${c.id}" ${Player.canAfford(c.cost) ? '' : 'disabled'}>${costLabel(c.cost)}</button>
          </div>`).join('')}
          <div class="charm">
            <span class="charm-icon">${Art.ICONS.crystals}</span>
            <div><b>Kyber Exchange</b><p class="muted">Trade ${cur('crystals', D.EXCHANGE.crystals)} for ${cur('credits', D.EXCHANGE.credits)}.</p></div>
            <button class="btn btn-small" type="button" data-exchange ${s.crystals < D.EXCHANGE.crystals ? 'disabled' : ''}>Trade</button>
          </div>
        </div>
        <div class="panel sabacc">
          <h2 class="section-title">Sabacc Table</h2>
          <p class="muted">Place a bet, then pick one of three cards. Its multiplier decides your payout, from Bust to Idiot's Array (10×).</p>
          <div class="seg" data-bets>${bets.map((b, i) => `<button type="button" data-bet="${i}" class="${b === bet ? 'active' : ''}">${cur('credits', b)}</button>`).join('')}</div>
          <div class="sabacc-cards" data-sabacc>${[0, 1, 2].map((i) => `<button class="scard" type="button" data-pick="${i}" ${s.credits < bet ? 'disabled' : ''}><span>◈</span></button>`).join('')}</div>
          <p class="hint" data-sabacc-msg>${s.credits < bet ? 'Not enough credits for this bet.' : 'Pick a card.'}</p>
        </div>
        <div class="panel shell">
          <h2 class="section-title">Droid Shell Game</h2>
          <p class="muted">R2 hides a credit chip under one of three cups and shuffles. Guess the right cup to win ${D.SHELL_PAYOUT}× your bet.</p>
          <div class="seg">${D.SHELL_BETS.map((b, i) => `<button type="button" data-shell-bet="${i}" class="${b === shellBet ? 'active' : ''}">${cur('credits', b)}</button>`).join('')}</div>
          <div class="cups" data-cups>${[0, 1, 2].map((i) => `<button class="cup" type="button" data-cup="${i}" disabled><svg viewBox="0 0 60 60" aria-hidden="true"><path d="M12 52 L18 10 Q30 4 42 10 L48 52Z" fill="#8a929e"/><path d="M12 52 L18 10 Q24 7 30 7 L30 52Z" fill="#aab2be"/><rect x="8" y="50" width="44" height="6" rx="2" fill="#5d6674"/><rect x="18" y="22" width="24" height="4" fill="#2f5fb0"/><rect x="18" y="32" width="24" height="3" fill="#2f5fb0"/></svg></button>`).join('')}<span class="chip" data-chip>${Art.ICONS.credits}</span></div>
          <button class="btn btn-primary" type="button" data-shell-play ${s.credits < shellBet ? 'disabled' : ''}>Shuffle · ${cur('credits', shellBet)}</button>
          <p class="hint" data-shell-msg>Press shuffle, then pick a cup.</p>
        </div>
      </div>
    </section>`);

    startCountdowns(v);
    v.addEventListener('click', (e) => {
      if (e.target.closest('[data-merchant]')) return knock(e.target.closest('[data-merchant]'));
      if (e.target.closest('[data-claim-daily]')) return claimDailyFx(v);
      const dc = e.target.closest('[data-daily-card]');
      if (dc) { dc.classList.toggle('flipped'); if (root.Sound) root.Sound.play('whoosh'); return; }
      const p = e.target.closest('[data-pack]');
      if (p) {
        const results = Player.openPack(p.dataset.pack);
        if (!results) return toast('Not enough currency. Win battles to earn more.');
        updateWallet();
        packReveal(results, p.dataset.pack);
        return;
      }
      const ins = e.target.closest('[data-inspect]');
      if (ins) return inspect(ins.dataset.inspect);
      const buy = e.target.closest('[data-buy]');
      if (buy) {
        const r = Player.buyMarket(Number(buy.dataset.buy));
        if (r) packReveal([r], null, { slot: 'market' });
        return;
      }
      if (e.target.closest('[data-reroll]')) {
        if (Player.rerollMarket()) {
          toast('Fresh stock just arrived.');
          App.refresh();
        }
        return;
      }
      const charm = e.target.closest('[data-charm]');
      if (charm) {
        if (Player.buyCharm(charm.dataset.charm)) {
          toast(`${D.CHARMS.find((c) => c.id === charm.dataset.charm).name} active!`);
          App.refresh();
        }
        return;
      }
      if (e.target.closest('[data-exchange]') && Player.exchangeCrystals()) {
        toast('+1,000 credits');
        App.refresh();
        return;
      }
      const b = e.target.closest('[data-bet]');
      if (b) {
        App.ui.betIndex = Number(b.dataset.bet);
        App.refresh();
        return;
      }
      const pick = e.target.closest('[data-pick]');
      if (pick && !pick.disabled) return playSabacc(v, bet, Number(pick.dataset.pick));
      const fl = e.target.closest('[data-flash]');
      if (fl) {
        const r = Player.buyFlash(Number(fl.dataset.flash));
        if (r) {
          updateWallet();
          packReveal(r, null, { slot: 'market' });
        }
        return;
      }
      const sb = e.target.closest('[data-shell-bet]');
      if (sb) {
        App.ui.shellIndex = Number(sb.dataset.shellBet);
        return App.refresh();
      }
      if (e.target.closest('[data-shell-play]')) return shellShuffle(v, shellBet);
      const cup = e.target.closest('[data-cup]');
      if (cup && !cup.disabled) shellPick(v, shellBet, Number(cup.dataset.cup));
    });
    return v;
  };

  // Live countdown for flash sales; stops when the view is gone.
  function startCountdowns(v) {
    let seen = false;
    const tick = () => {
      if (!v.isConnected) {
        if (seen) clearInterval(timer);
        return;
      }
      seen = true;
      $$('[data-countdown]', v).forEach((n) => {
        const ms = Number(n.dataset.countdown) - Date.now();
        if (ms <= 0) {
          clearInterval(timer);
          App.refresh();
          return;
        }
        const m = Math.floor(ms / 60000);
        const sec = Math.floor((ms % 60000) / 1000);
        n.textContent = `Ends in ${m}:${String(sec).padStart(2, '0')}`;
        n.classList.toggle('urgent', ms < 120000);
      });
    };
    const timer = setInterval(tick, 1000);
    tick();
  }

  // Cosmetic shuffle: the chip is hidden, cups swap places, then you guess.
  function shellShuffle(v, bet) {
    if (Player.state.credits < bet) return toast('Not enough credits.');
    const cups = $$('.cup', v);
    const chip = $('[data-chip]', v);
    const btn = $('[data-shell-play]', v);
    btn.disabled = true;
    chip.classList.remove('show', 'win');
    cups.forEach((c) => c.classList.remove('lift', 'right', 'wrong'));
    $('[data-shell-msg]', v).textContent = 'Watch closely…';
    const order = [0, 1, 2];
    let step = 0;
    const swap = () => {
      const a = Math.floor(Math.random() * 3);
      let b = Math.floor(Math.random() * 3);
      if (b === a) b = (a + 1) % 3;
      [order[a], order[b]] = [order[b], order[a]];
      cups.forEach((c, i) => {
        const slot = order.indexOf(i);
        c.style.transform = `translateX(${(slot - i) * 100}%) translateY(${step % 2 ? -8 : 0}px)`;
      });
      step += 1;
      if (step < 9) setTimeout(swap, 170);
      else {
        cups.forEach((c) => { c.disabled = false; });
        $('[data-shell-msg]', v).textContent = 'Pick a cup!';
      }
    };
    setTimeout(swap, 150);
  }

  function shellPick(v, bet, cupIndex) {
    const cups = $$('.cup', v);
    const res = Player.shellGame(bet, cupIndex);
    if (!res) return toast('Not enough credits.');
    updateWallet();
    cups.forEach((c) => { c.disabled = true; });
    // Place the chip under whichever cup the house decided, then lift.
    const winner = res.won ? cupIndex : [0, 1, 2].filter((i) => i !== cupIndex)[Math.floor(Math.random() * 2)];
    const chip = $('[data-chip]', v);
    const cupRect = cups[winner].getBoundingClientRect();
    const boxRect = $('[data-cups]', v).getBoundingClientRect();
    chip.style.left = `${cupRect.left - boxRect.left + cupRect.width / 2}px`;
    chip.classList.add('show');
    cups[cupIndex].classList.add('lift', res.won ? 'right' : 'wrong');
    setTimeout(() => cups[winner].classList.add('lift'), 350);
    if (res.won) chip.classList.add('win');
    const msg = $('[data-shell-msg]', v);
    msg.innerHTML = res.won ? `Found it! You win ${cur('credits', res.won)}.` : 'Empty! R2 beeps smugly.';
    msg.className = `hint ${res.won ? 'good' : 'bad'}`;
    if (res.won) toast(`Shell game win! +${fmt(res.won)} credits`);
    setTimeout(() => {
      const b = $('[data-shell-play]', v);
      if (b) b.disabled = Player.state.credits < bet;
    }, 700);
  }

  function playSabacc(v, bet, pick) {
    const res = Player.sabacc(bet, pick);
    if (!res) return toast('Not enough credits.');
    updateWallet();
    const cards = $$('.scard', v);
    cards.forEach((c) => { c.disabled = true; });
    res.cards.forEach((card, i) => {
      setTimeout(() => {
        const c = cards[i];
        c.classList.add('revealed', i === pick ? 'picked' : 'other', card.mult >= 2 ? 'win' : card.mult === 0 ? 'bust' : 'meh');
        c.innerHTML = `<b>${card.mult}×</b><small>${esc(card.label)}</small>`;
      }, i === pick ? 0 : 450 + i * 150);
    });
    const msg = $('[data-sabacc-msg]', v);
    msg.innerHTML = res.net > 0 ? `You won ${cur('credits', res.won)}! (+${fmt(res.net)})` : res.net === 0 ? 'Push. You get your bet back.' : `The house wins. ${res.won ? `You keep ${cur('credits', res.won)}.` : 'Bust!'}`;
    msg.className = `hint ${res.net > 0 ? 'good' : res.net < 0 ? 'bad' : ''}`;
    if (res.cards[pick].mult >= 5) toast(`${res.cards[pick].label}! ${res.cards[pick].mult}× payout!`);
    setTimeout(() => {
      const again = el('<button class="btn btn-small" type="button">Deal again</button>');
      again.addEventListener('click', () => App.refresh());
      msg.appendChild(document.createTextNode(' '));
      msg.appendChild(again);
    }, 1000);
  }

  // ---------- Settings: sound, music and save data ----------
  function settings25(S, p, track, a) {
    const I = (n) => root.Icons.svg(n);
    const v = root.Changelog ? root.Changelog.UPDATES[0].v : '?';
    const tabs = [['sound', 'speaker', 'Sound'], ['display', 'settings', 'Display'], ['account', 'holocron', 'Account'], ['more', 'cubes', 'More']];
    let cur = 'sound';
    try { cur = sessionStorage.getItem('swcg-set-tab') || 'sound'; } catch (e) { /* storage blocked */ }
    if (!tabs.some((t) => t[0] === cur)) cur = 'sound';
    const pane = (k, html) => `<div class="st5-pane" data-pane="${k}" ${k === cur ? '' : 'hidden'}>${html}</div>`;
    const row = (k, icon, title, sub) => `<button class="st5-link" type="button" ${k}><span class="st5-li">${I(icon)}</span><span><b>${title}</b><small>${sub}</small></span><i aria-hidden="true">›</i></button>`;
    const sound = S ? `<section class="set-sec">
        <h3>${I('speaker')} Sound</h3>
        <div class="snd-row"><label class="switch"><input type="checkbox" data-pref="sfx" ${p.sfx ? 'checked' : ''}><i></i> Effects</label><input type="range" min="0" max="1" step="0.05" value="${p.sfxVol}" data-vol="sfxVol" aria-label="Effects volume"></div>
        <div class="snd-row"><label class="switch"><input type="checkbox" data-pref="music" ${p.music ? 'checked' : ''}><i></i> Music</label><input type="range" min="0" max="1" step="0.05" value="${p.musicVol}" data-vol="musicVol" aria-label="Music volume"></div>
        <button class="btn btn-small st5-ghost" type="button" data-test-sfx>${I('speaker')} Test sound</button>
      </section>
      <section class="set-sec">
        <h3>${I('sabacc')} Your own music</h3>
        <p class="muted small">Pick any audio file on this device to replace the built-in themes. It stays in this browser.</p>
        ${track('menu', 'Galaxy & menus')}
        ${track('battle', 'Battles')}
      </section>` : '<p class="muted small">Sound isn\'t available in this browser.</p>';
    const display = `${root.Perf ? root.Perf.settingsHtml() : ''}${root.Skins26 ? root.Skins26.settingsHtml() : ''}${root.Install ? root.Install.settingsHtml() : ''}`;
    const account = `${root.Account ? root.Account.settingsHtml() : ''}${root.FriendActivity ? root.FriendActivity.settingsHtml() : ''}${root.HNSettings27 ? root.HNSettings27() : ''}
      <section class="set-sec"><h3>${I('holocron')} Your game</h3>
        <div class="st5-tiles"><div><b>${a.level}</b><span>Commander level</span></div><div><b>${Object.keys(Player.state.units).length}<small>/${D.UNITS.length}</small></b><span>Cards</span></div><div><b>v${v}</b><span>Version</span></div><div><b>${root.Account && root.Account.meta() ? 'Cloud' : 'Device'}</b><span>${root.Account && root.Account.meta() ? 'Saved to your account' : 'Saved in this browser'}</span></div></div>
      </section>`;
    const more = `<section class="set-sec"><div class="st5-list">
        ${row('data-update-log', 'holocron', 'Update log', `What's new in v${v}`)}
        ${row('data-replay-tut', 'rank', 'Replay tutorial', 'Play the first missions again')}
        ${row('data-code-entry', 'kyber', 'Enter a code', 'Redeem a gift code')}
        ${root.Suggest && root.Suggest.settingsHtml() ? row('data-suggest', 'sabacc', 'Suggestion box', 'Send an idea to the team') : ''}
        ${root.Bugs ? root.Bugs.settingsRows(row) : ''}
      </div></section>
      <section class="set-sec st5-danger"><h3>Danger zone</h3><p class="muted small">Wipes every card, currency and badge on this device. This can't be undone.</p><button class="btn btn-danger btn-small" type="button" data-reset>Reset all progress</button></section>`;
    const m = openModal(`<div class="st5">
      <div class="set-head">${I('settings')}<div><p class="eyebrow">Command console</p><h2>Settings</h2></div></div>
      <div class="st5-tabs" role="tablist">${tabs.map(([k, ic, n]) => `<button type="button" role="tab" data-st5="${k}" aria-selected="${k === cur}">${I(ic)}<span>${n}</span></button>`).join('')}</div>
      <div class="st5-body">${pane('sound', sound)}${pane('display', display)}${pane('account', account)}${pane('more', more)}</div>
      <div class="modal-actions"><button class="btn btn-primary" type="button" data-close>Done</button></div></div>`, { cls: 'settings-modal st5-modal' });
    m.root.addEventListener('click', (e) => {
      const t = e.target.closest('[data-st5]');
      if (!t) return;
      cur = t.dataset.st5;
      try { sessionStorage.setItem('swcg-set-tab', cur); } catch (err) { /* storage blocked */ }
      m.root.querySelectorAll('[data-st5]').forEach((x) => x.setAttribute('aria-selected', x === t));
      m.root.querySelectorAll('[data-pane]').forEach((x) => { x.hidden = x.dataset.pane !== cur; });
    });
    bindSettings(m, S);
  }

  function settings() {
    const S = root.Sound;
    const p = S ? S.prefs : {};
    const track = (key, label) => `<div class="snd-track"><div><b>${label}</b><span class="muted small" data-status="${key}">${S.hasCustom(key) ? 'Using your file' : 'Original theme'}</span></div>
      <label class="btn btn-small">Choose file<input type="file" accept="audio/*" data-file="${key}" hidden></label>
      <button class="btn btn-small" type="button" data-clear="${key}" ${S.hasCustom(key) ? '' : 'disabled'}>Reset</button></div>`;
    const a = Player.state.account;
    // 2.5: the same settings, sorted into four tabs (only one shows at a time).
    if (root.Update25 && root.Update25.on()) return settings25(S, p, track, a);
    const m = openModal(`
      <div class="set-head">${root.Icons.svg('settings')}<div><p class="eyebrow">Command console</p><h2>Settings</h2></div></div>
      ${S ? `<section class="set-sec">
        <h3>${root.Icons.svg('speaker')} Sound</h3>
        <div class="snd-row"><label class="switch"><input type="checkbox" data-pref="sfx" ${p.sfx ? 'checked' : ''}><i></i> Effects</label><input type="range" min="0" max="1" step="0.05" value="${p.sfxVol}" data-vol="sfxVol" aria-label="Effects volume"></div>
        <div class="snd-row"><label class="switch"><input type="checkbox" data-pref="music" ${p.music ? 'checked' : ''}><i></i> Music</label><input type="range" min="0" max="1" step="0.05" value="${p.musicVol}" data-vol="musicVol" aria-label="Music volume"></div>
        <button class="btn btn-small" type="button" data-test-sfx>Test sound</button>
      </section>
      <section class="set-sec">
        <h3>${root.Icons.svg('sabacc')} Your own music</h3>
        <p class="muted small">Pick any audio file on this device to replace the built-in themes. It stays in this browser.</p>
        ${track('menu', 'Galaxy & menus')}
        ${track('battle', 'Battles')}
      </section>` : ''}
      ${root.Perf ? root.Perf.settingsHtml() : ''}
      ${root.FriendActivity ? root.FriendActivity.settingsHtml() : ''}
      ${root.HNSettings27 ? root.HNSettings27() : ''}
      ${root.Install ? root.Install.settingsHtml() : ''}
      ${root.Account ? root.Account.settingsHtml() : ''}
      ${root.Suggest ? root.Suggest.settingsHtml() : ''}
      ${root.Bugs ? root.Bugs.settingsHtml() : ''}
      <section class="set-sec">
        <h3>${root.Icons.svg('holocron')} Account</h3>
        <dl class="set-info">
          <div><dt>Commander level</dt><dd>${a.level}</dd></div>
          <div><dt>Cards collected</dt><dd>${Object.keys(Player.state.units).length}/${D.UNITS.length}</dd></div>
          <div><dt>Save data</dt><dd>${root.Account && root.Account.meta() ? 'Saved in this browser and to your account' : 'Saved automatically in this browser'}</dd></div>
          <div><dt>Game version</dt><dd data-ver>v${root.Changelog ? root.Changelog.UPDATES[0].v : '?'}</dd></div>
        </dl>
        <div class="settings-btns">
          <button class="btn" type="button" data-update-log>Update log</button>
          <button class="btn" type="button" data-replay-tut>Replay tutorial</button>
          <button class="btn" type="button" data-code-entry>Enter a code</button>
          <button class="btn btn-danger" type="button" data-reset>Reset all progress</button>
        </div>
      </section>
      <div class="modal-actions"><button class="btn btn-primary" type="button" data-close>Done</button></div>`, { small: true, cls: 'settings-modal' });
    bindSettings(m, S);
  }

  function bindSettings(m, S) {
    m.root.addEventListener('change', async (e) => {
      const pref = e.target.dataset.pref;
      if (pref) S.set(pref, e.target.checked);
      const key = e.target.dataset.file;
      if (key && e.target.files[0]) {
        await S.saveCustom(key, e.target.files[0]);
        $(`[data-status="${key}"]`, m.root).textContent = `Using ${e.target.files[0].name}`;
        $(`[data-clear="${key}"]`, m.root).disabled = false;
      }
    });
    if (root.Perf) root.Perf.bind(m.root);
    if (root.FriendActivity) root.FriendActivity.bind(m.root);
    if (root.Account) root.Account.bind(m.root, m);
    m.root.addEventListener('input', (e) => { if (e.target.dataset.vol) S.set(e.target.dataset.vol, Number(e.target.value)); });
    m.root.addEventListener('click', async (e) => {
      if (e.target.closest('[data-close]')) return m.close();
      if (e.target.closest('[data-test-sfx]')) { S.play('saber'); setTimeout(() => S.play('blaster'), 400); setTimeout(() => S.play('explosion'), 750); }
      const c = e.target.closest('[data-clear]');
      if (c) { await S.saveCustom(c.dataset.clear, null); $(`[data-status="${c.dataset.clear}"]`, m.root).textContent = 'Original theme'; c.disabled = true; }
      if (e.target.closest('[data-code-entry]')) { m.close(); return codeEntry(); }
      if (e.target.closest('[data-update-log]')) { m.close(); return root.Changelog && root.Changelog.showAll(); }
      if (e.target.closest('[data-replay-tut]')) {
        if (App.battleActive) return toast('Finish or retreat from the battle first.');
        m.close();
        Player.replayTutorial();
        root.Tutorial.start();
      }
      if (e.target.closest('[data-reset]')) {
        m.close();
        if (await confirmReset()) {
          // Wipe the save and everything kept beside it (badges already shown,
          // map position), then boot fresh: a new save always opens the tutorial.
          Player.startOver();
          try {
            for (const k of Object.keys(localStorage)) if (k.startsWith('swcg-') && k !== 'swcg-save-v1' && k !== 'swcg-battle-prefs') localStorage.removeItem(k);
          } catch (err) { /* storage blocked: the save itself is already reset */ }
          App.battleActive = false;
          location.reload();
        }
      }
    });
  }

  // ---------- Commander profile ----------
  // Tap the level chip: rank road, world badges, records, luck and feats.
  function achievements() {
    const s = Player.state;
    const st = s.stats;
    const owned = Object.keys(s.units).length;
    const worlds = D.PLANETS.filter((p) => Player.planetComplete(p.id)).length;
    const list = [
      { id: 'tutorial', icon: 'badge', tier: 1, name: 'Tutorial Complete', desc: 'Welcome to the galaxy', have: s.tutorial && (s.tutorial.done || s.tutorial.badge) ? 1 : 0, need: 1 },
      { icon: 'sabers', tier: 1, name: 'First Blood', desc: 'Win your first battle', have: st.battlesWon, need: 1 },
      { icon: 'trooper', tier: 3, name: 'Veteran', desc: 'Win 100 battles', have: st.battlesWon, need: 100 },
      { icon: 'planet', tier: 2, name: 'Liberator', desc: 'Liberate 5 worlds', have: worlds, need: 5 },
      { id: 'hero', icon: 'starbird', tier: 4, name: 'Hero of the Galaxy', desc: 'Liberate every world', have: worlds, need: D.PLANETS.length },
      { icon: 'deathstar', tier: 3, name: 'Big Game', desc: 'Defeat 5 bosses', have: Object.keys(s.bosses).length, need: 5 },
      { icon: 'holocron', tier: 3, name: 'Archivist', desc: 'Collect 50 cards', have: owned, need: 50 },
      { icon: 'sabacc', tier: 2, name: 'Crate Cracker', desc: 'Open 25 crates', have: st.packsOpened, need: 25 },
      { icon: 'kybercrown', tier: 4, name: 'Chosen One', desc: 'Pull a Mythic card', have: st.mythics || 0, need: 1 },
      { icon: 'cubes', tier: 3, name: 'Never Tell Me the Odds', desc: 'Hit a 5× luck spin', have: st.bestSpin >= 5 ? 1 : 0, need: 1 },
      { icon: 'spire', tier: 3, name: 'Climber', desc: 'Reach tower floor 20', have: s.tower.best || 0, need: 20 },
    ];
    // Secret feats stay off the list entirely until they are earned.
    if (s.secret.found) list.push({ id: 'secret_found', secret: true, tier: 5, icon: 'crescent', name: 'Into the Unknown', desc: 'Found the hidden way to the Monolith', have: 1, need: 1 });
    if (D.SECRET_BOSSES.every((b) => s.secret.beaten[b.id])) list.push({ id: 'secret_all', secret: true, tier: 6, icon: 'spark', name: 'Master of the Monolith', desc: 'Defeated all four trials beyond the map', have: 1, need: 1 });
    if (s.tutorial && s.tutorial.replays) {
      const lv = Math.min(9, s.tutorial.replays);
      list.push({ id: 'tutorial_again', secret: true, tier: 5, icon: 'badge', level: lv, name: `Back for More? · ${lv >= 9 ? 'MAX' : `Take ${lv + 1}`}`, desc: 'Oh, really? You just love the tutorial that much?', have: 1, need: 1 });
    }
    if (s.account.level >= D.MAX_ACCOUNT_LEVEL) list.push({ id: 'grinder', secret: true, tier: 7, icon: 'spire', name: 'Galactic Grinder', desc: 'New features coming soon', have: 1, need: 1 });
    for (const f of HOOKS.feats) list.push(...f(s));
    for (const f of HOOKS.post) { try { f(list, s); } catch (e) { /* a bad hook never hides badges */ } }
    return list;
  }

  // Extension points for content modules: extra feats, crests, showcase
  // scenes, custom card reveals, end-of-battle checks and code redemption.
  const HOOKS = { feats: [], post: [], crests: {}, scenes: {}, reveal: null, battleEnd: [], redeem: null, codeLength: 10 };

  // Settings > Enter a code. One real text field (so phone keyboards, paste
  // and autocorrect can't scatter letters across boxes) drawn as letter
  // squares that grow as you type: 3 to start, up to the longest code.
  function codeEntry() {
    const MAX = HOOKS.codeLength;
    const MIN = 3;
    const node = el(`<div class="code-entry" role="dialog" aria-label="Enter a code">
      <div class="ce-panel">
        <p class="eyebrow">Command Console</p><h3>Enter a code</h3>
        <label class="ce-field"><input class="ce-in" maxlength="${MAX + 4}" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" inputmode="text" enterkeyhint="go" aria-label="Code" data-ce-in><span class="ce-slots" data-slots aria-hidden="true"></span></label>
        <p class="ce-msg muted small" data-msg>&nbsp;</p>
        <div class="modal-actions"><button class="btn" type="button" data-ce-close>Close</button><button class="btn btn-primary" type="button" data-ce-go>Submit</button></div>
      </div>
    </div>`);
    document.body.appendChild(node);
    const input = node.querySelector('[data-ce-in]');
    const slots = node.querySelector('[data-slots]');
    const clean = () => input.value.replace(/[^a-z0-9]/gi, '').toUpperCase().slice(0, MAX);
    const draw = () => {
      const v = clean();
      if (input.value !== v) input.value = v;
      const n = Math.min(MAX, Math.max(MIN, v.length + 1));
      const focused = document.activeElement === input;
      // Squares are added or removed one at a time, so only a new one pops in.
      while (slots.children.length < n) slots.appendChild(document.createElement('i'));
      while (slots.children.length > n) slots.lastChild.remove();
      [...slots.children].forEach((b, i) => {
        b.className = `ce-box ${i < v.length ? 'on' : ''} ${focused && i === Math.min(v.length, MAX - 1) ? 'cur' : ''}`;
        b.textContent = v[i] || '';
      });
    };
    const close = () => { node.classList.add('out'); setTimeout(() => node.remove(), 250); };
    const submit = () => {
      const code = clean();
      const ok = code.length >= MIN && HOOKS.redeem && HOOKS.redeem(code);
      if (ok) { close(); return; }
      node.querySelector('.ce-panel').classList.remove('shake'); void node.offsetWidth; node.querySelector('.ce-panel').classList.add('shake');
      node.querySelector('[data-msg]').textContent = code.length < MIN ? `Type at least ${MIN} letters.` : 'Nothing happens…';
      if (root.Sound) root.Sound.play('defeat');
    };
    input.addEventListener('input', () => { node.querySelector('[data-msg]').innerHTML = '&nbsp;'; draw(); });
    input.addEventListener('focus', draw);
    input.addEventListener('blur', draw);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
    node.querySelector('[data-ce-close]').addEventListener('click', close);
    node.querySelector('[data-ce-go]').addEventListener('click', submit);
    node.addEventListener('click', (e) => { if (e.target === node) close(); });
    draw();
    setTimeout(() => input.focus(), 60);
  }

  // ---------- Achievement showcases ----------
  // Tapping an earned feat replays its badge moment. The harder it was to
  // earn, the bigger the show; the two secret feats get a full cutscene.
  const FEAT_TIER = [null, ['Bronze', '#d08a4a', '#5a2e10'], ['Silver', '#dfe6ee', '#5a6676'], ['Credit', '#ffd23f', '#7a5200'], ['Kyber', '#7cd0ff', '#123a6a'], ['Secret', '#ffffff', '#3a1060'], ['Secret', '#ffffff', '#3a1060'], ['Legendary', '#ffb347', '#6a2a00']];
  // Crests and medals are drawn as SVG and animated with SVG's own animation
  // elements (not CSS transforms), so every browser, iPhone Safari included,
  // spins and pulses each part around the right point.
  let crestSeq = 0;
  const A = {
    spin: (dur, rev) => (motionOK() ? `<animateTransform attributeName="transform" type="rotate" from="${rev ? 360 : 0} 0 0" to="${rev ? 0 : 360} 0 0" dur="${dur}s" repeatCount="indefinite"/>` : ''),
    rock: (deg, cx, cy, dur) => (motionOK() ? `<animateTransform attributeName="transform" type="rotate" values="0 ${cx} ${cy};${deg} ${cx} ${cy};0 ${cx} ${cy}" dur="${dur}s" repeatCount="indefinite"/>` : ''),
    fade: (values, dur, begin = 0) => (motionOK() ? `<animate attributeName="opacity" values="${values}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>` : ''),
    pop: (dur, begin = 0, peak = 1.3) => (motionOK() ? `<animateTransform attributeName="transform" type="scale" values="1;1;${peak};1" keyTimes="0;.7;.8;1" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>` : ''),
    twist: (dur) => (motionOK() ? `<animateTransform attributeName="transform" type="rotate" values="0;45;0" dur="${dur}s" repeatCount="indefinite"/>` : ''),
    shine: (from, to, dur, begin = 0.8) => (motionOK() ? `<animate attributeName="x" values="${from};${to};${to}" keyTimes="0;.55;1" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>` : ''),
    dash: (len, dur, begin) => (motionOK() ? `<animate attributeName="stroke-dashoffset" from="${len}" to="0" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>` : ''),
  };
  // Shared glow (blur + original) and soft blur filters.
  const glowDefs = (u) => `<filter id="${u}f" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><filter id="${u}bl" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3"/></filter>`;
  const gold = (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c8"/><stop offset=".35" stop-color="#ffd23f"/><stop offset=".7" stop-color="#a86f08"/><stop offset="1" stop-color="#ffe98a"/></linearGradient>`;
  const ribbon = (u, word, dark = '#3a2400', tail = '#7a5200') => `<path d="M-50,77 H-72 L-63,86 L-72,95 H-50Z M50,77 H72 L63,86 L72,95 H50Z" fill="${tail}" stroke="${dark}" stroke-width="1"/>
      <rect x="-54" y="72" width="108" height="20" rx="2" fill="url(#${u}g)" stroke="${dark}" stroke-width="1.2"/>
      <text y="86.5" text-anchor="middle" font-size="11.5" font-weight="800" letter-spacing="4.5" fill="${dark}" font-family="inherit">${word}</text>`;
  // Icon glyphs are drawn straight into the medal (a nested <svg> would pick up
  // the .swi CSS size and shrink to 1em).
  const iconIn = (name, size, color) => {
    const inner = root.Icons.svg(name).replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
    return `<g transform="translate(${-size / 2},${-size / 2}) scale(${size / 24})" fill="${color}" color="${color}">${inner}</g>`;
  };

  // Full-colour currency art (credit chip, Kyber crystal) for the Credit and Kyber medals.
  const artIn = (key, size) => {
    const inner = root.Art.ICONS[key].replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
    return `<g transform="translate(${-size / 2},${-size / 2}) scale(${size / 24})">${inner}</g>`;
  };

  // Master of the Monolith: wings of light and dark, crossed sabers, a split
  // Monolith and one gem per trial.
  const monolithCrest = () => {
    const u = `mc${++crestSeq}`;
    const rays = Array.from({ length: 16 }, (_, k) => `<polygon points="0,${k % 2 ? -84 : -99} 4.5,0 -4.5,0" transform="rotate(${k * 22.5})"/>`).join('');
    const wing = `<g>${A.rock(-5, -58, 0, 3.2)}${[-34, -14, 6, 26].map((a, k) => `<g transform="translate(-58,${k * 4 - 6}) rotate(${a})"><ellipse cx="-24" rx="${30 - k * 3}" ry="7.5"/></g>`).join('')}</g>`;
    const gems = [['#4aa8ff', -135], ['#ff2a3a', -45], ['#c77dff', 45], ['#7cffb0', 135]].map(([c, a], k) => {
      const r = (a * Math.PI) / 180;
      return `<g transform="translate(${(Math.cos(r) * 74).toFixed(1)},${(Math.sin(r) * 74).toFixed(1)})"><path d="M0,-10 L7.5,0 L0,10 L-7.5,0Z" fill="${c}" stroke="url(#${u}g)" stroke-width="2" filter="url(#${u}f)">${A.pop(2.8, k * 0.35)}</path></g>`;
    }).join('');
    const saber = (x1, color, hum) => `<line x1="${x1}" y1="56" x2="${-x1 * 74 / 56}" y2="-74" stroke="${color}" stroke-width="10" opacity=".7" filter="url(#${u}bl)"/><line x1="${x1}" y1="56" x2="${-x1 * 74 / 56}" y2="-74" stroke="#fff" stroke-width="4.5">${A.fade('1;.8;1', hum)}</line>`;
    return `<svg class="mc" viewBox="-100 -100 200 200" aria-hidden="true">
      <defs>${gold(`${u}g`)}${glowDefs(u)}
        <radialGradient id="${u}n" cy=".42"><stop offset="0" stop-color="#4a2a8a"/><stop offset=".55" stop-color="#170f30"/><stop offset="1" stop-color="#05040a"/></radialGradient>
        <linearGradient id="${u}m" x1="0" x2="1"><stop offset="0" stop-color="#9ad4ff"/><stop offset=".5" stop-color="#1e5cc8"/><stop offset=".5" stop-color="#b01a26"/><stop offset="1" stop-color="#ff7a7a"/></linearGradient>
        <linearGradient id="${u}b" x1="1" x2="0"><stop offset="0" stop-color="#bfe4ff"/><stop offset="1" stop-color="#2a6ad0"/></linearGradient>
        <linearGradient id="${u}r" x1="1" x2="0"><stop offset="0" stop-color="#ffc4c4"/><stop offset="1" stop-color="#c8202a"/></linearGradient>
        <linearGradient id="${u}s" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
        <radialGradient id="${u}h"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".45" stop-color="#c8a8ff" stop-opacity=".35"/><stop offset="1" stop-color="#c8a8ff" stop-opacity="0"/></radialGradient>
        <clipPath id="${u}c"><circle r="66"/></clipPath>
      </defs>
      <circle r="99" fill="url(#${u}h)">${A.fade('1;.55;1', 3.2)}</circle>
      <g fill="url(#${u}g)" opacity=".45">${A.spin(40)}${rays}</g>
      <g fill="url(#${u}b)" stroke="#0a1a3a" stroke-width=".8">${wing}</g>
      <g transform="scale(-1,1)"><g fill="url(#${u}r)" stroke="#3a0a10" stroke-width=".8">${wing}</g></g>
      <g stroke-linecap="round">${saber(-56, '#4aa8ff', 0.14)}${saber(56, '#ff2a3a', 0.17)}
        <line x1="-72" y1="72" x2="-56" y2="56" stroke="#9aa4b4" stroke-width="7"/><line x1="72" y1="72" x2="56" y2="56" stroke="#9aa4b4" stroke-width="7"/></g>
      <circle r="74" fill="url(#${u}n)" stroke="url(#${u}g)" stroke-width="6"/>
      <g fill="#fff">${Array.from({ length: 14 }, (_, k) => `<circle cx="${(Math.cos(k * 2.4) * (20 + (k * 17) % 40)).toFixed(1)}" cy="${(Math.sin(k * 2.4) * (20 + (k * 17) % 40)).toFixed(1)}" r="${k % 3 ? 0.8 : 1.4}">${A.fade('1;.3;1', 2.6, -(k % 5) * 0.5)}</circle>`).join('')}</g>
      <circle r="69" fill="none" stroke="url(#${u}g)" stroke-width="3" stroke-dasharray="1.5 5.5" opacity=".85">${A.spin(22, true)}</circle>
      <circle r="63" fill="none" stroke="url(#${u}g)" stroke-width="1.2" opacity=".7"/>
      <ellipse cy="-6" rx="22" ry="60" fill="url(#${u}h)">${A.fade('1;.5;1', 2.4)}</ellipse>
      <path d="M0,-63 L13,-47 L11,44 L-11,44 L-13,-47Z" fill="url(#${u}m)"/>
      <path d="M0,-63 L0,44 L11,44 L13,-47Z" fill="#000" opacity=".22"/>
      <path d="M0,-63 L13,-47 L-13,-47Z" fill="url(#${u}g)" stroke="#3a2400" stroke-width=".8"/>
      <path d="M-13,-47 H13" stroke="#3a2400" stroke-width="1.2"/>
      <path d="M0,-63 L13,-47 L11,44 L-11,44 L-13,-47Z" fill="none" stroke="url(#${u}g)" stroke-width="2" stroke-linejoin="round"/>
      <line x1="0" y1="-44" x2="0" y2="42" stroke="#fff" stroke-width="1.6" filter="url(#${u}f)">${A.fade('1;.45;1', 2.4)}</line>
      <g stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none" filter="url(#${u}f)">${A.fade('1;.45;1', 3)}
        <path d="M-6,-32 H6 M-4,-27 L4,-27"/><path d="M-5,-12 L0,-17 L5,-12"/><circle cy="4" r="4"/><path d="M-5,20 L5,26 M5,20 L-5,26"/>
      </g>
      <path d="M-18,44 H18 V50 H-18Z M-25,50 H25 V56 H-25Z" fill="url(#${u}g)" stroke="#3a2400" stroke-width=".8"/>
      <g clip-path="url(#${u}c)"><g transform="skewX(-20)"><rect x="-150" y="-100" width="46" height="200" fill="url(#${u}s)">${A.shine(-150, 150, 3.6)}</rect></g></g>
      ${gems}
      <g transform="translate(0,-76)"><path d="M0,-15 L3.5,-3.5 L15,0 L3.5,3.5 L0,15 L-3.5,3.5 L-15,0 L-3.5,-3.5Z" fill="#fff" stroke="url(#${u}g)" stroke-width="1.5" filter="url(#${u}f)">${A.twist(2)}</path></g>
      ${ribbon(u, 'MASTER')}
    </svg>`;
  };

  // Galactic Grinder (account level 50): a turning beskar cog around a
  // hyperspace core, the rank number, three chevrons and a Kyber shard on top.
  const grinderCrest = () => {
    const u = `gr${++crestSeq}`;
    const teeth = 22;
    const cog = Array.from({ length: teeth }, (_, k) => {
      const a = (k / teeth) * Math.PI * 2;
      const w = (Math.PI / teeth) * 0.55;
      const pt = (r, t) => `${(Math.cos(t) * r).toFixed(1)},${(Math.sin(t) * r).toFixed(1)}`;
      return `${k ? 'L' : 'M'}${pt(82, a - w * 1.6)} L${pt(94, a - w)} L${pt(94, a + w)} L${pt(82, a + w * 1.6)}`;
    }).join(' ') + 'Z';
    const rays = Array.from({ length: 24 }, (_, k) => `<polygon points="0,${k % 2 ? -88 : -100} 3.5,0 -3.5,0" transform="rotate(${k * 15})"/>`).join('');
    const warp = Array.from({ length: 20 }, (_, k) => {
      const a = (k / 20) * Math.PI * 2 + (k % 2) * 0.12;
      return `<line stroke-dasharray="10 70" x1="${(Math.cos(a) * 12).toFixed(1)}" y1="${(Math.sin(a) * 12).toFixed(1)}" x2="${(Math.cos(a) * 70).toFixed(1)}" y2="${(Math.sin(a) * 70).toFixed(1)}">${A.dash(80, 1.1, -((k * 7) % 10) * 0.12)}</line>`;
    }).join('');
    return `<svg class="mc gr" viewBox="-100 -100 200 200" aria-hidden="true">
      <defs>${gold(`${u}g`)}${glowDefs(u)}
        <linearGradient id="${u}t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f7fb"/><stop offset=".5" stop-color="#8a96a8"/><stop offset="1" stop-color="#3a4252"/></linearGradient>
        <radialGradient id="${u}c"><stop offset="0" stop-color="#5a2208"/><stop offset=".6" stop-color="#1e0a04"/><stop offset="1" stop-color="#060302"/></radialGradient>
        <radialGradient id="${u}e"><stop offset="0" stop-color="#fff4d0" stop-opacity=".9"/><stop offset=".35" stop-color="#ff9a2a" stop-opacity=".7"/><stop offset=".8" stop-color="#a8200a" stop-opacity=".25"/><stop offset="1" stop-color="#a8200a" stop-opacity="0"/></radialGradient>
        <radialGradient id="${u}h"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".7"/><stop offset=".5" stop-color="#ff7a1a" stop-opacity=".3"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></radialGradient>
        <clipPath id="${u}k"><circle r="70"/></clipPath>
      </defs>
      <circle r="99" fill="url(#${u}h)">${A.fade('1;.55;1', 3)}</circle>
      <g fill="url(#${u}g)" opacity=".4">${A.spin(50, true)}${rays}</g>
      <path d="${cog}" fill="url(#${u}t)" stroke="url(#${u}g)" stroke-width="2" stroke-linejoin="round">${A.spin(30)}</path>
      <g filter="url(#${u}f)" fill="none" stroke-linecap="round">
        <circle r="86" stroke="#ffb347" stroke-width="3" stroke-dasharray="46 494">${A.spin(2.6)}</circle>
        <circle r="86" stroke="#fff1c8" stroke-width="2" stroke-dasharray="22 518">${A.spin(3.9, true)}</circle>
      </g>
      <circle r="76" fill="url(#${u}c)" stroke="url(#${u}g)" stroke-width="6"/>
      <g clip-path="url(#${u}k)"><g stroke="#ffd9a0" stroke-width="1.6" stroke-linecap="round">${warp}</g></g>
      <circle r="46" fill="url(#${u}e)">${A.fade('1;.55;1', 2)}</circle>
      <circle r="69" fill="none" stroke="url(#${u}g)" stroke-width="1.2" opacity=".7"/>
      <text y="16" text-anchor="middle" font-size="62" font-weight="900" fill="url(#${u}g)" stroke="#3a1a00" stroke-width="2" paint-order="stroke" font-family="inherit" letter-spacing="-2" filter="url(#${u}f)">50</text>
      ${[0, 1, 2].map((k) => `<path d="M-17,0 L0,8 L17,0" transform="translate(0,${30 + k * 8})" fill="none" stroke="url(#${u}g)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${A.fade('.6;.6;1;.6', 2.2, k * 0.25)}</path>`).join('')}
      <g transform="translate(0,-82)"><path d="M0,-15 L7,-5 L5,13 L-5,13 L-7,-5Z" fill="#7cd0ff" stroke="#eaf8ff" stroke-width="1.5" stroke-linejoin="round" filter="url(#${u}f)">${A.pop(2.6, 0, 1.2)}</path></g>
      ${ribbon(u, 'GRINDER', '#2a1200', '#7a3a00')}
    </svg>`;
  };

  // Standard medals (Bronze, Silver, Credit, Kyber): a bevelled hex on a ribbon,
  // with more added the rarer it is: laurels from Silver; a credit chip,
  // sunburst and sparkles at Credit; a Kyber crystal, orbiting shards and a
  // crystal tip at Kyber.
  const RIBBON = [null, ['#8a2a1a', '#d08a4a'], ['#22407a', '#dfe6ee'], ['#a01a24', '#ffd23f'], ['#0f2e6e', '#7cd0ff']];
  const medalCrest = (x) => {
    const t = Math.max(1, Math.min(4, x.tier || 1));
    const [, m1, m2] = FEAT_TIER[t];
    const u = `md${++crestSeq}`;
    const hex = (r) => Array.from({ length: 6 }, (_, k) => { const a = ((k * 60 - 90) * Math.PI) / 180; return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`; }).join(' ');
    const star = (cx, cy, r) => { const p = []; for (let k = 0; k < 10; k++) { const a = ((k * 36 - 90) * Math.PI) / 180; const rr = k % 2 ? r * 0.45 : r; p.push(`${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`); } return `<polygon points="${p.join(' ')}" fill="${m1}" stroke="#1a1208" stroke-width="1"/>`; };
    const laurel = () => Array.from({ length: 7 }, (_, k) => {
      const a = ((128 + k * 15) * Math.PI) / 180;
      const x0 = Math.cos(a) * 74; const y0 = Math.sin(a) * 74;
      return `<ellipse cx="${x0.toFixed(1)}" cy="${y0.toFixed(1)}" rx="11" ry="4.6" transform="rotate(${(128 + k * 15 + 70).toFixed(0)} ${x0.toFixed(1)} ${y0.toFixed(1)})"/>`;
    }).join('');
    const [rb, rs] = RIBBON[t];
    const shards = t >= 4 ? Array.from({ length: 6 }, (_, k) => `<g transform="rotate(${k * 60}) translate(0,-90)"><path d="M0,-8 L4,-2 L3,7 L-3,7 L-4,-2Z" fill="#bfeaff" stroke="#fff" stroke-width=".8" filter="url(#${u}f)">${A.fade('1;.5;1', 1.8, -k * 0.3)}</path></g>`).join('') : '';
    const sparks = t >= 3 ? [[-62, -58], [64, -50], [-70, 30], [68, 40]].map(([sx, sy], k) => `<g transform="translate(${sx},${sy})"><path d="M0,-7 L1.6,-1.6 L7,0 L1.6,1.6 L0,7 L-1.6,1.6 L-7,0 L-1.6,-1.6Z" fill="#fff" filter="url(#${u}f)" opacity="0">${A.fade('0;1;0', 2.4, -k * 0.6)}</path></g>`).join('') : '';
    return `<svg class="mc md t${t}" viewBox="-100 -100 200 200" aria-hidden="true">
      <defs>${glowDefs(u)}
        <linearGradient id="${u}m" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".18" stop-color="${m1}"/><stop offset=".7" stop-color="${m2}"/><stop offset="1" stop-color="${m1}"/></linearGradient>
        <radialGradient id="${u}i" cy=".35"><stop offset="0" stop-color="${m1}" stop-opacity=".55"/><stop offset=".7" stop-color="${m2}"/><stop offset="1" stop-color="#0a0806"/></radialGradient>
        <radialGradient id="${u}h"><stop offset="0" stop-color="${m1}" stop-opacity=".55"/><stop offset="1" stop-color="${m1}" stop-opacity="0"/></radialGradient>
        <linearGradient id="${u}s" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
        <clipPath id="${u}c"><polygon points="${hex(62)}"/></clipPath>
      </defs>
      ${t >= 2 ? `<circle r="96" fill="url(#${u}h)">${A.fade('1;.5;1', 2.8)}</circle>` : ''}
      ${t >= 3 ? `<g fill="${m1}" opacity=".35">${A.spin(t >= 4 ? 24 : 36)}${Array.from({ length: 20 }, (_, k) => `<polygon points="0,${k % 2 ? -84 : -98} 4,0 -4,0" transform="rotate(${k * 18})"/>`).join('')}</g>` : ''}
      ${t >= 4 ? `<g>${A.spin(10)}${shards}</g><circle r="80" fill="none" stroke="#bfeaff" stroke-width="1" stroke-dasharray="2 9" opacity=".7">${A.spin(16, true)}</circle>` : ''}
      <g stroke="#1a1208" stroke-width="1">
        <path d="M-24,36 L-40,96 L-30,90 L-22,99 L-8,40Z" fill="${rb}"/><path d="M24,36 L40,96 L30,90 L22,99 L8,40Z" fill="${rb}"/>
        <path d="M-17,38 L-30,90 L-26,92 L-12,40Z" fill="${rs}" opacity=".8" stroke="none"/><path d="M17,38 L30,90 L26,92 L12,40Z" fill="${rs}" opacity=".8" stroke="none"/>
      </g>
      ${t >= 2 ? `<g fill="url(#${u}m)" stroke="#1a1208" stroke-width=".8">${laurel()}<g transform="scale(-1,1)">${laurel()}</g></g>` : ''}
      <polygon points="${hex(66)}" fill="#1a1208" opacity=".5" transform="translate(0,4)"/>
      <polygon points="${hex(64)}" fill="url(#${u}m)" stroke="#1a1208" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="${hex(53)}" fill="url(#${u}i)" stroke="${m1}" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="${hex(47)}" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="1"/>
      ${t >= 3 ? `<circle r="33" fill="#0a0806" opacity=".55" stroke="${m1}" stroke-width="1.5" stroke-opacity=".8"/>` : ''}
      <g filter="url(#${u}f)">${t === 3 ? artIn('credits', 60) : t === 4 ? artIn('crystals', 62) : iconIn(x.icon, 50, '#fff')}</g>
      <g clip-path="url(#${u}c)"><g transform="skewX(-20)"><rect x="-140" y="-100" width="40" height="200" fill="url(#${u}s)">${A.shine(-140, 140, 3.2)}</rect></g></g>
      ${t >= 4 ? `<g transform="translate(0,-66)"><path d="M0,-16 L8,-5 L6,13 L-6,13 L-8,-5Z" fill="#7cd0ff" stroke="#eaf8ff" stroke-width="1.5" stroke-linejoin="round" filter="url(#${u}f)">${A.pop(2.4, 0, 1.18)}</path></g>` : ''}
      ${sparks}
      <g>${Array.from({ length: t }, (_, k) => star((k - (t - 1) / 2) * 17, 74, 7)).join('')}</g>
    </svg>`;
  };
  // Back for More? (beating the tutorial again): a training remote bobbing
  // inside a rewind arrow that never stops turning backwards. Like a
  // progressive achievement it upgrades with every replay clear, from TAKE 2
  // up to a maxed-out TAKE 10, keeping the same core pieces throughout.
  const againLevel = () => Math.max(1, Math.min(9, (Player.state.tutorial && Player.state.tutorial.replays) || 1));
  const againCrest = (x) => {
    const lv = Math.max(1, Math.min(9, (x && x.level) || againLevel()));
    const take = lv + 1;
    const max = lv >= 9;
    const u = `ag${++crestSeq}`;
    const accent = lv >= 7 ? '#ffd23f' : '#7cd0ff';
    const nubs = [-60, -20, 20, 60, 120, 160, 200, 240].map((a) => { const r = (a * Math.PI) / 180; return `<circle cx="${(Math.cos(r) * 36).toFixed(1)}" cy="${(Math.sin(r) * 36).toFixed(1)}" r="3.2" fill="#2a303c" stroke="${lv >= 5 ? '#ffd23f' : '#9aa4b4'}" stroke-width="1"/>`; }).join('');
    const bob = motionOK() ? '<animateTransform attributeName="transform" type="translate" values="0 0;0 -5;0 0" dur="2.4s" repeatCount="indefinite"/>' : '';
    const pt = (r, deg) => { const t = (deg * Math.PI) / 180; return [(Math.cos(t) * r).toFixed(1), (Math.sin(t) * r).toFixed(1)]; };
    // Nine progress pips across the top of the ring, one lit per take earned.
    const pips = Array.from({ length: 9 }, (_, k) => { const [px, py] = pt(74, 210 + k * 15); const on = k < lv; return `<circle cx="${px}" cy="${py}" r="3.4" fill="${on ? accent : '#0a1420'}" stroke="${on ? '#fff' : '#3a4a5a'}" stroke-width="1" ${on ? `filter="url(#${u}f)"` : ''}/>`; }).join('');
    const laurel = () => Array.from({ length: 7 }, (_, k) => { const deg = 128 + k * 15; const [lx, ly] = pt(84, deg); return `<ellipse cx="${lx}" cy="${ly}" rx="11" ry="4.6" transform="rotate(${deg + 70} ${lx} ${ly})"/>`; }).join('');
    const wing = `<g>${A.rock(-5, -70, 0, 3.2)}${[-30, -10, 10, 30].map((a, k) => `<g transform="translate(-72,${k * 4 - 6}) rotate(${a})"><ellipse cx="-20" rx="${26 - k * 3}" ry="7"/></g>`).join('')}</g>`;
    const minis = lv >= 6 ? `<g>${A.spin(9)}${Array.from({ length: lv - 4 }, (_, k) => { const [mx, my] = pt(92, (360 / (lv - 4)) * k); return `<g transform="translate(${mx},${my})"><circle r="6" fill="url(#${u}m)" stroke="#1a1f26" stroke-width="1"/><circle r="1.6" fill="#ff3a4a"/></g>`; }).join('')}</g>` : '';
    const bolts = (lv >= 7 ? [[-26, 62, 0], [26, 62, 0.8], [0, 70, 1.6]] : [[-26, 62, 0]]).map(([bx, by, d]) => `<line x1="0" y1="20" x2="${bx}" y2="${by}" stroke="#ff3a4a" stroke-width="3" stroke-linecap="round" filter="url(#${u}f)" opacity="0">${A.fade('0;0;1;0', 2.4, -d)}</line>`).join('');
    const gems = max ? [['#4aa8ff', -135], ['#ff2a3a', -45], ['#c77dff', 45], ['#7cffb0', 135]].map(([c, deg], k) => { const [gx, gy] = pt(74, deg); return `<g transform="translate(${gx},${gy})"><path d="M0,-9 L7,0 L0,9 L-7,0Z" fill="${c}" stroke="#fff6c8" stroke-width="1.5" filter="url(#${u}f)">${A.pop(2.6, k * 0.3)}</path></g>`; }).join('') : '';
    return `<svg class="mc ag" viewBox="-100 -100 200 200" aria-hidden="true">
      <defs>${gold(`${u}g`)}${glowDefs(u)}
        <radialGradient id="${u}h"><stop offset="0" stop-color="${max ? '#ffffff' : accent}" stop-opacity=".65"/><stop offset=".55" stop-color="${max ? '#c77dff' : accent}" stop-opacity=".25"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient>
        <radialGradient id="${u}m" cx=".38" cy=".32"><stop offset="0" stop-color="#f4f7fb"/><stop offset=".45" stop-color="#9aa4b4"/><stop offset="1" stop-color="#2a303c"/></radialGradient>
        <radialGradient id="${u}c"><stop offset="0" stop-color="${lv >= 7 ? '#3a2a10' : '#14304e'}"/><stop offset="1" stop-color="#05080f"/></radialGradient>
        <linearGradient id="${u}w" x1="1" x2="0"><stop offset="0" stop-color="#eaf8ff"/><stop offset="1" stop-color="${accent}"/></linearGradient>
      </defs>
      <circle r="99" fill="url(#${u}h)">${A.fade('1;.5;1', 2.6)}</circle>
      ${lv >= 4 ? `<g fill="${accent}" opacity="${lv >= 7 ? 0.42 : 0.3}">${A.spin(lv >= 7 ? 22 : 34)}${Array.from({ length: 20 }, (_, k) => `<polygon points="0,${k % 2 ? -86 : -100} 4,0 -4,0" transform="rotate(${k * 18})"/>`).join('')}</g>` : ''}
      ${lv >= 8 ? `<g fill="url(#${u}w)" stroke="#0a1a3a" stroke-width=".8">${wing}</g><g transform="scale(-1,1)"><g fill="url(#${u}w)" stroke="#0a1a3a" stroke-width=".8">${wing}</g></g>` : ''}
      ${minis}
      ${lv >= 3 ? `<g fill="url(#${u}g)" stroke="#1a1208" stroke-width=".8">${laurel()}<g transform="scale(-1,1)">${laurel()}</g></g>` : ''}
      <circle r="74" fill="url(#${u}c)" stroke="url(#${u}g)" stroke-width="${lv >= 5 ? 8 : 6}"/>
      ${lv >= 5 ? `<circle r="79" fill="none" stroke="url(#${u}g)" stroke-width="1.5"/><g stroke="#3a2400" stroke-width="1.2">${Array.from({ length: 24 }, (_, k) => { const [a1, b1] = pt(71, k * 15); const [a2, b2] = pt(77, k * 15); return `<line x1="${a1}" y1="${b1}" x2="${a2}" y2="${b2}"/>`; }).join('')}</g>` : ''}
      <circle r="66" fill="none" stroke="${accent}" stroke-width="1" stroke-dasharray="3 6" opacity=".6">${A.spin(14)}</circle>
      <g filter="url(#${u}f)">${A.spin(lv >= 7 ? 3.5 : 5, true)}
        <path d="M0,-86 A86,86 0 1,1 -74.5,-43" fill="none" stroke="#7cd0ff" stroke-width="5" stroke-linecap="round"/>
        <path d="M-88,-50 L-74.5,-43 L-66,-58Z" fill="#7cd0ff" stroke="#7cd0ff" stroke-width="3" stroke-linejoin="round"/>
      </g>
      ${lv >= 2 ? `<g filter="url(#${u}f)">${A.spin(7)}<path d="M0,58 A58,58 0 1,1 50.2,29" fill="none" stroke="url(#${u}g)" stroke-width="3" stroke-linecap="round"/><path d="M58,34 L50.2,29 L45,40Z" fill="#ffd23f"/></g>` : ''}
      <g>${bob}
        <line x1="-10" y1="-36" x2="-16" y2="-50" stroke="#9aa4b4" stroke-width="2.5" stroke-linecap="round"/><line x1="10" y1="-36" x2="16" y2="-50" stroke="#9aa4b4" stroke-width="2.5" stroke-linecap="round"/>
        <circle r="38" fill="url(#${u}m)" stroke="#1a1f26" stroke-width="2"/>
        <path d="M-38,0 A38,10 0 0,0 38,0" fill="none" stroke="${lv >= 5 ? '#ffd23f' : '#1a1f26'}" stroke-width="${lv >= 5 ? 4 : 3}"/>
        <path d="M-38,0 A38,10 0 0,1 38,0" fill="none" stroke="#c8ced8" stroke-width="1" opacity=".6"/>
        ${nubs}
        <circle cx="0" cy="14" r="${max ? 7.5 : 6}" fill="${max ? '#fff' : '#ff3a4a'}" stroke="${max ? '#ff3a4a' : 'none'}" stroke-width="2" filter="url(#${u}f)">${A.fade('1;.3;1', 1.2)}</circle>
        ${bolts}
      </g>
      ${pips}
      ${gems}
      ${max ? `<g transform="translate(0,-92)"><path d="M0,-13 L3,-3 L13,0 L3,3 L0,13 L-3,3 L-13,0 L-3,-3Z" fill="#fff" stroke="url(#${u}g)" stroke-width="1.5" filter="url(#${u}f)">${A.twist(2)}</path></g>` : ''}
      ${ribbon(u, max ? 'MAXED' : 'AGAIN?', max ? '#3a0a10' : '#0a1a2a', max ? '#a01a24' : '#123a6a')}
      <g transform="translate(0,${max ? 62 : 63})"><rect x="-17" y="-8" width="34" height="13" rx="6.5" fill="#05080f" stroke="${accent}" stroke-width="1.5"/><text y="2.6" text-anchor="middle" font-size="9" font-weight="800" fill="${accent}" font-family="inherit">×${take}</text></g>
    </svg>`;
  };
  const CRESTS = { secret_all: () => monolithCrest(), grinder: () => grinderCrest(), tutorial_again: (x) => againCrest(x) };
  const featBadge = (x, cls = '') => {
    if (HOOKS.crests[x.id]) return `<div class="fs-badge master-crest ${cls}">${HOOKS.crests[x.id](x)}</div>`;
    if (CRESTS[x.id]) return `<div class="fs-badge master-crest ${cls}">${CRESTS[x.id](x)}</div>`;
    if (!x.secret) return `<div class="fs-badge medal-crest ${cls}" style="--m1:${FEAT_TIER[x.tier || 1][1]}">${medalCrest(x)}</div>`;
    return `<div class="fs-badge ${cls} secret" style="--m1:${FEAT_TIER[x.tier || 1][1]};--m2:${FEAT_TIER[x.tier || 1][2]}"><span class="fs-medal"><span class="fs-ico">${root.Icons.svg(x.icon)}</span></span></div>`;
  };

  function playFeat(x) { featQ.push(x); featNext(); }
  function playFeatBase(x) {
    if (HOOKS.scenes[x.id]) return HOOKS.scenes[x.id](x);
    if (x.secret) return featCutscene(x);
    const tier = x.tier || 1;
    if (root.Sound) { root.Sound.play(tier >= 4 ? 'reveal_legendary' : tier >= 3 ? 'reveal_epic' : 'reveal_rare'); if (tier >= 3) setTimeout(() => root.Sound.play('coins'), 350); }
    const node = el(`<div class="feat-show t-${tier}" role="dialog" aria-label="${esc(x.name)}" style="--m1:${FEAT_TIER[tier][1]}">
      ${tier >= 3 ? '<i class="fs-rays"></i>' : ''}
      ${Array.from({ length: tier }, (_, k) => `<i class="fs-ring" style="--k:${k}"></i>`).join('')}
      ${featBadge(x, 'pop')}
      ${Array.from({ length: tier * 10 }, (_, k) => `<i class="fs-spark" style="--a:${(k * 137.5) % 360}deg;--d:${(k % 7) * 0.06}s;--r:${18 + (k % 5) * 6}vmin"></i>`).join('')}
      <div class="fs-text"><span class="fs-kicker">${FEAT_TIER[tier][0]} achievement</span><b>${esc(x.name)}</b><span>${esc(x.desc)}</span></div>
      <span class="pc-skip">Tap to close</span>
    </div>`);
    document.body.appendChild(node);
    // A slower, bigger entrance, and it can't be tapped away until it has been read (about 3.5 seconds).
    node.classList.add('slow');
    const close = () => { node.classList.add('out'); setTimeout(() => { node.remove(); featNext(); }, 400); };
    setTimeout(() => { node.classList.add('can-close'); node.addEventListener('click', close); }, 3500);
  }
  // Badge pop-ups wait their turn: never during a battle, a crate or reward screen, a cutscene or any pop-up,
  // and only once the screen has stayed clear for a moment. One at a time.
  const featQ = [];
  let featBusy = false;
  const featClear = () => { const A = UI.App || {}; return !A.battleActive && A.current !== 'battle' && !(root.BattleUI && root.BattleUI.loadingScene) && !document.querySelector('.modal-backdrop, .walkout, .crate-cine, .pack-stage, .reveal-stage, .feat-show, .feat-cine, .rank-up, .tut-intro, .tut-coach, .hyperspace, .fx25-ov, .wp25, .tc-scene, .hv-ann, #sdg-host, .cs-host, .app-splash, .hc, .xt'); };
  function featNext() {
    if (featBusy) return; const x = featQ.shift(); if (!x) return; featBusy = true; let calm = 0;
    const t = setInterval(() => { calm = featClear() ? calm + 1 : 0; if (calm >= 5) { clearInterval(t); featBusy = false; playFeatNow(x); } }, 300);
  }
  function playFeatNow(x) { playFeatBase(x); if (!document.querySelector('.feat-show')) featNext(); }

  // SVG with its SMIL animations stripped: badge grids stay still and cheap; the
  // badge only animates once you tap it open.
  const stillSvg = (html) => String(html).replace(/<animate(?:Transform|Motion)?\b[^>]*\/>/g, '').replace(/<animate(?:Transform|Motion)?\b[^>]*>[\s\S]*?<\/animate(?:Transform|Motion)?>/g, '');
  // One badge, opened from a profile: it animates here, alone. A secret badge
  // shows its name only, never how it's earned.
  function badgePeek(x) {
    const got = x.have == null || x.have >= x.need;
    const kicker = x.secret ? 'Secret badge' : `${(FEAT_TIER[x.tier || 1] || FEAT_TIER[1])[0]} badge`;
    const note = HOOKS.badgeNote && HOOKS.badgeNote[x.id] ? HOOKS.badgeNote[x.id](x) : '';
    const text = x.secret && note === null ? '? ? ?' : x.secret ? `${note ? `<b class="sec-note">${esc(note)}</b><br>` : ''}How it's earned stays a secret.` : esc(x.desc || '');
    const prog = !got && x.need ? `<i class="peek-bar"><i style="width:${Math.round((Math.min(x.have, x.need) / x.need) * 100)}%"></i></i><b class="peek-n">${fmt(Math.min(x.have, x.need))} / ${fmt(x.need)}</b>` : '';
    const m = openModal(`<div class="sec-peek ${x.secret ? 'is-sec' : ''} ${got ? '' : 'locked'}">${featBadge({ ...x, desc: '' }, 'pop')}<span class="fs-kicker">${kicker}</span><h3>${esc(x.name)}</h3><p class="muted small">${text}</p>${prog}
      <div class="modal-actions" style="justify-content:center">${got && !x.secret && x.have != null ? '<button type="button" class="btn btn-ghost" data-replay>Watch again</button>' : ''}<button type="button" class="btn btn-primary" data-close>Close</button></div></div>`, { small: true, cls: 'sec-peek-modal' });
    m.root.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) m.close(); if (e.target.closest('[data-replay]')) { m.close(); playFeatNow(x); } }); // plays now, over the profile: the queue would wait for the profile to close
    return m;
  }
  const secretPeek = (x) => badgePeek({ ...x, secret: true });
  const secCss = document.createElement('style');
  secCss.textContent = '.sec-peek { display: grid; justify-items: center; gap: 6px; text-align: center; padding: 8px 0 0; } .sec-peek .fs-badge { position: static; width: 120px; height: 120px; margin: 0 auto 4px; animation: none; } .sec-peek h3 { margin: 0; } .sec-peek .fs-kicker { color: #ffd23f; letter-spacing: .14em; text-transform: uppercase; font-size: 11px; font-weight: 800; } .sec-peek.is-sec .fs-kicker { color: #3dffc8; } .sec-peek.locked .fs-badge { filter: grayscale(1) brightness(.6); animation: none; } .peek-bar { display: block; width: 70%; height: 6px; border-radius: 3px; background: #1b2436; overflow: hidden; } .peek-bar i { display: block; height: 100%; background: #5fd8ff; } .peek-n { font-size: 12px; color: #9fc4d8; }';
  document.head.appendChild(secCss);

  function featCutscene(x) {
    if (x.id === 'grinder') return grinderCutscene(x);
    if (x.id === 'tutorial_again') return againCutscene(x);
    const master = x.id === 'secret_all';
    const bosses = D.SECRET_BOSSES.map((b) => D.UNIT_MAP[b.id]);
    const node = el(`<div class="feat-cine ${master ? 'master' : ''}" role="dialog" aria-label="${esc(x.name)}">
      <canvas class="fc-env"></canvas>
      <div class="fc-veil"></div>
      <div class="fc-lines"><p style="--i:0">${master ? 'Four trials. Four guardians.' : 'Some paths appear on no star chart…'}</p><p style="--i:1">${master ? 'Light and dark, both bowed to you.' : '…and only the persistent find them.'}</p></div>
      <i class="fc-saber blue"></i><i class="fc-saber red"></i>
      ${master ? `<div class="fc-orbit">${bosses.map((b, k) => `<span class="fc-boss" style="--k:${k}">${portrait(b, { plate: false })}</span>`).join('')}</div>` : ''}
      <div class="fc-halves"><span class="fc-half l">${root.Icons.svg('jedi')}</span><span class="fc-half r">${root.Icons.svg('sith')}</span></div>
      <i class="fc-flash"></i>
      ${featBadge(x, 'fc-badge')}
      ${Array.from({ length: master ? 90 : 60 }, (_, k) => `<i class="fs-spark" style="--a:${(k * 137.5) % 360}deg;--d:${(k % 9) * 0.05}s;--r:${22 + (k % 6) * 7}vmin;--c:${k % 2 ? '#5ab4ff' : '#ff3a4a'}"></i>`).join('')}
      <div class="fs-text fc-text"><span class="fs-kicker">Secret achievement</span><b data-text="${esc(x.name)}">${esc(x.name)}</b><span>${esc(x.desc)}</span></div>
      <span class="pc-skip">Tap to skip</span>
    </div>`);
    document.body.appendChild(node);
    let env = null;
    if (motionOK()) { try { env = new root.Env($('.fc-env', node), 'mortis', 'ground'); } catch (e) { env = null; } }
    const S = root.Sound;
    const at = (ms, fn) => setTimeout(() => node.isConnected && fn(), ms);
    const base = master ? 1800 : 0;
    if (S) { S.play('glitch'); at(1600, () => S.play('ignite')); if (master) at(2200, () => S.play('ult')); at(3300 + base, () => { S.play('burst'); S.play('reveal_mythic'); }); }
    node.classList.add('play');
    let done = false;
    const close = () => { if (done) return; done = true; node.classList.add('out'); if (env) env.stop(); setTimeout(() => node.remove(), 500); };
    const reveal = (skip) => { node.classList.add('reveal'); if (skip) node.classList.add('skip'); node.querySelector('.pc-skip').textContent = 'Tap to close'; };
    node.addEventListener('click', () => (node.classList.contains('reveal') ? close() : reveal(true)));
    at(3300 + base, () => reveal(false));
  }

  // Galactic Grinder: a hyperspace jump while the rank counter races to 50.
  function grinderCutscene(x) {
    const top = D.MAX_ACCOUNT_LEVEL;
    const node = el(`<div class="feat-cine grinder" role="dialog" aria-label="${esc(x.name)}">
      <div class="fc-warp">${Array.from({ length: 64 }, (_, k) => `<i style="--a:${(k * 137.5) % 360}deg;--d:${((k * 13) % 20) * -0.05}s;--w:${1 + (k % 3)}px"></i>`).join('')}</div>
      <div class="fc-veil"></div>
      <div class="fc-lines"><p style="--i:0">Every battle. Every rank.</p><p style="--i:1">The grind becomes legend.</p></div>
      <div class="fc-count"><b>1</b><span>Account level</span></div>
      <i class="fc-flash"></i>
      ${featBadge(x, 'fc-badge')}
      ${Array.from({ length: 100 }, (_, k) => `<i class="fs-spark" style="--a:${(k * 137.5) % 360}deg;--d:${(k % 9) * 0.05}s;--r:${22 + (k % 6) * 7}vmin;--c:${k % 3 ? '#ffb347' : '#fff1c8'}"></i>`).join('')}
      <div class="fs-text fc-text"><span class="fs-kicker">Legendary achievement</span><b data-text="${esc(x.name)}">${esc(x.name)}</b><span>${esc(x.desc)}</span></div>
      <span class="pc-skip">Tap to skip</span>
    </div>`);
    document.body.appendChild(node);
    const S = root.Sound;
    const at = (ms, fn) => setTimeout(() => node.isConnected && fn(), ms);
    const count = $('.fc-count b', node);
    const REVEAL = 4600;
    if (S) { S.play('ult'); at(900, () => S.play('whoosh')); }
    // The counter eases in: slow first ranks, a blur through the middle, a heavy final hit.
    for (let n = 2; n <= top; n++) {
      const t = 1000 + 2600 * Math.pow((n - 1) / (top - 1), 0.7);
      at(t, () => { count.textContent = n; if (n % 10 === 0 && S) S.play(n === top ? 'rankup' : 'click'); if (n === top) count.parentNode.classList.add('hit'); });
    }
    node.classList.add('play');
    let done = false;
    const close = () => { if (done) return; done = true; node.classList.add('out'); setTimeout(() => node.remove(), 500); };
    const reveal = (skip) => {
      if (node.classList.contains('reveal')) return;
      node.classList.add('reveal'); if (skip) node.classList.add('skip');
      node.querySelector('.pc-skip').textContent = 'Tap to close';
      if (S) { S.play('burst'); S.play('reveal_legendary'); setTimeout(() => S.play('jackpot'), 400); }
    };
    node.addEventListener('click', () => (node.classList.contains('reveal') ? close() : reveal(true)));
    at(REVEAL, () => reveal(false));
  }

  // Back for More?: the tape rewinds to Rex, who is not impressed.
  function againCutscene(x) {
    const rex = D.UNIT_MAP.captain_rex;
    const takes = Math.min(10, (x.level || againLevel()) + 1);
    const node = el(`<div class="feat-cine again" role="dialog" aria-label="${esc(x.name)}">
      <div class="fa-vhs"></div>
      <span class="fa-tag fa-rew">◀◀ REWIND</span><span class="fa-tag fa-take">TAKE ${takes}</span>
      <div class="fa-rex">${portrait(rex, { plate: false })}</div>
      <div class="fa-lines">${takes >= 10 ? '<p style="--i:0">Wait…</p><p style="--i:1">Ten times, Commander. Ten.</p><p style="--i:2">Fine. You\'ve earned a place in the 501st.</p>' : '<p style="--i:0">Wait…</p><p style="--i:1">Commander, you\'ve clearly done this before.</p><p style="--i:2">You just love the tutorial that much?</p>'}</div>
      <i class="fc-flash"></i>
      ${featBadge(x, 'fc-badge')}
      ${Array.from({ length: 70 }, (_, k) => `<i class="fs-spark" style="--a:${(k * 137.5) % 360}deg;--d:${(k % 9) * 0.05}s;--r:${22 + (k % 6) * 7}vmin;--c:${k % 2 ? '#7cd0ff' : '#ffffff'}"></i>`).join('')}
      <div class="fs-text fc-text"><span class="fs-kicker">Secret achievement · ${takes >= 10 ? 'Maxed out' : `Take ${takes} of 10`}</span><b data-text="Back for More?">Back for More?</b><span>${esc(x.desc)}</span></div>
      <span class="pc-skip">Tap to skip</span>
    </div>`);
    document.body.appendChild(node);
    const S = root.Sound;
    const at = (ms, fn) => setTimeout(() => node.isConnected && fn(), ms);
    const REVEAL = 5200;
    if (S) { S.play('glitch'); at(300, () => S.play('whoosh')); at(1800, () => S.play('click')); at(3100, () => S.play('click')); at(4400, () => S.play('click')); }
    node.classList.add('play');
    let done = false;
    const close = () => { if (done) return; done = true; node.classList.add('out'); setTimeout(() => node.remove(), 500); };
    const reveal = (skip) => {
      if (node.classList.contains('reveal')) return;
      node.classList.add('reveal'); if (skip) node.classList.add('skip');
      node.querySelector('.pc-skip').textContent = 'Tap to close';
      if (S) { S.play('burst'); S.play('reveal_epic'); setTimeout(() => S.play('rankup'), 350); }
    };
    node.addEventListener('click', () => {
      if (!node.classList.contains('reveal')) return reveal(true);
      close();
      // TAKE 10: Rex himself joins up.
      if (x.rexUnlock) setTimeout(() => walkout(D.UNIT_MAP.captain_rex, 'secret', false, { exclusive: true, isNew: true }), 520);
    });
    at(REVEAL, () => reveal(false));
  }

  // The first time a feat is earned it plays by itself. Which ones have played lives in the save as well as on this
  // device, so logging in on another device (or after clearing storage) never replays them. A save from before
  // that counts everything it had already earned as seen, the first time it loads.
  const featLocal = () => { try { return JSON.parse(localStorage.getItem('swcg-feats-seen') || '[]'); } catch (e) { return []; } };
  function featSeenSet() { const st = Player.state; const l = featLocal(); return new Set([...l, ...(st && Array.isArray(st.featSeen) ? st.featSeen : [])]); }
  function seedFeatSeen(but) { try { const st = Player.state; if (!st || Array.isArray(st.featSeen)) return; let earned = []; try { earned = achievements().filter((a) => a.id && a.id !== but && a.have >= a.need).map((a) => a.id); } catch (e) { earned = []; } st.featSeen = [...new Set([...featLocal(), ...earned])]; } catch (e) { /* */ } }
  function addFeatSeen(id) { const l = featLocal(); if (!l.includes(id)) { l.push(id); try { localStorage.setItem('swcg-feats-seen', JSON.stringify(l)); } catch (e) { /* storage unavailable */ } }
    const st = Player.state; if (st) { if (!Array.isArray(st.featSeen)) st.featSeen = []; if (!st.featSeen.includes(id)) { st.featSeen.push(id); try { Player.save(); } catch (e) { /* */ } } } }
  if (Player && Player.load && !Player.load.__fs) { const pl = Player.load; Player.load = function () { const r = pl.apply(this, arguments); seedFeatSeen(); return r; }; Player.load.__fs = 1; }
  function markFeatSeen(id) { if (featSeenSet().has(id)) return; addFeatSeen(id); }

  function celebrateFeat(id) {
    seedFeatSeen(id);
    if (featSeenSet().has(id)) return;
    const x = achievements().find((a) => a.id === id);
    if (!x) return;
    addFeatSeen(id);
    setTimeout(() => playFeat(x), 700);
  }

  function badgeHtml(p, earned) {
    return `<div class="world-badge ${earned ? 'earned' : ''}" style="--pc:${p.color || '#ffd23f'}" title="${esc(p.name)}${earned ? ' liberated' : ''}">
      <div class="wb-medal"><canvas data-badge="${p.id}" width="64" height="64"></canvas>${earned ? '' : `<span class="wb-lock">${root.Icons.svg('lock')}</span>`}</div>
      <b>${esc(p.name)}</b>
    </div>`;
  }

  function profile() {
    const s = Player.state;
    const a = s.account;
    const st = s.stats;
    const need = D.xpToNext(a.level);
    const pct = a.level >= D.MAX_ACCOUNT_LEVEL ? 100 : Math.round((a.xp / need) * 100);
    const slotAt = {};
    D.SLOT_UNLOCKS.forEach((r) => { slotAt[r.level] = r; });
    // Features each level unlocks (Auto-repeat, Auto-continue, the HoloNet…), from the battle screen's list.
    const unlockAt = {};
    for (const t of (root.BattleUI && root.BattleUI.levelUnlocks ? root.BattleUI.levelUnlocks() : [])) if (!/^Squad slot/.test(t.name)) (unlockAt[t.level] = unlockAt[t.level] || []).push(t);
    const upcoming = Object.keys(unlockAt).map(Number).filter((lv) => lv > a.level).sort((x, y) => x - y).slice(0, 3);
    const road = Array.from({ length: D.MAX_ACCOUNT_LEVEL }, (_, i) => i + 1).map((lv) => {
      const r = D.levelReward(lv);
      const big = lv % 5 === 0;
      const slot = slotAt[lv];
      const state = lv < a.level ? 'done' : lv === a.level ? 'now' : 'todo';
      const unl = unlockAt[lv];
      return `<div class="rr-node ${state} ${big ? 'big' : ''} ${slot ? 'slot' : ''} ${unl ? 'unl' : ''}">
        <span class="rr-lv">${lv}</span>
        <span class="rr-gem">${root.Icons.svg(slot ? 'sabers' : unl ? 'bolt' : big ? 'kybercrown' : 'kyber')}</span>
        <span class="rr-rew">${lv === 1 ? 'Start' : slot ? `Squad slot ${slot.slot}` : `${fmt(r.credits)}¢${r.crystals ? ` · ${r.crystals} Kyber` : ''}`}</span>
        ${unl ? `<span class="rr-unl">${unl.map((t) => `<b>${lv <= a.level ? 'Unlocked' : 'Unlocks'}</b> ${esc(t.name)}`).join('<br>')}</span>` : ''}
      </div>`;
    }).join('');
    const ach = achievements();
    const achDone = ach.filter((x) => x.have >= x.need).length;
    const luck = s.luck;
    const won = st.battlesWon;
    const lost = st.battlesLost;
    const m = openModal(`
      <div class="pf-head">
        <div class="acct-ring big" style="--p:${pct}"><b>${a.level}</b><span>Level</span></div>
        <div class="pf-title">
          <p class="eyebrow">Commander profile</p>
          <h2>${a.level >= D.MAX_ACCOUNT_LEVEL ? 'Grand Master' : a.level >= 30 ? 'Fleet Admiral' : a.level >= 15 ? 'General' : a.level >= 6 ? 'Commander' : 'Captain'}</h2>
          <div class="pf-xp"><i style="width:${pct}%"></i></div>
          <p class="muted small">${a.level >= D.MAX_ACCOUNT_LEVEL ? 'Maximum rank reached.' : `${fmt(a.xp)} / ${fmt(need)} XP to level ${a.level + 1}`}</p>
        </div>
      </div>
      ${root.Account && root.Account.profileHtml ? root.Account.profileHtml() : ''}
      <div class="pf-tabs seg" role="tablist">
        <button type="button" class="active" data-pf="road">${root.Icons.svg('rank')} Rank road</button>
        <button type="button" data-pf="worlds">${root.Icons.svg('planet')} Worlds</button>
        <button type="button" data-pf="records">${root.Icons.svg('chart')} Records</button>
        <button type="button" data-pf="feats">${root.Icons.svg('trophy')} Feats <em>${achDone}/${ach.length}</em></button>
      </div>
      <div class="pf-pane active" data-pane="road">
        <p class="muted small">Every level pays out credits and Kyber. Every fifth level is a milestone.</p>
        ${upcoming.length ? `<div class="rr-next"><span class="eyebrow">Coming up</span>${upcoming.map((lv) => unlockAt[lv].map((t) => `<div class="rr-next-i"><b>Level ${lv}</b><span><em>${esc(t.name)}</em> ${esc(t.desc)}</span></div>`).join('')).join('')}</div>` : ''}
        <div class="rank-road" data-road>${road}</div>
      </div>
      <div class="pf-pane" data-pane="worlds">
        <p class="muted small">Liberate every stage on a world to earn its badge.</p>
        <div class="badge-grid">${D.PLANETS.map((p) => badgeHtml(p, Player.planetComplete(p.id))).join('')}</div>
      </div>
      <div class="pf-pane" data-pane="records">
        <div class="rec-grid">
          <div><b>${fmt(won)}</b><span>Battles won</span></div>
          <div><b>${won + lost ? Math.round((won / (won + lost)) * 100) : 0}%</b><span>Win rate</span></div>
          <div><b>${Object.keys(s.units).length}/${D.UNITS.length}</b><span>Cards collected</span></div>
          <div><b>${Object.keys(s.bosses).length}/${D.BOSS_ENCOUNTERS.length}</b><span>Bosses defeated</span></div>
          <div><b>${s.tower.best || 0}</b><span>Best tower floor</span></div>
          <div><b>${fmt(st.packsOpened)}</b><span>Crates opened</span></div>
          <div><b>${st.mythics || 0}</b><span>Mythics pulled</span></div>
          <div><b>${st.holos || 0}</b><span>Holo cards</span></div>
        </div>
        <h3 class="pf-sub">${root.Icons.svg('cubes')} Luck</h3>
        <div class="rec-grid">
          <div><b>${st.bestSpin}×</b><span>Best luck spin</span></div>
          <div><b>${luck.pity}/${D.LUCK.pityCrates}</b><span>Legendary pity</span></div>
          <div><b>${luck.charmCrates}</b><span>Chance Cube crates</span></div>
          <div><b>${luck.dice}</b><span>Loaded Dice spins</span></div>
        </div>
      </div>
      <div class="pf-pane" data-pane="feats">
        <div class="feat-list">${ach.map((x) => {
          const done = x.have >= x.need;
          return `<button type="button" class="feat ${done ? 'done' : ''} ${x.secret ? 'secret' : ''} t-${x.tier || 1}" data-feat="${ach.indexOf(x)}"><span class="feat-ico ${CRESTS[x.id] || HOOKS.crests[x.id] ? 'crest' : ''}">${stillSvg(HOOKS.crests[x.id] ? HOOKS.crests[x.id](x) : CRESTS[x.id] ? CRESTS[x.id](x) : root.Icons.svg(x.icon))}</span><div><b>${esc(x.name)}${x.secret ? ` <span class="feat-secret ${x.tier === 7 ? 'legend' : ''}">${x.tier === 7 ? 'Legendary' : 'Secret'}</span>` : ''}</b><span class="muted small">${x.secret ? (done ? 'A secret badge. How it\'s earned stays a secret.' : '???') : esc(x.desc)}</span><i class="feat-bar"><i style="width:${Math.min(100, (x.have / x.need) * 100)}%"></i></i></div><em>${done ? '✓' : `${fmt(Math.min(x.have, x.need))}/${fmt(x.need)}`}</em></button>`;
        }).join('')}</div>
      </div>
      <div class="modal-actions"><button class="btn btn-primary" type="button" data-close>Close</button></div>`, { cls: 'profile-modal' });
    if (root.Account && root.Account.bindProfile) root.Account.bindProfile(m.root, m);
    const roadEl = $('[data-road]', m.root);
    requestAnimationFrame(() => {
      const now = $('.rr-node.now', roadEl);
      if (now) roadEl.scrollLeft = now.offsetLeft - roadEl.clientWidth / 2 + now.offsetWidth / 2;
    });
    const drawBadges = () => $$('[data-badge]', m.root).forEach((c) => {
      if (c.dataset.drawn) return;
      c.dataset.drawn = 1;
      const ctx = c.getContext('2d');
      root.drawPlanetSphere(ctx, 32, 32, 22, c.dataset.badge, 1.2, { halo: 0.4 });
    });
    m.root.addEventListener('click', (e) => {
      if (e.target.closest('[data-close]')) return m.close();
      const fb = e.target.closest('[data-feat]');
      if (fb) {
        const x = ach[Number(fb.dataset.feat)];
        if (x.have >= x.need) return badgePeek(x);
        fb.classList.remove('shake');
        void fb.offsetWidth;
        fb.classList.add('shake');
        return toast(`${x.name}: ${fmt(Math.min(x.have, x.need))}/${fmt(x.need)}`);
      }
      const t = e.target.closest('[data-pf]');
      if (t) {
        $$('[data-pf]', m.root).forEach((b) => b.classList.toggle('active', b === t));
        $$('[data-pane]', m.root).forEach((pn) => pn.classList.toggle('active', pn.dataset.pane === t.dataset.pf));
        if (t.dataset.pf === 'worlds') drawBadges();
      }
    });
  }

  // ---------- Crate opening & card reveals ----------
  // The crate's build-up scales with the best card inside, and every card's
  // reveal scales with its own rarity, up to full-screen moments for
  // Legendary and Mythic pulls.
  const R_ORDER = { common: 0, rare: 1, epic: 2, legendary: 3, mythic: 4, secret: 4 };
  const R_COLOR = { common: '#9aa8bc', rare: '#4fa3ff', epic: '#b77bff', legendary: '#ffb938', mythic: '#ff2a5a', secret: '#e8f0ff' };

  function crateCinematic(packId, best) {
    return new Promise((resolve) => {
      if (!motionOK()) return resolve();
      const tier = R_ORDER[best];
      const mythic = best === 'mythic';
      // Mythic crates pretend to be rare until the very end.
      const shown = mythic ? 'rare' : best;
      const dur = [1300, 1500, 2000, 2800, 4200][tier];
      const node = el(`<div class="crate-cine tier-${tier}" style="--rc:${R_COLOR[shown]};--dur:${dur}ms" role="status" aria-label="Opening crate">
        <div class="cc-rays"></div>
        <div class="cc-glow"></div>
        <div class="cc-crate">${Art.crateArt(packId)}<i class="cc-crack c1"></i><i class="cc-crack c2"></i><i class="cc-crack c3"></i></div>
        <i class="cc-ring"></i>
        <div class="cc-label">${['Cracking the seal…', 'Something shines…', 'Rare energy detected…', 'LEGENDARY SIGNAL', 'Cracking the seal…'][tier]}</div>
        <span class="pc-skip">Tap to skip</span>
      </div>`);
      document.body.appendChild(node);
      if (root.Sound) {
        root.Sound.play('rumble', dur / 1000);
        [0.3, 0.5, 0.65].slice(0, tier + 1).forEach((k) => setTimeout(() => root.Sound.play('crack'), dur * k));
      }
      const crate = $('.cc-crate', node);
      const shake = Math.min(14, 2 + tier * 3);
      crate.animate(Array.from({ length: 12 }, (_, i) => ({ transform: `translate(${(i % 2 ? 1 : -1) * shake * (i / 12)}px, ${(i % 3 - 1) * shake * 0.4 * (i / 12)}px) rotate(${(i % 2 ? 1 : -1) * (i / 12) * (2 + tier)}deg) scale(${1 + i * 0.012})` })), { duration: dur * 0.85, easing: 'ease-in', fill: 'forwards' });
      let glitchTimer = null;
      if (mythic) {
        glitchTimer = setTimeout(() => {
          node.classList.add('glitch');
          if (root.Sound) root.Sound.play('glitch');
          node.style.setProperty('--rc', R_COLOR.mythic);
          $('.cc-label', node).innerHTML = '<b data-text="⚠ ANOMALY DETECTED">⚠ ANOMALY DETECTED</b>';
          node.insertAdjacentHTML('beforeend', `<svg class="cc-shatter" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M50 50 L12 4 M50 50 L88 10 M50 50 L96 62 M50 50 L70 98 M50 50 L22 94 M50 50 L2 46 M30 26 L40 20 M74 30 L84 40 M76 78 L62 84 M26 70 L16 62"/></svg>`);
        }, dur * 0.5);
      }
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        clearTimeout(glitchTimer);
        node.classList.add('burst');
        if (root.Sound) root.Sound.play('burst');
        const flash = el(`<div class="cc-flash" style="--rc:${R_COLOR[best]}"></div>`);
        document.body.appendChild(flash);
        setTimeout(() => flash.remove(), 700);
        setTimeout(() => { node.remove(); resolve(); }, 320);
      };
      node.addEventListener('click', finish);
      setTimeout(finish, dur);
    });
  }

  // FIFA-style walkout for Epic, Legendary and Mythic pulls: allegiance,
  // class, homeworld (or hyperspace for ships), then the card itself.
  const HOMEWORLD = {
    luke: 'tatooine', master_luke: 'tatooine', obi_wan: 'tatooine', r2d2: 'tatooine', c3po: 'tatooine', jawa: 'tatooine', tusken_raider: 'tatooine', boba_fett: 'tatooine', din_djarin: 'tatooine', grogu: 'tatooine',
    yoda: 'dagobah', han_solo: 'bespin', chewbacca: 'endor', ewok_warrior: 'endor', leia: 'hoth', rebel_soldier: 'hoth', rebel_medic: 'hoth', two_onebee: 'hoth',
    vader: 'mustafar', lord_vader: 'mustafar', darth_revan: 'exegol', starkiller: 'coruscant_siege', palpatine: 'exegol', kylo_ren: 'exegol', rey: 'exegol',
    k2so: 'scarif', death_trooper: 'scarif', tarkin: 'scarif', thrawn: 'scarif', grievous: 'geonosis', count_dooku: 'geonosis', b2_droid: 'geonosis', droideka: 'geonosis', battle_droid: 'geonosis', magnaguard: 'geonosis',
    mace_windu: 'coruscant', ahsoka: 'coruscant', clone_trooper: 'coruscant', hunter: 'coruscant', wrecker: 'coruscant', tech: 'coruscant', crosshair: 'coruscant', echo: 'coruscant', barriss: 'coruscant',
    cal_kestis: 'endor', bo_katan: 'coruscant_siege', sabine: 'tatooine', captain_rex: 'geonosis', hondo: 'bespin', savage_opress: 'mustafar', u_wing: 'scarif', upsilon_shuttle: 'exegol', hounds_tooth: 'tatooine',
    the_daughter: 'mortis', temple_guardian: 'mortis', the_son: 'mortis', darth_bane: 'mortis', ebon_hawk: 'mortis', sith_fury: 'mortis', arc_170: 'coruscant', delta7: 'coruscant', tie_defender: 'scarif', tie_silencer: 'exegol',
    anakin: 'mustafar', qui_gon: 'tatooine', padme: 'geonosis', lando: 'bespin', jango_fett: 'geonosis', asajj_ventress: 'mustafar', cad_bane: 'tatooine', moff_gideon: 'tatooine', n1_starfighter: 'coruscant', sith_infiltrator: 'tatooine',
    cassian_haulcraft: 'coruscant', mando_n1: 'tatooine',
    talzin: 'mustafar', nightsister_acolyte: 'mustafar', grand_inquisitor: 'coruscant_siege', second_sister: 'coruscant_siege', fifth_brother: 'coruscant_siege', seventh_sister: 'coruscant_siege', eighth_brother: 'coruscant_siege',
  };
  function homeworldOf(def) {
    const hw = HOMEWORLD[def.id] || def.home;
    if (hw && D.PLANET_MAP[hw]) return D.PLANET_MAP[hw];
    const found = D.PLANETS.find((p) => p.stages.some((s) => s.enemies.includes(def.id)));
    return found || D.PLANET_MAP[def.faction === 'light' ? 'hoth' : 'mustafar'];
  }
  const ROLE_NAMES = { attacker: 'Damage Dealer', tank: 'Tank', support: 'Support', healer: 'Healer' };

  function hyperspace(canvas, color) {
    const W = (canvas.width = innerWidth);
    const H = (canvas.height = innerHeight);
    const ctx = canvas.getContext('2d');
    const stars = Array.from({ length: 260 }, () => ({ a: Math.random() * Math.PI * 2, d: Math.random() * 0.2, v: 0.004 + Math.random() * 0.01 }));
    let speed = 0.3;
    const step = () => {
      if (!canvas.isConnected) return;
      ctx.fillStyle = 'rgba(2,3,10,0.35)';
      ctx.fillRect(0, 0, W, H);
      speed = Math.min(4, speed * 1.02);
      const R = Math.hypot(W, H) / 2;
      ctx.lineCap = 'round';
      for (const s of stars) {
        const d0 = s.d;
        s.d += s.v * speed;
        if (s.d > 1.1) { s.d = Math.random() * 0.05; s.a = Math.random() * Math.PI * 2; }
        const x0 = W / 2 + Math.cos(s.a) * d0 * R;
        const y0 = H / 2 + Math.sin(s.a) * d0 * R;
        const x1 = W / 2 + Math.cos(s.a) * s.d * R;
        const y1 = H / 2 + Math.sin(s.a) * s.d * R;
        ctx.strokeStyle = Math.random() < 0.15 ? color : 'rgba(210,230,255,0.9)';
        ctx.lineWidth = 0.6 + s.d * 2.4;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      }
      requestAnimationFrame(step);
    };
    step();
  }

  function walkout(def, rarity, holo, opts = {}) {
    return new Promise((resolve) => {
      if (!motionOK()) return resolve();
      const tier = R_ORDER[rarity];
      const mythic = rarity === 'mythic';
      // Exclusive cards from the Monolith get the longest show of all.
      // HoloNet cards (opts.holonet) get the normal reveal for their rarity with a
      // HoloNet beat, never the secret-card "Exclusive" one.
      const hn = !!opts.holonet && rarity !== 'secret';
      const ex = (!!opts.exclusive && !hn) || rarity === 'secret';
      const storm = mythic || ex;
      const ship = def.kind === 'ship';
      const planet = opts.world || homeworldOf(def);
      const side = def.faction === 'light';
      // ~8.5s total (9s for Mythic): three readable beats, then the card and its stats.
      const stepMs = ex ? 1700 : 1400;
      const steps = [
        ...(ex ? [{ kicker: 'From beyond the map', big: 'Exclusive', icon: `<span class="wo-role wo-holocron">${root.Icons.svg('holocron')}</span>`, tone: '#ffffff' }] : []),
        ...(hn ? [{ kicker: 'New HoloNet card', big: 'HoloNet', icon: `<span class="wo-role">${root.Icons.svg('holocron')}</span>`, tone: '#5fd8ff' }] : []),
        { kicker: 'Allegiance', big: side ? 'Light Side' : 'Dark Side', icon: `<span class="wo-saber" style="--sc:${side ? '#4aa8ff' : '#ff2a2a'}"></span>`, tone: side ? '#4aa8ff' : '#ff2a2a' },
        { kicker: ship ? 'Starship class' : 'Class', big: ROLE_NAMES[def.role] || def.role, icon: `<span class="wo-role">${D.ROLE_ICONS[def.role] || '✦'}</span>`, tone: R_COLOR[rarity] },
        { kicker: ship ? 'Jumping from' : 'Homeworld', big: ship ? 'Hyperspace' : planet.name, icon: ship ? '<span class="wo-role">✈</span>' : '<canvas class="wo-sphere"></canvas>', tone: planet.color || R_COLOR[rarity] },
      ].filter((s) => !opts.steps || opts.steps.includes(s.kicker));
      const node = el(`<div class="walkout ${rarity} ${ship ? 'is-ship' : ''} ${ex ? `exclusive side-${def.faction}` : ''}" style="--rc:${ex ? (def.faction === 'light' ? '#7cc8ff' : '#ff3a4a') : R_COLOR[rarity]}" role="status" aria-label="New card">
        <canvas class="wo-bg"></canvas>
        <div class="wo-vignette"></div>
        <div class="wo-step" aria-live="polite"></div>
        <div class="wo-final">
          <div class="br-rays"></div>
          ${storm ? '<canvas class="br-bolts"></canvas>' : ''}
          ${ex ? '<div class="ex-split"></div><div class="ex-shock"></div>' : ''}
          ${ship ? `<div class="wo-ship">${Art.shipOnly(def)}</div>` : ''}
          <div class="br-card">${unitCard(def, { tag: 'div', hideShards: true, holo, owned: true })}</div>
          <div class="wo-stats">${(() => {
            const own = Player.unit(def.id) || { level: 1, stars: 1 };
            const st = D.unitStats(def, own.level, own.stars);
            return [['Health', st.hp, '#52e08a'], ['Attack', st.atk, '#ff6b6b'], ['Armor', st.def, '#5ab4ff'], ['Speed', st.spd, '#ffd23f']]
              .map(([l, v, c], k) => `<div class="wo-stat" style="--k:${k};--c:${c}"><span>${l}</span><b data-count="${Math.round(v)}">0</b></div>`).join('')
              + `<div class="wo-stat power" style="--k:4;--c:var(--rc)"><span>Power</span><b data-count="${D.power(def, own.level, own.stars)}">0</b></div>`;
          })()}</div>
          <div class="br-text"><span class="br-kicker">${ex ? (opts.isNew === false ? `+${opts.shards} shards${opts.why ? ` · ${opts.why}` : ' · the Monolith grants more'}` : opts.why || 'Found nowhere else in the galaxy') : hn ? 'HoloNet card · only on the HoloNet' : mythic ? 'You found something that should not exist' : ['New recruit', 'Rare recruit', 'Epic recruit', 'A legend joins your cause'][tier]}</span><b class="br-rarity" data-text="${ex ? 'EXCLUSIVE' : D.RARITIES[rarity].label.toUpperCase()}">${ex ? 'EXCLUSIVE' : D.RARITIES[rarity].label.toUpperCase()}</b><span class="br-name">${esc(def.name)}</span></div>
          ${Array.from({ length: ex ? 64 : 10 + tier * 8 }, (_, i) => `<i class="br-spark" style="--a:${(i * 137.5) % 360}deg;--d:${(Math.random() * 0.5).toFixed(2)}s;--r:${30 + Math.random() * 30}vmax"></i>`).join('')}
        </div>
        <span class="pc-skip">Tap to skip</span>
      </div>`);
      document.body.appendChild(node);
      const bg = $('.wo-bg', node);
      let env = null;
      if (ship) hyperspace(bg, R_COLOR[rarity]);
      else { try { env = new root.Env(bg, planet.id, 'ground'); } catch (e) { env = null; } }
      const box = $('.wo-step', node);
      let i = 0;
      let timer = null;
      let finished = false;
      const showFinal = () => {
        clearTimeout(timer);
        box.innerHTML = '';
        node.classList.add('final');
        if (root.Sound) root.Sound.play(ex ? 'reveal_mythic' : `reveal_${rarity}`);
        if (ex && root.Sound) setTimeout(() => { root.Sound.play('burst'); root.Sound.play('reveal_legendary'); }, 500);
        // Stats pop up one by one and count up so they can be read.
        $$('.wo-stat b', node).forEach((b, k) => setTimeout(() => {
          if (!node.isConnected) return;
          const to = Number(b.dataset.count);
          const t0 = performance.now();
          const tick = (now) => { const q = Math.max(0, Math.min(1, (now - t0) / 700)); b.textContent = fmt(Math.round(to * (1 - Math.pow(1 - q, 3)))); if (q < 1) requestAnimationFrame(tick); };
          requestAnimationFrame(tick);
          if (root.Sound) root.Sound.play('click');
        }, 1100 + k * 380));
        if (storm) {
          const cv = $('.br-bolts', node);
          const W = (cv.width = innerWidth);
          const H = (cv.height = innerHeight);
          const ctx = cv.getContext('2d');
          const t0 = performance.now();
          const step = (now) => {
            if (!node.isConnected) return;
            ctx.clearRect(0, 0, W, H);
            if (now - t0 < (ex ? 3200 : 1800) && Math.random() < 0.5) {
              const blue = ex && (def.faction === 'light' ? Math.random() < 0.65 : Math.random() < 0.35);
              let x = Math.random() * W;
              let y = 0;
              ctx.beginPath();
              ctx.moveTo(x, y);
              while (y < H) { x += (Math.random() - 0.5) * 80; y += H / 10; ctx.lineTo(x, y); }
              ctx.strokeStyle = blue ? 'rgba(110,190,255,0.9)' : 'rgba(255,60,100,0.9)';
              ctx.lineWidth = 2.5;
              ctx.shadowColor = blue ? '#4aa8ff' : '#ff2a5a';
              ctx.shadowBlur = !root.Perf || root.Perf.glow ? 18 : 0;
              ctx.stroke();
            }
            requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
        timer = setTimeout(close, opts.finalMs || (ex ? 7000 : mythic ? 5000 : 4400));
      };
      const next = () => {
        if (i >= steps.length) return showFinal();
        const s = steps[i++];
        if (root.Sound) root.Sound.play(i === 1 ? 'ignite' : 'whoosh');
        box.innerHTML = `<div class="wo-chip" style="--tone:${s.tone}"><div class="wo-icon">${s.icon}</div><div class="wo-words"><span>${esc(s.kicker)}</span><b>${esc(s.big)}</b></div></div>`;
        const sc = $('.wo-sphere', box);
        if (sc) {
          const size = Math.min(120, sc.parentElement.clientWidth || 120);
          const dpr = Math.min(1.5, window.devicePixelRatio || 1);
          sc.width = sc.height = size * dpr;
          sc.style.width = sc.style.height = size + 'px';
          const ctx = sc.getContext('2d');
          ctx.scale(dpr, dpr);
          let t = 0;
          const spin = () => { if (!sc.isConnected) return; t += 0.03; ctx.clearRect(0, 0, size, size); root.drawPlanetSphere(ctx, size / 2, size / 2, size * 0.4, planet.sphere || planet.id, t * 3, { halo: 0.6 }); requestAnimationFrame(spin); };
          spin();
        }
        if (mythic && i === steps.length) node.classList.add('glitch');
        if (ex) { node.classList.remove('ex-beat'); void node.offsetWidth; node.classList.add('ex-beat'); if (root.Sound) root.Sound.play('burst'); }
        timer = setTimeout(next, stepMs);
      };
      const close = () => {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        node.classList.add('out');
        if (env) env.stop();
        setTimeout(() => { node.remove(); resolve(); }, 380);
      };
      node.addEventListener('click', () => (node.classList.contains('final') ? close() : showFinal()));
      timer = setTimeout(next, 300);
    });
  }

  // opts.auto (Auto-open): every card opens and deals by itself, holds by rarity,
  // and the reveal closes on its own; the call then resolves when it's gone.
  const v22 = () => !!(root.Update22 && (root.Update22.content || root.Update22.on)());
  const NEW_CORNER = '<span class="new-corner" aria-label="New card"><b>NEW CARD</b></span>';

  // The screen charging up for a secret card: edges glow and close in; returns a function that bursts it away.
  function secretCharge(ms) {
    const T = ms || 2300; const q = T / 2300;
    const n = el(`<div class="sec-charge" style="--sec:${T}ms;--beats:${T > 3000 ? 5 : 3}" aria-hidden="true"><i></i><i></i><b></b></div>`);
    document.body.appendChild(n);
    if (root.Sound) { root.Sound.play('rumble', T / 1000); [500, 1000, 1400, 1700, 1950, 2150].forEach((t) => setTimeout(() => n.isConnected && root.Sound.play('click'), t * q)); }
    return () => { n.classList.add('burst'); if (root.Sound) root.Sound.play('burst'); setTimeout(() => n.remove(), 500); };
  }
  // How long a secret card charges before it turns over (Jar Jar takes longer).
  const chargeMs = (r) => (r && r.jj && root.JarJar27 && root.JarJar27.charge) || 2300;

  async function packReveal(results, packId, opts = {}) {
    const auto = opts.auto || null;
    let doneAuto = null;
    const closed = auto ? new Promise((res) => { doneAuto = res; }) : null;
    const best = results.reduce((b, r) => (R_ORDER[D.UNIT_MAP[r.id].rarity] > R_ORDER[b] ? D.UNIT_MAP[r.id].rarity : b), 'common');
    // opts.slot: cards that come from no crate (Black Market buys) still wear that slot's theme and card back.
    const slot = packId || opts.slot || '';
    if (slot && HOOKS.cardBackRoll) HOOKS.cardBackRoll(slot, results.length);
    if (packId) {
      // 2.5: an equipped pack theme plays instead of the usual crate opening (Auto-open too).
      const fx = HOOKS.crateFx ? HOOKS.crateFx(packId, best, results) : null;
      if (fx) await fx; else await crateCinematic(packId, best);
    } else if (slot) {
      const fx = HOOKS.crateFx ? HOOKS.crateFx(slot, best, results) : null;
      if (fx) await fx;
    }
    // 2.5: a crate can wear its own card back (Cosmetics > Card backs).
    const back25 = slot && HOOKS.cardBack ? HOOKS.cardBack(slot, 0) : '';
    const cards = results.map((r, i) => {
      const def = D.UNIT_MAP[r.id];
      // 2.2: a new card gets a small "NEW CARD" ribbon in its top-left corner
      // (here and on the crate summary); Holo then moves to the right.
      const corner = r.isNew && v22();
      const tag = corner ? NEW_CORNER : r.isNew ? '<span class="reveal-tag">NEW!</span>' : `<span class="reveal-tag dup">+${r.shards} shards</span>`;
      return `<div class="flip glow-${def.rarity} r-${def.rarity} side-${def.faction} ${r.holo ? 'is-holo' : ''} ${i > 0 ? 'stack-hidden' : ''}" style="--rc:${R_COLOR[def.rarity]};--i:${i};--fc:${def.faction === 'dark' ? '#ff2a3a' : '#5ab4ff'}" data-i="${i}" tabindex="0" role="button" aria-label="Reveal card">
        <div class="flip-face flip-back">${(i && slot && HOOKS.cardBack ? HOOKS.cardBack(slot, i) : back25) || Art.cardBack(def.faction)}</div>
        <div class="flip-face flip-front">${tag}${r.holo ? `<span class="holo-tag${corner ? ' right' : ''}">HOLO</span>` : ''}${r.pity ? '<span class="holo-tag pity">PITY</span>' : ''}${unitCard(def, { tag: 'div', hideShards: true, holo: r.holo, owned: true })}</div>
      </div>`;
    }).join('');
    const m = openModal(`
      <div style="text-align:center"><p class="eyebrow">${auto ? esc(auto.label) : opts.eyebrow ? esc(opts.eyebrow) : packId ? 'Relic unsealed' : 'Delivery from Vekko'}</p><h2 data-reveal-title>${auto ? 'Opening…' : 'Tap to reveal'}</h2></div>
      <div class="reveal-stack" data-stack>${cards}</div>
      <p class="reveal-hint" data-reveal-hint hidden>Tap the card for the next one</p>
      <div class="reveal-summary" data-summary hidden></div>
      <div class="modal-actions" style="justify-content:center">
        <button class="btn btn-primary" type="button" data-next-card hidden>Next card</button>
        <button class="btn btn-primary" type="button" data-done hidden>Done</button>
        ${auto ? '<button class="btn btn-danger" type="button" data-auto-stop>Stop Auto-open</button>' : ''}
      </div>`, { onClose: () => { App.refresh(); if (opts.onClose) opts.onClose(); if (doneAuto) doneAuto(); }, cls: `reveal-modal best-${best}${auto ? ' auto-open' : ''}` });
    // One card at a time: the next one stays hidden under the deck until the
    // current reveal finishes and the player asks for it.
    let current = 0;
    const title = $('[data-reveal-title]', m.root);
    const nextBtn = $('[data-next-card]', m.root);
    const doneBtn = $('[data-done]', m.root);
    const afterReveal = (i) => {
      const def = D.UNIT_MAP[results[i].id];
      if (i < results.length - 1) {
        // Tap the revealed card itself to deal and open the next one.
        title.textContent = def.name;
        const cur = $(`.flip[data-i="${i}"]`, m.root);
        cur.classList.add('tap-next');
        cur.setAttribute('aria-label', 'Next card');
        $('[data-reveal-hint]', m.root).hidden = !!auto;
        cur.focus({ preventScroll: true });
        if (auto) setTimeout(() => { if (cur.isConnected) cur.click(); }, 250);
      } else if (results.length > 1) {
        // Crate finished: lay out everything you pulled.
        const sum = $('[data-summary]', m.root);
        sum.innerHTML = results.map((r, k) => `<div class="rs-card" style="--k:${k}">${r.isNew && v22() ? NEW_CORNER : ''}${unitCard(D.UNIT_MAP[r.id], { tag: 'div', hideShards: true, holo: r.holo, owned: true })}<span class="rs-tag ${r.isNew ? 'new' : ''}">${r.isNew ? 'New!' : `+${r.shards} shards`}</span></div>`).join('');
        $('[data-stack]', m.root).hidden = true;
        sum.hidden = false;
        doneBtn.hidden = false;
        title.textContent = opts.doneTitle || 'Crate complete';
        doneBtn.focus();
        if (auto) setTimeout(() => m.close(), auto.summaryMs || 1600);
      } else {
        doneBtn.hidden = false;
        title.textContent = def.name;
        doneBtn.focus();
        if (auto) setTimeout(() => m.close(), 600);
      }
    };
    let busy = Promise.resolve();
    const flip = (f) => {
      if (f.classList.contains('flipped') || f.classList.contains('charging') || f.classList.contains('stack-hidden') || Number(f.dataset.i) !== current) return busy;
      const r = results[Number(f.dataset.i)];
      const def = D.UNIT_MAP[r.id];
      const tier = R_ORDER[def.rarity];
      busy = busy.then(async () => {
        // Rarer cards hold their breath before turning over.
        if (tier >= 1 && motionOK()) {
          f.classList.add('charging');
          // A secret card charges the whole screen, its blue-white-red glow pulsing faster and faster.
          const sec = def.rarity === 'secret' ? secretCharge(chargeMs(r)) : null;
          await new Promise((res) => setTimeout(res, sec ? chargeMs(r) : [0, 250, 450, 750, 1100][tier]));
          if (sec) sec();
          f.classList.remove('charging');
        }
        f.classList.add('flipped');
        if (root.Sound) root.Sound.play(`reveal_${def.rarity}`);
        if (!motionOK()) return;
        const rect = f.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        if (tier >= 1) {
          const ring = el(`<div class="reveal-ring" style="left:${cx}px;top:${cy}px;--rc:${R_COLOR[def.rarity]}"></div>`);
          document.body.appendChild(ring);
          setTimeout(() => ring.remove(), 900);
        }
        if (tier >= 2) {
          for (let k = 0; k < 8 + tier * 6; k++) {
            const s = el(`<i class="reveal-spark" style="left:${cx}px;top:${cy}px;--rc:${R_COLOR[def.rarity]}"></i>`);
            document.body.appendChild(s);
            const a = Math.random() * Math.PI * 2;
            const d = 60 + Math.random() * (60 + tier * 40);
            s.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(0)`, opacity: 0 }], { duration: 700 + Math.random() * 400, easing: 'cubic-bezier(.1,.8,.3,1)' }).onfinish = () => s.remove();
          }
        }
        // Every card gets a walkout; rarer cards get a longer, louder one.
        await new Promise((res) => setTimeout(res, tier >= 2 ? 300 : 150));
        const custom = HOOKS.reveal && HOOKS.reveal(r, def);
        await (custom || walkout(def, def.rarity, r.holo, auto ? { finalMs: auto.hold(def.rarity) } : {}));
        if (r.holo) toast('HOLO card! Double value.');
        await new Promise((res) => setTimeout(res, 120));
        afterReveal(Number(f.dataset.i));
      });
      return busy;
    };
    m.root.addEventListener('click', (e) => {
      const f = e.target.closest('.flip');
      const tapNext = f && f.classList.contains('tap-next');
      if (f && !tapNext) flip(f);
      if (tapNext || e.target.closest('[data-next-card]')) {
        // A fast double tap (or a tap after the last card) has nothing to deal.
        const old = $(`.flip[data-i="${current}"]`, m.root);
        const nf = $(`.flip[data-i="${current + 1}"]`, m.root);
        if (!old || !nf) return;
        if (tapNext) f.classList.remove('tap-next');
        $('[data-reveal-hint]', m.root).hidden = true;
        nextBtn.hidden = true;
        current += 1;
        title.textContent = 'Opening…';
        const deal = () => {
          old.classList.add('stack-hidden');
          nf.classList.remove('stack-hidden');
          if (motionOK()) nf.animate([{ transform: 'translateY(40px) scale(.85) rotate(-4deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.9,.3,1.2)' });
          if (root.Sound) root.Sound.play('click');
          nf.focus({ preventScroll: true });
          // The next card opens by itself once it lands.
          setTimeout(() => flip(nf), motionOK() ? 450 : 0);
        };
        if (motionOK()) old.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateX(-130%) rotate(-18deg)', opacity: 0 }], { duration: 320, easing: 'ease-in', fill: 'forwards' }).onfinish = deal;
        else deal();
      }
      if (e.target.closest('[data-done]')) m.close();
      if (auto && e.target.closest('[data-auto-stop]')) { auto.onStop(); e.target.closest('[data-auto-stop]').textContent = 'Stopping after this crate'; }
      const rs = e.target.closest('.rs-card .ucard');
      if (rs) inspect(rs.dataset.id);
    });
    m.root.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('flip')) {
        e.preventDefault();
        if (e.target.classList.contains('tap-next')) e.target.click();
        else flip(e.target);
      }
    });
    if (auto) {
      setTimeout(() => { const f0 = $('.flip[data-i="0"]', m.root); if (f0) flip(f0); }, 350);
      return closed;
    }
  }

  // Keyboard: A and D step left and right through the main tabs (Galaxy,
  // Collection, Black Market, HoloNet). Off while typing, in battle or with
  // anything open over the screen.
  document.addEventListener('keydown', (e) => {
    const k = e.key && e.key.toLowerCase();
    if ((k !== 'a' && k !== 'd') || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    const t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (App.battleActive || document.querySelector('.app-splash, .modal-backdrop, .tut-intro, .tut-coach, .tut-skip, .walkout, .feat-show, .feat-cine, .rank-up, .hc, .crate-cine, .lib-spin, .code-entry')) return;
    const tabs = $$('.main-nav [data-nav]').filter((b) => b.offsetParent !== null);
    const cur = ['squad', 'campaign', 'secret'].includes(App.current) ? 'home' : App.current;
    const i = tabs.findIndex((b) => b.dataset.nav === cur);
    if (i < 0) return;
    const next = tabs[i + (k === 'd' ? 1 : -1)];
    if (!next) return;
    e.preventDefault();
    next.click();
  });

  root.UI = { SORTS27: Object.entries(SORTS).map(([k, so]) => [k, so.label]), codeEntry: () => codeEntry(), hooks: HOOKS, achievements, featBadge, secretPeek, badgePeek, stillSvg, packReveal, secretCharge, chargeMs, motionOK, walkout, settings, profile, playFeat, celebrateFeat, markFeatSeen, soundSettings: settings, homeworldOf, $, $$, el, esc, fmt, cur, portrait, stars, unitCard, toast, openModal, confirmBox, updateWallet, inspect, synergyBanner, App, Screens };
})(window);

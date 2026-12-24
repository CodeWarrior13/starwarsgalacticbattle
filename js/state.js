// Player progress: roster, currencies, campaign and boss progress, luck and
// the Black Market. Saved to localStorage so progress survives page reloads.

(function (root) {
  const D = root.GameData;
  const SAVE_KEY = 'swcg-save-v1';

  function freshState() {
    const units = {};
    for (const id of D.STARTER.units) units[id] = { level: 1, stars: 1, shards: 0 };
    return {
      credits: D.STARTER.credits,
      crystals: D.STARTER.crystals,
      aurodium: 0,
      units,
      planets: {}, // planet id -> number of stages cleared
      bosses: {}, // boss id -> wins
      squads: {
        character: ['rebel_soldier', 'clone_trooper', 'ewok_warrior', 'battle_droid', 'jawa'],
        ship: ['a_wing', 'y_wing', 'tie_fighter', 'tie_bomber', 'z95'],
      },
      stats: { battlesWon: 0, battlesLost: 0, packsOpened: 0, bestSpin: 1, holos: 0 },
      luck: { charmCrates: 0, dice: 0, pity: 0 },
      market: { refreshAt: 0, items: [] },
      flash: { endsAt: 0, items: [] },
      account: { level: 1, xp: 0 },
      daily: { streak: 0, last: null, best: 0 },
      tower: { floor: 1, best: 0, runs: 0 },
      secret: { found: false, beaten: {}, fails: {} },
      // done: finished or skipped. fresh: a brand-new save, so finishing also
      // pays out the starter credits and Kyber.
      tutorial: { done: false, how: null, fresh: false },
    };
  }

  // A first-time player starts with nothing: the tutorial hands out the
  // starter squad and resources.
  function recruitState() {
    const s = freshState();
    s.units = {};
    s.squads = { character: [], ship: [] };
    s.credits = 0;
    s.crystals = 0;
    s.tutorial.fresh = true;
    return s;
  }

  function storage() {
    try {
      return root.localStorage || null;
    } catch (e) {
      return null;
    }
  }

  function weighted(table, rng) {
    const total = table.reduce((a, t) => a + t.weight, 0);
    let r = (rng || Math.random)() * total;
    for (const t of table) {
      if (r < t.weight) return t;
      r -= t.weight;
    }
    return table[table.length - 1];
  }

  const Player = {
    state: null,

    load() {
      const store = storage();
      let loaded = null;
      try {
        const raw = store && store.getItem(SAVE_KEY);
        loaded = raw ? JSON.parse(raw) : null;
      } catch (e) {
        loaded = null;
      }
      const base = freshState();
      this.state = loaded
        ? {
          ...base,
          ...loaded,
          planets: { ...loaded.planets },
          stats: { ...base.stats, ...loaded.stats },
          luck: { ...base.luck, ...loaded.luck },
          market: { ...base.market, ...loaded.market },
          flash: { ...base.flash, ...loaded.flash },
          account: { ...base.account, ...loaded.account },
          daily: { ...base.daily, ...loaded.daily },
          tower: { ...base.tower, ...loaded.tower },
          secret: { ...base.secret, ...loaded.secret, beaten: { ...(loaded.secret || {}).beaten }, fails: { ...(loaded.secret || {}).fails } },
          bosses: { ...loaded.bosses },
          // Saves from before the tutorial existed have it pending, so current
          // players get it once too (keeping everything they own).
          tutorial: { ...base.tutorial, ...loaded.tutorial },
        }
        : recruitState();
      delete this.state.dailyDeal;
      // Saves from before the Galaxy Map: carry cleared stages over, planet by planet.
      if (loaded && loaded.progress && !loaded.planets) {
        let cleared = (loaded.progress.character || 0) + (loaded.progress.ship || 0);
        for (const p of D.PLANETS) {
          const n = Math.min(cleared, p.stages.length);
          if (n > 0) this.state.planets[p.id] = n;
          cleared -= n;
        }
      }
      delete this.state.progress;
      // The tutorial belongs to the account: once a save has finished or skipped it, it never
      // starts again by itself (after a reload, signing out and back in, or loading the account
      // on another device). It only plays again when you pick Replay tutorial, for that session.
      {
        const t = this.state.tutorial;
        let replaying = false; try { replaying = sessionStorage.getItem('swcg-tut-replay') === '1'; } catch (e) { /* storage blocked */ }
        let acct = null; try { const m = JSON.parse(store.getItem('swcg-acct') || 'null'); const rec = JSON.parse(store.getItem('swcg-tut-acct') || '{}'); acct = m && m.uid ? rec[m.uid] : null; } catch (e) { /* no account */ }
        const played = t.badge || acct;
        if (!t.done && played && !replaying) { t.done = true; t.how = t.how || acct || 'completed'; t.fresh = false; t.badge = true; }
      }
      // Saves from before account levels: grant XP for past victories (no rewards).
      if (loaded && !loaded.account) {
        const pastXp = this.totalCleared() * 80 + Object.values(this.state.bosses).reduce((a, n) => a + n * 150, 0);
        this.gainXp(pastXp, true);
      }
      // Squads grew to 5: hand out any missing starter units and fill the gaps.
      // A new recruit gets theirs from the tutorial instead.
      if (!this.awaitingStarter()) this.grantStarterUnits();
      this.healUnits(loaded);
      for (const id of Object.keys(this.state.units)) if (!D.UNIT_MAP[id] || D.UNIT_MAP[id].boss) delete this.state.units[id];
      // Captain Rex is earned only by maxing the tutorial badge.
      if (this.state.units.captain_rex && !((this.state.tutorial.replays || 0) >= 9)) {
        delete this.state.units.captain_rex;
        for (const kind of ['character', 'ship']) this.state.squads[kind] = (this.state.squads[kind] || []).filter((id) => id !== 'captain_rex');
      }
      return this.state;
    },

    save() {
      const store = storage();
      // Never write before the save has loaded: an empty state here would wipe the player's progress.
      if (!this.state || typeof this.state !== 'object') return;
      this.keepUnits();
      try {
        if (store) store.setItem(SAVE_KEY, JSON.stringify(this.state));
      } catch (e) {
        // Storage full or blocked: keep playing without saving.
      }
    },

    // A second list of every card travels with the save (Dec 24, 2026). An old copy of the game drops cards
    // it doesn't know, but it leaves this list alone, so the next launch of a current one puts them back.
    // Cards this copy doesn't know either stay on the list for a newer one.
    keepUnits() {
      const s = this.state; const was = (s.um && s.um.u) || {}; const extra = {};
      for (const id of Object.keys(was)) if (!D.UNIT_MAP[id] && !s.units[id]) extra[id] = was[id];
      s.um = { v: 1, u: Object.keys(extra).length ? { ...extra, ...s.units } : s.units };
    },
    healUnits(loaded) {
      const um = loaded && loaded.um && loaded.um.u;
      if (!um || typeof um !== 'object') return 0;
      let n = 0;
      for (const id of Object.keys(um)) {
        if (id === 'captain_rex' || this.state.units[id] || !D.UNIT_MAP[id] || D.UNIT_MAP[id].boss || !um[id] || !(um[id].level >= 1)) continue;
        this.state.units[id] = { ...um[id] };
        n += 1;
      }
      return n;
    },

    reset() {
      this.state = freshState();
      this.save();
    },

    // Settings > Reset all progress: back to a brand-new recruit.
    startOver() {
      this.state = recruitState();
      this.save();
    },

    // Settings > Replay tutorial: plays it again; it pays out nothing new and
    // the badge stays earned.
    replayTutorial() {
      const t = this.state.tutorial;
      this.state.tutorial = { done: false, how: null, fresh: false, badge: !!(t.badge || t.done), replays: t.replays || 0 };
      try { sessionStorage.setItem('swcg-tut-replay', '1'); } catch (e) { /* storage blocked */ }
      this.save();
    },

    // ---------- Tutorial ----------
    tutorialPending() {
      return !this.state.tutorial.done;
    },

    awaitingStarter() {
      return this.state.tutorial.fresh && !this.state.tutorial.done;
    },

    grantStarterUnits() {
      const granted = [];
      for (const id of D.STARTER.units) {
        if (!this.state.units[id]) { this.state.units[id] = { level: 1, stars: 1, shards: 0 }; granted.push(id); }
      }
      for (const kind of ['character', 'ship']) {
        const squad = (this.state.squads[kind] || []).filter((id) => this.state.units[id]);
        if (squad.length < D.SQUAD_SIZE[kind]) {
          for (const id of this.autoSquad(kind)) if (squad.length < D.SQUAD_SIZE[kind] && !squad.includes(id)) squad.push(id);
        }
        this.state.squads[kind] = squad;
      }
      return granted;
    },

    // how: 'completed' or 'skipped'. Either way the starter squad unlocks; a
    // brand-new save also gets the starting credits and Kyber. Runs once.
    finishTutorial(how) {
      const t = this.state.tutorial;
      if (t.done) return null;
      const units = this.grantStarterUnits();
      // Beating it again on a replay earns the secret "Back for More?" badge.
      const again = how === 'completed' && !!t.badge;
      // The rewind counter tops out at TAKE 10.
      const before = t.replays || 0;
      if (again) t.replays = Math.min(9, before + 1);
      const out = { how, units, credits: 0, crystals: 0, again };
      // Maxing the badge (TAKE 10) is the only way to recruit Captain Rex.
      if (again && before < 9 && t.replays === 9 && !this.state.units.captain_rex) {
        this.state.units.captain_rex = { level: 1, stars: 1, shards: 0 };
        out.rex = true;
      }
      if (t.fresh) {
        out.credits = D.STARTER.credits;
        out.crystals = D.STARTER.crystals;
        this.state.credits += out.credits;
        this.state.crystals += out.crystals;
      }
      t.done = true;
      t.how = how;
      t.fresh = false;
      t.badge = true;
      try { sessionStorage.removeItem('swcg-tut-replay'); } catch (e) { /* storage blocked */ }
      // Remember it for the signed-in account on this device too.
      try { const st = storage(); const m = JSON.parse(st.getItem('swcg-acct') || 'null'); if (m && m.uid) { const rec = JSON.parse(st.getItem('swcg-tut-acct') || '{}'); rec[m.uid] = how; st.setItem('swcg-tut-acct', JSON.stringify(rec)); } } catch (e) { /* no account */ }
      this.save();
      return out;
    },

    owns(id) {
      return !!this.state.units[id];
    },

    unit(id) {
      return this.state.units[id];
    },

    powerOf(id) {
      const u = this.unit(id);
      return u ? D.power(D.UNIT_MAP[id], u.level, u.stars, u.elite) : 0;
    },

    canAfford(cost) {
      return (cost.credits || 0) <= this.state.credits
        && (cost.crystals || 0) <= this.state.crystals
        && (cost.aurodium || 0) <= this.state.aurodium;
    },

    spend(cost) {
      if (!this.canAfford(cost)) return false;
      this.state.credits -= cost.credits || 0;
      this.state.crystals -= cost.crystals || 0;
      this.state.aurodium -= cost.aurodium || 0;
      return true;
    },

    levelUp(id) {
      const u = this.unit(id);
      if (!u || u.level >= D.MAX_LEVEL) return false;
      if (!this.spend({ credits: D.levelCost(u.level) })) return false;
      u.level += 1;
      this.save();
      return true;
    },

    starUp(id) {
      const u = this.unit(id);
      if (!u || u.stars >= D.MAX_STARS) return false;
      const need = D.STAR_COSTS[u.stars - 1];
      if (u.shards < need) return false;
      u.shards -= need;
      u.stars += 1;
      this.save();
      return true;
    },

    // Ingots needed to finish the next promotion: the shards you have count
    // toward it and ingots cover only the missing share. 0 = shards are enough.
    starTopUpCost(id) {
      const u = this.unit(id);
      if (!u || u.stars >= D.MAX_STARS || this.ingotLocked(id)) return 0;
      const need = D.STAR_COSTS[u.stars - 1];
      if (u.shards >= need) return 0;
      return Math.max(1, Math.ceil((D.starAurodium(D.UNIT_MAP[id].rarity, u.stars) * (need - u.shards)) / need));
    },

    // The Monolith's trial rewards only climb with shards won from the trials
    // themselves; ingots can't promote them.
    // Earned-only cards: promoted with shards from earning them again, never Aurodium.
    ingotLocked(id) {
      return id === 'falcon_kessel' || (D.SECRET_BOSSES || []).some((b) => (b.rewards || []).includes(id));
    },

    // 2.4 Elite: a common, rare or epic card at top stars can be promoted once
    // with Kyber. It keeps its abilities and fights with the next rarity's stats.
    ELITE_KYBER: { common: 120, rare: 180, epic: 260 },
    eliteCost(id) {
      const u = this.unit(id);
      const def = D.UNIT_MAP[id];
      if (!u || !def || u.elite || u.stars < D.MAX_STARS || !(root.Update24 && root.Update24.on())) return 0;
      return this.ELITE_KYBER[def.rarity] || 0;
    },
    // Elite promotion opens at account level 30.
    ELITE_LEVEL: 30,
    eliteUp(id) {
      const cost = this.eliteCost(id);
      if (this.state.account.level < this.ELITE_LEVEL) return false;
      if (!cost || !this.spend({ crystals: cost })) return false;
      this.unit(id).elite = true;
      this.save();
      return true;
    },

    // Promote using every shard you have plus Aurodium Ingots for the rest.
    starUpAurodium(id) {
      const u = this.unit(id);
      if (!u || u.stars >= D.MAX_STARS) return false;
      const cost = this.starTopUpCost(id);
      if (!cost) return this.starUp(id);
      if (!this.spend({ aurodium: cost })) return false;
      u.shards = 0;
      u.stars += 1;
      this.save();
      return true;
    },

    // Grant a unit card: unlocks it, or converts a duplicate into shards.
    // Holo cards start at 2★ when new, or give double shards as duplicates.
    grantCard(id, holo) {
      const def = D.UNIT_MAP[id];
      if (holo) this.state.stats.holos += 1;
      if (!this.owns(id)) {
        this.state.units[id] = { level: 1, stars: holo ? 2 : 1, shards: 0 };
        return { id, isNew: true, shards: 0, holo: !!holo };
      }
      const shards = D.DUPLICATE_SHARDS[def.rarity] * (holo ? 2 : 1);
      this.state.units[id].shards += shards;
      return { id, isNew: false, shards, holo: !!holo };
    },

    collectable(kind) {
      return D.UNITS.filter((u) => !u.exclusive && (kind === 'any' || u.kind === kind));
    },

    rollRarity(odds, rng) {
      return weighted(Object.entries(odds).map(([rarity, weight]) => ({ rarity, weight })), rng).rarity;
    },

    // Odds after the Chance Cubes charm is applied.
    effectiveOdds(pack) {
      const odds = { ...pack.odds };
      if (this.state.luck.charmCrates > 0) {
        odds.legendary *= D.LUCK.charmOdds.legendary;
        if (odds.mythic) odds.mythic *= D.LUCK.charmOdds.mythic;
        odds.epic *= D.LUCK.charmOdds.epic;
        if (pack.charmMythicPct) {
          const rest = Object.entries(odds).reduce((n, [r, w]) => n + (r === 'mythic' ? 0 : w), 0);
          odds.mythic = (rest * pack.charmMythicPct) / (100 - pack.charmMythicPct);
        }
      }
      return odds;
    },

    // opts.free: a reward crate that costs nothing.
    openPack(packId, rng, opts = {}) {
      const random = rng || Math.random;
      const pack = D.PACKS.find((p) => p.id === packId);
      if (!pack || (!opts.free && !this.spend(pack.cost))) return null;
      const luck = this.state.luck;
      const charmed = luck.charmCrates > 0;
      const odds = this.effectiveOdds(pack);
      const rarities = [];
      for (let i = 0; i < pack.count; i++) rarities.push(this.rollRarity(odds, random));
      const top = rarities.includes('legendary') || rarities.includes('mythic');
      const pityHit = !top && luck.pity + 1 >= D.LUCK.pityCrates;
      if (pack.guarantee === 'legendary' || pityHit) {
        if (!top) rarities[rarities.length - 1] = 'legendary';
      }
      const results = rarities.map((rarity) => {
        let pool = this.collectable(pack.kind).filter((u) => u.rarity === rarity);
        if (!pool.length) pool = this.collectable(pack.kind);
        const pick = pool[Math.floor(random() * pool.length)];
        const holo = random() < (charmed ? D.LUCK.holoChanceCharmed : D.LUCK.holoChance) * ((D.LUCK.holoBoost || {})[pick.rarity] || 1);
        return { ...this.grantCard(pick.id, holo), pity: pityHit && rarity === 'legendary' };
      });
      luck.pity = rarities.includes('legendary') || rarities.includes('mythic') ? 0 : luck.pity + 1;
      if (rarities.includes('mythic')) this.state.stats.mythics = (this.state.stats.mythics || 0) + 1;
      if (charmed) luck.charmCrates -= 1;
      this.state.stats.packsOpened += 1;
      this.save();
      return results;
    },

    buyCharm(id) {
      const charm = D.CHARMS.find((c) => c.id === id);
      if (!charm || !this.spend(charm.cost)) return false;
      for (const [k, v] of Object.entries(charm.grants)) this.state.luck[k] += v;
      this.save();
      return true;
    },

    // Sabacc: three face-down cards; the one you pick decides your payout.
    sabacc(bet, pick, rng) {
      if (!this.spend({ credits: bet })) return null;
      const cards = [0, 1, 2].map(() => weighted(D.LUCK.sabacc, rng));
      const won = Math.round(bet * cards[pick].mult);
      this.state.credits += won;
      this.save();
      return { cards, pick, won, net: won - bet };
    },

    rollSpin(rng) {
      const loaded = this.state.luck.dice > 0;
      const table = loaded ? D.LUCK.rewardSpinLoaded : D.LUCK.rewardSpin;
      if (loaded) this.state.luck.dice -= 1;
      return { mult: weighted(table, rng).mult, table, loaded };
    },

    // ---------- Black Market stock ----------
    marketStock(now) {
      const t = now || Date.now();
      const m = this.state.market;
      if (!m.items.length || t >= m.refreshAt) this.restock(t);
      return this.state.market;
    },

    restock(now, rng) {
      const random = rng || Math.random;
      const pool = D.UNITS.filter((u) => u.rarity !== 'common' && !u.exclusive);
      const picks = [];
      while (picks.length < 5) {
        const rarity = weighted([{ r: 'rare', weight: 45 }, { r: 'epic', weight: 38 }, { r: 'legendary', weight: 17 }], random).r;
        const options = pool.filter((u) => u.rarity === rarity && !picks.some((p) => p.id === u.id));
        if (options.length) picks.push(options[Math.floor(random() * options.length)]);
      }
      const perShard = { rare: 30, epic: 50, legendary: 90 };
      const items = picks.map((def, i) => {
        const discount = weighted([{ d: 0, weight: 40 }, { d: 10, weight: 25 }, { d: 20, weight: 18 }, { d: 30, weight: 10 }, { d: 50, weight: 7 }], random).d;
        const shards = def.rarity === 'legendary' ? 10 : 12;
        const kyber = i === 4;
        const full = kyber ? Math.round((shards * perShard[def.rarity]) / 20) : shards * perShard[def.rarity];
        const price = Math.max(1, Math.round(full * (1 - discount / 100)));
        return { id: def.id, shards, discount, hot: discount >= 30, sold: false, cost: kyber ? { crystals: price } : { credits: price }, full };
      });
      this.state.market = { refreshAt: (now || Date.now()) + D.MARKET_REFRESH_MS, items };
      this.save();
      return this.state.market;
    },

    rerollMarket() {
      if (!this.spend({ crystals: D.RESTOCK_KYBER })) return false;
      this.restock(Date.now());
      return true;
    },

    buyMarket(index) {
      const item = this.state.market.items[index];
      if (!item || item.sold || !this.spend(item.cost)) return null;
      item.sold = true;
      let result;
      if (!this.owns(item.id)) {
        result = this.grantCard(item.id);
      } else {
        this.state.units[item.id].shards += item.shards;
        result = { id: item.id, isNew: false, shards: item.shards };
      }
      this.save();
      return result;
    },

    // ---------- Flash sales: two steep deals that rotate every 20 minutes ----------
    flashSale(now) {
      const t = now || Date.now();
      if (!this.state.flash.items.length || t >= this.state.flash.endsAt) this.newFlashSale(t);
      return this.state.flash;
    },

    newFlashSale(now, rng) {
      const random = rng || Math.random;
      const legends = D.UNITS.filter((u) => (u.rarity === 'legendary' || u.rarity === 'epic') && !u.exclusive);
      const unit = legends[Math.floor(random() * legends.length)];
      const discount = [50, 60, 70][Math.floor(random() * 3)];
      const full = unit.rarity === 'legendary' ? 1800 : 1100;
      const pack = D.PACKS[Math.floor(random() * 3)];
      const packFull = pack.cost.crystals || pack.cost.credits;
      const key = pack.cost.crystals ? 'crystals' : 'credits';
      // Kyber deals never drop below 20 Kyber, so a flash Holocron stays fair.
      const packPrice = key === 'crystals' ? Math.max(D.FLASH_KYBER_MIN, Math.round(packFull * 0.6)) : Math.round(packFull * 0.6);
      const packDiscount = Math.round((1 - packPrice / packFull) * 100);
      this.state.flash = {
        endsAt: now + D.FLASH_MS,
        items: [
          { type: 'shards', id: unit.id, shards: 15, discount, full, cost: { credits: Math.round(full * (1 - discount / 100)) }, sold: false },
          { type: 'pack', id: pack.id, discount: packDiscount, full: packFull, cost: { [key]: packPrice }, sold: false },
        ],
      };
      this.save();
      return this.state.flash;
    },

    buyFlash(index) {
      const item = this.state.flash.items[index];
      if (!item || item.sold || !this.spend(item.cost)) return null;
      item.sold = true;
      let result;
      if (item.type === 'pack') {
        // Refund the crate's normal price so openPack's spend nets out to the sale price.
        const pack = D.PACKS.find((p) => p.id === item.id);
        this.state.credits += pack.cost.credits || 0;
        this.state.crystals += pack.cost.crystals || 0;
        result = this.openPack(item.id);
      } else if (!this.owns(item.id)) {
        result = [this.grantCard(item.id)];
      } else {
        this.state.units[item.id].shards += item.shards;
        result = [{ id: item.id, isNew: false, shards: item.shards }];
      }
      this.save();
      return result;
    },

    // ---------- Shell game: guess which cup hides the credit chip ----------
    shellGame(bet, guess, rng) {
      if (!this.spend({ credits: bet })) return null;
      const ball = Math.floor((rng || Math.random)() * 3);
      const won = guess === ball ? Math.round(bet * D.SHELL_PAYOUT) : 0;
      this.state.credits += won;
      this.save();
      return { ball, guess, won, net: won - bet };
    },

    // ---------- Daily login streak ----------
    dayKey(date) {
      const d = date || new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    },

    dailyStatus(now) {
      const d = this.state.daily;
      const today = this.dayKey(now ? new Date(now) : new Date());
      const y = new Date(now || Date.now());
      y.setDate(y.getDate() - 1);
      const yesterday = this.dayKey(y);
      const claimed = d.last === today;
      const alive = claimed || d.last === yesterday;
      const streak = alive ? d.streak : 0;
      // Which day of the 7-day cycle is (or was) claimable today.
      const nextStreak = claimed ? streak : streak + 1;
      return { claimed, streak, nextStreak, dayIndex: (nextStreak - 1) % D.DAILY.length, best: d.best };
    },

    claimDaily(now) {
      const st = this.dailyStatus(now);
      if (st.claimed) return null;
      const reward = D.DAILY[st.dayIndex];
      const d = this.state.daily;
      d.streak = st.nextStreak;
      d.last = this.dayKey(now ? new Date(now) : new Date());
      d.best = Math.max(d.best || 0, d.streak);
      this.state.credits += reward.credits || 0;
      this.state.crystals += reward.crystals || 0;
      this.state.aurodium += reward.aurodium || 0;
      this.state.luck.dice += reward.dice || 0;
      this.state.luck.charmCrates += (reward.charm || 0) * 3;
      this.save();
      return { reward, streak: d.streak };
    },

    exchangeCrystals() {
      if (!this.spend({ crystals: D.EXCHANGE.crystals })) return false;
      this.state.credits += D.EXCHANGE.credits;
      this.save();
      return true;
    },

    // ---------- Squads ----------
    // ---------- Account level & squad slots ----------
    slotUnlocked(rule) {
      return this.state.account.level >= rule.level && this.planetComplete(rule.planet);
    },

    // Same slot count for ground and fleet squads.
    slots() {
      return D.BASE_SLOTS + D.SLOT_UNLOCKS.filter((r) => this.slotUnlocked(r)).length;
    },

    nextSlotRule() {
      return D.SLOT_UNLOCKS.find((r) => !this.slotUnlocked(r)) || null;
    },

    gainXp(amount, silent) {
      const a = this.state.account;
      const ups = [];
      a.xp += amount;
      while (a.level < D.MAX_ACCOUNT_LEVEL && a.xp >= D.xpToNext(a.level)) {
        a.xp -= D.xpToNext(a.level);
        a.level += 1;
        const reward = D.levelReward(a.level);
        if (!silent) {
          this.state.credits += reward.credits;
          this.state.crystals += reward.crystals;
        }
        ups.push({ level: a.level, reward });
      }
      if (a.level >= D.MAX_ACCOUNT_LEVEL) a.xp = 0;
      return ups;
    },

    setSquad(kind, ids) {
      this.state.squads[kind] = D.keepApart(ids).slice(0, this.slots());
      this.save();
    },

    // Balanced auto-build: one tank, one healer and one support at most, the
    // rest damage dealers, preferring units that complete synergies over raw
    // power alone.
    autoSquad(kind) {
      const size = this.slots();
      const owned = D.UNITS.filter((u) => u.kind === kind && this.owns(u.id))
        .sort((a, b) => this.powerOf(b.id) - this.powerOf(a.id));
      if (!owned.length) return [];
      const caps = { tank: 1, healer: 1, support: 1, attacker: size };
      const top = owned.slice(0, size);
      const avg = top.reduce((a, u) => a + this.powerOf(u.id), 0) / top.length;
      const synScore = (ids) => D.squadBonuses(ids).active.filter((x) => x.kind !== 'terrain').reduce((n, x) => n + 1 + (x.tier || 0), 0);
      const squad = [];
      const count = {};
      const add = (u) => { squad.push(u.id); count[u.role] = (count[u.role] || 0) + 1; };
      const tank = owned.find((u) => u.role === 'tank');
      if (tank) add(tank);
      if (kind === 'character' && size >= 3) {
        const healer = owned.find((u) => u.role === 'healer');
        if (healer) add(healer);
      }
      while (squad.length < size) {
        const base = synScore(squad);
        let best = null;
        let bestScore = -Infinity;
        for (const u of owned) {
          if (squad.includes(u.id) || (count[u.role] || 0) >= caps[u.role] || D.clashWith(squad, u.id)) continue;
          const sc = this.powerOf(u.id) + (synScore([...squad, u.id]) - base) * avg * 0.12;
          if (sc > bestScore) { bestScore = sc; best = u; }
        }
        // Not enough variety owned: relax the role caps.
        if (!best) best = owned.find((u) => !squad.includes(u.id) && !D.clashWith(squad, u.id));
        if (!best) break;
        add(best);
      }
      return squad.sort((a, b) => this.powerOf(b) - this.powerOf(a));
    },

    squadEntries(kind) {
      return D.keepApart(this.state.squads[kind]
        .filter((id) => this.owns(id)))
        .slice(0, this.slots())
        .map((id) => ({ id, level: this.unit(id).level, stars: this.unit(id).stars, ...(this.unit(id).elite ? { elite: true } : {}) }));
    },

    // ---------- Encounters ----------
    // params: { type: 'stage', kind, stage } or { type: 'boss', boss }
    encounter(params) {
      if (params.type === 'secret') {
        const enc = D.SECRET_BOSSES.find((b) => b.id === params.boss);
        const minions = enc.minions.slice(0, Math.max(2, this.slots() - 1));
        const half = Math.ceil(minions.length / 2);
        return {
          ...enc, type: 'secret', boss: enc.id, planet: 'mortis', stars: 7, enemyScale: D.SECRET_PLANET.enemyScale,
          enemies: [...minions.slice(0, half), enc.id, ...minions.slice(half)],
          label: `The Monolith · ${enc.side === 'light' ? 'Light' : 'Dark'} trial`,
        };
      }
      if (params.type === 'tower') {
        const t = this.state.tower;
        if (!t.seed) t.seed = 1 + Math.floor(Math.random() * 1e6);
        const floor = params.floor || t.floor;
        const f = D.towerFloor(floor, t.seed, this.slots());
        return {
          ...f, type: 'tower', floor,
          label: `Endless Tower · Floor ${floor}${f.boss ? ' · Boss' : ''}`,
        };
      }
      if (params.type === 'boss') {
        const enc = D.BOSS_ENCOUNTERS.find((b) => b.id === params.boss);
        const minions = this.padSquad(enc.minions, D.PLANET_MAP[enc.planet].reinforce[enc.kind], D.planetSquadSize(enc.unlock) - 1);
        const half = Math.ceil(minions.length / 2);
        const enemies = [...minions.slice(0, half), enc.id, ...minions.slice(half)];
        return { ...enc, type: 'boss', boss: enc.id, enemies, stars: 1, label: 'Boss Battle' };
      }
      const planet = D.PLANET_MAP[params.planet];
      const stg = planet.stages[params.stage];
      return {
        // Enemy squads never outnumber yours: they grow as your squad slots do.
        ...stg, enemies: this.padSquad(stg.enemies, planet.reinforce[stg.kind], Math.min(D.planetSquadSize(planet.id), this.slots())),
        type: 'stage', planet: planet.id, stage: params.stage, finale: params.stage === planet.stages.length - 1,
        stars: D.enemyStars(planet.id),
        enemyScale: planet.enemyScale || 1,
        label: `${planet.name} · Stage ${params.stage + 1} of ${planet.stages.length}`,
      };
    },

    // Top enemy squads up to full size with the planet's reinforcements.
    padSquad(ids, reinforce, size) {
      const out = ids.slice(0, size);
      let i = 0;
      while (out.length < size && reinforce && reinforce.length) out.push(reinforce[i++ % reinforce.length]);
      return out;
    },

    // ---------- Planet progress ----------
    planetCleared(id) {
      // Before the save has loaded there is no progress to read yet.
      return (this.state && this.state.planets && this.state.planets[id]) || 0;
    },

    planetComplete(id) {
      return this.planetCleared(id) >= D.PLANET_MAP[id].stages.length;
    },

    planetUnlocked(id) {
      const i = D.PLANETS.findIndex((p) => p.id === id);
      return i === 0 || this.planetComplete(D.PLANETS[i - 1].id);
    },

    // The furthest planet the player can fight on right now.
    currentPlanet() {
      return D.PLANETS.find((p) => this.planetUnlocked(p.id) && !this.planetComplete(p.id)) || D.PLANETS[D.PLANETS.length - 1];
    },

    totalCleared() {
      return D.PLANETS.reduce((a, p) => a + this.planetCleared(p.id), 0);
    },

    bossUnlocked(enc) {
      return this.planetComplete(enc.unlock);
    },

    // Hidden zone: first victory over each boss grants its exclusive cards.
    // What a secret trial still needs before it can be fought.
    secretReqs(id) {
      const req = (D.SECRET_BOSSES.find((b) => b.id === id) || {}).req || {};
      const out = [];
      if (req.level) out.push({ label: `Account Lv ${req.level}`, ok: this.state.account.level >= req.level });
      if (req.planet) out.push({ label: `Liberate ${D.PLANET_MAP[req.planet].name}`, ok: this.planetComplete(req.planet) });
      if (req.trial) out.push({ label: `Beat ${D.SECRET_BOSSES.find((b) => b.id === req.trial).name}`, ok: !!this.state.secret.beaten[req.trial] });
      return out;
    },

    secretOpen(id) {
      return this.secretReqs(id).every((r) => r.ok);
    },

    // Kyber cost of the next attempt at a secret trial.
    secretCost(id) {
      return D.secretCost(this.state.secret.fails[id]);
    },

    // Pay the entry fee; false when the player cannot afford it.
    paySecretEntry(id) {
      const cost = this.secretCost(id);
      if (this.state.crystals < cost) return false;
      this.state.crystals -= cost;
      this.save();
      return true;
    },

    // Trials pay out cards only: the exclusive cards on the first win, shards
    // of them after that. Losing raises the next entry fee.
    completeSecret(params, won, rng, slotsBefore) {
      const enc = this.encounter(params);
      const sec = this.state.secret;
      if (!won) {
        this.state.stats.battlesLost += 1;
        sec.fails[enc.id] = (sec.fails[enc.id] || 0) + 1;
        const levelUps = this.gainXp(D.XP.loss);
        this.save();
        return { lost: true, secret: true, xp: D.XP.loss, levelUps, newSlot: this.slots() > slotsBefore, nextCost: this.secretCost(enc.id) };
      }
      this.state.stats.battlesWon += 1;
      const first = !sec.beaten[enc.id];
      sec.beaten[enc.id] = (sec.beaten[enc.id] || 0) + 1;
      sec.fails[enc.id] = 0;
      const cards = enc.rewards.map((id) => this.grantCard(id, false));
      const out = { secret: true, firstClear: first, cards, card: cards[0] || null, credits: 0, crystals: 0, aurodium: 0 };
      out.xp = D.XP.boss(enc.level);
      out.levelUps = this.gainXp(out.xp);
      out.newSlot = this.slots() > slotsBefore;
      this.save();
      return out;
    },

    secretUnlocked(id) {
      return D.SECRET_BOSSES.some((b) => b.rewards.includes(id) && this.state.secret.beaten[b.id]);
    },

    // Endless Tower: climb on a win, fall back to the checkpoint on a loss.
    completeTower(params, won, rng, slotsBefore) {
      const t = this.state.tower;
      const enc = this.encounter(params);
      const floor = enc.floor;
      if (!won) {
        this.state.stats.battlesLost += 1;
        const back = D.towerCheckpoint(floor);
        const fell = t.floor !== back;
        t.floor = back;
        t.runs = (t.runs || 0) + 1;
        if (fell) t.seed = (t.seed || 1) + 1;
        const levelUps = this.gainXp(D.XP.loss);
        this.save();
        return { lost: true, xp: D.XP.loss, levelUps, newSlot: this.slots() > slotsBefore, towerFloor: back, fell };
      }
      const spin = this.rollSpin(rng);
      this.state.stats.bestSpin = Math.max(this.state.stats.bestSpin, spin.mult);
      this.state.stats.battlesWon += 1;
      const r = D.towerRewards(floor);
      const newBest = floor > (t.best || 0);
      if (floor === t.floor) t.floor = floor + 1;
      t.best = Math.max(t.best || 0, floor);
      const out = { base: r.credits, crystals: r.crystals, aurodium: newBest ? r.aurodium : 0, firstClear: newBest, card: null, mult: spin.mult, table: spin.table, loaded: spin.loaded, towerFloor: t.floor, newBest };
      // 2.4 Battle Doctrines pay in the tower too (Grind cards in the squad).
      const tsq = (this.state.squads[enc.kind] || []).filter((id) => this.owns(id));
      const doc = root.Doctrines && root.Doctrines.on() ? root.Doctrines.rewards(tsq, enc.boss ? 'boss' : 'tower') : null;
      out.docCr = doc ? doc.cr : 0;
      out.doctrines = doc ? doc.names : [];
      out.credits = Math.round(out.base * spin.mult * (1 + out.docCr));
      out.xp = Math.round((enc.boss ? D.XP.boss(enc.level) : D.XP.stage(enc.level)) * (1 + (doc ? doc.xp : 0)));
      out.levelUps = this.gainXp(out.xp);
      out.newSlot = this.slots() > slotsBefore;
      this.state.credits += out.credits;
      this.state.crystals += out.crystals;
      this.state.aurodium += out.aurodium;
      this.save();
      return out;
    },

    // Update 2.1: battles replayed by Auto-repeat earn far less XP from level
    // 15. The rate drops as you climb (30% at 15, 2% less each level, 5% from
    // level 28), and keeps dropping the more you repeat in a day: the Nth
    // repeat today earns 1 / (1 + N/50) of that. Leaving it running all night
    // adds up to about a level or two, not a dozen. Playing yourself, and first
    // clears, always earn the full amount.
    farmXp(xp, params, firstClear) {
      const lv = this.state.account.level;
      if (!params || !params.farm || firstClear || lv < 15 || !(root.Update21 && root.Update21.on())) return xp;
      const day = Math.floor(Date.now() / 86400000);
      const f = this.state.farm && this.state.farm.day === day ? this.state.farm : (this.state.farm = { day, n: 0 });
      const rate = Math.max(0.05, 0.3 - (lv - 15) * 0.02) / (1 + f.n / 50);
      f.n += 1;
      return Math.max(1, Math.round(xp * rate));
    },

    // Record a finished battle and grant rewards (with the luck spin applied).
    completeEncounter(params, won, rng) {
      const slotsBefore = this.slots();
      if (params.type === 'tower') return this.completeTower(params, won, rng, slotsBefore);
      if (params.type === 'secret') return this.completeSecret(params, won, rng, slotsBefore);
      if (!won) {
        this.state.stats.battlesLost += 1;
        const xp = this.farmXp(D.XP.loss, params, false);
        const levelUps = this.gainXp(xp);
        this.save();
        return { lost: true, xp, farmed: xp < D.XP.loss, levelUps, newSlot: this.slots() > slotsBefore };
      }
      const spin = this.rollSpin(rng);
      this.state.stats.bestSpin = Math.max(this.state.stats.bestSpin, spin.mult);
      this.state.stats.battlesWon += 1;
      let out;
      let kind;
      if (params.type === 'boss') {
        const enc = D.BOSS_ENCOUNTERS.find((b) => b.id === params.boss);
        kind = enc.kind;
        const firstClear = !this.state.bosses[enc.id];
        const r = D.bossRewards(enc, firstClear);
        this.state.bosses[enc.id] = (this.state.bosses[enc.id] || 0) + 1;
        let card = null;
        if (r.card) {
          const pool = D.UNITS.filter((u) => u.kind === enc.kind && !u.exclusive && (u.rarity === 'epic' || u.rarity === 'legendary'));
          const pick = pool[Math.floor((rng || Math.random)() * pool.length)];
          card = this.grantCard(pick.id, false);
        }
        const aurodium = r.aurodium + Math.floor((rng || Math.random)() * (r.aurodiumMax - r.aurodium + 1));
        out = { base: r.credits, crystals: r.kyber, aurodium, firstClear, card };
      } else {
        const planet = D.PLANET_MAP[params.planet];
        kind = planet.stages[params.stage].kind;
        const r = D.stageRewards(planet.id, params.stage);
        const firstClear = this.planetCleared(planet.id) === params.stage;
        let planetBonus = 0;
        if (firstClear) {
          this.state.planets[planet.id] = params.stage + 1;
          if (this.planetComplete(planet.id)) planetBonus = D.PLANET_CLEAR_KYBER;
        }
        out = { base: r.credits, crystals: (firstClear ? r.firstClearCrystals : 0) + planetBonus, aurodium: planetBonus > 0 ? D.PLANET_CLEAR_AURODIUM : 0, firstClear, card: null, planetComplete: planetBonus > 0 };
      }
      // Bounty Hunters synergy pays out extra credits.
      const squad = this.state.squads[kind].filter((id) => this.owns(id));
      out.bounty = D.squadBonuses(squad).active.some((a) => a.trait === 'bounty');
      // 2.4 Battle Doctrines: Grind cards in the squad boost the payout.
      const doc = root.Doctrines && root.Doctrines.on() ? root.Doctrines.rewards(squad, params.type) : null;
      if (doc && doc.spin && (rng || Math.random)() < doc.spin) {
        const steps = spin.table.map((t) => t.mult).sort((x, y) => x - y);
        const up = steps.find((m) => m > spin.mult);
        if (up) { spin.mult = up; out.luckUp = true; this.state.stats.bestSpin = Math.max(this.state.stats.bestSpin, up); }
      }
      out.mult = spin.mult;
      out.table = spin.table;
      out.loaded = spin.loaded;
      out.docCr = doc ? doc.cr : 0;
      out.doctrines = doc ? doc.names : [];
      // 2.4: Greef Karga's Good Business.
      const greef = squad.includes('hn_greef') && root.Update24 && root.Update24.on() ? 1.1 : 1;
      out.credits = Math.round(out.base * spin.mult * (out.bounty ? 1.2 : 1) * (1 + out.docCr) * greef);
      if (doc && doc.ky && out.firstClear && out.crystals) out.crystals = Math.round(out.crystals * (1 + doc.ky));
      if (doc && doc.shard && squad.length && (rng || Math.random)() < doc.shard) {
        const pick = squad[Math.floor((rng || Math.random)() * squad.length)];
        if (this.state.units[pick]) { this.state.units[pick].shards += 5; out.docShard = { id: pick, n: 5 }; }
      }
      const enc = this.encounter(params);
      // 2.4: first clears of campaign stages pay 1.8x XP, so the first 100
      // stages (their boss stages included) take a new player to about level 24.
      const firstBoost = out.firstClear && params.type === 'stage' && root.Update24 && root.Update24.on() ? 1.8 : 1;
      const fullXp = Math.round((params.type === 'boss' ? D.XP.boss(enc.level) : D.XP.stage(enc.level)) * firstBoost * (1 + (doc ? doc.xp : 0)));
      out.xp = this.farmXp(fullXp, params, out.firstClear);
      out.farmed = out.xp < fullXp;
      out.levelUps = this.gainXp(out.xp);
      out.newSlot = this.slots() > slotsBefore;
      this.state.credits += out.credits;
      this.state.crystals += out.crystals;
      this.state.aurodium += out.aurodium;
      this.save();
      return out;
    },
  };

  root.Player = Player;
})(typeof window !== 'undefined' ? window : globalThis);

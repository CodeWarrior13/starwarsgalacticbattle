// Turn-based battle engine. Has no DOM access: it returns event lists that
// the UI plays back as animations.
//
// Turn order uses a turn meter: every unit fills its meter at a rate equal to
// its speed, and whoever reaches 100 first takes the next turn.

(function (root) {
  const D = root.GameData;
  const CRIT_CHANCE = 0.15;
  const CRIT_MULT = 1.5;
  const ULT_PER_ACTION = 9;
  const ULT_PER_DEALT = 45; // per 100% of a target's max HP dealt
  const ULT_PER_TAKEN = 60; // per 100% of own max HP taken

  let uidCounter = 0;

  function makeCombatant(entry, side, index) {
    const def = D.UNIT_MAP[entry.id];
    const stats = D.unitStats(def, entry.level, entry.stars, entry.elite);
    const abilities = D.abilitiesFor(def);
    return {
      uid: `${side}-${index}-${++uidCounter}`,
      id: def.id,
      def,
      abilities,
      side,
      index,
      level: entry.level,
      stars: entry.stars,
      elite: !!entry.elite,
      // Card skins (js/skins26.js): the other player's skin travels with their card. Looks only.
      sk: entry.sk === 1 ? 1 : 0,
      maxHp: stats.hp,
      hp: stats.hp,
      atk: stats.atk,
      armor: stats.def,
      spd: stats.spd,
      // Stagger the opening a little so equal-speed units don't tie.
      tm: Math.min(40, index * 3 + (side === 'player' ? 5 : 0)),
      cooldowns: abilities.map(() => 0),
      ult: 0,
      boss: !!def.boss,
      enraged: false,
      statuses: {},
      alive: true,
      mods: { crit: 0, critDmg: 0, double: 0, lifesteal: 0, regen: 0 },
    };
  }

  // Fold synergy / terrain mods into a combatant's stats.
  function applyMods(u, m) {
    u.mods = {
      crit: m.crit || 0,
      critDmg: m.critDmg || 0,
      double: m.double || 0,
      lifesteal: m.lifesteal || 0,
      regen: m.regen || 0,
    };
    u.maxHp = u.hp = Math.max(1, Math.round(u.maxHp * (1 + (m.hp || 0))));
    u.atk = Math.round(u.atk * (1 + (m.atk || 0)));
    u.armor = Math.round(u.armor * (1 + (m.def || 0)));
    u.spd = Math.max(40, Math.round(u.spd * (1 + (m.spd || 0))));
    u.tm = Math.min(99, u.tm + (m.tmStart || 0));
  }

  // Turns (across every unit) before Overtime starts; real fights rarely pass ~110.
  const OVERTIME = 200;

  class Battle {
    // opts.planet: planet id for terrain bonuses and hazards.
    constructor(playerSquad, enemySquad, rng, opts = {}) {
      this.rng = rng || Math.random;
      this.planet = opts.planet ? D.PLANET_MAP[opts.planet] : null;
      this.units = [
        ...playerSquad.map((e, i) => makeCombatant(e, 'player', i)),
        ...enemySquad.map((e, i) => makeCombatant(e, 'enemy', i)),
      ];
      this.bonuses = {};
      for (const side of ['player', 'enemy']) {
        const squad = this.side(side);
        const b = D.squadBonuses(squad.map((u) => u.id), opts.planet, squad.filter((u) => u.elite).map((u) => u.id));
        squad.forEach((u, i) => applyMods(u, b.perUnit[i]));
        // Early planets field slightly weaker enemies.
        if (side === 'enemy' && opts.enemyScale && opts.enemyScale !== 1) {
          for (const u of squad) {
            u.maxHp = u.hp = Math.round(u.maxHp * opts.enemyScale);
            u.atk = Math.round(u.atk * opts.enemyScale);
          }
        }
        this.bonuses[side] = b.active;
      }
      // 2.4 Battle Doctrines: each side's enemy debuffs and special rules.
      this.docs = { player: { x: {} }, enemy: { x: {} } };
      const Doc = root.Doctrines;
      if (Doc && Doc.on()) {
        for (const side of ['player', 'enemy']) this.docs[side] = Doc.battleRules(this.side(side).map((u) => u.id), this.side(side).filter((u) => u.elite).map((u) => u.id));
        for (const side of ['player', 'enemy']) {
          const own = this.docs[side];
          const foes = this.side(side === 'player' ? 'enemy' : 'player');
          for (const e of own.foe) {
            for (const u of foes) {
              if (!own.foeOk(u.def, e.s)) continue;
              if (e.m.atk) u.atk = Math.max(1, Math.round(u.atk * (1 + e.m.atk)));
              if (e.m.def) u.armor = Math.max(0, Math.round(u.armor * (1 + e.m.def)));
              if (e.m.tm) u.tm = Math.max(0, u.tm + e.m.tm);
            }
          }
          const squad = this.side(side);
          if (own.x.first && squad.length) {
            const fast = squad.reduce((a, u) => (u.spd > a.spd ? u : a), squad[0]);
            fast.tm = Math.min(99, fast.tm + 25 * this.docF(side, 'first'));
          }
          // Grand Inquisitor's Purge Order hits Jedi harder (on top of the -3% for all).
          if (own.x.purge) foes.filter((u) => D.traitsOf(u.id).includes('jedi')).forEach((u) => { u.atk = Math.max(1, Math.round(u.atk * (1 - 0.09 * this.docF(side, 'purge')))); });
        }
      }
      // 2.4 extras (HoloNet card forging, pair bonuses): js/hnbonus24.js.
      if (root.BattleExtras) for (const f of root.BattleExtras) { try { f(this, opts, playerSquad, enemySquad); } catch (e) { /* never block a battle */ } }
      this.turnCount = 0;
      this.lastHazard = 0;
      // Event boost: one faction on the player's side hits harder and lasts longer.
      if (opts.boost) {
        for (const u of this.side('player')) {
          if (u.def.faction !== opts.boost.faction) continue;
          u.maxHp = u.hp = Math.round(u.maxHp * (1 + opts.boost.pct));
          u.atk = Math.round(u.atk * (1 + opts.boost.pct));
        }
      }
      // Training battle: the player's squad cannot actually fall.
      this.tutorial = !!opts.tutorial;
    }

    // Planet hazards fire every N turns. Returns events or null.
    tickHazard() {
      const hz = this.planet && this.planet.hazard;
      if (!hz || this.turnCount === 0 || this.turnCount % hz.every !== 0 || this.lastHazard === this.turnCount) return null;
      this.lastHazard = this.turnCount;
      const e = hz.effect;
      const events = [{ type: 'hazard', id: hz.id, name: hz.name }, { type: 'log', text: `⚠ ${hz.name}! ${hz.desc.replace(/^Every \d+ turns /, '')}`, side: 'hazard' }];
      let pool = this.units.filter((u) => u.alive);
      if (e.except) pool = pool.filter((u) => !e.except.some((t) => D.traitsOf(u.id).includes(t)));
      if (e.faction) pool = pool.filter((u) => u.def.faction === e.faction);
      if (e.count) {
        const picked = [];
        while (picked.length < e.count && pool.length) picked.push(pool.splice(Math.floor(this.rng() * pool.length), 1)[0]);
        pool = picked;
      }
      for (const u of pool) {
        if (!u.alive) continue;
        if (e.type === 'damage') {
          this.applyDamage(u, Math.max(1, Math.round(u.maxHp * e.pct)), false, events, 'hazard');
          if (e.stun && u.alive && !u.boss && this.rng() < e.stun) {
            u.statuses.stun = 1;
            events.push({ type: 'status', uid: u.uid, status: 'stun', turns: 1 });
          }
          if (e.burn && u.alive && this.rng() < e.burn) {
            u.statuses.burn = Math.max(u.statuses.burn || 0, 2);
            events.push({ type: 'status', uid: u.uid, status: 'burn', turns: 2 });
          }
        } else if (e.type === 'heal') {
          const amount = Math.min(u.maxHp - u.hp, Math.round(u.maxHp * e.pct));
          u.hp += amount;
          events.push({ type: 'heal', uid: u.uid, amount, hp: u.hp });
        } else if (e.type === 'tm') {
          const tm0 = u.tm;
          u.tm = Math.max(0, Math.min(99, u.tm + e.amount));
          events.push({ type: 'tm', uid: u.uid, amount: e.amount, moved: u.tm - tm0 });
        } else if (e.type === 'stun') {
          if (u.boss) {
            events.push({ type: 'resist', uid: u.uid, immune: true });
          } else {
            u.statuses.stun = 1;
            events.push({ type: 'status', uid: u.uid, status: 'stun', turns: 1 });
          }
        }
      }
      return events;
    }

    get(uid) {
      return this.units.find((u) => u.uid === uid);
    }

    side(side) {
      return this.units.filter((u) => u.side === side);
    }

    living(side) {
      return this.units.filter((u) => u.alive && u.side === side);
    }

    opponents(unit) {
      return this.living(unit.side === 'player' ? 'enemy' : 'player');
    }

    allies(unit) {
      return this.living(unit.side);
    }

    winner() {
      if (this.living('enemy').length === 0) return 'player';
      if (this.living('player').length === 0) return 'enemy';
      return null;
    }

    // Advance every turn meter until someone reaches 100 and return them.
    advance() {
      const alive = this.units.filter((u) => u.alive);
      if (!alive.length) return null;
      let best = null;
      let bestTime = Infinity;
      for (const u of alive) {
        const t = Math.max(0, 100 - u.tm) / u.spd;
        if (t < bestTime - 1e-9 || (Math.abs(t - bestTime) < 1e-9 && u.spd > best.spd)) {
          best = u;
          bestTime = t;
        }
      }
      for (const u of alive) u.tm += u.spd * bestTime;
      best.tm = 100;
      this.turnCount++;
      return best;
    }

    // Upcoming turn order preview without mutating state.
    predictOrder(count) {
      const sim = this.units.filter((u) => u.alive).map((u) => ({ uid: u.uid, tm: u.tm, spd: u.spd }));
      const order = [];
      for (let n = 0; n < count && sim.length; n++) {
        let best = null;
        let bestTime = Infinity;
        for (const u of sim) {
          const t = Math.max(0, 100 - u.tm) / u.spd;
          if (t < bestTime - 1e-9 || (Math.abs(t - bestTime) < 1e-9 && u.spd > best.spd)) {
            best = u;
            bestTime = t;
          }
        }
        for (const u of sim) u.tm += u.spd * bestTime;
        best.tm = 0;
        order.push(best.uid);
      }
      return order;
    }

    // Start-of-turn upkeep: burn damage, stun check, status and cooldown ticks.
    beginTurn(unit) {
      const events = [{ type: 'turn', uid: unit.uid }];
      unit.healTaken = 0;
      if (unit.statuses.burn) {
        // Raid bosses have millions of health, so Burn takes 1% a turn from them instead of 8%.
        const amount = Math.max(1, Math.round(unit.maxHp * (unit.boss && unit.def.raid ? 0.01 : 0.08)));
        this.applyDamage(unit, amount, false, events, 'burn');
      }
      // Overtime: a fight that drags on (two sides out-healing each other)
      // wears everyone down a little more each turn so it always ends.
      if (unit.alive && this.turnCount >= OVERTIME) {
        if (!this.overtime) {
          this.overtime = true;
          events.push({ type: 'log', text: 'Overtime! Healing is halved and every fighter starts to wear down.' });
        }
        const pct = 0.03 * (1 + (this.turnCount - OVERTIME) / 25);
        this.applyDamage(unit, Math.max(1, Math.round(unit.maxHp * pct)), false, events, 'hazard');
      }
      if (unit.alive && unit.mods.regen > 0 && unit.hp < unit.maxHp) {
        const amount = Math.min(unit.maxHp - unit.hp, Math.round(unit.maxHp * unit.mods.regen * (this.overtime ? 0.5 : 1)));
        unit.hp += amount;
        events.push({ type: 'heal', uid: unit.uid, amount, hp: unit.hp, source: 'regen' });
      }
      if (unit.alive && unit.id === 'grogu' && this.docs && this.docs[unit.side].x.grogu) {
        const weak = this.side(unit.side).filter((u) => u.alive && u.hp < u.maxHp).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
        if (weak) this.docHeal(weak, 0.035 * this.docF(unit.side, 'grogu'), events);
      }
      let skipped = false;
      if (unit.alive && unit.statuses.stun) {
        skipped = true;
        events.push({ type: 'skip', uid: unit.uid });
        events.push({ type: 'log', text: `${unit.def.name} is stunned and loses their turn.` });
      }
      for (const key of Object.keys(unit.statuses)) {
        unit.statuses[key] -= 1;
        if (unit.statuses[key] <= 0) {
          delete unit.statuses[key];
          events.push({ type: 'statusEnd', uid: unit.uid, status: key });
        }
      }
      unit.cooldowns = unit.cooldowns.map((c) => Math.max(0, c - 1));
      if (!unit.alive) skipped = true;
      if (skipped) unit.tm = 0;
      return { events, skipped };
    }

    isReady(unit, abilityIndex) {
      if (unit.abilities[abilityIndex].ultimate) return unit.ult >= 100;
      return unit.cooldowns[abilityIndex] === 0;
    }

    validTargets(unit, abilityIndex) {
      const ab = unit.abilities[abilityIndex];
      if (ab.target === 'enemy') {
        const foes = this.opponents(unit);
        const taunters = foes.filter((f) => f.statuses.taunt);
        return taunters.length ? taunters : foes;
      }
      if (ab.target === 'ally') return this.allies(unit);
      return [];
    }

    needsTarget(unit, abilityIndex) {
      const t = unit.abilities[abilityIndex].target;
      return t === 'enemy' || t === 'ally';
    }

    resolveTargets(unit, ab, targetUid) {
      switch (ab.target) {
        case 'enemy':
        case 'ally':
          return [this.get(targetUid)];
        case 'allEnemies':
          return this.opponents(unit);
        case 'allAllies':
          return this.allies(unit);
        default:
          return [unit];
      }
    }

    act(unit, abilityIndex, targetUid) {
      const ab = unit.abilities[abilityIndex];
      if (!this.isReady(unit, abilityIndex)) throw new Error(`${ab.name} is not ready`);
      if (this.needsTarget(unit, abilityIndex)) {
        const valid = this.validTargets(unit, abilityIndex).map((u) => u.uid);
        if (!valid.includes(targetUid)) throw new Error('Invalid target');
      }

      const targets = this.resolveTargets(unit, ab, targetUid);
      const offensive = ab.target === 'enemy' || ab.target === 'allEnemies';
      const events = [{
        type: 'use', uid: unit.uid, ability: ab.name, abilityIndex, ultimate: !!ab.ultimate,
        targets: targets.map((t) => t.uid), offensive, aoe: ab.target.startsWith('all'),
      }];
      const targetText = ab.target === 'allEnemies' ? 'all enemies'
        : ab.target === 'allAllies' ? 'all allies'
          : ab.target === 'self' ? '' : targets[0].def.name;
      events.push({ type: 'log', text: `${unit.def.name} uses ${ab.name}${targetText ? ' on ' + targetText : ''}.`, side: unit.side });

      this.currentUltimate = !!ab.ultimate;
      this.currentAoe = ab.target === 'allEnemies';
      for (const eff of ab.effects) {
        // Revive brings back the first fallen ally instead of targeting the living.
        if (eff.type === 'revive') {
          // Raids: a reviver brings everyone else back before another reviver.
          const down = this.units.filter((u) => u.side === unit.side && !u.alive && u !== unit);
          const fallen = this.hnRaid ? (down.find((u) => !u.reviver) || down[0]) : down[0];
          if (fallen) {
            fallen.alive = true;
            fallen.hp = Math.round(fallen.maxHp * eff.pct * (this.hnRaid && unit.reviver ? 0.8 : 1));
            fallen.tm = 0;
            fallen.statuses = {};
            events.push({ type: 'revive', uid: fallen.uid, hp: fallen.hp });
            events.push({ type: 'log', text: `${fallen.def.name} is back in the fight!`, side: unit.side });
          } else {
            // Nobody to bring back: a small heal (5%, at most 2,000) and Defense Up + Offense Up for the team.
            const team = this.units.filter((u) => u.side === unit.side && u.alive);
            for (const a of team) this.applyEffect(unit, a, { type: 'heal', pct: Math.min(0.05, 2000 / Math.max(1, a.maxHp)) }, events);
            for (const a of team) { this.applyEffect(unit, a, { type: 'status', status: 'defUp', turns: 2, chance: 1 }, events); this.applyEffect(unit, a, { type: 'status', status: 'offUp', turns: 2, chance: 1 }, events); }
            events.push({ type: 'log', text: `No one to revive: ${unit.def.name} rallies the squad instead.`, side: unit.side });
          }
          continue;
        }
        let recipients = targets;
        if (eff.on === 'self') recipients = [unit];
        else if (eff.on === 'allies') recipients = this.allies(unit);
        for (const target of recipients) {
          if (!target.alive) continue;
          this.applyEffect(unit, target, eff, events);
        }
      }

      // Rare double hit: the attack's damage lands a second time at 60%.
      if (offensive && unit.alive && this.rng() < unit.mods.double) {
        const again = targets.filter((t) => t.alive);
        const dmgEffects = ab.effects.filter((e) => e.type === 'damage' && !e.on);
        if (again.length && dmgEffects.length) {
          events.push({ type: 'double', uid: unit.uid, targets: again.map((t) => t.uid) });
          events.push({ type: 'log', text: `${unit.def.name} strikes again! DOUBLE HIT!`, side: unit.side });
          for (const eff of dmgEffects) {
            for (const target of again) if (target.alive) this.applyEffect(unit, target, { ...eff, mult: eff.mult * 0.6 }, events);
          }
        }
      }

      this.currentUltimate = false;
      this.currentAoe = false;
      if (ab.ultimate) {
        unit.ult = 0;
      } else {
        unit.cooldowns[abilityIndex] = ab.cd;
        this.chargeUlt(unit, ULT_PER_ACTION);
      }
      events.push({ type: 'ult', uid: unit.uid, value: unit.ult });
      unit.tm = Math.max(0, unit.tm - 100);
      return events;
    }

    applyEffect(source, target, eff, events) {
      switch (eff.type) {
        case 'damage':
          for (let h = 0; h < eff.hits && target.alive; h++) {
            // Execute: bonus damage against badly wounded targets.
            const exec = eff.execute && target.hp / target.maxHp < eff.execute.below;
            if (exec) events.push({ type: 'execute', uid: target.uid });
            const { amount, crit } = this.rollDamage(source, target, eff.mult * (exec ? eff.execute.bonus : 1));
            this.applyDamage(target, amount, crit, events);
            if (source.mods.lifesteal > 0 && source.alive && source.hp < source.maxHp) {
              const heal = Math.min(source.maxHp - source.hp, Math.round(amount * source.mods.lifesteal));
              if (heal > 0) {
                source.hp += heal;
                events.push({ type: 'heal', uid: source.uid, amount: heal, hp: source.hp, source: 'lifesteal' });
              }
            }
            if (!this.currentUltimate) this.chargeUlt(source, (amount / target.maxHp) * ULT_PER_DEALT);
          }
          break;
        case 'heal': {
          const boost = this.docs ? 1 + (this.docs[target.side].x.heal || 0) : 1;
          let amount = Math.min(target.maxHp - target.hp, Math.round(target.maxHp * eff.pct * boost * (this.overtime ? 0.5 : 1)));
          // Some bosses (and their guards) can only be healed so much between each
          // unit's own turns, so a stack of healer ultimates can't refill them in one round.
          const capper = this.units.find((u) => u.boss && u.side === target.side && u.def.healCap);
          if (capper) {
            const room = Math.max(0, Math.round(target.maxHp * capper.def.healCap) - (target.healTaken || 0));
            amount = Math.min(amount, room);
            target.healTaken = (target.healTaken || 0) + amount;
          }
          target.hp += amount;
          events.push({ type: 'heal', uid: target.uid, amount, hp: target.hp });
          break;
        }
        case 'status': {
          if (target.boss && eff.status === 'stun') {
            events.push({ type: 'resist', uid: target.uid, immune: true });
            break;
          }
          if (this.rng() >= eff.chance) {
            events.push({ type: 'resist', uid: target.uid });
            break;
          }
          // Doctrines: Leia's Hope shrugs off each ally's first debuff, Echo's
          // Regs Recall each Trooper's first stun.
          if (this.docs && D.STATUS_INFO[eff.status] && D.STATUS_INFO[eff.status].kind === 'debuff') {
            const dx = this.docs[target.side].x;
            const regs = eff.status === 'stun' && dx.regs && !target.docRegs && D.traitsOf(target.id).includes('trooper');
            if (regs || (dx.hope && !target.docHope)) {
              if (regs) target.docRegs = true; else target.docHope = true;
              events.push({ type: 'resist', uid: target.uid });
              events.push({ type: 'log', text: `${target.def.name} shrugs it off (${regs ? 'Regs Recall' : 'Hope'}).`, side: target.side });
              break;
            }
          }
          target.statuses[eff.status] = Math.max(target.statuses[eff.status] || 0, eff.turns);
          events.push({ type: 'status', uid: target.uid, status: eff.status, turns: eff.turns });
          break;
        }
        case 'cleanse':
        case 'dispel': {
          const kind = eff.type === 'cleanse' ? 'debuff' : 'buff';
          const removed = Object.keys(target.statuses).filter((k) => D.STATUS_INFO[k] && D.STATUS_INFO[k].kind === kind);
          for (const k of removed) delete target.statuses[k];
          if (removed.length) events.push({ type: eff.type, uid: target.uid, removed });
          break;
        }
        case 'tm':
          const tm0 = target.tm;
          target.tm = Math.max(0, Math.min(200, target.tm + eff.amount));
          events.push({ type: 'tm', uid: target.uid, amount: eff.amount, moved: target.tm - tm0 });
          break;
        default:
          break;
      }
    }

    effectiveAtk(u) {
      let a = u.atk;
      if (u.statuses.offUp) a *= 1.5;
      if (u.statuses.offDown) a *= 0.6;
      return a;
    }

    effectiveArmor(u) {
      let d = u.armor;
      if (u.statuses.defUp) d *= 1.5;
      if (u.statuses.defDown) d *= 0.5;
      return d;
    }

    rollDamage(source, target, mult) {
      const variance = 0.9 + this.rng() * 0.2;
      const crit = this.rng() < CRIT_CHANCE + source.mods.crit;
      const mitigation = 150 / (150 + this.effectiveArmor(target));
      let amount = this.effectiveAtk(source) * 1.7 * mult * mitigation * variance;
      if (crit) amount *= CRIT_MULT + source.mods.critDmg;
      if (this.docs && source.side) {
        const sx = this.docs[source.side].x;
        const tx = this.docs[target.side].x;
        if (this.currentAoe) amount *= 1 + (sx.aoe || 0);
        else if (sx.marksman) amount *= 1 + 0.08 * this.docF(source.side, 'marksman');
        if (sx.assassin && target.hp / target.maxHp < 0.35) amount *= 1 + 0.22 * this.docF(source.side, 'assassin');
        if (tx.shield) amount *= 1 - 0.06 * this.docF(target.side, 'shield');
        if (tx.high && !target.docHigh) { target.docHigh = true; amount *= 1 - 0.5 * this.docF(target.side, 'high'); }
      }
      if (this.hnRaid && target.reviver && source.side !== target.side) amount *= 1.12;
      return { amount: Math.max(1, Math.round(amount)), crit };
    }

    chargeUlt(unit, amount) {
      if (unit.alive) unit.ult = Math.min(100, unit.ult + amount);
    }

    applyDamage(target, amount, crit, events, source) {
      // In training, hits on your squad are softened and never finish a unit off.
      if (this.tutorial && target.side === 'player') {
        amount = Math.max(1, Math.round(amount * 0.45));
        target.hp = Math.max(Math.min(target.hp, Math.ceil(target.maxHp * 0.15)), target.hp - amount);
      } else target.hp = Math.max(0, target.hp - amount);
      this.chargeUlt(target, (amount / target.maxHp) * ULT_PER_TAKEN);
      if (target.boss && !target.enraged && target.hp > 0 && target.hp <= target.maxHp / 2) {
        target.enraged = true;
        target.statuses.offUp = 99;
        target.ult = 100;
        events.push({ type: 'enrage', uid: target.uid });
        events.push({ type: 'log', text: `${target.def.name} is ENRAGED!`, side: 'enemy' });
      }
      events.push({ type: 'damage', uid: target.uid, amount, crit, hp: target.hp, source });
      if (target.hp === 0 && target.alive) {
        target.alive = false;
        target.statuses = {};
        target.tm = 0;
        target.ult = 0;
        events.push({ type: 'ko', uid: target.uid });
        events.push({ type: 'log', text: `${target.def.name} has been defeated!`, side: target.side === 'player' ? 'enemy' : 'player' });
        const kx = this.docs && this.docs[target.side].x;
        if (kx && (kx.magick || kx.unleashed)) {
          for (const u of this.side(target.side)) {
            if (!u.alive) continue;
            if (kx.magick) this.chargeUlt(u, 10 * this.docF(target.side, 'magick'));
            if (kx.unleashed) u.atk = Math.round(u.atk * (1 + 0.05 * this.docF(target.side, 'unleashed')));
          }
        }
      } else if (target.alive && this.docs) this.docGuard(target, events);
    }

    // A doctrine's Elite boost (1.25 when the card leading it is Elite).
    docF(side, key) {
      const f = this.docs && this.docs[side] && this.docs[side].f;
      return (f && f[key]) || 1;
    }

    // Doctrine heals: R2-D2's Plucky Repairs and IG-11's Nurse Mode.
    docGuard(target, events) {
      const dx = this.docs[target.side].x;
      const frac = target.hp / target.maxHp;
      if (dx.r2 && frac < 0.3 && !target.docR2) {
        target.docR2 = true;
        this.docHeal(target, 0.08 * this.docF(target.side, 'r2'), events);
      }
      if (dx.nurse && frac < 0.5 && !this.docs[target.side].nursed) {
        this.docs[target.side].nursed = true;
        const weak = this.side(target.side).filter((u) => u.alive).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
        if (weak) this.docHeal(weak, 0.2 * this.docF(target.side, 'nurse'), events);
      }
    }

    docHeal(u, pct, events) {
      const amount = Math.min(u.maxHp - u.hp, Math.round(u.maxHp * pct * (this.overtime ? 0.5 : 1)));
      if (amount <= 0) return;
      u.hp += amount;
      events.push({ type: 'heal', uid: u.uid, amount, hp: u.hp, source: 'regen' });
    }

    // Simple AI used by enemies and by the player's auto-battle.
    chooseAction(unit) {
      const abilities = unit.abilities;
      const allies = this.allies(unit);
      const hurt = allies.filter((a) => a.hp / a.maxHp < 0.65);
      let choice = 0;
      for (let i = abilities.length - 1; i > 0; i--) {
        if (!this.isReady(unit, i)) continue;
        const ab = abilities[i];
        if (ab.ultimate) {
          choice = i;
          break;
        }
        const heals = ab.effects.some((e) => e.type === 'heal');
        const offensive = ab.target === 'enemy' || ab.target === 'allEnemies';
        if (heals && !offensive && hurt.length === 0 && ab.target !== 'self') continue;
        if (ab.target === 'self' && heals && unit.hp / unit.maxHp > 0.8 && !ab.effects.some((e) => e.status === 'taunt')) continue;
        choice = i;
        break;
      }
      let targetUid = null;
      if (this.needsTarget(unit, choice)) {
        const valid = this.validTargets(unit, choice);
        const rev = this.hnRaid && unit.side === 'enemy' ? valid.filter((v) => v.reviver) : [];
        if (rev.length && this.rng() < 0.85) {
          rev.sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp);
          targetUid = rev[0].uid;
        } else if (this.rng() < 0.7) {
          valid.sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp);
          targetUid = valid[0].uid;
        } else {
          targetUid = valid[Math.floor(this.rng() * valid.length)].uid;
        }
      }
      return { abilityIndex: choice, targetUid };
    }
  }

  root.Battle = Battle;
})(typeof window !== 'undefined' ? window : globalThis);

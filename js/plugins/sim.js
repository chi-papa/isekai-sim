(() => {
  'use strict';

  const DATA = window.GAME_DATA;
  const { pick, randInt, clamp } = window.GAME_UTIL;

  // 8方向ベクトル
  const DIRS8 = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];

  kernel.register('sim', {
    init(k) {
      let world = null;
      let year = 1;
      let month = 0;
      let chapter = 1;
      let heroes = [];
      let focusIdx = 0;
      let npcs = [];
      let monsters = [];
      let dragons = [];

      let legacy = {
        generation: 1,
        soulLevel: 0,
        heirloom: null,
        heirloomArmor: null,
        hallOfFame: []
      };

      const relKey = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);
      const jobRank = jobId => window.SPRITES?.JOBS?.[jobId]?.rank ?? 0;
      const jobName = jobId => window.SPRITES?.JOBS?.[jobId]?.name ?? jobId;

      function emitFx(type, x, y, text, color) {
        k.emit('fx:spawn', { type, x, y, text, color });
      }

      function rollCheat(bonusSoul = 0) {
        const r = Math.random() - bonusSoul * 0.025;
        const rarity = r < 0.08 ? "UR" : r < 0.28 ? "SR" : r < 0.62 ? "R" : "N";
        const pool = DATA.cheats.filter(c => c.rarity === rarity);
        return pick(pool.length ? pool : DATA.cheats);
      }

      function getGuildRankInfo(pts) {
        let cur = DATA.guildRanks[0];
        for (const r of DATA.guildRanks) {
          if (pts >= r.pts) cur = r;
        }
        return cur;
      }

      function syncJobAbilities(h) {
        const jm = DATA.jobMeta[h.jobId];
        if (!jm) return;
        for (const sk of jm.skills || []) {
          if (!h.skills.includes(sk)) h.skills.push(sk);
        }
        for (const sp of jm.spells || []) {
          if (!h.spells.includes(sp)) h.spells.push(sp);
        }
      }

      function calcStats(h) {
        const race = DATA.races.find(r => r.id === h.raceId);
        const jm = DATA.jobMeta[h.jobId] || { pow: 12, def: 6, hp: 45, mp: 10 };
        const cheat = DATA.cheats.find(c => c.id === h.cheatId);
        const gInfo = getGuildRankInfo(h.guildPts || 0);
        h.guildRank = gInfo.rank;

        const wPow = h.weapon ? h.weapon.pow : 0;
        const aDef = h.armor ? h.armor.def : 0;
        const aHp  = h.armor ? h.armor.hp  : 0;
        const ageMod = h.age < 15 ? 0.88 : h.age >= 68 ? 0.85 : 1.0;

        const basePow = (jm.pow + h.lv * 3.2) * (race?.powMod || 1) * (cheat?.powMod || 1);
        const baseDef = (jm.def + h.lv * 1.8) * (race?.defMod || 1);

        h.power = Math.max(8, Math.round((basePow + h.bonusPow + wPow + gInfo.bonus) * ageMod));
        h.def   = Math.max(4, Math.round((baseDef + aDef + gInfo.bonus * 0.5) * ageMod));
        h.maxHp = Math.round(jm.hp + h.lv * 8 + aHp);
        h.maxMp = Math.round(jm.mp + h.lv * 4);
        h.hp = clamp(h.hp, 1, h.maxHp);
        h.mp = clamp(h.mp, 0, h.maxMp);
      }

      function createHero(slot, isMain) {
        const nation = DATA.nations[slot % DATA.nations.length];
        const cap = world.landmarks.find(l => l.type === "capital" && l.nationId === nation.id) || { x: 256, y: 256 };
        const startPos = world.findNearestLand(cap.x + randInt(-10, 10), cap.y + randInt(-10, 10), 40);
        const race = pick(DATA.races);
        const jobId = pick(["warrior_app", "thief_app", "priest_app"]);
        const cheat = rollCheat(isMain ? legacy.soulLevel : 0);
        const baseLife = randInt(race.lifespan[0], race.lifespan[1]) + (cheat.lifeMod || 0);

        const h = {
          slot,
          isMain,
          name: `${pick(DATA.names.first)}・${pick(DATA.names.last)}`,
          personality: pick(["hot", "cool", "chill", "bold"]),
          raceId: race.id,
          jobId,
          nationId: nation.id,
          cheatId: cheat.id,
          order: isMain ? "town" : pick(["hunt", "guild", "dungeon", "war", "church"]),
          age: 12,
          ageMonths: 0,
          lifespan: Math.max(48, baseLife + (isMain ? legacy.soulLevel * 2 : 0)),
          alive: true,
          lv: 1,
          exp: 0,
          hp: 50, maxHp: 50,
          mp: 15, maxMp: 15,
          power: 12, def: 6,
          faith: 10,
          guildPts: 0,
          guildRank: "F",
          money: 160 + (isMain ? legacy.soulLevel * 120 : 0),
          bonusPow: isMain ? legacy.soulLevel * 6 : 0,
          weapon: isMain && legacy.heirloom ? { ...legacy.heirloom } : null,
          armor:  isMain && legacy.heirloomArmor ? { ...legacy.heirloomArmor } : null,
          skills: [],
          spells: [],
          kills: 0,
          conquests: 0,
          rivalDuels: 0,
          rivalWins: 0,
          dragonKills: 0,
          rareFound: 0,
          x: startPos.x, y: startPos.y,
          rx: startPos.x, ry: startPos.y,
          tx: null, ty: null,
          blockedDirs: [],
          stuckCount: 0,
          lastDir: -1,
          duelCooldown: 4, // 誕生直後の即決闘だけ避ける
          stayMonths: 4,
          act: "✨誕生",
          bubble: "✨転生!",
          bubbleTtl: 3,
          metRival: false
        };
        syncJobAbilities(h);
        calcStats(h);
        h.hp = h.maxHp;
        h.mp = h.maxMp;
        return h;
      }

      // ===== 歩けない方向を避け、失敗した方向には次は行こうとしない移動アルゴリズム =====
      function stepMoveSmart(h, targetX, targetY) {
        const desiredIdxOrder = DIRS8.map((d, i) => ({
          i, dx: d[0], dy: d[1],
          score: targetX !== null
            ? Math.hypot((h.x + d[0]) - targetX, (h.y + d[1]) - targetY)
            : (i === h.lastDir ? -0.6 : Math.random() * 2)
        })).sort((a, b) => a.score - b.score);

        let moved = false;
        for (const cand of desiredIdxOrder) {
          if (h.blockedDirs.includes(cand.i)) continue;

          const nx = h.x + cand.dx;
          const ny = h.y + cand.dy;
          if (world.isWalkable(nx, ny)) {
            h.x = nx;
            h.y = ny;
            h.lastDir = cand.i;
            h.stuckCount = 0;
            if (h.blockedDirs.length) h.blockedDirs.shift();
            moved = true;
            break;
          } else {
            if (!h.blockedDirs.includes(cand.i)) h.blockedDirs.push(cand.i);
          }
        }

        if (!moved) {
          h.blockedDirs = [];
          h.stuckCount = (h.stuckCount || 0) + 1;
          const open = DIRS8.filter(([dx, dy]) => world.isWalkable(h.x + dx, h.y + dy));
          if (open.length) {
            const [dx, dy] = pick(open);
            h.x += dx; h.y += dy;
          }
          if (h.stuckCount >= 3) {
            h.tx = null; h.ty = null;
            h.stuckCount = 0;
          }
        }
        return moved;
      }

      // 惹かれ合う相手（最も近い、または宿命のライバル）を探す
      function findMagneticRival(h) {
        const others = heroes.filter(o => o.slot !== h.slot && o.alive && (o.duelCooldown || 0) <= 0);
        if (!others.length) return null;

        // 距離が近い相手ほど強く惹かれ合う（同じくらいならライバル同士を優先）
        others.sort((a, b) => {
          const da = Math.hypot(a.x - h.x, a.y - h.y) * (!a.isMain && !h.isMain ? 0.88 : 1.0);
          const db = Math.hypot(b.x - h.x, b.y - h.y) * (!b.isMain && !h.isMain ? 0.88 : 1.0);
          return da - db;
        });
        return others[0];
      }

      function gainExp(h, amount) {
        h.exp += amount;
        const need = h.lv * 30 + 20;
        if (h.exp >= need) {
          h.exp -= need;
          h.lv += 1;
          h.bonusPow += 2;
          calcStats(h);
          h.hp = h.maxHp;
          h.mp = h.maxMp;
          emitFx("levelup", h.x, h.y, `Lv.${h.lv}!`, "#55d6ff");
          if (h.isMain) k.emit('sfx:play', { id: 'levelup' });

          const jm = DATA.jobMeta[h.jobId];
          if (jm && jm.next.length && h.lv >= jm.reqLv) {
            const nextJob = pick(jm.next);
            h.jobId = nextJob;
            syncJobAbilities(h);
            calcStats(h);
            h.hp = h.maxHp;
            h.mp = h.maxMp;
            emitFx("classup", h.x, h.y, `転職:${jobName(nextJob)}!`, "#ffd400");
            k.emit('dialogue:trigger', { hero: h, trigger: 'classup', major: true, vars: { job: jobName(nextJob) } });
            if (h.isMain) {
              k.emit('sfx:play', { id: 'classup' });
              k.emit('news:push', { text: `👑【転職進化】主役「${h.name}」が【${jobName(nextJob)}】へ覚醒！新たな技・魔法を習得！`, type: 'major' });
            } else {
              k.emit('news:push', { text: `⚡【ライバル進化】${h.name}が【${jobName(nextJob)}】へクラスチェンジ！`, type: 'rival' });
            }
          }
        }
      }

      function grantRareEquipment(h, source) {
        const wPool = DATA.weapons.filter(w => w.source === source);
        const aPool = DATA.armors.filter(a => a.source === source);
        const pickWeapon = wPool.length && (!aPool.length || Math.random() < 0.55);
        if (pickWeapon) {
          const w = pick(wPool);
          if (!h.weapon || w.pow > h.weapon.pow) {
            h.weapon = { ...w };
            h.rareFound++;
            calcStats(h);
            emitFx("classup", h.x, h.y, `${w.icon}${w.name}!`, "#ff6b81");
            k.emit('dialogue:trigger', { hero: h, trigger: 'rare', major: true, vars: { item: w.name } });
            k.emit('news:push', { text: `✨【超レア入手】${h.name}が[${w.rarity}] ${w.icon}${w.name} を手に入れた！！`, type: 'major' });
            return true;
          }
        } else if (aPool.length) {
          const a = pick(aPool);
          if (!h.armor || a.def > h.armor.def) {
            h.armor = { ...a };
            h.rareFound++;
            calcStats(h);
            emitFx("classup", h.x, h.y, `${a.icon}${a.name}!`, "#ff6b81");
            k.emit('dialogue:trigger', { hero: h, trigger: 'rare', major: true, vars: { item: a.name } });
            k.emit('news:push', { text: `✨【超レア入手】${h.name}が[${a.rarity}] ${a.icon}${a.name} を手に入れた！！`, type: 'major' });
            return true;
          }
        }
        return false;
      }

      function computeCombatStrike(h) {
        if (h.hp < h.maxHp * 0.55) {
          const healSpell = h.spells.find(s => DATA.spells[s]?.kind === "heal" && h.mp >= DATA.spells[s].mp);
          if (healSpell) {
            const sp = DATA.spells[healSpell];
            h.mp -= sp.mp;
            const amt = Math.round(h.maxHp * sp.healPct);
            h.hp = Math.min(h.maxHp, h.hp + amt);
            emitFx("heal", h.x, h.y, `✨${healSpell} +${amt}`, sp.color);
          }
        }

        if (Math.random() < 0.55) {
          const atkSpells = h.spells.filter(s => DATA.spells[s]?.kind === "atk" && h.mp >= DATA.spells[s].mp);
          const usableSkills = h.skills.filter(s => DATA.skills[s] && h.mp >= DATA.skills[s].mp);
          if (atkSpells.length && (!usableSkills.length || Math.random() < 0.5)) {
            const sName = pick(atkSpells);
            const sp = DATA.spells[sName];
            h.mp -= sp.mp;
            emitFx("magic", h.x, h.y, `✨${sName}!`, sp.color);
            return { attack: h.power * sp.mult, label: sName };
          }
          if (usableSkills.length) {
            const skName = pick(usableSkills);
            const sk = DATA.skills[skName];
            h.mp -= sk.mp;
            emitFx("slash", h.x, h.y, `⚔️${skName}!`, sk.color);
            return { attack: h.power * sk.mult, label: skName };
          }
        }
        return { attack: h.power, label: null };
      }

      function tryShop(h) {
        const curW = h.weapon ? h.weapon.pow : 0;
        const w = DATA.weapons.find(x => x.shop && x.pow > curW && h.money >= x.cost);
        if (w) {
          h.money -= w.cost;
          h.weapon = { ...w };
          calcStats(h);
          h.act = `${w.icon}買物`;
          emitFx("gold", h.x, h.y, `${w.icon}${w.name}`, "#f4c542");
          k.emit('dialogue:trigger', { hero: h, trigger: 'buy', vars: { item: w.name } });
          return true;
        }
        const curA = h.armor ? h.armor.def : 0;
        const a = DATA.armors.find(x => x.shop && x.def > curA && h.money >= x.cost);
        if (a) {
          h.money -= a.cost;
          h.armor = { ...a };
          calcStats(h);
          h.act = `${a.icon}買物`;
          emitFx("gold", h.x, h.y, `${a.icon}${a.name}`, "#55d6ff");
          k.emit('dialogue:trigger', { hero: h, trigger: 'buy', vars: { item: a.name } });
          return true;
        }
        return false;
      }

      function spawnWorldEntities() {
        npcs = [];
        const towns = world.landmarks.filter(l => ["capital", "town", "village", "guild", "church"].includes(l.type));
        const npcJobs = ["warrior", "mage", "priest", "thief", "knight", "warrior_app", "priest_app"];
        for (let i = 0; i < 40; i++) {
          const base = towns[i % Math.max(1, towns.length)] || { x: 256, y: 256 };
          const p = world.findNearestLand(base.x + randInt(-18, 18), base.y + randInt(-18, 18), 30);
          npcs.push({ id: `npc_${i}`, jobId: pick(npcJobs), x: p.x, y: p.y, rx: p.x, ry: p.y, blockedDirs: [], lastDir: -1 });
        }

        monsters = [];
        const wilds = world.landmarks.filter(l => ["dungeon", "bandit", "volcano"].includes(l.type));
        for (let i = 0; i < 120; i++) {
          const nearWild = i < 50 && wilds.length;
          const anchor = nearWild ? wilds[i % wilds.length] : { x: randInt(50, 460), y: randInt(50, 460) };
          const p = world.findNearestLand(anchor.x + randInt(-20, 20), anchor.y + randInt(-20, 20), 40);
          const mRank = nearWild ? (i % 5 === 0 ? 2 : 1) : (Math.random() < 0.22 ? 1 : 0);
          const mIdx = randInt(0, window.SPRITES.MONSTERS.length - 1);
          const mTpl = window.SPRITES.MONSTERS[mIdx];
          const mr = window.SPRITES.MONSTER_RANKS[mRank];
          monsters.push({
            id: `m_${i}`, monIdx: mIdx, rank: mRank,
            name: `${mRank > 0 ? mr.name : ""}${mTpl.name}`,
            pow: Math.round(mTpl.basePow * mr.mult),
            reward: Math.round(mTpl.reward * mr.mult),
            x: p.x, y: p.y, rx: p.x, ry: p.y,
            alive: true, respawn: 0, blockedDirs: [], lastDir: -1
          });
        }

        dragons = [
          { id: "dr_1", name: "紅蓮の古龍", rank: 1, pow: 145, reward: 1600, x: 140, y: 110, rx: 140, ry: 110, alive: true, respawn: 0 },
          { id: "dr_2", name: "覇王黒龍",   rank: 3, pow: 240, reward: 3200, x: 370, y: 390, rx: 370, ry: 390, alive: true, respawn: 0 }
        ];
      }

      function startNewLife(resetWorld = false, customSeed) {
        if (resetWorld) {
          k.emit('world:generate', { seed: customSeed });
          return;
        }
        year = 1;
        month = 0;
        chapter = 1;
        heroes = [
          createHero(0, true),
          createHero(1, false),
          createHero(2, false),
          createHero(3, false)
        ];
        focusIdx = 0;
        spawnWorldEntities();
        k.emit('dialogue:trigger', { hero: heroes[0], trigger: 'born', major: true });
        k.emit('sim:updated', getSnapshot());
        k.emit('camera:focus', { x: heroes[0].x, y: heroes[0].y, instant: true });
        k.emit('news:push', { text: `🌟第${legacy.generation}代 主役「${heroes[0].name}」が転生！惹かれ合うライバルたちとの宿命が始まる。`, type: 'major' });
      }

      function moveHero(h) {
        // 1. HPが30%以下なら最寄りの教会か町へ自動で回復に向かう
        if (h.hp < h.maxHp * 0.3 && h.tx === null) {
          const safe = world.landmarks
            .filter(l => l.type === "church" || l.type === "capital" || l.type === "town")
            .sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0];
          if (safe) { h.tx = safe.x; h.ty = safe.y; h.act = "🏥回復へ"; }
        }

        // 2. ライバル同士の「宿命の引力」（惹かれ合う動き）
        if (!h.isMain && (h.duelCooldown || 0) <= 0 && h.hp >= h.maxHp * 0.45) {
          const magTarget = findMagneticRival(h);
          if (magTarget) {
            const dist = Math.hypot(magTarget.x - h.x, magTarget.y - h.y);
            // 近いほど強い引力（35マス以内は90%、120マス以内は68%、遠方でも50%で惹かれ合う）
            const pullChance = dist <= 35 ? 0.90 : dist <= 120 ? 0.68 : 0.50;
            if (Math.random() < pullChance) {
              h.tx = null;
              h.ty = null;
              stepMoveSmart(h, magTarget.x, magTarget.y);
              h.act = dist <= 25 ? "⚡宿命接近" : "🧲好敵手";
              if (dist <= 18 && !h.bubble && Math.random() < 0.35) {
                h.bubble = `🔥${magTarget.name.split("・")[0]}…!`;
                h.bubbleTtl = 2;
              }
              return;
            }
          }
        }

        // 3. 目的地がある場合
        if (h.tx !== null && h.ty !== null) {
          if (Math.hypot(h.tx - h.x, h.ty - h.y) <= 2) {
            h.tx = null; h.ty = null;
            h.stayMonths = randInt(2, 4);
            h.bubble = "📍到着";
            h.bubbleTtl = 2;
            return;
          }
          stepMoveSmart(h, h.tx, h.ty);
          return;
        }

        // 4. 町暮らし滞在
        const nearTown = world.landmarks.find(l => ["capital", "town", "village"].includes(l.type) && Math.hypot(l.x - h.x, l.y - h.y) <= 6);
        if (nearTown && h.stayMonths > 0 && h.order === "town") {
          h.stayMonths--;
          stepMoveSmart(h, null, null);
          h.hp = Math.min(h.maxHp, h.hp + Math.round(h.maxHp * 0.25));
          h.mp = Math.min(h.maxMp, h.mp + Math.round(h.maxMp * 0.35));
          if (tryShop(h)) return;
          const r = Math.random();
          if (r < 0.32) {
            h.bonusPow += 2; gainExp(h, 12); h.act = "⚔️鍛錬"; h.bubble = "⚔️鍛錬"; h.bubbleTtl = 2;
            if (Math.random() < 0.45) k.emit('dialogue:trigger', { hero: h, trigger: 'town_train' });
          } else if (r < 0.58) {
            gainExp(h, 15); h.money += 35; h.act = "📖勉強"; h.bubble = "📖勉強"; h.bubbleTtl = 2;
            if (Math.random() < 0.45) k.emit('dialogue:trigger', { hero: h, trigger: 'town_study' });
          } else if (r < 0.80) {
            h.money += 55; h.act = "💰仕事"; h.bubble = "💰+55G"; h.bubbleTtl = 2;
          } else {
            h.act = "🍺酒場"; h.bubble = "🍺休息"; h.bubbleTtl = 2;
            if (Math.random() < 0.45) k.emit('dialogue:trigger', { hero: h, trigger: 'town_rest' });
          }
          return;
        }

        // 5. 指示に応じた行動
        if (h.order === "town") {
          const t = pick(world.landmarks.filter(l => ["capital", "town", "village"].includes(l.type)));
          if (t) { h.tx = t.x; h.ty = t.y; h.act = "🏘️町へ"; }
        } else if (h.order === "guild") {
          const g = pick(world.landmarks.filter(l => l.type === "guild"));
          if (g) { h.tx = g.x; h.ty = g.y; h.act = "📜ギルド"; }
        } else if (h.order === "church") {
          const ch = pick(world.landmarks.filter(l => l.type === "church"));
          if (ch) { h.tx = ch.x; h.ty = ch.y; h.act = "⛪巡礼"; }
        } else if (h.order === "hunt") {
          const aliveM = monsters.filter(m => m.alive).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y));
          if (aliveM.length) {
            stepMoveSmart(h, aliveM[0].x, aliveM[0].y);
            h.act = "⚔️狩り";
          }
        } else if (h.order === "dungeon") {
          const meteor = world.landmarks.find(l => l.type === "meteor" && !l.looted);
          const spot = meteor || pick(world.landmarks.filter(l => l.type === "dungeon" || l.type === "volcano"));
          if (spot) { h.tx = spot.x; h.ty = spot.y; h.act = spot.type === "meteor" ? "☄️隕石へ" : spot.type === "volcano" ? "🌋火山へ" : "🕳️迷宮へ"; }
        } else if (h.order === "war") {
          const enemies = DATA.nations.filter(n => n.id !== h.nationId && world.relations[relKey(h.nationId, n.id)] === "war");
          const targetCap = enemies.length
            ? world.landmarks.find(l => l.nationId === pick(enemies).id)
            : pick(world.landmarks.filter(l => l.nationId && l.nationId !== h.nationId));
          if (targetCap) { h.tx = targetCap.x; h.ty = targetCap.y; h.act = "🛡️出陣"; }
        } else if (h.order === "rival") {
          const rivals = heroes.filter(o => o.slot !== h.slot && o.alive).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y));
          if (rivals.length) { stepMoveSmart(h, rivals[0].x, rivals[0].y); h.act = "🔥追跡"; }
        } else if (h.order === "dragon") {
          const dr = dragons.find(d => d.alive);
          if (dr) { stepMoveSmart(h, dr.x, dr.y); h.act = "🐉竜狩"; }
          else stepMoveSmart(h, null, null);
        } else {
          stepMoveSmart(h, null, null);
        }
      }

      // ===== 宿命のライバル決闘（主役vsライバル・ライバルvsライバル 共通） =====
      function executeRivalDuel(a, b) {
        a.rivalDuels++;
        b.rivalDuels++;
        if (a.isMain || b.isMain) {
          heroes[0].metRival = true;
        }

        // 双方が技や魔法を繰り出す
        const strikeA = computeCombatStrike(a);
        const strikeB = computeCombatStrike(b);
        const scoreA = (strikeA.attack + a.def * 0.35) * (0.82 + Math.random() * 0.38);
        const scoreB = (strikeB.attack + b.def * 0.35) * (0.82 + Math.random() * 0.38);

        const winner = scoreA >= scoreB ? a : b;
        const loser  = winner === a ? b : a;

        winner.rivalWins = (winner.rivalWins || 0) + 1;
        winner.bonusPow += 6;
        winner.money += 200;
        gainExp(winner, 55);
        winner.act = "🏆決闘勝";

        const dmg = Math.max(10, Math.round(loser.maxHp * (0.28 + Math.random() * 0.14)));
        loser.hp = Math.max(1, loser.hp - dmg);
        loser.bonusPow += 2; // 敗北からも学ぶ
        gainExp(loser, 32);
        loser.act = "🔥再起";

        // 決闘クールダウンを付与し、一旦別方向へ離れて再成長→再戦するサイクルに
        const cd = randInt(10, 16);
        a.duelCooldown = cd;
        b.duelCooldown = cd;
        a.tx = null; a.ty = null;
        b.tx = null; b.ty = null;

        // 敗者は最寄りの教会か町へ傷を癒やしに向かう
        const shelter = world.landmarks
          .filter(l => l.type === "church" || l.type === "town" || l.type === "capital")
          .sort((u, v) => Math.hypot(u.x - loser.x, u.y - loser.y) - Math.hypot(v.x - loser.x, v.y - loser.y))[0];
        if (shelter && !loser.isMain) {
          loser.tx = shelter.x;
          loser.ty = shelter.y;
        }

        // 敵対国家同士のライバル決闘で勝利したら、その場の領土を勝者国へ少し塗り替える
        if (winner.nationId && loser.nationId && winner.nationId !== loser.nationId) {
          if (world.relations[relKey(winner.nationId, loser.nationId)] === "war") {
            k.emit('world:conquer', { x: winner.x, y: winner.y, radius: 10, nationId: winner.nationId });
            winner.conquests++;
          }
        }

        // 派手なエフェクト＆セリフ＆ニュース
        emitFx("explosion", winner.x, winner.y, "⚔️宿命の決闘!", "#c58bff");
        const wShort = winner.name.split("・")[0];
        const lShort = loser.name.split("・")[0];
        k.emit('dialogue:trigger', { hero: winner, trigger: 'rival_win',  major: winner.isMain || winner.slot === focusIdx, vars: { target: lShort } });
        k.emit('dialogue:trigger', { hero: loser,  trigger: 'rival_lose', major: loser.isMain  || loser.slot === focusIdx,  vars: { target: wShort } });

        const tag = (a.isMain || b.isMain) ? "⚔️【宿命の対決】" : "⚡【ライバル激突】";
        k.emit('news:push', {
          text: `${tag}${winner.name}が${loser.name}との一騎打ちを制した！（⚔️${winner.power} vs ${loser.power}）`,
          type: 'rival'
        });

        calcStats(winner);
        calcStats(loser);
      }

      function resolveEncounters(h) {
        h.mp = Math.min(h.maxMp, h.mp + Math.max(2, Math.round(h.maxMp * 0.12)));

        // 1. ライバル同士の宿命の決闘（主役vsライバル、ライバルvsライバルすべて発生！）
        if ((h.duelCooldown || 0) <= 0) {
          const opponent = heroes.find(o =>
            o.slot !== h.slot &&
            o.alive &&
            (o.duelCooldown || 0) <= 0 &&
            Math.hypot(o.x - h.x, o.y - h.y) <= 5
          );
          if (opponent) {
            executeRivalDuel(h, opponent);
            return;
          }
        }

        // 2. ドラゴン決戦
        for (const dr of dragons) {
          if (!dr.alive) continue;
          if (Math.hypot(dr.x - h.x, dr.y - h.y) <= 5) {
            const strike = computeCombatStrike(h);
            if (strike.attack * (0.85 + Math.random() * 0.4) >= dr.pow) {
              dr.alive = false;
              dr.respawn = 48;
              h.dragonKills++;
              h.kills++;
              h.money += dr.reward;
              h.bonusPow += 20;
              gainExp(h, 130);
              h.act = "🐉英雄";
              emitFx("explosion", dr.x, dr.y, `🐉討伐! +${dr.reward}G`, "#ffd400");
              grantRareEquipment(h, "dragon");
              k.emit('dialogue:trigger', { hero: h, trigger: 'dragon_win', major: true });
              k.emit('news:push', { text: `🐉【伝説達成】${h.isMain ? "主役" : "ライバル"}「${h.name}」が${dr.name}を討伐！！`, type: 'major' });
            } else {
              const dmg = Math.max(10, Math.round((dr.pow - h.def * 0.7) * 0.45));
              h.hp = Math.max(1, h.hp - dmg);
              emitFx("hit", h.x, h.y, `-${dmg}HP`, "#ff4a5a");
              k.emit('dialogue:trigger', { hero: h, trigger: 'dragon_lose', major: true });
            }
            return;
          }
        }

        // 3. モンスター戦闘
        const foe = monsters.find(m => m.alive && Math.hypot(m.x - h.x, m.y - h.y) <= 4);
        if (foe) {
          const strike = computeCombatStrike(h);
          if (strike.attack * (0.82 + Math.random() * 0.42) >= foe.pow) {
            foe.alive = false;
            foe.respawn = 18;
            h.kills++;
            h.guildPts += 4 + foe.rank * 6;
            h.money += foe.reward;
            const takeDmg = Math.max(0, Math.round((foe.pow - h.def) * 0.22));
            h.hp = Math.max(1, h.hp - takeDmg);
            gainExp(h, 16 + foe.rank * 18);
            h.bubble = strike.label ? `${strike.label}! +${foe.reward}G` : `⚔️+${foe.reward}G`;
            h.bubbleTtl = 2;
            h.act = "⚔️勝利";
            emitFx("hit", foe.x, foe.y, `+${foe.reward}G`, "#f4c542");
            if (foe.rank === 2) {
              k.emit('dialogue:trigger', { hero: h, trigger: 'boss', major: true });
            }
          } else {
            const takeDmg = Math.max(8, Math.round((foe.pow - h.def * 0.6) * 0.4));
            h.hp = Math.max(1, h.hp - takeDmg);
            h.bubble = `💥-${takeDmg}HP`;
            h.bubbleTtl = 2;
            emitFx("hit", h.x, h.y, `-${takeDmg}`, "#ff6b6b");
          }
          return;
        }

        // 4. 戦争中の敵領土制圧
        const cellOwner = world.OWNER[h.y * world.W + h.x];
        if (h.nationId && cellOwner && cellOwner !== h.nationId) {
          if (world.relations[relKey(h.nationId, cellOwner)] === "war" && h.power >= 35 && Math.random() < 0.45) {
            k.emit('world:conquer', { x: h.x, y: h.y, radius: 14, nationId: h.nationId });
            h.conquests++;
            h.money += 220;
            gainExp(h, 35);
            h.act = "🔥戦功";
            const nat = DATA.nations.find(n => n.id === h.nationId);
            emitFx("explosion", h.x, h.y, `🏴${nat?.short}制圧!`, nat?.color || "#ff4a5a");
            k.emit('dialogue:trigger', { hero: h, trigger: 'conquer', major: true });
            k.emit('news:push', { text: `🏴【戦功】${h.name}が敵領土を切り取り、${nat?.short}の勢力を拡大！`, type: 'war' });
            return;
          }
        }

        // 5. 拠点イベント（教会・ギルド・隕石跡・火山・町）
        const lm = world.landmarks.find(l => Math.hypot(l.x - h.x, l.y - h.y) <= 4);
        if (lm) {
          if (lm.type === "church") {
            h.hp = h.maxHp;
            h.mp = h.maxMp;
            h.faith = Math.min(100, (h.faith || 0) + 6);
            if (Math.random() < 0.2) h.lifespan += 1;
            h.act = "⛪祈り";
            emitFx("heal", h.x, h.y, "⛪全回復＆祈り", "#fff3a8");
            if (Math.random() < 0.5) k.emit('dialogue:trigger', { hero: h, trigger: 'pray' });
          } else if (lm.type === "guild") {
            const reward = 85 + h.lv * 10;
            h.money += reward;
            h.guildPts += 14;
            gainExp(h, 22);
            calcStats(h);
            h.act = `📜ギルド${h.guildRank}`;
            emitFx("gold", h.x, h.y, `📜依頼+${reward}G`, "#f4c542");
            if (Math.random() < 0.5) k.emit('dialogue:trigger', { hero: h, trigger: 'guild' });
          } else if (lm.type === "meteor" && !lm.looted) {
            lm.looted = true;
            h.act = "☄️星鉄発見";
            if (!grantRareEquipment(h, "meteor")) {
              h.money += 800;
              emitFx("gold", h.x, h.y, "☄️星鉄+800G", "#55d6ff");
            }
          } else if (lm.type === "volcano" && Math.random() < 0.35) {
            h.act = "🌋火山探索";
            if (!grantRareEquipment(h, "volcano")) {
              h.bonusPow += 4;
              emitFx("explosion", h.x, h.y, "🌋炎の鍛錬+4", "#ff6b4a");
            }
          } else if (lm.type === "town" || lm.type === "capital") {
            h.hp = Math.min(h.maxHp, h.hp + Math.round(h.maxHp * 0.4));
            h.mp = Math.min(h.maxMp, h.mp + Math.round(h.maxMp * 0.4));
            tryShop(h);
          }
        }
      }

      function stepWorldPolitics() {
        if (Math.random() < 0.14) {
          const a = pick(DATA.nations);
          const b = pick(DATA.nations.filter(n => n.id !== a.id));
          const key = relKey(a.id, b.id);
          const cur = world.relations[key] || "neutral";
          if (cur === "neutral") {
            if (Math.random() < 0.55) {
              k.emit('world:setRelation', { a: a.id, b: b.id, state: "war" });
              k.emit('news:push', { text: `🔥【開戦】${a.short}と${b.short}が大陸の覇権を巡り開戦！`, type: 'war' });
            } else {
              k.emit('world:setRelation', { a: a.id, b: b.id, state: "ally" });
              k.emit('news:push', { text: `🤝【同盟】${a.short}と${b.short}が同盟を締結。`, type: 'major' });
            }
          } else if (cur === "war" && Math.random() < 0.25) {
            k.emit('world:setRelation', { a: a.id, b: b.id, state: "neutral" });
            k.emit('news:push', { text: `🕊️【講和】${a.short}と${b.short}が停戦した。`, type: 'normal' });
          }
        }

        if (Math.random() < 0.35) {
          const warPairs = [];
          for (let i = 1; i <= 5; i++) {
            for (let j = i + 1; j <= 5; j++) {
              if (world.relations[relKey(i, j)] === "war") warPairs.push([i, j]);
            }
          }
          if (warPairs.length) {
            const [n1, n2] = pick(warPairs);
            const { areas } = world.computeNationAreas();
            const powOf = nid => areas[nid] * 0.08 + heroes.filter(h => h.alive && h.nationId === nid).reduce((s, h) => s + h.power * 2.2, 0);
            const winner = powOf(n1) * (0.7 + Math.random() * 0.6) >= powOf(n2) * (0.7 + Math.random() * 0.6) ? n1 : n2;
            const loser = winner === n1 ? n2 : n1;
            const capW = world.landmarks.find(l => l.type === "capital" && l.nationId === winner);
            const capL = world.landmarks.find(l => l.type === "capital" && l.nationId === loser);
            if (capW && capL) {
              const t = 0.35 + Math.random() * 0.35;
              const bx = Math.round(capW.x + (capL.x - capW.x) * t);
              const by = Math.round(capW.y + (capL.y - capW.y) * t);
              k.emit('world:conquer', { x: bx, y: by, radius: 13, nationId: winner });
              emitFx("explosion", bx, by, "⚔️戦線拡大", DATA.nations[winner - 1].color);
            }
          }
        }
      }

      function checkStoryChapter() {
        const m = heroes[0];
        if (!m || !m.alive || chapter >= 5) return;
        let cleared = false;
        if (chapter === 1 && (m.lv >= 5 || jobRank(m.jobId) >= 1)) cleared = true;
        else if (chapter === 2 && (m.metRival || m.guildPts >= 70 || m.kills >= 10)) cleared = true;
        else if (chapter === 3 && jobRank(m.jobId) >= 2) cleared = true;
        else if (chapter === 4 && (m.conquests >= 1 || m.dragonKills >= 1 || m.rareFound >= 1)) cleared = true;

        if (cleared) {
          const chData = DATA.chapters[chapter - 1];
          m.money += chData.rewardGold;
          m.bonusPow += chData.rewardPow;
          calcStats(m);
          chapter += 1;
          const nextCh = DATA.chapters[chapter - 1];
          emitFx("classup", m.x, m.y, `✨${nextCh.title}`, "#ffd400");
          k.emit('news:push', { text: `📖【章達成】${chData.title}クリア！報奨+${chData.rewardGold}G → ${nextCh.title}へ！`, type: 'major' });
        }
      }

      function getSnapshot() {
        return { year, month, chapter, heroes, focusIdx, npcs, monsters, dragons, legacy };
      }

      k.on('sim:divineBlessing', ({ slot }) => {
        const h = heroes[slot];
        if (!h || !h.alive) return;
        h.hp = h.maxHp;
        h.mp = h.maxMp;
        h.lifespan += 2;
        h.bonusPow += 4;
        calcStats(h);
        emitFx("heal", h.x, h.y, "☀️神の恩寵", "#fff3a8");
        k.emit('dialogue:trigger', { hero: h, trigger: 'god', major: h.isMain });
      });

      k.on('sim:volcanoErupted', ({ x, y }) => {
        for (const m of monsters) {
          if (Math.hypot(m.x - x, m.y - y) < 40 && m.rank < 2) {
            m.rank = Math.min(2, m.rank + 1);
            m.alive = true;
          }
        }
      });

      k.on('sim:monsterSurge', () => {
        for (const m of monsters) {
          if (!m.alive) { m.alive = true; m.respawn = 0; }
        }
        for (const d of dragons) {
          if (!d.alive && Math.random() < 0.5) { d.alive = true; d.respawn = 0; }
        }
      });

      k.on('world:ready', w => {
        world = w;
        if (!heroes.length) startNewLife(false);
        else k.emit('sim:updated', getSnapshot());
      });

      k.on('sim:focus', ({ index }) => {
        if (index < 0 || index >= heroes.length) return;
        focusIdx = index;
        k.emit('sim:updated', getSnapshot());
        k.emit('camera:focus', { x: heroes[focusIdx].x, y: heroes[focusIdx].y, instant: false });
      });

      k.on('sim:setOrder', ({ orderId }) => {
        const main = heroes[0];
        if (!main || !main.alive) return;
        main.order = orderId;
        main.tx = null; main.ty = null;
        main.blockedDirs = [];
        const od = DATA.orders.find(o => o.id === orderId);
        main.bubble = od ? od.name.split(" ")[0] : "🧭";
        main.bubbleTtl = 3;
        k.emit('sim:updated', getSnapshot());
        k.emit('ui:toast', { message: `主役の指示を「${od?.name}」に変更` });
      });

      k.on('sim:setManualTarget', ({ x, y }) => {
        const main = heroes[0];
        if (!main || !main.alive || !world) return;
        if (!world.isWalkable(x, y)) {
          k.emit('ui:toast', { message: "海や険しい山へは歩けません" });
          return;
        }
        main.tx = x; main.ty = y;
        main.blockedDirs = [];
        main.stayMonths = 0;
        main.act = "📍旅立ち";
        main.bubble = "📍出発!";
        main.bubbleTtl = 3;
        emitFx("ping", x, y, "📍", "#55d6ff");
        k.emit('sim:updated', getSnapshot());
      });

      k.on('sim:nextGeneration', () => {
        const m = heroes[0];
        if (m) {
          const earnedSoul = 1 + jobRank(m.jobId) + m.dragonKills * 2 + (chapter >= 5 ? 2 : 0);
          legacy.hallOfFame.unshift({
            gen: legacy.generation, name: m.name, job: jobName(m.jobId),
            rank: jobRank(m.jobId), age: m.age, power: m.power, kills: m.kills, dragons: m.dragonKills
          });
          if (legacy.hallOfFame.length > 15) legacy.hallOfFame.pop();
          legacy.generation += 1;
          legacy.soulLevel += earnedSoul;
          if (m.weapon && (!legacy.heirloom || m.weapon.pow > legacy.heirloom.pow)) legacy.heirloom = { ...m.weapon };
          if (m.armor && (!legacy.heirloomArmor || m.armor.def > legacy.heirloomArmor.def)) legacy.heirloomArmor = { ...m.armor };
        }
        startNewLife(false);
        k.emit('save:request', { silent: true });
      });

      k.on('kernel:tick', () => {
        if (!world || !heroes.length) return;

        month += 1;
        if (month >= 12) { month = 0; year += 1; }

        for (const m of monsters) {
          if (!m.alive) { if (--m.respawn <= 0) m.alive = true; continue; }
          if (Math.random() < 0.35) stepMoveSmart(m, null, null);
        }
        for (const dr of dragons) {
          if (!dr.alive) { if (--dr.respawn <= 0) dr.alive = true; continue; }
          dr.x = clamp(dr.x + randInt(-2, 2), 20, world.W - 20);
          dr.y = clamp(dr.y + randInt(-2, 2), 20, world.H - 20);
        }
        for (const n of npcs) {
          if (Math.random() < 0.35) stepMoveSmart(n, null, null);
        }

        for (const h of heroes) {
          if (!h.alive) continue;
          if (h.bubbleTtl > 0 && --h.bubbleTtl === 0) h.bubble = "";
          if (h.duelCooldown > 0) h.duelCooldown -= 1;

          h.ageMonths += 1;
          if (h.ageMonths >= 12) {
            h.ageMonths = 0;
            h.age += 1;
            const jm = DATA.jobMeta[h.jobId] || { inc: 30 };
            h.money += jm.inc;

            if (h.isMain && h.age === Math.floor(h.lifespan * 0.85)) {
              k.emit('dialogue:trigger', { hero: h, trigger: 'old', major: true });
              k.emit('news:push', { text: `🌅【老境】主役「${h.name}」は${h.age}歳を迎えた。`, type: 'major' });
            }

            if (h.age >= h.lifespan) {
              h.alive = false;
              h.act = "💀永眠";
              if (h.isMain) {
                k.emit('dialogue:trigger', { hero: h, trigger: 'death', major: true });
                k.emit('sim:mainDied', { hero: h, legacy, chapter });
              } else {
                k.emit('news:push', { text: `🕯️ライバル「${h.name}」が${h.age}歳で永眠。新たな好敵手が台頭した！`, type: 'rival' });
                heroes[h.slot] = createHero(h.slot, false);
              }
              continue;
            }
          }

          moveHero(h);
          resolveEncounters(h);
          calcStats(h);
        }

        stepWorldPolitics();
        checkStoryChapter();

        k.emit('sim:updated', getSnapshot());
        if (month === 0) k.emit('save:request', { silent: true });
      });

      k.on('sim:query', req => { req.result = getSnapshot(); });

      k.on('save:collect', ({ data }) => {
        data.sim = { year, month, chapter, heroes, focusIdx, legacy };
      });

      k.on('save:restore', ({ data }) => {
        if (data.sim && Array.isArray(data.sim.heroes) && data.sim.heroes.length === 4) {
          year = data.sim.year || 1;
          month = data.sim.month || 0;
          chapter = data.sim.chapter || 1;
          heroes = data.sim.heroes;
          heroes.forEach(h => {
            if (!Array.isArray(h.skills)) h.skills = [];
            if (!Array.isArray(h.spells)) h.spells = [];
            if (!Array.isArray(h.blockedDirs)) h.blockedDirs = [];
            if (typeof h.duelCooldown !== 'number') h.duelCooldown = 0;
            if (typeof h.rivalWins !== 'number') h.rivalWins = 0;
            syncJobAbilities(h);
            calcStats(h);
          });
          focusIdx = clamp(data.sim.focusIdx || 0, 0, 3);
          legacy = data.sim.legacy || legacy;
          if (world) spawnWorldEntities();
          k.emit('sim:updated', getSnapshot());
          k.emit('camera:focus', { x: heroes[focusIdx].x, y: heroes[focusIdx].y, instant: true });
        }
      });

      k.on('sim:hardReset', () => {
        legacy = { generation: 1, soulLevel: 0, heirloom: null, heirloomArmor: null, hallOfFame: [] };
        heroes = [];
        k.emit('world:generate', {});
      });
    }
  });
})();

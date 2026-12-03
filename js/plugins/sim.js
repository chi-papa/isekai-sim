(() => {
  'use strict';

  const DATA = window.GAME_DATA;
  const { pick, randInt, clamp } = window.GAME_UTIL;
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
      let dungeonCooldown = 0;

      // オープニングからのキャラ作成引き渡し用
      let pendingCreation = null;
      let autoStartOnWorldReady = false;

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

      function getCat(category) {
        const req = { category };
        k.emit('registry:get', req);
        return req.result || [];
      }

      function calcHeroMods(h) {
        const req = { spec: h };
        k.emit('registry:calcMods', req);
        return req.result || { pow: 1, def: 1, hp: 1, mp: 1, gold: 1, exp: 1, lifeAdd: 0, luck: 0 };
      }

      function emitFx(type, x, y, text, color) {
        k.emit('fx:spawn', { type, x, y, text, color });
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
        for (const sk of jm.skills || []) if (!h.skills.includes(sk)) h.skills.push(sk);
        for (const sp of jm.spells || []) if (!h.spells.includes(sp)) h.spells.push(sp);
      }

      function calcStats(h) {
        const jm = DATA.jobMeta[h.jobId] || { pow: 12, def: 6, hp: 45, mp: 10 };
        const mods = calcHeroMods(h);
        const gInfo = getGuildRankInfo(h.guildPts || 0);
        h.guildRank = gInfo.rank;

        let partyPow = 0, partyDef = 0;
        if (h.isMain) {
          const pReq = {};
          k.emit('party:queryBonus', pReq);
          if (pReq.result) { partyPow = pReq.result.pow; partyDef = pReq.result.def; }
        }

        const wPow = h.weapon ? h.weapon.pow : 0;
        const aDef = h.armor ? h.armor.def : 0;
        const aHp  = h.armor ? h.armor.hp  : 0;
        const ageMod = h.age < 15 ? 0.88 : h.age >= 68 ? 0.85 : 1.0;

        h.power = Math.max(8, Math.round(((jm.pow + h.lv * 3.2 + h.bonusPow) * mods.pow + wPow + gInfo.bonus + partyPow) * ageMod));
        h.def   = Math.max(4, Math.round(((jm.def + h.lv * 1.8 + (h.bonusDef || 0)) * mods.def + aDef + gInfo.bonus * 0.5 + partyDef) * ageMod));
        h.maxHp = Math.round((jm.hp + h.lv * 8 + (h.bonusHp || 0)) * mods.hp + aHp);
        h.maxMp = Math.round((jm.mp + h.lv * 4 + (h.bonusMp || 0)) * mods.mp);
        h.luck  = Math.round(10 + mods.luck);
        h.hp = clamp(h.hp, 1, h.maxHp);
        h.mp = clamp(h.mp, 0, h.maxMp);
      }

      function createHero(slot, isMain, custom = null) {
        const nation = DATA.nations[slot % DATA.nations.length];
        const cap = world.landmarks.find(l => l.type === "capital" && l.nationId === nation.id) || { x: 256, y: 256 };
        const startPos = world.findNearestLand(cap.x + randInt(-10, 10), cap.y + randInt(-10, 10), 40);

        const genders = getCat('genders');
        const races = getCat('races');
        const roles = getCat('roles');
        const persList = getCat('personalities');
        const cheats = getCat('cheats');

        const profile = custom?.profile || {
          name: `${pick(DATA.names.first)}・${pick(DATA.names.last)}`,
          genderId: pick(genders).id,
          raceId: pick(races).id,
          roleId: pick(roles).id,
          personality: pick(persList).id,
          order: isMain ? "town" : pick(["hunt", "guild", "dungeon", "war", "church"])
        };

        const roleObj = roles.find(r => r.id === profile.roleId) || roles[0];
        const raceObj = races.find(r => r.id === profile.raceId) || races[0];
        const rolled = custom?.rolled || {
          cheatId: pick(cheats).id,
          jobId: roleObj.jobId,
          bonusPow: randInt(0, 4),
          bonusDef: randInt(0, 3),
          bonusHp:  randInt(0, 10),
          bonusMp:  randInt(0, 8),
          lifespan: randInt(raceObj.lifespan[0], raceObj.lifespan[1])
        };

        const h = {
          slot,
          isMain,
          name: profile.name,
          genderId: profile.genderId,
          raceId: profile.raceId,
          roleId: profile.roleId,
          personality: profile.personality,
          jobId: rolled.jobId || roleObj.jobId,
          nationId: nation.id,
          cheatId: rolled.cheatId,
          order: profile.order,
          age: 12,
          ageMonths: 0,
          lifespan: Math.max(48, rolled.lifespan + (isMain ? legacy.soulLevel * 2 : 0)),
          alive: true,
          lv: 1,
          exp: 0,
          hp: 50, maxHp: 50,
          mp: 15, maxMp: 15,
          power: 12, def: 6, luck: 10,
          faith: 10,
          guildPts: 0,
          guildRank: "F",
          money: 160 + (isMain ? legacy.soulLevel * 120 : 0),
          bonusPow: (rolled.bonusPow || 0) + (isMain ? legacy.soulLevel * 6 : 0),
          bonusDef: rolled.bonusDef || 0,
          bonusHp:  rolled.bonusHp || 0,
          bonusMp:  rolled.bonusMp || 0,
          weapon: isMain && legacy.heirloom ? { ...legacy.heirloom } : null,
          armor:  isMain && legacy.heirloomArmor ? { ...legacy.heirloomArmor } : null,
          skills: [],
          spells: [],
          kills: 0,
          conquests: 0,
          rivalDuels: 0,
          dragonKills: 0,
          dungeonsCleared: 0,
          rareFound: 0,
          x: startPos.x, y: startPos.y,
          rx: startPos.x, ry: startPos.y,
          tx: null, ty: null,
          blockedDirs: [],
          stuckCount: 0,
          lastDir: -1,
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

      // 壁回避・失敗方向記憶移動
      function stepMoveSmart(h, targetX, targetY) {
        const desired = DIRS8.map((d, i) => ({
          i, dx: d[0], dy: d[1],
          score: targetX !== null
            ? Math.hypot((h.x + d[0]) - targetX, (h.y + d[1]) - targetY)
            : (i === h.lastDir ? -0.6 : Math.random() * 2)
        })).sort((a, b) => a.score - b.score);

        let moved = false;
        for (const cand of desired) {
          if (h.blockedDirs.includes(cand.i)) continue;
          const nx = h.x + cand.dx, ny = h.y + cand.dy;
          if (world.isWalkable(nx, ny)) {
            h.x = nx; h.y = ny;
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
          if (open.length) { const [dx, dy] = pick(open); h.x += dx; h.y += dy; }
          if (h.stuckCount >= 3) { h.tx = null; h.ty = null; h.stuckCount = 0; }
        }
        return moved;
      }

      function gainExp(h, amount) {
        const mods = calcHeroMods(h);
        h.exp += Math.round(amount * mods.exp);
        const need = h.lv * 30 + 20;
        if (h.exp >= need) {
          h.exp -= need;
          h.lv += 1;
          h.bonusPow += 2;
          calcStats(h);
          h.hp = h.maxHp;
          h.mp = h.maxMp;
          emitFx("levelup", h.x, h.y, `Lv.${h.lv}!`, "#55d6ff");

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
              k.emit('news:push', { text: `👑【転職進化】主役「${h.name}」が【${jobName(nextJob)}】へ覚醒！`, type: 'major' });
            } else {
              k.emit('news:push', { text: `⚡【ライバル進化】${h.name}が【${jobName(nextJob)}】へクラスチェンジ！`, type: 'rival' });
            }
          }
        }
      }

      function grantRareEquipment(h, source) {
        const weapons = getCat('weapons').filter(w => w.source === source);
        const armors  = getCat('armors').filter(a => a.source === source);
        const pickW = weapons.length && (!armors.length || Math.random() < 0.55);
        if (pickW) {
          const w = pick(weapons);
          if (!h.weapon || w.pow > h.weapon.pow) {
            h.weapon = { ...w };
            h.rareFound++;
            calcStats(h);
            emitFx("classup", h.x, h.y, `${w.icon}${w.name}!`, "#ff6b81");
            k.emit('dialogue:trigger', { hero: h, trigger: 'rare', major: true, vars: { item: w.name } });
            k.emit('news:push', { text: `✨【超レア入手】${h.name}が[${w.rarity}] ${w.icon}${w.name} を手に入れた！！`, type: 'major' });
            return true;
          }
        } else if (armors.length) {
          const a = pick(armors);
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
        const w = getCat('weapons').find(x => x.shop && x.pow > curW && h.money >= x.cost);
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
        const a = getCat('armors').find(x => x.shop && x.def > curA && h.money >= x.cost);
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

      function startNewLife(custom = null) {
        year = 1;
        month = 0;
        chapter = 1;
        dungeonCooldown = 0;
        k.emit('party:reset');
        heroes = [
          createHero(0, true, custom),
          createHero(1, false),
          createHero(2, false),
          createHero(3, false)
        ];
        focusIdx = 0;
        spawnWorldEntities();
        k.emit('dialogue:trigger', { hero: heroes[0], trigger: 'born', major: true });
        k.emit('sim:updated', getSnapshot());
        k.emit('camera:focus', { x: heroes[0].x, y: heroes[0].y, instant: true });
        k.emit('news:push', { text: `🌟第${legacy.generation}代 主役「${heroes[0].name}」が転生！神の法則が支配する大陸で物語が始まる。`, type: 'major' });
      }

      function moveHero(h) {
        if (h.hp < h.maxHp * 0.3 && h.tx === null) {
          const safe = world.landmarks
            .filter(l => l.type === "church" || l.type === "capital" || l.type === "town")
            .sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0];
          if (safe) { h.tx = safe.x; h.ty = safe.y; h.act = "🏥回復へ"; }
        }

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
          if (aliveM.length) { stepMoveSmart(h, aliveM[0].x, aliveM[0].y); h.act = "⚔️狩り"; }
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
          const rivals = heroes.filter(o => o.slot !== h.slot && o.alive).sort((a, b) => b.power - a.power);
          if (rivals.length) { stepMoveSmart(h, rivals[0].x, rivals[0].y); h.act = "🔥追跡"; }
        } else if (h.order === "dragon") {
          const dr = dragons.find(d => d.alive);
          if (dr) { stepMoveSmart(h, dr.x, dr.y); h.act = "🐉竜狩"; }
          else stepMoveSmart(h, null, null);
        } else {
          stepMoveSmart(h, null, null);
        }
      }

      function resolveEncounters(h) {
        h.mp = Math.min(h.maxMp, h.mp + Math.max(2, Math.round(h.maxMp * 0.12)));
        const mods = calcHeroMods(h);

        // 1. ドラゴン決戦
        for (const dr of dragons) {
          if (!dr.alive) continue;
          if (Math.hypot(dr.x - h.x, dr.y - h.y) <= 5) {
            const strike = computeCombatStrike(h);
            if (strike.attack * (0.85 + Math.random() * 0.4) >= dr.pow) {
              dr.alive = false; dr.respawn = 48;
              h.dragonKills++; h.kills++;
              h.money += Math.round(dr.reward * mods.gold);
              h.bonusPow += 20;
              gainExp(h, 130);
              h.act = "🐉英雄";
              emitFx("explosion", dr.x, dr.y, `🐉討伐!`, "#ffd400");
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

        // 2. ライバル対決
        if (h.isMain) {
          for (const rv of heroes.slice(1)) {
            if (!rv.alive) continue;
            if (Math.hypot(rv.x - h.x, rv.y - h.y) <= 4) {
              h.metRival = true; h.rivalDuels++; rv.rivalDuels++;
              const strike = computeCombatStrike(h);
              const rvShort = rv.name.split("・")[0];
              if (strike.attack * (0.85 + Math.random() * 0.35) >= rv.power) {
                gainExp(h, 48); h.bonusPow += 5; h.money += 180;
                rv.bubble = "💢次は負けん"; rv.bubbleTtl = 4;
                k.emit('dialogue:trigger', { hero: h, trigger: 'rival_win', major: true, vars: { target: rvShort } });
                k.emit('news:push', { text: `⚔️【宿命の対決】主役「${h.name}」がライバル「${rv.name}」に勝利！`, type: 'rival' });
              } else {
                h.hp = Math.max(5, h.hp - Math.round(h.maxHp * 0.25));
                gainExp(h, 30); rv.bonusPow += 5;
                rv.bubble = "😏俺の勝ちだ"; rv.bubbleTtl = 4;
                k.emit('dialogue:trigger', { hero: h, trigger: 'rival_lose', major: true, vars: { target: rvShort } });
                k.emit('news:push', { text: `🔥【宿命の対決】ライバル「${rv.name}」に惜敗！`, type: 'rival' });
              }
              return;
            }
          }
        }

        // 3. モンスター戦闘
        const foe = monsters.find(m => m.alive && Math.hypot(m.x - h.x, m.y - h.y) <= 4);
        if (foe) {
          const strike = computeCombatStrike(h);
          if (strike.attack * (0.82 + Math.random() * 0.42) >= foe.pow) {
            foe.alive = false; foe.respawn = 18;
            h.kills++; h.guildPts += 4 + foe.rank * 6;
            const gEarned = Math.round(foe.reward * mods.gold);
            h.money += gEarned;
            const takeDmg = Math.max(0, Math.round((foe.pow - h.def) * 0.22));
            h.hp = Math.max(1, h.hp - takeDmg);
            gainExp(h, 16 + foe.rank * 18);
            h.bubble = strike.label ? `${strike.label}!` : `⚔️+${gEarned}G`;
            h.bubbleTtl = 2; h.act = "⚔️勝利";
            emitFx("hit", foe.x, foe.y, `+${gEarned}G`, "#f4c542");
            if (foe.rank === 2) k.emit('dialogue:trigger', { hero: h, trigger: 'boss', major: true });
          } else {
            const takeDmg = Math.max(8, Math.round((foe.pow - h.def * 0.6) * 0.4));
            h.hp = Math.max(1, h.hp - takeDmg);
            h.bubble = `💥-${takeDmg}HP`; h.bubbleTtl = 2;
            emitFx("hit", h.x, h.y, `-${takeDmg}`, "#ff6b6b");
          }
          return;
        }

        // 4. 敵領土制圧
        const cellOwner = world.OWNER[h.y * world.W + h.x];
        if (h.nationId && cellOwner && cellOwner !== h.nationId) {
          if (world.relations[relKey(h.nationId, cellOwner)] === "war" && h.power >= 35 && Math.random() < 0.45) {
            k.emit('world:conquer', { x: h.x, y: h.y, radius: 14, nationId: h.nationId });
            h.conquests++; h.money += 220; gainExp(h, 35); h.act = "🔥戦功";
            const nat = DATA.nations.find(n => n.id === h.nationId);
            emitFx("explosion", h.x, h.y, `🏴${nat?.short}制圧!`, nat?.color || "#ff4a5a");
            k.emit('dialogue:trigger', { hero: h, trigger: 'conquer', major: true });
            k.emit('news:push', { text: `🏴【戦功】${h.name}が敵領土を切り取り、${nat?.short}の勢力を拡大！`, type: 'war' });
            return;
          }
        }

        // 5. 拠点イベント（教会・ギルド・1Fダンジョン・隕石・火山・町）
        const lm = world.landmarks.find(l => Math.hypot(l.x - h.x, l.y - h.y) <= 4);
        if (lm) {
          if (lm.type === "church") {
            h.hp = h.maxHp; h.mp = h.maxMp;
            h.faith = Math.min(100, (h.faith || 0) + 6);
            if (Math.random() < 0.2) h.lifespan += 1;
            h.act = "⛪祈り";
            emitFx("heal", h.x, h.y, "⛪全回復＆祈り", "#fff3a8");
            if (Math.random() < 0.5) k.emit('dialogue:trigger', { hero: h, trigger: 'pray' });
          } else if (lm.type === "guild") {
            const reward = Math.round((85 + h.lv * 10) * mods.gold);
            h.money += reward; h.guildPts += 14; gainExp(h, 22); calcStats(h);
            h.act = `📜ギルド${h.guildRank}`;
            emitFx("gold", h.x, h.y, `📜依頼+${reward}G`, "#f4c542");
            if (h.isMain) k.emit('party:guildVisit', { hero: h });
            if (Math.random() < 0.5) k.emit('dialogue:trigger', { hero: h, trigger: 'guild' });
          } else if (lm.type === "dungeon" && h.isMain && dungeonCooldown <= 0) {
            dungeonCooldown = 14;
            h.act = "🕳️1F探索";
            k.emit('dungeon:enter', { hero: h, landmark: lm });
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
          for (let i = 1; i <= 5; i++) for (let j = i + 1; j <= 5; j++) if (world.relations[relKey(i, j)] === "war") warPairs.push([i, j]);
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
        const pReq = {};
        k.emit('party:queryBonus', pReq);
        const partyCount = pReq.result?.count || 0;

        let cleared = false;
        if (chapter === 1 && (m.lv >= 5 || jobRank(m.jobId) >= 1)) cleared = true;
        else if (chapter === 2 && (partyCount >= 1 || m.metRival || m.kills >= 10)) cleared = true;
        else if (chapter === 3 && (m.dungeonsCleared >= 1 || jobRank(m.jobId) >= 2)) cleared = true;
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

      // ===== オープニング確定イベント =====
      k.on('opening:confirm', ({ profile, rolled, isNextGen }) => {
        if (isNextGen && world) {
          startNewLife({ profile, rolled });
          k.start();
          k.emit('save:request', { silent: true });
        } else {
          pendingCreation = { profile, rolled };
          autoStartOnWorldReady = true;
          heroes = [];
          k.emit('world:generate', {});
        }
      });

      // ===== 1フロアダンジョン完了イベント =====
      k.on('dungeon:cleared', ({ dungeon, gold, exp, rareSource }) => {
        const m = heroes[0];
        if (!m || !m.alive) return;
        m.money += gold;
        m.guildPts += 20;
        m.dungeonsCleared++;
        gainExp(m, exp);
        if (rareSource && Math.random() < 0.65) grantRareEquipment(m, rareSource);
        else if (Math.random() < 0.25) grantRareEquipment(m, pick(["volcano", "meteor"]));
        calcStats(m);
        emitFx("classup", m.x, m.y, `🏁${dungeon.name}踏破!`, "#ffd400");
        k.emit('dialogue:trigger', { hero: m, trigger: 'dungeon_clear', major: true });
        k.emit('news:push', { text: `🏁【迷宮踏破】${m.name}が「${dungeon.name}」のゴールへ到達！（+${gold}G）`, type: 'major' });
        k.emit('sim:updated', getSnapshot());
      });

      // ===== パーティドラマ効果の反映 =====
      k.on('party:effect', ({ heroBubble, hpHeal, powBonus, goldBonus, fxText, fxColor }) => {
        const m = heroes[0];
        if (!m || !m.alive) return;
        if (heroBubble) { m.bubble = heroBubble; m.bubbleTtl = 3; }
        if (hpHeal) m.hp = Math.min(m.maxHp, m.hp + Math.round(m.maxHp * hpHeal));
        if (powBonus) m.bonusPow += powBonus;
        if (goldBonus) m.money += goldBonus;
        if (fxText) emitFx("heal", m.x, m.y, fxText, fxColor || "#ff6b9d");
        calcStats(m);
        k.emit('sim:updated', getSnapshot());
      });

      k.on('party:updated', () => {
        if (heroes[0]) { calcStats(heroes[0]); k.emit('sim:updated', getSnapshot()); }
      });

      // 神の法則からのイベント
      k.on('sim:divineBlessing', ({ slot }) => {
        const h = heroes[slot];
        if (!h || !h.alive) return;
        h.hp = h.maxHp; h.mp = h.maxMp; h.lifespan += 2; h.bonusPow += 4;
        calcStats(h);
        emitFx("heal", h.x, h.y, "☀️神の恩寵", "#fff3a8");
        k.emit('dialogue:trigger', { hero: h, trigger: 'god', major: h.isMain });
      });

      k.on('sim:volcanoErupted', ({ x, y }) => {
        for (const m of monsters) {
          if (Math.hypot(m.x - x, m.y - y) < 40 && m.rank < 2) { m.rank++; m.alive = true; }
        }
      });

      k.on('sim:monsterSurge', () => {
        for (const m of monsters) if (!m.alive) { m.alive = true; m.respawn = 0; }
        for (const d of dragons) if (!d.alive && Math.random() < 0.5) { d.alive = true; d.respawn = 0; }
      });

      k.on('world:ready', w => {
        world = w;
        if (autoStartOnWorldReady) {
          autoStartOnWorldReady = false;
          const custom = pendingCreation;
          pendingCreation = null;
          startNewLife(custom);
          k.start();
        } else if (heroes.length) {
          k.emit('sim:updated', getSnapshot());
        }
      });

      k.on('sim:newWorldSeed', ({ seed }) => {
        autoStartOnWorldReady = true;
        heroes = [];
        k.emit('world:generate', { seed });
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
        main.tx = null; main.ty = null; main.blockedDirs = [];
        const od = getCat('orders').find(o => o.id === orderId);
        main.bubble = od ? od.name.split(" ")[0] : "🧭";
        main.bubbleTtl = 3;
        calcStats(main);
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
        main.tx = x; main.ty = y; main.blockedDirs = []; main.stayMonths = 0;
        main.act = "📍旅立ち"; main.bubble = "📍出発!"; main.bubbleTtl = 3;
        emitFx("ping", x, y, "📍", "#55d6ff");
        k.emit('sim:updated', getSnapshot());
      });

      k.on('sim:prepareNextGen', () => {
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
        k.emit('opening:showNextGen');
      });

      k.on('kernel:tick', () => {
        if (!world || !heroes.length) return;
        if (dungeonCooldown > 0) dungeonCooldown--;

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

          h.ageMonths += 1;
          if (h.ageMonths >= 12) {
            h.ageMonths = 0; h.age += 1;
            const jm = DATA.jobMeta[h.jobId] || { inc: 30 };
            h.money += Math.round(jm.inc * calcHeroMods(h).gold);

            if (h.isMain && h.age === Math.floor(h.lifespan * 0.85)) {
              k.emit('dialogue:trigger', { hero: h, trigger: 'old', major: true });
              k.emit('news:push', { text: `🌅【老境】主役「${h.name}」は${h.age}歳を迎えた。`, type: 'major' });
            }

            if (h.age >= h.lifespan) {
              h.alive = false; h.act = "💀永眠";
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
        k.emit('party:reset');
      });
    }
  });
})();

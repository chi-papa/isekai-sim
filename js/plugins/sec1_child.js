(() => {
  'use strict';

  const DATA = window.GAME_DATA;
  const { pick, randInt, clamp } = window.GAME_UTIL;
  const DIRS8 = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];

  kernel.register('sec1', {
    init(k) {
      let world = null;
      let section = 1;
      let heroes = [];
      let focusIdx = 0;
      let npcs = [];
      let monsters = [];
      let dragons = [];

      const jobName = id => window.SPRITES?.JOBS?.[id]?.name ?? id;

      function recalcHero(h) {
        const wPow = h.weapon ? h.weapon.pow : 0;
        const aDef = h.armor ? h.armor.def : 0;
        const aHp  = h.armor ? h.armor.hp  : 0;
        const bestAtk = Math.max(h.physAtk, h.magAtk, h.darkAtk);
        const avgDef  = Math.round((h.physDef + h.magDef + h.darkDef) / 3);
        h.power = Math.max(10, Math.round(bestAtk + wPow + h.lv * 3));
        h.def   = Math.max(6,  Math.round(avgDef + aDef + h.lv * 1.5));
        h.maxHp = Math.round(60 + h.physDef * 2.4 + h.lv * 8 + aHp);
        h.maxMp = Math.round(20 + h.magAtk * 1.6 + h.lv * 4);
        h.hp = clamp(h.hp, 1, h.maxHp);
        h.mp = clamp(h.mp, 0, h.maxMp);
        h.align = clamp(h.align, -100, 100);
      }

      function createCastHero(slot) {
        const specs = [
          { isMain: true,  name: `${pick(DATA.names.first)}・${pick(DATA.names.last)}`, jobId: "warrior_app", personality: pick(["hot","cool","chill","bold"]), order: "school", pos: [68, 44], nationId: 1, physAtk: 11, magAtk: 10, darkAtk: 8,  physDef: 9,  magDef: 8,  darkDef: 8 },
          { isMain: false, name: "レオン", jobId: "warrior_app", personality: "hot",  order: "master", pos: [69, 48], nationId: 1, physAtk: 14, magAtk: 7,  darkAtk: 6,  physDef: 12, magDef: 7,  darkDef: 8 },
          { isMain: false, name: "クロウ", jobId: "thief_app",   personality: "bold", order: "outlaw", pos: [28, 76], nationId: 4, physAtk: 10, magAtk: 8,  darkAtk: 15, physDef: 8,  magDef: 8,  darkDef: 11 },
          { isMain: false, name: "セラ",   jobId: "priest_app",  personality: "cool", order: "church", pos: [57, 30], nationId: 5, physAtk: 7,  magAtk: 15, darkAtk: 8,  physDef: 8,  magDef: 13, darkDef: 12 }
        ];
        const sp = specs[slot];
        const p = world.isTown
          ? world.findNearestLand(sp.pos[0], sp.pos[1], 14)
          : world.findNearestLand(256 + randInt(-20, 20), 256 + randInt(-20, 20), 40);

        const h = {
          slot, isMain: sp.isMain, name: sp.name, personality: sp.personality,
          jobId: sp.jobId, nationId: sp.nationId, order: sp.order,
          age: 8, alive: true, lv: 1, exp: 0,
          physAtk: sp.physAtk, magAtk: sp.magAtk, darkAtk: sp.darkAtk,
          physDef: sp.physDef, magDef: sp.magDef, darkDef: sp.darkDef,
          charm: 10, charisma: 10, align: 0,
          hp: 80, maxHp: 80, mp: 30, maxMp: 30,
          power: 12, def: 9, money: 80,
          weapon: null, armor: null, cheat: null,
          skills: ["体当たり"],
          spells: sp.jobId === "priest_app" ? ["ヒール", "ファイア"] : ["ファイア"],
          kills: 0, rivalDuels: 0,
          x: p.x, y: p.y, rx: p.x, ry: p.y,
          tx: null, ty: null,
          blockedDirs: [], stuckCount: 0, lastDir: -1,
          fleeing: 0, duelCooldown: 5,
          act: "👶幼少期", bubble: "", bubbleTtl: 0
        };
        recalcHero(h);
        h.hp = h.maxHp; h.mp = h.maxMp;
        return h;
      }

      function stepMoveSmart(ent, targetX, targetY) {
        const ordered = DIRS8.map((d, i) => ({
          i, dx: d[0], dy: d[1],
          score: targetX !== null
            ? Math.hypot((ent.x + d[0]) - targetX, (ent.y + d[1]) - targetY)
            : (i === ent.lastDir ? -0.5 : Math.random() * 2)
        })).sort((a, b) => a.score - b.score);

        let moved = false;
        for (const cand of ordered) {
          if (ent.blockedDirs.includes(cand.i)) continue;
          const nx = ent.x + cand.dx, ny = ent.y + cand.dy;
          if (world.isWalkable(nx, ny)) {
            ent.x = nx; ent.y = ny;
            ent.lastDir = cand.i;
            ent.stuckCount = 0;
            if (ent.blockedDirs.length) ent.blockedDirs.shift();
            moved = true;
            break;
          } else {
            if (!ent.blockedDirs.includes(cand.i)) ent.blockedDirs.push(cand.i);
          }
        }
        if (!moved) {
          ent.blockedDirs = [];
          ent.stuckCount = (ent.stuckCount || 0) + 1;
          const open = DIRS8.filter(([dx, dy]) => world.isWalkable(ent.x + dx, ent.y + dy));
          if (open.length) { const [dx, dy] = pick(open); ent.x += dx; ent.y += dy; }
          if (ent.stuckCount >= 3) { ent.tx = null; ent.ty = null; ent.stuckCount = 0; }
        }
      }

      function spawnEntities() {
        npcs = [];
        monsters = [];
        dragons = [];

        if (world.isTown) {
          // 物語の主要キャラクターたちを町の実座標へ配置（名前ラベル付き）
          const keyNpcs = [
            { id: "npc_father",   name: "父ガルド",   jobId: "knight",     x: 68, y: 44, homeX: 68, homeY: 44, fixed: true },
            { id: "npc_mother",   name: "母ミナ",     jobId: "priest_app", x: 47, y: 50, homeX: 47, homeY: 50, fixed: false },
            { id: "npc_edward",   name: "エドワード", jobId: "archmage",   x: 25, y: 44, homeX: 25, homeY: 44, fixed: true },
            { id: "npc_toma",     name: "トマ",       jobId: "warrior_app",x: 26, y: 46, homeX: 26, homeY: 46, fixed: false },
            { id: "npc_lily",     name: "リリィ",     jobId: "priest",     x: 56, y: 31, homeX: 56, homeY: 31, fixed: false },
            { id: "npc_genzo",    name: "師匠ゲンゾウ",jobId: "hero",      x: 70, y: 48, homeX: 70, homeY: 48, fixed: true },
            { id: "npc_barbaros", name: "バルバロス", jobId: "thief_king", x: 28, y: 76, homeX: 28, homeY: 76, fixed: true },
            { id: "npc_garo",     name: "山賊ガロ",   jobId: "warrior",    x: 8,  y: 42, homeX: 8,  homeY: 42, fixed: true }
          ];
          for (const kn of keyNpcs) {
            const p = world.findNearestLand(kn.x, kn.y, 8);
            npcs.push({ ...kn, x: p.x, y: p.y, rx: p.x, ry: p.y, blockedDirs: [], lastDir: -1, isKey: true });
          }

          // 一般町人20人
          const townJobs = ["warrior_app", "priest_app", "thief_app", "warrior", "mage", "priest"];
          const spots = world.landmarks.filter(l => !["wild", "bandit"].includes(l.type));
          for (let i = 0; i < 20; i++) {
            const a = spots[i % spots.length] || { x: 47, y: 48 };
            const p = world.findNearestLand(a.x + randInt(-6, 6), a.y + randInt(-6, 6), 14);
            npcs.push({ id: `town_${i}`, name: "", jobId: pick(townJobs), x: p.x, y: p.y, rx: p.x, ry: p.y, blockedDirs: [], lastDir: -1, isKey: false });
          }

          // 城壁外のモンスター24体
          const wildSpots = [{ x: 6, y: 47 }, { x: 8, y: 53 }, { x: 86, y: 46 }, { x: 88, y: 34 }];
          for (let i = 0; i < 24; i++) {
            const a = wildSpots[i % wildSpots.length];
            const p = world.findNearestLand(a.x + randInt(-5, 5), a.y + randInt(-6, 6), 14);
            if (p.x > 16 && p.x < 80 && p.y > 12 && p.y < 74) continue;
            const mRank = i % 8 === 0 ? 1 : 0;
            const mIdx = randInt(0, 5);
            const mTpl = window.SPRITES.MONSTERS[mIdx];
            const mr = window.SPRITES.MONSTER_RANKS[mRank];
            const pow = Math.round(mTpl.basePow * mr.mult * 0.8);
            const maxHp = Math.round(30 + pow * 2.0);
            monsters.push({
              id: `m_${i}`, monIdx: mIdx, rank: mRank,
              name: `${mRank > 0 ? mr.name : ""}${mTpl.name}`,
              power: pow, physAtk: pow, physDef: Math.round(pow * 0.4), magDef: Math.round(pow * 0.35), darkDef: Math.round(pow * 0.35),
              hp: maxHp, maxHp, reward: Math.round(mTpl.reward * mr.mult),
              x: p.x, y: p.y, rx: p.x, ry: p.y, alive: true, respawn: 0, blockedDirs: [], lastDir: -1
            });
          }
          return;
        }

        // 512×512 大陸マップ（Sec2以降）
        const towns = world.landmarks.filter(l => ["capital", "town", "village", "guild", "church"].includes(l.type));
        const npcJobs = ["warrior", "mage", "priest", "thief", "knight"];
        for (let i = 0; i < 40; i++) {
          const base = towns[i % Math.max(1, towns.length)] || { x: 256, y: 256 };
          const p = world.findNearestLand(base.x + randInt(-16, 16), base.y + randInt(-16, 16), 30);
          npcs.push({ id: `npc_${i}`, name: "", jobId: pick(npcJobs), x: p.x, y: p.y, rx: p.x, ry: p.y, blockedDirs: [], lastDir: -1 });
        }
        const wilds = world.landmarks.filter(l => ["dungeon", "bandit", "volcano"].includes(l.type));
        for (let i = 0; i < 110; i++) {
          const nearWild = i < 45 && wilds.length;
          const anchor = nearWild ? wilds[i % wilds.length] : { x: randInt(50, 460), y: randInt(50, 460) };
          const p = world.findNearestLand(anchor.x + randInt(-18, 18), anchor.y + randInt(-18, 18), 40);
          const mRank = nearWild ? (i % 6 === 0 ? 2 : 1) : (Math.random() < 0.2 ? 1 : 0);
          const mIdx = randInt(0, window.SPRITES.MONSTERS.length - 1);
          const mTpl = window.SPRITES.MONSTERS[mIdx];
          const mr = window.SPRITES.MONSTER_RANKS[mRank];
          const pow = Math.round(mTpl.basePow * mr.mult);
          const maxHp = Math.round(35 + pow * 2.1);
          monsters.push({
            id: `m_${i}`, monIdx: mIdx, rank: mRank,
            name: `${mRank > 0 ? mr.name : ""}${mTpl.name}`,
            power: pow, physAtk: pow, physDef: Math.round(pow * 0.45), magDef: Math.round(pow * 0.4), darkDef: Math.round(pow * 0.4),
            hp: maxHp, maxHp, reward: Math.round(mTpl.reward * mr.mult),
            x: p.x, y: p.y, rx: p.x, ry: p.y, alive: true, respawn: 0, blockedDirs: [], lastDir: -1
          });
        }
      }

      function initGame() {
        section = 1;
        k.emit('battle:clear');
        heroes = [0, 1, 2, 3].map(i => createCastHero(i));
        focusIdx = 0;
        spawnEntities();
        k.emit('story:reset');
        k.emit('sim:updated', getSnapshot());
        k.emit('camera:focus', { x: heroes[0].x, y: heroes[0].y, instant: true });
      }

      function resolveOrderSpot(h) {
        const lms = world.landmarks || [];
        if (h.order === "school") return lms.find(l => l.type === "school") || lms[0];
        if (h.order === "master") return lms.find(l => l.type === "master") || lms.find(l => l.type === "guild");
        if (h.order === "outlaw") {
          const out = lms.filter(l => l.type === "bandit" || l.type === "pirate");
          return out.length ? pick(out) : lms[0];
        }
        if (h.order === "church") return lms.find(l => l.type === "church") || lms[0];
        if (h.order === "play") {
          const fun = lms.filter(l => ["capital", "town", "farm", "tavern"].includes(l.type));
          return fun.length ? pick(fun) : lms[0];
        }
        return null;
      }

      function applyOrder(h) {
        const od = DATA.childOrders.find(o => o.id === h.order) || DATA.childOrders[0];
        h.act = od.act;

        if (h.fleeing > 0) {
          h.fleeing--;
          const home = world.landmarks.find(l => l.type === "home") || world.landmarks[0];
          stepMoveSmart(h, home.x, home.y);
          stepMoveSmart(h, home.x, home.y);
          h.act = "💦逃走中";
          return;
        }

        // ライバル同士の宿命引力
        if (!h.isMain && h.duelCooldown <= 0 && h.hp > h.maxHp * 0.5) {
          const others = heroes.filter(o => o.slot !== h.slot && !o.isMain && o.alive && o.duelCooldown <= 0);
          if (others.length) {
            others.sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y));
            if (Math.hypot(others[0].x - h.x, others[0].y - h.y) < 30 && Math.random() < 0.45) {
              stepMoveSmart(h, others[0].x, others[0].y);
              h.act = "🧲好敵手";
              return;
            }
          }
        }

        if (h.tx !== null && h.ty !== null) {
          if (Math.hypot(h.tx - h.x, h.ty - h.y) <= 2) {
            h.tx = null; h.ty = null;
          } else {
            stepMoveSmart(h, h.tx, h.ty);
            return;
          }
        }

        if (h.order === "spar") {
          const foe = monsters.filter(m => m.alive).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0];
          if (foe) stepMoveSmart(h, foe.x, foe.y);
          return;
        }

        const spot = resolveOrderSpot(h);
        if (spot) {
          if (Math.hypot(spot.x - h.x, spot.y - h.y) > 4) {
            stepMoveSmart(h, spot.x, spot.y);
          } else {
            stepMoveSmart(h, null, null);
            const g = od.gains;
            if (g.physAtk)  h.physAtk  += Math.ceil(g.physAtk * 0.5);
            if (g.magAtk)   h.magAtk   += Math.ceil(g.magAtk * 0.5);
            if (g.darkAtk)  h.darkAtk  += Math.ceil(g.darkAtk * 0.5);
            if (g.physDef)  h.physDef  += Math.ceil(g.physDef * 0.5);
            if (g.magDef)   h.magDef   += Math.ceil(g.magDef * 0.5);
            if (g.darkDef)  h.darkDef  += Math.ceil(g.darkDef * 0.5);
            if (g.charm)    h.charm    += Math.ceil(g.charm * 0.5);
            if (g.charisma) h.charisma += Math.ceil(g.charisma * 0.5);
            if (g.align)    h.align    += Math.round(g.align * 0.5);
            if (g.gold)     h.money    += g.gold;

            h.hp = Math.min(h.maxHp, h.hp + Math.round(h.maxHp * 0.35));
            h.mp = Math.min(h.maxMp, h.mp + Math.round(h.maxMp * 0.45));
            tryBuy(h);

            h.bubble = od.bubble;
            h.bubbleTtl = 2;
            if (h.isMain) {
              k.emit('story:trained');
              if (Math.random() < 0.3) k.emit('dialogue:trigger', { hero: h, trigger: h.order === "outlaw" ? "outlaw" : "train" });
            }
          }
        }
      }

      function tryBuy(h) {
        const wPow = h.weapon ? h.weapon.pow : 0;
        const w = DATA.weapons.find(x => x.pow > wPow && h.money >= x.cost);
        if (w) {
          h.money -= w.cost; h.weapon = { ...w };
          k.emit('fx:spawn', { type: 'gold', x: h.x, y: h.y, text: `${w.icon}${w.name}`, color: '#f4c542' });
          return;
        }
        const aDef = h.armor ? h.armor.def : 0;
        const a = DATA.armors.find(x => x.def > aDef && h.money >= x.cost);
        if (a) {
          h.money -= a.cost; h.armor = { ...a };
          k.emit('fx:spawn', { type: 'gold', x: h.x, y: h.y, text: `${a.icon}${a.name}`, color: '#55d6ff' });
        }
      }

      function decideAdultJob(h) {
        if (h.align <= -20 || h.darkAtk >= Math.max(h.physAtk, h.magAtk)) return "thief";
        if (h.align >= 25 && h.magDef + h.darkDef >= 35) return "priest";
        if (h.magAtk > h.physAtk + 4) return "mage";
        if (h.physDef >= h.physAtk) return "knight";
        return "warrior";
      }

      function rollCheat60() {
        const r = Math.random();
        const rarity = r < 0.04 ? "MYTH" : r < 0.14 ? "UR" : r < 0.34 ? "SR" : r < 0.66 ? "R" : "N";
        const pool = DATA.cheats.filter(c => c.rarity === rarity);
        return pick(pool.length ? pool : DATA.cheats);
      }

      function applyCheat(h, ch) {
        h.cheat = { ...ch };
        for (const [key, val] of Object.entries(ch.mods || {})) {
          if (typeof h[key] === "number") h[key] += val;
        }
        recalcHero(h);
        h.hp = h.maxHp; h.mp = h.maxMp;
      }

      function getSnapshot() {
        return { section, heroes, focusIdx, npcs, monsters, dragons };
      }

      // ストーリーイベントからのステータス報酬適用
      k.on('sec1:applyFx', ({ fx }) => {
        const h = heroes[0];
        if (!h || !fx) return;
        for (const key of ["physAtk","magAtk","darkAtk","physDef","magDef","darkDef","charm","charisma","align","money"]) {
          if (typeof fx[key] === "number") h[key] = Math.max(key === "align" ? -100 : 0, (h[key] || 0) + fx[key]);
        }
        if (fx.skill && !h.skills.includes(fx.skill)) h.skills.push(fx.skill);
        if (fx.spell && !h.spells.includes(fx.spell)) h.spells.push(fx.spell);
        if (fx.giveWoodSword && !h.weapon) h.weapon = { ...DATA.weapons[0] };
        recalcHero(h);
        if (fx.heal) { h.hp = h.maxHp; h.mp = h.maxMp; }
        k.emit('sim:updated', getSnapshot());
      });

      // ストーリー専用バトル開始（第1幕・第5幕・第6幕）
      k.on('sec1:startStoryBattle', ({ kind }) => {
        const main = heroes[0];
        if (!main) return;
        main.hp = main.maxHp; main.mp = main.maxMp;

        let opp = null;
        if (kind === "act1_leon" || kind === "act5_leon") opp = heroes[1];
        else if (kind === "act5_crow") opp = heroes[2];
        else if (kind === "act5_sera") opp = heroes[3];
        else if (kind === "act6_boss") {
          // 森のボス魔物を目の前に出現させる
          const bossPow = Math.max(24, Math.round(main.power * 0.92));
          const bossHp = Math.round(55 + bossPow * 2.2);
          opp = {
            id: "story_boss_6", monIdx: 9, rank: 2, name: "森の暴君オーク",
            power: bossPow, physAtk: bossPow, physDef: Math.round(bossPow * 0.45),
            magDef: Math.round(bossPow * 0.35), darkDef: Math.round(bossPow * 0.35),
            hp: bossHp, maxHp: bossHp, reward: 260,
            x: main.x, y: main.y, rx: main.x, ry: main.y,
            alive: true, respawn: 999, blockedDirs: [], lastDir: -1
          };
          monsters.push(opp);
        }

        if (opp) {
          opp.x = main.x; opp.y = main.y; opp.rx = main.x; opp.ry = main.y;
          opp.hp = opp.maxHp; opp.alive = true;
          opp.storyTag = kind;
          k.emit('battle:start', { a: main, b: opp });
        }
      });

      // バトル決着ハンドラ
      k.on('battle:ended', ({ winner, loser, fled, battle }) => {
        const tag = battle?.a?.storyTag || battle?.b?.storyTag || null;
        if (battle?.a?.storyTag) delete battle.a.storyTag;
        if (battle?.b?.storyTag) delete battle.b.storyTag;

        if (tag) {
          const mainWon = winner === heroes[0] && !fled;
          if (!mainWon && tag === "act6_boss") {
            // 敗北したら自宅へ戻る（母の看病で回復して再挑戦可能）
            const home = world.landmarks.find(l => l.type === "home") || world.landmarks[0];
            heroes[0].x = home.x; heroes[0].y = home.y;
            heroes[0].hp = heroes[0].maxHp;
            monsters = monsters.filter(m => m.id !== "story_boss_6");
          } else if (tag === "act6_boss") {
            monsters = monsters.filter(m => m.id !== "story_boss_6");
            heroes[0].kills++; heroes[0].money += 260;
          } else {
            // ライバル模擬戦・決闘の後は体力回復＆クールダウン
            heroes[0].hp = Math.max(20, heroes[0].hp);
            if (loser.slot !== undefined) { loser.hp = loser.maxHp; loser.duelCooldown = 10; }
            if (winner.slot !== undefined) { winner.duelCooldown = 10; }
          }
          recalcHero(heroes[0]);
          k.emit('story:battleResolved', { kind: tag, won: mainWon });
          k.emit('sim:updated', getSnapshot());
          return;
        }

        if (fled) {
          if (winner.slot !== undefined && loser.slot !== undefined) {
            winner.duelCooldown = 8; loser.duelCooldown = 8;
          }
          return;
        }

        if (winner.slot !== undefined && loser.slot !== undefined) {
          winner.rivalDuels++; loser.rivalDuels++;
          winner.duelCooldown = 10; loser.duelCooldown = 10;
          winner.lv++; winner.money += 100; winner.physAtk += 2;
          loser.hp = Math.max(15, Math.round(loser.maxHp * 0.5));
          loser.fleeing = 2;
          recalcHero(winner); recalcHero(loser);
          k.emit('dialogue:trigger', { hero: winner, trigger: 'rival_win', major: winner.isMain || winner.slot === focusIdx, vars: { target: loser.name.split("・")[0] } });
          k.emit('dialogue:trigger', { hero: loser,  trigger: 'rival_lose', major: loser.isMain  || loser.slot === focusIdx,  vars: { target: winner.name.split("・")[0] } });
          k.emit('news:push', { text: `⚔️【宿命の決闘】${winner.name}が${loser.name}との一騎打ちを制した！`, type: 'rival' });
          return;
        }

        if (winner.slot !== undefined) {
          loser.alive = false; loser.respawn = 16;
          winner.kills++; winner.money += loser.reward || 40;
          winner.exp += 18 + (loser.rank || 0) * 16;
          if (winner.exp >= winner.lv * 25 + 15) {
            winner.exp = 0; winner.lv++;
            winner.physAtk += 2; winner.magAtk += 2; winner.physDef += 2;
            k.emit('fx:spawn', { type: 'levelup', x: winner.x, y: winner.y, text: `Lv.${winner.lv}!`, color: '#55d6ff' });
          }
          recalcHero(winner);
          if (winner.isMain) k.emit('dialogue:trigger', { hero: winner, trigger: 'win' });
        } else if (loser.slot !== undefined) {
          loser.hp = Math.round(loser.maxHp * 0.6);
          const home = world.landmarks.find(l => l.type === "home") || world.landmarks[0];
          if (home) { loser.x = home.x; loser.y = home.y; }
          loser.bubble = "💫実家へ帰還";
          loser.bubbleTtl = 3;
        }
      });

      k.on('world:ready', w => {
        world = w;
        if (!heroes.length) {
          initGame();
        } else {
          k.emit('battle:clear');
          heroes.forEach(h => {
            const cap = world.landmarks.find(l => l.type === "capital" && l.nationId === h.nationId) || world.landmarks[0];
            const pos = world.findNearestLand((cap?.x || 48) + randInt(-6, 6), (cap?.y || 48) + randInt(-6, 6), 30);
            h.x = pos.x; h.y = pos.y; h.rx = pos.x; h.ry = pos.y;
            h.tx = null; h.ty = null; h.blockedDirs = [];
          });
          spawnEntities();
          k.emit('sim:updated', getSnapshot());
          k.emit('camera:focus', { x: heroes[focusIdx].x, y: heroes[focusIdx].y, instant: true });
        }
      });

      k.on('sim:focus', ({ index }) => {
        if (index < 0 || index >= heroes.length) return;
        focusIdx = index;
        k.emit('sim:updated', getSnapshot());
        k.emit('camera:focus', { x: heroes[focusIdx].x, y: heroes[focusIdx].y, instant: false });
      });

      k.on('sim:setOrder', ({ orderId }) => {
        const main = heroes[0];
        if (!main) return;
        main.order = orderId;
        main.tx = null; main.ty = null; main.blockedDirs = [];
        const od = DATA.childOrders.find(o => o.id === orderId);
        k.emit('sim:updated', getSnapshot());
        k.emit('ui:toast', { message: `過ごし方を「${od?.name}」に変更` });
      });

      k.on('sim:setManualTarget', ({ x, y }) => {
        const main = heroes[0];
        if (!main || !world) return;
        if (!world.isWalkable(x, y)) {
          k.emit('ui:toast', { message: "建物・壁・海川の上には歩けません" });
          return;
        }
        main.tx = x; main.ty = y; main.blockedDirs = [];
        k.emit('fx:spawn', { type: 'ping', x, y, text: '📍', color: '#55d6ff' });
        k.emit('sim:updated', getSnapshot());
      });

      // メイン目標バータップで目的地へ自動移動
      k.on('sim:goToObjective', () => {
        const main = heroes[0];
        if (!main || !world) return;
        const stReq = {};
        k.emit('story:query', stReq);
        const actDef = stReq.result?.actDef;
        if (!actDef) return;
        if (actDef.target === "train3") {
          k.emit('ui:toast', { message: '「🧭過ごし方」を選んで町で修行しましょう！' });
          return;
        }
        const lm = world.landmarks.find(l => l.type === actDef.target || l.id === actDef.target);
        if (lm) {
          focusIdx = 0;
          main.tx = lm.x; main.ty = lm.y; main.blockedDirs = [];
          k.emit('camera:focus', { x: main.x, y: main.y, instant: false });
          k.emit('fx:spawn', { type: 'ping', x: lm.x, y: lm.y, text: '★目標', color: '#ffd400' });
          k.emit('ui:toast', { message: `${lm.name}へ向かいます` });
        }
      });

      // 第7幕クライマックス・チートガチャ
      k.on('sec1:openGachaFromStory', () => {
        k.emit('sec1:readyForGacha', { hero: heroes[0] });
      });

      k.on('sec1:rollCheat', () => {
        const main = heroes[0];
        if (!main || main.cheat) return;
        const ch = rollCheat60();
        applyCheat(main, ch);
        for (const rv of heroes.slice(1)) {
          rv.jobId = decideAdultJob(rv);
          rv.age = 14;
          applyCheat(rv, rollCheat60());
        }
        main.jobId = decideAdultJob(main);
        main.age = 14;
        k.emit('fx:spawn', { type: 'meteor', x: main.x, y: main.y, text: `[${ch.rarity}]${ch.name}!`, color: '#ffd400' });
        k.emit('dialogue:trigger', { hero: main, trigger: 'cheat_awake', major: true, vars: { cheat: ch.name } });
        k.emit('sec1:cheatRolled', { hero: main, cheat: ch });
        k.emit('sim:updated', getSnapshot());
      });

      k.on('sec1:complete', () => {
        section = 2;
        k.emit('continent:generate', { seed: world?.seed });
        k.start();
        k.emit('news:push', { text: `🌍【Sec1 クリア！】${heroes[0].name}は【${jobName(heroes[0].jobId)}】となり、広大な大陸へ旅立った！`, type: 'major' });
      });

      k.on('kernel:tick', () => {
        if (!world || !heroes.length) return;

        const btReq = {};
        k.emit('battle:query', btReq);
        const isInBattle = btReq.result?.isInBattle || (() => false);

        // ストーリー＆サブイベントの接触チェック（戦闘中でないとき）
        if (section === 1 && !isInBattle(heroes[0])) {
          k.emit('story:checkPosition', { hero: heroes[0], world });
          if (!k.isRunning()) return; // イベントモーダルが開いたらこのティックを止める
        }

        for (const m of monsters) {
          if (!m.alive) { if (--m.respawn <= 0) { m.alive = true; m.hp = m.maxHp; } continue; }
          if (!isInBattle(m) && Math.random() < 0.35) {
            const ox = m.x, oy = m.y;
            stepMoveSmart(m, null, null);
            if (world.isTown && m.x > 16 && m.x < 80 && m.y > 12 && m.y < 74) { m.x = ox; m.y = oy; }
          }
        }
        for (const n of npcs) {
          if (n.fixed) continue;
          if (Math.random() < 0.3) {
            stepMoveSmart(n, n.isKey && Math.hypot(n.x - n.homeX, n.y - n.homeY) > 6 ? n.homeX : null, n.isKey ? n.homeY : null);
          }
        }

        for (const h of heroes) {
          if (!h.alive) continue;
          if (h.bubbleTtl > 0 && --h.bubbleTtl === 0) h.bubble = "";
          if (h.duelCooldown > 0) h.duelCooldown--;
          h.mp = Math.min(h.maxMp, h.mp + 2);

          if (isInBattle(h)) { h.act = "💥戦闘中"; continue; }

          applyOrder(h);

          if (h.duelCooldown <= 0 && h.fleeing <= 0) {
            const opp = heroes.find(o => o.slot !== h.slot && o.alive && o.duelCooldown <= 0 && !isInBattle(o) && Math.hypot(o.x - h.x, o.y - h.y) <= 3);
            if (opp) { k.emit('battle:start', { a: h, b: opp }); continue; }
          }
          if (h.fleeing <= 0) {
            const foe = monsters.find(m => m.alive && !isInBattle(m) && Math.hypot(m.x - h.x, m.y - h.y) <= 3);
            if (foe) { k.emit('battle:start', { a: h, b: foe }); continue; }
          }
          recalcHero(h);
        }

        k.emit('sim:updated', getSnapshot());
      });

      k.on('sim:query', req => { req.result = getSnapshot(); });
      k.on('sim:hardReset', () => {
        section = 1; heroes = [];
        k.emit('town:generate', {});
      });

      k.on('save:collect', ({ data }) => { data.sim = { section, heroes, focusIdx }; });
      k.on('save:restore', ({ data }) => {
        if (data.sim && Array.isArray(data.sim.heroes) && data.sim.heroes.length === 4 && data.sim.heroes[0].physAtk !== undefined) {
          section = data.sim.section || 1;
          heroes = data.sim.heroes;
          focusIdx = clamp(data.sim.focusIdx || 0, 0, 3);
          if (world) spawnEntities();
          k.emit('sim:updated', getSnapshot());
          k.emit('camera:focus', { x: heroes[focusIdx].x, y: heroes[focusIdx].y, instant: true });
        } else if (world) {
          initGame();
        }
      });
    }
  });
})();

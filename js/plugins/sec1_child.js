(() => {
  'use strict';

  const DATA = window.GAME_DATA;
  const { pick, randInt, clamp } = window.GAME_UTIL;
  const DIRS8 = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
  const CHILD_TOTAL_TURNS = 12;

  kernel.register('sec1', {
    init(k) {
      let world = null;
      let section = 1;
      let turn = 0;
      let heroes = [];
      let focusIdx = 0;
      let npcs = [];
      let monsters = [];
      let dragons = [];
      let sec1ModalPending = false;

      const jobName = id => window.SPRITES?.JOBS?.[id]?.name ?? id;

      function recalcHero(h) {
        const wPow = h.weapon ? h.weapon.pow : 0;
        const aDef = h.armor ? h.armor.def : 0;
        const aHp  = h.armor ? h.armor.hp  : 0;
        const bestAtk = Math.max(h.physAtk, h.magAtk, h.darkAtk);
        const avgDef  = Math.round((h.physDef + h.magDef + h.darkDef) / 3);
        h.power = Math.max(10, Math.round(bestAtk + wPow + h.lv * 3));
        h.def   = Math.max(6,  Math.round(avgDef + aDef + h.lv * 1.5));
        h.maxHp = Math.round(55 + h.physDef * 2.2 + h.lv * 8 + aHp);
        h.maxMp = Math.round(18 + h.magAtk * 1.6 + h.lv * 4);
        h.hp = clamp(h.hp, 1, h.maxHp);
        h.mp = clamp(h.mp, 0, h.maxMp);
        h.align = clamp(h.align, -100, 100);
      }

      function createChildHero(slot, isMain) {
        const nation = DATA.nations[slot % DATA.nations.length];
        let pos;
        if (world.isTown) {
          // 町マップでは中央広場や学校付近に4人の子供を配置
          const starts = [[47, 50], [28, 46], [62, 46], [47, 36]];
          const sp = starts[slot % starts.length];
          pos = world.findNearestLand(sp[0], sp[1], 15);
        } else {
          const cap = world.landmarks.find(l => l.type === "capital" && l.nationId === nation.id) || { x: 256, y: 256 };
          pos = world.findNearestLand(cap.x + randInt(-10, 10), cap.y + randInt(-10, 10), 40);
        }
        const jobId = pick(["warrior_app", "thief_app", "priest_app"]);

        const h = {
          slot, isMain,
          name: `${pick(DATA.names.first)}・${pick(DATA.names.last)}`,
          personality: pick(["hot", "cool", "chill", "bold"]),
          jobId, nationId: nation.id,
          order: isMain ? "school" : pick(["school", "master", "outlaw", "church", "play", "spar"]),
          age: 6, alive: true, lv: 1, exp: 0,
          physAtk: 10, magAtk: 10, darkAtk: 8,
          physDef: 8,  magDef: 8,  darkDef: 8,
          charm: 10, charisma: 10, align: 0,
          hp: 75, maxHp: 75, mp: 30, maxMp: 30,
          power: 12, def: 8, money: 80,
          weapon: null, armor: null, cheat: null,
          skills: ["体当たり"],
          spells: jobId === "priest_app" ? ["ヒール"] : ["ファイア"],
          kills: 0, rivalDuels: 0,
          x: pos.x, y: pos.y, rx: pos.x, ry: pos.y,
          tx: null, ty: null,
          blockedDirs: [], stuckCount: 0, lastDir: -1,
          fleeing: 0, duelCooldown: 4,
          act: "👶幼少期", bubble: "✨はじまり", bubbleTtl: 3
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

      // マップの種類（96×96町 vs 512×512大陸）に合わせてNPCとモンスターを配置
      function spawnEntities() {
        npcs = [];
        monsters = [];
        dragons = [];
        const npcJobs = ["warrior", "mage", "priest", "thief", "knight", "warrior_app"];

        if (world.isTown) {
          // 町の中（市場広場・通り・港）に町人30人
          const townAnchors = world.landmarks.filter(l => !["wild", "bandit"].includes(l.type));
          for (let i = 0; i < 30; i++) {
            const a = townAnchors[i % Math.max(1, townAnchors.length)] || { x: 47, y: 48 };
            const p = world.findNearestLand(a.x + randInt(-6, 6), a.y + randInt(-6, 6), 16);
            npcs.push({ id: `npc_${i}`, jobId: pick(npcJobs), x: p.x, y: p.y, rx: p.x, ry: p.y, blockedDirs: [], lastDir: -1 });
          }

          // モンスターは城壁の外（西の森・山賊の根城・東の森）だけに26体配置
          const wildSpots = [
            { x: 6, y: 47 }, { x: 8, y: 42 }, { x: 7, y: 55 },
            { x: 86, y: 46 }, { x: 88, y: 34 }, { x: 85, y: 58 }
          ];
          for (let i = 0; i < 26; i++) {
            const a = wildSpots[i % wildSpots.length];
            const p = world.findNearestLand(a.x + randInt(-5, 5), a.y + randInt(-6, 6), 14);
            // 城壁の中（x:17..79, y:13..73）には湧かせない
            if (p.x > 16 && p.x < 80 && p.y > 12 && p.y < 74) continue;
            const mRank = i % 9 === 0 ? 1 : 0; // 子供時代は通常〜上位中心
            const mIdx = randInt(0, 5); // スライム・ゴブリン・コウモリ・キノコ・オオカミ・スケルトン
            const mTpl = window.SPRITES.MONSTERS[mIdx];
            const mr = window.SPRITES.MONSTER_RANKS[mRank];
            const pow = Math.round(mTpl.basePow * mr.mult * 0.8);
            const maxHp = Math.round(30 + pow * 2.0);
            monsters.push({
              id: `m_${i}`, monIdx: mIdx, rank: mRank,
              name: `${mRank > 0 ? mr.name : ""}${mTpl.name}`,
              power: pow, physAtk: pow, physDef: Math.round(pow * 0.4),
              magDef: Math.round(pow * 0.35), darkDef: Math.round(pow * 0.35),
              hp: maxHp, maxHp, reward: Math.round(mTpl.reward * mr.mult),
              x: p.x, y: p.y, rx: p.x, ry: p.y,
              alive: true, respawn: 0, blockedDirs: [], lastDir: -1
            });
          }
          return;
        }

        // 512×512 大陸マップ用の配置
        const towns = world.landmarks.filter(l => ["capital", "town", "village", "guild", "church"].includes(l.type));
        for (let i = 0; i < 40; i++) {
          const base = towns[i % Math.max(1, towns.length)] || { x: 256, y: 256 };
          const p = world.findNearestLand(base.x + randInt(-16, 16), base.y + randInt(-16, 16), 30);
          npcs.push({ id: `npc_${i}`, jobId: pick(npcJobs), x: p.x, y: p.y, rx: p.x, ry: p.y, blockedDirs: [], lastDir: -1 });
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
            power: pow, physAtk: pow, physDef: Math.round(pow * 0.45),
            magDef: Math.round(pow * 0.4), darkDef: Math.round(pow * 0.4),
            hp: maxHp, maxHp, reward: Math.round(mTpl.reward * mr.mult),
            x: p.x, y: p.y, rx: p.x, ry: p.y,
            alive: true, respawn: 0, blockedDirs: [], lastDir: -1
          });
        }
        dragons = [
          { id: "dr_1", name: "紅蓮の古龍", rank: 1, power: 155, physAtk: 155, physDef: 80, magDef: 75, darkDef: 70, hp: 360, maxHp: 360, reward: 1800, x: 140, y: 110, rx: 140, ry: 110, alive: true, respawn: 0 }
        ];
      }

      function initGame() {
        section = 1;
        turn = 0;
        sec1ModalPending = false;
        k.emit('battle:clear');
        heroes = [
          createChildHero(0, true),
          createChildHero(1, false),
          createChildHero(2, false),
          createChildHero(3, false)
        ];
        focusIdx = 0;
        spawnEntities();
        k.emit('dialogue:trigger', { hero: heroes[0], trigger: 'born', major: true });
        k.emit('sim:updated', getSnapshot());
        k.emit('camera:focus', { x: heroes[0].x, y: heroes[0].y, instant: true });
        k.emit('news:push', { text: `🌱【Sec1 幼少期】故郷の町で${heroes[0].name}の子供時代が始まった！`, type: 'major' });
      }

      // 町マップのランドマークにぴったり合わせた目的地選択
      function resolveOrderSpot(h) {
        const lms = world.landmarks || [];
        if (h.order === "school") return lms.find(l => l.type === "school") || lms.find(l => l.type === "town");
        if (h.order === "master") return lms.find(l => l.type === "master") || lms.find(l => l.type === "guild");
        if (h.order === "outlaw") {
          const outSpots = lms.filter(l => l.type === "bandit" || l.type === "pirate");
          return outSpots.length ? pick(outSpots) : null;
        }
        if (h.order === "church") return lms.find(l => l.type === "church");
        if (h.order === "play") {
          const fun = lms.filter(l => ["capital", "town", "tavern"].includes(l.type));
          return fun.length ? pick(fun) : lms[0];
        }
        return null;
      }

      function applyChildOrder(h) {
        const od = DATA.childOrders.find(o => o.id === h.order) || DATA.childOrders[0];
        h.act = od.act;

        if (h.fleeing > 0) {
          h.fleeing--;
          const cap = world.landmarks.find(l => l.type === "capital") || world.landmarks[0];
          stepMoveSmart(h, cap.x, cap.y);
          stepMoveSmart(h, cap.x, cap.y);
          h.act = "💦逃走中";
          return;
        }

        // ライバル同士の宿命引力
        if (!h.isMain && h.duelCooldown <= 0 && h.hp > h.maxHp * 0.5) {
          const others = heroes.filter(o => o.slot !== h.slot && o.alive && o.duelCooldown <= 0);
          if (others.length) {
            others.sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y));
            const target = others[0];
            if (Math.hypot(target.x - h.x, target.y - h.y) < (world.isTown ? 32 : 90) && Math.random() < 0.52) {
              stepMoveSmart(h, target.x, target.y);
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
            if (g.physAtk)  h.physAtk  += g.physAtk;
            if (g.magAtk)   h.magAtk   += g.magAtk;
            if (g.darkAtk)  h.darkAtk  += g.darkAtk;
            if (g.physDef)  h.physDef  += g.physDef;
            if (g.magDef)   h.magDef   += g.magDef;
            if (g.darkDef)  h.darkDef  += g.darkDef;
            if (g.charm)    h.charm    += g.charm;
            if (g.charisma) h.charisma += g.charisma;
            if (g.align)    h.align    += g.align;
            if (g.gold)     h.money    += g.gold;

            if (h.order === "master" && !h.skills.includes("強斬り")) h.skills.push("強斬り");
            if (h.order === "outlaw" && !h.skills.includes("不意打ち")) h.skills.push("不意打ち");
            if (h.order === "school" && !h.spells.includes("サンダー")) h.spells.push("サンダー");
            if (h.order === "church" && !h.spells.includes("ヒール")) h.spells.push("ヒール");

            h.hp = Math.min(h.maxHp, h.hp + Math.round(h.maxHp * 0.35));
            h.mp = Math.min(h.maxMp, h.mp + Math.round(h.maxMp * 0.45));
            tryBuy(h);

            h.bubble = od.bubble;
            h.bubbleTtl = 2;
            if (h.isMain && Math.random() < 0.35) {
              k.emit('dialogue:trigger', { hero: h, trigger: h.order === "outlaw" ? "outlaw" : "train" });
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
        const m = ch.mods || {};
        for (const [key, val] of Object.entries(m)) {
          if (typeof h[key] === "number") h[key] += val;
        }
        recalcHero(h);
        h.hp = h.maxHp; h.mp = h.maxMp;
      }

      function getSnapshot() {
        return { section, turn, maxTurn: CHILD_TOTAL_TURNS, heroes, focusIdx, npcs, monsters, dragons };
      }

      k.on('battle:ended', ({ winner, loser, fled }) => {
        if (fled) {
          if (winner.slot !== undefined && loser.slot !== undefined) {
            winner.duelCooldown = 7; loser.duelCooldown = 7;
          }
          return;
        }

        if (winner.slot !== undefined && loser.slot !== undefined) {
          winner.rivalDuels++; loser.rivalDuels++;
          winner.duelCooldown = 9; loser.duelCooldown = 9;
          winner.lv++; winner.money += 120; winner.physAtk += 3; winner.charisma += 3;
          loser.hp = Math.max(10, Math.round(loser.maxHp * 0.4));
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
          loser.hp = Math.round(loser.maxHp * 0.5);
          const cap = world.landmarks.find(l => l.type === "capital") || world.landmarks[0];
          if (cap) { loser.x = cap.x; loser.y = cap.y; }
          loser.bubble = "💫気絶→広場へ";
          loser.bubbleTtl = 3;
          if (loser.isMain) k.emit('news:push', { text: `💫${loser.name}は${winner.name}に敗れ、町へ運び込まれた…`, type: 'war' });
        }
      });

      k.on('world:ready', w => {
        world = w;
        if (!heroes.length) {
          initGame();
        } else {
          // 町→大陸へ切り替わったときにヒーロー位置とNPC/モンスターを再配置
          k.emit('battle:clear');
          heroes.forEach((h, i) => {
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

      k.on('sec1:rollCheat', () => {
        const main = heroes[0];
        if (!main || main.cheat) return;
        const ch = rollCheat60();
        applyCheat(main, ch);
        for (const rv of heroes.slice(1)) {
          rv.jobId = decideAdultJob(rv);
          rv.age = 12;
          applyCheat(rv, rollCheat60());
        }
        main.jobId = decideAdultJob(main);
        main.age = 12;
        k.emit('fx:spawn', { type: 'classup', x: main.x, y: main.y, text: `[${ch.rarity}]${ch.name}!`, color: '#ffd400' });
        k.emit('dialogue:trigger', { hero: main, trigger: 'cheat_awake', major: true, vars: { cheat: ch.name } });
        k.emit('sec1:cheatRolled', { hero: main, cheat: ch });
        k.emit('sim:updated', getSnapshot());
      });

      // Sec1修了 → 512×512の大陸マップへ旅立つ！
      k.on('sec1:complete', () => {
        section = 2;
        sec1ModalPending = false;
        k.emit('continent:generate', { seed: world?.seed });
        k.start();
        k.emit('news:push', { text: `⚔️【旅立ち】${heroes[0].name}は【${jobName(heroes[0].jobId)}】となり、故郷の町から広大な大陸へ旅立った！`, type: 'major' });
      });

      k.on('kernel:tick', () => {
        if (!world || !heroes.length || sec1ModalPending) return;

        const btReq = {};
        k.emit('battle:query', btReq);
        const isInBattle = btReq.result?.isInBattle || (() => false);

        if (section === 1) {
          turn += 0.5;
          heroes.forEach(h => { h.age = Math.min(12, Math.floor(6 + turn * 0.5)); });
          if (turn >= CHILD_TOTAL_TURNS) {
            sec1ModalPending = true;
            k.stop();
            k.emit('sec1:readyForGacha', { hero: heroes[0] });
            k.emit('sim:updated', getSnapshot());
            return;
          }
        }

        for (const m of monsters) {
          if (!m.alive) {
            if (--m.respawn <= 0) { m.alive = true; m.hp = m.maxHp; }
            continue;
          }
          if (!isInBattle(m) && Math.random() < 0.35) {
            const ox = m.x, oy = m.y;
            stepMoveSmart(m, null, null);
            // 町マップ中はモンスターが城門から城壁内へ入り込まないよう押し戻す
            if (world.isTown && m.x > 16 && m.x < 80 && m.y > 12 && m.y < 74) {
              m.x = ox; m.y = oy;
            }
          }
        }
        for (const n of npcs) {
          if (Math.random() < 0.35) stepMoveSmart(n, null, null);
        }

        for (const h of heroes) {
          if (!h.alive) continue;
          if (h.bubbleTtl > 0 && --h.bubbleTtl === 0) h.bubble = "";
          if (h.duelCooldown > 0) h.duelCooldown--;
          h.mp = Math.min(h.maxMp, h.mp + 2);

          if (isInBattle(h)) { h.act = "💥戦闘中"; continue; }

          applyChildOrder(h);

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
        section = 1; turn = 0; heroes = [];
        k.emit('town:generate', {});
      });

      k.on('save:collect', ({ data }) => {
        data.sim = { section, turn, heroes, focusIdx };
      });
      k.on('save:restore', ({ data }) => {
        if (data.sim && Array.isArray(data.sim.heroes) && data.sim.heroes.length === 4 && data.sim.heroes[0].physAtk !== undefined) {
          section = data.sim.section || 1;
          turn = data.sim.turn || 0;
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

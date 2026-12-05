(() => {
  'use strict';

  const DATA = window.GAME_DATA;
  const { pick, randInt, clamp } = window.GAME_UTIL;
  const DIRS8 = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
  const CHILD_TOTAL_TURNS = 12; // 全12期（6歳→12歳）

  kernel.register('sec1', {
    init(k) {
      let world = null;
      let section = 1; // 1:幼少期, 2:Sec2移行準備(大人)
      let turn = 0;    // 0..12
      let heroes = []; // 0:主役, 1..3:ライバル3名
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
        const cap = world.landmarks.find(l => l.type === "capital" && l.nationId === nation.id) || { x: 256, y: 256 };
        const pos = world.findNearestLand(cap.x + randInt(-10, 10), cap.y + randInt(-10, 10), 40);
        const jobId = pick(["warrior_app", "thief_app", "priest_app"]);

        const h = {
          slot,
          isMain,
          name: `${pick(DATA.names.first)}・${pick(DATA.names.last)}`,
          personality: pick(["hot", "cool", "chill", "bold"]),
          jobId,
          nationId: nation.id,
          order: isMain ? "school" : pick(["school", "master", "outlaw", "church", "play", "spar"]),
          age: 6,
          alive: true,
          lv: 1,
          exp: 0,
          // 新パラメータ3軸
          physAtk: 10, magAtk: 10, darkAtk: 8,
          physDef: 8,  magDef: 8,  darkDef: 8,
          charm: 10, charisma: 10, align: 0, // -100(闇) 〜 +100(光)
          hp: 75, maxHp: 75, mp: 30, maxMp: 30,
          power: 12, def: 8,
          money: 80,
          weapon: null,
          armor: null,
          cheat: null,
          skills: ["体当たり"],
          spells: jobId === "priest_app" ? ["ヒール"] : ["ファイア"],
          kills: 0,
          rivalDuels: 0,
          x: pos.x, y: pos.y,
          rx: pos.x, ry: pos.y,
          tx: null, ty: null,
          blockedDirs: [],
          stuckCount: 0,
          lastDir: -1,
          fleeing: 0,
          duelCooldown: 3,
          act: "👶幼少期",
          bubble: "✨はじまり",
          bubbleTtl: 3
        };
        recalcHero(h);
        h.hp = h.maxHp;
        h.mp = h.maxMp;
        return h;
      }

      // 歩けない方向を記憶して回避するスマート移動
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
          if (open.length) {
            const [dx, dy] = pick(open);
            ent.x += dx; ent.y += dy;
          }
          if (ent.stuckCount >= 3) { ent.tx = null; ent.ty = null; ent.stuckCount = 0; }
        }
      }

      function spawnEntities() {
        npcs = [];
        const towns = world.landmarks.filter(l => ["capital", "town", "village", "guild", "church"].includes(l.type));
        const npcJobs = ["warrior", "mage", "priest", "thief", "knight", "warrior_app"];
        for (let i = 0; i < 36; i++) {
          const base = towns[i % Math.max(1, towns.length)] || { x: 256, y: 256 };
          const p = world.findNearestLand(base.x + randInt(-16, 16), base.y + randInt(-16, 16), 30);
          npcs.push({ id: `npc_${i}`, jobId: pick(npcJobs), x: p.x, y: p.y, rx: p.x, ry: p.y, blockedDirs: [], lastDir: -1 });
        }

        // モンスター（HP・強さランク持ち、その場土煙バトル対応）
        monsters = [];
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
        k.emit('news:push', { text: `🌱【Sec1 幼少期】${heroes[0].name}の子供時代が始まった！過ごし方を選んで育てよう。`, type: 'major' });
      }

      // 幼少期の過ごし方による成長と移動
      function applyChildOrder(h) {
        const od = DATA.childOrders.find(o => o.id === h.order) || DATA.childOrders[0];
        h.act = od.act;

        // 逃走中は最寄りの町へ猛ダッシュ（2マス移動）
        if (h.fleeing > 0) {
          h.fleeing--;
          const cap = world.landmarks.find(l => l.type === "capital" && l.nationId === h.nationId) || world.landmarks[0];
          stepMoveSmart(h, cap.x, cap.y);
          stepMoveSmart(h, cap.x, cap.y);
          h.act = "💦逃走中";
          return;
        }

        // ライバル同士の宿命引力（一定確率で惹かれ合って模擬戦・決闘へ）
        if (!h.isMain && h.duelCooldown <= 0 && h.hp > h.maxHp * 0.5) {
          const others = heroes.filter(o => o.slot !== h.slot && o.alive && o.duelCooldown <= 0);
          if (others.length) {
            others.sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y));
            const target = others[0];
            if (Math.hypot(target.x - h.x, target.y - h.y) < 90 && Math.random() < 0.58) {
              stepMoveSmart(h, target.x, target.y);
              h.act = "🧲好敵手";
              return;
            }
          }
        }

        // 手動目的地があれば優先
        if (h.tx !== null && h.ty !== null) {
          if (Math.hypot(h.tx - h.x, h.ty - h.y) <= 2) {
            h.tx = null; h.ty = null;
          } else {
            stepMoveSmart(h, h.tx, h.ty);
            return;
          }
        }

        // 過ごし方の場所へ向かう
        if (od.targetType === "wild") {
          const foe = monsters.filter(m => m.alive).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0];
          if (foe) stepMoveSmart(h, foe.x, foe.y);
        } else {
          const spots = world.landmarks.filter(l => l.type === od.targetType);
          const spot = spots.sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0];
          if (spot) {
            if (Math.hypot(spot.x - h.x, spot.y - h.y) > 4) {
              stepMoveSmart(h, spot.x, spot.y);
            } else {
              // 施設周辺で修行・学習・遊び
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

              // 技・魔法の習得
              if (h.order === "master" && !h.skills.includes("強斬り")) h.skills.push("強斬り");
              if (h.order === "outlaw" && !h.skills.includes("不意打ち")) h.skills.push("不意打ち");
              if (h.order === "school" && !h.spells.includes("サンダー")) h.spells.push("サンダー");
              if (h.order === "church" && !h.spells.includes("ヒール")) h.spells.push("ヒール");

              // HP/MP回復＆買い物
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

      // 幼少期修了時の職業決定（過ごし方の能力傾向で自動決定）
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
        h.hp = h.maxHp;
        h.mp = h.maxMp;
      }

      function getSnapshot() {
        return {
          section,
          turn,
          maxTurn: CHILD_TOTAL_TURNS,
          heroes,
          focusIdx,
          npcs,
          monsters,
          dragons
        };
      }

      // バトル決着ハンドラ（battle.js からの通知を受信）
      k.on('battle:ended', ({ winner, loser, fled }) => {
        if (fled) {
          // 逃げた場合は相手へ追いかけすぎないよう少しクールダウン
          if (winner.slot !== undefined && loser.slot !== undefined) {
            winner.duelCooldown = 6; loser.duelCooldown = 6;
          }
          return;
        }

        // ライバル対決の決着
        if (winner.slot !== undefined && loser.slot !== undefined) {
          winner.rivalDuels++; loser.rivalDuels++;
          winner.duelCooldown = 8; loser.duelCooldown = 8;
          winner.lv++; winner.money += 120; winner.physAtk += 3; winner.charisma += 3;
          loser.hp = Math.max(10, Math.round(loser.maxHp * 0.4));
          loser.fleeing = 2; // 敗者は町へ戻る
          recalcHero(winner); recalcHero(loser);
          k.emit('dialogue:trigger', { hero: winner, trigger: 'rival_win', major: winner.isMain || winner.slot === focusIdx, vars: { target: loser.name.split("・")[0] } });
          k.emit('dialogue:trigger', { hero: loser,  trigger: 'rival_lose', major: loser.isMain  || loser.slot === focusIdx,  vars: { target: winner.name.split("・")[0] } });
          k.emit('news:push', { text: `⚔️【宿命の決闘】${winner.name}が${loser.name}との殴り合いを制した！`, type: 'rival' });
          return;
        }

        // ヒーロー vs モンスターの決着
        if (winner.slot !== undefined) {
          loser.alive = false;
          loser.respawn = 16;
          winner.kills++;
          winner.money += loser.reward || 40;
          winner.exp += 18 + (loser.rank || 0) * 16;
          if (winner.exp >= winner.lv * 25 + 15) {
            winner.exp = 0; winner.lv++;
            winner.physAtk += 2; winner.magAtk += 2; winner.physDef += 2;
            k.emit('fx:spawn', { type: 'levelup', x: winner.x, y: winner.y, text: `Lv.${winner.lv}!`, color: '#55d6ff' });
          }
          recalcHero(winner);
          if (winner.isMain) k.emit('dialogue:trigger', { hero: winner, trigger: 'win' });
        } else if (loser.slot !== undefined) {
          // ヒーロー敗北（死なず町へ運ばれて復活）
          loser.hp = Math.round(loser.maxHp * 0.5);
          const cap = world.landmarks.find(l => l.type === "capital" && l.nationId === loser.nationId) || world.landmarks[0];
          if (cap) { loser.x = cap.x; loser.y = cap.y; }
          loser.bubble = "💫気絶→町へ";
          loser.bubbleTtl = 3;
          if (loser.isMain) {
            k.emit('news:push', { text: `💫${loser.name}は${winner.name}に敗れ、町へ運び込まれた…`, type: 'war' });
          }
        }
      });

      k.on('world:ready', w => {
        world = w;
        if (!heroes.length) initGame();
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
        if (!main) return;
        main.order = orderId;
        main.tx = null; main.ty = null;
        main.blockedDirs = [];
        const od = DATA.childOrders.find(o => o.id === orderId);
        k.emit('sim:updated', getSnapshot());
        k.emit('ui:toast', { message: `過ごし方を「${od?.name}」に変更` });
      });

      k.on('sim:setManualTarget', ({ x, y }) => {
        const main = heroes[0];
        if (!main || !world) return;
        if (!world.isWalkable(x, y)) {
          k.emit('ui:toast', { message: "海や険しい山へは歩けません" });
          return;
        }
        main.tx = x; main.ty = y;
        main.blockedDirs = [];
        k.emit('fx:spawn', { type: 'ping', x, y, text: '📍', color: '#55d6ff' });
        k.emit('sim:updated', getSnapshot());
      });

      // チートガチャ実行
      k.on('sec1:rollCheat', () => {
        const main = heroes[0];
        if (!main || main.cheat) return;
        const ch = rollCheat60();
        applyCheat(main, ch);
        // ライバル3名も同時にチート覚醒＆大人ジョブへ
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

      k.on('sec1:complete', () => {
        section = 2;
        sec1ModalPending = false;
        k.start();
        k.emit('news:push', { text: `⚔️【成人＆旅立ち】${heroes[0].name}は【${jobName(heroes[0].jobId)}】となり、チート能力「${heroes[0].cheat?.name}」を携えて冒険者へ！（次はSec2酒場・ギルド編を追加予定）`, type: 'major' });
        k.emit('sim:updated', getSnapshot());
      });

      k.on('kernel:tick', () => {
        if (!world || !heroes.length || sec1ModalPending) return;

        const btReq = {};
        k.emit('battle:query', btReq);
        const isInBattle = btReq.result?.isInBattle || (() => false);

        // セクション1の経過カウント（2ティック＝1期進む）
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

        // モンスター＆NPC移動（戦闘中でない個体のみ）
        for (const m of monsters) {
          if (!m.alive) {
            if (--m.respawn <= 0) { m.alive = true; m.hp = m.maxHp; }
            continue;
          }
          if (!isInBattle(m) && Math.random() < 0.35) stepMoveSmart(m, null, null);
        }
        for (const n of npcs) {
          if (Math.random() < 0.35) stepMoveSmart(n, null, null);
        }

        // ヒーロー4名の行動＆遭遇（接触したら「その場バトル」開始！）
        for (const h of heroes) {
          if (!h.alive) continue;
          if (h.bubbleTtl > 0 && --h.bubbleTtl === 0) h.bubble = "";
          if (h.duelCooldown > 0) h.duelCooldown--;
          h.mp = Math.min(h.maxMp, h.mp + 2);

          if (isInBattle(h)) {
            h.act = "💥戦闘中";
            continue;
          }

          applyChildOrder(h);

          // 1. ライバルとの接触 → その場土煙バトル！
          if (h.duelCooldown <= 0 && h.fleeing <= 0) {
            const opp = heroes.find(o => o.slot !== h.slot && o.alive && o.duelCooldown <= 0 && !isInBattle(o) && Math.hypot(o.x - h.x, o.y - h.y) <= 4);
            if (opp) {
              k.emit('battle:start', { a: h, b: opp });
              continue;
            }
          }

          // 2. モンスターとの接触 → その場土煙バトル！
          if (h.fleeing <= 0) {
            const foe = monsters.find(m => m.alive && !isInBattle(m) && Math.hypot(m.x - h.x, m.y - h.y) <= 4);
            if (foe) {
              k.emit('battle:start', { a: h, b: foe });
              continue;
            }
          }
          recalcHero(h);
        }

        k.emit('sim:updated', getSnapshot());
      });

      k.on('sim:query', req => { req.result = getSnapshot(); });
      k.on('sim:hardReset', () => { heroes = []; k.emit('world:generate', {}); });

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

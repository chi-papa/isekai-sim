(() => {
  'use strict';

  const DATA = window.GAME_DATA;
  const { pick, randInt, clamp } = window.GAME_UTIL;

  kernel.register('sim', {
    init(k) {
      let world = null;
      let year = 1;
      let month = 0; // 0..11（12ヶ月＝1年）
      let chapter = 1;
      let heroes = [];   // index 0 = メイン主役, 1..3 = ライバル3名
      let focusIdx = 0;
      let npcs = [];     // 中立NPC約40名
      let monsters = []; // モンスター約120体（通常/上位/ボス）
      let dragons = [];  // 16×16 ドラゴン2体

      // 世代継承（ハマりループ用レガシー）
      let legacy = {
        generation: 1,
        soulLevel: 0,
        heirloom: null, // 家宝武器
        hallOfFame: []  // 歴代の殿堂入り記録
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

      function createHero(slot, isMain) {
        const nation = DATA.nations[slot % DATA.nations.length];
        const cap = world.landmarks.find(l => l.type === "capital" && l.nationId === nation.id) || { x: 256, y: 256 };
        const startPos = world.findNearestLand(cap.x + randInt(-10, 10), cap.y + randInt(-10, 10), 40);
        const race = pick(DATA.races);
        const starterJobs = ["warrior_app", "thief_app", "priest_app"];
        const jobId = pick(starterJobs);
        const cheat = rollCheat(isMain ? legacy.soulLevel : 0);
        const baseLife = randInt(race.lifespan[0], race.lifespan[1]) + (cheat.lifeMod || 0);

        const h = {
          slot,
          isMain,
          name: `${pick(DATA.names.first)}・${pick(DATA.names.last)}`,
          raceId: race.id,
          jobId,
          nationId: nation.id,
          cheatId: cheat.id,
          order: isMain ? "town" : pick(["hunt", "dungeon", "war", "town"]),
          age: 12,
          ageMonths: 0,
          lifespan: Math.max(45, baseLife + (isMain ? legacy.soulLevel * 2 : 0)),
          alive: true,
          lv: 1,
          exp: 0,
          money: 150 + (isMain ? legacy.soulLevel * 120 : 0),
          bonusPow: isMain ? legacy.soulLevel * 6 : 0,
          weapon: isMain && legacy.heirloom ? { ...legacy.heirloom } : null,
          items: [],
          kills: 0,
          conquests: 0,
          rivalDuels: 0,
          dragonKills: 0,
          power: 12,
          x: startPos.x, y: startPos.y,
          rx: startPos.x, ry: startPos.y,
          tx: null, ty: null,
          stayMonths: 4,
          act: "✨誕生",
          bubble: "✨転生!",
          bubbleTtl: 3,
          metRival: false
        };
        calcPower(h);
        return h;
      }

      function calcPower(h) {
        const race = DATA.races.find(r => r.id === h.raceId);
        const jm = DATA.jobMeta[h.jobId] || { pow: 12 };
        const cheat = DATA.cheats.find(c => c.id === h.cheatId);
        const wPow = h.weapon ? h.weapon.pow : 0;
        const iPow = h.items.reduce((s, it) => s + (it.pow || 0), 0);
        const ageMod = h.age < 15 ? 0.85 : h.age >= 68 ? 0.85 : 1.0;
        const base = (jm.pow + h.lv * 3.2) * (race?.powMod || 1) * (cheat?.powMod || 1);
        h.power = Math.max(8, Math.round((base + h.bonusPow + wPow + iPow) * ageMod));
      }

      function gainExp(h, amount) {
        h.exp += amount;
        const need = h.lv * 30 + 20;
        if (h.exp >= need) {
          h.exp -= need;
          h.lv += 1;
          h.bonusPow += 2;
          calcPower(h);
          emitFx("levelup", h.x, h.y, `Lv.${h.lv}!`, "#55d6ff");
          if (h.isMain) k.emit('sfx:play', { id: 'levelup' });

          // 転職チェック（ランク0→1→2→3へ見た目とパレットが進化！）
          const jm = DATA.jobMeta[h.jobId];
          if (jm && jm.next.length && h.lv >= jm.reqLv) {
            let nextJob = pick(jm.next);
            if (h.order === "outlaw" && h.jobId === "thief_app") nextJob = "thief";
            if (h.order === "outlaw" && h.jobId === "thief") nextJob = "thief_king";
            h.jobId = nextJob;
            calcPower(h);
            h.bubble = `👑${jobName(nextJob)}!`;
            h.bubbleTtl = 4;
            emitFx("classup", h.x, h.y, `転職:${jobName(nextJob)}!`, "#ffd400");
            if (h.isMain) {
              k.emit('sfx:play', { id: 'classup' });
              k.emit('news:push', { text: `👑【転職進化】主役「${h.name}」がランク${jobRank(nextJob)}【${jobName(nextJob)}】へ覚醒！`, type: 'major' });
            } else {
              k.emit('news:push', { text: `⚡【ライバル進化】${h.name}が【${jobName(nextJob)}】へクラスチェンジ！`, type: 'rival' });
            }
          }
        }
      }

      function spawnWorldEntities() {
        // 中立NPC 40名（町・村の周辺に配置）
        npcs = [];
        const towns = world.landmarks.filter(l => l.type === "capital" || l.type === "town" || l.type === "village");
        const npcJobs = ["warrior", "mage", "priest", "thief", "knight", "warrior_app", "priest_app"];
        for (let i = 0; i < 40; i++) {
          const base = towns[i % Math.max(1, towns.length)] || { x: 256, y: 256 };
          const p = world.findNearestLand(base.x + randInt(-18, 18), base.y + randInt(-18, 18), 30);
          npcs.push({
            id: `npc_${i}`,
            jobId: pick(npcJobs),
            x: p.x, y: p.y, rx: p.x, ry: p.y
          });
        }

        // モンスター 120体（通常 / 上位 / ボス）
        monsters = [];
        const dungeons = world.landmarks.filter(l => l.type === "dungeon" || l.type === "bandit");
        for (let i = 0; i < 120; i++) {
          const nearDungeon = i < 45 && dungeons.length;
          const anchor = nearDungeon ? dungeons[i % dungeons.length] : { x: randInt(50, 460), y: randInt(50, 460) };
          const p = world.findNearestLand(anchor.x + randInt(-20, 20), anchor.y + randInt(-20, 20), 40);
          const mRank = nearDungeon ? (i % 5 === 0 ? 2 : 1) : (Math.random() < 0.22 ? 1 : 0);
          const mIdx = randInt(0, window.SPRITES.MONSTERS.length - 1);
          const mTpl = window.SPRITES.MONSTERS[mIdx];
          const mr = window.SPRITES.MONSTER_RANKS[mRank];
          monsters.push({
            id: `m_${i}`,
            monIdx: mIdx,
            rank: mRank,
            name: `${mRank > 0 ? mr.name : ""}${mTpl.name}`,
            pow: Math.round(mTpl.basePow * mr.mult),
            reward: Math.round(mTpl.reward * mr.mult),
            x: p.x, y: p.y, rx: p.x, ry: p.y,
            alive: true, respawn: 0
          });
        }

        // 16×16 ドラゴン2体（北の寒冷地と南の山岳付近を暴れ回る）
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
        k.emit('sim:updated', getSnapshot());
        k.emit('camera:focus', { x: heroes[0].x, y: heroes[0].y, instant: true });
        k.emit('news:push', { text: `🌟第${legacy.generation}代 主役「${heroes[0].name}」が異世界へ転生！3人のライバルと覇を競う物語が始まる。`, type: 'major' });
      }

      // 町での買い物（武器＆アイテム自動購入）
      function tryShop(h) {
        const curPow = h.weapon ? h.weapon.pow : 0;
        const w = DATA.weapons.find(x => x.pow > curPow && h.money >= x.cost);
        if (w) {
          h.money -= w.cost;
          h.weapon = { ...w };
          calcPower(h);
          h.bubble = `${w.icon}${w.name}!`;
          h.bubbleTtl = 3;
          h.act = `${w.icon}買物`;
          emitFx("gold", h.x, h.y, `${w.icon}購入!`, "#f4c542");
          if (h.isMain) k.emit('sfx:play', { id: 'buy' });
          return true;
        }
        const it = DATA.items.find(x => !h.items.some(o => o.id === x.id) && h.money >= x.cost);
        if (it) {
          h.money -= it.cost;
          h.items.push({ ...it });
          if (it.life) h.lifespan += it.life;
          calcPower(h);
          h.bubble = `${it.icon}入手!`;
          h.bubbleTtl = 3;
          h.act = `${it.icon}買物`;
          emitFx("gold", h.x, h.y, `${it.icon}購入!`, "#55d6ff");
          if (h.isMain) k.emit('sfx:play', { id: 'buy' });
          return true;
        }
        return false;
      }

      // ターゲットへ向かって1〜2歩歩く
      function moveHero(h) {
        const pickStepToward = (tx, ty) => {
          const dirs = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]].filter(([dx, dy]) => world.isWalkable(h.x + dx, h.y + dy));
          if (!dirs.length) return false;
          dirs.sort((a, b) => Math.hypot((h.x + a[0]) - tx, (h.y + a[1]) - ty) - Math.hypot((h.x + b[0]) - tx, (h.y + b[1]) - ty));
          // 少し揺らぎを入れて自然な歩き方に
          const pickIdx = Math.random() < 0.8 ? 0 : Math.min(1, dirs.length - 1);
          h.x += dirs[pickIdx][0];
          h.y += dirs[pickIdx][1];
          return true;
        };

        // 手動目的地または指示ターゲットへ向かう
        if (h.tx !== null && h.ty !== null) {
          const dist = Math.hypot(h.tx - h.x, h.ty - h.y);
          if (dist <= 2) {
            h.tx = null; h.ty = null;
            h.stayMonths = randInt(3, 5);
            h.bubble = "📍到着";
            h.bubbleTtl = 2;
            return;
          }
          pickStepToward(h.tx, h.ty);
          return;
        }

        // 町付近に滞在中なら、のんびり日常（鍛錬・勉強・買物・遊び）
        const nearTown = world.landmarks.find(l => (l.type === "capital" || l.type === "town" || l.type === "village") && Math.hypot(l.x - h.x, l.y - h.y) <= 6);
        if (nearTown && h.stayMonths > 0 && h.order === "town") {
          h.stayMonths--;
          // 町の中を1マスうろうろ
          const wd = [[1,0],[-1,0],[0,1],[0,-1],[0,0]].filter(([dx, dy]) => world.isWalkable(h.x + dx, h.y + dy));
          const [dx, dy] = pick(wd);
          h.x += dx; h.y += dy;

          if (tryShop(h)) return;
          const r = Math.random();
          if (r < 0.30) { h.bonusPow += 2; gainExp(h, 12); h.act = "⚔️鍛錬"; h.bubble = "⚔️鍛錬"; h.bubbleTtl = 2; }
          else if (r < 0.55) { gainExp(h, 15); h.money += 35; h.act = "📖勉強"; h.bubble = "📖勉強"; h.bubbleTtl = 2; }
          else if (r < 0.78) { h.money += 55; h.act = "💰仕事"; h.bubble = "💰+55G"; h.bubbleTtl = 2; }
          else { h.act = "🍺酒場"; h.bubble = "🍺休憩"; h.bubbleTtl = 2; }
          return;
        }

        // 指示に応じて次の目的地を選ぶ
        if (h.order === "town") {
          const t = pick(world.landmarks.filter(l => l.type === "capital" || l.type === "town" || l.type === "village"));
          if (t) { h.tx = t.x; h.ty = t.y; h.act = "🏘️町へ"; }
        } else if (h.order === "hunt") {
          const aliveM = monsters.filter(m => m.alive).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y));
          if (aliveM.length) {
            const targetM = aliveM[0];
            pickStepToward(targetM.x, targetM.y);
            h.act = "⚔️狩り";
          }
        } else if (h.order === "dungeon") {
          const d = pick(world.landmarks.filter(l => l.type === "dungeon"));
          if (d) { h.tx = d.x; h.ty = d.y; h.act = "🕳️迷宮"; }
        } else if (h.order === "war") {
          const enemies = DATA.nations.filter(n => n.id !== h.nationId && world.relations[relKey(h.nationId, n.id)] === "war");
          const targetCap = enemies.length
            ? world.landmarks.find(l => l.nationId === pick(enemies).id)
            : pick(world.landmarks.filter(l => l.nationId && l.nationId !== h.nationId));
          if (targetCap) { h.tx = targetCap.x; h.ty = targetCap.y; h.act = "🛡️出陣"; }
        } else if (h.order === "rival") {
          const rivals = heroes.filter(o => o.slot !== h.slot && o.alive).sort((a, b) => b.power - a.power);
          if (rivals.length) {
            pickStepToward(rivals[0].x, rivals[0].y);
            h.act = "🔥追跡";
          }
        } else if (h.order === "dragon") {
          const dr = dragons.find(d => d.alive);
          if (dr) {
            pickStepToward(dr.x, dr.y);
            h.act = "🐉竜狩";
          } else {
            h.act = "🌿探索";
          }
        } else if (h.order === "outlaw") {
          if (h.nationId !== 0) {
            h.nationId = 0;
            h.bubble = "🏴‍☠️無法者!";
            h.bubbleTtl = 3;
          }
          const b = pick(world.landmarks.filter(l => l.type === "bandit"));
          if (b) { h.tx = b.x; h.ty = b.y; h.act = "🏴‍☠️略奪"; }
        } else {
          // 自由放浪
          const l = pick(world.landmarks);
          if (l && Math.random() < 0.25) { h.tx = l.x; h.ty = l.y; }
          const dirs = [[2,0],[-2,0],[0,2],[0,-2]].filter(([dx, dy]) => world.isWalkable(h.x + dx, h.y + dy));
          if (dirs.length) { const [dx, dy] = pick(dirs); h.x += dx; h.y += dy; }
          h.act = "🌿旅路";
        }
      }

      // 戦闘・ライバル対決・拠点イベント・領土制圧
      function resolveEncounters(h) {
        // 1. 16×16 ドラゴンとの決戦！
        for (const dr of dragons) {
          if (!dr.alive) continue;
          if (Math.hypot(dr.x - h.x, dr.y - h.y) <= 5) {
            emitFx("slash", dr.x, dr.y, "⚔️激突!", "#ff4a5a");
            if (h.power * (0.85 + Math.random() * 0.45) >= dr.pow) {
              dr.alive = false;
              dr.respawn = 48;
              h.dragonKills++;
              h.kills++;
              h.money += dr.reward;
              h.bonusPow += 20;
              gainExp(h, 120);
              h.bubble = "🏆古龍討伐!!";
              h.bubbleTtl = 5;
              h.act = "🐉英雄";
              emitFx("explosion", dr.x, dr.y, `🐉討伐! +${dr.reward}G`, "#ffd400");
              k.emit('sfx:play', { id: 'dragon' });
              k.emit('news:push', { text: `🐉【伝説達成】${h.isMain ? "主役" : "ライバル"}「${h.name}」が${dr.name}を討伐した！！`, type: 'major' });
            } else {
              h.lifespan = Math.max(h.age + 2, h.lifespan - 1);
              h.bubble = "🔥竜に敗走";
              h.bubbleTtl = 3;
              emitFx("hit", h.x, h.y, "🔥大ダメージ!", "#ff4a5a");
            }
            return;
          }
        }

        // 2. ライバルとの遭遇＆直接対決！
        if (h.isMain) {
          for (const rv of heroes.slice(1)) {
            if (!rv.alive) continue;
            if (Math.hypot(rv.x - h.x, rv.y - h.y) <= 4) {
              h.metRival = true;
              h.rivalDuels++;
              rv.rivalDuels++;
              emitFx("slash", h.x, h.y, "⚡ライバル戦!", "#c58bff");
              if (h.power * (0.85 + Math.random() * 0.35) >= rv.power) {
                gainExp(h, 45);
                h.bonusPow += 5;
                h.money += 180;
                h.bubble = "🏆ライバル勝利!";
                rv.bubble = "💢次は負けん";
                k.emit('news:push', { text: `⚔️【宿命の対決】主役「${h.name}」がライバル「${rv.name}」との一騎打ちに勝利！`, type: 'rival' });
              } else {
                gainExp(h, 30);
                rv.bonusPow += 5;
                h.bubble = "🔥雪辱を誓う";
                rv.bubble = "😏俺の勝ちだ";
                k.emit('news:push', { text: `🔥【宿命の対決】ライバル「${rv.name}」に惜敗！しかし経験を得た。`, type: 'rival' });
              }
              h.bubbleTtl = 4; rv.bubbleTtl = 4;
              return;
            }
          }
        }

        // 3. モンスターとの戦闘
        const foe = monsters.find(m => m.alive && Math.hypot(m.x - h.x, m.y - h.y) <= 4);
        if (foe) {
          emitFx("slash", foe.x, foe.y, "", "#ffffff");
          if (h.power * (0.8 + Math.random() * 0.45) >= foe.pow) {
            foe.alive = false;
            foe.respawn = 18;
            h.kills++;
            h.money += foe.reward;
            gainExp(h, 16 + foe.rank * 18);
            h.bubble = foe.rank === 2 ? `🏆ボス撃破!` : `⚔️+${foe.reward}G`;
            h.bubbleTtl = 2;
            h.act = "⚔️勝利";
            emitFx("hit", foe.x, foe.y, `+${foe.reward}G`, "#f4c542");
            if (h.isMain) k.emit('sfx:play', { id: 'hit' });
          } else {
            h.money = Math.max(0, h.money - Math.round(foe.reward * 0.3));
            h.bubble = "💥撤退";
            h.bubbleTtl = 2;
            emitFx("hit", h.x, h.y, "MISS", "#ff6b6b");
          }
          return;
        }

        // 4. 戦争中の敵領土に踏み込んだら領土を直接塗り替え！
        const cellOwner = world.OWNER[h.y * world.W + h.x];
        if (h.nationId && cellOwner && cellOwner !== h.nationId) {
          if (world.relations[relKey(h.nationId, cellOwner)] === "war" && h.power >= 35 && Math.random() < 0.45) {
            k.emit('world:conquer', { x: h.x, y: h.y, radius: 14, nationId: h.nationId });
            h.conquests++;
            h.money += 220;
            gainExp(h, 35);
            h.bubble = "🏴領土制圧!";
            h.bubbleTtl = 3;
            h.act = "🔥戦功";
            const nat = DATA.nations.find(n => n.id === h.nationId);
            emitFx("explosion", h.x, h.y, `🏴${nat?.short}制圧!`, nat?.color || "#ff4a5a");
            if (h.isMain) k.emit('sfx:play', { id: 'war' });
            k.emit('news:push', { text: `🏴【戦功】${h.name}が敵領土を切り取り、${nat?.short}の勢力を拡大！`, type: 'war' });
            return;
          }
        }

        // 5. 拠点イベント（神殿で回復/祝福、町で自動買物）
        const lm = world.landmarks.find(l => Math.hypot(l.x - h.x, l.y - h.y) <= 3);
        if (lm) {
          if (lm.type === "shrine" && Math.random() < 0.4) {
            h.lifespan += 1;
            h.bonusPow += 2;
            h.bubble = "🙏神殿祝福";
            h.bubbleTtl = 2;
            emitFx("heal", h.x, h.y, "+寿命1年", "#4cd97b");
          } else if (lm.type === "town" || lm.type === "capital") {
            tryShop(h);
          }
        }
      }

      // 国家間の外交・戦争シミュレーション（主役＆ライバルの戦力が国家戦力に直結）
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

        // 戦争中の国同士が国境で領土を奪い合う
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

      // ストーリー5章の達成チェック
      function checkStoryChapter() {
        const m = heroes[0];
        if (!m || !m.alive || chapter >= 5) return;
        let cleared = false;
        if (chapter === 1 && (m.lv >= 5 || jobRank(m.jobId) >= 1)) cleared = true;
        else if (chapter === 2 && (m.metRival || m.kills >= 10)) cleared = true;
        else if (chapter === 3 && jobRank(m.jobId) >= 2) cleared = true;
        else if (chapter === 4 && (m.conquests >= 1 || m.dragonKills >= 1 || m.kills >= 28)) cleared = true;

        if (cleared) {
          const chData = DATA.chapters[chapter - 1];
          m.money += chData.rewardGold;
          m.bonusPow += chData.rewardPow;
          calcPower(m);
          chapter += 1;
          const nextCh = DATA.chapters[chapter - 1];
          emitFx("classup", m.x, m.y, `✨${nextCh.title}`, "#ffd400");
          k.emit('sfx:play', { id: 'chapter' });
          k.emit('news:push', { text: `📖【章達成】${chData.title}クリア！報奨+${chData.rewardGold}G → ${nextCh.title}へ！`, type: 'major' });
        }
      }

      function getSnapshot() {
        return { year, month, chapter, heroes, focusIdx, npcs, monsters, dragons, legacy };
      }

      // ===== イベント購読 =====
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
          k.emit('ui:toast', { message: "海や険しい山へは直接歩けません" });
          return;
        }
        main.tx = x; main.ty = y;
        main.stayMonths = 0;
        main.act = "📍旅立ち";
        main.bubble = "📍出発!";
        main.bubbleTtl = 3;
        emitFx("ping", x, y, "📍", "#55d6ff");
        k.emit('sim:updated', getSnapshot());
      });

      // 次世代への魂の継承（転生ループ）
      k.on('sim:nextGeneration', () => {
        const m = heroes[0];
        if (m) {
          const earnedSoul = 1 + jobRank(m.jobId) + m.dragonKills * 2 + (chapter >= 5 ? 2 : 0);
          legacy.hallOfFame.unshift({
            gen: legacy.generation,
            name: m.name,
            job: jobName(m.jobId),
            rank: jobRank(m.jobId),
            age: m.age,
            power: m.power,
            kills: m.kills,
            dragons: m.dragonKills
          });
          if (legacy.hallOfFame.length > 15) legacy.hallOfFame.pop();
          legacy.generation += 1;
          legacy.soulLevel += earnedSoul;
          if (m.weapon && (!legacy.heirloom || m.weapon.pow > legacy.heirloom.pow)) {
            legacy.heirloom = { ...m.weapon };
          }
        }
        startNewLife(false);
        k.emit('save:request', { silent: true });
      });

      // 神の介入適用
      k.on('sim:miracle', ({ miracleId }) => {
        const m = heroes[0];
        if (!m || !world) return;
        k.emit('sfx:play', { id: 'god' });

        if (miracleId === "thunder") {
          m.bonusPow += 15;
          gainExp(m, 65);
          calcPower(m);
          m.bubble = "⚡天啓!";
          m.bubbleTtl = 4;
          emitFx("thunder", m.x, m.y, "⚡戦力+15!", "#ffe066");
          k.emit('news:push', { text: `⚡【神の落雷】主役「${m.name}」に天啓が降り注いだ！`, type: 'god' });
        } else if (miracleId === "gift") {
          m.weapon = { id: "divine", name: "神造の聖剣", icon: "✨🗡️", pow: 85 };
          calcPower(m);
          m.bubble = "✨神器授与!";
          m.bubbleTtl = 4;
          emitFx("classup", m.x, m.y, "✨神器降臨!", "#ffd400");
          k.emit('news:push', { text: `🗡️【神器降臨】神が主役「${m.name}」へ神造の聖剣を授けた！`, type: 'god' });
        } else if (miracleId === "gold") {
          m.money += 700;
          m.bubble = "💰+700G!";
          m.bubbleTtl = 3;
          emitFx("gold", m.x, m.y, "💰+700G!", "#f4c542");
          k.emit('news:push', { text: `💰【金貨の雨】主役の頭上に祝福の金貨(+700G)が降り注いだ！`, type: 'god' });
        } else if (miracleId === "youth") {
          m.lifespan += 15;
          m.bubble = "💚若返り+15年";
          m.bubbleTtl = 4;
          emitFx("heal", m.x, m.y, "💚寿命+15年!", "#4cd97b");
          k.emit('news:push', { text: `💚【若返りの泉】神の癒やしにより主役の寿命が15年延びた！`, type: 'god' });
        } else if (miracleId === "war") {
          const other = pick(DATA.nations.filter(n => n.id !== m.nationId));
          k.emit('world:setRelation', { a: m.nationId || 1, b: other.id, state: "war" });
          emitFx("explosion", m.x, m.y, "🔥戦争勃発!", "#ff4a5a");
          k.emit('news:push', { text: `🔥【戦火の種】神の悪戯により大陸に新たな大戦が勃発！`, type: 'war' });
        } else if (miracleId === "peace") {
          k.emit('world:peaceAll');
          emitFx("heal", m.x, m.y, "🕊️世界平和", "#55d6ff");
          k.emit('news:push', { text: `🕊️【停戦の鐘】世界の戦争がすべて鎮まった。`, type: 'god' });
        } else if (miracleId === "dragon") {
          const p = world.findNearestLand(m.x + randInt(-6, 6), m.y + randInt(-6, 6), 20);
          dragons[0] = { id: "dr_1", name: "紅蓮の古龍", rank: 1, pow: 145, reward: 1600, x: p.x, y: p.y, rx: p.x, ry: p.y, alive: true, respawn: 0 };
          emitFx("explosion", p.x, p.y, "🐉古龍降臨!", "#ff4a5a");
          k.emit('news:push', { text: `🐉【古龍降臨】主役の近くに紅蓮の古龍が舞い降りた！`, type: 'war' });
        }
        k.emit('sim:updated', getSnapshot());
      });

      // ===== メインシミュレーション・ティック（1ティック＝1ヶ月） =====
      k.on('kernel:tick', () => {
        if (!world || !heroes.length) return;

        month += 1;
        if (month >= 12) {
          month = 0;
          year += 1;
        }

        // モンスター＆ドラゴンの徘徊・復活
        for (const m of monsters) {
          if (!m.alive) {
            if (--m.respawn <= 0) m.alive = true;
            continue;
          }
          if (Math.random() < 0.35) {
            const d = (Math.random() * 4) | 0;
            const nx = m.x + (d === 0 ? 1 : d === 1 ? -1 : 0);
            const ny = m.y + (d === 2 ? 1 : d === 3 ? -1 : 0);
            if (world.isWalkable(nx, ny)) { m.x = nx; m.y = ny; }
          }
        }
        for (const dr of dragons) {
          if (!dr.alive) {
            if (--dr.respawn <= 0) dr.alive = true;
            continue;
          }
          dr.x = clamp(dr.x + randInt(-2, 2), 20, world.W - 20);
          dr.y = clamp(dr.y + randInt(-2, 2), 20, world.H - 20);
        }
        for (const n of npcs) {
          if (Math.random() < 0.35) {
            const d = (Math.random() * 4) | 0;
            const nx = n.x + (d === 0 ? 1 : d === 1 ? -1 : 0);
            const ny = n.y + (d === 2 ? 1 : d === 3 ? -1 : 0);
            if (world.isWalkable(nx, ny)) { n.x = nx; n.y = ny; }
          }
        }

        // メイン1 ＋ ライバル3 の行動進行
        for (const h of heroes) {
          if (!h.alive) continue;
          if (h.bubbleTtl > 0 && --h.bubbleTtl === 0) h.bubble = "";

          h.ageMonths += 1;
          if (h.ageMonths >= 12) {
            h.ageMonths = 0;
            h.age += 1;
            const jm = DATA.jobMeta[h.jobId] || { inc: 30 };
            h.money += jm.inc;

            // 老境イベント（寿命の85%到達）
            if (h.isMain && h.age === Math.floor(h.lifespan * 0.85)) {
              k.emit('news:push', { text: `🌅【老境】主役「${h.name}」は${h.age}歳を迎えた。伝説を次世代へ託す時が近づいている…`, type: 'major' });
            }

            // 寿命到達
            if (h.age >= h.lifespan) {
              h.alive = false;
              h.act = "💀永眠";
              h.bubble = "🌟天寿全う";
              h.bubbleTtl = 99;
              if (h.isMain) {
                k.emit('sfx:play', { id: 'death' });
                k.emit('sim:mainDied', { hero: h, legacy, chapter });
              } else {
                // ライバルが寿命を迎えたら新しいライバルが台頭する
                k.emit('news:push', { text: `🕯️ライバル「${h.name}」が${h.age}歳で永眠。新たな好敵手が台頭した！`, type: 'rival' });
                heroes[h.slot] = createHero(h.slot, false);
              }
              continue;
            }
          }

          moveHero(h);
          resolveEncounters(h);
          calcPower(h);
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
          focusIdx = clamp(data.sim.focusIdx || 0, 0, 3);
          legacy = data.sim.legacy || legacy;
          if (world) spawnWorldEntities();
          k.emit('sim:updated', getSnapshot());
          k.emit('camera:focus', { x: heroes[focusIdx].x, y: heroes[focusIdx].y, instant: true });
        }
      });

      k.on('sim:hardReset', () => {
        legacy = { generation: 1, soulLevel: 0, heirloom: null, hallOfFame: [] };
        heroes = [];
        k.emit('world:generate', {});
      });
    }
  });
})();

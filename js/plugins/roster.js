(() => {
  'use strict';

  const DATA = window.GAME_DATA;
  const { pick, randInt, clamp } = window.GAME_UTIL;
  const ROSTER_SIZE = 4;

  kernel.register('roster', {
    init(k) {
      let actors = [];
      let selectedIndex = 0;

      const relKey = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);
      const canWalk = cell => cell && (cell.passable === 'free' || cell.passable === 'slow');

      function rollCheat() {
        const r = Math.random();
        const rarity = r < 0.09 ? 'UR' : r < 0.26 ? 'SR' : r < 0.58 ? 'R' : 'N';
        const pool = DATA.cheats.filter(c => c.rarity === rarity);
        return pick(pool.length ? pool : DATA.cheats);
      }

      function createActor(slotIndex) {
        const wReq = {};
        k.emit('world:query', wReq);
        const world = wReq.result;

        const nation = slotIndex < DATA.nations.length && Math.random() < 0.88
          ? DATA.nations[slotIndex]
          : (Math.random() < 0.8 ? pick(DATA.nations) : null);

        const race = pick(DATA.races);
        const job = pick(DATA.jobs.filter(j => j.starter));
        const cheat = rollCheat();
        const charaList = window.CHARA_LIST || [{ id: 'A' }];
        const chara = pick(charaList);

        let x = 4, y = 5;
        if (world && world.cells.length) {
          const towns = nation
            ? world.cells.filter(c => canWalk(c) && c.owner === nation.id && ['capital', 'town', 'village'].includes(c.overlay))
            : world.cells.filter(c => canWalk(c));
          const cell = pick(towns.length ? towns : world.cells.filter(c => canWalk(c)));
          if (cell) { x = cell.x; y = cell.y; }
        }

        const lifespan = Math.max(30, randInt(race.lifespan[0], race.lifespan[1]) + (cheat.lifeMod || 0));

        return {
          slot: slotIndex,
          id: Date.now() + slotIndex,
          name: `${pick(DATA.names.first)}・${pick(DATA.names.last)}`,
          charaId: chara.id,
          nationId: nation ? nation.id : null,
          raceId: race.id,
          jobId: job.id,
          cheatId: cheat.id,
          religionId: nation ? nation.religionId : pick(DATA.religions).id,
          stance: 'free',
          age: 0,
          lifespan,
          alive: true,
          money: 120,
          bonusPower: 0,
          weapon: null,
          items: [],
          power: 10,
          x, y,
          targetX: null,
          targetY: null,
          stayTicks: 3,
          activity: '✨誕生',
          bubble: '✨'
        };
      }

      function calcPower(a) {
        const race = DATA.races.find(r => r.id === a.raceId);
        const job = DATA.jobs.find(j => j.id === a.jobId);
        const cheat = DATA.cheats.find(c => c.id === a.cheatId);
        const ageMod = a.age < 12 ? 0.55 : a.age >= 62 ? 0.8 : 1.0;
        const wPow = a.weapon ? a.weapon.power : 0;
        const iPow = a.items.reduce((s, it) => s + (it.powerBonus || 0), 0);
        const base = (job?.basePower || 10) * (race?.powerMod || 1) * (cheat?.powerMod || 1);
        a.power = Math.max(5, Math.round((base + a.bonusPower + wPow + iPow) * ageMod));
      }

      function initRoster() {
        actors = [];
        for (let i = 0; i < ROSTER_SIZE; i++) {
          const a = createActor(i);
          calcPower(a);
          actors.push(a);
        }
        selectedIndex = 0;
        k.emit('roster:updated', { actors, selectedIndex });
      }

      function tryShopping(a) {
        const curPower = a.weapon ? a.weapon.power : 0;
        const nextWeapon = DATA.weapons.find(w => w.power > curPower && a.money >= w.cost);
        if (nextWeapon) {
          a.money -= nextWeapon.cost;
          a.weapon = { ...nextWeapon };
          a.bubble = `${nextWeapon.icon}購入!`;
          a.activity = `${nextWeapon.icon}買物`;
          return true;
        }
        const nextItem = DATA.items.find(it => !a.items.some(x => x.id === it.id) && a.money >= it.cost);
        if (nextItem) {
          a.money -= nextItem.cost;
          a.items.push({ ...nextItem });
          if (nextItem.lifeBonus) a.lifespan += nextItem.lifeBonus;
          a.bubble = `${nextItem.icon}購入!`;
          a.activity = `${nextItem.icon}買物`;
          return true;
        }
        return false;
      }

      function doTownLife(a) {
        if (tryShopping(a)) return;
        const r = Math.random();
        if (r < 0.25) {
          a.bonusPower += 3;
          a.bubble = '⚔️鍛錬';
          a.activity = '⚔️鍛錬';
        } else if (r < 0.5) {
          a.bonusPower += 2;
          a.money += 35;
          a.bubble = '📖勉強';
          a.activity = '📖勉強';
        } else if (r < 0.72) {
          a.money = Math.max(0, a.money - 15);
          a.bubble = Math.random() < 0.5 ? '🍺酒場' : '🎲遊び';
          a.activity = '🍺遊び';
        } else if (r < 0.88) {
          a.money += 65;
          a.bubble = '💰仕事';
          a.activity = '💰仕事';
        } else {
          a.bubble = '💤昼寝';
          a.activity = '💤休憩';
        }
      }

      function stepMove(a, world, nationState) {
        const walkDirs = [[1,0],[-1,0],[0,1],[0,-1]].filter(([dx, dy]) => {
          const nx = a.x + dx, ny = a.y + dy;
          if (nx < 0 || nx >= world.width || ny < 0 || ny >= world.height) return false;
          return canWalk(world.cells[ny * world.width + nx]);
        });

        // 1. 目的地が設定されている場合（通行可能な隣接マスのうち最も近づく方向へ）
        if (a.targetX !== null && (a.x !== a.targetX || a.y !== a.targetY)) {
          if (walkDirs.length) {
            walkDirs.sort((d1, d2) => {
              const dist1 = Math.hypot((a.x + d1[0]) - a.targetX, (a.y + d1[1]) - a.targetY);
              const dist2 = Math.hypot((a.x + d2[0]) - a.targetX, (a.y + d2[1]) - a.targetY);
              return dist1 - dist2;
            });
            const [dx, dy] = walkDirs[0];
            a.x += dx;
            a.y += dy;
            a.activity = '🚶旅路';
            if (a.x === a.targetX && a.y === a.targetY) {
              a.targetX = null;
              a.targetY = null;
              a.stayTicks = 3;
              a.bubble = '📍到着';
            }
            return;
          }
          a.targetX = null;
          a.targetY = null;
        }

        const curCell = world.cells[a.y * world.width + a.x];
        const isTown = ['capital', 'town', 'village', 'port'].includes(curCell.overlay);

        // 2. 町・村滞在中の日常観察
        if (isTown && a.stayTicks > 0 && a.stance !== 'loyal') {
          a.stayTicks -= 1;
          doTownLife(a);
          return;
        }

        // 3. 方針に応じた目的地決定
        if (a.stance === 'loyal' && a.nationId && a.nationId !== 'bandit' && nationState) {
          const warEnemies = DATA.nations.filter(n => n.id !== a.nationId && nationState.relations[relKey(a.nationId, n.id)] === 'war');
          if (warEnemies.length && Math.random() < 0.5) {
            const enemyTile = pick(world.cells.filter(c => canWalk(c) && warEnemies.some(e => e.id === c.owner) && c.overlay !== 'capital'));
            if (enemyTile) {
              a.targetX = enemyTile.x;
              a.targetY = enemyTile.y;
              a.activity = '⚔️出陣';
              a.bubble = '⚔️出陣';
              return;
            }
          }
        } else if (a.stance === 'guild' && Math.random() < 0.35) {
          const d = pick(world.cells.filter(c => canWalk(c) && (c.overlay === 'dungeon' || c.overlay === 'guild_adv')));
          if (d) { a.targetX = d.x; a.targetY = d.y; }
        } else if (a.stance === 'outlaw' && Math.random() < 0.35) {
          const b = pick(world.cells.filter(c => canWalk(c) && c.overlay === 'bandit_camp'));
          if (b) { a.targetX = b.x; a.targetY = b.y; }
        }

        // 4. 通常の隣接マス移動（橋や平地を優先し、通行不可マスは避ける）
        if (walkDirs.length) {
          const [dx, dy] = pick(walkDirs);
          a.x += dx;
          a.y += dy;
          const nextCell = world.cells[a.y * world.width + a.x];
          if (['capital', 'town', 'village', 'port'].includes(nextCell.overlay)) {
            a.stayTicks = randInt(3, 5);
          }
          a.activity = nextCell.overlay === 'bridge' ? '🌉渡河' : '🚶移動';
        }
      }

      function processInteractions(a, world, nationState, npcs) {
        const cell = world.cells[a.y * world.width + a.x];
        const tileInfo = typeof window.getTerrainTile === 'function' ? window.getTerrainTile(cell.base) : { incomeMod: 1 };
        const job = DATA.jobs.find(j => j.id === a.jobId);
        const cheat = DATA.cheats.find(c => c.id === a.cheatId);
        a.money += Math.round((job?.baseIncome || 35) * (cheat?.incomeMod || 1) * (tileInfo.incomeMod || 1) * (a.age < 12 ? 0.3 : 1));

        // 1. 古龍との遭遇
        if (nationState?.dragon?.alive && Math.abs(nationState.dragon.x - a.x) <= 1 && Math.abs(nationState.dragon.y - a.y) <= 1) {
          if (a.power * (0.85 + Math.random() * 0.4) >= nationState.dragon.power) {
            a.money += 1200;
            a.bonusPower += 30;
            a.jobId = 'hero';
            a.bubble = '🏆龍討伐!';
            a.activity = '🐉討伐';
            k.emit('dragon:slain', { slayerName: a.name });
          } else {
            a.lifespan -= 2;
            a.bubble = '🔥龍襲来!';
            a.activity = '🐉遭遇';
          }
          return;
        }

        // 2. 戦争中の敵領土の直接制圧（地形の defense 防御力も加味）
        if (a.nationId && a.nationId !== 'bandit' && cell.owner && cell.owner !== a.nationId && cell.overlay !== 'capital') {
          if (nationState?.relations[relKey(a.nationId, cell.owner)] === 'war') {
            const reqPow = 40 + (cell.defense || 0) * 14;
            if (a.power >= reqPow && Math.random() < 0.65) {
              const myNat = DATA.nations.find(n => n.id === a.nationId);
              k.emit('world:setOwner', { x: cell.x, y: cell.y, owner: a.nationId, religionId: myNat?.religionId });
              a.bonusPower += 6;
              a.money += 180;
              a.bubble = '🏴制圧!';
              a.activity = '🔥戦場';
              k.emit('news:push', { text: `🏴【戦功】${a.name}が${myNat?.short}の先鋒として敵領土を制圧！`, type: 'war' });
              if (a.power >= 65 && a.jobId !== 'hero') a.jobId = 'knight';
              return;
            }
          }
        }

        // 3. NPCとの遭遇
        const met = npcs.find(n => n.x === a.x && n.y === a.y);
        if (met) {
          if (met.role === 'genius' || met.role === 'smith') {
            a.bonusPower += 10;
            a.bubble = `💬${met.name.slice(0, 4)}`;
            a.activity = '💬師事';
            return;
          }
          if (met.role === 'merchant') {
            a.money += 120;
            a.bubble = '💰行商';
            a.activity = '💰交易';
            return;
          }
          if (met.role === 'bandit' && a.nationId !== 'bandit') {
            if (a.power >= met.power * 0.7) {
              a.money += 160;
              a.bubble = '⚔️撃退';
            } else {
              a.money = Math.max(0, a.money - 80);
              a.bubble = '💸追剥';
            }
            a.activity = '⚔️戦闘';
            return;
          }
        }

        // 4. 施設・パーツイベント
        const ov = cell.overlay;
        if (ov === 'dungeon') {
          if (a.power * (0.8 + Math.random() * 0.45) >= 52) {
            a.bonusPower += 7;
            a.money += 180;
            a.bubble = '🕳️踏破!';
          } else {
            a.lifespan -= 1;
            a.bubble = '💥撤退';
          }
          a.activity = '🕳️迷宮';
          return;
        }
        if (ov === 'guild_adv') {
          a.bonusPower += 5;
          a.money += 110;
          a.bubble = '📜依頼';
          a.activity = '📜ギルド';
          return;
        }
        if (ov === 'guild_merch') {
          a.money += 160;
          a.bubble = '💰商談';
          a.activity = '💰交易';
          return;
        }
        if (ov === 'temple_sun' || ov === 'shrine_spirit' || ov === 'cult_altar') {
          k.emit('religion:visitSite', { actor: a, overlay: ov });
          return;
        }
        if (ov === 'bandit_camp' || a.stance === 'outlaw') {
          if (a.nationId !== 'bandit' && a.age >= 15 && Math.random() < (a.stance === 'outlaw' ? 0.55 : 0.18)) {
            a.nationId = 'bandit';
            a.jobId = 'bandit';
            a.bubble = '🏴‍☠️山賊';
            a.activity = '🏴‍☠️山賊';
            k.emit('news:push', { text: `🏴‍☠️${a.name}が国を捨て山賊団へ加入した！`, type: 'war' });
            return;
          }
          if (a.nationId === 'bandit') {
            a.money += 140;
            a.bubble = '🏴‍☠️略奪';
            a.activity = '🏴‍☠️略奪';
            return;
          }
        }

        // 配置パーツ（薬草茂み・畑）によるミニ日常イベント
        const objs = cell.objects || [];
        if (objs.some(o => o.id === 'bush') && Math.random() < 0.35) {
          a.money += 45;
          a.bubble = '🌿薬草採取';
          a.activity = '🌿採取';
          return;
        }
        if (objs.some(o => o.id === 'field') && Math.random() < 0.35) {
          a.money += 50;
          a.bubble = '🌾収穫手伝';
          a.activity = '🌾農作業';
          return;
        }

        if (!a.nationId && cell.owner && a.stance !== 'outlaw' && Math.random() < 0.3) {
          a.nationId = cell.owner;
          const nat = DATA.nations.find(n => n.id === cell.owner);
          a.bubble = '🏳️仕官';
          k.emit('news:push', { text: `🏳️【仕官】${a.name}が${nat?.short}に所属！国の戦力が上昇。`, type: 'major' });
        }
      }

      k.on('world:generated', () => initRoster());

      k.on('roster:select', ({ index }) => {
        if (index < 0 || index >= actors.length) return;
        selectedIndex = index;
        k.emit('roster:updated', { actors, selectedIndex });
      });

      k.on('roster:rerollSelected', () => {
        const a = createActor(selectedIndex);
        calcPower(a);
        actors[selectedIndex] = a;
        k.emit('roster:updated', { actors, selectedIndex });
        k.emit('news:push', { text: `✨枠${selectedIndex + 1}に新たな転生者「${a.name}」が降臨！`, type: 'major' });
      });

      k.on('roster:setStance', ({ stanceId }) => {
        const a = actors[selectedIndex];
        if (!a || !a.alive) return;
        a.stance = stanceId;
        const st = DATA.stances.find(s => s.id === stanceId);
        a.bubble = st ? st.name.split(' ')[0] : '🧭';
        k.emit('roster:updated', { actors, selectedIndex });
        k.emit('ui:toast', { message: `方針を「${st?.name}」に変更` });
      });

      k.on('roster:setDestination', ({ x, y }) => {
        const a = actors[selectedIndex];
        if (!a || !a.alive) return;
        const wReq = {};
        k.emit('world:query', wReq);
        const dest = wReq.result?.cells[y * wReq.result.width + x];
        if (dest && !canWalk(dest)) {
          const info = window.TERRAIN_META?.PASS_INFO?.[dest.passable];
          k.emit('ui:toast', { message: `そこは「${info ? info.label : '通行不可'}」です` });
          return;
        }
        a.targetX = x;
        a.targetY = y;
        a.stayTicks = 0;
        a.bubble = '📍出発';
        a.activity = '🚶旅路';
        k.emit('roster:updated', { actors, selectedIndex });
      });

      k.on('roster:applyMiracle', ({ miracleId, vfx, icon }) => {
        const a = actors[selectedIndex];
        if (!a) return;

        k.emit('god:vfx', { x: a.x, y: a.y, vfx, icon });

        if (!a.alive && miracleId !== 'spark_war' && miracleId !== 'peace_bell' && miracleId !== 'summon_dragon') {
          k.emit('ui:toast', { message: 'この転生者はすでに永眠しています' });
          return;
        }

        if (miracleId === 'revelation') {
          a.bonusPower += 25;
          a.jobId = a.power >= 85 ? 'hero' : 'knight';
          a.bubble = '⚡天啓!';
          a.activity = '⚡覚醒';
          k.emit('news:push', { text: `⚡【神の天啓】${a.name}に雷が落ち戦力が激増！`, type: 'god' });
        } else if (miracleId === 'divine_gear') {
          a.weapon = { id: 'divine', name: '神の聖剣', icon: '✨🗡️', power: 95 };
          a.bubble = '✨神器!';
          a.activity = '🗡️神器';
          k.emit('news:push', { text: `🗡️【神器授与】${a.name}に伝説の神器が授けられた！`, type: 'god' });
        } else if (miracleId === 'gold_rain') {
          a.money += 600;
          a.bubble = '💰+600G!';
          a.activity = '💰黄金';
          k.emit('news:push', { text: `💰【金貨の雨】${a.name}の頭上に金貨が降り注いだ！`, type: 'god' });
        } else if (miracleId === 'life_gift') {
          a.lifespan += 20;
          a.bubble = '💚+20年';
          a.activity = '💚祝福';
          k.emit('news:push', { text: `💚【生命の祝福】${a.name}の寿命が20年延びた！`, type: 'god' });
        } else if (miracleId === 'spark_war') {
          k.emit('god:sparkWar', { nationId: a.nationId });
        } else if (miracleId === 'peace_bell') {
          k.emit('god:peace');
        } else if (miracleId === 'summon_dragon') {
          k.emit('god:summonDragon', { x: clamp(a.x + 1, 1, 18), y: clamp(a.y, 1, 12) });
        } else if (miracleId === 'fate_meet') {
          k.emit('npc:summonNear', { x: a.x, y: a.y });
          a.bonusPower += 14;
          a.bubble = '🌟邂逅!';
          a.activity = '🤝邂逅';
          k.emit('news:push', { text: `🤝【運命の邂逅】${a.name}の前に伝説の天才NPCが現れた！`, type: 'god' });
        }

        calcPower(a);
        k.emit('roster:updated', { actors, selectedIndex });
      });

      k.on('idle:step', () => {
        const wReq = {};
        k.emit('world:query', wReq);
        const world = wReq.result;
        if (!world || !actors.length) return;

        const natReq = {};
        k.emit('nation:query', natReq);
        const nationState = natReq.result;

        const npcReq = {};
        k.emit('npc:query', npcReq);
        const npcs = npcReq.result || [];

        for (const a of actors) {
          if (!a.alive) continue;
          a.age += 1;
          a.bubble = '';

          if (a.age >= a.lifespan) {
            a.alive = false;
            a.bubble = '💀';
            a.activity = '💀永眠';
            k.emit('news:push', { text: `💀${a.name}は${a.age}歳で永眠した。`, type: 'major' });
            continue;
          }

          stepMove(a, world, nationState);
          if (!a.bubble) {
            processInteractions(a, world, nationState, npcs);
          }
          calcPower(a);
        }

        k.emit('roster:updated', { actors, selectedIndex });
      });

      k.on('roster:query', (req) => {
        req.result = { actors, selectedIndex, selected: actors[selectedIndex] || null };
      });

      k.on('save:collect', ({ data }) => {
        data.roster = { actors, selectedIndex };
      });

      k.on('save:restore', ({ data }) => {
        if (data.roster && Array.isArray(data.roster.actors) && data.roster.actors.length) {
          actors = data.roster.actors;
          selectedIndex = clamp(data.roster.selectedIndex || 0, 0, actors.length - 1);
          k.emit('roster:updated', { actors, selectedIndex });
        } else {
          initRoster();
        }
      });
    }
  });
})();

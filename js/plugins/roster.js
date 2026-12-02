(() => {
  'use strict';

  const DATA = window.GAME_DATA;
  const { pick, randInt, clamp } = window.GAME_UTIL;
  const ROSTER_SIZE = 4;

  kernel.register('roster', {
    init(k) {
      let actors = [];
      let selectedIndex = 0;

      function rollCheat() {
        const r = Math.random();
        const rarity = r < 0.08 ? 'UR' : r < 0.25 ? 'SR' : r < 0.58 ? 'R' : 'N';
        const pool = DATA.cheats.filter(c => c.rarity === rarity);
        return pick(pool.length ? pool : DATA.cheats);
      }

      function createActor(slotIndex) {
        const wReq = {};
        k.emit('world:query', wReq);
        const world = wReq.result;

        const nation = Math.random() < 0.82 ? pick(DATA.nations) : null;
        const race = pick(DATA.races);
        const job = pick(DATA.jobs.filter(j => j.starter));
        const cheat = rollCheat();
        const charaList = window.CHARA_LIST || [{ id: 'A', name: 'スタンダード' }];
        const chara = pick(charaList);

        let wx = 2, wy = 2;
        if (world && world.cells.length) {
          const candidates = nation
            ? world.cells.filter(c => c.owner === nation.id)
            : world.cells.filter(c => c.base !== 'sea');
          const startCell = pick(candidates.length ? candidates : world.cells.filter(c => c.base !== 'sea'));
          wx = startCell.x;
          wy = startCell.y;
        }

        const baseLife = randInt(race.lifespan[0], race.lifespan[1]);
        const lifespan = Math.max(28, baseLife + (cheat.lifeMod || 0));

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
          faithLevel: 5,
          guild: 'none', // none | adv | merch | bandit
          guildRank: 'F',
          guildPts: 0,
          stance: 'free',
          age: 0,
          lifespan,
          alive: true,
          money: 60,
          bonusPower: 0,
          power: 10,
          wx, wy,
          lx: randInt(1, 4),
          ly: randInt(1, 3),
          targetWx: null,
          targetWy: null,
          bubble: '✨転生!'
        };
      }

      function calcPower(a) {
        const race = DATA.races.find(r => r.id === a.raceId);
        const job = DATA.jobs.find(j => j.id === a.jobId);
        const cheat = DATA.cheats.find(c => c.id === a.cheatId);
        const ageMod = a.age < 14 ? 0.5 : a.age >= 60 ? 0.78 : 1.0;
        const base = (job?.basePower || 10) * (race?.powerMod || 1) * (cheat?.powerMod || 1);
        a.power = Math.max(5, Math.round((base + a.bonusPower + a.guildPts * 0.25) * ageMod));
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
        k.emit('news:push', { text: `4名の転生者が異世界の各国へ降り立った！タブで切り替えて観察できます。`, type: 'major' });
      }

      function moveActor(a, world) {
        // 目的地がある場合はそちらへ向かう
        if (a.targetWx !== null && (a.wx !== a.targetWx || a.wy !== a.targetWy)) {
          const dx = Math.sign(a.targetWx - a.wx);
          const dy = Math.sign(a.targetWy - a.wy);
          const candX = a.wx + dx, candY = a.wy + dy;
          if (candX >= 0 && candX < world.width && candY >= 0 && candY < world.height) {
            const dest = world.cells[candY * world.width + candX];
            if (dest && dest.base !== 'sea') {
              a.wx = candX;
              a.wy = candY;
              a.lx = randInt(1, world.localW - 2);
              a.ly = randInt(1, world.localH - 2);
              if (a.wx === a.targetWx && a.wy === a.targetWy) {
                a.targetWx = null;
                a.targetWy = null;
                a.bubble = '📍到着';
              }
              return;
            }
          }
          a.targetWx = null;
          a.targetWy = null;
        }

        // 普段は区画内を歩き回り、端に着いたら隣接ワールド区画へ移動
        const [dlx, dly] = pick([[1,0],[-1,0],[0,1],[0,-1]]);
        const nlx = a.lx + dlx;
        const nly = a.ly + dly;

        if (nlx >= 0 && nlx < world.localW && nly >= 0 && nly < world.localH) {
          a.lx = nlx;
          a.ly = nly;
        } else {
          const dirs = [[1,0],[-1,0],[0,1],[0,-1]].filter(([dx, dy]) => {
            const x = a.wx + dx, y = a.wy + dy;
            if (x < 0 || x >= world.width || y < 0 || y >= world.height) return false;
            return world.cells[y * world.width + x].base !== 'sea';
          });
          if (dirs.length) {
            const [dx, dy] = pick(dirs);
            a.wx += dx;
            a.wy += dy;
            a.lx = dx > 0 ? 0 : dx < 0 ? world.localW - 1 : clamp(a.lx, 0, world.localW - 1);
            a.ly = dy > 0 ? 0 : dy < 0 ? world.localH - 1 : clamp(a.ly, 0, world.localH - 1);
          }
        }
      }

      function processTileAction(a, world, npcs) {
        const cell = world.cells[a.wy * world.width + a.wx];
        const lReq = { wx: a.wx, wy: a.wy };
        k.emit('world:queryLocal', lReq);
        const localTile = lReq.result?.tiles[a.ly * world.localW + a.lx];
        const ov = (localTile && localTile.overlay) || cell.overlay;

        // 収入計算
        const job = DATA.jobs.find(j => j.id === a.jobId);
        const cheat = DATA.cheats.find(c => c.id === a.cheatId);
        const baseTile = (window.TERRAIN_TILES?.base || []).find(t => t.id === cell.base);
        const earned = Math.round((job?.baseIncome || 30) * (cheat?.incomeMod || 1) * (baseTile?.incomeMod || 1) * (a.age < 14 ? 0.3 : 1));
        a.money += earned;

        // 1. 同一区画のNPCとの遭遇
        const metNpc = npcs.find(n => n.wx === a.wx && n.wy === a.wy);
        if (metNpc && Math.random() < 0.45) {
          if (metNpc.role === 'genius') {
            a.bonusPower += 12;
            a.bubble = `💬${metNpc.name}`;
            k.emit('news:push', { text: `【邂逅】${a.name}は${metNpc.name}から指導を受け戦力が向上！`, type: 'major' });
            return;
          } else if (metNpc.role === 'bandit' && a.guild !== 'bandit') {
            if (a.power >= metNpc.power * 0.7) {
              a.money += 180;
              a.bonusPower += 6;
              a.bubble = '⚔️山賊撃退';
            } else {
              a.money = Math.max(0, a.money - 90);
              a.bubble = '💸追剥被害';
            }
            return;
          } else if (metNpc.role === 'demon') {
            if (a.power >= metNpc.power * 0.85) {
              a.money += 800;
              a.bonusPower += 25;
              a.bubble = '🏆将校撃破!';
              k.emit('news:push', { text: `【武勲】${a.name}が${metNpc.name}を撃退した！`, type: 'war' });
            } else {
              a.lifespan -= 2;
              a.bubble = '🔥激戦撤退';
            }
            return;
          }
        }

        // 2. 山賊落ち（無法者方針 or アジト滞在）
        if ((a.stance === 'outlaw' || ov === 'bandit_camp') && a.age >= 15) {
          if (a.guild !== 'bandit' && Math.random() < (a.stance === 'outlaw' ? 0.5 : 0.2)) {
            a.nationId = 'bandit';
            a.guild = 'bandit';
            a.jobId = 'bandit';
            a.bubble = '🏴‍☠️山賊落ち';
            k.emit('news:push', { text: `【無法者】${a.name}は国を捨て、山賊団の一員となった！`, type: 'war' });
            return;
          }
          if (a.guild === 'bandit') {
            a.money += 140;
            a.bonusPower += 3;
            a.bubble = '🏴‍☠️略奪+140G';
            return;
          }
        }

        // 3. 施設イベント
        if (ov === 'guild_adv' && a.age >= 14) {
          if (a.guild === 'none') a.guild = 'adv';
          a.guildPts += 14;
          a.bonusPower += 4;
          a.money += 90;
          a.guildRank = a.guildPts >= 220 ? 'S' : a.guildPts >= 140 ? 'A' : a.guildPts >= 90 ? 'B' : a.guildPts >= 50 ? 'C' : a.guildPts >= 20 ? 'D' : 'E';
          a.bubble = `📜依頼(${a.guildRank})`;
          return;
        }
        if (ov === 'guild_merch' && a.age >= 14) {
          if (a.guild === 'none') a.guild = 'merch';
          a.money += 150;
          a.bubble = '💰交易+150G';
          return;
        }
        if (ov === 'temple_sun' || ov === 'shrine_spirit' || ov === 'cult_altar') {
          k.emit('religion:visitSite', { actor: a, overlay: ov, age: a.age });
          return;
        }
        if (ov === 'dungeon' || ov === 'demon_gate') {
          const enemyPow = ov === 'demon_gate' ? 180 : 55;
          if (a.power * (0.8 + Math.random() * 0.4) >= enemyPow) {
            a.bonusPower += ov === 'demon_gate' ? 14 : 6;
            a.money += ov === 'demon_gate' ? 400 : 130;
            a.bubble = '⚔️踏破勝利!';
          } else {
            a.lifespan -= 1;
            a.bubble = '💥深手撤退';
          }
          return;
        }
        if (ov === 'fortress' && a.nationId && a.nationId !== 'bandit') {
          a.bonusPower += 5;
          a.bubble = '🛡️国境防衛';
          if (a.age >= 18 && a.power >= 55 && a.jobId !== 'knight' && a.jobId !== 'hero' && Math.random() < 0.25) {
            a.jobId = 'knight';
            a.bubble = '👑騎士叙任!';
            k.emit('news:push', { text: `【叙任】${a.name}が国境防衛の功績で【騎士】へ昇格！`, type: 'major' });
          }
          return;
        }
        if (ov === 'capital' || ov === 'town' || ov === 'village') {
          // 無所属ならその国へ帰属するチャンス
          if (!a.nationId && cell.owner && a.stance !== 'outlaw' && Math.random() < 0.35) {
            a.nationId = cell.owner;
            const n = DATA.nations.find(x => x.id === cell.owner);
            a.bubble = `🏳️${n ? n.name.slice(0, 4) : '入国'}`;
            return;
          }
          a.bubble = Math.random() < 0.5 ? `💰+${earned}G` : '🍺酒場休憩';
          return;
        }

        // 通常移動時
        if (Math.random() < 0.3) {
          a.bonusPower += 2;
          a.bubble = '⚔️魔物狩り';
        }
      }

      k.on('world:generate', () => initRoster());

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
        k.emit('news:push', { text: `【転生】枠${selectedIndex + 1}に新たな転生者「${a.name}」が誕生！`, type: 'major' });
      });

      k.on('roster:setStance', ({ stanceId }) => {
        const a = actors[selectedIndex];
        if (!a || !a.alive) return;
        a.stance = stanceId;
        const st = DATA.stances.find(s => s.id === stanceId);
        a.bubble = `🧭${st ? st.name : ''}`;
        k.emit('roster:updated', { actors, selectedIndex });
        k.emit('ui:toast', { message: `${a.name}の方針を「${st?.name}」に変更` });
      });

      k.on('roster:setDestination', ({ wx, wy }) => {
        const a = actors[selectedIndex];
        if (!a || !a.alive) return;
        a.targetWx = wx;
        a.targetWy = wy;
        a.bubble = '📍出発!';
        k.emit('roster:updated', { actors, selectedIndex });
        k.emit('ui:toast', { message: `${a.name}の目的地を (${wx},${wy}) に設定` });
      });

      k.on('roster:applyMiracle', ({ miracleId }) => {
        const a = actors[selectedIndex];
        if (!a || !a.alive) return;

        if (miracleId === 'revelation') {
          a.bonusPower += 20;
          a.jobId = a.power >= 80 ? 'hero' : 'knight';
          a.bubble = '⚡天啓覚醒!';
          k.emit('news:push', { text: `【神の奇跡】${a.name}に天啓が下り、戦力が飛躍した！`, type: 'god' });
        } else if (miracleId === 'life_gift') {
          a.lifespan += 20;
          a.bubble = '💚寿命+20';
          k.emit('news:push', { text: `【神の奇跡】${a.name}に生命の祝福が授けられた！`, type: 'god' });
        } else if (miracleId === 'gold_rain') {
          a.money += 500;
          a.bubble = '✨+500G!';
          k.emit('news:push', { text: `【神の奇跡】${a.name}の頭上に祝福の金貨(+500G)が降った！`, type: 'god' });
        } else if (miracleId === 'peace_bell') {
          actors.forEach(x => { if (x.alive) { x.faithLevel = Math.min(100, x.faithLevel + 15); x.bubble = '🔔平和'; } });
          k.emit('god:peace');
        }
        calcPower(a);
        k.emit('roster:updated', { actors, selectedIndex });
      });

      k.on('idle:step', () => {
        const wReq = {};
        k.emit('world:query', wReq);
        const world = wReq.result;
        if (!world || !actors.length) return;

        const nReq = {};
        k.emit('npc:query', nReq);
        const npcs = nReq.result || [];

        for (const a of actors) {
          if (!a.alive) continue;
          a.age += 1;
          a.bubble = '';

          if (a.age >= a.lifespan) {
            a.alive = false;
            a.bubble = '💀永眠';
            k.emit('news:push', { text: `【永眠】${a.name}は${a.age}歳で波乱の生涯を閉じた。（「選択枠転生」で次世代へ）`, type: 'major' });
            continue;
          }

          moveActor(a, world);
          processTileAction(a, world, npcs);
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

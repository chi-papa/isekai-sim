(() => {
  'use strict';

  const DATA = window.GAME_DATA;
  const { pick } = window.GAME_UTIL;

  kernel.register('nation', {
    init(k) {
      let relations = {};
      let year = 1;
      let warFlares = []; // { x, y, ttl }
      let dragon = { alive: true, x: 16, y: 2, power: 190, bubble: '🔥' };

      const relKey = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);

      // 各国の領土面積・基礎戦力・転生者戦力ボーナスを集計
      function computeStats(world, actors) {
        const landTotal = Math.max(1, world.cells.filter(c => c.base !== 'sea').length);
        const stats = {};

        for (const n of DATA.nations) {
          const area = world.cells.filter(c => c.owner === n.id).length;
          const members = actors.filter(a => a.alive && a.nationId === n.id);
          // 転生者が加わるとその戦力×1.8倍が国家勢力に直結する！
          const reincPower = Math.round(members.reduce((sum, a) => sum + a.power * 1.8, 0));
          const basePower = area * 7 + 15;
          stats[n.id] = {
            id: n.id,
            name: n.name,
            color: n.color,
            area,
            sharePct: Math.round((area / landTotal) * 100),
            basePower,
            reincPower,
            reincCount: members.length,
            totalPower: basePower + reincPower
          };
        }
        return stats;
      }

      function emitState() {
        const wReq = {};
        k.emit('world:query', wReq);
        const world = wReq.result;
        if (!world || !world.cells.length) return;

        const rReq = {};
        k.emit('roster:query', rReq);
        const actors = rReq.result ? rReq.result.actors : [];

        const stats = computeStats(world, actors);
        k.emit('nation:updated', {
          year,
          relations: { ...relations },
          stats,
          warFlares: [...warFlares],
          dragon: { ...dragon }
        });
      }

      function resetAll() {
        relations = {};
        year = 1;
        warFlares = [];
        dragon = { alive: true, x: 16, y: 2, power: 190, bubble: '🔥' };
        const ids = DATA.nations.map(n => n.id);
        for (let i = 0; i < ids.length; i++) {
          for (let j = i + 1; j < ids.length; j++) {
            relations[relKey(ids[i], ids[j])] = 'neutral';
          }
        }
        relations[relKey('astria', 'venetia')] = 'ally';
        relations[relKey('galdo', 'arcana')] = 'war';
        emitState();
      }

      k.on('world:generated', () => resetAll());
      k.on('roster:updated', () => emitState());

      // 神の介入：戦争勃発
      k.on('god:sparkWar', ({ nationId }) => {
        const a = DATA.nations.find(n => n.id === nationId) || pick(DATA.nations);
        const b = pick(DATA.nations.filter(n => n.id !== a.id));
        relations[relKey(a.id, b.id)] = 'war';
        k.emit('news:push', { text: `🔥【神の戦火】${a.short}と${b.short}が大戦争に突入！`, type: 'war' });
        emitState();
      });

      // 神の介入：停戦の鐘
      k.on('god:peace', () => {
        for (const key of Object.keys(relations)) {
          if (relations[key] === 'war') relations[key] = 'neutral';
        }
        warFlares = [];
        k.emit('news:push', { text: '🕊️【停戦の鐘】世界の戦争がすべて鎮まった。', type: 'god' });
        emitState();
      });

      // 神の介入：古龍降臨
      k.on('god:summonDragon', ({ x, y }) => {
        dragon = { alive: true, x, y, power: 200, bubble: '🔥咆哮' };
        k.emit('news:push', { text: `🐉【古龍降臨】荒ぶる古龍がマップ(${x},${y})に現れた！`, type: 'war' });
        emitState();
      });

      k.on('dragon:slain', ({ slayerName }) => {
        dragon.alive = false;
        k.emit('news:push', { text: `🏆【古龍討伐】${slayerName}が暴れる古龍を討ち取った！！`, type: 'major' });
        emitState();
      });

      k.on('idle:step', () => {
        year += 1;

        const wReq = {};
        k.emit('world:query', wReq);
        const world = wReq.result;
        if (!world || !world.cells.length) return;

        const rReq = {};
        k.emit('roster:query', rReq);
        const actors = rReq.result ? rReq.result.actors : [];
        const stats = computeStats(world, actors);

        // 戦火エフェクトの寿命減衰
        warFlares = warFlares.map(f => ({ ...f, ttl: f.ttl - 1 })).filter(f => f.ttl > 0);

        // 1. 古龍の徘徊（倒されても数十年後に北の山から復活）
        if (dragon.alive) {
          const dirs = [[1,0],[-1,0],[0,1],[0,-1]].filter(([dx, dy]) => {
            const nx = dragon.x + dx, ny = dragon.y + dy;
            return nx >= 1 && nx < world.width - 1 && ny >= 1 && ny < world.height - 1;
          });
          if (dirs.length) {
            const [dx, dy] = pick(dirs);
            dragon.x += dx;
            dragon.y += dy;
            dragon.bubble = Math.random() < 0.4 ? '🔥' : '';
          }
        } else if (Math.random() < 0.04) {
          dragon = { alive: true, x: 17, y: 1, power: 210, bubble: '🔥復活' };
          k.emit('news:push', { text: '🐉【異変】北の山脈に新たな古龍が現れた！', type: 'war' });
        }

        // 2. 外交変動（同盟・戦争・講和）
        if (Math.random() < 0.16) {
          const a = pick(DATA.nations);
          const b = pick(DATA.nations.filter(n => n.id !== a.id));
          const key = relKey(a.id, b.id);
          const cur = relations[key] || 'neutral';

          if (cur === 'neutral') {
            if (Math.random() < 0.55) {
              relations[key] = 'war';
              k.emit('news:push', { text: `🔥【開戦】${a.short}と${b.short}が領土を巡り開戦！`, type: 'war' });
            } else {
              relations[key] = 'ally';
              k.emit('news:push', { text: `🤝【同盟】${a.short}と${b.short}が同盟を締結。`, type: 'major' });
            }
          } else if (cur === 'war' && Math.random() < 0.28) {
            relations[key] = 'neutral';
            k.emit('news:push', { text: `🕊️【講和】${a.short}と${b.short}が停戦した。`, type: 'normal' });
          } else if (cur === 'ally' && Math.random() < 0.18) {
            relations[key] = 'neutral';
          }
        }

        // 3. 領土拡大＆戦争による国境線の押し合い（転生者パワーが強い国ほど勝ちやすい！）
        for (let attempt = 0; attempt < 2; attempt++) {
          if (Math.random() > 0.65) continue;
          const attacker = pick(DATA.nations);
          const atkStat = stats[attacker.id];
          const ownCells = world.cells.filter(c => c.owner === attacker.id);
          if (!ownCells.length) continue;

          const borderTargets = [];
          for (const c of ownCells) {
            for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
              const nx = c.x + dx, ny = c.y + dy;
              if (nx < 0 || nx >= world.width || ny < 0 || ny >= world.height) continue;
              const nb = world.cells[ny * world.width + nx];
              if (nb.base === 'sea' || nb.overlay === 'demon_gate' || nb.owner === attacker.id) continue;

              if (!nb.owner) {
                borderTargets.push({ cell: nb, mode: 'expand' });
              } else if (relations[relKey(attacker.id, nb.owner)] === 'war' && nb.overlay !== 'capital') {
                borderTargets.push({ cell: nb, mode: 'invade', defenderId: nb.owner });
              }
            }
          }

          if (!borderTargets.length) continue;
          const pickTarget = pick(borderTargets);

          if (pickTarget.mode === 'expand') {
            k.emit('world:setOwner', {
              x: pickTarget.cell.x,
              y: pickTarget.cell.y,
              owner: attacker.id,
              religionId: attacker.religionId
            });
          } else {
            const defStat = stats[pickTarget.defenderId];
            // 戦力比較（転生者の戦力ボーナスが直接勝敗を左右する）
            const atkRoll = atkStat.totalPower * (0.75 + Math.random() * 0.5);
            const defRoll = defStat.totalPower * (0.75 + Math.random() * 0.5);
            warFlares.push({ x: pickTarget.cell.x, y: pickTarget.cell.y, ttl: 3 });

            if (atkRoll > defRoll) {
              k.emit('world:setOwner', {
                x: pickTarget.cell.x,
                y: pickTarget.cell.y,
                owner: attacker.id,
                religionId: attacker.religionId
              });
              k.emit('news:push', {
                text: `⚔️【領土奪取】${attacker.short}が${defStat.name.slice(0, 5)}の領土を制圧！（面積${atkStat.area + 1}）`,
                type: 'war'
              });
            }
          }
        }

        emitState();
      });

      k.on('nation:query', (req) => {
        const wReq = {};
        k.emit('world:query', wReq);
        const rReq = {};
        k.emit('roster:query', rReq);
        const stats = wReq.result ? computeStats(wReq.result, rReq.result?.actors || []) : {};
        req.result = { year, relations: { ...relations }, stats, warFlares, dragon: { ...dragon } };
      });

      k.on('save:collect', ({ data }) => {
        data.nation = { year, relations, dragon };
      });

      k.on('save:restore', ({ data }) => {
        if (data.nation) {
          year = data.nation.year || 1;
          relations = data.nation.relations || {};
          dragon = data.nation.dragon || dragon;
          emitState();
        } else {
          resetAll();
        }
      });
    }
  });
})();

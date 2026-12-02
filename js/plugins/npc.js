(() => {
  'use strict';

  const DATA = window.GAME_DATA;
  const { pick } = window.GAME_UTIL;

  kernel.register('npc', {
    init(k) {
      let npcs = [];

      function spawnAll() {
        const wReq = {};
        k.emit('world:query', wReq);
        const world = wReq.result;
        if (!world || !world.cells.length) return;

        const land = world.cells.filter(c => c.base !== 'sea');
        npcs = DATA.npcs.map(tpl => {
          const cell = pick(land);
          return { ...tpl, x: cell.x, y: cell.y, curBubble: '' };
        });
        k.emit('npc:updated', { npcs });
      }

      k.on('world:generated', () => spawnAll());

      // 神の介入：運命の邂逅（天才NPCを選択キャラの隣へ呼ぶ）
      k.on('npc:summonNear', ({ x, y }) => {
        const genius = pick(npcs.filter(n => n.role === 'genius' || n.role === 'smith' || n.role === 'merchant'));
        if (!genius) return;
        genius.x = x;
        genius.y = y;
        genius.curBubble = '🌟邂逅';
        k.emit('npc:updated', { npcs });
      });

      k.on('idle:step', () => {
        const wReq = {};
        k.emit('world:query', wReq);
        const world = wReq.result;
        if (!world || !npcs.length) return;

        for (const n of npcs) {
          n.curBubble = '';
          if (Math.random() < 0.6) {
            const dirs = [[1,0],[-1,0],[0,1],[0,-1]].filter(([dx, dy]) => {
              const nx = n.x + dx, ny = n.y + dy;
              if (nx < 0 || nx >= world.width || ny < 0 || ny >= world.height) return false;
              return world.cells[ny * world.width + nx].base !== 'sea';
            });
            if (dirs.length) {
              const [dx, dy] = pick(dirs);
              n.x += dx;
              n.y += dy;
            }
          }
          if (Math.random() < 0.2) n.curBubble = n.bubble;
        }
        k.emit('npc:updated', { npcs });
      });

      k.on('npc:query', (req) => { req.result = npcs; });
      k.on('save:collect', ({ data }) => { data.npcs = npcs; });
      k.on('save:restore', ({ data }) => {
        if (Array.isArray(data.npcs) && data.npcs.length) {
          npcs = data.npcs;
          k.emit('npc:updated', { npcs });
        } else {
          spawnAll();
        }
      });
    }
  });
})();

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
          return {
            ...tpl,
            wx: cell.x,
            wy: cell.y,
            lx: Math.floor(Math.random() * world.localW),
            ly: Math.floor(Math.random() * world.localH),
            curBubble: ''
          };
        });
        k.emit('npc:updated', { npcs });
      }

      k.on('world:generate', () => spawnAll());

      k.on('idle:step', () => {
        const wReq = {};
        k.emit('world:query', wReq);
        const world = wReq.result;
        if (!world || !npcs.length) return;

        for (const n of npcs) {
          n.curBubble = '';
          // ローカル座標移動
          const [dlx, dly] = pick([[1,0],[-1,0],[0,1],[0,-1],[0,0]]);
          const nlx = n.lx + dlx;
          const nly = n.ly + dly;

          if (nlx >= 0 && nlx < world.localW && nly >= 0 && nly < world.localH) {
            n.lx = nlx;
            n.ly = nly;
          } else if (Math.random() < 0.45) {
            // 隣接ワールド区画へ移動
            const dirs = [[1,0],[-1,0],[0,1],[0,-1]].filter(([dx, dy]) => {
              const x = n.wx + dx, y = n.wy + dy;
              if (x < 0 || x >= world.width || y < 0 || y >= world.height) return false;
              return world.cells[y * world.width + x].base !== 'sea';
            });
            if (dirs.length) {
              const [dx, dy] = pick(dirs);
              n.wx += dx;
              n.wy += dy;
              n.lx = dx > 0 ? 0 : dx < 0 ? world.localW - 1 : n.lx;
              n.ly = dy > 0 ? 0 : dy < 0 ? world.localH - 1 : n.ly;
            }
          }

          if (Math.random() < 0.16) {
            n.curBubble = n.bubble;
          }
        }
        k.emit('npc:updated', { npcs });
      });

      k.on('npc:query', (req) => {
        req.result = npcs;
      });

      k.on('save:collect', ({ data }) => {
        data.npcs = npcs;
      });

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

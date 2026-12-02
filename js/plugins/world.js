(() => {
  'use strict';

  const DATA = window.GAME_DATA;
  const { pick } = window.GAME_UTIL;

  const WORLD_W = 20;
  const WORLD_H = 14;

  kernel.register('world', {
    init(k) {
      let cells = [];
      const idxOf = (x, y) => y * WORLD_W + x;
      const inBounds = (x, y) => x >= 0 && x < WORLD_W && y >= 0 && y < WORLD_H;

      function generateWorld() {
        cells = [];
        for (let y = 0; y < WORLD_H; y++) {
          for (let x = 0; x < WORLD_W; x++) {
            let base = 'plain';
            const edge = x === 0 || x === WORLD_W - 1 || y === WORLD_H - 1;
            const nearEdge = x === 1 || x === WORLD_W - 2 || y === WORLD_H - 2;

            if (edge && Math.random() < 0.78) base = 'sea';
            else if (nearEdge && Math.random() < 0.25) base = 'sea';
            else if (y <= 1) base = Math.random() < 0.65 ? 'snow' : 'mountain';
            else if (y >= WORLD_H - 3 && x >= 7 && x <= 13) base = Math.random() < 0.72 ? 'desert' : 'oasis';
            else if ((x === 9 || x === 10) && y >= 2 && y <= 10 && (x === 9 ? y % 2 === 0 : y % 2 === 1)) base = 'river';
            else {
              const r = Math.random();
              if (r < 0.28) base = 'forest';
              else if (r < 0.45) base = 'hills';
              else if (r < 0.56) base = 'mountain';
              else if (r < 0.64) base = 'wasteland';
              else if (r < 0.69) base = 'sacred_land';
              else base = 'plain';
            }

            cells.push({ x, y, base, overlay: null, owner: null, religionId: null });
          }
        }

        // 海に接する平地を海岸に
        for (const c of cells) {
          if (c.base === 'sea') continue;
          const adjSea = [[1,0],[-1,0],[0,1],[0,-1]].some(([dx, dy]) => {
            const nx = c.x + dx, ny = c.y + dy;
            return inBounds(nx, ny) && cells[idxOf(nx, ny)].base === 'sea';
          });
          if (adjSea && c.base === 'plain' && Math.random() < 0.65) c.base = 'coast';
        }

        // 5国家の王都と初期領土（国ごとに初期面積を少し変えてドラマを生む）
        const initRadii = [2, 2, 2, 2, 2];
        DATA.nations.forEach((n, ni) => {
          const [hx, hy] = n.homePos;
          const home = cells[idxOf(hx, hy)];
          home.base = 'plain';
          home.overlay = 'capital';
          home.owner = n.id;
          home.religionId = n.religionId;

          const rad = initRadii[ni] || 2;
          for (let dy = -rad; dy <= rad; dy++) {
            for (let dx = -rad; dx <= rad; dx++) {
              if (Math.abs(dx) + Math.abs(dy) > rad + 1) continue;
              const nx = hx + dx, ny = hy + dy;
              if (!inBounds(nx, ny)) continue;
              const t = cells[idxOf(nx, ny)];
              if (t.base !== 'sea' && !t.owner) {
                t.owner = n.id;
                t.religionId = n.religionId;
              }
            }
          }

          // 王都のすぐそばに町・ギルド・村を必ず配置（町暮らしの風景を豊かに）
          const nearSpots = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1]]
            .map(([dx, dy]) => inBounds(hx + dx, hy + dy) ? cells[idxOf(hx + dx, hy + dy)] : null)
            .filter(c => c && c.base !== 'sea' && !c.overlay);

          const starterOverlays = ['town', 'guild_adv', 'guild_merch', 'village'];
          starterOverlays.forEach((ov, idx) => {
            if (nearSpots[idx]) nearSpots[idx].overlay = ov;
          });
        });

        // 北東に魔王軍の侵攻門
        const gate = cells[idxOf(17, 1)];
        gate.base = 'wasteland';
        gate.overlay = 'demon_gate';
        gate.owner = null;

        // 世界各地へ施設を配置（村・町・砦・ギルド・神殿・山賊・迷宮）
        const extras = [
          'town', 'town', 'town', 'town',
          'village', 'village', 'village', 'village', 'village', 'village', 'village', 'village',
          'fortress', 'fortress', 'fortress', 'fortress', 'fortress', 'fortress',
          'guild_adv', 'guild_adv', 'guild_merch', 'guild_merch',
          'temple_sun', 'temple_sun', 'temple_sun',
          'shrine_spirit', 'shrine_spirit', 'shrine_spirit',
          'cult_altar', 'cult_altar',
          'bandit_camp', 'bandit_camp', 'bandit_camp', 'bandit_camp',
          'dungeon', 'dungeon', 'dungeon', 'dungeon', 'dungeon'
        ];

        const land = cells.filter(c => c.base !== 'sea' && !c.overlay);
        for (const ov of extras) {
          let pool = land.filter(c => !c.overlay);
          if (ov === 'bandit_camp' || ov === 'dungeon') {
            const wild = pool.filter(c => c.base === 'mountain' || c.base === 'wasteland' || c.base === 'forest' || !c.owner);
            if (wild.length) pool = wild;
          } else if (ov === 'shrine_spirit') {
            const nat = pool.filter(c => c.base === 'forest' || c.base === 'sacred_land');
            if (nat.length) pool = nat;
          }
          if (!pool.length) break;
          pick(pool).overlay = ov;
        }

        cells.filter(c => c.base === 'river' && !c.overlay).slice(0, 4).forEach(c => { c.overlay = 'bridge'; });
        cells.filter(c => c.base === 'coast' && !c.overlay).slice(0, 4).forEach(c => { c.overlay = 'port'; });

        k.emit('world:generated', { width: WORLD_W, height: WORLD_H, cells });
      }

      k.on('world:generate', () => generateWorld());

      k.on('world:setOwner', ({ x, y, owner, religionId }) => {
        if (!inBounds(x, y)) return;
        const c = cells[idxOf(x, y)];
        c.owner = owner;
        if (religionId) c.religionId = religionId;
        k.emit('world:cellChanged', { width: WORLD_W, height: WORLD_H, cells, x, y });
      });

      k.on('world:query', (req) => {
        req.result = { width: WORLD_W, height: WORLD_H, cells };
      });

      k.on('save:collect', ({ data }) => {
        data.world = { cells };
      });

      k.on('save:restore', ({ data }) => {
        if (data.world && Array.isArray(data.world.cells) && data.world.cells.length === WORLD_W * WORLD_H) {
          cells = data.world.cells;
          k.emit('world:generated', { width: WORLD_W, height: WORLD_H, cells });
        } else {
          generateWorld();
        }
      });
    }
  });
})();

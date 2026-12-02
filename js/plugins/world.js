(() => {
  'use strict';

  const DATA = window.GAME_DATA;
  const { pick } = window.GAME_UTIL;

  const WORLD_W = 10;
  const WORLD_H = 7;
  const LOCAL_W = 6;
  const LOCAL_H = 5;

  kernel.register('world', {
    init(k) {
      let cells = []; // length = 70

      const idxOf = (x, y) => y * WORLD_W + x;
      const inBounds = (x, y) => x >= 0 && x < WORLD_W && y >= 0 && y < WORLD_H;

      function generateWorld() {
        cells = [];
        for (let y = 0; y < WORLD_H; y++) {
          for (let x = 0; x < WORLD_W; x++) {
            let base = 'plain';
            const edge = x === 0 || x === WORLD_W - 1 || y === WORLD_H - 1;
            if (edge && Math.random() < 0.6) base = 'sea';
            else if (y === 0) base = Math.random() < 0.65 ? 'snow' : 'mountain';
            else if (y === WORLD_H - 2 && x >= 3 && x <= 7) base = Math.random() < 0.6 ? 'desert' : 'oasis';
            else if (x === 4 && y >= 1 && y <= 5) base = 'river';
            else {
              const r = Math.random();
              if (r < 0.25) base = 'forest';
              else if (r < 0.42) base = 'hills';
              else if (r < 0.52) base = 'mountain';
              else if (r < 0.62) base = 'wasteland';
              else if (r < 0.68) base = 'sacred_land';
              else base = 'plain';
            }

            cells.push({
              x, y,
              base,
              overlay: null,
              owner: null,
              religionId: null
            });
          }
        }

        // 海に隣接する陸の一部を海岸にする
        for (const c of cells) {
          if (c.base === 'sea') continue;
          const adjSea = [[1,0],[-1,0],[0,1],[0,-1]].some(([dx, dy]) => {
            const nx = c.x + dx, ny = c.y + dy;
            return inBounds(nx, ny) && cells[idxOf(nx, ny)].base === 'sea';
          });
          if (adjSea && c.base === 'plain' && Math.random() < 0.55) {
            c.base = 'coast';
          }
        }

        // 5国家の王都と初期領土を配置
        for (const n of DATA.nations) {
          const [hx, hy] = n.homePos;
          const home = cells[idxOf(hx, hy)];
          home.base = home.base === 'sea' ? 'plain' : home.base;
          home.overlay = 'capital';
          home.owner = n.id;
          home.religionId = n.religionId;

          // 周囲1マスを初期領土に
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              const nx = hx + dx, ny = hy + dy;
              if (!inBounds(nx, ny)) continue;
              const target = cells[idxOf(nx, ny)];
              if (target.base !== 'sea' && !target.owner) {
                target.owner = n.id;
                target.religionId = n.religionId;
              }
            }
          }
        }

        // 魔王軍の侵攻門（北端）
        const gateCell = cells[idxOf(8, 0)];
        gateCell.base = 'wasteland';
        gateCell.overlay = 'demon_gate';
        gateCell.owner = null;

        // 施設（町・村・砦・ギルド・神殿・山賊アジト・迷宮・港・石橋）を配置
        const fixedOverlays = [
          'guild_adv', 'guild_adv', 'guild_merch', 'guild_merch',
          'temple_sun', 'temple_sun', 'shrine_spirit', 'shrine_spirit', 'cult_altar',
          'bandit_camp', 'bandit_camp', 'bandit_camp',
          'dungeon', 'dungeon', 'fortress', 'fortress', 'fortress',
          'town', 'town', 'town', 'village', 'village', 'village', 'village'
        ];

        const landCells = cells.filter(c => c.base !== 'sea' && !c.overlay);
        for (const ov of fixedOverlays) {
          let pool = landCells.filter(c => !c.overlay);
          if (ov === 'bandit_camp') {
            const wild = pool.filter(c => c.base === 'wasteland' || c.base === 'mountain' || !c.owner);
            if (wild.length) pool = wild;
          } else if (ov === 'shrine_spirit') {
            const nat = pool.filter(c => c.base === 'forest' || c.base === 'sacred_land');
            if (nat.length) pool = nat;
          } else if (ov === 'town' || ov === 'guild_adv' || ov === 'guild_merch') {
            const owned = pool.filter(c => c.owner);
            if (owned.length) pool = owned;
          }
          if (!pool.length) break;
          const chosen = pick(pool);
          chosen.overlay = ov;
        }

        // 川に石橋・海岸に港を少し配置
        cells.filter(c => c.base === 'river' && !c.overlay).slice(0, 2).forEach(c => { c.overlay = 'bridge'; });
        cells.filter(c => c.base === 'coast' && !c.overlay).slice(0, 2).forEach(c => { c.overlay = 'port'; });

        k.emit('world:updated', { width: WORLD_W, height: WORLD_H, cells });
      }

      // 1区画のローカルマップ（6×5）を座標ベースで決定論的に生成
      function buildLocalGrid(wx, wy) {
        const cell = cells[idxOf(wx, wy)] || cells[0];
        const tiles = [];
        let seed = (wx + 1) * 7919 + (wy + 1) * 104729;
        const rnd = () => {
          seed = (seed * 1664525 + 1013904223) >>> 0;
          return seed / 4294967296;
        };

        const subBases = {
          plain: ['plain', 'plain', 'hills', 'forest'],
          forest: ['forest', 'forest', 'plain', 'sacred_land'],
          hills: ['hills', 'plain', 'mountain', 'forest'],
          mountain: ['mountain', 'hills', 'wasteland'],
          sea: ['sea', 'coast'],
          coast: ['coast', 'plain', 'sea'],
          river: ['plain', 'river', 'hills'],
          desert: ['desert', 'desert', 'oasis'],
          oasis: ['oasis', 'desert', 'plain'],
          snow: ['snow', 'snow', 'mountain'],
          wasteland: ['wasteland', 'wasteland', 'hills'],
          sacred_land: ['sacred_land', 'forest', 'plain']
        }[cell.base] || ['plain'];

        for (let ly = 0; ly < LOCAL_H; ly++) {
          for (let lx = 0; lx < LOCAL_W; lx++) {
            const b = subBases[Math.floor(rnd() * subBases.length)];
            tiles.push({ lx, ly, base: b, overlay: null });
          }
        }

        // 中央付近にメイン拠点を配置
        const centerIdx = 2 * LOCAL_W + 3;
        tiles[centerIdx].base = cell.base === 'sea' ? 'coast' : cell.base;
        if (cell.overlay) {
          tiles[centerIdx].overlay = cell.overlay;
        }

        // 拠点種別に応じた周辺施設を自動配置（区画内での冒険感）
        if (cell.overlay === 'capital') {
          tiles[1 * LOCAL_W + 1].overlay = 'guild_adv';
          tiles[1 * LOCAL_W + 4].overlay = 'guild_merch';
          tiles[3 * LOCAL_W + 1].overlay = 'temple_sun';
          tiles[3 * LOCAL_W + 4].overlay = 'town';
        } else if (cell.overlay === 'town') {
          tiles[1 * LOCAL_W + 1].overlay = 'guild_merch';
          tiles[3 * LOCAL_W + 4].overlay = 'guild_adv';
          tiles[3 * LOCAL_W + 1].overlay = 'village';
        } else if (cell.overlay === 'village') {
          tiles[1 * LOCAL_W + 4].overlay = 'shrine_spirit';
        } else if (cell.overlay === 'bandit_camp') {
          tiles[1 * LOCAL_W + 1].overlay = 'dungeon';
          tiles[3 * LOCAL_W + 4].overlay = 'cult_altar';
        } else if (!cell.overlay && cell.base !== 'sea') {
          if (rnd() < 0.5) tiles[1 * LOCAL_W + 1].overlay = 'village';
          if (rnd() < 0.35) tiles[3 * LOCAL_W + 4].overlay = 'bandit_camp';
        }

        return { width: LOCAL_W, height: LOCAL_H, parentCell: cell, tiles };
      }

      k.on('world:generate', () => generateWorld());

      k.on('world:setOwner', ({ x, y, owner, religionId }) => {
        if (!inBounds(x, y)) return;
        const c = cells[idxOf(x, y)];
        c.owner = owner;
        if (religionId) c.religionId = religionId;
        k.emit('world:updated', { width: WORLD_W, height: WORLD_H, cells });
      });

      k.on('world:query', (req) => {
        req.result = { width: WORLD_W, height: WORLD_H, localW: LOCAL_W, localH: LOCAL_H, cells };
      });

      k.on('world:queryLocal', (req) => {
        req.result = buildLocalGrid(req.wx, req.wy);
      });

      k.on('save:collect', ({ data }) => {
        data.world = { cells };
      });

      k.on('save:restore', ({ data }) => {
        if (data.world && Array.isArray(data.world.cells) && data.world.cells.length === WORLD_W * WORLD_H) {
          cells = data.world.cells;
          k.emit('world:updated', { width: WORLD_W, height: WORLD_H, cells });
        } else {
          generateWorld();
        }
      });
    }
  });
})();

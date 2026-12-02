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
      const getTile = id => (typeof window.getTerrainTile === 'function' ? window.getTerrainTile(id) : { passable: 'free', defense: 0 });

      // タイルの実効的な通行可否と防御力を計算
      function computeCellMeta(c) {
        const b = getTile(c.base);
        const ov = c.overlay ? getTile(c.overlay) : null;

        let passable = b.passable || 'free';
        if (ov) {
          if (c.overlay === 'bridge') passable = 'free';
          else if (ov.passable === 'blocked') passable = 'blocked';
          else if (passable === 'free' || passable === 'slow') passable = ov.passable || passable;
        }
        // 配置パーツに通行不可（peak, peak_snow, wall）があれば通行不可にする
        if (Array.isArray(c.objects)) {
          for (const o of c.objects) {
            if (getTile(o.id).passable === 'blocked') {
              passable = 'blocked';
              break;
            }
          }
        }

        let defense = (b.defense || 0) + (ov ? (ov.defense || 0) : 0);
        if (Array.isArray(c.objects)) {
          for (const o of c.objects) {
            defense += Math.min(1, getTile(o.id).defense || 0);
          }
        }
        c.passable = passable;
        c.defense = Math.min(5, defense);
      }

      // 風景を豊かにする配置パーツ（object 15種）を地形に合わせて配置
      function decorateObjects(c) {
        const objs = [];

        if (c.overlay) {
          // 拠点の周辺に小さなパーツを添える
          if (c.overlay === 'capital') {
            objs.push({ id: 'house_large', x: 14, y: 54, s: 0.45 });
            objs.push({ id: 'watchtower', x: 52, y: 20, s: 0.45 });
          } else if (c.overlay === 'town') {
            objs.push({ id: 'house', x: 52, y: 54, s: 0.42 });
          } else if (c.overlay === 'village') {
            objs.push({ id: 'field', x: 14, y: 54, s: 0.45 });
            objs.push({ id: 'windmill', x: 52, y: 22, s: 0.45 });
          } else if (c.overlay === 'fortress') {
            objs.push({ id: 'watchtower', x: 12, y: 22, s: 0.45 });
          } else if (c.overlay === 'port') {
            objs.push({ id: 'ship', x: 48, y: 20, s: 0.45 });
          }
          return objs;
        }

        const r = Math.random();
        if (c.base === 'plain') {
          if (r < 0.22) objs.push({ id: 'field', x: 32, y: 38, s: 0.65 }, { id: 'windmill', x: 48, y: 22, s: 0.48 });
          else if (r < 0.42) objs.push({ id: 'house', x: 24, y: 40, s: 0.55 }, { id: 'tree_broad', x: 46, y: 34, s: 0.5 });
          else if (r < 0.65) objs.push({ id: 'tree_broad', x: 20, y: 34, s: 0.5 }, { id: 'bush', x: 44, y: 46, s: 0.48 });
        } else if (c.base === 'forest') {
          if (r < 0.55) objs.push({ id: 'bush', x: 22, y: 48, s: 0.52 }, { id: 'tree_broad', x: 46, y: 30, s: 0.55 });
          else objs.push({ id: 'tree_pine', x: 24, y: 36, s: 0.55 });
        } else if (c.base === 'hills') {
          if (r < 0.4) objs.push({ id: 'rock', x: 44, y: 44, s: 0.5 }, { id: 'bush', x: 18, y: 46, s: 0.45 });
          else if (r < 0.65) objs.push({ id: 'watchtower', x: 32, y: 30, s: 0.55 });
        } else if (c.base === 'mountain') {
          if (r < 0.35) objs.push({ id: 'peak', x: 32, y: 34, s: 0.65 }); // 一部通行不可の険峰に
          else objs.push({ id: 'rock', x: 22, y: 44, s: 0.55 }, { id: 'tree_pine', x: 48, y: 42, s: 0.48 });
        } else if (c.base === 'snow') {
          if (r < 0.3) objs.push({ id: 'peak_snow', x: 32, y: 34, s: 0.65 });
          else objs.push({ id: 'tree_pine', x: 24, y: 42, s: 0.55 });
        } else if (c.base === 'sea') {
          if (r < 0.28) objs.push({ id: 'ship', x: 32, y: 34, s: 0.62 });
        } else if (c.base === 'coast') {
          if (r < 0.45) objs.push({ id: 'tree_palm', x: 46, y: 44, s: 0.52 });
          if (r < 0.25) objs.push({ id: 'ship', x: 18, y: 20, s: 0.42 });
        } else if (c.base === 'oasis') {
          objs.push({ id: 'tree_palm', x: 48, y: 36, s: 0.52 });
        } else if (c.base === 'wasteland') {
          objs.push({ id: 'tree_dead', x: 22, y: 38, s: 0.58 }, { id: 'rock', x: 46, y: 48, s: 0.48 });
        } else if (c.base === 'sacred_land') {
          objs.push({ id: 'bush', x: 18, y: 46, s: 0.45 });
        }
        return objs;
      }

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
            else if (x === 9 && y >= 2 && y <= 10) base = 'river';
            else {
              const r = Math.random();
              if (r < 0.28) base = 'forest';
              else if (r < 0.45) base = 'hills';
              else if (r < 0.56) base = 'mountain';
              else if (r < 0.64) base = 'wasteland';
              else if (r < 0.69) base = 'sacred_land';
              else base = 'plain';
            }

            cells.push({ x, y, base, overlay: null, objects: [], owner: null, religionId: null, passable: 'free', defense: 0 });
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

        // 川には必ず街道の石橋を4本架けて東西を繋ぐ（bridge通行ルール対応）
        [3, 5, 7, 9].forEach(ry => {
          const rc = cells[idxOf(9, ry)];
          if (rc && rc.base === 'river') rc.overlay = 'bridge';
        });

        // 5国家の王都と初期領土を配置
        DATA.nations.forEach((n) => {
          const [hx, hy] = n.homePos;
          const home = cells[idxOf(hx, hy)];
          home.base = 'plain';
          home.overlay = 'capital';
          home.owner = n.id;
          home.religionId = n.religionId;

          for (let dy = -2; dy <= 2; dy++) {
            for (let dx = -2; dx <= 2; dx++) {
              if (Math.abs(dx) + Math.abs(dy) > 3) continue;
              const nx = hx + dx, ny = hy + dy;
              if (!inBounds(nx, ny)) continue;
              const t = cells[idxOf(nx, ny)];
              if (t.base !== 'sea' && !t.owner) {
                t.owner = n.id;
                t.religionId = n.religionId;
              }
            }
          }

          // 王都のすぐそばに町・ギルド・村を配置
          const nearSpots = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1]]
            .map(([dx, dy]) => inBounds(hx + dx, hy + dy) ? cells[idxOf(hx + dx, hy + dy)] : null)
            .filter(c => c && c.base !== 'sea' && c.base !== 'river' && !c.overlay);

          ['town', 'guild_adv', 'guild_merch', 'village'].forEach((ov, idx) => {
            if (nearSpots[idx]) nearSpots[idx].overlay = ov;
          });
        });

        // 北東に魔王軍の侵攻門（通行不可ブロック）
        const gate = cells[idxOf(17, 1)];
        gate.base = 'wasteland';
        gate.overlay = 'demon_gate';
        gate.owner = null;

        // 世界各地へ施設を配置
        const extras = [
          'town', 'town', 'town', 'town',
          'village', 'village', 'village', 'village', 'village', 'village', 'village',
          'fortress', 'fortress', 'fortress', 'fortress', 'fortress', 'fortress',
          'guild_adv', 'guild_adv', 'guild_merch', 'guild_merch',
          'temple_sun', 'temple_sun', 'temple_sun',
          'shrine_spirit', 'shrine_spirit', 'shrine_spirit',
          'cult_altar', 'cult_altar',
          'bandit_camp', 'bandit_camp', 'bandit_camp', 'bandit_camp',
          'dungeon', 'dungeon', 'dungeon', 'dungeon', 'dungeon'
        ];

        const land = cells.filter(c => c.base !== 'sea' && c.base !== 'river' && !c.overlay);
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

        cells.filter(c => c.base === 'coast' && !c.overlay).slice(0, 4).forEach(c => { c.overlay = 'port'; });

        // 全マスに配置パーツを付与し、passable と defense を算出
        for (const c of cells) {
          c.objects = decorateObjects(c);
          computeCellMeta(c);
        }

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
          for (const c of cells) computeCellMeta(c);
          k.emit('world:generated', { width: WORLD_W, height: WORLD_H, cells });
        } else {
          generateWorld();
        }
      });
    }
  });
})();

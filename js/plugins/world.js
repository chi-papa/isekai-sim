(() => {
  'use strict';

  const DATA = window.GAME_DATA;

  const W = 512, H = 512, TS = 8, CH = 32, CP = CH * TS, NC = W / CH;
  const WALK = [0, 0, 1, 1, 1, 0, 0]; // 2:砂浜, 3:草原, 4:森が歩行可
  const TC = ["#1f4a9c", "#2f6fd0", "#e6d28a", "#4fa84f", "#3f8f3f", "#7d7d8c", "#f2f6fa"];

  function hash(x, y, s) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y, s) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y, s) {
    let t = 0, a = 0.5, f = 1;
    for (let i = 0; i < 5; i++) { t += a * vn(x * f, y * f, s + i * 17); a *= 0.5; f *= 2; }
    return t;
  }
  function rng(a) {
    return () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // 8×8地形タイル3バリエーション（試作コードそのままの美しいドット質感）
  function mkTile(t, v) {
    const c = document.createElement("canvas");
    c.width = c.height = 8;
    const x = c.getContext("2d");
    x.fillStyle = t === 4 ? "#4fa84f" : TC[t];
    x.fillRect(0, 0, 8, 8);
    const r = rng(t * 100 + v + 1);
    const sp = (col, n) => { x.fillStyle = col; for (let i = 0; i < n; i++) x.fillRect((r() * 8) | 0, (r() * 8) | 0, 1, 1); };
    if (t === 0) sp("#1a3f88", 6);
    if (t === 1) sp("#5b95e8", 4);
    if (t === 2) { sp("#f0e0a0", 5); sp("#cdb870", 4); }
    if (t === 3) { sp("#63c063", 6); sp("#3f8f3f", 4); }
    if (t === 4) {
      sp("#63c063", 3);
      const o = v - 1;
      x.fillStyle = "#1f6a2a"; x.fillRect(2 + o, 1, 4, 3); x.fillRect(1 + o, 2, 6, 2);
      x.fillStyle = "#2e8a3a"; x.fillRect(3 + o, 1, 2, 1);
      x.fillStyle = "#6a4a2a"; x.fillRect(3 + o, 5, 2, 2);
    }
    if (t === 5) {
      for (let y = 1; y < 7; y++) {
        const h = (y - 1) * 0.6;
        for (let px = 0; px < 8; px++) {
          const d = px + 0.5 - 4;
          if (Math.abs(d) <= h + 0.5) {
            x.fillStyle = d < 0 ? "#a8a8b8" : "#575766";
            x.fillRect(px, y, 1, 1);
          }
        }
      }
    }
    if (t === 6) { sp("#c8d4e4", 5); sp("#dfe8f4", 3); }
    return c;
  }
  const TV = TC.map((_, t) => [0, 1, 2].map(v => mkTile(t, v)));

  kernel.register('world', {
    init(k) {
      const T = new Uint8Array(W * H);     // 地形 0..6
      const OWNER = new Uint8Array(W * H); // 領土 0:無所属, 1..5:国家ID
      const CC = new Map();                // チャンクキャッシュ
      let seed = 0;
      let landmarks = []; // { id, type, name, x, y, nationId }
      let relations = {}; // "1|2": "neutral" | "ally" | "war"
      let mmBaseImage = null;

      const relKey = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);
      const nationById = id => DATA.nations.find(n => n.id === id);

      function isWalkable(x, y) {
        return x >= 2 && y >= 2 && x < W - 2 && y < H - 2 && WALK[T[y * W + x]] === 1;
      }

      // 指定座標に最も近い歩行可能タイルを探す
      function findNearestLand(cx, cy, maxR = 140) {
        for (let r = 0; r < maxR; r += 2) {
          for (let dy = -r; dy <= r; dy += 2) {
            for (let dx = -r; dx <= r; dx += 2) {
              if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
              const tx = (cx + dx) | 0, ty = (cy + dy) | 0;
              if (isWalkable(tx, ty)) return { x: tx, y: ty };
            }
          }
        }
        return { x: W >> 1, y: H >> 1 };
      }

      function paintCircleOwner(cx, cy, rad, nationId) {
        const r2 = rad * rad;
        const dirtyChunks = new Set();
        for (let dy = -rad; dy <= rad; dy++) {
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const x = cx + dx, y = cy + dy;
            if (!isWalkable(x, y)) continue;
            OWNER[y * W + x] = nationId;
            dirtyChunks.add(((y >> 5) * NC) + (x >> 5));
          }
        }
        for (const ck of dirtyChunks) CC.delete(ck);
      }

      function rebuildMinimapBase() {
        const im = new ImageData(128, 128);
        for (let py = 0; py < 128; py++) {
          for (let px = 0; px < 128; px++) {
            const wx = px * 4 + 2, wy = py * 4 + 2;
            const idx = wy * W + wx;
            const hex = TC[T[idx]];
            let r = parseInt(hex.slice(1, 3), 16);
            let g = parseInt(hex.slice(3, 5), 16);
            let b = parseInt(hex.slice(5, 7), 16);
            const ow = OWNER[idx];
            if (ow) {
              const nat = nationById(ow);
              if (nat) {
                const nr = parseInt(nat.color.slice(1, 3), 16);
                const ng = parseInt(nat.color.slice(3, 5), 16);
                const nb = parseInt(nat.color.slice(5, 7), 16);
                r = (r * 0.58 + nr * 0.42) | 0;
                g = (g * 0.58 + ng * 0.42) | 0;
                b = (b * 0.58 + nb * 0.42) | 0;
              }
            }
            const o = (py * 128 + px) * 4;
            im.data[o] = r; im.data[o + 1] = g; im.data[o + 2] = b; im.data[o + 3] = 255;
          }
        }
        mmBaseImage = im;
      }

      function generate(sd) {
        seed = (Number(sd) || (Math.random() * 1e6 | 0)) >>> 0;
        CC.clear();
        OWNER.fill(0);
        landmarks = [];
        const r = rng(seed + 777);

        // 1. 512×512 地形生成
        for (let y = 0; y < H; y++) {
          for (let x = 0; x < W; x++) {
            const dx = (x / W) * 2 - 1, dy = (y / H) * 2 - 1;
            const d = Math.min(1, Math.hypot(dx, dy));
            const e = fbm(x * 0.011, y * 0.011, seed) * 1.25 - d * d * 0.26 + 0.02;
            const m = fbm(x * 0.02 + 50, y * 0.02 + 50, seed + 99);
            T[y * W + x] = e < 0.30 ? 0 : e < 0.37 ? 1 : e < 0.41 ? 2 : e < 0.64 ? (m > 0.52 ? 4 : 3) : e < 0.74 ? 5 : 6;
          }
        }

        // 2. 5国家の王都を大陸の5方位にバランスよく配置＋初期領土を塗る
        const anchors = [[160, 170], [340, 165], [165, 345], [345, 340], [256, 250]];
        DATA.nations.forEach((n, i) => {
          const [ax, ay] = anchors[i];
          const pos = findNearestLand(ax, ay);
          landmarks.push({ id: `cap_${n.id}`, type: "capital", name: `${n.short}王都`, x: pos.x, y: pos.y, nationId: n.id });
          paintCircleOwner(pos.x, pos.y, 34, n.id);

          // 王都の近郊に必ず町と村を配置（町暮らし観察しやすい距離感）
          for (let j = 0; j < 2; j++) {
            const ang = (j * 2.4 + i) + r();
            const dist = 16 + ((r() * 14) | 0);
            const tp = findNearestLand(pos.x + Math.cos(ang) * dist, pos.y + Math.sin(ang) * dist, 40);
            landmarks.push({
              id: `town_${n.id}_${j}`,
              type: j === 0 ? "town" : "village",
              name: j === 0 ? `${n.short}商業町` : `${n.short}の村`,
              x: tp.x, y: tp.y, nationId: n.id
            });
          }
        });

        // 3. ダンジョン・神殿・山賊アジトを大陸各地へ配置
        const placeRandom = (type, label, count) => {
          for (let i = 0; i < count; i++) {
            const px = 70 + ((r() * (W - 140)) | 0);
            const py = 70 + ((r() * (H - 140)) | 0);
            const pos = findNearestLand(px, py, 60);
            landmarks.push({ id: `${type}_${i}`, type, name: `${label}${i + 1}`, x: pos.x, y: pos.y, nationId: OWNER[pos.y * W + pos.x] });
          }
        };
        placeRandom("dungeon", "古代迷宮", 10);
        placeRandom("shrine",  "聖域神殿", 6);
        placeRandom("bandit",  "山賊砦",   6);

        // 4. 外交関係の初期化
        relations = {};
        for (let i = 1; i <= 5; i++) {
          for (let j = i + 1; j <= 5; j++) {
            relations[relKey(i, j)] = "neutral";
          }
        }
        relations[relKey(1, 4)] = "ally";
        relations[relKey(3, 5)] = "war";

        rebuildMinimapBase();
        k.emit('world:ready', getState());
      }

      // 32×32 チャンク生成（地形＋領土カラー＋国境線＋拠点を一括キャッシュ）
      function getChunk(cx, cy) {
        const key = cy * NC + cx;
        let c = CC.get(key);
        if (c) { CC.delete(key); CC.set(key, c); return c; }

        c = document.createElement("canvas");
        c.width = c.height = CP;
        const ctx = c.getContext("2d");

        for (let ty = 0; ty < CH; ty++) {
          for (let tx = 0; tx < CH; tx++) {
            const wx = cx * CH + tx, wy = cy * CH + ty;
            const idx = wy * W + wx;
            ctx.drawImage(TV[T[idx]][(hash(wx, wy, 7) * 3) | 0], tx * TS, ty * TS);

            const ow = OWNER[idx];
            if (ow) {
              const nat = nationById(ow);
              if (nat) {
                ctx.fillStyle = nat.color + "30";
                ctx.fillRect(tx * TS, ty * TS, TS, TS);

                // 国境線（隣と領土が違う1pxだけ濃く描く）
                ctx.fillStyle = nat.color + "cc";
                if (wy > 0 && OWNER[idx - W] !== ow) ctx.fillRect(tx * TS, ty * TS, TS, 1);
                if (wy < H - 1 && OWNER[idx + W] !== ow) ctx.fillRect(tx * TS, ty * TS + TS - 1, TS, 1);
                if (wx > 0 && OWNER[idx - 1] !== ow) ctx.fillRect(tx * TS, ty * TS, 1, TS);
                if (wx < W - 1 && OWNER[idx + 1] !== ow) ctx.fillRect(tx * TS + TS - 1, ty * TS, 1, TS);
              }
            }
          }
        }

        // チャンク内の拠点ドット絵を描画
        for (const lm of landmarks) {
          if ((lm.x >> 5) === cx && (lm.y >> 5) === cy) {
            const spr = window.SPRITES?.LANDMARK_CANVAS?.[lm.type];
            if (spr) {
              ctx.drawImage(spr, (lm.x & 31) * TS - 4, (lm.y & 31) * TS - 4, 16, 16);
            }
          }
        }

        CC.set(key, c);
        if (CC.size > 96) CC.delete(CC.keys().next().value);
        return c;
      }

      function computeNationAreas() {
        const areas = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        let totalOwned = 0;
        // 2マス間引き集計で高速化
        for (let i = 0; i < W * H; i += 2) {
          const ow = OWNER[i];
          if (ow) { areas[ow]++; totalOwned++; }
        }
        return { areas, totalOwned: Math.max(1, totalOwned) };
      }

      function getState() {
        return {
          W, H, TS, CH, CP, NC,
          seed, T, OWNER, landmarks, relations,
          getChunk, isWalkable, findNearestLand,
          getMinimapBase: () => mmBaseImage,
          computeNationAreas
        };
      }

      // 領土塗り替えイベント（戦争・転生者の戦功）
      k.on('world:conquer', ({ x, y, radius, nationId }) => {
        paintCircleOwner(x, y, radius || 12, nationId);
        for (const lm of landmarks) {
          if (Math.hypot(lm.x - x, lm.y - y) <= (radius || 12) && lm.type !== "capital") {
            lm.nationId = nationId;
          }
        }
        rebuildMinimapBase();
        k.emit('world:territoryChanged', { areas: computeNationAreas(), relations });
      });

      k.on('world:setRelation', ({ a, b, state }) => {
        relations[relKey(a, b)] = state;
        k.emit('world:territoryChanged', { areas: computeNationAreas(), relations });
      });

      k.on('world:peaceAll', () => {
        for (const key of Object.keys(relations)) {
          if (relations[key] === "war") relations[key] = "neutral";
        }
        k.emit('world:territoryChanged', { areas: computeNationAreas(), relations });
      });

      k.on('world:generate', ({ seed: sd } = {}) => generate(sd));
      k.on('world:query', req => { req.result = getState(); });

      // セーブはシード値＋外交＋拠点所有者＋間引き領土（軽量化）を保存
      k.on('save:collect', ({ data }) => {
        // 4×4ブロック単位（128×128）に圧縮して保存
        const comp = [];
        for (let py = 0; py < 128; py++) {
          let row = "";
          for (let px = 0; px < 128; px++) row += OWNER[(py * 4 + 2) * W + (px * 4 + 2)];
          comp.push(row);
        }
        data.world = { seed, relations, ownerMap: comp };
      });

      k.on('save:restore', ({ data }) => {
        if (!data.world || !data.world.seed) {
          generate();
          return;
        }
        generate(data.world.seed);
        if (data.world.relations) relations = data.world.relations;
        if (Array.isArray(data.world.ownerMap) && data.world.ownerMap.length === 128) {
          for (let py = 0; py < 128; py++) {
            const row = data.world.ownerMap[py];
            for (let px = 0; px < 128; px++) {
              const ow = Number(row[px]) || 0;
              for (let dy = 0; dy < 4; dy++) {
                for (let dx = 0; dx < 4; dx++) {
                  const idx = (py * 4 + dy) * W + (px * 4 + dx);
                  OWNER[idx] = WALK[T[idx]] ? ow : 0;
                }
              }
            }
          }
          CC.clear();
          rebuildMinimapBase();
        }
        k.emit('world:ready', getState());
      });
    }
  });
})();

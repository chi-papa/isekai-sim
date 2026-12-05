(() => {
  'use strict';

  const W = 96, H = 96, TS = 8, CH = 32, CP = CH * TS, NC = W / CH;

  // タイルID (0..24) の歩行可否（1=通行可, 0=不可）
  // 0:海 1:川 2:石畳 3:広場 4:芝生 5:土道 6:橋/桟橋 7:森木 8:城壁 9:建物壁
  // 10:赤屋根 11:青屋根 12:茶屋根 13:白石屋根 14:扉 15:露店テント
  // 16:岩山 17:雪山 18:麦畑 19:監視塔 20:帆船 21:風車 22:灯台 23:噴水 24:焚き火/柵
  const WALK = new Uint8Array([
    0, 0, 1, 1, 1, 1, 1, 0, 0, 0,
    0, 0, 0, 0, 1, 0, 0, 0, 1, 0,
    0, 0, 0, 0, 0
  ]);

  // ミニマップ用の代表色
  const MM_COL = [
    "#1b5078", "#2d7bb3", "#a8a395", "#cfc6ae", "#58914f", "#c2a26b", "#9b7a52", "#285c36",
    "#8e9499", "#d8ccb0", "#b84539", "#3d6a9c", "#8a5a36", "#e4e2d8", "#6e4226", "#e8a838",
    "#6e6a70", "#e9f0f7", "#d4b755", "#a3a9b0", "#f0e8d5", "#e3d6b8", "#e0483e", "#55d6ff", "#f08a2e"
  ];

  // 25種×3バリエーションの8×8リッチドット絵タイル生成
  function buildTileCanvases() {
    return Array.from({ length: 25 }, (_, id) =>
      Array.from({ length: 3 }, (_, v) => {
        const c = document.createElement("canvas");
        c.width = c.height = 8;
        const g = c.getContext("2d");
        g.imageSmoothingEnabled = false;
        const p = (x, y, col, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(x, y, w, h); };

        if (id === 0) { // 海
          p(0, 0, "#1c537d", 8, 8);
          p((v * 2) % 6, 2, "#2d6f9e", 3, 1);
          p((v * 3 + 2) % 5, 5, "#4a92bf", 3, 1);
          if (v === 1) p(2, 6, "#8cc8eb", 2, 1);
        } else if (id === 1) { // 川
          p(0, 0, "#2f7db5", 8, 8);
          p((v * 2) % 5, 1, "#55a4d9", 3, 1);
          p((v * 3 + 1) % 5, 4, "#79c2ed", 3, 1);
          p((v + 3) % 6, 6, "#256799", 2, 1);
        } else if (id === 2) { // 石畳の大通り
          p(0, 0, "#9b968a", 8, 8);
          p(0, 0, "#b8b2a4", 3, 3); p(4, 0, "#aea89b", 3, 3);
          p(2, 4, "#b8b2a4", 3, 3); p(6, 4, "#aea89b", 2, 3); p(0, 4, "#aea89b", 1, 3);
          p(0, 3, "#78736a", 8, 1); p(0, 7, "#78736a", 8, 1);
          if (v === 2) p(5, 1, "#cbc5b6", 1, 1);
        } else if (id === 3) { // 中央広場タイル
          p(0, 0, "#c9bfa8", 8, 8);
          p(0, 0, "#dcd3be", 7, 7);
          p(1, 1, v === 1 ? "#e6decb" : "#d4cab4", 5, 5);
          p(0, 7, "#9e9582", 8, 1); p(7, 0, "#9e9582", 1, 8);
        } else if (id === 4) { // 芝生＋小花
          p(0, 0, "#5a944e", 8, 8);
          p(1, 2, "#6ea85f", 2, 1); p(5, 5, "#4b7f41", 2, 1);
          if (v === 1) { p(2, 5, "#f4e27a", 1, 1); p(6, 2, "#7ec26d", 1, 1); }
          if (v === 2) { p(5, 2, "#ffffff", 1, 1); p(1, 6, "#46753d", 2, 1); }
        } else if (id === 5) { // 土道・砂地
          p(0, 0, "#c4a46d", 8, 8);
          p((v * 2 + 1) % 6, 2, "#d8ba84", 2, 1);
          p((v * 3) % 6, 5, "#a68652", 2, 1);
          p((v + 4) % 7, 6, "#e3ca98", 1, 1);
        } else if (id === 6) { // 石橋・木製桟橋
          p(0, 0, "#8f6a43", 8, 8);
          for (let y = 0; y < 8; y += 2) p(0, y, "#ad8458", 8, 1);
          p(0, 0, "#593f25", 1, 8); p(7, 0, "#593f25", 1, 8);
          p(1, v * 2 + 1, "#c79e70", 6, 1);
        } else if (id === 7) { // 森の木（立体樹冠）
          p(0, 0, "#4b8042", 8, 8);
          p(3, 5, "#614228", 2, 3);
          p(1, 2, "#1f542c", 6, 4);
          p(2, 1, "#2f733d", 4, 3);
          p(2 + (v % 2), 1, "#4d9955", 2, 2);
        } else if (id === 8) { // 八角形城壁
          p(0, 0, "#757b82", 8, 8);
          p(0, 0, "#a9afb5", 3, 2); p(4, 0, "#a9afb5", 3, 2); // 銃眼
          p(0, 2, "#595e66", 8, 1);
          p(1, 3, "#8f959c", 6, 4);
          p(0, 5, "#646a73", 8, 1); p(3, 3, "#646a73", 1, 2); p(6, 5, "#646a73", 1, 3);
        } else if (id === 9) { // 建物の壁＋窓
          p(0, 0, "#ded2b6", 8, 8);
          p(0, 0, "#694d36", 8, 1); p(0, 7, "#7a6650", 8, 1);
          p(0, 0, "#694d36", 1, 8); p(7, 0, "#694d36", 1, 8);
          if (v !== 2) {
            p(2, 2, "#4a3828", 4, 4);
            p(3, 3, v === 0 ? "#ffe58f" : "#9bd4f5", 2, 2); // 灯りの窓
          } else {
            p(3, 1, "#7a5b3e", 2, 6);
          }
        } else if (id === 10 || id === 11 || id === 12 || id === 13) { // 屋根4色（瓦陰影）
          const cols = {
            10: ["#8f2e25", "#bd4639", "#db6a58"], // 赤屋根
            11: ["#2b486b", "#3f6a99", "#6998c7"], // 青屋根
            12: ["#613d22", "#875835", "#ad784e"], // 茶屋根
            13: ["#a8a79c", "#d6d4c9", "#f2f0e6"]  // 白石の大屋根
          }[id];
          p(0, 0, cols[0], 8, 8);
          p(0, 1, cols[1], 8, 2); p(0, 4, cols[1], 8, 2);
          p(1, 1, cols[2], 6, 1); p(1, 4, cols[2], 6, 1);
          for (let x = 2; x < 8; x += 3) { p(x, 2, cols[0], 1, 1); p(x - 1, 5, cols[0], 1, 1); }
        } else if (id === 14) { // 入口ドア
          p(0, 0, "#c9bfa8", 8, 8);
          p(1, 0, "#4a2e1b", 6, 7);
          p(2, 1, "#784b2c", 4, 6);
          p(5, 4, "#f4c542", 1, 1);
        } else if (id === 15) { // カラフル露店テント（市場広場）
          const tents = [
            ["#d63b3b", "#f7f2e4"], // 赤白
            ["#3874c9", "#ffe066"], // 青黄
            ["#9b4fd6", "#f7e9ff"]  // 紫白
          ][v];
          p(0, 0, "#c9bfa8", 8, 8);
          p(1, 1, "#5c3d22", 6, 6);
          for (let x = 1; x < 7; x++) p(x, 1, x % 2 === 0 ? tents[0] : tents[1], 1, 4);
          p(1, 5, "#8c5d33", 6, 2);
          p(2, 5, "#ffd400", 1, 1); p(5, 5, "#52d18a", 1, 1);
        } else if (id === 16 || id === 17) { // 岩山・雪山
          p(0, 0, "#5a7d4a", 8, 8);
          for (let y = 1; y < 8; y++) {
            const half = y * 0.55;
            for (let x = 0; x < 8; x++) {
              const d = x + 0.5 - 4;
              if (Math.abs(d) <= half + 0.5) {
                const snow = id === 17 && y <= 3;
                p(x, y, snow ? (d < 0 ? "#ffffff" : "#d2e2f2") : (d < 0 ? "#918e96" : "#5e5b63"));
              }
            }
          }
        } else if (id === 18) { // 麦畑
          p(0, 0, "#7d5b34", 8, 8);
          for (let y = 1; y < 8; y += 2) {
            p(0, y, v === 2 ? "#73a848" : "#d9b84c", 8, 1);
            p((v * 2 + y) % 7, y, "#f2da77", 2, 1);
          }
        } else if (id === 19) { // 監視塔
          p(0, 0, "#5d626b", 8, 8);
          p(1, 1, "#9aa0a8", 6, 6);
          p(2, 2, "#b54036", 4, 4);
          p(3, 2, "#e06658", 2, 2);
        } else if (id === 20) { // 停泊中の帆船
          p(0, 0, "#1c537d", 8, 8);
          p(1, 5, "#6b4324", 6, 2); p(2, 6, "#4d2f18", 4, 1);
          p(3, 1, "#f5f0e1", 3, 4); p(2, 2, "#e0d8c3", 1, 3);
          p(4, 0, "#d63b3b", 2, 1);
        } else if (id === 21) { // 風車小屋
          p(0, 0, "#5a944e", 8, 8);
          p(2, 3, "#e3d6b8", 4, 5); p(3, 6, "#5c3d22", 2, 2);
          p(2, 2, "#a84a38", 4, 1);
          p(1, 1, "#f2e7cc", 1, 1); p(6, 1, "#f2e7cc", 1, 1);
          p(2, 2, "#f2e7cc", 1, 1); p(5, 2, "#f2e7cc", 1, 1);
          p(1, 5, "#f2e7cc", 1, 1); p(6, 5, "#f2e7cc", 1, 1);
        } else if (id === 22) { // 赤白灯台
          p(0, 0, "#c4a46d", 8, 8);
          p(2, 1, "#ffffff", 4, 6);
          p(2, 2, "#d63b3b", 4, 1); p(2, 4, "#d63b3b", 4, 1);
          p(3, 0, "#ffe566", 2, 1);
        } else if (id === 23) { // 市場の噴水
          p(0, 0, "#c9bfa8", 8, 8);
          p(1, 1, "#9aa0a8", 6, 6);
          p(2, 2, "#3898d4", 4, 4);
          p(3, 3, v % 2 === 0 ? "#aef2ff" : "#ffffff", 2, 2);
        } else if (id === 24) { // 山賊の柵・焚き火
          p(0, 0, "#5a944e", 8, 8);
          p(1, 4, "#6b4324", 6, 3);
          p(2, 2, "#f07b22", 4, 3);
          p(3, 1, "#ffe066", 2, 2);
        }
        return c;
      })
    );
  }

  // RIVERHAVEN風 96×96 町マップ生成器（建物貫通ゼロ設計）
  function TOWN_MAP_BUILDER(seed = 20261205) {
    let st = (Number(seed) || 20261205) >>> 0;
    const rnd = () => { st = (Math.imul(st, 1664525) + 1013904223) >>> 0; return st / 4294967296; };

    const T = new Uint8Array(W * H);
    T.fill(4); // 全面を芝生で初期化

    const at = (x, y) => y * W + x;
    const inB = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
    const put = (x, y, id) => { if (inB(x, y)) T[at(x, y)] = id; };
    const rect = (x, y, w, h, id) => {
      for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) put(xx, yy, id);
    };
    const disk = (cx, cy, r, id) => {
      for (let y = cy - r; y <= cy + r; y++)
        for (let x = cx - r; x <= cx + r; x++)
          if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) put(x, y, id);
    };
    const house = (x, y, w, h, roofId, doorOffset) => {
      const roofH = Math.max(2, Math.floor(h * 0.55));
      rect(x, y, w, roofH, roofId);
      rect(x, y + roofH, w, h - roofH, 9);
      const dx = x + (doorOffset !== undefined ? doorOffset : Math.floor(w / 2));
      put(dx, y + h - 1, 14);
    };

    // === 1. 城壁外の自然（北西の山脈・北東の深い森・南西の畑＆風車） ===
    // 北西：Mount Valor風 山脈
    for (let y = 0; y < 30; y++) {
      for (let x = 0; x < 24; x++) {
        if (x + y < 26 && rnd() < 0.78) put(x, y, (x + y < 13) ? 17 : 16);
      }
    }
    // 北東＆東外：Everwood Forest 深い森
    for (let y = 0; y < 44; y++) {
      for (let x = 70; x < 96; x++) {
        if (x > 80 || y < 12) { if (rnd() < 0.72) put(x, y, 7); }
      }
    }
    for (let y = 50; y < 94; y++) {
      for (let x = 80; x < 96; x++) { if (rnd() < 0.58) put(x, y, 7); }
    }
    // 西外：町外れの森＆山賊エリア
    for (let y = 26; y < 62; y++) {
      for (let x = 0; x < 15; x++) { if (rnd() < 0.52) put(x, y, 7); }
    }
    // 南西：畑と風車の農村
    rect(2, 72, 16, 18, 4);
    rect(3, 73, 6, 5, 18); rect(11, 74, 5, 5, 18); rect(4, 82, 7, 5, 18);
    put(5, 79, 21); // 風車
    house(12, 82, 5, 4, 12);
    house(3, 88, 5, 4, 10);

    // === 2. 川（Swiftwater River）と南の海・港湾 ===
    // 南の海
    rect(22, 77, 52, 19, 0);
    // 砂浜・岸辺
    rect(20, 74, 56, 3, 5);
    rect(20, 77, 4, 15, 5);
    rect(72, 77, 4, 15, 5);
    // 西から流れて南の海へ注ぐ川
    rect(0, 64, 24, 5, 1);
    for (let x = 22; x <= 44; x++) {
      const cy = 66 + Math.floor((x - 22) * 0.45);
      rect(x, cy, 2, 5, 1);
    }
    rect(36, 73, 22, 5, 1);

    // === 3. 八角形の石造城壁＋8つの丸監視塔 ===
    const inOctagon = (x, y) => {
      if (x < 16 || x > 80 || y < 12 || y > 74) return false;
      if ((26 - x) + (22 - y) > 10) return false; // 左上斜め
      if ((x - 70) + (22 - y) > 10) return false; // 右上斜め
      if ((26 - x) + (y - 64) > 10) return false; // 左下斜め
      if ((x - 70) + (y - 64) > 10) return false; // 右下斜め
      return true;
    };
    for (let y = 12; y <= 74; y++) {
      for (let x = 16; x <= 80; x++) {
        if (!inOctagon(x, y)) continue;
        const onEdge = !inOctagon(x - 1, y) || !inOctagon(x + 1, y) || !inOctagon(x, y - 1) || !inOctagon(x, y + 1);
        if (onEdge) {
          if (T[at(x, y)] !== 1 && T[at(x, y)] !== 0) put(x, y, 8);
        }
      }
    }
    // 八角形の角に3×3監視塔を配置
    const towers = [[26,12],[70,12],[16,22],[80,22],[16,64],[80,64],[26,74],[70,74]];
    for (const [tx, ty] of towers) rect(tx - 1, ty - 1, 3, 3, 19);

    // === 4. 道路網・城門・石橋（建物配置より先に敷くので貫通しない！） ===
    // 十字大通り＋外街道
    rect(46, 0, 4, 78, 2);   // 南北中央大通り（北門〜中央広場〜港）
    rect(0, 45, 96, 4, 2);   // 東西中央大通り（西門〜中央広場〜東門）
    // 城内環状＆地区連絡通り
    rect(20, 30, 56, 3, 2);  // 北横通り
    rect(22, 60, 52, 3, 2);  // 南横通り
    rect(32, 30, 3, 33, 2);  // 西縦通り
    rect(61, 30, 3, 33, 2);  // 東縦通り
    // 南の港通り＆桟橋
    rect(24, 75, 48, 3, 5);
    rect(46, 67, 4, 11, 6);  // 中央港石橋（川を越えて港へ）
    rect(35, 62, 3, 14, 6);  // 商人橋
    rect(10, 48, 3, 26, 5);  // 西外〜南西農村への道
    rect(10, 63, 3, 7, 6);   // 西農村の石橋
    // 港の木製桟橋3本＋帆船3隻＋灯台
    rect(38, 77, 2, 11, 6);
    rect(47, 77, 2, 12, 6);
    rect(56, 77, 2, 11, 6);
    put(42, 83, 20); put(51, 85, 20); put(62, 82, 20);
    put(60, 76, 22); // 灯台

    // === 5. 中央市場広場（カラフルな露店テント＆噴水） ===
    rect(36, 34, 24, 24, 3);
    rect(47, 45, 2, 2, 23); // 中央噴水
    // 露店テントを広場の4区画に配置（中央通路を塞がない）
    const stalls = [
      [38,36],[42,36],[52,36],[56,36],
      [38,40],[56,40],[38,52],[56,52],
      [40,55],[54,55]
    ];
    for (const [sx, sy] of stalls) rect(sx, sy, 2, 2, 15);

    // === 6. 城壁内の各施設（すべて道路に囲まれた独立区画内） ===
    // 北西：王城（Castle Riverhaven）＋兵舎
    rect(30, 15, 13, 12, 8);
    rect(32, 17, 9, 8, 13);
    rect(30, 14, 3, 3, 19); rect(40, 14, 3, 3, 19); rect(35, 13, 3, 3, 19);
    put(36, 26, 14); rect(35, 27, 3, 3, 2); // 城門から北横通りへ
    house(22, 21, 6, 5, 12); // 兵舎

    // 北東左：光の大教会（Cathedral of Light）
    rect(52, 15, 10, 13, 13);
    rect(53, 22, 8, 6, 9);
    rect(55, 13, 4, 3, 13);
    put(57, 27, 14); rect(56, 28, 3, 2, 3);

    // 北東右：武闘大会コロシアム（Arena）
    disk(70, 23, 6, 13);
    disk(70, 23, 4, 5);
    rect(69, 28, 3, 2, 3);

    // 中段西：王立学校＆校庭（School）
    house(20, 34, 10, 6, 11, 5);
    rect(20, 40, 10, 4, 5); // 土の校庭

    // 下段西：酒場（Tavern）＆武器防具屋（Shops）
    house(20, 50, 5, 6, 12, 2); // 酒場
    house(26, 50, 5, 6, 10, 2); // 武器屋
    house(22, 57, 7, 3, 11, 3); // 防具屋

    // 中段東：住宅街（Residential Area）＋中庭
    house(66, 34, 5, 4, 10); house(72, 34, 5, 4, 12);
    house(66, 39, 5, 4, 11); house(72, 39, 5, 4, 10);

    // 下段東：師匠の道場（Dojo）＋稽古場＋民家
    house(66, 50, 7, 5, 12, 3);
    rect(66, 55, 7, 4, 5); // 稽古場
    house(74, 51, 4, 5, 10);

    // 最下段東：冒険者ギルド（Guild）
    house(53, 64, 8, 6, 11, 4);
    house(63, 64, 6, 5, 12); // 宿屋・図書館

    // 南港西端：海賊の入り江（Pirate Cove）
    house(24, 79, 6, 5, 12, 3);
    rect(23, 84, 8, 2, 5);
    rect(30, 82, 2, 7, 6);

    // 西の城壁外：山賊の根城（Bandit Camp）
    rect(4, 35, 9, 8, 5);
    rect(4, 35, 9, 1, 24);
    house(5, 36, 4, 3, 12);
    put(10, 38, 24); // 焚き火
    rect(8, 42, 2, 4, 5); // 西街道(y:45)へ直結

    // === 7. ランドマーク座標（すべて入口直前の通行可能タイル） ===
    const LANDMARKS = [
      { id: "capital", type: "capital", name: "中央市場広場", x: 47, y: 50, nationId: 1 },
      { id: "school",  type: "school",  name: "王立学校",     x: 25, y: 44, nationId: 1 },
      { id: "church",  type: "church",  name: "光の大教会",   x: 57, y: 30, nationId: 1 },
      { id: "master",  type: "master",  name: "師匠の道場",   x: 69, y: 48, nationId: 1 },
      { id: "tavern",  type: "tavern",  name: "酒場",         x: 22, y: 48, nationId: 1 },
      { id: "town",    type: "town",    name: "武器・防具屋", x: 28, y: 48, nationId: 1 },
      { id: "guild",   type: "guild",   name: "冒険者ギルド", x: 57, y: 62, nationId: 1 },
      { id: "arena",   type: "arena",   name: "武闘大会場",   x: 70, y: 30, nationId: 1 },
      { id: "pirate",  type: "pirate",  name: "海賊の入り江", x: 28, y: 76, nationId: 1 },
      { id: "bandit",  type: "bandit",  name: "山賊の根城",   x: 8,  y: 42, nationId: 0 },
      { id: "wild",    type: "wild",    name: "西の森",       x: 6,  y: 47, nationId: 0 },
      { id: "wild2",   type: "wild",    name: "東の深い森",   x: 86, y: 46, nationId: 0 }
    ];

    // 安全保証：ランドマーク足元は必ず通行可能に
    for (const lm of LANDMARKS) {
      if (!WALK[T[at(lm.x, lm.y)]]) put(lm.x, lm.y, 2);
    }

    const tileCanvases = buildTileCanvases();
    return { W, H, TS, T, WALK, LANDMARKS, tileCanvases };
  }

  window.TOWN_MAP_BUILDER = TOWN_MAP_BUILDER;

  // マイクロカーネル用プラグイン登録（world.jsと完全同一インターフェース）
  kernel.register('town_map', {
    init(k) {
      let map = null;
      let seed = 20261205;
      const CC = new Map();
      const OWNER = new Uint8Array(W * H);
      let mmBaseImage = null;

      function isWalkable(x, y) {
        if (!map) return false;
        return x >= 1 && y >= 1 && x < W - 1 && y < H - 1 && map.WALK[map.T[y * W + x]] === 1;
      }

      function findNearestLand(cx, cy, maxR = 40) {
        for (let r = 0; r < maxR; r++) {
          for (let dy = -r; dy <= r; dy++) {
            for (let dx = -r; dx <= r; dx++) {
              if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
              const tx = (cx + dx) | 0, ty = (cy + dy) | 0;
              if (isWalkable(tx, ty)) return { x: tx, y: ty };
            }
          }
        }
        return { x: 47, y: 50 };
      }

      function getChunk(cx, cy) {
        const key = cy * NC + cx;
        let c = CC.get(key);
        if (c) return c;
        c = document.createElement("canvas");
        c.width = c.height = CP;
        const ctx = c.getContext("2d");
        for (let ty = 0; ty < CH; ty++) {
          for (let tx = 0; tx < CH; tx++) {
            const wx = cx * CH + tx, wy = cy * CH + ty;
            const id = map.T[wy * W + wx];
            const v = ((wx * 7 + wy * 11 + seed) >>> 0) % 3;
            ctx.drawImage(map.tileCanvases[id][v], tx * TS, ty * TS);
          }
        }
        CC.set(key, c);
        return c;
      }

      function buildMinimap() {
        const im = new ImageData(128, 128);
        for (let py = 0; py < 128; py++) {
          for (let px = 0; px < 128; px++) {
            const wx = Math.min(W - 1, Math.floor((px / 128) * W));
            const wy = Math.min(H - 1, Math.floor((py / 128) * H));
            const hex = MM_COL[map.T[wy * W + wx]] || "#000000";
            const o = (py * 128 + px) * 4;
            im.data[o]     = parseInt(hex.slice(1, 3), 16);
            im.data[o + 1] = parseInt(hex.slice(3, 5), 16);
            im.data[o + 2] = parseInt(hex.slice(5, 7), 16);
            im.data[o + 3] = 255;
          }
        }
        mmBaseImage = im;
      }

      function getState() {
        return {
          W, H, TS, CH, CP, NC,
          seed,
          isTown: true,
          T: map.T,
          OWNER,
          landmarks: map.LANDMARKS,
          relations: {},
          getChunk,
          isWalkable,
          findNearestLand,
          getMinimapBase: () => mmBaseImage,
          computeNationAreas: () => ({ areas: { 1: 20, 2: 20, 3: 20, 4: 20, 5: 20 }, totalOwned: 100 })
        };
      }

      k.on('town:generate', ({ seed: sd } = {}) => {
        seed = (Number(sd) || (Math.random() * 1e6 | 0)) >>> 0;
        CC.clear();
        map = TOWN_MAP_BUILDER(seed);
        buildMinimap();
        k.emit('world:ready', getState());
      });

      k.on('world:query', req => {
        if (map && !req.result) req.result = getState();
      });
    }
  });
})();

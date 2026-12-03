(() => {
  'use strict';

  // ランク別カラーパレット（0:見習い / 1:基本 / 2:上級 / 3:王）
  const PAL = {
    0: { k: "#3a3a52", s: "#f6d9bd", w: "#f4f6fa", g: "#b4bcc9", r: "#e08a8a", b: "#7f9fe0", p: "#b08fd6", y: "#f5dc83", n: "#a8815f", e: "#86c093", d: "#5a4d72", c: "#9fe5ff" },
    1: { k: "#1b1b2f", s: "#f1c8a0", w: "#e8edf4", g: "#8c97aa", r: "#c23b3b", b: "#2f62c4", p: "#7b3fb5", y: "#f0c431", n: "#7a4a2a", e: "#3c8c4c", d: "#2c2040", c: "#55d6ff" },
    2: { k: "#12121f", s: "#efc093", w: "#fff4cf", g: "#c0c8d8", r: "#e0262e", b: "#1f4fd6", p: "#9a2fe0", y: "#ffd400", n: "#6a3a1a", e: "#1f9e3f", d: "#1a1030", c: "#2fe0ff" },
    3: { k: "#0a0a14", s: "#e8b88a", w: "#ffe9a8", g: "#d4af37", r: "#8b0f1a", b: "#14307f", p: "#4a1470", y: "#ffec6e", n: "#4a2810", e: "#0f5a2a", d: "#0c0618", c: "#aaf0ff" }
  };

  const RANK_NAMES = ["見習い", "基本", "上級", "王"];
  const ROT1 = { e: "b", b: "p", p: "r", r: "e" };
  const ROT2 = { e: "p", b: "r", p: "e", r: "b" };
  const MONSTER_RANKS = [
    { name: "通常", palette: 1, map: null, mult: 1.0 },
    { name: "上位", palette: 2, map: ROT1, mult: 1.85 },
    { name: "ボス", palette: 3, map: ROT2, mult: 3.1 }
  ];

  // 職業17種（8×8）
  const JOBS = {
    knight:       { id: "knight",       name: "騎士",         rank: 1, rows: ["...rr...","..gggg..","..gkkg..","..gggg..",".gwwwwg.",".gwbbwg.","..gwwg..","..kggk.."] },
    warrior:      { id: "warrior",      name: "戦士",         rank: 1, rows: ["..nnnn..","..ssss.w","..kssk.w",".rrrrrrw","srrnnrsy",".rrrrrr.","..nnnn..","..nn.nn."] },
    mage:         { id: "mage",         name: "魔法使い",     rank: 1, rows: ["...bb..y","..bbbb.n",".bbbbbbn","..kssk.n","..bbbb.n",".bbbbbbn",".bbbbbb.","..bbbb.."] },
    priest:       { id: "priest",       name: "僧侶",         rank: 1, rows: ["..wwww..",".wwwwww.",".wksskw.",".wwwwww.",".wwyyww.",".wyyyyw.",".wwyyww.","..gg.gg."] },
    thief:        { id: "thief",        name: "シーフ",       rank: 1, rows: ["..eeee..",".eeeeee.",".eksske.","..dddd..",".edddd.g","seddddeg","..dddd.n","..dd.dd."] },
    magic_knight: { id: "magic_knight", name: "魔法騎士",     rank: 1, rows: ["...pp...","..gggg..","..gkkg..",".pgwwgp.",".gwppwg.","pgwwwwgp","..gwwg..","..kggk.."] },
    magic_war:    { id: "magic_war",    name: "魔法戦士",     rank: 1, rows: ["..nnnn.c","..ssss.c","..kssk.c",".bbbbbbc","sbbppbsy",".bbbbbb.","..nnnn..","..nn.nn."] },
    demon_king:   { id: "demon_king",   name: "魔王",         rank: 3, rows: ["w.dddd.w","wddddddw",".drddrd.",".ddwwdd.","pppddppp","pppddppp",".pppppp.","..dddd.."] },
    dragon_king:  { id: "dragon_king",  name: "竜王",         rank: 3, rows: ["y.eeee.y",".eeeeee.",".ereere.","..ewwe..","ggeyyegg",".geeeeg.","..gggg..","..ee.ee."] },
    thief_king:   { id: "thief_king",   name: "盗賊王",       rank: 3, rows: [".y.yy.y.",".yyyyyy.",".dksskd.","..rrrr..",".dddddd.","sddyydds",".dddddd.","..dd.dd."] },
    archmage:     { id: "archmage",     name: "魔道士",       rank: 2, rows: ["...p...c","..pppp.n",".ppppppn","..kssk.n","..wwww.n",".ppppppn",".pppppp.","..pppp.."] },
    hero:         { id: "hero",         name: "勇者",         rank: 2, rows: ["..yyyy.w",".yyssyyw","..kssk.w",".bbwwbbw","sbbbbbsy","rbbyybbr",".rbbbbr.","..nn.nn."] },
    paladin:      { id: "paladin",      name: "聖騎士",       rank: 2, rows: ["...yy...","..wwww..","..wkkw..",".ywwwwy.",".wwyyww.","ywwwwwwy","..wwww..","..yggy.."] },
    thief_app:    { id: "thief_app",    name: "シーフ見習い", rank: 0, rows: ["........","..eeee..",".eeeeee.",".eksske.","..nnnn..",".snnnns.","..nnnn..","..nn.nn."] },
    warrior_app:  { id: "warrior_app",  name: "戦士見習い",   rank: 0, rows: ["........","..nnnn..","..kssk.n",".rrrrrrn","srrrrrsn",".rrrrrr.","..nnnn..","..nn.nn."] },
    priest_app:   { id: "priest_app",   name: "僧侶見習い",   rank: 0, rows: ["........","..wwww..",".wksskw.",".wwwwww.",".wnnnnw.",".wwwwww.","..wwww..","..gg.gg."] },
    bishop:       { id: "bishop",       name: "神官",         rank: 2, rows: ["...yy..y","..yyyy.n","..kssk.n",".wwwwwwn",".wyyyywn",".wwyywwn",".wwwwww.","..wwww.."] }
  };

  // モンスター11種（8×8）
  const MONSTERS = [
    { id: "slime",    name: "スライム",   basePow: 12, reward: 35,  rows: ["........","........","..eeee..",".ewweee.",".ekeeke.","eeeeeeee","eeeeeeee",".dddddd."] },
    { id: "goblin",   name: "ゴブリン",   basePow: 20, reward: 55,  rows: ["........","..eeee..","eeeeeeee",".ereere.","..ewwe.g",".nnnnnng","..nnnn.n","..ee.ee."] },
    { id: "bat",      name: "コウモリ",   basePow: 18, reward: 45,  rows: ["........","..d..d..","p.dddd.p","pprddrpp","pppddppp",".p.dd.p.","..p..p..","........"] },
    { id: "mushroom", name: "キノコ",     basePow: 24, reward: 65,  rows: ["..rrrr..",".rrwwrr.","rwrrrrwr","rrrrrrrr","..wwww..","..kwwk..","..wwww..","..ww.ww."] },
    { id: "wolf",     name: "オオカミ",   basePow: 32, reward: 85,  rows: ["........","....g.g.","g...gggg","gggggkgn","ggggggw.","gggggg..","g.g..g.g","k.k..k.k"] },
    { id: "skeleton", name: "スケルトン", basePow: 38, reward: 100, rows: ["..wwww..",".wwwwww.",".wkwwkw.","..wkkw..",".wwwwww.",".wkwwkw.","..wkkw..",".ww..ww."] },
    { id: "zombie",   name: "ゾンビ",     basePow: 44, reward: 115, rows: ["..dddd..","..eeee..",".ekeeke.","..ekke..","eebbbbee","e.bbbb.e","..nnnn..","..nn.nn."] },
    { id: "spider",   name: "クモ",       basePow: 50, reward: 130, rows: ["........","g......g",".g.pp.g.","..pppp..","ggprrpgg","..pppp..",".g.pp.g.","g......g"] },
    { id: "ghost",    name: "ゴースト",   basePow: 58, reward: 155, rows: ["..wwww..",".wwwwww.",".wkwwkw.",".wwkkww.","wwwwwwww","wwwwwwww","wwwwwwww","ww.ww.ww"] },
    { id: "orc",      name: "オーク",     basePow: 68, reward: 190, rows: ["..eeee..",".eeeeee.",".ekeeken",".ewkkwen","egggggen","eggnngen",".gggggg.","..ee.ee."] },
    { id: "mimic",    name: "ミミック",   basePow: 78, reward: 320, rows: ["........",".nnnnnn.","nynnnnyn","nwkwkwkn","nkrrrrkn","nnnyynnn","nnnnnnnn",".nn..nn."] }
  ];

  // ドラゴン（16×16）
  const DRAGON_ROWS = [
    ".....y....y.....","....yy....yy....","....krrrrrrk....","...krrrrrrrrk...",
    "n..krryrryrrk..n","nn.krrrrrrrrk.nn","nnkkrrwrrwrrkknn","nnnkkrrrrrrkknnn",
    "nnnnkrryyrrknnnn",".nnnkrryyrrknnn.","..nnkrryyrrknn..","...nkrryyrrkn...",
    "....krryyrrk....","...krrrrrrrrk...","...kr..rr..rk...","..kyy..rr..yyk.."
  ];

  // 拠点アイコン（8×8ドット絵で512×512世界と統一感）
  const LANDMARKS = {
    capital: ["..y..y..","k.g..g.k","kggggggk","kgwggwgk","kggggggk","kggkkggk","kggkkggk","kkkkkkkk"],
    town:    ["..r..b..",".rrrbbb.","krrkbbbk","kwwkwwwk","kwnkwkwk","kwwkwwwk","kkkkkkkk","........"],
    village: ["........","..nnnn..",".nnnnnn.",".kwwwwk.",".kwkkwk.",".kwwwwk.",".kkkkkk.",".eeeeee."],
    dungeon: ["..kkkk..",".kggggk.","kggkkggk","kgkkkkgg","kgkkkkgg","kgkkkkgg","kggkkggk","kkkkkkkk"],
    shrine:  ["..yyyy..",".yyyyyy.","..kcck..",".kwwwwk.",".kwccwk.",".kwwwwk.","kggggggk","kkkkkkkk"],
    bandit:  ["..k..k..",".krrrrk.",".krwwrk.","..krrk..",".nnnnnn.","nnynnnyn","nnnnnnnn","........"]
  };

  // 目印カラー
  const MK = {
    ally: "#55d6ff",
    rival: "#f4c542",
    enemy: "#ff4a4a",
    neutral: "#aab3c0",
    arrow: "#ff2d2d",
    sel: "#ffffff"
  };

  // スプライトキャッシュ生成
  const CACHE = new Map();

  function buildRawCanvas(rows, pal, map) {
    const n = rows.length;
    const cv = document.createElement("canvas");
    cv.width = cv.height = n;
    const ctx = cv.getContext("2d");
    rows.forEach((row, y) => {
      for (let x = 0; x < n; x++) {
        let ch = row[x];
        if (map && map[ch]) ch = map[ch];
        if (ch && pal[ch]) {
          ctx.fillStyle = pal[ch];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    });
    return cv;
  }

  // 12×12 マーカー付きスプライト生成（リング・赤い▼点滅・選択白枠）
  function getMarkedSprite(key, rows, pal, map, opts = {}) {
    const cacheKey = `${key}|${opts.ring || ""}|${opts.arrow ? 1 : 0}|${opts.sel ? 1 : 0}`;
    if (CACHE.has(cacheKey)) return CACHE.get(cacheKey);

    const cv = document.createElement("canvas");
    cv.width = cv.height = 12;
    const ctx = cv.getContext("2d");
    const P1 = (c, x, y) => { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); };

    if (opts.ring) {
      [[2,9],[9,9],[3,10],[4,10],[5,10],[6,10],[7,10],[8,10]].forEach(p => P1(opts.ring, p[0], p[1]));
    }
    rows.forEach((row, y) => {
      for (let x = 0; x < 8; x++) {
        let ch = row[x];
        if (map && map[ch]) ch = map[ch];
        if (ch && pal[ch]) P1(pal[ch], x + 2, y + 2);
      }
    });
    if (opts.arrow) {
      [[4,0],[5,0],[6,0],[7,0],[5,1],[6,1]].forEach(p => P1(MK.arrow, p[0], p[1]));
    }
    if (opts.sel) {
      [[0,0],[1,0],[0,1],[10,0],[11,0],[11,1],[0,10],[0,11],[1,11],[11,10],[11,11],[10,11]].forEach(p => P1(MK.sel, p[0], p[1]));
    }

    CACHE.set(cacheKey, cv);
    return cv;
  }

  function getJobSprite(jobId, rankOverride, opts = {}) {
    const j = JOBS[jobId] || JOBS.warrior_app;
    const r = rankOverride !== undefined ? rankOverride : j.rank;
    return getMarkedSprite(`j:${j.id}:${r}`, j.rows, PAL[r] || PAL[1], null, opts);
  }

  function getMonsterSprite(monIdx, mRankIdx, opts = {}) {
    const m = MONSTERS[monIdx] || MONSTERS[0];
    const mr = MONSTER_RANKS[mRankIdx] || MONSTER_RANKS[0];
    return getMarkedSprite(`m:${m.id}:${mRankIdx}`, m.rows, PAL[mr.palette], mr.map, opts);
  }

  const DRAGON_CANVAS = {
    1: buildRawCanvas(DRAGON_ROWS, PAL[1], null),
    2: buildRawCanvas(DRAGON_ROWS, PAL[2], ROT1),
    3: buildRawCanvas(DRAGON_ROWS, PAL[3], ROT2)
  };

  const LANDMARK_CANVAS = {};
  for (const [k, rows] of Object.entries(LANDMARKS)) {
    LANDMARK_CANVAS[k] = buildRawCanvas(rows, PAL[1], null);
  }

  window.SPRITES = {
    PAL,
    RANK_NAMES,
    MONSTER_RANKS,
    JOBS,
    MONSTERS,
    MK,
    DRAGON_CANVAS,
    LANDMARK_CANVAS,
    getJobSprite,
    getMonsterSprite,
    getRawJobCanvas(jobId, rankOverride) {
      const j = JOBS[jobId] || JOBS.warrior_app;
      const r = rankOverride !== undefined ? rankOverride : j.rank;
      const key = `raw:${j.id}:${r}`;
      if (!CACHE.has(key)) CACHE.set(key, buildRawCanvas(j.rows, PAL[r] || PAL[1], null));
      return CACHE.get(key);
    }
  };
})();

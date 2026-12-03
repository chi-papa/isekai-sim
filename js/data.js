(() => {
  'use strict';

  window.GAME_DATA = {
    SEASONS: ["春", "夏", "秋", "冬"],

    names: {
      first: ["アルト","リナ","カイル","セラ","レオン","ミア","ゼノ","ノア","ルカ","エリス","バル","フィナ","シオン","ガロ","ユナ","ハルト","クロエ","ヴァイス"],
      last:  ["フォン","クロウ","シルヴァ","ヴァル","アッシュ","ルミナス","アイアン","リーフ","ストーム","グレイ","ノヴァ","ベル"]
    },

    nations: [
      { id: 1, key: "astria",   name: "アストリア王国", short: "アストリア", color: "#3b82f6", religion: "☀️太陽教会" },
      { id: 2, key: "silvania", name: "森王国シルヴァ", short: "シルヴァ",   color: "#22c55e", religion: "🌿精霊聖堂" },
      { id: 3, key: "galdo",    name: "獣人連邦ガルド", short: "ガルド",     color: "#ef4444", religion: "🔥炎の盟約" },
      { id: 4, key: "venetia",  name: "商業都市ヴェネ", short: "ヴェネ",     color: "#eab308", religion: "☀️太陽教会" },
      { id: 5, key: "arcana",   name: "魔導帝国アルカ", short: "アルカ",     color: "#a855f7", religion: "🔮星辰教会" }
    ],

    /* =========================================================
       拡張しやすい標準フォーマット（mods でゲーム影響を簡単調整）
       mods: { pow, def, hp, mp, gold, exp, lifeAdd, luck }
    ========================================================= */
    genders: [
      { id: "male",    name: "男性",       icon: "♂", mods: { pow: 1.04, hp: 1.04 } },
      { id: "female",  name: "女性",       icon: "♀", mods: { mp: 1.06, luck: 4 } },
      { id: "neutral", name: "ニュートラル", icon: "✦", mods: { exp: 1.06, gold: 1.05 } }
    ],

    races: [
      { id: "human", name: "人間",     lifespan: [72, 88],   mods: { exp: 1.08, gold: 1.10 } },
      { id: "elf",   name: "エルフ",   lifespan: [115, 148], mods: { mp: 1.25, pow: 1.06, def: 0.95 } },
      { id: "beast", name: "獣人",     lifespan: [64, 78],   mods: { pow: 1.18, hp: 1.10, def: 1.05 } },
      { id: "dwarf", name: "ドワーフ", lifespan: [85, 108],  mods: { def: 1.22, hp: 1.15, gold: 1.12 } }
    ],

    roles: [
      { id: "vanguard", name: "前衛（剣士系）", jobId: "warrior_app", desc: "高いHPと物理技で前線を張る", mods: { pow: 1.10, hp: 1.12 } },
      { id: "rogue",    name: "遊撃（盗賊系）", jobId: "thief_app",   desc: "金運・幸運が高く宝箱やレアに強い", mods: { gold: 1.20, luck: 10 } },
      { id: "mystic",   name: "術師（聖職・魔導）", jobId: "priest_app", desc: "回復魔法と攻撃魔法を使いこなす", mods: { mp: 1.30, def: 1.05 } }
    ],

    personalities: [
      { id: "hot",   name: "熱血",     mods: { pow: 1.08, exp: 1.05 }, compat: { hot: 5, cool: 10, chill: 18, bold: -12 } },
      { id: "cool",  name: "クール",   mods: { def: 1.08, mp: 1.06 },  compat: { hot: 10, cool: 8, chill: 14, bold: 4 } },
      { id: "chill", name: "のんびり", mods: { lifeAdd: 6, gold: 1.05 }, compat: { hot: 18, cool: 14, chill: 15, bold: 6 } },
      { id: "bold",  name: "野心家",   mods: { pow: 1.10, gold: 1.12 }, compat: { hot: -12, cool: 4, chill: 6, bold: -16 } }
    ],

    personalityNames: { hot: "熱血", cool: "クール", chill: "のんびり", bold: "野心家" },

    cheats: [
      { id: "weed",    name: "雑草と会話",       rarity: "N",  desc: "草の愚痴を聞き、薬草や抜け道に気づく。", mods: { pow: 1.04, gold: 1.06, lifeAdd: 2, luck: 5 } },
      { id: "tea",     name: "常時適温のお茶",   rarity: "N",  desc: "いつでも美味しいお茶で心身が癒える。", mods: { hp: 1.08, mp: 1.08, lifeAdd: 6 } },
      { id: "sense",   name: "宝の匂いがわかる", rarity: "R",  desc: "迷宮の宝箱やレア装備の気配を察知する。", mods: { gold: 1.30, luck: 18, pow: 1.08 } },
      { id: "stomach", name: "無限の胃袋",       rarity: "R",  desc: "何でも消化して強靭な肉体を作る。", mods: { hp: 1.25, def: 1.15, pow: 1.15, lifeAdd: 8 } },
      { id: "sword",   name: "剣聖の直感",       rarity: "SR", desc: "刃の軌道を見切り会心の一撃を放つ。", mods: { pow: 1.42, exp: 1.15, lifeAdd: 4 } },
      { id: "mana",    name: "魔力暴走体質",     rarity: "SR", desc: "規格外の魔力を秘めるが寿命を削る。", mods: { pow: 1.48, mp: 1.50, lifeAdd: -4 } },
      { id: "gold",    name: "黄金の商才",       rarity: "SR", desc: "あらゆる商談と報酬が跳ね上がる。", mods: { gold: 1.65, luck: 15, pow: 1.12 } },
      { id: "godfav",  name: "星辰の導き",       rarity: "UR", desc: "星の巡りに愛され全能力が飛躍する。", mods: { pow: 1.65, def: 1.25, exp: 1.30, gold: 1.45, lifeAdd: 16, luck: 25 } },
      { id: "eternal", name: "不老の昼寝",       rarity: "UR", desc: "眠るだけで老いも傷も癒える究極体質。", mods: { hp: 1.35, pow: 1.45, lifeAdd: 30 } }
    ],

    orders: [
      { id: "town",    name: "🏘️ 町暮らし・買物", desc: "町で鍛錬・勉強・武器防具の買い物を楽しむ", mods: { gold: 1.08 } },
      { id: "guild",   name: "📜 ギルド＆パーティ", desc: "ギルドで仲間を集め依頼達成・ランク昇格を狙う", mods: { exp: 1.10 } },
      { id: "church",  name: "⛪ 教会巡礼・祈り",   desc: "教会で回復と祈りを捧げ、信仰と長寿を高める", mods: { def: 1.08, mp: 1.10 } },
      { id: "hunt",    name: "⚔️ 魔物討伐の旅",   desc: "周囲のモンスターを技と魔法で狩りまくる", mods: { pow: 1.08 } },
      { id: "dungeon", name: "🕳️ 1F迷宮・火山・隕石", desc: "迷宮や火山・隕石跡へ挑み超レア装備を狙う", mods: { luck: 10 } },
      { id: "war",     name: "🛡️ 国家従軍・制圧", desc: "所属国の戦争へ参戦し敵領土を塗り替える", mods: { pow: 1.12 } },
      { id: "rival",   name: "🔥 ライバル追跡",   desc: "ライバルを追いかけ直接対決で切磋琢磨", mods: { exp: 1.15 } },
      { id: "dragon",  name: "🐉 古龍討伐の旅",   desc: "16×16の古龍を追跡し伝説の討伐を目指す", mods: { pow: 1.15 } }
    ],

    // 1フロア制ダンジョン定義（registry経由で後から自由に追加可能）
    dungeons: [
      { id: "ancient_ruin", name: "古代の石迷宮",   floorColor: "#1b1d33", wallColor: "#323556", diff: 1.0, gold: 240, exp: 55, rareSource: null },
      { id: "goblin_den",   name: "苔むした洞窟",   floorColor: "#17261f", wallColor: "#2d4a3a", diff: 0.9, gold: 190, exp: 45, rareSource: null },
      { id: "magma_cavern", name: "紅蓮の溶岩洞",   floorColor: "#2c1718", wallColor: "#542628", diff: 1.45,gold: 420, exp: 85, rareSource: "volcano" },
      { id: "star_vault",   name: "星鉄の封印回廊", floorColor: "#1d1633", wallColor: "#3f2e6b", diff: 1.75,gold: 620, exp: 110,rareSource: "meteor" }
    ],

    // パーティ内人間ドラマ定義（registry経由で追加可能）
    partyEvents: [
      {
        id: "campfire", name: "焚き火トーク", minAff: 20, maxAff: 100, weight: 28,
        affDelta: 10, hpHeal: 0.25,
        heroBubble: "🍖うまいな！", mateBubble: "😆最高だね！",
        log: "🏕️【パーティ】{hero}と{mate}は焚き火を囲んで語り合い、絆が深まった。"
      },
      {
        id: "quarrel", name: "方針のケンカ", minAff: 0, maxAff: 72, weight: 22,
        affDelta: -14,
        heroBubble: "💢なんだと！", mateBubble: "😤やってられるか！",
        log: "💢【ケンカ】{hero}と{mate}がルート選びで激しく言い争った…（仲良し度ダウン）"
      },
      {
        id: "combo_train", name: "連携特訓", minAff: 35, maxAff: 100, weight: 22,
        affDelta: 8, powBonus: 2,
        heroBubble: "⚔️息ピッタリ！", mateBubble: "✨任せろ！",
        log: "⚔️【連携】{hero}と{mate}が息の合った連携技を編み出した！（戦力+2）"
      },
      {
        id: "romance", name: "恋仲に発展", minAff: 75, maxAff: 100, requireNotLover: true, weight: 30,
        affDelta: 15, becomeLover: true, hpHeal: 0.5,
        heroBubble: "😳ずっと一緒だ", mateBubble: "💕好きです…！",
        log: "💘【恋仲】度重なる冒険を経て、{hero}と{mate}はついに恋人同士になった！！"
      },
      {
        id: "lover_gift", name: "恋人の差し入れ", minAff: 75, maxAff: 100, requireLover: true, weight: 26,
        affDelta: 6, hpHeal: 0.4, goldBonus: 80,
        heroBubble: "💕ありがとう！", mateBubble: "🍱無理しないでね",
        log: "💕【恋仲】恋人の{mate}が手料理と差し入れをくれ、{hero}は元気を取り戻した！"
      },
      {
        id: "breakup", name: "仲間割れ・脱退", minAff: 0, maxAff: 18, weight: 45,
        leaveParty: true,
        heroBubble: "😢待ってくれ…", mateBubble: "💔もう限界だ！",
        log: "💔【仲間割れ】関係が悪化しきった{mate}がパーティを去ってしまった…"
      }
    ],

    jobMeta: {
      warrior_app:  { pow: 12, def: 6,  hp: 45,  mp: 10, inc: 30, next: ["warrior", "knight", "magic_war"], reqLv: 4,  skills: ["強斬り"], spells: [] },
      thief_app:    { pow: 11, def: 5,  hp: 38,  mp: 12, inc: 38, next: ["thief"],                          reqLv: 4,  skills: ["急所突き"], spells: [] },
      priest_app:   { pow: 10, def: 5,  hp: 40,  mp: 24, inc: 32, next: ["priest", "mage"],                 reqLv: 4,  skills: [], spells: ["ヒール"] },

      warrior:      { pow: 26, def: 14, hp: 90,  mp: 16, inc: 55, next: ["hero", "paladin"],                reqLv: 11, skills: ["強斬り","旋風斬"], spells: [] },
      knight:       { pow: 28, def: 20, hp: 105, mp: 18, inc: 65, next: ["paladin", "hero"],                reqLv: 11, skills: ["強斬り","鉄壁ガード"], spells: [] },
      magic_war:    { pow: 30, def: 15, hp: 88,  mp: 34, inc: 62, next: ["hero", "archmage"],               reqLv: 11, skills: ["魔刃斬"], spells: ["ファイア"] },
      magic_knight: { pow: 32, def: 19, hp: 100, mp: 36, inc: 70, next: ["paladin", "archmage"],            reqLv: 11, skills: ["魔刃斬","鉄壁ガード"], spells: ["サンダー"] },
      mage:         { pow: 28, def: 10, hp: 70,  mp: 58, inc: 65, next: ["archmage", "magic_knight"],       reqLv: 11, skills: [], spells: ["ファイア","サンダー"] },
      priest:       { pow: 22, def: 13, hp: 82,  mp: 55, inc: 60, next: ["bishop", "paladin"],              reqLv: 11, skills: [], spells: ["ヒール","聖なる祈り"] },
      thief:        { pow: 25, def: 11, hp: 76,  mp: 22, inc: 78, next: ["thief_king"],                     reqLv: 14, skills: ["急所突き","影分身"], spells: [] },

      hero:         { pow: 64, def: 34, hp: 185, mp: 60, inc: 130, next: ["dragon_king"],                   reqLv: 22, skills: ["旋風斬","蒼穹一閃"], spells: ["ヒール","サンダー"] },
      paladin:      { pow: 58, def: 44, hp: 200, mp: 55, inc: 125, next: ["dragon_king"],                   reqLv: 22, skills: ["鉄壁ガード","聖光剣"], spells: ["ヒール","聖なる祈り"] },
      archmage:     { pow: 62, def: 22, hp: 135, mp: 120,inc: 135, next: ["demon_king"],                    reqLv: 22, skills: [], spells: ["ファイア","サンダー","メテオ"] },
      bishop:       { pow: 50, def: 28, hp: 155, mp: 115,inc: 120, next: ["dragon_king"],                   reqLv: 22, skills: [], spells: ["ヒール","大回復","聖なる祈り"] },

      dragon_king:  { pow: 118,def: 60, hp: 320, mp: 110,inc: 240, next: [], reqLv: 99, skills: ["蒼穹一閃","竜王覇斬"], spells: ["大回復","メテオ"] },
      demon_king:   { pow: 124,def: 54, hp: 300, mp: 160,inc: 230, next: [], reqLv: 99, skills: ["暗黒滅裂"], spells: ["メテオ","地獄の業火"] },
      thief_king:   { pow: 98, def: 42, hp: 240, mp: 70, inc: 280, next: [], reqLv: 99, skills: ["影分身","幻影乱舞"], spells: ["ヒール"] }
    },

    skills: {
      "強斬り":     { mult: 1.35, mp: 4,  color: "#ffd400" },
      "急所突き":   { mult: 1.40, mp: 4,  color: "#52d18a" },
      "旋風斬":     { mult: 1.55, mp: 8,  color: "#ff9f43" },
      "鉄壁ガード": { mult: 1.25, mp: 6,  color: "#7de2ff", defBoost: true },
      "魔刃斬":     { mult: 1.60, mp: 10, color: "#c58bff" },
      "影分身":     { mult: 1.65, mp: 9,  color: "#52d18a" },
      "蒼穹一閃":   { mult: 2.00, mp: 16, color: "#55d6ff" },
      "聖光剣":     { mult: 1.95, mp: 16, color: "#fff3a8" },
      "竜王覇斬":   { mult: 2.40, mp: 24, color: "#ffd400" },
      "暗黒滅裂":   { mult: 2.45, mp: 24, color: "#ff4a5a" },
      "幻影乱舞":   { mult: 2.20, mp: 18, color: "#c58bff" }
    },

    spells: {
      "ファイア":   { kind: "atk",  mult: 1.55, mp: 8,  color: "#ff6b4a" },
      "サンダー":   { kind: "atk",  mult: 1.70, mp: 11, color: "#ffe066" },
      "メテオ":     { kind: "atk",  mult: 2.35, mp: 24, color: "#ff4a5a" },
      "地獄の業火": { kind: "atk",  mult: 2.50, mp: 26, color: "#c58bff" },
      "ヒール":     { kind: "heal", healPct: 0.45, mp: 8,  color: "#4cd97b" },
      "大回復":     { kind: "heal", healPct: 0.85, mp: 16, color: "#7de2ff" },
      "聖なる祈り": { kind: "pray", healPct: 0.35, mp: 10, color: "#fff3a8" }
    },

    weapons: [
      { id: "bronze",   name: "青銅の剣",         rarity: "N",    icon: "🗡️", cost: 130,  pow: 10, shop: true },
      { id: "iron",     name: "鋼のロングソード", rarity: "N",    icon: "⚔️", cost: 320,  pow: 22, shop: true },
      { id: "rune",     name: "ルーンの魔杖剣",   rarity: "R",    icon: "🪄", cost: 680,  pow: 40, shop: true },
      { id: "mithril",  name: "ミスリル聖刃",     rarity: "SR",   icon: "💎", cost: 1400, pow: 68, shop: true },
      { id: "flame",    name: "紅蓮火山の業炎剣", rarity: "UR",   icon: "🔥", cost: 0,    pow: 96, shop: false, source: "volcano" },
      { id: "stariron", name: "隕鉄の星剣",       rarity: "MYTH", icon: "☄️", cost: 0,    pow: 128, shop: false, source: "meteor" },
      { id: "dragon_b", name: "竜殺しの神剣",     rarity: "MYTH", icon: "👑", cost: 0,    pow: 140, shop: false, source: "dragon" }
    ],

    armors: [
      { id: "leather",  name: "革の胸当て",       rarity: "N",    icon: "🦺", cost: 120,  def: 8,  hp: 20, shop: true },
      { id: "chain",    name: "鎖帷子",           rarity: "N",    icon: "🛡️", cost: 300,  def: 18, hp: 45, shop: true },
      { id: "silver_a", name: "白銀の騎士鎧",     rarity: "R",    icon: "⚜️", cost: 650,  def: 32, hp: 80, shop: true },
      { id: "mith_a",   name: "ミスリル聖鎧",     rarity: "SR",   icon: "💠", cost: 1350, def: 52, hp: 130, shop: true },
      { id: "magma_a",  name: "黒曜火山の炎鎧",   rarity: "UR",   icon: "🌋", cost: 0,    def: 76, hp: 190, shop: false, source: "volcano" },
      { id: "aegis",    name: "星屑のイージス",   rarity: "MYTH", icon: "✨", cost: 0,    def: 105,hp: 260, shop: false, source: "meteor" }
    ],

    guildRanks: [
      { rank: "F", pts: 0,   bonus: 0 },
      { rank: "E", pts: 25,  bonus: 6 },
      { rank: "D", pts: 70,  bonus: 14 },
      { rank: "C", pts: 140, bonus: 26 },
      { rank: "B", pts: 240, bonus: 42 },
      { rank: "A", pts: 380, bonus: 65 },
      { rank: "S", pts: 560, bonus: 95 }
    ],

    chapters: [
      { num: 1, title: "第1章：見習いの旅立ち",   goal: "Lv.5到達 または 最初の転職を果たす", rewardGold: 250, rewardPow: 8 },
      { num: 2, title: "第2章：仲間とライバル",   goal: "ギルドで仲間加入、またはライバル遭遇", rewardGold: 500, rewardPow: 15 },
      { num: 3, title: "第3章：迷宮踏破と覚醒",   goal: "1Fダンジョン踏破 または ランク2上級職へ覚醒", rewardGold: 900, rewardPow: 24 },
      { num: 4, title: "第4章：天変地異と大戦",   goal: "敵領土を制圧、または古龍/レア装備を獲得", rewardGold: 1500, rewardPow: 38 },
      { num: 5, title: "最終章：伝説の王へ",      goal: "ランク3（王）へ到達、または伝説を次世代へ継承", rewardGold: 3000, rewardPow: 60 }
    ],

    dialogues: {
      born: {
        hot:   ["よっしゃ、異世界だ！暴れるぞ！", "最高の人生にしてやるぜ！"],
        cool:  ["…ここが新しい世界か。悪くない", "状況把握から始めよう"],
        chill: ["わあ、広い草原〜のんびり行こう", "まずは美味しいもの食べたいな"],
        bold:  ["この大陸、いつか俺が頂点に立つ", "フッ、面白い盤面じゃないか"]
      },
      town_train: {
        hot:   ["はぁっ！まだまだ鍛えるぞ！", "新しい技の感覚を掴んだぜ！"],
        cool:  ["型を崩すな…次の一撃だ", "無駄な動きを削ぎ落とす"],
        chill: ["よいしょ、無理せずコツコツと", "素振りしたらお腹すいたな〜"],
        bold:  ["強さこそが全てを従える", "雑魚に遅れは取らん"]
      },
      town_study: {
        hot:   ["なるほど！魔法の理屈が分かってきた！", "頭も鍛えて最強になるぜ！"],
        cool:  ["古文書に面白い術式があるな", "知識は剣より鋭い武器になる"],
        chill: ["ふむふむ、この魔導書わかりやすい", "図書館って落ち着くなあ"],
        bold:  ["国の歴史と弱点を把握しておくか", "支配者に教養は不可欠だ"]
      },
      town_rest: {
        hot:   ["うめぇ！酒場の肉は最高だ！", "よし、体力全回復だぜ！"],
        cool:  ["たまの休息も任務のうちだ", "静かな一杯が沁みるな"],
        chill: ["ふわぁ…昼寝日和だねぇ", "ここのお茶、ちょうどいい温度〜"],
        bold:  ["酒場ほど情報が集まる場所はない", "今宵の勝利に乾杯だ"]
      },
      buy: {
        hot:   ["{item}ゲット！早く試したいぜ！", "こいつが俺の新しい相棒だ！"],
        cool:  ["{item}か…手によく馴染む", "いい装備を手に入れた"],
        chill: ["わーい、{item}買っちゃった！", "これで旅も安心だね〜"],
        bold:  ["{item}…俺に相応しい逸品だ", "金は力に変えてこそ価値がある"]
      },
      rare: {
        hot:   ["すげぇ！！伝説の{item}を見つけたぞ！！", "なんだこの輝きは…最強だ！"],
        cool:  ["これは…{item}。歴史に名を残す逸品だ", "途方もない魔力を感じるな"],
        chill: ["えっ！？キラキラの{item}拾っちゃった！", "これ、すっごく珍しいやつだよね！"],
        bold:  ["フハハ！{item}が俺を選んだか！", "天運は完全に我にあり！"]
      },
      pray: {
        hot:   ["神よ、みんなの無事を頼むぜ！", "教会に来ると気が引き締まるな！"],
        cool:  ["…静かに祈りを捧げよう", "心が澄み渡っていくな"],
        chill: ["神様、今日も平和でありますように〜", "教会の鐘の音、癒やされるなあ"],
        bold:  ["神の法則すら見極めてみせる", "祈りもまた力のうちだ"]
      },
      guild: {
        hot:   ["ギルド依頼完了！いい仕事したぜ！", "次のデカい依頼はどこだ！"],
        cool:  ["依頼達成。報酬を受け取ろう", "ギルドの評価も上がってきたな"],
        chill: ["おつかい完了〜みんな喜んでたよ", "ギルドって賑やかで楽しいね"],
        bold:  ["ギルドの名声も俺のものだ", "最高ランクまで一気に駆け上がる"]
      },
      dungeon_clear: {
        hot:   ["迷宮ゴール到達！お宝ざくざくだぜ！", "やったな！見事完全踏破だ！"],
        cool:  ["ゴール確認。無事踏破完了だ", "収穫は上々だな"],
        chill: ["わーいゴールだぁ！帰って休もう〜", "迷宮探検ドキドキしたね！"],
        bold:  ["この迷宮も俺の庭同然よ！", "最奥の宝、確かに頂戴した"]
      },
      classup: {
        hot:   ["うおお！【{job}】に覚醒したぜ！", "新しい技と魔法が溢れてくる！！"],
        cool:  ["これが【{job}】の境地か…", "一つ上の領域へ至ったな"],
        chill: ["えへへ、【{job}】になれちゃった", "なんだか服が豪華になったね！"],
        bold:  ["見ろ！【{job}】の誕生だ！", "王座へまた一歩近づいたな"]
      },
      rival_win: {
        hot:   ["{target}！いい勝負だったぜ！", "俺の勝ちだ！またやろうな！"],
        cool:  ["{target}、まだ俺には届かないな", "実力差は明白だ"],
        chill: ["勝っちゃった〜{target}も強いね", "またお茶でも飲みながら話そうよ"],
        bold:  ["{target}よ、俺の踏み台になれ！", "ハハハ！器が違うのだよ"]
      },
      rival_lose: {
        hot:   ["くそっ、{target}…次は絶対勝つ！", "燃えてきた！もっと鍛えるぞ！"],
        cool:  ["…{target}、見事な一撃だ", "次は同じ手は食わない"],
        chill: ["あちゃー、{target}強すぎ〜", "まいったな、教会で休んでこよっと"],
        bold:  ["屈辱だ…{target}、覚えておけ！", "この借り、必ず倍にして返す"]
      },
      boss: {
        hot:   ["強敵撃破！俺に敵なしだ！", "ふぅ、やりごたえがあったぜ！"],
        cool:  ["脅威を排除した", "大物だったが、詰めが甘いな"],
        chill: ["ふう〜びっくりしたぁ…勝てた！", "お宝いっぱい落ちてる〜"],
        bold:  ["俺の武名を上げる良い獲物だ", "この程度、朝飯前よ"]
      },
      dragon_win: {
        hot:   ["やったぞ！！古龍を倒した！！", "伝説の始まりだあああ！！"],
        cool:  ["古龍討伐完了。…手が震えるな", "神話に名を刻んだか"],
        chill: ["すごい！ドラゴン倒せちゃった！", "みんな喜んでくれるかな〜"],
        bold:  ["龍すら俺にひれ伏したか！", "我が名よ、大陸中に響き渡れ！"]
      },
      dragon_lose: {
        hot:   ["ぐっ…化け物め！必ずリベンジする！", "熱い…教会で回復して出直すぞ！"],
        cool:  ["…桁違いだ。今は撤退する", "次の対策を練らねばな"],
        chill: ["ひゃああ！焦げちゃう〜逃げろー！", "さすがに大きすぎたね…"],
        bold:  ["チッ…古龍め、次は首を刎ねてやる", "一時撤退だ！"]
      },
      conquer: {
        hot:   ["この地は俺たちがいただくぜ！", "国の旗を掲げろ！！"],
        cool:  ["戦線を押し上げた。次へ進む", "制圧完了だ"],
        chill: ["ここもみんなの町になるんだね", "平和になるといいなあ"],
        bold:  ["地図を俺の色に塗り替えてやる！", "領土拡大！素晴らしい眺めだ"]
      },
      god: {
        hot:   ["空が光った！？神の法則が動いたのか！", "おおっ、不思議な風が吹いてるぜ！"],
        cool:  ["…世界の理（ことわり）が揺らいだな", "神の気まぐれか…見届けよう"],
        chill: ["わあ、空からキラキラが降ってきた〜", "世界って不思議だねえ"],
        bold:  ["神の法則か…ならばそれも利用するまで", "時代が動く音がするな"]
      },
      old: {
        hot:   ["へへっ、まだまだ現役だぜ…たぶんな", "いい人生だった、最後まで走り抜くぞ"],
        cool:  ["ずいぶん遠くまで歩いたものだ", "そろそろ次世代に託す頃合いか"],
        chill: ["陽だまりが気持ちいい歳になったね", "たくさんの思い出ができたなあ"],
        bold:  ["我が覇道に一片の悔いなし", "この伝説、次の代へ刻みつけてやる"]
      },
      death: {
        hot:   ["最高の冒険だったぜ…また次の世界で！"],
        cool:  ["…静かな終わりだ。悪くない人生だった"],
        chill: ["みんなありがとう…おやすみなさい…"],
        bold:  ["我が魂は不滅だ…次世代でまた覇を唱えん"]
      }
    }
  };

  window.GAME_UTIL = {
    pick: arr => arr[Math.floor(Math.random() * arr.length)],
    randInt: (lo, hi) => Math.floor(Math.random() * (hi - lo + 1)) + lo,
    clamp: (v, lo, hi) => Math.max(lo, Math.min(hi, v))
  };
})();

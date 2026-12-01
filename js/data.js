(() => {
  'use strict';

  // データ定義（JSON互換形式 — ロジックを触らずに追加・編集可能）
  window.GAME_DATA = {
    "names": {
      "first": ["アルト", "リナ", "カイル", "セラ", "レオン", "ミア", "ゼノ", "ノア", "ルカ", "エリス", "バル", "フィナ", "シオン", "ガロ", "ユナ", "ハルト"],
      "last": ["フォン", "クロウ", "シルヴァ", "ヴァル", "アッシュ", "ルミナス", "アイアン", "リーフ", "ストーム", "グレイ", "ノヴァ", "ベル"]
    },
    "countries": [
      { "id": "astria", "name": "アストリア王国", "desc": "騎士と王道が栄える人類の中央大国。", "incomeMod": 1.05, "favJobs": ["knight", "sword", "priest", "hero"] },
      { "id": "silvania", "name": "森王国シルヴァニア", "desc": "精霊と古樹に守られた長寿の郷。", "incomeMod": 0.95, "favJobs": ["archer", "mage", "alchemist", "scholar"] },
      { "id": "galdo", "name": "獣人連邦ガルド", "desc": "力と誇りを重んじる荒野の部族連合。", "incomeMod": 1.0, "favJobs": ["sword", "smith", "fisher", "pirate"] },
      { "id": "venetia", "name": "商業都市ヴェネティア", "desc": "金貨がすべてを語る自由貿易の都。", "incomeMod": 1.25, "favJobs": ["merchant", "thief", "cook", "bard"] },
      { "id": "arcana", "name": "魔導帝国アルカナ", "desc": "天才魔術師たちが覇を競う魔法先進国。", "incomeMod": 1.15, "favJobs": ["mage", "scholar", "alchemist", "doctor"] }
    ],
    "races": [
      { "id": "human", "name": "人間", "lifespan": [65, 88], "favJobs": ["merchant", "knight", "hero", "farmer", "villager"], "incomeMod": 1.0 },
      { "id": "elf", "name": "エルフ", "lifespan": [140, 220], "favJobs": ["mage", "archer", "scholar", "priest", "bard"], "incomeMod": 1.05 },
      { "id": "beast", "name": "獣人", "lifespan": [55, 78], "favJobs": ["sword", "thief", "archer", "fisher", "ninja"], "incomeMod": 1.02 },
      { "id": "orc", "name": "オーク", "lifespan": [50, 72], "favJobs": ["smith", "knight", "farmer", "cook", "pirate"], "incomeMod": 0.98 }
    ],
    "jobs": [
      { "id": "villager", "name": "村人", "baseIncome": 40, "starter": true, "tags": ["life"] },
      { "id": "farmer", "name": "農夫", "baseIncome": 55, "starter": true, "tags": ["life"] },
      { "id": "fisher", "name": "漁師", "baseIncome": 60, "starter": true, "tags": ["life"] },
      { "id": "cook", "name": "料理人", "baseIncome": 75, "starter": true, "tags": ["craft", "trade"] },
      { "id": "merchant", "name": "商人", "baseIncome": 110, "starter": true, "tags": ["trade"] },
      { "id": "sword", "name": "剣士", "baseIncome": 90, "starter": true, "tags": ["combat"] },
      { "id": "mage", "name": "魔術師", "baseIncome": 105, "starter": true, "tags": ["magic"] },
      { "id": "archer", "name": "弓使い", "baseIncome": 85, "starter": true, "tags": ["combat"] },
      { "id": "thief", "name": "盗賊", "baseIncome": 95, "starter": true, "tags": ["stealth", "trade"] },
      { "id": "priest", "name": "僧侶", "baseIncome": 80, "starter": true, "tags": ["magic", "support"] },
      { "id": "smith", "name": "鍛冶屋", "baseIncome": 100, "starter": true, "tags": ["craft"] },
      { "id": "bard", "name": "吟遊詩人", "baseIncome": 70, "starter": true, "tags": ["trade", "support"] },
      { "id": "scholar", "name": "学者", "baseIncome": 95, "starter": true, "tags": ["magic"] },
      { "id": "alchemist", "name": "錬金術師", "baseIncome": 130, "starter": false, "tags": ["magic", "craft"] },
      { "id": "doctor", "name": "医師", "baseIncome": 125, "starter": false, "tags": ["support"] },
      { "id": "knight", "name": "騎士", "baseIncome": 140, "starter": false, "tags": ["combat"] },
      { "id": "ninja", "name": "忍者", "baseIncome": 135, "starter": false, "tags": ["stealth", "combat"] },
      { "id": "pirate", "name": "海賊", "baseIncome": 150, "starter": false, "tags": ["combat", "trade"] },
      { "id": "hero", "name": "勇者", "baseIncome": 220, "starter": false, "tags": ["combat", "magic"] },
      { "id": "king", "name": "国王", "baseIncome": 350, "starter": false, "tags": ["trade", "support"] }
    ],
    "cheats": [
      { "id": "weed_talk", "name": "雑草と会話できる", "rarity": "N", "desc": "道端の草の愚痴が聞こえる。農作業には少し役立つ。", "favTags": ["life"], "incomeMod": 1.02, "lifeMod": 0 },
      { "id": "lost_sense", "name": "絶対方向音痴", "rarity": "N", "desc": "目的地に辿り着けないが、なぜか珍品をよく拾う。", "favTags": ["stealth"], "incomeMod": 0.95, "lifeMod": 0 },
      { "id": "warm_tea", "name": "お茶が常に適温", "rarity": "N", "desc": "いつでも美味しいお茶が飲めるささやかな加護。", "favTags": ["support", "life"], "incomeMod": 1.0, "lifeMod": 4 },
      { "id": "iron_stomach", "name": "無限の胃袋", "rarity": "R", "desc": "魔物肉すら美味しく消化できる強靭な消化器官。", "favTags": ["craft", "combat"], "incomeMod": 1.12, "lifeMod": 6 },
      { "id": "appraisal", "name": "半端な鑑定眼", "rarity": "R", "desc": "物の相場がだいたい分かる。たまに大外れする。", "favTags": ["trade", "craft"], "incomeMod": 1.25, "lifeMod": 0 },
      { "id": "slime_friend", "name": "スライムに好かれる", "rarity": "R", "desc": "スライムが懐いて雑用を手伝ってくれる。", "favTags": ["life", "magic"], "incomeMod": 1.15, "lifeMod": 3 },
      { "id": "sword_intuition", "name": "剣聖の直感", "rarity": "SR", "desc": "刃の軌道が視える。天才剣士と並び立つ素質。", "favTags": ["combat", "stealth"], "incomeMod": 1.4, "lifeMod": 5 },
      { "id": "mana_overflow", "name": "魔力暴走体質", "rarity": "SR", "desc": "規格外の魔力を秘めるが制御が難しい。", "favTags": ["magic"], "incomeMod": 1.45, "lifeMod": -5 },
      { "id": "gold_touch", "name": "黄金の商才", "rarity": "SR", "desc": "触れた商談が不思議とまとまる異常な金運。", "favTags": ["trade"], "incomeMod": 1.6, "lifeMod": 0 },
      { "id": "god_blessing", "name": "神の気まぐれな寵愛", "rarity": "UR", "desc": "神と呼ばれる存在に気に入られ、奇跡が頻発する。", "favTags": ["combat", "magic", "trade", "support"], "incomeMod": 1.85, "lifeMod": 18 },
      { "id": "zero_gravity_nap", "name": "概念無視の昼寝", "rarity": "UR", "desc": "眠るだけで傷も老いも癒える謎の究極能力。", "favTags": ["life", "magic", "support"], "incomeMod": 1.35, "lifeMod": 35 }
    ],
    "events": [
      { "id": "guild_rumor", "minAge": 8, "maxAge": 999, "weight": 12, "type": "normal", "text": "{country}のギルド前で、モンスター討伐の依頼票を眺めて過ごした。", "money": 15 },
      { "id": "demon_lord_news", "minAge": 10, "maxAge": 999, "weight": 8, "type": "major", "text": "北の果てで魔王軍が動いたという噂が流れ、{country}の酒場がざわついた。", "money": 0 },
      { "id": "genius_mage", "minAge": 12, "maxAge": 999, "weight": 7, "type": "good", "text": "通りすがりの天才魔術師の演武を目撃し、大きな刺激を受けた。", "money": 40 },
      { "id": "genius_sword", "minAge": 12, "maxAge": 999, "weight": 7, "type": "good", "text": "天才剣士がモンスターを一閃する場面に居合わせ、おこぼれの素材を売った。", "money": 90 },
      { "id": "god_whisper", "minAge": 5, "maxAge": 999, "weight": 5, "type": "major", "text": "夢の中で『神』を名乗る声と目が合った気がした。チート能力「{cheat}」が微かに共鳴する。", "money": 120, "lifeDelta": 1 },
      { "id": "small_luck", "minAge": 6, "maxAge": 999, "weight": 14, "type": "good", "text": "{job}としての仕事が評判になり、ささやかな臨時収入を得た。", "money": 80 },
      { "id": "tax_trouble", "minAge": 16, "maxAge": 999, "weight": 10, "type": "bad", "text": "{country}の臨時徴税や出費が重なり、財布が軽くなった。", "money": -70 },
      { "id": "monster_escape", "minAge": 14, "maxAge": 999, "weight": 9, "type": "bad", "text": "街道でゴブリンの群れに遭遇！命からがら逃げ延びたが荷物を少し落とした。", "money": -50, "lifeDelta": -1 },
      { "id": "festival", "minAge": 4, "maxAge": 999, "weight": 11, "type": "normal", "text": "{country}の収穫祭に参加し、屋台の串焼きを食べて穏やかに過ごした。", "money": -15 },
      { "id": "cheat_shine", "minAge": 10, "maxAge": 999, "weight": 9, "type": "good", "text": "チート能力「{cheat}」が思わぬ形で役に立ち、周囲から一目置かれた！", "money": 150 },
      { "id": "mentor_meet", "minAge": 16, "maxAge": 55, "weight": 7, "type": "major", "text": "ギルドの熟練者に見込まれ、新たな道への誘いを受けた。", "promoteJob": true, "money": 60 },
      { "id": "quiet_year", "minAge": 0, "maxAge": 15, "weight": 15, "type": "normal", "text": "{country}の空の下、{race}の子どもとして元気に駆け回った。", "money": 5 },
      { "id": "elder_wisdom", "minAge": 60, "maxAge": 999, "weight": 12, "type": "normal", "text": "これまでの長い人生を振り返り、若い冒険者たちに昔話を聞かせた。", "money": 30 }
    ]
  };

  window.GAME_UTIL = {
    pick: arr => arr[Math.floor(Math.random() * arr.length)],
    randInt: (min, max) => Math.floor(Math.random() * (max - min + 1)) + min
  };
})();

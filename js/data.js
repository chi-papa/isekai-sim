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
      { "id": "human", "name": "人間", "lifespan": [65, 88], "favJobs": ["merchant", "knight", "hero", "farmer", "villager"], "incomeMod": 1.0, "powerMod": 1.0 },
      { "id": "elf", "name": "エルフ", "lifespan": [140, 220], "favJobs": ["mage", "archer", "scholar", "priest", "bard"], "incomeMod": 1.05, "powerMod": 1.08 },
      { "id": "beast", "name": "獣人", "lifespan": [55, 78], "favJobs": ["sword", "thief", "archer", "fisher", "ninja"], "incomeMod": 1.02, "powerMod": 1.18 },
      { "id": "orc", "name": "オーク", "lifespan": [50, 72], "favJobs": ["smith", "knight", "farmer", "cook", "pirate"], "incomeMod": 0.98, "powerMod": 1.25 }
    ],
    "jobs": [
      { "id": "villager", "name": "村人", "baseIncome": 40, "basePower": 10, "starter": true, "tags": ["life"] },
      { "id": "farmer", "name": "農夫", "baseIncome": 55, "basePower": 14, "starter": true, "tags": ["life"] },
      { "id": "fisher", "name": "漁師", "baseIncome": 60, "basePower": 15, "starter": true, "tags": ["life"] },
      { "id": "cook", "name": "料理人", "baseIncome": 75, "basePower": 16, "starter": true, "tags": ["craft", "trade"] },
      { "id": "merchant", "name": "商人", "baseIncome": 110, "basePower": 14, "starter": true, "tags": ["trade"] },
      { "id": "sword", "name": "剣士", "baseIncome": 90, "basePower": 28, "starter": true, "tags": ["combat"] },
      { "id": "mage", "name": "魔術師", "baseIncome": 105, "basePower": 30, "starter": true, "tags": ["magic"] },
      { "id": "archer", "name": "弓使い", "baseIncome": 85, "basePower": 25, "starter": true, "tags": ["combat"] },
      { "id": "thief", "name": "盗賊", "baseIncome": 95, "basePower": 24, "starter": true, "tags": ["stealth", "trade"] },
      { "id": "priest", "name": "僧侶", "baseIncome": 80, "basePower": 20, "starter": true, "tags": ["magic", "support"] },
      { "id": "smith", "name": "鍛冶屋", "baseIncome": 100, "basePower": 22, "starter": true, "tags": ["craft"] },
      { "id": "bard", "name": "吟遊詩人", "baseIncome": 70, "basePower": 16, "starter": true, "tags": ["trade", "support"] },
      { "id": "scholar", "name": "学者", "baseIncome": 95, "basePower": 18, "starter": true, "tags": ["magic"] },
      { "id": "alchemist", "name": "錬金術師", "baseIncome": 130, "basePower": 28, "starter": false, "tags": ["magic", "craft"] },
      { "id": "doctor", "name": "医師", "baseIncome": 125, "basePower": 20, "starter": false, "tags": ["support"] },
      { "id": "knight", "name": "騎士", "baseIncome": 140, "basePower": 42, "starter": false, "tags": ["combat"] },
      { "id": "ninja", "name": "忍者", "baseIncome": 135, "basePower": 40, "starter": false, "tags": ["stealth", "combat"] },
      { "id": "pirate", "name": "海賊", "baseIncome": 150, "basePower": 38, "starter": false, "tags": ["combat", "trade"] },
      { "id": "hero", "name": "勇者", "baseIncome": 220, "basePower": 65, "starter": false, "tags": ["combat", "magic"] },
      { "id": "king", "name": "国王", "baseIncome": 350, "basePower": 50, "starter": false, "tags": ["trade", "support"] }
    ],
    "cheats": [
      { "id": "weed_talk", "name": "雑草と会話できる", "rarity": "N", "desc": "道端の草の愚痴が聞こえる。農作業には少し役立つ。", "favTags": ["life"], "incomeMod": 1.02, "powerMod": 1.0, "lifeMod": 0 },
      { "id": "lost_sense", "name": "絶対方向音痴", "rarity": "N", "desc": "目的地に辿り着けないが、なぜか珍品をよく拾う。", "favTags": ["stealth"], "incomeMod": 0.95, "powerMod": 1.05, "lifeMod": 0 },
      { "id": "warm_tea", "name": "お茶が常に適温", "rarity": "N", "desc": "いつでも美味しいお茶が飲めるささやかな加護。", "favTags": ["support", "life"], "incomeMod": 1.0, "powerMod": 1.0, "lifeMod": 4 },
      { "id": "iron_stomach", "name": "無限の胃袋", "rarity": "R", "desc": "魔物肉すら美味しく消化できる強靭な消化器官。", "favTags": ["craft", "combat"], "incomeMod": 1.12, "powerMod": 1.18, "lifeMod": 6 },
      { "id": "appraisal", "name": "半端な鑑定眼", "rarity": "R", "desc": "物の相場がだいたい分かる。たまに大外れする。", "favTags": ["trade", "craft"], "incomeMod": 1.25, "powerMod": 1.08, "lifeMod": 0 },
      { "id": "slime_friend", "name": "スライムに好かれる", "rarity": "R", "desc": "スライムが懐いて雑用も戦闘も手伝ってくれる。", "favTags": ["life", "magic"], "incomeMod": 1.15, "powerMod": 1.2, "lifeMod": 3 },
      { "id": "sword_intuition", "name": "剣聖の直感", "rarity": "SR", "desc": "刃の軌道が視える。天才剣士と並び立つ素質。", "favTags": ["combat", "stealth"], "incomeMod": 1.4, "powerMod": 1.55, "lifeMod": 5 },
      { "id": "mana_overflow", "name": "魔力暴走体質", "rarity": "SR", "desc": "規格外の魔力を秘めるが制御が難しい。", "favTags": ["magic"], "incomeMod": 1.45, "powerMod": 1.65, "lifeMod": -5 },
      { "id": "gold_touch", "name": "黄金の商才", "rarity": "SR", "desc": "触れた商談が不思議とまとまる異常な金運。", "favTags": ["trade"], "incomeMod": 1.6, "powerMod": 1.15, "lifeMod": 0 },
      { "id": "god_blessing", "name": "神の気まぐれな寵愛", "rarity": "UR", "desc": "神と呼ばれる存在に気に入られ、奇跡が頻発する。", "favTags": ["combat", "magic", "trade", "support"], "incomeMod": 1.85, "powerMod": 1.8, "lifeMod": 18 },
      { "id": "zero_gravity_nap", "name": "概念無視の昼寝", "rarity": "UR", "desc": "眠るだけで傷も老いも癒える謎の究極能力。", "favTags": ["life", "magic", "support"], "incomeMod": 1.35, "powerMod": 1.7, "lifeMod": 35 }
    ],
    "events": [
      { "id": "small_luck", "minAge": 6, "maxAge": 999, "weight": 14, "type": "good", "text": "{job}としての仕事が評判になり、ささやかな臨時収入を得た。", "money": 80 },
      { "id": "tax_trouble", "minAge": 16, "maxAge": 999, "weight": 10, "type": "bad", "text": "{country}の臨時徴税や出費が重なり、財布が軽くなった。", "money": -70 },
      { "id": "festival", "minAge": 4, "maxAge": 999, "weight": 11, "type": "normal", "text": "{country}の収穫祭に参加し、屋台の串焼きを食べて穏やかに過ごした。", "money": -15 },
      { "id": "cheat_shine", "minAge": 10, "maxAge": 999, "weight": 9, "type": "good", "text": "チート能力「{cheat}」が思わぬ形で役に立ち、周囲から一目置かれた！", "money": 150 },
      { "id": "mentor_meet", "minAge": 16, "maxAge": 55, "weight": 6, "type": "major", "text": "ギルドの熟練者に見込まれ、新たな道への誘いを受けた。", "promoteJob": true, "money": 60 },
      { "id": "quiet_year", "minAge": 0, "maxAge": 15, "weight": 16, "type": "normal", "text": "{country}の空の下、{race}の子どもとして元気に駆け回った。", "money": 5 },
      { "id": "elder_wisdom", "minAge": 60, "maxAge": 999, "weight": 12, "type": "normal", "text": "これまでの長い人生を振り返り、若い冒険者たちに昔話を聞かせた。", "money": 30 }
    ],

    /* ================= 第2段階データ定義 ================= */
    "strategies": [
      { "id": "balanced", "name": "堅実生活", "desc": "仕事と冒険のバランス重視", "incomeMod": 1.0, "combatRate": 0.22, "trainGain": 1, "guildMod": 1.0 },
      { "id": "adventure", "name": "冒険重視", "desc": "魔物討伐＆ギルド依頼を優先", "incomeMod": 0.9, "combatRate": 0.48, "trainGain": 2, "guildMod": 1.45 },
      { "id": "training", "name": "修行鍛錬", "desc": "戦力を大きく伸ばす（収入減）", "incomeMod": 0.7, "combatRate": 0.28, "trainGain": 5, "guildMod": 0.9 },
      { "id": "wealth", "name": "商売蓄財", "desc": "収入+35%・戦闘を極力回避", "incomeMod": 1.35, "combatRate": 0.08, "trainGain": 0, "guildMod": 0.7 }
    ],
    "guildRanks": [
      { "rank": "F", "minPoints": 0, "bonusPower": 0, "rewardMod": 1.0 },
      { "rank": "E", "minPoints": 30, "bonusPower": 8, "rewardMod": 1.15 },
      { "rank": "D", "minPoints": 80, "bonusPower": 18, "rewardMod": 1.35 },
      { "rank": "C", "minPoints": 160, "bonusPower": 32, "rewardMod": 1.6 },
      { "rank": "B", "minPoints": 300, "bonusPower": 52, "rewardMod": 1.9 },
      { "rank": "A", "minPoints": 500, "bonusPower": 80, "rewardMod": 2.3 },
      { "rank": "S", "minPoints": 800, "bonusPower": 120, "rewardMod": 3.0 }
    ],
    "monsters": [
      { "id": "slime", "name": "フォレストスライム", "power": 18, "reward": 45, "rp": 6, "gain": 2 },
      { "id": "goblin", "name": "はぐれゴブリン群", "power": 32, "reward": 85, "rp": 10, "gain": 3 },
      { "id": "direwolf", "name": "銀牙のダイアウルフ", "power": 55, "reward": 150, "rp": 16, "gain": 5 },
      { "id": "orc_general", "name": "暴虐のオークジェネラル", "power": 90, "reward": 260, "rp": 24, "gain": 8 },
      { "id": "wyvern", "name": "渓谷のワイバーン", "power": 140, "reward": 420, "rp": 36, "gain": 12 },
      { "id": "lich", "name": "古代迷宮のリッチ", "power": 200, "reward": 680, "rp": 50, "gain": 16 },
      { "id": "elder_dragon", "name": "紅蓮のエンシェントドラゴン", "power": 290, "reward": 1200, "rp": 80, "gain": 24 }
    ],
    "geniuses": [
      { "id": "leonhardt", "name": "天才剣士レオンハルト", "title": "閃光の剣聖", "tags": ["combat", "stealth"], "powerGain": 16, "money": 120, "desc": "目にも留まらぬ抜刀術の使い手" },
      { "id": "celestia", "name": "天才魔術師セレスティア", "title": "星詠みの魔女", "tags": ["magic"], "powerGain": 18, "money": 140, "desc": "七重詠唱を同時に操る若き宮廷魔導師" },
      { "id": "gideon", "name": "神匠ギデオン", "title": "伝説の鍛冶師", "tags": ["craft", "life"], "powerGain": 14, "money": 180, "desc": "ミスリルを一晩で打ち上げる孤高の職人" },
      { "id": "marina", "name": "黄金姫マリナ", "title": "天才豪商", "tags": ["trade", "support"], "powerGain": 10, "money": 260, "desc": "大陸中の流通を掌握する若き商会長" }
    ],
    "demonGenerals": [
      { "id": "belial", "name": "魔王軍四天王・灼熱のベリアル", "power": 220, "reward": 900, "rp": 60 },
      { "id": "lilith", "name": "魔王軍四天王・幻惑のリリス", "power": 250, "reward": 1100, "rp": 75 },
      { "id": "demon_king", "name": "破滅の魔王ヴァルゼビュート", "power": 320, "reward": 2500, "rp": 150 }
    ],
    "miracles": [
      { "id": "revelation", "name": "天啓の閃き", "cost": 25, "desc": "戦力+15＆確率で上級職へ覚醒" },
      { "id": "blessing_life", "name": "生命の祝福", "cost": 30, "desc": "寿命を+15年延ばす奇跡" },
      { "id": "gold_rain", "name": "黄金の奇跡", "cost": 20, "desc": "天から金貨(+400G)が降り注ぐ" },
      { "id": "trial_thunder", "name": "試練の雷", "cost": 35, "desc": "強敵と強制戦闘（勝てば大成長）" }
    ]
  };

  window.GAME_UTIL = {
    pick: arr => arr[Math.floor(Math.random() * arr.length)],
    randInt: (min, max) => Math.floor(Math.random() * (max - min + 1)) + min
  };
})();

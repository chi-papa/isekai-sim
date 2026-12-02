(() => {
  'use strict';

  // データ定義（JSON互換形式 — ロジックを触らずに追加・編集可能）
  window.GAME_DATA = {
    "names": {
      "first": ["アルト", "リナ", "カイル", "セラ", "レオン", "ミア", "ゼノ", "ノア", "ルカ", "エリス", "バル", "フィナ", "シオン", "ガロ", "ユナ", "ハルト"],
      "last": ["フォン", "クロウ", "シルヴァ", "ヴァル", "アッシュ", "ルミナス", "アイアン", "リーフ", "ストーム", "グレイ", "ノヴァ", "ベル"]
    },
    "countries": [
      { "id": "astria", "name": "アストリア王国", "desc": "騎士と王道が栄える人類の中央大国。", "incomeMod": 1.05, "favJobs": ["knight", "sword", "priest", "hero"], "startTerrains": ["mesa", "flower_field", "sprout_field", "river"] },
      { "id": "silvania", "name": "森王国シルヴァニア", "desc": "精霊と古樹に守られた長寿の郷。", "incomeMod": 0.95, "favJobs": ["archer", "mage", "alchemist", "scholar"], "startTerrains": ["thicket", "bamboo", "spirit_grove", "waterfall"] },
      { "id": "galdo", "name": "獣人連邦ガルド", "desc": "力と誇りを重んじる荒野の部族連合。", "incomeMod": 1.0, "favJobs": ["sword", "smith", "fisher", "pirate"], "startTerrains": ["canyon", "cave", "dead_forest", "snowfield"] },
      { "id": "venetia", "name": "商業都市ヴェネティア", "desc": "金貨がすべてを語る自由貿易の都。", "incomeMod": 1.25, "favJobs": ["merchant", "thief", "cook", "bard"], "startTerrains": ["beach", "coral_reef", "river", "orchard"] },
      { "id": "arcana", "name": "魔導帝国アルカナ", "desc": "天才魔術師たちが覇を競う魔法先進国。", "incomeMod": 1.15, "favJobs": ["mage", "scholar", "alchemist", "doctor"], "startTerrains": ["misty_hills", "deep_sea", "glacier", "oasis"] }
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

    /* ================= 地形データ (20種) ================= */
    "terrains": [
      {
        "id": "cave", "code": 21, "name": "薄暗い洞窟", "desc": "鉱脈と魔物が潜む岩窟", "incomeMod": 1.05, "powerMod": 1.15, "moneyBonus": 65, "powerGain": 3,
        "eventText": "薄暗い洞窟の奥で希少な鉱石を掘り当てた！",
        "svg": "<svg viewBox='0 0 64 64' xmlns='http://www.w3.org/2000/svg'><rect width='64' height='64' rx='14' fill='#a8a59c'/><path d='M8 52 C12 18, 52 18, 56 52 Z' fill='#707271' stroke='#3a3e3d' stroke-width='3'/><path d='M20 52 C22 28, 42 28, 44 52 Z' fill='#1e2424'/><polygon points='12,52 17,38 22,52' fill='#8e908e'/><polygon points='43,52 48,38 53,52' fill='#8e908e'/></svg>"
      },
      {
        "id": "canyon", "code": 22, "name": "赤土の渓谷", "desc": "切り立った断崖が連なる大峡谷", "incomeMod": 0.95, "powerMod": 1.18, "moneyBonus": 40, "powerGain": 4,
        "eventText": "赤土の渓谷の断崖を踏破し、足腰と度胸が鍛えられた。",
        "svg": "<svg viewBox='0 0 64 64' xmlns='http://www.w3.org/2000/svg'><rect width='64' height='64' rx='14' fill='#d7b57c'/><polygon points='4,4 22,4 27,24 19,34 25,60 4,60' fill='#a5593e' stroke='#693726' stroke-width='2.5'/><polygon points='60,4 42,4 37,24 45,34 39,60 60,60' fill='#a5593e' stroke='#693726' stroke-width='2.5'/><polygon points='26,4 38,4 34,24 39,38 32,60 25,38 30,24' fill='#c6824d' stroke='#87522c' stroke-width='2'/></svg>"
      },
      {
        "id": "mesa", "code": 23, "name": "緑頂の台地", "desc": "平らな頂に草が茂るテーブルマウンテン", "incomeMod": 1.05, "powerMod": 1.08, "moneyBonus": 50, "powerGain": 2,
        "eventText": "緑頂の台地から大陸を見渡し、新たな旅の指針を得た。",
        "svg": "<svg viewBox='0 0 64 64' xmlns='http://www.w3.org/2000/svg'><rect width='64' height='64' rx='14' fill='#c9b88c'/><polygon points='12,24 52,24 52,44 60,52 60,58 4,58 4,52 12,44' fill='#a87a52' stroke='#694d34' stroke-width='2.5'/><polygon points='20,14 44,14 52,24 12,24' fill='#7b935b' stroke='#4d6136' stroke-width='2.5'/><line x1='20' y1='29' x2='44' y2='29' stroke='#d9c698' stroke-width='3'/></svg>"
      },
      {
        "id": "misty_hills", "code": 24, "name": "霧の丘陵", "desc": "幻想的な白霧が漂う静かな丘", "incomeMod": 1.05, "powerMod": 1.12, "moneyBonus": 70, "powerGain": 3,
        "eventText": "霧の丘陵で迷い込んだ先で、古びた魔導の遺物を拾った。",
        "svg": "<svg viewBox='0 0 64 64' xmlns='http://www.w3.org/2000/svg'><rect width='64' height='64' rx='14' fill='#c6cfc8'/><path d='M4 44 Q16 32 28 44 T52 44 L60 44 L60 60 L4 60 Z' fill='#aab5ad'/><polyline points='10,22 18,16 24,22 32,16 38,24' fill='none' stroke='#697770' stroke-width='3' stroke-linecap='round'/><polyline points='42,16 48,12 54,18 60,14' fill='none' stroke='#697770' stroke-width='3' stroke-linecap='round'/><line x1='16' y1='50' x2='48' y2='50' stroke='#eef3ef' stroke-width='3'/></svg>"
      },
      {
        "id": "glacier", "code": 25, "name": "極寒の氷河", "desc": "鋭い氷山がそびえる白銀の氷塊", "incomeMod": 0.9, "powerMod": 1.22, "moneyBonus": 90, "powerGain": 4,
        "eventText": "極寒の氷河で凍てつく吹雪に耐え、精神と肉体が研ぎ澄まされた。",
        "svg": "<svg viewBox='0 0 64 64' xmlns='http://www.w3.org/2000/svg'><rect width='64' height='64' rx='14' fill='#a8cad4'/><polygon points='12,56 6,38 18,16 26,28 36,10 52,32 60,42 52,56' fill='#e6f4f7' stroke='#6ca1b2' stroke-width='2.5'/><line x1='22' y1='26' x2='16' y2='38' stroke='#85b7c7' stroke-width='2.5'/><line x1='38' y1='22' x2='33' y2='32' stroke='#85b7c7' stroke-width='2.5'/><line x1='50' y1='34' x2='44' y2='44' stroke='#85b7c7' stroke-width='2.5'/></svg>"
      },
      {
        "id": "beach", "code": 26, "name": "白砂の海岸", "desc": "穏やかな波が打ち寄せる砂浜", "incomeMod": 1.12, "powerMod": 1.0, "moneyBonus": 60, "powerGain": 1,
        "eventText": "白砂の海岸に流れ着いた交易品の木箱を見つけ、高く売却した。",
        "svg": "<svg viewBox='0 0 64 64' xmlns='http://www.w3.org/2000/svg'><rect width='64' height='64' rx='14' fill='#4e9aae'/><path d='M0 0 L30 0 C28 16, 42 20, 34 32 C26 42, 42 48, 32 64 L0 64 Z' fill='#e6cf93' stroke='#f7ebc6' stroke-width='2.5'/><line x1='40' y1='14' x2='54' y2='14' stroke='#bde2eb' stroke-width='2.5' stroke-linecap='round'/><line x1='42' y1='22' x2='52' y2='22' stroke='#bde2eb' stroke-width='2.5' stroke-linecap='round'/><line x1='38' y1='46' x2='54' y2='46' stroke='#bde2eb' stroke-width='2.5' stroke-linecap='round'/></svg>"
      },
      {
        "id": "coral_reef", "code": 27, "name": "サンゴの浅瀬", "desc": "真珠や魚介が豊富な美しい浅海", "incomeMod": 1.18, "powerMod": 1.02, "moneyBonus": 85, "powerGain": 1,
        "eventText": "サンゴの浅瀬で美しい真珠貝を採取し、臨時収入を得た！",
        "svg": "<svg viewBox='0 0 64 64' xmlns='http://www.w3.org/2000/svg'><rect width='64' height='64' rx='14' fill='#4b99ad'/><path d='M6 46 Q20 36 32 46 T58 46' fill='none' stroke='#b8dfd6' stroke-width='3' stroke-linecap='round'/><path d='M16 44 L16 26 M16 36 L10 30 M16 38 L22 32' stroke='#b36148' stroke-width='2.5' stroke-linecap='round'/><path d='M42 44 L42 22 M42 32 L35 25 M42 35 L49 28' stroke='#b36148' stroke-width='2.5' stroke-linecap='round'/><circle cx='30' cy='48' r='3.5' fill='#f2d079'/><circle cx='51' cy='38' r='2.5' fill='#f2d079'/></svg>"
      },
      {
        "id": "deep_sea", "code": 28, "name": "光の深海", "desc": "発光生物が漂う神秘の海底", "incomeMod": 1.15, "powerMod": 1.15, "moneyBonus": 110, "powerGain": 3,
        "eventText": "光の深海で沈没船の財宝と古代の魔導書を発見した！",
        "svg": "<svg viewBox='0 0 64 64' xmlns='http://www.w3.org/2000/svg'><rect width='64' height='64' rx='14' fill='#284c6b'/><path d='M4 50 Q20 38 36 50 T60 50 L60 60 L4 60 Z' fill='#1a3147'/><path d='M16 48 L16 28 M16 38 L10 32 M16 40 L22 34' stroke='#6ba6a8' stroke-width='3' stroke-linecap='round'/><path d='M40 48 L40 22 M40 32 L34 26 M40 36 L47 29' stroke='#6ba6a8' stroke-width='3' stroke-linecap='round'/><circle cx='24' cy='16' r='2' fill='#f5d378'/><circle cx='32' cy='10' r='1.5' fill='#f5d378'/><circle cx='50' cy='25' r='1.5' fill='#f5d378'/></svg>"
      },
      {
        "id": "river", "code": 29, "name": "恵みの大河", "desc": "肥沃な平野を潤す大河川", "incomeMod": 1.22, "powerMod": 1.0, "moneyBonus": 75, "powerGain": 1,
        "eventText": "恵みの大河の水運を活かした商売が大繁盛した！",
        "svg": "<svg viewBox='0 0 64 64' xmlns='http://www.w3.org/2000/svg'><rect width='64' height='64' rx='14' fill='#c4b587'/><path d='M12 6 L48 6 C62 16, 56 26, 44 34 C32 42, 36 52, 48 60 L12 60 C0 52, 4 42, 16 34 C28 26, 24 16, 12 6 Z' fill='#4e8fa3' stroke='#99cbd6' stroke-width='2.5'/><line x1='22' y1='28' x2='44' y2='28' stroke='#e6d5a8' stroke-width='3' stroke-linecap='round'/><line x1='24' y1='35' x2='42' y2='35' stroke='#e6d5a8' stroke-width='3' stroke-linecap='round'/></svg>"
      },
      {
        "id": "waterfall", "code": 30, "name": "清流の滝", "desc": "轟音とともに水が落ちる修行の滝", "incomeMod": 1.0, "powerMod": 1.2, "moneyBonus": 45, "powerGain": 5,
        "eventText": "清流の滝に打たれて精神を統一し、潜在能力が引き出された！",
        "svg": "<svg viewBox='0 0 64 64' xmlns='http://www.w3.org/2000/svg'><rect width='64' height='64' rx='14' fill='#9bb2a8'/><rect x='4' y='12' width='56' height='18' fill='#6b7f6e'/><rect x='16' y='26' width='32' height='24' fill='#54899e'/><line x1='22' y1='26' x2='22' y2='48' stroke='#d4edf5' stroke-width='3.5' stroke-linecap='round'/><line x1='32' y1='26' x2='32' y2='48' stroke='#d4edf5' stroke-width='3.5' stroke-linecap='round'/><line x1='42' y1='26' x2='42' y2='48' stroke='#d4edf5' stroke-width='3.5' stroke-linecap='round'/><path d='M10 50 Q22 45 32 50 T56 50' fill='none' stroke='#bde0e8' stroke-width='2.5' stroke-linecap='round'/></svg>"
      },
      {
        "id": "oasis", "code": 31, "name": "砂漠のオアシス", "desc": "乾いた大地に湧き出る命の泉", "incomeMod": 1.12, "powerMod": 1.05, "moneyBonus": 70, "powerGain": 2, "lifeDelta": 1,
        "eventText": "砂漠のオアシスで清らかな泉に癒やされ、心身ともに若返った。（寿命+1年）",
        "svg": "<svg viewBox='0 0 64 64' xmlns='http://www.w3.org/2000/svg'><rect width='64' height='64' rx='14' fill='#deb97c'/><ellipse cx='32' cy='44' rx='22' ry='11' fill='#4a96a8' stroke='#ebd3a4' stroke-width='3'/><line x1='32' y1='42' x2='32' y2='22' stroke='#587547' stroke-width='3.5' stroke-linecap='round'/><path d='M32 22 Q18 14 14 24 Q24 22 32 26' fill='#587547'/><path d='M32 22 Q46 14 50 24 Q40 22 32 26' fill='#587547'/></svg>"
      },
      {
        "id": "sprout_field", "code": 32, "name": "芽吹きの沃野", "desc": "若芽が力強く育つ豊かな大地", "incomeMod": 1.16, "powerMod": 1.0, "moneyBonus": 65, "powerGain": 1,
        "eventText": "芽吹きの沃野で作物が豊作となり、安定した収穫を得た。",
        "svg": "<svg viewBox='0 0 64 64' xmlns='http://www.w3.org/2000/svg'><rect width='64' height='64' rx='14' fill='#dec27c'/><path d='M4 50 Q32 42 60 50 L60 60 L4 60 Z' fill='#b39454'/><line x1='32' y1='46' x2='32' y2='24' stroke='#647a46' stroke-width='3.5' stroke-linecap='round'/><path d='M32 24 Q14 12 10 26 Q22 24 32 30' fill='#647a46'/><path d='M32 24 Q50 12 54 26 Q42 24 32 30' fill='#647a46'/></svg>"
      },
      {
        "id": "thicket", "code": 33, "name": "深緑の茂み", "desc": "薬草や稀少植物が隠れる深い藪", "incomeMod": 1.1, "powerMod": 1.08, "moneyBonus": 60, "powerGain": 2,
        "eventText": "深緑の茂みの奥で高級ポーションの原料となる薬草群を見つけた。",
        "svg": "<svg viewBox='0 0 64 64' xmlns='http://www.w3.org/2000/svg'><rect width='64' height='64' rx='14' fill='#7b9669'/><ellipse cx='20' cy='24' rx='10' ry='14' transform='rotate(-15 20 24)' fill='#335741' stroke='#203829' stroke-width='2.5'/><ellipse cx='40' cy='22' rx='11' ry='15' transform='rotate(10 40 22)' fill='#335741' stroke='#203829' stroke-width='2.5'/><ellipse cx='30' cy='42' rx='12' ry='15' fill='#335741' stroke='#203829' stroke-width='2.5'/><ellipse cx='50' cy='44' rx='7' ry='11' fill='#335741' stroke='#203829' stroke-width='2.5'/></svg>"
      },
      {
        "id": "bamboo", "code": 34, "name": "静寂の竹林", "desc": "凛とした空気が流れる青竹の林", "incomeMod": 1.08, "powerMod": 1.16, "moneyBonus": 55, "powerGain": 3,
        "eventText": "静寂の竹林で竹を斬る稽古を重ね、技のキレが一段と増した。",
        "svg": "<svg viewBox='0 0 64 64' xmlns='http://www.w3.org/2000/svg'><rect width='64' height='64' rx='14' fill='#b9c99b'/><line x1='18' y1='14' x2='18' y2='58' stroke='#587d44' stroke-width='4' stroke-linecap='round'/><line x1='32' y1='12' x2='32' y2='58' stroke='#587d44' stroke-width='4' stroke-linecap='round'/><line x1='46' y1='16' x2='46' y2='58' stroke='#587d44' stroke-width='4' stroke-linecap='round'/><ellipse cx='14' cy='10' rx='3' ry='7' transform='rotate(-35 14 10)' fill='#729c56'/><ellipse cx='23' cy='12' rx='3' ry='7' transform='rotate(35 23 12)' fill='#729c56'/><ellipse cx='29' cy='8' rx='3' ry='7' transform='rotate(-35 29 8)' fill='#729c56'/><ellipse cx='37' cy='11' rx='3' ry='7' transform='rotate(35 37 11)' fill='#729c56'/><ellipse cx='43' cy='12' rx='3' ry='7' transform='rotate(-35 43 12)' fill='#729c56'/><ellipse cx='52' cy='14' rx='3' ry='7' transform='rotate(35 52 14)' fill='#729c56'/></svg>"
      },
      {
        "id": "orchard", "code": 35, "name": "豊穣の果樹園", "desc": "甘い木の実がたわわに実る果樹林", "incomeMod": 1.2, "powerMod": 1.0, "moneyBonus": 80, "powerGain": 1, "lifeDelta": 1,
        "eventText": "豊穣の果樹園で栄養満点の果実を収穫し、健康と収益を得た。（寿命+1年）",
        "svg": "<svg viewBox='0 0 64 64' xmlns='http://www.w3.org/2000/svg'><rect width='64' height='64' rx='14' fill='#d6c08c'/><circle cx='18' cy='24' r='10' fill='#c76b38' stroke='#69482e' stroke-width='2.5'/><circle cx='40' cy='22' r='11' fill='#de9e3e' stroke='#69482e' stroke-width='2.5'/><circle cx='30' cy='42' r='11' fill='#a64632' stroke='#69482e' stroke-width='2.5'/><circle cx='48' cy='46' r='7' fill='#de9e3e' stroke='#69482e' stroke-width='2.5'/><circle cx='15' cy='21' r='2.5' fill='#f7d08a'/><circle cx='36' cy='18' r='2.5' fill='#f7d08a'/><circle cx='27' cy='38' r='2.5' fill='#f7d08a'/></svg>"
      },
      {
        "id": "dead_forest", "code": 36, "name": "灰色の枯れ木林", "desc": "葉を落とした枯れ木が並ぶ荒野", "incomeMod": 0.9, "powerMod": 1.14, "moneyBonus": 35, "powerGain": 3,
        "eventText": "灰色の枯れ木林で魔物の奇襲を退け、実戦経験を積んだ。",
        "svg": "<svg viewBox='0 0 64 64' xmlns='http://www.w3.org/2000/svg'><rect width='64' height='64' rx='14' fill='#b0aba0'/><line x1='10' y1='56' x2='54' y2='56' stroke='#75726a' stroke-width='3' stroke-linecap='round'/><path d='M22 54 L22 22 M22 36 L12 26 M22 30 L30 22' stroke='#5e5c56' stroke-width='3.5' stroke-linecap='round'/><path d='M42 54 L42 20 M42 38 L34 30 M42 32 L52 22' stroke='#5e5c56' stroke-width='3.5' stroke-linecap='round'/></svg>"
      },
      {
        "id": "flower_field", "code": 37, "name": "彩りの花畑", "desc": "可憐な野花が咲き誇る穏やかな草原", "incomeMod": 1.08, "powerMod": 1.0, "moneyBonus": 55, "powerGain": 1, "lifeDelta": 1,
        "eventText": "彩りの花畑で芳醇な花蜜を集め、穏やかな時間を過ごした。（寿命+1年）",
        "svg": "<svg viewBox='0 0 64 64' xmlns='http://www.w3.org/2000/svg'><rect width='64' height='64' rx='14' fill='#a1b884'/><path d='M4 50 Q24 42 42 50 T60 48 L60 60 L4 60 Z' fill='#738c58'/><line x1='18' y1='50' x2='18' y2='28' stroke='#587342' stroke-width='2.5'/><circle cx='18' cy='24' r='5.5' fill='#f5e5b8' stroke='#cf786b' stroke-width='2.5'/><circle cx='18' cy='24' r='2' fill='#cf786b'/><line x1='32' y1='48' x2='32' y2='22' stroke='#587342' stroke-width='2.5'/><circle cx='32' cy='18' r='6' fill='#f5e5b8' stroke='#cf786b' stroke-width='2.5'/><circle cx='32' cy='18' r='2' fill='#cf786b'/><line x1='46' y1='50' x2='46' y2='30' stroke='#587342' stroke-width='2.5'/><circle cx='46' cy='26' r='5' fill='#f5e5b8' stroke='#cf786b' stroke-width='2.5'/><circle cx='46' cy='26' r='1.8' fill='#cf786b'/></svg>"
      },
      {
        "id": "mangrove", "code": 38, "name": "水辺のマングローブ", "desc": "気根が水面に絡み合う湿地林", "incomeMod": 1.12, "powerMod": 1.08, "moneyBonus": 65, "powerGain": 2,
        "eventText": "水辺のマングローブの入り江で珍しい甲殻類と希少材を採集した。",
        "svg": "<svg viewBox='0 0 64 64' xmlns='http://www.w3.org/2000/svg'><rect width='64' height='64' rx='14' fill='#94ab98'/><path d='M4 46 Q20 42 36 46 T60 46 L60 60 L4 60 Z' fill='#547e8c'/><path d='M22 24 L22 36 M22 32 L12 48 M22 36 L30 48' stroke='#57523a' stroke-width='3' stroke-linecap='round'/><path d='M42 24 L42 36 M42 32 L34 48 M42 36 L52 48' stroke='#57523a' stroke-width='3' stroke-linecap='round'/><ellipse cx='20' cy='16' rx='14' ry='7' fill='#5e7a48'/><ellipse cx='42' cy='18' rx='14' ry='7' fill='#5e7a48'/></svg>"
      },
      {
        "id": "snowfield", "code": 39, "name": "白銀の雪原", "desc": "雪峰を背に広がる静謐な雪原", "incomeMod": 0.96, "powerMod": 1.15, "moneyBonus": 75, "powerGain": 3,
        "eventText": "白銀の雪原で雪獣の足跡を追い、貴重な毛皮を持ち帰った。",
        "svg": "<svg viewBox='0 0 64 64' xmlns='http://www.w3.org/2000/svg'><rect width='64' height='64' rx='14' fill='#c4d1d9'/><polyline points='6,26 18,14 28,24 40,14 52,24 58,18' fill='none' stroke='#ffffff' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'/><path d='M4 46 Q18 36 32 46 T60 46 L60 60 L4 60 Z' fill='#edf3f7'/><circle cx='18' cy='50' r='2' fill='#8ca2b0'/><circle cx='42' cy='54' r='2.5' fill='#8ca2b0'/></svg>"
      },
      {
        "id": "spirit_grove", "code": 40, "name": "精霊の霊木地", "desc": "青白い光の粒が舞う神秘の聖域", "incomeMod": 1.25, "powerMod": 1.25, "moneyBonus": 130, "powerGain": 5, "lifeDelta": 2,
        "eventText": "精霊の霊木地で光の祝福を浴び、全能力と寿命が大きく高まった！（寿命+2年）",
        "svg": "<svg viewBox='0 0 64 64' xmlns='http://www.w3.org/2000/svg'><rect width='64' height='64' rx='14' fill='#a9ab9e'/><path d='M4 50 Q22 44 40 50 T60 48 L60 60 L4 60 Z' fill='#76756b'/><path d='M32 50 C22 38, 24 22, 32 10 C40 22, 42 38, 32 50 Z' fill='#e3f2f5' stroke='#7bb0bd' stroke-width='2'/><line x1='32' y1='14' x2='32' y2='52' stroke='#7bb0bd' stroke-width='2.5'/><circle cx='16' cy='22' r='2.5' fill='#ffffff'/><circle cx='48' cy='26' r='2.5' fill='#ffffff'/><circle cx='46' cy='16' r='1.5' fill='#ffffff'/></svg>"
      }
    ],

    /* ================= 第2段階データ定義 ================= */
    "strategies": [
      { "id": "balanced", "name": "堅実生活", "desc": "仕事と冒険のバランス重視", "incomeMod": 1.0, "combatRate": 0.22, "trainGain": 1, "guildMod": 1.0, "travelRate": 0.25 },
      { "id": "adventure", "name": "冒険重視", "desc": "魔物討伐＆各地の探索を優先", "incomeMod": 0.9, "combatRate": 0.48, "trainGain": 2, "guildMod": 1.45, "travelRate": 0.5 },
      { "id": "training", "name": "修行鍛錬", "desc": "戦力を大きく伸ばす（収入減）", "incomeMod": 0.7, "combatRate": 0.28, "trainGain": 5, "guildMod": 0.9, "travelRate": 0.2 },
      { "id": "wealth", "name": "商売蓄財", "desc": "収入+35%・戦闘を極力回避", "incomeMod": 1.35, "combatRate": 0.08, "trainGain": 0, "guildMod": 0.7, "travelRate": 0.15 }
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

(() => {
  'use strict';

  window.GAME_DATA = {
    names: {
      first: ['アルト', 'リナ', 'カイル', 'セラ', 'レオン', 'ミア', 'ゼノ', 'ノア', 'ルカ', 'エリス', 'バル', 'フィナ', 'シオン', 'ガロ', 'ユナ', 'ハルト'],
      last: ['フォン', 'クロウ', 'シルヴァ', 'ヴァル', 'アッシュ', 'ルミナス', 'アイアン', 'リーフ', 'ストーム', 'グレイ', 'ノヴァ', 'ベル']
    },

    nations: [
      { id: 'astria', name: 'アストリア王国', color: '#4f86f7', religionId: 'sun', homePos: [2, 3] },
      { id: 'silvania', name: '森王国シルヴァニア', color: '#52b788', religionId: 'spirit', homePos: [7, 2] },
      { id: 'galdo', name: '獣人連邦ガルド', color: '#e76f51', religionId: 'spirit', homePos: [2, 5] },
      { id: 'venetia', name: '商業都市ヴェネティア', color: '#f4c542', religionId: 'sun', homePos: [7, 5] },
      { id: 'arcana', name: '魔導帝国アルカナ', color: '#a66cff', religionId: 'chaos', homePos: [5, 1] }
    ],

    religions: [
      { id: 'sun', name: '太陽教団', icon: '☀️', site: 'temple_sun', desc: '秩序と王権を重んじる大陸最大の宗教。収入と外交に強い。' },
      { id: 'spirit', name: '精霊信仰', icon: '🌿', site: 'shrine_spirit', desc: '自然と長寿を尊ぶ古の信仰。寿命と森での戦力が増す。' },
      { id: 'chaos', name: '古竜の混沌教', icon: '🔮', site: 'cult_altar', desc: '力を至上とする禁断の教団。戦力上昇が高いが他宗派と対立しやすい。' }
    ],

    races: [
      { id: 'human', name: '人間', lifespan: [65, 88], powerMod: 1.0, incomeMod: 1.05 },
      { id: 'elf', name: 'エルフ', lifespan: [130, 190], powerMod: 1.08, incomeMod: 1.0 },
      { id: 'beast', name: '獣人', lifespan: [55, 76], powerMod: 1.2, incomeMod: 0.98 },
      { id: 'orc', name: 'オーク', lifespan: [50, 70], powerMod: 1.25, incomeMod: 0.95 }
    ],

    jobs: [
      { id: 'villager', name: '村人', basePower: 10, baseIncome: 35, starter: true },
      { id: 'farmer', name: '農夫', basePower: 14, baseIncome: 50, starter: true },
      { id: 'merchant', name: '商人', basePower: 14, baseIncome: 95, starter: true },
      { id: 'sword', name: '剣士', basePower: 28, baseIncome: 75, starter: true },
      { id: 'mage', name: '魔術師', basePower: 30, baseIncome: 85, starter: true },
      { id: 'archer', name: '弓使い', basePower: 25, baseIncome: 70, starter: true },
      { id: 'priest', name: '僧侶', basePower: 20, baseIncome: 65, starter: true },
      { id: 'thief', name: '盗賊', basePower: 24, baseIncome: 80, starter: true },
      { id: 'bandit', name: '山賊', basePower: 34, baseIncome: 90, starter: false },
      { id: 'knight', name: '騎士', basePower: 46, baseIncome: 120, starter: false },
      { id: 'hero', name: '勇者', basePower: 72, baseIncome: 200, starter: false },
      { id: 'king', name: '覇王', basePower: 65, baseIncome: 280, starter: false }
    ],

    cheats: [
      { id: 'weed_talk', name: '雑草と会話できる', rarity: 'N', powerMod: 1.02, incomeMod: 1.05, lifeMod: 0 },
      { id: 'warm_tea', name: 'お茶が常に適温', rarity: 'N', powerMod: 1.0, incomeMod: 1.02, lifeMod: 6 },
      { id: 'lost_sense', name: '絶対方向音痴', rarity: 'N', powerMod: 1.08, incomeMod: 1.0, lifeMod: 0 },
      { id: 'appraisal', name: '半端な鑑定眼', rarity: 'R', powerMod: 1.1, incomeMod: 1.28, lifeMod: 0 },
      { id: 'iron_stomach', name: '無限の胃袋', rarity: 'R', powerMod: 1.2, incomeMod: 1.1, lifeMod: 8 },
      { id: 'slime_friend', name: 'スライムに好かれる', rarity: 'R', powerMod: 1.22, incomeMod: 1.15, lifeMod: 4 },
      { id: 'sword_intuition', name: '剣聖の直感', rarity: 'SR', powerMod: 1.55, incomeMod: 1.2, lifeMod: 5 },
      { id: 'mana_overflow', name: '魔力暴走体質', rarity: 'SR', powerMod: 1.65, incomeMod: 1.25, lifeMod: -5 },
      { id: 'gold_touch', name: '黄金の商才', rarity: 'SR', powerMod: 1.15, incomeMod: 1.65, lifeMod: 0 },
      { id: 'god_blessing', name: '神の気まぐれな寵愛', rarity: 'UR', powerMod: 1.85, incomeMod: 1.7, lifeMod: 20 },
      { id: 'zero_nap', name: '概念無視の昼寝', rarity: 'UR', powerMod: 1.7, incomeMod: 1.35, lifeMod: 35 }
    ],

    stances: [
      { id: 'free', name: '自由放浪', desc: '気の向くまま各地の町や村を旅する' },
      { id: 'guild', name: 'ギルド立身', desc: 'ギルド依頼と迷宮討伐を優先' },
      { id: 'loyal', name: '国家仕官', desc: '所属国の戦争・国境防衛に貢献' },
      { id: 'outlaw', name: '山賊・無法', desc: '国を捨て山賊アジトで略奪生活' }
    ],

    // ワールドに散らばる個性派NPC（A〜Zのドット絵を使用）
    npcs: [
      { id: 'npc_sword', name: '剣聖レオン', charaId: 'M', role: 'genius', desc: '孤高の天才剣士', power: 160, bubble: '⚔️稽古' },
      { id: 'npc_mage', name: '星詠みセラ', charaId: 'G', role: 'genius', desc: '宮廷の天才魔術師', power: 165, bubble: '✨詠唱' },
      { id: 'npc_bandit', name: '山賊王ガロ', charaId: 'H', role: 'bandit', desc: '荒野を統べる無法者', power: 110, bubble: '🏴‍☠️略奪' },
      { id: 'npc_pope', name: '大司教ソロン', charaId: 'S', role: 'priest', desc: '太陽教団の最高司祭', power: 95, bubble: '☀️布教' },
      { id: 'npc_druid', name: '森の巫女ミア', charaId: 'Y', role: 'priest', desc: '精霊の声を聞く巫女', power: 105, bubble: '🌿祝福' },
      { id: 'npc_cult', name: '闇司祭ゼノ', charaId: 'R', role: 'cult', desc: '古竜を崇める怪人', power: 130, bubble: '🔮儀式' },
      { id: 'npc_merch', name: '豪商マリナ', charaId: 'I', role: 'merchant', desc: '大陸を巡る天才商人', power: 60, bubble: '💰商談' },
      { id: 'npc_ninja', name: '影の頭領', charaId: 'X', role: 'scout', desc: '各国の密偵を束ねる忍', power: 140, bubble: '💨偵察' },
      { id: 'npc_king', name: '流浪の老王', charaId: 'Z', role: 'noble', desc: '亡国の王冠を被る賢者', power: 120, bubble: '👑助言' },
      { id: 'npc_demon', name: '魔王軍将校', charaId: 'V', role: 'demon', desc: '侵攻門から現れた竜人', power: 210, bubble: '🔥侵攻' }
    ],

    miracles: [
      { id: 'revelation', name: '天啓の覚醒', cost: 25, desc: '選択キャラの戦力+20＆上級職へ昇格' },
      { id: 'life_gift', name: '生命の祝福', cost: 30, desc: '選択キャラの寿命を+20年延長' },
      { id: 'gold_rain', name: '黄金の恵み', cost: 20, desc: '選択キャラに金貨+500Gを授ける' },
      { id: 'peace_bell', name: '停戦の鐘', cost: 35, desc: '世界の戦争を鎮め、全キャラに信仰+15' }
    ]
  };

  window.GAME_UTIL = {
    pick: arr => arr[Math.floor(Math.random() * arr.length)],
    randInt: (min, max) => Math.floor(Math.random() * (max - min + 1)) + min,
    clamp: (v, lo, hi) => Math.max(lo, Math.min(hi, v))
  };
})();

(() => {
  'use strict';

  window.GAME_DATA = {
    names: {
      first: ['アルト', 'リナ', 'カイル', 'セラ', 'レオン', 'ミア', 'ゼノ', 'ノア', 'ルカ', 'エリス', 'バル', 'フィナ', 'シオン', 'ガロ', 'ユナ', 'ハルト'],
      last: ['フォン', 'クロウ', 'シルヴァ', 'ヴァル', 'アッシュ', 'ルミナス', 'アイアン', 'リーフ', 'ストーム', 'グレイ', 'ノヴァ', 'ベル']
    },

    nations: [
      { id: 'astria', name: 'アストリア王国', short: 'アストリア', color: '#4f86f7', religionId: 'sun', homePos: [4, 5] },
      { id: 'silvania', name: '森王国シルヴァニア', short: 'シルヴァニア', color: '#52b788', religionId: 'spirit', homePos: [14, 4] },
      { id: 'galdo', name: '獣人連邦ガルド', short: 'ガルド', color: '#e76f51', religionId: 'spirit', homePos: [5, 10] },
      { id: 'venetia', name: '商業都市ヴェネティア', short: 'ヴェネティア', color: '#f4c542', religionId: 'sun', homePos: [15, 10] },
      { id: 'arcana', name: '魔導帝国アルカナ', short: 'アルカナ', color: '#a66cff', religionId: 'chaos', homePos: [10, 3] }
    ],

    religions: [
      { id: 'sun', name: '太陽教団', icon: '☀️', site: 'temple_sun' },
      { id: 'spirit', name: '精霊信仰', icon: '🌿', site: 'shrine_spirit' },
      { id: 'chaos', name: '古竜混沌教', icon: '🔮', site: 'cult_altar' }
    ],

    races: [
      { id: 'human', name: '人間', lifespan: [65, 88], powerMod: 1.0, incomeMod: 1.05 },
      { id: 'elf', name: 'エルフ', lifespan: [130, 190], powerMod: 1.08, incomeMod: 1.0 },
      { id: 'beast', name: '獣人', lifespan: [55, 76], powerMod: 1.2, incomeMod: 0.98 },
      { id: 'orc', name: 'オーク', lifespan: [50, 70], powerMod: 1.25, incomeMod: 0.95 }
    ],

    jobs: [
      { id: 'villager', name: '村人', basePower: 10, baseIncome: 40, starter: true },
      { id: 'farmer', name: '農夫', basePower: 14, baseIncome: 55, starter: true },
      { id: 'merchant', name: '商人', basePower: 15, baseIncome: 105, starter: true },
      { id: 'sword', name: '剣士', basePower: 28, baseIncome: 80, starter: true },
      { id: 'mage', name: '魔術師', basePower: 30, baseIncome: 90, starter: true },
      { id: 'archer', name: '弓使い', basePower: 25, baseIncome: 75, starter: true },
      { id: 'priest', name: '僧侶', basePower: 22, baseIncome: 70, starter: true },
      { id: 'thief', name: '盗賊', basePower: 24, baseIncome: 85, starter: true },
      { id: 'bandit', name: '山賊', basePower: 36, baseIncome: 100, starter: false },
      { id: 'knight', name: '騎士', basePower: 48, baseIncome: 130, starter: false },
      { id: 'hero', name: '勇者', basePower: 76, baseIncome: 220, starter: false }
    ],

    cheats: [
      { id: 'weed_talk', name: '雑草と会話できる', rarity: 'N', powerMod: 1.02, incomeMod: 1.05, lifeMod: 0 },
      { id: 'warm_tea', name: 'お茶が常に適温', rarity: 'N', powerMod: 1.0, incomeMod: 1.04, lifeMod: 6 },
      { id: 'lost_sense', name: '絶対方向音痴', rarity: 'N', powerMod: 1.08, incomeMod: 1.0, lifeMod: 0 },
      { id: 'appraisal', name: '半端な鑑定眼', rarity: 'R', powerMod: 1.1, incomeMod: 1.3, lifeMod: 0 },
      { id: 'iron_stomach', name: '無限の胃袋', rarity: 'R', powerMod: 1.2, incomeMod: 1.1, lifeMod: 8 },
      { id: 'slime_friend', name: 'スライムに好かれる', rarity: 'R', powerMod: 1.22, incomeMod: 1.15, lifeMod: 4 },
      { id: 'sword_intuition', name: '剣聖の直感', rarity: 'SR', powerMod: 1.55, incomeMod: 1.2, lifeMod: 5 },
      { id: 'mana_overflow', name: '魔力暴走体質', rarity: 'SR', powerMod: 1.65, incomeMod: 1.25, lifeMod: -5 },
      { id: 'gold_touch', name: '黄金の商才', rarity: 'SR', powerMod: 1.15, incomeMod: 1.65, lifeMod: 0 },
      { id: 'god_blessing', name: '神の気まぐれな寵愛', rarity: 'UR', powerMod: 1.85, incomeMod: 1.7, lifeMod: 20 },
      { id: 'zero_nap', name: '概念無視の昼寝', rarity: 'UR', powerMod: 1.7, incomeMod: 1.35, lifeMod: 35 }
    ],

    // 町で買える武器＆道具
    weapons: [
      { id: 'wood_sword', name: '木の剣', icon: '🏏', cost: 120, power: 8 },
      { id: 'iron_sword', name: '鉄の剣', icon: '🗡️', cost: 280, power: 18 },
      { id: 'silver_staff', name: '銀の魔杖', icon: '🪄', cost: 520, power: 32 },
      { id: 'mithril_blade', name: 'ミスリル刃', icon: '⚔️', cost: 950, power: 52 },
      { id: 'holy_sword', name: '聖剣エクシオン', icon: '✨🗡️', cost: 1800, power: 88 }
    ],
    items: [
      { id: 'potion', name: '回復薬', icon: '🧪', cost: 110, lifeBonus: 2, powerBonus: 2 },
      { id: 'shield', name: '丸盾', icon: '🛡️', cost: 220, lifeBonus: 1, powerBonus: 8 },
      { id: 'charm', name: '幸運のお守り', icon: '🧿', cost: 340, lifeBonus: 3, powerBonus: 5 },
      { id: 'grimoire', name: '古の魔導書', icon: '📘', cost: 480, lifeBonus: 0, powerBonus: 16 }
    ],

    stances: [
      { id: 'free', name: '🏡 気まま旅', desc: '町で遊び・勉強・買い物しつつ旅する' },
      { id: 'guild', name: '🕳️ 冒険・迷宮', desc: 'ギルド依頼と迷宮・古龍討伐を優先' },
      { id: 'loyal', name: '⚔️ 国家従軍', desc: '所属国の戦争・領土拡大に全力貢献' },
      { id: 'outlaw', name: '🏴‍☠️ 山賊・無法', desc: '国を捨て山賊アジトで略奪生活' }
    ],

    // 個性派NPC（A〜Zのドット絵を使用）
    npcs: [
      { id: 'npc_sword', name: '剣聖レオン', charaId: 'M', role: 'genius', power: 160, bubble: '⚔️' },
      { id: 'npc_mage', name: '星詠みセラ', charaId: 'G', role: 'genius', power: 165, bubble: '✨' },
      { id: 'npc_bandit', name: '山賊王ガロ', charaId: 'H', role: 'bandit', power: 115, bubble: '🏴‍☠️' },
      { id: 'npc_pope', name: '大司教ソロン', charaId: 'S', role: 'priest', power: 95, bubble: '☀️' },
      { id: 'npc_druid', name: '森の巫女ミア', charaId: 'Y', role: 'priest', power: 105, bubble: '🌿' },
      { id: 'npc_cult', name: '闇司祭ゼノ', charaId: 'R', role: 'cult', power: 130, bubble: '🔮' },
      { id: 'npc_merch', name: '豪商マリナ', charaId: 'I', role: 'merchant', power: 60, bubble: '💰' },
      { id: 'npc_ninja', name: '影の頭領', charaId: 'X', role: 'scout', power: 140, bubble: '💨' },
      { id: 'npc_king', name: '流浪の老王', charaId: 'Z', role: 'noble', power: 120, bubble: '👑' },
      { id: 'npc_smith', name: '神匠ギデオン', charaId: 'E', role: 'smith', power: 100, bubble: '🔨' }
    ],

    // 8種類の神の介入（すべてマップ上に派手な演出を出す）
    miracles: [
      { id: 'revelation', name: '⚡ 天啓の雷', cost: 20, vfx: 'lightning', icon: '⚡', desc: '選択キャラに雷が落ち戦力+25＆昇格' },
      { id: 'divine_gear', name: '🗡️ 神器授与', cost: 30, vfx: 'gold', icon: '✨🗡️', desc: '伝説の神器(+45戦力)を授ける' },
      { id: 'gold_rain', name: '💰 金貨の雨', cost: 15, vfx: 'gold', icon: '💰', desc: '+600G降らせる（買い物が進む）' },
      { id: 'life_gift', name: '💚 生命の祝福', cost: 25, vfx: 'heal', icon: '💚', desc: '選択キャラの寿命を+20年延ばす' },
      { id: 'spark_war', name: '🔥 戦火の種', cost: 20, vfx: 'war', icon: '🔥', desc: '国家間の戦争を勃発させ勢力図を動かす' },
      { id: 'peace_bell', name: '🕊️ 停戦の鐘', cost: 25, vfx: 'peace', icon: '🕊️', desc: 'すべての戦争を鎮め世界に平和を呼ぶ' },
      { id: 'summon_dragon', name: '🐉 古龍降臨', cost: 30, vfx: 'dragon', icon: '🐉', desc: '暴れる古龍を現在地付近に召喚する' },
      { id: 'fate_meet', name: '🤝 運命の邂逅', cost: 15, vfx: 'peace', icon: '🌟', desc: '天才NPCを転生者の目の前へ呼び寄せる' }
    ]
  };

  window.GAME_UTIL = {
    pick: arr => arr[Math.floor(Math.random() * arr.length)],
    randInt: (min, max) => Math.floor(Math.random() * (max - min + 1)) + min,
    clamp: (v, lo, hi) => Math.max(lo, Math.min(hi, v))
  };
})();

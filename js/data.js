(() => {
  'use strict';

  window.GAME_DATA = {
    SEASONS: ["春", "夏", "秋", "冬"],

    names: {
      first: ["アルト","リナ","カイル","セラ","レオン","ミア","ゼノ","ノア","ルカ","エリス","バル","フィナ","シオン","ガロ","ユナ","ハルト","クロエ","ヴァイス"],
      last:  ["フォン","クロウ","シルヴァ","ヴァル","アッシュ","ルミナス","アイアン","リーフ","ストーム","グレイ","ノヴァ","ベル"]
    },

    nations: [
      { id: 1, key: "astria",   name: "アストリア王国", short: "アストリア", color: "#3b82f6", religion: "☀️太陽教団" },
      { id: 2, key: "silvania", name: "森王国シルヴァ", short: "シルヴァ",   color: "#22c55e", religion: "🌿精霊信仰" },
      { id: 3, key: "galdo",    name: "獣人連邦ガルド", short: "ガルド",     color: "#ef4444", religion: "🔥炎の盟約" },
      { id: 4, key: "venetia",  name: "商業都市ヴェネ", short: "ヴェネ",     color: "#eab308", religion: "☀️太陽教団" },
      { id: 5, key: "arcana",   name: "魔導帝国アルカ", short: "アルカ",     color: "#a855f7", religion: "🔮古竜混沌" }
    ],

    races: [
      { id: "human", name: "人間",     lifespan: [72, 88],   powMod: 1.0,  goldMod: 1.1 },
      { id: "elf",   name: "エルフ",   lifespan: [115, 148], powMod: 1.08, goldMod: 1.0 },
      { id: "beast", name: "獣人",     lifespan: [64, 78],   powMod: 1.18, goldMod: 0.98 },
      { id: "dwarf", name: "ドワーフ", lifespan: [85, 108],  powMod: 1.15, goldMod: 1.12 }
    ],

    jobMeta: {
      warrior_app:  { pow: 12, inc: 30, next: ["warrior", "knight", "magic_war"], reqLv: 4 },
      thief_app:    { pow: 11, inc: 38, next: ["thief"],                          reqLv: 4 },
      priest_app:   { pow: 10, inc: 32, next: ["priest", "mage"],                 reqLv: 4 },

      warrior:      { pow: 26, inc: 55, next: ["hero", "paladin"],                reqLv: 11 },
      knight:       { pow: 28, inc: 65, next: ["paladin", "hero"],                reqLv: 11 },
      magic_war:    { pow: 30, inc: 62, next: ["hero", "archmage"],               reqLv: 11 },
      magic_knight: { pow: 32, inc: 70, next: ["paladin", "archmage"],            reqLv: 11 },
      mage:         { pow: 28, inc: 65, next: ["archmage", "magic_knight"],       reqLv: 11 },
      priest:       { pow: 22, inc: 60, next: ["bishop", "paladin"],              reqLv: 11 },
      thief:        { pow: 24, inc: 78, next: ["thief_king"],                     reqLv: 14 },

      hero:         { pow: 62, inc: 130, next: ["dragon_king"],                   reqLv: 22 },
      paladin:      { pow: 58, inc: 125, next: ["dragon_king"],                   reqLv: 22 },
      archmage:     { pow: 60, inc: 135, next: ["demon_king"],                    reqLv: 22 },
      bishop:       { pow: 52, inc: 120, next: ["dragon_king"],                   reqLv: 22 },

      dragon_king:  { pow: 115, inc: 240, next: [], reqLv: 99 },
      demon_king:   { pow: 120, inc: 230, next: [], reqLv: 99 },
      thief_king:   { pow: 95,  inc: 280, next: [], reqLv: 99 }
    },

    cheats: [
      { id: "weed",    name: "雑草と会話",       rarity: "N",  powMod: 1.04, goldMod: 1.05, lifeMod: 2 },
      { id: "tea",     name: "常時適温のお茶",   rarity: "N",  powMod: 1.02, goldMod: 1.06, lifeMod: 6 },
      { id: "sense",   name: "宝の匂いがわかる", rarity: "R",  powMod: 1.10, goldMod: 1.28, lifeMod: 0 },
      { id: "stomach", name: "無限の胃袋",       rarity: "R",  powMod: 1.18, goldMod: 1.10, lifeMod: 8 },
      { id: "sword",   name: "剣聖の直感",       rarity: "SR", powMod: 1.45, goldMod: 1.15, lifeMod: 4 },
      { id: "mana",    name: "魔力暴走体質",     rarity: "SR", powMod: 1.55, goldMod: 1.20, lifeMod: -4 },
      { id: "gold",    name: "黄金の商才",       rarity: "SR", powMod: 1.15, goldMod: 1.65, lifeMod: 0 },
      { id: "godfav",  name: "神の寵愛",         rarity: "UR", powMod: 1.75, goldMod: 1.60, lifeMod: 16 },
      { id: "eternal", name: "不老の昼寝",       rarity: "UR", powMod: 1.50, goldMod: 1.35, lifeMod: 30 }
    ],

    weapons: [
      { id: "bronze",  name: "青銅の剣",     icon: "🗡️", cost: 140,  pow: 10 },
      { id: "iron",    name: "鋼の刃",       icon: "⚔️", cost: 340,  pow: 22 },
      { id: "rune",    name: "ルーンの杖剣", icon: "🪄", cost: 680,  pow: 40 },
      { id: "mithril", name: "ミスリル聖刃", icon: "💎", cost: 1300, pow: 68 },
      { id: "excal",   name: "星辰の王剣",   icon: "👑", cost: 2600, pow: 115 }
    ],

    items: [
      { id: "elixir",   name: "生命の霊薬",   icon: "🧪", cost: 260, life: 5, pow: 2 },
      { id: "shield",   name: "白銀の大盾",   icon: "🛡️", cost: 320, life: 1, pow: 12 },
      { id: "talisman", name: "精霊の護符",   icon: "🧿", cost: 480, life: 4, pow: 10 },
      { id: "grimoire", name: "禁断の魔導書", icon: "📘", cost: 720, life: 0, pow: 24 }
    ],

    orders: [
      { id: "town",    name: "🏘️ 町暮らし・買物", desc: "町で鍛錬・勉強・遊び・装備購入をのんびり行う" },
      { id: "hunt",    name: "⚔️ 魔物討伐の旅",   desc: "周囲のモンスターを狩って経験値と賞金を稼ぐ" },
      { id: "dungeon", name: "🕳️ 迷宮ボス攻略",   desc: "最寄りのダンジョンへ向かい上位・ボス敵に挑む" },
      { id: "war",     name: "🛡️ 国家従軍・制圧", desc: "所属国の戦争へ参戦し敵領土を塗り替える" },
      { id: "rival",   name: "🔥 ライバル追跡",   desc: "最強のライバルを追いかけ直接対決・切磋琢磨" },
      { id: "dragon",  name: "🐉 古龍討伐の旅",   desc: "16×16の古龍を追跡し伝説の討伐を目指す" },
      { id: "outlaw",  name: "🏴‍☠️ 盗賊王の道",   desc: "国を捨てアジトを拠点に裏社会で成り上がる" },
      { id: "free",    name: "🌿 気ままな放浪",   desc: "大陸を自由に旅しながら様々な出来事を起こす" }
    ],

    chapters: [
      { num: 1, title: "第1章：見習いの旅立ち",   goal: "Lv.5到達 または 最初の転職を果たす", rewardGold: 250, rewardPow: 8 },
      { num: 2, title: "第2章：ライバルとの激突", goal: "ライバルと遭遇し勝負・交流する（または討伐10体）", rewardGold: 500, rewardPow: 15 },
      { num: 3, title: "第3章：上級職への覚醒",   goal: "ランク2（上級職）以上へクラスチェンジする", rewardGold: 900, rewardPow: 24 },
      { num: 4, title: "第4章：大陸大戦と古龍",   goal: "敵領土を制圧 または 古龍/ボスを討伐する", rewardGold: 1500, rewardPow: 38 },
      { num: 5, title: "最終章：伝説の王へ",      goal: "ランク3（王）へ到達、または伝説を刻み次世代へ継承", rewardGold: 3000, rewardPow: 60 }
    ],

    miracles: [
      { id: "thunder", name: "⚡ 天啓の落雷",  cost: 20, desc: "主役に雷が落ち経験値大幅UP＋戦力+15" },
      { id: "gift",    name: "🗡️ 神器降臨",    cost: 35, desc: "神造武器（戦力+85）を主役へ直接授ける" },
      { id: "gold",    name: "💰 金貨の雨",    cost: 15, desc: "+700Gを降らせ、町での買い物を加速" },
      { id: "youth",   name: "💚 若返りの泉",  cost: 25, desc: "寿命+15年＆肉体を癒やす緑の光の柱" },
      { id: "war",     name: "🔥 戦火の種",    cost: 20, desc: "大陸に国家戦争を勃発させ勢力図を激変" },
      { id: "peace",   name: "🕊️ 停戦の鐘",    cost: 25, desc: "世界の戦争を鎮め、全キャラに祝福" },
      { id: "dragon",  name: "🐉 古龍召喚",    cost: 30, desc: "主役のすぐ近くに16×16古龍を降臨させる" }
    ],

    personalityNames: {
      hot: "熱血",
      cool: "クール",
      chill: "のんびり",
      bold: "野心家"
    },

    dialogues: {
      born: {
        hot:   ["よっしゃ、異世界だ！暴れるぞ！", "最高の人生にしてやるぜ！"],
        cool:  ["…ここが新しい世界か。悪くない", "状況把握から始めよう"],
        chill: ["わあ、広い草原〜のんびり行こう", "まずは美味しいもの食べたいな"],
        bold:  ["この大陸、いつか俺が頂点に立つ", "フッ、面白い盤面じゃないか"]
      },
      town_train: {
        hot:   ["はぁっ！まだまだ鍛えるぞ！", "昨日より強くなったぜ！"],
        cool:  ["型を崩すな…次の一撃だ", "無駄な動きを削ぎ落とす"],
        chill: ["よいしょ、無理せずコツコツと", "素振りしたらお腹すいたな〜"],
        bold:  ["強さこそが全てを従える", "雑魚に遅れは取らん"]
      },
      town_study: {
        hot:   ["なるほど！戦術も奥が深いな！", "頭も鍛えて最強になるぜ！"],
        cool:  ["古文書に面白い記述があるな", "知識は剣より鋭い武器になる"],
        chill: ["ふむふむ、この絵本わかりやすい", "図書館って落ち着くなあ"],
        bold:  ["国の歴史と弱点を把握しておくか", "支配者に教養は不可欠だ"]
      },
      town_rest: {
        hot:   ["うめぇ！酒場の肉は最高だ！", "よし、英気を養ったぜ！"],
        cool:  ["たまの休息も任務のうちだ", "静かな一杯が沁みるな"],
        chill: ["ふわぁ…昼寝日和だねぇ", "ここのお茶、ちょうどいい温度〜"],
        bold:  ["酒場ほど情報が集まる場所はない", "今宵の勝利に乾杯だ"]
      },
      buy: {
        hot:   ["{item}ゲット！早く試したいぜ！", "こいつが俺の新しい相棒だ！"],
        cool:  ["{item}か…手によく馴染む", "いい買い物だった"],
        chill: ["わーい、{item}買っちゃった！", "これで旅も安心だね〜"],
        bold:  ["{item}…俺に相応しい逸品だ", "金は力に変えてこそ価値がある"]
      },
      classup: {
        hot:   ["うおお！【{job}】に覚醒したぜ！", "新しい力が溢れてくる！！"],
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
        chill: ["あちゃー、{target}強すぎ〜", "まいったな、少し修行しよっと"],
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
        hot:   ["ぐっ…化け物め！必ずリベンジする！", "熱い…だが退くわけには！"],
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
        hot:   ["うおっ！？神様、ありがとよ！！", "天から力が降ってきたぜ！"],
        cool:  ["…神の介入か。ありがたく頂戴する", "運命が動いた音がしたな"],
        chill: ["わわっ！？神様が見てくれてるの？", "なんだかポカポカする〜"],
        bold:  ["神すら俺に味方するとはな！", "天命は我にあり！！"]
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

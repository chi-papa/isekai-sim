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

    races: [
      { id: "human", name: "人間",     lifespan: [72, 88],   powMod: 1.0,  defMod: 1.0,  goldMod: 1.1 },
      { id: "elf",   name: "エルフ",   lifespan: [115, 148], powMod: 1.08, defMod: 0.95, goldMod: 1.0 },
      { id: "beast", name: "獣人",     lifespan: [64, 78],   powMod: 1.18, defMod: 1.05, goldMod: 0.98 },
      { id: "dwarf", name: "ドワーフ", lifespan: [85, 108],  powMod: 1.14, defMod: 1.18, goldMod: 1.12 }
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

    // 技（物理スキル）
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

    // 魔法（攻撃＆回復）
    spells: {
      "ファイア":   { kind: "atk",  mult: 1.55, mp: 8,  color: "#ff6b4a" },
      "サンダー":   { kind: "atk",  mult: 1.70, mp: 11, color: "#ffe066" },
      "メテオ":     { kind: "atk",  mult: 2.35, mp: 24, color: "#ff4a5a" },
      "地獄の業火": { kind: "atk",  mult: 2.50, mp: 26, color: "#c58bff" },
      "ヒール":     { kind: "heal", healPct: 0.45, mp: 8,  color: "#4cd97b" },
      "大回復":     { kind: "heal", healPct: 0.85, mp: 16, color: "#7de2ff" },
      "聖なる祈り": { kind: "pray", healPct: 0.35, mp: 10, color: "#fff3a8" }
    },

    cheats: [
      { id: "weed",    name: "雑草と会話",       rarity: "N",  powMod: 1.04, goldMod: 1.05, lifeMod: 2 },
      { id: "tea",     name: "常時適温のお茶",   rarity: "N",  powMod: 1.02, goldMod: 1.06, lifeMod: 6 },
      { id: "sense",   name: "宝の匂いがわかる", rarity: "R",  powMod: 1.10, goldMod: 1.28, lifeMod: 0 },
      { id: "stomach", name: "無限の胃袋",       rarity: "R",  powMod: 1.18, goldMod: 1.10, lifeMod: 8 },
      { id: "sword",   name: "剣聖の直感",       rarity: "SR", powMod: 1.42, goldMod: 1.15, lifeMod: 4 },
      { id: "mana",    name: "魔力暴走体質",     rarity: "SR", powMod: 1.50, goldMod: 1.20, lifeMod: -4 },
      { id: "gold",    name: "黄金の商才",       rarity: "SR", powMod: 1.15, goldMod: 1.65, lifeMod: 0 },
      { id: "godfav",  name: "星辰の導き",       rarity: "UR", powMod: 1.68, goldMod: 1.55, lifeMod: 16 },
      { id: "eternal", name: "不老の昼寝",       rarity: "UR", powMod: 1.45, goldMod: 1.35, lifeMod: 30 }
    ],

    // 武器（店売り＋レア探索・隕石・火山限定ドロップ）
    weapons: [
      { id: "bronze",   name: "青銅の剣",       rarity: "N",    icon: "🗡️", cost: 130,  pow: 10, shop: true },
      { id: "iron",     name: "鋼のロングソード", rarity: "N",    icon: "⚔️", cost: 320,  pow: 22, shop: true },
      { id: "rune",     name: "ルーンの魔杖剣", rarity: "R",    icon: "🪄", cost: 680,  pow: 40, shop: true },
      { id: "mithril",  name: "ミスリル聖刃",   rarity: "SR",   icon: "💎", cost: 1400, pow: 68, shop: true },
      { id: "flame",    name: "紅蓮火山の業炎剣", rarity: "UR",   icon: "🔥", cost: 0,    pow: 96, shop: false, source: "volcano" },
      { id: "stariron", name: "隕鉄の星剣",     rarity: "MYTH", icon: "☄️", cost: 0,    pow: 128, shop: false, source: "meteor" },
      { id: "dragon_b", name: "竜殺しの神剣",   rarity: "MYTH", icon: "👑", cost: 0,    pow: 140, shop: false, source: "dragon" }
    ],

    // 防具（店売り＋レア限定ドロップ）
    armors: [
      { id: "leather",  name: "革の胸当て",     rarity: "N",    icon: "🦺", cost: 120,  def: 8,  hp: 20, shop: true },
      { id: "chain",    name: "鎖帷子",         rarity: "N",    icon: "🛡️", cost: 300,  def: 18, hp: 45, shop: true },
      { id: "silver_a", name: "白銀の騎士鎧",   rarity: "R",    icon: "⚜️", cost: 650,  def: 32, hp: 80, shop: true },
      { id: "mith_a",   name: "ミスリル聖鎧",   rarity: "SR",   icon: "💠", cost: 1350, def: 52, hp: 130, shop: true },
      { id: "magma_a",  name: "黒曜火山の炎鎧", rarity: "UR",   icon: "🌋", cost: 0,    def: 76, hp: 190, shop: false, source: "volcano" },
      { id: "aegis",    name: "星屑のイージス", rarity: "MYTH", icon: "✨", cost: 0,    def: 105,hp: 260, shop: false, source: "meteor" }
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

    // 主役への指示（8種・教会での祈り＆ギルド依頼を含む）
    orders: [
      { id: "town",    name: "🏘️ 町暮らし・買物", desc: "町で鍛錬・勉強・武器防具の買い物を楽しむ" },
      { id: "guild",   name: "📜 ギルド依頼・昇格", desc: "ギルドを巡り依頼達成・ランク昇格とレア報酬を狙う" },
      { id: "church",  name: "⛪ 教会巡礼・祈り",   desc: "教会で回復と祈りを捧げ、信仰と長寿を高める" },
      { id: "hunt",    name: "⚔️ 魔物討伐の旅",   desc: "周囲のモンスターを技と魔法で狩りまくる" },
      { id: "dungeon", name: "🕳️ 迷宮・火山・隕石", desc: "迷宮や火山・隕石跡へ挑み超レア装備を狙う" },
      { id: "war",     name: "🛡️ 国家従軍・制圧", desc: "所属国の戦争へ参戦し敵領土を塗り替える" },
      { id: "rival",   name: "🔥 ライバル追跡",   desc: "ライバルを追いかけ直接対決で切磋琢磨" },
      { id: "dragon",  name: "🐉 古龍討伐の旅",   desc: "16×16の古龍を追跡し伝説の討伐を目指す" }
    ],

    chapters: [
      { num: 1, title: "第1章：見習いの旅立ち",   goal: "Lv.5到達 または 最初の転職を果たす", rewardGold: 250, rewardPow: 8 },
      { num: 2, title: "第2章：ギルドとライバル", goal: "ライバルと遭遇、またはギルドランクD到達", rewardGold: 500, rewardPow: 15 },
      { num: 3, title: "第3章：上級職への覚醒",   goal: "ランク2（上級職）以上へクラスチェンジする", rewardGold: 900, rewardPow: 24 },
      { num: 4, title: "第4章：天変地異と大戦",   goal: "敵領土を制圧、または古龍/レア装備を獲得", rewardGold: 1500, rewardPow: 38 },
      { num: 5, title: "最終章：伝説の王へ",      goal: "ランク3（王）へ到達、または伝説を次世代へ継承", rewardGold: 3000, rewardPow: 60 }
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
        hot:   ["ギルド依頼完了！ランク上がったぜ！", "次のデカい依頼はどこだ！"],
        cool:  ["依頼達成。報酬を受け取ろう", "ギルドの評価も上がってきたな"],
        chill: ["おつかい完了〜みんな喜んでたよ", "ギルドの看板娘さん優しいね"],
        bold:  ["ギルドの名声も俺のものだ", "最高ランクまで一気に駆け上がる"]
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

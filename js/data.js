(() => {
  'use strict';

  window.GAME_DATA = {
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

    // 幼少期（Sec1）の過ごし方 6コース
    childOrders: [
      {
        id: "school", name: "🏫 学校で学ぶ", desc: "魔攻・耐魔法・人望が伸びる（魔導師/賢者向き）",
        targetType: "town",
        gains: { magAtk: 4, magDef: 4, charm: 2, align: 3, gold: 10 },
        act: "📖登校", bubble: "📖勉強中"
      },
      {
        id: "master", name: "⚔️ 師匠につく", desc: "物攻・耐肉体が大きく伸びる（騎士/戦士向き）",
        targetType: "guild",
        gains: { physAtk: 5, physDef: 4, charisma: 1, align: 2, gold: 15 },
        act: "⚔️修行", bubble: "⚔️師匠の稽古"
      },
      {
        id: "outlaw", name: "🏴‍☠️ 山賊・海賊の子分", desc: "闇攻撃・耐闇・カリスマが伸び闇寄りになる",
        targetType: "bandit",
        gains: { darkAtk: 5, darkDef: 3, charisma: 3, align: -12, gold: 45 },
        act: "🏴‍☠️子分", bubble: "🏴‍☠️悪巧み"
      },
      {
        id: "church", name: "⛪ 教会で祈り奉仕", desc: "耐魔法・耐闇・回復魔法が伸び光寄りになる",
        targetType: "church",
        gains: { magDef: 3, darkDef: 4, charm: 3, align: 12, gold: 5 },
        act: "⛪奉仕", bubble: "🙏祈り"
      },
      {
        id: "play", name: "🏘️ 町のみんなと遊ぶ", desc: "人望（コミュ力）・カリスマ・好かれやすさが急上昇",
        targetType: "capital",
        gains: { charm: 5, charisma: 4, physDef: 2, align: 5, gold: 25 },
        act: "🎲遊び", bubble: "😄仲間づくり"
      },
      {
        id: "spar", name: "🌲 町外れで実戦修行", desc: "モンスターと土煙バトル！実戦経験と賞金を得る",
        targetType: "wild",
        gains: { physAtk: 3, physDef: 3, darkAtk: 2, align: 0, gold: 20 },
        act: "⚔️実戦", bubble: "⚔️腕試し!"
      }
    ],

    // 技＆魔法定義
    skills: {
      "体当たり":   { kind: "phys", mult: 1.25, mp: 3, color: "#ffd400" },
      "強斬り":     { kind: "phys", mult: 1.40, mp: 5, color: "#ff9f43" },
      "不意打ち":   { kind: "dark", mult: 1.45, mp: 5, color: "#c58bff" },
      "鉄壁ガード": { kind: "phys", mult: 1.20, mp: 5, color: "#7de2ff" }
    },
    spells: {
      "ファイア": { kind: "mag",  mult: 1.50, mp: 7, color: "#ff6b4a" },
      "サンダー": { kind: "mag",  mult: 1.65, mp: 9, color: "#ffe066" },
      "ダーク":   { kind: "dark", mult: 1.55, mp: 8, color: "#a855f7" },
      "ヒール":   { kind: "heal", healPct: 0.45, mp: 6, color: "#4cd97b" }
    },

    weapons: [
      { id: "wood",    name: "木刀",         rarity: "N", icon: "🏏", cost: 80,  pow: 6 },
      { id: "bronze",  name: "青銅の剣",     rarity: "N", icon: "🗡️", cost: 160, pow: 12 },
      { id: "iron",    name: "鋼の刃",       rarity: "R", icon: "⚔️", cost: 340, pow: 24 },
      { id: "rune",    name: "ルーンの魔杖", rarity: "SR",icon: "🪄", cost: 680, pow: 40 }
    ],
    armors: [
      { id: "cloth",   name: "丈夫な旅服",   rarity: "N", icon: "👕", cost: 80,  def: 5,  hp: 15 },
      { id: "leather", name: "革の胸当て",   rarity: "N", icon: "🦺", cost: 160, def: 10, hp: 30 },
      { id: "chain",   name: "鎖帷子",       rarity: "R", icon: "🛡️", cost: 340, def: 20, hp: 60 }
    ],

    // 性格（戦闘時の逃走判定・セリフ口調に直結）
    personalityNames: {
      hot:   "熱血（最後まで戦う）",
      cool:  "クール（不利なら撤退）",
      chill: "のんびり（よく逃げる）",
      bold:  "野心家（強気に攻める）"
    },
    fleeThreshold: { hot: 0.0, bold: 0.12, cool: 0.35, chill: 0.50 },

    // 全60種のチート能力（N:15 / R:15 / SR:12 / UR:10 / MYTH:8）
    cheats: [
      // 【N】15種
      { id:"c01", rarity:"N", name:"雑草と会話できる", desc:"道端の草が落とし物や薬草の場所を教えてくれる。", mods:{ charm:5 }, effect:"weed" },
      { id:"c02", rarity:"N", name:"お茶が常に適温", desc:"休息時のHP/MP回復量が1.4倍になるささやかな加護。", mods:{ magDef:5 }, effect:"tea" },
      { id:"c03", rarity:"N", name:"絶対方向音痴", desc:"よく迷うが、予想外のレア発見率が上がる。", mods:{ darkDef:4 }, effect:"lost" },
      { id:"c04", rarity:"N", name:"蚊に刺されない", desc:"森での戦闘ダメージを常に15%軽減する。", mods:{ physDef:4 }, effect:"bug" },
      { id:"c05", rarity:"N", name:"常にいい匂いがする", desc:"人から好かれやすく人望+12、町の仕事収入増。", mods:{ charm:12 }, effect:"scent" },
      { id:"c06", rarity:"N", name:"寝癖がつかない", desc:"印象が良くギルドや町での評価が上がりやすい。", mods:{ charm:8, charisma:4 }, effect:"hair" },
      { id:"c07", rarity:"N", name:"じゃんけん絶対勝利", desc:"ライバル対決の勝敗にわずかな幸運補正。", mods:{ charisma:6 }, effect:"rps" },
      { id:"c08", rarity:"N", name:"値切り上手", desc:"武器・防具の購入価格が常に15%OFFになる。", mods:{ charm:6 }, effect:"bargain" },
      { id:"c09", rarity:"N", name:"早起き三文の徳", desc:"節目のたびにコツコツお小遣いを拾う。", mods:{ physDef:3 }, effect:"early" },
      { id:"c10", rarity:"N", name:"動物にモテる", desc:"獣系モンスターからの被ダメージを軽減。", mods:{ physDef:6, charm:6 }, effect:"animal" },
      { id:"c11", rarity:"N", name:"腹痛にならない", desc:"どんな環境でも自然回復が止まらない頑丈な体。", mods:{ physDef:5, darkDef:5 }, effect:"gut" },
      { id:"c12", rarity:"N", name:"石ころを遠くへ飛ばせる", desc:"序盤だけ物理攻撃+10と異常に強い特技。", mods:{ physAtk:10 }, effect:"stone" },
      { id:"c13", rarity:"N", name:"忘れ物を必ず見つける", desc:"戦闘で逃走・敗北してもお金を一切落とさない。", mods:{ darkDef:6 }, effect:"find" },
      { id:"c14", rarity:"N", name:"雨が降ると少し元気", desc:"気分が乗ると魔法攻撃とMP回復が上がる。", mods:{ magAtk:7 }, effect:"rain" },
      { id:"c15", rarity:"N", name:"どこでも熟睡できる", desc:"移動中も毎ターン少しずつHPが自然回復する。", mods:{ physDef:4, magDef:4 }, effect:"sleep" },
      // 【R】15種
      { id:"c16", rarity:"R", name:"宝の匂いがわかる", desc:"迷宮や探索でのレア発見率と獲得金が大幅上昇。", mods:{ darkAtk:6, charm:6 }, effect:"treasure" },
      { id:"c17", rarity:"R", name:"無限の胃袋", desc:"敵を倒すたびにHPが回復し最大HPも高い。", mods:{ physDef:10, physAtk:6 }, effect:"stomach" },
      { id:"c18", rarity:"R", name:"半端な鑑定眼", desc:"装備購入20%OFF＆稀に掘り出し物を見抜く。", mods:{ magAtk:6, charm:8 }, effect:"appraise" },
      { id:"c19", rarity:"R", name:"スライムに好かれる", desc:"スライム系に無傷で勝利し報酬2倍。", mods:{ charm:10, magDef:6 }, effect:"slime" },
      { id:"c20", rarity:"R", name:"鉄壁の皮膚", desc:"肉体耐性が大幅に上昇し通常攻撃を弾き返す。", mods:{ physDef:18 }, effect:"skin" },
      { id:"c21", rarity:"R", name:"ギルドの顔役", desc:"人望とカリスマが高く依頼報酬が1.5倍になる。", mods:{ charm:14, charisma:12 }, effect:"guild" },
      { id:"c22", rarity:"R", name:"敬虔な祈り手", desc:"光傾向と耐闇が高く、教会での恩恵が2倍。", mods:{ darkDef:15, magDef:10, align:15 }, effect:"pray" },
      { id:"c23", rarity:"R", name:"魔力の泉", desc:"MP回復量が2倍になり魔法を連発できる。", mods:{ magAtk:12, magDef:8 }, effect:"mana" },
      { id:"c24", rarity:"R", name:"鍛冶屋気質", desc:"装備中の武器・防具の性能が1.25倍に引き上がる。", mods:{ physAtk:10, physDef:10 }, effect:"smith" },
      { id:"c25", rarity:"R", name:"韋駄天の足", desc:"移動速度が速く、逃走成功率も極めて高い。", mods:{ physAtk:8, darkAtk:8 }, effect:"fast" },
      { id:"c26", rarity:"R", name:"逆境の根性", desc:"HP40%以下で全攻撃・防御が一時的に1.45倍。", mods:{ physAtk:10, physDef:10 }, effect:"grit" },
      { id:"c27", rarity:"R", name:"魔物言語の理解", desc:"魔物と会話して戦わず貢物をもらうことがある。", mods:{ charm:16, darkDef:8 }, effect:"talk_m" },
      { id:"c28", rarity:"R", name:"旅商人の才覚", desc:"町に立ち寄るたびに交易利益を生み出す。", mods:{ charm:12, charisma:8 }, effect:"merch" },
      { id:"c29", rarity:"R", name:"薬草学の達人", desc:"森を通るたびにHP回復＆薬草売却で稼ぐ。", mods:{ magDef:10, darkDef:10 }, effect:"herb" },
      { id:"c30", rarity:"R", name:"国境の守護者", desc:"自国領土内での戦闘で攻防ともに1.35倍。", mods:{ physDef:14, charisma:10 }, effect:"border" },
      // 【SR】12種
      { id:"c31", rarity:"SR", name:"剣聖の直感", desc:"物理攻撃が飛躍的に上昇し、技の威力が1.25倍。", mods:{ physAtk:26, physDef:10 }, effect:"sword" },
      { id:"c32", rarity:"SR", name:"魔力暴走体質", desc:"規格外の魔法火力を誇る魔導の天才。", mods:{ magAtk:30, magDef:12 }, effect:"overload" },
      { id:"c33", rarity:"SR", name:"黄金の商才", desc:"圧倒的な資金力で最速で最強装備を揃える。", mods:{ charm:20, charisma:18 }, effect:"gold" },
      { id:"c34", rarity:"SR", name:"経験値倍増の器", desc:"あらゆる修練の吸収速度が1.6倍になる。", mods:{ physAtk:12, magAtk:12, charisma:10 }, effect:"exp2" },
      { id:"c35", rarity:"SR", name:"戦場の覇王", desc:"軍団指揮時の兵士バフと領土制圧力が大幅増。", mods:{ physAtk:18, charisma:26 }, effect:"warlord" },
      { id:"c36", rarity:"SR", name:"宿敵殺し", desc:"ライバルとの決闘時のみ全能力が1.45倍。", mods:{ physAtk:16, darkAtk:16 }, effect:"rival" },
      { id:"c37", rarity:"SR", name:"聖女の加護", desc:"回復魔法の効率が倍増し、周囲の仲間を癒やす。", mods:{ magDef:22, darkDef:22, charm:18, align:25 }, effect:"saint" },
      { id:"c38", rarity:"SR", name:"炎熱無効の体", desc:"火山・焦土での戦闘力と耐性が跳ね上がる。", mods:{ physDef:20, magDef:18 }, effect:"fireproof" },
      { id:"c39", rarity:"SR", name:"影の暗殺術", desc:"闇攻撃と奇襲に優れ、格上にも一撃必殺を狙う。", mods:{ darkAtk:28, darkDef:12, align:-15 }, effect:"assassin" },
      { id:"c40", rarity:"SR", name:"不屈の肉体", desc:"致命傷をHP1で耐え抜き、逆転の機会を掴む。", mods:{ physDef:24, darkDef:14 }, effect:"endure" },
      { id:"c41", rarity:"SR", name:"英雄のカリスマ", desc:"人望とカリスマが極めて高く有力NPCを惹きつける。", mods:{ charm:24, charisma:28, align:15 }, effect:"hero_chr" },
      { id:"c42", rarity:"SR", name:"宝箱レーダー", desc:"迷宮・火山・隕石跡でレア装備を高確率で発見。", mods:{ darkAtk:14, charm:14 }, effect:"radar" },
      // 【UR】10種
      { id:"c43", rarity:"UR", name:"星辰の導き", desc:"全能力が高水準に開花し、星鉄装備と共鳴する。", mods:{ physAtk:24, magAtk:24, magDef:20, charisma:20 }, effect:"star" },
      { id:"c44", rarity:"UR", name:"概念無視の昼寝", desc:"休むだけで傷も疲労も完全消滅し能力まで伸びる。", mods:{ physDef:26, magDef:26, darkDef:26 }, effect:"nap" },
      { id:"c45", rarity:"UR", name:"竜殺しの血統", desc:"古龍・ボス戦での攻撃力が2倍以上に跳ね上がる。", mods:{ physAtk:34, physDef:20 }, effect:"dragonslayer" },
      { id:"c46", rarity:"UR", name:"技と魔法の天才", desc:"物理・魔法・闇のすべてを自在に操る万能の鬼才。", mods:{ physAtk:25, magAtk:25, darkAtk:25 }, effect:"genius" },
      { id:"c47", rarity:"UR", name:"天災の呼び声", desc:"神の法則（隕石・噴火）を近くに引き寄せる異能。", mods:{ magAtk:28, darkAtk:20, charisma:16 }, effect:"calamity" },
      { id:"c48", rarity:"UR", name:"万物吸収（グラトニー）", desc:"敵を倒すたびに少しずつ恒久的に強くなり続ける。", mods:{ physAtk:18, darkAtk:22, physDef:18 }, effect:"gluttony" },
      { id:"c49", rarity:"UR", name:"絶対防御（イージス）", desc:"あらゆる物理・魔法・闇ダメージを大幅に軽減する要塞。", mods:{ physDef:40, magDef:40, darkDef:30 }, effect:"aegis" },
      { id:"c50", rarity:"UR", name:"覇王色の威圧", desc:"圧倒的カリスマで格下の魔物を戦わず退散させる。", mods:{ charisma:42, physAtk:22, darkAtk:16 }, effect:"haki" },
      { id:"c51", rarity:"UR", name:"光の統率者", desc:"軍を率いたとき全兵士の攻防を劇的に底上げする。", mods:{ charisma:38, charm:34, align:35 }, effect:"commander" },
      { id:"c52", rarity:"UR", name:"無限詠唱", desc:"技と魔法の消費MPが0になり毎ターン必殺技を放つ。", mods:{ magAtk:36, magDef:20 }, effect:"inf_mp" },
      // 【MYTH】8種
      { id:"c53", rarity:"MYTH", name:"世界樹の化身", desc:"規格外の耐性と自己再生を誇る大地の守護者。", mods:{ physDef:45, magDef:45, darkDef:45, charm:30, align:40 }, effect:"worldtree" },
      { id:"c54", rarity:"MYTH", name:"破壊神の片鱗", desc:"防御は紙だが全攻撃力が異次元に跳ね上がる狂戦士。", mods:{ physAtk:60, darkAtk:45, physDef:-10, align:-35 }, effect:"destroyer" },
      { id:"c55", rarity:"MYTH", name:"運命改変", desc:"敗北の瞬間に時間を巻き戻し逆転勝利を起こす奇跡。", mods:{ magAtk:30, charisma:30, darkDef:30 }, effect:"fate" },
      { id:"c56", rarity:"MYTH", name:"呪われた黄金手", desc:"異常な財力を生み出すが闇属性へ強く傾く劇薬。", mods:{ charm:25, charisma:35, darkAtk:25, align:-40 }, effect:"midas" },
      { id:"c57", rarity:"MYTH", name:"魔王の器", desc:"闇のカリスマで魔物や無法者を従える絶対的悪の器。", mods:{ darkAtk:52, magAtk:35, charisma:40, align:-55 }, effect:"demonlord" },
      { id:"c58", rarity:"MYTH", name:"神の代弁者", desc:"光の極致。圧倒的な人望と耐闇で世界を導く聖者。", mods:{ magDef:42, darkDef:50, charm:45, charisma:35, align:55 }, effect:"oracle" },
      { id:"c59", rarity:"MYTH", name:"因果逆転の道化", desc:"格上の強敵と戦うほど自分の能力が跳ね上がる異端。", mods:{ darkAtk:35, charm:25, darkDef:25 }, effect:"joker" },
      { id:"c60", rarity:"MYTH", name:"万象の覇者", desc:"攻防・人望・カリスマすべてが神話級に輝く奇跡の星。", mods:{ physAtk:35, magAtk:35, physDef:30, magDef:30, charm:30, charisma:30 }, effect:"apex" }
    ],

    dialogues: {
      born: {
        hot:   ["よっしゃ！この町で一番強くなるぜ！", "まずは体を鍛えようぜ！"],
        cool:  ["…ここが俺の育つ町か。計画的に学ぼう", "力を蓄える時期だな"],
        chill: ["わあ、にぎやかな町〜みんなで遊ぼうよ", "まずはおやつ食べたいな〜"],
        bold:  ["いつかこの大陸を俺が動かしてやる", "フッ、ここから成り上がってやるぜ"]
      },
      train: {
        hot:   ["はぁっ！もう一本お願いします師匠！", "腕が鳴るぜ！"],
        cool:  ["基礎を疎かにするな…次は魔力制御だ", "着実に伸びているな"],
        chill: ["ふぅ〜がんばった！ちょっと休憩〜", "みんなと一緒だと楽しいね"],
        bold:  ["この力でライバルどもをねじ伏せる", "もっと強い力を手に入れるぞ"]
      },
      outlaw: {
        hot:   ["おい、そこの兄貴！俺にも一仕事くれよ！", "力比べなら負けねぇぜ！"],
        cool:  ["裏社会のルールも知っておくべきだな", "使える手はすべて使う"],
        chill: ["わわ、海賊さんって意外と優しいね〜", "宝の地図ってほんとにあるの？"],
        bold:  ["いずれこの一味、俺が乗っ取ってやる", "綺麗事だけじゃ生き残れん"]
      },
      flee: {
        hot:   ["くそっ、ここは一旦退くぜ！"],
        cool:  ["…分が悪い。戦略的撤退だ"],
        chill: ["ひゃああ！ムリムリ！逃げろー！！"],
        bold:  ["チッ…今は退くが、次は覚悟しろ！"]
      },
      win: {
        hot:   ["やったぜ！！俺の勝ちだ！"],
        cool:  ["決着だな。問題ない"],
        chill: ["ふう〜勝てちゃった！よかった〜"],
        bold:  ["フハハ！この程度、造作もない！"]
      },
      rival_win: {
        hot:   ["{target}！いい勝負だったぜ！またな！"],
        cool:  ["{target}、まだ俺には届かないな"],
        chill: ["勝っちゃった〜{target}も強いね！"],
        bold:  ["{target}よ、俺の踏み台になれ！"]
      },
      rival_lose: {
        hot:   ["くそっ、{target}…次は絶対勝つ！"],
        cool:  ["…{target}、見事だ。次は負けない"],
        chill: ["あちゃー、{target}強すぎ〜"],
        bold:  ["屈辱だ…{target}、覚えておけ！"]
      },
      cheat_awake: {
        hot:   ["うおお！【{cheat}】が俺の中で目覚めたぜ！！"],
        cool:  ["これが俺の異能【{cheat}】か…面白い"],
        chill: ["わあ！【{cheat}】だって！これすごいのかな？"],
        bold:  ["見ろ！【{cheat}】の力…時代は俺のものだ！"]
      }
    }
  };

  window.GAME_UTIL = {
    pick: arr => arr[Math.floor(Math.random() * arr.length)],
    randInt: (lo, hi) => Math.floor(Math.random() * (hi - lo + 1)) + lo,
    clamp: (v, lo, hi) => Math.max(lo, Math.min(hi, v)),
    // 強さランク（★1〜★5）を直感的に算出
    calcTier(power) {
      if (power >= 150) return 5;
      if (power >= 95)  return 4;
      if (power >= 55)  return 3;
      if (power >= 28)  return 2;
      return 1;
    }
  };
})();

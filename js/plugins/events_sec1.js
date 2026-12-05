(() => {
  'use strict';

  // セクション1 登場人物の見た目・肩書き定義
  const CAST = {
    hero:     { name: "主人公",           job: "warrior_app", rank: 0 },
    father:   { name: "父・ガルド",       job: "knight",      rank: 1 },
    mother:   { name: "母・ミナ",         job: "priest_app",  rank: 0 },
    edward:   { name: "エドワード先生",   job: "archmage",    rank: 2 },
    toma:     { name: "親友・トマ",       job: "warrior_app", rank: 0 },
    lily:     { name: "友達・リリィ",     job: "priest",      rank: 1 },
    leon:     { name: "ライバル・レオン", job: "knight",      rank: 1 },
    crow:     { name: "ライバル・クロウ", job: "thief",       rank: 1 },
    sera:     { name: "ライバル・セラ",   job: "mage",        rank: 1 },
    genzo:    { name: "師匠・ゲンゾウ",   job: "hero",        rank: 2 },
    barbaros: { name: "海賊・バルバロス", job: "thief_king",  rank: 3 },
    garo:     { name: "山賊・ガロ",       job: "warrior",     rank: 1 },
    shop:     { name: "武器屋の親父",     job: "warrior",     rank: 0 },
    master:   { name: "酒場のマスター",   job: "warrior",     rank: 1 }
  };

  // メインストーリー全7幕（イベントクリア方式）
  const MAIN_ACTS = [
    {
      act: 1,
      title: "第1幕：はじめての朝と、父の木刀",
      nav: "王立学校へ初登校して先生・友達と会おう",
      target: "school",
      introLines: [
        { sp: "mother", text: "ほら、朝よ！ 今日は王立学校の初登校でしょ。ちゃんと朝ごはん食べなさい！" },
        { sp: "father", text: "……これを持っていけ。俺が削った木刀だ。剣は守りたいもんができた時に重さがわかる。" },
        { sp: "hero",   text: "ありがとう、父さん、母さん！ よし、まずは王立学校へ行こう！" }
      ],
      event: {
        title: "王立学校への初登校",
        lines: [
          { sp: "edward", text: "よく来たな。私が担任のエドワードだ。魔法も剣も道具にすぎん。どう使うかをここで学びなさい。" },
          { sp: "toma",   text: "おい、新入り！ 俺はトマだ！ 南西の風車農村に住んでるんだ、よろしくな！" },
          { sp: "lily",   text: "わ、わたしはリリィです。大教会のお手伝いもしてるの。怪我したら言ってね。" },
          { sp: "leon",   text: "ふん、騎士家のレオンだ。平民のくせに面白い目をしてるな……さっそく校庭で一合交えよう！" }
        ],
        choices: [
          { label: "「受けて立つ！」真っ向から勝負する", hint: "物攻+3 / レオンとの因縁UP / 模擬戦へ", fx: { physAtk: 3, bonds: { leon: 2 } }, battle: "act1_leon" },
          { label: "「手加減よろしく！」笑顔で受ける",   hint: "人望+4 / トマ＆リリィの絆UP / 模擬戦へ", fx: { charm: 4, bonds: { toma: 1, lily: 1, leon: 1 } }, battle: "act1_leon" }
        ]
      }
    },
    {
      act: 2,
      title: "第2幕：町の顔ぶれと、自分の流儀",
      nav: "好きな過ごし方で3回修行して自分の流儀を掴もう",
      target: "train3",
      event: {
        title: "芽生え始めた自分の才能",
        lines: [
          { sp: "edward", text: "ほう……町での暮らしの中で、お前なりの『流儀』が見えてきたようだな。" },
          { sp: "genzo",  text: "ガハハ！ いい目つきになってきやがった。そろそろ基礎の技と魔法を体に刻む頃合いだぜ！" }
        ],
        choices: [
          { label: "剣と体のキレを極める（強斬りを習得）",   hint: "物攻+5 / 耐肉体+4 / 技『強斬り』", fx: { physAtk: 5, physDef: 4, skill: "強斬り", bonds: { genzo: 2 } } },
          { label: "魔力の流れを極める（サンダーを習得）",   hint: "魔攻+5 / 耐魔法+4 / 魔法『サンダー』", fx: { magAtk: 5, magDef: 4, spell: "サンダー", bonds: { edward: 2, sera: 1 } } },
          { label: "裏の立ち回りを極める（不意打ちを習得）", hint: "闇攻+6 / カリスマ+4 / 技『不意打ち』", fx: { darkAtk: 6, charisma: 4, align: -8, skill: "不意打ち", bonds: { crow: 2 } } }
        ]
      }
    },
    {
      act: 3,
      title: "第3幕：王立学校の夏の公開演習",
      nav: "王立学校へ向かい、夏の公開演習に参加しよう",
      target: "school",
      event: {
        title: "夏の公開演習（両親も見守る晴れ舞台）",
        lines: [
          { sp: "edward", text: "本日、夏の公開演習を行う！ 町の住民や両親も見ている。日頃の成果を示せ！" },
          { sp: "sera",   text: "……魔導部門の首席は譲らないわ。あなた、どの部門で挑むつもり？" },
          { sp: "mother", text: "がんばってー！ お父さんもほら、ちゃんと見てるわよ！" }
        ],
        choices: [
          { label: "⚔️ 実技部門でレオンと競う",   hint: "物攻+6 / 耐肉体+5 / +100G", fx: { physAtk: 6, physDef: 5, money: 100, bonds: { leon: 2, father: 2 } } },
          { label: "✨ 魔導部門でセラと競う",     hint: "魔攻+6 / 耐魔法+5 / +100G", fx: { magAtk: 6, magDef: 5, money: 100, bonds: { sera: 2, edward: 2 } } },
          { label: "🤝 連携部門でトマ＆リリィと組む", hint: "人望+8 / カリスマ+5 / +100G", fx: { charm: 8, charisma: 5, money: 100, bonds: { toma: 2, lily: 2, mother: 2 } } }
        ]
      }
    },
    {
      act: 4,
      title: "第4幕：港の霧と、光と闇の分かれ道",
      nav: "南の『海賊の入り江』で起きた騒ぎを確かめよう",
      target: "pirate",
      event: {
        title: "港の倉庫・夜の密輸騒ぎ",
        lines: [
          { sp: "crow",     text: "チッ、見られたか……。おい、お前。見て見ぬふりしてくれりゃ分け前をやるぜ。" },
          { sp: "barbaros", text: "ガハハ！ 小僧、悪徳商人の蔵からちょいと拝借しただけだ。さぁ、どう動く？" }
        ],
        choices: [
          { label: "☀️ 「ダメなものはダメだ！」衛兵へ知らせる", hint: "光+22 / 耐闇+6 / レオン・リリィの信頼UP", fx: { align: 22, darkDef: 6, charm: 4, bonds: { lily: 2, leon: 1 } } },
          { label: "🌑 「分け前をもらおう」裏の取引を学ぶ",     hint: "闇-22 / 闇攻+7 / カリスマ+6 / +180G", fx: { align: -22, darkAtk: 7, charisma: 6, money: 180, bonds: { crow: 3 } } },
          { label: "🤝 「返す代わりに仕事をもらえ」仲介する",   hint: "人望+10 / カリスマ+5 / 全員から一目置かれる", fx: { charm: 10, charisma: 5, money: 80, bonds: { crow: 2, toma: 1 } } }
        ]
      }
    },
    {
      act: 5,
      title: "第5幕：夕暮れの広場・ライバル激突",
      nav: "中央市場広場でライバルとの宿命の決闘に挑もう",
      target: "capital",
      event: {
        title: "夕暮れの噴水前・宿命の火花",
        lines: [
          { sp: "leon", text: "ちょうどいいところに来たな！ クロウとセラとも話していたところだ。" },
          { sp: "crow", text: "この町で一番強ぇガキは誰か、白黒つけようぜ！" },
          { sp: "sera", text: "……避けて通れないようね。さあ、誰と拳を交える？" }
        ],
        choices: [
          { label: "⚔️ レオンと正面から決闘する", hint: "熱血の騎士嫡男と土煙バトル！", fx: { physAtk: 4, bonds: { leon: 2 } }, battle: "act5_leon" },
          { label: "🌑 クロウと変則バトルで挑む", hint: "裏通りの孤児と本気の勝負！",   fx: { darkAtk: 4, bonds: { crow: 2 } }, battle: "act5_crow" },
          { label: "✨ セラと魔法戦で挑む",       hint: "教会の神童と技の応酬！",       fx: { magAtk: 4, bonds: { sera: 2 } }, battle: "act5_sera" }
        ]
      }
    },
    {
      act: 6,
      title: "第6幕：城壁の向こう側・トマ救出戦",
      nav: "西門の外『西の森』へ向かい、トマを救出しよう！",
      target: "wild",
      event: {
        title: "森の奥のピンチと、駆けつけた絆",
        lines: [
          { sp: "toma", text: "うわああ！ 助けてくれー！ お宝探してたらデカい魔物に囲まれたんだ！！" },
          { sp: "lily", text: "よかった、間に合った！ わたし、後ろから回復魔法で支えるから！！" },
          { sp: "hero", text: "トマ、今すぐ助ける！ みんな、いくぞ！" }
        ],
        choices: [
          { label: "⚔️ 全力でボス魔物へ突撃する！", hint: "HP全回復＆森のボスと土煙決戦！", fx: { heal: true, charisma: 4, bonds: { toma: 3, lily: 2 } }, battle: "act6_boss" }
        ]
      }
    },
    {
      act: 7,
      title: "第7幕：星落ちの夜・チート覚醒と旅立ち",
      nav: "中央市場広場へ集まり、星落ちの異変に立ち向かえ！",
      target: "capital",
      event: {
        title: "星落ちの夜・運命が目を覚ます",
        lines: [
          { sp: "father", text: "空が割れた……神の法則による星落としだ！ 魔獣どもが城門に押し寄せている！" },
          { sp: "leon",   text: "大人たちは城壁を固めている！ 広場に抜けてきた奴は俺たちで止めるぞ！" },
          { sp: "sera",   text: "……待って、あなたの胸から見たこともない光が溢れているわ！" }
        ],
        choices: [
          { label: "✨ 秘められた『チート能力』を覚醒させる！", hint: "全60種チートガチャ発動 → 旅立ちの朝へ", fx: { heal: true, bonds: { father: 2, mother: 2, edward: 2 } }, openGacha: true }
        ]
      }
    },
    {
      act: 8,
      title: "最終幕：旅立ちの朝・酒場とギルドへ",
      nav: "南東の『酒場』へ行き、冒険者としての第一歩を踏み出そう",
      target: "tavern",
      event: {
        title: "故郷からの旅立ち（Sec1 クリア）",
        lines: [
          { sp: "mother", text: "強くなりすぎなくてもいいのよ。ちゃんと食べて、ちゃんと笑って、いつか帰ってきなさいね。" },
          { sp: "father", text: "……達者でな。お前なら、この広い大陸でもきっと名を上げられる。" },
          { sp: "edward", text: "卒業だ。いつか平和が訪れたら、またこの学校へ顔を見せなさい。" },
          { sp: "toma",   text: "俺もすぐ追いかけて酒場へ行くからな！ 大陸でまたパーティ組もうぜ！" }
        ],
        choices: [
          { label: "🌍 故郷を胸に、広大な512×512大陸へ旅立つ！", hint: "Sec1 幼少期クリア → Sec2 冒険者編へ移行", fx: {}, finishSec1: true }
        ]
      }
    }
  ];

  // 寄り道サブイベント全24種（家族4・学校友達5・ライバル6・町裏社会5・季節伏線4）
  const SUB_EVENTS = [
    // A. 家族の絆 (4)
    { id:"sub_f1", spot:"town", title:"母のおつかい大作戦",
      lines:[{sp:"mother",text:"市場で夕食の野菜を買ってきてくれる？ 残ったお釣りはあげるわ！"},{sp:"shop",text:"おっ、ミナさんのとこの子か！ どう買うんだい？"}],
      choices:[
        {label:"笑顔で世間話する", hint:"人望+5 / +45G", fx:{charm:5, money:45, bonds:{mother:1}}},
        {label:"強気に値切る",     hint:"カリスマ+4 / +75G", fx:{charisma:4, money:75, bonds:{mother:1}}}
      ] },
    { id:"sub_f2", spot:"home", title:"父の古い戦傷と昔話",
      lines:[{sp:"father",text:"昔、大陸を二分する大戦があってな……俺の足もその時の傷だ。いつかお前も戦場に立つ日が来るかもしれん。"}],
      choices:[
        {label:"戦場での生き残り方を聞く", hint:"耐肉体+6 / カリスマ+3", fx:{physDef:6, charisma:3, bonds:{father:2}}},
        {label:"平和な国にしたいと誓う",   hint:"光+10 / 人望+5", fx:{align:10, charm:5, bonds:{father:2}}}
      ] },
    { id:"sub_f3", spot:"home", title:"父の鉄芯入り木刀",
      lines:[{sp:"father",text:"木刀がボロボロじゃねぇか。貸せ……鉄芯を仕込んで打ち直してやった。少し重いぞ。"}],
      choices:[
        {label:"「ありがとう父さん！」受け取る", hint:"物攻+7 / 耐肉体+3", fx:{physAtk:7, physDef:3, bonds:{father:2}}}
      ] },
    { id:"sub_f4", spot:"home", title:"母の特製スープと看病",
      lines:[{sp:"mother",text:"ほら、無理しすぎ！ 特製スープを作ったからゆっくり休みなさい。トマとリリィも来てくれたわよ。"},{sp:"lily",text:"無理はだめよ。はい、回復のおまじない。"}],
      choices:[
        {label:"おかわりして元気100倍！", hint:"HP/MP全回復 / 耐肉体+3 / 絆UP", fx:{heal:true, physDef:3, bonds:{mother:2, lily:1, toma:1}}}
      ] },

    // B. 学校・友達 (5)
    { id:"sub_s1", spot:"school", title:"エドワード先生の放課後補習",
      lines:[{sp:"edward",text:"少し残れ。魔力の防ぎ方を知らねば、実戦ですぐ倒れるぞ。特別に手ほどきしてやろう。"}],
      choices:[
        {label:"魔法防御をみっちり学ぶ", hint:"耐魔法+7 / 魔攻+3", fx:{magDef:7, magAtk:3, bonds:{edward:2}}},
        {label:"攻撃魔法の応用を聞く",   hint:"魔攻+7 / 耐魔法+2", fx:{magAtk:7, magDef:2, bonds:{edward:2}}}
      ] },
    { id:"sub_s2", spot:"farm", title:"風車と麦畑の秘密基地",
      lines:[{sp:"toma",text:"見てくれよ！ 風車の裏に俺たちの秘密基地を作ったんだ！ 畑の手伝いしたらお小遣いももらえるぜ！"}],
      choices:[
        {label:"畑仕事を手伝う",       hint:"+90G / 耐肉体+4", fx:{money:90, physDef:4, bonds:{toma:2}}},
        {label:"秘密基地で作戦会議",   hint:"人望+6 / カリスマ+4", fx:{charm:6, charisma:4, bonds:{toma:2}}}
      ] },
    { id:"sub_s3", spot:"school", title:"図書室の古書めくり",
      lines:[{sp:"lily",text:"図書室の奥で古い本を見つけたの。どの本を一緒に読んでみる？"}],
      choices:[
        {label:"『英雄戦記』を読む", hint:"カリスマ+6 / 光+6", fx:{charisma:6, align:6, bonds:{lily:2}}},
        {label:"『古代魔導書』を読む", hint:"魔攻+6 / 耐魔法+4", fx:{magAtk:6, magDef:4, bonds:{lily:2}}},
        {label:"『裏社会の記録』を読む", hint:"闇攻+7 / 闇-8", fx:{darkAtk:7, align:-8, bonds:{lily:1}}}
      ] },
    { id:"sub_s4", spot:"school", title:"校庭の鬼ごっこ大会",
      lines:[{sp:"toma",text:"よっしゃ、町じゅうのガキ集めて鬼ごっこ大会だ！ 最後まで逃げ切った奴が王様だぜ！"}],
      choices:[
        {label:"全力疾走で逃げ切る",   hint:"耐肉体+4 / 人望+5", fx:{physDef:4, charm:5, bonds:{toma:2}}},
        {label:"鬼役で全員捕まえる",   hint:"物攻+4 / カリスマ+5", fx:{physAtk:4, charisma:5, bonds:{toma:2}}}
      ] },
    { id:"sub_s5", spot:"church", title:"雨の大教会・祈りの約束",
      lines:[{sp:"lily",text:"雨の日の教会って静かで好き……。ねえ、本当に強い人って、逃げるときにちゃんと逃げられる人なんですって。"}],
      choices:[
        {label:"一緒に平和を祈る", hint:"耐闇+7 / 光+12 / 魔法『ヒール』", fx:{darkDef:7, align:12, spell:"ヒール", bonds:{lily:3}}},
        {label:"みんなを守れる強さを誓う", hint:"耐魔法+5 / カリスマ+5", fx:{magDef:5, charisma:5, bonds:{lily:2}}}
      ] },

    // C. ライバル3名の個別＆裏の顔 (6)
    { id:"sub_r1", spot:"master", title:"レオンの早朝素振り",
      lines:[{sp:"leon",text:"ハッ！ ハッ！ ……誰だ！？ ……お前か。騎士家の看板は重いんだ、笑うなよ。"}],
      choices:[
        {label:"黙って隣で一緒に素振りする", hint:"物攻+6 / レオンとの絆+3", fx:{physAtk:6, bonds:{leon:3}}},
        {label:"「負けないぜ！」と競い合う", hint:"物攻+5 / 耐肉体+4", fx:{physAtk:5, physDef:4, bonds:{leon:2}}}
      ] },
    { id:"sub_r2", spot:"peek:1", title:"【覗き見】騎士家の重圧",
      lines:[{sp:"leon",text:"（父上はいつも「完璧であれ」と言う……。くそっ、あいつみたいに自由に強くなれたら……）"}],
      choices:[
        {label:"レオンの覚悟を見届ける", hint:"レオンの背景を知った / カリスマ+4", fx:{charisma:4, bonds:{leon:2}}}
      ] },
    { id:"sub_r3", spot:"peek:2", title:"【覗き見】クロウと野良犬",
      lines:[{sp:"crow",text:"……ほら、このパン食えよ。誰にも言うんじゃねぇぞ。……っ、おい！ 見てたのか！？"}],
      choices:[
        {label:"「優しいんだな」と笑う", hint:"人望+5 / クロウとの絆+3", fx:{charm:5, bonds:{crow:3}}}
      ] },
    { id:"sub_r4", spot:"bandit", title:"裏通りの度胸試し",
      lines:[{sp:"crow",text:"おい、山賊のガロの兄貴から酒瓶を1本くすねる度胸試ししようぜ！ ビビった方が負けだ！"}],
      choices:[
        {label:"見事にやり遂げる！",   hint:"闇攻+7 / カリスマ+5 / 闇-10", fx:{darkAtk:7, charisma:5, align:-10, bonds:{crow:3}}},
        {label:"「普通に頼もうぜ」と正面突破", hint:"人望+6 / 耐闇+5", fx:{charm:6, darkDef:5, bonds:{crow:2}}}
      ] },
    { id:"sub_r5", spot:"peek:3", title:"【覗き見】セラの深夜詠唱",
      lines:[{sp:"sera",text:"（天才なんかじゃない……人より十倍練習しているだけ。……あの子には絶対に追いつかれない）"}],
      choices:[
        {label:"静かに立ち去り敬意を抱く", hint:"耐魔法+5 / セラとの絆+3", fx:{magDef:5, bonds:{sera:3}}}
      ] },
    { id:"sub_r6", spot:"capital", title:"噴水前の三つ巴の口論",
      lines:[{sp:"leon",text:"正々堂々の剣こそ王道だ！"},{sp:"crow",text:"勝てば官軍だろうが！"},{sp:"sera",text:"……あなたはどう思うの？"}],
      choices:[
        {label:"「レオンの誇りに賛成」", hint:"光+8 / 物攻+4 / レオン絆UP", fx:{align:8, physAtk:4, bonds:{leon:2}}},
        {label:"「クロウの現実主義も大事」", hint:"闇-8 / 闇攻+4 / クロウ絆UP", fx:{align:-8, darkAtk:4, bonds:{crow:2}}},
        {label:"「セラの冷静な知恵が一番」", hint:"魔攻+4 / 耐魔法+4 / セラ絆UP", fx:{magAtk:4, magDef:4, bonds:{sera:2}}}
      ] },

    // D. 町・港・裏社会 (5)
    { id:"sub_t1", spot:"master", title:"師匠ゲンゾウの無理難題",
      lines:[{sp:"genzo",text:"小僧、腕を上げたいなら丸太を100本割ってこい！ できたらとっておきの構えを教えてやる！"}],
      choices:[
        {label:"歯を食いしばってやり切る", hint:"物攻+6 / 耐肉体+6 / 技『鉄壁ガード』", fx:{physAtk:6, physDef:6, skill:"鉄壁ガード", bonds:{genzo:2}}}
      ] },
    { id:"sub_t2", spot:"pirate", title:"海賊バルバロスの帆船掃除",
      lines:[{sp:"barbaros",text:"おう小僧！ 船の甲板をピカピカにしたら、外の大陸の海図を見せて稼ぎも弾んでやるぜ！"}],
      choices:[
        {label:"汗だくで甲板を磨く", hint:"+140G / 耐肉体+4 / 闇-4", fx:{money:140, physDef:4, align:-4}},
        {label:"大陸の国の話を聞き出す", hint:"カリスマ+6 / +70G", fx:{charisma:6, money:70}}
      ] },
    { id:"sub_t3", spot:"bandit", title:"山賊ガロの義理と人情",
      lines:[{sp:"garo",text:"悪党にも筋ってもんがある。貧しい農村に食料を運ぶ手伝いをしろ。誰にも喋るなよ。"}],
      choices:[
        {label:"黙って一緒に荷を運ぶ", hint:"闇攻+5 / 人望+6 / 耐闇+5", fx:{darkAtk:5, charm:6, darkDef:5}}
      ] },
    { id:"sub_t4", spot:"tavern", title:"酒場の冒険者たちの武勇伝",
      lines:[{sp:"master",text:"坊主、ここは冒険者たちの集まる酒場だ。大人になったらパーティを組んで大陸の迷宮へ挑むといい。"}],
      choices:[
        {label:"先輩の話を目を輝かせて聞く", hint:"カリスマ+5 / 人望+5", fx:{charisma:5, charm:5}}
      ] },
    { id:"sub_t5", spot:"town", title:"武器屋の掘り出し物市",
      lines:[{sp:"shop",text:"おい坊主！ たまたま古い銀の小剣が手に入ったんだ。80Gで譲ってやろうか？"}],
      choices:[
        {label:"80Gで買い取る！（お得）", hint:"物攻+8 / 魔攻+4（所持金80G消費）", fx:{money:-80, physAtk:8, magAtk:4}},
        {label:"今は貯金しておく",         hint:"人望+3", fx:{charm:3}}
      ] },

    // E. 季節・神の法則・未来の伏線 (4)
    { id:"sub_e1", spot:"arena", title:"武闘大会コロシアムの見学",
      lines:[{sp:"toma",text:"すっげぇー！！ 大人たちが戦うコロシアムだ！ いつかお前もここで優勝してみせろよ！！"},{sp:"hero",text:"（いつか必ず、この舞台の頂点に立ってみせる……！）"}],
      choices:[
        {label:"優勝を心に誓う", hint:"全攻撃+4 / カリスマ+6（Sec4への伏線）", fx:{physAtk:4, magAtk:4, darkAtk:4, charisma:6, bonds:{toma:2}}}
      ] },
    { id:"sub_e2", spot:"capital", title:"流星群の夜（神の法則）",
      lines:[{sp:"edward",text:"空を見上げなさい。神の法則が織りなす流星群だ。願いを込めれば、魂の向きが変わるかもしれん。"}],
      choices:[
        {label:"「誰にも負けない強さを」", hint:"物攻+5 / 魔攻+5", fx:{physAtk:5, magAtk:5}},
        {label:"「みんなを笑顔にする人望を」", hint:"人望+9 / 光+10", fx:{charm:9, align:10}},
        {label:"「この世界を覆す力を」", hint:"闇攻+7 / カリスマ+6 / 闇-10", fx:{darkAtk:7, charisma:6, align:-10}}
      ] },
    { id:"sub_e3", spot:"capital", title:"収穫祭の模擬屋台",
      lines:[{sp:"mother",text:"今日は町の収穫祭よ！ 屋台の手伝いをする？ それとも子供腕相撲大会に出てみる？"}],
      choices:[
        {label:"母の屋台を手伝う", hint:"+120G / 人望+6", fx:{money:120, charm:6, bonds:{mother:2}}},
        {label:"腕相撲大会で暴れる", hint:"物攻+6 / +90G", fx:{physAtk:6, money:90, bonds:{father:1}}}
      ] },
    { id:"sub_e4", spot:"wild", title:"迷い込んだはぐれスライム",
      lines:[{sp:"lily",text:"あっ、見て！ 城門のそばにキラキラ光る青いスライムが迷い込んでる！ どうしよう？"}],
      choices:[
        {label:"そっと森へ逃がしてあげる", hint:"光+10 / 耐魔法+6 / 絆UP", fx:{align:10, magDef:6, bonds:{lily:2}}},
        {label:"実戦の糧として倒す",       hint:"物攻+4 / +110G", fx:{physAtk:4, money:110}}
      ] }
  ];

  window.SEC1_STORY = { CAST, MAIN_ACTS, SUB_EVENTS };

  kernel.register('events_sec1', {
    init(k) {
      let state = {
        act: 1,            // 1..8 (8クリアでSec1修了→Sec2)
        introShown: false,
        trainCount: 0,
        doneSubs: [],      // クリア済みサブイベントID
        activeSubIds: [],  // 現在マップに「！」を出している最大3件
        bonds: { father: 2, mother: 2, edward: 1, toma: 2, lily: 1, leon: 1, crow: 0, sera: 0, genzo: 0 }
      };
      let modalOpen = false;
      let pendingMainLock = false;

      function refreshActiveSubs() {
        const mapSubs = SUB_EVENTS.filter(s => !s.spot.startsWith("peek:") && !state.doneSubs.includes(s.id));
        // 完了済みを除き、最大3件までマップ上に「！」を出現させる
        state.activeSubIds = state.activeSubIds.filter(id => !state.doneSubs.includes(id));
        for (const s of mapSubs) {
          if (state.activeSubIds.length >= 3) break;
          if (!state.activeSubIds.includes(s.id)) state.activeSubIds.push(s.id);
        }
      }

      function getCurrentActDef() {
        return MAIN_ACTS.find(a => a.act === state.act) || null;
      }

      // マップ上に描くマーカー情報（★メイン1件 ＋ ！サブ最大3件）
      function getMapMarkers(world) {
        if (!world || !world.isTown) return [];
        const markers = [];
        const actDef = getCurrentActDef();
        if (actDef && actDef.target !== "train3") {
          const lm = world.landmarks.find(l => l.type === actDef.target || l.id === actDef.target);
          if (lm) markers.push({ kind: "main", id: `act_${actDef.act}`, label: `★第${actDef.act}幕`, x: lm.x, y: lm.y, lmType: actDef.target });
        }
        for (const sid of state.activeSubIds) {
          const sub = SUB_EVENTS.find(s => s.id === sid);
          if (!sub) continue;
          const lm = world.landmarks.find(l => l.type === sub.spot || l.id === sub.spot);
          if (lm) markers.push({ kind: "sub", id: sub.id, label: "！", title: sub.title, x: lm.x, y: lm.y, lmType: sub.spot });
        }
        return markers;
      }

      function emitStoryUpdate() {
        const wReq = {};
        k.emit('world:query', wReq);
        refreshActiveSubs();
        const actDef = getCurrentActDef();
        let navText = actDef ? actDef.nav : "大陸の冒険へ！";
        if (actDef && actDef.target === "train3") {
          const left = Math.max(0, 3 - state.trainCount);
          navText = left > 0 ? `好きな過ごし方で修行しよう（あと${left}回）` : "流儀が芽生えた！イベント発生間近";
        }
        k.emit('story:updated', {
          ...state,
          actDef,
          navText,
          totalSubs: SUB_EVENTS.length,
          markers: getMapMarkers(wReq.result)
        });
      }

      function openEventModal(payload) {
        if (modalOpen) return;
        modalOpen = true;
        k.stop();
        k.emit('event:open', payload);
      }

      // イベント選択肢の適用
      k.on('event:choose', ({ evType, evId, choice }) => {
        modalOpen = false;
        const fx = choice.fx || {};
        if (fx.bonds) {
          for (const [who, val] of Object.entries(fx.bonds)) {
            state.bonds[who] = Math.min(10, (state.bonds[who] || 0) + val);
          }
        }
        k.emit('sec1:applyFx', { fx });

        if (evType === "sub") {
          if (!state.doneSubs.includes(evId)) state.doneSubs.push(evId);
          const sub = SUB_EVENTS.find(s => s.id === evId);
          k.emit('news:push', { text: `✨【サブ達成】「${sub?.title}」をクリア！（${state.doneSubs.length}/${SUB_EVENTS.length}）`, type: 'normal' });
          emitStoryUpdate();
          k.start();
          return;
        }

        if (evType === "intro") {
          state.introShown = true;
          emitStoryUpdate();
          k.start();
          return;
        }

        if (evType === "main") {
          if (choice.battle) {
            pendingMainLock = true;
            emitStoryUpdate();
            k.start();
            k.emit('sec1:startStoryBattle', { kind: choice.battle });
            return;
          }
          if (choice.openGacha) {
            emitStoryUpdate();
            k.emit('sec1:openGachaFromStory');
            return;
          }
          if (choice.finishSec1) {
            state.act = 9;
            emitStoryUpdate();
            k.emit('sec1:complete');
            return;
          }
          // 通常クリア → 次の幕へ
          const cleared = getCurrentActDef();
          state.act += 1;
          k.emit('news:push', { text: `🌟【${cleared?.title} クリア！】次の物語へ進みます。`, type: 'major' });
          emitStoryUpdate();
          k.start();
        }
      });

      // ストーリーバトル終了後の進行
      k.on('story:battleResolved', ({ kind, won }) => {
        pendingMainLock = false;
        if (kind === "act1_leon" && state.act === 1) {
          state.act = 2;
          k.emit('news:push', { text: won ? `⚔️【第1幕クリア】レオンとの初模擬戦に勝利！町の過ごし方が広がった！` : `⚔️【第1幕クリア】レオンとの模擬戦を終え、強くなる決意を固めた！`, type: 'major' });
          emitStoryUpdate();
        } else if (kind.startsWith("act5_") && state.act === 5) {
          state.act = 6;
          k.emit('news:push', { text: `🔥【第5幕クリア】ライバルとの宿命の一戦を刻んだ！`, type: 'rival' });
          emitStoryUpdate();
        } else if (kind === "act6_boss" && state.act === 6) {
          if (won) {
            state.act = 7;
            k.emit('news:push', { text: `🏆【第6幕クリア】森のボスを倒し、親友トマを無事救出した！！`, type: 'major' });
          } else {
            k.emit('news:push', { text: `💫森のボスに敗れた…実家で休んで強くなってから再挑戦しよう！`, type: 'war' });
          }
          emitStoryUpdate();
        }
      });

      // 第7幕ガチャ完了 → 第8幕（酒場での旅立ち）へ
      k.on('story:gachaFinished', () => {
        if (state.act === 7) {
          state.act = 8;
          k.emit('news:push', { text: `✨【第7幕クリア】チート能力が覚醒し星落ちの夜を乗り越えた！南東の酒場へ旅立とう！`, type: 'major' });
          emitStoryUpdate();
        }
        k.start();
      });

      // 修行回数カウント（第2幕クリア条件）
      k.on('story:trained', () => {
        state.trainCount += 1;
        if (state.act === 2 && state.trainCount >= 3 && !modalOpen) {
          const actDef = getCurrentActDef();
          openEventModal({ evType: "main", evId: "act_2", tag: actDef.title, ...actDef.event });
        } else {
          emitStoryUpdate();
        }
      });

      // 主人公の移動位置チェック（★メイン・！サブ発火）
      k.on('story:checkPosition', ({ hero, world }) => {
        if (!world || !world.isTown || modalOpen || pendingMainLock) return;

        // 最初の朝プロローグ
        if (state.act === 1 && !state.introShown) {
          const act1 = MAIN_ACTS[0];
          openEventModal({
            evType: "intro",
            evId: "intro_1",
            tag: act1.title,
            title: "旅立ち前の、はじまりの朝",
            lines: act1.introLines,
            choices: [{ label: "木刀を受け取り、王立学校へ向かう！", hint: "武器『木刀』を入手", fx: { giveWoodSword: true } }]
          });
          return;
        }

        // メインイベント接触判定
        const actDef = getCurrentActDef();
        if (actDef && actDef.target !== "train3") {
          const lm = world.landmarks.find(l => l.type === actDef.target || l.id === actDef.target);
          if (lm && Math.hypot(lm.x - hero.x, lm.y - hero.y) <= 4) {
            openEventModal({ evType: "main", evId: `act_${actDef.act}`, tag: actDef.title, ...actDef.event });
            return;
          }
        }

        // サブイベント接触判定（第1幕完了後から解禁）
        if (state.act >= 2) {
          for (const sid of state.activeSubIds) {
            const sub = SUB_EVENTS.find(s => s.id === sid);
            if (!sub) continue;
            const lm = world.landmarks.find(l => l.type === sub.spot || l.id === sub.spot);
            if (lm && Math.hypot(lm.x - hero.x, lm.y - hero.y) <= 3.5) {
              openEventModal({ evType: "sub", evId: sub.id, tag: "寄り道イベント", isSub: true, ...sub });
              return;
            }
          }
        }
      });

      // ライバル覗き見サブイベント（上部タブ切替で発火！）
      k.on('sim:focus', ({ index }) => {
        if (modalOpen || state.act < 2 || index < 1 || index > 3) return;
        const peekKey = `peek:${index}`;
        const sub = SUB_EVENTS.find(s => s.spot === peekKey && !state.doneSubs.includes(s.id));
        if (sub) {
          setTimeout(() => {
            if (!modalOpen) openEventModal({ evType: "sub", evId: sub.id, tag: "ライバルの裏の顔", isSub: true, ...sub });
          }, 450);
        }
      });

      k.on('story:reset', () => {
        state = {
          act: 1, introShown: false, trainCount: 0, doneSubs: [], activeSubIds: [],
          bonds: { father: 2, mother: 2, edward: 1, toma: 2, lily: 1, leon: 1, crow: 0, sera: 0, genzo: 0 }
        };
        modalOpen = false;
        pendingMainLock = false;
        emitStoryUpdate();
      });

      k.on('story:query', req => {
        const wReq = {};
        k.emit('world:query', wReq);
        refreshActiveSubs();
        const actDef = getCurrentActDef();
        req.result = { ...state, actDef, totalSubs: SUB_EVENTS.length, markers: getMapMarkers(wReq.result) };
      });

      k.on('world:ready', () => emitStoryUpdate());
      k.on('save:collect', ({ data }) => { data.story = state; });
      k.on('save:restore', ({ data }) => {
        if (data.story && typeof data.story.act === 'number') {
          state = { ...state, ...data.story };
          modalOpen = false;
          pendingMainLock = false;
          emitStoryUpdate();
        }
      });
    }
  });
})();

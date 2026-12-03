(() => {
  'use strict';

  const DATA = window.GAME_DATA;
  const { pick, randInt } = window.GAME_UTIL;

  // 神はプレイヤーが操作するものではなく、世界を司る自律的なランダム法則
  kernel.register('god', {
    init(k) {
      let lawLog = [];
      let cooldown = 10;

      function recordLaw(text, type = 'god') {
        lawLog.unshift(text);
        if (lawLog.length > 15) lawLog.pop();
        k.emit('news:push', { text, type });
        k.emit('god:lawUpdated', { lawLog: [...lawLog] });
      }

      k.on('kernel:tick', () => {
        if (--cooldown > 0) return;

        const wReq = {};
        k.emit('world:query', wReq);
        const world = wReq.result;
        const sReq = {};
        k.emit('sim:query', sReq);
        const sim = sReq.result;
        if (!world || !sim || !sim.heroes.length) return;

        // ランダム間隔（10〜22ヶ月ごと）で神の法則イベントが自律発生
        cooldown = randInt(10, 22);
        const r = Math.random();
        const main = sim.heroes[0];

        if (r < 0.24) {
          // 1. 隕石落下（超レア星鉄の鉱脈がマップに出現）
          const mx = main && Math.random() < 0.55
            ? Math.max(40, Math.min(470, main.x + randInt(-60, 60)))
            : randInt(70, 440);
          const my = main && Math.random() < 0.55
            ? Math.max(40, Math.min(470, main.y + randInt(-60, 60)))
            : randInt(70, 440);
          k.emit('world:dropMeteor', { x: mx, y: my });
          k.emit('fx:spawn', { type: 'meteor', x: mx, y: my, text: '☄️隕石落下!!', color: '#ff6b81' });
          k.emit('sfx:play', { id: 'meteor' });
          recordLaw(`☄️【神の法則：星落とし】天から隕石が落下！(${mx},${my})に星鉄のクレーターが誕生した。`, 'god');
        } else if (r < 0.46) {
          // 2. 火山噴火（溶岩エフェクト＋近くの魔物活性化＋火山レア宝復活）
          const vols = world.landmarks.filter(l => l.type === "volcano");
          if (vols.length) {
            const v = pick(vols);
            k.emit('world:eruptVolcano', { x: v.x, y: v.y });
            k.emit('fx:spawn', { type: 'volcano', x: v.x, y: v.y, text: '🌋大噴火!!', color: '#ff6b4a' });
            k.emit('sim:volcanoErupted', { x: v.x, y: v.y });
            k.emit('sfx:play', { id: 'volcano' });
            recordLaw(`🌋【神の法則：地殻の怒り】${v.name}が噴火！周囲に炎の魔力が満ち、希少な鉱石が露出した。`, 'war');
          }
        } else if (r < 0.68) {
          // 3. 神の気まぐれな恩寵（祈り・信仰が高い者ほど選ばれやすい）
          const alive = sim.heroes.filter(h => h.alive);
          if (alive.length) {
            alive.sort((a, b) => (b.faith || 0) - (a.faith || 0));
            const chosen = Math.random() < 0.65 ? alive[0] : pick(alive);
            k.emit('sim:divineBlessing', { slot: chosen.slot });
            recordLaw(`☀️【神の法則：恩寵】日頃の祈りが届き、${chosen.name}に静かな癒やしと幸運の風が吹いた。`, 'god');
          }
        } else if (r < 0.84) {
          // 4. 魔物の大発生（スタンピード）
          k.emit('sim:monsterSurge');
          recordLaw(`🌑【神の法則：魔の満ち潮】大陸全土で魔物の気配が強まり、上位モンスターが活発化した！`, 'war');
        } else {
          // 5. 運命のうねり（国家外交の急変）
          const a = pick(DATA.nations);
          const b = pick(DATA.nations.filter(n => n.id !== a.id));
          if (Math.random() < 0.55) {
            k.emit('world:setRelation', { a: a.id, b: b.id, state: "war" });
            recordLaw(`🔥【神の法則：戦乱の風】${a.short}と${b.short}の間に戦雲が立ち込め、開戦に至った。`, 'war');
          } else {
            k.emit('world:peaceAll');
            recordLaw(`🕊️【神の法則：静寂の刻】大陸に穏やかな風が吹き抜け、一時的に戦火が鎮まった。`, 'god');
          }
        }
      });

      k.on('god:query', req => { req.result = { lawLog: [...lawLog] }; });
      k.on('save:collect', ({ data }) => { data.godLaw = { lawLog }; });
      k.on('save:restore', ({ data }) => {
        if (data.godLaw && Array.isArray(data.godLaw.lawLog)) {
          lawLog = data.godLaw.lawLog;
          k.emit('god:lawUpdated', { lawLog: [...lawLog] });
        }
      });
    }
  });
})();

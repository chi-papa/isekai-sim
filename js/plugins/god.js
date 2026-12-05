(() => {
  'use strict';

  const DATA = window.GAME_DATA;
  const { pick, randInt } = window.GAME_UTIL;

  kernel.register('god', {
    init(k) {
      let lawLog = [];
      let cooldown = 12;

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
        // 町マップ（幼少期・平和期）では大陸規模の天変地異を起こさない
        if (!world || world.isTown || !sim || !sim.heroes.length) return;

        cooldown = randInt(12, 24);
        const r = Math.random();
        const main = sim.heroes[0];

        if (r < 0.28) {
          const mx = main ? Math.max(40, Math.min(470, main.x + randInt(-60, 60))) : randInt(70, 440);
          const my = main ? Math.max(40, Math.min(470, main.y + randInt(-60, 60))) : randInt(70, 440);
          k.emit('world:dropMeteor', { x: mx, y: my });
          k.emit('fx:spawn', { type: 'meteor', x: mx, y: my, text: '☄️隕石落下!!', color: '#ff6b81' });
          recordLaw(`☄️【神の法則：星落とし】天から隕石が落下！(${mx},${my})に星鉄のクレーターが誕生した。`, 'god');
        } else if (r < 0.56) {
          const vols = world.landmarks.filter(l => l.type === "volcano");
          if (vols.length) {
            const v = pick(vols);
            k.emit('world:eruptVolcano', { x: v.x, y: v.y });
            k.emit('fx:spawn', { type: 'volcano', x: v.x, y: v.y, text: '🌋大噴火!!', color: '#ff6b4a' });
            recordLaw(`🌋【神の法則：地殻の怒り】${v.name}が噴火！周囲に炎の魔力が満ちた。`, 'war');
          }
        } else {
          const a = pick(DATA.nations);
          const b = pick(DATA.nations.filter(n => n.id !== a.id));
          if (Math.random() < 0.55) {
            k.emit('world:setRelation', { a: a.id, b: b.id, state: "war" });
            recordLaw(`🔥【神の法則：戦乱の風】${a.short}と${b.short}の間に戦雲が立ち込めた。`, 'war');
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

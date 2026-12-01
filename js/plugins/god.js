(() => {
  'use strict';

  const DATA = window.GAME_DATA;

  kernel.register('god', {
    init(k) {
      let state = {
        faith: 30,
        maxFaith: 100
      };

      k.on('character:born', () => {
        state = { faith: 35, maxFaith: 100 };
        k.emit('god:updated', { ...state });
      });

      k.on('idle:step', () => {
        const lifeReq = {};
        k.emit('life:query', lifeReq);
        if (!lifeReq.result || !lifeReq.result.alive) return;

        const isFavored = lifeReq.result.person?.cheatId === 'god_blessing';
        state.faith = Math.min(state.maxFaith, state.faith + (isFavored ? 7 : 4));
        k.emit('god:updated', { ...state });
      });

      k.on('god:invoke', ({ miracleId }) => {
        const miracle = DATA.miracles.find(m => m.id === miracleId);
        if (!miracle) return;

        const lifeReq = {};
        k.emit('life:query', lifeReq);
        const life = lifeReq.result;
        if (!life || !life.alive) {
          k.emit('ui:toast', { message: 'すでに永眠しています' });
          return;
        }

        if (state.faith < miracle.cost) {
          k.emit('ui:toast', { message: `神力が不足しています（必要: ${miracle.cost}）` });
          return;
        }

        state.faith -= miracle.cost;
        k.emit('god:updated', { ...state });

        const age = life.age;
        if (miracle.id === 'revelation') {
          k.emit('combat:train', { amount: 15 });
          k.emit('log:push', {
            age,
            text: `【神の介入】天啓の光が降り注ぎ、潜在能力が覚醒した！（戦力+15）`,
            type: 'god'
          });
          if (Math.random() < 0.6) k.emit('job:promote', { age });
        } else if (miracle.id === 'blessing_life') {
          k.emit('life:modifyLifespan', { delta: 15 });
          k.emit('log:push', {
            age,
            text: `【神の介入】神の祝福により肉体が再生し、寿命が15年延びた！`,
            type: 'god'
          });
        } else if (miracle.id === 'gold_rain') {
          k.emit('economy:addMoney', { amount: 400 });
          k.emit('log:push', {
            age,
            text: `【神の介入】空から祝福の金貨(+400G)が降り注いだ！`,
            type: 'god'
          });
        } else if (miracle.id === 'trial_thunder') {
          k.emit('log:push', {
            age,
            text: `【神の介入】神が試練の雷を落とし、強大な魔物を召喚した！`,
            type: 'god'
          });
          k.emit('combat:encounter', { age, forced: true });
        }

        k.emit('ui:toast', { message: `奇跡「${miracle.name}」を発動！` });
      });

      k.on('save:collect', ({ data }) => {
        data.god = { ...state };
      });

      k.on('save:restore', ({ data }) => {
        if (!data.god) return;
        state = { ...state, ...data.god };
        k.emit('god:updated', { ...state });
      });
    }
  });
})();

(() => {
  'use strict';

  const DATA = window.GAME_DATA;
  const { pick } = window.GAME_UTIL;

  kernel.register('demonLord', {
    init(k) {
      let state = {
        threat: 5,
        defeatedCount: 0
      };

      k.on('character:born', () => {
        state = { threat: 5, defeatedCount: 0 };
        k.emit('demon:updated', { ...state });
      });

      k.on('life:aged', ({ age, person }) => {
        state.threat = Math.min(100, state.threat + 2 + Math.floor(Math.random() * 3));
        k.emit('demon:updated', { ...state });

        // 脅威度70%以上で高戦力・高ランクなら魔王軍決戦イベント
        if (state.threat < 70 || age < 18) return;

        const combatReq = {};
        k.emit('combat:query', combatReq);
        const power = combatReq.result ? combatReq.result.power : 10;

        if (power < 140 || Math.random() > 0.35) return;

        const isFinalBoss = state.threat >= 90 && power >= 230;
        const boss = isFinalBoss
          ? DATA.demonGenerals.find(b => b.id === 'demon_king')
          : pick(DATA.demonGenerals.filter(b => b.id !== 'demon_king'));

        const roll = power * (0.85 + Math.random() * 0.4);
        if (roll >= boss.power) {
          state.defeatedCount += 1;
          state.threat = isFinalBoss ? 0 : Math.max(15, state.threat - 45);
          k.emit('demon:updated', { ...state });
          k.emit('economy:addMoney', { amount: boss.reward });
          k.emit('guild:addPoints', { points: boss.rp, age });
          k.emit('combat:train', { amount: 25 });
          k.emit('log:push', {
            age,
            text: `【伝説】${person.name}は『${boss.name}』を討伐した！！世界に平和が戻り、莫大な報奨金+${boss.reward}Gを授与された！`,
            type: 'boss'
          });
        } else {
          k.emit('life:modifyLifespan', { delta: -6 });
          k.emit('log:push', {
            age,
            text: `【激戦】${boss.name}（戦力${boss.power}）に挑むも力及ばず撤退…深手を負った（寿命-6年）`,
            type: 'boss'
          });
        }
      });

      k.on('save:collect', ({ data }) => {
        data.demonLord = { ...state };
      });

      k.on('save:restore', ({ data }) => {
        if (!data.demonLord) return;
        state = { ...state, ...data.demonLord };
        k.emit('demon:updated', { ...state });
      });
    }
  });
})();

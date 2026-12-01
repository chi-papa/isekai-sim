(() => {
  'use strict';

  const DATA = window.GAME_DATA;

  kernel.register('guild', {
    init(k) {
      let state = {
        registered: false,
        rank: '未登録',
        points: 0,
        bonusPower: 0,
        rewardMod: 1.0
      };

      function recalcRank(age, silent = false) {
        if (!state.registered) return;
        const ranks = DATA.guildRanks;
        let matched = ranks[0];
        for (const r of ranks) {
          if (state.points >= r.minPoints) matched = r;
        }
        const promoted = state.rank !== '未登録' && state.rank !== matched.rank;
        state.rank = matched.rank;
        state.bonusPower = matched.bonusPower;
        state.rewardMod = matched.rewardMod;

        if (promoted && !silent) {
          k.emit('log:push', {
            age,
            text: `冒険者ギルドでの功績が認められ、【ランク${state.rank}】へ昇格した！`,
            type: 'major'
          });
        }
        k.emit('guild:updated', { ...state });
      }

      k.on('character:born', () => {
        state = { registered: false, rank: '未登録', points: 0, bonusPower: 0, rewardMod: 1.0 };
        k.emit('guild:updated', { ...state });
      });

      k.on('life:aged', ({ age, person }) => {
        const country = DATA.countries.find(c => c.id === person.countryId)?.name || '王都';

        // 15歳で冒険者ギルドへ登録
        if (!state.registered && age >= 15) {
          state.registered = true;
          state.rank = 'F';
          state.points = 0;
          k.emit('guild:updated', { ...state });
          k.emit('log:push', {
            age,
            text: `${country}の冒険者ギルドに登録し、ランクFの駆け出し冒険者となった。`,
            type: 'normal'
          });
          return;
        }

        if (!state.registered) return;

        // 毎年約35%の確率でギルド依頼を達成
        const stReq = {};
        k.emit('strategy:query', stReq);
        const gMod = stReq.result ? (stReq.result.guildMod || 1.0) : 1.0;

        if (Math.random() < 0.32 * gMod) {
          const gainedRp = Math.round((6 + Math.random() * 8) * gMod);
          const reward = Math.round((35 + gainedRp * 4) * state.rewardMod);
          state.points += gainedRp;
          k.emit('economy:addMoney', { amount: reward });
          k.emit('log:push', {
            age,
            text: `ギルドの依頼を達成！貢献度+${gainedRp}、報酬+${reward}G を得た。`,
            type: 'good'
          });
          recalcRank(age);
        }
      });

      k.on('guild:addPoints', ({ points, age }) => {
        if (!state.registered) return;
        state.points += Math.max(0, Math.round(points));
        recalcRank(age || 0);
      });

      k.on('guild:query', (req) => {
        req.result = { ...state };
      });

      k.on('save:collect', ({ data }) => {
        data.guild = { ...state };
      });

      k.on('save:restore', ({ data }) => {
        if (!data.guild) return;
        state = { ...state, ...data.guild };
        k.emit('guild:updated', { ...state });
      });
    }
  });
})();

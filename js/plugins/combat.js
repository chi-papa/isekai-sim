(() => {
  'use strict';

  const DATA = window.GAME_DATA;

  kernel.register('combat', {
    init(k) {
      let state = {
        power: 10,
        bonusPower: 0,
        wins: 0,
        losses: 0
      };

      function recalcPower() {
        const lifeReq = {};
        k.emit('life:query', lifeReq);
        const life = lifeReq.result;
        if (!life || !life.person) return;

        const person = life.person;
        const race = DATA.races.find(r => r.id === person.raceId);
        const job = DATA.jobs.find(j => j.id === person.jobId);
        const cheat = DATA.cheats.find(c => c.id === person.cheatId);

        const guildReq = {};
        k.emit('guild:query', guildReq);
        const guildBonus = guildReq.result ? guildReq.result.bonusPower : 0;

        const trReq = {};
        k.emit('terrain:query', trReq);
        const trMod = trReq.result ? (trReq.result.powerMod || 1.0) : 1.0;

        const ageFactor = life.age < 16 ? 0.45 : life.age >= 60 ? 0.78 : 1.0;
        const base = (job?.basePower || 10) * (race?.powerMod || 1) * (cheat?.powerMod || 1);
        state.power = Math.max(5, Math.round((base + state.bonusPower + guildBonus) * trMod * ageFactor));
        k.emit('combat:updated', { ...state });
      }

      function fightMonster(age, forced = false) {
        recalcPower();
        const sorted = [...DATA.monsters].sort((a, b) => a.power - b.power);
        const maxIdx = Math.min(sorted.length - 1, Math.floor(state.power / 35) + (forced ? 2 : 1));
        const minIdx = Math.max(0, maxIdx - 2);
        const monster = sorted[minIdx + Math.floor(Math.random() * (maxIdx - minIdx + 1))];

        const roll = state.power * (0.8 + Math.random() * 0.45);
        if (roll >= monster.power) {
          state.wins += 1;
          state.bonusPower += monster.gain;
          const reward = Math.round(monster.reward * (forced ? 1.5 : 1.0));
          k.emit('economy:addMoney', { amount: reward });
          k.emit('guild:addPoints', { points: monster.rp, age });
          recalcPower();
          k.emit('log:push', {
            age,
            text: `【討伐】${monster.name}（戦力${monster.power}）との激闘に勝利！戦力が上がり、報奨金+${reward}Gを得た。`,
            type: 'combat'
          });
        } else {
          state.losses += 1;
          const lossMoney = Math.round(monster.reward * 0.4);
          k.emit('economy:addMoney', { amount: -lossMoney });
          recalcPower();

          if (monster.power > state.power * 2.2 && Math.random() < 0.28) {
            k.emit('log:push', {
              age,
              text: `【敗北】${monster.name}の圧倒的な力の前に力尽きた……。`,
              type: 'boss'
            });
            k.emit('life:kill', { cause: `${monster.name}との戦いで戦死` });
          } else {
            k.emit('life:modifyLifespan', { delta: -1 });
            k.emit('log:push', {
              age,
              text: `【敗走】${monster.name}（戦力${monster.power}）に敗れ重傷を負った…（寿命-1年 / -${lossMoney}G）`,
              type: 'bad'
            });
          }
        }
      }

      k.on('character:born', () => {
        state = { power: 10, bonusPower: 0, wins: 0, losses: 0 };
        recalcPower();
      });

      k.on('job:changed', () => recalcPower());
      k.on('guild:updated', () => recalcPower());
      k.on('terrain:updated', () => recalcPower());

      k.on('combat:train', ({ amount }) => {
        state.bonusPower += Math.max(0, Math.round(amount));
        recalcPower();
      });

      k.on('combat:encounter', ({ age, forced }) => {
        fightMonster(age, Boolean(forced));
      });

      k.on('life:aged', ({ age }) => {
        const stReq = {};
        k.emit('strategy:query', stReq);
        const st = stReq.result || { combatRate: 0.2, trainGain: 1 };

        if (st.trainGain > 0) {
          state.bonusPower += st.trainGain;
        }
        recalcPower();

        if (age >= 12 && Math.random() < st.combatRate) {
          fightMonster(age, false);
        }
      });

      k.on('combat:query', (req) => {
        recalcPower();
        req.result = { ...state };
      });

      k.on('save:collect', ({ data }) => {
        data.combat = { ...state };
      });

      k.on('save:restore', ({ data }) => {
        if (!data.combat) return;
        state = { ...state, ...data.combat };
        recalcPower();
      });
    }
  });
})();

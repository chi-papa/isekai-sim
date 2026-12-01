(() => {
  'use strict';

  const DATA = window.GAME_DATA;
  const { pick } = window.GAME_UTIL;

  kernel.register('genius', {
    init(k) {
      let metIds = [];

      k.on('character:born', () => {
        metIds = [];
      });

      k.on('life:aged', ({ age, person }) => {
        if (age < 14 || Math.random() > 0.14) return;

        const genius = pick(DATA.geniuses);
        const job = DATA.jobs.find(j => j.id === person.jobId);
        const isMatched = job && job.tags && genius.tags.some(t => job.tags.includes(t));

        k.emit('combat:train', { amount: genius.powerGain });
        k.emit('economy:addMoney', { amount: genius.money });

        if (isMatched) {
          k.emit('log:push', {
            age,
            text: `【天才邂逅】${genius.title}「${genius.name}」と意気投合し直接指導を受けた！戦力が大きく飛躍（+${genius.money}G）`,
            type: 'major'
          });
          if (Math.random() < 0.45) {
            k.emit('job:promote', { age });
          }
        } else {
          k.emit('log:push', {
            age,
            text: `【天才邂逅】旅先で${genius.title}「${genius.name}」と出会い、手合わせと助言を得た。（+${genius.money}G）`,
            type: 'good'
          });
        }

        if (!metIds.includes(genius.id)) metIds.push(genius.id);
      });

      k.on('save:collect', ({ data }) => {
        data.genius = { metIds };
      });

      k.on('save:restore', ({ data }) => {
        if (data.genius && Array.isArray(data.genius.metIds)) {
          metIds = data.genius.metIds;
        }
      });
    }
  });
})();

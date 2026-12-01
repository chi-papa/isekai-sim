(() => {
  'use strict';

  const DATA = window.GAME_DATA;

  kernel.register('eventLog', {
    init(k) {
      let logs = [];
      const MAX_LOGS = 150;

      function pushLog(age, text, type = 'normal') {
        const entry = { age, text, type };
        logs.push(entry);
        if (logs.length > MAX_LOGS) logs.shift();
        k.emit('log:added', { entry, logs });
      }

      function formatText(tpl, person) {
        const country = DATA.countries.find(c => c.id === person.countryId)?.name || '';
        const race = DATA.races.find(r => r.id === person.raceId)?.name || '';
        const job = DATA.jobs.find(j => j.id === person.jobId)?.name || '';
        const cheat = DATA.cheats.find(c => c.id === person.cheatId)?.name || '';
        return tpl
          .replaceAll('{name}', person.name)
          .replaceAll('{country}', country)
          .replaceAll('{race}', race)
          .replaceAll('{job}', job)
          .replaceAll('{cheat}', cheat);
      }

      // 第2段階の他プラグインからのログ追加を受け付ける
      k.on('log:push', ({ age, text, type }) => {
        pushLog(age, text, type);
      });

      k.on('character:born', ({ person, country, race, job, cheat }) => {
        logs = [];
        k.emit('log:cleared');
        pushLog(0, `${country.name}に${race.name}「${person.name}」が転生！初期職業は【${job.name}】、授かったチート能力は [${cheat.rarity}]「${cheat.name}」。`, 'born');
      });

      k.on('life:stageChanged', ({ age, stage, person }) => {
        const msg = stage === '壮年期'
          ? `${person.name}は大人へと成長し、本格的な人生が始まった！`
          : `${person.name}の髪に白いものが混じり始め、穏やかな老年期を迎えた。`;
        pushLog(age, msg, 'major');
      });

      k.on('job:changed', ({ job, age }) => {
        pushLog(age, `新たな才能が開花し、【${job.name}】へ転職した！`, 'major');
      });

      k.on('life:aged', ({ age, person }) => {
        if (Math.random() > 0.5) return;
        const candidates = DATA.events.filter(e => age >= e.minAge && age <= e.maxAge);
        if (!candidates.length) return;

        const totalWeight = candidates.reduce((s, e) => s + (e.weight || 1), 0);
        let r = Math.random() * totalWeight;
        let chosen = candidates[0];
        for (const ev of candidates) {
          r -= (ev.weight || 1);
          if (r <= 0) { chosen = ev; break; }
        }

        let text = formatText(chosen.text, person);
        if (chosen.money) {
          k.emit('economy:addMoney', { amount: chosen.money });
          text += chosen.money > 0 ? ` (+${chosen.money}G)` : ` (${chosen.money}G)`;
        }
        if (chosen.lifeDelta) {
          k.emit('life:modifyLifespan', { delta: chosen.lifeDelta });
        }
        pushLog(age, text, chosen.type || 'normal');

        if (chosen.promoteJob && Math.random() < 0.45) {
          k.emit('job:promote', { age });
        }
      });

      k.on('life:died', ({ age, cause, person }) => {
        pushLog(age, `${person.name}は${age}歳で${cause}により生涯を終えた。異世界での物語は幕を閉じる――。`, 'death');
        k.emit('save:request', { silent: true });
      });

      k.on('save:collect', ({ data }) => {
        data.eventLog = logs;
      });

      k.on('save:restore', ({ data }) => {
        if (!Array.isArray(data.eventLog)) return;
        logs = data.eventLog;
        k.emit('log:restored', { logs });
      });
    }
  });
})();

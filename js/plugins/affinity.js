(() => {
  'use strict';

  const DATA = window.GAME_DATA;

  kernel.register('affinity', {
    init(k) {
      let current = {
        countryId: null,
        raceId: null,
        jobId: null,
        cheatId: null,
        multiplier: 1.0,
        label: '普通'
      };

      function recalc() {
        const country = DATA.countries.find(c => c.id === current.countryId);
        const race = DATA.races.find(r => r.id === current.raceId);
        const job = DATA.jobs.find(j => j.id === current.jobId);
        const cheat = DATA.cheats.find(c => c.id === current.cheatId);
        if (!country || !race || !job || !cheat) return;

        let mult = (country.incomeMod || 1) * (race.incomeMod || 1) * (cheat.incomeMod || 1);
        let hits = 0;

        if (country.favJobs.includes(job.id)) { mult *= 1.15; hits++; }
        if (race.favJobs.includes(job.id)) { mult *= 1.2; hits++; }
        if (job.tags && cheat.favTags.some(t => job.tags.includes(t))) { mult *= 1.25; hits++; }

        current.multiplier = Math.round(mult * 100) / 100;
        current.label = hits >= 3 ? '神相性' : hits === 2 ? '好相性' : hits === 1 ? '良好' : '普通';
        k.emit('affinity:updated', { ...current });
      }

      k.on('character:born', ({ person }) => {
        current.countryId = person.countryId;
        current.raceId = person.raceId;
        current.jobId = person.jobId;
        current.cheatId = person.cheatId;
        recalc();
      });

      k.on('job:changed', ({ jobId }) => {
        current.jobId = jobId;
        recalc();
      });

      k.on('affinity:query', (req) => {
        req.result = { ...current };
      });

      k.on('save:collect', ({ data }) => {
        data.affinity = { ...current };
      });

      k.on('save:restore', ({ data }) => {
        if (!data.affinity) return;
        current = { ...current, ...data.affinity };
        k.emit('affinity:updated', { ...current });
      });
    }
  });
})();

(() => {
  'use strict';

  const DATA = window.GAME_DATA;
  const { pick, randInt } = window.GAME_UTIL;

  kernel.register('gacha', {
    init(k) {
      const HAIR_COLORS = ['#3b2c26', '#d8a84a', '#b84238', '#4a62a8', '#5e438a', '#2c2c38', '#48885e', '#c9789e'];
      const EYE_COLORS = ['#ffd43b', '#62d6d0', '#ff6b81', '#8b6eff', '#52d18a', '#f2994a'];
      const HAIR_STYLES = ['short', 'long', 'ponytail', 'twin', 'bob', 'spiky', 'mohawk', 'bald'];
      const EYE_STYLES = ['cute', 'round', 'sharp', 'sleepy', 'void'];
      const BODIES = ['normal', 'slim', 'brawny', 'small'];
      const MARKS = [null, null, null, 'scar', 'paint', 'tattoo', 'eyepatch'];

      function rollCheat() {
        const r = Math.random();
        const rarity = r < 0.06 ? 'UR' : r < 0.22 ? 'SR' : r < 0.55 ? 'R' : 'N';
        const pool = DATA.cheats.filter(c => c.rarity === rarity);
        return pick(pool.length ? pool : DATA.cheats);
      }

      k.on('gacha:roll', () => {
        const country = pick(DATA.countries);
        const race = pick(DATA.races);
        const starterJobs = DATA.jobs.filter(j => j.starter);
        const job = pick(starterJobs);
        const cheat = rollCheat();
        const name = `${pick(DATA.names.first)}・${pick(DATA.names.last)}`;
        const baseLifespan = randInt(race.lifespan[0], race.lifespan[1]);
        const lifespan = Math.max(25, baseLifespan + (cheat.lifeMod || 0));

        const spec = {
          race: race.id,
          job: job.id,
          age: 0,
          rarity: cheat.rarity,
          hair: pick(HAIR_COLORS),
          eye: pick(EYE_COLORS),
          hs: pick(HAIR_STYLES),
          es: pick(EYE_STYLES),
          body: pick(BODIES),
          cute: Math.random() < 0.45,
          mark: pick(MARKS),
          cape: cheat.rarity === 'UR' ? '#6a3ad0' : (Math.random() < 0.18 ? '#8c3442' : null),
          horn: Math.random() < 0.08,
          fang: race.id === 'beast' && Math.random() < 0.4,
          seed: randInt(1, 999999)
        };

        const person = {
          id: Date.now(),
          name,
          countryId: country.id,
          raceId: race.id,
          jobId: job.id,
          cheatId: cheat.id,
          lifespan,
          spec
        };

        k.emit('character:born', { person, country, race, job, cheat });
      });
    }
  });
})();

(() => {
  'use strict';

  const DATA = window.GAME_DATA;
  const { pick, randInt } = window.GAME_UTIL;

  kernel.register('gacha', {
    init(k) {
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

        // 全26体 (A〜Z) からドット絵キャラクターを抽選
        const charaList = window.CHARA_LIST || [{ id: 'A', name: 'スタンダード' }];
        const chosenChara = pick(charaList);

        const spec = {
          charaId: chosenChara.id,
          charaTitle: chosenChara.name,
          race: race.id,
          job: job.id,
          age: 0,
          rarity: cheat.rarity,
          mode: 'walk',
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

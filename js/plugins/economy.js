(() => {
  'use strict';

  const DATA = window.GAME_DATA;
  const { pick } = window.GAME_UTIL;

  kernel.register('economy', {
    init(k) {
      let state = {
        jobId: 'villager',
        money: 0
      };

      k.on('character:born', ({ person }) => {
        state = { jobId: person.jobId, money: 50 };
        k.emit('economy:updated', { ...state });
      });

      k.on('life:aged', ({ age }) => {
        const job = DATA.jobs.find(j => j.id === state.jobId);
        if (!job) return;

        const affReq = {};
        k.emit('affinity:query', affReq);
        const mult = affReq.result ? affReq.result.multiplier : 1.0;

        const stReq = {};
        k.emit('strategy:query', stReq);
        const stMod = stReq.result ? (stReq.result.incomeMod || 1.0) : 1.0;

        const ageFactor = age < 16 ? 0.25 : age >= 60 ? 0.65 : 1.0;
        const earned = Math.round(job.baseIncome * mult * stMod * ageFactor);
        state.money = Math.max(0, state.money + earned);
        k.emit('economy:updated', { ...state, lastEarned: earned });
      });

      k.on('economy:addMoney', ({ amount }) => {
        state.money = Math.max(0, state.money + Math.round(amount));
        k.emit('economy:updated', { ...state });
      });

      k.on('job:promote', ({ age }) => {
        const advanced = DATA.jobs.filter(j => !j.starter && j.id !== state.jobId);
        if (!advanced.length) return;
        const nextJob = pick(advanced);
        const prevJob = DATA.jobs.find(j => j.id === state.jobId);
        state.jobId = nextJob.id;
        k.emit('job:changed', { prevJobId: prevJob ? prevJob.id : null, jobId: nextJob.id, job: nextJob, age });
        k.emit('economy:updated', { ...state });
      });

      k.on('economy:query', (req) => {
        req.result = { ...state };
      });

      k.on('save:collect', ({ data }) => {
        data.economy = { ...state };
      });

      k.on('save:restore', ({ data }) => {
        if (!data.economy) return;
        state = { ...data.economy };
        k.emit('economy:updated', { ...state });
      });
    }
  });
})();

(() => {
  'use strict';

  kernel.register('lifecycle', {
    init(k) {
      let state = {
        active: false,
        alive: false,
        age: 0,
        lifespan: 70,
        stage: '幼年期',
        person: null
      };

      const getStage = age => age < 16 ? '幼年期' : age < 60 ? '壮年期' : '老年期';

      k.on('character:born', ({ person }) => {
        state = {
          active: true,
          alive: true,
          age: 0,
          lifespan: person.lifespan,
          stage: getStage(0),
          person
        };
        k.emit('life:updated', { ...state });
      });

      k.on('life:modifyLifespan', ({ delta }) => {
        if (!state.alive) return;
        state.lifespan = Math.max(state.age + 1, state.lifespan + delta);
        k.emit('life:updated', { ...state });
      });

      k.on('life:kill', ({ cause }) => {
        if (!state.alive) return;
        state.alive = false;
        k.emit('life:updated', { ...state });
        k.emit('life:died', { age: state.age, cause: cause || '不慮の事故', person: state.person });
      });

      k.on('job:changed', ({ jobId }) => {
        if (!state.person) return;
        state.person.jobId = jobId;
        state.person.spec.job = jobId;
        k.emit('life:updated', { ...state });
      });

      k.on('idle:step', () => {
        if (!state.active || !state.alive) return;

        state.age += 1;
        state.person.spec.age = state.age;

        const nextStage = getStage(state.age);
        if (nextStage !== state.stage) {
          const prevStage = state.stage;
          state.stage = nextStage;
          k.emit('life:stageChanged', { age: state.age, prevStage, stage: nextStage, person: state.person });
        }

        const overRatio = state.age / state.lifespan;
        const naturalDeath = state.age >= state.lifespan || (overRatio > 0.92 && Math.random() < 0.25);

        if (naturalDeath) {
          state.alive = false;
          k.emit('life:updated', { ...state });
          k.emit('life:died', { age: state.age, cause: '老衰', person: state.person });
          return;
        }

        k.emit('life:updated', { ...state });
        k.emit('life:aged', { age: state.age, stage: state.stage, person: state.person });
      });

      k.on('life:query', (req) => {
        req.result = { ...state };
      });

      k.on('save:collect', ({ data }) => {
        data.lifecycle = JSON.parse(JSON.stringify(state));
      });

      k.on('save:restore', ({ data }) => {
        if (!data.lifecycle) return;
        state = data.lifecycle;
        k.emit('life:updated', { ...state });
      });
    }
  });
})();

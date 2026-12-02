(() => {
  'use strict';

  const DATA = window.GAME_DATA;

  kernel.register('religion', {
    init(k) {
      k.on('religion:visitSite', ({ actor, overlay }) => {
        const rel = DATA.religions.find(r => r.site === overlay);
        if (!rel) return;

        if (actor.religionId !== rel.id && Math.random() < 0.35) {
          actor.religionId = rel.id;
          actor.bubble = `${rel.icon}改宗`;
          actor.activity = `${rel.icon}信仰`;
          k.emit('news:push', { text: `${rel.icon}${actor.name}が「${rel.name}」へ改宗した。`, type: 'major' });
        } else {
          actor.bubble = `${rel.icon}祈り`;
          actor.activity = `${rel.icon}祈り`;
          if (rel.id === 'sun') actor.money += 60;
          if (rel.id === 'spirit') actor.lifespan += 1;
          if (rel.id === 'chaos') actor.bonusPower += 4;
        }
      });
    }
  });
})();

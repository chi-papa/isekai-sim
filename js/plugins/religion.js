(() => {
  'use strict';

  const DATA = window.GAME_DATA;

  kernel.register('religion', {
    init(k) {
      k.on('religion:visitSite', ({ actor, overlay, age }) => {
        const rel = DATA.religions.find(r => r.site === overlay);
        if (!rel) return;

        if (actor.religionId !== rel.id && Math.random() < 0.35) {
          actor.religionId = rel.id;
          actor.faithLevel = 10;
          actor.bubble = `${rel.icon}改宗!`;
          k.emit('news:push', {
            text: `【改宗】${actor.name}(${age}歳)は「${rel.name}」の教えに目覚めた。`,
            type: 'major'
          });
        } else {
          actor.faithLevel = Math.min(100, (actor.faithLevel || 0) + 8);
          actor.bubble = `${rel.icon}祈り`;
          if (rel.id === 'sun') actor.money += 45;
          if (rel.id === 'spirit') actor.lifespan += 1;
          if (rel.id === 'chaos') actor.bonusPower += 4;
        }
      });

      k.on('religion:queryStats', (req) => {
        const wReq = {};
        k.emit('world:query', wReq);
        const cells = wReq.result ? wReq.result.cells : [];
        const counts = {};
        for (const r of DATA.religions) counts[r.id] = 0;
        for (const c of cells) {
          if (c.religionId && counts[c.religionId] !== undefined) counts[c.religionId]++;
        }
        req.result = counts;
      });
    }
  });
})();

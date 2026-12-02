(() => {
  'use strict';

  const DATA = window.GAME_DATA;

  kernel.register('god', {
    init(k) {
      let faith = 50;
      const MAX = 100;

      k.on('world:generated', () => {
        faith = 50;
        k.emit('god:updated', { faith, max: MAX });
      });

      k.on('idle:step', () => {
        faith = Math.min(MAX, faith + 5);
        k.emit('god:updated', { faith, max: MAX });
      });

      k.on('god:invoke', ({ miracleId }) => {
        const m = DATA.miracles.find(x => x.id === miracleId);
        if (!m) return;
        if (faith < m.cost) {
          k.emit('ui:toast', { message: `神力が不足（必要: ${m.cost}）` });
          return;
        }
        faith -= m.cost;
        k.emit('god:updated', { faith, max: MAX });
        k.emit('roster:applyMiracle', { miracleId: m.id, vfx: m.vfx, icon: m.icon });
      });

      k.on('save:collect', ({ data }) => {
        data.god = { faith };
      });

      k.on('save:restore', ({ data }) => {
        if (data.god && typeof data.god.faith === 'number') faith = data.god.faith;
        k.emit('god:updated', { faith, max: MAX });
      });
    }
  });
})();

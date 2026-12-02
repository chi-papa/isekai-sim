(() => {
  'use strict';

  const DATA = window.GAME_DATA;

  kernel.register('god', {
    init(k) {
      let faith = 40;
      const MAX = 100;

      k.on('world:generate', () => {
        faith = 40;
        k.emit('god:updated', { faith, max: MAX });
      });

      k.on('idle:step', () => {
        faith = Math.min(MAX, faith + 4);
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
        k.emit('roster:applyMiracle', { miracleId });
        k.emit('ui:toast', { message: `奇跡「${m.name}」を発動！` });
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

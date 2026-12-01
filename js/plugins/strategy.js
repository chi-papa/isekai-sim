(() => {
  'use strict';

  const DATA = window.GAME_DATA;

  kernel.register('strategy', {
    init(k) {
      let currentId = DATA.strategies[0].id;

      const getStrategy = () => DATA.strategies.find(s => s.id === currentId) || DATA.strategies[0];

      k.on('character:born', () => {
        currentId = DATA.strategies[0].id;
        k.emit('strategy:updated', getStrategy());
      });

      k.on('strategy:set', ({ id }) => {
        const found = DATA.strategies.find(s => s.id === id);
        if (!found) return;
        currentId = found.id;
        k.emit('strategy:updated', found);
        k.emit('ui:toast', { message: `方針を「${found.name}」に変更` });
      });

      k.on('strategy:query', (req) => {
        req.result = getStrategy();
      });

      k.on('save:collect', ({ data }) => {
        data.strategy = { currentId };
      });

      k.on('save:restore', ({ data }) => {
        if (data.strategy && data.strategy.currentId) {
          currentId = data.strategy.currentId;
        }
        k.emit('strategy:updated', getStrategy());
      });
    }
  });
})();

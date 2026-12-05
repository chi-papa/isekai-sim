(() => {
  'use strict';

  kernel.register('storage', {
    init(k) {
      const KEY = 'isekai_chronicle_512_v4';
      try {
        ['v1', 'v2', 'v3'].forEach(v => localStorage.removeItem(`isekai_chronicle_512_${v}`));
      } catch (e) {}

      k.on('save:request', (opts = {}) => {
        const payload = { data: {} };
        k.emit('save:collect', payload);
        try {
          localStorage.setItem(KEY, JSON.stringify(payload.data));
          if (!opts.silent) k.emit('ui:toast', { message: 'セーブしました' });
        } catch (e) {
          k.emit('ui:toast', { message: 'セーブに失敗しました' });
        }
      });

      k.on('load:request', () => {
        const raw = localStorage.getItem(KEY);
        if (!raw) { k.emit('load:empty'); return; }
        try {
          const data = JSON.parse(raw);
          if (!data.world || !data.sim) { k.emit('load:empty'); return; }
          k.emit('save:restore', { data });
          k.emit('load:completed');
        } catch (e) {
          k.emit('load:empty');
        }
      });

      k.on('save:clearAll', () => {
        localStorage.removeItem(KEY);
        k.emit('sim:hardReset');
        k.emit('ui:toast', { message: '第1幕から新しく始めました' });
      });
    }
  });
})();

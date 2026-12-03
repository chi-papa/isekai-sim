(() => {
  'use strict';

  kernel.register('storage', {
    init(k) {
      const KEY = 'isekai_chronicle_512_v3';
      try {
        localStorage.removeItem('isekai_chronicle_512_v1');
        localStorage.removeItem('isekai_chronicle_512_v2');
      } catch (e) {}

      k.on('storage:check', req => {
        try { req.hasSave = Boolean(localStorage.getItem(KEY)); }
        catch (e) { req.hasSave = false; }
      });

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
        k.emit('opening:showTitle', { hasSave: false });
        k.emit('ui:toast', { message: 'データを完全に初期化しました' });
      });
    }
  });
})();

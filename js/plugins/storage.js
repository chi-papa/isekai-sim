(() => {
  'use strict';

  kernel.register('storage', {
    init(k) {
      const KEY = 'isekai_sim_save_v1';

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
        if (!raw) {
          k.emit('load:empty');
          return;
        }
        try {
          const data = JSON.parse(raw);
          k.emit('save:restore', { data });
          k.emit('load:completed');
        } catch (e) {
          k.emit('load:empty');
        }
      });

      k.on('save:clear', () => {
        localStorage.removeItem(KEY);
        k.emit('ui:toast', { message: 'セーブデータを初期化しました' });
        k.emit('gacha:roll');
      });
    }
  });
})();

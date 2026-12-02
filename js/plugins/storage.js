(() => {
  'use strict';

  kernel.register('storage', {
    init(k) {
      const KEY = 'isekai_sandbox_save_v6';

      try {
        ['v1', 'v2', 'v3', 'v4', 'v5'].forEach(v => {
          localStorage.removeItem(`isekai_sim_save_${v}`);
          localStorage.removeItem(`isekai_sandbox_save_${v}`);
        });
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
        if (!raw) {
          k.emit('load:empty');
          return;
        }
        try {
          const data = JSON.parse(raw);
          if (!data.world || !data.roster || data.world.cells?.length !== 280) {
            k.emit('load:empty');
            return;
          }
          k.emit('save:restore', { data });
          k.emit('load:completed');
        } catch (e) {
          k.emit('load:empty');
        }
      });

      k.on('save:clear', () => {
        localStorage.removeItem(KEY);
        k.emit('world:generate');
        k.emit('ui:toast', { message: '新しい異世界を創造しました！' });
      });
    }
  });
})();

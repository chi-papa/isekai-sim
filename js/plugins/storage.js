(() => {
  'use strict';

  kernel.register('storage', {
    init(k) {
      const KEY = 'isekai_sim_save_v3';

      // 旧バージョンのセーブデータが残っている場合は破棄
      try {
        localStorage.removeItem('isekai_sim_save_v1');
        localStorage.removeItem('isekai_sim_save_v2');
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
          // 旧キャラデータ形式（charaId未設定）なら新規転生へ
          if (!data.lifecycle || !data.lifecycle.person || !data.lifecycle.person.spec || !data.lifecycle.person.spec.charaId) {
            localStorage.removeItem(KEY);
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
        k.emit('ui:toast', { message: 'セーブデータを初期化しました' });
        k.emit('gacha:roll');
      });
    }
  });
})();

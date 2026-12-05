(() => {
  'use strict';

  function showFatalError(msg) {
    let box = document.getElementById('kernel-err-box');
    if (!box) {
      box = document.createElement('div');
      box.id = 'kernel-err-box';
      box.style.cssText = 'position:fixed;top:8px;left:8px;right:8px;z-index:9999;background:rgba(165,24,36,0.95);color:#fff;padding:10px;border-radius:8px;font:12px/1.4 monospace;white-space:pre-wrap;word-break:break-all;border:2px solid #ffd400;';
      document.body.appendChild(box);
    }
    box.textContent += (box.textContent ? '\n' : '⚠️ エラー検出:\n') + msg;
  }

  window.addEventListener('error', e => {
    if (e.target && e.target.tagName === 'SCRIPT') {
      const src = (e.target.getAttribute('src') || '').split('?')[0];
      showFatalError(`ファイル未配置または読込失敗: ${src}`);
      return;
    }
    const file = e.filename ? e.filename.split('/').pop() : '';
    showFatalError(`${file}:${e.lineno} ${e.message}`);
  }, true);

  function createKernel() {
    const plugins = new Map();
    const listeners = new Map();
    let tickRate = 750;
    let timerId = null;
    let lastTime = 0;

    const kernel = {
      register(name, plugin) {
        if (plugins.has(name)) return;
        plugins.set(name, plugin);
        if (plugin && typeof plugin.init === 'function') {
          try {
            plugin.init(kernel);
          } catch (err) {
            showFatalError(`[${name}:init] ${err.message}`);
          }
        }
      },
      on(event, handler) {
        if (!listeners.has(event)) listeners.set(event, new Set());
        listeners.get(event).add(handler);
        return () => kernel.off(event, handler);
      },
      off(event, handler) {
        const set = listeners.get(event);
        if (set) set.delete(handler);
      },
      emit(event, payload) {
        const set = listeners.get(event);
        if (!set) return;
        for (const handler of [...set]) {
          try {
            handler(payload);
          } catch (err) {
            showFatalError(`[${event}] ${err.message}`);
          }
        }
      },
      start() {
        if (timerId !== null) return;
        lastTime = Date.now();
        timerId = setInterval(() => {
          const now = Date.now();
          const dt = now - lastTime;
          lastTime = now;
          kernel.emit('kernel:tick', { dt, now });
        }, tickRate);
      },
      stop() {
        if (timerId === null) return;
        clearInterval(timerId);
        timerId = null;
      },
      setTickRate(ms) {
        tickRate = Math.max(50, Number(ms) || 750);
        if (timerId !== null) {
          kernel.stop();
          kernel.start();
        }
      },
      isRunning() {
        return timerId !== null;
      }
    };
    return kernel;
  }

  window.kernel = createKernel();
})();

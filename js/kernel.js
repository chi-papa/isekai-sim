(() => {
  'use strict';

  function createKernel() {
    const plugins = new Map();
    const listeners = new Map();
    let tickRate = 1000;
    let timerId = null;
    let lastTime = 0;

    const kernel = {
      register(name, plugin) {
        if (plugins.has(name)) {
          console.warn(`[Kernel] Plugin "${name}" is already registered.`);
          return;
        }
        plugins.set(name, plugin);
        if (plugin && typeof plugin.init === 'function') {
          plugin.init(kernel);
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
          handler(payload);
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
        tickRate = Math.max(50, Number(ms) || 1000);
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

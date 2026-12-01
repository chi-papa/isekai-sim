(() => {
  'use strict';

  kernel.register('idle', {
    init(k) {
      let speed = 1;
      let paused = false;
      let tickCount = 0;

      const applyRate = () => {
        k.setTickRate(Math.round(1200 / speed));
      };

      k.on('idle:setSpeed', ({ value }) => {
        speed = value;
        applyRate();
        k.emit('idle:stateChanged', { speed, paused });
      });

      k.on('idle:togglePause', () => {
        paused = !paused;
        if (paused) k.stop();
        else k.start();
        k.emit('idle:stateChanged', { speed, paused });
      });

      k.on('character:born', () => {
        paused = false;
        applyRate();
        k.start();
        k.emit('idle:stateChanged', { speed, paused });
      });

      k.on('kernel:tick', () => {
        if (paused) return;
        tickCount++;
        k.emit('idle:step', { tickCount });
        if (tickCount % 5 === 0) {
          k.emit('save:request', { silent: true });
        }
      });

      applyRate();
    }
  });
})();

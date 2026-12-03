(() => {
  'use strict';

  kernel.on('load:empty', () => {
    kernel.emit('world:generate', {});
    kernel.start();
  });

  kernel.on('load:completed', () => {
    kernel.start();
  });

  kernel.emit('load:request');
})();

(() => {
  'use strict';

  kernel.on('load:empty', () => kernel.emit('gacha:roll'));

  kernel.on('load:completed', () => {
    const req = {};
    kernel.emit('life:query', req);
    if (req.result && req.result.active) {
      kernel.start();
    } else {
      kernel.emit('gacha:roll');
    }
  });

  kernel.emit('load:request');
})();

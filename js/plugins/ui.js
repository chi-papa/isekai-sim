(() => {
  'use strict';

  const DATA = window.GAME_DATA;

  kernel.register('ui', {
    init(k) {
      const $ = id => document.getElementById(id);
      const els = {
        charBox: $('char-box'),
        charCanvas: $('char-canvas'),
        rarity: $('ui-rarity'),
        name: $('ui-name'),
        age: $('ui-age'),
        country: $('ui-country'),
        race: $('ui-race'),
        job: $('ui-job'),
        stage: $('ui-stage'),
        cheat: $('ui-cheat'),
        cheatDesc: $('ui-cheat-desc'),
        lifeBar: $('ui-life-bar'),
        lifespan: $('ui-lifespan'),
        money: $('ui-money'),
        affinity: $('ui-affinity'),
        log: $('ui-log'),
        toast: $('ui-toast'),
        btnGacha: $('btn-gacha'),
        btnToggle: $('btn-toggle'),
        btnSave: $('btn-save'),
        btnReset: $('btn-reset'),
        speedBtns: [...document.querySelectorAll('.speed-btn')]
      };

      let toastTimer = null;
      function showToast(msg) {
        els.toast.textContent = msg;
        els.toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => els.toast.classList.remove('show'), 1800);
      }

      function renderLogItem(entry) {
        const div = document.createElement('div');
        div.className = `log-item ${entry.type || 'normal'}`;
        div.innerHTML = `<span class="log-age">${entry.age}歳</span>${entry.text}`;
        els.log.appendChild(div);
        els.log.scrollTop = els.log.scrollHeight;
      }

      els.btnGacha.addEventListener('click', () => k.emit('gacha:roll'));
      els.btnToggle.addEventListener('click', () => k.emit('idle:togglePause'));
      els.btnSave.addEventListener('click', () => k.emit('save:request', { silent: false }));
      els.btnReset.addEventListener('click', () => {
        if (confirm('セーブデータを削除して新しく転生しますか？')) {
          k.emit('save:clear');
        }
      });
      els.speedBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          k.emit('idle:setSpeed', { value: Number(btn.dataset.speed) });
        });
      });

      k.on('life:updated', ({ age, lifespan, stage, alive, person }) => {
        if (!person) return;
        const country = DATA.countries.find(c => c.id === person.countryId);
        const race = DATA.races.find(r => r.id === person.raceId);
        const job = DATA.jobs.find(j => j.id === person.jobId);
        const cheat = DATA.cheats.find(c => c.id === person.cheatId);

        els.name.textContent = person.name;
        els.age.textContent = alive ? `${age}歳` : `${age}歳 (没)`;
        els.country.textContent = country ? country.name : '-';
        els.race.textContent = race ? race.name : '-';
        els.job.textContent = job ? job.name : '-';
        els.stage.textContent = alive ? stage : '永眠';

        if (cheat) {
          els.rarity.textContent = cheat.rarity;
          els.rarity.className = `rarity-badge rarity-${cheat.rarity}`;
          els.cheat.textContent = `能力: ${cheat.name}`;
          els.cheatDesc.textContent = cheat.desc;
        }

        const pct = Math.min(100, Math.round((age / Math.max(1, lifespan)) * 100));
        els.lifeBar.style.width = `${pct}%`;
        els.lifespan.textContent = `${lifespan}歳`;
        els.charBox.classList.toggle('dead', !alive);

        k.emit('character:draw', { spec: person.spec, target: els.charCanvas });
      });

      k.on('economy:updated', ({ money }) => {
        els.money.textContent = money.toLocaleString();
      });

      k.on('affinity:updated', ({ multiplier, label }) => {
        els.affinity.textContent = `相性: ${label} (x${multiplier.toFixed(2)})`;
      });

      k.on('log:cleared', () => {
        els.log.innerHTML = '';
      });

      k.on('log:added', ({ entry }) => {
        renderLogItem(entry);
      });

      k.on('log:restored', ({ logs }) => {
        els.log.innerHTML = '';
        logs.forEach(renderLogItem);
      });

      k.on('idle:stateChanged', ({ speed, paused }) => {
        els.btnToggle.textContent = paused ? '再開' : '停止';
        els.btnToggle.classList.toggle('primary', paused);
        els.speedBtns.forEach(btn => {
          btn.classList.toggle('active', Number(btn.dataset.speed) === speed);
        });
      });

      k.on('ui:toast', ({ message }) => showToast(message));
    }
  });
})();

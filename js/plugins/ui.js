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
        guildRank: $('ui-guild-rank'),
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
        terrainIcon: $('ui-terrain-icon'),
        terrainName: $('ui-terrain-name'),
        terrainDesc: $('ui-terrain-desc'),
        terrainMod: $('ui-terrain-mod'),
        power: $('ui-power'),
        wins: $('ui-wins'),
        demon: $('ui-demon'),
        faith: $('ui-faith'),
        log: $('ui-log'),
        drawer: $('ui-drawer'),
        strategyList: $('ui-strategy-list'),
        miracleList: $('ui-miracle-list'),
        toast: $('ui-toast'),
        btnGacha: $('btn-gacha'),
        btnDrawer: $('btn-drawer'),
        btnToggle: $('btn-toggle'),
        btnSave: $('btn-save'),
        btnReset: $('btn-reset'),
        speedBtns: [...document.querySelectorAll('.speed-btn')]
      };

      let toastTimer = null;
      let jumpTimer = null;
      let isPaused = false;
      let latestLife = null;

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

      function redrawCharacter(overrideMode) {
        if (!latestLife || !latestLife.person) return;
        const mode = !latestLife.alive
          ? 'idle'
          : overrideMode || (isPaused ? 'idle' : 'walk');

        k.emit('character:draw', {
          spec: { ...latestLife.person.spec, mode },
          target: els.charCanvas
        });
      }

      function triggerJump() {
        if (!latestLife || !latestLife.alive) return;
        redrawCharacter('jump');
        clearTimeout(jumpTimer);
        jumpTimer = setTimeout(() => redrawCharacter(), 1300);
      }

      function buildDrawerButtons() {
        els.strategyList.innerHTML = '';
        for (const st of DATA.strategies) {
          const btn = document.createElement('button');
          btn.className = 'strategy-btn';
          btn.dataset.id = st.id;
          btn.innerHTML = `${st.name}<small>${st.desc}</small>`;
          btn.addEventListener('click', () => k.emit('strategy:set', { id: st.id }));
          els.strategyList.appendChild(btn);
        }

        els.miracleList.innerHTML = '';
        for (const m of DATA.miracles) {
          const btn = document.createElement('button');
          btn.className = 'miracle-btn';
          btn.dataset.id = m.id;
          btn.dataset.cost = m.cost;
          btn.innerHTML = `${m.name}<span class="cost">⚡${m.cost}</span><small>${m.desc}</small>`;
          btn.addEventListener('click', () => k.emit('god:invoke', { miracleId: m.id }));
          els.miracleList.appendChild(btn);
        }
      }

      buildDrawerButtons();

      // 基本操作イベント
      els.btnGacha.addEventListener('click', () => k.emit('gacha:roll'));
      els.btnDrawer.addEventListener('click', () => {
        els.drawer.classList.toggle('open');
      });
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

      // 第1段階イベント購読
      k.on('life:updated', (lifeState) => {
        const { age, lifespan, stage, alive, person } = lifeState;
        if (!person) return;
        latestLife = lifeState;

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

        redrawCharacter();
      });

      k.on('economy:updated', ({ money }) => {
        els.money.textContent = money.toLocaleString();
      });

      k.on('affinity:updated', ({ multiplier, label }) => {
        els.affinity.textContent = `相性: ${label} (x${multiplier.toFixed(2)})`;
      });

      // 地形イベント購読
      k.on('terrain:updated', ({ terrain }) => {
        if (!terrain) return;
        els.terrainIcon.innerHTML = terrain.svg || '';
        els.terrainName.textContent = terrain.name;
        els.terrainDesc.textContent = terrain.desc;

        const mods = [];
        if (terrain.incomeMod && terrain.incomeMod !== 1) {
          const pct = Math.round((terrain.incomeMod - 1) * 100);
          mods.push(`収入${pct > 0 ? '+' : ''}${pct}%`);
        }
        if (terrain.powerMod && terrain.powerMod !== 1) {
          const pct = Math.round((terrain.powerMod - 1) * 100);
          mods.push(`戦力${pct > 0 ? '+' : ''}${pct}%`);
        }
        els.terrainMod.textContent = mods.length ? mods.join(' / ') : '補正なし';
      });

      // 第2段階イベント購読
      k.on('guild:updated', ({ registered, rank }) => {
        els.guildRank.textContent = registered ? `ギルド ${rank}` : '未登録';
      });

      k.on('combat:updated', ({ power, wins }) => {
        els.power.textContent = power;
        els.wins.textContent = wins;
      });

      k.on('demon:updated', ({ threat }) => {
        els.demon.textContent = `${threat}%`;
      });

      k.on('god:updated', ({ faith }) => {
        els.faith.textContent = faith;
        els.miracleList.querySelectorAll('.miracle-btn').forEach(btn => {
          btn.disabled = faith < Number(btn.dataset.cost);
        });
      });

      k.on('strategy:updated', ({ id }) => {
        els.strategyList.querySelectorAll('.strategy-btn').forEach(btn => {
          btn.classList.toggle('active', btn.dataset.id === id);
        });
      });

      // ログ・進行状態購読
      k.on('log:cleared', () => {
        els.log.innerHTML = '';
      });

      k.on('log:added', ({ entry }) => {
        renderLogItem(entry);
        if (['born', 'good', 'major', 'combat', 'boss', 'god'].includes(entry.type)) {
          triggerJump();
        }
      });

      k.on('log:restored', ({ logs }) => {
        els.log.innerHTML = '';
        logs.forEach(renderLogItem);
      });

      k.on('idle:stateChanged', ({ speed, paused }) => {
        isPaused = paused;
        els.btnToggle.textContent = paused ? '再開' : '停止';
        els.btnToggle.classList.toggle('primary', paused);
        els.speedBtns.forEach(btn => {
          btn.classList.toggle('active', Number(btn.dataset.speed) === speed);
        });
        redrawCharacter();
      });

      k.on('ui:toast', ({ message }) => showToast(message));
    }
  });
})();

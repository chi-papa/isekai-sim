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
        mapPanel: $('ui-map-panel'),
        worldMap: $('ui-world-map'),
        mapTrail: $('ui-map-trail'),
        mapPawn: $('ui-map-pawn'),
        mapVisited: $('ui-map-visited'),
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
        btnMapToggle: $('btn-map-toggle'),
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
      let latestTerrainState = null;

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

        const spec = { ...latestLife.person.spec, mode };
        k.emit('character:draw', { spec, target: els.charCanvas });
        k.emit('character:draw', { spec, target: els.mapPawn });
      }

      function triggerJump() {
        if (!latestLife || !latestLife.alive) return;
        redrawCharacter('jump');
        clearTimeout(jumpTimer);
        jumpTimer = setTimeout(() => redrawCharacter(), 1300);
      }

      // 5×4 ワールドマップの20マスを生成
      function buildWorldMap() {
        els.worldMap.innerHTML = '';
        for (const t of DATA.terrains) {
          const tile = document.createElement('div');
          tile.className = 'map-tile';
          tile.dataset.id = t.id;
          tile.innerHTML = `${t.svg}<div class="map-tile-label">${t.name}</div>`;
          tile.addEventListener('click', () => {
            k.emit('terrain:setTarget', { id: t.id });
          });
          els.worldMap.appendChild(tile);
        }
      }

      // マップ上のキャラ位置＆移動軌跡を更新
      function updateMapVisuals() {
        if (!latestTerrainState) return;
        const { terrain, visitedIds, trail, targetId } = latestTerrainState;
        if (!terrain) return;

        const tiles = [...els.worldMap.querySelectorAll('.map-tile')];
        tiles.forEach(tile => {
          const id = tile.dataset.id;
          tile.classList.toggle('visited', visitedIds.includes(id));
          tile.classList.toggle('current', id === terrain.id);
          tile.classList.toggle('target', id === targetId);
        });

        // マップ上のキャラ座標を現在のタイル中央へ移動
        const activeTile = tiles.find(el => el.dataset.id === terrain.id);
        if (activeTile) {
          const wrapRect = els.worldMap.getBoundingClientRect();
          const tileRect = activeTile.getBoundingClientRect();
          if (wrapRect.width > 0 && tileRect.width > 0) {
            const x = (tileRect.left - wrapRect.left) + (tileRect.width - els.mapPawn.offsetWidth) / 2;
            const y = (tileRect.top - wrapRect.top) + (tileRect.height - els.mapPawn.offsetHeight) / 2 - 4;
            els.mapPawn.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
          }
        }

        // 移動軌跡ライン（SVG polyline）を描画
        if (Array.isArray(trail) && trail.length >= 2) {
          const pts = trail.map(id => {
            const idx = DATA.terrains.findIndex(t => t.id === id);
            if (idx < 0) return null;
            const cx = (idx % 5) * 100 + 50;
            const cy = Math.floor(idx / 5) * 50 + 25;
            return `${cx},${cy}`;
          }).filter(Boolean);

          els.mapTrail.innerHTML = pts.length >= 2
            ? `<polyline points="${pts.join(' ')}" fill="none" stroke="#f4c542" stroke-width="3" stroke-dasharray="6 4" stroke-linecap="round" opacity="0.85"/>`
            : '';
        } else {
          els.mapTrail.innerHTML = '';
        }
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

      buildWorldMap();
      buildDrawerButtons();
      window.addEventListener('resize', updateMapVisuals);

      // 基本操作イベント
      els.btnMapToggle.addEventListener('click', () => {
        const hidden = els.mapPanel.classList.toggle('hidden');
        els.btnMapToggle.classList.toggle('active', !hidden);
        if (!hidden) requestAnimationFrame(updateMapVisuals);
      });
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
        requestAnimationFrame(updateMapVisuals);
      });

      k.on('economy:updated', ({ money }) => {
        els.money.textContent = money.toLocaleString();
      });

      k.on('affinity:updated', ({ multiplier, label }) => {
        els.affinity.textContent = `相性: ${label} (x${multiplier.toFixed(2)})`;
      });

      // 地形＆ワールドマップイベント購読
      k.on('terrain:updated', (state) => {
        latestTerrainState = state;
        const { terrain, visitedIds, moved } = state;
        if (!terrain) return;

        els.terrainName.textContent = terrain.name;
        els.terrainDesc.textContent = terrain.desc;
        els.mapVisited.textContent = visitedIds.length;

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

        requestAnimationFrame(updateMapVisuals);
        if (moved) triggerJump();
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

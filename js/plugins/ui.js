(() => {
  'use strict';

  const DATA = window.GAME_DATA;

  kernel.register('ui', {
    init(k) {
      const $ = id => document.getElementById(id);
      const els = {
        year: $('ui-year'),
        rosterBar: $('ui-roster-bar'),
        rarity: $('ui-rarity'),
        name: $('ui-name'),
        age: $('ui-age'),
        job: $('ui-job'),
        nation: $('ui-nation'),
        guild: $('ui-guild'),
        religion: $('ui-religion'),
        power: $('ui-power'),
        money: $('ui-money'),
        faith: $('ui-faith'),
        mapTitle: $('ui-map-title'),
        locInfo: $('ui-loc-info'),
        cheatMini: $('ui-cheat-mini'),
        lifeMini: $('ui-life-mini'),
        stageWorld: $('stage-world'),
        gridWorld: $('grid-world'),
        actorsWorld: $('actors-world'),
        stageLocal: $('stage-local'),
        gridLocal: $('grid-local'),
        actorsLocal: $('actors-local'),
        ticker: $('ui-ticker'),
        logList: $('ui-log-list'),
        stanceList: $('ui-stance-list'),
        miracleList: $('ui-miracle-list'),
        diplomacyList: $('ui-diplomacy-list'),
        drawerAction: $('drawer-action'),
        drawerDiplomacy: $('drawer-diplomacy'),
        drawerLog: $('drawer-log'),
        toast: $('ui-toast'),
        btnViewMode: $('btn-view-mode'),
        btnDiplomacy: $('btn-diplomacy'),
        btnLogDrawer: $('btn-log-drawer'),
        btnSave: $('btn-save'),
        btnReset: $('btn-reset'),
        btnRerollOne: $('btn-reroll-one'),
        btnAction: $('btn-action'),
        btnToggle: $('btn-toggle'),
        speedBtns: [...document.querySelectorAll('.speed-btn')]
      };

      let viewMode = 'world'; // 'world' | 'local'
      let worldCache = null;
      let rosterCache = { actors: [], selectedIndex: 0 };
      let npcCache = [];
      let nationCache = { year: 1, relations: {} };
      let newsLog = [];
      let isPaused = false;
      let lastLocalKey = '';
      let toastTimer = null;

      const tileSvg = id => (typeof window.getTerrainTileSvg === 'function' ? window.getTerrainTileSvg(id) : '');
      const tileName = id => {
        const all = [...(window.TERRAIN_TILES?.base || []), ...(window.TERRAIN_TILES?.overlay || [])];
        return all.find(t => t.id === id)?.name || id;
      };
      const nationById = id => DATA.nations.find(n => n.id === id);

      function showToast(msg) {
        els.toast.textContent = msg;
        els.toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => els.toast.classList.remove('show'), 1800);
      }

      function closeAllDrawers() {
        [els.drawerAction, els.drawerDiplomacy, els.drawerLog].forEach(d => d.classList.remove('open'));
      }

      function toggleDrawer(target) {
        const willOpen = !target.classList.contains('open');
        closeAllDrawers();
        if (willOpen) target.classList.add('open');
      }

      // 方針・奇跡ボタンをデータ定義から生成
      function buildActionButtons() {
        els.stanceList.innerHTML = '';
        for (const st of DATA.stances) {
          const btn = document.createElement('button');
          btn.className = 'choice-btn stance-btn';
          btn.dataset.id = st.id;
          btn.innerHTML = `${st.name}<small>${st.desc}</small>`;
          btn.addEventListener('click', () => k.emit('roster:setStance', { stanceId: st.id }));
          els.stanceList.appendChild(btn);
        }

        els.miracleList.innerHTML = '';
        for (const m of DATA.miracles) {
          const btn = document.createElement('button');
          btn.className = 'choice-btn miracle-btn';
          btn.dataset.id = m.id;
          btn.dataset.cost = m.cost;
          btn.innerHTML = `${m.name}<span class="cost">⚡${m.cost}</span><small>${m.desc}</small>`;
          btn.addEventListener('click', () => k.emit('god:invoke', { miracleId: m.id }));
          els.miracleList.appendChild(btn);
        }
      }

      // ワールド全体図（10×7）のタイル＆国境線描画
      function renderWorldGrid() {
        if (!worldCache) return;
        const { width, height, cells } = worldCache;
        const sel = rosterCache.actors[rosterCache.selectedIndex];
        els.gridWorld.innerHTML = '';

        for (const c of cells) {
          const div = document.createElement('div');
          div.className = 'tile-cell';
          div.dataset.x = c.x;
          div.dataset.y = c.y;

          if (sel && sel.wx === c.x && sel.wy === c.y) div.classList.add('focus-cell');
          if (sel && sel.targetWx === c.x && sel.targetWy === c.y) div.classList.add('target-cell');

          // 国境線を上下左右の隣接領土比較で描画
          const ownerNation = c.owner ? nationById(c.owner) : null;
          if (ownerNation) {
            const col = ownerNation.color;
            const checkDiff = (nx, ny) => {
              if (nx < 0 || nx >= width || ny < 0 || ny >= height) return true;
              return cells[ny * width + nx].owner !== c.owner;
            };
            if (checkDiff(c.x, c.y - 1)) div.style.borderTop = `2px solid ${col}`;
            if (checkDiff(c.x + 1, c.y)) div.style.borderRight = `2px solid ${col}`;
            if (checkDiff(c.x, c.y + 1)) div.style.borderBottom = `2px solid ${col}`;
            if (checkDiff(c.x - 1, c.y)) div.style.borderLeft = `2px solid ${col}`;
          }

          div.innerHTML =
            `<div class="tile-base">${tileSvg(c.base)}</div>` +
            (ownerNation ? `<div class="tile-tint" style="background:${ownerNation.color}"></div>` : '') +
            (c.overlay ? `<div class="tile-overlay">${tileSvg(c.overlay)}</div>` : '') +
            (c.overlay === 'capital' && ownerNation ? `<div class="tile-label">${ownerNation.name.slice(0, 4)}</div>` : '');

          div.addEventListener('click', () => {
            if (sel && sel.wx === c.x && sel.wy === c.y) {
              setViewMode('local');
            } else {
              k.emit('roster:setDestination', { wx: c.x, wy: c.y });
            }
          });
          els.gridWorld.appendChild(div);
        }
      }

      // 区画拡大図（6×5）の描画
      function renderLocalGrid(force = false) {
        const sel = rosterCache.actors[rosterCache.selectedIndex];
        if (!sel || !worldCache) return;
        const key = `${sel.wx},${sel.wy}`;
        if (!force && key === lastLocalKey && els.gridLocal.children.length) return;
        lastLocalKey = key;

        const req = { wx: sel.wx, wy: sel.wy };
        k.emit('world:queryLocal', req);
        const local = req.result;
        if (!local) return;

        els.gridLocal.innerHTML = '';
        for (const t of local.tiles) {
          const div = document.createElement('div');
          div.className = 'tile-cell';
          div.innerHTML =
            `<div class="tile-base">${tileSvg(t.base)}</div>` +
            (t.overlay ? `<div class="tile-overlay">${tileSvg(t.overlay)}</div>` : '') +
            (t.overlay ? `<div class="tile-label">${tileName(t.overlay)}</div>` : '');
          els.gridLocal.appendChild(div);
        }
      }

      // マップ上のキャラ＆NPC配置（ワールド／区画共通）
      function renderActors() {
        if (!worldCache) return;
        const sel = rosterCache.actors[rosterCache.selectedIndex];

        if (viewMode === 'world') {
          const w = els.actorsWorld.clientWidth;
          const h = els.actorsWorld.clientHeight;
          if (!w || !h) return;
          const cw = w / worldCache.width;
          const ch = h / worldCache.height;

          const drawList = [
            ...npcCache.map(n => ({ key: n.id, x: n.wx, y: n.wy, charaId: n.charaId, name: n.name.slice(0, 4), bubble: n.curBubble, isNpc: true, alive: true, selected: false })),
            ...rosterCache.actors.map((a, i) => ({ key: `p_${a.slot}`, x: a.wx, y: a.wy, charaId: a.charaId, name: a.name.split('・')[0], bubble: a.bubble, isNpc: false, alive: a.alive, selected: i === rosterCache.selectedIndex }))
          ];
          syncActorLayer(els.actorsWorld, drawList, cw, ch, false);
        } else if (sel) {
          renderLocalGrid(false);
          const w = els.actorsLocal.clientWidth;
          const h = els.actorsLocal.clientHeight;
          if (!w || !h) return;
          const cw = w / worldCache.localW;
          const ch = h / worldCache.localH;

          const inSameZoneNpcs = npcCache.filter(n => n.wx === sel.wx && n.wy === sel.wy);
          const inSameZonePlayers = rosterCache.actors.filter(a => a.wx === sel.wx && a.wy === sel.wy);

          const drawList = [
            ...inSameZoneNpcs.map(n => ({ key: n.id, x: n.lx, y: n.ly, charaId: n.charaId, name: n.name, bubble: n.curBubble, isNpc: true, alive: true, selected: false })),
            ...inSameZonePlayers.map(a => ({ key: `p_${a.slot}`, x: a.lx, y: a.ly, charaId: a.charaId, name: a.name.split('・')[0], bubble: a.bubble, isNpc: false, alive: a.alive, selected: a.slot === sel.slot }))
          ];
          syncActorLayer(els.actorsLocal, drawList, cw, ch, true);
        }
      }

      function syncActorLayer(container, list, cw, ch, isLocal) {
        const existing = new Map([...container.children].map(el => [el.dataset.key, el]));
        const nextKeys = new Set();

        for (const item of list) {
          nextKeys.add(item.key);
          let el = existing.get(item.key);
          if (!el) {
            el = document.createElement('div');
            el.dataset.key = item.key;
            el.innerHTML = `<div class="actor-sprite"></div><div class="actor-name-tag"></div>`;
            container.appendChild(el);
          }

          el.className = `map-actor${isLocal ? ' local-size' : ''}${item.isNpc ? ' npc' : ''}${item.selected ? ' is-selected' : ''}${!item.alive ? ' dead' : ''}`;
          const aw = isLocal ? 44 : 28;
          const ah = isLocal ? 55 : 35;
          const px = Math.round(item.x * cw + (cw - aw) / 2);
          const py = Math.round(item.y * ch + (ch - ah) / 2 - 4);
          el.style.transform = `translate(${px}px, ${py}px)`;

          const spriteWrap = el.querySelector('.actor-sprite');
          const mode = !item.alive || isPaused ? 'idle' : (item.bubble ? 'jump' : 'walk');
          const sig = `${item.charaId}|${mode}`;
          if (spriteWrap.dataset.sig !== sig) {
            spriteWrap.dataset.sig = sig;
            k.emit('character:draw', { spec: { charaId: item.charaId, mode }, target: spriteWrap });
          }

          el.querySelector('.actor-name-tag').textContent = item.name;

          let bEl = el.querySelector('.actor-bubble');
          if (item.bubble) {
            if (!bEl) {
              bEl = document.createElement('div');
              bEl.className = 'actor-bubble';
              el.appendChild(bEl);
            }
            if (bEl.textContent !== item.bubble) bEl.textContent = item.bubble;
          } else if (bEl) {
            bEl.remove();
          }
        }

        for (const [key, el] of existing.entries()) {
          if (!nextKeys.has(key)) el.remove();
        }
      }

      // 転生者タブ＆上部ステータス更新
      function renderRosterUI() {
        const { actors, selectedIndex } = rosterCache;
        els.rosterBar.innerHTML = '';

        actors.forEach((a, idx) => {
          const btn = document.createElement('button');
          btn.className = `roster-tab${idx === selectedIndex ? ' selected' : ''}${!a.alive ? ' dead' : ''}`;
          const job = DATA.jobs.find(j => j.id === a.jobId);
          btn.innerHTML =
            `<div class="roster-avatar" id="av-${idx}"></div>` +
            `<div class="roster-meta"><div class="roster-name">${a.name.split('・')[0]}</div><div class="roster-sub">${a.alive ? `${a.age}歳` : '永眠'} ${job?.name || ''}</div></div>`;
          btn.addEventListener('click', () => k.emit('roster:select', { index: idx }));
          els.rosterBar.appendChild(btn);
          k.emit('character:draw', { spec: { charaId: a.charaId, mode: 'idle' }, target: btn.querySelector('.roster-avatar') });
        });

        const sel = actors[selectedIndex];
        if (!sel) return;
        const job = DATA.jobs.find(j => j.id === sel.jobId);
        const cheat = DATA.cheats.find(c => c.id === sel.cheatId);
        const rel = DATA.religions.find(r => r.id === sel.religionId);
        const nat = sel.nationId === 'bandit' ? { name: '🏴‍☠️山賊団' } : nationById(sel.nationId);
        const guildLabel = sel.guild === 'adv' ? `⚔️冒険者(${sel.guildRank})` : sel.guild === 'merch' ? '💰商人ギルド' : sel.guild === 'bandit' ? '🏴‍☠️山賊団' : 'ギルド無所属';

        els.name.textContent = sel.name;
        els.age.textContent = sel.alive ? `${sel.age}歳` : `${sel.age}歳(没)`;
        els.job.textContent = job?.name || '-';
        els.nation.textContent = nat ? nat.name : '無所属';
        els.guild.textContent = guildLabel;
        els.religion.textContent = rel ? `${rel.icon}${rel.name}` : '無信仰';
        els.power.textContent = sel.power;
        els.money.textContent = `${sel.money.toLocaleString()}G`;

        if (cheat) {
          els.rarity.textContent = cheat.rarity;
          els.rarity.className = `rarity-pill rarity-${cheat.rarity}`;
          els.cheatMini.textContent = `能力: ${cheat.name}`;
        }
        els.lifeMini.textContent = `寿命: ${sel.age}/${sel.lifespan}歳`;

        if (worldCache) {
          const cell = worldCache.cells[sel.wy * worldCache.width + sel.wx];
          if (cell) {
            const locName = cell.overlay ? `${tileName(cell.base)} / ${tileName(cell.overlay)}` : tileName(cell.base);
            els.locInfo.textContent = `現在地: ${locName} (${sel.wx},${sel.wy})`;
          }
        }

        els.stanceList.querySelectorAll('.stance-btn').forEach(btn => {
          btn.classList.toggle('active', btn.dataset.id === sel.stance);
        });
      }

      // 外交＆宗教パネル描画
      function renderDiplomacy() {
        const wReq = {};
        k.emit('world:query', wReq);
        const cells = wReq.result ? wReq.result.cells : [];

        const rReq = {};
        k.emit('religion:queryStats', rReq);
        const relCounts = rReq.result || {};

        const relKey = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);
        els.diplomacyList.innerHTML = '';

        for (const n of DATA.nations) {
          const area = cells.filter(c => c.owner === n.id).length;
          const wars = [];
          const allies = [];
          for (const other of DATA.nations) {
            if (other.id === n.id) continue;
            const st = nationCache.relations[relKey(n.id, other.id)];
            if (st === 'war') wars.push(other.name.slice(0, 5));
            if (st === 'ally') allies.push(other.name.slice(0, 5));
          }
          const card = document.createElement('div');
          card.className = 'dip-card';
          card.style.borderLeftColor = n.color;
          card.innerHTML =
            `<div class="dip-head"><span>${n.name}</span><span>領土 ${area}区画</span></div>` +
            `<div class="dip-rel">⚔️戦争: ${wars.length ? wars.join('・') : 'なし'} ／ 🤝同盟: ${allies.length ? allies.join('・') : 'なし'}</div>`;
          els.diplomacyList.appendChild(card);
        }

        const relCard = document.createElement('div');
        relCard.className = 'dip-card';
        relCard.style.borderLeftColor = '#f4c542';
        relCard.innerHTML =
          `<div class="dip-head"><span>宗教勢力（影響区画数）</span></div>` +
          `<div class="dip-rel">${DATA.religions.map(r => `${r.icon}${r.name}: ${relCounts[r.id] || 0}`).join(' ／ ')}</div>`;
        els.diplomacyList.appendChild(relCard);
      }

      function setViewMode(mode) {
        viewMode = mode;
        const isWorld = mode === 'world';
        els.stageWorld.classList.toggle('hidden', !isWorld);
        els.stageLocal.classList.toggle('hidden', isWorld);
        els.btnViewMode.textContent = isWorld ? '区画拡大' : '全体図へ';
        els.mapTitle.textContent = isWorld ? 'ワールド全体図 (10×7) ※タップで移動' : '区画拡大マップ (6×5) 冒険観察';
        if (!isWorld) renderLocalGrid(true);
        requestAnimationFrame(renderActors);
      }

      buildActionButtons();

      // UI操作リスナー
      els.btnViewMode.addEventListener('click', () => setViewMode(viewMode === 'world' ? 'local' : 'world'));
      els.btnAction.addEventListener('click', () => toggleDrawer(els.drawerAction));
      els.btnDiplomacy.addEventListener('click', () => {
        renderDiplomacy();
        toggleDrawer(els.drawerDiplomacy);
      });
      els.btnLogDrawer.addEventListener('click', () => toggleDrawer(els.drawerLog));
      document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', closeAllDrawers));

      els.btnRerollOne.addEventListener('click', () => k.emit('roster:rerollSelected'));
      els.btnToggle.addEventListener('click', () => k.emit('idle:togglePause'));
      els.btnSave.addEventListener('click', () => k.emit('save:request', { silent: false }));
      els.btnReset.addEventListener('click', () => {
        if (confirm('異世界と4名の転生者を新しく再生成しますか？')) {
          k.emit('save:clear');
        }
      });
      els.speedBtns.forEach(btn => {
        btn.addEventListener('click', () => k.emit('idle:setSpeed', { value: Number(btn.dataset.speed) }));
      });
      window.addEventListener('resize', () => requestAnimationFrame(renderActors));

      // カーネルイベント購読
      k.on('world:updated', (w) => {
        worldCache = w;
        renderWorldGrid();
        if (viewMode === 'local') renderLocalGrid(true);
        requestAnimationFrame(renderActors);
      });

      k.on('roster:updated', (r) => {
        rosterCache = r;
        renderRosterUI();
        renderWorldGrid();
        requestAnimationFrame(renderActors);
      });

      k.on('npc:updated', ({ npcs }) => {
        npcCache = npcs;
        requestAnimationFrame(renderActors);
      });

      k.on('nation:updated', (n) => {
        nationCache = n;
        els.year.textContent = `第${n.year}年`;
        if (els.drawerDiplomacy.classList.contains('open')) renderDiplomacy();
      });

      k.on('god:updated', ({ faith }) => {
        els.faith.textContent = faith;
        els.miracleList.querySelectorAll('.miracle-btn').forEach(btn => {
          btn.disabled = faith < Number(btn.dataset.cost);
        });
      });

      k.on('news:push', ({ text, type }) => {
        els.ticker.textContent = text;
        newsLog.unshift({ year: nationCache.year || 1, text, type: type || 'normal' });
        if (newsLog.length > 80) newsLog.pop();

        const div = document.createElement('div');
        div.className = `log-item ${type || 'normal'}`;
        div.textContent = `[${nationCache.year || 1}年] ${text}`;
        els.logList.prepend(div);
        while (els.logList.children.length > 80) els.logList.lastChild.remove();
      });

      k.on('idle:stateChanged', ({ speed, paused }) => {
        isPaused = paused;
        els.btnToggle.textContent = paused ? '再開' : '停止';
        els.btnToggle.classList.toggle('primary', paused);
        els.speedBtns.forEach(btn => btn.classList.toggle('active', Number(btn.dataset.speed) === speed));
        requestAnimationFrame(renderActors);
      });

      k.on('ui:toast', ({ message }) => showToast(message));
    }
  });
})();

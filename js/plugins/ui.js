(() => {
  'use strict';

  const DATA = window.GAME_DATA;
  const TILE = 56;

  kernel.register('ui', {
    init(k) {
      const $ = id => document.getElementById(id);
      const els = {
        year: $('ui-year'),
        powerBar: $('ui-power-bar'),
        rosterBar: $('ui-roster-bar'),
        viewport: $('map-viewport'),
        worldCanvas: $('map-world-canvas'),
        gridWorld: $('grid-world'),
        fxLayer: $('fx-layer'),
        actorLayer: $('actor-layer'),
        screenVfx: $('screen-vfx'),
        locChip: $('ui-loc-chip'),
        faithChip: $('ui-faith-chip'),
        rarity: $('ui-rarity'),
        name: $('ui-name'),
        age: $('ui-age'),
        job: $('ui-job'),
        nation: $('ui-nation'),
        stats: $('ui-stats'),
        equip: $('ui-equip'),
        items: $('ui-items'),
        cheatDetail: $('ui-cheat-detail'),
        ticker: $('ui-ticker'),
        logList: $('ui-log-list'),
        miracleList: $('ui-miracle-list'),
        stanceList: $('ui-stance-list'),
        diplomacyList: $('ui-diplomacy-list'),
        legendBody: $('ui-legend-body'),
        drawerGod: $('drawer-god'),
        drawerStance: $('drawer-stance'),
        drawerPower: $('drawer-power'),
        drawerLegend: $('drawer-legend'),
        drawerLog: $('drawer-log'),
        toast: $('ui-toast'),
        btnViewMode: $('btn-view-mode'),
        btnBadges: $('btn-badges'),
        btnPowerMap: $('btn-power-map'),
        btnLegend: $('btn-legend'),
        btnLogDrawer: $('btn-log-drawer'),
        btnSave: $('btn-save'),
        btnReset: $('btn-reset'),
        btnRerollOne: $('btn-reroll-one'),
        btnGod: $('btn-god'),
        btnStance: $('btn-stance'),
        btnToggle: $('btn-toggle'),
        speedBtns: [...document.querySelectorAll('.speed-btn')]
      };

      let viewMode = 'follow';
      let showBadges = false;
      let legendRendered = false;
      let worldCache = null;
      let tileNodes = [];
      let rosterCache = { actors: [], selectedIndex: 0 };
      let npcCache = [];
      let nationCache = { year: 1, relations: {}, stats: {}, warFlares: [], dragon: null };
      let isPaused = false;
      let toastTimer = null;

      const tileName = id => (typeof window.getTerrainTile === 'function' ? window.getTerrainTile(id).name : id);
      const nationById = id => DATA.nations.find(n => n.id === id);

      function composeCell(c) {
        if (typeof window.composeTerrainSvg === 'function') {
          return window.composeTerrainSvg({
            base: c.base,
            overlay: c.overlay || null,
            objects: c.objects || [],
            badges: showBadges
          });
        }
        return typeof window.getTerrainTileSvg === 'function' ? window.getTerrainTileSvg(c.base) : '';
      }

      function showToast(msg) {
        els.toast.textContent = msg;
        els.toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => els.toast.classList.remove('show'), 1800);
      }

      function closeAllDrawers() {
        [els.drawerGod, els.drawerStance, els.drawerPower, els.drawerLegend, els.drawerLog]
          .forEach(d => d && d.classList.remove('open'));
      }

      function toggleDrawer(target) {
        const open = !target.classList.contains('open');
        closeAllDrawers();
        if (open) target.classList.add('open');
      }

      function buildStaticMenus() {
        els.miracleList.innerHTML = '';
        for (const m of DATA.miracles) {
          const btn = document.createElement('button');
          btn.className = 'choice-btn miracle-btn';
          btn.dataset.cost = m.cost;
          btn.innerHTML = `${m.name}<span class="cost">⚡${m.cost}</span><small>${m.desc}</small>`;
          btn.addEventListener('click', () => {
            k.emit('god:invoke', { miracleId: m.id });
            closeAllDrawers();
          });
          els.miracleList.appendChild(btn);
        }

        els.stanceList.innerHTML = '';
        for (const st of DATA.stances) {
          const btn = document.createElement('button');
          btn.className = 'choice-btn stance-btn';
          btn.dataset.id = st.id;
          btn.innerHTML = `${st.name}<small>${st.desc}</small>`;
          btn.addEventListener('click', () => {
            k.emit('roster:setStance', { stanceId: st.id });
            closeAllDrawers();
          });
          els.stanceList.appendChild(btn);
        }
      }

      // 20×14 マップDOMを composeTerrainSvg (v2) で構築
      function buildWorldDOM() {
        if (!worldCache) return;
        els.gridWorld.innerHTML = '';
        tileNodes = [];
        for (const c of worldCache.cells) {
          const div = document.createElement('div');
          div.className = 'tile-cell';
          div.innerHTML =
            `<div class="tile-svg">${composeCell(c)}</div>` +
            `<div class="tile-tint"></div>` +
            (c.overlay === 'capital' ? `<div class="tile-cap-label"></div>` : '');
          div.addEventListener('click', () => {
            k.emit('roster:setDestination', { x: c.x, y: c.y });
          });
          els.gridWorld.appendChild(div);
          tileNodes.push(div);
        }
        refreshAllTileStyles();
      }

      // バッジON/OFF切替時にSVGのみ差し替え
      function refreshTileSvgs() {
        if (!worldCache || !tileNodes.length) return;
        for (let i = 0; i < worldCache.cells.length; i++) {
          const wrap = tileNodes[i].querySelector('.tile-svg');
          if (wrap) wrap.innerHTML = composeCell(worldCache.cells[i]);
        }
      }

      function refreshAllTileStyles() {
        if (!worldCache || !tileNodes.length) return;
        const { width, height, cells } = worldCache;
        const sel = rosterCache.actors[rosterCache.selectedIndex];

        for (let i = 0; i < cells.length; i++) {
          const c = cells[i];
          const el = tileNodes[i];
          const nat = c.owner ? nationById(c.owner) : null;
          const tint = el.querySelector('.tile-tint');
          tint.style.backgroundColor = nat ? nat.color : 'transparent';

          el.style.borderTop = '';
          el.style.borderRight = '';
          el.style.borderBottom = '';
          el.style.borderLeft = '';

          if (nat) {
            const col = nat.color;
            const diff = (nx, ny) => nx < 0 || nx >= width || ny < 0 || ny >= height || cells[ny * width + nx].owner !== c.owner;
            if (diff(c.x, c.y - 1)) el.style.borderTop = `3px solid ${col}`;
            if (diff(c.x + 1, c.y)) el.style.borderRight = `3px solid ${col}`;
            if (diff(c.x, c.y + 1)) el.style.borderBottom = `3px solid ${col}`;
            if (diff(c.x - 1, c.y)) el.style.borderLeft = `3px solid ${col}`;
          }

          const cap = el.querySelector('.tile-cap-label');
          if (cap && nat) cap.textContent = nat.short;

          el.classList.toggle('target-cell', Boolean(sel && sel.targetX === c.x && sel.targetY === c.y));
        }
      }

      function updateCamera() {
        if (!worldCache) return;
        const vw = els.viewport.clientWidth;
        const vh = els.viewport.clientHeight;
        if (!vw || !vh) return;
        const mapW = worldCache.width * TILE;
        const mapH = worldCache.height * TILE;

        if (viewMode === 'overview') {
          const scale = Math.min((vw - 8) / mapW, (vh - 64) / mapH);
          const ox = Math.round((vw - mapW * scale) / 2);
          const oy = Math.round((vh - mapH * scale) / 2) - 4;
          els.worldCanvas.style.transform = `translate3d(${ox}px, ${oy}px, 0) scale(${scale})`;
          return;
        }

        const sel = rosterCache.actors[rosterCache.selectedIndex];
        const cx = sel ? (sel.x + 0.5) * TILE : mapW / 2;
        const cy = sel ? (sel.y + 0.5) * TILE : mapH / 2;
        const tx = Math.min(0, Math.max(vw - mapW, Math.round(vw / 2 - cx)));
        const ty = Math.min(0, Math.max(vh - mapH, Math.round(vh / 2 - cy)));
        els.worldCanvas.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(1)`;
      }

      function renderWorldEffects() {
        els.fxLayer.innerHTML = '';
        for (const f of nationCache.warFlares || []) {
          const d = document.createElement('div');
          d.className = 'map-flare';
          d.style.left = `${f.x * TILE}px`;
          d.style.top = `${f.y * TILE}px`;
          d.textContent = '🔥';
          els.fxLayer.appendChild(d);
        }

        const dr = nationCache.dragon;
        if (dr && dr.alive) {
          const d = document.createElement('div');
          d.className = 'map-dragon';
          d.style.transform = `translate3d(${dr.x * TILE}px, ${dr.y * TILE}px, 0)`;
          d.innerHTML = `🐉${dr.bubble ? `<span class="actor-bubble">${dr.bubble}</span>` : ''}`;
          els.fxLayer.appendChild(d);
        }
      }

      function renderActors() {
        const sel = rosterCache.actors[rosterCache.selectedIndex];
        const existing = new Map([...els.actorLayer.children].map(el => [el.dataset.key, el]));
        const nextKeys = new Set();

        const list = [
          ...npcCache.map(n => ({
            key: n.id, x: n.x, y: n.y, charaId: n.charaId, name: n.name,
            bubble: n.curBubble, isNpc: true, alive: true, selected: false,
            visible: viewMode === 'follow' && sel ? (Math.abs(n.x - sel.x) <= 5 && Math.abs(n.y - sel.y) <= 5) : false
          })),
          ...rosterCache.actors.map((a, i) => ({
            key: `p_${a.slot}`, x: a.x, y: a.y, charaId: a.charaId, name: a.name.split('・')[0],
            bubble: a.bubble, isNpc: false, alive: a.alive, selected: i === rosterCache.selectedIndex,
            visible: viewMode === 'overview' || i === rosterCache.selectedIndex || (sel && Math.abs(a.x - sel.x) <= 4 && Math.abs(a.y - sel.y) <= 4)
          }))
        ];

        for (const item of list) {
          nextKeys.add(item.key);
          let el = existing.get(item.key);
          if (!el) {
            el = document.createElement('div');
            el.dataset.key = item.key;
            el.innerHTML =
              (!item.isNpc ? `<div class="reinc-aura"></div><div class="reinc-star">★</div>` : '') +
              `<div class="actor-sprite"></div><div class="actor-name-tag"></div>`;
            els.actorLayer.appendChild(el);
          }

          el.className = `map-actor ${item.isNpc ? 'npc' : 'reincarnator'}${item.selected ? ' is-selected' : ''}${!item.alive ? ' dead' : ''}${!item.visible ? ' hidden-actor' : ''}`;
          const aw = item.isNpc ? 36 : 42;
          const ah = item.isNpc ? 45 : 52;
          const px = Math.round(item.x * TILE + (TILE - aw) / 2);
          const py = Math.round(item.y * TILE + (TILE - ah) / 2 - 4);
          el.style.transform = `translate3d(${px}px, ${py}px, 0)`;

          const spriteWrap = el.querySelector('.actor-sprite');
          const mode = !item.alive || isPaused ? 'idle' : (item.bubble ? 'jump' : 'walk');
          const sig = `${item.charaId}|${mode}`;
          if (spriteWrap.dataset.sig !== sig) {
            spriteWrap.dataset.sig = sig;
            k.emit('character:draw', { spec: { charaId: item.charaId, mode }, target: spriteWrap });
          }

          el.querySelector('.actor-name-tag').textContent = item.name;

          let bEl = el.querySelector('.actor-bubble');
          if (item.bubble && item.visible) {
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

      function renderRosterUI() {
        const { actors, selectedIndex } = rosterCache;
        els.rosterBar.innerHTML = '';

        actors.forEach((a, idx) => {
          const btn = document.createElement('button');
          btn.className = `roster-tab${idx === selectedIndex ? ' selected' : ''}${!a.alive ? ' dead' : ''}`;
          const nat = nationById(a.nationId);
          const dotCol = a.nationId === 'bandit' ? '#e85d68' : (nat ? nat.color : '#888');
          btn.innerHTML =
            `<div class="roster-avatar"></div>` +
            `<div class="roster-meta">` +
            `<div class="roster-name"><span class="nation-dot" style="background:${dotCol}"></span>${a.name.split('・')[0]}</div>` +
            `<div class="roster-act">${a.activity || '🚶'}</div>` +
            `</div>`;
          btn.addEventListener('click', () => k.emit('roster:select', { index: idx }));
          els.rosterBar.appendChild(btn);
          k.emit('character:draw', { spec: { charaId: a.charaId, mode: 'idle' }, target: btn.querySelector('.roster-avatar') });
        });

        const sel = actors[selectedIndex];
        if (!sel) return;
        const job = DATA.jobs.find(j => j.id === sel.jobId);
        const cheat = DATA.cheats.find(c => c.id === sel.cheatId);
        const nat = sel.nationId === 'bandit' ? { short: '🏴‍☠️山賊団', color: '#e85d68' } : nationById(sel.nationId);

        els.name.textContent = sel.name;
        els.age.textContent = sel.alive ? `${sel.age}/${sel.lifespan}歳` : `${sel.age}歳(没)`;
        els.job.textContent = job?.name || '-';
        els.nation.textContent = nat ? nat.short : '無所属';
        els.nation.style.borderLeft = nat ? `3px solid ${nat.color}` : 'none';
        els.stats.textContent = `⚔️${sel.power} 💰${sel.money.toLocaleString()}G`;
        els.equip.textContent = sel.weapon ? `${sel.weapon.icon}${sel.weapon.name}` : '✊素手';
        els.items.textContent = sel.items.map(it => it.icon).join('');

        if (cheat) {
          els.rarity.textContent = cheat.rarity;
          els.rarity.className = `rarity-pill rarity-${cheat.rarity}`;
          els.cheatDetail.textContent = `[${cheat.rarity}] ${cheat.name} ／ 寿命 ${sel.age}/${sel.lifespan}歳`;
        }

        if (worldCache) {
          const cell = worldCache.cells[sel.y * worldCache.width + sel.x];
          if (cell) {
            const loc = cell.overlay ? `${tileName(cell.base)}・${tileName(cell.overlay)}` : tileName(cell.base);
            els.locChip.textContent = `📍 ${loc} (防${cell.defense || 0})`;
          }
        }

        els.stanceList.querySelectorAll('.stance-btn').forEach(btn => {
          btn.classList.toggle('active', btn.dataset.id === sel.stance);
        });
      }

      function renderPowerBarAndDrawer() {
        const stats = nationCache.stats || {};
        const list = Object.values(stats).sort((a, b) => b.area - a.area);
        const totalArea = Math.max(1, list.reduce((s, x) => s + x.area, 0));

        els.powerBar.innerHTML = list.map(s =>
          `<div class="power-seg" style="width:${(s.area / totalArea) * 100}%;background:${s.color}"></div>`
        ).join('');

        if (!els.drawerPower.classList.contains('open')) return;
        const relKey = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);
        els.diplomacyList.innerHTML = '';

        for (const s of list) {
          const wars = [];
          const allies = [];
          for (const other of DATA.nations) {
            if (other.id === s.id) continue;
            const st = nationCache.relations[relKey(s.id, other.id)];
            if (st === 'war') wars.push(other.short);
            if (st === 'ally') allies.push(other.short);
          }

          const card = document.createElement('div');
          card.className = 'dip-card';
          card.style.borderLeftColor = s.color;
          card.innerHTML =
            `<div class="dip-head"><span>${s.name}</span><span>面積 ${s.area} (${s.sharePct}%)</span></div>` +
            `<div class="dip-bar-bg"><div class="dip-bar-fill" style="width:${Math.min(100, s.sharePct * 2)}%;background:${s.color}"></div></div>` +
            `<div class="dip-rel">総戦力 <b>${s.totalPower}</b>（基礎${s.basePower} ＋ <b>★転生者+${s.reincPower}</b> / ${s.reincCount}名）<br>⚔️戦争: ${wars.length ? wars.join('・') : 'なし'} ／ 🤝同盟: ${allies.length ? allies.join('・') : 'なし'}</div>`;
          els.diplomacyList.appendChild(card);
        }
      }

      function playGodVfx({ x, y, vfx, icon }) {
        const burst = document.createElement('div');
        burst.className = `god-vfx-burst ${vfx || 'lightning'}`;
        burst.style.left = `${x * TILE}px`;
        burst.style.top = `${y * TILE}px`;
        burst.textContent = icon || '⚡';
        els.fxLayer.appendChild(burst);
        setTimeout(() => burst.remove(), 1150);

        const bgMap = {
          lightning: 'rgba(255,235,120,0.45)',
          gold: 'rgba(244,197,66,0.4)',
          heal: 'rgba(82,209,138,0.4)',
          war: 'rgba(232,93,104,0.45)',
          peace: 'rgba(125,226,255,0.4)',
          dragon: 'rgba(255,60,40,0.5)'
        };
        els.screenVfx.style.background = bgMap[vfx] || 'rgba(255,255,255,0.35)';
        els.screenVfx.classList.remove('flash');
        void els.screenVfx.offsetWidth;
        els.screenVfx.classList.add('flash');
      }

      function setViewMode(mode) {
        viewMode = mode;
        const isOv = mode === 'overview';
        els.viewport.classList.toggle('overview', isOv);
        els.btnViewMode.textContent = isOv ? '🔍観察' : '🗺️俯瞰';
        els.btnViewMode.classList.toggle('gold', isOv);
        els.btnViewMode.classList.toggle('primary', !isOv);
        updateCamera();
        renderActors();
      }

      buildStaticMenus();

      // ボタン操作
      els.btnViewMode.addEventListener('click', () => setViewMode(viewMode === 'follow' ? 'overview' : 'follow'));
      els.btnBadges.addEventListener('click', () => {
        showBadges = !showBadges;
        els.btnBadges.classList.toggle('active', showBadges);
        refreshTileSvgs();
        showToast(showBadges ? '通行・防御バッジ ON' : '通行・防御バッジ OFF');
      });
      els.btnPowerMap.addEventListener('click', () => {
        toggleDrawer(els.drawerPower);
        renderPowerBarAndDrawer();
      });
      els.btnLegend.addEventListener('click', () => {
        if (!legendRendered && typeof window.renderTerrainLegend === 'function') {
          window.renderTerrainLegend(els.legendBody);
          legendRendered = true;
        }
        toggleDrawer(els.drawerLegend);
      });
      els.btnGod.addEventListener('click', () => toggleDrawer(els.drawerGod));
      els.btnStance.addEventListener('click', () => toggleDrawer(els.drawerStance));
      els.btnLogDrawer.addEventListener('click', () => toggleDrawer(els.drawerLog));
      document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', closeAllDrawers));

      els.btnRerollOne.addEventListener('click', () => k.emit('roster:rerollSelected'));
      els.btnToggle.addEventListener('click', () => k.emit('idle:togglePause'));
      els.btnSave.addEventListener('click', () => k.emit('save:request', { silent: false }));
      els.btnReset.addEventListener('click', () => {
        if (confirm('新しい大陸と4名の転生者を再生成しますか？')) k.emit('save:clear');
      });
      els.speedBtns.forEach(btn => {
        btn.addEventListener('click', () => k.emit('idle:setSpeed', { value: Number(btn.dataset.speed) }));
      });
      window.addEventListener('resize', updateCamera);

      // カーネルイベント購読
      k.on('world:generated', (w) => {
        worldCache = w;
        buildWorldDOM();
        updateCamera();
      });

      k.on('world:cellChanged', (w) => {
        worldCache = w;
        refreshAllTileStyles();
      });

      k.on('roster:updated', (r) => {
        rosterCache = r;
        renderRosterUI();
        refreshAllTileStyles();
        renderActors();
        updateCamera();
      });

      k.on('npc:updated', ({ npcs }) => {
        npcCache = npcs;
        renderActors();
      });

      k.on('nation:updated', (n) => {
        nationCache = n;
        els.year.textContent = `${n.year}年`;
        renderPowerBarAndDrawer();
        renderWorldEffects();
      });

      k.on('god:updated', ({ faith }) => {
        els.faithChip.textContent = `⚡神力 ${faith}`;
        els.miracleList.querySelectorAll('.miracle-btn').forEach(btn => {
          btn.disabled = faith < Number(btn.dataset.cost);
        });
      });

      k.on('god:vfx', (payload) => playGodVfx(payload));

      k.on('news:push', ({ text, type }) => {
        els.ticker.textContent = text;
        const div = document.createElement('div');
        div.className = `log-item ${type || 'normal'}`;
        div.textContent = `[${nationCache.year || 1}年] ${text}`;
        els.logList.prepend(div);
        while (els.logList.children.length > 80) els.logList.lastChild.remove();
      });

      k.on('idle:stateChanged', ({ speed, paused }) => {
        isPaused = paused;
        els.btnToggle.textContent = paused ? '▶' : '⏸';
        els.btnToggle.classList.toggle('primary', paused);
        els.speedBtns.forEach(btn => btn.classList.toggle('active', Number(btn.dataset.speed) === speed));
        renderActors();
      });

      k.on('ui:toast', ({ message }) => showToast(message));
    }
  });
})();

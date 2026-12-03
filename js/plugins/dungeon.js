(() => {
  'use strict';

  const { pick, randInt } = window.GAME_UTIL;
  const COLS = 9, ROWS = 7;

  kernel.register('dungeon', {
    init(k) {
      const panel = document.getElementById('dungeon-panel');
      const titleEl = document.getElementById('dg-title');
      const subEl = document.getElementById('dg-sub');
      const gridEl = document.getElementById('dg-grid');
      const statusEl = document.getElementById('dg-status');
      const barEl = document.getElementById('dg-bar');

      let active = null; // 現在の1フロア探索状態
      let closeTimer = null;

      function getDungeons() {
        const req = { category: 'dungeons' };
        k.emit('registry:get', req);
        return req.result || [];
      }

      // スタート(1,5) → ゴール(7,1) の1フロア迷路（必ず到達可能な1本道＋寄り道）を生成
      function buildFloor(def, hero) {
        const grid = Array.from({ length: ROWS }, () => Array(COLS).fill('wall'));
        const path = [];
        let cx = 1, cy = ROWS - 2; // (1,5) スタート
        const gx = COLS - 2, gy = 1; // (7,1) ゴール

        grid[cy][cx] = 'start';
        path.push({ x: cx, y: cy, event: null });

        // 曲がりくねりつつゴールへ向かうパスを掘る
        let guard = 0;
        while ((cx !== gx || cy !== gy) && guard++ < 60) {
          const moves = [];
          if (cx < gx) moves.push([1, 0], [1, 0]);
          if (cy > gy) moves.push([0, -1], [0, -1]);
          if (cx > 1 && Math.random() < 0.2) moves.push([-1, 0]);
          if (cy < ROWS - 2 && Math.random() < 0.2) moves.push([0, 1]);

          const [dx, dy] = pick(moves);
          const nx = cx + dx, ny = cy + dy;
          if (nx < 1 || ny < 1 || nx >= COLS - 1 || ny >= ROWS - 1) continue;
          if (grid[ny][nx] === 'wall') {
            cx = nx; cy = ny;
            grid[cy][cx] = (cx === gx && cy === gy) ? 'goal' : 'floor';
            path.push({ x: cx, y: cy, event: null });
          } else if (cx === gx || cy === gy) {
            // 直線詰め
            if (cx < gx) cx++;
            else if (cy > gy) cy--;
            if (grid[cy][cx] === 'wall') {
              grid[cy][cx] = (cx === gx && cy === gy) ? 'goal' : 'floor';
              path.push({ x: cx, y: cy, event: null });
            }
          }
        }
        // 念のためゴール保証
        if (path[path.length - 1].x !== gx || path[path.length - 1].y !== gy) {
          grid[gy][gx] = 'goal';
          path.push({ x: gx, y: gy, event: null });
        }

        // 道中に敵・宝箱・回復泉を配置
        const midIndices = [];
        for (let i = 1; i < path.length - 1; i++) midIndices.push(i);
        midIndices.sort(() => Math.random() - 0.5);

        const spots = midIndices.slice(0, Math.min(4, midIndices.length));
        if (spots[0] != null) path[spots[0]].event = 'enemy';
        if (spots[1] != null) path[spots[1]].event = 'chest';
        if (spots[2] != null) path[spots[2]].event = 'enemy';
        if (spots[3] != null) path[spots[3]].event = Math.random() < 0.5 ? 'spring' : 'trap';

        return {
          def,
          heroJobId: hero.jobId,
          heroPow: hero.power,
          grid,
          path,
          step: 0,
          bonusGold: 0,
          popText: '出発！',
          done: false
        };
      }

      function renderBoard() {
        if (!active) return;
        const { def, grid, path, step, heroJobId, popText } = active;
        titleEl.textContent = `🕳️ ${def.name}（1F）`;
        subEl.textContent = `スタート(S)からゴール(G)を目指せ！`;

        const cur = path[step];
        const visitedSet = new Set(path.slice(0, step + 1).map(p => `${p.x},${p.y}`));
        const eventMap = new Map(path.map((p, idx) => [`${p.x},${p.y}`, { ev: p.event, cleared: idx <= step }]));

        gridEl.innerHTML = '';
        for (let y = 0; y < ROWS; y++) {
          for (let x = 0; x < COLS; x++) {
            const cell = document.createElement('div');
            const t = grid[y][x];
            const key = `${x},${y}`;
            const isHero = cur.x === x && cur.y === y;
            cell.className = `dg-cell ${t}${visitedSet.has(key) && t === 'floor' ? ' visited' : ''}`;
            if (t === 'wall') cell.style.background = def.wallColor;
            else if (t === 'floor') cell.style.background = visitedSet.has(key) ? '#262b4d' : def.floorColor;

            if (isHero) {
              const cv = document.createElement('canvas');
              cv.width = cv.height = 12;
              const spr = window.SPRITES.getJobSprite(heroJobId, undefined, { ring: window.SPRITES.MK.ally, arrow: true });
              cv.getContext('2d').drawImage(spr, 0, 0);
              cell.appendChild(cv);
              if (popText) {
                const pop = document.createElement('span');
                pop.className = 'dg-pop';
                pop.textContent = popText;
                cell.appendChild(pop);
              }
            } else if (t === 'start') {
              cell.textContent = 'S';
            } else if (t === 'goal') {
              cell.textContent = 'G';
            } else {
              const em = eventMap.get(key);
              if (em && em.ev && !em.cleared) {
                cell.textContent = em.ev === 'enemy' ? '👾' : em.ev === 'chest' ? '🎁' : em.ev === 'spring' ? '💧' : '⚠️';
              }
            }
            gridEl.appendChild(cell);
          }
        }

        const pct = Math.round((step / Math.max(1, path.length - 1)) * 100);
        barEl.style.width = `${pct}%`;
      }

      function finishDungeon(success) {
        if (!active || active.done) return;
        active.done = true;
        if (success) {
          const totalGold = active.def.gold + active.bonusGold;
          statusEl.textContent = `🏁 ゴール到達！ 報酬 +${totalGold}G / 経験値 +${active.def.exp}`;
          active.popText = '🏁クリア!!';
          renderBoard();
          k.emit('dungeon:cleared', {
            dungeon: active.def,
            gold: totalGold,
            exp: active.def.exp,
            rareSource: active.def.rareSource
          });
        } else {
          statusEl.textContent = `💥 途中で撤退しました…`;
          active.popText = '💦撤退';
          renderBoard();
          k.emit('dungeon:failed', { dungeon: active.def });
        }

        clearTimeout(closeTimer);
        closeTimer = setTimeout(() => {
          panel.classList.add('hidden');
          active = null;
        }, 1900);
      }

      function advanceStep() {
        if (!active || active.done) return;
        active.step += 1;
        const node = active.path[active.step];
        if (!node) { finishDungeon(true); return; }

        if (active.step >= active.path.length - 1) {
          finishDungeon(true);
          return;
        }

        if (node.event === 'enemy') {
          const foePow = Math.round(28 * active.def.diff);
          if (active.heroPow * (0.85 + Math.random() * 0.4) >= foePow) {
            active.popText = '⚔️撃破!';
            active.bonusGold += 45;
            statusEl.textContent = '👾 番人モンスターを撃破！先へ進む！';
          } else {
            active.popText = '💥痛恨!';
            statusEl.textContent = '👾 強敵に苦戦しつつも強行突破！';
          }
        } else if (node.event === 'chest') {
          const g = randInt(70, 160);
          active.bonusGold += g;
          active.popText = `🎁+${g}G!`;
          statusEl.textContent = `🎁 宝箱を発見！ ${g}Gを手に入れた！`;
        } else if (node.event === 'spring') {
          active.popText = '💧回復!';
          statusEl.textContent = '💧 癒やしの泉で体力を回復した！';
        } else if (node.event === 'trap') {
          active.popText = '⚠️罠回避!';
          statusEl.textContent = '⚠️ 矢の罠を間一髪でかわした！';
        } else {
          active.popText = '';
          statusEl.textContent = '🚶 ゴールを目指して探索中…';
        }
        renderBoard();
      }

      document.getElementById('btn-dg-skip').onclick = () => finishDungeon(true);
      document.getElementById('btn-dg-close').onclick = () => {
        clearTimeout(closeTimer);
        panel.classList.add('hidden');
        if (active && !active.done) finishDungeon(true);
        else active = null;
      };

      // ダンジョン突入イベント
      k.on('dungeon:enter', ({ hero, landmark }) => {
        if (active) return;
        const list = getDungeons();
        if (!list.length) return;

        // ランドマーク種別に応じたダンジョン選定（拡張しやすい）
        let def = pick(list);
        if (landmark?.type === 'volcano') def = list.find(d => d.id === 'magma_cavern') || def;
        if (landmark?.type === 'meteor')  def = list.find(d => d.id === 'star_vault') || def;

        active = buildFloor(def, hero);
        statusEl.textContent = `🕳️ ${def.name}（1F）へ突入！`;
        panel.classList.remove('hidden');
        renderBoard();
      });

      k.on('kernel:tick', () => {
        if (active && !active.done) advanceStep();
      });

      k.on('opening:showTitle', () => {
        clearTimeout(closeTimer);
        panel.classList.add('hidden');
        active = null;
      });
    }
  });
})();

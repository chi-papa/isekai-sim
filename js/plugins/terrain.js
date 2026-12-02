(() => {
  'use strict';

  const DATA = window.GAME_DATA;
  const { pick } = window.GAME_UTIL;
  const COLS = 5;

  kernel.register('terrain', {
    init(k) {
      let currentId = DATA.terrains[0].id;
      let visitedIds = [];
      let trail = [];
      let targetId = null;

      const getTerrain = () => DATA.terrains.find(t => t.id === currentId) || DATA.terrains[0];
      const getIndex = id => Math.max(0, DATA.terrains.findIndex(t => t.id === id));

      // 5x4 グリッド上の隣接マス（上下左右＋斜め）を取得
      function getNeighbors(id) {
        const idx = getIndex(id);
        const cx = idx % COLS;
        const cy = Math.floor(idx / COLS);
        const list = [];
        for (let i = 0; i < DATA.terrains.length; i++) {
          if (i === idx) continue;
          const x = i % COLS;
          const y = Math.floor(i / COLS);
          if (Math.abs(x - cx) <= 1 && Math.abs(y - cy) <= 1) {
            list.push(DATA.terrains[i]);
          }
        }
        return list;
      }

      // 目的地に向かって1マス近づく
      function stepToward(fromId, toId) {
        const neighbors = getNeighbors(fromId);
        const toIdx = getIndex(toId);
        const tx = toIdx % COLS;
        const ty = Math.floor(toIdx / COLS);

        neighbors.sort((a, b) => {
          const ia = getIndex(a.id);
          const ib = getIndex(b.id);
          const da = Math.hypot((ia % COLS) - tx, Math.floor(ia / COLS) - ty);
          const db = Math.hypot((ib % COLS) - tx, Math.floor(ib / COLS) - ty);
          return da - db;
        });
        return neighbors[0] || pick(DATA.terrains);
      }

      function notify(moved = false, prevTerrain = null) {
        k.emit('terrain:updated', {
          terrain: getTerrain(),
          prevTerrain,
          visitedIds: [...visitedIds],
          trail: [...trail],
          targetId,
          moved
        });
      }

      k.on('character:born', ({ country }) => {
        const candidates = country && Array.isArray(country.startTerrains)
          ? DATA.terrains.filter(t => country.startTerrains.includes(t.id))
          : DATA.terrains;
        const initial = pick(candidates.length ? candidates : DATA.terrains);
        currentId = initial.id;
        visitedIds = [initial.id];
        trail = [initial.id];
        targetId = null;
        notify(false, null);
      });

      k.on('terrain:setTarget', ({ id }) => {
        const dest = DATA.terrains.find(t => t.id === id);
        if (!dest) return;
        if (dest.id === currentId) {
          targetId = null;
          notify(false, null);
          k.emit('ui:toast', { message: `すでに「${dest.name}」にいます` });
          return;
        }
        targetId = dest.id;
        notify(false, null);
        k.emit('ui:toast', { message: `目的地を「${dest.name}」に設定` });
      });

      k.on('life:aged', ({ age }) => {
        const stReq = {};
        k.emit('strategy:query', stReq);
        const baseRate = stReq.result ? (stReq.result.travelRate || 0.3) : 0.3;
        // 目的地指定中は移動率アップ
        const travelRate = targetId ? Math.min(0.85, baseRate + 0.4) : Math.min(0.75, baseRate + 0.15);

        // 1. 隣接マスへ移動
        if (age >= 4 && Math.random() < travelRate) {
          const prev = getTerrain();
          const next = targetId
            ? stepToward(currentId, targetId)
            : pick(getNeighbors(currentId));

          currentId = next.id;
          const isFirst = !visitedIds.includes(next.id);
          if (isFirst) visitedIds.push(next.id);

          trail.push(next.id);
          if (trail.length > 6) trail.shift();

          const arrivedTarget = targetId === next.id;
          if (arrivedTarget) targetId = null;

          notify(true, prev);

          if (arrivedTarget) {
            k.emit('log:push', {
              age,
              text: `【目的地到着】目指していた『${next.name}』に到達した！`,
              type: 'major'
            });
          } else {
            k.emit('log:push', {
              age,
              text: isFirst
                ? `【新天地発見】『${prev.name}』から『${next.name}』へ足を踏み入れた！（踏破 ${visitedIds.length}/${DATA.terrains.length}）`
                : `『${prev.name}』を離れ、『${next.name}』へと移動した。`,
              type: isFirst ? 'major' : 'normal'
            });
          }
          return;
        }

        // 2. 現在地の地形イベント発生（約25%）
        if (age >= 8 && Math.random() < 0.25) {
          const t = getTerrain();
          let suffix = '';
          if (t.moneyBonus) {
            k.emit('economy:addMoney', { amount: t.moneyBonus });
            suffix += ` (+${t.moneyBonus}G)`;
          }
          if (t.powerGain) {
            k.emit('combat:train', { amount: t.powerGain });
          }
          if (t.lifeDelta) {
            k.emit('life:modifyLifespan', { delta: t.lifeDelta });
          }
          k.emit('log:push', {
            age,
            text: `${t.eventText}${suffix}`,
            type: 'good'
          });
        }
      });

      k.on('terrain:query', (req) => {
        req.result = getTerrain();
      });

      k.on('save:collect', ({ data }) => {
        data.terrain = { currentId, visitedIds, trail, targetId };
      });

      k.on('save:restore', ({ data }) => {
        if (data.terrain && data.terrain.currentId) {
          currentId = data.terrain.currentId;
          visitedIds = Array.isArray(data.terrain.visitedIds) ? data.terrain.visitedIds : [currentId];
          trail = Array.isArray(data.terrain.trail) ? data.terrain.trail : [currentId];
          targetId = data.terrain.targetId || null;
        }
        notify(false, null);
      });
    }
  });
})();

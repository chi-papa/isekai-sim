(() => {
  'use strict';

  const DATA = window.GAME_DATA || {};
  const { pick } = window.GAME_UTIL || { pick: a => a[0] };
  const FALLBACK_TERRAINS = [
    { id: 'plain', name: '始まりの草原', desc: '穏やかな風吹く草原', incomeMod: 1.0, powerMod: 1.0, svg: '' }
  ];
  const getList = () => (Array.isArray(DATA.terrains) && DATA.terrains.length ? DATA.terrains : FALLBACK_TERRAINS);
  const COLS = 5;

  kernel.register('terrain', {
    init(k) {
      const list = getList();
      let currentId = list[0].id;
      let visitedIds = [currentId];
      let trail = [currentId];
      let targetId = null;

      const getTerrain = () => getList().find(t => t.id === currentId) || getList()[0];
      const getIndex = id => Math.max(0, getList().findIndex(t => t.id === id));

      function getNeighbors(id) {
        const terrains = getList();
        const idx = getIndex(id);
        const cx = idx % COLS;
        const cy = Math.floor(idx / COLS);
        const neighbors = [];
        for (let i = 0; i < terrains.length; i++) {
          if (i === idx) continue;
          const x = i % COLS;
          const y = Math.floor(i / COLS);
          if (Math.abs(x - cx) <= 1 && Math.abs(y - cy) <= 1) {
            neighbors.push(terrains[i]);
          }
        }
        return neighbors.length ? neighbors : terrains;
      }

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
        return neighbors[0] || pick(getList());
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
        const terrains = getList();
        const candidates = country && Array.isArray(country.startTerrains)
          ? terrains.filter(t => country.startTerrains.includes(t.id))
          : terrains;
        const initial = pick(candidates.length ? candidates : terrains);
        currentId = initial.id;
        visitedIds = [initial.id];
        trail = [initial.id];
        targetId = null;
        notify(false, null);
      });

      k.on('terrain:setTarget', ({ id }) => {
        const dest = getList().find(t => t.id === id);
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
        const terrains = getList();
        if (terrains.length <= 1) return;

        const stReq = {};
        k.emit('strategy:query', stReq);
        const baseRate = stReq.result ? (stReq.result.travelRate || 0.3) : 0.3;
        const travelRate = targetId ? Math.min(0.85, baseRate + 0.4) : Math.min(0.75, baseRate + 0.15);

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
                ? `【新天地発見】『${prev.name}』から『${next.name}』へ足を踏み入れた！（踏破 ${visitedIds.length}/${terrains.length}）`
                : `『${prev.name}』を離れ、『${next.name}』へと移動した。`,
              type: isFirst ? 'major' : 'normal'
            });
          }
          return;
        }

        if (age >= 8 && Math.random() < 0.25) {
          const t = getTerrain();
          if (!t.eventText) return;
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

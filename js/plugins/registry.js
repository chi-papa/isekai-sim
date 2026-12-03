(() => {
  'use strict';

  const DATA = window.GAME_DATA;

  /**
   * 拡張レジストリプラグイン
   * 後から別プラグインでチート・種族・役割・性別・性格・方針・ダンジョン・パーティイベントを追加可能。
   * 例: kernel.emit('registry:register', { category: 'cheats', item: { id:'...', name:'...', rarity:'UR', mods:{ pow:1.8 }, desc:'...' } })
   */
  kernel.register('registry', {
    init(k) {
      const store = {
        genders:       [...(DATA.genders || [])],
        races:         [...(DATA.races || [])],
        roles:         [...(DATA.roles || [])],
        personalities: [...(DATA.personalities || [])],
        orders:        [...(DATA.orders || [])],
        cheats:        [...(DATA.cheats || [])],
        dungeons:      [...(DATA.dungeons || [])],
        partyEvents:   [...(DATA.partyEvents || [])],
        weapons:       [...(DATA.weapons || [])],
        armors:        [...(DATA.armors || [])]
      };

      const getList = cat => (store[cat] ? store[cat] : []);
      const findItem = (cat, id) => getList(cat).find(x => x.id === id) || null;

      // 種族・役割・性別・性格・方針・チート能力のmodsを一括合算（バランス調整が一元化）
      function calcMods(spec) {
        const out = { pow: 1, def: 1, hp: 1, mp: 1, gold: 1, exp: 1, lifeAdd: 0, luck: 0 };
        const entries = [
          findItem('genders', spec.genderId),
          findItem('races', spec.raceId),
          findItem('roles', spec.roleId),
          findItem('personalities', spec.personality),
          findItem('orders', spec.order),
          findItem('cheats', spec.cheatId)
        ];
        for (const e of entries) {
          if (!e || !e.mods) continue;
          const m = e.mods;
          if (m.pow)     out.pow     *= m.pow;
          if (m.def)     out.def     *= m.def;
          if (m.hp)      out.hp      *= m.hp;
          if (m.mp)      out.mp      *= m.mp;
          if (m.gold)    out.gold    *= m.gold;
          if (m.exp)     out.exp     *= m.exp;
          if (m.lifeAdd) out.lifeAdd += m.lifeAdd;
          if (m.luck)    out.luck    += m.luck;
        }
        return out;
      }

      k.on('registry:register', ({ category, item }) => {
        if (!category || !item || !item.id) return;
        if (!store[category]) store[category] = [];
        const idx = store[category].findIndex(x => x.id === item.id);
        if (idx >= 0) store[category][idx] = item;
        else store[category].push(item);
        k.emit('registry:changed', { category, items: [...store[category]] });
      });

      k.on('registry:get', req => {
        req.result = [...getList(req.category)];
      });

      k.on('registry:find', req => {
        req.result = findItem(req.category, req.id);
      });

      k.on('registry:calcMods', req => {
        req.result = calcMods(req.spec || {});
      });
    }
  });
})();

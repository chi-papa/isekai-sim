(() => {
  'use strict';

  const DATA = window.GAME_DATA;
  const { pick, randInt, clamp } = window.GAME_UTIL;

  kernel.register('party', {
    init(k) {
      let members = []; // 最大3名の仲間
      let eventCooldown = 4;

      const stripEl = document.getElementById('ui-party-strip');

      function getCat(category) {
        const req = { category };
        k.emit('registry:get', req);
        return req.result || [];
      }

      function findCat(category, id) {
        const req = { category, id };
        k.emit('registry:find', req);
        return req.result;
      }

      // 性格＆性別による初期相性スコア算出
      function calcInitialAffinity(hero, mate) {
        const pObj = findCat('personalities', hero.personality);
        const compatMod = pObj?.compat?.[mate.personality] ?? 5;
        return clamp(48 + compatMod + randInt(-6, 10), 25, 72);
      }

      function relationLabel(m) {
        if (m.lover) return '💘恋仲';
        if (m.affinity >= 75) return '🤝親友';
        if (m.affinity <= 25) return '💢犬猿';
        return '🙂仲間';
      }

      function renderStrip() {
        if (!stripEl) return;
        if (!members.length) {
          stripEl.classList.add('hidden');
          stripEl.innerHTML = '';
          return;
        }
        stripEl.classList.remove('hidden');
        stripEl.innerHTML = '';

        for (const m of members) {
          const chip = document.createElement('div');
          chip.className = `pm-chip${m.lover ? ' lover' : ''}${m.affinity <= 25 ? ' angry' : ''}`;
          chip.innerHTML =
            `<canvas width="12" height="12"></canvas>` +
            `<span class="pm-name">${m.name.split('・')[0]}</span>` +
            `<span class="pm-rel">${relationLabel(m)}</span>` +
            (m.bubble ? `<span class="pm-bubble">${m.bubble}</span>` : '');

          const cv = chip.querySelector('canvas');
          const spr = window.SPRITES.getJobSprite(m.jobId, undefined, { ring: m.lover ? '#ff6b9d' : window.SPRITES.MK.ally });
          cv.getContext('2d').drawImage(spr, 0, 0);
          chip.onclick = () => k.emit('ui:openStatus');
          stripEl.appendChild(chip);
        }
      }

      function notify() {
        renderStrip();
        k.emit('party:updated', { members: [...members] });
      }

      // ギルド訪問時に仲間をスカウト
      k.on('party:guildVisit', ({ hero }) => {
        if (!hero || !hero.alive) return;
        if (members.length >= 3) return;
        if (Math.random() > 0.65) return;

        const jobs = ['warrior', 'mage', 'priest', 'thief', 'knight', 'magic_war'];
        const genders = getCat('genders');
        const persList = getCat('personalities');
        const races = getCat('races');

        const mate = {
          id: `pm_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          name: `${pick(DATA.names.first)}・${pick(DATA.names.last)}`,
          jobId: pick(jobs),
          genderId: pick(genders).id,
          personality: pick(persList).id,
          raceId: pick(races).id,
          power: Math.max(15, Math.round(hero.power * (0.65 + Math.random() * 0.35))),
          affinity: 50,
          lover: false,
          bubble: '👋よろしく！',
          bubbleTtl: 3
        };
        mate.affinity = calcInitialAffinity(hero, mate);
        members.push(mate);

        const pName = findCat('personalities', mate.personality)?.name || '';
        const jName = window.SPRITES.JOBS[mate.jobId]?.name || '';
        k.emit('fx:spawn', { type: 'heal', x: hero.x, y: hero.y, text: `🤝${mate.name.split('・')[0]}加入!`, color: '#55d6ff' });
        k.emit('news:push', {
          text: `🤝【ギルド加入】${jName}「${mate.name}」（${pName}・相性${mate.affinity}）がパーティに加わった！`,
          type: 'party'
        });
        notify();
      });

      // 定期的なパーティ内人間ドラマ（ケンカ・仲間割れ・恋仲・焚き火など）
      k.on('kernel:tick', () => {
        if (!members.length) return;

        // 吹き出し寿命管理
        let dirty = false;
        for (const m of members) {
          if (m.bubbleTtl > 0) {
            m.bubbleTtl--;
            if (m.bubbleTtl === 0) { m.bubble = ''; dirty = true; }
          }
        }
        if (dirty) renderStrip();

        if (--eventCooldown > 0) return;
        eventCooldown = randInt(5, 10);

        const sReq = {};
        k.emit('sim:query', sReq);
        const hero = sReq.result?.heroes?.[0];
        if (!hero || !hero.alive) return;

        const mate = pick(members);
        const allEvents = getCat('partyEvents');
        const candidates = allEvents.filter(ev => {
          if (ev.minAff != null && mate.affinity < ev.minAff) return false;
          if (ev.maxAff != null && mate.affinity > ev.maxAff) return false;
          if (ev.requireLover && !mate.lover) return false;
          if (ev.requireNotLover && mate.lover) return false;
          return true;
        });
        if (!candidates.length) return;

        const totalW = candidates.reduce((s, e) => s + (e.weight || 10), 0);
        let roll = Math.random() * totalW;
        let chosen = candidates[0];
        for (const ev of candidates) {
          roll -= (ev.weight || 10);
          if (roll <= 0) { chosen = ev; break; }
        }

        // 相性補正による好感度変化の増幅
        const pObj = findCat('personalities', hero.personality);
        const bias = pObj?.compat?.[mate.personality] ?? 0;
        let delta = chosen.affDelta || 0;
        if (delta > 0 && bias > 10) delta += 4;
        if (delta < 0 && bias < 0) delta -= 5;

        mate.affinity = clamp(mate.affinity + delta, 0, 100);
        mate.bubble = chosen.mateBubble || '';
        mate.bubbleTtl = 4;

        if (chosen.becomeLover) mate.lover = true;

        const logText = (chosen.log || '')
          .replaceAll('{hero}', hero.name.split('・')[0])
          .replaceAll('{mate}', mate.name.split('・')[0]);

        k.emit('party:effect', {
          heroBubble: chosen.heroBubble || '',
          hpHeal: chosen.hpHeal || 0,
          powBonus: chosen.powBonus || 0,
          goldBonus: chosen.goldBonus || 0,
          fxText: chosen.becomeLover ? '💘恋仲成立!!' : chosen.leaveParty ? '💔仲間割れ!' : chosen.mateBubble,
          fxColor: chosen.becomeLover ? '#ff6b9d' : delta < 0 ? '#ff4a5a' : '#55d6ff'
        });

        k.emit('news:push', { text: logText, type: 'party' });

        if (chosen.leaveParty) {
          members = members.filter(x => x.id !== mate.id);
        }
        notify();
      });

      // 戦闘・探索へのパーティ戦力ボーナス
      k.on('party:queryBonus', req => {
        let pow = 0, def = 0;
        for (const m of members) {
          const mult = m.lover ? 1.45 : m.affinity >= 70 ? 1.2 : m.affinity <= 25 ? 0.65 : 1.0;
          pow += Math.round(m.power * 0.35 * mult);
          def += Math.round(m.power * 0.18 * mult);
        }
        req.result = { pow, def, count: members.length, members: [...members] };
      });

      k.on('party:reset', () => {
        members = [];
        notify();
      });

      k.on('save:collect', ({ data }) => { data.party = { members }; });
      k.on('save:restore', ({ data }) => {
        members = Array.isArray(data.party?.members) ? data.party.members : [];
        notify();
      });
    }
  });
})();

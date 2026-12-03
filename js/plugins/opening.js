(() => {
  'use strict';

  const DATA = window.GAME_DATA;
  const { pick, randInt } = window.GAME_UTIL;

  kernel.register('opening', {
    init(k) {
      const $ = id => document.getElementById(id);
      const overlay = $('screen-opening');
      const viewTitle = $('view-title');
      const viewCreate = $('view-create');
      const viewGacha = $('view-gacha');

      let draft = {
        name: '',
        genderId: 'male',
        raceId: 'human',
        roleId: 'vanguard',
        personality: 'hot',
        order: 'town'
      };
      let rolled = null;
      let gachaCount = 0;
      let nextGenMode = false;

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

      function randomName() {
        return `${pick(DATA.names.first)}・${pick(DATA.names.last)}`;
      }

      function showView(target) {
        overlay.classList.remove('hidden');
        [viewTitle, viewCreate, viewGacha].forEach(v => v.classList.add('hidden'));
        target.classList.remove('hidden');
      }

      // タイトル画面のドット絵行進ショーケース
      function renderShowcase() {
        const wrap = $('op-showcase');
        wrap.innerHTML = '';
        ['hero', 'archmage', 'paladin', 'thief_king', 'dragon_king'].forEach(jid => {
          const cv = document.createElement('canvas');
          cv.width = cv.height = 12;
          const spr = window.SPRITES.getJobSprite(jid, undefined, { ring: window.SPRITES.MK.ally });
          cv.getContext('2d').drawImage(spr, 0, 0);
          wrap.appendChild(cv);
        });
      }

      function renderChipGroup(containerId, category, currentVal, onPick) {
        const el = $(containerId);
        el.innerHTML = '';
        for (const item of getCat(category)) {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = `op-chip${item.id === currentVal ? ' selected' : ''}`;
          b.textContent = item.icon ? `${item.icon} ${item.name}` : item.name;
          b.onclick = () => onPick(item.id);
          el.appendChild(b);
        }
      }

      function renderCreateForm() {
        $('op-step-label').textContent = nextGenMode
          ? '次世代転生 — プロフィール設定（魂の継承あり）'
          : 'STEP 1 / 2 — 転生者のプロフィール';
        $('op-name-input').value = draft.name;

        renderChipGroup('op-gender-list', 'genders', draft.genderId, id => { draft.genderId = id; renderCreateForm(); });
        renderChipGroup('op-race-list', 'races', draft.raceId, id => { draft.raceId = id; renderCreateForm(); });
        renderChipGroup('op-role-list', 'roles', draft.roleId, id => { draft.roleId = id; renderCreateForm(); });
        renderChipGroup('op-pers-list', 'personalities', draft.personality, id => { draft.personality = id; renderCreateForm(); });
        renderChipGroup('op-order-list', 'orders', draft.order, id => { draft.order = id; renderCreateForm(); });

        const role = findCat('roles', draft.roleId) || getCat('roles')[0];
        const jobId = role ? role.jobId : 'warrior_app';
        const cv = $('op-preview-cv');
        const ctx = cv.getContext('2d');
        ctx.clearRect(0, 0, 12, 12);
        ctx.drawImage(window.SPRITES.getJobSprite(jobId, undefined, { ring: window.SPRITES.MK.ally, arrow: true }), 0, 0);

        const modReq = { spec: draft };
        k.emit('registry:calcMods', modReq);
        const m = modReq.result;
        const pct = v => `${v >= 1 ? '+' : ''}${Math.round((v - 1) * 100)}%`;
        $('op-mod-preview').textContent =
          `補正: 攻撃${pct(m.pow)} / 防御${pct(m.def)} / HP${pct(m.hp)} / MP${pct(m.mp)} / 金運${pct(m.gold)} / 寿命${m.lifeAdd >= 0 ? '+' : ''}${m.lifeAdd}年`;
      }

      // 能力＆チートガチャ（やり直し可能）
      function rollGacha() {
        gachaCount += 1;
        const cheats = getCat('cheats');
        const r = Math.random();
        const rarity = r < 0.10 ? 'UR' : r < 0.30 ? 'SR' : r < 0.65 ? 'R' : 'N';
        const pool = cheats.filter(c => c.rarity === rarity);
        const cheat = pick(pool.length ? pool : cheats);

        const race = findCat('races', draft.raceId) || getCat('races')[0];
        const role = findCat('roles', draft.roleId) || getCat('roles')[0];
        const jobId = role ? role.jobId : 'warrior_app';
        const jm = DATA.jobMeta[jobId] || { pow: 12, def: 6, hp: 45, mp: 10 };

        const modReq = { spec: { ...draft, cheatId: cheat.id } };
        k.emit('registry:calcMods', modReq);
        const m = modReq.result;

        const baseRoll = {
          bonusPow: randInt(0, 6),
          bonusDef: randInt(0, 4),
          bonusHp:  randInt(0, 15),
          bonusMp:  randInt(0, 10),
          lifespan: Math.max(48, randInt(race.lifespan[0], race.lifespan[1]) + m.lifeAdd)
        };

        rolled = {
          cheatId: cheat.id,
          cheat,
          jobId,
          ...baseRoll,
          previewPow: Math.round((jm.pow + 3 + baseRoll.bonusPow) * m.pow),
          previewDef: Math.round((jm.def + 2 + baseRoll.bonusDef) * m.def),
          previewHp:  Math.round((jm.hp + 8 + baseRoll.bonusHp) * m.hp),
          previewMp:  Math.round((jm.mp + 4 + baseRoll.bonusMp) * m.mp),
          previewLuck: Math.round(10 + m.luck + randInt(0, 10))
        };

        renderGachaCard();
      }

      function renderGachaCard() {
        if (!rolled) return;
        const card = $('op-gacha-card');
        card.classList.remove('flash');
        void card.offsetWidth;
        card.classList.add('flash');

        const cv = $('op-gacha-cv');
        const ctx = cv.getContext('2d');
        ctx.clearRect(0, 0, 12, 12);
        ctx.drawImage(window.SPRITES.getJobSprite(rolled.jobId, undefined, { ring: window.SPRITES.MK.ally, arrow: true }), 0, 0);

        const g = findCat('genders', draft.genderId);
        const rc = findCat('races', draft.raceId);
        const p = findCat('personalities', draft.personality);
        $('op-gacha-name').textContent = draft.name;
        $('op-gacha-tags').textContent = `${g?.name || ''} ／ ${rc?.name || ''} ／ ${p?.name || ''} ／ ${window.SPRITES.JOBS[rolled.jobId]?.name || ''}`;
        $('op-gacha-count').textContent = `${gachaCount}回目`;

        const c = rolled.cheat;
        $('op-cheat-rarity').textContent = `[${c.rarity}]`;
        $('op-cheat-rarity').className = `rare-${c.rarity}`;
        $('op-cheat-name').textContent = c.name;
        $('op-cheat-desc').textContent = c.desc || '';

        $('op-gacha-stats').innerHTML =
          `<div class="gs-cell"><span>攻撃力</span><b>⚔️${rolled.previewPow}</b></div>` +
          `<div class="gs-cell"><span>防御力</span><b>🛡️${rolled.previewDef}</b></div>` +
          `<div class="gs-cell"><span>HP</span><b>💚${rolled.previewHp}</b></div>` +
          `<div class="gs-cell"><span>MP</span><b>💧${rolled.previewMp}</b></div>` +
          `<div class="gs-cell"><span>幸運</span><b>🍀${rolled.previewLuck}</b></div>` +
          `<div class="gs-cell"><span>推定寿命</span><b>⏳${rolled.lifespan}歳</b></div>`;
      }

      // ボタン動作
      $('btn-op-continue').onclick = () => {
        overlay.classList.add('hidden');
        k.emit('load:request');
      };

      $('btn-op-new').onclick = () => {
        nextGenMode = false;
        draft.name = randomName();
        renderCreateForm();
        showView(viewCreate);
      };

      $('btn-op-randname').onclick = () => {
        draft.name = randomName();
        $('op-name-input').value = draft.name;
      };

      $('op-name-input').oninput = e => {
        draft.name = e.target.value;
      };

      $('btn-op-back-title').onclick = () => {
        if (nextGenMode) return;
        showView(viewTitle);
      };

      $('btn-op-to-gacha').onclick = () => {
        const trimmed = ($('op-name-input').value || '').trim();
        draft.name = trimmed || randomName();
        gachaCount = 0;
        rollGacha();
        showView(viewGacha);
      };

      $('btn-op-reroll').onclick = () => {
        rollGacha();
        k.emit('sfx:play', { id: 'gacha' });
      };

      $('btn-op-back-create').onclick = () => {
        renderCreateForm();
        showView(viewCreate);
      };

      $('btn-op-confirm').onclick = () => {
        overlay.classList.add('hidden');
        k.emit('opening:confirm', {
          profile: { ...draft },
          rolled: { ...rolled },
          isNextGen: nextGenMode
        });
      };

      // イベント購読
      k.on('opening:showTitle', ({ hasSave }) => {
        k.stop();
        nextGenMode = false;
        renderShowcase();
        $('btn-op-continue').classList.toggle('hidden', !hasSave);
        showView(viewTitle);
      });

      k.on('opening:showNextGen', () => {
        k.stop();
        nextGenMode = true;
        draft.name = randomName();
        renderCreateForm();
        $('btn-op-back-title').classList.add('hidden');
        showView(viewCreate);
      });
    }
  });
})();

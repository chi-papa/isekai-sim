(() => {
  'use strict';

  const DATA = window.GAME_DATA;

  kernel.register('ui', {
    init(k) {
      const $ = id => document.getElementById(id);
      const els = {
        gen: $('ui-gen'),
        date: $('ui-date'),
        chapter: $('ui-chapter'),
        powerBar: $('ui-power-bar'),
        rosterBar: $('ui-roster-bar'),
        ticker: $('ui-ticker'),
        focusCard: $('ui-focus-card'),
        rolePill: $('ui-role-pill'),
        name: $('ui-name'),
        age: $('ui-age'),
        job: $('ui-job'),
        rankTag: $('ui-rank-tag'),
        nation: $('ui-nation'),
        hpFill: $('ui-hp-fill'),
        mpFill: $('ui-mp-fill'),
        lv: $('ui-lv'),
        pow: $('ui-pow'),
        def: $('ui-def'),
        gold: $('ui-gold'),
        lifeFill: $('ui-life-fill'),
        orderList: $('ui-order-list'),
        statusBody: $('ui-status-body'),
        powerBody: $('ui-power-body'),
        storyBody: $('ui-story-body'),
        seedVal: $('ui-seed-val'),
        inputSeed: $('input-seed'),
        logList: $('ui-log-list'),
        modalReinc: $('modal-reincarnate'),
        legacySummary: $('ui-legacy-summary'),
        toast: $('ui-toast'),
        drawers: [...document.querySelectorAll('.drawer')],
        spdBtns: [...document.querySelectorAll('.spd-btn')]
      };

      let simCache = null;
      let worldCache = null;
      let lawLogCache = [];
      let partyCache = [];
      let paused = false;
      let speed = 1;
      let toastTimer = null;

      const nationById = id => DATA.nations.find(n => n.id === id);
      const jobName = id => window.SPRITES?.JOBS?.[id]?.name ?? id;
      const jobRank = id => window.SPRITES?.JOBS?.[id]?.rank ?? 0;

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

      function showToast(msg) {
        els.toast.textContent = msg;
        els.toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => els.toast.classList.remove('show'), 1800);
      }

      function closeDrawers() {
        els.drawers.forEach(d => d.classList.remove('open'));
      }

      function toggleDrawer(id) {
        const target = $(id);
        if (!target) return;
        const willOpen = !target.classList.contains('open');
        closeDrawers();
        if (willOpen) target.classList.add('open');
      }

      function buildMenus() {
        els.orderList.innerHTML = '';
        for (const o of getCat('orders')) {
          const b = document.createElement('button');
          b.className = 'choice-btn order-btn';
          b.dataset.id = o.id;
          b.innerHTML = `${o.name}<small>${o.desc}</small>`;
          b.onclick = () => { k.emit('sim:setOrder', { orderId: o.id }); closeDrawers(); };
          els.orderList.appendChild(b);
        }
      }

      function renderPowerBar() {
        if (!worldCache) return;
        const { areas, totalOwned } = worldCache.computeNationAreas();
        const sorted = [...DATA.nations].sort((a, b) => (areas[b.id] || 0) - (areas[a.id] || 0));
        els.powerBar.innerHTML = sorted.map(n =>
          `<div class="power-seg" style="width:${((areas[n.id] || 0) / totalOwned) * 100}%;background:${n.color}"></div>`
        ).join('');

        if ($('drawer-power').classList.contains('open')) renderPowerDrawer(areas, totalOwned);
      }

      function renderPowerDrawer(areas, totalOwned) {
        const relKey = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);
        const sorted = [...DATA.nations].sort((a, b) => (areas[b.id] || 0) - (areas[a.id] || 0));
        const heroes = simCache?.heroes || [];

        const nationCards = sorted.map(n => {
          const pct = Math.round(((areas[n.id] || 0) / totalOwned) * 100);
          const members = heroes.filter(h => h.alive && h.nationId === n.id);
          const wars = DATA.nations.filter(o => o.id !== n.id && worldCache.relations[relKey(n.id, o.id)] === "war").map(o => o.short);
          const allies = DATA.nations.filter(o => o.id !== n.id && worldCache.relations[relKey(n.id, o.id)] === "ally").map(o => o.short);
          return `<div class="card-box" style="border-left:4px solid ${n.color}">
            <div><b>${n.name}</b>（${n.religion}） — 領土 <b>${pct}%</b></div>
            <div style="font-size:10.5px;color:var(--sub)">
              所属: ${members.length ? members.map(m => `${m.isMain ? "★" : "⚡"}${m.name.split("・")[0]}(⚔️${m.power})`).join(" / ") : "なし"}<br>
              ⚔️戦争: ${wars.length ? wars.join("・") : "なし"} ／ 🤝同盟: ${allies.length ? allies.join("・") : "なし"}
            </div>
          </div>`;
        }).join('');

        const lawHtml = lawLogCache.length
          ? lawLogCache.slice(0, 4).map(t => `<div style="font-size:10.5px;color:var(--sub)">• ${t}</div>`).join('')
          : `<div style="font-size:10.5px;color:var(--sub)">まだ大規模な天変地異は起きていません</div>`;

        els.powerBody.innerHTML = nationCards + `<div class="card-box"><b>🌌 最近の神の法則（ランダム世界現象）</b>${lawHtml}</div>`;
      }

      function renderRosterAndFocus() {
        if (!simCache) return;
        const { year, month, chapter, heroes, focusIdx, legacy } = simCache;

        els.gen.textContent = `第${legacy.generation}代`;
        els.date.textContent = `${year}年 ${DATA.SEASONS[Math.floor(month / 3)]}`;
        els.chapter.textContent = `第${chapter}章`;

        els.rosterBar.innerHTML = '';
        heroes.forEach((h, i) => {
          const btn = document.createElement('button');
          btn.className = `roster-tab${h.isMain ? ' is-main' : ''}${i === focusIdx ? ' selected' : ''}${!h.alive ? ' dead' : ''}`;
          const nat = nationById(h.nationId);
          btn.innerHTML =
            `<canvas class="tab-cv" width="12" height="12"></canvas>` +
            `<div class="tab-info">` +
            `<div class="tab-name"><span class="ndot" style="background:${nat ? nat.color : '#888'}"></span>${h.isMain ? '★' : 'R' + i} ${h.name.split('・')[0]}</div>` +
            `<div class="tab-act">${h.act} Lv${h.lv}</div>` +
            `</div>`;
          const tcv = btn.querySelector('canvas');
          const spr = window.SPRITES.getJobSprite(h.jobId, undefined, { ring: h.isMain ? window.SPRITES.MK.ally : window.SPRITES.MK.rival });
          tcv.getContext('2d').drawImage(spr, 0, 0);
          btn.onclick = () => k.emit('sim:focus', { index: i });
          els.rosterBar.appendChild(btn);
        });

        const sel = heroes[focusIdx];
        if (!sel) return;
        const r = jobRank(sel.jobId);
        const nat = nationById(sel.nationId);
        els.rolePill.textContent = sel.isMain ? "★主役" : `⚡ライバル${sel.slot}`;
        els.rolePill.className = `role-pill${sel.isMain ? "" : " rival"}`;
        els.name.textContent = sel.name;
        els.age.textContent = sel.alive ? `${sel.age}/${sel.lifespan}歳` : `${sel.age}歳(没)`;
        els.job.textContent = jobName(sel.jobId);
        els.rankTag.textContent = window.SPRITES.RANK_NAMES[r];
        els.rankTag.className = `rank-pill r${r}`;
        els.nation.textContent = nat ? nat.short : "無所属";
        els.hpFill.style.width = `${Math.round((sel.hp / Math.max(1, sel.maxHp)) * 100)}%`;
        els.mpFill.style.width = `${Math.round((sel.mp / Math.max(1, sel.maxMp)) * 100)}%`;
        els.lv.textContent = `Lv.${sel.lv}`;
        els.pow.textContent = `⚔️${sel.power}`;
        els.def.textContent = `🛡️${sel.def}`;
        els.gold.textContent = `💰${sel.money.toLocaleString()}G`;
        els.lifeFill.style.width = `${Math.min(100, Math.round((sel.age / Math.max(1, sel.lifespan)) * 100))}%`;

        els.orderList.querySelectorAll('.order-btn').forEach(b => {
          b.classList.toggle('active', b.dataset.id === heroes[0].order);
        });

        if ($('drawer-status').classList.contains('open')) renderStatusDrawer();
        if ($('drawer-story').classList.contains('open')) renderStoryDrawer();
      }

      function renderStatusDrawer() {
        if (!simCache) return;
        const h = simCache.heroes[simCache.focusIdx];
        if (!h) return;

        const gender = findCat('genders', h.genderId);
        const race   = findCat('races', h.raceId);
        const role   = findCat('roles', h.roleId);
        const pers   = findCat('personalities', h.personality);
        const cheat  = findCat('cheats', h.cheatId);
        const nat    = nationById(h.nationId);
        const jm     = DATA.jobMeta[h.jobId] || { next: [], reqLv: 99 };
        const nextText = jm.next.length ? `${jm.next.map(jobName).join(" / ")}（Lv.${jm.reqLv}〜）` : "最終職（王位到達）";

        const hpPct   = Math.round((h.hp / Math.max(1, h.maxHp)) * 100);
        const mpPct   = Math.round((h.mp / Math.max(1, h.maxMp)) * 100);
        const lifePct = Math.min(100, Math.round((h.age / Math.max(1, h.lifespan)) * 100));

        const wHtml = h.weapon
          ? `<span class="rare-${h.weapon.rarity}">[${h.weapon.rarity}] ${h.weapon.icon}${h.weapon.name} (+${h.weapon.pow})</span>`
          : `<span style="color:var(--sub)">素手</span>`;
        const aHtml = h.armor
          ? `<span class="rare-${h.armor.rarity}">[${h.armor.rarity}] ${h.armor.icon}${h.armor.name} (防+${h.armor.def} / HP+${h.armor.hp})</span>`
          : `<span style="color:var(--sub)">旅人の服</span>`;

        const skillsHtml = h.skills.length
          ? h.skills.map(s => `<span class="skill-pill">⚔️${s}</span>`).join('')
          : `<span style="color:var(--sub);font-size:10.5px">未習得</span>`;
        const spellsHtml = h.spells.length
          ? h.spells.map(s => `<span class="magic-pill">✨${s}</span>`).join('')
          : `<span style="color:var(--sub);font-size:10.5px">未習得</span>`;

        // パーティ情報（主役選択時に表示）
        let partyHtml = '';
        if (h.isMain) {
          if (partyCache.length) {
            const rows = partyCache.map(m => {
              const mp = findCat('personalities', m.personality);
              const rel = m.lover ? '💘恋仲' : m.affinity >= 75 ? '🤝親友' : m.affinity <= 25 ? '💢犬猿' : '🙂仲間';
              return `<div style="margin-top:5px">` +
                `<div><b>${m.name}</b>（${jobName(m.jobId)}・${mp?.name || ''}） <span style="float:right">${rel}</span></div>` +
                `<div class="gauge-row"><span>相性</span><div class="gauge-track"><div class="gauge-fill aff" style="width:${m.affinity}%"></div></div><span>${m.affinity}/100</span></div>` +
              `</div>`;
            }).join('');
            partyHtml = `<div class="card-box"><b>🤝 パーティメンバー（${partyCache.length}/3）</b>${rows}</div>`;
          } else {
            partyHtml = `<div class="card-box"><b>🤝 パーティメンバー</b><div style="font-size:10.5px;color:var(--sub)">まだソロ活動中（ギルドに立ち寄ると仲間が増えます）</div></div>`;
          }
        }

        els.statusBody.innerHTML =
          `<div class="card-box stat-hero">` +
            `<canvas id="st-cv" width="12" height="12"></canvas>` +
            `<div style="flex:1;min-width:0">` +
              `<div><b>${h.name}</b>（${h.isMain ? "★主役" : "⚡ライバル"}）</div>` +
              `<div style="font-size:10.5px;color:var(--sub)">${gender?.icon || ''}${gender?.name || ''} ／ ${race?.name || ''} ／ ${pers?.name || ''} ／ ${role?.name || ''}</div>` +
              `<div style="font-size:10.5px;color:var(--gold)">${jobName(h.jobId)}（${window.SPRITES.RANK_NAMES[jobRank(h.jobId)]}） ／ ギルド <b>${h.guildRank}</b></div>` +
              `<div class="gauge-row"><span style="width:24px">HP</span><div class="gauge-track"><div class="gauge-fill hp" style="width:${hpPct}%"></div></div><span>${h.hp}/${h.maxHp}</span></div>` +
              `<div class="gauge-row"><span style="width:24px">MP</span><div class="gauge-track"><div class="gauge-fill mp" style="width:${mpPct}%"></div></div><span>${h.mp}/${h.maxMp}</span></div>` +
              `<div class="gauge-row"><span

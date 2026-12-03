(() => {
  'use strict';

  const DATA = window.GAME_DATA || {};

  kernel.register('ui', {
    init(k) {
      const $ = id => document.getElementById(id);
      const setText = (el, txt) => { if (el) el.textContent = txt; };
      const setWidth = (el, pct) => { if (el) el.style.width = `${pct}%`; };
      const onClick = (idOrEl, fn) => {
        const el = typeof idOrEl === 'string' ? $(idOrEl) : idOrEl;
        if (el) el.addEventListener('click', fn);
      };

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
      let paused = false;
      let speed = 1;
      let toastTimer = null;

      const nationById = id => (DATA.nations || []).find(n => n.id === id);
      const jobName = id => window.SPRITES?.JOBS?.[id]?.name ?? id;
      const jobRank = id => window.SPRITES?.JOBS?.[id]?.rank ?? 0;

      // キャッシュ未到着時に直接問い合わせるフォールバック
      function ensureSim() {
        if (!simCache) {
          const req = {};
          k.emit('sim:query', req);
          if (req.result) simCache = req.result;
        }
        return simCache;
      }

      function ensureWorld() {
        if (!worldCache) {
          const req = {};
          k.emit('world:query', req);
          if (req.result) worldCache = req.result;
        }
        return worldCache;
      }

      function showToast(msg) {
        if (!els.toast) return;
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
        if (!target) {
          showToast(`画面パーツ(${id})が見つかりません`);
          return false;
        }
        const willOpen = !target.classList.contains('open');
        closeDrawers();
        if (willOpen) target.classList.add('open');
        return willOpen;
      }

      function buildMenus() {
        if (!els.orderList || !Array.isArray(DATA.orders)) return;
        els.orderList.innerHTML = '';
        for (const o of DATA.orders) {
          const b = document.createElement('button');
          b.className = 'choice-btn order-btn';
          b.dataset.id = o.id;
          b.innerHTML = `${o.name}<small>${o.desc}</small>`;
          b.addEventListener('click', () => {
            k.emit('sim:setOrder', { orderId: o.id });
            closeDrawers();
          });
          els.orderList.appendChild(b);
        }
      }

      function renderPowerBar() {
        const w = ensureWorld();
        if (!w || !els.powerBar) return;
        const { areas, totalOwned } = w.computeNationAreas();
        const sorted = [...(DATA.nations || [])].sort((a, b) => (areas[b.id] || 0) - (areas[a.id] || 0));
        els.powerBar.innerHTML = sorted.map(n =>
          `<div class="power-seg" style="width:${((areas[n.id] || 0) / totalOwned) * 100}%;background:${n.color}"></div>`
        ).join('');

        if ($('drawer-power')?.classList.contains('open')) renderPowerDrawer(areas, totalOwned);
      }

      function renderPowerDrawer(areas, totalOwned) {
        const w = ensureWorld();
        const s = ensureSim();
        if (!w || !els.powerBody) return;
        const relKey = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);
        const sorted = [...(DATA.nations || [])].sort((a, b) => (areas[b.id] || 0) - (areas[a.id] || 0));
        const heroes = s?.heroes || [];

        const nationCards = sorted.map(n => {
          const pct = Math.round(((areas[n.id] || 0) / totalOwned) * 100);
          const members = heroes.filter(h => h.alive && h.nationId === n.id);
          const wars = (DATA.nations || []).filter(o => o.id !== n.id && w.relations[relKey(n.id, o.id)] === "war").map(o => o.short);
          const allies = (DATA.nations || []).filter(o => o.id !== n.id && w.relations[relKey(n.id, o.id)] === "ally").map(o => o.short);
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
        const s = ensureSim();
        if (!s || !Array.isArray(s.heroes)) return;
        const { year, month, chapter, heroes, focusIdx, legacy } = s;

        setText(els.gen, `第${legacy?.generation || 1}代`);
        setText(els.date, `${year}年 ${(DATA.SEASONS || ["春","夏","秋","冬"])[Math.floor(month / 3)]}`);
        setText(els.chapter, `第${chapter}章`);

        if (els.rosterBar) {
          els.rosterBar.innerHTML = '';
          heroes.forEach((h, i) => {
            const btn = document.createElement('button');
            btn.className = `roster-tab${h.isMain ? ' is-main' : ''}${i === focusIdx ? ' selected' : ''}${!h.alive ? ' dead' : ''}`;
            const nat = nationById(h.nationId);
            btn.innerHTML =
              `<canvas class="tab-cv" width="12" height="12"></canvas>` +
              `<div class="tab-info">` +
              `<div class="tab-name"><span class="ndot" style="background:${nat ? nat.color : '#888'}"></span>${h.isMain ? '★' : 'R' + i} ${h.name.split('・')[0]}</div>` +
              `<div class="tab-act">${h.act || ''} Lv${h.lv}</div>` +
              `</div>`;
            const tcv = btn.querySelector('canvas');
            if (window.SPRITES && tcv) {
              const spr = window.SPRITES.getJobSprite(h.jobId, undefined, { ring: h.isMain ? window.SPRITES.MK.ally : window.SPRITES.MK.rival });
              tcv.getContext('2d').drawImage(spr, 0, 0);
            }
            btn.addEventListener('click', () => k.emit('sim:focus', { index: i }));
            els.rosterBar.appendChild(btn);
          });
        }

        const sel = heroes[focusIdx];
        if (!sel) return;
        const r = jobRank(sel.jobId);
        const nat = nationById(sel.nationId);
        if (els.rolePill) {
          els.rolePill.textContent = sel.isMain ? "★主役" : `⚡ライバル${sel.slot}`;
          els.rolePill.className = `role-pill${sel.isMain ? "" : " rival"}`;
        }
        setText(els.name, sel.name);
        setText(els.age, sel.alive ? `${sel.age}/${sel.lifespan}歳` : `${sel.age}歳(没)`);
        setText(els.job, jobName(sel.jobId));
        if (els.rankTag) {
          els.rankTag.textContent = window.SPRITES?.RANK_NAMES?.[r] || '';
          els.rankTag.className = `rank-pill r${r}`;
        }
        setText(els.nation, nat ? nat.short : "無所属");
        setWidth(els.hpFill, Math.round(((sel.hp || 1) / Math.max(1, sel.maxHp || 1)) * 100));
        setWidth(els.mpFill, Math.round(((sel.mp || 0) / Math.max(1, sel.maxMp || 1)) * 100));
        setText(els.lv, `Lv.${sel.lv}`);
        setText(els.pow, `⚔️${sel.power}`);
        setText(els.def, `🛡️${sel.def ?? 0}`);
        setText(els.gold, `💰${(sel.money || 0).toLocaleString()}G`);
        setWidth(els.lifeFill, Math.min(100, Math.round((sel.age / Math.max(1, sel.lifespan)) * 100)));

        if (els.orderList && heroes[0]) {
          els.orderList.querySelectorAll('.order-btn').forEach(b => {
            b.classList.toggle('active', b.dataset.id === heroes[0].order);
          });
        }

        if ($('drawer-status')?.classList.contains('open')) renderStatusDrawer();
        if ($('drawer-story')?.classList.contains('open')) renderStoryDrawer();
      }

      function renderStatusDrawer() {
        const s = ensureSim();
        if (!els.statusBody) return;
        const h = s?.heroes?.[s.focusIdx];
        if (!h) {
          els.statusBody.innerHTML = `<div class="card-box">キャラクターデータを読み込み中です…</div>`;
          return;
        }
        const race = (DATA.races || []).find(r => r.id === h.raceId);
        const cheat = (DATA.cheats || []).find(c => c.id === h.cheatId);
        const nat = nationById(h.nationId);
        const pLabel = DATA.personalityNames?.[h.personality] || "-";
        const jm = DATA.jobMeta?.[h.jobId] || { next: [], reqLv: 99 };
        const nextText = jm.next?.length ? `${jm.next.map(jobName).join(" / ")}（Lv.${jm.reqLv}〜）` : "最終職（王位到達）";

        const hp = h.hp ?? 1, maxHp = Math.max(1, h.maxHp ?? 1);
        const mp = h.mp ?? 0, maxMp = Math.max(1, h.maxMp ?? 1);
        const hpPct = Math.round((hp / maxHp) * 100);
        const mpPct = Math.round((mp / maxMp) * 100);
        const lifePct = Math.min(100, Math.round((h.age / Math.max(1, h.lifespan)) * 100));

        const wHtml = h.weapon
          ? `<span class="rare-${h.weapon.rarity || 'N'}">[${h.weapon.rarity || 'N'}] ${h.weapon.icon}${h.weapon.name} (+${h.weapon.pow})</span>`
          : `<span style="color:var(--sub)">素手</span>`;
        const aHtml = h.armor
          ? `<span class="rare-${h.armor.rarity || 'N'}">[${h.armor.rarity || 'N'}] ${h.armor.icon}${h.armor.name} (防+${h.armor.def} / HP+${h.armor.hp})</span>`
          : `<span style="color:var(--sub)">旅人の服</span>`;

        const skills = Array.isArray(h.skills) ? h.skills : [];
        const spells = Array.isArray(h.spells) ? h.spells : [];
        const skillsHtml = skills.length
          ? skills.map(x => `<span class="skill-pill">⚔️${x}</span>`).join('')
          : `<span style="color:var(--sub);font-size:10.5px">未習得</span>`;
        const spellsHtml = spells.length
          ? spells.map(x => `<span class="magic-pill">✨${x}</span>`).join('')
          : `<span style="color:var(--sub);font-size:10.5px">未習得</span>`;

        els.statusBody.innerHTML =
          `<div class="card-box stat-hero">` +
            `<canvas id="st-cv" width="12" height="12"></canvas>` +
            `<div style="flex:1;min-width:0">` +
              `<div><b>${h.name}</b>（${h.isMain ? "★主役" : "⚡ライバル"}・${pLabel}）</div>` +
              `<div style="font-size:10.5px;color:var(--sub)">${race?.name || '-'} ／ ${jobName(h.jobId)}（${window.SPRITES?.RANK_NAMES?.[jobRank(h.jobId)] || ''}） ／ ギルド <b>${h.guildRank || 'F'}</b></div>` +
              `<div class="gauge-row"><span style="width:24px">HP</span><div class="gauge-track"><div class="gauge-fill hp" style="width:${hpPct}%"></div></div><span>${hp}/${maxHp}</span></div>` +
              `<div class="gauge-row"><span style="width:24px">MP</span><div class="gauge-track"><div class="gauge-fill mp" style="width:${mpPct}%"></div></div><span>${mp}/${maxMp}</span></div>` +
              `<div class="gauge-row"><span style="width:24px">寿命</span><div class="gauge-track"><div class="gauge-fill life" style="width:${lifePct}%"></div></div><span>${h.age}/${h.lifespan}歳</span></div>` +
            `</div>` +
          `</div>` +
          `<div class="card-box">` +
            `<div>⚔️ 戦力 <b>${h.power}</b> ／ 🛡️ 防御 <b>${h.def ?? 0}</b> ／ 🙏 信仰 <b>${h.faith || 0}</b> ／ 💰 <b>${(h.money || 0).toLocaleString()}G</b></div>` +
            `<div>🏳️ 所属: <b>${nat ? nat.name : "無所属"}</b> ／ ✨ 能力: <span class="rare-${cheat?.rarity || 'N'}">[${cheat?.rarity || 'N'}] ${cheat?.name || '-'}</span></div>` +
            `<div>🔄 次の転職: ${nextText}</div>` +
          `</div>` +
          `<div class="card-box">` +
            `<div><b>武器</b>： ${wHtml}</div>` +
            `<div><b>防具</b>： ${aHtml}</div>` +
          `</div>` +
          `<div class="card-box">` +
            `<div><b>習得した技</b><div class="pill-list">${skillsHtml}</div></div>` +
            `<div style="margin-top:6px"><b>習得した魔法</b><div class="pill-list">${spellsHtml}</div></div>` +
          `</div>` +
          `<div class="card-box">` +
            `<b>戦績</b>： 💀討伐 ${h.kills || 0} ／ 🏴制圧 ${h.conquests || 0} ／ 🐉古龍 ${h.dragonKills || 0} ／ 🔥決闘 ${h.rivalDuels || 0}(${h.rivalWins || 0}勝) ／ 💎レア ${h.rareFound || 0}` +
          `</div>`;

        const cv = $('st-cv');
        if (cv && window.SPRITES) {
          const spr = window.SPRITES.getJobSprite(h.jobId, undefined, { ring: h.isMain ? window.SPRITES.MK.ally : window.SPRITES.MK.rival, arrow: h.isMain });
          cv.getContext('2d').drawImage(spr, 0, 0);
        }
      }

      function renderStoryDrawer() {
        const s = ensureSim();
        if (!s || !els.storyBody) return;
        const { chapter, legacy } = s;
        const chHtml = (DATA.chapters || []).map(c => {
          const st = c.num < chapter ? "✅達成" : c.num === chapter ? "▶進行中" : "🔒未開放";
          return `<div class="card-box" style="opacity:${c.num > chapter ? 0.55 : 1}">
            <div><b>${c.title}</b> <span style="float:right;color:${c.num < chapter ? 'var(--good)' : 'var(--gold)'}">${st}</span></div>
            <div style="font-size:10.5px;color:var(--sub)">目標: ${c.goal}</div>
          </div>`;
        }).join('');

        const hof = legacy?.hallOfFame || [];
        const hofHtml = hof.length
          ? hof.map(x => `<div>第${x.gen}代 <b>${x.name}</b>【${x.job}】 ${x.age}歳 / ⚔️${x.power} / 🐉${x.dragons}</div>`).join('')
          : '<div style="color:var(--sub)">まだ殿堂入りした先代はいません</div>';

        els.storyBody.innerHTML =
          `<div class="card-box"><b>🌟 魂の継承ボーナス</b>：第${legacy?.generation || 1}代 ／ 魂Lv.${legacy?.soulLevel || 0}<br>家宝武器: ${legacy?.heirloom ? `${legacy.heirloom.icon}${legacy.heirloom.name}` : "なし"} ／ 家宝防具: ${legacy?.heirloomArmor ? `${legacy.heirloomArmor.icon}${legacy.heirloomArmor.name}` : "なし"}</div>` +
          chHtml +
          `<div class="card-box"><b>🏛️ 歴代の殿堂</b>${hofHtml}</div>`;
      }

      // メニュー構築＆ボタン登録（すべてnull安全）
      buildMenus();

      onClick('btn-order', () => {
        buildMenus();
        const opened = toggleDrawer('drawer-order');
        if (opened) renderRosterAndFocus();
      });
      const openStatus = () => {
        const opened = toggleDrawer('drawer-status');
        if (opened) renderStatusDrawer();
      };
      onClick('btn-status', openStatus);
      onClick(els.focusCard, openStatus);
      onClick('btn-power', () => {
        const opened = toggleDrawer('drawer-power');
        if (opened) renderPowerBar();
      });
      onClick('btn-story', () => {
        const opened = toggleDrawer('drawer-story');
        if (opened) renderStoryDrawer();
      });
      onClick('btn-seed', () => {
        const w = ensureWorld();
        if (w) setText(els.seedVal, w.seed);
        toggleDrawer('drawer-seed');
      });
      onClick('btn-log', () => toggleDrawer('drawer-log'));
      document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', closeDrawers));

      onClick('btn-zm', () => k.emit('camera:zoom', { delta: -1 }));
      onClick('btn-zp', () => k.emit('camera:zoom', { delta: 1 }));
      onClick('btn-recenter', () => {
        const s = ensureSim();
        if (s?.heroes?.[s.focusIdx]) {
          const h = s.heroes[s.focusIdx];
          k.emit('camera:focus', { x: h.x, y: h.y, instant: false });
          showToast(`${h.name}を追従`);
        }
      });

      onClick('btn-toggle', () => {
        paused = !paused;
        if (paused) k.stop(); else k.start();
        const btn = $('btn-toggle');
        if (btn) {
          btn.textContent = paused ? '▶' : '⏸';
          btn.classList.toggle('primary', paused);
        }
      });

      els.spdBtns.forEach(b => {
        b.addEventListener('click', () => {
          speed = Number(b.dataset.spd) || 1;
          k.setTickRate(Math.round(750 / speed));
          els.spdBtns.forEach(x => x.classList.toggle('active', x === b));
        });
      });

      onClick('btn-copy-seed', async () => {
        const w = ensureWorld();
        const s = String(w?.seed || 0);
        try { await navigator.clipboard.writeText(s); } catch (e) {}
        showToast(`シード ${s} をコピーしました`);
      });
      onClick('btn-apply-seed', () => {
        const val = Number(els.inputSeed?.value);
        if (!val) { showToast('数字のシード値を入力してください'); return; }
        closeDrawers();
        k.emit('world:generate', { seed: val });
        showToast(`シード ${val} の世界を生成`);
      });
      onClick('btn-new-world', () => {
        closeDrawers();
        k.emit('world:generate', {});
        showToast('新しい世界を生成しました');
      });
      onClick('btn-save-now', () => k.emit('save:request', { silent: false }));
      onClick('btn-hard-reset', () => {
        if (confirm('歴代の魂継承データも含めて完全に初期化しますか？')) {
          closeDrawers();
          k.emit('save:clearAll');
        }
      });
      onClick('btn-next-gen', () => {
        els.modalReinc?.classList.add('hidden');
        k.emit('sim:nextGeneration');
      });

      // カーネルイベント購読
      k.on('world:ready', w => { worldCache = w; setText(els.seedVal, w.seed); renderPowerBar(); });
      k.on('world:territoryChanged', () => renderPowerBar());
      k.on('sim:updated', s => { simCache = s; renderRosterAndFocus(); });
      k.on('god:lawUpdated', ({ lawLog }) => { lawLogCache = lawLog || []; });

      k.on('sim:mainDied', ({ hero, chapter }) => {
        const gainSoul = 1 + jobRank(hero.jobId) + hero.dragonKills * 2 + (chapter >= 5 ? 2 : 0);
        if (els.legacySummary) {
          els.legacySummary.innerHTML =
            `<b>${hero.name}</b>（${jobName(hero.jobId)}）は <b>${hero.age}歳</b> でその生涯を全うしました。<br>` +
            `最終戦力: <b>⚔️${hero.power}</b> ／ 防御: <b>🛡️${hero.def}</b> ／ 討伐: <b>${hero.kills}体</b> ／ 古龍: <b>${hero.dragonKills}体</b><br><br>` +
            `✨ 次世代へ <b>魂Lv +${gainSoul}</b> と最強の家宝武器・防具を引き継ぎます！`;
        }
        els.modalReinc?.classList.remove('hidden');
      });

      k.on('news:push', ({ text, type }) => {
        setText(els.ticker, text);
        if (!els.logList) return;
        const div = document.createElement('div');
        div.className = `log-item ${type || ''}`;
        div.textContent = `[${simCache?.year || 1}年] ${text}`;
        els.logList.prepend(div);
        while (els.logList.children.length > 80) els.logList.lastChild.remove();
      });

      k.on('ui:toast', ({ message }) => showToast(message));
    }
  });
})();

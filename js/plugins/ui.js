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
        sec: $('ui-sec'),
        actNum: $('ui-act-num'),
        questBar: $('ui-quest-bar'),
        questTxt: $('ui-quest-txt'),
        powerBar: $('ui-power-bar'),
        rosterBar: $('ui-roster-bar'),
        ticker: $('ui-ticker'),
        focusCard: $('ui-focus-card'),
        rolePill: $('ui-role-pill'),
        name: $('ui-name'),
        tier: $('ui-tier'),
        job: $('ui-job'),
        alignTag: $('ui-align-tag'),
        act: $('ui-act'),
        hpFill: $('ui-hp-fill'),
        mpFill: $('ui-mp-fill'),
        atk: $('ui-atk'),
        def: $('ui-def'),
        chr: $('ui-chr'),
        gold: $('ui-gold'),
        orderList: $('ui-order-list'),
        statusBody: $('ui-status-body'),
        powerBody: $('ui-power-body'),
        seedVal: $('ui-seed-val'),
        inputSeed: $('input-seed'),
        logList: $('ui-log-list'),
        // 会話イベントモーダル
        modalEvent: $('modal-event'),
        evTag: $('ev-tag'),
        evTitle: $('ev-title'),
        evFace: $('ev-face'),
        evSpeaker: $('ev-speaker'),
        evText: $('ev-text'),
        evResult: $('ev-result'),
        evActions: $('ev-actions'),
        // ガチャモーダル
        modalGacha: $('modal-gacha'),
        childResult: $('ui-child-result'),
        gachaRarity: $('ui-gacha-rarity'),
        gachaName: $('ui-gacha-name'),
        gachaDesc: $('ui-gacha-desc'),
        btnRollCheat: $('btn-roll-cheat'),
        btnFinishGacha: $('btn-finish-gacha'),
        toast: $('ui-toast'),
        drawers: [...document.querySelectorAll('.drawer')],
        spdBtns: [...document.querySelectorAll('.spd-btn')]
      };

      let simCache = null;
      let worldCache = null;
      let storyCache = null;
      let lawLogCache = [];
      let paused = false;
      let toastTimer = null;

      const nationById = id => (DATA.nations || []).find(n => n.id === id);
      const jobName = id => window.SPRITES?.JOBS?.[id]?.name ?? id;

      function ensureSim() {
        if (!simCache) { const req = {}; k.emit('sim:query', req); if (req.result) simCache = req.result; }
        return simCache;
      }
      function ensureWorld() {
        if (!worldCache) { const req = {}; k.emit('world:query', req); if (req.result) worldCache = req.result; }
        return worldCache;
      }
      function ensureStory() {
        if (!storyCache) { const req = {}; k.emit('story:query', req); if (req.result) storyCache = req.result; }
        return storyCache;
      }

      function alignLabel(val) {
        if (val >= 25) return { text: "☀️光・正義", cls: "light" };
        if (val <= -25) return { text: "🌑闇・悪名", cls: "dark" };
        return { text: "⚖️中庸", cls: "" };
      }

      function showToast(msg) {
        if (!els.toast) return;
        els.toast.textContent = msg;
        els.toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => els.toast.classList.remove('show'), 1800);
      }

      function closeDrawers() { els.drawers.forEach(d => d.classList.remove('open')); }

      function toggleDrawer(id) {
        const target = $(id);
        if (!target) return false;
        const willOpen = !target.classList.contains('open');
        closeDrawers();
        if (willOpen) target.classList.add('open');
        return willOpen;
      }

      function buildOrderMenus() {
        if (!els.orderList || !Array.isArray(DATA.childOrders)) return;
        els.orderList.innerHTML = '';
        for (const o of DATA.childOrders) {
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

      // ===== ストーリー＆サブイベント会話モーダル再生 =====
      function runEventModal(ev) {
        closeDrawers();
        const cast = window.SEC1_STORY?.CAST || {};
        const lines = ev.lines || [];
        let lineIdx = 0;

        setText(els.evTag, ev.tag || "イベント");
        if (els.evTag) els.evTag.className = `ev-tag${ev.isSub ? " sub" : ""}`;
        setText(els.evTitle, ev.title || "");
        els.evResult?.classList.add('hidden');
        els.modalEvent?.classList.remove('hidden');

        function drawSpeaker(spKey) {
          const main = ensureSim()?.heroes?.[0];
          const c = cast[spKey] || { name: "住民", job: "warrior_app", rank: 0 };
          const dispName = spKey === "hero" && main ? main.name : c.name;
          const jobId = spKey === "hero" && main ? main.jobId : c.job;
          setText(els.evSpeaker, dispName);
          if (els.evFace && window.SPRITES) {
            const ctx = els.evFace.getContext('2d');
            ctx.clearRect(0, 0, 12, 12);
            const spr = window.SPRITES.getJobSprite(jobId, spKey === "hero" ? undefined : c.rank, {
              ring: spKey === "hero" ? window.SPRITES.MK.ally : "#ffd400"
            });
            ctx.drawImage(spr, 0, 0);
          }
        }

        function renderLine() {
          const item = lines[lineIdx] || { sp: "hero", text: "" };
          drawSpeaker(item.sp);
          setText(els.evText, item.text);
          els.evActions.innerHTML = '';

          if (lineIdx < lines.length - 1) {
            const nextBtn = document.createElement('button');
            nextBtn.className = 'primary full-btn';
            nextBtn.textContent = `つぎへ ▶ (${lineIdx + 1}/${lines.length})`;
            nextBtn.addEventListener('click', () => { lineIdx++; renderLine(); });
            els.evActions.appendChild(nextBtn);
          } else {
            // 最後のセリフ → 選択肢ボタンを表示
            (ev.choices || []).forEach(ch => {
              const btn = document.createElement('button');
              btn.className = 'ev-choice-btn';
              btn.innerHTML = `${ch.label}${ch.hint ? `<small>${ch.hint}</small>` : ''}`;
              btn.addEventListener('click', () => {
                els.modalEvent?.classList.add('hidden');
                k.emit('event:choose', { evType: ev.evType, evId: ev.evId, choice: ch });
              });
              els.evActions.appendChild(btn);
            });
          }
        }
        renderLine();
      }

      function renderPowerBar() {
        const w = ensureWorld();
        if (!w || !els.powerBar) return;
        const { areas, totalOwned } = w.computeNationAreas();
        const sorted = [...(DATA.nations || [])].sort((a, b) => (areas[b.id] || 0) - (areas[a.id] || 0));
        els.powerBar.innerHTML = sorted.map(n =>
          `<div class="power-seg" style="width:${((areas[n.id] || 0) / totalOwned) * 100}%;background:${n.color}"></div>`
        ).join('');

        if ($('drawer-power')?.classList.contains('open')) {
          const nationCards = sorted.map(n => {
            const pct = Math.round(((areas[n.id] || 0) / totalOwned) * 100);
            return `<div class="card-box" style="border-left:4px solid ${n.color}"><b>${n.name}</b>（${n.religion}） — 領土 ${pct}%</div>`;
          }).join('');
          const lawHtml = lawLogCache.length
            ? lawLogCache.slice(0, 4).map(t => `<div style="font-size:10.5px;color:var(--sub)">• ${t}</div>`).join('')
            : `<div style="font-size:10.5px;color:var(--sub)">神の法則は静かに世界を見守っています</div>`;
          els.powerBody.innerHTML = nationCards + `<div class="card-box"><b>🌌 神の法則の記録</b>${lawHtml}</div>`;
        }
      }

      function renderStoryHUD() {
        const st = ensureStory();
        const sim = ensureSim();
        if (!st) return;
        const sec = sim?.section || 1;
        setText(els.sec, sec === 1 ? "Sec1 幼少期" : "Sec2 冒険者(大陸)");
        setText(els.actNum, sec === 1 ? `第${Math.min(7, st.act)}幕 / 7` : "旅立ち済");
        if (els.questBar) {
          els.questBar.classList.toggle('hidden', sec !== 1);
          setText(els.questTxt, st.navText || "");
        }
      }

      function renderRosterAndFocus() {
        const s = ensureSim();
        if (!s || !Array.isArray(s.heroes)) return;
        const { section, heroes, focusIdx } = s;
        renderStoryHUD();

        if (els.rosterBar) {
          els.rosterBar.innerHTML = '';
          heroes.forEach((h, i) => {
            const btn = document.createElement('button');
            btn.className = `roster-tab${h.isMain ? ' is-main' : ''}${i === focusIdx ? ' selected' : ''}`;
            const nat = nationById(h.nationId);
            const t = window.GAME_UTIL.calcTier(h.power);
            btn.innerHTML =
              `<canvas class="tab-cv" width="12" height="12"></canvas>` +
              `<div class="tab-info">` +
              `<div class="tab-name"><span class="ndot" style="background:${nat ? nat.color : '#888'}"></span>${h.isMain ? '★' : 'R' + i} ${h.name.split('・')[0]}</div>` +
              `<div class="tab-act">${h.act} ★${t}</div>` +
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
        const al = alignLabel(sel.align || 0);
        if (els.rolePill) {
          els.rolePill.textContent = sel.isMain ? "★主役" : `⚡ライバル${sel.slot}`;
          els.rolePill.className = `role-pill${sel.isMain ? "" : " rival"}`;
        }
        setText(els.name, sel.name);
        setText(els.tier, `★${window.GAME_UTIL.calcTier(sel.power)}`);
        setText(els.job, section === 1 ? `子供(${jobName(sel.jobId)})` : jobName(sel.jobId));
        if (els.alignTag) {
          els.alignTag.textContent = al.text;
          els.alignTag.className = `align-pill ${al.cls}`;
        }
        setText(els.act, sel.act);
        setWidth(els.hpFill, Math.round((sel.hp / Math.max(1, sel.maxHp)) * 100));
        setWidth(els.mpFill, Math.round((sel.mp / Math.max(1, sel.maxMp)) * 100));
        setText(els.atk, `⚔️${sel.power}`);
        setText(els.def, `🛡️${sel.def}`);
        setText(els.chr, `✨人望${sel.charm}`);
        setText(els.gold, `💰${sel.money}G`);

        if (els.orderList && heroes[0]) {
          els.orderList.querySelectorAll('.order-btn').forEach(b => {
            b.classList.toggle('active', b.dataset.id === heroes[0].order);
          });
        }
        if ($('drawer-status')?.classList.contains('open')) renderStatusDrawer();
      }

      function renderStatusDrawer() {
        const s = ensureSim();
        const st = ensureStory();
        if (!els.statusBody) return;
        const h = s?.heroes?.[s.focusIdx];
        if (!h) return;

        const nat = nationById(h.nationId);
        const pLabel = DATA.personalityNames?.[h.personality] || "-";
        const al = alignLabel(h.align || 0);
        const alignPct = Math.round(((h.align + 100) / 200) * 100);
        const hpPct = Math.round((h.hp / Math.max(1, h.maxHp)) * 100);
        const mpPct = Math.round((h.mp / Math.max(1, h.maxMp)) * 100);

        const cheatHtml = h.cheat
          ? `<span class="rare-${h.cheat.rarity}">[${h.cheat.rarity}] ${h.cheat.name}</span><div style="font-size:10px;color:var(--sub)">${h.cheat.desc}</div>`
          : `<span style="color:var(--sub)">第7幕クライマックスで覚醒します</span>`;

        const skillsHtml = (h.skills || []).map(x => `<span class="skill-pill">⚔️${x}</span>`).join('');
        const spellsHtml = (h.spells || []).map(x => `<span class="magic-pill">✨${x}</span>`).join('');

        // 人間関係（絆）一覧
        const bondLabels = [
          ["father", "父・ガルド"], ["mother", "母・ミナ"], ["edward", "エドワード先生"],
          ["toma", "親友・トマ"], ["lily", "友達・リリィ"],
          ["leon", "ライバル・レオン"], ["crow", "ライバル・クロウ"], ["sera", "ライバル・セラ"]
        ];
        const bonds = st?.bonds || {};
        const bondHtml = bondLabels.map(([key, label]) => {
          const v = Math.min(5, Math.ceil((bonds[key] || 0) / 2));
          const hearts = "♥".repeat(v) + "♡".repeat(5 - v);
          return `<div class="bond-row"><span>${label}</span><span class="bond-hearts">${hearts}</span></div>`;
        }).join('');

        els.statusBody.innerHTML =
          `<div class="card-box stat-hero">` +
            `<canvas id="st-cv" width="12" height="12"></canvas>` +
            `<div style="flex:1;min-width:0">` +
              `<div><b>${h.name}</b> <span style="color:var(--gold)">★${window.GAME_UTIL.calcTier(h.power)}</span></div>` +
              `<div style="font-size:10px;color:var(--sub)">${jobName(h.jobId)} ／ ${pLabel} ／ ${nat ? nat.short : "無所属"}</div>` +
              `<div class="gauge-row"><span style="width:22px">HP</span><div class="gauge-track"><div class="gauge-fill hp" style="width:${hpPct}%"></div></div><span>${h.hp}/${h.maxHp}</span></div>` +
              `<div class="gauge-row"><span style="width:22px">MP</span><div class="gauge-track"><div class="gauge-fill mp" style="width:${mpPct}%"></div></div><span>${h.mp}/${h.maxMp}</span></div>` +
            `</div>` +
          `</div>` +
          `<div class="card-box">` +
            `<div class="grid-3">` +
              `<div class="mini-stat-box"><span>物理攻撃</span><b>⚔️${h.physAtk}</b></div>` +
              `<div class="mini-stat-box"><span>魔法攻撃</span><b>✨${h.magAtk}</b></div>` +
              `<div class="mini-stat-box"><span>闇・奇襲</span><b>🌑${h.darkAtk}</b></div>` +
              `<div class="mini-stat-box"><span>耐肉体</span><b>🛡️${h.physDef}</b></div>` +
              `<div class="mini-stat-box"><span>耐魔法</span><b>💠${h.magDef}</b></div>` +
              `<div class="mini-stat-box"><span>耐闇・状態</span><b>✝️${h.darkDef}</b></div>` +
            `</div>` +
          `</div>` +
          `<div class="card-box">` +
            `<div class="grid-2">` +
              `<div class="mini-stat-box"><span>人望・コミュ力</span><b>🤝${h.charm}</b></div>` +
              `<div class="mini-stat-box"><span>カリスマ（統率）</span><b>👑${h.charisma}</b></div>` +
            `</div>` +
            `<div class="align-bar-wrap">` +
              `<div class="align-labels"><span>🌑闇・悪名</span><b>${al.text} (${h.align})</b><span>☀️光・正義</span></div>` +
              `<div class="align-track"><div class="align-pin" style="left:${alignPct}%"></div></div>` +
            `</div>` +
          `</div>` +
          `<div class="card-box">` +
            `<div><b>✨ チート能力</b>：${cheatHtml}</div>` +
            `<div style="margin-top:4px"><b>装備</b>：${h.weapon ? `${h.weapon.icon}${h.weapon.name}` : "素手"} ／ ${h.armor ? `${h.armor.icon}${h.armor.name}` : "旅服"}</div>` +
            `<div class="pill-list">${skillsHtml}${spellsHtml}</div>` +
          `</div>` +
          `<div class="card-box">` +
            `<div style="font-weight:800;color:var(--gold);margin-bottom:4px">💞 町の人々との絆（サブ達成: ${st?.doneSubs?.length || 0}/${st?.totalSubs || 24}）</div>` +
            bondHtml +
          `</div>`;

        const cv = $('st-cv');
        if (cv && window.SPRITES) {
          const spr = window.SPRITES.getJobSprite(h.jobId, undefined, { ring: h.isMain ? window.SPRITES.MK.ally : window.SPRITES.MK.rival, arrow: h.isMain });
          cv.getContext('2d').drawImage(spr, 0, 0);
        }
      }

      buildOrderMenus();

      onClick(els.questBar, () => k.emit('sim:goToObjective'));
      onClick('btn-order', () => { buildOrderMenus(); if (toggleDrawer('drawer-order')) renderRosterAndFocus(); });
      const openStatus = () => { if (toggleDrawer('drawer-status')) renderStatusDrawer(); };
      onClick('btn-status', openStatus);
      onClick(els.focusCard, openStatus);
      onClick('btn-power', () => { if (toggleDrawer('drawer-power')) renderPowerBar(); });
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
        const b = $('btn-toggle');
        if (b) { b.textContent = paused ? '▶' : '⏸'; b.classList.toggle('primary', paused); }
      });

      els.spdBtns.forEach(b => {
        b.addEventListener('click', () => {
          k.setTickRate(Math.round(750 / (Number(b.dataset.spd) || 1)));
          els.spdBtns.forEach(x => x.classList.toggle('active', x === b));
        });
      });

      onClick('btn-copy-seed', async () => {
        const s = String(ensureWorld()?.seed || 0);
        try { await navigator.clipboard.writeText(s); } catch (e) {}
        showToast(`シード ${s} をコピーしました`);
      });
      onClick('btn-apply-seed', () => {
        const val = Number(els.inputSeed?.value);
        if (!val) { showToast('数字を入力してください'); return; }
        closeDrawers();
        k.emit('world:generate', { seed: val });
      });
      onClick('btn-new-world', () => { closeDrawers(); k.emit('world:generate', {}); });
      onClick('btn-save-now', () => k.emit('save:request', { silent: false }));
      onClick('btn-hard-reset', () => {
        if (confirm('幼少期・第1幕からやり直しますか？')) { closeDrawers(); k.emit('save:clearAll'); }
      });

      // 第7幕チートガチャ操作
      onClick('btn-roll-cheat', () => k.emit('sec1:rollCheat'));
      onClick('btn-finish-gacha', () => {
        els.modalGacha?.classList.add('hidden');
        k.emit('story:gachaFinished');
      });

      k.on('world:ready', w => { worldCache = w; setText(els.seedVal, w.seed); renderPowerBar(); });
      k.on('world:territoryChanged', () => renderPowerBar());
      k.on('sim:updated', s => { simCache = s; renderRosterAndFocus(); });
      k.on('story:updated', st => { storyCache = st; renderStoryHUD(); });
      k.on('event:open', ev => runEventModal(ev));
      k.on('god:lawUpdated', ({ lawLog }) => { lawLogCache = lawLog || []; });

      k.on('sec1:readyForGacha', ({ hero }) => {
        const al = alignLabel(hero.align);
        els.childResult.innerHTML =
          `<b>${hero.name}</b>の魂が星落としの光と共鳴した！<br>` +
          `物攻:${hero.physAtk} / 魔攻:${hero.magAtk} / 闇:${hero.darkAtk} ／ 人望:${hero.charm} / カリスマ:${hero.charisma}（${al.text}）`;
        setText(els.gachaRarity, "???");
        els.gachaRarity.className = "gacha-rarity";
        setText(els.gachaName, "秘められたチート能力が目を覚ます…");
        setText(els.gachaDesc, "全60種の中からランダムで1つ覚醒します");
        els.btnRollCheat?.classList.remove('hidden');
        els.btnFinishGacha?.classList.add('hidden');
        els.modalGacha?.classList.remove('hidden');
      });

      k.on('sec1:cheatRolled', ({ hero, cheat }) => {
        els.gachaRarity.className = `gacha-rarity rare-${cheat.rarity}`;
        setText(els.gachaRarity, `★ ${cheat.rarity} ★`);
        setText(els.gachaName, cheat.name);
        setText(els.gachaDesc, `${cheat.desc}（成人職：【${jobName(hero.jobId)}】）`);
        els.btnRollCheat?.classList.add('hidden');
        els.btnFinishGacha?.classList.remove('hidden');
      });

      k.on('news:push', ({ text, type }) => {
        setText(els.ticker, text);
        if (!els.logList) return;
        const div = document.createElement('div');
        div.className = `log-item ${type || ''}`;
        div.textContent = text;
        els.logList.prepend(div);
        while (els.logList.children.length > 80) els.logList.lastChild.remove();
      });

      k.on('ui:toast', ({ message }) => showToast(message));
    }
  });
})();

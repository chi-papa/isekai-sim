(() => {
  'use strict';

  const DATA = window.GAME_DATA;
  const { pick } = window.GAME_UTIL;

  kernel.register('dialogue', {
    init(k) {
      const box = document.getElementById('ui-speech');
      const faceCv = document.getElementById('ui-speech-cv');
      const nameEl = document.getElementById('ui-speech-name');
      const textEl = document.getElementById('ui-speech-text');
      let hideTimer = null;
      let focusIdx = 0;

      const PERSONALITIES = ['hot', 'cool', 'chill', 'bold'];

      function ensurePersonality(hero) {
        if (!hero.personality) {
          hero.personality = PERSONALITIES[(hero.slot + Math.floor(Math.random() * 4)) % PERSONALITIES.length];
        }
        return hero.personality;
      }

      function pickLine(hero, trigger, vars = {}) {
        const p = ensurePersonality(hero);
        const dict = DATA.dialogues?.[trigger];
        if (!dict) return null;
        const pool = dict[p] || dict.default || [];
        if (!pool.length) return null;
        let line = pick(pool);
        for (const [key, val] of Object.entries(vars)) {
          line = line.replaceAll(`{${key}}`, val);
        }
        return line;
      }

      function showSpeechBox(hero, line) {
        if (!box || !faceCv || !nameEl || !textEl) return;
        const pLabel = DATA.personalityNames?.[hero.personality] || '';
        nameEl.textContent = `${hero.isMain ? '★' : '⚡'}${hero.name}（${pLabel}）`;
        textEl.textContent = `「${line}」`;

        const ctx = faceCv.getContext('2d');
        ctx.clearRect(0, 0, 12, 12);
        const spr = window.SPRITES?.getJobSprite(hero.jobId, undefined, {
          ring: hero.isMain ? window.SPRITES.MK.ally : window.SPRITES.MK.rival
        });
        if (spr) ctx.drawImage(spr, 0, 0);

        box.classList.add('show');
        clearTimeout(hideTimer);
        hideTimer = setTimeout(() => box.classList.remove('show'), 3200);
      }

      // 既存セーブのキャラにも自動で性格を付与
      k.on('sim:updated', s => {
        focusIdx = s.focusIdx;
        for (const h of s.heroes) ensurePersonality(h);
      });

      // セリフ発火イベント
      // payload: { hero, trigger, major?: boolean, vars?: object }
      k.on('dialogue:trigger', ({ hero, trigger, major = false, vars = {} }) => {
        if (!hero) return;
        const line = pickLine(hero, trigger, vars);
        if (!line) return;

        // 頭上吹き出しにセット
        hero.bubble = line;
        hero.bubbleTtl = major ? 4 : 2;

        // 重要イベントかつ主役または現在カメラで観察中のキャラならRPGセリフ枠を表示
        if (major && (hero.isMain || hero.slot === focusIdx)) {
          showSpeechBox(hero, line);
        }
      });
    }
  });
})();

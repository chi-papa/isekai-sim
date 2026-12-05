(() => {
  'use strict';

  const DATA = window.GAME_DATA;
  const { pick } = window.GAME_UTIL;

  // 共通の「その場重なりバトル」管理プラグイン（Sec1〜Sec4すべてで共用）
  kernel.register('battle', {
    init(k) {
      let battles = []; // { id, a, b, x, y, round, style, done }

      function isInBattle(entity) {
        return battles.some(bt => !bt.done && (bt.a === entity || bt.b === entity));
      }

      // 物理・魔法・闇の攻撃力と耐性によるダメージ計算
      function calcHit(attacker, defender) {
        const useMagic = attacker.spells?.length && (attacker.mp || 0) >= 6 && (attacker.magAtk || 0) >= (attacker.physAtk || 0);
        const useDark  = !useMagic && (attacker.darkAtk || 0) > (attacker.physAtk || 0);

        let kind = "phys";
        let atkVal = attacker.physAtk ?? attacker.power ?? 12;
        let defVal = defender.physDef ?? defender.def ?? 6;
        let label = "";
        let color = "#ffd400";

        if (useMagic) {
          const atkSpells = attacker.spells.filter(s => DATA.spells[s] && DATA.spells[s].kind !== "heal" && attacker.mp >= DATA.spells[s].mp);
          if (atkSpells.length) {
            const spName = pick(atkSpells);
            const sp = DATA.spells[spName];
            attacker.mp -= sp.mp;
            kind = sp.kind === "dark" ? "dark" : "mag";
            atkVal = (kind === "dark" ? (attacker.darkAtk || attacker.magAtk) : attacker.magAtk) * sp.mult;
            defVal = kind === "dark" ? (defender.darkDef ?? defender.def ?? 6) : (defender.magDef ?? defender.def ?? 6);
            label = `✨${spName}`;
            color = sp.color;
          }
        } else if (useDark) {
          kind = "dark";
          atkVal = attacker.darkAtk || attacker.power || 12;
          defVal = defender.darkDef ?? defender.def ?? 6;
          label = "🌑奇襲";
          color = "#c58bff";
        } else if (attacker.skills?.length && (attacker.mp || 0) >= 4 && Math.random() < 0.45) {
          const skName = pick(attacker.skills);
          const sk = DATA.skills[skName];
          if (sk && attacker.mp >= sk.mp) {
            attacker.mp -= sk.mp;
            kind = sk.kind;
            atkVal = (sk.kind === "dark" ? (attacker.darkAtk || attacker.physAtk) : (attacker.physAtk || attacker.power)) * sk.mult;
            defVal = sk.kind === "dark" ? (defender.darkDef ?? defender.def ?? 6) : (defender.physDef ?? defender.def ?? 6);
            label = `⚔️${skName}`;
            color = sk.color;
          }
        }

        // HP回復魔法チェック
        if (attacker.hp < attacker.maxHp * 0.48 && attacker.spells?.includes("ヒール") && (attacker.mp || 0) >= 6) {
          attacker.mp -= 6;
          const heal = Math.round(attacker.maxHp * 0.42);
          attacker.hp = Math.min(attacker.maxHp, attacker.hp + heal);
          k.emit('fx:spawn', { type: 'heal', x: attacker.x, y: attacker.y, text: `💚+${heal}`, color: '#4cd97b' });
        }

        const raw = Math.max(4, atkVal * (0.85 + Math.random() * 0.35) - defVal * 0.42);
        return { dmg: Math.round(raw), kind, label, color };
      }

      // 性格による途中逃走判定
      function shouldFlee(ent, opponent) {
        if (!ent.personality) return false; // モンスターは基本逃げない
        const th = DATA.fleeThreshold[ent.personality] ?? 0.25;
        if (th <= 0) return false; // 熱血は最後まで戦う！
        const hpRatio = ent.hp / Math.max(1, ent.maxHp);
        const outmatched = (opponent.power || 15) > (ent.power || 15) * 1.45;
        return hpRatio <= th && Math.random() < (outmatched ? 0.85 : 0.55);
      }

      function stepBattle(bt) {
        const { a, b } = bt;
        if (!a.alive || !b.alive) { bt.done = true; return; }
        bt.round++;

        // 同じ場所で重なり合う座標へ固定
        a.x = bt.x; a.y = bt.y;
        b.x = bt.x; b.y = bt.y;

        // 逃走判定（臆病・慎重キャラは途中で汗マークを出して猛ダッシュ逃走）
        if (bt.round >= 2) {
          if (shouldFlee(a, b)) {
            bt.done = true;
            a.fleeing = 3;
            k.emit('fx:spawn', { type: 'flee', x: bt.x, y: bt.y, text: '💦逃走!', color: '#7de2ff' });
            k.emit('dialogue:trigger', { hero: a, trigger: 'flee', major: a.isMain });
            k.emit('battle:ended', { winner: b, loser: a, fled: a, battle: bt });
            return;
          }
          if (shouldFlee(b, a)) {
            bt.done = true;
            b.fleeing = 3;
            k.emit('fx:spawn', { type: 'flee', x: bt.x, y: bt.y, text: '💦逃走!', color: '#7de2ff' });
            if (b.slot !== undefined) k.emit('dialogue:trigger', { hero: b, trigger: 'flee', major: b.isMain });
            k.emit('battle:ended', { winner: a, loser: b, fled: b, battle: bt });
            return;
          }
        }

        // A → B の一撃
        const hitA = calcHit(a, b);
        b.hp = Math.max(0, b.hp - hitA.dmg);
        bt.style = hitA.kind;
        k.emit('fx:spawn', {
          type: hitA.kind === "mag" ? "magic" : hitA.kind === "dark" ? "dark" : "clash",
          x: bt.x, y: bt.y,
          text: hitA.label ? `${hitA.label} -${hitA.dmg}` : `-${hitA.dmg}`,
          color: hitA.color
        });

        if (b.hp <= 0) {
          bt.done = true;
          k.emit('fx:spawn', { type: 'ko', x: bt.x, y: bt.y, text: '💥KO!', color: '#ffd400', sprite: b });
          k.emit('battle:ended', { winner: a, loser: b, fled: null, battle: bt });
          return;
        }

        // B → A の反撃
        const hitB = calcHit(b, a);
        a.hp = Math.max(0, a.hp - hitB.dmg);
        if (hitB.kind === "mag" || hitB.kind === "dark") bt.style = hitB.kind;
        k.emit('fx:spawn', {
          type: hitB.kind === "mag" ? "magic" : "hit",
          x: bt.x, y: bt.y,
          text: `-${hitB.dmg}`,
          color: '#ff6b6b'
        });

        if (a.hp <= 0) {
          bt.done = true;
          k.emit('fx:spawn', { type: 'ko', x: bt.x, y: bt.y, text: '💥KO!', color: '#ff4a5a', sprite: a });
          k.emit('battle:ended', { winner: b, loser: a, fled: null, battle: bt });
          return;
        }

        // 長引きすぎたら6ラウンドで判定決着
        if (bt.round >= 6) {
          bt.done = true;
          const win = (a.hp / a.maxHp) >= (b.hp / b.maxHp) ? a : b;
          const lose = win === a ? b : a;
          k.emit('fx:spawn', { type: 'ko', x: bt.x, y: bt.y, text: '⚔️決着!', color: '#ffd400', sprite: lose });
          k.emit('battle:ended', { winner: win, loser: lose, fled: null, battle: bt });
        }
      }

      k.on('battle:start', ({ a, b }) => {
        if (!a || !b || isInBattle(a) || isInBattle(b)) return;
        const bx = Math.round((a.x + b.x) / 2);
        const by = Math.round((a.y + b.y) / 2);
        a.x = bx; a.y = by;
        b.x = bx; b.y = by;
        battles.push({ id: Date.now() + Math.random(), a, b, x: bx, y: by, round: 0, style: 'phys', done: false });
        k.emit('battle:listUpdated', { battles });
      });

      k.on('battle:clear', () => {
        battles = [];
        k.emit('battle:listUpdated', { battles });
      });

      k.on('battle:query', req => {
        req.result = { battles: battles.filter(bt => !bt.done), isInBattle };
      });

      k.on('kernel:tick', () => {
        if (!battles.length) return;
        for (const bt of battles) {
          if (!bt.done) stepBattle(bt);
        }
        battles = battles.filter(bt => !bt.done);
        k.emit('battle:listUpdated', { battles });
      });
    }
  });
})();

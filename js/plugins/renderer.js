(() => {
  'use strict';

  const TIER_COLORS = ["#fff", "#dce3f0", "#62d6d0", "#52d18a", "#ffd400", "#ff5c77"];

  kernel.register('renderer', {
    init(k) {
      const cv = document.getElementById("v");
      const ctx = cv.getContext("2d");
      const mm = document.getElementById("mm");
      const mx = mm.getContext("2d");
      const vr = document.getElementById("vr");

      let world = null;
      let sim = null;
      let activeBattles = [];
      let storyMarkers = [];
      let dpr = 1;
      let zoom = 3;
      let S = 3;
      let camX = 0, camY = 0;
      let followCamera = true;
      let blinkOn = true;
      let fxList = [];
      let shakeTime = 0;
      let lastFrameTime = performance.now();
      let lastMmDraw = 0;

      setInterval(() => { blinkOn = !blinkOn; }, 480);

      function resize() {
        dpr = Math.max(1, Math.min(3, devicePixelRatio || 1));
        cv.width = Math.round(innerWidth * dpr);
        cv.height = Math.round(innerHeight * dpr);
        S = zoom * dpr;
      }

      function clampCam() {
        if (!world) return;
        const vw = cv.width / S, vh = cv.height / S;
        const maxW = world.W * world.TS, maxH = world.H * world.TS;
        camX = maxW <= vw ? (maxW - vw) / 2 : Math.max(0, Math.min(maxW - vw, camX));
        camY = maxH <= vh ? (maxH - vh) / 2 : Math.max(0, Math.min(maxH - vh, camY));
      }

      function setZoom(z) {
        z = Math.max(1, Math.min(6, z));
        if (z === zoom) return;
        const vw = cv.width / S, vh = cv.height / S;
        const cx = camX + vw / 2, cy = camY + vh / 2;
        zoom = z;
        S = zoom * dpr;
        camX = cx - cv.width / S / 2;
        camY = cy - cv.height / S / 2;
        clampCam();
      }

      function spawnFx({ type, x, y, text, color, sprite }) {
        fxList.push({
          type, x, y, text: text || "", color: color || "#ffd400", sprite: sprite || null,
          age: 0, maxAge: type === "ko" ? 0.95 : (type === "meteor" || type === "volcano" || type === "classup") ? 1.1 : 0.72
        });
        if (type === "ko" || type === "meteor" || type === "volcano" || type === "explosion") {
          shakeTime = 0.22;
        }
      }

      function drawMinimap() {
        if (!world) return;
        const base = world.getMinimapBase();
        if (base) mx.putImageData(base, 0, 0);

        const sx = 128 / world.W;
        const sy = 128 / world.H;

        // メイン★（水色）とサブ！（金）をミニマップにも表示
        for (const mk of storyMarkers) {
          mx.fillStyle = mk.kind === "main" ? "#55d6ff" : "#ffd400";
          mx.fillRect(Math.round(mk.x * sx) - 1, Math.round(mk.y * sy) - 1, 3, 3);
        }

        if (sim) {
          for (const h of sim.heroes) {
            if (!h.alive) continue;
            mx.fillStyle = h.isMain ? "#ffffff" : "#ff85a2";
            mx.fillRect(Math.round(h.x * sx) - 1, Math.round(h.y * sy) - 1, h.isMain ? 3 : 2, h.isMain ? 3 : 2);
          }
        }
      }

      function drawStrengthTag(sx, sy, power, isDanger, hp, maxHp, isInBattle) {
        if (zoom < 2) return;
        const tier = window.GAME_UTIL.calcTier(power);
        ctx.font = `800 ${Math.max(9, 2.2 * S)}px system-ui, sans-serif`;
        ctx.textAlign = "center";
        const tag = `${isDanger ? "☠" : ""}★${tier}`;
        ctx.fillStyle = "rgba(0,0,0,0.8)";
        ctx.fillText(tag, sx + dpr, sy + dpr);
        ctx.fillStyle = isDanger ? "#ff4a5a" : TIER_COLORS[tier];
        ctx.fillText(tag, sx, sy);

        if (isInBattle || (hp !== undefined && hp < maxHp)) {
          const bw = Math.round(10 * S), bh = Math.max(2, Math.round(1.4 * S));
          const pct = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
          ctx.fillStyle = "rgba(0,0,0,0.75)";
          ctx.fillRect(sx - bw / 2, sy + 2 * dpr, bw, bh);
          ctx.fillStyle = pct > 0.45 ? "#4cd97b" : pct > 0.2 ? "#f4c542" : "#ff4a5a";
          ctx.fillRect(sx - bw / 2, sy + 2 * dpr, Math.round(bw * pct), bh);
        }
      }

      function drawStoryMarkers(camPxX, camPxY, TS, now) {
        const bob = Math.sin(now * 0.008) * 3 * dpr;
        for (const mk of storyMarkers) {
          const sx = (mk.x * TS + 4) * S - camPxX;
          const sy = (mk.y * TS - 8) * S - camPxY + bob;
          ctx.save();
          if (mk.kind === "main") {
            ctx.font = `900 ${Math.max(12, 3.4 * S)}px system-ui, sans-serif`;
            const tw = ctx.measureText(mk.label).width + 12 * dpr;
            const bh = 18 * dpr;
            ctx.fillStyle = "#55d6ff";
            ctx.strokeStyle = "#0a1020";
            ctx.lineWidth = 2 * dpr;
            ctx.beginPath();
            ctx.roundRect(sx - tw / 2, sy - bh, tw, bh, 8 * dpr);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#0a1020";
            ctx.textAlign = "center";
            ctx.fillText(mk.label, sx, sy - 4 * dpr);
          } else {
            // 金色の丸「！」マーカー
            const r = Math.max(9, 2.8 * S);
            ctx.fillStyle = "#ffd400";
            ctx.strokeStyle = "#1a1204";
            ctx.lineWidth = 2 * dpr;
            ctx.beginPath();
            ctx.arc(sx, sy - r, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.font = `900 ${Math.max(12, 3.5 * S)}px system-ui, sans-serif`;
            ctx.fillStyle = "#1a1204";
            ctx.textAlign = "center";
            ctx.fillText("！", sx, sy - r + 4 * dpr);
          }
          ctx.restore();
        }
      }

      function drawActiveBattles(camPxX, camPxY, TS, now) {
        for (const bt of activeBattles) {
          if (bt.done) continue;
          const sx = (bt.x * TS + 4) * S - camPxX;
          const sy = (bt.y * TS + 5) * S - camPxY;
          const p = now * 0.012;

          ctx.save();
          if (bt.style === "mag" || bt.style === "dark") {
            ctx.strokeStyle = bt.style === "dark" ? "#c58bff" : "#55d6ff";
            ctx.lineWidth = 2.5 * dpr;
            ctx.beginPath();
            ctx.arc(sx, sy, (8 + Math.sin(p) * 3) * S, 0, Math.PI * 2);
            ctx.stroke();
          }
          for (let i = 0; i < 5; i++) {
            const ang = p + (i * Math.PI * 2) / 5;
            const rad = (4.5 + Math.sin(p * 1.6 + i) * 2.5) * S;
            const px = sx + Math.cos(ang) * rad;
            const py = sy + Math.sin(ang) * rad * 0.65;
            const r = (3.8 + (i % 2) * 1.4) * S;
            ctx.fillStyle = i % 2 === 0 ? "rgba(235, 224, 200, 0.72)" : "rgba(195, 180, 155, 0.68)";
            ctx.beginPath();
            ctx.arc(px, py, r, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = "#ffe066";
          for (let i = 0; i < 4; i++) {
            const ang = -p * 1.8 + i * 1.57;
            ctx.fillRect(sx + Math.cos(ang) * 7 * S, sy + Math.sin(ang) * 7 * S, 2.2 * dpr, 2.2 * dpr);
          }
          ctx.restore();
        }
      }

      function drawFx(camPxX, camPxY, TS, dt) {
        const next = [];
        for (const f of fxList) {
          f.age += dt;
          if (f.age > f.maxAge) continue;
          next.push(f);

          const t = f.age / f.maxAge;
          const sx = (f.x * TS + 4) * S - camPxX;
          const sy = (f.y * TS + 4) * S - camPxY;

          ctx.save();
          ctx.globalAlpha = Math.max(0, 1 - t);

          if (f.type === "ko") {
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 3 * dpr;
            ctx.beginPath();
            ctx.arc(sx, sy, (4 + t * 22) * S, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = "rgba(255,255,255,0.85)";
            for (let i = 0; i < 8; i++) {
              const a = (Math.PI * 2 * i) / 8;
              ctx.beginPath();
              ctx.arc(sx + Math.cos(a) * t * 18 * S, sy + Math.sin(a) * t * 18 * S, (3.2 * (1 - t)) * S, 0, Math.PI * 2);
              ctx.fill();
            }
            if (f.sprite && window.SPRITES) {
              const spr = f.sprite.jobId
                ? window.SPRITES.getJobSprite(f.sprite.jobId)
                : window.SPRITES.getMonsterSprite(f.sprite.monIdx || 0, f.sprite.rank || 0);
              ctx.save();
              ctx.translate(sx + t * 22 * S, sy - Math.sin(t * Math.PI) * 20 * S);
              ctx.rotate(t * Math.PI * 3);
              ctx.drawImage(spr, -6 * S, -6 * S, 12 * S, 12 * S);
              ctx.restore();
            }
          } else if (f.type === "clash") {
            ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.5 * dpr;
            ctx.beginPath();
            ctx.moveTo(sx - 7 * S, sy - 6 * S); ctx.lineTo(sx + 7 * S, sy + 6 * S);
            ctx.moveTo(sx + 7 * S, sy - 6 * S); ctx.lineTo(sx - 7 * S, sy + 6 * S);
            ctx.stroke();
          } else if (f.type === "magic" || f.type === "dark") {
            ctx.strokeStyle = f.color; ctx.lineWidth = 2.5 * dpr;
            ctx.beginPath(); ctx.arc(sx, sy, (4 + t * 16) * S, 0, Math.PI * 2); ctx.stroke();
          } else if (f.type === "classup" || f.type === "levelup" || f.type === "heal") {
            ctx.fillStyle = f.type === "heal" ? "rgba(76,217,123,0.42)" : "rgba(255,212,0,0.46)";
            ctx.fillRect(sx - 6 * S, sy - 42 * S, 12 * S, 48 * S);
          } else if (f.type === "meteor" || f.type === "volcano" || f.type === "explosion" || f.type === "ping") {
            ctx.strokeStyle = f.color; ctx.lineWidth = 3 * dpr;
            ctx.beginPath(); ctx.arc(sx, sy, (4 + t * 26) * S, 0, Math.PI * 2); ctx.stroke();
          }

          if (f.text) {
            ctx.font = `800 ${Math.max(11, 3.6 * S)}px system-ui, sans-serif`;
            ctx.textAlign = "center";
            ctx.fillStyle = "#000000";
            ctx.fillText(f.text, sx + dpr, sy - (9 + t * 15) * S + dpr);
            ctx.fillStyle = f.color;
            ctx.fillText(f.text, sx, sy - (9 + t * 15) * S);
          }
          ctx.restore();
        }
        fxList = next;
      }

      function frame(now) {
        const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
        lastFrameTime = now;

        if (world) {
          const { W, H, TS, CP, NC, getChunk } = world;
          const actorLerp = 1 - Math.exp(-8.0 * dt);
          const camLerp   = 1 - Math.exp(-5.5 * dt);

          if (sim) {
            for (const h of sim.heroes) { h.rx += (h.x - h.rx) * actorLerp; h.ry += (h.y - h.ry) * actorLerp; }
            for (const n of sim.npcs) { n.rx += (n.x - n.rx) * actorLerp; n.ry += (n.y - n.ry) * actorLerp; }
            for (const m of sim.monsters) { if (m.alive) { m.rx += (m.x - m.rx) * actorLerp; m.ry += (m.y - m.ry) * actorLerp; } }

            if (followCamera && sim.heroes[sim.focusIdx]) {
              const fh = sim.heroes[sim.focusIdx];
              const vw = cv.width / S, vh = cv.height / S;
              camX += (fh.rx * TS + 4 - vw / 2 - camX) * camLerp;
              camY += (fh.ry * TS + 4 - vh / 2 - camY) * camLerp;
            }
          }

          clampCam();
          let shX = 0, shY = 0;
          if (shakeTime > 0) {
            shakeTime = Math.max(0, shakeTime - dt);
            shX = (Math.random() - 0.5) * 6 * dpr;
            shY = (Math.random() - 0.5) * 6 * dpr;
          }

          const camPxX = Math.round(camX * S + shX);
          const camPxY = Math.round(camY * S + shY);
          const vw = cv.width / S, vh = cv.height / S;

          ctx.imageSmoothingEnabled = false;
          ctx.fillStyle = "#0b0b14";
          ctx.fillRect(0, 0, cv.width, cv.height);

          const c0 = Math.max(0, Math.floor(camX / CP));
          const c1 = Math.min(NC - 1, Math.floor((camX + vw) / CP));
          const r0 = Math.max(0, Math.floor(camY / CP));
          const r1 = Math.min(NC - 1, Math.floor((camY + vh) / CP));
          const chunkDrawSize = Math.ceil(CP * S) + 1;

          for (let cy = r0; cy <= r1; cy++) {
            for (let cx = c0; cx <= c1; cx++) {
              ctx.drawImage(getChunk(cx, cy), Math.floor(cx * CP * S - camPxX), Math.floor(cy * CP * S - camPxY), chunkDrawSize, chunkDrawSize);
            }
          }

          const t0 = Math.floor(camX / TS) - 3, t1 = Math.ceil((camX + vw) / TS) + 3;
          const u0 = Math.floor(camY / TS) - 3, u1 = Math.ceil((camY + vh) / TS) + 3;

          if (zoom >= (world.isTown ? 2 : 3)) {
            ctx.font = `800 ${Math.max(10, 2.5 * S)}px system-ui, sans-serif`;
            ctx.textAlign = "center";
            for (const lm of world.landmarks) {
              if (lm.x < t0 || lm.x > t1 || lm.y < u0 || lm.y > u1) continue;
              const sx = (lm.x * TS + 4) * S - camPxX;
              const sy = (lm.y * TS + 13) * S - camPxY;
              const tw = ctx.measureText(lm.name).width + 8 * dpr;
              const th = 13 * dpr;
              ctx.fillStyle = "rgba(14, 12, 24, 0.72)";
              ctx.fillRect(sx - tw / 2, sy - th + 3 * dpr, tw, th);
              ctx.fillStyle = lm.type === "home" || lm.type === "capital" ? "#ffe478" : (lm.type === "bandit" || lm.type === "pirate") ? "#ff9aa2" : "#e8f2ff";
              ctx.fillText(lm.name, sx, sy);
            }
          }

          if (sim && window.SPRITES) {
            const SP = window.SPRITES;
            const s12 = Math.round(12 * S);
            const mainPow = sim.heroes[0]?.power || 12;
            const fightingSet = new Set();
            activeBattles.forEach(bt => { fightingSet.add(bt.a); fightingSet.add(bt.b); });

            // NPC（父・母・先生・トマ・リリィ・師匠ら主要キャラは名前を表示）
            for (const n of sim.npcs) {
              if (n.rx < t0 || n.rx > t1 || n.ry < u0 || n.ry > u1) continue;
              const spr = SP.getJobSprite(n.jobId, undefined, { ring: n.isKey ? "#7de2ff" : SP.MK.neutral });
              const dx = Math.round((n.rx * TS - 2) * S - camPxX);
              const dy = Math.round((n.ry * TS - 2) * S - camPxY);
              ctx.drawImage(spr, dx, dy, s12, s12);
              if (n.isKey && n.name && zoom >= 3) {
                ctx.font = `700 ${Math.max(9, 2.2 * S)}px system-ui, sans-serif`;
                ctx.textAlign = "center";
                ctx.fillStyle = "rgba(0,0,0,0.8)";
                ctx.fillText(n.name, dx + s12 / 2 + dpr, dy - 1 * dpr);
                ctx.fillStyle = "#c8f0ff";
                ctx.fillText(n.name, dx + s12 / 2, dy - 2 * dpr);
              }
            }

            // モンスター
            for (const m of sim.monsters) {
              if (!m.alive || m.rx < t0 || m.rx > t1 || m.ry < u0 || m.ry > u1) continue;
              const inB = fightingSet.has(m);
              const jitter = inB ? Math.sin(now * 0.06) * 2.5 * S : 0;
              const spr = SP.getMonsterSprite(m.monIdx, m.rank, { ring: SP.MK.enemy });
              const sz = m.rank === 2 ? 15 : 12;
              const off = (sz - 8) / 2;
              const dx = Math.round((m.rx * TS - off) * S - camPxX + jitter);
              const dy = Math.round((m.ry * TS - off) * S - camPxY);
              ctx.drawImage(spr, dx, dy, Math.round(sz * S), Math.round(sz * S));
              drawStrengthTag(dx + (sz * S) / 2, dy - 2 * dpr, m.power, m.power > mainPow * 1.35, m.hp, m.maxHp, inB);
            }

            // メイン1 ＋ ライバル3
            for (const h of sim.heroes) {
              if (h.rx < t0 || h.rx > t1 || h.ry < u0 || h.ry > u1) continue;
              const inB = fightingSet.has(h);
              const jitter = inB ? Math.cos(now * 0.06) * 2.5 * S : 0;
              const isSel = h.slot === sim.focusIdx;
              const spr = SP.getJobSprite(h.jobId, undefined, {
                ring: h.isMain ? SP.MK.ally : SP.MK.rival,
                arrow: h.isMain && blinkOn,
                sel: isSel
              });
              const dx = Math.round((h.rx * TS - 2) * S - camPxX + jitter);
              const dy = Math.round((h.ry * TS - 2) * S - camPxY);
              ctx.drawImage(spr, dx, dy, s12, s12);
              drawStrengthTag(dx + s12 / 2, dy - 2 * dpr, h.power, false, h.hp, h.maxHp, inB);

              if (h.bubble) {
                const bx = dx + s12 / 2;
                const by = dy - 12 * dpr;
                ctx.font = `800 ${Math.max(10, 2.8 * S)}px system-ui, sans-serif`;
                const tw = ctx.measureText(h.bubble).width + 10 * dpr;
                const bh = 16 * dpr;
                ctx.fillStyle = "rgba(18,16,32,0.92)";
                ctx.strokeStyle = h.isMain ? "#55d6ff" : "#f4c542";
                ctx.lineWidth = 1.5 * dpr;
                ctx.beginPath();
                ctx.roundRect(bx - tw / 2, by - bh, tw, bh, 6 * dpr);
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle = "#ffffff";
                ctx.textAlign = "center";
                ctx.fillText(h.bubble, bx, by - 4 * dpr);
              }
            }
          }

          drawStoryMarkers(camPxX, camPxY, TS, now);
          drawActiveBattles(camPxX, camPxY, TS, now);
          drawFx(camPxX, camPxY, TS, dt);

          if (now - lastMmDraw > 200) { drawMinimap(); lastMmDraw = now; }
          const mw = 114;
          const mapPxW = W * TS, mapPxH = H * TS;
          vr.style.left = Math.max(0, (camX / mapPxW) * mw) + "px";
          vr.style.top = Math.max(0, (camY / mapPxH) * mw) + "px";
          vr.style.width = Math.min(mw, (vw / mapPxW) * mw) + "px";
          vr.style.height = Math.min(mw, (vh / mapPxH) * mw) + "px";
        }
        requestAnimationFrame(frame);
      }

      const pointers = new Map();
      let lastDist = 0, downX = 0, downY = 0, moved = false;
      const pDist = () => { const a = [...pointers.values()]; return Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); };

      cv.onpointerdown = e => {
        cv.setPointerCapture(e.pointerId);
        pointers.set(e.pointerId, [e.clientX, e.clientY]);
        if (pointers.size === 1) { downX = e.clientX; downY = e.clientY; moved = false; }
        if (pointers.size === 2) { lastDist = pDist(); moved = true; }
      };
      cv.onpointermove = e => {
        const o = pointers.get(e.pointerId);
        if (!o) return;
        if (pointers.size === 1) {
          const dx = e.clientX - o[0], dy = e.clientY - o[1];
          if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) { moved = true; followCamera = false; }
          camX -= (dx * dpr) / S;
          camY -= (dy * dpr) / S;
        }
        pointers.set(e.pointerId, [e.clientX, e.clientY]);
        if (pointers.size === 2 && lastDist) {
          const d = pDist();
          if (d / lastDist > 1.28) { setZoom(zoom + 1); lastDist = d; }
          else if (d / lastDist < 0.78) { setZoom(zoom - 1); lastDist = d; }
        }
      };
      cv.onpointerup = cv.onpointercancel = e => {
        if (!moved && pointers.size === 1 && world) {
          const tx = Math.floor((camX + (e.clientX * dpr) / S) / world.TS);
          const ty = Math.floor((camY + (e.clientY * dpr) / S) / world.TS);
          k.emit('sim:setManualTarget', { x: tx, y: ty });
        }
        pointers.delete(e.pointerId);
        lastDist = 0;
      };
      cv.onwheel = e => { e.preventDefault(); setZoom(zoom + (e.deltaY < 0 ? 1 : -1)); };

      document.getElementById("mw").onpointerdown = e => {
        if (e.target.id === "btn-recenter" || !world) return;
        followCamera = false;
        const r = e.currentTarget.getBoundingClientRect();
        camX = ((e.clientX - r.left) / r.width) * world.W * world.TS - cv.width / S / 2;
        camY = ((e.clientY - r.top) / r.height) * world.H * world.TS - cv.height / S / 2;
      };

      k.on('world:ready', w => { world = w; drawMinimap(); });
      k.on('world:territoryChanged', () => drawMinimap());
      k.on('sim:updated', s => { sim = s; });
      k.on('story:updated', st => { storyMarkers = st.markers || []; drawMinimap(); });
      k.on('battle:listUpdated', ({ battles }) => { activeBattles = battles || []; });
      k.on('fx:spawn', fx => spawnFx(fx));
      k.on('camera:zoom', ({ delta }) => setZoom(zoom + delta));
      k.on('camera:focus', ({ x, y, instant }) => {
        followCamera = true;
        if (instant && world) {
          camX = x * world.TS + 4 - cv.width / S / 2;
          camY = y * world.TS + 4 - cv.height / S / 2;
          clampCam();
        }
      });

      addEventListener("resize", resize);
      resize();
      requestAnimationFrame(frame);
    }
  });
})();

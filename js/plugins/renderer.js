(() => {
  'use strict';

  kernel.register('renderer', {
    init(k) {
      const cv = document.getElementById("v");
      const ctx = cv.getContext("2d");
      const mm = document.getElementById("mm");
      const mx = mm.getContext("2d");
      const vr = document.getElementById("vr");

      let world = null;
      let sim = null;
      let dpr = 1;
      let zoom = 4;
      let S = 4;
      let camX = 0, camY = 0; // サブピクセル精度（ワールド座標で丸めない！）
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
        camX = Math.max(0, Math.min(maxW - vw, camX));
        camY = Math.max(0, Math.min(maxH - vh, camY));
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

      function spawnFx({ type, x, y, text, color }) {
        fxList.push({
          type, x, y, text: text || "", color: color || "#ffd400",
          age: 0, maxAge: (type === "meteor" || type === "volcano" || type === "classup") ? 1.15 : 0.75
        });
        if (type === "meteor" || type === "volcano" || type === "explosion" || type === "classup") {
          shakeTime = 0.25;
        }
      }

      function drawMinimap() {
        if (!world) return;
        const base = world.getMinimapBase();
        if (base) mx.putImageData(base, 0, 0);

        // 隕石跡（ピンク点）と火山（橙点）
        for (const lm of world.landmarks) {
          if (lm.type === "meteor") {
            mx.fillStyle = "#ff6b81";
            mx.fillRect((lm.x >> 2) - 1, (lm.y >> 2) - 1, 3, 3);
          } else if (lm.type === "volcano") {
            mx.fillStyle = "#ff7b29";
            mx.fillRect((lm.x >> 2) - 1, (lm.y >> 2) - 1, 2, 2);
          }
        }

        if (sim) {
          mx.fillStyle = "#ff2d2d";
          for (const d of sim.dragons) {
            if (d.alive) mx.fillRect((d.x >> 2) - 1, (d.y >> 2) - 1, 3, 3);
          }
          for (const h of sim.heroes) {
            if (!h.alive) continue;
            mx.fillStyle = h.isMain ? "#ffffff" : "#ffd400";
            mx.fillRect((h.x >> 2) - 1, (h.y >> 2) - 1, h.isMain ? 3 : 2, h.isMain ? 3 : 2);
          }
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

          if (f.type === "meteor") {
            // 斜め上空から隕石が降下し着弾衝撃波
            const fly = Math.max(0, 1 - t * 3);
            ctx.strokeStyle = "#ff85a2";
            ctx.lineWidth = Math.max(3, 5 * S * (1 - t));
            ctx.beginPath();
            ctx.moveTo(sx + 60 * S * fly, sy - 90 * S * fly);
            ctx.lineTo(sx, sy);
            ctx.stroke();
            ctx.fillStyle = "rgba(255,90,120,0.5)";
            ctx.beginPath();
            ctx.arc(sx, sy, (8 + t * 34) * S, 0, Math.PI * 2);
            ctx.fill();
          } else if (f.type === "volcano") {
            ctx.fillStyle = "rgba(255,100,40,0.48)";
            ctx.beginPath();
            ctx.arc(sx, sy, (6 + t * 30) * S, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "#ffdd55";
            ctx.lineWidth = 2.5 * dpr;
            ctx.beginPath();
            ctx.arc(sx, sy, (10 + t * 24) * S, 0, Math.PI * 2);
            ctx.stroke();
          } else if (f.type === "magic") {
            ctx.strokeStyle = f.color;
            ctx.lineWidth = 2.5 * dpr;
            ctx.beginPath();
            ctx.arc(sx, sy, (4 + t * 18) * S, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = f.color;
            for (let i = 0; i < 6; i++) {
              const a = (Math.PI * 2 * i) / 6 + t * 4;
              ctx.fillRect(sx + Math.cos(a) * t * 14 * S, sy + Math.sin(a) * t * 14 * S, 2 * dpr, 2 * dpr);
            }
          } else if (f.type === "classup" || f.type === "levelup" || f.type === "heal") {
            const col = f.type === "heal" ? "rgba(76,217,123,0.42)" : f.type === "classup" ? "rgba(255,212,0,0.48)" : "rgba(85,214,255,0.4)";
            ctx.fillStyle = col;
            ctx.fillRect(sx - 6 * S * (1 - t * 0.3), sy - 44 * S, 12 * S * (1 - t * 0.3), 50 * S);
            ctx.strokeStyle = f.color;
            ctx.lineWidth = 2 * dpr;
            ctx.beginPath();
            ctx.arc(sx, sy, (4 + t * 16) * S, 0, Math.PI * 2);
            ctx.stroke();
          } else if (f.type === "explosion" || f.type === "ping") {
            ctx.strokeStyle = f.color;
            ctx.lineWidth = 2.5 * dpr;
            ctx.beginPath();
            ctx.arc(sx, sy, (3 + t * 20) * S, 0, Math.PI * 2);
            ctx.stroke();
          } else if (f.type === "slash") {
            ctx.strokeStyle = f.color || "#ffffff";
            ctx.lineWidth = 2.5 * dpr;
            ctx.beginPath();
            ctx.moveTo(sx - 7 * S, sy - 7 * S);
            ctx.lineTo(sx + 7 * S, sy + 7 * S);
            ctx.stroke();
          }

          if (f.text) {
            ctx.font = `800 ${Math.max(11, 3.8 * S)}px system-ui, sans-serif`;
            ctx.textAlign = "center";
            ctx.fillStyle = "#000000";
            ctx.fillText(f.text, sx + dpr, sy - (8 + t * 16) * S + dpr);
            ctx.fillStyle = f.color;
            ctx.fillText(f.text, sx, sy - (8 + t * 16) * S);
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
          // フレームレート非依存の滑らかな補間係数
          const actorLerp = 1 - Math.exp(-7.5 * dt);
          const camLerp   = 1 - Math.exp(-5.5 * dt);

          if (sim) {
            for (const h of sim.heroes) { h.rx += (h.x - h.rx) * actorLerp; h.ry += (h.y - h.ry) * actorLerp; }
            for (const n of sim.npcs) { n.rx += (n.x - n.rx) * actorLerp; n.ry += (n.y - n.ry) * actorLerp; }
            for (const m of sim.monsters) { if (m.alive) { m.rx += (m.x - m.rx) * actorLerp; m.ry += (m.y - m.ry) * actorLerp; } }
            for (const d of sim.dragons) { if (d.alive) { d.rx += (d.x - d.rx) * actorLerp * 0.7; d.ry += (d.y - d.ry) * actorLerp * 0.7; } }

            if (followCamera && sim.heroes[sim.focusIdx]) {
              const fh = sim.heroes[sim.focusIdx];
              const vw = cv.width / S, vh = cv.height / S;
              const targetCamX = fh.rx * TS + 4 - vw / 2;
              const targetCamY = fh.ry * TS + 4 - vh / 2;
              camX += (targetCamX - camX) * camLerp;
              camY += (targetCamY - camY) * camLerp;
            }
          }

          clampCam();
          let shX = 0, shY = 0;
          if (shakeTime > 0) {
            shakeTime = Math.max(0, shakeTime - dt);
            shX = (Math.random() - 0.5) * 6 * dpr;
            shY = (Math.random() - 0.5) * 6 * dpr;
          }

          // ★ガタつき防止の核心：ワールド座標ではなく最終スクリーン物理ピクセル単位(1px)で整列
          const camPxX = Math.round(camX * S + shX);
          const camPxY = Math.round(camY * S + shY);
          const vw = cv.width / S, vh = cv.height / S;

          ctx.imageSmoothingEnabled = false;
          ctx.fillStyle = "#0b0b14";
          ctx.fillRect(0, 0, cv.width, cv.height);

          // 1. チャンク描画（1pxオーバーラップで継ぎ目ゼロ＆ヌルヌル移動）
          const c0 = Math.max(0, Math.floor(camX / CP));
          const c1 = Math.min(NC - 1, Math.floor((camX + vw) / CP));
          const r0 = Math.max(0, Math.floor(camY / CP));
          const r1 = Math.min(NC - 1, Math.floor((camY + vh) / CP));
          const chunkDrawSize = Math.ceil(CP * S) + 1;

          for (let cy = r0; cy <= r1; cy++) {
            for (let cx = c0; cx <= c1; cx++) {
              const dx = Math.floor(cx * CP * S - camPxX);
              const dy = Math.floor(cy * CP * S - camPxY);
              ctx.drawImage(getChunk(cx, cy), dx, dy, chunkDrawSize, chunkDrawSize);
            }
          }

          const t0 = Math.floor(camX / TS) - 3, t1 = Math.ceil((camX + vw) / TS) + 3;
          const u0 = Math.floor(camY / TS) - 3, u1 = Math.ceil((camY + vh) / TS) + 3;

          // 2. 拠点ラベル
          if (zoom >= 3) {
            ctx.font = `700 ${Math.max(10, 2.6 * S)}px system-ui, sans-serif`;
            ctx.textAlign = "center";
            for (const lm of world.landmarks) {
              if (lm.x < t0 || lm.x > t1 || lm.y < u0 || lm.y > u1) continue;
              const sx = (lm.x * TS + 4) * S - camPxX;
              const sy = (lm.y * TS + 14) * S - camPxY;
              ctx.fillStyle = "rgba(0,0,0,0.78)";
              ctx.fillText(lm.name, sx + dpr, sy + dpr);
              ctx.fillStyle = lm.type === "capital" ? "#ffe478" : lm.type === "meteor" ? "#ff85a2" : lm.type === "volcano" ? "#ff9f43" : "#e8f0ff";
              ctx.fillText(lm.name, sx, sy);
            }
          }

          if (sim && window.SPRITES) {
            const SP = window.SPRITES;
            const s12 = Math.round(12 * S);

            // 3. 中立NPC
            for (const n of sim.npcs) {
              if (n.rx < t0 || n.rx > t1 || n.ry < u0 || n.ry > u1) continue;
              const spr = SP.getJobSprite(n.jobId, undefined, { ring: SP.MK.neutral });
              ctx.drawImage(spr, Math.round((n.rx * TS - 2) * S - camPxX), Math.round((n.ry * TS - 2) * S - camPxY), s12, s12);
            }

            // 4. モンスター
            for (const m of sim.monsters) {
              if (!m.alive || m.rx < t0 || m.rx > t1 || m.ry < u0 || m.ry > u1) continue;
              const spr = SP.getMonsterSprite(m.monIdx, m.rank, { ring: SP.MK.enemy });
              const sz = m.rank === 2 ? 15 : 12;
              const off = (sz - 8) / 2;
              ctx.drawImage(spr, Math.round((m.rx * TS - off) * S - camPxX), Math.round((m.ry * TS - off) * S - camPxY), Math.round(sz * S), Math.round(sz * S));
            }

            // 5. 16×16 ドラゴン
            for (const dr of sim.dragons) {
              if (!dr.alive || dr.rx < t0 || dr.rx > t1 || dr.ry < u0 || dr.ry > u1) continue;
              const dc = SP.DRAGON_CANVAS[dr.rank] || SP.DRAGON_CANVAS[1];
              const bob = Math.sin(now * 0.008) * 1.4;
              ctx.drawImage(dc, Math.round((dr.rx * TS - 6) * S - camPxX), Math.round((dr.ry * TS - 8 + bob) * S - camPxY), Math.round(20 * S), Math.round(20 * S));
            }

            // 6. メイン1 ＋ ライバル3
            for (const h of sim.heroes) {
              if (h.rx < t0 || h.rx > t1 || h.ry < u0 || h.ry > u1) continue;
              const isSel = h.slot === sim.focusIdx;
              const spr = SP.getJobSprite(h.jobId, undefined, {
                ring: h.isMain ? SP.MK.ally : SP.MK.rival,
                arrow: h.isMain && blinkOn,
                sel: isSel
              });
              const sx = Math.round((h.rx * TS - 2) * S - camPxX);
              const sy = Math.round((h.ry * TS - 2) * S - camPxY);
              ctx.save();
              if (!h.alive) ctx.globalAlpha = 0.45;
              ctx.drawImage(spr, sx, sy, s12, s12);
              ctx.restore();

              if (h.bubble) {
                const bx = (h.rx * TS + 4) * S - camPxX;
                const by = (h.ry * TS - 6) * S - camPxY;
                ctx.font = `800 ${Math.max(10, 3.0 * S)}px system-ui, sans-serif`;
                const tw = ctx.measureText(h.bubble).width + 10 * dpr;
                const bh = 16 * dpr;
                ctx.fillStyle = "rgba(18,16,32,0.9)";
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

          drawFx(camPxX, camPxY, TS, dt);

          // ミニマップの赤枠更新（ミニマップ本体は200ms間隔で間引き更新）
          if (now - lastMmDraw > 200) {
            drawMinimap();
            lastMmDraw = now;
          }
          const mw = 114;
          vr.style.left = (camX / (W * TS)) * mw + "px";
          vr.style.top = (camY / (H * TS)) * mw + "px";
          vr.style.width = Math.min(mw, (vw / (W * TS)) * mw) + "px";
          vr.style.height = Math.min(mw, (vh / (H * TS)) * mw) + "px";
        }
        requestAnimationFrame(frame);
      }

      // ドラッグパン・ピンチズーム・タップ誘導
      const pointers = new Map();
      let lastDist = 0, downX = 0, downY = 0, moved = false;
      const pDist = () => {
        const a = [...pointers.values()];
        return Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]);
      };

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
          if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) {
            moved = true;
            followCamera = false;
          }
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

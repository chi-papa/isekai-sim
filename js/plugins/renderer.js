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
      let zoom = 4; // 1タイル32px（ドット絵が映える観察ズーム）
      let S = 4;
      let camX = 0, camY = 0;
      let followCamera = true;
      let blinkOn = true;
      let fxList = []; // パーティクル＆フローティング文字
      let shakeFrames = 0;

      setInterval(() => { blinkOn = !blinkOn; }, 480);

      function resize() {
        dpr = Math.max(1, Math.round(devicePixelRatio || 1));
        cv.width = innerWidth * dpr;
        cv.height = innerHeight * dpr;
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
          age: 0, maxAge: type === "thunder" || type === "classup" ? 55 : 40
        });
        if (type === "thunder" || type === "explosion" || type === "classup") {
          shakeFrames = 12;
        }
      }

      function drawMinimap() {
        if (!world) return;
        const base = world.getMinimapBase();
        if (base) mx.putImageData(base, 0, 0);

        if (sim) {
          // ドラゴン（赤点）
          mx.fillStyle = "#ff2d2d";
          for (const d of sim.dragons) {
            if (d.alive) mx.fillRect((d.x >> 2) - 1, (d.y >> 2) - 1, 3, 3);
          }
          // ライバル（黄点）と主役（白点）
          for (const h of sim.heroes) {
            if (!h.alive) continue;
            mx.fillStyle = h.isMain ? "#ffffff" : "#ffd400";
            mx.fillRect((h.x >> 2) - 1, (h.y >> 2) - 1, h.isMain ? 3 : 2, h.isMain ? 3 : 2);
          }
        }
      }

      function drawFx(ix, iy, TS) {
        const next = [];
        for (const f of fxList) {
          f.age++;
          if (f.age > f.maxAge) continue;
          next.push(f);

          const t = f.age / f.maxAge;
          const sx = (f.x * TS + 4 - ix) * S;
          const sy = (f.y * TS + 4 - iy) * S;

          ctx.save();
          ctx.globalAlpha = 1 - t;

          if (f.type === "thunder") {
            ctx.strokeStyle = "#fff3a0";
            ctx.lineWidth = Math.max(2, 3 * S * (1 - t));
            ctx.beginPath();
            ctx.moveTo(sx, 0);
            ctx.lineTo(sx - 8 * S, sy * 0.45);
            ctx.lineTo(sx + 6 * S, sy * 0.72);
            ctx.lineTo(sx, sy);
            ctx.stroke();
            ctx.fillStyle = "rgba(255,240,140,0.5)";
            ctx.beginPath();
            ctx.arc(sx, sy, (8 + t * 22) * S, 0, Math.PI * 2);
            ctx.fill();
          } else if (f.type === "classup" || f.type === "levelup" || f.type === "heal") {
            const col = f.type === "heal" ? "rgba(76,217,123,0.45)" : f.type === "classup" ? "rgba(255,212,0,0.48)" : "rgba(85,214,255,0.4)";
            ctx.fillStyle = col;
            ctx.fillRect(sx - 6 * S * (1 - t * 0.4), sy - 50 * S, 12 * S * (1 - t * 0.4), 56 * S);
            ctx.strokeStyle = f.color;
            ctx.lineWidth = 2 * dpr;
            ctx.beginPath();
            ctx.arc(sx, sy, (4 + t * 18) * S, 0, Math.PI * 2);
            ctx.stroke();
          } else if (f.type === "explosion" || f.type === "ping") {
            ctx.strokeStyle = f.color;
            ctx.lineWidth = 2.5 * dpr;
            ctx.beginPath();
            ctx.arc(sx, sy, (3 + t * 20) * S, 0, Math.PI * 2);
            ctx.stroke();
          } else if (f.type === "slash") {
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 2.2 * dpr;
            ctx.beginPath();
            ctx.moveTo(sx - 7 * S, sy - 7 * S);
            ctx.lineTo(sx + 7 * S, sy + 7 * S);
            ctx.stroke();
          }

          if (f.text) {
            ctx.font = `800 ${Math.max(11, 4.2 * S)}px system-ui, sans-serif`;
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

      function frame() {
        if (world) {
          const { W, H, TS, CP, NC, getChunk } = world;

          // 滑らかな移動補間
          if (sim) {
            for (const h of sim.heroes) { h.rx += (h.x - h.rx) * 0.16; h.ry += (h.y - h.ry) * 0.16; }
            for (const n of sim.npcs) { n.rx += (n.x - n.rx) * 0.14; n.ry += (n.y - n.ry) * 0.14; }
            for (const m of sim.monsters) { if (m.alive) { m.rx += (m.x - m.rx) * 0.14; m.ry += (m.y - m.ry) * 0.14; } }
            for (const d of sim.dragons) { if (d.alive) { d.rx += (d.x - d.rx) * 0.1; d.ry += (d.y - d.ry) * 0.1; } }

            // 追従カメラ（観察中のキャラへスッと追従）
            if (followCamera && sim.heroes[sim.focusIdx]) {
              const fh = sim.heroes[sim.focusIdx];
              const vw = cv.width / S, vh = cv.height / S;
              const targetCamX = fh.rx * TS + 4 - vw / 2;
              const targetCamY = fh.ry * TS + 4 - vh / 2;
              camX += (targetCamX - camX) * 0.12;
              camY += (targetCamY - camY) * 0.12;
            }
          }

          clampCam();
          const shakeX = shakeFrames > 0 ? ((Math.random() - 0.5) * 4) : 0;
          const shakeY = shakeFrames > 0 ? ((Math.random() - 0.5) * 4) : 0;
          if (shakeFrames > 0) shakeFrames--;

          const ix = Math.round(camX + shakeX);
          const iy = Math.round(camY + shakeY);
          const vw = cv.width / S, vh = cv.height / S;

          ctx.imageSmoothingEnabled = false;
          ctx.fillStyle = "#0b0b14";
          ctx.fillRect(0, 0, cv.width, cv.height);

          // 1. チャンク描画（地形＋領土＋国境線＋拠点）
          const c0 = Math.max(0, Math.floor(ix / CP));
          const c1 = Math.min(NC - 1, Math.floor((ix + vw) / CP));
          const r0 = Math.max(0, Math.floor(iy / CP));
          const r1 = Math.min(NC - 1, Math.floor((iy + vh) / CP));
          for (let cy = r0; cy <= r1; cy++) {
            for (let cx = c0; cx <= c1; cx++) {
              ctx.drawImage(getChunk(cx, cy), (cx * CP - ix) * S, (cy * CP - iy) * S, CP * S, CP * S);
            }
          }

          const t0 = Math.floor(ix / TS) - 3, t1 = Math.ceil((ix + vw) / TS) + 3;
          const u0 = Math.floor(iy / TS) - 3, u1 = Math.ceil((iy + vh) / TS) + 3;

          // 2. 拠点ラベル（ズーム3以上で表示）
          if (zoom >= 3) {
            ctx.font = `700 ${Math.max(10, 2.7 * S)}px system-ui, sans-serif`;
            ctx.textAlign = "center";
            for (const lm of world.landmarks) {
              if (lm.x < t0 || lm.x > t1 || lm.y < u0 || lm.y > u1) continue;
              const sx = (lm.x * TS + 4 - ix) * S;
              const sy = (lm.y * TS + 14 - iy) * S;
              ctx.fillStyle = "rgba(0,0,0,0.75)";
              ctx.fillText(lm.name, sx + dpr, sy + dpr);
              ctx.fillStyle = lm.type === "capital" ? "#ffe478" : "#e8f0ff";
              ctx.fillText(lm.name, sx, sy);
            }
          }

          if (sim && window.SPRITES) {
            const SP = window.SPRITES;

            // 3. 中立NPC（12×12 灰リング）
            for (const n of sim.npcs) {
              if (n.rx < t0 || n.rx > t1 || n.ry < u0 || n.ry > u1) continue;
              const spr = SP.getJobSprite(n.jobId, undefined, { ring: SP.MK.neutral });
              ctx.drawImage(spr, (n.rx * TS - 2 - ix) * S, (n.ry * TS - 2 - iy) * S, 12 * S, 12 * S);
            }

            // 4. モンスター（12×12 赤リング、ボスはやや大きめ）
            for (const m of sim.monsters) {
              if (!m.alive || m.rx < t0 || m.rx > t1 || m.ry < u0 || m.ry > u1) continue;
              const spr = SP.getMonsterSprite(m.monIdx, m.rank, { ring: SP.MK.enemy });
              const sz = m.rank === 2 ? 15 : 12;
              const off = (sz - 8) / 2;
              ctx.drawImage(spr, (m.rx * TS - off - ix) * S, (m.ry * TS - off - iy) * S, sz * S, sz * S);
            }

            // 5. 16×16 ドラゴン
            for (const dr of sim.dragons) {
              if (!dr.alive || dr.rx < t0 || dr.rx > t1 || dr.ry < u0 || dr.ry > u1) continue;
              const dc = SP.DRAGON_CANVAS[dr.rank] || SP.DRAGON_CANVAS[1];
              const bob = Math.sin(Date.now() * 0.008) * 1.5;
              ctx.drawImage(dc, (dr.rx * TS - 6 - ix) * S, (dr.ry * TS - 8 + bob - iy) * S, 20 * S, 20 * S);
            }

            // 6. メイン1（水色リング＋赤い▼点滅）＋ライバル3（黄リング＋選択時は白枠）
            for (const h of sim.heroes) {
              if (h.rx < t0 || h.rx > t1 || h.ry < u0 || h.ry > u1) continue;
              const isSel = h.slot === sim.focusIdx;
              const spr = SP.getJobSprite(h.jobId, undefined, {
                ring: h.isMain ? SP.MK.ally : SP.MK.rival,
                arrow: h.isMain && blinkOn,
                sel: isSel
              });
              const sx = (h.rx * TS - 2 - ix) * S;
              const sy = (h.ry * TS - 2 - iy) * S;
              ctx.save();
              if (!h.alive) ctx.globalAlpha = 0.45;
              ctx.drawImage(spr, sx, sy, 12 * S, 12 * S);
              ctx.restore();

              // 吹き出し（アイコン＆短いラベル）
              if (h.bubble) {
                const bx = (h.rx * TS + 4 - ix) * S;
                const by = (h.ry * TS - 6 - iy) * S;
                ctx.font = `800 ${Math.max(10, 3.2 * S)}px system-ui, sans-serif`;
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

          // 7. エフェクト描画
          drawFx(ix, iy, TS);

          // 8. ミニマップ赤枠更新
          const mw = 114;
          vr.style.left = (ix / (W * TS)) * mw + "px";
          vr.style.top = (iy / (H * TS)) * mw + "px";
          vr.style.width = Math.min(mw, (vw / (W * TS)) * mw) + "px";
          vr.style.height = Math.min(mw, (vh / (H * TS)) * mw) + "px";
        }
        requestAnimationFrame(frame);
      }

      // ===== ドラッグパン・ピンチズーム・タップ移動 =====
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
          // 画面タップで主役の目的地を指定
          const tx = Math.floor((camX + (e.clientX * dpr) / S) / world.TS);
          const ty = Math.floor((camY + (e.clientY * dpr) / S) / world.TS);
          k.emit('sim:setManualTarget', { x: tx, y: ty });
        }
        pointers.delete(e.pointerId);
        lastDist = 0;
      };
      cv.onwheel = e => { e.preventDefault(); setZoom(zoom + (e.deltaY < 0 ? 1 : -1)); };

      // ミニマップタップでカメラジャンプ
      document.getElementById("mw").onpointerdown = e => {
        if (e.target.id === "btn-recenter" || !world) return;
        followCamera = false;
        const r = e.currentTarget.getBoundingClientRect();
        camX = ((e.clientX - r.left) / r.width) * world.W * world.TS - cv.width / S / 2;
        camY = ((e.clientY - r.top) / r.height) * world.H * world.TS - cv.height / S / 2;
      };

      // イベント購読
      k.on('world:ready', w => { world = w; drawMinimap(); });
      k.on('world:territoryChanged', () => drawMinimap());
      k.on('sim:updated', s => { sim = s; drawMinimap(); });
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

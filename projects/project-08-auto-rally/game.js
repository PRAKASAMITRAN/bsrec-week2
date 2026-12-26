(() => {
  "use strict";

  const STORAGE_KEY = "bsrec_auto_rally_v1";
  const TOTAL_LAPS = 3;
  const LAP_DISTANCE = 1800; // world units per lap
  const TOTAL_RACE_DISTANCE = TOTAL_LAPS * LAP_DISTANCE;

  function formatRaceTime(ms) {
    const safe = Math.max(0, Math.round(ms || 0));
    const totalTenths = Math.floor(safe / 100);
    const tenths = totalTenths % 10;
    const totalSec = Math.floor(totalTenths / 10);
    const mins = Math.floor(totalSec / 60);
    const secs = String(totalSec % 60).padStart(2, "0");
    return `${mins}:${secs}.${tenths}`;
  }

  function computeLapFromDistance(distance) {
    return Math.min(TOTAL_LAPS, Math.floor(Math.max(0, distance) / LAP_DISTANCE) + 1);
  }

  function checkItemCollision(playerX, itemLaneX, itemZ, hitRadius = 0.23) {
    if (itemZ < 0.84 || itemZ > 0.99) return false;
    return Math.abs(playerX - itemLaneX) < hitRadius;
  }

  /* -------------------- Web Audio Sound Synthesizer -------------------- */

  class SoundFX {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    init() {
      if (!this.ctx && typeof window !== "undefined") {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    }

    tone(freq, duration, type = "sine", gainVal = 0.12, slideTo = null) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    }

    coin() {
      this.tone(880, 0.08, "triangle", 0.12, 1320);
    }

    powerup() {
      this.tone(440, 0.22, "sawtooth", 0.1, 980);
    }

    crash() {
      this.tone(170, 0.24, "square", 0.14, 65);
    }

    lap() {
      this.tone(523, 0.12, "triangle", 0.14);
      setTimeout(() => this.tone(659, 0.16, "triangle", 0.14), 100);
    }

    finish() {
      [523, 659, 784, 1046].forEach((f, idx) => {
        setTimeout(() => this.tone(f, 0.18, "triangle", 0.15), idx * 110);
      });
    }
  }

  /* -------------------- Browser Game Loop -------------------- */

  if (typeof document !== "undefined") {
    const canvas = document.getElementById("gameCanvas");
    const ctx = canvas.getContext("2d");

    const els = {
      hudCoins: document.getElementById("hudCoins"),
      hudLap: document.getElementById("hudLap"),
      hudTimer: document.getElementById("hudTimer"),
      muteBtn: document.getElementById("muteBtn"),
      powerupPill: document.getElementById("powerupPill"),
      startOverlay: document.getElementById("startOverlay"),
      startBestTime: document.getElementById("startBestTime"),
      startRaceBtn: document.getElementById("startRaceBtn"),
      finishOverlay: document.getElementById("finishOverlay"),
      finishBadge: document.getElementById("finishBadge"),
      finishTimeDisplay: document.getElementById("finishTimeDisplay"),
      finishStatsText: document.getElementById("finishStatsText"),
      finishBestTime: document.getElementById("finishBestTime"),
      raceAgainBtn: document.getElementById("raceAgainBtn"),
      btnLeft: document.getElementById("btnLeft"),
      btnRight: document.getElementById("btnRight"),
      btnBrake: document.getElementById("btnBrake")
    };

    const sfx = new SoundFX();
    let prefs = loadPrefs();
    sfx.muted = Boolean(prefs.muted);
    updateMuteButton();

    const input = { left: false, right: false, brake: false };
    let state = null;
    let rafId = null;
    let lastTs = 0;

    function loadPrefs() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) return JSON.parse(raw);
      } catch (_) {}
      return { bestTimeMs: null, muted: false };
    }

    function savePrefs() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
      } catch (_) {}
    }

    function updateMuteButton() {
      els.muteBtn.textContent = sfx.muted ? "🔇" : "🔊";
    }

    function createInitialRaceState() {
      return {
        running: true,
        distance: 0,
        speed: 180, // world units / sec
        playerX: 0, // -1 .. +1 across road width
        steerTilt: 0,
        coins: 0,
        lap: 1,
        elapsedMs: 0,
        nitroTimer: 0,
        shieldActive: false,
        stunTimer: 0,
        shakeTimer: 0,
        spawnCursor: 220,
        entities: [] // { type: 'coin' | 'cone' | 'nitro' | 'shield', laneX, worldZ }
      };
    }

    function spawnAhead(st) {
      while (st.spawnCursor < st.distance + 950) {
        const lanes = [-0.62, 0, 0.62];
        const laneX = lanes[Math.floor(Math.random() * lanes.length)];
        const roll = Math.random();
        let type = "coin";
        if (roll > 0.88) type = Math.random() > 0.45 ? "nitro" : "shield";
        else if (roll > 0.5) type = "cone";

        st.entities.push({
          type,
          laneX,
          worldZ: st.spawnCursor,
          collected: false
        });
        st.spawnCursor += 110 + Math.random() * 85;
      }
      st.entities = st.entities.filter((e) => !e.collected && e.worldZ > st.distance - 60);
    }

    function startRace() {
      sfx.init();
      state = createInitialRaceState();
      els.startOverlay.hidden = true;
      els.finishOverlay.hidden = true;
      els.powerupPill.hidden = true;
      lastTs = performance.now();
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(loop);
    }

    function finishRace() {
      state.running = false;
      sfx.finish();
      const timeMs = Math.round(state.elapsedMs);
      const isNewRecord = prefs.bestTimeMs === null || timeMs < prefs.bestTimeMs;
      if (isNewRecord) {
        prefs.bestTimeMs = timeMs;
        savePrefs();
      }
      els.finishBadge.textContent = isNewRecord ? "NEW BEST TIME!" : "RACE COMPLETE!";
      els.finishTimeDisplay.textContent = formatRaceTime(timeMs);
      els.finishStatsText.textContent = `3 Laps · Coins collected: ${state.coins}`;
      els.finishBestTime.textContent = formatRaceTime(prefs.bestTimeMs);
      els.powerupPill.hidden = true;
      els.finishOverlay.hidden = false;
    }

    function update(dt) {
      if (!state || !state.running) return;
      state.elapsedMs += dt * 1000;

      // Speed & power-ups
      if (state.nitroTimer > 0) state.nitroTimer = Math.max(0, state.nitroTimer - dt);
      if (state.stunTimer > 0) state.stunTimer = Math.max(0, state.stunTimer - dt);
      if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - dt);

      let targetSpeed = 315;
      if (input.brake) targetSpeed = 165;
      if (state.nitroTimer > 0) targetSpeed = 485;
      if (state.stunTimer > 0) targetSpeed = 130;

      state.speed += (targetSpeed - state.speed) * Math.min(1, dt * 4.5);
      state.distance += state.speed * dt;

      // Steering
      const steerDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      state.playerX = Math.max(-0.85, Math.min(0.85, state.playerX + steerDir * dt * 1.95));
      state.steerTilt += (steerDir * 0.14 - state.steerTilt) * Math.min(1, dt * 10);

      // Lap tracking
      const newLap = computeLapFromDistance(state.distance);
      if (newLap > state.lap) {
        state.lap = newLap;
        sfx.lap();
      }

      if (state.distance >= TOTAL_RACE_DISTANCE) {
        finishRace();
        return;
      }

      spawnAhead(state);

      // Collisions
      const viewRange = 900;
      for (const ent of state.entities) {
        const relZ = (ent.worldZ - state.distance) / viewRange; // 1 = horizon, 0 = camera
        const screenZ = 1 - relZ; // 0 = horizon, 1 = bottom
        if (checkItemCollision(state.playerX, ent.laneX, screenZ, 0.24)) {
          ent.collected = true;
          if (ent.type === "coin") {
            state.coins += 1;
            state.speed = Math.min(430, state.speed + 24);
            sfx.coin();
          } else if (ent.type === "nitro") {
            state.nitroTimer = 3.5;
            sfx.powerup();
          } else if (ent.type === "shield") {
            state.shieldActive = true;
            sfx.powerup();
          } else if (ent.type === "cone") {
            if (state.nitroTimer > 0) {
              // Invulnerable during nitro
            } else if (state.shieldActive) {
              state.shieldActive = false;
              sfx.coin();
            } else if (state.stunTimer <= 0) {
              state.stunTimer = 0.7;
              state.shakeTimer = 0.25;
              state.speed = 115;
              sfx.crash();
            }
          }
        }
      }

      // HUD updates
      els.hudCoins.textContent = String(state.coins);
      els.hudLap.textContent = `Lap ${state.lap}/${TOTAL_LAPS}`;
      els.hudTimer.textContent = formatRaceTime(state.elapsedMs);

      if (state.nitroTimer > 0) {
        els.powerupPill.textContent = `⚡ NITRO (${state.nitroTimer.toFixed(1)}s)`;
        els.powerupPill.hidden = false;
      } else if (state.shieldActive) {
        els.powerupPill.textContent = "🛡️ SHIELD READY";
        els.powerupPill.hidden = false;
      } else {
        els.powerupPill.hidden = true;
      }
    }

    function draw() {
      const w = canvas.width;
      const h = canvas.height;
      const horizonY = Math.round(h * 0.34);

      ctx.save();
      if (state && state.shakeTimer > 0) {
        ctx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 8);
      }

      // Sky gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
      skyGrad.addColorStop(0, "#fb923c");
      skyGrad.addColorStop(1, "#fde047");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, horizonY);

      // Sun
      const curveOffset = state ? Math.sin(state.distance * 0.004) * 32 : 0;
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(w / 2 - curveOffset * 0.5, horizonY - 46, 34, 0, Math.PI * 2);
      ctx.fill();

      // Grass
      ctx.fillStyle = "#15803d";
      ctx.fillRect(0, horizonY, w, h - horizonY);

      // Road trapezoid with subtle looping curve
      const topHalf = 34;
      const botHalf = w * 0.44;
      const topCenterX = w / 2 + curveOffset;
      const botCenterX = w / 2;

      ctx.fillStyle = "#334155";
      ctx.beginPath();
      ctx.moveTo(topCenterX - topHalf, horizonY);
      ctx.lineTo(topCenterX + topHalf, horizonY);
      ctx.lineTo(botCenterX + botHalf, h);
      ctx.lineTo(botCenterX - botHalf, h);
      ctx.closePath();
      ctx.fill();

      // Road shoulders
      ctx.strokeStyle = "#f8fafc";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(topCenterX - topHalf, horizonY);
      ctx.lineTo(botCenterX - botHalf, h);
      ctx.moveTo(topCenterX + topHalf, horizonY);
      ctx.lineTo(botCenterX + botHalf, h);
      ctx.stroke();

      // Animated dashed center line
      const dist = state ? state.distance : 0;
      const stripes = 14;
      for (let i = 0; i < stripes; i += 1) {
        const t1 = ((i - ((dist * 0.015) % 1)) / stripes);
        const t2 = t1 + 0.035;
        if (t2 < 0 || t1 > 1) continue;
        const p1 = Math.max(0, t1) ** 1.7;
        const p2 = Math.min(1, t2) ** 1.7;
        const y1 = horizonY + p1 * (h - horizonY);
        const y2 = horizonY + p2 * (h - horizonY);
        const x1 = topCenterX + (botCenterX - topCenterX) * p1;
        const x2 = topCenterX + (botCenterX - topCenterX) * p2;
        ctx.strokeStyle = "#f8fafc";
        ctx.lineWidth = 2 + p2 * 6;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }

      // Checkered lap finish line
      if (state) {
        const lapRem = LAP_DISTANCE - (state.distance % LAP_DISTANCE);
        if (lapRem < 900) {
          const z = 1 - lapRem / 900;
          const p = Math.pow(Math.max(0, z), 1.8);
          const y = horizonY + p * (h - horizonY);
          const cx = topCenterX + (botCenterX - topCenterX) * p;
          const halfW = topHalf + (botHalf - topHalf) * p;
          const sq = Math.max(4, halfW / 6);
          for (let c = -6; c < 6; c += 1) {
            ctx.fillStyle = (c + 6) % 2 === 0 ? "#ffffff" : "#0f172a";
            ctx.fillRect(cx + c * sq, y - sq * 0.4, sq, sq * 0.8);
          }
        }
      }

      // Entities (far to near)
      if (state) {
        const sorted = [...state.entities].sort((a, b) => b.worldZ - a.worldZ);
        const viewRange = 900;
        for (const ent of sorted) {
          const relZ = (ent.worldZ - state.distance) / viewRange;
          if (relZ <= 0 || relZ >= 1) continue;
          const z = 1 - relZ;
          const p = Math.pow(z, 1.8);
          const y = horizonY + p * (h - horizonY);
          const cx = topCenterX + (botCenterX - topCenterX) * p;
          const halfW = topHalf + (botHalf - topHalf) * p;
          const x = cx + ent.laneX * halfW;
          const r = 6 + p * 22;

          if (ent.type === "coin") {
            ctx.fillStyle = "#facc15";
            ctx.beginPath();
            ctx.arc(x, y - r * 0.6, r * 0.65, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "#ca8a04";
            ctx.lineWidth = 2;
            ctx.stroke();
          } else if (ent.type === "cone") {
            ctx.fillStyle = "#ef4444";
            ctx.beginPath();
            ctx.moveTo(x, y - r * 1.4);
            ctx.lineTo(x + r * 0.75, y);
            ctx.lineTo(x - r * 0.75, y);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(x - r * 0.35, y - r * 0.65, r * 0.7, r * 0.25);
          } else if (ent.type === "nitro") {
            ctx.fillStyle = "#38bdf8";
            ctx.beginPath();
            ctx.arc(x, y - r * 0.7, r * 0.75, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#0f172a";
            ctx.font = `bold ${Math.round(r * 0.9)}px sans-serif`;
            ctx.textAlign = "center";
            ctx.fillText("⚡", x, y - r * 0.35);
          } else if (ent.type === "shield") {
            ctx.fillStyle = "#a855f7";
            ctx.beginPath();
            ctx.arc(x, y - r * 0.7, r * 0.75, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#ffffff";
            ctx.font = `bold ${Math.round(r * 0.8)}px sans-serif`;
            ctx.textAlign = "center";
            ctx.fillText("🛡", x, y - r * 0.38);
          }
        }
      }

      // Draw Cute Auto-Rickshaw
      const autoX = state ? botCenterX + state.playerX * (botHalf * 0.78) : botCenterX;
      const autoY = h - 78;
      drawAutoRickshaw(ctx, autoX, autoY, state ? state.steerTilt : 0, state);

      ctx.restore();
    }

    function drawAutoRickshaw(c, x, y, tilt, st) {
      c.save();
      c.translate(x, y);
      c.rotate(tilt);

      if (st && st.stunTimer > 0 && Math.floor(st.stunTimer * 16) % 2 === 0) {
        c.globalAlpha = 0.45;
      }

      // Shadow
      c.fillStyle = "rgba(0,0,0,0.32)";
      c.beginPath();
      c.ellipse(0, 38, 44, 11, 0, 0, Math.PI * 2);
      c.fill();

      // Nitro flame
      if (st && st.nitroTimer > 0) {
        c.fillStyle = "#38bdf8";
        c.beginPath();
        c.moveTo(-14, 34);
        c.lineTo(0, 58 + Math.random() * 14);
        c.lineTo(14, 34);
        c.closePath();
        c.fill();
      }

      // Rear wheels
      c.fillStyle = "#0f172a";
      c.fillRect(-38, 12, 12, 24);
      c.fillRect(26, 12, 12, 24);

      // Green lower body
      c.fillStyle = "#16a34a";
      c.beginPath();
      c.roundRect(-34, 0, 68, 30, 8);
      c.fill();

      // Yellow canopy
      c.fillStyle = "#facc15";
      c.beginPath();
      c.roundRect(-30, -34, 60, 38, [18, 18, 6, 6]);
      c.fill();

      // Rear window
      c.fillStyle = "#1e293b";
      c.beginPath();
      c.roundRect(-20, -24, 40, 18, 6);
      c.fill();

      // Tail lights
      c.fillStyle = "#ef4444";
      c.fillRect(-28, 10, 10, 7);
      c.fillRect(18, 10, 10, 7);

      // License plate
      c.fillStyle = "#f8fafc";
      c.fillRect(-12, 16, 24, 8);

      // Shield halo
      if (st && st.shieldActive) {
        c.strokeStyle = "#c084fc";
        c.lineWidth = 4;
        c.beginPath();
        c.arc(0, 0, 52, 0, Math.PI * 2);
        c.stroke();
      }

      c.restore();
    }

    function loop(ts) {
      const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
      lastTs = ts;
      update(dt);
      draw();
      if (state && state.running) {
        rafId = requestAnimationFrame(loop);
      }
    }

    // Bind Controls
    function bindPad(el, key) {
      const on = (e) => {
        e.preventDefault();
        sfx.init();
        input[key] = true;
        el.classList.add("active");
      };
      const off = (e) => {
        e.preventDefault();
        input[key] = false;
        el.classList.remove("active");
      };
      el.addEventListener("pointerdown", on);
      el.addEventListener("pointerup", off);
      el.addEventListener("pointerleave", off);
      el.addEventListener("pointercancel", off);
    }

    bindPad(els.btnLeft, "left");
    bindPad(els.btnRight, "right");
    bindPad(els.btnBrake, "brake");

    window.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") input.left = true;
      if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") input.right = true;
      if (e.key === "ArrowDown" || e.key.toLowerCase() === "s") input.brake = true;
      if (e.key.toLowerCase() === "m") {
        sfx.muted = !sfx.muted;
        prefs.muted = sfx.muted;
        savePrefs();
        updateMuteButton();
      }
    });

    window.addEventListener("keyup", (e) => {
      if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") input.left = false;
      if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") input.right = false;
      if (e.key === "ArrowDown" || e.key.toLowerCase() === "s") input.brake = false;
    });

    els.muteBtn.addEventListener("click", () => {
      sfx.init();
      sfx.muted = !sfx.muted;
      prefs.muted = sfx.muted;
      savePrefs();
      updateMuteButton();
    });

    els.startRaceBtn.addEventListener("click", startRace);
    els.raceAgainBtn.addEventListener("click", startRace);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }

    els.startBestTime.textContent = prefs.bestTimeMs !== null
      ? formatRaceTime(prefs.bestTimeMs)
      : "No record yet";
    draw();
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      TOTAL_LAPS,
      LAP_DISTANCE,
      TOTAL_RACE_DISTANCE,
      formatRaceTime,
      computeLapFromDistance,
      checkItemCollision
    };
  }
})();

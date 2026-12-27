// Main Game Controller: Stage-Scoped WebP Lazy Loader, Combat & Clash Loop,
// Canvas World Renderer & MobileUIController Integration

(function () {
  class AvatarGame {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d", { alpha: false });
      this.logicalW = 1280;
      this.logicalH = 720;
      this.dpr = 1;
      this.quality = "medium";

      this.input = new window.InputController();
      this.camera = new window.SideScrollCamera(1280, 720, 6400);
      this.particles = new window.ParticleSystem();
      this.world = new window.Stage1World(0);

      this.currentStage = 0;
      this.selectedBook = 0;
      this.clearedStages = new Set();
      this.bossRushActive = false;
      this._loadProgress();

      this.mode = "loading"; // loading, title, playing, paused, gameover, victory
      this.time = 0;
      this.stageTimer = 0;
      this.score = 0;
      this.deaths = 0;

      this.hitstopTimer = 0;
      this.slowmoTimer = 0;
      this.victoryDelayTimer = 0;

      this.player = new window.PlayerAang(180, 590);
      this.checkpointX = 180;
      this.checkpointY = 590;

      this.enemies = [];
      this.projectiles = [];
      this.companions = [];
      this.delayedSpawns = [];
      this.activeBoss = null;

      this.dialogueQueue = [];
      this.currentDialogue = null;
      this.dialogueCharIndex = 0;
      this.onDialogueComplete = null;

      this.ui = new window.MobileUIController(this);
      this._setupHiDPI();
      window.addEventListener("resize", () => this._setupHiDPI());
      this._bindCanvasMouse();
    }

    setQuality(q) {
      this.quality = q || "medium";
      this.particles.quality = this.quality;
      this._setupHiDPI();
    }

    _setupHiDPI() {
      const rawDpr = window.devicePixelRatio || 1;
      const cap = this.quality === "low" ? 1.0 : this.quality === "high" ? 2.0 : 1.35;
      const dpr = Math.min(rawDpr, cap);
      const targetW = Math.round(this.logicalW * dpr);
      const targetH = Math.round(this.logicalH * dpr);
      if (this.dpr === dpr && this.canvas.width === targetW && this.canvas.height === targetH) {
        return;
      }
      this.dpr = dpr;
      this.canvas.width = targetW;
      this.canvas.height = targetH;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.ctx.imageSmoothingEnabled = true;
      this.ctx.imageSmoothingQuality = this.quality === "low" ? "low" : "medium";
    }

    _loadProgress() {
      try {
        const raw = localStorage.getItem("avatar_4books_progress");
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) this.clearedStages = new Set(parsed);
        }
      } catch (_) {}
    }

    _saveProgress() {
      try {
        localStorage.setItem("avatar_4books_progress", JSON.stringify(Array.from(this.clearedStages)));
      } catch (_) {}
    }

    get dialogueActive() {
      return !!this.currentDialogue;
    }

    _bindCanvasMouse() {
      this.canvas.addEventListener("mousedown", (e) => {
        window.GameAudio.init();
        if (this.mode !== "playing" || this.dialogueActive || this.ui.activeModal) return;
        if (e.button === 2) {
          this.input.triggerVirtual("KeyK");
        } else {
          this.input.triggerVirtual("KeyJ");
        }
      });
      this.canvas.addEventListener("contextmenu", (e) => e.preventDefault());
    }

    async init() {
      this.ui.showLoading("Đang nạp tài nguyên cốt lõi...", 0.1);
      await window.AssetStore.loadCore((done, total) => {
        this.ui.showLoading(`Đang nạp tài nguyên cốt lõi (${done}/${total})...`, done / Math.max(1, total));
      });
      this.ui.hideLoading();
      this.mode = "title";
      this.ui.showLobby();
      this.lastTs = performance.now();
      requestAnimationFrame((ts) => this.loop(ts));
    }

    returnToLobby() {
      this.victoryDelayTimer = 0;
      this.slowmoTimer = 0;
      this.hitstopTimer = 0;
      this.currentDialogue = null;
      this.dialogueQueue = [];
      this.activeBoss = null;
      this.enemies = [];
      this.projectiles = [];
      this.companions = [];
      this.mode = "title";
      window.GameAudio && window.GameAudio.setBgm("explore");
      this.ui.showLobby();
    }

    async startNewStage(skipIntro = false, stageId = 0) {
      const meta = (window.STAGES_META || [])[stageId] || (window.STAGES_META || [])[0];
      this.currentStage = stageId;
      this.mode = "loading";
      this.ui.closeModal();
      this.ui.showLoading(`Đang tải Màn ${meta.code}: ${meta.title}...`, 0.15);

      await window.AssetStore.loadStageAssets(meta, (done, total) => {
        this.ui.showLoading(`Đang tải Màn ${meta.code}: ${meta.title} (${done}/${total})...`, done / Math.max(1, total));
      });

      this.world.loadStage(stageId);
      this.camera.worldW = this.world.width;
      const startY = this.world.getGroundY(180);
      this.player = new window.PlayerAang(180, startY);
      this.player.applyUpgrades(this.ui.save.upgrades);
      if (stageId === 2) {
        this.player.avatarGauge = 80;
      }
      this.checkpointX = 180;
      this.checkpointY = startY;
      this.enemies = [];
      this.projectiles = [];
      this.companions = [];
      this.delayedSpawns = [];
      this.activeBoss = null;
      this.victoryDelayTimer = 0;
      this.slowmoTimer = 0;
      this.hitstopTimer = 0;
      this.particles.particles = [];
      this.particles.vfxAnims = [];
      this.particles.texts = [];
      this.camera.unlock();
      this.camera.x = 0;
      this.score = 0;
      this.stageTimer = 0;
      this.deaths = 0;
      this.mode = "playing";

      this.ui.hideLoading();
      this.ui.showGameplayHUD();

      window.GameAudio.init();
      window.GameAudio.setBookTheme(meta.bookId || 0);
      window.GameAudio.setBgm(meta.bookId === 2 ? "combat" : "explore");
      this.selectedBook = meta.bookId || 0;
      const bMeta = (window.BOOKS_META || [])[meta.bookId] || { code: "QUYỂN 1", name: "THỦY" };
      this.showBanner(`${bMeta.code} (${bMeta.name}) • MÀN ${meta.code}: ${meta.title.toUpperCase()}`);

      const introKey = meta.introKey || "s1_intro";
      if (!skipIntro && window.STORY_SCRIPTS[introKey]) {
        this.startDialogue(window.STORY_SCRIPTS[introKey]);
      }
    }

    respawnAtCheckpoint() {
      this.player.x = this.checkpointX;
      this.player.y = this.checkpointY;
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.hp = this.player.maxHp;
      this.player.chi = this.player.maxChi;
      this.player.state = "idle";
      this.player.invulnTimer = 1.5;
      this.projectiles = [];
      if (this.activeBoss && !this.activeBoss.dead) {
        this.activeBoss.x = 5960;
      }
      this.mode = "playing";
      this.showBanner("HỒI SINH TẠI ĐỀN LINH KHÍ!");
    }

    showBanner(text) {
      this.ui.showBanner(text);
    }

    triggerAvatarCutIn() {
      this.ui.triggerAvatarCutIn();
    }

    triggerHitstop(sec) {
      this.hitstopTimer = Math.max(this.hitstopTimer, sec);
    }

    scheduleSpawn(delaySec, fn) {
      if (!this.delayedSpawns) this.delayedSpawns = [];
      this.delayedSpawns.push({ t: delaySec, fn });
    }

    startDialogue(lines, onComplete = null) {
      this.dialogueQueue = lines.slice();
      this.onDialogueComplete = onComplete;
      this.advanceDialogue();
    }

    skipDialogue() {
      this.dialogueQueue = [];
      this.currentDialogue = null;
      if (this.onDialogueComplete) {
        const cb = this.onDialogueComplete;
        this.onDialogueComplete = null;
        cb();
      }
    }

    advanceDialogue() {
      if (!this.currentDialogue || this.dialogueCharIndex >= this.currentDialogue.text.length) {
        if (this.dialogueQueue.length > 0) {
          this.currentDialogue = this.dialogueQueue.shift();
          this.dialogueCharIndex = 0;
          window.GameAudio.sfx("dialogue");
        } else {
          this.currentDialogue = null;
          if (this.onDialogueComplete) {
            const cb = this.onDialogueComplete;
            this.onDialogueComplete = null;
            cb();
          }
        }
      } else {
        this.dialogueCharIndex = this.currentDialogue.text.length;
      }
    }

    onBossDefeated(boss) {
      this.slowmoTimer = 0.85;
      this.projectiles = [];
      this.player.afterimages = [];
      for (const e of this.enemies) {
        if (!e.isBoss && !e.dead) {
          e.dead = true;
          e.removeTimer = 0.45;
          e.telegraphText = "";
        }
      }
      this.camera.shake(14, 0.55);
      window.GameAudio.sfx("victory");
      window.GameAudio.setBgm("explore");
      this.clearedStages.add(this.currentStage);
      this._saveProgress();
      this.victoryDelayTimer = 1.1;
    }

    _enterVictory() {
      this.player.state = "victory";
      this.mode = "victory";
      const meta = (window.STAGES_META || [])[this.currentStage] || { id: 0, code: "1-1", title: "Chiến Thắng", bossName: "Boss" };
      this.ui.openVictoryModal(meta, {
        score: this.score,
        maxCombo: this.player.maxComboAchieved,
        time: this.stageTimer,
        deaths: this.deaths,
      });
    }

    loop(ts) {
      let rawDt = (ts - this.lastTs) / 1000;
      this.lastTs = ts;
      if (rawDt > 0.05) rawDt = 0.05;

      this.update(rawDt);
      this.render();
      this.ui.syncFrame();
      this.input.endFrame();
      requestAnimationFrame((nextTs) => this.loop(nextTs));
    }

    update(rawDt) {
      this.time += rawDt;

      if (this.input.wasPressed("KeyM")) {
        this.ui._toggleMute();
      }
      if (this.input.wasPressed("KeyH", "F1") && this.mode === "playing") {
        if (this.ui.activeModal === "help") this.ui.closeModal();
        else this.ui.openHelpModal();
      }

      if (this.mode === "loading" || this.mode === "title") return;

      if (this.mode === "gameover") {
        if (this.input.wasPressed("Enter", "Space", "KeyR")) {
          this.ui.closeModal();
          this.respawnAtCheckpoint();
        }
        return;
      }

      if (this.mode === "victory") {
        this.particles.update(rawDt);
        this.player.update(rawDt, this.input, this);
        if (this.input.wasPressed("Enter")) {
          const totalStages = (window.STAGES_META || []).length;
          this.ui.closeModal();
          this.startNewStage(false, this.currentStage < totalStages - 1 ? this.currentStage + 1 : 0);
        }
        return;
      }

      if (this.input.wasPressed("Escape", "KeyP") && !this.dialogueActive) {
        if (this.mode === "paused") {
          this.ui.closeModal();
          this.mode = "playing";
        } else {
          this.mode = "paused";
          this.ui.openPauseModal();
        }
      }
      if (this.mode === "paused") return;

      if (this.victoryDelayTimer > 0 && !this.dialogueActive) {
        this.victoryDelayTimer -= rawDt;
        if (this.victoryDelayTimer <= 0) {
          this.victoryDelayTimer = 0;
          this.slowmoTimer = 0;
          this.activeBoss = null;
          const meta = (window.STAGES_META || [])[this.currentStage] || {};
          const vicKey = meta.victoryKey || "s1_victory";
          if (this.bossRushActive) {
            this._enterVictory();
          } else {
            this.startDialogue(window.STORY_SCRIPTS[vicKey] || window.STORY_SCRIPTS.s1_victory, () => {
              this._enterVictory();
            });
          }
        }
      }

      if (this.dialogueActive) {
        const prevIdx = Math.floor(this.dialogueCharIndex);
        this.dialogueCharIndex = Math.min(
          this.currentDialogue.text.length,
          this.dialogueCharIndex + rawDt * 60
        );
        if (Math.floor(this.dialogueCharIndex) > prevIdx && Math.floor(this.dialogueCharIndex) % 3 === 0) {
          window.GameAudio.sfx("dialogue");
        }
        if (this.input.wasPressed("Space", "Enter", "KeyJ", "KeyE")) {
          this.advanceDialogue();
        }
      }

      if (this.hitstopTimer > 0) {
        this.hitstopTimer -= rawDt;
        this.camera.update(rawDt, this.player.x, this.player.facing);
        return;
      }

      let dt = rawDt;
      if (this.slowmoTimer > 0) {
        this.slowmoTimer -= rawDt;
        dt = rawDt * 0.28;
      }

      if (!this.dialogueActive) {
        this.stageTimer += dt;
      }

      this.world.update(dt, this);
      this.player.update(dt, this.input, this);

      if (this.delayedSpawns && this.delayedSpawns.length > 0) {
        for (let i = this.delayedSpawns.length - 1; i >= 0; i--) {
          this.delayedSpawns[i].t -= dt;
          if (this.delayedSpawns[i].t <= 0) {
            const cb = this.delayedSpawns[i].fn;
            this.delayedSpawns.splice(i, 1);
            cb && cb();
          }
        }
      }

      for (let i = this.companions.length - 1; i >= 0; i--) {
        const c = this.companions[i];
        c.life -= dt;
        c.frame += dt * 10;
        if (c.life <= 0) this.companions.splice(i, 1);
      }

      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        e.update(dt, this);
        if (e.dead && e.removeTimer <= 0 && !e.isBoss) {
          this.enemies.splice(i, 1);
        }
      }

      const nowSec = this.time;
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const pr = this.projectiles[i];
        pr.update(dt, this);
        if (pr.dead) {
          this.projectiles.splice(i, 1);
          continue;
        }

        if (pr.team === "player") {
          this.world.hitPropsAt(pr.x, pr.y, pr.radius, this);

          for (const other of this.projectiles) {
            if (other.team === "enemy" && !other.dead) {
              const dist = Math.hypot(pr.x - other.x, pr.y - other.y);
              if (dist < pr.radius + other.radius * 0.8) {
                other.dead = true;
                this.particles.spawnVfx("hit_burst", other.x, other.y, 1, 0.8, 22);
                this.particles.floatText(other.x, other.y - 25, "Phá Đạn!", "#bae6fd", 16);
              }
            }
          }

          for (const e of this.enemies) {
            if (e.dead) continue;
            const dx = Math.abs(pr.x - e.x);
            const dy = Math.abs(pr.y - (e.y - 54));
            if (dx <= pr.radius + 26 && dy <= pr.radius + 42 && pr.canHit(e, nowSec)) {
              pr.recordHit(e, nowSec);
              if (pr.chill) e.chillTimer = 3.5;
              if (pr.burn) {
                e.burnTimer = 3.0;
                e.burnTick = 0.45;
              }
              const kbY = pr.liftY !== 0 ? pr.liftY : -120;
              pr.onImpact && pr.onImpact(this, e);
              e.takeDamage(pr.damage, pr.facing * 200, kbY, pr.element, pr.breaksGuard, this);
              this.player.addCombo();
              this.player.gainAvatarEnergy(5);
            }
          }
        } else {
          const dx = Math.abs(pr.x - this.player.x);
          const dy = Math.abs(pr.y - (this.player.y - 54));
          if (dx <= pr.radius + 18 && dy <= pr.radius + 36) {
            pr.dead = true;
            pr.onImpact && pr.onImpact(this, this.player);
            this.player.takeDamage(pr.damage, pr.facing * 220, -150, this);
          }
        }

        if (pr.dead) {
          this.projectiles.splice(i, 1);
        }
      }

      this.particles.update(dt);
      this.camera.update(dt, this.player.x, this.player.facing);

      if (this.player.hp <= 0 && this.mode === "playing") {
        this.deaths += 1;
        this.mode = "gameover";
        this.ui.openGameOverModal();
      }
    }

    render() {
      const ctx = this.ctx;
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      if (this.mode === "loading") {
        ctx.fillStyle = "#060d1f";
        ctx.fillRect(0, 0, 1280, 720);
        return;
      }

      if (this.mode === "title") {
        const assets = window.AssetStore;
        const keyart = assets.get(assets.atlas.ui.title_keyart);
        if (keyart) {
          ctx.drawImage(keyart, 0, 0, 1280, 720);
        } else {
          ctx.fillStyle = "#081126";
          ctx.fillRect(0, 0, 1280, 720);
        }
        const appaImg = assets.get(assets.atlas.ui.appa_fly);
        if (appaImg) {
          const ax = ((this.time * 42) % 1560) - 180;
          const ay = 148 + Math.sin(this.time * 2.2) * 8;
          ctx.save();
          ctx.globalAlpha = 0.88;
          ctx.drawImage(appaImg, Math.round(ax), Math.round(ay), 120, 62);
          ctx.restore();
        }
        return;
      }

      // 1. Parallax Background
      this.world.drawParallax(ctx, this.camera);

      // 2. World-Space Camera Transform
      ctx.save();
      ctx.translate(-Math.round(this.camera.x - this.camera.offsetX), Math.round(this.camera.offsetY));

      this.world.drawWorldTerrainAndProps(ctx, this.camera, this.time);

      for (const c of this.companions) {
        const alpha = Math.min(1, c.life * 2.5);
        window.AssetStore.drawSprite(ctx, c.sprite || "katara", c.anim || "water_lance", c.frame, c.x, c.y, c.facing, 1.15, alpha);
      }

      for (const e of this.enemies) {
        e.draw(ctx);
      }

      this.player.draw(ctx);

      for (const pr of this.projectiles) {
        pr.draw(ctx);
      }
      this.particles.drawWorld(ctx);

      ctx.restore();

      // 2.5 Foreground Parallax Layer (1.22x scroll depth framing at bottom edge)
      if (this.world.drawForegroundParallax) {
        this.world.drawForegroundParallax(ctx, this.camera);
      }

      // 3. Weather (skipped on low quality for peak mobile FPS)
      if (this.quality !== "low") {
        this.particles.drawWeatherScreen(ctx, this.player.x >= 4600);
      }

      // 4. Lightweight "GO >>" indicator after clearing an encounter wave
      if (this.world.goArrowTimer > 0 && Math.floor(this.time * 4) % 2 === 0) {
        ctx.save();
        ctx.font = "900 32px 'Be Vietnam Pro', -apple-system, sans-serif";
        ctx.textAlign = "right";
        ctx.strokeStyle = "#090d16";
        ctx.lineWidth = 5;
        ctx.strokeText("TIẾN LÊN >>", 1245, 360);
        ctx.fillStyle = "#fde047";
        ctx.fillText("TIẾN LÊN >>", 1245, 360);
        ctx.restore();
      }
    }
  }

  window.addEventListener("DOMContentLoaded", () => {
    const canvas = document.getElementById("gameCanvas");
    if (!canvas) return;
    const game = new AvatarGame(canvas);
    window.__AVATAR_GAME__ = game;
    game.init();
  });
})();

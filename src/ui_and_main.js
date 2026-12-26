// Main Game Controller, Projectile Collision Clash System, Anime HUD, Story Cutscene Renderer & Loop

(function () {
  class AvatarGame {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.logicalW = 1280;
      this.logicalH = 720;
      this.dpr = 1;
      this._setupHiDPI();
      window.addEventListener("resize", () => this._setupHiDPI());
      this.input = new window.InputController();
      this.camera = new window.SideScrollCamera(1280, 720, 6400);
      this.particles = new window.ParticleSystem();
      this.world = new window.Stage1World(0);
      this.currentStage = 0;
      this.selectedBook = 0;
      this.clearedStages = new Set();
      this.bossRushActive = false;
      this.showWorldMap = false;
      this._loadProgress();

      this.mode = "loading"; // loading, title, playing, paused, gameover, victory
      this.time = 0;
      this.stageTimer = 0;
      this.score = 0;
      this.deaths = 0;

      this.hitstopTimer = 0;
      this.slowmoTimer = 0;

      this.player = new window.PlayerAang(180, 590);
      this.checkpointX = 180;
      this.checkpointY = 590;

      this.enemies = [];
      this.projectiles = [];
      this.companions = [];
      this.activeBoss = null;

      this.dialogueQueue = [];
      this.currentDialogue = null;
      this.dialogueCharIndex = 0;
      this.onDialogueComplete = null;

      this.bannerText = "";
      this.bannerTimer = 0;
      this.showHelpOverlay = false;

      this._bindCanvasMouse();
    }

    _setupHiDPI() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (this.dpr === dpr && this.canvas.width === this.logicalW * dpr && this.canvas.height === this.logicalH * dpr) {
        return;
      }
      this.dpr = dpr;
      this.canvas.width = Math.round(this.logicalW * dpr);
      this.canvas.height = Math.round(this.logicalH * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.ctx.imageSmoothingEnabled = true;
      this.ctx.imageSmoothingQuality = "high";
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
        const rect = this.canvas.getBoundingClientRect();
        const mx = ((e.clientX - rect.left) / rect.width) * 1280;
        const my = ((e.clientY - rect.top) / rect.height) * 720;

        if (this.mode === "title") {
          // Toggle World Map button
          if (mx >= 518 && mx <= 762 && my >= 588 && my <= 636) {
            this.showWorldMap = !this.showWorldMap;
            return;
          }
          if (this.showWorldMap) {
            // Clicking a Book region on the Four Nations Map jumps directly to that Book!
            const pins = [
              { x: 640, y: 585, b: 0 }, // Southern Water Tribe
              { x: 890, y: 360, b: 1 }, // Earth Kingdom
              { x: 350, y: 355, b: 2 }, // Fire Nation
              { x: 640, y: 150, b: 3 }, // Air Temples
            ];
            for (const pin of pins) {
              if (Math.hypot(mx - pin.x, my - pin.y) < 75) {
                this.selectedBook = pin.b;
                const firstStage = (window.STAGES_META || []).find((st) => st.bookId === pin.b);
                this.currentStage = firstStage ? firstStage.id : 0;
                window.GameAudio && window.GameAudio.setBookTheme(pin.b);
                this.showWorldMap = false;
                return;
              }
            }
            this.showWorldMap = false;
            return;
          }
          // 1. Check 4 Book Tabs (Thủy / Thổ / Hỏa / Phong)
          for (let b = 0; b < 4; b++) {
            const bx = 250 + b * 200;
            if (mx >= bx && mx <= bx + 184 && my >= 232 && my <= 282) {
              this.selectedBook = b;
              const firstStage = (window.STAGES_META || []).find((st) => st.bookId === b);
              this.currentStage = firstStage ? firstStage.id : 0;
              window.GameAudio && window.GameAudio.setBookTheme(b);
              return;
            }
          }
          // 2. Check Stage Select Cards inside selected Book (clean non-overlapping 6x2 / 5x2 grid!)
          const bookStagesClick = (window.STAGES_META || []).filter((st) => st.bookId === this.selectedBook);
          const colsClick = Math.min(6, Math.max(4, Math.ceil(bookStagesClick.length / 2)));
          const cwClick = colsClick >= 6 ? 186 : 210;
          const chClick = bookStagesClick.length > 4 ? 76 : 96;
          const gapXClick = colsClick >= 6 ? 12 : 16;
          const totalWClick = colsClick * cwClick + (colsClick - 1) * gapXClick;
          const startXClick = (1280 - totalWClick) / 2;
          for (let i = 0; i < bookStagesClick.length; i++) {
            const col = i % colsClick;
            const row = Math.floor(i / colsClick);
            const sx = startXClick + col * (cwClick + gapXClick);
            const sy = 300 + row * (chClick + 12);
            if (mx >= sx && mx <= sx + cwClick && my >= sy && my <= sy + chClick) {
              this.bossRushActive = false;
              this.currentStage = bookStagesClick[i].id;
              this.startNewStage(false, this.currentStage);
              return;
            }
          }
          // 3. Check Boss Rush Button
          if (mx >= 198 && mx <= 498 && my >= 588 && my <= 636) {
            this.bossRushActive = true;
            this.currentStage = 0;
            this.startNewStage(true, 0);
            this.showBanner("VÕ ĐÀI BOSS RUSH: 4 ĐẠI BOSS!");
            return;
          }
          // 4. Check Sprite Viewer / Gallery button
          if (mx >= 782 && mx <= 1082 && my >= 588 && my <= 636) {
            window.open("spritesheet_viewer.html", "_blank");
            return;
          }
          this.bossRushActive = false;
          this.startNewStage(false, this.currentStage);
          return;
        }

        if (this.mode === "gameover") {
          this.respawnAtCheckpoint();
          return;
        }

        if (this.mode === "victory") {
          const total = (window.STAGES_META || []).length;
          if (this.bossRushActive) {
            const rushOrder = [0, 1, 4, 3];
            const curPos = rushOrder.indexOf(this.currentStage);
            const nextId = curPos >= 0 && curPos < rushOrder.length - 1 ? rushOrder[curPos + 1] : null;
            if (nextId !== null) {
              this.startNewStage(true, nextId);
            } else {
              this.bossRushActive = false;
              this.mode = "title";
            }
            return;
          }
          if (this.currentStage < total - 1) {
            this.startNewStage(false, this.currentStage + 1);
          } else {
            this.startNewStage(false, 0);
          }
          return;
        }

        if (this.dialogueActive) {
          this.advanceDialogue();
          return;
        }

        // Check Top-Right HUD Buttons (Mute / Controls / Sprite Sheet Viewer)
        if (my >= 16 && my <= 52) {
          if (mx >= 1110 && mx <= 1162) {
            window.GameAudio.toggleMute();
            return;
          }
          if (mx >= 1170 && mx <= 1222) {
            this.showHelpOverlay = !this.showHelpOverlay;
            return;
          }
          if (mx >= 980 && mx <= 1102) {
            window.open("spritesheet_viewer.html", "_blank");
            return;
          }
        }

        // Check Bottom Bending Skill Bar Clicks!
        if (my >= 624 && my <= 708) {
          const slots = [
            { x: 215, code: "KeyJ" },
            { x: 301, code: "Digit1" },
            { x: 387, code: "Digit2" },
            { x: 473, code: "Digit3" },
            { x: 559, code: "Digit4" },
            { x: 645, code: "KeyL" },
            { x: 731, code: "KeyQ" },
            { x: 817, code: "KeyE" },
            { x: 903, code: "KeyF" },
            { x: 989, code: "KeyR" },
          ];
          for (const sl of slots) {
            if (mx >= sl.x && mx <= sl.x + 76) {
              this.input.triggerVirtual(sl.code);
              return;
            }
          }
        }

        // Left / Right click in playfield = Attack / Cast Element
        if (e.button === 2) {
          this.input.triggerVirtual("KeyK");
        } else {
          this.input.triggerVirtual("KeyJ");
        }
      });

      this.canvas.addEventListener("contextmenu", (e) => e.preventDefault());
    }

    async init() {
      await window.AssetStore.loadAll();
      this.mode = "title";
      this.lastTs = performance.now();
      requestAnimationFrame((ts) => this.loop(ts));
    }

    startNewStage(skipIntro = false, stageId = 0) {
      this.currentStage = stageId;
      this.world.loadStage(stageId);
      this.camera.worldW = this.world.width;
      const startY = this.world.getGroundY(180);
      this.player = new window.PlayerAang(180, startY);
      if (stageId === 2) {
        this.player.avatarGauge = 80; // Blood Moon starts with surging Avatar energy!
      }
      this.checkpointX = 180;
      this.checkpointY = startY;
      this.enemies = [];
      this.projectiles = [];
      this.companions = [];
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
      window.GameAudio.init();
      const meta = window.STAGES_META[stageId] || window.STAGES_META[0];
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
      // Heal active boss slightly if died during boss fight, else keep progress!
      if (this.activeBoss && !this.activeBoss.dead) {
        this.activeBoss.x = 5960;
      }
      this.mode = "playing";
      this.showBanner("HỒI SINH TẠI ĐỀN LINH KHÍ!");
    }

    showBanner(text) {
      this.bannerText = text;
      this.bannerTimer = 3.0;
    }

    triggerHitstop(sec) {
      this.hitstopTimer = Math.max(this.hitstopTimer, sec);
    }

    startDialogue(lines, onComplete = null) {
      this.dialogueQueue = lines.slice();
      this.onDialogueComplete = onComplete;
      this.advanceDialogue();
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
        // Reveal full current line immediately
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
      this.victoryDelayTimer = 1.15;
    }

    loop(ts) {
      let rawDt = (ts - this.lastTs) / 1000;
      this.lastTs = ts;
      if (rawDt > 0.05) rawDt = 0.05;

      this.update(rawDt);
      this.render();
      this.input.endFrame();
      requestAnimationFrame((nextTs) => this.loop(nextTs));
    }

    update(rawDt) {
      this.time += rawDt;

      // Global shortcuts
      if (this.input.wasPressed("KeyM")) {
        window.GameAudio.toggleMute();
      }
      if (this.input.wasPressed("KeyH", "F1")) {
        this.showHelpOverlay = !this.showHelpOverlay;
      }

      if (this.mode === "title") {
        if (this.input.wasPressed("Enter", "Space", "KeyJ")) {
          this.startNewStage(false, this.currentStage);
        }
        return;
      }

      if (this.mode === "gameover") {
        if (this.input.wasPressed("Enter", "Space", "KeyR")) {
          this.respawnAtCheckpoint();
        }
        return;
      }

      if (this.mode === "victory") {
        this.particles.update(rawDt);
        this.player.update(rawDt, this.input, this);
        if (this.input.wasPressed("Enter")) {
          const totalStages = (window.STAGES_META || []).length;
          this.startNewStage(false, this.currentStage < totalStages - 1 ? this.currentStage + 1 : 0);
        }
        return;
      }

      if (this.victoryDelayTimer > 0 && !this.dialogueActive) {
        this.victoryDelayTimer -= rawDt;
        if (this.victoryDelayTimer <= 0) {
          this.victoryDelayTimer = 0;
          this.slowmoTimer = 0;
          this.activeBoss = null;
          const meta = (window.STAGES_META || [])[this.currentStage] || {};
          const vicKey = meta.victoryKey || "s1_victory";
          if (this.bossRushActive) {
            this.player.state = "victory";
            this.mode = "victory";
          } else {
            this.startDialogue(window.STORY_SCRIPTS[vicKey] || window.STORY_SCRIPTS.s1_victory, () => {
              this.player.state = "victory";
              this.mode = "victory";
            });
          }
        }
      }

      if (this.input.wasPressed("Escape", "KeyP") && !this.dialogueActive) {
        this.mode = this.mode === "paused" ? "playing" : "paused";
      }
      if (this.mode === "paused") return;

      // Dialogue progression
      if (this.dialogueActive) {
        const prevIdx = Math.floor(this.dialogueCharIndex);
        this.dialogueCharIndex = Math.min(
          this.currentDialogue.text.length,
          this.dialogueCharIndex + rawDt * 58
        );
        if (Math.floor(this.dialogueCharIndex) > prevIdx && Math.floor(this.dialogueCharIndex) % 3 === 0) {
          window.GameAudio.sfx("dialogue");
        }
        if (this.input.wasPressed("Space", "Enter", "KeyJ", "KeyE")) {
          this.advanceDialogue();
        }
      }

      if (this.bannerTimer > 0) this.bannerTimer -= rawDt;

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

      // Update Companion Katara
      for (let i = this.companions.length - 1; i >= 0; i--) {
        const c = this.companions[i];
        c.life -= dt;
        c.frame += dt * 10;
        if (c.life <= 0) this.companions.splice(i, 1);
      }

      // Update Enemies
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        e.update(dt, this);
        if (e.dead && e.removeTimer <= 0 && !e.isBoss) {
          this.enemies.splice(i, 1);
        }
      }

      // Update Projectiles & Bending Elemental Clashes!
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

          // Clash & destroy enemy fireballs mid-air!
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
              e.takeDamage(pr.damage, pr.facing * 200, kbY, pr.element, pr.breaksGuard, this);
              this.player.addCombo();
              this.player.gainAvatarEnergy(5);
            }
          }
        } else {
          // Enemy projectile vs Aang
          const dx = Math.abs(pr.x - this.player.x);
          const dy = Math.abs(pr.y - (this.player.y - 54));
          if (dx <= pr.radius + 18 && dy <= pr.radius + 36) {
            pr.dead = true;
            this.player.takeDamage(pr.damage, pr.facing * 220, -150, this);
          }
        }

        if (pr.dead) {
          this.projectiles.splice(i, 1);
        }
      }

      this.particles.update(dt);
      this.camera.update(dt, this.player.x, this.player.facing);

      // Check Player Defeat
      if (this.player.hp <= 0 && this.mode === "playing") {
        this.deaths += 1;
        this.mode = "gameover";
      }
    }

    render() {
      const ctx = this.ctx;
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.clearRect(0, 0, 1280, 720);

      if (this.mode === "loading") {
        ctx.fillStyle = "#081126";
        ctx.fillRect(0, 0, 1280, 720);
        ctx.fillStyle = "#67e8f9";
        ctx.font = "800 28px 'Be Vietnam Pro', -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("Đang khởi tạo Tứ Đại Nguyên Tố...", 640, 360);
        return;
      }

      if (this.mode === "title") {
        this.renderTitleScreen(ctx);
        return;
      }

      // 1. Parallax Background Layers
      this.world.drawParallax(ctx, this.camera);

      // 2. World-Space Camera Transform
      ctx.save();
      ctx.translate(-Math.round(this.camera.x - this.camera.offsetX), Math.round(this.camera.offsetY));

      this.world.drawWorldTerrainAndProps(ctx, this.camera, this.time);

      // Companion Katara / Sokka / Toph
      for (const c of this.companions) {
        const alpha = Math.min(1, c.life * 2.5);
        window.AssetStore.drawSprite(ctx, c.sprite || "katara", c.anim || "water_lance", c.frame, c.x, c.y, c.facing, 1.15, alpha);
      }

      // Enemies
      for (const e of this.enemies) {
        e.draw(ctx);
      }

      // Player Aang
      this.player.draw(ctx);

      // Projectiles & World VFX/Particles
      for (const pr of this.projectiles) {
        pr.draw(ctx);
      }
      this.particles.drawWorld(ctx);

      ctx.restore();

      // 3. Screen-Space Weather (Polar Snow or Fire Nation Embers)
      this.particles.drawWeatherScreen(ctx, this.player.x >= 4600);

      // 4. Anime HUD, Boss Bar, Banners & Dialogue Overlay
      if (this.mode !== "victory") {
        this.renderHUD(ctx);
      }

      if (this.dialogueActive) {
        this.renderDialogueBox(ctx);
      }

      if (this.showHelpOverlay) {
        this.renderHelpModal(ctx);
      }

      if (this.mode === "paused") {
        this.renderCenterOverlay(ctx, "TẠM DỪNG TRÒ CHƠI", "Nhấn [ESC] hoặc [P] để tiếp tục chiến đấu", "#38bdf8");
      } else if (this.mode === "gameover") {
        this.renderCenterOverlay(
          ctx,
          "LINH KHÍ SUY KIỆT!",
          "Nhấn [SPACE] / [ENTER] hoặc Click chuột để Hồi Sinh tại Đền Linh Khí gần nhất",
          "#f87171"
        );
      } else if (this.mode === "victory") {
        this.renderVictoryScreen(ctx);
      }
    }

    renderTitleScreen(ctx) {
      const assets = window.AssetStore;
      const keyart = assets.get(assets.atlas.ui.title_keyart) || assets.get(assets.atlas.backgrounds.vista);
      if (keyart) {
        ctx.drawImage(keyart, 0, 0, 1280, 720);
      }
      // Cinematic dark gradient vignette at top & bottom for crisp typography
      const grad = ctx.createLinearGradient(0, 0, 0, 720);
      grad.addColorStop(0, "rgba(7, 14, 34, 0.78)");
      grad.addColorStop(0.42, "rgba(7, 14, 34, 0.14)");
      grad.addColorStop(0.75, "rgba(7, 14, 34, 0.65)");
      grad.addColorStop(1, "rgba(7, 14, 34, 0.92)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1280, 720);

      // 4 Elemental Icons Header
      const elImg = assets.get(assets.atlas.ui.elements);
      if (elImg) {
        const ecw = Math.round(elImg.naturalWidth / 5);
        const ech = elImg.naturalHeight;
        for (let i = 0; i < 4; i++) {
          ctx.drawImage(elImg, i * ecw, 0, ecw, ech, 508 + i * 72, 18, 48, 48);
        }
      }

      ctx.save();
      ctx.textAlign = "center";
      ctx.fillStyle = "#7dd3fc";
      ctx.font = "700 15px 'Be Vietnam Pro', -apple-system, sans-serif";
      ctx.fillText("PHONG  •  THỦY  •  THỔ  •  HỎA   |   2D ANIME ACTION SIDE-SCROLLER", 640, 88);

      ctx.font = "900 50px 'Be Vietnam Pro', -apple-system, sans-serif";
      ctx.lineWidth = 7;
      ctx.strokeStyle = "#08142c";
      ctx.strokeText("AVATAR: TIẾT KHÍ SƯ CUỐI CÙNG", 640, 140);
      const titleGrad = ctx.createLinearGradient(0, 96, 0, 152);
      titleGrad.addColorStop(0, "#ffffff");
      titleGrad.addColorStop(0.55, "#bae6fd");
      titleGrad.addColorStop(1, "#38bdf8");
      ctx.fillStyle = titleGrad;
      ctx.fillText("AVATAR: TIẾT KHÍ SƯ CUỐI CÙNG", 640, 140);

      ctx.font = "700 18px 'Be Vietnam Pro', -apple-system, sans-serif";
      ctx.strokeStyle = "#090d16";
      ctx.lineWidth = 4;
      const totalSt = (window.STAGES_META || []).length;
      ctx.strokeText(`4 QUYỂN (THỦY • THỔ • HỎA • PHONG)  •  ${totalSt} ĐẠI CẢNH  •  ĐÃ VƯỢT: ${this.clearedStages.size}/${totalSt}`, 640, 174);
      ctx.fillStyle = "#fde047";
      ctx.fillText(`4 QUYỂN (THỦY • THỔ • HỎA • PHONG)  •  ${totalSt} ĐẠI CẢNH  •  ĐÃ VƯỢT: ${this.clearedStages.size}/${totalSt}`, 640, 174);

      // Subtle flying Appa crossing the upper sky clear of tabs & buttons!
      const appaImg = assets.get(assets.atlas.ui.appa_fly);
      if (appaImg && !this.showWorldMap) {
        const ax = ((this.time * 42) % 1560) - 180;
        const ay = 176 + Math.sin(this.time * 2.2) * 5;
        ctx.save();
        ctx.globalAlpha = 0.85;
        ctx.drawImage(appaImg, ax, ay, 112, 58);
        ctx.restore();
      }

      // 4 Book Tabs (Thủy / Thổ / Hỏa / Phong) with AI plaques & elemental icons!
      const books = window.BOOKS_META || [];
      const ecw = elImg ? Math.round(elImg.naturalWidth / 5) : 64;
      const ech = elImg ? elImg.naturalHeight : 64;
      const btnPlaqueImg = assets.get(assets.atlas.ui.button_plaque);
      const stageCardImg = assets.get(assets.atlas.ui.stage_card);
      books.forEach((bk, bi) => {
        const bx = 250 + bi * 200;
        const by = 232;
        const active = this.selectedBook === bi;
        ctx.save();
        if (btnPlaqueImg) {
          ctx.globalAlpha = active ? 1.0 : 0.78;
          ctx.drawImage(btnPlaqueImg, bx - 4, by - 3, 192, 56);
          if (active) {
            ctx.strokeStyle = "#fef08a";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.roundRect(bx + 2, by + 2, 180, 46, 10);
            ctx.stroke();
          }
        } else {
          ctx.fillStyle = active ? "rgba(15, 23, 42, 0.96)" : "rgba(15, 23, 42, 0.78)";
          ctx.strokeStyle = active ? "#fef08a" : bk.color;
          ctx.lineWidth = active ? 3.5 : 2;
          ctx.beginPath();
          ctx.roundRect(bx, by, 184, 50, 12);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
        if (elImg) {
          ctx.drawImage(elImg, bk.elIdx * ecw, 0, ecw, ech, bx + 12, by + 7, 36, 36);
        }
        ctx.textAlign = "left";
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#090d16";
        ctx.fillStyle = bk.color;
        ctx.font = "800 10.5px 'Be Vietnam Pro', -apple-system, sans-serif";
        ctx.strokeText(bk.code, bx + 54, by + 20);
        ctx.fillText(bk.code, bx + 54, by + 20);
        ctx.fillStyle = "#ffffff";
        ctx.font = "900 15.5px 'Be Vietnam Pro', -apple-system, sans-serif";
        ctx.strokeText(bk.name, bx + 54, by + 39);
        ctx.fillText(bk.name, bx + 54, by + 39);
      });
      ctx.textAlign = "center";

      // Stage Select Cards inside selected Book (AI stone/bronze tablets!)
      const allStages = window.STAGES_META || [];
      const bookStages = allStages.filter((st) => st.bookId === this.selectedBook);
      const activeBook = books[this.selectedBook] || { color: "#38bdf8" };
      const cols = Math.min(6, Math.max(4, Math.ceil(bookStages.length / 2)));
      const cw = cols >= 6 ? 186 : 210;
      const ch = bookStages.length > 4 ? 76 : 96;
      const gapX = cols >= 6 ? 12 : 16;
      const totalW = cols * cw + (cols - 1) * gapX;
      const startX = (1280 - totalW) / 2;
      const fitText = (str, maxW) => {
        if (ctx.measureText(str).width <= maxW) return str;
        let out = str;
        while (out.length > 3 && ctx.measureText(out + "…").width > maxW) out = out.slice(0, -1);
        return out + "…";
      };
      bookStages.forEach((st, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const sx = startX + col * (cw + gapX);
        const sy = 300 + row * (ch + 12);
        const active = this.currentStage === st.id;
        const cleared = this.clearedStages.has(st.id);
        ctx.save();
        if (stageCardImg) {
          ctx.globalAlpha = active ? 1.0 : 0.90;
          ctx.drawImage(stageCardImg, sx - 3, sy - 3, cw + 6, ch + 6);
          if (active || cleared) {
            ctx.strokeStyle = cleared ? "#4ade80" : "#fef08a";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.roundRect(sx + 2, sy + 2, cw - 4, ch - 4, 8);
            ctx.stroke();
          }
        } else {
          ctx.fillStyle = active ? "rgba(14, 116, 144, 0.94)" : "rgba(15, 23, 42, 0.90)";
          ctx.strokeStyle = cleared ? "#4ade80" : active ? "#fef08a" : activeBook.color;
          ctx.lineWidth = active || cleared ? 3 : 2;
          ctx.beginPath();
          ctx.roundRect(sx, sy, cw, ch, 11);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = "#090d16";
        ctx.fillStyle = cleared ? "#4ade80" : activeBook.color;
        ctx.font = "800 10.5px 'Be Vietnam Pro', -apple-system, sans-serif";
        const mLabel = `MÀN ${st.code}${cleared ? " • ✓" : ""}`;
        ctx.strokeText(mLabel, sx + cw / 2, sy + 20);
        ctx.fillText(mLabel, sx + cw / 2, sy + 20);
        ctx.fillStyle = "#ffffff";
        ctx.font = "800 12.5px 'Be Vietnam Pro', -apple-system, sans-serif";
        const tLabel = fitText(st.title, cw - 20);
        ctx.strokeText(tLabel, sx + cw / 2, sy + (ch > 84 ? 48 : 42));
        ctx.fillText(tLabel, sx + cw / 2, sy + (ch > 84 ? 48 : 42));
        ctx.fillStyle = "#fde047";
        ctx.font = "600 10.5px 'Be Vietnam Pro', -apple-system, sans-serif";
        const bLabel = fitText(`Boss: ${st.bossName}`, cw - 20);
        ctx.strokeText(bLabel, sx + cw / 2, sy + (ch > 84 ? 72 : 62));
        ctx.fillText(bLabel, sx + cw / 2, sy + (ch > 84 ? 72 : 62));
      });

      // Pulsing Start Button (using AI ornate bronze/gold plaque!)
      const pulse = 1 + Math.sin(this.time * 4.5) * 0.022;
      ctx.save();
      ctx.translate(640, 524);
      ctx.scale(pulse, pulse);
      if (btnPlaqueImg) {
        ctx.drawImage(btnPlaqueImg, -268, -32, 536, 64);
      } else {
        ctx.fillStyle = "rgba(14, 165, 233, 0.95)";
        ctx.strokeStyle = "#e0f2fe";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(-260, -26, 520, 52, 14);
        ctx.fill();
        ctx.stroke();
      }
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = "#090d16";
      ctx.fillStyle = "#fef08a";
      ctx.font = "900 19.5px 'Be Vietnam Pro', -apple-system, sans-serif";
      const selMeta = allStages[this.currentStage] || { code: "1-1" };
      const playTxt = `▶ CHƠI MÀN ${selMeta.code} [ENTER / CLICK]`;
      ctx.strokeText(playTxt, 0, 7);
      ctx.fillText(playTxt, 0, 7);
      ctx.restore();

      // Secondary Buttons: Boss Rush + World Map + Sprite Sheet & Gallery Viewer
      ctx.textAlign = "center";
      const secBtns = [
        { x: 198, w: 300, cx: 348, label: "⚔ VÕ ĐÀI BOSS RUSH", col: "#fef08a", tint: "rgba(127, 29, 29, 0.45)" },
        { x: 518, w: 244, cx: 640, label: "🗺 BẢN ĐỒ TỨ QUỐC", col: "#fef08a", tint: "rgba(20, 83, 45, 0.45)" },
        { x: 782, w: 300, cx: 932, label: "🎨 BỘ SƯU TẬP & SPRITE", col: "#bae6fd", tint: "rgba(15, 23, 42, 0.45)" },
      ];
      for (const sb of secBtns) {
        if (btnPlaqueImg) {
          ctx.drawImage(btnPlaqueImg, sb.x - 4, 584, sb.w + 8, 56);
        } else {
          ctx.fillStyle = sb.tint;
          ctx.strokeStyle = "#fb923c";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(sb.x, 588, sb.w, 48, 10);
          ctx.fill();
          ctx.stroke();
        }
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#090d16";
        ctx.fillStyle = sb.col;
        ctx.font = "800 14.5px 'Be Vietnam Pro', -apple-system, sans-serif";
        ctx.strokeText(sb.label, sb.cx, 617, sb.w - 28);
        ctx.fillText(sb.label, sb.cx, 617, sb.w - 28);
      }

      // Full-screen Four Nations World Map overlay (with clickable Book pins + Appa!)
      if (this.showWorldMap) {
        const wmap = assets.get(assets.atlas.ui.world_map);
        ctx.save();
        ctx.fillStyle = "rgba(4, 10, 22, 0.92)";
        ctx.fillRect(0, 0, 1280, 720);
        if (wmap) ctx.drawImage(wmap, 40, 20, 1200, 675);
        const pins = [
          { x: 640, y: 585, label: "QUYỂN 1: THỦY", col: "#38bdf8" },
          { x: 890, y: 360, label: "QUYỂN 2: THỔ", col: "#a3e635" },
          { x: 350, y: 355, label: "QUYỂN 3: HỎA", col: "#fb923c" },
          { x: 640, y: 150, label: "QUYỂN 4: PHONG", col: "#7dd3fc" },
        ];
        ctx.textAlign = "center";
        pins.forEach((p, bi) => {
          ctx.fillStyle = "rgba(10, 18, 36, 0.92)";
          ctx.strokeStyle = this.selectedBook === bi ? "#fef08a" : p.col;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(p.x - 95, p.y - 22, 190, 44, 12);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = p.col;
          ctx.font = "900 14.5px 'Be Vietnam Pro', -apple-system, sans-serif";
          ctx.fillText(p.label, p.x, p.y + 5, 174);
        });
        if (appaImg) {
          const ap = pins[this.selectedBook] || pins[0];
          ctx.drawImage(appaImg, ap.x - 65, ap.y - 82 + Math.sin(this.time * 3) * 6, 130, 68);
        }
        ctx.fillStyle = "#fef08a";
        ctx.font = "700 15px 'Be Vietnam Pro', -apple-system, sans-serif";
        ctx.fillText("Click vào vùng quốc gia để chọn Quyển • Click nền để đóng", 640, 706, 1180);
        ctx.restore();
      }

      ctx.textAlign = "center";
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "500 14px 'Be Vietnam Pro', -apple-system, sans-serif";
      ctx.fillText(
        "Điều khiển: [A/D] Di chuyển • [W/Space] Nhảy kép & Ván Diều • [J] Đánh Trượng • [1-4] Tứ Đại Nguyên Tố • [L] Cầu Khí • [Q] Katara • [R] Avatar",
        640,
        686,
        1220
      );
      ctx.restore();
    }

    renderHUD(ctx) {
      const assets = window.AssetStore;
      const p = this.player;
      const hudFrame = assets.get(assets.atlas.ui.hud_frame);
      const hpFill = assets.get(assets.atlas.ui.hp_fill);
      const chiFill = assets.get(assets.atlas.ui.chi_fill);
      const btnPlaque = assets.get(assets.atlas.ui.button_plaque);
      const bossFrame = assets.get(assets.atlas.ui.boss_bar_frame);
      const bossFill = assets.get(assets.atlas.ui.boss_fill);
      const skillSlotImg = assets.get(assets.atlas.ui.skill_slot);

      // Top-Left Character Frame + HP / Chi / Avatar Gauge (AI Hand-Painted Frame + Energy Fills!)
      ctx.save();
      const hx = 14, hy = 12, hw = 430, hh = 86;
      const portKey = p.isAvatarState ? assets.atlas.portraits.aang_avatar : assets.atlas.portraits.aang;
      const portImg = assets.get(portKey);
      if (hudFrame) {
        ctx.drawImage(hudFrame, hx, hy, hw, hh);
        if (portImg) {
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(33, 27, 52, 56, 8);
          ctx.clip();
          ctx.drawImage(portImg, 33, 27, 52, 56);
          ctx.restore();
        }
        const hpRatio = Math.max(0, Math.min(1, p.hp / p.maxHp));
        const chiRatio = Math.max(0, Math.min(1, p.chi / p.maxChi));
        const barX = 119, barW = 232;
        if (hpFill && hpRatio > 0) {
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(barX, 37, barW * hpRatio, 13, 5);
          ctx.clip();
          ctx.drawImage(hpFill, barX, 36, barW, 15);
          ctx.restore();
        }
        if (chiFill && chiRatio > 0) {
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(barX, 61, barW * chiRatio, 13, 5);
          ctx.clip();
          ctx.drawImage(chiFill, barX, 60, barW, 15);
          ctx.restore();
        }
        ctx.textAlign = "center";
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#040812";
        ctx.font = "800 10.5px 'Be Vietnam Pro', -apple-system, sans-serif";
        ctx.fillStyle = "#ffffff";
        const hpTxt = `SINH LỰC ${Math.ceil(p.hp)} / ${p.maxHp}`;
        ctx.strokeText(hpTxt, barX + barW / 2, 47);
        ctx.fillText(hpTxt, barX + barW / 2, 47);
        const chiTxt = `LINH KHÍ ${Math.floor(p.chi)} / ${p.maxChi}`;
        ctx.strokeText(chiTxt, barX + barW / 2, 71);
        ctx.fillText(chiTxt, barX + barW / 2, 71);

        // Right Circular Avatar Spirit Gauge
        const gx = 400, gy = 55, gr = 20;
        const ratio = p.isAvatarState ? p.avatarTimer / 10.0 : p.avatarGauge / 100.0;
        ctx.strokeStyle = p.isAvatarState || p.avatarGauge >= 100 ? "#67e8f9" : "#38bdf8";
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.arc(gx, gy, gr, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
        ctx.stroke();
        ctx.fillStyle = p.avatarGauge >= 100 || p.isAvatarState ? "#fef08a" : "#e0f2fe";
        ctx.font = "900 9.5px 'Be Vietnam Pro', -apple-system, sans-serif";
        ctx.fillText(p.isAvatarState ? "AVATAR" : p.avatarGauge >= 100 ? "[R]" : `${Math.floor(p.avatarGauge)}%`, gx, gy + 3.5);
      } else {
        ctx.fillStyle = "rgba(10, 18, 36, 0.84)";
        ctx.strokeStyle = p.isAvatarState ? "#67e8f9" : "#38bdf8";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(18, 16, 392, 92, 12);
        ctx.fill();
        ctx.stroke();
        if (portImg) {
          ctx.drawImage(portImg, 26, 24, 76, 76);
        }
      }
      ctx.restore();

      // Top-Center Stage Progress Tracker (AI plaque!)
      ctx.save();
      if (btnPlaque) {
        ctx.drawImage(btnPlaque, 452, 12, 376, 52);
      } else {
        ctx.fillStyle = "rgba(10, 18, 36, 0.78)";
        ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(455, 16, 370, 44, 10);
        ctx.fill();
        ctx.stroke();
      }
      ctx.textAlign = "center";
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#090d16";
      ctx.fillStyle = "#fef08a";
      ctx.font = "800 12px 'Be Vietnam Pro', -apple-system, sans-serif";
      const zName = this.world.getZoneName(p.x);
      ctx.strokeText(zName, 640, 34, 310);
      ctx.fillText(zName, 640, 34, 310);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(496, 42, 288, 7);
      const prog = Math.max(0, Math.min(1, p.x / 6000));
      if (chiFill && prog > 0) {
        ctx.drawImage(chiFill, 496, 42, 288 * prog, 7);
      } else {
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(496, 42, 288 * prog, 7);
      }
      ctx.fillStyle = "#f97316";
      ctx.fillRect(778, 39, 8, 13);
      ctx.restore();

      // Top-Right Utility Buttons + Score & Combo Counter
      ctx.save();
      const btns = [
        { x: 980, w: 122, label: "🎨 Sprite" },
        { x: 1110, w: 52, label: window.GameAudio.muted ? "🔇" : "🔊" },
        { x: 1170, w: 92, label: "⌨ [H]" },
      ];
      for (const b of btns) {
        if (btnPlaque) {
          ctx.drawImage(btnPlaque, b.x - 2, 13, b.w + 4, 40);
        } else {
          ctx.fillStyle = "rgba(15, 23, 42, 0.84)";
          ctx.strokeStyle = "#475569";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(b.x, 16, b.w, 34, 8);
          ctx.fill();
          ctx.stroke();
        }
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = "#090d16";
        ctx.fillStyle = "#fef08a";
        ctx.font = "800 12px 'Be Vietnam Pro', -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.strokeText(b.label, b.x + b.w / 2, 37, b.w - 14);
        ctx.fillText(b.label, b.x + b.w / 2, 37, b.w - 14);
      }

      if (p.comboCount >= 2) {
        ctx.textAlign = "right";
        ctx.font = "900 30px 'Be Vietnam Pro', -apple-system, sans-serif";
        ctx.strokeStyle = "#090d16";
        ctx.lineWidth = 5;
        const cText = `${p.comboCount} LIÊN KÍCH!`;
        ctx.strokeText(cText, 1254, 102);
        ctx.fillStyle = p.comboCount >= 10 ? "#fde047" : "#38bdf8";
        ctx.fillText(cText, 1254, 102);
      }
      ctx.restore();

      // Dynamic Boss Health Bar (AI Dragon-Bronze Boss Bar + Molten Energy Fill!)
      if (this.activeBoss && !this.activeBoss.dead) {
        const b = this.activeBoss;
        const isAzula = b.kind === "azula_boss";
        ctx.save();
        const bPortKey = assets.atlas.portraits[b.portrait || "zuko"] || assets.atlas.portraits.zuko;
        const bPort = assets.get(bPortKey);
        const bx = 452, by = 62, bw = 456, bh = 94;
        if (bossFrame) {
          ctx.drawImage(bossFrame, bx, by, bw, bh);
          if (bPort) {
            ctx.save();
            ctx.beginPath();
            ctx.roundRect(479, 80, 58, 58, 6);
            ctx.clip();
            ctx.drawImage(bPort, 479, 80, 58, 58);
            ctx.restore();
          }
          const bRatio = Math.max(0, Math.min(1, b.hp / b.maxHp));
          const trackX = 562, trackW = 299, trackY = 100, trackH = 18;
          const activeFill = isAzula && chiFill ? chiFill : bossFill;
          if (activeFill && bRatio > 0) {
            ctx.save();
            ctx.beginPath();
            ctx.roundRect(trackX, trackY, trackW * bRatio, trackH, 5);
            ctx.clip();
            ctx.drawImage(activeFill, trackX, trackY, trackW, trackH);
            ctx.restore();
          }
          ctx.textAlign = "left";
          ctx.lineWidth = 3;
          ctx.strokeStyle = "#090d16";
          ctx.fillStyle = isAzula ? "#bae6fd" : "#fef08a";
          ctx.font = "900 12.5px 'Be Vietnam Pro', -apple-system, sans-serif";
          const bTitle = b.phase2 ? `⚡ ${b.name.toUpperCase()} — CUỒNG NỘ` : `🔥 BOSS: ${b.name.toUpperCase()}`;
          ctx.strokeText(bTitle, 562, 92, 300);
          ctx.fillText(bTitle, 562, 92, 300);
        } else {
          ctx.fillStyle = "rgba(24, 9, 9, 0.92)";
          ctx.fillRect(426, 68, 540, 52);
        }
        ctx.restore();
      }

      // Animated "GO >>" Arrow after clearing a wave!
      if (this.world.goArrowTimer > 0 && Math.floor(this.time * 4) % 2 === 0) {
        ctx.save();
        ctx.font = "900 34px 'Be Vietnam Pro', -apple-system, sans-serif";
        ctx.textAlign = "right";
        ctx.strokeStyle = "#090d16";
        ctx.lineWidth = 6;
        ctx.strokeText("TIẾN LÊN >>", 1245, 360);
        ctx.fillStyle = "#fde047";
        ctx.fillText("TIẾN LÊN >>", 1245, 360);
        ctx.restore();
      }

      // Dramatic Zone / Wave Banner
      if (this.bannerTimer > 0 && !this.dialogueActive) {
        const a = Math.min(1, this.bannerTimer * 1.5);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
        ctx.fillRect(0, 146, 1280, 48);
        ctx.strokeStyle = "#38bdf8";
        ctx.beginPath();
        ctx.moveTo(0, 146);
        ctx.lineTo(1280, 146);
        ctx.moveTo(0, 194);
        ctx.lineTo(1280, 194);
        ctx.stroke();
        ctx.textAlign = "center";
        ctx.fillStyle = "#fef08a";
        ctx.font = "900 22px 'Be Vietnam Pro', -apple-system, sans-serif";
        ctx.fillText(this.bannerText, 640, 178, 1220);
        ctx.restore();
      }

      // Bottom Interactive Bending & Action Skill Bar!
      if (!this.dialogueActive) {
        const elImg = assets.get(assets.atlas.ui.elements);
        const elCellW = elImg ? Math.round(elImg.naturalWidth / 5) : 64;
        const elCellH = elImg ? elImg.naturalHeight : 64;
        const slotW = 76;
        const slotH = 76;
        const slotY = 630;
        const slots = [
          { x: 215, key: "J", name: "Trượng", cd: 0, max: 1, col: "#94a3b8", elIdx: -1 },
          { x: 301, key: "1", name: "Phong", cd: p.cooldowns[0], max: p.maxCooldowns[0], col: "#38bdf8", elIdx: 0, active: p.activeElement === 0 },
          { x: 387, key: "2", name: "Thủy", cd: p.cooldowns[1], max: p.maxCooldowns[1], col: "#2563eb", elIdx: 1, active: p.activeElement === 1 },
          { x: 473, key: "3", name: "Thổ", cd: p.cooldowns[2], max: p.maxCooldowns[2], col: "#ca8a04", elIdx: 2, active: p.activeElement === 2 },
          { x: 559, key: "4", name: "Hỏa", cd: p.cooldowns[3], max: p.maxCooldowns[3], col: "#ea580c", elIdx: 3, active: p.activeElement === 3 },
          { x: 645, key: "L", name: "Cầu Khí", cd: 0, max: 1, col: "#06b6d4", elIdx: -1 },
          { x: 731, key: "Q", name: "Katara", cd: p.kataraCd, max: p.kataraMaxCd, col: "#3b82f6", port: "katara" },
          { x: 817, key: "E", name: "Sokka", cd: p.sokkaCd, max: p.sokkaMaxCd, col: "#60a5fa", port: "sokka" },
          { x: 903, key: "F", name: "Toph", cd: p.tophCd, max: p.tophMaxCd, col: "#84cc16", port: "toph" },
          { x: 989, key: "R", name: "AVATAR", cd: p.avatarGauge >= 100 || p.isAvatarState ? 0 : 1, max: 1, col: "#67e8f9", elIdx: 4, readyGlow: p.avatarGauge >= 100 },
        ];

        ctx.save();
        for (const s of slots) {
          if (skillSlotImg) {
            ctx.drawImage(skillSlotImg, s.x - 2, slotY - 2, slotW + 4, slotH + 4);
            if (s.active || s.readyGlow) {
              ctx.strokeStyle = s.readyGlow ? "#fef08a" : "#ffffff";
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.roundRect(s.x + 2, slotY + 2, slotW - 4, slotH - 4, 10);
              ctx.stroke();
            }
          } else {
            ctx.fillStyle = "rgba(10, 18, 36, 0.90)";
            ctx.strokeStyle = s.readyGlow ? "#fef08a" : s.active ? "#ffffff" : s.col;
            ctx.lineWidth = s.active || s.readyGlow ? 3 : 2;
            ctx.beginPath();
            ctx.roundRect(s.x, slotY, slotW, slotH, 12);
            ctx.fill();
            ctx.stroke();
          }

          if (s.elIdx >= 0 && elImg) {
            ctx.drawImage(elImg, s.elIdx * elCellW, 0, elCellW, elCellH, s.x + 11, slotY + 5, 54, 54);
          } else if (s.port) {
            const pImg = assets.get(assets.atlas.portraits[s.port]);
            if (pImg) {
              ctx.save();
              ctx.beginPath();
              ctx.roundRect(s.x + 13, slotY + 6, 50, 50, 8);
              ctx.clip();
              ctx.drawImage(pImg, s.x + 13, slotY + 6, 50, 50);
              ctx.restore();
            }
          }

          // Cooldown radial/vertical shade
          if (s.cd > 0 && s.key !== "R") {
            const h = slotH * (s.cd / s.max);
            ctx.fillStyle = "rgba(2, 6, 23, 0.78)";
            ctx.fillRect(s.x, slotY + (slotH - h), slotW, h);
            ctx.fillStyle = "#f8fafc";
            ctx.font = "800 17px 'Be Vietnam Pro', -apple-system, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(s.cd.toFixed(1), s.x + slotW / 2, slotY + 46);
          }

          // Keycap badge
          ctx.fillStyle = "#0f172a";
          ctx.beginPath();
          ctx.roundRect(s.x + 4, slotY + 4, 22, 19, 4);
          ctx.fill();
          ctx.fillStyle = "#fde047";
          ctx.font = "800 11.5px 'Be Vietnam Pro', -apple-system, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(s.key, s.x + 15, slotY + 18);

          ctx.fillStyle = "#f1f5f9";
          ctx.font = "700 11.5px 'Be Vietnam Pro', -apple-system, sans-serif";
          ctx.fillText(s.name, s.x + slotW / 2, slotY + 70, slotW - 8);
        }
        ctx.restore();
      }
    }

    renderDialogueBox(ctx) {
      const d = this.currentDialogue;
      if (!d) return;
      const assets = window.AssetStore;
      const portPath = assets.atlas.portraits[d.portrait] || assets.atlas.portraits.aang;
      const portImg = assets.get(portPath);
      const scrollImg = assets.get(assets.atlas.ui.dialogue_scroll);

      ctx.save();
      if (scrollImg) {
        const dx = 110, dy = 502, dw = 1060, dh = 196;
        ctx.drawImage(scrollImg, dx, dy, dw, dh);
        if (portImg) {
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(202, 550, 120, 120, 10);
          ctx.clip();
          ctx.drawImage(portImg, 202, 550, 120, 120);
          ctx.restore();
        }
        ctx.textAlign = "center";
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#090d16";
        ctx.fillStyle = d.portrait === "zuko" ? "#fb923c" : "#fef08a";
        ctx.font = "900 18px 'Be Vietnam Pro', -apple-system, sans-serif";
        ctx.strokeText(d.speaker, 495, 530, 290);
        ctx.fillText(d.speaker, 495, 530, 290);

        ctx.textAlign = "left";
        ctx.fillStyle = "#94a3b8";
        ctx.font = "700 13.5px 'Be Vietnam Pro', -apple-system, sans-serif";
        ctx.fillText(d.title || "", 382, 568, 700);

        const visible = d.text.slice(0, Math.floor(this.dialogueCharIndex));
        ctx.fillStyle = "#f8fafc";
        ctx.font = "500 18px 'Be Vietnam Pro', -apple-system, sans-serif";
        this.wrapText(ctx, visible, 382, 598, 705, 25);

        ctx.textAlign = "right";
        ctx.fillStyle = "#fde047";
        ctx.font = "700 13px 'Be Vietnam Pro', -apple-system, sans-serif";
        ctx.fillText("Nhấn [SPACE / CLICK] để tiếp tục ▶", 1106, 668);
      } else {
        ctx.fillStyle = "rgba(8, 15, 32, 0.93)";
        ctx.strokeStyle = d.portrait === "zuko" ? "#f97316" : "#38bdf8";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(120, 515, 1040, 176, 16);
        ctx.fill();
        ctx.stroke();

        if (portImg) {
          ctx.drawImage(portImg, 138, 531, 144, 144);
        }
        ctx.textAlign = "left";
        ctx.fillStyle = d.portrait === "zuko" ? "#fb923c" : "#67e8f9";
        ctx.font = "900 22px 'Be Vietnam Pro', -apple-system, sans-serif";
        ctx.fillText(d.speaker, 304, 556, 825);
        ctx.fillStyle = "#94a3b8";
        ctx.font = "700 13.5px 'Be Vietnam Pro', -apple-system, sans-serif";
        ctx.fillText(d.title || "", 304, 577, 825);
        const visible = d.text.slice(0, Math.floor(this.dialogueCharIndex));
        ctx.fillStyle = "#f8fafc";
        ctx.font = "500 18.5px 'Be Vietnam Pro', -apple-system, sans-serif";
        this.wrapText(ctx, visible, 304, 610, 825, 26);
        ctx.textAlign = "right";
        ctx.fillStyle = "#fde047";
        ctx.font = "700 13.5px 'Be Vietnam Pro', -apple-system, sans-serif";
        ctx.fillText("Nhấn [SPACE / CLICK] để tiếp tục ▶", 1138, 676);
      }
      ctx.restore();
    }

    wrapText(ctx, text, x, y, maxWidth, lineHeight) {
      const words = text.split(" ");
      let line = "";
      let cy = y;
      for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + " ";
        if (ctx.measureText(testLine).width > maxWidth && n > 0) {
          ctx.fillText(line, x, cy);
          line = words[n] + " ";
          cy += lineHeight;
        } else {
          line = testLine;
        }
      }
      ctx.fillText(line, x, cy);
    }

    renderHelpModal(ctx) {
      const assets = window.AssetStore;
      const cardImg = assets.get(assets.atlas.ui.stage_card);
      ctx.save();
      ctx.fillStyle = "rgba(2, 6, 23, 0.88)";
      ctx.fillRect(0, 0, 1280, 720);
      if (cardImg) {
        ctx.drawImage(cardImg, 224, 96, 832, 528);
        ctx.fillStyle = "rgba(8, 15, 28, 0.52)";
        ctx.beginPath();
        ctx.roundRect(262, 136, 756, 448, 10);
        ctx.fill();
      } else {
        ctx.fillStyle = "#0f172a";
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(240, 110, 800, 500, 16);
        ctx.fill();
        ctx.stroke();
      }

      ctx.textAlign = "center";
      ctx.fillStyle = "#67e8f9";
      ctx.font = "900 26px 'Be Vietnam Pro', -apple-system, sans-serif";
      ctx.fillText("BẢNG CHIÊU THỨC & ĐIỀU KHIỂN TIẾT KHÍ SƯ", 640, 162, 740);

      const rows = [
        ["[A / D] hoặc [← / →]", "Di chuyển Trái / Phải"],
        ["[W / Space / ↑]", "Nhảy / Nhảy Kép Đạp Khí / Giữ trên không để bung Ván Diều Lượn"],
        ["[S + Space]", "Tụt xuống qua các bậc băng mỏng"],
        ["[J] hoặc Click Trái", "Liên kích Trượng Phong Thuật 3 đòn (đòn 3 phóng Chém Gió)"],
        ["[1] Phong Thuật", "Lốc Xoáy Cực Nam — Cuốn bay, hất tung nhiều mục tiêu & Phá Khiên"],
        ["[2] Thủy Thuật", "Thủy Long Roi & 3 Băng Tiễn — Làm chậm băng giá kẻ địch"],
        ["[3] Thổ Thuật", "Cột Đá Thổ Quốc & Nham Thạch — Chấn động, PHÁ KHIÊN SẮT tức thì"],
        ["[4] Hỏa Thuật", "Hỏa Long Liệt Trảm — Chém vòng cung lửa thiêu đốt sát thương cao"],
        ["[L] hoặc [Shift]", "Cầu Khí (Air Scooter) — Lướt tốc độ cao bất tử & húc văng địch"],
        ["[Q]", "Triệu hồi Katara — Hồi +32 HP, +25 Khí & phóng Sóng Thủy Kích"],
        ["[R]", "TRẠNG THÁI AVATAR (Khi đầy 100% Linh Lực) — Hóa thần Tứ Đại Nguyên Tố"],
      ];

      ctx.textAlign = "left";
      rows.forEach((r, idx) => {
        const ry = 212 + idx * 33;
        ctx.fillStyle = "#fde047";
        ctx.font = "700 14.5px 'Be Vietnam Pro', -apple-system, sans-serif";
        ctx.fillText(r[0], 276, ry, 210);
        ctx.fillStyle = "#f1f5f9";
        ctx.font = "500 14.5px 'Be Vietnam Pro', -apple-system, sans-serif";
        ctx.fillText(r[1], 496, ry, 518);
      });

      ctx.textAlign = "center";
      ctx.fillStyle = "#94a3b8";
      ctx.font = "500 14px 'Be Vietnam Pro', -apple-system, sans-serif";
      ctx.fillText("Nhấn [H] hoặc Click bất kỳ để đóng bảng hướng dẫn", 640, 590);
      ctx.restore();
    }

    renderCenterOverlay(ctx, title, sub, color) {
      ctx.save();
      ctx.fillStyle = "rgba(2, 6, 23, 0.78)";
      ctx.fillRect(0, 0, 1280, 720);
      ctx.textAlign = "center";
      ctx.fillStyle = color;
      ctx.font = "900 46px 'Be Vietnam Pro', -apple-system, sans-serif";
      ctx.fillText(title, 640, 335, 1160);
      ctx.fillStyle = "#f8fafc";
      ctx.font = "700 20px 'Be Vietnam Pro', -apple-system, sans-serif";
      ctx.fillText(sub, 640, 390, 1160);
      ctx.restore();
    }

    renderVictoryScreen(ctx) {
      const assets = window.AssetStore;
      const cardImg = assets.get(assets.atlas.ui.stage_card);
      ctx.save();
      ctx.fillStyle = "rgba(4, 12, 28, 0.84)";
      ctx.fillRect(0, 0, 1280, 720);
      if (cardImg) {
        ctx.drawImage(cardImg, 240, 112, 800, 496);
        ctx.fillStyle = "rgba(8, 15, 28, 0.48)";
        ctx.beginPath();
        ctx.roundRect(284, 152, 712, 416, 10);
        ctx.fill();
      } else {
        ctx.fillStyle = "rgba(15, 23, 42, 0.95)";
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.roundRect(260, 130, 760, 460, 18);
        ctx.fill();
        ctx.stroke();
      }

      const rank = this.deaths === 0 && this.stageTimer < 220 ? "S" : this.deaths <= 1 ? "A" : "B";
      const bossLabel = (window.STAGES_META[this.currentStage] || {}).bossName || "BOSS";
      const totalStages = (window.STAGES_META || []).length;
      const nextHint = this.bossRushActive
        ? "Nhấn [ENTER] hoặc Click chuột để tiếp tục trận Boss Rush tiếp theo!"
        : this.currentStage < totalStages - 1
        ? `Nhấn [ENTER] hoặc Click chuột để sang MÀN ${window.STAGES_META[this.currentStage + 1].code}: ${window.STAGES_META[this.currentStage + 1].title}!`
        : "Chúc mừng phá đảo 4 Quyển! Nhấn [ENTER] để chơi lại từ Màn 1-1";

      ctx.textAlign = "center";
      ctx.fillStyle = "#67e8f9";
      ctx.font = "700 17px 'Be Vietnam Pro', -apple-system, sans-serif";
      ctx.fillText(`HOÀN THÀNH MÀN ${window.STAGES_META[this.currentStage].code} — ${window.STAGES_META[this.currentStage].title.toUpperCase()}!`, 640, 182, 710);

      ctx.fillStyle = "#fde047";
      ctx.font = "900 38px 'Be Vietnam Pro', -apple-system, sans-serif";
      ctx.fillText(`CHIẾN THẮNG ${bossLabel.toUpperCase()}!`, 640, 236, 710);

      ctx.font = "700 21px 'Be Vietnam Pro', -apple-system, sans-serif";
      ctx.fillStyle = "#f8fafc";
      ctx.fillText(`Điểm Chiến Công: ${this.score}`, 640, 305, 700);
      ctx.fillText(`Liên Kích Cao Nhất: ${this.player.maxComboAchieved} Hits`, 640, 345, 700);
      ctx.fillText(`Thời Gian Hoàn Thành: ${this.stageTimer.toFixed(1)} giây`, 640, 385, 700);

      ctx.fillStyle = "#38bdf8";
      ctx.font = "900 54px 'Be Vietnam Pro', -apple-system, sans-serif";
      ctx.fillText(`HẠNG: ${rank}`, 640, 468);

      ctx.fillStyle = "#fde047";
      ctx.font = "700 17px 'Be Vietnam Pro', -apple-system, sans-serif";
      ctx.fillText(nextHint, 640, 545, 710);
      ctx.restore();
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

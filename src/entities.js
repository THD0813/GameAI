// Entities, Bending Projectiles, Companion Assist Katara, Enemies & Boss Prince Zuko

(function () {
  class BendingProjectile {
    constructor(opts) {
      Object.assign(
        this,
        {
          x: 0,
          y: 0,
          vx: 420,
          vy: 0,
          facing: 1,
          vfx: "air_slash",
          scale: 1.0,
          radius: 34,
          damage: 22,
          team: "player", // "player" or "enemy"
          pierce: 1,
          life: 1.4,
          fps: 18,
          frame: 0,
          element: "air",
          multiHitInterval: 0, // >0 for tornado continuous hits
          hitIds: new Map(),
          gravity: 0,
          bounceGround: false,
          breaksGuard: false,
          chill: false,
          burn: false,
          liftY: 0,
          spinSpeed: 0,
          rot: 0,
          alignToVelocity: false,
          boomerangReturn: false,
          returnTimer: 0,
          waveAmp: 0,
          waveFreq: 0,
          wavePhase: 0,
          accelX: 0,
          syncToLife: false,
          maxLife: 0,
          additiveGlow: false,
          trailColor: null,
          trailHistory: null,
          wakeTimer: 0,
          dead: false,
        },
        opts
      );
      if (!this.maxLife) this.maxLife = this.life;
      this.trailHistory = [];
    }

    update(dt, game) {
      this.life -= dt;
      if (this.life <= 0) {
        this.dead = true;
        return;
      }
      if (this.syncToLife && this.maxLife > 0) {
        const p = Math.max(0, Math.min(0.99, 1 - this.life / this.maxLife));
        this.frame = p * 4;
      } else {
        this.frame += this.fps * dt;
      }
      if (this.spinSpeed) {
        this.rot += this.spinSpeed * dt;
      }
      if (this.accelX) {
        this.vx += this.accelX * dt;
      }
      if (this.boomerangReturn) {
        this.returnTimer += dt;
        if (this.returnTimer > 0.36 && game.player) {
          const dx = game.player.x - this.x;
          const dy = game.player.y - 54 - this.y;
          const ang = Math.atan2(dy, dx);
          this.vx += Math.cos(ang) * 1850 * dt;
          this.vy += Math.sin(ang) * 1450 * dt;
          if (Math.hypot(dx, dy) < 38 && this.returnTimer > 0.55) {
            this.dead = true;
          }
        }
      }
      this.vy += this.gravity * dt;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      if (this.waveAmp) {
        this.wavePhase += (this.waveFreq || 12) * dt;
        this.y += Math.sin(this.wavePhase) * this.waveAmp * dt * 8;
      }

      // Subtle clean elemental particles behind projectile (no overlapping wake sprite spam!)
      const q = (game && game.quality) || "medium";
      const trailChance = q === "low" ? 0.14 : q === "high" ? 0.45 : 0.28;
      if (game && game.particles && Math.random() < trailChance) {
        const colMap = {
          air: "#bae6fd",
          water: "#38bdf8",
          earth: "#ca8a04",
          fire: "#fb923c",
          avatar: "#67e8f9",
        };
        const tCol = this.trailColor || (this.vfx === "lightning_bolt" || this.vfx === "azula_blue_bolt" || this.vfx === "azula_blue_arc" ? "#67e8f9" : colMap[this.element] || "#fef08a");
        game.particles.burst(this.x - this.facing * 24, this.y, tCol, 1, 55, 2.6, this.element === "fire" ? -60 : 20);
      }

      if (this.bounceGround) {
        const gy = game.world.getGroundY(this.x);
        if (this.y + 22 >= gy) {
          this.y = gy - 22;
          this.vy = -Math.abs(this.vy) * 0.62;
          game.particles.burst(this.x, gy, "#a16207", 6, 130, 3.6);
        }
      }

      // Interactive terrain impact (Earth/Avatar projectiles raise Earth Pillars or shatter Rock Walls)
      if (!this.isEnemy && game.world && game.world.triggerBendingTerrain && (this.element === "earth" || this.element === "avatar" || this.breaksGuard)) {
        game.world.triggerBendingTerrain(this.x, this.y, this.facing, this.element === "earth" ? 2 : 0, game, this.element === "avatar");
      }
    }

    onImpact(game, target = null) {
      if (!game || !game.particles) return;
      const ix = target ? target.x : this.x;
      const iy = target ? target.y - 54 : this.y;
      const impactVfxMap = {
        air: "air_gust_impact",
        water: "water_splash_impact",
        earth: "earth_dust_impact",
        fire: "fire_explosion_impact",
        avatar: "air_gust_impact",
      };
      const impName = impactVfxMap[this.element] || "hit_burst";
      game.particles.spawnVfx(impName, ix, iy, this.facing, 0.92, 18);

      const colMap = {
        air: "#bae6fd",
        water: "#38bdf8",
        earth: "#fde047",
        fire: "#fb923c",
        avatar: "#67e8f9",
      };
      const col = this.vfx === "lightning_bolt" || this.vfx === "azula_blue_bolt" ? "#67e8f9" : colMap[this.element] || "#fef08a";
      game.particles.burst(ix, iy, col, 8, 195, 3.8, -35);
    }

    canHit(target, nowSec) {
      const prev = this.hitIds.get(target.id);
      if (prev === undefined) return true;
      if (this.multiHitInterval > 0 && nowSec - prev >= this.multiHitInterval) {
        return true;
      }
      return false;
    }

    recordHit(target, nowSec) {
      this.hitIds.set(target.id, nowSec);
      if (this.multiHitInterval <= 0) {
        this.pierce -= 1;
        if (this.pierce <= 0) {
          this.dead = true;
        }
      }
    }

    draw(ctx) {
      if (this.vfx === "sokka_boomerang") {
        ctx.save();
        ctx.translate(Math.round(this.x), Math.round(this.y));
        ctx.rotate(this.rot);
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0.2, Math.PI * 1.15);
        ctx.stroke();
        ctx.fillStyle = "#e2e8f0";
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-18, -14);
        ctx.quadraticCurveTo(10, -16, 18, 12);
        ctx.quadraticCurveTo(3, -3, -18, -14);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        return;
      }

      // Only rotate directional needle/bolt projectiles along their velocity vector
      let drawRot = this.rot;
      if (this.alignToVelocity && !this.spinSpeed && Math.abs(this.vy) > 15 && Math.abs(this.vx) > 20) {
        const ang = Math.atan2(this.vy, Math.abs(this.vx));
        drawRot = this.facing >= 0 ? ang : -ang;
      }

      window.AssetStore.drawVfx(ctx, this.vfx, this.frame, this.x, this.y, this.facing, this.scale, drawRot, 1.0);
    }
  }

  class PlayerAang {
    constructor(x, y) {
      this.id = "player_aang";
      this.x = x;
      this.y = y;
      this.vx = 0;
      this.vy = 0;
      this.facing = 1;
      this.onGround = false;
      this.jumpsLeft = 2;
      this.gliding = false;
      this.dropThroughTimer = 0;

      this.maxHp = 140;
      this.hp = 140;
      this.maxChi = 100;
      this.chi = 100;
      this.avatarGauge = 35; // Starts partially charged from Iceberg awakening!
      this.avatarTimer = 0;

      this.activeElement = 0; // 0: Air, 1: Water, 2: Earth, 3: Fire
      this.cooldowns = [0, 0, 0, 0];
      this.maxCooldowns = [2.2, 2.5, 3.0, 2.6];
      this.kataraCd = 0;
      this.kataraMaxCd = 9.0;
      this.sokkaCd = 0;
      this.sokkaMaxCd = 7.5;
      this.tophCd = 0;
      this.tophMaxCd = 8.5;

      this.state = "idle"; // idle, run, jump, attack, cast, scooter, hurt, victory
      this.stateTimer = 0;
      this.anim = "idle";
      this.animFrame = 0;

      this.comboStep = 0;
      this.comboResetTimer = 0;
      this.attackHitDone = false;
      this.invulnTimer = 0;
      this.flashTimer = 0;

      this.afterimages = [];
      this.comboCount = 0;
      this.maxComboAchieved = 0;
      this.comboDecayTimer = 0;

      // Mobile RPG Upgrade multipliers & Combat Juice
      this.chiRegenBonus = 0;
      this.airWaterMul = 1.0;
      this.earthFireMul = 1.0;
      this.avatarGainMul = 1.0;
      this.avatarDurBonus = 0;
      this.counterBuffTimer = 0;
    }

    applyUpgrades(upg) {
      if (!upg) return;
      const hpLv = upg.hp || 0;
      const chiLv = upg.chi || 0;
      const awLv = upg.airWater || 0;
      const efLv = upg.earthFire || 0;
      const allyLv = upg.allies || 0;
      const avLv = upg.avatar || 0;

      this.maxHp = 140 + hpLv * 25;
      this.hp = this.maxHp;
      this.maxChi = 100 + chiLv * 18;
      this.chi = this.maxChi;
      this.chiRegenBonus = chiLv * 3.5;
      this.airWaterMul = 1.0 + awLv * 0.14;
      this.earthFireMul = 1.0 + efLv * 0.14;
      const cdMul = Math.max(0.55, 1.0 - allyLv * 0.09);
      this.kataraMaxCd = +(9.0 * cdMul).toFixed(2);
      this.sokkaMaxCd = +(7.5 * cdMul).toFixed(2);
      this.tophMaxCd = +(8.5 * cdMul).toFixed(2);
      this.avatarGainMul = 1.0 + avLv * 0.15;
      this.avatarDurBonus = avLv * 1.4;
    }

    get isAvatarState() {
      return this.avatarTimer > 0;
    }

    addCombo() {
      this.comboCount += 1;
      this.maxComboAchieved = Math.max(this.maxComboAchieved, this.comboCount);
      this.comboDecayTimer = 3.2;
    }

    gainAvatarEnergy(amount) {
      if (this.isAvatarState) return;
      this.avatarGauge = Math.min(100, this.avatarGauge + amount * (this.avatarGainMul || 1.0));
    }

    update(dt, input, game) {
      // Regenerate Chi & Avatar State upkeep
      const chiRegen = (this.isAvatarState ? 45 : 14) + (this.chiRegenBonus || 0);
      this.chi = Math.min(this.maxChi, this.chi + chiRegen * dt);
      if (this.counterBuffTimer > 0) this.counterBuffTimer -= dt;

      if (this.avatarTimer > 0) {
        this.avatarTimer -= dt;
        this.hp = Math.min(this.maxHp, this.hp + 4.5 * dt);
        if (Math.random() < 0.45) {
          game.particles.burst(this.x + (Math.random() * 40 - 20), this.y - 54, "#67e8f9", 1, 75, 3.2, -90);
        }
      }

      for (let i = 0; i < 4; i++) {
        if (this.cooldowns[i] > 0) this.cooldowns[i] = Math.max(0, this.cooldowns[i] - dt);
      }
      if (this.kataraCd > 0) this.kataraCd = Math.max(0, this.kataraCd - dt);
      if (this.sokkaCd > 0) this.sokkaCd = Math.max(0, this.sokkaCd - dt);
      if (this.tophCd > 0) this.tophCd = Math.max(0, this.tophCd - dt);
      if (this.invulnTimer > 0) this.invulnTimer -= dt;
      if (this.flashTimer > 0) this.flashTimer -= dt;
      if (this.dropThroughTimer > 0) this.dropThroughTimer -= dt;
      if (this.comboResetTimer > 0) {
        this.comboResetTimer -= dt;
        if (this.comboResetTimer <= 0) this.comboStep = 0;
      }
      if (this.comboDecayTimer > 0) {
        this.comboDecayTimer -= dt;
        if (this.comboDecayTimer <= 0) this.comboCount = 0;
      }

      for (let i = this.afterimages.length - 1; i >= 0; i--) {
        this.afterimages[i].life -= dt;
        if (this.afterimages[i].life <= 0) this.afterimages.splice(i, 1);
      }

      if (game.dialogueActive || this.state === "victory") {
        this.vx *= 0.78;
        this.applyPhysics(dt, game.world);
        if (this.state === "victory") {
          this.anim = "hurt_victory";
          this.animFrame = 2 + ((game.time * 4) % 2);
        } else {
          this.anim = this.isAvatarState ? "avatar_state" : "idle";
          this.animFrame = (this.animFrame + dt * 6) % 4;
        }
        return;
      }

      // Check Ultimate Avatar State activation [R]
      if (input.wasPressed("KeyR") && this.avatarGauge >= 100 && !this.isAvatarState) {
        this.activateAvatarState(game);
      }

      // Check Companion Assists: [Q] Katara, [E] Sokka Boomerang, [F] Toph Seismic Slam!
      if (input.wasPressed("KeyQ") && this.kataraCd <= 0) {
        this.summonKatara(game);
      }
      if (input.wasPressed("KeyE") && this.sokkaCd <= 0) {
        this.summonSokka(game);
      }
      if (input.wasPressed("KeyF") && this.tophCd <= 0) {
        this.summonToph(game);
      }

      // Element hotkeys [1], [2], [3], [4] -> select element AND cast immediately!
      const elemKeys = ["Digit1", "Digit2", "Digit3", "Digit4"];
      for (let i = 0; i < 4; i++) {
        if (input.wasPressed(elemKeys[i])) {
          this.activeElement = i;
          if (this.state !== "hurt") {
            this.tryCastElement(i, game);
          }
        }
      }
      if (input.wasPressed("Tab")) {
        this.activeElement = (this.activeElement + 1) % 4;
      }

      // Handle Hurt State
      if (this.state === "hurt") {
        this.stateTimer -= dt;
        this.anim = "hurt_victory";
        this.animFrame = Math.min(1, Math.floor((1 - this.stateTimer / 0.34) * 2));
        this.vx *= 0.88;
        this.applyPhysics(dt, game.world);
        if (this.stateTimer <= 0) this.state = "idle";
        return;
      }

      // Air Scooter Dash / Perfect Dodge [L] or [ShiftLeft]/[ShiftRight]
      if (input.wasPressed("KeyL", "ShiftLeft", "ShiftRight") && this.state !== "scooter" && this.chi >= 12) {
        this.chi -= this.isAvatarState ? 0 : 12;
        this.state = "scooter";
        this.stateTimer = 0.42;
        this.invulnTimer = 0.44;
        this.vx = this.facing * 575;
        this.vy = Math.min(0, this.vy);
        this.scooterHits = new Set();
        window.GameAudio.sfx("air_scooter");
        game.particles.burst(this.x, this.y - 24, "#7dd3fc", 12, 190, 4.0);

        // Perfect Dodge detection: enemy mid-attack or enemy projectile nearby!
        const nearDanger =
          game.enemies.some((e) => !e.dead && e.state === "attack" && Math.abs(e.x - this.x) < 165) ||
          game.projectiles.some((pr) => pr.team === "enemy" && !pr.dead && Math.hypot(pr.x - this.x, pr.y - (this.y - 54)) < 120);
        if (nearDanger) {
          this.chi = Math.min(this.maxChi, this.chi + 22);
          this.gainAvatarEnergy(10);
          this.counterBuffTimer = 3.0;
          game.slowmoTimer = Math.max(game.slowmoTimer || 0, 0.24);
          game.particles.burst(this.x, this.y - 54, "#fef08a", 16, 260, 4.5);
          game.particles.floatText(this.x, this.y - 118, "⚡ NÉ HOÀN HẢO! (+22 KHÍ • BẠO KÍCH)", "#fef08a", 21);
        }
      }

      if (this.state === "scooter") {
        this.stateTimer -= dt;
        this.vx = this.facing * 560;
        this.anim = "air_scooter";
        this.animFrame = (this.animFrame + dt * 18) % 8;
        if (Math.random() < 0.65) {
          this.afterimages.push({
            x: this.x,
            y: this.y,
            facing: this.facing,
            anim: "air_scooter",
            frame: this.animFrame,
            life: 0.18,
          });
        }
        // Ramming damage + backstab setup!
        for (const e of game.enemies) {
          if (!e.dead && !this.scooterHits.has(e.id) && Math.abs(e.x - this.x) < 52 && Math.abs(e.y - this.y) < 68) {
            this.scooterHits.add(e.id);
            e.takeDamage(16, this.facing * 240, -140, "air", true, game);
            this.addCombo();
            this.gainAvatarEnergy(4);
          }
        }
        this.applyPhysics(dt, game.world);
        if (this.stateTimer <= 0) {
          this.state = "idle";
          this.vx *= 0.45;
        }
        return;
      }

      // Cast Bending Skill [K]
      if (input.wasPressed("KeyK") && this.state !== "cast") {
        this.tryCastElement(this.activeElement, game);
      }

      // Normal 3-Hit Staff + Airbending Combo [J]
      if (input.wasPressed("KeyJ") && this.state !== "cast") {
        if (this.state !== "attack" || this.stateTimer < 0.14) {
          this.startComboHit(game);
        }
      }

      // Update Active Attack / Cast state
      if (this.state === "attack" || this.state === "cast") {
        this.stateTimer -= dt;
        // Allow slight horizontal drift control
        let moveDir = 0;
        if (input.isDown("KeyA", "ArrowLeft")) moveDir -= 1;
        if (input.isDown("KeyD", "ArrowRight")) moveDir += 1;
        this.vx = moveDir * 125 + this.vx * 0.65;

        const dur = this.currentActionDuration || 0.32;
        const progress = Math.max(0, Math.min(1, 1 - this.stateTimer / dur));

        if (this.state === "attack") {
          this.anim = "combo_air";
          const subStart = this.comboStep === 1 ? 0 : this.comboStep === 2 ? 1 : 2;
          const subLen = this.comboStep === 3 ? 2 : 2;
          this.animFrame = Math.min(3, subStart + Math.floor(progress * subLen));
          if (!this.attackHitDone && progress >= 0.35) {
            this.attackHitDone = true;
            this.executeMeleeHitbox(game);
          }
        } else {
          this.animFrame = Math.min(3, Math.floor(progress * 4));
        }

        this.applyPhysics(dt, game.world);
        if (this.stateTimer <= 0) {
          this.state = "idle";
        }
        return;
      }

      // Standard Horizontal Movement & Jump / Glider
      let move = 0;
      if (input.isDown("KeyA", "ArrowLeft")) move -= 1;
      if (input.isDown("KeyD", "ArrowRight")) move += 1;
      if (move !== 0) this.facing = move;

      const topSpeed = (this.isAvatarState ? 395 : 325) * (this.gliding ? 1.18 : 1.0);
      const accel = this.onGround ? 2400 : 1650;
      if (move !== 0) {
        this.vx += move * accel * dt;
        if (Math.abs(this.vx) > topSpeed) this.vx = Math.sign(this.vx) * topSpeed;
      } else {
        const friction = this.onGround ? 0.76 : 0.92;
        this.vx *= Math.pow(friction, dt * 60);
        if (Math.abs(this.vx) < 8) this.vx = 0;
      }

      // Drop down through thin ice platforms: S/Down + Jump
      const jumpPressed = input.wasPressed("KeyW", "ArrowUp", "Space");
      if (jumpPressed && input.isDown("KeyS", "ArrowDown") && this.onGround) {
        this.dropThroughTimer = 0.26;
        this.onGround = false;
        this.y += 6;
      } else if (jumpPressed && this.jumpsLeft > 0) {
        const isDouble = !this.onGround && this.jumpsLeft === 1;
        this.vy = isDouble ? -590 : -640;
        this.onGround = false;
        this.jumpsLeft -= 1;
        window.GameAudio.sfx("jump");
        game.particles.burst(this.x, this.y - 4, "#e0f2fe", isDouble ? 14 : 8, 150, 4.0, 120);
        if (isDouble) {
          game.particles.spawnVfx("air_slash", this.x, this.y + 4, this.facing, 0.65, 24);
        }
      }

      // Hold Jump while falling -> Open Airbender Glider!
      const holdingJump = input.isDown("KeyW", "ArrowUp", "Space");
      if (!this.onGround && this.vy > 35 && holdingJump) {
        if (!this.gliding) {
          this.gliding = true;
          window.GameAudio.sfx("glider");
        }
      } else {
        this.gliding = false;
      }

      this.applyPhysics(dt, game.world);

      // Select Animation
      if (!this.onGround) {
        this.anim = "jump_glider";
        if (this.vy < -40) {
          this.animFrame = this.vy < -280 ? 0 : 1;
        } else if (this.gliding) {
          this.animFrame = 2;
        } else {
          this.animFrame = 3;
        }
      } else if (Math.abs(this.vx) > 28) {
        this.anim = "run";
        this.animFrame = (this.animFrame + dt * (this.isAvatarState ? 13 : 10)) % 4;
      } else {
        this.anim = this.isAvatarState ? "avatar_state" : "idle";
        this.animFrame = (this.animFrame + dt * (this.isAvatarState ? 8 : 6)) % 4;
      }
    }

    applyPhysics(dt, world) {
      const grav = this.gliding ? 340 : 1480;
      const prevY = this.y;
      this.vy += grav * dt;
      if (this.gliding && this.vy > 145) {
        this.vy = 145;
      }
      this.x += this.vx * dt;
      this.y += this.vy * dt;

      // Clamp to camera/world bounds
      const minBound = world.activeLock ? world.activeLock.minX + 34 : 36;
      const maxBound = world.activeLock ? world.activeLock.maxX - 34 : world.width - 36;
      if (this.x < minBound) {
        this.x = minBound;
        this.vx = 0;
      }
      if (this.x > maxBound) {
        this.x = maxBound;
        this.vx = 0;
      }

      // Check elevated thin platforms first
      this.onGround = false;
      if (this.vy >= 0 && this.dropThroughTimer <= 0) {
        for (const plat of world.platforms) {
          if (this.x >= plat.x && this.x <= plat.x + plat.w) {
            if (prevY <= plat.y + 8 && this.y >= plat.y) {
              this.y = plat.y;
              this.vy = 0;
              this.onGround = true;
              this.jumpsLeft = 2;
              this.gliding = false;
              break;
            }
          }
        }
      }

      // Check solid ground heightmap
      if (!this.onGround) {
        const gy = world.getGroundY(this.x);
        if (this.y >= gy) {
          this.y = gy;
          this.vy = 0;
          this.onGround = true;
          this.jumpsLeft = 2;
          this.gliding = false;
        }
      }

      // Earth Rock Wall horizontal barrier
      if (world.interactiveNodes) {
        for (const node of world.interactiveNodes) {
          if (node.type === "earth_rock_wall" && !node.broken) {
            if (Math.abs(this.x - node.x) < 54 && this.y > node.y - 110) {
              this.x = this.x < node.x ? node.x - 54 : node.x + 54;
              this.vx = 0;
            }
          }
        }
      }

      // Chasm fall safety respawn
      if (this.y > 750 && world.getNearestSafeGround) {
        const safe = world.getNearestSafeGround(this.x - 40);
        this.x = safe.x;
        this.y = safe.y - 12;
        this.vy = 0;
        this.vx = 0;
        this.invulnTimer = Math.max(this.invulnTimer, 1.0);
        game.particles.floatText(this.x, this.y - 96, "Rơi xuống vực! (-12 HP)", "#fca5a5", 19);
        this.hp = Math.max(1, this.hp - 12);
      }
    }

    startComboHit(game) {
      this.comboStep = (this.comboStep % 3) + 1;
      const speedMul = this.isAvatarState ? 0.76 : 1.0;
      this.currentActionDuration = (this.comboStep === 3 ? 0.36 : 0.27) * speedMul;
      this.state = "attack";
      this.stateTimer = this.currentActionDuration;
      this.comboResetTimer = 0.75;
      this.attackHitDone = false;
      this.vx = this.facing * (this.comboStep === 3 ? 210 : 145);
      window.GameAudio.sfx("air_slash");
    }

    executeMeleeHitbox(game) {
      const reach = this.comboStep === 3 ? 105 : 88;
      const dmgBase = this.comboStep === 1 ? 16 : this.comboStep === 2 ? 20 : 28;
      const dmg = Math.round(dmgBase * (this.isAvatarState ? 1.45 : 1.0));
      const hitX = this.x + this.facing * (reach * 0.55);

      game.particles.spawnVfx("air_slash", this.x + this.facing * 46, this.y - 54, this.facing, this.comboStep === 3 ? 0.95 : 0.72, 24);

      // Hit destructible crates
      game.world.hitPropsAt(hitX, this.y - 44, reach * 0.65, game);

      // Hit enemies in melee arc
      let hitAny = false;
      for (const e of game.enemies) {
        if (e.dead) continue;
        const dx = (e.x - this.x) * this.facing;
        const dy = Math.abs(e.y - this.y);
        if (dx >= -24 && dx <= reach && dy <= 76) {
          const kbX = this.facing * (this.comboStep === 3 ? 310 : 165);
          const kbY = this.comboStep === 2 ? -240 : -90;
          e.takeDamage(dmg, kbX, kbY, "air", this.isAvatarState, game);
          hitAny = true;
        }
      }
      if (hitAny) {
        this.addCombo();
        this.gainAvatarEnergy(6);
        game.triggerHitstop(this.comboStep === 3 ? 0.055 : 0.03);
      }

      // Combo Hit 3 (or Avatar State every swing!) launches an Elemental wave!
      if (this.comboStep === 3 || this.isAvatarState) {
        const avatarComboVfx = this.comboStep === 1 ? "air_slash" : this.comboStep === 2 ? "water_whip" : "fire_stream";
        const avatarComboElem = this.comboStep === 1 ? "air" : this.comboStep === 2 ? "water" : "fire";
        game.projectiles.push(
          new BendingProjectile({
            x: this.x + this.facing * 48,
            y: this.y - 54,
            vx: this.facing * (this.isAvatarState ? 620 : 560),
            facing: this.facing,
            vfx: this.isAvatarState ? avatarComboVfx : "air_slash",
            scale: this.isAvatarState ? 1.12 : 0.86,
            radius: this.isAvatarState ? 46 : 38,
            damage: this.isAvatarState ? 30 : 20,
            pierce: this.isAvatarState ? 5 : 3,
            life: 0.95,
            element: this.isAvatarState ? avatarComboElem : "air",
            breaksGuard: this.isAvatarState,
            chill: this.isAvatarState && this.comboStep === 2,
            burn: this.isAvatarState && this.comboStep === 3,
          })
        );
      }
    }

    tryCastElement(elemIdx, game) {
      const costs = [18, 20, 24, 22];
      const cost = this.isAvatarState ? 0 : costs[elemIdx];
      if (this.cooldowns[elemIdx] > 0) {
        return false;
      }
      if (this.chi < cost) {
        game.particles.floatText(this.x, this.y - 96, "Thiếu Khí (Chi)!", "#93c5fd", 17);
        return false;
      }

      this.chi -= cost;
      const cdMul = this.isAvatarState ? 0.45 : 1.0;
      this.cooldowns[elemIdx] = this.maxCooldowns[elemIdx] * cdMul;
      this.state = "cast";
      this.currentActionDuration = 0.36;
      this.stateTimer = 0.36;
      const dmgMul = this.isAvatarState ? 1.4 : 1.0;
      if (game.world && game.world.triggerBendingTerrain) {
        game.world.triggerBendingTerrain(this.x + this.facing * 64, this.y, this.facing, elemIdx, game, this.isAvatarState);
      }

      if (elemIdx === 0) {
        // PHONG THUẬT: Mặt đất = Lốc Xoáy; Trên không / Avatar State = Xung Kích Khí Cầu + Lốc Xoáy!
        this.anim = "cast_fire_tornado";
        window.GameAudio.sfx("air_tornado");
        if (!this.onGround && !this.isAvatarState) {
          game.particles.floatText(this.x, this.y - 108, "Bão Khí Xung Kích!", "#bae6fd", 20);
          game.particles.spawnVfx("air_rings", this.x + this.facing * 32, this.y - 52, this.facing, 1.15, 18);
          game.projectiles.push(
            new BendingProjectile({
              x: this.x + this.facing * 54,
              y: this.y - 54,
              vx: this.facing * 720,
              vy: 90,
              syncToLife: true,
              facing: this.facing,
              vfx: "air_gust",
              scale: 1.38,
              radius: 58,
              damage: Math.round(28 * dmgMul),
              pierce: 8,
              life: 0.72,
              element: "air",
              breaksGuard: true,
              liftY: -260,
            })
          );
        } else {
          game.particles.floatText(
            this.x,
            this.y - 108,
            this.isAvatarState ? "Cuồng Phong Thế Thần!" : "Lốc Xoáy Phong Thuật!",
            "#7dd3fc",
            20
          );
          game.projectiles.push(
            new BendingProjectile({
              x: this.x + this.facing * 64,
              y: this.y - 60,
              vx: this.facing * 560,
              accelX: this.facing * 260,
              syncToLife: true,
              facing: this.facing,
              vfx: "air_tornado_col",
              scale: this.isAvatarState ? 1.5 : 1.32,
              radius: 58,
              damage: Math.round(22 * dmgMul),
              pierce: 99,
              multiHitInterval: 0.16,
              life: 0.92,
              element: "air",
              breaksGuard: true,
              liftY: -220,
            })
          );
          if (this.isAvatarState) {
            game.projectiles.push(
              new BendingProjectile({
                x: this.x + this.facing * 42,
                y: this.y - 56,
                vx: this.facing * 760,
                syncToLife: true,
                facing: this.facing,
                vfx: "air_gust",
                scale: 1.3,
                radius: 52,
                damage: 26,
                pierce: 8,
                life: 0.65,
                element: "air",
                breaksGuard: true,
              })
            );
          }
        }
      } else if (elemIdx === 1) {
        // THỦY THUẬT: Mặt đất = Thủy Long Roi; Trên không = Mưa Băng Tiễn; Avatar State = Sóng Thần Bắc Cực!
        this.anim = "cast_water";
        window.GameAudio.sfx("water_whip");
        if (!this.onGround && !this.isAvatarState) {
          game.particles.floatText(this.x, this.y - 108, "Mưa Băng Tiễn!", "#7dd3fc", 20);
          [-90, 0, 90].forEach((vyOffset) => {
            game.projectiles.push(
              new BendingProjectile({
                x: this.x + this.facing * 48,
                y: this.y - 56,
                vx: this.facing * 690,
                vy: vyOffset,
                syncToLife: true,
                facing: this.facing,
                vfx: "water_ice_shards",
                scale: 1.05,
                radius: 36,
                damage: Math.round(18 * dmgMul),
                pierce: 3,
                life: 0.72,
                element: "water",
                chill: true,
              })
            );
          });
        } else {
          game.particles.floatText(
            this.x,
            this.y - 108,
            this.isAvatarState ? "Sóng Thần Bắc Cực!" : "Thủy Long Roi!",
            "#38bdf8",
            20
          );
          game.projectiles.push(
            new BendingProjectile({
              x: this.x + this.facing * 62,
              y: this.y - 58,
              vx: this.facing * 680,
              accelX: this.facing * 240,
              syncToLife: true,
              facing: this.facing,
              vfx: this.isAvatarState ? "water_wave" : "water_whip",
              scale: this.isAvatarState ? 1.48 : 1.34,
              radius: 54,
              damage: Math.round(30 * dmgMul),
              pierce: 6,
              life: 0.75,
              element: "water",
              chill: true,
              breaksGuard: this.isAvatarState,
            })
          );
          if (this.isAvatarState) {
            [-70, 70].forEach((vyOffset) => {
              game.projectiles.push(
                new BendingProjectile({
                  x: this.x + this.facing * 46,
                  y: this.y - 56,
                  vx: this.facing * 720,
                  vy: vyOffset,
                  syncToLife: true,
                  facing: this.facing,
                  vfx: "water_ice_shards",
                  scale: 1.15,
                  radius: 38,
                  damage: 22,
                  pierce: 4,
                  life: 0.7,
                  element: "water",
                  chill: true,
                })
              );
            });
          }
        }
      } else if (elemIdx === 2) {
        // THỔ THUẬT: Tính vị trí địch đứng để dựng sóng trụ đất kết thúc đúng tại chân địch, trụ trước tự tan!
        this.anim = "cast_earth";
        window.GameAudio.sfx("earth_slam");
        game.camera.shake(10, 0.24);

        const startX = this.x + this.facing * 72;
        if (this.onGround) {
          // Chiêu 1 (Mặt đất): Sóng Trụ Địa Chấn tìm mục tiêu gần nhất phía trước
          game.particles.floatText(
            this.x,
            this.y - 108,
            this.isAvatarState ? "Địa Chấn Ngũ Nhạc!" : "Sóng Trụ Địa Chấn!",
            "#fde047",
            21
          );
          if (this.isAvatarState) {
            game.projectiles.push(
              new BendingProjectile({
                x: startX,
                y: this.y - 60,
                vx: this.facing * 540,
                vy: -120,
                gravity: 820,
                bounceGround: true,
                syncToLife: true,
                facing: this.facing,
                vfx: "earth_stone",
                scale: 1.18,
                radius: 48,
                damage: 36,
                pierce: 4,
                life: 1.25,
                element: "earth",
                breaksGuard: true,
              })
            );
          }
          let targetEnemy = null;
          let bestDist = 480;
          for (const e of game.enemies) {
            if (e.dead) continue;
            const d = (e.x - this.x) * this.facing;
            if (d > 40 && d < bestDist) {
              bestDist = d;
              targetEnemy = e;
            }
          }
          const endX = targetEnemy ? targetEnemy.x : this.x + this.facing * 280;
          const totalDist = Math.max(70, Math.abs(endX - startX));
          const steps = Math.max(2, Math.min(4, Math.round(totalDist / 95) + 1));

          for (let idx = 0; idx < steps; idx++) {
            const ratio = steps === 1 ? 1 : idx / (steps - 1);
            const px = startX + (endX - startX) * ratio;
            const isFinal = idx === steps - 1;
            const delay = idx * 0.08;

            const spawnPillar = () => {
              const gy = game.world.getGroundY(px);
              // Trụ trước trồi nhanh rồi biến mất (fps cao), trụ cuối tại chân địch giữ lâu & to hơn!
              const vfxName = isFinal ? "earth_wall" : "earth_pillar";
              const sc = isFinal ? 1.18 : 0.88;
              const fps = isFinal ? 9 : 14;
              game.particles.spawnVfx(vfxName, px, gy - 54, this.facing, sc, fps);
              game.world.hitPropsAt(px, gy - 40, 65, game);

              if (isFinal) {
                game.particles.spawnVfx("earth_dust_impact", px, gy - 32, this.facing, 0.9, 16);
                game.particles.burst(px, gy - 12, "#a16207", 14, 220, 4.8);
                for (const e of game.enemies) {
                  if (!e.dead && Math.abs(e.x - px) < 90 && Math.abs(e.y - gy) < 110) {
                    e.takeDamage(Math.round(38 * dmgMul), this.facing * 220, -370, "earth", true, game);
                    this.addCombo();
                    this.gainAvatarEnergy(10);
                  }
                }
              }
            };

            if (delay === 0 || !game.scheduleSpawn) spawnPillar();
            else game.scheduleSpawn(delay, spawnPillar);
          }
        } else {
          // Chiêu 2 (Trên không): Phi Thạch Thổ Quốc ném tảng đá từ trên cao!
          game.particles.floatText(this.x, this.y - 108, "Phi Thạch Thổ Quốc!", "#fde047", 21);
          game.projectiles.push(
            new BendingProjectile({
              x: startX,
              y: this.y - 44,
              vx: this.facing * 480,
              vy: 90,
              gravity: 880,
              bounceGround: true,
              syncToLife: true,
              facing: this.facing,
              vfx: "earth_stone",
              scale: 1.05,
              radius: 44,
              damage: Math.round(34 * dmgMul),
              pierce: 3,
              life: 1.35,
              element: "earth",
              breaksGuard: true,
            })
          );
        }
      } else if (elemIdx === 3) {
        // HỎA THUẬT: Mặt đất = Hỏa Long Liệt Trảm; Trên không = Hỏa Phượng Cuồng Phong; Avatar State = Rồng Lửa Cầu Vồng!
        this.anim = "cast_fire_tornado";
        window.GameAudio.sfx("fire_blast");
        game.particles.burst(this.x + this.facing * 42, this.y - 56, "#fb923c", 10, 210, 4.2, -50);
        if (!this.onGround && !this.isAvatarState) {
          game.particles.floatText(this.x, this.y - 108, "Hỏa Phượng Cuồng Phong!", "#fb923c", 20);
          game.projectiles.push(
            new BendingProjectile({
              x: this.x + this.facing * 56,
              y: this.y - 54,
              vx: this.facing * 520,
              vy: 80,
              syncToLife: true,
              facing: this.facing,
              vfx: "fire_tornado_vfx",
              scale: 1.26,
              radius: 52,
              damage: Math.round(24 * dmgMul),
              pierce: 99,
              multiHitInterval: 0.16,
              life: 0.88,
              element: "fire",
              burn: true,
              breaksGuard: true,
            })
          );
        } else {
          game.particles.floatText(
            this.x,
            this.y - 108,
            this.isAvatarState ? "Hỏa Long Thế Thần!" : "Hỏa Long Liệt Trảm!",
            "#fb923c",
            20
          );
          game.projectiles.push(
            new BendingProjectile({
              x: this.x + this.facing * 54,
              y: this.y - 56,
              vx: this.facing * 460,
              accelX: this.facing * 360,
              syncToLife: true,
              facing: this.facing,
              vfx: "fire_stream",
              scale: this.isAvatarState ? 1.46 : 1.28,
              radius: 54,
              damage: Math.round(34 * dmgMul),
              pierce: this.isAvatarState ? 8 : 5,
              life: 0.95,
              element: "fire",
              burn: true,
              breaksGuard: this.isAvatarState,
            })
          );
          if (this.isAvatarState) {
            game.projectiles.push(
              new BendingProjectile({
                x: this.x + this.facing * 48,
                y: this.y - 58,
                vx: this.facing * 540,
                syncToLife: true,
                facing: this.facing,
                vfx: "fire_tornado_vfx",
                scale: 1.32,
                radius: 54,
                damage: 26,
                pierce: 99,
                multiHitInterval: 0.16,
                life: 0.95,
                element: "fire",
                burn: true,
                breaksGuard: true,
              })
            );
          }
        }
      }
      return true;
    }

    summonKatara(game) {
      this.kataraCd = this.kataraMaxCd;
      const healAmt = 32;
      this.hp = Math.min(this.maxHp, this.hp + healAmt);
      this.chi = Math.min(this.maxChi, this.chi + 25);
      window.GameAudio.sfx("heal");
      window.GameAudio.sfx("water_whip");
      game.particles.spawnVfx("spirit_heal_orb", this.x, this.y - 54, 1, 1.15, 16);
      game.particles.floatText(this.x, this.y - 112, `Katara Trị Thủy +${healAmt} HP!`, "#67e8f9", 21);

      game.companions.push({
        sprite: "katara",
        anim: "water_lance",
        x: this.x - this.facing * 48,
        y: this.y,
        facing: this.facing,
        frame: 0,
        life: 1.05,
      });

      // Massive piercing Southern Water Tribe Tidal Wave!
      game.projectiles.push(
        new BendingProjectile({
          x: this.x,
          y: this.y - 56,
          vx: this.facing * 520,
          syncToLife: true,
          facing: this.facing,
          vfx: "water_wave",
          scale: 1.55,
          radius: 62,
          damage: 38,
          pierce: 10,
          life: 1.2,
          element: "water",
          breaksGuard: true,
          chill: true,
        })
      );
    }

    summonSokka(game) {
      this.sokkaCd = this.sokkaMaxCd;
      window.GameAudio.sfx("air_slash");
      game.particles.floatText(this.x, this.y - 112, "Sokka: Boomerang Thép!", "#7dd3fc", 20);
      game.companions.push({
        sprite: "sokka",
        anim: "boomerang",
        x: this.x - this.facing * 54,
        y: this.y,
        facing: this.facing,
        frame: 0,
        life: 0.95,
      });
      // Spinning Water Tribe Steel Boomerang that curves back!
      game.projectiles.push(
        new BendingProjectile({
          x: this.x + this.facing * 24,
          y: this.y - 58,
          vx: this.facing * 680,
          facing: this.facing,
          vfx: "sokka_boomerang",
          spinSpeed: 18,
          boomerangReturn: true,
          scale: 1.15,
          radius: 42,
          damage: 34,
          pierce: 8,
          multiHitInterval: 0.35,
          life: 1.4,
          element: "air",
          trailColor: "#bae6fd",
        })
      );
    }

    summonToph(game) {
      this.tophCd = this.tophMaxCd;
      window.GameAudio.sfx("earth_slam");
      game.camera.shake(12, 0.3);
      game.particles.floatText(this.x, this.y - 116, "Toph: Địa Chấn Phá Khiên!", "#a3e635", 22);
      game.companions.push({
        sprite: "toph",
        anim: "earth_slam",
        x: this.x + this.facing * 36,
        y: this.y,
        facing: this.facing,
        frame: 0,
        life: 1.1,
      });
      // Toph erupts 1 massive stone wall in front and hurls 1 boulder cleanly!
      if (game.world && game.world.triggerBendingTerrain) {
        game.world.triggerBendingTerrain(this.x + this.facing * 80, this.y, this.facing, 2, game, true);
      }
      const wallX = this.x + this.facing * 95;
      game.particles.spawnVfx("earth_wall", wallX, this.y - 54, this.facing, 1.18, 10);
      for (const e of game.enemies) {
        if (!e.dead && Math.abs(e.x - this.x) < 250) {
          const dir = e.x >= this.x ? 1 : -1;
          e.takeDamage(42, dir * 240, -320, "earth", true, game);
        }
      }
      game.projectiles.push(
        new BendingProjectile({
          x: this.x + this.facing * 64,
          y: this.y - 50,
          vx: this.facing * 490,
          vy: -160,
          gravity: 860,
          bounceGround: true,
          syncToLife: true,
          facing: this.facing,
          vfx: "earth_stone",
          scale: 1.32,
          radius: 48,
          damage: 36,
          pierce: 5,
          life: 1.4,
          element: "earth",
          breaksGuard: true,
        })
      );
    }

    activateAvatarState(game) {
      this.avatarGauge = 0;
      this.avatarTimer = 10.0;
      this.chi = this.maxChi;
      this.hp = Math.min(this.maxHp, this.hp + 35);
      this.cooldowns = [0, 0, 0, 0];
      this.avatarTimer = 10.0 + (this.avatarDurBonus || 0);
      this.avatarGauge = 0;
      this.invulnTimer = 1.2;
      window.GameAudio.sfx("avatar_awaken");
      if (game.triggerAvatarCutIn) game.triggerAvatarCutIn();
      game.camera.shake(14, 0.45);
      game.triggerHitstop(0.12);
      game.particles.burst(this.x, this.y - 56, "#67e8f9", 34, 340, 6.0, -40);
      game.particles.floatText(this.x, this.y - 125, "TRẠNG THÁI AVATAR THỨC TỈNH!", "#e0f2fe", 26);

      // Immediate radial Elemental Shockwave!
      for (const e of game.enemies) {
        if (!e.dead && Math.abs(e.x - this.x) < 260) {
          const dir = e.x >= this.x ? 1 : -1;
          e.takeDamage(45, dir * 360, -280, "avatar", true, game);
        }
      }
      // Launch bidirectional pure elemental waves (Air + Water + Fire)!
      [-1, 1].forEach((dir) => {
        game.projectiles.push(
          new BendingProjectile({
            x: this.x + dir * 40,
            y: this.y - 56,
            vx: dir * 560,
            syncToLife: true,
            facing: dir,
            vfx: "air_gust",
            scale: 1.32,
            radius: 58,
            damage: 28,
            pierce: 99,
            multiHitInterval: 0.22,
            life: 1.15,
            element: "air",
            breaksGuard: true,
          })
        );
      });
      game.projectiles.push(
        new BendingProjectile({
          x: this.x + this.facing * 64,
          y: this.y - 58,
          vx: this.facing * 520,
          syncToLife: true,
          facing: this.facing,
          vfx: "fire_stream",
          scale: 1.38,
          radius: 56,
          damage: 34,
          pierce: 99,
          multiHitInterval: 0.22,
          life: 1.1,
          element: "fire",
          breaksGuard: true,
          burn: true,
        })
      );
    }

    takeDamage(rawDmg, kbX, kbY, game) {
      if (this.invulnTimer > 0 || this.state === "victory" || this.hp <= 0) return;
      const dmg = Math.max(1, Math.round(rawDmg * (this.isAvatarState ? 0.45 : 1.0)));
      this.hp = Math.max(0, this.hp - dmg);
      this.invulnTimer = 0.72;
      this.flashTimer = 0.18;
      this.gainAvatarEnergy(10);
      window.GameAudio.sfx("hit_heavy");
      game.camera.shake(9, 0.2);
      game.particles.spawnVfx("hit_burst", this.x, this.y - 54, 1, 0.85, 22);
      game.particles.floatText(this.x, this.y - 94, `-${dmg}`, "#f87171", 22);

      if (!this.isAvatarState) {
        this.state = "hurt";
        this.stateTimer = 0.3;
        this.vx = kbX;
        this.vy = kbY;
      }
    }

    draw(ctx) {
      const spriteKey = this.isAvatarState ? "aang_avatar" : "aang";
      const playerScale = 0.83;
      for (const ai of this.afterimages) {
        window.AssetStore.drawSprite(
          ctx,
          spriteKey,
          ai.anim,
          ai.frame,
          ai.x,
          ai.y,
          ai.facing,
          playerScale,
          (ai.life / 0.18) * 0.42,
          true
        );
      }

      // Soft ground shadow
      ctx.save();
      ctx.fillStyle = "rgba(15, 23, 42, 0.42)";
      ctx.beginPath();
      ctx.ellipse(this.x, this.y - 2, 34, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      if (this.isAvatarState) {
        // Iconic 4-Elemental Sphere (Air, Water, Earth, Fire) swirling around Aang!
        const tNow = performance.now();
        const ringFrame = Math.floor((tNow * 0.01) % 4);
        const ringRot = (tNow * 0.0018) % (Math.PI * 2);
        window.AssetStore.drawVfx(
          ctx,
          "avatar_elemental_ring",
          ringFrame,
          this.x,
          this.y - 54,
          1,
          0.9,
          ringRot,
          0.92
        );
      }
      ctx.restore();

      const blinkAlpha = this.invulnTimer > 0 && Math.floor(this.invulnTimer * 20) % 2 === 0 ? 0.58 : 1.0;
      window.AssetStore.drawSprite(
        ctx,
        spriteKey,
        this.anim,
        this.animFrame,
        this.x,
        this.y,
        this.facing,
        playerScale,
        blinkAlpha,
        this.flashTimer > 0
      );
    }
  }

  let NEXT_ENEMY_ID = 1;

  class EnemyUnit {
    constructor(kind, x, y) {
      this.id = `enemy_${NEXT_ENEMY_ID++}`;
      this.kind = kind; // "fire_grunt", "firebender", "shield_captain", "zuko_boss"
      this.x = x;
      this.y = y;
      this.vx = 0;
      this.vy = 0;
      this.facing = -1;
      this.onGround = false;
      this.dead = false;
      this.removeTimer = 0;

      // Stats per archetype
      if (kind === "fire_grunt") {
        this.name = "Lính Hỏa Quốc";
        this.maxHp = 65;
        this.speed = 148;
        this.atkRange = 86;
        this.atkCooldown = 1.35;
      } else if (kind === "firebender") {
        this.name = "Hỏa Thuật Sư";
        this.maxHp = 85;
        this.speed = 162;
        this.atkRange = 330;
        this.atkCooldown = 1.9;
      } else if (kind === "shield_captain") {
        this.name = "Đội Trưởng Khiên Sắt";
        this.maxHp = 135;
        this.speed = 105;
        this.atkRange = 94;
        this.atkCooldown = 1.65;
        this.guardActive = true;
        this.guardBrokenTimer = 0;
      } else if (kind === "dai_li_agent") {
        this.name = "Đặc Vụ Dai Li";
        this.maxHp = 120;
        this.speed = 175;
        this.atkRange = 280;
        this.atkCooldown = 1.55;
      } else if (kind === "sandbender") {
        this.name = "Cát Thuật Sư";
        this.maxHp = 95;
        this.speed = 168;
        this.atkRange = 260;
        this.atkCooldown = 1.7;
      } else if (kind === "buzzard_wasp") {
        this.name = "Ong Kền Kền";
        this.maxHp = 75;
        this.speed = 215;
        this.atkRange = 130;
        this.atkCooldown = 1.4;
      } else if (kind === "fire_tank") {
        this.name = "Xe Tăng Hỏa Quốc";
        this.maxHp = 220;
        this.speed = 92;
        this.atkRange = 360;
        this.atkCooldown = 2.1;
      } else if (kind === "mai_ty_lee") {
        this.name = "Ty Lee (Điểm Huyệt)";
        this.maxHp = 130;
        this.speed = 240;
        this.atkRange = 105;
        this.atkCooldown = 1.1;
      } else if (kind === "mai_enemy") {
        this.name = "Mai (Phi Tiêu)";
        this.maxHp = 125;
        this.speed = 195;
        this.atkRange = 340;
        this.atkCooldown = 1.45;
      } else if (
        [
          "zuko_boss",
          "zhao_boss",
          "bumi_boss",
          "azula_boss",
          "ozai_boss",
          "gyatso_boss",
          "yangchen_boss",
          "long_feng_boss",
          "wan_shi_tong_boss",
          "combustion_man_boss",
          "the_boulder_boss",
          "unagi_boss",
          "jet_boss",
          "huu_swamp_boss",
          "sea_serpent_boss",
          "piandao_boss",
          "hama_boss",
          "iroh_combat_boss",
          "pakku_boss",
          "koh_boss",
          "warden_boss",
          "ran_shaw_dragon_boss",
        ].includes(kind)
      ) {
        this.isBoss = true;
        this.phase2 = false;
        this.patternIdx = 0;
        if (kind === "zuko_boss") {
          this.name = "Hoàng Tử Zuko";
          this.portrait = "zuko";
          this.maxHp = 780; this.speed = 235; this.atkRange = 115; this.atkCooldown = 1.1;
          this.bossProjVfx = "enemy_fireball";
          this.bossWaveVfx = "zuko_twin_wave";
          this.enrageText = "HOÀNG TỬ ZUKO CUỒNG VIÊM (PHASE 2)!";
        } else if (kind === "zhao_boss") {
          this.name = "Đô Đốc Zhao";
          this.portrait = "zhao";
          this.maxHp = 940; this.speed = 195; this.atkRange = 140; this.atkCooldown = 1.15;
          this.bossProjVfx = "fire_arc";
          this.bossWaveVfx = "zuko_twin_wave";
          this.enrageText = "ĐÔ ĐỐC ZHAO BẠO VIÊM (PHASE 2)!";
        } else if (kind === "bumi_boss") {
          this.name = "Quốc Vương Bumi";
          this.portrait = "bumi";
          this.maxHp = 1080; this.speed = 215; this.atkRange = 135; this.atkCooldown = 1.05;
          this.bossProjVfx = "earth_boulder";
          this.bossWaveVfx = "earth_boulder";
          this.enrageText = "VUA BUMI — ĐẠI ĐỊA CHẤN (PHASE 2)!";
        } else if (kind === "azula_boss") {
          this.name = "Công Chúa Azula";
          this.portrait = "azula";
          this.maxHp = 1280; this.speed = 278; this.atkRange = 150; this.atkCooldown = 0.88;
          this.bossProjVfx = "lightning_bolt";
          this.bossWaveVfx = "azula_blue_arc";
          this.enrageText = "CÔNG CHÚA AZULA — LỬA XANH & LÔI ĐIỆN (PHASE 2)!";
        } else if (kind === "ozai_boss") {
          this.name = "Hỏa Vương Ozai";
          this.portrait = "ozai";
          this.maxHp = 1600; this.speed = 265; this.atkRange = 165; this.atkCooldown = 0.82;
          this.bossProjVfx = "lightning_bolt";
          this.bossWaveVfx = "rainbow_dragon_fire";
          this.enrageText = "PHOENIX KING OZAI — SAO CHỔI SOZIN (PHASE 2)!";
        } else if (kind === "gyatso_boss") {
          this.name = "Sư Phụ Gyatso";
          this.portrait = "gyatso";
          this.maxHp = 1380; this.speed = 240; this.atkRange = 145; this.atkCooldown = 0.96;
          this.bossProjVfx = "air_slash";
          this.bossWaveVfx = "air_tornado";
          this.enrageText = "SƯ PHỤ GYATSO — CUỒNG PHONG CHÂN KHÔNG (PHASE 2)!";
        } else if (kind === "yangchen_boss") {
          this.name = "Avatar Yangchen";
          this.portrait = "yangchen";
          this.maxHp = 1720; this.speed = 280; this.atkRange = 165; this.atkCooldown = 0.8;
          this.bossProjVfx = "air_tornado";
          this.bossWaveVfx = "water_whip_proj";
          this.enrageText = "AVATAR YANGCHEN — THỨC TỈNH TỨ ĐẠI NGUYÊN TỐ (PHASE 2)!";
        } else if (kind === "long_feng_boss") {
          this.name = "Long Feng (Dai Li)";
          this.portrait = "long_feng";
          this.maxHp = 1280; this.speed = 220; this.atkRange = 150; this.atkCooldown = 0.96;
          this.bossProjVfx = "crystal_spikes";
          this.bossWaveVfx = "crystal_spikes";
          this.enrageText = "LONG FENG — HẦM PHA LÊ ĐOẠT MỆNH (PHASE 2)!";
        } else if (kind === "wan_shi_tong_boss") {
          this.name = "Cổ Thần Wan Shi Tong";
          this.portrait = "wan_shi_tong";
          this.maxHp = 1240; this.speed = 250; this.atkRange = 160; this.atkCooldown = 0.95;
          this.bossProjVfx = "air_slash";
          this.bossWaveVfx = "azula_blue_arc";
          this.enrageText = "WAN SHI TONG — THỊNH NỘ THƯ VIỆN (PHASE 2)!";
        } else if (kind === "the_boulder_boss") {
          this.name = "The Boulder";
          this.portrait = "the_boulder";
          this.maxHp = 1140; this.speed = 205; this.atkRange = 140; this.atkCooldown = 1.08;
          this.bossProjVfx = "earth_boulder";
          this.bossWaveVfx = "earth_boulder";
          this.enrageText = "THE BOULDER — VÔ ĐỊCH ĐỊA LÔI (PHASE 2)!";
        } else if (kind === "unagi_boss") {
          this.name = "Thủy Quái Unagi";
          this.portrait = "suki";
          this.maxHp = 980; this.speed = 215; this.atkRange = 165; this.atkCooldown = 1.02;
          this.bossProjVfx = "water_whip_proj";
          this.bossWaveVfx = "ice_shards";
          this.enrageText = "THỦY QUÁI UNAGI — ĐẠI HỒNG THỦY (PHASE 2)!";
        } else if (kind === "jet_boss") {
          this.name = "Jet (Chiến Binh Tự Do)";
          this.portrait = "jet";
          this.maxHp = 1020; this.speed = 255; this.atkRange = 130; this.atkCooldown = 0.94;
          this.bossProjVfx = "air_slash";
          this.bossWaveVfx = "air_slash";
          this.enrageText = "JET — SONG KIẾM MÓC CUỒNG PHONG (PHASE 2)!";
        } else if (kind === "huu_swamp_boss") {
          this.name = "Huu (Quái Vật Đầm Lầy)";
          this.portrait = "huu";
          this.maxHp = 1180; this.speed = 195; this.atkRange = 160; this.atkCooldown = 1.06;
          this.bossProjVfx = "crystal_spikes";
          this.bossWaveVfx = "earth_boulder";
          this.enrageText = "HUU — DÂY LEO LINH HỒN ĐẦM LẦY (PHASE 2)!";
        } else if (kind === "sea_serpent_boss") {
          this.name = "Rắn Biển Đèo Mãng Xà";
          this.portrait = "katara";
          this.maxHp = 1220; this.speed = 228; this.atkRange = 170; this.atkCooldown = 0.98;
          this.bossProjVfx = "water_whip_proj";
          this.bossWaveVfx = "water_whip_proj";
          this.enrageText = "MÃNG XÀ BIỂN SÂU — SÓNG THẦN (PHASE 2)!";
        } else if (kind === "piandao_boss") {
          this.name = "Kiếm Sư Piandao";
          this.portrait = "piandao";
          this.maxHp = 1340; this.speed = 258; this.atkRange = 148; this.atkCooldown = 0.9;
          this.bossProjVfx = "air_slash";
          this.bossWaveVfx = "zuko_twin_wave";
          this.enrageText = "PIANDAO — KIẾM PHÁP BẠCH LIÊN (PHASE 2)!";
        } else if (kind === "hama_boss") {
          this.name = "Hama (Huyết Thuật)";
          this.portrait = "hama";
          this.maxHp = 1360; this.speed = 235; this.atkRange = 165; this.atkCooldown = 0.92;
          this.bossProjVfx = "water_whip_proj";
          this.bossWaveVfx = "lightning_bolt";
          this.enrageText = "HAMA — HUYẾT THUẬT TRĂNG TRÒN (PHASE 2)!";
        } else if (kind === "iroh_combat_boss") {
          this.name = "Bác Iroh (Rồng Phương Tây)";
          this.portrait = "iroh";
          this.maxHp = 1520; this.speed = 242; this.atkRange = 160; this.atkCooldown = 0.88;
          this.bossProjVfx = "fire_arc";
          this.bossWaveVfx = "rainbow_dragon_fire";
          this.enrageText = "RỒNG PHƯƠNG TÂY IROH — HỘI BẠCH LIÊN (PHASE 2)!";
        } else if (kind === "pakku_boss") {
          this.name = "Sư Phụ Pakku";
          this.portrait = "pakku";
          this.maxHp = 1120; this.speed = 232; this.atkRange = 155; this.atkCooldown = 0.94;
          this.bossProjVfx = "ice_shards";
          this.bossWaveVfx = "water_whip_proj";
          this.enrageText = "ĐẠI SƯ PAKKU — BẮC THỦY TỘC (PHASE 2)!";
        } else if (kind === "koh_boss") {
          this.name = "Koh (Kẻ Trộm Mặt)";
          this.portrait = "koh";
          this.maxHp = 1180; this.speed = 245; this.atkRange = 170; this.atkCooldown = 0.92;
          this.bossProjVfx = "lightning_bolt";
          this.bossWaveVfx = "energybending_orb";
          this.enrageText = "KOH — HANG CỔ THỤ LINH HỒN (PHASE 2)!";
        } else if (kind === "warden_boss") {
          this.name = "Quản Ngục Thiết Giáp";
          this.portrait = "warden";
          this.maxHp = 1320; this.speed = 205; this.atkRange = 148; this.atkCooldown = 0.96;
          this.bossProjVfx = "fire_arc";
          this.bossWaveVfx = "zuko_twin_wave";
          this.enrageText = "QUẢN NGỤC — HỎA NGỤC BÙNG CHÁY (PHASE 2)!";
        } else if (kind === "ran_shaw_dragon_boss") {
          this.name = "Thần Long Ran & Shaw";
          this.portrait = "ran_shaw";
          this.maxHp = 1440; this.speed = 262; this.atkRange = 180; this.atkCooldown = 0.86;
          this.bossProjVfx = "rainbow_dragon_fire";
          this.bossWaveVfx = "rainbow_dragon_fire";
          this.enrageText = "SONG LONG RAN & SHAW — HỎA LONG CẦU VỒNG (PHASE 2)!";
        } else {
          this.name = "Combustion Man";
          this.portrait = "combustion_man";
          this.maxHp = 1420; this.speed = 205; this.atkRange = 185; this.atkCooldown = 1.05;
          this.bossProjVfx = "enemy_fireball";
          this.bossWaveVfx = "zuko_twin_wave";
          this.enrageText = "COMBUSTION MAN — HỎA NHÃN LIÊN NỔ (PHASE 2)!";
        }

        // Assign flexible combat archetype + element-accurate move names per boss
        const styleMap = {
          zuko_boss: "agile",
          azula_boss: "agile",
          jet_boss: "agile",
          piandao_boss: "agile",
          bumi_boss: "heavy",
          the_boulder_boss: "heavy",
          huu_swamp_boss: "heavy",
          warden_boss: "heavy",
          gyatso_boss: "aerial",
          yangchen_boss: "aerial",
          wan_shi_tong_boss: "aerial",
          ran_shaw_dragon_boss: "aerial",
          koh_boss: "aerial",
          unagi_boss: "aerial",
          sea_serpent_boss: "aerial",
        };
        this.bossStyle = styleMap[kind] || "zoner";

        const moveLabels = {
          bumi_boss: ["Thổ Thạch Trảm!", "Địa Chấn Cước!", "Phi Thạch Liên Hoàn!"],
          the_boulder_boss: ["Thiết Quyền!", "Chấn Địa Cước!", "Ném Tảng Đá!"],
          huu_swamp_boss: ["Dây Leo Quất!", "Đầm Lầy Dậm!", "Gai Linh Hồn!"],
          long_feng_boss: ["Pha Lê Trảm!", "Dai Li Liên Cước!", "Mưa Pha Lê!"],
          gyatso_boss: ["Phong Trảm!", "Cuồng Phong Cước!", "Lốc Xoáy Khí Tộc!"],
          yangchen_boss: ["Thế Thần Trảm!", "Tứ Đại Liên Cước!", "Bão Tố Nguyên Tố!"],
          pakku_boss: ["Băng Nhận Trảm!", "Thủy Triều Cước!", "Băng Tiễn Liên Hoàn!"],
          hama_boss: ["Huyết Thủy Trảm!", "Ám Ảnh Cước!", "Huyết Lôi Trăng Tròn!"],
          unagi_boss: ["Thủy Quái Vồ!", "Đuôi Sóng Thần!", "Phun Thủy Tiễn!"],
          sea_serpent_boss: ["Mãng Xà Táp!", "Sóng Cuộn!", "Thủy Long Kích!"],
          azula_boss: ["Hỏa Lam Trảm!", "Lôi Vũ Cước!", "Thiên Lôi Kích!"],
          ozai_boss: ["Phượng Hoàng Trảm!", "Thiên Hỏa Cước!", "Lôi Điện Sao Chổi!"],
          jet_boss: ["Song Kiếm Móc!", "Liên Hoàn Cước!", "Kiếm Khí Xuyên Tâm!"],
          piandao_boss: ["Bạch Liên Kiếm!", "Tật Phong Bộ!", "Vạn Kiếm Quy Tông!"],
          wan_shi_tong_boss: ["Trảo Thần Tước!", "Cuồng Dực Kích!", "Lông Vũ Bóng Tối!"],
          koh_boss: ["Đoạt Diện Trảo!", "Linh Ảnh Kích!", "Ma Lôi Cổ Thụ!"],
          combustion_man_boss: ["Thiết Quyền!", "Càn Quét!", "Hỏa Nhãn Bùng Nổ!"],
        };
        this.bossMoves = moveLabels[kind] || ["Song Viêm Đao!", "Hỏa Vũ Cước!", "Hỏa Long Đạn!"];
        this.bossMoveCd = 0;
        this.bossComboLeft = 0;
        this.bossTargetY = 0;
      }

      this.hp = this.maxHp;
      this.stagger = 0;
      this.maxStagger = 100;
      this.staggeredTimer = 0;
      this.animClock = Math.random() * 10;
      this.afterimages = [];
      this.state = "idle";
      this.stateTimer = 0.4 + Math.random() * 0.4;
      this.cdTimer = 0.6 + Math.random() * 0.6;
      this.anim = kind === "shield_captain" ? "guard_walk" : "idle";
      this.animFrame = 0;
      this.attackTriggered = false;
      this.flashTimer = 0;
      this.chillTimer = 0;
      this.burnTimer = 0;
      this.burnTick = 0;
      this.telegraphText = "";
    }

    update(dt, game) {
      const player = game.player;
      this.animClock += dt;
      for (let i = this.afterimages.length - 1; i >= 0; i--) {
        this.afterimages[i].life -= dt;
        if (this.afterimages[i].life <= 0) this.afterimages.splice(i, 1);
      }
      const slowMul = this.chillTimer > 0 ? 0.52 : 1.0;
      if (this.chillTimer > 0) this.chillTimer -= dt;
      if (this.flashTimer > 0) this.flashTimer -= dt;

      if (this.burnTimer > 0 && !this.dead) {
        this.burnTimer -= dt;
        this.burnTick -= dt;
        if (this.burnTick <= 0) {
          this.burnTick = 0.5;
          this.hp = Math.max(1, this.hp - 6);
          game.particles.burst(this.x, this.y - 52, "#fb923c", 4, 90, 3.2, -80);
          game.particles.floatText(this.x, this.y - 88, "-6 Bỏng", "#fb923c", 16);
        }
      }

      if (this.guardBrokenTimer > 0) {
        this.guardBrokenTimer -= dt;
        if (this.guardBrokenTimer <= 0 && !this.dead) {
          this.guardActive = true;
        }
      }

      if (this.dead) {
        this.flashTimer = 0;
        this.removeTimer -= dt;
        this.vx *= 0.86;
        this.applyPhysics(dt, game.world);
        const defAnim = this.kind === "firebender" ? "hurt_defeat" : "defeat";
        this.anim = defAnim;
        this.animFrame = Math.min(3, this.animFrame + dt * 7);
        return;
      }

      if (game.dialogueActive) {
        this.vx = 0;
        this.applyPhysics(dt, game.world);
        this.anim = this.kind === "shield_captain" ? "guard_walk" : "idle";
        this.animFrame = (this.animFrame + dt * 5) % 4;
        return;
      }

      if (this.cdTimer > 0) this.cdTimer -= dt * slowMul;

      if (this.isBoss) {
        if (this.staggeredTimer > 0) {
          this.staggeredTimer -= dt;
          this.vx *= 0.84;
          this.anim = "hurt";
          this.animFrame = (this.animFrame + dt * 5) % 2;
          this.applyPhysics(dt, game.world);
          if (this.staggeredTimer <= 0) {
            this.stagger = 0;
          }
          return;
        }
        this.updateBossAI(dt * slowMul, player, game);
        this.applyPhysics(dt, game.world);
        return;
      }

      // Standard Enemy AI State Machine
      const dx = player.x - this.x;
      const absDx = Math.abs(dx);

      if (this.state === "hurt") {
        this.stateTimer -= dt;
        this.vx *= 0.88;
        this.anim = this.kind === "shield_captain" ? "guard_break" : this.kind === "firebender" ? "hurt_defeat" : "hurt";
        this.animFrame = Math.min(1, Math.floor((1 - this.stateTimer / 0.32) * 2));
        if (this.stateTimer <= 0) {
          this.state = "chase";
        }
      } else if (this.state === "attack") {
        this.stateTimer -= dt * slowMul;
        this.vx *= 0.82;
        const dur = this.atkDuration || 0.58;
        const prog = Math.max(0, Math.min(1, 1 - this.stateTimer / dur));
        this.animFrame = Math.min(3, Math.floor(prog * 4));

        if (!this.attackTriggered && prog >= 0.48) {
          this.attackTriggered = true;
          this.telegraphText = "";
          this.performEnemyAttack(player, game);
        }
        if (this.stateTimer <= 0) {
          this.state = "chase";
          this.cdTimer = this.atkCooldown;
        }
      } else {
        // Patrol / Chase Aang once within 780px
        if (absDx < 820) {
          this.facing = dx >= 0 ? 1 : -1;
          if (this.kind === "firebender") {
            if (absDx < 105 && this.cdTimer <= 0) {
              // Close-quarters Spinning Flame Kick!
              this.startAttack("flame_kick", 0.56, "Hỏa Cước!");
            } else if (absDx <= this.atkRange && this.cdTimer <= 0) {
              this.startAttack("cast_fireball", 0.62, "Hỏa Cầu!");
            } else if (absDx > 240) {
              this.vx = this.facing * this.speed * slowMul;
              this.anim = "move";
              this.animFrame = (this.animFrame + dt * 11 * slowMul) % 6;
            } else if (absDx < 140) {
              // Backstep slightly
              this.vx = -this.facing * this.speed * 0.65 * slowMul;
              this.anim = "move";
              this.animFrame = (this.animFrame + dt * 9 * slowMul) % 6;
            } else {
              this.vx = 0;
              this.anim = "idle";
              this.animFrame = (this.animFrame + dt * 8) % 6;
            }
          } else {
            // Melee Grunt or Shield Captain
            if (absDx <= this.atkRange && Math.abs(player.y - this.y) < 82 && this.cdTimer <= 0) {
              if (this.kind === "shield_captain") {
                const useHeavy = Math.random() < 0.55;
                this.startAttack(useHeavy ? "heavy_slash" : "shield_bash", 0.66, useHeavy ? "Trọng Trảm!" : " Húc Khiên!");
              } else {
                this.startAttack("attack_spear", 0.54, "Đâm Giáo!");
              }
            } else {
              this.vx = this.facing * this.speed * slowMul;
              this.anim = this.kind === "shield_captain" ? "guard_walk" : "run";
              this.animFrame = (this.animFrame + dt * 11 * slowMul) % 6;
            }
          }
        } else {
          this.vx = 0;
          this.anim = this.kind === "shield_captain" ? "guard_walk" : "idle";
          this.animFrame = (this.animFrame + dt * 7) % 6;
        }
      }

      this.applyPhysics(dt, game.world);
    }

    startAttack(animName, duration, warnText = "!") {
      this.state = "attack";
      this.anim = animName;
      this.atkDuration = duration;
      this.stateTimer = duration;
      this.animFrame = 0;
      this.attackTriggered = false;
      this.telegraphText = warnText;
    }

    performEnemyAttack(player, game) {
      const dx = (player.x - this.x) * this.facing;
      const dy = Math.abs(player.y - this.y);

      if (this.kind === "fire_grunt") {
        this.vx = this.facing * 230;
        window.GameAudio.sfx("air_slash");
        if (dx >= -15 && dx <= 104 && dy < 72) {
          player.takeDamage(14, this.facing * 210, -140, game);
        }
      } else if (this.kind === "firebender") {
        if (this.anim === "flame_kick") {
          this.vx = this.facing * 220;
          window.GameAudio.sfx("fire_blast");
          if (dx >= -20 && dx <= 112 && dy < 78) {
            player.takeDamage(18, this.facing * 260, -180, game);
          }
        } else {
          window.GameAudio.sfx("fire_blast");
          game.projectiles.push(
            new BendingProjectile({
              x: this.x + this.facing * 44,
              y: this.y - 54,
              vx: this.facing * 390,
              facing: this.facing,
              vfx: "enemy_fireball",
              scale: 0.92,
              radius: 30,
              damage: 16,
              team: "enemy",
              pierce: 1,
              life: 2.2,
              element: "fire",
            })
          );
        }
      } else if (this.kind === "shield_captain") {
        this.vx = this.facing * 250;
        window.GameAudio.sfx("hit_heavy");
        if (dx >= -20 && dx <= 112 && dy < 80) {
          player.takeDamage(this.anim === "heavy_slash" ? 24 : 18, this.facing * 310, -190, game);
        }
      }
    }

    _spawnAimedBossProj(game, player, vfx, speed, damage, spreadAngle = 0, scale = 1.05, life = 2.0) {
      const sx = this.x + this.facing * 48;
      const sy = this.y - 62;
      const tx = player.x;
      const ty = player.y - 54;
      const baseAng = Math.atan2(ty - sy, tx - sx) + spreadAngle;
      const vx = Math.cos(baseAng) * speed;
      const vy = Math.sin(baseAng) * speed;
      game.projectiles.push(
        new BendingProjectile({
          x: sx,
          y: sy,
          vx,
          vy,
          facing: vx >= 0 ? 1 : -1,
          vfx,
          scale,
          radius: 32,
          damage,
          team: "enemy",
          life,
        })
      );
    }

    updateBossAI(dt, player, game) {
      // Phase 2 Enrage Trigger at 50% HP!
      if (!this.phase2 && this.hp <= this.maxHp * 0.5) {
        this.phase2 = true;
        this.state = "enrage";
        this.stateTimer = 1.15;
        this.invulnBoss = 1.15;
        this.chillTimer = 0;
        this.bossComboLeft = 0;
        window.GameAudio.sfx("fire_blast");
        game.camera.shake(15, 0.55);
        game.particles.burst(
          this.x,
          this.y - 60,
          this.kind === "azula_boss" ? "#38bdf8" : this.kind === "bumi_boss" ? "#a3e635" : "#f97316",
          38,
          320,
          6.0,
          -50
        );
        game.particles.floatText(
          this.x,
          this.y - 130,
          this.enrageText || "CUỒNG VIÊM (PHASE 2)!",
          this.kind === "azula_boss" ? "#67e8f9" : "#fb923c",
          24
        );
      }

      if (this.invulnBoss > 0) this.invulnBoss -= dt;
      if (this.bossMoveCd > 0) this.bossMoveCd -= dt;

      if (this.state === "enrage") {
        this.stateTimer -= dt;
        this.vx = 0;
        this.anim = "enrage";
        this.animFrame = (this.animFrame + dt * 14) % 4;
        if (this.stateTimer <= 0) {
          [-1, 1].forEach((dir) => {
            game.projectiles.push(
              new BendingProjectile({
                x: this.x + dir * 48,
                y: this.y - 60,
                vx: dir * 460,
                facing: dir,
                vfx: this.bossWaveVfx || "zuko_twin_wave",
                scale: 1.25,
                radius: 48,
                damage: 24,
                team: "enemy",
                pierce: 2,
                life: 1.8,
              })
            );
          });
          this.state = "chase";
          this.cdTimer = 0.45;
        }
        return;
      }

      if (this.state === "hurt") {
        this.stateTimer -= dt;
        this.vx *= 0.85;
        this.anim = "hurt";
        this.animFrame = Math.min(3, Math.floor((1 - this.stateTimer / 0.22) * 4));
        if (this.stateTimer <= 0) this.state = "chase";
        return;
      }

      // Active Dash / Backstep Evade / Leap Intercept state
      if (this.state === "dash") {
        this.stateTimer -= dt;
        this.anim = "rush";
        this.animFrame = (this.animFrame + dt * 16) % 4;
        if (Math.random() < 0.55) {
          this.afterimages.push({ x: this.x, y: this.y, facing: this.facing, anim: this.anim, frame: this.animFrame, life: 0.16 });
        }
        if (this.stateTimer <= 0) {
          this.vx *= 0.5;
          this.state = "chase";
          // Zoner fires a quick counter-shot right out of a backstep!
          if (this.bossStyle === "zoner" && this.cdTimer <= 0.25) {
            this.facing = player.x >= this.x ? 1 : -1;
            this._spawnAimedBossProj(game, player, this.bossProjVfx || "enemy_fireball", 460, 18, 0, 1.0, 1.8);
            this.cdTimer = 0.65;
          }
        }
        return;
      }

      if (this.state === "attack") {
        this.stateTimer -= dt;
        const dur = this.atkDuration || 0.62;
        const prog = Math.max(0, Math.min(1, 1 - this.stateTimer / dur));
        // Skip static frame 0 so windup is immediately expressive (1 -> 2 -> 3)
        this.animFrame = Math.min(3, 1 + Math.floor(prog * 3));

        if (!this.attackTriggered && prog >= 0.42) {
          this.attackTriggered = true;
          this.telegraphText = "";
          const dx = (player.x - this.x) * this.facing;
          const dy = Math.abs(player.y - this.y);

          if (this.anim === "fire_daggers") {
            this.vx = this.facing * (this.bossStyle === "agile" ? 410 : 320);
            window.GameAudio.sfx("fire_blast");
            this.afterimages.push({ x: this.x, y: this.y, facing: this.facing, anim: this.anim, frame: 2, life: 0.18 });
            if (dx >= -25 && dx <= 135 && dy < 88) {
              player.takeDamage(this.phase2 ? 24 : 18, this.facing * 270, -160, game);
            }
            if (this.phase2 || this.bossStyle === "heavy") {
              game.projectiles.push(
                new BendingProjectile({
                  x: this.x + this.facing * 56,
                  y: this.y - 58,
                  vx: this.facing * 490,
                  facing: this.facing,
                  vfx: this.bossWaveVfx || "zuko_twin_wave",
                  scale: 1.15,
                  radius: 44,
                  damage: 20,
                  team: "enemy",
                  life: 1.4,
                })
              );
            }
          } else if (this.anim === "blaze_kick") {
            const pDir = player.x >= this.x ? 1 : -1;
            this.facing = pDir;
            this.vx = pDir * (this.bossStyle === "aerial" ? 460 : 370);
            this.vy = player.y < this.y - 75 ? -440 : -260;
            window.GameAudio.sfx("fire_blast");
            this.afterimages.push({ x: this.x, y: this.y, facing: this.facing, anim: this.anim, frame: 2, life: 0.2 });

            if (this.bossStyle === "heavy") {
              // Heavy ground slam shockwave in both directions!
              game.camera.shake(9, 0.25);
              [-1, 1].forEach((dir) => {
                game.projectiles.push(
                  new BendingProjectile({
                    x: this.x + dir * 32,
                    y: this.y - 34,
                    vx: dir * 390,
                    facing: dir,
                    vfx: this.bossWaveVfx || "earth_boulder",
                    scale: 1.05,
                    radius: 36,
                    damage: 19,
                    team: "enemy",
                    life: 1.25,
                  })
                );
              });
            }
            if (dx >= -30 && dx <= 145 && dy < 105) {
              player.takeDamage(23, pDir * 340, -240, game);
            }
          } else if (this.anim === "dragon_volley") {
            window.GameAudio.sfx("fire_blast");
            const dmg = this.kind === "azula_boss" || this.kind === "ozai_boss" ? 21 : 17;
            const spd = this.phase2 ? 500 : 435;
            const spreads = this.phase2 ? [-0.22, 0, 0.22] : [-0.11, 0.11];
            spreads.forEach((ang) => {
              this._spawnAimedBossProj(game, player, this.bossProjVfx || "enemy_fireball", spd, dmg, ang, 1.05, 2.0);
            });
            // Zoner / Aerial Phase 2: bonus sky drop over player!
            if (this.phase2 && (this.bossStyle === "zoner" || this.bossStyle === "aerial")) {
              [-95, 95].forEach((ox) => {
                game.projectiles.push(
                  new BendingProjectile({
                    x: Math.max(80, Math.min(game.world.width - 80, player.x + ox)),
                    y: Math.max(60, player.y - 340),
                    vx: 0,
                    vy: 420,
                    facing: this.facing,
                    vfx: this.bossProjVfx || "enemy_fireball",
                    scale: 0.95,
                    radius: 28,
                    damage: 16,
                    team: "enemy",
                    life: 1.35,
                  })
                );
              });
            }
          }
        }

        this.vx *= 0.92;
        if (this.stateTimer <= 0) {
          // Agile & Phase 2 bosses can chain 2 attacks back-to-back!
          if (this.bossComboLeft > 0) {
            this.bossComboLeft -= 1;
            this.facing = player.x >= this.x ? 1 : -1;
            const nextMove = this.anim === "fire_daggers" ? "blaze_kick" : "dragon_volley";
            const label = nextMove === "blaze_kick" ? this.bossMoves[1] : this.bossMoves[2];
            this.startAttack(nextMove, 0.52, label);
            return;
          }
          this.state = "chase";
          const baseCd = this.atkCooldown || 0.95;
          this.cdTimer = (this.phase2 ? baseCd * 0.58 : baseCd * 0.82) + Math.random() * 0.25;
        }
        return;
      }

      // Reactive Chase, Spacing, Anti-Air & Dash Decisions
      const dx = player.x - this.x;
      const absDx = Math.abs(dx);
      const dyAbove = this.y - player.y; // > 0 when Aang is higher than boss
      this.facing = dx >= 0 ? 1 : -1;

      // 1. Evasive Backstep or Sidestep Dash when on cooldown & player crowds in
      if (this.bossMoveCd <= 0 && this.onGround) {
        if (this.bossStyle === "zoner" && absDx < 130 && this.cdTimer > 0.2) {
          this.state = "dash";
          this.stateTimer = 0.26;
          this.vx = -this.facing * 430;
          this.vy = -210;
          this.onGround = false;
          this.bossMoveCd = 1.6;
          return;
        }
        if (this.bossStyle === "agile" && absDx > 290 && Math.random() < 0.65) {
          this.state = "dash";
          this.stateTimer = 0.28;
          this.vx = this.facing * 520;
          this.bossMoveCd = 1.5;
          return;
        }
        if (dyAbove > 95 && absDx < 220 && (this.bossStyle === "agile" || this.bossStyle === "aerial")) {
          // Jump to intercept airborne Aang!
          this.vy = -540;
          this.vx = this.facing * 260;
          this.onGround = false;
          this.bossMoveCd = 1.8;
        }
      }

      // 2. Attack Selection based on distance, height, and archetype
      if (this.cdTimer <= 0) {
        const canChain = (this.phase2 || this.bossStyle === "agile") && Math.random() < (this.phase2 ? 0.55 : 0.3);
        this.bossComboLeft = canChain ? 1 : 0;

        if (dyAbove > 110 || absDx > 245) {
          // Anti-air or long-range aimed volley
          this.startAttack("dragon_volley", this.phase2 ? 0.52 : 0.64, this.bossMoves[2]);
          return;
        }
        if (absDx > 135 && this.bossStyle !== "zoner") {
          // Gap-closing lunge / swoop / slam
          this.startAttack("blaze_kick", this.phase2 ? 0.54 : 0.62, this.bossMoves[1]);
          return;
        }
        const roll = Math.random();
        if (this.bossStyle === "zoner" && roll < 0.65) {
          this.startAttack("dragon_volley", this.phase2 ? 0.52 : 0.62, this.bossMoves[2]);
        } else if (roll < 0.52) {
          this.startAttack("fire_daggers", this.phase2 ? 0.5 : 0.58, this.bossMoves[0]);
        } else {
          this.startAttack("blaze_kick", this.phase2 ? 0.52 : 0.6, this.bossMoves[1]);
        }
        return;
      }

      // 3. Fluid Positioning while on Cooldown (never freeze awkwardly!)
      const idealMin = this.bossStyle === "zoner" ? 210 : this.bossStyle === "aerial" ? 150 : 95;
      const idealMax = this.bossStyle === "zoner" ? 320 : 185;
      const moveSpd = this.phase2 ? this.speed * 1.26 : this.speed * 1.1;

      if (absDx > idealMax) {
        this.vx = this.facing * moveSpd;
        this.anim = "rush";
        this.animFrame = (this.animFrame + dt * 15) % 4;
        if (this.phase2 && Math.random() < 0.25) {
          this.afterimages.push({ x: this.x, y: this.y, facing: this.facing, anim: this.anim, frame: this.animFrame, life: 0.14 });
        }
      } else if (absDx < idealMin && this.bossStyle === "zoner") {
        // Zoner backs away while facing Aang
        this.vx = -this.facing * moveSpd * 0.78;
        this.anim = "rush";
        this.animFrame = (this.animFrame + dt * 12) % 4;
      } else {
        // Subtle pacing instead of dead-still freeze
        const sway = Math.sin(this.animClock * 3.1) > 0 ? 1 : -1;
        this.vx = sway * moveSpd * 0.22;
        this.anim = "idle";
        this.animFrame = (this.animFrame + dt * 10) % 4;
      }
    }

    applyPhysics(dt, world) {
      this.vy += 1480 * dt;
      this.x += this.vx * dt;
      this.y += this.vy * dt;

      const minB = world.activeLock ? world.activeLock.minX + 36 : 40;
      const maxB = world.activeLock ? world.activeLock.maxX - 36 : world.width - 40;
      if (this.x < minB) this.x = minB;
      if (this.x > maxB) this.x = maxB;

      const gy = world.getGroundY(this.x);
      if (this.y >= gy) {
        this.y = gy;
        this.vy = 0;
        this.onGround = true;
      }
    }

    takeDamage(rawDmg, kbX, kbY, element, breaksGuard, game) {
      if (this.dead || this.invulnBoss > 0) return;

      // Check Heavy Shield Captain frontal block!
      if (this.kind === "shield_captain" && this.guardActive && this.guardBrokenTimer <= 0) {
        const hitFromFront = (game.player.x - this.x) * this.facing > -15;
        if (hitFromFront && !breaksGuard) {
          const chip = Math.max(1, Math.round(rawDmg * 0.18));
          this.hp = Math.max(1, this.hp - chip);
          this.vx = -this.facing * 80;
          window.GameAudio.sfx("guard_clang");
          game.particles.burst(this.x + this.facing * 20, this.y - 54, "#fde047", 8, 170, 3.5);
          game.particles.floatText(this.x, this.y - 102, `CHẮN KHIÊN! (-${chip}) [Dùng 3-Thổ/1-Phong]`, "#cbd5e1", 16);
          return;
        }
        if (breaksGuard) {
          this.guardActive = false;
          this.guardBrokenTimer = 4.5;
          game.particles.floatText(this.x, this.y - 118, "PHÁ KHIÊN SẮT!", "#fde047", 22);
          rawDmg = Math.round(rawDmg * 1.35);
        }
      }

      const elemMul =
        element === "air" || element === "water"
          ? game.player.airWaterMul || 1.0
          : element === "earth" || element === "fire"
          ? game.player.earthFireMul || 1.0
          : 1.0;
      const counterMul = game.player.counterBuffTimer > 0 ? 1.35 : 1.0;
      const staggerMul = this.isBoss && this.staggeredTimer > 0 ? 1.5 : 1.0;
      const dmg = Math.max(1, Math.round(rawDmg * elemMul * counterMul * staggerMul));
      this.hp = Math.max(0, this.hp - dmg);
      this.flashTimer = 0.14;
      window.GameAudio.sfx(dmg >= 26 ? "hit_heavy" : "hit_light");

      // Boss Stagger / Guard Break Bar
      if (this.isBoss && this.staggeredTimer <= 0 && this.hp > 0) {
        const stagAdd = element === "earth" || breaksGuard ? 24 : element === "water" ? 15 : 9;
        this.stagger = Math.min(this.maxStagger, (this.stagger || 0) + stagAdd);
        if (this.stagger >= this.maxStagger) {
          this.staggeredTimer = 2.6;
          this.state = "hurt";
          this.telegraphText = "";
          window.GameAudio.sfx("hit_heavy");
          game.camera.shake(10, 0.35);
          game.particles.burst(this.x, this.y - 68, "#fde047", 20, 260, 4.8);
          game.particles.floatText(this.x, this.y - 132, "💥 PHÁ THẾ BOSS! (+50% SÁT THƯƠNG)", "#fde047", 23);
        }
      }

      const elemColors = {
        air: "#bae6fd",
        water: "#38bdf8",
        earth: "#fde047",
        fire: "#fb923c",
        avatar: "#67e8f9",
      };
      const col = elemColors[element] || "#fef08a";
      game.particles.spawnVfx("hit_burst", this.x, this.y - 56, 1, dmg >= 28 ? 1.0 : 0.78, 22);
      game.particles.burst(this.x, this.y - 54, col, 10, 210, 4.2);
      game.particles.floatText(this.x, this.y - 96, `-${dmg}`, col, dmg >= 28 ? 24 : 20);

      if (this.hp <= 0) {
        this.dead = true;
        this.telegraphText = "";
        this.removeTimer = this.isBoss ? 999 : 1.35;
        this.vx = kbX * 0.75;
        this.vy = -180;
        this.animFrame = 0;
        game.score += this.isBoss ? 2500 : 250;
        game.player.gainAvatarEnergy(this.isBoss ? 50 : 12);

        if (this.isBoss) {
          game.onBossDefeated(this);
        } else if (Math.random() < 0.35) {
          game.world.spawnPickup(this.x, this.y - 16, Math.random() < 0.55 ? "heal" : "chi");
        }
        return;
      }

      // Boss has super-armor during attacks except heavy Earth/Avatar hits!
      if (!this.isBoss || (breaksGuard && this.state !== "attack")) {
        this.state = "hurt";
        this.stateTimer = this.isBoss ? 0.2 : 0.32;
        this.telegraphText = "";
        this.vx = kbX * (this.isBoss ? 0.42 : 1.0);
        this.vy = kbY * (this.isBoss ? 0.35 : 0.85);
      }
    }

    draw(ctx) {
      const alpha = this.dead && !this.isBoss ? Math.max(0, Math.min(1, this.removeTimer / 0.6)) : 1.0;
      const t = this.animClock || 0;
      const isFloatingBoss =
        this.kind === "yangchen_boss" ||
        this.kind === "gyatso_boss" ||
        this.kind === "wan_shi_tong_boss" ||
        this.kind === "ran_shaw_dragon_boss" ||
        this.kind === "koh_boss" ||
        this.kind === "unagi_boss" ||
        this.kind === "sea_serpent_boss";

      // Dynamic 2D Secondary Motion (breathing, stride bounce, dash lean, attack windup/lunge, hover float)
      const motion = { sx: 1, sy: 1, rot: 0, ox: 0, oy: 0 };
      if (!this.dead) {
        if (isFloatingBoss) {
          motion.oy = -10 + Math.sin(t * 3.4) * 9;
          motion.rot = Math.sin(t * 2.1) * 0.04;
        }
        if (this.staggeredTimer > 0) {
          motion.ox = Math.sin(t * 42) * 4;
          motion.rot = -0.1 * this.facing + Math.sin(t * 14) * 0.05;
          motion.sy = 0.94;
          motion.sx = 1.06;
        } else if (this.state === "hurt") {
          motion.ox = -this.facing * 5;
          motion.rot = -0.12 * this.facing;
          motion.sx = 0.94;
          motion.sy = 1.06;
        } else if (this.state === "enrage") {
          const p = Math.sin(t * 22);
          motion.sx = 1.05 + p * 0.05;
          motion.sy = 1.05 - p * 0.05;
          motion.ox = Math.cos(t * 36) * 3;
        } else if (this.state === "attack") {
          const dur = this.atkDuration || 0.62;
          const prog = Math.max(0, Math.min(1, 1 - this.stateTimer / dur));
          if (prog < 0.44) {
            // Anticipation pullback
            const w = prog / 0.44;
            motion.rot = -0.09 * w * this.facing;
            motion.sy = 1 - 0.07 * w;
            motion.sx = 1 + 0.06 * w;
          } else {
            // Explosive strike lunge & follow-through
            const f = 1 - (prog - 0.44) / 0.56;
            motion.rot = 0.13 * f * this.facing;
            motion.sx = 1 + 0.10 * f;
            motion.sy = 1 - 0.05 * f;
            motion.ox = this.facing * 10 * f;
          }
        } else if (Math.abs(this.vx) > 25) {
          // Active run / rush stride
          motion.rot = 0.08 * this.facing;
          motion.oy += -Math.abs(Math.sin(t * 13)) * 7;
          motion.sy = 1 + Math.sin(t * 26) * 0.03;
          motion.sx = 1 - Math.sin(t * 26) * 0.025;
        } else {
          // Living breathing idle stance (fixes static 1-frame boss idle!)
          const br = Math.sin(t * 4.4);
          motion.sy = 1 + br * 0.036;
          motion.sx = 1 - br * 0.024;
          motion.rot += Math.sin(t * 2.2) * 0.024;
        }
      }

      // Ground shadow + Phase 2 Boss Aura
      ctx.save();
      ctx.globalAlpha = alpha * 0.42;
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.ellipse(this.x, this.y - 2, this.isBoss ? 48 : 34, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      if (this.isBoss && this.phase2 && !this.dead) {
        const pulse = 0.55 + Math.sin(t * 8) * 0.25;
        ctx.globalAlpha = pulse * 0.55;
        ctx.strokeStyle = this.kind === "azula_boss" ? "#38bdf8" : this.kind === "bumi_boss" ? "#a3e635" : "#f97316";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(this.x, this.y - 2, 58 + Math.sin(t * 9) * 6, 13, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      const scale = this.isBoss ? 1.24 : 1.12;
      // Boss Rush Afterimages
      for (const ai of this.afterimages) {
        window.AssetStore.drawSprite(
          ctx,
          this.kind,
          ai.anim,
          ai.frame,
          ai.x,
          ai.y,
          ai.facing,
          scale,
          (ai.life / 0.16) * 0.35,
          true
        );
      }

      window.AssetStore.drawSprite(
        ctx,
        this.kind,
        this.anim,
        this.animFrame,
        this.x,
        this.y,
        this.facing,
        scale,
        alpha,
        this.flashTimer > 0,
        motion
      );

      // Orbiting golden dizzy stars when Boss is Staggered!
      if (this.isBoss && this.staggeredTimer > 0 && !this.dead) {
        ctx.save();
        for (let s = 0; s < 3; s++) {
          const ang = t * 6.5 + (s * Math.PI * 2) / 3;
          const sx = this.x + Math.cos(ang) * 34;
          const sy = this.y - 178 + Math.sin(ang) * 9;
          ctx.fillStyle = "#fde047";
          ctx.beginPath();
          ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Chill frost aura
      if (this.chillTimer > 0 && !this.dead) {
        ctx.save();
        ctx.strokeStyle = "rgba(103, 232, 249, 0.78)";
        ctx.lineWidth = 3;
        ctx.strokeRect(this.x - 32, this.y - 134, 64, 126);
        ctx.restore();
      }

      // Overhead HP Bar (for non-bosses) & Attack Telegraph Warning!
      if (!this.dead && !this.isBoss) {
        const bw = 72;
        const bx = this.x - bw * 0.5;
        const by = this.y - 166;
        ctx.fillStyle = "rgba(15, 23, 42, 0.86)";
        ctx.fillRect(bx - 1, by - 1, bw + 2, 9);
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(bx, by, bw * (this.hp / this.maxHp), 7);
      }

      if (this.telegraphText && !this.dead) {
        ctx.save();
        ctx.font = "800 17px 'Be Vietnam Pro', -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = "#090d16";
        ctx.strokeText(`⚠ ${this.telegraphText}`, this.x, this.y - (this.isBoss ? 210 : 180));
        ctx.fillStyle = "#fde047";
        ctx.fillText(`⚠ ${this.telegraphText}`, this.x, this.y - (this.isBoss ? 210 : 180));
        ctx.restore();
      }
    }
  }

  window.BendingProjectile = BendingProjectile;
  window.PlayerAang = PlayerAang;
  window.EnemyUnit = EnemyUnit;
})();

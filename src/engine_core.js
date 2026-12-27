// Core 2D Anime Side-Scrolling Engine Utilities:
// Asset Manager, Input Buffer, Camera with Arena Locks & Hitstop, Particles & Floating Combat Text

(function () {
  const AssetStore = {
    images: {},
    corePaths: new Set(),
    atlas: null,
    ready: false,

    _webpToPngFallback(relPath) {
      if (relPath.startsWith("assets/webp/") && relPath.endsWith(".webp")) {
        return "assets/" + relPath.slice("assets/webp/".length, -5) + ".png";
      }
      return relPath;
    },

    async loadPaths(paths, onProgress = null) {
      const uris = window.AVATAR_DATA_URIS || {};
      const list = Array.from(new Set(paths)).filter((p) => p && !this.images[p]);
      const total = list.length;
      if (total === 0) {
        if (onProgress) onProgress(1, 1);
        return;
      }
      let done = 0;
      const promises = list.map(
        (relPath) =>
          new Promise((resolve) => {
            const img = new Image();
            img.decoding = "async";
            let triedFallback = false;
            img.onload = () => {
              this.images[relPath] = img;
              done += 1;
              if (onProgress) onProgress(done, total);
              resolve();
            };
            img.onerror = () => {
              if (!triedFallback) {
                triedFallback = true;
                const fb = this._webpToPngFallback(relPath);
                if (fb !== relPath) {
                  img.src = fb;
                  return;
                }
              }
              done += 1;
              if (onProgress) onProgress(done, total);
              resolve();
            };
            const rawUrl = uris[relPath] || (relPath + "?v=20261227u");
            img.src = rawUrl;
          })
      );
      await Promise.all(promises);
    },

    async loadCore(onProgress = null) {
      this.atlas = window.AVATAR_ATLAS;
      const paths = new Set();
      const coreSprites = ["aang", "aang_avatar", "katara", "sokka", "toph", "suki_assist", "fire_grunt", "firebender", "shield_captain"];
      coreSprites.forEach((k) => {
        if (this.atlas.sprites[k]) paths.add(this.atlas.sprites[k].path);
      });
      paths.add(this.atlas.vfx.path);
      if (this.atlas.vfx_extra) paths.add(this.atlas.vfx_extra.path);
      if (this.atlas.vfx_impacts) paths.add(this.atlas.vfx_impacts.path);
      ["vfx_air", "vfx_water", "vfx_earth", "vfx_fire", "vfx_avatar_ring"].forEach((vk) => {
        if (this.atlas[vk]) paths.add(this.atlas[vk].path);
      });
      ["platforms", "platforms_extra", "props", "tiles", "terrain_ground", "terrain_interactive", "terrain_bridges", "bg_layer_far", "bg_layer_midfar", "bg_layer_mid", "bg_layer_foreground", "bg_layer_clouds", "bg_far_lineless", "bg_mid_modular_props", "bg_fg_accents"].forEach((k) => {
        if (this.atlas.backgrounds[k]) paths.add(this.atlas.backgrounds[k]);
      });
      Object.values(this.atlas.ui).forEach((p) => paths.add(p));
      ["aang", "aang_avatar", "katara", "sokka", "toph", "zuko", "iroh"].forEach((k) => {
        if (this.atlas.portraits[k]) paths.add(this.atlas.portraits[k]);
      });

      this.corePaths = new Set(paths);
      await this.loadPaths(paths, onProgress);
      this.ready = true;
    },

    async loadStageAssets(stageMeta, onProgress = null) {
      if (!this.atlas) this.atlas = window.AVATAR_ATLAS;
      const needed = new Set();
      const bgs = this.atlas.backgrounds || {};
      const sprites = this.atlas.sprites || {};
      const portraits = this.atlas.portraits || {};

      if (stageMeta) {
        if (stageMeta.bgKey && bgs[stageMeta.bgKey]) needed.add(bgs[stageMeta.bgKey]);
        if (stageMeta.bgEndKey && bgs[stageMeta.bgEndKey]) needed.add(bgs[stageMeta.bgEndKey]);
        if (stageMeta.bossKind && sprites[stageMeta.bossKind]) needed.add(sprites[stageMeta.bossKind].path);
        if (stageMeta.bossPortrait && portraits[stageMeta.bossPortrait]) needed.add(portraits[stageMeta.bossPortrait]);

        // Add book-relevant enemy sprites
        const bookEnemies = {
          0: ["fire_grunt", "firebender", "shield_captain", "zuko_blue_spirit"],
          1: ["dai_li_agent", "sandbender", "buzzard_wasp", "fire_tank", "mai_ty_lee", "mai_enemy"],
          2: ["fire_grunt", "firebender", "shield_captain", "fire_tank", "mai_ty_lee", "mai_enemy"],
          3: ["fire_grunt", "firebender", "shield_captain", "dai_li_agent", "mai_ty_lee"],
        };
        (bookEnemies[stageMeta.bookId || 0] || []).forEach((ek) => {
          if (sprites[ek]) needed.add(sprites[ek].path);
        });

        // Add portraits referenced in stage dialogue scripts
        const scripts = window.STORY_SCRIPTS || {};
        [stageMeta.introKey, stageMeta.bossKey, stageMeta.victoryKey].forEach((sk) => {
          const lines = scripts[sk];
          if (Array.isArray(lines)) {
            lines.forEach((ln) => {
              if (ln.portrait && portraits[ln.portrait]) needed.add(portraits[ln.portrait]);
            });
          }
        });
      }

      // Evict non-core stage assets no longer needed to keep mobile VRAM low
      for (const cachedPath of Object.keys(this.images)) {
        if (!this.corePaths.has(cachedPath) && !needed.has(cachedPath)) {
          delete this.images[cachedPath];
        }
      }

      await this.loadPaths(needed, onProgress);
    },

    async loadAll(onProgress = null) {
      return this.loadCore(onProgress);
    },

    get(relPath) {
      return this.images[relPath] || null;
    },

    drawSprite(ctx, spriteKey, animName, frameIdx, worldX, worldY, facing = 1, scale = 1.0, alpha = 1.0, flashWhite = false, motion = null) {
      const meta = this.atlas.sprites[spriteKey];
      if (!meta) return;
      const img = this.images[meta.path];
      if (!img) return;
      const anim = meta.animations[animName] || Object.values(meta.animations)[0];
      const col = Math.max(0, Math.min(anim.frames - 1, Math.floor(frameIdx) % anim.frames));
      const sx = col * meta.frameW;
      const sy = anim.row * meta.frameH;

      const dw = Math.round(meta.frameW * scale);
      const dh = Math.round(meta.frameH * scale);
      const dx = Math.round(-dw * 0.5);
      const dy = Math.round(-meta.anchorY * scale);

      const mOx = motion ? motion.ox || 0 : 0;
      const mOy = motion ? motion.oy || 0 : 0;
      const mRot = motion ? motion.rot || 0 : 0;
      const mSx = motion ? motion.sx || 1 : 1;
      const mSy = motion ? motion.sy || 1 : 1;

      ctx.save();
      ctx.translate(Math.round(worldX + mOx), Math.round(worldY + mOy));
      if (mRot !== 0) ctx.rotate(mRot);
      ctx.scale(facing * mSx, mSy);
      ctx.globalAlpha = alpha;
      ctx.drawImage(
        img,
        sx,
        sy,
        meta.frameW,
        meta.frameH,
        dx,
        dy,
        dw,
        dh
      );
      if (flashWhite) {
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = alpha * 0.65;
        ctx.drawImage(
          img,
          sx,
          sy,
          meta.frameW,
          meta.frameH,
          dx,
          dy,
          dw,
          dh
        );
      }
      ctx.restore();
    },

    drawVfx(ctx, vfxName, frameIdx, x, y, facing = 1, scale = 1.0, rotation = 0, alpha = 1.0) {
      let vfxMeta = this.atlas.vfx;
      for (const vk of ["vfx_air", "vfx_water", "vfx_earth", "vfx_fire", "vfx_extra", "vfx_impacts", "vfx_avatar_ring"]) {
        if (this.atlas[vk] && this.atlas[vk].rows && vfxName in this.atlas[vk].rows) {
          vfxMeta = this.atlas[vk];
          break;
        }
      }
      const img = this.images[vfxMeta.path];
      if (!img) return;
      const row = vfxMeta.rows[vfxName] ?? 0;
      const maxF = vfxMeta.frames || 4;
      const col = Math.max(0, Math.min(maxF - 1, Math.floor(frameIdx) % maxF));
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      ctx.rotate(rotation);
      ctx.scale(facing * scale, scale);
      ctx.globalAlpha = alpha;
      ctx.drawImage(
        img,
        col * vfxMeta.frameW + 2,
        row * vfxMeta.frameH + 2,
        vfxMeta.frameW - 4,
        vfxMeta.frameH - 4,
        -vfxMeta.frameW * 0.5,
        -vfxMeta.frameH * 0.5,
        vfxMeta.frameW,
        vfxMeta.frameH
      );
      ctx.restore();
    },
  };

  class InputController {
    constructor() {
      this.down = {};
      this.justPressed = {};
      this.virtualClicks = [];
      this._bind();
    }

    _bind() {
      window.addEventListener("keydown", (e) => {
        const code = e.code;
        if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(code)) {
          e.preventDefault();
        }
        if (!this.down[code]) {
          this.justPressed[code] = true;
        }
        this.down[code] = true;
        window.GameAudio && window.GameAudio.init();
      });

      window.addEventListener("keyup", (e) => {
        this.down[e.code] = false;
      });

      window.addEventListener("blur", () => {
        this.down = {};
      });
    }

    setVirtualKey(code, isDown) {
      if (isDown && !this.down[code]) {
        this.justPressed[code] = true;
      }
      this.down[code] = !!isDown;
      if (isDown && window.GameAudio) {
        window.GameAudio.init();
      }
    }

    triggerVirtual(code, holdMs = 0) {
      this.justPressed[code] = true;
      if (holdMs > 0) {
        this.down[code] = true;
        setTimeout(() => {
          this.down[code] = false;
        }, holdMs);
      }
    }

    isDown(...codes) {
      return codes.some((c) => !!this.down[c]);
    }

    wasPressed(...codes) {
      return codes.some((c) => !!this.justPressed[c]);
    }

    endFrame() {
      this.justPressed = {};
    }
  }

  class SideScrollCamera {
    constructor(viewW = 1280, viewH = 720, worldW = 6400) {
      this.viewW = viewW;
      this.viewH = viewH;
      this.worldW = worldW;
      this.x = 0;
      this.y = 0;
      this.minX = 0;
      this.maxX = worldW - viewW;
      this.locked = false;
      this.shakeTime = 0;
      this.shakeMag = 0;
      this.offsetX = 0;
      this.offsetY = 0;
    }

    lockRange(minX, maxX) {
      this.locked = true;
      this.minX = Math.max(0, minX);
      this.maxX = Math.min(this.worldW - this.viewW, Math.max(minX, maxX - this.viewW));
    }

    unlock() {
      this.locked = false;
      this.minX = 0;
      this.maxX = this.worldW - this.viewW;
    }

    shake(mag = 8, duration = 0.2) {
      this.shakeMag = Math.max(this.shakeMag, mag);
      this.shakeTime = Math.max(this.shakeTime, duration);
    }

    update(dt, targetX, facing) {
      const lookAhead = facing * 135;
      const desiredX = targetX + lookAhead - this.viewW * 0.44;
      const clamped = Math.max(this.minX, Math.min(this.maxX, desiredX));
      this.x += (clamped - this.x) * Math.min(1, dt * 6.5);

      if (this.shakeTime > 0) {
        this.shakeTime -= dt;
        const m = this.shakeMag * Math.max(0, this.shakeTime / 0.22);
        this.offsetX = (Math.random() * 2 - 1) * m;
        this.offsetY = (Math.random() * 2 - 1) * m;
        if (this.shakeTime <= 0) {
          this.shakeMag = 0;
          this.offsetX = 0;
          this.offsetY = 0;
        }
      }
    }
  }

  class ParticleSystem {
    constructor() {
      this.particles = [];
      this.texts = [];
      this.vfxAnims = [];
      this.weather = [];
      for (let i = 0; i < 68; i++) {
        this.weather.push({
          x: Math.random() * 1280,
          y: Math.random() * 720,
          r: 1.5 + Math.random() * 2.8,
          vx: -35 - Math.random() * 55,
          vy: 48 + Math.random() * 65,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

    burst(x, y, color, count = 12, speed = 220, size = 4.5, gravity = 380) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = speed * (0.35 + Math.random() * 0.75);
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 60,
          r: size * (0.6 + Math.random() * 0.7),
          color,
          life: 0.32 + Math.random() * 0.35,
          maxLife: 0.65,
          gravity,
        });
      }
    }

    spawnVfx(vfxName, x, y, facing = 1, scale = 1.0, fps = 18) {
      if (this.vfxAnims.length >= 32) {
        this.vfxAnims.shift();
      }
      this.vfxAnims.push({
        vfxName,
        x,
        y,
        facing,
        scale,
        frame: 0,
        fps,
      });
    }

    floatText(x, y, text, color = "#fef08a", size = 21) {
      if (this.texts.length >= 28) {
        this.texts.shift();
      }
      this.texts.push({
        x: x + (Math.random() * 20 - 10),
        y,
        vy: -78,
        text,
        color,
        size,
        life: 0.85,
        maxLife: 0.85,
      });
    }

    update(dt) {
      const maxP = this.quality === "low" ? 65 : this.quality === "high" ? 180 : 120;
      if (this.particles.length > maxP) {
        this.particles.splice(0, this.particles.length - maxP);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }

      for (let i = this.vfxAnims.length - 1; i >= 0; i--) {
        const v = this.vfxAnims[i];
        v.frame += v.fps * dt;
        const maxF = (AssetStore.atlas && AssetStore.atlas.vfx && AssetStore.atlas.vfx.frames) || 4;
        if (v.frame >= maxF) {
          this.vfxAnims.splice(i, 1);
        }
      }

      for (let i = this.texts.length - 1; i >= 0; i--) {
        const t = this.texts[i];
        t.life -= dt;
        t.y += t.vy * dt;
        t.vy *= 0.94;
        if (t.life <= 0) {
          this.texts.splice(i, 1);
        }
      }

      for (const w of this.weather) {
        w.phase += dt * 2.5;
        w.x += (w.vx + Math.sin(w.phase) * 20) * dt;
        w.y += w.vy * dt;
        if (w.x < -10) w.x += 1300;
        if (w.y > 730) {
          w.y = -10;
          w.x = Math.random() * 1280;
        }
      }
    }

    drawWorld(ctx) {
      for (const v of this.vfxAnims) {
        AssetStore.drawVfx(ctx, v.vfxName, v.frame, v.x, v.y, v.facing, v.scale);
      }
      for (const p of this.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      for (const t of this.texts) {
        const alpha = Math.max(0, Math.min(1, t.life / t.maxLife));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = `900 ${t.size}px 'Be Vietnam Pro', -apple-system, sans-serif`;
        ctx.textAlign = "center";
        ctx.lineWidth = 4;
        ctx.strokeStyle = "#0f172a";
        ctx.strokeText(t.text, t.x, t.y);
        ctx.fillStyle = t.color;
        ctx.fillText(t.text, t.x, t.y);
        ctx.restore();
      }
    }

    drawWeatherScreen(ctx, inFireShipZone) {
      ctx.save();
      for (const w of this.weather) {
        if (inFireShipZone) {
          // Glowing orange Fire Nation embers & dark soot!
          ctx.fillStyle = w.r > 2.8 ? "rgba(251, 146, 60, 0.82)" : "rgba(30, 27, 24, 0.65)";
        } else {
          ctx.fillStyle = "rgba(240, 249, 255, 0.78)";
        }
        ctx.beginPath();
        ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  window.AssetStore = AssetStore;
  window.InputController = InputController;
  window.SideScrollCamera = SideScrollCamera;
  window.ParticleSystem = ParticleSystem;
})();

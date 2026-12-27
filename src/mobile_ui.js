// Mobile-First DOM UI, Touch Controls, Home Lobby, 3-Star Campaign Carousel,
// Spirit Orb Upgrade System, Settings & Anime Avatar Cut-in Controller

(function () {
  const SAVE_KEY = "avatar_mobile_rpg_save_v1";

  const UPGRADE_DEFS = [
    { key: "hp", name: "Thể Phách Khí Tộc", desc: "+25 Sinh Lực tối đa mỗi cấp", baseCost: 60, maxLv: 5 },
    { key: "chi", name: "Dòng Chảy Linh Khí", desc: "+18 Linh Khí tối đa & hồi khí nhanh hơn", baseCost: 60, maxLv: 5 },
    { key: "airWater", name: "Phong & Thủy Thuật", desc: "+14% sát thương Gió & Nước mỗi cấp", baseCost: 75, maxLv: 5 },
    { key: "earthFire", name: "Thổ & Hỏa Thuật", desc: "+14% sát thương Đất, Lửa & phá thế Boss", baseCost: 75, maxLv: 5 },
    { key: "allies", name: "Đồng Minh Đội Avatar", desc: "Giảm 9% hồi chiêu Katara, Sokka, Toph", baseCost: 85, maxLv: 5 },
    { key: "avatar", name: "Thức Tỉnh Thế Thần", desc: "+15% tích nộ & +1.4s Trạng Thái Avatar", baseCost: 100, maxLv: 5 },
  ];

  const LORE_TIPS = [
    "Mẹo: Dùng Thổ Thuật [3] hoặc Phong Thuật [1] để phá khiên sắt và tích thanh Choáng của Boss nhanh nhất!",
    "Mẹo: Nhấn Lướt Cầu Khí [L] đúng lúc địch sắp đánh trúng để kích hoạt Né Hoàn Hảo (+22 Khí & Bạo Kích)!",
    "Mẹo: Khi thanh vàng dưới máu Boss đầy, Boss sẽ bị Phá Thế trong 2.6 giây và nhận +50% sát thương!",
    "Mẹo: Thu thập Linh Ngọc sau mỗi màn để nâng cấp Thể Phách, Linh Khí và sức mạnh Tứ Đại Nguyên Tố!",
    "Mẹo: Giữ nút Nhảy khi đang trên không để bung Ván Diều Khí Tộc lượn qua bẫy và đòn đánh!",
  ];

  class MobileUIController {
    constructor(game) {
      this.game = game;
      this.root = document.getElementById("ui-root");
      this.save = this._loadSave();
      this.activeModal = null; // null | "campaign" | "upgrades" | "settings" | "worldmap" | "help" | "pause" | "gameover" | "victory"
      this.selectedBook = 0;
      this._fpsFrames = 0;
      this._fpsLast = performance.now();
      this._fpsVal = 60;
      this._lastHudPortrait = "";
      this._lastBossPortrait = "";
      this._cutinTimer = null;

      this._buildDOM();
      this._bindEvents();
      this.applySettings();
    }

    _loadSave() {
      const def = {
        spiritOrbs: 120,
        stageStars: {},
        upgrades: { hp: 0, chi: 0, airWater: 0, earthFire: 0, allies: 0, avatar: 0 },
        settings: { quality: "medium", touchMode: "auto", showFps: false },
      };
      try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (!raw) return def;
        const parsed = JSON.parse(raw);
        return {
          spiritOrbs: typeof parsed.spiritOrbs === "number" ? parsed.spiritOrbs : def.spiritOrbs,
          stageStars: parsed.stageStars || {},
          upgrades: Object.assign({}, def.upgrades, parsed.upgrades || {}),
          settings: Object.assign({}, def.settings, parsed.settings || {}),
        };
      } catch (_) {
        return def;
      }
    }

    _persistSave() {
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(this.save));
      } catch (_) {}
    }

    getTotalStars() {
      return Object.values(this.save.stageStars).reduce((a, b) => a + (b || 0), 0);
    }

    getPlayerLevel() {
      const totalUpg = Object.values(this.save.upgrades).reduce((a, b) => a + (b || 0), 0);
      return 1 + totalUpg + Math.floor(this.getTotalStars() / 4);
    }

    _isTouchDevice() {
      return "ontouchstart" in window || navigator.maxTouchPoints > 0 || window.innerWidth <= 960;
    }

    applySettings() {
      const s = this.save.settings;
      if (this.game && this.game.setQuality) {
        this.game.setQuality(s.quality);
      }
      const showTouch = s.touchMode === "on" || (s.touchMode === "auto" && this._isTouchDevice());
      this.el.touchLayer.dataset.enabled = showTouch ? "1" : "0";
      this.el.fpsBadge.classList.toggle("hidden", !s.showFps);
      this._syncTouchVisibility();
    }

    _syncTouchVisibility() {
      const enabled = this.el.touchLayer.dataset.enabled === "1";
      const inPlay = this.game.mode === "playing" && !this.game.dialogueActive && !this.activeModal;
      this.el.touchLayer.classList.toggle("hidden", !(enabled && inPlay));
    }

    _buildDOM() {
      this.root.innerHTML = `
        <!-- Loading Screen -->
        <div id="loading-screen" class="ui-layer">
          <div class="loading-title">AVATAR: TIẾT KHÍ SƯ CUỐI CÙNG</div>
          <div class="loading-bar-wrap"><div id="loading-fill" class="loading-bar-fill"></div></div>
          <div id="loading-status" style="font-size:13px;font-weight:700;color:#fde047;">Đang khởi tạo Tứ Đại Nguyên Tố...</div>
          <div id="loading-tip" class="loading-tip"></div>
        </div>

        <!-- Home Lobby -->
        <div id="lobby-screen" class="ui-layer hidden">
          <div class="lobby-topbar">
            <div class="lobby-profile">
              <img class="lobby-avatar-pic" src="assets/webp/portraits/aang_portrait.webp" alt="Aang" />
              <div>
                <div class="lobby-profile-name">Tiết Khí Sư Aang</div>
                <div id="lobby-lv" class="lobby-profile-lv">Cấp 1 • Tân Binh Khí Tộc</div>
              </div>
            </div>
            <div class="lobby-resources">
              <div class="res-pill orbs">💎 <span id="lobby-orbs">120</span></div>
              <div class="res-pill stars">★ <span id="lobby-stars">0</span> / 96</div>
              <button class="icon-btn" id="btn-lobby-mute">🔊</button>
              <button class="icon-btn" id="btn-lobby-fs">⛶</button>
              <button class="icon-btn" id="btn-lobby-settings">⚙ Cài đặt</button>
            </div>
          </div>

          <div class="lobby-center">
            <div class="lobby-badge">PHIÊN BẢN MOBILE ACTION RPG • 4 QUYỂN</div>
            <div class="lobby-main-title">AVATAR: TIẾT KHÍ SƯ CUỐI CÙNG</div>
            <div class="lobby-sub">THỦY • THỔ • HỎA • PHONG — 32 ĐẠI CẢNH & 22 ĐẠI BOSS</div>
          </div>

          <div class="lobby-actions">
            <button class="plaque-btn primary" id="btn-open-campaign">▶ CHIẾN DỊCH 4 QUYỂN</button>
            <button class="plaque-btn" id="btn-open-upgrades">⚡ LUYỆN KHÍ</button>
            <button class="plaque-btn" id="btn-open-map">🗺 BẢN ĐỒ</button>
            <button class="plaque-btn" id="btn-start-bossrush">⚔ BOSS RUSH</button>
            <button class="plaque-btn" id="btn-open-gallery">🎨 SPRITE</button>
          </div>
        </div>

        <!-- In-Game HUD -->
        <div id="hud-layer" class="ui-layer hidden">
          <div class="hud-top">
            <div class="hero-hud">
              <img id="hud-portrait" class="hero-hud-portrait" src="assets/webp/portraits/aang_portrait.webp" alt="Aang" />
              <div class="hud-bar-track hp">
                <div id="hud-hp-fill" class="hud-bar-fill hp"></div>
                <div id="hud-hp-txt" class="hud-bar-text">140 / 140</div>
              </div>
              <div class="hud-bar-track chi">
                <div id="hud-chi-fill" class="hud-bar-fill chi"></div>
                <div id="hud-chi-txt" class="hud-bar-text">100 / 100</div>
              </div>
              <div id="hud-av-txt" class="hero-avatar-gauge">35%</div>
            </div>

            <div class="hud-center">
              <div class="zone-tracker">
                <div id="hud-zone-name" class="zone-name">Nam Thủy Tộc</div>
                <div class="zone-prog-bg"><div id="hud-zone-fill" class="zone-prog-fill"></div></div>
              </div>
              <div id="boss-hud" class="boss-hud hidden">
                <img id="boss-portrait" class="boss-hud-portrait" src="assets/webp/portraits/zuko_portrait.webp" alt="Boss" />
                <div id="boss-name" class="boss-hud-name">BOSS</div>
                <div class="boss-hp-track"><div id="boss-hp-fill" class="boss-hp-fill"></div></div>
                <div class="boss-stagger-track"><div id="boss-stagger-fill" class="boss-stagger-fill"></div></div>
              </div>
            </div>

            <div class="hud-right">
              <div class="hud-util-row interactive">
                <div id="fps-badge" class="fps-badge hidden">60 FPS</div>
                <button class="icon-btn" id="btn-hud-mute">🔊</button>
                <button class="icon-btn" id="btn-hud-help">?</button>
                <button class="icon-btn" id="btn-hud-pause">⏸</button>
              </div>
              <div id="combo-badge" class="combo-badge hidden">0 LIÊN KÍCH!</div>
            </div>
          </div>

          <div id="banner-toast"></div>
        </div>

        <!-- Anime Avatar Cut-in -->
        <div id="avatar-cutin">
          <div class="cutin-strip">
            <img class="cutin-portrait" src="assets/webp/portraits/aang_avatar_portrait.webp" alt="Avatar State" />
            <div class="cutin-text">TRẠNG THÁI AVATAR THỨC TỈNH!</div>
          </div>
        </div>

        <!-- Dialogue Box -->
        <div id="dialogue-layer" class="ui-layer hidden">
          <div class="dialogue-box" id="dialogue-box">
            <img id="dlg-portrait" class="dialogue-portrait" src="assets/webp/portraits/aang_portrait.webp" alt="Speaker" />
            <div class="dialogue-content">
              <div class="dialogue-head">
                <div>
                  <span id="dlg-speaker" class="dialogue-speaker">Aang</span>
                  <span id="dlg-title" class="dialogue-title"></span>
                </div>
                <button class="icon-btn" id="btn-dlg-skip" style="padding:4px 10px;font-size:11px;">Bỏ qua ⏭</button>
              </div>
              <div id="dlg-text" class="dialogue-text"></div>
              <div class="dialogue-footer">Chạm hộp thoại hoặc nhấn [SPACE] để tiếp tục ▶</div>
            </div>
          </div>
        </div>

        <!-- Multi-Touch Mobile Controls -->
        <div id="touch-layer" class="ui-layer hidden">
          <div class="joystick-zone" id="joystick-zone">
            <div class="joystick-base" id="joystick-base">
              <div class="joystick-knob" id="joystick-knob"></div>
            </div>
          </div>

          <div class="ally-bar">
            <button class="ally-btn" data-key="KeyQ">
              <img src="assets/webp/portraits/katara_portrait.webp" alt="Katara" />
              <span class="key-hint">Q</span>
              <div class="cd-mask" id="cd-katara"></div>
            </button>
            <button class="ally-btn" data-key="KeyE">
              <img src="assets/webp/portraits/sokka_portrait.webp" alt="Sokka" />
              <span class="key-hint">E</span>
              <div class="cd-mask" id="cd-sokka"></div>
            </button>
            <button class="ally-btn" data-key="KeyF">
              <img src="assets/webp/portraits/toph_portrait.webp" alt="Toph" />
              <span class="key-hint">F</span>
              <div class="cd-mask" id="cd-toph"></div>
            </button>
          </div>

          <div class="action-cluster">
            <button class="t-btn atk" data-key="KeyJ">ĐÁNH</button>
            <button class="t-btn jump" data-key="Space">NHẢY</button>
            <button class="t-btn dash" data-key="KeyL">NÉ / LƯỚT</button>
            <button class="t-btn elem el-0" data-key="Digit1"><span>PHONG</span><span class="key-hint">1</span><div class="cd-mask" id="cd-el0"></div></button>
            <button class="t-btn elem el-1" data-key="Digit2"><span>THỦY</span><span class="key-hint">2</span><div class="cd-mask" id="cd-el1"></div></button>
            <button class="t-btn elem el-2" data-key="Digit3"><span>THỔ</span><span class="key-hint">3</span><div class="cd-mask" id="cd-el2"></div></button>
            <button class="t-btn elem el-3" data-key="Digit4"><span>HỎA</span><span class="key-hint">4</span><div class="cd-mask" id="cd-el3"></div></button>
            <button class="t-btn avatar-ult" id="btn-touch-avatar" data-key="KeyR"><span>AVATAR</span><span class="key-hint">R</span></button>
          </div>
        </div>

        <!-- Dynamic Modal Container -->
        <div id="modal-backdrop" class="modal-backdrop hidden"></div>
      `;

      this.el = {
        loading: document.getElementById("loading-screen"),
        loadingFill: document.getElementById("loading-fill"),
        loadingStatus: document.getElementById("loading-status"),
        loadingTip: document.getElementById("loading-tip"),
        lobby: document.getElementById("lobby-screen"),
        lobbyLv: document.getElementById("lobby-lv"),
        lobbyOrbs: document.getElementById("lobby-orbs"),
        lobbyStars: document.getElementById("lobby-stars"),
        hudLayer: document.getElementById("hud-layer"),
        hudPortrait: document.getElementById("hud-portrait"),
        hudHpFill: document.getElementById("hud-hp-fill"),
        hudHpTxt: document.getElementById("hud-hp-txt"),
        hudChiFill: document.getElementById("hud-chi-fill"),
        hudChiTxt: document.getElementById("hud-chi-txt"),
        hudAvTxt: document.getElementById("hud-av-txt"),
        hudZoneName: document.getElementById("hud-zone-name"),
        hudZoneFill: document.getElementById("hud-zone-fill"),
        bossHud: document.getElementById("boss-hud"),
        bossPortrait: document.getElementById("boss-portrait"),
        bossName: document.getElementById("boss-name"),
        bossHpFill: document.getElementById("boss-hp-fill"),
        bossStaggerFill: document.getElementById("boss-stagger-fill"),
        comboBadge: document.getElementById("combo-badge"),
        fpsBadge: document.getElementById("fps-badge"),
        bannerToast: document.getElementById("banner-toast"),
        avatarCutin: document.getElementById("avatar-cutin"),
        dialogueLayer: document.getElementById("dialogue-layer"),
        dlgPortrait: document.getElementById("dlg-portrait"),
        dlgSpeaker: document.getElementById("dlg-speaker"),
        dlgTitle: document.getElementById("dlg-title"),
        dlgText: document.getElementById("dlg-text"),
        touchLayer: document.getElementById("touch-layer"),
        btnTouchAvatar: document.getElementById("btn-touch-avatar"),
        modalBackdrop: document.getElementById("modal-backdrop"),
      };
    }

    _bindEvents() {
      // Lobby buttons
      document.getElementById("btn-open-campaign").onclick = () => this.openCampaignModal(this.selectedBook);
      document.getElementById("btn-open-upgrades").onclick = () => this.openUpgradesModal();
      document.getElementById("btn-open-map").onclick = () => this.openWorldMapModal();
      document.getElementById("btn-open-gallery").onclick = () => window.open("spritesheet_viewer.html", "_blank");
      document.getElementById("btn-lobby-settings").onclick = () => this.openSettingsModal();
      document.getElementById("btn-lobby-fs").onclick = () => this._toggleFullscreen();
      document.getElementById("btn-lobby-mute").onclick = () => this._toggleMute();
      document.getElementById("btn-start-bossrush").onclick = () => {
        this.closeModal();
        this.game.bossRushActive = true;
        this.game.startNewStage(true, 0);
      };

      // HUD buttons
      document.getElementById("btn-hud-mute").onclick = () => this._toggleMute();
      document.getElementById("btn-hud-help").onclick = () => this.openHelpModal();
      document.getElementById("btn-hud-pause").onclick = () => {
        if (this.game.mode === "playing") {
          this.game.mode = "paused";
          this.openPauseModal();
        }
      };

      // Dialogue click & Skip
      document.getElementById("dialogue-box").onclick = (e) => {
        if (e.target.id === "btn-dlg-skip") return;
        this.game.advanceDialogue();
      };
      document.getElementById("btn-dlg-skip").onclick = (e) => {
        e.stopPropagation();
        this.game.skipDialogue();
      };

      // Multi-Touch Action Buttons
      this.root.querySelectorAll("[data-key]").forEach((btn) => {
        const key = btn.dataset.key;
        const onDown = (e) => {
          e.preventDefault();
          btn.classList.add("pressed");
          this.game.input.setVirtualKey(key, true);
        };
        const onUp = (e) => {
          e.preventDefault();
          btn.classList.remove("pressed");
          this.game.input.setVirtualKey(key, false);
        };
        btn.addEventListener("pointerdown", onDown);
        btn.addEventListener("pointerup", onUp);
        btn.addEventListener("pointercancel", onUp);
        btn.addEventListener("pointerleave", onUp);
      });

      // Multi-Touch Virtual Joystick
      const joyZone = document.getElementById("joystick-zone");
      const joyBase = document.getElementById("joystick-base");
      const joyKnob = document.getElementById("joystick-knob");
      let activePtr = null;
      let centerX = 0;
      let centerY = 0;
      const maxR = 44;

      const updateJoy = (clientX, clientY) => {
        const dx = clientX - centerX;
        const dy = clientY - centerY;
        const dist = Math.hypot(dx, dy);
        const clamped = Math.min(dist, maxR);
        const ang = Math.atan2(dy, dx);
        const kx = Math.cos(ang) * clamped;
        const ky = Math.sin(ang) * clamped;
        joyKnob.style.transform = `translate(${kx}px, ${ky}px)`;

        this.game.input.setVirtualKey("KeyA", dx < -14);
        this.game.input.setVirtualKey("KeyD", dx > 14);
        this.game.input.setVirtualKey("KeyS", dy > 24);
      };

      joyZone.addEventListener("pointerdown", (e) => {
        if (activePtr !== null) return;
        e.preventDefault();
        activePtr = e.pointerId;
        joyZone.setPointerCapture(activePtr);
        const rect = joyBase.getBoundingClientRect();
        centerX = rect.left + rect.width / 2;
        centerY = rect.top + rect.height / 2;
        updateJoy(e.clientX, e.clientY);
      });

      joyZone.addEventListener("pointermove", (e) => {
        if (e.pointerId !== activePtr) return;
        e.preventDefault();
        updateJoy(e.clientX, e.clientY);
      });

      const resetJoy = (e) => {
        if (e.pointerId !== activePtr) return;
        activePtr = null;
        joyKnob.style.transform = "translate(0px, 0px)";
        this.game.input.setVirtualKey("KeyA", false);
        this.game.input.setVirtualKey("KeyD", false);
        this.game.input.setVirtualKey("KeyS", false);
      };
      joyZone.addEventListener("pointerup", resetJoy);
      joyZone.addEventListener("pointercancel", resetJoy);
    }

    _toggleFullscreen() {
      const el = document.documentElement;
      if (!document.fullscreenElement) {
        if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
      } else {
        if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
      }
    }

    _toggleMute() {
      window.GameAudio.toggleMute();
      const ic = window.GameAudio.muted ? "🔇" : "🔊";
      document.getElementById("btn-lobby-mute").textContent = ic;
      document.getElementById("btn-hud-mute").textContent = ic;
    }

    showLoading(statusText, pct = 0) {
      this.el.loading.classList.remove("hidden");
      this.el.loadingStatus.textContent = statusText;
      this.el.loadingFill.style.width = `${Math.max(4, Math.min(100, Math.round(pct * 100)))}%`;
      if (!this.el.loadingTip.textContent || pct === 0) {
        this.el.loadingTip.textContent = LORE_TIPS[Math.floor(Math.random() * LORE_TIPS.length)];
      }
    }

    hideLoading() {
      this.el.loading.classList.add("hidden");
    }

    showLobby() {
      this.closeModal();
      this.el.hudLayer.classList.add("hidden");
      this.el.dialogueLayer.classList.add("hidden");
      this.el.touchLayer.classList.add("hidden");
      this.el.lobby.classList.remove("hidden");
      this.refreshLobbyStats();
    }

    refreshLobbyStats() {
      this.el.lobbyLv.textContent = `Cấp ${this.getPlayerLevel()} • Tiết Khí Sư`;
      this.el.lobbyOrbs.textContent = this.save.spiritOrbs;
      this.el.lobbyStars.textContent = this.getTotalStars();
    }

    showGameplayHUD() {
      this.el.lobby.classList.add("hidden");
      this.el.hudLayer.classList.remove("hidden");
      this._syncTouchVisibility();
    }

    showBanner(text) {
      this.el.bannerToast.textContent = text;
      this.el.bannerToast.classList.add("show");
      clearTimeout(this._bannerTimer);
      this._bannerTimer = setTimeout(() => {
        this.el.bannerToast.classList.remove("show");
      }, 2600);
    }

    triggerAvatarCutIn() {
      this.el.avatarCutin.classList.add("active");
      clearTimeout(this._cutinTimer);
      this._cutinTimer = setTimeout(() => {
        this.el.avatarCutin.classList.remove("active");
      }, 720);
    }

    closeModal() {
      this.activeModal = null;
      this.el.modalBackdrop.classList.add("hidden");
      this.el.modalBackdrop.innerHTML = "";
      this._syncTouchVisibility();
    }

    openCampaignModal(bookId = 0) {
      this.selectedBook = bookId;
      this.activeModal = "campaign";
      window.GameAudio && window.GameAudio.setBookTheme(bookId);
      const books = window.BOOKS_META || [];
      const allStages = window.STAGES_META || [];
      const bookStages = allStages.filter((st) => st.bookId === bookId);
      const atlas = window.AVATAR_ATLAS || {};

      const tabsHtml = books
        .map(
          (bk, bi) => `
          <button class="book-tab ${bi === bookId ? "active" : ""}" data-book="${bi}">
            <span>${bk.code}: ${bk.name}</span>
          </button>`
        )
        .join("");

      const cardsHtml = bookStages
        .map((st) => {
          const stars = this.save.stageStars[st.id] || 0;
          const bgSrc = (atlas.backgrounds && atlas.backgrounds[st.bgKey]) || "";
          const bossSrc = (atlas.portraits && atlas.portraits[st.bossPortrait]) || "";
          const starIcons = [1, 2, 3].map((n) => `<span class="${stars >= n ? "on" : ""}">★</span>`).join("");
          return `
            <div class="stage-card ${this.game.currentStage === st.id ? "selected" : ""}" data-stage="${st.id}">
              <div class="stage-thumb-wrap">
                <img class="stage-thumb" src="${bgSrc}" loading="lazy" alt="${st.title}" />
                <span class="stage-code-badge">MÀN ${st.code}</span>
                <img class="stage-boss-pic" src="${bossSrc}" loading="lazy" alt="${st.bossName}" />
              </div>
              <div class="stage-card-body">
                <div class="stage-card-title">${st.title}</div>
                <div class="stage-card-boss">Boss: ${st.bossName}</div>
                <div class="stage-card-footer">
                  <div class="stars-row">${starIcons}</div>
                  <button class="play-mini-btn">CHIẾN ▶</button>
                </div>
              </div>
            </div>`;
        })
        .join("");

      this.el.modalBackdrop.innerHTML = `
        <div class="modal-panel">
          <div class="modal-header">
            <div class="modal-title">CHIẾN DỊCH 4 QUYỂN — CHỌN ĐẠI CẢNH (VUỐT NGANG)</div>
            <button class="icon-btn" id="btn-close-modal">✕ Đóng</button>
          </div>
          <div class="book-tabs">${tabsHtml}</div>
          <div class="stage-carousel">${cardsHtml}</div>
        </div>
      `;
      this.el.modalBackdrop.classList.remove("hidden");

      document.getElementById("btn-close-modal").onclick = () => this.closeModal();
      this.el.modalBackdrop.querySelectorAll(".book-tab").forEach((t) => {
        t.onclick = () => this.openCampaignModal(Number(t.dataset.book));
      });
      this.el.modalBackdrop.querySelectorAll(".stage-card").forEach((c) => {
        c.onclick = () => {
          const sid = Number(c.dataset.stage);
          this.closeModal();
          this.game.bossRushActive = false;
          this.game.startNewStage(false, sid);
        };
      });
    }

    openUpgradesModal() {
      this.activeModal = "upgrades";
      const cardsHtml = UPGRADE_DEFS.map((u) => {
        const lv = this.save.upgrades[u.key] || 0;
        const isMax = lv >= u.maxLv;
        const cost = u.baseCost + lv * 45;
        const canBuy = !isMax && this.save.spiritOrbs >= cost;
        const pips = Array.from({ length: u.maxLv }, (_, i) => `<div class="upg-pip ${i < lv ? "filled" : ""}"></div>`).join("");
        return `
          <div class="upg-card">
            <div class="upg-top">
              <div class="upg-name">${u.name}</div>
              <div class="upg-lv">Cấp ${lv} / ${u.maxLv}</div>
            </div>
            <div class="upg-desc">${u.desc}</div>
            <div class="upg-pips">${pips}</div>
            <button class="upg-buy-btn" data-upg="${u.key}" ${canBuy ? "" : "disabled"}>
              ${isMax ? "✓ ĐÃ TỐI ĐA" : `Nâng Cấp • 💎 ${cost}`}
            </button>
          </div>`;
      }).join("");

      this.el.modalBackdrop.innerHTML = `
        <div class="modal-panel">
          <div class="modal-header">
            <div class="modal-title">⚡ LUYỆN KHÍ & NÂNG CẤP — 💎 ${this.save.spiritOrbs} Linh Ngọc</div>
            <button class="icon-btn" id="btn-close-modal">✕ Đóng</button>
          </div>
          <div class="upgrade-grid">${cardsHtml}</div>
        </div>
      `;
      this.el.modalBackdrop.classList.remove("hidden");

      document.getElementById("btn-close-modal").onclick = () => this.closeModal();
      this.el.modalBackdrop.querySelectorAll("[data-upg]").forEach((btn) => {
        btn.onclick = () => {
          const k = btn.dataset.upg;
          const def = UPGRADE_DEFS.find((x) => x.key === k);
          const lv = this.save.upgrades[k] || 0;
          const cost = def.baseCost + lv * 45;
          if (lv < def.maxLv && this.save.spiritOrbs >= cost) {
            this.save.spiritOrbs -= cost;
            this.save.upgrades[k] = lv + 1;
            this._persistSave();
            window.GameAudio && window.GameAudio.sfx("heal");
            this.refreshLobbyStats();
            this.openUpgradesModal();
          }
        };
      });
    }

    openWorldMapModal() {
      this.activeModal = "worldmap";
      const mapSrc = (window.AVATAR_ATLAS && window.AVATAR_ATLAS.ui && window.AVATAR_ATLAS.ui.world_map) || "";
      this.el.modalBackdrop.innerHTML = `
        <div class="modal-panel">
          <div class="modal-header">
            <div class="modal-title">🗺 BẢN ĐỒ TỨ QUỐC — CHỌN VÙNG ĐỂ VÀO CHIẾN DỊCH</div>
            <button class="icon-btn" id="btn-close-modal">✕ Đóng</button>
          </div>
          <div class="world-map-wrap">
            <img class="world-map-img" src="${mapSrc}" alt="World Map" />
            <button class="map-pin" style="left:50%;top:82%;border-color:#38bdf8;color:#38bdf8;" data-book="0">QUYỂN 1: THỦY</button>
            <button class="map-pin" style="left:70%;top:50%;border-color:#a3e635;color:#a3e635;" data-book="1">QUYỂN 2: THỔ</button>
            <button class="map-pin" style="left:28%;top:50%;border-color:#fb923c;color:#fb923c;" data-book="2">QUYỂN 3: HỎA</button>
            <button class="map-pin" style="left:50%;top:22%;border-color:#7dd3fc;color:#7dd3fc;" data-book="3">QUYỂN 4: PHONG</button>
          </div>
        </div>
      `;
      this.el.modalBackdrop.classList.remove("hidden");
      document.getElementById("btn-close-modal").onclick = () => this.closeModal();
      this.el.modalBackdrop.querySelectorAll(".map-pin").forEach((pin) => {
        pin.onclick = () => this.openCampaignModal(Number(pin.dataset.book));
      });
    }

    openSettingsModal() {
      this.activeModal = "settings";
      const s = this.save.settings;
      this.el.modalBackdrop.innerHTML = `
        <div class="modal-panel" style="max-width:560px;">
          <div class="modal-header">
            <div class="modal-title">⚙ CÀI ĐẶT ĐỒ HỌA & ĐIỀU KHIỂN</div>
            <button class="icon-btn" id="btn-close-modal">✕ Đóng</button>
          </div>
          <div class="settings-list">
            <div class="setting-row">
              <div><strong>Chất lượng Đồ họa (DPR & Hạt)</strong><div style="font-size:11px;color:#94a3b8;">Chọn Thấp nếu máy yếu để giữ mượt 60 FPS</div></div>
              <div class="seg-group">
                <button class="seg-btn ${s.quality === "low" ? "active" : ""}" data-q="low">Thấp</button>
                <button class="seg-btn ${s.quality === "medium" ? "active" : ""}" data-q="medium">Trung</button>
                <button class="seg-btn ${s.quality === "high" ? "active" : ""}" data-q="high">Cao</button>
              </div>
            </div>
            <div class="setting-row">
              <div><strong>Nút Cảm Ứng Mobile</strong><div style="font-size:11px;color:#94a3b8;">Bật Joystick & cụm nút chiêu thức</div></div>
              <div class="seg-group">
                <button class="seg-btn ${s.touchMode === "auto" ? "active" : ""}" data-tm="auto">Tự động</button>
                <button class="seg-btn ${s.touchMode === "on" ? "active" : ""}" data-tm="on">Luôn bật</button>
                <button class="seg-btn ${s.touchMode === "off" ? "active" : ""}" data-tm="off">Ẩn</button>
              </div>
            </div>
            <div class="setting-row">
              <div><strong>Hiển thị Bộ Đếm FPS</strong></div>
              <button class="seg-btn ${s.showFps ? "active" : ""}" id="btn-toggle-fps">${s.showFps ? "Đang BẬT" : "Đang TẮT"}</button>
            </div>
          </div>
        </div>
      `;
      this.el.modalBackdrop.classList.remove("hidden");
      document.getElementById("btn-close-modal").onclick = () => this.closeModal();
      this.el.modalBackdrop.querySelectorAll("[data-q]").forEach((b) => {
        b.onclick = () => {
          this.save.settings.quality = b.dataset.q;
          this._persistSave();
          this.applySettings();
          this.openSettingsModal();
        };
      });
      this.el.modalBackdrop.querySelectorAll("[data-tm]").forEach((b) => {
        b.onclick = () => {
          this.save.settings.touchMode = b.dataset.tm;
          this._persistSave();
          this.applySettings();
          this.openSettingsModal();
        };
      });
      document.getElementById("btn-toggle-fps").onclick = () => {
        this.save.settings.showFps = !this.save.settings.showFps;
        this._persistSave();
        this.applySettings();
        this.openSettingsModal();
      };
    }

    openHelpModal() {
      this.activeModal = "help";
      this._syncTouchVisibility();
      this.el.modalBackdrop.innerHTML = `
        <div class="modal-panel" style="max-width:680px;">
          <div class="modal-header">
            <div class="modal-title">⌨ HƯỚNG DẪN CHIÊU THỨC TIẾT KHÍ SƯ</div>
            <button class="icon-btn" id="btn-close-modal">✕ Đóng</button>
          </div>
          <div style="font-size:13px;line-height:1.7;color:#e2e8f0;overflow-y:auto;">
            <div><strong style="color:#fde047;">Di chuyển:</strong> Cần Analog trái hoặc phím <code>[A/D]</code> / <code>[←/→]</code></div>
            <div><strong style="color:#fde047;">Nhảy & Ván Diều:</strong> Nút Nhảy hoặc <code>[W/Space]</code> (giữ trên không để lượn)</div>
            <div><strong style="color:#fde047;">Liên kích Trượng:</strong> Nút Đánh hoặc <code>[J]</code> (combo 3 đòn)</div>
            <div><strong style="color:#fde047;">Tứ Đại Nguyên Tố:</strong> <code>[1]</code> Phong • <code>[2]</code> Thủy • <code>[3]</code> Thổ (Phá Khiên/Phá Thế Boss) • <code>[4]</code> Hỏa</div>
            <div><strong style="color:#fde047;">Né Hoàn Hảo / Cầu Khí:</strong> Nút Né hoặc <code>[L / Shift]</code> — bấm đúng lúc địch đánh để +22 Khí & Bạo Kích!</div>
            <div><strong style="color:#fde047;">Chi viện Đội Avatar:</strong> <code>[Q]</code> Katara (Hồi HP) • <code>[E]</code> Sokka • <code>[F]</code> Toph</div>
            <div><strong style="color:#fde047;">Trạng Thái Avatar:</strong> <code>[R]</code> khi đầy 100% Linh Lực</div>
          </div>
        </div>
      `;
      this.el.modalBackdrop.classList.remove("hidden");
      document.getElementById("btn-close-modal").onclick = () => this.closeModal();
    }

    openPauseModal() {
      this.activeModal = "pause";
      this._syncTouchVisibility();
      this.el.modalBackdrop.innerHTML = `
        <div class="modal-panel" style="max-width:420px;text-align:center;">
          <div class="modal-header" style="justify-content:center;">
            <div class="modal-title">⏸ TẠM DỪNG TRÒ CHƠI</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;padding:8px 0;">
            <button class="plaque-btn primary" id="btn-resume" style="width:100%;">▶ TIẾP TỤC CHIẾN ĐẤU</button>
            <button class="plaque-btn" id="btn-pause-settings" style="width:100%;">⚙ CÀI ĐẶT</button>
            <button class="plaque-btn" id="btn-pause-restart" style="width:100%;">↻ CHƠI LẠI MÀN NÀY</button>
            <button class="plaque-btn" id="btn-pause-lobby" style="width:100%;">🏠 VỀ SẢNH CHÍNH</button>
          </div>
        </div>
      `;
      this.el.modalBackdrop.classList.remove("hidden");
      document.getElementById("btn-resume").onclick = () => {
        this.closeModal();
        this.game.mode = "playing";
      };
      document.getElementById("btn-pause-settings").onclick = () => this.openSettingsModal();
      document.getElementById("btn-pause-restart").onclick = () => {
        this.closeModal();
        this.game.startNewStage(true, this.game.currentStage);
      };
      document.getElementById("btn-pause-lobby").onclick = () => {
        this.game.returnToLobby();
      };
    }

    openGameOverModal() {
      this.activeModal = "gameover";
      this._syncTouchVisibility();
      this.el.modalBackdrop.innerHTML = `
        <div class="modal-panel" style="max-width:460px;text-align:center;">
          <div class="modal-title" style="color:#f87171;margin-bottom:8px;">LINH KHÍ SUY KIỆT!</div>
          <div style="font-size:13px;color:#cbd5e1;margin-bottom:14px;">Bạn có thể hồi sinh ngay tại Đền Linh Khí gần nhất hoặc về Sảnh nâng cấp sức mạnh.</div>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button class="plaque-btn primary" id="btn-respawn">↻ HỒI SINH NGAY</button>
            <button class="plaque-btn" id="btn-go-lobby">🏠 VỀ SẢNH</button>
          </div>
        </div>
      `;
      this.el.modalBackdrop.classList.remove("hidden");
      document.getElementById("btn-respawn").onclick = () => {
        this.closeModal();
        this.game.respawnAtCheckpoint();
      };
      document.getElementById("btn-go-lobby").onclick = () => this.game.returnToLobby();
    }

    openVictoryModal(stageMeta, stats) {
      this.activeModal = "victory";
      this._syncTouchVisibility();

      // Calculate 3 Stars: ★1 Clear, ★2 Zero Deaths, ★3 Max Combo >= 15 or Time < 160s
      let stars = 1;
      if (stats.deaths === 0) stars += 1;
      if (stats.maxCombo >= 15 || stats.time < 160) stars += 1;

      const prevStars = this.save.stageStars[stageMeta.id] || 0;
      const orbReward = 55 + stars * 25 + (stars > prevStars ? (stars - prevStars) * 20 : 0);
      this.save.stageStars[stageMeta.id] = Math.max(prevStars, stars);
      this.save.spiritOrbs += orbReward;
      this._persistSave();
      this.refreshLobbyStats();

      const totalStages = (window.STAGES_META || []).length;
      const hasNext = stageMeta.id < totalStages - 1;

      this.el.modalBackdrop.innerHTML = `
        <div class="modal-panel" style="max-width:560px;text-align:center;">
          <div style="font-size:12px;font-weight:800;color:#67e8f9;">HOÀN THÀNH MÀN ${stageMeta.code} — ${stageMeta.title.toUpperCase()}</div>
          <div class="modal-title" style="margin-top:4px;">CHIẾN THẮNG ${(stageMeta.bossName || "BOSS").toUpperCase()}!</div>
          <div class="victory-stars">
            <span class="star ${stars >= 1 ? "earned" : ""}">★</span>
            <span class="star ${stars >= 2 ? "earned" : ""}">★</span>
            <span class="star ${stars >= 3 ? "earned" : ""}">★</span>
          </div>
          <div style="font-size:13px;font-weight:800;color:#67e8f9;">Phần thưởng: +💎 ${orbReward} Linh Ngọc</div>
          <div class="victory-stats">
            <div class="v-stat-box"><div class="v-stat-label">Điểm Chiến Công</div><div class="v-stat-val">${stats.score}</div></div>
            <div class="v-stat-box"><div class="v-stat-label">Liên Kích Cao Nhất</div><div class="v-stat-val">${stats.maxCombo} Hits</div></div>
            <div class="v-stat-box"><div class="v-stat-label">Thời Gian</div><div class="v-stat-val">${stats.time.toFixed(1)}s</div></div>
          </div>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button class="plaque-btn primary" id="btn-vic-next">${hasNext ? "▶ MÀN TIẾP THEO" : "▶ CHƠI LẠI TỪ MÀN 1-1"}</button>
            <button class="plaque-btn" id="btn-vic-upg">⚡ NÂNG CẤP</button>
            <button class="plaque-btn" id="btn-vic-lobby">🏠 SẢNH</button>
          </div>
        </div>
      `;
      this.el.modalBackdrop.classList.remove("hidden");

      document.getElementById("btn-vic-next").onclick = () => {
        this.closeModal();
        this.game.startNewStage(false, hasNext ? stageMeta.id + 1 : 0);
      };
      document.getElementById("btn-vic-upg").onclick = () => {
        this.game.returnToLobby();
        this.openUpgradesModal();
      };
      document.getElementById("btn-vic-lobby").onclick = () => this.game.returnToLobby();
    }

    syncFrame() {
      // FPS meter
      this._fpsFrames += 1;
      const now = performance.now();
      if (now - this._fpsLast >= 500) {
        this._fpsVal = Math.round((this._fpsFrames * 1000) / (now - this._fpsLast));
        this._fpsFrames = 0;
        this._fpsLast = now;
        if (this.save.settings.showFps) {
          this.el.fpsBadge.textContent = `${this._fpsVal} FPS`;
        }
      }

      if (this.game.mode === "title" || this.game.mode === "loading") return;

      const p = this.game.player;
      const atlas = window.AVATAR_ATLAS || {};
      const portraits = atlas.portraits || {};

      // Hero HUD
      if (p) {
        const portSrc = p.isAvatarState ? portraits.aang_avatar : portraits.aang;
        if (portSrc && portSrc !== this._lastHudPortrait) {
          this._lastHudPortrait = portSrc;
          this.el.hudPortrait.src = portSrc;
        }
        const hpRatio = Math.max(0, Math.min(1, p.hp / p.maxHp));
        const chiRatio = Math.max(0, Math.min(1, p.chi / p.maxChi));
        this.el.hudHpFill.style.transform = `scaleX(${hpRatio.toFixed(3)})`;
        this.el.hudHpTxt.textContent = `${Math.ceil(p.hp)} / ${p.maxHp}`;
        this.el.hudChiFill.style.transform = `scaleX(${chiRatio.toFixed(3)})`;
        this.el.hudChiTxt.textContent = `${Math.floor(p.chi)} / ${p.maxChi}`;
        this.el.hudAvTxt.textContent = p.isAvatarState ? "AVATAR" : p.avatarGauge >= 100 ? "[R]" : `${Math.floor(p.avatarGauge)}%`;

        // Zone tracker
        this.el.hudZoneName.textContent = this.game.world.getZoneName(p.x);
        const prog = Math.max(0, Math.min(100, (p.x / Math.max(1, this.game.world.width)) * 100));
        this.el.hudZoneFill.style.width = `${prog.toFixed(1)}%`;

        // Combo badge
        if (p.comboCount >= 2) {
          this.el.comboBadge.classList.remove("hidden");
          this.el.comboBadge.textContent = `${p.comboCount} LIÊN KÍCH!`;
        } else {
          this.el.comboBadge.classList.add("hidden");
        }

        // Touch cooldown masks
        for (let i = 0; i < 4; i++) {
          const elCd = document.getElementById(`cd-el${i}`);
          if (elCd) {
            const v = p.cooldowns[i];
            elCd.classList.toggle("show", v > 0.05);
            if (v > 0.05) elCd.textContent = v.toFixed(1);
          }
        }
        const allyMap = [
          ["cd-katara", p.kataraCd],
          ["cd-sokka", p.sokkaCd],
          ["cd-toph", p.tophCd],
        ];
        for (const [id, v] of allyMap) {
          const m = document.getElementById(id);
          if (m) {
            m.classList.toggle("show", v > 0.05);
            if (v > 0.05) m.textContent = v.toFixed(1);
          }
        }
        this.el.btnTouchAvatar.classList.toggle("ready", p.avatarGauge >= 100 || p.isAvatarState);
      }

      // Boss HUD + Stagger Bar
      const b = this.game.activeBoss;
      if (b && !b.dead) {
        this.el.bossHud.classList.remove("hidden");
        const bSrc = portraits[b.portrait || "zuko"] || portraits.zuko;
        if (bSrc && bSrc !== this._lastBossPortrait) {
          this._lastBossPortrait = bSrc;
          this.el.bossPortrait.src = bSrc;
        }
        const isAzula = b.kind === "azula_boss";
        this.el.bossHpFill.classList.toggle("azula", isAzula);
        this.el.bossName.textContent =
          b.staggeredTimer > 0
            ? `💥 ${b.name.toUpperCase()} — PHÁ THẾ (+50% DMG)`
            : b.phase2
            ? `⚡ ${b.name.toUpperCase()} — CUỒNG NỘ`
            : `🔥 ${b.name.toUpperCase()}`;
        this.el.bossHpFill.style.transform = `scaleX(${Math.max(0, Math.min(1, b.hp / b.maxHp)).toFixed(3)})`;
        const stagRatio = b.staggeredTimer > 0 ? b.staggeredTimer / 2.6 : (b.stagger || 0) / (b.maxStagger || 100);
        this.el.bossStaggerFill.style.transform = `scaleX(${Math.max(0, Math.min(1, stagRatio)).toFixed(3)})`;
      } else {
        this.el.bossHud.classList.add("hidden");
      }

      // Dialogue Overlay
      if (this.game.dialogueActive && this.game.currentDialogue) {
        const d = this.game.currentDialogue;
        this.el.dialogueLayer.classList.remove("hidden");
        const dSrc = portraits[d.portrait] || portraits.aang;
        if (dSrc && this.el.dlgPortrait.getAttribute("src") !== dSrc) {
          this.el.dlgPortrait.src = dSrc;
        }
        this.el.dlgSpeaker.textContent = d.speaker;
        this.el.dlgTitle.textContent = d.title || "";
        this.el.dlgText.textContent = d.text.slice(0, Math.floor(this.game.dialogueCharIndex));
      } else {
        this.el.dialogueLayer.classList.add("hidden");
      }

      this._syncTouchVisibility();
    }
  }

  window.MobileUIController = MobileUIController;
})();


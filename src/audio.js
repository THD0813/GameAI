// Web Audio Procedural Soundtrack & Anime Bending SFX Synthesizer
// Zero external MP3 dependencies — works 100% offline immediately on first interaction.

(function () {
  class AvatarAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.masterGain = null;
      this.masterFilter = null;
      this.bgmMode = "none"; // "explore", "combat", "boss"
      this.bookTheme = 0; // 0: Water, 1: Earth, 2: Fire, 3: Air
      this.bgmTimer = null;
      this.step = 0;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === "suspended") this.ctx.resume();
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.masterFilter = this.ctx.createBiquadFilter();
      this.masterFilter.type = "lowpass";
      this.masterFilter.frequency.value = 3400;
      this.masterFilter.Q.value = 0.7;
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.36;
      this.masterFilter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    setBookTheme(bookId = 0) {
      this.bookTheme = Math.max(0, Math.min(3, bookId));
    }

    toggleMute() {
      this.muted = !this.muted;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setValueAtTime(this.muted ? 0 : 0.36, this.ctx.currentTime);
      }
      return this.muted;
    }

    noiseBuffer(duration = 0.3) {
      const sr = this.ctx.sampleRate;
      const len = Math.floor(sr * duration);
      const buf = this.ctx.createBuffer(1, len, sr);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return buf;
    }

    playTone(freq, dur, type = "sine", vol = 0.25, slideTo = null, attack = 0.01) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
      }
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(vol, now + attack);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(g);
      g.connect(this.masterFilter || this.masterGain);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    playFilteredNoise(dur, filterType, freqStart, freqEnd, q = 2.5, vol = 0.3) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer(dur);
      const flt = this.ctx.createBiquadFilter();
      flt.type = filterType;
      flt.Q.value = q;
      flt.frequency.setValueAtTime(freqStart, now);
      flt.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + dur);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(flt);
      flt.connect(g);
      g.connect(this.masterFilter || this.masterGain);
      src.start(now);
    }

    sfx(kind) {
      this.init();
      if (!this.ctx || this.muted) return;
      switch (kind) {
        case "jump":
          this.playTone(240, 0.14, "sine", 0.2, 520);
          this.playFilteredNoise(0.12, "bandpass", 600, 1400, 2.0, 0.15);
          break;
        case "glider":
          this.playFilteredNoise(0.28, "bandpass", 420, 1150, 3.5, 0.25);
          this.playTone(392, 0.2, "triangle", 0.14, 587);
          break;
        case "air_slash":
          this.playFilteredNoise(0.22, "bandpass", 900, 2400, 3.2, 0.32);
          this.playTone(520, 0.16, "sine", 0.15, 880);
          break;
        case "air_tornado":
          this.playFilteredNoise(0.55, "bandpass", 350, 1600, 4.5, 0.36);
          this.playTone(310, 0.45, "triangle", 0.18, 640);
          break;
        case "air_scooter":
          this.playFilteredNoise(0.32, "bandpass", 500, 1900, 4.0, 0.28);
          this.playTone(440, 0.22, "sine", 0.18, 740);
          break;
        case "water_whip":
          this.playFilteredNoise(0.36, "bandpass", 1200, 480, 2.8, 0.32);
          this.playTone(587, 0.26, "sine", 0.2, 330);
          break;
        case "earth_slam":
          this.playTone(125, 0.34, "sawtooth", 0.36, 38);
          this.playFilteredNoise(0.32, "lowpass", 520, 90, 1.2, 0.42);
          break;
        case "fire_blast":
          this.playFilteredNoise(0.35, "lowpass", 1600, 240, 1.4, 0.38);
          this.playTone(190, 0.24, "sawtooth", 0.2, 75);
          break;
        case "hit_light":
          this.playTone(180, 0.09, "triangle", 0.28, 70);
          this.playFilteredNoise(0.08, "highpass", 1100, 400, 1.5, 0.24);
          break;
        case "hit_heavy":
          this.playTone(140, 0.18, "sawtooth", 0.36, 42);
          this.playFilteredNoise(0.16, "bandpass", 800, 180, 1.5, 0.38);
          break;
        case "guard_clang":
          this.playTone(920, 0.14, "square", 0.18, 620);
          this.playTone(1380, 0.18, "triangle", 0.2, 1120);
          break;
        case "heal":
          this.playTone(523.25, 0.22, "sine", 0.2, 659.25, 0.02);
          setTimeout(() => this.playTone(783.99, 0.32, "sine", 0.22, 1046.5, 0.02), 90);
          break;
        case "avatar_awaken":
          [261.6, 392.0, 523.25, 783.99].forEach((f, idx) => {
            setTimeout(() => this.playTone(f, 0.65, "triangle", 0.22, f * 1.04, 0.04), idx * 55);
          });
          this.playFilteredNoise(0.7, "bandpass", 400, 2200, 3.0, 0.34);
          break;
        case "dialogue":
          this.playTone(640 + Math.random() * 120, 0.045, "triangle", 0.09);
          break;
        case "victory":
          [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
            setTimeout(() => this.playTone(f, 0.42, "triangle", 0.24, null, 0.02), i * 130);
          });
          break;
      }
    }

    setBgm(mode) {
      if (this.bgmMode === mode) return;
      this.bgmMode = mode;
      if (this.bgmTimer) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
      if (mode === "none") return;
      this.step = 0;

      // 4 distinct Eastern Pentatonic scales per Book (Water/Earth/Fire/Air)!
      const bookScales = [
        [293.66, 349.23, 392.0, 440.0, 523.25, 587.33, 698.46], // D minor (Thủy)
        [196.0, 233.08, 261.63, 293.66, 349.23, 392.0, 466.16], // G minor (Thổ)
        [220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25],  // A minor (Hỏa)
        [329.63, 392.0, 440.0, 493.88, 587.33, 659.25, 783.99], // E minor (Phong)
      ];
      const bookBasses = [146.83, 98.0, 110.0, 164.81];
      const bookWaves = ["sine", "triangle", "sawtooth", "sine"];
      const scale = bookScales[this.bookTheme] || bookScales[0];
      const bass = bookBasses[this.bookTheme] || 146.83;
      const leadWave = bookWaves[this.bookTheme] || "sine";
      const intervalMs = mode === "boss" ? 195 : mode === "combat" ? 240 : 380;

      this.bgmTimer = setInterval(() => {
        if (!this.ctx || this.muted || this.ctx.state !== "running") return;
        const s = this.step++;
        if (mode === "explore") {
          const pattern = [0, 2, 3, -1, 4, 3, 2, -1, 1, 2, 0, -1, 3, 2, 0, -1];
          const idx = pattern[s % pattern.length];
          if (idx >= 0) {
            this.playTone(scale[idx], 0.36, leadWave, 0.068, null, 0.045);
          }
          if (s % 4 === 0) {
            this.playTone(bass, 0.48, "triangle", 0.055, null, 0.02);
          }
        } else if (mode === "combat") {
          if (s % 2 === 0) this.playTone(82, 0.14, "sine", 0.14, 44);
          if (s % 4 === 2) this.playFilteredNoise(0.06, "highpass", 1600, 850, 1.0, 0.055);
          const mel = [0, 3, 2, 4, 3, 2, 1, 0];
          if (s % 2 === 0) {
            this.playTone(scale[mel[(s / 2) % mel.length]], 0.18, "triangle", 0.072);
          }
        } else if (mode === "boss") {
          if (s % 2 === 0) this.playTone(73.42, 0.15, "triangle", 0.15, 38);
          if (s % 4 === 3) this.playTone(98.0, 0.11, "triangle", 0.12, 48);
          const bossMel = [0, 0, 3, 4, 5, 4, 3, 1, 0, 0, 2, 3, 1, 0, -1, -1];
          const n = bossMel[s % bossMel.length];
          if (n >= 0) {
            this.playTone(scale[n], 0.16, "triangle", 0.075, null, 0.01);
          }
        }
      }, intervalMs);
    }
  }

  window.GameAudio = new AvatarAudio();
})();

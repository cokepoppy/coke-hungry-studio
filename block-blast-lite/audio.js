const musicNotes = [349.23, 466.16, 523.25, 466.16, 392, 349.23, 311.13, 349.23, 392, 466.16, 523.25, 466.16, 523.25, 466.16, 392, 349.23];
const musicBassNotes = [233.08, 311.13, 293.66, 233.08];
const pentatonic = [0, 2, 4, 7, 9];

export class GameAudio {
  constructor() {
    this.context = null;
    this.masterGain = null;
    this.musicGain = null;
    this.effectsGain = null;
    this.musicEnabled = true;
    this.effectsEnabled = true;
    this.unlocked = false;
    this.musicTimer = null;
    this.musicIndex = 0;
    this.isVisible = document.visibilityState !== 'hidden';
    document.addEventListener('visibilitychange', () => {
      this.isVisible = document.visibilityState !== 'hidden';
      if (!this.isVisible) this.stopMusicLoop();
      else this.startMusicLoop();
    });
  }

  unlock() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!this.context) {
      this.context = new AudioContextClass();
      this.masterGain = this.context.createGain();
      this.musicGain = this.context.createGain();
      this.effectsGain = this.context.createGain();
      this.musicGain.gain.value = this.musicEnabled ? 0.28 : 0.0001;
      this.effectsGain.gain.value = this.effectsEnabled ? 0.7 : 0.0001;
      this.musicGain.connect(this.masterGain);
      this.effectsGain.connect(this.masterGain);
      this.masterGain.gain.value = 0.65;
      this.masterGain.connect(this.context.destination);
    }
    if (this.context.state === 'suspended') this.context.resume().catch(() => {});
    this.unlocked = true;
    this.startMusicLoop();
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = Boolean(enabled);
    if (this.musicGain && this.context) {
      this.musicGain.gain.setTargetAtTime(this.musicEnabled ? 0.28 : 0.0001, this.context.currentTime, 0.08);
    }
    if (this.musicEnabled) this.startMusicLoop();
    else this.stopMusicLoop();
  }

  setEffectsEnabled(enabled) {
    this.effectsEnabled = Boolean(enabled);
    if (this.effectsGain && this.context) {
      this.effectsGain.gain.setTargetAtTime(this.effectsEnabled ? 0.7 : 0.0001, this.context.currentTime, 0.05);
    }
  }

  startMusicLoop() {
    if (!this.unlocked || !this.musicEnabled || !this.isVisible || this.musicTimer) return;
    this.musicTimer = window.setInterval(() => this.playMusicNote(), 610);
    this.playMusicNote();
  }

  stopMusicLoop() {
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  playMusicNote() {
    if (!this.context || !this.musicEnabled || this.context.state !== 'running') return;
    const ctx = this.context;
    const base = musicNotes[this.musicIndex % musicNotes.length];
    const accent = this.musicIndex % 4 === 0;
    const at = ctx.currentTime + 0.012;
    this.tone(base, 0.36, accent ? 0.032 : 0.021, 'sine', this.musicGain, at);
    if (accent) {
      this.tone(musicBassNotes[Math.floor(this.musicIndex / 4) % musicBassNotes.length], 0.42, 0.012, 'triangle', this.musicGain, at + 0.018);
      this.tone(base * 2, 0.2, 0.008, 'triangle', this.musicGain, at + 0.025);
    }
    this.musicIndex += 1;
  }

  tone(frequency, duration, volume, type, destination, at) {
    if (!this.context || !destination) return;
    const ctx = this.context;
    const oscillator = ctx.createOscillator();
    const envelope = ctx.createGain();
    oscillator.type = type || 'sine';
    oscillator.frequency.setValueAtTime(Math.max(30, frequency), at);
    envelope.gain.setValueAtTime(0.0001, at);
    envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), at + 0.012);
    envelope.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    oscillator.connect(envelope);
    envelope.connect(destination);
    oscillator.start(at);
    oscillator.stop(at + duration + 0.025);
  }

  playPlace() {
    if (!this.context || !this.effectsEnabled) return;
    const now = this.context.currentTime;
    this.tone(420, 0.055, 0.075, 'triangle', this.effectsGain, now);
    this.tone(330, 0.07, 0.045, 'sine', this.effectsGain, now + 0.012);
  }

  playSelect() {
    if (!this.context || !this.effectsEnabled) return;
    const now = this.context.currentTime;
    this.tone(560, 0.045, 0.035, 'sine', this.effectsGain, now);
  }

  playInvalid() {
    if (!this.context || !this.effectsEnabled) return;
    const now = this.context.currentTime;
    this.tone(190, 0.11, 0.07, 'triangle', this.effectsGain, now);
    this.tone(145, 0.09, 0.035, 'sine', this.effectsGain, now + 0.025);
  }

  playClear(lineCount, streak) {
    if (!this.context || !this.effectsEnabled) return;
    const now = this.context.currentTime;
    const count = Math.max(1, Math.min(4, lineCount));
    const root = 523.25 * Math.pow(1.035, Math.min(streak, 12));
    for (let i = 0; i < count + 1; i += 1) {
      const scaleIndex = pentatonic[i % pentatonic.length];
      const note = root * Math.pow(2, scaleIndex / 12);
      this.tone(note, 0.19 + i * 0.015, 0.085, i % 2 ? 'triangle' : 'sine', this.effectsGain, now + i * 0.045);
    }
    if (lineCount >= 2) this.tone(root * 2, 0.3, 0.07, 'sine', this.effectsGain, now + 0.12);
  }

  playCombo(streak) {
    if (!this.context || !this.effectsEnabled) return;
    const now = this.context.currentTime;
    const root = 659.25 * Math.pow(1.045, Math.min(streak - 2, 10));
    this.tone(root, 0.14, 0.065, 'triangle', this.effectsGain, now);
    this.tone(root * 1.25, 0.18, 0.06, 'sine', this.effectsGain, now + 0.065);
    this.tone(root * 1.5, 0.2, 0.045, 'triangle', this.effectsGain, now + 0.13);
  }

  playGameOver() {
    if (!this.context || !this.effectsEnabled) return;
    const now = this.context.currentTime;
    [392, 349.23, 293.66, 261.63].forEach((note, index) => {
      this.tone(note, 0.24, 0.07, 'triangle', this.effectsGain, now + index * 0.105);
    });
  }

  playTap() {
    if (!this.context || !this.effectsEnabled) return;
    this.tone(490, 0.045, 0.035, 'sine', this.effectsGain, this.context.currentTime);
  }
}

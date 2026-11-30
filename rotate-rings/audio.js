const motif = [392, 523.25, 587.33, 659.25, 523.25, 440, 493.88, 587.33];

export class RotateRingsAudio {
  constructor() {
    this.context = null;
    this.master = null;
    this.musicBus = null;
    this.effectsBus = null;
    this.musicEnabled = true;
    this.effectsEnabled = true;
    this.visible = document.visibilityState !== 'hidden';
    this.unlocked = false;
    this.loop = null;
    this.index = 0;
    this.lastTurnAt = 0;
    document.addEventListener('visibilitychange', () => {
      this.visible = document.visibilityState !== 'hidden';
      if (!this.visible) this.stopMusic();
      else this.startMusic();
    });
  }

  unlock() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    if (!this.context) {
      this.context = new Context();
      this.master = this.context.createGain();
      this.musicBus = this.context.createGain();
      this.effectsBus = this.context.createGain();
      this.master.gain.value = .7;
      this.musicBus.gain.value = this.musicEnabled ? .09 : .0001;
      this.effectsBus.gain.value = this.effectsEnabled ? .66 : .0001;
      this.musicBus.connect(this.master);
      this.effectsBus.connect(this.master);
      this.master.connect(this.context.destination);
    }
    if (this.context.state === 'suspended') this.context.resume().catch(() => {});
    this.unlocked = true;
    this.startMusic();
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = Boolean(enabled);
    if (this.musicBus && this.context) this.musicBus.gain.setTargetAtTime(this.musicEnabled ? .09 : .0001, this.context.currentTime, .08);
    if (this.musicEnabled) this.startMusic();
    else this.stopMusic();
  }

  setEffectsEnabled(enabled) {
    this.effectsEnabled = Boolean(enabled);
    if (this.effectsBus && this.context) this.effectsBus.gain.setTargetAtTime(this.effectsEnabled ? .66 : .0001, this.context.currentTime, .05);
  }

  startMusic() {
    if (!this.unlocked || !this.musicEnabled || !this.visible || this.loop) return;
    this.loop = window.setInterval(() => this.playMusicNote(), 620);
    this.playMusicNote();
  }

  stopMusic() {
    if (this.loop) window.clearInterval(this.loop);
    this.loop = null;
  }

  tone(frequency, duration, level, wave, bus, start, endFrequency) {
    if (!this.context || !bus) return;
    const oscillator = this.context.createOscillator();
    const envelope = this.context.createGain();
    const filter = this.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3600, start);
    oscillator.type = wave || 'sine';
    oscillator.frequency.setValueAtTime(Math.max(40, frequency), start);
    if (endFrequency && endFrequency !== frequency) oscillator.frequency.exponentialRampToValueAtTime(Math.max(40, endFrequency), start + duration);
    envelope.gain.setValueAtTime(.0001, start);
    envelope.gain.exponentialRampToValueAtTime(Math.max(.0002, level), start + .012);
    envelope.gain.exponentialRampToValueAtTime(.0001, start + duration);
    oscillator.connect(filter);
    filter.connect(envelope);
    envelope.connect(bus);
    oscillator.start(start);
    oscillator.stop(start + duration + .03);
  }

  playMusicNote() {
    if (!this.context || !this.musicEnabled || this.context.state !== 'running') return;
    const note = motif[this.index % motif.length];
    const start = this.context.currentTime + .025;
    this.tone(note, .4, .011, 'sine', this.musicBus, start);
    if (this.index % 2 === 0) this.tone(note / 2, .65, .009, 'triangle', this.musicBus, start + .08);
    if (this.index % 4 === 3) this.tone(note * 1.5, .22, .003, 'sine', this.musicBus, start + .2);
    this.index += 1;
  }

  playTurn(amount = 1) {
    if (!this.context || !this.effectsEnabled) return;
    const now = performance.now();
    if (now - this.lastTurnAt < 70) return;
    this.lastTurnAt = now;
    const start = this.context.currentTime;
    const pitch = 240 + Math.min(5, Math.abs(amount)) * 24;
    this.tone(pitch, .045, .018, 'triangle', this.effectsBus, start, pitch * 1.3);
  }

  playCatch() {
    if (!this.context || !this.effectsEnabled) return;
    const start = this.context.currentTime;
    this.tone(290, .14, .038, 'triangle', this.effectsBus, start, 410);
    this.tone(730, .1, .016, 'sine', this.effectsBus, start + .035, 920);
  }

  playBlocked() {
    if (!this.context || !this.effectsEnabled) return;
    const start = this.context.currentTime;
    this.tone(190, .13, .035, 'triangle', this.effectsBus, start, 140);
  }

  playHint() {
    if (!this.context || !this.effectsEnabled) return;
    const start = this.context.currentTime;
    [440, 587.33, 783.99].forEach((note, index) => this.tone(note, .12, .03, 'sine', this.effectsBus, start + index * .075));
  }

  playRelease(index = 0) {
    if (!this.context || !this.effectsEnabled) return;
    const start = this.context.currentTime;
    const root = 523.25 * Math.pow(1.04, Math.min(8, index));
    this.tone(root, .25, .045, 'sine', this.effectsBus, start, root * 1.12);
    this.tone(root * 1.5, .2, .018, 'triangle', this.effectsBus, start + .035, root * 1.9);
    this.tone(1040, .08, .009, 'sine', this.effectsBus, start + .055, 1400);
  }

  playWin() {
    if (!this.context || !this.effectsEnabled) return;
    const start = this.context.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((note, index) => {
      this.tone(note, .31, .048 - index * .006, index % 2 ? 'triangle' : 'sine', this.effectsBus, start + index * .095);
    });
  }
}

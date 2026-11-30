const notes = [392, 493.88, 587.33, 659.25, 587.33, 523.25, 440, 523.25, 392, 440, 523.25, 587.33];

export class NutSortAudio {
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
      this.master.gain.value = .75;
      this.musicBus.gain.value = this.musicEnabled ? .105 : .0001;
      this.effectsBus.gain.value = this.effectsEnabled ? .62 : .0001;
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
    if (this.musicBus && this.context) this.musicBus.gain.setTargetAtTime(this.musicEnabled ? .105 : .0001, this.context.currentTime, .08);
    if (this.musicEnabled) this.startMusic();
    else this.stopMusic();
  }

  setEffectsEnabled(enabled) {
    this.effectsEnabled = Boolean(enabled);
    if (this.effectsBus && this.context) this.effectsBus.gain.setTargetAtTime(this.effectsEnabled ? .62 : .0001, this.context.currentTime, .05);
  }

  startMusic() {
    if (!this.unlocked || !this.musicEnabled || !this.visible || this.loop) return;
    this.loop = window.setInterval(() => this.playMusicNote(), 590);
    this.playMusicNote();
  }

  stopMusic() {
    if (this.loop) window.clearInterval(this.loop);
    this.loop = null;
  }

  tone(frequency, duration, gainValue, wave, bus, start, endFrequency) {
    if (!this.context || !bus) return;
    const oscillator = this.context.createOscillator();
    const envelope = this.context.createGain();
    const filter = this.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3200, start);
    oscillator.type = wave || 'sine';
    oscillator.frequency.setValueAtTime(Math.max(40, frequency), start);
    if (endFrequency && endFrequency !== frequency) oscillator.frequency.exponentialRampToValueAtTime(Math.max(40, endFrequency), start + duration);
    envelope.gain.setValueAtTime(.0001, start);
    envelope.gain.exponentialRampToValueAtTime(Math.max(.0002, gainValue), start + .009);
    envelope.gain.exponentialRampToValueAtTime(.0001, start + duration);
    oscillator.connect(filter);
    filter.connect(envelope);
    envelope.connect(bus);
    oscillator.start(start);
    oscillator.stop(start + duration + .025);
  }

  playMusicNote() {
    if (!this.context || !this.musicEnabled || this.context.state !== 'running') return;
    const note = notes[this.index % notes.length];
    const start = this.context.currentTime + .02;
    this.tone(note, .35, .012, 'triangle', this.musicBus, start);
    if (this.index % 4 === 0) this.tone(note / 2, .65, .007, 'sine', this.musicBus, start + .07);
    if (this.index % 3 === 2) this.tone(note * 2, .18, .0035, 'sine', this.musicBus, start + .15);
    this.index += 1;
  }

  playSelect() {
    if (!this.context || !this.effectsEnabled) return;
    const start = this.context.currentTime;
    this.tone(380, .07, .035, 'triangle', this.effectsBus, start, 510);
    this.tone(860, .05, .013, 'sine', this.effectsBus, start + .02, 1040);
  }

  playMove() {
    if (!this.context || !this.effectsEnabled) return;
    const start = this.context.currentTime;
    this.tone(470, .085, .05, 'triangle', this.effectsBus, start, 320);
    this.tone(900, .055, .02, 'sine', this.effectsBus, start + .025, 590);
  }

  playInvalid() {
    if (!this.context || !this.effectsEnabled) return;
    this.tone(220, .14, .042, 'triangle', this.effectsBus, this.context.currentTime, 150);
  }

  playSort(combo = 1) {
    if (!this.context || !this.effectsEnabled) return;
    const start = this.context.currentTime;
    const root = 587.33 * Math.pow(1.025, Math.min(8, combo - 1));
    [0, 4, 7, 12].forEach((step, index) => this.tone(root * Math.pow(2, step / 12), .21, .048 - index * .007, index % 2 ? 'triangle' : 'sine', this.effectsBus, start + index * .065));
  }

  playHint() {
    if (!this.context || !this.effectsEnabled) return;
    const start = this.context.currentTime;
    [440, 587.33, 783.99].forEach((note, index) => this.tone(note, .12, .034, 'sine', this.effectsBus, start + index * .075));
  }

  playBuild() {
    if (!this.context || !this.effectsEnabled) return;
    const start = this.context.currentTime;
    [392, 493.88, 587.33, 783.99].forEach((note, index) => this.tone(note, .16, .038, 'triangle', this.effectsBus, start + index * .065));
  }

  playWin() {
    if (!this.context || !this.effectsEnabled) return;
    const start = this.context.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((note, index) => this.tone(note, .32, .052 - index * .006, index % 2 ? 'triangle' : 'sine', this.effectsBus, start + index * .09));
  }
}

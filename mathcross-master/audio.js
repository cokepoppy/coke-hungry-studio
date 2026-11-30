const melody = [392, 493.88, 587.33, 493.88, 440, 523.25, 659.25, 523.25, 392, 493.88, 587.33, 698.46];

export class MathCrossAudio {
  constructor() {
    this.context = null;
    this.master = null;
    this.musicBus = null;
    this.effectsBus = null;
    this.musicEnabled = true;
    this.effectsEnabled = true;
    this.unlocked = false;
    this.visible = document.visibilityState !== 'hidden';
    this.timer = null;
    this.noteIndex = 0;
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
      this.master.gain.value = .72;
      this.musicBus.gain.value = this.musicEnabled ? .14 : .0001;
      this.effectsBus.gain.value = this.effectsEnabled ? .58 : .0001;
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
    if (this.musicBus && this.context) this.musicBus.gain.setTargetAtTime(this.musicEnabled ? .14 : .0001, this.context.currentTime, .06);
    if (this.musicEnabled) this.startMusic();
    else this.stopMusic();
  }

  setEffectsEnabled(enabled) {
    this.effectsEnabled = Boolean(enabled);
    if (this.effectsBus && this.context) this.effectsBus.gain.setTargetAtTime(this.effectsEnabled ? .58 : .0001, this.context.currentTime, .05);
  }

  startMusic() {
    if (!this.unlocked || !this.musicEnabled || !this.visible || this.timer) return;
    this.timer = window.setInterval(() => this.musicNote(), 760);
    this.musicNote();
  }

  stopMusic() {
    if (this.timer) window.clearInterval(this.timer);
    this.timer = null;
  }

  tone(frequency, duration, volume, wave, bus, at, endFrequency) {
    if (!this.context || !bus) return;
    const oscillator = this.context.createOscillator();
    const envelope = this.context.createGain();
    const filter = this.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2600, at);
    oscillator.type = wave || 'sine';
    oscillator.frequency.setValueAtTime(Math.max(35, frequency), at);
    if (endFrequency && endFrequency !== frequency) oscillator.frequency.exponentialRampToValueAtTime(Math.max(35, endFrequency), at + duration);
    envelope.gain.setValueAtTime(.0001, at);
    envelope.gain.exponentialRampToValueAtTime(Math.max(.0002, volume), at + .012);
    envelope.gain.exponentialRampToValueAtTime(.0001, at + duration);
    oscillator.connect(filter);
    filter.connect(envelope);
    envelope.connect(bus);
    oscillator.start(at);
    oscillator.stop(at + duration + .03);
  }

  musicNote() {
    if (!this.context || !this.musicEnabled || this.context.state !== 'running') return;
    const note = melody[this.noteIndex % melody.length];
    const at = this.context.currentTime + .025;
    this.tone(note, .54, .012, 'sine', this.musicBus, at);
    if (this.noteIndex % 3 === 0) this.tone(note / 2, .86, .008, 'triangle', this.musicBus, at + .06);
    if (this.noteIndex % 4 === 2) this.tone(note * 1.5, .25, .0035, 'sine', this.musicBus, at + .18);
    this.noteIndex += 1;
  }

  playTap() {
    if (!this.context || !this.effectsEnabled) return;
    const at = this.context.currentTime;
    this.tone(520, .055, .035, 'sine', this.effectsBus, at, 650);
    this.tone(980, .028, .008, 'sine', this.effectsBus, at + .006, 820);
  }

  playPlace() {
    if (!this.context || !this.effectsEnabled) return;
    const at = this.context.currentTime;
    this.tone(310, .095, .052, 'triangle', this.effectsBus, at, 245);
    this.tone(740, .065, .018, 'sine', this.effectsBus, at + .008, 580);
  }

  playEquation() {
    if (!this.context || !this.effectsEnabled) return;
    const at = this.context.currentTime;
    [523.25, 659.25, 783.99].forEach((note, index) => {
      this.tone(note, .2, .043 - index * .006, index === 1 ? 'triangle' : 'sine', this.effectsBus, at + index * .065);
    });
  }

  playBlocked() {
    if (!this.context || !this.effectsEnabled) return;
    this.tone(205, .13, .04, 'triangle', this.effectsBus, this.context.currentTime, 145);
  }

  playUndo() {
    if (!this.context || !this.effectsEnabled) return;
    const at = this.context.currentTime;
    this.tone(510, .14, .04, 'triangle', this.effectsBus, at, 330);
    this.tone(265, .11, .023, 'sine', this.effectsBus, at + .06, 210);
  }

  playHint() {
    if (!this.context || !this.effectsEnabled) return;
    const at = this.context.currentTime;
    [440, 587.33, 783.99].forEach((note, index) => this.tone(note, .12, .035, 'sine', this.effectsBus, at + index * .075));
  }

  playWin() {
    if (!this.context || !this.effectsEnabled) return;
    const at = this.context.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((note, index) => {
      this.tone(note, .32, .053 - index * .0065, index % 2 ? 'triangle' : 'sine', this.effectsBus, at + index * .09);
    });
  }
}

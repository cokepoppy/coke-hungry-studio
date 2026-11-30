const melody = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 783.99, 523.25, 587.33, 698.46, 783.99, 659.25, 783.99, 987.77, 880];
const matchScale = [0, 4, 7, 12];

export class MahjongAudio {
  constructor() {
    this.context = null;
    this.master = null;
    this.musicBus = null;
    this.effectsBus = null;
    this.musicEnabled = true;
    this.effectsEnabled = true;
    this.unlocked = false;
    this.musicTimer = null;
    this.musicIndex = 0;
    this.visible = document.visibilityState !== 'hidden';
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
      this.musicBus.gain.value = this.musicEnabled ? .16 : .0001;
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
    if (this.musicBus && this.context) this.musicBus.gain.setTargetAtTime(this.musicEnabled ? .16 : .0001, this.context.currentTime, .08);
    if (this.musicEnabled) this.startMusic();
    else this.stopMusic();
  }

  setEffectsEnabled(enabled) {
    this.effectsEnabled = Boolean(enabled);
    if (this.effectsBus && this.context) this.effectsBus.gain.setTargetAtTime(this.effectsEnabled ? .62 : .0001, this.context.currentTime, .05);
  }

  startMusic() {
    if (!this.unlocked || !this.musicEnabled || !this.visible || this.musicTimer) return;
    this.musicTimer = window.setInterval(() => this.playMusicNote(), 820);
    this.playMusicNote();
  }

  stopMusic() {
    if (this.musicTimer) window.clearInterval(this.musicTimer);
    this.musicTimer = null;
  }

  tone(frequency, duration, volume, wave, bus, at, endFrequency = frequency) {
    if (!this.context || !bus) return;
    const oscillator = this.context.createOscillator();
    const envelope = this.context.createGain();
    oscillator.type = wave || 'sine';
    oscillator.frequency.setValueAtTime(Math.max(36, frequency), at);
    if (endFrequency !== frequency) oscillator.frequency.exponentialRampToValueAtTime(Math.max(36, endFrequency), at + duration);
    envelope.gain.setValueAtTime(.0001, at);
    envelope.gain.exponentialRampToValueAtTime(Math.max(.0002, volume), at + .012);
    envelope.gain.exponentialRampToValueAtTime(.0001, at + duration);
    oscillator.connect(envelope);
    envelope.connect(bus);
    oscillator.start(at);
    oscillator.stop(at + duration + .025);
  }

  playMusicNote() {
    if (!this.context || !this.musicEnabled || this.context.state !== 'running') return;
    const note = melody[this.musicIndex % melody.length];
    const at = this.context.currentTime + .025;
    this.tone(note, .64, .018, 'sine', this.musicBus, at);
    this.tone(note * 2, .42, .0045, 'sine', this.musicBus, at + .07);
    if (this.musicIndex % 4 === 0) this.tone(note / 2, .9, .008, 'triangle', this.musicBus, at);
    if (this.musicIndex % 8 === 7) this.tone(note * 1.25, .35, .0035, 'sine', this.musicBus, at + .18);
    this.musicIndex += 1;
  }

  playTap() {
    if (!this.context || !this.effectsEnabled) return;
    const at = this.context.currentTime;
    this.tone(740, .045, .035, 'triangle', this.effectsBus, at, 510);
    this.tone(1160, .035, .013, 'sine', this.effectsBus, at + .004, 820);
  }

  playBlocked() {
    if (!this.context || !this.effectsEnabled) return;
    const at = this.context.currentTime;
    this.tone(210, .105, .045, 'triangle', this.effectsBus, at, 155);
  }

  playMismatch() {
    if (!this.context || !this.effectsEnabled) return;
    const at = this.context.currentTime;
    this.tone(330, .09, .028, 'sine', this.effectsBus, at, 250);
    this.tone(247, .11, .02, 'triangle', this.effectsBus, at + .065, 220);
  }

  playMatch(combo = 1) {
    if (!this.context || !this.effectsEnabled) return;
    const at = this.context.currentTime;
    const root = 659.25 * Math.pow(1.018, Math.min(12, combo - 1));
    [0, 1, 2].forEach((step, index) => {
      const note = root * Math.pow(2, matchScale[step] / 12);
      this.tone(note, .19 + index * .035, .068 - index * .012, index === 1 ? 'triangle' : 'sine', this.effectsBus, at + index * .045);
      this.tone(note * 2.01, .075, .009, 'sine', this.effectsBus, at + index * .045);
    });
    if (combo >= 3) this.tone(root * 2, .28, .04, 'sine', this.effectsBus, at + .14);
  }

  playHint() {
    if (!this.context || !this.effectsEnabled) return;
    const at = this.context.currentTime;
    [587.33, 739.99, 880].forEach((note, index) => this.tone(note, .13 + index * .03, .04, 'sine', this.effectsBus, at + index * .075));
  }

  playShuffle() {
    if (!this.context || !this.effectsEnabled) return;
    const at = this.context.currentTime;
    [392, 493.88, 587.33, 783.99, 659.25].forEach((note, index) => this.tone(note, .12, .028, 'triangle', this.effectsBus, at + index * .046));
  }

  playVictory() {
    if (!this.context || !this.effectsEnabled) return;
    const at = this.context.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((note, index) => {
      this.tone(note, .34, .055 - index * .006, index % 2 ? 'triangle' : 'sine', this.effectsBus, at + index * .11);
    });
    this.tone(261.63, .72, .018, 'sine', this.effectsBus, at);
  }
}

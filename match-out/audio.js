const musicLine = [392, 493.88, 587.33, 659.25, 587.33, 523.25, 440, 523.25, 392, 493.88, 659.25, 587.33, 440, 523.25, 587.33, 493.88];
const matchLine = [0, 4, 7, 12];

export class MatchOutAudio {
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
      this.master.gain.value = .72;
      this.musicBus.gain.value = this.musicEnabled ? .13 : .0001;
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
    if (this.musicBus && this.context) this.musicBus.gain.setTargetAtTime(this.musicEnabled ? .13 : .0001, this.context.currentTime, .08);
    if (this.musicEnabled) this.startMusic();
    else this.stopMusic();
  }

  setEffectsEnabled(enabled) {
    this.effectsEnabled = Boolean(enabled);
    if (this.effectsBus && this.context) this.effectsBus.gain.setTargetAtTime(this.effectsEnabled ? .62 : .0001, this.context.currentTime, .05);
  }

  startMusic() {
    if (!this.unlocked || !this.musicEnabled || !this.visible || this.timer) return;
    this.timer = window.setInterval(() => this.musicNote(), 690);
    this.musicNote();
  }

  stopMusic() {
    if (this.timer) window.clearInterval(this.timer);
    this.timer = null;
  }

  tone(frequency, duration, volume, wave, bus, at, finishFrequency = frequency) {
    if (!this.context || !bus) return;
    const oscillator = this.context.createOscillator();
    const envelope = this.context.createGain();
    oscillator.type = wave || 'sine';
    oscillator.frequency.setValueAtTime(Math.max(35, frequency), at);
    if (finishFrequency !== frequency) oscillator.frequency.exponentialRampToValueAtTime(Math.max(35, finishFrequency), at + duration);
    envelope.gain.setValueAtTime(.0001, at);
    envelope.gain.exponentialRampToValueAtTime(Math.max(.0002, volume), at + .012);
    envelope.gain.exponentialRampToValueAtTime(.0001, at + duration);
    oscillator.connect(envelope);
    envelope.connect(bus);
    oscillator.start(at);
    oscillator.stop(at + duration + .025);
  }

  musicNote() {
    if (!this.context || !this.musicEnabled || this.context.state !== 'running') return;
    const note = musicLine[this.index % musicLine.length];
    const at = this.context.currentTime + .02;
    this.tone(note, .48, .014, 'sine', this.musicBus, at);
    this.tone(note * 2, .31, .004, 'sine', this.musicBus, at + .08);
    if (this.index % 4 === 0) this.tone(note / 2, .76, .007, 'triangle', this.musicBus, at);
    this.index += 1;
  }

  playPick() {
    if (!this.context || !this.effectsEnabled) return;
    const at = this.context.currentTime;
    this.tone(430, .07, .045, 'triangle', this.effectsBus, at, 650);
    this.tone(900, .045, .014, 'sine', this.effectsBus, at + .012, 720);
  }

  playBlocked() {
    if (!this.context || !this.effectsEnabled) return;
    const at = this.context.currentTime;
    this.tone(190, .1, .045, 'triangle', this.effectsBus, at, 130);
  }

  playTriple(combo = 1) {
    if (!this.context || !this.effectsEnabled) return;
    const at = this.context.currentTime;
    const root = 587.33 * Math.pow(1.025, Math.min(10, combo - 1));
    [0, 1, 2].forEach((step, index) => {
      const note = root * Math.pow(2, matchLine[step] / 12);
      this.tone(note, .19 + index * .035, .07 - index * .014, index === 1 ? 'triangle' : 'sine', this.effectsBus, at + index * .043);
      this.tone(note * 2.02, .07, .01, 'sine', this.effectsBus, at + index * .043);
    });
    if (combo >= 2) this.tone(root * 2, .27, .038, 'sine', this.effectsBus, at + .13);
  }

  playHint() {
    if (!this.context || !this.effectsEnabled) return;
    const at = this.context.currentTime;
    [659.25, 783.99, 987.77].forEach((note, index) => this.tone(note, .13, .04, 'sine', this.effectsBus, at + index * .075));
  }

  playGlove() {
    if (!this.context || !this.effectsEnabled) return;
    const at = this.context.currentTime;
    this.tone(440, .12, .045, 'triangle', this.effectsBus, at, 340);
    this.tone(659.25, .2, .04, 'sine', this.effectsBus, at + .08);
  }

  playShuffle() {
    if (!this.context || !this.effectsEnabled) return;
    const at = this.context.currentTime;
    [392, 493.88, 587.33, 698.46].forEach((note, index) => this.tone(note, .12, .03, 'triangle', this.effectsBus, at + index * .05));
  }

  playTime() {
    if (!this.context || !this.effectsEnabled) return;
    const at = this.context.currentTime;
    [523.25, 659.25, 783.99].forEach((note, index) => this.tone(note, .16, .035, 'sine', this.effectsBus, at + index * .08));
  }

  playWin() {
    if (!this.context || !this.effectsEnabled) return;
    const at = this.context.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((note, index) => this.tone(note, .34, .06 - index * .007, index % 2 ? 'triangle' : 'sine', this.effectsBus, at + index * .105));
  }

  playFail() {
    if (!this.context || !this.effectsEnabled) return;
    const at = this.context.currentTime;
    this.tone(392, .24, .045, 'triangle', this.effectsBus, at, 280);
    this.tone(220, .38, .035, 'sine', this.effectsBus, at + .15, 165);
  }
}

const tune = [392, 494, 587, 659, 587, 523, 440, 523, 392, 440, 523, 587, 659, 587, 494, 440];

export class SplashBusterAudio {
  constructor() {
    this.context = null;
    this.master = null;
    this.musicBus = null;
    this.fxBus = null;
    this.musicOn = true;
    this.fxOn = true;
    this.visible = document.visibilityState !== 'hidden';
    this.ready = false;
    this.timer = 0;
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
      this.fxBus = this.context.createGain();
      this.master.gain.value = .78;
      this.musicBus.gain.value = this.musicOn ? .085 : .0001;
      this.fxBus.gain.value = this.fxOn ? .7 : .0001;
      this.musicBus.connect(this.master);
      this.fxBus.connect(this.master);
      this.master.connect(this.context.destination);
    }
    if (this.context.state === 'suspended') this.context.resume().catch(() => {});
    this.ready = true;
    this.startMusic();
  }

  setMusic(enabled) {
    this.musicOn = Boolean(enabled);
    if (this.musicBus && this.context) this.musicBus.gain.setTargetAtTime(this.musicOn ? .085 : .0001, this.context.currentTime, .08);
    if (this.musicOn) this.startMusic(); else this.stopMusic();
  }

  setEffects(enabled) {
    this.fxOn = Boolean(enabled);
    if (this.fxBus && this.context) this.fxBus.gain.setTargetAtTime(this.fxOn ? .7 : .0001, this.context.currentTime, .06);
  }

  startMusic() {
    if (!this.ready || !this.visible || !this.musicOn || this.timer) return;
    this.timer = window.setInterval(() => this.musicNote(), 535);
    this.musicNote();
  }

  stopMusic() {
    if (this.timer) window.clearInterval(this.timer);
    this.timer = 0;
  }

  tone(hz, duration, level, type, bus, at, endHz = hz) {
    if (!this.context || !bus) return;
    const oscillator = this.context.createOscillator();
    const envelope = this.context.createGain();
    const filter = this.context.createBiquadFilter();
    oscillator.type = type || 'sine';
    oscillator.frequency.setValueAtTime(Math.max(35, hz), at);
    if (endHz !== hz) oscillator.frequency.exponentialRampToValueAtTime(Math.max(35, endHz), at + duration);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(4200, at);
    envelope.gain.setValueAtTime(.0001, at);
    envelope.gain.exponentialRampToValueAtTime(Math.max(.0002, level), at + .012);
    envelope.gain.exponentialRampToValueAtTime(.0001, at + duration);
    oscillator.connect(filter);
    filter.connect(envelope);
    envelope.connect(bus);
    oscillator.start(at);
    oscillator.stop(at + duration + .035);
  }

  noise(duration, level, bus, at, filterHz = 900) {
    if (!this.context || !bus) return;
    const frameCount = Math.max(1, Math.floor(this.context.sampleRate * duration));
    const buffer = this.context.createBuffer(1, frameCount, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let index = 0; index < frameCount; index += 1) data[index] = (Math.random() * 2 - 1) * (1 - index / frameCount);
    const source = this.context.createBufferSource();
    const filter = this.context.createBiquadFilter();
    const gain = this.context.createGain();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterHz, at);
    gain.gain.setValueAtTime(level, at);
    gain.gain.exponentialRampToValueAtTime(.0001, at + duration);
    source.buffer = buffer;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(bus);
    source.start(at);
  }

  musicNote() {
    if (!this.context || !this.musicOn || this.context.state !== 'running') return;
    const at = this.context.currentTime + .02;
    const note = tune[this.noteIndex % tune.length];
    this.tone(note, .37, .011, 'sine', this.musicBus, at);
    this.tone(note / 2, .54, .007, 'triangle', this.musicBus, at + .045);
    if (this.noteIndex % 4 === 3) this.tone(note * 1.5, .2, .003, 'sine', this.musicBus, at + .17);
    this.noteIndex += 1;
  }

  playAim() {
    if (!this.context || !this.fxOn) return;
    const at = this.context.currentTime;
    this.tone(500, .035, .012, 'sine', this.fxBus, at, 660);
  }

  playFire(power = .8) {
    if (!this.context || !this.fxOn) return;
    const at = this.context.currentTime;
    this.tone(180, .24, .085, 'triangle', this.fxBus, at, 75);
    this.noise(.18, .065, this.fxBus, at, 1400);
    this.tone(360 + power * 90, .09, .035, 'sine', this.fxBus, at + .025, 170);
  }

  playImpact(material = 'wood', strength = 1) {
    if (!this.context || !this.fxOn) return;
    const at = this.context.currentTime;
    if (material === 'glass' || material === 'ice') {
      this.noise(.24, .044 * strength, this.fxBus, at, 4800);
      this.tone(880, .18, .05, 'sine', this.fxBus, at + .015, 1250);
      this.tone(1250, .22, .025, 'sine', this.fxBus, at + .055, 910);
    } else if (material === 'stone') {
      this.tone(105, .22, .07 * strength, 'triangle', this.fxBus, at, 60);
      this.noise(.11, .035, this.fxBus, at, 480);
    } else {
      this.tone(135, .12, .075 * strength, 'triangle', this.fxBus, at, 78);
      this.noise(.13, .04, this.fxBus, at, 1150);
      this.tone(300, .09, .02, 'sine', this.fxBus, at + .03, 190);
    }
  }

  playExplosion() {
    if (!this.context || !this.fxOn) return;
    const at = this.context.currentTime;
    this.tone(90, .52, .15, 'sawtooth', this.fxBus, at, 36);
    this.noise(.46, .15, this.fxBus, at, 720);
    this.tone(190, .27, .07, 'triangle', this.fxBus, at + .07, 62);
    this.tone(520, .22, .025, 'sine', this.fxBus, at + .12, 145);
  }

  playClear(stars = 3) {
    if (!this.context || !this.fxOn) return;
    const at = this.context.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((note, index) => this.tone(note, .28, .05 - index * .008, index % 2 ? 'triangle' : 'sine', this.fxBus, at + index * .095));
    if (stars >= 3) this.tone(1568, .35, .02, 'sine', this.fxBus, at + .34);
  }

  playFail() {
    if (!this.context || !this.fxOn) return;
    const at = this.context.currentTime;
    this.tone(392, .25, .045, 'triangle', this.fxBus, at, 294);
    this.tone(246.94, .36, .04, 'sine', this.fxBus, at + .15, 185);
  }
}

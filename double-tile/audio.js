const melody = [392, 493.88, 587.33, 493.88, 349.23, 440, 523.25, 440, 392, 493.88, 659.25, 587.33, 440, 523.25, 587.33, 493.88];
const matchScale = [0, 2, 4, 7, 9];

export class GameAudio {
  constructor() {
    this.context = null;
    this.master = null;
    this.musicBus = null;
    this.effectsBus = null;
    this.voiceBus = null;
    this.musicEnabled = true;
    this.effectsEnabled = true;
    this.voiceEnabled = true;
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
      this.voiceBus = this.context.createGain();
      this.master.gain.value = .62;
      this.musicBus.gain.value = this.musicEnabled ? .16 : .0001;
      this.effectsBus.gain.value = this.effectsEnabled ? .62 : .0001;
      this.voiceBus.gain.value = this.voiceEnabled ? .44 : .0001;
      this.musicBus.connect(this.master);
      this.effectsBus.connect(this.master);
      this.voiceBus.connect(this.master);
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

  setVoiceEnabled(enabled) {
    this.voiceEnabled = Boolean(enabled);
    if (this.voiceBus && this.context) this.voiceBus.gain.setTargetAtTime(this.voiceEnabled ? .44 : .0001, this.context.currentTime, .05);
  }

  startMusic() {
    if (!this.unlocked || !this.musicEnabled || !this.visible || this.musicTimer) return;
    this.musicTimer = window.setInterval(() => this.playMusicNote(), 760);
    this.playMusicNote();
  }

  stopMusic() {
    if (this.musicTimer) window.clearInterval(this.musicTimer);
    this.musicTimer = null;
  }

  tone(frequency, duration, volume, wave, bus, at) {
    if (!this.context || !bus) return;
    const oscillator = this.context.createOscillator();
    const envelope = this.context.createGain();
    oscillator.type = wave || 'sine';
    oscillator.frequency.setValueAtTime(Math.max(35, frequency), at);
    envelope.gain.setValueAtTime(.0001, at);
    envelope.gain.exponentialRampToValueAtTime(Math.max(.0002, volume), at + .014);
    envelope.gain.exponentialRampToValueAtTime(.0001, at + duration);
    oscillator.connect(envelope);
    envelope.connect(bus);
    oscillator.start(at);
    oscillator.stop(at + duration + .02);
  }

  playMusicNote() {
    if (!this.context || !this.musicEnabled || this.context.state !== 'running') return;
    const note = melody[this.musicIndex % melody.length];
    const at = this.context.currentTime + .02;
    this.tone(note, .56, .017, 'sine', this.musicBus, at);
    if (this.musicIndex % 4 === 0) this.tone(note / 2, .72, .008, 'triangle', this.musicBus, at);
    if (this.musicIndex % 4 === 2) this.tone(note * 1.5, .34, .005, 'sine', this.musicBus, at + .09);
    this.musicIndex += 1;
  }

  playTap() {
    if (!this.context || !this.effectsEnabled) return;
    const at = this.context.currentTime;
    this.tone(360, .065, .055, 'triangle', this.effectsBus, at);
    this.tone(520, .045, .02, 'sine', this.effectsBus, at + .01);
  }

  playInvalid() {
    if (!this.context || !this.effectsEnabled) return;
    const at = this.context.currentTime;
    this.tone(205, .1, .06, 'triangle', this.effectsBus, at);
    this.tone(165, .095, .035, 'sine', this.effectsBus, at + .035);
  }

  playMatch(combo) {
    if (!this.context || !this.effectsEnabled) return;
    const at = this.context.currentTime;
    const root = 587.33 * Math.pow(1.025, Math.min(10, combo - 1));
    [0, 2, 4].forEach((step, index) => {
      const note = root * Math.pow(2, matchScale[step] / 12);
      this.tone(note, .2 + index * .035, .075 - index * .012, index === 1 ? 'triangle' : 'sine', this.effectsBus, at + index * .052);
    });
    if (combo >= 3) this.tone(root * 2, .3, .055, 'sine', this.effectsBus, at + .13);
  }

  playComboVoice() {
    if (!this.context || !this.voiceEnabled || this.context.state !== 'running') return;
    const at = this.context.currentTime + .008;
    const carrier = this.context.createOscillator();
    const envelope = this.context.createGain();
    const formants = [
      { frequency: 690, gain: .66, q: 3.2 },
      { frequency: 1180, gain: .34, q: 4.1 },
      { frequency: 2480, gain: .12, q: 5.2 }
    ];
    carrier.type = 'sawtooth';
    carrier.frequency.setValueAtTime(610, at);
    carrier.frequency.exponentialRampToValueAtTime(790, at + .12);
    carrier.frequency.exponentialRampToValueAtTime(520, at + .34);
    envelope.gain.setValueAtTime(.0001, at);
    envelope.gain.exponentialRampToValueAtTime(.046, at + .035);
    envelope.gain.setValueAtTime(.032, at + .14);
    envelope.gain.exponentialRampToValueAtTime(.0001, at + .37);
    envelope.connect(this.voiceBus);
    for (const formant of formants) {
      const filter = this.context.createBiquadFilter();
      const bandGain = this.context.createGain();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(formant.frequency, at);
      filter.Q.value = formant.q;
      bandGain.gain.value = formant.gain;
      carrier.connect(filter);
      filter.connect(bandGain);
      bandGain.connect(envelope);
    }
    carrier.start(at);
    carrier.stop(at + .39);
  }

  playHint() {
    if (!this.context || !this.effectsEnabled) return;
    const at = this.context.currentTime;
    this.tone(659.25, .13, .05, 'sine', this.effectsBus, at);
    this.tone(783.99, .2, .045, 'triangle', this.effectsBus, at + .11);
  }

  playShuffle() {
    if (!this.context || !this.effectsEnabled) return;
    const at = this.context.currentTime;
    [440, 523.25, 659.25, 783.99].forEach((note, index) => this.tone(note, .11, .032, 'sine', this.effectsBus, at + index * .04));
  }

  playVictory() {
    if (!this.context || !this.effectsEnabled) return;
    const at = this.context.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((note, index) => this.tone(note, .38, .07 - index * .008, index % 2 ? 'triangle' : 'sine', this.effectsBus, at + index * .11));
  }
}

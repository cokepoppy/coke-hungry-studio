const ambientNotes = [440, 523.25, 659.25, 587.33, 493.88, 587.33, 698.46, 659.25, 392, 493.88, 587.33, 523.25];

export class GameAudio {
  constructor() {
    this.context = null;
    this.master = null;
    this.musicBus = null;
    this.effectsBus = null;
    this.musicEnabled = true;
    this.effectsEnabled = true;
    this.unlocked = false;
    this.timer = null;
    this.noteIndex = 0;
    this.visible = document.visibilityState !== 'hidden';
    document.addEventListener('visibilitychange', () => {
      this.visible = document.visibilityState !== 'hidden';
      if (this.visible) this.startMusic();
      else this.stopMusic();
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
      this.master.gain.value = .58;
      this.musicBus.gain.value = this.musicEnabled ? .13 : .0001;
      this.effectsBus.gain.value = this.effectsEnabled ? .64 : .0001;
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
    if (this.effectsBus && this.context) this.effectsBus.gain.setTargetAtTime(this.effectsEnabled ? .64 : .0001, this.context.currentTime, .05);
    if (!this.effectsEnabled && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  }

  startMusic() {
    if (!this.unlocked || !this.musicEnabled || !this.visible || this.timer) return;
    this.timer = window.setInterval(() => this.playMusicNote(), 910);
    this.playMusicNote();
  }

  stopMusic() {
    if (this.timer) window.clearInterval(this.timer);
    this.timer = null;
  }

  tone(frequency, duration, volume, wave, bus, at) {
    if (!this.context || !bus) return null;
    const oscillator = this.context.createOscillator();
    const envelope = this.context.createGain();
    oscillator.type = wave || 'sine';
    oscillator.frequency.setValueAtTime(Math.max(35, frequency), at);
    envelope.gain.setValueAtTime(.0001, at);
    envelope.gain.exponentialRampToValueAtTime(Math.max(.0002, volume), at + .012);
    envelope.gain.exponentialRampToValueAtTime(.0001, at + duration);
    oscillator.connect(envelope);
    envelope.connect(bus);
    oscillator.start(at);
    oscillator.stop(at + duration + .025);
    return oscillator;
  }

  playMusicNote() {
    if (!this.context || !this.musicEnabled || this.context.state !== 'running') return;
    const note = ambientNotes[this.noteIndex % ambientNotes.length];
    const at = this.context.currentTime + .02;
    this.tone(note, .7, .014, 'sine', this.musicBus, at);
    if (this.noteIndex % 3 === 0) this.tone(note / 2, .82, .006, 'triangle', this.musicBus, at);
    if (this.noteIndex % 4 === 2) this.tone(note * 1.5, .28, .004, 'sine', this.musicBus, at + .12);
    this.noteIndex += 1;
  }

  playTap() {
    if (!this.context || !this.effectsEnabled) return;
    const at = this.context.currentTime;
    this.tone(520, .045, .035, 'sine', this.effectsBus, at);
    this.tone(340, .07, .035, 'triangle', this.effectsBus, at + .014);
  }

  playBlocked() {
    if (!this.context || !this.effectsEnabled) return;
    const at = this.context.currentTime;
    this.tone(235, .11, .07, 'triangle', this.effectsBus, at);
    this.tone(175, .1, .04, 'sine', this.effectsBus, at + .035);
  }

  playExit(combo) {
    if (!this.context || !this.effectsEnabled) return;
    const at = this.context.currentTime;
    const root = 587.33 * Math.pow(1.035, Math.min(10, combo - 1));
    [1, 1.25, 1.5].forEach((ratio, index) => {
      this.tone(root * ratio, .17 + index * .035, .064 - index * .012, index === 1 ? 'triangle' : 'sine', this.effectsBus, at + index * .045);
    });
    const glide = this.context.createOscillator();
    const gain = this.context.createGain();
    glide.type = 'sine';
    glide.frequency.setValueAtTime(root * 1.8, at);
    glide.frequency.exponentialRampToValueAtTime(root * .8, at + .2);
    gain.gain.setValueAtTime(.0001, at);
    gain.gain.exponentialRampToValueAtTime(.027, at + .02);
    gain.gain.exponentialRampToValueAtTime(.0001, at + .22);
    glide.connect(gain);
    gain.connect(this.effectsBus);
    glide.start(at);
    glide.stop(at + .24);
    this.speakPraise();
  }

  speakPraise() {
    if (!this.effectsEnabled || !window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== 'function') return;
    try {
      const cue = new window.SpeechSynthesisUtterance('Excellent');
      cue.lang = 'en-US';
      cue.rate = 1.18;
      cue.pitch = 1;
      cue.volume = .76;
      window.speechSynthesis.speak(cue);
    } catch (error) {}
  }

  playHint() {
    if (!this.context || !this.effectsEnabled) return;
    const at = this.context.currentTime;
    this.tone(659.25, .14, .045, 'sine', this.effectsBus, at);
    this.tone(880, .2, .04, 'triangle', this.effectsBus, at + .12);
  }

  playVictory() {
    if (!this.context || !this.effectsEnabled) return;
    const at = this.context.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((note, index) => this.tone(note, .34, .075 - index * .009, index % 2 ? 'triangle' : 'sine', this.effectsBus, at + index * .095));
  }
}

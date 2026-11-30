(() => {
  'use strict';

  const progression = [659.25, 783.99, 987.77, 783.99, 587.33, 698.46, 880, 1046.5];

  class SudokuAudio {
    constructor() {
      this.context = null;
      this.master = null;
      this.musicBus = null;
      this.effectsBus = null;
      this.musicEnabled = true;
      this.effectsEnabled = true;
      this.unlocked = false;
      this.visible = document.visibilityState !== 'hidden';
      this.timer = 0;
      this.noteIndex = 0;
      document.addEventListener('visibilitychange', () => {
        this.visible = document.visibilityState !== 'hidden';
        if (this.visible) this.startMusic(); else this.stopMusic();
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
        this.musicBus.gain.value = this.musicEnabled ? .18 : .0001;
        this.effectsBus.gain.value = this.effectsEnabled ? .55 : .0001;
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
      if (this.context && this.musicBus) this.musicBus.gain.setTargetAtTime(this.musicEnabled ? .18 : .0001, this.context.currentTime, .08);
      if (this.musicEnabled) this.startMusic(); else this.stopMusic();
    }

    setEffectsEnabled(enabled) {
      this.effectsEnabled = Boolean(enabled);
      if (this.context && this.effectsBus) this.effectsBus.gain.setTargetAtTime(this.effectsEnabled ? .55 : .0001, this.context.currentTime, .05);
    }

    startMusic() {
      if (!this.unlocked || !this.musicEnabled || !this.visible || this.timer) return;
      this.musicNote();
      this.timer = window.setInterval(() => this.musicNote(), 4200);
    }

    stopMusic() {
      if (this.timer) window.clearInterval(this.timer);
      this.timer = 0;
    }

    tone(frequency, duration, volume, wave, bus, at, endFrequency, attack = .035) {
      if (!this.context || !bus) return;
      const oscillator = this.context.createOscillator();
      const envelope = this.context.createGain();
      const filter = this.context.createBiquadFilter();
      filter.type = 'lowpass'; filter.frequency.setValueAtTime(2300, at);
      oscillator.type = wave || 'sine';
      oscillator.frequency.setValueAtTime(Math.max(35, frequency), at);
      if (endFrequency && endFrequency !== frequency) oscillator.frequency.exponentialRampToValueAtTime(Math.max(35, endFrequency), at + duration);
      envelope.gain.setValueAtTime(.0001, at);
      envelope.gain.exponentialRampToValueAtTime(Math.max(.0002, volume), at + attack);
      envelope.gain.exponentialRampToValueAtTime(.0001, at + duration);
      oscillator.connect(filter); filter.connect(envelope); envelope.connect(bus);
      oscillator.start(at); oscillator.stop(at + duration + .04);
    }

    musicNote() {
      if (!this.context || this.context.state !== 'running' || !this.musicEnabled || !this.visible) return;
      const root = progression[this.noteIndex % progression.length];
      const at = this.context.currentTime + .04;
      this.tone(root, 2.5, .023, 'sine', this.musicBus, at, root * .997, .35);
      this.tone(root / 2, 3.1, .012, 'triangle', this.musicBus, at + .08, root / 2, .5);
      this.tone(root * 1.5, 1.45, .006, 'sine', this.musicBus, at + .28, root * 1.5, .22);
      this.noteIndex += 1;
    }

    effect(notes, duration = .13) {
      if (!this.context || !this.effectsEnabled || this.context.state !== 'running') return;
      const at = this.context.currentTime + .006;
      notes.forEach((note, index) => this.tone(note.frequency, note.duration || duration, note.volume || .04, note.wave || 'sine', this.effectsBus, at + (note.delay || index * .045), note.end, note.attack || .009));
    }

    playTap() { this.effect([{ frequency: 650, end: 750, volume: .018 }, { frequency: 920, delay: .018, duration: .045, volume: .009 }], .055); }
    playSelect() { this.effect([{ frequency: 510, end: 620, volume: .022 }], .07); }
    playNote() { this.effect([{ frequency: 760, end: 980, volume: .024 }, { frequency: 1120, delay: .04, duration: .07, volume: .011 }], .075); }
    playCorrect() { this.effect([{ frequency: 520, end: 620, volume: .035 }, { frequency: 760, delay: .045, duration: .11, volume: .03, end: 860 }], .1); }
    playGroup() { this.effect([{ frequency: 659.25, volume: .027 }, { frequency: 783.99, delay: .045, volume: .024 }, { frequency: 987.77, delay: .09, volume: .021 }], .12); }
    playBlocked() { this.effect([{ frequency: 235, end: 180, volume: .038, wave: 'triangle' }], .12); }
    playError() { this.effect([{ frequency: 340, end: 270, volume: .037, wave: 'triangle' }, { frequency: 225, delay: .085, duration: .12, volume: .023, wave: 'sine', end: 180 }], .13); }
    playErase() { this.effect([{ frequency: 450, end: 330, volume: .027, wave: 'triangle' }], .1); }
    playUndo() { this.effect([{ frequency: 630, end: 510, volume: .027 }, { frequency: 420, delay: .05, duration: .1, volume: .019, end: 360 }], .1); }
    playHint() { this.effect([{ frequency: 523.25, volume: .031 }, { frequency: 659.25, delay: .06, volume: .028 }, { frequency: 783.99, delay: .12, volume: .023 }], .14); }

    playWin() {
      if (!this.context || !this.effectsEnabled || this.context.state !== 'running') return;
      const notes = [523.25, 659.25, 783.99, 987.77, 1174.66];
      const at = this.context.currentTime + .05;
      notes.forEach((frequency, index) => this.tone(frequency, .34, .045 - index * .0045, index % 2 ? 'triangle' : 'sine', this.effectsBus, at + index * .085, frequency * 1.01, .018));
      this.tone(1567.98, .95, .012, 'sine', this.effectsBus, at + .42, 1560, .17);
    }
  }

  window.sudokuAudio = new SudokuAudio();
})();

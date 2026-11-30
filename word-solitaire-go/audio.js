export class WordSolitaireAudio {
  constructor() {
    this.context = null;
    this.sfxBus = null;
    this.musicBus = null;
    this.effectsEnabled = true;
    this.musicEnabled = true;
    this.musicTimer = 0;
    this.step = 0;
  }

  unlock() {
    if (!this.context) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      this.context = new AudioContextClass();
      this.sfxBus = this.context.createGain();
      this.musicBus = this.context.createGain();
      this.sfxBus.gain.value = this.effectsEnabled ? .72 : .0001;
      this.musicBus.gain.value = this.musicEnabled ? .42 : .0001;
      this.sfxBus.connect(this.context.destination);
      this.musicBus.connect(this.context.destination);
    }
    this.context.resume().then(() => {
      if (this.musicEnabled && !this.musicTimer) this.beginMusicLoop();
    }).catch(() => {});
  }

  tone(frequency, duration, { type = 'sine', volume = .1, delay = 0, release = .18, channel = 'sfx', detune = 0, attack = .009 } = {}) {
    if (!this.context) return;
    const start = this.context.currentTime + delay;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    oscillator.detune.setValueAtTime(detune, start);
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + attack);
    gain.gain.exponentialRampToValueAtTime(.0001, start + duration + release);
    oscillator.connect(gain);
    gain.connect(channel === 'music' ? this.musicBus : this.sfxBus);
    oscillator.start(start);
    oscillator.stop(start + duration + release + .025);
  }

  play(name) {
    if (!this.effectsEnabled) return;
    this.unlock();
    const cues = {
      select: [[570, .035, { type: 'triangle', volume: .055, release: .09 }]],
      flip: [[440, .065, { type: 'triangle', volume: .07, release: .1 }], [660, .035, { type: 'sine', volume: .025, delay: .02, release: .09 }]],
      place: [[587.33, .08, { type: 'sine', volume: .09, release: .16 }], [783.99, .055, { type: 'triangle', volume: .04, delay: .035, release: .2 }]],
      group: [[523.25, .14, { type: 'sine', volume: .1, release: .2 }], [659.25, .16, { type: 'sine', volume: .095, delay: .07, release: .24 }], [783.99, .18, { type: 'triangle', volume: .08, delay: .14, release: .3 }], [1046.5, .2, { type: 'sine', volume: .055, delay: .21, release: .38 }]],
      error: [[220, .1, { type: 'triangle', volume: .085, release: .2 }], [174.61, .12, { type: 'sine', volume: .06, delay: .07, release: .22 }]],
      win: [[523.25, .16, { type: 'triangle', volume: .09, release: .26 }], [659.25, .18, { type: 'sine', volume: .085, delay: .1, release: .29 }], [783.99, .22, { type: 'sine', volume: .085, delay: .2, release: .36 }], [1046.5, .28, { type: 'triangle', volume: .07, delay: .31, release: .48 }]]
    };
    for (const [frequency, duration, options] of cues[name] || []) this.tone(frequency, duration, options);
  }

  beginMusicLoop() {
    if (!this.context || !this.musicEnabled || this.musicTimer) return;
    const notes = [293.66, 349.23, 392, 440, 392, 349.23, 329.63, 392, 493.88, 440, 392, 349.23];
    const tick = () => {
      if (!this.context || !this.musicEnabled || this.context.state !== 'running') return;
      const frequency = notes[this.step % notes.length];
      this.tone(frequency, .18, { type: 'sine', volume: .06, attack: .04, release: .58, channel: 'music' });
      if (this.step % 3 === 0) this.tone(frequency / 2, .3, { type: 'triangle', volume: .025, attack: .075, release: .7, channel: 'music' });
      if (this.step % 6 === 0) this.tone(frequency * 1.5, .1, { type: 'sine', volume: .016, delay: .12, release: .6, channel: 'music' });
      this.step += 1;
    };
    tick();
    this.musicTimer = window.setInterval(tick, 740);
  }

  startMusic() {
    if (!this.musicEnabled) return;
    this.unlock();
    this.beginMusicLoop();
  }

  stopMusic() {
    clearInterval(this.musicTimer);
    this.musicTimer = 0;
  }

  setEffectsEnabled(enabled) {
    this.effectsEnabled = enabled;
    if (this.sfxBus && this.context) this.sfxBus.gain.setTargetAtTime(enabled ? .72 : .0001, this.context.currentTime, .04);
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = enabled;
    if (this.musicBus && this.context) this.musicBus.gain.setTargetAtTime(enabled ? .42 : .0001, this.context.currentTime, .08);
    if (!enabled) this.stopMusic();
    else if (this.context) this.beginMusicLoop();
  }

  suspend() {
    if (this.context?.state === 'running') this.context.suspend().catch(() => {});
  }
}

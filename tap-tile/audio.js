export class TapTileAudio {
  constructor() {
    this.context = null;
    this.musicEnabled = true;
    this.effectsEnabled = true;
    this.musicTimer = 0;
    this.musicStep = 0;
    this.ready = false;
    this.master = null;
  }

  unlock() {
    if (!this.context) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      this.context = new AudioContextClass();
      this.master = this.context.createGain();
      this.master.gain.value = 0.72;
      this.master.connect(this.context.destination);
    }
    this.context.resume().then(() => { this.ready = true; }).catch(() => {});
  }

  tone(frequency, duration, { type = 'sine', volume = .12, attack = .012, release = .18, delay = 0, detune = 0 } = {}) {
    if (!this.context || !this.effectsEnabled && !this.musicEnabled) return;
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
    gain.connect(this.master);
    oscillator.start(start);
    oscillator.stop(start + duration + release + .025);
  }

  play(name) {
    if (!this.effectsEnabled) return;
    this.unlock();
    const cues = {
      tap: [[690, .045, { type: 'sine', volume: .085, release: .07 }], [930, .025, { type: 'triangle', volume: .035, delay: .018, release: .06 }]],
      match: [[523, .08, { type: 'sine', volume: .13, release: .18 }], [659, .1, { type: 'sine', volume: .11, delay: .055, release: .2 }], [784, .14, { type: 'triangle', volume: .1, delay: .11, release: .26 }], [1047, .12, { type: 'sine', volume: .055, delay: .17, release: .32 }]],
      tool: [[740, .05, { type: 'triangle', volume: .07, release: .12 }], [988, .06, { type: 'sine', volume: .05, delay: .045, release: .13 }]],
      shuffle: [[494, .08, { type: 'triangle', volume: .06, release: .1 }], [659, .09, { type: 'triangle', volume: .07, delay: .08, release: .12 }], [880, .1, { type: 'sine', volume: .065, delay: .16, release: .15 }]],
      error: [[245, .12, { type: 'triangle', volume: .11, release: .24 }], [196, .16, { type: 'sine', volume: .09, delay: .08, release: .25 }]],
      win: [[523, .13, { type: 'sine', volume: .12, release: .24 }], [659, .13, { type: 'sine', volume: .11, delay: .1, release: .25 }], [784, .16, { type: 'sine', volume: .12, delay: .2, release: .28 }], [1047, .25, { type: 'triangle', volume: .11, delay: .31, release: .46 }]]
    };
    for (const [frequency, duration, options] of cues[name] || []) this.tone(frequency, duration, options);
  }

  startMusic() {
    if (!this.musicEnabled || !this.context) return;
    this.unlock();
    if (this.musicTimer) return;
    const melody = [523.25, 659.25, 783.99, 659.25, 587.33, 783.99, 880, 783.99, 523.25, 659.25, 698.46, 587.33, 493.88, 587.33, 659.25, 783.99];
    const bass = [130.81, 130.81, 174.61, 174.61, 146.83, 146.83, 196, 196];
    const tick = () => {
      if (!this.musicEnabled || !this.context || this.context.state !== 'running') return;
      const note = melody[this.musicStep % melody.length];
      this.tone(note, .18, { type: 'sine', volume: .028, attack: .045, release: .55 });
      if (this.musicStep % 2 === 0) this.tone(bass[Math.floor(this.musicStep / 2) % bass.length], .42, { type: 'triangle', volume: .019, attack: .09, release: .66 });
      if (this.musicStep % 8 === 0) this.tone(note * 1.5, .11, { type: 'sine', volume: .012, attack: .035, release: .65, delay: .13 });
      this.musicStep += 1;
    };
    tick();
    this.musicTimer = window.setInterval(tick, 440);
  }

  stopMusic() {
    window.clearInterval(this.musicTimer);
    this.musicTimer = 0;
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = enabled;
    if (!enabled) this.stopMusic();
  }

  setEffectsEnabled(enabled) { this.effectsEnabled = enabled; }

  suspend() {
    if (this.context?.state === 'running') this.context.suspend().catch(() => {});
  }
}

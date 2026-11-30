(() => {
  const KEY = 'zoodoku-audio-v1';
  let prefs = { music: true, sfx: true };
  try { prefs = { ...prefs, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* use defaults */ }
  let context = null;
  let musicTimer = 0;
  let musicStep = 0;
  let unlocked = false;
  const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46, 493.88, 659.25, 783.99, 659.25];

  function save() { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* private browsing */ } }
  function ensureContext() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    if (!context) context = new AudioContext();
    if (context.state === 'suspended') context.resume().catch(() => {});
    return context;
  }
  function tone(frequency, duration = .15, volume = .045, type = 'sine', delay = 0) {
    const ctx = ensureContext();
    if (!ctx) return;
    const start = ctx.currentTime + delay;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(.0002, volume), start + .018);
    gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + .02);
  }
  function musicTick() {
    if (!prefs.music) return;
    const note = notes[musicStep % notes.length];
    tone(note, .38, .018, 'sine');
    if (musicStep % 4 === 0) tone(note / 2, .58, .011, 'triangle', .04);
    musicStep++;
  }
  function syncMusic() {
    if (prefs.music && unlocked && !document.hidden && !musicTimer) {
      ensureContext();
      musicTick();
      musicTimer = window.setInterval(musicTick, 610);
    } else if (!prefs.music && musicTimer) {
      clearInterval(musicTimer);
      musicTimer = 0;
    }
  }
  const patterns = {
    tap: () => tone(620, .055, .025, 'triangle'),
    mark: () => { tone(455, .07, .033, 'triangle'); tone(610, .08, .024, 'sine', .035); },
    place: () => { tone(523.25, .11, .04, 'sine'); tone(659.25, .14, .037, 'sine', .075); tone(783.99, .18, .034, 'triangle', .15); },
    error: () => { tone(225, .19, .052, 'triangle'); tone(174, .2, .04, 'sawtooth', .11); },
    hint: () => { tone(698.46, .13, .034, 'sine'); tone(880, .17, .03, 'sine', .09); },
    win: () => [523.25, 659.25, 783.99, 1046.5].forEach((note, i) => tone(note, .5, .035, 'sine', i * .13)),
  };

  window.ZooAudio = {
    get prefs() { return { ...prefs }; },
    async unlock() {
      unlocked = true;
      const ctx = ensureContext();
      if (ctx?.state === 'suspended') await ctx.resume().catch(() => {});
      syncMusic();
    },
    set(name, value) {
      if (!(name in prefs)) return;
      prefs[name] = Boolean(value);
      save();
      unlocked = true;
      if (prefs[name]) ensureContext();
      syncMusic();
    },
    play(name) {
      if (!prefs.sfx || !patterns[name]) return;
      ensureContext();
      patterns[name]();
    },
  };
  document.addEventListener('visibilitychange', syncMusic);
})();

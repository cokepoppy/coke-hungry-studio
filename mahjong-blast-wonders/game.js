import { MahjongAudio } from './audio.js';

const STORAGE_KEY = 'coke-hungry-mahjong-blast-wonders-v1';
const TILE_FACES = [
  ...Array.from({ length: 9 }, (_, index) => ({ id: `dot-${index + 1}`, category: 'dots', rank: index + 1, label: `${index + 1} Dots` })),
  ...Array.from({ length: 9 }, (_, index) => ({ id: `bamboo-${index + 1}`, category: 'bamboo', rank: index + 1, label: `${index + 1} Bamboo` })),
  ...Array.from({ length: 9 }, (_, index) => ({ id: `wan-${index + 1}`, category: 'character', rank: index + 1, label: `${index + 1} Characters` })),
  { id: 'east', category: 'honor', glyph: '東', label: 'East Wind', color: 'blue' },
  { id: 'south', category: 'honor', glyph: '南', label: 'South Wind', color: 'blue' },
  { id: 'west', category: 'honor', glyph: '西', label: 'West Wind', color: 'blue' },
  { id: 'north', category: 'honor', glyph: '北', label: 'North Wind', color: 'blue' },
  { id: 'red-dragon', category: 'honor', glyph: '中', label: 'Red Dragon', color: 'red' },
  { id: 'green-dragon', category: 'honor', glyph: '發', label: 'Green Dragon', color: 'green' },
  { id: 'white-dragon', category: 'honor', glyph: '白', label: 'White Dragon', color: 'blue' },
  { id: 'spring', category: 'flower', glyph: '春', label: 'Spring Flower' },
  { id: 'summer', category: 'flower', glyph: '夏', label: 'Summer Flower' },
  { id: 'autumn', category: 'flower', glyph: '秋', label: 'Autumn Flower' },
  { id: 'winter', category: 'flower', glyph: '冬', label: 'Winter Flower' }
];
const CHINESE_NUMERALS = ['一', '二', '三', '四', '五', '六', '七', '八', '九'];
const DOT_POSITIONS = {
  1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8], 7: [0, 2, 3, 4, 5, 6, 8], 8: [0, 1, 2, 3, 5, 6, 7, 8], 9: [0, 1, 2, 3, 4, 5, 6, 7, 8]
};

const ui = {
  home: document.getElementById('homeScreen'), game: document.getElementById('gameScreen'),
  homeLevel: document.getElementById('homeLevelLabel'), coinCount: document.getElementById('coinCount'),
  homeSettings: document.getElementById('homeSettingsButton'), play: document.getElementById('playButton'), daily: document.getElementById('dailyButton'),
  back: document.getElementById('backButton'), settingsButton: document.getElementById('settingsButton'),
  level: document.getElementById('levelValue'), score: document.getElementById('scoreValue'), matches: document.getElementById('matchesValue'),
  stage: document.getElementById('boardStage'), board: document.getElementById('board'), combo: document.getElementById('comboBanner'), scorePopLayer: document.getElementById('scorePopLayer'),
  tutorial: document.getElementById('instructionBar'), tutorialText: document.getElementById('instructionText'), skipTutorial: document.getElementById('skipInstruction'), tutorialDemo: document.getElementById('tutorialDemo'), powerups: document.querySelector('.powerups'),
  shuffle: document.getElementById('shuffleButton'), hint: document.getElementById('hintButton'), shuffleCount: document.getElementById('shuffleCount'), hintCount: document.getElementById('hintCount'),
  toast: document.getElementById('toast'), modalLayer: document.getElementById('modalLayer'), settings: document.getElementById('settingsModal'), help: document.getElementById('helpModal'), stuck: document.getElementById('stuckModal'), result: document.getElementById('resultModal'),
  musicToggle: document.getElementById('musicToggle'), soundToggle: document.getElementById('soundToggle'), highlightToggle: document.getElementById('highlightToggle'),
  quickMusic: document.getElementById('quickMusicToggle'), quickSound: document.getElementById('quickSoundToggle'), vibrationTile: document.getElementById('vibrationTile'), restart: document.getElementById('restartButton'), howTo: document.getElementById('howToButton'),
  stuckShuffle: document.getElementById('stuckShuffleButton'), stuckRestart: document.getElementById('stuckRestartButton'),
  resultTitle: document.getElementById('resultTitle'), resultKicker: document.getElementById('resultKicker'), resultScore: document.getElementById('resultScore'), resultProgress: document.getElementById('resultProgress'), resultPrimary: document.getElementById('resultPrimary'), resultSecondary: document.getElementById('resultSecondary')
};

const audio = new MahjongAudio();
const state = {
  level: 1, score: 0, best: 0, coins: 0, matches: 0, combo: 0, lastMatchAt: 0,
  tiles: [], selected: null, matching: [], locked: false, hints: 3, shuffles: 3,
  music: true, sound: true, vibration: true, highlightFree: false, daily: false, dailyDate: '',
  tutorialDone: false, hintPair: [], hintTimer: 0, toastTimer: 0, tileWidth: 0, shape: null
};

function levelShape(level) {
  if (level <= 1) return { rows: 4, cols: 4, layers: [{ rows: 4, cols: 4 }, { rows: 1, cols: 2 }], starterBoard: true };
  if (level === 2) return {
    rows: 9, cols: 5, stacked: true, referenceStack: true,
    layers: [{ rows: 9, cols: 5, rowOffset: 0 }, { rows: 7, cols: 5, rowOffset: 1 }, { rows: 4, cols: 4, rowOffset: 2 }]
  };
  if (level === 3) return { rows: 4, cols: 8, layers: [{ rows: 4, cols: 8 }, { rows: 2, cols: 6 }, { rows: 1, cols: 2 }] };
  return { rows: 6, cols: 8, layers: [{ rows: 6, cols: 8 }, { rows: 4, cols: 6 }, { rows: 2, cols: 2 }] };
}

function dailyShape(dayKey) {
  const [year, month, day] = dayKey.split('-').map(Number);
  const dayNumber = Math.floor(Date.UTC(year, month - 1, day) / 86400000);
  const variants = [
    { rows: 12, cols: 8, stacked: true, layers: [{ rows: 9, cols: 8, rowOffset: 3 }, { rows: 3, cols: 6, rowOffset: 0 }, { rows: 1, cols: 6, rowOffset: 0 }] },
    { rows: 11, cols: 8, stacked: true, layers: [{ rows: 8, cols: 8, rowOffset: 3 }, { rows: 4, cols: 4, rowOffset: 1 }, { rows: 1, cols: 2, rowOffset: 1 }] },
    { rows: 10, cols: 8, stacked: true, layers: [{ rows: 8, cols: 8, rowOffset: 2 }, { rows: 4, cols: 6, rowOffset: 0 }, { rows: 1, cols: 4, rowOffset: 0 }] }
  ];
  return variants[((dayNumber % variants.length) + variants.length) % variants.length];
}

function shuffle(items, random = Math.random) {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

function seededRandom(seedText) {
  let seed = 2166136261;
  for (const character of seedText) seed = Math.imul(seed ^ character.charCodeAt(0), 16777619);
  return () => {
    seed += 0x6D2B79F5;
    let value = seed;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function planClearablePairs(tiles, random) {
  for (let attempt = 0; attempt < 32; attempt += 1) {
    const remaining = new Set(tiles.map((tile) => tile.id));
    const pairs = [];
    let complete = true;
    while (remaining.size) {
      const free = tiles.filter((tile) => {
        if (!remaining.has(tile.id)) return false;
        const covered = tiles.some((other) => remaining.has(other.id) && other.layer > tile.layer && other.row === tile.row && other.col === tile.col);
        if (covered) return false;
        const left = tiles.some((other) => remaining.has(other.id) && other.layer === tile.layer && other.row === tile.row && other.col === tile.col - 1);
        const right = tiles.some((other) => remaining.has(other.id) && other.layer === tile.layer && other.row === tile.row && other.col === tile.col + 1);
        return !left || !right;
      });
      if (free.length < 2) { complete = false; break; }
      const first = free.splice(Math.floor(random() * free.length), 1)[0];
      const second = free[Math.floor(random() * free.length)];
      pairs.push([first.id, second.id]);
      remaining.delete(first.id);
      remaining.delete(second.id);
    }
    if (complete) return pairs;
  }
  return [];
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    state.level = Number.isFinite(saved.level) ? Math.max(1, Math.floor(saved.level)) : 1;
    state.best = Number.isFinite(saved.best) ? Math.max(0, Math.floor(saved.best)) : 0;
    state.coins = Number.isFinite(saved.coins) ? Math.max(0, Math.floor(saved.coins)) : 0;
    state.hints = Number.isFinite(saved.hints) ? Math.max(0, Math.min(5, Math.floor(saved.hints))) : 3;
    state.shuffles = Number.isFinite(saved.shuffles) ? Math.max(0, Math.min(5, Math.floor(saved.shuffles))) : 3;
    state.music = saved.music !== false;
    state.sound = saved.sound !== false;
    state.vibration = saved.vibration !== false;
    state.highlightFree = saved.highlightFree === true;
    state.tutorialDone = saved.tutorialDone === true;
    state.dailyDate = typeof saved.dailyDate === 'string' ? saved.dailyDate : '';
  } catch (error) {
    state.level = 1;
  }
  audio.setMusicEnabled(state.music);
  audio.setEffectsEnabled(state.sound);
  setSwitch(ui.musicToggle, state.music);
  setSwitch(ui.soundToggle, state.sound);
  setSwitch(ui.highlightToggle, state.highlightFree);
  ui.quickMusic.classList.toggle('is-off', !state.music);
  ui.quickSound.classList.toggle('is-off', !state.sound);
  ui.vibrationTile.classList.toggle('is-off', !state.vibration);
  updateHome();
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      level: state.level, best: state.best, coins: state.coins, hints: state.hints, shuffles: state.shuffles,
      music: state.music, sound: state.sound, vibration: state.vibration, highlightFree: state.highlightFree,
      tutorialDone: state.tutorialDone, dailyDate: state.dailyDate
    }));
  } catch (error) {}
}

function setSwitch(button, enabled) { button.setAttribute('aria-checked', enabled ? 'true' : 'false'); }

function updateHome() {
  ui.homeLevel.textContent = `Level ${state.level}`;
  ui.coinCount.textContent = String(state.coins);
  const doneToday = state.dailyDate === todayKey();
  ui.daily.classList.toggle('is-complete', doneToday);
  ui.daily.innerHTML = doneToday ? '<span>✓</span> Daily Complete <b>DONE</b>' : '<span>✦</span> Daily Puzzle <b>NEW</b>';
}

function todayKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function createTiles(level, daily = false) {
  const dayKey = todayKey();
  const shape = daily ? dailyShape(dayKey) : levelShape(level);
  const tiles = [];
  // This Level 2 deal reproduces the observed source Matches sequence on the
  // first three legal clears. Other levels retain their existing seeded deals.
  const levelSeed = level === 2 ? 'mahjong-level-2-7417' : `mahjong-level-${level}`;
  const random = seededRandom(daily ? dayKey : levelSeed);
  if (shape.starterBoard && !daily) {
    const crown = { id: 'starter-crown', category: 'starter-crown', label: 'Crown emblem' };
    const center = { id: 'starter-center', category: 'starter-center', glyph: '中', label: 'Red dragon' };
    const side = { id: 'starter-side', category: 'starter-side', label: 'Blue and red crest' };
    const west = { id: 'starter-west', category: 'starter-west', glyph: '西', label: 'West wind' };
    const place = (row, col, layer, face, tutorialStep = -1) => {
      tiles.push({ id: tiles.length, row, col, layer, face, pair: face.id, tutorialStep, removed: false });
    };
    // The visible deal is a 2–4–4–2 diamond. Two covered center tiles sit under the crown pair.
    place(0, 1, 0, center, 2);
    place(0, 2, 0, center, 2);
    place(1, 0, 0, side, 4);
    place(1, 1, 0, west);
    place(1, 2, 0, west);
    place(1, 3, 0, side, 4);
    place(2, 0, 0, side);
    place(2, 1, 0, west);
    place(2, 2, 0, west);
    place(2, 3, 0, side);
    place(3, 1, 0, crown);
    place(3, 2, 0, crown);
    place(0, 1, 1, crown, 0);
    place(0, 2, 1, crown, 0);
    return { shape, tiles };
  }

  const shuffledFaces = shuffle([...TILE_FACES], random);
  let pairIndex = 0;
  for (let layerIndex = shape.layers.length - 1; layerIndex >= 0; layerIndex -= 1) {
    const layerSpec = shape.layers[layerIndex];
    const rowOffset = Number.isFinite(layerSpec.rowOffset) ? layerSpec.rowOffset : Math.floor((shape.rows - layerSpec.rows) / 2);
    const colOffset = Math.round((shape.cols - layerSpec.cols) / 2);
    for (let row = 0; row < layerSpec.rows; row += 1) {
      for (let band = 0; band < Math.floor(layerSpec.cols / 2); band += 1) {
        const outsideOrder = band;
        const face = shuffledFaces[pairIndex % shuffledFaces.length];
        const leftCol = outsideOrder;
        const rightCol = layerSpec.cols - 1 - outsideOrder;
        const base = { row: row + rowOffset, layer: layerIndex, face, pair: pairIndex, removed: false };
        tiles.push({ ...base, id: tiles.length, col: leftCol + colOffset });
        tiles.push({ ...base, id: tiles.length, col: rightCol + colOffset });
        pairIndex += 1;
      }
      if (layerSpec.cols % 2 === 1) {
        const face = shuffledFaces[pairIndex % shuffledFaces.length];
        tiles.push({ id: tiles.length, row: row + rowOffset, col: Math.floor(layerSpec.cols / 2) + colOffset, layer: layerIndex, face, pair: pairIndex, removed: false });
        pairIndex += 1;
      }
    }
  }
  if (shape.stacked) {
    const plannedPairs = planClearablePairs(tiles, random);
    plannedPairs.forEach(([firstId, secondId], index) => {
      const face = shuffledFaces[index % shuffledFaces.length];
      for (const id of [firstId, secondId]) {
        tiles[id].face = face;
        tiles[id].pair = index;
      }
    });
  }
  return { shape, tiles };
}

function isCovered(tile) {
  return state.tiles.some((other) => !other.removed && other.layer > tile.layer && other.row === tile.row && other.col === tile.col);
}

function isFree(tile) {
  if (tile.removed || isCovered(tile)) return false;
  const left = state.tiles.some((other) => !other.removed && other.layer === tile.layer && other.row === tile.row && other.col === tile.col - 1);
  const right = state.tiles.some((other) => !other.removed && other.layer === tile.layer && other.row === tile.row && other.col === tile.col + 1);
  return !left || !right;
}

function freeTiles() { return state.tiles.filter((tile) => isFree(tile)); }

function countAvailablePairOptions() {
  const faceCounts = new Map();
  for (const tile of freeTiles()) faceCounts.set(tile.face.id, (faceCounts.get(tile.face.id) || 0) + 1);
  return [...faceCounts.values()].reduce((total, count) => total + Math.floor(count / 2), 0);
}

function renderFace(face) {
  const holder = document.createElement('span');
  holder.className = 'tile-face';
  if (face.category === 'starter-crown') {
    holder.innerHTML = '<span class="starter-emblem"><i>♛</i></span>';
  } else if (face.category === 'starter-center' || face.category === 'starter-west') {
    const honor = document.createElement('b');
    honor.className = `face-honor ${face.category === 'starter-center' ? 'starter-red' : 'starter-blue'}`;
    honor.textContent = face.glyph;
    holder.appendChild(honor);
  } else if (face.category === 'starter-side') {
    holder.innerHTML = '<svg class="starter-side-art" viewBox="0 0 40 48" aria-hidden="true"><path d="M7 32h27l-4 6c-6 5-14 5-20 0z" fill="#d94c55" stroke="#526f9b" stroke-width="2" stroke-linejoin="round"/><path d="M20 10v22" fill="none" stroke="#345b85" stroke-width="2.2" stroke-linecap="round"/><path d="m18 13-10 16h10z" fill="#e7f3eb" stroke="#536d8a" stroke-width="1.7" stroke-linejoin="round"/><path d="m22 13 10 16H22z" fill="#3475a8" stroke="#536d8a" stroke-width="1.7" stroke-linejoin="round"/><path d="M20 8 27 11l-7 3z" fill="#df4e55" stroke="#a34345" stroke-width="1"/><path d="M8 34h25" stroke="#f7dc78" stroke-width="1.5" stroke-linecap="round"/></svg>';
  } else if (face.category === 'dots') {
    const grid = document.createElement('span');
    grid.className = 'face-dot-grid';
    for (const position of DOT_POSITIONS[face.rank]) {
      const pip = document.createElement('i');
      pip.className = 'pip';
      pip.style.gridRow = String(Math.floor(position / 3) + 1);
      pip.style.gridColumn = String((position % 3) + 1);
      grid.appendChild(pip);
    }
    holder.appendChild(grid);
  } else if (face.category === 'bamboo') {
    if (face.rank === 1) {
      // The source's one-bamboo face uses the familiar bird emblem rather
      // than a single plain stick. Keep the illustration vector so it stays
      // crisp at the narrow mobile tile size.
      holder.innerHTML = '<svg class="face-bird" viewBox="0 0 40 48" aria-hidden="true"><path d="M8 37c4-3 6-8 6-14 0-7 4-12 10-12 7 0 10 6 8 12-1 4-4 6-8 7 2 3 5 4 9 3-3 5-9 7-16 4l-7 2z" fill="#58a77a" stroke="#316f70" stroke-width="1.8" stroke-linejoin="round"/><path d="M15 26c4-6 10-8 16-6-2 5-6 8-13 9z" fill="#e5f0d6" stroke="#397f77" stroke-width="1.2"/><path d="m29 14 7 2-5 3z" fill="#df7752" stroke="#9d554c" stroke-width=".8"/><circle cx="27" cy="16" r="1.3" fill="#244b61"/><path d="M13 35c-3 3-4 6-4 9m6-9c0 4 1 7 2 9" fill="none" stroke="#438d72" stroke-width="1.5" stroke-linecap="round"/><circle cx="22" cy="26" r="1.3" fill="#e2c979"/><circle cx="26" cy="24" r="1.2" fill="#e2c979"/></svg>';
    } else {
      const bamboo = document.createElement('span');
      bamboo.className = 'face-bamboo';
      const positions = [0, 8, 2, 6, 1, 7, 3, 5, 4];
      for (const position of positions.slice(0, face.rank)) {
        const mark = document.createElement('i');
        mark.className = 'bamboo-mark';
        mark.style.gridRow = String(Math.floor(position / 3) + 1);
        mark.style.gridColumn = String((position % 3) + 1);
        bamboo.appendChild(mark);
      }
      holder.appendChild(bamboo);
    }
  } else if (face.category === 'character') {
    const label = document.createElement('span');
    label.className = 'face-character';
    label.innerHTML = `<b class="face-value">${CHINESE_NUMERALS[face.rank - 1]}</b><small class="face-suit">萬</small>`;
    holder.appendChild(label);
  } else if (face.category === 'honor') {
    const honor = document.createElement('b');
    honor.className = `face-honor ${face.color || ''}`;
    honor.textContent = face.glyph;
    holder.appendChild(honor);
  } else {
    const flower = document.createElement('b');
    flower.className = 'face-honor green';
    flower.textContent = face.glyph;
    holder.appendChild(flower);
  }
  return holder;
}

function updateHUD() {
  ui.level.textContent = state.daily ? 'Daily' : String(state.level);
  ui.score.textContent = String(state.score);
  const guidedMatches = [3, 2, 3, 3, 3, 2, 0, 0];
  const matchesValue = !state.daily && state.level === 1
    ? guidedMatches[Math.min(guidedMatches.length - 1, Math.floor(state.matches / 2))]
    // Source Level 2 frames show 2→3→3→2 as the available tile pairs change.
    // Treat this counter as open pair options; exact source counter semantics
    // remain inferred from the recording rather than an official rules page.
    : !state.daily && state.level === 2 ? countAvailablePairOptions() : state.matches;
  ui.matches.textContent = String(matchesValue);
  ui.shuffleCount.textContent = String(state.shuffles);
  ui.hintCount.textContent = String(state.hints);
  ui.shuffle.disabled = state.shuffles <= 0;
  ui.hint.disabled = state.hints <= 0;
  updateHome();
}

function renderBoard() {
  if (ui.game.hidden || !state.shape) return;
  ui.game.classList.toggle('is-reference-level', !state.daily && state.level === 2);
  const rect = ui.stage.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const maxLayer = state.shape.layers.length - 1;
  const denseBoard = state.level > 1 || state.daily;
  const aspect = state.shape.referenceStack ? 1.2 : denseBoard ? (state.shape.stacked ? 1.35 : 1.58) : 1.26;
  const maxWidth = state.shape.referenceStack ? rect.width * (38.5 / 294) : state.shape.stacked ? Math.min(34, rect.width * .0823) : denseBoard ? 26 : 53;
  const verticalSpanPerTile = state.shape.referenceStack
    ? (state.shape.rows - 1) * (aspect - .18) + aspect + maxLayer * 5 / maxWidth
    : state.shape.rows * aspect;
  let tileWidth = Math.min(maxWidth, (rect.width - 30 - maxLayer * 4) / state.shape.cols, (rect.height - 28 - maxLayer * 5) / verticalSpanPerTile);
  tileWidth = Math.max(denseBoard ? 23 : 25, tileWidth);
  const tileHeight = tileWidth * aspect;
  const stepX = tileWidth + (state.shape.referenceStack ? .4 : denseBoard ? -.25 : .4);
  const stepY = tileHeight + (state.shape.referenceStack ? -tileWidth * .18 : denseBoard ? (state.shape.stacked ? -tileWidth * .12 : -2.2) : 0);
  state.tileWidth = tileWidth;
  const boardWidth = (state.shape.cols - 1) * stepX + tileWidth + maxLayer * 4;
  const boardHeight = (state.shape.rows - 1) * stepY + tileHeight + (state.shape.starterBoard ? 0 : maxLayer * 5);
  ui.board.style.width = `${boardWidth}px`;
  ui.board.style.height = `${boardHeight}px`;
  ui.board.replaceChildren();
  const free = new Set(freeTiles().map((tile) => tile.id));
  const tutorialTargets = new Set(tutorialTargetPair().map((tile) => tile.id));
  const ordered = state.tiles.filter((tile) => !tile.removed).sort((a, b) => a.layer - b.layer || a.row - b.row || a.col - b.col);
  for (const tile of ordered) {
    const button = document.createElement('button');
    const open = free.has(tile.id);
    const isHinted = state.hintPair.includes(tile.id);
    button.type = 'button';
    button.className = `tile${open ? ' is-open' : ' is-covered'}${tile.id === state.selected ? ' is-selected' : ''}${isHinted ? ' is-highlighted' : ''}${tutorialTargets.has(tile.id) ? ' is-tutorial-target' : ''}${state.matching.includes(tile.id) ? ' is-matching' : ''}`;
    if (denseBoard) button.classList.add('is-compact');
    if (state.shape.referenceStack) button.classList.add('is-reference-stack');
    button.setAttribute('role', 'gridcell');
    button.setAttribute('aria-label', `${tile.face.label}${open ? ', free to match' : ', blocked'}`);
    button.dataset.tileId = String(tile.id);
    button.style.width = `${tileWidth}px`;
    button.style.height = `${tileHeight}px`;
    const rowNudge = denseBoard ? (((tile.row * 3 + tile.col * 5 + tile.layer) % 5) - 2) * .65 : 0;
    const colNudge = denseBoard ? (((tile.row * 7 + tile.col * 2 + tile.layer * 3) % 5) - 2) * .7 : 0;
    button.style.left = `${tile.col * stepX + tile.layer * 4 + colNudge}px`;
    const stackedLayerLift = state.shape.stacked ? (maxLayer - tile.layer) * 5 : -tile.layer * (state.shape.starterBoard ? 0 : 5);
    button.style.top = `${tile.row * stepY + stackedLayerLift + rowNudge}px`;
    if (state.shape.stacked) button.style.rotate = state.shape.referenceStack ? '0deg' : `${(((tile.id * 7 + tile.row * 3) % 5) - 2) * .7}deg`;
    button.style.zIndex = String(tile.layer * 1000 + tile.row * 10 + tile.col);
    if (open && state.highlightFree) button.classList.add('is-highlighted');
    button.appendChild(renderFace(tile.face));
    button.addEventListener('click', () => handleTileTap(tile.id));
    ui.board.appendChild(button);
  }
}

function showToast(message) {
  ui.toast.textContent = message;
  ui.toast.classList.add('show');
  window.clearTimeout(state.toastTimer);
  state.toastTimer = window.setTimeout(() => ui.toast.classList.remove('show'), 1500);
}

function showModal(target) {
  for (const modal of [ui.settings, ui.help, ui.stuck, ui.result]) modal.hidden = modal !== target;
  ui.game.classList.toggle('has-result', target === ui.result);
  ui.modalLayer.setAttribute('aria-hidden', 'false');
}

function closeModal() {
  ui.modalLayer.setAttribute('aria-hidden', 'true');
  ui.game.classList.remove('has-result');
  ui.modalLayer.querySelectorAll('.result-confetti').forEach((piece) => piece.remove());
  for (const modal of [ui.settings, ui.help, ui.stuck, ui.result]) modal.hidden = true;
}

function setTutorial() {
  const shouldShow = !state.daily && state.level === 1 && !state.tutorialDone && state.matches <= 6;
  ui.tutorial.hidden = !shouldShow;
  ui.skipTutorial.hidden = !shouldShow;
  ui.tutorialDemo.hidden = !shouldShow || state.matches >= 6;
  ui.powerups.hidden = shouldShow;
  ui.game.classList.toggle('is-tutorial-level', shouldShow);
  if (!shouldShow) return;
  if (state.matches === 0) ui.tutorialText.textContent = 'Tap two identical tiles to match and remove them.';
  else if (state.matches === 2) ui.tutorialText.textContent = 'Match tiles on top to unlock the tiles below.';
  else if (state.matches === 4) ui.tutorialText.textContent = 'Match the outer tiles to unlock the inner ones.';
  else ui.tutorialText.textContent = 'Remove all the tiles to win!';
  if (ui.tutorialDemo.hidden) return;
  ui.tutorialDemo.replaceChildren();
  if (state.matches < 4) {
    const demoTargets = tutorialTargetPair();
    for (let index = 0; index < 2; index += 1) {
      const demoTile = document.createElement('div');
      demoTile.className = 'tutorial-demo-tile';
      demoTile.setAttribute('role', 'button');
      const demoFace = demoTargets[index]?.face || { category: 'starter-center', glyph: '中', label: 'Red Dragon' };
      demoTile.setAttribute('aria-label', `Match ${demoFace.label || 'this tile'}`);
      demoTile.tabIndex = 0;
      demoTile.addEventListener('click', () => {
        if (demoTargets[index]) handleTileTap(demoTargets[index].id);
      });
      demoTile.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          if (demoTargets[index]) handleTileTap(demoTargets[index].id);
        }
      });
      demoTile.appendChild(renderFace(demoFace));
      ui.tutorialDemo.appendChild(demoTile);
    }
  }
  const pointer = document.createElement('span');
  pointer.className = `tutorial-demo-hand${state.matches >= 4 ? ' is-outer' : ''}`;
  pointer.setAttribute('aria-hidden', 'true');
  pointer.innerHTML = '<svg viewBox="0 0 48 68"><path d="M5 44 12 33c2-3 6-2 6 2V17c0-6 8-6 8 0v16l3-7c1-3 6-2 6 2l-1 8 3-3c3-2 6 0 5 4l-3 13c-2 9-8 14-17 13-8-1-14-5-18-12-2-3-1-6 1-7Z" fill="#fff0cf" stroke="#d89b55" stroke-width="2.5" stroke-linejoin="round"/><path d="m8 53 14 10 12-9 7 7-15 6-17-8Z" fill="#e6ad39" stroke="#bd7827" stroke-width="2" stroke-linejoin="round"/><path d="M20 19v15m8-3-2 8" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>';
  ui.tutorialDemo.appendChild(pointer);
}

function tutorialTargetPair() {
  if (state.daily || state.level !== 1 || state.tutorialDone) return [];
  const step = state.matches <= 0 ? 0 : state.matches <= 2 ? 2 : state.matches <= 4 ? 4 : -1;
  if (step < 0) return [];
  return state.tiles.filter((tile) => !tile.removed && tile.tutorialStep === step && isFree(tile));
}

function beginLevel(daily = false) {
  closeModal();
  state.daily = daily;
  state.locked = false;
  state.selected = null;
  state.matching = [];
  state.hintPair = [];
  state.score = 0;
  state.matches = 0;
  state.combo = 0;
  state.lastMatchAt = 0;
  const created = createTiles(state.level, daily);
  state.shape = created.shape;
  state.tiles = created.tiles;
  ui.home.hidden = true;
  ui.game.hidden = false;
  updateHUD();
  setTutorial();
  audio.unlock();
  audio.startMusic();
  renderBoard();
  saveState();
}

function backHome() {
  state.daily = false;
  state.locked = false;
  ui.game.hidden = true;
  ui.home.hidden = false;
  closeModal();
  updateHome();
  saveState();
}

function handleTileTap(id) {
  if (state.locked) return;
  const tile = state.tiles.find((item) => item.id === id);
  if (!tile || tile.removed) return;
  if (!isFree(tile)) {
    const button = ui.board.querySelector(`[data-tile-id="${id}"]`);
    if (button) { button.classList.remove('is-blocked'); void button.offsetWidth; button.classList.add('is-blocked'); }
    showToast(isCovered(tile) ? 'Clear the tiles above first.' : 'Open one side of this tile first.');
    audio.playBlocked();
    if (state.vibration && navigator.vibrate) navigator.vibrate(16);
    return;
  }
  const requiredPair = tutorialTargetPair();
  if (requiredPair.length && !requiredPair.some((candidate) => candidate.id === id)) {
    showToast(state.matches === 0 ? 'Start with the top tiles.' : 'Follow the highlighted pair.');
    audio.playBlocked();
    return;
  }
  if (state.selected === null) {
    state.selected = id;
    audio.playTap();
    renderBoard();
    return;
  }
  if (state.selected === id) {
    state.selected = null;
    renderBoard();
    audio.playTap();
    return;
  }
  const first = state.tiles.find((item) => item.id === state.selected);
  if (first && !first.removed && first.face.id === tile.face.id && isFree(first)) {
    startMatch(first, tile);
    return;
  }
  state.selected = id;
  audio.playMismatch();
  showToast('Choose a matching tile.');
  renderBoard();
}

function startMatch(first, second) {
  state.selected = null;
  state.locked = true;
  state.matching = [first.id, second.id];
  const now = performance.now();
  state.combo = now - state.lastMatchAt < 2600 ? state.combo + 1 : 1;
  state.lastMatchAt = now;
  const guidedLevel = state.level === 1 && !state.daily;
  const sampledLevelTwo = state.level === 2 && !state.daily;
  // Source frames settle at 30, 70, then 120 across three rapid Level 2 pair clears.
  // The +10 combo step reproduces those checkpoints; later combo tiers remain inferred.
  const levelTwoPoints = 30 + Math.max(0, state.combo - 1) * 10;
  const otherLevelPoints = 30 + (state.combo >= 3 ? (state.combo - 2) * 15 : 0);
  const points = guidedLevel ? 30 : sampledLevelTwo ? levelTwoPoints : otherLevelPoints;
  const scoreBeforeMatch = state.score;
  audio.playMatch(state.combo);
  if (state.vibration && navigator.vibrate) navigator.vibrate(state.combo >= 3 ? [12,20,12] : 12);
  renderBoard();
  if (state.combo >= 3 && !guidedLevel) showCombo();
  showScorePop(points, first, second);
  if (state.combo >= 3 && !guidedLevel) burstConfetti();
  window.setTimeout(() => {
    for (const tile of [first, second]) tile.removed = true;
    state.matching = [];
    state.score += points;
    state.matches += 2;
    const levelComplete = state.tiles.every((tile) => tile.removed);
    if (levelComplete && guidedLevel) state.score += 183;
    state.best = Math.max(state.best, state.score);
    state.locked = false;
    setTutorial();
    updateHUD();
    if (sampledLevelTwo) animateScore(scoreBeforeMatch, state.score, 800);
    renderBoard();
    saveState();
    if (levelComplete) {
      window.setTimeout(showWin, 500);
    } else if (!hasFreePair()) {
      window.setTimeout(() => showModal(ui.stuck), 220);
    }
  }, 280);
}

function animateScore(from, to, duration) {
  if (from === to) return;
  ui.score.textContent = String(from);
  const started = performance.now();
  const tick = (now) => {
    const progress = Math.min(1, (now - started) / duration);
    ui.score.textContent = String(Math.round(from + (to - from) * progress));
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function showCombo() {
  ui.combo.textContent = `Combo ${state.combo}`;
  ui.combo.classList.remove('show');
  void ui.combo.offsetWidth;
  ui.combo.classList.add('show');
  window.setTimeout(() => ui.combo.classList.remove('show'), 950);
}

function showScorePop(points, first, second) {
  const pop = document.createElement('span');
  pop.className = 'score-pop';
  pop.textContent = `+${points}`;
  const stageRect = ui.stage.getBoundingClientRect();
  const firstRect = ui.board.querySelector(`[data-tile-id="${first.id}"]`)?.getBoundingClientRect();
  const secondRect = ui.board.querySelector(`[data-tile-id="${second.id}"]`)?.getBoundingClientRect();
  if (firstRect && secondRect) {
    pop.style.left = `${((firstRect.left + firstRect.width / 2 + secondRect.left + secondRect.width / 2) / 2) - stageRect.left}px`;
    pop.style.top = `${Math.min(firstRect.top, secondRect.top) - stageRect.top}px`;
  } else {
    pop.style.left = '50%';
    pop.style.top = '38%';
  }
  ui.scorePopLayer.appendChild(pop);
  window.setTimeout(() => pop.remove(), 750);
}

function burstConfetti() {
  const colors = ['#ffdf57', '#f75b68', '#6ce0c2', '#83d6ff', '#b896ff'];
  for (let index = 0; index < 22; index += 1) {
    const piece = document.createElement('i');
    piece.className = 'confetti';
    piece.style.left = `${14 + Math.random() * 72}%`;
    piece.style.top = `${28 + Math.random() * 28}%`;
    piece.style.setProperty('--confetti', colors[index % colors.length]);
    piece.style.setProperty('--drift', `${Math.round((Math.random() - .5) * 100)}px`);
    piece.style.setProperty('--fall', `${70 + Math.round(Math.random() * 120)}px`);
    ui.stage.appendChild(piece);
    window.setTimeout(() => piece.remove(), 1050);
  }
}

function hasFreePair() {
  const free = freeTiles();
  return free.some((tile, index) => free.slice(index + 1).some((other) => other.face.id === tile.face.id));
}

function findFreePair() {
  const free = freeTiles();
  for (let index = 0; index < free.length; index += 1) {
    const other = free.slice(index + 1).find((tile) => tile.face.id === free[index].face.id);
    if (other) return [free[index], other];
  }
  return [];
}

function useHint() {
  if (state.hints <= 0) { showToast('No hints left.'); return; }
  const pair = findFreePair();
  if (!pair.length) { showModal(ui.stuck); return; }
  state.hints -= 1;
  state.hintPair = pair.map((tile) => tile.id);
  window.clearTimeout(state.hintTimer);
  state.hintTimer = window.setTimeout(() => { state.hintPair = []; renderBoard(); }, 1500);
  audio.playHint();
  updateHUD();
  renderBoard();
  saveState();
}

function useShuffle() {
  if (state.shuffles <= 0) { showToast('No shuffles left.'); return; }
  const remaining = state.tiles.filter((tile) => !tile.removed);
  const faces = shuffle(remaining.map((tile) => tile.face));
  remaining.forEach((tile, index) => { tile.face = faces[index]; });
  state.shuffles -= 1;
  state.selected = null;
  state.hintPair = [];
  audio.playShuffle();
  updateHUD();
  renderBoard();
  saveState();
}

function restartLevel() { beginLevel(state.daily); }

function showWin() {
  state.locked = true;
  state.tutorialDone = true;
  setTutorial();
  const reward = state.daily ? 0 : 10;
  if (state.daily) state.dailyDate = todayKey();
  else state.coins += reward;
  const perfectTutorialClear = state.level === 1 && !state.daily;
  ui.resultKicker.textContent = state.daily ? 'DAILY PUZZLE COMPLETE' : 'LEVEL COMPLETE';
  ui.resultTitle.textContent = perfectTutorialClear ? 'Unbelievable!' : state.combo >= 4 ? 'Amazing!' : 'Well Done!';
  ui.resultScore.textContent = String(state.score);
  ui.resultProgress.textContent = perfectTutorialClear ? 'You were absolutely perfect!' : 'Great work clearing the board!';
  ui.resultPrimary.textContent = state.daily ? 'Back to Home' : `Level ${state.level + 1}`;
  audio.playVictory();
  saveState();
  showModal(ui.result);
  burstResultConfetti();
}

function burstResultConfetti() {
  ui.modalLayer.querySelectorAll('.result-confetti').forEach((piece) => piece.remove());
  const colors = ['#ffdf57', '#f75b68', '#6ce0c2', '#83d6ff', '#b896ff', '#fff3df'];
  for (let index = 0; index < 44; index += 1) {
    const piece = document.createElement('i');
    piece.className = 'result-confetti';
    piece.style.left = `${Math.round(Math.random() * 100)}%`;
    piece.style.top = `${-4 - Math.round(Math.random() * 18)}px`;
    piece.style.setProperty('--confetti', colors[index % colors.length]);
    piece.style.setProperty('--fall', `${190 + Math.round(Math.random() * 390)}px`);
    piece.style.setProperty('--drift', `${Math.round((Math.random() - .5) * 110)}px`);
    piece.style.animationDelay = `${Math.random() * .65}s`;
    ui.modalLayer.appendChild(piece);
    window.setTimeout(() => piece.remove(), 2800);
  }
}

function continueFromResult() {
  if (state.daily) { backHome(); return; }
  state.level += 1;
  state.hints = Math.min(5, state.hints + 1);
  state.shuffles = Math.min(5, state.shuffles + 1);
  beginLevel(false);
}

function toggleMusic() {
  state.music = !state.music;
  audio.setMusicEnabled(state.music);
  setSwitch(ui.musicToggle, state.music);
  ui.quickMusic.classList.toggle('is-off', !state.music);
  saveState();
}

function toggleSound() {
  state.sound = !state.sound;
  audio.setEffectsEnabled(state.sound);
  setSwitch(ui.soundToggle, state.sound);
  ui.quickSound.classList.toggle('is-off', !state.sound);
  saveState();
}

function toggleHighlight() {
  state.highlightFree = !state.highlightFree;
  setSwitch(ui.highlightToggle, state.highlightFree);
  renderBoard();
  saveState();
}

function toggleVibration() {
  state.vibration = !state.vibration;
  ui.vibrationTile.classList.toggle('is-off', !state.vibration);
  saveState();
}

ui.play.addEventListener('click', () => beginLevel(false));
ui.daily.addEventListener('click', () => {
  if (state.dailyDate === todayKey()) { showToast('Your daily board is complete.'); return; }
  beginLevel(true);
});
ui.back.addEventListener('click', backHome);
ui.homeSettings.addEventListener('click', () => { audio.unlock(); showModal(ui.settings); });
ui.settingsButton.addEventListener('click', () => { audio.unlock(); showModal(ui.settings); });
ui.shuffle.addEventListener('click', useShuffle);
ui.hint.addEventListener('click', useHint);
ui.skipTutorial.addEventListener('click', () => { state.tutorialDone = true; setTutorial(); saveState(); renderBoard(); });
ui.resultPrimary.addEventListener('click', continueFromResult);
ui.resultSecondary.addEventListener('click', backHome);
ui.restart.addEventListener('click', restartLevel);
ui.howTo.addEventListener('click', () => showModal(ui.help));
ui.stuckShuffle.addEventListener('click', () => { closeModal(); useShuffle(); });
ui.stuckRestart.addEventListener('click', restartLevel);
ui.musicToggle.addEventListener('click', toggleMusic);
ui.quickMusic.addEventListener('click', toggleMusic);
ui.soundToggle.addEventListener('click', toggleSound);
ui.quickSound.addEventListener('click', toggleSound);
ui.highlightToggle.addEventListener('click', toggleHighlight);
ui.vibrationTile.addEventListener('click', toggleVibration);
for (const button of document.querySelectorAll('[data-close]')) button.addEventListener('click', closeModal);
ui.modalLayer.addEventListener('click', (event) => { if (event.target === ui.modalLayer) closeModal(); });
window.addEventListener('resize', renderBoard, { passive: true });
window.addEventListener('orientationchange', () => window.setTimeout(renderBoard, 120), { passive: true });

loadState();
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));

import { GameAudio } from './audio.js';

const STORAGE_KEY = 'hungrystudio-double-tile-v1';
const THEMES = [
  [
    { id: 'lotus', glyph: '🪷', ink: '#31904f' }, { id: 'leaf', glyph: '🍃', ink: '#58a546' },
    { id: 'blossom', glyph: '🌸', ink: '#de6582' }, { id: 'apple', glyph: '🍎', ink: '#bf3b3e' },
    { id: 'bell', glyph: '🔔', ink: '#e0a827' }, { id: 'sun', glyph: '☀', ink: '#e5a932' },
    { id: 'A', glyph: 'A', ink: '#bb2450', kind: 'letter' }, { id: 'K', glyph: 'K', ink: '#217ba9', kind: 'letter' },
    { id: 'G', glyph: 'G', ink: '#30964d', kind: 'letter' }, { id: 'S', glyph: 'S', ink: '#b6264d', kind: 'letter' }
  ],
  [
    { id: 'snowman', glyph: '☃', ink: '#357ca8' }, { id: 'snowflake', glyph: '❄', ink: '#3e8fbc' },
    { id: 'tree', glyph: '🎄', ink: '#329456' }, { id: 'candy', glyph: '🍬', ink: '#c83a43' },
    { id: 'ornament', glyph: '🎀', ink: '#3b9a61' }, { id: 'bell', glyph: '🔔', ink: '#daa92d' },
    { id: 'gift', glyph: '🎁', ink: '#d3434d' }, { id: 'reindeer', glyph: '🦌', ink: '#8c603d' },
    { id: 'P', glyph: 'P', ink: '#ba204b', kind: 'letter' }, { id: 'V', glyph: 'V', ink: '#267fab', kind: 'letter' },
    { id: 'H', glyph: 'H', ink: '#b6204b', kind: 'letter' }, { id: 'Y', glyph: 'Y', ink: '#277faa', kind: 'letter' }
  ],
  [
    { id: 'pear', glyph: '🍐', ink: '#52a341' }, { id: 'orange', glyph: '🍊', ink: '#ed9f32' },
    { id: 'flower', glyph: '🌺', ink: '#df6787' }, { id: 'mushroom', glyph: '🍄', ink: '#bd6842' },
    { id: 'shell', glyph: '🐚', ink: '#398fb5' }, { id: 'bird', glyph: '🐦', ink: '#278653' },
    { id: 'Q', glyph: 'Q', ink: '#b6234a', kind: 'letter' }, { id: 'B', glyph: 'B', ink: '#2679a7', kind: 'letter' },
    { id: 'R', glyph: 'R', ink: '#2d974f', kind: 'letter' }, { id: 'W', glyph: 'W', ink: '#b52850', kind: 'letter' },
    { id: 'C', glyph: 'C', ink: '#267fa8', kind: 'letter' }, { id: 'D', glyph: 'D', ink: '#328e50', kind: 'letter' }
  ]
];

const ui = {
  home: document.getElementById('homeScreen'),
  game: document.getElementById('gameScreen'),
  homeLevel: document.getElementById('homeLevelLabel'),
  homeSettings: document.getElementById('homeSettingsButton'),
  level: document.getElementById('levelValue'),
  score: document.getElementById('scoreValue'),
  matches: document.getElementById('matchesValue'),
  boardStage: document.getElementById('boardStage'),
  board: document.getElementById('board'),
  instruction: document.getElementById('instructionBar'),
  instructionText: document.getElementById('instructionText'),
  combo: document.getElementById('comboBanner'),
  shuffleCount: document.getElementById('shuffleCount'),
  hintCount: document.getElementById('hintCount'),
  coinCount: document.getElementById('coinCount'),
  toast: document.getElementById('toast'),
  modalLayer: document.getElementById('modalLayer'),
  settings: document.getElementById('settingsModal'),
  help: document.getElementById('helpModal'),
  result: document.getElementById('resultModal'),
  resultKicker: document.getElementById('resultKicker'),
  resultTitle: document.getElementById('resultTitle'),
  resultScore: document.getElementById('resultScore'),
  resultProgress: document.getElementById('resultProgress'),
  resultCoins: document.getElementById('resultCoins'),
  resultPrimary: document.getElementById('resultPrimary'),
  resultSecondary: document.getElementById('resultSecondary'),
  musicToggle: document.getElementById('musicToggle'),
  soundToggle: document.getElementById('soundToggle')
};

const audio = new GameAudio();
const state = {
  level: 1,
  score: 0,
  best: 0,
  coins: 0,
  matches: 0,
  combo: 0,
  tiles: [],
  selected: null,
  locked: false,
  hints: 3,
  shuffles: 3,
  music: true,
  sound: true,
  themeIndex: 0,
  tileSize: 0
};

function setSwitch(button, enabled) {
  button.setAttribute('aria-checked', enabled ? 'true' : 'false');
}

function loadSavedState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    state.level = Number.isFinite(saved.level) ? Math.max(1, Math.floor(saved.level)) : 1;
    state.best = Number.isFinite(saved.best) ? Math.max(0, Math.floor(saved.best)) : 0;
    state.coins = Number.isFinite(saved.coins) ? Math.max(0, Math.floor(saved.coins)) : 0;
    state.hints = Number.isFinite(saved.hints) ? Math.max(0, Math.floor(saved.hints)) : 3;
    state.shuffles = Number.isFinite(saved.shuffles) ? Math.max(0, Math.floor(saved.shuffles)) : 3;
    state.music = saved.music !== false;
    state.sound = saved.sound !== false;
  } catch (error) {
    state.level = 1;
  }
  audio.setMusicEnabled(state.music);
  audio.setEffectsEnabled(state.sound);
  setSwitch(ui.musicToggle, state.music);
  setSwitch(ui.soundToggle, state.sound);
  ui.homeLevel.textContent = 'Level ' + state.level;
  ui.coinCount.textContent = String(state.coins);
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      level: state.level,
      best: state.best,
      coins: state.coins,
      hints: state.hints,
      shuffles: state.shuffles,
      music: audio.musicEnabled,
      sound: audio.effectsEnabled
    }));
  } catch (error) {}
}

function shuffle(items) {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

function rectCells(rowStart, rowEnd, colStart, colEnd, layer) {
  const cells = [];
  for (let row = rowStart; row < rowEnd; row += 1) {
    for (let col = colStart; col < colEnd; col += 1) cells.push({ row, col, layer });
  }
  return cells;
}

function levelShape(level) {
  if (level === 1) {
    return { cols: 4, rows: 4, theme: 0, layers: [rectCells(0, 4, 0, 4, 0), rectCells(1, 3, 1, 3, 1)] };
  }
  if (level === 2) {
    return { cols: 5, rows: 8, theme: 1, layers: [rectCells(0, 8, 0, 5, 0), rectCells(2, 6, 1, 4, 1), rectCells(3, 5, 2, 4, 2)] };
  }
  if (level === 3) {
    return { cols: 6, rows: 8, theme: 2, layers: [rectCells(0, 8, 0, 6, 0), rectCells(2, 6, 1, 5, 1), rectCells(3, 5, 2, 4, 2)] };
  }
  const growth = Math.floor((level - 4) / 3);
  const cols = Math.min(7, 6 + Math.floor(growth / 2));
  const rows = Math.min(12, 8 + growth * 2);
  const middleCols = cols - 2;
  const middleRowStart = Math.floor((rows - 4) / 2);
  return {
    cols,
    rows,
    theme: (level - 1) % THEMES.length,
    layers: [
      rectCells(0, rows, 0, cols, 0),
      rectCells(middleRowStart, middleRowStart + 4, 1, 1 + middleCols, 1),
      rectCells(Math.floor(rows / 2) - 1, Math.floor(rows / 2) + 1, Math.floor(cols / 2) - 1, Math.floor(cols / 2) + 1, 2)
    ]
  };
}

function pairedTypes(count, themeIndex) {
  const pool = THEMES[themeIndex % THEMES.length];
  const pairs = [];
  for (let i = 0; i < count / 2; i += 1) pairs.push(pool[i % pool.length]);
  shuffle(pairs);
  return pairs.flatMap((type) => [type, type]);
}

function createTiles(level) {
  const shape = levelShape(level);
  state.themeIndex = shape.theme;
  let id = 0;
  const tiles = [];
  shape.layers.forEach((cells) => {
    const types = pairedTypes(cells.length, shape.theme);
    shuffle(types);
    cells.forEach((cell, index) => {
      tiles.push({ id: id++, row: cell.row, col: cell.col, layer: cell.layer, type: types[index], removed: false });
    });
  });
  return { shape, tiles };
}

function availableTiles() {
  return state.tiles.filter((tile) => !tile.removed && !state.tiles.some((other) =>
    !other.removed && other.layer > tile.layer && other.row === tile.row && other.col === tile.col
  ));
}

function updateHUD() {
  ui.level.textContent = String(state.level);
  ui.score.textContent = String(state.score);
  ui.matches.textContent = String(state.matches);
  ui.shuffleCount.textContent = String(state.shuffles);
  ui.hintCount.textContent = String(state.hints);
  document.getElementById('shuffleButton').disabled = state.shuffles <= 0;
  document.getElementById('hintButton').disabled = state.hints <= 0;
  ui.homeLevel.textContent = 'Level ' + state.level;
  ui.coinCount.textContent = String(state.coins);
}

function renderBoard() {
  if (ui.game.hidden) return;
  const shape = levelShape(state.level);
  const rect = ui.boardStage.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const tileSize = Math.min(64, (rect.width - 16) / (shape.cols * .84 + .2), (rect.height - 20) / (shape.rows * .82 + .2));
  const stepX = tileSize * .84;
  const stepY = tileSize * .82;
  state.tileSize = tileSize;
  const boardWidth = (shape.cols - 1) * stepX + tileSize + 14;
  const boardHeight = (shape.rows - 1) * stepY + tileSize + 14;
  ui.board.style.width = boardWidth + 'px';
  ui.board.style.height = boardHeight + 'px';
  ui.board.replaceChildren();

  const open = new Set(availableTiles().map((tile) => tile.id));
  state.tiles.filter((tile) => !tile.removed).sort((a, b) => a.layer - b.layer || a.row - b.row || a.col - b.col).forEach((tile) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tile' + (tile.id === state.selected ? ' is-selected' : '') + (open.has(tile.id) ? '' : ' is-covered');
    button.setAttribute('role', 'gridcell');
    button.setAttribute('aria-label', tile.type.id + ' tile' + (open.has(tile.id) ? ', available' : ', covered by an upper tile'));
    button.dataset.tileId = String(tile.id);
    button.style.width = tileSize + 'px';
    button.style.height = tileSize * 1.04 + 'px';
    button.style.left = tile.col * stepX + tile.layer * 6 + 'px';
    button.style.top = tile.row * stepY - tile.layer * 7 + 'px';
    button.style.zIndex = String(tile.layer * 100 + tile.row * shape.cols + tile.col);
    button.style.setProperty('--tile-ink', tile.type.ink);
    const glyph = document.createElement('span');
    glyph.className = 'tile-glyph' + (tile.type.kind === 'letter' ? ' letter' : '');
    glyph.textContent = tile.type.glyph;
    button.appendChild(glyph);
    button.addEventListener('click', () => selectTile(tile.id));
    ui.board.appendChild(button);
  });
}

function updateScore(points) {
  state.score += points;
  if (state.score > state.best) state.best = state.score;
  updateHUD();
  saveState();
}

function showCombo() {
  ui.combo.textContent = 'COMBO ' + state.combo;
  ui.combo.classList.remove('show');
  void ui.combo.offsetWidth;
  ui.combo.classList.add('show');
}

function isPairAvailable() {
  const exposed = availableTiles();
  return exposed.some((tile, index) => exposed.slice(index + 1).some((other) => other.type.id === tile.type.id));
}

function selectTile(id) {
  if (state.locked) return;
  const tile = state.tiles.find((entry) => entry.id === id);
  if (!tile || tile.removed) return;
  const isAvailable = availableTiles().some((entry) => entry.id === id);
  if (!isAvailable) {
    audio.unlock();
    audio.playInvalid();
    showToast('Match the upper tile first');
    return;
  }
  audio.unlock();
  audio.playTap();
  if (state.selected === null) {
    state.selected = id;
    renderBoard();
    return;
  }
  if (state.selected === id) {
    state.selected = null;
    renderBoard();
    return;
  }
  const first = state.tiles.find((entry) => entry.id === state.selected);
  if (first && first.type.id === tile.type.id) {
    matchPair(first, tile);
    return;
  }
  state.combo = 0;
  state.locked = true;
  const firstElement = ui.board.querySelector('[data-tile-id="' + state.selected + '"]');
  const secondElement = ui.board.querySelector('[data-tile-id="' + id + '"]');
  if (firstElement) firstElement.classList.add('is-hinted');
  if (secondElement) secondElement.classList.add('is-hinted');
  state.selected = null;
  window.setTimeout(() => {
    state.locked = false;
    renderBoard();
  }, 360);
  showToast('Find two identical tiles');
  audio.playInvalid();
}

function matchPair(first, second) {
  state.locked = true;
  state.selected = null;
  state.combo += 1;
  state.matches += 1;
  first.removed = true;
  second.removed = true;
  const points = 20 + Math.max(0, state.combo - 1) * 5;
  updateScore(points);
  audio.playMatch(state.combo);
  vibrate(state.combo >= 3 ? [16, 25, 20] : 14);
  if (state.combo >= 3) showCombo();
  const firstElement = ui.board.querySelector('[data-tile-id="' + first.id + '"]');
  const secondElement = ui.board.querySelector('[data-tile-id="' + second.id + '"]');
  if (firstElement) firstElement.classList.add('is-clearing');
  if (secondElement) secondElement.classList.add('is-clearing');
  updateHUD();
  window.setTimeout(() => {
    state.locked = false;
    renderBoard();
    if (state.tiles.every((tile) => tile.removed)) {
      completeLevel();
    } else if (!isPairAvailable()) {
      showToast('No open pair. Try Shuffle!');
    }
  }, 280);
}

function completeLevel() {
  audio.playVictory();
  const completed = state.level;
  state.coins += 10;
  state.level += 1;
  if (state.level % 3 === 1) {
    state.hints = Math.min(7, state.hints + 1);
    state.shuffles = Math.min(7, state.shuffles + 1);
  }
  saveState();
  updateHUD();
  ui.resultKicker.textContent = 'LEVEL ' + completed + ' COMPLETE';
  ui.resultTitle.textContent = 'Well Done';
  ui.resultScore.textContent = String(state.score);
  ui.resultProgress.textContent = 'Level ' + state.level + ' unlocked';
  ui.resultCoins.textContent = '+10';
  ui.resultPrimary.textContent = 'Next level';
  ui.resultPrimary.onclick = () => {
    closeModal();
    startLevel(state.level);
  };
  ui.resultSecondary.textContent = 'Home';
  ui.resultSecondary.onclick = () => {
    closeModal();
    showHome();
  };
  showModal('resultModal');
}

function shuffleBoard(consume) {
  if (consume && state.shuffles <= 0) {
    showToast('No shuffles left');
    return;
  }
  const remaining = state.tiles.filter((tile) => !tile.removed);
  if (remaining.length < 2) return;
  if (consume) state.shuffles -= 1;
  const pairs = [];
  const pool = THEMES[state.themeIndex];
  for (let i = 0; i < remaining.length / 2; i += 1) pairs.push(pool[Math.floor(Math.random() * pool.length)]);
  shuffle(pairs);
  const exposed = availableTiles();
  if (exposed.length >= 2) {
    const guaranteedPair = pairs.pop();
    exposed[0].type = guaranteedPair;
    exposed[1].type = guaranteedPair;
    const exposedIds = new Set([exposed[0].id, exposed[1].id]);
    const otherValues = pairs.flatMap((type) => [type, type]);
    shuffle(otherValues);
    remaining.filter((tile) => !exposedIds.has(tile.id)).forEach((tile, index) => { tile.type = otherValues[index]; });
  } else {
    const values = pairs.flatMap((type) => [type, type]);
    shuffle(values);
    remaining.forEach((tile, index) => { tile.type = values[index]; });
  }
  state.selected = null;
  state.combo = 0;
  audio.playShuffle();
  updateHUD();
  saveState();
  renderBoard();
  showToast('Tiles shuffled');
}

function showHint() {
  if (state.hints <= 0) {
    showToast('No hints left');
    return;
  }
  let exposed = availableTiles();
  let first = null;
  let second = null;
  for (let i = 0; i < exposed.length && !first; i += 1) {
    const match = exposed.slice(i + 1).find((tile) => tile.type.id === exposed[i].type.id);
    if (match) [first, second] = [exposed[i], match];
  }
  if (!first) {
    shuffleBoard(false);
    exposed = availableTiles();
    first = exposed[0];
    second = exposed.find((tile) => tile.id !== first.id && tile.type.id === first.type.id);
  }
  if (!first || !second) {
    showToast('Match the upper tiles first');
    return;
  }
  state.hints -= 1;
  state.selected = null;
  updateHUD();
  saveState();
  renderBoard();
  [first, second].forEach((tile) => {
    const element = ui.board.querySelector('[data-tile-id="' + tile.id + '"]');
    if (element) element.classList.add('is-hinted');
  });
  audio.playHint();
  window.setTimeout(renderBoard, 1750);
}

function startLevel(level) {
  state.level = Math.max(1, level);
  state.score = 0;
  state.matches = 0;
  state.combo = 0;
  state.selected = null;
  state.locked = false;
  const result = createTiles(state.level);
  state.tiles = result.tiles;
  ui.home.hidden = true;
  ui.game.hidden = false;
  ui.instruction.hidden = state.level !== 1;
  ui.instructionText.textContent = 'Match upper tiles to unlock the lower ones!';
  ui.combo.classList.remove('show');
  updateHUD();
  saveState();
  window.requestAnimationFrame(renderBoard);
}

function showHome() {
  ui.game.hidden = true;
  ui.home.hidden = false;
  ui.homeLevel.textContent = 'Level ' + state.level;
  ui.coinCount.textContent = String(state.coins);
}

function showModal(id) {
  [ui.settings, ui.help, ui.result].forEach((modal) => { modal.hidden = modal.id !== id; });
  ui.modalLayer.classList.add('open');
  ui.modalLayer.setAttribute('aria-hidden', 'false');
}

function closeModal() {
  ui.modalLayer.classList.remove('open');
  ui.modalLayer.setAttribute('aria-hidden', 'true');
  [ui.settings, ui.help, ui.result].forEach((modal) => { modal.hidden = true; });
}

function showToast(message) {
  ui.toast.textContent = message;
  ui.toast.classList.add('visible');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => ui.toast.classList.remove('visible'), 1500);
}

function vibrate(pattern) {
  if (!navigator.vibrate) return;
  try { navigator.vibrate(pattern); } catch (error) {}
}

function toggleAudio(button, isMusic) {
  audio.unlock();
  if (isMusic) {
    state.music = !audio.musicEnabled;
    audio.setMusicEnabled(state.music);
  } else {
    state.sound = !audio.effectsEnabled;
    audio.setEffectsEnabled(state.sound);
  }
  setSwitch(button, isMusic ? state.music : state.sound);
  saveState();
}

function bindEvents() {
  document.getElementById('playButton').addEventListener('click', () => {
    audio.unlock();
    audio.playTap();
    startLevel(state.level);
  });
  ui.homeSettings.addEventListener('click', () => showModal('settingsModal'));
  document.getElementById('backButton').addEventListener('click', () => { audio.playTap(); showHome(); });
  document.getElementById('settingsButton').addEventListener('click', () => { audio.playTap(); showModal('settingsModal'); });
  document.getElementById('shuffleButton').addEventListener('click', () => shuffleBoard(true));
  document.getElementById('hintButton').addEventListener('click', showHint);
  document.getElementById('skipInstruction').addEventListener('click', () => { ui.instruction.hidden = true; });
  document.getElementById('restartButton').addEventListener('click', () => { closeModal(); startLevel(state.level); });
  document.getElementById('howToButton').addEventListener('click', () => showModal('helpModal'));
  ui.musicToggle.addEventListener('click', () => toggleAudio(ui.musicToggle, true));
  ui.soundToggle.addEventListener('click', () => toggleAudio(ui.soundToggle, false));
  document.querySelectorAll('[data-close]').forEach((button) => button.addEventListener('click', closeModal));
  ui.modalLayer.addEventListener('click', (event) => { if (event.target === ui.modalLayer && !ui.result.hidden) return; if (event.target === ui.modalLayer) closeModal(); });
  window.addEventListener('keydown', (event) => { if (event.key === 'Escape' && ui.modalLayer.classList.contains('open')) closeModal(); });
  window.addEventListener('resize', renderBoard);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', renderBoard);
}

loadSavedState();
bindEvents();
updateHUD();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});

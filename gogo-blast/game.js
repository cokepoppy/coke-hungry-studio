import { GameAudio } from './audio.js';

const GRID = 12;
const CELL = 24;
const ORIGIN = 12;
const STORAGE_KEY = 'nebula-gogo-blast-mobile-v1';
const DIRECTIONS = {
  up: { row: -1, col: 0, glyph: '↑' },
  right: { row: 0, col: 1, glyph: '→' },
  down: { row: 1, col: 0, glyph: '↓' },
  left: { row: 0, col: -1, glyph: '←' }
};
const COLOR_SETS = [
  ['#4c91d6', '#f05e69', '#f5a13b', '#45bf91'],
  ['#6a8ce0', '#f47c6c', '#e6b33b', '#48b49e'],
  ['#418ccc', '#e36383', '#e99e43', '#62bc79']
];

function arrow(id, color, dir, cells) { return { id, color, dir, cells, cleared: false }; }
const TEMPLATES = [
  [
    arrow('a', 0, 'left', [[2, 4], [2, 3], [2, 2]]),
    arrow('b', 1, 'right', [[5, 6], [5, 7], [5, 8]]),
    arrow('c', 2, 'down', [[7, 2], [8, 2], [9, 2]]),
    arrow('d', 3, 'up', [[5, 9], [4, 9], [3, 9]])
  ],
  [
    arrow('a', 3, 'up', [[4, 2], [3, 2], [2, 2]]),
    arrow('b', 0, 'left', [[4, 5], [4, 4], [4, 3]]),
    arrow('c', 2, 'down', [[5, 7], [6, 7], [7, 7]]),
    arrow('d', 1, 'right', [[7, 4], [7, 5], [7, 6]]),
    arrow('e', 0, 'left', [[9, 3], [9, 2]]),
    arrow('f', 2, 'right', [[1, 8], [1, 9]])
  ],
  [
    arrow('a', 0, 'up', [[5, 1], [4, 1], [3, 1], [2, 1]]),
    arrow('b', 1, 'left', [[5, 4], [5, 3], [5, 2]]),
    arrow('c', 3, 'down', [[5, 8], [6, 8], [7, 8], [8, 8]]),
    arrow('d', 2, 'right', [[8, 5], [8, 6], [8, 7]]),
    arrow('e', 0, 'right', [[2, 7], [3, 7], [3, 6], [4, 6], [4, 7]]),
    arrow('f', 2, 'down', [[1, 5], [1, 4], [2, 4], [2, 3], [3, 3]]),
    arrow('g', 1, 'left', [[10, 6], [10, 5], [10, 4]]),
    arrow('h', 3, 'right', [[1, 9], [1, 10]])
  ]
];

const ui = {
  home: document.getElementById('homeScreen'),
  game: document.getElementById('gameScreen'),
  homeLevel: document.getElementById('homeLevel'),
  homeProgress: document.getElementById('homeProgress'),
  coinCount: document.getElementById('coinCount'),
  level: document.getElementById('levelValue'),
  arrowMeter: document.getElementById('arrowMeter'),
  progressFill: document.getElementById('progressFill'),
  progressValue: document.getElementById('progressValue'),
  board: document.getElementById('puzzleBoard'),
  stage: document.getElementById('puzzleStage'),
  toast: document.getElementById('stageToast'),
  combo: document.getElementById('comboBanner'),
  hintCount: document.getElementById('hintCount'),
  modalLayer: document.getElementById('modalLayer'),
  settings: document.getElementById('settingsModal'),
  help: document.getElementById('helpModal'),
  result: document.getElementById('resultModal'),
  resultKicker: document.getElementById('resultKicker'),
  resultScore: document.getElementById('resultScore'),
  resultMeterFill: document.getElementById('resultMeterFill'),
  nextButton: document.getElementById('nextButton'),
  resultHome: document.getElementById('resultHome'),
  musicToggle: document.getElementById('musicToggle'),
  soundToggle: document.getElementById('soundToggle')
};
const audio = new GameAudio();
const state = {
  level: 1,
  completed: 0,
  coins: 0,
  hints: 3,
  music: true,
  sound: true,
  palette: 0,
  arrows: [],
  total: 0,
  cleared: 0,
  combo: 0,
  busy: false
};

function cloneArrow(source) {
  return { id: source.id, color: source.color, dir: source.dir, cells: source.cells.map(([row, col]) => [row, col]), cleared: false, leaving: false };
}

function rotateArrow(source, turns) {
  const dirCycle = ['up', 'right', 'down', 'left'];
  const start = dirCycle.indexOf(source.dir);
  return {
    id: source.id,
    color: source.color,
    dir: dirCycle[(start + turns) % 4],
    cells: source.cells.map(([row, col]) => {
      let point = [row, col];
      for (let i = 0; i < turns; i += 1) point = [point[1], GRID - 1 - point[0]];
      return point;
    }),
    cleared: false,
    leaving: false
  };
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    state.level = Number.isFinite(saved.level) ? Math.max(1, Math.floor(saved.level)) : 1;
    state.completed = Number.isFinite(saved.completed) ? Math.max(0, Math.floor(saved.completed)) : 0;
    state.coins = Number.isFinite(saved.coins) ? Math.max(0, Math.floor(saved.coins)) : 0;
    state.hints = Number.isFinite(saved.hints) ? Math.max(0, Math.floor(saved.hints)) : 3;
    state.palette = Number.isFinite(saved.palette) ? Math.max(0, Math.floor(saved.palette)) % COLOR_SETS.length : 0;
    state.music = saved.music !== false;
    state.sound = saved.sound !== false;
  } catch (error) {}
  audio.setMusicEnabled(state.music);
  audio.setEffectsEnabled(state.sound);
  setSwitch(ui.musicToggle, state.music);
  setSwitch(ui.soundToggle, state.sound);
  updateHome();
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      level: state.level,
      completed: state.completed,
      coins: state.coins,
      hints: state.hints,
      palette: state.palette,
      music: audio.musicEnabled,
      sound: audio.effectsEnabled
    }));
  } catch (error) {}
}

function setSwitch(button, enabled) { button.setAttribute('aria-checked', enabled ? 'true' : 'false'); }

function updateHome() {
  ui.homeLevel.textContent = String(state.level);
  ui.coinCount.textContent = String(state.coins);
  ui.homeProgress.style.width = Math.min(100, (state.completed % 20) * 5) + '%';
}

function activeArrows() { return state.arrows.filter((entry) => !entry.cleared); }

function occupancy(exceptId) {
  const filled = new Map();
  activeArrows().forEach((entry) => {
    if (entry.id === exceptId) return;
    entry.cells.forEach(([row, col]) => filled.set(row + ',' + col, entry));
  });
  return filled;
}

function canExit(entry) {
  const direction = DIRECTIONS[entry.dir];
  const filled = occupancy(entry.id);
  for (let step = 1; step <= GRID + 2; step += 1) {
    for (const [row, col] of entry.cells) {
      const nextRow = row + direction.row * step;
      const nextCol = col + direction.col * step;
      if (nextRow < 0 || nextRow >= GRID || nextCol < 0 || nextCol >= GRID) continue;
      const blocker = filled.get(nextRow + ',' + nextCol);
      if (blocker) return { clear: false, blocker };
    }
  }
  return { clear: true, blocker: null };
}

function updateHUD() {
  ui.level.textContent = String(state.level);
  const remaining = activeArrows();
  const percent = state.total ? Math.round((state.cleared / state.total) * 100) : 0;
  ui.progressFill.style.width = percent + '%';
  ui.progressValue.textContent = percent + '%';
  ui.hintCount.textContent = String(state.hints);
  document.getElementById('hintButton').disabled = state.hints <= 0;
  ui.arrowMeter.replaceChildren();
  remaining.slice(0, 3).forEach((entry) => {
    const glyph = document.createElement('span');
    glyph.textContent = DIRECTIONS[entry.dir].glyph;
    glyph.style.setProperty('--arrow', COLOR_SETS[state.palette][entry.color]);
    ui.arrowMeter.appendChild(glyph);
  });
  if (!remaining.length) ui.arrowMeter.textContent = '✓';
}

function svgElement(name, attributes) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', name);
  Object.entries(attributes || {}).forEach(([key, value]) => element.setAttribute(key, String(value)));
  return element;
}

function renderBoard() {
  ui.board.replaceChildren();
  ui.board.setAttribute('viewBox', '0 0 ' + (GRID * CELL + ORIGIN * 2) + ' ' + (GRID * CELL + ORIGIN * 2));
  ui.board.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  const dots = svgElement('g', { fill: '#d8e3f1', opacity: '.85', 'aria-hidden': 'true' });
  for (let row = 0; row < GRID; row += 1) {
    for (let col = 0; col < GRID; col += 1) {
      dots.appendChild(svgElement('circle', { cx: ORIGIN + col * CELL, cy: ORIGIN + row * CELL, r: 1.35 }));
    }
  }
  ui.board.appendChild(dots);
  const colorSet = COLOR_SETS[state.palette];
  activeArrows().forEach((entry) => {
    const group = svgElement('g', { class: 'arrow-group', 'data-arrow-id': entry.id, role: 'button', tabindex: '0', 'aria-label': colorName(entry.color) + ' arrow pointing ' + entry.dir });
    if (entry.leaving) group.classList.add('leaving');
    const points = entry.cells.map(([row, col]) => [ORIGIN + col * CELL, ORIGIN + row * CELL]);
    const d = points.map(([x, y], index) => (index ? 'L' : 'M') + x + ' ' + y).join(' ');
    const visiblePath = svgElement('path', { class: 'arrow-path', d, stroke: colorSet[entry.color] });
    const hitPath = svgElement('path', { d, fill: 'none', stroke: 'transparent', 'stroke-width': 13, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', class: 'arrow-hit' });
    const head = drawArrowHead(points[points.length - 1], entry.dir, colorSet[entry.color]);
    group.appendChild(visiblePath);
    group.appendChild(hitPath);
    group.appendChild(head);
    group.appendChild(svgElement('title', {})).textContent = colorName(entry.color) + ' arrow, points ' + entry.dir + '. Tap to move.';
    group.addEventListener('click', () => tapArrow(entry.id));
    group.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); tapArrow(entry.id); }
    });
    ui.board.appendChild(group);
  });
}

function colorName(index) { return ['blue', 'coral', 'amber', 'green'][index] || 'blue'; }

function drawArrowHead([x, y], directionName, fill) {
  const direction = DIRECTIONS[directionName];
  const size = 7.2;
  const tipX = x + direction.col * 7.2;
  const tipY = y + direction.row * 7.2;
  const backX = x - direction.col * size * .65;
  const backY = y - direction.row * size * .65;
  const sideX = -direction.row * size * .62;
  const sideY = direction.col * size * .62;
  const points = `${tipX},${tipY} ${backX + sideX},${backY + sideY} ${backX - sideX},${backY - sideY}`;
  return svgElement('polygon', { class: 'arrow-head', points, fill });
}

function showToast(message) {
  ui.toast.textContent = message;
  ui.toast.classList.add('visible');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => ui.toast.classList.remove('visible'), 1400);
}

function showCombo() {
  ui.combo.textContent = 'Combo ' + state.combo;
  ui.combo.classList.remove('show');
  void ui.combo.offsetWidth;
  ui.combo.classList.add('show');
}

function tapArrow(id) {
  if (state.busy || ui.modalLayer.classList.contains('open')) return;
  const entry = state.arrows.find((item) => item.id === id && !item.cleared && !item.leaving);
  if (!entry) return;
  audio.unlock();
  const result = canExit(entry);
  if (!result.clear) {
    state.combo = 0;
    const group = ui.board.querySelector('[data-arrow-id="' + id + '"]');
    if (group) {
      group.classList.add('blocked');
      window.setTimeout(() => group.classList.remove('blocked'), 270);
    }
    audio.playBlocked();
    vibrate(12);
    showToast('Blocked by another arrow');
    return;
  }
  entry.leaving = true;
  state.busy = true;
  const vector = DIRECTIONS[entry.dir];
  const dx = vector.col * CELL * (GRID + 3);
  const dy = vector.row * CELL * (GRID + 3);
  const group = ui.board.querySelector('[data-arrow-id="' + id + '"]');
  if (group) {
    group.setAttribute('transform', 'translate(' + dx + ' ' + dy + ')');
    group.classList.add('leaving');
  }
  state.cleared += 1;
  state.combo += 1;
  state.coins += 1;
  audio.playExit(state.combo);
  vibrate(state.combo >= 3 ? [10, 18, 16] : 9);
  if (state.combo >= 3) showCombo();
  updateHUD();
  saveState();
  window.setTimeout(() => {
    entry.cleared = true;
    entry.leaving = false;
    state.busy = false;
    renderBoard();
    if (state.cleared >= state.total) completeLevel();
  }, 340);
}

function completeLevel() {
  const finished = state.level;
  state.completed = Math.max(state.completed, finished);
  state.level = finished + 1;
  state.hints = Math.min(7, state.hints + 1);
  state.coins += 5;
  saveState();
  updateHome();
  audio.playVictory();
  ui.resultKicker.textContent = 'LEVEL ' + finished + ' COMPLETE';
  ui.resultScore.textContent = state.cleared + ' / ' + state.total;
  ui.resultMeterFill.style.width = '100%';
  ui.nextButton.onclick = () => { closeModal(); startLevel(state.level); };
  ui.resultHome.onclick = () => { closeModal(); showHome(); };
  showModal('resultModal');
}

function showHint() {
  if (state.hints <= 0) { showToast('No hints left'); return; }
  const entry = activeArrows().find((item) => canExit(item).clear);
  if (!entry) { showToast('No clear path yet'); return; }
  state.hints -= 1;
  const group = ui.board.querySelector('[data-arrow-id="' + entry.id + '"]');
  if (group) {
    group.classList.add('hinted');
    window.setTimeout(() => group.classList.remove('hinted'), 1500);
  }
  audio.playHint();
  updateHUD();
  saveState();
}

function makePuzzle(level) {
  const templateIndex = (level - 1) % TEMPLATES.length;
  const rotation = Math.floor((level - 1) / TEMPLATES.length) % 4;
  return TEMPLATES[templateIndex].map((entry) => {
    if (!rotation) return cloneArrow(entry);
    return rotateArrow(entry, rotation);
  });
}

function startLevel(level) {
  state.level = Math.max(1, level);
  state.arrows = makePuzzle(state.level);
  state.total = state.arrows.length;
  state.cleared = 0;
  state.combo = 0;
  state.busy = false;
  ui.home.hidden = true;
  ui.game.hidden = false;
  ui.combo.classList.remove('show');
  updateHUD();
  renderBoard();
  saveState();
}

function showHome() {
  ui.game.hidden = true;
  ui.home.hidden = false;
  updateHome();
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
  document.getElementById('startButton').addEventListener('click', () => { audio.unlock(); audio.playTap(); startLevel(state.level); });
  document.getElementById('homeSettings').addEventListener('click', () => showModal('settingsModal'));
  document.getElementById('backButton').addEventListener('click', () => { audio.playTap(); showHome(); });
  document.getElementById('restartButton').addEventListener('click', () => { audio.playTap(); startLevel(state.level); });
  document.getElementById('resetButton').addEventListener('click', () => { audio.playTap(); startLevel(state.level); });
  document.getElementById('paletteButton').addEventListener('click', () => {
    state.palette = (state.palette + 1) % COLOR_SETS.length;
    audio.playTap();
    renderBoard();
    saveState();
  });
  document.getElementById('hintButton').addEventListener('click', showHint);
  document.getElementById('settingsButton').addEventListener('click', () => showModal('settingsModal'));
  document.getElementById('howToButton').addEventListener('click', () => showModal('helpModal'));
  ui.musicToggle.addEventListener('click', () => toggleAudio(ui.musicToggle, true));
  ui.soundToggle.addEventListener('click', () => toggleAudio(ui.soundToggle, false));
  document.querySelectorAll('[data-close]').forEach((button) => button.addEventListener('click', closeModal));
  ui.modalLayer.addEventListener('click', (event) => { if (event.target === ui.modalLayer && ui.result.hidden) closeModal(); });
  window.addEventListener('keydown', (event) => { if (event.key === 'Escape' && ui.modalLayer.classList.contains('open')) closeModal(); });
  window.addEventListener('resize', renderBoard);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', renderBoard);
}

loadState();
bindEvents();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});

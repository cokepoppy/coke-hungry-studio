import { GameAudio } from './audio.js';
import { SOURCE_LEVEL_FOUR, SOURCE_LEVEL_FOUR_CLEAR_SEQUENCE } from './level-four.mjs?v=28';
import { SOURCE_LEVEL_FIVE, SOURCE_LEVEL_FIVE_BOARD, SOURCE_LEVEL_FIVE_CLEAR_SEQUENCE, SOURCE_LEVEL_FIVE_ERASE_ROUTES, SOURCE_LEVEL_FIVE_INFERRED_TOTAL } from './level-five.mjs?v=2';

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
  ['#467dcd', '#cb5254', '#db8c2b', '#189d5a'],
  ['#6a8ce0', '#f47c6c', '#e6b33b', '#48b49e'],
  ['#418ccc', '#e36383', '#e99e43', '#62bc79']
];

function arrow(id, color, dir, cells) { return { id, color, dir, cells, cleared: false }; }
const TEMPLATES = [
  [
    arrow('a', 1, 'up', [[9.25, 3.4], [8.25, 3.4], [7.25, 3.4], [6.25, 3.4], [5.25, 3.4], [4.25, 3.4], [3.25, 3.4], [2.9, 3.4]]),
    arrow('b', 2, 'down', [[2.6, 6], [3.6, 6], [4.6, 6], [5.6, 6], [6.6, 6], [7.6, 6], [8.6, 6], [8.9, 6]]),
    arrow('c', 3, 'up', [[9.25, 8.5], [8.25, 8.5], [7.25, 8.5], [6.25, 8.5], [5.25, 8.5], [4.25, 8.5], [3.25, 8.5], [2.9, 8.5]])
  ],
  [
    arrow('a', 1, 'left', [[11.5, 9.5], [11.5, 2.5], [2.5, 2.5], [2.5, 5.5], [3.5, 5.5], [3.5, 4.5], [3.5, 4]]),
    arrow('b', 2, 'up', [[10.5, 8.5], [10.5, 5.5], [8.5, 5.5], [8.5, 4.5], [6.5, 4.5], [5.5, 4.5]]),
    arrow('c', 2, 'up', [[9.5, 9.5], [9.5, 6.5], [2.5, 6.5]]),
    arrow('d', 0, 'left', [[2.5, 7.5], [2.5, 9.5], [7.5, 9.5], [7.5, 8.5], [4.5, 8.5], [4.5, 8]]),
    arrow('e', 2, 'left', [[6.5, 7.5], [6.5, 9.5], [8.5, 9.5], [8.5, 8]])
  ],
  [
    // Level 3 is transcribed from the static board at 16 s and the exits at
    // 18–25 s. Its nine dark arrows share a compact 11×10 lattice.
    arrow('a', 0, 'up', [[1, 7], [7, 7], [7, 0], [0, 0]]),
    arrow('b', 1, 'up', [[6, 1], [0, 1]]),
    arrow('c', 3, 'left', [[9, 7], [9, 8], [0, 8], [0, 2]]),
    arrow('d', 2, 'right', [[2, 6], [3, 6], [3, 4], [6, 4], [6, 2], [1, 2], [1, 3]]),
    arrow('e', 0, 'right', [[1, 4], [1, 6]]),
    arrow('f', 2, 'down', [[9, 10], [6, 10], [6, 9], [5, 9], [5, 10], [4, 10], [4, 9], [2, 9], [1, 9], [0, 9], [1, 9], [1, 10], [3, 10]]),
    arrow('g', 1, 'left', [[5, 5], [4, 5], [4, 6], [6, 6], [6, 5]]),
    arrow('h', 3, 'left', [[8, 1], [8, 0], [9, 0], [9, 2], [9, 5], [9, 3]]),
    arrow('i', 0, 'up', [[9, 6], [9, 7], [8, 7]])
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
const boardView = { scale: 1, x: 0, y: 0 };
const boardPointers = new Map();
let boardGesture = null;
let boardClickBlockedUntil = 0;

function cloneArrow(source) {
  return { id: source.id, color: source.color, dir: source.dir, cells: source.cells.map(([row, col]) => [row, col]), cleared: false, leaving: false, trailExit: false };
}

function rotateArrow(source, turns, gridSize = GRID) {
  const dirCycle = ['up', 'right', 'down', 'left'];
  const start = dirCycle.indexOf(source.dir);
  return {
    id: source.id,
    color: source.color,
    dir: dirCycle[(start + turns) % 4],
    cells: source.cells.map(([row, col]) => {
      let point = [row, col];
      for (let i = 0; i < turns; i += 1) point = [point[1], gridSize - 1 - point[0]];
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

function gridForLevel(level) { return level === 5 ? 32 : level >= 4 ? 15 : GRID; }

function occupancy(exceptId) {
  const filled = new Map();
  activeArrows().forEach((entry) => {
    if (entry.id === exceptId) return;
    entry.cells.forEach(([row, col]) => filled.set(row + ',' + col, entry));
  });
  return filled;
}

function canExit(entry) {
  if (state.level === 5) {
    const expected = SOURCE_LEVEL_FIVE_CLEAR_SEQUENCE[state.cleared];
    return { clear: entry.id === expected, blocker: null };
  }
  const direction = DIRECTIONS[entry.dir];
  const gridSize = gridForLevel(state.level);
  const filled = occupancy(entry.id);
  for (let step = 1; step <= gridSize + 2; step += 1) {
    const [row, col] = entry.cells[entry.cells.length - 1];
    const nextRow = row + direction.row * step;
    const nextCol = col + direction.col * step;
    if (nextRow < 0 || nextRow >= gridSize || nextCol < 0 || nextCol >= gridSize) continue;
    const blocker = filled.get(nextRow + ',' + nextCol);
    if (blocker) return { clear: false, blocker };
  }
  return { clear: true, blocker: null };
}

function updateHUD() {
  ui.level.textContent = String(state.level);
  const percent = state.total ? Math.round((state.cleared / state.total) * 100) : 0;
  ui.progressFill.style.width = percent + '%';
  ui.progressValue.textContent = percent + '%';
  ui.hintCount.textContent = String(state.hints);
  document.getElementById('hintButton').disabled = state.hints <= 0;
  ui.arrowMeter.replaceChildren();
  [0, 1, 2].forEach((color) => {
    const glyph = document.createElement('span');
    glyph.textContent = '↑';
    glyph.style.setProperty('--arrow', ['#f35f70', '#f69a36', '#ffc32e'][color]);
    ui.arrowMeter.appendChild(glyph);
  });
}

function svgElement(name, attributes) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', name);
  Object.entries(attributes || {}).forEach(([key, value]) => element.setAttribute(key, String(value)));
  return element;
}

function renderBoard() {
  ui.board.replaceChildren();
  if (state.level === 5) {
    renderLevelFiveBoard();
    return;
  }
  const gridSize = gridForLevel(state.level);
  const boardSize = gridSize * CELL + ORIGIN * 2;
  ui.board.setAttribute('viewBox', '0 0 ' + boardSize + ' ' + boardSize);
  ui.board.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  // Level 2 is fitted to its 6 s source frame; Level 3 is about 57% of the
  // viewBox's natural size, while Level 4 expands to the full board.
  const boardScale = state.level === 2 ? 0.802 : state.level === 3 ? 0.592 : state.level >= 4 ? 0.96 : 1;
  const boardOffset = state.level === 2 ? { x: 0, y: -4 } : state.level === 3 ? { x: 14, y: 20 } : state.level >= 4 ? { x: 12, y: 10 } : { x: 0, y: 0 };
  const center = boardSize / 2;
  const dots = svgElement('g', { fill: '#d8e3f1', opacity: '.85', 'aria-hidden': 'true' });
  const allCells = activeArrows().flatMap((entry) => entry.cells);
  const minRow = state.level === 1 ? 3 : (allCells.length ? Math.max(0, Math.floor(Math.min(...allCells.map(([row]) => row)))) : GRID);
  const maxRow = state.level === 1 ? 9 : (allCells.length ? Math.min(gridSize - 1, Math.ceil(Math.max(...allCells.map(([row]) => row)))) : -1);
  const minCol = state.level === 1 ? 4 : (allCells.length ? Math.max(0, Math.floor(Math.min(...allCells.map(([, col]) => col)))) : GRID);
  const maxCol = state.level === 1 ? 7 : (allCells.length ? Math.min(gridSize - 1, Math.ceil(Math.max(...allCells.map(([, col]) => col)))) : -1);
  if (state.total > 0 && state.cleared >= state.total) {
    for (let row = 0; row < 6; row += 1) {
      for (let col = 0; col < 5; col += 1) {
        const cx = center + (col - 2) * 62;
        const cy = center + (row - 2.5) * 62;
        dots.appendChild(svgElement('circle', { cx, cy, r: 6 }));
      }
    }
  } else {
    for (let row = minRow; row <= maxRow; row += 1) {
      for (let col = minCol; col <= maxCol; col += 1) {
        const cx = center + boardOffset.x + (ORIGIN + col * CELL - center) * boardScale;
        const cy = center + boardOffset.y + (ORIGIN + row * CELL - center) * boardScale;
        dots.appendChild(svgElement('circle', { cx, cy, r: 1.35 * boardScale }));
      }
    }
  }
  ui.board.appendChild(dots);
  const colorSet = COLOR_SETS[state.palette];
  activeArrows().forEach((entry) => {
    const group = svgElement('g', { class: 'arrow-group', 'data-arrow-id': entry.id, role: 'button', tabindex: '0', 'aria-label': colorName(entry.color) + ' arrow pointing ' + entry.dir });
    if (entry.leaving && !entry.trailExit) group.classList.add('leaving');
    const points = entry.cells.map(([row, col]) => [
      center + boardOffset.x + (ORIGIN + col * CELL - center) * boardScale,
      center + boardOffset.y + (ORIGIN + row * CELL - center) * boardScale
    ]);
    const d = points.map(([x, y], index) => (index ? 'L' : 'M') + x + ' ' + y).join(' ');
    const sourceColor = state.level <= 3 ? '#171a45' : colorSet[entry.color];
    const visiblePath = svgElement('path', { class: 'arrow-path', d, stroke: sourceColor });
    const hitPath = svgElement('path', { d, fill: 'none', stroke: 'transparent', 'stroke-width': 13, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', class: 'arrow-hit' });
    const head = drawArrowHead(points[points.length - 1], entry.dir, sourceColor);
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

function renderLevelFiveBoard() {
  const { viewBox, imageSize, imageOffset, imageFile, directMoveEvidence } = SOURCE_LEVEL_FIVE_BOARD;
  ui.board.setAttribute('viewBox', '0 0 ' + viewBox.width + ' ' + viewBox.height);
  ui.board.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  ui.board.appendChild(svgElement('image', {
    href: imageFile,
    x: imageOffset.x,
    y: imageOffset.y,
    width: imageSize.width,
    height: imageSize.height,
    preserveAspectRatio: 'none',
    'pointer-events': 'none',
    'aria-hidden': 'true'
  }));

  const sourceArrowColors = ['#427eb9', '#c95b66', '#d99037', '#249f6e'];
  const clearIndex = Math.min(state.cleared, directMoveEvidence.length);
  for (let index = 0; index < clearIndex; index += 1) {
    const eraseRoute = SOURCE_LEVEL_FIVE_ERASE_ROUTES.find((route) => route.id === SOURCE_LEVEL_FIVE_CLEAR_SEQUENCE[index]);
    const points = eraseRoute.points.map(([x, y]) => (imageOffset.x + x) + ',' + (imageOffset.y + y)).join(' ');
    ui.board.appendChild(svgElement('polyline', {
      points,
      fill: 'none',
      stroke: '#ecf2fb',
      'stroke-width': eraseRoute.width || 9,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'pointer-events': 'none',
      'aria-hidden': 'true'
    }));
  }

  activeArrows().forEach((entry) => {
    const group = svgElement('g', {
      class: 'arrow-group level-five-arrow',
      'data-arrow-id': entry.id,
      role: 'button',
      tabindex: '0',
      'aria-label': colorName(entry.color) + ' arrow pointing ' + entry.dir
    });
    const headX = imageOffset.x + entry.headPixel[0];
    const headY = imageOffset.y + entry.headPixel[1];
    const direction = DIRECTIONS[entry.dir];
    const centerX = headX - direction.col * 6;
    const centerY = headY - direction.row * 6;
    group.appendChild(svgElement('circle', {
      class: 'level-five-halo', cx: headX, cy: headY, r: 9,
      fill: 'transparent', stroke: 'transparent', 'stroke-width': 2
    }));
    const invisiblePath = svgElement('path', {
      class: 'arrow-path',
      d: 'M' + (centerX - direction.col * 5) + ' ' + (centerY - direction.row * 5) + ' L' + centerX + ' ' + centerY,
      stroke: sourceArrowColors[entry.color],
      opacity: '0',
      'stroke-width': 1
    });
    const hitPath = svgElement('circle', {
      class: 'arrow-hit',
      cx: headX,
      cy: headY,
      r: 9,
      fill: 'none',
      stroke: 'transparent',
      'stroke-width': 16
    });
    const head = drawArrowHead([centerX, centerY], entry.dir, sourceArrowColors[entry.color]);
    head.setAttribute('opacity', '0');
    const route = SOURCE_LEVEL_FIVE_ERASE_ROUTES.find((candidate) => candidate.id === entry.id);
    if (route) {
      const routePath = route.points.map(([x, y], index) => (index ? 'L' : 'M') + (imageOffset.x + x) + ' ' + (imageOffset.y + y)).join(' ');
      const laneHit = svgElement('path', {
        class: 'level-five-lane-hit',
        d: routePath,
        fill: 'none',
        stroke: 'transparent',
        'stroke-width': route.hitWidth || 19,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round'
      });
      group.appendChild(laneHit);
    }
    group.appendChild(invisiblePath);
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
  const size = state.level <= 2 ? 12.5 : state.level >= 4 ? 12 : 7.2;
  const tipX = x + direction.col * size;
  const tipY = y + direction.row * size;
  const backX = x - direction.col * size * .65;
  const backY = y - direction.row * size * .65;
  const wing = state.level <= 2 ? 10.5 : size * (state.level >= 4 ? .68 : .62);
  const sideX = -direction.row * wing;
  const sideY = direction.col * wing;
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
  const word = document.createElement('span');
  word.textContent = 'Combo';
  const number = document.createElement('b');
  number.className = 'combo-number';
  number.textContent = String(state.combo);
  ui.combo.replaceChildren(word, document.createTextNode(' '), number);
  ui.combo.classList.remove('show');
  void ui.combo.offsetWidth;
  ui.combo.classList.add('show');
}

function tapArrow(id) {
  if (performance.now() < boardClickBlockedUntil) { boardClickBlockedUntil = 0; return; }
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
  const group = ui.board.querySelector('[data-arrow-id="' + id + '"]');
  const sourceLevelTwoLead = state.level === 2 && entry.id === 'c';
  const sourceLevelThreeLead = state.level === 3 && entry.id === 'a';
  const sourceLevelFiveLead = state.level === 5 && SOURCE_LEVEL_FIVE_CLEAR_SEQUENCE[state.cleared] === entry.id;
  const sourceTrailExit = sourceLevelTwoLead || sourceLevelThreeLead || sourceLevelFiveLead;
  if (group) {
    ui.stage.classList.add('exiting');
    const vector = DIRECTIONS[entry.dir];
    const bounds = group.getBoundingClientRect();
    const matrix = ui.board.getScreenCTM();
    const scaleX = Math.max(0.01, Math.hypot(matrix.a, matrix.b));
    const scaleY = Math.max(0.01, Math.hypot(matrix.c, matrix.d));
    const margin = 8;
    const dx = vector.col > 0
      ? (window.innerWidth - bounds.left + margin) / scaleX
      : vector.col < 0 ? -(bounds.right + margin) / scaleX : 0;
    const dy = vector.row > 0
      ? (window.innerHeight - bounds.top + margin) / scaleY
      : vector.row < 0 ? -(bounds.bottom + margin) / scaleY : 0;
    const sourceLevelFiveColors = ['#427eb9', '#c95b66', '#d99037', '#249f6e'];
    const leavingColor = sourceLevelTwoLead ? '#f18f0c' : sourceLevelThreeLead ? COLOR_SETS[state.palette][entry.color] : sourceLevelFiveLead ? sourceLevelFiveColors[entry.color] : state.level <= 3 ? '#171a45' : COLOR_SETS[state.palette][entry.color];
    const path = group.querySelector('.arrow-path');
    const head = group.querySelector('.arrow-head');
    path?.setAttribute('stroke', sourceLevelThreeLead ? '#171a45' : leavingColor);
    head?.setAttribute('fill', leavingColor);
    if (sourceTrailExit && head && path) {
      const [tipX, tipY] = head.getAttribute('points').trim().split(/\s+/)[0].split(',').map(Number);
      const tip = ui.board.createSVGPoint();
      tip.x = tipX; tip.y = tipY;
      const screenTip = tip.matrixTransform(matrix);
      const trailStart = ui.board.createSVGPoint();
      const sourceHeadAdvancePx = sourceLevelThreeLead ? 40 : 0;
      const sourceTrailXAdjustmentPx = sourceLevelThreeLead ? 1 : 0;
      trailStart.x = screenTip.x + vector.col * sourceHeadAdvancePx + sourceTrailXAdjustmentPx;
      trailStart.y = screenTip.y + vector.row * sourceHeadAdvancePx;
      const localTrailStart = trailStart.matrixTransform(matrix.inverse());
      const edge = ui.board.createSVGPoint();
      const stageBounds = ui.stage.getBoundingClientRect();
      edge.x = vector.col < 0 ? stageBounds.left - 1 : vector.col > 0 ? stageBounds.right + 1 : screenTip.x + sourceTrailXAdjustmentPx;
      edge.y = vector.row < 0 ? stageBounds.top + (sourceLevelThreeLead ? 0 : -1) : vector.row > 0 ? stageBounds.bottom + 1 : screenTip.y;
      const localEdge = edge.matrixTransform(matrix.inverse());
      const trail = svgElement('line', {
        class: sourceLevelThreeLead ? 'level-three-exit-trail' : sourceLevelFiveLead ? 'level-five-exit-trail' : 'level-two-exit-trail', x1: localTrailStart.x, y1: localTrailStart.y, x2: localEdge.x, y2: localEdge.y,
        stroke: leavingColor, 'stroke-width': 4.0, 'stroke-linecap': 'round'
      });
      const length = Math.hypot(localEdge.x - localTrailStart.x, localEdge.y - localTrailStart.y);
      trail.style.strokeDasharray = String(length);
      trail.style.strokeDashoffset = String(length);
      if (sourceLevelThreeLead) {
        group.style.opacity = '0';
        ui.board.appendChild(trail);
      } else {
        group.insertBefore(trail, path);
        head.setAttribute('opacity', '0');
      }
      group.classList.add(sourceLevelThreeLead ? 'level-three-exit' : sourceLevelFiveLead ? 'level-five-exit' : 'level-two-exit');
      entry.trailExit = true;
      requestAnimationFrame(() => { trail.style.transition = 'stroke-dashoffset 180ms ease-out'; trail.style.strokeDashoffset = '0'; });
    } else {
      group.setAttribute('transform', 'translate(' + dx + ' ' + dy + ')');
      group.classList.add('leaving');
    }
  }
  const exitDuration = sourceTrailExit ? 760 : 360;
  state.cleared += 1;
  state.combo += 1;
  state.coins += 1;
  audio.playExit(state.combo);
  vibrate(state.combo >= 3 ? [10, 18, 16] : 9);
  if (state.combo >= 2) showCombo();
  updateHUD();
  saveState();
  window.setTimeout(() => {
    entry.cleared = true;
    entry.leaving = false;
    entry.trailExit = false;
    state.busy = false;
    ui.stage.classList.remove('exiting');
    renderBoard();
    if (state.cleared >= state.total) {
      const resultDelay = state.level === 4 ? 1600 : 620;
      window.setTimeout(completeLevel, resultDelay);
    }
  }, exitDuration);
}

function completeLevel() {
  const finished = state.level;
  state.completed = Math.max(state.completed, finished);
  state.level = finished + 1;
  state.coins += 5;
  saveState();
  updateHome();
  audio.playVictory();
  ui.nextButton.querySelector('strong').textContent = 'Level ' + state.level;
  ui.nextButton.querySelector('small').textContent = 'Normal';
  ui.resultHome.textContent = 'Back';
  updateHUD();
  ui.modalLayer.classList.toggle('result-level-three', finished === 3);
  ui.nextButton.onclick = () => { closeModal(); startLevel(state.level); };
  ui.resultHome.onclick = () => { closeModal(); showHome(); };
  showModal('resultModal');
}

function showHint() {
  if (state.hints <= 0) { showToast('No hints left'); return; }
  const active = activeArrows();
  const sourceOrderHint = state.level === 5 && SOURCE_LEVEL_FIVE_CLEAR_SEQUENCE
    .map((id) => active.find((item) => item.id === id))
    .find((item) => item && canExit(item).clear)
    || state.level === 4 && SOURCE_LEVEL_FOUR_CLEAR_SEQUENCE
    .map((id) => active.find((item) => item.id === id))
    .find((item) => item && canExit(item).clear);
  const entry = sourceOrderHint || active.find((item) => canExit(item).clear);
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
  if (level === 5) return SOURCE_LEVEL_FIVE.map((entry) => ({ ...entry, cells: entry.cells.map(([row, col]) => [row, col]), cleared: false, leaving: false, trailExit: false }));
  if (level >= 4) {
    const rotation = (level - 4) % 4;
    return SOURCE_LEVEL_FOUR.map((entry) => rotation ? rotateArrow(entry, rotation, 15) : cloneArrow(entry));
  }
  const templateIndex = (level - 1) % TEMPLATES.length;
  const rotation = Math.floor((level - 1) / TEMPLATES.length) % 4;
  return TEMPLATES[templateIndex].map((entry) => {
    if (!rotation) return cloneArrow(entry);
    return rotateArrow(entry, rotation);
  });
}

function startLevel(level) {
  state.level = Math.max(1, level);
  ui.game.classList.toggle('level-one', state.level === 1);
  ui.game.classList.toggle('level-two', state.level === 2);
  ui.game.classList.toggle('level-three', state.level === 3);
  ui.game.classList.toggle('level-four', state.level >= 4);
  ui.game.classList.toggle('level-five', state.level === 5);
  state.arrows = makePuzzle(state.level);
  state.total = state.level === 5 ? SOURCE_LEVEL_FIVE_INFERRED_TOTAL : state.arrows.length;
  state.cleared = 0;
  state.combo = 0;
  state.busy = false;
  resetBoardView();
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
  ui.modalLayer.classList.toggle('result-open', id === 'resultModal');
  ui.modalLayer.setAttribute('aria-hidden', 'false');
}

function closeModal() {
  ui.modalLayer.classList.remove('open');
  ui.modalLayer.classList.remove('result-open');
  ui.modalLayer.classList.remove('result-level-three');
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
  const resizeBoard = () => { renderBoard(); applyBoardView(); };
  window.addEventListener('resize', resizeBoard);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', resizeBoard);
  bindBoardGestures();
}

function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }

function constrainBoardView() {
  const boardStyle = getComputedStyle(ui.board);
  const boardWidth = parseFloat(boardStyle.width) || 0;
  const boardHeight = parseFloat(boardStyle.height) || 0;
  const maxX = Math.max(0, (boardWidth * boardView.scale - ui.stage.clientWidth) / 2);
  const maxY = Math.max(0, (boardHeight * boardView.scale - ui.stage.clientHeight) / 2);
  boardView.x = clamp(boardView.x, -maxX, maxX);
  boardView.y = clamp(boardView.y, -maxY, maxY);
}

function applyBoardView() {
  constrainBoardView();
  ui.board.style.setProperty('--board-zoom', String(boardView.scale));
  ui.board.style.setProperty('--board-pan-x', boardView.x + 'px');
  ui.board.style.setProperty('--board-pan-y', boardView.y + 'px');
  ui.board.classList.toggle('zoomed', boardView.scale > 1.01);
}

function resetBoardView() {
  boardView.scale = 1;
  boardView.x = 0;
  boardView.y = 0;
  boardPointers.clear();
  boardGesture = null;
  boardClickBlockedUntil = 0;
  applyBoardView();
}

function pointerMidpoint() {
  const points = [...boardPointers.values()];
  return {
    x: points.reduce((sum, point) => sum + point.x, 0) / points.length,
    y: points.reduce((sum, point) => sum + point.y, 0) / points.length
  };
}

function pointerDistance() {
  const points = [...boardPointers.values()];
  return Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
}

function beginPinch() {
  if (boardPointers.size < 2) return;
  const rect = ui.stage.getBoundingClientRect();
  const midpoint = pointerMidpoint();
  boardGesture = {
    type: 'pinch',
    scale: boardView.scale,
    x: boardView.x,
    y: boardView.y,
    distance: Math.max(1, pointerDistance()),
    midpointX: midpoint.x - rect.left,
    midpointY: midpoint.y - rect.top
  };
  boardClickBlockedUntil = performance.now() + 350;
}

function bindBoardGestures() {
  ui.stage.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'touch' && event.pointerType !== 'pen') return;
    boardClickBlockedUntil = 0;
    boardPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (boardPointers.size >= 2) beginPinch();
    else if (boardView.scale > 1.01) {
      boardGesture = {
        type: 'pan',
        x: boardView.x,
        y: boardView.y,
        startX: event.clientX,
        startY: event.clientY,
        moved: false
      };
    }
  });

  ui.stage.addEventListener('pointermove', (event) => {
    if (!boardPointers.has(event.pointerId)) return;
    boardPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (!boardGesture) return;
    if (boardGesture.type === 'pinch' && boardPointers.size >= 2) {
      const rect = ui.stage.getBoundingClientRect();
      const midpoint = pointerMidpoint();
      const midpointX = midpoint.x - rect.left;
      const midpointY = midpoint.y - rect.top;
      const scale = clamp(boardGesture.scale * pointerDistance() / boardGesture.distance, 1, 2.6);
      const contentX = (boardGesture.midpointX - rect.width / 2 - boardGesture.x) / boardGesture.scale;
      const contentY = (boardGesture.midpointY - rect.height / 2 - boardGesture.y) / boardGesture.scale;
      boardView.scale = scale;
      boardView.x = midpointX - rect.width / 2 - contentX * scale;
      boardView.y = midpointY - rect.height / 2 - contentY * scale;
      applyBoardView();
      boardClickBlockedUntil = performance.now() + 350;
      return;
    }
    if (boardGesture.type === 'pan') {
      const dx = event.clientX - boardGesture.startX;
      const dy = event.clientY - boardGesture.startY;
      if (!boardGesture.moved && Math.hypot(dx, dy) < 5) return;
      boardGesture.moved = true;
      boardClickBlockedUntil = performance.now() + 350;
      boardView.x = boardGesture.x + dx;
      boardView.y = boardGesture.y + dy;
      applyBoardView();
    }
  });

  const finishPointer = (event) => {
    const finishedGesture = boardGesture;
    boardPointers.delete(event.pointerId);
    if (finishedGesture?.type === 'pinch') {
      boardClickBlockedUntil = performance.now() + 350;
      if (boardPointers.size === 1) {
        const remaining = [...boardPointers.values()][0];
        boardGesture = { type: 'pan', x: boardView.x, y: boardView.y, startX: remaining.x, startY: remaining.y, moved: true };
      } else boardGesture = null;
    } else {
      if (finishedGesture?.type === 'pan' && finishedGesture.moved) boardClickBlockedUntil = performance.now() + 350;
      boardGesture = null;
    }
  };
  ui.stage.addEventListener('pointerup', finishPointer);
  ui.stage.addEventListener('pointercancel', (event) => {
    boardPointers.delete(event.pointerId);
    boardGesture = null;
    boardClickBlockedUntil = performance.now() + 350;
  });
}

loadState();
bindEvents();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});

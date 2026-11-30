import { GameAudio } from './audio.js';

const SIZE = 8;
const STORAGE_KEY = 'hungry-studio-block-journey-v1';
const JOURNEY_LEVELS = [
  { title: 'Heart of Light', art: 'A warm sunset trail', goals: [{ token: 'heart', icon: '♥', count: 3 }], seeds: [[1, 2, 'heart'], [1, 6, 'heart'], [6, 4, 'heart']] },
  { title: 'Garden Walk', art: 'A quiet garden path', goals: [{ token: 'leaf', icon: '❧', count: 3 }, { token: 'star', icon: '✦', count: 2 }], seeds: [[0, 3, 'leaf'], [3, 0, 'star'], [3, 7, 'star'], [7, 4, 'leaf'], [5, 5, 'leaf']] },
  { title: 'Starlight Sea', art: 'A night beneath the stars', goals: [{ token: 'star', icon: '✦', count: 4 }, { token: 'heart', icon: '♥', count: 2 }], seeds: [[1, 1, 'star'], [1, 6, 'heart'], [4, 3, 'star'], [6, 6, 'heart'], [7, 2, 'star'], [5, 5, 'star']] },
  { title: 'Aurora Peak', art: 'A bright view from the summit', goals: [{ token: 'leaf', icon: '❧', count: 3 }, { token: 'star', icon: '✦', count: 3 }, { token: 'heart', icon: '♥', count: 2 }], seeds: [[0, 2, 'star'], [0, 5, 'heart'], [3, 1, 'leaf'], [3, 6, 'star'], [6, 2, 'heart'], [7, 5, 'leaf'], [5, 4, 'star'], [6, 6, 'leaf']] }
];
const PALETTE = [
  { name: 'cyan', light: '#9cf0ff', main: '#43c9f2', dark: '#1491cb' },
  { name: 'blue', light: '#9db9ff', main: '#6288f8', dark: '#345bd1' },
  { name: 'green', light: '#a4f6a1', main: '#59d66f', dark: '#2ca951' },
  { name: 'orange', light: '#ffd198', main: '#ffad4d', dark: '#e47723' },
  { name: 'yellow', light: '#fff3a5', main: '#ffd953', dark: '#dfa52c' },
  { name: 'red', light: '#ffaaa0', main: '#ff665f', dark: '#d33c3e' },
  { name: 'purple', light: '#e4b1ff', main: '#b674ed', dark: '#8349c9' }
];
const TOKEN_ICONS = { heart: '♥', leaf: '❧', star: '✦' };

function shape(name, cells) {
  const rows = Math.max.apply(null, cells.map((cell) => cell[0])) + 1;
  const cols = Math.max.apply(null, cells.map((cell) => cell[1])) + 1;
  return { name: name, cells: cells, rows: rows, cols: cols };
}

const SHAPES = [
  shape('single', [[0, 0]]),
  shape('domino', [[0, 0], [0, 1]]),
  shape('domino', [[0, 0], [1, 0]]),
  shape('three line', [[0, 0], [0, 1], [0, 2]]),
  shape('three line', [[0, 0], [1, 0], [2, 0]]),
  shape('four line', [[0, 0], [0, 1], [0, 2], [0, 3]]),
  shape('four line', [[0, 0], [1, 0], [2, 0], [3, 0]]),
  shape('five line', [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]]),
  shape('five line', [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]]),
  shape('square', [[0, 0], [0, 1], [1, 0], [1, 1]]),
  shape('rectangle', [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]]),
  shape('rectangle', [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1]]),
  shape('large square', [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]]),
  shape('corner', [[0, 0], [1, 0], [1, 1]]),
  shape('corner', [[0, 1], [1, 0], [1, 1]]),
  shape('corner', [[0, 0], [0, 1], [1, 0]]),
  shape('corner', [[0, 0], [0, 1], [1, 1]]),
  shape('L block', [[0, 0], [1, 0], [2, 0], [2, 1]]),
  shape('L block', [[0, 2], [1, 2], [2, 0], [2, 1], [2, 2]]),
  shape('L block', [[0, 0], [0, 1], [0, 2], [1, 0]]),
  shape('L block', [[0, 0], [0, 1], [0, 2], [1, 2]]),
  shape('T block', [[0, 1], [1, 0], [1, 1], [1, 2]]),
  shape('T block', [[0, 0], [0, 1], [0, 2], [1, 1]]),
  shape('T block', [[0, 0], [1, 0], [1, 1], [2, 0]]),
  shape('T block', [[0, 1], [1, 0], [1, 1], [2, 1]]),
  shape('zigzag', [[0, 0], [0, 1], [1, 1], [1, 2]]),
  shape('zigzag', [[0, 1], [0, 2], [1, 0], [1, 1]]),
  shape('plus', [[0, 1], [1, 0], [1, 1], [1, 2], [2, 1]]),
  shape('five block', [[0, 0], [1, 0], [2, 0], [3, 0], [3, 1]]),
  shape('five block', [[0, 1], [1, 1], [2, 0], [2, 1], [2, 2]])
];

const boardCanvas = document.getElementById('boardCanvas');
const boardContext = boardCanvas.getContext('2d');
const boardFrame = document.getElementById('boardFrame');
const effectCanvas = document.getElementById('effectCanvas');
const effectContext = effectCanvas.getContext('2d');
const effectTextLayer = document.getElementById('effectTextLayer');
const dragPiece = document.getElementById('dragPiece');
const traySlots = Array.from(document.querySelectorAll('.piece-slot'));
const audio = new GameAudio();

const state = {
  board: [],
  pieces: [],
  score: 0,
  best: 0,
  combo: 0,
  selected: null,
  drag: null,
  clearing: null,
  particles: [],
  locked: false,
  gameOver: false,
  mode: 'classic',
  journeyLevel: 0,
  targetsRemaining: {},
  hintShown: true,
  vibration: true,
  boardRect: null,
  cellSize: 0,
  dpr: 1,
  effectDpr: 1,
  lastFrame: 0,
  frameTime: 0
};

const ui = {
  best: document.getElementById('bestScore'),
  score: document.getElementById('scoreValue'),
  comboPill: document.getElementById('comboPill'),
  comboValue: document.getElementById('comboValue'),
  feedback: document.getElementById('boardFeedback'),
  boardHint: document.getElementById('boardHint'),
  bottomNote: document.getElementById('bottomNote'),
  modalLayer: document.getElementById('modalLayer'),
  settingsModal: document.getElementById('settingsModal'),
  helpModal: document.getElementById('helpModal'),
  gameOverModal: document.getElementById('gameOverModal'),
  journeyIntroModal: document.getElementById('journeyIntroModal'),
  journeyLevelTag: document.getElementById('journeyLevelTag'),
  journeyTargets: document.getElementById('journeyTargets'),
  journeyIntroTitle: document.getElementById('journeyIntroTitle'),
  journeyLevelCopy: document.getElementById('journeyLevelCopy'),
  journeyIntroGoals: document.getElementById('journeyIntroGoals'),
  homeScreen: document.getElementById('homeScreen'),
  homeBestScore: document.getElementById('homeBestScore'),
  homeJourneyLevel: document.getElementById('homeJourneyLevel'),
  finalScore: document.getElementById('finalScore'),
  finalBest: document.getElementById('finalBest'),
  recordKicker: document.getElementById('recordKicker'),
  gameOverTitle: document.getElementById('gameOverTitle'),
  playAgainButton: document.getElementById('playAgainButton'),
  nextJourneyButton: document.getElementById('nextJourneyButton'),
  closeResultButton: document.getElementById('closeResultButton'),
  toast: document.getElementById('toast'),
  musicToggle: document.getElementById('musicToggle'),
  soundToggle: document.getElementById('soundToggle'),
  vibrationToggle: document.getElementById('vibrationToggle')
};

function emptyBoard() {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function cssColor(palette) {
  return '--light:' + palette.light + ';--main:' + palette.main + ';--dark:' + palette.dark;
}

function loadSavedState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    state.best = Number.isFinite(saved.best) ? Math.max(0, saved.best) : 0;
    state.journeyLevel = Number.isFinite(saved.journeyLevel) ? Math.max(0, Math.floor(saved.journeyLevel)) : 0;
    state.vibration = saved.vibration !== false;
    audio.setMusicEnabled(saved.music !== false);
    audio.setEffectsEnabled(saved.sound !== false);
    setToggle(ui.musicToggle, saved.music !== false);
    setToggle(ui.soundToggle, saved.sound !== false);
    setToggle(ui.vibrationToggle, state.vibration);
  } catch (error) {
    state.best = 0;
    state.vibration = true;
    audio.setMusicEnabled(true);
    audio.setEffectsEnabled(true);
    setToggle(ui.musicToggle, true);
    setToggle(ui.soundToggle, true);
    setToggle(ui.vibrationToggle, true);
  }
  ui.best.textContent = String(state.best);
  ui.homeBestScore.textContent = String(state.best);
  ui.homeJourneyLevel.textContent = String(state.journeyLevel + 1);
}

function savePreferences() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      best: state.best,
      journeyLevel: state.journeyLevel,
      music: audio.musicEnabled,
      sound: audio.effectsEnabled,
      vibration: state.vibration
    }));
  } catch (error) {}
}

function setToggle(button, enabled) {
  button.setAttribute('aria-checked', enabled ? 'true' : 'false');
}

function randomPiece() {
  const selectedShape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
  return {
    shape: selectedShape,
    color: Math.floor(Math.random() * PALETTE.length)
  };
}

function randomPieces() {
  state.pieces = [randomPiece(), randomPiece(), randomPiece()];
  state.selected = null;
  renderTray();
}

function pathRoundRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawCube(ctx, x, y, size, palette, alpha, scale, token) {
  const opacity = alpha === undefined ? 1 : alpha;
  const shrink = scale === undefined ? 1 : scale;
  const inset = (size * (1 - shrink)) / 2;
  const px = x + inset;
  const py = y + inset;
  const side = size - inset * 2;
  if (side < 1) return;
  const radius = Math.max(1, side * 0.025);
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.shadowColor = 'rgba(77, 58, 34, .18)';
  ctx.shadowBlur = Math.max(1, side * .035);
  ctx.shadowOffsetY = Math.max(1, side * .02);
  pathRoundRect(ctx, px + 1, py + 1, side - 2, side - 2, radius);
  ctx.fillStyle = palette.main;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.lineWidth = Math.max(.7, side * .018);
  ctx.strokeStyle = 'rgba(91, 72, 46, .19)';
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.16)';
  ctx.fillRect(px + 2, py + 2, Math.max(1, side - 4), Math.max(1.5, side * .08));
  ctx.fillStyle = 'rgba(64,48,26,.12)';
  ctx.fillRect(px + 2, py + side - Math.max(3, side * .09), Math.max(1, side - 4), Math.max(1, side * .06));
  if (token) {
    ctx.lineWidth = Math.max(1, side * .045);
    ctx.strokeStyle = 'rgba(255, 248, 203, .92)';
    pathRoundRect(ctx, px + 2, py + 2, side - 4, side - 4, Math.max(1, side * .07));
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 250, 231, .96)';
    ctx.font = '900 ' + Math.max(10, side * .45) + 'px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(93, 63, 30, .25)';
    ctx.shadowBlur = 2;
    ctx.fillText(TOKEN_ICONS[token] || '✦', px + side / 2, py + side / 2 + .5);
  }
  ctx.restore();
}

function isClearingCell(row, col) {
  return state.clearing && state.clearing.cells.has(row + ',' + col);
}

function drawBoard(now) {
  const rect = boardCanvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  state.boardRect = rect;
  state.cellSize = rect.width / SIZE;
  const width = Math.round(rect.width * state.dpr);
  const height = Math.round(rect.height * state.dpr);
  if (boardCanvas.width !== width || boardCanvas.height !== height) {
    boardCanvas.width = width;
    boardCanvas.height = height;
  }
  boardContext.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  boardContext.clearRect(0, 0, rect.width, rect.height);

  const cell = state.cellSize;
  const gap = Math.max(2, cell * .067);
  const clearingProgress = state.clearing ? clamp((now - state.clearing.start) / state.clearing.duration, 0, 1) : 0;

  boardContext.fillStyle = '#d8ccb6';
  boardContext.fillRect(0, 0, rect.width, rect.height);
  for (let row = 0; row < SIZE; row += 1) {
    for (let col = 0; col < SIZE; col += 1) {
      const x = col * cell + gap / 2;
      const y = row * cell + gap / 2;
      const side = cell - gap;
      const clearing = isClearingCell(row, col);
      const scale = clearing ? 1 - clearingProgress * .35 : 1;
      const alpha = clearing ? 1 - clearingProgress * .88 : 1;
      const value = state.board[row][col];

      if (value) {
        drawCube(boardContext, x, y, side, PALETTE[value.color], alpha, scale, value.token);
      } else {
        pathRoundRect(boardContext, x + .5, y + .5, side - 1, side - 1, Math.max(2, side * .13));
        boardContext.fillStyle = '#e9dfcd';
        boardContext.fill();
        boardContext.lineWidth = 1;
        boardContext.strokeStyle = 'rgba(105, 85, 58, .14)';
        boardContext.stroke();
      }
    }
  }

  if (state.clearing && clearingProgress < .76) {
    const glow = Math.sin(clearingProgress * Math.PI / .76) * .24;
    boardContext.save();
    boardContext.fillStyle = 'rgba(255, 246, 201, ' + Math.max(0, glow) + ')';
    state.clearing.rows.forEach((row) => boardContext.fillRect(0, row * cell, rect.width, cell));
    state.clearing.cols.forEach((col) => boardContext.fillRect(col * cell, 0, cell, rect.height));
    boardContext.restore();
  }

  drawPlacementPreview();
}

function drawPlacementPreview() {
  const drag = state.drag;
  if (!drag || !drag.moved || drag.hoverRow < 0 || drag.hoverCol < 0) return;
  const piece = state.pieces[drag.slot];
  if (!piece) return;
  const valid = canPlace(piece.shape, drag.hoverRow, drag.hoverCol);
  const lines = valid ? findLines(piece.shape, drag.hoverRow, drag.hoverCol) : { rows: [], cols: [] };
  const cell = state.cellSize;
  const gap = Math.max(2, cell * .067);
  boardContext.save();
  if (valid) {
    boardContext.fillStyle = 'rgba(140, 232, 255, .14)';
    lines.rows.forEach((row) => boardContext.fillRect(0, row * cell, cell * SIZE, cell));
    lines.cols.forEach((col) => boardContext.fillRect(col * cell, 0, cell, cell * SIZE));
  }
  piece.shape.cells.forEach((position) => {
    const row = drag.hoverRow + position[0];
    const col = drag.hoverCol + position[1];
    if (row < 0 || row >= SIZE || col < 0 || col >= SIZE) return;
    const x = col * cell + gap / 2;
    const y = row * cell + gap / 2;
    drawCube(boardContext, x, y, cell - gap, PALETTE[piece.color], valid ? .56 : .24, valid ? .94 : .9);
    if (!valid) {
      boardContext.strokeStyle = 'rgba(255, 140, 125, .78)';
      boardContext.lineWidth = 1.5;
      boardContext.strokeRect(x + 2, y + 2, cell - gap - 4, cell - gap - 4);
    }
  });
  boardContext.restore();
}

function resizeCanvases() {
  state.dpr = Math.min(2, window.devicePixelRatio || 1);
  state.effectDpr = state.dpr;
  resizeEffectCanvas();
  drawBoard(performance.now());
  renderTray();
  if (state.drag && state.drag.moved) {
    updateDragGhost(state.drag.lastX, state.drag.lastY);
  }
}

function resizeEffectCanvas() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const pixelWidth = Math.round(width * state.effectDpr);
  const pixelHeight = Math.round(height * state.effectDpr);
  if (effectCanvas.width !== pixelWidth || effectCanvas.height !== pixelHeight) {
    effectCanvas.width = pixelWidth;
    effectCanvas.height = pixelHeight;
  }
  effectContext.setTransform(state.effectDpr, 0, 0, state.effectDpr, 0, 0);
}

function buildMiniPiece(piece, slot) {
  const grid = document.createElement('span');
  grid.className = 'mini-piece';
  const cell = Math.floor(Math.min(
    25,
    (slot.clientWidth - 28) / piece.shape.cols,
    (slot.clientHeight - 22) / piece.shape.rows
  ));
  const pieceCell = Math.max(13, cell);
  grid.style.setProperty('--piece-cell', pieceCell + 'px');
  grid.style.gridTemplateColumns = 'repeat(' + piece.shape.cols + ', var(--piece-cell))';
  grid.style.gridTemplateRows = 'repeat(' + piece.shape.rows + ', var(--piece-cell))';
  grid.style.width = piece.shape.cols * pieceCell + (piece.shape.cols - 1) * 3 + 'px';
  grid.style.height = piece.shape.rows * pieceCell + (piece.shape.rows - 1) * 3 + 'px';
  piece.shape.cells.forEach((position) => {
    const cube = document.createElement('span');
    cube.className = 'mini-cube';
    cube.style.gridRow = String(position[0] + 1);
    cube.style.gridColumn = String(position[1] + 1);
    cube.style.cssText += ';' + cssColor(PALETTE[piece.color]);
    grid.appendChild(cube);
  });
  return grid;
}

function renderTray() {
  traySlots.forEach((slot, index) => {
    const piece = state.pieces[index];
    slot.replaceChildren();
    slot.classList.toggle('selected', state.selected === index);
    slot.classList.remove('drag-source');
    slot.classList.toggle('unplayable', Boolean(piece && !canPlaceAnywhere(piece.shape)));
    slot.disabled = !piece || state.gameOver;
    if (!piece) {
      slot.setAttribute('aria-label', 'Block ' + (index + 1) + ' used');
      return;
    }
    slot.setAttribute('aria-label', 'Block ' + (index + 1) + ': ' + piece.shape.name + ', ' + PALETTE[piece.color].name);
    slot.appendChild(buildMiniPiece(piece, slot));
  });
}

function canPlace(candidateShape, row, col) {
  for (const position of candidateShape.cells) {
    const targetRow = row + position[0];
    const targetCol = col + position[1];
    if (targetRow < 0 || targetRow >= SIZE || targetCol < 0 || targetCol >= SIZE) return false;
    if (state.board[targetRow][targetCol]) return false;
  }
  return true;
}

function canPlaceAnywhere(candidateShape) {
  for (let row = 0; row < SIZE; row += 1) {
    for (let col = 0; col < SIZE; col += 1) {
      if (canPlace(candidateShape, row, col)) return true;
    }
  }
  return false;
}

function findLines(candidateShape, row, col) {
  const occupied = new Set(candidateShape.cells.map((position) => (row + position[0]) + ',' + (col + position[1])));
  const fullRows = [];
  const fullCols = [];
  for (let boardRow = 0; boardRow < SIZE; boardRow += 1) {
    let full = true;
    for (let boardCol = 0; boardCol < SIZE; boardCol += 1) {
      if (!state.board[boardRow][boardCol] && !occupied.has(boardRow + ',' + boardCol)) {
        full = false;
        break;
      }
    }
    if (full) fullRows.push(boardRow);
  }
  for (let boardCol = 0; boardCol < SIZE; boardCol += 1) {
    let full = true;
    for (let boardRow = 0; boardRow < SIZE; boardRow += 1) {
      if (!state.board[boardRow][boardCol] && !occupied.has(boardRow + ',' + boardCol)) {
        full = false;
        break;
      }
    }
    if (full) fullCols.push(boardCol);
  }
  return { rows: fullRows, cols: fullCols };
}

function updateScore(delta) {
  state.score += delta;
  ui.score.textContent = String(state.score);
  ui.score.classList.remove('bump');
  void ui.score.offsetWidth;
  ui.score.classList.add('bump');
  window.setTimeout(() => ui.score.classList.remove('bump'), 150);
  if (state.score > state.best) {
    state.best = state.score;
    ui.best.textContent = String(state.best);
    savePreferences();
  }
}

function updateComboDisplay() {
  if (state.combo >= 2) {
    ui.comboPill.hidden = false;
    ui.comboValue.textContent = 'COMBO ' + state.combo;
  } else {
    ui.comboPill.hidden = true;
  }
}

function finishPiece(slotIndex, row, col) {
  if (state.locked || state.gameOver) return;
  const piece = state.pieces[slotIndex];
  if (!piece || !canPlace(piece.shape, row, col)) {
    invalidMove();
    return;
  }

  for (const position of piece.shape.cells) {
    state.board[row + position[0]][col + position[1]] = { color: piece.color };
  }
  state.pieces[slotIndex] = null;
  state.selected = null;
  state.hintShown = false;
  ui.boardHint.classList.add('is-hidden');
  state.locked = true;
  audio.unlock();
  audio.playPlace();
  vibrate(9);
  updateScore(piece.shape.cells.length);

  const fullLines = findLines(emptyShape(), 0, 0);
  const lineCount = fullLines.rows.length + fullLines.cols.length;
  if (lineCount > 0) {
    state.combo += 1;
    updateComboDisplay();
    const bonus = lineCount * SIZE * 10 + Math.max(0, state.combo - 1) * 10;
    const clearCells = new Set();
    fullLines.rows.forEach((clearRow) => {
      for (let clearCol = 0; clearCol < SIZE; clearCol += 1) clearCells.add(clearRow + ',' + clearCol);
    });
    fullLines.cols.forEach((clearCol) => {
      for (let clearRow = 0; clearRow < SIZE; clearRow += 1) clearCells.add(clearRow + ',' + clearCol);
    });
    const collected = {};
    if (state.mode === 'journey') {
      clearCells.forEach((key) => {
        const [targetRow, targetCol] = key.split(',').map(Number);
        const token = state.board[targetRow][targetCol] && state.board[targetRow][targetCol].token;
        if (token && state.targetsRemaining[token] > 0) collected[token] = (collected[token] || 0) + 1;
      });
    }
    state.clearing = {
      cells: clearCells,
      rows: fullLines.rows,
      cols: fullLines.cols,
      duration: 250,
      start: performance.now(),
      bonus: bonus,
      streak: state.combo,
      lines: lineCount,
      collected: collected
    };
    spawnClearParticles(clearCells);
    floatScore(bonus);
    boardFrame.classList.add('glow');
    window.setTimeout(() => boardFrame.classList.remove('glow'), 310);
    if (lineCount >= 2) shakeBoard();
    audio.playClear(lineCount, state.combo);
    if (state.combo >= 2) window.setTimeout(() => audio.playCombo(state.combo), 130);
    startAnimationLoop();
  } else {
    state.combo = 0;
    updateComboDisplay();
    state.locked = false;
    drawBoard(performance.now());
    settleTrayAfterMove();
  }
  renderTray();
}

function emptyShape() {
  return { cells: [] };
}

function completeClear() {
  if (!state.clearing) return;
  const completed = state.clearing;
  completed.cells.forEach((key) => {
    const parts = key.split(',');
    state.board[Number(parts[0])][Number(parts[1])] = null;
  });
  state.clearing = null;
  updateScore(completed.bonus);
  if (state.mode === 'journey') {
    Object.entries(completed.collected || {}).forEach(([token, amount]) => {
      state.targetsRemaining[token] = Math.max(0, (state.targetsRemaining[token] || 0) - amount);
    });
    renderJourneyTargets();
  }
  if (completed.streak >= 2) {
    showFeedback('COMBO ' + completed.streak, completed.lines >= 2 ? 'Good!' : '');
  } else if (completed.lines >= 2) {
    showFeedback('NICE CLEAR', 'Good!');
  }
  vibrate(completed.lines >= 2 ? [13, 24, 20] : 16);
  state.locked = false;
  drawBoard(performance.now());
  if (state.mode === 'journey' && Object.values(state.targetsRemaining).every((amount) => amount <= 0)) {
    finishJourneyLevel();
    return;
  }
  settleTrayAfterMove();
}

function currentJourneyLevel() {
  return JOURNEY_LEVELS[state.journeyLevel % JOURNEY_LEVELS.length];
}

function renderJourneyTargets() {
  const level = currentJourneyLevel();
  ui.journeyTargets.replaceChildren();
  level.goals.forEach((goal) => {
    const target = document.createElement('span');
    target.className = 'journey-target' + (state.targetsRemaining[goal.token] <= 0 ? ' done' : '');
    target.textContent = goal.icon + ' ' + Math.max(0, state.targetsRemaining[goal.token] || 0);
    ui.journeyTargets.appendChild(target);
  });
}

function openJourneyIntro() {
  const level = currentJourneyLevel();
  ui.homeScreen.classList.add('is-hidden');
  ui.journeyIntroTitle.textContent = level.title;
  ui.journeyLevelCopy.textContent = 'Level ' + (state.journeyLevel + 1) + ' · ' + level.art + '. Clear lines that cross glowing pieces.';
  ui.journeyIntroGoals.replaceChildren();
  level.goals.forEach((goal) => {
    const chip = document.createElement('span');
    chip.className = 'journey-goal-chip';
    chip.textContent = goal.icon + ' ' + goal.count;
    ui.journeyIntroGoals.appendChild(chip);
  });
  showModal('journeyIntroModal');
}

function finishJourneyLevel() {
  const completedLevel = state.journeyLevel + 1;
  state.gameOver = true;
  state.selected = null;
  state.drag = null;
  renderTray();
  state.journeyLevel += 1;
  savePreferences();
  ui.homeJourneyLevel.textContent = String(state.journeyLevel + 1);
  audio.playVictory();
  showFeedback('WELL DONE!', 'Journey level complete');
  ui.gameOverTitle.textContent = 'Level complete';
  ui.recordKicker.textContent = 'JOURNEY · LEVEL ' + completedLevel;
  ui.finalScore.textContent = String(state.score);
  ui.finalBest.textContent = String(state.best);
  ui.playAgainButton.hidden = true;
  ui.nextJourneyButton.hidden = false;
  ui.closeResultButton.textContent = 'Back to journey';
  window.setTimeout(() => showModal('gameOverModal'), 430);
}

function settleTrayAfterMove() {
  if (state.pieces.every((piece) => !piece)) {
    randomPieces();
  } else {
    renderTray();
  }
  if (!hasAvailableMove()) endGame();
}

function hasAvailableMove() {
  return state.pieces.some((piece) => piece && canPlaceAnywhere(piece.shape));
}

function endGame() {
  if (state.gameOver || state.locked) return;
  state.gameOver = true;
  state.combo = 0;
  state.selected = null;
  state.drag = null;
  updateComboDisplay();
  renderTray();
  audio.playGameOver();
  ui.finalScore.textContent = String(state.score);
  ui.finalBest.textContent = String(state.best);
  ui.gameOverTitle.textContent = state.mode === 'journey' ? 'No more moves' : 'No more moves';
  ui.recordKicker.textContent = state.mode === 'journey' ? 'JOURNEY · TRY AGAIN' : state.score > 0 && state.score === state.best ? 'NEW BEST SCORE' : 'ROUND COMPLETE';
  ui.playAgainButton.hidden = false;
  ui.nextJourneyButton.hidden = true;
  ui.playAgainButton.textContent = state.mode === 'journey' ? 'Retry level' : 'Play again';
  ui.closeResultButton.textContent = state.mode === 'journey' ? 'Back to journey' : 'Back to board';
  window.setTimeout(() => showModal('gameOverModal'), 260);
}

function startNewGame(mode, preserveHome) {
  state.mode = mode || state.mode || 'classic';
  if (preserveHome) ui.homeScreen.classList.remove('is-hidden');
  else ui.homeScreen.classList.add('is-hidden');
  closeModal();
  state.board = emptyBoard();
  state.score = 0;
  state.combo = 0;
  state.selected = null;
  state.drag = null;
  state.clearing = null;
  state.particles = [];
  state.locked = false;
  state.gameOver = false;
  state.hintShown = true;
  ui.score.textContent = '0';
  ui.boardHint.classList.remove('is-hidden');
  ui.bottomNote.textContent = 'Complete a row or column to clear blocks';
  ui.playAgainButton.hidden = false;
  ui.nextJourneyButton.hidden = true;
  ui.gameOverTitle.textContent = 'No more moves';
  ui.playAgainButton.textContent = state.mode === 'journey' ? 'Retry level' : 'Play again';
  ui.closeResultButton.textContent = state.mode === 'journey' ? 'Back to journey' : 'Back to board';
  if (state.mode === 'journey') {
    const level = currentJourneyLevel();
    state.targetsRemaining = Object.fromEntries(level.goals.map((goal) => [goal.token, goal.count]));
    level.seeds.forEach(([row, col, token], index) => {
      state.board[row][col] = { color: index % PALETTE.length, token: token };
    });
    ui.journeyLevelTag.textContent = 'LEVEL ' + (state.journeyLevel + 1) + ' · ' + level.title.toUpperCase();
    ui.journeyLevelTag.hidden = false;
    ui.journeyTargets.hidden = false;
    renderJourneyTargets();
    ui.bottomNote.textContent = 'Clear a line with a glowing piece to collect it';
  } else {
    state.targetsRemaining = {};
    ui.journeyLevelTag.hidden = true;
    ui.journeyTargets.hidden = true;
  }
  ui.homeBestScore.textContent = String(state.best);
  ui.homeJourneyLevel.textContent = String(state.journeyLevel + 1);
  updateComboDisplay();
  randomPieces();
  drawBoard(performance.now());
  effectContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
}

function invalidMove() {
  audio.playInvalid();
  vibrate(13);
  boardFrame.classList.remove('shake');
  void boardFrame.offsetWidth;
  boardFrame.classList.add('shake');
  showToast('That block does not fit there');
}

function vibrate(pattern) {
  if (!state.vibration || !navigator.vibrate) return;
  try {
    navigator.vibrate(pattern);
  } catch (error) {}
}

function showFeedback(main, sub) {
  ui.feedback.replaceChildren();
  const mainText = document.createElement('span');
  mainText.className = 'feedback-main';
  mainText.textContent = main;
  ui.feedback.appendChild(mainText);
  if (sub) {
    const subText = document.createElement('span');
    subText.className = 'feedback-sub';
    subText.textContent = sub;
    ui.feedback.appendChild(subText);
  }
  ui.feedback.classList.remove('show');
  void ui.feedback.offsetWidth;
  ui.feedback.classList.add('show');
}

function showToast(message) {
  ui.toast.textContent = message;
  ui.toast.classList.add('visible');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => ui.toast.classList.remove('visible'), 1650);
}

function shakeBoard() {
  boardFrame.classList.remove('shake');
  void boardFrame.offsetWidth;
  boardFrame.classList.add('shake');
}

function floatScore(points) {
  const rect = boardCanvas.getBoundingClientRect();
  const item = document.createElement('span');
  item.className = 'score-float';
  item.textContent = '+' + points;
  item.style.left = rect.left + rect.width * .72 + 'px';
  item.style.top = rect.top + rect.height * .55 + 'px';
  effectTextLayer.appendChild(item);
  window.setTimeout(() => item.remove(), 950);
}

function spawnClearParticles(cells) {
  if (!state.boardRect) return;
  const rect = state.boardRect;
  const cell = state.cellSize;
  cells.forEach((key) => {
    const parts = key.split(',');
    const row = Number(parts[0]);
    const col = Number(parts[1]);
    const value = state.board[row][col];
    const color = value ? PALETTE[value.color].light : '#fff';
    const originX = rect.left + (col + .5) * cell;
    const originY = rect.top + (row + .5) * cell;
    for (let i = 0; i < 2; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 38 + Math.random() * 130;
      state.particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 24,
        gravity: 220,
        size: 2.2 + Math.random() * 3.3,
        color: color,
        life: .42 + Math.random() * .2,
        age: 0
      });
    }
  });
}

function startAnimationLoop() {
  if (state.lastFrame) return;
  state.lastFrame = window.requestAnimationFrame(animationFrame);
}

function animationFrame(timestamp) {
  const now = timestamp || performance.now();
  const delta = state.frameTime ? Math.min(.04, (now - state.frameTime) / 1000) : .016;
  state.frameTime = now;
  if (state.clearing) {
    drawBoard(now);
    if (now - state.clearing.start >= state.clearing.duration) completeClear();
  }
  drawParticles(delta);
  if (state.clearing || state.particles.length) {
    state.lastFrame = window.requestAnimationFrame(animationFrame);
  } else {
    state.lastFrame = 0;
    state.frameTime = 0;
  }
}

function drawParticles(delta) {
  const width = window.innerWidth;
  const height = window.innerHeight;
  effectContext.clearRect(0, 0, width, height);
  for (let index = state.particles.length - 1; index >= 0; index -= 1) {
    const particle = state.particles[index];
    particle.age += delta;
    if (particle.age >= particle.life) {
      state.particles.splice(index, 1);
      continue;
    }
    particle.x += particle.vx * delta;
    particle.y += particle.vy * delta;
    particle.vy += particle.gravity * delta;
    const alpha = 1 - particle.age / particle.life;
    effectContext.globalAlpha = alpha;
    effectContext.fillStyle = particle.color;
    effectContext.shadowColor = particle.color;
    effectContext.shadowBlur = 6;
    effectContext.fillRect(particle.x - particle.size / 2, particle.y - particle.size / 2, particle.size, particle.size);
  }
  effectContext.globalAlpha = 1;
  effectContext.shadowBlur = 0;
}

function clearDragGhost() {
  dragPiece.classList.remove('active');
  dragPiece.replaceChildren();
}

function prepareDragGhost(piece) {
  const grid = document.createElement('span');
  grid.className = 'drag-grid';
  grid.style.gridTemplateColumns = 'repeat(' + piece.shape.cols + ', var(--piece-cell))';
  grid.style.gridTemplateRows = 'repeat(' + piece.shape.rows + ', var(--piece-cell))';
  grid.style.width = piece.shape.cols * state.cellSize + (piece.shape.cols - 1) * 3 + 'px';
  grid.style.height = piece.shape.rows * state.cellSize + (piece.shape.rows - 1) * 3 + 'px';
  piece.shape.cells.forEach((position) => {
    const cube = document.createElement('span');
    cube.className = 'drag-cube';
    cube.style.gridRow = String(position[0] + 1);
    cube.style.gridColumn = String(position[1] + 1);
    cube.style.cssText += ';' + cssColor(PALETTE[piece.color]);
    grid.appendChild(cube);
  });
  dragPiece.replaceChildren(grid);
  dragPiece.style.setProperty('--piece-cell', state.cellSize + 'px');
  dragPiece.classList.add('active');
}

function updateDragAtPointer(event) {
  const drag = state.drag;
  if (!drag || !state.boardRect) return;
  drag.lastX = event.clientX;
  drag.lastY = event.clientY;
  const rect = state.boardRect;
  const inside = event.clientX >= rect.left - 30 && event.clientX <= rect.right + 30 &&
    event.clientY >= rect.top - 30 && event.clientY <= rect.bottom + 30;
  if (!inside) {
    drag.hoverRow = -1;
    drag.hoverCol = -1;
    drawBoard(performance.now());
    return;
  }
  drag.hoverRow = Math.floor((event.clientY - rect.top) / state.cellSize) - drag.offsetRow;
  drag.hoverCol = Math.floor((event.clientX - rect.left) / state.cellSize) - drag.offsetCol;
  const piece = state.pieces[drag.slot];
  drag.valid = Boolean(piece && canPlace(piece.shape, drag.hoverRow, drag.hoverCol));
  updateDragGhost(event.clientX, event.clientY);
  drawBoard(performance.now());
}

function updateDragGhost(clientX, clientY) {
  const drag = state.drag;
  if (!drag || !drag.moved) return;
  const lift = drag.pointerType === 'touch' ? 66 : 28;
  const x = clientX - (drag.offsetCol + .5) * state.cellSize;
  const y = clientY - lift - (drag.offsetRow + .5) * state.cellSize;
  dragPiece.style.left = x + 'px';
  dragPiece.style.top = y + 'px';
}

function onPiecePointerDown(event) {
  if (event.button !== undefined && event.button !== 0) return;
  if (state.locked || state.gameOver) return;
  const slot = event.currentTarget;
  const slotIndex = Number(slot.dataset.slot);
  const piece = state.pieces[slotIndex];
  if (!piece) return;
  event.preventDefault();
  audio.unlock();
  const mini = slot.querySelector('.mini-piece');
  const rect = mini ? mini.getBoundingClientRect() : slot.getBoundingClientRect();
  const miniCellWidth = rect.width / piece.shape.cols;
  const miniCellHeight = rect.height / piece.shape.rows;
  const offsetCol = clamp(Math.floor((event.clientX - rect.left) / miniCellWidth), 0, piece.shape.cols - 1);
  const offsetRow = clamp(Math.floor((event.clientY - rect.top) / miniCellHeight), 0, piece.shape.rows - 1);
  state.drag = {
    slot: slotIndex,
    pointerId: event.pointerId,
    pointerType: event.pointerType,
    startX: event.clientX,
    startY: event.clientY,
    lastX: event.clientX,
    lastY: event.clientY,
    offsetRow: offsetRow,
    offsetCol: offsetCol,
    moved: false,
    valid: false,
    hoverRow: -1,
    hoverCol: -1
  };
  state.selected = null;
  slot.classList.remove('selected');
  slot.setPointerCapture(event.pointerId);
  audio.playSelect();
}

function onPointerMove(event) {
  if (!state.drag || event.pointerId !== state.drag.pointerId) return;
  event.preventDefault();
  const deltaX = event.clientX - state.drag.startX;
  const deltaY = event.clientY - state.drag.startY;
  if (!state.drag.moved && Math.hypot(deltaX, deltaY) > 6) {
    state.drag.moved = true;
    const piece = state.pieces[state.drag.slot];
    if (piece) prepareDragGhost(piece);
    traySlots[state.drag.slot].classList.add('drag-source');
  }
  if (state.drag.moved) updateDragAtPointer(event);
}

function onPointerUp(event) {
  if (!state.drag || (event.pointerId !== undefined && event.pointerId !== state.drag.pointerId)) return;
  const drag = state.drag;
  if (drag.moved) updateDragAtPointer(event);
  state.drag = null;
  clearDragGhost();
  traySlots[drag.slot].classList.remove('drag-source');
  if (!drag.moved) {
    state.selected = drag.slot;
    renderTray();
    ui.bottomNote.textContent = 'Tap an open space or drag the block';
    return;
  }
  if (drag.valid && !state.locked) {
    finishPiece(drag.slot, drag.hoverRow, drag.hoverCol);
  } else if (event.clientX >= state.boardRect.left && event.clientX <= state.boardRect.right &&
    event.clientY >= state.boardRect.top && event.clientY <= state.boardRect.bottom) {
    invalidMove();
  }
  drawBoard(performance.now());
}

function onPointerCancel(event) {
  if (!state.drag || (event.pointerId !== undefined && event.pointerId !== state.drag.pointerId)) return;
  const slot = state.drag.slot;
  state.drag = null;
  clearDragGhost();
  traySlots[slot].classList.remove('drag-source');
  renderTray();
  drawBoard(performance.now());
}

function onBoardPointerDown(event) {
  if (state.selected === null || state.locked || state.gameOver) return;
  if (event.button !== undefined && event.button !== 0) return;
  event.preventDefault();
  audio.unlock();
  const piece = state.pieces[state.selected];
  const rect = boardCanvas.getBoundingClientRect();
  const targetRow = Math.floor((event.clientY - rect.top) / state.cellSize);
  const targetCol = Math.floor((event.clientX - rect.left) / state.cellSize);
  const row = targetRow - Math.floor((piece.shape.rows - 1) / 2);
  const col = targetCol - Math.floor((piece.shape.cols - 1) / 2);
  const slot = state.selected;
  if (canPlace(piece.shape, row, col)) finishPiece(slot, row, col);
  else invalidMove();
}

function showModal(id) {
  [ui.settingsModal, ui.helpModal, ui.journeyIntroModal, ui.gameOverModal].forEach((modal) => {
    modal.hidden = modal.id !== id;
  });
  ui.modalLayer.classList.add('open');
  ui.modalLayer.setAttribute('aria-hidden', 'false');
}

function closeModal(returnHome) {
  ui.modalLayer.classList.remove('open');
  ui.modalLayer.setAttribute('aria-hidden', 'true');
  [ui.settingsModal, ui.helpModal, ui.journeyIntroModal, ui.gameOverModal].forEach((modal) => { modal.hidden = true; });
  if (returnHome) ui.homeScreen.classList.remove('is-hidden');
}

function togglePreference(button, change) {
  audio.unlock();
  audio.playTap();
  change();
  const checked = button.getAttribute('aria-checked') !== 'true';
  setToggle(button, checked);
  savePreferences();
}

function bindEvents() {
  traySlots.forEach((slot) => slot.addEventListener('pointerdown', onPiecePointerDown));
  window.addEventListener('pointermove', onPointerMove, { passive: false });
  window.addEventListener('pointerup', onPointerUp, { passive: false });
  window.addEventListener('pointercancel', onPointerCancel, { passive: false });
  boardCanvas.addEventListener('pointerdown', onBoardPointerDown);
  document.getElementById('startClassicButton').addEventListener('click', () => {
    audio.unlock();
    audio.playTap();
    startNewGame('classic');
  });
  document.getElementById('startJourneyButton').addEventListener('click', () => {
    audio.unlock();
    audio.playTap();
    openJourneyIntro();
  });
  document.getElementById('beginJourneyButton').addEventListener('click', () => {
    audio.unlock();
    audio.playTap();
    startNewGame('journey');
  });
  document.getElementById('settingsButton').addEventListener('click', () => {
    audio.unlock();
    audio.playTap();
    showModal('settingsModal');
  });
  document.getElementById('settingsNewGame').addEventListener('click', () => {
    audio.unlock();
    audio.playTap();
    startNewGame();
  });
  document.getElementById('howToButton').addEventListener('click', () => {
    audio.playTap();
    showModal('helpModal');
  });
  document.getElementById('playAgainButton').addEventListener('click', () => {
    audio.unlock();
    audio.playTap();
    startNewGame();
  });
  ui.nextJourneyButton.addEventListener('click', () => {
    audio.unlock();
    audio.playTap();
    startNewGame('journey');
  });
  ui.closeResultButton.addEventListener('click', () => {
    audio.playTap();
    closeModal();
    if (state.mode === 'journey') ui.homeScreen.classList.remove('is-hidden');
  });
  document.querySelectorAll('[data-close]').forEach((button) => button.addEventListener('click', () => {
    audio.playTap();
    closeModal(!ui.journeyIntroModal.hidden);
  }));
  ui.modalLayer.addEventListener('click', (event) => {
    if (event.target === ui.modalLayer && !state.gameOver) closeModal(!ui.journeyIntroModal.hidden);
  });
  ui.musicToggle.addEventListener('click', () => {
    togglePreference(ui.musicToggle, () => audio.setMusicEnabled(!audio.musicEnabled));
  });
  ui.soundToggle.addEventListener('click', () => {
    togglePreference(ui.soundToggle, () => audio.setEffectsEnabled(!audio.effectsEnabled));
  });
  ui.vibrationToggle.addEventListener('click', () => {
    togglePreference(ui.vibrationToggle, () => { state.vibration = !state.vibration; });
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (ui.modalLayer.classList.contains('open')) closeModal(!ui.journeyIntroModal.hidden);
      else if (state.selected !== null) {
        state.selected = null;
        renderTray();
      }
    }
  });
  window.addEventListener('resize', resizeCanvases);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', resizeCanvases);
}

function boot() {
  loadSavedState();
  bindEvents();
  state.dpr = Math.min(2, window.devicePixelRatio || 1);
  state.effectDpr = state.dpr;
  startNewGame('classic', true);
  resizeCanvases();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
  }
}

boot();

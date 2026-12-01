import { GameAudio } from './audio.js';

const SIZE = 8;
const STORAGE_KEY = 'hungry-studio-block-blast-lite-v1';
const PALETTE = [
  { name: 'cyan', light: '#9cf0ff', main: '#43c9f2', dark: '#1491cb' },
  { name: 'blue', light: '#9db9ff', main: '#6288f8', dark: '#345bd1' },
  { name: 'green', light: '#a4f6a1', main: '#59d66f', dark: '#2ca951' },
  { name: 'orange', light: '#ffd198', main: '#ffad4d', dark: '#e47723' },
  { name: 'yellow', light: '#fff3a5', main: '#ffd953', dark: '#dfa52c' },
  { name: 'red', light: '#ffaaa0', main: '#ff665f', dark: '#d33c3e' },
  { name: 'purple', light: '#e4b1ff', main: '#b674ed', dark: '#8349c9' }
];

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
let photoSkin = null;

const state = {
  board: [],
  pieces: [],
  score: 0,
  scoreTween: 0,
  best: 0,
  combo: 0,
  selected: null,
  drag: null,
  clearing: null,
  particles: [],
  locked: false,
  gameOver: false,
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
  photoModal: document.getElementById('photoModal'),
  gameOverModal: document.getElementById('gameOverModal'),
  finalScore: document.getElementById('finalScore'),
  finalBest: document.getElementById('finalBest'),
  recordKicker: document.getElementById('recordKicker'),
  toast: document.getElementById('toast'),
  musicToggle: document.getElementById('musicToggle'),
  soundToggle: document.getElementById('soundToggle'),
  vibrationToggle: document.getElementById('vibrationToggle'),
  photoPicker: document.getElementById('photoPicker'),
  photoPreview: document.getElementById('photoPreview'),
  photoPreviewLabel: document.getElementById('photoPreviewLabel'),
  removePhotoButton: document.getElementById('removePhotoButton')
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

function showPhotoPreview() {
  const image = ui.photoPreview.querySelector('img');
  if (image) image.remove();
  if (photoSkin) {
    const preview = document.createElement('img');
    preview.alt = 'Selected block photo';
    preview.src = photoSkin.data;
    ui.photoPreview.appendChild(preview);
    ui.photoPreview.classList.add('has-photo');
    ui.photoPreviewLabel.hidden = true;
    ui.removePhotoButton.hidden = false;
  } else {
    ui.photoPreview.classList.remove('has-photo');
    ui.photoPreviewLabel.hidden = false;
    ui.removePhotoButton.hidden = true;
  }
}

function loadPhotoData(data, persist) {
  const image = new Image();
  image.onload = () => {
    photoSkin = { image: image, data: data };
    document.documentElement.classList.add('photo-skin');
    document.documentElement.style.setProperty('--photo-image', 'url("' + data + '")');
    showPhotoPreview();
    renderTray();
    drawBoard(performance.now());
    if (persist) savePreferences();
  };
  image.onerror = () => showToast('This photo could not be opened');
  image.src = data;
}

function removePhoto() {
  photoSkin = null;
  document.documentElement.classList.remove('photo-skin');
  document.documentElement.style.removeProperty('--photo-image');
  showPhotoPreview();
  renderTray();
  drawBoard(performance.now());
  savePreferences();
}

function importPhoto(file) {
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    showToast('Choose an image file');
    return;
  }
  if (file.size > 12 * 1024 * 1024) {
    showToast('Choose a photo smaller than 12 MB');
    return;
  }
  const reader = new FileReader();
  reader.onerror = () => showToast('This photo could not be opened');
  reader.onload = () => {
    const source = new Image();
    source.onerror = () => showToast('This photo could not be opened');
    source.onload = () => {
      const size = 512;
      const scale = Math.max(size / source.width, size / source.height);
      const cropWidth = size / scale;
      const cropHeight = size / scale;
      const cropX = (source.width - cropWidth) / 2;
      const cropY = (source.height - cropHeight) / 2;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const context = canvas.getContext('2d');
      context.drawImage(source, cropX, cropY, cropWidth, cropHeight, 0, 0, size, size);
      loadPhotoData(canvas.toDataURL('image/jpeg', .82), true);
    };
    source.src = String(reader.result);
  };
  reader.readAsDataURL(file);
}

function loadSavedState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    state.best = Number.isFinite(saved.best) ? Math.max(0, saved.best) : 0;
    state.vibration = saved.vibration !== false;
    audio.setMusicEnabled(saved.music !== false);
    audio.setEffectsEnabled(saved.sound !== false);
    setToggle(ui.musicToggle, saved.music !== false);
    setToggle(ui.soundToggle, saved.sound !== false);
    setToggle(ui.vibrationToggle, state.vibration);
    if (typeof saved.photo === 'string' && saved.photo.startsWith('data:image/')) loadPhotoData(saved.photo, false);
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
}

function savePreferences() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      best: state.best,
      music: audio.musicEnabled,
      sound: audio.effectsEnabled,
      vibration: state.vibration,
      photo: photoSkin ? photoSkin.data : null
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

function pathPolygon(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let index = 1; index < points.length; index += 1) {
    ctx.lineTo(points[index][0], points[index][1]);
  }
  ctx.closePath();
}

function drawCube(ctx, x, y, size, palette, alpha, scale) {
  const opacity = alpha === undefined ? 1 : alpha;
  const shrink = scale === undefined ? 1 : scale;
  const inset = (size * (1 - shrink)) / 2;
  const px = x + inset;
  const py = y + inset;
  const side = size - inset * 2;
  if (side < 1) return;
  const bevel = Math.max(2, side * .105);
  const left = px + 1;
  const top = py + 1;
  const right = px + side - 1;
  const bottom = py + side - 1;
  const front = [
    [left + bevel, top + bevel], [right - bevel, top + bevel],
    [right - bevel, bottom - bevel], [left + bevel, bottom - bevel]
  ];
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.shadowColor = 'rgba(6, 19, 44, .38)';
  ctx.shadowBlur = Math.max(1, side * .07);
  ctx.shadowOffsetY = Math.max(1, side * .045);
  pathPolygon(ctx, [[left + bevel, top], [right - bevel, top], [right, top + bevel], [right, bottom - bevel], [right - bevel, bottom], [left + bevel, bottom], [left, bottom - bevel], [left, top + bevel]]);
  ctx.fillStyle = palette.dark;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  pathPolygon(ctx, front);
  if (photoSkin) {
    ctx.save();
    ctx.clip();
    ctx.drawImage(photoSkin.image, front[0][0], front[0][1], front[1][0] - front[0][0], front[2][1] - front[0][1]);
    ctx.fillStyle = 'rgba(8, 22, 46, .16)';
    ctx.fill();
    ctx.restore();
  } else {
    const face = ctx.createLinearGradient(front[0][0], front[0][1], front[0][0], front[2][1]);
    face.addColorStop(0, palette.main);
    face.addColorStop(.72, palette.main);
    face.addColorStop(1, palette.dark);
    ctx.fillStyle = face;
    ctx.fill();
  }

  ctx.lineJoin = 'miter';
  ctx.lineWidth = Math.max(1, side * .018);
  ctx.strokeStyle = 'rgba(14, 27, 57, .55)';
  pathPolygon(ctx, front);
  ctx.stroke();

  pathPolygon(ctx, [[left, top + bevel], [left + bevel, top], [left + bevel, top + bevel], [left + bevel, bottom - bevel], [left, bottom - bevel]]);
  ctx.fillStyle = palette.light;
  ctx.globalAlpha = opacity * .72;
  ctx.fill();
  pathPolygon(ctx, [[left + bevel, top], [right - bevel, top], [right - bevel, top + bevel], [left + bevel, top + bevel]]);
  ctx.fillStyle = palette.light;
  ctx.fill();
  pathPolygon(ctx, [[right - bevel, top], [right, top + bevel], [right, bottom - bevel], [right - bevel, bottom], [right - bevel, bottom - bevel], [right - bevel, top + bevel]]);
  ctx.fillStyle = palette.dark;
  ctx.globalAlpha = opacity * .9;
  ctx.fill();
  pathPolygon(ctx, [[left + bevel, bottom - bevel], [right - bevel, bottom - bevel], [right - bevel, bottom], [left + bevel, bottom]]);
  ctx.fillStyle = palette.dark;
  ctx.fill();

  ctx.globalAlpha = opacity * .72;
  ctx.beginPath();
  ctx.moveTo(left + bevel * 1.2, top + bevel * .43);
  ctx.lineTo(right - bevel * 1.2, top + bevel * .43);
  ctx.strokeStyle = 'rgba(255,255,255,.38)';
  ctx.lineWidth = Math.max(1, side * .025);
  ctx.lineCap = 'round';
  ctx.stroke();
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

  boardContext.fillStyle = '#132646';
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
        drawCube(boardContext, x, y, side, PALETTE[value.color], alpha, scale);
      } else {
        pathRoundRect(boardContext, x + .5, y + .5, side - 1, side - 1, Math.max(2, side * .13));
        boardContext.fillStyle = '#1b3155';
        boardContext.fill();
        boardContext.lineWidth = 1;
        boardContext.strokeStyle = 'rgba(101, 143, 202, .13)';
        boardContext.stroke();
      }
    }
  }

  if (state.clearing && clearingProgress < .76) {
    const glow = Math.sin(clearingProgress * Math.PI / .76) * .24;
    boardContext.save();
    boardContext.fillStyle = 'rgba(182, 238, 255, ' + Math.max(0, glow) + ')';
    state.clearing.rows.forEach((row) => boardContext.fillRect(0, row * cell, rect.width, cell));
    state.clearing.cols.forEach((col) => boardContext.fillRect(col * cell, 0, cell, rect.height));
    boardContext.restore();
  }

  if (state.clearing && clearingProgress < 1) {
    drawClearBeams(boardContext, state.clearing, clearingProgress, rect.width, rect.height, cell);
  }

  drawPlacementPreview();
}

function drawClearBeams(ctx, clearing, progress, width, height, cell) {
  const phase = clamp((progress - .025) / .95, 0, 1);
  const intensity = Math.sin(phase * Math.PI);
  if (intensity < .015) return;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const drawBeam = (center, extent, vertical, index) => {
    const half = Math.max(3, cell * .31);
    const beam = vertical
      ? ctx.createLinearGradient(center - half * 2, 0, center + half * 2, 0)
      : ctx.createLinearGradient(0, center - half * 2, 0, center + half * 2);
    beam.addColorStop(0, 'rgba(255, 167, 32, 0)');
    beam.addColorStop(.25, 'rgba(255, 166, 28, ' + (.22 * intensity) + ')');
    beam.addColorStop(.5, 'rgba(255, 231, 93, ' + (.58 * intensity) + ')');
    beam.addColorStop(.72, 'rgba(255, 167, 28, ' + (.24 * intensity) + ')');
    beam.addColorStop(1, 'rgba(255, 167, 32, 0)');
    ctx.fillStyle = beam;
    ctx.shadowColor = 'rgba(255, 190, 45, ' + (.72 * intensity) + ')';
    ctx.shadowBlur = cell * .72;
    if (vertical) ctx.fillRect(center - half * 2, 0, half * 4, extent);
    else ctx.fillRect(0, center - half * 2, extent, half * 4);

    ctx.shadowBlur = 0;
    for (let spark = 0; spark < 11; spark += 1) {
      const travel = (spark / 11 + progress * 1.18 + index * .173) % 1;
      const wobble = Math.sin((spark + 1) * 12.9898 + index * 78.233) * cell * .2;
      const size = cell * (.045 + ((spark * 7) % 5) * .012);
      const twinkle = .28 + .72 * Math.abs(Math.sin(progress * 22 + spark * 3.1 + index));
      ctx.globalAlpha = intensity * twinkle;
      ctx.fillStyle = spark % 3 === 0 ? '#fff5ae' : '#ffd24d';
      if (vertical) ctx.fillRect(center + wobble - size / 2, travel * height, size, size);
      else ctx.fillRect(travel * width, center + wobble - size / 2, size, size);
    }
    ctx.globalAlpha = 1;
  };

  clearing.cols.forEach((col, index) => drawBeam((col + .5) * cell, height, true, index));
  clearing.rows.forEach((row, index) => drawBeam((row + .5) * cell, width, false, index + clearing.cols.length));
  ctx.restore();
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
  const visibleScore = Number(ui.score.textContent) || 0;
  state.score += delta;
  if (state.scoreTween) window.cancelAnimationFrame(state.scoreTween);
  const from = visibleScore;
  const to = state.score;
  const start = performance.now();
  const duration = clamp(45 + Math.abs(to - from) * 4, 55, 300);
  const tick = (now) => {
    const progress = clamp((now - start) / duration, 0, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    ui.score.textContent = String(Math.round(from + (to - from) * eased));
    if (progress < 1) state.scoreTween = window.requestAnimationFrame(tick);
    else {
      ui.score.textContent = String(to);
      state.scoreTween = 0;
    }
  };
  state.scoreTween = window.requestAnimationFrame(tick);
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
    ui.comboValue.textContent = 'Combo ' + state.combo;
    ui.comboPill.classList.remove('pop');
    void ui.comboPill.offsetWidth;
    ui.comboPill.classList.add('pop');
  } else {
    ui.comboPill.hidden = true;
    ui.comboPill.classList.remove('pop');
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
    state.clearing = {
      cells: clearCells,
      rows: fullLines.rows,
      cols: fullLines.cols,
      duration: 250,
      start: performance.now(),
      bonus: bonus,
      streak: state.combo,
      lines: lineCount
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
  if (completed.lines >= 2) showFeedback(completed.streak >= 2 ? 'Good!' : 'NICE CLEAR', completed.streak >= 2 ? '' : 'Good!');
  vibrate(completed.lines >= 2 ? [13, 24, 20] : 16);
  state.locked = false;
  drawBoard(performance.now());
  settleTrayAfterMove();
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
  ui.recordKicker.textContent = state.score > 0 && state.score === state.best ? 'NEW BEST SCORE' : 'ROUND COMPLETE';
  window.setTimeout(() => showModal('gameOverModal'), 260);
}

function startNewGame() {
  closeModal();
  if (state.scoreTween) window.cancelAnimationFrame(state.scoreTween);
  state.scoreTween = 0;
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
  [ui.settingsModal, ui.helpModal, ui.photoModal, ui.gameOverModal].forEach((modal) => {
    modal.hidden = modal.id !== id;
  });
  ui.modalLayer.classList.add('open');
  ui.modalLayer.setAttribute('aria-hidden', 'false');
}

function closeModal() {
  ui.modalLayer.classList.remove('open');
  ui.modalLayer.setAttribute('aria-hidden', 'true');
  [ui.settingsModal, ui.helpModal, ui.photoModal, ui.gameOverModal].forEach((modal) => { modal.hidden = true; });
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
  document.getElementById('settingsButton').addEventListener('click', () => {
    audio.unlock();
    audio.playTap();
    showModal('settingsModal');
  });
  document.getElementById('betaButton').addEventListener('click', () => {
    audio.unlock();
    audio.playTap();
    showPhotoPreview();
    showModal('photoModal');
  });
  document.getElementById('choosePhotoButton').addEventListener('click', () => ui.photoPicker.click());
  ui.photoPicker.addEventListener('change', (event) => {
    importPhoto(event.target.files && event.target.files[0]);
    event.target.value = '';
  });
  ui.removePhotoButton.addEventListener('click', () => {
    audio.unlock();
    audio.playTap();
    removePhoto();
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
  document.getElementById('closeResultButton').addEventListener('click', () => {
    audio.playTap();
    closeModal();
  });
  document.querySelectorAll('[data-close]').forEach((button) => button.addEventListener('click', () => {
    audio.playTap();
    closeModal();
  }));
  ui.modalLayer.addEventListener('click', (event) => {
    if (event.target === ui.modalLayer && !state.gameOver) closeModal();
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
      if (ui.modalLayer.classList.contains('open')) closeModal();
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
  startNewGame();
  resizeCanvases();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
  }
}

boot();

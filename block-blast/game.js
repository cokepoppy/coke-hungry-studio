import { GameAudio } from './audio.js';

const CLASSIC_SIZE = 8;
const ADVENTURE_SIZE = 8;
const STORAGE_KEY = 'hungry-studio-block-blast-classic-v1';
const PALETTE = [
  { name: 'cyan', light: '#9cf0ff', main: '#43c9f2', dark: '#1491cb' },
  { name: 'blue', light: '#91b1ff', main: '#425ade', dark: '#233581' },
  { name: 'green', light: '#8cf496', main: '#38ab3c', dark: '#1f692f' },
  { name: 'orange', light: '#ffb87c', main: '#e46a20', dark: '#913d0c' },
  { name: 'yellow', light: '#ffe068', main: '#e9af34', dark: '#9a6821' },
  { name: 'red', light: '#ef7e7d', main: '#c32d2f', dark: '#7f1c20' },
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

document.querySelectorAll('.adventure-silhouette i').forEach((row) => {
  const cells = row.textContent.trim();
  row.replaceChildren(...Array.from(cells, (cell) => {
    const tile = document.createElement('b');
    if (cell === '.') tile.className = 'empty';
    return tile;
  }));
});

const state = {
  board: [],
  pieces: [],
  score: 0,
  scoreBumpTimer: 0,
  scoreRingTimer: 0,
  best: 0,
  combo: 0,
  selected: null,
  drag: null,
  clearing: null,
  particles: [],
  locked: false,
  gameOver: false,
  hintShown: false,
  vibration: true,
  boardRect: null,
  cellSize: 0,
  dpr: 1,
  effectDpr: 1,
  lastFrame: 0,
  frameTime: 0,
  mode: 'classic',
  adventureLevel: 1,
  adventureProgress: 0,
  adventureGoal: 128,
  adventureHandIndex: 0,
  adventureUnlocked: 1,
  adventureObjectiveKind: 'score',
  adventureTargets: []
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
  finalScore: document.getElementById('finalScore'),
  finalBest: document.getElementById('finalBest'),
  recordKicker: document.getElementById('recordKicker'),
  toast: document.getElementById('toast'),
  musicToggle: document.getElementById('musicToggle'),
  soundToggle: document.getElementById('soundToggle'),
  vibrationToggle: document.getElementById('vibrationToggle'),
  adventureProgress: document.getElementById('adventureProgress'),
  adventureProgressTrack: document.getElementById('adventureProgressTrack'),
  adventureProgressFill: document.getElementById('adventureProgressFill'),
  adventureProgressCurrent: document.getElementById('adventureProgressCurrent'),
  adventureProgressGoal: document.getElementById('adventureProgressGoal'),
  adventureTargets: document.getElementById('adventureTargets'),
  adventureWinModal: document.getElementById('adventureWinModal')
};

function boardSize() {
  return state.mode === 'adventure' ? ADVENTURE_SIZE : CLASSIC_SIZE;
}

function emptyBoard() {
  const size = boardSize();
  return Array.from({ length: size }, () => Array(size).fill(null));
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function cssColor(palette) {
  return '--light:' + palette.light + ';--main:' + palette.main + ';--dark:' + palette.dark;
}

function colorWithAlpha(color, alpha) {
  const value = String(color || '#ffffff').replace('#', '');
  const red = parseInt(value.slice(0, 2), 16) || 0;
  const green = parseInt(value.slice(2, 4), 16) || 0;
  const blue = parseInt(value.slice(4, 6), 16) || 0;
  return 'rgba(' + red + ',' + green + ',' + blue + ',' + alpha + ')';
}

function piecePalette(color) {
  if (state.mode !== 'adventure') return PALETTE[color];
  return color === 4
    ? { name: 'gold', light: '#ffe578', main: '#ffb51d', dark: '#bd6813' }
    : { name: 'red', light: '#ff7b73', main: '#e83d40', dark: '#b6222c' };
}

function loadSavedState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    state.best = Number.isFinite(saved.best) ? Math.max(0, saved.best) : 0;
    state.adventureUnlocked = clamp(Number(saved.adventureUnlocked) || 1, 1, 4);
    state.vibration = saved.vibration !== false;
    audio.setMusicEnabled(saved.music !== false);
    audio.setEffectsEnabled(saved.sound !== false);
    setToggle(ui.musicToggle, saved.music !== false);
    setToggle(ui.soundToggle, saved.sound !== false);
    setToggle(ui.vibrationToggle, state.vibration);
  } catch (error) {
    state.best = 0;
    state.adventureUnlocked = 1;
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
      adventureUnlocked: state.adventureUnlocked,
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
    color: state.mode === 'adventure' ? (state.adventureLevel === 2 || state.adventureLevel === 4 ? 4 : 5) : Math.floor(Math.random() * PALETTE.length)
  };
}

function randomPieces() {
  if (state.mode === 'adventure' && state.adventureLevel === 1 && state.adventureHandIndex === 0) {
    state.pieces = [
      { shape: shape('rectangle', [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1]]), color: 5 },
      { shape: SHAPES.find((item) => item.name === 'four line' && item.rows === 1), color: 5 },
      { shape: SHAPES.find((item) => item.name === 'five line' && item.rows === 1), color: 5 }
    ];
    state.adventureHandIndex += 1;
    state.selected = null;
    renderTray();
    return;
  }
  if (state.mode === 'adventure') state.adventureHandIndex += 1;
  state.pieces = [randomPiece(), randomPiece(), randomPiece()];
  state.selected = null;
  renderTray();
}

function drawCube(ctx, x, y, size, palette, alpha, scale) {
  drawAdventureCube(ctx, x, y, size, palette, alpha, scale);
}

function drawAdventureCube(ctx, x, y, size, palette, alpha, scale) {
  const opacity = alpha === undefined ? 1 : alpha;
  const shrink = scale === undefined ? 1 : scale;
  const inset = (size * (1 - shrink)) / 2;
  const px = x + inset;
  const py = y + inset;
  const side = size - inset * 2;
  if (side < 1) return;
  const bevel = side * .14;
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.shadowColor = 'rgba(10, 16, 41, .38)';
  ctx.shadowBlur = side * .045;
  ctx.shadowOffsetY = side * .035;
  ctx.fillStyle = palette.dark;
  ctx.fillRect(px, py, side, side);
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = palette.main;
  ctx.fillRect(px + bevel * .55, py + bevel * .64, side - bevel * 1.1, side - bevel * 1.16);
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(px + side, py);
  ctx.lineTo(px + side - bevel, py + bevel);
  ctx.lineTo(px + bevel, py + bevel);
  ctx.closePath();
  const topFacet = ctx.createLinearGradient(px, py, px, py + bevel);
  topFacet.addColorStop(0, palette.light);
  topFacet.addColorStop(1, palette.main);
  ctx.fillStyle = topFacet;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(px + bevel, py + bevel);
  ctx.lineTo(px + bevel, py + side - bevel);
  ctx.lineTo(px, py + side);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,.19)';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(px + side, py);
  ctx.lineTo(px + side - bevel, py + bevel);
  ctx.lineTo(px + side - bevel, py + side - bevel);
  ctx.lineTo(px + side, py + side);
  ctx.closePath();
  ctx.fillStyle = palette.dark;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(px + bevel, py + side - bevel);
  ctx.lineTo(px + side - bevel, py + side - bevel);
  ctx.lineTo(px + side, py + side);
  ctx.lineTo(px, py + side);
  ctx.closePath();
  ctx.fillStyle = palette.dark;
  ctx.fill();
  ctx.restore();
}

function isClearingCell(row, col) {
  return state.clearing && state.clearing.cells.has(row + ',' + col);
}

function drawClassicClearBeam(ctx, rect, cell, axis, line, progress) {
  if (!state.clearing?.sourceTimedTwoColumnClear || axis !== 'column') {
    const beam = state.clearing?.beam || { main: '#ffffff', light: '#ffffff' };
    const vertical = axis === 'column';
    const sourceGreenColumn = vertical && beam.name === 'green'
      && state.clearing?.rows.length === 0 && state.clearing?.cols.length === 1;
    const pulse = Math.sin(Math.PI * clamp(progress * (sourceGreenColumn ? 2 : 1), 0, 1));
    if (pulse < .015) return;
    const center = (line + .5) * cell;
    const beamMain = sourceGreenColumn ? '#008c1b' : beam.main;
    const beamLight = sourceGreenColumn ? '#00b51f' : beam.light;
    const outerHalf = cell * (sourceGreenColumn ? .38 : .92);
    const coreHalf = cell * (sourceGreenColumn ? .078 : .035);
    const beamTop = sourceGreenColumn ? rect.height * .215 : 0;
    const beamHeight = sourceGreenColumn ? rect.height * .61 : rect.height;
    const beamCenter = center - (sourceGreenColumn ? cell * .08 : 0);
    const beamCore = sourceGreenColumn ? '#147b0a' : beamLight;
    const outer = vertical
      ? ctx.createLinearGradient(beamCenter - outerHalf, 0, beamCenter + outerHalf, 0)
      : ctx.createLinearGradient(0, center - outerHalf, 0, center + outerHalf);
    outer.addColorStop(0, 'rgba(255,255,255,0)');
    outer.addColorStop(.14, colorWithAlpha(beamMain, .08));
    outer.addColorStop(.3, colorWithAlpha(beamMain, sourceGreenColumn ? .28 : .3));
    outer.addColorStop(.42, colorWithAlpha(beamLight, sourceGreenColumn ? .4 : .42));
    outer.addColorStop(.5, colorWithAlpha(beamLight, sourceGreenColumn ? .48 : .52));
    outer.addColorStop(.58, colorWithAlpha(beamLight, sourceGreenColumn ? .4 : .42));
    outer.addColorStop(.7, colorWithAlpha(beamMain, sourceGreenColumn ? .28 : .3));
    outer.addColorStop(.86, colorWithAlpha(beamMain, .08));
    outer.addColorStop(1, 'rgba(255,255,255,0)');
    const core = vertical
      ? ctx.createLinearGradient(beamCenter - coreHalf, 0, beamCenter + coreHalf, 0)
      : ctx.createLinearGradient(0, center - coreHalf, 0, center + coreHalf);
    core.addColorStop(0, 'rgba(255,255,255,0)');
    core.addColorStop(.35, colorWithAlpha(beamCore, sourceGreenColumn ? .94 : .8));
    core.addColorStop(.5, sourceGreenColumn ? beamCore : '#fff');
    core.addColorStop(.65, colorWithAlpha(beamCore, sourceGreenColumn ? .94 : .8));
    core.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = outer;
    ctx.globalAlpha = .9 * pulse;
    ctx.shadowColor = colorWithAlpha(beamMain, sourceGreenColumn ? .98 : .86);
    ctx.shadowBlur = cell * (sourceGreenColumn ? .18 : .48);
    ctx.fillRect(0, beamTop, rect.width, beamHeight);
    ctx.shadowBlur = 0;
    ctx.globalCompositeOperation = sourceGreenColumn ? 'source-over' : 'screen';
    ctx.fillStyle = core;
    ctx.globalAlpha = (sourceGreenColumn ? 1 : .42) * pulse;
    ctx.shadowColor = sourceGreenColumn ? beamMain : beam.light || '#fff';
    ctx.shadowBlur = cell * (sourceGreenColumn ? .1 : .18);
    ctx.fillRect(0, beamTop, rect.width, beamHeight);
    ctx.restore();
    return;
  }
  const elapsed = progress * (state.clearing ? state.clearing.duration : 300);
  const beamProgress = clamp((elapsed - 20) / 313, 0, 1);
  const frontProgress = clamp((elapsed - 20) / 55, 0, 1);
  const pulse = Math.sin(Math.PI * beamProgress);
  if (pulse < .015) return;
  const center = (line + .5) * cell;
  const vertical = axis === 'column';
  const growth = clamp(beamProgress / .3, 0, 1);
  const activeLength = (vertical ? rect.height : rect.width) * (.58 + .42 * frontProgress);
  const spanWidth = vertical ? rect.width : activeLength;
  const spanHeight = vertical ? activeLength : rect.height;
  const outerHalf = cell * (.04 + .45 * growth);
  const coreHalf = cell * (.014 + .023 * growth);
  const outer = vertical
    ? ctx.createLinearGradient(center - outerHalf, 0, center + outerHalf, 0)
    : ctx.createLinearGradient(0, center - outerHalf, 0, center + outerHalf);
  outer.addColorStop(0, 'rgba(255,255,255,0)');
  outer.addColorStop(.18, 'rgba(255,150,20,.06)');
  outer.addColorStop(.34, 'rgba(255,154,22,.3)');
  outer.addColorStop(.5, 'rgba(255,174,38,.48)');
  outer.addColorStop(.66, 'rgba(255,154,22,.3)');
  outer.addColorStop(.82, 'rgba(255,150,20,.06)');
  outer.addColorStop(1, 'rgba(255,255,255,0)');

  const core = vertical
    ? ctx.createLinearGradient(center - coreHalf, 0, center + coreHalf, 0)
    : ctx.createLinearGradient(0, center - coreHalf, 0, center + coreHalf);
  core.addColorStop(0, 'rgba(255,255,255,0)');
  core.addColorStop(.5, '#ffd044');
  core.addColorStop(1, 'rgba(255,255,255,0)');

  ctx.save();
  const body = vertical
    ? ctx.createLinearGradient(center - outerHalf, 0, center + outerHalf, 0)
    : ctx.createLinearGradient(0, center - outerHalf, 0, center + outerHalf);
  body.addColorStop(0, 'rgba(132,72,0,0)');
  body.addColorStop(.18, 'rgba(132,72,0,.28)');
  body.addColorStop(.34, 'rgba(132,72,0,.62)');
  body.addColorStop(.5, 'rgba(132,72,0,.9)');
  body.addColorStop(.66, 'rgba(132,72,0,.62)');
  body.addColorStop(.82, 'rgba(132,72,0,.28)');
  body.addColorStop(1, 'rgba(132,72,0,0)');
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = body;
  ctx.globalAlpha = .74 * pulse;
  ctx.fillRect(0, 0, spanWidth, spanHeight);

  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = outer;
  ctx.globalAlpha = .48 * pulse;
  ctx.shadowColor = 'rgba(255,177,32,.72)';
  ctx.shadowBlur = cell * .24;
  ctx.fillRect(0, 0, spanWidth, spanHeight);
  ctx.fillStyle = core;
  ctx.globalAlpha = .5 * pulse;
  ctx.shadowColor = '#ffbd2b';
  ctx.shadowBlur = cell * .14;
  ctx.fillRect(0, 0, spanWidth, spanHeight);
  ctx.restore();
}

function drawAdventureClearEffect(ctx, rect, cell, rows, cols, progress) {
  const effectStrength = clamp((progress - .035) / .18, 0, 1) * (1 - clamp((progress - .78) / .22, 0, 1));
  if (effectStrength < .015) return;

  const drawBand = (line, vertical) => {
    const start = line * cell;
    const end = start + cell;
    const band = vertical
      ? ctx.createLinearGradient(start, 0, end, 0)
      : ctx.createLinearGradient(0, start, 0, end);
    band.addColorStop(0, 'rgba(112, 19, 25, 0)');
    band.addColorStop(.1, 'rgba(116, 19, 25, ' + (.5 * effectStrength) + ')');
    band.addColorStop(.24, 'rgba(116, 19, 25, ' + (.82 * effectStrength) + ')');
    band.addColorStop(.5, 'rgba(116, 19, 25, ' + (.86 * effectStrength) + ')');
    band.addColorStop(.78, 'rgba(116, 19, 25, ' + (.8 * effectStrength) + ')');
    band.addColorStop(.92, 'rgba(116, 19, 25, ' + (.48 * effectStrength) + ')');
    band.addColorStop(1, 'rgba(112, 19, 25, 0)');

    const shadow = cell * .34;
    ctx.save();
    ctx.fillStyle = band;
    ctx.shadowColor = 'rgba(255, 43, 48, ' + (.32 * effectStrength) + ')';
    ctx.shadowBlur = shadow;
    if (vertical) ctx.fillRect(start, 0, cell, rect.height);
    else ctx.fillRect(0, start, rect.width, cell);
    ctx.restore();

    // The source shows square red fragments lingering between the clear band and the reward.
    const length = vertical ? rect.height : rect.width;
    const fragments = 6;
    ctx.save();
    for (let index = 0; index < fragments; index += 1) {
      const seed = (index * 37 + line * 19 + (vertical ? 11 : 3)) % 17;
      const along = ((index + .5) / fragments) * length + Math.sin(progress * 4 + seed) * cell * .16;
      const across = start + cell * (.22 + ((seed * 7) % 13) / 22);
      const size = cell * (.075 + (seed % 5) * .018);
      const drift = progress * cell * .3;
      const x = vertical ? across + Math.sin(seed + progress * 5) * drift : along;
      const y = vertical ? along : across + Math.cos(seed + progress * 5) * drift;
      const life = clamp((progress - .08) / .2, 0, 1) * (1 - clamp((progress - .75) / .25, 0, 1));
      ctx.globalAlpha = effectStrength * life * (.48 + (seed % 4) * .12);
      ctx.fillStyle = seed % 3 === 0 ? '#ed4a4b' : '#b92d34';
      ctx.shadowColor = 'rgba(240, 42, 48, .48)';
      ctx.shadowBlur = size * .7;
      ctx.fillRect(x - size / 2, y - size / 2, size, size);
    }
    ctx.restore();
  };

  rows.forEach((row) => drawBand(row, false));
  cols.forEach((col) => drawBand(col, true));
}

function drawBoard(now) {
  const rect = boardCanvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  state.boardRect = rect;
  const size = boardSize();
  state.cellSize = rect.width / size;
  const width = Math.round(rect.width * state.dpr);
  const height = Math.round(rect.height * state.dpr);
  if (boardCanvas.width !== width || boardCanvas.height !== height) {
    boardCanvas.width = width;
    boardCanvas.height = height;
  }
  boardContext.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  boardContext.clearRect(0, 0, rect.width, rect.height);

  const cell = state.cellSize;
  const gap = Math.max(1.5, cell * (state.mode === 'adventure' ? .045 : .03));
  const clearingProgress = state.clearing ? clamp((now - state.clearing.start) / state.clearing.duration, 0, 1) : 0;
  const adventureBlockFade = state.clearing && state.mode === 'adventure'
    ? clamp((now - state.clearing.start) / 34, 0, 1)
    : 0;
  const sourceGreenColumnClear = state.clearing?.beam?.name === 'green'
    && state.clearing.rows.length === 0 && state.clearing.cols.length === 1;
  const classicBlockFade = state.clearing && state.mode === 'classic'
    ? (state.clearing.sourceTimedTwoColumnClear ? 1 : sourceGreenColumnClear
      ? clamp((now - state.clearing.start) / 34, 0, 1)
      : clearingProgress * .88)
    : 0;

  boardContext.fillStyle = state.mode === 'adventure' ? '#20264b' : '#1d223e';
  boardContext.fillRect(0, 0, rect.width, rect.height);
  boardContext.beginPath();
  for (let index = 1; index < size; index += 1) {
    const line = index * cell;
    boardContext.moveTo(line, 0);
    boardContext.lineTo(line, rect.height);
    boardContext.moveTo(0, line);
    boardContext.lineTo(rect.width, line);
  }
  boardContext.strokeStyle = 'rgba(8, 17, 34, .42)';
  boardContext.lineWidth = Math.max(1, cell * .025);
  boardContext.stroke();
  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      const x = col * cell + gap / 2;
      const y = row * cell + gap / 2;
      const side = cell - gap;
      const clearing = isClearingCell(row, col);
      const scale = clearing
        ? 1 - (state.mode === 'adventure' ? adventureBlockFade * .28 : classicBlockFade * .35)
        : 1;
      const alpha = clearing
        ? 1 - (state.mode === 'adventure' ? adventureBlockFade : classicBlockFade)
        : 1;
      const value = state.board[row][col];

      if (value) {
        const palette = piecePalette(value.color);
        if (state.mode === 'adventure') drawAdventureCube(boardContext, x, y, side, palette, alpha, scale);
        else drawCube(boardContext, x, y, side, palette, alpha, scale);
        const token = value.goal || (value.gem ? 'diamond' : null);
        if (token && alpha > .25) drawAdventureToken(boardContext, token, x + side * .27, y + side * .2, side * .46, alpha);
      }
    }
  }

  if (state.clearing && clearingProgress < 1) {
    if (state.mode === 'classic') {
      state.clearing.cols.forEach((col) => drawClassicClearBeam(boardContext, rect, cell, 'column', col, clearingProgress));
      state.clearing.rows.forEach((row) => drawClassicClearBeam(boardContext, rect, cell, 'row', row, clearingProgress));
    } else {
      drawAdventureClearEffect(boardContext, rect, cell, state.clearing.rows, state.clearing.cols, clearingProgress);
    }
  }

  drawPlacementPreview();
}

function drawGem(ctx, x, y, size, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.moveTo(x + size * .5, y);
  ctx.lineTo(x + size, y + size * .35);
  ctx.lineTo(x + size * .5, y + size);
  ctx.lineTo(x, y + size * .35);
  ctx.closePath();
  ctx.fillStyle = '#00e8ff';
  ctx.shadowColor = '#00dfff';
  ctx.shadowBlur = size * .25;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.moveTo(x + size * .5, y + size * .12);
  ctx.lineTo(x + size * .77, y + size * .36);
  ctx.lineTo(x + size * .5, y + size * .82);
  ctx.lineTo(x + size * .24, y + size * .36);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,.62)';
  ctx.fill();
  ctx.restore();
}

function drawAdventureToken(ctx, token, x, y, size, alpha) {
  if (token === 'diamond') {
    drawGem(ctx, x, y, size, alpha);
    return;
  }
  const color = token === 'orange' ? '#ff9f28' : '#ffe35c';
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  if (token === 'star') {
    for (let point = 0; point < 10; point += 1) {
      const radius = point % 2 === 0 ? size * .5 : size * .22;
      const angle = -Math.PI / 2 + point * Math.PI / 5;
      const px = x + size * .5 + Math.cos(angle) * radius;
      const py = y + size * .5 + Math.sin(angle) * radius;
      if (point === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
  } else {
    ctx.moveTo(x + size * .5, y);
    ctx.lineTo(x + size, y + size * .5);
    ctx.lineTo(x + size * .5, y + size);
    ctx.lineTo(x, y + size * .5);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = size * .24;
  ctx.fill();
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
  const gap = Math.max(1.5, cell * .045);
  boardContext.save();
  if (valid) {
    boardContext.fillStyle = 'rgba(140, 232, 255, .14)';
    lines.rows.forEach((row) => boardContext.fillRect(0, row * cell, cell * boardSize(), cell));
    lines.cols.forEach((col) => boardContext.fillRect(col * cell, 0, cell, cell * boardSize()));
  }
  piece.shape.cells.forEach((position) => {
    const row = drag.hoverRow + position[0];
    const col = drag.hoverCol + position[1];
    if (row < 0 || row >= boardSize() || col < 0 || col >= boardSize()) return;
    const x = col * cell + gap / 2;
    const y = row * cell + gap / 2;
    const palette = piecePalette(piece.color);
    if (state.mode === 'adventure') drawAdventureCube(boardContext, x, y, cell - gap, palette, valid ? .56 : .24, valid ? .94 : .9);
    else drawCube(boardContext, x, y, cell - gap, palette, valid ? .56 : .24, valid ? .94 : .9);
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
  const maxCellSize = state.mode === 'adventure' ? 14 : 25;
  const cell = Math.floor(Math.min(
    maxCellSize,
    (slot.clientWidth - 28) / piece.shape.cols,
    (slot.clientHeight - 22) / piece.shape.rows
  ));
  const pieceCell = Math.max(13, cell);
  grid.style.setProperty('--piece-cell', pieceCell + 'px');
  grid.style.gridTemplateColumns = 'repeat(' + piece.shape.cols + ', var(--piece-cell))';
  grid.style.gridTemplateRows = 'repeat(' + piece.shape.rows + ', var(--piece-cell))';
  grid.style.width = piece.shape.cols * pieceCell + (piece.shape.cols - 1) * 2 + 'px';
  grid.style.height = piece.shape.rows * pieceCell + (piece.shape.rows - 1) * 2 + 'px';
  piece.shape.cells.forEach((position) => {
    const cube = document.createElement('span');
    cube.className = 'mini-cube';
    cube.style.gridRow = String(position[0] + 1);
    cube.style.gridColumn = String(position[1] + 1);
    cube.style.cssText += ';' + cssColor(piecePalette(piece.color));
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
    if (targetRow < 0 || targetRow >= boardSize() || targetCol < 0 || targetCol >= boardSize()) return false;
    if (state.board[targetRow][targetCol]) return false;
  }
  return true;
}

function canPlaceAnywhere(candidateShape) {
  for (let row = 0; row < boardSize(); row += 1) {
    for (let col = 0; col < boardSize(); col += 1) {
      if (canPlace(candidateShape, row, col)) return true;
    }
  }
  return false;
}

function findLines(candidateShape, row, col) {
  const occupied = new Set(candidateShape.cells.map((position) => (row + position[0]) + ',' + (col + position[1])));
  const fullRows = [];
  const fullCols = [];
  for (let boardRow = 0; boardRow < boardSize(); boardRow += 1) {
    let full = true;
    for (let boardCol = 0; boardCol < boardSize(); boardCol += 1) {
      if (!state.board[boardRow][boardCol] && !occupied.has(boardRow + ',' + boardCol)) {
        full = false;
        break;
      }
    }
    if (full) fullRows.push(boardRow);
  }
  for (let boardCol = 0; boardCol < boardSize(); boardCol += 1) {
    let full = true;
    for (let boardRow = 0; boardRow < boardSize(); boardRow += 1) {
      if (!state.board[boardRow][boardCol] && !occupied.has(boardRow + ',' + boardCol)) {
        full = false;
        break;
      }
    }
    if (full) fullCols.push(boardCol);
  }
  return { rows: fullRows, cols: fullCols };
}

function updateScore(delta, progressDuration) {
  state.score += delta;
  ui.score.textContent = String(state.score);
  ui.score.classList.remove('bump', 'ringing');
  void ui.score.offsetWidth;
  ui.score.classList.add('bump', 'ringing');
  window.clearTimeout(state.scoreBumpTimer);
  state.scoreBumpTimer = window.setTimeout(() => ui.score.classList.remove('bump'), 420);
  window.clearTimeout(state.scoreRingTimer);
  state.scoreRingTimer = window.setTimeout(() => ui.score.classList.remove('ringing'), 800);
  if (state.mode === 'adventure' && state.adventureObjectiveKind === 'score') {
    addAdventureProgress(delta, progressDuration);
  }
  if (state.mode === 'classic' && state.score > state.best) {
    state.best = state.score;
    ui.best.textContent = String(state.best);
    savePreferences();
  }
}

function addAdventureProgress(delta, duration) {
  const from = Number(ui.adventureProgressCurrent.textContent) || 0;
  const target = Math.min(state.adventureGoal, state.adventureProgress + Math.max(0, delta));
  state.adventureProgress = target;
  ui.adventureProgressGoal.textContent = String(state.adventureGoal);
  if (!duration) {
    ui.adventureProgressCurrent.textContent = String(target);
    ui.adventureProgressFill.style.width = Math.round(target / state.adventureGoal * 100) + '%';
    return;
  }

  const started = performance.now();
  ui.adventureProgressFill.style.transition = 'none';
  const animateProgress = (now) => {
    const t = clamp((now - started) / duration, 0, 1);
    const eased = t * t;
    const shown = Math.round(from + (target - from) * eased);
    ui.adventureProgressCurrent.textContent = String(shown);
    ui.adventureProgressFill.style.width = Math.round(shown / state.adventureGoal * 100) + '%';
    if (t < 1) {
      window.requestAnimationFrame(animateProgress);
    } else {
      ui.adventureProgressFill.style.transition = '';
    }
  };
  window.requestAnimationFrame(animateProgress);
}

const ADVENTURE_TOKEN_UI = {
  diamond: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 2 29 12 16 30 3 12Z" fill="#21d5ff"/><path d="M16 2 22 12 16 30 10 12Z" fill="#e4fbff" opacity=".5"/><path d="M3 12h26" stroke="#82efff" stroke-width="2"/></svg>',
  orange: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="m16 2 12 8v12l-12 8L4 22V10Z" fill="#ff9c2c"/><path d="m16 2 5 9-5 19-5-19Z" fill="#ffd07a" opacity=".65"/></svg>',
  star: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="m16 2 4.1 9.3 10.1 1-7.6 6.8 2.2 10-8.8-5.1-8.8 5.1 2.2-10-7.6-6.8 10.1-1Z" fill="#ffe45a"/><path d="m16 2 1.8 10.4-1.8 11.6-4.4-5.8Z" fill="#fff5ad" opacity=".7"/></svg>'
};

function renderAdventureObjective() {
  const isScore = state.adventureObjectiveKind === 'score';
  ui.adventureProgressTrack.hidden = !isScore;
  ui.adventureProgressCurrent.hidden = !isScore;
  ui.adventureProgressGoal.hidden = !isScore;
  ui.adventureTargets.hidden = isScore;
  if (isScore) return;
  ui.adventureTargets.replaceChildren();
  state.adventureTargets.forEach((target) => {
    const item = document.createElement('span');
    item.className = 'adventure-target';
    item.innerHTML = ADVENTURE_TOKEN_UI[target.kind];
    const count = document.createElement('b');
    count.textContent = String(target.remaining);
    item.appendChild(count);
    ui.adventureTargets.appendChild(item);
  });
  ui.adventureTargets.setAttribute('aria-label', state.adventureTargets.map((target) => target.kind + ' ' + target.remaining).join(', '));
}

function isAdventureComplete() {
  return state.adventureObjectiveKind === 'score'
    ? state.adventureProgress >= state.adventureGoal
    : state.adventureTargets.every((target) => target.remaining <= 0);
}

function updateComboDisplay() {
  const showCombo = state.mode === 'classic' && state.combo >= 2;
  ui.comboPill.hidden = !showCombo;
  if (showCombo) {
    ui.comboValue.textContent = String(state.combo);
    ui.comboPill.classList.remove('pop');
    void ui.comboPill.offsetWidth;
    ui.comboPill.classList.add('pop');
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

  const fullLines = findLines(emptyShape(), 0, 0);
  const lineCount = fullLines.rows.length + fullLines.cols.length;
  if (lineCount > 0) {
    state.combo += 1;
    updateComboDisplay();
    const bonus = state.mode === 'adventure'
      ? 30
      : lineCount * 10 * state.combo;
    if (state.mode === 'classic') updateScore(piece.shape.cells.length);
    const clearCells = new Set();
    fullLines.rows.forEach((clearRow) => {
      for (let clearCol = 0; clearCol < boardSize(); clearCol += 1) clearCells.add(clearRow + ',' + clearCol);
    });
    fullLines.cols.forEach((clearCol) => {
      for (let clearRow = 0; clearRow < boardSize(); clearRow += 1) clearCells.add(clearRow + ',' + clearCol);
    });
    state.clearing = {
      cells: clearCells,
      targets: Array.from(clearCells).reduce((counts, key) => {
        const parts = key.split(',');
        const cell = state.board[Number(parts[0])][Number(parts[1])];
        const token = cell && (cell.goal || (cell.gem ? 'diamond' : null));
        if (token) counts[token] = (counts[token] || 0) + 1;
        return counts;
      }, {}),
      rows: fullLines.rows,
      cols: fullLines.cols,
      sourceTimedTwoColumnClear: state.mode === 'classic' && fullLines.rows.length === 0 && fullLines.cols.length === 2,
      beam: piecePalette(piece.color),
      duration: state.mode === 'adventure' ? 600 : (state.mode === 'classic' && fullLines.rows.length === 0 && fullLines.cols.length === 2 ? 333 : 250),
      start: performance.now(),
      bonus: bonus,
      streak: state.combo,
      lines: lineCount,
      feedbackComplete: false
    };
    if (state.mode === 'adventure') {
      updateScore(piece.shape.cells.length + bonus, 160);
      state.clearing.scoreAwarded = true;
      const clearing = state.clearing;
      window.setTimeout(() => {
        if (state.clearing === clearing) showAdventureReward(bonus, lineCount, false);
      }, 160);
      window.setTimeout(() => {
        if (state.clearing !== clearing) return;
        showAdventureReward(bonus, lineCount, true);
        clearing.feedbackComplete = true;
      }, 360);
    }
    spawnClearParticles(clearCells);
    if (state.mode === 'classic') floatScore(bonus);
    if (state.mode === 'adventure') {
      boardFrame.classList.add('glow');
      window.setTimeout(() => boardFrame.classList.remove('glow'), 310);
    }
    if (lineCount >= 2 && state.mode === 'classic') shakeBoard();
    audio.playClear(lineCount, state.combo);
    if (state.combo >= 2) window.setTimeout(() => audio.playCombo(state.combo), 130);
    startAnimationLoop();
  } else {
    updateScore(piece.shape.cells.length);
    state.combo = 0;
    updateComboDisplay();
    state.locked = false;
    drawBoard(performance.now());
    if (state.mode === 'adventure' && isAdventureComplete()) {
      finishAdventureLevel();
      renderTray();
      return;
    }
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
  if (!completed.scoreAwarded) updateScore(completed.bonus);
  if (state.mode === 'adventure' && state.adventureObjectiveKind === 'targets') {
    state.adventureTargets.forEach((target) => {
      target.remaining = Math.max(0, target.remaining - (completed.targets[target.kind] || 0));
    });
    renderAdventureObjective();
  }
  if (state.mode === 'adventure') {
    if (!completed.feedbackComplete) showAdventureReward(completed.bonus, completed.lines, true);
  } else if (completed.streak < 2 && completed.lines >= 2) {
    showFeedback('NICE CLEAR', 'Good!');
  }
  vibrate(completed.lines >= 2 ? [13, 24, 20] : 16);
  state.locked = false;
  drawBoard(performance.now());
  if (state.mode === 'adventure' && isAdventureComplete()) {
    finishAdventureLevel();
    return;
  }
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
  state.board = emptyBoard();
  if (state.mode === 'adventure') {
    const level = state.adventureLevel;
    // Levels 3–4 use observed objective types and a representative seed; only levels 1–2 have a full opening sequence in the reference capture.
    const seeds = level === 1
      ? [[2, 2, 5], [2, 5, 5], [4, 1, 5], [4, 6, 5], [6, 2, 5], [6, 3, 5], [6, 4, 5], [6, 5, 5]]
      : level === 2
        ? [[2, 2, 4, 'diamond'], [2, 6, 4, 'diamond'], [4, 3, 4, 'diamond'], [4, 5, 4, 'diamond'], [6, 4, 4, 'diamond'], [6, 5, 4, 'diamond']]
        : level === 3
          ? [[0, 0, 5], [0, 1, 5], [0, 2, 5], [0, 4, 5], [0, 5, 5], [0, 6, 5], [0, 7, 5], [1, 0, 5], [1, 1, 5], [1, 3, 5], [1, 4, 5], [1, 5, 5], [1, 6, 5], [1, 7, 5], [3, 1, 5], [3, 2, 5], [3, 3, 5], [4, 2, 5], [5, 0, 5], [5, 2, 5], [5, 3, 5], [6, 0, 5], [6, 2, 5], [6, 3, 5], [6, 4, 5], [7, 0, 5], [7, 2, 5], [7, 3, 5], [7, 4, 5]]
          : [[1, 0, 5], [1, 1, 5], [1, 6, 5], [1, 7, 5], [2, 0, 5], [2, 6, 5], [2, 7, 5], [3, 0, 4, 'diamond'], [3, 1, 4, 'diamond'], [3, 4, 4, 'star'], [3, 5, 5], [3, 6, 4, 'diamond'], [4, 2, 4, 'orange'], [4, 3, 5], [4, 4, 5], [5, 5, 4, 'star'], [0, 3, 4, 'star'], [7, 5, 4, 'star']];
    seeds.forEach(([row, col, color, goal]) => {
      state.board[row][col] = goal ? { color, goal } : { color };
    });
  }
  state.score = 0;
  state.adventureProgress = 0;
  state.adventureHandIndex = 0;
  state.combo = 0;
  state.selected = null;
  state.drag = null;
  state.clearing = null;
  state.particles = [];
  state.locked = false;
  state.gameOver = false;
  state.hintShown = false;
  ui.score.textContent = '0';
  boardCanvas.setAttribute('aria-label', boardSize() + ' by ' + boardSize() + ' block puzzle board');
  ui.adventureProgress.hidden = state.mode !== 'adventure';
  ui.adventureProgressCurrent.textContent = '0';
  ui.adventureProgressGoal.textContent = String(state.adventureGoal);
  ui.adventureProgressFill.style.width = '0%';
  renderAdventureObjective();
  ui.boardHint.classList.add('is-hidden');
  ui.bottomNote.textContent = 'Complete a row or column to clear blocks';
  updateComboDisplay();
  randomPieces();
  drawBoard(performance.now());
  effectContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
}

function startClassic() {
  state.mode = 'classic';
  document.getElementById('landingScreen').classList.add('is-hidden');
  document.getElementById('adventureIntro').classList.add('is-hidden');
  document.getElementById('gameShell').classList.remove('is-hidden', 'is-adventure');
  startNewGame();
  resizeCanvases();
}

function openAdventureIntro() {
  closeModal();
  document.getElementById('startAdventure').textContent = 'Level ' + state.adventureUnlocked;
  document.getElementById('landingScreen').classList.add('is-hidden');
  document.getElementById('gameShell').classList.add('is-hidden');
  document.getElementById('adventureIntro').classList.remove('is-hidden');
}

function startAdventureLevel(level) {
  state.mode = 'adventure';
  state.adventureLevel = clamp(level, 1, 4);
  state.adventureObjectiveKind = state.adventureLevel === 2 || state.adventureLevel === 4 ? 'targets' : 'score';
  state.adventureGoal = state.adventureLevel === 1 ? 128 : state.adventureLevel === 3 ? 380 : state.adventureLevel === 4 ? 7 : 6;
  state.adventureTargets = state.adventureLevel === 2
    ? [{ kind: 'diamond', remaining: 6 }]
    : state.adventureLevel === 4
      ? [{ kind: 'diamond', remaining: 2 }, { kind: 'orange', remaining: 1 }, { kind: 'star', remaining: 4 }]
      : [];
  document.getElementById('startAdventure').textContent = 'Level ' + state.adventureUnlocked;
  document.getElementById('landingScreen').classList.add('is-hidden');
  document.getElementById('adventureIntro').classList.add('is-hidden');
  document.getElementById('gameShell').classList.remove('is-hidden');
  document.getElementById('gameShell').classList.add('is-adventure');
  document.getElementById('adventureProgress').setAttribute('aria-label', state.adventureObjectiveKind === 'score' ? 'Level score progress' : 'Collectible goals');
  startNewGame();
  resizeCanvases();
}

function finishAdventureLevel() {
  state.gameOver = true;
  state.locked = false;
  state.drag = null;
  clearDragGhost();
  renderTray();
  state.adventureUnlocked = Math.max(state.adventureUnlocked, Math.min(4, state.adventureLevel + 1));
  savePreferences();
  document.getElementById('startAdventure').textContent = 'Level ' + state.adventureUnlocked;
  document.querySelector('#adventureWinModal .result-kicker').textContent = 'LEVEL ' + state.adventureLevel + ' COMPLETE';
  document.getElementById('adventureWinTitle').innerHTML = state.adventureLevel === 1 ? 'Unbelievable!<br><em>Perfect!</em>' : 'Well Done!<br><em>Perfect!</em>';
  document.querySelector('.adventure-win-score').textContent = String(state.adventureGoal);
  document.getElementById('adventureContinue').textContent = state.adventureLevel < 4 ? 'Continue' : 'Adventure home';
  window.setTimeout(() => showModal('adventureWinModal'), 180);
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

function showAdventureReward(points, lines, complete) {
  ui.feedback.replaceChildren();
  const score = document.createElement('span');
  score.className = 'feedback-main';
  score.textContent = String(points);
  ui.feedback.appendChild(score);

  if (complete) {
    const label = document.createElement('span');
    label.className = 'feedback-sub';
    label.textContent = lines >= 3 ? 'Great!' : 'Good!';
    ui.feedback.appendChild(label);
  }

  const thumbs = document.createElement('span');
  thumbs.className = 'feedback-thumbs';
  thumbs.setAttribute('aria-hidden', 'true');
  for (let index = 0; index < Math.min(3, lines + 2); index += 1) {
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icon.setAttribute('viewBox', '0 0 24 24');
    icon.innerHTML = '<path d="M7.5 10.2 12 3.5c.5-.7 1.7-.4 1.7.5v4.3h4.1c1.4 0 2.4 1.3 2.1 2.6l-1.5 7.1a2.3 2.3 0 0 1-2.2 1.8H8.6a2.2 2.2 0 0 1-2.2-2.2v-5.6c0-.8.4-1.5 1.1-1.8ZM3.5 10.4h2v9.2h-2a1 1 0 0 1-1-1v-7.2a1 1 0 0 1 1-1Z"/>';
    thumbs.appendChild(icon);
  }
  ui.feedback.appendChild(thumbs);
  if (complete) {
    const sparkles = document.createElement('span');
    sparkles.className = 'feedback-sparkles';
    sparkles.setAttribute('aria-hidden', 'true');
    sparkles.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 2.2 14.7 8.8 22 9.3 16.5 14.1 18.1 21 12 17.1 5.9 21 7.5 14.1 2 9.3 9.3 8.8Z"/><path d="m12 5 1.6 4.5 5 .3-3.8 3.3 1.1 4.7-3.9-2.6-3.9 2.6 1.1-4.7-3.8-3.3 5-.3Z" class="feedback-sparkle-core"/></svg><svg viewBox="0 0 24 24"><path d="M12 2.2 14.7 8.8 22 9.3 16.5 14.1 18.1 21 12 17.1 5.9 21 7.5 14.1 2 9.3 9.3 8.8Z"/><path d="m12 5 1.6 4.5 5 .3-3.8 3.3 1.1 4.7-3.9-2.6-3.9 2.6 1.1-4.7-3.8-3.3 5-.3Z" class="feedback-sparkle-core"/></svg>';
    ui.feedback.appendChild(sparkles);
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
  const sourceGreenColumnClear = state.clearing?.beam?.name === 'green'
    && state.clearing.rows.length === 0 && state.clearing.cols.length === 1;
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
    const particleCount = state.mode === 'adventure' || sourceGreenColumnClear ? 1 : 2;
    for (let i = 0; i < particleCount; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 38 + Math.random() * 130;
      state.particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 24,
        gravity: 220,
        size: sourceGreenColumnClear ? 7 + Math.random() * 5 : 2.2 + Math.random() * 3.3,
        color: color,
        life: state.clearing?.sourceTimedTwoColumnClear ? .2 + Math.random() * .07 : .42 + Math.random() * .2,
        delay: state.clearing?.sourceTimedTwoColumnClear ? .08 : 0,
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
    const activeAge = particle.age - (particle.delay || 0);
    if (activeAge >= particle.life) {
      state.particles.splice(index, 1);
      continue;
    }
    if (activeAge < 0) continue;
    particle.x += particle.vx * delta;
    particle.y += particle.vy * delta;
    particle.vy += particle.gravity * delta;
    const alpha = 1 - activeAge / particle.life;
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
  grid.style.width = piece.shape.cols * state.cellSize + (piece.shape.cols - 1) * 2 + 'px';
  grid.style.height = piece.shape.rows * state.cellSize + (piece.shape.rows - 1) * 2 + 'px';
  piece.shape.cells.forEach((position) => {
    const cube = document.createElement('span');
    cube.className = 'drag-cube';
    cube.style.gridRow = String(position[0] + 1);
    cube.style.gridColumn = String(position[1] + 1);
    cube.style.cssText += ';' + cssColor(piecePalette(piece.color));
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
  [ui.settingsModal, ui.helpModal, ui.gameOverModal, ui.adventureWinModal].forEach((modal) => {
    modal.hidden = modal.id !== id;
  });
  ui.modalLayer.classList.add('open');
  ui.modalLayer.setAttribute('aria-hidden', 'false');
}

function closeModal() {
  ui.modalLayer.classList.remove('open');
  ui.modalLayer.setAttribute('aria-hidden', 'true');
  [ui.settingsModal, ui.helpModal, ui.gameOverModal, ui.adventureWinModal].forEach((modal) => { modal.hidden = true; });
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
  document.getElementById('openClassic').addEventListener('click', () => {
    audio.unlock();
    audio.playTap();
    startClassic();
  });
  document.getElementById('openAdventure').addEventListener('click', () => {
    audio.unlock();
    audio.playTap();
    openAdventureIntro();
  });
  document.getElementById('introBack').addEventListener('click', () => {
    audio.playTap();
    document.getElementById('adventureIntro').classList.add('is-hidden');
    document.getElementById('landingScreen').classList.remove('is-hidden');
  });
  document.getElementById('startAdventure').addEventListener('click', () => {
    audio.unlock();
    audio.playTap();
    startAdventureLevel(state.adventureUnlocked);
  });
  document.getElementById('adventureBack').addEventListener('click', () => {
    audio.playTap();
    openAdventureIntro();
  });
  document.getElementById('adventureContinue').addEventListener('click', () => {
    audio.unlock();
    audio.playTap();
    if (state.adventureLevel < 4) startAdventureLevel(state.adventureLevel + 1);
    else openAdventureIntro();
  });
  document.getElementById('adventureExit').addEventListener('click', () => {
    audio.playTap();
    openAdventureIntro();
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

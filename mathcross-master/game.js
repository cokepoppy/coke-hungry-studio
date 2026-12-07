import { MathCrossAudio } from './audio.js';

const $ = (selector) => document.querySelector(selector);
const ui = {
  home: $('#homeScreen'), game: $('#gameScreen'), homeCoins: $('#homeCoins'), gameCoins: $('#gameCoins'),
  homeLevel: $('#homeLevel'), playLabel: $('#playLabel'), flowerProgress: $('#flowerProgress'),
  flowerFill: $('.plant-orbit'), difficultyLabel: $('#difficultyLabel'), difficultyButton: $('#difficultyButton'),
  gameTitle: $('#gameTitle'), gameDifficulty: $('#gameDifficulty'), timer: $('#timerValue'), board: $('#puzzleBoard'),
  tray: $('#numberTray'), shelfLabel: $('#shelfLabel'), modal: $('#modalLayer'), tutorial: $('#tutorialModal'),
  pause: $('#pauseModal'), win: $('#winModal'), settings: $('#settingsModal'), gallery: $('#galleryModal'), quest: $('#questModal'),
  toast: $('#toast'), floating: $('#floatingNumber'), musicToggle: $('#musicToggle'), effectsToggle: $('#effectsToggle'),
  vibrationToggle: $('#vibrationToggle'),
};

const STORAGE_KEY = 'mathcross-master-progress-v1';
const DIFFICULTIES = ['Easy', 'Standard', 'Hard', 'Expert'];
const audio = new MathCrossAudio();
const state = {
  level: 1, coins: 10, flowers: 0, difficulty: 'Easy', mode: 'level', tutorialSeen: false,
  musicEnabled: true, effectsEnabled: true, vibrationEnabled: true, puzzle: null, placed: {}, tileList: [], selectedTile: null,
  selectedSlot: null, hoveredSlot: null, notes: {}, notesOn: false, noteValue: null, undoStack: [], elapsed: 0,
  timerId: null, toastId: null, won: false, paused: false, suppressClick: false, dailyDoneKey: '',
};

function readSavedState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    state.level = Math.max(1, Number(saved.level) || 1);
    state.coins = Number.isFinite(Number(saved.coins)) ? Math.max(0, Number(saved.coins)) : 10;
    state.flowers = Math.max(0, Number(saved.flowers) || 0);
    if (DIFFICULTIES.includes(saved.difficulty)) state.difficulty = saved.difficulty;
    if (['level', 'daily', 'endless'].includes(saved.mode)) state.mode = saved.mode;
    state.tutorialSeen = Boolean(saved.tutorialSeen);
    state.musicEnabled = saved.musicEnabled !== false;
    state.effectsEnabled = saved.effectsEnabled !== false;
    state.vibrationEnabled = saved.vibrationEnabled !== false;
    state.dailyDoneKey = saved.dailyDoneKey || '';
  } catch (_) { /* Keep the fresh game state if local storage is unavailable. */ }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      level: state.level, coins: state.coins, flowers: state.flowers, difficulty: state.difficulty,
      mode: state.mode, tutorialSeen: state.tutorialSeen, musicEnabled: state.musicEnabled,
      effectsEnabled: state.effectsEnabled, vibrationEnabled: state.vibrationEnabled, dailyDoneKey: state.dailyDoneKey,
      run: state.puzzle ? { key: state.puzzle.key, placed: state.placed, elapsed: state.elapsed } : null,
    }));
  } catch (_) { /* The puzzle remains playable if storage is full or disabled. */ }
}

function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6D2B79F5) >>> 0;
    let n = value;
    n = Math.imul(n ^ (n >>> 15), n | 1);
    n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
  };
}

function textSeed(value) {
  let result = 2166136261;
  for (const character of String(value)) result = Math.imul(result ^ character.charCodeAt(0), 16777619);
  return result >>> 0;
}

function todayKey() {
  const now = new Date();
  return now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  return String(minutes).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
}

function randomItem(items, random) { return items[Math.floor(random() * items.length)]; }
function randomInt(min, max, random) { return min + Math.floor(random() * (max - min + 1)); }

function binary(left, operator, right) {
  if (!Number.isInteger(left) || !Number.isInteger(right) || right === 0) return null;
  let result;
  if (operator === '+') result = left + right;
  else if (operator === '−' || operator === '-') result = left - right;
  else if (operator === '×' || operator === '*') result = left * right;
  else if (operator === '÷' || operator === '/') {
    if (left % right !== 0) return null;
    result = left / right;
  } else return null;
  return Number.isInteger(result) ? result : null;
}

function evaluateExpression(values, operators) {
  if (!values.length || values.some((value) => !Number.isInteger(value)) || operators.length !== values.length - 1) return null;
  const numbers = values.slice();
  const signs = operators.slice();
  for (let index = 0; index < signs.length;) {
    if (signs[index] === '×' || signs[index] === '*' || signs[index] === '÷' || signs[index] === '/') {
      const result = binary(numbers[index], signs[index], numbers[index + 1]);
      if (result === null) return null;
      numbers.splice(index, 2, result);
      signs.splice(index, 1);
    } else index += 1;
  }
  let total = numbers[0];
  for (let index = 0; index < signs.length; index += 1) {
    total = binary(total, signs[index], numbers[index + 1]);
    if (total === null) return null;
  }
  return total;
}

function operatorsFor(level, difficulty) {
  const byDifficulty = {
    Easy: ['+', '−'],
    Standard: ['+', '−', '+', '−', '×'],
    Hard: ['+', '−', '×', '÷'],
    Expert: ['+', '−', '×', '÷'],
  };
  let available = byDifficulty[difficulty] || byDifficulty.Easy;
  if (difficulty === 'Easy' && level >= 6) available = ['+', '−', '×'];
  if (difficulty === 'Standard' && level >= 5) available = ['+', '−', '×', '÷'];
  return available;
}

function solutionForSimple(random, allowed) {
  for (let attempt = 0; attempt < 1800; attempt += 1) {
    const values = {
      a: randomInt(2, 14, random), b: randomInt(2, 12, random), x: randomInt(1, 11, random),
      e: randomInt(2, 14, random), y: randomInt(1, 9, random), q: randomInt(1, 12, random),
    };
    const ops = [randomItem(allowed, random), randomItem(allowed, random), randomItem(allowed, random), randomItem(allowed, random), randomItem(allowed, random)];
    values.c = binary(values.a, ops[0], values.b);
    values.d = binary(values.b, ops[1], values.x);
    values.f = binary(values.x, ops[2], values.e);
    values.z = binary(values.d, ops[3], values.y);
    values.r = binary(values.y, ops[4], values.q);
    if (Object.values(values).some((value) => value === null || value < 1 || value > 99)) continue;
    return { values, ops };
  }
  return { values: { a: 3, b: 6, c: 9, x: 2, d: 8, e: 8, f: 10, y: 5, z: 3, q: 1, r: 6 }, ops: ['+', '+', '+', '−', '+'] };
}

function solutionForAdvanced(random, allowed) {
  for (let attempt = 0; attempt < 3000; attempt += 1) {
    const values = {
      a: randomInt(2, 9, random), b: randomInt(2, 8, random), c: randomInt(2, 7, random),
      x: randomInt(1, 8, random), e: randomInt(2, 10, random), y: randomInt(1, 8, random), q: randomInt(1, 8, random),
    };
    const ops = [randomItem(allowed, random), randomItem(allowed, random), randomItem(allowed, random), randomItem(allowed, random), randomItem(allowed, random), randomItem(allowed, random), randomItem(allowed, random)];
    const top = evaluateExpression([values.a, values.b, values.c], [ops[0], ops[1]]);
    values.d = binary(values.b, ops[2], values.x);
    values.y = binary(values.c, ops[3], values.e);
    values.f = binary(values.x, ops[4], values.e);
    values.z = binary(values.d, ops[5], values.y);
    values.r = binary(values.y, ops[6], values.q);
    if (top === null || values.d === null || values.y === null || values.f === null || values.z === null || values.r === null) continue;
    values.t = top;
    if (Object.values(values).some((value) => !Number.isInteger(value) || value < 1 || value > 99)) continue;
    return { values, ops };
  }
  return { values: { a: 3, b: 4, c: 2, t: 11, x: 3, d: 7, e: 5, y: 7, f: 8, z: 14, q: 2, r: 9 }, ops: ['+', '×', '+', '+', '+', '+', '+'] };
}

function solutionForIrregular(random, allowed) {
  const values = {
    a: randomInt(7, 10, random), b: randomInt(2, 5, random), c: randomInt(2, 5, random),
    e: randomInt(2, 4, random), q: randomInt(1, 4, random), u: randomInt(2, 4, random),
  };
  const ops = Array(9).fill('+');
  if (allowed.includes('−') && values.a > values.b && random() < 0.35) ops[0] = '−';
  if (ops[0] === '+' && allowed.includes('×') && random() < 0.55) ops[1] = '×';
  values.t = evaluateExpression([values.a, values.b, values.c], [ops[0], ops[1]]);

  if (allowed.includes('−') && values.a > values.u && random() < 0.35) ops[7] = '−';
  values.v = binary(values.a, ops[7], values.u);
  if (allowed.includes('÷') && random() < 0.2) {
    ops[8] = '÷';
    values.d = values.b + 1;
    values.p = values.v * values.d;
  } else if (allowed.includes('×') && random() < 0.35) {
    ops[8] = '×';
    values.p = 2;
    values.d = values.p * values.v;
  } else if (allowed.includes('−') && random() < 0.35) {
    ops[8] = '−';
    values.d = values.b + 1;
    values.p = values.v + values.d;
  } else {
    values.p = values.b + 2;
    values.d = values.p + values.v;
  }
  values.x = values.d - values.b;
  if (allowed.includes('×') && random() < 0.45) ops[3] = '×';
  values.y = binary(values.c, ops[3], values.e);
  if (allowed.includes('×') && values.x * values.e <= 99 && random() < 0.35) ops[4] = '×';
  values.f = binary(values.x, ops[4], values.e);
  if (allowed.includes('×') && values.d * values.y <= 99 && random() < 0.25) ops[5] = '×';
  else if (allowed.includes('−') && values.d > values.y && random() < 0.3) ops[5] = '−';
  values.z = binary(values.d, ops[5], values.y);
  if (allowed.includes('÷') && values.y % values.q === 0 && random() < 0.4) ops[6] = '÷';
  else if (allowed.includes('−') && values.y > values.q && random() < 0.3) ops[6] = '−';
  values.r = binary(values.y, ops[6], values.q);
  return { values, ops };
}

function createPuzzle(level, difficulty, mode) {
  const runDay = mode === 'daily' ? todayKey() : '';
  const key = [mode, difficulty, level, runDay].join(':');
  if (level === 1 && difficulty === 'Easy' && mode === 'level') {
    return buildPuzzle(key, 'simple', { values: { a: 3, b: 6, c: 9, x: 2, d: 8, e: 8, f: 10, y: 5, z: 3, q: 1, r: 6 }, ops: ['+', '+', '+', '−', '+'] });
  }
  if (level === 5 && difficulty === 'Easy' && mode === 'level') return buildObservedLevelFive(key);
  const random = seededRandom(textSeed(key));
  const allowed = operatorsFor(level, difficulty);
  const irregular = level >= 5 && mode === 'level';
  const advanced = irregular || difficulty === 'Expert';
  const answer = irregular ? solutionForIrregular(random, allowed) : advanced ? solutionForAdvanced(random, allowed) : solutionForSimple(random, allowed);
  return buildPuzzle(key, irregular ? 'irregular' : advanced ? 'advanced' : 'simple', answer);
}

function buildObservedLevelFive(key) {
  const shape = 'observed-level5';
  const rows = 11;
  const cols = 9;
  const hiddenNames = ['topCross', 'topResult', 'leftResult', 'row2Result', 'inner2', 'rightTop', 'rightMiddle', 'lowerMiddle', 'bottomRight'];
  const hidden = new Set(hiddenNames);
  const values = {
    topLeft: 9, topCross: 6, topResult: 15,
    leftMiddle: 12, leftResult: 21,
    center16: 16, center22: 22,
    upper13: 13, inner2: 2,
    row2Result: 29, center20: 20, lower9: 9,
    rightTop: 20, rightMiddle: 5, rightBottom: 25,
    lowerLeft: 14, lowerMiddle: 13, lowerRight: 1,
    bottom18: 18, bottomRight: 19,
  };
  const cells = {};
  const equations = [];

  function addLine(name, tokens, row, col, dx, dy) {
    const lineCells = [];
    tokens.forEach((token, index) => {
      const r = row + dy * index;
      const c = col + dx * index;
      const cellKey = r + '-' + c;
      const cell = token.kind === 'number'
        ? { kind: 'number', variable: token.variable, value: values[token.variable], hidden: hidden.has(token.variable) }
        : { kind: token.kind, value: token.value };
      if (cells[cellKey]) {
        const current = cells[cellKey];
        if (current.kind !== cell.kind || current.value !== cell.value || current.variable !== cell.variable) {
          throw new Error('Observed Level 5 layout collision at ' + cellKey + ' in ' + name);
        }
      } else cells[cellKey] = cell;
      lineCells.push({ row: r, col: c, cellKey });
    });
    equations.push({ name, tokens: lineCells });
  }

  addLine('top', [variable('topLeft'), operator('+'), variable('topCross'), equals, variable('topResult')], 0, 0, 1, 0);
  addLine('left-branch', [variable('topLeft'), operator('+'), variable('leftMiddle'), equals, variable('leftResult')], 0, 0, 0, 1);
  addLine('cross-one', [variable('topCross'), operator('+'), variable('center16'), equals, variable('center22')], 0, 2, 0, 1);
  addLine('cross-two', [variable('topResult'), operator('−'), variable('upper13'), equals, variable('inner2')], 0, 4, 0, 1);
  addLine('middle', [variable('center16'), operator('+'), variable('upper13'), equals, variable('row2Result')], 2, 2, 1, 0);
  addLine('cross-three', [variable('row2Result'), operator('−'), variable('center20'), equals, variable('lower9')], 2, 6, 0, 1);
  addLine('left-join', [variable('center22'), operator('−'), variable('inner2'), equals, variable('center20')], 4, 2, 1, 0);
  addLine('right-branch', [variable('rightTop'), operator('+'), variable('rightMiddle'), equals, variable('rightBottom')], 4, 8, 0, 1);
  addLine('lower', [variable('lowerLeft'), operator('−'), variable('lower9'), equals, variable('rightMiddle')], 6, 4, 1, 0);
  addLine('cross-four', [variable('lowerLeft'), operator('−'), variable('lowerMiddle'), equals, variable('lowerRight')], 6, 4, 0, 1);
  addLine('bottom', [variable('lowerRight'), operator('+'), variable('bottom18'), equals, variable('bottomRight')], 10, 4, 1, 0);

  return {
    key, shape, rows, cols, cells, equations,
    slots: hiddenNames.map((name) => ({ variable: name, value: values[name] })),
  };
}

function variable(name) { return { kind: 'number', variable: name }; }
function operator(value) { return { kind: 'operator', value }; }
const equals = { kind: 'equals', value: '=' };

function buildPuzzle(key, shape, answer) {
  const { values, ops } = answer;
  const cells = {};
  const equations = [];
  const hiddenNames = shape === 'irregular' ? ['t', 'u', 'v', 'x', 'f', 'r', 'p'] : shape === 'advanced' ? ['t', 'x', 'y', 'f', 'r'] : ['c', 'x', 'f', 'y', 'r'];
  const hidden = new Set(hiddenNames);
  const size = shape === 'irregular' ? { rows: 9, cols: 9 } : { rows: 9, cols: 7 };

  function addLine(name, tokens, row, col, dx, dy) {
    const lineCells = [];
    tokens.forEach((token, index) => {
      const r = row + dy * index;
      const c = col + dx * index;
      const keyAt = r + '-' + c;
      let cell;
      if (token.kind === 'number') {
        const variableName = token.variable;
        cell = {
          kind: 'number', variable: variableName, value: values[variableName], hidden: hidden.has(variableName),
        };
      } else cell = { kind: token.kind, value: token.value };
      if (cells[keyAt]) {
        const current = cells[keyAt];
        if (current.kind !== cell.kind || current.value !== cell.value || current.variable !== cell.variable) {
          throw new Error('Puzzle layout collision at ' + keyAt + ' in ' + name);
        }
      } else cells[keyAt] = cell;
      lineCells.push({ row: r, col: c, cellKey: keyAt });
    });
    equations.push({ name, tokens: lineCells });
  }

  if (shape === 'simple') {
    addLine('top', [variable('a'), operator(ops[0]), variable('b'), equals, variable('c')], 0, 0, 1, 0);
    addLine('cross-one', [variable('b'), operator(ops[1]), variable('x'), equals, variable('d')], 0, 2, 0, 1);
    addLine('middle', [variable('x'), operator(ops[2]), variable('e'), equals, variable('f')], 2, 2, 1, 0);
    addLine('lower', [variable('d'), operator(ops[3]), variable('y'), equals, variable('z')], 4, 2, 1, 0);
    addLine('cross-two', [variable('y'), operator(ops[4]), variable('q'), equals, variable('r')], 4, 4, 0, 1);
  } else if (shape === 'irregular') {
    addLine('top', [variable('a'), operator(ops[0]), variable('b'), operator(ops[1]), variable('c'), equals, variable('t')], 0, 2, 1, 0);
    addLine('left-branch', [variable('a'), operator(ops[7]), variable('u'), equals, variable('v')], 0, 2, 0, 1);
    addLine('cross-one', [variable('b'), operator(ops[2]), variable('x'), equals, variable('d')], 0, 4, 0, 1);
    addLine('cross-two', [variable('c'), operator(ops[3]), variable('e'), equals, variable('y')], 0, 6, 0, 1);
    addLine('middle', [variable('x'), operator(ops[4]), variable('e'), equals, variable('f')], 2, 4, 1, 0);
    addLine('left-join', [variable('p'), operator(ops[8]), variable('v'), equals, variable('d')], 4, 0, 1, 0);
    addLine('lower', [variable('d'), operator(ops[5]), variable('y'), equals, variable('z')], 4, 4, 1, 0);
    addLine('cross-three', [variable('y'), operator(ops[6]), variable('q'), equals, variable('r')], 4, 6, 0, 1);
  } else {
    addLine('top', [variable('a'), operator(ops[0]), variable('b'), operator(ops[1]), variable('c'), equals, variable('t')], 0, 0, 1, 0);
    addLine('cross-one', [variable('b'), operator(ops[2]), variable('x'), equals, variable('d')], 0, 2, 0, 1);
    addLine('cross-two', [variable('c'), operator(ops[3]), variable('e'), equals, variable('y')], 0, 4, 0, 1);
    addLine('middle', [variable('x'), operator(ops[4]), variable('e'), equals, variable('f')], 2, 2, 1, 0);
    addLine('lower', [variable('d'), operator(ops[5]), variable('y'), equals, variable('z')], 4, 2, 1, 0);
    addLine('cross-three', [variable('y'), operator(ops[6]), variable('q'), equals, variable('r')], 4, 4, 0, 1);
  }
  const slots = hiddenNames.map((name) => ({ variable: name, value: values[name] }));
  return { key, shape, rows: size.rows, cols: size.cols, cells, equations, slots };
}

function beginGame(fresh) {
  const targetLevel = state.mode === 'daily' ? 1 + (textSeed(todayKey()) % 4) : state.level;
  state.puzzle = createPuzzle(targetLevel, state.difficulty, state.mode);
  state.placed = {};
  state.selectedTile = null;
  state.selectedSlot = null;
  state.hoveredSlot = null;
  state.notes = {};
  state.notesOn = false;
  state.noteValue = null;
  state.undoStack = [];
  state.won = false;
  state.paused = false;
  state.elapsed = 0;
  state.tileList = state.puzzle.slots.map((slot, index) => ({ id: index, variable: slot.variable, value: slot.value }));
  if (!fresh) {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      if (saved.run && saved.run.key === state.puzzle.key) {
        state.placed = saved.run.placed || {};
        state.elapsed = Math.max(0, Number(saved.run.elapsed) || 0);
        state.undoStack = Object.entries(state.placed).map(([variableName, tileId]) => ({ variable: variableName, tileId }));
      }
    } catch (_) { /* Start a fresh board when a saved run cannot be read. */ }
  }
  ui.home.hidden = true;
  ui.game.hidden = false;
  ui.gameTitle.textContent = state.mode === 'daily' ? 'Daily Puzzle' : 'Level' + targetLevel;
  ui.gameDifficulty.textContent = state.difficulty;
  ui.timer.textContent = formatTime(state.elapsed);
  audio.unlock();
  audio.startMusic();
  renderAll();
  startTimer();
  if (!state.tutorialSeen && state.mode !== 'daily') showDialog(ui.tutorial);
  saveState();
}

function startTimer() {
  stopTimer();
  state.timerId = window.setInterval(() => {
    if (state.paused || ui.game.hidden || state.won) return;
    state.elapsed += 1;
    ui.timer.textContent = formatTime(state.elapsed);
    if (state.elapsed % 5 === 0) saveState();
  }, 1000);
}

function stopTimer() {
  if (state.timerId) window.clearInterval(state.timerId);
  state.timerId = null;
}

function homeLabel() {
  if (state.mode === 'daily') return 'DAILY PUZZLE';
  if (state.mode === 'endless') return 'ENDLESS';
  return 'LEVEL ' + state.level;
}

function updateHome() {
  ui.homeCoins.textContent = String(state.coins);
  ui.gameCoins.textContent = String(state.coins);
  ui.homeLevel.textContent = '00:00';
  ui.playLabel.textContent = homeLabel();
  ui.difficultyLabel.textContent = state.difficulty;
  const progress = Math.min(60, state.flowers);
  ui.flowerProgress.textContent = progress + ' / 60';
  ui.flowerFill.style.setProperty('--flower-progress', (progress / 60) * 100 + '%');
  document.querySelectorAll('.mode-card').forEach((button) => button.classList.toggle('is-active', button.dataset.mode === state.mode));
  ui.musicToggle.setAttribute('aria-pressed', String(state.musicEnabled));
  ui.musicToggle.querySelector('b').textContent = state.musicEnabled ? 'ON' : 'OFF';
  ui.effectsToggle.setAttribute('aria-pressed', String(state.effectsEnabled));
  ui.effectsToggle.querySelector('b').textContent = state.effectsEnabled ? 'ON' : 'OFF';
  ui.vibrationToggle.setAttribute('aria-pressed', String(state.vibrationEnabled));
  ui.vibrationToggle.querySelector('b').textContent = state.vibrationEnabled ? 'ON' : 'OFF';
  const flowerCount = Math.floor(state.flowers / 35);
  $('#galleryCount').textContent = flowerCount + (flowerCount === 1 ? ' flower collected' : ' flowers collected');
}

function getValue(cell) {
  if (cell.kind !== 'number') return cell.value;
  if (!cell.hidden) return cell.value;
  const tileId = state.placed[cell.variable];
  if (tileId === undefined) return null;
  const tile = state.tileList.find((entry) => entry.id === Number(tileId));
  return tile ? tile.value : null;
}

function evaluateEquation(equation) {
  const tokenCells = equation.tokens.map((position) => ({ position, cell: state.puzzle.cells[position.cellKey] }));
  const equalIndex = tokenCells.findIndex((entry) => entry.cell.kind === 'equals');
  const left = tokenCells.slice(0, equalIndex);
  const right = tokenCells.slice(equalIndex + 1);
  const current = tokenCells.map((entry) => getValue(entry.cell));
  if (current.some((value, index) => tokenCells[index].cell.kind === 'number' && value === null)) return { complete: false, correct: false };
  const numbers = left.filter((entry) => entry.cell.kind === 'number').map((entry) => getValue(entry.cell));
  const operators = left.filter((entry) => entry.cell.kind === 'operator').map((entry) => entry.cell.value);
  const result = right.length ? getValue(right[0].cell) : null;
  const computed = evaluateExpression(numbers, operators);
  return { complete: true, correct: computed !== null && computed === result };
}

function allEquationsCorrect() {
  return state.puzzle.equations.every((equation) => {
    const status = evaluateEquation(equation);
    return status.complete && status.correct;
  });
}

function renderBoard() {
  if (!state.puzzle) return;
  ui.game.dataset.puzzleShape = state.puzzle.shape;
  ui.board.style.setProperty('--cols', state.puzzle.cols);
  ui.board.style.setProperty('--rows', state.puzzle.rows);
  ui.board.dataset.shape = state.puzzle.shape;
  ui.board.replaceChildren();
  const statesByCell = new Map();
  for (const equation of state.puzzle.equations) {
    const status = evaluateEquation(equation);
    if (!status.complete) continue;
    for (const token of equation.tokens) {
      const cell = state.puzzle.cells[token.cellKey];
      if (cell.kind !== 'number') continue;
      const previous = statesByCell.get(token.cellKey) || [];
      previous.push(status.correct);
      statesByCell.set(token.cellKey, previous);
    }
  }
  for (let row = 0; row < state.puzzle.rows; row += 1) {
    for (let col = 0; col < state.puzzle.cols; col += 1) {
      const cellKey = row + '-' + col;
      const cell = state.puzzle.cells[cellKey];
      if (!cell) {
        const spacer = document.createElement('span');
        spacer.className = 'board-space';
        spacer.setAttribute('aria-hidden', 'true');
        ui.board.appendChild(spacer);
        continue;
      }
      const element = cell.hidden ? document.createElement('button') : document.createElement('div');
      element.className = 'math-cell';
      element.style.gridRow = String(row + 1);
      element.style.gridColumn = String(col + 1);
      if (cell.kind === 'operator') element.classList.add('is-operator');
      if (cell.kind === 'equals') element.classList.add('is-equals');
      if (cell.hidden) {
        const placed = state.placed[cell.variable] !== undefined;
        const values = statesByCell.get(cellKey) || [];
        const hasWrong = values.includes(false);
        const hasRight = values.includes(true);
        element.type = 'button';
        element.classList.add('is-blank');
        element.dataset.variable = cell.variable;
        element.setAttribute('aria-label', placed ? 'Placed number ' + getValue(cell) + ', tap to remove' : 'Empty number cell');
        if (!placed) element.textContent = '';
        else {
          element.textContent = String(getValue(cell));
          element.classList.add('is-filled');
          if (hasWrong) element.classList.add('is-wrong');
          else if (hasRight) element.classList.add('is-solved');
        }
        if (state.selectedSlot === cell.variable && !placed) element.classList.add('is-selected');
        if (state.hoveredSlot === cell.variable && !placed) element.classList.add('is-drag-target');
        const marks = state.notes[cell.variable];
        if (!placed && marks && marks.length) {
          element.classList.add('note-mark');
          element.dataset.notes = marks.slice(0, 5).join(' ');
        }
        element.addEventListener('click', () => handleBlankTap(cell.variable));
      } else {
        element.classList.add('is-fixed');
        element.textContent = cell.kind === 'number' ? String(cell.value) : cell.value;
        if (cell.kind === 'number') {
          const values = statesByCell.get(cellKey) || [];
          if (values.includes(false)) element.classList.add('is-wrong');
          else if (values.includes(true)) element.classList.add('is-solved');
        }
        element.setAttribute('aria-hidden', 'true');
      }
      ui.board.appendChild(element);
    }
  }
}

function renderTray() {
  ui.tray.replaceChildren();
  const free = state.tileList.filter((tile) => !Object.values(state.placed).some((id) => Number(id) === tile.id)).sort((left, right) => left.value - right.value);
  ui.tray.dataset.shape = state.puzzle?.shape || '';
  if (!free.length) {
    const message = document.createElement('div');
    message.className = 'empty-tray-message';
    message.textContent = 'Checking your equations…';
    ui.tray.appendChild(message);
    return;
  }
  for (const tile of free) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'number-tile' + (state.selectedTile === tile.id ? ' is-selected' : '');
    button.dataset.tileId = String(tile.id);
    button.textContent = String(tile.value);
    button.setAttribute('aria-label', 'Number ' + tile.value);
    ui.tray.appendChild(button);
  }
}

function renderAll() {
  updateHome();
  renderBoard();
  renderTray();
  $('#notesButton').setAttribute('aria-pressed', String(state.notesOn));
  ui.shelfLabel.textContent = state.notesOn ? (state.noteValue === null ? 'CHOOSE A NUMBER TO MAKE A NOTE' : 'TAP AN EMPTY SQUARE TO NOTE ' + state.noteValue) : 'CHOOSE A NUMBER';
  $('#undoButton').disabled = state.undoStack.length === 0;
  $('#undoButton').style.opacity = state.undoStack.length ? '1' : '.58';
}

function showDialog(dialog) {
  ui.modal.hidden = false;
  ui.modal.setAttribute('aria-hidden', 'false');
  document.querySelectorAll('.dialog-card').forEach((card) => { card.hidden = card !== dialog; });
  state.paused = true;
}

function closeDialog() {
  document.querySelectorAll('.dialog-card').forEach((card) => { card.hidden = true; });
  ui.modal.hidden = true;
  ui.modal.setAttribute('aria-hidden', 'true');
  state.paused = false;
  if (!ui.game.hidden && !state.won) startTimer();
}

function flashToast(message) {
  window.clearTimeout(state.toastId);
  ui.toast.textContent = message;
  ui.toast.classList.add('is-visible');
  state.toastId = window.setTimeout(() => ui.toast.classList.remove('is-visible'), 1700);
}

function handleBlankTap(variableName) {
  if (!state.puzzle || state.won) return;
  if (state.notesOn) {
    if (state.noteValue === null) {
      flashToast('Choose a number to note first');
      return;
    }
    const current = state.notes[variableName] || [];
    state.notes[variableName] = current.includes(state.noteValue) ? current.filter((value) => value !== state.noteValue) : current.concat(state.noteValue);
    audio.playTap();
    renderAll();
    return;
  }
  if (state.placed[variableName] !== undefined) {
    removePlacement(variableName);
    return;
  }
  if (state.selectedTile === null) {
    flashToast('Choose a green number tile first');
    state.selectedSlot = variableName;
    renderBoard();
    return;
  }
  placeTile(state.selectedTile, variableName);
}

function placeTile(tileId, variableName, hinted) {
  const tile = state.tileList.find((entry) => entry.id === Number(tileId));
  if (!tile || state.placed[variableName] !== undefined) return;
  if (Object.values(state.placed).some((id) => Number(id) === tile.id)) return;
  const before = state.puzzle.equations.map((equation) => evaluateEquation(equation).correct);
  state.placed[variableName] = tile.id;
  state.undoStack.push({ variable: variableName, tileId: tile.id });
  state.selectedTile = null;
  state.selectedSlot = null;
  const after = state.puzzle.equations.map((equation) => evaluateEquation(equation));
  const newlySolved = after.filter((status, index) => status.complete && status.correct && !before[index]).length;
  const hasNewWrong = after.some((status, index) => status.complete && !status.correct && !before[index]);
  if (newlySolved) audio.playEquation();
  else if (hasNewWrong) audio.playBlocked();
  else audio.playPlace();
  vibrate(hasNewWrong ? 35 : newlySolved ? [8, 18, 8] : 9);
  if (newlySolved) flashToast(newlySolved === 1 ? 'Equation solved!' : newlySolved + ' equations solved!');
  renderAll();
  saveState();
  if (allEquationsCorrect()) completePuzzle();
  else if (hinted) flashToast('A number revealed');
}

function removePlacement(variableName) {
  const tileId = Number(state.placed[variableName]);
  delete state.placed[variableName];
  state.undoStack = state.undoStack.filter((move) => move.variable !== variableName);
  state.selectedTile = tileId;
  state.selectedSlot = variableName;
  audio.playTap();
  renderAll();
  saveState();
}

function undoMove() {
  const move = state.undoStack.pop();
  if (!move) return;
  delete state.placed[move.variable];
  state.selectedTile = move.tileId;
  state.selectedSlot = move.variable;
  audio.playUndo();
  renderAll();
  saveState();
}

function revealHint() {
  if (!state.puzzle || state.won) return;
  const slot = state.puzzle.slots.find((entry) => state.placed[entry.variable] === undefined);
  if (!slot) return;
  if (state.coins < 10) {
    flashToast('A hint costs 10 coins');
    audio.playBlocked();
    return;
  }
  const tile = state.tileList.find((entry) => entry.value === slot.value && !Object.values(state.placed).some((id) => Number(id) === entry.id));
  if (!tile) return;
  state.coins -= 10;
  audio.playHint();
  placeTile(tile.id, slot.variable, true);
  updateHome();
  saveState();
}

function completePuzzle() {
  if (state.won) return;
  state.won = true;
  stopTimer();
  state.coins += 25;
  state.flowers = Math.min(60, state.flowers + state.tileList.length * 7);
  if (state.mode === 'daily') state.dailyDoneKey = todayKey();
  $('#winCoins').textContent = String(state.coins);
  const flowerProgress = Math.min(60, state.flowers);
  $('#winFlowerProgress').textContent = flowerProgress + ' / 60';
  $('#winModal .win-orbit').style.setProperty('--flower-progress', (flowerProgress / 60) * 100 + '%');
  $('#continueButton').textContent = state.mode === 'daily' ? 'CLAIM FLOWER' : 'LEVEL ' + (state.level + 1);
  audio.playWin();
  vibrate([18, 25, 36]);
  updateHome();
  state.puzzle = null;
  saveState();
  window.setTimeout(() => showDialog(ui.win), 280);
}

function continueAfterWin() {
  closeDialog();
  if (state.mode === 'daily') {
    goHome();
    flashToast('Daily flower added to your garden');
    return;
  }
  state.level += 1;
  state.mode = state.mode === 'endless' ? 'endless' : 'level';
  saveState();
  beginGame(true);
}

function goHome() {
  closeDialog();
  stopTimer();
  audio.stopMusic();
  ui.game.hidden = true;
  ui.home.hidden = false;
  if (state.won) state.puzzle = null;
  state.won = false;
  updateHome();
  saveState();
}

function cycleDifficulty() {
  const index = DIFFICULTIES.indexOf(state.difficulty);
  state.difficulty = DIFFICULTIES[(index + 1) % DIFFICULTIES.length];
  audio.unlock();
  audio.playTap();
  updateHome();
  if (!ui.game.hidden) {
    ui.gameDifficulty.textContent = state.difficulty;
    beginGame(true);
  }
  saveState();
}

function chooseMode(mode) {
  state.mode = mode;
  audio.unlock();
  audio.playTap();
  updateHome();
  saveState();
}

function onTrayClick(event) {
  const tileButton = event.target.closest('.number-tile');
  if (!tileButton || state.suppressClick) return;
  const tile = state.tileList.find((entry) => entry.id === Number(tileButton.dataset.tileId));
  if (!tile) return;
  audio.unlock();
  if (state.notesOn) {
    state.noteValue = tile.value;
    state.selectedTile = null;
    flashToast('Tap an empty square to add note ' + tile.value);
  } else {
    if (state.selectedSlot !== null) placeTile(tile.id, state.selectedSlot);
    else {
      state.selectedTile = tile.id;
      audio.playTap();
    }
  }
  renderAll();
}

function onTrayPointerDown(event) {
  const tileButton = event.target.closest('.number-tile');
  if (!tileButton || state.notesOn || event.button > 0) return;
  const tile = state.tileList.find((entry) => entry.id === Number(tileButton.dataset.tileId));
  if (!tile) return;
  state.draggingTile = tile.id;
  state.hoveredSlot = null;
  ui.floating.textContent = String(tile.value);
  ui.floating.classList.add('is-visible');
  moveFloating(event.clientX, event.clientY);
  try { tileButton.setPointerCapture(event.pointerId); } catch (_) { /* Pointer capture is optional on older mobile browsers. */ }
}

function moveFloating(x, y) {
  ui.floating.style.left = (x - 22) + 'px';
  ui.floating.style.top = (y - 22) + 'px';
}

function onPointerMove(event) {
  if (state.draggingTile === undefined) return;
  moveFloating(event.clientX, event.clientY);
  const destination = document.elementFromPoint(event.clientX, event.clientY);
  const blank = destination && destination.closest('.math-cell.is-blank:not(.is-filled)');
  const nextSlot = blank ? blank.dataset.variable : null;
  if (nextSlot === state.hoveredSlot) return;
  if (state.hoveredSlot) {
    const previous = document.querySelector('.math-cell[data-variable="' + state.hoveredSlot + '"]');
    if (previous) previous.classList.remove('is-drag-target');
  }
  state.hoveredSlot = nextSlot;
  if (blank) blank.classList.add('is-drag-target');
}

function onPointerUp(event) {
  if (state.draggingTile === undefined) return;
  const tileId = state.draggingTile;
  state.draggingTile = undefined;
  ui.floating.classList.remove('is-visible');
  if (state.hoveredSlot) {
    const previous = document.querySelector('.math-cell[data-variable="' + state.hoveredSlot + '"]');
    if (previous) previous.classList.remove('is-drag-target');
  }
  state.hoveredSlot = null;
  const destination = document.elementFromPoint(event.clientX, event.clientY);
  const blank = destination && destination.closest('.math-cell.is-blank');
  if (blank && !state.notesOn) {
    audio.unlock();
    placeTile(tileId, blank.dataset.variable);
    state.suppressClick = true;
    window.setTimeout(() => { state.suppressClick = false; }, 80);
  } else if (Math.abs(event.clientX - state.dragStartX) > 8 || Math.abs(event.clientY - state.dragStartY) > 8) {
    state.suppressClick = true;
    window.setTimeout(() => { state.suppressClick = false; }, 80);
  }
}

function toggleNotes() {
  state.notesOn = !state.notesOn;
  state.noteValue = null;
  state.selectedTile = null;
  audio.playTap();
  renderAll();
}

function showSettings() {
  audio.unlock();
  showDialog(ui.settings);
}

function toggleAudio(kind) {
  audio.unlock();
  if (kind === 'music') {
    state.musicEnabled = !state.musicEnabled;
    audio.setMusicEnabled(state.musicEnabled);
  } else {
    state.effectsEnabled = !state.effectsEnabled;
    audio.setEffectsEnabled(state.effectsEnabled);
  }
  updateHome();
  saveState();
}

function vibrate(pattern) {
  if (state.vibrationEnabled && navigator.vibrate) navigator.vibrate(pattern);
}

function toggleVibration() {
  state.vibrationEnabled = !state.vibrationEnabled;
  if (state.vibrationEnabled) vibrate(10);
  updateHome();
  saveState();
}

function setDaily() {
  chooseMode('daily');
  if (state.dailyDoneKey === todayKey()) flashToast('Today’s puzzle is complete');
}

function startFromHome(fresh) {
  audio.unlock();
  if (state.mode === 'daily' && state.dailyDoneKey === todayKey() && !fresh) {
    flashToast('Today’s puzzle is complete');
    return;
  }
  beginGame(Boolean(fresh));
}

$('#playButton').addEventListener('click', () => startFromHome(false));
$('#newGameButton').addEventListener('click', () => startFromHome(true));
ui.difficultyButton.addEventListener('click', cycleDifficulty);
ui.gameDifficulty.addEventListener('click', cycleDifficulty);
document.querySelectorAll('.mode-card').forEach((button) => button.addEventListener('click', () => chooseMode(button.dataset.mode)));
$('#homeSettings').addEventListener('click', showSettings);
$('#levelNav').addEventListener('click', () => chooseMode('level'));
$('#endlessNav').addEventListener('click', () => chooseMode('endless'));
$('#backButton').addEventListener('click', goHome);
$('#pauseButton').addEventListener('click', () => showDialog(ui.pause));
$('#tutorialContinue').addEventListener('click', () => { state.tutorialSeen = true; saveState(); closeDialog(); });
$('#resumeButton').addEventListener('click', closeDialog);
$('#restartButton').addEventListener('click', () => { closeDialog(); beginGame(true); });
$('#pauseHomeButton').addEventListener('click', goHome);
$('#continueButton').addEventListener('click', continueAfterWin);
$('#winHomeButton').addEventListener('click', goHome);
$('#undoButton').addEventListener('click', undoMove);
$('#hintButton').addEventListener('click', revealHint);
$('#notesButton').addEventListener('click', toggleNotes);
$('#dailyNav').addEventListener('click', setDaily);
$('#galleryButton').addEventListener('click', () => showDialog(ui.quest));
$('#galleryNav').addEventListener('click', () => showDialog(ui.gallery));
ui.musicToggle.addEventListener('click', () => toggleAudio('music'));
ui.effectsToggle.addEventListener('click', () => toggleAudio('effects'));
ui.vibrationToggle.addEventListener('click', toggleVibration);
ui.tray.addEventListener('click', onTrayClick);
ui.tray.addEventListener('pointerdown', (event) => {
  state.dragStartX = event.clientX;
  state.dragStartY = event.clientY;
  onTrayPointerDown(event);
});
window.addEventListener('pointermove', onPointerMove);
window.addEventListener('pointerup', onPointerUp);
window.addEventListener('pointercancel', onPointerUp);
document.querySelectorAll('[data-close]').forEach((button) => button.addEventListener('click', closeDialog));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (!ui.modal.hidden) closeDialog();
    else if (!ui.game.hidden) showDialog(ui.pause);
  }
});

readSavedState();
audio.setMusicEnabled(state.musicEnabled);
audio.setEffectsEnabled(state.effectsEnabled);
updateHome();
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('./sw.js').catch(() => {});

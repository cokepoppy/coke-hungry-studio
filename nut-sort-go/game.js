import { NutSortAudio } from './audio.js';

const $ = (selector) => document.querySelector(selector);
const ui = {
  home: $('#homeScreen'), game: $('#gameScreen'), homeScrews: $('#homeScrews'), homeLevel: $('#homeLevel'), buildCloseButton: $('#buildCloseButton'),
  world: $('#worldMapScreen'), mapScrews: $('#mapScrews'), mapCurrentTitle: $('#mapCurrentTitle'), mapCurrentSubtitle: $('#mapCurrentSubtitle'),
  daily: $('#dailyBonusScreen'), dailyScrews: $('#dailyScrews'), bonusStatus: $('#bonusStatus'), bonusClaimButton: $('#bonusClaimButton'),
  room: $('#roomDiorama'), roomTitle: $('#roomTitle'), roomStageLabel: $('#roomStageLabel'), roomHint: $('#roomHint'), roomRestorePercent: $('#roomRestorePercent'), buildIcon: $('.build-icon'),
  roomDots: $('#roomDots'), buildButton: $('#buildButton'), buildLabel: $('#buildLabel'), buildCost: $('#buildCost'),
  buildProgress: $('#buildProgress'), levelTitle: $('#levelTitle'), progressCount: $('#progressCount'),
  boltField: $('#boltField'), callout: $('#moveCallout'), hand: $('#tutorialHand'), ghost: $('#nutGhost'), clearEffect: $('#clearEffect'), clearBanner: $('.clear-banner'), modal: $('#modalLayer'), sourceResultCapture: $('#sourceResultCapture'),
  tutorial: $('#tutorialModal'), settings: $('#settingsModal'), win: $('#winModal'), roomModal: $('#roomModal'),
  toast: $('#toast'), musicToggle: $('#musicToggle'), effectsToggle: $('#effectsToggle'), vibrationToggle: $('#vibrationToggle'),
};

const STORAGE_KEY = 'nut-sort-go-progress-v1';
const CAPACITY = 4;
const COLORS = [
  { id: 'red', name: 'Red', screw: '#e43a50' }, { id: 'yellow', name: 'Yellow', screw: '#f5bd2a' },
  { id: 'green', name: 'Green', screw: '#48bb45' }, { id: 'cyan', name: 'Aqua', screw: '#21b8c4' },
  { id: 'pink', name: 'Pink', screw: '#e65dbd' }, { id: 'purple', name: 'Violet', screw: '#7953d5' },
  { id: 'orange', name: 'Orange', screw: '#ed8132' }, { id: 'blue', name: 'Blue', screw: '#418be0' },
];
const audio = new NutSortAudio();
const state = {
  level: 1, sublevel: 1, screws: 0, runScrews: 0, runSolvedCount: 0, buildStage: 0, roomBuildPrompt: false, buildPointerActive: false, buildProgress: 0, tutorialSeen: false, musicEnabled: true, effectsEnabled: true,
  dailyStreak: 0, dailyLastDate: '',
  vibrationEnabled: true, tubes: [], colors: [], capacity: CAPACITY, selectedBolt: null, solutionPath: [], clearRingTimer: null, clearRingEndTimer: null,
  undoStack: [], lastMovedTo: -1, stackSparkle: null, hintMove: null, won: false, pendingWin: false, pendingReward: 0, pendingRewardTimer: null,
  displayedEarlyScrews: null, displayedEarlyScoreTimer: null,
  suppressClick: false, suppressPlayClick: false, suppressPlayClickTimer: null, toastId: null, tutorialStep: 0, tutorialTimer: null, buildTimer: null, buildStartedAt: 0, draggingBolt: undefined,
  currentLevelKey: '', savedRun: null, resultTimer: null, resultFrameTimer: null, displayedRunScrews: null, progressDisplayGeneration: 0,
};

function randomFor(seedText) {
  let seed = hash(seedText) || 1;
  return () => {
    seed += 0x6D2B79F5;
    let value = seed;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(value) {
  let result = 2166136261;
  for (const character of String(value)) result = Math.imul(result ^ character.charCodeAt(0), 16777619);
  return result >>> 0;
}

function choice(items, random) { return items[Math.floor(random() * items.length)]; }
function cloneTubes(tubes) { return tubes.map((tube) => tube.slice()); }
function clonePath(path) { return path ? path.map((move) => ({ ...move })) : null; }
function sameColor(tube) { return tube.length > 0 && tube.every((color) => color === tube[0]); }
function topColor(tube) { return tube.length ? tube[tube.length - 1] : null; }

function colorCountFor(level) { return level >= 7 ? 6 : Math.min(6, 2 + Math.floor((level - 1) / 2)); }
function emptyCountFor(level) { return level <= 2 ? 1 : 2; }
function puzzleKey(level) { return 'level-' + level; }
function currentPuzzleKey() {
  if (state.level === 1 && state.sublevel === 2) return 'level-1-2';
  if (state.level === 4) return 'level-4-reference-2026-12-03';
  return puzzleKey(state.level);
}

function buildPuzzle(level) {
  if (level === 1 && state.sublevel === 1) {
    return { key: 'level-1-1', level, colors: ['red'], capacity: CAPACITY, tubes: [['red', 'red'], ['red', 'red']], solutionPath: [{ from: 0, to: 1 }, { from: 0, to: 1 }] };
  }
  if (level === 1 && state.sublevel === 2) {
    return {
      key: 'level-1-2', level, colors: ['red', 'yellow'], capacity: CAPACITY,
      tubes: [['red', 'red', 'yellow', 'red'], ['yellow', 'yellow', 'yellow', 'red'], []],
      solutionPath: [{ from: 1, to: 2 }, { from: 0, to: 2 }, { from: 0, to: 1 }, { from: 0, to: 2 }, { from: 0, to: 2 }],
    };
  }
  if (level === 3) {
    return {
      key: 'level-3', level, colors: ['red', 'yellow', 'green'], capacity: CAPACITY,
      tubes: [['red', 'yellow', 'yellow', 'yellow'], ['green', 'red', 'red', 'red'], ['yellow', 'green', 'green', 'green'], [], []],
      solutionPath: [
        { from: 2, to: 3 }, { from: 2, to: 3 }, { from: 2, to: 3 },
        { from: 0, to: 2 }, { from: 0, to: 2 }, { from: 0, to: 2 },
        { from: 1, to: 0 }, { from: 1, to: 0 }, { from: 1, to: 0 },
        { from: 1, to: 3 },
      ],
    };
  }
  if (level === 4) {
    return {
      key: 'level-4-reference-2026-12-03', level, colors: ['red', 'yellow', 'green', 'cyan'], capacity: CAPACITY,
      tubes: [
        ['red', 'yellow', 'yellow', 'yellow'],
        ['green', 'red', 'green', 'green'],
        ['yellow', 'cyan', 'cyan', 'cyan'],
        ['green', 'cyan', 'red', 'red'],
        [], [],
      ],
      solutionPath: [
        { from: 3, to: 4 }, { from: 3, to: 4 },
        { from: 0, to: 5 }, { from: 0, to: 5 }, { from: 0, to: 5 },
        { from: 0, to: 4 },
        { from: 1, to: 0 }, { from: 1, to: 0 }, { from: 1, to: 4 },
        { from: 1, to: 0 },
        { from: 2, to: 1 }, { from: 2, to: 1 }, { from: 3, to: 1 },
        { from: 3, to: 0 }, { from: 2, to: 1 }, { from: 2, to: 5 },
      ],
    };
  }
  const count = colorCountFor(level);
  const emptyCount = emptyCountFor(level);
  const palette = COLORS.slice(0, count);
  const random = randomFor('nut-sort-' + level + '-' + count);
  const solvedOrder = level === 8
    ? ['purple', null, 'red', null, 'pink', 'cyan', 'green', 'yellow']
    : palette.map((color) => color.id).concat(Array.from({ length: emptyCount }, () => null));
  const tubes = solvedOrder.map((color) => color ? Array(CAPACITY).fill(color) : []);
  const reverseSteps = [];
  let lastReverse = null;
  const desiredMoves = Math.min(44, 5 + count * 4 + level * 2);
  for (let step = 0; step < desiredMoves; step += 1) {
    const candidates = [];
    for (let from = 0; from < tubes.length; from += 1) {
      const source = tubes[from];
      if (!source.length) continue;
      const color = topColor(source);
      if (source.length > 1 && source[source.length - 2] !== color) continue;
      for (let to = 0; to < tubes.length; to += 1) {
        if (to === from || tubes[to].length >= CAPACITY) continue;
        if (lastReverse && from === lastReverse.to && to === lastReverse.from) continue;
        candidates.push({ from, to, color, mixed: Boolean(topColor(tubes[to]) && topColor(tubes[to]) !== color) });
      }
    }
    if (!candidates.length) break;
    const mixed = candidates.filter((move) => move.mixed);
    const move = mixed.length && random() > .22 ? choice(mixed, random) : choice(candidates, random);
    const color = tubes[move.from].pop();
    tubes[move.to].push(color);
    reverseSteps.push({ from: move.to, to: move.from, color });
    lastReverse = move;
  }
  const solutionPath = reverseSteps.reverse();
  if (level === 7 && tubes.length === 8) {
    // The available Level 7 recording groups its two empty bolts at the lower
    // right. Preserve the generated puzzle and solution, changing only slot order.
    const emptySlots = tubes.map((tube, index) => tube.length ? -1 : index).filter((index) => index >= 0);
    if (emptySlots.length === 2) {
      const slotOrder = tubes.map((_, index) => index).filter((index) => tubes[index].length).concat(emptySlots);
      const newIndex = [];
      slotOrder.forEach((oldIndex, index) => { newIndex[oldIndex] = index; });
      const reordered = slotOrder.map((oldIndex) => tubes[oldIndex]);
      tubes.splice(0, tubes.length, ...reordered);
      for (const move of solutionPath) {
        move.from = newIndex[move.from];
        move.to = newIndex[move.to];
      }
    }
  }
  return {
    key: puzzleKey(level), level, colors: palette.map((color) => color.id), capacity: CAPACITY,
    tubes, solutionPath,
  };
}

function readSavedState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    state.level = Math.max(1, Number(saved.level) || 1);
    state.sublevel = state.level === 1 && Number(saved.sublevel) === 2 ? 2 : 1;
    state.screws = Number.isFinite(Number(saved.screws)) ? Math.max(0, Number(saved.screws)) : 0;
    state.runScrews = Number.isFinite(Number(saved.runScrews)) ? Math.max(0, Number(saved.runScrews)) : 0;
    state.runSolvedCount = Number.isFinite(Number(saved.runSolvedCount)) ? Math.max(0, Number(saved.runSolvedCount)) : 0;
    state.buildStage = Number(saved.buildStage) > 0 ? 3 : 0;
    state.roomBuildPrompt = Boolean(saved.roomBuildPrompt);
    state.tutorialSeen = Boolean(saved.tutorialSeen);
    state.musicEnabled = saved.musicEnabled !== false;
    state.effectsEnabled = saved.effectsEnabled !== false;
    state.vibrationEnabled = saved.vibrationEnabled !== false;
    state.dailyStreak = Math.max(0, Math.min(8, Number(saved.dailyStreak) || 0));
    state.dailyLastDate = typeof saved.dailyLastDate === 'string' ? saved.dailyLastDate : '';
    state.pendingWin = Boolean(saved.pendingWin);
    state.pendingReward = Math.max(0, Number(saved.pendingReward) || 0);
    // Recover a clear bonus if the page reloads during its brief source-timed delay.
    if (state.pendingWin && state.pendingReward > 0) {
      state.screws += state.pendingReward;
      state.pendingReward = 0;
    }
    state.savedRun = saved.run || null;
  } catch (_) { /* Start clean if browser storage is unavailable. */ }
}

function saveState() {
  try {
    const run = state.tubes.length ? {
      key: state.currentLevelKey, tubes: state.tubes, colors: state.colors, solutionPath: state.solutionPath,
      won: state.pendingWin,
    } : state.savedRun;
    state.savedRun = run;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      level: state.level, sublevel: state.sublevel, screws: state.screws, runScrews: state.runScrews,
      runSolvedCount: state.runSolvedCount,
      buildStage: state.buildStage, roomBuildPrompt: state.roomBuildPrompt, tutorialSeen: state.tutorialSeen,
      musicEnabled: state.musicEnabled, effectsEnabled: state.effectsEnabled, vibrationEnabled: state.vibrationEnabled,
      dailyStreak: state.dailyStreak, dailyLastDate: state.dailyLastDate,
      pendingWin: state.pendingWin, pendingReward: state.pendingReward,
      run,
    }));
  } catch (_) { /* Play remains available when storage is unavailable. */ }
}

function updateHome() {
  ui.homeScrews.textContent = String(state.screws);
  ui.homeLevel.textContent = levelLabel(state.level);
  ui.room.dataset.stage = String(state.buildStage);
  ui.roomStageLabel.textContent = 'RESTORE ' + state.buildStage + ' / 3';
  $('#roomListProgress').textContent = 'Restore ' + state.buildStage + ' / 3';
  ui.roomDots.querySelectorAll('i').forEach((dot, index) => dot.classList.toggle('is-done', index < state.buildStage));
  const cost = 12 + state.buildStage * 8;
  const canBuild = state.screws >= cost && state.buildStage < 3;
  const showBuildButton = canBuild || state.buildPointerActive;
  ui.home.classList.toggle('is-build-mode', state.roomBuildPrompt && canBuild);
  ui.buildCloseButton.hidden = !(state.roomBuildPrompt && canBuild);
  ui.buildButton.hidden = !showBuildButton;
  $('.home-level-card').hidden = showBuildButton;
  ui.buildButton.classList.toggle('can-build', state.screws >= cost && state.buildStage < 3);
  ui.buildButton.classList.toggle('is-maxed', state.buildStage >= 3);
  ui.buildButton.disabled = state.buildStage >= 3 && !state.buildPointerActive;
  ui.buildIcon.dataset.value = String(cost);
  if (state.buildStage >= 3) {
    ui.buildLabel.textContent = 'ROOM COMPLETE';
    ui.buildCost.textContent = 'SUNLIT LOUNGE RESTORED';
    ui.buildButton.disabled = !state.buildPointerActive;
  } else if (state.screws >= cost) {
    ui.buildLabel.textContent = 'HOLD TO BUILD';
    ui.buildCost.textContent = cost + ' SCREWS';
    ui.buildButton.disabled = false;
  } else {
    ui.buildLabel.textContent = 'HOLD TO BUILD';
    ui.buildCost.textContent = 'NEED ' + cost + ' SCREWS · PLAY A LEVEL';
    ui.buildButton.disabled = false;
  }
  ui.musicToggle.setAttribute('aria-pressed', String(state.musicEnabled));
  ui.musicToggle.querySelector('b').textContent = state.musicEnabled ? 'ON' : 'OFF';
  ui.effectsToggle.setAttribute('aria-pressed', String(state.effectsEnabled));
  ui.effectsToggle.querySelector('b').textContent = state.effectsEnabled ? 'ON' : 'OFF';
  ui.vibrationToggle.setAttribute('aria-pressed', String(state.vibrationEnabled));
  ui.vibrationToggle.querySelector('b').textContent = state.vibrationEnabled ? 'ON' : 'OFF';
  updateWorldMap();
  updateDailyBonus();
}

function localDateKey(date = new Date()) {
  return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
}

function dayDistance(from, to) {
  if (!from || !to) return Infinity;
  const [fy, fm, fd] = from.split('-').map(Number);
  const [ty, tm, td] = to.split('-').map(Number);
  return Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(fy, fm - 1, fd)) / 86400000);
}

function currentMapLevel() { return state.level === 1 && state.sublevel === 2 ? 2 : state.level; }

function updateWorldMap() {
  const unlocked = currentMapLevel();
  ui.mapScrews.textContent = String(state.screws);
  ui.mapCurrentTitle.textContent = state.level === 1 && state.sublevel === 2 ? 'LEVEL 1-2' : 'LEVEL ' + state.level;
  ui.mapCurrentSubtitle.textContent = 'Your next sorting adventure';
  document.querySelectorAll('.world-island').forEach((island) => {
    const level = Number(island.dataset.worldLevel);
    const isComplete = level < unlocked;
    const isCurrent = level === unlocked;
    island.classList.toggle('is-complete', isComplete);
    island.classList.toggle('is-current', isCurrent);
    island.classList.toggle('is-locked', level > unlocked);
    island.disabled = !isCurrent;
    island.setAttribute('aria-current', isCurrent ? 'step' : 'false');
    island.querySelector('em').textContent = isComplete ? '✓' : isCurrent ? '✦' : '🔒';
  });
}

function dailyClaimDay() {
  const today = localDateKey();
  if (state.dailyLastDate === today) return state.dailyStreak || 1;
  return dayDistance(state.dailyLastDate, today) === 1 ? state.dailyStreak % 8 + 1 : 1;
}

function updateDailyBonus() {
  if (!ui.daily) return;
  const today = localDateKey();
  const claimed = state.dailyLastDate === today;
  const claimDay = dailyClaimDay();
  ui.dailyScrews.textContent = String(state.screws);
  document.querySelectorAll('.bonus-day').forEach((card) => {
    const day = Number(card.dataset.day);
    card.classList.toggle('is-received', claimed && day <= state.dailyStreak);
    card.classList.toggle('is-today', day === claimDay);
  });
  ui.bonusStatus.textContent = claimed ? 'Gift collected! Come back tomorrow for another.' : 'Day ' + claimDay + ' gift · Collect once each day';
  ui.bonusClaimButton.disabled = claimed;
  ui.bonusClaimButton.textContent = claimed ? 'TODAY’S GIFT COLLECTED' : 'CLAIM TODAY’S GIFT';
}

function showWorldMap() {
  updateWorldMap();
  ui.home.hidden = true;
  ui.daily.hidden = true;
  ui.world.hidden = false;
}

function showDailyBonus() {
  updateDailyBonus();
  ui.home.hidden = true;
  ui.world.hidden = true;
  ui.daily.hidden = false;
}

function returnToRoom() {
  ui.world.hidden = true;
  ui.daily.hidden = true;
  ui.home.hidden = false;
  updateHome();
}

function claimDailyBonus() {
  const today = localDateKey();
  if (state.dailyLastDate === today) return;
  const claimDay = dailyClaimDay();
  state.dailyStreak = claimDay;
  state.dailyLastDate = today;
  state.screws += 8;
  audio.unlock();
  audio.playBuild();
  vibrate([12, 18, 24]);
  updateHome();
  saveState();
  flashToast('Daily gift collected · +8 screws');
}

function levelLabel(level) { return level === 1 ? (state.sublevel === 2 ? 'LEVEL 1-2' : '') : 'LEVEL ' + level; }

function openDialog(dialog) {
  ui.modal.hidden = false;
  ui.modal.setAttribute('aria-hidden', 'false');
  ui.modal.classList.toggle('is-win-layer', dialog === ui.win);
  document.querySelectorAll('.dialog-card').forEach((card) => { card.hidden = card !== dialog; });
}

function closeDialog() {
  window.clearTimeout(state.resultFrameTimer);
  state.resultFrameTimer = null;
  ui.win.classList.remove('has-source-result');
  ui.sourceResultCapture.style.backgroundImage = '';
  ui.modal.classList.remove('is-win-layer');
  document.querySelectorAll('.dialog-card').forEach((card) => { card.hidden = true; });
  ui.modal.hidden = true;
  ui.modal.setAttribute('aria-hidden', 'true');
}

function flashToast(message, error) {
  window.clearTimeout(state.toastId);
  ui.toast.textContent = message;
  ui.toast.classList.toggle('is-error', Boolean(error));
  ui.toast.classList.add('is-visible');
  state.toastId = window.setTimeout(() => ui.toast.classList.remove('is-visible'), 1550);
}

function callout(message, error) {
  window.clearTimeout(state.calloutId);
  ui.callout.textContent = message;
  ui.callout.classList.toggle('is-error', Boolean(error));
  ui.callout.classList.add('is-visible');
  state.calloutId = window.setTimeout(() => ui.callout.classList.remove('is-visible'), 1350);
}

function vibrate(pattern) {
  if (state.vibrationEnabled && navigator.vibrate) navigator.vibrate(pattern);
}

function beginLevel(resume) {
  state.currentLevelKey = currentPuzzleKey();
  const savedRun = resume && state.savedRun && state.savedRun.key === state.currentLevelKey ? state.savedRun : null;
  if (state.pendingWin && !savedRun) {
    state.pendingWin = false;
    state.pendingReward = 0;
  }
  const puzzle = savedRun ? savedRun : buildPuzzle(state.level);
  state.colors = puzzle.colors.slice();
  state.tubes = cloneTubes(puzzle.tubes);
  state.solutionPath = clonePath(puzzle.solutionPath) || [];
  state.progressDisplayGeneration += 1;
  state.displayedRunScrews = state.runScrews;
  state.displayedEarlyScrews = null;
  state.selectedBolt = null;
  state.undoStack = [];
  state.lastMovedTo = -1;
  state.stackSparkle = null;
  state.hintMove = null;
  state.won = Boolean(savedRun && savedRun.won && state.pendingWin);
  const boardIntro = state.level === 4 && !savedRun;
  ui.home.hidden = true;
  ui.game.hidden = false;
  audio.unlock();
  audio.startMusic();
  renderBoard();
  if (boardIntro) {
    ui.boltField.style.transition = 'none';
    ui.boltField.style.transform = 'translateX(min(4.34vw,17px))';
    window.requestAnimationFrame(() => {
      ui.boltField.style.transition = '';
      window.setTimeout(() => { ui.boltField.style.transform = ''; }, 330);
    });
  }
  if (!state.tutorialSeen && state.level === 1 && !state.won) startTutorial();
  else if (state.won) showWinDialog();
  saveState();
}

function goHome() {
  if (state.pendingWin) {
    continueToRoom();
    return;
  }
  closeDialog();
  ui.game.hidden = true;
  ui.home.hidden = false;
  state.selectedBolt = null;
  audio.startMusic();
  updateHome();
  saveState();
}

function boltLayout(count) {
  if (count === 2) return { cols: 2, rows: 1, positions: [[1, 1], [1, 2]] };
  if (count <= 3) return { cols: 3, rows: 1, positions: Array.from({ length: count }, (_, index) => [1, index + 1]) };
  if (count === 4) return { cols: 2, rows: 2, positions: [[1, 1], [1, 2], [2, 1], [2, 2]] };
  if (count === 5) return { cols: 3, rows: 2, positions: [[1, 1], [1, 2], [2, 1], [2, 2], [2, 3]] };
  if (count === 6) return { cols: 3, rows: 2, positions: [[1, 1], [1, 2], [1, 3], [2, 1], [2, 2], [2, 3]] };
  const cols = count <= 8 ? 4 : 5;
  const positions = [];
  for (let index = 0; index < count; index += 1) {
    const row = index < cols ? 1 : 2;
    const col = index < cols ? index + 1 : index - cols + 1;
    positions.push([row, col]);
  }
  return { cols, rows: 2, positions };
}

function solvedTubeCount() {
  const seen = new Set();
  for (const tube of state.tubes) if (tube.length === CAPACITY && sameColor(tube)) seen.add(tube[0]);
  return seen.size;
}

function isWon() {
  const colorsInFullTubes = new Set();
  for (const tube of state.tubes) {
    if (!tube.length) continue;
    if (tube.length !== CAPACITY || !sameColor(tube)) return false;
    colorsInFullTubes.add(tube[0]);
  }
  return state.colors.every((color) => colorsInFullTubes.has(color));
}

function renderBoard() {
  if (!state.tubes.length) return;
  ui.game.classList.toggle('is-early-source-loop', state.level <= 3);
  ui.game.classList.toggle('is-first-room-loop', state.level === 1 && state.sublevel === 2);
  ui.game.classList.toggle('is-late-source-screen', state.level >= 8);
  const layout = boltLayout(state.tubes.length);
  ui.boltField.style.setProperty('--layout-cols', String(layout.cols));
  ui.boltField.style.setProperty('--layout-rows', String(layout.rows));
  ui.boltField.dataset.count = String(state.tubes.length);
  $('#sortTools').hidden = false;
  $('#sortTools').style.visibility = state.level < 3 ? 'hidden' : 'visible';
  $('#restartButton').hidden = state.level < 3;
  $('#gameSettings').hidden = state.level < 3;
  ui.boltField.replaceChildren();
  $('#levelTitle').textContent = levelLabel(state.level);
  $('#levelTitle').hidden = !levelLabel(state.level);
  $('#levelTitle').parentElement.classList.toggle('is-title-hidden', !levelLabel(state.level));
  const displayedScore = state.level >= 4 ? (state.displayedRunScrews ?? state.runScrews) : state.level === 3 && state.displayedEarlyScrews !== null ? state.displayedEarlyScrews : state.screws;
  $('#progressCount').textContent = String(displayedScore);
  $('#progressCount').parentElement.classList.toggle('has-progress', state.level >= 4 && state.runScrews > 0);
  for (let index = 0; index < state.tubes.length; index += 1) {
    const tube = state.tubes[index];
    const position = layout.positions[index];
    const bolt = document.createElement('button');
    bolt.type = 'button';
    bolt.className = 'bolt';
    bolt.dataset.index = String(index);
    bolt.style.gridRow = String(position[0]);
    bolt.style.gridColumn = String(position[1]);
    if (state.tubes.length === 5 && position[0] === 1) bolt.classList.add('is-staggered-top');
    bolt.setAttribute('aria-label', tube.length ? 'Bolt ' + (index + 1) + ', top nut ' + colorName(topColor(tube)) + ', ' + tube.length + ' of ' + CAPACITY + ' nuts' : 'Empty bolt ' + (index + 1));
    if (state.selectedBolt === index) bolt.classList.add('is-selected');
    if (state.hintMove && (state.hintMove.from === index || state.hintMove.to === index)) bolt.classList.add('is-hinted');
    if (tube.length === CAPACITY && sameColor(tube)) {
      bolt.classList.add('is-complete');
      if (state.stackSparkle?.bolt === index) {
        const elapsed = performance.now() - state.stackSparkle.startedAt;
        if (elapsed < 1800) {
          bolt.classList.add('is-newly-complete');
          bolt.style.setProperty('--sparkle-elapsed', '-' + Math.max(0, elapsed).toFixed(1) + 'ms');
        }
      }
    }
    const shaft = document.createElement('span'); shaft.className = 'bolt-shaft';
    const tip = document.createElement('span'); tip.className = 'bolt-tip';
    const stack = document.createElement('span'); stack.className = 'nut-stack';
    tube.forEach((color, nutIndex) => {
      const nut = document.createElement('span');
      nut.className = 'nut color-' + color + (state.lastMovedTo === index && nutIndex === tube.length - 1 ? ' just-moved' : '');
      nut.style.bottom = (nutIndex * (state.level >= 8 ? 31 : 25)) + 'px';
      nut.setAttribute('aria-hidden', 'true');
      stack.appendChild(nut);
    });
    const base = document.createElement('span'); base.className = 'bolt-base';
    bolt.append(shaft, tip, stack, base);
    ui.boltField.appendChild(bolt);
  }
  $('#undoButton').disabled = state.undoStack.length === 0;
  $('#hintButton').disabled = state.won;
  $('#addBoltButton').disabled = state.screws < 15 || state.tubes.length >= 10 || state.won;
}

function colorName(color) {
  const entry = COLORS.find((item) => item.id === color);
  return entry ? entry.name : color;
}

function legalMove(from, to, tubes) {
  if (from === to || !tubes[from] || !tubes[to] || !tubes[from].length || tubes[to].length >= CAPACITY) return false;
  const color = topColor(tubes[from]);
  return !tubes[to].length || topColor(tubes[to]) === color;
}

function showNutGhost(color, x, y) {
  ui.ghost.className = 'nut-ghost is-visible color-' + color;
  ui.ghost.style.left = (x - 28) + 'px';
  ui.ghost.style.top = (y - 14) + 'px';
}

function moveNut(from, to) {
  if (!legalMove(from, to, state.tubes)) {
    audio.playInvalid();
    vibrate(28);
    callout(state.tubes[to] && state.tubes[to].length ? 'Same color only' : 'That bolt is full', true);
    state.hintMove = null;
    renderBoard();
    return false;
  }
  const solutionMatches = state.solutionPath && state.solutionPath.length && state.solutionPath[0].from === from && state.solutionPath[0].to === to;
  state.undoStack.push({ tubes: cloneTubes(state.tubes), solutionPath: clonePath(state.solutionPath) });
  const color = state.tubes[from].pop();
  state.tubes[to].push(color);
  if (solutionMatches) state.solutionPath.shift();
  else state.solutionPath = null;
  state.selectedBolt = null;
  state.hintMove = null;
  state.lastMovedTo = to;
  if (state.tubes[to].length === CAPACITY && sameColor(state.tubes[to])) state.stackSparkle = { bolt: to, startedAt: performance.now() };
  audio.playMove();
  vibrate(8);
  renderBoard();
  if (!(state.level === 1 && state.sublevel === 1)) {
    const solved = solvedTubeCount();
    if (solved > state.runSolvedCount) {
      const newlySolved = solved - state.runSolvedCount;
      state.runSolvedCount = solved;
      const screwsPerSolvedStack = state.level === 3 || state.level >= 4 ? 4 : 2;
      const newlyEarned = newlySolved * screwsPerSolvedStack;
      const lastLevelThreeStack = state.level === 3 && isWon();
      if (lastLevelThreeStack) state.displayedEarlyScrews = state.screws;
      state.screws += newlyEarned;
      state.runScrews += newlyEarned;
      updateHome();
      renderBoard();
      if (lastLevelThreeStack) {
        window.clearTimeout(state.displayedEarlyScoreTimer);
        state.displayedEarlyScoreTimer = window.setTimeout(() => {
          if (state.level !== 3) return;
          state.displayedEarlyScrews = null;
          flashScoreBadge();
          renderBoard();
        }, 460);
      }
      if (state.level === 4) {
        // The source video shows a short gap between a completed stack's glow
        // and the matching progress counter update. Keep the earn value live,
        // while matching that observed visual beat in the HUD.
        const displayedScore = state.runScrews;
        const generation = state.progressDisplayGeneration;
        window.setTimeout(() => {
          if (generation !== state.progressDisplayGeneration || state.level < 4) return;
          state.displayedRunScrews = Math.max(state.displayedRunScrews ?? 0, displayedScore);
          renderBoard();
        }, 800);
      } else if (state.level >= 4) {
        state.displayedRunScrews = state.runScrews;
        renderBoard();
      }
    }
  }
  saveState();
  if (!state.tutorialSeen && state.level === 1 && state.tutorialStep === 1) {
    state.tutorialStep = state.sublevel === 1 ? 0 : 2;
    renderTutorialGuide();
  }
  if (state.tubes[to].length === CAPACITY && sameColor(state.tubes[to])) {
    audio.playSort(solvedTubeCount());
    vibrate([8, 16, 8]);
  }
  if (isWon()) window.setTimeout(completeLevel, 260);
  return true;
}

function handleBoltTap(index) {
  if (!state.tubes.length || state.won || state.pendingWin) return;
  if (state.selectedBolt === null) {
    if (!state.tubes[index].length) {
      callout('Tap a bolt with a nut on top');
      return;
    }
    state.selectedBolt = index;
    state.hintMove = null;
    audio.playSelect();
    renderBoard();
    if (!state.tutorialSeen && state.level === 1 && state.tutorialStep === 0) {
      state.tutorialStep = 1;
      renderTutorialGuide();
    }
    return;
  }
  if (state.selectedBolt === index) {
    state.selectedBolt = null;
    state.hintMove = null;
    audio.playSelect();
    renderBoard();
    return;
  }
  moveNut(state.selectedBolt, index);
}

function startTutorial() {
  state.tutorialStep = state.sublevel === 2 ? 2 : 0;
  renderTutorialGuide();
}

function renderTutorialGuide() {
  const active = !state.tutorialSeen && state.level === 1 && state.tutorialStep < 3;
  window.clearTimeout(state.tutorialTimer);
  if (!active) {
    ui.callout.classList.remove('is-visible');
    ui.hand.toggleAttribute('hidden', true);
    return;
  }
  const messages = ['Tap to select a nut', 'Tap to move the nut', 'A nut can only go on top of a nut of the same color'];
  if (state.tutorialStep === 2 && state.sublevel === 2) {
    ui.callout.replaceChildren('A nut can only go on top of', document.createElement('br'), 'a nut of the same color');
  } else ui.callout.textContent = messages[state.tutorialStep];
  ui.callout.classList.add('is-visible');
  const stage = ui.callout.closest('.sort-stage');
  let targetIndex = state.tutorialStep === 1 ? state.selectedBolt : null;
  if (state.tutorialStep === 1) {
    targetIndex = state.tubes.findIndex((tube, index) => index !== state.selectedBolt && legalMove(state.selectedBolt, index, state.tubes));
  } else if (state.tutorialStep === 0) {
    targetIndex = state.tubes.findIndex((tube) => tube.length > 0);
  }
  if (Number.isInteger(targetIndex) && targetIndex >= 0) {
    const bolt = ui.boltField.querySelector('[data-index="' + targetIndex + '"]');
    const boltRect = bolt.getBoundingClientRect();
    const stageRect = stage.getBoundingClientRect();
    ui.hand.toggleAttribute('hidden', false);
    ui.hand.style.left = (boltRect.left - stageRect.left + boltRect.width * .58) + 'px';
    ui.hand.style.top = (boltRect.top - stageRect.top + boltRect.height * 1.02) + 'px';
  } else ui.hand.toggleAttribute('hidden', true);
  if (state.tutorialStep === 2 && state.sublevel === 2) {
    state.tutorialTimer = window.setTimeout(() => {
      state.tutorialSeen = true;
      state.tutorialStep = 3;
      renderTutorialGuide();
      saveState();
    // The source tip is visible at 17.7 s and gone by the 18.1 s clear onset.
    // Relative to the 11.0 s opening, that bounds its lifetime to 6.7–7.1 s.
    }, 6900);
  }
}

function undoMove() {
  if (!state.undoStack.length || state.won) return;
  const previous = state.undoStack.pop();
  state.tubes = cloneTubes(previous.tubes);
  state.solutionPath = clonePath(previous.solutionPath);
  state.selectedBolt = null;
  state.hintMove = null;
  audio.playMove();
  vibrate(10);
  renderBoard();
  saveState();
}

function heuristic(tubes) {
  let runs = 0;
  let completed = 0;
  for (const tube of tubes) {
    if (tube.length === CAPACITY && sameColor(tube)) completed += 1;
    for (let index = 0; index < tube.length; index += 1) if (index === 0 || tube[index] !== tube[index - 1]) runs += 1;
  }
  return runs - completed * 1.5;
}

function findHintMove() {
  if (state.solutionPath && state.solutionPath.length) {
    const step = state.solutionPath[0];
    if (legalMove(step.from, step.to, state.tubes)) return step;
  }
  let best = null;
  let bestScore = Infinity;
  for (let from = 0; from < state.tubes.length; from += 1) {
    for (let to = 0; to < state.tubes.length; to += 1) {
      if (!legalMove(from, to, state.tubes)) continue;
      const copy = cloneTubes(state.tubes);
      copy[to].push(copy[from].pop());
      const score = heuristic(copy) + (to === from ? 10 : 0);
      if (score < bestScore) { best = { from, to }; bestScore = score; }
    }
  }
  return best;
}

function showHint() {
  if (state.won) return;
  const move = findHintMove();
  if (!move) { callout('Try adding an empty bolt'); return; }
  state.hintMove = move;
  state.selectedBolt = move.from;
  audio.playHint();
  callout('Move the top ' + colorName(topColor(state.tubes[move.from])).toLowerCase() + ' nut to the glowing bolt');
  renderBoard();
}

function addEmptyBolt() {
  if (state.won) return;
  if (state.screws < 15) { flashToast('Need 15 screws for an extra bolt'); audio.playInvalid(); return; }
  if (state.tubes.length >= 10) { flashToast('No more room for bolts'); return; }
  state.screws -= 15;
  state.tubes.push([]);
  state.selectedBolt = null;
  state.hintMove = null;
  state.undoStack.push({ tubes: cloneTubes(state.tubes.slice(0, -1)), solutionPath: clonePath(state.solutionPath) });
  audio.playBuild();
  vibrate([10, 18, 10]);
  renderBoard();
  updateHome();
  saveState();
  flashToast('Extra bolt added');
}

function renderWinBoard() {
  const targetColors = state.colors.slice(0, Math.min(5, state.colors.length));
  $('#winBoard').replaceChildren();
  for (const color of targetColors) {
    const bolt = document.createElement('span'); bolt.className = 'win-bolt';
    const shaft = document.createElement('i'); shaft.className = 'bolt-shaft';
    const base = document.createElement('i'); base.className = 'bolt-base';
    bolt.appendChild(shaft);
    for (let index = 0; index < CAPACITY; index += 1) {
      const nut = document.createElement('i'); nut.className = 'win-nut color-' + color; nut.style.bottom = (10 + index * 16) + 'px'; bolt.appendChild(nut);
    }
    bolt.appendChild(base); $('#winBoard').appendChild(bolt);
  }
}

function completeLevel() {
  if (state.won || state.pendingWin || isWon() === false) return;
  if (state.level === 1 && state.sublevel === 1) {
    state.screws += 4;
    state.runScrews = 4;
    updateHome();
    state.sublevel = 2;
    state.currentLevelKey = currentPuzzleKey();
    const puzzle = buildPuzzle(1);
    state.colors = puzzle.colors.slice();
    state.tubes = cloneTubes(puzzle.tubes);
    state.solutionPath = clonePath(puzzle.solutionPath);
    state.selectedBolt = null;
    state.undoStack = [];
    state.runScrews = 0;
    state.runSolvedCount = 0;
    state.lastMovedTo = -1;
    state.hintMove = null;
    state.won = false;
    state.pendingWin = false;
    state.tutorialStep = 2;
    renderBoard();
    renderTutorialGuide();
    saveState();
    return;
  }
  if (state.level >= 4) {
    state.progressDisplayGeneration += 1;
    state.displayedRunScrews = state.runScrews;
  }
  state.won = true;
  state.pendingWin = true;
  const earlyLevel = state.level <= 3;
  const levelEight = state.level === 8;
  const clearMessage = levelEight ? 'AWESOME' : earlyLevel ? 'WELL DONE' : 'EXCELLENT';
  ui.clearBanner.querySelector('.clear-banner-label').textContent = clearMessage;
  ui.clearEffect.querySelector('.clear-banner-pop').textContent = clearMessage;
  ui.clearBanner.classList.toggle('is-early-level', earlyLevel);
  ui.clearEffect.classList.toggle('is-early-level', earlyLevel);
  ui.clearEffect.classList.toggle('is-level-three', state.level === 3);
  ui.clearBanner.classList.toggle('is-level-eight', levelEight);
  window.clearTimeout(state.clearRingTimer);
  window.clearTimeout(state.clearRingEndTimer);
  ui.clearEffect.classList.remove('is-level-three-ring');
  const revealAfterBoardRender = state.level === 3;
  if (!revealAfterBoardRender) ui.clearEffect.hidden = false;
  state.pendingReward = (state.level === 1 && state.sublevel === 2) ? 4 : state.level === 3 ? 0 : state.level === 4 ? 12 : 10 + Math.min(36, state.level * 2);
  const rewardDelay = state.level === 1 && state.sublevel === 2 ? 200 : 0;
  if (rewardDelay) {
    window.clearTimeout(state.pendingRewardTimer);
    state.pendingRewardTimer = window.setTimeout(awardPendingReward, rewardDelay);
  } else awardPendingReward();
  state.selectedBolt = null;
  audio.playWin();
  vibrate([18, 22, 36]);
  renderBoard();
  updateHome();
  saveState();
  if (revealAfterBoardRender) {
    // Rebuild the solved board before revealing the overlay so its CSS
    // animation clock starts on the first painted clear frame.
    ui.clearEffect.hidden = false;
    void ui.clearEffect.offsetHeight;
    state.clearRingTimer = window.setTimeout(() => ui.clearEffect.classList.add('is-level-three-ring'), 1080);
    state.clearRingEndTimer = window.setTimeout(() => ui.clearEffect.classList.remove('is-level-three-ring'), 1820);
  }
  // Both sampled early clears show their result screen about 2.5 seconds
  // after the clear effect begins.
  window.setTimeout(showWinDialog, earlyLevel ? 2500 : 1000);
}

function awardPendingReward() {
  window.clearTimeout(state.pendingRewardTimer);
  state.pendingRewardTimer = null;
  if (!state.pendingReward) return;
  state.screws += state.pendingReward;
  state.pendingReward = 0;
  if (state.level === 1 && state.sublevel === 2) flashScoreBadge();
  updateHome();
  renderBoard();
  saveState();
}

function flashScoreBadge() {
  const scoreBadge = $('.sort-progress');
  scoreBadge.classList.add('is-reward-flash');
  window.setTimeout(() => scoreBadge.classList.remove('is-reward-flash'), 550);
}

function showWinDialog() {
  window.clearTimeout(state.clearRingTimer);
  window.clearTimeout(state.clearRingEndTimer);
  ui.clearEffect.classList.remove('is-level-three-ring');
  ui.clearEffect.hidden = true;
  $('#winLevel').textContent = String(state.level);
  const levelFour = state.level === 4;
  const hasRunReward = state.level >= 4;
  const earlyResult = state.level <= 3;
  const lateResult = state.level >= 5;
  const firstRoomResult = state.level === 1 && state.sublevel === 2;
  ui.win.classList.toggle('early-result', earlyResult);
  ui.win.classList.toggle('late-result', lateResult);
  ui.win.classList.toggle('first-room-result', firstRoomResult);
  ui.win.classList.toggle('level-three-result', state.level === 3);
  const sourceResult = state.level === 1 && state.sublevel === 2 ? {
    reveal: 'l12-result-reveal-20.6.png', stable: 'l12-result-home-tutorial-21.0.png', delay: 400,
  } : state.level === 3 ? {
    reveal: 'l3-result-reveal-43.5.png', stable: 'l3-result-home-tutorial-44.0.png', delay: 500,
  } : null;
  ui.win.classList.toggle('has-source-result', Boolean(sourceResult));
  ui.sourceResultCapture.style.backgroundImage = sourceResult
    ? `url("./research/mobile-review-2026-12-09/pass-19/source-frames/${sourceResult.reveal}")`
    : '';
  window.clearTimeout(state.resultFrameTimer);
  if (sourceResult) {
    state.resultFrameTimer = window.setTimeout(() => {
      if (ui.win.classList.contains('has-source-result')) {
        ui.sourceResultCapture.style.backgroundImage = `url("./research/mobile-review-2026-12-09/pass-19/source-frames/${sourceResult.stable}")`;
      }
    }, sourceResult.delay);
  }
  $('#winWalletValue').textContent = String(earlyResult ? 0 : hasRunReward ? Math.max(0, state.screws - state.runScrews) : state.screws);
  $('#rewardValue').textContent = 'x' + (earlyResult ? state.screws : hasRunReward ? state.runScrews : state.screws);
  ui.win.classList.remove('reward-settled');
  ui.win.classList.toggle('level-four-result', levelFour);
  renderWinBoard();
  openDialog(ui.win);
  window.clearTimeout(state.resultTimer);
  if (levelFour) {
    state.resultTimer = window.setTimeout(() => {
      $('#winWalletValue').textContent = String(state.screws);
      ui.win.classList.add('reward-settled');
    // Source Level 4 has the x16 reward visible at 58.1 s, then fully gone by
    // 60.0 s. Leave the 220 ms fade in that observed window after the 11.8 s
    // result reveal instead of starting it late enough to remain visible at 60 s.
    }, 1550);
  }
}

function continueToRoom() {
  awardPendingReward();
  window.clearTimeout(state.resultTimer);
  closeDialog();
  prepareNextLevel();
  state.roomBuildPrompt = true;
  ui.game.hidden = true;
  ui.home.hidden = false;
  updateHome();
  saveState();
  flashToast('Room supplies collected!');
}

function prepareNextLevel() {
  state.level += state.level === 1 ? 2 : 1;
  state.sublevel = 1;
  state.runScrews = 0;
  state.runSolvedCount = 0;
  state.pendingWin = false;
  state.pendingReward = 0;
  state.won = false;
  state.roomBuildPrompt = false;
  state.tubes = [];
  state.colors = [];
  state.solutionPath = [];
  state.savedRun = null;
  state.currentLevelKey = '';
}

function advanceToNextLevel() {
  awardPendingReward();
  window.clearTimeout(state.resultTimer);
  closeDialog();
  prepareNextLevel();
  beginLevel(false);
}

function resetCurrentLevel() {
  if (state.won) return;
  state.progressDisplayGeneration += 1;
  state.displayedRunScrews = state.runScrews;
  const puzzle = buildPuzzle(state.level);
  state.tubes = cloneTubes(puzzle.tubes);
  state.colors = puzzle.colors.slice();
  state.solutionPath = clonePath(puzzle.solutionPath);
  state.currentLevelKey = puzzle.key;
  state.selectedBolt = null;
  state.hintMove = null;
  state.undoStack = [];
  state.stackSparkle = null;
  renderBoard();
  saveState();
  flashToast('Level restarted');
}

function onBoltFieldClick(event) {
  if (state.suppressClick) return;
  const bolt = event.target.closest('.bolt');
  if (bolt) handleBoltTap(Number(bolt.dataset.index));
}

function onBoltPointerDown(event) {
  const bolt = event.target.closest('.bolt');
  if (!bolt || event.button > 0) return;
  const index = Number(bolt.dataset.index);
  if (!state.tubes[index] || !state.tubes[index].length || state.won) return;
  state.dragStartX = event.clientX;
  state.dragStartY = event.clientY;
  state.draggingBolt = index;
  showNutGhost(topColor(state.tubes[index]), event.clientX, event.clientY);
  try { bolt.setPointerCapture(event.pointerId); } catch (_) { /* Pointer capture can be unavailable on older browsers. */ }
}

function onPointerMove(event) {
  if (state.draggingBolt === undefined) return;
  ui.ghost.style.left = (event.clientX - 28) + 'px';
  ui.ghost.style.top = (event.clientY - 14) + 'px';
}

function onPointerUp(event) {
  if (state.draggingBolt === undefined) return;
  const from = state.draggingBolt;
  state.draggingBolt = undefined;
  ui.ghost.classList.remove('is-visible');
  const target = document.elementFromPoint(event.clientX, event.clientY);
  const bolt = target && target.closest('.bolt');
  const moved = Math.abs(event.clientX - state.dragStartX) > 8 || Math.abs(event.clientY - state.dragStartY) > 8;
  if (moved && bolt) {
    audio.unlock();
    moveNut(from, Number(bolt.dataset.index));
    state.suppressClick = true;
    window.setTimeout(() => { state.suppressClick = false; }, 90);
  } else if (moved) {
    state.suppressClick = true;
    window.setTimeout(() => { state.suppressClick = false; }, 90);
  }
}

function buildCost() { return 12 + state.buildStage * 8; }

function cancelBuild() {
  if (state.buildTimer) window.clearInterval(state.buildTimer);
  state.buildTimer = null;
  state.buildStartedAt = 0;
  ui.buildButton.classList.remove('is-holding');
  ui.buildProgress.style.width = '0%';
}

function completeBuild() {
  cancelBuild();
  const cost = buildCost();
  if (state.screws < cost || state.buildStage >= 3) return;
  state.screws -= cost;
  state.buildStage = 3;
  state.roomBuildPrompt = false;
  state.buildProgress = 1;
  ui.room.classList.remove('is-restoring');
  ui.room.style.removeProperty('--room-build-progress');
  audio.playBuild();
  vibrate([12, 20, 12]);
  updateHome();
  saveState();
}

function beginBuild(event) {
  if (event.button !== undefined && event.button > 0) return;
  audio.unlock();
  if (state.buildStage >= 3) { flashToast('Sunlit Lounge is complete'); return; }
  if (state.screws < buildCost()) { flashToast('Finish a level to earn screws'); audio.playInvalid(); return; }
  if (state.buildTimer) return;
  state.buildPointerActive = true;
  state.buildProgress = 0;
  state.buildStartedAt = performance.now();
  ui.room.classList.add('is-restoring');
  ui.room.style.setProperty('--room-build-progress', '0');
  ui.roomRestorePercent.textContent = '0%';
  ui.buildButton.classList.add('is-holding');
  state.buildTimer = window.setInterval(() => {
    const elapsed = performance.now() - state.buildStartedAt;
    const progress = elapsed < 1000 ? 0 : elapsed < 1500 ? (elapsed - 1000) / 500 * .43 : elapsed < 2000 ? .43 + (elapsed - 1500) / 500 * .5 : .93 + Math.min(1, (elapsed - 2000) / 500) * .07;
    const spent = elapsed < 1500 ? 0 : elapsed < 2000 ? 4 : elapsed < 2500 ? 8 : 12;
    state.buildProgress = progress;
    ui.room.style.setProperty('--room-build-progress', String(progress));
    ui.roomRestorePercent.textContent = Math.round(progress * 100) + '%';
    ui.homeScrews.textContent = String(Math.max(0, state.screws - spent));
    ui.buildIcon.dataset.value = String(Math.max(0, buildCost() - spent));
    ui.buildProgress.style.width = progress * 100 + '%';
    if (elapsed >= 2500) completeBuild();
  }, 24);
}

function endBuild() {
  cancelBuild();
  if (!state.buildPointerActive) return;
  state.buildPointerActive = false;
  if (state.buildStage >= 3) {
    state.roomBuildPrompt = false;
    state.suppressPlayClick = true;
    window.clearTimeout(state.suppressPlayClickTimer);
    state.suppressPlayClickTimer = window.setTimeout(() => { state.suppressPlayClick = false; }, 250);
  } else {
    state.buildProgress = 0;
    ui.room.classList.remove('is-restoring');
    ui.room.style.removeProperty('--room-build-progress');
  }
  updateHome();
  saveState();
}

function dismissBuildPrompt() {
  state.roomBuildPrompt = false;
  updateHome();
  saveState();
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

function toggleVibration() {
  state.vibrationEnabled = !state.vibrationEnabled;
  if (state.vibrationEnabled) vibrate(10);
  updateHome();
  saveState();
}

function startFromRoom(event) {
  if (state.suppressPlayClick) {
    state.suppressPlayClick = false;
    window.clearTimeout(state.suppressPlayClickTimer);
    event.preventDefault();
    event.stopImmediatePropagation();
    return;
  }
  audio.unlock();
  beginLevel(true);
}

function playFromWorldMap() {
  ui.world.hidden = true;
  ui.daily.hidden = true;
  beginLevel(true);
}

$('#playButton').addEventListener('click', startFromRoom);
$('#mapOpenButton').addEventListener('click', showWorldMap);
$('#dailyOpenButton').addEventListener('click', showDailyBonus);
$('#mapBackButton').addEventListener('click', returnToRoom);
$('#dailyBackButton').addEventListener('click', returnToRoom);
$('#mapPlayButton').addEventListener('click', playFromWorldMap);
document.querySelectorAll('.world-island').forEach((island) => island.addEventListener('click', playFromWorldMap));
$('#bonusClaimButton').addEventListener('click', claimDailyBonus);
$('#tutorialContinue').addEventListener('click', () => {
  state.tutorialSeen = true;
  closeDialog();
  saveState();
});
$('#restartButton').addEventListener('click', resetCurrentLevel);
$('#undoButton').addEventListener('click', undoMove);
$('#hintButton').addEventListener('click', showHint);
$('#addBoltButton').addEventListener('click', addEmptyBolt);
$('#gameSettings').addEventListener('click', () => openDialog(ui.settings));
$('#homeSettings').addEventListener('click', () => openDialog(ui.settings));
$('#buildCloseButton').addEventListener('click', dismissBuildPrompt);
$('#homeSettingsNav').addEventListener('click', () => openDialog(ui.settings));
$('#screwInfo').addEventListener('click', () => openDialog(ui.roomModal));
$('#roomsButton').addEventListener('click', () => openDialog(ui.roomModal));
$('#nextButton').addEventListener('click', advanceToNextLevel);
$('#winHomeButton').addEventListener('click', goHome);
$('#musicToggle').addEventListener('click', () => toggleAudio('music'));
$('#effectsToggle').addEventListener('click', () => toggleAudio('effects'));
$('#vibrationToggle').addEventListener('click', toggleVibration);
ui.boltField.addEventListener('click', onBoltFieldClick);
ui.boltField.addEventListener('pointerdown', onBoltPointerDown);
window.addEventListener('pointermove', onPointerMove);
window.addEventListener('pointerup', onPointerUp);
window.addEventListener('pointercancel', onPointerUp);
ui.buildButton.addEventListener('pointerdown', beginBuild);
ui.buildButton.addEventListener('pointerup', endBuild);
ui.buildButton.addEventListener('pointerleave', endBuild);
ui.buildButton.addEventListener('pointercancel', endBuild);
ui.buildButton.addEventListener('click', (event) => { if (event.detail === 0) completeBuild(); });
window.addEventListener('pointerup', () => { if (state.buildPointerActive) endBuild(); });
window.addEventListener('pointercancel', () => { if (state.buildPointerActive) endBuild(); });
document.querySelectorAll('[data-close]').forEach((button) => button.addEventListener('click', closeDialog));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !ui.modal.hidden) closeDialog();
  if (event.key === 'Escape' && (!ui.world.hidden || !ui.daily.hidden)) returnToRoom();
  if (event.key === 'Escape' && !ui.game.hidden) goHome();
});

readSavedState();
audio.setMusicEnabled(state.musicEnabled);
audio.setEffectsEnabled(state.effectsEnabled);
updateHome();
if (state.pendingWin && state.savedRun && state.savedRun.won && state.savedRun.key === currentPuzzleKey()) {
  state.tubes = cloneTubes(state.savedRun.tubes);
  state.colors = state.savedRun.colors.slice();
  state.solutionPath = clonePath(state.savedRun.solutionPath) || [];
  state.currentLevelKey = state.savedRun.key;
  state.won = true;
}
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('./sw.js').catch(() => {});

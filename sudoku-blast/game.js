(() => {
  'use strict';

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const DIFFICULTIES = [
    { name: 'Quick', clues: 49 }, { name: 'Easy', clues: 44 }, { name: 'Medium', clues: 39 },
    { name: 'Hard', clues: 35 }, { name: 'Expert', clues: 31 }, { name: 'Master', clues: 27 },
  ];
  const MODE_LABELS = { classic: 'Classic Sudoku', killer: 'Killer Sudoku', super: 'Super Sudoku' };
  const SAVE_KEY = 'sudokuBlastSaveV1';
  const PREF_KEY = 'sudokuBlastPrefsV1';
  const STATS_KEY = 'sudokuBlastStatsV1';
  const MINI_PROGRESS_KEY = 'sudokuBlastMiniProgressV1';
  const MINI_LEVELS = {
    arrow: [
      [{ row: 0, col: 1, dir: '→' }, { row: 1, col: 1, dir: '↑' }, { row: 1, col: 0, dir: '↓' }, { row: 2, col: 0, dir: '←' }],
      [{ row: 0, col: 0, dir: '→' }, { row: 0, col: 2, dir: '↓' }, { row: 1, col: 1, dir: '↓' }, { row: 2, col: 1, dir: '→' }, { row: 3, col: 3, dir: '←' }],
      [{ row: 0, col: 1, dir: '↓' }, { row: 1, col: 1, dir: '←' }, { row: 1, col: 0, dir: '↓' }, { row: 3, col: 0, dir: '→' }, { row: 3, col: 2, dir: '↑' }, { row: 2, col: 2, dir: '→' }],
    ],
    line: [{ start: 0, finish: 8 }, { start: 2, finish: 6 }, { start: 6, finish: 2 }],
  };
  const HYPER_REGIONS = [
    [1, 1], [1, 5], [5, 1], [5, 5],
  ].map(([top, left]) => Array.from({ length: 9 }, (_, index) => (top + Math.floor(index / 3)) * 9 + left + index % 3));
  const POPCOUNT = new Uint8Array(1024);
  for (let i = 1; i < POPCOUNT.length; i += 1) POPCOUNT[i] = POPCOUNT[i >> 1] + (i & 1);

  const loadJson = (key, fallback) => {
    try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
    catch (_) { return fallback; }
  };
  const safeSet = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {} };
  const dateKey = (date = new Date()) => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
  const dayBefore = (key) => { const d = new Date(key + 'T12:00:00'); d.setDate(d.getDate() - 1); return dateKey(d); };
  const hashSeed = (text) => { let hash = 2166136261; for (const char of text) { hash ^= char.charCodeAt(0); hash = Math.imul(hash, 16777619); } return hash >>> 0 || 1; };
  const makeRng = (seed) => {
    let value = (seed >>> 0) || 1;
    return () => { value += 0x6D2B79F5; let t = value; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  };
  const shuffle = (items, random) => {
    for (let i = items.length - 1; i > 0; i -= 1) { const j = Math.floor(random() * (i + 1)); [items[i], items[j]] = [items[j], items[i]]; }
    return items;
  };
  const makeRegions = (mode) => {
    const regions = [];
    for (let row = 0; row < 9; row += 1) regions.push(Array.from({ length: 9 }, (_, col) => row * 9 + col));
    for (let col = 0; col < 9; col += 1) regions.push(Array.from({ length: 9 }, (_, row) => row * 9 + col));
    for (let boxRow = 0; boxRow < 3; boxRow += 1) for (let boxCol = 0; boxCol < 3; boxCol += 1) {
      const cells = [];
      for (let row = 0; row < 3; row += 1) for (let col = 0; col < 3; col += 1) cells.push((boxRow * 3 + row) * 9 + boxCol * 3 + col);
      regions.push(cells);
    }
    if (mode === 'super') regions.push(...HYPER_REGIONS);
    const cellRegions = Array.from({ length: 81 }, () => []);
    regions.forEach((region, regionIndex) => region.forEach((cell) => cellRegions[cell].push(regionIndex)));
    return { regions, cellRegions };
  };

  function solveCount(input, limit, mode) {
    const board = input.slice();
    const { regions, cellRegions } = makeRegions(mode);
    const masks = new Uint16Array(regions.length);
    for (let cell = 0; cell < 81; cell += 1) {
      const value = board[cell];
      if (!value) continue;
      const bit = 1 << value;
      for (const region of cellRegions[cell]) { if (masks[region] & bit) return 0; masks[region] |= bit; }
    }
    function visit() {
      let bestCell = -1; let bestMask = 0; let bestCount = 10;
      for (let cell = 0; cell < 81; cell += 1) {
        if (board[cell]) continue;
        let used = 0;
        for (const region of cellRegions[cell]) used |= masks[region];
        const candidates = 1022 & ~used;
        const count = POPCOUNT[candidates];
        if (!count) return 0;
        if (count < bestCount) { bestCell = cell; bestMask = candidates; bestCount = count; if (count === 1) break; }
      }
      if (bestCell < 0) return 1;
      let solutions = 0;
      for (let value = 1; value <= 9; value += 1) {
        const bit = 1 << value;
        if (!(bestMask & bit)) continue;
        board[bestCell] = value;
        for (const region of cellRegions[bestCell]) masks[region] |= bit;
        solutions += visit();
        for (const region of cellRegions[bestCell]) masks[region] ^= bit;
        board[bestCell] = 0;
        if (solutions >= limit) return solutions;
      }
      return solutions;
    }
    return visit();
  }

  function makeSolvedBoard(seed, mode) {
    const random = makeRng(seed);
    const board = Array(81).fill(0);
    const { regions, cellRegions } = makeRegions(mode);
    const masks = new Uint16Array(regions.length);
    function fill() {
      let bestCell = -1; let bestMask = 0; let bestCount = 10;
      for (let cell = 0; cell < 81; cell += 1) {
        if (board[cell]) continue;
        let used = 0;
        for (const region of cellRegions[cell]) used |= masks[region];
        const candidates = 1022 & ~used;
        const count = POPCOUNT[candidates];
        if (!count) return false;
        if (count < bestCount) { bestCell = cell; bestMask = candidates; bestCount = count; if (count === 1) break; }
      }
      if (bestCell < 0) return true;
      const candidates = shuffle(Array.from({ length: 9 }, (_, i) => i + 1).filter((value) => bestMask & (1 << value)), random);
      for (const value of candidates) {
        const bit = 1 << value;
        board[bestCell] = value;
        for (const region of cellRegions[bestCell]) masks[region] |= bit;
        if (fill()) return true;
        for (const region of cellRegions[bestCell]) masks[region] ^= bit;
        board[bestCell] = 0;
      }
      return false;
    }
    fill();
    return board;
  }

  function makePuzzle(seed, difficulty, mode) {
    const answer = makeSolvedBoard(seed, mode);
    const board = answer.slice();
    const random = makeRng(seed ^ 0xA53C9E17);
    const positions = shuffle(Array.from({ length: 41 }, (_, index) => index), random);
    let clues = 81;
    const target = DIFFICULTIES[difficulty].clues;
    for (const cell of positions) {
      const pair = cell === 40 ? [40] : [cell, 80 - cell];
      if (pair.some((position) => !board[position]) || clues - pair.length < target) continue;
      const old = pair.map((position) => board[position]);
      pair.forEach((position) => { board[position] = 0; });
      if (solveCount(board, 2, mode) === 1) clues -= pair.length;
      else pair.forEach((position, index) => { board[position] = old[index]; });
    }
    if (clues > target) {
      const leftovers = shuffle(Array.from({ length: 81 }, (_, index) => index).filter((cell) => board[cell]), random);
      for (const cell of leftovers) {
        if (clues <= target) break;
        const value = board[cell]; board[cell] = 0;
        if (solveCount(board, 2, mode) === 1) clues -= 1;
        else board[cell] = value;
      }
    }
    return { answer, board, clues };
  }

  function makeKillerCages(answer, seed) {
    const random = makeRng(seed ^ 0xC41E5A9D);
    const available = new Set(Array.from({ length: 81 }, (_, index) => index));
    const cages = [];
    const neighborsOf = (cell) => {
      const row = Math.floor(cell / 9); const col = cell % 9;
      return [row > 0 ? cell - 9 : -1, row < 8 ? cell + 9 : -1, col > 0 ? cell - 1 : -1, col < 8 ? cell + 1 : -1].filter((value) => value >= 0);
    };
    while (available.size) {
      const cells = [...available];
      const anchor = cells[Math.floor(random() * cells.length)];
      const target = 2 + Math.floor(random() * 3);
      const group = [anchor]; const values = new Set([answer[anchor]]); available.delete(anchor);
      while (group.length < target) {
        const frontier = new Set();
        group.forEach((cell) => neighborsOf(cell).forEach((neighbor) => {
          if (available.has(neighbor) && !values.has(answer[neighbor])) frontier.add(neighbor);
        }));
        if (!frontier.size) break;
        const next = shuffle([...frontier], random)[0];
        group.push(next); values.add(answer[next]); available.delete(next);
      }
      cages.push({ cells: group, sum: group.reduce((total, cell) => total + answer[cell], 0), anchor: Math.min(...group) });
    }
    return cages;
  }

  function makeCageMap(cages) {
    const map = Array(81).fill(-1);
    cages.forEach((cage, index) => cage.cells.forEach((cell) => { map[cell] = index; }));
    return map;
  }

  const stats = loadJson(STATS_KEY, { solved: 0, streak: 0, lastDaily: '', bestSeconds: 0, hints: 0, miniGamesUnlocked: false });
  if (typeof stats.miniGamesUnlocked !== 'boolean') {
    stats.miniGamesUnlocked = (stats.solved || 0) > 0;
    safeSet(STATS_KEY, stats);
  }
  const prefs = Object.assign({ music: true, effects: true, autoNotes: true }, loadJson(PREF_KEY, {}));
  let selectedDifficulty = 0;
  let selectedMode = 'classic';
  let game = null;
  let miniGame = null;
  let miniProgress = Object.assign({ arrow: 1, line: 1 }, loadJson(MINI_PROGRESS_KEY, {}));
  let savedGame = loadJson(SAVE_KEY, null);
  let toastTimer = 0;
  let clockTimer = 0;

  const el = {
    home: $('#homeScreen'), game: $('#gameScreen'), mini: $('#miniGameScreen'), board: $('#sudokuBoard'), numberPad: $('#numberPad'),
    timer: $('#timerValue'), mistakes: $('#mistakeValue'), filled: $('#filledCount'),
    dailyDate: $('#dailyDate'), dailyStatus: $('#dailyStatus'), streak: $('#streakLabel'),
    continue: $('#continueButton'), modal: $('#modalLayer'), toast: $('#toast'),
  };
  const audio = window.sudokuAudio;

  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => el.toast.classList.remove('is-visible'), 1800);
  }

  function updateDailyCard() {
    const today = dateKey();
    const completed = loadJson('sudokuBlastDailyV1', '');
    const options = { month: 'long', day: 'numeric' };
    el.dailyDate.textContent = new Date().toLocaleDateString('en-US', options);
    el.dailyStatus.textContent = completed === today ? 'Done' : 'Play';
    el.streak.textContent = stats.streak ? stats.streak + ' day streak' : 'Daily puzzle';
  }

  function updateHome() {
    updateDailyCard();
    el.continue.hidden = false;
    const solved = stats.solved || 0;
    $('#miniGameSection').hidden = !stats.miniGamesUnlocked;
    el.home.classList.toggle('has-mini-games', Boolean(stats.miniGamesUnlocked));
    $('#statSolved').textContent = solved;
    $('#statStreak').textContent = stats.streak || 0;
    $('#statBest').textContent = stats.bestSeconds ? formatTime(stats.bestSeconds) : '—';
    $('#statHints').textContent = stats.hints || 0;
    $('#homeStreakCount').textContent = Math.max(Number(stats.streak) || 0, solved ? 1 : 0);
    const activeSave = savedGame && !savedGame.finished ? savedGame : null;
    const homeLevel = activeSave ? activeSave.puzzleNumber : solved + 1;
    const homeDifficulty = activeSave ? activeSave.difficulty : selectedDifficulty;
    const homeSeconds = activeSave ? activeSave.seconds || 0 : 0;
    const homeDifficultyName = homeDifficulty === 0 ? 'Beginner' : (DIFFICULTIES[homeDifficulty] || DIFFICULTIES[0]).name;
    $('#homeLevelNumber').textContent = homeLevel;
    $('#homeLevelMeta').textContent = `${formatTime(homeSeconds)} - ${homeDifficultyName}`;
  }

  function startMiniGame(kind, level = Number(miniProgress[kind] || 1)) {
    if (!stats.miniGamesUnlocked || !MINI_LEVELS[kind]) return;
    window.clearInterval(clockTimer);
    audio && audio.unlock(); audio && audio.stopMusic();
    miniGame = { kind, level: Math.min(MINI_LEVELS[kind].length, Math.max(1, level)), arrows: [], path: [], pointerActive: false, complete: false };
    el.home.hidden = true; el.game.hidden = true; el.mini.hidden = false;
    renderMiniGame();
  }

  function renderMiniGame() {
    if (!miniGame) return;
    const isArrow = miniGame.kind === 'arrow';
    $('#miniGameTitle').textContent = isArrow ? 'Arrow Master' : 'One Line';
    $('#miniGameLevel').textContent = `LEVEL ${miniGame.level} / ${MINI_LEVELS[miniGame.kind].length}`;
    $('#miniGameInstructions').textContent = isArrow
      ? 'Clear every arrow when its path to the edge is open.'
      : 'Draw one path from blue to green. Visit every dot without lifting.';
    $('#miniGameStatus').textContent = isArrow ? 'Choose an arrow to begin.' : 'Start on the blue dot.';
    $('#miniGameNext').hidden = true;
    const board = $('#miniGameBoard'); board.replaceChildren();
    board.className = `mini-game-board ${isArrow ? 'arrow-board' : 'line-board'}`;
    if (isArrow) {
      miniGame.arrows = MINI_LEVELS.arrow[miniGame.level - 1].map((arrow, index) => ({ ...arrow, id: index }));
      for (let cell = 0; cell < 16; cell += 1) {
        const row = Math.floor(cell / 4); const col = cell % 4;
        const arrow = miniGame.arrows.find((item) => item.row === row && item.col === col);
        const tile = document.createElement('button');
        tile.type = 'button'; tile.className = `arrow-tile${arrow ? '' : ' empty'}`;
        if (arrow) { tile.dataset.arrowId = String(arrow.id); tile.dataset.row = String(row); tile.dataset.col = String(col); tile.dataset.direction = arrow.dir; tile.textContent = arrow.dir; tile.setAttribute('aria-label', `Arrow pointing ${arrow.dir}`); tile.addEventListener('click', () => tapArrow(arrow.id)); }
        else { tile.tabIndex = -1; tile.setAttribute('aria-hidden', 'true'); }
        board.append(tile);
      }
    } else {
      miniGame.path = []; miniGame.pointerActive = false;
      const level = MINI_LEVELS.line[miniGame.level - 1];
      const trace = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      trace.classList.add('line-strokes'); trace.setAttribute('viewBox', '0 0 300 300'); trace.setAttribute('aria-hidden', 'true');
      const polyline = document.createElementNS('http://www.w3.org/2000/svg', 'polyline'); polyline.setAttribute('id', 'lineTrace'); trace.append(polyline); board.append(trace);
      for (let index = 0; index < 9; index += 1) {
        const node = document.createElement('button'); node.type = 'button'; node.className = 'line-node'; node.dataset.node = String(index);
        if (index === level.start) { node.classList.add('start'); node.setAttribute('aria-label', 'Start dot'); }
        else if (index === level.finish) { node.classList.add('finish'); node.setAttribute('aria-label', 'Finish dot'); }
        else node.setAttribute('aria-label', `Dot ${index + 1}`);
        board.append(node);
      }
      board.addEventListener('pointerdown', onLinePointerDown);
      board.addEventListener('pointermove', onLinePointerMove);
      board.addEventListener('pointerup', onLinePointerUp);
      board.addEventListener('pointercancel', onLinePointerUp);
      board.addEventListener('click', onLineClick);
    }
  }

  function arrowBlocker(arrow) {
    const delta = { '↑': [-1, 0], '↓': [1, 0], '←': [0, -1], '→': [0, 1] }[arrow.dir];
    let row = arrow.row + delta[0]; let col = arrow.col + delta[1];
    while (row >= 0 && row < 4 && col >= 0 && col < 4) {
      const blocker = miniGame.arrows.find((item) => item.row === row && item.col === col);
      if (blocker) return blocker;
      row += delta[0]; col += delta[1];
    }
    return null;
  }

  function tapArrow(id) {
    if (!miniGame || miniGame.complete) return;
    const arrow = miniGame.arrows.find((item) => item.id === id);
    if (!arrow) return;
    const blocker = arrowBlocker(arrow);
    if (blocker) {
      const tile = [...$('#miniGameBoard').querySelectorAll('.arrow-tile')][arrow.row * 4 + arrow.col];
      tile.classList.add('blocked'); window.setTimeout(() => tile.classList.remove('blocked'), 240);
      $('#miniGameStatus').textContent = 'That path is blocked. Clear the arrow ahead first.';
      audio && audio.playError(); return;
    }
    miniGame.arrows = miniGame.arrows.filter((item) => item.id !== id);
    audio && audio.playTap();
    renderArrowOnly();
    if (!miniGame.arrows.length) completeMiniLevel();
  }

  function renderArrowOnly() {
    const board = $('#miniGameBoard'); board.replaceChildren();
    for (let cell = 0; cell < 16; cell += 1) {
      const row = Math.floor(cell / 4); const col = cell % 4;
      const arrow = miniGame.arrows.find((item) => item.row === row && item.col === col);
      const tile = document.createElement('button'); tile.type = 'button'; tile.className = `arrow-tile${arrow ? '' : ' empty'}`;
      if (arrow) { tile.dataset.arrowId = String(arrow.id); tile.dataset.row = String(row); tile.dataset.col = String(col); tile.dataset.direction = arrow.dir; tile.textContent = arrow.dir; tile.setAttribute('aria-label', `Arrow pointing ${arrow.dir}`); tile.addEventListener('click', () => tapArrow(arrow.id)); }
      else { tile.tabIndex = -1; tile.setAttribute('aria-hidden', 'true'); }
      board.append(tile);
    }
  }

  function completeMiniLevel() {
    if (!miniGame || miniGame.complete) return;
    miniGame.complete = true;
    miniProgress[miniGame.kind] = Math.min(MINI_LEVELS[miniGame.kind].length, miniGame.level + 1);
    safeSet(MINI_PROGRESS_KEY, miniProgress);
    $('#miniGameStatus').textContent = miniGame.level === MINI_LEVELS[miniGame.kind].length ? 'All three practice levels complete!' : 'Lovely work. This level is clear.';
    $('#miniGameNext').textContent = miniGame.level === MINI_LEVELS[miniGame.kind].length ? 'Back to home' : 'Next level';
    $('#miniGameNext').hidden = false;
    audio && audio.playWin();
  }

  function nextMiniLevel() {
    if (!miniGame || !miniGame.complete) return;
    if (miniGame.level >= MINI_LEVELS[miniGame.kind].length) { goHome(); return; }
    startMiniGame(miniGame.kind, miniGame.level + 1);
  }

  function lineTryNode(index) {
    if (!miniGame || miniGame.complete) return;
    const path = miniGame.path; const level = MINI_LEVELS.line[miniGame.level - 1];
    if (!path.length) {
      if (index !== level.start) { $('#miniGameStatus').textContent = 'Begin at the blue start dot.'; return; }
      path.push(index);
    } else {
      if (index === path[path.length - 1]) return;
      if (path.includes(index)) { $('#miniGameStatus').textContent = 'Keep the line moving forward without revisiting a dot.'; audio && audio.playError(); return; }
      const previous = path[path.length - 1];
      const distance = Math.abs(Math.floor(index / 3) - Math.floor(previous / 3)) + Math.abs(index % 3 - previous % 3);
      if (distance !== 1) { $('#miniGameStatus').textContent = 'Connect neighboring dots only.'; audio && audio.playError(); return; }
      path.push(index);
    }
    const polyline = $('#lineTrace');
    polyline.setAttribute('points', path.map((node) => `${50 + (node % 3) * 100},${50 + Math.floor(node / 3) * 100}`).join(' '));
    $$('.line-node').forEach((node) => node.classList.toggle('visited', path.includes(Number(node.dataset.node)) && Number(node.dataset.node) !== level.start && Number(node.dataset.node) !== level.finish));
    audio && audio.playTap();
    if (path.length === 9 && path[path.length - 1] === level.finish) completeMiniLevel();
    else if (path.length === 9) $('#miniGameStatus').textContent = 'Finish on the green dot. Reset to try another route.';
    else $('#miniGameStatus').textContent = `${path.length} of 9 dots connected`;
  }

  function onLinePointerDown(event) {
    const node = event.target.closest('[data-node]'); if (!node) return;
    event.preventDefault(); miniGame.pointerActive = true; lineTryNode(Number(node.dataset.node));
    try { event.currentTarget.setPointerCapture(event.pointerId); } catch (_) {}
  }
  function onLinePointerMove(event) {
    if (!miniGame || !miniGame.pointerActive) return;
    const node = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-node]');
    if (node && event.currentTarget.contains(node)) lineTryNode(Number(node.dataset.node));
  }
  function onLinePointerUp() { if (miniGame) miniGame.pointerActive = false; }
  function onLineClick(event) { const node = event.target.closest('[data-node]'); if (node) lineTryNode(Number(node.dataset.node)); }

  function resetMiniLevel() {
    if (miniGame) startMiniGame(miniGame.kind, miniGame.level);
  }

  function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60).toString().padStart(2, '0');
    const remainder = Math.floor(seconds % 60).toString().padStart(2, '0');
    return minutes + ':' + remainder;
  }

  function cloneNotes(notes) { return notes.map((set) => [...set]); }
  function snapshot() {
    return { board: game.board.slice(), notes: cloneNotes(game.notes), mistakes: game.mistakes, hints: game.hints, selected: game.selected, hintUsed: game.hintUsed };
  }
  function pushUndo() { if (game) { game.history.push(snapshot()); if (game.history.length > 80) game.history.shift(); } }
  function saveGame() {
    if (!game || game.finished) return;
    savedGame = {
      seed: game.seed, mode: game.mode, difficulty: game.difficulty, puzzleNumber: game.puzzleNumber,
      isDaily: game.isDaily, dailyKey: game.dailyKey, answer: game.answer, initial: game.initial,
      cages: game.cages,
      board: game.board, notes: game.notes.map((set) => [...set]), mistakes: game.mistakes,
      hints: game.hints, hintUsed: game.hintUsed, selected: game.selected, seconds: game.seconds,
    };
    safeSet(SAVE_KEY, savedGame);
    updateHome();
  }

  function cageAt(cell) { return game && game.mode === 'killer' ? game.cageMap[cell] : -1; }

  function arePeers(a, b) {
    if (a === b) return false;
    const ar = Math.floor(a / 9); const ac = a % 9; const br = Math.floor(b / 9); const bc = b % 9;
    if (ar === br || ac === bc || (Math.floor(ar / 3) === Math.floor(br / 3) && Math.floor(ac / 3) === Math.floor(bc / 3))) return true;
    if (game.mode === 'super') return HYPER_REGIONS.some((region) => region.includes(a) && region.includes(b));
    return false;
  }

  function renderBoard() {
    if (!game) return;
    const selected = game.selected;
    const selectedValue = selected >= 0 ? game.board[selected] : 0;
    const fragment = document.createDocumentFragment();
    game.board.forEach((value, cell) => {
      const row = Math.floor(cell / 9); const col = cell % 9;
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'sudoku-cell'; button.setAttribute('role', 'gridcell');
      button.setAttribute('aria-label', 'Row ' + (row + 1) + ', column ' + (col + 1) + (value ? ', ' + value : ', empty'));
      button.dataset.cell = String(cell);
      if (col === 2 || col === 5) button.classList.add('box-right');
      if (row === 2 || row === 5) button.classList.add('box-bottom');
      if (game.initial[cell]) button.classList.add('is-given');
      if (selected >= 0 && (row === Math.floor(selected / 9) || col === selected % 9)) button.classList.add('is-axis-peer');
      if (selected >= 0 && arePeers(cell, selected)) button.classList.add('is-peer');
      if (selected === cell) {
        button.classList.add('is-selected');
        if (value) button.classList.add('has-value');
      }
      if (selectedValue && value === selectedValue && selected !== cell) button.classList.add('is-same');
      if (game.wrong[cell]) button.classList.add('is-error');
      if (game.flashCell === cell) button.classList.add('is-flash');
      if (game.mode === 'super' && HYPER_REGIONS.some((region) => region.includes(cell))) button.classList.add('is-super-region');
      let cageLabel = null;
      if (game.mode === 'killer') {
        const cageIndex = cageAt(cell); const cage = game.cages[cageIndex];
        const edges = [
          row === 0 || game.cageMap[cell - 9] !== cageIndex ? 'is-cage-top' : '',
          col === 0 || game.cageMap[cell - 1] !== cageIndex ? 'is-cage-left' : '',
          col === 8 || game.cageMap[cell + 1] !== cageIndex ? 'is-cage-right' : '',
          row === 8 || game.cageMap[cell + 9] !== cageIndex ? 'is-cage-bottom' : '',
        ];
        edges.filter(Boolean).forEach((edge) => button.classList.add(edge));
        if (cage && cage.anchor === cell) {
          cageLabel = document.createElement('span'); cageLabel.className = 'cage-sum'; cageLabel.textContent = String(cage.sum);
        }
      }
      if (value) button.textContent = String(value);
      else if (game.notes[cell].length) {
        button.classList.add('has-candidates');
        const noteGrid = document.createElement('span'); noteGrid.className = 'candidate-grid';
        for (let number = 1; number <= 9; number += 1) {
          const note = document.createElement('span'); note.textContent = game.notes[cell].includes(number) ? String(number) : '';
          if (game.notes[cell].includes(number)) note.classList.add('is-note');
          noteGrid.append(note);
        }
        button.append(noteGrid);
      }
      if (cageLabel) button.append(cageLabel);
      button.addEventListener('click', () => selectCell(cell));
      fragment.append(button);
    });
    el.board.replaceChildren(fragment);
    renderNumberPad();
    updateCounters();
  }

  function renderNumberPad() {
    if (!game) return;
    const fragment = document.createDocumentFragment();
    for (let number = 1; number <= 9; number += 1) {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'number-key'; button.dataset.number = String(number);
      button.setAttribute('aria-label', 'Enter ' + number);
      const remaining = Math.max(0, 9 - game.board.filter((value) => value === number).length);
      button.innerHTML = '<span>' + number + '</span><small aria-hidden="true">' + remaining + '</small>';
      button.setAttribute('aria-label', 'Enter ' + number + ', ' + remaining + ' remaining');
      if (!remaining) button.disabled = true;
      button.addEventListener('click', () => enterNumber(number));
      fragment.append(button);
    }
    el.numberPad.replaceChildren(fragment);
  }

  function updateCounters() {
    el.filled.textContent = game.board.filter(Boolean).length;
    el.mistakes.textContent = Math.max(0, 3 - game.mistakes);
    el.timer.textContent = formatTime(game.seconds);
    $('#hintCount').textContent = game.hints;
    $('#notesButton').setAttribute('aria-pressed', String(game.notesMode));
    $('#notesState').textContent = game.notesMode ? 'On' : 'Off';
    $('#undoButton').disabled = game.history.length === 0;
    $('#eraseButton').disabled = game.selected < 0 || game.initial[game.selected] !== 0 || game.board[game.selected] === 0;
    $('#gameModeTitle').textContent = MODE_LABELS[game.mode];
    $('#gameLevelTitle').textContent = game.isDaily ? 'DAILY CHALLENGE · ' + game.dailyKey : DIFFICULTIES[game.difficulty].name.toUpperCase() + ' · PUZZLE ' + game.puzzleNumber;
    $('#gameDifficultyLabel').textContent = DIFFICULTIES[game.difficulty].name;
    $('#boardHint').textContent = game.notesMode ? 'Pencil-note mode · tap a candidate' : 'Tap a cell, then choose a number';
    $('#gameFootnote').textContent = game.mode === 'killer' ? 'Each dashed cage adds to its small corner sum.' : game.mode === 'super' ? 'The four pale regions also need 1–9.' : 'Rows, columns and boxes each need 1–9.';
  }

  function selectCell(cell) {
    if (!game || game.finished) return;
    game.selected = cell; game.flashCell = -1;
    audio && audio.playSelect();
    renderBoard(); saveGame();
  }

  function updateNotesFor(cell, value) {
    if (!prefs.autoNotes) return;
    for (let peer = 0; peer < 81; peer += 1) if (arePeers(peer, cell)) game.notes[peer] = game.notes[peer].filter((note) => note !== value);
    game.notes[cell] = [];
  }

  function enterNumber(number) {
    if (!game || game.finished) return;
    if (game.selected < 0) { showToast('Choose an empty square first.'); audio && audio.playBlocked(); return; }
    const cell = game.selected;
    if (game.initial[cell]) { showToast('This number is already part of the puzzle.'); audio && audio.playBlocked(); return; }
    if (game.board[cell]) { showToast('Erase this number before changing it.'); audio && audio.playBlocked(); return; }
    pushUndo(); game.flashCell = -1;
    if (game.notesMode) {
      const existing = game.notes[cell].indexOf(number);
      if (existing >= 0) game.notes[cell].splice(existing, 1); else game.notes[cell].push(number);
      game.notes[cell].sort(); audio && audio.playNote(); renderBoard(); saveGame(); return;
    }
    if (number !== game.answer[cell]) {
      game.mistakes += 1; game.wrong[cell] = true; audio && audio.playError();
      renderBoard(); saveGame();
      if (game.mistakes >= 3) finishPuzzle(false);
      else showToast('Not quite. Try another number.');
      return;
    }
    game.board[cell] = number; game.wrong[cell] = false; game.flashCell = cell;
    updateNotesFor(cell, number); audio && audio.playCorrect();
    const rowPeers = game.board.filter((value, index) => value === number && arePeers(index, cell)).length;
    renderBoard(); saveGame();
    if (game.board.every((value) => value > 0)) finishPuzzle(true);
    else if (rowPeers >= 2) audio && audio.playGroup();
  }

  function eraseSelected() {
    if (!game || game.finished || game.selected < 0) { showToast('Choose a square to erase.'); return; }
    const cell = game.selected;
    if (game.initial[cell]) { showToast('Clue numbers stay on the board.'); audio && audio.playBlocked(); return; }
    if (!game.board[cell] && !game.notes[cell].length) return;
    pushUndo(); game.board[cell] = 0; game.notes[cell] = []; game.wrong[cell] = false; game.flashCell = -1;
    audio && audio.playErase(); renderBoard(); saveGame();
  }

  function undoMove() {
    if (!game || game.finished) return;
    const previous = game.history.pop();
    if (!previous) { showToast('There is nothing to undo yet.'); audio && audio.playBlocked(); return; }
    game.board = previous.board; game.notes = previous.notes; game.mistakes = previous.mistakes;
    game.hints = previous.hints; game.selected = previous.selected; game.hintUsed = previous.hintUsed; game.wrong = Array(81).fill(false); game.flashCell = -1;
    audio && audio.playUndo(); renderBoard(); saveGame();
  }

  function revealHint() {
    if (!game || game.finished) return;
    if (game.hints <= 0) { showToast('You have used all three hints.'); audio && audio.playBlocked(); return; }
    let cell = game.selected;
    if (cell < 0 || game.initial[cell] || game.board[cell]) cell = game.board.findIndex((value, index) => !value && !game.initial[index]);
    if (cell < 0) return;
    pushUndo(); game.selected = cell; game.board[cell] = game.answer[cell]; game.notes[cell] = []; game.wrong[cell] = false; game.hints -= 1; game.hintUsed += 1; game.flashCell = cell;
    updateNotesFor(cell, game.answer[cell]); stats.hints = (stats.hints || 0) + 1; safeSet(STATS_KEY, stats);
    audio && audio.playHint(); renderBoard(); saveGame(); showToast('A little nudge, right where you need it.');
    if (game.board.every(Boolean)) finishPuzzle(true);
  }

  function startClock() {
    window.clearInterval(clockTimer);
    clockTimer = window.setInterval(() => {
      if (!game || game.finished || game.paused || document.visibilityState === 'hidden') return;
      game.seconds += 1; el.timer.textContent = formatTime(game.seconds);
      if (game.seconds % 10 === 0) saveGame();
    }, 1000);
  }

  function pausePuzzle() {
    if (!game || game.finished) return;
    game.paused = true;
    audio && audio.stopMusic();
    openModal('pauseDialog');
  }

  function resumePuzzle() {
    if (!game || game.finished) return;
    game.paused = false;
    closeModal();
    audio && audio.startMusic();
  }

  function startPuzzle(options = {}) {
    const daily = Boolean(options.daily);
    const resume = Boolean(options.resume);
    if (resume && savedGame && !savedGame.finished) {
      const data = savedGame;
      game = {
        ...data, initial: data.initial.slice(), answer: data.answer.slice(), board: data.board.slice(),
        notes: data.notes.map((notes) => [...notes]), wrong: Array(81).fill(false), history: [], notesMode: false,
        cages: data.cages || (data.mode === 'killer' ? makeKillerCages(data.answer, data.seed) : []),
        finished: false, seconds: data.seconds || 0, flashCell: -1,
      };
      game.cageMap = makeCageMap(game.cages);
      selectedDifficulty = game.difficulty; selectedMode = game.mode;
    } else {
      const chosenDifficulty = daily ? 2 : selectedDifficulty;
      const chosenMode = daily ? 'classic' : selectedMode;
      const today = dateKey();
      const seed = daily ? hashSeed('sudoku-blast-daily-' + today) : ((Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0) || 1;
      const generated = makePuzzle(seed, chosenDifficulty, chosenMode);
      const puzzleNumber = (stats.solved || 0) + 1;
      game = {
        seed, mode: chosenMode, difficulty: chosenDifficulty, puzzleNumber, isDaily: daily, dailyKey: daily ? today : '',
        answer: generated.answer, initial: generated.board.slice(), board: generated.board.slice(),
        cages: chosenMode === 'killer' ? makeKillerCages(generated.answer, seed) : [],
        notes: Array.from({ length: 81 }, () => []), wrong: Array(81).fill(false), history: [],
        selected: generated.board.findIndex((value) => !value), mistakes: 0, hints: 3, hintUsed: 0,
        notesMode: false, finished: false, seconds: 0, flashCell: -1,
      };
      game.cageMap = makeCageMap(game.cages);
    }
    el.home.hidden = true; el.game.hidden = false; el.mini.hidden = true; closeModal();
    audio && audio.unlock();
    audio && audio.startMusic();
    renderBoard(); startClock(); saveGame();
  }

  function updateStreak() {
    if (!game.isDaily) return;
    const today = game.dailyKey;
    if (stats.lastDaily === today) return;
    stats.streak = stats.lastDaily === dayBefore(today) ? (stats.streak || 0) + 1 : 1;
    stats.lastDaily = today;
    safeSet('sudokuBlastDailyV1', today);
  }

  function showWinFlourish() {
    const flourish = $('#winFlourish');
    const board = $('.board-wrap').getBoundingClientRect();
    flourish.style.setProperty('--board-center-x', (board.left + board.width / 2) + 'px');
    flourish.style.setProperty('--board-center-y', (board.top + board.height / 2) + 'px');
    flourish.hidden = false;
    window.setTimeout(() => {
      flourish.hidden = true;
      if (game && game.finished && !el.game.hidden) openModal('resultDialog');
    }, 1600);
  }

  function finishPuzzle(won) {
    if (!game || game.finished) return;
    game.finished = true; window.clearInterval(clockTimer); audio && audio.stopMusic();
    const title = $('#resultTitle'); const kicker = $('#resultKicker'); const copy = $('#resultCopy'); const next = $('#nextPuzzleButton');
    if (won) {
      const firstMiniGameUnlock = !stats.miniGamesUnlocked && !game.isDaily;
      kicker.textContent = game.isDaily ? 'DAILY CHALLENGE COMPLETE' : 'PUZZLE COMPLETE';
      title.textContent = game.hintUsed ? 'Nicely solved!' : 'Beautifully done!';
      copy.textContent = firstMiniGameUnlock
        ? 'Arrow Master and One Line are now unlocked on the home screen.'
        : game.hintUsed ? 'A little help, and every number found its place.' : 'Every number found its place.';
      $('#resultTime').textContent = formatTime(game.seconds);
      next.textContent = game.isDaily ? 'Choose another puzzle' : 'Next puzzle';
      next.dataset.action = game.isDaily ? 'home' : 'next';
      stats.solved = (stats.solved || 0) + 1;
      if (firstMiniGameUnlock) stats.miniGamesUnlocked = true;
      if (!stats.bestSeconds || game.seconds < stats.bestSeconds) stats.bestSeconds = game.seconds;
      updateStreak(); safeSet(STATS_KEY, stats); localStorage.removeItem(SAVE_KEY); savedGame = null;
      audio && audio.playWin();
      showWinFlourish();
    } else {
      kicker.textContent = 'THREE MISTAKES'; title.textContent = 'Let’s try that one again';
      copy.textContent = 'The puzzle is still here when you’re ready.'; $('#resultTime').textContent = formatTime(game.seconds);
      next.textContent = 'Restart this puzzle'; next.dataset.action = 'restart';
      game.finished = true; savedGame = null; localStorage.removeItem(SAVE_KEY);
      audio && audio.playError();
    }
    if (!won) openModal('resultDialog');
    updateHome();
  }

  function continueAfterResult() {
    const action = $('#nextPuzzleButton').dataset.action;
    closeModal();
    if (action === 'restart') {
      const previous = game;
      game = {
        ...previous, board: previous.initial.slice(), notes: Array.from({ length: 81 }, () => []),
        wrong: Array(81).fill(false), history: [], selected: previous.initial.findIndex((value) => !value),
        mistakes: 0, hints: 3, hintUsed: 0, notesMode: false, finished: false, seconds: 0, flashCell: -1,
      };
      el.home.hidden = true; el.game.hidden = false; el.mini.hidden = true; audio && audio.unlock(); renderBoard(); startClock(); saveGame();
      return;
    }
    if (action === 'next') { startPuzzle(); return; }
    game = null; window.clearInterval(clockTimer); el.game.hidden = true; el.home.hidden = false; updateHome();
  }

  function openModal(id) {
    $$('.dialog-card').forEach((dialog) => { dialog.hidden = dialog.id !== id; });
    el.modal.hidden = false; el.modal.setAttribute('aria-hidden', 'false');
  }

  function closeModal() {
    el.modal.hidden = true; el.modal.setAttribute('aria-hidden', 'true');
    $$('.dialog-card').forEach((dialog) => { dialog.hidden = true; });
  }

  function goHome() {
    if (game && !game.finished) saveGame();
    window.clearInterval(clockTimer); audio && audio.stopMusic(); closeModal();
    el.game.hidden = true; el.mini.hidden = true; el.home.hidden = false; updateHome();
  }

  function setToggle(button, key) {
    const enabled = !prefs[key]; prefs[key] = enabled; button.setAttribute('aria-pressed', String(enabled)); button.querySelector('b').textContent = enabled ? 'ON' : 'OFF';
    safeSet(PREF_KEY, prefs);
    if (key === 'music') audio && audio.setMusicEnabled(enabled);
    if (key === 'effects') audio && audio.setEffectsEnabled(enabled);
  }

  function applyPreferences() {
    const pairs = [['musicToggle', 'music'], ['effectsToggle', 'effects'], ['autoNotesToggle', 'autoNotes']];
    for (const [id, key] of pairs) { const button = $('#' + id); button.setAttribute('aria-pressed', String(prefs[key])); button.querySelector('b').textContent = prefs[key] ? 'ON' : 'OFF'; }
    audio && audio.setMusicEnabled(prefs.music); audio && audio.setEffectsEnabled(prefs.effects);
  }

  $$('.difficulty-chip').forEach((button) => button.addEventListener('click', () => {
    selectedDifficulty = Number(button.dataset.difficulty);
    $$('.difficulty-chip').forEach((item) => item.classList.toggle('is-selected', item === button));
    audio && audio.playTap();
  }));
  $$('.mode-choice').forEach((button) => button.addEventListener('click', () => {
    selectedMode = button.dataset.mode;
    $$('.mode-choice').forEach((item) => item.classList.toggle('is-selected', item === button));
    audio && audio.playTap();
  }));

  $('#playButton').addEventListener('click', () => startPuzzle());
  $$('[data-mini-game]').forEach((button) => button.addEventListener('click', () => startMiniGame(button.dataset.miniGame)));
  $('#miniGameBack').addEventListener('click', goHome);
  $('#miniGameNext').addEventListener('click', nextMiniLevel);
  $('#miniGameReset').addEventListener('click', resetMiniLevel);
  el.continue.addEventListener('click', () => startPuzzle({ resume: Boolean(savedGame && !savedGame.finished) }));
  $('#homeNewGame').addEventListener('click', () => { audio && audio.playTap(); openModal('newGameDialog'); });
  function startDailyPuzzle() {
    if (loadJson('sudokuBlastDailyV1', '') === dateKey()) { showToast('Today’s daily puzzle is complete. Come back tomorrow for a fresh one.'); return; }
    startPuzzle({ daily: true });
  }
  $('#dailyButton').addEventListener('click', startDailyPuzzle);
  $('#homeDailyShortcut').addEventListener('click', startDailyPuzzle);
  $('#homeDailyTab').addEventListener('click', startDailyPuzzle);
  $('#homeHomeTab').addEventListener('click', () => { updateHome(); window.scrollTo(0, 0); });
  $('#homeStatsTab').addEventListener('click', () => { updateHome(); openModal('statsDialog'); });
  $('#backButton').addEventListener('click', goHome);
  $('#pauseButton').addEventListener('click', pausePuzzle);
  $('#resumeButton').addEventListener('click', resumePuzzle);
  $('#gameSettingsButton').addEventListener('click', () => openModal('settingsDialog'));
  $('#settingsButton').addEventListener('click', () => openModal('settingsDialog'));
  $('#statsButton').addEventListener('click', () => { updateHome(); openModal('statsDialog'); });
  $('#difficultyInfo').addEventListener('click', () => openModal('infoDialog'));
  $('#notesButton').addEventListener('click', () => { if (!game) return; game.notesMode = !game.notesMode; audio && audio.playTap(); updateCounters(); });
  $('#undoButton').addEventListener('click', undoMove);
  $('#eraseButton').addEventListener('click', eraseSelected);
  $('#hintButton').addEventListener('click', revealHint);
  $('#nextPuzzleButton').addEventListener('click', continueAfterResult);
  $('#resultHomeButton').addEventListener('click', () => { game = null; closeModal(); goHome(); });
  $$('[data-close]').forEach((button) => button.addEventListener('click', closeModal));
  el.modal.addEventListener('click', (event) => {
    if (event.target !== el.modal) return;
    if (!$('#pauseDialog').hidden) resumePuzzle(); else closeModal();
  });
  $('#musicToggle').addEventListener('click', (event) => setToggle(event.currentTarget, 'music'));
  $('#effectsToggle').addEventListener('click', (event) => setToggle(event.currentTarget, 'effects'));
  $('#autoNotesToggle').addEventListener('click', (event) => setToggle(event.currentTarget, 'autoNotes'));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { if (!$('#pauseDialog').hidden) resumePuzzle(); else if (!el.modal.hidden) closeModal(); else if (!el.game.hidden) goHome(); return; }
    if (!game || el.game.hidden || !el.modal.hidden) return;
    if (/^[1-9]$/.test(event.key)) enterNumber(Number(event.key));
    else if (event.key === 'Backspace' || event.key === 'Delete') eraseSelected();
    else if (event.key.startsWith('Arrow') && game.selected >= 0) {
      const row = Math.floor(game.selected / 9); const col = game.selected % 9;
      const nextRow = Math.min(8, Math.max(0, row + (event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0)));
      const nextCol = Math.min(8, Math.max(0, col + (event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0)));
      selectCell(nextRow * 9 + nextCol);
    }
  });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') audio && audio.stopMusic(); else if (game && !game.finished && !game.paused) audio && audio.startMusic(); });
  document.addEventListener('pointerdown', () => { if (audio) audio.unlock(); }, { once: true, passive: true });

  applyPreferences(); updateHome();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('./sw.js').catch(() => {});
})();

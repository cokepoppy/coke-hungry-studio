(() => {
  'use strict';

  const PUZZLES = [
    { size: 4, regions: [[0,1,0,0],[0,0,0,0],[2,0,0,0],[2,0,3,3]], solution: [1,3,0,2], givenRows: [3], pet: 'husky' },
    { size: 5, regions: [[1,1,1,0,3],[1,1,1,3,3],[1,2,2,2,3],[4,4,4,3,3],[4,4,4,4,3]], solution: [3,0,2,4,1], givenRows: [], pet: 'shiba' },
    { size: 6, regions: [[0,0,0,1,1,1],[0,1,1,1,1,1],[1,1,1,1,2,2],[3,4,1,2,2,2],[4,4,4,2,2,2],[4,4,4,4,5,5]], solution: [1,3,5,0,2,4], givenRows: [], pet: 'cat' },
    { size: 7, regions: [[0,1,1,1,2,2,2],[1,1,1,1,2,2,2],[1,1,2,2,2,2,2],[4,1,6,6,2,2,3],[4,4,4,6,6,6,3],[4,4,5,5,6,6,6],[4,4,4,4,6,6,6]], solution: [0,2,4,6,1,3,5], givenRows: [], pet: 'cow' },
    { size: 8, regions: [[0,0,0,0,0,2,2,2],[5,0,2,1,2,2,2,2],[5,2,2,2,2,2,2,2],[5,5,2,2,2,2,2,3],[4,5,2,2,2,2,2,3],[4,5,5,2,2,2,7,3],[4,4,5,6,6,2,7,7],[4,4,6,6,7,7,7,7]], solution: [1,3,5,7,0,2,4,6], givenRows: [], pet: 'fox' },
  ];
  const REGION_COLORS = ['#a1633f','#ba5a7f','#5db2e0','#e9b938','#9580df','#4bb99d','#e78a58','#727dcc'];
  const ANIMALS = ['husky','shiba','cat','cow','fox','husky','cat','shiba'];
  const SAVE_KEY = 'zoodoku-progress-v1';
  const $ = (id) => document.getElementById(id);
  const board = $('board');
  const overlay = $('overlay');
  const dialog = $('dialog');
  let toastTimer = 0;
  let hintTimer = 0;
  let tutorialTimer = 0;
  let introWinStageTimers = [];
  let gesture = null;
  let dailyCompletedKey = '';

  const saved = (() => {
    try { return JSON.parse(localStorage.getItem(SAVE_KEY) || '{}'); } catch { return {}; }
  })();
  const state = {
    levelIndex: Number.isInteger(saved.levelIndex) ? Math.max(0, saved.levelIndex) : 0,
    unlocked: Number.isInteger(saved.unlocked) ? Math.max(0, saved.unlocked) : 0,
    firstWin: Boolean(saved.firstWin),
    tutorialDone: Boolean(saved.tutorialDone),
    introRoundDone: saved.introRoundDone === true || (saved.introRoundDone === undefined && (Boolean(saved.tutorialDone) || Boolean(saved.firstWin))),
    tutorialActive: false,
    tutorialStep: 2,
    dailyCompletedKey: saved.dailyCompletedKey || '',
    isDaily: false,
    puzzle: null,
    placed: {},
    marks: new Set(),
    selected: null,
    hearts: 3,
    hints: 3,
    helps: 3,
    lastTap: null,
  };
  dailyCompletedKey = state.dailyCompletedKey;

  function persist() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify({ levelIndex: state.levelIndex, unlocked: state.unlocked, firstWin: state.firstWin, tutorialDone: state.tutorialDone, introRoundDone: state.introRoundDone, dailyCompletedKey })); } catch { /* private browsing */ }
  }
  function clonePuzzle(puzzle) {
    return { size: puzzle.size, regions: puzzle.regions.map(row => row.slice()), solution: puzzle.solution.slice(), givenRows: puzzle.givenRows.slice(), pet: puzzle.pet };
  }
  function puzzleFor(index) {
    if (index < PUZZLES.length) return clonePuzzle(PUZZLES[index]);
    const p = clonePuzzle(PUZZLES[PUZZLES.length - 1]);
    const variant = (index - PUZZLES.length + 1) % 4;
    if (variant & 1) {
      p.regions = p.regions.map(row => row.slice().reverse());
      p.solution = p.solution.map(col => p.size - 1 - col);
    }
    if (variant & 2) {
      p.regions.reverse();
      p.solution.reverse();
    }
    p.regions = p.regions.map(row => row.map(region => (region + variant) % p.size));
    p.pet = ANIMALS[index % ANIMALS.length];
    p.givenRows = [];
    return p;
  }
  function dayKey() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
  }
  function dailyPuzzle() {
    const day = Number(dayKey().replaceAll('-', ''));
    const p = clonePuzzle(PUZZLES[1 + day % (PUZZLES.length - 1)]);
    const variant = day % 4;
    if (variant & 1) {
      p.regions = p.regions.map(row => row.slice().reverse());
      p.solution = p.solution.map(col => p.size - 1 - col);
    }
    if (variant & 2) {
      p.regions.reverse();
      p.solution.reverse();
    }
    p.givenRows = [];
    return p;
  }

  function animalSvg(type = 'husky') {
    if (type === 'husky') return '<img class="animal-svg" src="assets/husky-face-v1.png" alt="" aria-hidden="true">';
    const face = type === 'cat' ? '#9b9b9b' : type === 'cow' ? '#fffdf6' : type === 'fox' || type === 'shiba' ? '#d98b43' : '#f6f4ec';
    const dark = type === 'cat' ? '#5d5b59' : type === 'cow' ? '#574238' : type === 'fox' || type === 'shiba' ? '#a95d29' : '#514d4a';
    const ears = type === 'cat'
      ? '<path d="M20 43 24 8 49 29m31 0 25-21 4 35" fill="'+face+'" stroke="'+dark+'" stroke-width="5" stroke-linejoin="round"/><path d="m29 30 1-12 11 9m38 0 11-9 1 12" fill="#db9c9d"/>'
      : type === 'cow'
        ? '<path d="M21 37Q9 23 12 15q17 0 29 15m36 0q12-15 29-15 3 8-9 22" fill="#fffdf6" stroke="'+dark+'" stroke-width="5" stroke-linejoin="round"/>'
        : '<path d="M21 40 15 8 47 28m35 0 32-20-6 33" fill="'+face+'" stroke="'+dark+'" stroke-width="6" stroke-linejoin="round"/><path d="m25 29-2-12 14 9m47 0 14-9-2 13" fill="#d9968c"/>';
    const markings = type === 'cow'
      ? '<path d="M38 41q-13-5-15 8 2 8 15 5m35 8q15-8 18 4-3 10-18 9" fill="'+dark+'" opacity=".9"/>'
      : type === 'husky' || type === 'cat'
        ? '<path d="M33 35q8 7 15 3m20 0q7 4 15-3" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>'
        : '<path d="M25 58q10 4 17-3m20 0q9 7 17 3" fill="none" stroke="#fff3e4" stroke-width="9" stroke-linecap="round"/>';
    const snout = type === 'fox' || type === 'shiba' ? '#fff3e3' : '#fff';
    return `<svg class="animal-svg" viewBox="0 0 128 128" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${ears}<path d="M20 61c0-32 17-49 44-49s44 17 44 49v26c0 22-20 35-44 35S20 109 20 87Z" fill="${face}" stroke="${dark}" stroke-width="5"/>${markings}<path d="M34 73q8-12 17 0m26 0q9-12 17 0" fill="none" stroke="#34312f" stroke-width="5" stroke-linecap="round"/><ellipse cx="42" cy="75" rx="4" ry="6" fill="#292625"/><ellipse cx="86" cy="75" rx="4" ry="6" fill="#292625"/><ellipse cx="64" cy="91" rx="24" ry="17" fill="${snout}"/><path d="M57 85q7-8 14 0-1 9-7 9t-7-9" fill="#332c2a"/><path d="M63 95q-3 8-12 7m14-7q3 8 12 7" fill="none" stroke="#56443a" stroke-width="3" stroke-linecap="round"/></svg>`;
  }
  function heartSvg() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-9-5.8-9-12.2C3 3.4 8.6 2.1 12 6c3.4-3.9 9-2.6 9 2.8C21 15.2 12 21 12 21Z" fill="#ef4664" stroke="#de3f5b" stroke-width="1.2"/></svg>';
  }
  function cellKey(r, c) { return `${r}:${c}`; }
  function isGiven(r) { return state.puzzle.givenRows.includes(r); }
  function isPlaced(r, c) { return state.placed[r] === c; }
  function colorFor(region) { return REGION_COLORS[region % REGION_COLORS.length]; }

  function loadPuzzle(index, daily = false) {
    clearTimeout(tutorialTimer);
    state.isDaily = daily;
    state.levelIndex = daily ? state.levelIndex : index;
    state.puzzle = daily ? dailyPuzzle() : puzzleFor(index);
    state.tutorialActive = !daily && index === 0 && !state.tutorialDone;
    if (state.tutorialActive) state.puzzle.givenRows = [];
    state.tutorialStep = state.tutorialActive ? 0 : 2;
    state.placed = {};
    state.marks = new Set();
    state.selected = null;
    state.hearts = 3;
    state.hints = 3;
    state.helps = 3;
    state.lastTap = null;
    for (const r of state.puzzle.givenRows) state.placed[r] = state.puzzle.solution[r];
    $('levelName').textContent = daily ? 'Daily Puzzle' : `Level ${index + 1}`;
    $('ruleCard').hidden = true;
    $('gestureTip').textContent = daily ? 'Take your time · swipe to mark X · double-tap to place' : 'Double-tap to place · Swipe to mark X';
    render();
    updateTutorialTip();
    persist();
  }

  function updateTutorialTip() {
    const tip = $('gestureTip');
    tip.classList.toggle('is-visible', state.tutorialActive);
    if (!state.tutorialActive) return;
    if (state.tutorialStep === 0) tip.textContent = 'Double-tap the highlighted square to place your first dog';
    else if (state.tutorialStep === 1) tip.textContent = 'Swipe empty squares to mark X · keep placing anytime';
    else tip.textContent = 'Leave one square between dogs · diagonals count too';
  }

  function render() {
    renderHearts();
    renderProgress();
    renderBoard();
    $('hintCount').textContent = state.hints;
    $('helpCount').textContent = state.helps;
    $('hintButton').classList.toggle('empty', state.hints === 0);
    $('helpButton').classList.toggle('empty', state.helps === 0);
  }
  function renderHearts(breakIndex = -1) {
    $('hearts').innerHTML = [0,1,2].map(index => `<span class="heart ${index >= state.hearts ? 'lost' : ''} ${index === breakIndex ? 'break' : ''}">${heartSvg()}</span>`).join('');
    $('hearts').setAttribute('aria-label', `${state.hearts} hearts`);
  }
  function renderProgress(animateRow = -1) {
    const n = state.puzzle.size;
    const placedCount = Object.keys(state.placed).length;
    $('petProgress').innerHTML = Array.from({ length: n }, (_, row) => {
      const done = row < placedCount;
      const pet = state.puzzle.pet;
      return `<span class="pet-token ${done ? 'done' : ''} ${row === animateRow ? 'new' : ''}" aria-label="Animal ${row+1} ${done ? 'placed' : 'waiting'}">${animalSvg(pet)}</span>`;
    }).join('');
  }
  function renderBoard() {
    const n = state.puzzle.size;
    const tutorialRow = state.tutorialActive && state.tutorialStep === 0
      ? Array.from({ length: n }, (_, row) => row).find(row => !Object.hasOwn(state.placed, row))
      : -1;
    board.style.setProperty('--board-size', n);
    board.innerHTML = '';
    board.setAttribute('aria-label', `${n} by ${n} animal puzzle`);
    const fragment = document.createDocumentFragment();
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const cell = document.createElement('button');
        const key = cellKey(r, c);
        const occupied = isPlaced(r, c);
        const marked = state.marks.has(key);
        cell.type = 'button';
        const tutorialTarget = r === tutorialRow && c === state.puzzle.solution[r];
        cell.className = `cell${occupied ? ' has-animal' : ''}${marked ? ' marked' : ''}${state.selected === key ? ' selected' : ''}${isGiven(r) && occupied ? ' given' : ''}${tutorialTarget ? ' tutorial-target' : ''}`;
        cell.style.setProperty('--territory', colorFor(state.puzzle.regions[r][c]));
        cell.dataset.row = r;
        cell.dataset.col = c;
        cell.setAttribute('role', 'gridcell');
        cell.setAttribute('aria-label', `Row ${r+1}, column ${c+1}, ${occupied ? 'animal' : marked ? 'crossed out' : 'empty'}`);
        if (occupied) cell.innerHTML = animalSvg(state.puzzle.pet);
        else if (tutorialTarget) cell.innerHTML = '<svg class="tutorial-hand" viewBox="0 0 48 58" aria-hidden="true"><path d="M15 31V12a4 4 0 0 1 8 0v13-9a4 4 0 0 1 8 0v10-7a4 4 0 0 1 8 0v16c0 11-7 19-18 19h-2c-7 0-11-4-14-10l-5-9a4 4 0 0 1 7-4l8 9Z" fill="#fffdf5" stroke="#559ec1" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></svg>';
        fragment.appendChild(cell);
      }
    }
    board.appendChild(fragment);
  }

  function showToast(message, duration = 1900) {
    const toast = $('toast');
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), duration);
  }
  function findCellAt(x, y) {
    const cell = document.elementFromPoint(x, y)?.closest?.('.cell');
    return cell && board.contains(cell) ? cell : null;
  }
  function cellData(cell) {
    return cell ? { r: Number(cell.dataset.row), c: Number(cell.dataset.col), key: cellKey(Number(cell.dataset.row), Number(cell.dataset.col)) } : null;
  }
  function setMark(cell, marked) {
    const data = cellData(cell);
    if (!data || Object.hasOwn(state.placed, data.r)) return;
    if (marked) state.marks.add(data.key); else state.marks.delete(data.key);
    cell.classList.toggle('marked', marked);
    const selected = state.selected === data.key;
    cell.classList.toggle('selected', selected && !marked);
    cell.setAttribute('aria-label', `Row ${data.r+1}, column ${data.c+1}, ${marked ? 'crossed out' : 'empty'}`);
  }
  function chooseCell(data) {
    if (!data) return;
    if (Object.hasOwn(state.placed, data.r)) {
      showToast(isGiven(data.r) ? 'This little pup is already placed.' : 'Double-tap a pup to send it home.');
      return;
    }
    const now = performance.now();
    if (state.selected === data.key && state.lastTap && state.lastTap.key === data.key && now - state.lastTap.at < 520) {
      placeAnimal(data.r, data.c);
      state.lastTap = null;
      return;
    }
    state.selected = data.key;
    renderBoard();
    ZooAudio.play('tap');
    state.lastTap = { key: data.key, at: now };
    showToast(state.marks.has(data.key) ? 'Double-tap to place here.' : 'Tap again quickly to place your animal.', 1150);
  }

  function rulesConflict(row, col) {
    for (const [otherRowText, otherCol] of Object.entries(state.placed)) {
      const otherRow = Number(otherRowText);
      if (otherRow === row) return 'There is already an animal in this row.';
      if (otherCol === col) return 'Two animals cannot share a column.';
      if (state.puzzle.regions[otherRow][otherCol] === state.puzzle.regions[row][col]) return 'There is already an animal in this color.';
      if (Math.abs(otherRow - row) <= 1 && Math.abs(otherCol - col) <= 1) return 'Give your animal a little more space.';
    }
    return '';
  }
  function loseHeart(message, r, c) {
    const breakIndex = Math.max(0, state.hearts - 1);
    state.hearts = Math.max(0, state.hearts - 1);
    renderHearts(breakIndex);
    const cell = board.querySelector(`[data-row="${r}"][data-col="${c}"]`);
    if (cell) { cell.classList.remove('wrong'); void cell.offsetWidth; cell.classList.add('wrong'); }
    ZooAudio.play('error');
    if (navigator.vibrate) navigator.vibrate([20, 30, 30]);
    showToast(message, 2100);
    if (state.hearts === 0) setTimeout(showOutOfHearts, 520);
  }
  function placeAnimal(row, col, assisted = false) {
    if (Object.hasOwn(state.placed, row)) { showToast('One animal per row.'); return; }
    const conflict = rulesConflict(row, col);
    if (conflict) { loseHeart(conflict, row, col); return; }
    if (!assisted && state.puzzle.solution[row] !== col) {
      loseHeart('That square looks tempting. Check the color and spacing clues.', row, col);
      return;
    }
    clearTimeout(toastTimer);
    $('toast').classList.remove('show');
    $('toast').textContent = '';
    state.placed[row] = col;
    if (state.tutorialActive && state.tutorialStep === 0) state.tutorialStep = 1;
    state.marks.delete(cellKey(row, col));
    state.selected = null;
    state.lastTap = null;
    render();
    updateTutorialTip();
    const placedCell = board.querySelector(`[data-row="${row}"][data-col="${col}"]`);
    placedCell?.classList.add('animal-pop');
    if (placedCell) {
      const sparkles = document.createElement('span');
      sparkles.className = 'placement-sparkles';
      sparkles.setAttribute('aria-hidden', 'true');
      for (let index = 0; index < 7; index += 1) {
        const sparkle = document.createElement('i');
        const spread = (index - 3) * 9;
        sparkle.style.setProperty('--dx', `${spread}px`);
        sparkle.style.setProperty('--dy', `${-16 - Math.abs(index - 3) * 2}px`);
        sparkle.style.setProperty('--delay', `${index * 14}ms`);
        sparkles.append(sparkle);
      }
      placedCell.append(sparkles);
      setTimeout(() => sparkles.remove(), 380);
    }
    ZooAudio.play('place');
    if (navigator.vibrate) navigator.vibrate(14);
    if (Object.keys(state.placed).length === state.puzzle.size) {
      setTimeout(showWin, 420);
    } else if (!assisted && (state.isDaily || state.introRoundDone || state.levelIndex !== 0)) {
      showToast('Good placement! Keep following the clues.', 1250);
    }
  }
  function setGestureMark(cell) {
    const data = cellData(cell);
    if (!data || Object.hasOwn(state.placed, data.r)) return;
    setMark(cell, gesture?.erase ? false : true);
  }
  function pointerDown(event) {
    const cell = event.target.closest?.('.cell');
    if (!cell || event.button > 0) return;
    event.preventDefault();
    ZooAudio.unlock();
    try { board.setPointerCapture(event.pointerId); } catch { /* browser without pointer capture */ }
    const data = cellData(cell);
    const erase = state.marks.has(data.key);
    gesture = { pointerId: event.pointerId, start: cell, startX: event.clientX, startY: event.clientY, last: cell, moved: false, longPress: false, erase, visited: new Set([data.key]), timer: 0 };
    gesture.timer = setTimeout(() => {
      if (!gesture || gesture.moved) return;
      gesture.longPress = true;
      setMark(gesture.start, !gesture.erase);
      ZooAudio.play('mark');
      showToast(gesture.erase ? 'Cross removed.' : 'Square crossed out.');
    }, 440);
  }
  function pointerMove(event) {
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    const dx = event.clientX - gesture.startX;
    const dy = event.clientY - gesture.startY;
    if (!gesture.moved && Math.hypot(dx, dy) > 10) {
      gesture.moved = true;
      clearTimeout(gesture.timer);
      setGestureMark(gesture.start);
      ZooAudio.play('mark');
    }
    if (!gesture.moved) return;
    const cell = findCellAt(event.clientX, event.clientY);
    if (cell && cell !== gesture.last) {
      gesture.last = cell;
      const data = cellData(cell);
      if (!gesture.visited.has(data.key)) {
        gesture.visited.add(data.key);
        setGestureMark(cell);
      }
    }
  }
  function pointerUp(event) {
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    clearTimeout(gesture.timer);
    const current = gesture;
    gesture = null;
    try { board.releasePointerCapture(event.pointerId); } catch { /* already released */ }
    if (current.moved || current.longPress) {
      if (state.tutorialActive && state.tutorialStep === 1) {
        state.tutorialStep = 2;
        updateTutorialTip();
        clearTimeout(tutorialTimer);
        tutorialTimer = setTimeout(() => {
          if (!state.tutorialActive || state.tutorialStep !== 2) return;
          state.tutorialActive = false;
          state.tutorialDone = true;
          updateTutorialTip();
          persist();
        }, 1800);
      }
      return;
    }
    chooseCell(cellData(current.start));
  }

  function revealHint() {
    if (state.hints <= 0) { showToast('No clue tokens left.'); return; }
    const row = Array.from({ length: state.puzzle.size }, (_, i) => i).find(r => !Object.hasOwn(state.placed, r));
    if (row === undefined) return;
    state.hints--;
    render();
    const target = board.querySelector(`[data-row="${row}"][data-col="${state.puzzle.solution[row]}"]`);
    target?.classList.add('hint-cell');
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => target?.classList.remove('hint-cell'), 2400);
    ZooAudio.play('hint');
    showToast('A little paw-print clue for you!', 1700);
  }
  function assistPlacement() {
    if (state.helps <= 0) { showToast('No helper tokens left.'); return; }
    const row = Array.from({ length: state.puzzle.size }, (_, i) => i).find(r => !Object.hasOwn(state.placed, r));
    if (row === undefined) return;
    state.helps--;
    render();
    placeAnimal(row, state.puzzle.solution[row], true);
  }
  function showOutOfHearts() {
    openDialog(`<div class="dialog-hero">${animalSvg(state.puzzle.pet)}</div><h2 id="dialogTitle">Take a breath!</h2><p>Your pups need a fresh start. The clues are still here when you are ready.</p><button class="primary-button" id="retryButton">Try again</button><button class="secondary-button" id="levelsButton">Back to levels</button>`);
    $('retryButton').addEventListener('click', () => { closeDialog(); loadPuzzle(state.levelIndex, state.isDaily); });
    $('levelsButton').addEventListener('click', openLevelSelect);
  }
  function showWin() {
    ZooAudio.play('win');
    fireConfetti();
    if (state.isDaily) {
      dailyCompletedKey = dayKey();
      state.dailyCompletedKey = dailyCompletedKey;
      persist();
      openDialog(`<div class="dialog-hero">${animalSvg(state.puzzle.pet)}</div><h1 id="dialogTitle">Daily delight!</h1><div class="win-ribbon">Puzzle complete!</div><p>You found every cozy spot. Come back tomorrow for a new daily challenge.</p><button class="primary-button" id="continueButton">Continue</button>`, 'win-dialog');
      $('continueButton').addEventListener('click', openLevelSelect);
      return;
    }
    if (!state.introRoundDone && state.levelIndex === 0) {
      state.tutorialActive = false;
      state.tutorialDone = true;
      updateTutorialTip();
      persist();
      openDialog(`<div class="dialog-hero">${animalSvg(state.puzzle.pet)}</div><h1 id="dialogTitle" class="visually-hidden">Unbelievable!</h1><div class="win-ribbon">Unbelievable!</div><p id="introWinCopy" class="late-win-copy" hidden>Well done! You learned how to find the perfect space for every animal.</p><button class="primary-button late-win-action" id="startLevelOneButton" hidden>Level 1</button>`, 'win-dialog intro-win-dialog');
      const introCopy = $('introWinCopy');
      const levelOneAction = $('startLevelOneButton');
      dialog.dataset.introWinOpenedAt = String(performance.now());
      introWinStageTimers = [
        setTimeout(() => { introCopy.hidden = false; introCopy.classList.add('stage-visible'); dialog.dataset.introWinCopyAt = String(performance.now()); }, 2200),
        setTimeout(() => { levelOneAction.hidden = false; levelOneAction.classList.add('stage-visible'); dialog.dataset.introWinActionAt = String(performance.now()); }, 2900),
      ];
      $('startLevelOneButton').addEventListener('click', () => {
        state.introRoundDone = true;
        state.tutorialDone = true;
        persist();
        closeDialog();
        loadPuzzle(0);
      });
      return;
    }
    state.introRoundDone = true;
    state.unlocked = Math.max(state.unlocked, state.levelIndex + 1);
    state.tutorialDone = true;
    state.tutorialActive = false;
    const first = !state.firstWin;
    state.firstWin = true;
    persist();
    const completeTitle = first ? 'Unbelievable!' : 'Paw-some work!';
    const text = first ? 'Well done! You learned how to find the perfect space for every animal.' : 'Every pup found a cozy spot. Ready for the next puzzle?';
    openDialog(`<div class="dialog-hero">${animalSvg(state.puzzle.pet)}</div><h1 id="dialogTitle">${completeTitle}</h1><div class="win-ribbon">Level complete!</div><p>${text}</p><button class="primary-button" id="continueButton">${first ? 'Continue' : `Level ${state.levelIndex + 2}`}</button>`, 'win-dialog');
    $('continueButton').addEventListener('click', () => {
      if (first) {
        openDialog(`<h2 id="dialogTitle">Your first win!</h2><div class="medal">1</div><div class="medal-label">Brilliant deduction</div><p>Every animal has its own color, row, column and space.</p><button class="primary-button" id="nextLevelButton">Level ${state.levelIndex + 2}</button>`);
        $('nextLevelButton').addEventListener('click', () => { closeDialog(); loadPuzzle(state.levelIndex + 1); });
      } else {
        closeDialog();
        loadPuzzle(state.levelIndex + 1);
      }
    });
  }
  function fireConfetti() {
    const colors = ['#f4c736','#e98054','#b75483','#5eb7d7','#76b579','#fff7d8'];
    for (let i = 0; i < 32; i++) {
      const bit = document.createElement('i');
      bit.className = 'confetti';
      bit.style.left = `${6 + Math.random() * 88}vw`;
      bit.style.top = `${-12 - Math.random() * 34}px`;
      bit.style.background = colors[i % colors.length];
      bit.style.setProperty('--dx', `${Math.round(Math.random() * 150 - 75)}px`);
      bit.style.setProperty('--rot', `${Math.round(Math.random() * 540 - 270)}deg`);
      bit.style.setProperty('--fall', `${1.1 + Math.random() * 1.2}s`);
      document.body.appendChild(bit);
      setTimeout(() => bit.remove(), 2600);
    }
  }
  function openDialog(markup, kind = '') {
    introWinStageTimers.forEach(clearTimeout);
    introWinStageTimers = [];
    clearTimeout(toastTimer);
    const toast = $('toast');
    toast.classList.remove('show');
    toast.textContent = '';
    document.body.classList.toggle('win-dialog-open', kind === 'win-dialog');
    dialog.innerHTML = markup;
    dialog.className = `dialog ${kind}`.trim();
    overlay.hidden = false;
    $('dialogTitle')?.focus?.();
  }
  function closeDialog() {
    introWinStageTimers.forEach(clearTimeout);
    introWinStageTimers = [];
    overlay.hidden = true;
    document.body.classList.remove('win-dialog-open');
  }
  function openLevelSelect() {
    const tiles = Array.from({ length: 12 }, (_, index) => {
      const available = index <= state.unlocked;
      const complete = index < state.unlocked;
      return `<button class="level-tile ${available ? 'open' : ''} ${complete ? 'complete' : ''}" data-level="${index}" ${available ? '' : 'disabled'}>${complete ? '✓' : index + 1}</button>`;
    }).join('');
    openDialog(`<h2 id="dialogTitle">Choose a puzzle</h2><p>Pick up where your animal friends left off.</p><button class="primary-button" id="dailyButton">${dailyCompletedKey === dayKey() ? '✓ Daily puzzle complete' : '✦ Play today’s puzzle'}</button><div class="level-grid">${tiles}</div><button class="secondary-button" id="closeMenuButton">Keep playing</button>`);
    dialog.querySelectorAll('[data-level]').forEach(button => button.addEventListener('click', () => {
      const index = Number(button.dataset.level);
      closeDialog();
      loadPuzzle(index);
    }));
    $('dailyButton').addEventListener('click', () => { closeDialog(); loadPuzzle(state.levelIndex, true); });
    $('closeMenuButton').addEventListener('click', closeDialog);
  }
  function openRules() {
    $('ruleCard').hidden = !($('ruleCard').hidden);
    if (!$('ruleCard').hidden) ZooAudio.play('tap');
  }
  function openSettings() {
    const prefs = ZooAudio.prefs;
    openDialog(`<h2 id="dialogTitle">Settings</h2><p>Settle into your own puzzle mood.</p><div class="settings-row"><span>Gentle music</span><button class="toggle ${prefs.music ? 'on' : ''}" id="musicToggle" aria-label="Toggle music"></button></div><div class="settings-row"><span>Sound effects</span><button class="toggle ${prefs.sfx ? 'on' : ''}" id="sfxToggle" aria-label="Toggle sound effects"></button></div><button class="secondary-button" id="closeSettings">Done</button>`);
    $('musicToggle').addEventListener('click', () => { ZooAudio.set('music', !ZooAudio.prefs.music); openSettings(); });
    $('sfxToggle').addEventListener('click', () => { ZooAudio.set('sfx', !ZooAudio.prefs.sfx); openSettings(); });
    $('closeSettings').addEventListener('click', closeDialog);
  }

  board.addEventListener('pointerdown', pointerDown);
  board.addEventListener('pointermove', pointerMove);
  board.addEventListener('pointerup', pointerUp);
  board.addEventListener('pointercancel', pointerUp);
  board.addEventListener('click', event => {
    if (event.detail !== 0) return;
    const cell = event.target.closest?.('.cell');
    const data = cellData(cell);
    if (data) chooseCell(data);
  });
  board.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const cell = event.target.closest?.('.cell');
    const data = cellData(cell);
    if (data) { event.preventDefault(); placeAnimal(data.r, data.c); }
  });
  $('backButton').addEventListener('click', openLevelSelect);
  $('rulesButton').addEventListener('click', openRules);
  $('settingsButton').addEventListener('click', openSettings);
  $('hintButton').addEventListener('click', () => { ZooAudio.unlock(); revealHint(); });
  $('helpButton').addEventListener('click', () => { ZooAudio.unlock(); assistPlacement(); });
  overlay.addEventListener('click', event => { if (event.target === overlay) closeDialog(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && !overlay.hidden) closeDialog(); });
  document.addEventListener('pointerdown', () => ZooAudio.unlock(), { once: true, passive: true });

  loadPuzzle(state.levelIndex);
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();

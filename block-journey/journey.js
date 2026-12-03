const SIZE = 8;
const HEART_MARKUP = '<svg viewBox="0 0 20 18" aria-hidden="true"><path d="M10 17 1 8 0 5 2 1 6 0 10 4 14 0 18 1 20 5 19 8Z" fill="#cf3949"/><path d="M10 14 3 8 2 5 4 2 7 2 10 5 13 2 16 2 18 5 17 8Z" fill="#ff6b70"/><path d="M4 4 6 3 8 5 6 7 4 6Z" fill="#ffaaa0"/></svg>';
const LEAF_MARKUP = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1 4 7 5 15 10 19 15 15 16 7Z" fill="#07842e" stroke="#075b2b" stroke-width="1.5"/><path d="M10 3.5 6 8 7 14 10 17Z" fill="#29cb43"/><path d="M10 3.5 14 8 13 14 10 17Z" fill="#0c9c34"/><path d="M10 3.5 8.5 7 10 8 12 7Z" fill="#72e967"/></svg>';
const COLORS = {
  red: '#f05e67',
  blue: '#4488ee',
  yellow: '#ffbd16'
};

function makeShape(name, cells) {
  return { name: name, cells: cells };
}

const SOURCE_OPENING = [
  { shape: makeShape('L block', [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]]), color: 'red', heart: [0, 0] },
  { shape: makeShape('diagonal pair', [[0, 0], [1, 1]]), color: 'yellow', heart: null },
  { shape: makeShape('three block line', [[0, 0], [0, 1], [0, 2]]), color: 'blue', heart: null }
];

const SOURCE_LEVEL_THREE = {
  goals: [{ type: 'heart', remaining: 28 }, { type: 'leaf', remaining: 27 }],
  collectibles: [
    { row: 3, col: 1, type: 'heart' },
    { row: 3, col: 6, type: 'heart' },
    { row: 7, col: 2, type: 'leaf' },
    { row: 7, col: 5, type: 'leaf' }
  ],
  pieces: [
    { shape: makeShape('vertical pair', [[0, 0], [1, 0]]), color: 'red' },
    { shape: makeShape('two by three block', [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1]]), color: 'blue' },
    {
      shape: makeShape('four block line', [[0, 0], [0, 1], [0, 2], [0, 3]]),
      color: 'blue',
      collectible: { cell: [0, 0], type: 'heart' }
    }
  ]
};

const SOURCE_LEVEL_THREE_SECOND_HAND = [
  { shape: makeShape('diagonal pair', [[0, 0], [1, 1]]), color: 'yellow' },
  {
    shape: makeShape('L block', [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]]),
    color: 'blue',
    collectible: { cell: [0, 0], type: 'leaf' }
  },
  { shape: makeShape('vertical four', [[0, 0], [1, 0], [2, 0], [3, 0]]), color: 'red' }
];

const SHAPES = [
  makeShape('single', [[0, 0]]),
  makeShape('two block line', [[0, 0], [0, 1]]),
  makeShape('three block line', [[0, 0], [0, 1], [0, 2]]),
  makeShape('vertical three', [[0, 0], [1, 0], [2, 0]]),
  makeShape('square', [[0, 0], [0, 1], [1, 0], [1, 1]]),
  makeShape('L block', [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]]),
  makeShape('diagonal pair', [[0, 0], [1, 1]]),
  makeShape('zigzag', [[0, 0], [0, 1], [1, 1], [1, 2]]),
  makeShape('T block', [[0, 1], [1, 0], [1, 1], [1, 2]])
];

function sameCell(a, b) {
  return Boolean(a && b && a[0] === b[0] && a[1] === b[1]);
}

function pieceCollectible(piece, row, col) {
  if (piece.collectible && piece.collectible.type && sameCell(piece.collectible.cell, [row, col])) return piece.collectible.type;
  return sameCell(piece.heart, [row, col]) ? 'heart' : null;
}

function collectibleType(value) {
  return value && (value.collectible || (value.heart ? 'heart' : null));
}

function collectibleMarkup(type) {
  return type === 'leaf' ? LEAF_MARKUP : HEART_MARKUP;
}

export class JourneyMode {
  constructor(options) {
    this.options = options;
    this.audio = options.audio;
    this.hub = document.getElementById('journeyHub');
    this.home = document.getElementById('homeScreen');
    this.screen = document.getElementById('journeyPlayScreen');
    this.boardElement = document.getElementById('journeyBoard');
    this.trayElement = document.getElementById('journeyPieceTray');
    this.targetElement = document.getElementById('journeyGoals');
    this.result = document.getElementById('journeyResultShade');
    this.resultTitle = document.getElementById('journeyResultTitle');
    this.resultCopy = document.getElementById('journeyResultCopy');
    this.resultReward = document.getElementById('journeyResultReward');
    this.resultCard = document.getElementById('journeyResultCard');
    this.winIntro = document.getElementById('journeyWinIntro');
    this.winConfetti = document.getElementById('journeyWinConfetti');
    this.winLevelFlash = document.getElementById('journeyWinLevelFlash');
    this.winRewardMark = document.getElementById('journeyWinRewardMark');
    this.resultTimers = [];
    this.selectedSlot = null;
    this.drag = null;
    this.suppressPieceClick = false;
    this.locked = false;
    this.level = 1;
    this.levelThreeHandIndex = 0;
    this.remaining = 35;
    this.goals = [{ type: 'heart', remaining: 35 }];
    this.board = [];
    this.pieces = [];
    this.clearing = new Set();
    this.buildBoardCells();

    document.getElementById('journeyLevelButton').addEventListener('click', () => this.startLevel());
    document.getElementById('journeyHubBack').addEventListener('click', () => this.closeHub());
    document.getElementById('journeyExitButton').addEventListener('click', () => this.returnToHub());
    document.getElementById('journeyGameSettings').addEventListener('click', options.onSettings);
    document.getElementById('journeyClaimButton').addEventListener('click', () => this.continueAfterWin());
    document.getElementById('journeyRetryButton').addEventListener('click', () => this.startLevel());
    document.getElementById('journeyLeaveResult').addEventListener('click', () => this.returnToHub());
    this.boardElement.addEventListener('click', (event) => this.onBoardClick(event));
    this.trayElement.addEventListener('pointerdown', (event) => this.onPiecePointerDown(event));
    window.addEventListener('pointermove', (event) => this.onPointerMove(event), { passive: false });
    window.addEventListener('pointerup', (event) => this.onPointerUp(event), { passive: false });
    window.addEventListener('pointercancel', () => this.cancelDrag(), { passive: true });
  }

  buildBoardCells() {
    this.boardElement.replaceChildren();
    for (let row = 0; row < SIZE; row += 1) {
      for (let col = 0; col < SIZE; col += 1) {
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'journey-cell';
        cell.dataset.row = String(row);
        cell.dataset.col = String(col);
        cell.setAttribute('aria-label', 'Row ' + (row + 1) + ', column ' + (col + 1));
        this.boardElement.appendChild(cell);
      }
    }
  }

  openHub() {
    this.audio.playTap();
    this.screen.hidden = true;
    this.hub.hidden = false;
    this.home.classList.add('is-hidden');
  }

  closeHub() {
    this.audio.playTap();
    this.hub.hidden = true;
    this.home.classList.remove('is-hidden');
  }

  returnToHub() {
    this.cancelResultSequence();
    this.result.hidden = true;
    this.screen.hidden = true;
    this.openHub();
  }

  startLevel() {
    this.cancelResultSequence();
    this.audio.unlock();
    this.audio.playTap();
    this.hub.hidden = true;
    this.home.classList.add('is-hidden');
    this.screen.hidden = false;
    const progress = this.options.getProgress();
    this.level = Math.max(1, Math.floor(progress.level || 0) + 1);
    this.levelThreeHandIndex = 0;
    this.screen.classList.toggle('journey-level-three', this.level === 3);
    this.goals = this.level === 3
      ? SOURCE_LEVEL_THREE.goals.map((goal) => ({ ...goal }))
      : [{ type: 'heart', remaining: 35 }];
    this.remaining = this.goals[0].remaining;
    this.board = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
    if (this.level === 2) {
      // The four tan heart cells and the tray pieces are read from the
      // source's stable Level 2 opening at 64.0 s. The board and tray are 8×8.
      [[0, 2], [0, 5], [5, 3], [5, 4]].forEach(([row, col]) => {
        this.board[row][col] = { color: null, heart: true };
      });
      this.pieces = SOURCE_OPENING.map((piece) => ({
        shape: piece.shape,
        color: piece.color,
        heart: piece.heart
      }));
    } else if (this.level === 3) {
      // The 105 s source frame shows two heart goals, two leaf goals, and the
      // four fixed markers on this 8×8 opening board.
      SOURCE_LEVEL_THREE.collectibles.forEach(({ row, col, type }) => {
        this.board[row][col] = { color: null, collectible: type, heart: type === 'heart' };
      });
      this.pieces = SOURCE_LEVEL_THREE.pieces.map((piece) => ({ ...piece }));
    } else {
      // Level 1 and later layouts are generated approximations: no source
      // footage exposes their complete board seeds or piece order.
      this.pieces = this.makePieces();
    }
    this.selectedSlot = null;
    this.drag = null;
    this.locked = false;
    this.clearing.clear();
    this.result.classList.remove('journey-loss', 'journey-win-pending', 'journey-win-intro-stage', 'journey-win-flash-stage', 'journey-win-complete-stage');
    this.resultCard.hidden = true;
    this.winIntro.hidden = true;
    this.winLevelFlash.hidden = true;
    this.winRewardMark.hidden = true;
    this.winConfetti.replaceChildren();
    this.result.hidden = true;
    this.updateTarget();
    this.render();
  }

  updateTarget() {
    this.targetElement.replaceChildren();
    this.goals.forEach((goal, index) => {
      const item = document.createElement('span');
      item.className = 'journey-goal-item';
      item.dataset.goalType = goal.type;
      const icon = document.createElement('span');
      icon.className = 'journey-goal-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.innerHTML = collectibleMarkup(goal.type);
      const count = document.createElement('strong');
      if (index === 0) count.id = 'journeyTargetCount';
      count.classList.toggle('is-complete', goal.remaining === 0);
      count.textContent = goal.remaining === 0 ? '✓' : String(goal.remaining);
      item.append(icon, count);
      this.targetElement.appendChild(item);
    });
    this.remaining = this.goals[0] ? this.goals[0].remaining : 0;
    this.targetElement.setAttribute('aria-label', this.goals.map((goal) => goal.remaining + ' ' + (goal.type === 'leaf' ? 'leaves' : 'hearts')).join(', ') + ' left to collect');
  }

  render() {
    this.renderBoard();
    this.renderPieces();
  }

  renderBoard() {
    const cells = this.boardElement.children;
    for (let index = 0; index < cells.length; index += 1) {
      const cell = cells[index];
      const row = Number(cell.dataset.row);
      const col = Number(cell.dataset.col);
      const value = this.board[row][col];
      cell.replaceChildren();
      cell.classList.toggle('is-clearing', this.clearing.has(row + ',' + col));
      cell.classList.toggle('is-preview', this.isPreview(row, col));
      cell.disabled = this.locked;
      if (value) {
        const block = document.createElement('span');
        const type = collectibleType(value);
        block.className = type ? 'journey-collectible-block journey-' + type + '-block' : 'journey-block journey-block-' + value.color;
        if (type) block.innerHTML = collectibleMarkup(type);
        cell.appendChild(block);
      }
    }
  }

  isPreview(row, col) {
    if (!this.drag || !this.drag.hover) return false;
    const piece = this.pieces[this.drag.slot];
    if (!piece) return false;
    return piece.shape.cells.some(([pieceRow, pieceCol]) =>
      this.drag.hover.row + pieceRow === row && this.drag.hover.col + pieceCol === col
    );
  }

  renderPieces() {
    this.trayElement.replaceChildren();
    this.pieces.forEach((piece, slot) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'journey-piece-slot';
      button.dataset.slot = String(slot);
      button.disabled = !piece || this.locked;
      button.classList.toggle('selected', this.selectedSlot === slot);
      if (!piece) {
        button.setAttribute('aria-label', 'Block ' + (slot + 1) + ' placed');
        this.trayElement.appendChild(button);
        return;
      }
      const rows = Math.max(...piece.shape.cells.map((cell) => cell[0])) + 1;
      const cols = Math.max(...piece.shape.cells.map((cell) => cell[1])) + 1;
      const shape = document.createElement('span');
      shape.className = 'journey-piece-shape';
      shape.style.gridTemplateColumns = 'repeat(' + cols + ', var(--piece-size))';
      shape.style.gridTemplateRows = 'repeat(' + rows + ', var(--piece-size))';
      piece.shape.cells.forEach(([row, col]) => {
        const block = document.createElement('span');
        const type = pieceCollectible(piece, row, col);
        block.className = type ? 'journey-piece-cell journey-piece-' + type : 'journey-piece-cell journey-block-' + piece.color;
        block.style.gridRow = String(row + 1);
        block.style.gridColumn = String(col + 1);
        if (type) {
          block.innerHTML = collectibleMarkup(type);
        }
        shape.appendChild(block);
      });
      button.appendChild(shape);
      const hasCollectible = piece.heart || piece.collectible;
      button.setAttribute('aria-label', 'Block ' + (slot + 1) + ': ' + piece.shape.name + (hasCollectible ? ', marked block' : ''));
      button.addEventListener('click', () => {
        if (this.suppressPieceClick) {
          this.suppressPieceClick = false;
          return;
        }
        if (this.drag && this.drag.moved) return;
        this.selectedSlot = this.selectedSlot === slot ? null : slot;
        this.renderPieces();
      });
      this.trayElement.appendChild(button);
    });
  }

  onPiecePointerDown(event) {
    const slotElement = event.target.closest('.journey-piece-slot');
    if (!slotElement || slotElement.disabled || this.locked || event.button !== 0) return;
    const slot = Number(slotElement.dataset.slot);
    const piece = this.pieces[slot];
    if (!piece) return;
    event.preventDefault();
    const targetCell = event.target.closest('.journey-piece-cell');
    const offsetRow = targetCell ? Number(targetCell.style.gridRow) - 1 : 0;
    const offsetCol = targetCell ? Number(targetCell.style.gridColumn) - 1 : 0;
    this.selectedSlot = slot;
    this.drag = {
      slot: slot,
      pointerId: event.pointerId,
      pointerType: event.pointerType,
      startX: event.clientX,
      startY: event.clientY,
      offsetRow: offsetRow,
      offsetCol: offsetCol,
      moved: false,
      hover: null
    };
    slotElement.setPointerCapture(event.pointerId);
  }

  onPointerMove(event) {
    if (!this.drag || (event.pointerId !== undefined && event.pointerId !== this.drag.pointerId)) return;
    const drag = this.drag;
    if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 7) drag.moved = true;
    if (!drag.moved) return;
    event.preventDefault();
    const rect = this.boardElement.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX >= rect.right || event.clientY < rect.top || event.clientY >= rect.bottom) {
      drag.hover = null;
    } else {
      const row = Math.floor((event.clientY - rect.top) / (rect.height / SIZE)) - drag.offsetRow;
      const col = Math.floor((event.clientX - rect.left) / (rect.width / SIZE)) - drag.offsetCol;
      drag.hover = this.canPlace(this.pieces[drag.slot], row, col) ? { row: row, col: col } : null;
    }
    this.renderBoard();
  }

  onPointerUp(event) {
    if (!this.drag || (event.pointerId !== undefined && event.pointerId !== this.drag.pointerId)) return;
    const drag = this.drag;
    this.drag = null;
    if (drag.moved && drag.hover) {
      this.suppressPieceClick = true;
      window.setTimeout(() => { this.suppressPieceClick = false; }, 0);
      this.place(drag.slot, drag.hover.row, drag.hover.col);
    } else {
      this.render();
    }
  }

  cancelDrag() {
    this.drag = null;
    this.render();
  }

  onBoardClick(event) {
    if (this.selectedSlot === null || this.locked) return;
    const cell = event.target.closest('.journey-cell');
    if (!cell) return;
    const piece = this.pieces[this.selectedSlot];
    const row = Number(cell.dataset.row) - Math.floor((this.getShapeRows(piece.shape) - 1) / 2);
    const col = Number(cell.dataset.col) - Math.floor((this.getShapeCols(piece.shape) - 1) / 2);
    this.place(this.selectedSlot, row, col);
  }

  getShapeRows(shape) { return Math.max(...shape.cells.map((cell) => cell[0])) + 1; }
  getShapeCols(shape) { return Math.max(...shape.cells.map((cell) => cell[1])) + 1; }

  canPlace(piece, row, col) {
    if (!piece) return false;
    return piece.shape.cells.every(([pieceRow, pieceCol]) => {
      const targetRow = row + pieceRow;
      const targetCol = col + pieceCol;
      return targetRow >= 0 && targetRow < SIZE && targetCol >= 0 && targetCol < SIZE && !this.board[targetRow][targetCol];
    });
  }

  place(slot, row, col) {
    if (this.locked) return;
    const piece = this.pieces[slot];
    if (!this.canPlace(piece, row, col)) return;
    piece.shape.cells.forEach(([pieceRow, pieceCol]) => {
      const type = pieceCollectible(piece, pieceRow, pieceCol);
      this.board[row + pieceRow][col + pieceCol] = { color: piece.color, collectible: type, heart: type === 'heart' };
    });
    this.pieces[slot] = null;
    this.selectedSlot = null;
    this.audio.playPlace();
    const full = this.findFullLines();
    if (full.cells.size) {
      this.locked = true;
      this.clearing = full.cells;
      this.audio.playClear(full.rows.length + full.cols.length, 1);
      this.render();
      window.setTimeout(() => this.finishClear(full), 520);
    } else {
      this.afterMove();
    }
    this.render();
  }

  findFullLines() {
    const rows = [];
    const cols = [];
    for (let row = 0; row < SIZE; row += 1) if (this.board[row].every(Boolean)) rows.push(row);
    for (let col = 0; col < SIZE; col += 1) if (this.board.every((row) => row[col])) cols.push(col);
    const cells = new Set();
    rows.forEach((row) => { for (let col = 0; col < SIZE; col += 1) cells.add(row + ',' + col); });
    cols.forEach((col) => { for (let row = 0; row < SIZE; row += 1) cells.add(row + ',' + col); });
    return { rows: rows, cols: cols, cells: cells };
  }

  finishClear(full) {
    const collected = Array.from(full.cells).flatMap((key) => {
      const [row, col] = key.split(',').map(Number);
      const type = collectibleType(this.board[row][col]);
      return type ? [{ key, type }] : [];
    });
    full.cells.forEach((key) => {
      const [row, col] = key.split(',').map(Number);
      this.board[row][col] = null;
    });
    this.clearing.clear();
    const settle = () => {
      this.goals.forEach((goal) => {
        const count = collected.filter((item) => item.type === goal.type).length;
        goal.remaining = Math.max(0, goal.remaining - count);
      });
      this.updateTarget();
      this.locked = false;
      if (this.goals.every((goal) => goal.remaining === 0)) {
        this.render();
        this.showWin();
        return;
      }
      this.afterMove();
    };
    if (collected.length) {
      this.spawnCollectibleFlights(collected);
      const completesAllGoals = this.goals.every((goal) => goal.remaining <= collected.filter((item) => item.type === goal.type).length);
      if (completesAllGoals) {
        this.scheduleResultSequence(() => {
          this.result.classList.add('journey-win-pending');
          this.result.hidden = false;
        }, 1420);
      }
      window.setTimeout(settle, 1520 + Math.min(collected.length, 8) * 24);
    } else {
      settle();
    }
  }

  spawnCollectibleFlights(items) {
    const boardRect = this.boardElement.getBoundingClientRect();
    const cellSize = boardRect.width / SIZE;
    items.slice(0, 8).forEach(({ key, type }, index) => {
      const [row, col] = key.split(',').map(Number);
      const icon = this.targetElement.querySelector('[data-goal-type="' + type + '"] .journey-goal-icon');
      if (!icon) return;
      const goalRect = icon.getBoundingClientRect();
      const flyer = document.createElement('span');
      flyer.className = 'journey-heart-flyer';
      flyer.innerHTML = collectibleMarkup(type);
      flyer.style.left = (boardRect.left + (col + .5) * cellSize - 22) + 'px';
      flyer.style.top = (boardRect.top + (row + .5) * cellSize - 22) + 'px';
      document.body.appendChild(flyer);
      window.setTimeout(() => {
        flyer.style.left = (goalRect.left + goalRect.width / 2 - 22) + 'px';
        flyer.style.top = (goalRect.top + goalRect.height / 2 - 22) + 'px';
        flyer.classList.add('flying');
      }, 20 + index * 24);
      window.setTimeout(() => flyer.remove(), 1120 + index * 24);
    });
  }

  afterMove() {
    if (this.pieces.every((piece) => !piece)) {
      if (this.level === 3 && this.levelThreeHandIndex === 0) {
        this.levelThreeHandIndex = 1;
        this.pieces = SOURCE_LEVEL_THREE_SECOND_HAND.map((piece) => ({ ...piece }));
      } else {
        this.pieces = this.makePieces();
      }
    }
    this.locked = false;
    if (!this.hasMove()) {
      this.showLoss();
      return;
    }
    this.render();
  }

  makePieces() {
    return Array.from({ length: 3 }, (_, index) => {
      const selected = SHAPES[Math.floor(Math.random() * SHAPES.length)];
      const color = ['red', 'blue', 'yellow'][Math.floor(Math.random() * 3)];
      const heart = index === 0 && Math.random() < .7
        ? selected.cells[Math.floor(Math.random() * selected.cells.length)]
        : null;
      return { shape: selected, color: color, heart: heart };
    });
  }

  hasMove() {
    return this.pieces.some((piece) => {
      if (!piece) return false;
      for (let row = 0; row < SIZE; row += 1) {
        for (let col = 0; col < SIZE; col += 1) if (this.canPlace(piece, row, col)) return true;
      }
      return false;
    });
  }

  showWin() {
    this.cancelResultSequence();
    this.locked = true;
    this.result.classList.remove('journey-loss', 'journey-win-intro-stage', 'journey-win-flash-stage', 'journey-win-complete-stage');
    this.result.classList.add('journey-win-pending');
    this.resultTitle.textContent = 'Level ' + this.level;
    this.resultCopy.textContent = 'Completed!';
    this.resultReward.textContent = 'Collection';
    const nextButton = document.getElementById('journeyClaimButton');
    nextButton.hidden = true;
    nextButton.innerHTML = '<span class="journey-next-play" aria-hidden="true"></span><span>Next</span>';
    nextButton.classList.remove('is-ready');
    document.getElementById('journeyRetryButton').hidden = true;
    document.getElementById('journeyLeaveResult').hidden = true;
    this.resultCard.hidden = true;
    this.winIntro.hidden = true;
    this.winLevelFlash.hidden = true;
    this.winRewardMark.hidden = true;
    this.winConfetti.replaceChildren();
    const boardRect = this.boardElement.getBoundingClientRect();
    const screenRect = this.screen.getBoundingClientRect();
    const boardTop = boardRect.top - screenRect.top;
    this.result.style.setProperty('--journey-win-diamond-y', (boardTop + boardRect.height * .37) + 'px');
    this.result.style.setProperty('--journey-win-message-y', (boardTop + boardRect.height * .64) + 'px');
    this.result.style.setProperty('--journey-win-flash-y', (boardTop + boardRect.height * .04) + 'px');
    this.result.style.setProperty('--journey-win-complete-y', (boardTop + boardRect.height * .015) + 'px');
    this.result.style.setProperty('--journey-win-reward-y', (boardTop + boardRect.height * .58) + 'px');
    this.result.style.setProperty('--journey-win-next-y', (boardTop + boardRect.height + 21) + 'px');
    this.result.hidden = false;
    this.options.saveProgress({ level: this.level, coins: 0 });
    this.scheduleResultSequence(() => {
      this.result.classList.remove('journey-win-pending');
      this.result.classList.add('journey-win-intro-stage');
      this.result.hidden = false;
      this.winIntro.hidden = false;
      this.winIntro.classList.remove('is-entering');
      requestAnimationFrame(() => this.winIntro.classList.add('is-entering'));
    }, 250);
    this.scheduleResultSequence(() => {
      this.winIntro.hidden = true;
      this.result.classList.remove('journey-win-intro-stage');
      this.result.classList.add('journey-win-flash-stage');
      this.winLevelFlash.hidden = false;
      this.startWinConfetti();
    }, 2300);
    this.scheduleResultSequence(() => {
      this.winLevelFlash.hidden = true;
      this.result.classList.remove('journey-win-flash-stage');
      this.result.classList.add('journey-win-complete-stage');
      this.resultCard.hidden = false;
    }, 2650);
    this.scheduleResultSequence(() => {
      nextButton.hidden = false;
      this.winRewardMark.hidden = false;
      requestAnimationFrame(() => nextButton.classList.add('is-ready'));
    }, 5000);
  }

  showLoss() {
    this.cancelResultSequence();
    this.result.classList.remove('journey-win-pending', 'journey-win-intro-stage', 'journey-win-flash-stage', 'journey-win-complete-stage');
    this.locked = true;
    this.result.classList.add('journey-loss');
    this.resultTitle.textContent = 'No Space Left';
    this.resultCopy.textContent = 'Try again';
    this.resultReward.textContent = '';
    document.getElementById('journeyClaimButton').hidden = true;
    document.getElementById('journeyRetryButton').hidden = false;
    document.getElementById('journeyLeaveResult').hidden = false;
    this.winIntro.hidden = true;
    this.winLevelFlash.hidden = true;
    this.winRewardMark.hidden = true;
    this.resultCard.hidden = false;
    this.result.hidden = false;
  }

  continueAfterWin() {
    this.result.hidden = true;
    this.startLevel();
  }

  scheduleResultSequence(callback, delay) {
    const timer = window.setTimeout(() => {
      this.resultTimers = this.resultTimers.filter((item) => item !== timer);
      callback();
    }, delay);
    this.resultTimers.push(timer);
  }

  cancelResultSequence() {
    this.resultTimers.forEach((timer) => window.clearTimeout(timer));
    this.resultTimers = [];
  }

  startWinConfetti() {
    this.winConfetti.replaceChildren();
    const colors = ['#25d0cf', '#ffd230', '#f46b67', '#46d463', '#bf73f4', '#438fff'];
    for (let index = 0; index < 48; index += 1) {
      const piece = document.createElement('span');
      const ribbon = index === 23;
      piece.className = ribbon ? 'journey-confetti-piece is-ribbon' : 'journey-confetti-piece';
      piece.style.left = ((index * 47 + 11) % 100) + '%';
      piece.style.setProperty('--confetti-color', colors[index % colors.length]);
      piece.style.setProperty('--confetti-drift', (((index * 29) % 141) - 70) + 'px');
      piece.style.setProperty('--confetti-spin', ((index * 97) % 780 + 360) + 'deg');
      piece.style.setProperty('--confetti-duration', (4.2 + ((index * 13) % 15) / 10) + 's');
      piece.style.setProperty('--confetti-delay', (-((index * 7) % 6) / 10) + 's');
      this.winConfetti.appendChild(piece);
    }
  }
}

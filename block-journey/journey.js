const TILE_SETS = [
  ['apple', 'orange', 'banana', 'flower'],
  ['banana', 'flower', 'leaf'],
  ['apple', 'orange', 'leaf', 'acorn'],
  ['apple', 'mushroom', 'banana', 'flower', 'shell', 'gem']
];

const TILE_LABELS = {
  apple: 'apple', orange: 'orange', banana: 'banana', flower: 'flower',
  leaf: 'leaf', acorn: 'acorn', mushroom: 'mushroom', shell: 'shell', gem: 'gem'
};

function makeTileIcon(kind, className) {
  const icon = document.createElement('img');
  icon.className = className;
  icon.src = 'assets/journey/' + kind + '.svg';
  icon.alt = TILE_LABELS[kind] || '';
  icon.draggable = false;
  return icon;
}

function rect(rows, columns, omit) {
  const skip = new Set((omit || []).map(([x, y]) => x + ',' + y));
  const result = [];
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < columns; x += 1) {
      if (!skip.has(x + ',' + y)) result.push([x, y]);
    }
  }
  return result;
}

function levelBoardLayout(levelIndex, boardIndex) {
  if (levelIndex === 0) {
    return boardIndex === 0
      ? { columns: 4, rows: 4, cells: rect(4, 4), tileCount: 16, caseSpecs: [] }
      : { columns: 5, rows: 5, cells: [...rect(4, 2).map(([x, y]) => [x, y]), ...rect(4, 2).map(([x, y]) => [x + 3, y]), ...Array.from({ length: 5 }, (_, x) => [x, 4])], tileCount: 20, caseSpecs: [] };
  }
  if (levelIndex === 1) {
    return boardIndex === 0
      ? { columns: 5, rows: 4, cells: [[0, 0], [2, 0], [4, 0], [0, 1], [2, 1], [4, 1], [0, 2], [2, 2], [4, 2], [0, 3], [1, 3], [2, 3], [3, 3], [4, 3]], tileCount: 15, caseSpecs: [] }
      : { columns: 6, rows: 4, cells: [...rect(3, 3).map(([x, y]) => [x, y]), ...rect(3, 3).map(([x, y]) => [x + 3, y]), ...Array.from({ length: 6 }, (_, x) => [x, 3])], tileCount: 21, caseSpecs: [] };
  }
  if (levelIndex === 2) {
    return boardIndex === 0
      ? { columns: 4, rows: 4, cells: rect(4, 3, [[0, 0]]), tileCount: 11, caseSpecs: [{ x: 0, y: 0, count: 5 }] }
      : { columns: 6, rows: 6, cells: rect(3, 4).map(([x, y]) => [x + 1, y + 1]), tileCount: 12, caseSpecs: [{ x: 1, y: 0, count: 4 }, { x: 4, y: 0, count: 4 }] };
  }
  if (boardIndex === 0) {
    return { columns: 5, rows: 5, cells: rect(5, 5, [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]]), tileCount: 20, caseSpecs: [4, 5, 3, 4].map((count, x) => ({ x, y: 0, count })) };
  }
  return { columns: 5, rows: 5, cells: rect(5, 5, [[0, 2], [1, 2], [2, 2], [3, 2], [4, 4]]), tileCount: 20, caseSpecs: [4, 5, 3, 4].map((count, x) => ({ x, y: 2, count })) };
}

function distributeKinds(kinds, count, offset) {
  const result = [];
  const perKind = Math.floor(count / kinds.length);
  const extra = count % kinds.length;
  kinds.forEach((kind, kindIndex) => {
    const amount = perKind + (kindIndex < extra ? 1 : 0);
    for (let index = 0; index < amount; index += 1) result.push(kind);
  });
  // A fixed rotation keeps the reconstructed boards repeatable for review.
  const shift = result.length ? (offset * 5) % result.length : 0;
  return result.slice(shift).concat(result.slice(0, shift));
}

function buildBoard(levelIndex, boardIndex) {
  const layout = levelBoardLayout(Math.min(levelIndex, 3), boardIndex);
  const dropsTotal = layout.caseSpecs.reduce((sum, item) => sum + item.count, 0);
  const total = layout.tileCount + dropsTotal;
  const kinds = TILE_SETS[Math.min(levelIndex, 3)];
  const allTiles = distributeKinds(kinds, total, levelIndex * 2 + boardIndex);
  const baseTiles = allTiles.slice(0, layout.tileCount);
  const dropTiles = allTiles.slice(layout.tileCount);
  let dropOffset = 0;
  const cases = layout.caseSpecs.map((spec) => {
    const drops = dropTiles.slice(dropOffset, dropOffset + spec.count);
    dropOffset += spec.count;
    return { x: spec.x, y: spec.y, drops: drops, remaining: drops.length };
  });

  // Early boards show covered tiles stacked above lit tiles, matching the
  // observed gray/available treatment while preserving the level's tile total.
  const shouldStack = levelIndex > 0;
  const cellCount = layout.caseSpecs.length || !shouldStack
    ? Math.min(layout.cells.length, baseTiles.length)
    : Math.min(layout.cells.length, Math.max(1, Math.floor(baseTiles.length * .78)));
  const coords = cellCount === layout.cells.length
    ? layout.cells
    : Array.from({ length: cellCount }, (_, index) => layout.cells[Math.floor(index * layout.cells.length / cellCount)]);
  const cells = coords.map(([x, y]) => ({ x: x, y: y, stack: [] }));
  baseTiles.forEach((kind, index) => {
    const targetIndex = index < cells.length ? index : ((index - cells.length) % cells.length);
    const cell = cells[targetIndex] || cells[cells.length - 1];
    cell.stack.push(kind);
  });
  if (levelIndex === 0 && boardIndex === 0) {
    const center = cells.find((cell) => cell.x === 1 && cell.y === 1);
    const orangeCell = cells.find((cell) => cell.stack[0] === 'orange');
    if (center && orangeCell && center !== orangeCell) [center.stack[0], orangeCell.stack[0]] = [orangeCell.stack[0], center.stack[0]];
    if (center) center.coveredBy = [[1, 0], [0, 1], [2, 1], [1, 2]];
  }
  return { columns: layout.columns, rows: layout.rows, cells: cells, cases: cases };
}

export class JourneyMode {
  constructor(options) {
    this.hub = document.getElementById('journeyHub');
    this.app = document.querySelector('.app-shell');
    this.screen = document.getElementById('journeyPlayScreen');
    this.boardElement = document.getElementById('journeyBoard');
    this.trayElement = document.getElementById('journeyTray');
    this.progressElement = document.getElementById('boardProgress');
    this.levelElement = document.getElementById('journeyGameLevel');
    this.hintElement = document.getElementById('lastClickHint');
    this.undoButton = document.getElementById('journeyUndoButton');
    this.resultElement = document.getElementById('journeyResultShade');
    this.resultTitle = document.getElementById('journeyResultTitle');
    this.resultCopy = document.getElementById('journeyResultCopy');
    this.resultReward = document.getElementById('journeyResultReward');
    this.retryButton = document.getElementById('journeyRetryButton');
    this.claimButton = document.getElementById('journeyClaimButton');
    this.options = options;
    this.level = 0;
    this.coins = 0;
    this.boardIndex = 0;
    this.board = null;
    this.tray = [];
    this.undoSnapshot = null;
    this.locked = false;
    this.completed = false;
    this.resultKind = '';
    this.undoUsed = false;

    document.getElementById('journeyLevelButton').addEventListener('click', () => this.startLevel());
    document.getElementById('journeyHubBack').addEventListener('click', () => this.closeHub());
    document.getElementById('journeyExitButton').addEventListener('click', () => this.returnToHub());
    document.getElementById('journeyHubSettings').addEventListener('click', options.onSettings);
    document.getElementById('journeyGameSettings').addEventListener('click', options.onSettings);
    document.getElementById('journeyAddCoins').addEventListener('click', () => options.onToast('Coins are earned by completing a level'));
    document.getElementById('journeyBagTab').addEventListener('click', () => options.onToast('Your travel bag is still locked'));
    this.undoButton.addEventListener('click', () => this.undo());
    this.retryButton.addEventListener('click', () => this.startLevel());
    this.claimButton.addEventListener('click', () => this.claimReward());
    document.getElementById('journeyLeaveResult').addEventListener('click', () => this.returnToHub());
    this.loadProgress(options.getProgress());
    this.bindAudioUnlock();
  }

  bindAudioUnlock() {
    [this.hub, this.screen].forEach((element) => element.addEventListener('pointerdown', () => this.options.audio.unlock(), { passive: true }));
  }

  loadProgress(progress) {
    this.level = Math.max(0, progress.level || 0);
    this.coins = Math.max(0, progress.coins || 0);
    this.updateProgressLabels();
  }

  updateProgressLabels() {
    document.getElementById('journeyCoins').textContent = String(this.coins);
    document.getElementById('playCoins').textContent = String(this.coins);
    document.getElementById('hubLevel').textContent = String(this.level + 1);
  }

  openHub() {
    this.options.audio.playTap();
    this.screen.hidden = true;
    this.app.classList.remove('journey-active');
    this.hub.hidden = false;
    document.getElementById('homeScreen').classList.add('is-hidden');
    this.updateProgressLabels();
  }

  closeHub() {
    this.options.audio.playTap();
    this.hub.hidden = true;
    document.getElementById('homeScreen').classList.remove('is-hidden');
  }

  startLevel() {
    this.options.audio.unlock();
    this.options.audio.playTap();
    this.hub.hidden = true;
    document.getElementById('homeScreen').classList.add('is-hidden');
    this.app.classList.add('journey-active');
    this.screen.hidden = false;
    this.level = Math.max(0, this.options.getProgress().level || 0);
    this.boardIndex = 0;
    this.tray = [];
    this.completed = false;
    this.locked = false;
    this.undoSnapshot = null;
    this.undoUsed = false;
    this.resultElement.hidden = true;
    this.levelElement.textContent = 'LEVEL ' + (this.level + 1);
    this.hintElement.textContent = this.level >= 3 ? 'Use undo to move back the last clicked tile' : 'Tap a lit tile to move it to the tray';
    this.undoButton.classList.toggle('locked', this.level < 3);
    this.undoButton.disabled = this.level < 3;
    this.undoButton.querySelector('small').textContent = this.level >= 3 ? 'Free' : '🔒';
    this.loadBoard(0);
    this.renderTray();
  }

  loadBoard(index) {
    this.boardIndex = index;
    this.board = buildBoard(this.level, index);
    this.progressElement.querySelectorAll('i').forEach((dot, dotIndex) => dot.classList.toggle('active', dotIndex <= index));
    this.renderBoard();
  }

  renderBoard() {
    if (!this.board) return;
    const board = this.boardElement;
    board.replaceChildren();
    board.style.setProperty('--board-columns', this.board.columns);
    board.style.setProperty('--board-rows', this.board.rows);
    this.board.cases.forEach((caseItem) => {
      const suitcase = document.createElement('div');
      suitcase.className = 'journey-suitcase' + (!caseItem.remaining ? ' empty' : '') + (caseItem.justReleased ? ' unpacking' : '');
      suitcase.style.gridColumn = String(caseItem.x + 1);
      suitcase.style.gridRow = String(caseItem.y + 1);
      suitcase.innerHTML = '<span class="case-handle"></span><b>' + (caseItem.remaining || '') + '</b>';
      board.appendChild(suitcase);
      if (caseItem.justReleased) {
        caseItem.justReleased = false;
        window.setTimeout(() => suitcase.classList.remove('unpacking'), 420);
      }
    });
    this.board.cells.forEach((cell) => {
      if (!cell.stack.length) return;
      const pile = document.createElement('div');
      pile.className = 'journey-pile';
      pile.style.gridColumn = String(cell.x + 1);
      pile.style.gridRow = String(cell.y + 1);
      cell.stack.forEach((kind, layer) => {
        const tile = document.createElement('button');
        tile.type = 'button';
        const unavailable = layer > 0 || (layer === 0 && this.isCovered(cell));
        tile.className = 'journey-tile' + (unavailable ? ' covered' : '') + (cell.arriving && layer === 0 ? ' arriving' : '');
        tile.style.setProperty('--tile-layer', layer);
        tile.appendChild(makeTileIcon(kind, 'journey-tile-icon'));
        tile.setAttribute('aria-label', unavailable ? 'Covered ' + TILE_LABELS[kind] + ' tile' : 'Available ' + TILE_LABELS[kind] + ' tile');
        tile.disabled = unavailable;
        if (!unavailable) tile.addEventListener('click', () => this.selectTile(cell, kind, tile));
        pile.appendChild(tile);
        if (cell.arriving && layer === 0) window.setTimeout(() => tile.classList.remove('arriving'), 420);
      });
      cell.arriving = false;
      board.appendChild(pile);
    });
  }

  isCovered(cell) {
    if (!cell.coveredBy) return false;
    return !cell.coveredBy.every(([x, y]) => {
      const coveringCell = this.board.cells.find((entry) => entry.x === x && entry.y === y);
      return !coveringCell || coveringCell.stack.length === 0;
    });
  }

  renderTray() {
    this.trayElement.replaceChildren();
    for (let index = 0; index < 7; index += 1) {
      const slot = document.createElement('div');
      slot.className = 'journey-tray-slot';
      const tile = this.tray[index];
      if (tile) {
        const icon = document.createElement('span');
        icon.className = 'tray-tile';
        icon.appendChild(makeTileIcon(tile.kind, 'tray-tile-icon'));
        icon.dataset.tileId = String(tile.id);
        slot.appendChild(icon);
      }
      this.trayElement.appendChild(slot);
    }
  }

  selectTile(cell, kind, sourceElement) {
    if (this.locked || this.completed) return;
    this.locked = true;
    const sourceRect = sourceElement.getBoundingClientRect();
    const tileIndex = cell.stack.indexOf(kind);
    if (tileIndex < 0) { this.locked = false; return; }
    cell.stack.splice(tileIndex, 1);
    const trayIndex = this.insertGrouped(kind);
    this.undoSnapshot = { x: cell.x, y: cell.y, kind: kind, id: this.tray[trayIndex].id, release: null };
    this.options.audio.playTileDrop();
    this.renderBoard();
    this.renderTray();
    this.animateFlight(sourceRect, trayIndex, kind);
    const release = this.releaseCaseTile(cell);
    if (release && this.undoSnapshot) this.undoSnapshot.release = release;

    const matches = this.tray.filter((tile) => tile.kind === kind);
    if (matches.length >= 3) {
      const matchedIds = new Set(matches.slice(0, 3).map((tile) => tile.id));
      this.tray = this.tray.filter((tile) => !matchedIds.has(tile.id));
      this.undoSnapshot = null;
      this.options.audio.playTileMatch();
      this.trayElement.classList.remove('match-pulse');
      void this.trayElement.offsetWidth;
      this.trayElement.classList.add('match-pulse');
      window.setTimeout(() => this.trayElement.classList.remove('match-pulse'), 420);
      this.hintElement.textContent = 'Nice match! Three ' + TILE_LABELS[kind] + ' tiles cleared';
      this.renderTray();
    }
    if (this.tray.length >= 7) {
      window.setTimeout(() => this.showResult('lost'), 250);
      return;
    }
    window.setTimeout(() => {
      this.locked = false;
      if (this.isBoardClear()) this.advanceBoard();
    }, 240);
  }

  insertGrouped(kind) {
    const matching = this.tray.map((tile, index) => tile.kind === kind ? index : -1).filter((index) => index >= 0);
    const insertAt = matching.length ? matching[matching.length - 1] + 1 : this.tray.length;
    const newTile = { id: JourneyMode.nextTileId++, kind: kind };
    this.tray.splice(insertAt, 0, newTile);
    return insertAt;
  }

  releaseCaseTile(cell) {
    if (cell.stack.length) return null;
    const caseItem = this.board.cases.find((item) => item.x === cell.x && item.y + 1 === cell.y && item.drops.length);
    if (!caseItem) return null;
    const nextTile = caseItem.drops.shift();
    caseItem.remaining = caseItem.drops.length;
    caseItem.justReleased = true;
    cell.stack.push(nextTile);
    cell.arriving = true;
    this.options.audio.playSuitcase();
    this.hintElement.textContent = 'A suitcase released a new tile';
    this.renderBoard();
    return { caseItem: caseItem, kind: nextTile };
  }

  animateFlight(sourceRect, trayIndex, kind) {
    const destination = this.trayElement.children[trayIndex];
    if (!destination || !sourceRect.width) return;
    const targetRect = destination.getBoundingClientRect();
    const flyer = document.createElement('span');
    flyer.className = 'journey-flyer';
    flyer.appendChild(makeTileIcon(kind, 'flight-tile-icon'));
    flyer.style.left = sourceRect.left + 'px';
    flyer.style.top = sourceRect.top + 'px';
    flyer.style.width = sourceRect.width + 'px';
    flyer.style.height = sourceRect.height + 'px';
    document.body.appendChild(flyer);
    const dx = targetRect.left - sourceRect.left;
    const dy = targetRect.top - sourceRect.top;
    flyer.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.48)', opacity: .72 }], { duration: 310, easing: 'cubic-bezier(.2,.75,.22,1)' }).onfinish = () => flyer.remove();
  }

  isBoardClear() {
    return this.board.cells.every((cell) => cell.stack.length === 0) && this.board.cases.every((item) => item.drops.length === 0);
  }

  advanceBoard() {
    if (this.boardIndex === 0) {
      this.loadBoard(1);
      this.hintElement.textContent = 'Board 2 of 2 · your tray carries over';
      return;
    }
    this.completed = true;
    this.options.audio.playVictory();
    this.showResult('won');
  }

  showResult(kind) {
    this.completed = kind === 'won';
    this.resultKind = kind;
    this.resultElement.hidden = false;
    this.resultElement.classList.toggle('is-win', kind === 'won');
    this.resultElement.classList.toggle('is-loss', kind === 'lost');
    this.resultTitle.textContent = kind === 'won' ? 'WELL DONE!' : 'No more moves';
    this.resultCopy.textContent = kind === 'won' ? 'Level ' + (this.level + 1) + ' complete' : 'Your tray is full. Try this level again.';
    this.resultReward.hidden = kind !== 'won';
    this.retryButton.hidden = kind === 'won';
    this.claimButton.hidden = kind !== 'won';
    if (kind === 'lost') this.options.audio.playGameOver();
  }

  claimReward() {
    this.options.audio.playTap();
    this.coins += 10;
    this.level += 1;
    this.options.saveProgress({ level: this.level, coins: this.coins });
    this.updateProgressLabels();
    this.resultElement.hidden = true;
    this.returnToHub();
    this.options.onToast('+10 coins');
  }

  undo() {
    if (this.level < 3 || this.undoUsed || !this.undoSnapshot || this.locked || this.completed) return;
    const snapshot = this.undoSnapshot;
    const index = this.tray.findIndex((tile) => tile.id === snapshot.id);
    if (index < 0) return;
    this.tray.splice(index, 1);
    const cell = this.board.cells.find((entry) => entry.x === snapshot.x && entry.y === snapshot.y);
    if (cell) {
      if (snapshot.release) {
        if (cell.stack[cell.stack.length - 1] === snapshot.release.kind) cell.stack.pop();
        snapshot.release.caseItem.drops.unshift(snapshot.release.kind);
        snapshot.release.caseItem.remaining = snapshot.release.caseItem.drops.length;
      }
      cell.stack.unshift(snapshot.kind);
    }
    this.undoSnapshot = null;
    this.undoUsed = true;
    this.undoButton.disabled = true;
    this.undoButton.querySelector('small').textContent = '1';
    this.options.audio.playTap();
    this.renderBoard();
    this.renderTray();
    this.hintElement.textContent = 'Last tile returned to the board';
  }

  returnToHub() {
    this.options.audio.playTap();
    this.resultElement.hidden = true;
    this.screen.hidden = true;
    this.app.classList.remove('journey-active');
    this.hub.hidden = false;
    this.updateProgressLabels();
  }
}

JourneyMode.nextTileId = 1;

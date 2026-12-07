import { TapTileAudio } from './audio.js';

const SAVE_KEY = 'coke-hungry-tap-tile-v1';
const FAMILIES = [
  [
    { id: 'leaf', name: 'Leafy greens', emoji: '🥬' }, { id: 'grapes', name: 'Grapes', emoji: '🍇' },
    { id: 'pepper', name: 'Red pepper', emoji: '🫑' },
    { id: 'banana', name: 'Banana', emoji: '🍌' }, { id: 'water', name: 'Water jar', emoji: '🫙' },
    { id: 'sprout', name: 'Sprout', emoji: '🌱' }, { id: 'heart', name: 'Heart chocolate', emoji: '💚' },
    { id: 'tree', name: 'Tree', emoji: '🌳' }, { id: 'pear', name: 'Pear', emoji: '🍐' },
    { id: 'lettuce', name: 'Lettuce', emoji: '🥗' }, { id: 'apple', name: 'Apple', emoji: '🍎' },
    { id: 'pot', name: 'Potted plant', emoji: '🪴' }, { id: 'bottle', name: 'Blue bottle', emoji: '🧴' },
    { id: 'A', name: 'Letter A', emoji: 'A', letter: true }, { id: 'B', name: 'Letter B', emoji: 'B', letter: true },
    { id: 'flower', name: 'Flower', emoji: '🌼' }, { id: 'carrot', name: 'Carrot', emoji: '🥕' }
  ],
  [
    { id: 'lemon', name: 'Lemon', emoji: '🍋' }, { id: 'orange', name: 'Orange', emoji: '🍊' },
    { id: 'grapes', name: 'Grapes', emoji: '🍇' }, { id: 'cherry', name: 'Cherries', emoji: '🍒' },
    { id: 'watermelon', name: 'Watermelon', emoji: '🍉' }, { id: 'strawberry', name: 'Strawberry', emoji: '🍓' },
    { id: 'peach', name: 'Peach', emoji: '🍑' }, { id: 'pineapple', name: 'Pineapple', emoji: '🍍' },
    { id: 'coconut', name: 'Coconut', emoji: '🥥' }, { id: 'blueberry', name: 'Blueberries', emoji: '🫐' },
    { id: 'mango', name: 'Mango', emoji: '🥭' }, { id: 'kiwi', name: 'Kiwi', emoji: '🥝' },
    { id: 'melon', name: 'Melon', emoji: '🍈' }, { id: 'corn', name: 'Corn', emoji: '🌽' },
    { id: 'cucumber', name: 'Cucumber', emoji: '🥒' }, { id: 'tomato', name: 'Tomato', emoji: '🍅' }
  ],
  [
    { id: 'shell', name: 'Seashell', emoji: '🐚' }, { id: 'starfish', name: 'Starfish', emoji: '🌟' },
    { id: 'crab', name: 'Crab', emoji: '🦀' }, { id: 'fish', name: 'Tropical fish', emoji: '🐠' },
    { id: 'whale', name: 'Whale', emoji: '🐳' }, { id: 'turtle', name: 'Turtle', emoji: '🐢' },
    { id: 'icecream', name: 'Ice cream', emoji: '🍦' }, { id: 'soda', name: 'Soda', emoji: '🥤' },
    { id: 'hat', name: 'Sun hat', emoji: '👒' }, { id: 'sun', name: 'Sun', emoji: '☀️' },
    { id: 'sunglasses', name: 'Sunglasses', emoji: '🕶️' }, { id: 'flower', name: 'Flower', emoji: '🌺' },
    { id: 'shell2', name: 'Scallop', emoji: '🪸' }, { id: 'bird', name: 'Seagull', emoji: '🕊️' },
    { id: 'melon', name: 'Melon', emoji: '🍉' }, { id: 'drink', name: 'Coconut drink', emoji: '🥥' }
  ]
];

FAMILIES[0].forEach((item) => {
  item.artIcon = item.id === 'A' ? 'letter-a' : item.id === 'B' ? 'letter-b' : item.id;
});

const ui = {
  shell: document.getElementById('gameShell'),
  level: document.getElementById('levelValue'), restart: document.getElementById('restartButton'), help: document.getElementById('helpButton'),
  tray: document.getElementById('tray'), warning: document.getElementById('trayWarning'), stage: document.getElementById('boardStage'),
  board: document.getElementById('board'), toast: document.getElementById('toast'), particles: document.getElementById('particleLayer'),
  undo: document.getElementById('undoButton'), hint: document.getElementById('hintButton'), shuffle: document.getElementById('shuffleButton'), settings: document.getElementById('settingsButton'),
  undoCount: document.getElementById('undoCount'), hintCount: document.getElementById('hintCount'), shuffleCount: document.getElementById('shuffleCount'),
  modal: document.getElementById('modalLayer'), win: document.getElementById('winModal'), fail: document.getElementById('failModal'), settingsModal: document.getElementById('settingsModal'), helpModal: document.getElementById('helpModal'),
  next: document.getElementById('nextLevelButton'), retry: document.getElementById('retryButton'), music: document.getElementById('musicToggle'), sound: document.getElementById('soundToggle')
};

const audio = new TapTileAudio();
const state = {
  level: 1, tiles: [], tray: [], pickSequence: 0, busy: false, ended: false, highlighted: [],
  undoCount: 1, hintCount: 1, shuffleCount: 1, music: true, sound: true, toastTimer: 0, warningTimer: 0, hintTimer: 0,
  tileSize: 48, step: 53, cols: 6, rows: 6, flyingId: null
};

const random = (items) => [...items].sort(() => Math.random() - 0.5);

// Source-visible faces measured from the Level 3 mid-play checkpoint in Pass 07.
// They anchor the visible layer; the 20 covered faces below are authored local
// fillers because the recording does not expose the complete deal or cover graph.
const LEVEL_3_SOURCE_FACES = [
  { typeId: 'pot', x: 43, y: 186 }, { typeId: 'pepper', x: 98, y: 186 }, { typeId: 'lettuce', x: 309, y: 186 },
  { typeId: 'water', x: 71, y: 208 }, { typeId: 'banana', x: 230, y: 209 },
  { typeId: 'water', x: 43, y: 239 }, { typeId: 'A', x: 154, y: 239 }, { typeId: 'A', x: 209, y: 239 },
  { typeId: 'B', x: 265, y: 239 }, { typeId: 'pepper', x: 321, y: 239 }, { typeId: 'pot', x: 376, y: 239 },
  { typeId: 'pot', x: 126, y: 264 }, { typeId: 'pepper', x: 321, y: 294 },
  { typeId: 'banana', x: 126, y: 347 }, { typeId: 'water', x: 230, y: 347 }, { typeId: 'pepper', x: 285, y: 347 },
  { typeId: 'lettuce', x: 70, y: 374 }, { typeId: 'A', x: 181, y: 374 }, { typeId: 'grapes', x: 236, y: 374 },
  { typeId: 'pepper', x: 338, y: 374 }, { typeId: 'heart', x: 126, y: 424 }, { typeId: 'heart', x: 286, y: 424 },
  { typeId: 'water', x: 286, y: 477 }, { typeId: 'banana', x: 126, y: 531 }, { typeId: 'A', x: 181, y: 531 },
  { typeId: 'lettuce', x: 236, y: 531 }, { typeId: 'grapes', x: 290, y: 531 }, { typeId: 'A', x: 210, y: 584 }
];

// Complete the observed triples and add four inferred hidden triples so the
// source-guided Level 3 board remains playable. These fillers are not sourced.
const LEVEL_3_INFERRED_FACES = [
  'pepper', 'water', 'water', 'A', 'B', 'B', 'grapes', 'heart',
  'sprout', 'sprout', 'sprout', 'tree', 'tree', 'tree',
  'apple', 'apple', 'apple', 'carrot', 'carrot', 'carrot'
];
const LEVEL_3_STACK_OFFSETS = [[16, 13], [-16, 14], [13, -16], [-14, -15], [18, -10]];

function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    if (Number.isFinite(saved.level)) state.level = Math.max(1, Math.floor(saved.level));
    state.music = saved.music !== false;
    state.sound = saved.sound !== false;
  } catch {}
  audio.setMusicEnabled(state.music);
  audio.setEffectsEnabled(state.sound);
  syncSoundButtons();
}

function save() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ level: state.level, music: state.music, sound: state.sound })); } catch {}
}

function syncSoundButtons() {
  for (const [button, enabled] of [[ui.music, state.music], [ui.sound, state.sound]]) {
    button.setAttribute('aria-pressed', String(enabled));
    button.querySelector('i').textContent = enabled ? 'ON' : 'OFF';
  }
}

function geometry(level) {
  if (level === 1) return { cols: 4, rows: 3, upperCols: 3, upperRows: 2, topCol: 0, topRow: 0 };
  if (level === 2) return { cols: 6, rows: 4, upperCols: 3, upperRows: 2, topCol: 2, topRow: 1 };
  if (level === 3) return {
    cols: 7,
    rows: 8,
    sourceMeasured: true
  };
  return { cols: 6, rows: 6, upperCols: 4, upperRows: 3, topCol: 1, topRow: 1 };
}

function keyed(row, col) { return `${row}:${col}`; }

function tileArtwork(item, className) {
  if (item.artIcon) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', `${className} tile-art`);
    svg.setAttribute('viewBox', '0 0 64 64');
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', `./assets/tile-icons.svg#${item.artIcon}`);
    svg.append(use);
    return svg;
  }
  const fallback = document.createElement('span');
  fallback.className = `${className} emoji`;
  fallback.setAttribute('aria-hidden', 'true');
  fallback.textContent = item.emoji;
  return fallback;
}

function assignTypes(positions, family, offset) {
  const groupCount = positions.length / 3;
  const choices = random(family);
  const groups = Array.from({ length: groupCount }, (_, index) => choices[(index + offset) % choices.length].id);
  const values = random(groups.flatMap((id) => [id, id, id]));
  return random(positions).map((position, index) => ({ ...position, typeId: values[index] }));
}

function createTiles() {
  const shape = geometry(state.level);
  state.cols = shape.cols;
  state.rows = shape.rows;
  if (shape.sourceMeasured) {
    const visible = LEVEL_3_SOURCE_FACES.map((face, index) => ({
      ...face, id: index, row: index, col: 0, layer: 1, gone: false, taken: false,
      sourceCenter: true
    }));
    const inferred = LEVEL_3_INFERRED_FACES.map((typeId, index) => {
      const parentIndex = index;
      const anchor = LEVEL_3_SOURCE_FACES[parentIndex];
      const [dx, dy] = LEVEL_3_STACK_OFFSETS[index % LEVEL_3_STACK_OFFSETS.length];
      const x = Math.max(43, Math.min(376, anchor.x + dx));
      const y = Math.max(186, Math.min(584, anchor.y + dy));
      return {
        id: visible.length + index, row: parentIndex, col: 0, layer: 0,
        typeId, gone: false, taken: false,
        sourceX: x, sourceY: y, inferredFace: true
      };
    });
    state.tiles = [...visible, ...inferred];
    return;
  }
  const upper = shape.upper ? shape.upper.map((cell) => ({ ...cell, layer: 1 })) : [];
  if (!shape.upper) for (let row = 0; row < shape.upperRows; row += 1) {
    for (let col = 0; col < shape.upperCols; col += 1) upper.push({ row: row + shape.topRow, col: col + shape.topCol, layer: 1 });
  }
  const upperKeys = new Set(upper.map((cell) => keyed(cell.row, cell.col)));
  const base = [];
  if (shape.baseRows) shape.baseRows.forEach((columns, row) => columns.forEach((col) => base.push({ row, col, layer: 0 })));
  else for (let row = 0; row < shape.rows; row += 1) for (let col = 0; col < shape.cols; col += 1) base.push({ row, col, layer: 0 });
  const freeBase = base.filter((cell) => !upperKeys.has(keyed(cell.row, cell.col)));
  const hiddenBase = base.filter((cell) => upperKeys.has(keyed(cell.row, cell.col)));
  const family = FAMILIES[Math.floor((state.level - 1) / 3) % FAMILIES.length];
  const assignments = [
    ...assignTypes(freeBase, family, 0),
    ...assignTypes(hiddenBase, family, 8),
    ...assignTypes(upper, family, 4)
  ];
  state.tiles = assignments.map((cell, index) => ({ ...cell, id: index, gone: false, taken: false }));
}

function setModal(modal) {
  for (const card of [ui.win, ui.fail, ui.settingsModal, ui.helpModal]) card.hidden = card !== modal;
  ui.modal.hidden = !modal;
  ui.modal.setAttribute('aria-hidden', String(!modal));
  ui.modal.classList.toggle('win-mode', modal === ui.win);
}

function closeModal() { setModal(null); }

function beginLevel({ keepMusic = true } = {}) {
  closeModal();
  clearTimeout(state.hintTimer);
  state.busy = false;
  state.ended = false;
  state.tray = [];
  state.pickSequence = 0;
  state.highlighted = [];
  state.undoCount = state.hintCount = state.shuffleCount = 1;
  state.level = Math.max(1, state.level);
  ui.stage.classList.toggle('source-level-three', state.level === 3);
  ui.shell.classList.toggle('source-level-three', state.level === 3);
  ui.level.textContent = String(state.level);
  ui.undoCount.textContent = ui.hintCount.textContent = ui.shuffleCount.textContent = '1';
  createTiles();
  renderAll();
  if (keepMusic && audio.ready) audio.startMusic();
  save();
}

function isCovered(tile) {
  return state.tiles.some((other) => !other.gone && !other.taken && other.layer > tile.layer && other.row === tile.row && other.col === tile.col);
}

function isAvailable(tile) { return !tile.gone && !tile.taken && !isCovered(tile); }

function renderAll() {
  renderBoard();
  renderTray();
  updateTools();
}

function renderBoard() {
  const bounds = ui.stage.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  const maxCols = state.cols;
  const maxRows = state.rows;
  const gap = state.level === 3 ? 1 : 4;
  const sideInset = state.level === 3 ? -7.5 : 24;
  const verticalInset = state.level === 3 ? 12 : 22;
  const size = Math.max(31, Math.min(55, (bounds.width - sideInset - (maxCols - 1) * gap) / maxCols, (bounds.height - verticalInset - (maxRows - 1) * gap) / maxRows));
  const step = size + gap;
  state.tileSize = size;
  state.step = step;
  ui.board.style.width = `${maxCols * size + (maxCols - 1) * gap}px`;
  ui.board.style.height = `${maxRows * size + (maxRows - 1) * gap + (state.level === 3 ? 10 : 0)}px`;
  const boardBounds = ui.board.getBoundingClientRect();
  ui.board.replaceChildren();
  for (const tile of state.tiles) {
    if (tile.gone || tile.taken) continue;
    const item = FAMILIES.flat().find((entry) => entry.id === tile.typeId);
    const available = isAvailable(tile);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `tile ${available ? 'available' : 'covered'}${item.letter ? ' letter' : ''}${state.highlighted.includes(tile.id) ? ' hinted' : ''}`;
    button.dataset.tileId = String(tile.id);
    button.setAttribute('aria-label', `${item.name}${available ? ', uncovered' : ', covered'}`);
    button.disabled = !available || state.busy || state.ended;
    button.style.width = `${size}px`;
    button.style.height = `${size}px`;
    if (tile.sourceCenter) {
      button.style.left = `${(tile.x - 15) * (boardBounds.width / 388) - size / 2}px`;
      button.style.top = `${(tile.y - 158) * (boardBounds.height / 453) - size / 2}px`;
    } else if (Number.isFinite(tile.sourceX) && Number.isFinite(tile.sourceY)) {
      button.style.left = `${(tile.sourceX - 15) * (boardBounds.width / 388) - size / 2}px`;
      button.style.top = `${(tile.sourceY - 158) * (boardBounds.height / 453) - size / 2}px`;
    } else {
      button.style.left = `${tile.col * step + tile.layer * 3}px`;
      button.style.top = `${tile.row * step - tile.layer * 5}px`;
    }
    button.style.zIndex = String(tile.layer * 1000 + tile.row * 20 + tile.col);
    button.style.setProperty('--tile-size', `${size}px`);
    button.append(tileArtwork(item, 'emoji'));
    ui.board.append(button);
  }
}

function renderTray(clearing = []) {
  ui.tray.replaceChildren();
  const clearSet = new Set(clearing);
  for (let index = 0; index < 7; index += 1) {
    const slot = document.createElement('div');
    slot.className = 'tray-slot';
    slot.setAttribute('role', 'listitem');
    if (state.tray[index]) {
      const tile = state.tray[index];
      const item = FAMILIES.flat().find((entry) => entry.id === tile.typeId);
      slot.classList.add('filled');
      if (clearSet.has(tile.tileId)) slot.classList.add('clearing');
      if (tile.tileId === state.flyingId) slot.classList.add('in-flight');
      slot.dataset.tileId = String(tile.tileId);
      const face = document.createElement('span');
      face.className = 'tray-emoji';
      if (item.artIcon) face.append(tileArtwork(item, 'emoji'));
      else face.textContent = item.emoji;
      slot.append(face);
    }
    ui.tray.append(slot);
  }
  const matching = new Set(state.tray.map((entry) => entry.typeId));
  const matchReady = [...matching].some((typeId) => state.tray.filter((entry) => entry.typeId === typeId).length >= 3);
  const danger = state.tray.length >= 6 && !matchReady;
  ui.tray.classList.toggle('danger', danger);
  if (danger) showWarning();
  else { ui.warning.classList.remove('show'); clearTimeout(state.warningTimer); }
}

function updateTools() {
  for (const [button, count] of [[ui.undo, state.undoCount], [ui.hint, state.hintCount], [ui.shuffle, state.shuffleCount]]) {
    button.disabled = count <= 0 || state.busy || state.ended;
  }
  ui.undoCount.textContent = String(state.undoCount);
  ui.hintCount.textContent = String(state.hintCount);
  ui.shuffleCount.textContent = String(state.shuffleCount);
}

function showToast(message, duration = 1450) {
  ui.toast.textContent = message;
  ui.toast.classList.add('show');
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => ui.toast.classList.remove('show'), duration);
}

function showWarning() {
  ui.warning.textContent = state.tray.length >= 7 ? 'Tray full!' : 'Careful! One slot left';
  ui.warning.classList.add('show');
  clearTimeout(state.warningTimer);
  state.warningTimer = setTimeout(() => ui.warning.classList.remove('show'), 1750);
}

function animateFlight(fromRect, typeId, slotIndex) {
  const destination = ui.tray.children[slotIndex]?.getBoundingClientRect();
  if (!destination) return;
  const item = FAMILIES.flat().find((entry) => entry.id === typeId);
  const clone = document.createElement('div');
  clone.className = `tile flying-tile${item.letter ? ' letter' : ''}`;
  clone.style.position = 'fixed';
  clone.style.left = `${fromRect.left}px`;
  clone.style.top = `${fromRect.top}px`;
  clone.style.width = `${fromRect.width}px`;
  clone.style.height = `${fromRect.height}px`;
  clone.style.zIndex = '9999';
  clone.style.pointerEvents = 'none';
  clone.append(tileArtwork(item, 'emoji'));
  document.body.append(clone);
  const dx = destination.left + destination.width / 2 - (fromRect.left + fromRect.width / 2);
  const dy = destination.top + destination.height / 2 - (fromRect.top + fromRect.height / 2);
  const animation = clone.animate([
    { transform: 'translate(0,0) scale(1)', opacity: 1 },
    { transform: `translate(${dx}px,${dy}px) scale(.58)`, opacity: .96 }
  ], { duration: 260, easing: 'cubic-bezier(.18,.72,.34,1)' });
  animation.onfinish = () => clone.remove();
}

function particleBurst(origins) {
  const colors = ['#ffffff', '#f1fbff', '#dff6ff', '#bfeaff', '#96d9fb'];
  const forms = ['shard', 'triangle', 'sliver'];
  for (let index = 0; index < 240; index += 1) {
    const piece = document.createElement('i');
    const wave = Math.floor(index / 80);
    const angle = Math.random() * Math.PI * 2;
    const distance = [90, 140, 210][wave] + Math.random() * [105, 170, 260][wave];
    piece.className = `particle ${forms[Math.floor(Math.random() * forms.length)]}`;
    const origin = origins[index % origins.length];
    piece.style.left = `${origin.x}px`;
    piece.style.top = `${origin.y}px`;
    piece.style.setProperty('--dx', `${Math.cos(angle) * distance * .9}px`);
    piece.style.setProperty('--dy', `${(Math.sin(angle) * .42 + 1.2) * distance * 1.65}px`);
    piece.style.setProperty('--rot', `${Math.random() * 840 - 420}deg`);
    piece.style.setProperty('--size', `${6 + Math.random() * 8}px`);
    piece.style.setProperty('--color', colors[Math.floor(Math.random() * colors.length)]);
    piece.style.setProperty('--duration', `${[760, 820, 880][wave]}ms`);
    piece.style.setProperty('--delay', `${wave * 55}ms`);
    ui.particles.append(piece);
    piece.addEventListener('animationend', () => piece.remove(), { once: true });
  }
}

function clearTriple(typeId) {
  const triple = state.tray.filter((entry) => entry.typeId === typeId).slice(-3);
  if (triple.length < 3) return false;
  const ids = triple.map((entry) => entry.tileId);
  state.busy = true;
  state.tiles.filter((tile) => ids.includes(tile.id)).forEach((tile) => { tile.gone = true; });
  renderTray(ids);
  const origins = triple.map((entry) => {
    const rect = ui.tray.children[state.tray.indexOf(entry)].getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  });
  particleBurst(origins);
  ui.tray.classList.add('matching');
  audio.play('match');
  setTimeout(() => {
    ui.tray.classList.remove('matching');
    state.tray = state.tray.filter((entry) => !ids.includes(entry.tileId));
    state.busy = false;
    renderAll();
    if (state.tiles.every((tile) => tile.gone)) winLevel();
    else if (state.tray.length >= 7) loseLevel();
  }, 360);
  return true;
}

function selectTile(tileId, button) {
  if (state.busy || state.ended) return;
  const tile = state.tiles.find((entry) => entry.id === tileId);
  if (!tile || !isAvailable(tile)) return;
  audio.unlock();
  audio.startMusic();
  audio.play('tap');
  const rect = button.getBoundingClientRect();
  const typeId = tile.typeId;
  // The source clip groups equal faces together as they enter the tray
  // (G,B → G,B,B → G,G,B,B), instead of preserving tap order.
  const lastSameType = state.tray.map((entry) => entry.typeId).lastIndexOf(typeId);
  const index = lastSameType >= 0 ? lastSameType + 1 : state.tray.length;
  tile.taken = true;
  state.flyingId = tileId;
  state.tray.splice(index, 0, { tileId, typeId, pickOrder: state.pickSequence++ });
  state.busy = true;
  renderAll();
  animateFlight(rect, typeId, index);
  setTimeout(() => {
    state.flyingId = null;
    if (state.tray.filter((entry) => entry.typeId === typeId).length >= 3) {
      clearTriple(typeId);
      return;
    }
    if (state.tray.length >= 7) {
      ui.tray.classList.add('danger');
      audio.play('error');
      setTimeout(loseLevel, 370);
      return;
    }
    state.busy = false;
    renderAll();
  }, 260);
}

function winLevel() {
  state.ended = true;
  state.busy = false;
  ui.next.innerHTML = `Level ${state.level + 1} <span>›</span>`;
  audio.play('win');
  setModal(ui.win);
}

function loseLevel() {
  if (state.ended) return;
  state.ended = true;
  state.busy = false;
  audio.play('error');
  setModal(ui.fail);
}

function useUndo() {
  if (state.undoCount <= 0 || state.busy || state.ended || !state.tray.length) return showToast('Nothing to undo');
  audio.unlock();
  audio.play('tool');
  const movedIndex = state.tray.reduce((latestIndex, entry, index, tray) =>
    (entry.pickOrder ?? index) > (tray[latestIndex]?.pickOrder ?? latestIndex) ? index : latestIndex, 0);
  const [moved] = state.tray.splice(movedIndex, 1);
  const tile = state.tiles.find((entry) => entry.id === moved.tileId);
  if (tile) tile.taken = false;
  state.undoCount -= 1;
  renderAll();
  showToast('Last tile returned');
}

function useHint() {
  if (state.hintCount <= 0 || state.busy || state.ended) return;
  audio.unlock();
  audio.play('tool');
  const available = state.tiles.filter(isAvailable);
  const counts = new Map();
  for (const entry of state.tray) counts.set(entry.typeId, (counts.get(entry.typeId) || 0) + 1);
  for (const tile of available) counts.set(tile.typeId, (counts.get(tile.typeId) || 0) + 1);
  const matchable = [...counts.entries()].filter(([, count]) => count >= 3).map(([id]) => id);
  let targetType = matchable[0];
  if (!targetType && state.tray.length) targetType = state.tray[state.tray.length - 1].typeId;
  if (!targetType) targetType = available[0]?.typeId;
  if (!targetType) return;
  const existing = state.tray.filter((entry) => entry.typeId === targetType).length;
  const targetTiles = available.filter((tile) => tile.typeId === targetType).slice(0, Math.max(1, 3 - existing));
  state.highlighted = targetTiles.map((tile) => tile.id);
  state.hintCount -= 1;
  renderBoard();
  updateTools();
  showToast('Try these tiles');
  clearTimeout(state.hintTimer);
  state.hintTimer = setTimeout(() => { state.highlighted = []; renderBoard(); }, 2000);
}

function useShuffle() {
  if (state.shuffleCount <= 0 || state.busy || state.ended) return;
  audio.unlock();
  audio.play('shuffle');
  const remaining = state.tiles.filter((tile) => !tile.gone && !tile.taken);
  const values = random(remaining.map((tile) => tile.typeId));
  remaining.forEach((tile, index) => { tile.typeId = values[index]; });
  state.shuffleCount -= 1;
  state.highlighted = [];
  renderAll();
  showToast('Tiles shuffled');
}

function openSettings() { audio.unlock(); setModal(ui.settingsModal); }

ui.board.addEventListener('click', (event) => {
  const button = event.target.closest('[data-tile-id]');
  if (button) selectTile(Number(button.dataset.tileId), button);
});
ui.undo.addEventListener('click', useUndo);
ui.hint.addEventListener('click', useHint);
ui.shuffle.addEventListener('click', useShuffle);
ui.settings.addEventListener('click', openSettings);
ui.restart.addEventListener('click', () => { audio.unlock(); audio.play('tool'); beginLevel(); showToast('Level restarted'); });
ui.help.addEventListener('click', () => { audio.unlock(); setModal(ui.helpModal); });
ui.next.addEventListener('click', () => { state.level += 1; beginLevel(); audio.unlock(); audio.startMusic(); });
ui.retry.addEventListener('click', () => beginLevel());
ui.music.addEventListener('click', () => { state.music = !state.music; audio.setMusicEnabled(state.music); syncSoundButtons(); save(); if (state.music) { audio.unlock(); audio.startMusic(); } });
ui.sound.addEventListener('click', () => { state.sound = !state.sound; audio.setEffectsEnabled(state.sound); syncSoundButtons(); save(); audio.play('tool'); });
document.querySelectorAll('[data-close]').forEach((button) => button.addEventListener('click', closeModal));
ui.modal.addEventListener('click', (event) => { if (event.target === ui.modal) closeModal(); });
window.addEventListener('resize', renderBoard, { passive: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) audio.suspend(); });

restore();
beginLevel({ keepMusic: false });
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));

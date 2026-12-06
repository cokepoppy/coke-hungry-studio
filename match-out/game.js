import { MatchOutAudio } from './audio.js';

const STORAGE_KEY = 'coke-hungry-match-out-v1';
const ITEM_TYPES = [
  { id: 'strawberry', label: 'Strawberry', emoji: '🍓' }, { id: 'avocado', label: 'Avocado', emoji: '🥑' },
  { id: 'robot', label: 'Robot', emoji: '🤖' }, { id: 'bear', label: 'Teddy Bear', emoji: '🧸' },
  { id: 'bunny', label: 'Bunny', emoji: '🐰' },
  { id: 'corn', label: 'Corn', emoji: '🌽' }, { id: 'carrot', label: 'Carrot', emoji: '🥕' },
  { id: 'broccoli', label: 'Broccoli', emoji: '🥦' }, { id: 'egg', label: 'Egg', emoji: '🥚' },
  { id: 'pineapple', label: 'Pineapple', emoji: '🍍' }, { id: 'banana', label: 'Banana', emoji: '🍌' },
  { id: 'grape', label: 'Grapes', emoji: '🍇' }, { id: 'apple', label: 'Apple', emoji: '🍎' },
  { id: 'orange', label: 'Orange', emoji: '🍊' }, { id: 'pear', label: 'Pear', emoji: '🍐' },
  { id: 'bread', label: 'Bread', emoji: '🍞' }, { id: 'donut', label: 'Donut', emoji: '🍩' },
  { id: 'cake', label: 'Cake', emoji: '🍰' }, { id: 'burger', label: 'Burger', emoji: '🍔' },
  { id: 'duck', label: 'Duck', emoji: '🦆' }, { id: 'car', label: 'Toy Car', emoji: '🚗' },
  { id: 'gift', label: 'Gift', emoji: '🎁' }, { id: 'ball', label: 'Ball', emoji: '⚽' },
  { id: 'cupcake', label: 'Cupcake', emoji: '🧁' }, { id: 'cookie', label: 'Cookie', emoji: '🍪' }
];
const TYPE_BY_ID = Object.fromEntries(ITEM_TYPES.map((type) => [type.id, type]));
const ART_ITEMS = new Set(['strawberry', 'avocado', 'robot', 'bear', 'bunny', 'corn', 'carrot', 'broccoli', 'egg', 'donut', 'pineapple', 'apple', 'orange', 'pear']);
const LEVEL_TWO_SOURCE_FAMILIES = {
  bunny: [[112,269],[164,269],[239,315],[47,405],[146,405],[102,488],[191,498],[263,502]],
  carrot: [[24,257],[211,262],[184,303],[24,348],[125,361],[104,372],[180,431],[258,420],[73,450]],
  corn: [[66,261],[80,303],[169,342],[146,363],[30,442],[140,448],[270,454],[183,500]],
  broccoli: [[24,327],[164,309],[141,351],[187,359],[212,365],[118,444],[61,450],[213,507]],
  egg: [[31,300],[74,344],[255,355],[225,418],[193,430],[168,459],[88,478],[80,502],[151,512]]
};

const ui = {
  home: document.getElementById('homeScreen'), game: document.getElementById('gameScreen'),
  play: document.getElementById('playButton'), settingsButton: document.getElementById('settingsButton'),
  level: document.getElementById('levelValue'), timer: document.getElementById('timerValue'), timerPill: document.getElementById('timerPill'),
  goals: document.getElementById('goalRow'), bar: document.getElementById('collectionBar'), stage: document.getElementById('boardStage'), pile: document.getElementById('objectPile'),
  combo: document.getElementById('comboBanner'), floatLayer: document.getElementById('floatLayer'), boosters: document.getElementById('boosters'), toast: document.getElementById('toast'),
  tutorialCoach: document.getElementById('tutorialCoach'), modalLayer: document.getElementById('modalLayer'),
  settings: document.getElementById('settingsModal'), result: document.getElementById('resultModal'), fail: document.getElementById('failModal'),
  levelSelect: document.getElementById('levelSelectModal'), levelSelectTitle: document.getElementById('levelSelectTitle'),
  musicToggle: document.getElementById('musicToggle'), soundToggle: document.getElementById('soundToggle'), vibrationToggle: document.getElementById('vibrationToggle'),
  homeFromSettings: document.getElementById('homeFromSettings'), resultTime: document.getElementById('resultTime'), stars: document.getElementById('starRow'),
  resultContinue: document.getElementById('resultContinue'), retry: document.getElementById('retryButton'), failHome: document.getElementById('failHomeButton'),
  hintCount: document.getElementById('hintCount'), gloveCount: document.getElementById('gloveCount'), shuffleCount: document.getElementById('shuffleCount'), timeCount: document.getElementById('timeCount'),
  gloveLabel: document.getElementById('gloveLabel'), shuffleLabel: document.getElementById('shuffleLabel'), timeLabel: document.getElementById('timeLabel')
};

const audio = new MatchOutAudio();
const state = {
  level: 1, objects: [], goals: [], tray: [], matched: 0, combo: 0, lastMatchAt: 0,
  timeLeft: 300, timerId: 0, timePaused: false, processing: false, tileWidth: 0, shape: null,
  hintCount: 3, gloveCount: 3, shuffleCount: 3, timeCount: 3,
  music: true, sound: true, vibration: false, tutorialSeen: false, tutorialStage: 0, tutorialTimer: 0,
  highlighted: [], hintTimer: 0, toastTimer: 0, arrivingIds: new Set()
};

function type(id) { return TYPE_BY_ID[id]; }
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
function itemVisual(typeId, className) {
  const item = type(typeId);
  if (ART_ITEMS.has(typeId)) {
    const image = document.createElement('img');
    image.className = `${className} item-art`;
    image.src = `./assets/items/${typeId}.svg`;
    image.alt = '';
    image.draggable = false;
    image.setAttribute('aria-hidden', 'true');
    return image;
  }
  const emoji = document.createElement('span');
  emoji.className = className;
  emoji.textContent = item.emoji;
  emoji.setAttribute('aria-hidden', 'true');
  return emoji;
}
function shuffle(items, random = Math.random) {
  for (let index = items.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [items[index], items[swap]] = [items[swap], items[index]];
  }
  return items;
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    state.level = Number.isFinite(saved.level) ? Math.max(1, Math.floor(saved.level)) : 1;
    for (const key of ['hintCount', 'gloveCount', 'shuffleCount', 'timeCount']) {
      if (Number.isFinite(saved[key])) state[key] = Math.max(0, Math.min(5, Math.floor(saved[key])));
    }
    state.music = saved.music !== false;
    state.sound = saved.sound !== false;
    state.vibration = saved.vibration === true;
    state.tutorialSeen = saved.tutorialSeen === true;
  } catch (error) {}
  audio.setMusicEnabled(state.music);
  audio.setEffectsEnabled(state.sound);
  ui.musicToggle.setAttribute('aria-pressed', String(state.music));
  ui.soundToggle.setAttribute('aria-pressed', String(state.sound));
  ui.vibrationToggle.setAttribute('aria-pressed', String(state.vibration));
  ui.musicToggle.classList.toggle('is-off', !state.music);
  ui.soundToggle.classList.toggle('is-off', !state.sound);
  ui.vibrationToggle.classList.toggle('is-off', !state.vibration);
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      level: state.level, hintCount: state.hintCount, gloveCount: state.gloveCount,
      shuffleCount: state.shuffleCount, timeCount: state.timeCount, music: state.music, sound: state.sound,
      vibration: state.vibration, tutorialSeen: state.tutorialSeen
    }));
  } catch (error) {}
}

function levelGoals(level) {
  if (level === 1) return [{ id: 'strawberry', remaining: 3 }, { id: 'avocado', remaining: 3 }, { id: 'robot', remaining: 3 }];
  if (level === 2) return [{ id: 'bunny', remaining: 18 }];
  if (level === 3) return [{ id: 'grape', remaining: 12 }, { id: 'banana', remaining: 12 }, { id: 'duck', remaining: 6 }];
  if (level === 4) return [{ id: 'donut', remaining: 12 }, { id: 'pineapple', remaining: 9 }, { id: 'apple', remaining: 6 }];
  const candidates = shuffle(ITEM_TYPES.map((item) => item.id));
  return [{ id: candidates[0], remaining: 12 }, { id: candidates[1], remaining: 9 }, { id: candidates[2], remaining: 6 }];
}

function boardShape(level) {
  if (level === 1) return { rows: 3, cols: 3, layers: [{ rows: 3, cols: 3, row: 0, col: 0, layer: 0 }] };
  return { rows: 6, cols: 7, layers: [{ rows: 6, cols: 7, row: 0, col: 0, layer: 0 }, { rows: 3, cols: 7, row: 1, col: 0, layer: 1 }] };
}

function createCells(shape) {
  const cells = [];
  for (const layer of [...shape.layers].reverse()) {
    for (let row = 0; row < layer.rows; row += 1) {
      for (let col = 0; col < layer.cols; col += 1) {
        cells.push({ row: row + layer.row, col: col + layer.col, layer: layer.layer });
      }
    }
  }
  return cells;
}

function createPieces(goals, total, level, random = Math.random) {
  const goalIds = new Set(goals.map((goal) => goal.id));
  const groups = [];
  for (const goal of goals) {
    for (let count = 0; count < goal.remaining; count += 3) groups.push([goal.id, goal.id, goal.id]);
  }
  // The source Level 2 frame shows bunny, carrot, corn, broccoli, and egg-like
  // toy pieces. Their exact source counts are unpublished; this pool balances
  // four filler families against the 18-piece Bunny objective.
  const levelTwoSet = ['carrot', 'corn', 'broccoli', 'egg'];
  const fillers = (level === 2 ? levelTwoSet : ITEM_TYPES.map((item) => item.id)).filter((id) => !goalIds.has(id));
  const fillerGroups = (total - groups.length * 3) / 3;
  for (let index = 0; index < fillerGroups; index += 1) {
    const id = fillers[index % fillers.length];
    groups.push([id, id, id]);
  }
  const leading = groups.slice(0, 2).flat();
  const remainder = shuffle(groups.slice(2).flat(), random);
  return [...leading, ...remainder];
}

function sourceFittedLevelTwo(random) {
  const visible = Object.entries(LEVEL_TWO_SOURCE_FAMILIES).flatMap(([typeId, points]) => points.map((point) => ({ typeId, point })));
  const visibleCounts = Object.fromEntries(Object.keys(LEVEL_TWO_SOURCE_FAMILIES).map((id) => [id, LEVEL_TWO_SOURCE_FAMILIES[id].length]));
  const totalCounts = { bunny: 18, carrot: 12, corn: 12, broccoli: 12, egg: 9 };
  const hiddenTypes = [];
  for (const [typeId, total] of Object.entries(totalCounts)) {
    for (let index = visibleCounts[typeId]; index < total; index += 1) hiddenTypes.push(typeId);
  }
  shuffle(hiddenTypes, random);
  const hiddenParents = visible.filter((_, index) => index % 2 === 0);
  const sourceObject = (typeId, point, layer, id) => ({
    id, typeId, layer,
    sourcePoint: point,
    row: point[1] / 48,
    col: point[0] / 42,
    tilt: Math.round((random() - .5) * 36),
    visualScale: .88 + random() * .24,
    taken: false, gone: false
  });
  const front = visible.map(({ typeId, point }, index) => sourceObject(typeId, point, 1, index));
  const rear = hiddenTypes.map((typeId, index) => {
    const [x, y] = hiddenParents[index].point;
    const point = [x + Math.sign(147 - x) * 12, y + Math.sign(380 - y) * 8];
    return sourceObject(typeId, point, 0, front.length + index);
  });
  return [...front, ...rear];
}

function beginLevel() {
  closeModal();
  stopTimer();
  state.processing = false;
  state.timePaused = false;
  state.tray = [];
  state.arrivingIds.clear();
  state.matched = 0;
  state.combo = 0;
  state.lastMatchAt = 0;
  state.timeLeft = 300;
  state.highlighted = [];
  const random = state.level === 2 ? seededRandom(0x0998EA88) : Math.random;
  state.goals = levelGoals(state.level);
  ui.game.classList.toggle('level-two-mode', state.level === 2);
  if (state.level === 2) {
    state.shape = { rows: 1, cols: 1, layers: [{ rows: 1, cols: 1, row: 0, col: 0, layer: 0 }, { rows: 1, cols: 1, row: 0, col: 0, layer: 1 }] };
    state.objects = sourceFittedLevelTwo(random);
  } else {
    state.shape = boardShape(state.level);
    let cells = createCells(state.shape);
    if (state.level > 1) {
      const surface = shuffle(cells.filter((cell) => cell.layer === 1), random);
      cells = [...surface, ...cells.filter((cell) => cell.layer !== 1)];
    }
    const pieces = createPieces(state.goals, cells.length, state.level, random);
    state.objects = cells.map((cell, index) => ({
      id: index, ...cell, typeId: pieces[index], taken: false, gone: false,
      tilt: Math.round((random() - .5) * 14),
      jitterX: state.level > 1 ? (random() - .5) * .14 : 0,
      jitterY: state.level > 1 ? (random() - .5) * .12 : 0,
      visualScale: 1
    }));
  }
  ui.home.hidden = true;
  ui.game.hidden = false;
  updateHUD();
  renderGoals();
  renderTray();
  renderBoard();
  audio.unlock();
  audio.startMusic();
  startTimer();
  if (state.level === 1 && !state.tutorialSeen) showTutorialCoach(1);
  else hideTutorialCoach(false);
  saveState();
}

function updateHUD() {
  ui.level.textContent = String(state.level);
  ui.hintCount.textContent = String(state.hintCount);
  ui.gloveCount.textContent = String(state.gloveCount);
  ui.shuffleCount.textContent = String(state.shuffleCount);
  ui.timeCount.textContent = String(state.timeCount);
  updateBoosters();
  updateTimerText();
}

function updateBoosters() {
  const unlockedAt = { hint: 3, glove: 5, shuffle: 7, time: 9 };
  for (const button of ui.boosters.querySelectorAll('[data-booster]')) {
    const kind = button.dataset.booster;
    const locked = state.level < unlockedAt[kind];
    button.classList.toggle('is-locked', locked);
    if (locked) {
      button.querySelector('.booster-icon').textContent = '♙';
      button.querySelector('small').textContent = `Lv.${unlockedAt[kind]}`;
    } else {
      const icon = { hint: '🔍', glove: '🧤', shuffle: '↻', time: '⏱' }[kind];
      button.querySelector('.booster-icon').textContent = icon;
      button.querySelector('small').textContent = { hint: 'Hint', glove: 'Glove', shuffle: 'Shuffle', time: '+20s' }[kind];
    }
  }
}

function renderGoals() {
  ui.goals.replaceChildren();
  for (const goal of state.goals) {
    const chip = document.createElement('div');
    chip.className = `goal-chip${goal.remaining === 0 ? ' is-done' : ''}`;
    chip.setAttribute('aria-label', `${type(goal.id).label}: ${goal.remaining} left`);
    chip.append(itemVisual(goal.id, 'goal-emoji'));
    const count = document.createElement('b');
    count.className = 'goal-count';
    count.textContent = String(goal.remaining);
    chip.append(count);
    ui.goals.appendChild(chip);
  }
}

function isCovered(object) {
  return state.objects.some((other) => {
    if (other.gone || other.taken || other.layer <= object.layer) return false;
    if (object.sourcePoint && other.sourcePoint) {
      return Math.abs(other.sourcePoint[0] - object.sourcePoint[0]) < 37 && Math.abs(other.sourcePoint[1] - object.sourcePoint[1]) < 42;
    }
    return Math.abs(other.row - object.row) < .86 && Math.abs(other.col - object.col) < .86;
  });
}

function isAvailable(object) { return !object.gone && !object.taken && !isCovered(object); }

function renderBoard() {
  if (ui.game.hidden || !state.shape) return;
  const rect = ui.stage.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const shellRect = ui.game.getBoundingClientRect();
  const sourceMapped = state.level === 2 && state.objects.length === 63 && state.objects.every((object) => Array.isArray(object.sourcePoint));
  const maxLayer = Math.max(...state.shape.layers.map((layer) => layer.layer));
  const levelOneGrid = state.level === 1 && state.shape.rows === 3 && state.shape.cols === 3;
  const spacingX = levelOneGrid ? 2.4 : .86;
  const spacingY = levelOneGrid ? 2.44 : state.level === 2 ? .95 : 1;
  const widthInset = levelOneGrid ? 60 : state.level === 2 ? 10 : 30;
  const widthLimit = (rect.width - widthInset - maxLayer * 5) / ((state.shape.cols - 1) * spacingX + 1);
  const heightLimit = (rect.height - 28 - maxLayer * 6) / ((state.shape.rows - 1) * spacingY + 1);
  const scaleX = shellRect.width / 294;
  const scaleY = shellRect.height / 640;
  const tileWidth = sourceMapped ? 42.22 * scaleX : Math.min(levelOneGrid ? 52 : 64, widthLimit, heightLimit);
  const tileHeight = sourceMapped ? 47.55 * scaleY : tileWidth;
  const stepX = tileWidth * spacingX;
  const stepY = tileWidth * spacingY;
  state.tileWidth = tileWidth;
  const width = sourceMapped ? rect.width : (state.shape.cols - 1) * stepX + tileWidth + maxLayer * 5;
  const height = sourceMapped ? rect.height : (state.shape.rows - 1) * stepY + tileWidth + maxLayer * 6;
  ui.pile.style.width = `${width}px`;
  ui.pile.style.height = `${height}px`;
  ui.pile.classList.toggle('level-one-pile', levelOneGrid);
  ui.pile.classList.toggle('level-two-pile', state.level === 2 && !sourceMapped);
  ui.pile.classList.toggle('level-two-source-map', sourceMapped);
  ui.pile.style.left = sourceMapped ? '0px' : '';
  ui.pile.style.top = sourceMapped ? '0px' : '';
  ui.pile.style.transform = sourceMapped ? 'none' : '';
  ui.pile.replaceChildren();
  const shown = state.objects.filter((object) => !object.gone);
  for (const object of shown) {
    const available = isAvailable(object);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `object-item${available ? ' is-available' : ' is-covered'}${state.highlighted.includes(object.id) ? ' is-hinted' : ''}`;
    button.setAttribute('aria-label', `${type(object.typeId).label}${available ? ', available' : ', covered'}`);
    button.dataset.objectId = String(object.id);
    button.dataset.layer = String(object.layer);
    if (sourceMapped) button.dataset.sourcePoint = object.sourcePoint.join(',');
    button.style.width = `${tileWidth}px`;
    button.style.height = `${tileHeight}px`;
    if (sourceMapped) {
      const [sourceX, sourceY] = object.sourcePoint;
      const x = shellRect.left + sourceX * scaleX;
      const y = shellRect.top + sourceY * scaleY;
      button.style.left = `${x - rect.left - tileWidth / 2}px`;
      button.style.top = `${y - rect.top - tileHeight / 2}px`;
      button.style.zIndex = String(object.layer * 100000 + Math.round(sourceY * 1000) + Math.round(sourceX * 10));
    } else {
      button.style.left = `${object.col * stepX + object.layer * 5 + object.jitterX * tileWidth}px`;
      button.style.top = `${object.row * stepY - object.layer * 6 + object.jitterY * tileWidth}px`;
      button.style.zIndex = String(object.layer * 1000 + object.row * 20 + object.col);
    }
    button.style.setProperty('--tilt', `${object.tilt}deg`);
    button.style.setProperty('--item-scale', String(object.visualScale || 1));
    button.appendChild(itemVisual(object.typeId, 'object-emoji'));
    button.addEventListener('click', () => pickObject(object.id));
    ui.pile.appendChild(button);
  }
}

function renderTray() {
  ui.bar.replaceChildren();
  for (let index = 0; index < 7; index += 1) {
    const slot = document.createElement('div');
    slot.className = `collection-slot${state.tray[index] ? ' has-item' : ''}`;
    slot.setAttribute('role', 'listitem');
    if (state.tray[index]) {
      const trayItem = state.tray[index];
      const item = itemVisual(trayItem.typeId, 'slot-emoji');
      if (state.arrivingIds.has(trayItem.id)) item.classList.add('is-arriving');
      if (state.clearingIds?.includes(state.tray[index].id)) item.classList.add('is-clearing');
      slot.appendChild(item);
    }
    ui.bar.appendChild(slot);
  }
}

function pickObject(id) {
  if (state.processing || state.timePaused) return;
  const object = state.objects.find((item) => item.id === id);
  if (!object || object.gone || object.taken) return;
  if (!isAvailable(object)) {
    showToast('Clear the items on top first.');
    audio.playBlocked();
    if (state.vibration && navigator.vibrate) navigator.vibrate(14);
    return;
  }
  const sourceElement = ui.pile.querySelector(`[data-object-id="${id}"]`);
  const sourceRect = sourceElement?.getBoundingClientRect();
  object.taken = true;
  object.gone = true;
  state.arrivingIds.add(object.id);
  state.tray.push({ id: object.id, typeId: object.typeId });
  const goal = state.goals.find((item) => item.id === object.typeId);
  if (goal) {
    goal.remaining = Math.max(0, goal.remaining - 1);
    renderGoals();
  }
  audio.playPick();
  if (state.vibration && navigator.vibrate) navigator.vibrate(8);
  renderBoard();
  renderTray();
  if (sourceRect) animatePickToTray(object, sourceRect, state.tray.length - 1);
  else state.arrivingIds.delete(object.id);

  const matchingItems = state.tray.filter((item) => item.typeId === object.typeId);
  if (matchingItems.length >= 3) {
    completeTriple(matchingItems.slice(0, 3));
  } else if (state.tray.length >= 7) {
    window.setTimeout(() => showFail('The bar is full'), 300);
  }
}

function animatePickToTray(object, sourceRect, trayIndex) {
  const target = ui.bar.children[trayIndex];
  if (!target) {
    state.arrivingIds.delete(object.id);
    renderTray();
    return;
  }
  const targetRect = target.getBoundingClientRect();
  const startX = sourceRect.left + sourceRect.width / 2;
  const startY = sourceRect.top + sourceRect.height / 2;
  const endX = targetRect.left + targetRect.width / 2;
  const endY = targetRect.top + targetRect.height / 2;
  const flight = document.createElement('span');
  flight.className = 'pick-flight';
  flight.setAttribute('aria-hidden', 'true');
  flight.style.left = `${sourceRect.left}px`;
  flight.style.top = `${sourceRect.top}px`;
  flight.style.width = `${sourceRect.width}px`;
  flight.style.height = `${sourceRect.height}px`;
  flight.style.setProperty('--flight-x', `${endX - startX}px`);
  flight.style.setProperty('--flight-y', `${endY - startY}px`);
  flight.style.setProperty('--flight-mid-x', `${(endX - startX) * 0.52}px`);
  flight.style.setProperty('--flight-mid-y', `${(endY - startY) * 0.52 - 18}px`);
  flight.style.setProperty('--flight-scale', '0.56');
  flight.style.setProperty('--tilt', `${object.tilt}deg`);
  flight.appendChild(itemVisual(object.typeId, 'pick-flight-art'));
  document.body.appendChild(flight);
  const finish = () => {
    if (!flight.isConnected) return;
    flight.remove();
    state.arrivingIds.delete(object.id);
    renderTray();
  };
  flight.addEventListener('animationend', finish, { once: true });
  window.setTimeout(finish, 550);
}

function completeTriple(triple) {
  state.processing = true;
  state.clearingIds = triple.map((item) => item.id);
  const now = performance.now();
  state.combo = now - state.lastMatchAt < 3100 ? state.combo + 1 : 1;
  state.lastMatchAt = now;
  const points = 60 + Math.max(0, state.combo - 1) * 25;
  audio.playTriple(state.combo);
  if (state.vibration && navigator.vibrate) navigator.vibrate(state.combo > 1 ? [10,18,10] : 16);
  renderTray();
  if (state.combo >= 2) showCombo();
  showScore(points);
  if (state.combo >= 2) burstSparks();
  window.setTimeout(() => {
    const clearedIds = new Set(triple.map((item) => item.id));
    state.tray = state.tray.filter((item) => !clearedIds.has(item.id));
    state.clearingIds = [];
    state.matched += 1;
    renderGoals();
    renderTray();
    saveState();
    state.processing = false;
    if (state.level === 1 && state.tutorialStage === 1) {
      showTutorialCoach(2);
      state.tutorialTimer = window.setTimeout(() => hideTutorialCoach(true), 3200);
    }
    if (state.goals.every((goal) => goal.remaining === 0)) {
      hideTutorialCoach(true);
      window.setTimeout(showWin, 260);
    }
  }, 350);
}

function showScore(points) {
  const score = document.createElement('span');
  score.className = 'float-score';
  score.textContent = `+${points}`;
  score.style.left = `${38 + Math.random() * 24}%`;
  score.style.top = `${43 + Math.random() * 12}%`;
  ui.floatLayer.appendChild(score);
  window.setTimeout(() => score.remove(), 800);
}

function showCombo() {
  ui.combo.textContent = state.combo >= 2 ? `Combo ${state.combo}` : 'Triple!';
  ui.combo.classList.remove('show');
  void ui.combo.offsetWidth;
  ui.combo.classList.add('show');
  window.setTimeout(() => ui.combo.classList.remove('show'), 900);
}

function burstSparks() {
  const colors = ['#ffe66b', '#f88bd5', '#83ddff', '#c1ff88'];
  for (let index = 0; index < 18; index += 1) {
    const spark = document.createElement('i');
    spark.className = 'spark';
    spark.style.left = `${18 + Math.random() * 64}%`;
    spark.style.top = `${33 + Math.random() * 35}%`;
    spark.style.setProperty('--spark', colors[index % colors.length]);
    spark.style.setProperty('--dx', `${Math.round((Math.random() - .5) * 120)}px`);
    spark.style.setProperty('--dy', `${Math.round((Math.random() - .5) * 120)}px`);
    ui.stage.appendChild(spark);
    window.setTimeout(() => spark.remove(), 720);
  }
}

function availableGroups() {
  const available = state.objects.filter((object) => isAvailable(object));
  const grouped = new Map();
  available.forEach((object) => grouped.set(object.typeId, [...(grouped.get(object.typeId) || []), object]));
  return [...grouped.values()].filter((group) => group.length >= 3);
}

function useBooster(kind) {
  if (state.processing || state.timePaused) return;
  const unlockLevel = { hint: 3, glove: 5, shuffle: 7, time: 9 }[kind];
  if (state.level < unlockLevel) { showToast(`Unlocks at Level ${unlockLevel}`); audio.playBlocked(); return; }
  const countKey = { hint: 'hintCount', glove: 'gloveCount', shuffle: 'shuffleCount', time: 'timeCount' }[kind];
  if (state[countKey] <= 0) { showToast('No boosters left.'); return; }
  if (kind === 'hint') {
    const group = availableGroups().sort((a, b) => {
      const aGoal = state.goals.some((goal) => goal.id === a[0].typeId && goal.remaining > 0) ? 1 : 0;
      const bGoal = state.goals.some((goal) => goal.id === b[0].typeId && goal.remaining > 0) ? 1 : 0;
      return bGoal - aGoal;
    })[0];
    if (!group) { showToast('No open triple.'); return; }
    state[countKey] -= 1;
    state.highlighted = group.slice(0, 3).map((object) => object.id);
    window.clearTimeout(state.hintTimer);
    state.hintTimer = window.setTimeout(() => { state.highlighted = []; renderBoard(); }, 1500);
    audio.playHint();
    renderBoard();
  } else if (kind === 'glove') {
    if (!state.tray.length) { showToast('The collection bar is empty.'); return; }
    const removed = state.tray.pop();
    const object = state.objects.find((item) => item.id === removed.id);
    if (object) { object.taken = false; object.gone = false; }
    state[countKey] -= 1;
    audio.playGlove();
    renderBoard();
    renderTray();
    showToast('Last item returned to the pile.');
  } else if (kind === 'shuffle') {
    const remaining = state.objects.filter((object) => !object.taken && !object.gone);
    const typeIds = shuffle(remaining.map((object) => object.typeId));
    remaining.forEach((object, index) => { object.typeId = typeIds[index]; });
    state[countKey] -= 1;
    audio.playShuffle();
    renderBoard();
    showToast('The pile has been shuffled.');
  } else {
    state.timeLeft += 20;
    state[countKey] -= 1;
    audio.playTime();
    updateTimerText();
    showToast('20 seconds added.');
  }
  updateHUD();
  saveState();
}

function startTimer() {
  stopTimer();
  state.timerId = window.setInterval(() => {
    if (state.timePaused || ui.game.hidden) return;
    state.timeLeft = Math.max(0, state.timeLeft - 1);
    updateTimerText();
    if (state.timeLeft <= 0) showFail('Time ran out');
  }, 1000);
}

function stopTimer() {
  if (state.timerId) window.clearInterval(state.timerId);
  state.timerId = 0;
}

function updateTimerText() {
  const minutes = Math.floor(state.timeLeft / 60);
  const seconds = state.timeLeft % 60;
  ui.timer.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  ui.timerPill.classList.toggle('is-low', state.timeLeft <= 30);
}

function showModal(target, pause = true) {
  for (const modal of [ui.settings, ui.result, ui.fail, ui.levelSelect]) modal.hidden = modal !== target;
  ui.modalLayer.setAttribute('aria-hidden', 'false');
  ui.modalLayer.classList.toggle('is-level-select', target === ui.levelSelect);
  state.timePaused = pause;
}

function closeModal() {
  ui.modalLayer.setAttribute('aria-hidden', 'true');
  ui.modalLayer.classList.remove('is-level-select');
  for (const modal of [ui.settings, ui.result, ui.fail, ui.levelSelect]) modal.hidden = true;
  state.timePaused = false;
}

function showTutorialCoach(stage) {
  state.tutorialStage = stage;
  ui.game.classList.add('has-tutorial');
  ui.stage.classList.add('has-tutorial');
  window.clearTimeout(state.tutorialTimer);
  ui.tutorialCoach.textContent = stage === 1
    ? 'Collect 3 identical items\nto eliminate.'
    : 'Collect every goal item before\ntime runs out.';
  ui.tutorialCoach.hidden = false;
  ui.tutorialCoach.classList.remove('is-visible');
  void ui.tutorialCoach.offsetWidth;
  ui.tutorialCoach.classList.add('is-visible');
}

function hideTutorialCoach(markSeen) {
  window.clearTimeout(state.tutorialTimer);
  state.tutorialTimer = 0;
  state.tutorialStage = 0;
  ui.tutorialCoach.hidden = true;
  ui.tutorialCoach.classList.remove('is-visible');
  ui.game.classList.remove('has-tutorial');
  ui.stage.classList.remove('has-tutorial');
  if (markSeen) {
    state.tutorialSeen = true;
    saveState();
  }
}

function showToast(message) {
  ui.toast.textContent = message;
  ui.toast.classList.add('show');
  window.clearTimeout(state.toastTimer);
  state.toastTimer = window.setTimeout(() => ui.toast.classList.remove('show'), 1500);
}

function showWin() {
  hideTutorialCoach(true);
  state.timePaused = true;
  stopTimer();
  const stars = state.timeLeft >= 60 ? 3 : state.timeLeft >= 25 ? 2 : 1;
  ui.stars.textContent = `${'★ '.repeat(stars)}${'☆ '.repeat(3 - stars)}`;
  ui.resultTime.textContent = ui.timer.textContent;
  audio.playWin();
  showModal(ui.result, true);
}

function showFail(message) {
  if (ui.game.hidden || !ui.fail.hidden) return;
  hideTutorialCoach(false);
  state.timePaused = true;
  stopTimer();
  document.getElementById('failTitle').textContent = message;
  audio.playFail();
  showModal(ui.fail, true);
}

function returnHome() {
  hideTutorialCoach(false);
  closeModal();
  stopTimer();
  ui.game.hidden = true;
  ui.home.hidden = false;
  state.timePaused = false;
  state.processing = false;
  saveState();
}

function continueToNextLevel() {
  state.level += 1;
  saveState();
  ui.levelSelectTitle.textContent = `Level ${state.level}`;
  showModal(ui.levelSelect, true);
}

ui.home.addEventListener('click', (event) => {
  if (event.target.closest('button') && event.target.closest('button') !== ui.play) return;
  audio.unlock();
  beginLevel();
});
ui.settingsButton.addEventListener('click', () => { audio.unlock(); showModal(ui.settings, true); });
ui.resultContinue.addEventListener('click', continueToNextLevel);
document.getElementById('levelSelectPlay').addEventListener('click', beginLevel);
document.getElementById('levelSelectClose').addEventListener('click', returnHome);
ui.retry.addEventListener('click', beginLevel);
ui.failHome.addEventListener('click', returnHome);
ui.homeFromSettings.addEventListener('click', returnHome);
ui.musicToggle.addEventListener('click', () => {
  state.music = !state.music;
  audio.setMusicEnabled(state.music);
  ui.musicToggle.setAttribute('aria-pressed', String(state.music));
  ui.musicToggle.classList.toggle('is-off', !state.music);
  saveState();
});
ui.soundToggle.addEventListener('click', () => {
  state.sound = !state.sound;
  audio.setEffectsEnabled(state.sound);
  ui.soundToggle.setAttribute('aria-pressed', String(state.sound));
  ui.soundToggle.classList.toggle('is-off', !state.sound);
  saveState();
});
ui.vibrationToggle.addEventListener('click', () => {
  state.vibration = !state.vibration;
  ui.vibrationToggle.setAttribute('aria-pressed', String(state.vibration));
  ui.vibrationToggle.classList.toggle('is-off', !state.vibration);
  saveState();
});
ui.boosters.addEventListener('click', (event) => {
  const button = event.target.closest('[data-booster]');
  if (button) useBooster(button.dataset.booster);
});
for (const button of document.querySelectorAll('[data-close]')) button.addEventListener('click', closeModal);
ui.modalLayer.addEventListener('click', (event) => { if (event.target === ui.modalLayer) { if (!ui.levelSelect.hidden) returnHome(); else closeModal(); } });
window.addEventListener('resize', renderBoard, { passive: true });
window.addEventListener('orientationchange', () => window.setTimeout(renderBoard, 120), { passive: true });

loadState();
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));

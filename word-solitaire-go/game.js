import { WordSolitaireAudio } from './audio.js';

const SAVE_KEY = 'coke-hungry-word-solitaire-go-v1';
const CATEGORIES = [
  { id: 'SEA_LIFE', name: 'Sea life', words: ['SEAHORSE', 'WHALE', 'CORAL', 'SHARK', 'TIDE'] },
  { id: 'NUMBERS', name: 'Numbers', words: ['HUNDRED', 'THOUSAND', 'MILLION'] },
  { id: 'FRUITS', words: ['APPLE', 'PEAR', 'PLUM', 'KIWI'] },
  { id: 'MUSIC', words: ['PIANO', 'DRUM', 'FLUTE', 'VIOLIN'] },
  { id: 'OCEAN', name: 'Ocean', words: ['WHALE', 'CORAL', 'SHARK', 'TIDE', 'OCTOPUS', 'SEAL'] },
  { id: 'KITCHEN', name: 'Kitchen', words: ['STOVE', 'COW', 'KETTLE', 'LADLE', 'OVEN', 'WHISK'] },
  { id: 'WEATHER', words: ['STORM', 'BREEZE', 'FROST', 'RAIN'] },
  { id: 'SPORTS', words: ['TENNIS', 'SOCCER', 'GOLF', 'RUGBY'] },
  { id: 'PLANETS', words: ['MARS', 'VENUS', 'SATURN', 'EARTH'] },
  { id: 'FLOWERS', name: 'Flowers', words: ['ROSE', 'TULIP', 'DAISY', 'ORCHID', 'HIBISCUS'] },
  { id: 'COLORS', words: ['CRIMSON', 'INDIGO', 'AMBER', 'TEAL'] },
  { id: 'ANIMALS', name: 'Animals', words: ['COW', 'BEAR', 'OTTER', 'FALCON', 'PANDA', 'ZEBRA', 'RABBIT'] },
  { id: 'CAMPING', name: 'Camping', words: ['TENT', 'LANTERN', 'CAMPFIRE', 'COMPASS', 'BACKPACK'] },
  { id: 'MAKEUP', name: 'Makeup', words: ['LIPSTICK', 'MASCARA', 'BLUSH', 'POWDER', 'EYELINER', 'LIPGLOSS'] },
  { id: 'DRINKS', name: 'Drinks', words: ['TEA', 'COFFEE', 'JUICE', 'WATER', 'SODA', 'MILK'] },
  { id: 'LANDMARKS', name: 'Landmark', words: ['SCHOOL', 'TOWER', 'BRIDGE', 'CASTLE', 'MUSEUM', 'TEMPLE'] },
  { id: 'BIRDS', name: 'Birds', words: ['FLAMINGO', 'ROBIN', 'EAGLE', 'PARROT', 'SWAN', 'OWL', 'CRANE', 'HERON'] },
  { id: 'GEMS', words: ['RUBY', 'OPAL', 'JADE', 'GARNET'] },
  { id: 'DESSERTS', words: ['DONUT', 'ECLAIR', 'GELATO', 'TART'] },
  { id: 'TOOLS', words: ['HAMMER', 'WRENCH', 'CHISEL', 'PLIERS'] },
  { id: 'FABRICS', words: ['SILK', 'DENIM', 'VELVET', 'LINEN'] },
  { id: 'VEHICLES', words: ['COUPE', 'TRUCK', 'SCOOTER', 'FERRY'] },
  { id: 'INSECTS', words: ['BEETLE', 'MOTH', 'ANT', 'FIREFLY'] }
];
const CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map((category) => [category.id, category]));
const LEVEL_SETS = [
  ['SEA_LIFE', 'NUMBERS', 'FLOWERS'], ['KITCHEN', 'ANIMALS', 'CAMPING', 'MAKEUP'],
  ['OCEAN', 'DRINKS', 'LANDMARKS', 'BIRDS'], ['GEMS', 'DESSERTS', 'TOOLS', 'FABRICS'],
  ['VEHICLES', 'INSECTS', 'OCEAN', 'FRUITS'], ['MUSIC', 'KITCHEN', 'ANIMALS', 'COLORS']
];

const ui = {
  level: document.getElementById('levelValue'), movesPill: document.getElementById('movesPill'), moves: document.getElementById('movesValue'),
  stock: document.getElementById('stockSlot'), stockCount: document.getElementById('stockCount'), waste: document.getElementById('wasteSlot'),
  foundations: document.getElementById('foundationGrid'), tableau: document.getElementById('tableau'), instruction: document.getElementById('instructionStrip'),
  undo: document.getElementById('undoButton'), hint: document.getElementById('hintButton'), joker: document.getElementById('jokerButton'), jokerCount: document.getElementById('jokerCount'),
  draw: document.getElementById('drawButton'), toast: document.getElementById('toast'), modalLayer: document.getElementById('modalLayer'),
  win: document.getElementById('winModal'), fail: document.getElementById('failModal'), settingsModal: document.getElementById('settingsModal'), helpModal: document.getElementById('helpModal'),
  wonLevel: document.getElementById('wonLevel'), wonMoves: document.getElementById('wonMoves'), next: document.getElementById('nextButton'),
  extra: document.getElementById('extraMovesButton'), retry: document.getElementById('retryButton'), settings: document.getElementById('settingsButton'), help: document.getElementById('helpButton'),
  soundToggle: document.getElementById('soundToggle'), musicToggle: document.getElementById('musicToggle'), autoHintToggle: document.getElementById('autoHintToggle'), restart: document.getElementById('restartCurrentButton')
};

const audio = new WordSolitaireAudio();
const state = {
  level: 1, movesLeft: 26, jokers: 2, stock: [], waste: [], foundations: [], tableau: [[], [], [], []],
  selected: null, hintIds: [], hintedFoundation: -1, history: [], ended: false, bonusUsed: false,
  music: true, sound: true, autoHints: true, hintSource: null, toastTimer: 0, hintTimer: 0, idleHintTimer: 0, animateCardIds: new Set(), flippedCardIds: new Set(), animateFoundation: -1, animationTimer: 0
};

function shuffle(items, random = Math.random) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [result[index], result[swap]] = [result[swap], result[index]];
  }
  return result;
}

function levelRandom(level, groups) {
  let seed = 2166136261 ^ level;
  for (const character of groups.join('|')) {
    seed ^= character.charCodeAt(0);
    seed = Math.imul(seed, 16777619);
  }
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6d2b79f5) >>> 0;
    let mixed = value;
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

function copyCard(card) { return { ...card }; }

function displayText(text) {
  return String(text).toLocaleLowerCase('en-US').replace(/(^|\s)\S/g, (character) => character.toLocaleUpperCase('en-US'));
}

function categoryName(groupId) {
  return CATEGORY_BY_ID[groupId]?.name || displayText(groupId);
}

function categorySize(groupId) {
  return CATEGORY_BY_ID[groupId].words.length;
}

function emptyFoundationFor(groupId) {
  const groups = levelRules(state.level).groups;
  return state.foundations.findIndex((foundation, index) => !foundation.groupId && groups[index] === groupId);
}

function makeArtwork(kind) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.classList.add('card-art', `${kind}-art`);
  svg.setAttribute('viewBox', '0 0 64 64');
  svg.setAttribute('aria-hidden', 'true');
  if (kind === 'seahorse') {
    const body = document.createElementNS(svg.namespaceURI, 'path');
    body.setAttribute('d', 'M37 6c-9 0-16 7-16 16 0 4 2 7 5 9-7 5-10 13-8 20 1 6 6 9 12 8 5-1 8-4 8-8 0-3-2-5-5-5 6-3 10-8 10-14 0-5-3-9-7-12 2-2 5-3 9-3-1-6-4-11-8-11Z');
    body.setAttribute('fill', '#43bfd0');
    body.setAttribute('stroke', '#27899e');
    body.setAttribute('stroke-width', '2');
    const eye = document.createElementNS(svg.namespaceURI, 'circle');
    eye.setAttribute('cx', '37'); eye.setAttribute('cy', '16'); eye.setAttribute('r', '1.8'); eye.setAttribute('fill', '#244c69');
    svg.append(body, eye);
  } else {
    const stem = document.createElementNS(svg.namespaceURI, 'path');
    stem.setAttribute('d', 'M32 31v25m0-10c-8-8-13-6-16-3 5 7 10 8 16 8m0-12c7-8 13-6 16-3-4 7-9 8-16 8');
    stem.setAttribute('fill', 'none'); stem.setAttribute('stroke', '#55a76a'); stem.setAttribute('stroke-width', '4'); stem.setAttribute('stroke-linecap', 'round');
    const colors = kind === 'hibiscus' ? ['#ef4d52', '#f06a59', '#e9424c', '#f58a62', '#df3d53'] : ['#d176d9', '#f29ac5', '#e279cb', '#d85bbd', '#f1b0d6'];
    const petals = [];
    for (let index = 0; index < 5; index += 1) {
      const angle = (Math.PI * 2 * index) / 5 - Math.PI / 2;
      const petal = document.createElementNS(svg.namespaceURI, 'ellipse');
      petal.setAttribute('cx', String(32 + Math.cos(angle) * 10)); petal.setAttribute('cy', String(25 + Math.sin(angle) * 10));
      petal.setAttribute('rx', '7'); petal.setAttribute('ry', '10'); petal.setAttribute('fill', colors[index]); petal.setAttribute('stroke', '#b94d76'); petal.setAttribute('stroke-width', '.8');
      petal.setAttribute('transform', `rotate(${index * 72} ${petal.getAttribute('cx')} ${petal.getAttribute('cy')})`); petals.push(petal);
    }
    const center = document.createElementNS(svg.namespaceURI, 'circle'); center.setAttribute('cx', '32'); center.setAttribute('cy', '25'); center.setAttribute('r', '5'); center.setAttribute('fill', '#f7d04b');
    svg.append(stem, ...petals, center);
  }
  return svg;
}

function artworkKind(word) {
  if (word === 'SEAHORSE') return 'seahorse';
  if (word === 'HIBISCUS') return 'hibiscus';
  if (['ROSE', 'TULIP', 'DAISY', 'ORCHID'].includes(word)) return 'flower';
  return '';
}

function loadPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    if (Number.isFinite(saved.level)) state.level = Math.max(1, Math.floor(saved.level));
    state.sound = saved.sound !== false;
    state.music = saved.music !== false;
    state.autoHints = saved.autoHints !== false;
  } catch {}
  audio.setEffectsEnabled(state.sound);
  audio.setMusicEnabled(state.music);
  syncAudioToggles();
}

function savePreferences() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ level: state.level, sound: state.sound, music: state.music, autoHints: state.autoHints })); } catch {}
}

function syncAudioToggles() {
  for (const [button, enabled] of [[ui.soundToggle, state.sound], [ui.musicToggle, state.music]]) {
    button.setAttribute('aria-pressed', String(enabled));
    button.querySelector('i').textContent = enabled ? 'ON' : 'OFF';
  }
  ui.autoHintToggle.setAttribute('aria-pressed', String(state.autoHints));
  ui.autoHintToggle.querySelector('i').textContent = state.autoHints ? 'ON' : 'OFF';
}

function levelRules(level) {
  const groups = LEVEL_SETS[(level - 1) % LEVEL_SETS.length];
  return { groups, moves: groups.length === 3 ? 26 : 36, columnCounts: groups.length === 3 ? [2, 3, 3, 2] : [3, 3, 3, 3] };
}

function makeDeck(groups, level) {
  const cards = [];
  let id = 1;
  for (const group of groups) {
    cards.push({ id: id++, groupId: group, isGroup: true, text: group, faceUp: false });
    for (const word of CATEGORY_BY_ID[group].words) cards.push({ id: id++, groupId: group, isGroup: false, text: word, faceUp: false });
  }
  return shuffle(cards, levelRandom(level, groups));
}

function startLevel(level = state.level) {
  clearTimeout(state.animationTimer);
  clearTimeout(state.hintTimer);
  state.animateCardIds.clear();
  state.flippedCardIds.clear();
  state.animateFoundation = -1;
  const rules = levelRules(level);
  state.level = level;
  state.movesLeft = rules.moves;
  state.jokers = 2;
  state.ended = false;
  state.bonusUsed = false;
  state.selected = null;
  state.hintIds = [];
  state.hintedFoundation = -1;
  state.hintSource = null;
  state.history = [];
  state.foundations = rules.groups.map(() => ({ groupId: null, words: [] }));

  const deck = makeDeck(rules.groups, level);
  let cursor = 0;
  state.tableau = rules.columnCounts.map((count) => {
    const column = deck.slice(cursor, cursor + count);
    cursor += count;
    return column;
  });
  const stock = deck.slice(cursor);
  // Store instructions distinguish tableau group cards from the word-card draw pile.
  // Keep every category card in the tableau and replace any displaced word in the stock.
  for (const groupId of rules.groups) {
    if (state.tableau.some((column) => column.some((card) => card.isGroup && card.groupId === groupId))) continue;
    const stockIndex = stock.findIndex((card) => card.isGroup && card.groupId === groupId);
    if (stockIndex < 0) continue;
    let target = null;
    for (let col = 0; col < state.tableau.length && !target; col += 1) {
      const index = state.tableau[col].slice(0, -1).findIndex((card) => !card.isGroup);
      if (index >= 0) target = { col, index };
    }
    if (!target) {
      for (let col = 0; col < state.tableau.length && !target; col += 1) {
        const index = state.tableau[col].findIndex((card) => !card.isGroup);
        if (index >= 0) target = { col, index };
      }
    }
    if (!target) continue;
    const displacedWord = state.tableau[target.col][target.index];
    state.tableau[target.col][target.index] = stock[stockIndex];
    stock[stockIndex] = displacedWord;
  }
  for (const column of state.tableau) column.forEach((card) => { card.faceUp = false; });
  for (const column of state.tableau) if (column.length) column[column.length - 1].faceUp = true;

  // Give the opening position at least one visible group card, matching the store-described first action.
  if (!state.tableau.some((column) => column.at(-1)?.isGroup)) {
    let hiddenGroup = null;
    for (let col = 0; col < state.tableau.length && !hiddenGroup; col += 1) {
      const index = state.tableau[col].findIndex((card) => card.isGroup);
      if (index >= 0) hiddenGroup = { col, index };
    }
    const targetCol = state.tableau.findIndex((column) => column.length && !column.at(-1).isGroup);
    if (hiddenGroup && targetCol >= 0) {
      const target = state.tableau[targetCol];
      const groupCard = state.tableau[hiddenGroup.col][hiddenGroup.index];
      const exposedCard = target[target.length - 1];
      state.tableau[hiddenGroup.col][hiddenGroup.index] = exposedCard;
      target[target.length - 1] = groupCard;
      groupCard.faceUp = true;
      exposedCard.faceUp = false;
    }
  }
  state.stock = stock.map((card) => ({ ...card, faceUp: false }));
  state.waste = [];
  closeModal();
  renderAll();
  savePreferences();
}

function saveSnapshot() {
  state.history.push({
    movesLeft: state.movesLeft, jokers: state.jokers, bonusUsed: state.bonusUsed,
    stock: state.stock.map(copyCard), waste: state.waste.map(copyCard),
    foundations: state.foundations.map((foundation) => ({ groupId: foundation.groupId, words: [...foundation.words] })),
    tableau: state.tableau.map((column) => column.map(copyCard))
  });
  if (state.history.length > 60) state.history.shift();
}

function restoreSnapshot(snapshot) {
  state.movesLeft = snapshot.movesLeft;
  state.jokers = snapshot.jokers;
  state.bonusUsed = snapshot.bonusUsed;
  state.stock = snapshot.stock.map(copyCard);
  state.waste = snapshot.waste.map(copyCard);
  state.foundations = snapshot.foundations.map((foundation) => ({ groupId: foundation.groupId, words: [...foundation.words] }));
  state.tableau = snapshot.tableau.map((column) => column.map(copyCard));
  state.selected = null;
  state.hintIds = [];
  state.hintedFoundation = -1;
  state.hintSource = null;
}

function toast(message, duration = 1650) {
  ui.toast.textContent = message;
  ui.toast.classList.add('show');
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => ui.toast.classList.remove('show'), duration);
}

function setModal(modal) {
  for (const card of [ui.win, ui.fail, ui.settingsModal, ui.helpModal]) card.hidden = card !== modal;
  ui.modalLayer.hidden = !modal;
  ui.modalLayer.setAttribute('aria-hidden', String(!modal));
  if (modal) {
    clearTimeout(state.idleHintTimer);
  } else {
    scheduleIdleHint();
  }
}

function closeModal() { setModal(null); }

function selectedCards() {
  if (!state.selected) return [];
  if (state.selected.loc === 'waste') return state.waste.length ? [state.waste[state.waste.length - 1]] : [];
  const column = state.tableau[state.selected.col];
  if (!column || !column[state.selected.index]) return [];
  const run = column.slice(state.selected.index);
  const first = run[0];
  if (first.isGroup) return run.length === 1 ? run : [];
  if (run.every((card) => card.faceUp && !card.isGroup && card.groupId === first.groupId)) return run;
  return run.length === 1 && first.faceUp ? run : [];
}

function canUseFoundation(foundationIndex, cards = selectedCards()) {
  if (!cards.length) return false;
  const foundation = state.foundations[foundationIndex];
  const first = cards[0];
  if (first.isGroup) return cards.length === 1 && !foundation.groupId && levelRules(state.level).groups[foundationIndex] === first.groupId;
  return foundation.groupId === first.groupId && foundation.words.length + cards.length <= categorySize(foundation.groupId) && cards.every((card) => !card.isGroup && card.groupId === foundation.groupId);
}

function canMoveToColumn(columnIndex, cards = selectedCards()) {
  if (!cards.length || !state.tableau[columnIndex]) return false;
  if (state.selected?.loc === 'tableau' && state.selected.col === columnIndex) return false;
  const destination = state.tableau[columnIndex];
  if (!destination.length) return true;
  const top = destination[destination.length - 1];
  if (!top.faceUp) return false;
  const first = cards[0];
  return !first.isGroup && first.groupId === top.groupId;
}

function flipNewTops() {
  const revealed = [];
  for (const column of state.tableau) {
    const top = column[column.length - 1];
    if (top && !top.faceUp) {
      top.faceUp = true;
      revealed.push(top.id);
      audio.play('flip');
    }
  }
  return revealed;
}

function finishMove({ sound = 'place', check = true, animateIds = [], foundationIndex = -1 } = {}) {
  state.movesLeft = Math.max(0, state.movesLeft - 1);
  state.selected = null;
  state.hintIds = [];
  state.hintedFoundation = -1;
  state.hintSource = null;
  document.querySelectorAll('.arriving,.revealed,.foundation-slot.changed').forEach((element) => element.classList.remove('arriving', 'revealed', 'changed'));
  clearTimeout(state.animationTimer);
  state.animateCardIds = new Set(animateIds);
  state.flippedCardIds = new Set(flipNewTops());
  state.animateFoundation = foundationIndex;
  audio.play(sound);
  renderAll();
  state.animationTimer = setTimeout(() => {
    document.querySelectorAll('.arriving,.revealed,.foundation-slot.changed').forEach((element) => element.classList.remove('arriving', 'revealed', 'changed'));
    state.animateCardIds.clear();
    state.flippedCardIds.clear();
    state.animateFoundation = -1;
  }, 440);
  if (check) checkRoundEnd();
}

function checkRoundEnd() {
  if (state.ended) return;
  if (state.foundations.length && state.foundations.every((foundation) => foundation.groupId && foundation.words.length === categorySize(foundation.groupId))) {
    state.ended = true;
    ui.wonLevel.textContent = String(state.level);
    ui.wonMoves.textContent = String(state.movesLeft);
    audio.play('win');
    setTimeout(() => setModal(ui.win), 320);
    return;
  }
  if (state.movesLeft <= 0) {
    state.ended = true;
    audio.play('error');
    setModal(ui.fail);
  }
}

function drawStock() {
  if (state.ended) return;
  audio.unlock();
  state.selected = null;
  state.hintIds = [];
  state.hintedFoundation = -1;
  state.hintSource = null;
  if (!state.stock.length && !state.waste.length) return toast('No cards left to draw');
  saveSnapshot();
  if (state.stock.length) {
    const card = state.stock.pop();
    card.faceUp = true;
    state.waste.push(card);
    finishMove({ sound: 'flip', animateIds: [card.id] });
  } else {
    state.stock = state.waste.reverse().map((card) => ({ ...card, faceUp: false }));
    state.waste = [];
    finishMove({ sound: 'flip' });
  }
}

function removeSelectedSource(cards) {
  if (state.selected.loc === 'waste') {
    state.waste.pop();
    return;
  }
  const column = state.tableau[state.selected.col];
  column.splice(state.selected.index, cards.length);
}

function placeOnFoundation(foundationIndex) {
  if (state.ended || !state.selected) return;
  const cards = selectedCards();
  if (!canUseFoundation(foundationIndex, cards)) {
    toast('Place the group card first, or choose its matching group');
    audio.play('error');
    return;
  }
  saveSnapshot();
  const foundation = state.foundations[foundationIndex];
  const lead = cards[0];
  removeSelectedSource(cards);
  if (lead.isGroup) {
    foundation.groupId = lead.groupId;
    toast(`${categoryName(lead.groupId)} group opened`);
  } else {
    for (const card of cards) foundation.words.push(card.text);
    if (foundation.words.length === categorySize(foundation.groupId)) toast(`${categoryName(foundation.groupId)} complete!`);
  }
  finishMove({ sound: foundation.groupId && foundation.words.length === categorySize(foundation.groupId) ? 'group' : 'place', animateIds: cards.map((card) => card.id), foundationIndex });
}

function moveToColumn(columnIndex) {
  if (state.ended || !state.selected) return false;
  const cards = selectedCards();
  if (!canMoveToColumn(columnIndex, cards)) return false;
  saveSnapshot();
  removeSelectedSource(cards);
  state.tableau[columnIndex].push(...cards.map(copyCard));
  finishMove({ sound: 'place', animateIds: cards.map((card) => card.id) });
  return true;
}

function selectCard(card, source) {
  if (state.ended || !card?.faceUp) return;
  if (state.selected && source.loc === 'tableau' && state.selected.loc === 'tableau' && source.col === state.selected.col && source.index === state.selected.index) {
    state.selected = null;
  } else {
    state.selected = source;
  }
  state.hintIds = [];
  state.hintedFoundation = -1;
  state.hintSource = null;
  audio.unlock();
  audio.play('select');
  renderAll();
}

function handleTableauClick(event) {
  if (state.ended) return;
  const cardButton = event.target.closest('[data-card-id]');
  const columnElement = event.target.closest('[data-column-index]');
  if (!columnElement) return;
  const columnIndex = Number(columnElement.dataset.columnIndex);
  if (cardButton) {
    const columnIndexOfCard = Number(cardButton.dataset.columnIndex);
    const index = Number(cardButton.dataset.cardIndex);
    const card = state.tableau[columnIndexOfCard]?.[index];
    if (!card?.faceUp) return;
    if (state.selected && index === state.tableau[columnIndexOfCard].length - 1 && moveToColumn(columnIndexOfCard)) return;
    selectCard(card, { loc: 'tableau', col: columnIndexOfCard, index });
    return;
  }
  if (state.selected && moveToColumn(columnIndex)) return;
  if (state.tableau[columnIndex].length === 0) toast('Select a card to move it into this column');
}

function handleWasteClick() {
  if (!state.waste.length || state.ended) return;
  const card = state.waste[state.waste.length - 1];
  if (state.selected?.loc === 'waste' && state.selected.cardId === card.id) state.selected = null;
  else state.selected = { loc: 'waste', cardId: card.id };
  state.hintIds = [];
  state.hintedFoundation = -1;
  state.hintSource = null;
  audio.unlock();
  audio.play('select');
  renderAll();
}

function allFaceUpCards() {
  const cards = [];
  if (state.waste.length) cards.push({ card: state.waste[state.waste.length - 1], source: { loc: 'waste', cardId: state.waste[state.waste.length - 1].id } });
  for (let col = 0; col < state.tableau.length; col += 1) {
    const column = state.tableau[col];
    const index = column.length - 1;
    if (index >= 0 && column[index].faceUp) cards.push({ card: column[index], source: { loc: 'tableau', col, index } });
  }
  return cards;
}

function clearAutoHint() {
  if (state.hintSource !== 'auto') return false;
  state.hintIds = [];
  state.hintedFoundation = -1;
  state.hintSource = null;
  return true;
}

function scheduleIdleHint() {
  clearTimeout(state.idleHintTimer);
  if (!state.autoHints || state.ended || !ui.modalLayer.hidden) return;
  state.idleHintTimer = setTimeout(() => {
    if (!state.autoHints || state.ended || !ui.modalLayer.hidden || state.selected) return;
    const options = allFaceUpCards();
    let choice = options.find(({ card }) => card.isGroup && emptyFoundationFor(card.groupId) >= 0);
    let foundationIndex = choice ? emptyFoundationFor(choice.card.groupId) : -1;
    if (!choice) {
      for (const candidate of options) {
        const index = state.foundations.findIndex((foundation) => foundation.groupId === candidate.card.groupId && foundation.words.length < categorySize(foundation.groupId));
        if (!candidate.card.isGroup && index >= 0) { choice = candidate; foundationIndex = index; break; }
      }
    }
    if (!choice || foundationIndex < 0) return;
    state.hintIds = [choice.card.id];
    state.hintedFoundation = foundationIndex;
    state.hintSource = 'auto';
    renderAll();
    clearTimeout(state.hintTimer);
    state.hintTimer = setTimeout(() => {
      if (clearAutoHint()) renderAll();
      scheduleIdleHint();
    }, 2600);
  }, 4600);
}

function registerActivity() {
  clearTimeout(state.idleHintTimer);
  if (clearAutoHint()) document.querySelectorAll('.hinted').forEach((element) => element.classList.remove('hinted'));
  scheduleIdleHint();
}

function useHint() {
  if (state.ended) return;
  audio.unlock();
  const options = allFaceUpCards();
  let choice = options.find(({ card }) => card.isGroup && emptyFoundationFor(card.groupId) >= 0);
  let foundationIndex = choice ? emptyFoundationFor(choice.card.groupId) : -1;
  if (!choice) {
    for (const candidate of options) {
      const index = state.foundations.findIndex((foundation) => foundation.groupId === candidate.card.groupId && foundation.words.length < categorySize(foundation.groupId));
      if (!candidate.card.isGroup && index >= 0) { choice = candidate; foundationIndex = index; break; }
    }
  }
  if (!choice) {
    if (state.stock.length || state.waste.length) toast('Draw a card to uncover another option');
    else toast('Look for a word stack that can move between columns');
    return;
  }
  state.selected = choice.source;
  state.hintIds = [choice.card.id];
  state.hintedFoundation = foundationIndex;
  state.hintSource = 'manual';
  renderAll();
  toast(choice.card.isGroup ? `Open the ${categoryName(choice.card.groupId)} group` : `${displayText(choice.card.text)} fits ${categoryName(choice.card.groupId)}`);
  clearTimeout(state.hintTimer);
  state.hintTimer = setTimeout(() => { state.hintIds = []; state.hintedFoundation = -1; state.hintSource = null; renderAll(); }, 2300);
}

function useJoker() {
  if (state.ended || state.jokers <= 0) return;
  audio.unlock();
  const choices = allFaceUpCards();
  let choice = choices.find(({ card }) => card.isGroup && emptyFoundationFor(card.groupId) >= 0);
  let foundationIndex = choice ? emptyFoundationFor(choice.card.groupId) : -1;
  if (!choice) {
    choice = choices.find(({ card }) => !card.isGroup && state.foundations.some((foundation) => foundation.groupId === card.groupId && foundation.words.length < categorySize(foundation.groupId)));
    foundationIndex = choice ? state.foundations.findIndex((foundation) => foundation.groupId === choice.card.groupId && foundation.words.length < categorySize(foundation.groupId)) : -1;
  }
  if (!choice || foundationIndex < 0) return toast('No visible card can use the joker right now');
  state.selected = choice.source;
  const cards = selectedCards().slice(0, 1);
  if (!cards.length || !canUseFoundation(foundationIndex, cards)) return toast('No legal joker move');
  saveSnapshot();
  state.jokers -= 1;
  const foundation = state.foundations[foundationIndex];
  removeSelectedSource(cards);
  if (cards[0].isGroup) foundation.groupId = cards[0].groupId;
  else foundation.words.push(cards[0].text);
  state.selected = null;
  finishMove({ sound: foundation.groupId && foundation.words.length === categorySize(foundation.groupId) ? 'group' : 'place', animateIds: cards.map((card) => card.id), foundationIndex });
  toast('Joker placed a card');
}

function useUndo() {
  if (!state.history.length || state.ended) return toast('Nothing to undo');
  audio.unlock();
  restoreSnapshot(state.history.pop());
  audio.play('flip');
  renderAll();
  toast('Last move restored');
}

function showExtraMoves() {
  if (state.bonusUsed) return toast('The extra move offer was already used');
  state.movesLeft += 10;
  state.bonusUsed = true;
  state.ended = false;
  closeModal();
  audio.unlock();
  audio.play('place');
  renderAll();
  toast('+10 moves');
}

function renderCard(card, source) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `card${card.isGroup ? ' group-card-face' : ''}${card.faceUp ? '' : ' face-down'}`;
  if (!card.faceUp) {
    button.disabled = true;
    button.setAttribute('aria-label', 'Face-down word card');
    return button;
  }
  button.setAttribute('aria-label', `${card.isGroup ? 'Group' : 'Word'} ${card.isGroup ? categoryName(card.groupId) : displayText(card.text)}`);
  button.dataset.groupId = card.groupId;
  button.dataset.groupCard = String(card.isGroup);
  button.dataset.cardId = String(card.id);
  if (source.loc === 'tableau') {
    button.dataset.columnIndex = String(source.col);
    button.dataset.cardIndex = String(source.index);
  }
  if (state.selected && ((source.loc === 'waste' && state.selected.loc === 'waste' && state.selected.cardId === card.id) || (source.loc === 'tableau' && state.selected.loc === 'tableau' && state.selected.col === source.col && state.selected.index === source.index))) button.classList.add('selected');
  if (state.hintIds.includes(card.id)) button.classList.add('hinted');
  if (state.animateCardIds.has(card.id)) button.classList.add('arriving');
  if (state.flippedCardIds.has(card.id)) button.classList.add('revealed');
  if (card.isGroup) {
    const tag = document.createElement('span'); tag.className = 'card-tag'; tag.textContent = 'Group'; button.append(tag);
  }
  const art = !card.isGroup && artworkKind(card.text);
  if (art) button.append(makeArtwork(art));
  else {
    const word = document.createElement('span'); word.className = 'card-word'; word.textContent = card.isGroup ? categoryName(card.groupId) : displayText(card.text); button.append(word);
  }
  if (source.loc === 'waste') button.dataset.wasteCard = 'true';
  return button;
}

function renderStock() {
  ui.stockCount.textContent = state.stock.length ? String(state.stock.length) : (state.waste.length ? '↻' : '0');
  ui.stock.classList.toggle('empty', !state.stock.length);
  ui.stock.disabled = !state.stock.length && !state.waste.length || state.ended;
  ui.stock.setAttribute('aria-label', state.stock.length ? `Draw a word card, ${state.stock.length} left` : state.waste.length ? 'Recycle the waste pile' : 'No cards left');
  ui.waste.replaceChildren();
  state.waste.slice(-3).reverse().forEach((card, depth) => {
    const face = renderCard(card, { loc: 'waste' });
    face.classList.add(depth === 0 ? 'waste-top' : 'waste-behind');
    face.dataset.wasteDepth = String(depth);
    if (depth > 0) {
      face.setAttribute('aria-hidden', 'true');
      face.tabIndex = -1;
    }
    ui.waste.append(face);
  });
}

function renderFoundations() {
  ui.foundations.style.setProperty('--foundation-count', String(state.foundations.length));
  ui.foundations.replaceChildren();
  state.foundations.forEach((foundation, index) => {
    const slot = document.createElement('button');
    slot.type = 'button'; slot.className = 'foundation-slot'; slot.dataset.foundationIndex = String(index);
    if (foundation.groupId) slot.dataset.groupId = foundation.groupId;
    if (state.selected && selectedCards().length && canUseFoundation(index)) slot.classList.add('can-drop');
    if (state.hintedFoundation === index) slot.classList.add('hinted');
    if (state.animateFoundation === index) slot.classList.add('changed');
    if (!foundation.groupId) {
      slot.classList.add('empty');
      const groupId = levelRules(state.level).groups[index];
      slot.dataset.groupId = groupId;
      const groupName = categoryName(groupId);
      const total = categorySize(groupId);
      const label = document.createElement('span'); label.className = 'foundation-empty-label'; label.textContent = groupName;
      const progress = document.createElement('span'); progress.className = 'found-prog'; progress.textContent = `0/${total}`;
      slot.append(label,progress);
      slot.setAttribute('aria-label', `${groupName}, 0 of ${total} words; group slot ${index + 1}`);
    } else {
      const total = categorySize(foundation.groupId);
      if (foundation.words.length === total) slot.classList.add('done');
      const group = document.createElement('span'); group.className = 'card group-card-face';
      const tag = document.createElement('span'); tag.className = 'card-tag'; tag.textContent = categoryName(foundation.groupId);
      const lastWord = foundation.words.at(-1);
      if (lastWord && artworkKind(lastWord)) group.append(makeArtwork(artworkKind(lastWord)));
      else {
        const name = document.createElement('span'); name.className = 'card-word'; name.textContent = lastWord ? displayText(lastWord) : '';
        group.append(tag,name);
      }
      const progress = document.createElement('span'); progress.className = 'found-prog'; progress.textContent = `${foundation.words.length}/${total}`;
      if (lastWord && artworkKind(lastWord)) group.prepend(tag);
      group.append(progress); slot.append(group);
      slot.setAttribute('aria-label', `${categoryName(foundation.groupId)}, ${foundation.words.length} of ${total} words`);
    }
    slot.disabled = state.ended;
    ui.foundations.append(slot);
  });
}

function renderTableau() {
  ui.tableau.replaceChildren();
  state.tableau.forEach((column, colIndex) => {
    const columnElement = document.createElement('div');
    columnElement.className = `tab-column${column.length ? '' : ' empty-column'}`;
    columnElement.dataset.columnIndex = String(colIndex);
    if (state.selected && canMoveToColumn(colIndex)) columnElement.classList.add('can-drop');
    if (!column.length) {
      const mark = document.createElement('span'); mark.className = 'empty-drop-mark'; mark.setAttribute('aria-hidden', 'true');
      columnElement.setAttribute('aria-label', `Empty tableau column ${colIndex + 1}`);
      columnElement.append(mark);
    } else {
      column.forEach((card, cardIndex) => columnElement.append(renderCard(card, { loc: 'tableau', col: colIndex, index: cardIndex })));
    }
    ui.tableau.append(columnElement);
  });
}

function renderAll() {
  ui.level.textContent = `LEVEL ${state.level}`;
  ui.moves.textContent = String(state.movesLeft);
  ui.movesPill.classList.toggle('low', state.movesLeft <= 5);
  ui.jokerCount.textContent = String(state.jokers);
  ui.undo.disabled = state.history.length === 0 || state.ended;
  ui.hint.disabled = state.ended;
  ui.joker.disabled = state.jokers <= 0 || state.ended;
  ui.draw.disabled = (!state.stock.length && !state.waste.length) || state.ended;
  ui.instruction.textContent = state.selected ? 'Choose a glowing group or matching column' : 'Open a group card, then match its words';
  renderStock();
  renderFoundations();
  renderTableau();
}

function openSettings() { audio.unlock(); setModal(ui.settingsModal); }

ui.stock.addEventListener('click', drawStock);
ui.draw.addEventListener('click', drawStock);
ui.waste.addEventListener('click', handleWasteClick);
ui.tableau.addEventListener('click', handleTableauClick);
ui.foundations.addEventListener('click', (event) => {
  const slot = event.target.closest('[data-foundation-index]');
  if (slot) placeOnFoundation(Number(slot.dataset.foundationIndex));
});
ui.undo.addEventListener('click', useUndo);
ui.hint.addEventListener('click', useHint);
ui.joker.addEventListener('click', useJoker);
ui.settings.addEventListener('click', openSettings);
ui.help.addEventListener('click', () => { audio.unlock(); setModal(ui.helpModal); });
ui.next.addEventListener('click', () => { state.level += 1; startLevel(state.level); audio.unlock(); audio.startMusic(); });
ui.retry.addEventListener('click', () => startLevel(state.level));
ui.extra.addEventListener('click', showExtraMoves);
ui.restart.addEventListener('click', () => startLevel(state.level));
ui.soundToggle.addEventListener('click', () => {
  state.sound = !state.sound; audio.setEffectsEnabled(state.sound); syncAudioToggles(); savePreferences(); audio.play('select');
});
ui.musicToggle.addEventListener('click', () => {
  state.music = !state.music; audio.setMusicEnabled(state.music); syncAudioToggles(); savePreferences();
  if (state.music) { audio.unlock(); audio.startMusic(); }
});
ui.autoHintToggle.addEventListener('click', () => {
  state.autoHints = !state.autoHints;
  if (!state.autoHints) {
    clearTimeout(state.idleHintTimer);
    if (clearAutoHint()) renderAll();
  } else {
    scheduleIdleHint();
  }
  syncAudioToggles();
  savePreferences();
});
document.querySelectorAll('[data-close]').forEach((button) => button.addEventListener('click', closeModal));
ui.modalLayer.addEventListener('click', (event) => { if (event.target === ui.modalLayer) closeModal(); });
window.addEventListener('resize', renderAll, { passive: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) audio.suspend(); });
document.querySelector('.app-shell').addEventListener('pointerdown', registerActivity, { passive: true });

loadPreferences();
startLevel(state.level);
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));

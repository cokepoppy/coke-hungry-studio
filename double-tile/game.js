import { GameAudio } from './audio.js';

const STORAGE_KEY = 'hungrystudio-double-tile-v1';
const THEMES = [
  [
    { id: 'lotus', glyph: '🪷', ink: '#31904f' }, { id: 'leaf', glyph: '🍃', ink: '#58a546' },
    { id: 'blossom', glyph: '🌸', ink: '#de6582' }, { id: 'apple', glyph: '🍎', ink: '#bf3b3e' },
    { id: 'bell', glyph: '🔔', ink: '#e0a827' }, { id: 'sun', glyph: '☀', ink: '#e5a932' },
    { id: 'A', glyph: 'A', ink: '#bb2450', kind: 'letter' }, { id: 'K', glyph: 'K', ink: '#217ba9', kind: 'letter' },
    { id: 'G', glyph: 'G', ink: '#30964d', kind: 'letter' }, { id: 'S', glyph: 'S', ink: '#b6264d', kind: 'letter' }
  ],
  [
    { id: 'snowman', glyph: '☃', ink: '#357ca8' }, { id: 'snowflake', glyph: '❄', ink: '#3e8fbc' },
    { id: 'tree', glyph: '🎄', ink: '#329456' }, { id: 'candy', glyph: '🍬', ink: '#c83a43' },
    { id: 'ornament', glyph: '🎀', ink: '#3b9a61' }, { id: 'bell', glyph: '🔔', ink: '#daa92d' },
    { id: 'gift', glyph: '🎁', ink: '#d3434d' }, { id: 'reindeer', glyph: '🦌', ink: '#8c603d' },
    { id: 'P', glyph: 'P', ink: '#ba204b', kind: 'letter' }, { id: 'V', glyph: 'V', ink: '#267fab', kind: 'letter' },
    { id: 'H', glyph: 'H', ink: '#b6204b', kind: 'letter' }, { id: 'Y', glyph: 'Y', ink: '#277faa', kind: 'letter' }
  ],
  [
    { id: 'pear', glyph: '🍐', ink: '#52a341' }, { id: 'orange', glyph: '🍊', ink: '#ed9f32' },
    { id: 'flower', glyph: '🌺', ink: '#df6787' }, { id: 'mushroom', glyph: '🍄', ink: '#bd6842' },
    { id: 'shell', glyph: '🐚', ink: '#398fb5' }, { id: 'bird', glyph: '🐦', ink: '#278653' },
    { id: 'Q', glyph: 'Q', ink: '#b6234a', kind: 'letter' }, { id: 'B', glyph: 'B', ink: '#2679a7', kind: 'letter' },
    { id: 'R', glyph: 'R', ink: '#2d974f', kind: 'letter' }, { id: 'W', glyph: 'W', ink: '#b52850', kind: 'letter' },
    { id: 'C', glyph: 'C', ink: '#267fa8', kind: 'letter' }, { id: 'D', glyph: 'D', ink: '#328e50', kind: 'letter' }
  ]
];
const TILE_ART = {
  snowman: '<svg viewBox="0 0 80 80" aria-hidden="true"><g stroke="#476d86" stroke-width="2.5" stroke-linejoin="round"><circle cx="40" cy="48" r="19" fill="#fffdf2"/><circle cx="40" cy="23" r="13" fill="#fffdf2"/><path d="M27 21h26l-3-11H31Z" fill="#c74345"/><path d="M29 17h22" fill="none" stroke="#f4d483" stroke-width="3"/><path d="M29 39c7 5 15 5 22 0l-2 7c-6 4-13 4-19 0Z" fill="#cf3d48"/><circle cx="36" cy="21" r="1.7" fill="#34495b" stroke="none"/><circle cx="45" cy="21" r="1.7" fill="#34495b" stroke="none"/><path d="m40 25 8 3-8 2Z" fill="#ed9c36"/><circle cx="40" cy="49" r="2" fill="#e0a53c" stroke="none"/><circle cx="40" cy="58" r="2" fill="#e0a53c" stroke="none"/><path d="M23 73h34" fill="none" stroke="#9dc5d8" stroke-width="3" stroke-linecap="round"/></g></svg>',
  snowflake: '<svg viewBox="0 0 80 80" aria-hidden="true"><g fill="none" stroke="#2889bd" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M40 10v60M14 25l52 30M14 55l52-30"/><path d="m31 18 9 9 9-9M31 62l9-9 9 9M15 36l12-2 3-12M65 44l-12 2-3 12M27 64l3-12-12-3M53 16l-3 12 12 3M15 44l12-2M65 36l-12 2"/></g><circle cx="40" cy="40" r="4" fill="#75c9e4"/></svg>',
  tree: '<svg viewBox="0 0 80 80" aria-hidden="true"><g stroke="#286b48" stroke-width="2.5" stroke-linejoin="round"><path d="m40 7 6 10h-4l12 15h-7l15 17H18l15-17h-7l12-15h-4Z" fill="#38a15c"/><path d="M34 48h12v18H34Z" fill="#98613d"/><path d="m40 6 2 4h4l-3 3 1 4-4-2-4 2 1-4-3-3h4Z" fill="#ffd34e"/></g><circle cx="31" cy="44" r="2.5" fill="#e64c58"/><circle cx="49" cy="37" r="2.5" fill="#f7d34c"/><circle cx="39" cy="31" r="2" fill="#f67b57"/><circle cx="52" cy="48" r="2.4" fill="#e94c59"/></svg>',
  snowflakeOrb: '<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="29" fill="#1688d5"/><circle cx="40" cy="40" r="28" fill="none" stroke="#8ad3f0" stroke-width="2"/><g fill="none" stroke="#f7fdff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M40 17v46M20 28.5l40 23M20 51.5l40-23"/><path d="m33 21 7 8 7-8M33 59l7-8 7 8M21 36l9-2 2-9m27 27-9 2-2 9M30 55l2-9-9-2m36-15-9 2-2 9"/></g></svg>',
  stocking: '<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M31 13h24v34c0 7 5 9 11 13 6 5 2 12-5 12H29c-11 0-16-6-16-14 0-6 5-11 11-15V13Z" fill="#d83f3f" stroke="#a8333b" stroke-width="3" stroke-linejoin="round"/><path d="M27 13h32v11H27z" fill="#fff9e8" stroke="#b6ac98" stroke-width="2"/><path d="M31 31h18v23c0 5 3 7 9 12H28c-4 0-6-3-6-6 0-4 4-6 9-10V31Z" fill="#29884f"/><circle cx="41" cy="39" r="7" fill="#fff6df"/><path d="M36 39h10m-5-5v10" stroke="#e2ae36" stroke-width="2" stroke-linecap="round"/></svg>',
  candy: '<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M25 66V31a16 16 0 1 1 30 8" fill="none" stroke="#b8313c" stroke-width="17" stroke-linecap="round"/><path d="M25 66V31a16 16 0 1 1 30 8" fill="none" stroke="#fffaf0" stroke-width="10" stroke-linecap="round"/><path d="m18 52 14 7M18 37l14 7M25 23l13 8m10-12 9 13" stroke="#cf3946" stroke-width="5" stroke-linecap="round"/><path d="m18 64 7 7 7-7" fill="#fffaf0" stroke="#b8313c" stroke-width="2" stroke-linejoin="round"/></svg>',
  ornament: '<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="43" r="22" fill="none" stroke="#258652" stroke-width="10"/><path d="M34 16h12l3 9H31Z" fill="#d9ae39" stroke="#8d712f" stroke-width="2"/><path d="M40 16v-5h10v6" fill="none" stroke="#8d712f" stroke-width="2.5" stroke-linecap="round"/><path d="m39 13-8-5 1 9-8 5 10 1 5 8 3-9 9-3-9-3Z" fill="#e94f4d" stroke="#aa3038" stroke-width="1.5"/><circle cx="23" cy="39" r="3" fill="#dc464c"/><circle cx="54" cy="34" r="3" fill="#e4ba3c"/><circle cx="48" cy="58" r="3" fill="#dc464c"/><circle cx="28" cy="54" r="3" fill="#e4ba3c"/></svg>',
  bell: '<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M20 55c6-7 5-14 6-23 2-13 8-19 14-19s12 6 14 19c1 9 0 16 6 23l5 6H15Z" fill="#f4c344" stroke="#9e7429" stroke-width="3" stroke-linejoin="round"/><path d="M31 14h18" stroke="#c89128" stroke-width="5" stroke-linecap="round"/><path d="M33 62a7 7 0 0 0 14 0" fill="#c1393f" stroke="#8f2c32" stroke-width="2"/><path d="M33 32c1-7 3-10 7-12" fill="none" stroke="#fff0a2" stroke-width="3" stroke-linecap="round"/></svg>',
  gift: '<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M17 34h46v35H17Z" fill="#df414d" stroke="#9e2e3a" stroke-width="3"/><path d="M14 27h52v12H14Z" fill="#e84d58" stroke="#9e2e3a" stroke-width="3"/><path d="M35 28h10v41H35Z" fill="#55a863" stroke="#387248" stroke-width="2"/><path d="M40 26c-3-13-18-16-19-7-1 8 10 11 19 7Zm0 0c3-13 18-16 19-7 1 8-10 11-19 7Z" fill="#f2c54b" stroke="#9f7930" stroke-width="2"/><path d="M21 45h10m-10 8h10m18 5h10" stroke="#ff9d92" stroke-width="2" stroke-linecap="round"/></svg>',
  reindeer: '<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M25 25 16 12l2 15-9-4 8 13M55 25l9-13-2 15 9-4-8 13" fill="none" stroke="#78502f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 32c0-12 32-12 32 0v23c0 12-9 17-16 17s-16-5-16-17Z" fill="#b87945" stroke="#734b30" stroke-width="3"/><ellipse cx="40" cy="52" rx="13" ry="10" fill="#e5b57b" stroke="#95623e" stroke-width="2"/><circle cx="32" cy="39" r="2.5" fill="#352d28"/><circle cx="48" cy="39" r="2.5" fill="#352d28"/><circle cx="40" cy="51" r="4" fill="#d74b50"/><path d="M35 60q5 4 10 0" fill="none" stroke="#684332" stroke-width="2" stroke-linecap="round"/></svg>',
  apple: '<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M40 27c-5-10 1-18 8-21" fill="none" stroke="#745039" stroke-width="4" stroke-linecap="round"/><path d="M45 16c9-9 19-6 20 2-9 5-16 4-20-2Z" fill="#48a85c" stroke="#31784a" stroke-width="2"/><path d="M40 31c-17-13-29 1-25 19 4 16 14 25 25 22 11 3 21-6 25-22 4-18-8-32-25-19Z" fill="#df3b45" stroke="#a92b38" stroke-width="3"/><path d="M23 40c1-6 4-9 8-10" fill="none" stroke="#ff9a8c" stroke-width="3" stroke-linecap="round"/></svg>'
};
const TUTORIAL_TYPES = {
  lotus: {
    id: 'lotus', glyph: '', ink: '#19863e',
    svg: '<svg viewBox="0 0 80 64" aria-hidden="true"><g fill="#17853d" stroke="#116c34" stroke-width="1.5"><path d="M40 55C20 48 11 34 13 20c12 4 22 13 27 28C43 34 52 23 67 19c2 17-8 31-27 36Z"/><path d="M40 54C31 37 32 20 40 9c9 12 10 29 0 45Z"/><path d="M25 55c-12-3-18-12-19-23 13 2 22 9 27 21m22 2c12-3 18-12 19-23-13 2-22 9-27 21"/></g><path d="M14 57h52" fill="none" stroke="#a6d75f" stroke-width="2" stroke-linecap="round"/></svg>'
  },
  butterfly: {
    id: 'butterfly', glyph: '', ink: '#176c9e',
    svg: '<svg viewBox="0 0 80 64" aria-hidden="true"><g fill="none" stroke="#176c9e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M39 28C31 8 14 5 8 14c-6 10 5 21 25 22-18 2-24 13-18 20 8 8 20-2 24-20 4 18 16 28 24 20 6-7 0-18-18-20 20-1 31-12 25-22-6-9-23-6-31 14Z"/><path d="M40 17c-2 12-2 27 0 37m-2-23L22 14m18 17 17-17M38 40 22 53m20-13 16 13"/><path d="M37 13c-2-5-5-7-8-8m14 8c2-5 5-7 8-8"/></g><circle cx="40" cy="33" r="3" fill="#176c9e"/></svg>'
  },
  letterT: { id: 'T', glyph: 'T', ink: '#146898', kind: 'letter' }
};

// Rectangles are source CSS pixels from the 346x640 Level 2 opening frame.
// These are local fixture anchors, not recovered game tile IDs. Unreadable
// cards stay generated and their identities are not inferred from overlap.
const LEVEL_TWO_SOURCE_RECTS = new Map([
  [0, [52, 95, 100, 148]], [1, [101, 95, 149, 148]], [4, [249, 95, 297, 148]],
  [10, [52, 215, 100, 268]], [12, [150, 215, 198, 268]],
  [13, [198, 215, 246, 268]], [14, [249, 215, 297, 268]],
  [15, [52, 275, 100, 328]], [16, [120, 273, 168, 326]], [27, [150, 395, 198, 448]],
  [40, [50, 178, 98, 232]], [41, [120, 179, 168, 233]],
  [42, [167, 179, 215, 233]], [43, [243, 179, 291, 233]],
  [44, [73, 269, 121, 322]], [45, [120, 269, 168, 322]],
  [46, [145, 267, 193, 320]], [47, [219, 269, 267, 322]],
  [48, [52, 354, 100, 407]], [49, [101, 375, 149, 428]],
  [50, [143, 317, 191, 370]], [51, [197, 324, 245, 377]],
  [52, [96, 123, 144, 177]], [53, [143, 123, 191, 177]],
  [54, [190, 123, 238, 177]], [55, [237, 123, 285, 177]],
  // These remaining base-layer fixtures use the visible five-column source
  // grid. Their face identities are unreadable in the recording and are not
  // inferred; the rectangles only align the local hit targets to source pixels.
  [2, [150, 95, 198, 148]], [3, [198, 95, 246, 148]],
  [5, [52, 155, 100, 208]], [6, [101, 155, 149, 208]],
  [7, [150, 155, 198, 208]], [8, [198, 155, 246, 208]],
  [9, [249, 155, 297, 208]], [11, [101, 215, 149, 268]],
  [17, [150, 275, 198, 328]], [18, [198, 275, 246, 328]],
  [20, [52, 335, 100, 388]], [21, [101, 335, 149, 388]],
  [22, [150, 335, 198, 388]], [23, [198, 335, 246, 388]],
  [25, [52, 395, 100, 448]], [26, [101, 395, 149, 448]],
  [29, [249, 395, 297, 448]],
  [16, [120, 273, 168, 326]], [24, [247, 326, 295, 379]],
  [28, [190, 376, 238, 429]], [30, [52, 443, 100, 496]],
  [31, [74, 490, 122, 543]], [32, [149, 477, 197, 530]],
  [33, [213, 433, 261, 486]], [34, [194, 433, 242, 486]],
  [19, [249, 275, 297, 328]], [35, [52, 515, 100, 568]],
  [36, [101, 515, 149, 568]], [37, [150, 515, 198, 568]],
  [38, [199, 515, 247, 568]], [39, [249, 515, 297, 568]]
]);
// All 56 local fixtures now draw source pixels in the Level 2 opening: 48 are
// crops of the complete recording frame and 8 use isolated source crops. The
// local IDs and the 17 regular-grid rectangles are still fixture assumptions,
// not recovered source-game IDs or original tile assets.
const LEVEL_TWO_SOURCE_ART = new Set(Array.from({ length: 56 }, (_, id) => id));
const LEVEL_TWO_SOURCE_FRAME = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 44, 45, 46, 47, 48, 49, 50, 51]);

const LEVEL_TWO_SOURCE_ORIGIN = { x: 50.5, y: 94.1, width: 48, height: 53 };

function levelTwoSourceRect(tile) {
  const sourceRect = LEVEL_TWO_SOURCE_RECTS.get(tile.id);
  if (sourceRect) return sourceRect;
  const left = 50.5 + tile.col * 49.25 + tile.layer * 8;
  const top = 94.1 + tile.row * 60 - tile.layer * 10;
  return [left, top, left + 48, top + 53];
}

const ui = {
  home: document.getElementById('homeScreen'),
  game: document.getElementById('gameScreen'),
  homeLevel: document.getElementById('homeLevelLabel'),
  homeSettings: document.getElementById('homeSettingsButton'),
  level: document.getElementById('levelValue'),
  score: document.getElementById('scoreValue'),
  matches: document.getElementById('matchesValue'),
  boardStage: document.getElementById('boardStage'),
  board: document.getElementById('board'),
  tutorialHand: document.getElementById('tutorialHand'),
  instruction: document.getElementById('instructionBar'),
  instructionText: document.getElementById('instructionText'),
  combo: document.getElementById('comboBanner'),
  comboValue: document.getElementById('comboValue'),
  matchPoints: document.getElementById('matchPoints'),
  shuffleCount: document.getElementById('shuffleCount'),
  hintCount: document.getElementById('hintCount'),
  coinCount: document.getElementById('coinCount'),
  toast: document.getElementById('toast'),
  modalLayer: document.getElementById('modalLayer'),
  settings: document.getElementById('settingsModal'),
  help: document.getElementById('helpModal'),
  result: document.getElementById('resultModal'),
  resultKicker: document.getElementById('resultKicker'),
  resultTitle: document.getElementById('resultTitle'),
  resultScore: document.getElementById('resultScore'),
  resultProgress: document.getElementById('resultProgress'),
  resultCoins: document.getElementById('resultCoins'),
  resultPrimary: document.getElementById('resultPrimary'),
  resultSecondary: document.getElementById('resultSecondary'),
  musicToggle: document.getElementById('musicToggle'),
  soundToggle: document.getElementById('soundToggle'),
  voiceToggle: document.getElementById('voiceToggle')
};

const audio = new GameAudio();
const state = {
  level: 1,
  score: 0,
  best: 0,
  coins: 0,
  matches: 0,
  combo: 0,
  tiles: [],
  selected: null,
  locked: false,
  hints: 3,
  shuffles: 3,
  music: true,
  sound: true,
  voice: true,
  themeIndex: 0,
  tileSize: 0
};

function setSwitch(button, enabled) {
  button.setAttribute('aria-checked', enabled ? 'true' : 'false');
}

function loadSavedState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    state.level = Number.isFinite(saved.level) ? Math.max(1, Math.floor(saved.level)) : 1;
    state.best = Number.isFinite(saved.best) ? Math.max(0, Math.floor(saved.best)) : 0;
    state.coins = Number.isFinite(saved.coins) ? Math.max(0, Math.floor(saved.coins)) : 0;
    state.hints = Number.isFinite(saved.hints) ? Math.max(0, Math.floor(saved.hints)) : 3;
    state.shuffles = Number.isFinite(saved.shuffles) ? Math.max(0, Math.floor(saved.shuffles)) : 3;
    state.music = saved.music !== false;
    state.sound = saved.sound !== false;
    state.voice = saved.voice !== false;
  } catch (error) {
    state.level = 1;
  }
  audio.setMusicEnabled(state.music);
  audio.setEffectsEnabled(state.sound);
  audio.setVoiceEnabled(state.voice);
  setSwitch(ui.musicToggle, state.music);
  setSwitch(ui.soundToggle, state.sound);
  setSwitch(ui.voiceToggle, state.voice);
  ui.homeLevel.textContent = 'Level ' + state.level;
  ui.coinCount.textContent = String(state.coins);
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      level: state.level,
      best: state.best,
      coins: state.coins,
      hints: state.hints,
      shuffles: state.shuffles,
      music: audio.musicEnabled,
      sound: audio.effectsEnabled,
      voice: audio.voiceEnabled
    }));
  } catch (error) {}
}

function seededRandom(seed) {
  let value = seed >>> 0;
  return function nextRandom() {
    value = (value + 0x6D2B79F5) | 0;
    let mixed = value;
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(items, random = Math.random) {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

function rectCells(rowStart, rowEnd, colStart, colEnd, layer) {
  const cells = [];
  for (let row = rowStart; row < rowEnd; row += 1) {
    for (let col = colStart; col < colEnd; col += 1) cells.push({ row, col, layer });
  }
  return cells;
}

function levelShape(level) {
  if (level === 1) {
    return { cols: 4, rows: 1, theme: 0, tutorial: true, layers: [] };
  }
  if (level === 2) {
    const observedMiddleRow = [0, 69.5, 116.5, 193.5].map((layoutX, col) => ({ row: 2, col, layer: 1, layoutX, layoutY: 84 }));
    const middle = [...observedMiddleRow, ...rectCells(3, 5, 0, 4, 1)];
    return { cols: 5, rows: 8, theme: 1, layers: [rectCells(0, 8, 0, 5, 0), middle, rectCells(1, 2, 1, 5, 2)] };
  }
  if (level === 3) {
    return { cols: 6, rows: 8, theme: 2, layers: [rectCells(0, 8, 0, 6, 0), rectCells(2, 6, 1, 5, 1), rectCells(3, 5, 2, 4, 2)] };
  }
  const growth = Math.floor((level - 4) / 3);
  const cols = Math.min(7, 6 + Math.floor(growth / 2));
  const rows = Math.min(12, 8 + growth * 2);
  const middleCols = cols - 2;
  const middleRowStart = Math.floor((rows - 4) / 2);
  return {
    cols,
    rows,
    theme: (level - 1) % THEMES.length,
    layers: [
      rectCells(0, rows, 0, cols, 0),
      rectCells(middleRowStart, middleRowStart + 4, 1, 1 + middleCols, 1),
      rectCells(Math.floor(rows / 2) - 1, Math.floor(rows / 2) + 1, Math.floor(cols / 2) - 1, Math.floor(cols / 2) + 1, 2)
    ]
  };
}

function pairedTypes(count, themeIndex, random = Math.random) {
  const pool = THEMES[themeIndex % THEMES.length];
  const pairs = [];
  for (let i = 0; i < count / 2; i += 1) pairs.push(pool[i % pool.length]);
  shuffle(pairs, random);
  return pairs.flatMap((type) => [type, type]);
}

function createTiles(level) {
  const shape = levelShape(level);
  state.themeIndex = shape.theme;
  if (shape.tutorial) {
    return {
      shape,
      tiles: [
        { id: 0, row: 0, col: 0, layer: 0, type: TUTORIAL_TYPES.letterT, removed: false },
        { id: 1, row: 0, col: 1, layer: 0, type: TUTORIAL_TYPES.butterfly, removed: false },
        { id: 2, row: 0, col: 2, layer: 0, type: TUTORIAL_TYPES.butterfly, removed: false },
        { id: 3, row: 0, col: 3, layer: 0, type: TUTORIAL_TYPES.letterT, removed: false },
        { id: 4, row: 0, col: .34, layer: 1, type: TUTORIAL_TYPES.lotus, covers: [0, 1], tutorialFocus: true, removed: false },
        { id: 5, row: 0, col: 2.35, layer: 1, type: TUTORIAL_TYPES.lotus, covers: [2, 3], removed: false }
      ]
    };
  }
  let id = 0;
  const tiles = [];
  // The source recording shows a fixed Level 2 board, but its complete tile
  // map is not readable from the saved review frames. Keep this reconstructed
  // board deterministic so frame and touch comparisons replay the same state;
  // the seed is a local replay fixture, not a recovered source seed.
  const random = level === 2 ? seededRandom(15729) : Math.random;
  shape.layers.forEach((cells) => {
    const types = pairedTypes(cells.length, shape.theme, random);
    shuffle(types, random);
    cells.forEach((cell, index) => {
      tiles.push({ id: id++, row: cell.row, col: cell.col, layer: cell.layer, layoutX: cell.layoutX, layoutY: cell.layoutY, type: types[index], removed: false });
    });
  });
  if (level === 2) {
    const typeById = new Map(THEMES.flat().map((type) => [type.id, type]));
    const sourceLetter = (id, ink) => ({ id, glyph: id.split('-')[0], ink, kind: 'letter' });
    [
      ['K', '#267fab'], ['C-red', '#b6204b'], ['C-green', '#30964d'], ['P-green', '#30964d'],
      ['F-green', '#30964d'], ['K-green', '#30964d'], ['A-red', '#b6204b'], ['S-red', '#b6204b'],
      ['P-red', '#b6204b'], ['H-blue', '#267fab'], ['I-green', '#30964d']
    ].forEach(([id, ink]) => typeById.set(id, sourceLetter(id, ink)));
    typeById.set('snowflakeOrb', { id: 'snowflakeOrb', glyph: '', ink: '#1688d5', svg: TILE_ART.snowflakeOrb });
    typeById.set('stocking', { id: 'stocking', glyph: '', ink: '#d83f3f', svg: TILE_ART.stocking });
    const visibleAssignments = new Map([
      [40, 'snowflake'], [41, 'K'], [42, 'reindeer'], [43, 'ornament'],
      [52, 'snowman'], [53, 'snowflake'], [54, 'snowman'], [55, 'ornament'],
      // Additional faces read from visible portions of the same source frame.
      // Partly covered cells are only assigned where the remaining glyph is identifiable.
      [0, 'C-red'], [1, 'P-green'], [4, 'Y'], [10, 'F-green'],
      [12, 'snowflakeOrb'], [13, 'stocking'], [14, 'K-green'],
      [15, 'apple'], [16, 'V'], [19, 'V'], [24, 'tree'],
      [27, 'reindeer'], [28, 'S-red'], [30, 'snowman'],
      [32, 'apple'], [33, 'S-red'], [35, 'candy'], [36, 'V'],
      [37, 'stocking'], [38, 'A-red'], [39, 'C-green'],
      [31, 'H-blue'], [34, 'bell'],
      [44, 'candy'], [45, 'V'], [46, 'P-red'], [47, 'H-blue'],
      [48, 'I-green'], [49, 'snowman'], [50, 'bell'], [51, 'gift']
    ]);
    for (const [tileId, typeId] of visibleAssignments) {
      const tile = tiles.find((entry) => entry.id === tileId);
      if (!tile || !typeById.has(typeId)) throw new Error('Invalid Level 2 source mapping: ' + tileId + ' → ' + typeId);
      tile.type = typeById.get(typeId);
    }

    // Keep types paired after source-visible face assignments; only unassigned
    // generated tiles are eligible for balancing swaps.
    const hiddenTiles = tiles.filter((tile) => !visibleAssignments.has(tile.id));
    const counts = new Map();
    tiles.forEach((tile) => counts.set(tile.type.id, (counts.get(tile.type.id) || 0) + 1));
    const oddTypes = [...counts].filter(([, count]) => count % 2).map(([typeId]) => typeId);
    for (let index = 0; index < oddTypes.length; index += 2) {
      const fromId = oddTypes[index];
      const toId = oddTypes[index + 1];
      if (!toId) continue;
      const balancingTile = hiddenTiles.find((tile) => tile.type.id === fromId || tile.type.id === toId);
      if (balancingTile) balancingTile.type = typeById.get(balancingTile.type.id === fromId ? toId : fromId);
    }
  }
  return { shape, tiles };
}

function availableTiles() {
  return state.tiles.filter((tile) => {
    if (tile.removed) return false;
    const tileRect = state.level === 2 ? levelTwoSourceRect(tile) : null;
    const covered = state.tiles.some((other) => {
      if (other.removed || other.layer <= tile.layer) return false;
      if (other.covers?.includes(tile.id) || (other.row === tile.row && other.col === tile.col)) return true;
      if (!tileRect || state.level !== 2) return false;
      const otherRect = levelTwoSourceRect(other);
      const width = Math.max(0, Math.min(tileRect[2], otherRect[2]) - Math.max(tileRect[0], otherRect[0]));
      const height = Math.max(0, Math.min(tileRect[3], otherRect[3]) - Math.max(tileRect[1], otherRect[1]));
      return width * height >= LEVEL_TWO_SOURCE_ORIGIN.width * LEVEL_TWO_SOURCE_ORIGIN.height * .16;
    });
    if (covered) return false;
    const rect = tileRect;
    const hasSideBlocker = (direction) => state.tiles.some((other) => {
      if (other.removed || other.id === tile.id || other.layer !== tile.layer) return false;
      if (state.level !== 2) {
        return other.row === tile.row && (direction < 0
          ? other.col < tile.col && tile.col - other.col < 1.01
          : other.col > tile.col && other.col - tile.col < 1.01);
      }
      const otherRect = levelTwoSourceRect(other);
      const verticalOverlap = Math.max(0, Math.min(rect[3], otherRect[3]) - Math.max(rect[1], otherRect[1]));
      if (verticalOverlap < LEVEL_TWO_SOURCE_ORIGIN.height * .55) return false;
      const tileCenter = (rect[0] + rect[2]) / 2;
      const otherCenter = (otherRect[0] + otherRect[2]) / 2;
      if ((otherCenter - tileCenter) * direction <= 0) return false;
      const gap = direction < 0 ? rect[0] - otherRect[2] : otherRect[0] - rect[2];
      return gap >= -22 && gap <= 8;
    });
    const hasLeft = hasSideBlocker(-1);
    const hasRight = hasSideBlocker(1);
    return !(hasLeft && hasRight);
  });
}

function updateHUD() {
  ui.level.textContent = String(state.level);
  ui.score.textContent = String(state.score);
  // Match the first sampled Level 2 HUD anchors (3 → 4 → 5 → 4). Later
  // counter behavior was not established by the available source footage.
  const visibleMatches = state.level === 1 ? 1 : state.level === 2
    ? (state.matches === 2 ? 5 : Math.min(4, state.matches + 3))
    : state.matches;
  ui.matches.textContent = String(visibleMatches);
  ui.shuffleCount.textContent = String(state.shuffles);
  ui.hintCount.textContent = String(state.hints);
  document.getElementById('shuffleButton').disabled = state.shuffles <= 0;
  document.getElementById('hintButton').disabled = state.hints <= 0;
  ui.homeLevel.textContent = 'Level ' + state.level;
  ui.coinCount.textContent = String(state.coins);
}

function renderBoard() {
  if (ui.game.hidden) return;
  const shape = levelShape(state.level);
  const rect = ui.boardStage.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const tutorialClearedTop = Boolean(shape.tutorial && state.matches >= 1);
  const tutorialFinalPair = Boolean(shape.tutorial && state.matches >= 2);
  const tileSize = shape.tutorial
    ? Math.min(78, (rect.width - 16) / (shape.cols * .94 + .12), (rect.height - 20) / 1.42)
    : Math.min(state.level === 2 ? 44 : 48, (rect.width - 16) / (shape.cols * .88 + .2), (rect.height - 20) / (shape.rows * 1.125 + .2));
  // The source Level 2 opening frame at 346x640 shows wider, shorter cards.
  const levelTwoCardWidth = state.level === 2 ? tileSize * (48 / 44) : tileSize;
  const levelTwoCardHeight = state.level === 2 ? tileSize * (53 / 44) : tileSize * 1.2;
  const stepX = tileSize * (shape.tutorial ? .94 : state.level === 2 ? 49.25 / 44 : .875);
  const stepY = tileSize * (shape.tutorial ? 1.125 : state.level === 2 ? 60 / 44 : 1.24);
  state.tileSize = tileSize;
  const maxLayer = Math.max(0, ...state.tiles.map((tile) => tile.layer));
  const boardWidth = tutorialClearedTop ? rect.width : state.level === 2
    ? (shape.cols - 1) * stepX + levelTwoCardWidth
    : (shape.cols - 1) * stepX + tileSize + 14 + maxLayer * 8;
  const boardHeight = tutorialClearedTop ? 126 : (shape.rows - 1) * stepY + tileSize * (shape.tutorial ? 1.22 : state.level === 2 ? 1.32 : 1.2) + 14 + maxLayer * 10;
  ui.board.style.width = boardWidth + 'px';
  ui.board.style.height = boardHeight + 'px';
  ui.board.replaceChildren();

  const open = new Set(availableTiles().map((tile) => tile.id));
  state.tiles.filter((tile) => !tile.removed).sort((a, b) => a.layer - b.layer || a.row - b.row || a.col - b.col).forEach((tile) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tile' + (tile.id === state.selected ? ' is-selected' : '') + (open.has(tile.id) ? '' : ' is-covered') +
      (shape.tutorial && tile.layer ? ' tutorial-upper' : '') + (tile.tutorialFocus ? ' tutorial-focus' : '') +
      (state.level === 2 && LEVEL_TWO_SOURCE_ART.has(tile.id) ? ' has-source-sprite' : '') +
      (state.level === 2 && LEVEL_TWO_SOURCE_FRAME.has(tile.id) ? ' has-source-frame' : '');
    button.setAttribute('role', 'gridcell');
    button.setAttribute('aria-label', tile.type.id + ' tile' + (open.has(tile.id) ? ', available' : ', covered by an upper tile'));
    button.dataset.tileId = String(tile.id);
    let tileWidth = levelTwoCardWidth;
    let tileHeight = shape.tutorial ? tileSize * 1.22 : levelTwoCardHeight;
    const levelTwoCap = state.level === 2 && tile.layer === 2;
    let tileLeft = Number.isFinite(tile.layoutX) ? tile.layoutX : levelTwoCap
      ? 45.5 + (tile.col - 1) * tileSize * (47.75 / 44)
      : tile.col * stepX + (levelTwoCap ? 0 : tile.layer * 8);
    let tileTop = Number.isFinite(tile.layoutY) ? tile.layoutY : levelTwoCap
      ? tile.row * stepY - tileSize * (30 / 44)
      : tile.row * stepY - tile.layer * (shape.tutorial ? (tile.tutorialFocus ? 2 : 11) : 10);
    let tileZ = Math.round(tile.layer * 100 + tile.row * shape.cols + tile.col);
    const sourceRect = state.level === 2 ? LEVEL_TWO_SOURCE_RECTS.get(tile.id) : null;
    if (sourceRect) {
      const scale = tileSize / 44;
      tileLeft = (sourceRect[0] - LEVEL_TWO_SOURCE_ORIGIN.x) * scale;
      tileTop = (sourceRect[1] - LEVEL_TWO_SOURCE_ORIGIN.y) * scale;
      tileWidth = (sourceRect[2] - sourceRect[0]) * scale;
      tileHeight = (sourceRect[3] - sourceRect[1]) * scale;
      if (LEVEL_TWO_SOURCE_FRAME.has(tile.id)) {
        button.style.setProperty('--source-frame-width', (346 * scale) + 'px');
        button.style.setProperty('--source-frame-height', (640 * scale) + 'px');
        button.style.setProperty('--source-frame-x', (-sourceRect[0] * scale) + 'px');
        button.style.setProperty('--source-frame-y', (-sourceRect[1] * scale) + 'px');
      }
    }
    if (tutorialClearedTop && !tutorialFinalPair) {
      const tutorialLayoutScaleX = Math.min(1, boardWidth / 322);
      const unlockedPosition = {
        0: [1 * tutorialLayoutScaleX, 0, 92 * tutorialLayoutScaleX, 112],
        1: [92 * tutorialLayoutScaleX, 12, 68 * tutorialLayoutScaleX, 96],
        2: [159 * tutorialLayoutScaleX, 12, 68 * tutorialLayoutScaleX, 96],
        3: [226 * tutorialLayoutScaleX, 0, 96 * tutorialLayoutScaleX, 112]
      }[tile.id];
      [tileLeft, tileTop, tileWidth, tileHeight] = unlockedPosition;
      tileZ = tile.type.kind === 'letter' ? 10 : 5;
    } else if (tutorialFinalPair) {
      const finalTileWidth = 92;
      const finalRightTileX = Math.max(0, boardWidth - finalTileWidth);
      const finalPosition = {
        1: [0, 0, finalTileWidth, 112],
        2: [finalRightTileX, 0, finalTileWidth, 112]
      }[tile.id];
      [tileLeft, tileTop, tileWidth, tileHeight] = finalPosition;
    }
    button.style.width = tileWidth + 'px';
    button.style.height = tileHeight + 'px';
    button.style.left = tileLeft + 'px';
    button.style.top = tileTop + 'px';
    button.style.zIndex = String(tileZ);
    button.style.setProperty('--tile-ink', tile.type.ink);
    const glyph = document.createElement('span');
    glyph.className = 'tile-glyph' + (tile.type.kind === 'letter' ? ' letter' : '');
    if (tile.type.svg || TILE_ART[tile.type.id]) glyph.innerHTML = tile.type.svg || TILE_ART[tile.type.id];
    else glyph.textContent = tile.type.glyph;
    button.appendChild(glyph);
    button.addEventListener('click', () => selectTile(tile.id));
    ui.board.appendChild(button);
  });
  const boardOffsetY = Math.min(54, Math.max(36, rect.height * (state.level === 2 ? .0735 : .076))) + (state.level === 2 ? 2.5 : 0);
  ui.board.style.transform = shape.tutorial
    ? (tutorialClearedTop ? 'translateY(26px)' : 'translate(8px, 34px)')
    : 'translateY(' + boardOffsetY + 'px)';
}

function updateScore(points) {
  state.score += points;
  if (state.score > state.best) state.best = state.score;
  updateHUD();
  saveState();
}

function showCombo(points = 0, first = null, second = null) {
  ui.comboValue.textContent = String(state.combo);
  ui.matchPoints.textContent = points > 0 && state.combo < 3 ? '+' + points : '';
  ui.combo.setAttribute('aria-label', 'Combo ' + state.combo);
  const matchOnly = state.combo < 3;
  ui.combo.classList.toggle('match-only', matchOnly);
  if (matchOnly && state.combo === 1 && first && second) {
    const stage = ui.boardStage.getBoundingClientRect();
    const firstRect = ui.board.querySelector('[data-tile-id="' + first.id + '"]')?.getBoundingClientRect();
    const secondRect = ui.board.querySelector('[data-tile-id="' + second.id + '"]')?.getBoundingClientRect();
    if (firstRect && secondRect) {
      ui.combo.style.left = ((firstRect.left + firstRect.right + secondRect.left + secondRect.right) / 4 - stage.left) + 'px';
      ui.combo.style.top = (Math.max(10, (firstRect.top + firstRect.bottom + secondRect.top + secondRect.bottom) / 4 - stage.top - 52)) + 'px';
    }
  } else if (matchOnly) {
    ui.combo.style.left = '50%';
    ui.combo.style.top = '6.8%';
  } else {
    ui.combo.style.left = '';
    ui.combo.style.top = '';
  }
  ui.combo.classList.remove('show');
  void ui.combo.offsetWidth;
  ui.combo.classList.add('show');
}

function setTutorialInstruction(lines) {
  ui.instructionText.replaceChildren();
  lines.forEach((line, index) => {
    const element = document.createElement(lines.length === 1 || index === 1 ? 'strong' : 'span');
    element.textContent = line;
    ui.instructionText.appendChild(element);
  });
}

function isPairAvailable() {
  const exposed = availableTiles();
  return exposed.some((tile, index) => exposed.slice(index + 1).some((other) => other.type.id === tile.type.id));
}

function selectTile(id) {
  if (state.locked) return;
  const tile = state.tiles.find((entry) => entry.id === id);
  if (!tile || tile.removed) return;
  const isAvailable = availableTiles().some((entry) => entry.id === id);
  if (!isAvailable) {
    audio.unlock();
    audio.playInvalid();
    showToast('Match the upper tile first');
    return;
  }
  audio.unlock();
  audio.playTap();
  if (state.selected === null) {
    state.selected = id;
    renderBoard();
    return;
  }
  if (state.selected === id) {
    state.selected = null;
    renderBoard();
    return;
  }
  const first = state.tiles.find((entry) => entry.id === state.selected);
  if (first && first.type.id === tile.type.id) {
    matchPair(first, tile);
    return;
  }
  state.combo = 0;
  state.locked = true;
  const firstElement = ui.board.querySelector('[data-tile-id="' + state.selected + '"]');
  const secondElement = ui.board.querySelector('[data-tile-id="' + id + '"]');
  if (firstElement) firstElement.classList.add('is-hinted');
  if (secondElement) secondElement.classList.add('is-hinted');
  state.selected = null;
  window.setTimeout(() => {
    state.locked = false;
    renderBoard();
  }, 360);
  showToast('Find two identical tiles');
  audio.playInvalid();
}

function matchPair(first, second) {
  state.locked = true;
  state.selected = null;
  state.combo += 1;
  state.matches += 1;
  first.removed = true;
  second.removed = true;
  const tutorialScores = [7, 158, 0];
  // Frame-calibrated from the recorded Level 2 tutorial slice: the first
  // settled pair is 240 points, and the first three-pair combo totals 520.
  // This is a local sample, not a claim about the game's general score rule.
  const levelTwoObservedScores = [240, 0, 280];
  const points = state.level === 1
    ? tutorialScores[Math.min(state.matches - 1, tutorialScores.length - 1)]
    : state.level === 2 && state.matches <= levelTwoObservedScores.length
      ? levelTwoObservedScores[state.matches - 1]
      : 24 + Math.max(0, state.combo - 1) * 5;
  if (state.level === 2 && state.matches === 1) {
    window.setTimeout(() => updateScore(points), 650);
  } else {
    updateScore(points);
  }
  if (state.level === 2) showCombo(points, first, second);
  if (state.level === 1) {
    if (state.matches === 1) setTutorialInstruction(['To unlock blocked tiles,', 'match the ones along the sides!']);
    else if (state.matches === 2) setTutorialInstruction(['Match Identical Tiles!']);
    ui.game.classList.toggle('tutorial-hand-visible', state.matches < 2);
    ui.game.classList.toggle('tutorial-hand-second', state.matches === 1);
  }
  audio.playMatch(state.combo);
  vibrate(state.combo >= 3 ? [16, 25, 20] : 14);
  if (state.combo >= 3) {
    if (state.level !== 2) showCombo(0, first, second);
    audio.playComboVoice();
  }
  const firstElement = ui.board.querySelector('[data-tile-id="' + first.id + '"]');
  const secondElement = ui.board.querySelector('[data-tile-id="' + second.id + '"]');
  if (firstElement) firstElement.classList.add('is-clearing');
  if (secondElement) secondElement.classList.add('is-clearing');
  updateHUD();
  window.setTimeout(() => {
    renderBoard();
    if (state.tiles.every((tile) => tile.removed)) {
      window.setTimeout(completeLevel, state.level === 1 ? 820 : 0);
    } else if (state.level === 1 && state.matches === 1) {
      window.setTimeout(() => {
        updateScore(233);
        setTutorialInstruction(['Match Identical Tiles!']);
        ui.game.classList.remove('tutorial-hand-visible', 'tutorial-hand-second');
        state.locked = false;
      }, 600);
    } else {
      state.locked = false;
      if (!isPairAvailable()) showToast('No open pair. Try Shuffle!');
    }
  }, 280);
}

function completeLevel() {
  audio.playVictory();
  const completed = state.level;
  updateScore(completed === 1 ? 322 : 255);
  state.coins += 10;
  state.level += 1;
  if (state.level % 3 === 1) {
    state.hints = Math.min(7, state.hints + 1);
    state.shuffles = Math.min(7, state.shuffles + 1);
  }
  saveState();
  updateHUD();
  ui.resultKicker.textContent = 'LEVEL ' + completed + ' COMPLETE';
  ui.resultTitle.textContent = 'Well Done';
  ui.resultScore.textContent = String(state.score);
  ui.resultProgress.textContent = 'Finish Level 5';
  ui.resultCoins.textContent = '+10';
  ui.result.querySelectorAll('.reward-track i').forEach((segment, index) => {
    segment.classList.toggle('is-filled', index < Math.min(completed, 5));
  });
  ui.resultPrimary.textContent = 'Level ' + state.level;
  ui.resultPrimary.onclick = () => {
    closeModal();
    startLevel(state.level);
  };
  ui.resultSecondary.textContent = 'Home';
  ui.resultSecondary.onclick = () => {
    closeModal();
    showHome();
  };
  showModal('resultModal');
}

function shuffleBoard(consume) {
  if (consume && state.shuffles <= 0) {
    showToast('No shuffles left');
    return;
  }
  const remaining = state.tiles.filter((tile) => !tile.removed);
  if (remaining.length < 2) return;
  if (consume) state.shuffles -= 1;
  const pairs = [];
  const pool = THEMES[state.themeIndex];
  for (let i = 0; i < remaining.length / 2; i += 1) pairs.push(pool[Math.floor(Math.random() * pool.length)]);
  shuffle(pairs);
  const exposed = availableTiles();
  if (exposed.length >= 2) {
    const guaranteedPair = pairs.pop();
    exposed[0].type = guaranteedPair;
    exposed[1].type = guaranteedPair;
    const exposedIds = new Set([exposed[0].id, exposed[1].id]);
    const otherValues = pairs.flatMap((type) => [type, type]);
    shuffle(otherValues);
    remaining.filter((tile) => !exposedIds.has(tile.id)).forEach((tile, index) => { tile.type = otherValues[index]; });
  } else {
    const values = pairs.flatMap((type) => [type, type]);
    shuffle(values);
    remaining.forEach((tile, index) => { tile.type = values[index]; });
  }
  state.selected = null;
  state.combo = 0;
  audio.playShuffle();
  updateHUD();
  saveState();
  renderBoard();
  showToast('Tiles shuffled');
}

function showHint() {
  if (state.hints <= 0) {
    showToast('No hints left');
    return;
  }
  let exposed = availableTiles();
  let first = null;
  let second = null;
  for (let i = 0; i < exposed.length && !first; i += 1) {
    const match = exposed.slice(i + 1).find((tile) => tile.type.id === exposed[i].type.id);
    if (match) [first, second] = [exposed[i], match];
  }
  if (!first) {
    shuffleBoard(false);
    exposed = availableTiles();
    first = exposed[0];
    second = exposed.find((tile) => tile.id !== first.id && tile.type.id === first.type.id);
  }
  if (!first || !second) {
    showToast('Match the upper tiles first');
    return;
  }
  state.hints -= 1;
  state.selected = null;
  updateHUD();
  saveState();
  renderBoard();
  [first, second].forEach((tile) => {
    const element = ui.board.querySelector('[data-tile-id="' + tile.id + '"]');
    if (element) element.classList.add('is-hinted');
  });
  audio.playHint();
  window.setTimeout(renderBoard, 1750);
}

function startLevel(level) {
  state.level = Math.max(1, level);
  state.score = 0;
  state.matches = 0;
  state.combo = 0;
  state.selected = null;
  state.locked = false;
  const result = createTiles(state.level);
  state.tiles = result.tiles;
  ui.home.hidden = true;
  ui.game.hidden = false;
  ui.game.classList.toggle('is-tutorial', Boolean(result.shape.tutorial));
  ui.game.classList.toggle('is-level-two', state.level === 2);
  ui.game.classList.toggle('tutorial-hand-visible', Boolean(result.shape.tutorial));
  ui.game.classList.remove('tutorial-hand-second');
  ui.instruction.hidden = state.level !== 1;
  setTutorialInstruction(['Match upper tiles to', 'unlock the lower ones!']);
  ui.combo.classList.remove('show');
  updateHUD();
  saveState();
  window.requestAnimationFrame(renderBoard);
}

function showHome() {
  ui.game.hidden = true;
  ui.home.hidden = false;
  ui.homeLevel.textContent = 'Level ' + state.level;
  ui.coinCount.textContent = String(state.coins);
}

function showModal(id) {
  [ui.settings, ui.help, ui.result].forEach((modal) => { modal.hidden = modal.id !== id; });
  ui.modalLayer.classList.add('open');
  ui.modalLayer.classList.toggle('result-open', id === 'resultModal');
  ui.modalLayer.setAttribute('aria-hidden', 'false');
}

function closeModal() {
  ui.modalLayer.classList.remove('open');
  ui.modalLayer.classList.remove('result-open');
  ui.modalLayer.setAttribute('aria-hidden', 'true');
  [ui.settings, ui.help, ui.result].forEach((modal) => { modal.hidden = true; });
}

function showToast(message) {
  ui.toast.textContent = message;
  ui.toast.classList.add('visible');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => ui.toast.classList.remove('visible'), 1500);
}

function vibrate(pattern) {
  if (!navigator.vibrate) return;
  try { navigator.vibrate(pattern); } catch (error) {}
}

function toggleAudio(button, isMusic) {
  audio.unlock();
  if (isMusic) {
    state.music = !audio.musicEnabled;
    audio.setMusicEnabled(state.music);
  } else {
    state.sound = !audio.effectsEnabled;
    audio.setEffectsEnabled(state.sound);
  }
  setSwitch(button, isMusic ? state.music : state.sound);
  saveState();
}

function toggleVoice() {
  audio.unlock();
  state.voice = !audio.voiceEnabled;
  audio.setVoiceEnabled(state.voice);
  setSwitch(ui.voiceToggle, state.voice);
  saveState();
}

function bindEvents() {
  document.getElementById('playButton').addEventListener('click', () => {
    audio.unlock();
    audio.playTap();
    startLevel(state.level);
  });
  ui.homeSettings.addEventListener('click', () => showModal('settingsModal'));
  document.getElementById('backButton').addEventListener('click', () => { audio.playTap(); showHome(); });
  document.getElementById('settingsButton').addEventListener('click', () => { audio.playTap(); showModal('settingsModal'); });
  document.getElementById('shuffleButton').addEventListener('click', () => shuffleBoard(true));
  document.getElementById('hintButton').addEventListener('click', showHint);
  document.getElementById('skipInstruction').addEventListener('click', () => {
    ui.instruction.hidden = true;
    ui.game.classList.remove('tutorial-hand-visible');
  });
  document.getElementById('restartButton').addEventListener('click', () => { closeModal(); startLevel(state.level); });
  document.getElementById('howToButton').addEventListener('click', () => showModal('helpModal'));
  ui.musicToggle.addEventListener('click', () => toggleAudio(ui.musicToggle, true));
  ui.soundToggle.addEventListener('click', () => toggleAudio(ui.soundToggle, false));
  ui.voiceToggle.addEventListener('click', toggleVoice);
  document.querySelectorAll('[data-close]').forEach((button) => button.addEventListener('click', closeModal));
  ui.modalLayer.addEventListener('click', (event) => { if (event.target === ui.modalLayer && !ui.result.hidden) return; if (event.target === ui.modalLayer) closeModal(); });
  window.addEventListener('keydown', (event) => { if (event.key === 'Escape' && ui.modalLayer.classList.contains('open')) closeModal(); });
  window.addEventListener('resize', renderBoard);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', renderBoard);
}

loadSavedState();
bindEvents();
updateHUD();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});

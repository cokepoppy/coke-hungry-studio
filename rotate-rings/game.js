import { RotateRingsAudio } from './audio.js';

const $ = (selector) => document.querySelector(selector);
const svgNS = 'http://www.w3.org/2000/svg';
const STORAGE_KEY = 'rotate-rings-progress-v1';
const CAPTURE_TOLERANCE = 16;
const audio = new RotateRingsAudio();
const ui = {
  level: $('#levelLabel'), score: $('#scoreValue'), scoreLabel: $('.score-label'),
  board: $('#ringBoard'), pieces: $('#pieceLayer'), tutorial: $('#tutorialCard'), hand: $('#handPrompt'), toast: $('#toast'),
  modal: $('#modalLayer'), settings: $('#settingsDialog'), result: $('#resultDialog'),
  musicToggle: $('#musicToggle'), effectsToggle: $('#effectsToggle'), vibrationToggle: $('#vibrationToggle'),
};

const COLORS = {
  orange: { label: 'orange', stroke: '#df7f28', dark: '#b95827' },
  green: { label: 'green', stroke: '#25b349', dark: '#17864e' },
  red: { label: 'red', stroke: '#ec5362', dark: '#ad3045' },
  blue: { label: 'blue', stroke: '#4a82e4', dark: '#2b56a9' },
  cyan: { label: 'aqua', stroke: '#38bdc9', dark: '#197e94' },
  purple: { label: 'purple', stroke: '#9657dc', dark: '#623d9f' },
};

function ring(id, x, y, radius, color, gap, angle, release, requires = [], clearIds = [id], shape = 'c', attachments = [], z = 0, attachmentScale = 1) {
  return { id, kind: 'ring', shape, x, y, radius, color, gap, angle, release, requires, clearIds, attachments, z, attachmentScale };
}
function rod(id, x, y, length, color, angle, release, requires = [], clearIds = [id], shape = 'rod', couplers = null) {
  return { id, kind: 'rod', shape, x, y, length, color, angle, release, requires, clearIds, couplers };
}

const BLUEPRINTS = {
  1: [
    ring('amber-loop', 92, 348, 83, 'orange', 180, 0, 0, ['leaf-loop'], ['amber-loop'], 'c', [0], 1),
    ring('leaf-loop', 287, 348, 83, 'green', 0, 0, 270, [], ['leaf-loop', 'amber-loop'], 'c', [180]),
  ],
  2: [
    ring('rose-loop', 124, 312, 66, 'red', 180, 0, 90, ['leaf-loop'], ['rose-loop'], 'c', [0, { angle: 58, offset: -7 }], 1),
    ring('leaf-loop', 282, 312, 66, 'green', 0, 0, 270, [], ['leaf-loop'], 'c', [180]),
    ring('amber-loop', 204, 452, 66, 'orange', 270, 0, 180, ['rose-loop'], ['amber-loop'], 'c', [{ angle: 238, offset: 36 }]),
  ],
  3: [
    ring('amber-loop', 201, 176, 85, 'orange', 270, 0, 90, [], ['amber-loop'], 'c', [{ angle: 53, offset: 30 }, { angle: 122, offset: 23 }], 1),
    ring('rose-loop', 111, 348, 85, 'red', 180, 0, 270, ['amber-loop'], ['rose-loop'], 'c', [{ angle: 293, offset: 24 }, { angle: 56, offset: -16 }]),
    ring('blue-loop', 305, 348, 85, 'blue', 0, 0, 90, ['amber-loop', 'rose-loop'], ['blue-loop'], 'c', [{ angle: 248, offset: 2 }]),
    ring('violet-loop', 197, 514, 85, 'purple', 90, 0, 180, ['blue-loop'], ['violet-loop'], 'c', [{ angle: 246, offset: 35 }]),
  ],
  4: [
    ring('amber-upper', 188, 165, 43, 'orange', 0, 0, 90, [], ['amber-upper'], 'c', [{ angle: 195, offset: 22 }], 0, .68),
    ring('green-upper', 286, 117, 43, 'green', 270, 0, 0, ['amber-upper'], ['green-upper'], 'c', [{ angle: 160, offset: 21 }], 0, .68),
    rod('rose-hook', 211, 223, 86, 'red', 42, 48, ['green-upper'], ['rose-hook'], 'short-hook', [[10, -31]]),
    ring('amber-west', 60, 230, 43, 'orange', 0, 0, 90, ['rose-hook'], ['amber-west'], 'c', [{ angle: 55, offset: 7 }], 0, .68),
    ring('blue-west', 115, 323, 49, 'blue', 190, 0, 0, ['amber-west'], ['blue-west'], 'c', [{ angle: 325, offset: 7 }], 0, .68),
    ring('cyan-center', 210, 356, 43, 'cyan', 135, 0, 90, ['blue-west'], ['cyan-center'], 'c', [{ angle: 192, offset: -1 }, { angle: 330, offset: -4 }], 0, .68),
    ring('violet-east', 296, 292, 43, 'purple', 0, 0, 180, ['cyan-center'], ['violet-east'], 'closed', [{ angle: 70, offset: 16 }], 0, .68),
    ring('blue-east', 334, 392, 43, 'blue', 200, 0, 270, ['violet-east'], ['blue-east'], 'c', [{ angle: 250, offset: 6 }], 0, .68),
    ring('rose-lower', 109, 432, 39, 'red', 20, 0, 90, ['blue-east'], ['rose-lower'], 'closed', [{ angle: 270, offset: 23 }], 0, .68),
    rod('green-stem', 210, 417, 102, 'green', -90, 90, ['rose-lower'], ['green-stem'], 'rod', [[-15, 0]]),
  ],
  5: [
    ring('blue-north', 129, 282, 45, 'blue', 325, 0, 90),
    rod('amber-rail', 195, 265, 100, 'orange', -42, 48, ['blue-north']),
    ring('violet-east', 272, 282, 45, 'purple', 175, 0, 270, ['amber-rail']),
    ring('cyan-west', 94, 356, 45, 'cyan', 180, 0, 270, ['blue-north']),
    ring('green-center', 194, 354, 45, 'green', 270, 0, 0, ['cyan-west']),
    ring('rose-east', 292, 366, 45, 'red', 0, 0, 90, ['violet-east']),
    rod('rose-rail', 190, 452, 100, 'red', -5, 85, ['green-center'], ['rose-rail'], 'hook'),
    ring('violet-south', 223, 423, 45, 'purple', 90, 0, 180, ['rose-east']),
  ],
  6: [
    ring('amber-west', 83, 257, 43, 'orange', 180, 0, 270),
    ring('violet-north', 170, 287, 43, 'purple', 260, 0, 0, ['amber-west']),
    ring('green-north', 254, 253, 43, 'green', 180, 0, 270, ['violet-north']),
    ring('violet-east', 317, 292, 43, 'purple', 0, 0, 90, ['green-north']),
    ring('green-west', 89, 346, 43, 'green', 220, 0, 0, ['amber-west']),
    ring('green-center', 191, 365, 43, 'green', 270, 0, 90, ['green-west']),
    ring('violet-lower', 308, 377, 43, 'purple', 0, 0, 180, ['violet-east']),
    rod('rose-u-lock', 188, 441, 222, 'red', 7, 97, ['green-center', 'violet-lower'], ['rose-u-lock'], 'u-lock'),
  ],
  7: [
    ring('amber-west', 91, 279, 45, 'orange', 30, 0, 120),
    rod('green-bar-north', 160, 275, 96, 'green', -40, 50, ['amber-west']),
    rod('blue-bar-north', 240, 278, 96, 'blue', 65, 155, ['green-bar-north']),
    ring('violet-center', 202, 319, 46, 'purple', 180, 0, 270, ['blue-bar-north']),
    ring('rose-east', 299, 342, 44, 'red', 350, 0, 80, ['violet-center']),
    ring('violet-west', 123, 378, 45, 'purple', 180, 0, 0, ['amber-west']),
    rod('green-bar-center', 145, 381, 92, 'green', -35, 55, ['violet-west']),
    ring('violet-lower', 237, 416, 46, 'purple', 100, 0, 190, ['rose-east']),
    rod('green-bar-south', 195, 489, 116, 'green', 8, 98, ['violet-lower']),
    ring('blue-south', 262, 493, 44, 'blue', 80, 0, 170, ['green-bar-south']),
  ],
  8: [
    ring('amber-west', 90, 305, 45, 'orange', 185, 0, 275),
    ring('blue-west', 176, 316, 45, 'blue', 180, 0, 270, ['amber-west']),
    ring('cyan-north', 283, 209, 43, 'cyan', 0, 0, 90, ['green-east'], ['cyan-north'], 'closed'),
    ring('green-east', 289, 296, 43, 'green', 180, 0, 270, ['amber-east']),
    ring('amber-east', 190, 361, 45, 'orange', 345, 0, 75, ['blue-west']),
    ring('green-west', 95, 376, 45, 'green', 200, 0, 290, ['amber-west']),
    ring('cyan-south', 150, 447, 46, 'cyan', 170, 0, 260, ['green-west']),
    ring('violet-south', 246, 452, 43, 'purple', 30, 0, 120, ['amber-east']),
  ],
  9: [
    ring('amber-north', 184, 159, 51, 'orange', 28, 0, 90, ['green-north'], ['amber-north'], 'c', [{ angle: 5, offset: 3 }, { angle: 331, offset: 4 }], 1),
    ring('green-north', 286, 118, 50, 'green', 270, 0, 180, [], ['green-north'], 'c', [{ angle: 164, offset: 4 }]),
    ring('amber-west', 62, 226, 50, 'orange', 0, 0, 90, ['blue-west'], ['amber-west'], 'c', [{ angle: 51, offset: 4 }]),
    ring('blue-west', 120, 315, 50, 'blue', 180, 0, 270, ['cyan-center'], ['blue-west'], 'c', [{ angle: 310, offset: 4 }, { angle: 145, offset: 3 }]),
    ring('cyan-center', 211, 351, 50, 'cyan', 90, 0, 0, ['violet-east'], ['cyan-center'], 'c', [{ angle: 213, offset: 3 }, { angle: 78, offset: 4 }]),
    ring('violet-east', 295, 297, 50, 'purple', 0, 0, 90, ['rose-hook'], ['violet-east'], 'closed', [{ angle: 240, offset: 4 }], 1),
    ring('rose-south', 117, 432, 50, 'red', 180, 0, 270, ['blue-west'], ['rose-south'], 'closed', [{ angle: 278, offset: 3 }]),
    ring('blue-east', 330, 383, 50, 'blue', 180, 0, 90, [], ['blue-east'], 'c', [{ angle: 225, offset: 4 }], 1),
    rod('rose-hook', 222, 212, 108, 'red', 52, 142, ['amber-north'], ['rose-hook'], 'hook', [[0, -13], [30, 19]]),
    rod('green-stem', 210, 417, 106, 'green', 90, 180, ['blue-east'], ['green-stem'], 'rod', [[0, 0]]),
  ],
  10: [
    ring('blue-north', 114, 164, 50, 'blue', 0, 0, 0, ['amber-hook'], ['blue-north', 'cyan-west'], 'c', [{ angle: 132, offset: 5 }], 1),
    rod('amber-hook', 207, 145, 112, 'orange', -42, 48, [], ['amber-hook'], 'short-hook', [[0, -25]]),
    ring('violet-north', 276, 162, 50, 'purple', 180, 0, 90, ['green-center'], ['violet-north'], 'c', [{ angle: 123, offset: 4 }, { angle: 58, offset: 4 }], 1),
    ring('cyan-west', 62, 276, 47, 'cyan', 0, 0, 90, ['blue-north'], ['cyan-west'], 's', [{ angle: 310, offset: 2 }]),
    ring('green-center', 205, 267, 50, 'green', 180, 0, 90, ['cyan-west'], ['green-center'], 'c', [{ angle: 137, offset: 4 }, { angle: 300, offset: 3 }]),
    ring('rose-east', 323, 267, 50, 'red', 0, 0, 180, ['violet-north'], ['rose-east', 'violet-south'], 'c', [{ angle: 222, offset: 4 }, { angle: 265, offset: 4 }]),
    ring('violet-south', 257, 362, 51, 'purple', 218, 0, 128, ['rose-east'], ['violet-south'], 'c', [{ angle: 55, offset: 4 }]),
    rod('rose-rail', 192, 350, 112, 'red', 0, 85, [], ['rose-rail'], 'hook', [[-12, -8]]),
  ],
  11: [
    ring('amber-north', 73, 146, 50, 'orange', 0, 0, 90, ['green-north'], ['amber-north'], 'c', [{ angle: 40, offset: 3 }]),
    ring('green-north', 251, 144, 51, 'green', 180, 0, 270, ['violet-east'], ['green-north'], 'c', [{ angle: 226, offset: 4 }, { angle: 48, offset: 4 }]),
    ring('violet-west', 162, 194, 51, 'purple', 180, 0, 270, ['green-west'], ['violet-west'], 'c', [{ angle: 225, offset: 4 }, { angle: 45, offset: 4 }, { angle: 108, offset: 3 }]),
    ring('violet-east', 334, 194, 50, 'purple', 0, 0, 90, ['rose-u-lock'], ['violet-east'], 'c', [{ angle: 225, offset: 4 }, { angle: 180, offset: 3 }]),
    ring('green-west', 77, 250, 50, 'green', 0, 0, 90, ['amber-north'], ['green-west'], 'c', [{ angle: 305, offset: 4 }]),
    ring('green-center', 201, 287, 50, 'green', 228, 0, 318, ['violet-west', 'green-west'], ['green-center', 'violet-south'], 'c', [{ angle: 285, offset: 3 }, { angle: 40, offset: 4 }]),
    ring('violet-south', 299, 295, 50, 'purple', 0, 0, 90, ['green-center', 'violet-east'], ['violet-south'], 'c', [{ angle: 225, offset: 4 }]),
    rod('rose-u-lock', 98, 363, 160, 'red', 27, 117, [], ['rose-u-lock'], 'u-lock'),
  ],
  12: [
    ring('amber-west', 67, 168, 51, 'orange', 0, 0, 90, ['green-rail-north'], ['amber-west'], 'c', [{ angle: 40, offset: 4 }, { angle: 305, offset: 3 }]),
    ring('violet-north', 220, 170, 51, 'purple', 270, 0, 0, ['blue-rail-north'], ['violet-north'], 'c', [{ angle: 45, offset: 3 }, { angle: 224, offset: 4 }], 1),
    ring('rose-east', 322, 250, 49, 'red', 180, 0, 270, ['violet-north'], ['rose-east'], 'c', [{ angle: 218, offset: 4 }]),
    ring('violet-west', 110, 291, 50, 'purple', 0, 0, 90, ['green-rail-middle'], ['violet-west'], 'c', [{ angle: 320, offset: 4 }, { angle: 45, offset: 3 }]),
    ring('violet-south', 243, 324, 51, 'purple', 230, 0, 320, ['rose-east'], ['violet-south'], 'c', [{ angle: 260, offset: 4 }, { angle: 70, offset: 3 }]),
    ring('blue-south', 272, 440, 43, 'blue', 145, 0, 235, ['green-rail-south'], ['blue-south'], 'c', [{ angle: 248, offset: 4 }]),
    rod('green-rail-north', 107, 131, 122, 'green', -48, 42, [], ['green-rail-north'], 'rod', [[0, 0]]),
    rod('blue-rail-north', 195, 117, 126, 'blue', 62, 152, [], ['blue-rail-north'], 'rod', [[0, 0]]),
    rod('green-rail-middle', 145, 263, 120, 'green', -30, 60, ['violet-north'], ['green-rail-middle'], 'rod', [[0, 0]]),
    rod('green-rail-south', 198, 414, 146, 'green', 2, 92, ['violet-south'], ['green-rail-south'], 'rod', [[0, 0]]),
  ],
};

// The Level 11 source capture uses a smaller tube radius than the adjacent
// levels. Keep that calibrated scale local to this board.
for (const level of [9, 10, 11, 12]) {
  for (const piece of BLUEPRINTS[level]) {
    if (piece.kind === 'ring') piece.radius *= level === 11 ? 0.82 : 0.9;
    else piece.length *= 0.9;
    piece.attachmentScale = 0.54;
  }
}

const state = {
  level: 1, score: 0, pieces: [], selectedId: null, hintedId: null, drag: null, won: false,
  tutorialSeen: false, handDismissed: false, musicEnabled: true, effectsEnabled: true, vibrationEnabled: true,
  toastTimer: 0, resultTimer: 0, detailsTimer: 0, saveRun: null,
};

function normalize(angle) { return (angle % 360 + 360) % 360; }
function angleDelta(from, to) { return ((from - to + 540) % 360) - 180; }
function clonePiece(piece) {
  return {
    ...piece,
    requires: [...piece.requires],
    clearIds: [...piece.clearIds],
    attachments: (piece.attachments || []).map((attachment) => typeof attachment === 'number' ? attachment : { ...attachment }),
  };
}
function svgEl(tag, attrs = {}) {
  const node = document.createElementNS(svgNS, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  return node;
}

function blueprintFor(level) {
  if (BLUEPRINTS[level]) return BLUEPRINTS[level].map(clonePiece);
  const templateLevel = 5 + ((level - 10) % 4);
  const offset = (level * 23) % 360;
  return BLUEPRINTS[templateLevel].map((piece, index) => {
    const copy = clonePiece(piece);
    copy.angle = normalize((index % 3) * 22 + offset);
    copy.release = normalize(copy.release + offset);
    if (index % 4 === 0) copy.x += (level % 3 - 1) * 9;
    if (index % 3 === 0) copy.y += ((level + index) % 3 - 1) * 8;
    return copy;
  });
}

function readState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    state.level = Math.max(1, Number(saved.level) || 1);
    state.score = Math.max(0, Number(saved.score) || 0);
    state.tutorialSeen = Boolean(saved.tutorialSeen);
    state.musicEnabled = saved.musicEnabled !== false;
    state.effectsEnabled = saved.effectsEnabled !== false;
    state.vibrationEnabled = saved.vibrationEnabled !== false;
    state.won = Boolean(saved.won);
    state.saveRun = saved.run || null;
  } catch (_) { /* A blocked storage API should not block a new puzzle. */ }
  const template = blueprintFor(state.level);
  const savedRun = state.saveRun && state.saveRun.level === state.level ? state.saveRun : null;
  const expectedIds = template.map((piece) => piece.id).sort();
  const savedIds = savedRun && savedRun.pieces ? Object.keys(savedRun.pieces).sort() : [];
  const run = savedRun && expectedIds.join('|') === savedIds.join('|') ? savedRun : null;
  if (savedRun && !run) state.score = 0;
  state.pieces = template.map((piece) => {
    const savedPiece = run && run.pieces && run.pieces[piece.id];
    return savedPiece ? { ...piece, angle: normalize(Number(savedPiece.angle) || 0), removed: Boolean(savedPiece.removed), clearing: false, pendingClear: false } : { ...piece, removed: false, clearing: false, pendingClear: false };
  });
  if (!run) state.won = false;
}

function saveState() {
  try {
    const pieces = {};
    for (const piece of state.pieces) pieces[piece.id] = { angle: piece.angle, removed: piece.removed || piece.clearing };
    const run = { level: state.level, pieces };
    state.saveRun = run;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      level: state.level, score: state.score, tutorialSeen: state.tutorialSeen,
      won: state.won || state.pieces.every((piece) => piece.removed || piece.clearing),
      musicEnabled: state.musicEnabled, effectsEnabled: state.effectsEnabled,
      vibrationEnabled: state.vibrationEnabled, run,
    }));
  } catch (_) { /* The current puzzle remains playable without persistence. */ }
}

function pointAt(radius, degrees) {
  const radians = degrees * Math.PI / 180;
  return { x: radius * Math.cos(radians), y: radius * Math.sin(radians) };
}

function arcPath(radius, gapCenter, gapSize) {
  const start = gapCenter + gapSize / 2;
  const end = gapCenter - gapSize / 2 + 360;
  const a = pointAt(radius, start); const b = pointAt(radius, end);
  return `M ${a.x.toFixed(2)} ${a.y.toFixed(2)} A ${radius} ${radius} 0 1 1 ${b.x.toFixed(2)} ${b.y.toFixed(2)}`;
}

function trianglePath(radius, gapEdge = 0) {
  const vertices = [-90, 30, 150].map((angle) => pointAt(radius, angle));
  const commands = [];
  for (let index = 0; index < 3; index += 1) {
    const start = vertices[index]; const end = vertices[(index + 1) % 3];
    if (index === gapEdge) {
      const one = { x: start.x + (end.x - start.x) * .38, y: start.y + (end.y - start.y) * .38 };
      const two = { x: start.x + (end.x - start.x) * .62, y: start.y + (end.y - start.y) * .62 };
      commands.push(`M ${start.x} ${start.y} L ${one.x} ${one.y}`, `M ${two.x} ${two.y} L ${end.x} ${end.y}`);
    } else commands.push(`M ${start.x} ${start.y} L ${end.x} ${end.y}`);
  }
  return commands.join(' ');
}

function shapeGeometry(piece) {
  if (piece.kind === 'rod') {
    const length = piece.length || 86;
    if (piece.shape === 'u-lock') return {
      path: `M ${-length / 2} -68 L ${-length / 2} 8 Q ${-length / 2} 23 ${-length / 2 + 15} 23 L ${length / 2 - 15} 23 Q ${length / 2} 23 ${length / 2} 8 L ${length / 2} -68`,
      scale: 1, width: 14, endpoints: [[-length / 2, -68], [length / 2, -68]],
      couplers: [[-length / 2, -39], [length / 2, -39]],
    };
    if (piece.shape === 'hook' || piece.shape === 'short-hook') {
      const endX = piece.shape === 'short-hook' ? length / 2 - 8 : length / 2;
      const endY = piece.shape === 'short-hook' ? 18 : 35;
      return {
        path: `M ${-length / 2} -22 L ${length / 2 - 23} -22 Q ${length / 2} -22 ${length / 2} 1 L ${endX} ${endY}`,
        scale: 1, width: 14, endpoints: [[-length / 2, -22], [endX, endY]],
        couplers: piece.shape === 'short-hook' ? [[10, -31]] : [[-length / 2 + 30, -22], [length / 2, 5]],
      };
    }
    return { path: `M ${-length / 2} 0 L ${length / 2} 0`, scale: 1, width: 14, endpoints: [[-length / 2, 0], [length / 2, 0]], couplers: [[0, 0]] };
  }
  const gapSize = piece.shape === 'closed' ? 13 : piece.shape === 'u' ? 112 : piece.shape === 'd' ? 38 : 62;
  if (piece.shape === 'triangle') return { path: trianglePath(piece.radius, 0), scale: 1, width: 13, endpoints: [] };
  if (piece.shape === 's') {
    const r = piece.radius;
    return { path: `M ${-r} ${-r * .58} C ${-r * .42} ${-r * .88}, ${r * .35} ${-r * .48}, ${r * .05} 0 C ${-r * .3} ${r * .48}, ${r * .45} ${r * .86}, ${r} ${r * .56}`, scale: 1, width: 14, endpoints: [[-r, -r * .58], [r, r * .56]] };
  }
  const path = arcPath(piece.radius, piece.gap, gapSize);
  const scale = piece.shape === 'd' ? .76 : 1;
  const first = pointAt(piece.radius, piece.gap + gapSize / 2);
  const second = pointAt(piece.radius, piece.gap - gapSize / 2);
  return { path, scale, width: 17, endpoints: [[first.x, first.y], [second.x, second.y]] };
}

function makeShapeMarkup(piece) {
  const color = COLORS[piece.color] || COLORS.orange;
  const geometry = shapeGeometry(piece);
  const transformScale = geometry.scale !== 1 ? ` transform="scale(1 ${geometry.scale})"` : '';
  const isRod = piece.kind === 'rod';
  const shadowClass = isRod ? 'piece-rod-shadow' : 'piece-shadow';
  const bodyClass = isRod ? 'piece-rod-body' : 'piece-body';
  const paths = `<path class="piece-underside" d="${geometry.path}" stroke="${color.dark}"/><path class="${shadowClass}" d="${geometry.path}"/><path class="piece-rim" d="${geometry.path}" stroke="${color.dark}"/><path class="${bodyClass}" d="${geometry.path}" stroke="url(#ring-${piece.color})"/><path class="piece-sheen" d="${geometry.path}"/><path class="piece-gloss" d="${geometry.path}"/>`;
  const anchors = (piece.attachments || []).map((attachment) => {
    const spec = typeof attachment === 'number' ? { angle: attachment } : attachment;
    const radius = (piece.radius || piece.length / 2) + (spec.offset || 18);
    const point = pointAt(radius, spec.angle);
    const scale = spec.scale || piece.attachmentScale || 1;
    return `<g class="piece-anchor" transform="translate(${point.x.toFixed(2)} ${point.y.toFixed(2)}) rotate(${spec.angle}) scale(${scale})"><rect class="piece-anchor-shadow" x="-16" y="-22" width="32" height="44" rx="6"/><rect class="piece-anchor-edge" x="-15" y="-20" width="30" height="40" rx="6" fill="${color.stroke}"/><rect class="piece-anchor-body" x="-13" y="-18" width="26" height="36" rx="5" fill="url(#ring-${piece.color})"/><path class="piece-anchor-gloss" d="M -7 -13 H 7"/></g>`;
  }).join('');
  const couplers = (piece.couplers || geometry.couplers || []).map(([x, y]) => `<g transform="translate(${x} ${y})"><rect class="metal-coupler" x="-11" y="-15" width="22" height="30" rx="5"/><path class="metal-groove" d="M -7 -6 H 7 M -7 6 H 7"/></g>`).join('');
  return `<g${transformScale}>${paths}${anchors}${couplers}</g>`;
}

function pieceLabel(piece) {
  const tone = (COLORS[piece.color] || COLORS.orange).label;
  return `${tone} ${piece.kind === 'rod' ? 'link' : 'ring'}`;
}

function drawPiece(piece) {
  const laterTones = { orange: '#de7e26', green: '#24b046', red: '#d33248', blue: '#3f79d7', cyan: '#26afbe', purple: '#813dcc' };
  const tone = state.level >= 9 ? (laterTones[piece.color] || COLORS.orange.stroke) : COLORS[piece.color].stroke;
  const outline = state.level >= 9 ? tone : COLORS[piece.color].dark;
  const group = svgEl('g', {
    class: `puzzle-piece${state.level >= 9 ? ' is-later-level' : ''}${state.level === 11 ? ' is-level11-board' : ''}${state.level === 12 ? ' is-level12-board' : ''}${piece.id === state.selectedId ? ' is-selected' : ''}${piece.id === state.hintedId ? ' is-hinted' : ''}${piece.clearing ? ' is-clearing' : ''}`,
    'data-piece-id': piece.id, role: 'button', tabindex: 0,
    style: `--piece-tone:${tone};--piece-outline:${outline}`,
    'aria-label': `${pieceLabel(piece)}. Drag to rotate.`,
    transform: `translate(${piece.x} ${piece.y}) rotate(${piece.angle})`,
  });
  group.innerHTML = makeShapeMarkup(piece);
  if (piece.id === state.hintedId) {
    const direction = piece.kind === 'rod' ? -90 : piece.gap + piece.release;
    const distance = piece.kind === 'rod' ? Math.max(54, piece.length * .54) : piece.radius + 24;
    const start = pointAt(Math.max(20, distance - 12), direction);
    const beacon = pointAt(distance, direction);
    group.appendChild(svgEl('path', { class: 'hint-ray', d: `M ${start.x} ${start.y} L ${beacon.x} ${beacon.y}` }));
    group.appendChild(svgEl('circle', { class: 'hint-beacon', cx: beacon.x, cy: beacon.y, r: 8 }));
  }
  return group;
}

function renderBoard() {
  ui.pieces.replaceChildren();
  const active = state.pieces.filter((piece) => !piece.removed).sort((a, b) => (a.z || 0) - (b.z || 0));
  for (const piece of active) ui.pieces.appendChild(drawPiece(piece));
  ui.level.textContent = `Level ${state.level}`;
  ui.score.textContent = String(state.score);
  ui.tutorial.classList.toggle('is-hidden', state.level > 3 || state.won);
  ui.hand.classList.toggle('is-hidden', state.level > 3 || state.handDismissed || state.won);
  ui.board.setAttribute('aria-label', `Level ${state.level}; score ${state.score}; ${active.length} pieces remain. Drag a ring to rotate it.`);
  updateSettingsRows();
}

function updateTransform(piece) {
  const group = ui.pieces.querySelector(`[data-piece-id="${piece.id}"]`);
  if (group) group.setAttribute('transform', `translate(${piece.x} ${piece.y}) rotate(${piece.angle})`);
}

function updateSettingsRows() {
  const rows = [
    [ui.musicToggle, state.musicEnabled],
    [ui.effectsToggle, state.effectsEnabled],
    [ui.vibrationToggle, state.vibrationEnabled],
  ];
  for (const [button, enabled] of rows) {
    button.setAttribute('aria-pressed', String(enabled));
    button.querySelector('b').textContent = enabled ? 'ON' : 'OFF';
  }
}

function showToast(message, error = false) {
  window.clearTimeout(state.toastTimer);
  ui.toast.textContent = message;
  ui.toast.classList.toggle('is-error', error);
  ui.toast.classList.add('is-visible');
  state.toastTimer = window.setTimeout(() => ui.toast.classList.remove('is-visible'), 1550);
}

function vibrate(pattern) {
  if (state.vibrationEnabled && navigator.vibrate) navigator.vibrate(pattern);
}

function openDialog(dialog) {
  ui.modal.hidden = false;
  ui.modal.classList.toggle('is-celebrating', dialog === ui.result);
  ui.modal.classList.toggle('is-level11-reveal', dialog === ui.result && state.level === 11);
  document.querySelectorAll('.dialog').forEach((card) => { card.hidden = card !== dialog; });
}

function closeDialog() {
  window.clearTimeout(state.resultTimer);
  window.clearTimeout(state.detailsTimer);
  document.querySelectorAll('.dialog').forEach((card) => { card.hidden = true; });
  ui.modal.classList.remove('is-celebrating');
  ui.modal.classList.remove('is-level11-reveal');
  ui.modal.hidden = true;
}

function svgPoint(event) {
  const point = ui.board.createSVGPoint();
  point.x = event.clientX; point.y = event.clientY;
  return point.matrixTransform(ui.board.getScreenCTM().inverse());
}

function localAngle(point, piece) {
  return Math.atan2(point.y - piece.y, point.x - piece.x) * 180 / Math.PI;
}

function setSelected(piece) {
  state.selectedId = piece.id;
  ui.pieces.querySelectorAll('.puzzle-piece').forEach((group) => group.classList.toggle('is-selected', group.dataset.pieceId === piece.id));
}

function onPointerDown(event) {
  const group = event.target.closest('[data-piece-id]');
  if (!group || state.won) return;
  const piece = state.pieces.find((item) => item.id === group.dataset.pieceId);
  if (!piece || piece.removed || piece.clearing || piece.pendingClear) return;
  state.handDismissed = true;
  ui.hand.classList.add('is-hidden');
  audio.unlock();
  setSelected(piece);
  const point = svgPoint(event);
  state.drag = { id: piece.id, pointerId: event.pointerId, startAngle: localAngle(point, piece), startRotation: piece.angle, moved: 0 };
  try { ui.board.setPointerCapture(event.pointerId); } catch (_) { /* Pointer capture can be unavailable in an embedded browser. */ }
  event.preventDefault();
}

function onPointerMove(event) {
  if (!state.drag || state.drag.pointerId !== event.pointerId) return;
  const piece = state.pieces.find((item) => item.id === state.drag.id);
  if (!piece) return;
  const point = svgPoint(event);
  const current = localAngle(point, piece);
  const delta = angleDelta(current, state.drag.startAngle);
  piece.angle = normalize(state.drag.startRotation + delta);
  state.drag.moved = Math.max(state.drag.moved, Math.abs(delta));
  updateTransform(piece);
  const group = ui.pieces.querySelector(`[data-piece-id="${piece.id}"]`);
  if (group) group.classList.toggle('is-aligned', Math.abs(angleDelta(piece.angle, piece.release)) <= CAPTURE_TOLERANCE);
  if (Math.abs(delta) > 7) audio.playTurn(delta / 45);
}

function available(piece) {
  return piece.requires.every((id) => {
    const blocker = state.pieces.find((candidate) => candidate.id === id);
    return !blocker || blocker.removed;
  });
}

function tryRelease(piece) {
  const diff = Math.abs(angleDelta(piece.angle, piece.release));
  if (diff > CAPTURE_TOLERANCE) {
    audio.playTurn(2);
    showToast('Keep turning until the opening lines up');
    return;
  }
  if (!available(piece)) {
    const blockers = piece.requires.map((id) => state.pieces.find((candidate) => candidate.id === id)).filter((candidate) => candidate && !candidate.removed);
    const color = blockers.length ? pieceLabel(blockers[0]).replace(/ ring| link/, '') : 'another ring';
    const group = ui.pieces.querySelector(`[data-piece-id="${piece.id}"]`);
    if (group) { group.classList.remove('is-blocked'); void group.getBBox(); group.classList.add('is-blocked'); }
    audio.playBlocked();
    vibrate(24);
    showToast(`Still held by the ${color} piece`, true);
    return;
  }
  const ids = [...new Set(piece.clearIds)].filter((id) => {
    const item = state.pieces.find((candidate) => candidate.id === id);
    return item && !item.removed && !item.clearing && !item.pendingClear;
  });
  if (!ids.length) return;
  ids.forEach((id) => { const item = state.pieces.find((candidate) => candidate.id === id); if (item) item.pendingClear = true; });
  const group = ui.pieces.querySelector(`[data-piece-id="${piece.id}"]`);
  if (group) group.classList.add('is-aligned');
  audio.playCatch();
  vibrate(9);
  window.setTimeout(() => clearPieces(ids), 135);
}

function clearPieces(ids) {
  const index = state.pieces.filter((piece) => piece.removed || piece.clearing).length;
  const clearSet = new Set(ids);
  state.pieces.filter((piece) => clearSet.has(piece.id)).forEach((piece) => { piece.pendingClear = false; piece.clearing = true; });
  state.score += ids.length * 100;
  ui.score.textContent = String(state.score);
  ui.scoreLabel.classList.remove('is-bumping');
  void ui.scoreLabel.offsetWidth;
  ui.scoreLabel.classList.add('is-bumping');
  audio.playRelease(index);
  vibrate([8, 14, 9]);
  saveState();
  renderBoard();
  window.setTimeout(() => {
    state.pieces.filter((piece) => clearSet.has(piece.id)).forEach((piece) => { piece.clearing = false; piece.removed = true; });
    state.selectedId = null;
    renderBoard();
    saveState();
    if (state.pieces.every((piece) => piece.removed)) completeLevel();
    else if (state.level < 9) showToast(ids.length > 1 ? `${ids.length} rings untied` : 'Ring untied');
  }, 380);
}

function onPointerUp(event) {
  if (!state.drag || state.drag.pointerId !== event.pointerId) return;
  const drag = state.drag;
  state.drag = null;
  try { ui.board.releasePointerCapture(event.pointerId); } catch (_) { /* A canceled pointer may already be released. */ }
  const piece = state.pieces.find((item) => item.id === drag.id);
  if (!piece) return;
  if (drag.moved > 8) {
    tryRelease(piece);
    saveState();
  } else {
    setSelected(piece);
    if (Math.abs(angleDelta(piece.angle, piece.release)) <= CAPTURE_TOLERANCE) tryRelease(piece);
  }
}

function rotateByKeyboard(piece, amount) {
  if (!piece || state.won) return;
  audio.unlock();
  piece.angle = normalize(piece.angle + amount);
  setSelected(piece);
  updateTransform(piece);
  audio.playTurn(amount / 45);
  if (Math.abs(angleDelta(piece.angle, piece.release)) <= CAPTURE_TOLERANCE) tryRelease(piece);
  saveState();
}

function completeLevel() {
  if (state.won) return;
  state.won = true;
  audio.playWin();
  vibrate([18, 22, 36]);
  $('#resultScore').textContent = String(state.score);
  $('#nextLevelButton').textContent = `Level ${state.level + 1}`;
  $('#resultDetails').classList.add('is-hidden');
  saveState();
  window.clearTimeout(state.resultTimer);
  window.clearTimeout(state.detailsTimer);
  window.setTimeout(() => {
    ui.tutorial.classList.add('is-hidden');
    ui.hand.classList.add('is-hidden');
  }, 550);
  // The Level 10 ribbon follows the 202.4s→203.7s source transition.
  const resultDelay = state.level === 10 || state.level === 11 ? 785 : 920;
  state.resultTimer = window.setTimeout(() => {
    openDialog(ui.result);
    const detailsDelay = state.level === 10 ? 300 : state.level === 11 ? 800 : 1500;
    state.detailsTimer = window.setTimeout(() => $('#resultDetails').classList.remove('is-hidden'), detailsDelay);
  }, resultDelay);
}

function nextLevel() {
  closeDialog();
  state.level += 1;
  state.score = 0;
  state.won = false;
  state.pieces = blueprintFor(state.level).map((piece) => ({ ...piece, removed: false, clearing: false }));
  state.selectedId = null;
  state.hintedId = null;
  state.tutorialSeen = state.level >= 4;
  state.handDismissed = state.level > 3;
  renderBoard();
  saveState();
}

function restartLevel() {
  closeDialog();
  state.score = 0;
  state.won = false;
  state.selectedId = null;
  state.hintedId = null;
  state.handDismissed = state.level > 3;
  state.pieces = blueprintFor(state.level).map((piece) => ({ ...piece, removed: false, clearing: false }));
  renderBoard();
  saveState();
  showToast('Level restarted');
}

function showHint() {
  const piece = state.pieces.find((item) => !item.removed && !item.clearing && !item.pendingClear && available(item));
  closeDialog();
  if (!piece) { showToast('No loose ring is ready'); return; }
  state.hintedId = piece.id;
  setSelected(piece);
  audio.unlock();
  audio.playHint();
  showToast(`Try the ${pieceLabel(piece)} first`);
  renderBoard();
}

function togglePreference(kind) {
  audio.unlock();
  if (kind === 'music') {
    state.musicEnabled = !state.musicEnabled;
    audio.setMusicEnabled(state.musicEnabled);
  } else if (kind === 'effects') {
    state.effectsEnabled = !state.effectsEnabled;
    audio.setEffectsEnabled(state.effectsEnabled);
  } else {
    state.vibrationEnabled = !state.vibrationEnabled;
    if (state.vibrationEnabled) vibrate(9);
  }
  updateSettingsRows();
  saveState();
}

ui.board.addEventListener('pointerdown', onPointerDown);
window.addEventListener('pointermove', onPointerMove);
window.addEventListener('pointerup', onPointerUp);
window.addEventListener('pointercancel', onPointerUp);
ui.board.addEventListener('keydown', (event) => {
  const group = event.target.closest('[data-piece-id]');
  const piece = group && state.pieces.find((item) => item.id === group.dataset.pieceId);
  if (!piece) return;
  if (event.key === 'ArrowLeft') { event.preventDefault(); rotateByKeyboard(piece, -15); }
  if (event.key === 'ArrowRight') { event.preventDefault(); rotateByKeyboard(piece, 15); }
});

$('#settingsButton').addEventListener('click', () => { audio.unlock(); openDialog(ui.settings); });
$('#restartButton').addEventListener('click', restartLevel);
$('#nextLevelButton').addEventListener('click', nextLevel);
$('#hintButton').addEventListener('click', showHint);
$('#musicToggle').addEventListener('click', () => togglePreference('music'));
$('#effectsToggle').addEventListener('click', () => togglePreference('effects'));
$('#vibrationToggle').addEventListener('click', () => togglePreference('vibration'));
document.querySelectorAll('[data-close]').forEach((button) => button.addEventListener('click', closeDialog));
ui.modal.addEventListener('click', (event) => { if (event.target === ui.modal && !state.won) closeDialog(); });
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !ui.modal.hidden && !state.won) closeDialog();
  if (event.key === 'r' && ui.modal.hidden) restartLevel();
});

readState();
audio.setMusicEnabled(state.musicEnabled);
audio.setEffectsEnabled(state.effectsEnabled);
renderBoard();
if (state.won && state.pieces.every((piece) => piece.removed)) {
  $('#resultScore').textContent = String(state.score);
  $('#nextLevelButton').textContent = `Level ${state.level + 1}`;
  $('#resultDetails').classList.remove('is-hidden');
  openDialog(ui.result);
}
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('./sw.js').catch(() => {});

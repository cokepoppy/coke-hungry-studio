import { SplashBusterAudio } from './audio.js';

const $ = (selector) => document.querySelector(selector);
const STORAGE_KEY = 'splash-buster-progress-v1';
const W = 400;
const H = 760;
const GROUND = 468;
const GRAVITY = 920;
const MUZZLE = { x: 200, y: 748 };
const carnivalBackground = new Image();
carnivalBackground.src = new URL('./assets/carnival-background.jpg', import.meta.url).href;
const COLORS = {
  wood: ['#e3a84f', '#a85a35', '#ffe18a'], glass: ['#7ee3dc', '#2796ae', '#d4fff3'],
  stone: ['#82b7d4', '#385b9c', '#c8f4ef'], ice: ['#66d5ff', '#168bd0', '#e1ffff'],
  can: ['#fc6b4f', '#bb2851', '#ffe372'], fruit: ['#ffbf37', '#e95a39', '#fff179'], duck: ['#ffe03d', '#e89b1c', '#fff8a0'],
  barrel: ['#d96f54', '#944b52', '#ffbf6a'],
};
const PAINTS = {
  blue: ['#31cafa', '#1176d1', '#a8f9ff'], purple: ['#a94df1', '#5326b4', '#ebbdff'],
  red: ['#f34055', '#a92356', '#ffadb0'], yellow: ['#ffd332', '#df8423', '#fff6a0'],
};

const LEVELS = {
  1: { name: 'First Splash', shots: 20, threeAt: 16, twoAt: 10, group: 'cans', bodies: [
    body('plinth', 'wood', 200, 447, 168, 22, false, 'cans'),
    body('foot-left', 'stone', 160, 420, 34, 34, false, 'cans', ['plinth'], 'blue'),
    body('foot-right', 'stone', 240, 420, 34, 34, false, 'cans', ['plinth'], 'blue'),
    body('base-target-left', 'ice', 174, 416, 26, 34, true, 'cans', ['plinth'], 'purple'),
    body('base-target-center', 'can', 200, 416, 26, 34, true, 'cans', ['plinth'], 'red'),
    body('base-target-right', 'ice', 226, 416, 26, 34, true, 'cans', ['plinth'], 'blue'),
    body('lower-beam', 'wood', 200, 390, 150, 14, false, 'cans', ['foot-left', 'foot-right']),
    body('lower-left', 'wood', 158, 359, 34, 39, false, 'cans', ['lower-beam'], 'purple'),
    body('lower-mid-left', 'wood', 186, 359, 34, 39, false, 'cans', ['lower-beam'], 'blue'),
    body('lower-mid-right', 'wood', 214, 359, 34, 39, false, 'cans', ['lower-beam'], 'blue'),
    body('lower-right', 'wood', 242, 359, 34, 39, false, 'cans', ['lower-beam'], 'purple'),
    body('mid-beam', 'wood', 200, 329, 124, 13, false, 'cans', ['lower-left', 'lower-mid-left', 'lower-mid-right', 'lower-right']),
    body('mid-left', 'can', 168, 299, 32, 38, true, 'cans', ['mid-beam'], 'red'),
    body('mid-core', 'ice', 200, 299, 38, 38, true, 'cans', ['mid-beam'], 'purple'),
    body('mid-right', 'can', 232, 299, 32, 38, true, 'cans', ['mid-beam'], 'red'),
    body('top-beam', 'wood', 200, 268, 94, 12, false, 'cans', ['mid-left', 'mid-core', 'mid-right']),
    body('top-left', 'ice', 180, 239, 36, 38, true, 'cans', ['top-beam'], 'yellow'),
    body('top-right', 'ice', 220, 239, 36, 38, true, 'cans', ['top-beam'], 'yellow'),
    body('crown', 'ice', 200, 202, 30, 40, false, 'cans', ['top-left', 'top-right'], 'purple'),
  ] },
  2: { name: 'Candy Columns', shots: 20, threeAt: 16, twoAt: 10, bodies: [
    body('plinth', 'wood', 200, 437, 282, 23, false, 'candy'),
    body('foot-left', 'can', 101, 413, 48, 34, false, 'candy', ['plinth'], 'purple'),
    body('foot-center', 'can', 200, 413, 48, 34, false, 'candy', ['plinth'], 'purple'),
    body('foot-right', 'can', 299, 413, 48, 34, false, 'candy', ['plinth'], 'purple'),
    body('lower-beam', 'can', 200, 382, 282, 32, false, 'candy', ['foot-left', 'foot-center', 'foot-right'], 'purple'),
    body('pillar-left', 'can', 102, 320, 48, 103, true, 'candy', ['lower-beam'], 'purple'),
    body('pillar-center', 'can', 200, 320, 48, 103, true, 'candy', ['lower-beam'], 'purple'),
    body('pillar-right', 'can', 298, 320, 48, 103, true, 'candy', ['lower-beam'], 'purple'),
    body('upper-beam', 'can', 200, 254, 282, 39, false, 'candy', ['pillar-left', 'pillar-center', 'pillar-right'], 'purple'),
    body('top-row-left', 'can', 151, 213, 46, 39, true, 'candy', ['upper-beam'], 'purple'),
    body('top-row-center', 'can', 200, 213, 46, 39, true, 'candy', ['upper-beam'], 'purple'),
    body('top-row-right', 'can', 249, 213, 46, 39, true, 'candy', ['upper-beam'], 'purple'),
    body('crown-left', 'can', 176, 171, 45, 40, true, 'candy', ['top-row-center'], 'purple'),
    body('crown-right', 'can', 224, 171, 45, 40, true, 'candy', ['top-row-center'], 'purple'),
  ] },
  3: { name: 'Barrel Bounce', shots: 6, threeAt: 4, twoAt: 2, bodies: [
    body('base-left', 'stone', 211, 496, 50, 28, false, 'stack'), body('base-right', 'stone', 283, 496, 50, 28, false, 'stack'),
    body('shelf', 'wood', 247, 461, 122, 20, false, 'stack', ['base-left', 'base-right']), body('fruit-left', 'fruit', 218, 427, 34, 43, true, 'stack', ['shelf']),
    body('barrel', 'barrel', 257, 428, 38, 47, false, 'barrel', ['shelf']), body('fruit-right', 'fruit', 296, 427, 34, 43, true, 'stack', ['shelf']),
    body('glass-top', 'glass', 257, 383, 31, 43, true, 'stack', ['barrel']),
  ] },
  4: { name: 'Ice Breaker', shots: 7, threeAt: 5, twoAt: 2, bodies: [
    body('ice-left', 'ice', 218, 490, 54, 31, false, 'ice-stack'), body('ice-right', 'ice', 276, 490, 54, 31, false, 'ice-stack'),
    body('crossbar', 'wood', 247, 451, 112, 20, false, 'ice-stack', ['ice-left', 'ice-right']), body('target-a', 'glass', 218, 415, 29, 46, true, 'ice-stack', ['crossbar']),
    body('target-b', 'glass', 250, 415, 29, 46, true, 'ice-stack', ['crossbar']), body('target-c', 'glass', 282, 415, 29, 46, true, 'ice-stack', ['crossbar']),
    body('ice-cap', 'ice', 249, 375, 65, 24, false, 'ice-stack', ['target-b']),
  ] },
  5: { name: 'Duckling Day', shots: 7, threeAt: 5, twoAt: 2, bodies: [
    body('wood-foot-a', 'wood', 211, 496, 43, 27, false, 'ducks'), body('wood-foot-b', 'wood', 282, 496, 43, 27, false, 'ducks'),
    body('wood-deck', 'wood', 247, 461, 132, 20, false, 'ducks', ['wood-foot-a', 'wood-foot-b']), body('duck-a', 'duck', 213, 425, 39, 43, true, 'ducks', ['wood-deck']),
    body('crate', 'wood', 253, 423, 49, 45, false, 'ducks', ['wood-deck']), body('duck-b', 'duck', 296, 425, 39, 43, true, 'ducks', ['wood-deck']),
    body('duck-c', 'duck', 253, 376, 40, 43, true, 'ducks', ['crate']),
  ] },
  6: { name: 'Wood Works', shots: 25, threeAt: 20, twoAt: 14, bodies: makeWoodIntroBodies() },
  7: { name: 'Stone Steps', shots: 8, threeAt: 6, twoAt: 3, bodies: [
    body('stone-a', 'stone', 200, 495, 47, 31, false, 'stones'), body('stone-b', 'stone', 246, 495, 47, 31, false, 'stones'),
    body('stone-c', 'stone', 292, 495, 47, 31, false, 'stones'), body('stone-d', 'stone', 223, 458, 47, 31, false, 'stones', ['stone-a', 'stone-b']),
    body('stone-e', 'stone', 269, 458, 47, 31, false, 'stones', ['stone-b', 'stone-c']), body('barrel-top', 'barrel', 246, 416, 37, 48, false, 'stones', ['stone-d', 'stone-e']),
    body('glass-left', 'glass', 221, 414, 28, 43, true, 'stones', ['stone-d']), body('glass-right', 'glass', 272, 414, 28, 43, true, 'stones', ['stone-e']),
  ] },
  8: { name: 'Double Trouble', shots: 9, threeAt: 7, twoAt: 4, bodies: [
    body('left-foot', 'wood', 190, 495, 51, 28, false, 'left'), body('left-shelf', 'wood', 211, 458, 94, 20, false, 'left', ['left-foot']),
    body('left-target-a', 'glass', 190, 423, 29, 44, true, 'left', ['left-shelf']), body('left-target-b', 'glass', 221, 423, 29, 44, true, 'left', ['left-shelf']),
    body('center-barrel', 'barrel', 255, 477, 36, 46, false, 'center'),
    body('right-foot-a', 'stone', 292, 495, 46, 28, false, 'right'), body('right-foot-b', 'stone', 338, 495, 46, 28, false, 'right'),
    body('right-beam', 'wood', 315, 458, 93, 20, false, 'right', ['right-foot-a', 'right-foot-b']), body('right-target-a', 'fruit', 292, 422, 34, 44, true, 'right', ['right-beam']),
    body('right-target-b', 'fruit', 338, 422, 34, 44, true, 'right', ['right-beam']), body('right-cap', 'ice', 315, 382, 61, 26, false, 'right', ['right-target-a', 'right-target-b']),
  ] },
};

function body(id, material, x, y, w, h, target, group, supports = [], paint = null) {
  return { id, material, x, y, w, h, target, group, supports, paint, hp: material === 'stone' || material === 'ice' ? 2 : 1 };
}

function makeWoodIntroBodies() {
  const block = (id, x, y, w, h, supports) => body(id, 'wood', x, y, w, h, true, 'wood-intro', supports);
  const platform = body('plinth', 'wood', 200, 442, 330, 22, false, 'wood-intro');
  const base = [
    block('wood-base-left-a', 73, 411, 42, 35, ['plinth']),
    block('wood-base-left-b', 112, 411, 42, 35, ['plinth']),
    block('wood-base-center', 200, 411, 82, 32, ['plinth']),
    block('wood-base-right-a', 288, 411, 42, 35, ['plinth']),
    block('wood-base-right-b', 327, 411, 42, 35, ['plinth']),
  ];
  const row1 = [
    block('wood-row-1-left', 94, 371, 82, 31, [base[0].id, base[1].id]),
    block('wood-row-1-center', 200, 371, 42, 35, [base[2].id]),
    block('wood-row-1-right', 306, 371, 82, 31, [base[3].id, base[4].id]),
  ];
  const row2 = [
    block('wood-row-2-left-a', 73, 331, 42, 35, [row1[0].id]),
    block('wood-row-2-left-b', 112, 331, 42, 35, [row1[0].id]),
    block('wood-row-2-center', 200, 331, 82, 31, [row1[1].id]),
    block('wood-row-2-right-a', 288, 331, 42, 35, [row1[2].id]),
    block('wood-row-2-right-b', 327, 331, 42, 35, [row1[2].id]),
  ];
  const row3 = [
    block('wood-row-3-left', 94, 291, 82, 31, [row2[0].id, row2[1].id]),
    block('wood-row-3-center', 200, 291, 42, 35, [row2[2].id]),
    block('wood-row-3-right', 306, 291, 82, 31, [row2[3].id, row2[4].id]),
  ];
  const row4 = [
    block('wood-row-4-left-a', 73, 251, 42, 35, [row3[0].id]),
    block('wood-row-4-left-b', 112, 251, 42, 35, [row3[0].id]),
    block('wood-row-4-center', 200, 251, 82, 31, [row3[1].id]),
    block('wood-row-4-right-a', 288, 251, 42, 35, [row3[2].id]),
    block('wood-row-4-right-b', 327, 251, 42, 35, [row3[2].id]),
  ];
  const row5 = [
    block('wood-row-5-left', 81, 211, 42, 35, [row4[0].id, row4[1].id]),
    block('wood-row-5-center', 200, 211, 42, 35, [row4[2].id]),
    block('wood-row-5-right', 319, 211, 42, 35, [row4[3].id, row4[4].id]),
  ];
  const blocks = [platform, ...base, ...row1, ...row2, ...row3, ...row4, ...row5];
  const targetIds = new Set([
    'wood-base-center', 'wood-row-1-left', 'wood-row-2-right-b',
    'wood-row-3-left', 'wood-row-4-center', 'wood-row-4-right-b'
  ]);
  for (const item of blocks) {
    item.target = targetIds.has(item.id);
    if (item.target) item.supports = ['plinth'];
  }
  for (const item of blocks) {
    if (!item.target) item.supports = item.supports.map((support) => targetIds.has(support) ? 'plinth' : support);
  }
  return blocks;
}

function makeLevel(number) {
  let level;
  if (LEVELS[number]) level = structuredClone(LEVELS[number]);
  else {
    level = structuredClone(LEVELS[4 + ((number - 9) % 4)]);
    const shift = ((number * 19) % 35) - 17;
    level.name = ['Fizzy Factory', 'Sky High Smash', 'Jelly Jumble', 'Crystal Crash'][number % 4];
    level.bodies.forEach((item, index) => {
      item.x += index % 2 ? shift : -shift * .45;
      item.y += ((number + index * 3) % 3) * 4;
      if (index % 5 === number % 5 && item.material === 'wood') { item.material = 'ice'; item.hp = 2; }
    });
  }
  if (number === 6) return level;
  if (number > 2) {
    level.shots *= 4;
    level.threeAt *= 4;
    level.twoAt *= 4;
    level.bodies.forEach((item) => {
      item.x = 200 + (item.x - 258) * 1.35;
      item.y = GROUND + (item.y - 516) * 1.62;
      item.w *= 1.2;
      item.h *= 1.45;
    });
  }
  return level;
}

const ui = {
  shell: $('#gameShell'), canvas: $('#playfield'), ctx: $('#playfield').getContext('2d'), level: $('#levelValue'), name: $('#levelName'), timer: $('#timerValue'),
  targets: $('#targetsValue'), goalFill: $('#goalFill'), ammo: $('#ammoValue'), ammoDots: $('#ammoDots'), coins: $('#coinValue'),
  aim: $('#aimReadout'), toast: $('#toast'), floatLayer: $('#floatLayer'), modal: $('#modalLayer'),
  sourceTip: $('#sourceTip'),
  woodIntro: $('#woodIntroDialog'), woodIntroContinue: $('#woodIntroContinue'),
  tutorial: $('#tutorialDialog'), pause: $('#pauseDialog'), result: $('#resultDialog'), fail: $('#failDialog'), stars: $('#resultStars'),
  reward: $('#rewardValue'), music: $('#musicToggle'), effects: $('#effectsToggle'), fire: $('#fireButton'), hint: $('#hintButton'),
};
const audio = new SplashBusterAudio();
const state = {
  level: 1, coins: 120, musicOn: true, effectsOn: true, tutorialSeen: false, woodIntroSeen: false, woodIntroPending: false, woodIntroTimer: 0, paused: false,
  bodies: [], levelData: null, targetsTotal: 0, targetsLeft: 0, ammoLeft: 0, aim: { angle: 1.52, power: 1.22, direction: 1, target: { x: 200, y: 330 } },
  pointer: null, projectile: null, particles: [], bursts: [], stars: 0, busyUntil: 0, toastTimer: 0, hintUntil: 0,
  lastAimSound: 0, lastFrame: 0, raf: 0, coinsBefore: 120, won: false, failQueued: false, muzzleFlashUntil: 0,
  runId: 0, winTimer: 0, resultTimer: 0, transitionTimer: 0, failTimer: 0, stageStartedAt: 0, shownElapsedSecond: -1,
};

function safeLoad() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    state.level = Math.max(1, Number(saved.level) || 1);
    state.coins = Math.max(0, Number(saved.coins) || 120);
    state.musicOn = saved.musicOn !== false;
    state.effectsOn = saved.effectsOn !== false;
    state.tutorialSeen = Boolean(saved.tutorialSeen);
    state.woodIntroSeen = Boolean(saved.woodIntroSeen);
  } catch (_) { /* Storage is optional; start with a fresh level. */ }
}

function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ level: state.level, coins: state.coins, musicOn: state.musicOn, effectsOn: state.effectsOn, tutorialSeen: state.tutorialSeen, woodIntroSeen: state.woodIntroSeen })); }
  catch (_) { /* The current session remains playable without persistence. */ }
}

function setupLevel() {
  state.runId += 1;
  window.clearTimeout(state.winTimer);
  window.clearTimeout(state.resultTimer);
  window.clearTimeout(state.transitionTimer);
  window.clearTimeout(state.failTimer);
  window.clearTimeout(state.woodIntroTimer);
  state.woodIntroPending = false;
  if (ui.woodIntro) ui.woodIntro.hidden = true;
  state.levelData = makeLevel(state.level);
  if (!state.stageStartedAt) state.stageStartedAt = performance.now();
  state.shownElapsedSecond = -1;
  state.bodies = state.levelData.bodies.map((item) => ({ ...item, angle: 0, vx: 0, vy: 0, va: 0, falling: false, hit: false, cleared: false, clearAt: 0, glow: false, landed: false }));
  state.targetsTotal = state.bodies.filter((item) => item.target).length;
  state.targetsLeft = state.targetsTotal;
  state.ammoLeft = state.levelData.shots;
  state.projectile = null;
  state.pointer = null;
  state.particles = [];
  state.bursts = [];
  state.won = false;
  state.busyUntil = 0;
  state.hintUntil = 0;
  state.failQueued = false;
  state.aim = { angle: 1.52, power: 1.22, direction: 1, target: { x: 200, y: 330 } };
  state.paused = false;
  ui.level.textContent = String(state.level);
  if (ui.name) ui.name.textContent = state.levelData.name;
  if (ui.coins) ui.coins.textContent = String(state.coins);
  updateHud();
  if (state.level === 6 && !state.woodIntroSeen) {
    state.woodIntroPending = true;
    const runId = state.runId;
    state.woodIntroTimer = window.setTimeout(() => {
      if (runId === state.runId && state.woodIntroPending && ui.woodIntro) ui.woodIntro.hidden = false;
    }, 300);
  }
  save();
}

function dismissWoodIntro() {
  if (!state.woodIntroPending) return;
  state.woodIntroSeen = true;
  state.woodIntroPending = false;
  window.clearTimeout(state.woodIntroTimer);
  if (ui.woodIntro) ui.woodIntro.hidden = true;
  save();
}

function updateHud() {
  if (ui.targets) ui.targets.textContent = String(state.targetsLeft);
  const cleared = state.targetsTotal - state.targetsLeft;
  if (ui.goalFill) ui.goalFill.style.width = `${state.targetsTotal ? cleared / state.targetsTotal * 100 : 100}%`;
  ui.ammo.textContent = String(state.ammoLeft);
  if (ui.timer) ui.timer.textContent = formatElapsed(state.timerElapsed || 0);
  if (ui.ammoDots) ui.ammoDots.replaceChildren(...Array.from({ length: state.levelData.shots }, (_, index) => {
    const dot = document.createElement('i');
    if (index >= state.ammoLeft) dot.classList.add('is-used');
    return dot;
  }));
  const angle = Math.round(state.aim.angle * 180 / Math.PI);
  if (ui.aim) ui.aim.innerHTML = `ANGLE ${angle}° <span>•</span> POWER ${Math.round(state.aim.power * 100)}%`;
  if (ui.fire) ui.fire.disabled = Boolean(state.projectile) || performance.now() < state.busyUntil || state.ammoLeft <= 0 || state.paused || state.won;
}

function formatElapsed(seconds) {
  const safeSeconds = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(safeSeconds / 60)).padStart(2, '0')}:${String(safeSeconds % 60).padStart(2, '0')}`;
}

function openDialog(dialog) {
  ui.modal.hidden = false;
  for (const card of document.querySelectorAll('.dialog')) card.hidden = card !== dialog;
  state.paused = true;
  updateHud();
}

function closeDialog() {
  ui.modal.hidden = true;
  for (const card of document.querySelectorAll('.dialog')) card.hidden = true;
  state.paused = false;
  updateHud();
}

function toast(message, warm = false) {
  window.clearTimeout(state.toastTimer);
  ui.toast.textContent = message;
  ui.toast.classList.toggle('is-warm', warm);
  ui.toast.classList.add('is-visible');
  state.toastTimer = window.setTimeout(() => ui.toast.classList.remove('is-visible'), 1450);
}

function resizeCanvas() {
  const rect = ui.canvas.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  ui.canvas.width = Math.round(rect.width * dpr);
  ui.canvas.height = Math.round(rect.height * dpr);
  ui.ctx.setTransform(ui.canvas.width / W, 0, 0, ui.canvas.height / H, 0, 0);
}

function canvasPoint(event) {
  const rect = ui.canvas.getBoundingClientRect();
  return { x: (event.clientX - rect.left) * W / rect.width, y: (event.clientY - rect.top) * H / rect.height };
}

function getMuzzle() {
  return { x: MUZZLE.x + state.aim.direction * Math.cos(state.aim.angle) * 136, y: MUZZLE.y - Math.sin(state.aim.angle) * 136 };
}

function aimFrom(point) {
  const rawDx = point.x - MUZZLE.x;
  const dx = Math.abs(rawDx);
  const dy = MUZZLE.y - point.y;
  if (Math.hypot(dx, dy) < 18) return;
  if (dy < -4) return;
  state.aim.direction = rawDx < 0 ? -1 : 1;
  state.aim.target = { x: point.x, y: point.y };
  const distance = Math.hypot(dx, dy);
  state.aim.power = Math.max(.56, Math.min(1.22, .48 + distance / 255));
  const speed = (state.level === 6 ? 1800 : 660) * state.aim.power;
  let angle = Math.atan2(Math.max(5, dy), Math.max(12, dx));
  for (let pass = 0; pass < 3; pass += 1) {
    const startX = MUZZLE.x + state.aim.direction * Math.cos(angle) * 136;
    const startY = MUZZLE.y - Math.sin(angle) * 136;
    const shotX = Math.max(12, Math.abs(point.x - startX));
    const shotY = Math.max(5, startY - point.y);
    const cosine = Math.max(.18, Math.cos(angle));
    const gravityLift = GRAVITY * shotX * shotX / (2 * speed * speed * cosine * cosine);
    angle = Math.atan2(shotY + gravityLift, shotX);
  }
  state.aim.angle = Math.max(.1, Math.min(1.53, angle));
  const now = performance.now();
  if (now - state.lastAimSound > 85) { audio.playAim(); state.lastAimSound = now; }
  updateHud();
}

function launch() {
  audio.unlock();
  if (state.paused || state.won || state.woodIntroPending) return;
  if (state.ammoLeft <= 0) { toast('No shots left — restart the stage', true); return; }
  if (state.projectile || performance.now() < state.busyUntil) { toast('Wait for the splash to settle'); return; }
  if (!state.tutorialSeen) { state.tutorialSeen = true; if (ui.sourceTip) ui.sourceTip.hidden = true; save(); }
  state.ammoLeft -= 1;
  const muzzle = getMuzzle();
  const speed = (state.level === 6 ? 1800 : 660) * state.aim.power;
  state.projectile = {
    x: muzzle.x, y: muzzle.y, startX: muzzle.x, startY: muzzle.y,
    vx: state.aim.direction * Math.cos(state.aim.angle) * speed, vy: -Math.sin(state.aim.angle) * speed,
    age: 0, trail: [], radius: 9, targetY: state.aim.target?.y ?? 330,
  };
  state.muzzleFlashUntil = performance.now() + 180;
  state.busyUntil = performance.now() + (state.level === 6 ? 100 : 950);
  audio.playFire(state.aim.power);
  navigator.vibrate?.(10);
  updateHud();
  window.setTimeout(updateHud, 980);
}

function fireBurst(bodyHit, px, py, power) {
  const dir = Math.sign(bodyHit.x - MUZZLE.x) || 1;
  const now = performance.now();
  bodyHit.hit = true;
  if (bodyHit.material === 'barrel') {
    bodyHit.cleared = true;
    addParticles(px, py, 'barrel', 18, power);
    audio.playImpact('wood', power);
    explodeAt(bodyHit.x, bodyHit.y, bodyHit.group, power);
  } else if (bodyHit.target) {
    startTargetFall(bodyHit, dir, power, now + 420);
    addParticles(px, py, bodyHit.material, bodyHit.material === 'glass' || bodyHit.material === 'ice' ? 25 : 17, power);
    audio.playImpact(bodyHit.material, power);
    collapseAbove(bodyHit.id, dir, power, now, new Set([bodyHit.id]), 1);
  } else {
    bodyHit.hp -= 1;
    addParticles(px, py, bodyHit.material, bodyHit.material === 'stone' || bodyHit.material === 'ice' ? 10 : 17, power * .7);
    audio.playImpact(bodyHit.material, power);
    if (bodyHit.hp <= 0) {
      bodyHit.cleared = true;
      collapseAbove(bodyHit.id, dir, power, now, new Set([bodyHit.id]), 0);
    } else {
      bodyHit.angle += (bodyHit.x < 245 ? -1 : 1) * .08;
    }
  }
  for (const neighbor of state.bodies) {
    if (neighbor === bodyHit || neighbor.cleared || neighbor.falling) continue;
    const distance = Math.hypot(neighbor.x - bodyHit.x, neighbor.y - bodyHit.y);
    if (distance > 46) continue;
    neighbor.falling = true;
    neighbor.vx += dir * (24 + power * 38);
    neighbor.vy -= 23 + power * 28;
    neighbor.va += neighbor.x < bodyHit.x ? -.45 : .45;
    if (neighbor.target && !neighbor.clearAt) neighbor.clearAt = now + 480;
  }
  const impactCooldown = bodyHit.material === 'barrel' ? 2200 : state.level === 6 ? 100 : 1800;
  state.busyUntil = Math.max(state.busyUntil, performance.now() + impactCooldown);
  window.setTimeout(updateHud, bodyHit.material === 'barrel' ? 1650 : 1250);
}

function explodeAt(x, y, group, power) {
  addParticles(x, y, 'barrel', 52, 1.35);
  audio.playExplosion();
  document.body.classList.remove('is-shaking');
  void document.body.offsetWidth;
  document.body.classList.add('is-shaking');
  for (const item of state.bodies) {
    if (item.cleared) continue;
    const distance = Math.hypot(item.x - x, item.y - y);
    if (distance > 210) continue;
  if (item.material === 'barrel' && item.group !== group && !item.hit) {
      item.hit = true;
      item.cleared = true;
      addParticles(item.x, item.y, 'barrel', 18, .9);
      const runId = state.runId;
      window.setTimeout(() => { if (runId === state.runId) explodeAt(item.x, item.y, item.group, power * .72); }, 145);
      continue;
    }
    const force = Math.max(.16, 1 - distance / 230) * power;
    item.hit = true;
    item.falling = true;
    item.vx += Math.sign(item.x - x || 1) * (80 + force * 260);
    item.vy -= 90 + force * 135;
    item.va += (item.x < x ? -1 : 1) * (.8 + force * 1.3);
    if (item.target) startTargetFall(item, Math.sign(item.x - x) || 1, force, performance.now() + 420 + distance * .7);
    else if (distance < 118 && item.material !== 'barrel') {
      item.hp = 0;
      item.cleared = true;
      collapseAbove(item.id, Math.sign(item.x - x) || 1, force, performance.now(), new Set([item.id]), 0);
    }
  }
  state.busyUntil = Math.max(state.busyUntil, performance.now() + 1500);
}

function startTargetFall(item, direction, strength, clearAt) {
  if (item.cleared) return;
  item.falling = true;
  item.vx += direction * (48 + strength * 100) + (item.x - 250) * .12;
  item.vy -= 42 + strength * 65;
  item.va += direction * (.65 + strength * .9);
  if (!item.clearAt) item.clearAt = clearAt;
}

function collapseAbove(supportId, direction, strength, now, visited, depth) {
  if (depth > 8) return;
  for (const item of state.bodies) {
    if (item.cleared || visited.has(item.id) || !item.supports.includes(supportId)) continue;
    visited.add(item.id);
    item.falling = true;
    item.vx += direction * (35 + strength * 95) + (item.x - 250) * .08;
    item.vy -= 28 + strength * 48;
    item.va += direction * (.42 + strength * .72);
    if (item.target && !item.clearAt) item.clearAt = now + 520 + depth * 130;
    collapseAbove(item.id, direction, strength * .9, now, visited, depth + 1);
  }
}

function addParticles(x, y, material, amount, force = 1) {
  const palette = material === 'glass' ? ['#c5fff2', '#74e5dc', '#fff7cf', '#a5dbff']
    : material === 'ice' ? ['#e5ffff', '#a4f1ff', '#67cfe3', '#fff']
      : material === 'barrel' ? ['#ffda5c', '#ff9d42', '#f35b52', '#fff2b2']
        : material === 'stone' ? ['#c3d0d1', '#899a9f', '#627a88']
          : ['#ffcf78', '#f09557', '#ffe9aa', '#7dd9cd'];
  for (let index = 0; index < amount; index += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = (80 + Math.random() * 260) * force;
    state.particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 70, life: .5 + Math.random() * .65, maxLife: .5 + Math.random() * .65, size: 2.5 + Math.random() * 5, color: palette[index % palette.length], spin: Math.random() * 8, shard: material === 'glass' || material === 'ice' });
  }
}

function destroyTarget(item) {
  if (item.cleared) return;
  item.cleared = true;
  item.clearAt = 0;
  state.targetsLeft = Math.max(0, state.targetsLeft - 1);
  addParticles(item.x, item.y, item.material, item.material === 'glass' || item.material === 'ice' ? 22 : 15, .8);
  audio.playImpact(item.material, .75);
  floatScore(item.x, item.y, '+1');
  updateHud();
  if (state.targetsLeft === 0) {
    const runId = state.runId;
    const clearSettleDelay = state.level === 6 ? 1400 : 2200;
    state.winTimer = window.setTimeout(() => { if (runId === state.runId) finishLevel(); }, clearSettleDelay);
  }
}

function floatScore(x, y, value) {
  const span = document.createElement('span');
  span.className = 'float-score';
  span.textContent = value;
  span.style.left = `${x / W * 100}%`;
  span.style.top = `${y / H * 100}%`;
  ui.floatLayer.append(span);
  window.setTimeout(() => span.remove(), 1000);
}

function impact(projectile, item) {
  state.projectile = null;
  state.bursts.push({ x: projectile.x, y: projectile.y, age: 0, life: .62, power: state.aim.power });
  if (state.bursts.length > 5) state.bursts.shift();
  document.body.classList.remove('is-shaking');
  void document.body.offsetWidth;
  document.body.classList.add('is-shaking');
  fireBurst(item, projectile.x, projectile.y, state.aim.power);
  updateHud();
}

function bodyAt(x, y, aimY = H) {
  const sorted = [...state.bodies].filter((item) => !item.cleared && item.id !== 'plinth' && item.y <= aimY + 2).sort((a, b) => b.y - a.y);
  return sorted.find((item) => Math.abs(x - item.x) <= item.w * .5 + 10 && Math.abs(y - item.y) <= item.h * .5 + 10);
}

function updatePhysics(dt, now) {
  for (const burst of state.bursts) burst.age += dt;
  state.bursts = state.bursts.filter((burst) => burst.age < burst.life);
  const projectile = state.projectile;
  if (projectile) {
    const previousX = projectile.x;
    const previousY = projectile.y;
    projectile.age += dt;
    projectile.vy += GRAVITY * dt;
    projectile.x += projectile.vx * dt;
    projectile.y += projectile.vy * dt;
    projectile.trail.push({ x: previousX, y: previousY, life: 1 });
    if (projectile.trail.length > 8) projectile.trail.shift();
    const hit = bodyAt(projectile.x, projectile.y, projectile.targetY) || bodyAt((projectile.x + previousX) * .5, (projectile.y + previousY) * .5, projectile.targetY);
    if (hit) impact(projectile, hit);
    else if (projectile.age > 2.7 || projectile.x > 430 || projectile.x < -30 || projectile.y > 700) {
      state.projectile = null;
      toast('Missed! Adjust your angle and try again', true);
      updateHud();
    }
  }

  for (const item of state.bodies) {
    if (item.cleared || !item.falling) continue;
    item.vy += GRAVITY * dt;
    item.x += item.vx * dt;
    item.y += item.vy * dt;
    item.angle += item.va * dt;
    item.vx *= Math.pow(.995, dt * 60);
    item.va *= Math.pow(.992, dt * 60);
    if (item.y + item.h * .5 > GROUND && item.vy > 0) {
      item.y = GROUND - item.h * .5;
      item.vy *= -.17;
      item.vx *= .78;
      item.va *= .61;
      if (!item.landed && Math.abs(item.vy) > 65) {
        item.landed = true;
        addParticles(item.x, GROUND - 2, 'wood', 6, .3);
      }
      if (Math.abs(item.vy) < 45) item.vy = 0;
    }
    if (item.target && item.clearAt && now >= item.clearAt) destroyTarget(item);
    if (item.x < -100 || item.x > 500 || item.y > H + 100) {
      if (item.target) destroyTarget(item);
      else item.cleared = true;
    }
  }

  for (const particle of state.particles) {
    particle.life -= dt;
    particle.vy += (particle.shard ? 580 : 140) * dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vx *= .992;
    particle.spin += dt * 9;
  }
  state.particles = state.particles.filter((particle) => particle.life > 0);
  if (!state.paused && !state.won && state.ammoLeft === 0 && !state.projectile && now > state.busyUntil && state.targetsLeft > 0 && !state.failQueued) {
    state.failQueued = true;
    const runId = state.runId;
    state.failTimer = window.setTimeout(() => {
      if (runId === state.runId && !state.paused && !state.won && state.ammoLeft === 0 && state.targetsLeft > 0 && !state.projectile) openDialog(ui.fail);
      else state.failQueued = false;
    }, 500);
  }
}

function finishLevel() {
  if (state.won) return;
  state.won = true;
  state.projectile = null;
  state.particles = [];
  state.bursts = [];
  const platform = state.levelData.bodies.find((item) => item.id === 'plinth');
  state.bodies.forEach((item) => {
    if (item.id === 'plinth' && platform) {
      item.x = platform.x; item.y = platform.y; item.w = platform.w; item.h = platform.h; item.angle = 0;
      item.vx = 0; item.vy = 0; item.va = 0; item.cleared = false;
    } else item.cleared = true;
    item.falling = false;
  });
  state.stars = state.ammoLeft >= state.levelData.threeAt ? 3 : state.ammoLeft >= state.levelData.twoAt ? 2 : 1;
  const reward = 20 + state.stars * 10;
  state.coins += reward;
  $('#rewardValue').textContent = String(reward);
  ui.stars.innerHTML = Array.from({ length: 3 }, (_, index) => `<span class="${index < state.stars ? '' : 'dim'}">★</span>`).join('');
  ui.stars.setAttribute('aria-label', `${state.stars} stars`);
  ui.coins.textContent = String(state.coins);
  audio.playClear(state.stars);
  navigator.vibrate?.([15, 25, 45]);
  save();
  const runId = state.runId;
  const clearRevealDelay = state.level === 6 ? 500 : 650;
  state.resultTimer = window.setTimeout(() => {
    if (runId !== state.runId) return;
    openDialog(ui.result);
    state.transitionTimer = window.setTimeout(() => {
      ui.modal.classList.add('is-fading');
      state.transitionTimer = window.setTimeout(() => {
        closeDialog();
        ui.modal.classList.remove('is-fading');
        state.transitionTimer = window.setTimeout(() => {
          if (runId === state.runId) nextLevel({ silent: true });
        }, 1350);
      }, 360);
    }, 2550);
  }, clearRevealDelay);
}

function restartLevel() {
  closeDialog();
  state.stageStartedAt = performance.now();
  state.timerElapsed = 0;
  setupLevel();
  toast('Stage reset');
}

function nextLevel({ silent = false } = {}) {
  state.level += 1;
  closeDialog();
  setupLevel();
  if (!silent) toast(`Stage ${state.level} — ${state.levelData.name}`);
}

function showHint() {
  if (state.paused || state.won || state.targetsLeft <= 0) return;
  const target = state.bodies.find((item) => item.target && !item.cleared);
  const support = target && state.bodies.find((item) => item.group === target.group && !item.cleared && !item.target) || target;
  if (!support) return;
  state.bodies.forEach((item) => { item.glow = item.id === support.id; });
  const rawDx = support.x - MUZZLE.x;
  const dx = Math.abs(rawDx);
  const dy = MUZZLE.y - support.y;
  state.aim.direction = rawDx < 0 ? -1 : 1;
  state.aim.angle = Math.max(.1, Math.min(1.53, Math.atan2(dy, dx)));
  state.aim.power = Math.max(.65, Math.min(1.05, Math.hypot(dx, dy) / 260));
  state.hintUntil = performance.now() + 1900;
  ui.shell.classList.add('is-aiming');
  audio.unlock();
  audio.playAim();
  updateHud();
  toast('Aim for the glowing support');
  window.setTimeout(() => ui.shell.classList.remove('is-aiming'), 1850);
}

function drawBackground(ctx, now) {
  if (state.level === 2) {
    drawCandyBackground(ctx, now);
    return;
  }
  if (state.level === 6) {
    drawWaterParkBackground(ctx, now);
    return;
  }
  if (carnivalBackground.complete && carnivalBackground.naturalWidth) {
    ctx.drawImage(carnivalBackground, 0, 0, W, H);
    return;
  }
  const sky = ctx.createLinearGradient(0, 0, 0, 445);
  sky.addColorStop(0, '#55cfff'); sky.addColorStop(.6, '#9be8ff'); sky.addColorStop(1, '#d7f8fb');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,.94)';
  cloud(ctx, 52, 86 + Math.sin(now / 5100) * 2, .7); cloud(ctx, 315, 139 + Math.sin(now / 5900) * 2, .54);

  ctx.fillStyle = '#61d455'; ctx.beginPath(); ctx.moveTo(0, 338); ctx.quadraticCurveTo(78, 285, 157, 338); ctx.quadraticCurveTo(280, 283, 400, 334); ctx.lineTo(400, 492); ctx.lineTo(0, 492); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3dbe4d'; ctx.beginPath(); ctx.moveTo(0, 380); ctx.quadraticCurveTo(99, 337, 194, 378); ctx.quadraticCurveTo(300, 330, 400, 374); ctx.lineTo(400, 515); ctx.lineTo(0, 515); ctx.closePath(); ctx.fill();

  ctx.strokeStyle = 'rgba(130,228,231,.88)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(4, 374); ctx.bezierCurveTo(54, 324, 105, 380, 151, 345); ctx.bezierCurveTo(194, 316, 232, 382, 266, 348); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,240,144,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(4, 379); ctx.bezierCurveTo(54, 329, 105, 385, 151, 350); ctx.bezierCurveTo(194, 321, 232, 387, 266, 353); ctx.stroke();

  ctx.save(); ctx.translate(39, 361);
  ctx.fillStyle = '#c64058'; ctx.beginPath(); ctx.moveTo(-32, 0); ctx.lineTo(0, -43); ctx.lineTo(32, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff5d5'; ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(-9, -28); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff5d5'; ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(20, -28); ctx.lineTo(29, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ec6339'; ctx.fillRect(-32, 0, 64, 15); ctx.fillStyle = '#ffe77a'; ctx.fillRect(-32, 11, 64, 4); ctx.restore();

  ctx.save(); ctx.translate(361, 333); ctx.strokeStyle = '#458fbc'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 35, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.stroke();
  for (let spoke = 0; spoke < 8; spoke += 1) { const angle = spoke * Math.PI / 4; const x = Math.cos(angle) * 34; const y = Math.sin(angle) * 34; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(x, y); ctx.stroke(); ctx.fillStyle = spoke % 2 ? '#ff9750' : '#58d7eb'; ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = '#4489ad'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-20, 45); ctx.lineTo(0, 0); ctx.lineTo(20, 45); ctx.stroke(); ctx.restore();

  const tree = (x, y, scale, tint) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    ctx.fillStyle = '#8a5838'; ctx.fillRect(-5, 11, 10, 42);
    ctx.fillStyle = tint; ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.arc(-19, 10, 19, 0, Math.PI * 2); ctx.arc(18, 10, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(224,255,149,.48)'; ctx.beginPath(); ctx.arc(-7, -9, 11, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  };
  tree(15, 374, .4, '#26bd53'); tree(83, 379, .42, '#27c65c'); tree(391, 375, .38, '#2abd50'); tree(324, 383, .4, '#20b84c');

  const lawn = ctx.createLinearGradient(0, 410, 0, H);
  lawn.addColorStop(0, '#30bd3e'); lawn.addColorStop(.54, '#20a937'); lawn.addColorStop(1, '#0e8f35');
  ctx.fillStyle = lawn; ctx.beginPath(); ctx.moveTo(0, 421); ctx.quadraticCurveTo(80, 393, 180, 423); ctx.quadraticCurveTo(300, 394, 400, 421); ctx.lineTo(400, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(184,255,108,.36)';
  for (let index = 0; index < 38; index += 1) {
    const x = (index * 53 + 17) % 400; const y = 449 + ((index * 37) % 300);
    ctx.beginPath(); ctx.ellipse(x, y, 7 + index % 4 * 2, 1.5, -.22, 0, Math.PI * 2); ctx.fill();
  }
  for (let index = 0; index < 9; index += 1) {
    const x = (index * 47 + 18) % 400; const y = 483 + ((index * 61) % 245);
    ctx.fillStyle = index % 2 ? '#fff79a' : '#fff'; ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f5a93b'; ctx.beginPath(); ctx.arc(x, y, .9, 0, Math.PI * 2); ctx.fill();
  }
}

function drawCandyBackground(ctx, now) {
  const sky = ctx.createLinearGradient(0, 0, 0, 330);
  sky.addColorStop(0, '#18a4fb'); sky.addColorStop(.64, '#6ed2fa'); sky.addColorStop(1, '#b3e9f2');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fff5f4';
  cloud(ctx, 50, 100 + Math.sin(now / 4800) * 2, .95);
  cloud(ctx, 356, 166 + Math.sin(now / 5600) * 2, .5);

  ctx.fillStyle = '#f3a4a4'; ctx.beginPath(); ctx.moveTo(0, 276); ctx.bezierCurveTo(52, 245, 85, 260, 120, 283); ctx.bezierCurveTo(181, 237, 222, 267, 266, 281); ctx.bezierCurveTo(317, 247, 360, 257, 400, 277); ctx.lineTo(400, 354); ctx.lineTo(0, 354); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd9ca'; ctx.beginPath(); ctx.moveTo(0, 306); ctx.bezierCurveTo(68, 279, 106, 296, 152, 317); ctx.bezierCurveTo(228, 279, 274, 298, 337, 316); ctx.lineTo(400, 291); ctx.lineTo(400, 760); ctx.lineTo(0, 760); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff0d9'; ctx.beginPath(); ctx.moveTo(0, 338); ctx.bezierCurveTo(110, 305, 248, 327, 400, 314); ctx.lineTo(400, 760); ctx.lineTo(0, 760); ctx.closePath(); ctx.fill();

  const colors = ['#f6c5a9', '#f9d9b8', '#efbaa9', '#ffe6c5'];
  for (let row = 0; row < 16; row += 1) {
    const y = 328 + row * row * 1.65;
    if (y > H + 16) break;
    const spacing = 35 + row * 3.2;
    const offset = row % 2 ? spacing * .5 : 0;
    for (let x = -spacing + offset; x < W + spacing; x += spacing) {
      const rx = 17 + row * 1.25; const ry = 7 + row * .62;
      ctx.fillStyle = 'rgba(177,111,93,.12)'; ctx.beginPath(); ctx.ellipse(x + 1, y + 3, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = colors[(row + Math.floor(x / spacing) + 4) % colors.length]; ctx.strokeStyle = 'rgba(215,150,130,.34)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,250,236,.68)'; ctx.beginPath(); ctx.ellipse(x - rx * .15, y - ry * .28, rx * .61, ry * .4, 0, Math.PI, Math.PI * 2); ctx.stroke();
    }
  }
  // Candy lollipops and striped cane frame the puzzle on the second stage.
  ctx.save(); ctx.translate(367, 265); ctx.fillStyle = '#ef8997'; ctx.fillRect(-3, 14, 6, 66);
  ctx.fillStyle = '#ffd1ce'; ctx.strokeStyle = '#f28b9c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 6; i += 1) { ctx.strokeStyle = i % 2 ? '#e65778' : '#ffe57c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 5 + i * 3, i * Math.PI / 3, i * Math.PI / 3 + Math.PI / 2); ctx.stroke(); }
  ctx.restore();
  ctx.save(); ctx.translate(32, 282); ctx.fillStyle = '#f5a4b6'; ctx.beginPath(); ctx.ellipse(0, 0, 24, 14, -.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3e6'; ctx.beginPath(); ctx.arc(0, -10, 12, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(12, -8, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffcd5c'; ctx.beginPath(); ctx.arc(4, 1, 3, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.fillStyle = '#80d5e8';
  for (let i = 0; i < 26; i += 1) {
    const x = (i * 83 + 27) % W; const y = 352 + ((i * 97) % 375); const angle = (i % 6 - 2.5) * .28;
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.fillStyle = i % 3 ? '#82cee0' : '#f18bab'; ctx.beginPath(); ctx.ellipse(0, 0, 4 + i % 3, 2, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
}

function drawWaterParkBackground(ctx, now) {
  const sky = ctx.createLinearGradient(0, 0, 0, 315);
  sky.addColorStop(0, '#079be9'); sky.addColorStop(.66, '#51d4f3'); sky.addColorStop(1, '#a8eff0');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,.9)'; cloud(ctx, 47, 110, .83); cloud(ctx, 352, 156, .48);

  ctx.fillStyle = '#e9d2a1';
  ctx.beginPath(); ctx.moveTo(0, 292); ctx.bezierCurveTo(63, 267, 100, 286, 143, 293); ctx.bezierCurveTo(238, 279, 322, 270, 400, 296); ctx.lineTo(400, 478); ctx.lineTo(0, 478); ctx.closePath(); ctx.fill();
  const poolEdge = new Path2D();
  poolEdge.moveTo(-28, 322); poolEdge.bezierCurveTo(49, 295, 103, 323, 166, 313); poolEdge.bezierCurveTo(241, 298, 309, 312, 430, 302);
  poolEdge.lineTo(430, 426); poolEdge.bezierCurveTo(364, 463, 308, 455, 248, 442); poolEdge.bezierCurveTo(159, 423, 103, 469, 28, 441); poolEdge.bezierCurveTo(-6, 425, -22, 381, -28, 322); poolEdge.closePath();
  ctx.fillStyle = '#f5e5c1'; ctx.lineWidth = 16; ctx.strokeStyle = '#fff0d4'; ctx.stroke(poolEdge); ctx.fill(poolEdge);
  const water = ctx.createLinearGradient(0, 320, 0, 446);
  water.addColorStop(0, '#18c5e7'); water.addColorStop(.6, '#14b5e4'); water.addColorStop(1, '#0395ce');
  ctx.fillStyle = water; ctx.fill(poolEdge);
  ctx.save(); ctx.clip(poolEdge);
  for (let i = 0; i < 17; i += 1) {
    const x = (i * 67 + 22 + Math.sin(now / 940 + i) * 5) % 420;
    const y = 334 + ((i * 43) % 112);
    ctx.strokeStyle = i % 3 ? 'rgba(201,251,255,.42)' : 'rgba(255,255,255,.68)'; ctx.lineWidth = i % 4 === 0 ? 2.4 : 1.2;
    ctx.beginPath(); ctx.ellipse(x, y, 8 + i % 5 * 3, 2 + i % 2, -.08, .08, Math.PI - .08); ctx.stroke();
  }
  ctx.restore();

  // The left edge of the reference stage is framed by a bright yellow water slide.
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#de8a12'; ctx.lineWidth = 29;
  ctx.beginPath(); ctx.moveTo(-7, 327); ctx.bezierCurveTo(16, 310, 23, 270, 44, 264); ctx.bezierCurveTo(70, 256, 82, 286, 71, 310); ctx.bezierCurveTo(58, 338, 32, 345, 23, 367); ctx.stroke();
  ctx.strokeStyle = '#ffc52d'; ctx.lineWidth = 22;
  ctx.beginPath(); ctx.moveTo(-7, 323); ctx.bezierCurveTo(16, 306, 23, 266, 44, 260); ctx.bezierCurveTo(70, 252, 82, 282, 71, 306); ctx.bezierCurveTo(58, 334, 32, 341, 23, 363); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,250,170,.72)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(10, 321); ctx.bezierCurveTo(25, 300, 30, 274, 47, 270); ctx.stroke();

  const sand = ctx.createLinearGradient(0, 432, 0, H);
  sand.addColorStop(0, '#ead1a4'); sand.addColorStop(.45, '#d9bd8e'); sand.addColorStop(1, '#c4a77d');
  ctx.fillStyle = sand; ctx.beginPath(); ctx.moveTo(0, 430); ctx.quadraticCurveTo(83, 418, 156, 435); ctx.quadraticCurveTo(270, 417, 400, 431); ctx.lineTo(400, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(132,100,66,.23)'; ctx.lineWidth = 1.3;
  for (let row = 0; row < 14; row += 1) {
    const y = 439 + row * row * 1.7;
    if (y > H) break;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.quadraticCurveTo(200, y - 7, 400, y); ctx.stroke();
    const inset = 15 + row * 8;
    for (let x = -inset + (row % 2 ? inset : 0); x <= W + inset; x += 44 + row * 2.5) {
      ctx.beginPath(); ctx.moveTo(x, y - 3); ctx.lineTo(x + (row + 1) * 1.6, y + 12 + row * 2.2); ctx.stroke();
    }
  }
  ctx.fillStyle = '#6cc56d'; ctx.beginPath(); ctx.ellipse(18, 291, 28, 13, -.5, 0, Math.PI * 2); ctx.ellipse(379, 292, 34, 12, .2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f5dca4'; ctx.beginPath(); ctx.ellipse(15, 285, 24, 17, -.3, 0, Math.PI * 2); ctx.ellipse(389, 288, 25, 16, .4, 0, Math.PI * 2); ctx.fill();
}

function cloud(ctx, x, y, scale) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); ctx.beginPath();
  ctx.arc(0, 9, 12, Math.PI, 0); ctx.arc(17, 0, 18, Math.PI, 0); ctx.arc(36, 9, 13, Math.PI, 0); ctx.lineTo(47, 19); ctx.lineTo(-12, 19); ctx.closePath(); ctx.fill(); ctx.restore();
}

function drawArena(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(13,93,39,.32)'; ctx.beginPath(); ctx.ellipse(200, 536, 84, 14, 0, 0, Math.PI * 2); ctx.fill();
  const stem = ctx.createLinearGradient(184, 0, 216, 0); stem.addColorStop(0, '#175c9e'); stem.addColorStop(.3, '#35b5e8'); stem.addColorStop(.72, '#1589c8'); stem.addColorStop(1, '#124f91');
  ctx.beginPath(); ctx.moveTo(185, 451); ctx.lineTo(215, 451); ctx.lineTo(211, 522); ctx.quadraticCurveTo(200, 532, 189, 522); ctx.closePath(); ctx.fillStyle = stem; ctx.fill(); ctx.strokeStyle = '#ffe15b'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#e63745'; ctx.beginPath(); ctx.ellipse(200, 525, 40, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffbf35'; ctx.strokeStyle = '#fff070'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(200, 520, 40, 13, 0, Math.PI, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f13c45'; ctx.beginPath(); ctx.ellipse(200, 522, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffe452'; ctx.strokeStyle = '#fff2a1'; ctx.lineWidth = 1.2; ctx.font = '900 19px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('★', 200, 522);
  ctx.restore();
}

function drawPlatform(ctx, item, flash) {
  const w = item.w; const h = item.h; const depth = Math.max(5, h * .32);
  ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2 + 2); ctx.lineTo(w / 2, -h / 2 + 2); ctx.lineTo(w / 2 + depth, -h / 2 - depth); ctx.lineTo(-w / 2 + depth, -h / 2 - depth); ctx.closePath();
  const top = ctx.createLinearGradient(0, -h / 2 - depth, 0, -h / 2 + 2); top.addColorStop(0, '#fff59b'); top.addColorStop(.45, '#ffd747'); top.addColorStop(1, '#f3a02c'); ctx.fillStyle = top; ctx.fill(); ctx.strokeStyle = flash ? '#fff' : '#fff4b0'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2 + 2, w, h * .76, 4); const front = ctx.createLinearGradient(0, -h / 2, 0, h / 2); front.addColorStop(0, '#ffdd4a'); front.addColorStop(.26, '#ef4249'); front.addColorStop(.78, '#d32752'); front.addColorStop(1, '#176eaf'); ctx.fillStyle = front; ctx.fill(); ctx.strokeStyle = flash ? '#fff' : '#ffe98a'; ctx.lineWidth = flash ? 2.5 : 1.6; ctx.stroke();
  ctx.fillStyle = '#228fc4'; ctx.fillRect(-w / 2 + 1, h * .25, w - 2, h * .15);
  ctx.fillStyle = 'rgba(255,255,255,.68)'; ctx.fillRect(-w / 2 + 5, -h / 2 + 5, w - 12, 2);
}

function drawCandyShelf(ctx, item, flash) {
  const w = item.w; const h = Math.max(10, item.h); const depth = Math.max(4, h * .35);
  ctx.beginPath(); ctx.moveTo(-w / 2, -h * .3); ctx.lineTo(w / 2, -h * .3); ctx.lineTo(w / 2 + depth, -h * .3 - depth); ctx.lineTo(-w / 2 + depth, -h * .3 - depth); ctx.closePath();
  ctx.fillStyle = '#ffdc5b'; ctx.fill(); ctx.strokeStyle = flash ? '#fff' : '#fff2a0'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h * .3, w, h * .62, 3); const side = ctx.createLinearGradient(0, -h, 0, h); side.addColorStop(0, '#ffb638'); side.addColorStop(.45, '#ef4051'); side.addColorStop(.82, '#d52458'); side.addColorStop(1, '#1687c4'); ctx.fillStyle = side; ctx.fill(); ctx.strokeStyle = flash ? '#fff' : '#ffe99b'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.fillStyle = '#328bc0'; ctx.fillRect(-w / 2 + 1, h * .18, w - 2, Math.max(2, h * .13));
  ctx.fillStyle = 'rgba(255,255,255,.68)'; ctx.fillRect(-w / 2 + 4, -h * .18, w - 9, 1.5);
}

function drawAim(ctx, now) {
  if (!state.pointer && now >= state.hintUntil) return;
  const muzzle = getMuzzle();
  const speed = (state.level === 6 ? 1800 : 660) * state.aim.power;
  let firstHit = null;
  for (let index = 1; index <= 28; index += 1) {
    const t = index * .055;
    const x = muzzle.x + state.aim.direction * Math.cos(state.aim.angle) * speed * t;
    const y = muzzle.y - Math.sin(state.aim.angle) * speed * t + .5 * GRAVITY * t * t;
    if (x > W || y > H || x < 0) break;
    if (bodyAt(x, y, state.aim.target?.y ?? H)) { firstHit = { x, y }; break; }
    const alpha = .73 * (1 - index / 31);
    ctx.fillStyle = `rgba(255,255,241,${alpha})`;
    ctx.beginPath(); ctx.arc(x, y, 2.1 + (index % 3) * .25, 0, Math.PI * 2); ctx.fill();
  }
  if (firstHit) {
    const pulse = 7 + Math.sin(now / 100) * 2;
    ctx.strokeStyle = 'rgba(255,255,235,.88)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(firstHit.x, firstHit.y, pulse, 0, Math.PI * 2); ctx.stroke();
  }
  if (now < state.hintUntil) {
    const target = state.bodies.find((item) => item.glow && !item.cleared);
    if (target) {
      ctx.strokeStyle = 'rgba(255,250,122,.94)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(target.x, target.y, 27 + Math.sin(now / 100) * 4, 0, Math.PI * 2); ctx.stroke();
    }
  }
}

function drawCannon(ctx) {
  ctx.save();
  ctx.translate(MUZZLE.x, MUZZLE.y);
  ctx.rotate(state.aim.direction * (Math.PI / 2 - state.aim.angle));
  // A restrained 1.10 horizontal scale better matches the broad cannon seen
  // in the official store still. A 1.40 trial over-expanded the barrel ROI.
  ctx.scale(1.1, .76);
  ctx.fillStyle = 'rgba(5,91,32,.32)'; ctx.beginPath(); ctx.ellipse(5, 31, 119, 24, 0, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = '#a92543'; ctx.strokeStyle = '#ffb842'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.ellipse(0, 19, 116, 42, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#187db9'; ctx.strokeStyle = '#ffdf48'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.ellipse(0, 7, 93, 34, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  const barrel = ctx.createLinearGradient(-65, 0, 65, 0);
  barrel.addColorStop(0, '#b91e46'); barrel.addColorStop(.2, '#ee3945'); barrel.addColorStop(.47, '#fa5948'); barrel.addColorStop(.77, '#df293e'); barrel.addColorStop(1, '#a91645');
  ctx.fillStyle = barrel; ctx.strokeStyle = '#9e3156'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-77, 14); ctx.lineTo(-57, -102); ctx.lineTo(-42, -151); ctx.quadraticCurveTo(0, -169, 42, -151); ctx.lineTo(57, -102); ctx.lineTo(77, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f04443'; ctx.beginPath(); ctx.moveTo(-56, 6); ctx.lineTo(-43, -102); ctx.lineTo(-31, -142); ctx.quadraticCurveTo(0, -153, 31, -142); ctx.lineTo(43, -102); ctx.lineTo(56, 6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe849'; ctx.beginPath(); ctx.moveTo(-48, -48); ctx.lineTo(48, -48); ctx.lineTo(43, -67); ctx.lineTo(-43, -67); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff27b'; ctx.strokeStyle = '#f59a28'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(0, -150, 41, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#37518c'; ctx.beginPath(); ctx.ellipse(0, -151, 25, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd936'; ctx.strokeStyle = '#fff4a0'; ctx.lineWidth = 1.5; ctx.font = '900 29px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('★', -17, -26); ctx.fillText('★', 18, -91); ctx.font = '900 22px system-ui'; ctx.fillText('★', -7, -120);
  ctx.fillStyle = 'rgba(255,255,255,.68)'; ctx.beginPath(); ctx.ellipse(-29, -112, 7, 34, -.12, 0, Math.PI * 2); ctx.fill();
  if (performance.now() < state.muzzleFlashUntil) {
    const power = (state.muzzleFlashUntil - performance.now()) / 180;
    ctx.fillStyle = `rgba(255,242,125,${power * .85})`; ctx.beginPath(); ctx.ellipse(0, -158, 20 + power * 22, 27 + power * 30, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawBody(ctx, item, now) {
  if (item.cleared) return;
  const palette = item.paint ? PAINTS[item.paint] : COLORS[item.material] || COLORS.wood;
  const [bright, dark, highlight] = palette;
  const flash = item.glow && now < state.hintUntil;
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(item.angle);
  ctx.fillStyle = `rgba(68,92,86,${item.falling ? .13 : .2})`;
  ctx.beginPath(); ctx.ellipse(4, item.h * .48 + 4, item.w * .58, 6, 0, 0, Math.PI * 2); ctx.fill();

  if (item.id === 'plinth') drawPlatform(ctx, item, flash);
  else if (item.id.endsWith('-beam')) drawCandyShelf(ctx, item, flash);
  else if (item.group === 'wood-intro') drawWoodToken(ctx, item, flash);
  else if (item.paint && item.material !== 'barrel') drawPatternedCan(ctx, item, bright, dark, highlight, flash);
  else if (item.material === 'glass' || item.material === 'fruit') drawJar(ctx, item, bright, dark, highlight, flash);
  else if (item.material === 'duck') drawDuck(ctx, item, bright, dark, highlight, flash);
  else if (item.material === 'can') drawCan(ctx, item, bright, dark, highlight, flash);
  else if (item.material === 'barrel') drawBarrel(ctx, item, bright, dark, highlight, flash);
  else drawCrate(ctx, item, bright, dark, highlight, flash);
  ctx.restore();
}

function drawPatternedCan(ctx, item, bright, dark, highlight, flash) {
  const w = item.w; const h = item.h;
  const rim = item.paint === 'red' ? '#ffd951' : '#ef5363';
  const bodyFill = ctx.createLinearGradient(-w * .48, 0, w * .48, 0);
  bodyFill.addColorStop(0, dark); bodyFill.addColorStop(.18, bright); bodyFill.addColorStop(.48, highlight);
  bodyFill.addColorStop(.72, bright); bodyFill.addColorStop(1, dark);
  ctx.fillStyle = bodyFill;
  ctx.strokeStyle = flash ? '#fff67e' : 'rgba(255,255,255,.82)'; ctx.lineWidth = flash ? 2.8 : 1.5;
  ctx.beginPath(); ctx.roundRect(-w * .47, -h * .38, w * .94, h * .76, Math.min(w * .2, 9)); ctx.fill(); ctx.stroke();
  ctx.fillStyle = rim; ctx.beginPath(); ctx.roundRect(-w * .46, -h * .32, w * .92, Math.max(3, h * .1), 2); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-w * .46, h * .22, w * .92, Math.max(3, h * .1), 2); ctx.fill();
  const triangleY = h * .13;
  ctx.fillStyle = '#fff4d1';
  for (const x of [-.26, 0, .26]) {
    ctx.beginPath(); ctx.moveTo(w * (x - .13), triangleY - h * .16); ctx.lineTo(w * x, triangleY + h * .03); ctx.lineTo(w * (x + .13), triangleY - h * .16); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = highlight; ctx.beginPath(); ctx.ellipse(0, -h * .37, w * .45, Math.max(3, h * .12), 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.ellipse(0, -h * .39, w * .32, Math.max(1.5, h * .045), 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.roundRect(-w * .35, -h * .25, Math.max(2, w * .08), h * .38, 2); ctx.fill();
  ctx.fillStyle = 'rgba(92,31,90,.2)'; ctx.beginPath(); ctx.ellipse(0, h * .38, w * .4, Math.max(2, h * .06), 0, 0, Math.PI * 2); ctx.fill();
}

function drawDuck(ctx, item, bright, dark, highlight, flash) {
  const w = item.w; const h = item.h;
  ctx.fillStyle = bright; ctx.strokeStyle = flash ? '#fff47c' : 'rgba(255,255,255,.88)'; ctx.lineWidth = flash ? 3 : 2;
  ctx.beginPath(); ctx.ellipse(-2, 4, w * .41, h * .31, -.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(w * .23, -h * .2, w * .22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(w * .39, -h * .18); ctx.lineTo(w * .63, -h * .12); ctx.lineTo(w * .4, -h * .03); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#344c55'; ctx.beginPath(); ctx.arc(w * .28, -h * .24, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = highlight; ctx.beginPath(); ctx.ellipse(-w * .1, 0, w * .19, h * .13, -.28, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.48)'; ctx.beginPath(); ctx.ellipse(-w * .05, h * .3, w * .3, 3, 0, 0, Math.PI * 2); ctx.fill();
}

function drawCan(ctx, item, bright, dark, highlight, flash) {
  const w = item.w; const h = item.h;
  const fill = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); fill.addColorStop(0, dark); fill.addColorStop(.28, bright); fill.addColorStop(.7, '#f18a72'); fill.addColorStop(1, dark);
  ctx.fillStyle = fill; ctx.strokeStyle = flash ? '#fff37a' : '#fff5cf'; ctx.lineWidth = flash ? 3 : 1.6;
  ctx.beginPath(); ctx.roundRect(-w * .45, -h * .43, w * .9, h * .86, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d9edf0'; ctx.beginPath(); ctx.ellipse(0, -h * .42, w * .45, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#99bac3'; ctx.beginPath(); ctx.ellipse(0, -h * .42, w * .25, 2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = highlight; ctx.beginPath(); ctx.roundRect(-w * .33, -h * .25, 4, h * .46, 2); ctx.fill();
  ctx.fillStyle = '#fff5c9'; ctx.beginPath(); ctx.arc(2, 1, Math.min(w, h) * .2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e86857'; ctx.font = '900 12px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('★', 2, 2);
}

function drawCrate(ctx, item, bright, dark, highlight, flash) {
  const w = item.w; const h = item.h; const bevel = Math.min(8, w * .12);
  const front = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); front.addColorStop(0, highlight); front.addColorStop(.35, bright); front.addColorStop(1, dark);
  const depth = Math.max(5, Math.min(11, h * .22));
  const top = ctx.createLinearGradient(0, -h / 2 - depth, 0, -h / 2); top.addColorStop(0, highlight); top.addColorStop(1, bright);
  ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(-w / 2 + depth, -h / 2 - depth); ctx.lineTo(w / 2 + depth, -h / 2 - depth); ctx.lineTo(w / 2, -h / 2); ctx.closePath();
  ctx.fillStyle = top; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.58)'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(w / 2, -h / 2); ctx.lineTo(w / 2 + depth, -h / 2 - depth); ctx.lineTo(w / 2 + depth, h / 2 - depth); ctx.lineTo(w / 2, h / 2); ctx.closePath();
  const side = ctx.createLinearGradient(w / 2, 0, w / 2 + depth, 0); side.addColorStop(0, dark); side.addColorStop(1, 'rgba(66,87,108,.8)'); ctx.fillStyle = side; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, item.material === 'stone' ? 5 : 7); ctx.fillStyle = front; ctx.fill();
  ctx.lineWidth = flash ? 3 : 1.7; ctx.strokeStyle = flash ? '#fff584' : 'rgba(255,255,255,.65)'; ctx.stroke();
  if (item.material === 'wood') {
    ctx.strokeStyle = 'rgba(117,68,43,.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-w * .34, -h * .2); ctx.lineTo(w * .34, -h * .2); ctx.moveTo(-w * .34, h * .18); ctx.lineTo(w * .34, h * .18); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,238,190,.5)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-w * .42, -h * .4); ctx.lineTo(-w * .42, h * .4); ctx.moveTo(w * .42, -h * .4); ctx.lineTo(w * .42, h * .4); ctx.stroke();
    if (w > 70) { ctx.strokeStyle = 'rgba(112,66,43,.42)'; ctx.beginPath(); ctx.moveTo(-w * .36, -h * .38); ctx.lineTo(w * .36, h * .38); ctx.moveTo(w * .36, -h * .38); ctx.lineTo(-w * .36, h * .38); ctx.stroke(); }
  } else if (item.material === 'stone') {
    ctx.fillStyle = 'rgba(246,253,241,.35)'; ctx.beginPath(); ctx.ellipse(-w * .12, -h * .18, w * .17, 3, -.28, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(53,85,105,.33)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(w * .06, -h * .38); ctx.lineTo(-w * .03, -h * .04); ctx.lineTo(w * .11, h * .36); ctx.stroke();
  } else {
    ctx.fillStyle = 'rgba(238,255,255,.28)'; ctx.beginPath(); ctx.moveTo(-w * .34, -h * .35); ctx.lineTo(-w * .17, -h * .35); ctx.lineTo(-w * .25, h * .32); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.44)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-w * .36, h * .13); ctx.lineTo(-w * .03, -h * .2); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.roundRect(-w / 2 + bevel * .35, -h / 2 + 2, w - bevel, 3, 2); ctx.fill();
}

function drawWoodToken(ctx, item, flash) {
  const w = item.w; const h = item.h; const depth = Math.max(5, Math.min(9, h * .19));
  ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2 + 1); ctx.lineTo(-w / 2 + depth, -h / 2 - depth); ctx.lineTo(w / 2 + depth, -h / 2 - depth); ctx.lineTo(w / 2, -h / 2 + 1); ctx.closePath();
  const top = ctx.createLinearGradient(0, -h / 2 - depth, 0, -h / 2 + 2); top.addColorStop(0, '#ffe66a'); top.addColorStop(1, '#ffbd15'); ctx.fillStyle = top; ctx.fill(); ctx.strokeStyle = '#e18b09'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(w / 2, -h / 2 + 1); ctx.lineTo(w / 2 + depth, -h / 2 - depth); ctx.lineTo(w / 2 + depth, h / 2 - depth); ctx.lineTo(w / 2, h / 2 + 1); ctx.closePath();
  ctx.fillStyle = '#df8b09'; ctx.fill(); ctx.strokeStyle = '#b56c08'; ctx.stroke();
  const front = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); front.addColorStop(0, '#ffe05a'); front.addColorStop(.52, '#ffc425'); front.addColorStop(1, '#f1a511');
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, Math.min(5, h * .12)); ctx.fillStyle = front; ctx.fill();
  ctx.lineWidth = flash ? 3 : 1.7; ctx.strokeStyle = flash ? '#fffbd0' : '#e69308'; ctx.stroke();
  const inset = Math.max(4, Math.min(7, w * .13));
  ctx.beginPath(); ctx.roundRect(-w / 2 + inset, -h / 2 + inset * .75, w - inset * 2, h - inset * 1.5, Math.min(4, h * .1));
  ctx.fillStyle = 'rgba(255,188,30,.35)'; ctx.fill(); ctx.lineWidth = 1.7; ctx.strokeStyle = 'rgba(214,135,6,.76)'; ctx.stroke();
  const outer = Math.min(w, h) * .27; const inner = outer * .48;
  ctx.beginPath();
  for (let point = 0; point < 10; point += 1) {
    const angle = -Math.PI / 2 + point * Math.PI / 5; const radius = point % 2 ? inner : outer;
    const x = Math.cos(angle) * radius; const y = Math.sin(angle) * radius;
    if (!point) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath(); ctx.fillStyle = 'rgba(255,235,115,.86)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,247,170,.72)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 4, -h / 2 + 3, Math.max(3, w * .4), 2.2, 2); ctx.fill();
}

function drawJar(ctx, item, bright, dark, highlight, flash) {
  const w = item.w; const h = item.h;
  const glass = item.material === 'glass';
  ctx.fillStyle = glass ? 'rgba(116,237,224,.83)' : bright;
  ctx.strokeStyle = flash ? '#fff47c' : 'rgba(255,255,255,.88)'; ctx.lineWidth = flash ? 3 : 2;
  ctx.beginPath(); ctx.roundRect(-w * .43, -h * .33, w * .86, h * .68, w * .21); ctx.fill(); ctx.stroke();
  ctx.fillStyle = glass ? '#71ded6' : dark; ctx.beginPath(); ctx.roundRect(-w * .25, -h * .49, w * .5, h * .19, 4); ctx.fill();
  ctx.fillStyle = highlight; ctx.beginPath(); ctx.roundRect(-w * .23, -h * .54, w * .46, 5, 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.roundRect(-w * .3, -h * .22, Math.max(3, w * .12), h * .35, 3); ctx.fill();
  if (item.material === 'fruit') {
    ctx.fillStyle = '#f6654f'; ctx.beginPath(); ctx.arc(0, h * .01, Math.min(w, h) * .25, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#69bd66'; ctx.beginPath(); ctx.ellipse(2, -h * .19, 6, 3, -.45, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(255,250,201,.82)'; ctx.beginPath(); ctx.arc(0, 1, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e87955'; ctx.beginPath(); ctx.arc(0, 1, 2.1, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.ellipse(0, h * .34, w * .32, 3, 0, 0, Math.PI * 2); ctx.fill();
}

function drawBarrel(ctx, item, bright, dark, highlight, flash) {
  const w = item.w; const h = item.h;
  ctx.fillStyle = bright; ctx.strokeStyle = flash ? '#fff47c' : 'rgba(255,255,255,.75)'; ctx.lineWidth = flash ? 3 : 1.5;
  ctx.beginPath(); ctx.roundRect(-w * .43, -h * .43, w * .86, h * .86, w * .18); ctx.fill(); ctx.stroke();
  ctx.fillStyle = dark; ctx.beginPath(); ctx.roundRect(-w * .49, -h * .35, w * .98, 7, 3); ctx.fill(); ctx.roundRect(-w * .49, h * .22, w * .98, 7, 3); ctx.fill();
  ctx.fillStyle = highlight; ctx.beginPath(); ctx.ellipse(0, -h * .43, w * .43, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff1b2'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ed6d45'; ctx.font = '900 15px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('!', 0, 1);
}

function drawProjectile(ctx) {
  const ball = state.projectile;
  if (!ball) return;
  for (let index = 0; index < ball.trail.length; index += 1) {
    const dot = ball.trail[index];
    ctx.fillStyle = `rgba(255,249,213,${(index + 1) / (ball.trail.length + 2) * .45})`;
    ctx.beginPath(); ctx.arc(dot.x, dot.y, 2.2 + index * .5, 0, Math.PI * 2); ctx.fill();
  }
  const flameDx = (ball.startX ?? ball.x) - ball.x;
  const flameDy = (ball.startY ?? ball.y) - ball.y;
  const flameLength = Math.min(300, Math.hypot(flameDx, flameDy) * 1.75);
  if (flameLength > 10) {
    const flameWidth = Math.min(36, Math.max(12, flameLength * .12));
    ctx.save();
    ctx.translate(ball.x, ball.y);
    ctx.rotate(Math.atan2(-flameDy, -flameDx));
    ctx.globalAlpha = .9;
    ctx.shadowColor = '#ff761b'; ctx.shadowBlur = flameWidth * .9;
    const flame = ctx.createLinearGradient(-flameLength, 0, 0, 0);
    flame.addColorStop(0, 'rgba(255,96,17,.5)');
    flame.addColorStop(.24, 'rgba(255,120,14,.92)');
    flame.addColorStop(.58, 'rgba(255,185,27,.96)');
    flame.addColorStop(.86, 'rgba(255,238,113,.98)');
    flame.addColorStop(1, 'rgba(255,255,234,.3)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(1, -2);
    ctx.bezierCurveTo(-flameLength * .12, -flameWidth * .16, -flameLength * .38, -flameWidth * .44, -flameLength * .66, -flameWidth * .58);
    ctx.quadraticCurveTo(-flameLength * .87, -flameWidth * .68, -flameLength, -flameWidth * .72);
    ctx.quadraticCurveTo(-flameLength * .9, flameWidth * .68, -flameLength * .65, flameWidth * .55);
    ctx.bezierCurveTo(-flameLength * .37, flameWidth * .43, -flameLength * .13, flameWidth * .16, 1, 2);
    ctx.closePath(); ctx.fill();
    ctx.shadowBlur = flameWidth * .3;
    ctx.strokeStyle = 'rgba(255,244,151,.9)'; ctx.lineWidth = Math.max(2, flameWidth * .16);
    ctx.beginPath(); ctx.moveTo(-flameLength * .04, 0); ctx.quadraticCurveTo(-flameLength * .42, 1, -flameLength * .91, 0); ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = 'rgba(56,83,104,.24)'; ctx.beginPath(); ctx.ellipse(ball.x + 4, ball.y + 11, 11, 4, 0, 0, Math.PI * 2); ctx.fill();
  const ballGrad = ctx.createRadialGradient(ball.x - 4, ball.y - 5, 1, ball.x, ball.y, ball.radius + 2);
  ballGrad.addColorStop(0, '#ffffff'); ballGrad.addColorStop(.26, '#dceef3'); ballGrad.addColorStop(.65, '#8ba6be'); ballGrad.addColorStop(1, '#415c78');
  ctx.fillStyle = ballGrad; ctx.strokeStyle = '#fff8d8'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
}

function drawImpactBursts(ctx) {
  for (const burst of state.bursts) {
    const progress = Math.max(0, Math.min(1, burst.age / burst.life));
    const fade = (1 - progress) ** .58;
    const radius = (12 + 142 * (1 - (1 - progress) ** 2)) * (.88 + burst.power * .12);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = fade;
    ctx.shadowColor = '#ff8a18'; ctx.shadowBlur = radius * .28;
    const glow = ctx.createRadialGradient(burst.x, burst.y, 1, burst.x, burst.y, radius);
    glow.addColorStop(0, 'rgba(255,255,223,.98)');
    glow.addColorStop(.16, 'rgba(255,247,94,.96)');
    glow.addColorStop(.42, 'rgba(255,164,23,.84)');
    glow.addColorStop(.7, 'rgba(255,82,24,.45)');
    glow.addColorStop(1, 'rgba(255,55,10,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(burst.x, burst.y, radius, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    for (let ray = 0; ray < 20; ray += 1) {
      const angle = ray * Math.PI * 2 / 20 + (ray % 2 ? .08 : 0);
      const inner = radius * (.28 + (ray % 3) * .035);
      const outer = radius * (.76 + (ray % 4) * .055) * (.9 + .1 * Math.sin(progress * 9 + ray));
      const half = Math.max(1.5, radius * (.025 + (ray % 2) * .008));
      ctx.fillStyle = ray % 3 === 0 ? 'rgba(255,251,142,.88)' : 'rgba(255,128,23,.72)';
      ctx.beginPath();
      ctx.moveTo(burst.x + Math.cos(angle - half / radius) * inner, burst.y + Math.sin(angle - half / radius) * inner);
      ctx.lineTo(burst.x + Math.cos(angle) * outer, burst.y + Math.sin(angle) * outer);
      ctx.lineTo(burst.x + Math.cos(angle + half / radius) * inner, burst.y + Math.sin(angle + half / radius) * inner);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
}

function drawParticles(ctx) {
  for (const particle of state.particles) {
    const alpha = Math.max(0, particle.life / particle.maxLife);
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(particle.x, particle.y); ctx.rotate(particle.spin);
    ctx.fillStyle = particle.color;
    if (particle.shard) { ctx.beginPath(); ctx.moveTo(-particle.size, -particle.size * .4); ctx.lineTo(particle.size * .8, -particle.size); ctx.lineTo(particle.size, particle.size); ctx.closePath(); ctx.fill(); }
    else { ctx.beginPath(); ctx.arc(0, 0, particle.size * alpha, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
}

function render(now) {
  const ctx = ui.ctx;
  ctx.clearRect(0, 0, W, H);
  drawBackground(ctx, now);
  drawArena(ctx);
  if (!state.projectile) drawAim(ctx, now);
  const drawables = state.bodies.filter((item) => !item.cleared).sort((a, b) => a.y - b.y);
  for (const item of drawables) drawBody(ctx, item, now);
  drawImpactBursts(ctx);
  drawCannon(ctx);
  drawProjectile(ctx);
  drawParticles(ctx);
}

function frame(now) {
  const dt = Math.min(.032, Math.max(0, (now - (state.lastFrame || now)) / 1000));
  state.lastFrame = now;
  if (state.stageStartedAt) {
    const elapsedSecond = Math.floor(Math.max(0, now - state.stageStartedAt) / 1000);
    if (elapsedSecond !== state.shownElapsedSecond) {
      state.shownElapsedSecond = elapsedSecond;
      state.timerElapsed = elapsedSecond;
      if (ui.timer) ui.timer.textContent = formatElapsed(elapsedSecond);
    }
  }
  if (!state.paused) updatePhysics(dt, now);
  render(now);
  state.raf = window.requestAnimationFrame(frame);
}

function bindUI() {
  ui.woodIntroContinue?.addEventListener('click', dismissWoodIntro);
  ui.woodIntro?.addEventListener('pointerdown', (event) => { event.preventDefault(); dismissWoodIntro(); });
  ui.canvas.addEventListener('pointerdown', (event) => {
    if (state.paused || state.won || state.projectile || state.woodIntroPending) return;
    audio.unlock();
    state.pointer = { id: event.pointerId };
    try { ui.canvas.setPointerCapture(event.pointerId); } catch (_) { /* Pointer capture is optional. */ }
    aimFrom(canvasPoint(event));
    ui.shell.classList.add('is-aiming');
    event.preventDefault();
  });
  ui.canvas.addEventListener('pointermove', (event) => {
    if (!state.pointer || state.pointer.id !== event.pointerId) return;
    aimFrom(canvasPoint(event));
  });
  const endAim = (event, shoot = false) => {
    if (!state.pointer || state.pointer.id !== event.pointerId) return;
    if (shoot) aimFrom(canvasPoint(event));
    state.pointer = null;
    try { ui.canvas.releasePointerCapture(event.pointerId); } catch (_) { /* It may already be released. */ }
    ui.shell.classList.remove('is-aiming');
    if (shoot) launch();
  };
  ui.canvas.addEventListener('pointerup', (event) => endAim(event, true));
  ui.canvas.addEventListener('pointercancel', (event) => endAim(event, false));
  ui.fire?.addEventListener('click', launch);
  ui.hint?.addEventListener('click', showHint);
  $('#pauseButton').addEventListener('click', () => { audio.unlock(); if (state.paused && !ui.pause.hidden) closeDialog(); else openDialog(ui.pause); });
  $('#tutorialButton').addEventListener('click', () => { state.tutorialSeen = true; save(); audio.unlock(); closeDialog(); });
  $('#skipTutorial').addEventListener('click', () => { state.tutorialSeen = true; save(); closeDialog(); });
  $('#restartButton').addEventListener('click', restartLevel);
  $('#nextButton').addEventListener('click', nextLevel);
  $('#retryButton').addEventListener('click', restartLevel);
  document.querySelectorAll('[data-resume]').forEach((button) => button.addEventListener('click', closeDialog));
  ui.music.addEventListener('click', () => {
    audio.unlock(); state.musicOn = !state.musicOn; audio.setMusic(state.musicOn); updateToggle(ui.music, state.musicOn); save();
  });
  ui.effects.addEventListener('click', () => {
    audio.unlock(); state.effectsOn = !state.effectsOn; audio.setEffects(state.effectsOn); updateToggle(ui.effects, state.effectsOn); save();
  });
  $('#coinButton')?.addEventListener('click', () => toast('Coins are earned by clearing stages'));
  window.addEventListener('resize', resizeCanvas, { passive: true });
  document.addEventListener('keydown', (event) => {
    if (event.key === ' ' || event.key === 'Enter') { if (!state.paused) { event.preventDefault(); launch(); } }
    if (event.key === 'Escape') { if (!ui.modal.hidden) closeDialog(); else openDialog(ui.pause); }
    if (event.key === 'ArrowLeft') { state.aim.angle = Math.min(1.53, state.aim.angle + .035); updateHud(); }
    if (event.key === 'ArrowRight') { state.aim.angle = Math.max(.1, state.aim.angle - .035); updateHud(); }
    if (event.key.toLowerCase() === 'r' && !state.paused) restartLevel();
  });
}

function updateToggle(button, enabled) {
  button.setAttribute('aria-pressed', String(enabled));
  button.querySelector('b').textContent = enabled ? 'ON' : 'OFF';
}

function boot() {
  safeLoad();
  setupLevel();
  audio.setMusic(state.musicOn);
  audio.setEffects(state.effectsOn);
  updateToggle(ui.music, state.musicOn);
  updateToggle(ui.effects, state.effectsOn);
  resizeCanvas();
  bindUI();
  if (!state.tutorialSeen && ui.sourceTip) ui.sourceTip.hidden = false;
  state.raf = window.requestAnimationFrame(frame);
  if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}

boot();
